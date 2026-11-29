import { WOMEN, byId } from '../data/index.js';
import { copy } from '../data/copy.js';
import { ANSWER, CLOTHES_NOTE, HOUSEMATE, INVITES, REPLY_BEND } from '../data/authored/letters.js';
import { DATE_OPENERS, SUGGESTIONS } from '../data/authored/afterYes.js';
import { BREAKFAST_SEEN, QUIET_TO, FEELING, CONSENT, COOK } from '../data/authored/homeVoice.js';
import { INTIMACY, STUCK_ASIDE } from '../data/authored/close.js';
import { SHIFT, TABLE_SEAT } from '../data/authored/atWork.js';
import { PROMOTE } from '../data/authored/promote.js';
import { BETWEEN, ORDINARY, SECOND } from '../data/authored/ordinary.js';
import { DOOR, FITTING } from '../data/authored/fitting.js';
import { FIT_SEEN, HEARD, ROOM, WORN } from '../data/authored/worn.js';
import { GESTURE_MAP } from '../data/authored/gestures.js';
import { HOME_AFTER, HOME_END, MORNING_AFTER, MORNING_REPLY, READING_FEELING, RIVAL_AFTER, SHELF_AFTER, SHELF_END } from '../data/authored/rivalAfter.js';
import { CHOICE_AFTER, CHOICE_BIT, CHOICE_REPLY, CHOICE_SHAPE, MORNING_FEELING, NIGHT_AFTER, NIGHT_NAME, NIGHT_OPEN, NIGHT_REPLY } from '../data/authored/nights.js';
import {
  ADDED_MASS,
  FINAL_POINTS_CAP,
  LATE_AT,
  PATRON_MASS,
  STAGE_COUNT,
  THRESHOLDS,
  bandOf,
  clamp,
  stageName,
} from '../data/meta.js';
import { ITEM_MAP } from '../data/items.js';
import { PLACE_MAP } from '../data/places.js';
import { ORDINANCE_DROPS, STUCK_SITES } from '../data/stuck.js';
import { TECH_MAP, deepTemplate } from '../data/tech.js';
import { TABLE, tableGuests, tableLock } from '../data/table.js';
import { resolveText } from './text.js';
import { itemLocked, reactionFor, shopPrice } from './selectors.js';
import {
  COURT_GATES,
  DAY1,
  PAY,
  PHASE_EDGES,
  SCHEDULES,
  SLOTS,
  STAGE_MAP_12_TO_16,
  THRESHOLDS_12,
  UI_MODES,
  WORKPLACES,
  isStorm,
  pairKey,
  weekdayIndex,
} from './constants.js';
import { checkWardrobe, emptyWardrobe, garmentFit, grantFittedOutfit, isStuckIn, recommendSize, wornRecord } from './wardrobe.js';
import { garmentName, inTheseClothes } from './clothesText.js';
import {
  accommodationsFor,
  broadcastView,
  defaultTown,
  districtLevel,
  RITE_LINES,
  RITE_MAP,
  stepTown,
  tramCompanions,
  tramFollow,
  tramView,
  tickerFor,
  TOWN_EVENTS,
} from '../data/town.js';
import { GARMENT_MAP, ensureCustom } from '../data/wardrobe.js';

export { tableLock, tableGuests };
export { grantFittedOutfit };
export { isStorm };

const CLOSE = new Set(['dating', 'partner']);
const TEXTING = new Set(['pursuing', 'dating', 'partner']);

function emptyDaily() {
  return {
    shift: false,
    feeds: {},
    dates: {},
    intimacy: {},
    care: {},
    talk: {},
    places: {},
    slots: { morning: null, afternoon: null, evening: null },
    worked: { civilian: false, helix: false },
    looks: {},
    woo: {},
    rite: null,
    threshold: null,
    blessTable: false,
  };
}

function emptyUi(mode = 'home') {
  return { mode, queue: [], resume: null, scene: null, womanId: null };
}

function defaultCareer(clinicTier = 0) {
  return {
    civilian: { rank: 0, shifts: 0 },
    helix: { rank: clinicTier >= 1 ? 1 : 0, shifts: 0 },
  };
}

function defaultTech(clinicTier = 0, programGrantDone = false) {
  return { unlocked: clinicTier >= 1 ? ['badge'] : [], programGrantDone };
}

function defaultBonds() {
  return { exclusiveId: null, open: false, polySeen: false, polyDeclined: false, introduced: [] };
}

function defaultHome() {
  return { wideDoors: false, recent: [] };
}

function blankWoman(def, day = 1) {
  const need = THRESHOLDS[def.startStage - 1] || 40;
  return {
    stage: def.startStage,
    points: Math.round(need * 0.18),
    affection: def.start.affection,
    trust: def.start.trust,
    dependency: def.start.dependency,
    acceptance: def.start.acceptance,
    hunger: 42,
    rates: [],
    cooldowns: {},
    flags: [],
    totalGained: 0,
    seenEvent: {},
    lastSeen: day,
    program: false,
    pendingMeal: false,
    texts: [],
    phase: 'unknown',
    courtStrikes: 0,
    estrangedUntil: 0,
    datesDone: [],
    gestures: [],
    gifted: false,
    pendingEvents: [],
    pendingVisit: false,
    grievances: [],
    deepPersistence: false,
    wardrobe: emptyWardrobe(),
    stuckSeen: {},
    residence: 'own',
  };
}

function migrateRate(rate) {
  const next = { ...rate };
  if (next.name === 'Stillpoint') {
    next.suppress = true;
    delete next.mult;
  }
  if (next.flat == null) {
    if (next.name === 'Spike') next.flat = 3;
    if (next.name === 'Keel') next.flat = 4;
    if (next.name === 'Room bloom') next.flat = 2;
  }
  return next;
}

export function setPhase(state, womanId, next) {
  const woman = state.women[womanId];
  const allowed = PHASE_EDGES[woman.phase] || [];
  if (!allowed.includes(next)) {
    return {
      state: { ...state, journal: ['Phase change blocked', ...(state.journal || [])].slice(0, 40) },
      queue: [],
      blocked: true,
    };
  }
  let updated = { ...woman, phase: next };
  const queue = [];
  if (CLOSE.has(next) && (updated.pendingEvents || []).length) {
    for (const stage of updated.pendingEvents) {
      const stageDef = byId[womanId].stages[stage - 1];
      if (stageDef?.event) queue.push({ type: 'event', womanId, stage });
    }
    updated = { ...updated, pendingEvents: [] };
  }
  let bonds = { ...defaultBonds(), ...(state.bonds || {}) };
    if (CLOSE.has(next)) {
      const introduced = [...(bonds.introduced || [])];
      for (const other of WOMEN) {
        if (other.id === womanId || !CLOSE.has(state.women[other.id].phase)) continue;
        const key = pairKey(womanId, other.id);
        if (introduced.includes(key)) continue;
        introduced.push(key);
        queue.push({ type: 'household', beat: 'introduce', key, womanId, otherId: other.id });
      }
      bonds = { ...bonds, introduced };
    }
    if (next === 'dating') {
    const count = Object.entries(state.women).filter(([id, entry]) => {
      const phase = id === womanId ? next : entry.phase;
      return CLOSE.has(phase);
    }).length;
    if (count >= 2 && !bonds.open && !bonds.exclusiveId && !bonds.polySeen) {
      bonds = { ...bonds, polySeen: true };
      queue.push({ type: 'court', beat: 'poly', womanId: null });
    }
  }
  return {
    state: { ...state, bonds, women: { ...state.women, [womanId]: updated } },
    queue,
    blocked: false,
  };
}

export function migrateV1toV2(raw) {
  const day = Math.max(1, Number(raw.day) || 1);
  const clinicTier = clamp(Number(raw.clinicTier) || 0, 0, 3);
  const women = {};
  for (const def of WOMEN) {
    const existing = raw.women?.[def.id] || {};
    const base = blankWoman(def, day);
    const stage = clamp(Number(existing.stage) || def.startStage, 1, 12);
    let points = Math.max(0, Number(existing.points) || 0);
    const need = THRESHOLDS_12[stage - 1];
    if (need && points >= need) points = need - 1;
    const rates = (Array.isArray(existing.rates) ? existing.rates : base.rates).map(migrateRate);
    women[def.id] = {
      ...base,
      ...existing,
      stage,
      points,
      rates,
      phase: 'dating',
      residence: 'own',
      courtStrikes: 0,
      estrangedUntil: 0,
      datesDone: [],
      gestures: [],
      gifted: false,
      pendingVisit: false,
      grievances: [],
      deepPersistence: false,
      stuckSeen: {},
      pendingEvents: [],
      totalGained: Number(existing.totalGained) || 0,
      flags: Array.isArray(existing.flags) ? existing.flags : [],
      program: existing.program === true,
      texts: Array.isArray(existing.texts) ? existing.texts : [],
      wardrobe: grantFittedOutfit(def.id, stage, 12),
    };
  }
  const daily = { ...emptyDaily(), ...(raw.daily || {}) };
  if (raw.daily?.shift) {
    daily.slots = { ...(daily.slots || {}), morning: { kind: 'work', track: 'civilian' } };
    daily.worked = { ...(daily.worked || {}), civilian: true };
  }
  return {
    ...raw,
    version: 2,
    stageScale: 12,
    day,
    clinicTier,
    women,
    daily,
    home: { ...defaultHome(), ...(raw.home || {}) },
    career: raw.career || defaultCareer(clinicTier),
    tech: raw.tech || defaultTech(clinicTier),
    bonds: { ...defaultBonds(), ...(raw.bonds || {}) },
    globalRates: (Array.isArray(raw.globalRates) ? raw.globalRates : []).map(migrateRate),
  };
}

function withDerived(state) {
  const patron = Object.values(state.women || {}).some((woman) => (ADDED_MASS[(woman.stage || 1) - 1] || 0) >= PATRON_MASS);
  let clinicTier = state.clinicTier || 0;
  if ((state.spentAtClinic || 0) >= 250) clinicTier = Math.max(clinicTier, 2);
  return { ...state, patron, clinicTier };
}

export function newGame(playerName) {
  const name = String(playerName || 'Alex').trim().slice(0, 24) || 'Alex';
  const women = {};
  for (const def of WOMEN) {
    const stats = DAY1[def.id];
    const woman = blankWoman(def, 1);
    women[def.id] = {
      ...woman,
      stage: stats.stage,
      affection: stats.affection,
      trust: stats.trust,
      dependency: stats.dependency,
      acceptance: stats.acceptance,
      hunger: stats.hunger,
      phase: 'unknown',
      wardrobe: grantFittedOutfit(def.id, stats.stage, STAGE_COUNT),
    };
  }
  return withDerived({
    version: 2,
    stageScale: STAGE_COUNT,
    playerName: name,
    playerAge: 32,
    day: 1,
    money: 120,
    seed: Math.floor(Math.random() * 1e9),
    inventory: { pastry: 1, honey: 1 },
    clinicTier: 0,
    spentAtClinic: 0,
    patron: false,
    globalRates: [],
    itemCooldowns: {},
    lastTable: 0,
    journal: [copy.JOURNAL_DAY1],
    home: defaultHome(),
    career: defaultCareer(0),
    tech: defaultTech(0, true),
    bonds: defaultBonds(),
    town: defaultTown(),
    women,
    daily: emptyDaily(),
    ui: emptyUi('intro'),
  });
}

export function normalize(raw) {
  if (!raw || typeof raw !== 'object') return null;
  if (raw.version === 1) raw = migrateV1toV2(raw);
  if (raw.version !== 2) return null;
  const day = Math.max(1, Number(raw.day) || 1);
  const legacyScale = (raw.stageScale || 12) === 12 && STAGE_COUNT === 16;
  const maxStage = legacyScale ? 12 : STAGE_COUNT;
  const women = {};
  for (const def of WOMEN) {
    const existing = raw.women?.[def.id] || {};
    const base = blankWoman(def, day);
    const merged = { ...base, ...existing };
    merged.stage = clamp(Number(merged.stage) || def.startStage, 1, maxStage);
    merged.points = Math.max(0, Number(merged.points) || 0);
    if (!legacyScale) {
      const need = THRESHOLDS[merged.stage - 1];
      if (need && merged.points >= need) merged.points = need - 1;
    }
    for (const key of ['affection', 'trust', 'dependency', 'acceptance', 'hunger']) {
      merged[key] = clamp(Number(merged[key]) || 0, 0, 100);
    }
    merged.rates = Array.isArray(merged.rates) ? merged.rates : [];
    merged.cooldowns = merged.cooldowns && typeof merged.cooldowns === 'object' ? merged.cooldowns : {};
    merged.flags = Array.isArray(merged.flags) ? merged.flags : [];
    merged.seenEvent = merged.seenEvent && typeof merged.seenEvent === 'object' ? merged.seenEvent : {};
    merged.texts = Array.isArray(merged.texts) ? merged.texts.slice(0, 6) : [];
    merged.totalGained = Number(merged.totalGained) || 0;
    merged.datesDone = Array.isArray(merged.datesDone) ? merged.datesDone : [];
    merged.gestures = Array.isArray(merged.gestures) ? merged.gestures : [];
    merged.pendingEvents = Array.isArray(merged.pendingEvents) ? merged.pendingEvents : [];
    merged.grievances = Array.isArray(merged.grievances) ? merged.grievances : [];
    merged.stuckSeen = merged.stuckSeen && typeof merged.stuckSeen === 'object' ? merged.stuckSeen : {};
    merged.wardrobe = { ...emptyWardrobe(), ...(existing.wardrobe || {}) };
    merged.wardrobe.owned = Array.isArray(merged.wardrobe.owned) ? merged.wardrobe.owned : [];
    merged.phase = merged.phase || 'unknown';
    merged.residence = merged.residence || 'own';
    women[def.id] = merged;
  }
  const daily = { ...emptyDaily(), ...(raw.daily || {}) };
  daily.feeds = daily.feeds || {};
  daily.dates = daily.dates || {};
  daily.intimacy = daily.intimacy || {};
  daily.care = daily.care || {};
  daily.talk = daily.talk || {};
  daily.places = daily.places || {};
  daily.slots = { morning: null, afternoon: null, evening: null, ...(daily.slots || {}) };
  daily.worked = { civilian: false, helix: false, ...(daily.worked || {}) };
  daily.looks = daily.looks || {};
  daily.woo = daily.woo || {};
  const mode = UI_MODES.has(raw.ui?.mode) ? raw.ui.mode : 'home';
  const clinicTier = clamp(Number(raw.clinicTier) || 0, 0, 3);
  let state = {
    ...raw,
    version: 2,
    stageScale: raw.stageScale || 12,
    playerName: String(raw.playerName || 'Alex').slice(0, 24),
    playerAge: 32,
    day,
    money: Math.max(0, Number(raw.money) || 0),
    seed: Number(raw.seed) || 1,
    inventory: raw.inventory && typeof raw.inventory === 'object' ? raw.inventory : {},
    clinicTier,
    spentAtClinic: Math.max(0, Number(raw.spentAtClinic) || 0),
    globalRates: Array.isArray(raw.globalRates) ? raw.globalRates : [],
    itemCooldowns: raw.itemCooldowns && typeof raw.itemCooldowns === 'object' ? raw.itemCooldowns : {},
    lastTable: Number(raw.lastTable) || 0,
    journal: Array.isArray(raw.journal) ? raw.journal.slice(0, 40) : [],
    home: { ...defaultHome(), ...(raw.home || {}) },
    career: {
      civilian: { rank: 0, shifts: 0, ...(raw.career?.civilian || {}) },
      helix: { rank: 0, shifts: 0, ...(raw.career?.helix || {}) },
      lastGrantDay: raw.career?.lastGrantDay || 0,
    },
    tech: {
      unlocked: Array.isArray(raw.tech?.unlocked) ? [...raw.tech.unlocked] : [],
      programGrantDone: raw.tech?.programGrantDone === true,
      loomVoucher: raw.tech?.loomVoucher === true,
      custom: raw.tech?.custom || null,
    },
    bonds: { ...defaultBonds(), ...(raw.bonds || {}) },
    town: stepTown(raw.town, districtLevel(Array.isArray(raw.tech?.unlocked) ? raw.tech.unlocked : []), day, { tick: false }),
    women,
    daily,
    ui: {
      ...emptyUi(mode),
      ...(raw.ui || {}),
      mode,
      queue: Array.isArray(raw.ui?.queue) ? raw.ui.queue : [],
    },
  };
  if ((state.stageScale || 12) === 12) state = migrateStageScale(state);
  if (!state.tech.programGrantDone) {
    const unlocked = [...state.tech.unlocked];
    if (Object.values(state.women).some((woman) => woman.program) && !unlocked.includes('persistence-1')) {
      unlocked.push('persistence-1');
    }
    state = { ...state, tech: { ...state.tech, unlocked, programGrantDone: true } };
  }
  if (state.tech?.custom) ensureCustom(state.tech.custom);
  return withDerived(state);
}

export function gainWeight(woman, amount) {
  const added = Math.max(0, Number(amount) || 0);
  let points = woman.points + added;
  let stage = woman.stage;
  const crossed = [];
  let guard = 0;
  while (stage < STAGE_COUNT && guard++ < STAGE_COUNT + 4) {
    const need = THRESHOLDS[stage - 1];
    if (!need || points < need) break;
    points -= need;
    stage += 1;
    crossed.push(stage);
  }
  if (stage >= STAGE_COUNT) points = Math.min(points, FINAL_POINTS_CAP);
  return {
    woman: { ...woman, stage, points, totalGained: (woman.totalGained || 0) + added },
    crossed,
  };
}

function tickRates(list = []) {
  return list.map((rate) => ({ ...rate, days: rate.days - 1 })).filter((rate) => rate.days > 0);
}

function tickMap(map = {}) {
  const out = {};
  for (const [key, value] of Object.entries(map)) {
    if (value - 1 > 0) out[key] = value - 1;
  }
  return out;
}

export function computeGain(state, womanId) {
  const def = byId[womanId];
  const woman = state.women[womanId];
  const phase = woman.phase;
  if (phase === 'unknown' || phase === 'estranged') {
    return { gain: 0, meal: false, absence: false, sources: [] };
  }
  const rates = [...(woman.rates || []), ...(state.globalRates || [])];
  const suppressed = rates.some((rate) => rate.suppress);
  const sources = [];
  if (!suppressed) {
    for (const rate of rates) {
      if (rate.flat) sources.push({ name: rate.name, flat: rate.flat });
    }
    if (woman.program && hasTech(state, 'persistence-1')) {
      let programFlat = def.metabolism;
      if (hasTech(state, 'persistence-2')) {
        programFlat += 2;
        const activity = def.activity?.(woman.stage) ?? 1;
        if (activity > 1) programFlat += Math.round((activity - 1) * 2);
      }
      if (woman.deepPersistence && hasTech(state, 'persistence-3')) programFlat += 6;
      sources.push({ name: 'Helix program', flat: programFlat });
    }
  }
  const flat = sources.reduce((sum, source) => sum + source.flat, 0);
  let mult = 1;
  if (flat > 0) {
    for (const rate of rates) if (rate.mult) mult *= rate.mult;
  }
  let gain = flat > 0 ? Math.round(flat * mult) : 0;
  const meal = !!woman.pendingMeal;
  if (meal) gain += 8;
  const absence = CLOSE.has(phase) && state.day - (woman.lastSeen || state.day) >= 5;
  return { gain, meal, absence, sources };
}

export function nightLine(preview) {
  if (!preview || preview.gain <= 0) return 'No weight tonight. Hunger still moves.';
  const names = (preview.sources || []).map((source) => source.name).filter(Boolean);
  if (!names.length) return `Tonight +${preview.gain}.`;
  return `Tonight +${preview.gain} from ${names.join(', ')}.`;
}

function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function bump(woman, key, amount) {
  if (!amount) return woman;
  return { ...woman, [key]: clamp((woman[key] || 0) + amount, 0, 100) };
}

