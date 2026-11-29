import { GARMENT_MAP, garmentsFor } from '../data/wardrobe.js';

export { GARMENT_MAP };

export function emptyWardrobe() {
  return { owned: [], wearing: null, borrowed: null, strainSeen: {}, outBurst: {} };
}

export function fitsThroughOf(owned) {
  if (!owned) return 0;
  if (owned.fitsThrough != null) return owned.fitsThrough;
  return GARMENT_MAP[owned.id]?.fitsThrough ?? 0;
}

export function garmentFit(owned, stage) {
  const through = fitsThroughOf(owned);
  const bonus = owned?.strainBonus || 0;
  if (stage <= through + bonus) return 'fits';
  if (stage === through + bonus + 1) return 'strains';
  return 'bursts';
}

export function wornRecord(woman) {
  const id = woman?.wardrobe?.wearing;
  if (!id) return null;
  const owned = (woman.wardrobe.owned || []).find((row) => row.id === id);
  if (owned) return owned;
  if (woman.wardrobe.borrowed?.id === id) return { id, ruined: false, fitsThrough: woman.wardrobe.borrowed.fitsThrough };
  return { id, ruined: false };
}

export function grantFittedOutfit(womanId, stage, stageScale = 12) {
  const rows = garmentsFor(womanId, { stageScale, support: false })
    .filter((row) => row.cut !== 'alt')
    .slice()
    .sort((a, b) => a.fitsThrough - b.fitsThrough);
  const fit = rows.find((row) => row.fitsThrough >= stage) || rows[rows.length - 1];
  const owned = [];
  for (const row of rows) {
    if (!fit || row.fitsThrough > fit.fitsThrough) break;
    const record = { id: row.id, ruined: false };
    const ruined = row.id === fit.id ? false : garmentFit(record, stage) === 'bursts';
    owned.push({ id: row.id, ruined });
  }
  return {
    owned,
    wearing: fit ? fit.id : null,
    borrowed: null,
    strainSeen: {},
    outBurst: {},
  };
}

export function recommendSize(womanId, stage, stageScale = 12) {
  const rows = garmentsFor(womanId, { stageScale, support: false })
    .filter((row) => row.shop && row.cut !== 'alt')
    .sort((a, b) => a.fitsThrough - b.fitsThrough);
  return rows.find((row) => row.fitsThrough >= stage) || null;
}

export function isStuckIn(woman) {
  const record = wornRecord(woman);
  if (!record || record.ruined) return true;
  const garment = GARMENT_MAP[record.id];
  if (!garment || garment.public === false) return true;
  return garmentFit(record, woman.stage) === 'bursts';
}

export function checkWardrobe(state, womanId, crossedStages = []) {
  if (!crossedStages?.length) return { state, items: [] };
  const woman = state.women[womanId];
  const wearing = woman?.wardrobe?.wearing;
  if (!wearing) return { state, items: [] };
  const ownedList = woman.wardrobe.owned || [];
  const owned = ownedList.find((row) => row.id === wearing);
  if (!owned || owned.ruined) return { state, items: [] };
  const fit = garmentFit(owned, woman.stage);
  if (fit === 'strains' && !woman.wardrobe.strainSeen?.[wearing]) {
    return {
      state: {
        ...state,
        women: {
          ...state.women,
          [womanId]: {
            ...woman,
            wardrobe: { ...woman.wardrobe, strainSeen: { ...(woman.wardrobe.strainSeen || {}), [wearing]: true } },
          },
        },
      },
      items: [{ type: 'strain', womanId, garmentId: wearing }],
    };
  }
  if (fit === 'bursts' && !woman.wardrobe.outBurst?.[wearing]) {
    return {
      state: {
        ...state,
        women: {
          ...state.women,
          [womanId]: {
            ...woman,
            wardrobe: {
              ...woman.wardrobe,
              wearing: null,
              owned: ownedList.map((row) => (row.id === wearing ? { ...row, ruined: true } : row)),
              strainSeen: { ...(woman.wardrobe.strainSeen || {}), [wearing]: true },
            },
          },
        },
      },
      items: [{ type: 'burst', womanId, garmentId: wearing, where: 'home' }],
    };
  }
  return { state, items: [] };
}
