// Mossy Woods (remade from scratch 2026-12-16, docs/remakes/mossy-woods.md; data/maps/woods.js, `painted: 'slowmoss'`).
// Nothing here is in a hurry. The willow's tears water the moss, and moss grows over whatever stands still (you too).
//   drawSlowBack    the far view (back.js; scenery.js)
//   drawSlowGround  the trees, the one that's falling, the willow, the snail, the stage: behind the path
//   drawSlowStreet  the path, the pond and what stands on it
//   drawSlowLife    tears, drips, snores, what's steaming
//   drawSlowFront   over the night's shade: her hair parting round you, moss on your toes, fireflies; the wind, once it's back
// The still parts are painted once (bossart/kit.js pieces: trees, things). Every position is read from the map (layout.js),
// so whatever the studio moves, this draws there.
import { paintAhead } from '../bossart/kit.js';
import { phase } from '../phase.js';
import { driftOffset } from '../../world/physics.js';
import { vis, live, remember, blank, toward, near, windy, brush, thrown, line, dot, ringAt } from '../livekit.js';
import { layoutOf } from './layout.js';
import { drawFar, farPieces } from './back.js';
import { TAU, lerp, clamp, cr, rgba, mixHex, EYE, MOSS, FUNG, LINEN, hash, at, stand, drop, glow, wordWidth } from './paint.js';
import { trunk, crown, deck, bough, bracket, leaner, rootplate, hug, bowed, limb, upperarm, forearm, hanky, strand, plait, climbmoss, twig, twigleaves, jetty, beard } from './trees.js';
import { bed, view, gate, timber, tally, TENT, tent, feet, pot, trapstick, crate, carrot, CART, cart, backsoon, stop, shell, STAGE, stump, proscenium, lectern, stool, page, tissues, tissue, jar, cap, pegged, pad, toes } from './things.js';

const isHere = (map) => map?.look?.painted === 'slowmoss';
let L = null;
const use = (map) => { L = layoutOf(map); };
const mod = (v, n) => ((v % n) + n) % n;
const ease = (u) => { const q = clamp(u, 0, 1); return q * q * (3 - 2 * q); };
const REACH = 118;

// What the woods remember between frames: whether the wind is back, whether the Glade sings again (then she stops crying),
// and how long you've been standing still.
export function woodsState(map, hero = {}, time = 0) {
  const s = remember(map, time, hero, map.groundY);
  s.sings = Boolean(hero.gladeSings);
  const q = (s.still ??= { x: 0, y: 0, t: time, gone: null });
  if (time < q.t) { q.t = time; q.gone = null; } // (the clock went back: the studio's pictures, a replay)
  if (!s.you || hero.rope || Math.abs(s.you.x - q.x) > 1.2 || Math.abs(s.you.y - q.y) > 1.2) {
    const grown = time - q.t;
    if (grown > 3) q.gone = { x: q.x, y: q.y, t: time, size: Math.min(1, (grown - 2.4) / 7) };
    q.x = s.you?.x ?? 0;
    q.y = s.you?.y ?? 0;
    q.t = time;
  }
  q.on = Boolean(s.you) && !hero.rope;
  return s;
}

// Her crying, on a loop of eleven seconds: a breath drawn up, a run of sobs, a long dab with the hanky, a rest.
// `calm` 1 once the Glade sings: she only sighs. -> { up, shake, dab, cry }
export const SOB = 11;
export function sobbing(time, calm = 0) {
  const t = mod(time, SOB);
  const bell = (a, b, e = 0.5) => ease((t - a) / e) * (1 - ease((t - b + e) / e));
  const up = bell(0.2, 1.9, 0.8);
  const cry = bell(1.5, 5.6, 0.5);
  const dab = bell(5.8, 8.8, 0.7);
  const k = 1 - calm;
  return { up: up * (0.4 + 0.6 * k), shake: cry * k * Math.sin(t * 13), dab: dab * k, cry: cry * k };
}
const calmOf = (map, time) => toward(map, 'calm', map.live?.sings ? 1 : 0, time, 0.4);

// a curved line of something hung between two points
const slack = (a, b, d, n = 14) => Array.from({ length: n + 1 }, (_, i) => { const u = i / n; return [lerp(a[0], b[0], u), lerp(a[1], b[1], u) + d * 4 * u * (1 - u)]; });
const cordline = (ctx, pts, c = '#e6c698', w = 2) => { line(ctx, pts, '#b08c70', w + 1.2); line(ctx, pts, c, w); };

// ---------- the far view ----------
export function drawSlowBack(ctx, t, cam, width, height, time, layerY, air, map) {
  if (!isHere(map)) return;
  use(map);
  drawFar(ctx, cam, width, height, time, map, L, windy(map, time));
}