function applyOne(state, womanId, effects, bag) {
  const crossings = [];
  let woman = { ...state.women[womanId] };
  woman = bump(woman, 'affection', effects.affection);
  woman = bump(woman, 'trust', effects.trust);
  woman = bump(woman, 'dependency', effects.dependency);
  woman = bump(woman, 'acceptance', effects.acceptance);
  woman = bump(woman, 'hunger', effects.hunger);
  if (effects.weight) {
    const gained = gainWeight(woman, effects.weight);
    woman = gained.woman;
    if (gained.crossed.length) crossings.push({ womanId, stages: gained.crossed });
  }
  if (effects.flag && !woman.flags.includes(effects.flag)) {
    woman = { ...woman, flags: [...woman.flags, effects.flag] };
  }
  if (effects.flags?.length) {
    const nextFlags = new Set(woman.flags);
    for (const flag of effects.flags) nextFlags.add(flag);
    woman = { ...woman, flags: [...nextFlags] };
  }
  if (effects.rate) {
    woman = {
      ...woman,
      rates: [...woman.rates.filter((rate) => rate.name !== effects.rate.name), { ...effects.rate }],
    };
  }
  if (effects.cooldown) {
    woman = { ...woman, cooldowns: { ...woman.cooldowns, [effects.cooldown.key]: effects.cooldown.days } };
  }
  if (effects.program != null) woman = { ...woman, program: effects.program };
  if (effects.pendingMeal != null) woman = { ...woman, pendingMeal: effects.pendingMeal };
  if (effects.courtStrikes) woman = { ...woman, courtStrikes: (woman.courtStrikes || 0) + effects.courtStrikes };
  if (effects.courtStrikesSet != null) woman = { ...woman, courtStrikes: effects.courtStrikesSet };
  if (effects.estrangedUntil != null) woman = { ...woman, estrangedUntil: effects.estrangedUntil };
  if (effects.residence) woman = { ...woman, residence: effects.residence };
  if (effects.gifted != null) woman = { ...woman, gifted: effects.gifted };
  if (effects.gesture) {
    const done = new Set(woman.gestures || []);
    done.add(effects.gesture);
    woman = { ...woman, gestures: [...done] };
  }
  if (effects.seen !== false) woman = { ...woman, lastSeen: state.day };
  let next = { ...state, women: { ...state.women, [womanId]: woman } };
  if (effects.phase) {
    const phased = setPhase(next, womanId, effects.phase);
    next = phased.state;
    bag.queue.push(...phased.queue);
  }
  return { state: next, crossings };
}

function applyDaily(daily, patch = {}) {
  const next = {
    ...daily,
    feeds: { ...daily.feeds },
    dates: { ...daily.dates },
    intimacy: { ...daily.intimacy },
    care: { ...daily.care },
    talk: { ...daily.talk },
    places: { ...(daily.places || {}) },
    slots: { ...(daily.slots || {}) },
    worked: { ...(daily.worked || {}) },
    looks: { ...(daily.looks || {}) },
    woo: { ...(daily.woo || {}) },
  };
  if (patch.feed) next.feeds[patch.feed] = (next.feeds[patch.feed] || 0) + 1;
  if (patch.date) next.dates[patch.date] = true;
  if (patch.intimacy) next.intimacy[patch.intimacy] = true;
  if (patch.care) next.care[patch.care] = true;
  if (patch.talk) next.talk[patch.talk] = true;
  if (patch.shift) next.shift = true;
  return next;
}

function applyBadge(state) {
  const inventory = { ...state.inventory };
  if (!inventory.nectar) inventory.nectar = 1;
  const unlocked = new Set(state.tech?.unlocked || []);
  unlocked.add('badge');
  const career = {
    civilian: { rank: 0, shifts: 0, ...(state.career?.civilian || {}) },
    helix: { rank: 0, shifts: 0, ...(state.career?.helix || {}) },
    lastGrantDay: state.career?.lastGrantDay || 0,
  };
  career.helix = { ...career.helix, rank: Math.max(career.helix.rank || 0, 1) };
  const journal = [
    'Helix dispensary clearance: tier 1. They pressed a vial of Nectar-9 into your hand like a welcome.',
    ...(state.journal || []),
  ].slice(0, 40);
  return {
    ...state,
    clinicTier: Math.max(state.clinicTier || 0, 1),
    inventory,
    career,
    tech: { ...(state.tech || {}), unlocked: [...unlocked] },
    journal,
  };
}

function applyGlobal(state, effects = {}, womanId = null) {
  let money = Math.max(0, state.money + (effects.money || 0));
  const inventory = { ...state.inventory };
  if (effects.item) {
    const qty = (inventory[effects.item.id] || 0) + effects.item.qty;
    if (qty <= 0) delete inventory[effects.item.id];
    else inventory[effects.item.id] = qty;
  }
  let globalRates = state.globalRates || [];
  if (effects.globalRate) {
    globalRates = [...globalRates.filter((rate) => rate.name !== effects.globalRate.name), { ...effects.globalRate }];
  }
  let clinicTier = state.clinicTier || 0;
  if (effects.clinicTier) clinicTier = Math.max(clinicTier, effects.clinicTier);
  const spentAtClinic = (state.spentAtClinic || 0) + (effects.clinicSpend || 0);
  let journal = state.journal || [];
  if (effects.journal) journal = [effects.journal, ...journal].slice(0, 40);
  const daily = effects.daily ? applyDaily(state.daily, effects.daily) : state.daily;
  let bonds = state.bonds || defaultBonds();
  if (effects.bondsOpen) {
    bonds = { ...bonds, open: true };
    const women = { ...state.women };
    for (const id of Object.keys(women)) {
      if (women[id].flags?.includes('jealous')) {
        women[id] = { ...women[id], flags: women[id].flags.filter((flag) => flag !== 'jealous') };
      }
    }
    state = { ...state, women };
  }
  if (effects.polyDecline) bonds = { ...bonds, polyDeclined: true };
  if (effects.exclusive && womanId) bonds = { ...bonds, exclusiveId: womanId };
  if (effects.clearExclusive && womanId && bonds.exclusiveId === womanId) bonds = { ...bonds, exclusiveId: null };
  let town = state.town;
  if (effects.townFace) {
    town = { ...(town || defaultTown()), faces: { ...(town?.faces || {}), [effects.townFace]: state.day } };
  }
  let next = { ...state, money, inventory, globalRates, clinicTier, spentAtClinic, journal, daily, bonds, town };
  if (effects.grantBadge && (next.clinicTier || 0) < 1) next = applyBadge(next);
  return next;
}

export function migrateStageScale(state) {
  const women = {};
  for (const def of WOMEN) {
    const woman = state.women[def.id];
    const oldStage = clamp(Number(woman?.stage) || 1, 1, 12);
    const worn = wornRecord(woman);
    const oldFit = worn ? garmentFit(worn, oldStage) : null;
    const stage = STAGE_MAP_12_TO_16[oldStage] || oldStage;
    let points = Math.max(0, Number(woman?.points) || 0);
    const need = THRESHOLDS[stage - 1];
    if (need && points >= need) points = need - 1;
    let wardrobe = woman?.wardrobe ? { ...woman.wardrobe, owned: [...(woman.wardrobe.owned || [])] } : emptyWardrobe();
    if (worn) {
      let through = stage;
      if (oldFit === 'strains') through = Math.max(1, stage - 1);
      if (oldFit === 'bursts' || worn.ruined) through = Math.max(1, stage - 2);
      wardrobe.owned = wardrobe.owned.map((row) => (row.id === worn.id ? { ...row, fitsThrough: through } : row));
    }
    women[def.id] = { ...woman, stage, points, wardrobe };
  }
  return { ...state, women, stageScale: 16 };
}

function packCrossings(state, crossings) {
  const items = [];
  let women = state.women;
  for (const crossing of crossings) {
    const woman = women[crossing.womanId];
    const def = byId[crossing.womanId];
    const pending = [...(woman.pendingEvents || [])];
    for (const stage of crossing.stages) {
      items.push({ type: 'stage', womanId: crossing.womanId, stage });
      const stageDef = def.stages[stage - 1];
      if (!stageDef?.event) continue;
      if (CLOSE.has(woman.phase)) items.push({ type: 'event', womanId: crossing.womanId, stage });
      else pending.push(stage);
    }
    women = { ...women, [crossing.womanId]: { ...woman, pendingEvents: pending } };
  }
  return { state: { ...state, women }, items };
}

function queueCrossings(state, crossings) {
  let next = state;
  const ahead = [];
  for (const crossing of crossings) {
    const checked = checkWardrobe(next, crossing.womanId, crossing.stages);
    next = checked.state;
    ahead.push(...checked.items);
  }
  const packed = packCrossings(next, crossings);
  return { state: packed.state, items: [...ahead, ...packed.items] };
}

export function applyEffects(state, womanId, effects = {}) {
  let next = state;
  const crossings = [];
  const bag = { queue: [] };
  if (effects.all) {
    for (const def of WOMEN) {
      const result = applyOne(next, def.id, effects.all, bag);
      next = result.state;
      crossings.push(...result.crossings);
    }
  }
  if (effects.guests) {
    for (const id of tableGuests(next)) {
      const result = applyOne(next, id, effects.guests, bag);
      next = result.state;
      crossings.push(...result.crossings);
    }
  }
  if (womanId && state.women[womanId]) {
    const result = applyOne(next, womanId, effects, bag);
    next = result.state;
    crossings.push(...result.crossings);
  }
  next = applyGlobal(next, effects, womanId);
  for (const crossing of crossings) {
    for (const stage of crossing.stages) {
      next = {
        ...next,
        journal: [`${byId[crossing.womanId].name} reached ${stageName(stage)}.`, ...next.journal].slice(0, 40),
      };
    }
  }
  next = withDerived(next);
  const queued = queueCrossings(next, crossings);
  next = queued.state;
  if (queued.items.length && next.ui?.mode !== 'queue') next = enterQueue(next, queued.items);
  return { state: next, crossings, extraQueue: bag.queue, queuedItems: queued.items };
}

function enterQueue(state, frontItems, resume) {
  if (!frontItems.length) return state;
  const ui = state.ui;
  if (ui.mode === 'queue' && ui.queue?.length) {
    const [head, ...rest] = ui.queue;
    return { ...state, ui: { ...ui, queue: [head, ...frontItems, ...rest] } };
  }
  const fallback = {
    mode: ui.mode === 'queue' ? 'home' : ui.mode,
    scene: ui.scene,
    womanId: ui.womanId,
  };
  return {
    ...state,
    ui: {
      ...ui,
      mode: 'queue',
      queue: [...frontItems, ...(ui.queue || [])],
      resume: resume || fallback,
    },
  };
}

function markSeen(state, womanId, stage) {
  const woman = state.women[womanId];
  return {
    ...state,
    women: {
      ...state.women,
      [womanId]: { ...woman, seenEvent: { ...woman.seenEvent, [String(stage)]: true } },
    },
  };
}

export function makeCtx(state, womanId) {
  const def = womanId ? byId[womanId] : null;
  const woman = womanId ? state.women[womanId] : null;
  return {
    state,
    def,
    woman,
    playerName: state.playerName,
    stageName: woman ? stageName(woman.stage) : '',
    worn: woman ? outfitClause(woman) : '',
  };
}

function firstDateId(def) {
  return def.dates.find((date) => date.tier === 'first')?.id || null;
}

function firstDateDone(def, woman) {
  const id = firstDateId(def);
  return !id || (woman.datesDone || []).includes(id);
}

function planDate(def, woman, day, state) {
  if (woman.phase !== 'dating' && woman.phase !== 'partner') return null;
  const candidates = def.dates.filter((date) => {
    if (date.tier !== 'regular') return false;
    const slot = dateSlot(def, date);
    if (!scheduleAllows(def, day, slot, date)) return false;
    try {
      if (date.locked?.(woman, state)) return false;
    } catch {
      return false;
    }
    return true;
  });
  if (!candidates.length) return null;
  return candidates[day % candidates.length];
}

function clothesNote(def, woman) {
  const name = garmentName(woman);
  if (!name) return '';
  const worn = wornRecord(woman);
  const fit = worn?.ruined ? 'bursts' : garmentFit(worn, woman.stage || 1);
  const line = CLOTHES_NOTE[def.id]?.[reactionTag(woman, def)];
  if (!line) return '';
  const fitLine = fit === 'bursts' ? 'It will not close.' : fit === 'strains' ? 'It is holding, and only just.' : 'It still closes.';
  return line.replaceAll('{garment}', name).replaceAll('{fit}', fitLine);
}

function withClothes(def, woman, text) {
  const note = clothesNote(def, woman);
  return note ? `${text} ${note}` : text;
}

function housemateLine(state, def, woman, nextDay) {
  if (woman.residence !== 'player') return '';
  if (state.bonds?.exclusiveId) return '';
  const others = residentsOf(state)
    .filter((id) => {
      if (id === def.id) return false;
      const phase = state.women[id].phase;
      return phase === 'dating' || phase === 'partner';
    })
    .sort();
  if (!others.length) return '';
  const otherId = others[nextDay % others.length];
  const other = state.women[otherId];
  const name = garmentName(other);
  const worn = wornRecord(other);
  const fitKind = !worn ? 'fits' : worn.ruined ? 'bursts' : garmentFit(worn, other.stage || 1);
  const fit = !name ? '' : fitKind === 'bursts' ? 'It will not close.' : fitKind === 'strains' ? 'It is holding, and only just.' : 'It still closes.';
  const line = HOUSEMATE[def.id]?.[reactionTag(woman, def)];
  if (!line) return '';
  return line
    .replaceAll('{other}', byId[otherId].name)
    .replaceAll('{garment}', name || 'nothing you bought')
    .replaceAll('{fit}', fit)
    .replace(/ +/g, ' ')
    .trim();
}

function sealLetter(state, def, woman, nextDay, text) {
  const house = housemateLine(state, def, woman, nextDay);
  return withClothes(def, woman, house ? `${text} ${house}` : text);
}

function readingMorning(def, woman, nextDay) {
  if (def.id !== 'mira') return '';
  const last = woman.lastDate;
  if (!last || last.day + 1 !== nextDay) return '';
  if (!(woman.flags || []).includes('rival-told')) return '';
  if ((last.id === 'couch' || last.id === 'platform-night') && (woman.stage || 1) < 12) return '';
  const kind = ['friend', 'go', 'ask'].find((key) => woman.flags.includes(`rival-${key}`)) || 'ask';
  return MORNING_AFTER[last.id]?.[kind] || '';
}

function nightAfter(def, woman, nextDay) {
  const last = woman.lastDate;
  if (!last || last.day + 1 !== nextDay) return '';
  return NIGHT_AFTER[def.id]?.[last.id] || '';
}

function choiceAfter(def, woman, nextDay) {
  const last = woman.lastDate;
  if (!last || last.day + 1 !== nextDay || !last.node) return '';
  return CHOICE_AFTER[def.id]?.[last.id]?.[last.node] || '';
}

function feltMorning(def, woman, nextDay) {
  const last = woman.lastDate;
  if (!last || last.day + 1 !== nextDay) return '';
  const shape = MORNING_FEELING[def.id]?.[reactionTag(woman, def)];
  const night = NIGHT_NAME[def.id]?.[last.id];
  const bit = CHOICE_BIT[def.id]?.[last.id]?.[last.node];
  if (!shape || !night || !bit) return '';
  const titled = bit.charAt(0).toUpperCase() + bit.slice(1);
  return fillChoice(shape, night).replaceAll('{Bit}', titled).replaceAll('{bit}', bit);
}

function finishLetter(state, def, woman, nextDay, text, tone, extra = {}) {
  const aside = readingMorning(def, woman, nextDay);
  const readingFeel = aside ? (READING_FEELING[reactionTag(woman, def)] || '') : '';
  const felt = aside ? '' : feltMorning(def, woman, nextDay);
  const night = aside || felt ? '' : nightAfter(def, woman, nextDay);
  const choice = felt ? '' : choiceAfter(def, woman, nextDay);
  const body = [text, aside, readingFeel, felt, night, choice].filter(Boolean).join(' ');
  if (!body) return null;
  const about = aside || felt || night || choice ? woman.lastDate?.id : null;
  const node = about && woman.lastDate?.node ? woman.lastDate.node : null;
  return { text: sealLetter(state, def, woman, nextDay, body), tone, ...(about ? { about } : {}), ...(node ? { node } : {}), ...extra };
}

function textForMorning(def, woman, nextDay, crossed, playerName, state) {
  if (!TEXTING.has(woman.phase)) return null;
  const stageNum = crossed.length ? crossed[crossed.length - 1] : woman.stage;
  const band = bandOf(stageNum);
  if (woman.phase === 'pursuing' && !crossed.length && !firstDateDone(def, woman) && nextDay % 4 === 0) {
    return finishLetter(state, def, woman, nextDay, INVITES[def.id], 'invite', { dateId: firstDateId(def) });
  }
  if ((woman.phase === 'dating' || woman.phase === 'partner') && !crossed.length && nextDay % 5 === 0) {
    const date = planDate(def, woman, nextDay, state);
    const text = date && SUGGESTIONS[def.id]?.[date.id];
    if (text) return finishLetter(state, def, woman, nextDay, text, 'plan', { dateId: date.id });
  }
  if (woman.phase === 'pursuing' && nextDay % 3 !== 0 && !crossed.length) {
    return finishLetter(state, def, woman, nextDay, '', 'note');
  }
  let text = null;
  let tone = 'note';
  if (crossed.length) {
    text = def.stages[stageNum - 1]?.commentary || def.commentary?.[band] || null;
    tone = 'body';
  }
  if (!text) {
    const pool = def.texts[band];
    if (!pool?.length) return finishLetter(state, def, woman, nextDay, '', 'note');
    text = pool[nextDay % pool.length];
  }
  return finishLetter(state, def, woman, nextDay, String(text).replaceAll('{you}', playerName || ''), tone);
}

export function advanceDay(state) {
  const nextDay = state.day + 1;
  const women = { ...state.women };
  const reportLines = [];
  const crossings = [];
  for (const def of WOMEN) {
    const preview = computeGain(state, def.id);
    let woman = { ...women[def.id] };
    const gained = gainWeight(woman, preview.gain);
    woman = gained.woman;
    if (preview.meal) woman.pendingMeal = false;
    if (woman.pendingVisit && ['pursuing', 'dating', 'partner'].includes(woman.phase) && (woman.lastSeen || 0) < state.day) {
      if (!(woman.grievances || []).includes('stood-up')) woman.grievances = [...(woman.grievances || []), 'stood-up'];
      woman.affection = clamp(woman.affection - 3, 0, 100);
      woman.trust = clamp(woman.trust - 2, 0, 100);
      woman.pendingVisit = false;
    }
    if (woman.phase !== 'unknown') {
      const fedLastNight = woman.lastDate?.fed && woman.lastDate.day + 1 === nextDay;
      let hunger = woman.hunger + (fedLastNight ? 0 : 14) + (woman.dependency >= 55 ? 6 : 0) + (woman.stage >= LATE_AT ? 4 : 0);
      if (preview.meal) hunger -= 18;
      woman.hunger = clamp(hunger, 0, 100);
      if (preview.absence) woman.affection = clamp(woman.affection - 1, 0, 100);
      if (woman.stage >= 7 && woman.dependency >= 40 && nextDay % 2 === 0) {
        woman.acceptance = clamp(woman.acceptance + 1, 0, 100);
      }
      const letter = textForMorning(def, woman, nextDay, gained.crossed, state.playerName, state);
      if (letter) {
        woman.texts = [{ day: nextDay, text: letter.text, tone: letter.tone, dateId: letter.dateId || null, about: letter.about || null, node: letter.node || null, reply: null }, ...(woman.texts || [])].slice(0, 6);
      }
    }
    if (woman.wardrobe?.borrowed && nextDay > woman.wardrobe.borrowed.untilDay) {
      const borrowedId = woman.wardrobe.borrowed.id;
      woman.wardrobe = {
        ...woman.wardrobe,
        borrowed: null,
        wearing: woman.wardrobe.wearing === borrowedId ? null : woman.wardrobe.wearing,
      };
    }
    woman.rates = tickRates(woman.rates);
    woman.cooldowns = tickMap(woman.cooldowns);
    women[def.id] = woman;
    if (gained.crossed.length) crossings.push({ womanId: def.id, stages: gained.crossed });
    if (woman.phase !== 'unknown') {
      reportLines.push({
        womanId: def.id,
        name: def.name,
        gain: preview.gain,
        meal: preview.meal,
        absence: preview.absence,
        stage: woman.stage,
        crossed: gained.crossed,
        note: def.overnight(woman, nextDay),
        sentence: nightLine(preview),
        sources: preview.sources,
        sensor: hasTech(state, 'observe-sensor')
          ? (woman.trust >= 30
            ? ((preview.sources || []).map((source) => `${source.name} +${source.flat}`).join(', ') || 'No passive sources.')
            : 'She will not wear the sensor.')
          : '',
      });
    }
  }
  if (!state.bonds?.open) {
    for (const def of WOMEN) {
      const woman = women[def.id];
      if (woman.phase !== 'partner') continue;
      const outside = Object.values(state.daily?.slots || {}).some((slot) => slot && (slot.kind === 'date' || slot.kind === 'visit') && slot.womanId && slot.womanId !== def.id);
      if (outside && !(woman.flags || []).includes('jealous')) women[def.id] = { ...woman, flags: [...(woman.flags || []), 'jealous'] };
    }
  }
  const income = 0;
  const entries = [`Day ${nextDay}.`];
  for (const line of reportLines) entries.push(`${line.name}: ${line.sentence}`);
  if (isStorm(nextDay) && women.june.phase !== 'unknown') entries.push(copy.JUNE_WEATHER);
  for (const crossing of crossings) {
    for (const stage of crossing.stages) {
      entries.unshift(`${byId[crossing.womanId].name} reached ${stageName(stage)}.`);
    }
  }
  let queued = {
    ...state,
    day: nextDay,
    women,
    money: state.money,
    daily: emptyDaily(),
    globalRates: tickRates(state.globalRates),
    itemCooldowns: tickMap(state.itemCooldowns),
    journal: [...entries, ...state.journal].slice(0, 40),
  };
  const packed = queueCrossings(queued, crossings);
  queued = packed.state;
  const towned = withTown({ ...state, women }, nextDay, true);
  const level = districtLevel(state.tech?.unlocked || []);
  const queue = [
    {
      type: 'morning',
      report: {
        day: nextDay,
        income,
        money: state.money,
        lines: reportLines,
        weather: isStorm(nextDay) && women.june.phase !== 'unknown' ? copy.JUNE_WEATHER : '',
        town: tickerFor(level, nextDay, towned.town),
      },
    },
    ...packed.items,
  ];
  const mira = queued.women.mira;
  if (nextDay >= 10 && (mira.phase === 'met' || mira.phase === 'pursuing') && !(mira.datesDone || []).includes('shelf') && !(mira.flags || []).includes('rival-seen')) {
    queued = {
      ...queued,
      women: { ...queued.women, mira: { ...mira, flags: [...mira.flags, 'rival-seen'] } },
    };
    queue.push({ type: 'court', beat: 'rival', womanId: 'mira' });
  }
  const miraNow = queued.women.mira;
  if ((miraNow.flags || []).includes('rival-pending')) {
    const flags = (miraNow.flags || []).filter((flag) => flag !== 'rival-pending');
    if (!flags.includes('rival-told')) flags.push('rival-told');
    queued = { ...queued, women: { ...queued.women, mira: { ...miraNow, flags } } };
    queue.push({ type: 'court', beat: 'rival-after', womanId: 'mira' });
  }
  const beat = householdBeat({ ...state, town: towned.town }, queued.women, nextDay);
  if (beat) {
    queue.push(beat);
    const recent = [...(queued.home?.recent || []), beat.beat].slice(-4);
    queued = { ...queued, home: { ...(queued.home || defaultHome()), recent, lastBeat: beat.beat } };
  }
  if (level >= 2 && nextDay % 6 === 0) queue.push({ type: 'town', eventId: 'morning' });
  queued = { ...queued, town: towned.town };
  const roll = mulberry32((state.seed + nextDay * 997) >>> 0)();
  const eligible = WOMEN.filter((def) => CLOSE.has(queued.women[def.id].phase));
  if (!crossings.length && eligible.length && roll < 0.42) {
    const pick = mulberry32((state.seed + nextDay * 13) >>> 0)();
    const womanId = eligible[Math.floor(pick * eligible.length)].id;
    const stage = queued.women[womanId].stage;
    const band = bandOf(stage);
    const list = byId[womanId].ambients[band];
    const index = Math.floor(mulberry32((state.seed + nextDay * 99) >>> 0)() * list.length);
    queue.push({ type: 'ambient', womanId, band, index });
  }
  return withDerived({
    ...queued,
    journal: [...entries, ...state.journal].slice(0, 40),
    ui: {
      mode: 'queue',
      queue,
      resume: { mode: 'home', scene: null, womanId: null },
      scene: null,
      womanId: null,
    },
  });
}

