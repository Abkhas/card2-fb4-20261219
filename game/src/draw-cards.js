// Card faces: two-ended stitch cards with a huge value, colour+shape suit icons, cost badge,
// effect pill, flip-end preview and states for hand, board, NEXT/THEN, drag and ghost targets.
import { CARD_BY_ID, cardEnd, effectLabel } from './cards.js';
import { SUITS } from './suits.js';
import { COLORS, FONT } from './theme.js';
import {
  clamp, drawBolt, drawSuitIcon, fillRR, fitText, rr, strokeRR, text,
} from './draw-utils.js';

function drawCostBadge(ctx, x, y, r, cost, affordable = true) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = affordable ? COLORS.gold : '#b9a98a';
  ctx.fill();
  ctx.strokeStyle = COLORS.ink;
  ctx.lineWidth = Math.max(1.5, r * 0.14);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, y, r * 0.72, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(23,26,53,0.35)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.restore();
  text(ctx, String(cost), x, y + r * 0.3, {
    size: r * 1.25, family: FONT.display, color: COLORS.ink, align: 'center', weight: '900',
  });
}

function drawSefCrest(ctx, x, y, r, color = COLORS.gold) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = COLORS.ink;
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(1.5, r * 0.14);
  ctx.stroke();
  ctx.restore();
  drawBolt(ctx, x, y, r * 1.25, color);
}

