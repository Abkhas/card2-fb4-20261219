// Boot, screen flow, undo stack, hint/undo/flip actions, bot autoplay and the animation loop.
// ?shot=cover|title|victory|defeat stages a deterministic real-engine scene for screenshots.
// ?bot=1|pass&seed=N&rival=K&speed=MS runs the browser autoplay for full-game checks.
import { CARD_BY_ID } from './cards.js';
import { contractLabel } from './contracts.js';
import {
  advanceRival, buyPact, cloneState, createDuel, createRun, draftRelic, endTurn,
  flipHandCard, flipLaneCard, pactCost, playCard, rematchDuel,
} from './engine.js';
import { RIVALS } from './rivals.js';
import { computeBoard, LANE_NAMES } from './scoring.js';
import { createRenderer } from './render.js';
import { createInput } from './input.js';
import { makeView, stageShot } from './shots.js';
import { botChooseAction, botPickRelic } from './bot.js';
import { playSound, unlockAudio } from './audio.js';

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const rivalParam = Number.parseInt(params.get('rival') ?? '', 10);
const botParam = params.get('bot');
const speedParam = Number.parseInt(params.get('speed') ?? '', 10);
const botDelay = Number.isFinite(speedParam) && speedParam > 0 ? speedParam : 420;

const canvas = document.getElementById('game');
const statusEl = document.getElementById('status');
const renderer = createRenderer(canvas);

const session = {
  screen: 'title',
  run: null,
  game: null,
  view: makeView(),
  undoStack: [],
  pendingScreen: null,
  botMode: null,
  botNextAt: 0,
  completedRuns: 0,
};

function announce(message) {
  if (statusEl) statusEl.textContent = message;
}

function resetView(extra = {}) {
  session.view = makeView(extra);
}

function currentSeed() {
  if (Number.isInteger(seedParam)) return seedParam;
  if (botParam) return 1;
  return Math.floor(Math.random() * 1_000_000_000);
}

function startRun(seedOverride) {
  unlockAudio();
  const seed = seedOverride ?? currentSeed();
  session.run = createRun(seed);
  if (Number.isInteger(rivalParam) && rivalParam >= 0 && rivalParam < RIVALS.length) {
    session.run.rivalIndex = rivalParam;
  }
  session.game = createDuel(session.run, session.run.rivalIndex);
  session.screen = 'play';
  session.undoStack = [];
  session.pendingScreen = null;
  session.botMode = botParam ? (botParam === 'pass' ? 'pass' : 'smart') : null;
  resetView({ botMode: session.botMode, undoAvailable: false });
  session.botNextAt = performance.now() + 500;
  playSound('play');
  announce(`Duel against ${session.game.rival.name}. Turn 1.`);
}

function goTitle() {
  session.screen = 'title';
  session.run = null;
  session.game = null;
  session.undoStack = [];
  session.pendingScreen = null;
  session.botMode = null;
  resetView();
  announce('Stitchstorm. Press Enter or click Play.');
}

function pushUndo() {
  if (!session.game || session.game.phase !== 'play') return;
  session.undoStack.push(cloneState(session.game));
  if (session.undoStack.length > 30) session.undoStack.shift();
  session.view.undoAvailable = true;
}

function toast(message) {
  session.view.toast = { text: message, at: session.view.time };
  announce(message);
}

function updatePreview() {
  const view = session.view;
  const game = session.game;
  if (session.screen !== 'play' || !game || game.phase !== 'play' || view.paused) {
    view.preview = null;
    return;
  }
  let handIdx = -1;
  let laneIdx = -1;
  let end = 0;
  if (view.drag) {
    handIdx = view.drag.handIdx;
    laneIdx = view.drag.lane;
    end = view.drag.end;
  } else if (view.selectedHand >= 0 && view.hoverLane >= 0) {
    handIdx = view.selectedHand;
    laneIdx = view.hoverLane;
    const inst = game.player.hand[handIdx];
    end = inst ? inst.end : 0;
  }
  if (handIdx < 0 || laneIdx < 0) {
    view.preview = null;
    return;
  }
  const copy = cloneState(game);
  const res = playCard(copy, handIdx, laneIdx, end);
  view.preview = res.ok ? { type: 'play', handIdx, laneIdx, end, board: computeBoard(copy) } : null;
}

