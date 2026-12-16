// Moonlit Ridge (remade from scratch 2026-12-16; docs/remakes/moonlit-ridge.md; data/maps/ridge.js, `painted:
// 'moonlitridge'`). The Wolves' Night Market: a star fell on Howling Rock and it's still warm, so the pack hung their stew
// over it and a street of stalls grew up the hill to it.
//   drawRidgeBack      the far view (back.js)
//   drawRidgeGround    the rock and the street (land.js)
//   drawRidgeStreet    everything that stands on it, and the story's state
//   drawRidgeLife      steam, sparks and lamplight, still behind the walkers
//   drawRidgeFront     the near rope of the bridge
// Jump on the lid of the big pot and the dinner bell runs up the street, lamp by lamp, to the star (dinner()).
// Everything still is painted once; every position is the map's (layout.js).
import { paintAhead, drawPiece } from '../bossart/kit.js';
import { remember, live, toward, near, thrown, line, dot, settle } from '../livekit.js';
import { phase } from '../phase.js';
import { layoutOf, lightsOf, stringAt, bulbs, lineY, DINNER } from './layout.js';
import { C, at, fillAt, hash, rgba, drawTile, tuftPiece } from './paint.js';
import { landTiles } from './land.js';
import * as S from './stalls.js';
import * as K from './camp.js';
import { drawFar, puffPiece, moonAt } from './back.js';

let L = null;
let LAND = [null, null];
let LIGHTS = [[], []];
let LAMPS = []; // every lantern on a line, in the order the dinner bell reaches them
let VIEWH = 360;
const isHere = (map) => map?.look?.painted === 'moonlitridge';
function use(map) {
  const l = layoutOf(map);
  if (l === L) return;
  L = l;
  LAND = [null, null];
  LIGHTS = [lightsOf(L, false), lightsOf(L, true)];
  // up the street: along each terrace toward its stair
  const floors = L.TERRACES.map((t) => t.y);
  LAMPS = L.STRINGS.flatMap((s, i) => bulbs(s).map(([x, y], k) => ({ x, y, s: i, k, floor: floors.indexOf(s.y) })));
  LAMPS.sort((a, b) => a.floor - b.floor || (a.floor % 2 ? b.x - a.x : a.x - b.x));
  const over = [...L.STALLS.map((s) => [s.x, s.y, s.w / 2 + 6]), ...L.TENTS.map((t) => [t.x, t.y, 30])]; // (what hides a lamp's light)
  LAMPS.forEach((q, i) => { q.i = i; q.hid = over.some(([x, y, w]) => y === L.STRINGS[q.s].y && Math.abs(q.x - x) < w); q.at = DINNER.lid + i * DINNER.step * 0.5; });
}
const land = (home) => (LAND[home ? 1 : 0] ??= landTiles(L, Boolean(home)));

// ---------- what the map remembers ----------
export const ridgeState = (map) => live(map).v;
const homeOf = (map) => (ridgeState(map).home ? 1 : 0);
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const mod = (a, b) => ((a % b) + b) % b;
const seen = (cam, x, y, w, up, dn = 10) => x + w > cam.x - 20 && x - w < cam.x + (cam.vw ?? 640) + 20 && y + dn > cam.y && y - up < cam.y + VIEWH;

// One breath of wind goes over the ridge every eleven seconds, west to east and bottom to top: whatever hangs is pushed
// over, swings back past its middle, settles, and is still till the next.
const air = (time, x, y) => settle(mod(time, 11) - (x / L.WIDTH) * 3 - ((L.H - y) / L.H) * 1.3, { freq: 3.4, damp: 0.8 });
// ...and whatever you run past, on your own floor, gets a shove the way you were going
function shove(map, key, x, y, time, reach = 40) {
  const v = live(map, time).v;
  const q = (v[`b:${key}`] ??= { on: false, t: -9, d: 1 });
  const on = near(map, x, y, reach, 60);
  if (on && !q.on) {
    q.t = time;
    q.d = map.live.you.x < x ? -1 : 1;
  }
  q.on = on;
  const u = time - q.t;
  return u > 5 || u < 0 ? 0 : q.d * Math.sin(u * 4.8) * Math.exp(-u * 0.9);
}
// since when you have been (or not been) beside something: 0..1, eased
const beside = (map, key, x, y, time, rx = 64, speed = 2.6) => toward(map, `n:${key}`, near(map, x, y, rx, 60) ? 1 : 0, time, speed);
// seconds since the dinner bell got to lamp i / to the top
const dinner = (map, wait) => { const t = thrown(map, 'lid') - wait; return t < 0 || t > 60 ? 99 : t; };
const atTop = (map) => dinner(map, DINNER.lid + LAMPS.length * DINNER.step * 0.5);
const flare = (u) => (u > DINNER.flare * 2 ? 0 : Math.min(1, u * 8) * Math.exp(-u * 1.6));
const ringing = (u) => (u > 5 ? 0 : Math.sin(u * 9) * Math.exp(-u * 0.9));

