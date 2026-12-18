// 36 Sky Pacts: three are offered each turn. Take one and pay its Thread cost, or refuse them all
// and Sef mends 2 life. Every pact shows cost, effect and the refusal loss.
export const CONTRACTS = [
  { id: 'p01', name: 'Fair Wind', cost: 1, effect: { type: 'draw', n: 1 }, refuse: 2 },
  { id: 'p02', name: 'Open Loom', cost: 1, effect: { type: 'draw', n: 1 }, refuse: 2 },
  { id: 'p03', name: 'Bright Spool', cost: 1, effect: { type: 'draw', n: 1 }, refuse: 2 },
  { id: 'p04', name: 'Clear Sky', cost: 2, effect: { type: 'draw', n: 2 }, refuse: 2 },
  { id: 'p05', name: 'Long Shuttle', cost: 2, effect: { type: 'draw', n: 2 }, refuse: 2 },
  { id: 'p06', name: 'Wide Warp', cost: 2, effect: { type: 'draw', n: 2 }, refuse: 2 },
  { id: 'p07', name: 'Star Chart', cost: 3, effect: { type: 'draw', n: 3 }, refuse: 2 },
  { id: 'p08', name: 'Storm Glass', cost: 3, effect: { type: 'draw', n: 3 }, refuse: 2 },
  { id: 'p09', name: 'Sky Ledger', cost: 2, effect: { type: 'draw', n: 2 }, refuse: 2 },

  { id: 'p10', name: 'Gold Thread', cost: 1, effect: { type: 'spool', n: 1 }, refuse: 2 },
  { id: 'p11', name: 'Quick Knot', cost: 1, effect: { type: 'spool', n: 1 }, refuse: 2 },
  { id: 'p12', name: 'Warm Spool', cost: 1, effect: { type: 'spool', n: 1 }, refuse: 2 },
  { id: 'p13', name: 'Twin Bobbin', cost: 2, effect: { type: 'spool', n: 2 }, refuse: 2 },
  { id: 'p14', name: 'Deep Well', cost: 2, effect: { type: 'spool', n: 2 }, refuse: 2 },
  { id: 'p15', name: 'Rich Seam', cost: 2, effect: { type: 'spool', n: 2 }, refuse: 2 },
  { id: 'p16', name: 'Flood Loom', cost: 3, effect: { type: 'spool', n: 3 }, refuse: 2 },
  { id: 'p17', name: 'Full Skein', cost: 3, effect: { type: 'spool', n: 3 }, refuse: 2 },
  { id: 'p18', name: 'Bright Coil', cost: 2, effect: { type: 'spool', n: 2 }, refuse: 2 },

  { id: 'p19', name: 'Soft Patch', cost: 1, effect: { type: 'mend', n: 2 }, refuse: 2 },
  { id: 'p20', name: 'Warm Darn', cost: 1, effect: { type: 'mend', n: 2 }, refuse: 2 },
  { id: 'p21', name: 'Calm Stitch', cost: 2, effect: { type: 'mend', n: 4 }, refuse: 2 },
  { id: 'p22', name: 'Hearth Seam', cost: 2, effect: { type: 'mend', n: 4 }, refuse: 2 },
  { id: 'p23', name: "Mender's Hand", cost: 3, effect: { type: 'mend', n: 6 }, refuse: 2 },
  { id: 'p24', name: 'Quiet Mending', cost: 3, effect: { type: 'mend', n: 6 }, refuse: 2 },

  { id: 'p25', name: 'Sharp Needle', cost: 1, effect: { type: 'sting', n: 2 }, refuse: 2 },
  { id: 'p26', name: 'Pin Prick', cost: 1, effect: { type: 'sting', n: 2 }, refuse: 2 },
  { id: 'p27', name: 'Red Lash', cost: 2, effect: { type: 'sting', n: 4 }, refuse: 2 },
  { id: 'p28', name: 'Thorn Cast', cost: 2, effect: { type: 'sting', n: 4 }, refuse: 2 },
  { id: 'p29', name: 'Storm Strike', cost: 3, effect: { type: 'sting', n: 6 }, refuse: 2 },
  { id: 'p30', name: 'Sky Wound', cost: 3, effect: { type: 'sting', n: 6 }, refuse: 2 },

  { id: 'p31', name: 'Hush Cloak', cost: 1, effect: { type: 'ward', n: 2 }, refuse: 2 },
  { id: 'p32', name: 'Calm Weave', cost: 1, effect: { type: 'ward', n: 2 }, refuse: 2 },
  { id: 'p33', name: 'Shelter Seam', cost: 2, effect: { type: 'ward', n: 4 }, refuse: 2 },
  { id: 'p34', name: 'Cloud Guard', cost: 2, effect: { type: 'ward', n: 4 }, refuse: 2 },
  { id: 'p35', name: 'Storm Roof', cost: 3, effect: { type: 'ward', n: 6 }, refuse: 2 },
  { id: 'p36', name: 'Sky Canopy', cost: 3, effect: { type: 'ward', n: 6 }, refuse: 2 },
];

export const CONTRACT_BY_ID = Object.fromEntries(CONTRACTS.map((contract) => [contract.id, contract]));

export function contractLabel(contract) {
  const names = { draw: 'DRAW', spool: 'SPOOL', mend: 'MEND', sting: 'STING', ward: 'WARD' };
  return `${names[contract.effect.type]} +${contract.effect.n}`;
}
