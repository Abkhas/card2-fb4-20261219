// Generates game/src/cards.js: 144 two-ended stitch cards, with hand-tuned first thirteen.
import { writeFileSync } from 'node:fs';

const SUIT_NAMES = ['Indigo', 'Madder', 'Saffron', 'Verdigris', 'Violet'];
const PREFIX = ['Storm', 'Loom', 'Sky', 'Dusk', 'Rain', 'Hail', 'Gale', 'Ember', 'Frost', 'Mist', 'Star', 'Thorn'];
const SUFFIX = ['Knot', 'Lash', 'Stitch', 'Seam', 'Bolt', 'Weave', 'Thread', 'Spool', 'Needle', 'Shuttle', 'Tassel', 'Patch'];

const overrides = {
  0: { name: 'Storm Knot', suit: 0, cost: 2, value: 6, flipSuit: 1, flipValue: 4, effect: { type: 'chain', n: 3 } },
  1: { name: 'Loom Stitch', suit: 2, cost: 1, value: 3, flipSuit: 3, flipValue: 5, effect: null },
  2: { name: 'Sky Bolt', suit: 2, cost: 2, value: 7, flipSuit: 0, flipValue: 4, effect: { type: 'draw', n: 1 } },
  3: { name: 'Dusk Weave', suit: 0, cost: 2, value: 6, flipSuit: 4, flipValue: 3, effect: null },
  4: { name: 'Rain Patch', suit: 1, cost: 2, value: 5, flipSuit: 0, flipValue: 3, effect: null },
  5: { name: 'Hail Seam', suit: 2, cost: 1, value: 2, flipSuit: 3, flipValue: 4, effect: null },
  6: { name: 'Gale Tassel', suit: 3, cost: 3, value: 9, flipSuit: 4, flipValue: 5, effect: { type: 'chain', n: 2 } },
  7: { name: 'Ember Knot', suit: 1, cost: 2, value: 6, flipSuit: 0, flipValue: 4, effect: null },
  8: { name: 'Frost Lash', suit: 2, cost: 2, value: 5, flipSuit: 3, flipValue: 3, effect: null },
  9: { name: 'Mist Stitch', suit: 3, cost: 2, value: 7, flipSuit: 0, flipValue: 5, effect: null },
  10: { name: 'Star Seam', suit: 4, cost: 3, value: 8, flipSuit: 1, flipValue: 4, effect: null },
  11: { name: 'Thorn Bolt', suit: 0, cost: 2, value: 7, flipSuit: 2, flipValue: 4, effect: null },
  12: { name: 'Cloud Spool', suit: 4, cost: 1, value: 4, flipSuit: 2, flipValue: 6, effect: { type: 'spool', n: 1 } },
};

const COST_PATTERN = [1, 2, 2, 1, 2, 3, 1, 2, 1, 3, 2, 1];
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

function effectFor(cost, i) {
  const k = i % 10;
  if (cost === 1) {
    if (k === 0 || k === 7) return { type: 'edge', n: 1 };
    if (k === 1 || k === 8) return { type: 'draw', n: 1 };
    if (k === 2) return { type: 'spool', n: 1 };
    if (k === 3) return { type: 'mend', n: 2 };
    if (k === 4) return { type: 'sting', n: 2 };
    if (k === 5) return { type: 'chain', n: 2 };
    return null;
  }
  if (cost === 2) {
    if (k === 0 || k === 7) return { type: 'edge', n: 1 };
    if (k === 1) return { type: 'edge', n: 2 };
    if (k === 2) return { type: 'draw', n: 1 };
    if (k === 3) return { type: 'mend', n: 3 };
    if (k === 4) return { type: 'sting', n: 3 };
    if (k === 5) return { type: 'chain', n: 2 };
    if (k === 6) return { type: 'spool', n: 1 };
    if (k === 8) return { type: 'sting', n: 2 };
    return null;
  }
  if (k === 0 || k === 5) return { type: 'edge', n: 2 };
  if (k === 1) return { type: 'chain', n: 3 };
  if (k === 2) return { type: 'sting', n: 4 };
  if (k === 3) return { type: 'mend', n: 4 };
  if (k === 4) return { type: 'draw', n: 2 };
  if (k === 6) return { type: 'chain', n: 2 };
  if (k === 7) return { type: 'sting', n: 3 };
  if (k === 8) return { type: 'spool', n: 2 };
  return null;
}