// ---------- small drawing ----------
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
const rope = (ctx, pts, w = 2) => {
  line(ctx, pts, '#5d5480', w);
  line(ctx, pts.map(([x, y]) => [x, y - w * 0.22]), '#b59bb0', w * 0.5);
};
function steam(ctx, x, y, time, { n = 3, rise = 40, speed = 0.36, r1 = 8, a = 0.5, sway = 4, seed = 0, lean = 0 } = {}) {
  for (let k = 0; k < n; k++) {
    const u = mod(time * speed + k / n + seed, 1);
    const s = (0.25 + u * 0.85) * r1 * 0.042;
    ctx.save();
    ctx.globalAlpha *= Math.min(1, u * 5) * (1 - u) * a * 1.5;
    ctx.translate(x + Math.sin(u * 4.4 + k * 2 + seed * 9) * sway * (0.3 + u) + lean * u, y - u * rise);
    ctx.rotate(mod(k * 2.1 + seed * 5 + u * 1.1, 6.283));
    ctx.scale(s * (k % 2 ? -1 : 1), s * 1.5);
    drawPiece(ctx, puffPiece(k % 3), 'fill');
    ctx.restore();
  }
}
const halo = (ctx, x, y, r, a, c) => a > 0.02 && faded(ctx, Math.min(1, a), () => fillAt(ctx, S.haloPiece(c), x, y, 0, r / 40));
// sparks that drift up off something hot, each out before the next is thick
function sparks(ctx, x, y, time, { n = 5, w = 30, rise = 70, seed = 0, a = 1 } = {}) {
  for (let k = 0; k < n; k++) {
    const u = mod(time * (0.17 + 0.05 * hash(k, seed)) + hash(k, seed + 1), 1);
    const X = x + (hash(k, seed + 2) - 0.5) * w + Math.sin(u * 7 + k * 2) * 5;
    dot(ctx, X, y - u * rise, 1.5 * (1 - u * 0.5), 1.5 * (1 - u * 0.5), `rgba(255,${200 + Math.round(30 * (1 - u))},130,${(a * Math.min(1, u * 8) * (1 - u)).toFixed(2)})`);
  }
}
function pennant(ctx, x, y, time, c, key) {
  const w = air(time, x, y);
  const p = phase(L, `pen:${key}`, time, 1.5 + 3 * Math.abs(w));
  const q = Array.from({ length: 5 }, (_, i) => { const u = i / 4; return [x + u * 15, y + u * 3 + Math.sin(u * 4 - p * 2) * (1 + 2.4 * Math.abs(w)) * u]; });
  ctx.fillStyle = c;
  ctx.strokeStyle = rgba(C.plum[2], 0.8);
  ctx.lineWidth = 1.1;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  q.forEach(([a, b], i) => (i ? ctx.lineTo(a, b - 3.6 * (1 - i / 4)) : ctx.moveTo(a, b - 3.6)));
  for (let i = 4; i >= 0; i--) ctx.lineTo(q[i][0], q[i][1] + 3.6 * (1 - i / 4));
  ctx.closePath();
  ctx.stroke();
  ctx.fill();
}

// ---------- behind ----------
export function drawRidgeBack(ctx, t, cam, width, height, time, layerY, air_, map) {
  if (!isHere(map)) return;
  use(map);
  VIEWH = height;
  drawFar(ctx, t, cam, width, height, time, map, L, { event: atTop(map), home: homeOf(map) });
}
export function drawRidgeGround(ctx, map, cam, width, time) {
  if (!isHere(map)) return;
  use(map);
  live(map, time);
  paintAhead(ctx, map, cam, still);
  inMap(ctx, cam, () => {
    for (const t of land(homeOf(map))) if (t.x1 > cam.x && t.x < cam.x + width && t.y1 > cam.y && t.y < cam.y + VIEWH) drawTile(ctx, t);
  });
}
// everything once, for painting it ahead
function still(ctx, cam, width, height) {
  const keep = VIEWH;
  VIEWH = height;
  const c = { ...cam, vw: width };
  const m = { springs: [], live: { t: 0, you: null, wind: false, v: {} } };
  inMap(ctx, c, () => {
    for (const t of land(0)) drawTile(ctx, t);
    street(ctx, m, c, 0);
    lights(ctx, m, c, 0);
  });
  VIEWH = keep;
}

// ---------- the street ----------
export function drawRidgeStreet(ctx, map, cam, width, time, hero = {}) {
  if (!isHere(map)) return false;
  use(map);
  const s = remember(map, time, hero, L.GY);
  // (the first time you come, it is simply so; there is nothing to see happen up here: it happens in Lumen's scene)
  s.v.home = Boolean(hero?.starHome);
  GOLD = s.v.home ? 0 : 1;
  map.skyLights = (map.night ?? 0) > 0.02 ? bright(map, cam, width) : null;
  inMap(ctx, cam, () => street(ctx, map, { x: cam.x, y: cam.y, vw: width }, time));
  return true;
}
function street(ctx, map, cam, time) {
  for (const p of L.PINES) pine(ctx, map, cam, p, time);
  for (const d of L.DOORS) if (seen(cam, d.x, d.y, 74, 152)) at(ctx, d.kind === 'road' ? K.roadDoor() : K.stepsDoor(), d.x, d.y);
  grass(ctx, map, cam, time);
  if (seen(cam, L.CRUMBS.x, L.CRUMBS.y, 58, 96)) crumbs(ctx, map, time);
  stewline(ctx, map, cam, time); // (it comes down behind the gate)
  if (seen(cam, L.ARCH.x, L.ARCH.y, 94, 154)) arch(ctx, map, time);
  L.STRINGS.forEach((s, i) => strings(ctx, map, cam, s, i, time));
  if (seen(cam, L.DEN.x, L.DEN.y, 110, 150)) bigPot(ctx, map, time);
  L.TENTS.forEach((t, i) => seen(cam, t.x, t.y, 82, 100) && tent(ctx, map, t, `t${i}`, time));
  if (seen(cam, L.SULK.x, L.SULK.y, 84, 102)) sulk(ctx, map, time);
  bridge(ctx, map, cam, time);
  L.STALLS.forEach((s, i) => seen(cam, s.x, s.y, s.w / 2 + 14, 116) && stall(ctx, map, s, i, time));
  if (seen(cam, L.RUG.x, L.RUG.y, L.RUG.w / 2 + 8, 20)) at(ctx, S.rugPiece(L.RUG.w), L.RUG.x, L.RUG.y);
  if (seen(cam, L.STAR.x, L.STAR.y, 116, 160)) star(ctx, map, time);
  L.SIGNS.forEach((s, i) => seen(cam, s.x, s.y, 50, 80) && sign(ctx, map, s, i, time));
}

