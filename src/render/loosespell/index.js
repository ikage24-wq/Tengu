// Moonleaf Grove (remade from scratch 2026-12-16, docs/remakes/moonleaf-grove.md; data/maps/grove.js, `painted:
// 'loosespell'`). A mage town where no spell ever quite switches off.
//   drawLooseBack       the far view (back.js; scenery.js)
//   drawLooseGround     the library tree, the house that went up, the Moon Tree, the tower, the Starchime, every ledge
//   drawLooseStreet     the houses, the things along the lane, the floor (town.js drawStreet)
//   drawLooseLife       the loose candles, books flying home, the sweeping broom, the can, falling leaves
//   drawLooseFront      over the night's shade: flames and what they light
//   drawLooseTrunkOver  the Moon Tree's trunk drawn over Fawnelle as she hides behind it (scene.js)
// The still parts are painted once (bossart/kit.js pieces: wood, town). Every position is read from the map (layout.js), so
// whatever the studio moves, this draws there.
import { paintAhead, drawPlanted } from '../bossart/kit.js';
import { driftOffset } from '../../world/physics.js';
import { vis, live, remember, blank, toward, near, windy, brush, thrown, line, dot, steam, star, ringAt } from '../livekit.js';
import { layoutOf, thingsOf, ringOf, TRUNK_HALF } from './layout.js';
import { drawFar, farPieces } from './back.js';
import { TAU, lerp, clamp, cr, rgba, hash, at, stand, drop, glow, own, LIT, DARK, SOIL, MOSS, GOLD, PLUM, ROSE, CREAM, TEAL } from './paint.js';
import { STREAM, ground, CROWN_R, CROWN_LEAVES, crown, turning, fallen, moontrunk, carving, HOLLOW, bough, LIMB_FOOT, limbs, scarf, scarfend, LOST, lost, perch, crest, lantern, library, row, bookstep, page, flier, broom, stop, saucer, teacup, SPOUT, teapot, cushion, dream, mobile, starchime, landing, chime, ladder, vine, beam, cord, candle, WICK, net, besom, wing, woodPieces } from './wood.js';
import { COUNT_AT, countboard, countnum, YUZU_DOORS, YUZU_TAIL, yuzuhouse, yuzudoor, foxtail, namesign, NIM_WICK, nimshop, nimsign, clump, uphouse, stillup, peg, partyboard, note, DIAL_MOON, dial, rune, stove, spoon, bench, tool, GLOBE, capsule, TOWER_WINDOW, magetower, towername, HAT_TIP, hat, hattip, brim, bed, can, runestone, CELESTE_CHIMNEY, celestehouse, quilt, scope, rack, WAY_NAME, twotrees, through, wayname, starring, townPieces } from './town.js';

const isHere = (map) => map?.look?.painted === 'loosespell';
let L = null;
const use = (map) => { L = layoutOf(map); };
const mod = (v, n) => ((v % n) + n) % n;
const ease = (u) => { const q = clamp(u, 0, 1); return q * q * (3 - 2 * q); };

// ---------- the moon ----------
// How far round the Moon Tree is: 0 new, half a turn full, and on to new again. It lingers at each.
export const CYCLE = 96;
export const moonAt = (time) => { const u = mod(time / CYCLE + 0.3, 1); return u * TAU - 0.42 * Math.sin(u * TAU * 2); };
export const litOf = (a) => (1 - Math.cos(a)) / 2;
// the lit part's two edges at height y (both -1..1): the limb, and the line the leaves are turning over along
const edgesAt = (a, y) => { const s = Math.sqrt(Math.max(0, 1 - y * y)); return a <= Math.PI ? [Math.cos(a) * s, s] : [-s, -Math.cos(a) * s]; };
function litPath(ctx, a, r, wob) {
  ctx.beginPath();
  const N = 80;
  for (let i = 0; i <= N; i++) { const y = -1 + (2 * i) / N; const [e] = edgesAt(a, y); ctx.lineTo(e * r + (a <= Math.PI ? wob(i) : 0), y * r); }
  for (let i = N; i >= 0; i--) { const y = -1 + (2 * i) / N; const [, e] = edgesAt(a, y); ctx.lineTo(e * r + (a <= Math.PI ? 0 : wob(i)), y * r); }
  ctx.closePath();
}

// ---------- where things are just now ----------
export const broomAt = (map) => { const { BROOM } = layoutOf(map); return BROOM.mid + (BROOM.p.drift ? driftOffset(BROOM.p, map.clock ?? 0) : 0); };
// on ledge `p` (ledges that ride carry their own offset)
const onto = (map, p, dx = 0) => { const you = map.live?.you; return Boolean(you) && you.x > p.x + dx && you.x < p.x + p.w + dx && Math.abs(you.y - p.y) < 3; };
// a shiver that dies down since somebody last landed on ledge `p`
function tread(map, key, p, time) {
  const v = live(map, time).v;
  const q = v[`t:${key}`] ?? (v[`t:${key}`] = { on: false, t: -99 });
  const on = onto(map, p);
  if (on && !q.on) q.t = time;
  q.on = on;
  const u = time - q.t;
  return u > 4 || u < 0 ? 0 : Math.sin(u * 8) * Math.exp(-u * 1.6);
}

// The loose candles: each has somewhere it likes to be. Keep still and the near ones come to have a look at you; run, and
// they scatter.
const CLEAR = 46;
let CANDLES = { key: null, list: [] };
function candleHomes(map) {
  if (CANDLES.key === L.key) return CANDLES.list;
  const solid = [L.COUNT, L.YUZU, L.STOVE, L.SHOP, L.BOARD, L.DIAL, L.BENCH, L.TOWER, L.CELESTE, L.GACHA, L.RACK, ...Object.values(L.DOORS).filter((d) => d.kind === 'twotrees')].filter(Boolean).map((o) => o.x).concat((map.npcs ?? []).map((n) => n.x));
  const list = [];
  for (let x = 170; x < L.WIDTH - 150; x += 12) {
    if (solid.some((s) => Math.abs(s - x) < CLEAR + (s === L.SHOP?.x || s === L.YUZU?.x || s === L.TOWER?.x ? 34 : 0)) || L.ROPES.some((r) => Math.abs(r.x - x) < 24)) continue;
    if (list.length && x - list.at(-1).x < 190 + 60 * hash(list.length * 2.3)) continue;
    const k = list.length;
    list.push({ x, y: L.groundY(x) - 74 - 34 * hash(k * 3.1), k });
  }
  return (CANDLES = { key: L.key, list }).list;
}
// every name and notice on the lane, so nothing that drifts ever stops in front of one
let WORDS = { key: null, list: [] };
const words = (map) => (WORDS.key === L.key ? WORDS.list : (WORDS = { key: L.key, list: [...thingsOf(map).flatMap((t) => (t.signs ?? []).map(([a, b, c, d]) => [t.x + a, t.y + b, t.x + c, t.y + d])), ...Object.values(L.DOORS).map((d) => [d.x - 104, d.y - WAY_NAME - 16, d.x + 104, d.y - WAY_NAME + 16])] }).list);
function stepCandles(map, time) {
  const s = live(map, time);
  const list = candleHomes(map);
  const C = (s.candles?.key === L.key ? s.candles : (s.candles = { key: L.key, t: time, p: list.map((h) => ({ x: h.x, y: h.y, vx: 0, vy: 0 })) }));
  const dt = clamp(time - C.t, 0, 0.05);
  C.t = time;
  const you = s.you;
  const q = (s.pace ??= { x: you?.x ?? 0, v: 0, still: 0 });
  if (you && dt > 0) { q.v = lerp(q.v, Math.abs(you.x - q.x) / dt, 0.2); q.x = you.x; q.still = q.v < 12 ? q.still + dt : 0; }
  // (the three nearest come over, once you've stood a second)
  const come = you && q.still > 1 ? list.map((h, i) => [Math.hypot(h.x - you.x, h.y - you.y + 40), i]).filter(([d]) => d < 230).sort((a, b) => a[0] - b[0]).slice(0, 3).map((e) => e[1]) : [];
  list.forEach((h, i) => {
    const p = C.p[i];
    let [tx, ty] = [h.x + 12 * Math.sin(time * 0.5 + h.k * 1.9), h.y + 5 * Math.sin(time * 0.9 + h.k * 2.7)];
    const n = come.indexOf(i);
    let k = 1.6;
    if (n >= 0) { const a = -Math.PI / 2 + [0.95, -0.95, 0][n] + 0.14 * Math.sin(time * 0.8 + n); tx = you.x + Math.cos(a) * 58; ty = you.y - 34 + Math.sin(a) * (n === 2 ? 50 : 44); k = 1.3; }
    for (const [x0, y0, x1, y1] of words(map)) if (tx > x0 - 26 && tx < x1 + 26 && ty > y0 - 26 && ty < y1 + 30) ty = y0 - 28;
    p.vx += ((tx - p.x) * k - p.vx * 2.4) * dt;
    p.vy += ((ty - p.y) * k - p.vy * 2.4) * dt;
    if (you && q.v > 60) { const [dx, dy] = [p.x - you.x, p.y - (you.y - 24)]; const d = Math.hypot(dx, dy) || 1; if (d < 70) { const f = (1 - d / 70) * 900 * dt; p.vx += (dx / d) * f; p.vy += ((dy / d) * 0.7 - 0.5) * f; } }
    p.vx = clamp(p.vx, -190, 190); p.vy = clamp(p.vy, -150, 150);
    p.x += p.vx * dt; p.y += p.vy * dt;
  });
  return C.p;
}
const candlesNow = (map) => (map.live?.candles?.key === L.key ? map.live.candles.p : []);
function flame(ctx, x, y, r, time, seed, lean = 0) {
  const f = 1 + 0.14 * Math.sin(time * 11 + seed * 3) + 0.08 * Math.sin(time * 17.3 + seed);
  const tip = clamp(-lean * 0.05, -r * 1.4, r * 1.4) + 0.7 * Math.sin(time * 7 + seed);
  const drop1 = (k, c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x + tip, y - r * 2.7 * f * k); ctx.bezierCurveTo(x + tip * 0.5 + r * 0.7 * k, y - r * 1.4 * k, x + r * k, y - r * 0.9 * k, x + r * 0.8 * k, y - r * 0.25 * k); ctx.bezierCurveTo(x + r * 0.5 * k, y + r * 0.4 * k, x - r * 0.5 * k, y + r * 0.4 * k, x - r * 0.8 * k, y - r * 0.25 * k); ctx.bezierCurveTo(x - r * k, y - r * 0.9 * k, x + tip * 0.5 - r * 0.7 * k, y - r * 1.4 * k, x + tip, y - r * 2.7 * f * k); ctx.fill(); };
  glow(ctx, x, y - r, r * 6.4, '#ffcf80', 0.5);
  drop1(1.2, rgba('#f0906c', 0.8));
  drop1(1, GOLD[2]);
  drop1(0.62, GOLD[0]);
}

