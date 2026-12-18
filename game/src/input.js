// Mouse, drag and keyboard input. It translates pointer positions into 1024x640 table hitboxes
// and calls the app's action methods; it never changes rules directly.
import { L, laneAt, pointIn } from './layout.js';
import { handRects } from './draw-table.js';
import { DRAFT_RECTS } from './draw-screens.js';

function visibleHand(session) {
  const hand = session.game.player.hand;
  const dragIdx = session.view.drag ? session.view.drag.handIdx : -1;
  const indices = [];
  for (let i = 0; i < hand.length; i += 1) if (i !== dragIdx) indices.push(i);
  const rects = handRects(indices.length);
  return indices.map((handIdx, j) => ({ handIdx, rect: rects[j] }));
}

function handAt(session, x, y) {
  const items = visibleHand(session);
  for (let i = items.length - 1; i >= 0; i -= 1) {
    const r = items[i].rect;
    if (x >= r.x - 4 && x <= r.x + r.w + 4 && y >= r.y - 30 && y <= r.y + r.h + 6) return items[i].handIdx;
  }
  return -1;
}

function pactAt(x, y) {
  for (let i = 0; i < 3; i += 1) if (pointIn(L.pactButtons[i], x, y)) return i;
  return -1;
}

function flipButtonAt(session, x, y) {
  const game = session.game;
  for (let i = 0; i < 3; i += 1) {
    const lane = game.lanes[i];
    if (!lane.player || game.flipsUsed[i]) continue;
    const r = L.lanes[i].playerCard;
    const k = Math.min(r.w / 94, r.h / 130);
    const bx = r.x + 14 * k;
    const by = r.y + r.h - 14 * k;
    if (Math.hypot(x - bx, y - by) <= 15) return i;
  }
  return -1;
}

function relicAt(x, y) {
  for (let i = 0; i < DRAFT_RECTS.length; i += 1) if (pointIn(DRAFT_RECTS[i], x, y)) return i;
  return -1;
}

