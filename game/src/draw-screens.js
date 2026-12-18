// Title, victory and defeat screens: huge readable words, procedural hero/rival art, real stats,
// the three-relic draft and the honest defeat breakdown.
import { COUNTS } from './catalog.js';
import { CARD_BY_ID, cardEnd } from './cards.js';
import { CONTRACT_BY_ID } from './contracts.js';
import { RELIC_BY_ID } from './relics.js';
import { RIVALS } from './rivals.js';
import { L } from './layout.js';
import { LANE_NAMES } from './scoring.js';
import { SUITS } from './suits.js';
import { COLORS, FONT } from './theme.js';
import {
  drawDefeatArt, drawHeroPortrait, drawLoomArch, drawRivalPortrait, drawSky,
  drawSuitLegend, drawVictoryFlourish,
} from './draw-art.js';
import { drawRelicCard } from './draw-cards.js';
import {
  drawBolt, drawHeart, drawStar, drawSuitIcon, fillRR, fitText, panel, strokeRR, text, wrapText,
} from './draw-utils.js';

export const DRAFT_RECTS = [
  { x: 296, y: 330, w: 128, h: 179 },
  { x: 448, y: 330, w: 128, h: 179 },
  { x: 600, y: 330, w: 128, h: 179 },
];

function gradientText(ctx, str, x, y, size, maxWidth, opts = {}) {
  const fit = fitText(ctx, str, maxWidth, size, { family: FONT.display, weight: '900' });
  const grad = ctx.createLinearGradient(0, y - fit.size, 0, y + fit.size * 0.15);
  grad.addColorStop(0, opts.top || '#fffbe8');
  grad.addColorStop(0.55, opts.mid || '#ffe08a');
  grad.addColorStop(1, opts.bottom || '#f2a51f');
  text(ctx, fit.text, x, y, {
    size: fit.size, family: FONT.display, color: grad, align: 'center', weight: '900',
    stroke: COLORS.ink, strokeWidth: opts.strokeWidth ?? 10,
    shadow: 'rgba(0,0,0,0.35)', shadowX: 4, shadowY: 5,
  });
  return fit;
}

function drawPlayButton(ctx, rect, label, sub, hovered) {
  ctx.save();
  ctx.shadowColor = hovered ? 'rgba(255,224,138,0.85)' : 'rgba(255,200,74,0.5)';
  ctx.shadowBlur = hovered ? 26 : 16;
  const grad = ctx.createLinearGradient(rect.x, rect.y, rect.x, rect.y + rect.h);
  grad.addColorStop(0, hovered ? '#fff0b0' : '#ffe08a');
  grad.addColorStop(1, '#f2a51f');
  fillRR(ctx, rect.x, rect.y, rect.w, rect.h, 16, grad);
  ctx.restore();
  strokeRR(ctx, rect.x, rect.y, rect.w, rect.h, 16, COLORS.ink, 3.5);
  strokeRR(ctx, rect.x + 6, rect.y + 6, rect.w - 12, rect.h - 12, 11, 'rgba(23,26,53,0.35)', 1.6, [7, 5]);
  text(ctx, label, rect.x + rect.w / 2, rect.y + rect.h * 0.56, {
    size: 38, family: FONT.display, color: COLORS.ink, align: 'center', weight: '900',
  });
  if (sub) text(ctx, sub, rect.x + rect.w / 2, rect.y + rect.h - 10, {
    size: 11.5, family: FONT.body, color: 'rgba(23,26,53,0.75)', align: 'center', weight: 'bold',
  });
}

