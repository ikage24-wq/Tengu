// Interface size and the screen's shape (the engine check's upgrades 18 and 19, 2026-12-13).
//
// Big text (18): on a small screen (a phone) the game's text was 7.6 to 8 points tall, too small to read without
// squinting. "Big" draws the windows, the HUD and the tooltips bigger, as a size setting in Options (Interface size:
// Auto, Normal, Big); Auto is Big when the screen is small. Sizes and places only: every window is still drawn by
// its own code in the night look.
//
// The screen's shape (19): the view is as wide or as tall as the screen (input.js setView, main.js), so the
// interface is laid out in a 640 x 360 frame in the screen's middle (FRAME: how far it sits from the left and top),
// and the pieces in its corners move out to the screen's own corners, short of any notch or rounded corner (the
// phone's safe area). A window may use the whole screen; the satchel hugs the screen's right edge.
//
// A window is drawn bigger about its own middle, as big as asked or as fits on the screen, and slid back on where it
// would run off an edge. The mouse is taken into the window's own coordinates while it draws (the way the HUD's
// layout pieces do it, ui/layout.js), so its buttons land where they're drawn; screenRect gives where a window
// really is on the screen (for touch and the pad's pointer, which work in the screen's own coordinates).

import { settings } from '../core/settings.js';
import { VW, VH } from '../input.js';

// The interface's frame: everything in ui/ is placed in it.
export const UI_W = 640;
export const UI_H = 360;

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

// Where the frame sits on the screen (ox, oy), and how far the pieces on each side move out to the screen's edge
// (l, r, t, b: the frame's margin less the safe area there).
export const FRAME = { ox: 0, oy: 0, l: 0, r: 0, t: 0, b: 0 };

let small = false;
let probe = null;
// The safe area (a notch, a rounded corner, the home bar), in CSS pixels, from the page's own CSS.
function safeArea() {
  if (typeof document === 'undefined') return [0, 0, 0, 0];
  if (!probe) {
    probe = document.createElement('div');
    probe.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)';
    document.body.appendChild(probe);
  }
  const s = getComputedStyle(probe);
  return [s.paddingTop, s.paddingRight, s.paddingBottom, s.paddingLeft].map((v) => parseFloat(v) || 0);
}
// Read once a frame from the canvas's size on the page (main.js).
export function measureScreen(canvas) {
  newHudFrame();
  const r = canvas?.getBoundingClientRect?.();
  const w = r?.width || 0;
  small = w > 0 && w / VW < SMALL;
  FRAME.ox = (VW - UI_W) / 2;
  FRAME.oy = (VH - UI_H) / 2;
  const u = w > 0 ? w / VW : 1;
  const [st, sr, sb, sl] = safeArea();
  // (The safe area counts from the window's edges; the canvas fills the window but for any rounding.)
  const gap = (v, edge) => Math.max(0, v - Math.max(0, edge)) / u;
  const vwW = typeof window !== 'undefined' ? window.innerWidth : w;
  const vwH = typeof window !== 'undefined' ? window.innerHeight : r?.height || 0;
  FRAME.l = FRAME.ox - gap(sl, r?.left ?? 0);
  FRAME.r = FRAME.ox - gap(sr, vwW - (r?.right ?? vwW));
  FRAME.t = FRAME.oy - gap(st, r?.top ?? 0);
  FRAME.b = FRAME.oy - gap(sb, vwH - (r?.bottom ?? vwH));
}
export const smallScreen = () => small;
export function bigText() {
  const s = settings.uiSize ?? 'auto';
  return s === 'big' || (s === 'auto' && small);
}
export const uiZoom = () => (bigText() ? BIG : 1);
export const hudZoom = () => (bigText() ? HUD_BIG : 1);
export const tipZoom = () => (bigText() ? TIP_BIG : 1);

// The part of the screen the interface may use, in the frame's coordinates.
export const usable = () => ({ x0: -FRAME.l + EDGE, y0: -FRAME.t + EDGE, x1: UI_W + FRAME.r - EDGE, y1: UI_H + FRAME.b - EDGE });

// A window's box as it last drew itself (its hit box where it has one: the satchel's is wider than its page).
const boxOf = (win) => win.hit ?? (win.w ? { x: win.x, y: win.y, w: win.w, h: win.h } : null);

