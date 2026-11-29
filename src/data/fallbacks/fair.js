import { cap } from './textutil.js';

const IDS = ['mira', 'sable', 'june', 'liora', 'rosa'];
const NAMES = { mira: 'Mira', sable: 'Sable', june: 'June', liora: 'Liora', rosa: 'Rosa' };
const BANDS = ['early', 'mid', 'late'];

export const setup = cap(
  'The river fair takes the afternoon path. Stalls smell like sugar and rain. Anyone who can walk it stands where the crowd can see a dress, a belly, and the choice to stay.',
  120,
);

export const lines = {};
for (const id of IDS) {
  lines[id] = {};
  for (const band of BANDS) {
    lines[id][band] = cap(
      `${NAMES[id]} says "Fair ${band} is enough," and keeps a hand on her waist.`,
      30,
    );
  }
}

export const replies = {
  walk: cap('You walk the row with them. She says "Stay on my side," and the fry stand can wait.', 40),
  fry: cap('You buy the fry stand. She says "That one is for hunger," and eats with her own hands.', 40),
};
