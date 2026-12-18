// Painted sky-tapestry backgrounds, procedural rival and hero portraits, the Counter Loom wheel
// and the clash medallions. Everything is drawn with canvas paths so the game loads no images.
import { SUITS, BEATS } from './suits.js';
import { COLORS, FONT } from './theme.js';
import {
  arrow, clamp, drawBolt, drawDiamond, drawHeart, drawSpoolIcon, drawStar, drawSuitIcon,
  fillRR, rr, stitchLine, strokeRR, text,
} from './draw-utils.js';

export function drawSky(ctx, opts = {}) {
  const { mode = 'table', t = 0 } = opts;
  const w = 1024;
  const h = 640;
  const palettes = {
    table: ['#1b2a78', '#2f5fa8', '#4f8fbf', '#f0a56b'],
    title: ['#17256e', '#2c5bb0', '#5a95c8', '#ffbf7a'],
    victory: ['#2a2f8f', '#4b6fc4', '#f2a65a', '#ffe08a'],
    defeat: ['#1a1440', '#4a245c', '#8f2f4a', '#e56a5a'],
  };
  const pal = palettes[mode] || palettes.table;
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, pal[0]);
  grad.addColorStop(0.42, pal[1]);
  grad.addColorStop(0.76, pal[2]);
  grad.addColorStop(1, pal[3]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Warm halo behind the centre of the table.
  const halo = ctx.createRadialGradient(w * 0.5, h * 0.44, 20, w * 0.5, h * 0.44, 520);
  halo.addColorStop(0, mode === 'defeat' ? 'rgba(255,120,110,0.28)' : 'rgba(255,224,150,0.34)');
  halo.addColorStop(0.55, 'rgba(255,200,120,0.10)');
  halo.addColorStop(1, 'rgba(255,200,120,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, w, h);

  // Faint woven warp and weft threads across the whole sky.
  ctx.save();
  ctx.globalAlpha = 0.10;
  ctx.strokeStyle = '#fff3d2';
  ctx.lineWidth = 1;
  for (let x = -40; x < w + 80; x += 46) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.bezierCurveTo(x + 24, 180, x - 20, 420, x + 12, h);
    ctx.stroke();
  }
  for (let y = 40; y < h; y += 52) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(260, y - 18, 760, y + 22, w, y - 6);
    ctx.stroke();
  }
  ctx.restore();

  // Stitched cloud banks.
  drawCloudBank(ctx, 120, 120, 1.1, 'rgba(255,255,255,0.13)', 'rgba(255,236,180,0.42)');
  drawCloudBank(ctx, 820, 92, 1.25, 'rgba(255,255,255,0.12)', 'rgba(255,236,180,0.38)');
  drawCloudBank(ctx, 690, 540, 1.5, 'rgba(255,255,255,0.10)', 'rgba(255,236,180,0.26)');
  drawCloudBank(ctx, 260, 560, 1.35, 'rgba(255,255,255,0.10)', 'rgba(255,236,180,0.28)');

  // Scattered stitched stars.
  const stars = [
    [70, 70, 4], [190, 48, 3], [310, 100, 3], [460, 62, 4], [600, 34, 3], [730, 80, 4],
    [900, 52, 3], [960, 160, 4], [60, 300, 3], [970, 330, 3], [150, 460, 3], [880, 500, 4],
    [520, 590, 3], [410, 30, 2.5], [790, 610, 3],
  ];
  for (let i = 0; i < stars.length; i += 1) {
    const [sx, sy, sr] = stars[i];
    const tw = 0.65 + 0.35 * Math.sin(t * 1.4 + i * 1.7);
    ctx.save();
    ctx.globalAlpha = 0.55 * tw;
    drawStar(ctx, sx, sy, sr, '#fff3c4', 4, 0.34);
    ctx.restore();
  }

  // A long golden storm-thread arcs across the upper sky.
  ctx.save();
  ctx.globalAlpha = 0.5;
  ctx.strokeStyle = COLORS.gold;
  ctx.lineWidth = 2.2;
  ctx.setLineDash([12, 9]);
  ctx.beginPath();
  ctx.moveTo(-20, 190);
  ctx.bezierCurveTo(180, 60, 330, 250, 512, 130);
  ctx.bezierCurveTo(700, 10, 850, 210, 1044, 120);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  if (mode === 'title' || mode === 'victory') {
    // Sunburst rays behind the title.
    ctx.save();
    ctx.translate(w / 2, mode === 'title' ? 170 : 120);
    ctx.globalAlpha = 0.13;
    for (let i = 0; i < 18; i += 1) {
      ctx.rotate((Math.PI * 2) / 18);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(600, -26);
      ctx.lineTo(600, 26);
      ctx.closePath();
      ctx.fillStyle = '#ffe6a8';
      ctx.fill();
    }
    ctx.restore();
  }
}