// ---------- behind the path ----------
export function drawSlowGround(ctx, map, cam, width, time) {
  if (!isHere(map)) return;
  use(map);
  live(map, time);
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  const see = (x0, x1) => vis(cam, width, x0, x1);
  const w = windy(map, time);
  map.skyLights = (map.night ?? 0) > 0.02 ? bright(map, cam, width, time) : null;
  if (L.SNAIL && see(L.SNAIL.x - 80, L.SNAIL.x + L.SNAIL.w + (L.SNAIL.p.drift?.dx ?? 0) + 80)) theVine(ctx, map, time);
  for (const t of L.TREES) {
    const d = L.DECKS.find((q) => q.tree === t.x);
    if (d && see(d.x - 90, d.x + d.w + 90)) at(ctx, crown(d.w, Math.round(d.y - t.top), t.x, 0), d.mid, d.y, 0.006 * Math.sin(time * 0.4 + t.x));
    if (see(t.x - REACH - 30, t.x + REACH + 30)) { const h = Math.round(t.y - t.top - 60); drop(ctx, trunk(h, 46, 68, REACH - 8, Math.round(t.x / 7)), t.x, t.y - h, h); }
    if (d && see(d.x - 90, d.x + d.w + 90)) at(ctx, crown(d.w, Math.round(d.y - t.top), t.x, 1), d.mid, d.y, 0.009 * Math.sin(time * 0.5 + t.x + 1));
  }
  if (L.LEANER && see(L.LEANER.x - 110, L.LEANER.x + L.LEANER.w + 150)) theFalling(ctx, map, time, w);
  for (const b of L.BOUGHS) if (see(b.x - 50, b.x + b.w + 50)) {
    const dir = b.mid > b.tree ? 1 : -1;
    [0.3, 0.52, 0.78].forEach((u, i) => hang(ctx, map, time, w, b.x + b.w * (dir > 0 ? u : 1 - u), b.y + 16 - 8 * u, 46 + 24 * hash(b.x + i), i + Math.round(b.x)));
    at(ctx, bough(b.w, dir, Math.round(b.x / 9), Math.max(0, Math.round(dir > 0 ? b.tree - b.x : b.x + b.w - b.tree))), b.x, b.y);
  }
  for (const d of L.DECKS) if (see(d.x - 40, d.x + d.w + 40)) {
    [0.1, 0.3, 0.44, 0.66, 0.86, 0.95].forEach((u, i) => hang(ctx, map, time, w, d.x + d.w * u, d.y + 28, 48 + 42 * hash(d.x + i * 3), i + 7));
    at(ctx, deck(d.w, clamp(d.tree - d.x, 40, d.w - 40), Math.round(d.x / 9)), d.x, d.y);
  }
  for (const b of L.BRACKETS) if (see(b.x - 20, b.x + b.w + 20)) { const s = step(map, b, time); at(ctx, bracket(b.w, Math.round(b.x + b.y)), b.mid, b.y + s * 2.4, s * 0.02); }
  if (L.TWIG && see(L.TWIG.x - 60, L.TWIG.x + L.TWIG.w + 20)) at(ctx, twig(L.TWIG.w), L.TWIG.x, L.TWIG.y);
  if (L.STUMP && see(L.STUMP.x - 50, L.STUMP.x + L.STUMP.w + 50)) theStage(ctx, map, time, w);
  if (L.WILLOW && L.BACK && see(L.BACK.x - 160, L.WILLOW.x + 170)) theWillow(ctx, map, time, w);
  if (L.LIMB && see(L.LIMB.x - 40, L.SHEET ? L.SHEET.x + L.SHEET.w + 140 : L.LIMB.x + L.LIMB.w + 60)) theLine(ctx, map, time, w);
  for (const r of L.ROPES) if (see(r.x - 24, r.x + 24)) {
    const hair = L.BACK && r.x > L.BACK.x && r.x < (L.LIMB ? L.LIMB.x + L.LIMB.w : L.BACK.x + L.BACK.w);
    const l = Math.round(r.bottom - r.top - 4);
    at(ctx, hair ? plait(l) : climbmoss(l), r.x, r.top, 0.006 * Math.sin(time * 0.8 + r.x) + 0.01 * brush(map, `rope${r.x}`, r.x, time, 24));
  }
  if (L.SNAIL && see(L.SNAIL.x - 80, L.SNAIL.x + L.SNAIL.w + (L.SNAIL.p.drift?.dx ?? 0) + 80)) theSnail(ctx, map, time);
  for (const l of L.LAMPS) if (l.art === 'jar' && see(l.x - 20, l.x + 20)) {
    ctx.save();
    ctx.translate(l.x, l.y - 30);
    ctx.rotate(0.05 * Math.sin(time * 0.9 + l.x) + 0.14 * w + 0.16 * brush(map, `jar${l.x}`, l.x, time, 30));
    at(ctx, jar(), 0, 30);
    for (let k = 0; k < 4; k++) { const b = 0.5 + 0.5 * Math.sin(time * (1 + 0.3 * k) + k * 2 + l.x); const [x, y] = [4.6 * Math.sin(time * 0.7 + k * 2.1), 35 + 4 * Math.cos(time * 0.9 + k * 1.7)]; glow(ctx, x, y, 8, '#e4ff8a', 0.8 * b); dot(ctx, x, y, 1.3, 1.3, rgba('#fdffd0', 0.4 + 0.6 * b)); }
    ctx.restore();
  }
  ctx.restore();
}
// a beard of moss, swinging
const hang = (ctx, map, time, w, x, y, l, k) => {
  const q = Math.round(l / 12) * 12;
  const p = phase(map, 'slowmoss:hang', time, 0.6 + 1.7 * w);
  at(ctx, beard(q, k % 3), x, y, 0.045 * Math.sin(p + k * 1.9 + x * 0.02) + 0.2 * w + 0.12 * brush(map, `hang${Math.round(x)}`, x, time, 22));
};
// how far something gives under you, 0 to 1
const step = (map, b, time) => toward(map, `step${b.x}:${b.y}`, near(map, b.mid ?? b.x, b.y, (b.w ?? 48) / 2 + 4, 6) ? 1 : 0, time, 7);

// Moss doesn't shine; but at night the fireflies sit along the words, so you can read them.
function bright(map, cam, width, time) {
  const out = [];
  const hole = (x, y, r, k = 1) => { if (vis(cam, width, x - r, x + r)) out.push({ x: x - cam.x, y: y - cam.y, r, hole: k, glow: false }); };
  const say = (x, y, half, r) => { for (let q = -half + r * 0.6; q <= half - r * 0.5; q += r * 0.8) hole(x + q, y, r, 0.72 + 0.08 * Math.sin(time * 0.9 + q)); };
  for (const d of Object.values(L.DOORS)) { say(d.x, d.y - 117, wordWidth(nameOf(d), 12.4) / 2 + 10, 17); hole(d.x, d.y - 46, 44, 0.62); }
  if (L.STUMP) { say(L.STUMP.mid, L.STUMP.y - 91, 128, 25); hole(L.STUMP.x + L.STUMP.w * STAGE.lectern, L.STUMP.y - 30, 46, 0.6); }
  if (L.TIMBER) say(L.TIMBER.x, L.TIMBER.y - 66, 42, 20);
  if (L.CART) hole(L.CART.x + CART.sign[0], L.CART.y + CART.sign[1] + 18, 30, 0.7);
  if (L.STOP) hole(L.STOP.x, L.STOP.y - 46, 28, 0.7);
  for (const l of L.LAMPS) hole(l.x, l.y + (l.art === 'cap' ? -4 : 4), 20, 0.9);
  return out;
}
const nameOf = (d) => (d.label ?? NAMES[d.to] ?? '').toUpperCase();
const NAMES = { harbor: 'Pastel Harbor', grove: 'Moonleaf Grove', manor_gate: 'Moonlit Manor', glade: 'Whispering Glade' };

// ---------- the tree that's falling ----------
function theFalling(ctx, map, time, w) {
  const f = L.LEANER;
  const [a, b] = [f.pts[0], f.pts.at(-1)];
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const long = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]));
  if (L.ROOTS) stand(ctx, rootplate(), L.ROOTS.x, L.ROOTS.y);
  ctx.save();
  // (nothing of it goes under the floor)
  ctx.beginPath();
  ctx.rect(a[0] - 200, 0, long + 400, L.groundY(a[0]) + 2);
  ctx.clip();
  for (const [u, k] of [[0.34, 0], [0.5, 1], [0.66, 2], [0.82, 3]]) hang(ctx, map, time, w, lerp(a[0], b[0], u), lerp(a[1], b[1], u) + 48 - 14 * u, 58 + 8 * k, k + 3);
  at(ctx, leaner(long), a[0], a[1], ang);
  ctx.restore();
  // its neighbour's arm, holding on; it gives, a very little, with a creak
  const t = L.TREES.find((q) => q.x > b[0]);
  if (t) {
    const creak = Math.sin(time * 0.35) * 0.014 + 0.012 * toward(map, 'lean', near(map, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, f.w / 2, 190) ? 1 : 0, time, 1.4);
    const [sx, sy] = [t.x - 38, b[1] - 22];
    at(ctx, hug(Math.round(b[0] - 46 - sx), Math.round(b[1] + 26 - sy)), sx, sy, creak);
  }
}

