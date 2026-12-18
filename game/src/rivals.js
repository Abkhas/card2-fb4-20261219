// The 12 rival weavers of the Sky Ladder. Each has an opening stitch in all three lanes,
// a 12-card NEXT/THEN pattern, a passive rule and a procedural portrait look.
export const RIVALS = [
  {
    id: 'sef', name: 'Weaver Sef', epithet: 'The Thunder-Handed', life: 43,
    passives: [{"type":"everyThird","n":2}], passiveText: 'Every 3rd stitch +2',
    look: {"cloak":"#274a9c","trim":"#ffc84a","skin":"#f1c7a1","hair":"#1b2148","hat":"crown","eye":"#ffe08a"},
    opening: [{ card: 'c005', end: 0 }, { card: 'c006', end: 0 }, { card: 'c007', end: 0 }],
    pattern: [
      { card: 'c008', lane: 0, end: 0 }, { card: 'c009', lane: 1, end: 0 }, { card: 'c010', lane: 2, end: 0 }, { card: 'c011', lane: 1, end: 0 },
      { card: 'c012', lane: 0, end: 0 }, { card: 'c020', lane: 2, end: 0 }, { card: 'c005', lane: 0, end: 0 }, { card: 'c009', lane: 1, end: 0 },
      { card: 'c007', lane: 2, end: 0 }, { card: 'c008', lane: 0, end: 0 }, { card: 'c010', lane: 1, end: 0 }, { card: 'c011', lane: 2, end: 0 },
    ],
  },
  {
    id: 'oona', name: 'Oona', epithet: 'The Loom-Witch', life: 50,
    passives: [{"type":"mendTurn","n":2}], passiveText: 'Mends 2 each turn',
    look: {"cloak":"#6b3fa0","trim":"#7ef0cf","skin":"#f6d3b3","hair":"#2a1a40","hat":"hood","eye":"#c7ffe9"},
    opening: [{ card: 'c010', end: 1 }, { card: 'c050', end: 0 }, { card: 'c009', end: 0 }],
    pattern: [
      { card: 'c016', lane: 1, end: 1 }, { card: 'c026', lane: 2, end: 1 }, { card: 'c010', lane: 1, end: 0 }, { card: 'c008', lane: 0, end: 0 },
      { card: 'c026', lane: 2, end: 0 }, { card: 'c020', lane: 1, end: 0 }, { card: 'c086', lane: 0, end: 1 }, { card: 'c005', lane: 2, end: 0 },
      { card: 'c010', lane: 1, end: 0 }, { card: 'c028', lane: 0, end: 1 }, { card: 'c002', lane: 2, end: 1 }, { card: 'c012', lane: 0, end: 0 },
    ],
  },
  {
    id: 'bram', name: 'Bram', epithet: 'The Gale-Tailor', life: 54,
    passives: [{"type":"laneBonus","lane":0,"n":2}], passiveText: 'Warp stitches +2',
    look: {"cloak":"#1f6f8b","trim":"#ffd166","skin":"#d9a47a","hair":"#3b2a1f","hat":"cap","eye":"#ffe6a3"},
    opening: [{ card: 'c009', end: 0 }, { card: 'c006', end: 1 }, { card: 'c008', end: 0 }],
    pattern: [
      { card: 'c037', lane: 2, end: 1 }, { card: 'c004', lane: 1, end: 0 }, { card: 'c050', lane: 0, end: 0 }, { card: 'c068', lane: 2, end: 0 },
      { card: 'c028', lane: 1, end: 1 }, { card: 'c002', lane: 0, end: 1 }, { card: 'c097', lane: 2, end: 1 }, { card: 'c040', lane: 1, end: 1 },
      { card: 'c010', lane: 0, end: 1 }, { card: 'c020', lane: 2, end: 0 }, { card: 'c026', lane: 0, end: 1 }, { card: 'c002', lane: 1, end: 1 },
    ],
  },
  {
    id: 'ysolde', name: 'Ysolde', epithet: 'The Rain-Singer', life: 58,
    passives: [{"type":"laneBonus","lane":1,"n":2}], passiveText: 'Weft stitches +2',
    look: {"cloak":"#0d8a86","trim":"#ffe08a","skin":"#f7d7bd","hair":"#c96f3b","hat":"bun","eye":"#fff2b8"},
    opening: [{ card: 'c005', end: 0 }, { card: 'c008', end: 1 }, { card: 'c016', end: 1 }],
    pattern: [
      { card: 'c009', lane: 1, end: 0 }, { card: 'c037', lane: 0, end: 1 }, { card: 'c040', lane: 2, end: 1 }, { card: 'c050', lane: 1, end: 1 },
      { card: 'c010', lane: 0, end: 0 }, { card: 'c004', lane: 2, end: 0 }, { card: 'c050', lane: 1, end: 0 }, { card: 'c068', lane: 0, end: 0 },
      { card: 'c100', lane: 2, end: 1 }, { card: 'c067', lane: 0, end: 1 }, { card: 'c012', lane: 1, end: 0 }, { card: 'c076', lane: 2, end: 1 },
    ],
  },
  {
    id: 'tarn', name: 'Tarn', epithet: 'The Fringe-Keeper', life: 62,
    passives: [{"type":"laneBonus","lane":2,"n":2}], passiveText: 'Fringe stitches +2',
    look: {"cloak":"#8a3b3b","trim":"#ffb15e","skin":"#c98d63","hair":"#2c1b1b","hat":"hood","eye":"#ffd08a"},
    opening: [{ card: 'c050', end: 0 }, { card: 'c012', end: 1 }, { card: 'c008', end: 0 }],
    pattern: [
      { card: 'c028', lane: 0, end: 1 }, { card: 'c002', lane: 2, end: 1 }, { card: 'c012', lane: 1, end: 0 }, { card: 'c016', lane: 0, end: 1 },
      { card: 'c009', lane: 2, end: 0 }, { card: 'c010', lane: 1, end: 0 }, { card: 'c088', lane: 0, end: 1 }, { card: 'c010', lane: 2, end: 1 },
      { card: 'c020', lane: 0, end: 0 }, { card: 'c026', lane: 1, end: 1 }, { card: 'c005', lane: 2, end: 0 }, { card: 'c010', lane: 1, end: 0 },
    ],
  },
  {
    id: 'nix', name: 'Nix', epithet: 'The Static-Spinner', life: 66,
    passives: [{"type":"counterBonus","n":1}], passiveText: 'Her counters give +3',
    look: {"cloak":"#3b3fa8","trim":"#ffd84a","skin":"#e7b98e","hair":"#f2e6c8","hat":"spikes","eye":"#fff09a"},
    opening: [{ card: 'c005', end: 0 }, { card: 'c006', end: 1 }, { card: 'c008', end: 0 }],
    pattern: [
      { card: 'c020', lane: 2, end: 0 }, { card: 'c009', lane: 1, end: 0 }, { card: 'c002', lane: 0, end: 1 }, { card: 'c037', lane: 2, end: 1 },
      { card: 'c004', lane: 1, end: 0 }, { card: 'c050', lane: 0, end: 0 }, { card: 'c068', lane: 2, end: 0 }, { card: 'c028', lane: 0, end: 1 },
      { card: 'c002', lane: 1, end: 1 }, { card: 'c097', lane: 2, end: 1 }, { card: 'c040', lane: 1, end: 1 }, { card: 'c010', lane: 0, end: 1 },
    ],
  },
  {
    id: 'orla', name: 'Orla', epithet: 'The Cloud-Surgeon', life: 70,
    passives: [{"type":"armor","n":2}], passiveText: 'Your storm −2 each turn',
    look: {"cloak":"#4d7fb5","trim":"#d6f3ff","skin":"#f3d5c0","hair":"#d9e8f5","hat":"halo","eye":"#e8fbff"},
    opening: [{ card: 'c005', end: 0 }, { card: 'c006', end: 1 }, { card: 'c004', end: 0 }],
    pattern: [
      { card: 'c050', lane: 1, end: 1 }, { card: 'c012', lane: 0, end: 0 }, { card: 'c016', lane: 2, end: 1 }, { card: 'c009', lane: 1, end: 0 },
      { card: 'c037', lane: 0, end: 1 }, { card: 'c040', lane: 2, end: 1 }, { card: 'c067', lane: 0, end: 1 }, { card: 'c010', lane: 1, end: 0 },
      { card: 'c001', lane: 2, end: 0 }, { card: 'c050', lane: 1, end: 0 }, { card: 'c068', lane: 0, end: 0 }, { card: 'c100', lane: 2, end: 1 },
    ],
  },
  {
    id: 'pell', name: 'Pell', epithet: 'The Dusk-Weaver', life: 74,
    passives: [{"type":"everyThird","n":3}], passiveText: 'Every 3rd stitch +3',
    look: {"cloak":"#b85a2a","trim":"#ffd166","skin":"#e8b48a","hair":"#3a1e2e","hat":"cap","eye":"#ffe6a3"},
    opening: [{ card: 'c010', end: 1 }, { card: 'c050', end: 0 }, { card: 'c009', end: 0 }],
    pattern: [
      { card: 'c026', lane: 0, end: 1 }, { card: 'c005', lane: 2, end: 0 }, { card: 'c010', lane: 1, end: 0 }, { card: 'c008', lane: 0, end: 0 },
      { card: 'c002', lane: 2, end: 1 }, { card: 'c012', lane: 0, end: 0 }, { card: 'c016', lane: 1, end: 1 }, { card: 'c086', lane: 2, end: 1 },
      { card: 'c010', lane: 1, end: 0 }, { card: 'c028', lane: 0, end: 1 }, { card: 'c026', lane: 2, end: 0 }, { card: 'c020', lane: 1, end: 0 },
    ],
  },
  {
    id: 'quill', name: 'Quill', epithet: 'The Storm-Scribe', life: 78,
    passives: [{"type":"chainBonus","n":2}], passiveText: 'Her chain bonus +2',
    look: {"cloak":"#e6d7b0","trim":"#2a2f58","skin":"#e9c3a0","hair":"#26243a","hat":"plume","eye":"#2a2f58"},
    opening: [{ card: 'c009', end: 0 }, { card: 'c006', end: 1 }, { card: 'c008', end: 0 }],
    pattern: [
      { card: 'c037', lane: 2, end: 1 }, { card: 'c040', lane: 1, end: 1 }, { card: 'c010', lane: 0, end: 1 }, { card: 'c020', lane: 2, end: 0 },
      { card: 'c026', lane: 0, end: 1 }, { card: 'c002', lane: 1, end: 1 }, { card: 'c097', lane: 2, end: 1 }, { card: 'c004', lane: 1, end: 0 },
      { card: 'c050', lane: 0, end: 0 }, { card: 'c068', lane: 2, end: 0 }, { card: 'c028', lane: 1, end: 1 }, { card: 'c002', lane: 0, end: 1 },
    ],
  },
  {
    id: 'rook', name: 'Rook', epithet: 'The Hail-Mender', life: 82,
    passives: [{"type":"mendTurn","n":3}], passiveText: 'Mends 3 each turn',
    look: {"cloak":"#1f5a4a","trim":"#b7f0d0","skin":"#b9805c","hair":"#1b2a26","hat":"hood","eye":"#c8ffe2"},
    opening: [{ card: 'c005', end: 0 }, { card: 'c008', end: 1 }, { card: 'c016', end: 1 }],
    pattern: [
      { card: 'c050', lane: 1, end: 0 }, { card: 'c068', lane: 0, end: 0 }, { card: 'c040', lane: 2, end: 1 }, { card: 'c050', lane: 0, end: 1 },
      { card: 'c012', lane: 1, end: 0 }, { card: 'c076', lane: 2, end: 1 }, { card: 'c009', lane: 1, end: 0 }, { card: 'c037', lane: 0, end: 1 },
      { card: 'c100', lane: 2, end: 1 }, { card: 'c067', lane: 1, end: 1 }, { card: 'c010', lane: 0, end: 0 }, { card: 'c004', lane: 2, end: 0 },
    ],
  },
  {
    id: 'sable', name: 'Sable', epithet: 'The Night-Stitcher', life: 88,
    passives: [{"type":"allBonus","n":1}], passiveText: 'All her stitches +1',
    look: {"cloak":"#2a2440","trim":"#c59bff","skin":"#d9b8d0","hair":"#0f0c1c","hat":"crown","eye":"#e3c8ff"},
    opening: [{ card: 'c050', end: 0 }, { card: 'c012', end: 1 }, { card: 'c008', end: 0 }],
    pattern: [
      { card: 'c028', lane: 0, end: 1 }, { card: 'c010', lane: 2, end: 1 }, { card: 'c020', lane: 0, end: 0 }, { card: 'c009', lane: 1, end: 0 },
      { card: 'c005', lane: 2, end: 0 }, { card: 'c010', lane: 1, end: 0 }, { card: 'c088', lane: 0, end: 1 }, { card: 'c002', lane: 2, end: 1 },
      { card: 'c012', lane: 1, end: 0 }, { card: 'c016', lane: 0, end: 1 }, { card: 'c026', lane: 2, end: 1 }, { card: 'c010', lane: 1, end: 0 },
    ],
  },
  {
    id: 'vey', name: 'Vey', epithet: 'The Sky-Queen', life: 96,
    passives: [{"type":"allBonus","n":1},{"type":"armor","n":1}], passiveText: 'All her stitches +1 · Your storm −1',
    look: {"cloak":"#b98a2a","trim":"#fff3d2","skin":"#f6dcc2","hair":"#f5f0e0","hat":"halo","eye":"#ffffff"},
    opening: [{ card: 'c005', end: 0 }, { card: 'c006', end: 1 }, { card: 'c008', end: 0 }],
    pattern: [
      { card: 'c068', lane: 2, end: 0 }, { card: 'c028', lane: 0, end: 1 }, { card: 'c002', lane: 1, end: 1 }, { card: 'c037', lane: 2, end: 1 },
      { card: 'c040', lane: 1, end: 1 }, { card: 'c010', lane: 0, end: 1 }, { card: 'c020', lane: 2, end: 0 }, { card: 'c009', lane: 1, end: 0 },
      { card: 'c002', lane: 0, end: 1 }, { card: 'c097', lane: 2, end: 1 }, { card: 'c004', lane: 1, end: 0 }, { card: 'c050', lane: 0, end: 0 },
    ],
  },
];

export function passiveLabel(passive) {
  if (passive.type === 'everyThird') return `Every 3rd stitch +${passive.n}`;
  if (passive.type === 'mendTurn') return `Mends ${passive.n} each turn`;
  if (passive.type === 'laneBonus') return `${['WARP', 'WEFT', 'FRINGE'][passive.lane]} stitches +${passive.n}`;
  if (passive.type === 'counterBonus') return `Her counters give +${2 + passive.n}`;
  if (passive.type === 'armor') return `Your storm −${passive.n} each turn`;
  if (passive.type === 'chainBonus') return `Her chain bonus +${passive.n}`;
  if (passive.type === 'allBonus') return `All her stitches +${passive.n}`;
  return '';
}
