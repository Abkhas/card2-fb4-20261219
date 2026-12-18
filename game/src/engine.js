// The duel engine: plain state, legal actions, turn resolution and campaign flow.
// No browser APIs live here, so the same engine drives the page and the Node bot test.
import { CARDS, CARD_BY_ID } from './cards.js';
import { CONTRACTS, CONTRACT_BY_ID } from './contracts.js';
import { RELICS, RELIC_BY_ID, STARTER_RELIC } from './relics.js';
import { RIVALS } from './rivals.js';
import { hashSeed, shuffleInPlace } from './random.js';
import { computeBoard, passiveTotal, relicTotals } from './scoring.js';

export const BASE_LIFE = 40;
export const HAND_LIMIT = 9;
export const REFUSAL_MEND = 2;

export function cloneState(game) {
  return typeof structuredClone === 'function' ? structuredClone(game) : JSON.parse(JSON.stringify(game));
}

function makeInstance(game, cardId, end = 0) {
  return { uid: game.uid++, cardId, end: end === 1 ? 1 : 0 };
}

export function createRun(seed) {
  return {
    seed: seed >>> 0,
    rivalIndex: 0,
    relics: [STARTER_RELIC],
    wins: 0,
    totalTurns: 0,
    totalStorm: 0,
    completed: false,
  };
}

function fullDeckOrder() {
  return CARDS.map((card) => card.id);
}

function dealDeck(game, player, opts) {
  let order = Array.isArray(opts.deckOrder) && opts.deckOrder.length > 0 ? opts.deckOrder.slice() : null;
  if (!order) {
    order = fullDeckOrder();
    shuffleInPlace(game, order);
  } else {
    const seen = new Set(order);
    const rest = fullDeckOrder().filter((id) => !seen.has(id));
    shuffleInPlace(game, rest);
    order = order.concat(rest);
  }
  // drawCards pops from the end, so store the draw order reversed.
  player.deck = order.reverse();
}

export function createDuel(run, rivalIndex, opts = {}) {
  const rival = RIVALS[rivalIndex];
  const totals = relicTotals(run.relics);
  const game = {
    seed: run.seed,
    rivalIndex,
    rival,
    rngState: hashSeed(run.seed, rivalIndex, opts.salt || 0),
    uid: 1,
    turn: 0,
    phase: 'play',
    player: {
      life: BASE_LIFE + totals.maxLife,
      maxLife: BASE_LIFE + totals.maxLife,
      thread: 0,
      maxThread: 5,
      ward: 0,
      relics: run.relics.slice(),
      deck: [],
      hand: [],
      discard: [],
    },
    sef: {
      life: rival.life,
      maxLife: rival.life,
      passives: rival.passives,
      pattern: rival.pattern,
      nextIndex: 2,
      next: rival.pattern[0],
      then: rival.pattern[1],
      stitchCount: 0,
      discard: [],
    },
    lanes: [],
    contractDeck: [],
    pacts: [],
    pactBought: false,
    flipsUsed: [false, false, false],
    stats: {
      turns: 0, stormDealt: 0, biggestStorm: 0, lanesHeld: 0,
      pactsTaken: 0, cardsPlayed: 0, flips: 0, damageTaken: 0, refusals: 0,
    },
    lastResolution: null,
    lossInfo: null,
    draft: [],
    draftPicked: null,
    winCause: null,
  };

  for (const opening of rival.opening) {
    game.lanes.push({ player: null, sef: makeInstance(game, opening.card, opening.end) });
  }
  dealDeck(game, game.player, opts);
  game.contractDeck = CONTRACTS.map((contract) => contract.id);
  shuffleInPlace(game, game.contractDeck);
  drawCards(game, 5);
  startPlayerTurn(game, { first: true, pactOffer: opts.pactOffer });
  return game;
}

export function startRun(seed) {
  const run = createRun(seed);
  const game = createDuel(run, 0);
  return { run, game };
}

function drawCards(game, count) {
  const p = game.player;
  for (let i = 0; i < count; i += 1) {
    if (p.deck.length === 0) {
      if (p.discard.length === 0) break;
      p.deck = p.discard.slice();
      p.discard = [];
      shuffleInPlace(game, p.deck);
    }
    const cardId = p.deck.pop();
    if (p.hand.length >= HAND_LIMIT) {
      p.discard.push(cardId);
    } else {
      p.hand.push(makeInstance(game, cardId, 0));
    }
  }
}

function offerPacts(game, override) {
  if (Array.isArray(override) && override.length === 3) {
    game.pacts = override.map((id) => ({ contractId: id, bought: false }));
    return;
  }
  if (game.contractDeck.length < 3) {
    game.contractDeck = CONTRACTS.map((contract) => contract.id);
    shuffleInPlace(game, game.contractDeck);
  }
  game.pacts = [];
  for (let i = 0; i < 3; i += 1) {
    game.pacts.push({ contractId: game.contractDeck.pop(), bought: false });
  }
}

