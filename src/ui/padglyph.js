// Game controller symbols in the night look: each button a little night-felt charm with a gold
// running stitch, its own pad's mark sewn on in that pad's colour (A B X Y on an Xbox pad, the four
// shapes on a PlayStation pad, B A Y X on a Switch pad), shoulders and triggers as felt tabs, the
// D-pad a felt cross with the arm that's meant lit in gold. Used wherever the game shows a key
// while a pad is being played with (the hotkey bar, the lessons, Options).

import { NIGHT, T, TW, rr, stitch } from './night.js';
import { buttonOf, shiftOf, buttonName } from '../core/pad.js';

// Each pad's face marks: [south, east, west, north].
const FACE = {
  xbox: [['A', '#86e08e'], ['B', '#ff8094'], ['X', '#82c8ff'], ['Y', '#ffd77a']],
  ps: [['cross', '#9ab8ff'], ['circle', '#ff8fa0'], ['square', '#ffa6e0'], ['triangle', '#7fe0c4']],
  switch: [['B', NIGHT.paper], ['A', NIGHT.paper], ['Y', NIGHT.paper], ['X', NIGHT.paper]],
};

// How wide a binding's symbols draw at height s (for laying out words round them).
export function padGlyphW(id, s, family = 'xbox') {
  const b = buttonOf(id);
  if (b == null) return s;
  const one = (n) => (n >= 4 && n <= 11 ? tabW(n, s, family) : s);
  return shiftOf(id) ? one(shiftOf(id) === 'L' ? 6 : 7) + s * 0.55 + one(b) : one(b);
}
const tabW = (b, s, family) => Math.max(s * 1.25, TW(fakeCtx(),buttonName(b, family), { size: s * 0.5, wt: 900 }) + s * 0.55);
// (Measuring needs a canvas; one small one serves all.)
let measure = null;
function fakeCtx() {
  measure ??= (globalThis.OffscreenCanvas ? new OffscreenCanvas(4, 4) : document.createElement('canvas')).getContext('2d');
  return measure;
}

// Draws a binding ('b2', 'L+b0') centred on y, starting at x. Returns the width drawn.
export function drawPadGlyph(g, id, x, y, s, family = 'xbox', { alpha = 1 } = {}) {
  const b = buttonOf(id);
  if (b == null) {
    T(g, '–', x + s / 2, y + s * 0.3, { size: s * 0.7, wt: 900, color: NIGHT.mute, align: 'center', alpha });
    return s;
  }
  g.save();
  g.globalAlpha *= alpha;
  let cx = x;
  const sh = shiftOf(id);
  if (sh) {
    cx += one(g, sh === 'L' ? 6 : 7, cx, y, s, family);
    T(g, '+', cx + s * 0.27, y + s * 0.22, { size: s * 0.55, wt: 900, color: NIGHT.gold, align: 'center' });
    cx += s * 0.55;
  }
  cx += one(g, b, cx, y, s, family);
  g.restore();
  return cx - x;
}

function one(g, b, x, y, s, family) {
  if (b <= 3) return face(g, b, x, y, s, family);
  if (b >= 12) return dpad(g, b, x, y, s);
  return tab(g, b, x, y, s, family);
}

// A face button: a felt round, the mark in the pad's colour.
function face(g, b, x, y, s, family) {
  const r = s / 2;
  const cx = x + r;
  feltRound(g, cx, y, r);
  const [mark, col] = (FACE[family] ?? FACE.xbox)[b];
  const k = r * 0.5;
  g.strokeStyle = col;
  g.fillStyle = col;
  g.lineWidth = Math.max(1, s * 0.11);
  g.lineCap = 'round';
  g.lineJoin = 'round';
  if (mark === 'cross') {
    g.beginPath();
    g.moveTo(cx - k, y - k);
    g.lineTo(cx + k, y + k);
    g.moveTo(cx + k, y - k);
    g.lineTo(cx - k, y + k);
    g.stroke();
  } else if (mark === 'circle') {
    g.beginPath();
    g.arc(cx, y, k * 1.05, 0, Math.PI * 2);
    g.stroke();
  } else if (mark === 'square') {
    g.strokeRect(cx - k * 0.95, y - k * 0.95, k * 1.9, k * 1.9);
  } else if (mark === 'triangle') {
    g.beginPath();
    g.moveTo(cx, y - k * 1.15);
    g.lineTo(cx + k * 1.1, y + k * 0.8);
    g.lineTo(cx - k * 1.1, y + k * 0.8);
    g.closePath();
    g.stroke();
  } else T(g, mark, cx, y + s * 0.24, { size: s * 0.66, wt: 900, color: col, align: 'center' });
  return s;
}

