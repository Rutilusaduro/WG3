import { copy } from './copy.js';

const IDS = ['mira', 'sable', 'june', 'liora', 'rosa'];
const SIZES = [2, 4, 6, 8, 10, 12, 14, 16];
const PRICE = { 2: 20, 4: 28, 6: 40, 8: 64, 10: 90, 12: 140, 14: 180, 16: 220 };
const SHOP = { 2: 'street', 4: 'street', 6: 'street', 8: 'loom', 10: 'loom', 12: 'loom', 14: 'loom', 16: 'loom' };

const NAMES = {
  mira: {
    2: 'Ivory cardigan and high-waisted jeans',
    4: 'Soft tee and the size-up jeans',
    6: 'Knit dress',
    8: 'Dark wrap',
    10: 'Home drape',
    12: 'Loom membrane',
    14: 'Split drape',
    16: 'Full membrane',
  },
  sable: {
    2: 'Black dress, gold at the throat',
    4: 'Satin that is losing',
    6: 'Reinforced black',
    8: 'Gold-trim lounge set',
    10: 'Receiving robe',
    12: 'Sling and sheath',
    14: 'Platform black',
    16: 'Receiving membrane',
  },
  june: {
    2: 'Ranger greens and a belt',
    4: 'Let-out greens',
    6: 'Soft flannel and stretch work pants',
    8: 'Gatehouse sweats',
    10: 'Fleece that does not button',
    12: 'Blanket-weight flannel',
    14: 'Chair flannel',
    16: 'Quilted rest',
  },
  liora: {
    2: 'Lab coat over a blouse',
    4: 'Coat worn open',
    6: 'Knit and the trousers she measured',
    8: 'The cape coat',
    10: 'Chair drape',
    12: 'Sensor membrane',
    14: 'Open study robe',
    16: 'Sensor membrane, full',
  },
  rosa: {
    2: "Chef's coat and blacks",
    4: 'Blacks let out once',
    6: 'Stretch blacks and the apron',
    8: 'Terracotta dress',
    10: 'Ties and panels',
    12: 'Kitchen wrap',
    14: 'Low kitchen drape',
    16: 'Throne wrap',
  },
};

const SUPPORT = {
  mira: "Mira's reading sling",
  sable: "Sable's gold weave",
  june: "June's gate brace",
  liora: "Liora's lab harness",
  rosa: "Rosa's kitchen brace",
};

function textFor(id) {
  return copy.GARMENT_COPY[id] || { strain: '', burst: '' };
}

export const GARMENTS = [];

for (const womanId of IDS) {
  for (const size of SIZES) {
    const id = `${womanId}-${size}`;
    const text = textFor(id);
    GARMENTS.push({
      id,
      womanId,
      name: NAMES[womanId][size],
      fitsThrough: size,
      price: PRICE[size],
      shop: SHOP[size],
      public: true,
      strain: text.strain,
      burst: text.burst,
    });
  }
  const supportId = `${womanId}-support`;
  const supportText = textFor(supportId);
  GARMENTS.push({
    id: supportId,
    womanId,
    name: SUPPORT[womanId],
    fitsThrough: 8,
    price: 100,
    shop: 'loom',
    public: false,
    slot: 'support',
    strain: supportText.strain,
    burst: supportText.burst,
  });
}

GARMENTS.push({
  id: 'player-shirt',
  womanId: null,
  name: 'Your shirt',
  fitsThrough: 99,
  price: 0,
  shop: null,
  public: false,
  strain: 'Your shirt strains across a belly it was never cut for.',
  burst: 'Your shirt gives up and stays a borrowed scrap.',
});

export const GARMENT_MAP = Object.fromEntries(GARMENTS.map((garment) => [garment.id, garment]));

export function ensureCustom(record) {
  if (!record?.id || GARMENT_MAP[record.id]) return;
  const donor = GARMENT_MAP[`${record.womanId}-12`] || {};
  const garment = {
    id: record.id,
    womanId: record.womanId,
    name: record.name,
    fitsThrough: record.fitsThrough,
    price: 200,
    shop: 'loom',
    public: true,
    custom: true,
    strain: donor.strain || 'The custom cloth pulls and still holds.',
    burst: donor.burst || 'The custom seam opens along her side.',
  };
  GARMENTS.push(garment);
  GARMENT_MAP[record.id] = garment;
}

export function garmentsFor(womanId, { stageScale = 16, support = false } = {}) {
  return GARMENTS.filter((garment) => {
    if (garment.womanId !== womanId) return false;
    if (garment.slot === 'support') return support;
    if (stageScale < 16 && garment.fitsThrough > 12) return false;
    return true;
  });
}
