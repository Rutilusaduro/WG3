import { WOMEN } from './index.js';
import { ITEM_MAP, ITEMS } from './items.js';
import { resolveText } from '../game/text.js';
import { STAGE_COUNT, stageName } from './meta.js';
import { copy } from './copy.js';
import { wordCount } from './fallbacks/textutil.js';

export function validateContent() {
  const errors = [];
  const bodies = new Set();
  for (const def of WOMEN) {
    if (def.stages.length !== STAGE_COUNT) errors.push(`${def.id} has ${def.stages.length} stages`);
    if (def.age < 21) errors.push(`${def.id} age`);
    def.stages.forEach((stage, index) => {
      const label = `${def.id} stage ${index + 1}`;
      if (!stage.body) errors.push(`${label} body`);
      if (bodies.has(stage.body)) errors.push(`${label} duplicate body`);
      bodies.add(stage.body);
      if (!stage.outfitName || !stage.mobility || !stage.mobilityTag) errors.push(`${label} tags`);
      const tags = ['embarrassed', 'denial', 'pride', 'hunger', 'dependency', 'defiance'];
      if (stage.bridge) {
        const words = wordCount(stage.body);
        if (words < 90 || words > 140) errors.push(`${label} bridge body ${words}`);
        if (!stage.commentary || wordCount(stage.commentary) > 40) errors.push(`${label} commentary`);
        for (const tag of tags) {
          const line = stage.reactions?.[tag];
          if (!line || wordCount(line) > 45 || !/"[^"]+"/.test(line)) errors.push(`${label} ${tag}`);
        }
      } else {
        if (stage.body.length < 220) errors.push(`${label} body short`);
        if (!stage.clothing || stage.clothing.length < 40) errors.push(`${label} clothing`);
        if (!stage.event?.title || !stage.event.prose || stage.event.prose.length < 80) errors.push(`${label} event`);
        if ((stage.event?.choices || []).length < 2) errors.push(`${label} event choices`);
        if (!stage.intimacy?.opening || stage.intimacy.opening.length < 80) errors.push(`${label} intimacy`);
        if ((stage.intimacy?.choices || []).length < 2) errors.push(`${label} intimacy choices`);
        if (!stage.talk?.line || (stage.talk.choices || []).length < 2) errors.push(`${label} talk`);
        if (!stage.commentary || wordCount(stage.commentary) > 40) errors.push(`${label} commentary`);
        for (const tag of tags) {
          const line = stage.reactions?.[tag];
          if (!line || wordCount(line) > 45 || !/"[^"]+"/.test(line)) errors.push(`${label} ${tag}`);
        }
      }
    });
    if (def.dates.length < 5) errors.push(`${def.id} dates ${def.dates.length}`);
    for (const date of def.dates) {
      if (!date.nodes[date.start]) errors.push(`${def.id} ${date.id} missing start`);
      for (const [nodeId, node] of Object.entries(date.nodes)) {
        for (const choice of node.choices || []) {
          if (choice.next && !date.nodes[choice.next]) errors.push(`${def.id} ${date.id} ${nodeId} -> ${choice.next}`);
        }
      }
      for (const stage of [1, 6, STAGE_COUNT]) {
        const woman = { stage, affection: 40, trust: 40, acceptance: 40, flags: ['waiver', 'subject_zero'] };
        const ctx = { woman, playerName: 'Alex', def, state: { women: { [def.id]: woman }, clinicTier: 2 }, stageName: stageName(stage) };
        try {
          for (const node of Object.values(date.nodes)) resolveText(node.prose, ctx);
          const lock = date.locked?.(woman, ctx.state);
          if (lock != null && typeof lock !== 'string') errors.push(`${def.id} ${date.id} lock type`);
        } catch (error) {
          errors.push(`${def.id} ${date.id} stage ${stage}: ${error.message}`);
        }
      }
    }
    for (const item of ITEMS) {
      const lines = def.reactions?.[item.id];
      if (!lines || lines.length < 3) errors.push(`${def.id} reaction ${item.id}`);
    }
    for (const band of ['early', 'mid', 'late']) {
      if ((def.texts[band] || []).length < 3) errors.push(`${def.id} texts ${band}`);
      if ((def.ambients[band] || []).length < 1) errors.push(`${def.id} ambient ${band}`);
    }
    for (const stage of [1, 5, STAGE_COUNT]) {
      const woman = { stage, flags: [] };
      if (typeof def.overnight(woman, 3) !== 'string') errors.push(`${def.id} overnight`);
      if (typeof def.tableLine(woman) !== 'string') errors.push(`${def.id} table`);
    }
  }
  if (!ITEM_MAP.bloom || !ITEM_MAP.pastry) errors.push('items missing');
  errors.push(...validateCourt());
  errors.push(...validateCareer());
  errors.push(...validateWardrobe());
  errors.push(...validateWitness());
  return errors;
}

