// Tanuki Tea Terraces (remade from scratch 2026-12-16, docs/remakes/tanuki-tea-terraces.md; data/maps/tea.js, `painted:
// 'onepot'`). One pot, everybody drinks: a mountain laid out as one tea set. The old teapot asleep on the summit dribbles
// down the height of the hill into a glass at the bottom, and the glass fills and empties with the lemon riding on it.
// Jump in off the plank at the top and three clay animals give you marks.
//   drawPotBack     the painted sky (back.js; scenery.js)
//   drawPotGround   the two hills, the ledges, the steps, the path, the strings
//   drawPotStreet   the things on the floors, the falls, the glass, the cup that goes across (town.js drawStreet)
//   drawPotLife     steam in the hollow, loose leaves
//   drawPotFront    the near side of a cup you're riding in, the tea over you when you've jumped in it; the night's lights
// The still parts are painted once (bossart/kit.js pieces: hill, pots, things). Every position is read from the map
// (layout.js), so whatever the studio moves, this draws there.
import { paintAhead } from '../bossart/kit.js';
import { driftOffset, liftOffset } from '../../world/physics.js';
import { phase } from '../phase.js';
import { vis, live, remember, blank, toward, near, windy, brush, line, dot, star, ringAt } from '../livekit.js';
import { layoutOf, thingsOf, GLASS, POOLED } from './layout.js';
import { drawFar, farPieces, MOON, moonAt } from './back.js';
import { TAU, lerp, clamp, rgba, mixHex, hash, at, stand, glow, mod, ease, TEA, MILK, PEA, PINK, MATCHA, LEAF } from './paint.js';
import * as H from './hill.js';
import * as V from './pots.js';
import * as T from './things.js';

const isHere = (map) => map?.look?.painted === 'onepot';
let L = null;
let SQUARES = { key: null, list: [] };
const use = (map) => {
  L = layoutOf(map);
  if (SQUARES.key !== L.key) SQUARES = { key: L.key, list: L.HILLS.flatMap((h) => H.squaresOf(h, L.GY).map(([i, j]) => ({ h, i, j }))) };
};
const POOL_TEA = { boba: MILK, flower: PEA };
const FALL_TEA = { milk: MILK, pea: PEA, matcha: MATCHA, tea: TEA };

// ---------- the tea in the glass ----------
// how high it stands just now (the lemon floats on it); whether x is between its walls at height y
export const teaLevel = (map) => (L.LEMON ? L.LEMON.y + liftOffset(L.LEMON.p, map.clock ?? 0) + 7 : L.GLASS.y - 200);
const inGlass = (x, y) => Boolean(L.GLASS) && y <= L.GLASS.y + 2 && y >= L.GLASS.y - GLASS.h && Math.abs(x - L.GLASS.x) < V.wallAt(y - L.GLASS.y) - GLASS.wall;
// The dive: `in` while somebody who came in over the rim is still in the glass; when and how far they last fell into the
// tea; when they last stepped out through the side (a bubble goes). Kept on map.live.v.dive, moved on once a frame.
export const DIVE = { least: 120, cards: 5, gold: 16 };
export const diveOf = (map, time = 0) => (live(map, time).v.dive ??= { in: false, top: null, y: null, fellAt: 0, at: null, fell: 0, x: 0, sy: 0, out: null });
export const marks = (fell) => (fell >= 600 ? [10, 10, 9] : fell >= 300 ? [8, 8, 7] : [5, 6, 4]);
export function followDive(map, time) {
  const q = diveOf(map, time);
  const you = map.live.you;
  if (!you || !L.GLASS) { q.in = false; q.y = null; return q; }
  // (a fast screen draws the same moment twice: she's stopped falling only once she's been still for a bit)
  if (q.y == null || you.y < q.y) { q.top = you.y; q.fellAt = time; }
  else if (you.y > q.y + 0.3) q.fellAt = time;
  else if (time - q.fellAt > 0.12 || time < q.fellAt) q.top = you.y;
  const rim = L.GLASS.y - GLASS.h;
  const was = q.y ?? you.y;
  if (!q.in && was < rim && you.y >= rim && Math.abs(you.x - L.GLASS.x) < GLASS.top) q.in = true;
  if (q.in && !inGlass(you.x, you.y)) { q.in = false; if (you.y > rim) q.out = { t: time, x: you.x, y: you.y - 22 }; }
  const tea = teaLevel(map);
  if (q.in && was < tea - 8 && you.y >= tea - 8 && you.y - q.top >= DIVE.least) { q.at = time; q.fell = you.y - q.top; q.x = you.x; q.sy = tea; }
  q.y = you.y;
  return q;
}
// ---------- steam ----------
// a few brushstrokes of it, each one curling up and thinning out. (x, y) where it comes from
function steam(ctx, x, y, time, { n = 3, rise = 34, speed = 0.5, r0 = 2, r1 = 6, a = 0.85, sway = 3, seed = 0, lean = 0 } = {}) {
  const m = Math.max(2, Math.ceil(n / 2));
  for (let k = 0; k < m; k++) {
    const u = mod(time * speed * 0.8 + k / m + seed, 1);
    const [v0, v1] = [u * 1.5 - 0.5, u * 1.5];
    const l = [];
    for (let i = 0; i <= 9; i++) { const v = clamp(lerp(v0, v1, i / 9), 0, 1); l.push([x + lean * v + (sway + 3) * v * Math.sin(v * 6.5 + seed * 9 + k * 2.4 - time * 0.6), y - rise * 1.25 * v, lerp(r0, r1, v) * 0.5 * Math.sin((Math.PI * i) / 9) ** 0.8]); }
    ctx.save(); ctx.globalAlpha *= a * 0.9 * Math.sin(u * Math.PI); ctx.fillStyle = '#ffffff'; ctx.beginPath();
    l.forEach(([p, q, r], i) => ctx[i ? 'lineTo' : 'moveTo'](p - r, q)); for (let i = 9; i >= 0; i--) ctx.lineTo(l[i][0] + l[i][2], l[i][1]);
    ctx.closePath(); ctx.fill(); ctx.restore();
  }
}

// ---------- the hiccup ----------
// Every so often the old pot hiccups in its sleep, and a great gulp of tea goes down the whole mountain. Everything it
// passes on the way rattles and settles again: lids, cups, strings, leaves. `gulpAt` how far down it has got (a height on the
// map, or null); `gulped(y, time)` how much a thing at height y is rattling, 0..1; `rattle` the same, as a shake
export const HICCUP = 15;
const GULP_FROM = 5; // seconds into each round (so it isn't the first thing that happens)
const GULP_SPEED = 520;
const gulpTime = (time) => mod(time, HICCUP) - GULP_FROM;
export const gulpAt = (time) => { const u = gulpTime(time); const y = potTop() + u * GULP_SPEED; return u < 0 || y > (L?.H ?? 0) ? null : y; };
const potTop = () => (L?.POT ? L.POT.y - 120 : 0);
export const gulped = (y, time) => { const u = gulpTime(time) - Math.max(0, y - potTop()) / GULP_SPEED; return u < 0 || u > 2.6 ? 0 : Math.min(1, u * 9) * Math.exp(-u * 1.9) * (1 - u / 2.6); };
const rattle = (x, y, time) => { const g = gulped(y, time); return g ? g * Math.sin((gulpTime(time) - Math.max(0, y - potTop()) / GULP_SPEED) * 21 + x * 0.05) : 0; };
// somebody going by, or the gulp: what sets a thing swinging
const stir = (map, key, x, y, time, r, k = 0.5) => brush(map, key, x, time, r) + k * rattle(x, y, time);

const since = (q, time) => (q?.at == null || time < q.at ? 99 : time - q.at);

// ---------- the lemon in the flower tea ----------
export const LEMON_EVERY = 9;
// seconds into this lemon; how pink the tea has gone
const lemonAt = (time) => mod(time + 3, LEMON_EVERY);
export const pinkness = (time) => { const u = lemonAt(time); return ease((u - 0.7) / 1.6) * (1 - ease((u - 5.6) / 2.6)); };

// the cup that goes across: where it is, and who's in it
const cupAt = (map) => L.CUP.x + driftOffset(L.CUP.p, map.clock ?? 0);
const inCup = (map) => { const y = map.live?.you; if (!y || !L.CUP) return false; const x = cupAt(map); return y.x > x - 4 && y.x < x + L.CUP.w + 4 && Math.abs(y.y - L.CUP.y) < 5; };

// ---------- the far view ----------
export function drawPotBack(ctx, t, cam, width, height, time, layerY, air, map) {
  if (!isHere(map)) return;
  use(map);
  drawFar(ctx, cam, width, height, time, map, L);
}