export function drawTitle(ctx, view) {
  drawSky(ctx, { mode: 'title', t: view.time || 0 });
  drawLoomArch(ctx, view.time || 0);

  // Hero and Sef flank the title.
  drawHeroPortrait(ctx, 8, 318, 206, 226, { mood: 'confident' });
  drawRivalPortrait(ctx, RIVALS[0], 810, 318, 206, 226, { mood: 'confident' });

  // Big stitched title.
  gradientText(ctx, 'STITCHSTORM', 512, 166, 108, 900, { strokeWidth: 12 });
  // Stitched underline.
  ctx.save();
  ctx.strokeStyle = COLORS.gold;
  ctx.lineWidth = 4;
  ctx.setLineDash([14, 9]);
  ctx.beginPath();
  ctx.moveTo(250, 188);
  ctx.lineTo(774, 188);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
  text(ctx, 'THREE LANES. ONE SKY.', 512, 224, {
    size: 31, family: FONT.display, color: COLORS.cream, align: 'center', weight: '900',
    stroke: COLORS.ink, strokeWidth: 6,
  });

  // One-sentence mechanic, wrapped to the centre column.
  const sentence = "Stitch two-ended cards into 3 lanes. Beat Sef's suit, hold 2 lanes, and the printed chain sum wins.";
  const lines = wrapText(ctx, sentence, 700, 27, { family: FONT.body, weight: 'bold' });
  for (let i = 0; i < lines.length; i += 1) {
    text(ctx, lines[i], 512, 270 + i * 33, {
      size: 27, family: FONT.body, color: COLORS.cream, align: 'center', weight: 'bold',
      stroke: COLORS.ink, strokeWidth: 5,
    });
  }

  // Suit legend: colour and shape together.
  drawSuitLegend(ctx, 300, 404, 24, 104);

  // Play button.
  drawPlayButton(ctx, L.titlePlay, 'PLAY', 'ENTER · CLICK', view.hoverTitlePlay);

  // Real scale counts and controls.
  text(ctx, `${COUNTS.cards} CARDS · ${COUNTS.rivals} RIVAL WEAVERS · ${COUNTS.contracts} SKY PACTS · ${COUNTS.relics} RELICS · ${COUNTS.suits} SUITS`, 512, 592, {
    size: 19, family: FONT.display, color: COLORS.gold, align: 'center', weight: '900',
    stroke: COLORS.ink, strokeWidth: 5,
  });
  text(ctx, 'CLICK / DRAG cards · F flip · 1-2-3 pacts · SPACE end turn · H hint · U undo', 512, 618, {
    size: 14.5, family: FONT.body, color: COLORS.muted, align: 'center', weight: 'bold',
    stroke: COLORS.ink, strokeWidth: 3,
  });
}

function drawStatChips(ctx, stats) {
  const items = [
    ['TURNS', stats.turns],
    ['STORM DEALT', stats.stormDealt],
    ['BIGGEST STORM', stats.biggestStorm],
    ['LANES HELD', stats.lanesHeld],
    ['PACTS TAKEN', stats.pactsTaken],
  ];
  const x0 = 206;
  const y0 = 212;
  const w = 612;
  const h = 78;
  panel(ctx, x0, y0, w, h, { fill: 'rgba(14, 19, 56, 0.84)', r: 14, stroke: COLORS.gold, strokeWidth: 2, shadow: false });
  const chipW = w / items.length;
  for (let i = 0; i < items.length; i += 1) {
    const cx = x0 + chipW * (i + 0.5);
    if (i > 0) {
      ctx.save();
      ctx.strokeStyle = 'rgba(255,200,74,0.25)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x0 + chipW * i, y0 + 14);
      ctx.lineTo(x0 + chipW * i, y0 + h - 14);
      ctx.stroke();
      ctx.restore();
    }
    text(ctx, String(items[i][1]), cx, y0 + 42, { size: 32, family: FONT.display, color: COLORS.gold, align: 'center', weight: '900' });
    text(ctx, items[i][0], cx, y0 + 62, { size: 11.5, family: FONT.display, color: COLORS.cream, align: 'center', weight: '900' });
  }
}

export function drawVictory(ctx, view) {
  const { game, run } = view;
  drawSky(ctx, { mode: 'victory', t: view.time || 0 });
  drawVictoryFlourish(ctx, view.victoryT ?? 1);

  gradientText(ctx, 'VICTORY', 512, 138, 112, 760, { strokeWidth: 12 });
  text(ctx, 'YOU TOOK THE SKY', 512, 184, {
    size: 34, family: FONT.display, color: COLORS.cream, align: 'center', weight: '900',
    stroke: COLORS.ink, strokeWidth: 7,
  });
  text(ctx, `${game.rival.name.toUpperCase()} FALLS · TURN ${game.stats.turns}`, 512, 202, {
    size: 15, family: FONT.body, color: COLORS.gold, align: 'center', weight: 'bold',
    stroke: COLORS.ink, strokeWidth: 4,
  });

  // Hero and defeated rival flank the stats.
  drawHeroPortrait(ctx, 14, 250, 184, 210, { mood: 'confident' });
  drawRivalPortrait(ctx, game.rival, 826, 250, 184, 210, { mood: 'defeated' });

  drawStatChips(ctx, game.stats);

  text(ctx, 'DRAFT ONE RELIC', 512, 316, {
    size: 23, family: FONT.display, color: COLORS.gold, align: 'center', weight: '900',
    stroke: COLORS.ink, strokeWidth: 5,
  });

  for (let i = 0; i < 3; i += 1) {
    const id = game.draft[i];
    if (!id) continue;
    const relic = RELIC_BY_ID[id];
    const rect = DRAFT_RECTS[i];
    const picked = game.draftPicked === i;
    const hovered = view.hoverRelic === i;
    drawRelicCard(ctx, relic, rect.x, rect.y, rect.w, rect.h, {
      index: i, selected: picked || hovered, hovered, disabled: game.draftPicked !== null && !picked,
    });
  }

  const nextRival = RIVALS[run.rivalIndex + 1];
  const picked = game.draftPicked !== null;
  const btn = L.victoryNext;
  const label = picked ? (nextRival ? `NEXT: ${nextRival.name.toUpperCase()}` : 'SKY CLAIMED') : 'PICK 1 OF 3';
  const sub = picked ? (nextRival ? 'CLICK OR PRESS ENTER' : 'ALL 12 RIVALS BEATEN · NEW DUEL') : 'CLICK A RELIC OR PRESS 1 / 2 / 3';
  ctx.save();
  if (!picked) ctx.globalAlpha = 0.72;
  const grad = ctx.createLinearGradient(btn.x, btn.y, btn.x, btn.y + btn.h);
  grad.addColorStop(0, picked ? '#ffe08a' : '#d8c79c');
  grad.addColorStop(1, picked ? '#f2a51f' : '#b9a678');
  ctx.shadowColor = picked ? 'rgba(255,200,74,0.55)' : 'rgba(0,0,0,0.2)';
  ctx.shadowBlur = 14;
  fillRR(ctx, btn.x, btn.y, btn.w, btn.h, 14, grad);
  ctx.restore();
  strokeRR(ctx, btn.x, btn.y, btn.w, btn.h, 14, COLORS.ink, 3);
  const fit = fitText(ctx, label, btn.w - 24, 24, { family: FONT.display, weight: '900' });
  text(ctx, fit.text, btn.x + btn.w / 2, btn.y + 31, { size: fit.size, family: FONT.display, color: COLORS.ink, align: 'center', weight: '900' });
  text(ctx, sub, btn.x + btn.w / 2, btn.y + 51, { size: 11.5, family: FONT.body, color: 'rgba(23,26,53,0.75)', align: 'center', weight: 'bold' });
}

