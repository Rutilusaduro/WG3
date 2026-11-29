import test from 'node:test';
import assert from 'node:assert/strict';
import { STAGE_NAMES, stageName } from '../data/meta.js';
import { garmentFit } from './wardrobe.js';
import { TECH_MAP } from '../data/tech.js';
import { garmentsFor } from '../data/wardrobe.js';
import { validateContent } from '../data/validate.js';
import { WOMEN } from '../data/index.js';
import {
  advanceDay,
  advanceQueue,
  applyEffects,
  askOut,
  buyItem,
  buyTech,
  castRite,
  buyGarment,
  canAskMoveIn,
  chooseScene,
  computeGain,
  districtView,
  equipGarment,
  gainWeight,
  householdBeat,
  newGame,
  normalize,
  openCourt,
  openDate,
  openGesture,
  openIntimacy,
  openLook,
  openMoveIn,
  openPlace,
  openTalk,
  presentQueue,
  reactionLine,
  reactionTag,
  resolveQueueChoice,
  replyToText,
  resolveScene,
  spendSlot,
  takeShift,
  techPrice,
  useItem,
} from './engine.js';

test('content is complete and wired', () => {
  const errors = validateContent();
  assert.deepEqual(errors, [], errors.join('\n'));
});

test('weight crosses one stage and then several', () => {
  const woman = { stage: 1, points: 0, totalGained: 0 };
  const once = gainWeight(woman, 30);
  assert.equal(once.woman.stage, 2);
  assert.deepEqual(once.crossed, [2]);
  const jump = gainWeight({ stage: 1, points: 0, totalGained: 0 }, 74);
  assert.ok(jump.woman.stage >= 3);
  assert.ok(jump.crossed.length >= 2);
  const capped = gainWeight({ stage: 16, points: 180, totalGained: 0 }, 50);
  assert.equal(capped.woman.stage, 16);
  assert.equal(capped.crossed.length, 0);
  assert.equal(capped.woman.points, 200);
  const arrived = gainWeight({ stage: 15, points: 0, totalGained: 0 }, 146 + 250);
  assert.equal(arrived.woman.stage, 16);
  assert.equal(arrived.woman.points, 200);
  assert.equal(STAGE_NAMES.length, 16);
  assert.equal(stageName(16), 'Immobile');
  assert.equal(stageName(8), 'Heavy');
});

test('a new game knows nobody and nights do not feed strangers', () => {
  let state = newGame('Alex');
  assert.equal(state.version, 2);
  assert.equal(state.women.mira.phase, 'unknown');
  for (const def of WOMEN) assert.equal(state.women[def.id].phase, 'unknown');
  const before = Object.fromEntries(WOMEN.map((def) => [def.id, state.women[def.id].totalGained]));
  const hunger = Object.fromEntries(WOMEN.map((def) => [def.id, state.women[def.id].hunger]));
  state = advanceDay(state);
  assert.equal(state.day, 2);
  assert.equal(state.ui.queue[0].type, 'morning');
  for (const def of WOMEN) {
    assert.equal(state.women[def.id].totalGained, before[def.id]);
    assert.equal(state.women[def.id].hunger, hunger[def.id]);
  }
  state.women.mira.phase = 'met';
  state.women.mira.hunger = 10;
  const gained = state.women.mira.totalGained;
  state = advanceDay(state);
  assert.ok(state.women.mira.hunger > 10);
  assert.equal(state.women.mira.totalGained, gained);
});

test('program weight waits on persistence and stillpoint still suppresses', () => {
  let state = newGame('Alex');
  state = {
    ...state,
    money: 400,
    women: {
      ...state.women,
      rosa: { ...state.women.rosa, phase: 'dating', program: true },
    },
  };
  assert.equal(computeGain(state, 'rosa').gain, 0);
  assert.equal(buyTech(state, 'persistence-2').error, 'Missing a prerequisite.');
  state.tech = { ...state.tech, unlocked: ['badge'] };
  const bought = buyTech(state, 'persistence-1');
  assert.equal(bought.error, undefined);
  assert.equal(computeGain(bought.state, 'rosa').gain, 6);
  const suppressed = computeGain(
    {
      ...bought.state,
      women: {
        ...bought.state.women,
        rosa: { ...bought.state.women.rosa, rates: [{ name: 'Stillpoint', suppress: true, days: 3 }] },
      },
    },
    'rosa',
  ).gain;
  assert.equal(suppressed, 0);
  const spiked = computeGain(
    {
      ...bought.state,
      women: {
        ...bought.state.women,
        rosa: {
          ...bought.state.women.rosa,
          program: true,
          phase: 'dating',
          rates: [{ name: 'Spike', flat: 3, mult: 1.55, days: 2 }],
        },
      },
    },
    'rosa',
  ).gain;
  assert.equal(spiked, 14);
  assert.equal(computeGain(newGame('Alex'), 'rosa').gain, 0);
  const priced = newGame('Alex');
  priced.career.helix.rank = 2;
  assert.equal(techPrice(priced, TECH_MAP['persistence-1']), 72);
  priced.career.helix.rank = 1;
  assert.equal(techPrice(priced, TECH_MAP['persistence-1']), 90);
});

test('an old enrollment keeps persistence and overtime stacks a second shift', () => {
  let state = newGame('Alex');
  assert.equal(state.tech.unlocked.includes('persistence-1'), false);
  state.women.rosa.program = true;
  state.tech.programGrantDone = false;
  const loaded = normalize(JSON.parse(JSON.stringify(state)));
  assert.ok(loaded.tech.unlocked.includes('persistence-1'));
  const again = normalize(JSON.parse(JSON.stringify(loaded)));
  assert.equal(again.tech.unlocked.filter((id) => id === 'persistence-1').length, 1);
  state = newGame('Alex');
  state.tech.unlocked = ['career-overtime'];
  const first = takeShift(state, 'civilian', 'morning');
  const second = takeShift(first.state, 'civilian', 'afternoon');
  assert.equal(second.error, undefined);
  assert.equal(second.state.money, state.money + 44);
});

test('shop, refusal, and a dose that can change a stage', () => {
  let state = newGame('Alex');
  state = { ...state, money: 800, clinicTier: 2, ui: { ...state.ui, mode: 'visit', womanId: 'mira' } };
  state.women.mira.phase = 'dating';
  state = buyItem(state, 'bloom').state;
  assert.equal(state.inventory.bloom, 1);
  const refused = useItem(state, 'mira', 'bloom');
  assert.ok(refused.error);
  assert.equal(state.inventory.bloom, 1);
  state = {
    ...state,
    women: {
      ...state.women,
      mira: { ...state.women.mira, acceptance: 70, trust: 70 },
    },
  };
  const stage = state.women.mira.stage;
  const dosed = useItem(state, 'mira', 'bloom');
  assert.equal(dosed.error, undefined);
  assert.ok(dosed.state.women.mira.stage > stage);
  assert.equal(dosed.state.inventory.bloom, undefined);
  assert.equal(dosed.state.ui.mode, 'queue');
  assert.ok(presentQueue(dosed.state));
});

test('dates wait until she has agreed', () => {
  let state = newGame('Alex');
  state = { ...state, money: 200, ui: { ...state.ui, mode: 'visit', womanId: 'rosa' } };
  state.women.rosa.phase = 'pursuing';
  const early = openDate(state, 'rosa', 'sunday');
  assert.equal(early.error, 'Ask her to make this something first.');
  state.women.rosa.phase = 'dating';
  const opened = openDate(state, 'rosa', 'sunday');
  assert.equal(opened.error, undefined);
  const view = resolveScene(opened.state);
  assert.equal(view.title, 'Sunday pot');
  assert.ok(view.choices.length >= 2);
  assert.ok(view.prose.length > 40);
});

test('two courtship gestures are enough to ask her out', () => {
  let state = newGame('Alex');
  state.women.mira.phase = 'met';
  state.women.mira.affection = 4;
  state.women.mira.trust = 6;
  const early = askOut(state, 'mira');
  assert.equal(early.state.ui.scene.beat, 'reject');
  const first = openGesture(state, 'mira', 'tram');
  assert.equal(first.state.ui.scene.kind, 'gesture');
  const dressed = equipGarment(buyGarment(state, 'mira', 'mira-6', { silent: true }).state, 'mira', 'mira-6', { silent: true });
  const tram = resolveScene(openGesture(dressed.state, 'mira', 'tram').state);
  assert.match(tram.prose, /Knit dress buttoned/);
  assert.doesNotMatch(tram.prose, /cardigan buttoned/);
  assert.match(tram.choices[0].reply, /Knit dress slips/);
  assert.doesNotMatch(tram.choices[0].reply, /cardigan slips/);
  const chosen = chooseScene(first.state, 0);
  assert.equal(chosen.state.women.mira.gestures.includes('tram'), true);
  assert.equal(chosen.state.women.mira.totalGained, state.women.mira.totalGained);
  state = chosen.state;
  state.ui = { ...state.ui, mode: 'visit', scene: null };
  state.daily.woo = {};
  const second = openGesture(state, 'mira', 'chapter');
  state = chooseScene(second.state, 0).state;
  state.women.mira.affection = 4;
  state.women.mira.trust = 6;
  const asked = askOut(state, 'mira');
  assert.equal(asked.state.ui.scene.beat, 'accept');
  const repeat = openGesture({ ...state, daily: { ...state.daily, woo: {} }, ui: { ...state.ui, mode: 'visit', scene: null } }, 'mira', 'tram');
  assert.equal(repeat.error, 'You already did that for her.');
});

test('meeting, a refusal, and being stood up name the clothes she has on', () => {
  let state = newGame('Alex');
  const owned = buyGarment(state, 'mira', 'mira-6', { silent: true });
  const dressed = equipGarment(owned.state, 'mira', 'mira-6', { silent: true });
  const met = resolveScene(openCourt(dressed.state, 'mira', 'meeting').state);
  assert.match(met.prose, /Knit dress sleeves/);
  assert.match(met.prose, /The Knit dress slips/);
  assert.doesNotMatch(met.prose, /cardigan sleeves/);
  dressed.state.women.mira.phase = 'met';
  const refused = resolveScene(openCourt(dressed.state, 'mira', 'reject').state);
  assert.match(refused.prose, /folds the Knit dress/);
  assert.doesNotMatch(refused.prose, /folds the cardigan/);
  const missed = resolveScene(openCourt(dressed.state, 'mira', 'stood-up').state);
  assert.match(missed.prose, /still in the Knit dress/);
  assert.doesNotMatch(missed.prose, /still in the cardigan/);
});

test('asking too early is a scene and the phase stays met', () => {
  let state = newGame('Alex');
  state.women.mira.phase = 'met';
  const rejected = askOut(state, 'mira');
  assert.equal(rejected.state.ui.scene.kind, 'court');
  assert.equal(rejected.state.ui.scene.beat, 'reject');
  assert.equal(rejected.state.women.mira.phase, 'met');
  state.women.mira.affection = 14;
  state.women.mira.trust = 12;
  const accepted = askOut(state, 'mira');
  assert.equal(accepted.state.ui.scene.beat, 'accept');
});

test('a pastry still lands the same day', () => {
  let state = newGame('Alex');
  state.women.mira.phase = 'dating';
  state.women.mira.acceptance = 80;
  const before = state.women.mira.totalGained;
  const fed = useItem(state, 'mira', 'pastry');
  assert.equal(fed.error, undefined);
  assert.equal(fed.state.women.mira.totalGained, before + 10);
});

test('three slots fill the day and work pays by rank', () => {
  let state = newGame('Alex');
  state = spendSlot(state, 'morning', { kind: 'work', track: 'civilian' }).state;
  state = spendSlot(state, 'afternoon', { kind: 'visit', womanId: 'mira' }).state;
  state = spendSlot(state, 'evening', { kind: 'date', womanId: 'rosa' }).state;
  assert.equal(spendSlot(state, 'morning', { kind: 'work' }).error, 'The day is full.');
  state = newGame('Alex');
  const first = takeShift(state, 'civilian', 'morning');
  assert.equal(first.state.money, state.money + 22);
  assert.equal(first.state.daily.slots.morning.kind, 'work');
  assert.equal(takeShift(first.state, 'civilian', 'afternoon').error, 'You already worked that job today.');
  assert.equal(takeShift(state, 'helix', 'afternoon').error, 'Helix will not pay you until the badge is live.');
  let working = newGame('Alex');
  working = takeShift(working, 'civilian', 'morning').state;
  working = advanceDay(working);
  working = takeShift(working, 'civilian', 'morning').state;
  working = advanceDay(working);
  const third = takeShift(working, 'civilian', 'morning');
  assert.equal(third.state.career.civilian.rank, 1);
  assert.equal(third.state.ui.scene.kind, 'career');
});

test('nights pay nothing and a missed visit is a grievance', () => {
  let state = newGame('Alex');
  const next = advanceDay(state);
  assert.equal(next.money, state.money);
  assert.equal(next.journal.join(' ').includes('Stipend'), false);
  state = newGame('Alex');
  state.women.mira.phase = 'pursuing';
  state.women.mira.affection = 20;
  state.women.mira.lastSeen = 0;
  state.women.mira.texts = [{ day: 1, text: 'Come by the shelf.', reply: null }];
  const replied = replyToText(state, 'mira', 'visit');
  assert.equal(replied.state.women.mira.pendingVisit, true);
  const affection = replied.state.women.mira.affection;
  const ended = advanceDay(replied.state);
  assert.ok(ended.women.mira.grievances.includes('stood-up'));
  assert.equal(ended.women.mira.affection, affection - 3);
});

test('a pursuing text can be answered without feeding her', () => {
  let state = newGame('Alex');
  state.women.mira.phase = 'pursuing';
  const before = state.women.mira.totalGained;
  state.women.mira.texts = [{ day: 1, text: 'The bell works.', tone: 'note', reply: null }];
  const replied = replyToText(state, 'mira', 'listen');
  assert.equal(replied.error, undefined);
  assert.equal(replied.state.women.mira.totalGained, before);
  assert.equal(replied.state.women.mira.texts[0].reply, 'listen');
  assert.equal(replied.state.women.mira.texts[0].yours, 'Tell me the rest.');
  assert.match(replied.state.women.mira.texts[0].answer, /saved you the corner/);
  assert.equal(replied.state.women.mira.pendingVisit, false);
});

test('her text back names the clothes and changes with how she feels', () => {
  let state = newGame('Alex');
  state.money = 200;
  state.women.mira.phase = 'dating';
  state.women.mira.acceptance = 8;
  state.women.mira.trust = 20;
  state.women.mira.hunger = 10;
  state.women.mira.stage = 4;
  const owned = buyGarment(state, 'mira', 'mira-6', { silent: true });
  const dressed = equipGarment(owned.state, 'mira', 'mira-6', { silent: true });
  dressed.state.women.mira.texts = [{ day: 1, text: 'The bell.', tone: 'note', reply: null }];
  const shy = replyToText(dressed.state, 'mira', 'gentle');
  const shyLetter = shy.state.women.mira.texts[0];
  assert.equal(shyLetter.reply, 'gentle');
  assert.equal(shyLetter.yours, 'You don’t have to shrink for me.');
  assert.match(shyLetter.answer, /No thesis/);
  assert.match(shyLetter.answer, /Don’t narrate Knit dress/);
  const proudState = {
    ...dressed.state,
    women: {
      ...dressed.state.women,
      mira: {
        ...dressed.state.women.mira,
        acceptance: 80,
        trust: 40,
        texts: [{ day: 1, text: 'The bell.', tone: 'note', reply: null }],
      },
    },
  };
  const proud = replyToText(proudState, 'mira', 'encourage');
  const proudLetter = proud.state.women.mira.texts[0];
  assert.equal(proudLetter.yours, 'Eat. I like you like this.');
  assert.match(proudLetter.answer, /skip the poem/);
  assert.match(proudLetter.answer, /looking at Knit dress/);
  assert.notEqual(shyLetter.answer, proudLetter.answer);
});

test('she asks for the first date on her own cadence', () => {
  let state = newGame('Alex');
  state.women.mira.phase = 'pursuing';
  state = { ...state, day: 3 };
  const next = advanceDay(state);
  const letter = next.women.mira.texts[0];
  assert.equal(next.day, 4);
  assert.equal(letter.tone, 'invite');
  assert.match(letter.text, /regular|tart|close/i);
  assert.equal(next.women.sable.texts.length, 0);
});

test('an invitation says what she put on', () => {
  let state = newGame('Alex');
  state.day = 3;
  state.women.mira.phase = 'pursuing';
  state.women.mira.acceptance = 8;
  state.women.mira.trust = 20;
  state.women.mira.hunger = 10;
  state.women.mira.stage = 4;
  const owned = buyGarment(state, 'mira', 'mira-6', { silent: true });
  const dressed = equipGarment(owned.state, 'mira', 'mira-6', { silent: true });
  const next = advanceDay(dressed.state);
  const letter = next.women.mira.texts[0];
  assert.equal(letter.tone, 'invite');
  assert.match(letter.text, /Knit dress/);
  assert.match(letter.text, /It still closes/);
  assert.match(letter.text, /Don’t narrate it in the reply/);
  dressed.state.women.mira.stage = 16;
  dressed.state.day = 3;
  const late = advanceDay(dressed.state);
  assert.match(late.women.mira.texts[0].text, /It will not close/);
  assert.match(late.women.mira.texts[0].text, /Knit dress/);
});

test('an ordinary morning note names the clothes she has on', () => {
  let state = newGame('Alex');
  state.women.mira.phase = 'dating';
  state.women.mira.acceptance = 8;
  state.women.mira.trust = 20;
  state.women.mira.hunger = 10;
  state.women.mira.stage = 4;
  const owned = buyGarment(state, 'mira', 'mira-6', { silent: true });
  const dressed = equipGarment(owned.state, 'mira', 'mira-6', { silent: true });
  const next = advanceDay(dressed.state);
  const letter = next.women.mira.texts[0];
  assert.equal(letter.tone, 'note');
  assert.match(letter.text, /Knit dress/);
  assert.match(letter.text, /It still closes/);
  assert.match(letter.text, /Don’t narrate it in the reply/);
  dressed.state.women.mira.stage = 16;
  const late = advanceDay(dressed.state);
  assert.equal(late.women.mira.texts[0].tone, 'note');
  assert.match(late.women.mira.texts[0].text, /It will not close/);
});