// ---------- the far view ----------
export function drawLooseBack(ctx, t, cam, width, height, time, layerY, air, map) {
  if (!isHere(map)) return;
  use(map);
  drawFar(ctx, cam, width, height, time, map, L);
}

// after dark: holes in the night where there's light to read by (screen coordinates)
function bright(map, cam, width, time) {
  const out = [];
  const hole = (x, y, r, k = 1) => { if (vis(cam, width, x - r, x + r)) out.push({ x: x - cam.x, y: y - cam.y, r, hole: k, glow: false }); };
  const say = (x, y, half, r) => { for (let q = -half + r * 0.6; q <= half - r * 0.5; q += r * 0.8) hole(x + q, y, r, 0.78); };
  for (const p of candlesNow(map)) hole(p.x, p.y, 52, 0.7);
  for (const d of Object.values(L.DOORS)) { if (d.kind === 'twotrees') { say(d.x, d.y - WAY_NAME, 84, 21); hole(d.x, d.y - 50, 52, 0.7); } else { hole(d.x, d.y - 46, 52, 0.8); say(d.x, d.y - 116, 108, 19); } }
  if (L.COUNT) hole(L.COUNT.x, L.COUNT.y - 78, 64, 0.85);
  if (L.YUZU) { hole(L.YUZU.x, L.YUZU.y - 50, 62, 0.7); say(L.YUZU.x, L.YUZU.y - 72, 40, 18); }
  if (L.SHOP) { hole(L.SHOP.x + 14, L.SHOP.y - 36, 60, 0.8); say(L.SHOP.x, L.SHOP.y - 100, 66, 24); hole(L.SHOP.x, L.SHOP.y - 152, 40, 0.8); }
  if (L.STOVE) hole(L.STOVE.x, L.STOVE.y - 24, 42, 0.8);
  if (L.UPHOUSE) { hole(L.UPHOUSE.x + 16, L.UPHOUSE.y - 28, 46, 0.7); say(L.UPHOUSE.x, L.UPHOUSE.y + 92, 44, 19); }
  if (L.STOP) hole(L.STOP.x, L.STOP.y - 62, 36, 0.8);
  if (L.BOARD) hole(L.BOARD.x, L.BOARD.y - 58, 46, 0.8);
  if (L.DIAL) hole(L.DIAL.x, L.DIAL.y - 60, 36, 0.8);
  if (L.TREE && L.CREST) { const k = litOf(moonAt(time)); hole(L.TREE.x, crownY(), CROWN_R + 30, 0.5 + 0.45 * k); hole(L.TREE.x, L.TREE.y - 40, 190, 0.25 + 0.4 * k); hole(L.CREST.mid - 22, L.CREST.y - 50, 50, 0.8); }
  if (L.TOWER) { hole(L.TOWER.x, L.TOWER.y + TOWER_WINDOW[1], 46, 0.8); say(L.TOWER.x, L.TOWER.y - 79, 64, 19); }
  if (L.CELESTE) { hole(L.CELESTE.x, L.CELESTE.y - 30, 52, 0.7); say(L.CELESTE.x, L.CELESTE.y - 73, 44, 18); }
  if (L.RACK) hole(L.RACK.x, L.RACK.y - 84, 50, 0.8);
  if (L.GACHA) hole(L.GACHA.x, L.GACHA.y - 44, 38, 0.7);
  for (const p of L.CHIMES) hole(p.mid, p.y + 16, 50, 0.5);
  for (const p of L.DREAMS) hole(p.mid, p.y + 8, 56, 0.45);
  return out;
}
// the moon's middle: hung so the crest lies along its top
const crownY = () => (L.CREST ? L.CREST.y + CROWN_R : L.TREE.y - 580);

// ---------- behind the lane ----------
export function drawLooseGround(ctx, map, cam, width, time) {
  if (!isHere(map)) return;
  use(map);
  live(map, time);
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  const see = (x0, x1) => vis(cam, width, x0, x1);
  map.skyLights = (map.night ?? 0) > 0.02 ? bright(map, cam, width, time) : null;
  for (const f of fizzes()) if (see(f[0] - 80, f[0] + 80)) fizz(ctx, f[0], f[1], f[2], time, f[3]);
  if (L.LIBRARY && L.SHELF && see(L.LIBRARY.x - 190, L.LIBRARY.x + 200)) theLibrary(ctx, map, time);
  if (L.UPHOUSE && L.PORCH && see(L.PORCH.x - 40, L.PORCH.x + L.PORCH.w + 40)) theUphouse(ctx, map, time);
  if (L.TREE && see(L.TREE.x - 370, L.TREE.x + 370)) theMoonTree(ctx, map, time);
  if (L.TOWER && L.BRIM && see(L.TOWER.x - 190, L.TOWER.x + 190)) theTower(ctx, map, time);
  if (L.CHIME && L.CHIMES.length && see(L.CHIME.x - 210, L.CHIME.x + 210)) theChime(ctx, map, time);
  L.BOOKS.forEach((p, i) => {
    if (!see(p.x - 20, p.x + p.w + 20)) return;
    const t = tread(map, `book${i}`, p, time);
    at(ctx, bookstep(p.w, i), p.mid, p.y);
    for (const d of [-1, 1]) at(ctx, page(d), p.mid + d * 7, p.y + 3, -d * (0.09 + 0.07 * Math.sin(time * 1.7 + i * 2 + d) + 0.3 * Math.abs(t)), 1, 1);
    sparks(ctx, p.mid, p.y + 22, p.w * 0.7, time, i);
  });
  L.SAUCERS.forEach((p, i) => { if (see(p.x - 30, p.x + p.w + 30)) { stand(ctx, teacup(i), p.mid + (i === 1 ? -20 : 18), p.y, 0.05 * tread(map, `sau${i}`, p, time), i === 1 ? -1 : 1, 1); at(ctx, saucer(p.w, i), p.mid, p.y); sparks(ctx, p.mid, p.y + 22, p.w * 0.6, time, i + 5); steam(ctx, p.mid + (i === 1 ? -20 : 18), p.y - 21, time, { n: 3, rise: 22, speed: 0.4, r0: 1.4, r1: 4, a: 0.6, seed: i * 0.3 }); } });
  L.DREAMS.forEach((p, i) => {
    if (!see(p.x - 30, p.x + p.w + 30)) return;
    for (const [u, k] of [[-0.3, i], [0.3, i + 1]]) at(ctx, mobile(k), p.mid + u * p.w, p.y + 27, 0.1 * Math.sin(time * 1.1 + i * 2 + u * 9) + 0.26 * brush(map, `mob${i}${k}`, p.mid + u * p.w, time, 22), 0.82);
    at(ctx, dream(p.w, i), p.mid, p.y);
  });
  for (const r of L.ROPES) {
    if (!see(r.x - 24, r.x + 24)) continue;
    const l = r.bottom - r.top;
    const pc = r.ladder ? ladder(l) : L.CREST && Math.abs(r.top - L.CREST.y) < 4 ? beam(l) : L.CHIMES.some((p) => Math.abs(p.y - r.top) < 4 && r.x > p.x && r.x < p.x + p.w) ? cord(l) : vine(l);
    at(ctx, pc, r.x, r.top + 1);
  }
  if (L.BROOM) { const x = broomAt(map); if (see(x - 130, x + 110)) theBroom(ctx, map, time, x); }
  ctx.restore();
}
// what's holding a floating thing up: a little of it keeps falling off
function sparks(ctx, x, y, w, time, seed, n = 4) {
  for (let k = 0; k < n; k++) { const u = mod(time * 0.5 + k / n + hash(seed + k), 1); const px = x + w * (hash(seed * 3 + k + Math.floor(time * 0.5 + k / n + hash(seed + k))) - 0.5); star(ctx, px, y + 16 * u, 2.6 * Math.sin(Math.PI * u), 0.9 * (1 - u), k % 2 ? '255,236,168' : '190,232,255'); }
}