function drawKillerLine(ctx, lossInfo, x, y, w) {
  const killer = lossInfo && lossInfo.killer;
  if (!killer) {
    text(ctx, "Sef's storm broke through your lanes.", x + w / 2, y, { size: 20, family: FONT.body, color: COLORS.cream, align: 'center', weight: 'bold' });
    return;
  }
  const pCard = killer.pCard ? CARD_BY_ID[killer.pCard] : null;
  const sCard = killer.sCard ? CARD_BY_ID[killer.sCard] : null;
  const pEnd = pCard ? cardEnd(pCard, 0) : null;
  const sEnd = sCard ? cardEnd(sCard, 0) : null;
  const segments = [
    { text: `${LANE_NAMES[killer.index]}  `, color: COLORS.gold, display: true },
    { text: 'Sef ', color: COLORS.muted },
    { suit: killer.sSuit },
    { text: ` ${killer.s}`, color: COLORS.cream, display: true },
  ];
  if (killer.pCard) {
    segments.push({ text: '  beat your  ', color: COLORS.muted });
    segments.push({ suit: killer.pSuit });
    segments.push({ text: ` ${killer.p}`, color: COLORS.cream, display: true });
  } else {
    segments.push({ text: '  beat empty lane', color: COLORS.muted });
  }
  segments.push({ text: `  ·  ${lossInfo.sefHeld} LANE${lossInfo.sefHeld === 1 ? '' : 'S'} HELD`, color: COLORS.coral });
  if (lossInfo.sefChain > 0) segments.push({ text: ` · CHAIN +${lossInfo.sefChain}`, color: COLORS.gold });
  let size = 18;
  let total = 0;
  for (const seg of segments) {
    if (seg.suit !== undefined) seg.w = 22;
    else {
      ctx.save();
      ctx.font = `${seg.display ? '900' : 'bold'} ${size}px ${seg.display ? FONT.display : FONT.body}`;
      seg.w = ctx.measureText(seg.text).width;
      ctx.restore();
    }
    total += seg.w;
  }
  if (total > w - 16) {
    size = 15;
    total = 0;
    for (const seg of segments) {
      if (seg.suit !== undefined) seg.w = 18;
      else {
        ctx.save();
        ctx.font = `${seg.display ? '900' : 'bold'} ${size}px ${seg.display ? FONT.display : FONT.body}`;
        seg.w = ctx.measureText(seg.text).width;
        ctx.restore();
      }
      total += seg.w;
    }
  }
  let cursor = x + (w - total) / 2;
  for (const seg of segments) {
    if (seg.suit !== undefined) drawSuitIcon(ctx, seg.suit, cursor + seg.w / 2, y - 6, seg.w - 2, { outlineWidth: 1.8 });
    else text(ctx, seg.text, cursor, y, { size, family: seg.display ? FONT.display : FONT.body, color: seg.color, weight: seg.display ? '900' : 'bold' });
    cursor += seg.w;
  }
}