// ---------- what you stand on ----------
export function drawPotGround(ctx, map, cam, width, time) {
  if (!isHere(map)) return;
  use(map);
  live(map, time);
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  const see = (x0, x1) => vis(cam, width, x0, x1);
  map.skyLights = (map.night ?? 0) > 0.02 ? [{ x: width * MOON, y: moonAt(L.H - 360 - cam.y), r: 46, hole: 0.95, glow: false }] : null;
  for (const p of [...L.TERRACES, ...(L.SUMMIT ? [L.SUMMIT] : [])]) if (see(p.x - 10, p.x1 + 10)) for (const s of [-1, 1]) theStrut(ctx, p, s);
  for (const { h, i, j } of SQUARES.list) if (see(i * H.SQ, (i + 1) * H.SQ)) at(ctx, H.square(h, L.GY, i, j), i * H.SQ, j * H.SQ);
  for (const h of L.HILLS) if (see(h.x0, h.x1)) H.rills(h, L.GY, [cam.x - 30, cam.x + width + 30, cam.y - 20, cam.y + 440], time, (l, a, c) => line(ctx, l, rgba(c > 0.3 ? '#ffffff' : '#9cc0e0', 0.95 * a), c > 0.7 ? 3 : 2));
  const gust = phase(map, 'tea:breeze', time, map.live?.wind ? 2.4 : 1);
  for (const h of L.HILLS) if (see(h.x0, h.x1)) H.breeze(h, L.GY, [cam.x - 20, cam.x + width + 20, cam.y - 20, cam.y + 400], gust, (x, y, w, n) => dot(ctx, x + 3 * w, y - 2.5 * w, 3 + 3.4 * w, 1.1 + 1.5 * w, rgba(n % 3 ? '#dcefa4' : '#f2fbd0', Math.round(w * 6) / 7), -1.2 + 1.5 * w));
  for (const t of L.TRUNKS) if (see(t.x - 110, t.x + 110)) {
    for (const p of t.steps) if (Math.abs(p.mid - t.x) > 14) at(ctx, H.peg(p.mid - t.x), t.x, p.y + 20);
    stand(ctx, H.trunk(t.h), t.x, t.y);
  }
  for (const { x, y, to, c, w } of L.FALLS) if (see(x - 50, x + 50)) fall(ctx, map, x, y + 6, to, w, c === 'pea' ? mixTea(pinkness(time)) : FALL_TEA[c], time);
  theLine(ctx, map, time, see);
  for (const p of L.TERRACES) if (see(p.x - 20, p.x1 + 20)) at(ctx, H.terrace(p.w, p.tea, POOL_TEA[p.tea] ?? null, POOLED[p.tea] ?? null), p.x, p.y);
  if (L.SUMMIT && see(L.SUMMIT.x - 20, L.SUMMIT.x1 + 20)) at(ctx, H.summitLedge(L.SUMMIT.w), L.SUMMIT.x, L.SUMMIT.y);
  if (L.BOARD && see(L.BOARD.x - 20, L.BOARD.x1 + 20)) theBoard(ctx, map, time);
  for (const p of L.STEPS) if (see(p.x - 12, p.x1 + 12)) theStep(ctx, map, p, time);
  for (const r of L.ROPES) if (see(r.x - 30, r.x + 30)) {
    const h = r.bottom - r.top;
    const sw = 0.005 * Math.sin(time * 0.9 + r.x) + 0.01 * stir(map, `r${r.x}`, r.x, r.bottom, time, 22, 0.9);
    at(ctx, H.string(h), r.x, r.top + 1, sw);
    at(ctx, H.tag(), r.x - Math.sin(sw) * (h - 44), r.top + h - 44, sw * 3 + 0.12 * Math.sin(time * 1.3 + r.x) + 0.5 * stir(map, `t${r.x}`, r.x, r.bottom, time, 22, 0.9));
  }
  ctx.restore();
}
const mixTea = (k) => (k <= 0.01 ? PEA : k >= 0.99 ? PINK : PEA.map((c, i) => mixHex(c, PINK[i], k)));
// a bamboo from the side of the hill out to the end of a ledge
function theStrut(ctx, p, s) {
  const x = s < 0 ? p.x + 22 : p.x1 - 22;
  const y = p.y + 40;
  for (let d = 60; d < 170; d += 12) { if (p.y + d > L.GY) return; const q = H.sidesAt(p, p.y + d, L.GY); const e = s < 0 ? q[0] + 24 : q[1] - 24; if (d > 100 && (s < 0 ? e > x + 26 : e < x - 26)) { at(ctx, H.strut(e - x, d - 40), x, y); return; } }
}
// tea running off a ledge, down to whatever's under it: a sheet that gathers, breaks into strands and comes down as drops
function fall(ctx, map, x, y0, y1, w, C, time) {
  const h = y1 - y0;
  if (h < 10) return;
  const b = windy(map, time);
  const gy = gulpAt(time);
  // one smooth pour: where the middle of it is at height y, and how wide it is there
  const mid = (y) => { const u = (y - y0) / h; return x + (0.6 + 2 * u) * Math.sin(y * 0.016 - time * 2.6 + x) + 16 * b * u * u; };
  const wide = (y) => { const u = (y - y0) / h; return w * (0.78 - 0.2 * ease(u * 3) + 0.07 * Math.sin(y * 0.03 - time * 5.2 + x) + (gy == null ? 0 : 0.5 * Math.exp(-(((y - gy) / 52) ** 2)))); };
  const n = Math.max(3, Math.ceil(h / 12));
  const ys = Array.from({ length: n + 1 }, (_, i) => y0 + (h * i) / n);
  const band = (from, to, c) => { ctx.fillStyle = c; ctx.beginPath(); ys.forEach((y, i) => ctx[i ? 'lineTo' : 'moveTo'](mid(y) + from * wide(y), y)); for (let i = n; i >= 0; i--) ctx.lineTo(mid(ys[i]) + to * wide(ys[i]), ys[i]); ctx.closePath(); ctx.fill(); };
  band(-1.14, 1.14, rgba(C[3], 0.5)); band(-1, 1, rgba(C[2], 0.96)); band(0.5, 1, rgba(C[3], 0.4)); band(-0.78, -0.2, rgba(C[1], 0.85)); band(-0.66, -0.46, rgba(C[0], 0.8)); band(0.16, 0.3, rgba(C[1], 0.7));
  // lights in it, going down with it
  for (let k = 0; k < h / 46; k++) { const u = mod((time * 260) / h + hash(k * 3.7 + x), 1); const [p, q] = [y0 + h * u, Math.min(y1, y0 + h * u + 22)]; const s = (hash(k * 1.9) - 0.5) * 1.3; line(ctx, [[mid(p) + s * wide(p), p], [mid((p + q) / 2) + s * wide(p), (p + q) / 2], [mid(q) + s * wide(q), q]], rgba(C[0], 0.8), 1.5); }
  // what comes off the sides of it
  for (let k = 0; k < 8; k++) { const u = mod(time * 0.8 + k / 8, 1); const s = k % 2 ? 1 : -1; const py = y0 + h * u * u; const px = mid(py); dot(ctx, px + s * (w * 0.7 + 5 * u), py, 1.5, 2.4, rgba(C[1], 0.9 * Math.sin(u * Math.PI))); }
  // and where it lands
  const ex = mid(y1);
  const foam = y1 - 1;
  for (let k = 0; k < 6; k++) { const q = (k - 2.5) / 2.5; const r = w * (0.36 + 0.09 * Math.sin(time * 6 + k * 2)) * (1 - 0.35 * Math.abs(q)); dot(ctx, ex + q * w * 0.95, foam - r * 0.4, r * 1.2, r * 0.8, rgba(C[0], 0.92)); }
  for (const k of [0, 0.33, 0.66]) ringAt(ctx, ex, foam, mod(time * 0.9 + k, 1), w * 2.7, 0.9);
  for (let k = 0; k < 8; k++) { const u = mod(time * 1.5 + k / 8, 1); const s = k % 2 ? 1 : -1; dot(ctx, ex + s * (4 + (12 + 5 * (k % 3)) * u), foam - (14 + 5 * (k % 4)) * Math.sin(u * Math.PI), 1.9 * (1 - u * 0.5), 2.1 * (1 - u * 0.5), C[k % 3 ? 1 : 0]); }
}
// the plank gives a little when somebody's on the end of it, and goes on shaking after they've gone
function theBoard(ctx, map, time) {
  const b = L.BOARD;
  const v = live(map, time).v;
  const on = near(map, b.mid, b.y, b.w / 2, 8);
  if (v.board?.on && !on) v.board.t = time;
  v.board = { on, t: v.board?.t ?? -9 };
  const u = time - v.board.t;
  const r = u > 0 && u < 2 ? 0.05 * Math.sin(u * 26) * Math.exp(-u * 2.6) : 0;
  ctx.save(); ctx.translate(b.x1, b.y); ctx.rotate(r); at(ctx, H.board(b.w), -b.w, 0); ctx.restore();
}
// a step lights up its number when you're on it
function theStep(ctx, map, p, time) {
  at(ctx, H.step(p.w, p.n, p.n * 1.7), p.x, p.y);
  const v = live(map, time).v;
  const on = near(map, p.mid, p.y, p.w / 2 + 2, 5);
  const q = v[`s${p.n}`] ??= { on: false, t: -9 };
  if (on && !q.on) q.t = time;
  q.on = on;
  const u = time - q.t;
  if (u >= 0 && u < 3) {
    ctx.strokeStyle = rgba('#ffd858', on ? 1 : 1 - u / 3); ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.ellipse(p.mid, p.y + 11, String(p.n).length > 1 ? 15 : 12.5, 10.5, 0, 0, TAU); ctx.stroke();
    if (u < 0.7) for (let k = 0; k < 6; k++) { const a = Math.PI + (k / 5) * Math.PI; dot(ctx, p.mid + Math.cos(a) * (12 + 26 * u), p.y - 2 + Math.sin(a) * 18 * u + 26 * u * u, 3 * (1 - u), 1.5 * (1 - u), LEAF[k % 2 ? 1 : 2], a); }
  }
}

