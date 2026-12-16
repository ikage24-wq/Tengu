// The Whispering Glade (remade from scratch 2026-12-16, docs/remakes/whispering-glade.md; data/maps/glade.js, `painted:
// 'hushbell'`). A glade that can't keep a secret: whatever is sobbed in the great bud is whispered from flower to flower to
// the door, a bit more wrong each time; and the bluebells duck when you come by.
//   drawHushBack    the far view (back.js; scenery.js)
//   drawHushGround  the fairies' tree, the bud, the fern, the bells, the ear, the Go-Between, the parasols: behind the path
//   drawHushStreet  the floor, the pool, the bluebells and the flowers that gossip
//   drawHushLife    the whisper on its way, what's being said, poems, breath
//   drawHushFront   over the night's shade: the near side of the pool, low bluebells, light; the wind, once it's back
// The still parts are painted once (bossart/kit.js pieces: plants, things). Every position is read from the map (layout.js),
// so whatever the studio moves, this draws there. What's being said is worked out in gossip.js.
import { paintAhead, drawPiece } from '../bossart/kit.js';
import { phase } from '../phase.js';
import { driftOffset } from '../../world/physics.js';
import { vis, live, remember, blank, toward, near, windy, brush, thrown, line, dot, ringAt, star } from '../livekit.js';
import { layoutOf, threadY } from './layout.js';
import { gossip, ROUND, tales } from './gossip.js';
import { drawFar, farPieces } from './back.js';
import { TAU, lerp, clamp, cr, rgba, mixHex, own, GREEN, BLUE, CREAM, ROSE, GOLD, APRI, LILAC, hash, at, stand, drop, glow } from './paint.js';
import { SPRIGS, sprig, tuft, KIND, neckOf, teller, horn, said, upbase, uphorn, fern, ferntip, stalk, bigbell, HANG, ear, earstem, gohead, goleaf, gofoot, hushleaf, parasol, runner, briar, lootrope, coilpad, keeperbody, keeperhead, keepersign, plantPieces } from './plants.js';
import { bed, poolside, pad, crown, trunk, bough, nest, heap, notstolen, hung, lantern, DOORWAY, budtip, bud, bloomback, heart, doorway, thorns, budname, ball, dart, drift, notice, gate, gatename, woodsview, signpost, signface, puddle, plank, boots, thingPieces } from './things.js';

const isHere = (map) => map?.look?.painted === 'hushbell';
let L = null;
const use = (map) => { L = layoutOf(map); };
const mod = (v, n) => ((v % n) + n) % n;
const ease = (u) => { const q = clamp(u, 0, 1); return q * q * (3 - 2 * q); };
const HUSH = 46; // how near you have to be for a flower to stop mid-sentence

// What the glade remembers between frames: whether it sings again, whether the bower is open, how long you've kept still.
export function gladeState(map, hero = {}, time = 0) {
  const s = remember(map, time, hero, map.groundY);
  s.sings = Boolean(hero.gladeSings);
  s.open = Boolean(hero.bowerOpen || hero.gladeSings);
  s.name = hero.name ?? '';
  const q = (s.still ??= { x: 0, y: 0, t: time });
  if (time < q.t) q.t = time; // (the clock went back: the studio's pictures, a replay)
  if (s.you && (hero.rope || Math.abs(s.you.x - q.x) > 1.2 || Math.abs(s.you.y - q.y) > 1.2)) Object.assign(q, { x: s.you.x, y: s.you.y, t: time });
  s.shy = clamp((time - q.t) / 1.6, 0, 1.6);
  return s;
}
// Two whispers are always going round, half a lap (and two tales) apart.
const rumours = (map, time) => { const n = L.TELLERS.length; const s = live(map, time); return [0, ROUND(n) * 2.5].map((o) => gossip(time + o, n, s.sings, s.name)); };
// where a whisper is between two flowers (-1: the bud), and which way the next one is
const spotOf = (k) => (k < 0 ? L.BUD?.x ?? L.WIDTH : L.TELLERS[k].x);
const inPool = (x) => Boolean(L.POOL) && x > L.POOL.x1 && x < L.POOL.x2;

// ---------- the bluebells ----------
const GAP = 13;
// where none grow: doors, the pool and its banks, the puddle, the bud's way in, the spring
const bare = (x) => Object.values(L.DOORS).some((d) => Math.abs(d.x - x) < 40) || (L.POOL && x > L.POOL.x1 - 34 && x < L.POOL.x2 + 34) || (L.LEAF && x > L.LEAF.x - 34 && x < L.LEAF.x + L.LEAF.w) || (L.PUDDLE && Math.abs(L.PUDDLE.x - x) < 56) || (L.BUD && Math.abs(L.BUD.x - x) < DOORWAY[0] + 8) || (L.COIL && Math.abs(L.COIL.x - x) < 30) || x < 8 || x > L.WIDTH - 8;
function bluebells(ctx, map, cam, width, time, runs) {
  const w = windy(map, time);
  const you = map.live?.you;
  const sings = Boolean(map.live?.sings);
  for (let k = Math.floor((cam.x - 40) / GAP); k <= (cam.x + width + 40) / GAP; k++) {
    const x = k * GAP + 7 * (hash(k * 1.3) - 0.5);
    // (in drifts: thick here, thin there)
    if (hash(k * 2.7) > 0.62 + 0.34 * Math.sin(k * 0.21) || bare(x)) continue;
    const y = L.groundY(x);
    const by = you ? x - you.x : 1e4;
    const on = you && Math.abs(you.y - y) < 26 && Math.abs(by) < 36;
    const d = ease(toward(map, `d${k}`, on ? 1 : 0, time, on ? 6 : 0.55 + 0.4 * hash(k * 5)));
    // somebody whispering past underneath makes them nod
    let nod = 0;
    for (const r of runs) nod += 0.24 * Math.exp(-(((x - r) / 34) ** 2));
    const s = 0.74 + 0.4 * hash(k * 3.1);
    const face = hash(k * 4.1) > 0.5 ? 1 : -1;
    const sway = 0.035 * Math.sin(time * 1.1 + x * 0.013) + 0.02 * Math.sin(time * 1.9 + k) + (sings ? 0.06 * Math.sin(time * 2.6 + x * 0.02) : 0);
    const away = by >= 0 ? 1 : -1;
    stand(ctx, sprig(mod(k * 7 + 2, SPRIGS)), x, y + 1, sway + nod + 0.2 * w * (1 + 0.4 * Math.sin(time * 3 + k)) + away * 0.5 * d, face * s * (1 + 0.1 * d), s * (1 - 0.5 * d));
  }
}