// Books flying home: out from under the leaves on the east side, round, and down into the gap they left.
const FLY = 9;
export const flightOf = (time, k) => { const u = mod(time / FLY + k / 3, 1); return { u, n: Math.floor(time / FLY + k / 3) }; };
function theLibrary(ctx, map, time) {
  const { x, y } = L.LIBRARY;
  const S = L.SHELF;
  stand(ctx, library(Math.round(y - S.y), S.w, S.x - x), x, y);
  // the rows shuffle along whenever one gets in
  const home = [0, 1, 2].map((k) => flightOf(time, k)).reduce((m, f) => Math.max(m, f.u < 0.12 ? Math.sin((f.u / 0.12) * Math.PI) : 0), 0);
  const t = tread(map, 'shelf', S, time);
  const half = Math.round((x - 36 - S.x - 8) / 2) * 2;
  const east = Math.round((S.x + S.w - x - 40 - 22) / 2) * 2;
  if (half > 20) at(ctx, row(1, half), S.x + 4, S.y + 0.5, 0.012 * t);
  if (east > 20) at(ctx, row(2, east), x + 38 + 3 * home, S.y + 0.5, -0.012 * t);
  for (const l of [[-92, -96, 15], [98, -112, 22]]) at(ctx, lantern(l[2]), x + l[0], S.y + l[1], 0.07 * Math.sin(time * 0.9 + l[0]));
}
function theFliers(ctx, map, time) {
  if (!L.LIBRARY || !L.SHELF) return;
  const S = L.SHELF;
  for (let k = 0; k < 3; k++) {
    const { u, n } = flightOf(time, k);
    // out from the shelf's east end, a wide loop over the lane, home again
    const pts = [[S.x + S.w - 16, S.y - 16], [S.x + S.w + 60, S.y - 70], [S.x + S.w + 180 + 60 * hash(n), S.y - 20 - 60 * hash(n * 3)], [S.x + S.w + 70, S.y + 110 + 40 * hash(n * 5)], [S.x - 90, S.y + 50], [S.x - 130, S.y - 60], [S.x + 30, S.y - 96], [S.x + S.w - 30, S.y - 60], [S.x + S.w - 16, S.y - 16]];
    const c = cr(pts, false, 10);
    const f = ease(u) * (c.length - 1.001);
    const i = Math.floor(f);
    const [x, y] = [lerp(c[i][0], c[i + 1][0], f - i), lerp(c[i][1], c[i + 1][1], f - i)];
    const dir = c[i + 1][0] >= c[i][0] ? 1 : -1;
    const beat = Math.abs(Math.sin(time * 8 + k * 2)) * Math.min(1, Math.sin(Math.PI * u) * 5);
    const bob = 3 * Math.sin(time * 8 + k * 2 + 1.2) * Math.min(1, Math.sin(Math.PI * u) * 5);
    ctx.save();
    ctx.translate(x, y + bob);
    ctx.rotate(dir * 0.14);
    for (const d of [-1, 1]) { ctx.save(); ctx.rotate(d * -0.9 * (beat - 0.4)); at(ctx, flier(mod(n * 3 + k, 7), d), 0, 0, 0, 0.5 + 0.5 * Math.max(0.2, beat), 1); ctx.restore(); }
    ctx.restore();
    for (let q = 1; q < 5; q++) { const g = c[Math.max(0, i - q * 2)]; star(ctx, g[0], g[1] + 4, 2.4 - q * 0.4, 0.8 - q * 0.15, '255,236,168'); }
  }
}

// the house that went up, the ground it took with it, and everything people have tied to it since
function theUphouse(ctx, map, time) {
  const { x, y } = L.UPHOUSE;
  const P = L.PORCH;
  const tug = tread(map, 'porch', P, time);
  for (const [dx, px] of [[-58, -70], [88, 84]]) {
    const gx = x + px;
    const gy = L.groundY(gx);
    const top = y + 38;
    const sag = 7 * Math.sin(time * 0.7 + dx) + 10 * tug;
    const c = cr([[x + dx, top], [x + (dx + px) / 2 + sag * 0.6, (top + gy) / 2 - 40], [x + (dx + px) / 2 + 4 + sag, (top + gy) / 2 + 50], [gx, gy - 8]], false, 8);
    line(ctx, c, own(CREAM[3]), 3.8); line(ctx, c, CREAM[3], 2.2); line(ctx, c.map(([a, b]) => [a - 0.6, b]), CREAM[0], 0.8);
    stand(ctx, peg(), gx, gy);
  }
  // crumbs of the hill, going round with it
  for (let k = 0; k < 5; k++) { const a = time * 0.16 + (k / 5) * TAU; const z = Math.sin(a); if (z > 0) continue; const [bx, by] = [P.mid + Math.cos(a) * (P.w * 0.56), y + 50 + z * 10 + 4 * Math.sin(time + k)]; dot(ctx, bx, by, 4 + k % 3, 3.2 + k % 2, own(SOIL[0])); dot(ctx, bx, by, 3 + k % 3, 2.2 + k % 2, SOIL[0]); }
  stand(ctx, uphouse(), x, y);
  steam(ctx, x + 33, y - 110, time, { n: 5, rise: 46, speed: 0.22, r0: 3, r1: 9, a: 0.75, sway: 7 });
  at(ctx, clump(P.w), P.mid, y);
  for (let k = 0; k < 5; k++) { const a = time * 0.16 + (k / 5) * TAU; const z = Math.sin(a); if (z <= 0) continue; const [bx, by] = [P.mid + Math.cos(a) * (P.w * 0.56), y + 50 + z * 10 + 4 * Math.sin(time + k)]; dot(ctx, bx, by, 4.6 + k % 3, 3.6 + k % 2, own(SOIL[1])); dot(ctx, bx, by, 3.6 + k % 3, 2.6 + k % 2, SOIL[1]); dot(ctx, bx - 1, by - 1.6, 1.8, 0.9, MOSS[1]); }
  at(ctx, stillup(), x, y + 70, 0.05 * Math.sin(time * 0.9) + 0.06 * tug);
  sparks(ctx, P.mid, y + 72, P.w * 0.6, time, 9, 8);
  if (L.STOP) stand(ctx, stop(), L.STOP.x, L.STOP.y, 0.02 * tug);
}

