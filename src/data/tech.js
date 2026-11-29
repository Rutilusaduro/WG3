export const TECH_NODES = [
  { id: 'badge', name: 'Liaison badge', branch: 'clearance', cost: 0, requires: [], blurb: 'The dispensary opens and Helix will finally pay you.' },
  { id: 'persistence-1', name: 'Persistence I', branch: 'metabolism', cost: 90, requires: ['badge'], blurb: 'An enrolled program starts keeping weight overnight.' },
  { id: 'persistence-2', name: 'Persistence II', branch: 'metabolism', cost: 160, requires: ['persistence-1'], blurb: 'The program adds a flat and reads how still she is.' },
  { id: 'persistence-3', name: 'Persistence III', branch: 'metabolism', cost: 280, requires: ['persistence-2'], requiresRank: { track: 'helix', rank: 2 }, blurb: 'One woman can sign the deep addendum.' },
  { id: 'observe-notes', name: 'Field notes', branch: 'observation', cost: 50, requires: ['badge'], blurb: 'Looking at her lists what is writing on the night.' },
  { id: 'observe-sensor', name: 'Sensor band', branch: 'observation', cost: 130, requires: ['observe-notes'], requiresRank: { track: 'helix', rank: 1 }, blurb: 'Morning numbers appear when her trust allows the band.' },
  { id: 'loom-chart', name: 'Loom chart', branch: 'wardrobe', cost: 70, requires: ['badge'], blurb: 'The wardrobe names the size that would fit today.' },
  { id: 'loom-reinforcement', name: 'Reinforced seam', branch: 'wardrobe', cost: 150, requires: ['loom-chart'], blurb: 'Clothes bought after this strain one stage later.' },
  { id: 'loom-custom', name: 'Custom commission', branch: 'wardrobe', cost: 240, requires: ['loom-reinforcement'], requiresRank: { track: 'helix', rank: 2 }, blurb: 'One commissioned garment is cut two stages ahead.' },
  { id: 'career-liaison-kit', name: 'Liaison kit', branch: 'career', cost: 100, requires: ['badge'], requiresRank: { track: 'helix', rank: 1 }, blurb: 'Helix shifts pay an extra fifteen on top of rank.' },
  { id: 'career-grant', name: 'Weekly grant', branch: 'career', cost: 180, requires: ['career-liaison-kit'], requiresRank: { track: 'helix', rank: 2 }, blurb: 'Once a week the evening can be a grant instead of a shift.' },
  { id: 'cover-rumor', name: 'Useful rumor', branch: 'cover', cost: 60, requires: [], blurb: 'Strangers and staff choose the polite sentence.' },
  { id: 'cover-press', name: 'Press line', branch: 'cover', cost: 140, requires: ['cover-rumor'], requiresAnyRank: [{ track: 'civilian', rank: 2 }, { track: 'helix', rank: 1 }], blurb: 'You can pay to handle a stuck room.' },
  { id: 'cover-ordinance', name: 'Ordinance cover', branch: 'cover', cost: 220, requires: ['cover-press'], requiresRank: { track: 'helix', rank: 3 }, blurb: 'Turnstiles, stools, and the shelf door stop catching her.' },
  { id: 'apartment-widen', name: 'Wide doors', branch: 'housing', cost: 120, requires: [], requiresAnyRank: [{ track: 'civilian', rank: 1 }, { track: 'helix', rank: 1 }], blurb: 'The apartment door stops being a stuck site.' },
  { id: 'second-room', name: 'Second room', branch: 'housing', cost: 200, requires: ['apartment-widen'], blurb: 'A second partner can live here.' },
  { id: 'third-room', name: 'Third room', branch: 'housing', cost: 320, requires: ['second-room'], blurb: 'A third partner can live here.' },
  { id: 'kitchen-scale', name: 'Kitchen scale', branch: 'housing', cost: 100, requires: ['apartment-widen'], blurb: 'Breakfast can be the large pot.' },
  { id: 'career-overtime', name: 'Overtime chit', branch: 'career', cost: 40, requires: [], requiresRank: { track: 'civilian', rank: 1 }, blurb: 'A second civilian shift can fit in another part of the day.' },
];

export const TECH_MAP = Object.fromEntries(TECH_NODES.map((node) => [node.id, node]));

export function deepTemplate(name, line) {
  return `${name} reads the persistence addendum once. ${line} She signs her own name and says "This one is mine."`;
}