// ---------- the things on the floors ----------
export function drawPotStreet(ctx, map, cam, width, time, hero = {}) {
  if (!isHere(map)) return false;
  use(map);
  const s = remember(map, time, hero, map.groundY);
  s.awake = Boolean(hero.kettleAwake);
  followDive(map, time);
  paintAhead(ctx, map, cam, (g, c, w) => {
    for (const pc of [...farPieces(), ...V.potPieces(), ...T.thingPieces()]) at(g, pc, 0, 0);
    const m = blank(map);
    drawPotGround(g, m, c, w, 0);
    paintFloors(g, m, c, w, 0);
  });
  paintFloors(ctx, map, cam, width, time);
  return true;
}
function paintFloors(ctx, map, cam, width, time) {
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  const see = (x0, x1) => vis(cam, width, x0, x1);
  const seen = (o, r) => Boolean(o) && see(o.x - r, o.x + r);
  theGreen(ctx, map, time, seen);
  for (const d of Object.values(L.DOORS)) if (see(d.x - 80, d.x + 96)) theDoor(ctx, map, d, time);
  if (seen(L.STALL, 100)) theStall(ctx, map, time);
  if (seen(L.LIST, 50)) theList(ctx, map, time);
  if (seen(L.TINS, 60)) {
    const { x, y } = L.TINS;
    stand(ctx, T.tins(), x, y);
    const u = mod(time, 5.4); const up = gulped(y, time) > 0.04 ? Math.abs(rattle(x, y, time)) : u < 0.7 ? Math.sin((u / 0.7) * Math.PI) : u < 1 ? 0.2 * Math.sin(((u - 0.7) / 0.3) * Math.PI) : 0;
    at(ctx, T.tinlid(), x + T.TIN.lid[0] - 2 * up, y + T.TIN.lid[1] - 8 * up, -0.16 * up);
    if (u < 1.6) for (let k = 0; k < 4; k++) { const q = clamp(u / 1.6, 0, 1); dot(ctx, x + T.TIN.lid[0] + (k - 1.5) * (6 + 16 * q), y + T.TIN.lid[1] - 4 - 26 * Math.sin(q * 2.6) + 10 * q, 3.4 * (1 - q), 1.5 * (1 - q), LEAF[1 + (k % 3)], k + u * 3); }
  }
  if (L.TOPIARY) for (const b of L.TOPIARY) if (seen(b, 80)) theBush(ctx, map, b, time);
  if (seen(L.TREE, 80)) theLemonTree(ctx, map, time);
  if (L.of('flower') && see(L.of('flower').x, L.of('flower').x1)) theFlowerTea(ctx, map, time);
  if (L.of('boba') && see(L.of('boba').x, L.of('boba').x1)) theBubbles(ctx, map, time);
  for (const k of L.KETTLES) if (seen(k, 70)) theKettle(ctx, map, k, time);
  if (seen(L.BANNER, 130)) theStrike(ctx, map, time);
  if (seen(L.CAMP, 50)) theCamp(ctx, map, time);
  if (seen(L.TABLE, 70)) { const { x, y } = L.TABLE; stand(ctx, T.table(), x, y); for (const s of [-15, 15]) steam(ctx, x + s, y + T.TABLE.y, time, { n: 3, rise: 24, speed: 0.4, r0: 1.4, r1: 3.6, a: 0.8, seed: s < 0 ? 0 : 0.2, lean: -s * 0.36 }); }
  if (seen(L.BOWL, 120)) theBowl(ctx, map, time);
  if (seen(L.STEAMER, 60)) theSteamers(ctx, map, time);
  for (const b of L.BLOOMS) if (seen(b, 70)) theBloom(ctx, map, b, time);
  if (seen(L.TRAYS, 90)) theTrays(ctx, map, time);
  if (seen(L.TIPPER, 50)) theTipper(ctx, map, time);
  if (seen(L.TOWER, 110)) theTower(ctx, map, time);
  if (seen(L.TIMER, 60)) theTimer(ctx, map, time);
  if (seen(L.POT, 360)) thePot(ctx, map, time);
  if (seen(L.PETS, 80)) thePets(ctx, map, time);
  if (seen(L.GLASS, 220)) theGlass(ctx, map, time, diveOf(map, time).in);
  if (L.POT && seen({ x: L.POT.x + V.POT.tip[0] }, 60)) theStream(ctx, map, time);
  if (L.CUP && see(cupAt(map) - 40, cupAt(map) + L.CUP.w + 40)) theCup(ctx, map, time);
  for (const p of L.CUBES) if (see(p.x - 16, p.x1 + 16)) at(ctx, H.cubes(p.w, L.GY - p.y, p.n ?? null), p.x, p.y);
  theSugar(ctx, time, see);
  for (const p of L.RIM) if (see(p.x - 10, p.x1 + 10)) at(ctx, (p.k === 'lime' ? H.lime : H.biscuit)(p.w), p.x, p.y);
  if (L.LEMON && see(L.LEMON.x - 10, L.LEMON.x1 + 10)) at(ctx, H.lemon(L.LEMON.w), L.LEMON.mid, teaLevel(map) - 7);
  thePath(ctx, map, see);
  for (const [o, w, dx] of [[L.STALL, 150, 0], [L.TINS, 92, 0], [L.STEAMER, 56, 0], [L.TIMER, 98, 0], [L.TABLE, 108, 0], [L.TOWER, 168, 0], [L.CAMP, 50, 0], [L.BANNER, 34, -38], [L.BANNER, 34, 2], [L.BANNER, 34, 42], [L.BOWL, 92, 0], ...(L.TOPIARY ?? []).map((b) => [b, 40, 0]), ...L.KETTLES.map((k) => [k, 62, 0]), ...L.BLOOMS.map((b) => [b, 46, 0])]) if (seen(o, w)) at(ctx, H.feet(w), o.x + dx, o.y);
  if (L.SPOON && see(L.SPOON.x - 14, L.SPOON.x1 + 14)) { at(ctx, H.spoon(L.SPOON.w), L.SPOON.x, L.SPOON.y); for (const k of [0, 0.5]) ringAt(ctx, L.SPOON.x1 + 64, L.POND?.y ?? L.GY, mod(time * 0.3 + k, 1), 20, 0.7); }
  if (seen(L.DUNKER, 130)) theDunker(ctx, map, time);
  ctx.restore();
}
function thePath(ctx, map, see) {
  for (const [a, b] of L.SLICES) {
    if (!see(a, b)) continue;
    const prof = [[a - 420, L.groundY(a - 420)], ...L.TERRAIN.filter(([x]) => x > a - 420 && x < b + 420), [b + 420, L.groundY(b + 420)]].map(([x, y]) => [x - a, y - L.GY]);
    const top = Math.min(...prof.map((q) => q[1]));
    const p = L.POND && L.POND.x2 > a - 30 && L.POND.x1 < b + 30 ? [L.POND.x1 - a, L.POND.x2 - a, L.POND.y - L.GY] : null;
    at(ctx, H.ground(a, prof, b - a, top, L.H - L.GY + 44, p), a, L.GY);
  }
}
// the bamboo, the baskets, the rows that don't need a name
function theGreen(ctx, map, time, seen) {
  const b = windy(map, time);
  const cane = (x, y, k) => { if (seen({ x }, 60)) stand(ctx, T.bamboo(k), x, y, (0.008 + 0.03 * b) * Math.sin(time * (0.8) + x) + 0.03 * stir(map, `bb${Math.round(x)}`, x, y, time, 40, 0.7)); };
  const row = (p, a, w, k) => { if (p && seen({ x: p.x + a + w / 2 }, w / 2 + 10)) stand(ctx, T.tearow(w, k), p.x + a, p.y, 0); };
  if (L.TINS) { cane(L.TINS.x + 108, L.TINS.y, 0); cane(L.TINS.x + 196, L.TINS.y, 1); }
  const tr = L.of('trays');
  if (tr && L.TIPPER) cane(L.TIPPER.x + 120, tr.y, 1);
  if (L.SUMMIT) cane(L.SUMMIT.x1 - 34, L.SUMMIT.y, 0);
  if (L.of('timer')) { cane(L.of('timer').x1 - 44, L.of('timer').y, 1); row(L.of('timer'), 34, 130, 5); }
  row(L.of('rows'), 186, 120, 1); row(L.of('rows'), 322, 150, 2);
  row(L.of('two'), 4, 52, 3);
  if (L.TRAYS && seen(L.TRAYS, 130)) { stand(ctx, T.basket(), L.TRAYS.x - 92, L.TRAYS.y); stand(ctx, T.basket(), L.TRAYS.x + 94, L.TRAYS.y); }
}
function theDoor(ctx, map, d, time) {
  for (const s of [-46, 46]) stand(ctx, V.stake(), d.x + s, d.y);
  stand(ctx, V.cupdoor(d.peek), d.x, d.y);
  at(ctx, V.nameplate(d.label), d.x, d.y - 146, 0.008 * Math.sin(time * 1.2) + 0.014 * rattle(d.x, d.y, time));
  // the last of what was in it
  const u = mod(time * 0.5, 1);
  dot(ctx, d.x - 30, d.y - 14 + 12 * u * u, 1.6, 2.2 * (1 - 0.4 * u), rgba(TEA[2], Math.min(1, u * 6, (1 - u) * 6)));
  if (d.peek === 'cave') for (let k = 0; k < 4; k++) { const q = mod(time * 0.5 + k * 0.27, 1); star(ctx, d.x - 26 + 52 * hash(k + Math.floor(time * 0.5 + k * 0.27)), d.y - 30 - 46 * hash(k * 3), 4.6 * Math.sin(q * Math.PI), 0.95); }
  else for (let k = 0; k < 5; k++) { const q = mod(time * 0.09 + k * 0.21, 1); dot(ctx, d.x + 30 * Math.sin(q * 5 + k), d.y - 18 - 60 * q, 1.5, 1.5, rgba('#fff0c0', 0.9 * Math.sin(q * Math.PI))); }
}
function theStall(ctx, map, time) {
  const { x, y } = L.STALL;
  stand(ctx, T.stall(), x, y);
  at(ctx, T.lantern(), x + T.STALL.lamp[0], y + T.STALL.lamp[1], 0.05 * Math.sin(time * 1.2) + 0.22 * stir(map, 'stall', x + T.STALL.lamp[0], y, time, 30, 0.8));
  // ice going round in the jar; a drip from the tap
  const [jx, jy] = T.STALL.jar;
  for (let k = 0; k < 3; k++) { const a = time * 0.5 + k * 2.1; ctx.save(); ctx.translate(x + jx + 12 * Math.cos(a), y + jy + 4 * Math.sin(a * 1.3)); ctx.rotate(a * 0.4); ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.fillRect(-3.4, -3.4, 6.8, 6.8); ctx.restore(); }
  const u = mod(time * 0.8, 1);
  dot(ctx, x + T.STALL.tap[0], y + T.STALL.tap[1] + 6 * u * u, 1.5, 2, rgba(TEA[2], 1 - u ** 5));
}
// his list ticks itself off: it gets as far as twelve, stops, and starts again
function theList(ctx, map, time) {
  const { x, y } = L.LIST;
  stand(ctx, T.list(), x, y, 0.004 * Math.sin(time) + 0.02 * stir(map, 'list', x, y, time, 34));
  const u = mod(time * 0.7, 9);
  for (let r = 0; r < 6; r++) {
    const q = clamp((u - r * 1.1) * 2.4, 0, 1) * (1 - clamp(u - 8, 0, 1));
    if (q <= 0) continue;
    const [px, py] = [x + T.LIST.paper[0], y + T.LIST.paper[1] + r * T.LIST.row];
    const pts = [[px - 2.6, py - 0.6], [px - 0.6, py + 1.6], [px + 3, py - 2.8]];
    line(ctx, q < 0.4 ? [pts[0], [lerp(pts[0][0], pts[1][0], q / 0.4), lerp(pts[0][1], pts[1][1], q / 0.4)]] : [pts[0], pts[1], [lerp(pts[1][0], pts[2][0], (q - 0.4) / 0.6), lerp(pts[1][1], pts[2][1], (q - 0.4) / 0.6)]], rgba('#e85c50', u > 8 ? 9 - u : 1), 1.5);
  }
}
function theBush(ctx, map, b, time) {
  const sh = stir(map, `bush${b.k}`, b.x, b.y, time, 40, 0.8);
  stand(ctx, T.bush(b.k), b.x, b.y, 0.025 * sh + 0.004 * Math.sin(time * 0.9 + b.x));
  if (b.k === 0) for (let k = 0; k < 9; k++) { const u = mod(time * 0.42 + k / 9, 1); const x = b.x - 67 - 22 * Math.sqrt(u) + 3 * Math.sin(u * 14 + k); const y = b.y - 68 - 5 * Math.sin(Math.min(1, u * 5) * Math.PI) + 68 * u * u; dot(ctx, x, y, 3.6, 1.6, rgba(LEAF[k % 3], Math.min(1, (1 - u) * 5)), k + time * 2 * (k % 2 ? 1 : -1)); }
  else if (Math.abs(sh) > 0.05) for (let k = 0; k < 7; k++) { const u = mod(time * 0.6 + k / 7, 1); dot(ctx, b.x + (k - 3) * 11 + 5 * Math.sin(u * 6), b.y - 64 + 62 * u, 2.2, 1.4, rgba(k % 2 ? '#ffffff' : '#ffd0e4', Math.min(1, Math.abs(sh) * 3) * (1 - u)), u * 5); }
}
function theLemonTree(ctx, map, time) {
  const { x, y } = L.TREE;
  const u = lemonAt(time);
  stand(ctx, T.lemontree(), x, y, 0.006 * Math.sin(time * 0.8) + (u < 0.8 ? 0.012 * Math.sin(u * 20) * (1 - u) : 0) + 0.02 * stir(map, 'lemon', x, y, time, 40, 0.9));
  const [dx, dy] = T.TREE.drop;
  const g = clamp((u - 5) / 3.4, 0, 1);
  if (g > 0) at(ctx, T.onelemon(), x + dx, y + dy, 0.1 * Math.sin(time * 2), 0.2 + 0.8 * ease(g));
  else if (u < 0.6) at(ctx, T.onelemon(), x + dx, lerp(y + dy, y - 10, (u / 0.6) ** 2), u * 2);
  else if (u < 5) { const q = (u - 0.6) / 4.4; at(ctx, T.onelemon(), x + dx - 34 * q, y - 8 + 2 * Math.sin(time * 2.4) + 6 * ease((q - 0.8) / 0.2), 0.6 + q * 3, 1 - ease((q - 0.8) / 0.2)); }
}
// the flower tea, going pink from wherever the lemon fell in
function theFlowerTea(ctx, map, time) {
  const p = L.of('flower');
  const [a, b] = [p.x + POOLED.flower[0], p.x1 - POOLED.flower[1]];
  const u = lemonAt(time);
  const k = pinkness(time);
  const x = L.TREE ? L.TREE.x + T.TREE.drop[0] : (a + b) / 2;
  if (k > 0.01) {
    ctx.save();
    ctx.beginPath(); ctx.moveTo(a + 1, p.y + 1); ctx.lineTo(a + 13, p.y - 13); ctx.lineTo(b - 13, p.y - 13); ctx.lineTo(b - 1, p.y + 1); ctx.clip();
    const r = 16 + 420 * ease((u - 0.6) / 2.8);
    const g = ctx.createRadialGradient(x, p.y - 6, 0, x, p.y - 6, r);
    for (const [o, c] of [[0, 0.98], [0.7, 0.9], [1, 0]]) g.addColorStop(o, rgba(PINK[2], c * Math.min(1, k * 1.4)));
    ctx.fillStyle = g; ctx.fillRect(a, p.y - 14, b - a, 16);
    for (let n = 0; n < 9; n++) line(ctx, [[lerp(a, b, hash(n * 2.1)) - 8, p.y - 3 - 8 * hash(n)], [lerp(a, b, hash(n * 2.1)) + 8, p.y - 3 - 8 * hash(n)]], rgba(PINK[1], 0.8 * k), 1.2);
    ctx.restore();
  }
  for (let n = 0; n < 5; n++) { const q = mod(time * 0.5 + n * 0.23, 1); star(ctx, lerp(a + 20, b - 20, hash(n * 3 + Math.floor(time * 0.5 + n * 0.23))), p.y - 8, 4 * Math.sin(q * Math.PI), 0.9); }
  if (u > 0.58 && u < 1.5) { ringAt(ctx, x, p.y - 7, (u - 0.58) / 0.92, 46, 1); for (let n = 0; n < 6; n++) { const q = (u - 0.58) / 0.6; if (q < 1) dot(ctx, x + (n - 2.5) * 13 * q, p.y - 8 - 26 * Math.sin(q * Math.PI), 2.4 * (1 - q * 0.5), 2.4 * (1 - q * 0.5), PINK[n % 2 ? 1 : 2]); } }
}
// the pearls: some roll about in the milk, one big one throws you, and one comes up the straw now and then
function theBubbles(ctx, map, time) {
  const p = L.of('boba');
  const [a, b] = [p.x + POOLED.boba[0] + 16, p.x1 - POOLED.boba[1] - 16];
  const s = p.x + POOLED.boba[0] + 46;
  stand(ctx, T.straw(), s, p.y - 5, 0.02 * Math.sin(time * 0.9));
  const u = mod(time / 4.6, 1) * 4.6;
  if (u < 0.2) at(ctx, T.pearl(8), s + 22, p.y - 112 - u * 20, 0, u * 5);
  else if (u < 1.6) { const q = (u - 0.2) / 1.4; at(ctx, T.pearl(8), s + 22 + 74 * q, p.y - 116 - 190 * q + 298 * q * q, q * 8); }
  else if (u < 2.4) ringAt(ctx, s + 96, p.y - 7, (u - 1.6) / 0.8, 34, 1);
  const sp = L.PEARL;
  const f = sp?.spring.firedAt == null ? 99 : (map.clock ?? 0) - sp.spring.firedAt;
  for (let k = 0; k < 8; k++) {
    const r = k % 3 ? 6 : 8;
    const x = lerp(a, b, 0.5 + 0.5 * Math.sin(time * (0.11 + 0.02 * k) + k * 2.2));
    if (sp && Math.abs(x - sp.x) < 30) continue;
    const jolt = Math.abs(9 * rattle(x, p.y, time)) + (f < 1.4 ? Math.max(0, Math.sin((f - Math.abs(x - (sp?.x ?? 0)) / 500) * 9)) * 13 * (1 - f / 1.4) : 0);
    at(ctx, T.pearl(r), x, p.y - 8 + 1.6 * Math.sin(time * 2 + k) - jolt, x / r);
  }
  if (sp) {
    const d = f < 1.2 ? 9 * Math.cos(f * 17) * Math.exp(-f * 4.4) : 1.2 * Math.sin(time * 1.5);
    const sx = f < 1.2 ? 1 + 0.12 * Math.cos(f * 17) * Math.exp(-f * 4.4) : 1;
    dot(ctx, sp.x, sp.y - 3, 31, 4.4, rgba(MILK[4], 0.5));
    at(ctx, T.pearl(24), sp.x, sp.y - 9 + d, 0.2 * Math.sin(time * 0.7), sx, 2 - sx);
    ctx.save(); ctx.beginPath(); ctx.rect(sp.x - 40, sp.y - 4, 80, 5); ctx.clip(); dot(ctx, sp.x, sp.y + 1, 30, 5, MILK[1]); ctx.restore();
    // which way it'll send you
    for (let k = 0; k < 3; k++) { const q = mod(time * 0.8 + k / 3, 1); line(ctx, [[sp.x - 7, sp.y - 46 - 34 * q], [sp.x, sp.y - 52 - 34 * q], [sp.x + 7, sp.y - 46 - 34 * q]], rgba('#fffaf0', 0.9 * Math.sin(q * Math.PI)), 2.4); }
    if (f < 0.9) { ringAt(ctx, sp.x, sp.y - 4, f / 0.9, 60, 1); for (let k = 0; k < 8; k++) { const q = f / 0.9; dot(ctx, sp.x + (k - 3.5) * 15 * q, sp.y - 8 - 40 * Math.sin(q * Math.PI) * (1 - 0.1 * Math.abs(k - 3.5)), 3 * (1 - q), 3 * (1 - q), MILK[1]); } }
  }
}
// ---- fires and kettles ----
function flame(ctx, x, y, s, time, seed = 0) {
  for (const [c, k, o] of [['#e8503c', 1, 0], ['#ff9438', 0.72, 0.7], ['#ffe27c', 0.42, 1.5]]) {
    const h = s * 15 * k * (0.86 + 0.16 * Math.sin(time * 9 + seed + o));
    const w = s * 7.4 * k;
    const q = s * 2 * Math.sin(time * 6.2 + seed * 2 + o);
    ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x - w, y - w * 0.4);
    ctx.bezierCurveTo(x - w, y - h * 0.55, x + q * 0.4, y - h * 0.6, x + q, y - h);
    ctx.bezierCurveTo(x + q * 0.6 + w * 0.5, y - h * 0.6, x + w, y - h * 0.5, x + w, y - w * 0.4);
    ctx.quadraticCurveTo(x, y + w * 0.5, x - w, y - w * 0.4); ctx.fill();
  }
}
// they come to the boil one after another, along the row and round again
export const BOIL = 2;
export const boiling = (k, n, time) => { const u = mod(time - k * BOIL, n * BOIL) / BOIL; return u < 1 ? Math.sin(u * Math.PI) ** 0.6 : 0; };
function theKettle(ctx, map, { x, y, k }, time) {
  const K = T.KETTLE[k];
  const ride = L.STEAM && Math.abs(L.STEAM.x - x) < 10;
  const b = ride ? 1 : Math.max(boiling(k, L.KETTLES.length, time), gulped(y, time));
  const hop = b > 0.05 ? Math.abs(Math.sin(time * 17 + k)) * b : 0;
  stand(ctx, T.kettle(k), x, y, 0.012 * b * Math.sin(time * 34));
  flame(ctx, x, y - 1, 0.74, time, k * 3);
  at(ctx, T.kettlelid(k), x + 1.6 * b * Math.sin(time * 23), y + K.lid - (ride ? 7 : 5) * hop, 0.2 * b * Math.sin(time * 17 + k));
  const [sx, sy] = K.spout;
  if (b > 0.08) {
    for (let n = 0; n < 5; n++) { const u = mod(time * 1.7 + n / 5, 1); ctx.save(); ctx.globalAlpha *= b * (1 - u) * 0.9; dot(ctx, x + sx + K.side * (4 + 40 * u), y + sy - 4 - 24 * u, 2 + 8 * u, 2 + 6.6 * u, '#ffffff'); ctx.restore(); }
    for (const s of [-1, 0, 1]) line(ctx, [[x + sx + K.side * 6 + s * 5, y + sy - 14 - 4 * (1 - Math.abs(s))], [x + sx + K.side * 9 + s * 9, y + sy - 23 - 5 * (1 - Math.abs(s))]], rgba('#fff6c8', b * (0.5 + 0.5 * Math.sin(time * 20))), 2);
  } else steam(ctx, x + sx, y + sy - 4, time, { n: 2, rise: 18, r0: 1.4, r1: 4, a: 0.7, seed: k * 0.2 });
  if (ride) { // the one whose lid won't stay down: that's the way up
    const h = L.STEAM.bottom - L.STEAM.top;
    for (let n = 0; n < 13; n++) { const u = mod(time * 0.34 + n / 13, 1); const r = 17 + 22 * Math.sqrt(u); glow(ctx, x + (6 + 6 * u) * Math.sin(u * 9 + n * 2.1), y + K.lid - 8 - (h - 70) * u, r, '#ffffff', 0.8 * Math.min(1, u * 10) * Math.min(1, (1 - u) * 4), r * 1.1); }
    for (const s of [-1, 1, 0]) steam(ctx, x + s * 5, y + K.lid - 6, time, { n: 6, rise: (h - 60) * 0.5, speed: 0.7, r0: 4, r1: 10, a: 0.8, sway: 10, seed: s * 0.21 + 0.3, lean: s * 8 });
    for (let n = 0; n < 3; n++) { const q = mod(time * 0.6 + n / 3, 1); const cy = y + K.lid - 46 - 150 * q; line(ctx, [[x - 8, cy + 7], [x, cy], [x + 8, cy + 7]], rgba('#5a8c9c', 0.75 * Math.sin(q * Math.PI)), 2.6); }
  }
}
function theStrike(ctx, map, time) {
  const { x, y } = L.BANNER;
  const b = windy(map, time);
  stand(ctx, T.placard(0), x - 104, y, -0.1 + 0.05 * Math.sin(time * 2.1));
  stand(ctx, T.placard(1), x + 188, y, 0.1 + 0.04 * Math.sin(time * 1.7 + 1));
  stand(ctx, T.bannerpoles(), x, y);
  const p = phase(map, 'tea:banner', time, 1.1 + 3.4 * b);
  at(ctx, T.banner(), x, y + T.BANNER.y + 1.2 * Math.sin(p) + 2 * rattle(x, y, time), 0.008 * Math.sin(p * 0.7), 1, 1 + (0.03 + 0.05 * b) * Math.sin(p * 1.3) + 0.04 * rattle(x + 20, y, time));
  for (const [k, dx] of [[0, -38], [1, 2], [2, 42]]) stand(ctx, T.cushion(k), x + dx, y);
}
function theCamp(ctx, map, time) {
  const { x, y } = L.CAMP;
  stand(ctx, T.camp(), x, y);
  flame(ctx, x, y - 4, 0.95, time, 1);
  at(ctx, T.camppot(), x, y - 45, 0.07 * Math.sin(time * 1.5) + 0.2 * stir(map, 'camp', x, y, time, 26, 0.9));
  steam(ctx, x + 2, y - 46, time, { n: 4, rise: 34, r0: 2, r1: 6, a: 0.85 });
}
// the matcha whisks itself, then puts the whisk down and shows you what it's drawn
export const WHISK = { go: 4.4, all: 10.5 };
function theBowl(ctx, map, time) {
  const { x, y } = L.BOWL;
  const u = mod(time, WHISK.all);
  const n = mod(Math.floor(time / WHISK.all), 3);
  const go = u < WHISK.go;
  stand(ctx, V.bowlback(), x, y);
  const show = ease((u - WHISK.go) / 0.8) * (1 - ease((u - WHISK.all + 0.5) / 0.5));
  if (show > 0.01) { ctx.save(); ctx.globalAlpha *= show; at(ctx, V.froth(n), x - 12, y + V.BOWL.y + 3); ctx.restore(); }
  if (go) for (let k = 0; k < 3; k++) { const a = u * 6 - k * 0.7; ctx.strokeStyle = rgba(MATCHA[0], 0.8 - k * 0.2); ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x, y + V.BOWL.y + 3, 66, 7.6, 0, a - 1, a); ctx.stroke(); }
  const k = go ? Math.min(1, u * 3, (WHISK.go - u) * 3) : 0;
  const a = u * 6;
  const [wx, wy, wr] = [lerp(76, 66 * Math.cos(a), k), lerp(2, 7.6 * Math.sin(a), k), lerp(0.5, 0.16 * Math.cos(a) + 0.1 * Math.sin(u * 31), k)];
  at(ctx, V.whisk(), x + wx, y + V.BOWL.y + 4 + wy, wr);
  stand(ctx, V.bowlfront(), x, y);
  steam(ctx, x - 30, y + V.BOWL.y - 6, time, { n: 5, rise: 46, speed: 0.34, r0: 3, r1: 10, a: 0.6, sway: 8 });
}
// each of three steamers in turn has its lid up, and the buns in it have a look round
const LID = 2.1;
function theSteamers(ctx, map, time) {
  const { x, y } = L.STEAMER;
  const w = mod(time / LID, 4);
  const jig = stir(map, 'steamer', x, y, time, 40, 1);
  let up = 0;
  T.STEAM.forEach((dy, k) => {
    const o = w > k && w < k + 1 ? Math.sin((w - k) * Math.PI) ** 0.6 : 0;
    at(ctx, T.basketful(k), x + (k - 1) * 0.8 + jig * k, y + dy - up, 0.02 * jig * k);
    if (o > 0.1) for (const s of [-1, 1]) steam(ctx, x + s * 24, y + dy - up - 18, time, { n: 5, rise: 44, speed: 0.9, r0: 2.4, r1: 10, a: 0.8 * o, lean: s * 26, seed: k * 0.3 + (s > 0 ? 0.1 : 0) });
    up += 13 * o;
  });
  at(ctx, T.steamlid(), x + jig * 3, y + T.STEAM[2] - 17 - up * 1.05 + (up < 1 ? 0.8 * Math.abs(Math.sin(time * 9)) * -1 : 0), 0.03 * Math.sin(time * 9) + 0.05 * jig);
  steam(ctx, x, y + T.STEAM[2] - 30 - up, time, { n: 4, rise: 40, speed: 0.5, r0: 2, r1: 9, a: 0.6, sway: 5 });
}
// two dips and a long one, and a good drip in between
const DUNK = 8;
export const dunkAt = (time) => { const u = mod(time, DUNK); const d = (a, b) => (u > a && u < b ? Math.sin(((u - a) / (b - a)) * Math.PI) ** 0.5 : 0); return Math.max(d(0.4, 1.7), d(1.9, 3.2), d(3.6, 6.2)); };
function theDunker(ctx, map, time) {
  const { x, y } = L.DUNKER;
  const top = L.POND?.y ?? y;
  const k = dunkAt(time);
  const u = mod(time, DUNK);
  const r = lerp(0.3, -0.34, k) + 0.012 * Math.sin(time * 5);
  const [px, py] = [x, y + T.DUNK.top];
  const [ex, ey] = [px - Math.cos(r) * T.DUNK.arm, py - Math.sin(r) * T.DUNK.arm];
  const low = ey + T.BAG + 30;
  const c = 1 - ease(clamp((u - 6.2) / 1.6, 0, 1));
  // (what comes out of it, going off into the pool)
  for (let i = 0; i < 4; i++) { const q = mod(time * 0.16 + i / 4, 1); dot(ctx, ex + (i % 2 ? 1 : -1) * 34 * q, top + 8 + 7 * Math.sin(i * 2 + q * 3), 5 + 15 * q, 2 + 4 * q, rgba(TEA[4], 0.34 * (1 - q) * c)); }
  const swing = 0.14 * Math.sin(time * 3.1) * (1 - k) + 0.03 * Math.sin(time * 2);
  ctx.save(); ctx.beginPath(); ctx.rect(ex - 60, y - 400, 120, 400 + top - y); ctx.clip(); at(ctx, T.dunkbag(), ex, ey, swing); ctx.restore();
  if (low > top) {
    ctx.save(); ctx.globalAlpha *= 0.5; ctx.beginPath(); ctx.rect(ex - 60, top, 120, 18); ctx.clip(); at(ctx, T.dunkbag(), ex, ey, swing); ctx.restore();
    for (const s of [0, 0.33, 0.66]) ringAt(ctx, ex, top + 1, mod(time * 0.7 + s, 1), 40, 0.9);
    for (let i = 0; i < 6; i++) { const q = mod(time * 1.5 + i / 6, 1); dot(ctx, ex + (i - 2.5) * 11 * q, top - 22 * Math.sin(q * Math.PI) * (0.5 + 0.5 * hash(i)), 1.9, 1.9, TEA[i % 3]); }
  } else for (let i = 0; i < 3; i++) { const q = mod(time * 1.3 + i / 3, 1); dot(ctx, ex + (i - 1) * 7, low + (top - low) * q * q, 1.7, 2.6, TEA[2]); if (q > 0.86) ringAt(ctx, ex + (i - 1) * 7, top + 1, (q - 0.86) / 0.14, 12, 0.8); }
  stand(ctx, T.dunkpost(), x, y);
  at(ctx, T.dunkarm(), px, py, r);
}
// the tea that lands on the sugar runs down the front of it, and the sugar glints
function theSugar(ctx, time, see) {
  const s = L.CUBES.find((p) => p.n == null);
  if (!s || !see(s.x - 10, s.x1 + 10)) return;
  const h = L.GY - s.y;
  const from = L.FALLS.find((f) => f.x > s.x && f.x < s.x1)?.x ?? (s.x + s.x1) / 2;
  for (let k = 0; k < 5; k++) {
    const x = from + (k - 2) * 15 + 4 * hash(k * 3);
    const u = mod(time * (0.1 + 0.03 * hash(k)) + hash(k * 2.3), 1);
    const far = (h - 10) * (0.45 + 0.5 * hash(k * 1.7));
    const y = s.y + 3 + far * ease(u * 1.3); const a = Math.min(1, (1 - u) * 4);
    const l = [[x, s.y + 2], [x + 1.5 * Math.sin(k + 2), (s.y + y) / 2], [x, y]];
    line(ctx, l, rgba(TEA[3], 0.55 * a), 4.4); line(ctx, l, rgba(TEA[2], 0.9 * a), 3); dot(ctx, x, y, 2.9, 3.8, rgba(TEA[2], a)); dot(ctx, x - 0.9, y - 0.8, 0.9, 1.3, rgba('#ffffff', 0.8 * a));
  }
  for (let k = 0; k < 14; k++) { const t = time * 0.55 + hash(k * 1.3) * 9; const n = Math.floor(t) + k * 17; star(ctx, lerp(s.x + 8, s.x1 - 8, hash(n * 1.9)), s.y + 6 + (h - 14) * hash(n * 2.7), 5 * Math.sin((t % 1) * Math.PI), 0.95); }
}
// the flower inside opens as you come up to it, and shuts again behind you
function theBloom(ctx, map, { x, y, k }, time) {
  const o = ease(toward(map, `bloom${k}`, near(map, x, y, 86, 60) ? 1 : 0, time, 1.1));
  at(ctx, V.globeback(k), x, y);
  const cy = y - 20 - 4 * o + 1.4 * Math.sin(time * 1.3 + k);
  const s = 0.62 + 0.16 * o;
  line(ctx, [[x, y - 6], [x + 1.4 * Math.sin(time + k), cy]], '#4c9450', 2.2);
  for (const [n, w, l] of [[5, 1.56, 1], [4, 1.1, 0.9], [3, 0.6, 0.76]]) for (let i = 0; i < n; i++) at(ctx, V.petal(k), x, cy, (n === 1 ? 0 : (i / (n - 1) - 0.5) * 2 * w) * (0.16 + 0.84 * o) + 0.03 * Math.sin(time * 1.4 + i), s * l * 0.9, s * l);
  if (o > 0.35) at(ctx, V.heart(k), x, cy - 3, time * 0.1, 0.62 * (o - 0.35) / 0.65);
  for (let i = 0; i < 4; i++) { const u = mod(time * 0.4 + i * 0.25 + k * 0.1, 1); ctx.strokeStyle = rgba('#ffffff', 0.9 * (1 - u)); ctx.lineWidth = 1.1; ctx.beginPath(); ctx.arc(x - 18 + i * 12 + 2 * Math.sin(u * 8), y - 8 - 30 * u, 1.2 + 1.4 * u, 0, TAU); ctx.stroke(); }
  at(ctx, V.globefront(), x, y);
  steam(ctx, x + 50, y - 46, time, { n: 3, rise: 22, r0: 1.4, r1: 4.6, a: 0.7, seed: k * 0.3 });
  if (o > 0.6) for (let i = 0; i < 5; i++) { const u = mod(time * 0.5 + i / 5, 1); star(ctx, x + (i - 2) * 17, y - 74 - 22 * u, 4 * Math.sin(u * Math.PI) * o, 0.95, ['255,232,150', '255,200,226', '226,204,255'][k]); }
}
function theTrays(ctx, map, time) {
  const { x, y } = L.TRAYS;
  stand(ctx, T.rack(), x, y);
  T.TRAY.forEach((t, k) => {
    const u = mod(time + k * 1.3, 3.9);
    const up = Math.max(u < 0.5 ? Math.sin((u / 0.5) * Math.PI) : 0, Math.abs(rattle(x + k * 40, y, time)));
    at(ctx, T.tray(), x + t.x, y + t.y - 7 * up, 0.03 * Math.sin(time + k) - 0.12 * up);
    if (u > 0.14 && u < 1.3) { const q = (u - 0.14) / 1.16; for (let n = 0; n < 9; n++) dot(ctx, x + t.x + (n - 4) * (3.4 + 1.2 * q) + 3 * Math.sin(q * 7 + n), y + t.y - 3 - (34 + 14 * hash(n + k)) * 4 * q * (1 - q), 3.2, 1.4, LEAF[1 + (n % 3)], n + q * 9); }
  });
}
// a bamboo that fills, tips itself out, and knocks on the stone coming back
export const TIP_EVERY = 6;
export const tipAt = (time) => { const u = mod(time, TIP_EVERY); return u < 4.6 ? 0.75 - 0.1 * ease(u / 4.6) : u < 5 ? lerp(0.65, -0.55, ease((u - 4.6) / 0.4)) : u < 5.4 ? -0.55 : u < 5.7 ? lerp(-0.55, 0.78, ((u - 5.4) / 0.3) ** 2) : 0.75 + 0.06 * Math.cos((u - 5.7) * 30) * (1 - (u - 5.7) / 0.3); };
function theTipper(ctx, map, time) {
  const { x, y } = L.TIPPER;
  const u = mod(time, TIP_EVERY);
  const r = tipAt(time);
  const px = x + 8;
  stand(ctx, T.tipperBack(), x, y);
  const [sx, sy] = [x + T.TIP.spout[0], y + T.TIP.spout[1]];
  const my = r > 0.3 ? y + T.TIP.pivot[1] - 27 * Math.sin(r) + 3 : y - 9;
  line(ctx, [[sx, sy], [sx - 1, (sy + my) / 2], [sx, my]], LEAF[2], 3.4); line(ctx, [[sx - 0.6, sy], [sx - 0.6, my]], LEAF[0], 1.3);
  for (let k = 0; k < 3; k++) { const q = mod(time * 2 + k / 3, 1); dot(ctx, sx + (k - 1) * 7 * q, my - 7 * Math.sin(q * Math.PI), 1.3, 1.3, LEAF[0]); }
  at(ctx, T.tipperTube(), px, y + T.TIP.pivot[1], r);
  if (u > 4.8 && u < 5.5) for (let k = 0; k < 6; k++) { const q = mod((u - 4.8) * 2.4 + k / 6, 1); dot(ctx, x - 14 - 2 * q + k * 0.8, y - 22 + 13 * q, 2.4, 3.4, LEAF[k % 2 ? 1 : 2]); }
  stand(ctx, T.tipperFront(), px, y);
  if (u > 5.7) { const q = (u - 5.7) / 0.3; for (const a of [-1.2, -0.6, 0]) line(ctx, [[x + 30 + Math.cos(a) * (4 + 8 * q), y - 14 + Math.sin(a) * (4 + 8 * q)], [x + 30 + Math.cos(a) * (9 + 10 * q), y - 14 + Math.sin(a) * (9 + 10 * q)]], rgba('#fff6c8', 1 - q), 2.2); }
}
// five cups, then four, then three: tea goes in at the top, and every cup fills the two under it
function theTower(ctx, map, time) {
  const { x, y } = L.TOWER;
  stand(ctx, T.filler(), x, y);
  const sh = stir(map, 'tower', x, y, time, 96, 0.9);
  const lean = (r) => (0.5 * Math.sin(time * 0.9) + 2.4 * sh) * r * 0.5 + 0.4 * Math.sin(time * 2.3 + r) * Math.min(1, r);
  const where = (r, i) => [x + (i - (4 - r) / 2) * 34 + lean(r), y - r * 21];
  for (let r = 0; r < 5; r++) { const [a] = where(r, 0); for (const s of [-1, 1]) if (r < 4) steam(ctx, s < 0 ? a - 6 : where(r, 4 - r)[0] + 6, y - r * 21 - 22, time, { n: 4, rise: 34, speed: 0.4, r0: 2, r1: 8, a: 0.6, seed: r * 0.23 + s * 0.1, lean: s * 12 }); }
  for (let r = 0; r < 5; r++) for (let i = 0; i < 5 - r; i++) { const [cx, cy] = where(r, i); at(ctx, V.littlecup(r === 4 ? 3 : (i + r * 2) % 3), cx, cy, 0.02 * sh * r); }
  const [tx, ty] = where(4, 0);
  const [fx, fy] = [x + T.FILL[0], y + T.FILL[1]];
  const pour = [[fx, fy], [lerp(fx, tx, 0.7), fy + 12], [tx, ty - 34], [tx, ty - 21]];
  line(ctx, pour, TEA[3], 4.8); line(ctx, pour, TEA[1], 2.2);
  for (let k = 0; k < 4; k++) { const q = mod(time * 1.6 + k / 4, 1); dot(ctx, tx + (k - 1.5) * 6 * q, ty - 21 - 7 * Math.sin(q * Math.PI), 1.5, 1.5, TEA[0]); }
  for (let r = 4; r > 0; r--) for (let i = 0; i < 5 - r; i++) { const [cx, cy] = where(r, i); for (const s of [-1, 1]) { const [bx, by] = where(r - 1, i + (s > 0 ? 1 : 0)); const l = [[cx + s * 15, cy - 20], [cx + s * 18, cy - 10], [bx - s * 1, by - 21]]; line(ctx, l, TEA[3], 2.6); line(ctx, l, TEA[1], 1.3); const q = mod(time * 1.6 + i * 0.3 + r * 0.2 + (s > 0 ? 0.5 : 0), 1); dot(ctx, lerp(l[0][0], l[2][0], q), lerp(l[0][1], l[2][1], q * q), 1.7, 2.2, TEA[0]); } }
  for (const s of [-1, 1]) for (let k = 0; k < 2; k++) { const u = mod(time * 1.2 + k / 2 + (s > 0 ? 0.25 : 0), 1); dot(ctx, where(0, s > 0 ? 4 : 0)[0] + s * 17, y - 18 + 17 * u * u, 1.5, 2.2, rgba(TEA[2], 1 - u ** 4)); }
}
// the three-minute glass, which is nowhere near three minutes
export const SAND = 36;
function theTimer(ctx, map, time) {
  const { x, y } = L.TIMER;
  const u = mod(time, SAND);
  const run = clamp(u / (SAND - 1.4), 0, 1);
  const turn = u > SAND - 1.4 ? Math.PI * ease((u - SAND + 1.4) / 1.2) : 0;
  const { h, r } = T.TIMER;
  stand(ctx, T.timerStand(), x, y);
  ctx.save();
  ctx.translate(x, y + T.TIMER.y);
  ctx.rotate(turn);
  ctx.save();
  const clip = timerClip();
  if (clip) ctx.clip(clip);
  ctx.fillStyle = '#f4b8cc';
  const top = lerp(-h + 12, -4, Math.sqrt(run));
  ctx.beginPath(); ctx.moveTo(-r - 4, top); ctx.quadraticCurveTo(0, top + 9 * Math.sin(Math.min(1, run * 8) * 1.57), r + 4, top); ctx.lineTo(r + 4, 0); ctx.lineTo(-r - 4, 0); ctx.fill();
  const low = lerp(h, 14, run ** 0.8);
  ctx.beginPath(); ctx.moveTo(-r - 4, h); ctx.lineTo(-r - 4, Math.min(h, low + 8)); ctx.quadraticCurveTo(0, low - 9, r + 4, Math.min(h, low + 8)); ctx.lineTo(r + 4, h); ctx.fill();
  ctx.fillStyle = '#ffdce8'; ctx.beginPath(); ctx.ellipse(-5, low + 2, 11, 2.4, -0.2, 0, TAU); ctx.fill();
  if (run < 1 && run > 0) { line(ctx, [[0, -5], [0, low - 2]], '#f4b8cc', 2.2); for (let k = 0; k < 4; k++) { const q = mod(time * 3 + k / 4, 1); dot(ctx, (k - 1.5) * 4 * q, low - 2 - 5 * Math.sin(q * Math.PI), 1, 1, '#ffdce8'); } }
  ctx.restore();
  at(ctx, T.timerGlass(), 0, 0);
  ctx.restore();
}
let CLIP = null;
const timerClip = () => (CLIP ??= typeof Path2D === 'undefined' ? null : T.timerBulb());

