// Manor Hill (its remake, 2026-11-18, Chapter 4: The Party That Never Ends). The road up to Lady
// Marigold's manor, where a party has been going on for a hundred years with no guests. The road
// climbs the hill in two slopes (the ground itself), stone terraces stand above it on ivy-covered
// retaining walls that reach down to the road (so nothing floats), lamp posts carry strings of paper
// lanterns, an old pumpkin coach still waits by the turn for guests who never came, and at the top
// the wrought-iron gates stand open on the garden, Mr. Pumpkins beside them. Behind: a twilight sky,
// the manor lit up on its hill, fireworks going off over it now and then. Invitations drift past
// on the breeze.

import { E, T, F, R, sprite, blit, snap, mix } from './pixel.js';
import { band } from './propkit.js';

export const MH = {
  stone: '#cbb8e6', lit: '#e4d8f6', sh: '#a690c8', deep: '#7e6aa6', dark: '#5e4c84', mortar: '#b4a0d4',
  ivy: '#7fc49a', ivyLit: '#a8e0b8', ivySh: '#5a9a7a',
  iron: '#4a3e66', ironLit: '#7a6aa0', gold: '#ffd36b', goldSh: '#d8a840',
  hedge: '#5fae7e', hedgeLit: '#8fd4a0', hedgeSh: '#3f8a62', rose: '#ff8fb8', roseLit: '#ffd0e2',
  pumpkin: '#ff9a4a', pumpkinLit: '#ffc07a', pumpkinSh: '#d8702e', glow: '#ffd88a',
};
const LANTERNS = ['#ffb3c8', '#ffd59a', '#bfe8d8', '#fff2a8', '#d8c4ff'];
const D2R = Math.PI / 180;
const TAU = Math.PI * 2;
// A tapered band along a path, `wf(u)` its full width (propkit's band takes the half width).
const bd = (path, wf, c) => [band(path, (u) => wf(u) / 2, c)];
const h01 = (n) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const hexA = (hex, a) => `rgba(${parseInt(hex.slice(1, 3), 16)},${parseInt(hex.slice(3, 5), 16)},${parseInt(hex.slice(5, 7), 16)},${a})`;
const ov = (cx, cy, rx, ry, deg, c, n = 16) => {
  const r = deg * D2R;
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU;
    const x = Math.cos(a) * rx;
    const y = Math.sin(a) * ry;
    pts.push([cx + x * Math.cos(r) - y * Math.sin(r), cy + x * Math.sin(r) + y * Math.cos(r)]);
  }
  return T(pts, c);
};

// ---------- Cached pictures ----------
const M = 30;
const moveIn = (sh) => (sh.pts ? { ...sh, pts: sh.pts.map(([px, py]) => [px + M, py + M]) } : { ...sh, x: (sh.x ?? 0) + M, y: (sh.y ?? 0) + M });
function art(key, w, h, build) {
  return sprite(`mh|${key}`, () => ({ w: w + M * 2, h: h + M, shapes: build().filter(Boolean).map(moveIn), res: 2, soft: 'cel' }));
}
function place(ctx, s, x, y) {
  blit(ctx, s, snap(x - s.w / 2), snap(y - s.h));
}
function glow(ctx, x, y, r, c, a) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, hexA(c, a));
  g.addColorStop(1, hexA(c, 0));
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}
// (Manor Hill and the Moonlit Garden were rebuilt 2026-11-28 and draw themselves now: render/manorgate/,
// render/moongarden/. This file keeps the Moonlit Rooftop's chimneys, balconies and backdrop.)

// ---------- The Moonlit Rooftop: chimneys (`islands: 'chimney'`) and its backdrop ----------
const BRICK = { base: '#b8807a', lit: '#d8a49a', sh: '#94605c', mortar: '#e8cfc4', cap: '#cbb8e6', capLit: '#e4d8f6', pot: '#c8786a' };
// A brick chimney stack standing up out of the roof, its stone cap the place to stand, two chimney
// pots at the back. Cached by its size.
function chimneyPic(w, h) {
  return art(`chim|${w}|${h}`, w, h, () => {
    const out = [];
    const sw = w - 12;
    // The pots at the back (smoke rises from them live).
    out.push(R(10, 0, 9, 10, BRICK.pot), F(R(10, 0, 2.6, 10, BRICK.lit)), R(9, -1, 11, 3, BRICK.sh));
    out.push(R(w - 19, 2, 8, 8, BRICK.pot), F(R(w - 19, 2, 2.4, 8, BRICK.lit)), R(w - 20, 1, 10, 3, BRICK.sh));
    // The stack.
    out.push(R(6, 12, sw, h - 12, BRICK.base), F(R(6, 12, 4, h - 12, BRICK.lit)), F(R(6 + sw - 5, 12, 5, h - 12, BRICK.sh)));
    for (let y = 18, row = 0; y < h; y += 7, row++) {
      out.push(F(R(6, y, sw, 1, BRICK.mortar)));
      for (let x = 6 + (row % 2) * 7 + 7; x < 6 + sw - 2; x += 14) out.push(F(R(x, y - 6, 1, 6, BRICK.mortar)));
    }
    // The cap.
    out.push(R(0, 8, w, 6, BRICK.cap), F(R(0, 8, w, 2, BRICK.capLit)), F(R(0, 13, w, 1.4, MH.deep)));
    return out;
  });
}
export function drawChimney(ctx, x, y, w, time, seed, map, cam) {
  x = snap(x);
  y = snap(y);
  const h = Math.max(20, Math.ceil(map.groundY - (y + cam.y) + 4));
  const s = chimneyPic(w, h);
  blit(ctx, s, x - M, y - 8 - M);
  // Smoke curling up from the pots.
  ctx.save();
  for (const [px, k0] of [[x + 14, 0], [x + w - 15, 2]]) {
    for (let k = 0; k < 3; k++) {
      const u = (time * 0.25 + k / 3 + seed * 0.13 + k0) % 1;
      ctx.globalAlpha = (1 - u) * 0.45;
      ctx.fillStyle = '#e8e0f6';
      ctx.beginPath();
      ctx.arc(px + Math.sin(u * 5 + k) * 4 + u * 10, y - 10 - u * 40, 3 + u * 6, 0, TAU);
      ctx.fill();
    }
  }
  ctx.restore();
}

