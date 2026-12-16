// Serpent Springs (remade from scratch 2026-12-16; docs/remakes/serpent-springs.md; data/maps/springs.js, `painted:
// 'serpentsprings'`). Grandma tiled the cliff in a glaze that only shows its colours when it's warm, and wrote the
// Lamias' bill on it. They're cold-blooded, so nobody ever read it. Your warmth wakes the tiles beside you; a HOT tap
// wakes them all, and the serpent in them.
//   drawSpringsBack    the far view (back.js)
//   drawSpringsGround  the cliff behind, the falls, the piers' tiles
//   drawSpringsStreet  everything you walk past and stand on; the story's state
//   drawSpringsLife    running water, steam, what stirs when you pass (still behind the walkers)
//   drawSpringsFront   the near rims and the water round whoever is in it; the falls' curtain; the glow at night
// Everything still is painted once (bossart/kit.js pieces). Every position is the map's (layout.js).
import { paintAhead, drawPiece } from '../bossart/kit.js';
import { remember, live, toward, near, brush, line, dot, star, ringAt } from '../livekit.js';
import { phase } from '../phase.js';
import { liftOffset } from '../../world/physics.js';
import { layoutOf, LIP, FACE, PIER, BATH } from './layout.js';
import { C, at, fillAt, hash, rgba } from './paint.js';
import { wallPieces, drawWalls, spineOf, onSpine, EYE, drawLight } from './tiles.js';
import { warmUp, clipWarm, steaming } from './heat.js';
import { cliffPieces, basinsOf, kerbPiece, sillPiece, quoinPiece, rockPiece, rimPiece, frontRimPiece, FILL } from './land.js';
import * as T from './things.js';
import { drawFar, bubble, puffPiece } from './back.js';

let L = null;
let WALLS = [];
let CLIFF = [];
let THREADS = [];
let VIEWH = 360;
const isHere = (map) => map?.look?.painted === 'serpentsprings';
function use(map) {
  const l = layoutOf(map);
  if (l === L) return;
  L = l;
  WALLS = wallPieces(L);
  CLIFF = cliffPieces(L);
  THREADS = basinsOf(L);
}
const mod = (a, n) => ((a % n) + n) % n;
const ease = (u) => u * u * (3 - 2 * u);
const clamp01 = (u) => Math.max(0, Math.min(1, u));
const state = (map) => live(map).v;
// is any of this box on screen?
const sees = (cam, width) => (x0, y0, x1, y1) => x1 > cam.x - 30 && x0 < cam.x + width + 30 && y1 > cam.y - 30 && y0 < cam.y + VIEWH + 30;
const walkers = (map) => [...(map.live.you ? [map.live.you] : []), ...(state(map).mobs ?? [])];
// steam: soft banks that swell and thin as they climb, each on its own way up
function steam(ctx, x, y, time, { n = 4, rise = 40, speed = 0.4, r1 = 8, a = 0.8, sway = 4, seed = 0, lean = 0 } = {}) {
  for (let k = 0; k < n; k++) {
    const u = mod(time * speed + k / n + seed, 1);
    const s = (0.25 + u * 0.85) * r1 * 0.042;
    ctx.save();
    ctx.globalAlpha *= Math.min(1, u * 5) * (1 - u) * a * 1.5;
    ctx.translate(x + Math.sin(u * 4.4 + k * 2 + seed * 9) * sway * (0.3 + u) + lean * u, y - u * rise);
    ctx.scale(s * (k % 2 ? -1 : 1), s * 1.15);
    drawPiece(ctx, puffPiece(k % 3), 'fill');
    ctx.restore();
  }
}
const inMap = (ctx, cam, draw) => {
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  draw();
  ctx.restore();
};
const faded = (ctx, a, draw) => {
  if (a < 0.02) return;
  ctx.save();
  ctx.globalAlpha *= a;
  draw();
  ctx.restore();
};

export function drawSpringsBack(ctx, t, cam, width, height, time, layerY, air, map) {
  if (!isHere(map)) return;
  use(map);
  VIEWH = height;
  drawFar(ctx, t, cam, width, height, time, map, L);
}

// ---------- behind: the cliff, the falls, the piers ----------
export function drawSpringsGround(ctx, map, cam, width, time) {
  if (!isHere(map)) return;
  use(map);
  live(map, time);
  paintAhead(ctx, map, cam, still);
  inMap(ctx, cam, () => {
    const see = sees(cam, width);
    for (const c of CLIFF) if (see(c.x, c.y, c.x1, c.y1)) fillAt(ctx, c.pc, c.x, c.y);
    const cold = state(map).cold;
    for (const b of THREADS) {
      if (!see(b.x - b.w / 2, b.y - 8, b.x + b.w / 2, b.y + b.h)) continue;
      for (let k = 0; k < (cold ? 1 : 3); k++) {
        const u = mod(time * 0.5 + hash(b.s, k), 1);
        const x = b.x + (hash(k, b.s) - 0.5) * b.w * 0.7;
        line(ctx, [[x, b.y + 7 + u * b.h * 0.4], [x, b.y + 13 + u * b.h * 0.5]], `rgba(255,255,255,${0.8 * Math.sin(u * Math.PI)})`, 2);
      }
      const v = mod(time * 0.12 + hash(b.s, 8), 1);
      dot(ctx, b.x + (v - 0.5) * b.w * 0.7, b.y - 0.6, 9, 1, `rgba(255,255,255,${0.8 * Math.sin(v * Math.PI)})`);
    }
    theFalls(ctx, map, time, see);
  });
}
// the snowmelt: a sheet of water in long soft strands, parting round the rose arch at its foot
const PART = 206;
function theFalls(ctx, map, time, see) {
  const F = L.FALLS;
  const x0 = F.x - F.w / 2;
  const top = L.SNOW.y - 2;
  const foot = L.GY - PART;
  if (!see(x0 - 40, top, x0 + F.w + 40, L.GY)) return;
  const cy = { a: Math.max(top, -1e4), b: foot };
  const g = ctx.createLinearGradient(x0, 0, x0 + F.w, 0);
  g.addColorStop(0, '#bfe9ee');
  g.addColorStop(0.3, '#eafaf8');
  g.addColorStop(0.6, '#c8eff0');
  g.addColorStop(1, '#9cd6e2');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(x0 + 8, cy.a);
  ctx.lineTo(x0 + F.w - 6, cy.a);
  ctx.quadraticCurveTo(x0 + F.w + 4, cy.a + 60, x0 + F.w, cy.a + 160);
  ctx.lineTo(x0 + F.w, cy.b);
  ctx.lineTo(x0, cy.b);
  ctx.lineTo(x0, cy.a + 160);
  ctx.quadraticCurveTo(x0 - 2, cy.a + 60, x0 + 8, cy.a);
  ctx.fill();
  strands(ctx, x0 + 4, F.w - 8, cy.a, cy.b, time, 15, 1);
}
// falling water: strands of white and blue, each its own speed and length, easing in and out
function strands(ctx, x0, w, y0, y1, time, n, seed, a = 1) {
  const top = Math.max(y0, (VIEWH ? -1e5 : 0));
  for (let k = 0; k < n; k++) {
    const x = x0 + ((k + 0.5) / n) * w + (hash(k, seed) - 0.5) * (w / n);
    const gap = 130 + hash(seed, k) * 120;
    const l = 50 + hash(k, seed + 2) * 70;
    const off = mod(time * (230 + hash(k, seed + 1) * 110) + hash(k, seed + 4) * gap, gap);
    for (let y = top - gap + off; y < y1; y += gap) {
      const a0 = Math.max(y0, y);
      const b0 = Math.min(y1, y + l);
      if (b0 - a0 < 3) continue;
      line(ctx, [[x, a0], [x, b0]], k % 3 ? `rgba(255,255,255,${0.75 * a})` : `rgba(112,196,214,${0.5 * a})`, 1.6 + hash(k, seed + 3) * 2);
    }
  }
}

// ---------- everything still, in its order ----------
function still(ctx, cam, width, height) {
  const see = sees(cam, width);
  inMap(ctx, cam, () => {
    for (const c of CLIFF) if (see(c.x, c.y, c.x1, c.y1)) fillAt(ctx, c.pc, c.x, c.y);
    drawWalls(ctx, WALLS, false, cam, width, height);
    drawWalls(ctx, WALLS, true, cam, width, height);
    for (const p of floors()) floor(ctx, p);
  });
}
const floors = () => [...L.BATHS, ...L.ROCKS, { ...L.SNOW, snow: true }];
function floor(ctx, p) {
  if (p.art !== 'bath') return at(ctx, rockPiece(p.w, p.y % 97, p.art === 'snow'), p.x0, p.y);
  const tiled = L.WALLS.find((w) => w.kind === 'face' && w.name === p.name);
  const y = tiled.y0;
  at(ctx, sillPiece(p.w, p.y % 91), p.x0, y + FACE);
  at(ctx, quoinPiece(FACE, p.y % 89), p.x0 + 5, y);
  if (p.x1 < L.WIDTH) at(ctx, quoinPiece(FACE, p.y % 83), p.x1 - 5, y);
  const n = Math.max(1, Math.round(p.w / 300));
  const deep = y - p.y + 1; // (down to the first row of tiles, so no sky shows under it)
  for (let i = 0; i < n; i++) {
    const a = Math.round((p.w * i) / n);
    const b = Math.round((p.w * (i + 1)) / n);
    at(ctx, kerbPiece(b - a, deep, (p.y % 79) + i, 0), p.x0 + a, p.y);
  }
  return undefined;
}

