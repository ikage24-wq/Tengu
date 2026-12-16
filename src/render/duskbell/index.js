// Twilight Ruins (remade from scratch 2026-12-16, docs/remakes/twilight-ruins.md; data/maps/ruins.js, `painted: 'duskbell'`).
// The moon moths still ring the dusk bell, and while its note lasts the castle remembers it was one: the fallen stones get
// up and go home, the missing towers stand there in moonlight, the armour comes to attention. Then it all sits down again.
//   drawDuskBack     the far view (back.js; scenery.js)
//   drawDuskGround   the castle, every ledge and every way up
//   drawDuskStreet   the stones that get up, the things on the floors, the floor (town.js drawStreet)
//   drawDuskLife     the wisp-light and the candles in it, the bell's ring going out, leaves, seeds, feathers
//   drawDuskFront    over the night's shade: what gives light
// The still parts are painted once (bossart/kit.js pieces: stone, things). Every position is read from the map (layout.js),
// so whatever the studio moves, this draws there.
import { paintAhead, drawPlanted } from '../bossart/kit.js';
import { driftOffset } from '../../world/physics.js';
import { dateOf } from '../../world/calendar.js';
import { phase } from '../phase.js';
import { vis, live, remember, blank, toward, near, windy, brush, settle, line, dot, steam, star, ringAt, cloth } from '../livekit.js';
import { layoutOf, thingsOf } from './layout.js';
import { drawFar, farPieces, MOON, moonAt, moonClear } from './back.js';
import { TAU, lerp, clamp, cr, rgba, hash, at, stand, drop, glow, mod, ease, INK, edge, BLUE, CREEP, BRASS, OAK, MEM } from './paint.js';
import * as S from './stone.js';
import * as T from './things.js';

const isHere = (map) => map?.look?.painted === 'duskbell';
let L = null;
const use = (map) => { L = layoutOf(map); };

// ---------- the bell ----------
// It's rung every so often; climb its rope and you ring it yourself. Its note goes out along the castle (WAVE px a
// second), and each part remembers itself as it arrives, for HOLD seconds.
export const PERIOD = 26;
const STRIKE = 0.45; // the first swing, up to where the clapper lands
const WAVE = 1100;
const HOLD = 8;
const AGAIN = 11; // it won't be rung twice on top of itself
const bellX = () => L.BELFRY?.mid ?? L.WIDTH / 2;
export const bellRope = (L1) => L1.ROPES.find((r) => L1.BELFRY && r.top === L1.BELFRY.y && r.x > L1.BELFRY.x && r.x < L1.BELFRY.x1) ?? null;
export function tollAt(map, time) {
  const v = live(map, time).v;
  const b = v.toll ?? (v.toll = { t: time - PERIOD + 4, by: null });
  if (time < b.t) b.t = time - PERIOD + 4;
  const r = bellRope(layoutOf(map));
  const you = map.live.you;
  const on = Boolean(r && you) && Math.abs(you.x - r.x) < 9 && you.y > r.top + 16 && you.y < r.bottom - 10;
  if (on && time - b.t > AGAIN) { b.t = time; b.by = 'you'; } else if (time - b.t > PERIOD) { b.t = time; b.by = null; }
  return b.t;
}
// how much the castle remembers itself, `d` px from the bell: 0 a ruin, 1 as it was
export function recallAt(map, time, d) {
  const u = time - tollAt(map, time) - STRIKE - d / WAVE;
  return u < 0 ? 0 : u < HOLD ? ease(u / 1.1) : 1 - ease((u - HOLD) / 2.4);
}
const recall = (map, time, x) => recallAt(map, time, Math.abs(x - bellX()));
// The note gives everything hanging a push as it goes by, outward from the bell: a small pull back, the swing, two or three
// smaller ones, still (livekit.js settle). `k` how light the thing is.
const push = (map, time, x, k = 1) => Math.sign(x - bellX() || 1) * k * settle(time - tollAt(map, time) - STRIKE - Math.abs(x - bellX()) / WAVE, { freq: 2.7, damp: 0.55 });
const sinking = (map, time, x) => time - tollAt(map, time) - STRIKE - Math.abs(x - bellX()) / WAVE > HOLD;

// something that's only remembered: it draws itself from its foot up, and shimmers
function ghost(ctx, pc, x, y, q, time, box) {
  if (q < 0.01) return;
  ctx.save();
  ctx.translate(x, y);
  if (q < 0.99) { ctx.beginPath(); ctx.rect(box[0], lerp(box[3], box[1], ease(q * 1.15)), box[2] - box[0], box[3] - box[1] + 20); ctx.clip(); }
  ctx.globalAlpha *= Math.min(1, q * 1.4) * (0.86 + 0.14 * Math.sin(time * 2.6 + x * 0.01));
  at(ctx, pc, 0, 0);
  ctx.restore();
}
function flame(ctx, x, y, r, time, seed) {
  const f = 1 + 0.14 * Math.sin(time * 10 + seed * 3) + 0.08 * Math.sin(time * 16.1 + seed);
  const tip = 0.8 * Math.sin(time * 6 + seed);
  glow(ctx, x, y - r, r * 6, '#ffc878', 0.45);
  for (const [k, c] of [[1.24, rgba('#b84a44', 0.8)], [1, BRASS[2]], [0.6, BRASS[0]]]) {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.moveTo(x + tip, y - r * 2.6 * f * k);
    ctx.bezierCurveTo(x + r * 0.7 * k, y - r * 1.4 * k, x + r * k, y - r * 0.8 * k, x + r * 0.7 * k, y - r * 0.2 * k);
    ctx.bezierCurveTo(x + r * 0.4 * k, y + r * 0.4 * k, x - r * 0.4 * k, y + r * 0.4 * k, x - r * 0.7 * k, y - r * 0.2 * k);
    ctx.bezierCurveTo(x - r * k, y - r * 0.8 * k, x - r * 0.5 * k, y - r * 1.4 * k, x + tip, y - r * 2.6 * f * k);
    ctx.fill();
  }
}
// a Z off somebody asleep
function zed(ctx, x, y, r, a) {
  const z = [[x - r, y - r], [x + r, y - r], [x - r, y + r], [x + r, y + r]];
  ctx.save();
  ctx.globalAlpha *= a;
  line(ctx, z, INK, 2.8);
  line(ctx, z, '#ffffff', 1.5);
  ctx.restore();
}

