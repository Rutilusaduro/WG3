export const PLACES = [
  { id: 'shelf', name: 'Second Shelf', womanId: 'mira', slot: 'evening', blurb: 'Cafe. Evening shift.' },
  { id: 'preserve', name: 'River gate', womanId: 'june', slot: 'afternoon', blurb: 'June’s gate. Afternoons.' },
  { id: 'cazuela', name: 'Cazuela', womanId: 'rosa', slot: 'evening', blurb: 'Rosa’s kitchen. Evenings.' },
  { id: 'orbit', name: 'Low Orbit', womanId: 'sable', slot: 'evening', blurb: 'Sable’s club. Evenings.' },
  { id: 'helix', name: 'Helix atrium', womanId: 'liora', slot: 'afternoon', blurb: 'Liora’s lab. Afternoons.' },
  { id: 'apartment', name: 'Your apartment', womanId: null, slot: 'evening', blurb: 'Where you sleep.' },
  { id: 'signal', name: 'River Signal', womanId: null, slot: 'evening', blurb: 'Evening desk. Nessa Quill.' },
  { id: 'tram', name: 'Tram stop', womanId: null, slot: 'morning', blurb: 'Morning bar. Petra Lang.' },
];

export const PLACE_MAP = Object.fromEntries(PLACES.map((place) => [place.id, place]));