test('a shared apartment shows up in the morning text', () => {
  let state = newGame('Alex');
  state.women.mira.phase = 'dating';
  state.women.mira.acceptance = 8;
  state.women.mira.trust = 20;
  state.women.mira.hunger = 10;
  state.women.mira.stage = 4;
  state.women.mira.residence = 'player';
  state.women.sable.phase = 'dating';
  state.women.sable.residence = 'player';
  state.women.sable.stage = 6;
  const owned = buyGarment(state, 'mira', 'mira-6', { silent: true });
  const dressed = equipGarment(owned.state, 'mira', 'mira-6', { silent: true });
  const next = advanceDay(dressed.state);
  const mira = next.women.mira.texts[0];
  const sable = next.women.sable.texts[0];
  assert.equal(mira.tone, 'note');
  assert.match(mira.text, /Sable Voss is already up, in Satin that is losing/);
  assert.match(mira.text, /It will not close/);
  assert.match(mira.text, /Don’t put us in one text/);
  assert.match(mira.text, /Knit dress/);
  assert.match(mira.text, /It still closes/);
  assert.match(sable.text, /Mira Chen/);
  assert.match(sable.text, /Knit dress/);
  assert.match(sable.text, /I want that said/);
  const proud = advanceDay({
    ...dressed.state,
    women: {
      ...dressed.state.women,
      mira: { ...dressed.state.women.mira, acceptance: 80, trust: 40 },
    },
  });
  assert.match(proud.women.mira.texts[0].text, /took the wide chair in Satin that is losing/);
  assert.match(proud.women.mira.texts[0].text, /I like the morning/);
  assert.doesNotMatch(proud.women.mira.texts[0].text, /Don’t put us in one text/);
  const alone = advanceDay({
    ...dressed.state,
    women: {
      ...dressed.state.women,
      sable: { ...dressed.state.women.sable, residence: 'own' },
    },
  });
  assert.doesNotMatch(alone.women.mira.texts[0].text, /Sable Voss/);
  const closed = advanceDay({
    ...dressed.state,
    bonds: { ...dressed.state.bonds, exclusiveId: 'mira' },
  });
  assert.doesNotMatch(closed.women.mira.texts[0].text, /Sable Voss/);
  assert.doesNotMatch(closed.women.sable.texts[0].text, /Mira Chen/);
});

test('a girlfriend date starts in the voice of the relationship', () => {
  let state = newGame('Alex');
  state.money = 200;
  state.women.mira.phase = 'dating';
  state.women.mira.acceptance = 8;
  state.women.mira.trust = 6;
  state.women.mira.hunger = 10;
  const shy = openDate(state, 'mira', 'shelf');
  const shyProse = resolveScene(shy.state).prose;
  assert.match(shyProse, /girlfriend/i);
  state.women.mira.acceptance = 90;
  state.women.mira.trust = 40;
  const proud = openDate(state, 'mira', 'shelf');
  const proudProse = resolveScene(proud.state).prose;
  assert.match(proudProse, /Look, then/);
  assert.notEqual(shyProse.slice(0, 70), proudProse.slice(0, 70));
});

test('looking names the clothes she has on', () => {
  let state = newGame('Alex');
  state.women.mira.phase = 'dating';
  state.women.mira.acceptance = 8;
  state.women.mira.trust = 20;
  state.women.mira.hunger = 10;
  const sized = {
    ...state,
    women: { ...state.women, mira: { ...state.women.mira, stage: 4 } },
  };
  const owned = buyGarment(sized, 'mira', 'mira-6', { silent: true });
  const dressed = equipGarment(owned.state, 'mira', 'mira-6', { silent: true });
  const look = openLook(dressed.state, 'mira');
  assert.equal(look.error, undefined);
  const prose = resolveScene(look.state).prose;
  assert.match(prose, /^Knit dress still closes on her/);
  assert.match(prose, /extra second to stand/);
  assert.match(prose, /tugs the Knit dress down/);
  assert.match(prose, /hem of the Knit dress/);
  assert.match(prose, /It’s the Knit dress/);
  assert.doesNotMatch(prose, /Knit dress hem/);
  assert.doesNotMatch(prose, /It’s the dress\./);
  assert.match(prose, /warm mound/);
  assert.doesNotMatch(prose, /waistband/);
  assert.doesNotMatch(prose, /cardigan has given up/);
  const said = chooseScene(look.state, 0);
  assert.equal(said.error, undefined);
  assert.match(presentQueue(said.state).prose, /You say what you see/);
  assert.match(presentQueue(said.state).prose, /Knit dress still closes on her/);
  assert.equal(said.state.women.mira.totalGained, dressed.state.women.mira.totalGained);
  const quiet = chooseScene(look.state, 1);
  assert.match(presentQueue(quiet.state).prose, /You don’t name it/);
  assert.doesNotMatch(presentQueue(quiet.state).prose, /Knit dress still closes on her/);
  const proudState = {
    ...look.state,
    women: {
      ...look.state.women,
      mira: { ...look.state.women.mira, acceptance: 90, trust: 40 },
    },
  };
  const proud = resolveScene(proudState).prose;
  assert.notEqual(prose, proud);
});

test('a conversation and a night name the clothes she has on', () => {
  let state = newGame('Alex');
  state.women.mira.phase = 'dating';
  state.women.mira.affection = 40;
  state.women.mira.trust = 30;
  state.women.mira.acceptance = 8;
  state.women.mira.hunger = 10;
  const sized = {
    ...state,
    women: { ...state.women, mira: { ...state.women.mira, stage: 4 } },
  };
  const owned = buyGarment(sized, 'mira', 'mira-6', { silent: true });
  const dressed = equipGarment(owned.state, 'mira', 'mira-6', { silent: true });
  const talk = openTalk(dressed.state, 'mira');
  assert.equal(talk.error, undefined);
  const spoken = resolveScene(talk.state);
  assert.match(spoken.prose, /I wore a Knit dress/);
  assert.doesNotMatch(spoken.prose, /I wore a dress /);
  assert.match(spoken.choices[1].reply, /The Knit dress creases/);
  const night = openIntimacy(dressed.state, 'mira');
  assert.equal(night.error, undefined);
  const close = resolveScene(night.state).prose;
  assert.match(close, /The Knit dress comes off/);
  assert.doesNotMatch(close, /The dress comes off/);
});

test('a stage event names the clothes she has on', () => {
  const def = WOMEN.find((woman) => woman.id === 'mira');
  const stage = def.stages.findIndex((row) => row.event?.title === 'The low chair') + 1;
  assert.ok(stage > 0);
  let state = newGame('Alex');
  state.women.mira.phase = 'dating';
  const sized = {
    ...state,
    women: { ...state.women, mira: { ...state.women.mira, stage } },
  };
  const owned = buyGarment(sized, 'mira', 'mira-6', { silent: true });
  const dressed = equipGarment(owned.state, 'mira', 'mira-6', { silent: true });
  dressed.state.ui = {
    mode: 'queue',
    womanId: 'mira',
    scene: null,
    resume: { mode: 'home', scene: null, womanId: null },
    queue: [{ type: 'event', womanId: 'mira', stage }],
  };
  const view = presentQueue(dressed.state);
  assert.equal(view.title, 'The low chair');
  assert.match(view.prose, /Knit dress twisted/);
  assert.doesNotMatch(view.prose, /, dress twisted/);
});

test('an ambient moment names the clothes she has on', () => {
  let state = newGame('Alex');
  state.women.mira.phase = 'dating';
  state.women.mira.stage = 4;
  const owned = buyGarment(state, 'mira', 'mira-6', { silent: true });
  const dressed = equipGarment(owned.state, 'mira', 'mira-6', { silent: true });
  dressed.state.ui = {
    mode: 'queue',
    womanId: 'mira',
    scene: null,
    resume: { mode: 'home', scene: null, womanId: null },
    queue: [{ type: 'ambient', womanId: 'mira', band: 'early', index: 1 }],
  };
  const view = presentQueue(dressed.state);
  assert.equal(view.title, 'Closing shift');
  assert.match(view.prose, /Knit dress sleeves/);
  assert.doesNotMatch(view.prose, /cardigan sleeves/);
});

test('a date names the clothes she put on', () => {
  let state = newGame('Alex');
  state.money = 200;
  state.women.mira.phase = 'dating';
  state.women.mira.acceptance = 8;
  state.women.mira.trust = 20;
  state.women.mira.hunger = 10;
  const sized = {
    ...state,
    women: { ...state.women, mira: { ...state.women.mira, stage: 4 } },
  };
  const owned = buyGarment(sized, 'mira', 'mira-6', { silent: true });
  const dressed = equipGarment(owned.state, 'mira', 'mira-6', { silent: true });
  const shy = openDate(dressed.state, 'mira', 'shelf');
  assert.equal(shy.error, undefined);
  const prose = resolveScene(shy.state).prose;
  assert.match(prose, /Knit dress/);
  assert.match(prose, /Don’t narrate what I wore/);
  assert.match(prose, /What she wore out: Knit dress still closes/);
  assert.match(prose, /extra second to stand/);
  assert.match(prose, /girlfriend/i);
  assert.match(prose, /The closer, counting the last cups/);
  assert.match(prose, /They can see that it still closes/);
  assert.match(prose, /Don’t agree with them/);
  assert.match(prose, /orange peel/);
  assert.match(prose, /Knit dress still closes on her/);
  assert.doesNotMatch(prose, /apron is pinned/);
  assert.doesNotMatch(prose, /dress creases/);
  assert.doesNotMatch(prose, /cardigan has given up/);
  const early = openDate(state, 'mira', 'shelf');
  const earlyProse = resolveScene(early.state).prose;
  assert.match(earlyProse, /Ivory cardigan and high-waisted jeans/);
  assert.match(earlyProse, /café stairs/);
  assert.notEqual(prose, earlyProse);
  const preview = {
    ...shy.state,
    women: {
      ...shy.state.women,
      mira: { ...shy.state.women.mira, acceptance: 90, trust: 40, stage: 16 },
    },
  };
  const later = resolveScene(preview).prose;
  assert.match(later, /I dressed for the size I am/);
  assert.match(later, /does not stand/);
  assert.match(later, /Knit dress has already failed/);
  assert.match(later, /The closer does not offer the stairs/);
  assert.match(later, /They can see that it has already failed/);
  assert.match(later, /They saw Knit dress and they saw me/);
  assert.doesNotMatch(later, /extra second to stand/);
  assert.doesNotMatch(later, /counting the last cups/);
  const homeState = newGame('Alex');
  homeState.money = 200;
  homeState.women.mira.phase = 'dating';
  homeState.women.mira.acceptance = 8;
  homeState.women.mira.trust = 20;
  homeState.women.mira.hunger = 10;
  homeState.women.mira.residence = 'player';
  homeState.women.sable.phase = 'partner';
  homeState.women.sable.residence = 'player';
  homeState.women.sable.acceptance = 8;
  homeState.women.sable.trust = 20;
  homeState.women.sable.hunger = 10;
  const homeOwned = buyGarment(homeState, 'mira', 'mira-6', { silent: true });
  const homeDressed = equipGarment(homeOwned.state, 'mira', 'mira-6', { silent: true });
  const home = openDate(homeDressed.state, 'mira', 'couch');
  assert.equal(home.error, undefined);
  const homeProse = resolveScene(home.state).prose;
  assert.match(homeProse, /Sable Voss sees Knit dress/);
  assert.match(homeProse, /second measurement/);
  assert.match(homeProse, /They can see that it still closes/);
});

test('a later beat of a date names the clothes she has on', () => {
  let state = newGame('Alex');
  state.money = 200;
  state.women.mira.phase = 'dating';
  state.women.mira.acceptance = 8;
  state.women.mira.trust = 20;
  state.women.mira.hunger = 10;
  state.women.mira.stage = 4;
  const owned = buyGarment(state, 'mira', 'mira-6', { silent: true });
  const dressed = equipGarment(owned.state, 'mira', 'mira-6', { silent: true });
  const opened = openDate(dressed.state, 'mira', 'couch');
  assert.equal(opened.error, undefined);
  const start = resolveScene(opened.state).prose;
  assert.match(start, /Knit dress still closes on her/);
  assert.doesNotMatch(start, /Knit Knit dress/);
  const watched = chooseScene(opened.state, 1);
  const prose = resolveScene(watched.state).prose;
  assert.match(prose, /above her Knit dress/);
  assert.doesNotMatch(prose, /waistband/);
});

test('once you are dating she names the evening', () => {
  let state = newGame('Alex');
  state.money = 400;
  state.women.mira.phase = 'dating';
  state = { ...state, day: 4 };
  const next = advanceDay(state);
  const letter = next.women.mira.texts[0];
  assert.equal(letter.tone, 'plan');
  assert.ok(letter.dateId);
  const replied = replyToText(next, 'mira', 'accept-date');
  assert.equal(replied.error, undefined);
  assert.equal(replied.state.ui.scene?.dateId, letter.dateId);
});

test('saying yes to her invitation opens the first date', () => {
  let state = newGame('Alex');
  state.women.mira.phase = 'pursuing';
  state.women.mira.texts = [{ day: 1, text: 'Come after close.', tone: 'invite', reply: null }];
  const replied = replyToText(state, 'mira', 'accept-date');
  assert.equal(replied.error, undefined);
  assert.equal(replied.state.ui.scene?.kind, 'date');
  assert.equal(replied.state.ui.scene?.dateId, 'shelf');
  assert.equal(replied.state.women.mira.texts[0].reply, 'accept-date');
  const again = replyToText(replied.state, 'mira', 'accept-date');
  assert.equal(again.error, 'No message is waiting.');
});

test('schedules refuse a date while she is working', () => {
  let state = newGame('Alex');
  state.women.rosa.phase = 'dating';
  state.money = 200;
  state = { ...state, day: 4 };
  assert.equal(openDate(state, 'rosa', 'sunday').error, 'She is working then.');
  state = { ...state, day: 1 };
  assert.equal(openDate(state, 'rosa', 'sunday').error, undefined);
  state = spendSlot(state, 'morning', { kind: 'work' }).state;
  state = spendSlot(state, 'afternoon', { kind: 'visit' }).state;
  state = spendSlot(state, 'evening', { kind: 'date' }).state;
  assert.equal(openDate(state, 'rosa', 'market').error, 'The day is full.');
});

test('normalize repairs a partial save and accepts version 2', () => {
  const state = newGame('Alex');
  state.women.june.stage = 99;
  const fixed = normalize(JSON.parse(JSON.stringify(state)));
  assert.equal(fixed.women.june.stage, 16);
  assert.ok(fixed.women.sable);
  assert.equal(fixed.version, 2);
  assert.equal(normalize({ version: 3 }), null);
  const round = normalize(JSON.parse(JSON.stringify(newGame('Alex'))));
  assert.equal(round.version, 2);
  assert.equal(round.women.mira.phase, 'unknown');
  const migrated = normalize({
    version: 1,
    playerName: 'Alex',
    day: 3,
    money: 50,
    women: { mira: { stage: 8, points: 10, totalGained: 40 } },
    daily: { shift: true },
  });
  assert.equal(migrated.version, 2);
  assert.equal(migrated.stageScale, 16);
  assert.equal(migrated.women.mira.stage, 9);
  assert.equal(stageName(migrated.women.mira.stage), 'Massive');
  assert.equal(migrated.women.mira.totalGained, 40);
  assert.equal(migrated.women.mira.phase, 'dating');
  assert.ok(migrated.women.mira.wardrobe.wearing);
  const scaled = normalize({
    version: 2,
    stageScale: 12,
    playerName: 'Alex',
    day: 4,
    money: 20,
    women: {
      mira: {
        stage: 12,
        points: 10,
        totalGained: 50,
        phase: 'dating',
        wardrobe: { owned: [{ id: 'mira-12', ruined: false }], wearing: 'mira-12', borrowed: null, strainSeen: {}, outBurst: {} },
      },
    },
  });
  assert.equal(scaled.women.mira.stage, 16);
  assert.equal(scaled.women.mira.totalGained, 50);
  assert.equal(garmentFit(scaled.women.mira.wardrobe.owned.find((row) => row.id === 'mira-12'), 16), 'fits');
  assert.equal(WOMEN.find((def) => def.id === 'mira').stages[15].event.title, 'The platform');
  assert.ok(WOMEN.find((def) => def.id === 'mira').stages[0].body.includes('wrists the café watch keeps sliding down'));
  for (const id of ['sable', 'june', 'liora', 'rosa']) assert.equal(migrated.women[id].phase, 'dating');
});

test('look, reaction tags, and a stuck truck', () => {
  const state = newGame('Alex');
  const def = Object.fromEntries(WOMEN.map((woman) => [woman.id, woman]));
  assert.equal(reactionTag(state.women.mira, def.mira), 'embarrassed');
  assert.equal(reactionTag(state.women.sable, def.sable), 'pride');
  assert.equal(reactionTag(state.women.june, def.june), 'defiance');
  assert.equal(reactionTag(state.women.liora, def.liora), 'denial');
  assert.equal(reactionTag(state.women.rosa, def.rosa), 'pride');
  const proud = { ...state.women.mira, acceptance: 80, trust: 40, hunger: 0, dependency: 0 };
  assert.equal(reactionTag(proud, def.mira), 'pride');
  assert.notEqual(reactionLine(def.mira, state.women.mira), reactionLine(def.mira, proud));
  state.women.mira.phase = 'met';
  const look = openLook(state, 'mira');
  assert.equal(look.error, undefined);
  const looked = resolveScene(look.state).prose;
  assert.match(looked, /Don’t narrate a wrist/);
  assert.match(looked, /Ivory cardigan and high-waisted jeans/);
  const atFive = reactionLine(def.mira, { ...state.women.mira, stage: 5, hunger: 0, dependency: 0, acceptance: 10, trust: 40 });
  const atSix = reactionLine(def.mira, { ...state.women.mira, stage: 6, hunger: 0, dependency: 0, acceptance: 10, trust: 40 });
  assert.notEqual(atFive, atSix);
  const midEmbarrassed = reactionLine(def.mira, { ...state.women.mira, stage: 6, hunger: 0, dependency: 0, acceptance: 10, trust: 40 });
  const midHungry = reactionLine(def.mira, { ...state.women.mira, stage: 6, hunger: 80, dependency: 0, acceptance: 10, trust: 40 });
  const sableLine = reactionLine(def.sable, { ...state.women.sable, stage: 6, hunger: 0, dependency: 0, acceptance: 10, trust: 40 });
  assert.notEqual(midEmbarrassed, midHungry);
  assert.notEqual(midEmbarrassed, sableLine);
  assert.notEqual(midHungry, sableLine);
  let june = newGame('Alex');
  june.women.june = {
    ...june.women.june,
    phase: 'dating',
    stage: 9,
    acceptance: 5,
    trust: 20,
    hunger: 0,
    dependency: 0,
    wardrobe: { owned: [{ id: 'june-10', ruined: false }], wearing: 'june-10', borrowed: null, strainSeen: {}, outBurst: {} },
  };
  june.money = 100;
  const opened = openDate(june, 'june', 'supply');
  assert.equal(opened.error, undefined);
  assert.equal(opened.state.ui.queue[0].type, 'stuck');
  assert.equal(opened.state.ui.queue[0].siteId, 'truck');
  assert.equal(opened.state.ui.queue[1].type, 'date');
  const trust = opened.state.women.june.trust;
  assert.equal(resolveQueueChoice(opened.state, 0).state.women.june.trust, trust + 3);
  assert.equal(resolveQueueChoice(opened.state, 1).state.women.june.trust, trust - 3);
  const stuckView = presentQueue(opened.state);
  assert.match(stuckView.prose, /Fleece that does not button/);
  assert.doesNotMatch(stuckView.prose, /The greens strain/);
});