// ---------- the stones that get up ----------
// Worked out from the map: every gap in the castle has its stones, each with its place in the wall (`hx, hy`) and the spot
// it fell to (`x, y`: the floor under it, clear of everything that stands there).
let STONES = { key: null, list: [] };
export function stonesOf(map) {
  const L1 = layoutOf(map);
  if (STONES.key === L1.key) return STONES.list;
  const floors = map.platforms.filter((p) => p.w > 150 && !p.drift && p.art !== 'buttress');
  const floor = (x, y) => Math.min(L1.groundY(x), ...floors.filter((p) => x > p.x + 14 && x < p.x + p.w - 14 && p.y >= y).map((p) => p.y));
  const taken = [
    ...thingsOf(map).map((t) => [t.x + t.x0 - 20, t.x + t.x1 + 20, t.y]),
    ...Object.values(L1.DOORS).map((d) => [d.x - 70, d.x + 70, d.y]),
    ...L1.ROPES.flatMap((r) => [[r.x - 28, r.x + 28, r.bottom], [r.x - 28, r.x + 28, r.top]]),
    ...L1.NODES.map((n) => [n.x - 40, n.x + 40, n.y]),
  ];
  const list = [];
  const add = (hx, hy, spread, s = 1, shard = false) => {
    const k = list.length;
    for (let i = 0; i < 18; i++) {
      const x = hx + spread * (hash(k * 2.7) - 0.5) + (i % 2 ? -1 : 1) * Math.ceil(i / 2) * 24;
      if (x < 30 || x > L1.WIDTH - 30) continue;
      const y = floor(x, hy + 20);
      const r = (shard ? 36 : 22) * s;
      if (taken.some(([a, b, v]) => x + r > a && x - r < b && Math.abs(v - y) < 26)) continue;
      taken.push([x - r * 0.8, x + r * 0.8, y]);
      list.push({ hx, hy, x, y, s, k, shard, late: 0.5 * hash(k * 1.3), turn: (hash(k * 3.1) > 0.5 ? 1 : -1) * TAU });
      return;
    }
  };
  // between one piece of wall and the next
  const row = [L1.GATE, ...L1.WALLS, L1.BELFRY].filter(Boolean);
  for (let i = 1; i < row.length; i++) {
    const [a, b] = [row[i - 1], row[i]];
    const gap = b.x - a.x1;
    const n = gap > 120 ? 11 : 3;
    for (let k = 0; k < n; k++) { const u = ((k % 6) + 0.5) / Math.min(n, 6); add(a.x1 + gap * u, lerp(a.y, b.y, u) + 20 + Math.floor(k / 6) * 30 + (n < 4 ? k * 30 : 0), gap * 0.6 + 40, 0.9 + 0.35 * hash(k + i * 5)); }
  }
  if (L1.BELFRY) for (const [dx, dy, s] of [[-26, -206, 1], [4, -216, 1.1], [34, -202, 1], [-44, -182, 0.9], [50, -184, 0.9]]) add(L1.BELFRY.mid + dx, L1.BELFRY.y + dy, 260, s);
  if (L1.DOME) {
    const D = L1.DOME;
    for (const [u, f, s] of [[0.3, 0.8, 1], [0.42, 0.84, 1.1], [0.6, 0.84, 1], [0.7, 0.78, 1.1], [0.36, 0.5, 0.9], [0.64, 0.5, 1]]) add(D.x + Math.cos(Math.PI * (1 - u)) * D.rx * f, D.y - Math.sin(Math.PI * u) * D.ry * f, 320, s, true);
  }
  if (L1.KEEPTOP) for (let k = 0; k < 8; k++) add(L1.KEEPTOP.x + 20 + 60 * (k % 2) + 26 * hash(k), L1.KEEPTOP.y + 40 + k * 46, 190, 0.9 + 0.4 * hash(k * 3));
  STONES = { key: L1.key, list };
  return list;
}
function theStones(ctx, map, time, see) {
  for (const o of stonesOf(map)) {
    if (!see(Math.min(o.x, o.hx) - 50, Math.max(o.x, o.hx) + 50)) continue;
    const q = clamp((recall(map, time, o.hx) - o.late * 0.5) / (1 - o.late * 0.5), 0, 1);
    const pc = o.shard ? S.shard(o.k % 3) : S.chunk(o.k % S.CHUNKS);
    const h = o.shard ? 17 : 9;
    if (q < 0.005) {
      ctx.save();
      ctx.translate(o.x, o.y - h * o.s + 2);
      ctx.scale(o.s, o.s);
      drawPlanted(ctx, pc, h - 0.6);
      ctx.restore();
      continue;
    }
    const down = sinking(map, time, o.hx);
    const u = down ? 1 - (1 - q) ** 2 : q;
    const x = lerp(o.x, o.hx, down ? q : ease(q));
    const y = lerp(o.y - h * o.s + 2, o.hy, u) + 2 * Math.sin(time * 1.6 + o.k) * q;
    glow(ctx, x, y, 34 * o.s, '#a8d8ff', 0.55 * q);
    at(ctx, pc, x, y, o.turn * (1 - ease(u)), o.s);
    // dust, when it sits down
    if (down && q < 0.12) { const e = 1 - q / 0.12; for (const d of [-1, 1]) dot(ctx, o.x + d * (10 + 16 * e), o.y - 3 - 4 * e, 5 + 4 * e, 3 + 3 * e, rgba('#f4dcc4', 0.5 * (1 - e))); }
  }
}

// ---------- the far view ----------
export function drawDuskBack(ctx, t, cam, width, height, time, layerY, air, map) {
  if (!isHere(map)) return;
  use(map);
  drawFar(ctx, cam, width, height, time, map, L, (d) => recallAt(map, time, d));
}
// every name and notice, so nothing that drifts ever stops in front of one
let WORDS = { key: null, list: [] };
const words = (map) => {
  if (WORDS.key === L.key) return WORDS.list;
  const list = thingsOf(map).flatMap((t) => (t.signs ?? []).map(([a, b, c, d]) => [t.x + a, t.y + b, t.x + c, t.y + d]));
  for (const d of Object.values(L.DOORS)) { const w = T.nameHalf(d.label.toUpperCase()); list.push([d.x - w, d.y - S.WAY_UP - 24, d.x + w, d.y - S.WAY_UP + 24]); }
  return (WORDS = { key: L.key, list }).list;
};
const spoken = (map, x, y) => words(map).some(([a, b, c, d]) => x > a - 6 && x < c + 6 && y > b - 6 && y < d + 6);

// after dark: holes in the night where there's light to see by (screen coordinates)
function bright(map, cam, width, time) {
  const out = [];
  const hole = (x, y, r, k = 1) => { if (vis(cam, width, x - r, x + r)) out.push({ x: x - cam.x, y: y - cam.y, r, hole: k, glow: false }); };
  for (const [a, b, c, d] of words(map)) for (let q = a + 16; q <= c - 12; q += 22) hole(q, (b + d) / 2, Math.max(26, (d - b) * 0.56), 0.72);
  // (only from up on the walls: lower down there's a castle in front of the moon)
  { const rise = L.H - 360 - cam.y; const k = moonClear(rise); if (k > 0) out.push({ x: width * MOON, y: moonAt(rise), r: 110, hole: k, glow: false }); }
  for (const l of L.LAMPS) hole(l.x, l.y, l.art === 'censer' ? 130 : 96, 0.8);
  for (const d of Object.values(L.DOORS)) hole(d.x, d.y - 48, 56, 0.8);
  if (L.BEAM) for (let y = L.BEAM.top - 10; y < L.BEAM.bottom; y += 46) hole(L.BEAM.x, y, 62, 0.75);
  if (L.CAPE && !map.live?.capeHome) hole(L.CAPE.x, L.CAPE.y - 50, 70, 0.8);
  if (L.BELFRY) hole(L.BELFRY.mid, L.BELFRY.y - 110, 96, 0.55);
  if (L.MOON) { const q = recall(map, time, L.MOON.x); hole(L.MOON.x, L.MOON.y + lerp(T.REST, T.HUNG, q), 104 + 50 * q, 0.4 + 0.5 * q); }
  if (L.LIGHTSOUT) hole(L.LIGHTSOUT.x + T.LIGHTS_WICK[0], L.LIGHTSOUT.y + T.LIGHTS_WICK[1], 50, 0.8);
  return out;
}

