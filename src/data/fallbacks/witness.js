import { cap } from './textutil.js';

const IDS = ['mira', 'sable', 'june', 'liora', 'rosa'];
const NAMES = { mira: 'Mira', sable: 'Sable', june: 'June', liora: 'Liora', rosa: 'Rosa' };
const TAGS = ['embarrassed', 'denial', 'pride', 'hunger', 'dependency', 'defiance'];
const BANDS = ['early', 'mid', 'late'];
const PART = {
  embarrassed: 'waist',
  denial: 'belly',
  pride: 'hips',
  hunger: 'stomach',
  dependency: 'wrists',
  defiance: 'thighs',
};
const GARMENT = {
  embarrassed: 'dress',
  denial: 'coat',
  pride: 'jeans',
  hunger: 'apron',
  dependency: 'cardigan',
  defiance: 'blouse',
};

const SITES = {
  mira: ['shelf-stairs', 'shelf-door', 'cab', 'apartment-door'],
  june: ['ridge-step', 'turnstile', 'truck', 'cab', 'apartment-door'],
  sable: ['booth', 'cab', 'apartment-door'],
  rosa: ['pass', 'cab', 'apartment-door'],
  liora: ['stool', 'cab', 'apartment-door'],
};

function reaction(id, scope, tag) {
  return cap(
    `Her ${PART[tag]} tests the ${GARMENT[tag]} in ${id} ${scope} ${tag}. "Mark ${id} ${scope} ${tag}," she says.`,
    45,
  );
}

export const REACTION_LINES = {};
export const COMMENTARY = {};
export const LOOK_REPLIES = {};
export const STUCK = {};
export const ON_HER = {};

for (const id of IDS) {
  REACTION_LINES[id] = {};
  COMMENTARY[id] = {};
  LOOK_REPLIES[id] = {};
  for (const band of BANDS) {
    REACTION_LINES[id][band] = {};
    for (const tag of TAGS) {
      REACTION_LINES[id][band][tag] = reaction(id, `band-${band}`, tag);
    }
    COMMENTARY[id][band] = cap(
      `${NAMES[id]} band-${band} commentary stays on her belly and the dress, and she does not add a speech.`,
      40,
    );
  }
  for (const tag of TAGS) {
    LOOK_REPLIES[id][tag] = cap(
      `${NAMES[id]} meets your eyes and says "${tag} is my look," touching her waist.`,
      30,
    );
  }
  STUCK[id] = {};
  for (const site of SITES[id]) {
    STUCK[id][site] = {};
    for (const band of ['mid', 'late']) {
      STUCK[id][site][band] = {
        setup: cap(
          `${NAMES[id]} is caught at ${site} during ${band}. Her hips meet the obstacle and she says "I'm stuck at ${site}."`,
          70,
        ),
        help: cap(`${NAMES[id]} says "Help me at ${site}," and lets your hands at the ${band} problem.`, 40),
        watch: cap(`${NAMES[id]} says "You are watching ${site}," and her face heats in the ${band} light.`, 40),
        leave: cap(`${NAMES[id]} says "Turn back from ${site}," and the ${band} hour stays unfinished.`, 40),
      };
    }
  }
  ON_HER[id] = {};
  for (const other of IDS) {
    if (other === id) continue;
    ON_HER[id][other] = {};
    for (const band of BANDS) {
      ON_HER[id][other][band] = cap(
        `${NAMES[id]} sees ${NAMES[other]} and says "${band} ${id} ${other}," with a hand at her waist.`,
        30,
      );
    }
  }
}

const PLACES = ['shelf', 'preserve', 'orbit', 'cazuela', 'helix', 'street'];
const TONES = ['plain', 'polite', 'underdressed'];

export const NPC = { strangers: {}, staff: {} };
for (const group of ['strangers', 'staff']) {
  for (const place of PLACES) {
    NPC[group][place] = {};
    for (const band of ['mid', 'late']) {
      NPC[group][place][band] = {};
      for (const tone of TONES) {
        NPC[group][place][band][tone] = cap(
          `A ${group} voice at ${place} during ${band} ${tone} hours sees her dress and her belly and says "This is ${group} ${place} ${band} ${tone}."`,
          50,
        );
      }
    }
  }
}