test('clothes strain, burst, and stay the size you bought', () => {
  let state = newGame('Alex');
  assert.equal(state.women.mira.wardrobe.wearing, 'mira-2');
  const owned = state.women.mira.wardrobe.owned.find((row) => row.id === 'mira-2');
  assert.equal(garmentFit(owned, 1), 'fits');
  state.women.mira.phase = 'dating';
  const strained = applyEffects(state, 'mira', { weight: 70 });
  assert.equal(strained.error, undefined);
  assert.ok(strained.state.ui.queue.some((item) => item.type === 'strain'));
  assert.equal(strained.state.women.mira.wardrobe.owned.find((row) => row.id === 'mira-2').ruined, false);
  state = newGame('Alex');
  state.women.mira.phase = 'dating';
  state.women.mira.stage = 3;
  state.money = 200;
  const burst = openDate(state, 'mira', 'shelf');
  assert.equal(burst.error, undefined);
  assert.equal(burst.state.ui.scene.kind, 'burst');
  assert.equal(burst.state.ui.scene.where, 'out');
  const ruined = chooseScene(burst.state, 0);
  assert.equal(ruined.state.women.mira.wardrobe.owned.find((row) => row.id === 'mira-2').ruined, true);
  const later = advanceDay(ruined.state);
  assert.equal(openDate(later, 'mira', 'shelf').error, 'She has nothing she can wear out the door.');
  state = newGame('Alex');
  state.women.mira.phase = 'dating';
  state.women.mira.stage = 4;
  const couch = openDate(state, 'mira', 'couch');
  assert.equal(couch.error, undefined);
  assert.equal(couch.state.ui.scene.kind, 'date');
  const wearing = state.women.mira.wardrobe.wearing;
  const through = garmentFit(state.women.mira.wardrobe.owned.find((row) => row.id === wearing), state.women.mira.stage);
  const slept = advanceDay(state);
  assert.equal(slept.women.mira.wardrobe.wearing, wearing);
  assert.equal(garmentFit(slept.women.mira.wardrobe.owned.find((row) => row.id === wearing), state.women.mira.stage), through);
  const bought = buyGarment(state, 'mira', 'mira-6');
  const equipped = equipGarment(bought.state, 'mira', 'mira-6', { silent: true });
  assert.equal(equipped.error, undefined);
  const freed = openDate(equipped.state, 'mira', 'shelf');
  assert.equal(freed.error, undefined);
  assert.equal(freed.state.ui.scene.kind, 'date');
});

test('buying a size is a fitting, and the failed clothes stay in the room', () => {
  let state = newGame('Alex');
  state.women.mira.phase = 'dating';
  state.women.mira.residence = 'player';
  state.women.mira.stage = 4;
  state.women.mira.acceptance = 8;
  state.women.mira.trust = 20;
  state.women.mira.hunger = 10;
  state.women.sable.phase = 'partner';
  state.women.sable.residence = 'player';
  state.women.sable.acceptance = 8;
  state.women.sable.trust = 20;
  state.women.sable.hunger = 10;
  state.money = 200;
  const before = state.women.mira.totalGained;
  const bought = buyGarment(state, 'mira', 'mira-6');
  assert.equal(bought.error, undefined);
  assert.equal(bought.state.ui.scene.kind, 'fitting');
  assert.equal(bought.state.money, 160);
  const shy = resolveScene(bought.state);
  assert.match(shy.prose, /Ivory cardigan and high-waisted jeans has already failed/);
  assert.match(shy.prose, /Knit dress closes over her/);
  assert.match(shy.prose, /extra second to stand/);
  assert.match(shy.prose, /Don’t narrate the change/);
  assert.match(shy.prose, /Sable Voss is in the doorway/);
  assert.match(shy.prose, /second measurement/);
  const preview = {
    ...bought.state,
    women: {
      ...bought.state.women,
      mira: { ...bought.state.women.mira, acceptance: 90, trust: 40, stage: 16 },
    },
  };
  const later = resolveScene(preview).prose;
  assert.match(later, /old one lost and I want you to see the new one close/);
  assert.match(later, /does not stand/);
  assert.doesNotMatch(later, /extra second to stand/);
  const worn = chooseScene(bought.state, 0);
  assert.equal(worn.error, undefined);
  assert.equal(worn.state.women.mira.wardrobe.wearing, 'mira-6');
  assert.equal(worn.state.women.mira.totalGained, before);
  assert.equal(worn.state.women.mira.affection, state.women.mira.affection + 1);
  assert.equal(worn.state.ui.resume.mode, 'wardrobe');
  const small = buyGarment(
    { ...state, women: { ...state.women, mira: { ...state.women.mira, stage: 6 } } },
    'mira',
    'mira-4',
  );
  const refused = resolveScene(small.state);
  assert.match(refused.prose, /will not close over her/);
  assert.equal(refused.choices.length, 1);
  const left = chooseScene(small.state, 0);
  assert.equal(left.state.women.mira.wardrobe.wearing, 'mira-2');
});

test('changing into clothes she owns is a fitting too', () => {
  let state = newGame('Alex');
  state.women.mira.phase = 'dating';
  state.women.mira.residence = 'player';
  state.women.mira.stage = 4;
  state.women.mira.acceptance = 8;
  state.women.mira.trust = 20;
  state.women.mira.hunger = 10;
  const owned = buyGarment(state, 'mira', 'mira-6', { silent: true });
  for (const id of ['sable', 'june']) {
    owned.state.women[id].phase = 'partner';
    owned.state.women[id].residence = 'player';
    owned.state.women[id].acceptance = 8;
    owned.state.women[id].trust = 20;
    owned.state.women[id].hunger = 10;
  }
  owned.state.women.sable.affection = 30;
  owned.state.women.june.affection = 10;
  const before = owned.state.women.mira.totalGained;
  const money = owned.state.money;
  const change = equipGarment(owned.state, 'mira', 'mira-6');
  assert.equal(change.error, undefined);
  assert.equal(change.state.ui.scene.kind, 'fitting');
  assert.equal(change.state.ui.scene.price, null);
  assert.equal(change.state.women.mira.wardrobe.wearing, 'mira-2');
  const prose = resolveScene(change.state).prose;
  assert.match(prose, /down from the closet/);
  assert.match(prose, /No money changes hands/);
  assert.match(prose, /Ivory cardigan and high-waisted jeans has already failed/);
  assert.match(prose, /Knit dress closes over her/);
  assert.match(prose, /extra second to stand/);
  assert.match(prose, /Sable Voss is in the doorway/);
  assert.match(prose, /June Hale is in the doorway/);
  const preview = {
    ...change.state,
    women: {
      ...change.state.women,
      mira: { ...change.state.women.mira, acceptance: 90, trust: 40, stage: 16 },
    },
  };
  const later = resolveScene(preview).prose;
  assert.match(later, /does not stand/);
  assert.match(later, /will not close over her/);
  assert.doesNotMatch(later, /extra second to stand/);
  const worn = chooseScene(change.state, 0);
  assert.equal(worn.state.women.mira.wardrobe.wearing, 'mira-6');
  assert.equal(worn.state.women.mira.totalGained, before);
  assert.equal(worn.state.money, money);
  assert.equal(worn.state.ui.resume.mode, 'wardrobe');
});

test('a shared morning follows how she feels about being seen', () => {
  let state = newGame('Alex');
  state.women.mira.residence = 'player';
  state.women.mira.phase = 'partner';
  state.women.sable.residence = 'player';
  state.women.sable.phase = 'partner';
  state.women.mira.acceptance = 8;
  state.women.mira.trust = 6;
  state.women.mira.hunger = 10;
  state.home = { ...(state.home || {}), recent: ['breakfast', 'help', 'space', 'jealousy'] };
  const shy = householdBeat(state);
  assert.equal(shy.beat, 'comment');
  assert.match(shy.prose, /cardigan/i);
  state.women.mira.acceptance = 90;
  state.women.mira.trust = 40;
  const proud = householdBeat(state);
  assert.match(proud.prose, /Don’t narrate\. I already did/);
  assert.notEqual(shy.prose, proud.prose);
  state.women.mira.acceptance = 8;
  state.women.mira.trust = 6;
  state.women.mira.wardrobe.owned = [...(state.women.mira.wardrobe.owned || []), { id: 'mira-6', ruined: false }];
  state.women.mira.wardrobe.wearing = 'mira-6';
  const knitMorning = householdBeat(state);
  assert.match(knitMorning.prose, /Knit dress/);
  assert.doesNotMatch(knitMorning.prose, /\bcardigan\b/);
  let move = newGame('Alex');
  move.women.mira.phase = 'partner';
  move.women.mira.affection = 90;
  move.women.mira.trust = 90;
  move.women.mira.wardrobe.owned = [...move.women.mira.wardrobe.owned, { id: 'mira-6', ruined: false }];
  move.women.mira.wardrobe.wearing = 'mira-6';
  const arrived = openMoveIn(move, 'mira');
  assert.equal(arrived.state.ui.scene.beat, 'arrival');
  assert.match(arrived.state.ui.scene.prose, /Knit dress buttoned/);
  assert.doesNotMatch(arrived.state.ui.scene.prose, /cardigan buttoned/);
  state.women.mira.affection = 40;
  state.women.june.phase = 'partner';
  state.women.june.affection = 90;
  state.women.june.trust = 90;
  const asked = openMoveIn({ ...state, tech: { ...state.tech, unlocked: ['second-room', 'third-room'] } }, 'june');
  assert.equal(asked.state.ui.scene.beat, 'consent');
  assert.match(asked.state.ui.scene.prose, /June/);
  assert.match(asked.state.ui.scene.prose, /cardigan|narrate|mat/);
});

test('move-in ignores stage and keeps a full house honest', () => {
  let state = newGame('Alex');
  state.women.mira.phase = 'dating';
  state.women.mira.stage = 16;
  state.women.mira.affection = 90;
  state.women.mira.trust = 90;
  const refused = openMoveIn(state, 'mira');
  assert.equal(refused.error, 'She has not said she is yours to live with.');
  assert.equal(refused.state.women.mira.residence, 'own');
  state.women.mira.phase = 'partner';
  state.women.mira.stage = 1;
  const asked = openMoveIn(state, 'mira');
  assert.equal(asked.error, undefined);
  const moved = chooseScene(asked.state, 0);
  assert.equal(moved.state.women.mira.residence, 'player');
  state.women.sable.phase = 'partner';
  state.women.sable.affection = 90;
  state.women.sable.trust = 90;
  state.women.sable.stage = 1;
  const crowded = openMoveIn(moved.state, 'sable');
  assert.equal(crowded.state.ui.scene.beat, 'need-room');
  assert.equal(crowded.state.women.sable.residence, 'own');
  const housed = { ...moved.state, tech: { ...moved.state.tech, unlocked: ['second-room'] } };
  housed.women.mira.affection = 40;
  const consent = openMoveIn(housed, 'sable');
  assert.equal(consent.state.ui.scene.beat, 'consent');
  const welcomed = chooseScene(consent.state, 0);
  const arrival = welcomed.state.ui.scene?.beat === 'arrival' ? welcomed.state : welcomed.state;
  const lived = chooseScene(arrival, 0);
  assert.equal(lived.state.women.sable.residence, 'player');
  housed.women.mira.affection = 10;
  const objection = openMoveIn(housed, 'sable');
  assert.equal(objection.state.ui.scene.tone, 'objection');
  const waited = chooseScene(objection.state, 0);
  assert.equal(waited.state.women.sable.residence, 'own');
  const low = { ...state.women.mira, phase: 'partner', stage: 1, affection: 90, trust: 90, residence: 'own' };
  const high = { ...low, stage: 16 };
  assert.equal(canAskMoveIn(WOMEN[0], low).ok, canAskMoveIn(WOMEN[0], high).ok);
  let morning = newGame('Alex');
  morning.women.mira.residence = 'player';
  morning.women.mira.phase = 'partner';
  morning.day = 1;
  const alone = advanceDay(morning);
  const aloneItem = alone.ui.queue.find((item) => item.type === 'household');
  assert.equal(aloneItem.beat, 'solo');
  assert.match(aloneItem.prose, /Ivory cardigan and high-waisted jeans/);
  assert.match(aloneItem.prose, /It still closes/);
  morning.women.sable.residence = 'player';
  morning.women.sable.phase = 'partner';
  const pair = advanceDay(morning);
  assert.equal(pair.ui.queue.some((item) => item.type === 'household'), true);
});

test('being close and being stuck know whether she can bear it', () => {
  let state = newGame('Alex');
  state.women.rosa.phase = 'dating';
  state.women.rosa.affection = 40;
  state.women.rosa.trust = 30;
  state.women.rosa.acceptance = 8;
  state.women.rosa.hunger = 10;
  const shy = openIntimacy(state, 'rosa');
  assert.equal(shy.error, undefined);
  assert.match(resolveScene(shy.state).prose, /kitchen’s shadow/);
  state.women.rosa.acceptance = 80;
  state.women.rosa.trust = 40;
  const proud = openIntimacy(state, 'rosa');
  assert.match(resolveScene(proud.state).prose, /don’t apologize/);
  assert.notEqual(resolveScene(shy.state).prose.slice(0, 60), resolveScene(proud.state).prose.slice(0, 60));
  state.women.mira.phase = 'dating';
  state.women.mira.stage = 10;
  state.women.mira.acceptance = 8;
  state.women.mira.trust = 6;
  state.women.mira.hunger = 10;
  state.ui = { mode: 'scene', womanId: 'mira', scene: { kind: 'stuck', womanId: 'mira', siteId: 'shelf-door', placeId: 'shelf' }, queue: [], resume: null };
  const stuck = resolveScene(state);
  assert.match(stuck.prose, /Don’t narrate the stuck part/);
  state.women.mira.acceptance = 90;
  state.women.mira.trust = 40;
  const stuckProud = resolveScene(state);
  assert.match(stuckProud.prose, /Don’t you dare be embarrassed for me/);
});

test('a shift and the long table know if she can stand to be seen', () => {
  let state = newGame('Alex');
  state.women.mira.phase = 'dating';
  state.women.mira.acceptance = 8;
  state.women.mira.trust = 6;
  state.women.mira.hunger = 10;
  state.ui = { mode: 'scene', womanId: 'mira', scene: { kind: 'career', variant: 'shelf-shift', womanId: 'mira' }, queue: [], resume: null };
  const shyShift = resolveScene(state);
  assert.match(shyShift.prose, /Don’t narrate the close/);
  state.women.mira.acceptance = 90;
  state.women.mira.trust = 40;
  const proudShift = resolveScene(state);
  assert.match(proudShift.prose, /Look while you pour/);
  assert.notEqual(shyShift.prose.slice(0, 40), proudShift.prose.slice(0, 40));
  const wornShift = equipGarment(buyGarment(state, 'mira', 'mira-6', { silent: true }).state, 'mira', 'mira-6', { silent: true });
  wornShift.state.women.mira.acceptance = 8;
  wornShift.state.women.mira.trust = 6;
  wornShift.state.women.mira.hunger = 10;
  wornShift.state.ui = { mode: 'scene', womanId: 'mira', scene: { kind: 'career', variant: 'shelf-shift', womanId: 'mira' }, queue: [], resume: null };
  const knitShift = resolveScene(wornShift.state);
  assert.match(knitShift.prose, /Knit dress gaps/);
  assert.doesNotMatch(knitShift.prose, /cardigan gaps/);
  state.women.rosa.phase = 'dating';
  state.women.rosa.acceptance = 8;
  state.women.rosa.trust = 10;
  state.women.rosa.hunger = 10;
  state.women.mira.acceptance = 8;
  state.women.mira.trust = 6;
  state.women.mira.hunger = 10;
  state.ui.scene = { kind: 'table' };
  const table = resolveScene(state);
  assert.match(table.prose, /Ivory cardigan and high-waisted jeans is a failed plan/);
  assert.match(table.prose, /Don’t joke/);
  const dressed = equipGarment(buyGarment(state, 'mira', 'mira-6', { silent: true }).state, 'mira', 'mira-6', { silent: true });
  dressed.state.ui.scene = { kind: 'table' };
  const knit = resolveScene(dressed.state);
  assert.match(knit.prose, /Knit dress is a failed plan/);
  assert.match(knit.prose, /Her Knit dress is buttoned/);
  assert.doesNotMatch(knit.prose, /cardigan is a failed plan/);
  assert.doesNotMatch(knit.prose, /Her cardigan is buttoned/);
});

test('the fair says whether she wanted the crowd to look', () => {
  let state = newGame('Alex');
  state.women.mira.phase = 'dating';
  state.women.mira.acceptance = 8;
  state.women.mira.trust = 6;
  state.women.mira.hunger = 10;
  state.ui = { mode: 'scene', scene: { kind: 'fair', attendees: ['mira'] }, queue: [], resume: null, womanId: null };
  const shy = resolveScene(state);
  assert.match(shy.prose, /I didn’t want the looking/);
  state.women.mira.acceptance = 90;
  state.women.mira.trust = 40;
  const proud = resolveScene(state);
  assert.match(proud.prose, /Let them look/);
  assert.notEqual(shy.prose, proud.prose);
  const dressed = equipGarment(buyGarment(state, 'mira', 'mira-6', { silent: true }).state, 'mira', 'mira-6', { silent: true });
  dressed.state.ui = { mode: 'scene', scene: { kind: 'fair', attendees: ['mira'] }, queue: [], resume: null, womanId: null };
  const knit = resolveScene(dressed.state);
  assert.match(knit.prose, /Knit dress buttoned/);
  assert.doesNotMatch(knit.prose, /cardigan buttoned/);
});

test('a promotion knows the woman the work was for', () => {
  let state = newGame('Alex');
  state.women.mira.phase = 'dating';
  state.women.mira.acceptance = 8;
  state.women.mira.trust = 6;
  state.women.mira.hunger = 10;
  let working = takeShift(state, 'civilian', 'morning').state;
  working = advanceDay(working);
  working = takeShift(working, 'civilian', 'morning').state;
  working = advanceDay(working);
  const heard = takeShift(working, 'civilian', 'morning');
  assert.equal(heard.state.ui.scene.key, 'civilian-1');
  assert.match(resolveScene(heard.state).prose, /buttons the Ivory cardigan and high-waisted jeans/);
  working = newGame('Alex');
  working.women.mira.phase = 'dating';
  working.women.mira.acceptance = 90;
  working.women.mira.trust = 40;
  working.women.mira.hunger = 10;
  working = takeShift(working, 'civilian', 'morning').state;
  working = advanceDay(working);
  working = takeShift(working, 'civilian', 'morning').state;
  working = advanceDay(working);
  const beside = takeShift(working, 'civilian', 'evening', 'shelf-shift');
  assert.equal(beside.error, undefined);
  assert.match(resolveScene(beside.state).prose, /Ivory cardigan and high-waisted jeans slip/);
});

test('an ordinary shift still comes home to her', () => {
  let state = newGame('Alex');
  state.women.mira.phase = 'dating';
  state.women.mira.acceptance = 8;
  state.women.mira.trust = 6;
  state.women.mira.hunger = 10;
  const shy = takeShift(state, 'civilian', 'morning');
  assert.equal(shy.error, undefined);
  assert.equal(shy.state.ui.scene.ordinary, 'mira');
  assert.equal(shy.state.career.civilian.rank, 0);
  const shyProse = resolveScene(shy.state).prose;
  assert.match(shyProse, /high-waisted jeans is buttoned/);
  state.women.mira.acceptance = 90;
  state.women.mira.trust = 40;
  const proud = takeShift(state, 'civilian', 'afternoon');
  const proudProse = resolveScene(proud.state).prose;
  assert.match(proudProse, /Don’t shrink a Tuesday/);
  assert.notEqual(shyProse, proudProse);
  state.women.sable.phase = 'dating';
  state.women.sable.affection = 20;
  state.women.sable.acceptance = 80;
  state.women.sable.trust = 40;
  state.women.sable.hunger = 10;
  state.women.mira.affection = 40;
  const both = takeShift(state, 'civilian', 'evening');
  assert.equal(both.state.ui.queue[0].womanId, 'mira');
  assert.equal(both.state.ui.queue[1].womanId, 'sable');
  assert.equal(both.state.ui.queue[1].afterAnother, true);
  assert.match(presentQueue(both.state).prose, /high-waisted jeans is buttoned|Don’t shrink a Tuesday/);
  const second = advanceQueue(both.state);
  assert.match(presentQueue(second).prose, /not the first|Say it again/);
  assert.equal(both.state.ui.queue.length, 2);
});