function scheduleEnd(screen) {
  session.pendingScreen = { screen, at: performance.now() + 700 };
  session.view.drag = null;
  session.view.selectedHand = -1;
  session.view.preview = null;
  session.view.hint = null;
  session.view.hoverLane = -1;
  if (screen === 'victory') announce('Victory! You took the sky.');
  else announce('Defeat. Sef took the sky.');
}

function playCardAction(handIdx, laneIdx, end) {
  const game = session.game;
  if (!game || game.phase !== 'play' || session.pendingScreen || session.view.paused) return;
  const inst = game.player.hand[handIdx];
  if (!inst) return;
  const card = CARD_BY_ID[inst.cardId];
  if (card.cost > game.player.thread) {
    playSound('error');
    toast('NOT ENOUGH THREAD');
    return;
  }
  pushUndo();
  const res = playCard(game, handIdx, laneIdx, end);
  if (!res.ok) return;
  session.view.selectedHand = -1;
  session.view.drag = null;
  session.view.hint = null;
  session.view.chainPop = 0;
  playSound('play');
  toast(`${card.name.toUpperCase()} → ${LANE_NAMES[laneIdx]}`);
  if (game.phase === 'victory') scheduleEnd('victory');
  else updatePreview();
}

function flipSelected() {
  const game = session.game;
  const view = session.view;
  if (!game || game.phase !== 'play' || session.pendingScreen || view.paused) return;
  if (view.selectedHand < 0 && view.hoverHand >= 0) view.selectedHand = view.hoverHand;
  if (view.selectedHand < 0) {
    playSound('error');
    toast('SELECT A CARD TO FLIP');
    return;
  }
  pushUndo();
  const idx = view.selectedHand;
  flipHandCard(game, idx);
  view.markFlipped = new Set([idx]);
  view.flippedHandIdx = idx;
  view.hint = null;
  playSound('flip');
  toast('CARD FLIPPED · OTHER END UP');
  updatePreview();
}

function flipLaneAction(laneIdx) {
  const game = session.game;
  if (!game || game.phase !== 'play' || session.pendingScreen || session.view.paused) return;
  if (!game.lanes[laneIdx] || !game.lanes[laneIdx].player) {
    playSound('error');
    toast('NO STITCH TO FLIP');
    return;
  }
  if (game.flipsUsed[laneIdx]) {
    playSound('error');
    toast('ALREADY FLIPPED THIS TURN');
    return;
  }
  pushUndo();
  flipLaneCard(game, laneIdx);
  session.view.hint = null;
  playSound('flip');
  toast(`${LANE_NAMES[laneIdx]} STITCH FLIPPED`);
  updatePreview();
}

function buyPactAction(idx) {
  const game = session.game;
  if (!game || game.phase !== 'play' || session.pendingScreen || session.view.paused) return;
  if (game.pactBought) {
    playSound('error');
    toast('ONE PACT PER TURN');
    return;
  }
  const cost = pactCost(game, idx);
  if (cost > game.player.thread) {
    playSound('error');
    toast('NOT ENOUGH THREAD');
    return;
  }
  pushUndo();
  const res = buyPact(game, idx);
  if (!res.ok) return;
  session.view.hint = null;
  playSound('pact');
  toast(`${res.contract.name.toUpperCase()} · ${contractLabel(res.contract)}`);
  if (game.phase === 'victory') scheduleEnd('victory');
  else updatePreview();
}

function endTurnAction() {
  const game = session.game;
  if (!game || game.phase !== 'play' || session.pendingScreen || session.view.paused) return;
  pushUndo();
  playSound('end');
  endTurn(game);
  session.view.selectedHand = -1;
  session.view.drag = null;
  session.view.hint = null;
  session.view.chainPop = 1;
  if (game.phase === 'victory') scheduleEnd('victory');
  else if (game.phase === 'defeat') scheduleEnd('defeat');
  else {
    toast(`TURN ${game.turn} · THREAD ${game.player.thread}`);
    updatePreview();
  }
}