// Its leaves are silver on one side and dark on the other, and they turn over a few at a time, from one edge to the other.
function theMoonTree(ctx, map, time) {
  const { x, y } = L.TREE;
  const cy = crownY();
  const a = moonAt(time);
  const k = litOf(a);
  const top = cy + CROWN_R - 34;
  const h = Math.round(y - top);
  const w = windy(map, time);
  glow(ctx, x, cy, 330, '#cfe4ff', 0.12 + 0.34 * k);
  orbit(ctx, time, -1);
  const arms = L.BOUGHS.map((b) => { const d = b.mid < x ? -1 : 1; return [bough(b.w, d, Math.round(d > 0 ? b.x - x - 4 : x - b.x - b.w - 4)), b.x + b.w / 2, b.y]; });
  for (const b of arms) at(ctx, ...b);
  drop(ctx, moontrunk(h), x, top, h);
  // the eight moons carved up it: the one it is now is lit
  carvings(ctx, time);
  // one of Nim's candles lives in the hollow
  { const [hx, hy] = [x + HOLLOW[0], top + h * HOLLOW[1] + 9]; ctx.save(); ctx.translate(hx, hy); ctx.scale(0.62, 0.62); flame(ctx, 0, WICK[1], 4.4, time, 2); at(ctx, candle(1), 0, 0); ctx.restore(); }
  for (const b of L.BOUGHS) for (const [i, u] of [0.2, 0.52, 0.8].entries()) { const lx = b.x + u * b.w; if (L.ROPES.some((r) => Math.abs(r.x - lx) < 26)) continue; const d = Math.abs(lx - x) / 260; at(ctx, lantern([16, 26, 12][i]), lx, b.y + lerp(34, 8, d), 0.07 * Math.sin(time * 1.1 + lx) + 0.3 * brush(map, `lan${b.x}${i}`, lx, time, 22) + 0.2 * w * Math.sin(time * 2.4 + i)); }
  // the moon
  const R = CROWN_R + 3;
  ctx.save();
  ctx.translate(x, cy);
  ctx.rotate(0.012 * w * Math.sin(time * 1.6));
  at(ctx, crown(false), 0, 0);
  if (k > 0.004) {
    ctx.save();
    litPath(ctx, a, CROWN_R + 22, (i) => (a <= Math.PI ? -10 : 10) * Math.sqrt(Math.abs(Math.sin((i / 4) * Math.PI))));
    ctx.clip();
    at(ctx, crown(true), 0, 0);
    ctx.restore();
  }
  // the ones turning over just now
  if (k > 0.004 && k < 0.996) for (const [n, [lx, ly, s, la]] of CROWN_LEAVES.entries()) {
    if (n % 2) continue;
    const [gx, gy] = [lx + Math.cos(la) * s * 0.9, ly + Math.sin(la) * s * 0.9];
    const e = edgesAt(a, clamp(gy / R, -1, 1))[a <= Math.PI ? 0 : 1] * R;
    const d = clamp((gx - e) / 34, -1, 1);
    if (Math.abs(d) === 1) continue;
    at(ctx, turning(a <= Math.PI ? d > 0 : d < 0), gx, gy, la - Math.PI / 2, (Math.max(0.1, Math.sin((Math.abs(d) * Math.PI) / 2)) * s) / 12, s / 12);
  }
  // and a glint runs over whichever are silver, like the light on water
  for (let i = 0; i < CROWN_LEAVES.length; i += 4) {
    const [lx, ly] = CROWN_LEAVES[i];
    const [e0, e1] = edgesAt(a, clamp(ly / R, -1, 1));
    const g = Math.max(0, Math.sin(time * 1.5 - lx * 0.024 - ly * 0.016 + hash(i) * 1.4)) ** 6;
    if (g > 0.08 && lx > e0 * R + 12 && lx < e1 * R - 12) star(ctx, lx, ly, 3.5 + 5 * g, g, '255,255,255');
  }
  const ends = L.PERCHES.map((p) => [Math.round(p.mid - x), Math.round(p.y - cy)]);
  if (ends.length) { ctx.save(); ctx.beginPath(); ctx.rect(-220, -220, 440, 220 + LIMB_FOOT); ctx.clip(); at(ctx, limbs(ends), 0, 0); ctx.restore(); }
  ctx.restore();
  for (const p of L.PERCHES) at(ctx, perch(p.w), p.mid, p.y);
  if (L.CREST) at(ctx, crest(L.CREST.w), L.CREST.mid, L.CREST.y);
  at(ctx, scarfend(), x + 22, cy + LIMB_FOOT + 10, 0.07 * Math.sin(time * 1.3) - 0.12 * w * Math.sin(time * 2.6) - 0.04);
  at(ctx, scarf(), x, cy + LIMB_FOOT);
  orbit(ctx, time, 1);
}
// Everything that ever floated off, going round the moon: the far side of the ring first (`side` -1), then the near (1).
function orbit(ctx, time, side) {
  if (!L.CREST) return;
  for (let k = 0; k < LOST; k++) {
    const q = time * 0.17 + (k / LOST) * TAU;
    const z = Math.sin(q);
    if ((z > 0 ? 1 : -1) !== side) continue;
    const s = 0.86 + 0.2 * z;
    at(ctx, lost(k), L.CREST.mid + Math.cos(q) * 226, L.CREST.y - 10 + 50 * z + 22 * Math.cos(q) + 4 * Math.sin(time * 1.4 + k * 2), time * 0.5 * (k % 2 ? 1 : -1) + k, s, s);
  }
}

// Posy's last firework, from the last party. It goes up, it opens, it thinks better of it, folds itself up and comes back
// down; and then it goes up.
const FIZZ = 8;
const COLS = [['255,214,120', '#ffd678'], ['255,170,200', '#ffaac8'], ['150,236,236', '#96ecec']];
export const fizzAt = (time, seed) => { const u = mod(time / FIZZ + seed * 0.37, 1); const open = ease((u - 0.16) / 0.2) * (1 - ease((u - 0.66) / 0.2)); const up = ease(u / 0.16) * (1 - ease((u - 0.86) / 0.14)); return { u, open, up }; };
function fizz(ctx, x, y, r, time, seed) {
  const { u, open, up } = fizzAt(time, seed);
  const [c, hex] = COLS[seed % 3];
  const cy = y + (1 - up) * 90;
  const a = Math.min(1, up * 3);
  if (a < 0.02) return;
  glow(ctx, x, cy, r * 1.5, hex, 0.3 * open);
  if (open < 0.1) { for (let k = 0; k < 6; k++) dot(ctx, x + 2 * Math.sin(time * 9 + k), cy + (u < 0.5 ? 1 : -1) * k * 5, 2.8 - k * 0.4, 2.8 - k * 0.4, `rgba(${c},${a * (1 - k / 6)})`); return; }
  for (const [n, d, w] of [[5, 0.42, 2], [9, 1, 3]]) for (let k = 0; k < n; k++) {
    const q = (k / n) * TAU + d * 2 + seed + 0.5 * (1 - open);
    const fall = 9 * open * d * ease((u - 0.36) / 0.3);
    const [px, py] = [x + Math.cos(q) * r * d * open, cy + Math.sin(q) * r * d * open + fall];
    const tw = 0.65 + 0.35 * Math.sin(time * 7 + k * 2.3 + n);
    line(ctx, [[x + Math.cos(q) * r * d * open * 0.72, cy + Math.sin(q) * r * d * open * 0.72 + fall * 0.5], [px, py]], `rgba(${c},${0.45 * open})`, 1.6);
    dot(ctx, px, py, w * tw + 0.8, w * tw + 0.8, `rgba(${k % 4 ? c : '255,255,255'},${0.95 * a})`);
  }
}
// (it left four of them: one each side of the tower's hat, one each side of the Observatory's door)
const fizzes = () => [...(L.TOWER && L.BRIM ? [[L.TOWER.x + 158, L.BRIM.y - 108, 50, 0], [L.TOWER.x - 172, L.BRIM.y - 150, 44, 2]] : []), ...(L.CHIME && L.CHIMES.length ? [[L.CHIME.x - 196, Math.min(...L.CHIMES.map((p) => p.y)) - 58, 50, 1], [L.CHIME.x + 176, Math.min(...L.CHIMES.map((p) => p.y)) - 18, 56, 2]] : [])];

function theTower(ctx, map, time) {
  const { x, y } = L.TOWER;
  const B = L.BRIM;
  stand(ctx, magetower(Math.round(y - B.y)), x, y);
  at(ctx, towername(), x, y - 79, 0.012 * Math.sin(time * 0.8));
  // the hat nods off, and catches itself
  const u = mod(time, 7);
  const nod = 0.34 * ease(u / 4.6) * (1 - ease((u - 4.6) / 0.35)) + 0.06 * Math.sin(time * 1.2);
  const t = tread(map, 'brim', B, time);
  at(ctx, hattip(), x + HAT_TIP[0], B.y + HAT_TIP[1], nod + 0.2 * t);
  at(ctx, hat(), x, B.y, 0);
  // the stars on it won't keep still either
  for (let k = 0; k < 6; k++) { const a = time * 0.13 + k * 1.05; const v = 0.5 + 0.5 * Math.sin(time * 0.11 + k * 2.3); const hy = lerp(-30, -100, v); const half = lerp(48, 14, v); star(ctx, x - 4 * v + Math.sin(a) * half, B.y + hy, 5.4 * (0.75 + 0.25 * Math.sin(time * 2 + k)), 0.95, '255,232,150'); }
  at(ctx, brim(B.w), B.mid, B.y);
}