// ---------- the willow ----------
const GRID = 24;
function theWillow(ctx, map, time, w) {
  const { x, y } = L.WILLOW;
  const B = L.BACK.pts.map(([a, b]) => [a - x, Math.round(b - y)]);
  const calm = calmOf(map, time);
  const s = sobbing(time, calm);
  const lift = -5 * s.up + 1.6 * s.shake;
  const sway = phase(map, 'slowmoss:hair', time, 0.7 + 1.8 * w);
  const water = L.POND ? L.POND.y - y : -8;
  const k = calm > 0.5 ? 2 : 1;
  const hair = (n, x0, x1, top, low, kind, seed) => {
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) / n;
      const hx = lerp(x0, x1, u) + 5 * (hash(seed + i) - 0.5);
      const hy = top(u);
      const l = Math.max(GRID * 3, Math.round((low(u) - hy + 16 * (hash(seed + i * 2) - 0.5)) / GRID) * GRID);
      at(ctx, strand(l, kind, i % 3), x + hx, y + hy + lift * (kind ? 1 : 0.5), 0.032 * Math.sin(sway + i * 0.7 + seed) + 0.02 * s.shake * Math.sin(i * 2.4) + 0.13 * w + 0.05 * brush(map, `hair${seed}${i}`, x + hx, time, 26));
    }
  };
  const HX = B[0][0] - 26;
  const HY = B[0][1] + 84;
  // behind her: hair off the far side, thinning out along her arm
  hair(8, HX - 58, B[2][0] + 46, (u) => lerp(HY - 8, B[2][1] + 66, clamp(u * 1.5, 0, 1)), (u) => lerp(water - 4, water - 92, clamp((u - 0.45) / 0.55, 0, 1)), 0, 3);
  const [sx, sy] = [x + B[1][0] + 46, y + B[1][1] + 70];
  const [ex, ey] = [-34, 150];
  at(ctx, upperarm(ex, ey), sx, sy + lift * 0.4, 0.01 * s.shake);
  stand(ctx, bowed(B), x, y);
  // the hair over her face
  hair(9, HX - 50, B[1][0] + 14, (u) => HY - 60 * Math.sin(Math.PI * clamp(u * 0.86 + 0.06, 0, 1)) + 4, (u) => water - 2 - 34 * u ** 2, k, 11);
  // her arm, and the hanky: up to her eyes, and away to wring it out
  const rest = 0.2 * Math.sin(time * 0.5) * 0.3;
  const wave = calm * 0.5 * Math.max(0, Math.sin(time * 0.35)) * Math.sin(time * 2.6);
  const a = 0.16 * s.dab + 0.05 * s.dab * Math.sin(time * 7) + 0.03 * s.shake + rest + wave * 0.5 - 0.1;
  const [hx, hy] = [-96, -72];
  const [cx, cy] = [sx + ex, sy + ey + lift * 0.4];
  const [c, q] = [Math.cos(a), Math.sin(a)];
  at(ctx, forearm(hx, hy), cx, cy, a);
  const hand = [cx + hx * c - hy * q, cy + hx * q + hy * c];
  map.live.hand = hand;
  at(ctx, hanky(), hand[0], hand[1], 0.05 * Math.sin(time * 0.9) + 0.03 * s.shake + 0.22 * w + 0.5 * wave, 1 + 0.05 * s.dab, 1 - 0.05 * s.dab);
}
// The line off her hand: small hankies, and one as big as a sheet that throws you.
function theLine(ctx, map, time, w) {
  const m = L.LIMB;
  at(ctx, limb(m.w), m.x, m.y);
  const S = L.SHEET;
  if (!S) return;
  const b = L.BOUGHS.filter((q) => q.x > S.x).sort((p, q) => p.x - q.x)[0];
  const A = [m.x + m.w + 14, m.y + 6];
  const C = [S.x + 4, S.y - 2];
  const D = [S.x + S.w - 4, S.y - 2];
  const E = b ? [b.x + 6, b.y + 10] : [D[0] + 60, D[1]];
  const [l1, l2] = [slack(A, C, 7), slack(D, E, 6)];
  cordline(ctx, l1);
  cordline(ctx, l2);
  const p = phase(map, 'slowmoss:line', time, 0.9 + 5 * w);
  const long = C[0] - A[0] > 64;
  for (const [l, u, k] of [...(long ? [[l1, 0.36, 0], [l1, 0.68, 1]] : [[l1, 0.5, 0]]), [l2, 0.5, 2]]) { const q = l[Math.round(u * (l.length - 1))]; at(ctx, pegged(k), q[0], q[1] + 2, 0.06 * Math.sin(p + k) + 0.34 * w + 0.12 * w * Math.sin(p * 1.4 + k * 2)); }
  // the sheet: it sags where you stand, and snaps you up
  const u = thrown(map, 'sheet');
  const give = u < 1.8 ? Math.cos(u * 15) * Math.exp(-u * 3) : 0;
  const you = map.live?.you;
  const on = step(map, S, time);
  const px = you ? clamp((you.x - S.x) / S.w, 0.12, 0.88) : 0.5;
  const sag = 9 + 8 * on + 15 * give;
  const top = Array.from({ length: 17 }, (_, i) => { const v = i / 16; const t = v < px ? v / px : (1 - v) / (1 - px); return [S.x + S.w * v, S.y + (sag - 9) * Math.sin((Math.PI / 2) * t) + 1.4 * Math.sin(p * 0.8 + v * 5) * Math.sin(Math.PI * v)]; });
  const low = (v) => 21 + 4 * Math.sin(v * 9 + p * 0.7) + 3 * Math.sin(v * 21) + 6 * w * Math.sin(p * 1.5 - v * 6);
  const hem = top.map(([x, y], i) => [x, y + low(i / 16)]);
  const path = () => { ctx.beginPath(); top.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); cr(hem, false, 2).reverse().forEach(([x, y]) => ctx.lineTo(x, y)); ctx.closePath(); };
  path();
  ctx.lineJoin = 'round';
  ctx.strokeStyle = LINEN[4];
  ctx.lineWidth = 2.8;
  ctx.stroke();
  const g = ctx.createLinearGradient(0, S.y - 4, 0, S.y + 36);
  g.addColorStop(0, LINEN[0]);
  g.addColorStop(0.5, LINEN[1]);
  g.addColorStop(1, LINEN[2]);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.save();
  ctx.clip();
  // it falls in a few long folds; a hem in blue thread, the same as hers
  for (const i of [2, 5, 8, 11, 14]) { line(ctx, [top[i], hem[i]], rgba(LINEN[3], 0.28), 7); line(ctx, [[top[i][0] - 6, top[i][1]], [hem[i][0] - 5, hem[i][1]]], rgba('#ffffff', 0.7), 4); }
  line(ctx, hem, '#a9c0e6', 6);
  line(ctx, hem.map(([x, y]) => [x, y + 0.6]), LINEN[0], 3.4);
  ctx.restore();
  line(ctx, top.map(([x, y]) => [x, y + 2.4]), '#ffffff', 1.6);
  for (const q of [C, D]) { line(ctx, [[q[0], q[1] - 5], [q[0], q[1] + 7]], '#b08c70', 4.6); line(ctx, [[q[0], q[1] - 5], [q[0], q[1] + 7]], '#f0d0a0', 3); }
}

