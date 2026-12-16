// Windy Canyon (remade from scratch 2026-12-16, docs/remakes/windy-canyon.md; data/maps/canyon.js, `painted: 'stonewind'`).
// The windiest spot on the island, closed for wind: it blew here so long that the rock turned into it.
//   drawStoneBack    the far view (back.js; scenery.js)
//   drawStoneGround  the great rock shapes behind everything: the wave, the dust devils, the Tornado, the Swirl
//   drawStoneStreet  the riverbed and all that stands on it, the ledges, the Kids and their machines (town.js)
//   drawStoneLife    puffs, falling sand, pebbles, eyes
//   drawStoneFront   over the night's shade: lantern light; the wind itself, once the story brings it back
// The still parts are painted once (bossart/kit.js pieces: rock, park, wild). Every position is read from the map
// (layout.js), so whatever the studio moves, this draws there.
import { TAU, cr, lerp, clamp, smoothU, rgba, paintAhead } from '../bossart/kit.js';
import { phase } from '../phase.js';
import { MOBS } from '../../data/mobs.js';
import { drawMonster } from '../monsters.js';
import { driftOffset } from '../../world/physics.js';
import { rumbleAt } from '../../world/rumble.js';
import { vis, live, remember, blank, toward, near, far, windy, brush, thrown, line, dot, steam, star } from '../livekit.js';
import { layoutOf } from './layout.js';
import { drawFar } from './back.js';
import { ST, INK, SOCK, WOOD, GOLD, GREEN, hash, both, at, stand, glow, cord } from './paint.js';
import { bed, wave, WAVE, devil, tornado, lip, swirl, swirlLines, scoop, eddy, hole, cave, drift } from './rock.js';
import { gate, CHIMES, chime, beyond, booth, blind, CACTUS, cactus, cactusarm, hat, cloud, ticket, peg, meter, DIAL, forecast, card, needle, JARS, JARSHELF, stall, jar, cork, stalllamp, MILL, mill, sails, millwheel, wheelstand, road, ladder } from './park.js';
import { boat, oar, bath, duck, bed as brassbed, mattress, step, DOORAT, frontdoor, bit, MACHINE, machine, bag, plank, kite, bow, sockpole, banner, TUMBLE, tumbleweed, notice } from './wild.js';

const isHere = (map) => map?.look?.painted === 'stonewind';
const sq = (v) => v * v;
const mod = (v, n) => ((v % n) + n) % n;

let L = null;
let KEY = null;
let PROF = []; // the Tornado's outline: [height from its foot, half width]
let SWIRLS = []; // the Great Swirl, in stretches
let LINES = [[], []]; // and its outer and inner line
let TUFTS = [];
let PEBBLES = [];
// the Tornado's own gusts: [height, side, size]
const WHIPS = [[-118, -1, 22], [-262, -1, 27], [-352, 1, 20], [-500, 1, 24]];
// what else it's holding: [what, height, side]
const STUCK = [['umbrella', -116, 1], ['boots', -190, -1], ['washing', -326, 1], ['chair', -396, -1], ['mailbox', -556, 1]];
// holes in the Swirl's face: [from its face, height, size]
const HOLES = [[78, -118, 11], [116, -150, 7], [64, -404, 12], [250, -442, 10], [424, -262, 9], [560, -196, 12], [604, -232, 8], [640, -470, 9]];

const halfAt = (y) => {
  const i = Math.max(1, PROF.findIndex(([q]) => q <= y));
  const [a, b] = [PROF[i - 1], PROF[i] ?? PROF.at(-1)];
  return lerp(a[1], b[1], clamp((y - a[0]) / (b[0] - a[0] || 1), 0, 1));
};
function use(map) {
  const lay = layoutOf(map);
  if (lay.key === KEY) return;
  KEY = lay.key;
  L = lay;
  PROF = [];
  if (L.TORNADO) {
    PROF = [[6, 60], [-40, 50], ...L.BANDS.map((b, k) => [b.y - L.GY, k === L.BANDS.length - 1 ? b.w / 2 : b.w / 2 - 8])];
    const top = PROF.at(-1);
    PROF.splice(-1, 0, [top[0] + 56, lerp(PROF.at(-2)[1], top[1], 0.5)]);
  }
  SWIRLS = [];
  if (L.SWIRL && L.BACK) {
    const [x0, x1] = [-L.SWIRL.r - 14, L.WIDTH - L.SWIRL.x];
    LINES = swirlLines(L.WIDTH - L.SWIRL.x, L.GY - L.BACK.y, L.SWIRL.r, L.SWIRL.face - L.SWIRL.x);
    const n = Math.ceil((x1 - x0) / 250);
    for (let k = 0; k < n; k++) SWIRLS.push([Math.round(lerp(x0, x1, k / n)), Math.round(lerp(x0, x1, (k + 1) / n))]);
  }
  // dry grass, parting for whoever passes; and loose pebbles
  const busy = [L.BOOTH, L.METER, L.FORECAST, L.STALL, ...L.HATS].filter(Boolean).map((o) => [o.x, 46]).concat(L.LADDERS.map((l) => [l.x, 22]), Object.values(L.DOORS).map((d) => [d.x, 56]), L.MACHINE ? [[L.MACHINE.x, 100]] : [], L.TORNADO ? [[L.TORNADO.x, 70]] : []);
  const free = (x) => busy.every(([q, r]) => Math.abs(q - x) > r);
  TUFTS = [];
  PEBBLES = [];
  for (let x = 24, k = 0; x < L.WIDTH; x += 42 + 60 * hash(k), k++) {
    if (free(x)) TUFTS.push({ x, y: L.groundY(x), k, h: 8 + 7 * hash(k * 3) });
    if (k % 2) PEBBLES.push({ x: x + 22, y: L.groundY(x + 22), r: 1.6 + 2 * hash(k * 5), k });
  }
  if (L.BACK) for (let x = L.SWIRL.x + 90, k = 300; x < L.WIDTH - 10; x += 60 + 70 * hash(k), k++) if ([L.WINDMILL?.x, L.DOORS.north?.x, ...L.LADDERS.map((l) => l.x)].every((q) => q == null || Math.abs(q - x) > 60)) TUFTS.push({ x, y: L.BACK.y, k, h: 7 + 7 * hash(k * 3) });
}

// ---------- the Kids (their own puppets, render/pebblet/) ----------
const kidOf = (uid, dir) => ({ def: null, hp: 1, uid, x: 0, y: 0, dir, heading: dir, state: 'idle', stagger: 0, flash: 0, phase: 0, act: null });
const PUMPERS = [kidOf(9320, 1), kidOf(9321, -1)];
const RUNNER = kidOf(9322, 1);
const MILLER = kidOf(9323, 1);
function kid(ctx, k, x, y, time, state, act = null) {
  if (typeof document === 'undefined') return;
  k.def ??= MOBS.pebblet;
  Object.assign(k, { hp: k.def.hp, x, y, state, act });
  drawMonster(ctx, k, x, y, time, time);
}

