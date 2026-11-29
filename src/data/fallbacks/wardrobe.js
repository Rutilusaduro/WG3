import { ensure } from './textutil.js';

const IDS = ['mira', 'sable', 'june', 'liora', 'rosa'];
const SIZES = [2, 4, 6, 8, 10, 12, 14, 16];

function line(id, kind) {
  return ensure(
    `The ${kind} of ${id} finds her waist and her belly. The dress climbs her hips and she says "This ${kind} is ${id} only," with one hand on her stomach. Her wrists stay in the coat.`,
    30,
    50,
  );
}

export const GARMENT_COPY = {};
for (const id of IDS) {
  for (const size of SIZES) {
    const key = `${id}-${size}`;
    GARMENT_COPY[key] = { strain: line(key, 'strain'), burst: line(key, 'burst') };
  }
  const support = `${id}-support`;
  GARMENT_COPY[support] = { strain: line(support, 'strain'), burst: line(support, 'burst') };
}