// ---------- the snail ----------
// It never turns round: at each end it pulls its head in, thinks about it, and puts it out the other side.
export const snailAt = (p, clock) => p.x + (p.drift ? driftOffset(p, clock) : 0);
export function snailHead(p, clock) {
  const v = Math.sin((TAU * clock) / p.drift.period); // which way, how fast
  return { side: v >= 0 ? 1 : -1, out: ease(clamp((Math.abs(v) - 0.12) / 0.5, 0, 1)), v };
}
function theVine(ctx, map, time) {
  const { p, w, y } = { p: L.SNAIL.p, w: L.SNAIL.w, y: L.SNAIL.y };
  const D = L.DECKS.filter((d) => d.x + d.w <= p.x + 4).sort((a, b) => b.x - a.x)[0];
  const foot = y + 45;
  // its vine, from the crown to her shoulder
  const a = [D ? D.x + D.w - 16 : p.x - 30, foot + 1];
  const b = [L.BACK ? L.BACK.pts[0][0] + 16 : p.x + p.drift.dx + w + 40, foot + 4];
  const x = snailAt(p, map.clock ?? 0) + w / 2;
  const v = slack(a, b, 3, 26).map(([q, r]) => [q, r + 2 * Math.exp(-(((q - x) / 60) ** 2))]);
  if (D) v.unshift([a[0] - 12, D.y + 18], [a[0] - 9, foot - 14]);
  line(ctx, v, MOSS[5], 9.4);
  line(ctx, v, MOSS[4], 7.4);
  line(ctx, v.map(([q, r]) => [q, r - 1.2]), MOSS[3], 5);
  for (let i = 2; i < v.length - 1; i += 2) for (const u of [0.1]) { const q = [lerp(v[i][0], v[i + 1][0], u), lerp(v[i][1], v[i + 1][1], u)]; line(ctx, [[q[0] - 3, q[1] + 3], [q[0] + 1, q[1]], [q[0] + 6, q[1] - 3.4]], MOSS[1], 2.2); }
  line(ctx, v.map(([q, r]) => [q, r - 2.8]), rgba(MOSS[0], 0.6), 1.4);
  for (let i = 1; i < 26; i += 3) hangSmall(ctx, v[i][0], v[i][1] + 2, 9 + 9 * hash(i), time, i);
}
function theSnail(ctx, map, time) {
  const { p, w, y } = { p: L.SNAIL.p, w: L.SNAIL.w, y: L.SNAIL.y };
  const foot = y + 45;
  const x = snailAt(p, map.clock ?? 0) + w / 2;
  const { side, out, v: speed } = snailHead(p, map.clock ?? 0);
  // the silver it leaves behind, shining
  for (let i = 0; i < 9; i++) { const q = x - side * (46 + i * 9); if (q > p.x - 20 && q < p.x + (p.drift?.dx ?? 0) + w + 20) line(ctx, [[q - 3, foot - 2], [q + 3, foot - 2]], `rgba(255,255,255,${0.75 * (1 - i / 9) * Math.abs(speed) * (0.6 + 0.4 * Math.sin(time * 2 + i))})`, 1.8); }
  // its foot, rippling along; the head and the tail come out of opposite ends
  const ripple = phase(map, 'slowmoss:snail', time, 4 * speed);
  const reach = lerp(30, 66, out);
  const tail = lerp(30, 54, out);
  const body = [];
  for (let i = 0; i <= 16; i++) { const u = i / 16; const q = lerp(-tail, reach, u); body.push([x + side * q, foot - 2 - (u < 0.14 ? 8 * (u / 0.14) : 11) - 1.1 * Math.sin(u * 16 - ripple * side)]); }
  const under = body.map(([q], i) => [q, foot - 0.6 * Math.abs(Math.sin(i * 1.1 - ripple * side))]).reverse();
  const blob = () => { ctx.beginPath(); [...cr(body, false, 2), ...under].forEach(([q, r], i) => (i ? ctx.lineTo(q, r) : ctx.moveTo(q, r))); ctx.closePath(); };
  const look = near(map, x, y, 150, 120) ? 1 : 0;
  const peep = toward(map, 'snaillook', look, time, 2);
  // neck and head, on the leading side
  const hd = [x + side * (reach + 6 * out), foot - 10 - 17 * out - 3 * peep * out];
  const neck = cr([[x + side * (reach - 24), foot - 6], [x + side * (reach - 4), foot - 9 - 4 * out], hd], false, 6);
  const eyes = [-1, 1].map((d) => { const s = out * (0.8 + 0.2 * Math.sin(time * 1.1 + d)); return [[hd[0] + d * 3 + side * 2, hd[1] - 6], [hd[0] + d * 5 + side * (4 + 5 * s) - side * 6 * peep, hd[1] - 6 - 15 * s]]; });
  for (const [c, g] of [['#bd9478', 2.6], ['#fae6c2', 0]]) {
    for (const e of eyes) { line(ctx, e, c, 3.4 + g); dot(ctx, e[1][0], e[1][1], 3.6 + g / 2, 3.8 + g / 2, g ? c : '#fff9ec'); }
    line(ctx, neck, c, 14 + g);
    dot(ctx, hd[0] + side * 2, hd[1], 9 + g / 2, 8 + g / 2, c);
    blob();
    if (g) { ctx.strokeStyle = c; ctx.lineWidth = g; ctx.lineJoin = 'round'; ctx.stroke(); }
    ctx.fillStyle = c;
    ctx.fill();
  }
  const blink = mod(time, 5.3) < 0.16 ? 0.15 : 1;
  for (const e of eyes) dot(ctx, e[1][0] + side * (1 - 1.6 * peep), e[1][1], 1.7, 2 * blink, EYE);
  if (out > 0.3) {
    dot(ctx, hd[0] + side * 5, hd[1] + 2.4, 2.4, 1.6, rgba('#ff9a8a', 0.7));
    line(ctx, [[hd[0] + side * 7, hd[1] + 3.6], [hd[0] + side * 9, hd[1] + 2.6]], '#8a6a5c', 1.3);
  }
  line(ctx, body.map(([q, r]) => [q, r + 2.4]), rgba('#fffbe8', 0.7), 1.8);
  line(ctx, under.map(([q, r]) => [q, r - 2]), rgba('#d09a78', 0.6), 1.8);
  at(ctx, shell(w), x, y, 0.014 * Math.sin(ripple));
}
const hangSmall = (ctx, x, y, l, time, k) => { const s = 1.6 * Math.sin(time * 0.8 + k); for (const d of [-1, 1]) { ctx.save(); ctx.translate(x + d * 1.5, y); ctx.rotate(d * 0.7 + 0.1 * s); dot(ctx, 0, 5, 2.9, 5.7, MOSS[4]); dot(ctx, 0, 5, 2.3, 5, d < 0 ? MOSS[2] : MOSS[3]); ctx.restore(); } line(ctx, [[x, y + 3], [x + s * 0.4, y + 4 + l * 0.5], [x + s, y + 4 + l]], MOSS[3], 1.6); dot(ctx, x + s, y + 5 + l, 1.8, 2.4, MOSS[1]); };