// ---------- the far view ----------
export function drawHushBack(ctx, t, cam, width, height, time, layerY, air, map) {
  if (!isHere(map)) return;
  use(map);
  drawFar(ctx, cam, width, height, time, map, L, windy(map, time));
}

// after dark: holes in the night where there's light to read by (screen coordinates)
function bright(map, cam, width) {
  const out = [];
  const hole = (x, y, r, k = 1) => { if (vis(cam, width, x - r, x + r)) out.push({ x: x - cam.x, y: y - cam.y, r, hole: k, glow: false }); };
  const say = (x, y, half, r) => { for (let q = -half + r * 0.6; q <= half - r * 0.5; q += r * 0.8) hole(x + q, y, r, 0.76); };
  for (const d of Object.values(L.DOORS)) if (d.kind === 'stem') { say(d.x, d.y - GATE_NAME, 66, 19); hole(d.x, d.y - 46, 46, 0.6); }
  if (L.BUD) { say(L.BUD.x, L.BUD.y - BUD_NAME, 82, 19); hole(L.BUD.x, L.BUD.y - 34, 40, 0.8); }
  if (L.LOOT) say(L.LOOT.mid, L.LOOT.y + 38, 62, 19);
  if (L.SIGN) hole(L.SIGN.x, L.SIGN.y - 84, 40, 0.7);
  for (const l of L.LAMPS) hole(l.x, l.y, 24, 0.85);
  return out;
}

// ---------- behind the path ----------
const GATE_NAME = 162;
const BUD_NAME = 124;
export function drawHushGround(ctx, map, cam, width, time) {
  if (!isHere(map)) return;
  use(map);
  live(map, time);
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  const see = (x0, x1) => vis(cam, width, x0, x1);
  const w = windy(map, time);
  map.skyLights = (map.night ?? 0) > 0.02 ? bright(map, cam, width) : null;
  if (L.TREE && L.LOOT && see(L.TREE.x - 300, L.TREE.x + 320)) theTree(ctx, map, time, w);
  if (L.BUD && L.FOLD && see(L.BUD.x - 420, L.BUD.x + 420)) theBud(ctx, map, time);
  if (L.EAR && see(L.EAR.x - 30, L.EAR.x + L.EAR.w + 60)) {
    const { mid, y, w: wide } = L.EAR;
    const h = Math.round(L.groundY(mid + 26) - y - 46);
    drop(ctx, earstem(h, 20), mid + 6, y + 46, h);
    // (it turns a little, to whoever is being loud)
    at(ctx, ear(wide), mid, y, 0.005 * Math.sin(time * 0.7) + 0.02 * tread(map, 'ear', L.EAR, time));
  }
  if (L.STALK && L.BELLS.length && see(L.STALK.x - 420, L.STALK.x + 110)) {
    const { x, y } = L.STALK;
    const pts = L.BELLS.map((b) => [b.mid - x, b.y - HANG - y]);
    stand(ctx, stalk(pts), x, y);
    L.BELLS.forEach((b, i) => {
      // step on one and it rings; the other two ring back, quieter
      let r = 0;
      L.BELLS.forEach((o, j) => { r += tread(map, `bell${j}`, o, time - 0.22 * Math.abs(i - j)) * (i === j ? 1 : 0.4); });
      at(ctx, bigbell(b.w, i), b.mid, b.y, 0.012 * Math.sin(time * 0.9 + i * 1.7) + 0.05 * r + 0.02 * w * Math.sin(time * 2 + i));
    });
  }
  if (L.FERN?.pts && see(L.FERN.x - 100, L.FERN.x + L.FERN.w + 100)) {
    const { pts, p } = L.FERN;
    const [x0, y0] = pts[0];
    const rootX = x0 - 34;
    at(ctx, fern(pts.map(([x, y]) => [x - x0, y - y0]), [-34, Math.round(L.groundY(rootX) - y0)]), x0, y0);
    const [ex, ey] = pts.at(-1);
    // its tip never quite finishes uncurling
    at(ctx, ferntip(), ex - 2, ey + 5, 0.1 + 0.06 * Math.sin(time * 0.6) + 0.12 * tread(map, 'fern', p, time) + 0.1 * w);
  }
  L.PARASOLS.forEach((p, i) => {
    if (!see(p.x - 20, p.x + p.w + 20)) return;
    const h = Math.round(L.groundY(p.mid) - p.y);
    drop(ctx, parasol(p.w, h, i, 0), p.mid, p.y, h);
  });
  for (const r of L.ROPES) {
    if (!see(r.x - 24, r.x + 24)) continue;
    const l = r.bottom - r.top;
    const pc = L.EAR && Math.abs(r.top - L.EAR.y) < 4 && r.x > L.EAR.x && r.x < L.EAR.x + L.EAR.w ? runner(l) : L.BOUGHS.some((b) => r.x > b.x && r.x < b.x + b.w) ? lootrope(l) : briar(l);
    at(ctx, pc, r.x, r.top + 1, 0);
  }
  if (L.GO && L.POOL) theGoBetween(ctx, map, time);
  ctx.restore();
}
// a swing that dies down since you last landed on ledge `p` (-1..1)
function tread(map, key, p, time) {
  const v = live(map, time).v;
  const q = v[`t:${key}`] ?? (v[`t:${key}`] = { on: false, t: -99, d: 1 });
  const you = map.live?.you;
  const now = map.live.t ?? time;
  void now;
  const y = p.pts ? null : p.y;
  const on = Boolean(you) && you.x > p.x && you.x < p.x + p.w && (y == null ? you.y < Math.max(...p.pts.map((e) => e[1])) && you.y > Math.min(...p.pts.map((e) => e[1])) - 2 : Math.abs(you.y - y) < 3);
  if (on && !q.on) { q.t = time; q.d = you.x < p.x + p.w / 2 ? -1 : 1; }
  q.on = on;
  const u = time - q.t;
  return u > 4 || u < 0 ? 0 : q.d * Math.sin(u * 7) * Math.exp(-u * 1.4);
}

