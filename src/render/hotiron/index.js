// Ember Crag (remade from scratch 2026-12-16, docs/remakes/ember-crag.md; data/maps/crag.js, `painted: 'hotiron'`).
// The First Smith was as big as a hill. She left her tools lying about, and the warriors moved into them.
//   drawIronBack    the far view (back.js; scenery.js)
//   drawIronGround  her tools, behind the street: the helmet, the gauntlet, the tongs, the sword, the hammer, the dragon
//   drawIronStreet  the street and the warriors' own things on it (town.js)
//   drawIronLife    fire, sparks, smoke, steam, suds
//   drawIronFront   over the night's shade: firelight; the wind, once the story brings it back
// The still parts are painted once (bossart/kit.js pieces: tools, town). Every position is read from the map (layout.js),
// so whatever the studio moves, this draws there. The town's states are kept on map.live (livekit.js).
import { paintAhead } from '../bossart/kit.js';
import { phase } from '../phase.js';
import { drawGlobe } from '../gacha.js';
import { driftOffset } from '../../world/physics.js';
import { vis, live, remember, blank, toward, near, far, windy, brush, thrown, line, dot, steam, star } from '../livekit.js';
import { layoutOf } from './layout.js';
import { drawFar, farPieces } from './back.js';
import { TAU, lerp, clamp, cr, rgba, INK, IRON, STEEL, HOT, BRASS, HIDE, hash, at, stand, drop, glow, cord, fire } from './paint.js';
import { HALL, DOME, helmet, horn, plume, GAUNT, gauntlet, finger, file, tongs, rung, ingot, hangchain, sword, CRACKS, rock, handle, hammer, DRAGON, THROAT, BELLY, dragon, teeth, pipe, wing, eyelid } from './tools.js';
import { veins, bed, horseshoe, calipers, gateplate, dummy, springfoot, RACK, rack, shield, ring, brazier, hearth, BOARD, board, note, THIMBLE, thimble, TANKARD, tankard, lid, SHOP, shop, pegged, rail, crucible, BENCH, bench, drill, STOVE, stove, pot, potlid, GACHA, gacha, ladder, lantern, bracket, fork, bits, washing, hearthguard, through } from './town.js';

const isHere = (map) => map?.look?.painted === 'hotiron';
const mod = (v, n) => ((v % n) + n) % n;
const ease = (u) => u * u * (3 - 2 * u);
const RAILUP = 118; // how far the rail runs over the running crucible

let L = null;
let KEY = null;
let VEINS = [];
function use(map) {
  const lay = layoutOf(map);
  if (lay.key === KEY) return;
  KEY = lay.key;
  L = lay;
  VEINS = veins(0, L.WIDTH);
}
// The town's states from the hero's world: where you are, the wind (after the finale), Hearthguard back on its hook, the
// Great Forge lit by the Geode Cores.
export function ironState(map, hero = {}, time = 0) {
  const s = remember(map, time, hero, L?.GY ?? 0);
  s.shield = Boolean(hero.shieldHung);
  s.cores = Boolean(hero.coresLit);
  return s;
}
// How awake she is: 0 asleep, 1 her fire lit, 2 the wind in her wing.
const awake = (map, time) => Math.max(toward(map, 'cores', map.live?.cores ? 1 : 0, time, 0.5), 2 * windy(map, time));
// a kick of fire each time somebody lands on her bellows
const flare = (map) => { const u = thrown(map, 'wing'); return u < 1.8 ? Math.exp(-u * 2.2) * Math.min(1, u * 12) : 0; };
// how far down something springy is, `u` seconds after it threw somebody
const give = (u) => (u < 1.6 ? Math.cos(u * 17) * Math.exp(-u * 3.6) : 0);

// a run of sparks in a fan, `u` 0..1 of their life
function burst(ctx, x, y, u, n, r, seed = 0) {
  if (u < 0 || u > 1) return;
  for (let k = 0; k < n; k++) {
    const a = -Math.PI * (0.06 + 0.88 * hash(seed + k * 1.3));
    const d = r * (0.5 + 0.7 * hash(seed + k * 2.9)) * (1 - (1 - u) ** 2);
    const [px, py] = [x + Math.cos(a) * d, y + Math.sin(a) * d * 0.9 + r * 0.8 * u * u];
    line(ctx, [[px, py], [px - Math.cos(a) * 5 * (1 - u), py - Math.sin(a) * 5 * (1 - u)]], rgba(u < 0.4 ? HOT[0] : HOT[2], 1 - u), 1.7);
  }
}
// embers going up from a fire
function embers(ctx, x, y, time, n, w, h, seed, wind) {
  for (let k = 0; k < n; k++) {
    const u = mod(time * (0.22 + 0.16 * hash(seed + k)) + hash(seed + k * 3), 1);
    dot(ctx, x + (hash(seed + k * 5) - 0.5) * w + 6 * Math.sin(u * 7 + k) * u + wind * 70 * u * u, y - h * u, 1.5 * (1 - 0.5 * u), 1.5 * (1 - 0.5 * u), rgba(u < 0.4 ? HOT[1] : HOT[3], Math.min(1, u * 8) * (1 - u)));
  }
}
// a smoke ring on its way up
function smokering(ctx, x, y, u, r0, r1, rise, lean = 0) {
  if (u < 0 || u > 1) return;
  const r = lerp(r0, r1, u);
  const a = Math.min(1, u * 7) * (1 - u);
  for (const [c, w, o] of [['160,132,184', 3.6, 1], ['255,248,244', 2.8, 0]]) {
    ctx.strokeStyle = `rgba(${c},${a * (o ? 0.6 : 1)})`;
    ctx.lineWidth = w * (1 - 0.4 * u);
    ctx.beginPath();
    ctx.ellipse(x + lean * u * u, y - rise * u + o, r, r * 0.36, 0, 0, TAU);
    ctx.stroke();
  }
}

// ---------- the far view ----------
export function drawIronBack(ctx, t, cam, width, height, time, layerY, air, map) {
  if (!isHere(map)) return;
  use(map);
  drawFar(ctx, cam, width, height, time, map, L, windy(map, time));
}