// ---------- the poets' stage ----------
function theStage(ctx, map, time, w) {
  const s = L.STUMP;
  const h = Math.round(L.groundY(s.mid) - s.y);
  at(ctx, proscenium(s.w), s.x, s.y);
  stand(ctx, lectern(), s.x + s.w * STAGE.lectern, s.y);
  stand(ctx, stool(), s.x + s.w * STAGE.stool, s.y);
  // a page turns by itself: whoever it is takes their time
  const t = mod(time, 7);
  const u = t < 1.3 ? ease(t / 1.3) : -1;
  if (u >= 0) at(ctx, page(), s.x + s.w * STAGE.lectern, s.y - 37 - 5 * Math.sin(Math.PI * u), -0.5 * Math.sin(Math.PI * u), Math.cos(Math.PI * u) || 0.02, 1);
  void w;
  drop(ctx, stump(s.w, h), s.x, s.y, h);
  for (const l of L.LAMPS) if (l.art === 'cap') { at(ctx, cap(), l.x, l.y); glow(ctx, l.x, l.y - 4, 26, '#ffe6a0', (0.2 + 0.5 * (map.night ?? 0)) * (0.8 + 0.2 * Math.sin(time * 1.3 + l.x))); }
}

// ---------- the path, and what stands on it ----------
export function drawSlowStreet(ctx, map, cam, width, time, hero = {}) {
  if (!isHere(map)) return false;
  use(map);
  woodsState(map, hero, time);
  paintAhead(ctx, map, cam, (g, c, w, h) => {
    const m = blank(map);
    for (const pc of farPieces()) at(g, pc, 0, 0);
    for (let k = 0; k < 3; k++) for (const d of [0, 1]) at(g, toes(k, d), 0, 0);
    drawSlowGround(g, m, c, w, 0);
    paintPath(g, m, c, w, 0);
    void h;
  });
  paintPath(ctx, map, cam, width, time);
  return false;
}
function paintPath(ctx, map, cam, width, time) {
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  const see = (x0, x1) => vis(cam, width, x0, x1);
  const w = windy(map, time);
  for (const [a, b] of L.SLICES) {
    if (!see(a - 20, b + 20)) continue;
    const y0 = Math.round(L.groundY(a));
    // (a good way past its own ends, so the roots in one stretch meet the next)
    const [p, q] = [a - 420, b + 420];
    const prof = [[p, L.groundY(p)], ...L.TERRAIN.filter(([x]) => x > p && x < q && x !== a && x !== b), [a, L.groundY(a)], [b, L.groundY(b)], [q, L.groundY(q)]].sort((m, n) => m[0] - n[0]).map(([x, y]) => [x - a, Math.round((y - y0) * 10) / 10]);
    at(ctx, bed(a, b - a, prof, L.H - y0 + 48), a, y0);
  }
  if (L.POND && see(L.POND.x1 - 20, L.POND.x2 + 20)) thePond(ctx, map, time);
  if (L.JETTY && see(L.JETTY.x - 50, L.JETTY.x + L.JETTY.w + 20)) at(ctx, jetty(L.JETTY.w), L.JETTY.x, L.JETTY.y);
  for (const d of Object.values(L.DOORS)) if (see(d.x - 100, d.x + 100)) {
    stand(ctx, view(d.peek), d.x, d.y);
    glow(ctx, d.x, d.y - 50, 60, d.light ?? '#ffffff', 0.3 + 0.1 * Math.sin(time * 0.8 + d.x), 66);
    // something small goes by in there: light on the far side
    for (let k = 0; k < 4; k++) { const u = mod(time * 0.09 + k / 4 + hash(d.x), 1); dot(ctx, d.x - 26 + 52 * hash(k + d.x) + 5 * Math.sin(u * 8 + k), d.y - 8 - 76 * u, 1.5, 1.5, rgba('#ffffff', 0.9 * Math.sin(Math.PI * u))); }
    stand(ctx, gate(nameOf(d), Math.round(d.x / 11)), d.x, d.y);
  }
  if (L.TIMBER && see(L.TIMBER.x - 70, L.TIMBER.x + 70)) stand(ctx, timber(), L.TIMBER.x, L.TIMBER.y, 0.035 + 0.008 * Math.sin(time * 0.6) + 0.03 * brush(map, 'timber', L.TIMBER.x, time, 30));
  if (L.TALLY && see(L.TALLY.x - 50, L.TALLY.x + 50)) stand(ctx, tally(), L.TALLY.x, L.TALLY.y, 0.02 * brush(map, 'tally', L.TALLY.x, time, 30));
  L.TENTS.forEach((t, i) => {
    if (!see(t.x - 70, t.x + 70)) return;
    const k = t.k ?? i;
    const b = breath(time, i);
    stand(ctx, tent(k), t.x, t.y, 0, 1 - 0.012 * b, 1 + 0.03 * b);
    const tw = Math.max(0, Math.sin(time * 0.7 + i * 2)) ** 14;
    at(ctx, feet(k), t.x + TENT[k].feet[0], t.y + TENT[k].feet[1], 0.05 * Math.sin(time * 0.6 + i) + 0.22 * tw * Math.sin(time * 17));
  });
  if (L.POT && see(L.POT.x - 40, L.POT.x + 40)) stand(ctx, pot(), L.POT.x, L.POT.y);
  if (L.TRAP && see(L.TRAP.x - 50, L.TRAP.x + 50)) {
    const { x, y } = L.TRAP;
    const tr = 0.012 * Math.sin(time * 9) * Math.max(0, Math.sin(time * 0.5)) ** 6 + 0.02 * brush(map, 'trap', x, time, 26) * Math.sin(time * 13);
    const a = -0.7 + tr;
    const at0 = (d, e) => [x - 24 + Math.cos(a) * d - Math.sin(a) * e, y + Math.sin(a) * d + Math.cos(a) * e];
    const c = at0(21, -2);
    line(ctx, [c, [c[0], c[1] + 5]], '#b08c70', 1.4);
    at(ctx, carrot(), c[0], c[1] + 7, 0.3 * Math.sin(time * 1.1), 0.62 * (0.7 + 0.3 * Math.abs(Math.cos(time * 0.8))), 0.62);
    stand(ctx, trapstick(), x + 8, y);
    at(ctx, crate(), x - 24, y - 1, a);
  }
  if (L.CART && see(L.CART.x - 100, L.CART.x + 100)) {
    stand(ctx, cart(), L.CART.x, L.CART.y);
    const [dx, dy] = CART.sign;
    at(ctx, backsoon(), L.CART.x + dx, L.CART.y + dy, 0.05 * Math.sin(time * 0.8) + 0.16 * brush(map, 'cart', L.CART.x + dx, time, 34) + 0.1 * w);
    dot(ctx, L.CART.x + dx, L.CART.y + dy - 4, 2.2, 2.2, '#b9a8a0');
  }
  if (L.STOP && see(L.STOP.x - 50, L.STOP.x + 50)) stand(ctx, stop(), L.STOP.x, L.STOP.y, 0.02 * Math.sin(time * 0.7) + 0.04 * brush(map, 'stop', L.STOP.x, time, 26));
  if (L.TISSUES && see(L.TISSUES.x - 40, L.TISSUES.x + 40)) {
    const { x, y } = L.TISSUES;
    stand(ctx, tissues(), x, y);
    // one goes, and the next one comes up
    const u = mod(time, 9) / 9;
    if (u < 0.3) { const v = u / 0.3; ctx.save(); ctx.globalAlpha *= 1 - v ** 3; at(ctx, tissue(), x + 46 * v + 10 * Math.sin(v * 8), y - 34 - 34 * Math.sin(v * 2.2) + 8 * v, 0.9 * Math.sin(v * 7), 1); ctx.restore(); }
    const up = u < 0.3 ? ease(clamp((u - 0.1) / 0.15, 0, 1)) : 1;
    if (up > 0.05) at(ctx, tissue(), x, y - 34, 0.06 * Math.sin(time * 1.4), 1, up);
  }
  L.CUSHIONS.forEach((c, i) => {
    if (!see(c.x - 40, c.x + 40)) return;
    const s = step(map, { ...c, w: 44 }, time);
    const b = brush(map, `pad${i}`, c.x, time, 24);
    stand(ctx, pad(i + 3), c.x, c.y, 0, 1 + 0.16 * s - 0.04 * b, 1 - 0.46 * s + 0.07 * b);
  });
  ctx.restore();
}
const breath = (time, i) => { const t = mod(time * 0.24 + i * 0.4, 1); return t < 0.4 ? ease(t / 0.4) : 1 - ease((t - 0.4) / 0.5); };

