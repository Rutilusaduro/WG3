export const DATE_META = {
  mira: {
    shelf: { tier: 'first', place: 'shelf', duringWork: true },
    library: { tier: 'regular', place: 'street' },
    bakery: { tier: 'regular', place: 'street' },
    fitting: { tier: 'regular', place: 'street' },
    couch: { tier: 'regular', place: 'apartment', home: true },
    'platform-night': { tier: 'late', place: 'apartment', home: true },
  },
  sable: {
    vip: { tier: 'first', place: 'orbit', duringWork: true },
    dance: { tier: 'regular', place: 'orbit' },
    penthouse: { tier: 'regular', place: 'orbit', home: true },
    shoot: { tier: 'regular', place: 'street' },
    immersion: { tier: 'regular', place: 'orbit' },
    court: { tier: 'late', place: 'orbit' },
  },
  june: {
    ridge: { tier: 'first', place: 'preserve' },
    lake: { tier: 'regular', place: 'preserve' },
    cabin: { tier: 'regular', place: 'apartment', home: true },
    supply: { tier: 'regular', place: 'preserve' },
    porch: { tier: 'regular', place: 'preserve', home: true },
    transfer: { tier: 'late', place: 'apartment', home: true },
  },
  liora: {
    'lab-tour': { tier: 'first', place: 'helix', duringWork: true },
    'trial-dinner': { tier: 'regular', place: 'street' },
    'overnight-obs': { tier: 'regular', place: 'helix' },
    apartment: { tier: 'regular', place: 'apartment', home: true },
    protocol: { tier: 'regular', place: 'helix' },
    dictation: { tier: 'late', place: 'apartment', home: true },
  },
  rosa: {
    market: { tier: 'first', place: 'street' },
    lesson: { tier: 'regular', place: 'cazuela', home: true },
    tasting: { tier: 'regular', place: 'cazuela', duringWork: true },
    sunday: { tier: 'regular', place: 'cazuela', home: true },
    catering: { tier: 'regular', place: 'street' },
    throne: { tier: 'late', place: 'cazuela', home: true },
  },
};

export const DATE_LOCKS_16 = {
  'mira:shelf': (w) => (w.stage >= 12 ? 'The stairs and the half-door have retired her from closing. She does inventory from home now.' : null),
  'mira:library': (w) => (w.stage >= 9 ? 'The library chairs and the walks between them have become a kind of no.' : null),
  'mira:bakery': (w) => (w.stage >= 13 ? 'The back step and the heat are too much. She asks the baker to send a box instead.' : null),
  'mira:fitting': (w) => {
    if (w.stage < 3) return 'Nothing she owns is fighting her yet. Give it time, or a few more tarts.';
    if (w.stage >= 13) return 'She fits at home now. The shop mirrors are a commute she won’t make.';
    return null;
  },
  'mira:platform-night': (w) => (w.stage < 12 ? 'She is not housebound. Ask her out into the city while she still wants the city.' : null),
  'sable:vip': (w) => (w.stage >= 16 ? 'She receives in the back room. The booth has been retired with honors.' : null),
  'sable:court': (w) => (w.stage < 10 ? 'She is still mobile enough to come to you. Let her. Court is for later.' : null),
  'june:lake': (w) => (w.stage >= 10 ? 'The shore path is too much. She will sit with a picture of the lake and a real meal instead.' : null),
  'june:supply': (w) => (w.stage >= 12 ? 'The store is aisles and standing. She sends a list. You can still cook it at her place.' : null),
  'june:transfer': (w) => (w.stage < 10 ? 'She can still meet you in the world. Don’t put her in a care day early.' : null),
  'rosa:market': (w) => (w.stage >= 10 ? 'The aisles are a young woman’s game. She’ll send a list and cook through you.' : null),
  'rosa:lesson': (w) => (w.stage >= 12 ? 'She teaches from the chair now. Same lesson. Less standing. Ask for Sunday at home.' : null),
  'rosa:catering': (w) => (w.stage >= 9 ? 'She sends the crew. Her body stays with the restaurant, and with you.' : null),
  'liora:dictation': (w) => (w.stage < 9 ? 'She can still reach her own keyboard. Let her. The dictation nights are for later.' : null),
};