// ---------- her tools ----------
export function drawIronGround(ctx, map, cam, width, time) {
  if (!isHere(map)) return;
  use(map);
  live(map, time);
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  const see = (x0, x1) => vis(cam, width, x0, x1);
  const w = windy(map, time);
  map.skyLights = (map.night ?? 0) > 0.02 ? bright(map, cam, width, time) : null;
  if (L.HELMET && see(L.HELMET.x - 320, L.HELMET.x + 300)) theHall(ctx, map, time, w);
  if (L.GAUNTLET && L.FILE && see(L.GAUNTLET.x - 120, L.FILE.x + L.FILE.w + 20)) theGauntlet(ctx, map, time, w);
  if (L.TONGS && see(L.TONGS.x - 200, L.TONGS.x + 200)) {
    const { x, y, foot } = L.TONGS;
    at(ctx, tongs(foot / 2, L.groundY(x) - y), x, y);
    L.RUNGS.forEach((r) => at(ctx, rung(r.w, Math.sign(Math.round((r.mid - x) / 20))), r.mid, r.y));
    if (L.INGOT) theIngot(ctx, map, time);
  }
  if (L.SWORD && L.GUARD && L.ROCK && see(L.ROCK.x - 70, L.ROCK.x + L.ROCK.w + 70)) theSword(ctx, map, time);
  if (L.CHAIN && see(L.CHAIN.x - 30, L.CHAIN.x + L.CHAIN.w + 30)) {
    const c = L.CHAIN;
    // (it runs on a link at each end, hooked on)
    const [p0, p1] = [c.pts[0], c.pts.at(-1)];
    at(ctx, hangchain([[p0[0] - 12, p0[1] - 6], ...c.pts, [p1[0] + 15, p1[1] - 10]].map(([x, y]) => [x - c.x, y - c.y])), c.x, c.y);
  }
  if (L.HANDLE && L.HEAD && see(L.HANDLE.x - 20, L.HEAD.x + L.HEAD.w + 120)) {
    const [h, f] = [L.HANDLE, L.HEAD];
    const [a, b] = [h.pts[0], h.pts.at(-1)];
    const fx = L.BOARD && L.THIMBLE ? (L.BOARD.x + L.THIMBLE.x) / 2 - 8 : h.mid - 140;
    const fy = lerp(a[1], b[1], (fx - a[0]) / (b[0] - a[0])) + 38;
    drop(ctx, fork(Math.round(L.groundY(fx) - fy)), fx, fy, L.groundY(fx) - fy);
    at(ctx, handle(b[0] - a[0], b[1] - a[1]), a[0], a[1]);
    at(ctx, hammer(f.pts[1][0] - f.pts[0][0], f.pts[1][1] - f.pts[0][1]), f.pts[0][0], f.pts[0][1]);
  }
  if (L.RAIL && see(L.RAIL.x0 - 20, L.RAIL.x1 + 20)) {
    const y = railY();
    const wide = L.RAIL.x1 - L.RAIL.x0;
    at(ctx, rail(wide, [16, 340, wide - 22], L.groundY(L.RAIL.x0) - y), L.RAIL.x0, y);
  }
  if (L.FORGE && see(L.FORGE.x - 400, L.FORGE.x + 340)) theDragon(ctx, map, time, w);
  ctx.restore();
}
// What gives its own light, so the night's shade leaves it alone: the hot letters, the fires, the bar, the blade's foot.
function bright(map, cam, width, time) {
  const out = [];
  const hole = (x, y, r, k = 1) => { if (vis(cam, width, x - r, x + r)) out.push({ x: x - cam.x, y: y - cam.y, r, hole: k, glow: false }); };
  const word = (o, dx, dy, half, r) => { if (o) for (let q = -half + r * 0.7; q <= half - r * 0.6; q += r * 0.8) hole(o.x + dx + q, o.y + dy, r, 0.8 + 0.06 * Math.sin(time * 2.1 + q)); };
  word(L.HELMET, 0, -148, 92, 18);
  word(L.DOORS.south, 0, -113, 72, 15);
  word(L.DOORS.ridge, 0, -115, 74, 15);
  word(L.BOARD, 0, -107, 62, 14);
  word(L.TORA, 0, -124, 92, 19);
  word(L.FORGE, -3, -202, 62, 14);
  if (L.HEARTH) hole(L.HEARTH.x, L.HEARTH.y - 58, 52);
  if (L.INGOT) for (const q of [-0.36, -0.12, 0.12, 0.36]) hole(L.INGOT.mid + q * L.INGOT.w, L.INGOT.y + 14, 26);
  if (L.SWORD && L.ROCK) { hole(L.SWORD.x, L.ROCK.y - 26, 50); hole(L.SWORD.x, L.ROCK.y - 80, 40, 0.5); }
  for (const l of L.LAMPS) if (l.art === 'brazier') hole(l.x, l.y, 28);
  if (L.TORA) { hole(L.TORA.x + SHOP.fire[0] - 16, L.TORA.y - 50, 26); hole(L.TORA.x + SHOP.fire[0] + 16, L.TORA.y - 50, 26); }
  if (L.STOVE) hole(L.STOVE.x, L.STOVE.y - 24, 17);
  if (L.FORGE) {
    const k = 0.7 + 0.15 * Math.min(2, awake(map, time));
    for (const [dx, r] of [[-322, 34], [-284, 40], [-250, 34]]) hole(L.FORGE.x + dx, L.FORGE.y - 44, r, k);
    hole(L.FORGE.x + DRAGON.belly[0], L.FORGE.y + DRAGON.belly[1] - 6, 44, 0.7);
    if (map.live?.cores || map.live?.wind) hole(L.FORGE.x + DRAGON.eye[0], L.FORGE.y + DRAGON.eye[1], 15, 0.9);
  }
  for (const p of L.POTS) hole(potAt(map, p).x + p.w / 2, p.y + 6, 24, 0.8);
  return out;
}
const railY = () => Math.min(...L.POTS.map((p) => p.y)) - RAILUP;