function drawCloudBank(ctx, x, y, scale, fill, stitch) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.arc(-70, 10, 34, 0, Math.PI * 2);
  ctx.arc(-28, -12, 44, 0, Math.PI * 2);
  ctx.arc(26, -4, 38, 0, Math.PI * 2);
  ctx.arc(72, 14, 30, 0, Math.PI * 2);
  ctx.rect(-70, 10, 142, 34);
  ctx.fill();
  ctx.strokeStyle = stitch;
  ctx.lineWidth = 2;
  ctx.setLineDash([8, 6]);
  ctx.beginPath();
  ctx.arc(-28, -12, 44, Math.PI * 1.05, Math.PI * 1.85);
  ctx.arc(26, -4, 38, Math.PI * 1.2, Math.PI * 1.95);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
}

/** A large procedural rival bust. Sef is the cover rival; each rival has a distinct cloak, hat and eyes. */
export function drawRivalPortrait(ctx, rival, x, y, w, h, opts = {}) {
  const look = (rival && rival.look) || { cloak: '#274a9c', trim: '#ffc84a', skin: '#f1c7a1', hair: '#1b2148', hat: 'crown', eye: '#ffe08a' };
  const mood = opts.mood || 'confident';
  const cx = x + w * 0.5;
  const baseY = y + h;
  const k = Math.min(w / 184, h / 172);
  ctx.save();
  ctx.translate(cx, baseY);
  ctx.scale(k, k);

  // Halo / shadow behind the weaver.
  const glow = ctx.createRadialGradient(0, -92, 8, 0, -92, 104);
  glow.addColorStop(0, mood === 'defeated' ? 'rgba(255,200,150,0.28)' : 'rgba(255,220,130,0.42)');
  glow.addColorStop(1, 'rgba(255,220,130,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, -92, 104, 0, Math.PI * 2);
  ctx.fill();

  // Cloak / shoulders.
  ctx.save();
  ctx.shadowColor = 'rgba(5,8,28,0.42)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 5;
  ctx.beginPath();
  ctx.moveTo(-78, 0);
  ctx.bezierCurveTo(-76, -42, -56, -58, -34, -66);
  ctx.bezierCurveTo(-22, -70, -16, -78, -16, -86);
  ctx.lineTo(16, -86);
  ctx.bezierCurveTo(16, -78, 22, -70, 34, -66);
  ctx.bezierCurveTo(56, -58, 76, -42, 78, 0);
  ctx.closePath();
  ctx.fillStyle = look.cloak;
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = COLORS.ink;
  ctx.lineWidth = 3;
  ctx.stroke();

  // Cloak inner lapels and trim.
  ctx.beginPath();
  ctx.moveTo(-18, -84);
  ctx.lineTo(-4, -32);
  ctx.lineTo(0, -18);
  ctx.lineTo(4, -32);
  ctx.lineTo(18, -84);
  ctx.closePath();
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.fill();
  ctx.strokeStyle = look.trim;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-34, -66);
  ctx.bezierCurveTo(-24, -46, -14, -28, -4, -8);
  ctx.moveTo(34, -66);
  ctx.bezierCurveTo(24, -46, 14, -28, 4, -8);
  ctx.stroke();
  // Stitched hem.
  ctx.strokeStyle = 'rgba(255,255,255,0.45)';
  ctx.lineWidth = 1.5;
  ctx.setLineDash([5, 4]);
  ctx.beginPath();
  ctx.moveTo(-66, -8);
  ctx.bezierCurveTo(-50, -38, -34, -50, -22, -56);
  ctx.moveTo(66, -8);
  ctx.bezierCurveTo(50, -38, 34, -50, 22, -56);
  ctx.stroke();
  ctx.setLineDash([]);

  // Shoulder spool pin.
  drawSpoolIcon(ctx, -52, -42, 18, look.trim);
  drawSuitIcon(ctx, 0, 52, -42, 20, { outlineWidth: 2 });

  // Neck.
  fillRR(ctx, -11, -104, 22, 26, 8, look.skin);
  strokeRR(ctx, -11, -104, 22, 26, 8, COLORS.ink, 2.4);

  // Hood or hair behind the head.
  if (look.hat === 'hood') {
    ctx.beginPath();
    ctx.ellipse(0, -126, 48, 52, 0, Math.PI, Math.PI * 2);
    ctx.lineTo(48, -96);
    ctx.bezierCurveTo(36, -112, -36, -112, -48, -96);
    ctx.closePath();
    ctx.fillStyle = look.cloak;
    ctx.fill();
    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.strokeStyle = look.trim;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, -126, 44, Math.PI * 1.08, Math.PI * 1.92);
    ctx.stroke();
  }

  // Hair mass behind the face.
  ctx.beginPath();
  ctx.ellipse(0, -132, 38, 40, 0, 0, Math.PI * 2);
  ctx.fillStyle = look.hair;
  ctx.fill();
  ctx.strokeStyle = COLORS.ink;
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Face.
  ctx.beginPath();
  ctx.ellipse(0, -126, 29, 33, 0, 0, Math.PI * 2);
  ctx.fillStyle = look.skin;
  ctx.fill();
  ctx.strokeStyle = COLORS.ink;
  ctx.lineWidth = 2.6;
  ctx.stroke();
  // Ears.
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(side * 29, -124, 7, 0, Math.PI * 2);
    ctx.fillStyle = look.skin;
    ctx.fill();
    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = 2.2;
    ctx.stroke();
  }

  // Hair fringe.
  ctx.beginPath();
  ctx.moveTo(-30, -140);
  ctx.bezierCurveTo(-24, -164, 22, -168, 32, -140);
  ctx.bezierCurveTo(18, -150, 8, -144, 0, -152);
  ctx.bezierCurveTo(-10, -144, -20, -150, -30, -140);
  ctx.closePath();
  ctx.fillStyle = look.hair;
  ctx.fill();
  ctx.strokeStyle = COLORS.ink;
  ctx.lineWidth = 2.4;
  ctx.stroke();

  // Hat / crown / halo.
  drawHat(ctx, look, mood);

  // Eyes: bright, readable even at thumbnail size.
  const eyeY = -128;
  for (const side of [-1, 1]) {
    const ex = side * 12;
    ctx.beginPath();
    ctx.ellipse(ex, eyeY, 7.5, 6.2, side * 0.08, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = 1.8;
    ctx.stroke();
    if (mood === 'defeated') {
      // Closed, downcast eyes.
      ctx.beginPath();
      ctx.moveTo(ex - 6, eyeY);
      ctx.quadraticCurveTo(ex, eyeY + 4, ex + 6, eyeY);
      ctx.strokeStyle = COLORS.ink;
      ctx.lineWidth = 2.4;
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(ex, eyeY, 3.6, 0, Math.PI * 2);
      ctx.fillStyle = look.eye;
      ctx.fill();
      ctx.strokeStyle = COLORS.ink;
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(ex, eyeY, 1.6, 0, Math.PI * 2);
      ctx.fillStyle = COLORS.ink;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(ex - 1.2, eyeY - 1.4, 1, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
    }
    // Brow.
    ctx.beginPath();
    if (mood === 'defeated') {
      ctx.moveTo(ex - 8, eyeY - 10 - side * 2);
      ctx.lineTo(ex + 8, eyeY - 13 + side * 2);
    } else {
      ctx.moveTo(ex - 8, eyeY - 13 + side * 2);
      ctx.lineTo(ex + 8, eyeY - 10 - side * 2);
    }
    ctx.strokeStyle = look.hair === '#f5f0e0' || look.hair === '#f2e6c8' || look.hair === '#d9e8f5' ? COLORS.ink : look.hair;
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.stroke();
  }

  // Nose and mouth.
  ctx.strokeStyle = 'rgba(23,26,53,0.5)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(0, -122);
  ctx.lineTo(-2, -114);
  ctx.lineTo(3, -113);
  ctx.stroke();
  ctx.beginPath();
  if (mood === 'defeated') {
    ctx.moveTo(-8, -104);
    ctx.quadraticCurveTo(0, -110, 8, -104);
  } else {
    ctx.moveTo(-9, -105);
    ctx.quadraticCurveTo(0, -99, 10, -106);
  }
  ctx.strokeStyle = COLORS.ink;
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  ctx.stroke();

  // Cheek stitches.
  ctx.strokeStyle = 'rgba(229,72,77,0.35)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-22, -112);
  ctx.lineTo(-16, -112);
  ctx.moveTo(16, -112);
  ctx.lineTo(22, -112);
  ctx.stroke();

  // Storm shuttle / needle in the right hand, with a glowing thread.
  ctx.save();
  ctx.translate(68, -34);
  ctx.rotate(-0.55);
  fillRR(ctx, -5, -38, 10, 76, 5, look.trim);
  strokeRR(ctx, -5, -38, 10, 76, 5, COLORS.ink, 2.2);
  ctx.beginPath();
  ctx.ellipse(0, -42, 16, 9, 0, 0, Math.PI * 2);
  ctx.fillStyle = COLORS.gold;
  ctx.fill();
  ctx.strokeStyle = COLORS.ink;
  ctx.lineWidth = 2.2;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0, -48);
  ctx.bezierCurveTo(24, -74, 42, -44, 30, -18);
  ctx.strokeStyle = COLORS.gold;
  ctx.lineWidth = 2.5;
  ctx.setLineDash([6, 4]);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  ctx.restore();
}

