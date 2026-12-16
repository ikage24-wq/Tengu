// Fox Shrine Path (remade from scratch 2026-12-16, docs/remakes/fox-shrine-path.md; data/maps/shrine.js, `painted:
// 'ninegates'`). A foxfire lives in every gate on the hill. Walk under one and it comes along; they stand behind you like
// tails. Bring all nine to the shrine, and it's festival night again for a little while. The tenth gate is nobody's gate.
// And something runs the whole hill, foot to top and back, that nobody's ever seen (`ran`): all there is of it is its prints,
// and everything it goes by, stirring.
//   drawGatesBack     the far view (back.js; scenery.js)
//   drawGatesGround   the trees, the gates, every ledge and every way up
//   drawGatesStreet   the things on the floors, the shrine, your tails, the floor (town.js drawStreet)
//   drawGatesLife     the foxes' money coming down, light through the cedars, festival night
//   drawGatesFront    over the night's shade: what gives light
// The still parts are painted once (bossart/kit.js pieces: gates, wood, things, shrine). Every position is read from the map
// (layout.js), so whatever the studio moves, this draws there.
import { paintAhead } from '../bossart/kit.js';
import { driftOffset } from '../../world/physics.js';
import { phase } from '../phase.js';
import { vis, live, remember, blank, toward, near, windy, brush, settle, line, dot, steam, ringAt } from '../livekit.js';
import { layoutOf, thingsOf, PLAQUE } from './layout.js';
import { drawFar, farPieces, MOON, moonAt } from './back.js';
import { TAU, lerp, clamp, rgba, hash, at, stand, drop, glow, mod, ease, FIRE, GOLD, MAPLE, GINKGO } from './paint.js';
import * as G from './gates.js';
import * as W from './wood.js';
import * as T from './things.js';
import * as S from './shrine.js';

const isHere = (map) => map?.look?.painted === 'ninegates';
let L = null;
const use = (map) => { L = layoutOf(map); };

// ---------- what runs the hill ----------
// Up the path in `CROSS` seconds, a rest, and back down it. `ran`: how long since it last went by x, and which way it was
// going; `push` the swing it leaves behind in anything hanging there; `flare` what it does to a flame.
const CROSS = 9;
const LEG = CROSS + 2;
export function ran(x, time) {
  const t = Math.max(0, time) + LEG;
  for (let n = Math.floor(t / LEG); ; n--) {
    const dir = n % 2 ? 1 : -1;
    const age = t - n * LEG - CROSS * (dir > 0 ? x / L.WIDTH : 1 - x / L.WIDTH);
    if (age >= 0) return { age, dir };
    if (n < 0) return { age: 99, dir };
  }
}
const push = (x, time, k = 1) => { const { age, dir } = ran(x, time); return age > 8 ? 0 : -dir * k * settle(age, { freq: 3.1, damp: 0.6 }); };
const flare = (x, time) => { const { age } = ran(x, time); return age > 6 ? 0 : Math.min(1, age * 6) * Math.exp(-age * 0.9); };

// ---------- the nine flames ----------
// Which gates' flames are with you, in the order you picked them up; the one the tenth gate's had off you; and when the
// last festival began. Kept on the map (map.live.v.tails), moved on once a frame by follow().
export const FEST = { fly: 0.24, dance: 3, long: 24, rest: 5 };
const FOOT = 30; // you're under a gate, not on top of it
export const tailsOf = (map, time = 0) => (live(map, time).v.tails ??= { has: [], at: {}, lost: null, fest: null, t: time, x: null, dir: 1 });
// seconds into festival night, or null
export function festAt(map, time) {
  const q = live(map, time).v.tails;
  if (q?.fest == null) return null;
  const u = time - q.fest;
  return u >= 0 && u < FEST.long + FEST.rest ? u : null;
}
// how much of a festival it is just now, 0 to 1
export const fest = (map, time) => { const u = festAt(map, time); return u == null ? 0 : ease((u - 9 * FEST.fly - 0.5) / 1.2) * (1 - ease((u - FEST.long + 2) / 2)); };
export const flameHome = (g) => (g.n === 7 ? [L.SEVEN.x, g.y - g.h + 34] : [g.x, g.y - g.h + G.FLAME_AT(g)]);
export function follow(map, time) {
  const q = tailsOf(map, time);
  const you = map.live.you;
  const dt = clamp(time - q.t, 0, 0.1);
  if (time < q.t - 1) { q.has = []; q.at = {}; q.lost = null; q.fest = null; }
  q.t = time;
  if (!you) return q;
  const was = q.x ?? you.x;
  const under = (g) => Math.abs(you.y - g.y) < FOOT && ((was - g.x) * (you.x - g.x) <= 0 || Math.abs(you.x - g.x) < 7) && Math.abs(you.x - was) < 90;
  if (Math.abs(you.x - was) > 0.4) q.dir = you.x > was ? 1 : -1;
  q.x = you.x;
  if (q.fest != null && time - q.fest > FEST.long + FEST.rest) { q.fest = null; q.has = []; q.at = {}; }
  if (q.fest == null) {
    for (const g of L.GATES) if (!q.has.includes(g.n) && q.lost !== g.n && under(g)) { q.has.push(g.n); const [x, y] = flameHome(g); q.at[g.n] = { x, y, t: time }; }
    const t = L.TEN;
    if (t && under(t) && !(time - (q.ten ?? -9) < 2.5)) {
      // (it has the last one off you; go back and it's been caught out)
      if (q.lost != null) { q.has.push(q.lost); q.at[q.lost] = { x: t.x, y: t.y - 60, t: time }; q.lost = null; q.ten = time; } else if (q.has.length) { q.lost = q.has.pop(); q.ten = time; }
    }
    if (q.has.length >= 9 && L.SHRINE && Math.abs(you.y - L.SHRINE.y) < FOOT && Math.abs(you.x - L.SHRINE.x) < 170) q.fest = time;
  }
  // each flame after its own place behind you, the last ones a little slower
  const n = q.has.length;
  q.has.forEach((g, i) => {
    const p = q.at[g];
    const [x, y] = tailPlace(you, q, i, n, time);
    if (Math.hypot(p.x - x, p.y - y) > 520) { p.x = x; p.y = y; }
    const k = 1 - Math.exp(-dt * Math.min(9 - i * 0.45, 1.6 + (time - p.t) * 5));
    p.x += (x - p.x) * k;
    p.y += (y - p.y) * k;
  });
  return q;
}
const tailPlace = (you, q, i, n, time) => {
  const a = n < 2 ? 0.2 : lerp(-1.15, 1.15, i / (n - 1));
  const r = 43 + 2.5 * Math.sin(time * 1.9 + i * 1.3);
  return [you.x - q.dir * 9 + Math.sin(a) * r, you.y - 16 - Math.cos(a) * r];
};