// The roofs of the manor under the big moon: steep gables with lit dormers, two towers with cone
// roofs and weathervanes, chimneys smoking; far below, the hill's lights; sky lanterns from the
// party rising slowly into the night.
export function drawPaintedManorRoof(ctx, t, cam, width, height, time, layerY, air, map) {
  // 1. Far hills and the tiny lights of the hill road below.
  const far = mix(t.far, air, 0.5);
  const farY = layerY(40, 0.05);
  ctx.fillStyle = far;
  ctx.beginPath();
  ctx.moveTo(0, height);
  for (let x = 0; x <= width + 8; x += 8) {
    const k = x + cam.x * 0.05;
    ctx.lineTo(x, farY - Math.sin(k * 0.007) * 18 - Math.sin(k * 0.02 + 2) * 6);
  }
  ctx.lineTo(width, height);
  ctx.fill();
  for (let i = 0; i < 26; i++) {
    const x = ((i * 53 - cam.x * 0.05) % (width + 40) + width + 40) % (width + 40) - 20;
    const fl = 0.6 + 0.4 * Math.sin(time * 2 + i);
    ctx.fillStyle = hexA(LANTERNS[i % LANTERNS.length], 0.7 * fl);
    ctx.fillRect(x, farY + 6 + (i % 4) * 5, 2, 2);
  }
  // 2. Sky lanterns, rising slowly, swaying.
  for (let i = 0; i < 9; i++) {
    const u = (time * (0.018 + (i % 3) * 0.004) + i * 0.111) % 1;
    const x = ((h01(i * 7.3) * (width + 200) - cam.x * 0.1) % (width + 200) + width + 200) % (width + 200) - 100 + Math.sin(time * 0.6 + i) * 10;
    const y = height * (0.95 - u * 1.05);
    const c = LANTERNS[i % LANTERNS.length];
    glow(ctx, x, y, 12, c, 0.35 * (1 - u * 0.6));
    ctx.fillStyle = hexA(c, 0.85 * (1 - u * 0.5));
    ctx.beginPath();
    ctx.moveTo(x - 3, y - 4);
    ctx.lineTo(x + 3, y - 4);
    ctx.lineTo(x + 2.4, y + 4);
    ctx.lineTo(x - 2.4, y + 4);
    ctx.fill();
  }
  // 3. The roofs: gables in a row with lit dormers, two towers, chimneys.
  const p = 0.3;
  const base = layerY(0, 0.25) + 10;
  const roof = mix(mix(t.far, '#1a1434', 0.55), air, 0.1);
  const roofLit = mix(roof, '#c8b0ff', 0.15);
  const step = 170;
  const first = Math.floor((cam.x * p) / step) - 1;
  for (let i = first; i * step - cam.x * p < width + step; i++) {
    const x = i * step - cam.x * p;
    const kind = h01(i * 3.7);
    if (kind < 0.18) {
      // A tower with a cone roof and a weathervane.
      ctx.fillStyle = roof;
      ctx.fillRect(x - 22, base - 170, 44, 170);
      ctx.beginPath();
      ctx.moveTo(x - 28, base - 170);
      ctx.lineTo(x, base - 240);
      ctx.lineTo(x + 28, base - 170);
      ctx.fill();
      ctx.fillRect(x - 1, base - 262, 2, 24);
      ctx.fillRect(x - 8, base - 256, 16, 2);
      const fl = 0.7 + 0.3 * Math.sin(time * 0.8 + i);
      ctx.fillStyle = hexA(MH.glow, 0.8 * fl);
      ctx.fillRect(x - 5, base - 140, 10, 16);
      ctx.fillRect(x - 5, base - 100, 10, 16);
    } else {
      // A steep gable with a dormer window, lit.
      ctx.fillStyle = roof;
      ctx.beginPath();
      ctx.moveTo(x - 85, base);
      ctx.lineTo(x - 85, base - 50);
      ctx.lineTo(x, base - 130);
      ctx.lineTo(x + 85, base - 50);
      ctx.lineTo(x + 85, base);
      ctx.fill();
      ctx.strokeStyle = roofLit;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x - 85, base - 50);
      ctx.lineTo(x, base - 130);
      ctx.lineTo(x + 85, base - 50);
      ctx.stroke();
      const fl = 0.7 + 0.3 * Math.sin(time * (0.5 + h01(i)) + i * 2);
      ctx.fillStyle = hexA(MH.glow, 0.75 * fl);
      ctx.beginPath();
      ctx.moveTo(x - 9, base - 50);
      ctx.lineTo(x - 9, base - 70);
      ctx.arc(x, base - 70, 9, Math.PI, 0);
      ctx.lineTo(x + 9, base - 50);
      ctx.fill();
      if (kind > 0.6) {
        ctx.fillStyle = roof;
        ctx.fillRect(x + 40, base - 110, 14, 50);
        for (let k = 0; k < 2; k++) {
          const u = (time * 0.2 + k * 0.5 + i * 0.3) % 1;
          ctx.fillStyle = hexA('#e8e0f6', 0.3 * (1 - u));
          ctx.beginPath();
          ctx.arc(x + 47 + u * 12, base - 116 - u * 40, 4 + u * 7, 0, TAU);
          ctx.fill();
        }
      }
    }
  }
}