// The seesaw: which way it's down (-1 .. 1). It goes over quickly and rests at each end, as a seesaw does with a Kid on it.
const PUMP = 2.5; // seconds there and back
const seesaw = (time) => {
  const s = Math.sin((time / PUMP) * TAU) * 2.1;
  return smoothU(clamp(s * 0.5 + 0.5, 0, 1)) * 2 - 1;
};
// seconds since a bag was last squashed flat (twice every PUMP)
const sinceBlow = (time) => mod(time - PUMP * 0.06, PUMP / 2);

// a thin run of falling sand
function sandfall(ctx, x, y0, y1, time, w, a = 1) {
  const h = y1 - y0;
  if (h < 4) return;
  ctx.save();
  ctx.globalAlpha *= a;
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, rgba('#fff0cc', 0.95));
  g.addColorStop(1, rgba('#ffdcae', 0.55));
  line(ctx, [[x, y0], [x + 0.4 * Math.sin(time * 3), (y0 + y1) / 2], [x, y1]], g, w);
  for (let k = 0; k < h / 13; k++) {
    const u = mod(time * 1.25 * (70 / Math.max(70, h)) * 1.6 + k / (h / 13), 1);
    dot(ctx, x + (hash(k) - 0.5) * (w + 2 + 4 * u), y0 + h * u, 0.9, 2.4, '#fffaea');
  }
  for (let k = 0; k < 5; k++) {
    const u = mod(time * 1.4 + k / 5, 1);
    dot(ctx, x + (k - 2) * 3 * u * 1.6, y1 - 5 * Math.sin(Math.PI * u), 1.1, 1.1, rgba('#fff0cc', 1 - u));
  }
  ctx.restore();
}

// ---------- the far view ----------
export function drawStoneBack(ctx, t, cam, width, height, time, layerY, air, map) {
  if (!isHere(map)) return;
  use(map);
  drawFar(ctx, cam, width, height, time, map, L, windy(map, time));
}

// ---------- the great rock shapes ----------
export function drawStoneGround(ctx, map, cam, width, time) {
  if (!isHere(map)) return;
  use(map);
  live(map, time);
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  const see = (x0, x1) => vis(cam, width, x0, x1);
  const G = L.GY;
  if (L.WAVE && L.CREST && see(L.WAVE.x - 20, L.WAVE.cx + WAVE.r + 20)) {
    const o = L.WAVE.x;
    at(ctx, wave(L.CREST.pts.map(([x, y]) => [x - o, y - G]), [0, L.WAVE.foot - o], L.WAVE.cx - o, L.CREST.pts.at(-1)[1] - G + WAVE.r), o, G);
  }
  L.DEVILS.forEach((d, k) => {
    if (!see(d.x - 40, d.x + d.w + 40)) return;
    at(ctx, devil(Math.round(L.groundY(d.mid) - d.y), d.w, k + 1), d.mid, L.groundY(d.mid));
  });
  if (L.TORNADO && see(L.TORNADO.x - 330, L.TORNADO.x + 330)) theTornado(ctx, map, time);
  if (L.SWIRL && L.BACK) {
    const { x, r, face } = L.SWIRL;
    const up = G - L.BACK.y;
    for (const [a, b] of SWIRLS) if (see(x + a, x + b)) at(ctx, swirl(L.WIDTH - x, up, r, face - x, a, b), x, G);
    running(ctx, map, cam, width, time);
    for (const e of L.EDDIES) if (see(e.x - 60, e.x + e.r * 4.4)) {
      ctx.save();
      ctx.globalAlpha *= 0.72;
      at(ctx, eddy(e.r, (e.x % 7) * 0.4), e.x, e.y);
      ctx.restore();
    }
    for (const [dx, dy, s] of HOLES) if (see(face + dx - 20, face + dx + 20)) at(ctx, hole(s, 1), face + dx, G + dy);
    for (const s of L.SHELVES) if (see(s.x - 20, s.x + s.w + 20)) at(ctx, scoop(s.w, 62, 1), s.x, s.y);
  }
  if (L.DOORS.hollow && see(L.DOORS.hollow.x - 90, L.DOORS.hollow.x + 90)) at(ctx, cave(), L.DOORS.hollow.x, L.DOORS.hollow.y);
  ctx.restore();
}
// The Swirl never heard the wind had stopped: streaks of light still run along the lines in its stone, westward up its back,
// over the crest and round into the curl, where they go out.
function running(ctx, map, cam, width, time) {
  const fast = 1 + 2.4 * windy(map, time);
  const go = phase(map, 'stonewind:running', time, 4.2 * fast);
  ctx.save();
  ctx.translate(L.SWIRL.x, L.GY);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (let k = 0; k < 88; k++) {
    const f = 0.035 + 0.93 * hash(k * 1.7);
    const len = 7 + 9 * hash(k * 5.1);
    const n = LINES[0].length - 1;
    const head = mod(hash(k * 3.3) * (n + len) + go * (0.8 + 0.5 * hash(k * 7.7)), n + len);
    const p = [];
    for (let i = 0; i <= 9; i++) {
      const q = head - (len * i) / 9;
      if (q < 0 || q > n - 0.01) continue;
      const j = Math.floor(q);
      const on = ([O, I], m) => [lerp(O[m][0], I[m][0], f), lerp(O[m][1], I[m][1], f)];
      const [a, b] = [on(LINES, j), on(LINES, j + 1)];
      p.push([lerp(a[0], b[0], q - j), lerp(a[1], b[1], q - j)]);
    }
    if (p.length < 3 || !p.some(([x]) => vis(cam, width, x + L.SWIRL.x, x + L.SWIRL.x))) continue;
    const out = clamp((n - head) / 24, 0, 1) * clamp(head / 10, 0, 1);
    const wide = 1.6 + 2.6 * hash(k * 9.1);
    // thick in the middle, thin at both ends
    const rib = [...p.map(([x, y], i) => [x, y - wide * Math.sin((Math.PI * i) / (p.length - 1))]), ...p.map(([x, y], i) => [x, y + wide * 0.5 * Math.sin((Math.PI * i) / (p.length - 1))]).reverse()];
    ctx.fillStyle = `rgba(255,248,226,${0.62 * Math.max(out, head > n ? 0.3 : 0)})`;
    ctx.beginPath();
    rib.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.fill();
  }
  ctx.restore();
}
function theTornado(ctx, map, time) {
  const { x } = L.TORNADO;
  const G = L.GY;
  const w = windy(map, time);
  STUCK.forEach(([what, y, s], k) => {
    const r = halfAt(y);
    ctx.save();
    ctx.translate(x + s * (r - 2), G + y);
    ctx.scale(s, 1);
    ctx.rotate(0.03 * Math.sin(time * (0.9 + 0.2 * k) + k) + w * 0.1 * Math.sin(time * 7 + k * 2));
    both(ctx, bit(what));
    ctx.restore();
  });
  // (these go in before the stone does, so it closes round them)
  if (L.DOOR) theDoor(ctx, map, time);
  if (L.BOAT) theBoat(ctx, map, time);
  if (L.BATH) theBath(ctx, map, time, w);
  if (L.BED) theBed(ctx, map, time);
  at(ctx, tornado(PROF, WHIPS, 1), x, G);
  at(ctx, tornado(PROF, WHIPS, 0), x, G);
}