// the meadow's grass: every tuft leans with the wind, and parts for whoever runs through it
function grass(ctx, map, cam, time) {
  if (L.GY < cam.y - 10 || L.GY > cam.y + VIEWH + 20) return;
  const you = map.live?.you;
  // (cut off at the turf's own line, so no tuft shows its foot)
  ctx.save();
  ctx.beginPath();
  ctx.rect(cam.x - 30, L.GY - 60, cam.vw + 60, 60.8);
  ctx.clip();
  for (let i = Math.floor((cam.x - 20) / 34); i * 34 < cam.x + cam.vw + 20; i++) {
    if (hash(i, 61) < 0.22) continue;
    const x = i * 34 + hash(i, 62) * 22;
    if (x < 4 || x > L.WIDTH - 4 || L.DOORS.some((d) => Math.abs(d.x - x) < 46) || Math.abs(x - L.DEN.x) < 92 || Math.abs(x - L.CRUMBS.x) < 64) continue;
    const d = you && Math.abs(you.y - L.GY) < 30 ? x - you.x : 99;
    const part = Math.abs(d) < 26 ? Math.sign(d || 1) * (1 - Math.abs(d) / 26) * 0.7 : 0;
    const lean = 0.1 + 0.16 * Math.sin(time * 1.5 - x * 0.021) + 0.07 * Math.sin(time * 2.7 + i) + air(time, x, L.GY) * 0.5 + part;
    const z = 0.8 + 0.45 * hash(i, 63);
    ctx.save();
    ctx.translate(x, L.GY);
    ctx.transform(z, 0, -lean * -z, z * (1 - Math.abs(lean) * 0.12), 0, 0);
    at(ctx, tuftPiece(i & 3), 0, 0);
    ctx.restore();
  }
  ctx.restore();
}
// low mist lying along the meadow, always on the move
function drift(ctx, cam, time) {
  if (L.GY > cam.y && L.GY < cam.y + VIEWH + 40) for (let k = -1; k < 12; k++) {
    const x = mod(k * 330 + hash(k + 2, 71) * 160 + time * 9, L.WIDTH + 400) - 200;
    if (x < cam.x - 190 || x > cam.x + cam.vw + 190) continue;
    ctx.save();
    ctx.globalAlpha *= 0.26 + 0.1 * Math.sin(time * 0.5 + k * 2);
    ctx.translate(x, L.GY - 9 - 5 * hash(k + 2, 72) + 2 * Math.sin(time * 0.4 + k));
    ctx.scale((k & 1 ? -1 : 1) * 2.5, 0.5);
    drawPiece(ctx, puffPiece(mod(k, 3)), 'fill');
    ctx.restore();
  }
  starfall(ctx, cam, time, 0);
}
// The star sheds. Its dust comes down over the whole street like snow, gold where it leaves the star and paler the
// farther it falls; once the star has gone home it is only snow. Two depths behind the walkers, a few big soft flakes before.
const FALL = [[74, 62, 17, 1.25, 0.62, 0], [96, 84, 27, 1.9, 0.9, 40], [230, 190, 46, 4.2, 0.3, 90]];
let GOLD = 1;
function starfall(ctx, cam, time, front) {
  for (const n of front ? [2] : [0, 1]) {
    const [w, h, v, r, al, seed] = FALL[n];
    const off = time * v;
    for (let j = Math.floor((cam.y - off - 10) / h); j * h + off < cam.y + VIEWH + 10; j++) for (let i = Math.floor((cam.x - 30) / w); i * w < cam.x + cam.vw + 30; i++) {
      const q = hash(i + seed, j);
      const x = (i + 0.1 + 0.8 * q) * w + 13 * Math.sin(time * (0.7 + 0.5 * hash(i + seed, j)) + q * 20) + 8 * air(time, i * w, cam.y + 180);
      const y = (j + 0.9 * hash(j + seed, i)) * h + off;
      const low = Math.min(1, (L.GY - 2 - y) / 24);
      if (low <= 0.02 || y < cam.y - 6) continue;
      const g = GOLD * clamp(1.2 - Math.hypot(x - L.STAR.x, (y - L.STAR.y) * 1.3) / 960);
      const a = al * low * (0.72 + 0.28 * Math.sin(time * 2.1 + q * 30));
      ctx.fillStyle = `rgba(${Math.round(226 + 29 * g)},${Math.round(232 - 12 * g)},${Math.round(255 - 125 * g)},${a.toFixed(2)})`;
      ctx.beginPath();
      if (n === 2) { ctx.arc(x, y, r, 0, 6.283); ctx.globalAlpha = 0.5; ctx.fill(); ctx.globalAlpha = 1; ctx.beginPath(); ctx.arc(x, y, r * 0.6, 0, 6.283); } else ctx.arc(x, y, r * (0.8 + 0.4 * q), 0, 6.283);
      ctx.fill();
    }
  }
}
// The crumbs in the crate aren't quite asleep: they rattle the lid now and then, and lift it when you come to look.
function crumbs(ctx, map, time) {
  const { x, y, say } = L.CRUMBS;
  const b = beside(map, 'crumbs', x, y, time, 70, 3);
  const t = mod(time, 5.5);
  const peep = t < 1.1 ? Math.abs(Math.sin(t * 13)) * (1.1 - t) * 0.07 : 0;
  const up = b * (0.62 + 0.05 * Math.sin(time * 3)) + peep;
  if (up > 0.01) at(ctx, S.cratePiece('in'), x, y + 8 * (1 - b));
  at(ctx, S.cratePiece('box'), x, y);
  at(ctx, S.clothSign(say.replace(' ', '|'), { w: 44, h: 22, size: 8 }), x - 4, y - 28);
  at(ctx, S.crateLid(), x - 34, y - 34.4, -up);
  if (b > 0.05) for (let k = 0; k < 6; k++) {
    const u = mod(time * 0.42 + k / 6, 1);
    ctx.save();
    ctx.globalAlpha *= b * Math.min(1, u * 6) * (1 - u);
    ctx.translate(x - 22 + hash(k, 81) * 36 + 5 * Math.sin(u * 6 + k), y - 34 - u * 52);
    ctx.rotate(u * 2 + k);
    ctx.fillStyle = '#ffe089';
    ctx.fill(S.starPath(0, 0, 4.4 * (1 - u * 0.5)));
    ctx.restore();
  }
}
function pine(ctx, map, cam, p, time) {
  const s = p.s;
  if (!seen(cam, p.x, p.y, 56 * s, 160 * s)) return;
  const b = air(time, p.x, p.y) * 0.016 + 0.004 * Math.sin(time * 0.7 + p.x) + 0.01 * shove(map, `pine${p.x}`, p.x, p.y, time, 30);
  const v = Math.round(p.x / 10) % 2;
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.scale(s, s);
  at(ctx, K.pineTrunk(), 0, 0);
  K.TIERS.forEach(([, y], k) => {
    const h = -y / 120;
    at(ctx, K.pineTier(k, v), b * 120 * h * h * 1.4, y, b * h * 2);
  });
  ctx.restore();
  // a little snow slides off when it's moved
  const u = mod(time - p.x * 0.013, 11) - (p.x / L.WIDTH) * 3 - 1.4;
  if (u > 0 && u < 1.5) for (let k = 0; k < 5; k++) dot(ctx, p.x + (-26 + k * 11 + u * 6) * s, p.y - (58 - 9 * k % 14) * s + u * u * 22, 1.7, 1.5, `rgba(240,244,255,${(0.8 * (1 - u / 1.5)).toFixed(2)})`);
}

