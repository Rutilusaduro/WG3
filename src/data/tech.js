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
  { id: 'district-leak', name: 'Cafeteria persistence', branch: 'district', cost: 320, requires: ['persistence-3'], blurb: 'The overnight program leaks into district kitchens. The evening news starts counting portions.' },
  { id: 'district-seating', name: 'Public seating', branch: 'district', cost: 280, requires: ['cover-ordinance'], blurb: 'Benches, booths, and the tram are cut wider. The town admits the bodies it has.' },
  { id: 'district-broadcast', name: 'Open broadcast', branch: 'district', cost: 360, requires: ['district-leak'], blurb: 'River Signal stops cropping the anchor. Nessa Quill reads the news at the size she is.' },
  { id: 'district-field', name: 'Soft field', branch: 'district', cost: 480, requires: ['district-broadcast'], blurb: 'A low Helix field makes weight want to stay. It is not aimed. The district is inside it.' },
  { id: 'district-ordinance', name: 'Civic ordinance', branch: 'district', cost: 560, requires: ['district-field', 'district-seating'], blurb: 'Doors, turnstiles, and counters are rebuilt. Every adult woman in the background is part of the new measure.' },
  { id: 'rite-spark', name: 'Hearth spark', branch: 'magic', cost: 40, requires: [], blurb: 'A cup stays hot. She decides whether that becomes a meal.' },
  { id: 'rite-portion', name: 'Second portion', branch: 'magic', cost: 90, requires: ['rite-spark'], blurb: 'The plate finishes and then refuses to be finished. She can say no.' },
  { id: 'rite-mend', name: 'Kind seam', branch: 'magic', cost: 80, requires: ['rite-spark'], blurb: 'A straining seam holds one stage longer. A burst is still something you buy.' },
  { id: 'rite-threshold', name: 'Kind threshold', branch: 'magic', cost: 130, requires: ['rite-mend'], blurb: 'Tonight the apartment door lets her through. Tomorrow it remembers her size.' },
  { id: 'rite-mirror', name: 'True mirror', branch: 'magic', cost: 150, requires: ['rite-portion'], blurb: 'She sees the size she is. The rite does not feed her.' },
  { id: 'rite-table', name: 'Table blessing', branch: 'magic', cost: 170, requires: ['rite-portion'], blurb: 'The long table, if you sit it tonight, comes back heavier.' },
  { id: 'rite-hum', name: 'District hum', branch: 'magic', cost: 240, requires: ['rite-mirror', 'rite-threshold'], blurb: 'The rite leaves the apartment. Bread, the news, and strangers keep the warmth.' },
  { id: 'rite-plenty', name: 'Ordinance of plenty', branch: 'magic', cost: 360, requires: ['rite-hum', 'district-leak'], blurb: 'Low magic and the civic field agree. Plenty stops being a private habit.' },
];

export const TECH_MAP = Object.fromEntries(TECH_NODES.map((node) => [node.id, node]));

export function deepTemplate(name, line) {
  return `${name} reads the persistence addendum once. ${line} She signs her own name and says "This one is mine."`;
}