// one foxfire: a tongue of blue flame, its tip curling over, a smaller one licking up its side, and a white heart
const LICKS = [[1.16, FIRE[3], 0.34], [1, FIRE[3], 1], [0.76, FIRE[2], 1], [0.46, FIRE[1], 1], [0.27, FIRE[0], 1]];
function foxfire(ctx, x, y, r, time, seed = 0, a = 1) {
  if (a < 0.01) return;
  const f = 1 + 0.13 * Math.sin(time * 6.1 + seed * 3) + 0.06 * Math.sin(time * 10.3 + seed);
  const tip = 0.5 * Math.sin(time * 3.7 + seed) + 0.16 * Math.sin(time * 8.3 + seed * 2);
  const lick = 0.5 + 0.5 * Math.sin(time * 5.1 + seed * 1.7);
  const s = Math.sin(seed * 5.3) > 0 ? 1 : -1;
  const was = ctx.globalAlpha;
  ctx.globalAlpha = was * a;
  glow(ctx, x, y - r * 0.5, r * 4.4, '#7ce4ff', 0.4);
  for (const [k, c, al] of LICKS) {
    const q = r * k;
    const b = y + r * 0.78 * (1 - k) + r * 0.1;
    const X = (u) => x + s * u * q;
    ctx.globalAlpha = was * a * al;
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.moveTo(X(0), b + q * 0.86);
    ctx.bezierCurveTo(X(0.66), b + q * 0.86, X(1.06), b + q * 0.24, X(0.92), b - q * 0.42);
    ctx.quadraticCurveTo(X(0.94), b - q * (0.9 + 0.2 * lick), X(1.02 + 0.2 * tip), b - q * (1.16 + 0.5 * lick));
    ctx.quadraticCurveTo(X(0.5), b - q * (1.1 + 0.2 * lick), X(0.44), b - q * 0.86);
    ctx.quadraticCurveTo(X(0.42 + tip * 0.3), b - q * 1.7 * f, X(-0.12 + tip), b - q * 2.5 * f);
    ctx.bezierCurveTo(X(0.06), b - q * 1.5 * f, X(-1.02), b - q * 1.12, X(-0.98), b - q * 0.12);
    ctx.bezierCurveTo(X(-0.95), b + q * 0.46, X(-0.6), b + q * 0.86, X(0), b + q * 0.86);
    ctx.fill();
  }
  // a spark, let go off the top of it
  const u = mod(time * 0.8 + seed * 0.37, 1);
  ctx.globalAlpha = was * a * 0.8 * Math.sin(Math.PI * u);
  dot(ctx, x + s * r * (tip + 0.7 * Math.sin(u * 5 + seed)), y - r * (2.1 + 2 * u), r * 0.17 * (1.3 - u), r * 0.17 * (1.3 - u), FIRE[1]);
  ctx.globalAlpha = was;
}
// your tails: each flame on the end of a ribbon of its own light
function theTails(ctx, map, time) {
  const q = tailsOf(map, time);
  const you = map.live.you;
  if (!you || !q.has.length) return;
  const u = festAt(map, time);
  const [bx, by] = [you.x - q.dir * 4, you.y - 12];
  q.has.forEach((g, i) => {
    const p = q.at[g];
    if (!p) return;
    // off to the shrine's lanterns, one after another
    const e = u == null ? 0 : ease((u - i * FEST.fly) / 0.9);
    if (e >= 1) return;
    let [x, y] = [p.x, p.y];
    if (e > 0) { const [lx, ly] = lanternAt(i); x = lerp(x, lx, e); y = lerp(y, ly, e) - 50 * Math.sin(Math.PI * e); }
    const on = Math.min(1, (time - p.t) / 0.7) * (1 - Math.min(1, e * 4));
    const d = Math.hypot(x - bx, y - by);
    if (on > 0.02 && d < 130) {
      const mx = (bx + x) / 2 + (y - by) * 0.16 * Math.sin(time * 1.6 + i);
      const my = (by + y) / 2 + 5;
      for (const [w, c] of [[9, rgba(FIRE[3], 0.15 * on)], [5, rgba(FIRE[2], 0.3 * on)], [2, rgba(FIRE[1], 0.5 * on)]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(bx, by); ctx.quadraticCurveTo(mx, my, x, y); ctx.stroke(); }
    }
    foxfire(ctx, x, y, 5.4 + 1.6 * Math.sin(Math.PI * e), time, g);
    const b = time - p.t;
    if (b < 0.7) ringAt(ctx, x, y, b / 0.7, 34, 0.9, '190,244,255');
  });
}
const lanternAt = (k) => { const [x, y] = S.LANTERN_AT(k, L.EAVES.w); return [L.SHRINE.x + x, L.SHRINE.y + y + 10]; };

// ---------- the far view ----------
export function drawGatesBack(ctx, t, cam, width, height, time, layerY, air, map) {
  if (!isHere(map)) return;
  use(map);
  drawFar(ctx, cam, width, height, time, map, L, L.SHRINE ? fest(map, time) * clamp(1.6 - Math.abs(cam.x + width / 2 - L.SHRINE.x) / 420, 0, 1) : 0);
}
// every name and notice, so nothing that drifts ever stops in front of one
let WORDS = { key: null, list: [] };
const words = (map) => {
  if (WORDS.key === L.key) return WORDS.list;
  const list = thingsOf(map).flatMap((t) => (t.signs ?? []).map(([a, b, c, d]) => [t.x + a, t.y + b, t.x + c, t.y + d]));
  for (const d of Object.values(L.DOORS)) if (d.kind === 'screen') { const w = T.nameHalf(d.label.toUpperCase()); list.push([d.x - w, d.y - T.WAY_UP - 22, d.x + w, d.y - T.WAY_UP + 22]); }
  if (L.SHRINE) list.push([L.SHRINE.x - S.NAME_HALF, L.SHRINE.y + S.SHRINE.name - 13, L.SHRINE.x + S.NAME_HALF, L.SHRINE.y + S.SHRINE.name + 8]);
  return (WORDS = { key: L.key, list }).list;
};
const spoken = (map, x, y) => words(map).some(([a, b, c, d]) => x > a - 7 && x < c + 7 && y > b - 7 && y < d + 7);

// after dark: holes in the night where there's light to see by (screen coordinates)
function bright(map, cam, width, time) {
  const out = [];
  const hole = (x, y, r, k = 1) => { if (vis(cam, width, x - r, x + r)) out.push({ x: x - cam.x, y: y - cam.y, r, hole: k, glow: false }); };
  for (const [a, b, c, d] of words(map)) for (let q = a + 14; q <= c - 10; q += 22) hole(q, (b + d) / 2, Math.max(26, (d - b) * 0.6), 0.7);
  { const rise = L.H - 360 - cam.y; out.push({ x: width * MOON, y: moonAt(rise), r: 100, hole: 1, glow: false }); }
  for (const l of L.LAMPS) hole(l.x, l.y, l.art === 'great' ? 150 : 84, 0.8);
  for (const d of Object.values(L.DOORS)) if (d.kind === 'screen') hole(d.x, d.y - 52, 62, 0.8);
  if (L.FIRE) for (let y = L.FIRE.top; y < L.FIRE.bottom; y += 50) hole(L.FIRE.x, y, 60, 0.7);
  const q = tailsOf(map, time);
  if (festAt(map, time) == null) {
    for (const g of L.GATES) if (!q.has.includes(g.n) && q.lost !== g.n) hole(...flameHome(g), 60, 0.75);
    if (q.has.length && map.live.you) hole(map.live.you.x, map.live.you.y - 30, 60 + 8 * q.has.length, 0.6 + 0.035 * q.has.length);
  }
  const f = fest(map, time);
  if (f > 0 && L.SHRINE) for (const d of [-170, -60, 60, 170]) hole(L.SHRINE.x + d, L.SHRINE.y - 70, 170, 0.9 * f);
  for (const d of dens()) hole(d.x, d.y, 52, 0.85);
  return out;
}

// ---------- what stands behind ----------
export function drawGatesGround(ctx, map, cam, width, time) {
  if (!isHere(map)) return;
  use(map);
  live(map, time);
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  const see = (x0, x1) => vis(cam, width, x0, x1);
  map.skyLights = (map.night ?? 0) > 0.02 ? bright(map, cam, width, time) : null;
  theCedars(ctx, map, time, see);
  if (L.MAPLE && see(L.MAPLE.x - 260, L.MAPLE.x + 270)) theMaple(ctx, map, time);
  L.PADS.forEach((p, i) => { if (see(p.x - 24, p.x1 + 24)) { at(ctx, W.pad(p.w, i, p.p.crown), p.mid, p.y); } });
  if (L.ROOF && see(L.ROOF.x - 30, L.ROOF.x1 + 30)) at(ctx, T.exchange(L.EXCHANGE.y - L.ROOF.y, L.ROOF.w), L.ROOF.mid, L.EXCHANGE.y);
  for (const g of L.GATES) if (g.n !== 7 && see(g.x - 200, g.x + 200)) theGate(ctx, map, g, time);
  if (L.SEVEN && see(L.SEVEN.x0 - 40, L.SEVEN.x1 + 40)) theSeven(ctx, map, time);
  if (L.TEN && see(L.TEN.x - 80, L.TEN.x + 80)) theTen(ctx, map, time);
  if (L.STRAW && see(L.STRAW.x - 20, L.STRAW.x1 + 20)) { at(ctx, W.straw(L.STRAW.w), L.STRAW.mid, L.STRAW.y); for (const u of [-0.42, 0, 0.42]) paper(ctx, map, L.STRAW.mid + u * L.STRAW.w, L.STRAW.y + 20, 1, time); }
  for (const [i, p] of L.LEAVES.entries()) theRaft(ctx, map, p, i, time, see);
  for (const r of L.ROPES) if (see(r.x - 20, r.x + 20)) { ctx.save(); ctx.translate(r.x, r.top + 1); ctx.rotate(0.006 * Math.sin(time * 0.9 + r.x) + (r.bottom - r.top < 200 ? 0.02 : 0.008) * brush(map, `r${r.x}`, r.x, time, 22) + (r.bottom - r.top < 200 ? 0.03 : 0.012) * push(r.x, time)); at(ctx, W.bellrope(r.bottom - r.top), 0, 0); ctx.restore(); }
  theGrass(ctx, map, time, see);
  ctx.restore();
}
// a folded paper streamer, stirring
function paper(ctx, map, x, y, s, time) {
  const w = windy(map, time);
  at(ctx, G.streamer(), x, y, 0.07 * Math.sin(phase(map, 'ng:paper', time, 1.1 + 4 * w) + x * 0.05) - 0.5 * w + 0.16 * brush(map, `p${Math.round(x)}`, x, time, 30) + 0.42 * push(x, time), s);
}
function theGate(ctx, map, g, time) {
  drop(ctx, G.anyGate(g), g.x, g.y - g.h, g.h);
  for (const [dx, dy, s] of G.STREAMERS(g)) paper(ctx, map, g.x + dx, g.y - g.h + dy, s, time);
  if (g.n === 3) G.STICK_BELLS.forEach(([dx, dy], i) => at(ctx, G.bell(), g.x + dx, g.y - g.h + dy, 0.14 * Math.sin(time * 1.4 + i * 2) + 0.5 * brush(map, 'g3', g.x, time, 40) + 0.7 * push(g.x + dx, time)));
  const [x, y] = flameHome(g);
  const home = atHome(map, g.n, time);
  const sway = 0.05 * Math.sin(time * 1.1 + g.n) + 0.2 * brush(map, `gate${g.n}`, g.x, time, 30) + 0.34 * push(g.x, time);
  ctx.save();
  ctx.translate(x, y - 14);
  ctx.rotate(sway);
  if (home > 0.01) foxfire(ctx, 0, 14, 4.8 * (0.5 + 0.5 * home) * (1 + 0.4 * flare(g.x, time)), time, g.n, home);
  at(ctx, G.cage(), 0, 14);
  ctx.restore();
}
// is this gate's flame in it: 1 burning, 0 gone off with somebody. After a festival they come home one at a time
function atHome(map, n, time) {
  const q = tailsOf(map, time);
  if (q.lost === n) return 0;
  const u = festAt(map, time);
  if (u != null) return ease((u - FEST.long + 1 - n * 0.3) / 0.6);
  return q.has.includes(n) ? 0 : 1;
}
function theSeven(ctx, map, time) {
  const g = L.SEVEN;
  const home = atHome(map, 7, time);
  g.each.forEach((p, k) => {
    drop(ctx, G.seven(g.h, k % 3), p.x, p.y - g.h, g.h + 8);
    // its lantern lights as you go under it, and takes its time going out
    const q = toward(map, `s7:${k}`, near(map, p.x, p.y, 30, 44) ? 1 : 0, time, near(map, p.x, p.y, 30, 44) ? 5 : 0.7);
    const e = Math.max(q, flare(p.x, time));
    if (e > 0.02) foxfire(ctx, p.x, p.y - g.h + 36, 3.6, time, k, e * 0.9);
    if (k === 4) {
      at(ctx, G.sevenMark(), p.x + 1, p.y - g.h + 16, 0.02 * Math.sin(time));
      if (home > 0.01) foxfire(ctx, p.x, p.y - g.h + 16 + PLAQUE[1] + 12, 4.8, time, 7, home);
    }
  });
}
function theTen(ctx, map, time) {
  const t = L.TEN;
  const q = tailsOf(map, time);
  const u = time - (q.ten ?? -9);
  const shiver = u < 1.2 ? Math.sin(u * 34) * 1.6 * (1 - u / 1.2) : 0;
  // (it forgot about the tail)
  const wag = near(map, t.x, t.y, 60, 60) && q.lost == null && !q.has.length ? 0.03 * Math.sin(time * 2) : 0.2 * Math.sin(phase(map, 'ng:wag', time, q.lost == null ? 2.4 : 6)) + 0.06 * Math.sin(time * 1.1);
  at(ctx, G.tail(), t.x + 24 + shiver, t.y - 34, 0.1 + wag);
  ctx.save();
  ctx.translate(t.x + shiver, 0);
  drop(ctx, G.ten(), 0, t.y - G.TEN_H, G.TEN_H);
  at(ctx, G.hatleaf(), 4, t.y - G.TEN_H - 1 - 1.5 * Math.max(0, Math.sin(time * 2.2)), 0.12 * Math.sin(time * 1.7));
  ctx.restore();
  if (q.lost != null) foxfire(ctx, t.x + 6 * Math.sin(time * 1.3), t.y - 46 + 2 * Math.sin(time * 2.6), 5, time, 4, Math.min(1, u * 2));
  if (u < 0.6) ringAt(ctx, t.x, t.y - 50, u / 0.6, 40, 0.8, '190,244,255');
}
function theMaple(ctx, map, time) {
  const M = L.MAPLE;
  stand(ctx, W.maple(L.PADS.map((p) => [p.mid - M.x, p.y - M.y, p.w]), 'm'), M.x, M.y);
  // the vault: it comes open by itself; it shuts if you get near
  const [vx, vy, r] = W.VAULT;
  const [x, y] = [M.x + vx, M.y + vy];
  const beat = mod(time, 11);
  const want = near(map, x, M.y, 70) ? 0 : beat > 2 && beat < 8 ? 1 : 0;
  const o = toward(map, 'vault', want, time, 0.8);
  const q = ease(o);
  if (o > 0.02) { glow(ctx, x, y + 6, 46, '#ffcc60', 0.55 * q); for (let k = 0; k < 6; k++) { const u = mod(time * 0.3 + k / 6, 1); at(ctx, W.note(k % 3), x + 10 + u * (34 + 22 * hash(k)), y + 16 - 46 * Math.sin(u * 2.5) + 42 * u * u, u * 5 + k, 0.8 * q * Math.sin(Math.PI * Math.min(1, u * 1.1))); } }
  ctx.save();
  ctx.translate(x - r - 2, y);
  ctx.scale(Math.max(0.12, Math.cos(q * 1.42)), 1);
  at(ctx, W.vaultdoor(), r + 2, 0);
  at(ctx, W.vaultwheel(), r + 2, 0, 5 * ease(clamp(o * 2, 0, 1)) + 0.1 * Math.sin(time));
  ctx.restore();
}
function theCedars(ctx, map, time, see) {
  const [a, b] = L.CEDARS;
  for (const c of L.CEDARS) {
    if (!c.top || !see(Math.min(c.x - 150, c.top.x - 24), Math.max(c.x + 150, c.top.x1 + 24))) continue;
    const h = c.y - c.top.y;
    drop(ctx, W.cedar(h, c.top.x - c.x, c.top.x1 - c.x, c.k), c.x, c.top.y, h);
    for (const [v, t] of W.BELTS) for (const d of [-20, 18]) paper(ctx, map, c.x + d, c.top.y + h * v + t * 0.6, 1, time + d);
  }
  if (L.GREAT && a && b && see(a.x, b.x)) {
    const p = L.GREAT;
    for (const [c, s] of [[a, 1], [b, -1]]) { const x = (s > 0 ? c.top.x1 : c.top.x) - s * 9; at(ctx, W.hanger(Math.round(p.mid - s * (p.w / 2 - 6) - x), Math.round(p.y + 3 - c.top.y + 38)), x, c.top.y - 38); stand(ctx, W.hook(), x, c.top.y); }
    const on = map.night ?? 0;
    glow(ctx, p.mid, p.y + 48, 120, '#ff9c58', 0.3 + 0.35 * on + 0.04 * Math.sin(time * 3));
    ctx.save();
    ctx.translate(p.mid, p.y);
    at(ctx, W.greatlantern(p.w), 0, 0);
    glow(ctx, 0, 48, 40, '#fff0b0', 0.24 + 0.08 * Math.sin(time * 2.3), 34);
    ctx.restore();
  }
}
// a leaf with three flames under it, holding it up
function theRaft(ctx, map, p, i, time, see) {
  const x = p.mid + (p.p.drift ? driftOffset(p.p, map.clock ?? 0) : 0);
  if (!see(x - 80, x + 80)) return;
  const on = near(map, x, p.y, p.w / 2 + 8, 14);
  const low = toward(map, `raft${i}`, on ? 1 : 0, time, 4);
  [-0.3, 0.02, 0.32].forEach((u, k) => foxfire(ctx, x + u * p.w + 2 * Math.sin(time * 1.4 + k * 2), p.y + 36 + 3 * Math.sin(time * 2 + k * 1.7) - 3 * low, 5.4 + 1.4 * low, time, i * 3 + k));
  at(ctx, W.raft(p.w, i), x, p.y);
  for (let k = 0; k < 3; k++) { const u = mod(time * 0.6 + k / 3 + i * 0.2, 1); const e = 1.5 * (1 - u); dot(ctx, x + (hash(k + i) - 0.5) * p.w * 0.9, p.y + 46 + 26 * u, e, e, rgba(FIRE[1], 0.8 * (1 - u))); }
}
// pampas and tufts, wherever there's nothing else
let GRASS = { key: null, list: [] };
function grassOf(map) {
  if (GRASS.key === L.key) return GRASS.list;
  const off = [
    ...thingsOf(map).filter((t) => Math.abs(L.groundY(t.x) - t.y) < 2 && !/SEVEN/.test(t.name)).flatMap((t) => (/gate/.test(t.name) ? [[t.x + t.x0 - 4, t.x + t.x0 + 34], [t.x + t.x1 - 34, t.x + t.x1 + 4]] : [[t.x + t.x0 - 12, t.x + t.x1 + 12]])),
    ...Object.values(L.DOORS).map((d) => [d.x - 66, d.x + 66]), ...L.NODES.filter((n) => Math.abs(L.groundY(n.x) - n.y) < 2).map((n) => [n.x - 40, n.x + 40]),
    ...L.ROPES.filter((r) => Math.abs(L.groundY(r.x) - r.bottom) < 3).map((r) => [r.x - 18, r.x + 18]), ...(L.FIRE ? [[L.FIRE.x - 46, L.FIRE.x + 46]] : []),
  ];
  const list = [];
  for (let x = 14, k = 0; x < L.WIDTH - 14; x += 15 + 13 * hash(k * 1.7), k++) {
    if (off.some(([a, b]) => x > a && x < b)) continue;
    // pampas in drifts, short grass between them
    const tall = Math.sin(x * 0.011) + 0.6 * Math.sin(x * 0.031 + 2) > 0.1 && !(L.SEVEN && x > L.SEVEN.x0 - 10 && x < L.SEVEN.x1 + 10);
    list.push({ x, y: L.groundY(x), k, tall, s: tall ? 0.78 + 0.4 * hash(k * 3) : 0.8 + 0.4 * hash(k * 5), v: Math.floor(hash(k * 7) * 3), f: hash(k * 11) > 0.5 ? -1 : 1 });
  }
  GRASS = { key: L.key, list };
  return list;
}
function theGrass(ctx, map, time, see) {
  const w = windy(map, time);
  const p = phase(map, 'ng:grass', time, 1.1 + 2.6 * w);
  for (const g of grassOf(map)) {
    if (!see(g.x - 40, g.x + 40)) continue;
    if (!g.tall) { at(ctx, W.tufts(g.v), g.x, g.y + 1, 0, g.s); continue; }
    const a = 0.075 * Math.sin(p - g.x * 0.013) + 0.03 * Math.sin(p * 1.7 + g.k) + 0.26 * w + 0.2 * brush(map, `gr${g.k}`, g.x, time, 18) + 0.4 * push(g.x, time);
    at(ctx, W.pampas(g.v), g.x, g.y + 2, a, g.s * g.f, g.s);
  }
}

// ---------- the things on the floors ----------
export function drawGatesStreet(ctx, map, cam, width, time, hero = {}) {
  if (!isHere(map)) return false;
  use(map);
  const s = remember(map, time, hero, map.groundY);
  s.lit = Boolean(hero.shrineLit);
  s.bells = Boolean(hero.bellsHung);
  s.open = Boolean(hero.sanctumOpen);
  follow(map, time);
  paintAhead(ctx, map, cam, (g, c, w) => {
    for (const pc of [...farPieces(), ...G.gatePieces(L), ...W.woodPieces(L), ...T.thingPieces(L), ...S.shrinePieces(L)]) at(g, pc, 0, 0);
    const m = blank(map);
    drawGatesGround(g, m, c, w, 0);
    paintFloors(g, m, c, w, 0);
  });
  paintFloors(ctx, map, cam, width, time);
  return true;
}
export const shrineIs = (map) => ({ lit: Boolean(map.live?.lit), bells: Boolean(map.live?.bells), open: Boolean(map.live?.open) });

// the foxes' front rooms, along every level stretch but the wet one
let DENS = { key: null, list: [] };
export function dens() {
  if (DENS.key === L.key) return DENS.list;
  const wet = gully();
  const list = [];
  for (const [a, b, y] of L.FLATS) { if (wet && a === wet[0]) continue; let was = null; for (let x = a + 150; x < b - 74; x += W.RUN) { const d = { x, y: y + 66, k: list.length % 3 }; if (was) was.next = d; list.push(d); was = d; } }
  DENS = { key: L.key, list };
  return list;
}
const gully = () => L.FLATS.find(([a, b]) => L.CEDARS[0] && L.CEDARS[0].x > a && L.CEDARS[0].x < b) ?? null;

function paintFloors(ctx, map, cam, width, time) {
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  const see = (x0, x1) => vis(cam, width, x0, x1);
  const seen = (o, r) => Boolean(o) && see(o.x - r, o.x + r);
  for (const d of Object.values(L.DOORS)) if (d.kind === 'screen' && see(d.x - 80, d.x + 80)) theDoor(ctx, map, d, time);
  if (seen(L.BOARD, 70)) {
    const { x, y } = L.BOARD;
    stand(ctx, T.board(), x, y);
    for (let k = 0; k < 5; k++) at(ctx, T.tag(k % 3), x - 30 + k * 15, y - 37, 0.1 * Math.sin(time * 1.3 + k * 1.7) + 0.4 * brush(map, `tag${k}`, x - 30 + k * 15, time, 16) + 0.5 * push(x - 30 + k * 15, time));
    const u = mod(time * 0.16, 1);
    foxfire(ctx, x - 40 + 80 * u, y - 78 + 2 * Math.sin(time * 3), 3, time, 1, 0.9 * Math.sin(Math.PI * u));
  }
  if (seen(L.ARROW, 60)) {
    // it points up the hill. When there's somebody to read it, it points down
    const { x, y } = L.ARROW;
    const v = toward(map, 'arrow', near(map, x, y, 96, 50) ? -1 : 1, time, 3.2);
    stand(ctx, T.signpost(), x, y);
    ctx.save();
    ctx.translate(x, y - 71);
    ctx.rotate(0.02 * Math.sin(time * 1.4));
    ctx.scale(Math.max(0.08, Math.abs(Math.sin((v * Math.PI) / 2))), 1);
    at(ctx, T.arrow(v < 0 ? -1 : 1), 0, 0);
    ctx.restore();
  }
  if (seen(L.EXCHANGE, 110)) theExchange(ctx, map, time);
  if (seen(L.RACK, 50)) {
    const { x, y } = L.RACK;
    stand(ctx, T.rack(), x, y);
    T.PURSES.forEach(([dx, dy], k) => {
      // (one of them wants to go home)
      const hop = k === 2 ? Math.max(0, Math.sin(mod(time, 4.6) * 7)) * (mod(time, 4.6) < 1.8 ? 1 : 0) : 0;
      at(ctx, T.purse(k), x + dx, y - 66 + dy - hop * 5, 0.07 * Math.sin(time * 1.2 + k * 1.4) + 0.4 * brush(map, `pu${k}`, x + dx, time, 14) + 0.4 * push(x + dx, time) + hop * 0.14 * Math.sin(time * 19));
    });
  }
  if (L.SHRINE && see(L.SHRINE.x - 210, L.SHRINE.x + 210)) theShrine(ctx, map, time);
  for (const f of L.FOXES) if (seen(f, 40)) theFox(ctx, map, f, time);
  if (seen(L.CUPS, 30)) { const { x, y } = L.CUPS; stand(ctx, T.cups(), x, y); steam(ctx, x + 0.6, y - 12, time, { n: 3, rise: 17, speed: 0.4, r0: 1.2, r1: 3.2, a: 0.7, sway: 2.5 }); }
  if (L.FIRE && see(L.FIRE.x - 50, L.FIRE.x + 50)) {
    const { x, bottom } = L.FIRE;
    const { top } = L.FIRE;
    // flames going up, round and round each other, and the air going up with them
    for (const q of [0, Math.PI]) {
      const l = Array.from({ length: 60 }, (_, i) => { const u = i / 59; return [x + Math.cos(u * 9 - time * 1.8 + q) * 19, bottom - 6 - u * (bottom - top - 6)]; });
      const g = ctx.createLinearGradient(0, bottom, 0, top);
      g.addColorStop(0, rgba('#9cecff', 0.5)); g.addColorStop(0.75, rgba('#9cecff', 0.24)); g.addColorStop(1, rgba('#9cecff', 0));
      ctx.strokeStyle = g; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
      for (const lw of [8, 2.4]) { ctx.lineWidth = lw; ctx.beginPath(); l.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py))); ctx.stroke(); }
    }
    for (let k = 0; k < 20; k++) {
      const u = mod(time * 0.2 + k / 20, 1);
      const a = u * 9 - time * 1.8 + (k % 2) * Math.PI;
      foxfire(ctx, x + Math.cos(a) * 19, bottom - 10 - u * (bottom - top - 10), (3.4 + 1.2 * Math.sin(a)) * (1 - 0.3 * u), time, k, (0.6 + 0.4 * Math.sin(a)) * Math.min(1, u * 8, (1 - u) * 5));
    }
    for (let k = 0; k < 9; k++) { const u = mod(time * 0.34 + hash(k), 1); const e = Math.sin(Math.PI * u); const px = x - 18 + 36 * hash(k * 3); const py = bottom - 16 - u * (bottom - top - 40); line(ctx, [[px, py + 20], [px + 2 * Math.sin(u * 8), py], [px, py - 20]], rgba('#d4f6ff', 0.4 * e), 1.4); }
    glow(ctx, x, bottom - 6, 50, '#74e0ff', 0.5, 18);
    for (let k = 0; k < 5; k++) { const a = time * 1.1 + (k / 5) * TAU; foxfire(ctx, x + Math.cos(a) * 24, bottom - 8 + 4 * Math.sin(a), 3.6 + 0.8 * Math.sin(a), time, k, 0.65 + 0.35 * Math.sin(a)); }
  }
  const wet = gully();
  for (const [a, b] of L.SLICES) {
    if (!see(a - 20, b + 20)) continue;
    const y0 = Math.round(L.groundY(a));
    // (a good way past its own ends, so one stretch meets the next)
    const [p, q] = [a - 420, b + 420];
    const prof = [[p, L.groundY(p)], ...L.TERRAIN.filter(([x]) => x > p && x < q && x !== a && x !== b), [a, L.groundY(a)], [b, L.groundY(b)], [q, L.groundY(q)]].sort((m, n) => m[0] - n[0]).map(([x, y]) => [x - a, Math.round((y - y0) * 10) / 10]);
    const here = prof.filter(([x]) => x >= 0 && x <= b - a).map((e) => e[1]);
    const w = wet && b > wet[0] - 12 && a < wet[1] + 12 ? [wet[0] - a, wet[1] - a, wet[2] - y0] : null;
    at(ctx, W.ground(a, prof, b - a, Math.min(...here), L.H - y0 + 48, w), a, y0);
  }
  for (const d of dens()) if (d.next && see(d.x, d.next.x)) theTunnel(ctx, d, time);
  for (const d of dens()) if (see(d.x - 74, d.x + 74)) theDen(ctx, d, time);
  for (const d of dens()) if (d.next && see(d.x - 60, d.next.x + 60)) theCourier(ctx, d, time);
  if (wet && see(wet[0], wet[1])) theStream(ctx, map, wet, time, see);
  theTails(ctx, map, time);
  ctx.restore();
}
function theDoor(ctx, map, d, time) {
  stand(ctx, T.screen(d.peek), d.x, d.y);
  glow(ctx, d.x, d.y - 46, 58, d.peek === 'carnival' ? '#ffc8d8' : '#ffe0b0', 0.3 + 0.1 * Math.sin(time * 0.8), 60);
  // what's in the picture doesn't quite stay in it
  for (let k = 0; k < 6; k++) {
    const u = mod(time * 0.13 + k / 6, 1);
    const [x, y] = [d.x - 30 + 60 * hash(k * 3) + 16 * Math.sin(u * 5 + k), d.y - 12 - 86 * hash(k * 5) - 12 * u];
    if (d.peek === 'carnival') dot(ctx, x, y, 2.2, 2.2, rgba(['#ffe694', '#ff9c8c', '#9ce4e0'][k % 3], 0.95 * Math.sin(Math.PI * u))); else dot(ctx, x, y, 2.8, 1.6, rgba(k % 2 ? '#e85c48' : '#fff0b8', 0.95 * Math.sin(Math.PI * u)), u * 8);
  }
  at(ctx, T.banner(d.label.toUpperCase()), d.x, d.y - T.WAY_UP, 0.012 * Math.sin(time * 1.1) + 0.03 * push(d.x, time));
}
function theExchange(ctx, map, time) {
  const { x, y } = L.EXCHANGE;
  const h = y - L.ROOF.y;
  const shy = toward(map, 'shy', near(map, x, y, 90) ? 1 : 0, time, 2.6);
  for (let k = 0; k < 5; k++) at(ctx, T.noren(k === 2 ? 1 : 0), x - 50 + k * 25, y - h + 46, 0.05 * Math.sin(time * 1.2 + k * 0.8) + 0.2 * brush(map, `nor${k}`, x - 50 + k * 25, time, 18) + 0.26 * push(x - 50 + k * 25, time));
  stand(ctx, T.counter(), x, y);
  // stamp. stamp. stamp. A little flame's doing it; it goes out, and the stamp sits there, the moment there's somebody to see
  const b = mod(time * 0.62, 1);
  const up = shy > 0.5 ? 0.2 : b < 0.62 ? 1 : b < 0.72 ? 1 - (b - 0.62) * 10 : 0;
  const lift = shy > 0.5 ? 0 : 13 * ease(up);
  at(ctx, W.note(Math.floor(time * 0.62) % 3), x - 4 + (b > 0.86 ? (b - 0.86) * 330 : 0), y - 45, 0, 0.9, 0.5);
  at(ctx, T.stamp(), x - 2, y - 44 - lift);
  foxfire(ctx, x - 2, y - 65 - lift, 4.2, time, 2, 1 - ease(shy));
  if (b > 0.72 && b < 0.9 && shy < 0.5) { const e = (b - 0.72) / 0.18; for (const s of [-1, 1]) dot(ctx, x - 2 + s * (7 + 9 * e), y - 45 - 2 * e, 2.6 * (1 - e) + 1, 1.8 * (1 - e) + 0.6, rgba('#fff4dc', 0.9 * (1 - e))); }
  // the scales: leaves on one side, gold on the other, and they do balance, nearly
  const a = 0.16 * Math.sin(time * 0.9) + 0.05 * Math.sin(time * 2.3);
  const [sx, sy] = [x + T.EX.scale[0], y + T.EX.scale[1]];
  at(ctx, T.scales(), sx, sy);
  const arm = [[-14 * Math.cos(a), -14 * Math.sin(a)], [14 * Math.cos(a), 14 * Math.sin(a)]].map(([p, q]) => [sx + p, sy - 24 + q]);
  line(ctx, arm, GOLD[4], 2.6);
  line(ctx, arm, GOLD[2], 1.6);
  arm.forEach(([px, py], k) => {
    for (const d of [-5, 5]) line(ctx, [[px, py], [px + d, py + 10]], GOLD[4], 0.9);
    dot(ctx, px, py + 10.6, 6.2, 2.2, GOLD[4]);
    dot(ctx, px, py + 10, 5.6, 1.6, GOLD[1]);
    if (k) for (const d of [-2.4, 2, 0]) { dot(ctx, px + d, py + (d ? 8.4 : 6), 2.3, 1.5, '#6c4030'); dot(ctx, px + d, py + (d ? 8 : 5.6), 1.7, 1, GOLD[0]); } else at(ctx, W.note(0), px, py + 7.4, 0.2, 0.5, 0.36);
  });
  // its lamp
  for (const l of L.LAMPS) if (l.art === 'booth') { glow(ctx, l.x, l.y + 3, 46, '#ffd080', 0.5 + 0.05 * Math.sin(time * 6)); ctx.save(); ctx.translate(l.x, l.y - 26); ctx.rotate(0.05 * Math.sin(time * 1.1) + 0.2 * brush(map, 'exl', l.x, time, 30) + 0.24 * push(l.x, time)); at(ctx, S.hanglamp(), 0, 26); ctx.restore(); }
}
function theFox(ctx, map, f, time) {
  stand(ctx, T.foxbody(f.k), f.x, f.y, 0, f.k ? -1 : 1, 1);
  // looks at the shrine; looks the other way when there's somebody looking at it; on festival night, looks at you
  const fs = fest(map, time);
  const you = map.live?.you;
  const home = f.x < (L.SHRINE?.x ?? 0) ? 1 : -1;
  const want = fs > 0.3 ? 0 : near(map, f.x, f.y, 110) && you ? (you.x > f.x ? -1 : 1) : home;
  const v = toward(map, `fox${f.k}`, want, time, 2.4);
  const [x, y] = [f.x + (f.k ? 2 : -2), f.y - 60];
  if (Math.abs(v) < 0.4) at(ctx, T.foxhead(1, fs > 0.3), x + v * 6, y, 0.03 * Math.sin(time * 2) * fs);
  else at(ctx, T.foxhead(0, fs > 0.3), x, y, 0, v > 0 ? -1 : 1, 1);
}
function theShrine(ctx, map, time) {
  const { x, y } = L.SHRINE;
  const { lit, bells, open } = shrineIs(map);
  const u = festAt(map, time);
  const fs = fest(map, time);
  const s = Math.max(fs, lit ? 0.62 : 0);
  stand(ctx, S.shrine(y - L.EAVES.y, L.EAVES.w), x, y);
  // the paper doors, lit from inside, and the nine of them going round behind
  if (s > 0.01) {
    ctx.save();
    ctx.translate(x, y);
    ctx.globalAlpha *= s * (0.94 + 0.06 * Math.sin(time * 5));
    at(ctx, S.papers(), 0, 0);
    ctx.restore();
    const d = u == null ? 0 : ease((u - FEST.dance) / 1.4) * (1 - ease((u - FEST.long + 4) / 1.4));
    if (d > 0.01) {
      const [p0, p1, q0, q1] = S.SHRINE.paper;
      ctx.save();
      ctx.beginPath();
      for (const k of [-1, 1]) ctx.rect(x + Math.min(k * p0, k * p1), y + q0, p1 - p0, q1 - q0);
      ctx.clip();
      ctx.globalAlpha *= d;
      ringDance(ctx, x, y - 12, time);
      ctx.restore();
    }
    at(ctx, S.frames(), x, y);
  }
  // the doorway: shut with a charm; or open, with foxfire down a long passage
  const w = S.SHRINE.door;
  if (open) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(x - w + 1, y + S.SHRINE.doorTop + 1, w * 2 - 2, -S.SHRINE.doorTop - 7);
    ctx.clip();
    glow(ctx, x, y - 30, 52, '#6cd4ff', 0.75 + 0.1 * Math.sin(time * 1.3), 60);
    for (let k = 0; k < 4; k++) { const e = mod(time * 0.16 + k / 4, 1); const q = 1 - e; for (const d of [-1, 1]) foxfire(ctx, x + d * (4 + 25 * q), y - 22 - 10 * e - 4 * q, 1.4 + 4 * q, time, k + d, Math.min(1, e * 5, q * 5)); }
    ctx.restore();
  } else {
    glow(ctx, x, y - 34, 34, '#7c9cf0', 0.28 + 0.1 * Math.sin(time * 1.2), 40);
    at(ctx, S.charm(), x, y - 36, 0.03 * Math.sin(time * 1.4) + 0.2 * brush(map, 'charm', x, time, 40) + 0.14 * push(x, time));
  }
  if (bells) for (const [k, dx] of [-84, -52, 52, 84].entries()) at(ctx, G.bell(), x + dx, y - 70 + (k % 3 ? 2 : -4), 0.16 * Math.sin(phase(map, 'ng:bells', time, 1.3 + 3.7 * fs) + k * 1.4) + 0.5 * push(x + dx, time), 1);
  // the nine lanterns (and how many of them you've brought a flame for, when you come up to it)
  const n = tailsOf(map, time).has.length;
  const here = toward(map, 'count', near(map, x, y, 240, 60) ? 1 : 0, time, 1.6);
  for (let k = 0; k < 9; k++) {
    const [dx, dy] = S.LANTERN_AT(k, L.EAVES.w);
    const came = u == null ? 0 : ease((u - k * FEST.fly - 0.8) / 0.25) * (1 - ease((u - FEST.long + 1 + (8 - k) * -0.14) / 0.6));
    const q = Math.max(came, lit ? 0.8 : 0, k < n && u == null ? 0.55 * here * (0.8 + 0.2 * Math.sin(time * 3 + k)) : 0);
    ctx.save();
    ctx.translate(x + dx, y + dy);
    ctx.rotate(0.06 * Math.sin(time * 1.2 + k * 0.9) + 0.14 * brush(map, `la${k}`, x + dx, time, 22) + 0.24 * push(x + dx, time));
    at(ctx, S.lantern(false), 0, 0);
    if (q > 0.01) { glow(ctx, 0, 10, 34, '#8ce8ff', 0.6 * q); ctx.globalAlpha *= q; at(ctx, S.lantern(true), 0, 0); }
    ctx.restore();
  }
}
// the nine flames behind the paper, tall as tails, going round in a ring: two steps and a hop, all together
function ringDance(ctx, x, y, time) {
  const ring = Array.from({ length: 9 }, (_, k) => time * 0.5 + (k / 9) * TAU).map((a, k) => [Math.sin(a), Math.cos(a), k]).sort((p, q) => p[1] - q[1]);
  const b = time * 2.4;
  const hop = 7 * Math.max(0, Math.sin(b * 2)) ** 2;
  for (const [p, z, k] of ring) {
    ctx.save();
    ctx.translate(x + p * 104, y + 3 * z - hop);
    ctx.rotate(0.2 * Math.sin(b));
    ctx.scale(1, 1.35);
    foxfire(ctx, 0, -8, 10 + 1.4 * z, time, k);
    ctx.restore();
  }
}
function theDen(ctx, d, time) {
  const { x, y, k } = d;
  at(ctx, W.den(k), x, y);
  const b = 0.06 * Math.sin(time * 5.3 + k) + 0.25 * flare(x, time);
  if (k === 0) {
    glow(ctx, x + 42, y + 8, 30, '#fff0b0', 0.5 + b);
    // another one for the pile
    const u = mod(time * 0.34, 1);
    if (u < 0.6) at(ctx, W.note(0), x - 5 + 5 * Math.sin(u * 12), y - 20 + 16 * ease(u / 0.6), u * 4, 0.6, 0.4);
  } else if (k === 1) foxfire(ctx, x + 46, y - 2 + 1.4 * Math.sin(time * 1.3), 3.2, time, d.x, 0.9);
  else {
    glow(ctx, x, y + 12, 32, '#ffa45c', 0.4 + b);
    steam(ctx, x + 18, y - 4, time, { n: 3, rise: 18, speed: 0.5, r0: 1.4, r1: 3.6, a: 0.7, sway: 3 });
  }
}
function theTunnel(ctx, d, time) {
  at(ctx, W.tunnel(d.k % 2), d.x, d.y);
  for (const u of [0.32, 0.68]) foxfire(ctx, d.x + u * W.RUN, d.y + W.runY(u) - 20, 2.6, time, u * 9, 0.9);
}
// a flame off next door with a leaf for the pile, and back without it
function theCourier(ctx, d, time) {
  const u = mod(time / 13 + d.k * 0.4, 1);
  const go = (a) => ease((u - a) / 0.3);
  const out = u < 0.5;
  const s = out ? go(0.06) : 1 - go(0.56);
  const v = 0.1 + 0.8 * s;
  const [x, y] = [d.x + v * W.RUN, d.y + W.runY(v) - 11 + 2 * Math.sin(time * 3.4 + d.k)];
  const gone = Math.min(1, u / 0.06, (1 - u) / 0.06);
  if (out) at(ctx, W.note(d.k % 3), x + 2, y + 8, 0.5 * Math.sin(time * 2.6), 0.72);
  foxfire(ctx, x, y - 2, 4, time, d.k + 4, gone);
}
function theStream(ctx, map, [a, b, y], time, see) {
  const go = phase(map, 'ng:stream', time, 16);
  for (let k = 0; k < 34; k++) {
    const x = a + mod(k * 71 + go * (0.6 + 0.7 * hash(k)), b - a);
    if (!see(x - 20, x + 20)) continue;
    const e = Math.min(1, (x - a) / 40, (b - x) / 40);
    const l = 6 + 12 * hash(k * 3);
    const d = y + 19 + 20 * hash(k * 1.7);
    line(ctx, [[x - l, d], [x, d - 0.9 + 0.8 * Math.sin(time * 2 + k)], [x + l, d]], rgba('#e4fff4', 0.5 * e), 1.3);
  }
  for (let k = 0; k < 7; k++) {
    const x = a + mod(k * 97 + go * 0.8, b - a);
    const e = Math.min(1, (x - a) / 30, (b - x) / 30);
    if (!see(x - 10, x + 10) || e < 0.05) continue;
    ctx.save(); ctx.globalAlpha *= e; at(ctx, W.note(k % 3), x, y + 21 + 13 * hash(k) + Math.sin(time * 1.6 + k), time * 0.2 + k, 0.8, 0.42); ctx.restore();
  }
  const five = L.GATES.find((g) => g.n === 5);
  if (five) for (const s of [-1, 1]) for (let k = 0; k < 2; k++) ringAt(ctx, five.x + s * (five.leg + 3), y + 19, mod(time * 0.4 + k / 2, 1), 34, 0.7, '228,255,244');
}