test('two residents answer each other after an ordinary day', () => {
  let state = newGame('Alex');
  for (const id of ['mira', 'sable', 'june']) {
    state.women[id].phase = 'dating';
    state.women[id].residence = 'player';
    state.women[id].acceptance = 8;
    state.women[id].trust = 20;
    state.women[id].hunger = 10;
    state.women[id].stage = id === 'sable' ? 8 : 1;
  }
  state.women.mira.affection = 40;
  state.women.sable.affection = 20;
  state.women.june.affection = 5;
  const day = takeShift(state, 'civilian', 'morning');
  assert.equal(day.state.ui.queue.length, 3);
  assert.deepEqual(day.state.ui.queue[2].ids, ['mira', 'sable', 'june']);
  const kitchen = advanceQueue(advanceQueue(day.state));
  const shy = presentQueue(kitchen).prose;
  assert.match(shy, /all home/);
  assert.match(shy, /not ready to be looked at beside/);
  assert.match(shy, /arranged itself around Sable/);
  assert.match(shy, /Satin that is losing has already failed/);
  assert.match(shy, /back rail/);
  assert.match(shy, /June Hale was in the room for both reports/);
  assert.match(shy, /café stairs/);
  kitchen.women.mira.acceptance = 90;
  kitchen.women.mira.trust = 40;
  const proud = presentQueue(kitchen).prose;
  assert.match(proud, /wide chair/);
  assert.notEqual(shy, proud);
  kitchen.women.sable.stage = 16;
  const later = presentQueue(kitchen).prose;
  assert.match(later, /does not stand/);
  assert.doesNotMatch(later, /back rail/);
  const gained = kitchen.women.mira.totalGained;
  const heard = resolveQueueChoice(kitchen, 1);
  assert.equal(heard.state.women.mira.totalGained, gained);
  assert.equal(heard.state.women.sable.totalGained, kitchen.women.sable.totalGained);
  assert.equal(heard.state.women.june.totalGained, kitchen.women.june.totalGained);
  assert.equal(heard.state.women.mira.affection, 41);
  assert.equal(heard.state.women.mira.trust, 41);
  assert.equal(heard.state.women.june.affection, 6);
  assert.match(presentQueue(heard.state).prose, /one table/);
});

test('breakfast names the clothes they actually put on', () => {
  let state = newGame('Alex');
  state.home = { ...(state.home || {}), recent: ['comment', 'help', 'space', 'jealousy'] };
  state.women.mira.phase = 'partner';
  state.women.mira.residence = 'player';
  state.women.mira.acceptance = 8;
  state.women.mira.trust = 20;
  state.women.mira.hunger = 10;
  state.women.mira.stage = 4;
  state.women.sable.phase = 'partner';
  state.women.sable.residence = 'player';
  state.women.sable.stage = 6;
  const owned = buyGarment(state, 'mira', 'mira-6', { silent: true });
  const dressed = equipGarment(owned.state, 'mira', 'mira-6', { silent: true });
  const beat = householdBeat(dressed.state);
  assert.equal(beat.beat, 'breakfast');
  assert.match(beat.prose, /Mira Chen is in Knit dress/);
  assert.match(beat.prose, /It still closes/);
  assert.match(beat.prose, /Don’t put the eggs and Knit dress/);
  assert.match(beat.prose, /Sable Voss is in Satin that is losing/);
  assert.match(beat.prose, /It will not close/);
  assert.match(beat.prose, /Satin that is losing is the look/);
  const proud = householdBeat({
    ...dressed.state,
    women: {
      ...dressed.state.women,
      mira: { ...dressed.state.women.mira, acceptance: 80, trust: 40 },
    },
  });
  assert.match(proud.prose, /Knit dress can stand the morning/);
  assert.doesNotMatch(proud.prose, /Don’t put the eggs/);
  const scene = { ...dressed.state, ui: { ...dressed.state.ui, mode: 'scene', scene: { kind: 'household', ...beat } } };
  const shared = chooseScene(scene, 0);
  assert.match(presentQueue(shared.state).prose, /Don’t narrate the eggs/);
  assert.match(presentQueue(shared.state).prose, /Mira Chen is in Knit dress/);
  assert.match(presentQueue(shared.state).prose, /Sable Voss is in Satin that is losing/);
  assert.match(presentQueue(shared.state).prose, /Mira Chen turns toward Sable Voss/);
  assert.match(presentQueue(shared.state).prose, /Don’t put Sable Voss and Satin that is losing/);
  assert.match(presentQueue(shared.state).prose, /Sable Voss turns toward Mira Chen/);
  const comment = householdBeat({
    ...dressed.state,
    home: { ...dressed.state.home, recent: ['breakfast', 'help', 'space', 'jealousy'] },
  });
  assert.equal(comment.beat, 'comment');
  const commentScene = { ...dressed.state, ui: { ...dressed.state.ui, mode: 'scene', scene: { kind: 'household', ...comment } } };
  const agreed = chooseScene(commentScene, 0);
  assert.equal(agreed.error, undefined);
  assert.match(presentQueue(agreed.state).prose, /Mira Chen turns toward Sable Voss/);
  assert.match(presentQueue(agreed.state).prose, /Satin that is losing/);
  const help = householdBeat({
    ...dressed.state,
    home: { ...dressed.state.home, recent: ['breakfast', 'comment', 'space', 'jealousy'] },
  });
  assert.equal(help.beat, 'help');
  const helpScene = { ...dressed.state, ui: { ...dressed.state.ui, mode: 'scene', scene: { kind: 'household', ...help } } };
  const letThem = chooseScene(helpScene, 0);
  assert.match(presentQueue(letThem.state).prose, /Mira asks, barely|Don’t narrate|turns toward/);
  assert.match(presentQueue(letThem.state).prose, /Knit dress/);
  const introduced = {
    ...dressed.state,
    ui: {
      ...dressed.state.ui,
      mode: 'scene',
      scene: { kind: 'household', beat: 'introduce', key: 'mira-sable', womanId: 'mira', otherId: 'sable' },
    },
  };
  const introView = resolveScene(introduced);
  assert.match(introView.prose, /Knit dress/);
  assert.match(introView.prose, /It still closes/);
  assert.match(introView.prose, /Satin that is losing/);
  assert.match(introView.prose, /It will not close/);
  const dinner = chooseScene(introduced, 0);
  assert.match(presentQueue(dinner.state).prose, /sharper than comfort|Dinner, then/);
  assert.match(presentQueue(dinner.state).prose, /Mira Chen turns toward Sable Voss/);
  assert.match(presentQueue(dinner.state).prose, /Satin that is losing/);
  assert.match(presentQueue(dinner.state).prose, /Mira Chen in Knit dress is the room/);
  const openLife = {
    ...dressed.state,
    ui: { ...dressed.state.ui, mode: 'scene', scene: { kind: 'court', beat: 'poly' } },
  };
  const question = resolveScene(openLife);
  assert.match(question.prose, /second chair/);
  assert.match(question.prose, /Knit dress/);
  assert.match(question.prose, /It still closes/);
  assert.match(question.prose, /Satin that is losing/);
  assert.match(question.prose, /It will not close/);
  const opened = chooseScene(openLife, 0);
  assert.equal(opened.state.bonds.open, true);
  assert.match(presentQueue(opened.state).prose, /room has to live with a true thing/);
  assert.match(presentQueue(opened.state).prose, /Mira Chen turns toward Sable Voss/);
  assert.match(presentQueue(opened.state).prose, /Satin that is losing/);
  const scaled = { ...scene, tech: { ...scene.tech, unlocked: [...(scene.tech?.unlocked || []), 'kitchen-scale'] } };
  const pot = chooseScene(scaled, 2);
  assert.match(presentQueue(pot.state).prose, /large pot/);
  assert.match(presentQueue(pot.state).prose, /Mira Chen is in Knit dress/);
  assert.match(presentQueue(pot.state).prose, /It will not close/);
  const quiet = householdBeat({
    ...dressed.state,
    home: { ...dressed.state.home, recent: ['breakfast', 'comment', 'help', 'space', 'jealousy'] },
  });
  assert.equal(quiet.beat, 'quiet');
  assert.match(quiet.prose, /Mira Chen is in Knit dress/);
  assert.match(quiet.prose, /It still closes/);
  assert.match(quiet.prose, /Sable Voss is in Satin that is losing/);
  assert.match(quiet.prose, /It will not close/);
  const quietScene = {
    ...dressed.state,
    home: { ...dressed.state.home, recent: ['breakfast', 'comment', 'help', 'space', 'jealousy'] },
    ui: { ...dressed.state.ui, mode: 'scene', scene: { kind: 'household', ...quiet } },
  };
  const miraBefore = quietScene.women.mira.affection;
  const sableBefore = quietScene.women.sable.affection;
  assert.equal(resolveScene(quietScene).choices.length, 2);
  const satQuiet = chooseScene(quietScene, 0);
  assert.equal(satQuiet.state.women.mira.affection, miraBefore + 1);
  assert.equal(satQuiet.state.women.sable.affection, sableBefore + 1);
  assert.match(presentQueue(satQuiet.state).prose, /all of them can see you/);
  assert.match(presentQueue(satQuiet.state).prose, /Knit dress/);
  assert.match(presentQueue(satQuiet.state).prose, /Satin that is losing/);
  assert.match(presentQueue(satQuiet.state).prose, /Mira Chen turns toward Sable Voss/);
  assert.match(presentQueue(satQuiet.state).prose, /Don’t put Sable Voss and Satin that is losing/);
  assert.match(presentQueue(satQuiet.state).prose, /Sable Voss turns toward Mira Chen/);
  assert.match(presentQueue(satQuiet.state).prose, /Mira Chen in Knit dress is the room/);
  const hushedQuiet = chooseScene(quietScene, 1);
  assert.equal(hushedQuiet.state.women.mira.affection, miraBefore);
  assert.match(presentQueue(hushedQuiet.state).prose, /stay quiet/);
  assert.doesNotMatch(presentQueue(hushedQuiet.state).prose, /turns toward/);
  const alone = householdBeat({
    ...dressed.state,
    day: 3,
    women: {
      ...dressed.state.women,
      sable: { ...dressed.state.women.sable, residence: 'own' },
    },
  });
  assert.equal(alone.beat, 'solo');
  const skippedDay = householdBeat({ ...dressed.state, day: 2, women: { ...dressed.state.women, sable: { ...dressed.state.women.sable, residence: 'own' } } });
  assert.equal(skippedDay.beat, 'solo');
  assert.match(alone.prose, /Mira Chen is in Knit dress/);
  assert.match(alone.prose, /It still closes/);
  assert.match(alone.prose, /Don’t put the eggs and Knit dress/);
  assert.doesNotMatch(alone.prose, /Sable Voss/);
  const soloScene = { ...dressed.state, day: 3, women: { ...dressed.state.women, sable: { ...dressed.state.women.sable, residence: 'own' } }, ui: { ...dressed.state.ui, mode: 'scene', scene: { kind: 'household', ...alone } } };
  const before = soloScene.women.mira.affection;
  assert.equal(resolveScene(soloScene).choices.length, 2);
  const sat = chooseScene(soloScene, 0);
  assert.equal(sat.state.women.mira.affection, before + 1);
  assert.match(presentQueue(sat.state).prose, /You sit/);
  assert.match(presentQueue(sat.state).prose, /Knit dress/);
  assert.match(presentQueue(sat.state).prose, /Don’t put the eggs and Knit dress/);
  const hushed = chooseScene(soloScene, 1);
  assert.equal(hushed.state.women.mira.affection, before);
  assert.match(presentQueue(hushed.state).prose, /let it be quiet/i);
});

test('feeding the table touches everyone', () => {
  let state = newGame('Alex');
  const before = WOMEN.map((def) => state.women[def.id].totalGained);
  const { state: next } = applyEffects(state, null, { all: { weight: 10, affection: 1 } });
  WOMEN.forEach((def, index) => {
    assert.equal(next.women[def.id].totalGained, before[index] + 10);
  });
});

test('each size has three cuts and the day starts in the first', () => {
  const cuts = garmentsFor('mira', { stageScale: 16 }).filter((garment) => garment.fitsThrough === 6 && garment.slot !== 'support');
  assert.equal(cuts.length, 3);
  assert.ok(cuts.some((garment) => garment.name === 'Knit dress' && garment.cut === 'primary'));
  assert.ok(cuts.some((garment) => garment.name === 'Button-front day dress'));
  assert.ok(cuts.some((garment) => garment.name === 'Cafe black, short sleeves'));
  const state = newGame('Alex');
  const owned = state.women.mira.wardrobe.owned.map((row) => row.id);
  assert.deepEqual(owned, ['mira-2']);
  assert.equal(state.women.mira.wardrobe.wearing, 'mira-2');
  state.money = 80;
  state.women.mira.phase = 'dating';
  const bought = buyGarment(state, 'mira', 'mira-6b', { silent: true });
  assert.equal(bought.error, undefined);
  assert.equal(bought.state.women.mira.wardrobe.wearing, 'mira-2');
  assert.ok(bought.state.women.mira.wardrobe.owned.some((row) => row.id === 'mira-6b'));
});

test('the civic tree fattens the anchor and the street', () => {
  let state = newGame('Alex');
  state.money = 5000;
  state.career = { civilian: { rank: 3, shifts: 0 }, helix: { rank: 3, shifts: 0 }, lastGrantDay: 0 };
  state.tech.unlocked = ['badge', 'persistence-1', 'persistence-2', 'persistence-3', 'cover-rumor', 'cover-press', 'cover-ordinance'];
  assert.equal(buyTech(state, 'district-broadcast').error, 'Missing a prerequisite.');
  const leak = buyTech(state, 'district-leak');
  assert.equal(leak.error, undefined);
  assert.equal(leak.state.ui.scene.kind, 'town');
  assert.match(leak.state.ui.scene.prose, /Nessa Quill/);
  assert.ok(leak.state.town.anchor.stage >= 3);
  assert.match(districtView(leak.state).ticker, /portions|alterations|adult women/i);
  const seated = buyTech({ ...leak.state, ui: { ...leak.state.ui, mode: 'home', scene: null } }, 'district-seating');
  const aired = buyTech(seated.state, 'district-broadcast');
  const field = buyTech(aired.state, 'district-field');
  const law = buyTech(field.state, 'district-ordinance');
  assert.equal(law.error, undefined);
  assert.equal(districtView(law.state).level, 5);
  assert.ok(districtView(law.state).accommodations.some((row) => row.id === 'ordinance'));
  let later = { ...law.state, ui: { ...law.state.ui, mode: 'home', scene: null } };
  for (let i = 0; i < 24; i += 1) later = advanceDay(later);
  assert.ok(later.town.anchor.stage >= 14);
  assert.ok(later.town.crowd >= 13);
  assert.match(districtView(later).ticker, /Every adult woman/);
});

test('a rite can be refused, and a burst is not a charm', () => {
  let state = newGame('Alex');
  state.money = 500;
  state.women.mira.phase = 'dating';
  state.women.mira.acceptance = 50;
  state.women.mira.trust = 10;
  state.women.mira.hunger = 10;
  const learned = buyTech(state, 'rite-spark');
  assert.equal(learned.error, undefined);
  const refused = castRite(learned.state, 'rite-spark', 'mira');
  assert.equal(refused.error, undefined);
  assert.equal(refused.state.women.mira.totalGained, state.women.mira.totalGained);
  assert.match(refused.state.ui.scene.prose, /charm is not a yes/i);
  assert.equal(castRite(refused.state, 'rite-spark', 'mira').error, 'The day’s charm is already spent.');
  const proudState = {
    ...state,
    tech: { ...state.tech, unlocked: ['rite-spark', 'rite-portion'] },
    women: {
      ...state.women,
      mira: { ...state.women.mira, phase: 'dating', acceptance: 80, trust: 40, hunger: 10 },
    },
  };
  const before = proudState.women.mira.totalGained;
  const fed = castRite(proudState, 'rite-portion', 'mira');
  assert.equal(fed.state.women.mira.totalGained, before + 8);
  assert.match(fed.state.ui.scene.prose, /Knit dress|Ivory cardigan|what she|nothing you bought|high-waisted/);
  const bursting = {
    ...proudState,
    tech: { ...proudState.tech, unlocked: ['rite-spark', 'rite-mend'] },
    women: {
      ...proudState.women,
      mira: { ...proudState.women.mira, stage: 8 },
    },
  };
  assert.equal(castRite(bursting, 'rite-mend', 'mira').error, 'A burst seam is a purchase, not a charm.');
  const held = castRite({ ...bursting, women: { ...bursting.women, mira: { ...bursting.women.mira, stage: 3, acceptance: 80, trust: 40 } } }, 'rite-mend', 'mira');
  assert.equal(held.error, undefined);
  assert.equal(held.state.women.mira.wardrobe.owned.find((row) => row.id === 'mira-2').strainBonus, 1);
});

test('the evening desk lets you look at the anchor', () => {
  let state = newGame('Alex');
  const early = openPlace(state, 'signal');
  assert.equal(early.error, undefined);
  assert.equal(early.state.ui.scene.kind, 'town');
  assert.equal(early.state.daily.slots.evening.placeId, 'signal');
  const earlyProse = resolveScene(early.state).prose;
  assert.match(earlyProse, /Nessa Quill is 34/);
  assert.match(earlyProse, /jacket buttons/);
  assert.match(earlyProse, /old width/);
  assert.equal(openPlace(early.state, 'signal').error, 'The evening desk already had you today.');
  const vast = {
    ...state,
    tech: { ...state.tech, unlocked: ['district-ordinance', 'district-field', 'district-seating', 'district-broadcast', 'district-leak'] },
    town: { anchor: { name: 'Nessa Quill', age: 34, stage: 16 }, crowd: 15 },
  };
  const late = openPlace(vast, 'signal');
  const lateProse = resolveScene(late.state).prose;
  assert.match(lateProse, /immobile/);
  assert.match(lateProse, /ordinance width/);
  assert.match(lateProse, /does not stand/);
  const stuck = openPlace({
    ...state,
    town: { anchor: { name: 'Nessa Quill', age: 34, stage: 10 }, crowd: 9 },
  }, 'signal');
  const stuckProse = resolveScene(stuck.state).prose;
  assert.match(stuckProse, /old studio door catches her/);
  assert.match(stuckProse, /commissioned wrap/);
  const stayed = chooseScene(late.state, 0);
  assert.match(presentQueue(stayed.state).prose, /sign-off/);
  assert.equal(stayed.state.town.faces.nessa, 1);
  const left = chooseScene(early.state, 1);
  assert.equal(left.state.town.faces?.nessa, undefined);
  const again = openPlace({
    ...stayed.state,
    day: 2,
    daily: {
      ...stayed.state.daily,
      places: {},
      slots: { morning: null, afternoon: null, evening: null },
    },
  }, 'signal');
  assert.match(resolveScene(again.state).prose, /seen you stay for a sign-off/);
  const second = chooseScene(again.state, 0);
  assert.match(presentQueue(second.state).prose, /does not search the doorway/);
});