// ---------- firelight playing over the iron ----------
const within = (ctx, x, y, ...outlines) => {
  ctx.beginPath();
  for (const o of outlines) { o.forEach(([a, b], i) => (i ? ctx.lineTo(x + a, y + b) : ctx.moveTo(x + a, y + b))); ctx.closePath(); }
  ctx.clip();
};
// one slanted gleam going over `outline`, from x0 to x1 (its own x), every `every` seconds
function gleam(ctx, outline, x, y, time, { x0, x1, y0, y1, every = 7, lasts = 0.6, w = 34, a = 0.3, at0 = 0, c = '255,236,214' }) {
  const u = mod(time / every + at0, 1) / lasts;
  if (u > 1) return;
  ctx.save();
  within(ctx, x, y, outline);
  const q = x + lerp(x0 - w * 2, x1 + w * 2, u);
  const g = ctx.createLinearGradient(q - w, 0, q + w, 0);
  g.addColorStop(0, `rgba(${c},0)`);
  g.addColorStop(0.5, `rgba(${c},${a})`);
  g.addColorStop(1, `rgba(${c},0)`);
  ctx.transform(1, 0, -0.3, 1, 0.3 * (y + (y0 + y1) / 2), 0);
  ctx.fillStyle = g;
  ctx.fillRect(q - w, y + y0, w * 2, y1 - y0);
  ctx.restore();
}
// a bright piece of line `l`, its head `u` of the way along
const crawl = (ctx, l, u, len, c, w) => {
  const n = l.length - 1;
  const seg = l.slice(Math.max(0, Math.round((u - len) * n)), Math.max(0, Math.round(Math.min(1, u) * n)) + 1);
  if (seg.length > 1) line(ctx, seg, c, w);
};
function theHall(ctx, map, time, w) {
  const { x, y } = L.HELMET;
  const p = phase(map, 'hotiron:plume', time, 1.3 + 5 * w);
  at(ctx, plume(), x + HALL.plume[0], y + HALL.plume[1], 0.05 * Math.sin(p) + 0.1 * w + brush(map, 'plume', x, time, 30) * 0.12);
  at(ctx, horn(-1), x, y);
  at(ctx, horn(1), x, y);
  at(ctx, helmet(), x, y);
  gleam(ctx, DOME, x, y, time, { x0: -156, x1: 156, y0: -290, y1: -130, every: 8, lasts: 0.62, w: 44, a: 0.34 });
  // the light of the fire inside, on the steps and up the cheeks
  for (const [dx, k] of [[-30, 0], [0, 1], [30, 2]]) glow(ctx, x + dx + 7 * Math.sin(time * 1.3 + k * 2), y - 30 - 12 * k, 40, '#ffb060', 0.16 + 0.12 * Math.sin(time * (2.1 + k * 0.4) + k));
  // somebody going about inside, past the eyes
  ctx.save();
  ctx.beginPath();
  for (const [ex, ey] of HALL.eyes) ctx.ellipse(x + ex, y + ey, 31, 12, 0, 0, TAU);
  ctx.clip();
  glow(ctx, x - 60, y - 88, 46, '#ffc070', 0.4 + 0.1 * Math.sin(time * 5));
  glow(ctx, x + 60, y - 88, 46, '#ffc070', 0.4 + 0.1 * Math.sin(time * 4.3 + 2));
  for (const [k, s] of [[0, 17], [1, -13]]) {
    const u = mod(time * s + k * 190, 420) - 210;
    if (Math.abs(u) > 110) continue;
    const bob = Math.abs(Math.sin(time * 5 + k)) * 2;
    dot(ctx, x + u, y - 98 - bob, 8, 9, '#4a1c3a');
    dot(ctx, x + u, y - 82 - bob, 12, 10, '#4a1c3a');
    line(ctx, [[x + u - 9, y - 104 - bob], [x + u - 13, y - 111 - bob]], '#4a1c3a', 3);
    line(ctx, [[x + u + 9, y - 104 - bob], [x + u + 13, y - 111 - bob]], '#4a1c3a', 3);
  }
  ctx.restore();
  // Hearthguard, home again
  line(ctx, [[x, y + HALL.hook[1] - 6], [x, y + HALL.hook[1]], [x + 5, y + HALL.hook[1] + 3]], INK, 5);
  line(ctx, [[x, y + HALL.hook[1] - 6], [x, y + HALL.hook[1]], [x + 5, y + HALL.hook[1] + 3]], BRASS[1], 2.4);
  if (map.live?.shield) {
    at(ctx, hearthguard(), x, y + HALL.hook[1] + 4, brush(map, 'shield', x, time, 30) * 0.14);
    glow(ctx, x, y + HALL.hook[1] + 4, 40, '#ffc878', 0.2 + 0.06 * Math.sin(time * 2));
  }
}
function theGauntlet(ctx, map, time, w) {
  const { x, y } = L.GAUNTLET;
  const f = L.FILE;
  const [a, b] = [f.pts[0], f.pts.at(-1)];
  at(ctx, file(b[0] - a[0], b[1] - a[1]), a[0], a[1]);
  // the washing under it: a shirt as big as a sail, and socks
  const span = [[0.2, 0], [0.4, 1], [0.48, 2], [0.66, 0]];
  const top = (u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u) + 29];
  const cordpts = Array.from({ length: 17 }, (_, i) => { const u = lerp(0.07, 0.8, i / 16); const q = top(u); return [q[0], q[1] + 9 * Math.sin(Math.PI * (i / 16))]; });
  cord(ctx, cordpts, 1.8);
  for (const q of [cordpts[0], cordpts.at(-1)]) { line(ctx, [[q[0], q[1] - 5], q], INK, 5); line(ctx, [[q[0], q[1] - 5], q], BRASS[1], 2.4); }
  span.forEach(([u, k], i) => {
    const q = top(u);
    const s = 9 * Math.sin((Math.PI * (u - 0.07)) / 0.73);
    const p = phase(map, `hotiron:wash${i % 4}`, time, 1 + 6 * w);
    at(ctx, washing(k), q[0], q[1] + s, 0.035 * Math.sin(p + i) + 0.3 * w + 0.12 * w * Math.sin(p * 1.3 + i));
  });
  at(ctx, gauntlet(), x, y);
  // the fingertip drums on it while he's thinking; it lifts to you as you go by
  const hi = toward(map, 'finger', near(map, x, y, 80, 90) ? 1 : 0, time, 3);
  const t = mod(time, 3.4);
  const tap = t < 1.2 ? Math.abs(Math.sin(t * Math.PI * 2.5)) * 0.2 : 0;
  const up = Math.max(tap, ease(hi) * (0.42 + 0.1 * Math.sin(time * 6)));
  at(ctx, finger(), x + GAUNT.finger[0], y + GAUNT.finger[1], -up * 0.3, 1, 1 - up * 0.36);
}
function theIngot(ctx, map, time) {
  const g = L.INGOT;
  const on = toward(map, 'ingot', near(map, g.mid, g.y, g.w / 2, 8) ? 1 : 0, time, 3);
  glow(ctx, g.mid, g.y + 14, 130, '#ffb060', 0.42 + 0.1 * Math.sin(time * 1.7) + 0.2 * on, 92);
  at(ctx, ingot(g.w), g.mid, g.y);
  // the heat going to and fro in it
  ctx.save();
  ctx.beginPath();
  ctx.rect(g.x + 3, g.y + 2, g.w - 6, 24);
  ctx.clip();
  for (let k = 0; k < 3; k++) glow(ctx, g.mid + Math.sin(time * 0.7 + k * 2.1) * g.w * 0.42, g.y + 12, 34, '#ffffff', 0.5 + 0.3 * on, 20);
  ctx.restore();
}
function theSword(ctx, map, time) {
  const [R, G] = [L.ROCK, L.GUARD];
  const { x } = L.SWORD;
  at(ctx, sword(G.y - (L.POMMEL?.y ?? G.y - 190), R.y - G.y, G.w, L.POMMEL?.w ?? 80), x, G.y);
  // still cooling: the red climbs a little, and goes back down
  const b = 0.5 + 0.5 * Math.sin(time * 0.6);
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x - 41, G.y + 24);
  ctx.lineTo(x + 41, G.y + 24);
  ctx.lineTo(x + 37, R.y + 20);
  ctx.lineTo(x - 37, R.y + 20);
  ctx.clip();
  glow(ctx, x, R.y + 6, 120, '#ff8a40', 0.22 + 0.3 * b, 130);
  // and a shine runs up it
  const u = mod(time * 0.16, 1) * 1.6;
  if (u < 1) {
    const y = lerp(R.y - 20, G.y, u);
    ctx.globalAlpha *= Math.sin(Math.PI * u) * 0.8;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(x - 46, y + 16);
    ctx.lineTo(x + 46, y - 14);
    ctx.lineTo(x + 46, y - 26);
    ctx.lineTo(x - 46, y + 4);
    ctx.fill();
  }
  ctx.restore();
  drop(ctx, rock(R.w, L.groundY(x) - R.y), R.mid, R.y, L.groundY(x) - R.y);
  glow(ctx, x, R.y + 2, 76, '#ffb868', 0.42 + 0.2 * b, 34);
  // the heat going down the cracks, out of the blade and into the stone
  ctx.save();
  ctx.translate(x, R.y);
  CRACKS(L.groundY(x) - R.y).forEach((l, k) => { for (const o of [0, 0.5]) { const u = mod(time * 0.22 + o + (k > 1 ? 0.44 : 0) + k * 0.06, 1) * 1.35; crawl(ctx, l, u, 0.3, HOT[3], 6); crawl(ctx, l, u, 0.22, HOT[0], 2.6); } });
  ctx.restore();
  for (const k of [0, 1, 2]) glow(ctx, x + 26 * Math.sin(time * 0.7 + k * 2.1), R.y + 60 + 40 * k, 44, '#ff9a50', 0.16 + 0.1 * Math.sin(time * 1.7 + k * 1.4));
  // the slot it went in by, white hot
  line(ctx, [[x - 38, R.y + 1], [x - 12, R.y + 3], [x + 14, R.y + 1.6], [x + 38, R.y + 1]], HOT[5], 5);
  line(ctx, [[x - 37, R.y + 1], [x - 12, R.y + 3], [x + 14, R.y + 1.6], [x + 37, R.y + 1]], HOT[b > 0.5 ? 0 : 1], 2.4);
}