// ---------- the pot ----------
// its breath: in, and slowly out
const breath = (time) => { const u = mod(time / 5.2, 1); return u < 0.4 ? ease(u / 0.4) : 1 - ease((u - 0.4) / 0.6); };
function thePot(ctx, map, time) {
  const { x, y } = L.POT;
  const awake = Boolean(map.live?.awake);
  const b = breath(time);
  const sy = 1 + 0.008 * b + 0.012 * rattle(x, y, time);
  at(ctx, V.bail(), x, y, 0.004 * Math.sin(time * 0.6));
  stand(ctx, V.pot(), x, y, 0, 1, sy);
  const hic = gulpTime(time); const jump = hic > -0.18 && hic < 0.5 ? Math.sin(((hic + 0.18) / 0.68) * Math.PI) : 0;
  const hop = awake ? 3 + 3 * Math.abs(Math.sin(time * 8)) : 1 + 4 * b + 13 * jump;
  if (awake) { at(ctx, V.potlid(), x, y + V.POT.lid - hop, 0.03 * Math.sin(time * 8)); for (const s of [-1, 1]) steam(ctx, x + s * 54, y + V.POT.lid - 2, time, { n: 4, rise: 30, r0: 2.6, r1: 9, a: 0.85, lean: s * 34, seed: s }); } else {
    at(ctx, V.cosytail(), x + 4, y + V.POT.cosy - 66 - hop * 1.2, 0.07 * Math.sin(time * 1.2) + 0.05 * b - 0.4 * windy(map, time));
    at(ctx, V.cosy(), x, y + V.POT.cosy - hop, 0.01 * Math.sin(time * 0.6), 1 + 0.01 * b, 1 + 0.02 * b);
    // snoring
    for (const s of [-1, 1]) if (b < 0.9) steam(ctx, x + s * 92, y + V.POT.cosy + 26, time, { n: 3, rise: 12, speed: 0.4, r0: 2, r1: 7, a: 0.6 * (1 - b), lean: s * 26, seed: s });
  }
  const [wx, wy] = V.POT.window;
  ctx.save(); ctx.globalAlpha *= 0.2 + 0.1 * Math.sin(time * 5) + 0.06 * Math.sin(time * 11.3); dot(ctx, x + wx, y + wy + 7, 16, 10, '#ffd070'); ctx.restore();
}
// what it dribbles: down the whole hill, into the glass, unless somebody's cup is in the way
function theStream(ctx, map, time) {
  const [x, y0] = [L.POT.x + V.POT.tip[0] - 5, L.POT.y + V.POT.tip[1] + 2];
  const cup = L.CUP ? cupAt(map) : null;
  const caught = cup != null && x > cup + 6 && x < cup + L.CUP.w - 6;
  const y1 = caught ? L.CUP.y + H.CUP.rim : teaLevel(map);
  const b = windy(map, time);
  const flow = 0.75 + 0.25 * breath(time - 0.4);
  const N = 26;
  const p = (u) => { const y = lerp(y0, y1, u); return [x - 3 * ease(u * 6) + (1.8 + 4 * b) * Math.sin(y * 0.021 - time * 3.4) * Math.min(1, u * 3), y]; };
  const l = Array.from({ length: N + 1 }, (_, i) => p(i / N));
  line(ctx, l, rgba(TEA[4], 0.8), 9.6 * flow + 1.6); line(ctx, l, TEA[2], 8 * flow); line(ctx, l.map(([q, w]) => [q - 1.4, w]), TEA[1], 3.4 * flow);
  const len = y1 - y0;
  const gy = gulpAt(time);
  if (gy != null && gy > y0 - 30 && gy < y1 + 40) {
    // a fat one going down it
    const fat = (from, to, c) => { const r = []; for (let i = 0; i <= 20; i++) { const y = clamp(gy - 76 + (i / 20) * 128, y0, y1); const d = (y - gy) / (y < gy ? 40 : 24); r.push([p((y - y0) / len)[0], y, 4 * flow + 9.5 * Math.exp(-d * d)]); } ctx.fillStyle = c; ctx.beginPath(); r.forEach(([q, y, w], i) => ctx[i ? 'lineTo' : 'moveTo'](q + from * w, y)); for (let i = 20; i >= 0; i--) ctx.lineTo(r[i][0] + to * r[i][2], r[i][1]); ctx.closePath(); ctx.fill(); };
    fat(-1.1, 1.1, rgba(TEA[4], 0.8)); fat(-1, 1, TEA[2]); fat(-0.74, -0.1, TEA[1]); fat(-0.56, -0.36, TEA[0]);
  }
  for (let k = 0; k < len / 34; k++) { const u = mod((time * 420) / len + (k * 34) / len, 1); const e = Math.min(1, u + 16 / len); line(ctx, [p(u), p(e)], rgba(TEA[0], 0.9), 1.8); }
  for (let k = 0; k < 7; k++) { const u = mod(time * 0.45 + k * 0.143, 1); const s = k % 2 ? 1 : -1; const y = y0 + len * u * u; dot(ctx, x + s * (5 + 7 * u), y, 1.5, 2.6, rgba(TEA[1], 0.9 * (1 - u))); }
  const [ex, ey] = p(1);
  for (const k of [0, 0.33, 0.66]) ringAt(ctx, ex, ey, mod(time * 1.2 + k, 1), caught ? 22 : 34, 0.95);
  for (let k = 0; k < 8; k++) { const u = mod(time * 1.7 + k / 8, 1); const s = k % 2 ? 1 : -1; dot(ctx, ex + s * (3 + (9 + 3 * (k % 4)) * u), ey - 1 - (16 + 3 * (k % 3)) * Math.sin(u * Math.PI), 2 * (1 - u * 0.4), 2.2 * (1 - u * 0.4), TEA[k % 3 ? 1 : 2]); }
  steam(ctx, ex, ey - 6, time, { n: 4, rise: 34, r0: 3, r1: 9, a: 0.6, sway: 6 });
}