export function startPlayerTurn(game, opts = {}) {
  const p = game.player;
  const totals = relicTotals(p.relics);
  game.turn += 1;
  game.stats.turns += 1;
  p.maxThread = Math.min(8, 4 + Math.ceil(game.turn / 2) + totals.thread);
  p.thread = p.maxThread;
  p.ward = totals.ward;
  if (totals.mendTurn > 0) p.life = Math.min(p.maxLife, p.life + totals.mendTurn);
  drawCards(game, 2 + (opts.first ? totals.openingDraw : 0));
  game.flipsUsed = [false, false, false];
  game.pactBought = false;
  offerPacts(game, opts.pactOffer);
  game.phase = 'play';
}

function applyPlayerEffect(game, effect) {
  if (!effect) return;
  const p = game.player;
  if (effect.type === 'draw') drawCards(game, effect.n);
  else if (effect.type === 'spool') p.thread = Math.min(9, p.thread + effect.n);
  else if (effect.type === 'mend') p.life = Math.min(p.maxLife, p.life + effect.n);
  else if (effect.type === 'sting') {
    game.sef.life = Math.max(0, game.sef.life - effect.n);
    if (game.sef.life <= 0) winDuel(game, null, 'sting');
  }
}

export function playCard(game, handIdx, laneIdx, end = 0) {
  if (game.phase !== 'play') return { ok: false, reason: 'phase' };
  const p = game.player;
  const inst = p.hand[handIdx];
  if (!inst || laneIdx < 0 || laneIdx > 2) return { ok: false, reason: 'invalid' };
  const card = CARD_BY_ID[inst.cardId];
  if (card.cost > p.thread) return { ok: false, reason: 'thread' };
  p.thread -= card.cost;
  p.hand.splice(handIdx, 1);
  inst.end = end === 1 ? 1 : 0;
  const lane = game.lanes[laneIdx];
  if (lane.player) p.discard.push(lane.player.cardId);
  lane.player = inst;
  game.stats.cardsPlayed += 1;
  applyPlayerEffect(game, card.effect);
  return { ok: true, card, laneIdx, end: inst.end };
}

export function flipHandCard(game, handIdx) {
  const inst = game.player.hand[handIdx];
  if (!inst) return false;
  inst.end = inst.end === 1 ? 0 : 1;
  return true;
}

export function flipLaneCard(game, laneIdx) {
  if (game.phase !== 'play') return false;
  const lane = game.lanes[laneIdx];
  if (!lane || !lane.player || game.flipsUsed[laneIdx]) return false;
  lane.player.end = lane.player.end === 1 ? 0 : 1;
  game.flipsUsed[laneIdx] = true;
  game.stats.flips += 1;
  return true;
}

export function pactCost(game, idx) {
  const pact = game.pacts[idx];
  if (!pact) return 99;
  const contract = CONTRACT_BY_ID[pact.contractId];
  return Math.max(0, contract.cost - relicTotals(game.player.relics).pactDiscount);
}

export function buyPact(game, idx) {
  if (game.phase !== 'play' || game.pactBought) return { ok: false, reason: 'locked' };
  const pact = game.pacts[idx];
  if (!pact || pact.bought) return { ok: false, reason: 'invalid' };
  const cost = pactCost(game, idx);
  if (cost > game.player.thread) return { ok: false, reason: 'thread' };
  const contract = CONTRACT_BY_ID[pact.contractId];
  game.player.thread -= cost;
  pact.bought = true;
  game.pactBought = true;
  game.stats.pactsTaken += 1;
  const eff = contract.effect;
  if (eff.type === 'draw') drawCards(game, eff.n);
  else if (eff.type === 'spool') game.player.thread = Math.min(9, game.player.thread + eff.n);
  else if (eff.type === 'mend') game.player.life = Math.min(game.player.maxLife, game.player.life + eff.n);
  else if (eff.type === 'ward') game.player.ward += eff.n;
  else if (eff.type === 'sting') {
    game.sef.life = Math.max(0, game.sef.life - eff.n);
    if (game.sef.life <= 0) winDuel(game, null, 'sting');
  }
  return { ok: true, contract, cost };
}

