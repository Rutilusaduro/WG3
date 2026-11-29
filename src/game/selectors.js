import { ADDED_MASS, STAGE_COUNT, THRESHOLDS, stageName, bandIndex } from '../data/meta.js';
import { ITEM_MAP, priceOf } from '../data/items.js';
import { GARMENT_MAP } from '../data/wardrobe.js';
import { garmentFit, wornRecord } from './wardrobe.js';

export function massOf(def, woman) {
  const stage = woman.stage;
  const added = ADDED_MASS[stage - 1] || 0;
  const next = ADDED_MASS[stage] ?? added + 48;
  const need = THRESHOLDS[stage - 1] || 80;
  const frac = stage >= STAGE_COUNT ? Math.min(1, woman.points / 80) : woman.points / need;
  const gain = stage >= STAGE_COUNT ? added + frac * 48 : added + (next - added) * frac;
  return Math.round(def.baseWeight + gain);
}

export function fitOf(woman) {
  const record = wornRecord(woman);
  if (!record) return 'Nothing is on her that can leave the room.';
  const garment = GARMENT_MAP[record.id];
  const name = garment?.name || 'What she has on';
  const fit = garmentFit({ ...record, fitsThrough: record.fitsThrough ?? garment?.fitsThrough }, woman.stage);
  if (record.ruined || fit === 'bursts') return `${name} is past holding.`;
  if (fit === 'strains') return `${name} strains.`;
  return `${name} holds.`;
}

export function progressToNext(woman) {
  if (woman.stage >= STAGE_COUNT) return 1;
  const need = THRESHOLDS[woman.stage - 1];
  return Math.max(0, Math.min(1, woman.points / need));
}

export function stageLabel(stage) {
  return `Stage ${stage}: ${stageName(stage)}`;
}

export function reactionFor(def, woman, item) {
  const lines = def.reactions?.[item.id];
  if (!lines || !lines.length) {
    return `${def.name} takes the ${item.name}. The change is quiet, physical, and hers.`;
  }
  return lines[Math.min(bandIndex(woman.stage), lines.length - 1)];
}

export function itemLocked(state, item) {
  if ((item.tier || 0) > (state.clinicTier || 0)) {
    return `Requires Helix clearance ${item.tier}. Tour the lab, spend at the dispensary, or earn Liora’s waiver.`;
  }
  return null;
}

export function shopPrice(state, item) {
  return priceOf(state, item);
}

export function rateNames(state, woman) {
  const names = [];
  for (const rate of woman.rates || []) names.push(`${rate.name} · ${rate.days}d`);
  for (const rate of state.globalRates || []) names.push(`${rate.name} · ${rate.days}d`);
  if (woman.program) names.push('Helix program');
  return names;
}

export function knownItem(id) {
  return ITEM_MAP[id];
}