export function go(state, mode, womanId = null) {
  return { ...state, ui: { ...state.ui, mode, womanId, scene: null } };
}

export function phaseBlock(woman, kind) {
  const phase = woman?.phase || 'unknown';
  if (phase === 'unknown') return 'You have not met her.';
  if (phase === 'estranged' && ['talk', 'date', 'care', 'intimacy', 'look', 'feed', 'gift'].includes(kind)) {
    return 'She asked for space.';
  }
  return null;
}

export function feedCap(woman) {
  const phase = woman?.phase;
  if (phase === 'dating' || phase === 'partner') return 3;
  if (phase === 'met' || phase === 'pursuing') return 1;
  return 0;
}

export function refusal(def, woman, item, state) {
  if ((item.minStage || 0) > woman.stage) return `${def.name} has no use for the ${item.name} yet.`;
  const personal = woman.cooldowns?.[item.id] || 0;
  const globalCd = state.itemCooldowns?.[item.id] || 0;
  const cd = Math.max(personal, globalCd);
  if (cd > 0) return `The last ${item.name} is still in play (${cd} day${cd === 1 ? '' : 's'}).`;
  if (item.intensity === 'mild' || item.target === 'global') return null;
  if (item.intensity === 'strong') {
    if (def.id === 'sable' && woman.acceptance >= 25) return null;
    if (def.id === 'liora' && woman.flags.includes('subject_zero')) return null;
    if (woman.acceptance >= 30 || woman.trust >= 45 || woman.dependency >= 50) return null;
    return def.refuseStrong;
  }
  if (def.id === 'sable' && (woman.acceptance >= 35 || woman.stage >= 6)) return null;
  if (def.id === 'liora' && woman.flags.includes('subject_zero') && woman.trust >= 30) return null;
  if (woman.acceptance >= 48 || (woman.trust >= 60 && woman.dependency >= 35)) return null;
  return def.refuseExtreme;
}

export function useItem(state, womanId, itemId) {
  const item = ITEM_MAP[itemId];
  if (!item) return { state, error: 'That item is gone.' };
  if ((state.inventory[itemId] || 0) < 1) return { state, error: 'You do not have that.' };
  if (item.target === 'global') {
    const cd = state.itemCooldowns?.[item.id] || 0;
    if (cd > 0) return { state, error: `The apartment is still steeped in it (${cd} day${cd === 1 ? '' : 's'}).` };
    let { state: next } = applyEffects(state, null, {
      ...item.effects,
      item: { id: item.id, qty: -1 },
      journal: `Day ${state.day}: released ${item.name} into the apartment.`,
    });
    if (item.cooldownDays) next = { ...next, itemCooldowns: { ...next.itemCooldowns, [item.id]: item.cooldownDays } };
    const resume = { mode: state.ui.mode === 'queue' ? 'home' : state.ui.mode, scene: null, womanId: state.ui.womanId };
    next = enterQueue(next, [{ type: 'result', womanId: null, title: item.name, prose: `${item.blurb} The rooms will keep a little more of everyone for a few days.` }], resume);
    return { state: next };
  }
  const def = byId[womanId];
  const woman = state.women[womanId];
  if (!def || !woman) return { state, error: 'Choose a woman.' };
  const blocked = phaseBlock(woman, 'feed');
  if (blocked) return { state, error: blocked };
  if ((item.intensity === 'strong' || item.intensity === 'extreme') && !CLOSE.has(woman.phase)) {
    return { state, error: 'That is not a first gift.' };
  }
  if (item.countsAsFeed && (state.daily.feeds[womanId] || 0) >= feedCap(woman)) {
    return { state, error: `${def.name} has had enough handed to her today. Tomorrow is soon.` };
  }
  const no = refusal(def, woman, item, state);
  if (no) return { state, error: no };
  const effects = {
    ...item.effects,
    item: { id: item.id, qty: -1 },
    journal: `Day ${state.day}: ${item.name} for ${def.name}.`,
    daily: item.countsAsFeed ? { feed: womanId } : undefined,
  };
  if (item.cooldownDays) effects.cooldown = { key: item.id, days: item.cooldownDays };
  if (item.id === 'loom') {
    effects.journal = `Day ${state.day}: Loom voucher for ${def.name}.`;
  }
  let { state: next, crossings, queuedItems } = applyEffects(state, womanId, effects);
  if (item.id === 'loom') next = { ...next, tech: { ...(next.tech || {}), loomVoucher: true } };
  if (item.id === 'sling') {
    const supportId = `${womanId}-support`;
    const owned = next.women[womanId].wardrobe?.owned || [];
    if (!owned.some((row) => row.id === supportId)) {
      const woman = next.women[womanId];
      next = {
        ...next,
        women: {
          ...next.women,
          [womanId]: {
            ...woman,
            wardrobe: { ...woman.wardrobe, owned: [...owned, { id: supportId, ruined: false, strainBonus: 0 }] },
          },
        },
      };
    }
  }
  const prose = item.id === 'loom' ? item.blurb : reactionFor(def, woman, item);
  const result = { type: 'result', womanId, title: item.name, prose };
  const resume = { mode: 'visit', womanId, scene: null };
  if (next.ui.mode === 'queue') {
    next = { ...next, ui: { ...next.ui, womanId, resume, queue: [result, ...(queuedItems || []), ...next.ui.queue.filter((item) => !(queuedItems || []).includes(item))] } };
  } else {
    next = enterQueue({ ...next, ui: { ...next.ui, womanId } }, [result, ...(queuedItems || [])], resume);
  }
  return { state: next };
}

export function buyItem(state, itemId) {
  const item = ITEM_MAP[itemId];
  if (!item) return { state, error: 'Not for sale.' };
  const lock = itemLocked(state, item);
  if (lock) return { state, error: lock };
  const price = shopPrice(state, item);
  if (state.money < price) return { state, error: `You need §${price}.` };
  const { state: next } = applyEffects(state, null, {
    money: -price,
    item: { id: itemId, qty: 1 },
    clinicSpend: item.shop === 'clinic' ? price : 0,
    journal: `Bought ${item.name}.`,
  });
  return { state: next };
}

export function grantBadge(state) {
  if ((state.clinicTier || 0) >= 1) return { state, error: 'Your badge is already live.' };
  return { state: withDerived(applyBadge(state)) };
}

export function activateBadge(state) {
  return grantBadge(state);
}

export function enroll(state, womanId) {
  const def = byId[womanId];
  const woman = state.women[womanId];
  if (!woman) return { state, error: 'Choose a woman.' };
  if (woman.phase === 'unknown') return { state, error: 'You have not met her.' };
  if (!CLOSE.has(woman.phase)) return { state, error: 'Enrollment is a thing you ask a partner, not a stranger.' };
  if ((state.clinicTier || 0) < 1) return { state, error: 'Activate your badge before enrolling anyone.' };
  if (woman.program) return { state, error: `${def.name} is already on the program.` };
  if (state.money < 75) return { state, error: 'Enrollment is §75.' };
  const { state: next } = applyEffects(state, womanId, {
    money: -75,
    program: true,
    dependency: 4,
    trust: 1,
    clinicSpend: 75,
    journal: `${def.name} enrolled in the ambulatory program.`,
  });
  return { state: next };
}

export function cancelProgram(state, womanId) {
  const def = byId[womanId];
  if (!state.women[womanId].program) return { state, error: 'She is not enrolled.' };
  const { state: next } = applyEffects(state, womanId, {
    program: false,
    trust: 1,
    dependency: -3,
    journal: `${def.name} left the Helix program.`,
  });
  return { state: next };
}

export function hasTech(state, id) {
  return (state.tech?.unlocked || []).includes(id);
}

function rankAtLeast(state, requirement) {
  if (!requirement) return true;
  return (state.career?.[requirement.track]?.rank || 0) >= requirement.rank;
}

function rankOk(state, node) {
  if (node.requiresRank && !rankAtLeast(state, node.requiresRank)) return false;
  if (node.requiresAnyRank && !node.requiresAnyRank.some((requirement) => rankAtLeast(state, requirement))) return false;
  return true;
}

export function techPrice(state, node) {
  let cost = node.cost || 0;
  const helix = state.career?.helix?.rank || 0;
  const civilian = state.career?.civilian?.rank || 0;
  if (helix >= 2 && ['metabolism', 'observation', 'career', 'wardrobe', 'district'].includes(node.branch)) cost = Math.round(cost * 0.8);
  if (civilian >= 3 && ['housing', 'cover', 'district'].includes(node.branch)) cost = Math.round(cost * 0.85);
  return cost;
}

export function buyTech(state, nodeId) {
  const node = TECH_MAP[nodeId];
  if (!node) return { state, error: 'That node is not on the tree.' };
  if (hasTech(state, nodeId)) return { state, error: 'Already owned.' };
  if ((node.requires || []).some((id) => !hasTech(state, id))) return { state, error: 'Missing a prerequisite.' };
  if (!rankOk(state, node)) return { state, error: 'Your rank does not open that yet.' };
  const price = techPrice(state, node);
  if (state.money < price) return { state, error: `You need §${price}.` };
  let next = {
    ...state,
    money: state.money - price,
    tech: { ...(state.tech || {}), unlocked: [...(state.tech?.unlocked || []), nodeId] },
  };
  if (nodeId === 'badge' && (next.clinicTier || 0) < 1) {
    const granted = grantBadge(next);
    if (granted.error) return granted;
    next = {
      ...granted.state,
      money: next.money,
      tech: { ...granted.state.tech, unlocked: [...new Set([...(granted.state.tech?.unlocked || []), 'badge'])] },
    };
  }
  if (nodeId === 'apartment-widen') next = { ...next, home: { ...(next.home || {}), wideDoors: true } };
  next = withTown(next, next.day, false);
  const event = TOWN_EVENTS[nodeId];
  if (event) {
    next = {
      ...next,
      ui: {
        ...next.ui,
        mode: 'scene',
        womanId: null,
        scene: { kind: 'town', title: event.title, prose: event.prose },
      },
    };
  }
  return { state: withDerived(next) };
}

function withTown(state, day = state.day, tick = false) {
  const level = districtLevel(state.tech?.unlocked || []);
  return { ...state, town: stepTown(state.town, level, day, { tick }) };
}

export function districtView(state) {
  const level = districtLevel(state.tech?.unlocked || []);
  const town = state.town?.anchor ? state.town : defaultTown();
  return {
    level,
    town,
    ticker: tickerFor(level, state.day, town),
    accommodations: accommodationsFor(level),
  };
}

export function castRite(state, riteId, womanId = null) {
  const rite = RITE_MAP[riteId];
  if (!rite) return { state, error: 'That rite is not in the book.' };
  if (!hasTech(state, riteId)) return { state, error: 'You have not learned that rite.' };
  if (state.daily?.rite) return { state, error: 'The day’s charm is already spent.' };
  const marked = { ...state, daily: { ...state.daily, rite: riteId } };
  if (rite.scope === 'table') {
    const next = { ...marked, daily: { ...marked.daily, blessTable: true } };
    return openNotice(next, 'Table blessing', 'The long table will come back heavier tonight, if you sit it. The charm does not resize anyone. It only refuses to let the plates finish.');
  }
  if (rite.scope === 'town') {
    let next = withTown(marked, marked.day, false);
    const bump = riteId === 'rite-plenty' ? 2 : 1;
    const stage = Math.min(16, (next.town.anchor.stage || 1) + bump);
    next = {
      ...next,
      town: { anchor: { ...next.town.anchor, stage }, crowd: Math.max(1, stage - 1) },
      journal: [`${next.town.anchor.name} is ${stageName(stage)} on the evening desk.`, ...(next.journal || [])].slice(0, 40),
    };
    const event = TOWN_EVENTS[riteId];
    return openNotice(next, event?.title || 'The district', event?.prose || 'The rite leaves the room.');
  }
  const def = byId[womanId];
  const woman = state.women[womanId];
  if (!def || !woman || !CLOSE.has(woman.phase)) return { state, error: 'She has not agreed to be that close.' };
  const tag = reactionTag(woman, def);
  const lines = RITE_LINES[riteId] || {};
  const line = (lines[tag] || lines.default || '').replaceAll('{name}', def.name);
  if ((riteId === 'rite-spark' || riteId === 'rite-portion' || riteId === 'rite-mend' || riteId === 'rite-threshold') && tag === 'defiance') {
    const trusted = applyEffects(marked, womanId, { trust: 1 });
    return openNotice(trusted.state, rite.name, line || `${def.name} refuses the charm.`);
  }
  if (riteId === 'rite-mend') {
    const worn = wornRecord(woman);
    if (!worn || worn.ruined || garmentFit(worn, woman.stage) === 'bursts') {
      return { state, error: 'A burst seam is a purchase, not a charm.' };
    }
    const owned = (woman.wardrobe.owned || []).map((row) => (row.id === worn.id ? { ...row, strainBonus: (row.strainBonus || 0) + 1 } : row));
    const mended = {
      ...marked,
      women: { ...marked.women, [womanId]: { ...woman, wardrobe: { ...woman.wardrobe, owned } } },
    };
    return openNotice(mended, rite.name, line);
  }
  const effects = riteId === 'rite-portion'
    ? { weight: 8, hunger: -16, affection: 1, acceptance: 1 }
    : riteId === 'rite-spark'
      ? { weight: 3, hunger: -6, affection: 1 }
      : riteId === 'rite-mirror'
        ? { acceptance: tag === 'pride' ? 3 : 1, trust: 1 }
        : { trust: 1 };
  let next = marked;
  if (riteId === 'rite-threshold') next = { ...next, daily: { ...next.daily, threshold: womanId } };
  const applied = applyEffects(next, womanId, effects);
  if (applied.state.ui?.mode === 'queue') return { state: applied.state };
  return openNotice(applied.state, rite.name, `${line} She is in ${garmentName(woman) || 'nothing you bought'}.`);
}

function openNotice(state, title, prose) {
  return {
    state: {
      ...state,
      ui: { ...state.ui, mode: 'scene', womanId: null, scene: { kind: 'rite', title, prose } },
    },
  };
}

export function commissionGarment(state, womanId) {
  if (!hasTech(state, 'loom-custom')) return { state, error: 'Missing a prerequisite.' };
  if (state.tech?.custom) return { state, error: 'The loom already cut its one commission.' };
  const def = byId[womanId];
  const woman = state.women[womanId];
  if (!def || !woman || woman.phase === 'unknown') return { state, error: 'You have not met her.' };
  const price = 200;
  if (state.money < price) return { state, error: `You need §${price}.` };
  const scale = state.stageScale || STAGE_COUNT;
  const fitsThrough = Math.min(scale, (woman.stage || 1) + 2);
  const record = {
    id: `${womanId}-custom`,
    womanId,
    name: `Custom cut for ${def.name}, through stage ${fitsThrough}`,
    fitsThrough,
  };
  ensureCustom(record);
  const owned = { id: record.id, ruined: false, strainBonus: 1, fitsThrough };
  const paid = {
    ...state,
    money: state.money - price,
    tech: { ...(state.tech || {}), custom: record },
    women: {
      ...state.women,
      [womanId]: {
        ...woman,
        wardrobe: { ...woman.wardrobe, owned: [...(woman.wardrobe?.owned || []), owned] },
      },
    },
  };
  return { state: openFitting(paid, womanId, record.id, price) };
}

export function reactionTag(woman, def) {
  const rule = def.reactionRules || {};
  if ((woman.hunger || 0) >= 75) return 'hunger';
  if ((woman.dependency || 0) >= 70 && (woman.trust || 0) >= 40) return 'dependency';
  if ((woman.acceptance || 0) <= (rule.embarrassBelow ?? 0)) return 'embarrassed';
  if ((woman.acceptance || 0) <= (rule.denialBelow ?? 0) && (woman.trust || 0) >= (rule.denialTrust ?? 0)) return 'denial';
  if ((woman.acceptance || 0) >= (rule.prideAbove ?? 101) && (woman.trust || 0) >= (rule.prideTrust ?? 30)) return 'pride';
  if ((woman.trust || 0) < (rule.defyBelowTrust ?? 0)) return 'defiance';
  return rule.fallback || 'denial';
}

export function reactionLine(def, woman) {
  const tag = reactionTag(woman, def);
  const stage = def.stages[(woman.stage || 1) - 1];
  if (stage?.reactions?.[tag]) return stage.reactions[tag];
  const line = def.reactionLines?.[bandOf(woman.stage)]?.[tag];
  if (!line) throw new Error(`missing reaction ${def.id} ${tag}`);
  return line;
}

export function openDeepPersistence(state, womanId) {
  if (!hasTech(state, 'persistence-3')) return { state, error: 'Missing a prerequisite.' };
  const def = byId[womanId];
  const woman = state.women[womanId];
  if (!woman || !CLOSE.has(woman.phase) || woman.trust < 40 || woman.acceptance < 30) {
    return { state, error: 'She will not sign this yet.' };
  }
  const women = { ...state.women };
  for (const id of Object.keys(women)) {
    if (women[id].deepPersistence) women[id] = { ...women[id], deepPersistence: false };
  }
  women[womanId] = { ...women[womanId], deepPersistence: true };
  const prose = deepTemplate(def.name, reactionLine(def, women[womanId]));
  return {
    state: {
      ...state,
      women,
      ui: { ...state.ui, mode: 'scene', womanId, scene: { kind: 'tech', womanId, prose, returnTo: 'clinic' } },
    },
  };
}

export function spendSlot(state, slot, payload) {
  const slots = { morning: null, afternoon: null, evening: null, ...(state.daily?.slots || {}) };
  if (SLOTS.every((name) => slots[name])) return { state, error: 'The day is full.' };
  if (!slot || slots[slot]) return { state, error: 'That part of the day is taken.' };
  return {
    state: { ...state, daily: { ...state.daily, slots: { ...slots, [slot]: payload } } },
  };
}

export function freeSlots(def, day) {
  if (def.id === 'june' && isStorm(day)) return ['afternoon'];
  return (SCHEDULES[def.id]?.free[weekdayIndex(day)] || []).slice();
}

function scheduleAllows(def, day, slot, date) {
  if (freeSlots(def, day).includes(slot)) return true;
  const row = SCHEDULES[def.id];
  return !!(date?.duringWork && date.place === row?.workplace && slot === row.workSlot);
}