// ---------- the Great Forge ----------
function theDragon(ctx, map, time, w) {
  const { x, y } = L.FORGE;
  const wake = awake(map, time);
  const kick = flare(map);
  const breath = Math.sin(time * 1.05);
  if (L.TAIL) at(ctx, pipe(L.TAIL.w, L.TAIL.mid - x, L.TAIL.y - y), x, y);
  if (L.JOINT) at(ctx, rung(L.JOINT.w, 0), L.JOINT.mid, L.JOINT.y);
  at(ctx, dragon(), x, y);
  // every breath carries the fire's light from her jaws down her neck and into her belly
  ctx.save();
  within(ctx, x, y, THROAT, BELLY);
  for (const o of [0, 0.5]) {
    const u = mod(time / 6 + o, 1);
    const p = cr([[-262, -70], [-228, -140], [-176, -196], [-110, -216], [-30, -150], [60, -120], [120, -190]], false, 8);
    const q = p[Math.round(u * (p.length - 1))];
    glow(ctx, x + q[0], y + q[1], 84 + 30 * u, '#ffa860', (0.5 + 0.3 * wake) * Math.sin(Math.PI * u));
  }
  ctx.restore();
  gleam(ctx, BELLY, x, y, time, { x0: -150, x1: 130, y0: -316, y1: -20, every: 9, lasts: 0.5, w: 30, a: 0.24, at0: 0.4 });
  // her belly window
  const [bx, by] = DRAGON.belly;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  glow(ctx, x + bx, y + by - 6, 46, '#ff7a30', 0.16 + 0.1 * breath + 0.2 * wake + 0.4 * kick, 42);
  ctx.restore();
  // the fire in her mouth: low while she sleeps, coming and going with her breath
  const [tx, ty] = DRAGON.throat;
  const k = 0.5 + 0.1 * breath + 0.26 * wake + 0.6 * kick;
  glow(ctx, x + tx, y + ty - 24, 76, '#ffa040', 0.3 + 0.16 * wake + 0.3 * kick);
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x - 372, y - 22);
  ctx.lineTo(x - 372, y - 78);
  ctx.lineTo(x - 250, y - 78);
  ctx.lineTo(x - 226, y - 44);
  ctx.lineTo(x - 212, y - 26);
  ctx.lineTo(x - 236, y - 10);
  ctx.closePath();
  ctx.clip();
  fire(ctx, x + tx - 12, y + ty - 8, 88, 56, time, { k, seed: 3, lean: -0.5 - 0.3 * kick });
  ctx.restore();
  at(ctx, teeth(), x, y);
  // flames past her teeth when the bellows blow
  if (kick > 0.03) fire(ctx, x - 366, y - 34, 46, 40, time, { k: kick * 1.5, seed: 8, lean: -1.6 });
  // her eye
  const [ex, ey] = DRAGON.eye;
  const open = clamp(wake * 0.62 + kick * 0.7, 0, 1) * (mod(time, 4.7) > 4.56 ? 0.1 : 1);
  if (open > 0.04) {
    ctx.save();
    ctx.translate(x + ex, y + ey);
    ctx.rotate(-0.2);
    ctx.beginPath();
    ctx.ellipse(0, 3 * (1 - open), 15, 12 * open, 0, 0, TAU);
    ctx.clip();
    dot(ctx, 0, 0, 16, 13, HOT[1]);
    dot(ctx, 0, 3, 14, 10, HOT[2]);
    const look = clamp(((map.live?.you?.x ?? x - 400) - (x + ex)) * 0.02, -5, 5);
    dot(ctx, look, 0.5, 4, 9, '#3a1434');
    dot(ctx, look - 3, -4, 2.6, 2.6, '#ffffff');
    ctx.restore();
    const lidY = y + ey - 11 * open - 2;
    line(ctx, [[x + ex - 16, lidY + 7], [x + ex - 2, lidY], [x + ex + 15, lidY + 3]], INK, 4.6);
    line(ctx, [[x + ex - 15, lidY + 5.4], [x + ex - 2, lidY - 1.4], [x + ex + 14, lidY + 1.4]], IRON[1], 2);
  } else at(ctx, eyelid(), x + ex, y + ey);
  // the wing: hanging by its root; breathing; or beating, with the wind in it
  const beat = phase(map, 'hotiron:wing', time, 1.1 + 2.4 * w);
  const slack = 0.93 + 0.02 * Math.sin(time * 1.05);
  const up = -0.42 + 0.34 * Math.sin(beat);
  const [rx, ry] = DRAGON.wing;
  at(ctx, wing(), x + rx, y + ry, lerp(slack, up, ease(w)) - 0.2 * kick);
  if (L.WING) thePump(ctx, map, time, w, beat);
}
function thePump(ctx, map, time, w, beat) {
  const p = L.WING;
  const u = thrown(map, 'wing');
  const g = L.groundY(p.mid);
  const full = g - p.y;
  const d = clamp(give(u) * 24 + (near(map, p.mid, p.y, p.w / 2, 12) ? 4 : 0) + w * 5 * (1 + Math.sin(beat)), -8, 40);
  const top = p.y + Math.max(0, d);
  const h = g - top;
  const n = 4;
  // the pleats
  const a = p.w / 2 - 6;
  const pts = [];
  for (let k = 0; k <= n * 2; k++) pts.push([a * (k % 2 ? 1.06 + 0.1 * (1 - h / full) : 0.84), top + 10 + ((h - 12) * k) / (n * 2)]);
  ctx.beginPath();
  pts.forEach(([q, yy], k) => (k ? ctx.lineTo(p.mid + q, yy) : ctx.moveTo(p.mid + q, yy)));
  [...pts].reverse().forEach(([q, yy]) => ctx.lineTo(p.mid - q, yy));
  ctx.closePath();
  ctx.lineJoin = 'round';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 5;
  ctx.stroke();
  const gr = ctx.createLinearGradient(p.x, 0, p.x + p.w, 0);
  gr.addColorStop(0, HIDE[1]);
  gr.addColorStop(0.3, HIDE[0]);
  gr.addColorStop(0.55, HIDE[1]);
  gr.addColorStop(1, HIDE[3]);
  ctx.fillStyle = gr;
  ctx.fill();
  for (let k = 0; k < pts.length; k++) line(ctx, [[p.mid - pts[k][0] + 1, pts[k][1]], [p.mid, pts[k][1] + (k % 2 ? 2 : 1)], [p.mid + pts[k][0] - 1, pts[k][1]]], rgba(k % 2 ? HIDE[0] : HIDE[3], k % 2 ? 0.8 : 0.9), k % 2 ? 1.6 : 2.6);
  // the hose into her side
  const hose = cr([[p.x + 8, g - 14], [p.x - 8, g - 12], [p.x - 16, g - 26], [p.x - 34, g - 34]], false, 6);
  line(ctx, hose, INK, 13);
  line(ctx, hose, BRASS[2], 8.4);
  line(ctx, hose.map(([q, v]) => [q, v - 2]), BRASS[0], 2);
  // the board you land on
  for (const [q, c, l] of [[7, INK, 12], [7, IRON[2], 7.6], [5, IRON[0], 2.4]]) line(ctx, [[p.x + 4, top + q - 1], [p.x + p.w - 4, top + q - 1]], c, l);
  for (const s of [-1, 0, 1]) dot(ctx, p.mid + s * (p.w / 2 - 12), top + 7, 2.4, 2.4, BRASS[1]);
  // air blown out of the valve
  if (u < 0.5) steam(ctx, p.x + p.w + 4, g - 10, time, { n: 4, rise: 8, r0: 2, r1: 8, speed: 2.4, lean: 30, a: 0.8 * (1 - u * 2) });
}