function theChime(ctx, map, time) {
  const { x, y } = L.CHIME;
  const top = Math.min(...L.CHIMES.map((p) => p.y));
  stand(ctx, starchime(Math.round(y - top), L.CHIMES.map((p) => [Math.round(p.mid - x), Math.round(p.y - y), p.w])), x, y);
  L.CHIMES.forEach((p, i) => {
    at(ctx, landing(p.w, i), p.mid, p.y);
    // step on one landing and its stars ring; then the next one's, then the next
    const r = L.CHIMES.reduce((m, o, j) => m + (j === i ? 1 : 0.5) * tread(map, `ch${j}`, o, time - 0.3 * Math.abs(i - j)), 0);
    for (const [k, u] of [0.14, 0.38, 0.62, 0.86].entries()) {
      const hx = p.x + u * p.w;
      if (Math.abs(hx - x) < 26 || L.ROPES.some((q) => Math.abs(q.x - hx) < 16)) continue;
      const a = 0.07 * Math.sin(time * 1.2 + k * 1.4 + i) + 0.34 * r * (k % 2 ? 1 : -1) + 0.3 * brush(map, `cs${i}${k}`, hx, time, 18);
      at(ctx, chime(k + i), hx, p.y + 10, a);
      const g = Math.max(Math.abs(r) * 1.4, Math.max(0, Math.sin(time * 0.8 + k * 2.1 + i * 1.3)) ** 24);
      if (g > 0.06) star(ctx, hx - Math.sin(a) * 28 + 4, p.y + 30, 8 * Math.min(1, g), Math.min(1, g));
    }
  });
}

// the broom line. Coming back it reverses, and says so.
function theBroom(ctx, map, time, x) {
  const p = L.BROOM;
  const c = mod((map.clock ?? 0) / (p.p.drift?.period ?? 13), 1);
  const v = Math.sin(c * TAU); // east 1, west -1
  for (let k = 0; k < 9; k++) { const u = mod(time * 0.9 + k / 9, 1); const s = v >= 0 ? -1 : -1; star(ctx, x + s * (p.w / 2 + 44 + 50 * u * Math.max(0.15, v)), p.y + 6 + 13 * (hash(k * 3 + Math.floor(time * 0.9 + k / 9)) - 0.5) + 10 * u, 4.4 * (1 - u), 0.95 * (1 - u), k % 2 ? '255,236,168' : '214,200,255'); }
  at(ctx, broom(p.w), x, p.y);
  glow(ctx, x + p.w / 2 + 24, p.y + 17, 24, '#ffe0a0', 0.5 + 0.1 * Math.sin(time * 5));
  if (v < -0.3) { const b = mod(time * 1.3, 1); if (b < 0.6) { const q = Math.sin((b / 0.6) * Math.PI); ctx.save(); ctx.globalAlpha *= q; at(ctx, beep(), x - p.w / 2 - 34, p.y - 24 - 5 * b, -0.06); ctx.restore(); dot(ctx, x - p.w / 2 - 1, p.y - 4, 3, 3, rgba('#f890b0', q)); } }
}
const beep = () => namesign('BEEP', 7);

// ---------- the lane ----------
export function drawLooseStreet(ctx, map, cam, width, time, hero = {}) {
  if (!isHere(map)) return false;
  use(map);
  remember(map, time, hero, map.groundY);
  stepCandles(map, time);
  paintAhead(ctx, map, cam, (g, c, w) => {
    const m = blank(map);
    for (const pc of [...farPieces(), ...woodPieces(), ...townPieces(), beep(), ...[0, 1, 2, 3, 4, 5, 6, 7].flatMap((k) => [carving(k, false), carving(k, true)]), namesign('YUZU'), namesign('CELESTE'), ...Object.values(L.DOORS).map((d) => wayname(d.label.toUpperCase())), ...[0, 1, 2, 3, 4, 5, 6].flatMap((k) => [flier(k, 1), flier(k, -1)])]) at(g, pc, 0, 0);
    drawLooseGround(g, m, c, w, 0);
    paintLane(g, m, c, w, 0);
  });
  paintLane(ctx, map, cam, width, time);
  return true;
}
const COUNTS = [14, 15, 14, 16, 17, 16, 18, 19, 18, 20, 21, 17];
export const runningNow = (time) => COUNTS[mod(Math.floor(time / 6.5), COUNTS.length)];