// ---------- the castle ----------
const BAY = 180;
export function drawDuskGround(ctx, map, cam, width, time) {
  if (!isHere(map)) return;
  use(map);
  live(map, time);
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  const see = (x0, x1) => vis(cam, width, x0, x1);
  map.skyLights = (map.night ?? 0) > 0.02 ? bright(map, cam, width, time) : null;
  theCrypt(ctx, map, time, see);
  theKeep(ctx, map, time, see);
  theTemple(ctx, map, time, see);
  if (L.BELFRY && see(L.BELFRY.x - 60, L.BELFRY.x1 + 60)) theBelfry(ctx, map, time);
  theWall(ctx, map, time, see);
  L.HOVERS.forEach((p, i) => { if (see(p.x - 20, p.x1 + 20)) { at(ctx, S.hover(p.w, i), p.mid, p.y); crumbs(ctx, p.mid, p.y + 40, p.w * 0.7, time, i); } });
  L.SLABS.forEach((p, i) => { if (see(p.x - 20, p.x1 + 20)) { at(ctx, S.slabstep(p.w, i), p.mid, p.y); crumbs(ctx, p.mid, p.y + 30, p.w * 0.7, time, i + 7); } });
  if (L.YARD) {
    const n = Math.max(1, Math.round(L.YARD.w / 240));
    for (let i = 0; i < n; i++) {
      const a = L.YARD.x + Math.round((i * L.YARD.w) / n);
      const b = L.YARD.x + Math.round(((i + 1) * L.YARD.w) / n);
      if (see(a - 20, b + 20)) at(ctx, S.yard(b - a, i + 1, (i === 0 ? 1 : 0) | (i === n - 1 ? 2 : 0)), a, L.YARD.y);
    }
  }
  theShade(ctx, map, time, see);
  theIvy(ctx, map, time, see);
  for (const r of L.ROPES) {
    if (!see(r.x - 24, r.x + 24)) continue;
    const l = r.bottom - r.top;
    if (r === bellRope(L)) { const u = time - tollAt(map, time); at(ctx, S.bellrope(l), r.x + 1.6 * Math.sin(u * 3.6) * Math.exp(-u * 0.5), r.top + 1); } else at(ctx, r.ladder ? S.ladder(l) : S.ivyrope(l, hash(r.x) > 0.6), r.x, r.top + 1);
  }
  if (L.LOST) theLost(ctx, map, time, see);
  ctx.restore();
}
// The low sun throws the trees' shadows on the old walls, and they stir with the trees: two boughs, one over the other, each
// in its own time. Only ever on stone (clipped to the wall they fall on), and gone with the sun.
function theShade(ctx, map, time, see) {
  const day = 1 - (map.night ?? 0);
  if (day < 0.04) return;
  const b = windy(map, time);
  const falls = [L.GATE, ...L.WALLS].filter(Boolean).map((p) => [p.x + 16, p.x1 - 18, p.y + 30, (x) => L.groundY(x)]);
  if (L.BELFRY && L.YARD) falls.push([L.BELFRY.x + 34, L.BELFRY.x1 - 34, L.BELFRY.y + 34, () => L.YARD.y]);
  for (const [x0, x1, y0, foot] of falls) {
    if (!see(x0, x1)) continue;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y0);
    for (let k = 0; k <= 8; k++) { const x = lerp(x1, x0, k / 8); ctx.lineTo(x, foot(x)); }
    ctx.clip();
    for (let x = x1 + 20, i = 0; x > x0 + 60; x -= 250, i++) for (let y = y0 - 10 + 70 * (i % 2), j = 0; y < foot(x - 100) - 60; y += 210, j++) {
      if (!see(x - 270, x + 60)) continue;
      const s = hash(x * 0.013 + y * 0.007) * 9;
      for (const k of [0, 1]) {
        const go = (0.05 + 0.09 * b) * Math.sin(time * (0.8 + 0.23 * k) + s + k * 1.4) + 0.018 * Math.sin(time * 2.1 + s * 2 + k) - 0.1 * b - push(map, time, x, 0.12);
        ctx.globalAlpha = (k ? 0.13 : 0.17) * day;
        at(ctx, S.shade(k), x + 12 * k, y, go);
      }
    }
    ctx.restore();
  }
}
// What's taken the place back, still at it: ivy let down through every ceiling, grass up through every floor, and all of it
// stirring (more in a wind).
function theIvy(ctx, map, time, see) {
  const b = windy(map, time);
  const sway = (x, k) => (0.026 + 0.1 * b) * Math.sin(time * 1.1 + x * 0.021 + k) - 0.16 * b - push(map, time, x, 0.3);
  const free = (x, y, r) => !L.ROPES.some((o) => Math.abs(o.x - x) < r && y > o.top - 20 && y < o.bottom + 4);
  const down = (x0, x1, y, gap = 52) => {
    for (let i = 0, x = x0 + 18; x < x1 - 14; i++, x = x0 + 18 + i * gap) {
      const q = hash(x * 0.37 + y);
      const px = x + 22 * hash(x * 0.71);
      // (in clumps, with bare ceiling between)
      if (q < 0.1 || Math.sin(x * 0.0236 + y * 1.7) < 0.25 || !see(px - 60, px + 60) || L.groundY(px) - y < 150 || !free(px, y + 30, 20)) continue;
      at(ctx, S.vine(S.VINES[Math.floor(q * 97) % 3], hash(x * 0.011 + y) > 0.5 ? 1 : 0), px, y, sway(px, i));
    }
  };
  const up = (x0, x1, y, gap = 84) => {
    for (let i = 0, x = x0 + 24; x < x1 - 16; i++, x = x0 + 24 + i * gap) {
      const px = x + 30 * hash(x * 0.53 + y);
      if (hash(x * 0.91 + y) < 0.3 || !see(px - 30, px + 30) || L.groundY(px) < y - 2) continue;
      if (Object.values(L.DOORS).some((d) => d.y === y && Math.abs(d.x - px) < 52)) continue;
      ctx.save();
      ctx.translate(px, y + 1);
      ctx.transform(1, 0, -2.4 * sway(px, i), 1, 0, 0);
      at(ctx, S.grass(i % 3), 0, 0);
      ctx.restore();
    }
  };
  if (L.YARD) { down(L.YARD.x, L.YARD.x1, L.YARD.y + 40); up(L.YARD.x, L.YARD.x1, L.YARD.y); }
  if (L.ARMS) { down(L.ARMS.x, L.ARMS.x1, L.ARMS.y + 30); up(L.ARMS.x, L.ARMS.x1, L.ARMS.y); }
  if (L.HALL) { down(L.HALL.x + 40, L.HALL.x1, L.HALL.y + 30); up(L.HALL.x + 30, L.HALL.x1, L.HALL.y); }
  if (L.KEEPTOP) { down(L.KEEPTOP.x + 40, L.KEEPTOP.x1, L.KEEPTOP.y + 30); up(L.KEEPTOP.x, L.KEEPTOP.x1, L.KEEPTOP.y); }
  up(L.TERRAIN.at(-2)[0], L.WIDTH - 30, L.GY);
  up(20, L.TERRAIN[1][0], L.TERRAIN[0][1]);
  // (over the gate tower's string course, and the long one beside it)
  if (L.GATE) down(L.GATE.x - 30, L.GATE.x1, L.GATE.y + S.COURSE + 8);
  if (L.FOUNTAIN) up(L.FOUNTAIN.x - 150, L.ROTA ? L.ROTA.x + 40 : L.FOUNTAIN.x + 120, L.FOUNTAIN.y, 34);
}
// One of the guard's drapes: it hangs from its rail, and the draught goes down it.
function theDrape(ctx, map, x, y, time, k) {
  const [w, l] = [40, 92];
  const b = windy(map, time);
  const p = phase(map, `db:drape${k}`, time, 1.5 + 3 * b);
  const dx = (v, u) => (1.4 + 5 * v) * (0.5 + b) * Math.sin(v * 3.6 - p + k * 2) + 1.2 * v * Math.sin(u * 5 + p * 1.4) + 15 * v * v * push(map, time, x);
  const q = (u, v) => [x + (u - 0.5) * w + dx(v, u), y + v * l];
  const hem = [[1, 0.9], [0.74, 0.9], [0.58, 1], [0.32, 0.84], [0, 0.97]];
  const path = () => { ctx.beginPath(); ctx.moveTo(...q(0, 0)); ctx.lineTo(...q(1, 0)); for (let i = 1; i <= 8; i++) ctx.lineTo(...q(1, (0.9 * i) / 8)); for (const [u, v] of hem.slice(1)) ctx.lineTo(...q(u, v)); for (let i = 8; i >= 0; i--) ctx.lineTo(...q(0, (0.97 * i) / 8)); ctx.closePath(); };
  const band = (u0, u1, c) => { ctx.beginPath(); for (let i = 0; i <= 8; i++) ctx.lineTo(...q(u0, i / 8)); for (let i = 8; i >= 0; i--) ctx.lineTo(...q(u1, i / 8)); ctx.closePath(); ctx.fillStyle = c; ctx.fill(); };
  ctx.save();
  ctx.lineJoin = 'round';
  path(); ctx.strokeStyle = edge(BLUE[2]); ctx.lineWidth = 2.8; ctx.stroke(); ctx.fillStyle = BLUE[3]; ctx.fill(); ctx.save(); ctx.clip();
  // the folds move across it
  for (const j of [0, 1, 2]) { const u = 0.22 + 0.3 * j + 0.05 * Math.sin(p + j * 2); band(u - 0.07, u + 0.05, BLUE[2]); }
  band(0.86, 1.1, rgba(BLUE[4], 0.7)); band(0.07, 0.12, BRASS[2]); band(0.88, 0.93, BRASS[2]);
  const m = q(0.5, 0.4); dot(ctx, m[0], m[1], 10.8, 10.8, BRASS[1]); dot(ctx, m[0] + 4.8, m[1] - 2, 9.2, 9.2, BLUE[3]);
  ctx.restore();
  line(ctx, [[x - w / 2 - 5, y], [x + w / 2 + 5, y]], edge(BRASS[2]), 4.4); line(ctx, [[x - w / 2 - 5, y], [x + w / 2 + 5, y]], BRASS[2], 2.8);
  ctx.restore();
}
// what's holding a stone up there: grit keeps coming off it, and doesn't seem to matter
function crumbs(ctx, x, y, w, time, seed) {
  for (let k = 0; k < 3; k++) {
    const c = time * 0.45 + k / 3 + hash(seed + k);
    const u = mod(c, 1);
    dot(ctx, x + w * (hash(seed * 3 + k + Math.floor(c)) - 0.5), y + 34 * u * u, 1.5, 1.5, rgba('#ffe0b4', 0.9 * (1 - u)));
  }
}

