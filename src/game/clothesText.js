import { GARMENT_MAP } from '../data/wardrobe.js';
import { wornRecord } from './wardrobe.js';

export function garmentName(woman) {
  const worn = wornRecord(woman);
  const garment = worn ? GARMENT_MAP[worn.id] : null;
  return garment?.name || '';
}

export function inTheseClothes(text, garmentName) {
  if (!text) return '';
  const name = garmentName || 'what she has on';
  const token = '\u0000GARMENT\u0000';
  return String(text)
    .replace(/\bdress hem\b/gi, `hem of the ${token}`)
    .replace(/\b(waistband|cardigan|jeans|apron|coat|belt|dress|shirt|tee|skirt|robe|flannel|satin|blouse|pants|gown|greens)\b/gi, token)
    .replaceAll(token, name);
}