// the shape of the water: it runs up onto the moss at both ends and lies in a soft hollow, no corners
function bowl(ctx, dip) {
  const { x1, x2, y } = L.POND;
  const b = Math.max(...L.TERRAIN.filter(([x]) => x > x1 && x < x2).map((p) => p[1])) + dip;
  ctx.beginPath();
  ctx.moveTo(x1, y);
  ctx.bezierCurveTo(x1 + 34, y + 3, x1 + 36, b, x1 + 84, b);
  ctx.lineTo(x2 - 84, b);
  ctx.bezierCurveTo(x2 - 36, b, x2 - 34, y + 3, x2, y);
  ctx.closePath();
}
function thePond(ctx, map, time) {
  const { x1, x2, y } = L.POND;
  const night = map.night ?? 0;
  bowl(ctx, 4);
  const g = ctx.createLinearGradient(0, y, 0, y + 22);
  g.addColorStop(0, '#c6eff0');
  g.addColorStop(0.3, '#92d3e2');
  g.addColorStop(0.7, rgba('#62aecb', 0.9));
  g.addColorStop(1, rgba('#5aa2b8', 0.1));
  ctx.fillStyle = g;
  ctx.fill();
  ctx.save();
  ctx.clip();
  for (let k = 0; k < 12; k++) { const u = mod(hash(k) + time * 0.008 * (k % 2 ? 1 : -1), 1); const x = lerp(x1, x2, u); const l = 10 + 18 * hash(k * 3); line(ctx, [[x - l, y + 3 + 13 * hash(k * 5)], [x + l, y + 3 + 13 * hash(k * 5)]], rgba('#ecfcff', 0.3 + 0.3 * Math.sin(time * 0.9 + k)), 1.6); }
  ctx.restore();
  line(ctx, Array.from({ length: 25 }, (_, i) => [lerp(x1 - 2, x2 + 2, i / 24), y + 0.7 * Math.sin(time * 1.1 + i * 0.9)]), '#f4ffff', 1.8);
  // reeds at both its ends, and a bulrush or two
  const lean = 2.4 * Math.sin(time * 0.8);
  for (const [x, d] of [[x1 + 6, 1], [x2 - 6, -1]]) for (let i = 0; i < 6; i++) {
    const [rx, h] = [x + d * i * 5.5, 15 + 15 * hash(x1 + i * 3 + d)];
    const tip = [rx + lean + 3 * (hash(i * 7) - 0.5), y - h];
    line(ctx, [[rx, y + 3], [rx + lean * 0.3, y - h * 0.5], tip], mixHex(i % 2 ? MOSS[3] : MOSS[4], '#24506a', night * 0.6), 2);
    if (i % 3 === 1) dot(ctx, tip[0], tip[1], 1.9, 4.6, mixHex('#a8715a', '#3c3a5c', night * 0.6));
  }
  // where her tears land
  const calm = calmOf(map, time);
  for (let k = 0; k < 6; k++) { const q = tear(k, time, calm); if (q && q.ring != null) ringAt(ctx, q.x, y + 2, q.ring, 26, 0.9); }
}
// Her tears: six of them, let go one after another while she sobs. Each falls, lands, and leaves a ring.
export function tear(k, time, calm = 0) {
  if (!L?.WILLOW || !L.BACK || !L.POND) return null;
  const t = mod(time, SOB) - 1.9 - k * 0.6;
  if (t < 0 || calm > 0.6) return null;
  const x = L.BACK.pts[0][0] - 62 + 16 * ((k * 5) % 6);
  const y0 = L.BACK.pts[0][1] + 168;
  const fall = L.POND.y - y0;
  const hold = 0.5; // it swells first
  if (t < hold) return { x, y: y0, r: t / hold };
  const y = y0 + 420 * (t - hold) ** 2;
  if (y < y0 + fall) return { x, y, r: 1 };
  const land = hold + Math.sqrt(fall / 420);
  const u = (t - land) / 1.9;
  return u < 1 ? { x, ring: u } : null;
}