function arch(ctx, map, time) {
  const { x, y, say } = L.ARCH;
  at(ctx, S.archPiece(say), x, y);
  [-54, 54].forEach((dx, i) => {
    const r = (air(time, x + dx, y - 100) * 0.16 + shove(map, `arch${i}`, x + dx, y, time) * 0.24) * -1;
    at(ctx, S.lanternPiece(i, ['coral', 'gold'][i]), x + dx, y - 101, r, 1.1, 1.1);
  });
}

// how a lantern on a line is: its swing, and how brightly it burns (1 is plain; the bell takes it past that)
function lampNow(map, q, time) {
  const u = dinner(map, q.at);
  const swing = air(time, q.x, q.y) * 0.2 + 0.06 * Math.sin(time * 1.25 + q.x * 0.012) + ringing(u) * 0.34;
  const f = flare(u);
  return { r: -swing, f, glow: 0.8 + 0.12 * Math.sin(time * 2.3 + q.i * 1.7) + 0.07 * Math.sin(time * 5.1 + q.i) + f * 0.9 };
}
const HUES = ['gold', 'coral', 'cream', 'gold', 'teal'];
function strings(ctx, map, cam, s, i, time) {
  const mid = (s.x + s.x2) / 2;
  if (!seen(cam, mid, s.y, (s.x2 - s.x) / 2 + 24, 116)) return;
  const mine = LAMPS.filter((q) => q.s === i);
  const first = Math.min(...mine.map((q) => q.at));
  at(ctx, S.postPiece(true), s.x, s.y);
  at(ctx, S.postPiece(false), s.x2, s.y);
  at(ctx, S.bellPiece(), s.x + 13, s.y - 84, ringing(dinner(map, first - 0.1)) * 0.7 - air(time, s.x, s.y) * 0.14);
  const pts = Array.from({ length: 17 }, (_, k) => stringAt(s, k / 16));
  rope(ctx, pts, 1.8);
  for (const q of mine) {
    const n = lampNow(map, q, time);
    const z = 1 + 0.16 * n.f;
    at(ctx, S.lanternPiece((q.k + i) % 3, HUES[(q.k * 2 + i) % 5]), q.x, q.y - 1, n.r, z, z);
  }
}