// ---------- the glass ----------
function glassPath(ctx, x, y, y0, y1, d = GLASS.wall) {
  ctx.beginPath();
  for (let i = 0; i <= 8; i++) ctx[i ? 'lineTo' : 'moveTo'](x - V.wallAt(lerp(y0, y1, i / 8) - y) + d, lerp(y0, y1, i / 8));
  for (let i = 8; i >= 0; i--) ctx.lineTo(x + V.wallAt(lerp(y0, y1, i / 8) - y) - d, lerp(y0, y1, i / 8));
  ctx.closePath();
}
function teaBody(ctx, x, y, ty, a) {
  glassPath(ctx, x, y, ty, y - 12);
  const g = ctx.createLinearGradient(0, y - GLASS.h, 0, y);
  g.addColorStop(0, rgba(TEA[1], 0.74 * a)); g.addColorStop(0.6, rgba(TEA[2], 0.74 * a)); g.addColorStop(1, rgba(TEA[3], 0.82 * a));
  ctx.fillStyle = g; ctx.fill();
}
function theGlass(ctx, map, time, youIn) {
  const { x, y } = L.GLASS;
  const ty = teaLevel(map);
  const q = diveOf(map, time);
  const u = since(q, time);
  at(ctx, V.glassback(), x, y);
  teaBody(ctx, x, y, ty, 1);
  ctx.save();
  glassPath(ctx, x, y, y - GLASS.h, y - 12); ctx.clip();
  // the surface, rocking for a while after somebody's landed in it
  const w = V.wallAt(ty - y) - GLASS.wall;
  const rock = (u < 3 ? 5 * Math.sin(u * 9) * Math.exp(-u * 1.3) : 0) + 4 * rattle(x, ty, time);
  ctx.fillStyle = rgba(TEA[1], 0.95); ctx.beginPath(); ctx.ellipse(x, ty, w, 10, rock * 0.008, 0, TAU); ctx.fill();
  ctx.strokeStyle = rgba(TEA[0], 0.95); ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x, ty, w - 2, 8.6, rock * 0.008, 0, TAU); ctx.stroke();
  // a ball of leaves at the bottom: it opens for anybody who lands in the tea
  const o = ease(toward(map, 'ball', u < 9 ? 1 : 0, time, 0.8));
  const by = y - 34;
  for (const [n, sp, s] of [[7, 1.5, 1.5], [5, 1.1, 1.3], [4, 0.66, 1.05]]) for (let i = 0; i < n; i++) at(ctx, V.petal(1), x, by, (i / (n - 1) - 0.5) * 2 * sp * (0.14 + 0.86 * o) + 0.03 * Math.sin(time * 1.2 + i), s * (0.6 + 0.4 * o), s * (0.6 + 0.4 * o));
  if (o > 0.3) at(ctx, V.heart(1), x, by - 4, 0, 1.3 * (o - 0.3) / 0.7);
  for (let k = 0; k < 7; k++) dot(ctx, x - 24 + k * 8, by + 6 + 2 * Math.sin(k * 3), 9, 5, LEAF[3 + (k % 2)], k);
  // bubbles off it, and leaves going round
  for (let k = 0; k < 16; k++) { const v = mod(time * (0.1 + 0.05 * hash(k)) + hash(k * 3), 1); const yy = lerp(y - 22, ty, v); const xx = x + (hash(k * 1.7) - 0.5) * 2 * (w - 24) + 5 * Math.sin(v * 12 + k); ctx.strokeStyle = rgba('#fffbe4', 0.8 * Math.min(1, (1 - v) * 8)); ctx.lineWidth = 1.3; ctx.beginPath(); ctx.arc(xx, yy, 2 + 3.4 * hash(k * 7), 0, TAU); ctx.stroke(); }
  for (let k = 0; k < 10; k++) { const a = time * (0.2 + 0.1 * hash(k)) + k * 2; const yy = lerp(ty + 26, y - 30, hash(k * 2.3)); if (y - 30 > ty + 26) dot(ctx, x + Math.cos(a) * (w - 30) * (0.4 + 0.6 * hash(k)), yy + 6 * Math.sin(a * 1.7), 5 * Math.abs(Math.cos(a)) + 1.4, 2, LEAF[4], a * 0.5); }
  ctx.restore();
  // ice, and a sprig of mint, floating either side of the lemon
  for (const [k, dx] of [[0, -138], [1, 134], [2, 100]]) at(ctx, V.ice(k), x + dx * (w / 171), ty + 10 + 2 * Math.sin(time * 1.3 + k * 2) + rock * (dx > 0 ? -1 : 1), 0.12 * Math.sin(time * 0.8 + k) + k, k === 2 ? 0.86 : 1);
  at(ctx, V.mint(), x - 104 * (w / 171), ty + 2 + 1.6 * Math.sin(time * 1.1), 0.16 + 0.06 * Math.sin(time * 0.9));
  if (!youIn) at(ctx, V.glassfront(), x, y);
  splash(ctx, map, q, u, time);
}
function splash(ctx, map, q, u, time) {
  if (u < 1.5) {
    const big = clamp(q.fell / 700, 0.35, 1.2);
    const y = teaLevel(map);
    for (const k of [0, 0.16, 0.34]) if (u > k) ringAt(ctx, q.x, y, clamp((u - k) / 1.1, 0, 1), 130 * big, 1);
    // a crown of tea
    if (u < 0.7) {
      const k = Math.sin((u / 0.7) ** 0.7 * Math.PI);
      const w = 46 * big * (0.7 + 0.5 * u);
      // the far side of it, then the near side: round tongues of tea, a bead flung off each
      for (const [far, n, c, c2] of [[1, 6, TEA[3], TEA[2]], [0, 5, TEA[2], TEA[0]]]) {
        const tip = (i) => [q.x + ((i + 0.5) / n - 0.5) * 2 * w * 1.45, y - k * (far ? 64 : 46) * big * (0.75 + 0.35 * hash(i * 3 + far))];
        const dip = (i) => [q.x + (i / n - 0.5) * 2 * w, y - k * (far ? 26 : 14) * big];
        const l = [[q.x - w, y + 2]];
        for (let i = 0; i < n; i++) { const [tx, yy] = tip(i); l.push([tx - 4.5, yy + 5], [tx, yy], [tx + 4.5, yy + 5], i < n - 1 ? dip(i + 1) : [q.x + w, y + 2]); }
        ctx.fillStyle = rgba(c, 0.94); ctx.beginPath(); ctx.moveTo(...l[0]);
        for (let i = 1; i < l.length - 1; i++) ctx.quadraticCurveTo(...l[i], (l[i][0] + l[i + 1][0]) / 2, (l[i][1] + l[i + 1][1]) / 2);
        ctx.lineTo(...l[l.length - 1]); ctx.quadraticCurveTo(q.x, y + (far ? 2 : 14), ...l[0]); ctx.fill();
        ctx.strokeStyle = rgba(c2, 0.9); ctx.lineWidth = 1.8; ctx.stroke();
        for (let i = 0; i < n; i++) { const [tx, yy] = tip(i); const r = (far ? 3 : 3.8) * k; dot(ctx, tx, yy - 5 - 12 * u, r, r, c); dot(ctx, tx - r * 0.3, yy - 5 - 12 * u - r * 0.3, r * 0.3, r * 0.3, '#fffbe4'); }
      }
    }
    for (let i = 0; i < 22; i++) { const t = u - 0.02 * (i % 3); if (t < 0) continue; const vx = (i - 10.5) * 15 * big; const vy = (190 + 150 * hash(i * 3)) * big; const r = (2 + 3 * hash(i)) * (1 - u / 1.6); dot(ctx, q.x + vx * t, y - vy * t + 340 * t * t, r, r * 1.2, TEA[i % 3]); }
  }
  if (q.out && time - q.out.t >= 0 && time - q.out.t < 0.5) { const k = (time - q.out.t) / 0.5; for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU; dot(ctx, q.out.x + Math.cos(a) * (16 + 22 * k), q.out.y + Math.sin(a) * (20 + 22 * k), 2.6 * (1 - k), 2.6 * (1 - k), TEA[i % 2]); } }
}
// three clay animals. They've seen a lot of dives
function thePets(ctx, map, time) {
  const { x, y } = L.PETS;
  const q = diveOf(map, time);
  const u = since(q, time);
  const n = marks(q.fell);
  at(ctx, T.petTray(), x, y);
  T.PETS.forEach((dx, k) => {
    const w = clamp((u - 0.5 - k * 0.18) / 0.5, 0, 1) * (1 - ease((u - DIVE.gold + 3) / 3));
    const jump = u > 0.5 && u < 2.4 && q.fell >= 600 ? 9 * Math.abs(Math.sin((u - 0.5) * 6 - k * 0.6)) * (1 - (u - 0.5) / 1.9) : 0;
    const dip = 0.03 * Math.sin(time * 1.1 + k * 2) + 0.07 * rattle(x + dx * 2, y, time);
    const c = ease((u - 1 - k * 0.45) / 0.25) * (1 - ease((u - DIVE.cards - 1) / 0.4));
    if (c > 0.01) at(ctx, T.card(n[k]), x + dx, y - 34 - 16 * c - jump, 0.06 * Math.sin(time * 5 + k), c);
    if (w < 0.99) stand(ctx, T.pet(k, false), x + dx, y - 7 - jump, dip, 1);
    if (w > 0.01) { ctx.save(); ctx.globalAlpha *= w; stand(ctx, T.pet(k, true), x + dx, y - 7 - jump, dip, 1); ctx.restore(); const v = mod(time * 0.8 + k * 0.3, 1); star(ctx, x + dx - 8 + 16 * hash(k + Math.floor(time * 0.8 + k * 0.3)), y - 24, 5 * Math.sin(v * Math.PI) * w, 1); }
  });
}

