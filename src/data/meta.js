export const STAGE_NAMES = [
  'Slender',
  'Lean',
  'Softening',
  'Soft',
  'Chubby',
  'Plump',
  'Fat',
  'Heavy',
  'Massive',
  'Obese',
  'Deeply Obese',
  'Super Obese',
  'Vast',
  'Barely Mobile',
  'Near-Immobile',
  'Immobile',
];

/** Points required to leave the current stage. Index 0 = stage 1. */
export const THRESHOLDS = [30, 36, 42, 50, 58, 68, 78, 84, 90, 102, 110, 116, 124, 132, 146];

/** Pounds added by the start of each stage, on top of a character's base. */
export const ADDED_MASS = [0, 12, 26, 44, 66, 92, 124, 143, 162, 208, 235, 262, 284, 306, 326, 400];

export const STAT_KEYS = ['affection', 'trust', 'dependency', 'acceptance', 'hunger'];

export const STAGE_COUNT = 16;
export const MID_AT = 5;
export const LATE_AT = 10;
export const PATRON_MASS = 162;
export const FINAL_POINTS_CAP = 200;

export function stageName(stage) {
  return STAGE_NAMES[Math.min(STAGE_COUNT, Math.max(1, stage)) - 1];
}

export function bandOf(stage) {
  if (stage >= LATE_AT) return 'late';
  if (stage >= MID_AT) return 'mid';
  return 'early';
}

export function bandIndex(stage) {
  if (stage >= LATE_AT) return 2;
  if (stage >= MID_AT) return 1;
  return 0;
}

export function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n));
}