export function drawDefeat(ctx, view) {
  const { game } = view;
  drawSky(ctx, { mode: 'defeat', t: view.time || 0 });
  drawDefeatArt(ctx, view.defeatT ?? 1);

  gradientText(ctx, 'DEFEAT', 512, 138, 112, 760, { top: '#fff0e6', mid: '#ff9a86', bottom: '#e5384a', strokeWidth: 12 });
  text(ctx, 'SEF TOOK THE SKY', 512, 184, {
    size: 34, family: FONT.display, color: COLORS.cream, align: 'center', weight: '900',
    stroke: COLORS.ink, strokeWidth: 7,
  });
  text(ctx, `${game.rival.name.toUpperCase()} HOLDS THE LOOM`, 512, 206, {
    size: 15, family: FONT.body, color: COLORS.coral, align: 'center', weight: 'bold',
    stroke: COLORS.ink, strokeWidth: 4,
  });

  // Symmetric art: Sef on the left, the fallen weaver mirrored on the right.
  drawRivalPortrait(ctx, game.rival, 40, 244, 206, 226, { mood: 'confident' });
  drawHeroPortrait(ctx, 778, 244, 206, 226, { mood: 'defeated' });

  const info = game.lossInfo || { storm: 0, sefHeld: 0, sefChain: 0, killer: null };
  text(ctx, "SEF'S FINAL STORM", 512, 282, {
    size: 19, family: FONT.display, color: COLORS.coral, align: 'center', weight: '900',
    stroke: COLORS.ink, strokeWidth: 5,
  });
  text(ctx, String(info.storm), 512, 352, {
    size: 78, family: FONT.display, color: COLORS.coral, align: 'center', weight: '900',
    stroke: COLORS.ink, strokeWidth: 9, shadow: 'rgba(0,0,0,0.35)', shadowX: 4, shadowY: 4,
  });
  const res = game.lastResolution;
  if (res) {
    text(ctx, `YOU FELL FROM ${res.playerBefore} TO 0 LIFE · TURN ${game.stats.turns}`, 512, 380, {
      size: 19, family: FONT.body, color: COLORS.cream, align: 'center', weight: 'bold',
      stroke: COLORS.ink, strokeWidth: 4,
    });
  }

  panel(ctx, 250, 396, 524, 72, { fill: 'rgba(14, 19, 56, 0.88)', r: 14, stroke: COLORS.coral, strokeWidth: 2, shadow: false });
  text(ctx, 'WHAT KILLED YOU', 512, 416, { size: 13, family: FONT.display, color: COLORS.gold, align: 'center', weight: '900' });
  drawKillerLine(ctx, info, 262, 448, 500);

  text(ctx, `TURNS ${game.stats.turns} · STORM DEALT ${game.stats.stormDealt} · LANES HELD ${game.stats.lanesHeld} · PACTS ${game.stats.pactsTaken}`, 512, 496, {
    size: 17, family: FONT.body, color: COLORS.muted, align: 'center', weight: 'bold',
    stroke: COLORS.ink, strokeWidth: 3,
  });

  // Rematch / title buttons.
  const rematch = L.defeatRematch;
  ctx.save();
  ctx.shadowColor = 'rgba(255,200,74,0.45)';
  ctx.shadowBlur = 14;
  const grad = ctx.createLinearGradient(rematch.x, rematch.y, rematch.x, rematch.y + rematch.h);
  grad.addColorStop(0, '#ffe08a');
  grad.addColorStop(1, '#f2a51f');
  fillRR(ctx, rematch.x, rematch.y, rematch.w, rematch.h, 14, grad);
  ctx.restore();
  strokeRR(ctx, rematch.x, rematch.y, rematch.w, rematch.h, 14, COLORS.ink, 3);
  text(ctx, 'REMATCH', rematch.x + rematch.w / 2, rematch.y + 35, { size: 25, family: FONT.display, color: COLORS.ink, align: 'center', weight: '900' });
  text(ctx, 'ENTER', rematch.x + rematch.w / 2, rematch.y + 52, { size: 11.5, family: FONT.body, color: 'rgba(23,26,53,0.75)', align: 'center', weight: 'bold' });

  const titleBtn = L.defeatTitle;
  panel(ctx, titleBtn.x, titleBtn.y, titleBtn.w, titleBtn.h, { fill: 'rgba(17, 23, 64, 0.94)', r: 14, stroke: COLORS.gold, strokeWidth: 2.5, shadow: false });
  text(ctx, 'TITLE', titleBtn.x + titleBtn.w / 2, titleBtn.y + 36, { size: 23, family: FONT.display, color: COLORS.cream, align: 'center', weight: '900' });
  text(ctx, 'ESC', titleBtn.x + titleBtn.w / 2, titleBtn.y + 52, { size: 11.5, family: FONT.body, color: COLORS.gold, align: 'center', weight: 'bold' });
}