function dateSlot(def, date) {
  const row = SCHEDULES[def.id];
  if (date?.duringWork && date.place === row?.workplace) return row.workSlot;
  return 'evening';
}

function ensureVisitSlot(state, womanId) {
  const slots = state.daily?.slots || {};
  const riding = Object.values(slots).some((payload) => payload && payload.kind === 'visit' && payload.womanId === womanId);
  if (riding) return { state };
  const def = byId[womanId];
  if (SLOTS.every((name) => slots[name])) return { state, error: 'The day is full.' };
  const free = freeSlots(def, state.day);
  const open = free.find((slot) => !slots[slot]);
  if (!open) return { state, error: free.some((slot) => slots[slot]) ? 'That part of the day is taken.' : 'She is working then.' };
  return spendSlot(state, open, { kind: 'visit', womanId });
}

function partnerIds(state) {
  const exclusive = state.bonds?.exclusiveId;
  if (exclusive) {
    const phase = state.women[exclusive]?.phase;
    return phase === 'dating' || phase === 'partner' ? [exclusive] : [];
  }
  return Object.keys(state.women)
    .filter((id) => state.women[id].phase === 'dating' || state.women[id].phase === 'partner')
    .sort((a, b) => (state.women[b].affection || 0) - (state.women[a].affection || 0) || a.localeCompare(b));
}

function closestPartner(state) {
  return partnerIds(state)[0] || null;
}

function firstSentence(text) {
  const clean = String(text || '').trim();
  const match = clean.match(/^[\s\S]*?[.!?](?=\s|$)/);
  return match ? match[0].trim() : clean;
}

function witness(woman, def) {
  const stage = woman.stage || 1;
  const row = def.stages[stage - 1] || {};
  const worn = wornRecord(woman);
  const garment = worn ? GARMENT_MAP[worn.id] : null;
  let clothes = 'Nothing you bought her is on her body.';
  if (garment) {
    const fit = worn.ruined ? 'bursts' : garmentFit(worn, stage);
    if (fit === 'bursts') clothes = `${garment.name} has already failed. The seam is a fact in the room.`;
    else if (fit === 'strains') clothes = `${garment.name} is holding, and only just.`;
    else clothes = `${garment.name} still closes. The size you paid for is the size she is wearing.`;
  }
  const tag = reactionTag(woman, def);
  return [clothes, firstSentence(row.mobility), row.reactions?.[tag]].filter(Boolean).join(' ');
}

function kitchenIds(state, hear) {
  if (hear.length < 2) return [];
  if (!hear.every((id) => state.women[id].residence === 'player')) return [];
  const extra = residentsOf(state).filter((id) => {
    if (hear.includes(id)) return false;
    const phase = state.women[id].phase;
    return phase === 'dating' || phase === 'partner';
  });
  extra.sort((a, b) => (state.women[b].affection || 0) - (state.women[a].affection || 0) || a.localeCompare(b));
  return [...hear, ...extra];
}

function betweenProse(state, ids) {
  const largest = ids.reduce((best, id) => ((state.women[id].stage || 1) > (state.women[best].stage || 1) ? id : best));
  const smallest = ids.reduce((best, id) => ((state.women[id].stage || 1) < (state.women[best].stage || 1) ? id : best));
  const gap = (state.women[largest].stage || 1) - (state.women[smallest].stage || 1);
  const arranged = gap >= 2 ? ` The room has already arranged itself around ${byId[largest].name}.` : '';
  const opener = ids.length > 2
    ? 'They are all home, so the day does not stay a private report.'
    : 'They are both home, so the day does not stay two private reports.';
  const turns = ids.map((id, index) => {
    const otherId = ids[(index + 1) % ids.length];
    const line = BETWEEN[id]?.[reactionTag(state.women[id], byId[id])] || '';
    const late = index >= 2 ? `${byId[id].name} was in the room for both reports. She answers anyway. ` : '';
    return `${late}${byId[id].name} turns toward ${byId[otherId].name}. ${line}\n\nWhat she is looking at: ${witness(state.women[otherId], byId[otherId])}`;
  });
  return `${opener}${arranged}\n\n${turns.join('\n\n')}`;
}

export function promoteIfReady(state, track) {
  const career = state.career?.[track];
  if (!career) return { state, promoted: false };
  const row = PAY[track]?.[career.rank];
  if (!row?.promoteAt || career.shifts < row.promoteAt) return { state, promoted: false };
  const rank = career.rank + 1;
  const key = `${track}-${rank}`;
  const next = { ...state, career: { ...state.career, [track]: { ...career, rank } } };
  if (!copy.PROMOTIONS[key]) return { state: next, promoted: false };
  return { state: next, promoted: true, key };
}

export function takeShift(state, track = 'civilian', slot = 'morning', variantId = null) {
  if (track === 'helix' && (state.career?.helix?.rank || 0) < 1) {
    return { state, error: 'Helix will not pay you until the badge is live.' };
  }
  const variant = variantId ? WORKPLACES.find((entry) => entry.id === variantId) : null;
  if (variant) {
    if (variant.track !== track) return { state, error: 'That shift is on the other job.' };
    const phase = state.women[variant.womanId]?.phase;
    if (phase !== 'dating' && phase !== 'partner') return { state, error: 'She is not working that shift with you.' };
    if (variant.track === 'helix' && (state.career?.helix?.rank || 0) < 1) {
      return { state, error: 'Helix will not pay you until the badge is live.' };
    }
  }
  const worked = !!state.daily?.worked?.[track];
  const allowSecond = track === 'civilian' && hasTech(state, 'career-overtime') && !state.daily?.overtime;
  if (worked && !allowSecond) return { state, error: 'You already worked that job today.' };
  const spent = spendSlot(state, slot, { kind: 'work', track, variantId: variantId || null });
  if (spent.error) return spent;
  const rank = spent.state.career?.[track]?.rank || 0;
  let pay = PAY[track]?.[rank]?.pay || 0;
  let spentAtClinic = spent.state.spentAtClinic || 0;
  if (track === 'helix' && hasTech(spent.state, 'career-liaison-kit')) {
    pay += 15;
    spentAtClinic += 15;
  }
  let next = {
    ...spent.state,
    money: spent.state.money + pay,
    spentAtClinic,
    career: {
      ...spent.state.career,
      [track]: {
        ...spent.state.career[track],
        shifts: (spent.state.career[track].shifts || 0) + 1,
      },
    },
    daily: {
      ...spent.state.daily,
      shift: true,
      worked: { ...spent.state.daily.worked, [track]: true },
      overtime: worked && allowSecond ? true : spent.state.daily.overtime,
    },
    journal: [`Day ${spent.state.day}: ${track} shift, §${pay}.`, ...(spent.state.journal || [])].slice(0, 40),
  };
  const promoted = promoteIfReady(next, track);
  next = promoted.state;
  if (promoted.promoted) {
    return {
      state: {
        ...next,
        ui: { ...next.ui, mode: 'scene', womanId: variant?.womanId || null, scene: { kind: 'career', key: promoted.key, beside: variant?.womanId || null, returnTo: 'home' } },
      },
    };
  }
  if (variant) {
    return {
      state: {
        ...next,
        ui: { ...next.ui, mode: 'scene', womanId: variant.womanId, scene: { kind: 'career', variant: variant.id, returnTo: 'home' } },
      },
    };
  }
  const hear = partnerIds(next).slice(0, 2);
  if (hear.length >= 2) {
    const kitchen = kitchenIds(next, hear);
    return {
      state: {
        ...withDerived(next),
        ui: {
          ...next.ui,
          mode: 'queue',
          womanId: hear[0],
          scene: null,
          resume: { mode: 'home', scene: null, womanId: null },
          queue: [
            ...hear.map((id, index) => ({ type: 'ordinary', womanId: id, afterAnother: index > 0 })),
            ...(kitchen.length >= 2 ? [{ type: 'between', ids: kitchen }] : []),
          ],
        },
      },
    };
  }
  if (hear.length === 1) {
    return {
      state: {
        ...withDerived(next),
        ui: { ...next.ui, mode: 'scene', womanId: hear[0], scene: { kind: 'career', ordinary: hear[0], returnTo: 'home' } },
      },
    };
  }
  return { state: withDerived(next) };
}

export function takeGrant(state) {
  if (!hasTech(state, 'career-grant')) return { state, error: 'Missing a prerequisite.' };
  if (state.day - (state.career?.lastGrantDay || 0) < 7) return { state, error: 'The grant is not due.' };
  const spent = spendSlot(state, 'evening', { kind: 'work', track: 'grant' });
  if (spent.error) return spent;
  return {
    state: {
      ...spent.state,
      money: spent.state.money + 80,
      career: { ...spent.state.career, lastGrantDay: state.day },
      journal: [`Day ${state.day}: weekly grant, §80.`, ...(spent.state.journal || [])].slice(0, 40),
    },
  };
}

export function intimacyBlock(def, woman) {
  const forward = def.id === 'sable' || def.id === 'rosa' || woman.phase === 'partner';
  if (woman.affection < (forward ? 18 : 28)) return 'Affection is still too thin for this.';
  if (woman.trust < (forward ? 12 : 16)) return 'She does not trust you with her body yet.';
  if (!forward && woman.acceptance < 14 && woman.stage >= 6) {
    return 'She is too ashamed to be seen like this. Tenderness, time, and honesty move that.';
  }
  return null;
}

export function courtCheck(def, woman, state, beat) {
  const row = COURT_GATES[def.id];
  const gestures = (woman.gestures || []).length;
  if (beat === 'pursuing' && gestures >= 2) return { ok: true };
  if (beat === 'dating') {
    const first = def.dates.find((date) => date.tier === 'first');
    if (first && !(woman.datesDone || []).includes(first.id)) return { ok: false };
    if (gestures >= 3) return { ok: true };
  }
  const pair = row?.[beat];
  if (pair && ((woman.affection || 0) < pair[0] || (woman.trust || 0) < pair[1])) return { ok: false };
  return { ok: true };
}

function exclusiveError(state, womanId) {
  const id = state.bonds?.exclusiveId;
  if (id && id !== womanId) return `You told ${byId[id].name} this was only her.`;
  return null;
}

export function openGesture(state, womanId, gestureId) {
  const woman = state.women[womanId];
  const blocked = phaseBlock(woman, 'talk');
  if (blocked) return { state, error: blocked };
  if (!['met', 'pursuing'].includes(woman.phase)) return { state, error: 'That kind of attention is for before she is already yours.' };
  if ((woman.gestures || []).includes(gestureId)) return { state, error: 'You already did that for her.' };
  if (state.daily.woo?.[womanId]) return { state, error: 'She has had enough courting for one day.' };
  const gesture = GESTURE_MAP[`${womanId}:${gestureId}`];
  if (!gesture) return { state, error: 'That is not a way she wants to be courted.' };
  const spent = ensureVisitSlot(state, womanId);
  if (spent.error) return spent;
  return {
    state: {
      ...spent.state,
      daily: { ...spent.state.daily, woo: { ...(spent.state.daily.woo || {}), [womanId]: true } },
      ui: {
        ...spent.state.ui,
        mode: 'scene',
        womanId,
        scene: { kind: 'gesture', womanId, gestureId },
      },
    },
  };
}

export function openCourt(state, womanId, beat, nodeId = null) {
  return {
    state: {
      ...state,
      ui: {
        ...state.ui,
        mode: 'scene',
        womanId: womanId || null,
        scene: { kind: 'court', womanId: womanId || null, beat, nodeId },
      },
    },
  };
}

export function maybeStuck(state, womanId, placeId) {
  const woman = state.women[womanId];
  if (!woman) return null;
  const scale = state.stageScale === 16 ? 16 : 12;
  let best = null;
  for (const site of STUCK_SITES) {
    if (site.place !== placeId) continue;
    if (site.womanId && site.womanId !== womanId) continue;
    if (hasTech(state, 'cover-ordinance') && ORDINANCE_DROPS.has(site.id)) continue;
    if (state.home?.wideDoors && site.id === 'apartment-door') continue;
    if (state.daily?.threshold === womanId && site.id === 'apartment-door') continue;
    const min = site.minStage[scale] ?? site.minStage[12];
    if (woman.stage < min) continue;
    const seen = woman.stuckSeen?.[site.id];
    if (seen != null && seen > woman.stage - 3) continue;
    if (!best || min >= best.min) best = { id: site.id, place: site.place, min };
  }
  return best;
}

function npcParagraph(state, placeId, womanId) {
  const woman = state.women[womanId];
  const band = bandOf(woman.stage) === 'early' ? 'mid' : bandOf(woman.stage);
  const group = (state.seed + state.day) % 2 === 0 ? 'staff' : 'strangers';
  const entry = copy.NPC[group]?.[placeId]?.[band] || copy.NPC.strangers?.[placeId]?.mid;
  if (!entry) return '';
  let tone = 'plain';
  if (state.daily?.underdressed === womanId) tone = 'underdressed';
  else if (womanId === 'june' && placeId === 'preserve' && woman.flags?.includes('private-couple')) tone = 'plain';
  else if (womanId === 'sable' && placeId === 'orbit' && woman.flags?.includes('public-couple')) tone = 'polite';
  else if (hasTech(state, 'cover-rumor')) tone = 'polite';
  return entry[tone] || entry.plain;
}

export function openLook(state, womanId) {
  const woman = state.women[womanId];
  const blocked = phaseBlock(woman, 'look');
  if (blocked) return { state, error: blocked };
  if (state.daily.looks?.[womanId]) return { state, error: 'You already took her in today.' };
  const riding = Object.values(state.daily.slots || {}).some((payload) => payload && payload.kind === 'visit' && payload.womanId === womanId);
  let next = state;
  if (!riding) {
    const spent = ensureVisitSlot(state, womanId);
    if (spent.error) return spent;
    next = spent.state;
  }
  next = { ...next, daily: { ...next.daily, looks: { ...(next.daily.looks || {}), [womanId]: true } } };
  return { state: { ...next, ui: { ...next.ui, mode: 'scene', womanId, scene: { kind: 'look', womanId } } } };
}

function dressSpeech(text, woman, ctx) {
  const token = '\u0001WORN\u0001';
  const resolved = resolveText(text, { ...ctx, worn: token });
  return inTheseClothes(resolved, garmentName(woman)).replaceAll(token, ctx?.worn || '');
}

export function composeLook(state, womanId) {
  const def = byId[womanId];
  const woman = state.women[womanId];
  const stage = def.stages[woman.stage - 1];
  const worn = wornRecord(woman);
  const garment = worn ? GARMENT_MAP[worn.id] : null;
  const name = garment?.name || '';
  const parts = [outfitClause(woman)];
  if (stage?.mobility) parts.push(firstSentence(stage.mobility));
  if (stage?.body) parts.push(inTheseClothes(stage.body, name));
  parts.push(inTheseClothes(reactionLine(def, woman), name));
  const commentary = stage?.commentary || def.commentary?.[bandOf(woman.stage)];
  if (commentary) parts.push(inTheseClothes(commentary, name));
  if (worn && garment) {
    const fit = garmentFit(worn, woman.stage);
    if (fit === 'strains' && garment.strain) parts.push(garment.strain);
    if (fit === 'bursts' && garment.burst) parts.push(garment.burst);
  }
  if (hasTech(state, 'observe-notes')) {
    const sources = computeGain(state, womanId).sources || [];
    parts.push(sources.length ? `Sources: ${sources.map((source) => `${source.name} +${source.flat}`).join(', ')}.` : 'No passive sources are writing on her tonight.');
  }
  if (woman.residence === 'player') {
    const other = Object.keys(state.women).find((id) => id !== womanId && state.women[id].residence === 'player');
    const line = other ? def.onHer?.[other]?.[bandOf(woman.stage)] : null;
    if (line) parts.push(line);
  }
  return parts.filter(Boolean).join('\n\n');
}

const LOOK_EFFECTS = {
  embarrassed: [{ trust: -2, acceptance: -1 }, { trust: 2 }],
  denial: [{ acceptance: -1 }, { trust: 1 }],
  pride: [{ affection: 2, acceptance: 2 }, { affection: 1 }],
  hunger: [{ hunger: -4, weight: 4, dependency: 1, hungerFeed: true }, { affection: 1 }],
  dependency: [{ dependency: 2, affection: 1 }, { trust: 1 }],
  defiance: [{ trust: -3 }, { trust: 2 }],
};

export function openFair(state) {
  if (state.day % 14 !== 0) return { state, error: 'The fair is not today.' };
  const spent = spendSlot(state, 'afternoon', { kind: 'fair' });
  if (spent.error) return spent;
  const attendees = WOMEN.filter((def) => state.women[def.id].phase !== 'unknown' && freeSlots(def, state.day).includes('afternoon'))
    .sort((a, b) => (state.women[b.id].affection || 0) - (state.women[a.id].affection || 0) || a.id.localeCompare(b.id));
  const ids = attendees.slice(0, 4).map((def) => def.id);
  if (!ids.length) return { state, error: 'Nobody is free for the fair.' };
  const highest = ids.slice().sort((a, b) => spent.state.women[b].stage - spent.state.women[a].stage)[0];
  const stuck = maybeStuck(spent.state, highest, 'street');
  const queue = [];
  if (stuck) queue.push({ type: 'stuck', womanId: highest, siteId: stuck.id, placeId: 'street' });
  queue.push({ type: 'fair', attendees: ids });
  return {
    state: {
      ...spent.state,
      ui: {
        ...spent.state.ui,
        mode: 'queue',
        womanId: highest,
        scene: null,
        resume: { mode: 'map', womanId: null, scene: null },
        queue,
      },
    },
  };
}

export function openPlace(state, placeId, nodeId = null) {
  const place = PLACE_MAP[placeId];
  if (!place) return { state, error: 'That place is not on the map.' };
  if (placeId === 'signal') return openBroadcast(state);
  if (placeId === 'tram') return openTram(state);
  if (!place.womanId) return { state: go(state, 'home') };
  const woman = state.women[place.womanId];
  if (woman.phase === 'unknown') {
    if (state.daily.places?.[placeId]) return { state, error: 'You already came by today.' };
    const spent = spendSlot(state, place.slot, { kind: 'meeting', womanId: place.womanId, placeId });
    if (spent.error) return spent;
    const next = {
      ...spent.state,
      daily: { ...spent.state.daily, places: { ...(spent.state.daily.places || {}), [placeId]: true } },
    };
    return openCourt(next, place.womanId, 'meeting', nodeId);
  }
  const def = byId[place.womanId];
  if (!freeSlots(def, state.day).includes(place.slot)) return { state, error: 'She is working then.' };
  const spent = spendSlot(state, place.slot, { kind: 'visit', womanId: place.womanId, placeId });
  if (spent.error) return spent;
  return { state: go(spent.state, 'visit', place.womanId) };
}

function openTram(state) {
  if (state.daily?.places?.tram) return { state, error: 'You already took the morning bar.' };
  const spent = spendSlot(state, 'morning', { kind: 'visit', placeId: 'tram' });
  if (spent.error) return spent;
  const next = {
    ...spent.state,
    daily: { ...spent.state.daily, places: { ...(spent.state.daily.places || {}), tram: true } },
  };
  const level = districtLevel(next.tech?.unlocked || []);
  const stage = next.town?.crowd || 1;
  const faces = next.town?.faces || {};
  const stuck = stage >= 8;
  const remembered = (choice) => {
    const again = faces[choice.who] == null
      ? ''
      : {
          petra: 'Petra Lang does not need the offer explained. ',
          helen: 'Helen Cho does not ask who you are. ',
          marisol: 'Marisol Peck does not offer a new refusal. The old one stands. ',
          ruth: 'Ruth Adeyemi does not remeasure the distance. ',
        }[choice.who] || '';
    return { ...choice, effects: { townFace: choice.who }, reply: `${again}${choice.reply}` };
  };
  const follow = remembered(tramFollow(level, stage));
  const companions = tramCompanions(level, stage).map(remembered);
  return {
    state: {
      ...next,
      ui: {
        ...next.ui,
        mode: 'scene',
        womanId: null,
        scene: {
          kind: 'town',
          title: 'The tram stop',
          prose: tramView(level, stage, faces),
          choices: stuck
            ? [
                { label: 'Wait until she asks.', effects: {}, reply: 'You wait. Petra gets a hand from the woman behind her, who is the same width, and the bar finally gives. She does not thank the machine.' },
                {
                  label: 'Offer a hand.',
                  effects: { townFace: 'petra' },
                  reply: `${faces.petra == null ? '' : 'Petra Lang does not need the offer explained. '}You offer. She looks at the hand, then at your face. “Ask’s enough. Don’t lift me. The bar’s the problem.” She takes the steadying, not the rescue, and goes through.`,
                },
                { label: 'Let the queue go around.', effects: {}, reply: 'The queue parts around her. She stays with the bar until it learns. You catch the next tram.' },
                follow,
                ...companions,
              ]
            : [
                { label: 'Watch her through.', effects: {}, reply: 'She goes through. The coat is the news. The tram takes her and the morning keeps its old width.' },
                { label: 'Catch the tram.', effects: {}, reply: 'You tap through behind her. The car is still the old car. It will not stay that way.' },
                follow,
                ...companions,
              ],
        },
      },
    },
  };
}