// ---------- in the air ----------
export function drawGatesLife(ctx, map, cam, width, height, time) {
  if (!isHere(map)) return;
  use(map);
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  const see = (x0, x1) => vis(cam, width, x0, x1);
  const w = windy(map, time);
  const day = 1 - (map.night ?? 0);
  // light down between the cedars
  const wet = gully();
  if (wet && see(wet[0] - 100, wet[1] + 100)) for (let k = 0; k < 4; k++) {
    const x = wet[0] + ((k + 0.5) / 4) * (wet[1] - wet[0]) + 26 * Math.sin(time * 0.13 + k * 2);
    const a = (0.1 + 0.05 * Math.sin(time * 0.5 + k * 1.9)) * (0.3 + 0.7 * day);
    const g = ctx.createLinearGradient(0, wet[2] - 560, 0, wet[2]);
    g.addColorStop(0, rgba('#fff4c8', 0)); g.addColorStop(0.3, rgba('#fff4c8', a)); g.addColorStop(1, rgba('#fff4c8', a * 0.2));
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(x + 40, wet[2] - 560); ctx.lineTo(x + 78, wet[2] - 560); ctx.lineTo(x + 8, wet[2]); ctx.lineTo(x - 56, wet[2]); ctx.fill();
  }
  // money: it comes off the Great Maple all day long, one leaf at a time
  if (L.MAPLE && L.CROWN) {
    const M = L.MAPLE;
    const top = L.CROWN.y + 60;
    const fall = M.y - top;
    const go = phase(map, 'ng:money', time, 0.085 + 0.05 * w);
    for (let k = 0; k < 26; k++) {
      const u = mod(go * (0.8 + 0.4 * hash(k)) + hash(k * 3.3), 1);
      const x = M.x - 250 + 500 * hash(k * 1.9 + Math.floor(go * (0.8 + 0.4 * hash(k)) + hash(k * 3.3))) + 22 * Math.sin(u * 11 + k) + w * 300 * u;
      const y = top + fall * u;
      if (!see(x - 12, x + 12) || spoken(map, x, y)) continue;
      ctx.save();
      ctx.globalAlpha *= Math.min(1, u * 8, (1 - u) * 10);
      at(ctx, W.note(k % 3), x, y, Math.sin(u * 11 + k) * 0.9 + k, 0.9, 0.9 * (0.5 + 0.5 * Math.abs(Math.cos(u * 14 + k))));
      ctx.restore();
    }
  }
  // and everywhere else, only leaves
  const drift = phase(map, 'ng:leaves', time, 12 + 110 * w);
  for (let k = 0; k < 12; k++) {
    const x = cam.x + mod(k * 83 + drift * (0.7 + 0.5 * hash(k)) - cam.x * 1.0, width + 60) - 30;
    const y = cam.y + mod(k * 57 + time * (15 + 9 * hash(k * 3)), height + 40) - 20;
    if (spoken(map, x, y)) continue;
    const t = Math.sin(time * 1.7 + k * 2);
    dot(ctx, x + 9 * t, y, 3.4, 1.4 + 1.4 * Math.abs(t), [MAPLE[2], GINKGO[2], MAPLE[1], MAPLE[3]][k % 4], t * 0.9 + k);
  }
  // what runs the hill: a print lit up under every step of it, going out one by one behind it, and leaves thrown up as it goes
  const PACE = 24;
  for (let k = Math.max(1, Math.floor((cam.x - 20) / PACE)); k * PACE < Math.min(L.WIDTH, cam.x + width + 20); k++) {
    const x = k * PACE;
    const { age, dir } = ran(x, time);
    if (age > 4.5 || (wet && x > wet[0] && x < wet[1])) continue;
    const q = Math.min(1, age * 8) * (1 - age / 4.5);
    const y = L.groundY(x);
    const py = y + 3 + (k % 2) * 2.6;
    dot(ctx, x, py, 3.1, 1.9, rgba(FIRE[3], 0.85 * q));
    for (const d of [-2.4, 0, 2.4]) dot(ctx, x + d + dir * 2.6, py - 1.4 + Math.abs(d) * 0.2, 1.1, 0.85, rgba(FIRE[2], 0.95 * q));
    if (k % 2 && age < 1.7) { const u = age / 1.7; const c = hash(k); at(ctx, W.note(k % 3), x + dir * (10 + 34 * c) * u, y - 3 - (22 + 26 * c) * Math.sin(Math.PI * Math.min(1, u * 1.06)), u * 9 * dir + k, 0.8 * Math.min(1, (1 - u) * 6), 0.8 * Math.min(1, (1 - u) * 6) * (0.4 + 0.6 * Math.abs(Math.cos(u * 8 + k)))); }
  }
  // festival night: gold leaves off the roof, and a hundred little flames up out of the grass
  const f = fest(map, time);
  if (f > 0.01 && L.SHRINE && see(L.SHRINE.x - 420, L.SHRINE.x + 420)) {
    const { x, y } = L.SHRINE;
    for (let k = 0; k < 34; k++) {
      const u = mod(time * (0.1 + 0.05 * hash(k)) + hash(k * 3), 1);
      const px = x - 360 + 720 * hash(k * 2.3) + 16 * Math.sin(u * 9 + k);
      ctx.save(); ctx.globalAlpha *= f * Math.min(1, u * 6, (1 - u) * 8);
      at(ctx, W.note(k % 3), px, y - 250 + 245 * u, u * 8 + k, 0.95, 0.95 * Math.abs(Math.cos(u * 12 + k)) + 0.1);
      ctx.restore();
    }
    for (let k = 0; k < 26; k++) {
      const u = mod(time * (0.14 + 0.08 * hash(k * 5)) + hash(k), 1);
      foxfire(ctx, x - 380 + 760 * hash(k * 4.1) + 10 * Math.sin(u * 7 + k), y - 4 - 190 * u, 2.6 + 1.6 * hash(k), time, k, f * Math.sin(Math.PI * u) * 0.85);
    }
    for (let k = 0; k < 3; k++) { const u = mod(time * 0.5 + k / 3, 1); ringAt(ctx, x, y - 60, u, 300, 0.34 * f, '255,236,180'); }
  }
  ctx.restore();
}

// ---------- over the night's shade ----------
export function drawGatesFront(ctx, map, cam, width, height, time) {
  if (!isHere(map)) return;
  use(map);
  const night = map.night ?? 0;
  if (night < 0.02) return;
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  const light = (x, y, r, c, a) => { if (vis(cam, width, x - r, x + r)) glow(ctx, x, y, r, c, a * night); };
  for (const l of L.LAMPS) light(l.x, l.y, l.art === 'great' ? 150 : 76, l.c, (l.art === 'shrine' && !map.live?.lit ? 0.05 : 0.34) * (0.94 + 0.06 * Math.sin(time * 4 + l.x)));
  if (festAt(map, time) == null) {
    for (const g of L.GATES) if (atHome(map, g.n, time) > 0.5) { const [x, y] = flameHome(g); light(x, y, 56, '#74dcff', 0.34); }
  } else if (L.SHRINE) light(L.SHRINE.x, L.SHRINE.y - 80, 300, '#ffd890', 0.3 * fest(map, time));
  ctx.restore();
}