function drawHat(ctx, look, mood) {
  const hat = look.hat;
  if (hat === 'crown') {
    ctx.beginPath();
    ctx.moveTo(-32, -152);
    ctx.lineTo(-38, -178);
    ctx.lineTo(-20, -164);
    ctx.lineTo(-12, -186);
    ctx.lineTo(0, -168);
    ctx.lineTo(12, -186);
    ctx.lineTo(20, -164);
    ctx.lineTo(38, -178);
    ctx.lineTo(32, -152);
    ctx.closePath();
    ctx.fillStyle = COLORS.gold;
    ctx.fill();
    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = 2.6;
    ctx.lineJoin = 'round';
    ctx.stroke();
    drawBolt(ctx, 0, -164, 16, COLORS.ink);
    fillRR(ctx, -32, -154, 64, 8, 4, look.trim);
    strokeRR(ctx, -32, -154, 64, 8, 4, COLORS.ink, 2);
  } else if (hat === 'cap') {
    ctx.beginPath();
    ctx.ellipse(0, -158, 38, 13, -0.08, 0, Math.PI * 2);
    ctx.fillStyle = look.trim;
    ctx.fill();
    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = 2.4;
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(12, -164, 22, 12, -0.18, Math.PI, Math.PI * 2);
    ctx.fillStyle = look.cloak;
    ctx.fill();
    ctx.stroke();
  } else if (hat === 'bun') {
    ctx.beginPath();
    ctx.arc(0, -174, 18, 0, Math.PI * 2);
    ctx.fillStyle = look.hair;
    ctx.fill();
    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = 2.6;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, -174, 10, 0, Math.PI * 2);
    ctx.strokeStyle = look.trim;
    ctx.lineWidth = 2.5;
    ctx.stroke();
  } else if (hat === 'spikes') {
    for (let i = -2; i <= 2; i += 1) {
      ctx.beginPath();
      ctx.moveTo(i * 14 - 6, -152);
      ctx.lineTo(i * 16, -188 + Math.abs(i) * 8);
      ctx.lineTo(i * 14 + 6, -152);
      ctx.closePath();
      ctx.fillStyle = look.trim;
      ctx.fill();
      ctx.strokeStyle = COLORS.ink;
      ctx.lineWidth = 2.2;
      ctx.stroke();
    }
  } else if (hat === 'halo') {
    ctx.save();
    ctx.strokeStyle = COLORS.gold;
    ctx.lineWidth = 5;
    ctx.shadowColor = COLORS.gold;
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.ellipse(0, -172, 34, 10, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(0, -172, 34, 10, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else if (hat === 'plume') {
    ctx.beginPath();
    ctx.moveTo(10, -160);
    ctx.bezierCurveTo(40, -196, 62, -174, 44, -150);
    ctx.bezierCurveTo(34, -164, 24, -160, 10, -160);
    ctx.closePath();
    ctx.fillStyle = look.trim;
    ctx.fill();
    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = 2.2;
    ctx.stroke();
  }
  // A small mood mark: storm spark for confident, rain drop for defeated.
  if (mood === 'defeated') {
    ctx.save();
    ctx.strokeStyle = 'rgba(126, 200, 255, 0.85)';
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath();
      ctx.moveTo(-24 + i * 24, -196);
      ctx.lineTo(-28 + i * 24, -184);
      ctx.stroke();
    }
    ctx.restore();
  }
}

export function drawHeroPortrait(ctx, x, y, w, h, opts = {}) {
  const hero = {
    look: { cloak: '#e06a3b', trim: '#ffd166', skin: '#f3c9a4', hair: '#4a2a2a', hat: 'circlet', eye: '#fff0a8' },
  };
  drawRivalPortrait(ctx, hero, x, y, w, h, { ...opts, mood: opts.mood || 'confident' });
}

/** The central 140px Counter Loom wheel: five suit icons in a ring with clockwise beats arrows. */
export function drawCounterWheel(ctx, cx, cy, r, opts = {}) {
  const activeSuits = opts.activeSuits || [];
  const t = opts.t || 0;
  ctx.save();
  // Outer glow.
  const glow = ctx.createRadialGradient(cx, cy, r * 0.2, cx, cy, r * 1.25);
  glow.addColorStop(0, 'rgba(255,220,130,0.28)');
  glow.addColorStop(1, 'rgba(255,220,130,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 1.25, 0, Math.PI * 2);
  ctx.fill();

  // Disc.
  ctx.save();
  ctx.shadowColor = 'rgba(5,8,28,0.45)';
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 5;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = '#16245c';
  ctx.fill();
  ctx.restore();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.strokeStyle = COLORS.gold;
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.9, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255,236,180,0.6)';
  ctx.lineWidth = 1.6;
  ctx.setLineDash([6, 5]);
  ctx.stroke();
  ctx.setLineDash([]);

  // Inner woven rings.
  ctx.strokeStyle = 'rgba(126, 240, 207, 0.22)';
  ctx.lineWidth = 1.5;
  for (let i = 1; i <= 3; i += 1) {
    ctx.beginPath();
    ctx.arc(cx, cy, r * (0.28 + i * 0.14), 0, Math.PI * 2);
    ctx.stroke();
  }

  // Five suit icons around the ring.
  const order = [0, 1, 2, 3, 4];
  const iconR = r * 0.61;
  const positions = [];
  for (let i = 0; i < 5; i += 1) {
    const a = -Math.PI / 2 + (i * Math.PI * 2) / 5;
    positions.push({ x: cx + Math.cos(a) * iconR, y: cy + Math.sin(a) * iconR, a });
  }
  // Clockwise arrows between neighbouring icons (each beats the next).
  for (let i = 0; i < 5; i += 1) {
    const a1 = -Math.PI / 2 + (i * Math.PI * 2) / 5 + 0.36;
    const a2 = -Math.PI / 2 + ((i + 1) * Math.PI * 2) / 5 - 0.36;
    const rr0 = r * 0.82;
    const x1 = cx + Math.cos(a1) * rr0;
    const y1 = cy + Math.sin(a1) * rr0;
    const x2 = cx + Math.cos(a2) * rr0;
    const y2 = cy + Math.sin(a2) * rr0;
    arrow(ctx, x1, y1, x2, y2, COLORS.gold, 2.2, [4, 3], 7);
  }
  // Icons on top of the arrows.
  for (let i = 0; i < 5; i += 1) {
    const pos = positions[i];
    const active = activeSuits.includes(order[i]);
    ctx.save();
    ctx.beginPath();
    ctx.arc(pos.x, pos.y, r * 0.25, 0, Math.PI * 2);
    ctx.fillStyle = active ? 'rgba(255,236,170,0.22)' : 'rgba(10,16,48,0.55)';
    ctx.fill();
    ctx.strokeStyle = active ? COLORS.gold : 'rgba(255,236,180,0.35)';
    ctx.lineWidth = active ? 2.5 : 1.2;
    ctx.stroke();
    ctx.restore();
    drawSuitIcon(ctx, order[i], pos.x, pos.y, r * 0.31, {
      glow: active ? SUITS[order[i]].color : null, glowBlur: 8,
      outlineWidth: 2,
    });
  }

  // Centre label.
  text(ctx, 'COUNTER', cx, cy - 2, { size: 8.5, family: FONT.display, color: COLORS.gold, align: 'center', weight: '900' });
  text(ctx, 'LOOM', cx, cy + 9, { size: 9.5, family: FONT.display, color: COLORS.cream, align: 'center', weight: '900' });
  ctx.restore();
}

/** Small 66px clash medallion for the two side lanes. */
export function drawClashMedallion(ctx, cx, cy, r, lane) {
  const color = lane.holder === 'player' ? COLORS.held : lane.holder === 'sef' ? COLORS.sef : COLORS.knot;
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(14, 20, 56, 0.92)';
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, r - 5, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255,236,180,0.35)';
  ctx.lineWidth = 1.2;
  ctx.setLineDash([4, 4]);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  // Tiny suit pair at the top.
  const ps = lane.p.suit;
  const ss = lane.s.suit;
  if (ps >= 0 && ss >= 0) {
    drawSuitIcon(ctx, ps, cx - 15, cy - r * 0.52, 16, { outlineWidth: 1.6 });
    drawSuitIcon(ctx, ss, cx + 15, cy - r * 0.52, 16, { outlineWidth: 1.6 });
    text(ctx, lane.holder === 'player' ? '>' : lane.holder === 'sef' ? '<' : '=', cx, cy - r * 0.52 + 5, {
      size: 14, family: FONT.display, color, align: 'center', weight: '900',
    });
  }
  text(ctx, `${lane.p.power}${lane.holder === 'player' ? '>' : lane.holder === 'sef' ? '<' : '='}${lane.s.power}`, cx, cy + r * 0.34, {
    size: 20, family: FONT.display, color: COLORS.cream, align: 'center', weight: '900', stroke: COLORS.ink, strokeWidth: 3,
  });
  text(ctx, lane.holder === 'player' ? 'HELD' : lane.holder === 'sef' ? 'SEF' : 'KNOT', cx, cy + r * 0.7, {
    size: 10.5, family: FONT.display, color, align: 'center', weight: '900',
  });
}

