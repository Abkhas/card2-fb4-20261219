// Pure lane and chain arithmetic. No drawing, no browser, no mutation of the game.
import { CARD_BY_ID, cardEnd } from './cards.js';
import { RELIC_BY_ID } from './relics.js';
import { beats } from './suits.js';

export const LANE_KEYS = ['warp', 'weft', 'fringe'];
export const LANE_NAMES = ['WARP', 'WEFT', 'FRINGE'];

/** Sum the passive numbers a rival has for one effect type, optionally for one lane. */
export function passiveTotal(passives, type, lane = -1) {
  let total = 0;
  for (const p of passives || []) {
    if (p.type !== type) continue;
    if (type === 'laneBonus' && p.lane !== lane) continue;
    total += p.n || 0;
  }
  return total;
}

/** Sum the permanent bonuses carried by the player's relics. */
export function relicTotals(relics) {
  const totals = {
    maxLife: 0, thread: 0, openingDraw: 0, suitEdge: [0, 0, 0, 0, 0],
    chain: 0, counter: 0, ward: 0, mendTurn: 0, pactDiscount: 0,
  };
  for (const id of relics || []) {
    const relic = RELIC_BY_ID[id];
    if (!relic) continue;
    const e = relic.effect;
    if (e.type === 'suitEdge') totals.suitEdge[e.suit] += e.n;
    else totals[e.type] += e.n;
  }
  return totals;
}

export function cardEffect(instance) {
  return CARD_BY_ID[instance.cardId].effect;
}

export function activeEnd(instance) {
  const card = CARD_BY_ID[instance.cardId];
  return cardEnd(card, instance.end);
}

function playerLanePower(game, lane, totals) {
  const inst = lane.player;
  if (!inst) return { power: 0, value: 0, edge: 0, relicEdge: 0, counter: 0, suit: -1, instance: null };
  const card = CARD_BY_ID[inst.cardId];
  const end = cardEnd(card, inst.end);
  const edge = card.effect && card.effect.type === 'edge' ? card.effect.n : 0;
  const relicEdge = totals.suitEdge[end.suit] || 0;
  let counter = 0;
  if (lane.sef) {
    const sefEnd = activeEnd(lane.sef);
    if (beats(end.suit, sefEnd.suit)) counter = 2 + totals.counter;
  }
  return { power: end.value + edge + relicEdge + counter, value: end.value, edge, relicEdge, counter, suit: end.suit, instance: inst };
}

function sefLanePower(game, lane, index) {
  const inst = lane.sef;
  if (!inst) return { power: 0, value: 0, edge: 0, passive: 0, bonus: 0, counter: 0, suit: -1, instance: null };
  const card = CARD_BY_ID[inst.cardId];
  const end = cardEnd(card, inst.end);
  const edge = card.effect && card.effect.type === 'edge' ? card.effect.n : 0;
  const passives = game.sef.passives;
  const passive = passiveTotal(passives, 'allBonus') + passiveTotal(passives, 'laneBonus', index);
  const bonus = inst.bonus || 0;
  let counter = 0;
  if (lane.player) {
    const pEnd = activeEnd(lane.player);
    if (beats(end.suit, pEnd.suit)) counter = 2 + passiveTotal(passives, 'counterBonus');
  }
  return { power: end.value + edge + passive + bonus + counter, value: end.value, edge, passive, bonus, counter, suit: end.suit, instance: inst };
}

/**
 * The whole board arithmetic in one pass.
 * Your storm counts all three of your lane powers plus CHAIN (when you hold 2+ lanes).
 * INCOMING counts Sef's powers in the lanes she holds plus her CHAIN.
 */
export function computeBoard(game) {
  const totals = relicTotals(game.player.relics);
  const lanes = [];
  let playerHeld = 0;
  let sefHeld = 0;
  let rawStorm = 0;
  let incoming = 0;
  let playerChainCards = 0;
  let sefChainCards = 0;

  for (let i = 0; i < 3; i += 1) {
    const lane = game.lanes[i];
    const p = playerLanePower(game, lane, totals);
    const s = sefLanePower(game, lane, i);
    let holder = 'knot';
    if (p.power > s.power) holder = 'player';
    else if (s.power > p.power) holder = 'sef';
    if (holder === 'player') {
      playerHeld += 1;
      const eff = lane.player ? cardEffect(lane.player) : null;
      if (eff && eff.type === 'chain') playerChainCards += eff.n;
    } else if (holder === 'sef') {
      sefHeld += 1;
      const eff = lane.sef ? cardEffect(lane.sef) : null;
      if (eff && eff.type === 'chain') sefChainCards += eff.n;
    }
    rawStorm += p.power;
    if (holder === 'sef') incoming += s.power;
    lanes.push({ index: i, p, s, holder, margin: p.power - s.power });
  }

  const chainBase = playerHeld === 3 ? 6 : playerHeld === 2 ? 3 : 0;
  const chain = playerHeld >= 2 ? chainBase + playerChainCards + totals.chain : 0;
  const sefChainBase = sefHeld === 3 ? 6 : sefHeld === 2 ? 3 : 0;
  const sefChain = sefHeld >= 2 ? sefChainBase + sefChainCards + passiveTotal(game.sef.passives, 'chainBonus') : 0;
  incoming += sefChain;
  const armor = passiveTotal(game.sef.passives, 'armor');
  const storm = Math.max(0, rawStorm + chain - armor);
  const netIncoming = Math.max(0, incoming - game.player.ward);
  const lethal = storm >= game.sef.life;
  const playerDead = netIncoming >= game.player.life && !lethal;

  return {
    lanes, playerHeld, sefHeld, rawStorm, chainBase, playerChainCards,
    relicChain: totals.chain, chain, sefChainBase, sefChainCards, sefChain,
    armor, storm, incoming, netIncoming, lethal, playerDead,
    sefAfter: Math.max(0, game.sef.life - storm),
    playerAfter: lethal ? game.player.life : Math.max(0, game.player.life - netIncoming),
    totals,
  };
}

export function chainEquation(board) {
  const p = board.lanes.map((lane) => lane.p.power);
  const base = `${p[0]} + ${p[1]} + ${p[2]} + CHAIN +${board.chain}`;
  if (board.armor > 0) return `${base} − ARMOR ${board.armor} = ${board.storm}`;
  return `${base} = ${board.storm}`;
}

export function laneStatus(lane) {
  if (lane.holder === 'player') return `${lane.p.power} > ${lane.s.power} · HELD`;
  if (lane.holder === 'sef') return `${lane.p.power} < ${lane.s.power} · SEF +${lane.s.power}`;
  return `${lane.p.power} = ${lane.s.power} · KNOT`;
}

export function laneHolderLabel(lane) {
  if (lane.holder === 'player') return 'HELD';
  if (lane.holder === 'sef') return `SEF +${lane.s.power}`;
  return 'KNOT';
}

export function describeLethalLine(board, game) {
  if (board.lethal) return `SEF ${game.sef.life}→0`;
  return `SEF ${game.sef.life}→${board.sefAfter}`;
}