// What hangs where: under each bough, and under the nest (u along, how far down, which, how big)
const STRUNG = { left: [[0.12, 16, 'chime'], [0.44, 12, 'key'], [0.76, 24, 'cup']], right: [[0.22, 26, 'spoon'], [0.8, 14, 'bell'], [0.96, 12, 'bottle']], nest: [[0.22, 50, 'ring'], [0.5, 64, 'chime'], [0.74, 56, 'spoon']] };
function theTree(ctx, map, time, w) {
  const { x, y } = L.TREE;
  const top = L.LOOT.y;
  const h = Math.round(y - top - 40);
  const sway = 0.006 * Math.sin(time * 0.45) + 0.02 * w;
  at(ctx, crown(0), x, top + 14, sway);
  // (the boughs grow out of it: one ink round the three of them, the wood running through)
  const limbs = L.BOUGHS.map((b) => { const d = b.mid < x ? -1 : 1; return [bough(b.w, d, Math.round(d > 0 ? b.x - x - 8 : x - b.x - b.w - 8)), b.x, b.y]; });
  for (const b of limbs) at(ctx, ...b);
  drop(ctx, trunk(h), x, top + 40, h);
  for (const [pc, bx, by] of limbs) { ctx.save(); ctx.translate(bx, by); drawPiece(ctx, pc, 'fill'); ctx.restore(); }
  const string = (set, x0, wide, y0, seed) => set.forEach(([u, dy, kind], i) => {
    const hx = x0 + u * wide;
    const a = 0.09 * Math.sin(time * 1.3 + i * 2 + seed) + 0.3 * brush(map, `h${seed}${i}`, hx, time, 24) + 0.24 * w * Math.sin(time * 3 + i);
    at(ctx, hung(kind), hx, y0 + dy, a);
    const g = Math.max(0, Math.sin(time * 0.9 + i * 2.3 + seed)) ** 18;
    if (g > 0.05) star(ctx, hx - Math.sin(a) * 40 + 3, y0 + dy + 38, 8 * g, 0.95 * g);
  });
  for (const b of L.BOUGHS) string(b.mid < x ? STRUNG.left : STRUNG.right, b.x, b.w, b.y, b.mid < x ? 1 : 2);
  string(STRUNG.nest, L.LOOT.x, L.LOOT.w, top, 3);
  at(ctx, crown(1), x, top + 6, -sway);
  at(ctx, heap(), L.LOOT.mid, top + 3);
  at(ctx, nest(L.LOOT.w), L.LOOT.mid, top);
  at(ctx, notstolen(), L.LOOT.mid, top + 38, 0.02 * Math.sin(time * 0.8) + 0.03 * tread(map, 'loot', L.LOOT, time));
  for (const l of L.LAMPS) if (l.art === 'lantern') at(ctx, lantern(), l.x, l.y, 0.06 * Math.sin(time * 1.1) + 0.2 * w * Math.sin(time * 2.3));
}

const sobOf = (map, time) => (map.live?.sings ? 0 : Math.max(...rumours(map, time).map((r) => r.sob)));
function theBud(ctx, map, time) {
  const { x, y } = L.BUD;
  const h = Math.round(y - L.FOLD.y);
  const open = ease(toward(map, 'bloom', map.live?.sings ? 1 : 0, time, 0.5));
  const sob = sobOf(map, time);
  const br = Math.sin(time * 0.9);
  if (open > 0.01) {
    glow(ctx, x, y - h * 0.5, 330 * open, '#ffe4b0', 0.5 * open, 300 * open);
    at(ctx, bloomback(), x, y - h * 0.42, 0.006 * Math.sin(time * 0.5), (0.5 + 0.5 * open) * (1 + 0.012 * br), (0.5 + 0.5 * open) * (1 + 0.016 * br));
    at(ctx, heart(), x, L.FOLD.y + 6, 0.03 * Math.sin(time * 0.8), open);
  }
  if (open < 0.98) { ctx.save(); ctx.globalAlpha *= 1 - open; at(ctx, budtip(), x, L.FOLD.y, 0.03 * sob * Math.sin(time * 15) + 0.012 * Math.sin(time * 0.6), 1 - 0.2 * open, (1 - 0.4 * open) * (1 + 0.02 * br)); ctx.restore(); }
  stand(ctx, doorway(), x, y);
  const lip = (l) => [l.x - x, l.x + l.w - x, l.y - y];
  const [wl, el] = [...L.LIPS].sort((a, b) => a.x - b.x).map(lip);
  // (only the bud's middle shakes: its petals are ledges, and stay where they are)
  const shake = 0.0032 * sob * Math.sin(time * 15);
  stand(ctx, bud(h, wl, el), x, y, shake, 1, 1);
  const shut = toward(map, 'thorns', map.live?.open ? 0 : 1, time, 0.5);
  if (shut > 0.01) { ctx.save(); ctx.globalAlpha *= shut; for (const k of [1, 0]) stand(ctx, thorns(k), x, y, shake * 1.6); ctx.restore(); }
  at(ctx, budname(), x, y - BUD_NAME, 0.018 * Math.sin(time * 0.7) + shake * 4);
  at(ctx, notice(Boolean(map.live?.sings)), x + 76, y - 84, 0.06 + 0.04 * Math.sin(time * 0.9) + 0.16 * brush(map, 'notice', x + 76, time, 26));
}

export const goAt = (map) => L.GO.x + L.GO.w / 2 + (L.GO.p.drift ? driftOffset(L.GO.p, map.clock ?? 0) : 0);
function theGoBetween(ctx, map, time) {
  const x = goAt(map);
  const fx = (L.POOL.x1 + L.POOL.x2) / 2;
  const fy = L.GY + 34;
  const y = L.GO.y;
  const lean = (x - fx) / 135;
  // one long stem, bending like somebody leaning over a wall
  const c = cr([[fx, fy], [fx - lean * 26, lerp(fy, y, 0.36)], [fx + lean * 34, lerp(fy, y, 0.74)], [x - lean * 8, y + 26]], false, 12);
  line(ctx, c, own(GREEN[3]), 12.4);
  line(ctx, c, GREEN[3], 10.4);
  line(ctx, c.map(([q, r]) => [q - 1.2, r]), GREEN[2], 6.6);
  line(ctx, c.map(([q, r]) => [q - 2.4, r]), GREEN[1], 3);
  for (const [u, s, k] of [[0.3, 1, 0], [0.46, -1, 1], [0.62, 1, 1]]) {
    const [q, r] = c[Math.round(u * (c.length - 1))];
    at(ctx, goleaf(k), q, r, s > 0 ? -0.5 + 0.08 * Math.sin(time + u * 9) - lean * 0.2 : 0.5 + 0.08 * Math.sin(time + u * 9) - lean * 0.2, s, 1);
  }
  at(ctx, gohead(L.GO.w), x, y, 0.02 * Math.sin(time * 1.4));
}