/** Golden victory flourish: ribbons, confetti stitches and stars. */
export function drawVictoryFlourish(ctx, t = 1) {
  const p = clamp(t, 0, 1);
  ctx.save();
  ctx.globalAlpha = 0.9;
  // Ribbons from the top corners.
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(side === -1 ? 0 : 1024, 0);
    ctx.scale(side, 1);
    ctx.beginPath();
    ctx.moveTo(0, 30);
    ctx.bezierCurveTo(120, 50 + p * 20, 190, 160, 250, 240);
    ctx.bezierCurveTo(200, 210, 110, 150, 0, 130);
    ctx.closePath();
    ctx.fillStyle = side === -1 ? 'rgba(255,200,74,0.75)' : 'rgba(255,107,94,0.65)';
    ctx.fill();
    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.restore();
  }
  // Confetti stitches.
  const colors = [COLORS.gold, COLORS.coral, COLORS.mint, '#7aa7ff', '#ff9ee0', '#fff3d2'];
  for (let i = 0; i < 70; i += 1) {
    const seed = (i * 9301 + 49297) % 233280;
    const rx = (seed / 233280) * 1024;
    const ry = ((seed * 7) % 233280) / 233280 * 520 + 30;
    const angle = ((seed * 13) % 360) * (Math.PI / 180) + p * 0.8;
    const len = 10 + (i % 5) * 4;
    ctx.save();
    ctx.translate(rx, ry);
    ctx.rotate(angle);
    ctx.globalAlpha = 0.55 + 0.35 * Math.sin(i + p * 3);
    ctx.strokeStyle = colors[i % colors.length];
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-len / 2, 0);
    ctx.lineTo(len / 2, 0);
    ctx.stroke();
    ctx.restore();
  }
  // Stars around the title.
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2 + p * 0.4;
    const rad = 210 + (i % 3) * 30;
    const sx = 512 + Math.cos(a) * rad;
    const sy = 150 + Math.sin(a) * rad * 0.55;
    ctx.save();
    ctx.globalAlpha = 0.55 + 0.35 * Math.sin(i * 1.7 + p * 4);
    drawStar(ctx, sx, sy, 8 + (i % 3) * 3, i % 2 ? COLORS.gold : '#fff3d2', 5, 0.42);
    ctx.restore();
  }
  ctx.restore();
}