// ---------- the riverbed, and all that stands on it ----------
export function drawStoneStreet(ctx, map, cam, width, time, hero) {
  if (!isHere(map)) return false;
  use(map);
  remember(map, time, hero, L.GY);
  map.swCalm = Boolean(hero?.alderCalm);
  paintAhead(ctx, map, cam, (g, c, w, h) => {
    drawStoneGround(g, blank(map), c, w, 0);
    street(g, blank(map), c, w, 0);
    void h;
  });
  street(ctx, map, cam, width, time);
  return false;
}
function street(ctx, map, cam, width, time) {
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  const see = (x0, x1) => vis(cam, width, x0, x1);
  const seen = (o, r) => o && see(o.x - r, o.x + r);
  const led = (p, pad = 20) => p && see(p.x - pad, p.x + p.w + pad);
  const G = L.GY;
  const D = L.DOORS;
  const w = windy(map, time);
  for (const b of L.BANDS.slice(0, -1)) if (led(b)) at(ctx, lip(b.w, 1), b.x, b.y);
  for (const s of L.SHELVES) if (led(s)) at(ctx, lip(s.w, 2), s.x, s.y);
  for (const s of L.SLICES) if (see(s.x, s.x + s.w)) at(ctx, bed(s.w, s.prof, L.H + 70 - G, s.x), s.x, G);
  // sand the wind left in the corners
  for (const [x, a, h] of [L.WAVE && [L.WAVE.foot - 78, 70, 15], ...L.DEVILS.map((d) => [d.mid - 4, 62, 13]), L.TORNADO && [L.TORNADO.x - 70, 84, 18], L.TORNADO && [L.TORNADO.x + 66, 72, 15], L.SWIRL && [L.SWIRL.face + 20, 96, 20], L.SWIRL && [L.SWIRL.x - L.SWIRL.r + 26, 64, 17]].filter(Boolean)) if (see(x - a, x + a)) stand(ctx, drift(a, h, 2), x, L.groundY(x));
  for (const p of PEBBLES) if (see(p.x, p.x)) pebble(ctx, map, p, time);
  for (const t of TUFTS) if (see(t.x, t.x)) tuft(ctx, map, t, time, w);
  if (seen(D.south, 70)) theGate(ctx, map, D.south, time);
  if (L.BOOTH && seen(L.BOOTH, 70)) theBooth(ctx, map, time);
  for (const c of L.CLOUDS) if (led(c, 30)) string(ctx, map, c, time, w);
  if (L.BANNER && see(L.BANNER.x0, L.BANNER.x1)) theBanner(ctx, time, w);
  if (seen(L.METER, 50)) theMeter(ctx, map, time, w);
  if (seen(L.FORECAST, 70)) theForecast(ctx, map, time, w);
  for (const h of L.HATS) if (seen(h, 40)) hatCactus(ctx, map, h, time, w);
  if (seen(L.STALL, 80)) theStall(ctx, map, time, w);
  if (seen(L.NOTICE, 70)) at(ctx, notice(), L.NOTICE.x, L.NOTICE.y, 0.02 * Math.sin(time * 0.9) * w);
  if (seen(L.TUMBLE, 60)) theTumble(ctx, map, time, w);
  for (const l of L.LADDERS) if (see(l.x - 20, l.x + 20)) {
    ctx.save();
    ctx.translate(l.x, l.top);
    ctx.rotate(brush(map, `ladder${l.x}`, l.x, time, 16) * 0.012);
    both(ctx, ladder(l.bottom - l.top));
    ctx.restore();
  }
  for (const c of L.CLOUDS) if (led(c, 30)) parkedCloud(ctx, map, c, time, w);
  if (seen(L.WINDSOCK, 100)) theSock(ctx, map, time, w);
  if (seen(L.MACHINE, 130)) theMachine(ctx, map, time, w);
  if (seen(L.WINDMILL, 150)) theMill(ctx, map, time, w);
  if (seen(D.north, 70)) stand(ctx, road(), D.north.x, D.north.y);
  if (L.KITE && see(L.KITE.x - 80, L.KITE.x + L.KITE.w + (L.KITE.p.drift?.dx ?? 0) + 90)) theKite(ctx, map, time, w);
  ctx.restore();
}

function pebble(ctx, map, { x, y, r, k }, time) {
  const q = map.swCalm ? 0 : rumbleAt(time, map.night ?? 0);
  const hop = q * 4 * Math.abs(Math.sin(time * 13 + k * 2.1));
  dot(ctx, x, y + 1, r + 1.2, r * 0.8 + 1, INK);
  dot(ctx, x, y - hop, r + 1, r * 0.82 + 1, INK);
  dot(ctx, x, y - hop, r, r * 0.82, [ST.coral, ST.apricot, ST.rose][k % 3]);
  dot(ctx, x - r * 0.3, y - hop - r * 0.3, r * 0.4, r * 0.26, ST.crust);
}
function tuft(ctx, map, { x, y, k, h }, time, w) {
  let push = 0;
  const you = map.live?.you;
  for (const b of [you, ...(map.live?.mobs ?? [])]) if (b && Math.abs(b.y - y) < 30 && Math.abs(b.x - x) < 20) push += (b.x < x ? 1 : -1) * (1 - Math.abs(b.x - x) / 20);
  const s = toward(map, `tuft${k}`, clamp(push, -1, 1), time, 6);
  const n = 3 + (k % 3);
  for (let pass = 0; pass < 2; pass++) for (let j = 0; j < n; j++) {
    const a = (j - (n - 1) / 2) * 0.3 + 0.05 * Math.sin(time * 1.1 + k + j) + s * 0.7 + w * (0.55 + 0.16 * Math.sin(time * 8 + x * 0.05 + j));
    const l = h * (0.7 + 0.4 * hash(k + j * 3));
    const p = [[x + (j - (n - 1) / 2) * 1.8, y + 1], [x + (j - (n - 1) / 2) * 1.8 + Math.sin(a * 0.6) * l * 0.5, y - Math.cos(a * 0.6) * l * 0.5], [x + (j - (n - 1) / 2) * 1.8 + Math.sin(a) * l, y - Math.cos(a) * l]];
    if (pass) line(ctx, p, j % 2 ? '#ffd88c' : '#e8a868', 1.7);
    else line(ctx, p, INK, 3.4);
  }
}