function openBroadcast(state) {
  if (state.daily?.places?.signal) return { state, error: 'The evening desk already had you today.' };
  const spent = spendSlot(state, 'evening', { kind: 'visit', placeId: 'signal' });
  if (spent.error) return spent;
  const next = {
    ...spent.state,
    daily: { ...spent.state.daily, places: { ...(spent.state.daily.places || {}), signal: true } },
  };
  const level = districtLevel(next.tech?.unlocked || []);
  const stage = next.town?.anchor?.stage || 1;
  const known = next.town?.faces?.nessa != null;
  const prose = broadcastView(level, stage, next.town?.faces);
  const stay = known
    ? 'Nessa Quill does not search the doorway for a stranger. You stay through the sign-off. The desk is the size she is, and the camera has decided to agree.'
    : 'You stay through the sign-off. She does not look for you. The desk is the size she is, and the camera has decided to agree.';
  return {
    state: {
      ...next,
      ui: {
        ...next.ui,
        mode: 'scene',
        womanId: null,
        scene: {
          kind: 'town',
          title: 'River Signal',
          prose,
          choices: [
            { label: 'Stay for the sign-off.', effects: { townFace: 'nessa' }, reply: stay },
            { label: 'Leave before the camera finds you.', effects: {}, reply: 'You step out before the red light finds the doorway. The bulletin keeps going without a guest.' },
          ],
        },
      },
    },
  };
}

export function askOut(state, womanId) {
  const woman = state.women[womanId];
  const blocked = phaseBlock(woman, 'talk');
  if (blocked) return { state, error: blocked };
  if (woman.phase !== 'met') return { state, error: 'That question is already behind you.' };
  if (woman.cooldowns?.court) return { state, error: 'Give her a few days.' };
  const exclusive = exclusiveError(state, womanId);
  if (exclusive) return { state, error: exclusive };
  const check = courtCheck(byId[womanId], woman, state, 'pursuing');
  return openCourt(state, womanId, check.ok ? 'accept' : 'reject');
}

export function proposeDating(state, womanId) {
  const woman = state.women[womanId];
  const blocked = phaseBlock(woman, 'talk');
  if (blocked) return { state, error: blocked };
  if (woman.phase !== 'pursuing') return { state, error: 'That question is already behind you.' };
  const exclusive = exclusiveError(state, womanId);
  if (exclusive) return { state, error: exclusive };
  const check = courtCheck(byId[womanId], woman, state, 'dating');
  return openCourt(state, womanId, check.ok ? 'official' : 'reject');
}

export function proposePartner(state, womanId) {
  const woman = state.women[womanId];
  const blocked = phaseBlock(woman, 'talk');
  if (blocked) return { state, error: blocked };
  if (woman.phase !== 'dating') return { state, error: 'That question is already behind you.' };
  const check = courtCheck(byId[womanId], woman, state, 'partner');
  return openCourt(state, womanId, check.ok ? 'commit' : 'reject');
}

export function breakUp(state, womanId) {
  const woman = state.women[womanId];
  if (!CLOSE.has(woman.phase)) return { state, error: 'There is no promise to end.' };
  return openCourt(state, womanId, 'breakup');
}

export function giveGift(state, womanId) {
  const woman = state.women[womanId];
  const blocked = phaseBlock(woman, 'gift');
  if (blocked) return { state, error: blocked };
  if (!['met', 'pursuing', 'dating', 'partner'].includes(woman.phase)) return { state, error: 'You have not met her.' };
  if (woman.gifted) return { state, error: 'You already gave her that.' };
  const price = COURT_GATES[womanId].gift;
  if (state.money < price) return { state, error: `You need §${price}.` };
  const early = woman.phase === 'met' || woman.phase === 'pursuing';
  const { state: next } = applyEffects(state, womanId, {
    money: -price,
    affection: early ? 3 : 1,
    trust: early ? 2 : 1,
    gifted: true,
    journal: `A gift for ${byId[womanId].name}.`,
  });
  return openCourt(next, womanId, 'gift');
}

export function homeCapacity(state) {
  let capacity = 1;
  if (hasTech(state, 'second-room')) capacity += 1;
  if (hasTech(state, 'third-room')) capacity += 1;
  return capacity;
}

export function residentsOf(state) {
  return WOMEN.filter((def) => state.women[def.id].residence === 'player').map((def) => def.id);
}

export function canAskMoveIn(def, woman) {
  if (woman.phase !== 'partner') return { ok: false };
  const pair = COURT_GATES[def.id].moveIn;
  if ((woman.affection || 0) < pair[0] || (woman.trust || 0) < pair[1]) return { ok: false };
  if (woman.residence !== 'own') return { ok: false };
  return { ok: true };
}

function openHouseholdScene(state, scene) {
  return {
    state: {
      ...state,
      ui: { ...state.ui, mode: 'scene', womanId: scene.womanId || null, scene: { kind: 'household', ...scene } },
    },
  };
}

function arrivalScene(state, womanId) {
  const def = byId[womanId];
  const woman = state.women[womanId];
  const band = bandOf(woman.stage);
  const name = garmentName(woman);
  const prose = `${inTheseClothes(def.household.arrival[band], name)}\n\n${inTheseClothes(def.stages[woman.stage - 1].mobility, name)}`;
  const stuck = maybeStuck(state, womanId, 'apartment');
  const scene = { kind: 'household', beat: 'arrival', womanId, prose };
  if (!stuck) return openHouseholdScene(state, scene);
  return {
    state: enterQueue(
      { ...state, ui: { ...state.ui, scene, mode: 'scene', womanId } },
      [{ type: 'stuck', womanId, siteId: stuck.id, placeId: 'apartment' }],
      { mode: 'scene', womanId, scene },
    ),
  };
}

export function openMoveIn(state, womanId) {
  const def = byId[womanId];
  const woman = state.women[womanId];
  if (woman.phase !== 'partner') return { state, error: 'She has not said she is yours to live with.' };
  const pair = COURT_GATES[def.id].moveIn;
  if ((woman.affection || 0) < pair[0] || (woman.trust || 0) < pair[1]) return { state, error: 'She is not ready to live here.' };
  if (woman.residence !== 'own') return { state, error: 'She already lives here.' };
  const residents = residentsOf(state);
  if (residents.length >= homeCapacity(state)) {
    const missing = !hasTech(state, 'second-room') ? 'second-room' : 'third-room';
    return openHouseholdScene(state, {
      beat: 'need-room',
      womanId,
      prose: `The apartment cannot hold another person yet. The missing node is ${missing}.`,
    });
  }
  if (residents.length && !state.women[residents[0]].flags?.includes(`talked-${womanId}`)) {
    const resident = state.women[residents[0]];
    const welcome = (resident.affection || 0) >= 40 && !resident.flags?.includes('jealous');
    return openHouseholdScene(state, {
      beat: 'consent',
      tone: welcome ? 'welcome' : 'objection',
      womanId,
      residentId: residents[0],
      prose: welcome
        ? (CONSENT[residents[0]]?.[womanId]?.welcome || `${byId[residents[0]].name} is already home. She says "Bring her in, then."`)
        : (CONSENT[residents[0]]?.[womanId]?.objection || `${byId[residents[0]].name} blocks the doorway. She says "Not tonight."`),
    });
  }
  return arrivalScene(state, womanId);
}

export function householdBeat(state, women = state.women, day = state.day) {
  const residents = WOMEN.filter((def) => women[def.id].residence === 'player');
  if (!residents.length) return null;
  if (residents.length === 1) {
    const def = residents[0];
    const worn = breakfastTable(women, [def.id]);
    const prose = `${inTheseClothes(def.household.solo[bandOf(women[def.id].stage)], garmentName(women[def.id]))}\n\n${worn}`;
    return { type: 'household', beat: 'solo', womanId: def.id, prose };
  }
  const ids = residents.map((def) => def.id);
  const key = pairKey(ids[0], ids[1]);
  const apart = ids.some((id) => women[id].flags?.includes(`apart-${key}`));
  const stages = ids.map((id) => women[id].stage);
  const gap = Math.max(...stages) - Math.min(...stages) >= 2;
  const jealous = ids.some((id) => women[id].flags?.includes('jealous'));
  const outside = Object.values(state.daily?.slots || {}).some((slot) => slot && (slot.kind === 'date' || slot.kind === 'visit') && slot.womanId && !ids.includes(slot.womanId));
  let candidates = ['breakfast', 'comment', 'help', 'space', 'jealousy'];
  if (!jealous && !(!state.bonds?.open && outside)) candidates = candidates.filter((id) => id !== 'jealousy');
  if (!gap) candidates = candidates.filter((id) => id !== 'help');
  if (apart) candidates = candidates.filter((id) => !['comment', 'help', 'space', 'jealousy'].includes(id));
  if (!candidates.length) candidates = ['quiet'];
  const recent = state.home?.recent || [];
  const beat = candidates.find((id) => !recent.includes(id)) || 'quiet';
  let prose = householdProse(beat, key, women, day);
  if (ids.length > 1) prose = `${prose}\n\n${breakfastTable(women, ids)}`;
  return { type: 'household', beat, key, residents: ids, prose };
}

function quietExchange(women, ids) {
  return ids.map((id, index) => {
    const otherId = ids[(index + 1) % ids.length];
    const garment = garmentName(women[otherId]) || 'what she has on';
    const line = (QUIET_TO[id]?.[reactionTag(women[id], byId[id])] || '')
      .replaceAll('{other}', byId[otherId].name)
      .replaceAll('{garment}', garment);
    return `${byId[id].name} turns toward ${byId[otherId].name}. ${line}`;
  }).join('\n\n');
}

function breakfastTable(women, ids) {
  return ids.map((id) => {
    const woman = women[id];
    const def = byId[id];
    const name = garmentName(woman);
    const worn = wornRecord(woman);
    const fitKind = !worn || !name ? 'none' : worn.ruined ? 'bursts' : garmentFit(worn, woman.stage || 1);
    const fit = fitKind === 'bursts'
      ? 'It will not close.'
      : fitKind === 'strains'
        ? 'It is holding, and only just.'
        : fitKind === 'none'
          ? 'Nothing you bought is on her.'
          : 'It still closes.';
    const line = (BREAKFAST_SEEN[id]?.[reactionTag(woman, def)] || '').replaceAll('{garment}', name || 'what she has on');
    return `${def.name} is in ${name || 'nothing you bought'}. ${fit} ${line}`.replace(/ +/g, ' ').trim();
  }).join('\n\n');
}

function dressKnownClothes(text, women) {
  if (!text || !women) return text || '';
  let out = String(text);
  const swap = (id, words) => {
    const name = garmentName(women[id]);
    if (!name) return;
    const token = `\u0000${id}\u0000`;
    for (const word of words) out = out.replace(new RegExp(`\\b${word}\\b`, 'gi'), token);
    out = out.replaceAll(token, name);
  };
  if (women.mira) swap('mira', ['cardigan']);
  if (women.june) swap('june', ['greens', 'flannel']);
  if (women.rosa) swap('rosa', ['apron']);
  if (women.sable) swap('sable', ['silk']);
  if (women.liora && !women.rosa) swap('liora', ['coat']);
  else if (women.rosa && !women.liora) swap('rosa', ['coat']);
  return out;
}

function householdProse(beat, key, women, day) {
  if (beat === 'breakfast') return copy.BREAKFAST[day % 4];
  if (beat === 'quiet' || beat === 'solo') return copy.QUIET[day % 3];
  if (beat === 'comment') {
    const [a, b] = key.split('-');
    const speaker = women?.[a];
    const onHer = speaker ? dressKnownClothes(byId[a].onHer?.[b]?.[bandOf(speaker.stage)], women) : '';
    const feeling = speaker ? inTheseClothes(FEELING[a]?.[reactionTag(speaker, byId[a])], garmentName(speaker)) : '';
    return [onHer, feeling].filter(Boolean).join(' ');
  }
  const pair = copy.PAIRS[key]?.[beat] || copy.PAIRS[key]?.jealousyMild;
  let prose = dressKnownClothes(pair?.prose || '', women);
  if (beat === 'introduce' && key) {
    const ids = key.split('-').filter((id) => women?.[id]);
    if (ids.length > 1) prose = `${prose}\n\n${breakfastTable(women, ids)}`;
  }
  return prose;
}

function householdChoices(state, scene) {
  if (scene.beat === 'quiet') {
    const ids = scene.residents || [];
    const table = breakfastTable(state.women, ids);
    const spoken = quietExchange(state.women, ids);
    return [
      { label: 'Sit with them.', effects: { household: 'quiet-sit' }, reply: `You sit where all of them can see you.\n\n${table}\n\n${spoken}` },
      { label: 'Let the morning stay quiet.', effects: { household: 'quiet-hush' }, reply: `You let the morning stay quiet.\n\n${table}` },
    ];
  }
  if (scene.beat === 'solo') {
    const id = scene.womanId;
    const woman = state.women[id];
    const def = byId[id];
    const name = garmentName(woman) || 'what she has on';
    const line = (BREAKFAST_SEEN[id]?.[reactionTag(woman, def)] || '').replaceAll('{garment}', name);
    return [
      { label: 'Sit with her.', effects: { affection: 1, trust: 1 }, reply: `You sit. ${def.name} is in ${name}. ${line}` },
      { label: 'Let the morning stay quiet.', effects: { trust: 1 }, reply: `You let it be quiet. ${def.name} stays in ${name}. ${line}` },
    ];
  }
  if (scene.beat === 'need-room') return [{ label: 'All right.', effects: {}, reply: 'You leave the doorway for another night.' }];
  if (scene.beat === 'consent' && scene.tone === 'welcome') return [{ label: 'Come in.', effects: { household: 'welcome' }, reply: 'She steps aside.' }];
  if (scene.beat === 'consent') {
    return [
      { label: 'Wait.', effects: { household: 'wait' }, reply: 'You wait. Nobody moves a bag.' },
      { label: 'Talk it through.', effects: { household: 'talk' }, reply: 'You talk. The door stays hers until the next ask.' },
    ];
  }
  if (scene.beat === 'arrival') return [{ label: 'Yes. Live here.', effects: { residence: 'player' }, reply: 'She says "Then this is home."' }];
  if (scene.beat === 'breakfast') {
    const ids = scene.residents || [];
    const cook = ids.includes('rosa') ? 'rosa' : ids[0];
    const line = COOK[cook] || 'Eat.';
    const table = breakfastTable(state.women, ids);
    const spoken = quietExchange(state.women, ids);
    const choices = [
      { label: 'Share it.', effects: { household: 'share' }, reply: `${byId[cook].name} says "${line}"\n\n${table}\n\n${spoken}` },
      { label: 'Let her feed you.', effects: { household: 'feed-you' }, reply: `${byId[cook].name} holds the spoon out. "${line}"\n\n${table}\n\n${spoken}` },
    ];
    if (hasTech(state, 'kitchen-scale')) {
      choices.push({
        label: 'Cook the large pot.',
        effects: { household: 'pot' },
        reply: `${byId[cook].name} starts the large pot without asking permission twice.\n\n${table}\n\n${spoken}`,
      });
    }
    return choices;
  }
  if (scene.beat === 'introduce') {
    const pair = copy.PAIRS[scene.key]?.introduce;
    const ids = [scene.womanId, scene.otherId].filter((id) => id && state.women[id]);
    const tail = ids.length > 1 ? `\n\n${breakfastTable(state.women, ids)}\n\n${quietExchange(state.women, ids)}` : '';
    return [
      { label: 'Dinner at your apartment.', effects: { household: 'dinner' }, reply: `${pair?.replies?.first || 'Dinner, then.'}${tail}` },
      { label: 'Keep them apart.', effects: { household: 'apart' }, reply: `${pair?.replies?.second || 'Apart, then.'}${tail}` },
    ];
  }
  const source = scene.beat === 'jealousy' && state.bonds?.open ? 'jealousyMild' : scene.beat;
  const pair = copy.PAIRS[scene.key]?.[source];
  const heard = scene.residents || [];
  const tail = heard.length > 1 ? `\n\n${breakfastTable(state.women, heard)}\n\n${quietExchange(state.women, heard)}` : '';
  if (!pair) {
    if (scene.beat !== 'comment') return [];
    return [
      { label: 'Agree.', effects: { household: 'comment', which: 'first' }, reply: tail.trim() },
      { label: 'Change the subject.', effects: { household: 'comment', which: 'second' }, reply: `You change the subject.${tail}` },
    ];
  }
  const labels = {
    help: ['Let them.', 'Step in yourself.'],
    space: ['Rearrange.', 'Promise a room.'],
    jealousy: ['Reassure.', 'Admit the other date.'],
    comment: ['Agree.', 'Change the subject.'],
  }[scene.beat] || ['Yes.', 'No.'];
  return [
    { label: labels[0], effects: { household: scene.beat, which: 'first' }, reply: `${dressKnownClothes(pair.replies.first, state.women)}${tail}` },
    { label: labels[1], effects: { household: scene.beat, which: 'second' }, reply: `${dressKnownClothes(pair.replies.second, state.women)}${tail}` },
  ];
}

function applyHouseholdEffects(state, scene, effects = {}) {
  if (!effects.household) return { state };
  const ids = scene.residents || residentsOf(state);
  let next = state;
  const touch = (id, bundle) => {
    const result = applyOne(next, id, bundle, { queue: [] });
    next = result.state;
  };
  if (effects.household === 'talk' && scene.residentId) {
    const resident = next.women[scene.residentId];
    const flag = `talked-${scene.womanId}`;
    if (resident && !(resident.flags || []).includes(flag)) {
      next = { ...next, women: { ...next.women, [scene.residentId]: { ...resident, flags: [...resident.flags, flag], flagsJealous: resident.flags } } };
      const cleared = next.women[scene.residentId];
      next.women[scene.residentId] = { ...cleared, flags: cleared.flags.filter((flagName) => flagName !== 'jealous' && flagName !== 'flagsJealous') };
    }
  }
  if (effects.household === 'quiet-sit') ids.forEach((id) => touch(id, { affection: 1, trust: 1 }));
  if (effects.household === 'quiet-hush') ids.forEach((id) => touch(id, { trust: 1 }));
  if (effects.household === 'share') ids.forEach((id) => touch(id, { weight: 6, hunger: -12 }));
  if (effects.household === 'pot') ids.forEach((id) => touch(id, { weight: 10 }));
  if (effects.household === 'feed-you') {
    const cook = ids.slice().sort((a, b) => (next.women[b].stage || 0) - (next.women[a].stage || 0))[0];
    if (cook) touch(cook, { affection: 2 });
  }
  if (effects.household === 'dinner') [scene.womanId, scene.otherId].filter(Boolean).forEach((id) => touch(id, { affection: 2, weight: 4 }));
  if (effects.household === 'apart') {
    const flag = `apart-${scene.key}`;
    const women = { ...next.women };
    for (const id of [scene.womanId, scene.otherId]) {
      if (!id || women[id].flags?.includes(flag)) continue;
      women[id] = { ...women[id], flags: [...(women[id].flags || []), flag] };
    }
    next = { ...next, women };
  }
  if (effects.household === 'help' && effects.which === 'first') ids.forEach((id) => touch(id, { trust: 2 }));
  if (effects.household === 'help' && effects.which === 'second') ids.forEach((id) => touch(id, { affection: 1 }));
  if (effects.household === 'space' && effects.which === 'first') ids.forEach((id) => touch(id, { trust: 1 }));
  if (effects.household === 'space' && effects.which === 'second') {
    next = { ...next, journal: ['You promised a room.', ...(next.journal || [])].slice(0, 40) };
  }
  if (effects.household === 'jealousy' && effects.which === 'first') {
    const women = { ...next.women };
    for (const id of ids) {
      women[id] = { ...women[id], trust: clamp((women[id].trust || 0) + 2, 0, 100), flags: (women[id].flags || []).filter((flag) => flag !== 'jealous') };
    }
    next = { ...next, women };
  }
  if (effects.household === 'jealousy' && effects.which === 'second') ids.forEach((id) => touch(id, { trust: -1, affection: -2 }));
  if (effects.household === 'comment' && scene.key) {
    const [speaker, target] = scene.key.split('-');
    if (effects.which === 'first') {
      touch(speaker, { affection: 1 });
      const tag = reactionTag(next.women[target], byId[target]);
      touch(target, { acceptance: tag === 'embarrassed' || tag === 'defiance' ? -1 : 1 });
    } else touch(target, { trust: 1 });
  }
  return { state: next };
}

export function returnScene(state, womanId) {
  const woman = state.women[womanId];
  if (woman.phase !== 'estranged') return { state, error: 'She is not waiting on that.' };
  if (state.day < (woman.estrangedUntil || 0)) return { state, error: 'She asked for space.' };
  return openCourt(state, womanId, 'return');
}

export function talkBlock(state, womanId) {
  const woman = state.women[womanId];
  const blocked = phaseBlock(woman, 'talk');
  if (blocked) return blocked;
  if (state.daily.talk?.[womanId]) return `You already talked at length with ${byId[womanId].name} today.`;
  return null;
}