// water finding its own way down from the courtyard
function theDrips(ctx, x0, x1, h, time, see) {
  for (let i = 0, x = x0 + 96; x < x1 - 60; i++, x += 238) {
    const px = x + 60 * hash(i * 3.3 + x0);
    if (L.groundY(px) !== L.GY || !see(px - 30, px + 30)) continue;
    const t = mod(time + 7 * hash(i * 7.1), 3.4 + hash(i));
    const fall = Math.sqrt((2 * (h - 30)) / 700);
    if (t < 1) dot(ctx, px, L.GY - h + 24, 1.6, 1.4 + 2 * t, rgba('#cfe0ff', 0.7 * t));
    else if (t < 1 + fall) { const y = L.GY - h + 26 + 350 * (t - 1) ** 2; line(ctx, [[px, y - 7], [px, y]], rgba('#dce8ff', 0.8), 1.8); } else if (t < 1.7 + fall) {
      const u = (t - 1 - fall) / 0.7;
      ctx.beginPath(); ctx.ellipse(px, L.GY - 2, 3 + 13 * u, 1 + 2.4 * u, 0, 0, TAU); ctx.strokeStyle = rgba('#dce8ff', 0.8 * (1 - u)); ctx.lineWidth = 1.3; ctx.stroke();
      for (const d of [-1, 1]) dot(ctx, px + d * 9 * u, L.GY - 3 - 26 * u * (1 - u), 1.3, 1.3, rgba('#dce8ff', 1 - u));
    }
  }
}

function theCrypt(ctx, map, time, see) {
  if (!L.YARD) return;
  const doorIn = (x, w) => Object.values(L.DOORS).some((d) => d.y === L.GY && Math.abs(d.x - x) < w / 2 + 40);
  const bays = (x0, x1, h, open, seed) => {
    const n = Math.max(1, Math.round((x1 - x0) / BAY));
    const w = (x1 - x0) / n;
    for (let i = 0; i < n; i++) { const x = x0 + (i + 0.5) * w; if (see(x - w / 2 - 20, x + w / 2 + 20)) stand(ctx, S.vault(Math.round(w), h, seed + i, open, doorIn(x, w)), x, L.GY); }
    // the candles in the niches, lit
    for (let i = 0; i < n; i++) { const x = x0 + (i + 0.5) * w; if (see(x - 60, x + 60)) S.wicks(seed + i, doorIn(x, w)).forEach(([dx, dy], k) => { if (!k) glow(ctx, x, L.GY - 96, 62 + 5 * Math.sin(time * 4.3 + i * 2) + 3 * Math.sin(time * 7.1 + i), '#ffb868', 0.5); flame(ctx, x + dx, L.GY + dy, 3.6, time, i * 3 + k); }); }
    if (!open) { theDrips(ctx, x0, x1, h, time, see); }
    for (let i = 0; i <= n; i++) { const x = x0 + i * w; if (see(x - 40, x + 40) && !(open && (i === 0 || i === n))) stand(ctx, S.pillar(h - 8, open ? 190 : 0), x, L.GY); }
  };
  const under = L.GY - L.YARD.y - 24;
  const pitEnd = L.ARMS?.x ?? L.WIDTH;
  bays(L.YARD.x1, pitEnd, under, 150, 11);
  bays(L.YARD.x, L.YARD.x1, under, 0, 0);
  if (L.ARMS) bays(L.ARMS.x, L.WIDTH, L.GY - L.ARMS.y - 20, 0, 7);
  // the last of the sun, down through where the courtyard fell in
  const [a, b] = [L.YARD.x1 + 20, pitEnd - 20];
  if (see(a - 200, b + 60)) {
    const day = 1 - 0.8 * (map.night ?? 0);
    for (let k = 0; k < 3; k++) {
      const x = lerp(a, b, (k + 0.5) / 3);
      const g = ctx.createLinearGradient(x, L.YARD.y, x - 90, L.GY);
      g.addColorStop(0, rgba('#ffe4a8', (0.32 + 0.08 * Math.sin(time * 0.5 + k * 2)) * day));
      g.addColorStop(1, rgba('#ffd8a0', 0.06 * day));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(x - 40, L.YARD.y);
      ctx.lineTo(x + 40, L.YARD.y);
      ctx.lineTo(x - 20, L.GY);
      ctx.lineTo(x - 150, L.GY);
      ctx.fill();
    }
  }
}

function theKeep(ctx, map, time, see) {
  const { KEEPTOP: R, HALL: H, ARMS: A } = L;
  if (!R || !H || !A || !see(A.x - 80, L.WIDTH)) return;
  const q = recall(map, time, R.mid);
  const x0 = H.x;
  // its rooms, with nothing in front of them
  at(ctx, S.room(H.w, H.y - R.y - 24, 0), H.mid, H.y);
  if ((map.night ?? 0) > 0.02) { ctx.save(); ctx.globalAlpha *= map.night; for (const u of S.PANES) at(ctx, S.nightpane(H.y - R.y - 24), H.mid + u * H.w, H.y); ctx.restore(); }
  S.DRAPES.forEach((u, k) => theDrape(ctx, map, H.mid + u * H.w, R.y + 54, time, k));
  at(ctx, S.room(A.x1 - x0, A.y - H.y - 24, 1), (x0 + A.x1) / 2, A.y);
  at(ctx, S.block(L.WIDTH + 30 - A.x1, A.y + 22 - H.y, 3), A.x1, H.y + 8);
  at(ctx, S.block(L.WIDTH + 30 - H.x1, H.y + 4 - R.y, 4), H.x1, R.y + 6);
  at(ctx, S.floorslab(A.w, 83), A.mid, A.y);
  at(ctx, S.floorslab(H.w, 82), H.mid, H.y);
  at(ctx, S.floorslab(R.w, 81, false), R.mid, R.y);
  at(ctx, S.brokenedge(A.y - H.y - 8, 1, 5), x0 + 4, A.y + 4);
  at(ctx, S.brokenedge(H.y - R.y - 8, 1, 8), x0 + 4, H.y + 4);
  L.BUTTS.filter((p) => p.x1 > A.x).forEach((p) => at(ctx, S.buttress(p.w, 1, 0), p.mid, p.y));
  ghost(ctx, S.memkeep(R.w, L.GY - R.y, L.GY - A.y), R.x, L.GY, q, time, [-40, -(L.GY - R.y) - 150, R.w + 40, -(L.GY - A.y)]);
  flag(ctx, map, 'keep', R.mid + 60, R.y, time, see);
}
// The guard's flag, on a spear somebody tied to what was left.
function flag(ctx, map, key, x, y, time, see) {
  if (!see(x - 20, x + 90)) return;
  line(ctx, [[x, y], [x, y - 92]], edge(OAK[2]), 5);
  line(ctx, [[x, y], [x, y - 92]], OAK[2], 3.4);
  dot(ctx, x, y - 95, 3.8, 3.8, edge(BRASS[1]));
  dot(ctx, x, y - 95, 2.8, 2.8, BRASS[1]);
  cloth(ctx, map, key, x + 2, y - 88, 56, 34, time, [BLUE[2], BLUE[3], edge(BLUE[2])], { notch: 0.18, paint: (g, p) => { const c = p(0.36, 0.5); dot(g, c[0], c[1], 8.6, 8.6, BRASS[1]); dot(g, c[0] + 3.4, c[1] - 2, 7.4, 7.4, BLUE[2]); } });
}