// ---------- the cup that goes across ----------
const lineY = () => L.CUP.y - H.UPTO;
function theLine(ctx, map, time, see) {
  if (!L.CUP) return;
  const [f, t] = [L.of('flower'), L.of('tower')];
  const a = f ? f.x1 - 14 : L.CUP.x - 30;
  const b = t ? t.x + 14 : L.CUP.x1 + L.CUP.p.drift.dx + 30;
  if (!see(a, b)) return;
  const x = cupAt(map) + L.CUP.w / 2;
  for (const p of [a, b]) stand(ctx, H.post(H.UPTO), p, L.CUP.y);
  const l = [[a, lineY()], [x, lineY() + 5], [b, lineY()]];
  line(ctx, l, '#9c8468', 3.4); line(ctx, l, '#e4cfa8', 1.8);
}
function theCup(ctx, map, time) {
  const x = cupAt(map);
  const y = L.CUP.y;
  at(ctx, H.wheel(), x + L.CUP.w / 2, lineY() + 5, x * 0.1);
  at(ctx, H.hanger(L.CUP.w), x, y);
  at(ctx, H.cupBack(L.CUP.w), x, y);
  if (!inCup(map)) at(ctx, H.cupFront(L.CUP.w), x, y);
  for (let k = 0; k < 3; k++) { const u = mod(time * 0.9 + k / 3, 1); dot(ctx, x + L.CUP.w * (0.3 + 0.2 * k), y + H.CUP.foot + 13 + 40 * u * u, 1.5, 2.4, rgba(TEA[2], 1 - u)); }
}

