// A deterministic greedy bot. It scores the board after each legal action, values lethal and
// survival first, and otherwise trades storm against incoming while spending Thread and pacts.
import { CARD_BY_ID } from './cards.js';
import { RELIC_BY_ID } from './relics.js';
import { computeBoard } from './scoring.js';
import {
  buyPact, cloneState, draftRelic, endTurn, flipLaneCard, pactCost, playCard,
} from './engine.js';

export function scoreState(game) {
  if (game.phase === 'victory') return 1000000;
  if (game.phase === 'defeat') return -1000000;
  const board = computeBoard(game);
  const take = board.netIncoming;
  let score = 0;
  if (board.lethal) score += 100000 + board.storm;
  else score += board.storm;
  score -= take * 1.35;
  if (board.playerDead) score -= 100000;
  if (!game.pactBought && !board.lethal) score -= 1.2;
  score += board.playerHeld * 1.5 - board.sefHeld * 1.2;
  score += game.player.hand.length * 0.9 + game.player.thread * 0.55 + game.player.ward * 0.25;
  score += game.player.life * 0.08;
  score -= Math.max(0, board.sefAfter) * 0.03;
  return score;
}

function consider(best, action, score) {
  if (score > best.score + 1e-6) return { action, score };
  return best;
}

export function botChooseAction(game) {
  if (game.phase !== 'play') return null;
  const endScore = scoreState(game);
  let best = { action: { type: 'end' }, score: endScore };
  const p = game.player;

  for (let i = 0; i < p.hand.length; i += 1) {
    const card = CARD_BY_ID[p.hand[i].cardId];
    if (card.cost > p.thread) continue;
    for (let end = 0; end < 2; end += 1) {
      for (let lane = 0; lane < 3; lane += 1) {
        const copy = cloneState(game);
        const res = playCard(copy, i, lane, end);
        if (!res.ok) continue;
        best = consider(best, { type: 'play', handIdx: i, laneIdx: lane, end }, scoreState(copy));
      }
    }
  }

  for (let lane = 0; lane < 3; lane += 1) {
    if (!game.lanes[lane].player || game.flipsUsed[lane]) continue;
    const copy = cloneState(game);
    if (!flipLaneCard(copy, lane)) continue;
    best = consider(best, { type: 'flipLane', laneIdx: lane }, scoreState(copy));
  }

  if (!game.pactBought) {
    for (let idx = 0; idx < game.pacts.length; idx += 1) {
      if (game.pacts[idx].bought) continue;
      if (pactCost(game, idx) > p.thread) continue;
      const copy = cloneState(game);
      const res = buyPact(copy, idx);
      if (!res.ok) continue;
      best = consider(best, { type: 'buyPact', idx }, scoreState(copy));
    }
  }

  return best.action;
}

export function botTakeAction(game) {
  const action = botChooseAction(game);
  if (!action) return null;
  if (action.type === 'play') playCard(game, action.handIdx, action.laneIdx, action.end);
  else if (action.type === 'flipLane') flipLaneCard(game, action.laneIdx);
  else if (action.type === 'buyPact') buyPact(game, action.idx);
  else if (action.type === 'end') endTurn(game);
  return action;
}

export function botPlayTurn(game, maxActions = 16) {
  const actions = [];
  for (let i = 0; i < maxActions && game.phase === 'play'; i += 1) {
    const action = botTakeAction(game);
    if (!action) break;
    actions.push(action);
    if (action.type === 'end') break;
  }
  return actions;
}

export function relicValue(relic) {
  const e = relic.effect;
  if (e.type === 'maxLife') return e.n * 1.1;
  if (e.type === 'thread') return e.n * 8;
  if (e.type === 'openingDraw') return e.n * 5;
  if (e.type === 'suitEdge') return e.n * 4.5;
  if (e.type === 'chain') return e.n * 5.5;
  if (e.type === 'counter') return e.n * 6;
  if (e.type === 'ward') return e.n * 2.2;
  if (e.type === 'mendTurn') return e.n * 5.5;
  if (e.type === 'pactDiscount') return e.n * 5;
  return 0;
}

export function botPickRelic(game) {
  let bestIdx = -1;
  let bestVal = -Infinity;
  for (let i = 0; i < game.draft.length; i += 1) {
    const relic = RELIC_BY_ID[game.draft[i]];
    const val = relicValue(relic);
    if (val > bestVal) {
      bestVal = val;
      bestIdx = i;
    }
  }
  return bestIdx;
}

export function botDraft(game) {
  if (game.phase !== 'victory' || game.draftPicked !== null) return null;
  const idx = botPickRelic(game);
  if (idx < 0) return null;
  return draftRelic(game, idx);
}