// ---------- the path ----------
export function drawHushStreet(ctx, map, cam, width, time, hero = {}) {
  if (!isHere(map)) return false;
  use(map);
  gladeState(map, hero, time);
  paintAhead(ctx, map, cam, (g, c, w) => {
    const m = blank(map);
    for (const pc of [...farPieces(), ...plantPieces(L), ...thingPieces(), bloomback()]) at(g, pc, 0, 0);
    for (const sings of [false, true]) for (const t of tales(sings, hero.name ?? '')) t.forEach((s, i) => at(g, said(s, 1, i === t.length - 1), 0, 0));
    drawHushGround(g, m, c, w, 0);
    paintPath(g, m, c, w, 0);
  });
  paintPath(ctx, map, cam, width, time);
  return false;
}
// where the whispers under the path are just now
const running = (map, time) => rumours(map, time).filter((r) => r.run).map((r) => ({ from: spotOf(r.run.from), to: spotOf(r.run.to), u: r.run.u, x: lerp(spotOf(r.run.from), spotOf(r.run.to), ease(r.run.u)) }));
function paintPath(ctx, map, cam, width, time) {
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  const see = (x0, x1) => vis(cam, width, x0, x1);
  const w = windy(map, time);
  const runs = L.TELLERS.length ? running(map, time) : [];
  for (const d of Object.values(L.DOORS)) if (d.kind === 'stem' && see(d.x - 110, d.x + 110)) {
    stand(ctx, woodsview(), d.x, d.y);
    glow(ctx, d.x, d.y - 50, 56, d.light ?? '#ffffff', 0.3 + 0.1 * Math.sin(time * 0.8), 62);
    for (let k = 0; k < 4; k++) { const u = mod(time * 0.08 + k / 4, 1); dot(ctx, d.x - 24 + 48 * hash(k + 3) + 5 * Math.sin(u * 8 + k), d.y - 8 - 80 * u, 1.5, 1.5, rgba('#fffbd8', 0.9 * Math.sin(Math.PI * u))); }
    stand(ctx, gate(), d.x, d.y);
    at(ctx, gatename(d.label.toUpperCase()), d.x, d.y - GATE_NAME, 0.016 * Math.sin(time * 0.8));
  }
  if (L.SIGN && see(L.SIGN.x - 90, L.SIGN.x + 90)) {
    stand(ctx, signpost(), L.SIGN.x, L.SIGN.y);
    at(ctx, signface(), L.SIGN.x, L.SIGN.y - 86, 0.02 * Math.sin(time * 0.8) + 0.12 * brush(map, 'sign', L.SIGN.x, time, 40));
  }
  bluebells(ctx, map, cam, width, time, runs.map((r) => r.x));
  const talk = rumours(map, time);
  L.TELLERS.forEach((t, k) => { if (see(t.x - 110, t.x + 110)) whisperer(ctx, map, time, t, k, talk); });
  if (L.UP && see(L.UP.x - 70, L.UP.x + 70)) {
    const b = breath(time);
    at(ctx, uphorn(), L.UP.x, L.UP.y - 28, 0.02 * Math.sin(time * 0.8), 1 + 0.07 * b.in - 0.03 * b.out, 1 - 0.06 * b.in + 0.07 * b.out);
    stand(ctx, upbase(), L.UP.x, L.UP.y, 0, 1 + 0.06 * b.in, 1 + 0.03 * b.in);
  }
  if (L.KEEPER && see(L.KEEPER.x - 60, L.KEEPER.x + 60)) theKeeper(ctx, map, time);
  if (L.COIL && see(L.COIL.x - 50, L.COIL.x + 50)) theCoil(ctx, map, time);
  for (const [a, b] of L.SLICES) {
    if (!see(a - 20, b + 20)) continue;
    const y0 = Math.round(L.groundY(a));
    // (a good way past its own ends, so the turf in one stretch meets the next)
    const [p, q] = [a - 420, b + 420];
    const prof = [[p, L.groundY(p)], ...L.TERRAIN.filter(([x]) => x > p && x < q && x !== a && x !== b), [a, L.groundY(a)], [b, L.groundY(b)], [q, L.groundY(q)]].sort((m, n) => m[0] - n[0]).map(([x, y]) => [x - a, Math.round((y - y0) * 10) / 10]);
    const here = prof.filter(([x]) => x >= 0 && x <= b - a).map((e) => e[1]);
    at(ctx, bed(a, prof, b - a, Math.min(...here), L.H - y0 + 48), a, y0);
  }
  theThread(ctx, map, cam, width, time, runs);
  if (L.POOL && see(L.POOL.x1 - 60, L.POOL.x2 + 60)) thePool(ctx, map, time, runs);
  if (L.PUDDLE && see(L.PUDDLE.x - 60, L.PUDDLE.x + 60)) thePuddle(ctx, map, time);
  if (L.BUD && !map.live?.sings && see(L.BUD.x - 150, L.BUD.x + 150)) for (const [k, dx] of [[0, -92], [1, 88]]) stand(ctx, drift(k), L.BUD.x + dx, L.groundY(L.BUD.x + dx));
  void w;
  ctx.restore();
}

// One of them: it leans towards whoever is telling it (from the bud's side), then leans the other way and passes it on.
// Come near and it stops, looks at the sky, and hums.
function whisperer(ctx, map, time, t, k, talk) {
  const you = near(map, t.x, t.y, HUSH, 110);
  const hush = toward(map, `hush${k}`, you ? 1 : 0, time, 4);
  const tell = Math.max(...talk.map((r) => r.who[k].tell));
  const hear = Math.max(...talk.map((r) => r.who[k].hear));
  const way = k === 0 ? Math.sign((L.BUD?.x ?? 1e5) - t.x) || 1 : Math.sign(L.TELLERS[k - 1].x - t.x) || 1; // where it comes from
  const w = windy(map, time);
  const sway = 0.02 * Math.sin(time * 0.9 + k * 2) + 0.05 * w + (map.live?.sings ? 0.04 * Math.sin(time * 2.6 + k) : 0);
  // while it talks it bobs along with the words
  const a = (1 - hush) * (ease(hear) * way * 1.02 - ease(tell) * way * (1.08 + 0.05 * Math.sin(time * 11))) + hush * 0.34 * Math.sin(time * 2.2) + (1 - tell) * (1 - hear) * 0.16 * Math.sin(time * 0.5 + k * 2);
  stand(ctx, teller(t.art), t.x, t.y, sway);
  const hornAt = (b, r, s = 1) => { const [nx, ny] = neckOf(t.art, b); const [c, q] = [Math.cos(sway), Math.sin(sway)]; at(ctx, horn(t.art, b), t.x + nx * c - ny * q, t.y + ny * c + nx * q, r, s * (1 + 0.04 * tell * Math.sin(time * 13)), s * (1 - 0.04 * tell * Math.sin(time * 13))); };
  if (t.art === 'twins') hornAt(true, a * 0.9 + 0.1 * Math.sin(time * 1.1) - hush * 0.2);
  hornAt(false, a, 1);
}
// where a whisperer's mouth is when it leans `way`-wards to tell
function mouthOf(t, way) {
  const k = KIND[t.art];
  const [nx, ny] = neckOf(t.art);
  return [t.x + nx - way * Math.sin(1.08) * k.l, t.y + ny - Math.cos(1.08) * k.l];
}

