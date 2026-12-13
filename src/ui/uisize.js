// Interface size (the engine check's upgrade 18, 2026-12-13): on a small screen (a phone) the game's text was 7.6 to
// 8 points tall, too small to read without squinting. "Big" draws the windows, the HUD and the tooltips bigger, as
// a size setting in Options (Interface size: Auto, Normal, Big); Auto is Big when the screen is small. Sizes and
// places only: every window is still drawn by its own code in the night look.
//
// A window is drawn bigger about its own middle, as big as asked or as fits on the screen, and slid back on where it
// would run off an edge (so the satchel still hugs the right edge). The mouse is taken into the window's own
// coordinates while it draws (the way the HUD's layout pieces do it, ui/layout.js), so its buttons land where
// they're drawn; screenRect gives where a window really is on the screen (for touch and the pad's pointer).

import { settings } from '../core/settings.js';
import { VW, VH } from '../input.js';

// How much bigger "Big" is: the game's body text at 7 to 7.5 becomes about 10.5 to 11 points on a phone.
export const BIG = 1.4;
// The HUD grows less than windows: its pieces share the screen's edges with the touch buttons and the stick.
const HUD_BIG = 1.2;
// Tooltips' own text is bigger already.
const TIP_BIG = 1.24;
// Smaller than this many points (screen pixels) per game pixel is a small screen: a phone is about 1.08, a tablet
// 1.84, a laptop 2 or more.
const SMALL = 1.4;
const EDGE = 4;

let small = false;
// Read once a frame from the canvas's size on the page (main.js).
export function measureScreen(canvas) {
  const w = canvas?.getBoundingClientRect?.().width || 0;
  small = w > 0 && w / VW < SMALL;
}
export const smallScreen = () => small;
export function bigText() {
  const s = settings.uiSize ?? 'auto';
  return s === 'big' || (s === 'auto' && small);
}
export const uiZoom = () => (bigText() ? BIG : 1);
export const hudZoom = () => (bigText() ? HUD_BIG : 1);
export const tipZoom = () => (bigText() ? TIP_BIG : 1);

// A window's box as it last drew itself (its hit box where it has one: the satchel's is wider than its page).
const boxOf = (win) => win.hit ?? (win.w ? { x: win.x, y: win.y, w: win.w, h: win.h } : null);

// How a window is drawn this frame: { z, cx, cy, dx, dy } (zoom about the box's middle, then slid by dx, dy).
export function windowZoom(win) {
  const r = boxOf(win);
  const Z = uiZoom();
  if (Z === 1 || !r || !r.w || !r.h) return null;
  const z = Math.max(1, Math.min(Z, (VW - 2 * EDGE) / r.w, (VH - 2 * EDGE) / r.h));
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h / 2;
  const hw = (r.w * z) / 2;
  const hh = (r.h * z) / 2;
  const dx = Math.max(EDGE + hw - cx, Math.min(VW - EDGE - hw - cx, 0));
  const dy = Math.max(EDGE + hh - cy, Math.min(VH - EDGE - hh - cy, 0));
  return { z, cx, cy, dx, dy };
}
export function applyZoom(ctx, Tz) {
  if (!Tz) return;
  ctx.translate(Tz.cx + Tz.dx, Tz.cy + Tz.dy);
  ctx.scale(Tz.z, Tz.z);
  ctx.translate(-Tz.cx, -Tz.cy);
}
// A point on the screen in the window's own coordinates, and back.
export const toLocal = (Tz, x, y) => (Tz ? [(x - Tz.dx - Tz.cx) / Tz.z + Tz.cx, (y - Tz.dy - Tz.cy) / Tz.z + Tz.cy] : [x, y]);
export const toScreen = (Tz, x, y) => (Tz ? [(x - Tz.cx) * Tz.z + Tz.cx + Tz.dx, (y - Tz.cy) * Tz.z + Tz.cy + Tz.dy] : [x, y]);
// Where a window (or any box of it) is on the screen.
export function screenRect(win, r = boxOf(win)) {
  if (!r) return null;
  const Tz = win.zoomT;
  if (!Tz) return r;
  const [x, y] = toScreen(Tz, r.x, r.y);
  return { x, y, w: r.w * Tz.z, h: r.h * Tz.z };
}
// Draws a window bigger with the mouse taken into its coordinates; the click it used stays used.
export function zoomed(ui, win, draw) {
  const Tz = windowZoom(win);
  win.zoomT = Tz;
  win.zoom = Tz?.z ?? 1;
  if (!Tz) return draw();
  const m = ui.mouse;
  const sx = m.x;
  const sy = m.y;
  [m.x, m.y] = toLocal(Tz, m.x, m.y);
  ui.ctx.save();
  applyZoom(ui.ctx, Tz);
  try {
    return draw();
  } finally {
    ui.ctx.restore();
    m.x = sx;
    m.y = sy;
  }
}
