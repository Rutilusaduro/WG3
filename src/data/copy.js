// AUTHORED_SWAP — prose comes from src/data/authored. Mechanical markers the engine
// expects (court strikes, breakup, exclusive, poly) are applied here so the
// author's lines stay intact and the rules still fire.
import { PARAGRAPHS, JOURNAL_DAY1 } from './authored/intro.js';
import { POLY as AUTHORED_POLY, COURT as AUTHORED_COURT } from './authored/court.js';
import { PROMOTIONS, WORKPLACES, JUNE_WEATHER } from './authored/career.js';
import { GARMENT_COPY } from './authored/wardrobe.js';
import { REACTION_LINES, COMMENTARY, LOOK_REPLIES, STUCK, ON_HER, NPC } from './authored/witness.js';
import { setup as FAIR_SETUP, lines as FAIR_LINES, replies as FAIR_REPLIES, MOOD as FAIR_MOOD } from './authored/fair.js';
import { HOUSE, PAIRS as AUTHORED_PAIRS, BREAKFAST, QUIET } from './authored/household.js';
import { BRIDGES, STAGE_LINES } from './authored/stages.js';

const FINALS = {
  mira: 'She says, "That was the last no," and the café door is the end of the ask.',
  sable: 'She says, "That was the last no," and the rope closes on the question.',
  june: 'She says, "That was the last no," and turns back to the gate.',
  liora: 'She says, "That was the last no," and the log stays closed.',
  rosa: 'She says, "That was the last no," and the kitchen keeps its own hour.',
};

function patchChoice(id, beat, choice, index) {
  const effects = { ...(choice.effects || {}) };
  const label = choice.label || '';
  if (beat === 'reject') return { ...choice, effects: { court: 'reject' } };
  if (beat === 'breakup') return { ...choice, effects: { breakup: index === 0 ? 'kind' : 'blunt' } };
  if (beat === 'return') return { ...choice, effects: { returnCourt: true } };
  if (beat === 'rival') return { ...choice, effects: { rival: effects.rival || 'friend' } };
  if (beat === 'commit' && /only you/i.test(label)) {
    return { ...choice, effects: { exclusiveAsk: true } };
  }
  if (effects.exclusiveId) {
    delete effects.exclusiveId;
    effects.exclusive = true;
    effects.phase = effects.phase || 'partner';
  }
  return { ...choice, effects };
}

function patchCourt(source) {
  const court = {};
  for (const [id, beats] of Object.entries(source)) {
    court[id] = {};
    for (const [beat, scene] of Object.entries(beats)) {
      if (!scene?.nodes) {
        court[id][beat] = scene;
        continue;
      }
      const nodes = {};
      for (const [nodeId, node] of Object.entries(scene.nodes)) {
        nodes[nodeId] = {
          ...node,
          choices: (node.choices || []).map((choice, index) => patchChoice(id, beat, choice, index)),
        };
      }
      const next = { ...scene, nodes };
      if (beat === 'reject' && !next.final) next.final = FINALS[id];
      court[id][beat] = next;
    }
  }
  return court;
}

function patchPairs(source) {
  const pairs = {};
  for (const [key, beats] of Object.entries(source)) {
    pairs[key] = {};
    for (const [beat, block] of Object.entries(beats)) {
      const replies = block.replies || {};
      pairs[key][beat] = {
        ...block,
        replies: {
          first: replies.first || replies.a || '',
          second: replies.second || replies.b || '',
        },
      };
    }
  }
  return pairs;
}

export const POLY = {
  ...AUTHORED_POLY,
  choices: (AUTHORED_POLY.choices || []).map((choice) => {
    const effects = { ...(choice.effects || {}) };
    if (effects.bonds?.open) {
      delete effects.bonds;
      effects.bondsOpen = true;
    }
    if (effects.bonds?.polyDeclined) {
      delete effects.bonds;
      effects.polyDecline = true;
    }
    return { ...choice, effects };
  }),
};

export const COURT = patchCourt(AUTHORED_COURT);
export const PAIRS = patchPairs(AUTHORED_PAIRS);

export const copy = {
  PARAGRAPHS,
  JOURNAL_DAY1,
  POLY,
  COURT,
  PROMOTIONS,
  WORKPLACES,
  JUNE_WEATHER,
  GARMENT_COPY,
  REACTION_LINES,
  COMMENTARY,
  LOOK_REPLIES,
  STUCK,
  ON_HER,
  NPC,
  FAIR: { setup: FAIR_SETUP, lines: FAIR_LINES, replies: FAIR_REPLIES, mood: FAIR_MOOD },
  HOUSE,
  PAIRS,
  BREAKFAST,
  QUIET,
  BRIDGES,
  STAGE_LINES,
};

export default copy;