// ---------- stalls ----------
function stall(ctx, map, s, i, time) {
  const key = `s${i}`;
  const b = beside(map, key, s.x, s.y, time, s.w / 2 + 18);
  const sw = air(time, s.x, s.y) * 0.5 + shove(map, key, s.x, s.y, time, s.w / 2 + 6) * 0.8 + ringing(dinner(map, DINNER.lid + (L.GY - s.y) / 120)) * 0.5;
  at(ctx, S.stallPiece(s, 'back'), s.x, s.y);
  ctx.save();
  ctx.translate(s.x, s.y);
  WARES[s.sells](ctx, map, s, key, b, sw, time);
  ctx.restore();
  at(ctx, S.stallPiece(s, 'front'), s.x, s.y);
  // the hem swings from its own top edge
  ctx.save();
  ctx.translate(s.x, s.y - 62);
  ctx.transform(1, 0, -sw * 0.34, 1, 0, 0);
  ctx.translate(0, 62);
  at(ctx, S.stallPiece(s, 'hem'), 0, 0);
  ctx.restore();
  const sx = s.x - s.w * 0.3;
  if (s.top === 'peak') at(ctx, S.signPiece(s.sells), s.x - s.w / 2 + 5, s.y - 112, sw * 0.05);
  else at(ctx, S.signPiece(s.sells), sx, s.y - 113, sw * 0.05);
  if (s.top === 'peak') pennant(ctx, s.x, s.y - 112, time, S.PENNANT[s.hue], key);
}
// a hop, `u` seconds in: up, down, and a small one after
const hop = (u) => (u <= 0 || u > 0.7 ? 0 : u < 0.42 ? Math.sin((u / 0.42) * Math.PI) : 0.28 * Math.sin(((u - 0.42) / 0.28) * Math.PI));
const WARES = {
  // the lid rattles when it comes to the boil; beside you it lifts for a look and the ladle goes round
  stew(ctx, map, s, key, b, sw, time) {
    const boil = mod(time + s.x * 0.01, 6);
    const rattle = boil < 1.2 ? Math.abs(Math.sin(boil * 18)) * (1.2 - boil) * 1.6 : 0;
    const x = -s.w * 0.08;
    const go = phase(map, `ladle${key}`, time, 0.2 + 2.6 * b);
    at(ctx, S.ware.pot(), x, -26);
    ctx.save();
    ctx.translate(x + 9 + 6 * Math.cos(go), -45 + 1.4 * Math.sin(go));
    ctx.rotate(0.22 + 0.16 * Math.cos(go));
    at(ctx, S.ware.ladle(), 0, 0);
    ctx.restore();
    at(ctx, S.ware.potlid(), x - 2 - 6 * b, -50 - rattle - 9 * b, -0.04 * rattle - 0.26 * b);
    at(ctx, S.ware.bowls(), s.w * 0.31, -26);
    steam(ctx, x - 4, -48, time, { n: 3, rise: 46, r1: 8 + 3 * b, a: 0.34 + 0.3 * b, seed: i01(s) });
  },
  // the lids hop up one after another when somebody comes to look
  buns(ctx, map, s, key, b, sw, time) {
    const v = live(map, time).v;
    const q = (v[`hop${key}`] ??= { on: false, t: -9 });
    const on = b > 0.35;
    if (on && !q.on) q.t = time;
    q.on = on;
    const idle = mod(time + s.x * 0.013, 7.5);
    [-s.w * 0.22, s.w * 0.13].forEach((x, k) => {
      const h = hop(time - q.t - k * 0.22);
      const up = h * 12 + (idle < 0.6 && k === Math.floor(mod(time / 7.5, 2)) ? Math.abs(Math.sin(idle * 16)) * 1.5 : 0);
      at(ctx, S.ware.basket(), x, -26);
      at(ctx, S.ware.basketlid(), x + h * 2, -35 - up, h * 0.22 * (k ? 1 : -1));
      steam(ctx, x, -38 - up * 0.6, time, { n: 2, rise: 30, r1: 6 + 5 * h, a: 0.26 + 0.6 * h, seed: k * 0.37 + i01(s) });
    });
  },
  // each lantern lights as you go by it, and burns down again after
  lanterns(ctx, map, s, key, b, sw, time) {
    const n = 4;
    for (let k = 0; k < n; k++) {
      const x = (-0.36 + (k / (n - 1)) * 0.72) * s.w;
      const on = toward(map, `lamp${key}${k}`, near(map, s.x + x, s.y, 26, 60) ? 1 : 0.0, time, near(map, s.x + x, s.y, 26, 60) ? 5 : 0.4);
      const u = k === Math.floor(mod(time / 3, n)) ? Math.sin(mod(time / 3, 1) * Math.PI) * 0.6 : 0;
      const lit = clamp(Math.max(on, u));
      const r = -sw * 0.3;
      at(ctx, S.lanternPiece(k % 3, ['gold', 'coral', 'teal', 'cream'][k], false), x, -60, r, 0.9, 0.9);
      faded(ctx, lit, () => at(ctx, S.lanternPiece(k % 3, ['gold', 'coral', 'teal', 'cream'][k], true), x, -60, r, 0.9, 0.9));
    }
  },
  // two blankets on the rail, lifting as you run past
  blankets(ctx, map, s, key, b, sw, time) {
    [-s.w * 0.25, s.w * 0.25].forEach((x, k) => {
      const w = sw * 0.5 + 0.04 * Math.sin(time * 0.9 + k * 2 + s.x);
      ctx.save();
      ctx.translate(x, -59);
      ctx.transform(1, 0, -w, 1 - Math.abs(w) * 0.16, 0, 0);
      at(ctx, S.ware.hanging(k), 0, 0);
      ctx.restore();
    });
  },
  // bows on a rail: brush past and their strings hum, one after another
  bows(ctx, map, s, key, b, sw, time) {
    const q = live(map, time).v[`b:${key}`] ?? { t: -9 };
    const idle = mod(time + s.x * 0.01, 8);
    for (let k = 0; k < 3; k++) {
      const x = (-0.2 + k * 0.2) * s.w - 4;
      const y = -43;
      const u = time - q.t - k * 0.16;
      const hum = (u > 0 && u < 2 ? Math.exp(-u * 2.2) : 0) + (idle > k * 0.5 && idle < k * 0.5 + 1 ? 0.5 * Math.exp(-(idle - k * 0.5) * 4) : 0);
      const r = -sw * 0.08;
      line(ctx, [[x + 5, -62], [x + 5, y - 10]], '#8a6a62', 1.2);
      at(ctx, S.ware.bow(k), x, y, r);
      line(ctx, [[x - 1, y - 15.4], [x - 1 + Math.sin(u * 70) * 3 * hum, y], [x - 1, y + 15.4]], hum > 0.08 ? '#fff6dc' : '#e8d2c0', 1);
    }
  },
  // moons and stars on threads, turning
  charms(ctx, map, s, key, b, sw, time) {
    const n = 5;
    const p = phase(map, `spin${key}`, time, 0.5 + 3.4 * b);
    for (let k = 0; k < n; k++) {
      const x = (-0.34 + (k / (n - 1)) * 0.68) * s.w;
      const l = 6 + (k % 2) * 7;
      const X = x + sw * l * 0.3;
      line(ctx, [[x, -62], [X, -56 + l]], '#c8b4cc', 0.9);
      const turn = Math.cos(p + k * 1.3);
      at(ctx, k % 2 ? S.ware.star() : S.ware.moon(), X, -57 + l, -sw * 0.14, Math.sign(turn) * Math.max(0.16, Math.abs(turn)), 1);
      if (turn > 0.985) dot(ctx, X - 2, -50 + l, 2, 2, 'rgba(255,255,255,0.9)');
    }
  },
};
const i01 = (s) => hash(s.x, s.y);