function theTemple(ctx, map, time, see) {
  const { CORNICE: C, DOME: D, CROWN: K, YARD: Y } = L;
  if (!C || !D || !K || !Y || !see(C.x - 120, C.x1 + 240)) return;
  const q = recall(map, time, D.x);
  drop(ctx, S.rotunda(C.w, Y.y - C.y), C.mid, C.y, Y.y - C.y);
  at(ctx, S.dome(D.rx, D.ry), D.x, D.y + 2);
  // the light going up inside it
  if (L.BEAM) {
    const { x, top, bottom } = L.BEAM;
    const b = 0.7 + 0.1 * Math.sin(time * 1.3);
    const s = 2 * Math.sin(time * 0.9);
    for (const [w, a] of [[46, 0.16], [30, 0.22], [13, 0.34]]) {
      const g = ctx.createLinearGradient(0, top - 60, 0, bottom - 40);
      g.addColorStop(0, rgba('#fff4c4', 0));
      g.addColorStop(0.16, rgba('#fff0c0', a * b));
      g.addColorStop(1, rgba('#ffdf9c', a * 1.5 * b));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(x - w * 0.5, bottom - 44);
      ctx.lineTo(x - w * 0.62 + s, top - 60);
      ctx.lineTo(x + w * 0.62 + s, top - 60);
      ctx.lineTo(x + w * 0.5, bottom - 44);
      ctx.fill();
    }
  }
  ghost(ctx, S.memdome(D.rx, D.ry), D.x, D.y, q, time, [-D.rx - 20, -D.ry - 92, D.rx + 20, 8]);
  at(ctx, S.crown(K.w), K.mid, K.y);
  L.SHOULDERS.forEach((p, i) => at(ctx, S.shoulder(p.w, i), p.mid, p.y));
  L.BUTTS.filter((p) => !(L.ARMS && p.x1 > L.ARMS.x)).forEach((p) => drop(ctx, S.buttress(p.w, -1, Y.y - p.y), p.mid, p.y, Y.y - p.y));
}

function theBelfry(ctx, map, time) {
  const { BELFRY: B, YARD: Y } = L;
  const u = time - tollAt(map, time);
  const a = 0.46 * Math.sin(u * 3.5) * Math.exp(-u * 0.24);
  ghost(ctx, S.memspire(B.w), B.mid, B.y, recall(map, time, B.mid), time, [-B.w / 2 - 24, -356, B.w / 2 + 24, -100]);
  drop(ctx, S.belfry(B.w, (Y?.y ?? L.GY) - B.y), B.mid, B.y, (Y?.y ?? L.GY) - B.y);
  const [bx, by] = [B.mid + S.BELL_AT[0], B.y + S.BELL_AT[1]];
  if (u < 5) glow(ctx, bx, by + 50, 120, '#d4f0ff', 0.6 * Math.exp(-u * 0.6) * ease(u * 4));
  ctx.save();
  ctx.translate(bx, by);
  ctx.rotate(a);
  at(ctx, S.clapper(), 0, 64, -a * 2.2 - 0.2 * Math.sin(u * 3.5 - 0.6) * Math.exp(-u * 0.24));
  at(ctx, S.bell(), 0, 0);
  ctx.restore();
}

function theWall(ctx, map, time, see) {
  const { GATE: G, WALLS: W, BELFRY: B } = L;
  // the bits in between, as remembered
  const row = [G, ...W, B].filter(Boolean);
  for (let i = 1; i < row.length; i++) {
    const [a, b] = [row[i - 1], row[i]];
    if (!see(a.x1 - 20, b.x + 20)) continue;
    const w = Math.round(b.x - a.x1);
    ghost(ctx, S.memwall(w, 250, b.y - a.y), a.x1, a.y, recall(map, time, a.x1 + w / 2), time, [-10, -44, w + 10, 260]);
  }
  W.forEach((p, i) => { if (see(p.x - 40, p.x1 + 40)) at(ctx, S.wallrun(p.w, Math.round(Math.max(L.groundY(p.x), L.groundY(p.x1)) - p.y + 40), i + 2), p.mid, p.y); });
  if (G && see(G.x - 90, G.x1 + 50)) {
    ghost(ctx, S.memturret(), G.x + 152, G.y, recall(map, time, G.x + 152), time, [-70, -192, 70, 6]);
    drop(ctx, S.gatehouse(G.w, Math.round(L.groundY(G.mid) - G.y)), G.mid, G.y, Math.round(L.groundY(G.mid) - G.y));
    flag(ctx, map, 'gate', G.x + 252, G.y, time, see);
  }
}

// The stone that can't find its place: it goes along the gap and looks, and goes back and looks again. When the bell rings
// and all the others go home, it shines; and then they come down, and it's none the wiser.
export const lostAt = (map) => { const { LOST } = layoutOf(map); return LOST.mid + (LOST.p.drift ? driftOffset(LOST.p, map.clock ?? 0) : 0); };
function theLost(ctx, map, time, see) {
  const x = lostAt(map);
  const y = L.LOST.y;
  if (!see(x - 80, x + 80)) return;
  const q = recall(map, time, x);
  if (q > 0.01) glow(ctx, x, y + 18, 86, '#bfe4ff', 0.6 * q);
  at(ctx, S.lost(L.LOST.w), x, y);
  crumbs(ctx, x, y + 40, L.LOST.w * 0.7, time, 21);
}

// ---------- things on the floors ----------
export function drawDuskStreet(ctx, map, cam, width, time, hero = {}) {
  if (!isHere(map)) return false;
  use(map);
  remember(map, time, hero, map.groundY).capeHome = Boolean(hero.capeHome);
  paintAhead(ctx, map, cam, (g, c, w) => {
    for (const pc of [...farPieces(), ...S.stonePieces(), ...T.thingPieces(), ...Object.values(L.DOORS).map((d) => T.wayname(d.label.toUpperCase()))]) at(g, pc, 0, 0);
    // (once in ruins, once remembered)
    for (const t of [-PERIOD + 4, -5.5]) {
      const m = blank(map);
      m.live.v.toll = { t, by: null };
      drawDuskGround(g, m, c, w, 0);
      paintFloors(g, m, c, w, 0);
    }
  });
  paintFloors(ctx, map, cam, width, time);
  return true;
}
export const capeIsHome = (map) => Boolean(map.live?.capeHome);
// how many nights they've been at it: twenty years, and however long you've been playing
export const nightsOf = (map) => 7305 + (map.dayMs != null ? Math.max(0, dateOf(map.dayMs).gameDay) : 0);

