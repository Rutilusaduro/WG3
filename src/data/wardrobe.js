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

const ALTS = {
  mira: {
    2: ['Library blouse and a long skirt', 'Cream sweater, buttons to the throat'],
    4: ['Striped shirt, honest hem', 'Soft skirt and a short jacket'],
    6: ['Button-front day dress', 'Cafe black, short sleeves'],
    8: ['Reading cardigan, ties not buttons', 'Charcoal skirt, deep waist'],
    10: ['House sweater, long and loose', 'Quilted robe for the desk'],
    12: ['Scholar wrap, heavy knit', 'Second membrane, plain black'],
    14: ['Split cardigan, no hope of buttons', 'Lap blanket cut as a dress'],
    16: ['Reading sling and a cover', 'Full cover, ivory, for the platform'],
  },
  sable: {
    2: ['Column dress, no gold', 'Silk shirt, throat open'],
    4: ['Bias slip, already arguing', 'Black trousers, gold seam'],
    6: ['Hostess sheath, reinforced', 'Lounge silk, deep neck'],
    8: ['Gold robe, short tie', 'Velvet set, two sizes honest'],
    10: ['Receiving caftan', 'Black drape, gold clasps'],
    12: ['Sheath and sling', 'Stage wrap, open hip'],
    14: ['Platform gown, structural', 'After-hours black, no zipper'],
    16: ['Broadcast membrane, gold stays', 'Throne silk, split for the seat'],
  },
  june: {
    2: ['Trail shirt and shorts', 'Wool layer, honest belt'],
    4: ['Creek flannel', 'Work denim, let out'],
    6: ['Cabin sweats', 'Rain shell, soft belly'],
    8: ['Gate sweater', 'Night flannel, no belt'],
    10: ['Quilted vest, open', 'Rest sweats, wide leg'],
    12: ['Storm coat, unbuttoned', 'Bed flannel, blanket weight'],
    14: ['Chair coat', 'Porch quilt, sleeves'],
    16: ['Rest quilt', 'Cabin cover, no closures'],
  },
  liora: {
    2: ['Blouse, measured', 'Clinic sweater, small'],
    4: ['Cardigan over the data', 'Trousers she charted'],
    6: ['Knit shell, lab gray', 'Soft coat, no buttons'],
    8: ['Cape, shorter than her notes', 'Study sweater, true size'],
    10: ['Drape for the chair', 'Sensor shirt, open placket'],
    12: ['Lab membrane, matte', 'Robe for the overnight'],
    14: ['Open coat, structural', 'Chair cover, clinical gray'],
    16: ['Full sensor cover', 'Study membrane, unashamed'],
  },
  rosa: {
    2: ['Market dress', 'Whites, still crisp'],
    4: ['Let-out blacks, no apron', 'Tomato-red shirt'],
    6: ['Stretch dress, flour-proof', 'Apron over a soft tee'],
    8: ['Terracotta skirt, the high waist gone', 'Kitchen sweater'],
    10: ['Panel dress, ties', 'Cook wrap, short'],
    12: ['Low wrap, stove height', 'Festival blouse, huge'],
    14: ['Seat drape, terracotta', 'Night kitchen robe'],
    16: ['Throne cover, red', 'Feast wrap, open front'],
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
      cut: 'primary',
      strain: text.strain,
      burst: text.burst,
    });
    for (const [index, name] of (ALTS[womanId]?.[size] || []).entries()) {
      const letter = index === 0 ? 'b' : 'c';
      GARMENTS.push({
        id: `${id}${letter}`,
        womanId,
        name,
        fitsThrough: size,
        price: PRICE[size] + (index + 1) * 6,
        shop: SHOP[size],
        public: true,
        cut: 'alt',
        strain: `${name} pulls, and the pull is the news of this size. The seam is choosing a side.`,
        burst: `${name} opens. The size you bought is the size that failed. Nothing about her changes to save it.`,
      });
    }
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