function paintLane(ctx, map, cam, width, time) {
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  const see = (x0, x1) => vis(cam, width, x0, x1);
  const seen = (o, r) => Boolean(o) && see(o.x - r, o.x + r);
  const night = map.night ?? 0;
  for (const d of Object.values(L.DOORS)) {
    if (!see(d.x - 130, d.x + 130)) continue;
    if (d.kind === 'twotrees') {
      stand(ctx, through(d.to === 'woods' ? 'woods' : 'ruins'), d.x, d.y);
      glow(ctx, d.x, d.y - 50, 58, d.to === 'woods' ? '#e8ffc8' : '#ffdcc8', 0.26 + 0.1 * Math.sin(time * 0.8), 70);
      for (let k = 0; k < 5; k++) { const u = mod(time * 0.07 + k / 5, 1); dot(ctx, d.x - 28 + 56 * hash(k + 3) + 6 * Math.sin(u * 8 + k), d.y - 8 - 92 * u, 1.6, 1.6, rgba('#fffbe0', 0.9 * Math.sin(Math.PI * u))); }
      stand(ctx, twotrees(), d.x, d.y);
      at(ctx, wayname(d.label.toUpperCase()), d.x, d.y - WAY_NAME, 0.012 * Math.sin(time * 0.8));
    } else {
      stand(ctx, starring(), d.x, d.y);
      for (let k = 0; k < 6; k++) { const a = time * 0.5 + (k / 6) * TAU; star(ctx, d.x + Math.cos(a) * 24, d.y - 44 + Math.sin(a) * 30, 3.4 + 1.6 * Math.sin(time * 3 + k), 0.9, '255,244,200'); }
      glow(ctx, d.x, d.y - 44, 70, '#fff0b8', 0.24 + 0.08 * Math.sin(time));
      at(ctx, wayname(d.label.toUpperCase()), d.x, d.y - 116, 0.01 * Math.sin(time * 0.8 + 1));
    }
  }
  if (seen(L.COUNT, 80)) {
    const { x, y } = L.COUNT;
    stand(ctx, countboard(), x, y);
    const u = mod(time / 6.5, 1);
    at(ctx, countnum(runningNow(time)), x + COUNT_AT[0], y + COUNT_AT[1], 0, 1 + 0.3 * Math.exp(-u * 26), (0.1 + 0.9 * ease(u * 16)) * (1 + 0.3 * Math.exp(-u * 26)));
  }
  if (seen(L.YUZU, 100)) theYuzus(ctx, map, time);
  if (seen(L.SHOP, 130)) theShop(ctx, map, time);
  if (seen(L.STOVE, 50)) {
    const { x, y } = L.STOVE;
    for (const [i, dx] of [-11, 0, 11].entries()) flame(ctx, x + dx, y - 1, [4.4, 5.6, 4.2][i], time, i * 2 + 1);
    const a = time * 1.7;
    const [sx, sz] = [Math.cos(a) * 9, Math.sin(a)];
    stand(ctx, stove(), x, y);
    at(ctx, spoon(), x + sx, y - 33 + sz * 1.6, 0.34 * Math.cos(a + 0.5));
    dot(ctx, x + sx, y - 32.4 + sz * 1.6, 5, 1.6, GOLD[1]);
    for (let k = 0; k < 4; k++) { const u = mod(time * 0.9 + k / 4, 1); const r = 2.6 * Math.sin(Math.PI * u); dot(ctx, x - 13 + 26 * hash(k + Math.floor(time * 0.9 + k / 4)), y - 33, r, r * 0.6, GOLD[0]); }
    steam(ctx, x, y - 38, time, { n: 5, rise: 44, speed: 0.42, r0: 2.4, r1: 8, a: 0.7, sway: 5, c: '#fff6e0', c2: '#e8d8f0' });
  }
  if (seen(L.BOARD, 60)) {
    const { x, y } = L.BOARD;
    stand(ctx, partyboard(), x, y);
    // the notes swap places, when you're not close enough to catch them
    const shy = near(map, x, y, 50, 60);
    const t = phase4(map, 'notes', time, shy ? 0 : 0.34);
    const n = Math.floor(t);
    const u = ease((t - n - 0.7) / 0.3);
    const slots = [[-20, -58], [0, -56], [20, -59], [-10, -39], [12, -38]];
    const [i, j] = [n % 5, (n + 1 + (n % 3)) % 5];
    const who = [0, 1, 2, 3, 4].map((k) => k);
    for (let s = 0; s < n % 60; s++) { const [p, q] = [(n - (n % 60) + s) % 5, ((n - (n % 60) + s) + 1 + ((n - (n % 60) + s) % 3)) % 5]; [who[p], who[q]] = [who[q], who[p]]; }
    slots.forEach(([sx, sy], k) => { const to = k === i ? slots[j] : k === j ? slots[i] : [sx, sy]; at(ctx, note(who[k]), x + lerp(sx, to[0], u), y + lerp(sy, to[1], u) - (k === i ? 9 : k === j ? -5 : 0) * Math.sin(Math.PI * u), 0.06 * Math.sin(time * 1.2 + k * 2) + (k === i || k === j ? 0.5 * Math.sin(Math.PI * u) : 0), 0.92); });
  }
  if (seen(L.DIAL, 60)) theDial(ctx, time);
  if (seen(L.BENCH, 70)) {
    const { x, y } = L.BENCH;
    stand(ctx, bench(), x, y);
    const b = mod(time * 1.6, 1);
    const hit = b < 0.3 ? ease(b / 0.3) : 1 - ease((b - 0.3) / 0.7);
    at(ctx, tool(0), x + 8, y - 36 + 5 * hit, -0.9 + 1.3 * hit, 0.9);
    if (b > 0.28 && b < 0.5) for (let k = 0; k < 4; k++) star(ctx, x + 16 + (k - 1.5) * 8 * (b - 0.2) * 5, y - 32 - 10 * (b - 0.28) * 5 * hash(k + 1), 3.4 * (0.5 - b) * 5, 0.9, '255,232,150');
    at(ctx, tool(1), x - 23, y - 38 + 2.5 * Math.sin(time * 1.4), 0.5 + 0.25 * Math.sin(time * 0.9), 0.9);
    at(ctx, tool(2), x - 4 + 10 * Math.sin(time * 1.1), y - 46 + 2 * Math.sin(time * 2.2), 2.7 + 0.2 * Math.cos(time * 1.1), 0.9);
  }
  if (seen(L.CUSHION, 60)) {
    const { x, y, art, w } = L.CUSHION;
    const u = thrown(map, art, x);
    const q = u < 1.4 ? Math.exp(-u * 4) * Math.cos(u * 15) : 0;
    stand(ctx, cushion(w), x, y, 0, 1 - 0.16 * q, 1 + 0.4 * q + 0.03 * Math.sin(time * 2));
    for (let k = 0; k < 6; k++) { const e = mod(time * 0.36 + k / 6, 1); star(ctx, x - 20 + 40 * hash(k * 3 + Math.floor(time * 0.36 + k / 6)), y - 18 - 76 * e, 3.4 * Math.sin(Math.PI * e), 0.8, '255,208,226'); }
  }
  if (seen(L.GARDEN, 90)) {
    const { x, y } = L.GARDEN;
    for (const s of [-1, 1]) stand(ctx, bed(38), x + s * 21.5, y);
  }
  theRing(ctx, map, time, see, night);
  if (seen(L.CELESTE, 110)) theCelestes(ctx, map, time);
  if (seen(L.GACHA, 60)) { const { x, y } = L.GACHA; stand(ctx, capsule(), x, y); globe(ctx, x + GLOBE[0], y + GLOBE[1], GLOBE[2], time); }
  if (seen(L.RACK, 80)) {
    const { x, y } = L.RACK;
    // asleep, breathing in turns; every so often one dreams it's flying
    stand(ctx, rack(), x, y);
    for (let k = 0; k < 5; k++) { const u = mod(time + k * 3.7, 18.5); const tw = u < 1.4 ? Math.sin(u * 24) * Math.sin((u / 1.4) * Math.PI) : 0; ctx.save(); ctx.translate(x - 32 + k * 16, y - 58); ctx.rotate(0.035 * Math.sin(time * 0.9 + k * 1.2) + 0.13 * tw); ctx.scale(0.86, 0.86 * (1 + 0.016 * Math.sin(time * 1.5 + k))); ctx.translate(0, 62); at(ctx, besom(k), 0, 0); ctx.restore(); }
  }
  const sky = Math.min(...L.TERRAIN.map((t) => t[1]));
  for (const [a, b] of L.SLICES) {
    if (!see(a - 20, b + 20)) continue;
    const y0 = Math.round(L.groundY(a));
    // (a good way past its own ends, so the moss in one stretch meets the next)
    const [p, q] = [a - 420, b + 420];
    const prof = [[p, L.groundY(p)], ...L.TERRAIN.filter(([x]) => x > p && x < q && x !== a && x !== b), [a, L.groundY(a)], [b, L.groundY(b)], [q, L.groundY(q)]].sort((m, n) => m[0] - n[0]).map(([x, y]) => [x - a, Math.round((y - y0) * 10) / 10]);
    const here = prof.filter(([x]) => x >= 0 && x <= b - a).map((e) => e[1]);
    at(ctx, ground(a, prof, b - a, Math.min(...here), L.H - y0 + 48, sky - y0), a, y0);
  }
  // the water, always going somewhere
  for (let k = Math.floor((cam.x - 60) / 46); k <= (cam.x + width + 60) / 46; k++) {
    const u = mod(time * (0.32 + 0.14 * hash(k * 1.7)) + hash(k * 3.3), 1);
    const x = k * 46 + 74 * u;
    const l = 8 + 12 * hash(k * 5);
    const yy = (q) => (L.groundY(q - 30) + L.groundY(q - 10) + L.groundY(q + 10) + L.groundY(q + 30)) / 4 + STREAM + 4 * Math.sin(q * 0.017) + 2 * Math.sin(q * 0.041) + 5 * (hash(k * 7) - 0.5);
    if (x < 0 || x > L.WIDTH || yy(x) > L.H + 4) continue;
    line(ctx, [[x - l, yy(x - l)], [x, yy(x)], [x + l, yy(x + l)]], rgba(k % 3 ? TEAL[1] : '#ffffff', 0.85 * Math.sin(Math.PI * u)), 1.9);
    if (k % 4 === 0) glow(ctx, x, yy(x), 20, '#8ce8f0', 0.5 * Math.sin(Math.PI * u), 12);
  }
  ctx.restore();
}
// a clock that only runs while it's let
const phase4 = (map, key, time, speed) => { const v = live(map, time).v; const q = v[`p:${key}`] ?? (v[`p:${key}`] = { v: 0, t: time }); q.v += clamp(time - q.t, 0, 0.1) * speed; q.t = time; return q.v; };

function theYuzus(ctx, map, time) {
  const { x, y } = L.YUZU;
  // the chimney's tail flicks; smoke out of the end of it
  const fl = mod(time, 5.2);
  const a = 0.08 * Math.sin(time * 1.3) + (fl < 1 ? 0.34 * Math.sin(fl * Math.PI * 3) * (1 - fl) : 0);
  const [tx, ty] = [x + YUZU_TAIL[0], y + YUZU_TAIL[1] + 8];
  steam(ctx, tx - 13 + 40 * a, ty - 40, time, { n: 4, rise: 34, speed: 0.3, r0: 2.4, r1: 7, a: 0.7, sway: 5, c: '#ffe8d8', c2: '#f4c8d0' });
  at(ctx, foxtail(), tx, ty, a);
  stand(ctx, yuzuhouse(), x, y);
  // the wrong doors: knock near one, and another one opens
  YUZU_DOORS.forEach(([dx, dy, w], i) => {
    const close = near(map, x + dx, y, 24, 40) && i < 2;
    const q = mod(time * 0.21 + i * 0.37, 1);
    const open = toward(map, `yd${i}`, close ? 0 : q < 0.28 ? 1 : 0, time, 3.4);
    at(ctx, yuzudoor(i), x + dx - w / 2, y + dy, 0, 1 - 0.74 * ease(open), 1);
  });
  at(ctx, namesign('YUZU'), x, y - 72, 0.025 * Math.sin(time * 1.1) + 0.1 * brush(map, 'yuzu', x, time, 40));
  for (const s of [-1, 1]) at(ctx, lantern(5), x + s * 27, y - 57, 0.08 * Math.sin(time * 1.2 + s) + 0.26 * brush(map, `yl${s}`, x + s * 27, time, 24), 0.7);
}

function theShop(ctx, map, time) {
  const { x, y } = L.SHOP;
  stand(ctx, net(), x + 92, y, 0.1);
  stand(ctx, nimshop(), x, y);
  flame(ctx, x + NIM_WICK[0] - 1, y + NIM_WICK[1] + 3, 8.4, time, 4);
  // and another one gets away, out of the door
  { const u = mod(time / 11, 1); if (u < 0.5) { const e = u / 0.5; const [cx, cy] = [x - 26 - 70 * e * e, y - 22 - 130 * ease(e) + 5 * Math.sin(time * 3)]; ctx.save(); ctx.globalAlpha *= Math.min(1, e * 8, (1 - e) * 5); ctx.translate(cx, cy); ctx.scale(0.8, 0.8); flame(ctx, 0, WICK[0], 4, time, 8, -40); at(ctx, candle(0), 0, 0, -0.12); ctx.restore(); } }
  at(ctx, nimsign(), x, y - 100, 0.01 * Math.sin(time * 0.9));
  // the bottles bubble
  for (let k = 0; k < 5; k++) { const u = mod(time * 0.6 + k / 5, 1); dot(ctx, x + [10, 22, 35, 46, 27][k], y - 38 - (k === 4 ? -16 : 0) - 8 * u, 1.1, 1.1, rgba('#ffffff', 0.9 * Math.sin(Math.PI * u))); }
  // a drip of wax on its way down (past the end of the sign)
  { const u = mod(time * 0.1, 1); const s = Math.floor(mod(time * 0.1, 2)) ? 1 : -1; const q = ease(u); if (u < 0.96) { dot(ctx, x + s * (70 + 2 * q), y - 112 + 106 * q * q, 3.4, 5.4, rgba(CREAM[4], 0.6)); dot(ctx, x + s * (69.4 + 2 * q), y - 112 + 106 * q * q, 2.7, 4.6, '#ffffff'); } }
}