function buildResolution(game, board) {
  return {
    turn: game.turn,
    storm: board.storm,
    incoming: board.incoming,
    netIncoming: board.netIncoming,
    ward: game.player.ward,
    chain: board.chain,
    chainBase: board.chainBase,
    chainCards: board.playerChainCards,
    sefChain: board.sefChain,
    playerHeld: board.playerHeld,
    sefHeld: board.sefHeld,
    armor: board.armor,
    lanes: board.lanes.map((lane) => ({
      index: lane.index,
      p: lane.p.power,
      s: lane.s.power,
      holder: lane.holder,
      pSuit: lane.p.suit,
      sSuit: lane.s.suit,
      pValue: lane.p.value,
      sValue: lane.s.value,
      pCard: lane.p.instance ? lane.p.instance.cardId : null,
      sCard: lane.s.instance ? lane.s.instance.cardId : null,
      pCounter: lane.p.counter,
      sCounter: lane.s.counter,
    })),
    sefBefore: game.sef.life,
    sefAfter: Math.max(0, game.sef.life - board.storm),
    playerBefore: game.player.life,
    playerAfter: board.lethal ? game.player.life : Math.max(0, game.player.life - board.netIncoming),
    pactBought: game.pactBought,
    refusalMend: 0,
  };
}

function sefPlayNext(game) {
  const sef = game.sef;
  const next = sef.next;
  const lane = game.lanes[next.lane];
  if (lane.sef) sef.discard.push(lane.sef.cardId);
  const inst = makeInstance(game, next.card, next.end);
  sef.stitchCount += 1;
  const every = passiveTotal(sef.passives, 'everyThird');
  if (every > 0 && sef.stitchCount % 3 === 0) inst.bonus = every;
  lane.sef = inst;
  const mend = passiveTotal(sef.passives, 'mendTurn');
  if (mend > 0) sef.life = Math.min(sef.maxLife, sef.life + mend);
  sef.next = sef.then;
  sef.then = sef.pattern[sef.nextIndex % sef.pattern.length];
  sef.nextIndex += 1;
}

export function endTurn(game) {
  if (game.phase !== 'play') return null;
  const board = computeBoard(game);
  const resolution = buildResolution(game, board);
  const p = game.player;
  const sef = game.sef;

  sef.life = Math.max(0, sef.life - board.storm);
  game.stats.stormDealt += board.storm;
  game.stats.biggestStorm = Math.max(game.stats.biggestStorm, board.storm);
  game.stats.lanesHeld += board.playerHeld;
  if (sef.life <= 0) {
    winDuel(game, resolution, 'storm');
    return resolution;
  }

  const taken = board.netIncoming;
  p.life = Math.max(0, p.life - taken);
  game.stats.damageTaken += taken;
  if (p.life <= 0) {
    loseDuel(game, resolution);
    return resolution;
  }

  if (!game.pactBought) {
    const before = sef.life;
    sef.life = Math.min(sef.maxLife, sef.life + REFUSAL_MEND);
    resolution.refusalMend = sef.life - before;
    game.stats.refusals += 1;
  }

  sefPlayNext(game);
  game.lastResolution = resolution;
  startPlayerTurn(game);
  return resolution;
}

function winDuel(game, resolution, cause) {
  if (game.phase !== 'play') return;
  game.phase = 'victory';
  game.winCause = cause || 'storm';
  game.lastResolution = resolution || buildResolution(game, computeBoard(game));
  const owned = new Set(game.player.relics);
  const pool = RELICS.filter((relic) => !owned.has(relic.id)).map((relic) => relic.id);
  shuffleInPlace(game, pool);
  game.draft = pool.slice(0, 3);
  game.draftPicked = null;
}

function loseDuel(game, resolution) {
  game.phase = 'defeat';
  game.lastResolution = resolution;
  let killer = null;
  for (const lane of resolution.lanes) {
    if (lane.holder === 'sef' && (!killer || lane.s > killer.s)) killer = lane;
  }
  game.lossInfo = {
    storm: resolution.netIncoming,
    rawIncoming: resolution.incoming,
    sefChain: resolution.sefChain,
    killer,
    sefHeld: resolution.sefHeld,
  };
}

export function draftRelic(game, idx) {
  if (game.phase !== 'victory' || game.draftPicked !== null) return null;
  const id = game.draft[idx];
  if (!id) return null;
  game.player.relics.push(id);
  game.draftPicked = idx;
  return RELIC_BY_ID[id];
}

export function advanceRival(run, game) {
  if (game.phase !== 'victory' || game.draftPicked === null) return null;
  // The drafted relic was added to the duel's player; carry the full keepsake list into the run.
  run.relics = game.player.relics.slice();
  run.wins += 1;
  run.totalTurns += game.stats.turns;
  run.totalStorm += game.stats.stormDealt;
  if (run.rivalIndex + 1 >= RIVALS.length) {
    run.completed = true;
    return null;
  }
  run.rivalIndex += 1;
  return createDuel(run, run.rivalIndex);
}

export function rematchDuel(run, game) {
  return createDuel(run, run.rivalIndex, { salt: (game.turn + 1) * 101 + 7 });
}
