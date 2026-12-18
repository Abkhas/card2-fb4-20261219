// Canvas primitives shared by every drawing file: rounded panels, stitched borders, icons and text.
import { COLORS, FONT } from './theme.js';
import { SUITS } from './suits.js';

export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const easeOut = (t) => 1 - (1 - clamp(t, 0, 1)) ** 3;

export function rr(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

export function fillRR(ctx, x, y, w, h, r, fill) {
  rr(ctx, x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
}

export function strokeRR(ctx, x, y, w, h, r, stroke, width = 1.5, dash = null) {
  rr(ctx, x, y, w, h, r);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  if (dash) ctx.setLineDash(dash);
  ctx.stroke();
  if (dash) ctx.setLineDash([]);
}

export function setFont(ctx, size, weight = 'bold', family = FONT.body) {
  ctx.font = `${weight} ${size}px ${family}`;
}

export function text(ctx, str, x, y, opts = {}) {
  const size = opts.size ?? 18;
  const family = opts.family ?? FONT.body;
  const weight = opts.weight ?? 'bold';
  ctx.save();
  ctx.font = `${weight} ${size}px ${family}`;
  ctx.textAlign = opts.align ?? 'left';
  ctx.textBaseline = opts.baseline ?? 'alphabetic';
  if (opts.shadow) {
    ctx.fillStyle = opts.shadow;
    ctx.fillText(str, x + (opts.shadowX ?? 2), y + (opts.shadowY ?? 2));
  }
  if (opts.stroke) {
    ctx.strokeStyle = opts.stroke;
    ctx.lineWidth = opts.strokeWidth ?? 4;
    ctx.lineJoin = 'round';
    ctx.strokeText(str, x, y);
  }
  ctx.fillStyle = opts.color ?? COLORS.cream;
  ctx.fillText(str, x, y);
  ctx.restore();
}

export function fitText(ctx, str, maxWidth, size, opts = {}) {
  const family = opts.family ?? FONT.body;
  const weight = opts.weight ?? 'bold';
  let s = size;
  ctx.save();
  ctx.font = `${weight} ${s}px ${family}`;
  while (s > 10 && ctx.measureText(str).width > maxWidth) {
    s -= 1;
    ctx.font = `${weight} ${s}px ${family}`;
  }
  let out = str;
  if (ctx.measureText(out).width > maxWidth) {
    while (out.length > 2 && ctx.measureText(`${out}…`).width > maxWidth) out = out.slice(0, -1);
    out = `${out}…`;
  }
  ctx.restore();
  return { text: out, size: s };
}

export function wrapText(ctx, str, maxWidth, size, opts = {}) {
  const family = opts.family ?? FONT.body;
  const weight = opts.weight ?? 'bold';
  ctx.save();
  ctx.font = `${weight} ${size}px ${family}`;
  const words = str.split(/\s+/);
  const lines = [];
  let line = '';
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  ctx.restore();
  return lines;
}

export function stitchLine(ctx, x1, y1, x2, y2, color, dash = [8, 6], width = 2) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.setLineDash(dash);
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.restore();
}

export function stitchBorder(ctx, x, y, w, h, r, color, width = 1.5, dash = [7, 5], inset = 4) {
  strokeRR(ctx, x + inset, y + inset, w - inset * 2, h - inset * 2, Math.max(2, r - inset * 0.4), color, width, dash);
}

export function panel(ctx, x, y, w, h, opts = {}) {
  const r = opts.r ?? 12;
  ctx.save();
  if (opts.shadow !== false) {
    ctx.shadowColor = 'rgba(5, 8, 28, 0.35)';
    ctx.shadowBlur = opts.shadowBlur ?? 10;
    ctx.shadowOffsetY = opts.shadowY ?? 4;
  }
  fillRR(ctx, x, y, w, h, r, opts.fill ?? COLORS.panel);
  ctx.restore();
  if (opts.stroke !== false) strokeRR(ctx, x, y, w, h, r, opts.stroke ?? COLORS.gold, opts.strokeWidth ?? 2);
  if (opts.stitch) stitchBorder(ctx, x, y, w, h, r, opts.stitch, 1.2, [6, 5], 4);
}

export function arrow(ctx, x1, y1, x2, y2, color, width = 2.5, dash = null, head = 9) {
  const angle = Math.atan2(y2 - y1, x2 - x1);
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  if (dash) ctx.setLineDash(dash);
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - head * Math.cos(angle - 0.45), y2 - head * Math.sin(angle - 0.45));
  ctx.lineTo(x2 - head * Math.cos(angle + 0.45), y2 - head * Math.sin(angle + 0.45));
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/** Draw one suit icon centred at (x, y). Colour and shape always travel together. */
export function drawSuitIcon(ctx, suit, x, y, size, opts = {}) {
  const info = SUITS[suit];
  if (!info) return;
  const r = size / 2;
  const color = opts.color ?? info.color;
  const outline = opts.outline ?? COLORS.ink;
  const lw = opts.outlineWidth ?? Math.max(1.4, size * 0.075);
  ctx.save();
  ctx.translate(x, y);
  if (opts.rotate) ctx.rotate(opts.rotate);
  if (opts.glow) {
    ctx.shadowColor = opts.glow;
    ctx.shadowBlur = opts.glowBlur ?? 10;
  }
  ctx.beginPath();
  if (info.shape === 'diamond') {
    ctx.moveTo(0, -r);
    ctx.lineTo(r * 0.86, 0);
    ctx.lineTo(0, r);
    ctx.lineTo(-r * 0.86, 0);
    ctx.closePath();
  } else if (info.shape === 'triangle') {
    ctx.moveTo(0, -r);
    ctx.lineTo(r * 0.95, r * 0.82);
    ctx.lineTo(-r * 0.95, r * 0.82);
    ctx.closePath();
  } else if (info.shape === 'star') {
    for (let i = 0; i < 8; i += 1) {
      const a = -Math.PI / 2 + (i * Math.PI) / 4;
      const rad = i % 2 === 0 ? r : r * 0.36;
      const px = Math.cos(a) * rad;
      const py = Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
  } else if (info.shape === 'hexagon') {
    for (let i = 0; i < 6; i += 1) {
      const a = -Math.PI / 2 + (i * Math.PI) / 3;
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
  } else {
    // Crescent moon: outer left arc, inner carved arc.
    ctx.arc(0, 0, r, Math.PI * 0.32, Math.PI * 1.68, false);
    ctx.arc(r * 0.42, 0, r * 0.82, Math.PI * 1.42, Math.PI * 0.58, true);
    ctx.closePath();
  }
  ctx.fillStyle = color;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = outline;
  ctx.lineWidth = lw;
  ctx.lineJoin = 'round';
  ctx.stroke();
  // Small white glint for a bright, readable shape at thumbnail size.
  ctx.beginPath();
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  if (info.shape === 'moon') {
    ctx.arc(-r * 0.32, -r * 0.28, r * 0.13, 0, Math.PI * 2);
  } else {
    ctx.arc(-r * 0.28, -r * 0.32, r * 0.14, 0, Math.PI * 2);
  }
  ctx.fill();
  ctx.restore();
}

export function drawSpoolIcon(ctx, x, y, size, color = COLORS.gold) {
  const w = size;
  const h = size * 1.05;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  ctx.strokeStyle = COLORS.ink;
  ctx.lineWidth = Math.max(1.2, size * 0.08);
  fillRR(ctx, -w * 0.42, -h * 0.48, w * 0.84, h * 0.22, 2, color);
  strokeRR(ctx, -w * 0.42, -h * 0.48, w * 0.84, h * 0.22, 2, COLORS.ink, Math.max(1.2, size * 0.08));
  fillRR(ctx, -w * 0.42, h * 0.26, w * 0.84, h * 0.22, 2, color);
  strokeRR(ctx, -w * 0.42, h * 0.26, w * 0.84, h * 0.22, 2, COLORS.ink, Math.max(1.2, size * 0.08));
  ctx.fillStyle = '#f7e6b8';
  ctx.fillRect(-w * 0.28, -h * 0.26, w * 0.56, h * 0.52);
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(1.2, size * 0.1);
  for (let i = -1; i <= 1; i += 1) {
    ctx.beginPath();
    ctx.moveTo(-w * 0.28, i * h * 0.14);
    ctx.lineTo(w * 0.28, i * h * 0.14 + h * 0.04);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawHeart(ctx, x, y, size, color = COLORS.coral) {
  const s = size;
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();
  ctx.moveTo(0, s * 0.42);
  ctx.bezierCurveTo(-s * 0.62, s * 0.02, -s * 0.52, -s * 0.48, -s * 0.18, -s * 0.42);
  ctx.bezierCurveTo(-s * 0.05, -s * 0.4, 0, -s * 0.28, 0, -s * 0.2);
  ctx.bezierCurveTo(0, -s * 0.28, s * 0.05, -s * 0.4, s * 0.18, -s * 0.42);
  ctx.bezierCurveTo(s * 0.52, -s * 0.48, s * 0.62, s * 0.02, 0, s * 0.42);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.strokeStyle = COLORS.ink;
  ctx.lineWidth = Math.max(1.4, s * 0.09);
  ctx.stroke();
  ctx.restore();
}

export function drawBolt(ctx, x, y, size, color = COLORS.gold) {
  const s = size;
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();
  ctx.moveTo(s * 0.12, -s * 0.5);
  ctx.lineTo(-s * 0.34, s * 0.06);
  ctx.lineTo(-s * 0.02, s * 0.06);
  ctx.lineTo(-s * 0.16, s * 0.5);
  ctx.lineTo(s * 0.34, -s * 0.12);
  ctx.lineTo(s * 0.04, -s * 0.12);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.strokeStyle = COLORS.ink;
  ctx.lineWidth = Math.max(1.2, s * 0.08);
  ctx.lineJoin = 'round';
  ctx.stroke();
  ctx.restore();
}

export function drawStar(ctx, x, y, r, color = COLORS.gold, points = 5, inner = 0.45) {
  ctx.save();
  ctx.beginPath();
  for (let i = 0; i < points * 2; i += 1) {
    const a = -Math.PI / 2 + (i * Math.PI) / points;
    const rad = i % 2 === 0 ? r : r * inner;
    const px = x + Math.cos(a) * rad;
    const py = y + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}

export function drawDiamond(ctx, x, y, r, color = COLORS.gold) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.lineTo(x + r * 0.8, y);
  ctx.lineTo(x, y + r);
  ctx.lineTo(x - r * 0.8, y);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}