export function drawCard(ctx, cardOrId, opts = {}) {
  const card = typeof cardOrId === 'string' ? CARD_BY_ID[cardOrId] : cardOrId;
  if (!card) return;
  const {
    x, y, w, h, end = 0, owner = 'player', tag = null, flipped = false,
    flippable = false, flipUsed = false, selected = false, hovered = false,
    glow = null, dim = false, ghost = false, delta = null, rivalColor = '#274a9c',
    affordable = true, showFlipEnd = true, scaleText = 1,
  } = opts;

  if (ghost) {
    drawGhostCard(ctx, x, y, w, h, opts);
    return;
  }

  const k = Math.min(w / 94, h / 130) * scaleText;
  const active = cardEnd(card, end);
  const other = cardEnd(card, end === 1 ? 0 : 1);
  const suit = SUITS[active.suit];
  const otherSuit = SUITS[other.suit];
  const isSef = owner === 'sef';

  ctx.save();
  if (dim) ctx.globalAlpha = 0.55;

  // Soft weight under every card.
  ctx.save();
  ctx.shadowColor = 'rgba(6, 9, 30, 0.42)';
  ctx.shadowBlur = (selected || hovered ? 18 : 9) * k;
  ctx.shadowOffsetY = (selected || hovered ? 8 : 4) * k;
  if (glow || selected || hovered) {
    ctx.shadowColor = glow || COLORS.gold;
    ctx.shadowBlur = 22 * k;
  }
  fillRR(ctx, x, y, w, h, 10 * k, isSef ? '#e6e9ff' : COLORS.parchment);
  ctx.restore();

  // Card body, clipped so the top and bottom suit bands follow the rounded corners.
  ctx.save();
  rr(ctx, x, y, w, h, 10 * k);
  ctx.clip();
  const bodyGrad = ctx.createLinearGradient(x, y, x, y + h);
  if (isSef) {
    bodyGrad.addColorStop(0, '#f2f3ff');
    bodyGrad.addColorStop(0.55, '#e4e7ff');
    bodyGrad.addColorStop(1, '#d5d9ff');
  } else {
    bodyGrad.addColorStop(0, '#fffdf2');
    bodyGrad.addColorStop(0.55, COLORS.parchment);
    bodyGrad.addColorStop(1, '#f6e4bd');
  }
  ctx.fillStyle = bodyGrad;
  ctx.fillRect(x, y, w, h);

  // Top band carries the active suit's colour; bottom band the other end's colour.
  ctx.globalAlpha *= 0.55;
  ctx.fillStyle = suit.light;
  ctx.fillRect(x, y, w, (tag ? 42 : 34) * k);
  ctx.fillStyle = otherSuit.light;
  ctx.fillRect(x, y + h - 30 * k, w, 30 * k);
  ctx.globalAlpha /= 0.55;

  // Woven diagonal thread texture, very light.
  ctx.strokeStyle = 'rgba(23, 26, 53, 0.055)';
  ctx.lineWidth = 1;
  for (let i = -h; i < w + h; i += 14 * k) {
    ctx.beginPath();
    ctx.moveTo(x + i, y + h);
    ctx.lineTo(x + i + h, y);
    ctx.stroke();
  }
  ctx.restore();

  // Outer border and stitched inner seam.
  const borderColor = selected || hovered ? COLORS.gold : isSef ? rivalColor : suit.dark;
  strokeRR(ctx, x, y, w, h, 10 * k, borderColor, (selected || hovered ? 3.2 : 2.4) * k);
  strokeRR(ctx, x + 4 * k, y + 4 * k, w - 8 * k, h - 8 * k, 7 * k, isSef ? 'rgba(39,74,156,0.35)' : 'rgba(120,80,20,0.35)', 1.2 * k, [5 * k, 4 * k]);

  // Optional tag: NEXT / THEN / DRAFT.
  let topShift = 0;
  if (tag) {
    topShift = 13 * k;
    const tw = Math.min(w - 8 * k, 88 * k);
    fillRR(ctx, x + (w - tw) / 2, y + 3 * k, tw, 15 * k, 7 * k, COLORS.ink);
    strokeRR(ctx, x + (w - tw) / 2, y + 3 * k, tw, 15 * k, 7 * k, COLORS.gold, 1.2 * k);
    const fitted = fitText(ctx, tag, tw - 6 * k, 9.5 * k, { family: FONT.display, weight: '900' });
    text(ctx, fitted.text, x + w / 2, y + 14.2 * k, { size: fitted.size, family: FONT.display, color: COLORS.gold, align: 'center', weight: '900' });
  }

  // Active suit icon top-left.
  const iconX = x + 16 * k;
  const iconY = y + (tag ? 31 : 17) * k;
  drawSuitIcon(ctx, active.suit, iconX, iconY, 24 * k, { glow: selected ? COLORS.gold : null, glowBlur: 8 });

  // Cost badge or rival crest top-right.
  const badgeX = x + w - 16 * k;
  const badgeY = y + (tag ? 31 : 17) * k;
  if (isSef) drawSefCrest(ctx, badgeX, badgeY, 13 * k, COLORS.gold);
  else drawCostBadge(ctx, badgeX, badgeY, 14 * k, card.cost, affordable);

  // Huge value numeral.
  const valueY = y + (tag ? 84 : 68) * k;
  text(ctx, String(active.value), x + 8 * k, valueY, {
    size: 39 * k, family: FONT.display, color: COLORS.ink, weight: '900',
    stroke: 'rgba(255,255,255,0.35)', strokeWidth: 1.5 * k,
  });

  // Other end (flip preview) in the right column.
  if (showFlipEnd) {
    const fx = x + w - 18 * k;
    const fy = y + (tag ? 66 : 52) * k;
    drawSuitIcon(ctx, other.suit, fx, fy, 18 * k, { outlineWidth: 1.2 * k });
    text(ctx, String(other.value), fx, fy + 20 * k, {
      size: 14 * k, family: FONT.display, color: COLORS.inkSoft, align: 'center', weight: '900',
    });
  }

  // Effect pill.
  const pillX = x + 5 * k;
  const pillY = y + (tag ? 92 : 80) * k;
  const pillW = w - 10 * k;
  const pillH = 21 * k;
  const eff = card.effect;
  if (eff) {
    fillRR(ctx, pillX, pillY, pillW, pillH, 6 * k, isSef ? rivalColor : COLORS.ink);
    strokeRR(ctx, pillX, pillY, pillW, pillH, 6 * k, isSef ? COLORS.gold : suit.color, 1.2 * k);
    const label = effectLabel(eff);
    const fitted = fitText(ctx, label, pillW - 6 * k, 15 * k, { family: FONT.display, weight: '900' });
    text(ctx, fitted.text, x + w / 2, pillY + 15.2 * k, {
      size: fitted.size, family: FONT.display, color: COLORS.cream, align: 'center', weight: '900',
    });
  } else {
    fillRR(ctx, pillX, pillY, pillW, pillH, 6 * k, 'rgba(23,26,53,0.08)');
    text(ctx, 'STITCH', x + w / 2, pillY + 14.5 * k, {
      size: 12.5 * k, family: FONT.display, color: 'rgba(23,26,53,0.62)', align: 'center', weight: '900',
    });
  }

  // Card name at the bottom.
  const nameSize = 12.5 * k;
  const nameW = w - (flippable ? 40 * k : 16 * k);
  const nameFit = fitText(ctx, card.name, nameW, nameSize, { family: FONT.body, weight: 'bold' });
  text(ctx, nameFit.text, x + w / 2 + (flippable ? 8 * k : 0), y + h - 7 * k, {
    size: nameFit.size, family: FONT.body, color: COLORS.inkSoft, align: 'center', weight: 'bold',
  });

  // Flip button on board cards.
  if (flippable) {
    const bx = x + 14 * k;
    const by = y + h - 14 * k;
    ctx.save();
    ctx.beginPath();
    ctx.arc(bx, by, 10 * k, 0, Math.PI * 2);
    ctx.fillStyle = flipUsed ? 'rgba(23,26,53,0.28)' : COLORS.gold;
    ctx.fill();
    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = 1.4 * k;
    ctx.stroke();
    ctx.restore();
    text(ctx, '↻', bx, by + 4.5 * k, {
      size: 15 * k, family: FONT.body, color: flipUsed ? 'rgba(23,26,53,0.5)' : COLORS.ink, align: 'center', weight: '900',
    });
  }

  // Flipped ribbon (shown on hand or dragged cards that were flipped).
  if (flipped) {
    const fw = 62 * k;
    fillRR(ctx, x + w / 2 - fw / 2, y - 6 * k, fw, 15 * k, 7 * k, COLORS.gold);
    strokeRR(ctx, x + w / 2 - fw / 2, y - 6 * k, fw, 15 * k, 7 * k, COLORS.ink, 1.2 * k);
    text(ctx, '↻ FLIPPED', x + w / 2, y + 5.2 * k, {
      size: 9.5 * k, family: FONT.display, color: COLORS.ink, align: 'center', weight: '900',
    });
  }

  // Preview delta badge, e.g. +4.
  if (delta !== null && delta !== undefined) {
    const label = delta > 0 ? `+${delta}` : String(delta);
    const bw = 34 * k;
    fillRR(ctx, x + w - bw - 2 * k, y - 10 * k, bw, 19 * k, 8 * k, delta > 0 ? COLORS.held : COLORS.red);
    strokeRR(ctx, x + w - bw - 2 * k, y - 10 * k, bw, 19 * k, 8 * k, COLORS.ink, 1.4 * k);
    text(ctx, label, x + w - bw / 2 - 2 * k, y + 4.5 * k, {
      size: 13 * k, family: FONT.display, color: COLORS.ink, align: 'center', weight: '900',
    });
  }

  ctx.restore();
}