export function createInput({ canvas, renderer, getSession, actions }) {
  let pendingDrag = null;
  let last = { x: 0, y: 0 };

  function setCursor(cursor) {
    canvas.style.cursor = cursor;
  }

  function updateHover(x, y) {
    const session = getSession();
    const view = session.view;
    if (session.screen === 'title') {
      view.hoverTitlePlay = pointIn(L.titlePlay, x, y);
      setCursor(view.hoverTitlePlay ? 'pointer' : 'default');
      return;
    }
    if (session.screen === 'victory') {
      view.hoverRelic = relicAt(x, y);
      setCursor(view.hoverRelic >= 0 || pointIn(L.victoryNext, x, y) ? 'pointer' : 'default');
      return;
    }
    if (session.screen === 'defeat') {
      setCursor(pointIn(L.defeatRematch, x, y) || pointIn(L.defeatTitle, x, y) ? 'pointer' : 'default');
      return;
    }
    if (session.screen !== 'play' || view.paused) return;

    if (view.drag) {
      const d = view.drag;
      d.x = Math.max(4, Math.min(1024 - 150 - 4, x - 75));
      d.y = Math.max(4, Math.min(640 - 200 - 4, y - 100));
      d.lane = laneAt(x, y);
      view.hoverLane = d.lane;
      setCursor('grabbing');
      actions.updatePreview();
      return;
    }

    const handIdx = handAt(session, x, y);
    const pactIdx = pactAt(x, y);
    const flipIdx = flipButtonAt(session, x, y);
    const laneIdx = laneAt(x, y);
    view.hoverHand = handIdx;
    view.hoverPact = pactIdx;
    view.hoverLane = laneIdx;
    if (handIdx >= 0) setCursor('grab');
    else if (pactIdx >= 0 || flipIdx >= 0 || pointIn(L.endTurn, x, y) || pointIn(L.hintBtn, x, y) || pointIn(L.undoBtn, x, y) || pointIn(L.flipBtn, x, y)) setCursor('pointer');
    else if (laneIdx >= 0 && view.selectedHand >= 0) setCursor('pointer');
    else setCursor('default');
    actions.updatePreview();
  }

  function onPointerMove(event) {
    const p = renderer.toLogical(event.clientX, event.clientY);
    last = p;
    const session = getSession();
    if (pendingDrag && !session.view.drag) {
      const dx = p.x - pendingDrag.startX;
      const dy = p.y - pendingDrag.startY;
      if (Math.hypot(dx, dy) > 8 && session.screen === 'play' && !session.view.paused) {
        const inst = session.game.player.hand[pendingDrag.handIdx];
        if (inst) {
          session.view.selectedHand = -1;
          session.view.drag = {
            handIdx: pendingDrag.handIdx,
            x: Math.max(4, Math.min(1024 - 150 - 4, p.x - 75)),
            y: Math.max(4, Math.min(640 - 200 - 4, p.y - 100)),
            lane: laneAt(p.x, p.y),
            end: inst.end,
            flipped: false,
          };
          pendingDrag = null;
          actions.updatePreview();
          setCursor('grabbing');
          return;
        }
      }
    }
    updateHover(p.x, p.y);
  }

  function onPointerDown(event) {
    if (event.button === 2) return;
    const p = renderer.toLogical(event.clientX, event.clientY);
    last = p;
    const session = getSession();
    const view = session.view;
    if (session.screen === 'title') {
      if (pointIn(L.titlePlay, p.x, p.y)) actions.startRun();
      return;
    }
    if (session.screen === 'victory') {
      const idx = relicAt(p.x, p.y);
      if (idx >= 0) actions.pickRelic(idx);
      else if (pointIn(L.victoryNext, p.x, p.y)) actions.nextRival();
      return;
    }
    if (session.screen === 'defeat') {
      if (pointIn(L.defeatRematch, p.x, p.y)) actions.rematch();
      else if (pointIn(L.defeatTitle, p.x, p.y)) actions.goTitle();
      return;
    }
    if (session.screen !== 'play' || view.paused) return;

    // Buttons first.
    if (pointIn(L.hintBtn, p.x, p.y)) { actions.hint(); return; }
    if (pointIn(L.undoBtn, p.x, p.y)) { actions.undo(); return; }
    if (pointIn(L.flipBtn, p.x, p.y)) { actions.flipSelected(); return; }
    if (pointIn(L.endTurn, p.x, p.y)) { actions.endTurn(); return; }
    const pactIdx = pactAt(p.x, p.y);
    if (pactIdx >= 0) { actions.buyPact(pactIdx); return; }
    const flipIdx = flipButtonAt(session, p.x, p.y);
    if (flipIdx >= 0) { actions.flipLane(flipIdx); return; }
    const handIdx = handAt(session, p.x, p.y);
    if (handIdx >= 0) {
      view.selectedHand = handIdx;
      view.hoverHand = handIdx;
      pendingDrag = { handIdx, startX: p.x, startY: p.y };
      actions.updatePreview();
      return;
    }
    const laneIdx = laneAt(p.x, p.y);
    if (laneIdx >= 0 && view.selectedHand >= 0) {
      const inst = session.game.player.hand[view.selectedHand];
      if (inst) actions.playCard(view.selectedHand, laneIdx, inst.end);
      return;
    }
    // Clicking empty space clears selection.
    if (view.selectedHand >= 0) {
      view.selectedHand = -1;
      actions.updatePreview();
    }
  }

  function onPointerUp(event) {
    const p = renderer.toLogical(event.clientX, event.clientY);
    const session = getSession();
    const view = session.view;
    if (view.drag) {
      const d = view.drag;
      const lane = laneAt(p.x, p.y);
      view.drag = null;
      pendingDrag = null;
      if (lane >= 0) actions.playCard(d.handIdx, lane, d.end);
      else actions.updatePreview();
      return;
    }
    pendingDrag = null;
  }

  function onContextMenu(event) {
    event.preventDefault();
    const session = getSession();
    if (session.screen !== 'play' || session.view.paused) return;
    const p = renderer.toLogical(event.clientX, event.clientY);
    const handIdx = handAt(session, p.x, p.y);
    if (handIdx >= 0) {
      session.view.selectedHand = handIdx;
      actions.flipSelected();
    }
  }

  function onKeyDown(event) {
    const session = getSession();
    const view = session.view;
    const code = event.code;
    const isConfirm = code === 'Enter' || code === 'NumpadEnter' || code === 'Space';
    if (session.screen === 'title') {
      if (isConfirm) { event.preventDefault(); actions.startRun(); }
      return;
    }
    if (session.screen === 'victory') {
      if (code === 'Digit1' || code === 'Numpad1') actions.pickRelic(0);
      else if (code === 'Digit2' || code === 'Numpad2') actions.pickRelic(1);
      else if (code === 'Digit3' || code === 'Numpad3') actions.pickRelic(2);
      else if (isConfirm) { event.preventDefault(); actions.nextRival(); }
      return;
    }
    if (session.screen === 'defeat') {
      if (isConfirm) { event.preventDefault(); actions.rematch(); }
      else if (code === 'Escape') actions.goTitle();
      return;
    }
    if (session.screen !== 'play') return;

    if (code === 'KeyP' || code === 'Escape') {
      event.preventDefault();
      actions.togglePause();
      return;
    }
    if (view.paused) return;
    if (code === 'Space' || code === 'Enter' || code === 'NumpadEnter') {
      event.preventDefault();
      actions.endTurn();
    } else if (code === 'KeyH') {
      actions.hint();
    } else if (code === 'KeyU' || (code === 'KeyZ' && (event.ctrlKey || event.metaKey))) {
      event.preventDefault();
      actions.undo();
    } else if (code === 'KeyF') {
      actions.flipSelected();
    } else if (code === 'KeyB') {
      actions.toggleBot();
    } else if (code === 'Digit1' || code === 'Numpad1') {
      actions.buyPact(0);
    } else if (code === 'Digit2' || code === 'Numpad2') {
      actions.buyPact(1);
    } else if (code === 'Digit3' || code === 'Numpad3') {
      actions.buyPact(2);
    } else if (code === 'ArrowLeft' || code === 'ArrowRight') {
      const hand = session.game.player.hand;
      if (!hand.length) return;
      event.preventDefault();
      const dir = code === 'ArrowLeft' ? -1 : 1;
      const current = view.selectedHand >= 0 ? view.selectedHand : view.hoverHand;
      const next = current < 0 ? 0 : (current + dir + hand.length) % hand.length;
      view.selectedHand = next;
      view.hoverHand = next;
      actions.updatePreview();
    }
  }

  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointerup', onPointerUp);
  canvas.addEventListener('contextmenu', onContextMenu);
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('blur', () => { pendingDrag = null; });

  return {
    cancelDrag() {
      pendingDrag = null;
      const session = getSession();
      if (session.view) session.view.drag = null;
    },
  };
}