test('the tram stop can catch a woman who is not yours', () => {
  let state = newGame('Alex');
  const early = openPlace(state, 'tram');
  assert.equal(early.error, undefined);
  assert.equal(early.state.daily.slots.morning.placeId, 'tram');
  const earlyProse = resolveScene(early.state).prose;
  assert.match(earlyProse, /Petra Lang is 41/);
  assert.match(earlyProse, /coat still buttons/);
  assert.match(earlyProse, /Helen Cho, 36/);
  assert.match(earlyProse, /Marisol Peck, 44/);
  assert.match(earlyProse, /Ruth Adeyemi, 52/);
  assert.equal(resolveScene(early.state).choices.length, 4);
  const beside = chooseScene(early.state, 3);
  assert.match(presentQueue(beside.state).prose, /Marisol Peck, 44, is standing/);
  assert.match(presentQueue(beside.state).prose, /no story in her yet/);
  const followed = chooseScene(early.state, 2);
  assert.match(presentQueue(followed.state).prose, /Helen Cho, 36, is already seated/);
  assert.match(presentQueue(followed.state).prose, /work coat buttoned/);
  assert.equal(followed.state.town.faces.helen, 1);
  const nextMorning = openPlace({
    ...followed.state,
    day: 2,
    daily: {
      ...followed.state.daily,
      places: {},
      slots: { morning: null, afternoon: null, evening: null },
    },
  }, 'tram');
  assert.match(resolveScene(nextMorning.state).prose, /does not restart the introduction/);
  const known = chooseScene(nextMorning.state, 2);
  assert.match(presentQueue(known.state).prose, /does not ask who you are/);
  assert.equal(openPlace(early.state, 'tram').error, 'You already took the morning bar.');
  const caught = openPlace({
    ...state,
    town: { anchor: { name: 'Nessa Quill', age: 34, stage: 10 }, crowd: 9 },
  }, 'tram');
  const caughtView = resolveScene(caught.state);
  assert.match(caughtView.prose, /belly meets the steel/);
  assert.match(caughtView.prose, /old width/);
  assert.match(caughtView.prose, /Helen Cho, 36, is stuck one body behind/);
  assert.match(caughtView.prose, /Don’t shove/);
  assert.equal(caughtView.choices.length, 6);
  const office = chooseScene(caught.state, 4);
  assert.match(presentQueue(office.state).prose, /old door catches the open coat/);
  assert.match(presentQueue(office.state).prose, /Don’t lift/);
  const aisle = chooseScene(caught.state, 5);
  assert.match(presentQueue(aisle.state).prose, /seat will not take her hips/);
  assert.match(presentQueue(aisle.state).prose, /I’m standing/);
  const walked = chooseScene(caught.state, 3);
  assert.match(presentQueue(walked.state).prose, /bakery door is the old width/);
  assert.match(presentQueue(walked.state).prose, /don’t you lift/i);
  assert.match(presentQueue(walked.state).prose, /bell never rings/);
  const helped = chooseScene(caught.state, 1);
  assert.match(presentQueue(helped.state).prose, /Don’t lift me/);
  assert.equal(helped.state.town.faces.petra, 1);
  const barAgain = openPlace({
    ...helped.state,
    day: 2,
    daily: {
      ...helped.state.daily,
      places: {},
      slots: { morning: null, afternoon: null, evening: null },
    },
  }, 'tram');
  assert.match(resolveScene(barAgain.state).prose, /taken your hand at this bar/);
  const secondHand = chooseScene(barAgain.state, 1);
  assert.match(presentQueue(secondHand.state).prose, /does not need the offer explained/);
  const wide = openPlace({
    ...state,
    tech: { ...state.tech, unlocked: ['district-ordinance'] },
    town: { anchor: { name: 'Nessa Quill', age: 34, stage: 16 }, crowd: 15 },
  }, 'tram');
  const wideProse = resolveScene(wide.state).prose;
  assert.match(wideProse, /ordinance or not/);
  assert.match(wideProse, /bar was moved/);
  assert.match(wideProse, /same measure/);
  assert.match(wideProse, /Ruth Adeyemi, 52, has sat/);
  const farther = chooseScene(wide.state, 3);
  assert.match(presentQueue(farther.state).prose, /widened with the ordinance/);
  assert.match(presentQueue(farther.state).prose, /Don’t help unless I point/);
  const officeWide = chooseScene(wide.state, 4);
  assert.match(presentQueue(officeWide.state).prose, /door was widened/);
  assert.match(presentQueue(officeWide.state).prose, /don’t come inside/i);
  const car = chooseScene(wide.state, 5);
  assert.match(presentQueue(car.state).prose, /aisle did not grow/);
  assert.match(presentQueue(car.state).prose, /seat lost/);
});

test('Eliot’s reading comes back the next morning and names what she wore', () => {
  const base = newGame();
  const mira = {
    ...base.women.mira,
    phase: 'pursuing',
    stage: 7,
    affection: 20,
    trust: 20,
    acceptance: 10,
    hunger: 20,
    wardrobe: { owned: [{ id: 'mira-6', ruined: false }], wearing: 'mira-6', borrowed: null, strainSeen: {}, outBurst: {} },
  };
  const morning = advanceDay({ ...base, day: 9, women: { ...base.women, mira } });
  const rival = morning.ui.queue.find((item) => item.beat === 'rival');
  assert.ok(rival);
  const asking = { ...morning, ui: { ...morning.ui, queue: [rival, ...morning.ui.queue.filter((item) => item !== rival)] } };
  const asked = presentQueue(asking);
  assert.match(asked.prose, /Eliot asked me/);
  assert.match(asked.prose, /Knit dress is holding, and only just/);
  const withHer = resolveQueueChoice(asking, 2);
  assert.ok(withHer.state.women.mira.flags.includes('rival-friend'));
  assert.ok(withHer.state.women.mira.flags.includes('rival-pending'));
  assert.match(presentQueue(withHer.state).prose, /sit in the back/);
  assert.match(presentQueue(withHer.state).prose, /Knit dress is holding, and only just/);
  const told = advanceDay({ ...withHer.state, ui: { mode: 'home', queue: [], scene: null, womanId: null } });
  const after = told.ui.queue.find((item) => item.beat === 'rival-after');
  assert.ok(after);
  assert.ok(told.women.mira.flags.includes('rival-told'));
  assert.equal(told.women.mira.flags.includes('rival-pending'), false);
  const report = presentQueue({ ...told, ui: { ...told.ui, queue: [after] } });
  assert.match(report.prose, /looking at the seam of Knit dress/);
  assert.match(report.prose, /Knit dress is holding, and only just/);
  assert.match(report.prose, /smaller part of the story/);
  const liked = resolveQueueChoice({ ...told, ui: { ...told.ui, queue: [after] } }, 0);
  assert.match(presentQueue(liked.state).prose, /Stay a friend/);
  assert.ok(liked.state.women.mira.affection > told.women.mira.affection);
  const again = advanceDay({ ...liked.state, ui: { mode: 'home', queue: [], scene: null, womanId: null } });
  assert.equal(again.ui.queue.some((item) => item.beat === 'rival-after'), false);

  const alone = {
    ...base.women.mira,
    phase: 'pursuing',
    stage: 12,
    affection: 30,
    trust: 40,
    acceptance: 80,
    hunger: 10,
    flags: ['rival-seen', 'rival-go', 'rival-pending'],
    wardrobe: { owned: [{ id: 'mira-6', ruined: false }], wearing: 'mira-6', borrowed: null, strainSeen: {}, outBurst: {} },
  };
  const later = advanceDay({ ...base, day: 12, women: { ...base.women, mira: alone } });
  const gone = later.ui.queue.find((item) => item.beat === 'rival-after');
  const goneView = presentQueue({ ...later, ui: { ...later.ui, queue: [gone] } });
  assert.match(goneView.prose, /does not have a chair for this body/);
  assert.match(goneView.prose, /Knit dress has already failed/);
  assert.match(goneView.prose, /not there to be edited/);

  const openLife = {
    ...base,
    women: {
      ...base.women,
      mira: { ...mira, phase: 'partner' },
      sable: {
        ...base.women.sable,
        phase: 'partner',
        stage: 6,
        wardrobe: { owned: [{ id: 'sable-6', ruined: false }], wearing: 'sable-6', borrowed: null, strainSeen: {}, outBurst: {} },
      },
    },
    ui: { ...base.ui, mode: 'scene', scene: { kind: 'court', beat: 'poly' } },
  };
  assert.match(resolveScene(openLife).prose, /and Knit dress isn’t one either/);
  assert.match(resolveScene(openLife).prose, /Reinforced black hears it too/);
});

test('the first date at the shelf knows about Eliot’s reading', () => {
  const base = newGame();
  base.money = 200;
  const mira = {
    ...base.women.mira,
    phase: 'pursuing',
    stage: 6,
    affection: 20,
    trust: 20,
    acceptance: 10,
    hunger: 10,
    flags: ['rival-seen', 'rival-friend', 'rival-told'],
    wardrobe: { owned: [{ id: 'mira-6', ruined: false }], wearing: 'mira-6', borrowed: null, strainSeen: {}, outBurst: {} },
  };
  const withHer = openDate({ ...base, women: { ...base.women, mira } }, 'mira', 'shelf');
  assert.equal(withHer.error, undefined);
  const prose = resolveScene(withHer.state).prose;
  assert.match(prose, /annex was a smaller room/);
  assert.match(prose, /already saw the seam/);
  assert.match(prose, /Knit dress still closes on her/);
  assert.match(prose, /orange peel/);
  const tray = chooseScene(withHer.state, 0);
  assert.match(resolveScene(tray.state).prose, /The annex had a poet/);
  assert.match(resolveScene(tray.state).prose, /Knit dress still closes on her/);
  assert.match(resolveScene(tray.state).prose, /keeping the second one/);
  const unread = openDate({
    ...base,
    women: { ...base.women, mira: { ...mira, flags: [] } },
  }, 'mira', 'shelf');
  assert.doesNotMatch(resolveScene(unread.state).prose, /annex/);
  const refused = openDate({
    ...base,
    women: { ...base.women, mira: { ...mira, flags: ['rival-told', 'rival-ask'], acceptance: 80, trust: 40 } },
  }, 'mira', 'shelf');
  assert.match(resolveScene(refused.state).prose, /said no where he could hear it/);
  const alone = openDate({
    ...base,
    women: { ...base.women, mira: { ...mira, flags: ['rival-told', 'rival-go'], acceptance: 80, trust: 40 } },
  }, 'mira', 'shelf');
  assert.match(resolveScene(alone.state).prose, /stood in the back, and then I came here/);
  const library = openDate({
    ...base,
    women: { ...base.women, mira: { ...mira, phase: 'dating' } },
  }, 'mira', 'library');
  assert.equal(library.error, undefined);
  assert.doesNotMatch(resolveScene(library.state).prose, /annex/);
});

test('once the café stairs retire her, the night at home keeps the reading', () => {
  const base = newGame();
  base.money = 200;
  const mira = {
    ...base.women.mira,
    phase: 'dating',
    stage: 12,
    affection: 30,
    trust: 20,
    acceptance: 10,
    hunger: 10,
    flags: ['rival-seen', 'rival-friend', 'rival-told'],
    wardrobe: { owned: [{ id: 'mira-12', ruined: false }], wearing: 'mira-12', borrowed: null, strainSeen: {}, outBurst: {} },
  };
  const state = { ...base, women: { ...base.women, mira } };
  assert.match(openDate(state, 'mira', 'shelf').error, /retired her from closing/);
  const film = openDate(state, 'mira', 'couch');
  assert.equal(film.error, undefined);
  const prose = resolveScene(film.state).prose;
  assert.match(prose, /café stairs retired me/);
  assert.match(prose, /already saw the seam/);
  assert.match(prose, /Don’t recap the reading harder than I did/);
  assert.match(prose, /Loom membrane still closes on her/);
  const proudFilm = openDate({
    ...state,
    women: {
      ...state.women,
      mira: { ...mira, acceptance: 80, trust: 40, hunger: 10, dependency: 0 },
    },
  }, 'mira', 'couch');
  const proudProse = resolveScene(proudFilm.state).prose;
  assert.match(proudProse, /seen the way I told it/);
  assert.match(proudProse, /same honesty|back row/);
  assert.doesNotMatch(proudProse, /not the meal/);
  assert.doesNotMatch(proudProse, /recap the reading harder/);
  const bowl = chooseScene(film.state, 0);
  assert.match(resolveScene(bowl.state).prose, /annex had no bowl/);
  assert.match(resolveScene(bowl.state).prose, /Loom membrane still closes on her/);
  const quiet = chooseScene(film.state, 1);
  assert.match(resolveScene(quiet.state).prose, /didn’t watch the seam the way he did/);
  const burst = openDate({
    ...base,
    women: {
      ...base.women,
      mira: { ...mira, wardrobe: { owned: [{ id: 'mira-6', ruined: false }], wearing: 'mira-6', borrowed: null, strainSeen: {}, outBurst: {} } },
    },
  }, 'mira', 'couch');
  assert.match(resolveScene(burst.state).prose, /café stairs retired me/);
  assert.match(resolveScene(burst.state).prose, /Knit dress has already failed on her/);
  const earlyHome = openDate({
    ...base,
    women: { ...base.women, mira: { ...mira, stage: 6 } },
  }, 'mira', 'couch');
  assert.doesNotMatch(resolveScene(earlyHome.state).prose, /annex|stairs retired/);
  const platform = openDate({
    ...base,
    women: {
      ...base.women,
      mira: { ...mira, flags: ['rival-told', 'rival-ask'], acceptance: 80, trust: 40 },
    },
  }, 'mira', 'platform-night');
  assert.equal(platform.error, undefined);
  assert.match(resolveScene(platform.state).prose, /said no where he could hear it/);
  assert.match(resolveScene(platform.state).prose, /doorway is gone/);
  assert.match(resolveScene(platform.state).prose, /Loom membrane still closes on her/);
  const washed = chooseScene(platform.state, 1);
  assert.match(resolveScene(washed.state).prose, /wash is the part I kept/);
  assert.match(resolveScene(washed.state).prose, /Loom membrane still closes on her/);
  const report = chooseScene(platform.state, 0);
  assert.match(resolveScene(report.state).prose, /no was the first page/);
  const afterFilm = advanceDay({ ...bowl.state, ui: { mode: 'home', queue: [], scene: null, womanId: null } });
  assert.match(afterFilm.women.mira.texts[0].text, /film was an excuse/);
  assert.match(afterFilm.women.mira.texts[0].text, /Don’t recap the reading harder than I did/);
  assert.match(afterFilm.women.mira.texts[0].text, /Loom membrane/);
  assert.match(afterFilm.women.mira.texts[0].text, /It still closes/);
  assert.equal(afterFilm.women.mira.texts[0].about, 'couch');
  const answered = replyToText({ ...afterFilm, ui: { mode: 'phone', queue: [], scene: null, womanId: null } }, 'mira', 'visit');
  assert.match(answered.state.women.mira.texts[0].answer, /film was an excuse/);
  assert.match(answered.state.women.mira.texts[0].answer, /fed me and let the film lose/);
  assert.match(answered.state.women.mira.texts[0].answer, /Don’t recap the reading harder than I did/);
  const hungryFilmMorning = advanceDay({
    ...bowl.state,
    ui: { mode: 'home', queue: [], scene: null, womanId: null },
    women: {
      ...bowl.state.women,
      mira: { ...bowl.state.women.mira, hunger: 80 },
    },
  });
  assert.match(hungryFilmMorning.women.mira.texts[0].text, /film was an excuse/);
  assert.match(hungryFilmMorning.women.mira.texts[0].text, /The reading is not the meal/);
  assert.doesNotMatch(hungryFilmMorning.women.mira.texts[0].text, /Don’t recap the reading harder/);
  const readingMorning = (stats) => advanceDay({
    ...bowl.state,
    ui: { mode: 'home', queue: [], scene: null, womanId: null },
    women: { ...bowl.state.women, mira: { ...bowl.state.women.mira, ...stats } },
  }).women.mira.texts[0].text;
  const proudReading = readingMorning({ acceptance: 80, trust: 40, hunger: 10, dependency: 0 });
  assert.match(proudReading, /film was an excuse/);
  assert.match(proudReading, /seen the way I told it/);
  assert.doesNotMatch(proudReading, /not the meal/);
  const deniedReadingText = readingMorning({ acceptance: 36, trust: 40, hunger: 10, dependency: 0 });
  assert.match(deniedReadingText, /did not change my size/);
  assert.doesNotMatch(deniedReadingText, /seen the way I told it/);
  const waitedReadingText = readingMorning({ acceptance: 80, trust: 40, hunger: 10, dependency: 80 });
  assert.match(waitedReadingText, /waited to hear you on this/);
  const defiantReadingText = readingMorning({ acceptance: 40, trust: 20, hunger: 10, dependency: 0 });
  assert.match(defiantReadingText, /Don’t manage the reading/);
  assert.doesNotMatch(defiantReadingText, /did not change my size/);
  const hungryFilm = {
    ...afterFilm,
    women: {
      ...afterFilm.women,
      mira: { ...afterFilm.women.mira, hunger: 80 },
    },
  };
  const hungryReading = replyToText({ ...hungryFilm, ui: { mode: 'phone', queue: [], scene: null, womanId: null } }, 'mira', 'visit');
  assert.match(hungryReading.state.women.mira.texts[0].answer, /film was an excuse/);
  assert.match(hungryReading.state.women.mira.texts[0].answer, /The reading is not the meal/);
  assert.doesNotMatch(hungryReading.state.women.mira.texts[0].answer, /Don’t recap the reading harder/);
  const deniedFilm = {
    ...afterFilm,
    women: {
      ...afterFilm.women,
      mira: { ...afterFilm.women.mira, acceptance: 36, trust: 40, hunger: 10, dependency: 0 },
    },
  };
  const deniedReading = replyToText({ ...deniedFilm, ui: { mode: 'phone', queue: [], scene: null, womanId: null } }, 'mira', 'visit');
  assert.match(deniedReading.state.women.mira.texts[0].answer, /did not change my size/);
  const waitedFilm = {
    ...afterFilm,
    women: {
      ...afterFilm.women,
      mira: { ...afterFilm.women.mira, acceptance: 80, trust: 40, hunger: 10, dependency: 80 },
    },
  };
  const waitedReading = replyToText({ ...waitedFilm, ui: { mode: 'phone', queue: [], scene: null, womanId: null } }, 'mira', 'visit');
  assert.match(waitedReading.state.women.mira.texts[0].answer, /waited to hear you on this/);
  assert.match(answered.state.women.mira.texts[0].answer, /Loom membrane/);
  const softened = replyToText({ ...afterFilm, ui: { mode: 'phone', queue: [], scene: null, womanId: null } }, 'mira', 'gentle');
  assert.match(softened.state.women.mira.texts[0].answer, /You stayed/);
  const dayAfter = advanceDay({ ...afterFilm, ui: { mode: 'home', queue: [], scene: null, womanId: null } });
  assert.doesNotMatch(dayAfter.women.mira.texts[0].text, /film was an excuse/);
  const earlyNote = advanceDay({
    ...earlyHome.state,
    ui: { mode: 'home', queue: [], scene: null, womanId: null },
    women: {
      ...earlyHome.state.women,
      mira: { ...earlyHome.state.women.mira, lastDate: { id: 'couch', day: earlyHome.state.day } },
    },
  });
  assert.doesNotMatch(earlyNote.women.mira.texts[0]?.text || '', /film was an excuse/);
  const afterWash = advanceDay({ ...washed.state, ui: { mode: 'home', queue: [], scene: null, womanId: null } });
  assert.match(afterWash.women.mira.texts[0].text, /Waking up still agrees/);
  assert.match(afterWash.women.mira.texts[0].text, /Loom membrane/);
  const fed = replyToText({ ...afterWash, ui: { mode: 'phone', queue: [], scene: null, womanId: null } }, 'mira', 'encourage');
  assert.match(fed.state.women.mira.texts[0].answer, /agrees with breakfast/);
  assert.match(fed.state.women.mira.texts[0].answer, /Loom membrane/);
});