function paintFloors(ctx, map, cam, width, time) {
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  const see = (x0, x1) => vis(cam, width, x0, x1);
  const seen = (o, r) => Boolean(o) && see(o.x - r, o.x + r);
  for (const d of Object.values(L.DOORS)) {
    if (!see(d.x - 130, d.x + 130)) continue;
    stand(ctx, S.through(d.peek), d.x, d.y);
    glow(ctx, d.x, d.y - 46, 54, { grove: '#b8f0ec', shrine: '#ffd0b8', tea: '#fff4b8' }[d.peek], 0.34 + 0.1 * Math.sin(time * 0.8), 66);
    for (let k = 0; k < 5; k++) { const u = mod(time * 0.08 + k / 5, 1); dot(ctx, d.x - 26 + 52 * hash(k + 3) + 5 * Math.sin(u * 8 + k), d.y - 6 - 82 * u, 1.6, 1.6, rgba('#fffbe0', 0.9 * Math.sin(Math.PI * u))); }
    stand(ctx, S.doorway(), d.x, d.y);
    at(ctx, T.wayname(d.label.toUpperCase()), d.x, d.y - S.WAY_UP);
  }
  for (const l of L.LAMPS) {
    if (!see(l.x - 30, l.x + 30)) continue;
    if (l.art === 'torch') { at(ctx, T.torch(), l.x, l.y); flame(ctx, l.x, l.y - 2, 7, time, l.x); }
    if (l.art === 'lamp') {
      const top = (L.YARD && l.x < L.YARD.x1 ? L.YARD.y + 40 : (L.ARMS?.y ?? L.GY - 300) + 30);
      const len = Math.round(l.y - top);
      ctx.save();
      ctx.translate(l.x, top);
      ctx.rotate(0.012 * Math.sin(time * 0.9 + l.x) - push(map, time, l.x, 0.26) + 0.06 * brush(map, `lamp${l.x}`, l.x, time, 40));
      at(ctx, T.chain(len - 10), 0, 0);
      glow(ctx, 0, len + 8, 58, '#ffd890', 0.55 + 0.05 * Math.sin(time * 7));
      at(ctx, T.lamp(), 0, len);
      ctx.restore();
    }
  }
  if (seen(L.ORDERS, 80)) { const { x, y } = L.ORDERS; stand(ctx, T.orders(false), x, y); lit(ctx, T.orders(true), x, y, recall(map, time, x)); }
  if (seen(L.ROTA, 60)) {
    const { x, y } = L.ROTA;
    stand(ctx, T.rota(), x, y);
    const n = String(nightsOf(map));
    const q = recall(map, time, x);
    [...n].forEach((c, i) => {
      const dx = (i - (n.length - 1) / 2) * 17;
      if (q > 0.02) glow(ctx, x + dx, y + T.ROTA_AT[1], 20, '#bfe4ff', 0.6 * q);
      at(ctx, T.digit(c), x + dx, y + T.ROTA_AT[1], 0.015 * Math.sin(time * 1.3 + i * 1.1) - push(map, time, x + i * 60, 0.3) + 0.12 * brush(map, `rota${i}`, x, time, 40));
    });
  }
  if (seen(L.FOUNTAIN, 80)) theFountain(ctx, map, time);
  if (seen(L.CENSER, 70)) { const { x, y } = L.CENSER; stand(ctx, T.censer(), x, y); glow(ctx, x, y + T.CENSER_MOUTH, 70, '#ffe8a8', 0.6 + 0.08 * Math.sin(time * 2.1), 34); }
  if (seen(L.NEST, 60)) { const { x, y } = L.NEST; stand(ctx, T.nest(), x, y); const g = mod(time * 0.5, 1); const n = Math.floor(time * 0.5); star(ctx, x - 16 + 20 * hash(n), y - 15 - 5 * hash(n + 3), 6 * Math.sin(Math.PI * g), 0.95); }
  if (seen(L.CAPE, 60) && !map.live?.capeHome) theCape(ctx, map, time);
  if (seen(L.MOON, 170)) theMoon(ctx, map, time);
  for (const b of L.BEDS) if (seen(b, 80)) theBed(ctx, map, b, time);
  if (seen(L.LIGHTSOUT, 80)) { const { x, y } = L.LIGHTSOUT; stand(ctx, T.lightsout(false), x, y); lit(ctx, T.lightsout(true), x, y, recall(map, time, x)); flame(ctx, x + T.LIGHTS_WICK[0], y + T.LIGHTS_WICK[1], 4.2, time, 3); }
  if (seen(L.LETTERS, 60)) stand(ctx, T.letterbox(), L.LETTERS.x, L.LETTERS.y);
  if (seen(L.RACK, 70)) {
    const { x, y } = L.RACK;
    const q = recall(map, time, x);
    for (let k = 0; k < 5; k++) stand(ctx, T.spear(k), x - 26 + k * 13, y, (1 - q) * [0.1, -0.14, 0.2, -0.05, 0.16][k] + 0.012 * Math.sin(time * 1.1 + k));
    stand(ctx, T.rack(), x, y);
  }
  if (seen(L.TABLE, 110)) {
    const { x, y } = L.TABLE;
    stand(ctx, T.table(), x, y);
    T.TABLE_WICKS.forEach(([dx, dy], i) => flame(ctx, x + dx, y + dy + 1, 4, time, i * 2));
    for (const dx of [-52, 50]) steam(ctx, x + dx, y - 43, time, { n: 4, rise: 26, speed: 0.4, r0: 1.8, r1: 5, a: 0.7, sway: 4, seed: dx, c: '#fff6e8', c2: '#f0d8d0' });
  }
  if (seen(L.CHAIR, 80)) {
    // on its side, till the bell says the captain's coming
    const { x, y } = L.CHAIR;
    const q = recall(map, time, x);
    const b = sinking(map, time, x) ? 1 - (1 - q) ** 2 : ease(q);
    ctx.save();
    ctx.translate(x + 17, y - 0.5);
    ctx.rotate((1 - b) * 1.5);
    ctx.translate(-17, 0);
    at(ctx, T.chair(), 0, 0);
    ctx.restore();
  }
  for (const a of L.ARMOUR) if (seen(a, 50)) theArmour(ctx, map, a, time);
  theStones(ctx, map, time, see);
  const sky = Math.min(...L.TERRAIN.map((t) => t[1]));
  for (const [a, b] of L.SLICES) {
    if (!see(a - 20, b + 20)) continue;
    const y0 = Math.round(L.groundY(a));
    // (a good way past its own ends, so one stretch meets the next)
    const [p, q] = [a - 420, b + 420];
    const prof = [[p, L.groundY(p)], ...L.TERRAIN.filter(([x]) => x > p && x < q && x !== a && x !== b), [a, L.groundY(a)], [b, L.groundY(b)], [q, L.groundY(q)]].sort((m, n) => m[0] - n[0]).map(([x, y]) => [x - a, Math.round((y - y0) * 10) / 10]);
    const here = prof.filter(([x]) => x >= 0 && x <= b - a).map((e) => e[1]);
    at(ctx, S.ground(a, prof, b - a, Math.min(...here), L.H - y0 + 48, sky - y0, L.groundY((a + b) / 2) > L.GY - 60), a, y0);
  }
  ctx.restore();
}
// its words full of moonlight, laid over the ones in stone
function lit(ctx, pc, x, y, q) {
  if (q < 0.02) return;
  ctx.save();
  ctx.globalAlpha *= q;
  stand(ctx, pc, x, y);
  ctx.restore();
}

// Nobody's in it. It nods off; it looks up as you go by, and after you; the bell rings and it's twenty years ago.
function theArmour(ctx, map, a, time) {
  const q = ease(recall(map, time, a.x) * 1.3);
  const you = map.live?.you;
  const close = near(map, a.x, a.y, 130, 60);
  const w = toward(map, `aw${a.k}`, close && q < 0.4 ? 1 : 0, time, 2.2);
  const side = toward(map, `as${a.k}`, close && you.x < a.x ? -1 : 1, time, 5);
  // nodding: down, down, and a jerk back up
  const u = mod(time * 0.16 + a.k * 0.31, 1);
  const nod = (u < 0.8 ? 0.42 * ease(u / 0.8) : 0.42 * (1 - ease((u - 0.8) / 0.06))) * (1 - w) * (1 - q);
  const slump = (1 - q) * (0.045 + 0.02 * Math.sin(time * 0.8 + a.k)) * (1 - 0.5 * w);
  const s = 1 + 0.05 * q - 0.05 * nod;
  if (q > 0.02) glow(ctx, a.x, a.y - 30, 46, '#bfe4ff', 0.5 * q);
  stand(ctx, T.armour(a.k), a.x, a.y, 0, 1 + 0.03 * nod, s);
  at(ctx, T.armourarm(), a.x + T.ARM_AT[0], a.y + T.ARM_AT[1] * s, (1 - q) * 0.1 + slump);
  at(ctx, T.helm(a.k), a.x + T.HELM_AT[0] + 3 * nod, a.y + T.HELM_AT[1] * s + 2.4 * nod, nod + slump - 0.08 * w, Math.abs(side) < 0.25 ? (side < 0 ? -0.25 : 0.25) : side, 1);
  if (nod > 0.2) for (let k = 0; k < 2; k++) { const e = mod(time * 0.4 + k / 2 + a.k * 0.3, 1); zed(ctx, a.x + 12 + 9 * e, a.y - 58 - 22 * e, 2 + 2.4 * e, Math.sin(Math.PI * e) * Math.min(1, (nod - 0.2) * 8)); }
}