export function openTalk(state, womanId) {
  const blocked = talkBlock(state, womanId);
  if (blocked) return { state, error: blocked };
  const spent = ensureVisitSlot(state, womanId);
  if (spent.error) return spent;
  const woman = spent.state.women[womanId];
  const { state: next } = applyEffects(spent.state, womanId, { daily: { talk: womanId } });
  if ((woman.grievances || []).includes('stood-up')) {
    const cleared = {
      ...next.women[womanId],
      grievances: next.women[womanId].grievances.filter((id) => id !== 'stood-up'),
    };
    return openCourt(
      { ...next, women: { ...next.women, [womanId]: cleared } },
      womanId,
      'stood-up',
    );
  }
  if (woman.phase === 'met' || woman.phase === 'pursuing') return openCourt(next, womanId, 'smallTalk');
  return {
    state: { ...next, ui: { ...next.ui, mode: 'scene', womanId, scene: { kind: 'talk', womanId } } },
  };
}

export function dateBlock(state, womanId, date) {
  const woman = state.women[womanId];
  const blocked = phaseBlock(woman, 'date');
  if (blocked) return blocked;
  const tier = date?.tier || 'regular';
  if (tier === 'first' && !['pursuing', 'dating', 'partner'].includes(woman.phase)) {
    return 'She has not agreed to be courted.';
  }
  if ((tier === 'regular' || tier === 'late') && !CLOSE.has(woman.phase)) {
    return 'Ask her to make this something first.';
  }
  return null;
}

export function buyGarment(state, womanId, garmentId, options = {}) {
  const garment = GARMENT_MAP[garmentId];
  if (!garment || garment.womanId !== womanId || !garment.shop) return { state, error: 'That is not for sale.' };
  if ((state.stageScale || 12) < 16 && garment.fitsThrough > 12) return { state, error: 'That size is not cut yet.' };
  const woman = state.women[womanId];
  if ((woman.wardrobe?.owned || []).some((row) => row.id === garmentId)) return { state, error: 'She already owns that.' };
  let price = garment.price;
  let tech = { ...(state.tech || {}) };
  if (tech.loomVoucher) {
    price = Math.round(price * 0.5);
    tech.loomVoucher = false;
  }
  if (state.money < price) return { state, error: `You need §${price}.` };
  const record = { id: garmentId, ruined: false, strainBonus: hasTech(state, 'loom-reinforcement') ? 1 : 0 };
  const paid = {
    ...state,
    money: state.money - price,
    tech,
    women: {
      ...state.women,
      [womanId]: { ...woman, wardrobe: { ...woman.wardrobe, owned: [...(woman.wardrobe?.owned || []), record] } },
    },
  };
  if (options.silent) return { state: paid };
  return { state: openFitting(paid, womanId, garmentId, price) };
}

function openFitting(state, womanId, garmentId, price) {
  return {
    ...state,
    ui: {
      ...state.ui,
      mode: 'scene',
      womanId,
      scene: { kind: 'fitting', womanId, garmentId, price, returnTo: 'wardrobe' },
    },
  };
}

function clothFact(record, stage, garment) {
  if (!record || !garment) return 'Nothing you bought her is on her body.';
  const fit = record.ruined ? 'bursts' : garmentFit(record, stage);
  if (fit === 'bursts') return `${garment.name} has already failed. The seam is still in the room.`;
  if (fit === 'strains') return `${garment.name} is holding, and only just.`;
  return `${garment.name} still closes. The size you paid for is the size she is wearing.`;
}

function freshFact(record, stage, garment) {
  if (!record || !garment) return 'The new clothes are not in her hands.';
  const fit = garmentFit(record, stage);
  if (fit === 'bursts') return `${garment.name} will not close over her. You bought a size she has already left.`;
  if (fit === 'strains') return `${garment.name} closes and complains. One stage more and it loses.`;
  return `${garment.name} closes over her. The size you paid for meets the size she is.`;
}

function fittingDoor(state, womanId) {
  if (state.women[womanId]?.residence !== 'player') return '';
  const ids = residentsOf(state).filter((id) => {
    if (id === womanId) return false;
    const phase = state.women[id].phase;
    return phase === 'dating' || phase === 'partner';
  });
  ids.sort((a, b) => (state.women[b].affection || 0) - (state.women[a].affection || 0) || a.localeCompare(b));
  return ids
    .map((id) => {
      const tag = reactionTag(state.women[id], byId[id]);
      return `${byId[id].name} is in the doorway. ${DOOR[id]?.[tag] || ''}`;
    })
    .join('\n\n');
}

function fittingProse(state, scene) {
  const woman = state.women[scene.womanId];
  const def = byId[scene.womanId];
  const stage = woman.stage || 1;
  const row = def.stages[stage - 1] || {};
  const fresh = (woman.wardrobe?.owned || []).find((entry) => entry.id === scene.garmentId);
  const garment = GARMENT_MAP[scene.garmentId];
  const old = wornRecord(woman);
  const oldGarment = old && old.id !== scene.garmentId ? GARMENT_MAP[old.id] : null;
  const tag = reactionTag(woman, def);
  const body = firstSentence(row.mobility);
  const opener = scene.price == null
    ? `She takes ${garment?.name || 'something she already owns'} down from the closet. No money changes hands. She tries it on in front of you.`
    : `You spent §${scene.price} on ${garment?.name || 'the new clothes'}. She tries them on before they can disappear into a closet.`;
  return [
    opener,
    oldGarment ? `What she was wearing: ${clothFact(old, stage, oldGarment)}` : 'She was not wearing anything you had bought.',
    `The new one: ${freshFact(fresh, stage, garment)}`,
    body,
    `${def.name} says it to the cloth. ${FITTING[scene.womanId]?.[tag] || ''}`,
    fittingDoor(state, scene.womanId),
  ].filter(Boolean).join('\n\n');
}

function outfitClause(woman) {
  const worn = wornRecord(woman);
  const garment = worn ? GARMENT_MAP[worn.id] : null;
  if (!garment) return 'She is in nothing you bought her.';
  const fit = worn.ruined ? 'bursts' : garmentFit(worn, woman.stage || 1);
  if (fit === 'bursts') return `${garment.name} has already failed on her.`;
  if (fit === 'strains') return `${garment.name} is holding, and only just.`;
  return `${garment.name} still closes on her.`;
}

function dateClothes(state, womanId) {
  const woman = state.women[womanId];
  const def = byId[womanId];
  const worn = wornRecord(woman);
  const garment = worn ? GARMENT_MAP[worn.id] : null;
  const name = garment?.name || 'nothing you bought';
  const tag = reactionTag(woman, def);
  const said = (WORN[womanId]?.[tag] || '').replaceAll('{garment}', name);
  const stage = woman.stage || 1;
  const row = def.stages[stage - 1] || {};
  const fact = garment ? clothFact(worn, stage, garment) : 'Nothing you bought her is on her body.';
  const body = firstSentence(row.mobility);
  return [said, `What she wore out: ${fact}`, body].filter(Boolean).join('\n\n');
}

function roomAside(state, womanId, date) {
  const woman = state.women[womanId];
  const def = byId[womanId];
  const worn = wornRecord(woman);
  const garment = worn ? GARMENT_MAP[worn.id] : null;
  const name = garment?.name || 'nothing you bought';
  const fit = !garment ? 'none' : worn.ruined ? 'bursts' : garmentFit(worn, woman.stage);
  const tag = reactionTag(woman, def);
  const answer = (HEARD[womanId]?.[tag] || '').replaceAll('{garment}', name);
  const seen = FIT_SEEN[fit] || FIT_SEEN.none;
  let remark = '';
  if (date.home) {
    if (woman.residence !== 'player' && !residentsOf(state).length) return '';
    const ids = residentsOf(state).filter((id) => {
      if (id === womanId) return false;
      const phase = state.women[id].phase;
      return phase === 'dating' || phase === 'partner';
    });
    if (!ids.length) return '';
    remark = ids
      .map((id) => {
        const mood = reactionTag(state.women[id], byId[id]);
        return `${byId[id].name} sees ${name}. ${DOOR[id]?.[mood] || ''} ${seen}`;
      })
      .join('\n\n');
  } else {
    const line = ROOM[date.place]?.[bandOf(woman.stage)];
    if (!line) return '';
    remark = `${line.replaceAll('{garment}', name)} ${seen}`;
  }
  return [remark, answer].filter(Boolean).join('\n\n');
}

export function equipGarment(state, womanId, garmentId, options = {}) {
  const woman = state.women[womanId];
  const owned = (woman.wardrobe?.owned || []).find((row) => row.id === garmentId);
  if (!owned || owned.ruined || garmentFit(owned, woman.stage) === 'bursts') return { state, error: 'That cannot be worn.' };
  if (!options.silent) return { state: openFitting(state, womanId, garmentId, null) };
  let flags = woman.flags || [];
  if (GARMENT_MAP[garmentId]?.slot === 'support' && !flags.includes('sling')) flags = [...flags, 'sling'];
  return {
    state: {
      ...state,
      women: {
        ...state.women,
        [womanId]: { ...woman, flags, wardrobe: { ...woman.wardrobe, wearing: garmentId } },
      },
    },
  };
}

export function borrowGarment(state, womanId, lenderId, garmentId) {
  const lender = state.women[lenderId];
  const borrower = state.women[womanId];
  if (!lender || !borrower) return { state, error: 'That cannot be worn.' };
  if (!(lender.phase === 'partner' || lender.residence === 'player')) return { state, error: 'That cannot be worn.' };
  const owned = (lender.wardrobe?.owned || []).find((row) => row.id === garmentId);
  if (!owned || owned.ruined || garmentFit(owned, borrower.stage) !== 'fits') return { state, error: 'That cannot be worn.' };
  const next = {
    ...state,
    women: {
      ...state.women,
      [womanId]: {
        ...borrower,
        wardrobe: {
          ...borrower.wardrobe,
          borrowed: { id: garmentId, from: lenderId, untilDay: state.day + 1 },
          wearing: garmentId,
        },
      },
    },
  };
  return openCourt(next, womanId, 'borrow');
}

function applyWardrobeChoice(state, womanId, effects = {}) {
  if (!womanId || !effects) return { state };
  if (effects.strainBuy) {
    const bought = buyGarment(state, womanId, effects.strainBuy, { silent: true });
    if (bought.error) return bought;
    return equipGarment(bought.state, womanId, effects.strainBuy, { silent: true });
  }
  if (effects.strainBorrow) {
    const loan = borrowGarment(state, womanId, effects.strainBorrow.from, effects.strainBorrow.id);
    if (loan.error) return loan;
    return { ...loan, redirect: true };
  }
  if (effects.burst === 'shirt') {
    const woman = state.women[womanId];
    return {
      state: {
        ...state,
        women: {
          ...state.women,
          [womanId]: {
            ...woman,
            wardrobe: {
              ...woman.wardrobe,
              borrowed: { id: 'player-shirt', from: 'player', untilDay: state.day + 1 },
              wearing: 'player-shirt',
            },
          },
        },
      },
    };
  }
  return { state };
}

export function openDate(state, womanId, dateId) {
  const def = byId[womanId];
  const date = def?.dates.find((entry) => entry.id === dateId);
  if (!date) return { state, error: 'That evening does not exist.' };
  const blocked = dateBlock(state, womanId, date);
  if (blocked) return { state, error: blocked };
  const needed = dateSlot(def, date);
  if (SLOTS.every((name) => state.daily?.slots?.[name])) return { state, error: 'The day is full.' };
  if (!scheduleAllows(def, state.day, needed, date)) return { state, error: 'She is working then.' };
  if (state.daily?.slots?.[needed]) return { state, error: 'That part of the day is taken.' };
  if (def.id === 'june' && date.id === 'ridge' && isStorm(state.day)) {
    return { state, error: 'The ridge is closed. She is on the gate.' };
  }
  const woman = state.women[womanId];
  if (!date.home && isStuckIn(woman)) return { state, error: 'She has nothing she can wear out the door.' };
  const lock = date.locked?.(woman, state);
  if (lock) return { state, error: lock };
  if (state.daily.dates[womanId]) return { state, error: 'You already went out with her today.' };
  if (state.money < date.cost) return { state, error: 'You cannot cover the evening.' };
  const spent = spendSlot(state, needed, { kind: 'date', womanId, placeId: date.place || null });
  if (spent.error) return spent;
  const worn = wornRecord(woman);
  const garment = worn ? GARMENT_MAP[worn.id] : null;
  if (!date.home && garment?.public !== false && worn && garmentFit(worn, woman.stage) === 'strains' && !woman.wardrobe?.outBurst?.[worn.id]) {
    const owned = (woman.wardrobe.owned || []).map((row) => (row.id === worn.id ? { ...row, ruined: true } : row));
    const burstState = {
      ...spent.state,
      women: {
        ...spent.state.women,
        [womanId]: {
          ...spent.state.women[womanId],
          wardrobe: {
            ...spent.state.women[womanId].wardrobe,
            owned,
            wearing: null,
            outBurst: { ...(woman.wardrobe?.outBurst || {}), [worn.id]: true },
          },
        },
      },
    };
    const { state: charged } = applyEffects(burstState, womanId, {
      money: -date.cost,
      daily: { date: womanId },
      journal: `Day ${state.day}: ${def.name} — ${date.title}, interrupted.`,
    });
    return {
      state: {
        ...charged,
        ui: {
          ...charged.ui,
          mode: 'scene',
          womanId,
          scene: { kind: 'burst', where: 'out', womanId, garmentId: worn.id, dateId, cost: date.cost, nodeId: date.start, returnTo: 'visit' },
        },
      },
    };
  }
  const { state: next } = applyEffects(spent.state, womanId, {
    money: -date.cost,
    daily: { date: womanId },
    journal: `Day ${state.day}: ${def.name} — ${date.title}.`,
  });
  const stuck = maybeStuck(next, womanId, date.place);
  if (stuck) {
    return {
      state: {
        ...next,
        ui: {
          ...next.ui,
          mode: 'queue',
          womanId,
          scene: null,
          resume: { mode: 'visit', womanId, scene: null },
          queue: [
            { type: 'stuck', womanId, siteId: stuck.id, placeId: date.place, dateId, cost: date.cost, nodeId: date.start },
            { type: 'date', womanId, dateId, nodeId: date.start, arrived: reactionTag(next.women[womanId], def) },
          ],
        },
      },
    };
  }
  return {
    state: {
      ...next,
      ui: { ...next.ui, mode: 'scene', womanId, scene: dateArrival(next, womanId, dateId, date.start) },
    },
  };
}

export function openIntimacy(state, womanId) {
  const def = byId[womanId];
  const woman = state.women[womanId];
  const blocked = phaseBlock(woman, 'intimacy');
  if (blocked) return { state, error: blocked };
  if (!CLOSE.has(woman.phase)) return { state, error: 'You are not there yet.' };
  if (state.daily.intimacy[womanId]) return { state, error: 'You already had that closeness today.' };
  const block = intimacyBlock(def, woman);
  if (block) return { state, error: block };
  const spent = ensureVisitSlot(state, womanId);
  if (spent.error) return spent;
  const { state: next } = applyEffects(spent.state, womanId, { daily: { intimacy: womanId } });
  return { state: { ...next, ui: { ...next.ui, mode: 'scene', womanId, scene: { kind: 'intimacy', womanId } } } };
}

export function openCare(state, womanId) {
  const def = byId[womanId];
  const woman = state.women[womanId];
  const blocked = phaseBlock(woman, 'care');
  if (blocked) return { state, error: blocked };
  if (!CLOSE.has(woman.phase)) return { state, error: 'That kind of help comes after she has said yes.' };
  if (state.daily.care[womanId]) return { state, error: `You already took care of ${def.name} today.` };
  const spent = ensureVisitSlot(state, womanId);
  if (spent.error) return spent;
  const { state: next } = applyEffects(spent.state, womanId, { daily: { care: womanId } });
  return { state: { ...next, ui: { ...next.ui, mode: 'scene', womanId, scene: { kind: 'care', womanId } } } };
}

export function openEvent(state, womanId) {
  const woman = state.women[womanId];
  const owner = eventOwner(byId[womanId], woman.stage);
  if (woman.seenEvent[String(owner)]) return { state, error: 'You already lived that moment with her.' };
  return {
    state: enterQueue(state, [{ type: 'event', womanId, stage: owner }], { mode: 'visit', womanId, scene: null }),
  };
}

export function eventOwner(def, stage) {
  for (let index = stage - 1; index >= 0; index -= 1) {
    if (def.stages[index]?.event) return index + 1;
  }
  return stage;
}

export function openTable(state) {
  const lock = tableLock(state);
  if (lock) return { state, error: lock };
  const spent = spendSlot(state, 'evening', { kind: 'table', placeId: 'cazuela' });
  if (spent.error) return spent;
  const { state: next } = applyEffects(spent.state, null, {
    money: -25,
    journal: `Day ${state.day}: the long table at Cazuela.`,
  });
  return {
    state: { ...next, lastTable: next.day, ui: { ...next.ui, mode: 'scene', womanId: null, scene: { kind: 'table' } } },
  };
}

function careChoices(def, woman) {
  const late = woman.stage >= LATE_AT;
  const mid = woman.stage >= 5;
  return [
    {
      label: late ? 'Wash and settle the places she cannot reach.' : 'Help her out of whatever is pinching.',
      effects: { trust: 3, affection: 2, acceptance: 2 },
      reply: late
        ? `${def.name} directs you in short phrases and then goes quiet, the way people do when help is finally the right shape. “That’s enough,” she says. “Stay anyway.”`
        : `You ease straps, seams, the red line of a waistband. ${def.name} breathes like someone set down. “Don’t make it a production,” she says, and keeps your hand.`,
    },
    {
      label: mid ? 'Rub what the day did to her joints.' : 'Sit with her and do nothing useful.',
      effects: { trust: 2, affection: 3, acceptance: 1 },
      reply: mid
        ? `Your hands find the work: ankles, the small of her back, the soft weight she has stopped apologizing for. ${def.name} lets the noise drain out of her face.`
        : `You sit. The city can want things. For a while neither of you does. ${def.name} leans, testing whether you’ll stay if nothing is being gained. You stay.`,
    },
    {
      label: 'Eat with her, no agenda.',
      effects: { weight: 6, affection: 2, hunger: -12, acceptance: 1 },
      reply: `It is not a dose and not a dare. You share a plate. ${def.name} eats more than she meant to and looks, afterward, as if that might be allowed.`,
    },
  ];
}

function dateArrival(state, womanId, dateId, nodeId) {
  return {
    kind: 'date',
    womanId,
    dateId,
    nodeId,
    arrived: reactionTag(state.women[womanId], byId[womanId]),
  };
}

function dateFeeling(woman, def, dateId, nodeId, startId, arrived) {
  const night = NIGHT_NAME[def?.id]?.[dateId];
  if (!night) return '';
  const tag = arrived || reactionTag(woman, def);
  if (nodeId === startId) return fillChoice(NIGHT_OPEN[def.id]?.[tag] || '', night);
  const bit = CHOICE_BIT[def.id]?.[dateId]?.[nodeId];
  const shape = MORNING_FEELING[def.id]?.[tag];
  if (!shape || !bit) return '';
  const titled = bit.charAt(0).toUpperCase() + bit.slice(1);
  return fillChoice(shape, night).replaceAll('{Bit}', titled).replaceAll('{bit}', bit);
}

function readingFeelInScene(woman, dateId, arrived) {
  if (!(woman?.flags || []).includes('rival-told')) return '';
  const home = (dateId === 'couch' || dateId === 'platform-night') && (woman.stage || 1) >= 12;
  if (dateId !== 'shelf' && !home) return '';
  return READING_FEELING[arrived || reactionTag(woman, byId.mira)] || '';
}

function readingAside(woman, dateId, nodeId, startId, arrived) {
  if (!(woman?.flags || []).includes('rival-told')) return '';
  const kind = ['friend', 'go', 'ask'].find((key) => woman.flags.includes(`rival-${key}`)) || 'ask';
  const tag = arrived || reactionTag(woman, byId.mira);
  if (dateId === 'shelf') {
    if (nodeId === startId) return SHELF_AFTER[kind]?.[tag] || '';
    return SHELF_END[nodeId]?.[kind] || '';
  }
  if ((dateId === 'couch' || dateId === 'platform-night') && (woman.stage || 1) >= 12) {
    if (nodeId === startId) return HOME_AFTER[dateId]?.[kind]?.[tag] || '';
    return HOME_END[dateId]?.[nodeId]?.[kind] || '';
  }
  return '';
}

function rivalAfterView(state) {
  const woman = state.women.mira;
  const kind = ['friend', 'go', 'ask'].find((key) => (woman?.flags || []).includes(`rival-${key}`)) || 'ask';
  const block = RIVAL_AFTER[kind];
  const name = garmentName(woman) || 'what she has on';
  const dress = (text) => String(text || '').replaceAll('{garment}', name);
  const tag = reactionTag(woman, byId.mira);
  const clause = outfitClause(woman);
  return {
    title: 'After the reading',
    prose: [dress(block[bandOf(woman?.stage || 1)]), clause, dress(block.feel[tag])].filter(Boolean).join('\n\n'),
    choices: block.choices.map((choice) => ({
      ...choice,
      reply: `${dress(choice.reply)}\n\n${clause}`,
    })),
    end: false,
    womanId: 'mira',
    kind: 'court',
  };
}

