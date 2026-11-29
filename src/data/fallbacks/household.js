import { cap, oneSentence } from './textutil.js';

const IDS = ['mira', 'sable', 'june', 'liora', 'rosa'];
const NAMES = { mira: 'Mira', sable: 'Sable', june: 'June', liora: 'Liora', rosa: 'Rosa' };
const BANDS = ['early', 'mid', 'late'];

export const HOUSE = {};
for (const id of IDS) {
  HOUSE[id] = { arrival: {}, solo: {}, exit: '' };
  for (const band of BANDS) {
    HOUSE[id].arrival[band] = cap(
      `${NAMES[id]} arrives in the ${band} hour and says "I am here on purpose." Her bag meets the floor. The apartment learns her waist and her coat.`,
      70,
    );
    HOUSE[id].solo[band] = cap(
      `${NAMES[id]} takes the ${band} morning alone and says "I live here now," with a hand on her belly.`,
      40,
    );
  }
  HOUSE[id].exit = oneSentence(cap(`${NAMES[id]} says "I am going home," and the door takes her coat with her.`, 30));
}

function pairBlock(key, beat) {
  return {
    prose: cap(
      `The ${key} ${beat} morning finds both women in the kitchen. One says "This ${beat} is ours," and a dress brushes a belly as they pass the sink.`,
      90,
    ),
    replies: {
      first: cap(`She says "Yes, the ${beat}," and the ${key} room stays kind.`, 30),
      second: cap(`She says "Not like that," and the ${key} ${beat} choice ends.`, 30),
    },
  };
}

const KEYS = [];
for (let i = 0; i < IDS.length; i += 1) {
  for (let j = i + 1; j < IDS.length; j += 1) {
    KEYS.push([IDS[i], IDS[j]].sort().join('-'));
  }
}

export const PAIRS = {};
for (const key of KEYS) {
  PAIRS[key] = {
    help: pairBlock(key, 'help'),
    space: pairBlock(key, 'space'),
    jealousy: pairBlock(key, 'jealousy'),
    jealousyMild: pairBlock(key, 'jealousyMild'),
    introduce: pairBlock(key, 'introduce'),
  };
}

export const BREAKFAST = [0, 1, 2, 3].map((index) =>
  cap(
    `Breakfast ${index} is on the stove. Someone says "Eat before the day," and the pot smells like a real morning.`,
    50,
  ),
);

export const QUIET = [0, 1, 2].map((index) =>
  cap(
    `Quiet ${index} holds the apartment. A cup cools. Nobody needs a speech, only the shared room and the dress on a chair.`,
    50,
  ),
);