// ---------- tents ----------
// `open` 0..1: both door cloths folded back toward their own edge (a straight slant, so a flat skew does it)
function doorway(ctx, hue, x, y, open, sw) {
  const [w, h] = S.DOORWAY;
  for (const s of [-1, 1]) {
    ctx.save();
    ctx.translate(x, y - h);
    const k = clamp(open + s * sw * 0.16, 0.02, 0.9);
    ctx.transform(1 - k, 0, (s * k * w) / h, 1, 0, 0);
    at(ctx, S.flapPiece(hue, s), 0, 0);
    ctx.restore();
  }
}
function tent(ctx, map, t, key, time) {
  const sw = air(time, t.x, t.y) * 0.6 + shove(map, key, t.x, t.y, time, 50);
  at(ctx, S.tentPiece(t.hue), t.x, t.y);
  // the lamp inside burns low and up again
  halo(ctx, t.x, t.y - 20, 30, 0.35 + 0.12 * Math.sin(time * 1.9 + t.x) + 0.06 * Math.sin(time * 4.7));
  doorway(ctx, t.hue, t.x, t.y, 0.58 + 0.2 * beside(map, key, t.x, t.y, time, 60), sw);
  pennant(ctx, t.x, t.y - 92, time, S.PENNANT[t.hue], key);
}
// The one who wants nothing to do with it: the door pulls shut as you come, and a while after you've gone opens a crack.
function sulk(ctx, map, time) {
  const { x, y, say } = L.SULK;
  const shut = toward(map, 'sulk', near(map, x, y, 130, 70) ? 1 : 0, time, near(map, x, y, 130, 70) ? 4.5 : 0.5);
  const sw = air(time, x, y) * 0.5;
  at(ctx, S.tentPiece('plum', true), x, y);
  halo(ctx, x, y - 20, 26, (0.3 + 0.1 * Math.sin(time * 1.6)) * (1 - 0.8 * shut));
  const huff = shut > 0.95 ? 0.05 * Math.max(0, Math.sin(time * 2.2)) : 0;
  doorway(ctx, 'plum', x, y, 0.46 * (1 - shut) + huff, shut > 0.9 ? 0 : sw);
  at(ctx, S.clothSign(say, { w: 46, h: 15, size: 8 }), x, y - 64, -0.05 + sw * 0.1 + shut * 0.04 * Math.sin(time * 9) * Math.exp(-mod(time, 3)));
}

// ---------- the den ----------
function bigPot(ctx, map, time) {
  const { x, y } = L.DEN;
  const P = L.LID;
  const h = y - P.y;
  const u = thrown(map, 'lid');
  at(ctx, K.bigPot(h - 6, P.w - 8), x, y);
  // it boils and rattles; jumped on, it dips, flies up, and clatters down again
  const boil = mod(time, 4.6);
  let up = boil < 1.5 ? Math.abs(Math.sin(boil * 15)) * (1.5 - boil) * 1.6 : 0;
  let r = boil < 1.5 ? Math.sin(boil * 15) * 0.03 : 0;
  if (u < 2.2) {
    up = u < 0.9 ? 62 * Math.sin((u / 0.9) * Math.PI) : u < 1.3 ? 9 * Math.sin(((u - 0.9) / 0.4) * Math.PI) : 2.4 * Math.abs(Math.sin((u - 1.3) * 16)) * (2.2 - u);
    r = u < 0.9 ? 0.5 * Math.sin((u / 0.9) * 6.283) : 0.05 * Math.sin(u * 20) * (2.2 - u);
  }
  at(ctx, K.bigLid(P.w + 4), x, P.y - up, r);
}

// ---------- the star ----------
function star(ctx, map, time) {
  const { x, y } = L.STAR;
  const home = homeOf(map);
  at(ctx, K.ringPiece(false, home), x, y);
  if (home) {
    at(ctx, K.logsPiece(), x, y - 5);
    for (const [k, dx, s, f] of [[0, -17, 0.74, 2.1], [1, 18, 0.8, 2.7], [0, 1, 1.18, 1.7]]) {
      const g = Math.sin(time * f * 2 + dx);
      const z = s * (1 + 0.1 * g + 0.05 * Math.sin(time * 9 + dx));
      ctx.save();
      ctx.translate(x + dx, y - 12);
      ctx.transform(1, 0, 0.12 * Math.sin(time * f + dx) - air(time, x, y) * 0.2, 1, 0, 0);
      at(ctx, K.flamePiece(k), 0, 0, 0, s, z);
      ctx.restore();
    }
  } else {
    // it breathes like an ember; at the dinner bell it burns up bright, and gives a little jump in its seat
    const u = atTop(map);
    const f = flare(u);
    const z = 1 + 0.012 * Math.sin(time * 1.3) + 0.06 * f;
    at(ctx, K.starPiece(), x, y - 8 - 10 * hop(u * 0.9), 0.03 * ringing(u), z, z);
  }
  at(ctx, K.ringPiece(true, home), x, y);
  // the sticks: white till somebody stands there long enough
  [[-84, 1], [84, -1]].forEach(([dx, s], i) => {
    const t = toward(map, `toast${i}`, near(map, x + dx, y, 70, 50) ? 1 : 0, time, near(map, x + dx, y, 70, 50) ? 0.45 : 0.2);
    at(ctx, K.stickPiece(), x + dx, y, 0, s, 1);
    if (!home || t > 0.02) faded(ctx, t, () => at(ctx, K.toastPiece(), x + dx, y, 0, s, 1));
  });
  at(ctx, K.framePiece(), x, y);
  [-50, 56].forEach((dx, i) => {
    const r = -(air(time, x + dx, y - 100) * 0.1 + shove(map, `pot${i}`, x + dx, y, time) * 0.16 + ringing(atTop(map)) * 0.2);
    at(ctx, K.hangPot(), x + dx, y - 136, r, 0.92, 0.92);
  });
}

function sign(ctx, map, s, i, time) {
  const say = homeOf(map) && s.home ? s.home : s.say;
  at(ctx, S.signPost(), s.x, s.y);
  at(ctx, S.clothSign(say), s.x, s.y - 60, -(air(time, s.x, s.y) * 0.05 + shove(map, `sign${i}`, s.x, s.y, time) * 0.09));
}