// ---------- the street: all you walk past and on ----------
export function drawSpringsStreet(ctx, map, cam, width, time, hero = {}) {
  if (!isHere(map)) return false;
  use(map);
  remember(map, time, hero, L.GY);
  const v = state(map);
  v.mobs = (hero.mobs ?? []).filter((m) => m.hp > 0 && !m.def?.fly).map((m) => ({ x: m.x, y: m.y }));
  v.cold = Boolean(hero.springsCold);
  v.open = Boolean(hero.spaOpen);
  v.rose = Boolean(hero.grottoOpen);
  const H = warmUp(map, L, time, v.cold);
  map.skyLights = (map.night ?? 0) > 0.02 ? bright(map, cam, width) : null;
  inMap(ctx, cam, () => {
    const see = sees(cam, width);
    const warm = (kinds) => {
      drawWalls(ctx, WALLS, false, cam, width, VIEWH, kinds);
      // (the light lies on the cold glaze; the colours you wake come up through it, with only a glimmer of their own)
      if (H.hot < 0.95) drawLight(ctx, L, time, cam, width, VIEWH, kinds, v.cold ? 0.4 : 0.8);
      for (const [grow, a] of [[14, 0.4], [0, 1]]) {
        ctx.save();
        if (clipWarm(ctx, map, L, time, cam, width, VIEWH, grow)) {
          ctx.globalAlpha *= a;
          drawWalls(ctx, WALLS, true, cam, width, VIEWH, kinds);
        }
        ctx.restore();
      }
      if (H.hot > 0.05) drawLight(ctx, L, time, cam, width, VIEWH, kinds, 0.3 * H.hot);
    };
    // the piers stand at the back, with Grandma's wall and her bathhouse
    warm(['pier']);
    for (const p of L.PIERS) if (see(p.x - 60, p.top, p.x + 60, p.bottom)) for (const s of [-1, 1]) at(ctx, quoinPiece(p.bottom - p.top - LIP, (p.x + s) % 71), p.x + s * (PIER - 1), p.top + LIP);
    const M = L.MURAL;
    if (see(M.x - M.w / 2 - 20, M.y - M.h - 30, M.x + M.w / 2 + 20, M.y)) {
      warm(['mural']);
      at(ctx, T.muralFramePiece(M.w, M.h), M.x, M.y);
      theEye(ctx, map, time, H);
    }
    theHouse(ctx, map, time, see);
    // each bath's back rim, and the water's top
    for (const b of L.BASINS) if (see(b.x0, b.y - 30, b.x1, b.y + 10)) bathBack(ctx, map, b, time);
    for (const d of L.DOORS) if (see(d.x - 90, d.y - 190, d.x + 90, d.y)) theDoor(ctx, map, d, time);
    theThings(ctx, map, time, see, H);
    for (const l of L.LADDERS) if (see(l.x - 14, l.top, l.x + 14, l.bottom)) at(ctx, T.ladderPiece(l.bottom - l.top), l.x, l.top);
    // the walls under the floors, over the piers' heads
    warm(['face', 'ground']);
    for (const p of floors()) if (see(p.x0 - 20, p.y - 14, p.x1 + 20, p.y + 130)) floor(ctx, p);
    if (see(0, L.GY - 10, L.WIDTH, L.GY + 20)) for (let x = Math.floor(cam.x / 260) * 260; x < Math.min(L.WIDTH, cam.x + width + 20); x += 260) if (x >= 0) at(ctx, kerbPiece(260, L.YARD.y0 - L.GY + 1, x / 260, 1), x, L.GY);
    steps(ctx, map, time, see);
    shimmer(ctx, map, time, H, see);
  });
  return true;
}

// light that shows through the night shade: signs, lamps, doors, windows
function bright(map, cam, width) {
  const out = [];
  const hole = (x, y, r, k = 0.8) => {
    if (x + r > cam.x && x - r < cam.x + width && y + r > cam.y && y - r < cam.y + VIEWH) out.push({ x: x - cam.x, y: y - cam.y, r, hole: k, glow: false });
  };
  const board = (say, x, y) => {
    const { w } = T.signSize(say);
    for (let q = -w / 2 + 14; q <= w / 2 - 10; q += 20) hole(x + q, y, 25, 0.72);
  };
  for (const s of L.SIGNS) board(s.say, s.x, s.y - SIGNH);
  for (const d of L.DOORS) {
    board(d.say, d.x, d.y - DOORSIGN);
    hole(d.x, d.y - 42, 46, 0.6);
  }
  for (const l of L.LAMPS) hole(l.x, l.glow + 2, 26, 0.85);
  const h = L.HOUSE;
  if (h) {
    for (const x of [-110, 112]) hole(h.x + x, h.y - 84, 30, 0.6);
    if (state(map).open) hole(h.x, h.y - 46, 62, 0.75);
    for (const x of [-72, 72]) hole(h.x + x, h.y - 96, 28, 0.7);
  }
  if (L.KIOSK) for (const x of [-40, 0, 40]) hole(L.KIOSK.x + x, L.KIOSK.y - 60, 30, 0.55);
  if (L.SAUNA) hole(L.SAUNA.x, L.SAUNA.y - 34, 46, 0.6);
  for (const t of L.TAPS) hole(t.x, t.floor - 16, 32, 0.6);
  // (his wall gives off its own light while it's hot)
  const hot = state(map).heat?.hot ?? 0;
  if (hot > 0.15) for (let k = 0; k < 4; k++) hole(L.MURAL.x - L.MURAL.w / 2 + 54 + k * 104, L.MURAL.y - 112, 88, 0.62 * hot);
  return out;
}