// it reads the tree: a little moon over it, the same shape, and which of the eight it's nearest to
function theDial(ctx, time) {
  const { x, y } = L.DIAL;
  const a = moonAt(time);
  stand(ctx, dial(), x, y);
  const now = mod(Math.round((a / TAU) * 8), 8);
  for (let k = 0; k < 8; k++) { const q = Math.PI * (0.06 + 0.88 * (k / 7)); at(ctx, rune(k, k === now), x - Math.cos(q) * 21, y - 37.4 + Math.sin(q) * 3.6, 0, k === now ? 1.25 + 0.1 * Math.sin(time * 4) : 0.86); }
  const [mx, my] = [x + DIAL_MOON[0], y + DIAL_MOON[1] + 2 * Math.sin(time * 1.1)];
  glow(ctx, mx, my, 34, '#d8ecff', 0.3 + 0.5 * litOf(a));
  const c = ctx.createLinearGradient(x, y - 44, x, my);
  c.addColorStop(0, 'rgba(216,236,255,0.5)'); c.addColorStop(1, 'rgba(216,236,255,0)');
  ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x - 17, y - 40); ctx.lineTo(x - 9, my); ctx.lineTo(x + 9, my); ctx.lineTo(x + 17, y - 40); ctx.fill();
  dot(ctx, mx, my, 14, 14, own(DARK[1])); dot(ctx, mx, my, 12.8, 12.8, DARK[2]);
  ctx.save(); ctx.translate(mx, my); litPath(ctx, a, 12.8, () => 0); ctx.fillStyle = LIT[1]; ctx.fill(); ctx.clip(); dot(ctx, -4, -4, 3.6, 3, LIT[2]); dot(ctx, 4, 3, 4, 2.8, LIT[2]); dot(ctx, -5, 5, 2.4, 2, LIT[2]); ctx.restore();
}

// the stones round the night mushrooms: each lights as you go by
function theRing(ctx, map, time, see, night) {
  const r = ringOf(L);
  if (!r || !see(r.x - 80, r.x + 80)) return;
  const y = L.groundY(r.x);
  for (const [k, dx] of [-56, -38, 38, 56].entries()) {
    const q = toward(map, `rs${k}`, night > 0.4 || near(map, r.x + dx, y, 40, 60) ? 1 : 0, time, 1.6);
    const s = k % 3 ? 0.82 : 1;
    stand(ctx, runestone(k, false), r.x + dx, y, 0, s, s);
    if (q > 0.02) { glow(ctx, r.x + dx, y - 9, 24, '#9ceee8', 0.5 * q * (0.8 + 0.2 * Math.sin(time * 2 + k))); ctx.save(); ctx.globalAlpha *= q; stand(ctx, runestone(k, true), r.x + dx, y, 0, s, s); ctx.restore(); }
  }
}

function theCelestes(ctx, map, time) {
  const { x, y } = L.CELESTE;
  const br = Math.sin(time * 1.05);
  // dreams come out of the chimney, get fatter, and go up to join the others
  const [cx, cy] = [x + CELESTE_CHIMNEY[0], y + CELESTE_CHIMNEY[1]];
  const to = L.DREAMS.length ? L.DREAMS.at(-1) : null;
  for (let k = 0; k < 4; k++) {
    const u = mod(time / 12 + k / 4, 1);
    const top = to ? Math.max(40, cy - to.y - 44) : 90;
    const s = 0.1 + 0.3 * ease(u * 1.4);
    ctx.save();
    ctx.globalAlpha *= Math.min(1, u * 8, (1 - u) * 5);
    at(ctx, dream(90, k), cx + 8 * Math.sin(u * 7 + k) - 8 * u, cy - top * u - 4, 0.1 * Math.sin(time + k), s, s);
    ctx.restore();
  }
  at(ctx, scope(), x - 40, y - 82, 0.1 * Math.sin(time * 0.3) - 1.2);
  stand(ctx, celestehouse(), x, y);
  ctx.save(); ctx.translate(x, y - 44); ctx.scale(1 + 0.012 * br, 1 + 0.035 * br); ctx.translate(0, 44); at(ctx, quilt(), 0, 0); ctx.restore();
  at(ctx, namesign('CELESTE', 8.4), x, y - 73 - 1.2 * br, 0.015 * Math.sin(time * 0.8));
}

// ---------- everything on the move ----------
export function drawLooseLife(ctx, map, cam, width, height, time) {
  if (!isHere(map)) return;
  use(map);
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  const see = (x0, x1) => vis(cam, width, x0, x1);
  if (L.LIBRARY && see(L.LIBRARY.x - 300, L.LIBRARY.x + 420)) theFliers(ctx, map, time);
  // leaves coming down off the tree, silver, dark, silver
  if (L.TREE && see(L.TREE.x - 320, L.TREE.x + 320)) for (let k = 0; k < 9; k++) {
    const s = 0.045 + 0.02 * hash(k);
    const u = mod(time * s + k / 9, 1);
    const n = Math.floor(time * s + k / 9);
    const x = L.TREE.x + 360 * (hash(k * 3 + n * 1.7) - 0.5) + 26 * Math.sin(u * 13 + k);
    const y0 = crownY() + CROWN_R * 0.7;
    const y = lerp(y0, L.groundY(x) - 3, u);
    const f = Math.cos(u * 26 + k);
    ctx.save(); ctx.globalAlpha *= Math.min(1, u * 12, (1 - u) * 14); at(ctx, fallen(f > 0 ? 0 : 1), x, y, Math.sin(u * 13 + k) * 0.8, 1, Math.max(0.2, Math.abs(f))); ctx.restore();
  }
  // what leaks out of a town full of spells: it goes up through the trees, winking, and out over the top
  { const gap = 92; const span = L.H + 60; const off = words(map); for (let k = Math.floor((cam.x - 30) / gap); k <= Math.ceil((cam.x + width + 30) / gap); k++) for (let j = 0; j < 2; j++) {
    const u = mod(time * (0.016 + 0.01 * hash(k * 3.1 + j)) + hash(k * 1.7 + j * 5.3), 1);
    const y = L.H - 80 - u * span;
    if (y < cam.y - 10 || y > cam.y + height + 10) continue;
    const g = 0.5 + 0.5 * Math.sin(time * 2.2 + k * 2 + j * 4);
    const x = k * gap + 22 * Math.sin(time * 0.6 + k + j * 2) + 30 * hash(k + j);
    if (off.some(([x0, y0, x1, y1]) => x > x0 - 4 && x < x1 + 4 && y > y0 - 4 && y < y1 + 4)) continue;
    star(ctx, x, y, 2.6 + 3 * g, 0.25 + 0.65 * g, ['255,244,190', '255,255,255', '255,220,244'][mod(k + j, 3)]);
  } }
  theSweeper(ctx, map, time, see);
  theTeapot(ctx, time, see);
  if (L.GARDEN && see(L.GARDEN.x - 90, L.GARDEN.x + 90)) {
    const { x, y } = L.GARDEN;
    const q = Math.sin(time * 0.5);
    const [cx, cy] = [x - 14 + 34 * q, y - 62 + 2 * Math.sin(time * 1.7)];
    for (let k = 0; k < 9; k++) { const u = mod(time * 1.7 + k / 9, 1); const [dx, dy] = [cx + 25 + 10 * u + 5 * (hash(k * 3) - 0.5), cy + 6 + 36 * u * u]; line(ctx, [[dx, dy], [dx + 0.8, dy + 3]], rgba('#c8f4ff', 0.95), 1.5); if (u > 0.86) ringAt(ctx, cx + 35, y - 14, (u - 0.86) * 7, 5, 0.8); }
    at(ctx, can(), cx, cy, 0.42 + 0.05 * Math.sin(time * 2.1));
  }
  // pale moths, three, wherever it's brightest
  if (L.TREE && see(L.TREE.x - 260, L.TREE.x + 260)) for (let k = 0; k < 3; k++) {
    const a = time * (0.23 + 0.05 * k) + k * 2.1;
    const [mx, my] = [L.TREE.x + Math.cos(a) * (150 + 40 * Math.sin(a * 1.7)), crownY() + CROWN_R + 30 + 46 * Math.sin(a * 1.9 + k)];
    const b = 0.35 + 0.65 * Math.abs(Math.sin(time * 9 + k * 2));
    line(ctx, [[mx, my - 3], [mx, my + 4]], own(LIT[3]), 2);
    at(ctx, wing(), mx, my, 0.1, b, 1); at(ctx, wing(), mx, my, -0.1, -b, 1);
  }
  candlesNow(map).forEach((p, i) => {
    if (!see(p.x - 60, p.x + 60)) return;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(clamp(p.vx * 0.004, -0.5, 0.5));
    flame(ctx, 0.3, WICK[i % 3], 4.2, time, i, p.vx);
    at(ctx, candle(i % 3), 0, 0);
    ctx.restore();
    const u = mod(time * 0.4 + i * 0.3, 1);
    if (u < 0.5) dot(ctx, p.x + 3, p.y + 10 + 26 * u * u * 4, 1.3, 1.9, rgba('#ffffff', 0.9 - u * 1.7));
  });
  ctx.restore();
}