// ---------- the street ----------
export function drawIronStreet(ctx, map, cam, width, time, hero = {}) {
  if (!isHere(map)) return false;
  use(map);
  ironState(map, hero, time);
  paintAhead(ctx, map, cam, (g, c, w, h) => {
    const m = blank(map);
    for (const pc of farPieces()) at(g, pc, 0, 0);
    drawIronGround(g, m, c, w, 0);
    paintStreet(g, m, c, w, 0);
    void h;
  });
  paintStreet(ctx, map, cam, width, time);
  return true;
}
function paintStreet(ctx, map, cam, width, time) {
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  const see = (x0, x1) => vis(cam, width, x0, x1);
  const G = L.GY;
  const w = windy(map, time);
  const T = L.TERRAIN;
  const F = L.FACE;
  const i = F ? T.findIndex(([x]) => x === F[0]) : -1;
  const anvil = F && T[i - 1] && T[i + 2] ? [T[i - 1][0], F[0], F[1], T[i + 2][0]] : null;
  const tops = anvil?.map((x) => L.groundY(x) - G);
  for (const s of L.SLICES) if (see(s.x - 16, s.x + s.w + 16)) {
    const on = anvil && anvil[0] < s.x + s.w + 20 && anvil[3] > s.x - 20;
    at(ctx, bed(s.x, s.w, s.prof, L.H - G + 72, on ? anvil.map((x, q) => [x - s.x, tops[q]]) : null), s.x, G);
  }
  // the cinders warm up under your feet
  for (const [x, d, l, a, k] of VEINS) {
    if (!see(x - 40, x + 40) || (anvil && x > anvil[0] - 50 && x < anvil[3] + 50)) continue;
    const hot = clamp(1 - far(map, x) / 110, 0, 1);
    const b = 0.12 + 0.08 * Math.sin(time * 0.9 + k * 1.9) + 0.6 * Math.max(0, Math.sin(x * 0.011 - time * 0.9)) ** 3 + 0.7 * hot; // (a slow wave of it goes down the street)
    const y = L.groundY(x) + d;
    line(ctx, cr([[x - l, y - a * 10], [x - l * 0.3, y + 5 * a], [x + l * 0.2, y - 4], [x + l, y + a * 9]], false, 4), rgba(HOT[2], b), 2.2);
    glow(ctx, x, y, 34, '#ff8a3c', b * 0.55, 20);
  }
  for (const b of L.BITS) if (see(b.x - 44, b.x + 44)) stand(ctx, bits(b.k ?? 0), b.x, b.y);
  for (const id of ['south', 'ridge']) if (L.DOORS[id] && see(L.DOORS[id].x - 100, L.DOORS[id].x + 100)) theGate(ctx, map, L.DOORS[id], time, w);
  L.DUMMIES.forEach((d, k) => { if (see(d.x - 40, d.x + 40)) theDummy(ctx, map, d, k, time); });
  if (L.RACK && see(L.RACK.x - 50, L.RACK.x + 50)) {
    stand(ctx, rack(), L.RACK.x, L.RACK.y);
    RACK.blades.forEach(([dx, dy], k) => { const u = mod(time * 0.42 + k * 0.33, 1.2); if (u < 0.5) star(ctx, L.RACK.x + dx - 6 + k * 3, L.RACK.y + dy + 34 - 50 * u, 6 * Math.sin(TAU * u), 0.95); });
  }
  if (L.SHIELD && see(L.SHIELD.x - 20, L.SHIELD.x + L.SHIELD.w + 20)) theShield(ctx, map, time);
  if (L.TONGS && L.FACE && see(L.TONGS.x - 130, L.TONGS.x + 130)) stand(ctx, ring(220), L.TONGS.x, L.groundY(L.TONGS.x));
  for (const l of L.LAMPS) if (l.art === 'brazier' && see(l.x - 40, l.x + 40)) { const y = L.groundY(l.x); stand(ctx, brazier(), l.x, y); fire(ctx, l.x, y - 46, 32, 30, time, { seed: l.x, lean: w * 0.7 }); }
  for (const l of L.LADDERS) if (see(l.x - 20, l.x + 20)) {
    const kind = L.POMMEL && l.top === L.POMMEL.y ? 'studs' : L.GUARD && l.top === L.GUARD.y ? 'chain' : 'iron';
    const pc = ladder(l.bottom - l.top, kind);
    if (Math.abs(l.bottom - L.groundY(l.x)) < 3) drop(ctx, pc, l.x, l.top, l.bottom - l.top);
    else at(ctx, pc, l.x, l.top);
  }
  if (L.HEARTH && see(L.HEARTH.x - 80, L.HEARTH.x + 110)) {
    const { x, y } = L.HEARTH;
    stand(ctx, hearth(), x, y);
    glow(ctx, x, y - 56, 96, '#ffa850', 0.3 + 0.05 * Math.sin(time * 7));
    fire(ctx, x, y - 41, 78, 44, time, { seed: 1, lean: w * 0.8 });
  }
  if (L.BOARD && see(L.BOARD.x - 60, L.BOARD.x + 60)) {
    const { x, y } = L.BOARD;
    stand(ctx, board(), x, y);
    BOARD.notes.forEach(([dx, dy, a, k]) => {
      const puff = Math.max(0, Math.sin(time * 0.8 + k * 1.9)) ** 8;
      at(ctx, note(k), x + dx, y + dy, a + (puff * 0.16 + w * 0.3) * Math.sin(phase(map, 'hotiron:notes', time, 5 + 4 * w) + k) + brush(map, `note${k}`, x + dx, time, 34) * 0.2);
    });
  }
  if (L.THIMBLE && see(L.THIMBLE.x - 70, L.THIMBLE.x + 70)) stand(ctx, thimble(), L.THIMBLE.x, L.THIMBLE.y);
  if (L.STOVE && see(L.STOVE.x - 50, L.STOVE.x + 50)) theStove(ctx, time);
  if (L.TORA && see(L.TORA.x - 220, L.TORA.x + 150)) {
    const { x, y } = L.TORA;
    stand(ctx, shop(), x, y);
    fire(ctx, x + SHOP.fire[0], y + SHOP.fire[1], 62, 22 + 6 * Math.sin(time * 1.6), time, { seed: 5 });
    // the fire on the bricks, and the wall of tools swinging a little from every blow of the hammer
    ctx.save();
    ctx.beginPath();
    ctx.rect(x - 60, y - 92, 156, 92);
    ctx.clip();
    for (const k of [0, 1, 2]) glow(ctx, x - 44 + k * 52 + 10 * Math.sin(time * 1.1 + k * 2), y - 44, 56, '#ff9a50', 0.2 - k * 0.03 + 0.1 * Math.sin(time * (2.3 - k * 0.3) + k));
    ctx.restore();
    const blow = Math.exp(-2.2 * mod(time, 2.6));
    SHOP.pegs.forEach(([k, dx], i) => at(ctx, pegged(k), x + dx, y + SHOP.bar, (0.04 + 0.12 * blow) * Math.sin(time * (4.2 + 0.3 * hash(i)) + i * 0.9) + 0.12 * w + brush(map, `peg${i}`, x + dx, time, 16) * 0.3));
  }
  if (L.BENCH && see(L.BENCH.x - 70, L.BENCH.x + 70)) {
    const { x, y } = L.BENCH;
    stand(ctx, bench(), x, y);
    const run = Math.max(0, Math.sin(time * 0.5)) ** 0.5;
    const turn = phase(map, 'hotiron:drill', time, 16 * run);
    at(ctx, drill(), x + BENCH.drill[0], y + BENCH.drill[1] - 3 * run, 0, 0.45 + 0.55 * Math.abs(Math.cos(turn)), 1);
  }
  if (L.GACHA && see(L.GACHA.x - 50, L.GACHA.x + 50)) {
    const { x, y } = L.GACHA;
    stand(ctx, gacha(), x, y);
    drawGlobe(ctx, x, y + GACHA.globe, GACHA.r, { time, theme: 'crag' });
  }
  if (L.TANKARD && see(L.TANKARD.x - 80, L.TANKARD.x + 100)) {
    const { x, y } = L.TANKARD;
    stand(ctx, tankard(), x, y);
    at(ctx, lid(), x + 50, y + TANKARD.rim - 4, lidUp(time));
  }
  for (const p of L.POTS) theCrucible(ctx, map, p, time, see);
  for (const l of L.LAMPS) if (l.art === 'lantern' && see(l.x - 40, l.x + 40)) {
    const s = 1;
    at(ctx, bracket(s), l.x, l.y - 14);
    at(ctx, lantern(), l.x, l.y - 12, 0.04 * Math.sin(time * 1.3 + l.x) + brush(map, `lamp${Math.round(l.x)}`, l.x, time, 30) * 0.3 + w * 0.2 * Math.sin(time * 5));
  }
  ctx.restore();
}
const lidUp = (time) => { const u = mod(time, 7.3); return u < 2.2 ? 0.3 * Math.sin((Math.PI * u) / 2.2) ** 0.6 + 0.02 * Math.sin(time * 18) : 0; };