export function drawGhostCard(ctx, x, y, w, h, opts = {}) {
  const { label = 'SNAP HERE', suit = null, pulse = 0 } = opts;
  ctx.save();
  rr(ctx, x, y, w, h, 10);
  ctx.fillStyle = `rgba(255, 236, 170, ${0.16 + pulse * 0.08})`;
  ctx.fill();
  ctx.strokeStyle = COLORS.gold;
  ctx.lineWidth = 3;
  ctx.setLineDash([9, 6]);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
  if (suit !== null) drawSuitIcon(ctx, suit, x + w / 2, y + h / 2 - 12, 28, {});
  text(ctx, label, x + w / 2, y + h / 2 + (suit !== null ? 24 : 5), {
    size: 12, family: FONT.display, color: COLORS.gold, align: 'center', weight: '900',
    stroke: COLORS.ink, strokeWidth: 3,
  });
}

/** Relic draft card used on the victory screen. */
export function drawRelicCard(ctx, relic, x, y, w, h, opts = {}) {
  const { index = 0, selected = false, hovered = false, disabled = false } = opts;
  const k = Math.min(w / 128, h / 170);
  ctx.save();
  if (disabled) ctx.globalAlpha = 0.55;
  ctx.save();
  ctx.shadowColor = selected || hovered ? COLORS.gold : 'rgba(6,9,30,0.4)';
  ctx.shadowBlur = selected || hovered ? 24 : 10;
  ctx.shadowOffsetY = 5;
  fillRR(ctx, x, y, w, h, 12 * k, COLORS.parchment);
  ctx.restore();
  strokeRR(ctx, x, y, w, h, 12 * k, selected || hovered ? COLORS.gold : COLORS.goldDeep, (selected ? 3.5 : 2.5) * k);
  strokeRR(ctx, x + 5 * k, y + 5 * k, w - 10 * k, h - 10 * k, 9 * k, 'rgba(120,80,20,0.35)', 1.2 * k, [6 * k, 4 * k]);

  // Number badge.
  ctx.save();
  ctx.beginPath();
  ctx.arc(x + 20 * k, y + 20 * k, 14 * k, 0, Math.PI * 2);
  ctx.fillStyle = COLORS.ink;
  ctx.fill();
  ctx.strokeStyle = COLORS.gold;
  ctx.lineWidth = 2 * k;
  ctx.stroke();
  ctx.restore();
  text(ctx, String(index + 1), x + 20 * k, y + 26 * k, { size: 17 * k, family: FONT.display, color: COLORS.gold, align: 'center', weight: '900' });

  // Icon medallion.
  const cx = x + w / 2;
  const cy = y + 58 * k;
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, 26 * k, 0, Math.PI * 2);
  ctx.fillStyle = '#ffe9b0';
  ctx.fill();
  ctx.strokeStyle = COLORS.goldDeep;
  ctx.lineWidth = 2 * k;
  ctx.stroke();
  ctx.restore();
  drawRelicIcon(ctx, relic, cx, cy, 30 * k);

  // Name and description.
  const nameFit = fitText(ctx, relic.name, w - 14 * k, 15 * k, { family: FONT.display, weight: '900' });
  text(ctx, nameFit.text, cx, y + 104 * k, { size: nameFit.size, family: FONT.display, color: COLORS.ink, align: 'center', weight: '900' });
  const words = relic.desc.split(' ');
  const lines = [];
  let line = '';
  ctx.save();
  ctx.font = `bold ${12 * k}px ${FONT.body}`;
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width > w - 18 * k && line) { lines.push(line); line = word; } else line = next;
  }
  if (line) lines.push(line);
  ctx.restore();
  for (let i = 0; i < Math.min(3, lines.length); i += 1) {
    text(ctx, lines[i], cx, y + (121 + i * 14) * k, { size: 12 * k, family: FONT.body, color: COLORS.inkSoft, align: 'center', weight: 'bold' });
  }
  text(ctx, 'RELIC', cx, y + h - 9 * k, { size: 10 * k, family: FONT.display, color: COLORS.goldDeep, align: 'center', weight: '900' });
  ctx.restore();
}