// ---------- the stew line ----------
function stewline(ctx, map, cam, time) {
  const z = map.ziplines?.[0] ?? L.ZIP;
  const p = L.POST;
  if (seen(cam, p.x, p.y, 48, 126)) at(ctx, K.stewPost(p.say), p.x, p.y);
  if (seen(cam, z.x2, z.y2 + z.hang, 28, 70)) at(ctx, K.landPost(), z.x2, z.y2 + z.hang);
  const [ax, ay] = [p.x - 22, z.y1 - 4];
  const ride = z.rideD != null;
  const len = Math.hypot(z.x2 - z.x1, z.y2 - z.y1);
  // what goes down it: you, or every so often the next pot for the meadow
  const T = mod(time, 19);
  const run = T > 10 && T < 14.6 ? (T - 10) / 4.6 : null;
  const u = ride ? clamp(z.rideD / len) : run == null ? 0.004 : run * run * (3 - 2 * run);
  const [hx, hy] = [z.x1 + (z.x2 - z.x1) * u, z.y1 + (z.y2 - z.y1) * u];
  rope(ctx, [[ax, ay], [hx, hy], [z.x2, z.y2 - 2]], 2);
  if (seen(cam, hx, hy, 20, 20, 50)) {
    dot(ctx, hx, hy - 1, 4.6, 4.6, '#5a5480');
    dot(ctx, hx - 0.6, hy - 1.6, 3, 3, '#a8a2c8');
    at(ctx, K.pailPiece(), ride ? hx + 13 : hx, hy + 2, ride || run ? 0.24 + 0.08 * Math.sin(time * 7) : -air(time, hx, hy) * 0.2 - 0.03 * Math.sin(time * 1.2));
  }
}

// ---------- the bridge ----------
const RAIL = 27;
function bridgeEnds() {
  const B = L.BRIDGE;
  return { B, a: [B.x0 + 3, lineY(B.pts, B.x0)], b: [B.x1 + 2, lineY(B.pts, B.x1)] };
}
function rail(ctx, map, time, d, front) {
  const { B, a, b } = bridgeEnds();
  const you = map.live?.you;
  const pts = Array.from({ length: 21 }, (_, k) => {
    const x = a[0] + ((b[0] - a[0]) * k) / 20;
    const near_ = you && Math.abs(you.y - lineY(B.pts, x)) < 30 ? Math.max(0, 1 - Math.abs(you.x - x) / 70) : 0;
    return [x, lineY(B.pts, x) - RAIL + d + 5 * Math.sin((k / 20) * Math.PI) + near_ * 3 + air(time, x, B.y) * 1.6 * Math.sin((k / 20) * Math.PI)];
  });
  for (let k = 2; k < 20; k += 3) line(ctx, [pts[k], [pts[k][0], lineY(B.pts, pts[k][0]) + (front ? 4 : 1)]], front ? '#8f7a9c' : '#665c8c', front ? 1.5 : 1.3);
  rope(ctx, pts, front ? 2.6 : 2);
  return pts;
}
function bridge(ctx, map, cam, time) {
  const { B, a, b } = bridgeEnds();
  if (!seen(cam, (B.x0 + B.x1) / 2, B.y, B.w / 2 + 12, 60, 70)) return;
  for (const [x, y] of [a, b]) {
    line(ctx, [[x, y + 5], [x, y - 36]], '#6d4c56', 6.4);
    line(ctx, [[x - 0.6, y + 4], [x - 0.6, y - 35.4]], '#b98568', 4);
  }
  const back = rail(ctx, map, time, 0, false);
  const you = map.live?.you;
  const n = Math.round(B.w / 19);
  for (let k = 0; k < n; k++) {
    const x = B.x0 + ((k + 0.5) / n) * B.w;
    const y = lineY(B.pts, x);
    const r = Math.atan2(lineY(B.pts, x + 6) - lineY(B.pts, x - 6), 12);
    // a plank tips a little as the foot beside it takes your weight
    const d = you && Math.abs(you.y - y) < 5 ? (you.x - x) / 34 : 9;
    const tip = Math.abs(d) < 1 ? Math.sin(d * Math.PI) * 0.1 : 0;
    at(ctx, K.plankPiece(k % 3), x, y, r + tip + air(time, x, y) * 0.04 * Math.sin((k / n) * Math.PI));
  }
  [5, 14].forEach((k, i) => at(ctx, S.lanternPiece(i, ['gold', 'coral'][i]), back[k][0], back[k][1], -air(time, back[k][0], B.y) * 0.3 - shove(map, `br${i}`, back[k][0], B.y, time) * 0.3, 0.8, 0.8));
}