// when the bell rings it remembers the water
function theFountain(ctx, map, time) {
  const { x, y } = L.FOUNTAIN;
  const q = recall(map, time, x);
  stand(ctx, T.fountain(), x, y);
  if (q < 0.02) return;
  ctx.save();
  ctx.globalAlpha *= q;
  glow(ctx, x, y - 40, 80, '#a8d8ff', 0.5);
  for (const d of [-1, 1]) {
    const a = cr([[x + d * 10, y - 78], [x + d * 24, y - 84], [x + d * 36, y - 66], [x + d * 40, y - 27]], false, 8);
    line(ctx, a, rgba(MEM[2], 0.5), 6.4);
    line(ctx, a, MEM[1], 2.6);
    const b = cr([[x + d * 26, y - 59], [x + d * 31, y - 48], [x + d * 32, y - 27]], false, 6);
    line(ctx, b, rgba(MEM[2], 0.5), 5);
    line(ctx, b, MEM[1], 2);
    for (let k = 0; k < 5; k++) { const p = a[Math.round(mod(time * 1.2 + k / 5, 1) * (a.length - 1))]; dot(ctx, p[0], p[1], 2, 2, '#ffffff'); }
    ringAt(ctx, x + d * 38, y - 26, mod(time * 1.4, 1), 12, 0.9);
  }
  line(ctx, [[x - 44, y - 26 + Math.sin(time * 3)], [x, y - 26.5], [x + 44, y - 26 - Math.sin(time * 3)]], MEM[1], 3);
  ctx.restore();
}

// The big one out of Nim's lost candles. It climbs up here every dusk and stands looking out over the city.
function theCape(ctx, map, time) {
  const { x, y } = L.CAPE;
  const p = time * 2.1;
  const [cx, cy] = [x + T.CAPE_AT[0], y + T.CAPE_AT[1] - 6];
  // its cape, always blowing, wind or no wind
  const top = [];
  const low = [];
  for (let k = 0; k <= 8; k++) {
    const u = k / 8;
    const s = Math.sin(u * 5 - p) * 5 * u;
    top.push([cx - 9 - 44 * u, cy + 3 + 9 * u + s]);
    low.unshift([cx - 5 - 40 * u, cy + 24 + 8 * u + s * 1.3 + 3 * Math.sin(u * 9 - p * 1.4) * u]);
  }
  ctx.beginPath();
  [...cr(top, false, 3), ...cr(low, false, 3)].forEach(([a, b], i) => (i ? ctx.lineTo(a, b) : ctx.moveTo(a, b)));
  ctx.closePath();
  ctx.lineJoin = 'round';
  ctx.strokeStyle = edge(CREEP[2]);
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = CREEP[2];
  ctx.fill();
  ctx.save();
  ctx.clip();
  for (let k = 1; k < 4; k++) line(ctx, [0, 1, 2, 3, 4].map((i) => { const u = k / 4 + 0.03 * Math.sin(p - k); return [cx - 8 - 42 * u, cy + i * 9 + Math.sin(u * 5 - p) * 5 * u]; }), k % 2 ? CREEP[3] : CREEP[1], 4);
  ctx.restore();
  const br = 1 + 0.015 * Math.sin(time * 1.6);
  stand(ctx, T.capecandle(), x, y, 0, 1 / br, br);
  // its collar, and the pin
  for (const d of [-1, 1]) { line(ctx, [[x, y - 33.5], [x + d * 10, y - 35]], edge(CREEP[2]), 4.4); line(ctx, [[x, y - 33.5], [x + d * 10, y - 35]], CREEP[2], 2.8); }
  dot(ctx, x, y - 33, 3.4, 3.4, edge(BRASS[1]));
  dot(ctx, x, y - 33, 2.5, 2.5, BRASS[1]);
  flame(ctx, x + 0.4, y + T.CAPE_WICK * br, 7.5, time, 5);
  const g = mod(time, 7);
  if (g < 0.6) star(ctx, x + 6, y - 26, 9 * Math.sin((g / 0.6) * Math.PI), 1);
}

// The temple's moon. Down, it lies in its crescent with its pieces round it. The note reaches it: the pieces fly home, it
// goes up into the sun the courtyard lets in, and the month goes once over its face; then it comes down, and settles.
const CHIP_DOWN = [[-112, -0.5, 13], [112, 1.2, 14], [158, 0.5, 11]]; // where each piece lies: how far off, how turned, its middle over the floor
function theMoon(ctx, map, time) {
  const { x, y } = L.MOON;
  const q = recall(map, time, x);
  const down = sinking(map, time, x);
  const e = down ? q * q : ease(q);
  const up = down ? e : ease((q - 0.25) / 0.75); // the pieces first
  const home = down ? ease(q * 3) : ease(q / 0.5);
  const since = time - tollAt(map, time) - STRIKE - Math.abs(x - bellX()) / WAVE - HOLD - 2.4;
  const thud = since > 0 && since < 2 ? 3.4 * Math.sin(since * 9) * Math.exp(-since * 3.6) : 0;
  const by = y + lerp(T.REST, T.HUNG, up) + 3 * Math.sin(time * 1.3) * up + Math.max(0, thud);
  const turn = 0.22 * (1 - up);
  stand(ctx, T.cradle(), x, y);
  if (q > 0.01) glow(ctx, x, by, 210, '#cfe6ff', 0.75 * q);
  at(ctx, T.ball(), x, by, turn);
  for (let k = 0; k < 3; k++) {
    const [dx, r, h] = CHIP_DOWN[k];
    const [cx, cy] = T.CHIP_AT[k];
    const [hx, hy] = [x + cx * Math.cos(turn) - cy * Math.sin(turn), by + cx * Math.sin(turn) + cy * Math.cos(turn)];
    const u = clamp(home * 1.3 - k * 0.15, 0, 1);
    const [px, py] = [lerp(x + dx, hx, u), lerp(y - h, hy, u) - 40 * Math.sin(Math.PI * u)];
    if (u < 0.01) ctx.save(), ctx.beginPath(), ctx.rect(px - 40, py - 40, 80, y + 1 - py + 40), ctx.clip(), at(ctx, T.chip(k), px, py, r), ctx.restore();
    else at(ctx, T.chip(k), px, py, lerp(r, turn, ease(u)));
  }
  const full = ease((q - 0.55) / 0.45);
  if (full > 0.01) {
    ctx.save();
    ctx.globalAlpha *= full;
    at(ctx, T.ballfull(), x, by);
    // the month going over: a soft shadow from one side to the other, thin, half, full, and thin again
    const m = clamp((time - tollAt(map, time) - STRIKE - Math.abs(x - bellX()) / WAVE - 1.1) / (HOLD - 1.1), 0, 1);
    const c = Math.cos(m * TAU) * T.BALL;
    const d = m < 0.5 ? 1 : -1;
    ctx.beginPath();
    ctx.arc(x, by, T.BALL + 1.4, Math.PI / 2, Math.PI * 1.5, d < 0);
    ctx.ellipse(x, by, Math.abs(c), T.BALL + 1.4, 0, -Math.PI / 2, Math.PI / 2, d * c < 0);
    ctx.fillStyle = rgba('#6c86cc', 0.5);
    ctx.fill();
    ctx.restore();
  }
  if (up < 0.98) at(ctx, T.cradlefront(), x, y);
  // dust when it sits down
  if (since > 0 && since < 0.9) for (const d of [-1, 1]) for (let k = 0; k < 3; k++) { const a = 1 - since / 0.9; dot(ctx, x + d * (50 + k * 14 + 40 * since), y - 20 - 10 * since - k * 3, 6 + 7 * since, 4 + 4 * since, rgba('#f4dcc4', 0.42 * a)); }
}

function theBed(ctx, map, b, time) {
  const q = recall(map, time, b.x);
  stand(ctx, T.tomb(b.k), b.x, b.y);
  // somebody's in there: the tips of two feelers, that stand straight up when the bell goes
  for (const d of [-1, 1]) at(ctx, T.feeler(), b.x - 22 + d * 3, b.y - 41, d * (0.5 - 0.5 * q) + 0.1 * Math.sin(time * 1.3 + b.k * 2.1 + d) * (1 - q), d, 0.7 + 0.5 * q);
  ctx.save();
  ctx.translate(b.x, b.y - 33);
  ctx.scale(1, (1 + 0.06 * Math.sin(time * 1.1 + b.k * 2)) * (1 - 0.14 * q));
  at(ctx, T.blanket(b.k), 0, 0);
  ctx.restore();
  for (let k = 0; k < 1; k++) { const e = mod(time * 0.2 + b.k * 0.37, 1); zed(ctx, b.x - 14 + 14 * e, b.y - 60 - 26 * e, 2 + 2.6 * e, Math.sin(Math.PI * e) * (1 - q)); }
}