// the flower that whispers straight up: a long breath in, a long breath out
export const BREATHE = 5.2;
const breath = (time) => { const t = mod(time, BREATHE); return { in: ease(t / 1.8) * (1 - ease((t - 1.8) / 0.4)), out: ease((t - 1.8) / 0.4) * (1 - ease((t - 4) / 1)) }; };

// the one that isn't telling: it fills up with it, nearly, nearly; then swallows
export const SWELL = 7.5;
function theKeeper(ctx, map, time) {
  const { x, y } = L.KEEPER;
  const t = mod(time, SWELL);
  const full = ease(t / 4.4) * (1 - ease((t - 5) / 0.35));
  const gulp = clamp((t - 5) / 1.2, 0, 1);
  const nigh = toward(map, 'keep', near(map, x, y, 70, 100) ? 1 : 0, time, 2);
  const r = 0.03 * Math.sin(time * 0.8) + 0.03 * full * Math.sin(time * 21) - 0.2 * nigh * Math.sign((map.live?.you?.x ?? x) - x);
  stand(ctx, keeperbody(), x, y);
  // the gulp going down
  if (gulp > 0 && gulp < 1) { const gy = y - 56 + 48 * gulp; dot(ctx, x + 2, gy, 6.2, 7, own(GREEN[2])); dot(ctx, x + 2, gy, 5.2, 6, GREEN[2]); }
  at(ctx, keepersign(), x - 2, y - 36, 0.05 * Math.sin(time * 1.1) + 0.2 * brush(map, 'keepsign', x, time, 34));
  at(ctx, keeperhead(), x, y - 56, r, 1 + 0.17 * full, 1 + 0.06 * full - 0.12 * Math.sin(Math.PI * clamp((t - 5) / 0.6, 0, 1)));
}

// the tendril wound up like a spring, its leaf on top
function theCoil(ctx, map, time) {
  const { x, y, art } = L.COIL;
  const u = thrown(map, art, x);
  const up = u < 1.6 ? 46 * Math.exp(-u * 3.2) * Math.cos(u * 13) : 0;
  const h = Math.max(7, 25 + up + 0.8 * Math.sin(time * 1.6));
  const pts = Array.from({ length: 61 }, (_, i) => { const q = i / 60; return [x + (13 - 2 * q) * Math.cos(q * TAU * 3.5), y + 1 - h * q + 2.6 * Math.sin(q * TAU * 3.5)]; });
  line(ctx, pts, own(GREEN[3]), 6.6);
  line(ctx, pts, GREEN[3], 5);
  line(ctx, pts.map(([a, b]) => [a, b - 0.8]), GREEN[1], 2.4);
  at(ctx, coilpad(), x, y - h - 2, 0.04 * Math.sin(time * 1.3));
}

// the root they're all joined by, and what runs along it
function theThread(ctx, map, cam, width, time, runs) {
  const X0 = Math.max(0, cam.x - 20);
  const X1 = Math.min(L.BUD?.x ?? L.WIDTH, cam.x + width + 20);
  const first = Math.min(...L.TELLERS.map((t) => t.x), L.WIDTH);
  let run = [];
  const root = (c) => { line(ctx, c, rgba('#5c4868', 0.45), 4.4); line(ctx, c, '#d8bcd6', 2.4); };
  const ink = () => { if (run.length > 1) { root(run); line(ctx, run.map(([x, y]) => [x, y - 0.6]), rgba('#fff2f6', 0.8), 0.9); } run = []; };
  for (let x = Math.max(first, Math.floor(X0 / 10) * 10); x <= X1; x += 10) { if (L.POOL && x > L.POOL.x1 - 14 && x < L.POOL.x2 + 14) ink(); else run.push([x, threadY(L, x)]); }
  ink();
  // at the pool it dives, and comes up the other side
  for (const [x, d] of L.POOL ? [[L.POOL.x1 - 10, 1], [L.POOL.x2 + 10, -1]] : []) if (x > X0 - 30 && x < X1 + 30) { const e = x - d * 10; const c = cr([[e, threadY(L, e)], [x, threadY(L, x) + 1], [x + d * 10, L.H - 4], [x + d * 14, L.H + 10]], false, 6); root(c); }
  if (L.BUD && L.BUD.x < X1 + 10) { const { x, y } = L.BUD; const c = cr([[x - 2, threadY(L, x)], [x + 12, threadY(L, x) - 5], [x + 16, y + 4]], false, 6); root(c); }
  for (const t of L.TELLERS) if (t.x > X0 - 10 && t.x < X1 + 10) { const c = cr([[t.x, t.y + 6], [t.x + 3, t.y + 18], [t.x - 1, threadY(L, t.x)]], false, 5); root(c); }
  const tint = map.live?.sings ? '#ffe89c' : '#d8ccff';
  for (const r of runs) {
    const d = Math.sign(r.to - r.from);
    const f = Math.sin(Math.PI * clamp(r.u * 1.02, 0, 1)) ** 0.4;
    for (let i = 0; i < 9; i++) { const x = r.x - d * i * 9; if ((x - r.from) * d < 0 || inPool(x)) continue; const y = threadY(L, x); if (!i) glow(ctx, x, y, 30, tint, 0.85 * f, 22); dot(ctx, x, y, 3.6 - i * 0.34, 2.8 - i * 0.26, rgba(i ? tint : '#ffffff', f * (1 - i / 9.5))); }
  }
}