// ---------- what's always going on ----------
export function drawSlowLife(ctx, map, cam, width, height, time) {
  if (!isHere(map) || !L) return;
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  const see = (x0, x1) => vis(cam, width, x0, x1);
  const w = windy(map, time);
  const calm = calmOf(map, time);
  // her tears
  if (L.BACK && see(L.BACK.x - 120, L.BACK.x + 80)) {
    for (let k = 0; k < 6; k++) {
      const q = tear(k, time, calm);
      if (!q) continue;
      if (q.y != null) {
        const r = 4.6 * q.r;
        ctx.beginPath();
        ctx.moveTo(q.x, q.y - r * 2.3);
        ctx.bezierCurveTo(q.x + r * 0.5, q.y - r, q.x + r, q.y - r * 0.4, q.x + r, q.y + r * 0.2);
        ctx.arc(q.x, q.y + r * 0.2, r, 0, Math.PI);
        ctx.bezierCurveTo(q.x - r, q.y - r * 0.4, q.x - r * 0.5, q.y - r, q.x, q.y - r * 2.3);
        ctx.fillStyle = '#aee0f8';
        ctx.strokeStyle = '#6ca6cc';
        ctx.lineWidth = 1.4;
        ctx.stroke();
        ctx.fill();
        dot(ctx, q.x - r * 0.3, q.y - r * 0.2, r * 0.3, r * 0.42, '#ffffff');
      } else if (q.ring < 0.16) for (let j = 0; j < 5; j++) { const a = -Math.PI * (0.14 + 0.18 * j); const v = q.ring / 0.16; dot(ctx, q.x + Math.cos(a) * 15 * v, L.POND.y + Math.sin(a) * 20 * v + 16 * v * v, 1.7, 1.7, rgba('#d4f2ff', 1 - v)); }
    }
  }
  // snores
  L.TENTS.forEach((t, i) => {
    if (!see(t.x - 60, t.x + 60)) return;
    for (let k = 0; k < 3; k++) {
      const u = mod(time * 0.12 + k / 3 + i * 0.4, 1);
      const s = 3 + 4 * u;
      const [x, y] = [t.x + (i ? -8 : 8) + 14 * u + 4 * Math.sin(u * 6) + 40 * w * u, t.y - 66 - 34 * u];
      const a = Math.min(1, u * 5) * (1 - u);
      const z = [[x - s, y - s], [x + s, y - s], [x - s, y + s], [x + s, y + s]];
      line(ctx, z, rgba('#7c9494', a), 3);
      line(ctx, z, rgba('#ffffff', Math.min(1, a * 1.4)), 1.8);
    }
  });
  if (L.POT && see(L.POT.x - 30, L.POT.x + 30)) {
    const u = mod(time, 3.4) / 3.4;
    const [x, y] = [L.POT.x + (Math.floor(time / 3.4) % 2 ? 4 : -5), L.POT.y - 27];
    if (u < 0.5) { const r = 4.6 * ease(u / 0.46); dot(ctx, x, y - r * 0.4, r + 0.7, r * 0.9 + 0.7, '#7ea45c'); dot(ctx, x, y - r * 0.4, r, r * 0.9, '#b8dc88'); dot(ctx, x - r * 0.3, y - r * 0.7, r * 0.3, r * 0.24, '#f0ffc4'); } else if (u < 0.62) ringAt(ctx, x, y, (u - 0.5) / 0.12, 9, 0.9, '210,240,150');
    for (let k = 0; k < 4; k++) { const v = mod(time * 0.16 + k / 4, 1); dot(ctx, L.POT.x + 5 * Math.sin(v * 6 + k) + 30 * w * v, L.POT.y - 34 - 30 * v, 2 + 4 * v, 1.8 + 3.4 * v, rgba('#f4ffe4', 0.4 * Math.min(1, v * 6) * (1 - v))); }
  }
  // crumbs of earth off the pulled-up roots; bark dust where the tree grinds on its neighbour
  if (L.ROOTS && see(L.ROOTS.x - 80, L.ROOTS.x + 60)) for (let k = 0; k < 5; k++) { const u = mod(time * 0.22 + hash(k * 3), 1); if (u > 0.4) continue; const x = L.ROOTS.x - 62 + 84 * hash(k * 7 + Math.floor(time * 0.22 + hash(k * 3))); const v = u / 0.4; dot(ctx, x, lerp(L.ROOTS.y - 60 - 40 * hash(k), L.ROOTS.y - 2, v * v), 1.8, 1.6, rgba('#8a6a68', 1 - v ** 6)); }
  if (L.LEANER && see(L.LEANER.x + L.LEANER.w - 80, L.LEANER.x + L.LEANER.w + 60)) {
    const b = L.LEANER.pts.at(-1);
    const c = Math.max(0, Math.sin(time * 0.35)) ** 3 + toward(map, 'lean', 0, time, 0);
    for (let k = 0; k < 8; k++) { const u = mod(time * 0.5 + hash(k), 1); dot(ctx, b[0] - 40 + 60 * hash(k * 5) + 10 * w * u, b[1] + 44 + 60 * u * u, 1.4, 1.4, rgba('#f0d8b0', 0.8 * Math.min(1, c) * (1 - u))); }
  }
  // water beads off the moss, under the crowns and boughs: each swells, lets go, and lands
  let n = 0;
  for (const b of [...L.DECKS, ...L.BOUGHS]) {
    if (!see(b.x, b.x + b.w)) { n += 3; continue; }
    for (let i = 0; i < 3; i++, n++) {
      const x = b.x + b.w * (0.16 + 0.34 * i) + 12 * hash(n);
      const floor = Math.min(L.groundY(x), ...[...L.DECKS, ...L.BOUGHS, ...L.BRACKETS, ...(L.STUMP ? [L.STUMP] : []), ...(L.LIMB ? [L.LIMB] : [])].filter((q) => q.y > b.y + 30 && x > q.x && x < q.x + q.w).map((q) => q.y));
      const t = mod(time + hash(n * 3) * 8, 6 + 3 * hash(n));
      const y0 = b.y + 52;
      const fall = Math.sqrt(Math.max(1, floor - y0) / 330);
      if (t < 1) dot(ctx, x, y0, 1.7 * t, 2.3 * t, rgba('#dcf8ff', 0.95));
      else if (t - 1 < fall) { const y = y0 + 330 * (t - 1) ** 2; line(ctx, [[x, y - 5], [x, y]], rgba('#dcf8ff', 0.9), 1.9); } else if (t - 1 - fall < 0.7) ringAt(ctx, x, floor - 1, (t - 1 - fall) / 0.7, 9, 0.8);
    }
  }
  // spores off the moss stalks in the light, going nowhere much
  for (let k = 0; k < 18; k++) {
    const u = mod(time * (0.03 + 0.02 * hash(k)) + hash(k * 3), 1);
    const x = cam.x + mod(k * 83 + 22 * Math.sin(u * 7 + k) + phase(map, 'slowmoss:spore', time, 30 * w) - cam.x * 0.9, width + 20) - 10;
    const y = cam.y + height * (1.02 - 0.8 * u);
    dot(ctx, x, y, 1.3, 1.3, rgba('#fffcc4', 0.75 * Math.sin(Math.PI * u)));
  }
  ctx.restore();
}

