// Generates game/src/rivals.js: 12 rival weavers with openings, 12-stitch patterns and passives.
import { writeFileSync } from 'node:fs';
import { CARDS } from '../game/src/cards.js';

const LANE = ['WARP', 'WEFT', 'FRINGE'];

function findCard(suit, value, used) {
  const candidates = [];
  for (const card of CARDS) {
    for (let end = 0; end < 2; end += 1) {
      const s = end === 0 ? card.suit : card.flipSuit;
      const v = end === 0 ? card.value : card.flipValue;
      if (s !== suit || v !== value) continue;
      const eff = card.effect;
      if (eff && !['chain', 'edge'].includes(eff.type)) continue;
      const score = eff === null ? 0 : eff.type === 'chain' ? 1 : eff.n <= 1 ? 2 : 9;
      if (score >= 9) continue;
      candidates.push({ card: card.id, end, score, key: `${card.id}:${end}` });
    }
  }
  candidates.sort((a, b) => a.score - b.score || a.key.localeCompare(b.key));
  const fresh = candidates.find((c) => !used.has(c.key));
  return fresh || candidates[0] || null;
}

const specs = [
  {
    id: 'sef', name: 'Weaver Sef', epithet: 'The Thunder-Handed', life: 43,
    passives: [{ type: 'everyThird', n: 2 }], passiveText: 'Every 3rd stitch +2',
    look: { cloak: '#274a9c', trim: '#ffc84a', skin: '#f1c7a1', hair: '#1b2148', hat: 'crown', eye: '#ffe08a' },
    opening: [['c005', 0], ['c006', 0], ['c007', 0]],
    pattern: [
      ['c008', 0, 0], ['c009', 1, 0], ['c010', 2, 0], ['c011', 1, 0], ['c012', 0, 0], ['c020', 2, 0],
      ['c005', 0, 0], ['c009', 1, 0], ['c007', 2, 0], ['c008', 0, 0], ['c010', 1, 0], ['c011', 2, 0],
    ],
  },
  {
    id: 'oona', name: 'Oona', epithet: 'The Loom-Witch', life: 50,
    passives: [{ type: 'mendTurn', n: 2 }], passiveText: 'Mends 2 each turn',
    look: { cloak: '#6b3fa0', trim: '#7ef0cf', skin: '#f6d3b3', hair: '#2a1a40', hat: 'hood', eye: '#c7ffe9' },
  },
  {
    id: 'bram', name: 'Bram', epithet: 'The Gale-Tailor', life: 54,
    passives: [{ type: 'laneBonus', lane: 0, n: 2 }], passiveText: 'Warp stitches +2',
    look: { cloak: '#1f6f8b', trim: '#ffd166', skin: '#d9a47a', hair: '#3b2a1f', hat: 'cap', eye: '#ffe6a3' },
  },
  {
    id: 'ysolde', name: 'Ysolde', epithet: 'The Rain-Singer', life: 58,
    passives: [{ type: 'laneBonus', lane: 1, n: 2 }], passiveText: 'Weft stitches +2',
    look: { cloak: '#0d8a86', trim: '#ffe08a', skin: '#f7d7bd', hair: '#c96f3b', hat: 'bun', eye: '#fff2b8' },
  },
  {
    id: 'tarn', name: 'Tarn', epithet: 'The Fringe-Keeper', life: 62,
    passives: [{ type: 'laneBonus', lane: 2, n: 2 }], passiveText: 'Fringe stitches +2',
    look: { cloak: '#8a3b3b', trim: '#ffb15e', skin: '#c98d63', hair: '#2c1b1b', hat: 'hood', eye: '#ffd08a' },
  },
  {
    id: 'nix', name: 'Nix', epithet: 'The Static-Spinner', life: 66,
    passives: [{ type: 'counterBonus', n: 1 }], passiveText: 'Her counters give +3',
    look: { cloak: '#3b3fa8', trim: '#ffd84a', skin: '#e7b98e', hair: '#f2e6c8', hat: 'spikes', eye: '#fff09a' },
  },
  {
    id: 'orla', name: 'Orla', epithet: 'The Cloud-Surgeon', life: 70,
    passives: [{ type: 'armor', n: 2 }], passiveText: 'Your storm −2 each turn',
    look: { cloak: '#4d7fb5', trim: '#d6f3ff', skin: '#f3d5c0', hair: '#d9e8f5', hat: 'halo', eye: '#e8fbff' },
  },
  {
    id: 'pell', name: 'Pell', epithet: 'The Dusk-Weaver', life: 74,
    passives: [{ type: 'everyThird', n: 3 }], passiveText: 'Every 3rd stitch +3',
    look: { cloak: '#b85a2a', trim: '#ffd166', skin: '#e8b48a', hair: '#3a1e2e', hat: 'cap', eye: '#ffe6a3' },
  },
  {
    id: 'quill', name: 'Quill', epithet: 'The Storm-Scribe', life: 78,
    passives: [{ type: 'chainBonus', n: 2 }], passiveText: 'Her chain bonus +2',
    look: { cloak: '#e6d7b0', trim: '#2a2f58', skin: '#e9c3a0', hair: '#26243a', hat: 'plume', eye: '#2a2f58' },
  },
  {
    id: 'rook', name: 'Rook', epithet: 'The Hail-Mender', life: 82,
    passives: [{ type: 'mendTurn', n: 3 }], passiveText: 'Mends 3 each turn',
    look: { cloak: '#1f5a4a', trim: '#b7f0d0', skin: '#b9805c', hair: '#1b2a26', hat: 'hood', eye: '#c8ffe2' },
  },
  {
    id: 'sable', name: 'Sable', epithet: 'The Night-Stitcher', life: 88,
    passives: [{ type: 'allBonus', n: 1 }], passiveText: 'All her stitches +1',
    look: { cloak: '#2a2440', trim: '#c59bff', skin: '#d9b8d0', hair: '#0f0c1c', hat: 'crown', eye: '#e3c8ff' },
  },
  {
    id: 'vey', name: 'Vey', epithet: 'The Sky-Queen', life: 96,
    passives: [{ type: 'allBonus', n: 1 }, { type: 'armor', n: 1 }], passiveText: 'All her stitches +1 · Your storm −1',
    look: { cloak: '#b98a2a', trim: '#fff3d2', skin: '#f6dcc2', hair: '#f5f0e0', hat: 'halo', eye: '#ffffff' },
  },
];