// ---------- light and steam, behind the walkers ----------
export function drawRidgeLife(ctx, map, cam, width, height, time) {
  if (!isHere(map)) return;
  use(map);
  inMap(ctx, cam, () => {
    const c = { x: cam.x, y: cam.y, vw: width };
    lights(ctx, map, c, time);
    smoke(ctx, map, c, time);
    drift(ctx, c, time);
  });
}
function lights(ctx, map, cam, time) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const q of LAMPS) if (seen(cam, q.x, q.y, 40, 40, 60)) {
    const n = lampNow(map, q, time);
    halo(ctx, q.x - n.r * 12, q.y + 13, 34 + 18 * n.f, n.glow * (q.hid ? 0.14 : 0.62));
    if (!q.hid) halo(ctx, q.x - n.r * 110, q.y + 20, 84, 0.34 * n.glow); // (its light on the stone behind goes the way it swings)
  }
  for (const s of L.STALLS) if (seen(cam, s.x, s.y, 110, 130)) halo(ctx, s.x, s.y - 46, 96, 0.3 + 0.03 * Math.sin(time * 1.7 + s.x) + 0.12 * beside(map, `s${L.STALLS.indexOf(s)}`, s.x, s.y, time, s.w / 2 + 18), '255,170,90');
  for (const dx of [-54, 54]) if (seen(cam, L.ARCH.x + dx, L.ARCH.y, 40, 130)) halo(ctx, L.ARCH.x + dx, L.ARCH.y - 86, 36, 0.55 + 0.05 * Math.sin(time * 2.1 + dx));
  const home = homeOf(map);
  const S0 = L.STAR;
  if (seen(cam, S0.x, S0.y, 260, 260, 120)) {
    const f = home ? 0 : flare(atTop(map));
    const breath = 0.5 + 0.5 * Math.sin(time * 1.3);
    halo(ctx, S0.x, S0.y - 56, (home ? 120 : 176 + 14 * breath) + 80 * f, (home ? 0.46 + 0.05 * Math.sin(time * 7) : 0.36 + 0.1 * breath) + 0.4 * f, home ? '255,160,84' : '255,206,120');
  }
  if (seen(cam, L.CRUMBS.x, L.CRUMBS.y, 100, 130)) halo(ctx, L.CRUMBS.x - 4, L.CRUMBS.y - 44, 72, 0.16 + 0.5 * beside(map, 'crumbs', L.CRUMBS.x, L.CRUMBS.y, time, 70, 3) + 0.04 * Math.sin(time * 2));
  const d = L.DEN;
  if (seen(cam, d.x, d.y, 130, 160)) halo(ctx, d.x, d.y - 14, 92, 0.42 + 0.06 * Math.sin(time * 5.3) + 0.04 * Math.sin(time * 8.1), '255,140,70');
  for (const q of L.DOORS) if (q.kind === 'road' && seen(cam, q.x, q.y, 70, 120)) halo(ctx, q.x, q.y - 12, 46, 0.34 + 0.14 * Math.sin(time * 1.1), '255,150,80');
  ctx.restore();
  for (const q of L.DOORS) if (q.kind === 'steps' && seen(cam, q.x, q.y, 70, 150)) {
    // small lights climb the stair one after another
    for (let k = 0; k < 4; k++) {
      const u = mod(time * 0.16 + k / 4, 1);
      const X = q.x + 4 * Math.sin(u * 5) + 13 * u;
      halo(ctx, X, q.y - 5 - 66 * u ** 0.86, 9 * (1 - u * 0.6), 0.95 * Math.sin(u * Math.PI));
      dot(ctx, X, q.y - 5 - 66 * u ** 0.86, 1.7 * (1 - u * 0.5), 1.7 * (1 - u * 0.5), `rgba(255,246,210,${Math.sin(u * Math.PI).toFixed(2)})`);
    }
  } else if (q.kind === 'road' && seen(cam, q.x, q.y, 70, 120)) sparks(ctx, q.x, q.y - 8, time, { n: 4, w: 26, rise: 44, seed: 5 });
}
function smoke(ctx, map, cam, time) {
  const S0 = L.STAR;
  if (seen(cam, S0.x, S0.y, 120, 260)) {
    const u = atTop(map);
    const more = u < 4 ? 1 - u / 4 : 0;
    [-50, 56].forEach((dx, i) => steam(ctx, S0.x + dx, S0.y - 116, time, { n: 3, rise: 62 + 40 * more, r1: 10 + 8 * more, a: 0.4 + 0.5 * more, seed: i * 0.4 }));
    sparks(ctx, S0.x, S0.y - (homeOf(map) ? 30 : 70), time, { n: 8, w: 90, rise: 110, seed: 9 });
  }
  const d = L.DEN;
  if (seen(cam, d.x, d.y, 90, 760)) {
    const top = L.LID.y;
    const u = thrown(map, 'lid');
    for (const s of [-1, 1]) steam(ctx, d.x + s * 34, top + 4, time, { n: 2, rise: 44, r1: 8, a: 0.42, seed: s * 0.3 + 0.5, lean: s * 14 });
    // the throw: a tall soft column that climbs the rock behind you and thins away
    if (u < 2.6) for (let k = 0; k < 20; k++) {
      const q = u * 1.35 - k * 0.05;
      if (q <= 0 || q > 1.6) continue;
      const rise = 560 * (1 - Math.exp(-q * 2.3)) * (1 - k * 0.04);
      const z = 0.5 + q * 0.62;
      ctx.save();
      ctx.globalAlpha *= Math.min(1, q * 7) * Math.max(0, 1 - q / 1.6);
      ctx.translate(d.x + Math.sin(k * 2.4 + q * 2) * (4 + 18 * q), top - rise);
      ctx.rotate(k * 1.3 + q * 0.5);
      ctx.scale(z * (k % 2 ? -1 : 1), z * 1.5);
      drawPiece(ctx, puffPiece(k % 3), 'fill');
      ctx.restore();
    }
  }
}

// ---------- in front of the walkers ----------
export function drawRidgeFront(ctx, map, cam, width, height, time) {
  if (!isHere(map)) return;
  use(map);
  const { B } = bridgeEnds();
  if (seen({ x: cam.x, y: cam.y, vw: width }, (B.x0 + B.x1) / 2, B.y, B.w / 2 + 12, 60, 70)) inMap(ctx, cam, () => rail(ctx, map, time, 8, true));
  inMap(ctx, cam, () => starfall(ctx, { x: cam.x, y: cam.y, vw: width }, time, 1));
}

// Round holes in the night where something here gives light: the whole soft pool of each lamp, the lantern itself in full
// colour, and the moon where no rock hides it.
function bright(map, cam, width) {
  const out = [];
  const add = (x, y, r, hole) => x + r * 1.3 > 0 && x - r * 1.3 < width && y + r * 1.3 > 0 && y - r * 1.3 < VIEWH && out.push({ x, y, r, hole, glow: false });
  for (const [x, y, r, , a] of LIGHTS[homeOf(map)]) if (r > 100) add(x - cam.x, y - cam.y, r * 0.62, Math.min(1, a * 1.05));
  for (const q of LAMPS) add(q.x - cam.x, q.y + 14 - cam.y, 30, 1.15);
  for (const dx of [-54, 54]) add(L.ARCH.x + dx - cam.x, L.ARCH.y - 86 - cam.y, 30, 1.15);
  const [mx, my] = moonAt(width, VIEWH, cam, L.H);
  const hid = L.TERRACES.some((t) => mx + cam.x > t.x0 - 20 && mx + cam.x < t.x1 + 20 && my + cam.y > t.y) || (mx + cam.x > L.CRAG.x0 && mx + cam.x < L.CRAG.x1 && my + cam.y > L.CRAG.y);
  if (!hid) add(mx, my, 46, 1.1);
  return out;
}
