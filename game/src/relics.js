// 24 relics. The Apprentice's Thimble is the starting keepsake; one new relic is drafted after each victory.
export const STARTER_RELIC = 'r01';

export const RELICS = [
  { id: 'r01', name: "Apprentice's Thimble", desc: 'Mend 1 life at the start of each turn.', effect: { type: 'mendTurn', n: 1 } },
  { id: 'r02', name: 'Hearty Loom', desc: '+4 max life.', effect: { type: 'maxLife', n: 4 } },
  { id: 'r03', name: 'Oak Shuttle', desc: '+6 max life.', effect: { type: 'maxLife', n: 6 } },
  { id: 'r04', name: 'Sky Anchor', desc: '+8 max life.', effect: { type: 'maxLife', n: 8 } },
  { id: 'r05', name: 'Second Spool', desc: '+1 Thread each turn.', effect: { type: 'thread', n: 1 } },
  { id: 'r06', name: 'Third Spool', desc: '+1 Thread each turn.', effect: { type: 'thread', n: 1 } },
  { id: 'r07', name: 'Storm Bobbin', desc: '+1 Thread each turn.', effect: { type: 'thread', n: 1 } },
  { id: 'r08', name: 'Open Palm', desc: 'Draw 1 extra card when a duel opens.', effect: { type: 'openingDraw', n: 1 } },
  { id: 'r09', name: 'Wide Warp', desc: 'Draw 1 extra card when a duel opens.', effect: { type: 'openingDraw', n: 1 } },
  { id: 'r10', name: 'Deep Pocket', desc: 'Draw 2 extra cards when a duel opens.', effect: { type: 'openingDraw', n: 2 } },
  { id: 'r11', name: 'Indigo Needle', desc: 'Your Indigo cards get EDGE +1.', effect: { type: 'suitEdge', suit: 0, n: 1 } },
  { id: 'r12', name: 'Madder Needle', desc: 'Your Madder cards get EDGE +1.', effect: { type: 'suitEdge', suit: 1, n: 1 } },
  { id: 'r13', name: 'Saffron Needle', desc: 'Your Saffron cards get EDGE +1.', effect: { type: 'suitEdge', suit: 2, n: 1 } },
  { id: 'r14', name: 'Verdigris Needle', desc: 'Your Verdigris cards get EDGE +1.', effect: { type: 'suitEdge', suit: 3, n: 1 } },
  { id: 'r15', name: 'Violet Needle', desc: 'Your Violet cards get EDGE +1.', effect: { type: 'suitEdge', suit: 4, n: 1 } },
  { id: 'r16', name: 'Chain Charm', desc: '+1 CHAIN whenever you hold 2+ lanes.', effect: { type: 'chain', n: 1 } },
  { id: 'r17', name: 'Long Chain', desc: '+1 CHAIN whenever you hold 2+ lanes.', effect: { type: 'chain', n: 1 } },
  { id: 'r18', name: 'Bright Link', desc: '+1 CHAIN whenever you hold 2+ lanes.', effect: { type: 'chain', n: 1 } },
  { id: 'r19', name: 'Counter Bell', desc: 'Your suit counters give +1 more power.', effect: { type: 'counter', n: 1 } },
  { id: 'r20', name: 'Mirror Stitch', desc: 'Your suit counters give +1 more power.', effect: { type: 'counter', n: 1 } },
  { id: 'r21', name: 'Hush Ward', desc: 'Start each turn with WARD 2.', effect: { type: 'ward', n: 2 } },
  { id: 'r22', name: 'Cloud Cloak', desc: 'Start each turn with WARD 3.', effect: { type: 'ward', n: 3 } },
  { id: 'r23', name: 'Hearth Thread', desc: 'Mend 2 life at the start of each turn.', effect: { type: 'mendTurn', n: 2 } },
  { id: 'r24', name: 'Bargain Spool', desc: 'Sky Pacts cost 1 less Thread.', effect: { type: 'pactDiscount', n: 1 } },
];

export const RELIC_BY_ID = Object.fromEntries(RELICS.map((relic) => [relic.id, relic]));