function undoAction() {
  if (session.screen !== 'play' || session.pendingScreen || !session.undoStack.length) {
    playSound('error');
    toast('NOTHING TO UNDO');
    return;
  }
  session.game = session.undoStack.pop();
  session.view.selectedHand = -1;
  session.view.drag = null;
  session.view.hint = null;
  session.view.preview = null;
  session.view.chainPop = 0;
  session.view.markFlipped = null;
  session.view.flippedHandIdx = -1;
  session.view.undoAvailable = session.undoStack.length > 0;
  playSound('flip');
  toast('UNDONE');
  updatePreview();
}

function hintAction() {
  const game = session.game;
  const view = session.view;
  if (!game || game.phase !== 'play' || session.pendingScreen || view.paused) return;
  const action = botChooseAction(game);
  if (!action) return;
  view.drag = null;
  view.selectedHand = -1;
  view.hint = null;
  view.hoverLane = -1;
  if (action.type === 'play') {
    view.hint = { handIdx: action.handIdx, laneIdx: action.laneIdx, end: action.end };
    view.selectedHand = action.handIdx;
    view.hoverLane = action.laneIdx;
    const card = CARD_BY_ID[game.player.hand[action.handIdx].cardId];
    toast(`HINT: PLAY ${card.name.toUpperCase()} ON ${LANE_NAMES[action.laneIdx]}`);
  } else if (action.type === 'flipLane') {
    view.hint = { handIdx: -1, laneIdx: action.laneIdx };
    toast(`HINT: FLIP ${LANE_NAMES[action.laneIdx]}`);
  } else if (action.type === 'buyPact') {
    const pact = game.pacts[action.idx];
    toast(`HINT: TAKE PACT ${action.idx + 1} (${pact.contractId.toUpperCase()})`);
  } else {
    toast('HINT: END TURN');
  }
  updatePreview();
}

function pickRelicAction(idx) {
  const game = session.game;
  if (session.screen !== 'victory' || !game || game.phase !== 'victory') return;
  const relic = draftRelic(game, idx);
  if (!relic) return;
  playSound('pact');
  announce(`Relic drafted: ${relic.name}. ${relic.desc}`);
}

function nextRivalAction() {
  const game = session.game;
  const run = session.run;
  if (session.screen !== 'victory' || !game || game.draftPicked === null) return;
  const next = advanceRival(run, game);
  if (!next) {
    // All 12 rivals beaten: start a fresh Sky Ladder with a new seed.
    session.completedRuns += 1;
    startRun((run.seed + 1) >>> 0);
    return;
  }
  session.game = next;
  session.screen = 'play';
  session.undoStack = [];
  session.pendingScreen = null;
  resetView({ botMode: session.botMode, undoAvailable: false });
  session.botNextAt = performance.now() + 500;
  playSound('play');
  announce(`Duel against ${next.rival.name}. Turn 1.`);
}

function rematchAction() {
  if (session.screen !== 'defeat' || !session.game || !session.run) return;
  session.game = rematchDuel(session.run, session.game);
  session.screen = 'play';
  session.undoStack = [];
  session.pendingScreen = null;
  resetView({ botMode: session.botMode, undoAvailable: false });
  session.botNextAt = performance.now() + 500;
  playSound('play');
  announce(`Rematch against ${session.game.rival.name}.`);
}

function togglePause() {
  if (session.screen !== 'play' || session.pendingScreen) return;
  session.view.paused = !session.view.paused;
  session.view.drag = null;
  announce(session.view.paused ? 'Paused.' : 'Resumed.');
}

function toggleBot() {
  if (session.screen !== 'play') return;
  session.botMode = session.botMode ? null : 'smart';
  session.view.botMode = session.botMode;
  session.botNextAt = performance.now() + 300;
  toast(session.botMode ? 'AUTO-PLAY ON' : 'AUTO-PLAY OFF');
}

