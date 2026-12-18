// The live table at 1024x640: top bar, rival zone with NEXT/THEN, three lanes with the Counter
// Loom, printed chain sum, three priced pacts, fanned hand, drag overlay and action buttons.
import { CARD_BY_ID, cardEnd } from './cards.js';
import { CONTRACT_BY_ID, contractLabel } from './contracts.js';
import { pactCost } from './engine.js';
import { L } from './layout.js';
import { chainEquation, computeBoard, laneStatus, LANE_NAMES } from './scoring.js';
import { counterSuit, SUITS } from './suits.js';
import { COLORS, FONT } from './theme.js';
import {
  drawClashMedallion, drawCounterWheel, drawRivalPortrait, drawSky,
} from './draw-art.js';
import { drawCard, drawGhostCard } from './draw-cards.js';
import {
  arrow, clamp, drawBolt, drawHeart, drawSpoolIcon, drawSuitIcon, fillRR, fitText,
  panel, setFont, stitchLine, strokeRR, text,
} from './draw-utils.js';

export function handRects(count) {
  const rects = [];
  if (count <= 0) return rects;
  const cardW = 112;
  const cardH = 150;
  const idealStep = 92;
  const maxSpread = 500;
  const totalSpread = Math.min(maxSpread, idealStep * Math.max(0, count - 1));
  const step = count > 1 ? totalSpread / (count - 1) : 0;
  const startX = 512 - totalSpread / 2 - cardW / 2;
  const center = (count - 1) / 2;
  for (let i = 0; i < count; i += 1) {
    const d = i - center;
    rects.push({
      x: startX + i * step,
      y: 488 + Math.abs(d) * 3.2,
      w: cardW,
      h: cardH,
      rot: d * 0.055,
      cx: startX + i * step + cardW / 2,
      cy: 488 + Math.abs(d) * 3.2 + cardH / 2,
    });
  }
  return rects;
}

function drawPortraitChip(ctx, rival, cx, cy, r) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = rival.look.cloak;
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  drawRivalPortrait(ctx, rival, cx - r * 1.05, cy - r * 1.02, r * 2.1, r * 2.1, { mood: 'confident' });
  ctx.restore();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.strokeStyle = COLORS.gold;
  ctx.lineWidth = 2.4;
  ctx.stroke();
}

function drawTopBar(ctx, view) {
  const { game, run } = view;
  const rival = game.rival;
  // Ribbon.
  ctx.save();
  ctx.fillStyle = 'rgba(13, 18, 52, 0.93)';
  ctx.fillRect(0, 0, L.width, 42);
  ctx.strokeStyle = COLORS.gold;
  ctx.lineWidth = 2;
  ctx.setLineDash([9, 6]);
  ctx.beginPath();
  ctx.moveTo(0, 42);
  ctx.lineTo(L.width, 42);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  drawPortraitChip(ctx, rival, 28, 21, 17);
  const nameFit = fitText(ctx, rival.name.toUpperCase(), 142, 19, { family: FONT.display, weight: '900' });
  text(ctx, nameFit.text, 52, 20, { size: nameFit.size, family: FONT.display, color: COLORS.cream, weight: '900' });
  const passFit = fitText(ctx, rival.passiveText, 150, 12.5, { family: FONT.body, weight: 'bold' });
  text(ctx, passFit.text, 52, 35, { size: passFit.size, family: FONT.body, color: COLORS.gold, weight: 'bold' });

  // Headline decision + number + loss.
  const headline = headlineFor(view);
  const hFit = fitText(ctx, headline, 600, 26, { family: FONT.display, weight: '900' });
  text(ctx, hFit.text, 512, 29, {
    size: hFit.size, family: FONT.display, color: COLORS.cream, align: 'center', weight: '900',
    stroke: COLORS.ink, strokeWidth: 5, shadow: 'rgba(0,0,0,0.35)', shadowX: 2, shadowY: 2,
  });

  // Deck and discard counts.
  text(ctx, `DECK ${game.player.deck.length} · DISCARD ${game.player.discard.length}`, 1014, 20, {
    size: 17, family: FONT.body, color: COLORS.cream, align: 'right', weight: 'bold',
  });
  text(ctx, `TURN ${game.turn} · ${run.relics.length} RELIC${run.relics.length === 1 ? '' : 'S'}`, 1014, 35, {
    size: 12.5, family: FONT.body, color: COLORS.muted, align: 'right', weight: 'bold',
  });
}

export function headlineFor(view) {
  const { game } = view;
  if (view.preview && view.preview.type === 'play') {
    const b = view.preview.board;
    const lane = LANE_NAMES[view.preview.laneIdx];
    if (b.lethal) return `${lane}: ${b.storm} STORM · SEF ${game.sef.life}→0 · WIN NOW`;
    return `${lane}: ${b.storm} STORM · TAKE ${b.netIncoming} · SEF ${game.sef.life}→${b.sefAfter}`;
  }
  const b = computeBoard(game);
  if (b.lethal) return `END TURN: ${b.storm} STORM · SEF ${game.sef.life}→0 · WIN NOW`;
  const mend = game.pactBought ? 0 : 2;
  const sefAfter = Math.min(game.sef.maxLife, b.sefAfter + mend);
  return `END TURN: ${b.storm} STORM · TAKE ${b.netIncoming} · SEF ${game.sef.life}→${sefAfter}`;
}