/** Symmetric broken-loom art for the defeat screen. */
export function drawDefeatArt(ctx, t = 1) {
  const p = clamp(t, 0, 1);
  ctx.save();
  // Mirrored storm arcs.
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(512, 0);
    ctx.scale(side, 1);
    ctx.strokeStyle = 'rgba(255, 200, 120, 0.55)';
    ctx.lineWidth = 4;
    ctx.setLineDash([12, 8]);
    ctx.beginPath();
    ctx.moveTo(80, 40);
    ctx.bezierCurveTo(220, 80, 250, 220, 420, 250);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle = 'rgba(255, 107, 94, 0.7)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(120, 60);
    ctx.bezierCurveTo(250, 110, 260, 230, 430, 280);
    ctx.stroke();
    ctx.restore();
  }
  // Central broken thread, two ends curling apart.
  ctx.strokeStyle = COLORS.gold;
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(500, 60);
  ctx.bezierCurveTo(470, 120, 520, 170, 486, 230);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(524, 60);
  ctx.bezierCurveTo(556, 120, 506, 170, 538, 230);
  ctx.stroke();
  // Rain stitches.
  ctx.strokeStyle = 'rgba(160, 210, 255, 0.45)';
  ctx.lineWidth = 2.5;
  for (let i = 0; i < 34; i += 1) {
    const seed = (i * 7919 + 104729) % 99991;
    const rx = (seed / 99991) * 1024;
    const ry = 40 + ((seed * 11) % 99991) / 99991 * 500 + p * 14;
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - 8, ry + 20);
    ctx.stroke();
  }
  ctx.restore();
}