// ---------- west ----------
function theGate(ctx, map, { x, y }, time) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x - 38, y + 2);
  ctx.quadraticCurveTo(x - 40, y - 70, x - 28, y - 106);
  ctx.lineTo(x + 28, y - 106);
  ctx.quadraticCurveTo(x + 40, y - 70, x + 38, y + 2);
  ctx.clip();
  at(ctx, beyond(), x, y);
  // petals still falling, over there
  for (let k = 0; k < 6; k++) {
    const u = mod(time * 0.13 + k / 6, 1);
    dot(ctx, x - 30 + k * 12 + 8 * Math.sin(u * 7 + k), y - 112 + 114 * u, 2, 1.1, k % 2 ? '#ffb4cc' : '#fff0f4', u * 5 + k);
  }
  ctx.restore();
  stand(ctx, gate(), x, y);
  const b = brush(map, 'gate', x, time, 50);
  const w = windy(map, time);
  CHIMES.forEach(([dx, l], k) => {
    const a = 0.03 * Math.sin(time * 0.9 + k) + b * 0.4 * Math.cos(k * 0.9) + w * 0.3 * Math.sin(time * 5 + k * 1.4);
    at(ctx, chime(l, k), x + dx, y - 106 + Math.abs(dx) * 0.06, a);
  });
}
function theBooth(ctx, map, time) {
  const { x, y } = L.BOOTH;
  const w = windy(map, time);
  stand(ctx, booth(), x, y);
  // who's that? the blind goes up a finger, two eyes look, and it drops again. (After the wind it stays up.)
  const you = near(map, x, y, 92, 90);
  const v = live(map, time).v;
  if (you && !v.boothOn) v.boothAt = time;
  v.boothOn = you;
  const u = time - (v.boothAt ?? -99);
  const peek = u < 3 ? smoothU(clamp(u * 3, 0, 1)) * (1 - smoothU(clamp((u - 2.3) * 5, 0, 1))) : 0;
  const open = Math.max(w, peek * 0.46);
  ctx.save();
  ctx.beginPath();
  ctx.rect(x - 21, y - 73, 42, 32);
  ctx.clip();
  if (open > 0.1) {
    const blink = mod(time, 2.1) > 1.98 ? 0.15 : 1;
    const dx = clamp(((map.live?.you?.x ?? x) - x) * 0.03, -2, 2);
    for (const s of [-1, 1]) {
      dot(ctx, x + s * 6, y - 48, 3.4, 3.8 * blink, '#fff6d8');
      dot(ctx, x + s * 6 + dx, y - 47.6, 1.6, 2.2 * blink, '#2a1438');
    }
  }
  at(ctx, blind(), x, y - 73 - 30 * open);
  ctx.restore();
}
function hatCactus(ctx, map, { x, y, k }, time, w) {
  const C = CACTUS[k];
  const up = toward(map, `hat${k}`, near(map, x, y, 62, 90) ? 1 : 0, time, 3.4);
  const e = smoothU(up);
  // the arm turns at its shoulder and the hat goes with the hand
  const turn = C.arm * (0.42 * e + (1 - e) * 0.015 * Math.sin(time * 1.3 + k * 2)) + (e > 0.9 ? 0.06 * Math.sin(time * 5) : 0) + w * 0.03 * Math.sin(time * 9 + k);
  const [hx, hy] = [C.arm * 15.4, -24];
  const [cx, sx] = [Math.cos(turn), Math.sin(turn)];
  const [dx, dy] = [hx * cx - hy * sx - hx, hx * sx + hy * cx - hy];
  const lift = 11 * e;
  stand(ctx, cactus(k), x, y);
  ctx.save();
  ctx.translate(x, y - C.at - lift * 0.55);
  ctx.rotate(turn);
  const arm = () => both(ctx, cactusarm(k));
  arm();
  ctx.restore();
  at(ctx, hat(k), x + dx, y - C.h + 9 + dy - lift, turn * 0.9 + w * 0.06 * Math.sin(time * 11 + k * 2));
  // (the hand over the brim)
  ctx.save();
  ctx.translate(x, y - C.at - lift * 0.55);
  ctx.rotate(turn);
  ctx.beginPath();
  ctx.rect(C.arm * 15.4 - 7, -32, 14, 22);
  ctx.clip();
  arm();
  ctx.restore();
}

// ---------- the cloud park ----------
// where a parked cloud's ring is, this moment
const bobOf = (map, c, time, w) => {
  const u = thrown(map, 'cloud', c.spring?.x ?? -1);
  return { squash: c.spring && u < 1.4 ? Math.sin(u * 13) * Math.exp(-u * 3.4) : 0, dx: w * 2.5 * Math.sin(time * 5 + c.k * 2) };
};
function string(ctx, map, c, time, w) {
  const b = bobOf(map, c, time, w);
  const gx = c.mid - 3 - 34 * w;
  const gy = L.groundY(gx);
  const [x0, y0] = [c.mid - 3 + b.dx, c.y + 34 + b.squash * 3];
  const p = [];
  for (let i = 0; i <= 12; i++) {
    const u = i / 12;
    p.push([lerp(x0, gx, u) + (1 - w) * 5 * Math.sin(u * 5 + time * 0.8 + c.k) * Math.sin(Math.PI * u), lerp(y0, gy - 7, u)]);
  }
  cord(ctx, p, 1.8);
  stand(ctx, peg(), gx, gy);
}
function parkedCloud(ctx, map, c, time, w) {
  const b = bobOf(map, c, time, w);
  const sag = near(map, c.mid, c.y, c.w / 2, 6) ? 1 : 0;
  const s = toward(map, `cloud${c.k}`, sag, time, 5) * 0.05;
  ctx.save();
  ctx.translate(c.mid + b.dx, c.y);
  ctx.scale(1 + s + b.squash * 0.1 + 0.008 * Math.sin(time * 1.1 + c.k), 1 - s - b.squash * 0.2 + 0.02 * Math.sin(time * 1.1 + c.k));
  both(ctx, cloud(c.w, c.k * 2 + 1));
  ctx.restore();
  at(ctx, ticket(), c.mid + 24 + b.dx, c.y + 22, 0.1 * Math.sin(time * 1.6 + c.k) + b.squash * 0.6 + w * (0.9 + 0.3 * Math.sin(time * 12)));
}
function theBanner(ctx, time, w) {
  const { x0, x1, y } = L.BANNER;
  const pc = banner(x1 - x0);
  if (w < 0.02) return at(ctx, pc, x0, y);
  // the wind is in it: each stretch of it lifts a little after the last
  const n = 26;
  const d = (x1 - x0 + 16) / n;
  const rise = (u) => w * Math.sin(Math.PI * clamp(u, 0, 1)) * (-12 + 5 * Math.sin(time * 7 - u * 9));
  for (let k = 0; k < n; k++) {
    ctx.save();
    ctx.translate(x0 - 8 + k * d, y);
    ctx.beginPath();
    ctx.rect(-0.3, -60, d + 0.6, 160);
    ctx.clip();
    // (each strip leans to meet the next)
    const [a, b] = [rise(k / n), rise((k + 1) / n)];
    ctx.transform(1, (b - a) / d, 0, 1, 0, a);
    ctx.translate(-(k * d - 8), 0);
    both(ctx, pc);
    ctx.restore();
  }
}
function theMeter(ctx, map, time, w) {
  const { x, y } = L.METER;
  stand(ctx, meter(), x, y);
  // a second at a time, and it's nearly out
  const s = Math.floor(time);
  const a = w > 0.5 ? time * 4 : -1.2 + 0.5 * mod(s, 4) * 0.25 + 0.14 * Math.exp(-mod(time, 1) * 9) * Math.sin(mod(time, 1) * 50);
  line(ctx, [[x, y - 56], [x + Math.sin(a) * 5.4, y - 56 - Math.cos(a) * 5.4]], INK, 1.5);
}
function theForecast(ctx, map, time, w) {
  const { x, y } = L.FORECAST;
  const on = w > 0.5;
  stand(ctx, forecast(on), x, y);
  const b = brush(map, 'forecast', x, time, 60);
  at(ctx, card(on), x + 5, y - 77, 0.04 * Math.sin(time * 1.4) + b * 0.2 + w * 0.16 * Math.sin(time * 6));
  // it tries: up it goes, shaking, very nearly to PUFF, and down again
  const u = mod(time, 5.5);
  const tryIt = u < 1.5 ? smoothU(u / 1.5) : u < 2.6 ? 1 : 1 - smoothU(clamp((u - 2.6) / 0.35, 0, 1));
  const a = lerp(tryIt * 0.62 + (u > 1.2 && u < 2.6 ? 0.05 * Math.sin(time * 34) : 0) + 0.04, Math.PI * 0.93 + 0.08 * Math.sin(time * 15), w);
  at(ctx, needle(), x + DIAL[0], y + DIAL[1], a);
}