// ---------- Indoor mezzanines (`islands: 'balcony'`): the gallery, ballroom and hallway ----------
// A marble balcony: a slab with gold trim and little corbels under it, a gilded balustrade along its
// back, held up on fluted columns that stand on whatever is below them (the floor, or the balcony
// under it), so nothing hangs in the air.
const MARBLE = { base: '#efe6f8', lit: '#fbf6ff', sh: '#c8b8dc', deep: '#a894c4', gold: '#ffd36b', goldSh: '#d8a840' };
function balconyPic(w) {
  return art(`balc|${w}`, w, 30, () => {
    const out = [];
    // The balustrade at the back.
    out.push(R(0, 0, w, 3, MARBLE.gold), R(0, 14, w, 3, MARBLE.base));
    for (let x = 6; x < w - 2; x += 9) out.push(T([[x - 1.8, 3], [x + 1.8, 3], [x + 2.6, 7], [x + 1.2, 10], [x + 2.2, 14], [x - 2.2, 14], [x - 1.2, 10], [x - 2.6, 7]], MARBLE.base), F(R(x - 0.8, 4, 0.8, 9, MARBLE.lit)));
    // The slab.
    out.push(R(-3, 16, w + 6, 6, MARBLE.lit), R(-3, 22, w + 6, 4, MARBLE.base), F(R(-3, 21, w + 6, 1.4, MARBLE.gold)), F(R(-3, 25, w + 6, 1.4, MARBLE.deep)));
    // Corbels under it.
    for (let x = 18; x < w - 12; x += 34) out.push(T([[x - 4, 26], [x + 4, 26], [x + 2, 30], [x - 2, 30]], MARBLE.sh));
    return out;
  });
}
function columnPic(h) {
  return art(`col|${h}`, 16, h, () => [
    R(0, 0, 16, 5, MARBLE.base), F(R(0, 0, 16, 1.6, MARBLE.gold)),
    R(2, 5, 12, h - 10, MARBLE.base), F(R(4, 5, 1.2, h - 10, MARBLE.sh)), F(R(8, 5, 1.2, h - 10, MARBLE.sh)), F(R(11, 5, 1.2, h - 10, MARBLE.sh)), F(R(2, 5, 1.6, h - 10, MARBLE.lit)),
    R(0, h - 5, 16, 5, MARBLE.base), F(R(0, h - 1.6, 16, 1.6, MARBLE.deep)),
  ]);
}
// What a column under world (wx, wy) stands on: the nearest ledge below, or the floor.
function standOn(map, wx, wy) {
  let best = map.groundY;
  for (const p of map.platforms ?? []) if (p.y > wy + 4 && p.y < best && wx >= p.x && wx <= p.x + p.w) best = p.y;
  return best;
}
export function drawBalcony(ctx, x, y, w, time, seed, map, cam) {
  x = snap(x);
  y = snap(y);
  const wx = x + cam.x;
  const wy = y + cam.y;
  // The columns first, behind the slab.
  const cols = w > 150 ? [8, w / 2, w - 8] : [8, w - 8];
  for (const cx of cols) {
    const bottom = standOn(map, wx + cx, wy);
    const h = Math.round(bottom - (wy + 22));
    if (h > 8) blit(ctx, columnPic(h), snap(x + cx - 8 - M), snap(y + 22 - M));
  }
  blit(ctx, balconyPic(w), x - M, y - 16 - M);
}
