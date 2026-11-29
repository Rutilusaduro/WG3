export const STUCK_SITES = [
  { id: 'shelf-stairs', womanId: 'mira', place: 'shelf', group: 'stair', minStage: { 12: 6, 16: 7 } },
  { id: 'shelf-door', womanId: 'mira', place: 'shelf', group: 'door', minStage: { 12: 8, 16: 10 } },
  { id: 'ridge-step', womanId: 'june', place: 'preserve', group: 'stair', minStage: { 12: 4, 16: 4 } },
  { id: 'turnstile', womanId: 'june', place: 'preserve', group: 'public', minStage: { 12: 5, 16: 6 } },
  { id: 'truck', womanId: 'june', place: 'preserve', group: 'vehicle', minStage: { 12: 7, 16: 9 } },
  { id: 'booth', womanId: 'sable', place: 'orbit', group: 'seat', minStage: { 12: 7, 16: 8 } },
  { id: 'pass', womanId: 'rosa', place: 'cazuela', group: 'door', minStage: { 12: 7, 16: 9 } },
  { id: 'stool', womanId: 'liora', place: 'helix', group: 'seat', minStage: { 12: 6, 16: 7 } },
  { id: 'cab', womanId: null, place: 'street', group: 'vehicle', minStage: { 12: 9, 16: 12 } },
  { id: 'apartment-door', womanId: null, place: 'apartment', group: 'door', minStage: { 12: 10, 16: 14 } },
];

export const ORDINANCE_DROPS = new Set(['turnstile', 'stool', 'shelf-door']);
