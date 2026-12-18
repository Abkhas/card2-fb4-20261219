// Deterministic screenshot scenes. Each one starts from the real engine and plays legal moves;
// the cover scene rigs only the shuffle order so the printed chain sum lands on 8 + 3 + 6 + CHAIN +6 = 23.
import { CARD_BY_ID } from './cards.js';
import { cloneState, createDuel, createRun, endTurn, flipHandCard, playCard } from './engine.js';
import { computeBoard } from './scoring.js';

const COVER_DECK = ['c001', 'c002', 'c004', 'c003', 'c014', 'c015', 'c016', 'c017', 'c018'];

function indexOfCard(game, cardId) {
  return game.player.hand.findIndex((inst) => inst.cardId === cardId);
}

export function makeView(extra = {}) {
  return {
    time: 0,
    hoverHand: -1,
    selectedHand: -1,
    drag: null,
    hoverLane: -1,
    hoverPact: -1,
    preview: null,
    hint: null,
    chainPop: 0,
    undoAvailable: false,
    toast: null,
    botMode: false,
    paused: false,
    victoryT: 0,
    defeatT: 0,
    hoverRelic: -1,
    hoverTitlePlay: false,
    flippedHandIdx: -1,
    markFlipped: null,
    ...extra,
  };
}

/** Legal opening: turn 1 sets Warp/Weft/Fringe; Sef answers Warp; turn 2 draws the lethal Sky Bolt. */
export function stageCoverGame() {
  const run = createRun(1);
  const game = createDuel(run, 0, {
    deckOrder: COVER_DECK,
    pactOffer: ['p01', 'p10', 'p19'],
  });
  playCard(game, indexOfCard(game, 'c001'), 0, 0);
  playCard(game, indexOfCard(game, 'c002'), 1, 0);
  playCard(game, indexOfCard(game, 'c004'), 2, 0);
  endTurn(game);
  // Turn 2 pact offer is staged from the real 36-pact catalog.
  game.pacts = [
    { contractId: 'p04', bought: false },
    { contractId: 'p27', bought: false },
    { contractId: 'p23', bought: false },
  ];
  return { run, game };
}

function previewPlay(game, handIdx, laneIdx, end) {
  const copy = cloneState(game);
  const res = playCard(copy, handIdx, laneIdx, end);
  if (!res.ok) return null;
  return { type: 'play', handIdx, laneIdx, end, board: computeBoard(copy) };
}

export function stageShot(name) {
  if (name === 'title') {
    return { screen: 'title', run: null, game: null, view: makeView() };
  }

  if (name === 'victory') {
    const { run, game } = stageCoverGame();
    // Play the lethal Sky Bolt into Weft, then resolve the turn for real.
    playCard(game, indexOfCard(game, 'c003'), 1, 0);
    endTurn(game);
    return {
      screen: 'victory',
      run,
      game,
      view: makeView({ victoryT: 1, time: 0 }),
    };
  }

  if (name === 'defeat') {
    const run = createRun(1);
    const game = createDuel(run, 0);
    // A reckless line: end both turns without stitching a card. Sef's full three-lane chain lands.
    endTurn(game);
    if (game.phase === 'play') endTurn(game);
    return {
      screen: 'defeat',
      run,
      game,
      view: makeView({ defeatT: 1, time: 0 }),
    };
  }

  // Default: cover, a live turn-2 table mid-drag.
  const { run, game } = stageCoverGame();
  const dragIdx = indexOfCard(game, 'c003');
  // Show a real flip state on another hand card.
  flipHandCard(game, indexOfCard(game, 'c014'));
  const flippedIdx = indexOfCard(game, 'c014');
  const preview = previewPlay(game, dragIdx, 1, 0);
  const view = makeView({
    drag: { handIdx: dragIdx, x: 692, y: 36, w: 130, h: 170, lane: 1, end: 0, flipped: false },
    hoverLane: 1,
    preview,
    chainPop: 1,
    undoAvailable: true,
    flippedHandIdx: flippedIdx,
    markFlipped: new Set([flippedIdx]),
  });
  return { screen: 'play', run, game, view };
}

export { COVER_DECK };