test('the morning after a date names the night', () => {
  const base = newGame();
  base.money = 200;
  const sable = { ...base.women.sable, phase: 'dating', acceptance: 40, trust: 20, hunger: 10 };
  const booth = openDate({ ...base, women: { ...base.women, sable } }, 'sable', 'vip');
  assert.equal(booth.error, undefined);
  const boothOpening = resolveScene(booth.state).prose;
  assert.match(boothOpening, /I want the booth seen/);
  assert.doesNotMatch(boothOpening, /I want the hungry booth seen/);
  const hungryBooth = openDate({
    ...base,
    women: {
      ...base.women,
      sable: { ...sable, hunger: 80 },
    },
  }, 'sable', 'vip');
  assert.equal(hungryBooth.error, undefined);
  const hungryOpening = resolveScene(hungryBooth.state).prose;
  assert.match(hungryOpening, /I’m hungry, and the booth is already in me/);
  assert.doesNotMatch(hungryOpening, /I want the booth seen/);
  assert.doesNotMatch(hungryOpening, /I want the hungry booth seen/);
  const hungryEnd = chooseScene(hungryBooth.state, 0);
  const hungryEnding = resolveScene(hungryEnd.state).prose;
  assert.ok(hungryEnd.state.women.sable.hunger < 75);
  assert.match(hungryEnding, /I’m hungry/);
  assert.match(hungryEnding, /The booth is still in me, and so is the hungry booth/);
  assert.match(hungryEnding, /Bring the plate/);
  assert.doesNotMatch(hungryEnding, /I want the hungry booth seen/);
  const afterMeal = advanceDay({ ...hungryEnd.state, ui: { mode: 'home', queue: [], scene: null, womanId: null } });
  assert.ok(afterMeal.women.sable.hunger < 75);
  assert.equal(reactionTag(afterMeal.women.sable, WOMEN.find((def) => def.id === 'sable')), 'pride');
  assert.match(afterMeal.women.sable.texts[0].text, /I want the booth seen/);
  assert.match(afterMeal.women.sable.texts[0].text, /I want the hungry booth seen/);
  assert.doesNotMatch(afterMeal.women.sable.texts[0].text, /Bring the plate/);
  assert.doesNotMatch(afterMeal.women.sable.texts[0].text, /still in me/);
  const proudReply = replyToText({ ...afterMeal, ui: { mode: 'phone', queue: [], scene: null, womanId: null } }, 'sable', 'visit');
  assert.match(proudReply.state.women.sable.texts[0].answer, /I want the booth seen/);
  assert.match(proudReply.state.women.sable.texts[0].answer, /I want the hungry booth seen/);
  assert.doesNotMatch(proudReply.state.women.sable.texts[0].answer, /still in me/);
  assert.doesNotMatch(proudReply.state.women.sable.texts[0].answer, /Bring the plate/);
  const proudEat = replyToText({ ...afterMeal, ui: { mode: 'phone', queue: [], scene: null, womanId: null } }, 'sable', 'encourage');
  assert.match(proudEat.state.women.sable.texts[0].answer, /I want the hungry booth seen with the plate/);
  assert.doesNotMatch(proudEat.state.women.sable.texts[0].answer, /not the meal/);
  const proudSlow = replyToText({ ...afterMeal, ui: { mode: 'phone', queue: [], scene: null, womanId: null } }, 'sable', 'slow');
  assert.match(proudSlow.state.women.sable.texts[0].answer, /Slow is fine/);
  assert.match(proudSlow.state.women.sable.texts[0].answer, /I still want the booth seen/);
  assert.match(proudSlow.state.women.sable.texts[0].answer, /I still want the hungry booth seen/);
  assert.doesNotMatch(proudSlow.state.women.sable.texts[0].answer, /still in me/);
  assert.doesNotMatch(proudSlow.state.women.sable.texts[0].answer, /Don’t unmake the hungry booth/);
  const hungryTruth = chooseScene(hungryBooth.state, 1);
  const truthEnding = resolveScene(hungryTruth.state).prose;
  assert.ok(hungryTruth.state.women.sable.hunger >= 75);
  assert.equal(hungryTruth.state.women.sable.lastDate.fed, undefined);
  assert.match(truthEnding, /I’m hungry/);
  assert.match(truthEnding, /so is the truth in the booth/);
  assert.match(truthEnding, /Bring the plate/);
  assert.doesNotMatch(truthEnding, /I want the truth in the booth seen/);
  const truthHungryMorning = advanceDay({ ...hungryTruth.state, ui: { mode: 'home', queue: [], scene: null, womanId: null } });
  assert.ok(truthHungryMorning.women.sable.hunger > hungryTruth.state.women.sable.hunger);
  assert.equal(reactionTag(truthHungryMorning.women.sable, WOMEN.find((def) => def.id === 'sable')), 'hunger');
  assert.match(truthHungryMorning.women.sable.texts[0].text, /I’m hungry/);
  assert.match(truthHungryMorning.women.sable.texts[0].text, /so is the truth in the booth/);
  assert.match(truthHungryMorning.women.sable.texts[0].text, /Bring the plate/);
  assert.doesNotMatch(truthHungryMorning.women.sable.texts[0].text, /I want the truth in the booth seen/);
  const truthHungryReply = replyToText({ ...truthHungryMorning, ui: { mode: 'phone', queue: [], scene: null, womanId: null } }, 'sable', 'visit');
  assert.match(truthHungryReply.state.women.sable.texts[0].answer, /The truth in the booth is still in me/);
  assert.match(truthHungryReply.state.women.sable.texts[0].answer, /Bring the plate/);
  assert.doesNotMatch(truthHungryReply.state.women.sable.texts[0].answer, /I want the truth in the booth seen/);
  const truthHungryEat = replyToText({ ...truthHungryMorning, ui: { mode: 'phone', queue: [], scene: null, womanId: null } }, 'sable', 'encourage');
  assert.match(truthHungryEat.state.women.sable.texts[0].answer, /The truth in the booth is not the meal/);
  assert.match(truthHungryEat.state.women.sable.texts[0].answer, /Bring the meal/);
  assert.match(truthHungryEat.state.women.sable.texts[0].answer, /The plate is not optional/);
  assert.doesNotMatch(truthHungryEat.state.women.sable.texts[0].answer, /seen with the plate/);
  const truthHungrySlow = replyToText({ ...truthHungryMorning, ui: { mode: 'phone', queue: [], scene: null, womanId: null } }, 'sable', 'slow');
  assert.match(truthHungrySlow.state.women.sable.texts[0].answer, /The truth in the booth is still in me/);
  assert.match(truthHungrySlow.state.women.sable.texts[0].answer, /Don’t skip the plate/);
  assert.match(truthHungrySlow.state.women.sable.texts[0].answer, /I’m still hungry, and the booth is still in me/);
  assert.doesNotMatch(truthHungrySlow.state.women.sable.texts[0].answer, /I still want the booth seen/);
  const deniedBooth = openDate({
    ...base,
    women: {
      ...base.women,
      sable: { ...sable, acceptance: 18, trust: 40, hunger: 10, dependency: 0 },
    },
  }, 'sable', 'vip');
  const deniedOpening = resolveScene(deniedBooth.state).prose;
  assert.match(deniedOpening, /I didn’t change for it/);
  assert.doesNotMatch(deniedOpening, /already in me/);
  const dependentBooth = openDate({
    ...base,
    women: {
      ...base.women,
      sable: { ...sable, acceptance: 50, trust: 40, hunger: 10, dependency: 80 },
    },
  }, 'sable', 'vip');
  const dependentOpening = resolveScene(dependentBooth.state).prose;
  assert.match(dependentOpening, /I guessed you would come/);
  assert.match(dependentOpening, /The booth was the reason/);
  assert.doesNotMatch(dependentOpening, /I didn’t change for it/);
  const shyBooth = openDate({
    ...base,
    women: {
      ...base.women,
      sable: { ...sable, acceptance: 8, trust: 20, hunger: 10, dependency: 0 },
    },
  }, 'sable', 'vip');
  const shyOpening = resolveScene(shyBooth.state).prose;
  assert.match(shyOpening, /can stay a night/);
  assert.match(shyOpening, /Don’t recap it for the room/);
  assert.doesNotMatch(shyOpening, /I didn’t change for it/);
  const defiantBooth = openDate({
    ...base,
    women: {
      ...base.women,
      sable: { ...sable, acceptance: 25, trust: 10, hunger: 10, dependency: 0 },
    },
  }, 'sable', 'vip');
  const defiantOpening = resolveScene(defiantBooth.state).prose;
  assert.match(defiantOpening, /The booth is the show/);
  assert.match(defiantOpening, /Don’t manage it/);
  assert.doesNotMatch(defiantOpening, /can stay a night/);
  const shyEnd = chooseScene(shyBooth.state, 0);
  const shyEnding = resolveScene(shyEnd.state).prose;
  assert.match(shyEnding, /The booth can stay a night/);
  assert.match(shyEnding, /So can the hungry booth/);
  assert.match(shyEnding, /Don’t recap it for the room/);
  assert.doesNotMatch(shyEnding, /The booth is the show/);
  const defiantEnd = chooseScene(defiantBooth.state, 0);
  const defiantEnding = resolveScene(defiantEnd.state).prose;
  assert.match(defiantEnding, /The booth was the show/);
  assert.match(defiantEnding, /So was the hungry booth/);
  assert.match(defiantEnding, /Don’t manage the morning/);
  assert.doesNotMatch(defiantEnding, /can stay a night/);
  const deniedEnd = chooseScene(deniedBooth.state, 0);
  const deniedEnding = resolveScene(deniedEnd.state).prose;
  assert.match(deniedEnding, /The booth was a night/);
  assert.match(deniedEnding, /The hungry booth was what we did/);
  assert.match(deniedEnding, /I didn’t change for a text/);
  assert.doesNotMatch(deniedEnding, /I guessed the hour and waited/);
  const dependentEnd = chooseScene(dependentBooth.state, 0);
  const dependentEnding = resolveScene(dependentEnd.state).prose;
  assert.match(dependentEnding, /I guessed the hour and waited/);
  assert.match(dependentEnding, /The booth was the night/);
  assert.match(dependentEnding, /The hungry booth was the part/);
  assert.doesNotMatch(dependentEnding, /I didn’t change for a text/);
  const ended = chooseScene(booth.state, 0);
  assert.equal(ended.state.women.sable.lastDate.id, 'vip');
  assert.match(resolveScene(ended.state).prose, /I want the hungry booth seen/);
  const morning = advanceDay({ ...ended.state, ui: { mode: 'home', queue: [], scene: null, womanId: null } });
  const text = morning.women.sable.texts[0].text;
  assert.match(text, /I want the booth seen/);
  assert.match(text, /I want the hungry booth seen/);
  assert.doesNotMatch(text, /booth was a night, not an interview/);
  const truth = chooseScene(booth.state, 1);
  const truthMorning = advanceDay({ ...truth.state, ui: { mode: 'home', queue: [], scene: null, womanId: null } });
  assert.match(truthMorning.women.sable.texts[0].text, /I want the truth in the booth seen/);
  assert.doesNotMatch(truthMorning.women.sable.texts[0].text, /I want the hungry booth seen/);
  const hungrySable = {
    ...ended.state,
    women: { ...ended.state.women, sable: { ...ended.state.women.sable, hunger: 80 } },
  };
  const hungryMorning = advanceDay({ ...hungrySable, ui: { mode: 'home', queue: [], scene: null, womanId: null } });
  assert.match(hungryMorning.women.sable.texts[0].text, /I’m hungry/);
  assert.match(hungryMorning.women.sable.texts[0].text, /so is the hungry booth/);
  assert.doesNotMatch(hungryMorning.women.sable.texts[0].text, /Come look/);
  const hungryReply = replyToText({ ...hungryMorning, ui: { mode: 'phone', queue: [], scene: null, womanId: null } }, 'sable', 'visit');
  assert.match(hungryReply.state.women.sable.texts[0].answer, /still in me/);
  assert.match(hungryReply.state.women.sable.texts[0].answer, /Bring the plate/);
  assert.doesNotMatch(hungryReply.state.women.sable.texts[0].answer, /I want the booth seen/);
  assert.doesNotMatch(hungryReply.state.women.sable.texts[0].answer, /Last night was the booth/);
  const hungryEat = replyToText({ ...hungryMorning, ui: { mode: 'phone', queue: [], scene: null, womanId: null } }, 'sable', 'encourage');
  assert.match(hungryEat.state.women.sable.texts[0].answer, /not the meal/);
  assert.doesNotMatch(hungryEat.state.women.sable.texts[0].answer, /seen with the plate/);
  const deniedSable = {
    ...ended.state,
    women: {
      ...ended.state.women,
      sable: { ...ended.state.women.sable, acceptance: 18, trust: 40, hunger: 10, dependency: 0 },
    },
  };
  const deniedMorning = advanceDay({ ...deniedSable, ui: { mode: 'home', queue: [], scene: null, womanId: null } });
  assert.match(deniedMorning.women.sable.texts[0].text, /The hungry booth was what we did/);
  assert.match(deniedMorning.women.sable.texts[0].text, /didn’t change for a text/);
  const deniedReply = replyToText({ ...deniedMorning, ui: { mode: 'phone', queue: [], scene: null, womanId: null } }, 'sable', 'visit');
  assert.match(deniedReply.state.women.sable.texts[0].answer, /didn’t change for the text/);
  assert.doesNotMatch(deniedReply.state.women.sable.texts[0].answer, /I want the booth seen/);
  const dependentSable = {
    ...ended.state,
    women: {
      ...ended.state.women,
      sable: { ...ended.state.women.sable, acceptance: 50, trust: 40, hunger: 10, dependency: 80 },
    },
  };
  const dependentMorning = advanceDay({ ...dependentSable, ui: { mode: 'home', queue: [], scene: null, womanId: null } });
  assert.match(dependentMorning.women.sable.texts[0].text, /I guessed the hour and waited/);
  assert.match(dependentMorning.women.sable.texts[0].text, /The hungry booth was the part/);
  const dependentReply = replyToText({ ...dependentMorning, ui: { mode: 'phone', queue: [], scene: null, womanId: null } }, 'sable', 'visit');
  assert.match(dependentReply.state.women.sable.texts[0].answer, /I waited/);
  assert.match(dependentReply.state.women.sable.texts[0].answer, /The hungry booth was the part/);
  assert.doesNotMatch(dependentReply.state.women.sable.texts[0].answer, /I want the booth seen/);
  assert.match(text, /Black dress, gold at the throat|Satin that is losing|Reinforced black/);
  const replied = replyToText({ ...morning, ui: { mode: 'phone', queue: [], scene: null, womanId: null } }, 'sable', 'visit');
  assert.match(replied.state.women.sable.texts[0].answer, /I want the booth seen/);
  assert.match(replied.state.women.sable.texts[0].answer, /I want the hungry booth seen/);
  assert.doesNotMatch(replied.state.women.sable.texts[0].answer, /Last night was the booth/);
  assert.doesNotMatch(replied.state.women.sable.texts[0].answer, /Come hungry again/);
  const fedBooth = replyToText({ ...morning, ui: { mode: 'phone', queue: [], scene: null, womanId: null } }, 'sable', 'encourage');
  assert.match(fedBooth.state.women.sable.texts[0].answer, /I want the hungry booth seen with the plate/);
  assert.doesNotMatch(fedBooth.state.women.sable.texts[0].answer, /already happened/);
  const slowed = replyToText({ ...morning, ui: { mode: 'phone', queue: [], scene: null, womanId: null } }, 'sable', 'slow');
  assert.match(slowed.state.women.sable.texts[0].answer, /I still want the hungry booth seen/);
  assert.doesNotMatch(slowed.state.women.sable.texts[0].answer, /Don’t unmake the hungry booth/);
  const shyMorning = {
    ...morning,
    women: {
      ...morning.women,
      sable: { ...morning.women.sable, acceptance: 8, trust: 20, hunger: 20 },
    },
  };
  assert.equal(reactionTag(shyMorning.women.sable, WOMEN.find((def) => def.id === 'sable')), 'embarrassed');
  const shyReply = replyToText({ ...shyMorning, ui: { mode: 'phone', queue: [], scene: null, womanId: null } }, 'sable', 'gentle');
  assert.match(shyReply.state.women.sable.texts[0].answer, /The hungry booth can stay a night/);
  assert.doesNotMatch(shyReply.state.women.sable.texts[0].answer, /already happened/);
  assert.doesNotMatch(shyReply.state.women.sable.texts[0].answer, /Come hungry again/);
  const truthReply = replyToText({ ...truthMorning, ui: { mode: 'phone', queue: [], scene: null, womanId: null } }, 'sable', 'visit');
  assert.match(truthReply.state.women.sable.texts[0].answer, /I want the truth in the booth seen/);
  assert.doesNotMatch(truthReply.state.women.sable.texts[0].answer, /truth can stay in the booth/);
  assert.doesNotMatch(truthReply.state.women.sable.texts[0].answer, /Come hungry again/);
  const rosa = { ...base.women.rosa, phase: 'dating', acceptance: 40, trust: 20, hunger: 10 };
  const market = openDate({ ...base, women: { ...base.women, rosa } }, 'rosa', 'market');
  assert.equal(market.error, undefined);
  const shopped = chooseScene(market.state, 0);
  assert.equal(shopped.state.women.rosa.lastDate.fed, true);
  assert.ok(shopped.state.women.rosa.hunger < 10);
  const rosaMorning = advanceDay({ ...shopped.state, ui: { mode: 'home', queue: [], scene: null, womanId: null } });
  assert.match(rosaMorning.women.rosa.texts[0].text, /I want the rich thing you carried seen/);
  const hungryRosa = { ...base.women.rosa, phase: 'dating', acceptance: 40, trust: 20, hunger: 80, dependency: 0 };
  const hungryMarket = openDate({ ...base, women: { ...base.women, rosa: hungryRosa } }, 'rosa', 'market');
  assert.equal(hungryMarket.error, undefined);
  const rich = chooseScene(hungryMarket.state, 0);
  assert.equal(rich.state.women.rosa.lastDate.fed, true);
  assert.ok(rich.state.women.rosa.hunger < 75);
  const richEnding = resolveScene(rich.state).prose;
  assert.match(richEnding, /I’m starving/);
  assert.match(richEnding, /so is the rich thing you carried/);
  assert.match(richEnding, /Come fix that/);
  const afterRich = advanceDay({ ...rich.state, ui: { mode: 'home', queue: [], scene: null, womanId: null } });
  assert.equal(afterRich.women.rosa.hunger, rich.state.women.rosa.hunger);
  assert.equal(reactionTag(afterRich.women.rosa, WOMEN.find((def) => def.id === 'rosa')), 'pride');
  assert.match(afterRich.women.rosa.texts[0].text, /I want the market seen/);
  assert.match(afterRich.women.rosa.texts[0].text, /I want the rich thing you carried seen/);
  assert.doesNotMatch(afterRich.women.rosa.texts[0].text, /Come fix that/);
  const richReply = replyToText({ ...afterRich, ui: { mode: 'phone', queue: [], scene: null, womanId: null } }, 'rosa', 'visit');
  assert.match(richReply.state.women.rosa.texts[0].answer, /I want the market seen/);
  assert.match(richReply.state.women.rosa.texts[0].answer, /I want the rich thing you carried seen/);
  assert.doesNotMatch(richReply.state.women.rosa.texts[0].answer, /Come fix that/);
  const richEat = replyToText({ ...afterRich, ui: { mode: 'phone', queue: [], scene: null, womanId: null } }, 'rosa', 'encourage');
  assert.match(richEat.state.women.rosa.texts[0].answer, /I want the market seen/);
  assert.match(richEat.state.women.rosa.texts[0].answer, /I want the rich thing you carried seen with the next plate/);
  assert.match(richEat.state.women.rosa.texts[0].answer, /Sit down and mean the plate/);
  assert.doesNotMatch(richEat.state.women.rosa.texts[0].answer, /is not the meal/);
  const richSlow = replyToText({ ...afterRich, ui: { mode: 'phone', queue: [], scene: null, womanId: null } }, 'rosa', 'slow');
  assert.match(richSlow.state.women.rosa.texts[0].answer, /I still want the market seen/);
  assert.match(richSlow.state.women.rosa.texts[0].answer, /I still want the rich thing you carried seen/);
  assert.doesNotMatch(richSlow.state.women.rosa.texts[0].answer, /still starving/);
  const citrus = chooseScene(hungryMarket.state, 1);
  assert.equal(citrus.state.women.rosa.lastDate.fed, undefined);
  assert.ok(citrus.state.women.rosa.hunger >= 75);
  const citrusEnding = resolveScene(citrus.state).prose;
  assert.match(citrusEnding, /I’m starving/);
  assert.match(citrusEnding, /so is the citrus kiss/);
  assert.match(citrusEnding, /Come fix that/);
  assert.doesNotMatch(citrusEnding, /I want the citrus kiss seen/);
  const afterCitrus = advanceDay({ ...citrus.state, ui: { mode: 'home', queue: [], scene: null, womanId: null } });
  assert.ok(afterCitrus.women.rosa.hunger > citrus.state.women.rosa.hunger);
  assert.equal(reactionTag(afterCitrus.women.rosa, WOMEN.find((def) => def.id === 'rosa')), 'hunger');
  assert.match(afterCitrus.women.rosa.texts[0].text, /I’m starving/);
  assert.match(afterCitrus.women.rosa.texts[0].text, /so is the citrus kiss/);
  assert.match(afterCitrus.women.rosa.texts[0].text, /Come fix that/);
  assert.doesNotMatch(afterCitrus.women.rosa.texts[0].text, /I want the citrus kiss seen/);
  const citrusReply = replyToText({ ...afterCitrus, ui: { mode: 'phone', queue: [], scene: null, womanId: null } }, 'rosa', 'visit');
  assert.match(citrusReply.state.women.rosa.texts[0].answer, /The citrus kiss is still in me/);
  assert.match(citrusReply.state.women.rosa.texts[0].answer, /Bring an appetite/);
  assert.match(citrusReply.state.women.rosa.texts[0].answer, /The market is still in me/);
  assert.doesNotMatch(citrusReply.state.women.rosa.texts[0].answer, /I want the citrus kiss seen/);
  const citrusEat = replyToText({ ...afterCitrus, ui: { mode: 'phone', queue: [], scene: null, womanId: null } }, 'rosa', 'encourage');
  assert.match(citrusEat.state.women.rosa.texts[0].answer, /The citrus kiss is not the meal/);
  assert.match(citrusEat.state.women.rosa.texts[0].answer, /Come fix that/);
  assert.match(citrusEat.state.women.rosa.texts[0].answer, /The market is still in me/);
  assert.doesNotMatch(citrusEat.state.women.rosa.texts[0].answer, /seen with the next plate/);
  const citrusSlow = replyToText({ ...afterCitrus, ui: { mode: 'phone', queue: [], scene: null, womanId: null } }, 'rosa', 'slow');
  assert.match(citrusSlow.state.women.rosa.texts[0].answer, /I’m still starving, and the citrus kiss is still in me/);
  assert.match(citrusSlow.state.women.rosa.texts[0].answer, /I’m still starving, and the market is still in me/);
  assert.doesNotMatch(citrusSlow.state.women.rosa.texts[0].answer, /I still want the market seen/);
  const hungryLiora = { ...base.women.liora, phase: 'dating', acceptance: 50, trust: 40, hunger: 80, dependency: 0 };
  const overnight = openDate({ ...base, women: { ...base.women, liora: hungryLiora } }, 'liora', 'overnight-obs');
  assert.equal(overnight.error, undefined);
  const breakfast = chooseScene(overnight.state, 0);
  assert.equal(breakfast.state.women.liora.lastDate.fed, true);
  assert.ok(breakfast.state.women.liora.hunger < 75);
  const breakfastEnding = resolveScene(breakfast.state).prose;
  assert.match(breakfastEnding, /I’m hungry/);
  assert.match(breakfastEnding, /so is the reckless breakfast/);
  assert.match(breakfastEnding, /Food is the agenda/);
  const afterBreakfast = advanceDay({ ...breakfast.state, ui: { mode: 'home', queue: [], scene: null, womanId: null } });
  assert.equal(afterBreakfast.women.liora.hunger, breakfast.state.women.liora.hunger);
  assert.equal(reactionTag(afterBreakfast.women.liora, WOMEN.find((def) => def.id === 'liora')), 'denial');
  assert.match(afterBreakfast.women.liora.texts[0].text, /The quiet lab was a night/);
  assert.match(afterBreakfast.women.liora.texts[0].text, /The reckless breakfast was what we did/);
  assert.match(afterBreakfast.women.liora.texts[0].text, /I am unchanged/);
  assert.doesNotMatch(afterBreakfast.women.liora.texts[0].text, /Food is the agenda/);
  const breakfastReply = replyToText({ ...afterBreakfast, ui: { mode: 'phone', queue: [], scene: null, womanId: null } }, 'liora', 'visit');
  assert.match(breakfastReply.state.women.liora.texts[0].answer, /The quiet lab was a night/);
  assert.match(breakfastReply.state.women.liora.texts[0].answer, /The reckless breakfast was what we did/);
  assert.match(breakfastReply.state.women.liora.texts[0].answer, /I am unchanged/);
  assert.doesNotMatch(breakfastReply.state.women.liora.texts[0].answer, /Food is the agenda/);
  const breakfastGentle = replyToText({ ...afterBreakfast, ui: { mode: 'phone', queue: [], scene: null, womanId: null } }, 'liora', 'gentle');
  assert.match(breakfastGentle.state.women.liora.texts[0].answer, /The quiet lab was a night/);
  assert.match(breakfastGentle.state.women.liora.texts[0].answer, /The reckless breakfast was what we did/);
  assert.match(breakfastGentle.state.women.liora.texts[0].answer, /I am unchanged/);
  assert.doesNotMatch(breakfastGentle.state.women.liora.texts[0].answer, /Bring the meal/);
  const breakfastSlow = replyToText({ ...afterBreakfast, ui: { mode: 'phone', queue: [], scene: null, womanId: null } }, 'liora', 'slow');
  assert.match(breakfastSlow.state.women.liora.texts[0].answer, /Slow is acceptable/);
  assert.match(breakfastSlow.state.women.liora.texts[0].answer, /The quiet lab was a night/);
  assert.match(breakfastSlow.state.women.liora.texts[0].answer, /The reckless breakfast was what we did/);
  assert.match(breakfastSlow.state.women.liora.texts[0].answer, /I am unchanged/);
  assert.doesNotMatch(breakfastSlow.state.women.liora.texts[0].answer, /Do not skip the plate/);
  const quietNight = chooseScene(overnight.state, 1);
  assert.equal(quietNight.state.women.liora.lastDate.fed, undefined);
  assert.ok(quietNight.state.women.liora.hunger >= 75);
  const quietEnding = resolveScene(quietNight.state).prose;
  assert.match(quietEnding, /I’m hungry/);
  assert.match(quietEnding, /so is the quiet night/);
  assert.match(quietEnding, /Food is the agenda/);
  assert.doesNotMatch(quietEnding, /I am unchanged/);
  const afterQuietNight = advanceDay({ ...quietNight.state, ui: { mode: 'home', queue: [], scene: null, womanId: null } });
  assert.ok(afterQuietNight.women.liora.hunger > quietNight.state.women.liora.hunger);
  assert.equal(reactionTag(afterQuietNight.women.liora, WOMEN.find((def) => def.id === 'liora')), 'hunger');
  assert.match(afterQuietNight.women.liora.texts[0].text, /I’m hungry/);
  assert.match(afterQuietNight.women.liora.texts[0].text, /so is the quiet night/);
  assert.match(afterQuietNight.women.liora.texts[0].text, /Food is the agenda/);
  assert.doesNotMatch(afterQuietNight.women.liora.texts[0].text, /I am unchanged/);
  const quietReply = replyToText({ ...afterQuietNight, ui: { mode: 'phone', queue: [], scene: null, womanId: null } }, 'liora', 'visit');
  assert.match(quietReply.state.women.liora.texts[0].answer, /the quiet night is still with me/);
  assert.match(quietReply.state.women.liora.texts[0].answer, /Hunger is the agenda/);
  assert.match(quietReply.state.women.liora.texts[0].answer, /the quiet lab is still with me/);
  assert.doesNotMatch(quietReply.state.women.liora.texts[0].answer, /I am unchanged/);
  const quietEat = replyToText({ ...afterQuietNight, ui: { mode: 'phone', queue: [], scene: null, womanId: null } }, 'liora', 'encourage');
  assert.match(quietEat.state.women.liora.texts[0].answer, /The quiet night is not a result/);
  assert.match(quietEat.state.women.liora.texts[0].answer, /Bring the meal/);
  assert.match(quietEat.state.women.liora.texts[0].answer, /The quiet lab is still with me/);
  assert.doesNotMatch(quietEat.state.women.liora.texts[0].answer, /I am unchanged/);
  const quietSlow = replyToText({ ...afterQuietNight, ui: { mode: 'phone', queue: [], scene: null, womanId: null } }, 'liora', 'slow');
  assert.match(quietSlow.state.women.liora.texts[0].answer, /The quiet night is still with me/);
  assert.match(quietSlow.state.women.liora.texts[0].answer, /The quiet lab is still with me/);
  assert.match(quietSlow.state.women.liora.texts[0].answer, /Do not skip the plate/);
  assert.doesNotMatch(quietSlow.state.women.liora.texts[0].answer, /I am unchanged/);
  const mira = { ...base.women.mira, phase: 'dating', acceptance: 20, trust: 20, hunger: 10, flags: [] };
  const library = openDate({ ...base, women: { ...base.women, mira } }, 'mira', 'library');
  assert.equal(library.error, undefined);
  const read = chooseScene(library.state, 0);
  const stacks = advanceDay({ ...read.state, ui: { mode: 'home', queue: [], scene: null, womanId: null } });
  assert.match(stacks.women.mira.texts[0].text, /The carrel can stay what it was/);
  assert.match(stacks.women.mira.texts[0].text, /So can the chapter/);
  assert.doesNotMatch(stacks.women.mira.texts[0].text, /annex/);
  const hungryMira = { ...base.women.mira, phase: 'dating', acceptance: 20, trust: 20, hunger: 80, dependency: 0, flags: [] };
  const bakery = openDate({ ...base, women: { ...base.women, mira: hungryMira } }, 'mira', 'bakery');
  assert.equal(bakery.error, undefined);
  const stolen = chooseScene(bakery.state, 1);
  assert.equal(stolen.state.women.mira.lastDate.fed, true);
  assert.ok(stolen.state.women.mira.hunger < 75);
  const stolenEnding = resolveScene(stolen.state).prose;
  assert.match(stolenEnding, /I’m hungry/);
  assert.match(stolenEnding, /so is the walk by the river/);
  assert.match(stolenEnding, /Food first/);
  const afterWalk = advanceDay({ ...stolen.state, ui: { mode: 'home', queue: [], scene: null, womanId: null } });
  assert.equal(afterWalk.women.mira.hunger, stolen.state.women.mira.hunger);
  assert.equal(reactionTag(afterWalk.women.mira, WOMEN.find((def) => def.id === 'mira')), 'embarrassed');
  assert.match(afterWalk.women.mira.texts[0].text, /The proofing room can stay what it was/);
  assert.match(afterWalk.women.mira.texts[0].text, /So can the walk by the river/);
  assert.doesNotMatch(afterWalk.women.mira.texts[0].text, /Food first/);
  const racks = chooseScene(bakery.state, 0);
  assert.equal(racks.state.women.mira.lastDate.fed, true);
  assert.ok(racks.state.women.mira.hunger < stolen.state.women.mira.hunger);
  const racksEnding = resolveScene(racks.state).prose;
  assert.match(racksEnding, /I’m hungry/);
  assert.match(racksEnding, /so is the racks/);
  assert.match(racksEnding, /Food first/);
  const afterRacks = advanceDay({ ...racks.state, ui: { mode: 'home', queue: [], scene: null, womanId: null } });
  assert.equal(afterRacks.women.mira.hunger, racks.state.women.mira.hunger);
  assert.equal(reactionTag(afterRacks.women.mira, WOMEN.find((def) => def.id === 'mira')), 'embarrassed');
  assert.match(afterRacks.women.mira.texts[0].text, /The proofing room can stay what it was/);
  assert.match(afterRacks.women.mira.texts[0].text, /So can the racks/);
  assert.doesNotMatch(afterRacks.women.mira.texts[0].text, /Food first/);
  const racksReply = replyToText({ ...afterRacks, ui: { mode: 'phone', queue: [], scene: null, womanId: null } }, 'mira', 'visit');
  assert.match(racksReply.state.women.mira.texts[0].answer, /Last night was the proofing room/);
  assert.match(racksReply.state.women.mira.texts[0].answer, /We stayed for the racks/);
  assert.doesNotMatch(racksReply.state.women.mira.texts[0].answer, /Food first/);
  const racksGentle = replyToText({ ...afterRacks, ui: { mode: 'phone', queue: [], scene: null, womanId: null } }, 'mira', 'gentle');
  assert.match(racksGentle.state.women.mira.texts[0].answer, /the proofing room can stay a night/);
  assert.match(racksGentle.state.women.mira.texts[0].answer, /The racks can stay a night/);
  assert.doesNotMatch(racksGentle.state.women.mira.texts[0].answer, /Bring the meal/);
  const racksSlow = replyToText({ ...afterRacks, ui: { mode: 'phone', queue: [], scene: null, womanId: null } }, 'mira', 'slow');
  assert.match(racksSlow.state.women.mira.texts[0].answer, /Don’t unmake the proofing room/);
  assert.match(racksSlow.state.women.mira.texts[0].answer, /Don’t unmake the racks/);
  assert.doesNotMatch(racksSlow.state.women.mira.texts[0].answer, /Don’t skip the plate/);
  const shelf = openDate({ ...base, women: { ...base.women, mira: hungryMira } }, 'mira', 'shelf');
  assert.equal(shelf.error, undefined);
  const closed = chooseScene(shelf.state, 1);
  assert.equal(closed.state.women.mira.lastDate.fed, true);
  assert.ok(closed.state.women.mira.hunger < 75);
  const closeEnding = resolveScene(closed.state).prose;
  assert.match(closeEnding, /I’m hungry/);
  assert.match(closeEnding, /so is the closing/);
  assert.match(closeEnding, /Food first/);
  const afterClose = advanceDay({ ...closed.state, ui: { mode: 'home', queue: [], scene: null, womanId: null } });
  assert.equal(afterClose.women.mira.hunger, closed.state.women.mira.hunger);
  assert.equal(reactionTag(afterClose.women.mira, WOMEN.find((def) => def.id === 'mira')), 'embarrassed');
  assert.match(afterClose.women.mira.texts[0].text, /The café can stay what it was/);
  assert.match(afterClose.women.mira.texts[0].text, /So can the closing/);
  assert.doesNotMatch(afterClose.women.mira.texts[0].text, /Food first/);
  const kissed = chooseScene(shelf.state, 2);
  assert.equal(kissed.state.women.mira.lastDate.fed, undefined);
  assert.ok(kissed.state.women.mira.hunger >= 75);
  const kissEnding = resolveScene(kissed.state).prose;
  assert.match(kissEnding, /I’m hungry/);
  assert.match(kissEnding, /so is the kiss before the tray/);
  assert.match(kissEnding, /Food first/);
  assert.doesNotMatch(kissEnding, /can stay what it was/);
  const afterKiss = advanceDay({ ...kissed.state, ui: { mode: 'home', queue: [], scene: null, womanId: null } });
  assert.ok(afterKiss.women.mira.hunger > kissed.state.women.mira.hunger);
  assert.equal(reactionTag(afterKiss.women.mira, WOMEN.find((def) => def.id === 'mira')), 'hunger');
  assert.match(afterKiss.women.mira.texts[0].text, /I’m hungry/);
  assert.match(afterKiss.women.mira.texts[0].text, /so is the kiss before the tray/);
  assert.match(afterKiss.women.mira.texts[0].text, /Food first/);
  assert.doesNotMatch(afterKiss.women.mira.texts[0].text, /can stay what it was/);
  const kissReply = replyToText({ ...afterKiss, ui: { mode: 'phone', queue: [], scene: null, womanId: null } }, 'mira', 'visit');
  assert.match(kissReply.state.women.mira.texts[0].answer, /The kiss before the tray is still with me/);
  assert.match(kissReply.state.women.mira.texts[0].answer, /Bring the plate/);
  assert.match(kissReply.state.women.mira.texts[0].answer, /the café is still with me/);
  assert.match(kissReply.state.women.mira.texts[0].answer, /Food first/);
  assert.doesNotMatch(kissReply.state.women.mira.texts[0].answer, /can stay what it was/);
  const kissEat = replyToText({ ...afterKiss, ui: { mode: 'phone', queue: [], scene: null, womanId: null } }, 'mira', 'encourage');
  assert.match(kissEat.state.women.mira.texts[0].answer, /The kiss before the tray is not the meal/);
  assert.match(kissEat.state.women.mira.texts[0].answer, /Bring the meal/);
  assert.match(kissEat.state.women.mira.texts[0].answer, /The café is still with me/);
  assert.match(kissEat.state.women.mira.texts[0].answer, /The plate is not optional/);
  assert.doesNotMatch(kissEat.state.women.mira.texts[0].answer, /can stay what it was/);
  const kissSlow = replyToText({ ...afterKiss, ui: { mode: 'phone', queue: [], scene: null, womanId: null } }, 'mira', 'slow');
  assert.match(kissSlow.state.women.mira.texts[0].answer, /The kiss before the tray is still with me/);
  assert.match(kissSlow.state.women.mira.texts[0].answer, /Don’t skip the plate/);
  assert.match(kissSlow.state.women.mira.texts[0].answer, /I’m still hungry, and the café is still with me/);
  assert.doesNotMatch(kissSlow.state.women.mira.texts[0].answer, /can stay what it was/);
  const june = { ...base.women.june, phase: 'dating', acceptance: 20, trust: 20, hunger: 10 };
  const ridge = openDate({ ...base, women: { ...base.women, june } }, 'june', 'ridge');
  assert.equal(ridge.error, undefined);
  const climbed = chooseScene(ridge.state, 0);
  assert.equal(climbed.state.women.june.lastDate.fed, true);
  assert.ok(climbed.state.women.june.hunger < 10);
  const juneMorning = advanceDay({ ...climbed.state, ui: { mode: 'home', queue: [], scene: null, womanId: null } });
  assert.equal(reactionTag(juneMorning.women.june, WOMEN.find((def) => def.id === 'june')), 'defiance');
  assert.match(juneMorning.women.june.texts[0].text, /The ridge was mine/);
  assert.match(juneMorning.women.june.texts[0].text, /So was the food at the top/);
  assert.doesNotMatch(juneMorning.women.june.texts[0].text, /The ridge was the date/);
  assert.ok(juneMorning.women.june.hunger < 10);
  const hungryJune = { ...base.women.june, phase: 'dating', acceptance: 20, trust: 20, hunger: 80 };
  const hungryRidge = openDate({ ...base, women: { ...base.women, june: hungryJune } }, 'june', 'ridge');
  const fedTop = chooseScene(hungryRidge.state, 0);
  assert.ok(fedTop.state.women.june.hunger < 75);
  assert.equal(fedTop.state.women.june.lastDate.fed, true);
  const fedTopEnding = resolveScene(fedTop.state).prose;
  assert.match(fedTopEnding, /I’m hungry/);
  assert.match(fedTopEnding, /so is the food at the top/);
  assert.match(fedTopEnding, /Food\. Not a speech/);
  const afterRidge = advanceDay({ ...fedTop.state, ui: { mode: 'home', queue: [], scene: null, womanId: null } });
  assert.ok(afterRidge.women.june.hunger < 75);
  assert.equal(afterRidge.women.june.hunger, fedTop.state.women.june.hunger);
  assert.equal(reactionTag(afterRidge.women.june, WOMEN.find((def) => def.id === 'june')), 'defiance');
  assert.match(afterRidge.women.june.texts[0].text, /The ridge was mine/);
  assert.match(afterRidge.women.june.texts[0].text, /So was the food at the top/);
  assert.doesNotMatch(afterRidge.women.june.texts[0].text, /Food\. Not a speech/);
  const fedReply = replyToText({ ...afterRidge, ui: { mode: 'phone', queue: [], scene: null, womanId: null } }, 'june', 'visit');
  assert.match(fedReply.state.women.june.texts[0].answer, /The ridge was mine/);
  assert.match(fedReply.state.women.june.texts[0].answer, /Come for the food at the top/);
  assert.match(fedReply.state.women.june.texts[0].answer, /Don’t manage the invitation/);
  assert.doesNotMatch(fedReply.state.women.june.texts[0].answer, /still in me/);
  const fedGentle = replyToText({ ...afterRidge, ui: { mode: 'phone', queue: [], scene: null, womanId: null } }, 'june', 'gentle');
  assert.match(fedGentle.state.women.june.texts[0].answer, /Don’t manage the night/);
  assert.match(fedGentle.state.women.june.texts[0].answer, /The food at the top was mine/);
  assert.match(fedGentle.state.women.june.texts[0].answer, /Leave the recap/);
  assert.doesNotMatch(fedGentle.state.women.june.texts[0].answer, /Food\. Not a speech/);
  const fedSlow = replyToText({ ...afterRidge, ui: { mode: 'phone', queue: [], scene: null, womanId: null } }, 'june', 'slow');
  assert.match(fedSlow.state.women.june.texts[0].answer, /The ridge was mine/);
  assert.match(fedSlow.state.women.june.texts[0].answer, /The food at the top was mine/);
  assert.match(fedSlow.state.women.june.texts[0].answer, /Don’t manage the pace/);
  assert.doesNotMatch(fedSlow.state.women.june.texts[0].answer, /Don’t undo the ridge/);
  const porchJune = { ...base.women.june, phase: 'dating', stage: 6, acceptance: 20, trust: 20, hunger: 80, dependency: 0 };
  const porch = openDate({ ...base, women: { ...base.women, june: porchJune } }, 'june', 'porch');
  assert.equal(porch.error, undefined);
  assert.equal(porch.state.ui.queue[0].type, 'stuck');
  assert.equal(porch.state.ui.queue[0].siteId, 'turnstile');
  const helped = resolveQueueChoice(porch.state, 0);
  const atPorch = advanceQueue(helped.state);
  assert.equal(atPorch.ui.queue[0].type, 'date');
  const snacked = resolveQueueChoice(atPorch, 0);
  assert.equal(snacked.state.women.june.lastDate.fed, true);
  assert.ok(snacked.state.women.june.hunger < 75);
  const snackEnding = presentQueue(snacked.state).prose;
  assert.match(snackEnding, /I’m hungry/);
  assert.match(snackEnding, /so is the heavy snack/);
  assert.match(snackEnding, /Food\. Not a speech/);
  const afterSnack = advanceDay({ ...snacked.state, ui: { mode: 'home', queue: [], scene: null, womanId: null } });
  assert.equal(afterSnack.women.june.hunger, snacked.state.women.june.hunger);
  assert.equal(reactionTag(afterSnack.women.june, WOMEN.find((def) => def.id === 'june')), 'defiance');
  assert.match(afterSnack.women.june.texts[0].text, /The porch was mine/);
  assert.match(afterSnack.women.june.texts[0].text, /So was the heavy snack/);
  assert.doesNotMatch(afterSnack.women.june.texts[0].text, /Food\. Not a speech/);
  const quietPorch = resolveQueueChoice(atPorch, 1);
  assert.equal(quietPorch.state.women.june.lastDate.fed, undefined);
  const afterQuiet = advanceDay({ ...quietPorch.state, ui: { mode: 'home', queue: [], scene: null, womanId: null } });
  assert.ok(afterQuiet.women.june.hunger > quietPorch.state.women.june.hunger);
  assert.equal(reactionTag(afterQuiet.women.june, WOMEN.find((def) => def.id === 'june')), 'hunger');
  assert.match(afterQuiet.women.june.texts[0].text, /so is the quiet/);
  const cared = { ...base.women.june, phase: 'dating', stage: 10, acceptance: 20, trust: 20, hunger: 80, dependency: 0 };
  const transfer = openDate({ ...base, women: { ...base.women, june: cared } }, 'june', 'transfer');
  assert.equal(transfer.error, undefined);
  const fedDay = chooseScene(transfer.state, 0);
  assert.equal(fedDay.state.women.june.lastDate.fed, true);
  assert.ok(fedDay.state.women.june.hunger < 75);
  const afterCare = advanceDay({ ...fedDay.state, ui: { mode: 'home', queue: [], scene: null, womanId: null } });
  assert.equal(afterCare.women.june.hunger, fedDay.state.women.june.hunger + 4);
  assert.ok(afterCare.women.june.hunger < 75);
  const shopJune = { ...base.women.june, phase: 'dating', acceptance: 20, trust: 20, hunger: 80, dependency: 0 };
  const supply = openDate({ ...base, women: { ...base.women, june: shopJune } }, 'june', 'supply');
  assert.equal(supply.error, undefined);
  const treated = chooseScene(supply.state, 1);
  assert.equal(treated.state.women.june.lastDate.fed, true);
  assert.ok(treated.state.women.june.hunger < 75);
  const treatEnding = resolveScene(treated.state).prose;
  assert.match(treatEnding, /I’m hungry/);
  assert.match(treatEnding, /so is the treats and the lecture/);
  assert.match(treatEnding, /Food\. Not a speech/);
  const afterTreats = advanceDay({ ...treated.state, ui: { mode: 'home', queue: [], scene: null, womanId: null } });
  assert.equal(afterTreats.women.june.hunger, treated.state.women.june.hunger);
  assert.equal(reactionTag(afterTreats.women.june, WOMEN.find((def) => def.id === 'june')), 'defiance');
  assert.match(afterTreats.women.june.texts[0].text, /The run was mine/);
  assert.match(afterTreats.women.june.texts[0].text, /So was the treats and the lecture/);
  assert.doesNotMatch(afterTreats.women.june.texts[0].text, /Food\. Not a speech/);
  const treatReply = replyToText({ ...afterTreats, ui: { mode: 'phone', queue: [], scene: null, womanId: null } }, 'june', 'visit');
  assert.match(treatReply.state.women.june.texts[0].answer, /The run was mine/);
  assert.match(treatReply.state.women.june.texts[0].answer, /Come for the treats and the lecture/);
  assert.match(treatReply.state.women.june.texts[0].answer, /Don’t manage the invitation/);
  assert.doesNotMatch(treatReply.state.women.june.texts[0].answer, /still in me/);
  const treatGentle = replyToText({ ...afterTreats, ui: { mode: 'phone', queue: [], scene: null, womanId: null } }, 'june', 'gentle');
  assert.match(treatGentle.state.women.june.texts[0].answer, /Don’t manage the night/);
  assert.match(treatGentle.state.women.june.texts[0].answer, /The treats and the lecture was mine/);
  assert.match(treatGentle.state.women.june.texts[0].answer, /Leave the recap/);
  assert.doesNotMatch(treatGentle.state.women.june.texts[0].answer, /Food\. Not a speech/);
  const treatSlow = replyToText({ ...afterTreats, ui: { mode: 'phone', queue: [], scene: null, womanId: null } }, 'june', 'slow');
  assert.match(treatSlow.state.women.june.texts[0].answer, /The run was mine/);
  assert.match(treatSlow.state.women.june.texts[0].answer, /The treats and the lecture was mine/);
  assert.match(treatSlow.state.women.june.texts[0].answer, /Don’t manage the pace/);
  assert.doesNotMatch(treatSlow.state.women.june.texts[0].answer, /still in me/);
  const listed = chooseScene(supply.state, 0);
  assert.equal(listed.state.women.june.lastDate.fed, undefined);
  assert.ok(listed.state.women.june.hunger >= 75);
  const listEnding = resolveScene(listed.state).prose;
  assert.match(listEnding, /I’m hungry/);
  assert.match(listEnding, /so is the list/);
  assert.match(listEnding, /Food\. Not a speech/);
  assert.doesNotMatch(listEnding, /The run was mine/);
  const afterList = advanceDay({ ...listed.state, ui: { mode: 'home', queue: [], scene: null, womanId: null } });
  assert.ok(afterList.women.june.hunger > listed.state.women.june.hunger);
  assert.equal(reactionTag(afterList.women.june, WOMEN.find((def) => def.id === 'june')), 'hunger');
  assert.match(afterList.women.june.texts[0].text, /I’m hungry/);
  assert.match(afterList.women.june.texts[0].text, /so is the list/);
  assert.match(afterList.women.june.texts[0].text, /Food\. Not a speech/);
  assert.doesNotMatch(afterList.women.june.texts[0].text, /The run was mine/);
  const listReply = replyToText({ ...afterList, ui: { mode: 'phone', queue: [], scene: null, womanId: null } }, 'june', 'visit');
  assert.match(listReply.state.women.june.texts[0].answer, /the list is still in me/);
  assert.match(listReply.state.women.june.texts[0].answer, /Bring food, not a speech/);
  assert.match(listReply.state.women.june.texts[0].answer, /the run is still in me/);
  assert.doesNotMatch(listReply.state.women.june.texts[0].answer, /The run was mine/);
  const listEat = replyToText({ ...afterList, ui: { mode: 'phone', queue: [], scene: null, womanId: null } }, 'june', 'encourage');
  assert.match(listEat.state.women.june.texts[0].answer, /The list is not a speech/);
  assert.match(listEat.state.women.june.texts[0].answer, /Bring the food/);
  assert.match(listEat.state.women.june.texts[0].answer, /The run is still in me/);
  assert.doesNotMatch(listEat.state.women.june.texts[0].answer, /The run was mine/);
  const listSlow = replyToText({ ...afterList, ui: { mode: 'phone', queue: [], scene: null, womanId: null } }, 'june', 'slow');
  assert.match(listSlow.state.women.june.texts[0].answer, /I’m still hungry, and the list is still in me/);
  assert.match(listSlow.state.women.june.texts[0].answer, /I’m still hungry, and the run is still in me/);
  assert.doesNotMatch(listSlow.state.women.june.texts[0].answer, /The run was mine/);
  const turned = chooseScene(hungryRidge.state, 1);
  assert.equal(turned.state.women.june.lastDate.fed, undefined);
  assert.ok(turned.state.women.june.hunger >= 75);
  const turnedEnding = resolveScene(turned.state).prose;
  assert.match(turnedEnding, /I’m hungry/);
  assert.match(turnedEnding, /so is turning around/);
  assert.match(turnedEnding, /Food\. Not a speech/);
  assert.doesNotMatch(turnedEnding, /The ridge was mine/);
  const turnedMorning = advanceDay({ ...turned.state, ui: { mode: 'home', queue: [], scene: null, womanId: null } });
  assert.ok(turnedMorning.women.june.hunger > turned.state.women.june.hunger);
  assert.equal(reactionTag(turnedMorning.women.june, WOMEN.find((def) => def.id === 'june')), 'hunger');
  assert.match(turnedMorning.women.june.texts[0].text, /I’m hungry/);
  assert.match(turnedMorning.women.june.texts[0].text, /so is turning around/);
  assert.match(turnedMorning.women.june.texts[0].text, /Food\. Not a speech/);
  assert.doesNotMatch(turnedMorning.women.june.texts[0].text, /The ridge was mine/);
  const turnedReply = replyToText({ ...turnedMorning, ui: { mode: 'phone', queue: [], scene: null, womanId: null } }, 'june', 'visit');
  assert.match(turnedReply.state.women.june.texts[0].answer, /turning around is still in me/);
  assert.match(turnedReply.state.women.june.texts[0].answer, /Bring food, not a speech/);
  assert.match(turnedReply.state.women.june.texts[0].answer, /the ridge is still in me/);
  assert.doesNotMatch(turnedReply.state.women.june.texts[0].answer, /The ridge was mine/);
  const turnedEat = replyToText({ ...turnedMorning, ui: { mode: 'phone', queue: [], scene: null, womanId: null } }, 'june', 'encourage');
  assert.match(turnedEat.state.women.june.texts[0].answer, /Turning around is not a speech/);
  assert.match(turnedEat.state.women.june.texts[0].answer, /Bring the food/);
  assert.match(turnedEat.state.women.june.texts[0].answer, /The ridge is still in me/);
  assert.doesNotMatch(turnedEat.state.women.june.texts[0].answer, /The ridge was mine/);
  const turnedSlow = replyToText({ ...turnedMorning, ui: { mode: 'phone', queue: [], scene: null, womanId: null } }, 'june', 'slow');
  assert.match(turnedSlow.state.women.june.texts[0].answer, /I’m still hungry, and turning around is still in me/);
  assert.match(turnedSlow.state.women.june.texts[0].answer, /I’m still hungry, and the ridge is still in me/);
  assert.doesNotMatch(turnedSlow.state.women.june.texts[0].answer, /Don’t undo turning around/);
  const shyClimbed = {
    ...climbed.state,
    women: {
      ...climbed.state.women,
      june: { ...climbed.state.women.june, acceptance: 4, trust: 40, hunger: 10 },
    },
  };
  const shyTextMorning = advanceDay({ ...shyClimbed, ui: { mode: 'home', queue: [], scene: null, womanId: null } });
  assert.match(shyTextMorning.women.june.texts[0].text, /The ridge can stay what it was/);
  assert.match(shyTextMorning.women.june.texts[0].text, /So can the food at the top/);
  assert.doesNotMatch(shyTextMorning.women.june.texts[0].text, /The ridge was mine/);
  const unmanaged = replyToText({ ...juneMorning, ui: { mode: 'phone', queue: [], scene: null, womanId: null } }, 'june', 'gentle');
  assert.match(unmanaged.state.women.june.texts[0].answer, /The food at the top was mine/);
  assert.match(unmanaged.state.women.june.texts[0].answer, /The ridge was mine/);
  const come = replyToText({ ...juneMorning, ui: { mode: 'phone', queue: [], scene: null, womanId: null } }, 'june', 'visit');
  assert.match(come.state.women.june.texts[0].answer, /The ridge was mine/);
  assert.match(come.state.women.june.texts[0].answer, /Don’t manage the invitation/);
  assert.match(come.state.women.june.texts[0].answer, /Come for the food at the top/);
  assert.doesNotMatch(come.state.women.june.texts[0].answer, /Last night was the ridge/);
  assert.doesNotMatch(come.state.women.june.texts[0].answer, /You kept up and shared the food/);
  const slowedJune = replyToText({ ...juneMorning, ui: { mode: 'phone', queue: [], scene: null, womanId: null } }, 'june', 'slow');
  assert.match(slowedJune.state.women.june.texts[0].answer, /Don’t manage the pace/);
  assert.match(slowedJune.state.women.june.texts[0].answer, /The food at the top was mine/);
  assert.match(slowedJune.state.women.june.texts[0].answer, /The ridge was mine/);
  assert.doesNotMatch(slowedJune.state.women.june.texts[0].answer, /Don’t undo the food at the top/);
  assert.doesNotMatch(slowedJune.state.women.june.texts[0].answer, /Don’t undo the ridge/);
  assert.doesNotMatch(unmanaged.state.women.june.texts[0].answer, /The food at the top can stay what it was/);
  assert.doesNotMatch(unmanaged.state.women.june.texts[0].answer, /ridge can stay what it was/);
  const shyJune = {
    ...juneMorning,
    women: {
      ...juneMorning.women,
      june: { ...juneMorning.women.june, acceptance: 4, trust: 40, hunger: 10 },
    },
  };
  assert.equal(reactionTag(shyJune.women.june, WOMEN.find((def) => def.id === 'june')), 'embarrassed');
  const shyJuneReply = replyToText({ ...shyJune, ui: { mode: 'phone', queue: [], scene: null, womanId: null } }, 'june', 'gentle');
  assert.match(shyJuneReply.state.women.june.texts[0].answer, /The food at the top can stay what it was/);
  assert.match(shyJuneReply.state.women.june.texts[0].answer, /ridge can stay what it was/);
  const shyCome = replyToText({ ...shyJune, ui: { mode: 'phone', queue: [], scene: null, womanId: null } }, 'june', 'visit');
  assert.match(shyCome.state.women.june.texts[0].answer, /Last night was the ridge/);
  assert.match(shyCome.state.women.june.texts[0].answer, /You kept up and shared the food/);
  assert.doesNotMatch(shyCome.state.women.june.texts[0].answer, /Don’t manage the invitation/);
  assert.doesNotMatch(shyCome.state.women.june.texts[0].answer, /Come for the food at the top/);
  const shySlow = replyToText({ ...shyJune, ui: { mode: 'phone', queue: [], scene: null, womanId: null } }, 'june', 'slow');
  assert.match(shySlow.state.women.june.texts[0].answer, /Don’t undo the food at the top/);
  assert.doesNotMatch(shySlow.state.women.june.texts[0].answer, /Don’t manage the pace/);
  assert.doesNotMatch(shyJuneReply.state.women.june.texts[0].answer, /The food at the top was mine/);
  assert.doesNotMatch(shyJuneReply.state.women.june.texts[0].answer, /The ridge was mine/);
});