// ---------- the stall ----------
function theStall(ctx, map, time, w) {
  const { x, y } = L.STALL;
  stand(ctx, stall(), x, y);
  const you = near(map, x, y, 80, 80);
  JARS.forEach(([dx, k]) => {
    const t = mod(time * 0.55 + k * 0.37, 1);
    const j = Math.max(0, Math.sin(t * TAU)) ** 5 * Math.sin(time * 42) * 0.07;
    const [jx, jy] = [x + dx + 6, y + JARSHELF];
    ctx.save();
    ctx.translate(jx, jy);
    ctx.rotate(j);
    both(ctx, jar(k));
    // a little gust of its own, going round and round in there
    ctx.save();
    ctx.beginPath();
    ctx.rect(-6, -16, 12, 15);
    ctx.clip();
    for (let i = 0; i < 2; i++) {
      const p = [];
      for (let q = 0; q < 12; q++) {
        const a = time * (3.4 + k * 0.5) + i * Math.PI + q * 0.42;
        p.push([Math.cos(a) * (1.2 + q * 0.34), -3 - q * 0.98 + Math.sin(a) * 1.1]);
      }
      line(ctx, p, i ? ['#3cb0b4', '#5c9ce4', '#f4ac3c', '#f088b4', '#3cb0b4'][k] : '#ffffff', 1.5);
    }
    ctx.restore();
    ctx.restore();
    // its cork; one of them can't wait when you're there
    const pop = you && k === Math.floor(time / 2.6) % 5 ? clamp(mod(time, 2.6) / 0.9, 0, 1) : 0;
    const h = Math.sin(Math.PI * pop) * 11;
    if (pop > 0 && pop < 1) steam(ctx, jx, jy - 18, time, { n: 3, rise: 16, speed: 1.4, r0: 1.4, r1: 4, a: 0.8, lean: 20 * w });
    at(ctx, cork(), jx, jy - 16.4 - h, j + pop * TAU * (pop < 1 ? 1 : 0));
  });
  const lamp = L.LAMPS.find((l) => l.art === 'stall');
  if (lamp) at(ctx, stalllamp(), lamp.x, lamp.y - 12, 0.05 * Math.sin(time * 1.2) + 0.2 * w * Math.sin(time * 5));
}