function drawIntentBanner(ctx, game, x, y, w, h) {
  const next = game.sef.next;
  const then = game.sef.then;
  const nextCard = CARD_BY_ID[next.card];
  const thenCard = CARD_BY_ID[then.card];
  const nextEnd = cardEnd(nextCard, next.end);
  const thenEnd = cardEnd(thenCard, then.end);
  const cs = counterSuit(nextEnd.suit);
  panel(ctx, x, y, w, h, { fill: 'rgba(14, 19, 56, 0.94)', r: 10, stroke: COLORS.gold, strokeWidth: 1.6, shadow: false });
  const segments = [
    { text: 'NEXT ', color: COLORS.gold },
    { text: `${LANE_NAMES[next.lane]} `, color: COLORS.cream },
    { suit: nextEnd.suit },
    { text: ` ${nextEnd.value}`, color: COLORS.cream, display: true },
    { text: '  → counter ', color: COLORS.muted },
    { suit: cs },
    { text: ` ${SUITS[cs].name.toUpperCase()}`, color: COLORS.gold },
    { text: '  ·  THEN ', color: COLORS.gold },
    { text: `${LANE_NAMES[then.lane]} `, color: COLORS.cream },
    { suit: thenEnd.suit },
    { text: ` ${thenEnd.value}`, color: COLORS.cream, display: true },
  ];
  let size = 16;
  let total = 0;
  for (const seg of segments) {
    if (seg.suit !== undefined) {
      seg.w = 19;
    } else {
      ctx.save();
      ctx.font = `${seg.display ? '900' : 'bold'} ${size}px ${seg.display ? FONT.display : FONT.body}`;
      seg.w = ctx.measureText(seg.text).width;
      ctx.restore();
    }
    total += seg.w;
  }
  if (total > w - 14) {
    size = 14;
    total = 0;
    for (const seg of segments) {
      if (seg.suit !== undefined) seg.w = 17;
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
  const midY = y + h / 2;
  for (const seg of segments) {
    if (seg.suit !== undefined) {
      drawSuitIcon(ctx, seg.suit, cursor + seg.w / 2, midY, seg.w - 2, { outlineWidth: 1.6 });
    } else {
      text(ctx, seg.text, cursor, midY + size * 0.34, {
        size, family: seg.display ? FONT.display : FONT.body, color: seg.color, weight: seg.display ? '900' : 'bold',
      });
    }
    cursor += seg.w;
  }
}

function drawRivalZone(ctx, view) {
  const { game } = view;
  const rival = game.rival;
  const sef = game.sef;
  const board = computeBoard(game);
  const previewBoard = view.preview && view.preview.type === 'play' ? view.preview.board : null;

  // Portrait.
  drawRivalPortrait(ctx, rival, L.rival.art.x, L.rival.art.y, L.rival.art.w, L.rival.art.h, {
    mood: sef.life <= sef.maxLife * 0.25 ? 'defeated' : 'confident',
  });

  // NEXT and THEN cards.
  const next = sef.next;
  const then = sef.then;
  drawCard(ctx, next.card, {
    x: L.rival.next.x, y: L.rival.next.y, w: L.rival.next.w, h: L.rival.next.h,
    end: next.end, owner: 'sef', tag: `NEXT · ${LANE_NAMES[next.lane]}`, rivalColor: rival.look.cloak,
  });
  drawCard(ctx, then.card, {
    x: L.rival.then.x, y: L.rival.then.y, w: L.rival.then.w, h: L.rival.then.h,
    end: then.end, owner: 'sef', tag: `THEN · ${LANE_NAMES[then.lane]}`, rivalColor: rival.look.cloak,
  });
  // Arrow between NEXT and THEN.
  arrow(ctx, L.rival.next.x + L.rival.next.w + 2, 115, L.rival.then.x - 2, 115, COLORS.gold, 2.5, null, 7);

  // Intent banner.
  drawIntentBanner(ctx, game, L.rival.banner.x, L.rival.banner.y, L.rival.banner.w, L.rival.banner.h);

  // Rival life.
  const lifeX = 1008;
  text(ctx, 'SEF LIFE', lifeX, 58, { size: 14, family: FONT.display, color: COLORS.gold, align: 'right', weight: '900' });
  const lifeColor = sef.life <= sef.maxLife * 0.25 ? COLORS.coral : COLORS.cream;
  text(ctx, String(sef.life), lifeX, 114, {
    size: 64, family: FONT.display, color: lifeColor, align: 'right', weight: '900',
    stroke: COLORS.ink, strokeWidth: 6, shadow: 'rgba(0,0,0,0.35)', shadowX: 3, shadowY: 3,
  });
  text(ctx, `/${sef.maxLife}`, 884, 114, { size: 18, family: FONT.body, color: COLORS.muted, weight: 'bold' });
  if (previewBoard) {
    const after = previewBoard.sefAfter;
    const label = after <= 0 ? `−${previewBoard.storm} → 0` : `−${previewBoard.storm} → ${after}`;
    text(ctx, label, lifeX, 132, {
      size: 19, family: FONT.display, color: after <= 0 ? COLORS.gold : COLORS.coral, align: 'right', weight: '900',
      stroke: COLORS.ink, strokeWidth: 4,
    });
  } else if (sef.life <= sef.maxLife * 0.25) {
    text(ctx, 'STORM-SHAKEN', lifeX, 132, { size: 13, family: FONT.display, color: COLORS.coral, align: 'right', weight: '900' });
  }

  // INCOMING.
  text(ctx, 'INCOMING', lifeX, 150, { size: 14, family: FONT.display, color: COLORS.coral, align: 'right', weight: '900' });
  const incoming = board.netIncoming;
  text(ctx, String(incoming), lifeX, 192, {
    size: 48, family: FONT.display, color: incoming > 0 ? COLORS.coral : COLORS.muted, align: 'right', weight: '900',
    stroke: COLORS.ink, strokeWidth: 5, shadow: 'rgba(0,0,0,0.3)', shadowX: 2, shadowY: 2,
  });
  if (board.ward > 0) {
    text(ctx, `WARD ${board.ward}`, 884, 192, { size: 13, family: FONT.display, color: '#8fd4ff', weight: '900' });
  }

  // Dashed targeting line from INCOMING to the lane that hurts most.
  let targetLane = -1;
  let best = -1;
  for (const lane of board.lanes) {
    if (lane.holder === 'sef' && lane.s.power > best) { best = lane.s.power; targetLane = lane.index; }
  }
  if (targetLane >= 0) {
    const lane = L.lanes[targetLane];
    const tx = lane.playerCard.x + lane.playerCard.w / 2;
    const ty = lane.playerCard.y - 4;
    ctx.save();
    ctx.strokeStyle = COLORS.coral;
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.moveTo(872, 170);
    ctx.bezierCurveTo(820, 190, tx + 30, 200, tx, ty);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
    arrow(ctx, tx + 8, ty - 12, tx, ty, COLORS.coral, 3, null, 10);
  }
}

function drawLaneGlyph(ctx, index, x, y, color) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  if (index === 0) {
    for (let i = -1; i <= 1; i += 1) {
      ctx.beginPath();
      ctx.moveTo(x + i * 5, y - 8);
      ctx.lineTo(x + i * 5, y + 8);
      ctx.stroke();
    }
  } else if (index === 1) {
    for (let i = -1; i <= 1; i += 1) {
      ctx.beginPath();
      ctx.moveTo(x - 8, y + i * 5);
      ctx.lineTo(x + 8, y + i * 5);
      ctx.stroke();
    }
  } else {
    for (let i = -1; i <= 1; i += 1) {
      ctx.beginPath();
      ctx.moveTo(x + i * 5 - 3, y - 8);
      ctx.lineTo(x + i * 5 + 3, y + 8);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawBoard(ctx, view) {
  const { game } = view;
  const board = computeBoard(game);
  const preview = view.preview && view.preview.type === 'play' ? view.preview : null;
  const previewBoard = preview ? preview.board : null;
  const laneFills = [COLORS.laneWarp, COLORS.laneWeft, COLORS.laneFringe];

  for (let i = 0; i < 3; i += 1) {
    const lane = L.lanes[i];
    const state = game.lanes[i];
    const info = board.lanes[i];
    const isPreviewLane = preview && preview.laneIdx === i;
    const isHintLane = view.hint && view.hint.laneIdx === i;
    const isHoverLane = view.hoverLane === i;

    // Lane panel.
    ctx.save();
    ctx.shadowColor = 'rgba(5,8,28,0.28)';
    ctx.shadowBlur = 12;
    ctx.shadowOffsetY = 4;
    fillRR(ctx, lane.x, lane.y, lane.w, lane.h, 14, laneFills[i]);
    ctx.restore();
    strokeRR(ctx, lane.x, lane.y, lane.w, lane.h, 14,
      isPreviewLane || isHintLane ? COLORS.gold : 'rgba(255, 222, 150, 0.55)',
      isPreviewLane || isHintLane ? 3 : 2);
    strokeRR(ctx, lane.x + 5, lane.y + 5, lane.w - 10, lane.h - 10, 10, 'rgba(255, 236, 180, 0.25)', 1.2, [7, 6]);
    if (isHoverLane || isPreviewLane) {
      ctx.save();
      ctx.globalAlpha = 0.12;
      fillRR(ctx, lane.x + 4, lane.y + 4, lane.w - 8, lane.h - 8, 11, COLORS.gold);
      ctx.restore();
    }

    // Lane header.
    drawLaneGlyph(ctx, i, lane.x + 20, lane.y + 16, COLORS.gold);
    text(ctx, lane.name, lane.x + 36, lane.y + 23, {
      size: 21, family: FONT.display, color: COLORS.cream, weight: '900', stroke: COLORS.ink, strokeWidth: 4,
    });
    // Small header pill: who holds it right now.
    const holder = info.holder;
    const pillColor = holder === 'player' ? COLORS.held : holder === 'sef' ? COLORS.sef : COLORS.knot;
    const pillText = holder === 'player' ? 'HELD' : holder === 'sef' ? 'SEF' : 'KNOT';
    fillRR(ctx, lane.x + lane.w - 76, lane.y + 6, 66, 20, 10, 'rgba(12, 17, 50, 0.8)');
    strokeRR(ctx, lane.x + lane.w - 76, lane.y + 6, 66, 20, 10, pillColor, 1.6);
    text(ctx, pillText, lane.x + lane.w - 43, lane.y + 21, { size: 12.5, family: FONT.display, color: pillColor, align: 'center', weight: '900' });

    // Sef's card.
    const sefInst = state.sef;
    if (sefInst) {
      drawCard(ctx, sefInst.cardId, {
        x: lane.rivalCard.x, y: lane.rivalCard.y, w: lane.rivalCard.w, h: lane.rivalCard.h,
        end: sefInst.end, owner: 'sef', rivalColor: game.rival.look.cloak,
      });
    }

    // Player card or empty slot.
    const playerInst = state.player;
    const ghostActive = (view.drag && view.drag.lane === i) || (preview && preview.laneIdx === i);
    if (playerInst) {
      drawCard(ctx, playerInst.cardId, {
        x: lane.playerCard.x, y: lane.playerCard.y, w: lane.playerCard.w, h: lane.playerCard.h,
        end: playerInst.end, owner: 'player', flippable: true, flipUsed: game.flipsUsed[i],
        selected: isPreviewLane || isHintLane,
        glow: isHintLane ? COLORS.mint : isPreviewLane ? COLORS.gold : null,
        affordable: true,
      });
      if (ghostActive) {
        // Keep the current stitch readable; the gold dashed seam and the dragged card mark the replacement.
        strokeRR(ctx, lane.playerCard.x - 3, lane.playerCard.y - 3, lane.playerCard.w + 6, lane.playerCard.h + 6, 12, COLORS.gold, 3, [8, 5]);
      }
    } else if (ghostActive) {
      drawGhostCard(ctx, lane.playerCard.x, lane.playerCard.y, lane.playerCard.w, lane.playerCard.h, {
        label: 'SNAP HERE', suit: preview ? cardEnd(CARD_BY_ID[game.player.hand[preview.handIdx].cardId], preview.end).suit : null,
        pulse: 0.5 + 0.5 * Math.sin((view.time || 0) * 5),
      });
    } else {
      ctx.save();
      strokeRR(ctx, lane.playerCard.x, lane.playerCard.y, lane.playerCard.w, lane.playerCard.h, 10, 'rgba(255,236,180,0.45)', 2, [7, 6]);
      fillRR(ctx, lane.playerCard.x + 4, lane.playerCard.y + 4, lane.playerCard.w - 8, lane.playerCard.h - 8, 8, 'rgba(10,16,48,0.2)');
      ctx.restore();
      text(ctx, 'YOUR', lane.playerCard.x + lane.playerCard.w / 2, lane.playerCard.y + 58, {
        size: 12, family: FONT.display, color: 'rgba(255,243,210,0.75)', align: 'center', weight: '900',
      });
      text(ctx, 'STITCH', lane.playerCard.x + lane.playerCard.w / 2, lane.playerCard.y + 74, {
        size: 12, family: FONT.display, color: 'rgba(255,243,210,0.75)', align: 'center', weight: '900',
      });
      text(ctx, '+', lane.playerCard.x + lane.playerCard.w / 2, lane.playerCard.y + 102, {
        size: 26, family: FONT.display, color: 'rgba(255,236,180,0.65)', align: 'center', weight: '900',
      });
    }

    // Central Counter Loom (Weft lane) or clash medallion (side lanes).
    if (i === 1) {
      const activeSuits = [];
      for (const l of board.lanes) {
        if (l.p.suit >= 0) activeSuits.push(l.p.suit);
        if (l.s.suit >= 0) activeSuits.push(l.s.suit);
      }
      drawCounterWheel(ctx, lane.medallion.x + lane.medallion.w / 2, lane.medallion.y + lane.medallion.h / 2, 70, {
        activeSuits, t: view.time || 0,
      });
    } else {
      const med = lane.medallion;
      drawClashMedallion(ctx, med.x + med.w / 2, med.y + med.h / 2, 33, info);
    }

    // Status strip.
    const strip = lane.status;
    const showPreview = isPreviewLane && previewBoard;
    const statusLane = showPreview ? previewBoard.lanes[i] : info;
    const statusText = showPreview
      ? `PREVIEW ${statusLane.p.power} ${statusLane.holder === 'player' ? '>' : statusLane.holder === 'sef' ? '<' : '='} ${statusLane.s.power} · ${statusLane.holder === 'player' ? 'HELD' : statusLane.holder === 'sef' ? 'SEF' : 'KNOT'}`
      : laneStatus(info);
    const statusColor = showPreview || isHintLane ? COLORS.gold : info.holder === 'player' ? COLORS.held : info.holder === 'sef' ? COLORS.sef : COLORS.knot;
    fillRR(ctx, strip.x, strip.y, strip.w, strip.h, 11, 'rgba(12, 17, 50, 0.88)');
    strokeRR(ctx, strip.x, strip.y, strip.w, strip.h, 11, statusColor, 1.8);
    const sFit = fitText(ctx, statusText, strip.w - 16, 17, { family: FONT.display, weight: '900' });
    text(ctx, sFit.text, strip.x + strip.w / 2, strip.y + 16.5, {
      size: sFit.size, family: FONT.display, color: statusColor, align: 'center', weight: '900',
    });
  }
}

function drawChainStrip(ctx, view) {
  const { game } = view;
  const board = computeBoard(game);
  const rect = L.chain;
  panel(ctx, rect.x, rect.y, rect.w, rect.h, { fill: 'rgba(13, 18, 52, 0.94)', r: 10, stroke: COLORS.gold, strokeWidth: 2, shadow: false });
  text(ctx, 'YOUR STORM', rect.x + 14, rect.y + 24, { size: 14, family: FONT.display, color: COLORS.gold, weight: '900' });
  const eq = chainEquation(board);
  const split = eq.lastIndexOf(' = ');
  const left = split >= 0 ? eq.slice(0, split) : eq;
  const right = split >= 0 ? eq.slice(split + 3) : '';
  ctx.save();
  ctx.font = `900 25px ${FONT.display}`;
  const wLeft = ctx.measureText(left).width;
  ctx.font = `900 25px ${FONT.display}`;
  const wEq = ctx.measureText(' = ').width;
  ctx.font = `900 30px ${FONT.display}`;
  const wRight = ctx.measureText(right).width;
  ctx.restore();
  const total = wLeft + wEq + wRight;
  const startX = 512 - total / 2;
  if (view.chainPop) {
    ctx.save();
    ctx.globalAlpha = 0.35 + 0.3 * view.chainPop;
    ctx.fillStyle = COLORS.gold;
    ctx.beginPath();
    ctx.ellipse(512 + total * 0.24, rect.y + 19, 48 + view.chainPop * 10, 17 + view.chainPop * 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  text(ctx, left, startX, rect.y + 27, {
    size: 25, family: FONT.display, color: COLORS.cream, weight: '900', stroke: COLORS.ink, strokeWidth: 4,
  });
  text(ctx, ' = ', startX + wLeft, rect.y + 27, {
    size: 25, family: FONT.display, color: COLORS.muted, weight: '900', stroke: COLORS.ink, strokeWidth: 4,
  });
  text(ctx, right, startX + wLeft + wEq, rect.y + 28, {
    size: 30, family: FONT.display, color: COLORS.gold, weight: '900', stroke: COLORS.ink, strokeWidth: 5,
  });
  // Right-hand breakdown.
  let breakdown = '';
  if (board.chain > 0) {
    const parts = [];
    if (board.chainBase > 0) parts.push(`${board.playerHeld} LANES +${board.chainBase}`);
    if (board.playerChainCards > 0) parts.push(`STORM KNOT +${board.playerChainCards}`);
    if (board.relicChain > 0) parts.push(`RELIC +${board.relicChain}`);
    breakdown = parts.join(' · ');
  } else {
    breakdown = 'HOLD 2 LANES FOR CHAIN';
  }
  const bFit = fitText(ctx, breakdown, 190, 13, { family: FONT.body, weight: 'bold' });
  text(ctx, bFit.text, rect.x + rect.w - 12, rect.y + 24, { size: bFit.size, family: FONT.body, color: COLORS.muted, align: 'right', weight: 'bold' });
}

function drawPacts(ctx, view) {
  const { game } = view;
  for (let i = 0; i < 3; i += 1) {
    const rect = L.pactButtons[i];
    const pact = game.pacts[i];
    if (!pact) continue;
    const contract = CONTRACT_BY_ID[pact.contractId];
    const cost = pactCost(game, i);
    const boughtThis = pact.bought;
    const locked = game.pactBought && !boughtThis;
    const affordable = cost <= game.player.thread;
    const hovered = view.hoverPact === i;
    const fill = boughtThis ? 'rgba(20, 92, 82, 0.95)' : locked ? 'rgba(22, 26, 56, 0.62)' : 'rgba(17, 23, 64, 0.94)';
    const border = boughtThis ? COLORS.held : locked ? 'rgba(160,170,210,0.35)' : hovered ? COLORS.gold : 'rgba(255,200,74,0.7)';
    panel(ctx, rect.x, rect.y, rect.w, rect.h, { fill, r: 10, stroke: border, strokeWidth: hovered ? 2.6 : 1.8, shadow: false });
    ctx.save();
    if (locked) ctx.globalAlpha = 0.55;
    // Number badge.
    ctx.beginPath();
    ctx.arc(rect.x + 22, rect.y + rect.h / 2, 14, 0, Math.PI * 2);
    ctx.fillStyle = boughtThis ? COLORS.held : COLORS.gold;
    ctx.fill();
    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = 2;
    ctx.stroke();
    text(ctx, String(i + 1), rect.x + 22, rect.y + rect.h / 2 + 6, {
      size: 18, family: FONT.display, color: COLORS.ink, align: 'center', weight: '900',
    });
    // Cost pill: spool icon + Thread cost, grouped so it cannot read as part of the effect.
    fillRR(ctx, rect.x + 38, rect.y + 13, 42, 24, 12, affordable ? 'rgba(255,200,74,0.16)' : 'rgba(229,56,74,0.18)');
    strokeRR(ctx, rect.x + 38, rect.y + 13, 42, 24, 12, affordable ? COLORS.gold : COLORS.coral, 1.4);
    drawSpoolIcon(ctx, rect.x + 50, rect.y + 25, 15, affordable ? COLORS.gold : COLORS.coral);
    text(ctx, String(cost), rect.x + 64, rect.y + 31, {
      size: 17, family: FONT.display, color: affordable ? COLORS.gold : COLORS.coral, weight: '900',
    });
    // Effect.
    const effect = contractLabel(contract);
    const effFit = fitText(ctx, effect, 132, 19, { family: FONT.display, weight: '900' });
    text(ctx, effFit.text, rect.x + 88, rect.y + 23, {
      size: effFit.size, family: FONT.display, color: COLORS.cream, weight: '900',
    });
    // Refusal loss / taken.
    const sub = boughtThis ? 'TAKEN' : `REFUSE: SEF +${contract.refuse}`;
    text(ctx, sub, rect.x + 88, rect.y + 42, {
      size: 14, family: FONT.body, color: boughtThis ? COLORS.held : COLORS.coral, weight: 'bold',
    });
    // Contract name, right aligned, small.
    const nameFit = fitText(ctx, contract.name, 86, 12.5, { family: FONT.body, weight: 'bold' });
    text(ctx, nameFit.text, rect.x + rect.w - 10, rect.y + 23, {
      size: nameFit.size, family: FONT.body, color: COLORS.muted, align: 'right', weight: 'bold',
    });
    ctx.restore();
  }
}

function drawPlayerBlocks(ctx, view) {
  const { game } = view;
  const p = game.player;
  // Thread block.
  text(ctx, 'THREAD', 14, 506, { size: 14, family: FONT.display, color: COLORS.gold, weight: '900' });
  text(ctx, String(p.thread), 14, 540, {
    size: 40, family: FONT.display, color: p.thread > 0 ? COLORS.cream : COLORS.coral, weight: '900',
    stroke: COLORS.ink, strokeWidth: 4,
  });
  text(ctx, `/${p.maxThread}`, 52, 539, { size: 19, family: FONT.body, color: COLORS.muted, weight: 'bold' });
  drawSpoolIcon(ctx, 96, 524, 24, COLORS.gold);
  // Thread pips.
  for (let i = 0; i < p.maxThread; i += 1) {
    fillRR(ctx, 16 + i * 15, 544, 11, 5, 2.5, i < p.thread ? COLORS.gold : 'rgba(255,255,255,0.18)');
  }

  // Life block.
  text(ctx, `YOUR LIFE · ${p.life}/${p.maxLife}`, 14, 574, { size: 14, family: FONT.display, color: COLORS.gold, weight: '900' });
  const lifeColor = p.life <= p.maxLife * 0.25 ? COLORS.coral : COLORS.cream;
  text(ctx, String(p.life), 14, 624, {
    size: 62, family: FONT.display, color: lifeColor, weight: '900',
    stroke: COLORS.ink, strokeWidth: 6, shadow: 'rgba(0,0,0,0.35)', shadowX: 3, shadowY: 3,
  });
  drawHeart(ctx, 118, 594, 28, COLORS.coral);
  if (view.preview && view.preview.type === 'play') {
    const pb = view.preview.board;
    text(ctx, `→ ${pb.playerAfter}`, 118, 624, {
      size: 18, family: FONT.display, color: pb.lethal ? COLORS.held : COLORS.coral,
      align: 'center', weight: '900', stroke: COLORS.ink, strokeWidth: 4,
    });
  }

  // Relic chip.
  const relics = p.relics;
  const starter = relics[0] ? relics[0] : null;
  let chip = 'NO RELIC';
  if (starter) {
    const names = { r01: 'THIMBLE', r02: 'HEARTY LOOM', r03: 'OAK SHUTTLE', r04: 'SKY ANCHOR', r05: 'SECOND SPOOL', r06: 'THIRD SPOOL', r07: 'STORM BOBBIN', r08: 'OPEN PALM', r09: 'WIDE WARP', r10: 'DEEP POCKET', r11: 'INDIGO NEEDLE', r12: 'MADDER NEEDLE', r13: 'SAFFRON NEEDLE', r14: 'VERDIGRIS NEEDLE', r15: 'VIOLET NEEDLE', r16: 'CHAIN CHARM', r17: 'LONG CHAIN', r18: 'BRIGHT LINK', r19: 'COUNTER BELL', r20: 'MIRROR STITCH', r21: 'HUSH WARD', r22: 'CLOUD CLOAK', r23: 'HEARTH THREAD', r24: 'BARGAIN SPOOL' };
    chip = `RELIC · ${names[starter] || 'KEEPSAKE'}${relics.length > 1 ? ` +${relics.length - 1}` : ''}`;
    if (starter === 'r01') chip += ' · MEND 1/TURN';
  }
  fillRR(ctx, 14, 628, 190, 14, 7, 'rgba(13,18,52,0.86)');
  strokeRR(ctx, 14, 628, 190, 14, 7, 'rgba(255,200,74,0.55)', 1.2);
  const cFit = fitText(ctx, chip, 180, 10.5, { family: FONT.body, weight: 'bold' });
  text(ctx, cFit.text, 109, 638.5, { size: cFit.size, family: FONT.body, color: COLORS.gold, align: 'center', weight: 'bold' });
}

function drawButtons(ctx, view) {
  const { game } = view;
  // Hint / Undo / Flip.
  const buttons = [
    { rect: L.hintBtn, label: 'HINT', key: 'H', active: true },
    { rect: L.undoBtn, label: 'UNDO', key: 'U', active: view.undoAvailable },
    { rect: L.flipBtn, label: 'FLIP', key: 'F', active: true },
  ];
  for (const b of buttons) {
    const r = b.rect;
    panel(ctx, r.x, r.y, r.w, r.h, {
      fill: b.active ? 'rgba(17, 23, 64, 0.94)' : 'rgba(17, 23, 64, 0.55)',
      r: 9, stroke: b.active ? COLORS.gold : 'rgba(160,170,210,0.3)', strokeWidth: 1.6, shadow: false,
    });
    ctx.save();
    if (!b.active) ctx.globalAlpha = 0.5;
    text(ctx, b.label, r.x + r.w / 2, r.y + 14, { size: 11.5, family: FONT.display, color: COLORS.cream, align: 'center', weight: '900' });
    text(ctx, b.key, r.x + r.w / 2, r.y + 26, { size: 10.5, family: FONT.body, color: COLORS.gold, align: 'center', weight: 'bold' });
    ctx.restore();
  }

  // END TURN.
  const r = L.endTurn;
  ctx.save();
  ctx.shadowColor = 'rgba(255,200,74,0.45)';
  ctx.shadowBlur = 16;
  const grad = ctx.createLinearGradient(r.x, r.y, r.x, r.y + r.h);
  grad.addColorStop(0, '#ffe08a');
  grad.addColorStop(1, '#f2a51f');
  fillRR(ctx, r.x, r.y, r.w, r.h, 14, grad);
  ctx.restore();
  strokeRR(ctx, r.x, r.y, r.w, r.h, 14, COLORS.ink, 3);
  strokeRR(ctx, r.x + 5, r.y + 5, r.w - 10, r.h - 10, 10, 'rgba(23,26,53,0.35)', 1.4, [6, 4]);
  text(ctx, 'END TURN', r.x + r.w / 2, r.y + 36, {
    size: 25, family: FONT.display, color: COLORS.ink, align: 'center', weight: '900',
  });
  text(ctx, 'SPACE', r.x + r.w / 2, r.y + 54, {
    size: 12, family: FONT.body, color: 'rgba(23,26,53,0.75)', align: 'center', weight: 'bold',
  });
}

function drawHand(ctx, view) {
  const { game } = view;
  const hand = game.player.hand;
  const dragIdx = view.drag ? view.drag.handIdx : -1;
  const visible = [];
  for (let i = 0; i < hand.length; i += 1) if (i !== dragIdx) visible.push(i);
  const rects = handRects(visible.length);
  const order = visible.map((handIdx, j) => ({ handIdx, rect: rects[j] }));
  // Draw non-hovered first, then hovered/selected/hinted on top.
  const isTop = (idx) => idx === view.hoverHand || idx === view.selectedHand || (view.hint && view.hint.handIdx === idx);
  order.sort((a, b) => Number(isTop(a.handIdx)) - Number(isTop(b.handIdx)));
  for (const { handIdx, rect } of order) {
    const inst = hand[handIdx];
    const card = CARD_BY_ID[inst.cardId];
    const top = isTop(handIdx);
    const hinted = view.hint && view.hint.handIdx === handIdx;
    const flipped = view.flippedHandIdx === handIdx || (inst.end === 1 && view.markFlipped && view.markFlipped.has(handIdx));
    ctx.save();
    if (top) {
      const lift = 24;
      const scale = 1.08;
      ctx.translate(rect.cx, rect.cy - lift);
      ctx.scale(scale, scale);
      ctx.translate(-rect.cx, -rect.cy);
      drawCard(ctx, card, {
        x: rect.x, y: rect.y, w: rect.w, h: rect.h, end: inst.end, owner: 'player',
        selected: true, hovered: true, flipped, affordable: card.cost <= game.player.thread,
        glow: hinted ? COLORS.mint : COLORS.gold,
      });
    } else {
      ctx.translate(rect.cx, rect.cy);
      ctx.rotate(rect.rot);
      ctx.translate(-rect.cx, -rect.cy);
      drawCard(ctx, card, {
        x: rect.x, y: rect.y, w: rect.w, h: rect.h, end: inst.end, owner: 'player',
        flipped, affordable: card.cost <= game.player.thread,
      });
    }
    ctx.restore();
    if (hinted) {
      const bw = 62;
      fillRR(ctx, rect.cx - bw / 2, rect.y - 34, bw, 20, 9, COLORS.mint);
      strokeRR(ctx, rect.cx - bw / 2, rect.y - 34, bw, 20, 9, COLORS.ink, 1.5);
      text(ctx, 'HINT', rect.cx, rect.y - 20, { size: 12, family: FONT.display, color: COLORS.ink, align: 'center', weight: '900' });
    }
  }
}

function drawDragOverlay(ctx, view) {
  const { game } = view;
  if (!view.drag) return;
  const drag = view.drag;
  const inst = game.player.hand[drag.handIdx];
  if (!inst) return;
  const card = CARD_BY_ID[inst.cardId];
  const lane = drag.lane >= 0 ? L.lanes[drag.lane] : null;
  const w = drag.w ?? L.dragCard.w;
  const h = drag.h ?? L.dragCard.h;
  const x = drag.x;
  const y = drag.y;
  if (lane) {
    const ghost = lane.playerCard;
    ctx.save();
    ctx.strokeStyle = COLORS.gold;
    ctx.lineWidth = 2.5;
    ctx.setLineDash([7, 6]);
    ctx.beginPath();
    ctx.moveTo(x + w / 2, y + h - 4);
    ctx.bezierCurveTo(x + w / 2 + 40, y + h + 20, ghost.x + ghost.w / 2, ghost.y - 32, ghost.x + ghost.w / 2, ghost.y - 6);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
    arrow(ctx, ghost.x + ghost.w / 2 + 10, ghost.y - 18, ghost.x + ghost.w / 2, ghost.y - 4, COLORS.gold, 2.5, null, 9);
  }
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2);
  ctx.rotate(-0.045);
  ctx.translate(-(x + w / 2), -(y + h / 2));
  drawCard(ctx, card, {
    x, y, w, h, end: drag.end, owner: 'player', selected: true, hovered: true,
    flipped: !!drag.flipped, glow: COLORS.gold, affordable: card.cost <= game.player.thread,
  });
  ctx.restore();
}

function drawToast(ctx, view) {
  if (!view.toast) return;
  const age = (view.time || 0) - view.toast.at;
  if (age < 0 || age > 2.4) return;
  const alpha = age > 1.8 ? 1 - (age - 1.8) / 0.6 : 1;
  ctx.save();
  ctx.globalAlpha = alpha;
  const tw = Math.min(420, 40 + view.toast.text.length * 9);
  fillRR(ctx, 512 - tw / 2, 212, tw, 30, 15, 'rgba(13,18,52,0.95)');
  strokeRR(ctx, 512 - tw / 2, 212, tw, 30, 15, COLORS.gold, 2);
  text(ctx, view.toast.text, 512, 232, { size: 15, family: FONT.display, color: COLORS.cream, align: 'center', weight: '900' });
  ctx.restore();
}

export function drawTable(ctx, view) {
  drawSky(ctx, { mode: 'table', t: view.time || 0 });
  drawTopBar(ctx, view);
  drawRivalZone(ctx, view);
  drawBoard(ctx, view);
  drawChainStrip(ctx, view);
  drawPacts(ctx, view);
  drawPlayerBlocks(ctx, view);
  drawButtons(ctx, view);
  drawHand(ctx, view);
  drawDragOverlay(ctx, view);
  drawToast(ctx, view);
  if (view.botMode) {
    fillRR(ctx, 430, 50, 164, 24, 12, 'rgba(13,18,52,0.9)');
    strokeRR(ctx, 430, 50, 164, 24, 12, COLORS.mint, 1.8);
    text(ctx, view.botMode === 'pass' ? 'AUTO-PASS' : 'AUTO-PLAY', 512, 67, { size: 13, family: FONT.display, color: COLORS.mint, align: 'center', weight: '900' });
  }
  if (view.paused) {
    ctx.save();
    ctx.fillStyle = 'rgba(8, 12, 36, 0.72)';
    ctx.fillRect(0, 0, L.width, L.height);
    ctx.restore();
    text(ctx, 'PAUSED', 512, 300, { size: 72, family: FONT.display, color: COLORS.cream, align: 'center', weight: '900', stroke: COLORS.ink, strokeWidth: 8 });
    text(ctx, 'Press P or Esc to resume', 512, 350, { size: 24, family: FONT.body, color: COLORS.gold, align: 'center', weight: 'bold' });
  }
}
