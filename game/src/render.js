// Canvas scaling and screen dispatch. The logical table is always 1024x640; the browser window
// letterboxes it without changing any hitbox or rule.
import { COLORS, VIEW } from './theme.js';
import { drawTable } from './draw-table.js';
import { drawDefeat, drawTitle, drawVictory } from './draw-screens.js';

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const view = { scale: 1, ox: 0, oy: 0, dpr: 1 };

  function resize() {
    const dpr = window.devicePixelRatio || 1;
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    const scale = Math.min((w * dpr) / VIEW.width, (h * dpr) / VIEW.height);
    view.dpr = dpr;
    view.scale = scale;
    view.ox = ((w * dpr) - VIEW.width * scale) / 2;
    view.oy = ((h * dpr) - VIEW.height * scale) / 2;
  }

  function draw(state) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = COLORS.night;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(view.scale, 0, 0, view.scale, view.ox, view.oy);
    const flat = { ...(state.view || {}), screen: state.screen, game: state.game, run: state.run };
    if (state.screen === 'title') drawTitle(ctx, flat);
    else if (state.screen === 'victory') drawVictory(ctx, flat);
    else if (state.screen === 'defeat') drawDefeat(ctx, flat);
    else drawTable(ctx, flat);
  }

  /** Convert a browser pointer event position into 1024x640 logical coordinates. */
  function toLogical(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    const px = (clientX - rect.left) * dpr;
    const py = (clientY - rect.top) * dpr;
    return { x: (px - view.ox) / view.scale, y: (py - view.oy) / view.scale };
  }

  resize();
  window.addEventListener('resize', resize);
  return { draw, resize, toLogical, ctx };
}