// ---------- what the Tornado holds ----------
// a thing creaks when you get on it, and rocks to a stop
const creak = (map, key, p, time, rx = p.w / 2 + 4) => brush(map, key, p.mid, time, near(map, p.mid, p.y, rx, 8) ? 1e3 : -1);
const ROOT = 30; // how far each goes on into the rock
function hold(ctx, map, p, key, time, tip, draw) {
  ctx.save();
  const s = Math.sign(p.mid - L.TORNADO.x) || 1; // rooted at the side nearest the rock
  ctx.translate(p.mid - s * p.w * 0.5, p.y);
  ctx.rotate(s * (0.004 * Math.sin(time * 1.1 + p.x) + creak(map, key, p, time) * tip));
  ctx.translate(s > 0 ? -ROOT : -p.w, 0);
  draw();
  ctx.restore();
}
function theDoor(ctx, map, time) {
  const p = L.DOOR;
  const open = smoothU(toward(map, 'door', near(map, p.x + p.w - DOORAT + 14, p.y, 60, 40) ? 1 : 0, time, 1.8));
  hold(ctx, map, p, 'door', time, 0.012, () => {
    at(ctx, step(p.w, ROOT), 0, 0);
    const dx = p.w - DOORAT;
    if (open > 0.02) {
      ctx.fillStyle = `rgba(255,220,140,${0.75 * open})`;
      ctx.fillRect(dx, -61, 28, 61);
      // somebody's washing-up is still going round in there
      for (let k = 0; k < 4; k++) {
        const a = time * 2 + k * (TAU / 4);
        dot(ctx, dx + 14 + Math.cos(a) * 8, -32 + Math.sin(a) * 4 - k * 3, 3.2, 1.6, ['#ffffff', '#8ce4d4', '#ffb8cc', '#a4d4fa'][k], a);
      }
    }
    ctx.save();
    ctx.translate(dx, 0);
    ctx.scale(1 - 0.72 * open, 1);
    both(ctx, frontdoor());
    ctx.restore();
  });
}
function theBoat(ctx, map, time) {
  const p = L.BOAT;
  hold(ctx, map, p, 'boat', time, 0.03, () => {
    at(ctx, oar(), p.w * 0.16, -1, 0.55 + 0.05 * Math.sin(time * 1.3));
    at(ctx, boat(p.w + ROOT), 0, 0);
  });
}
function theBath(ctx, map, time, w) {
  const p = L.BATH;
  hold(ctx, map, p, 'bath', time, 0.024, () => {
    const b = creak(map, 'bath', p, time);
    at(ctx, duck(), ROOT + p.w * 0.46 + 3 * Math.sin(time * 0.8), 2 + Math.sin(time * 1.9) * 1.1 - Math.abs(b) * 6, 0.07 * Math.sin(time * 1.9) + b * 0.3);
    at(ctx, bath(p.w + ROOT), 0, 0);
    // a tap that never did get turned off
    const u = mod(time * 0.7, 1);
    if (u < 0.6) dot(ctx, ROOT + p.w - 6, -14 + 14 * sq(u / 0.6), 1.5, 2.1, '#7cc8f0');
  });
  // bubbles
  for (let k = 0; k < 5; k++) {
    const u = mod(time * 0.17 + k / 5, 1);
    const [x, y] = [p.x + 14 + k * 11 + 5 * Math.sin(u * 8 + k) + 70 * w * u, p.y - 4 - u * 52];
    const r = 1.8 + 2.4 * hash(k);
    ctx.strokeStyle = `rgba(255,255,255,${0.9 * Math.sin(Math.PI * u)})`;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.stroke();
    dot(ctx, x - r * 0.4, y - r * 0.4, 0.7, 0.7, `rgba(255,255,255,${Math.sin(Math.PI * u)})`);
  }
}
function theBed(ctx, map, time) {
  const p = L.BED;
  const u = thrown(map, 'bed');
  const q = u < 1.4 ? Math.sin(u * 14) * Math.exp(-u * 3.4) : 0;
  const s = toward(map, 'bed', near(map, p.mid, p.y, p.w / 2, 10) ? 1 : 0, time, 6);
  at(ctx, brassbed(p.w + ROOT), p.x - ROOT, p.y);
  ctx.save();
  ctx.translate(p.x + (p.w - ROOT) / 2, p.y + 16);
  // (it breathes: somebody may still be under there)
  ctx.scale(1 + 0.02 * q, 1 - 0.1 * s - 0.4 * q + 0.03 * Math.sin(time * 1.5));
  ctx.translate(-(p.w + ROOT) / 2, -16);
  both(ctx, mattress(p.w + ROOT));
  ctx.restore();
  if (u < 0.9) for (let k = 0; k < 7; k++) {
    const a = -Math.PI * (0.15 + 0.7 * (k / 6));
    dot(ctx, p.mid + Math.cos(a) * u * 60, p.y + Math.sin(a) * u * 46 + 60 * u * u, 2.6, 1.1, `rgba(255,255,255,${1 - u})`, a + u * 6);
  }
}
// Rocks, rocks, very nearly goes; and settles. In the wind it's off, bowling along the top and back.
function theTumble(ctx, map, time, w) {
  const { x, y } = L.TUMBLE;
  const u = mod(time, 6.4);
  const rock = u < 4.4 ? Math.sin(u * 3.1) * (u / 4.4) ** 2 * 0.5 : 0.5 * Math.sin(4.4 * 3.1) * Math.exp(-(u - 4.4) * 3) * Math.cos((u - 4.4) * 5);
  const p = phase(map, 'stonewind:tumble', time, 0.5 * w);
  const run = L.TUMBLE.run ?? 120;
  const dx = lerp(rock * TUMBLE, -run * (0.5 - 0.5 * Math.cos(p * 1.7)), w);
  const hop = w * 16 * Math.abs(Math.sin(time * 3.4));
  ctx.save();
  ctx.translate(x + dx, y - TUMBLE + 2 - hop);
  ctx.rotate(dx / TUMBLE);
  both(ctx, tumbleweed());
  ctx.restore();
  if (w < 0.5) at(ctx, ticket(), x + dx + 6, y - TUMBLE - 6, 0.2 + rock * 0.5);
}
// The windsock on top of it all, hanging like a sock; then standing straight out.
function theSock(ctx, map, time, w) {
  const { x, y } = L.WINDSOCK;
  stand(ctx, sockpole(), x, y);
  const [ox, oy] = [x + 12, y - 84];
  const twitch = Math.max(0, Math.sin(time * 0.7)) ** 12 * 0.5;
  const p = phase(map, 'stonewind:sock', time, 1.4 + 8 * w);
  const pts = [[ox, oy]];
  const N = 10;
  for (let i = 1; i <= N; i++) {
    const a = lerp(Math.PI * 0.47 - twitch * (i / N), 0.04, w) + Math.sin(p - i * 0.7) * (0.05 + 0.16 * w) * (i / N);
    pts.push([pts[i - 1][0] + Math.cos(a) * 6, pts[i - 1][1] + Math.sin(a) * 6]);
  }
  const side = (i, s) => {
    const [a, b] = [pts[Math.max(0, i - 1)], pts[Math.min(N, i + 1)]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const r = lerp(8.6, 4, i / N) * (1 - 0.2 * (1 - w));
    return [pts[i][0] - ((b[1] - a[1]) / l) * r * s, pts[i][1] + ((b[0] - a[0]) / l) * r * s];
  };
  const band = (i, j) => {
    ctx.beginPath();
    for (let q = i; q <= j; q++) ctx.lineTo(...side(q, 1));
    for (let q = j; q >= i; q--) ctx.lineTo(...side(q, -1));
    ctx.closePath();
  };
  ctx.lineJoin = 'round';
  band(0, N);
  ctx.strokeStyle = SOCK[3];
  ctx.lineWidth = 4;
  ctx.stroke();
  for (let k = 0; k < N; k += 2) {
    band(k, k + 2);
    ctx.fillStyle = k % 4 ? SOCK[0] : SOCK[1];
    ctx.fill();
  }
  ctx.beginPath();
  ctx.ellipse(ox, oy, lerp(8, 3.4, w), lerp(3.4, 9, w), 0, 0, TAU);
  ctx.fillStyle = SOCK[3];
  ctx.fill();
  ctx.strokeStyle = GOLD[1];
  ctx.lineWidth = 1.8;
  ctx.stroke();
}

// ---------- the Kids at work ----------
function theMachine(ctx, map, time, w) {
  const { x, y } = L.MACHINE;
  const s = seesaw(time);
  const a = s * MACHINE.tilt;
  const blow = sinceBlow(time);
  const puff = Math.exp(-blow * 7);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1 - 0.008 * puff, 1 + 0.016 * puff);
  stand(ctx, machine(), 0, 0);
  ctx.restore();
  const [px, py] = MACHINE.pivot;
  for (const k of [0, 1]) {
    const q = k ? 1 : -1;
    const h = -(py + Math.sin(a) * q * MACHINE.bag) - 3;
    const e = clamp(h / 31, 0.3, 1.04);
    ctx.save();
    ctx.translate(x + q * MACHINE.bag, y);
    ctx.scale(1 + (1 - e) * 0.34, e);
    stand(ctx, bag(k), 0, 0);
    ctx.restore();
  }
  ctx.save();
  ctx.translate(x + px, y + py);
  ctx.rotate(a);
  both(ctx, plank());
  ctx.restore();
  PUMPERS.forEach((k, i) => {
    const q = i ? 1 : -1;
    const r = MACHINE.plank - 8;
    // the one going up leaves the plank for a moment at the top
    const up = -s * q; // 1 when this end is up
    const t = mod(time / PUMP + (i ? 0.25 : 0.75) - 0.02, 1);
    const hop = up > 0 ? 13 * Math.sin(Math.PI * clamp((t - 0.02) / 0.34, 0, 1)) : 0;
    const act = w > 0.5 ? { name: 'yodel', at: Math.floor((time + i * 3) / 7) * 7 - i * 3 } : null;
    kid(ctx, k, x + px + q * Math.cos(a) * r, y + py + q * Math.sin(a) * r - 4 - hop, time, 'idle', act);
  });
}
function theKite(ctx, map, time, w) {
  const p = L.KITE;
  const clock = map.clock ?? 0;
  const o = p.p.drift ? driftOffset(p.p, clock) : 0;
  const v = p.p.drift ? (p.p.drift.dx * Math.PI * Math.sin((TAU * clock) / p.p.drift.period)) / p.p.drift.period : 0;
  const x = p.x + o;
  const dip = toward(map, 'kite', near(map, x + p.w / 2, p.y, p.w / 2 + 4, 8) ? 1 : 0, time, 4);
  const kx = x + p.w / 2 + 64 + v * 0.3;
  const ky = L.groundY(kx);
  const lead = v >= 0 ? 1 : -1;
  // two tails of bows, streaming behind the way it goes
  for (const s of [0, 1]) {
    const p0 = [x + (s ? p.w - 4 : 4), p.y + 34];
    const t = [p0];
    for (let i = 1; i <= 9; i++) {
      const u = i / 9;
      t.push([p0[0] - v * 0.5 * u + (58 * w) * u + 5 * Math.sin(time * 2.2 - i * 0.8 + s * 2) * u, p0[1] + 66 * u * (1 - 0.35 * w) + 3 * Math.sin(time * 1.7 - i + s)]);
    }
    cord(ctx, t, 1.2);
    for (let i = 2; i <= 9; i += 2) at(ctx, bow(i / 2 + s), t[i][0], t[i][1], 0.3 * Math.sin(time * 3 - i) + v * 0.004);
  }
  // the string, down to the Kid who keeps it up by running
  const hand = [kx + lead * 11, ky - 18];
  const l = [];
  for (let i = 0; i <= 14; i++) {
    const u = i / 14;
    l.push([lerp(x + p.w / 2, hand[0], u) - v * 0.3 * Math.sin(Math.PI * u), lerp(p.y + 36, hand[1], u) + 10 * Math.sin(Math.PI * u)]);
  }
  line(ctx, l, rgba(INK, 0.9), 2.2);
  line(ctx, l, '#fff8e0', 1);
  ctx.save();
  ctx.translate(x + p.w / 2, p.y);
  ctx.rotate(v * 0.0007 + dip * 0.012 * Math.sin(time * 6));
  ctx.translate(-p.w / 2, dip * 0.5);
  both(ctx, kite(p.w));
  ctx.restore();
  if (Math.abs(v) > 8) RUNNER.dir = RUNNER.heading = lead;
  kid(ctx, RUNNER, kx, ky, time, Math.abs(v) > 8 ? 'walk' : 'idle');
  // its little feet throw up sand
  if (Math.abs(v) > 40) for (let k = 0; k < 4; k++) {
    const u = mod(time * 2.4 + k / 4, 1);
    dot(ctx, kx - lead * (12 + 16 * u), ky - 2 - 7 * Math.sin(u * 2.4), 1.4 + 2.6 * u, 1.2 + 1.8 * u, `rgba(255,244,220,${0.85 * (1 - u)})`);
  }
}
function theMill(ctx, map, time, w) {
  const { x, y } = L.WINDMILL;
  const turn = phase(map, 'stonewind:mill', time, 0.5 + 1.5 * w);
  stand(ctx, mill(), x, y);
  at(ctx, sails(), x + MILL.hub[0], y + MILL.hub[1], turn);
  const [wx, wy] = [x + MILL.wheel[0], y + MILL.wheel[1]];
  stand(ctx, wheelstand(), wx, y);
  // the strap from the one to the other
  MILLER.dir = MILLER.heading = 1;
  if (w < 0.5) {
    at(ctx, millwheel(), wx, wy, -turn * 1.5);
    kid(ctx, MILLER, wx, wy + MILL.r - 4, time, 'walk');
  } else {
    // it turns by itself now, so there's time to sit in it
    at(ctx, millwheel(), wx, wy, 0.16 * Math.sin(time * 1.1));
    kid(ctx, MILLER, wx, wy + MILL.r - 4, time, 'idle', { name: 'yodel', at: Math.floor(time / 8) * 8 });
  }
}