// ---------- in front of everybody ----------
export function drawSlowFront(ctx, map, cam, width, height, time) {
  if (!isHere(map) || !L) return;
  const night = map.night ?? 0;
  const w = windy(map, time);
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  const see = (x0, x1) => vis(cam, width, x0, x1);
  const you = map.live?.you;
  // something painted for the day and again for the dark, so it sits in either
  const both = (f, ...r) => { if (night < 0.98) at(ctx, f(0), ...r); if (night > 0.02) { ctx.save(); ctx.globalAlpha *= night; at(ctx, f(1), ...r); ctx.restore(); } };
  // the near side of the pond, over whoever's wading
  if (L.POND && see(L.POND.x1, L.POND.x2)) {
    const { x1, x2, y } = L.POND;
    bowl(ctx, 4);
    const c = [84, 178, 214].map((v, i) => Math.round(lerp(v, [26, 60, 120][i], night)));
    const g = ctx.createLinearGradient(0, y, 0, y + 22);
    g.addColorStop(0, `rgba(${c.join()},0.4)`);
    g.addColorStop(0.6, `rgba(${c.join()},0.4)`);
    g.addColorStop(1, `rgba(${c.join()},0.06)`);
    ctx.fillStyle = g;
    ctx.fill();
    if (you && you.x > x1 && you.x < x2 && you.y > y) for (const o of [0, 0.5]) ringAt(ctx, you.x, y + 1.5, mod(time * 0.7 + o, 1), 24, 0.7 * (1 - 0.5 * night));
  }
  // a few strands of her hair nearest you, and they part as you come through
  if (L.BACK && L.WILLOW && L.POND && see(L.BACK.x - 110, L.BACK.x + 60)) {
    const s = sobbing(time, calmOf(map, time));
    const sway = phase(map, 'slowmoss:hair', time, 0.7 + 1.8 * w);
    const x0 = L.BACK.pts[0][0];
    const y0 = L.BACK.pts[0][1] + 92;
    for (let i = 0; i < 5; i++) {
      const x = x0 - 92 + i * 36;
      const l = Math.round((L.POND.y - y0 - 14 - 10 * hash(i)) / 24) * 24;
      const d = you && you.y > y0 + 120 ? (x - you.x) / 40 : 9;
      const part = toward(map, `part${i}`, Math.abs(d) < 1.6 ? (d >= 0 ? -1 : 1) * Math.exp(-d * d) * 0.15 : 0, time, 0.5);
      both((k) => strand(l, map.live?.sings ? 2 : 1, i % 3, k), x, y0 + 8 * Math.abs(i - 2) - 5 * s.up, part + 0.036 * Math.sin(sway + i) + 0.014 * s.shake + 0.13 * w);
    }
  }
  // the leaves the gecko is behind
  if (L.TWIG && see(L.TWIG.x - 70, L.TWIG.x + 50)) both(twigleaves, L.TWIG.x, L.TWIG.y, 0.03 * Math.sin(time * 0.8) + 0.08 * w);
  // moss on your toes, if you stop
  const q = map.live?.still;
  if (q) {
    const grow = (x, y, u) => { if (u <= 0.02) return; const k = u < 0.3 ? 0 : u < 0.68 ? 1 : 2; const v = u < 0.3 ? u / 0.3 : u < 0.68 ? 0.8 + (0.2 * (u - 0.3)) / 0.38 : 0.84 + (0.16 * (u - 0.68)) / 0.32; both((d) => toes(k, d), x, y - 2, 0, 0.7 + 0.3 * v, v); };
    const t = time - q.t;
    const off = q.gone ? time - q.gone.t : -1;
    if (q.on && t > 2.4) grow(q.x, q.y, Math.min(1, (t - 2.4) / 7));
    if (off >= 0 && off < 0.9) {
      const u = off / 0.9;
      grow(q.gone.x, q.gone.y, q.gone.size * (1 - u) ** 2);
      for (let k = 0; k < 8; k++) { const a = -Math.PI * (0.1 + 0.8 * hash(k)); dot(ctx, q.gone.x + Math.cos(a) * 26 * u, q.gone.y - 4 + Math.sin(a) * 26 * u + 30 * u * u, 2.2, 1.8, rgba(k % 2 ? MOSS[1] : MOSS[3], (1 - u) * q.gone.size)); }
    }
  }
  if (night > 0.02) {
    const lit = (x, y, r, c, a, ry = r) => see(x - r, x + r) && glow(ctx, x, y, r, c, a * night, ry);
    for (const l of L.LAMPS) { lit(l.x, l.y, l.art === 'cap' ? 74 : 86, l.c ?? '#d8ff8c', 0.4 + 0.05 * Math.sin(time * 1.2 + l.x)); lit(l.x, l.y, 20, '#fdffd8', 0.4); }
    for (const d of Object.values(L.DOORS)) lit(d.x, d.y - 46, 56, d.light ?? '#ffffff', 0.34, 62);
    if (L.STUMP) lit(L.STUMP.x + L.STUMP.w * STAGE.lectern, L.STUMP.y - 34, 90, '#ffe8a8', 0.4, 70);
    if (L.POND) lit((L.POND.x1 + L.POND.x2) / 2, L.POND.y + 4, 190, '#8ad8ff', 0.24, 24);
    // fireflies sitting along the words, and some about on business of their own
    const sit = (x, y, half, n, seed) => { for (let k = 0; k < n; k++) { const b = clamp(0.4 + 0.8 * Math.sin(time * (0.9 + 0.5 * hash(seed + k)) + k * 2.3), 0, 1); const fx = x - half + (2 * half * (k + 0.5)) / n + 2 * Math.sin(time * 0.5 + k); const fy = y + 4 * Math.sin(k * 2.1) + 1.5 * Math.sin(time * 0.8 + k); lit(fx, fy, 11, '#e4ff90', 0.8 * b); dot(ctx, fx, fy, 1.4, 1.4, rgba('#fdffd8', night * (0.3 + 0.7 * b))); } };
    for (const d of Object.values(L.DOORS)) if (see(d.x - 90, d.x + 90)) sit(d.x, d.y - 130, 66, 7, d.x);
    if (L.STUMP && see(L.STUMP.x, L.STUMP.x + L.STUMP.w)) sit(L.STUMP.mid, L.STUMP.y - 111, 120, 11, 5);
    if (L.TIMBER && see(L.TIMBER.x - 50, L.TIMBER.x + 50)) sit(L.TIMBER.x, L.TIMBER.y - 84, 34, 5, 9);
  }
  ctx.restore();
  if (night > 0.02) for (let k = 0; k < 12; k++) {
    const x = mod(k * 113 + 40 * Math.sin(time * 0.23 + k * 1.7) - cam.x * 1.05, width + 60) - 30;
    const y = mod(90 + 240 * hash(k * 2.3) + 22 * Math.sin(time * 0.31 + k) - cam.y * 0.1, height);
    const b = clamp(Math.sin(time * (0.8 + 0.4 * hash(k)) + k * 2), 0, 1) * night;
    glow(ctx, x, y, 14, '#d8ff80', 0.7 * b);
    dot(ctx, x, y, 1.6, 1.6, rgba('#fbffd8', b));
  }
  // the wind, once it's back: leaves, all at once in something of a hurry
  if (w > 0.02) for (let k = 0; k < 16; k++) {
    const x = mod(k * 137 + phase(map, `slowmoss:gust${k}`, time, 130 + 90 * hash(k)) - cam.x * 1.1, width + 80) - 40;
    const y = mod(hash(k * 3) * (height + 60) + 26 * Math.sin(time * 1.1 + k) - cam.y, height + 40) - 20;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(time * 1.6 + k);
    ctx.scale(1, 0.4 + 0.5 * Math.abs(Math.sin(time * 2 + k)));
    dot(ctx, 0, 0, 5, 2.4, rgba('#5c9478', 0.7 * w));
    dot(ctx, 0, 0, 4.4, 1.9, rgba(k % 3 ? '#b8e47c' : FUNG[1], w));
    ctx.restore();
  }
}