function validateWitness() {
  const errors = [];
  const tags = ['embarrassed', 'denial', 'pride', 'hunger', 'dependency', 'defiance'];
  const seen = new Set();
  const part = /\b(waist|belly|stomach|wrist|wrists|thigh|thighs|breast|breasts|hip|hips|arm|arms|neck|chest|dress|coat|jeans|cardigan|apron|blouse|robe|flannel|membrane|sling|seam|seams|belt|shirt)\b/i;
  for (const id of ['mira', 'sable', 'june', 'liora', 'rosa']) {
    for (const band of ['early', 'mid', 'late']) {
      if (!copy.COMMENTARY[id]?.[band] || wordCount(copy.COMMENTARY[id][band]) > 40) errors.push(`${id} commentary ${band}`);
      for (const tag of tags) {
        const line = copy.REACTION_LINES[id]?.[band]?.[tag];
        if (!line || wordCount(line) > 45 || !/"[^"]+"/.test(line) || !part.test(line)) errors.push(`${id} reaction ${band} ${tag}`);
        if (line && seen.has(line)) errors.push(`duplicate reaction ${id} ${band} ${tag}`);
        if (line) seen.add(line);
      }
    }
    for (const tag of tags) {
      if (!copy.LOOK_REPLIES[id]?.[tag] || wordCount(copy.LOOK_REPLIES[id][tag]) > 30) errors.push(`${id} look ${tag}`);
    }
    for (const [other, bands] of Object.entries(copy.ON_HER[id] || {})) {
      for (const band of ['early', 'mid', 'late']) {
        if (!bands[band] || wordCount(bands[band]) > 30) errors.push(`${id} on ${other} ${band}`);
      }
    }
  }
  if (!copy.FAIR?.setup || wordCount(copy.FAIR.setup) > 120) errors.push('fair setup');
  for (const id of ['mira', 'sable', 'june', 'liora', 'rosa']) {
    for (const band of ['early', 'mid', 'late']) {
      if (!copy.FAIR.lines[id]?.[band] || wordCount(copy.FAIR.lines[id][band]) > 30) errors.push(`fair ${id} ${band}`);
    }
  }
  if (wordCount(copy.FAIR.replies.walk) > 40 || wordCount(copy.FAIR.replies.fry) > 40) errors.push('fair replies');
  const reactionSeen = new Set();
  const remember = (line, label) => {
    if (!line) return;
    if (reactionSeen.has(line)) errors.push(`duplicate reaction ${label}`);
    reactionSeen.add(line);
  };
  for (const def of WOMEN) {
    def.stages.forEach((stage, index) => {
      for (const tag of ['embarrassed', 'denial', 'pride', 'hunger', 'dependency', 'defiance']) {
        remember(stage.reactions?.[tag], `${def.id} stage ${index + 1} ${tag}`);
      }
    });
    for (const band of ['early', 'mid', 'late']) {
      for (const tag of ['embarrassed', 'denial', 'pride', 'hunger', 'dependency', 'defiance']) {
        remember(def.reactionLines?.[band]?.[tag], `${def.id} ${band} ${tag}`);
      }
    }
  }
  for (const group of ['strangers', 'staff']) {
    for (const place of ['shelf', 'preserve', 'orbit', 'cazuela', 'helix', 'street']) {
      for (const band of ['mid', 'late']) {
        for (const tone of ['plain', 'polite', 'underdressed']) {
          const line = copy.NPC[group]?.[place]?.[band]?.[tone];
          if (!line || wordCount(line) > 50) errors.push(`npc ${group} ${place} ${band} ${tone}`);
        }
      }
    }
  }
  return errors;
}