// ---------- what moves by itself ----------
export function drawStoneLife(ctx, map, cam, width, height, time) {
  if (!isHere(map) || !L) return;
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  const see = (x0, x1) => vis(cam, width, x0, x1);
  const G = L.GY;
  const night = map.night ?? 0;
  const shake = map.swCalm ? 0 : rumbleAt(time, night);
  // sand running off the stone waves
  if (L.WAVE && L.CREST && see(L.WAVE.cx - 80, L.WAVE.cx)) {
    const x = L.WAVE.cx - 44;
    sandfall(ctx, x, L.CREST.y + 112, L.groundY(x), time, 1.6 + 3 * shake);
  }
  if (L.SWIRL && L.BACK && see(L.SWIRL.x - 140, L.SWIRL.x)) {
    const x = L.SWIRL.x - L.SWIRL.r + 26;
    sandfall(ctx, x, L.BACK.y + L.SWIRL.r + 66, L.groundY(x) - 14, time, 2.4 + 4 * shake);
  }
  for (const s of L.SHELVES) if (see(s.x, s.x + s.w)) sandfall(ctx, s.x + s.w - 14, s.y + 8, s.y + 66, time, 1.2 + 3 * shake, 0.55);
  // grit still going round the Tornado, as if it hadn't heard
  if (L.TORNADO && see(L.TORNADO.x - 260, L.TORNADO.x + 260)) {
    const top = PROF.at(-1)[0];
    for (let k = 0; k < 46; k++) {
      const u = mod(time * (0.2 + 0.14 * hash(k)) + hash(k * 3), 1);
      const a = (u * 2 - 1) * Math.PI * 0.52;
      const y = top * (0.03 + 0.93 * hash(k * 7)) - u * 9;
      const r = halfAt(y) + 5;
      const l = [0, 0.05, 0.1].map((q) => [L.TORNADO.x + Math.sin(a - q) * r, G + y + Math.cos(a - q) * r * 0.16]);
      line(ctx, l, `rgba(255,250,232,${0.9 * Math.sin(Math.PI * u)})`, 1.2 + 1.2 * hash(k * 2));
    }
  }
  for (const d of L.DEVILS) if (see(d.x - 20, d.x + d.w + 20)) for (let k = 0; k < 12; k++) {
    const u = mod(time * (0.34 + 0.2 * hash(k)) + hash(k * 5), 1);
    const a = (u * 2 - 1) * Math.PI * 0.52;
    const h = hash(k * 3);
    const r = lerp(16, d.w / 2, h * h) + 4;
    const y = lerp(L.groundY(d.mid) - 20, d.y + 14, h) - u * 6;
    line(ctx, [0, 0.1, 0.2].map((q) => [d.mid + Math.sin(a - q) * r, y + Math.cos(a - q) * r * 0.2]), `rgba(255,250,232,${0.85 * Math.sin(Math.PI * u)})`, 1.4);
  }
  // the Kids' wind: every stamp sends one fat curl of it up out of the horn
  if (L.MACHINE && L.PUFF && see(L.MACHINE.x - 80, L.MACHINE.x + 80)) {
    const [x, y0, y1] = [L.PUFF.x, L.MACHINE.y + MACHINE.horn[1], L.PUFF.top];
    const gap = PUMP / 2;
    for (let j = 0; j < 2; j++) {
      const u = (sinceBlow(time) + j * gap) / (gap * 2);
      const e = 1 - (1 - u) ** 1.7;
      const y = lerp(y0 - 4, y1, e);
      const r = 17 + 13 * u;
      ctx.save();
      ctx.globalAlpha *= Math.min(1, u * 9) * (1 - u) ** 0.8;
      for (const s of [-1, 1]) {
        const p = [];
        for (let i = 0; i < 18; i++) {
          const a = i * 0.36;
          const q = r * 0.5 * (1 - i / 22);
          p.push([x + s * (r * 0.52 - Math.cos(a) * q), y + 4 - Math.sin(a) * q * 0.9]);
        }
        p.unshift([x + s * 3, y + 26 + 10 * u]);
        line(ctx, p, rgba('#7c94c8', 0.75), 6.4);
        line(ctx, p, '#ffffff', 4);
      }
      ctx.restore();
    }
    for (let k = 0; k < 7; k++) {
      const u = mod(time * 0.9 + k / 7, 1);
      const q = x + (hash(k) - 0.5) * 34;
      const y = lerp(y0, y1 + 30, u);
      line(ctx, [[q, y], [q + Math.sin(time * 3 + k) * 2, y - 16]], `rgba(255,255,255,${0.7 * Math.sin(Math.PI * u)})`, 1.6);
    }
  }
  // the old tree down the cave breathes out: green sparks, up past its roots
  const hollow = L.DOORS.hollow;
  if (hollow && see(hollow.x - 120, hollow.x + 120)) for (let k = 0; k < 16; k++) {
    const u = mod(time * (0.13 + 0.07 * hash(k * 3)) + hash(k * 7), 1);
    const x = hollow.x + (hash(k * 5) - 0.5) * 60 * (1 + 1.1 * u) + 9 * Math.sin(time * 1.1 + k * 2);
    const y = hollow.y - 14 - 120 * u;
    const a = Math.sin(Math.PI * u) * (0.65 + 0.35 * Math.sin(time * 3.4 + k * 1.7));
    glow(ctx, x, y, 9, '#b4ffb0', 0.5 * a);
    dot(ctx, x, y, 1.7, 1.7, `rgba(236,255,206,${a})`);
  }
  // the holes used to whistle; now each in its turn lets out one small breath
  if (L.SWIRL) HOLES.forEach(([dx, dy, s], k) => {
    const [x, y] = [L.SWIRL.face + dx, G + dy];
    const u = mod(time / 5.2 + k * 0.618, 1) * 2.4;
    if (u > 1 || !see(x - 70, x + 30)) return;
    ctx.save();
    ctx.globalAlpha *= Math.min(1, u * 8) * (1 - u) ** 0.7;
    const e = 1 - (1 - u) ** 2;
    for (let j = 0; j < 5; j++) {
      const q = e * (1 - j * 0.15);
      dot(ctx, x - 8 - 50 * q, y - 20 * q * q + 3 * Math.sin(j * 2.2 + u * 4), (4 + s * 0.5) * (0.45 + q * 0.75) * (1 - j * 0.1), (4 + s * 0.5) * (0.4 + q * 0.6) * (1 - j * 0.1), j % 2 ? '#fff4dc' : '#ffffff');
    }
    ctx.restore();
  });
  // who lives in the holes
  if (L.SWIRL) HOLES.forEach(([dx, dy, s], k) => {
    const [x, y] = [L.SWIRL.face + dx, G + dy];
    if (s < 9 || !see(x - 20, x + 20)) return;
    const u = mod(time * 0.31 + k * 0.37, 1);
    const close = far(map, x) < 50;
    const open = close ? 0 : clamp(Math.min(u * 12, (0.62 - u) * 12), 0, 1) * (Math.abs(u - 0.3) < 0.012 ? 0.1 : 1);
    if (open < 0.06) return;
    const look = clamp(((map.live?.you?.x ?? x) - x) * 0.01, -1.2, 1.2);
    for (const q of [-1, 1]) {
      dot(ctx, x + q * s * 0.34, y + 0.5, s * 0.21, s * 0.25 * open, '#fff2b0');
      dot(ctx, x + q * s * 0.34 + look, y + 0.7, s * 0.09, s * 0.16 * open, '#2a1438');
    }
  });
  if (shake > 0.05) for (const s of L.SWIRL && L.BACK ? [0.2, 0.42, 0.66, 0.88] : []) {
    const x = lerp(L.SWIRL.face, L.WIDTH, s);
    if (see(x - 10, x + 10)) sandfall(ctx, x, L.BACK.y + 20, L.BACK.y + 20 + 170 * shake, time, 2 * shake, shake);
  }
  // sun on the sand
  if (night < 0.6) for (let k = 0; k < 8; k++) {
    const x = cam.x + mod(k * 97 + 31 - cam.x, width + 60) - 30;
    const u = mod(time * 0.5 + hash(k) * 2, 2);
    if (u < 1) star(ctx, x, L.groundY(clamp(x, 0, L.WIDTH)) + 5 + 12 * hash(k * 3), 3.4 * Math.sin(Math.PI * u), (1 - night) * 0.9);
  }
  ctx.restore();
  void height;
}