function courtView(state, scene) {
  if (scene.beat === 'rival-after') return rivalAfterView(state);
  if (scene.beat === 'poly') {
    const ids = Object.entries(state.women)
      .filter(([, woman]) => CLOSE.has(woman.phase))
      .map(([id]) => id);
    const worn = ids.length > 1 ? `\n\n${breakfastTable(state.women, ids)}\n\n${quietExchange(state.women, ids)}` : '';
    const lines = ids.map((id) => {
      const name = garmentName(state.women[id]) || 'what she has on';
      return String(copy.POLY.lines[id] || '').replaceAll('{garment}', name);
    });
    const prose = [copy.POLY.prose, ...lines, worn.trim()].filter(Boolean).join('\n\n');
    const choices = copy.POLY.choices.map((choice) => ({ ...choice, reply: `${choice.reply || ''}${worn}` }));
    return { title: 'An open question', prose, choices, end: false, womanId: null, kind: 'court' };
  }
  const def = byId[scene.womanId];
  const beat = def?.courtScenes?.[scene.beat];
  const node = beat?.nodes?.[scene.nodeId || beat?.start];
  const ctx = makeCtx(state, scene.womanId);
  const woman = state.women[scene.womanId];
  const name = garmentName(woman);
  const dress = (text) => inTheseClothes(resolveText(text, ctx), name);
  const clause = scene.beat === 'rival' ? `\n\n${outfitClause(woman)}` : '';
  return {
    title: def ? def.name : 'Court',
    prose: `${dress(node?.prose || '')}${clause}`,
    choices: (node?.choices || []).map((choice) => ({
      ...choice,
      reply: choice.reply ? `${dress(choice.reply)}${clause}` : choice.reply,
    })),
    end: !!node?.end || (node?.choices || []).length === 0,
    womanId: scene.womanId,
    kind: 'court',
  };
}

export function resolveScene(state) {
  const scene = state.ui.scene;
  if (!scene) return null;
  if (scene.kind === 'table') {
    const ctx = makeCtx(state, null);
    let prose = resolveText(TABLE.prose(ctx), ctx);
    const guests = tableGuests(state);
    if (guests.length >= 2) {
      const pairs = [];
      for (let i = 0; i < guests.length; i += 1) {
        for (let j = 0; j < guests.length; j += 1) {
          if (i !== j) pairs.push([guests[i], guests[j]]);
        }
      }
      const pair = pairs[(state.day + (state.seed || 0)) % pairs.length];
      const line = byId[pair[0]]?.onHer?.[pair[1]]?.[bandOf(state.women[pair[0]].stage)];
      if (line) prose = `${prose}\n\n${line}`;
    }
    const seats = guests
      .map((id) => {
        const line = TABLE_SEAT[id]?.[reactionTag(state.women[id], byId[id])];
        return line ? inTheseClothes(line, garmentName(state.women[id])) : '';
      })
      .filter(Boolean);
    if (seats.length) prose = `${prose}\n\n${seats.join('\n\n')}`;
    const choices = state.daily?.blessTable
      ? TABLE.choices.map((choice) => {
          const guests = choice.effects?.guests;
          if (!guests || !guests.weight) return choice;
          return { ...choice, effects: { ...choice.effects, guests: { ...guests, weight: guests.weight + 6 } } };
        })
      : TABLE.choices;
    return { title: TABLE.title, prose, choices, end: false, womanId: null, kind: 'table' };
  }
  if (scene.kind === 'town' || scene.kind === 'rite') {
    const choices = scene.choices || [];
    return { title: scene.title || 'The district', prose: scene.prose || '', choices, end: choices.length === 0, womanId: null, kind: scene.kind };
  }
  if (scene.kind === 'court') return courtView(state, scene);
  if (scene.kind === 'gesture') {
    const gesture = GESTURE_MAP[`${scene.womanId}:${scene.gestureId}`];
    if (!gesture) return { title: 'Courting', prose: '', choices: [], end: true, womanId: scene.womanId, kind: 'gesture' };
    const woman = state.women[scene.womanId];
    const name = garmentName(woman);
    return {
      title: gesture.title,
      prose: inTheseClothes(gesture.prose, name),
      choices: gesture.choices.map((choice) => ({
        ...choice,
        reply: inTheseClothes(choice.reply, name),
        effects: { ...(choice.effects || {}), gesture: gesture.id, weight: 0 },
      })),
      end: false,
      womanId: scene.womanId,
      kind: 'gesture',
    };
  }
  if (scene.kind === 'household') {
    const choices = householdChoices(state, scene);
    return { title: scene.beat || 'Home', prose: scene.prose || householdProse(scene.beat, scene.key, state.women, state.day), choices, end: choices.length === 0, womanId: scene.womanId || null, kind: 'household' };
  }
  if (scene.kind === 'look') {
    const def = byId[scene.womanId];
    const woman = state.women[scene.womanId];
    const tag = reactionTag(woman, def);
    const pair = LOOK_EFFECTS[tag] || LOOK_EFFECTS.denial;
    const reply = def.lookReplies?.[tag] || '';
    const seen = outfitClause(woman);
    return {
      title: 'Look',
      prose: composeLook(state, scene.womanId),
      choices: [
        { label: 'Say what you see.', effects: pair[0], reply: `You say what you see. ${seen} ${reply}` },
        { label: 'Say nothing and stay.', effects: pair[1], reply: `You don’t name it. ${reply}` },
      ],
      end: false,
      womanId: scene.womanId,
      kind: 'look',
    };
  }
  if (scene.kind === 'fair') {
    const lines = (scene.attendees || []).map((id) => {
      const woman = state.women[id];
      const name = garmentName(woman);
      const bandLine = inTheseClothes(copy.FAIR.lines[id]?.[bandOf(woman.stage)], name);
      const mood = inTheseClothes(copy.FAIR.mood?.[id]?.[reactionTag(woman, byId[id])], name);
      return [bandLine, mood].filter(Boolean).join(' ');
    }).filter(Boolean);
    return {
      title: 'River fair',
      prose: [copy.FAIR.setup, ...lines].filter(Boolean).join('\n\n'),
      choices: [
        { label: 'Walk the row with them.', effects: { fair: 'walk' }, reply: copy.FAIR.replies.walk },
        { label: 'Buy the fry stand.', effects: { fair: 'fry' }, reply: copy.FAIR.replies.fry },
      ],
      end: false,
      womanId: null,
      kind: 'fair',
    };
  }
  if (scene.kind === 'stuck') {
    const def = byId[scene.womanId];
    const woman = state.women[scene.womanId];
    const band = bandOf(woman.stage) === 'early' ? 'mid' : bandOf(woman.stage);
    const pack = def.stuck?.[scene.siteId]?.[band] || def.stuck?.[scene.siteId]?.mid;
    const tag = reactionTag(woman, def);
    const help = { trust: 3, affection: 1, ...(tag === 'embarrassed' || tag === 'defiance' ? { acceptance: 2 } : {}) };
    let watch = {};
    if (tag === 'pride' || tag === 'hunger') watch = { affection: 2, acceptance: 2 };
    else if (tag === 'embarrassed' || tag === 'defiance') watch = { trust: -3, affection: -1 };
    else if (tag === 'denial') watch = { acceptance: -1, trust: -1 };
    else watch = { dependency: 2, affection: 1 };
    const leave = {};
    if (tag === 'embarrassed' || tag === 'defiance') leave.trust = 1;
    if (tag === 'pride') leave.affection = -1;
    const name = garmentName(woman);
    const dress = (text) => inTheseClothes(text, name);
    const choices = [
      { label: 'Help.', effects: { ...help, stuck: 'help' }, reply: dress(pack?.help || '') },
      { label: 'Watch.', effects: { ...watch, stuck: 'watch' }, reply: dress(pack?.watch || '') },
      { label: 'Turn back.', effects: { ...leave, stuck: 'leave' }, reply: dress(pack?.leave || '') },
    ];
    if (hasTech(state, 'cover-press') && state.money >= 30) {
      choices.push({ label: 'Handle the room.', effects: { ...help, stuck: 'press', money: -30 }, reply: dress(pack?.help || '') });
    }
    const aside = STUCK_ASIDE[scene.womanId]?.[tag] || '';
    return {
      title: 'Stuck',
      prose: [dress(npcParagraph(state, scene.placeId, scene.womanId)), dress(aside), dress(pack?.setup)].filter(Boolean).join('\n\n'),
      choices,
      end: false,
      womanId: scene.womanId,
      kind: 'stuck',
      siteId: scene.siteId,
    };
  }
  if (scene.kind === 'fitting') {
    const woman = state.women[scene.womanId];
    const fresh = (woman?.wardrobe?.owned || []).find((entry) => entry.id === scene.garmentId);
    const fit = fresh ? garmentFit(fresh, woman.stage || 1) : 'bursts';
    const choices = fit === 'bursts'
      ? [{ label: 'It will not close.', effects: {}, reply: 'She gets it partway and stops. The new size will not close. It stays bought, and unworn.' }]
      : [
          { label: 'Have her wear it.', effects: { wear: scene.garmentId, affection: 1 }, reply: 'She wears it. The old one stays in the room, failed or folded, and the new one is what she is in.' },
          { label: 'Leave it in the closet.', effects: {}, reply: 'It stays in the closet. She is still in whatever she had on.' },
        ];
    return { title: 'Fitting', prose: fittingProse(state, scene), choices, end: false, womanId: scene.womanId, kind: 'fitting' };
  }
  if (scene.kind === 'burst') {
    const garment = GARMENT_MAP[scene.garmentId];
    const woman = state.women[scene.womanId];
    const choices = [{ label: 'Take her home.', effects: { burst: 'home' }, reply: `${byId[scene.womanId].name} says "Take me home," and the ruined ${garment?.name || 'clothes'} stay behind the night.` }];
    if (scene.where === 'out') {
      const replacement = (woman.wardrobe?.owned || []).find((row) => !row.ruined && row.id !== scene.garmentId && garmentFit(row, woman.stage) === 'fits' && GARMENT_MAP[row.id]?.public !== false);
      if (replacement) {
        choices.push({
          label: `She changed into ${GARMENT_MAP[replacement.id]?.name || 'something else'}.`,
          effects: { burst: 'change', garmentId: replacement.id },
          reply: `She says "This one still closes," and the date continues.`,
        });
      }
      if (hasTech(state, 'cover-ordinance') || (woman.acceptance || 0) >= 60) {
        choices.push({ label: "Stay out in what's left.", effects: { burst: 'stay' }, reply: 'She says "Then we stay," and the room can look.' });
      }
    } else {
      choices.push({ label: 'Find her something of yours.', effects: { burst: 'shirt' }, reply: 'Your shirt covers what it can. She says "It is yours, so it counts."' });
    }
    const prose = scene.where === 'home' ? garment?.burst || garment?.strain : garment?.burst || garment?.strain;
    return { title: scene.where === 'home' ? 'At home' : 'Out', prose: prose || 'The clothes give up.', choices, end: false, womanId: scene.womanId, kind: 'burst' };
  }
  if (scene.kind === 'strain') {
    const garment = GARMENT_MAP[scene.garmentId];
    const woman = state.women[scene.womanId];
    const recommended = recommendSize(scene.womanId, woman.stage, state.stageScale || 12);
    const choices = [{ label: 'Keep wearing it.', effects: {}, reply: `${byId[scene.womanId].name} says "Leave it," and the seam stays.` }];
    if (recommended && state.money >= (state.tech?.loomVoucher ? Math.round(recommended.price * 0.5) : recommended.price)) {
      choices.push({ label: `Buy the size ${recommended.fitsThrough}.`, effects: { strainBuy: recommended.id }, reply: 'The new size closes. She says "Better."' });
    }
    if (woman.residence === 'player') {
      for (const [lenderId, lender] of Object.entries(state.women)) {
        if (lenderId === scene.womanId || lender.residence !== 'player') continue;
        const loan = (lender.wardrobe?.owned || []).find((row) => !row.ruined && GARMENT_MAP[row.id]?.public !== false && garmentFit(row, woman.stage) === 'fits');
        if (!loan) continue;
        const garmentName = GARMENT_MAP[loan.id]?.name || 'clothes';
        choices.push({
          label: `Borrow ${byId[lenderId].name}'s ${garmentName}.`,
          effects: { strainBorrow: { from: lenderId, id: loan.id } },
          reply: `${byId[lenderId].name} says "Until tomorrow," and the loan closes.`,
        });
      }
    }
    return { title: 'Strain', prose: garment?.strain || 'The cloth complains.', choices, end: false, womanId: scene.womanId, kind: 'strain' };
  }
  if (scene.kind === 'tech') {
    return { title: 'Persistence', prose: scene.prose, choices: [], end: true, womanId: scene.womanId, kind: 'tech' };
  }
  if (scene.kind === 'career') {
    if (scene.ordinary) {
      const woman = state.women[scene.ordinary];
      const name = woman ? garmentName(woman) : '';
      const line = woman ? inTheseClothes(ORDINARY[scene.ordinary]?.[reactionTag(woman, byId[scene.ordinary])], name) : '';
      const second = scene.afterAnother ? inTheseClothes(SECOND[scene.ordinary], name) : '';
      return {
        title: 'After the shift',
        prose: [second, line].filter(Boolean).join('\n\n') || 'The shift is over.',
        choices: [],
        end: true,
        womanId: scene.ordinary,
        kind: 'career',
      };
    }
    if (scene.variant && copy.WORKPLACES[scene.variant]) {
      const block = copy.WORKPLACES[scene.variant];
      const womanId = WORKPLACES.find((entry) => entry.id === scene.variant)?.womanId;
      const woman = womanId ? state.women[womanId] : null;
      const aside = woman ? inTheseClothes(SHIFT[womanId]?.[reactionTag(woman, byId[womanId])], garmentName(woman)) : '';
      return {
        title: block.title || 'Shift',
        prose: [aside, block.prose].filter(Boolean).join('\n\n'),
        choices: block.choices,
        end: false,
        womanId: scene.womanId,
        kind: 'career',
      };
    }
    const promo = copy.PROMOTIONS[scene.key];
    const base = typeof promo === 'string' ? promo : promo?.prose || '';
    const choices = typeof promo === 'object' && promo ? promo.choices || [] : [];
    const hear = scene.beside || closestPartner(state);
    const woman = hear ? state.women[hear] : null;
    const bucket = scene.beside ? 'beside' : 'after';
    const aside = woman && (woman.phase === 'dating' || woman.phase === 'partner')
      ? inTheseClothes(PROMOTE[hear]?.[bucket]?.[reactionTag(woman, byId[hear])], garmentName(woman))
      : '';
    return { title: promo?.title || 'Promotion', prose: [base, aside].filter(Boolean).join('\n\n'), choices, end: choices.length === 0, womanId: hear, kind: 'career' };
  }
  const def = byId[scene.womanId];
  const woman = state.women[scene.womanId];
  const ctx = makeCtx(state, scene.womanId);
  if (scene.followup) {
    return { title: scene.title || 'After', prose: scene.followup, choices: [], end: true, womanId: scene.womanId, kind: scene.kind };
  }
  if (scene.kind === 'date') {
    const date = def.dates.find((entry) => entry.id === scene.dateId);
    const node = date.nodes[scene.nodeId];
    const clothes = scene.nodeId === date.start ? dateClothes(state, scene.womanId) : '';
    const room = scene.nodeId === date.start ? roomAside(state, scene.womanId, date) : '';
    const arrived = scene.arrived || reactionTag(woman, def);
    const preface = scene.nodeId === date.start && (woman.phase === 'dating' || woman.phase === 'partner')
      ? DATE_OPENERS[def.id]?.[woman.phase]?.[arrived]
      : '';
    const reading = readingAside(woman, date.id, scene.nodeId, date.start, arrived);
    const readingFeel = readingFeelInScene(woman, date.id, arrived);
    const feeling = readingFeel ? '' : dateFeeling(woman, def, date.id, scene.nodeId, date.start, arrived);
    const prose = [clothes, preface ? dressSpeech(preface, woman, ctx) : '', dressSpeech(node.prose, woman, ctx), reading ? dressSpeech(reading, woman, ctx) : '', readingFeel, feeling, room].filter(Boolean).join('\n\n');
    const choices = (node.choices || []).map((choice) => ({
      ...choice,
      reply: choice.reply ? dressSpeech(choice.reply, woman, ctx) : choice.reply,
      result: choice.result ? dressSpeech(choice.result, woman, ctx) : choice.result,
      deny: choice.deny ? dressSpeech(choice.deny, woman, ctx) : choice.deny,
    }));
    return { title: date.title, prose, choices, end: !!node.end || choices.length === 0, womanId: scene.womanId, kind: 'date' };
  }
  if (scene.kind === 'talk') {
    const talk = stageField(def, woman.stage, 'talk');
    return {
      title: 'Conversation',
      prose: dressSpeech(talk.line, woman, ctx),
      choices: (talk.choices || []).map((choice) => ({
        ...choice,
        reply: choice.reply ? dressSpeech(choice.reply, woman, ctx) : choice.reply,
      })),
      end: false,
      womanId: scene.womanId,
      kind: 'talk',
    };
  }
  if (scene.kind === 'intimacy') {
    const intimacy = stageField(def, woman.stage, 'intimacy');
    const aside = INTIMACY[def.id]?.[reactionTag(woman, def)] || '';
    const name = garmentName(woman);
    return {
      title: 'Close',
      prose: [inTheseClothes(aside, name), dressSpeech(intimacy.opening, woman, ctx)].filter(Boolean).join('\n\n'),
      choices: intimacy.choices.map((choice) => ({
        ...choice,
        reply: dressSpeech(choice.reply || choice.result, woman, ctx),
      })),
      end: false,
      womanId: scene.womanId,
      kind: 'intimacy',
    };
  }
  if (scene.kind === 'care') {
    return {
      title: 'Care',
      prose: `${def.name} lets you into the ordinary part of the day — the part between dates, where bodies actually live. Stage ${woman.stage}: ${stageName(woman.stage)}.`,
      choices: careChoices(def, woman),
      end: false,
      womanId: scene.womanId,
      kind: 'care',
    };
  }
  return { title: 'Moment', prose: '', choices: [], end: true, womanId: scene.womanId, kind: scene.kind };
}

function stageField(def, stage, key) {
  for (let index = stage - 1; index >= 0; index -= 1) {
    if (def.stages[index]?.[key]) return def.stages[index][key];
  }
  return def.stages[Math.max(0, stage - 1)][key];
}

function expandMarkers(state, womanId, effects = {}) {
  const out = { ...effects };
  const extra = { replySuffix: '', queue: [], redirect: null, deny: false };
  if (!womanId) return { effects: out, extra };
  const woman = state.women[womanId];
  const def = byId[womanId];
  if (out.court === 'reject') {
    delete out.court;
    const strikes = (woman.courtStrikes || 0) + 1;
    out.affection = (out.affection || 0) - 1;
    out.courtStrikes = 1;
    out.cooldown = { key: 'court', days: 3 };
    if (strikes >= 3) {
      out.affection -= 6;
      out.phase = 'estranged';
      out.estrangedUntil = state.day + 6;
      extra.replySuffix = def.courtScenes?.reject?.final || '';
    }
  }
  if (out.breakup) {
    const kind = out.breakup;
    delete out.breakup;
    out.affection = (out.affection || 0) - 12 - (kind === 'blunt' ? 4 : 0);
    out.trust = (out.trust || 0) - 6 + (kind === 'kind' ? 2 : 0);
    out.dependency = (out.dependency || 0) - 4;
    out.phase = 'estranged';
    out.estrangedUntil = state.day + 6;
    out.residence = 'own';
    out.clearExclusive = true;
    if (def.household?.exit) extra.queue.push({ type: 'result', womanId, title: 'Leaving', prose: def.household.exit });
  }
  if (out.returnCourt) {
    delete out.returnCourt;
    out.phase = 'met';
    out.courtStrikesSet = 0;
    out.cooldown = { key: 'court', days: 2 };
  }
  if (out.rival) {
    const kind = out.rival;
    delete out.rival;
    if (kind === 'go' && woman.phase === 'pursuing') out.affection = (out.affection || 0) - 2;
    if (kind === 'ask') {
      if ((woman.trust || 0) >= 12) out.trust = (out.trust || 0) + 1;
      else out.affection = (out.affection || 0) - 1;
    }
    if (kind === 'friend') out.affection = (out.affection || 0) + 2;
    out.flags = [`rival-${kind}`, 'rival-pending'];
  }
  if (out.exclusiveAsk) {
    delete out.exclusiveAsk;
    const rule = COURT_GATES[womanId].exclusive;
    if (rule === 'accepts') {
      out.phase = 'partner';
      out.exclusive = true;
    } else if (rule === 'refuses') extra.redirect = 'exclusiveCounter';
    else if ((woman.trust || 0) < 40) extra.deny = true;
    else {
      out.phase = 'partner';
      out.flag = 'knows-others';
    }
  }
  return { effects: out, extra };
}