// Its water, in a bowl whose ends run up the bank (`dip` how far past the bottom): never a straight slope of water.
function poolShape(ctx, dip = 5) {
  const { x1, x2, y } = L.POOL;
  const b = Math.max(...L.TERRAIN.filter(([x]) => x > x1 && x < x2).map((p) => p[1])) + dip;
  ctx.beginPath();
  ctx.moveTo(x1 - 8, y);
  ctx.bezierCurveTo(x1 + 10, y + 1, x1 + 14, b, x1 + 54, b);
  ctx.lineTo(x2 - 54, b);
  ctx.bezierCurveTo(x2 - 14, b, x2 - 10, y + 1, x2 + 8, y);
  ctx.closePath();
}
// what drops in it: from the Go-Between's petals, one at a time
const DROP = 2.6;
function thePool(ctx, map, time, runs) {
  const { x1, x2, y } = L.POOL;
  // (the bank goes on down under the water)
  ctx.beginPath();
  ctx.moveTo(x1 - 6, L.groundY(x1 - 6) + 2);
  for (const [x, b] of L.TERRAIN.filter(([q]) => q > x1 && q < x2)) ctx.lineTo(x, b + 3);
  ctx.lineTo(x2 + 6, L.groundY(x2 + 6) + 2);
  ctx.lineTo(x2 - 4, y + 1);
  ctx.lineTo(x1 + 4, y + 1);
  ctx.closePath();
  const m = ctx.createLinearGradient(0, y, 0, y + 28);
  for (const [u, c] of [[0, GREEN[1]], [0.4, GREEN[2]], [1, mixHex(GREEN[2], GREEN[3], 0.5)]]) m.addColorStop(u, c);
  ctx.fillStyle = m;
  ctx.fill();
  poolShape(ctx);
  const g = ctx.createLinearGradient(0, y, 0, y + 30);
  for (const [u, c] of [[0, '#eee8ff'], [0.22, '#c8c8fc'], [0.62, '#a0a0ec'], [0.96, rgba('#90a4d4', 0)]]) g.addColorStop(u, c);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.save();
  ctx.clip();
  for (let k = 0; k < 12; k++) { const u = mod(hash(k) + time * 0.008 * (k % 2 ? 1 : -1), 1); const x = lerp(x1, x2, u); const l = 10 + 20 * hash(k * 3); line(ctx, [[x - l, y + 3 + 15 * hash(k * 5)], [x + l, y + 3 + 15 * hash(k * 5)]], rgba('#ffffff', 0.16 + 0.2 * Math.sin(Math.PI * u)), 1.5); }
  ctx.restore();
  line(ctx, Array.from({ length: 25 }, (_, i) => [lerp(x1 - 7, x2 + 7, i / 24), y + 0.7 * Math.sin(time * 1.1 + i * 0.9)]), '#fbf8ff', 1.8);
  for (const [k, u] of [[0, 0.16], [1, 0.74], [0, 0.88]]) at(ctx, pad(k), lerp(x1, x2, u), y + 2 + 0.9 * Math.sin(time * 1.1 + u * 9), 0.02 * Math.sin(time * 0.9 + u * 5));
  if (L.GO) at(ctx, gofoot(), (x1 + x2) / 2, L.GY + 22);
  // the drops, each heard all over: rings that go right to the bank
  for (let k = 0; k < 2; k++) {
    const s = mod(time + (k * DROP) / 2, DROP);
    const x = lerp(x1 + 40, x2 - 40, hash(Math.floor((time + (k * DROP) / 2) / DROP) + k * 7));
    for (const d of [0, 0.3, 0.6]) { const u = (s - d) / 1.7; if (u > 0 && u < 1) ringAt(ctx, x, y + 3, u, 40, 0.95); }
  }
  // a whisper has no root to run along here, so it goes across as a ripple
  for (const r of runs) if (inPool(r.x)) { for (const d of [0, 10, 20]) { const x = r.x + d * Math.sign(r.from - r.to); if (inPool(x)) ringAt(ctx, x, y + 2, 0.3 + d / 40, 24, 1); } glow(ctx, r.x, y + 2, 34, '#f4ecff', 0.8, 12); }
  for (const [d, x] of [[-1, x1], [1, x2]]) at(ctx, poolside(-d), x, y - 4);
  // (it dips at the far end when you stand there: only its shadow says so)
  if (L.LEAF) { const f = L.LEAF; dot(ctx, f.mid + 22, y + 4, f.w * 0.36, 2.6, rgba('#6c68b8', 0.3)); at(ctx, hushleaf(f.w), f.x, f.y); }
}

// the puddle kids' puddle: a board from a ship comes up, has a look, and goes back down
export const BOB = 9;
function thePuddle(ctx, map, time) {
  const { x, y } = L.PUDDLE;
  stand(ctx, boots(0), x - 40, y);
  at(ctx, puddle(), x, y + 3);
  const t = mod(time, BOB);
  const up = ease((t - 2) / 0.8) * (1 - ease((t - 6.4) / 1));
  if (up > 0.02) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(x - 60, y - 40, 120, 45);
    ctx.clip();
    at(ctx, plank(), x + 8, y + 12 - 12 * up + 1.3 * Math.sin(time * 2.1), -0.1 + 0.07 * Math.sin(time * 1.6));
    ctx.restore();
  }
  for (const s of [2, 6.6]) { const u = (t - s) / 1.5; if (u > 0 && u < 1) ringAt(ctx, x + 8, y + 5, u, 34, 0.9); }
  // and a splash: somebody has just jumped in it and run away
  const j = mod(time + 1, BOB);
  if (j < 0.8) for (let k = 0; k < 9; k++) { const a = -Math.PI * (0.12 + (0.76 * k) / 8); const u = j / 0.8; dot(ctx, x - 12 + Math.cos(a) * 34 * u, y + 2 + Math.sin(a) * 40 * u + 52 * u * u, 2.2 * (1 - u * 0.5), 2.8 * (1 - u * 0.5), rgba('#b8c8ff', 1 - u * 0.5)); }
  stand(ctx, boots(1), x + 42, y);
}

