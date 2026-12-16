// Clover Hills (remade from scratch 2026-12-16, docs/remakes/clover-hills.md): the barn that burst with hay and ended up on
// top of it, the windmill that became a washing line, the wheel that does its work, and the giants under the field.
//   ground.js  the cut-open earth, the cellar, the pond and its carp
//   hill.js    the hay hill, the barn, what got lost in the hay
//   mill.js    the windmill, the water wheel, the trolley
//   farm.js    the ways out, the straw letters, the scarecrow, the washing, the cellar's stores
//   back.js    the quilted hills and the wheat behind
// Every position is read from the map (layout.js); nothing here places anything itself.
import { TAU, clamp, lerp, smoothU, paintAhead } from '../bossart/kit.js';
import { MAPS } from '../../data/maps.js';
import { driftOffset } from '../../world/physics.js';
import { hash, both, at, stand, glow } from './paint.js';
import { layoutOf } from './layout.js';
import * as G from './ground.js';
import * as H from './hill.js';
import * as M from './mill.js';
import * as F from './farm.js';

export { drawCloverBack } from './back.js';
const isFarm = (map) => map?.look?.painted === 'cloverhills';

// ---------- what moves, kept from frame to frame ----------
const LIVE = new WeakMap();
function liveOf(map) {
  let s = LIVE.get(map);
  if (!s) {
    s = { t: null, you: null, give: new Map(), near: new Map(), chaff: [], step: 0, wake: 0 };
    LIVE.set(map, s);
  }
  return s;
}
// a spring that follows `to`, with a soft bounce; `kick` pushes it once
function follow(s, key, to, dt, k = 120, d = 9, kick = 0) {
  let q = s.give.get(key);
  if (!q) s.give.set(key, (q = { v: 0, u: 0 }));
  q.u += (to - q.v) * k * dt - q.u * d * dt + kick;
  q.v += q.u * dt;
}
const giveOf = (s, key) => s.give.get(key)?.v ?? 0;
const nearOf = (s, key) => s.near.get(key) ?? 0;
const ease = (s, key, to, dt, rate) => s.near.set(key, nearOf(s, key) + (to - nearOf(s, key)) * Math.min(1, dt * rate));

// the washing: what hangs where, read along its line [x, kind, colour]; a sock is always alone, its peg's partner bare
const LINE = [[0.17, 'shirt', 1], [0.36, 'sock', 2], [0.45, null], [0.62, 'apron', 3], [0.8, 'sock', 4], [0.89, null]];
const ONSAIL = [[0.06, 'towel', 2], [0.14, 'sock', 1], [0.185, null], [0.66, 'quilt', 1], [0.8, 'sock', 3], [0.845, null], [0.93, 'drawers', 0]];
const washes = (L) => {
  const out = [];
  if (L.WASHING) {
    const { x, to } = L.WASHING;
    const sag = (u) => 9 * Math.sin(Math.PI * u);
    for (const [u, k, c] of LINE) out.push([lerp(x, to, u), L.groundY(x) - 70 + sag(u), k, c, L.groundY(x)]);
  }
  if (L.SAIL) for (const [u, k, c] of ONSAIL) out.push([lerp(L.SAIL[0], L.SAIL[1], u), L.SAIL[2] + M.SAILDEEP + 2, k, c, L.SAIL[2]]);
  return out;
};
// someone stamping about in the barn: when the last stamp fell, and how hard it still shakes (0..1)
const stamps = (time) => {
  const T = 9;
  const t = time % T;
  let a = 0;
  for (const [at0, k] of [[0.2, 0.7], [0.85, 0.8], [1.5, 0.9], [2.4, 1.2]]) if (t > at0) a = Math.max(a, k * Math.exp(-(t - at0) * 7));
  return { a, snort: (t - 2.5) / 1.6 };
};

function tick(map, L, s, time) {
  const dt = s.t == null ? 0 : clamp(time - s.t, 0, 0.05);
  s.t = time;
  const you = map.chYou;
  const was = s.you;
  s.you = you;
  s.wake = lerp(s.wake, map.chWind ? 1 : 0, Math.min(1, dt * 0.8));
  const moved = you && was && dt > 0 ? (you.x - was.x) / dt : 0;
  const run = Math.abs(moved) > 600 ? 0 : moved;
  for (const d of L.DOORS) ease(s, `door:${d.id}`, you && Math.abs(you.x - d.x) < 110 && Math.abs(you.y - d.y) < 90 ? 1 : 0, dt, 4);
  washes(L).forEach(([x, , , , fy], i) => {
    const by = you && Math.abs(you.x - x) < 16 && you.y <= fy + 3 && you.y > fy - 60 && Math.abs(run) > 30;
    follow(s, `wash${i}`, 0, dt, 34, 2.6, by ? run * dt * 0.06 : 0);
  });
  L.CROPS.forEach((q, i) => {
    const by = you && Math.abs(you.x - q.x) < 20 && (Math.abs(you.y - L.FY) < 4 || (L.CELLAR && you.y > L.CELLAR.top)) && Math.abs(run) > 20;
    follow(s, `crop${i}`, 0, dt, 60, 2.4, by ? Math.sign(run) * dt * 9 : 0);
  });
  if (L.SCARECROW != null) ease(s, 'crow', you && Math.abs(you.x - L.SCARECROW) < 260 ? clamp((you.x - L.SCARECROW) / 90, -1, 1) : 0, dt, 2);
  if (L.BOOTS) ease(s, 'boots', you && Math.hypot(you.x - L.BOOTS.x, you.y - L.BOOTS.y) < 130 ? 1 : 0, dt, 3);
  if (L.POND) ease(s, 'carp', you && you.x > L.POND.x1 && you.x < L.POND.x2 && Math.abs(you.y - L.FY) < 14 ? 1 : 0, dt, 1.1);
  L.BERRIES.forEach((q, i) => follow(s, `berry${i}`, 0, dt, 90, 4, you && Math.abs(you.x - q.x) < 40 && Math.abs(run) > 20 ? dt * 10 : 0));
  const tr = L.TROLLEY;
  if (tr) {
    const tx = tr.x + driftOffset(tr, map.clock ?? 0);
    follow(s, 'trolley', you && !you.rope && Math.abs(you.y - tr.y) < 3 && you.x > tx - 4 && you.x < tx + tr.w + 4 ? 1 : 0, dt, 90, 5);
  }
  if (you && was && dt > 0 && !you.rope) {
    // chaff off the hay under running feet, and a burst of it when you land
    const on = L.HAY.some(([a, b, y]) => Math.abs(you.y - y) < 2 && you.x > a - 2 && you.x < b + 2);
    const wasOn = L.HAY.some(([a, b, y]) => Math.abs(was.y - y) < 2 && was.x > a - 2 && was.x < b + 2);
    const puff = (n, up) => {
      for (let k = 0; k < n; k++) {
        const r = time * 60 + k * 7;
        s.chaff.push({ x: you.x + (hash(r) - 0.5) * 22, y: you.y - 1, t: time, vx: -run * 0.12 + (hash(r + 1) - 0.5) * 70, vy: -up * (0.5 + hash(r + 2)), c: k % 3, r: hash(r + 3) * 6, f: you.y });
      }
    };
    if (on && !wasOn && you.y >= was.y) puff(9, 80);
    if (on && Math.abs(run) > 40) {
      s.step += Math.abs(you.x - was.x);
      if (s.step > 17) {
        s.step = 0;
        puff(1, 60);
      }
    }
  }
  s.chaff = s.chaff.filter((k) => time - k.t < 1.6 && time >= k.t);
}