// ---------- what's in the air ----------
let WORDS = { key: null, list: [] };
const words = (map) => {
  if (WORDS.key !== L.key) WORDS = { key: L.key, list: [...thingsOf(map).flatMap((t) => (t.signs ?? []).map(([a, b, c, d]) => [t.x + a, t.y + b, t.x + c, t.y + d])), ...Object.values(L.DOORS).map((d) => [d.x - 66, d.y - 180, d.x + 66, d.y - 112])] };
  return WORDS.list;
};
export function drawPotLife(ctx, map, cam, width, height, time) {
  if (!isHere(map)) return;
  use(map);
  const night = map.night ?? 0;
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  // the steam that lies in the hollow
  const go = phase(map, 'tea:low', time, map.live?.wind ? 26 : 7);
  if (cam.y + height > L.GY - 70) for (let k = 0; k < 5; k++) { const x = cam.x + mod((k * (width + 300)) / 5 + go - cam.x, width + 300) - 150; glow(ctx, x, L.groundY(x) - 8 + 4 * Math.sin(time * 0.5 + k), 130, '#f6fbf2', 0.34 * (1 - 0.6 * night), 20); }
  // loose leaves, a few
  const b = windy(map, time);
  for (let k = 0; k < 8; k++) {
    const u = mod(phase(map, `tea:leaf${k}`, time, 0.05 + 0.02 * hash(k) + 0.1 * b) + hash(k * 3.1), 1);
    const x = cam.x + mod(k * 97 + 140 * u * (0.4 + b) + 22 * Math.sin(u * 14 + k) - cam.x * 1, width);
    const y = cam.y - 10 + (height + 20) * u;
    if (words(map).some(([x0, y0, x1, y1]) => x > x0 - 6 && x < x1 + 6 && y > y0 - 6 && y < y1 + 6)) continue;
    const r = time * 1.6 + k * 2;
    dot(ctx, x, y, 4, 0.8 + 1.4 * Math.abs(Math.sin(r)), rgba(LEAF[1 + (k % 3)], 0.9 * Math.min(1, u * 8, (1 - u) * 8)), r * 0.6);
  }
  ctx.restore();
}

