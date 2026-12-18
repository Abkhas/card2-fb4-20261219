// Fixed 1024x640 table geometry. Every zone has its own breathing room; nothing overlaps by layout.
export const L = {
  width: 1024,
  height: 640,
  topBar: { x: 0, y: 0, w: 1024, h: 42 },
  rivalZone: { x: 0, y: 42, w: 1024, h: 170 },
  board: { x: 0, y: 212, w: 1024, h: 192 },
  chain: { x: 12, y: 404, w: 1000, h: 36 },
  pacts: { x: 12, y: 440, w: 1000, h: 50 },
  hand: { x: 0, y: 490, w: 1024, h: 150 },

  rival: {
    art: { x: 18, y: 40, w: 184, h: 172 },
    next: { x: 270, y: 48, w: 96, h: 134 },
    then: { x: 378, y: 48, w: 96, h: 134 },
    banner: { x: 196, y: 183, w: 470, h: 24 },
    life: { x: 878, y: 46, w: 132, h: 78 },
    incoming: { x: 878, y: 124, w: 132, h: 62 },
  },

  lanes: [
    { key: 'warp', name: 'WARP', x: 12, y: 212, w: 312, h: 190, rivalCard: { x: 24, y: 242, w: 94, h: 130 }, playerCard: { x: 218, y: 242, w: 94, h: 130 }, medallion: { x: 136, y: 274, w: 66, h: 66 }, status: { x: 20, y: 376, w: 296, h: 22 } },
    { key: 'weft', name: 'WEFT', x: 336, y: 212, w: 352, h: 190, rivalCard: { x: 344, y: 242, w: 94, h: 130 }, playerCard: { x: 590, y: 242, w: 94, h: 130 }, medallion: { x: 442, y: 242, w: 140, h: 140 }, status: { x: 344, y: 376, w: 336, h: 22 } },
    { key: 'fringe', name: 'FRINGE', x: 700, y: 212, w: 312, h: 190, rivalCard: { x: 712, y: 242, w: 94, h: 130 }, playerCard: { x: 906, y: 242, w: 94, h: 130 }, medallion: { x: 824, y: 274, w: 66, h: 66 }, status: { x: 708, y: 376, w: 296, h: 22 } },
  ],

  pactButtons: [
    { x: 12, y: 440, w: 326, h: 50 },
    { x: 349, y: 440, w: 326, h: 50 },
    { x: 686, y: 440, w: 326, h: 50 },
  ],

  handFan: { centerX: 512, centerY: 642, cardW: 112, cardH: 150, spread: 112, arc: 0.075, baseY: 488 },
  dragCard: { w: 150, h: 200 },
  playerLife: { x: 14, y: 548, w: 118, h: 78 },
  playerThread: { x: 14, y: 494, w: 150, h: 48 },
  relicChip: { x: 14, y: 630, w: 190, h: 10 },
  endTurn: { x: 828, y: 562, w: 184, h: 66 },
  hintBtn: { x: 828, y: 522, w: 58, h: 30 },
  undoBtn: { x: 892, y: 522, w: 58, h: 30 },
  flipBtn: { x: 956, y: 522, w: 54, h: 30 },
  titlePlay: { x: 392, y: 488, w: 240, h: 72 },
  victoryNext: { x: 392, y: 548, w: 240, h: 64 },
  defeatRematch: { x: 330, y: 548, w: 190, h: 62 },
  defeatTitle: { x: 536, y: 548, w: 158, h: 62 },
};

export function laneAt(x, y) {
  return L.lanes.findIndex((lane) => x >= lane.x && x <= lane.x + lane.w && y >= lane.y && y <= lane.y + lane.h);
}

export function pointIn(rect, x, y) {
  return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}