export function drawRelicIcon(ctx, relic, x, y, size) {
  const e = relic.effect;
  if (e.type === 'maxLife') {
    // Heart
    ctx.save();
    ctx.translate(x, y);
    ctx.beginPath();
    ctx.moveTo(0, size * 0.38);
    ctx.bezierCurveTo(-size * 0.6, 0, -size * 0.5, -size * 0.45, -size * 0.16, -size * 0.38);
    ctx.bezierCurveTo(-size * 0.04, -size * 0.36, 0, -size * 0.24, 0, -size * 0.16);
    ctx.bezierCurveTo(0, -size * 0.24, size * 0.04, -size * 0.36, size * 0.16, -size * 0.38);
    ctx.bezierCurveTo(size * 0.5, -size * 0.45, size * 0.6, 0, 0, size * 0.38);
    ctx.closePath();
    ctx.fillStyle = COLORS.coral;
    ctx.fill();
    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  } else if (e.type === 'thread' || e.type === 'pactDiscount') {
    drawSuitIcon(ctx, 2, x, y, size * 0.9, {});
    text(ctx, 'T', x, y + size * 0.28, { size: size * 0.62, family: FONT.display, color: COLORS.ink, align: 'center', weight: '900' });
  } else if (e.type === 'openingDraw') {
    // Three fanned cards
    for (let i = -1; i <= 1; i += 1) {
      ctx.save();
      ctx.translate(x + i * size * 0.24, y + Math.abs(i) * 2);
      ctx.rotate(i * 0.22);
      fillRR(ctx, -size * 0.2, -size * 0.34, size * 0.4, size * 0.62, 3, COLORS.cream);
      strokeRR(ctx, -size * 0.2, -size * 0.34, size * 0.4, size * 0.62, 3, COLORS.ink, 1.5);
      ctx.restore();
    }
  } else if (e.type === 'suitEdge') {
    drawSuitIcon(ctx, e.suit, x, y, size, {});
  } else if (e.type === 'chain') {
    // Three linked rings
    for (let i = -1; i <= 1; i += 1) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(x + i * size * 0.24, y, size * 0.22, 0, Math.PI * 2);
      ctx.strokeStyle = i === 0 ? COLORS.coral : COLORS.goldDeep;
      ctx.lineWidth = size * 0.12;
      ctx.stroke();
      ctx.restore();
    }
  } else if (e.type === 'counter') {
    drawSuitIcon(ctx, 0, x, y, size * 0.85, {});
    drawSuitIcon(ctx, 1, x + size * 0.22, y + size * 0.16, size * 0.55, {});
  } else if (e.type === 'ward') {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(x, y - size * 0.42);
    ctx.lineTo(x + size * 0.38, y - size * 0.24);
    ctx.lineTo(x + size * 0.32, y + size * 0.18);
    ctx.lineTo(x, y + size * 0.44);
    ctx.lineTo(x - size * 0.32, y + size * 0.18);
    ctx.lineTo(x - size * 0.38, y - size * 0.24);
    ctx.closePath();
    ctx.fillStyle = '#7ec8ff';
    ctx.fill();
    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  } else if (e.type === 'mendTurn') {
    drawSuitIcon(ctx, 3, x, y, size * 0.85, {});
    text(ctx, '+', x, y + size * 0.22, { size: size * 0.72, family: FONT.display, color: COLORS.ink, align: 'center', weight: '900' });
  } else {
    drawBolt(ctx, x, y, size, COLORS.gold);
  }
}