const rivals = [];
for (let r = 0; r < specs.length; r += 1) {
  const spec = specs[r];
  let opening;
  let pattern;
  if (spec.opening) {
    opening = spec.opening.map(([card, end]) => ({ card, end }));
    pattern = spec.pattern.map(([card, lane, end]) => ({ card, lane, end }));
  } else {
    const used = new Set();
    const suits = [1, 3, 0, 4, 2, 3, 1, 0, 4, 2, 1, 3];
    const lanes = [0, 1, 2, 1, 0, 2, 1, 0, 2, 1, 0, 2];
    const pick = (suit, value) => {
      let hit = findCard(suit, value, used);
      if (!hit) hit = findCard(suit, 5, used) || findCard(suit, 7, used);
      if (hit) used.add(`${hit.card}:${hit.end}`);
      return hit;
    };
    opening = [];
    for (let lane = 0; lane < 3; lane += 1) {
      const suit = suits[(lane + r * 2) % suits.length];
      const value = lane === 0 ? 5 : lane === 1 ? 4 : 6;
      const hit = pick(suit, value);
      opening.push({ card: hit.card, end: hit.end });
    }
    pattern = [];
    for (let k = 0; k < 12; k += 1) {
      const suit = suits[(k + r * 3) % suits.length];
      const lane = lanes[(k + r) % lanes.length];
      let value = 5 + ((r + k * 2) % 3);
      if (suit === 2 && value === 6) value = 5;
      const hit = pick(suit, value);
      pattern.push({ card: hit.card, lane, end: hit.end });
    }
  }
  rivals.push({
    id: spec.id,
    name: spec.name,
    epithet: spec.epithet,
    life: spec.life,
    passives: spec.passives,
    passiveText: spec.passiveText,
    look: spec.look,
    opening,
    pattern,
  });
}

const lines = [];
lines.push('// The 12 rival weavers of the Sky Ladder. Each has an opening stitch in all three lanes,');
lines.push('// a 12-card NEXT/THEN pattern, a passive rule and a procedural portrait look.');
lines.push('export const RIVALS = [');
for (const r of rivals) {
  lines.push('  {');
  lines.push(`    id: '${r.id}', name: '${r.name}', epithet: '${r.epithet}', life: ${r.life},`);
  lines.push(`    passives: ${JSON.stringify(r.passives)}, passiveText: '${r.passiveText.replace(/'/g, "\\'")}',`);
  lines.push(`    look: ${JSON.stringify(r.look)},`);
  lines.push(`    opening: [${r.opening.map((o) => `{ card: '${o.card}', end: ${o.end} }`).join(', ')}],`);
  lines.push('    pattern: [');
  for (let i = 0; i < r.pattern.length; i += 4) {
    const chunk = r.pattern.slice(i, i + 4).map((p) => `{ card: '${p.card}', lane: ${p.lane}, end: ${p.end} }`).join(', ');
    lines.push(`      ${chunk},`);
  }
  lines.push('    ],');
  lines.push('  },');
}
lines.push('];');
lines.push('');
lines.push('export function passiveLabel(passive) {');
lines.push("  if (passive.type === 'everyThird') return `Every 3rd stitch +${passive.n}`;");
lines.push("  if (passive.type === 'mendTurn') return `Mends ${passive.n} each turn`;");
lines.push("  if (passive.type === 'laneBonus') return `${['WARP', 'WEFT', 'FRINGE'][passive.lane]} stitches +${passive.n}`;");
lines.push("  if (passive.type === 'counterBonus') return `Her counters give +${2 + passive.n}`;");
lines.push("  if (passive.type === 'armor') return `Your storm −${passive.n} each turn`;");
lines.push("  if (passive.type === 'chainBonus') return `Her chain bonus +${passive.n}`;");
lines.push("  if (passive.type === 'allBonus') return `All her stitches +${passive.n}`;");
lines.push("  return '';");
lines.push('}');
lines.push('');
writeFileSync('game/src/rivals.js', lines.join('\n'));
console.log('wrote game/src/rivals.js', rivals.length, 'rivals');