// How a window is drawn this frame: { z, cx, cy, dx, dy } (zoom about the box's middle, then slid by dx, dy).
export function windowZoom(win) {
  const r = boxOf(win);
  if (!r || !r.w || !r.h) return null;
  const U = usable();
  const Z = uiZoom();
  // (The satchel, the one window with a hit box, hugs the screen's right edge as it hugs the frame's.)
  const right = Boolean(win.hit) && FRAME.r > 0;
  if (Z === 1 && !right) return null;
  const z = Math.max(1, Math.min(Z, (U.x1 - U.x0) / r.w, (U.y1 - U.y0) / r.h));
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h / 2;
  const hw = (r.w * z) / 2;
  const hh = (r.h * z) / 2;
  const toRight = right ? Math.max(0, UI_W - EDGE - (r.x + r.w)) : 0;
  const dx = Math.max(U.x0 + hw - cx, Math.min(U.x1 - hw - cx, right ? U.x1 - toRight - hw - cx : 0));
  const dy = Math.max(U.y0 + hh - cy, Math.min(U.y1 - hh - cy, 0));
  return { z, cx, cy, dx, dy };
}
export function applyZoom(ctx, Tz) {
  if (!Tz) return;
  ctx.translate(Tz.cx + Tz.dx, Tz.cy + Tz.dy);
  ctx.scale(Tz.z, Tz.z);
  ctx.translate(-Tz.cx, -Tz.cy);
}
// A point in the frame in the window's own coordinates, and back.
export const toLocal = (Tz, x, y) => (Tz ? [(x - Tz.dx - Tz.cx) / Tz.z + Tz.cx, (y - Tz.dy - Tz.cy) / Tz.z + Tz.cy] : [x, y]);
export const toScreen = (Tz, x, y) => (Tz ? [(x - Tz.cx) * Tz.z + Tz.cx + Tz.dx, (y - Tz.cy) * Tz.z + Tz.cy + Tz.dy] : [x, y]);
// A box in the frame where it is on the screen (the screen's own coordinates, as touch and the pad use).
export const onScreen = (r) => (r ? { x: r.x + FRAME.ox, y: r.y + FRAME.oy, w: r.w, h: r.h } : r);
// Where a window (or any box of it) is on the screen.
export function screenRect(win, r = boxOf(win)) {
  if (!r) return null;
  const Tz = win.zoomT;
  if (!Tz) return onScreen(r);
  const [x, y] = toScreen(Tz, r.x, r.y);
  return onScreen({ x, y, w: r.w * Tz.z, h: r.h * Tz.z });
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

// The interface's pass (main.js): drawn in the frame, the mouse taken into it, then put back for the world.
// A fill across the whole frame (a fade, a dimmed screen, a cutscene's letterbox bars) is stretched across the whole
// screen, when it's drawn straight in the frame (not inside a window or a piece).
export function inFrame(ctx, mouse, draw) {
  const { ox, oy } = FRAME;
  if (!ox && !oy) return draw();
  ctx.save();
  ctx.translate(ox, oy);
  const base = ctx.getTransform();
  const fill = ctx.fillRect;
  ctx.fillRect = function (x, y, w, h) {
    const L = x <= 0;
    const Rt = x + w >= UI_W;
    const T = y <= 0;
    const B = y + h >= UI_H;
    // (Only a fill right across the frame one way or the other, drawn straight in it: then each side of the frame it
    // touches is taken out to the screen's edge, so a letterbox bar at the top reaches the screen's own top.)
    if ((L && Rt) || (T && B)) {
      const m = this.getTransform();
      if (m.a === base.a && m.d === base.d && m.b === 0 && m.c === 0 && m.e === base.e && m.f === base.f) {
        if (L) [x, w] = [x - ox, w + ox];
        if (Rt) w += ox;
        if (T) [y, h] = [y - oy, h + oy];
        if (B) h += oy;
      }
    }
    return fill.call(this, x, y, w, h);
  };
  mouse.x -= ox;
  mouse.y -= oy;
  try {
    return draw();
  } finally {
    delete ctx.fillRect;
    ctx.restore();
    mouse.x += ox;
    mouse.y += oy;
  }
}
// The camera as the interface sees it (the world's points turned into the frame's): `(x - cam.x) * zoom` lands in
// the frame when cam.x is moved by the frame's margin.
export function frameCam(cam) {
  if (!cam || (!FRAME.ox && !FRAME.oy)) return cam;
  const z = cam.zoom ?? 1;
  return { ...cam, x: cam.x + FRAME.ox / z, y: cam.y + FRAME.oy / z, view: cam };
}
// The view's size for a screen (main.js): as wide or as tall as the screen's shape asks, never smaller than the
// game's 640 x 360 in either direction (it only ever shows more of the map), between 4:3 and 2.4:1.
export function viewFor(w, h) {
  const a = Math.max(4 / 3, Math.min(2.4, w > 0 && h > 0 ? w / h : 16 / 9));
  return [Math.round(Math.max(UI_W, UI_H * a)), Math.round(Math.max(UI_H, UI_W / a))];
}

// Draws with the frame moved by (dx, dy), the mouse brought along: the left column under the minimap (the party
// panel, the party's quest card) follows the minimap out to the screen's corner.
export function shifted(ui, dx, dy, draw) {
  if (!dx && !dy) return draw();
  const m = ui.mouse;
  ui.ctx.save();
  ui.ctx.translate(dx, dy);
  m.x -= dx;
  m.y -= dy;
  try {
    return draw();
  } finally {
    ui.ctx.restore();
    m.x += dx;
    m.y += dy;
  }
}
export const leftColumn = (ui, draw) => anchored(ui, 'lt', draw);

// Draws with the frame moved to a corner's place on the screen ('lt', 'rt', 'lb', 'rb'): a HUD piece that isn't one of
// the layout pieces but belongs to a corner (the dungeon's tracker top right, the chat bar bottom left).
export function anchored(ui, corner, draw) {
  const dx = corner.includes('l') ? -FRAME.l : corner.includes('r') ? FRAME.r : 0;
  const dy = corner.includes('t') ? -FRAME.t : corner.includes('b') ? FRAME.b : 0;
  const was = { ...shift };
  shift.x += dx;
  shift.y += dy;
  try {
    return shifted(ui, dx, dy, draw);
  } finally {
    Object.assign(shift, was);
  }
}
// The world's own pass drawing something that belongs to the interface (the boss plaque and a callout over the
// world, render/fightui.js): drawn in the frame, so it lines up with the interface's own middle at any shape.
export function atFrame(ctx, draw) {
  const { ox, oy } = FRAME;
  if (!ox && !oy) return draw();
  ctx.save();
  ctx.translate(ox, oy);
  try {
    return draw();
  } finally {
    ctx.restore();
  }
}
// Whether a draw put anything on the canvas (for a box in the HUD check below, when its owner doesn't say).
export function drewAnything(ctx, draw) {
  let drew = false;
  const ops = ['fill', 'stroke', 'fillRect', 'strokeRect', 'fillText', 'strokeText', 'drawImage'];
  const own = ops.map((k) => [k, Object.prototype.hasOwnProperty.call(ctx, k) ? ctx[k] : null]);
  for (const k of ops) {
    const f = ctx[k];
    ctx[k] = function (...a) {
      drew = true;
      return f.apply(this, a);
    };
  }
  try {
    draw();
  } finally {
    for (const [k, f] of own) {
      if (f) ctx[k] = f;
      else delete ctx[k];
    }
  }
  return drew;
}

// The HUD's boxes this frame, where they are on the screen: each piece of the HUD says where it drew, so a check can
// see that no two of them sit on each other at any screen shape (tools/studio/controls/shapes.js). Cleared each frame.
const shift = { x: 0, y: 0 };
let boxes = [];
export function hudBox(name, r) {
  if (!r || !(r.w > 0) || !(r.h > 0)) return;
  boxes.push({ name, x: r.x + FRAME.ox + shift.x, y: r.y + FRAME.oy + shift.y, w: r.w, h: r.h });
}
// (A box already on the screen's own coordinates; `round`: a round touch button, the circle in the box.)
export function hudScreenBox(name, r, round = false) {
  if (r && r.w > 0 && r.h > 0) boxes.push({ name, x: r.x, y: r.y, w: r.w, h: r.h, ...(round ? { round: true } : {}) });
}
export const hudBoxes = () => boxes;
// (The last frame's, for what's drawn before the HUD is: the boss's plaque in the world pass.)
let last = [];
export const lastHudBoxes = () => last;
export function newHudFrame() {
  last = boxes;
  boxes = [];
}
// Where the touch layer put the HUD's own touch spots this frame, on the screen (ui/touch.js): `menu`, the menu charm.
export const TOUCH_SPOTS = {};

// How far down a piece in the top middle at `r` (the frame's units) must step to sit under each HUD piece above it that
// it would otherwise sit on: the map's name ribbon and the boss's plaque under the player's card on a phone. `list`:
// the boxes to keep clear of (this frame's by default).
export function stepDown(r, list = boxes, skip = []) {
  let dy = 0;
  for (let pass = 0; pass < 3; pass++)
    for (const b of list) {
      if (skip.includes(b.name)) continue;
      const bx = b.x - FRAME.ox;
      const by = b.y - FRAME.oy;
      if (by >= r.y || bx >= r.x + r.w || bx + b.w <= r.x || by + b.h <= r.y + dy) continue;
      dy = Math.max(dy, by + b.h + 3 - r.y);
    }
  return dy;
}