// ---------- what's going on ----------
export function drawHushLife(ctx, map, cam, width, height, time) {
  if (!isHere(map) || !L) return;
  const night = map.night ?? 0;
  const w = windy(map, time);
  const sings = Boolean(map.live?.sings);
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  const see = (x0, x1) => vis(cam, width, x0, x1);
  // a breath going up from the flower that whispers at the sky
  if (L.BREATH && see(L.BREATH.x - 50, L.BREATH.x + 50)) {
    const { x, top, bottom } = L.BREATH;
    for (let k = 0; k < 9; k++) {
      const u = mod(time * 0.24 + k / 9, 1);
      const y = lerp(bottom - 92, top - 10, u);
      const r = 5 + 6 * u;
      const a = Math.sin(Math.PI * u) ** 0.6 * 0.75;
      const dx = Math.sin(u * 9 + k * 2 + time * 0.4) * 9;
      const d = k % 2 ? 1 : -1;
      const c = Array.from({ length: 17 }, (_, i) => { const q = i / 16; const b = d * q * TAU * 1.2 + Math.PI / 2; return [x + dx + d * r + Math.cos(b) * r * (1 - 0.62 * q) * -d, y + Math.sin(b) * r * (1 - 0.62 * q)]; });
      line(ctx, c, rgba('#b0a4e4', a * 0.4), 4);
      line(ctx, c, rgba(sings ? '#fff4c8' : '#ffffff', a), 2.2);
    }
  }
  // poems: she writes one, hates it, and out it goes. (Once she's better she folds them.)
  if (L.BUD && L.FOLD && see(L.BUD.x - 200, L.BUD.x + 200)) {
    const { x, y } = L.BUD;
    const y0 = L.FOLD.y - 6;
    for (let k = 0; k < 2; k++) {
      const P = sings ? 9 : 5.6;
      const s = time + (k * P) / 2;
      const n = Math.floor(s / P) * 2 + k;
      const t = mod(s, P);
      const d = n % 2 ? 1 : -1;
      if (sings) {
        const u = t / 6;
        if (u < 1) { const px = x + d * (190 * u + 30 * Math.sin(u * 7)); const py = y0 - 70 * Math.sin(u * 5) * (1 - u * 0.4) - 60 * u; at(ctx, dart(k), px, py, d * (-0.35 * Math.cos(u * 5)), d, 1); }
        continue;
      }
      const u = t / 1.9;
      if (u < 1) { const px = x + d * (14 + 92 * u); at(ctx, ball(n % 3), px, y0 + (y - 8 - y0) * u * u * 1.0 - 120 * u * (1 - u) * 1.3, d * u * 9); }
    }
  }
  // what's being said. (Not while you can hear.)
  const talk = rumours(map, time);
  L.TELLERS.forEach((t, k) => {
    if (!see(t.x - 220, t.x + 220)) return;
    const hush = toward(map, `hush${k}`, near(map, t.x, t.y, HUSH, 110) ? 1 : 0, time, 4);
    const way = k === 0 ? Math.sign((L.BUD?.x ?? 1e5) - t.x) || 1 : Math.sign(L.TELLERS[k - 1].x - t.x) || 1;
    const [mx, my] = mouthOf(t, way);
    for (const r of talk) {
      const q = r.who[k];
      const a = q.tell * (1 - hush);
      if (a < 0.02) continue;
      const last = k === L.TELLERS.length - 1;
      ctx.save();
      ctx.globalAlpha *= Math.min(1, a * 1.4);
      at(ctx, said(q.text, way, last), mx - way * 30, my - (last ? 44 : 34) - 3 * a, 0.02 * Math.sin(time * 2 + k), 0.6 + 0.4 * ease(a * 1.2));
      ctx.restore();
    }
    // caught: it looks the other way and hums
    if (hush > 0.05) {
      const [nx, ny] = neckOf(t.art);
      for (let i = 0; i < 3; i++) { const u = mod(time * 0.5 + i / 3, 1); note(ctx, t.x + nx + 8 * Math.sin(u * 7 + i * 2) + 10 * u, t.y + ny - KIND[t.art].l - 8 - 34 * u, hush * Math.sin(Math.PI * u), i); }
    } else if (sings) for (let i = 0; i < 2; i++) { const [nx, ny] = neckOf(t.art); const u = mod(time * 0.36 + i / 2 + k * 0.2, 1); note(ctx, t.x + nx + 12 * Math.sin(u * 6 + i * 2), t.y + ny - KIND[t.art].l - 6 - 40 * u, 0.9 * Math.sin(Math.PI * u), i + k); }
  });
  // a sob, coming out of the top of the bud: tears on the petals
  const sob = sobOf(map, time);
  if (L.BUD && L.FOLD && sob > 0.05 && see(L.BUD.x - 100, L.BUD.x + 100)) for (let k = 0; k < 6; k++) { const u = mod(time * 1.1 + k / 6, 1); const d = k % 2 ? 1 : -1; dot(ctx, L.BUD.x + d * (16 + 46 * u), L.FOLD.y - 4 - 34 * u + 66 * u * u, 2.1, 3, rgba('#a8ccff', sob * (1 - u))); dot(ctx, L.BUD.x + d * (16 + 46 * u) - 0.6, L.FOLD.y - 5 - 34 * u + 66 * u * u, 0.7, 1, rgba('#ffffff', sob * (1 - u))); }
  // bells you've stepped on: the ring goes out
  L.BELLS.forEach((b, i) => { const q = map.live?.v?.[`t:bell${i}`]; const u = q ? (time - q.t) / 1.1 : 2; if (u > 0 && u < 1) for (const d of [0, 0.18]) if (u > d) ringAt(ctx, b.mid, b.y + 66, (u - d) / (1 - d), 66, 0.9); });
  // drips off the Go-Between
  if (L.GO && L.POOL && see(L.POOL.x1, L.POOL.x2)) { const t = mod(time * 0.5, 1); if (t < 0.5) { const x = clamp(goAt(map), L.POOL.x1 + 10, L.POOL.x2 - 10); const u = t / 0.5; dot(ctx, x + 14, lerp(L.GO.y + 34, L.POOL.y, u * u), 1.6, 2.6, rgba('#f4f0ff', 0.95)); } }
  // blossom coming down off the fairies' tree
  if (L.TREE && L.LOOT && see(L.TREE.x - 330, L.TREE.x + 330)) for (let k = 0; k < 13; k++) {
    const u = mod(time * (0.045 + 0.02 * hash(k)) + hash(k * 3), 1);
    const x = L.TREE.x - 250 + 500 * hash(k * 1.7) + 20 * Math.sin(u * 14 + k) + 130 * w * u;
    const y = lerp(L.LOOT.y - 40, L.TREE.y - 2, u);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(u * 9 + k);
    ctx.scale(1, 0.4 + 0.6 * Math.abs(Math.cos(u * 17 + k)));
    const a = Math.min(1, u * 8, (1 - u) * 8);
    dot(ctx, 0.6, 0.8, 3.4, 2.4, rgba(APRI[3], 0.8 * a));
    dot(ctx, 0, 0, 3, 2, rgba(k % 3 ? APRI[1] : ROSE[1], a));
    ctx.restore();
  }
  void night;
  ctx.restore();
}
// a hummed note, the innocent kind
function note(ctx, x, y, a, k) {
  if (a < 0.03) return;
  const c = [LILAC[3], ROSE[3], BLUE[3]][k % 3];
  ctx.save();
  ctx.globalAlpha *= a;
  line(ctx, [[x + 2.6, y], [x + 2.6, y - 10], [x + 7, y - 7.6]], CREAM[0], 4);
  dot(ctx, x, y, 4.4, 3.8, CREAM[0], -0.3);
  line(ctx, [[x + 2.6, y], [x + 2.6, y - 10], [x + 7, y - 7.6]], c, 1.8);
  dot(ctx, x, y, 3, 2.4, c, -0.3);
  ctx.restore();
}