// ---------- over the night's shade ----------
export function drawStoneFront(ctx, map, cam, width, height, time) {
  if (!isHere(map) || !L) return;
  const night = map.night ?? 0;
  const w = windy(map, time);
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  const see = (x0, x1) => vis(cam, width, x0, x1);
  if (night > 0.02) {
    const lit = (x, y, r, c, a, ry = r) => see(x - r, x + r) && glow(ctx, x, y, r, c, a * night, ry);
    for (const l of L.LAMPS) lit(l.x, l.y, 78, l.c ?? '#ffcf80', (l.art === 'cave' ? 0.26 : 0.4) + 0.04 * Math.sin(time * 3 + l.x));
    for (const l of L.LAMPS) lit(l.x, l.y, 20, '#fff6d0', l.art === 'cave' ? 0.08 : 0.6);
    if (L.WINDMILL) lit(L.WINDMILL.x, L.WINDMILL.y - 67, 40, '#ffd890', 0.5);
    if (L.DOOR) lit(L.DOOR.x + L.DOOR.w - DOORAT + 14, L.DOOR.y - 44, 24, '#ffd890', 0.4);
    if (L.STALL) JARS.forEach(([dx, k]) => lit(L.STALL.x + dx + 6, L.STALL.y + JARSHELF - 8, 17, ['#8ce4d4', '#a4d4fa', '#ffe07a', '#ffc0dc', '#8ce4d4'][k], 0.55 + 0.2 * Math.sin(time * 2.4 + k * 2)));
    if (L.DOORS.south) lit(L.DOORS.south.x, L.DOORS.south.y - 50, 60, '#d6f2c4', 0.3);
  }
  ctx.restore();
  // the wind itself
  if (w > 0.02) {
    ctx.save();
    ctx.globalAlpha *= w;
    for (let k = 0; k < 9; k++) {
      const span = width + 340;
      const s = 210 + 130 * hash(k);
      const x = mod(k * 233 + phase(map, `stonewind:gust${k % 9}`, time, s) - cam.x, span) - 170;
      const y = mod(hash(k * 3) * height * 1.2 - cam.y * 0.9, height);
      if (y + cam.y > L.groundY(clamp(x + cam.x, 0, L.WIDTH)) - 12) continue; // (it blows over the ground, not through it)
      const l = 60 + 60 * hash(k * 5);
      const p = [];
      for (let i = 0; i <= 14; i++) p.push([x - l + (l * i) / 14, y + 5 * Math.sin(i * 0.5 + k + time * 2)]);
      if (k % 3 === 0) for (let i = 1; i < 14; i++) p.push([x + Math.sin(i * 0.5) * (11 - i * 0.6), p[14][1] - 11 + Math.cos(i * 0.5) * (11 - i * 0.6)]);
      line(ctx, p, `rgba(255,255,255,${0.5 + 0.2 * hash(k)})`, 1.8);
    }
    for (let k = 0; k < 16; k++) {
      const x = mod(k * 61 + time * (190 + 60 * hash(k)) - cam.x, width + 60) - 30;
      const y = mod(hash(k * 7) * height + 14 * Math.sin(time * 2 + k) - cam.y, height);
      if (y + cam.y > L.groundY(clamp(x + cam.x, 0, L.WIDTH)) - 4) continue;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(time * 4 + k);
      ctx.fillStyle = ['#ffb4cc', '#fff0f4', '#ffe0a0', '#a4dc98'][k % 4];
      ctx.beginPath();
      ctx.ellipse(0, 0, 3, 1.6, 0, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }
}
export { cr, WOOD, GREEN };