function theGate(ctx, map, d, time, w) {
  const ridge = d.kind === 'calipers';
  const pc = ridge ? calipers() : horseshoe();
  const [x, y] = [d.x, d.y];
  ctx.save();
  ctx.beginPath();
  if (ridge) {
    ctx.moveTo(x - 36, y + 2);
    ctx.bezierCurveTo(x - 62, y - 44, x - 58, y - 110, x - 8, y - 162);
    ctx.lineTo(x + 8, y - 162);
    ctx.bezierCurveTo(x + 58, y - 110, x + 62, y - 44, x + 36, y + 2);
  } else {
    ctx.moveTo(x - 46, y + 2);
    ctx.bezierCurveTo(x - 66, y - 60, x - 62, y - 142, x, y - 152);
    ctx.bezierCurveTo(x + 62, y - 142, x + 66, y - 60, x + 46, y + 2);
  }
  ctx.clip();
  at(ctx, through(ridge ? 1 : 0), x, y);
  for (let k = 0; k < 7; k++) {
    const u = mod((ridge ? time * 0.1 : time * 0.16) + k / 7, 1);
    if (ridge) { glow(ctx, x - 34 + k * 11, y - 120 * u, 7, '#f0e4ff', 0.8 * Math.sin(Math.PI * u)); dot(ctx, x - 34 + k * 11, y - 120 * u, 1.3, 1.3, rgba('#ffffff', Math.sin(Math.PI * u))); } else line(ctx, [[x - 50 + 100 * u, y - 18 - k * 15], [x - 36 + 100 * u, y - 19 - k * 15]], rgba('#ffffff', 0.8 * Math.sin(Math.PI * u)), 1.6);
  }
  ctx.restore();
  stand(ctx, pc, x, y);
  const b = brush(map, `gate${ridge ? 1 : 0}`, x, time, 50);
  at(ctx, gateplate(ridge ? 'MOONLIT RIDGE' : 'WINDY CANYON'), x, y - (ridge ? 124 : 122), 0.012 * Math.sin(time * 1.1) + b * 0.05 + w * 0.05 * Math.sin(time * 4));
}
function theDummy(ctx, map, d, k, time) {
  const a = brush(map, `dummy${k}`, d.x, time, 40) * 0.5 + 0.03 * Math.sin(time * 1.6 + k * 2);
  const base = [d.x, d.y - 6];
  const top = [d.x + Math.sin(a) * 26, d.y - 6 - 24 * Math.cos(a)];
  const coil = [];
  for (let j = 0; j <= 28; j++) { const u = j / 28; coil.push([lerp(base[0], top[0], u ** 1.3) + Math.sin(j * 1.35) * 7.4, lerp(base[1], top[1], u)]); }
  line(ctx, coil, INK, 4.8);
  line(ctx, coil, STEEL[2], 2.6);
  line(ctx, coil.map(([x, y]) => [x - 0.5, y - 0.7]), rgba('#ffffff', 0.7), 0.9);
  stand(ctx, springfoot(), d.x, d.y);
  at(ctx, dummy(k), top[0], top[1], a * 1.5);
}
function theShield(ctx, map, time) {
  const p = L.SHIELD;
  const g = L.groundY(p.mid);
  stand(ctx, shield(p.w, g - p.y), p.mid, g);
  const u = thrown(map, 'shield');
  const d = give(u) * 9 + (near(map, p.mid, p.y, p.w / 2, 12) ? 3 : 0);
  const a = p.w / 2 - 5;
  const l = Array.from({ length: 13 }, (_, i) => { const q = (i / 12) * 2 - 1; return [p.mid + q * a, p.y + 2 + d * (1 - q * q) + (u < 1.2 ? Math.sin(q * 14 + u * 40) * 1.6 * Math.exp(-u * 4) : 0)]; });
  line(ctx, l, INK, 7);
  line(ctx, l, HIDE[0], 4);
  line(ctx, l.slice(2, 6).map(([x, y]) => [x, y - 1]), '#ffffff', 1.4);
  if (u < 0.5) for (const q of [0, 0.14]) { const t = (u - q) / 0.36; if (t > 0 && t < 1) { ctx.strokeStyle = `rgba(255,240,210,${1 - t})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(p.mid, p.y - 6, a * (0.5 + 0.7 * t), 5 + 9 * t, 0, Math.PI, TAU); ctx.stroke(); } }
}
function theStove(ctx, time) {
  const { x, y } = L.STOVE;
  stand(ctx, stove(), x, y);
  fire(ctx, x + STOVE.fire[0], y + STOVE.fire[1], 18, 18, time, { seed: 2 });
  at(ctx, pot(), x, y + STOVE.pot);
  const boil = Math.max(0, Math.sin(time * 1.1)) ** 3;
  at(ctx, potlid(), x, y + STOVE.pot - 22 - boil * 3.4 * Math.abs(Math.sin(time * 11)), 0.1 * boil * Math.sin(time * 15));
}
function potAt(map, p) {
  const d = p.p.drift;
  const clock = map.clock ?? 0;
  return d ? { x: p.x + driftOffset(p.p, clock), v: (d.dx * Math.PI * Math.sin((TAU * clock) / d.period)) / d.period } : { x: p.x, v: 0 };
}
function theCrucible(ctx, map, p, time, see) {
  const q = potAt(map, p);
  if (!see(q.x - 30, q.x + p.w + 30)) return;
  const up = p.y - railY();
  const pc = crucible(p.w, up);
  const x = q.x + p.w / 2;
  at(ctx, pc, x, p.y);
  glow(ctx, x, p.y + 5, p.w * 0.62, '#ffb050', 0.42 + 0.08 * Math.sin(time * 3 + p.x), 22);
  // its wheel going round
  const a = q.x / 10;
  for (const s of [0, 1, 2]) line(ctx, [[x, p.y - up - 1], [x + Math.cos(a + (s * TAU) / 3) * 8, p.y - up - 1 + Math.sin(a + (s * TAU) / 3) * 8]], rgba(IRON[0], 0.8), 1.6);
  if (Math.abs(q.v) > 60) burst(ctx, x - Math.sign(q.v) * 8, p.y - up + 8, mod(time * 1.9, 1), 4, 18, Math.floor(time * 1.9));
}

// ---------- what moves by itself ----------
export function drawIronLife(ctx, map, cam, width, height, time) {
  if (!isHere(map) || !L) return;
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  const see = (x0, x1) => vis(cam, width, x0, x1);
  const w = windy(map, time);
  const night = map.night ?? 0;
  if (L.HEARTH && see(L.HEARTH.x - 100, L.HEARTH.x + 100)) embers(ctx, L.HEARTH.x, L.HEARTH.y - 70, time, 14, 70, 120, 1, w);
  for (const l of L.LAMPS) if (l.art === 'brazier' && see(l.x - 60, l.x + 60)) embers(ctx, l.x, L.groundY(l.x) - 64, time, 5, 24, 70, l.x, w);
  if (L.INGOT && see(L.INGOT.x - 30, L.INGOT.x + L.INGOT.w + 30)) {
    // bright flakes drop off it into the ring
    for (let k = 0; k < 7; k++) {
      const u = mod(time * 0.24 + hash(k * 3), 1);
      const x = L.INGOT.x + 14 + (L.INGOT.w - 28) * hash(k * 7);
      const y = lerp(L.INGOT.y + 30, L.groundY(x) - 2, u ** 1.6);
      dot(ctx, x + 3 * Math.sin(u * 9 + k), y, 1.7, 1.7, rgba(u < 0.6 ? HOT[1] : HOT[3], 1 - u * 0.7));
      if (u > 0.96) glow(ctx, x, y, 9, '#ffb060', (1 - u) * 18);
    }
    steam(ctx, L.INGOT.mid, L.INGOT.y - 2, time, { n: 4, rise: 44, speed: 0.3, r0: 2, r1: 8, a: 0.3, c: '#fff4e6', c2: '#ffe0d0', lean: 30 * w });
  }
  if (L.STOVE && see(L.STOVE.x - 40, L.STOVE.x + 40)) steam(ctx, L.STOVE.x, L.STOVE.y + STOVE.pot - 28, time, { n: 5, rise: 46, speed: 0.4, r0: 2, r1: 9, a: 0.8, lean: 40 * w });
  if (L.THIMBLE && see(L.THIMBLE.x - 60, L.THIMBLE.x + 90)) for (const k of [0, 1, 2]) smokering(ctx, L.THIMBLE.x + THIMBLE.pipe[0], L.THIMBLE.y + THIMBLE.pipe[1] - 4, mod(time * 0.2 + k / 3, 1), 4, 15, 74, 60 * w);
  if (L.TORA && see(L.TORA.x - 200, L.TORA.x + 130)) {
    const { x, y } = L.TORA;
    embers(ctx, x + SHOP.fire[0], y - 48, time, 6, 50, 34, 9, 0);
    const u = mod(time, 5.1);
    if (u < 1.8) steam(ctx, x + SHOP.quench[0], y - 34, time, { n: 5, rise: 46, speed: 0.6, r0: 3, r1: 10, a: 0.85 * Math.sin((Math.PI * u) / 1.8) });
  }
  if (L.BENCH && see(L.BENCH.x - 50, L.BENCH.x + 50) && Math.sin(time * 0.5) > 0.3) burst(ctx, L.BENCH.x + BENCH.drill[0], L.BENCH.y - 40, mod(time * 2.2, 1), 5, 14, Math.floor(time * 2.2));
  // somebody's in the bath
  if (L.TANKARD && see(L.TANKARD.x - 90, L.TANKARD.x + 90)) {
    const [x, y] = [L.TANKARD.x, L.TANKARD.y + TANKARD.rim];
    const a = lidUp(time) / 0.3;
    if (a > 0.05) { ctx.save(); ctx.globalAlpha *= Math.min(1, a * 2); for (const [dx, r] of [[-44, 5], [-35, 7], [-25, 6], [-16, 4.4]]) { dot(ctx, x + dx, y - 5, r + 1.4, (r + 1.2) * 0.8, rgba(INK, 0.5)); dot(ctx, x + dx, y - 5, r, r * 0.8, '#ffffff'); } ctx.restore(); }
    for (let k = 0; k < 8; k++) {
      const t0 = mod(time - 0.5 - k * 0.2, 7.3);
      const u = t0 / 3.4;
      if (u > 1) continue;
      const [bx, by, r] = [x - 40 + 20 * hash(k) + 14 * Math.sin(u * 5 + k) + 90 * w * u, y - 10 - 92 * u, 2.6 + 3.6 * hash(k * 3)];
      ctx.strokeStyle = `rgba(255,255,255,${0.95 * (1 - u ** 4)})`;
      ctx.fillStyle = `rgba(214,236,255,${0.4 * (1 - u ** 4)})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(bx, by, r, 0, TAU);
      ctx.fill();
      ctx.stroke();
      dot(ctx, bx - r * 0.35, by - r * 0.4, r * 0.24, r * 0.2, '#ffffff');
    }
  }
  // the dragon's breath: two thin threads while she sleeps, a ring when you jump on her bellows; her tail smokes
  if (L.FORGE && see(L.FORGE.x - 460, L.FORGE.x + 360)) {
    const { x, y } = L.FORGE;
    const wake = awake(map, time);
    steam(ctx, x + DRAGON.nose[0] - 4, y + DRAGON.nose[1] - 2, time, { n: 5, rise: 60 + 20 * wake, speed: 0.26, r0: 2, r1: 8, a: 0.75, c: '#fff6f0', c2: '#d8c8e0', lean: -14 + 70 * w });
    embers(ctx, x + DRAGON.throat[0] - 40, y - 40, time, 6 + Math.round(5 * wake), 60, 90, 21, w);
    const u = thrown(map, 'wing');
    if (u < 3) { smokering(ctx, x + DRAGON.nose[0] - 14, y + DRAGON.nose[1] - 6, u / 3, 7, 34, 130, 60 * w); if (u > 0.3) smokering(ctx, x + DRAGON.nose[0] - 10, y + DRAGON.nose[1] - 6, (u - 0.3) / 2.6, 5, 22, 100, 60 * w); burst(ctx, x - 372, y - 46, u / 0.8, 12, 60, 4); }
    if (L.TAIL) steam(ctx, L.TAIL.mid, L.TAIL.y - 1, time, { n: 13, rise: 84, speed: 0.16, r0: 5, r1: 15, a: 0.5, c: '#f4e8f4', c2: '#b8a4cc', lean: 110 * w });
  }
  // glints on the sword's guard and the face of her hammer
  for (const [k, q] of [[0, L.GUARD && [L.GUARD.x + 30, L.GUARD.y + 6]], [1, L.HEAD && [L.HEAD.x + 16, L.HEAD.y + 10]], [2, L.GUARD && [L.GUARD.x + L.GUARD.w - 24, L.GUARD.y + 8]], [3, L.HELMET && [L.HELMET.x - 70, L.HELMET.y - 254]]]) {
    if (!q || !see(q[0] - 20, q[0] + 20)) continue;
    const u = mod(time * 0.3 + k * 0.27, 1);
    if (u < 0.22) star(ctx, q[0], q[1], 8 * Math.sin((Math.PI * u) / 0.22), 0.95 * (1 - 0.4 * night));
  }
  ctx.restore();
  void height;
}

