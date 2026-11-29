export const PHASE_EDGES = {
  unknown: ['met'],
  met: ['pursuing', 'estranged'],
  pursuing: ['dating', 'estranged'],
  dating: ['partner', 'estranged'],
  partner: ['estranged', 'dating'],
  estranged: ['met'],
};

export const PHASE_LABEL = {
  met: 'Met',
  pursuing: 'Courting',
  dating: 'Dating',
  partner: 'Partner',
  estranged: 'Estranged',
};

export const DAY1 = {
  mira: { stage: 1, affection: 4, trust: 6, dependency: 0, acceptance: 12, hunger: 34 },
  sable: { stage: 3, affection: 8, trust: 10, dependency: 2, acceptance: 40, hunger: 36 },
  june: { stage: 1, affection: 2, trust: 8, dependency: 0, acceptance: 10, hunger: 32 },
  liora: { stage: 2, affection: 3, trust: 18, dependency: 0, acceptance: 22, hunger: 30 },
  rosa: { stage: 4, affection: 6, trust: 12, dependency: 2, acceptance: 34, hunger: 38 },
};

export const REACTION_RULES = {
  mira: { fallback: 'denial', embarrassBelow: 28, denialBelow: 48, denialTrust: 36, prideAbove: 70, prideTrust: 30, defyBelowTrust: 28 },
  sable: { fallback: 'pride', embarrassBelow: 12, denialBelow: 22, denialTrust: 30, prideAbove: 30, prideTrust: 0, defyBelowTrust: 18 },
  june: { fallback: 'defiance', embarrassBelow: 8, denialBelow: 16, denialTrust: 40, prideAbove: 80, prideTrust: 30, defyBelowTrust: 70 },
  liora: { fallback: 'denial', embarrassBelow: 14, denialBelow: 40, denialTrust: 16, prideAbove: 66, prideTrust: 30, defyBelowTrust: 20 },
  rosa: { fallback: 'pride', embarrassBelow: 10, denialBelow: 22, denialTrust: 28, prideAbove: 32, prideTrust: 10, defyBelowTrust: 8 },
};

export const COURT_GATES = {
  mira: { pursuing: [14, 12], dating: [18, 16], partner: [40, 32], moveIn: [48, 45], exclusive: 'accepts', gift: 12, giftName: 'Used copy of the feast novel she cites' },
  sable: { pursuing: [10, 8], dating: [14, 12], partner: [34, 24], moveIn: [42, 36], exclusive: 'refuses', gift: 18, giftName: 'A thin gold chain' },
  june: { pursuing: [16, 18], dating: [20, 20], partner: [42, 36], moveIn: [50, 48], exclusive: 'prefers', gift: 8, giftName: 'A paper map of the ridge' },
  liora: { pursuing: [12, 20], dating: [16, 22], partner: [36, 40], moveIn: [44, 50], exclusive: 'accepts', gift: 14, giftName: 'A bound blank notebook that is not Helix stock' },
  rosa: { pursuing: [12, 12], dating: [16, 14], partner: [38, 28], moveIn: [46, 40], exclusive: 'accepts', gift: 10, giftName: 'A wooden spoon from another kitchen' },
};

export const SLOTS = ['morning', 'afternoon', 'evening'];

export const SCHEDULES = {
  mira: {
    workplace: 'shelf',
    workSlot: 'evening',
    free: [
      ['afternoon', 'evening'],
      ['evening'],
      ['evening'],
      ['evening'],
      ['evening'],
      ['afternoon', 'evening'],
      ['morning', 'afternoon', 'evening'],
    ],
  },
  june: {
    workplace: 'preserve',
    workSlot: 'afternoon',
    free: [
      ['morning', 'afternoon', 'evening'],
      ['evening'],
      ['evening'],
      ['evening'],
      ['evening'],
      ['evening'],
      ['morning', 'afternoon', 'evening'],
    ],
  },
  rosa: {
    workplace: 'cazuela',
    workSlot: 'evening',
    free: [
      ['morning', 'afternoon', 'evening'],
      ['morning', 'afternoon'],
      ['morning', 'afternoon'],
      ['morning'],
      ['morning'],
      ['morning'],
      ['morning'],
    ],
  },
  sable: {
    workplace: 'orbit',
    workSlot: 'evening',
    free: [
      ['afternoon', 'evening'],
      ['afternoon', 'evening'],
      ['afternoon', 'evening'],
      ['afternoon'],
      ['afternoon'],
      ['afternoon'],
      ['afternoon', 'evening'],
    ],
  },
  liora: {
    workplace: 'helix',
    workSlot: 'afternoon',
    free: [
      ['evening'],
      ['evening'],
      ['evening'],
      ['evening'],
      ['evening'],
      ['morning', 'afternoon', 'evening'],
      ['morning', 'afternoon', 'evening'],
    ],
  },
};

export const PAY = {
  civilian: [
    { rank: 0, name: 'Odd jobs', pay: 22, promoteAt: 3 },
    { rank: 1, name: 'Clerk', pay: 34, promoteAt: 8 },
    { rank: 2, name: 'Coordinator', pay: 48, promoteAt: 14 },
    { rank: 3, name: 'District lead', pay: 64, promoteAt: null },
  ],
  helix: [
    { rank: 0, name: 'Unbadged', pay: 0, promoteAt: null },
    { rank: 1, name: 'Liaison', pay: 40, promoteAt: 6 },
    { rank: 2, name: 'Field officer', pay: 58, promoteAt: 12 },
    { rank: 3, name: 'Ordinance handler', pay: 80, promoteAt: null },
  ],
};

export const WORKPLACES = [
  { id: 'shelf-shift', track: 'civilian', womanId: 'mira' },
  { id: 'cazuela-shift', track: 'civilian', womanId: 'rosa' },
  { id: 'preserve-shift', track: 'civilian', womanId: 'june' },
  { id: 'orbit-shift', track: 'civilian', womanId: 'sable' },
  { id: 'helix-shift', track: 'helix', womanId: 'liora' },
];

export const STAGE_MAP_12_TO_16 = { 1: 1, 2: 2, 3: 3, 4: 4, 5: 5, 6: 6, 7: 7, 8: 9, 9: 10, 10: 12, 11: 15, 12: 16 };

export const THRESHOLDS_12 = [30, 36, 42, 50, 58, 68, 78, 90, 102, 116, 132];

export const UI_MODES = new Set([
  'intro', 'home', 'visit', 'scene', 'queue', 'clinic', 'supplies', 'phone', 'status', 'map', 'work', 'wardrobe', 'household', 'rites',
]);

export function weekdayIndex(day) {
  return (Math.max(1, day) - 1) % 7;
}

export function isStorm(day) {
  return weekdayIndex(day) === 4;
}

export function pairKey(a, b) {
  return [a, b].sort().join('-');
}