function validateWardrobe() {
  const errors = [];
  for (const [id, row] of Object.entries(copy.GARMENT_COPY)) {
    for (const key of ['strain', 'burst']) {
      const count = wordCount(row[key]);
      if (count < 30 || count > 50) errors.push(`${id} ${key} ${count}`);
    }
  }
  return errors;
}

function validateCareer() {
  const errors = [];
  for (const key of ['civilian-1', 'civilian-2', 'civilian-3', 'helix-2', 'helix-3']) {
    if (!copy.PROMOTIONS[key] || wordCount(copy.PROMOTIONS[key]) > 70) errors.push(`promotion ${key}`);
  }
  for (const key of ['shelf-shift', 'cazuela-shift', 'preserve-shift', 'orbit-shift', 'helix-shift']) {
    const scene = copy.WORKPLACES[key];
    if (!scene || wordCount(scene.prose) > 60 || (scene.choices || []).length < 2) errors.push(`workplace ${key}`);
  }
  if (!copy.JUNE_WEATHER || wordCount(copy.JUNE_WEATHER) > 20) errors.push('june weather');
  return errors;
}

const COURT_BEATS = ['meeting', 'smallTalk', 'accept', 'reject', 'official', 'commit', 'breakup', 'return', 'gift', 'stood-up', 'borrow'];
const STAT_CAPS = ['affection', 'trust', 'dependency', 'acceptance'];

function validateCourt() {
  const errors = [];
  if (!Array.isArray(copy.PARAGRAPHS) || copy.PARAGRAPHS.length !== 3) errors.push('intro paragraphs');
  const introWords = wordCount([...(copy.PARAGRAPHS || []), copy.JOURNAL_DAY1 || ''].join(' '));
  if (introWords > 180) errors.push(`intro words ${introWords}`);
  if (!copy.JOURNAL_DAY1) errors.push('journal day 1');
  if (!copy.POLY?.prose || wordCount(copy.POLY.prose) > 80) errors.push('poly prose');
  for (const id of ['mira', 'sable', 'june', 'liora', 'rosa']) {
    if (!copy.POLY?.lines?.[id] || wordCount(copy.POLY.lines[id]) > 25) errors.push(`poly line ${id}`);
  }
  const foodChoices = [];
  for (const def of WOMEN) {
    for (const beat of COURT_BEATS) {
      const scene = def.courtScenes?.[beat];
      if (!scene?.nodes?.[scene.start || 'a']) errors.push(`${def.id} ${beat} start`);
      if (beat === 'reject' && (!scene?.final || wordCount(scene.final) > 25)) errors.push(`${def.id} reject final`);
      const capWords = beat === 'meeting' ? 180 : beat === 'stood-up' || beat === 'borrow' ? 40 : 80;
      for (const [nodeId, node] of Object.entries(scene?.nodes || {})) {
        if (wordCount(node.prose) > (nodeId === 'rosa' ? 60 : nodeId === 'exclusiveCounter' ? 80 : capWords)) {
          errors.push(`${def.id} ${beat} ${nodeId} words`);
        }
        let weighted = 0;
        for (const choice of node.choices || []) {
          if (choice.reply && wordCount(choice.reply) > 40) errors.push(`${def.id} ${beat} reply`);
          for (const key of STAT_CAPS) {
            if (choice.effects?.[key] != null && Math.abs(choice.effects[key]) > 4) errors.push(`${def.id} ${beat} ${key}`);
          }
          const weight = choice.effects?.weight || 0;
          if (weight) {
            weighted += 1;
            const foodOk = (def.id === 'mira' || def.id === 'rosa') && (beat === 'meeting' || beat === 'smallTalk') && weight > 0 && weight <= 4;
            if (!foodOk) errors.push(`${def.id} ${beat} weight`);
            else foodChoices.push(`${def.id}:${beat}:${nodeId}`);
          }
        }
        if (weighted > 1) errors.push(`${def.id} ${beat} ${nodeId} food count`);
      }
    }
    if (def.id === 'sable' && !def.courtScenes.meeting.nodes.rosa) errors.push('sable rosa');
    if (def.id === 'sable' && !def.courtScenes.commit.nodes.exclusiveCounter) errors.push('sable exclusive');
    if (def.id === 'mira' && !def.courtScenes.rival?.nodes?.a) errors.push('mira rival');
    if (!def.reactionRules?.fallback) errors.push(`${def.id} reaction rules`);
  }
  return errors;
}
