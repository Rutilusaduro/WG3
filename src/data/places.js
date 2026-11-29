export const PLACES = [
  { id: 'shelf', name: 'Second Shelf', womanId: 'mira', slot: 'evening', blurb: 'A cafe after the thesis. Pastry has to go somewhere.' },
  { id: 'preserve', name: 'River gate', womanId: 'june', slot: 'afternoon', blurb: 'Cedar, a truck, and the woman who keeps the ridge.' },
  { id: 'cazuela', name: 'Cazuela', womanId: 'rosa', slot: 'evening', blurb: 'A kitchen that feeds people as a way to say stay.' },
  { id: 'orbit', name: 'Low Orbit', womanId: 'sable', slot: 'evening', blurb: 'Gold, velvet, and a host who will not be a secret.' },
  { id: 'helix', name: 'Helix atrium', womanId: 'liora', slot: 'afternoon', blurb: 'The lab that writes appetite down and then asks consent.' },
  { id: 'apartment', name: 'Your apartment', womanId: null, slot: 'evening', blurb: 'The rooms you actually sleep in.' },
  { id: 'signal', name: 'River Signal', womanId: null, slot: 'evening', blurb: 'The evening desk. Nessa Quill reads the district at the size it has become.' },
  { id: 'tram', name: 'Tram stop', womanId: null, slot: 'morning', blurb: 'The morning bar. Petra Lang, 41, takes it at the size the district has reached.' },
];

export const PLACE_MAP = Object.fromEntries(PLACES.map((place) => [place.id, place]));