function applyChoice(state, view, choice, scene) {
  if (choice.effects?.grantBadge && (state.clinicTier || 0) >= 1) {
    return { state, error: 'Your badge is already live.' };
  }
  if (scene?.kind === 'fair') {
    const bundle = choice.effects?.fair === 'fry' ? { weight: 8, hunger: -10, affection: 1 } : { affection: 2 };
    let cursor = state;
    const crossings = [];
    const bag = { queue: [] };
    for (const id of scene.attendees || []) {
      const result = applyOne(cursor, id, bundle, bag);
      cursor = result.state;
      crossings.push(...result.crossings);
    }
    const queued = queueCrossings(cursor, crossings);
    const prose = resolveText(choice.reply || '', makeCtx(queued.state, null));
    return { state: enterQueue(queued.state, [{ type: 'result', womanId: null, title: 'River fair', prose }, ...queued.items], { mode: 'map', womanId: null, scene: null }) };
  }
  const housed = applyHouseholdEffects(state, scene || {}, choice.effects || {});
  state = housed.state;
  if (choice.effects?.household === 'welcome' && scene?.womanId) return arrivalScene(state, scene.womanId);
  if (choice.effects?.household === 'wait') {
    return { state: enterQueue(state, [{ type: 'result', womanId: scene?.womanId, title: 'Home', prose: choice.reply }], { mode: 'visit', womanId: scene?.womanId, scene: null }) };
  }
  const wardrobed = applyWardrobeChoice(state, view.womanId, choice.effects || {});
  if (wardrobed.error) return wardrobed;
  if (wardrobed.redirect) return { state: wardrobed.state };
  state = wardrobed.state;
  const expanded = expandMarkers(state, view.womanId, choice.effects || {});
  if (expanded.effects.hungerFeed && view.womanId) {
    const woman = state.women[view.womanId];
    if ((state.daily.feeds?.[view.womanId] || 0) >= feedCap(woman)) {
      return { state, error: `${byId[view.womanId].name} has had enough handed to her today. Tomorrow is soon.` };
    }
    expanded.effects.daily = { ...(expanded.effects.daily || {}), feed: view.womanId };
  }
  if (expanded.extra.redirect && scene) {
    return { state: { ...state, ui: { ...state.ui, scene: { ...scene, nodeId: expanded.extra.redirect } } } };
  }
  if (scene?.kind === 'fitting' && choice.effects?.wear) {
    const equipped = equipGarment(state, scene.womanId, choice.effects.wear, { silent: true });
    if (equipped.error) return equipped;
    state = equipped.state;
  }
  const target = view.womanId || null;
  let { state: next, extraQueue, queuedItems = [] } = applyEffects(state, target, expanded.effects);
  extraQueue = [...(extraQueue || []), ...expanded.extra.queue];
  if (scene?.kind === 'burst' && choice.effects?.burst === 'home' && scene.cost) {
    next = { ...next, money: next.money + scene.cost };
  }
  if (scene?.kind === 'burst' && choice.effects?.burst === 'change' && choice.effects.garmentId) {
    const equipped = equipGarment(next, scene.womanId, choice.effects.garmentId, { silent: true });
    if (!equipped.error) next = equipped.state;
  }
  if (scene?.kind === 'burst' && choice.effects?.burst === 'stay') {
    next = { ...next, daily: { ...next.daily, underdressed: scene.womanId } };
  }
  if (scene?.kind === 'burst' && (choice.effects?.burst === 'change' || choice.effects?.burst === 'stay') && scene.dateId) {
    next = {
      ...next,
      ui: {
        ...next.ui,
        mode: 'scene',
        womanId: scene.womanId,
        scene: dateArrival(next, scene.womanId, scene.dateId, scene.nodeId || 'a'),
        queue: [],
      },
    };
    return { state: next };
  }
  if (scene?.kind === 'date' && scene.dateId && scene.womanId) {
    const def = byId[scene.womanId];
    const date = def.dates.find((entry) => entry.id === scene.dateId);
    const terminal = !choice.next || date?.nodes?.[choice.next]?.end;
    if (terminal) {
      const woman = next.women[scene.womanId];
      const done = new Set(woman.datesDone || []);
      done.add(scene.dateId);
      next = {
        ...next,
        women: {
          ...next.women,
          [scene.womanId]: {
            ...woman,
            datesDone: [...done],
            lastDate: {
              id: scene.dateId,
              day: state.day,
              node: choice.next || null,
              ...(typeof choice.effects?.hunger === 'number' && choice.effects.hunger < 0 ? { fed: true } : {}),
            },
          },
        },
      };
    }
  }
  if (choice.next && scene && (scene.kind === 'date' || scene.kind === 'court')) {
    const sceneNext = { ...scene, nodeId: choice.next, followup: null };
    if (next.ui.mode === 'queue') {
      next = { ...next, ui: { ...next.ui, resume: { mode: 'scene', scene: sceneNext, womanId: scene.womanId } } };
    } else {
      next = { ...next, ui: { ...next.ui, scene: sceneNext } };
    }
    return { state: next };
  }
  const ctx = makeCtx(next, view.womanId);
  const baseReply = expanded.extra.deny && choice.deny ? choice.deny : choice.reply || choice.result || 'She lets the moment settle.';
  const prose = [resolveText(baseReply, ctx), expanded.extra.replySuffix].filter(Boolean).join(' ');
  const items = [{ type: 'result', womanId: view.womanId, title: view.title, prose }, ...extraQueue];
  const resume = scene?.kind === 'fitting'
    ? { mode: 'wardrobe', womanId: scene.womanId, scene: null }
    : !view.womanId || view.kind === 'table'
      ? { mode: 'home', womanId: null, scene: null }
      : { mode: 'visit', womanId: view.womanId, scene: null };
  if (next.ui.mode === 'queue') {
    const already = new Set(queuedItems);
    const rest = next.ui.queue.filter((item) => !already.has(item));
    return { state: { ...next, ui: { ...next.ui, queue: [...items, ...queuedItems, ...rest], resume } } };
  }
  return { state: enterQueue(next, [...items, ...queuedItems], resume) };
}

export function chooseScene(state, index) {
  const view = resolveScene(state);
  const choice = view?.choices?.[index];
  if (!choice) return { state, error: 'That choice has closed.' };
  if (choice.requires && view.womanId && !choice.requires(state.women[view.womanId], state)) {
    return { state, error: choice.lockedReason || 'Not now.' };
  }
  return applyChoice(state, view, choice, state.ui.scene);
}

export function finishScene(state) {
  const scene = state.ui.scene;
  const back = scene?.returnTo || scene?.kind === 'career' || scene?.kind === 'table' || !scene?.womanId ? 'home' : 'visit';
  return { ...state, ui: { ...state.ui, mode: back, scene: null, womanId: scene?.womanId || state.ui.womanId } };
}

export function presentQueue(state) {
  const head = state.ui.queue?.[0];
  if (!head) return null;
  if (head.type === 'morning') return { type: 'morning', report: head.report };
  if (head.type === 'town') {
    const view = districtView(state);
    return {
      type: 'town',
      kicker: 'River Signal',
      title: 'The district kept the night',
      prose: `${view.ticker} ${view.accommodations.map((row) => row.text).join(' ')}`,
      choices: [],
    };
  }
  if (head.type === 'result') return { type: 'result', title: head.title, prose: head.prose, womanId: head.womanId, choices: [] };
  if (head.type === 'household') {
    return resolveScene({ ...state, ui: { ...state.ui, scene: { kind: 'household', ...head } } });
  }
  if (head.type === 'between') {
    return {
      type: 'between',
      title: 'The same kitchen',
      prose: betweenProse(state, head.ids),
      choices: [
        { label: 'Let them finish.', effects: { between: 'listen' }, reply: 'You stay quiet. They keep the day between them.' },
        { label: 'Sit between them.', effects: { between: 'sit' }, reply: 'You sit where both of them can see you. The day becomes one table.' },
      ],
    };
  }
  if (head.type === 'ordinary') {
    return resolveScene({
      ...state,
      ui: { ...state.ui, scene: { kind: 'career', ordinary: head.womanId, afterAnother: head.afterAnother } },
    });
  }
  if (head.type === 'fair') {
    return resolveScene({ ...state, ui: { ...state.ui, scene: { kind: 'fair', attendees: head.attendees } } });
  }
  if (head.type === 'strain' || head.type === 'burst' || head.type === 'stuck' || head.type === 'date') {
    const kind = head.type === 'date' ? 'date' : head.type;
    return resolveScene({ ...state, ui: { ...state.ui, scene: { kind, ...head } } });
  }
  if (head.type === 'court') {
    const view = courtView(state, { kind: 'court', beat: head.beat, womanId: head.womanId, nodeId: head.nodeId || null });
    return { ...view, type: 'court' };
  }
  const def = byId[head.womanId];
  if (!def) return null;
  const stageDef = def.stages[(head.stage || state.women[head.womanId].stage) - 1];
  if (head.type === 'stage') {
    const woman = state.women[head.womanId];
    const name = garmentName(woman);
    return {
      type: 'stage',
      title: `${def.name} · ${stageName(head.stage)}`,
      stage: head.stage,
      womanId: head.womanId,
      prose: [inTheseClothes(stageDef.body, name), outfitClause(woman), firstSentence(stageDef.mobility)].filter(Boolean).join('\n\n'),
      choices: [],
    };
  }
  if (head.type === 'event') {
    const owner = stageDef?.event ? stageDef : stageFieldOwner(def, head.stage);
    const woman = state.women[head.womanId];
    const ctx = makeCtx(state, head.womanId);
    const name = garmentName(woman);
    return {
      type: 'event',
      title: owner.event.title,
      stage: head.stage,
      womanId: head.womanId,
      prose: inTheseClothes(resolveText(owner.event.prose, ctx), name),
      choices: (owner.event.choices || []).map((choice) => ({
        ...choice,
        reply: choice.reply ? inTheseClothes(resolveText(choice.reply, ctx), name) : choice.reply,
      })),
    };
  }
  if (head.type === 'ambient') {
    const amb = def.ambients[head.band][head.index];
    const woman = state.women[head.womanId];
    const ctx = makeCtx(state, head.womanId);
    const name = garmentName(woman);
    return {
      type: 'ambient',
      title: amb.title,
      womanId: head.womanId,
      prose: inTheseClothes(resolveText(amb.prose, ctx), name),
      choices: (amb.choices || []).map((choice) => ({
        ...choice,
        reply: choice.reply ? inTheseClothes(resolveText(choice.reply, ctx), name) : choice.reply,
      })),
    };
  }
  return null;
}

function stageFieldOwner(def, stage) {
  for (let index = stage - 1; index >= 0; index -= 1) {
    if (def.stages[index]?.event) return def.stages[index];
  }
  return def.stages[stage - 1];
}

export function resolveQueueChoice(state, index) {
  const head = state.ui.queue[0];
  const view = presentQueue(state);
  const choice = view?.choices?.[index];
  if (!choice) return { state, error: 'That choice has closed.' };
  if (head.type === 'between') {
    let next = state;
    const bundle = choice.effects?.between === 'sit' ? { affection: 1, trust: 1 } : { affection: 1 };
    for (const id of head.ids || []) {
      next = applyOne(next, id, bundle, { queue: [] }).state;
    }
    const rest = next.ui.queue.slice(1);
    return {
      state: {
        ...next,
        ui: {
          ...next.ui,
          mode: 'queue',
          queue: [{ type: 'result', title: view.title, prose: choice.reply }, ...rest],
        },
      },
    };
  }
  const housed = applyHouseholdEffects(state, head, choice.effects || {});
  state = housed.state;
  const wardrobed = applyWardrobeChoice(state, head.womanId, choice.effects || {});
  if (wardrobed.error) return wardrobed;
  if (wardrobed.redirect) return { state: wardrobed.state };
  state = wardrobed.state;
  const expanded = expandMarkers(state, head.womanId, choice.effects || {});
  if (head.type === 'date' && choice.next) {
    const rest = state.ui.queue.slice(1);
    const headNext = { ...head, nodeId: choice.next };
    let { state: next } = applyEffects(state, head.womanId, expanded.effects);
    const def = byId[head.womanId];
    const date = def?.dates.find((entry) => entry.id === head.dateId);
    if (date?.nodes?.[choice.next]?.end) {
      const woman = next.women[head.womanId];
      const done = new Set(woman.datesDone || []);
      done.add(head.dateId);
      next = {
        ...next,
        women: {
          ...next.women,
          [head.womanId]: {
            ...woman,
            datesDone: [...done],
            lastDate: {
              id: head.dateId,
              day: state.day,
              node: choice.next,
              ...(typeof choice.effects?.hunger === 'number' && choice.effects.hunger < 0 ? { fed: true } : {}),
            },
          },
        },
      };
    }
    return { state: { ...next, ui: { ...next.ui, mode: 'queue', queue: [headNext, ...rest] } } };
  }
  let { state: next, extraQueue, queuedItems = [] } = applyEffects(state, head.womanId, expanded.effects);
  if (head.type === 'event') next = markSeen(next, head.womanId, head.stage);
  const ctx = makeCtx(next, head.womanId);
  const baseReply = expanded.extra.deny && choice.deny ? choice.deny : choice.reply || choice.result || 'She lets that settle.';
  const prose = [resolveText(baseReply, ctx), expanded.extra.replySuffix].filter(Boolean).join(' ');
  let rest = next.ui.queue.slice(1);
  if (head.type === 'stuck' && head.womanId) {
    const woman = next.women[head.womanId];
    next = {
      ...next,
      women: {
        ...next.women,
        [head.womanId]: { ...woman, stuckSeen: { ...(woman.stuckSeen || {}), [head.siteId]: woman.stage } },
      },
    };
    if (choice.effects?.stuck === 'leave') {
      if (head.cost) next = { ...next, money: next.money + head.cost };
      rest = rest.filter((item) => !(item.type === 'date' && item.womanId === head.womanId && item.dateId === head.dateId));
    }
  }
  const items = [{ type: 'result', womanId: head.womanId, title: view.title, prose }, ...(extraQueue || []), ...expanded.extra.queue, ...queuedItems];
  return { state: { ...next, ui: { ...next.ui, mode: 'queue', queue: [...items, ...rest] } } };
}

export function advanceQueue(state) {
  const queue = state.ui.queue.slice(1);
  if (queue.length) return { ...state, ui: { ...state.ui, queue } };
  const resume = state.ui.resume || { mode: 'home', scene: null, womanId: null };
  return {
    ...state,
    ui: { ...state.ui, queue: [], mode: resume.mode || 'home', scene: resume.scene || null, womanId: resume.womanId ?? null, resume: null },
  };
}

export function replyChoices(def, woman, message) {
  if (message?.tone === 'invite' || message?.tone === 'plan') {
    return [
      { kind: 'accept-date', label: message.tone === 'plan' ? 'Yes. That evening.' : 'Yes. Tonight, if you mean it.' },
      { kind: 'raincheck', label: 'Not tonight. Ask me again.' },
    ];
  }
  if (woman.phase === 'pursuing') {
    return [
      { kind: 'visit', label: 'I’ll come by.' },
      { kind: 'listen', label: 'Tell me the rest.' },
      { kind: 'gentle', label: 'No pressure. I’m here.' },
    ];
  }
  const tag = reactionTag(woman, def);
  const size =
    tag === 'pride' || tag === 'hunger'
      ? { kind: 'encourage', label: 'Eat. I like you like this.' }
      : { kind: 'gentle', label: tag === 'defiance' ? 'I won’t manage you.' : 'You don’t have to shrink for me.' };
  return [
    { kind: 'visit', label: woman.residence === 'player' ? 'I’ll be home.' : 'I miss you. I’m coming.' },
    size,
    { kind: 'slow', label: 'We can slow down.' },
  ];
}

function fillChoice(shape, bit) {
  const titled = bit.charAt(0).toUpperCase() + bit.slice(1);
  return shape
    .replaceAll('{Choice}', titled)
    .replaceAll('{choice}', bit)
    .replaceAll('{Night}', titled)
    .replaceAll('{night}', bit);
}

const FEELING_KEYS = {
  defiance: { gentle: 'defiance', visit: 'visitDefiance', slow: 'slowDefiance', listen: 'listenDefiance', encourage: 'encourageDefiance' },
  pride: { visit: 'visitPride', slow: 'slowPride', listen: 'listenPride', encourage: 'encouragePride' },
  hunger: { visit: 'visitHunger', slow: 'slowHunger', listen: 'listenHunger', encourage: 'encourageHunger' },
  denial: { gentle: 'gentleDenial', visit: 'visitDenial', slow: 'slowDenial', listen: 'listenDenial' },
  dependency: { gentle: 'gentleDependency', visit: 'visitDependency', slow: 'slowDependency', listen: 'listenDependency' },
};

function feelingKey(kind, tag) {
  return FEELING_KEYS[tag]?.[kind] || kind;
}

function choiceReplyLine(def, about, node, kind, tag) {
  const plain = about && node ? CHOICE_REPLY[def.id]?.[about]?.[node] || '' : '';
  if (!about || !node || kind === 'accept-date') return plain;
  if (kind === 'visit' && feelingKey('visit', tag) === 'visit') return plain;
  const bit = CHOICE_BIT[def.id]?.[about]?.[node];
  const shapeKey = feelingKey(kind, tag);
  const shape = CHOICE_SHAPE[def.id]?.[shapeKey] || CHOICE_SHAPE[def.id]?.[kind];
  if (!bit || !shape) return plain;
  return fillChoice(shape, bit);
}

function markReply(state, womanId, kind) {
  const def = byId[womanId];
  const woman = state.women[womanId];
  const message = woman.texts[0];
  const yours = replyChoices(def, woman, message).find((choice) => choice.kind === kind)?.label || 'You answered.';
  const tag = reactionTag(woman, def);
  const bend = (REPLY_BEND[def.id]?.[tag] || '').replaceAll('{garment}', garmentName(woman) || 'what I have on');
  const rivalKind = ['friend', 'go', 'ask'].find((key) => (woman.flags || []).includes(`rival-${key}`));
  const readingReply = message?.about && (woman.flags || []).includes('rival-told') && rivalKind
    ? MORNING_REPLY[message.about]?.[rivalKind]?.[kind]
    : '';
  const readingFeel = readingReply ? (READING_FEELING[tag] || '') : '';
  const nightName = message?.about ? NIGHT_NAME[def.id]?.[message.about] : '';
  const nightKey = feelingKey(kind, tag);
  const nightShape = NIGHT_REPLY[def.id]?.[nightKey] || NIGHT_REPLY[def.id]?.[kind] || '';
  const nightReply = !readingReply && nightName ? fillChoice(nightShape, nightName) : '';
  const choiceReply = choiceReplyLine(def, message?.about, message?.node, kind, tag);
  const answer = [ANSWER[def.id]?.[kind] || '', bend, readingReply || nightReply, readingFeel, choiceReply].filter(Boolean).join(' ');
  const texts = [{ ...message, reply: kind, yours, answer }, ...woman.texts.slice(1)];
  return { ...state, women: { ...state.women, [womanId]: { ...woman, texts } } };
}

export function replyToText(state, womanId, kind) {
  const def = byId[womanId];
  const woman = state.women[womanId];
  const texts = woman.texts || [];
  if (!texts.length || texts[0].reply) return { state, error: 'No message is waiting.' };
  if (kind === 'accept-date') {
    const dateId = texts[0].dateId || firstDateId(def);
    if (!dateId) return { state, error: 'She did not name an evening.' };
    const opened = openDate(state, womanId, dateId);
    if (opened.error) return opened;
    return { state: markReply(opened.state, womanId, kind) };
  }
  const effects =
    kind === 'encourage'
      ? { affection: 1, acceptance: 2, dependency: 2, pendingMeal: true, weight: 4, seen: false }
      : kind === 'slow'
        ? { trust: 3, dependency: -3, acceptance: 1, rate: { name: 'Promised pause', mult: 0.7, days: 2 }, seen: false }
        : kind === 'listen'
          ? { affection: 2, trust: 2, seen: false }
          : kind === 'gentle' || kind === 'raincheck'
            ? { trust: kind === 'gentle' ? 2 : 1, acceptance: kind === 'gentle' ? 1 : 0, seen: false }
            : { affection: 3, trust: 1, seen: false };
  let { state: next, crossings } = applyEffects(state, womanId, effects);
  if (kind === 'visit') {
    const womanNow = next.women[womanId];
    next = { ...next, women: { ...next.women, [womanId]: { ...womanNow, pendingVisit: true } } };
  }
  next = markReply(next, womanId, kind);
  if (crossings.length && next.ui.mode === 'queue') {
    next = { ...next, ui: { ...next.ui, resume: { mode: 'phone', womanId, scene: null } } };
  }
  return { state: next };
}

export function seenStage(woman, stage = woman.stage) {
  return !!woman.seenEvent[String(stage)];
}
