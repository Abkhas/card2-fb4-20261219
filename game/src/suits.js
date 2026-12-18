// The five sky-threads, their colours and shapes, and the counter cycle.
// Each suit beats the next one in the ring: Indigo > Madder > Saffron > Verdigris > Violet > Indigo.
export const SUITS = [
  { id: 'indigo', name: 'Indigo', color: '#3d5bff', light: '#dce2ff', dark: '#18246e', shape: 'diamond' },
  { id: 'madder', name: 'Madder', color: '#e5484d', light: '#ffe0d9', dark: '#7a1f2b', shape: 'triangle' },
  { id: 'saffron', name: 'Saffron', color: '#f2a51f', light: '#fff0c9', dark: '#7a4c08', shape: 'star' },
  { id: 'verdigris', name: 'Verdigris', color: '#0fa696', light: '#d2f6ef', dark: '#07564f', shape: 'hexagon' },
  { id: 'violet', name: 'Violet', color: '#9b5de5', light: '#eadcff', dark: '#4b247e', shape: 'moon' },
];

/** BEATS[a] is the suit index that a beats. */
export const BEATS = [1, 2, 3, 4, 0];

/** COUNTER_OF[a] is the suit index that beats a. */
export const COUNTER_OF = [4, 0, 1, 2, 3];

export function beats(a, b) {
  return BEATS[a] === b;
}

export function counterSuit(suit) {
  return COUNTER_OF[suit];
}

export function suitName(suit) {
  return SUITS[suit].name;
}