// ---------- everything on the move ----------
export function drawDuskLife(ctx, map, cam, width, height, time) {
  if (!isHere(map)) return;
  use(map);
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  const see = (x0, x1) => vis(cam, width, x0, x1);
  // the note going out: a ring of it, as wide as the castle
  if (L.BELFRY) {
    const u = time - tollAt(map, time) - STRIKE;
    for (const k of [0, 0.22, 0.5]) {
      const r = (u - k) * WAVE;
      if (r < 20 || r > L.WIDTH) continue;
      const a = Math.max(0, 0.75 - r / 2600) * (1 - k);
      ctx.beginPath();
      ctx.arc(bellX(), L.BELFRY.y + S.BELL_AT[1] + 60, r, 0, TAU);
      ctx.strokeStyle = rgba(MEM[2], a * 0.4);
      ctx.lineWidth = 12;
      ctx.stroke();
      ctx.strokeStyle = rgba(MEM[1], a);
      ctx.lineWidth = 3 - 3 * k;
      ctx.stroke();
    }
  }
  // Nim's candles, the small ones, going up in the light and coming round again
  if (L.BEAM && see(L.BEAM.x - 60, L.BEAM.x + 60)) {
    const { x, top, bottom } = L.BEAM;
    for (let k = 0; k < 5; k++) {
      const u = mod(time / 13 + k / 5, 1);
      const [wx, wy] = [x + 15 * Math.sin(u * 9 + k * 2), lerp(bottom - 60, top - 46, u)];
      ctx.save();
      ctx.globalAlpha *= Math.min(1, u * 12, (1 - u) * 7);
      at(ctx, T.wisp(k % 2), wx, wy, 0.14 * Math.sin(time * 1.4 + k));
      flame(ctx, wx + 0.4, wy - 9, 3.2, time, k);
      ctx.restore();
    }
    for (let k = 0; k < 12; k++) { const c = time * (0.22 + 0.1 * hash(k)) + hash(k * 3); const u = mod(c, 1); star(ctx, x + 36 * (hash(k * 2 + Math.floor(c)) - 0.5), lerp(bottom - 50, top - 50, u), 3.4 * Math.sin(Math.PI * u), 0.85, '255,244,196'); }
  }
  // creeper leaves coming down; gold seeds going up
  const gap = 74;
  for (let k = Math.floor((cam.x - 30) / gap); k <= Math.ceil((cam.x + width + 30) / gap); k++) {
    for (let j = 0; j < 1; j++) {
      const u = mod(time * (0.028 + 0.016 * hash(k * 3.1 + j)) + hash(k * 1.7 + j * 5.3), 1);
      const x = k * gap + 40 * hash(k + j * 3) + 26 * Math.sin(u * 22 + k) + 90 * windy(map, time) * u;
      const y = u * (L.H + 40) - 20;
      if (y < cam.y - 10 || y > cam.y + height + 10 || spoken(map, x, y) || y > L.groundY(x) - 2) continue;
      const f = Math.cos(u * 34 + k);
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(Math.sin(u * 22 + k));
      ctx.scale(1, 0.3 + 0.7 * Math.abs(f));
      dot(ctx, 0, 0, 4.2, 2.7, f > 0 ? CREEP[2] : CREEP[1]);
      line(ctx, [[-6.4, 0], [3, 0]], CREEP[3], 1);
      ctx.restore();
    }
    for (let j = 0; j < 2; j++) {
      const u = mod(time * (0.02 + 0.012 * hash(k * 2.3 + j)) + hash(k * 4.1 + j * 2.3), 1);
      const [x, y] = [k * gap + 60 * hash(k * 2 + j) + 16 * Math.sin(time * 0.5 + k + j * 2), L.H - u * (L.H + 40)];
      if (y < cam.y - 10 || y > cam.y + height + 10 || spoken(map, x, y) || y > L.groundY(x) - 2) continue;
      const g = 0.5 + 0.5 * Math.sin(time * 1.8 + k * 2 + j * 4);
      glow(ctx, x, y, 8, '#ffe4a0', 0.5 * g);
      dot(ctx, x, y, 1.5, 1.5, rgba('#fffce4', 0.4 + 0.6 * g));
      for (let q = 0; q < 5; q++) { const b = -0.5 - q * 0.53; line(ctx, [[x, y], [x + Math.cos(b) * 4.6, y + Math.sin(b) * 4.6]], rgba('#fff4d0', 0.35 + 0.4 * g), 0.8); }
    }
  }
  // a mist lies on the crypt's floor, and goes round and round under the castle
  if (L.YARD && cam.y + height > L.GY - 130) {
    const x0 = L.TERRAIN.at(-2)[0] - 60;
    const span = L.WIDTH + 160 - x0;
    const go = phase(map, 'db:mist', time, 13 + 60 * windy(map, time));
    for (let k = 0; k < 18; k++) {
      const x = x0 - 80 + mod(k * 137 + go * (0.6 + 0.8 * hash(k)), span);
      if (!see(x - 120, x + 120)) continue;
      const a = Math.min(1, (x - x0 + 80) / 160, (x0 - 80 + span - x) / 160) * (0.3 + 0.12 * Math.sin(time * 0.7 + k * 2));
      glow(ctx, x, L.GY - 9 - 13 * hash(k * 3) - 3 * Math.sin(time * 0.9 + k), 92 + 30 * hash(k * 7), '#cdbcf0', a, 20 + 14 * hash(k * 5));
    }
  }
  // feathers off the nest
  if (L.NEST && see(L.NEST.x - 130, L.NEST.x + 130)) for (let k = 0; k < 3; k++) {
    const u = mod(time * 0.09 + k / 3, 1);
    ctx.save();
    ctx.globalAlpha *= Math.min(1, u * 10, (1 - u) * 6);
    at(ctx, T.feather(), L.NEST.x + 20 + 70 * u * (k % 2 ? 1 : 0.6) + 18 * Math.sin(u * 14 + k), L.NEST.y - 16 + 130 * u, 0.6 * Math.sin(u * 14 + k + 1));
    ctx.restore();
  }
  // a letter home finds its way out of the box
  if (L.LETTERS && see(L.LETTERS.x - 60, L.LETTERS.x + 60)) {
    const e = mod(time / 7, 1) * 2;
    if (e < 1) {
      const { x, y } = L.LETTERS;
      ctx.save();
      ctx.globalAlpha *= Math.min(1, e * 9, (1 - e) * 8);
      at(ctx, T.letter(), x + 22 + 18 * e + 8 * Math.sin(e * 9), y - 46 - 16 * Math.sin(Math.min(1, e * 2.4) * Math.PI) + 42 * ease((e - 0.1) / 0.9), 0.8 * Math.sin(e * 9));
      ctx.restore();
    }
  }
  ctx.restore();
}

// ---------- over the night's shade ----------
export function drawDuskFront(ctx, map, cam, width, height, time) {
  if (!isHere(map)) return;
  use(map);
  const night = map.night ?? 0;
  if (night < 0.02) return;
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  for (const l of L.LAMPS) if (vis(cam, width, l.x - 90, l.x + 90)) glow(ctx, l.x, l.y, l.art === 'censer' ? 130 : 84, l.c, 0.34 * night * (0.92 + 0.08 * Math.sin(time * 5 + l.x)));
  if (L.BEAM && vis(cam, width, L.BEAM.x - 90, L.BEAM.x + 90)) glow(ctx, L.BEAM.x, (L.BEAM.top + L.BEAM.bottom) / 2, 90, '#ffe4a0', 0.4 * night, 340);
  if (L.CAPE && !map.live?.capeHome && vis(cam, width, L.CAPE.x - 90, L.CAPE.x + 90)) glow(ctx, L.CAPE.x, L.CAPE.y - 56, 84, '#ffc070', 0.5 * night);
  ctx.restore();
}