// ---------- in front of you ----------
export function drawPotFront(ctx, map, cam, width, height, time) {
  if (!isHere(map)) return;
  use(map);
  const night = map.night ?? 0;
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  if (L.CUP && inCup(map)) {
    const x = cupAt(map);
    at(ctx, H.cupFront(L.CUP.w), x, L.CUP.y);
    if (night > 0.02) { ctx.save(); ctx.globalAlpha *= 0.42 * night; at(ctx, H.cupShade(L.CUP.w), x, L.CUP.y); ctx.restore(); }
  }
  const q = live(map, time).v.dive;
  if (q?.in && L.GLASS) {
    const { x, y } = L.GLASS;
    const ty = teaLevel(map);
    const you = map.live.you;
    teaBody(ctx, x, y, ty + 4, 0.52);
    if (you && you.y - 16 > ty) for (let k = 0; k < 6; k++) { const u = mod(time * 1.1 + k / 6, 1); const yy = you.y - 30 - 46 * u; if (yy < ty + 4) continue; ctx.strokeStyle = rgba('#fffbe4', 0.95 * (1 - u)); ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(you.x + (k - 2.5) * 5 + 3 * Math.sin(u * 9 + k), yy, 1.6 + 2.6 * hash(k), 0, TAU); ctx.stroke(); }
    ctx.save(); ctx.globalAlpha *= 1 - 0.4 * night; at(ctx, V.glassfront(), x, y); ctx.restore();
  }
  if (night > 0.02) {
    const light = (x, y, r, c, a) => { if (vis(cam, width, x - r, x + r)) glow(ctx, x, y, r, c, a * night); };
    for (const l of L.LAMPS) light(l.x, l.y, l.art === 'glass' ? 150 : 72, l.c, (l.art === 'glass' ? 0.24 : 0.34) * (0.94 + 0.06 * Math.sin(time * 5 + l.x)));
    for (const k of L.KETTLES) light(k.x, k.y - 8, 34, '#ff9c58', 0.4);
    for (const b of L.BLOOMS) light(b.x, b.y - 32, 46, ['#ffd470', '#ff9cc8', '#c8a4ff'][b.k], 0.34);
    if (L.POT) light(L.POT.x + V.POT.window[0], L.POT.y + V.POT.window[1], 54, '#ffd890', 0.4);
  }
  ctx.restore();
}