function feltRound(g, cx, cy, r) {
  g.beginPath();
  g.arc(cx, cy + r * 0.12, r, 0, Math.PI * 2);
  g.fillStyle = NIGHT.seam;
  g.fill();
  g.beginPath();
  g.arc(cx, cy, r, 0, Math.PI * 2);
  g.fillStyle = NIGHT.felt;
  g.fill();
  g.save();
  g.setLineDash([r * 0.32, r * 0.26]);
  g.beginPath();
  g.arc(cx, cy, r * 0.8, 0, Math.PI * 2);
  g.strokeStyle = NIGHT.gold2;
  g.lineWidth = Math.max(0.5, r * 0.09);
  g.stroke();
  g.restore();
}

// Shoulders, triggers, sticks and the two small middle buttons: a felt tab with the name in gold.
// Triggers have a rounded top, shoulders are flatter, sticks are rounds with a ring.
function tab(g, b, x, y, s, family) {
  const w = tabW(b, s, family);
  const h = s * 0.86;
  const top = y - h / 2;
  const trigger = b === 6 || b === 7;
  g.beginPath();
  g.roundRect(x, top + s * 0.1, w, h, trigger ? [h * 0.55, h * 0.55, h * 0.2, h * 0.2] : h * 0.32);
  g.fillStyle = NIGHT.seam;
  g.fill();
  g.beginPath();
  g.roundRect(x, top, w, h, trigger ? [h * 0.55, h * 0.55, h * 0.2, h * 0.2] : h * 0.32);
  g.fillStyle = b === 10 || b === 11 ? NIGHT.felt2 : NIGHT.felt;
  g.fill();
  stitch(g, x + 1.2, top + 1.2, w - 2.4, h - 2.4, h * 0.25, NIGHT.gold3, Math.max(0.4, s * 0.05), [s * 0.12, s * 0.1]);
  T(g, buttonName(b, family), x + w / 2, y + s * 0.18, { size: s * 0.5, wt: 900, color: NIGHT.gold, align: 'center', max: w - 2 });
  return w;
}

// The D-pad: a felt cross, the arm meant lit in gold.
function dpad(g, b, x, y, s) {
  const cx = x + s / 2;
  const a = s * 0.2;
  const L = s * 0.5;
  const cross = (dy) => {
    g.beginPath();
    g.moveTo(cx - a, y - L + dy);
    g.lineTo(cx + a, y - L + dy);
    g.lineTo(cx + a, y - a + dy);
    g.lineTo(cx + L, y - a + dy);
    g.lineTo(cx + L, y + a + dy);
    g.lineTo(cx + a, y + a + dy);
    g.lineTo(cx + a, y + L + dy);
    g.lineTo(cx - a, y + L + dy);
    g.lineTo(cx - a, y + a + dy);
    g.lineTo(cx - L, y + a + dy);
    g.lineTo(cx - L, y - a + dy);
    g.lineTo(cx - a, y - a + dy);
    g.closePath();
  };
  cross(s * 0.08);
  g.fillStyle = NIGHT.seam;
  g.fill();
  cross(0);
  g.fillStyle = NIGHT.felt;
  g.fill();
  g.strokeStyle = NIGHT.gold3;
  g.lineWidth = Math.max(0.4, s * 0.05);
  g.stroke();
  // The lit arm.
  const dir = { 12: [0, -1], 13: [0, 1], 14: [-1, 0], 15: [1, 0] }[b];
  g.fillStyle = NIGHT.gold;
  rr(g, cx + dir[0] * (L - a) - a * 0.75, y + dir[1] * (L - a) - a * 0.75, a * 1.5, a * 1.5, a * 0.4);
  g.fill();
  return s;
}