// ---------- the earth, and what's inside it ----------
const CHUNK = 350;
const KEYS = new WeakMap();
let keys = 0;
const keyOf = (L) => {
  if (!KEYS.has(L)) KEYS.set(L, ++keys);
  return KEYS.get(L);
};
export function drawCloverGround(ctx, map, cam, width, time = 0) {
  if (!isFarm(map)) return;
  const L = layoutOf(map);
  const s = liveOf(map);
  const key = keyOf(L);
  const seen = (x, r) => x + r > cam.x && x - r < cam.x + width;
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  const C = L.CELLAR;
  if (C) {
    const n = Math.ceil((C.x1 - C.x0) / CHUNK);
    for (let k = 0; k < n; k++) {
      const x = C.x0 + k * CHUNK;
      if (x < cam.x + width + 4 && x + CHUNK > cam.x - 4) at(ctx, G.wall(k, x, Math.min(C.x1, x + CHUNK), L, key), 0, 0);
    }
    const a = stamps(time).a;
    for (let q = Math.floor((cam.x - 60) / 28); q * 28 < cam.x + width + 40; q++) {
      const x = (q + hash(q * 1.37 + 28)) * 28;
      if (x < C.x0 + 22 || x > C.x1 - 22 || L.HATCHES.some((h) => Math.abs(h - x) < 40)) continue;
      at(ctx, G.rootlet(((q % 5) + 5) % 5), x, C.top - 8, Math.sin(time * 0.9 + q * 0.8) * 0.09 + Math.sin(time * 40 + q) * 0.07 * a);
    }
    for (const x of L.NICHES) if (seen(x, 50)) at(ctx, G.niche(), x, C.floor - 44);
    // the light the turnip lanterns throw on the wall
    for (const [x, y] of L.LANTERNS) if (seen(x, 190)) {
      const f = 0.5 + 0.05 * Math.sin(time * 7 + x) + 0.04 * Math.sin(time * 11.3 + x * 2);
      glow(ctx, x - 9 * Math.sin(time * 1.9 + x), y + 34, 180, '#ffb048', f);
      glow(ctx, x, y + 26, 84, '#ffe088', f * 0.8);
    }
    // (daylight down the hatches)
    for (const x of L.HATCHES) if (seen(x, 80)) glow(ctx, x, C.top + 60, 70, '#e8f4d0', 0.5 * (1 - (map.night ?? 0)), 150);
    for (const x of L.PROPS) if (seen(x, 40)) at(ctx, G.prop(C.floor - C.top), x, C.floor);
    // the crops from under: each sways a little from its crown, and shivers when someone brushes its top
    L.CROPS.forEach((q, i) => {
      if (!seen(q.x, 80)) return;
      const g = giveOf(s, `crop${i}`);
      at(ctx, G.crop(q.veg, q.r), q.x, C.top - 12, Math.sin(time * 0.7 + i * 1.9) * 0.026 + g * 0.5, 1 + Math.sin(time * 1.1 + i) * 0.006);
    });
  }
  if (L.SPRING && seen(L.SPRING.x, 60)) at(ctx, M.springRock(L.SPRING.h), L.SPRING.x, L.groundY(L.SPRING.x));
  if (L.POND && seen((L.POND.x1 + L.POND.x2) / 2, 180)) pond(ctx, L, s, time, key);
  for (let n = Math.max(0, Math.floor((cam.x - 4) / CHUNK)); n * CHUNK < Math.min(map.width, cam.x + width + 4); n++) {
    at(ctx, G.earth(n, n * CHUNK, Math.min(map.width, (n + 1) * CHUNK), L, map.height + 70, key), 0, 0);
  }
  ctx.restore();
}
function pond(ctx, L, s, time, key) {
  const Q = L.POND;
  const mid = (Q.x1 + Q.x2) / 2;
  const half = (Q.x2 - Q.x1) / 2;
  at(ctx, G.water(L, key), 0, 0);
  [[-0.62, 52], [-0.2, 40], [0.42, 46], [0.66, 58]].forEach(([u, h], k) => at(ctx, G.weed(h, k), mid + half * u, Q.water + 118 - Math.abs(u) * 26, Math.sin(time * 0.9 + k * 1.4) * 0.09));
  // the carp: up and down its pond, coming round nose first, up to the boards when there's someone on them
  const w = 0.3;
  const near = nearOf(s, 'carp');
  const x = mid + (half - 90) * Math.cos(time * w);
  const y = Q.water + lerp(70, 50, near) + Math.sin(time * 0.8) * 3;
  const turn = clamp(-Math.sin(time * w) * 1.9, -1, 1);
  const beat = Math.sin(time * 2.6);
  if (Math.abs(turn) < 0.34) at(ctx, G.carpFront(), x, y, beat * 0.03, 1 + Math.abs(turn) * 0.5, 1);
  else {
    const k = smoothU(clamp((Math.abs(turn) - 0.2) / 0.8, 0, 1)) * 0.5 + 0.5;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(Math.sign(turn) * k, 1);
    ctx.rotate(-0.05 * near + beat * 0.012);
    at(ctx, G.carpTail(), -40, 1, 0, 0.82 + 0.2 * beat, 1);
    at(ctx, G.carp(), 0, 0);
    ctx.restore();
  }
  for (let k = 0; k < 5; k++) {
    const u = (time * 0.22 + k / 5) % 1;
    const by = lerp(y - 8, Q.water + 3, u);
    ctx.globalAlpha = Math.min(1, (1 - u) * 5, u * 6) * 0.9;
    ctx.strokeStyle = '#e8fff8';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.arc(x + turn * 44 + Math.sin(u * 9 + k) * 3, by, 1.4 + 1.8 * hash(k) + u, 0, TAU);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  // its skin
  for (const [w0, c, o] of [[4, 'rgba(232,255,244,0.5)', 1.5], [1.8, '#f4fffa', 0]]) {
    ctx.strokeStyle = c;
    ctx.lineWidth = w0;
    ctx.beginPath();
    for (let q = Q.x1 - 2; q <= Q.x2 + 2; q += 8) ctx[q < Q.x1 ? 'moveTo' : 'lineTo'](q, Q.water + o + Math.sin(q * 0.07 + time * 1.6) * 1.1 + Math.sin(q * 0.023 - time) * 0.8);
    ctx.stroke();
  }
}

// ---------- everything standing in it, behind you ----------
export function drawCloverStreet(ctx, map, cam, width, time, hero = {}) {
  if (!isFarm(map)) return false;
  paintAhead(ctx, map, cam, (g, c, w, h) => {
    drawCloverGround(g, map, c, w, time);
    drawCloverStreet(g, map, c, w, time, hero);
    drawCloverLife(g, map, c, w, h, time);
  });
  const L = layoutOf(map);
  const s = liveOf(map);
  map.chWind = Boolean(hero.wind);
  map.chYou = hero.x != null ? { x: hero.x, y: hero.y ?? L.FY, rope: Boolean(hero.rope) } : null;
  tick(map, L, s, time);
  const night = map.night ?? 0;
  const gy = L.groundY;
  const seen = (x, r) => x + r > cam.x && x - r < cam.x + width;
  ctx.save();
  ctx.translate(-cam.x, -cam.y);

  for (let q = Math.floor(cam.x / 64) - 1; q * 64 < cam.x + width + 20; q++) {
    const x = q * 64 + 44 * hash(q * 3.7);
    if (x < 8 || x > map.width - 8 || (L.POND && x > L.POND.x1 - 12 && x < L.POND.x2 + 12) || L.HATCHES.some((h) => Math.abs(h - x) < 38)) continue;
    at(ctx, G.turfRoot(((q % 6) + 6) % 6), x, gy(x) + 17, Math.sin(time * 0.8 + q * 0.7) * 0.13);
  }
  for (const d of L.DOORS) if (seen(d.x, 190)) door(ctx, map, d, s, time, night);
  if (L.MILL && seen(L.MILL.x - 150, 480)) mill(ctx, L, s, time, night);
  if (L.HILL && seen(L.HILL.mid, 620)) hill(ctx, L, s, time, night);
  if (L.WHEEL && seen(L.WHEEL.x + 60, 320)) wheel(ctx, L, time);
  if (L.TROLLEY) trolley(ctx, map, L, s, time);

  if (L.POND && seen((L.POND.x1 + L.POND.x2) / 2, 180)) at(ctx, G.bridge(L.POND.x2 - L.POND.x1, L.POND.water - L.FY), L.POND.x1, L.FY);
  if (L.JETTY && seen(L.JETTY[0] + 40, 70)) at(ctx, G.jetty(L.JETTY[1] - L.JETTY[0]), L.JETTY[0], L.JETTY[2]);

  if (L.SCARECROW != null && seen(L.SCARECROW, 70)) scarecrow(ctx, L, s, time);
  if (L.WASHING && seen((L.WASHING.x + L.WASHING.to) / 2, 120)) {
    const { x, to } = L.WASHING;
    const y = gy(x);
    for (const q of [x, to]) stand(ctx, F.washPost(70), q, y);
    cord(ctx, [[x, y - 70], [(x + to) / 2, y - 52], [to, y - 70]]);
  }
  hang(ctx, L, s, time, seen, (q) => !L.SAIL || q[4] !== L.SAIL[2]);
  for (const [i, q] of L.BERRIES.entries()) if (seen(q.x, 60)) {
    at(ctx, G.berryBed(), q.x, gy(q.x));
    const g = giveOf(s, `berry${i}`);
    for (let k = 0; k < 6; k++) at(ctx, G.berry(), q.x - 35 + k * 14 + (k % 2 ? 5 : -5), gy(q.x) - 10 + (k % 3), Math.sin(time * 1.2 + k) * 0.04 + g * (k % 2 ? 0.9 : -0.9), 0.92);
  }
  for (const q of L.LOGS) if (seen(q.x, 50)) [[-22, 0], [0, 0], [22, 0], [-11, 1], [11, 1], [0, 2]].forEach(([dx, r], k) => at(ctx, F.log(k), q.x + dx, gy(q.x) - 9 - r * 17.4, k * 1.3 + (k === 5 ? Math.sin(time * 0.6) * 0.04 : 0)));
  // the crops' little tops
  L.CROPS.forEach((q, i) => {
    if (!seen(q.x, 30) || (L.HILL && q.x > L.HILL.left.at(-1)[0] - 12 && q.x < L.HILL.right.at(-1)[0] + 12)) return;
    at(ctx, G.top(q.veg, 21), q.x, gy(q.x), Math.sin(time * 1.1 + i) * 0.02 + giveOf(s, `crop${i}`) * 0.9);
  });
  // the springy bale: it goes flat under you, then throws
  for (const q of L.BALES) if (seen(q.x, 60)) {
    const u = q.firedAt == null ? 9 : (map.clock ?? 0) - q.firedAt;
    const k = u < 1.4 ? -0.34 * Math.exp(-u * 4.2) * Math.cos(u * 17) : Math.sin(time * 1.4) * 0.008;
    at(ctx, H.bale(), q.x, q.y, 0, 1 - k * 0.6, 1 + k);
    at(ctx, H.tuck(40, 11), q.x - 14, q.y + 2, 0, 0.8);
  }
  // the hatches and every ladder that isn't part of the mill
  for (const x of L.HATCHES) if (seen(x, 80)) at(ctx, G.shaft(L.CELLAR.top - L.FY), x, L.FY);
  cellar(ctx, L, s, time, seen);
  for (const [x, t, b] of L.LADDERS) if (seen(x, 30) && !(L.MILL && Math.abs(x - L.MILL.x) < 3)) at(ctx, G.ladder(b - t), x, t);
  for (const x of L.HATCHES) if (seen(x, 80)) at(ctx, G.hatchDoors(), x, L.FY);
  for (const x of L.POSTS) if (seen(x, 80)) {
    const y = gy(x);
    const a = 0.3 + 0.7 * night;
    const r = Math.sin(time * 1.2 + x) * (0.05 + 0.16 * s.wake);
    stand(ctx, F.lampFork(), x, y);
    glow(ctx, x + F.FORK.hook[0], y + F.FORK.hook[1] + 24, 26 + 60 * night, '#ffc050', a);
    at(ctx, F.turnipLamp(), x + F.FORK.hook[0], y + F.FORK.hook[1], r, 0.86);
    glow(ctx, x + F.FORK.hook[0], y + F.FORK.hook[1] + 20, 13, '#fff0a0', 0.4 + 0.5 * night + 0.06 * Math.sin(time * 9 + x));
  }
  // clover and grass along the field; it parts as you run through
  for (let n = Math.floor(cam.x / 58) - 1; n * 58 < cam.x + width + 40; n++) {
    const x = n * 58 + 40 * hash(n * 2.9);
    if (x < 20 || x > map.width - 20 || taken(map, L, x)) continue;
    const you = map.chYou;
    const by = you && Math.abs(you.y - gy(x)) < 8 ? clamp(1 - Math.abs(you.x - x) / 20, 0, 1) * (x >= you.x ? 1 : -1) : 0;
    at(ctx, G.tuft(((n % 7) + 7) % 7), x, gy(x), by * 0.36 + Math.sin(time * 0.8 + x) * (0.015 + 0.07 * s.wake), 0.82 + 0.3 * hash(n));
  }
  ctx.restore();
  return false;
}
// is something already standing at x (or too close to it)?
function taken(map, L, x) {
  if (map.portals.some((p) => Math.abs(p.x - x) < 70)) return true;
  if (L.HILL && x > L.HILL.left.at(-1)[0] - 4 && x < L.HILL.right.at(-1)[0] + 4) return true;
  if (L.POND && x > L.POND.x1 - 30 && x < L.POND.x2 + 30) return true;
  if (L.HATCHES.some((q) => Math.abs(q - x) < 72)) return true;
  if (L.MILL && Math.abs(L.MILL.x - x) < 30) return true;
  const spots = [...L.BERRIES.map((q) => q.x), ...L.POSTS, ...L.CROPS.map((q) => q.x), ...(map.nodes ?? []).filter((q) => q.y === L.groundY(q.x)).map((q) => q.x), ...L.BALES.map((q) => q.x), ...L.LOGS.flatMap((q) => [q.x - 24, q.x, q.x + 24]), L.SCARECROW ?? -99, L.SPRING?.x ?? -99];
  return spots.some((q) => Math.abs(q - x) < 30);
}
// a thin cord through three points
function cord(ctx, [a, m, b], w = 1.8, c = '#fff6e0', ink = '#b48c74') {
  for (const [k, col] of [[w + 1.6, ink], [w, c]]) {
    ctx.strokeStyle = col;
    ctx.lineWidth = k;
    ctx.beginPath();
    ctx.moveTo(a[0], a[1]);
    ctx.quadraticCurveTo(m[0], m[1], b[0], b[1]);
    ctx.stroke();
  }
}
function hang(ctx, L, s, time, seen, which) {
  washes(L).forEach((q, i) => {
    const [x, y, kind, c] = q;
    if (!which(q) || !seen(x, 60)) return;
    const a = -giveOf(s, `wash${i}`) + Math.sin(time * 0.9 + i * 1.7) * 0.04 + s.wake * (0.24 + 0.2 * Math.sin(time * 2.6 + i * 0.8));
    if (!kind) at(ctx, F.onePeg(), x, y, a * 2.4 + Math.sin(time * 1.3 + i) * 0.14);
    else {
      ctx.save();
      ctx.translate(x, y);
      ctx.transform(1, 0, a, 1, 0, 0);
      at(ctx, F.garment(kind, c, i), 0, 0);
      ctx.restore();
      // it isn't dry yet
      const u = (time * 0.5 + hash(i)) % 3;
      if (u < 1 && kind !== 'sock') drip(ctx, x + 6, y + 40, u, 46);
    }
  });
}
function drip(ctx, x, y, u, fall) {
  ctx.globalAlpha = u > 0.85 ? (1 - u) / 0.15 : 1;
  ctx.fillStyle = '#b4ecff';
  ctx.beginPath();
  ctx.ellipse(x, y + fall * u * u, 1.3, 2.3, 0, 0, TAU);
  ctx.fill();
  ctx.globalAlpha = 1;
}

// ---------- the hill ----------
function hill(ctx, L, s, time, night) {
  const key = keyOf(L);
  const B = L.BARN;
  const you = s.you;
  const top = L.HAY.at(-1);
  if (B) barn(ctx, L, B, s, time, night);
  at(ctx, H.hill(L, key), 0, 0);
  for (const q of L.OLDWHEELS) at(ctx, H.oldWheel(q.r), q.x, q.y, 0.4 + Math.sin(time * 0.5) * 0.012);
  if (L.BOOTS) {
    // whoever it is kicks now and then, more when they hear you
    const k = nearOf(s, 'boots');
    const kick = Math.max(0, Math.sin(time * (1.1) + 1)) ** 8;
    for (const d of [-1, 1]) at(ctx, H.boot(), L.BOOTS.x + d * 13, L.BOOTS.y, d * 0.24 + Math.sin(time * 9 + d * 1.4) * (0.05 + 0.2 * k) * (0.25 + kick + k) * 0.7, d, 1);
    at(ctx, H.tuck(54, 4), L.BOOTS.x, L.BOOTS.y + 4);
  }
  // the shelves, the high ones first, so each lies in front of the one above
  [...L.HAY].reverse().forEach(([a, b, y], i) => {
    const n = Math.round((b - a - 40) / 34);
    for (let k = 0; k <= n; k++) at(ctx, H.fringe((k + i) % 5), a + 20 + ((b - a - 40) * k) / n, y + 32 + 9 * Math.sin((k / n) * Math.PI) + 7 * hash(k * 3.3 + i), Math.sin(time * 0.9 + k * 0.75 + i) * (0.08 + 0.09 * s.wake), k % 2 ? 1 : -1, 1);
    at(ctx, H.shelf(b - a, i + 2), a, y);
  });
  // the hay catches the light here and there
  for (let k = 0; k < 22; k++) {
    const T = 2.2 + 1.6 * hash(k);
    const n2 = Math.floor(time / T + hash(k + 4));
    const u = (time / T + hash(k + 4)) % 1;
    const [a, b, y] = L.HAY[k % L.HAY.length];
    glow(ctx, lerp(a + 20, b - 20, hash(n2 * 2.3 + k)), y + 6 + 70 * hash(n2 + k * 5), 7, '#fffad0', 0.9 * Math.sin(Math.PI * u) ** 2 * (1 - 0.7 * night));
  }
  for (const q of L.FORKS) {
    at(ctx, H.fork(), q.x, q.foot, -0.1 + Math.sin(time * 0.7) * 0.006);
    at(ctx, H.tuck(26, 8), q.x, q.foot + 1);
  }
  if (B) for (const [dx, w, n] of [[-0.5, 46, 5], [0.46, 54, 6], [0.1, 34, 7]]) at(ctx, H.tuck(w, n), B.x + dx * B.w, B.foot + 2);
  for (const q of L.SKEPS) {
    at(ctx, F.bench(82), q.x, q.foot - 13);
    at(ctx, F.skep(0), q.x - 19, q.foot - 14, 0, 0.98 + 0.008 * Math.sin(time * 2));
    at(ctx, F.skep(1), q.x + 20, q.foot - 14, 0, 0.86 + 0.008 * Math.sin(time * 2 + 2));
  }
  if (night > 0.05 && B) glow(ctx, B.x - 0.14 * B.w, B.foot - B.w * 0.64, 90, '#ffc860', 0.5 * night);
  for (const d of [L.HILL.left.at(-1), L.HILL.right.at(-1)]) at(ctx, H.tuck(64, 9), d[0], L.FY + 2);
  // straw that lets go of the hill and drops straight down
  for (let k = 0; k < 11; k++) {
    const T = 5 + 2 * hash(k);
    const n = Math.floor(time / T + hash(k));
    const u = (time / T + hash(k)) % 1;
    const x = lerp(top[0] - 20, top[1] + 20, hash(n * 3.1 + k));
    const y = top[2] + 12 + u * 190;
    ctx.globalAlpha = Math.min(1, u * 8, (1 - u) * 6);
    at(ctx, H.strawBit(k % 3), x + Math.sin(u * 14 + k) * 4 + s.wake * u * 60, y, Math.sin(u * 11 + k) * 0.9, 0.8);
  }
  ctx.globalAlpha = 1;
  return you;
}
function barn(ctx, L, B, s, time, night) {
  const { a, snort } = stamps(time);
  const w = B.w;
  const cx = B.x + H.FRONT.c * w;
  const dw = H.DOOR.half * w;
  const dh = H.DOOR.h * w;
  at(ctx, H.vane(), B.x, B.foot - w * 0.925, Math.sin(time * 0.6) * 0.01, s.wake > 0.02 ? Math.cos(Math.sin(time * 0.8) * 0.7 * s.wake) : 1, 1);
  at(ctx, H.barn(w), B.x, B.foot, 0, 1, 1 + a * 0.006);
  if (L.LOFT) at(ctx, H.loft(L.LOFT[1] - L.LOFT[0]), L.LOFT[0], L.LOFT[2]);
  // its doors, jumping on their hinges at each stamp inside
  for (const k of [-1, 1]) at(ctx, H.barnDoor(w, k), cx + k * dw, B.foot - dh, k * a * 0.012, 1 - a * 0.1 - 0.01 * Math.sin(time * 1.4), 1);
  if (night > 0.05) glow(ctx, cx, B.foot - dh * 0.5, 10, '#ffd070', night * 0.8, dh * 0.5);
  if (snort > 0 && snort < 1) for (const k of [-1, 1]) for (let j = 0; j < 3; j++) {
    const u = clamp(snort - j * 0.08, 0, 1);
    glow(ctx, cx + k * (5 + 42 * (1 - (1 - u) ** 2)), B.foot - dh * 0.5 + j * 5 - u * 8, 6 + 15 * u, '#ffffff', 0.75 * (1 - u));
  }
  for (let k = 0; k < 5; k++) if (a > 0.04) {
    ctx.globalAlpha = Math.min(1, a * 3);
    at(ctx, H.strawBit(k % 3), cx - dw + (2 * dw * (k + 0.5)) / 5, B.foot - dh + 22 * (1 - a), k + a * 3, 0.9);
    ctx.globalAlpha = 1;
  }
}

// ---------- the mill ----------
function mill(ctx, L, s, time, night) {
  const Q = L.MILL;
  const deck = L.STAGE ? Q.foot - L.STAGE[2] : 80;
  stand(ctx, M.tower(Q.foot - Q.hub, deck), Q.x, Q.foot);
  if (night > 0.05) for (const y of [46, 100]) glow(ctx, Q.x, L.STAGE[2] - y, 24, '#ffd070', 0.9 * night);
  if (L.STAGE) {
    const [a, b, y] = L.STAGE;
    at(ctx, M.stageBack(b - a), a, y);
    // the sail that hangs down, lashed to the stage so nothing turns it
    const tip = y - 12;
    at(ctx, M.upright(tip - Q.hub, 1), Q.x, tip, Math.PI);
    at(ctx, M.stage(b - a), a, y);
    const sway = Math.sin(time * 0.7) * 1.2 + s.wake * Math.sin(time * 5) * 1.6;
    cord(ctx, [[Q.x - 4, tip - 4], [Q.x - 34 + sway, y - 26], [Q.x - 62, y + 2]], 2.4, '#fce0b0');
    cord(ctx, [[Q.x + 4, tip - 4], [Q.x + 30 + sway, y - 22], [Q.x + 56, y + 2]], 2.4, '#fce0b0');
  }
  for (const [x, t, b] of L.LADDERS) if (L.STAGE && b === L.STAGE[2]) at(ctx, G.ladder(b - t), x, t);
  if (L.BASKET) at(ctx, M.upright(Q.hub - L.BASKET[2], 0), Q.x, L.BASKET[2]);
  if (L.SAIL) {
    at(ctx, M.level(L.SAIL[1] - L.SAIL[0]), L.SAIL[0], L.SAIL[2]);
    hang(ctx, L, s, time, () => true, (q) => q[4] === L.SAIL[2]);
  }
  at(ctx, M.hub(), Q.x, Q.hub + 4);
  if (L.BASKET) at(ctx, M.basket(L.BASKET[1] - L.BASKET[0]), L.BASKET[0], L.BASKET[2]);
}

// ---------- the wheel and what it hauls ----------
const CABLE = 90; // how far over the trolley's floor its cable runs
function wheel(ctx, L, time) {
  const { x, y, r } = L.WHEEL;
  const spin = time * 0.85;
  const [lx, ly] = [x + 10, y - r - 15];
  if (L.SPRING) {
    const l = L.SPRING.x - lx - 4;
    const rise = ly - (L.groundY(L.SPRING.x) - L.SPRING.h) - 10;
    at(ctx, M.gutter(l, Math.max(4, rise), [[l * 0.36, L.FY - ly], [l * 0.8, L.FY - ly]]), lx, ly);
  }
  // the water: off the log's end, down the wheel's far side, out of its buckets into the pond
  const fall = (x0, y0, x1, y1, w, n) => {
    ctx.lineCap = 'round';
    for (const [k, c] of [[w + 2.2, '#78bcd4'], [w, '#a4e8f0'], [w * 0.4, '#f0fffc']]) {
      ctx.strokeStyle = c;
      ctx.lineWidth = k;
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.quadraticCurveTo(x1, y0, x1, y1);
      ctx.stroke();
    }
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    for (let k = 0; k < n; k++) {
      const u = (time * 1.6 + k / n) % 1;
      const px = lerp(x0, x1, 1 - (1 - u) ** 2) + (k % 2 ? 1 : -1) * w * 0.26;
      const py = y0 + (y1 - y0) * u * u;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px, py + 6);
      ctx.stroke();
    }
    ctx.lineCap = 'butt';
  };
  at(ctx, M.wheel(r), x, y, spin);
  fall(lx - 4, ly + 2, lx + 14, y - r * 0.8, 7, 4);
  for (let k = 0; k < 9; k++) {
    const u = (time * 1.5 + hash(k)) % 1;
    const px = x + r * (0.94 - 0.5 * hash(k + 3)) + (hash(k + 8) - 0.5) * 8;
    const py = y + r * 0.2 + u * u * (L.POND ? L.FY - y - r * 0.2 : 60);
    ctx.globalAlpha = 1 - u * 0.5;
    ctx.fillStyle = k % 3 ? '#8ce4f0' : '#f4fffc';
    ctx.beginPath();
    ctx.ellipse(px, py, 1.6 + hash(k), 3.4, 0, 0, TAU);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  at(ctx, M.frame(L.FY - y, r), x, y);
  for (let k = 0; k < 6; k++) {
    const u = (time * 1.8 + k / 6) % 1;
    glow(ctx, lx + 14 + (hash(k) - 0.5) * 26 * u, y - r * 0.82 - 10 * u, 7, '#f0fffc', 0.8 * (1 - u));
  }
}
function trolley(ctx, map, L, s, time) {
  const p = L.TROLLEY;
  const o = driftOffset(p, map.clock ?? 0);
  const y = p.y - CABLE;
  // its cable: from a mast on the hill's shelf to a post at the tip of the level sail
  const from = L.HAY.filter((q) => q[1] < p.x + 10 && q[2] > p.y).sort((a, b) => b[1] - a[1])[0];
  const x0 = from ? from[1] - 10 : p.x - 20;
  const x1 = L.SAIL ? L.SAIL[0] + 7 : p.x + p.drift.dx + p.w + 16;
  if (from) {
    at(ctx, M.mast(from[2] - y + 4), x0, from[2]);
    at(ctx, H.tuck(30, 3), x0, from[2] + 1);
  }
  if (L.SAIL) at(ctx, M.mast(L.SAIL[2] - y + 2), x1, L.SAIL[2] - 2);
  const R = 6;
  // the drive rope up from the wheel's hub
  if (L.WHEEL) {
    const W = L.WHEEL;
    const a = Math.atan2(y - W.y, x1 - W.x);
    const [nx, ny] = [-Math.sin(a) * R, Math.cos(a) * R];
    for (const k of [-1, 1]) run(ctx, [W.x + nx * k * 1.4, W.y + ny * k * 1.4], [x1 + nx * k, y + ny * k], time * 22 * k);
    at(ctx, M.pulley(9), W.x, W.y, time * 0.85);
  }
  run(ctx, [x0, y - R], [x1, y - R], o);
  run(ctx, [x0, y + R], [x1, y + R], -o);
  for (const x of [x0, x1]) at(ctx, M.pulley(R + 2), x, y, o / (R + 2));
  const give = giveOf(s, 'trolley');
  const vx = (2 * Math.PI / p.drift.period) * Math.sin((2 * Math.PI * (map.clock ?? 0)) / p.drift.period);
  // (it trails its wheels a little when it gathers way, and dips as you step on)
  ctx.save();
  ctx.translate(p.x + o, p.y);
  ctx.transform(1, 0, Math.cos((2 * Math.PI * (map.clock ?? 0)) / p.drift.period) * 0.02 + vx * 0.01, 1, 0, 0);
  at(ctx, M.trolley(p.w, CABLE - R), 0, give * 1.2);
  ctx.restore();
  for (let k = 0; k < 2; k++) {
    const u = (time * 0.28 + k * 0.5) % 1;
    ctx.globalAlpha = Math.min(1, (1 - u) * 4);
    at(ctx, H.strawBit(k), p.x + o + p.w * (0.3 + 0.4 * hash(Math.floor(time * 0.28 + k * 0.5) + k)), p.y + 14 + u * 110, Math.sin(u * 12) * 0.8, 0.8);
  }
  ctx.globalAlpha = 1;
}
// a rope running from a to b, its twists gone `along` px so far
function run(ctx, a, b, along) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const draw = (c, w) => {
    ctx.strokeStyle = c;
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.moveTo(a[0], a[1]);
    ctx.lineTo(b[0], b[1]);
    ctx.stroke();
  };
  draw('#b08468', 3.6);
  draw('#fce0b0', 2.2);
  ctx.setLineDash([3, 9]);
  ctx.lineDashOffset = -(along % 12);
  draw('#d4a474', 2.2);
  ctx.setLineDash([]);
  return l;
}