/** Title-screen loom arch and hanging warp threads. */
export function drawLoomArch(ctx, t = 0) {
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 200, 74, 0.75)';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(70, 620);
  ctx.lineTo(70, 160);
  ctx.bezierCurveTo(70, 30, 954, 30, 954, 160);
  ctx.lineTo(954, 620);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(23,26,53,0.65)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(70, 620);
  ctx.lineTo(70, 160);
  ctx.bezierCurveTo(70, 30, 954, 30, 954, 160);
  ctx.lineTo(954, 620);
  ctx.stroke();
  // Hanging warp threads with small beads.
  for (let i = 0; i < 13; i += 1) {
    const x = 110 + i * 67;
    const top = 70 + Math.abs(6 - i) * 5;
    ctx.strokeStyle = 'rgba(255, 236, 180, 0.22)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([5, 7]);
    ctx.beginPath();
    ctx.moveTo(x, top);
    ctx.lineTo(x, 620);
    ctx.stroke();
    ctx.setLineDash([]);
    drawDiamond(ctx, x, top + 20 + (i % 3) * 12, 5, i % 2 ? COLORS.gold : 'rgba(255,243,210,0.7)');
  }
  ctx.restore();
}

export function drawSuitLegend(ctx, x, y, size = 22, gap = 92) {
  // Five icons with names, used on title and endings.
  for (let i = 0; i < 5; i += 1) {
    const px = x + i * gap;
    drawSuitIcon(ctx, i, px, y, size, {});
    text(ctx, SUITS[i].name, px + size * 0.65, y + 5, {
      size: 13, family: FONT.body, color: COLORS.cream, weight: 'bold', stroke: COLORS.ink, strokeWidth: 3,
    });
  }
}

export function drawMiniHeart(ctx, x, y, size) {
  drawHeart(ctx, x, y, size, COLORS.coral);
}