// The broom that sweeps the plaza. It gets the leaves to the end; a puff of wind; it starts again.
const SWEEP = 15;
function theSweeper(ctx, map, time, see) {
  if (!L.BOARD || !L.DIAL) return;
  const [x0, x1] = [L.BOARD.x + 52, L.DIAL.x - 88];
  if (x1 - x0 < 30 || !see(x0 - 60, x1 + 90)) return;
  const y = L.groundY((x0 + x1) / 2);
  const u = mod(time / SWEEP, 1);
  const go = clamp(u / 0.62, 0, 1);
  const back = ease((u - 0.8) / 0.18);
  const x = u < 0.62 ? lerp(x0, x1, go) : lerp(x1, x0, back);
  const sw = u < 0.62 ? Math.sin(time * 5.2) : 0;
  const gust = ease((u - 0.66) / 0.12);
  // the heap: gathering as it goes, then all over the place
  const n = 12;
  for (let k = 0; k < n; k++) {
    const lx = lerp(x0 + 14, x1 + 10, k / n);
    const got = u < 0.62 && x + 16 > lx;
    let [px, py, r] = [lx, y - 1.5, hash(k) * 6];
    if (u >= 0.62) { const a = -Math.PI * (0.1 + 0.8 * hash(k * 3)); const d = 60 + 70 * hash(k * 5); const f = Math.sin(Math.PI * clamp((u - 0.66) / 0.3, 0, 1)); [px, py, r] = [lerp(x1 + 22 + 5 * (k % 5 - 2), lx, ease((u - 0.68) / 0.28)) + Math.cos(a) * d * f, y - 2 - (k % 3) * 3 * (1 - gust) + Math.sin(a) * d * f, time * 4 + k]; } else if (got) [px, py, r] = [x + 21 + 5 * (k % 5 - 2) + 2 * sw, y - 2 - (k % 3) * 3.4, hash(k) * 6 + 0.2 * sw];
    at(ctx, fallen(k % 3), px, py, r, 1, 0.8);
  }
  stand(ctx, besom(0), x, y - 1 - 5 * Math.sin(Math.PI * back), u < 0.62 ? -0.2 + 0.26 * sw : -0.08 + 0.1 * Math.sin(time * 2) - 0.3 * Math.sin(Math.PI * back), 1.02);
}

// Elowen's pot goes from cup to cup. Nobody has asked it to since spring.
const POUR = 4.6;
function theTeapot(ctx, time, see) {
  const S = L.SAUCERS;
  if (!S.length || !see(S[0].x - 60, S.at(-1).x + S.at(-1).w + 60)) return;
  const n = S.length;
  const i = mod(Math.floor(time / POUR), n);
  const j = mod(i + 1, n);
  const u = mod(time, POUR) / POUR;
  const cup = (k) => [S[k].mid + (k === 1 ? -20 : 18), S[k].y - 20];
  const m = ease((u - 0.62) / 0.38);
  const [a, b] = [cup(i), cup(j)];
  const tip = 0.62 * ease(u / 0.12) * (1 - ease((u - 0.5) / 0.12));
  const [cx, cy] = [lerp(a[0], b[0], m), lerp(a[1], b[1], m) - 30 * Math.sin(Math.PI * m)];
  const [sx, sy] = [SPOUT[0] * Math.cos(tip) - SPOUT[1] * Math.sin(tip), SPOUT[0] * Math.sin(tip) + SPOUT[1] * Math.cos(tip)];
  const [px, py] = [cx - 24, cy - 62 + 2 * Math.sin(time * 1.6)];
  if (tip > 0.5) { const c = cr([[px + sx, py + sy], [px + sx + 4, py + sy + 8], [cx, cy - 8], [cx, cy + 1]], false, 5); line(ctx, c, rgba('#b6847a', 0.8), 3.6); line(ctx, c, '#f5d3b0', 2.4); ringAt(ctx, cx, cy + 1, mod(time * 2, 1), 8, 0.9); }
  at(ctx, teapot(), px, py, tip);
  sparks(ctx, px, py + 18, 30, time, 12);
}

// ---------- over the night's shade ----------
export function drawLooseFront(ctx, map, cam, width, height, time) {
  if (!isHere(map)) return;
  use(map);
  const night = map.night ?? 0;
  if (night < 0.02) return;
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  const k = litOf(moonAt(time));
  if (L.TREE && vis(cam, width, L.TREE.x - 400, L.TREE.x + 400)) glow(ctx, L.TREE.x, crownY(), 420, '#b8d4ff', 0.22 * night * (0.3 + k));
  for (const f of fizzes()) if (vis(cam, width, f[0] - 120, f[0] + 120)) { const o = fizzAt(time, f[3]).open; if (o > 0.05) glow(ctx, f[0], f[1], f[2] * 2.2, COLS[f[3] % 3][1], 0.5 * night * o); }
  for (const p of candlesNow(map)) if (vis(cam, width, p.x - 80, p.x + 80)) glow(ctx, p.x, p.y - 8, 78, '#ffc070', 0.5 * night);
  for (const l of L.LAMPS) if (l.art === 'window' && vis(cam, width, l.x - 80, l.x + 80)) glow(ctx, l.x, l.y, 74, l.c, 0.22 * night);
  ctx.restore();
}

// Fawnelle is behind the trunk: draw it again over her (only as wide as the trunk is)
// six big sweets of capsules in the machine's glass (never a crowd of little balls); now and then one hops
const SWEETS = [[-9, 7, ROSE], [2, 10.4, GOLD], [11, 5.6, PLUM], [-4, -1.6, LIT], [6.4, -3, TEAL], [-12, -3.4, GOLD]];
function globe(ctx, x, y, r, time) {
  ctx.save();
  ctx.beginPath(); ctx.arc(x, y, r - 1, 0, TAU); ctx.clip();
  for (const [i, [dx, dy, C]] of SWEETS.entries()) {
    const u = mod(time + i * 2.6, 15.6);
    const hop = u < 0.7 ? 6 * Math.sin((u / 0.7) * Math.PI) : 0;
    const [a, b] = [x + dx, y + dy - (i > 2 ? hop : 0)];
    dot(ctx, a, b, 6.4, 6.4, own(C[2])); dot(ctx, a, b, 5.6, 5.6, C[1]); dot(ctx, a + 0.8, b + 1.8, 4.2, 3.2, C[2]); dot(ctx, a - 1.8, b - 2.2, 1.9, 1.3, '#ffffff', -0.6);
  }
  ctx.restore();
  ctx.strokeStyle = rgba('#ffffff', 0.75); ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(x, y, r - 4.4, Math.PI * 1.08, Math.PI * 1.4); ctx.stroke();
}
let NOW = 0;
function carvings(ctx, time) {
  NOW = time;
  const { x, y } = L.TREE;
  const now = mod(Math.round((moonAt(time) / TAU) * 8), 8);
  for (let i = 0; i < 8; i++) { const [rx, ry] = [x + 4 + 24 * Math.sin(i * 0.9 + 0.4), y - 84 - i * 23]; if (i === now) glow(ctx, rx, ry, 24, '#fff0b0', 0.6 + 0.12 * Math.sin(time * 2)); at(ctx, carving(i, i === now), rx, ry); }
}
export function drawLooseTrunkOver(ctx, map, cam, nx) {
  if (!isHere(map)) return false;
  use(map);
  if (!L.TREE || Math.abs(nx - L.TREE.x) > TRUNK_HALF + 40) return true;
  const { x, y } = L.TREE;
  const top = crownY() + CROWN_R - 34;
  const h = Math.round(y - top);
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  ctx.beginPath();
  ctx.rect(x - TRUNK_HALF, y - 150, TRUNK_HALF * 2, 152);
  ctx.clip();
  ctx.save();
  ctx.translate(x, top);
  drawPlanted(ctx, moontrunk(h), h + 1.5);
  ctx.restore();
  carvings(ctx, NOW);
  ctx.restore();
  return true;
}