// ---------- in the cellar ----------
function cellar(ctx, L, s, time, seen) {
  if (!L.CELLAR) return;
  const fl = L.CELLAR.floor;
  L.CRATES.forEach(([a, b, y], i) => seen((a + b) / 2, b - a) && at(ctx, F.crates(b - a, fl - y, i), a, y));
  if (L.CARROT && seen((L.CARROT[0] + L.CARROT[1]) / 2, 260)) {
    const [a, b, y] = L.CARROT;
    // two slings hold it up: somebody tried to lift it once, and gave up
    for (const u of [0.2, 0.62]) {
      const x = lerp(a, b, u);
      for (const d of [-9, 9]) cord(ctx, [[x, L.CELLAR.top - 4], [x + d * 0.4, (L.CELLAR.top + y) / 2], [x + d, y + 6]], 2.6, '#fce0b0');
    }
    at(ctx, F.longCarrot(b - a), a, y);
    for (const u of [0.2, 0.62]) {
      const x = lerp(a, b, u);
      const d = lerp(58, 34, u);
      cord(ctx, [[x - 9, y + 1], [x - 2, y + d * 0.5], [x - 5, y + d]], 2.6, '#fce0b0');
      cord(ctx, [[x + 9, y + 1], [x + 14, y + d * 0.5], [x + 9, y + d - 1]], 2.6, '#fce0b0');
    }
  }
  if (L.SOCKS && seen(L.SOCKS.x, 70)) {
    const { x, foot } = L.SOCKS;
    stand(ctx, F.sockHeap(), x, foot);
    // one slides off now and then, and lies there
    const T = 8;
    const n = Math.floor(time / T);
    const u = (time % T) / T;
    const d = n % 2 ? 1 : -1;
    const v = smoothU(clamp(u / 0.2, 0, 1));
    ctx.globalAlpha = Math.min(1, u * 30, (1 - u) * 6);
    at(ctx, F.sockOnly(n % 6), x + d * lerp(8, 52, v), foot - lerp(52, 20, v * v), d * v * 1.5 + (1 - v) * 0.4, 0.95);
    ctx.globalAlpha = 1;
  }
  // each stamp up in the barn shakes crumbs off the roof, and sets the lanterns going
  const T = time % 9;
  for (let q = Math.floor(L.CELLAR.x0 / 22) + 1; q * 22 < L.CELLAR.x1 - 12; q++) {
    const u = T - 0.2 - 2.4 * hash(q * 5.1 + Math.floor(time / 9));
    const x = q * 22 + 14 * hash(q * 2.3);
    if (u < 0 || u > 1.3 || !seen(x, 8)) continue;
    const y = L.CELLAR.top + 4 + 190 * u * u;
    if (y > fl - 2) continue;
    ctx.globalAlpha = Math.min(1, (1.3 - u) * 4);
    ctx.fillStyle = q % 3 ? '#e8b490' : '#a87078';
    for (let k = 0; k < 3; k++) {
      ctx.beginPath();
      ctx.arc(x + (hash(q + k) - 0.5) * 9, y - k * 8 * (0.5 + hash(q * 3 + k)), 1.1 + 1.1 * hash(q + k * 4), 0, TAU);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
  const swing = Math.exp(-Math.max(0, T - 2.4) * 0.45) * Math.min(1, T / 1.5) * 0.11;
  for (const [x, y] of L.LANTERNS) if (seen(x, 60)) {
    const r = Math.sin(time * 1.9 + x) * (0.035 + swing);
    cord(ctx, [[x, L.CELLAR.top - 8], [x, (L.CELLAR.top + y) / 2], [x, y]], 1.8, '#fce0b0');
    at(ctx, F.turnipLamp(), x, y, r, 1.08);
    glow(ctx, x - r * 24, y + 24, 22, '#fff0a0', 0.75 + 0.1 * Math.sin(time * 9 + x));
  }
}

function scarecrow(ctx, L, s, time) {
  const x = L.SCARECROW;
  const y = L.groundY(x);
  const k = nearOf(s, 'crow');
  const sw = Math.sin(time * 0.8) * 0.02 + s.wake * Math.sin(time * 3) * 0.12;
  at(ctx, F.sockOnly(1), x - 38, y - 69, 1.35 + sw, 1.05);
  at(ctx, F.sockOnly(2), x + 38, y - 70, -1.35 - sw, -1.05, 1.05);
  stand(ctx, F.crowBody(), x, y, s.wake * Math.sin(time * 2) * 0.02);
  at(ctx, F.crowHead(), x + k * 2, y - 71, k * 0.16 + Math.sin(time * 0.6) * 0.02, 1, 1);
}

// ---------- the ways out ----------
function door(ctx, map, d, s, time, night) {
  const near = nearOf(s, `door:${d.id}`);
  const y = d.y;
  const size = 13.5;
  const words = (MAPS[map.portals.find((q) => q.id === d.id)?.to]?.name ?? '').toUpperCase().split(' ').filter(Boolean);
  glow(ctx, d.x, y - 48, 56, d.light, 0.85 + 0.15 * near, 72);
  glow(ctx, d.x, y - 38, 30, '#ffffff', 0.5 + 0.4 * near, 50);
  const half = F.boardHalf(words, size) + 6;
  const bx = clamp(d.x, half, map.width - half);
  const swing = Math.sin(time * 1.1 + d.x) * 0.012;
  if (d.kind === 'sheaves') {
    // two poles with a beam tied across for the board, a sheaf leant on each
    for (const k of [-1, 1]) stand(ctx, M.mast(200), d.x + k * 42, y);
    at(ctx, M.mast(116), d.x - 58, y - 194, Math.PI / 2);
    at(ctx, F.board(words, size), bx, y - 182, swing);
    for (const k of [-1, 1]) stand(ctx, F.sheaf(k < 0 ? 112 : 104), d.x + k * 42, y, k * (-0.05 + 0.07 * near) + Math.sin(time * 0.9 + k) * (0.012 + 0.04 * s.wake));
  } else {
    for (const k of [-1, 1]) at(ctx, F.cartWheel(), d.x + k * 46, y - 28, k * (time * 0.05 + near * 0.5));
    stand(ctx, F.cart(), d.x, y);
    at(ctx, F.board(words, size), bx, y - 152, swing);
  }
  if (night > 0.05) glow(ctx, bx, y - 130, 70, '#ffe0a0', 0.35 * night, 30);
}

// ---------- in the air, in front of you ----------
export function drawCloverLife(ctx, map, cam, width, height, time) {
  if (!isFarm(map)) return;
  const L = layoutOf(map);
  const s = liveOf(map);
  const night = map.night ?? 0;
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  if (L.ZIP) zip(ctx, L);
  // three bees out of the skeps and home again, each on its own loop
  for (const q of L.SKEPS) for (let k = 0; k < 2; k++) {
    const pos = (u) => {
      const a = u * TAU;
      const r = Math.sin(a / 2);
      return [q.x - 18 + k * 38 + Math.sin(a) * (54 + 24 * k) * r, q.foot - 16 - r * (30 + 16 * k) + Math.sin(time * 5 + k) * 2 * r, r];
    };
    const u = (time * 0.1 + k / 2) % 1;
    const [x, y, r] = pos(u);
    if (r > 0.12) bee(ctx, x, y, pos(u + 0.01)[0] >= x ? 1 : -1, time + k, Math.min(1, (r - 0.12) * 8));
  }
  // chaff off your feet
  for (const k of s.chaff) {
    const u = time - k.t;
    const y = Math.min(k.f, k.y + k.vy * u + 130 * u * u);
    ctx.globalAlpha = clamp((1.6 - u) * 2.4, 0, 1);
    at(ctx, H.strawBit(k.c), k.x + k.vx * Math.min(u, 0.9), y, k.r + Math.min(u, 1) * 5, 0.75);
  }
  ctx.globalAlpha = 1;
  // the light: hay dust hanging over the field, lantern dust in the cellar
  for (let n = Math.floor((cam.x - 30) / 46); n * 46 < cam.x + width + 30; n++) {
    const x = n * 46 + 46 * hash(n * 1.3) + Math.sin(time * 0.4 + n) * 6;
    const span = map.height;
    const y = span - ((time * (3 + 3 * hash(n)) + hash(n + 9) * span) % span);
    if (y < cam.y - 5 || y > cam.y + height + 5) continue;
    const under = L.CELLAR && y > L.CELLAR.top && y < L.CELLAR.floor && x > L.CELLAR.x0 && x < L.CELLAR.x1;
    if (!under && y > L.groundY(clamp(x, 0, map.width)) - 4) continue;
    const a = 0.5 + 0.4 * Math.sin(time * 1.2 + n * 2);
    glow(ctx, x, y, 3.4 + 2 * hash(n + 2), under ? '#ffd890' : '#fffbd8', a * (under ? 0.8 : 1 - 0.6 * night));
  }
  ctx.restore();
}
// the rope over the washing, and the peg you ride it on
function zip(ctx, L) {
  const z = L.ZIP;
  const ride = z.rideD != null;
  const u = ride ? clamp(z.rideD / Math.hypot(z.x2 - z.x1, z.y2 - z.y1), 0, 1) : 0.012;
  const [hx, hy] = [lerp(z.x1, z.x2, u), lerp(z.y1, z.y2, u)];
  stand(ctx, M.mast(z.hang + 4), z.x1 + 8, z.y1 + z.hang);
  stand(ctx, M.mast(z.hang + 4), z.x2 - 8, z.y2 + z.hang);
  cord(ctx, [[z.x1 + 8, z.y1 - 1], ride ? [hx, hy + 8] : [(z.x1 + z.x2) / 2, (z.y1 + z.y2) / 2 + 12], [z.x2 - 8, z.y2 + 1]], 2.2);
  ctx.save();
  ctx.translate(hx, hy + (ride ? 2 : 1));
  ctx.rotate(ride ? 0.1 : 0);
  ctx.scale(2, 2.1);
  both(ctx, F.onePeg());
  ctx.restore();
}
function bee(ctx, x, y, dir, t, a) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  ctx.globalAlpha = a;
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  for (const r of [-0.5, 0.35]) {
    ctx.beginPath();
    ctx.ellipse(-1, -4, 2, 4 * (0.65 + 0.35 * Math.abs(Math.sin(t * 34))), r, 0, TAU);
    ctx.fill();
  }
  ctx.fillStyle = '#ffd040';
  ctx.strokeStyle = '#b07848';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.ellipse(0, 0, 4.6, 3.4, 0.1, 0, TAU);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#8c5848';
  ctx.fillRect(-1.8, -3, 1.3, 6);
  ctx.fillRect(0.8, -3, 1.2, 6);
  ctx.beginPath();
  ctx.arc(3.2, -0.6, 0.7, 0, TAU);
  ctx.fill();
  ctx.restore();
}

// Nothing of the farm's is ever drawn over you: only the air and the ropes are in front.
export function drawCloverFront() {}
