import { cap, ensure, oneSentence } from './textutil.js';

const IDS = ['mira', 'sable', 'june', 'liora', 'rosa'];
const NAMES = { mira: 'Mira', sable: 'Sable', june: 'June', liora: 'Liora', rosa: 'Rosa' };
const TAGS = ['embarrassed', 'denial', 'pride', 'hunger', 'dependency', 'defiance'];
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

const BRIDGE_INDEXES = [7, 10, 12, 13];
const BRIDGE_NAMES = ['Heavy', 'Deeply Obese', 'Vast', 'Barely Mobile'];
const BRIDGE_OUTFITS = {
  mira: ['Dark wrap, let out', 'Home drape, heavier', 'Split drape', 'Full rest drape'],
  sable: ['Gold-trim lounge, wider', 'Receiving robe, open', 'Platform black', 'Receiving rest'],
  june: ['Gatehouse sweats, split', 'Fleece that gaps', 'Chair flannel', 'Quilted rest'],
  liora: ['Cape coat, open', 'Chair drape', 'Open study robe', 'Sensor rest'],
  rosa: ['Terracotta dress, wider', 'Ties and panels', 'Low kitchen drape', 'Throne rest'],
};

function reaction(id, stageIndex, tag) {
  const stage = stageIndex + 1;
  return cap(
    `Her ${PART[tag]} tests the ${GARMENT[tag]} in ${id} stage-${stage} ${tag}. "Mark ${id} stage-${stage} ${tag}," she says.`,
    45,
  );
}

export const STAGE_LINES = {};
for (const id of IDS) {
  STAGE_LINES[id] = [];
  for (let index = 0; index < 16; index += 1) {
    const reactions = {};
    for (const tag of TAGS) reactions[tag] = reaction(id, index, tag);
    STAGE_LINES[id].push({
      reactions,
      commentary: cap(
        `${NAMES[id]} stage-${index + 1} commentary stays on her belly and the dress, with no extra speech.`,
        40,
      ),
    });
  }
}

function bridge(id, slot) {
  const index = BRIDGE_INDEXES[slot];
  const title = BRIDGE_NAMES[slot];
  const lines = STAGE_LINES[id][index];
  return {
    bridge: true,
    outfitName: BRIDGE_OUTFITS[id][slot],
    mobilityTag: `${title} pace`,
    mobility: oneSentence(`${NAMES[id]} needs a pause on the landing before her hips clear the rail.`),
    clothing: `${NAMES[id]} wears the ${title} bridge clothes, a let-out garment honest about her belly, hips, and the seam.`,
    body: ensure(
      `${NAMES[id]} enters the ${title} bridge with her belly leading and the dress already honest. She says "${title} is not a costume," and sets a hand on her waist. Her hips ask the doorway for more room than the coat planned. Her wrists brace on the frame. Her stomach rests against the seam. Her thighs meet when she pauses. The garment creaks and she breathes through it. This ${id} ${title} width is the week made visible, and she lets you see the fact without turning it into a speech or a dare.`,
      90,
      140,
    ),
    reactions: lines.reactions,
    commentary: lines.commentary,
  };
}

export const BRIDGES = {};
for (const id of IDS) {
  BRIDGES[id] = BRIDGE_NAMES.map((_, slot) => bridge(id, slot));
}