const actions = {
  startRun: () => startRun(),
  goTitle,
  rematch: rematchAction,
  nextRival: nextRivalAction,
  pickRelic: pickRelicAction,
  updatePreview,
  playCard: playCardAction,
  flipSelected,
  flipLane: flipLaneAction,
  buyPact: buyPactAction,
  endTurn: endTurnAction,
  undo: undoAction,
  hint: hintAction,
  togglePause,
  toggleBot,
};

function finishPending(now) {
  if (!session.pendingScreen || now < session.pendingScreen.at) return;
  const screen = session.pendingScreen.screen;
  session.pendingScreen = null;
  session.screen = screen;
  session.view.drag = null;
  session.view.preview = null;
  session.view.hint = null;
  session.view.selectedHand = -1;
  session.view.hoverLane = -1;
  if (screen === 'victory') {
    session.view.victoryT = 0;
    playSound('win');
    session.botNextAt = now + 900;
  } else if (screen === 'defeat') {
    session.view.defeatT = 0;
    playSound('lose');
  }
}

function botStep(now) {
  const game = session.game;
  if (!game || session.screen !== 'play' || session.pendingScreen || session.view.paused) return;
  if (session.botMode === 'pass') {
    endTurn(game);
    session.view.chainPop = 1;
    if (game.phase === 'victory') scheduleEnd('victory');
    else if (game.phase === 'defeat') scheduleEnd('defeat');
    else updatePreview();
    session.botNextAt = now + botDelay;
    return;
  }
  const action = botChooseAction(game);
  if (!action) return;
  if (action.type === 'play') {
    const res = playCard(game, action.handIdx, action.laneIdx, action.end);
    if (res.ok) {
      session.view.selectedHand = -1;
      session.view.hint = null;
      if (game.phase === 'victory') scheduleEnd('victory');
      else updatePreview();
    }
  } else if (action.type === 'flipLane') {
    flipLaneCard(game, action.laneIdx);
    updatePreview();
  } else if (action.type === 'buyPact') {
    const res = buyPact(game, action.idx);
    if (res.ok && game.phase === 'victory') scheduleEnd('victory');
    else updatePreview();
  } else if (action.type === 'end') {
    endTurn(game);
    session.view.chainPop = 1;
    if (game.phase === 'victory') scheduleEnd('victory');
    else if (game.phase === 'defeat') scheduleEnd('defeat');
    else updatePreview();
  }
  session.botNextAt = now + botDelay;
}

function botVictoryStep(now) {
  const game = session.game;
  if (!game || session.screen !== 'victory') return;
  if (game.draftPicked === null) {
    const idx = botPickRelic(game);
    if (idx >= 0) pickRelicAction(idx);
    session.botNextAt = now + botDelay;
  } else {
    nextRivalAction();
  }
}

function bootShot(name) {
  const staged = stageShot(name);
  session.screen = staged.screen;
  session.run = staged.run;
  session.game = staged.game;
  session.view = staged.view;
  session.botMode = null;
  let painted = 0;
  function paint() {
    renderer.draw(session);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function bootInteractive() {
  createInput({
    canvas,
    renderer,
    getSession: () => session,
    actions,
  });
  if (botParam) {
    startRun();
  } else {
    announce('Stitchstorm. Press Enter or click Play.');
  }
  let last = performance.now();
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
    last = now;
    session.view.time += dt;
    finishPending(now);
    if (session.screen === 'victory') {
      session.view.victoryT = Math.min(1, session.view.victoryT + dt * 1.4);
      if (session.botMode === 'smart' && !session.pendingScreen && now >= session.botNextAt) botVictoryStep(now);
    } else if (session.screen === 'defeat') {
      session.view.defeatT = Math.min(1, session.view.defeatT + dt * 1.4);
    } else if (session.screen === 'play') {
      if (session.view.chainPop > 0) session.view.chainPop = Math.max(0, session.view.chainPop - dt * 1.6);
      if (session.botMode && !session.view.paused && !session.pendingScreen && session.game.phase === 'play' && now >= session.botNextAt) {
        botStep(now);
      }
    }
    renderer.draw(session);
  }
  requestAnimationFrame(frame);
}

window.__stitchstorm = {
  getSession: () => session,
  actions,
  startRun,
  stageShot,
};

if (shotName) bootShot(shotName);
else bootInteractive();