// his eye on the mural: shut while the tiles are cold, then open, looking at you
function theEye(ctx, map, time, H) {
  const x = L.HEAD.x + EYE.x;
  const y = L.HEAD.y + EYE.y;
  const w = ease(clamp01(H.wake));
  const warm = H.hot > 0.3 || near(map, x, L.MURAL.y, 110, 60);
  const ink = warm ? '#17384e' : '#8fa6ae';
  // (he blinks slowly)
  const b = mod(time, 5.2);
  const lid = w * (b < 0.22 ? Math.abs(b - 0.11) / 0.11 : 1);
  if (lid > 0.06) {
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(x, y, 13, 11 * lid, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#fff6d8';
    ctx.fill();
    ctx.clip();
    const you = map.live.you;
    const dx = you ? Math.max(-1, Math.min(1, (you.x - x) / 160)) : 0;
    const dy = you ? Math.max(-1, Math.min(1, (you.y - 20 - y) / 120)) : 0;
    const ex = toward(map, 'eyex', dx * 5, time, 14);
    const ey = toward(map, 'eyey', dy * 3.4, time, 10);
    dot(ctx, x + ex, y + ey, 8.4, 8.8, '#f0ac48');
    dot(ctx, x + ex, y + ey + 2, 6.4, 5.6, '#ffd66e');
    dot(ctx, x + ex, y + ey, 2.7, 7.2, '#2a3a5c');
    dot(ctx, x + ex - 2.6, y + ey - 3.6, 2.5, 2.3, '#ffffff');
    dot(ctx, x + ex + 2.8, y + ey + 3.6, 1.3, 1.2, 'rgba(255,255,255,0.8)');
    ctx.restore();
    ctx.strokeStyle = '#17384e';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(x, y, 13, 11 * lid, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - 13, y);
    ctx.quadraticCurveTo(x, y + 9, x + 13, y - 1);
    ctx.stroke();
    // asleep: a bubble at his nose, slow as his breath
    const r = 3 + 5 * (0.5 + 0.5 * Math.sin(time * 1.1));
    bubble(ctx, L.HEAD.x + 79 + r * 0.5, L.HEAD.y - 106 - r * 0.4, r, 0.9);
  }
}
// light running up him from tail to head: a faint glint when he's cold, a wide one when the hot water runs
function shimmer(ctx, map, time, H, see) {
  const S = spineOf(L);
  const n = H.hot > 0.1 ? 5 : 3;
  const p = phase(map, 'shimmer', time, H.hot > 0.1 ? 260 : 110);
  for (let i = 0; i < n; i++) {
    const s = mod(p + (i * S.total) / n, S.total);
    // (a sheen across his scales: whole tiles, brightest in the middle, gone at its edges)
    const [x, y] = onSpine(S, s);
    if (s < 40 || !see(x - 50, y - 50, x + 50, y + 50)) continue;
    for (let u = -36; u <= 36; u += 6) for (let v = -36; v <= 36; v += 6) {
      const r = Math.hypot(u, v * 1.15) / 34;
      if (r >= 1) continue;
      const tx = Math.floor((x + u) / 6) * 6;
      const ty = Math.floor((y + v) / 6) * 6;
      const on = Math.hypot(tx + 3 - x, (ty + 3 - y) * 1.15) / 34;
      if (on >= 1) continue;
      ctx.fillStyle = `rgba(255,255,246,${(1 - on) * (1 - on) * (H.hot > 0.1 ? 0.8 : 0.6)})`;
      ctx.fillRect(tx + 0.5, ty + 0.5, 5, 5);
    }
  }
}

// ---------- a bath: what's behind whoever's in it, and what's in front ----------
function bathBack(ctx, map, b, time) {
  const w = b.x1 - b.x0;
  at(ctx, rimPiece(w, b.y % 41), b.x0, b.y);
  const cold = state(map).cold;
  const c = FILL[b.fill];
  const g = ctx.createLinearGradient(0, b.y + BATH.surf - 5, 0, b.y);
  g.addColorStop(0, cold ? '#e8f4f4' : c[0]);
  g.addColorStop(0.5, cold ? '#c6dfe4' : c[1]);
  g.addColorStop(1, cold ? '#a3c8d2' : c[2]);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.roundRect(b.x0 + 1, b.y + BATH.surf - 5, w - 2, 18, 4);
  ctx.fill();
  // light sliding over it
  for (let i = 0; i < w / 44; i++) {
    const u = mod(time * (0.14 + hash(i, b.y) * 0.1) + hash(b.y, i), 1);
    const x = b.x0 + 14 + hash(i, b.y + 2) * (w - 28) + Math.sin(time * 0.6 + i) * 5;
    dot(ctx, x, b.y + BATH.surf - 1.5 + hash(i, 5) * 6, 10 * Math.sin(u * Math.PI), 1, `rgba(255,255,255,${0.85 * Math.sin(u * Math.PI)})`);
  }
}
function bathFront(ctx, map, b, time, H, hot) {
  const w = b.x1 - b.x0;
  const cold = state(map).cold;
  const c = FILL[b.fill];
  const y = b.y;
  // see-through water in front of their legs, its top edge rippling
  ctx.beginPath();
  ctx.moveTo(b.x0 + 2, y + 2);
  for (let x = b.x0 + 2; x <= b.x1 - 2; x += 8) ctx.lineTo(x, y + BATH.surf + 5 + Math.sin(x * 0.07 + time * 1.7) * 0.9 + Math.sin(x * 0.031 - time * 1.1) * 0.8);
  ctx.lineTo(b.x1 - 2, y + 2);
  ctx.closePath();
  ctx.fillStyle = rgba(cold ? '#b9d6de' : c[1], 0.62);
  ctx.fill();
  const l = [];
  for (let x = b.x0 + 4; x <= b.x1 - 4; x += 8) l.push([x, y + BATH.surf + 5 + Math.sin(x * 0.07 + time * 1.7) * 0.9 + Math.sin(x * 0.031 - time * 1.1) * 0.8]);
  line(ctx, l, 'rgba(255,255,255,0.8)', 1.2);
  // rings round whoever wades
  for (const q of walkers(map)) {
    if (Math.abs(q.y - y) > 6 || q.x < b.x0 || q.x > b.x1) continue;
    for (let k = 0; k < 2; k++) ringAt(ctx, q.x, y + BATH.surf + 6, mod(time * 0.9 + k / 2 + q.x * 0.001, 1), 22, 0.9);
  }
  if (b.fill === 'foam') foam(ctx, map, b, time, cold);
  at(ctx, frontRimPiece(w, cold ? 'cold' : 'warm'), b.x0, y);
  // bubbles coming up and popping: more of them when the hot water runs
  if (!cold && b.fill !== 'deep') {
    const n = Math.round((w / 60) * (hot ? 2.2 : 1));
    for (let i = 0; i < n; i++) {
      const u = mod(time * (0.35 + hash(i, b.y) * 0.3) + hash(b.y, i + 4), 1);
      const x = b.x0 + 12 + hash(i, b.y + 9) * (w - 24);
      if (u < 0.8) dot(ctx, x, y + BATH.surf + 6 - (u > 0.4 ? (u - 0.4) * 5 : 0), 1 + u * 2, 1 + u * 1.8, 'rgba(255,255,255,0.75)');
      else ringAt(ctx, x, y + BATH.surf + 4, (u - 0.8) * 5, 7, 0.9);
    }
  }
}
// the bubble bath: heaps of foam that part round you and creep back
function foam(ctx, map, b, time, cold) {
  if (cold) return;
  const all = walkers(map).filter((q) => Math.abs(q.y - b.y) < 30);
  const v = (state(map).foam ??= []);
  for (let i = 0, x = b.x0 + 12; x < b.x1 - 8; x += 15, i++) {
    const d = Math.min(99, ...all.map((q) => Math.abs(q.x - x)));
    const to = d < 26 ? 0.25 : 1;
    v[i] = (v[i] ?? 1) + ((to - (v[i] ?? 1)) * (to < 1 ? 0.2 : 0.02));
    const h = (9 + hash(i, 3) * 13) * v[i];
    const s = Math.sin(time * 0.9 + i * 1.7) * 0.8;
    dot(ctx, x, b.y - 7, 11, 5 + h * 0.4, '#e6dcf6');
    dot(ctx, x + s, b.y - 8 - h * 0.36, 10.5, 4 + h * 0.5, '#ffffff');
    dot(ctx, x - 4 + s, b.y - 8 - h * 0.7, 6.4, 3 + h * 0.2, '#fffaff');
    if (i % 3 === 0) bubble(ctx, x + 5, b.y - 11 - h * 0.8, 3 + hash(i, 6) * 2.6, 0.95);
  }
}

// ---------- doors ----------
const DOORSIGN = 148;
const GLOW = { cave: '196,176,255', peak: '236,246,255', candy: '255,214,150', grotto: '255,170,196' };
function theDoor(ctx, map, d, time) {
  const open = d.kind !== 'grotto' || state(map).rose;
  at(ctx, T.gatePiece(), d.x, d.y);
  at(ctx, T.doorPiece(d.kind, open), d.x, d.y);
  // its light breathes
  const a = (open ? 0.34 : 0.12) * (0.75 + 0.25 * Math.sin(time * 1.3 + d.x));
  const g = ctx.createRadialGradient(d.x, d.y - 34, 2, d.x, d.y - 34, 44);
  g.addColorStop(0, `rgba(${GLOW[d.kind]},${a * 1.6})`);
  g.addColorStop(1, `rgba(${GLOW[d.kind]},0)`);
  ctx.fillStyle = g;
  ctx.fillRect(d.x - 44, d.y - 80, 88, 80);
  tileSign(ctx, map, d.say, d.x, d.y - DOORSIGN, d.kind, time, true);
}
// a sign of wet tiles, with drops running down it and a shine sliding over; `hung`: on two ropes from the wall
function tileSign(ctx, map, say, x, y, ink, time, hung) {
  const { w, h } = T.signSize(say);
  const sw = brush(map, `sign${x}`, x, time) * (hung ? 0.035 : 0);
  ctx.save();
  ctx.translate(x, y - h / 2 - 12);
  ctx.rotate(sw);
  ctx.translate(0, h / 2 + 12);
  if (hung) {
    for (const s of [-1, 1]) {
      line(ctx, [[s * (w / 2 - 12), -h / 2], [s * (w / 2 - 20), -h / 2 - 11]], '#74483a', 2.4);
      line(ctx, [[s * (w / 2 - 12), -h / 2], [s * (w / 2 - 20), -h / 2 - 11]], '#e0b482', 1.1);
    }
  }
  at(ctx, T.tileSignPiece(say, ink), 0, 0);
  ctx.beginPath();
  ctx.rect(-w / 2 + 3, -h / 2 + 3, w - 6, h - 6);
  ctx.save();
  ctx.clip();
  const u = mod(time * 0.22 + x * 0.013, 1.6);
  if (u < 1) line(ctx, [[-w / 2 - 12 + (w + 24) * u - 5, h / 2], [-w / 2 - 12 + (w + 24) * u + 5, -h / 2]], 'rgba(255,255,255,0.42)', 7);
  ctx.restore();
  for (let k = 0; k < 4; k++) {
    const q = mod(time * (0.24 + hash(k, x) * 0.14) + hash(x, k), 1);
    const dx = (hash(k, x + 3) - 0.5) * (w - 16);
    const dy = -h / 2 + 4 + ease(q) * (h + 8);
    dot(ctx, dx, dy, 1.2, 1.9, `rgba(140,214,222,${0.95 * Math.min(1, (1 - q) * 5)})`);
    dot(ctx, dx - 0.3, dy - 0.6, 0.5, 0.6, 'rgba(255,255,255,0.95)');
  }
  ctx.restore();
}

// ---------- Grandma's bathhouse: shut under Marlo's notices until his spa day ----------
function theHouse(ctx, map, time, see) {
  const h = L.HOUSE;
  if (!h || !see(h.x - h.w / 2 - 40, h.y - h.h - 80, h.x + h.w / 2 + 40, h.y)) return;
  const open = state(map).open;
  at(ctx, T.chimneyPiece(), L.CHIMNEY.x, L.CHIMNEY.y);
  at(ctx, T.housePiece(h.w, h.h, open), h.x, h.y);
  for (const [i, x] of [-72, 72].entries()) {
    const s = brush(map, `lan${i}`, h.x + x, time) * 0.2 + Math.sin(time * 1.1 + i * 2) * 0.025;
    at(ctx, T.lanternPiece(), h.x + x, h.y - 112, s);
  }
  if (open) {
    for (let k = 0; k < 4; k++) {
      const x = h.x - 40 + k * 26.6;
      at(ctx, T.norenPiece(k), x, h.y - 95, brush(map, `nor${k}`, x, time, 20) * 0.34 + Math.sin(time * 1.2 + k * 0.8) * 0.035);
    }
  } else {
    // three notices on the doors, the corners lifting when somebody runs by
    [[-27, -78, -0.06], [24, -74, 0.07], [-2, -48, -0.03]].forEach(([x, y, r], k) => at(ctx, T.noticePiece(k), h.x + x, h.y + y, r + brush(map, `not${k}`, h.x + x, time, 30) * 0.16 + Math.sin(time * 0.9 + k * 2) * 0.02));
  }
}

// ---------- the rest, each with what it does ----------
const SIGNH = 62;
function theThings(ctx, map, time, see, H) {
  const v = state(map);
  for (const s of L.SIGNS) if (see(s.x - 60, s.y - 90, s.x + 60, s.y)) {
    at(ctx, T.signPostPiece(T.signSize(s.say).w, SIGNH), s.x, s.y);
    tileSign(ctx, map, s.say, s.x, s.y - SIGNH, 'plain', time, false);
  }
  const S = L.SHOES;
  if (S && see(S.x - 50, S.y - 66, S.x + 50, S.y)) {
    at(ctx, T.shoesPiece(), S.x, S.y);
    const b = brush(map, 'shoes', S.x, time, 60);
    at(ctx, T.slippersPiece(), S.x + 1 + b * 2.4, S.y - 23.4 - Math.abs(b) * 1.6, b * 0.1);
  }
  L.WASH.forEach((w, i) => { if (see(w.x - 40, w.y - 82, w.x + 40, w.y)) mirror(ctx, map, w, i, time); });
  const K = L.KIOSK;
  if (K && see(K.x - 70, K.y - 114, K.x + 70, K.y)) {
    at(ctx, T.kioskPiece(), K.x, K.y);
    for (let k = 0; k < 9; k++) {
      const x = K.x - 44 + k * 11;
      at(ctx, T.bottlePiece((k * 3 + 1) % 4), x, K.y - 9, brush(map, `bot${k}`, x, time, 24) * 0.16);
    }
    for (let k = 0; k < 4; k++) at(ctx, T.bottlePiece(k), K.x - 34 + k * 22, K.y - 51.6);
    // cold mist rolling off the ice
    for (let k = 0; k < 5; k++) {
      const u = mod(time * 0.16 + k / 5, 1);
      dot(ctx, K.x - 50 + hash(k, 2) * 100 + Math.sin(u * 4 + k) * 6, K.y - 6 + u * 7, 10 + u * 8, 2.4, `rgba(240,250,255,${0.7 * Math.sin(u * Math.PI)})`);
    }
  }
  const Q = L.SCALE;
  if (Q && see(Q.x - 20, Q.y - 74, Q.x + 20, Q.y)) {
    at(ctx, T.scalePiece(), Q.x, Q.y);
    const on = near(map, Q.x, Q.y, 22, 20);
    const a = toward(map, 'scale', on ? 2.3 : -2.5, time, 5) + (on ? Math.sin(time * 7) * 0.09 : Math.sin(time * 1.4) * 0.07) + brush(map, 'scale', Q.x, time) * 0.4;
    line(ctx, [[Q.x, Q.y - 56], [Q.x + Math.sin(a) * 8, Q.y - 56 - Math.cos(a) * 8]], '#c94a44', 1.8);
    dot(ctx, Q.x, Q.y - 56, 1.8, 1.8, '#8e3440');
  }
  const A = L.SAUNA;
  if (A && L.HUT && see(A.x - 90, A.y - 100, A.x + 90, A.y)) {
    at(ctx, T.saunaPiece(L.HUT.w, A.y - L.HUT.y), A.x, A.y);
    // (its door breathes open on its own steam, and opens wider for you)
    const o = 0.12 + 0.16 * (0.5 + 0.5 * Math.sin(time * 0.8)) + toward(map, 'sauna', near(map, A.x, A.y, 46, 30) ? 0.5 : 0, time, 1.4);
    const g = v.cold ? 0.3 : 0.75 + 0.25 * Math.sin(time * 2.1);
    for (let k = 0; k < 4; k++) dot(ctx, A.x - 11 + k * 7, A.y - 4 - (k % 2) * 4, 5, 4, `rgba(255,${150 + k * 14},90,${g})`);
    ctx.save();
    ctx.translate(A.x - 20, A.y);
    ctx.scale(1 - o, 1);
    at(ctx, T.saunaDoorPiece(), 0, 0);
    ctx.restore();
  }
  L.ROLLERS.forEach((r, i) => {
    if (!see(r.x - 30, r.y - 126, r.x + 30, r.y)) return;
    const on = walkers(map).some((q) => Math.abs(q.x - r.x) < 46 && Math.abs(q.y - r.y) < 40);
    const spin = toward(map, `rol${i}`, on ? 15 : 1.1, time, on ? 40 : 7);
    const f = phase(map, `rol${i}`, time, spin) * (i ? -1 : 1);
    at(ctx, T.rollerPiece(), r.x, r.y);
    at(ctx, T.bristlePiece(mod(Math.floor(f), T.BRISTLE)), r.x, r.y, Math.sin(time * 1.3 + i) * 0.012);
    v[`spin${i}`] = spin;
  });
  const D = L.DESK;
  if (D && see(D.x - 54, D.y - 98, D.x + 54, D.y)) {
    at(ctx, T.deskPiece(), D.x, D.y);
    const b = brush(map, 'bell', D.x - 24, time, 40);
    at(ctx, T.bellPiece(), D.x - 24, D.y - 34, b * 0.16);
    const ago = time - (v['b:bell']?.t ?? -9);
    if (ago < 1.3) for (let k = 0; k < 2; k++) ringAt(ctx, D.x - 24, D.y - 43, clamp01(ago / 1.1 - k * 0.2), 17, 0.95);
    at(ctx, T.keyPiece(), D.x + 4, D.y - 65, brush(map, 'key', D.x + 4, time) * 0.5 + Math.sin(time * 1.4) * 0.05);
  }
  const B = L.BASKET;
  if (B && see(B.x - 30, B.y - 40, B.x + 30, B.y)) {
    // one corner of towel, which hides when it's looked at
    const peek = toward(map, 'towel', near(map, B.x, B.y, 70, 60) ? 0 : 1, time, 3);
    ctx.fillStyle = '#ffb6ca';
    ctx.beginPath();
    ctx.moveTo(B.x + 4, B.y - 24);
    ctx.quadraticCurveTo(B.x + 8, B.y - 30 - peek * 10 + Math.sin(time * 1.7) * peek, B.x + 14, B.y - 30 - peek * 7);
    ctx.quadraticCurveTo(B.x + 19, B.y - 27, B.x + 21, B.y - 24);
    ctx.closePath();
    ctx.strokeStyle = '#a0486c';
    ctx.lineWidth = 2.4;
    ctx.stroke();
    ctx.fill();
    at(ctx, T.basketPiece(), B.x, B.y);
  }
  const P = L.PARASOL;
  if (P && see(P.x - 70, P.y - 100, P.x + 70, P.y)) {
    const o = toward(map, 'para', near(map, P.x, P.y, 110, 50) ? 3 : 0, time, 4);
    at(ctx, T.parasolPiece(Math.round(o)), P.x, P.y, Math.sin(time * 0.6) * 0.012 + brush(map, 'para', P.x, time) * 0.03);
    for (let k = 0; k < 3; k++) {
      const u = mod(time * 0.45 + k / 3, 1);
      if (u > 0.4) dot(ctx, P.x - 38 + k * 37, P.y - 58 + ((u - 0.4) / 0.6) ** 2 * 56, 1.2, 2, 'rgba(160,226,230,0.95)');
    }
  }
  const G = L.GROUT;
  if (G && see(G.x - 50, G.y - 50, G.x + 50, G.y)) {
    at(ctx, T.groutPiece(), G.x, G.y);
    // the top tile slides off, thinks about it, hops back
    const u = mod(time / 7, 1);
    const off = u < 0.5 ? 0 : u < 0.62 ? ease((u - 0.5) / 0.12) : u < 0.8 ? 1 : u < 0.88 ? 1 - ease((u - 0.8) / 0.08) : 0;
    const hop = u > 0.8 && u < 0.88 ? Math.sin(((u - 0.8) / 0.08) * Math.PI) * 14 : 0;
    at(ctx, T.looseTilePiece(), G.x - 23 - off * 15, G.y - 34 + Math.max(0, off - 0.6) * 12 - hop, -off * 0.5);
  }
  const N = L.SNOWLADY;
  if (N && see(N.x - 46, N.y - 80, N.x + 46, N.y)) {
    at(ctx, T.snowladyPiece(), N.x, N.y);
    const you = map.live.you;
    const a = toward(map, 'snow', you && near(map, N.x, N.y, 130, 40) ? Math.max(-1, Math.min(1, (you.x - N.x) / 60)) : 0, time, 2.2);
    at(ctx, T.snowheadPiece(mod(time, 4.3) < 0.16 ? 1 : 0), N.x + a * 4, N.y - 45, a * 0.16);
    // the towel round her shoulders, its end lifting
    const f = Math.sin(time * 1.7) * 2.4 + Math.sin(time * 2.9) * 1.2;
    const end = [[N.x - 10, N.y - 40], [N.x - 18, N.y - 35 + f * 0.3], [N.x - 27, N.y - 34 + f], [N.x - 36, N.y - 31 + f * 1.5]];
    for (const [c, w] of [['#a0486c', 11], ['#ffb6ca', 8.4]]) {
      line(ctx, [[N.x - 11, N.y - 43], [N.x - 4, N.y - 39.5], [N.x + 5, N.y - 39.5], [N.x + 11, N.y - 43]], c, w);
      line(ctx, end, c, w);
    }
    line(ctx, [[end[3][0] + 5, end[3][1] - 5.4], [end[3][0] + 5, end[3][1] + 4.4]], '#fff4f6', 2);
  }
  const R = L.TRELLIS;
  if (R && see(R.x - 60, R.y - 120, R.x + 60, R.y)) at(ctx, T.trellisPiece(), R.x, R.y, Math.sin(time * 0.7) * 0.006);
  L.LAMPS.forEach((l, i) => {
    if (!see(l.x - 20, l.y - 56, l.x + 20, l.y)) return;
    at(ctx, T.lampPiece(), l.x, l.y);
    const b = brush(map, `lamp${i}`, l.x, time);
    const f = 1 + Math.sin(time * 9 + i * 3) * 0.1 + Math.sin(time * 5.3 + i) * 0.08;
    dot(ctx, l.x + b * 2, l.glow + 3, 2.7, 4.8 * f, '#ff9c4a', b * 0.5);
    dot(ctx, l.x + b * 1.4, l.glow + 4.4, 1.5, 2.8 * f, '#fffbe0', b * 0.4);
  });
  for (const t of L.TAPS) if (see(t.x - 40, t.floor - 40, t.x + 40, t.floor)) theTap(ctx, map, t, time);
}
// a fogged mirror: the fog draws back round where you stand, and you see your warm shape in it
function mirror(ctx, map, w, i, time) {
  at(ctx, T.washPiece(i), w.x, w.y);
  const M = T.MIRROR;
  const c = toward(map, `fog${i}`, near(map, w.x, w.y, 34, 30) ? 1 : 0, time, 1.6);
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(w.x + M.x0, w.y + M.y0, M.x1 - M.x0, M.y1 - M.y0, 3);
  ctx.clip();
  const g = ctx.createLinearGradient(w.x + M.x0, w.y + M.y0, w.x + M.x1, w.y + M.y1);
  g.addColorStop(0, '#d9f2f2');
  g.addColorStop(1, '#8cc6d0');
  ctx.fillStyle = g;
  ctx.fillRect(w.x + M.x0, w.y + M.y0, 32, 38);
  line(ctx, [[w.x - 12, w.y - 44], [w.x - 2, w.y - 68]], 'rgba(255,255,255,0.7)', 3.4);
  line(ctx, [[w.x - 4, w.y - 42], [w.x + 4, w.y - 62]], 'rgba(255,255,255,0.5)', 1.6);
  // the fog, and the smile somebody drew in it
  ctx.globalAlpha *= 0.92 * (1 - c * 0.94);
  ctx.fillStyle = '#f1f8f7';
  ctx.fillRect(w.x + M.x0, w.y + M.y0, 32, 38);
  ctx.strokeStyle = '#a6cdd4';
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  if (i === 0) {
    ctx.arc(w.x, w.y - 55, 7, 0.3, Math.PI - 0.3);
    ctx.moveTo(w.x - 4, w.y - 60);
    ctx.lineTo(w.x - 4, w.y - 59);
    ctx.moveTo(w.x + 4, w.y - 60);
    ctx.lineTo(w.x + 4, w.y - 59);
  } else if (i === 1) {
    ctx.moveTo(w.x, w.y - 47);
    ctx.bezierCurveTo(w.x - 13, w.y - 56, w.x - 7, w.y - 65, w.x, w.y - 58);
    ctx.bezierCurveTo(w.x + 7, w.y - 65, w.x + 13, w.y - 56, w.x, w.y - 47);
  } else {
    ctx.moveTo(w.x - 10, w.y - 48);
    ctx.bezierCurveTo(w.x - 2, w.y - 42, w.x + 12, w.y - 50, w.x, w.y - 54);
    ctx.bezierCurveTo(w.x - 10, w.y - 58, w.x - 4, w.y - 68, w.x + 6, w.y - 63);
  }
  ctx.stroke();
  ctx.restore();
  // a drop running down it, and one off the tap into the bucket
  const u = mod(time * 0.2 + i * 0.37, 1);
  dot(ctx, w.x - 9 + hash(i, 3) * 18, w.y + M.y0 + 4 + ease(u) * 32, 1, 1.8, `rgba(255,255,255,${0.9 * Math.sin(u * Math.PI)})`);
  const q = mod(time * 0.6 + i * 0.3, 1);
  if (q < 0.5) dot(ctx, w.x + 22, w.y - 28 + (q * 2) ** 2 * 9, 1.1, 1.7, 'rgba(120,206,216,0.95)');
  else ringAt(ctx, w.x + 22, w.y - 18, (q - 0.5) * 2, 9, 0.9);
}
// seconds since this tap last threw somebody
const ago = (map, t) => {
  const s = (map.springs ?? []).find((q) => q.art === 'tap' && q.x === t.x && q.y === t.y);
  return s?.firedAt == null ? 99 : Math.max(0, (map.clock ?? 0) - s.firedAt);
};
function theTap(ctx, map, t, time) {
  const a = ago(map, t);
  at(ctx, T.tapPiece(t.say, t.floor - t.y), t.x, t.floor);
  // the handle spins under you and winds down, and dips as you land
  const turn = a < 2 ? 26 * (1 - (1 - a / 2) ** 3) : 26;
  const dip = a < 0.4 ? Math.sin((a / 0.4) * Math.PI) * 4 : 0;
  const idle = near(map, t.x, t.floor, 60, 50) ? Math.sin(time * 5) * 0.6 : 0;
  at(ctx, T.handlePiece(mod(Math.round(turn + idle), 4)), t.x, t.y + dip);
  // it drips; it gushes while it runs
  const sx = t.x + 25;
  const sy = t.y + 23;
  if (a < (state(map).cold ? 4 : 17)) {
    line(ctx, [[sx, sy], [sx + 0.6, t.floor - 1]], 'rgba(120,220,214,0.95)', 5 + Math.sin(time * 13) * 0.7);
    line(ctx, [[sx - 0.8, sy], [sx - 0.4, t.floor - 1]], 'rgba(255,255,255,0.95)', 1.8);
    ringAt(ctx, sx, t.floor - 1, mod(time * 2, 1), 15, 1);
  } else {
    const u = mod(time * 0.7 + t.x, 1);
    if (u < 0.7) dot(ctx, sx, sy + (u / 0.7) ** 2 * (t.floor - sy), 1.5, 2.2, 'rgba(130,220,220,0.95)');
    else ringAt(ctx, sx, t.floor - 1, (u - 0.7) / 0.3, 9, 0.9);
  }
}

// ---------- the small steps: stool, towel poles, soap, pail, sheets, the tub, the bridge ----------
function steps(ctx, map, time, see) {
  const S = L.STOOL;
  if (S && see(S.x0, S.y, S.x1, L.GY)) at(ctx, T.stoolPiece(S.w, L.GY - S.y), (S.x0 + S.x1) / 2, L.GY);
  L.POLES.forEach((p, i) => {
    if (!see(p.x0 - 20, p.y - 60, p.x1 + 20, p.y + 60)) return;
    const mid = (p.x0 + p.x1) / 2;
    for (const s of [-1, 1]) {
      const x = mid + s * (p.w / 2 - 6);
      const up = Math.max(p.y - 300, hangs(x, p.y));
      line(ctx, [[x, up], [x, p.y]], '#8a6a4a', 2.4);
      line(ctx, [[x, up], [x, p.y]], '#e6c690', 1.1);
    }
    for (let x = p.x0 + 14, k = 0; x < p.x1 - 18; k++) {
      const w = 20 + Math.round(hash(i, k) * 2) * 6;
      if (x + w > p.x1 - 8) break;
      at(ctx, T.towelPiece(w, 28 + Math.round(hash(k, i) * 3) * 6, i + k), x + w / 2, p.y + 3, Math.sin(time * 1.1 + x * 0.05) * 0.02 - brush(map, `tow${i}${k}`, x + w / 2, time, 18) * 0.2);
      x += w + 6;
    }
    at(ctx, T.polePiece(p.w), mid, p.y);
  });
  L.SOAPS.forEach((p, i) => {
    if (!see(p.x0 - 20, p.y - 20, p.x1 + 20, p.y + 60)) return;
    const mid = (p.x0 + p.x1) / 2;
    // (soap on a rope, off the Grand Bath's sill)
    const up = Math.min(hangs(mid, p.y), p.y - 66);
    for (const [c, w] of [['#8a6a4a', 3.4], ['#f0d6a0', 1.8]]) {
      line(ctx, [[mid - p.w / 2 - 4, p.y + 20], [mid, p.y - 52], [mid + p.w / 2 + 4, p.y + 20]], c, w);
      line(ctx, [[mid, p.y - 52], [mid, up]], c, w);
    }
    for (const [x, y, r] of [[mid, p.y - 52, 3.4], [mid, up, 4.4]]) {
      dot(ctx, x, y, r, r, '#7a4a2a');
      dot(ctx, x, y, r - 1.3, r - 1.3, '#ffd66e');
    }
    at(ctx, T.soapPiece(p.w, i), mid, p.y);
  });
  if (L.PAIL) {
    const p = L.PAIL;
    const y = p.y + liftOffset(p, map.clock ?? 0);
    const mid = (p.x0 + p.x1) / 2;
    const top = Math.min(p.y, p.y + p.lift.dy, p.y - p.lift.dy) - 40;
    if (see(p.x0 - 20, top, p.x1 + 20, y + 60)) {
      const a = L.LONG ?? L.BATHS.find((b) => b.name === 'long');
      const up = a.y + LIP + FACE + 4;
      line(ctx, [[mid, up], [mid, y - 34]], '#8a6a4a', 2.8);
      line(ctx, [[mid, up], [mid, y - 34]], '#e6c690', 1.4);
      for (const s of [-1, 1]) {
        line(ctx, [[mid, y - 34], [mid + s * (p.w / 2 - 4), y]], '#8a6a4a', 2.4);
        line(ctx, [[mid, y - 34], [mid + s * (p.w / 2 - 4), y]], '#e6c690', 1.1);
      }
      dot(ctx, mid, up, 7, 7, '#7a4a2a');
      dot(ctx, mid, up, 5.2, 5.2, '#ffd66e');
      dot(ctx, mid, up, 1.8, 1.8, '#7a4a2a');
      at(ctx, T.pailPiece(p.w), mid, y);
      const u = mod(time * 0.8, 1);
      dot(ctx, mid + 12, y + 44 + u * u * 60, 1.2, 2.2, `rgba(130,214,222,${1 - u})`);
    }
  }
  theLine(ctx, map, time, see);
  if (L.BRIDGE && see(L.BRIDGE.x0, L.BRIDGE.y - 50, L.BRIDGE.x1, L.BRIDGE.y + 20)) at(ctx, T.bridgePiece(L.BRIDGE.w), L.BRIDGE.x0, L.BRIDGE.y);
}
// the first floor over x above y (what a rope hangs from), or the first one below it
function hangs(x, y, below = false) {
  const all = [...L.BATHS, ...L.ROCKS].filter((b) => x >= b.x0 && x <= b.x1 && (below ? b.y > y : b.y < y - 20)).map((b) => b.y);
  if (below) return Math.min(L.GY, ...all);
  return all.length ? Math.max(...all) + LIP + FACE : y - 300;
}
// the washing line from the tub to the snow, hung with every bath sheet they borrowed
function theLine(ctx, map, time, see) {
  if (!L.TUB || !L.SHEETS.length) return;
  const tub = (L.TUB.x0 + L.TUB.x1) / 2;
  const far = L.SNOW.x0 + 40;
  if (!see(L.TUB.x0 - 20, L.TOP - 70, far, L.TUB.y + 220)) return;
  if (see(L.TUB.x0 - 10, L.TUB.y - 20, L.TUB.x1 + 10, L.ROOF.y)) {
    // two posts hold the best seat up off the roof
    for (const s of [-1, 1]) {
      const x = tub + s * 34;
      line(ctx, [[x + s * 8, L.ROOF.y], [x, L.TUB.y + 34]], '#74483a', 8);
      line(ctx, [[x + s * 8, L.ROOF.y], [x, L.TUB.y + 34]], '#d9a26c', 5);
    }
    line(ctx, [[tub - 39, L.ROOF.y - 70], [tub + 39, L.ROOF.y - 70]], '#74483a', 6);
    line(ctx, [[tub - 39, L.ROOF.y - 70], [tub + 39, L.ROOF.y - 70]], '#d9a26c', 3.4);
    at(ctx, T.tubPiece(L.TUB.w), tub, L.TUB.y);
  }
  // the line: a post at each end, dipping to each sheet
  const pts = [[L.TUB.x1 - 4, L.TUB.y - 30], ...L.SHEETS.flatMap((s) => [[s.x0, s.y], [s.x1, s.y]]), [L.SNOW.x0 + 26, L.SNOW.y - 34]];
  for (const [x, y, b] of [[pts[0][0], pts[0][1] - 6, L.TUB.y + 2], [pts[pts.length - 1][0], pts[pts.length - 1][1] - 6, L.SNOW.y + 2]]) {
    line(ctx, [[x, y], [x, b]], '#74483a', 5.4);
    line(ctx, [[x, y], [x, b]], '#d9a26c', 3.2);
  }
  L.SHEETS.forEach((s, i) => { if (see(s.x0 - 10, s.y - 10, s.x1 + 10, s.y + 100)) theSheet(ctx, map, s, i, time); });
  line(ctx, pts, '#7a5a5a', 2.6);
  line(ctx, pts, '#f0dcc0', 1.2);
  for (const s of L.SHEETS) for (const x of [s.x0 + 8, s.x0 + s.w / 2, s.x1 - 8]) if (see(x - 5, s.y - 10, x + 5, s.y + 10)) at(ctx, T.pegPiece(), x, s.y);
}
const CLOTH = [['#ffffff', '#f6dfe6', '#ffb0c4'], ['#f4fffb', '#cfeae4', '#84cfc2'], ['#fffdf2', '#f4e6c2', '#f4c46c'], ['#fbfaff', '#dcdcf4', '#9aa8e8'], ['#ffffff', '#f2dcea', '#e08ab0']];
function theSheet(ctx, map, s, i, time) {
  const [a, b, c] = CLOTH[i % CLOTH.length];
  const h = 74;
  const you = walkers(map).find((q) => Math.abs(q.y - s.y) < 6 && q.x > s.x0 - 6 && q.x < s.x1 + 6);
  const sag = toward(map, `sag${i}`, you ? 1 : 0, time, 4);
  const k = brush(map, `sheet${i}`, (s.x0 + s.x1) / 2, time, 90);
  const N = 14;
  const low = [];
  for (let j = 0; j <= N; j++) {
    const u = j / N;
    const x = s.x0 + s.w * u;
    const under = you ? Math.exp(-(((x - you.x) / 26) ** 2)) * 7 * sag : 0;
    low.push([x + Math.sin(time * 0.9 + u * 3 + i) * 3 + k * 7, s.y + h + Math.sin(u * 9 + time * 1.4 + i * 2) * 2.6 + under]);
  }
  ctx.beginPath();
  ctx.moveTo(s.x0, s.y - 1);
  ctx.lineTo(s.x1, s.y - 1);
  for (let j = N; j >= 0; j--) ctx.lineTo(...low[j]);
  ctx.closePath();
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#8c86a8';
  ctx.lineWidth = 2.8;
  ctx.stroke();
  const g = ctx.createLinearGradient(0, s.y, 0, s.y + h);
  g.addColorStop(0, a);
  g.addColorStop(1, b);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.save();
  ctx.clip();
  // its folds, and the bathhouse's stripe
  for (let j = 0; j < 7; j++) {
    const u = (j + 0.5) / 7;
    const x = s.x0 + s.w * u;
    const q = low[Math.round(u * N)][0] - x;
    line(ctx, [[x, s.y], [x + q * 0.4 + Math.sin(time + j) * 1.4, s.y + h * 0.5], [x + q, s.y + h + 6]], rgba(b, 0.95), 5);
    line(ctx, [[x + 6, s.y], [x + 6 + q, s.y + h + 6]], 'rgba(255,255,255,0.75)', 2.4);
  }
  ctx.beginPath();
  low.forEach(([x, y], j) => (j ? ctx.lineTo(x, y - 14) : ctx.moveTo(x, y - 14)));
  ctx.strokeStyle = c;
  ctx.lineWidth = 7;
  ctx.stroke();
  ctx.restore();
}

// ---------- over it all, still behind the walkers ----------
export function drawSpringsLife(ctx, map, cam, width, height, time) {
  if (!isHere(map)) return;
  use(map);
  VIEWH = height;
  const v = state(map);
  const H = v.heat ?? { hot: 0, taps: [], run: 99 };
  const cold = v.cold;
  const thin = cold ? 0.3 : 1;
  inMap(ctx, cam, () => {
    const see = sees(cam, width);
    // hot water spilling from bath to bath, wider while a tap runs
    for (const s of L.SPILLS) if (see(s.x - 30, s.y0 - 14, s.x + 30, s.y1)) spill(ctx, map, s, time, H, cold, 1);
    // steam off every bath
    for (const b of L.BASINS) {
      if (!see(b.x0, b.y - 90, b.x1, b.y)) continue;
      const n = Math.ceil((b.x1 - b.x0) / 70);
      for (let i = 0; i < n; i++) {
        const x = b.x0 + ((i + 0.5) / n) * (b.x1 - b.x0);
        if (x < cam.x - 40 || x > cam.x + width + 40) continue;
        faded(ctx, thin * (0.5 + H.hot * 0.3), () => steam(ctx, x, b.y - 12, time, { n: 4, rise: 62 + H.hot * 34, speed: 0.22, r0: 4, r1: 13 + H.hot * 5, a: 0.62, sway: 7, seed: hash(i, b.y) }));
      }
    }
    // and off the walls themselves while the hot water's in them
    if (H.hot > 0.12 && !cold) for (const b of L.BATHS) {
      if (!see(b.x0, b.y - 40, b.x1, b.y + 60)) continue;
      for (let x = b.x0 + 34, i = 0; x < b.x1 - 20; x += 92, i++) if (x > cam.x - 30 && x < cam.x + width + 30) faded(ctx, H.hot * 0.5, () => steam(ctx, x, b.y - 1, time, { n: 3, rise: 30, speed: 0.4, r0: 2, r1: 7, a: 0.6, sway: 4, seed: hash(i, b.y + 1) }));
    }
    jets(ctx, map, time, see);
    theSmoke(ctx, map, time, see, H, cold);
    theLift(ctx, map, time, see, cold);
    fallsFoot(ctx, time, see);
    doorLife(ctx, map, time, see, v);
    // foam flung off the brushes
    L.ROLLERS.forEach((r, i) => {
      const s = (v[`spin${i}`] ?? 1) / 15;
      if (!see(r.x - 60, r.y - 130, r.x + 60, r.y)) return;
      for (let k = 0; k < 10; k++) {
        const u = mod(time * 1.4 + k / 10, 1);
        const d = k % 2 ? 1 : -1;
        faded(ctx, clamp01(s * 1.4 - 0.2) * (1 - u), () => dot(ctx, r.x + d * (20 + u * 34), r.y - 20 - hash(k, i) * 76 + u * u * 30, 4 - u * 1.6, 3.6 - u * 1.4, '#ffffff'));
      }
      for (let k = 0; k < 2; k++) {
        const u = mod(time * 0.2 + k / 2 + i * 0.3, 1);
        bubble(ctx, r.x + Math.sin(u * 7 + k) * 12 + 18, r.y - 60 - u * 70, 3 + k * 1.4, Math.sin(u * Math.PI));
      }
    });
    snowfall(ctx, cam, width, height, time);
    const A = L.SAUNA;
    if (A && see(A.x - 60, A.y - 140, A.x + 60, A.y)) {
      const b = 0.5 + 0.5 * Math.sin(time * 0.8);
      faded(ctx, thin * (0.4 + b * 0.4), () => steam(ctx, A.x + 22, A.y - 44, time, { n: 4, rise: 50, speed: 0.4, r0: 3, r1: 9, sway: 5, lean: 12 }));
    }
    const R = L.TRELLIS;
    if (R && see(R.x - 60, R.y - 120, R.x + 60, R.y)) petals(ctx, R.x, R.y - 92, 44, R.y, time, 6, 3);
    const K = L.DUCK;
    if (K && see(K.x - 70, K.y - 40, K.x + 70, K.y)) {
      // it bobs about, and paddles off when you come close
      const you = map.live.you;
      const shy = you && Math.abs(you.y - K.y) < 20 && Math.abs(you.x - K.x) < 70 ? Math.sign(K.x - you.x || 1) * 30 : 0;
      const x = K.x + toward(map, 'duck', shy, time, 34) + Math.sin(time * 0.35) * 14;
      at(ctx, T.duckPiece(), x, K.y - 13 + Math.sin(time * 1.6) * 1.2, Math.sin(time * 1.6 + 0.6) * 0.07, Math.cos(time * 0.35) + shy * 0.1 > 0 ? 1 : -1);
      ringAt(ctx, x, K.y - 11, mod(time * 0.5, 1), 22, 0.9);
    }
    // the cold story: the springs' warmth being drawn off along the yard to the grotto, rose-pink
    if (cold && see(L.DOORS[0].x, L.GY - 40, L.FALLS.x, L.GY + 10)) {
      const x0 = Math.max(250, Math.floor(cam.x / 12) * 12 - 12);
      const x1 = Math.min(L.FALLS.x - 4, cam.x + width + 24);
      const up = (x, q) => L.GY - 15 - q * 7 - Math.sin(x * 0.021 - time * 1.5 + q * 2.2) * (5 + q) - Math.sin(x * 0.047 - time * 2.1 + q) * 2;
      for (const [q, c, w] of [[0, 'rgba(255,170,198,0.4)', 8], [1, 'rgba(255,186,208,0.45)', 5], [0, 'rgba(255,120,164,0.75)', 3], [1, 'rgba(255,236,242,0.85)', 1.6]]) {
        const pts = [];
        for (let x = x0; x <= x1; x += 12) pts.push([x, up(x, q)]);
        if (pts.length > 1) line(ctx, pts, c, w);
      }
      for (let k = 0; k < 40; k++) {
        const x = 260 + mod(time * 0.09 + k / 40, 1) * (L.FALLS.x - 270);
        if (x > x0 && x < x1) dot(ctx, x, up(x, k % 2) - Math.sin(time * 3 + k) * 5, 1.6 + (k % 3) * 0.6, 1.6 + (k % 3) * 0.6, 'rgba(255,214,228,0.95)');
      }
    }
  });
}
// a spill: a smooth tongue of water, its strands, and the splash it lands in (or makes on whoever runs through)
function spill(ctx, map, s, time, H, cold, a) {
  const w = s.w * (cold ? 0.3 : 1 + 0.5 * H.hot);
  const by = walkers(map).find((q) => Math.abs(q.x - s.x) < w / 2 + 8 && q.y > s.y0 + 20 && q.y <= s.y1 + 2);
  const end = by ? Math.min(s.y1, by.y - 36) : s.y1;
  const y0 = s.y0 - 2;
  const run = (b0, b1) => {
    const g = ctx.createLinearGradient(0, b0, 0, b1);
    g.addColorStop(0, `rgba(190,246,236,${0.95 * a})`);
    g.addColorStop(0.5, `rgba(132,226,216,${0.8 * a})`);
    g.addColorStop(1, `rgba(196,246,240,${0.72 * a})`);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(s.x - w / 2 - (b0 === y0 ? 4 : 0), b0);
    ctx.quadraticCurveTo(s.x - w / 2 + 1, b0 + 16, s.x - w / 2, b0 + 34);
    for (let y = b0 + 34; y <= b1; y += 22) ctx.lineTo(s.x - w / 2 + Math.sin(y * 0.06 - time * 6) * 1.1, Math.min(b1, y));
    ctx.lineTo(s.x - w / 2, b1);
    ctx.lineTo(s.x + w / 2, b1);
    for (let y = b1; y >= b0 + 34; y -= 22) ctx.lineTo(s.x + w / 2 + Math.sin(y * 0.06 - time * 6 + 2) * 1.1, y);
    ctx.quadraticCurveTo(s.x + w / 2 - 1, b0 + 16, s.x + w / 2 + (b0 === y0 ? 4 : 0), b0);
    ctx.fill();
    strands(ctx, s.x - w / 2 + 2, w - 4, b0 + 2, b1, time, Math.max(2, Math.round(w / 5)), s.x % 13, a);
  };
  run(y0, end);
  // where it lands
  const ly = end - (by ? 0 : 1);
  for (let k = 0; k < 7; k++) {
    const u = mod(time * 1.7 + k / 7, 1);
    const d = (k % 2 ? 1 : -1) * (w * 0.3 + u * (by ? 20 : 15));
    dot(ctx, s.x + d, ly - Math.sin(u * Math.PI) * (7 + hash(k, 1) * 7) + (by ? u * 12 : 0), 2.4 - u, 2.4 - u, `rgba(255,255,255,${(1 - u) * a})`);
  }
  for (let k = 0; k < 2; k++) ringAt(ctx, s.x, s.y1 - 2, mod(time * 1.1 + k / 2, 1), w * 1.2 + 6, 0.9 * a);
  if (!cold) for (let k = 0; k < 3; k++) dot(ctx, s.x + (k - 1) * w * 0.42, ly - 1 + Math.sin(time * 5 + k) * 0.8, w * 0.28, 3.4, `rgba(255,255,255,${0.85 * a})`);
}
// the hot water that throws you: a column under your feet that breaks into drops and steam
function jets(ctx, map, time, see) {
  for (const t of L.TAPS) {
    const a = ago(map, t);
    if (a > 1.5 || !see(t.x - 60, t.y - t.up - 40, t.x + 60, t.floor)) continue;
    const h = t.up * 0.8 * Math.sin(Math.min(1, a / 0.9) * Math.PI * 0.62) * (a > 0.9 ? Math.max(0, 1 - (a - 0.9) / 0.5) : 1);
    const w = 15 * (1 - a / 1.6);
    if (h > 6) {
      const g = ctx.createLinearGradient(0, t.y - h, 0, t.y);
      g.addColorStop(0, 'rgba(255,255,255,0.95)');
      g.addColorStop(0.4, 'rgba(160,236,226,0.85)');
      g.addColorStop(1, 'rgba(110,214,208,0.9)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(t.x - w, t.y);
      ctx.bezierCurveTo(t.x - w * 0.7, t.y - h * 0.4, t.x - w * 0.8, t.y - h * 0.8, t.x - w * 1.1, t.y - h + 8);
      ctx.quadraticCurveTo(t.x, t.y - h - 12, t.x + w * 1.1, t.y - h + 8);
      ctx.bezierCurveTo(t.x + w * 0.8, t.y - h * 0.8, t.x + w * 0.7, t.y - h * 0.4, t.x + w, t.y);
      ctx.fill();
      strands(ctx, t.x - w * 0.6, w * 1.2, t.y - h + 10, t.y, -time * 1.6 + 900, 3, 5);
    }
    for (let k = 0; k < 14; k++) {
      const u = clamp01((a - hash(k, 3) * 0.3) / 1.1);
      if (u <= 0 || u >= 1) continue;
      const d = (hash(k, 1) - 0.5) * 2;
      dot(ctx, t.x + d * 46 * u, t.y - h * (0.5 + hash(k, 2) * 0.5) - Math.sin(u * Math.PI) * 22 + u * u * 40, 3 * (1 - u) + 0.8, 3.4 * (1 - u) + 0.8, `rgba(255,255,255,${1 - u})`);
    }
    for (let k = 0; k < 6; k++) {
      const u = clamp01(a / 1.5);
      dot(ctx, t.x + (k - 2.5) * 13 * (0.6 + u), t.floor - 6 - u * 20 - (k % 2) * 6, 11 * Math.sin(u * Math.PI) + 2, 8 * Math.sin(u * Math.PI) + 1, `rgba(255,255,255,${0.6 * (1 - u)})`);
    }
  }
}
// a little snow off the top comes down the bare cliff and melts in the steam before it gets to the terraces
function snowfall(ctx, cam, width, height, time) {
  const S = L.SNOW;
  const x0 = L.BRIDGE.x0;
  const y0 = S.y - 250;
  const y1 = L.BRIDGE.y + 60;
  if (cam.x + width < x0 || cam.y > y1) return;
  const w = L.WIDTH - x0;
  for (let k = 0; k < 110; k++) {
    const u = mod(time * (0.034 + hash(k, 2) * 0.018) + hash(k, 1), 1);
    const x = x0 + mod(hash(k, 3) * w - u * 90, w) + Math.sin(time * (0.7 + hash(k, 4)) + k) * 9;
    const y = y0 + u * (y1 - y0);
    if (x < cam.x - 6 || x > cam.x + width + 6 || y < cam.y - 6 || y > cam.y + height + 6) continue;
    const r = 1.3 + hash(k, 5) * 1.5;
    dot(ctx, x, y, r, r, `rgba(255,255,255,${0.95 * Math.min(1, u * 8, (1 - u) * 4, (x - x0) / 60)})`);
  }
}
// the bathhouse chimney's smoke rings: one for each breath, great ones while the hot water runs
function theSmoke(ctx, map, time, see, H, cold) {
  const c = L.CHIMNEY;
  if (!c || !see(c.x - 70, c.y - 240, c.x + 70, c.y)) return;
  const p = phase(map, 'smoke', time, 0.2 + H.hot * 0.2);
  for (let k = 0; k < 7; k++) {
    const u = mod(p + k / 7, 1);
    const r = (6 + u * 18) * (1 + H.hot * 0.7) * (cold ? 0.5 : 1);
    ctx.strokeStyle = `rgba(255,255,255,${0.85 * Math.sin(Math.min(1, u * 1.1) * Math.PI)})`;
    ctx.lineWidth = (5 - u * 3) * (1 + H.hot * 0.4);
    ctx.beginPath();
    ctx.ellipse(c.x + Math.sin(u * 4 + k) * 7, c.y - 76 - u * 170, r, r * 0.34, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
}
// the soap bubbles you ride up: they swell as they rise; a ring of them carries you
function theLift(ctx, map, time, see, cold) {
  const U = L.LIFT;
  if (!U || !see(U.x - 60, U.top - 30, U.x + 60, U.bottom)) return;
  const h = U.bottom - U.top;
  // the leaky pipe they come out of
  for (const [c, w] of [['#7a4a2a', 20], ['#f0ac48', 16.6], ['#ffe9a8', 5]]) line(ctx, [[U.x - (w === 5 ? 4 : 0), U.bottom - 2], [U.x - (w === 5 ? 4 : 0), U.bottom - 15]], c, w);
  line(ctx, [[U.x - 12, U.bottom - 18], [U.x + 12, U.bottom - 18]], '#7a4a2a', 9);
  line(ctx, [[U.x - 12, U.bottom - 18], [U.x + 12, U.bottom - 18]], '#ffd66e', 5.8);
  const g = ctx.createLinearGradient(U.x - 30, 0, U.x + 30, 0);
  g.addColorStop(0, 'rgba(255,255,255,0)');
  g.addColorStop(0.5, 'rgba(255,255,255,0.22)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(U.x - 30, U.top, 60, h - 18);
  const n = cold ? 14 : 30;
  for (let k = 0; k < n; k++) {
    const u = mod(time * 0.14 + k / n, 1);
    const r = (4 + hash(k, 3) * 9) * (0.45 + 0.55 * Math.min(1, u * 5));
    const y = U.bottom - 24 - u * (h - 20);
    if (!see(U.x - 30, y - 14, U.x + 30, y + 14)) continue;
    bubble(ctx, U.x + Math.sin(u * 14 + k * 2.4) * (6 + hash(k, 5) * 14), y, r, Math.min(1, (1 - u) * 14, u * 14));
    if (u > 0.965) ringAt(ctx, U.x + Math.sin(u * 14 + k * 2.4) * 10, y, (u - 0.965) / 0.035, 18, 0.9);
  }
  const you = map.live.you;
  if (you && Math.abs(you.x - U.x) < U.w / 2 + 4 && you.y < U.bottom - 8 && you.y > U.top - 30) for (let k = 0; k < 7; k++) {
    const a = (k / 7) * Math.PI * 2 + time * 0.8;
    bubble(ctx, you.x + Math.cos(a) * 22, you.y + 5 + Math.sin(a) * 5, 8 + (k % 3) * 2, 0.95);
  }
}
// mist where the falls land
function fallsFoot(ctx, time, see) {
  const F = L.FALLS;
  if (!see(F.x - 130, L.GY - 220, F.x + 130, L.GY)) return;
  for (let k = 0; k < 9; k++) {
    const u = mod(time * 0.3 + k / 9, 1);
    const d = (k % 2 ? 1 : -1) * (76 + u * 40);
    dot(ctx, F.x + d, L.GY - 9 - Math.sin(u * 3) * 9 - hash(k, 2) * 8, 9 + u * 15, 6 + u * 7, `rgba(255,255,255,${0.6 * Math.sin(u * Math.PI)})`);
  }
}
function petals(ctx, x, y, w, floor, time, n, seed) {
  for (let k = 0; k < n; k++) {
    const u = mod(time * (0.1 + hash(k, seed) * 0.05) + hash(seed, k), 1);
    const px = x + (hash(k, seed + 2) - 0.5) * 2 * w + Math.sin(u * 9 + k) * 6;
    dot(ctx, px, y + u * (floor - y - 1), 2.9, 1.7, `rgba(255,${140 + (k % 3) * 26},180,${Math.min(1, (1 - u) * 6, u * 8)})`, Math.sin(u * 11 + k));
  }
}
function doorLife(ctx, map, time, see, v) {
  for (const d of L.DOORS) {
    if (!see(d.x - 80, d.y - 170, d.x + 80, d.y)) continue;
    if (d.kind === 'cave') {
      // the springs' steam drawn into its mouth in long curls
      for (let k = 0; k < 5; k++) {
        const u = mod(time * 0.16 + k / 5, 1);
        const x = d.x + 100 * (1 - u) ** 1.4 + 2;
        const y = d.y - 22 - hash(k, 1) * 30 - Math.sin(u * 5 + k) * 7;
        const s = 0.26 * (1 - u * 0.7);
        ctx.save();
        ctx.globalAlpha *= 0.9 * Math.sin(u * Math.PI);
        ctx.translate(x, y);
        ctx.scale(s * 1.3, s);
        drawPiece(ctx, puffPiece(k % 3), 'fill');
        ctx.restore();
      }
      for (let k = 0; k < 6; k++) star(ctx, d.x + [-58, -46, 60, 56, -40, 40][k], d.y - [18, 34, 14, 28, 100, 106][k], 4.4 * Math.max(0, Math.sin(time * 1.5 + k * 1.9)), 0.95);
    } else if (d.kind === 'peak') {
      for (let k = 0; k < 12; k++) {
        const u = mod(time * 0.14 + k / 12, 1);
        dot(ctx, d.x - u * 130 + Math.sin(u * 7 + k) * 5, d.y - 66 + hash(k, 1) * 40 + u * 34, 2 - u * 0.7, 2 - u * 0.7, `rgba(255,255,255,${Math.min(1, (1 - u) * 3, u * 6)})`);
      }
      const u = mod(time * 0.5, 1);
      dot(ctx, d.x - 6, d.y - 60 + u * u * 58, 1.2, 2, `rgba(200,230,255,${1 - u * 0.3})`);
    } else if (d.kind === 'candy') {
      for (let k = 0; k < 7; k++) {
        const u = mod(time * 0.17 + k / 7, 1);
        dot(ctx, d.x + (hash(k, 2) - 0.5) * 48 + Math.sin(u * 5 + k) * 4, d.y - 10 - u * 92, 2.3 * (1 - u) + 0.6, 2.3 * (1 - u) + 0.6, `rgba(255,150,190,${Math.sin(u * Math.PI)})`);
      }
      for (let k = 0; k < 6; k++) {
        const a = Math.PI * ((k + 0.7) / 6.4);
        star(ctx, d.x - Math.cos(a) * 43, d.y - 42 - Math.sin(a) * 50, 4.6 * Math.max(0, Math.sin(time * 1.7 + k * 2.2)), 0.95);
      }
    } else {
      if (v.rose) for (let k = 0; k < 5; k++) {
        const u = mod(time * 0.2 + k / 5, 1);
        dot(ctx, d.x + (hash(k, 2) - 0.5) * 40, d.y - 8 - u * 60, 2.2 * (1 - u) + 0.5, 2.2 * (1 - u) + 0.5, `rgba(255,220,232,${Math.sin(u * Math.PI)})`);
      }
      petals(ctx, d.x, d.y - 84, 50, d.y, time, 5, 8);
    }
  }
}

// ---------- in front of the walkers ----------
export function drawSpringsFront(ctx, map, cam, width, height, time) {
  if (!isHere(map)) return;
  use(map);
  VIEWH = height;
  const v = state(map);
  const H = v.heat ?? { hot: 0, taps: [], run: 99, bath: -99, trail: [] };
  const night = map.night ?? 0;
  inMap(ctx, cam, () => {
    const see = sees(cam, width);
    const dim = 1 - 0.34 * night;
    for (const b of L.BASINS) if (see(b.x0 - 10, b.y - 30, b.x1 + 10, b.y + 14)) {
      bathFront(ctx, map, b, time, H, H.hot > 0.2);
      // (the night lies on the water in front too)
      if (night > 0.05) {
        ctx.fillStyle = `rgba(40,44,92,${0.36 * night})`;
        ctx.fillRect(b.x0 - 6, b.y + BATH.surf + 5, b.x1 - b.x0 + 12, -BATH.surf + 3);
      }
    }
    if (see(L.OWN.b0, L.OWN.y, L.OWN.b1, L.OWN.y + LIP + FACE)) deepBath(ctx, map, time);
    for (const s of L.SPILLS) if (see(s.x - 30, s.y0 - 14, s.x + 30, s.y1) && walkers(map).some((q) => Math.abs(q.x - s.x) < 60 && q.y > s.y0 && q.y <= s.y1 + 4)) faded(ctx, 0.5 * dim, () => spill(ctx, map, s, time, H, v.cold, 0.6));
    // the falls part round the arch: two curtains and the spray between them
    const F = L.FALLS;
    if (see(F.x - 110, L.GY - PART - 40, F.x + 110, L.GY)) faded(ctx, dim, () => {
      for (const s of [-1, 1]) {
        const x = F.x + s * 88;
        ctx.fillStyle = 'rgba(206,242,242,0.6)';
        ctx.beginPath();
        ctx.moveTo(F.x, L.GY - PART - 14);
        ctx.quadraticCurveTo(F.x + s * 74, L.GY - PART - 8, x - s * 7, L.GY - PART + 60);
        ctx.lineTo(x - s * 7, L.GY - 2);
        ctx.lineTo(x + s * 11, L.GY - 2);
        ctx.lineTo(x + s * 10, L.GY - PART + 30);
        ctx.quadraticCurveTo(F.x + s * 80, L.GY - PART - 28, F.x + s * 34, L.GY - PART - 36);
        ctx.lineTo(F.x, L.GY - PART - 36);
        ctx.fill();
        strands(ctx, x - 7, 16, L.GY - PART + 34, L.GY - 2, time, 3, 7 + s, 0.9);
        for (let k = 0; k < 5; k++) {
          const u = mod(time * 1.2 + k / 5, 1);
          dot(ctx, F.x + s * u * 86, L.GY - PART - 22 + (u * 1.06) ** 3 * 58, 5 - u, 3.4, `rgba(255,255,255,${0.75 * Math.sin(u * Math.PI)})`);
        }
      }
    });
    // steam off you, fresh from a bath
    const you = map.live.you;
    const s = you ? steaming(H, time) : 0;
    if (s > 0.05) faded(ctx, s * 0.6, () => steam(ctx, you.x, you.y - 30, time, { n: 4, rise: 26, speed: 0.6, r0: 1.5, r1: 4.6, sway: 4 }));
    // at night the warm tiles give off their own light
    if (night > 0.1) {
      ctx.save();
      if (clipWarm(ctx, map, L, time, cam, width, height)) {
        ctx.globalAlpha *= 0.55 * night;
        drawWalls(ctx, WALLS, true, cam, width, height, ['face', 'ground']);
      }
      ctx.restore();
    }
  });
}
// Grandma's own bath, deep: the wall is cut away so you see down into it, and who lives there
function deepBath(ctx, map, time) {
  const b = L.OWN;
  const x0 = b.b0 + 4;
  const w = b.b1 - b.b0 - 8;
  const y0 = b.y - 1;
  const h = LIP + FACE - 5;
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x0, y0, w, h, [0, 0, 16, 16]);
  ctx.strokeStyle = '#8a635c';
  ctx.lineWidth = 7;
  ctx.stroke();
  ctx.strokeStyle = '#f3dfca';
  ctx.lineWidth = 4.4;
  ctx.stroke();
  const g = ctx.createLinearGradient(0, y0, 0, y0 + h);
  g.addColorStop(0, '#9fe6dc');
  g.addColorStop(0.4, '#5cc0bf');
  g.addColorStop(1, '#3a8ea4');
  ctx.fillStyle = g;
  ctx.fill();
  ctx.clip();
  // light reaching down in slow bars
  for (let k = 0; k < 4; k++) {
    const x = x0 + ((k + 0.5) / 4) * w + Math.sin(time * 0.4 + k) * 8;
    ctx.fillStyle = `rgba(255,255,255,${0.12 + 0.06 * Math.sin(time * 0.7 + k * 2)})`;
    ctx.beginPath();
    ctx.moveTo(x - 6, y0);
    ctx.lineTo(x + 6, y0);
    ctx.lineTo(x - 10, y0 + h);
    ctx.lineTo(x - 28, y0 + h);
    ctx.fill();
  }
  // two round gold fish, who have lived here longer than anybody
  for (let k = 0; k < 2; k++) {
    const a = time * (0.28 + k * 0.07) + k * 3;
    const x = x0 + w / 2 + Math.cos(a) * (w * 0.32);
    const y = y0 + 30 + k * 15 + Math.sin(a * 2.1) * 4;
    const d = Math.sin(a) > 0 ? -1 : 1;
    const t = Math.sin(time * 6 + k) * 2;
    ctx.fillStyle = k ? '#ffb0a0' : '#ffd27a';
    ctx.beginPath();
    ctx.moveTo(x - d * 6, y);
    ctx.quadraticCurveTo(x - d * 12, y - 6 + t, x - d * 14, y - 4 + t);
    ctx.quadraticCurveTo(x - d * 12, y, x - d * 14, y + 5 + t);
    ctx.quadraticCurveTo(x - d * 11, y + 5, x - d * 6, y);
    ctx.fill();
    dot(ctx, x, y, 8.4, 5.6, k ? '#ff9a88' : '#ffc45e');
    dot(ctx, x + d, y - 1.8, 5.6, 2.6, 'rgba(255,255,255,0.5)');
    dot(ctx, x + d * 5, y - 0.8, 1.1, 1.3, '#4a3444');
  }
  for (let k = 0; k < 7; k++) {
    const u = mod(time * 0.24 + k / 7, 1);
    dot(ctx, x0 + 14 + hash(k, 2) * (w - 28) + Math.sin(u * 8 + k) * 2, y0 + h - u * h, 1 + u * 1.4, 1 + u * 1.4, 'rgba(255,255,255,0.65)');
  }
  // the warm stones on the bottom
  for (let k = 0; k < 8; k++) dot(ctx, x0 + 8 + k * (w / 7.4), y0 + h - 1, 12, 6 + hash(k, 4) * 4, k % 2 ? '#5f9aa4' : '#7ab4b6');
  ctx.restore();
  // its edge, over the cut
  at(ctx, frontRimPiece(b.b1 - b.b0, state(map).cold ? 'cold' : 'warm'), b.b0, b.y);
}