// ---------- over everything ----------
export function drawHushFront(ctx, map, cam, width, height, time) {
  if (!isHere(map) || !L) return;
  const night = map.night ?? 0;
  const w = windy(map, time);
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  const see = (x0, x1) => vis(cam, width, x0, x1);
  // the near side of the pool, over whoever's wading
  if (L.POOL && see(L.POOL.x1, L.POOL.x2)) {
    const { y } = L.POOL;
    ctx.save();
    poolShape(ctx);
    ctx.clip();
    const c = [150, 150, 238].map((v, i) => Math.round(lerp(v, [76, 74, 166][i], night))).join();
    const g = ctx.createLinearGradient(0, y, 0, y + 30);
    for (const [u, a] of [[0, 0.4], [0.62, 0.42], [0.96, 0]]) g.addColorStop(u, `rgba(${c},${a})`);
    ctx.fillStyle = g;
    ctx.fillRect(L.POOL.x1 - 10, y + 1, L.POOL.x2 - L.POOL.x1 + 20, 40);
    ctx.restore();
    const you = map.live?.you;
    if (you && inPool(you.x) && you.y > y) for (let k = 0; k < 2; k++) ringAt(ctx, you.x, y + 2, mod(time * 0.8 + k / 2, 1), 26, 0.9);
  }
  // a few low ones this side of your feet
  const you = map.live?.you;
  const gap = 46;
  for (let k = Math.floor((cam.x - 20) / gap); k <= (cam.x + width + 20) / gap; k++) {
    const x = k * gap + 24 * hash(k * 1.9);
    if (hash(k * 3.7) > 0.6 || bare(x)) continue;
    const y = L.groundY(x);
    const by = you ? x - you.x : 1e4;
    const on = you && Math.abs(you.y - y) < 26 && Math.abs(by) < 30;
    const d = ease(toward(map, `f${k}`, on ? 1 : 0, time, on ? 6 : 0.7));
    ctx.save();
    ctx.globalAlpha *= (1 - 0.45 * night) * (1 - 0.8 * d);
    stand(ctx, tuft(mod(k, 3)), x, y + 5, 0.04 * Math.sin(time * 1.2 + k) + (by >= 0 ? 0.4 : -0.4) * d + 0.14 * w, 1, 1 - 0.4 * d);
    ctx.restore();
  }
  if (night > 0.02) {
    const lit = (x, y, r, c, a, ry = r) => see(x - r, x + r) && glow(ctx, x, y, r, c, a * night, ry);
    for (const l of L.LAMPS) { lit(l.x, l.y, l.art === 'lantern' ? 78 : 64, l.art === 'lantern' ? '#ffd88c' : l.art === 'bell' ? '#a8b0ff' : '#ffc8d8', 0.46 + 0.05 * Math.sin(time * 1.2 + l.x)); lit(l.x, l.y, 18, '#fff4e4', 0.4); }
    for (const d of Object.values(L.DOORS)) if (d.kind === 'stem') lit(d.x, d.y - 46, 56, d.light ?? '#ffffff', 0.34, 62);
    if (L.BUD) { lit(L.BUD.x, L.BUD.y - 30, 70, '#ffd0a0', 0.5, 60); lit(L.BUD.x, L.BUD.y - 210, 190, map.live?.sings ? '#ffd8a8' : '#ff9cb8', 0.26, 220); }
    if (L.POOL) lit((L.POOL.x1 + L.POOL.x2) / 2, L.POOL.y + 4, 170, '#b4b0ff', 0.3, 22);
    if (L.UP) lit(L.UP.x, L.UP.y - 80, 50, '#ffe8a0', 0.4);
    // the whisper is easier to see in the dark
    for (const r of L.TELLERS.length ? running(map, time) : []) if (!inPool(r.x)) lit(r.x, threadY(L, r.x) - 6, 46, '#e4d8ff', 0.8, 30);
    // and the bluebells have a little light in each of them
    for (let k = Math.floor((cam.x - 20) / 34); k <= (cam.x + width + 20) / 34; k++) { const x = k * 34 + 20 * hash(k * 2.1); if (bare(x)) continue; const b = clamp(0.35 + 0.6 * Math.sin(time * (0.5 + 0.4 * hash(k)) + k * 2.1), 0, 1); lit(x, L.groundY(x) - 16 - 12 * hash(k * 3), 15, '#b8b4ff', 0.7 * b); }
  }
  ctx.restore();
  // the wind, once it's back: petals and seeds, all going the same way
  if (w > 0.02) for (let k = 0; k < 18; k++) {
    const x = mod(k * 131 + phase(map, `hushbell:gust${k}`, time, 130 + 90 * hash(k)) - cam.x * 1.1, width + 80) - 40;
    const y = mod(hash(k * 3) * (height + 60) + 24 * Math.sin(time * 1.1 + k) - cam.y, height + 40) - 20;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(time * 1.4 + k);
    ctx.scale(1, 0.4 + 0.5 * Math.abs(Math.sin(time * 2 + k)));
    dot(ctx, 0.6, 0.8, 4.8, 2.7, rgba('#b88cc4', 0.5 * w));
    dot(ctx, 0, 0, 4.3, 2.2, rgba([APRI[1], LILAC[1], ROSE[1], GOLD[0]][k % 4], w));
    ctx.restore();
  }
}