const usedNames = new Set();
const cards = [];
for (let i = 0; i < 144; i += 1) {
  let card;
  if (overrides[i]) {
    card = { ...overrides[i] };
  } else {
    const suit = i % 5;
    const cost = COST_PATTERN[i % 12];
    const value = cost === 1 ? 2 + ((i * 3) % 4) : cost === 2 ? 4 + ((i * 5) % 4) : 6 + ((i * 7) % 4);
    const flipValue = clamp(10 - value + ((i % 3) - 1), 1, 9);
    const flipSuit = i % 2 === 0 ? suit : (suit + 1 + (i % 4)) % 5;
    card = { name: '', suit, cost, value, flipSuit, flipValue, effect: effectFor(cost, i) };
  }
  if (!card.name) {
    let name = '';
    for (let tries = 0; tries < 12; tries += 1) {
      const p = PREFIX[(i + tries) % 12];
      const s = SUFFIX[Math.floor(i / 12) % 12];
      name = `${p} ${s}`;
      if (!usedNames.has(name)) break;
    }
    if (usedNames.has(name)) {
      for (let t = 0; t < 144; t += 1) {
        const candidate = `${PREFIX[(i + t) % 12]} ${SUFFIX[(Math.floor(i / 12) + t) % 12]}`;
        if (!usedNames.has(candidate)) { name = candidate; break; }
      }
    }
    if (usedNames.has(name)) {
      let n = 2;
      while (usedNames.has(`${name} ${'II'.repeat(n - 1)}`)) n += 1;
      name = `${name} ${'II'.repeat(n - 1)}`;
    }
    card.name = name;
  }
  usedNames.add(card.name);
  const id = `c${String(i + 1).padStart(3, '0')}`;
  cards.push({
    id,
    name: card.name,
    suit: card.suit,
    value: card.value,
    cost: card.cost,
    flipSuit: card.flipSuit,
    flipValue: card.flipValue,
    effect: card.effect,
  });
}

const lines = [];
lines.push('// The 144-card Sky Deck. Every card has two ends: (suit, value) and (flipSuit, flipValue).');
lines.push('// effect is one of edge, chain, draw, spool, mend, sting, or null. Cost is paid in Thread.');
lines.push('export const CARDS = [');
for (const c of cards) {
  const eff = c.effect ? `{ type: '${c.effect.type}', n: ${c.effect.n} }` : 'null';
  lines.push(`  { id: '${c.id}', name: '${c.name}', suit: ${c.suit}, value: ${c.value}, cost: ${c.cost}, flipSuit: ${c.flipSuit}, flipValue: ${c.flipValue}, effect: ${eff} },`);
}
lines.push('];');
lines.push('');
lines.push('export const CARD_BY_ID = Object.fromEntries(CARDS.map((card) => [card.id, card]));');
lines.push('');
lines.push('export function cardById(id) {');
lines.push('  return CARD_BY_ID[id];');
lines.push('}');
lines.push('');
lines.push('export function cardEnd(card, end) {');
lines.push('  return end === 1 ? { suit: card.flipSuit, value: card.flipValue } : { suit: card.suit, value: card.value };');
lines.push('}');
lines.push('');
lines.push('export function effectLabel(effect) {');
lines.push("  if (!effect) return '';");
lines.push("  const names = { edge: 'EDGE', chain: 'CHAIN', draw: 'DRAW', spool: 'SPOOL', mend: 'MEND', sting: 'STING' };");
lines.push("  return `${names[effect.type]} +${effect.n}`;");
lines.push('}');
lines.push('');
writeFileSync('game/src/cards.js', lines.join('\n'));
console.log('wrote game/src/cards.js', cards.length, 'cards');