// ---------- over the night's shade ----------
export function drawIronFront(ctx, map, cam, width, height, time) {
  if (!isHere(map) || !L) return;
  const night = map.night ?? 0;
  const w = windy(map, time);
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  const see = (x0, x1) => vis(cam, width, x0, x1);
  if (night > 0.02) {
    const lit = (x, y, r, c, a, ry = r) => see(x - r, x + r) && glow(ctx, x, y, r, c, a * night, ry);
    const flick = (k) => 0.04 * Math.sin(time * 7 + k) + 0.03 * Math.sin(time * 11.3 + k * 2);
    for (const l of L.LAMPS) {
      if (l.art === 'forge') continue;
      lit(l.x, l.y, l.art === 'hearth' ? 150 : l.art === 'ingot' ? 130 : 84, l.c ?? '#ffcf80', 0.4 + flick(l.x));
      lit(l.x, l.y, 22, '#fff2c8', 0.5);
    }
    if (L.HELMET) { for (const [dx, dy] of HALL.eyes) lit(L.HELMET.x + dx, L.HELMET.y + dy, 46, '#ffc070', 0.5 + flick(dx)); lit(L.HELMET.x, L.HELMET.y - 36, 60, '#ffb060', 0.42); }
    if (L.GAUNTLET) lit(L.GAUNTLET.x, L.GAUNTLET.y - 58, 30, '#ffd890', 0.55);
    if (L.ROCK) lit(L.ROCK.mid, L.ROCK.y - 20, 110, '#ff9a50', 0.45 + 0.1 * Math.sin(time * 0.6), 130);
    if (L.THIMBLE) for (const [dx, dy] of THIMBLE.win) lit(L.THIMBLE.x + dx, L.THIMBLE.y + dy, 30, '#ffd890', 0.6);
    if (L.TANKARD) lit(L.TANKARD.x + TANKARD.win[0], L.TANKARD.y + TANKARD.win[1], 32, '#ffd890', 0.6);
    if (L.TORA) lit(L.TORA.x + SHOP.fire[0], L.TORA.y - 44, 120, '#ff9c50', 0.5 + flick(3), 80);
    if (L.STOVE) lit(L.STOVE.x, L.STOVE.y - 24, 50, '#ff9c50', 0.45 + flick(5));
    if (L.BENCH) lit(L.BENCH.x + BENCH.lamp[0], L.BENCH.y - 56, 44, '#ffd080', 0.45);
    for (const p of L.POTS) lit(potAt(map, p).x + p.w / 2, p.y, 60, '#ffa850', 0.45);
    if (L.FORGE) {
      const wake = awake(map, time);
      const kick = flare(map);
      lit(L.FORGE.x + DRAGON.throat[0] - 30, L.FORGE.y - 40, 110 + 34 * wake, '#ff9c50', 0.34 + 0.12 * wake + 0.3 * kick + flick(9));
      lit(L.FORGE.x + DRAGON.belly[0], L.FORGE.y + DRAGON.belly[1], 66, '#ff8a48', 0.36 + 0.14 * wake);
    }
    if (L.DOORS.ridge) lit(L.DOORS.ridge.x, L.DOORS.ridge.y - 70, 80, '#c8b4ff', 0.4);
    if (L.DOORS.south) lit(L.DOORS.south.x, L.DOORS.south.y - 60, 70, '#ffd8a8', 0.32);
  }
  ctx.restore();
  // a few embers close by, and all of them streaming off once there's a wind to take them
  const n = 8 + Math.round(16 * w);
  for (let k = 0; k < n; k++) {
    const u = mod(time * (0.05 + 0.05 * hash(k)) + hash(k * 3), 1);
    const sway = phase(map, `hotiron:near${k % 24}`, time, 26 * w * (0.6 + hash(k)) * 6);
    const x = mod(k * 137 + 24 * Math.sin(u * 5 + k) + sway - cam.x * 1.16, width + 80) - 40;
    const y = height + 16 - (height + 50) * u + 20 * w * Math.sin(time * 2 + k);
    const a = Math.sin(Math.PI * u) * (k < 8 ? 1 : w);
    glow(ctx, x, y, 9, '#ff9a4a', 0.5 * a);
    dot(ctx, x, y, 1.9 + w, 1.9, rgba(HOT[1], a));
  }
  if (w > 0.02) for (let k = 0; k < 7; k++) {
    const span = width + 340;
    const x = mod(k * 233 + phase(map, `hotiron:gust${k % 7}`, time, 220 + 120 * hash(k)) - cam.x, span) - 170;
    const y = mod(hash(k * 3) * height * 1.2 - cam.y * 0.9, height);
    if (y + cam.y > L.groundY(clamp(x + cam.x, 0, L.WIDTH)) - 12) continue;
    const l = 60 + 60 * hash(k * 5);
    line(ctx, Array.from({ length: 15 }, (_, i) => [x - l + (l * i) / 14, y + 5 * Math.sin(i * 0.5 + k + time * 2)]), `rgba(255,255,255,${0.5 * w})`, 1.8);
  }
}
