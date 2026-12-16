// Crystal Cave (remade from scratch 2026-12-16, docs/remakes/crystal-cave.md; data/maps/cave.js, `painted: 'sunpipes'`).
// Prismaris is scared of the dark, so he's had the sun plumbed in: daylight goes down a funnel, an organ splits it into
// colours, and it runs through glass pipes to every lamp in the cave. Take hold of a plug's chain and all of it runs out,
// from the top of the cave to the bottom; and in the dark every crystal shines by itself, which he has never once stayed up
// to see. A little later the sun comes back down the pipes.
//   drawSunBack     the far view (back.js; scenery.js)
//   drawSunGround   the roof, the walls, the great crystals, the pipes, what you stand on
//   drawSunStreet   the things on the floors (town.js drawStreet)
//   drawSunLife     the dark itself, when it's dark, and everything that shines in it; lamplight, sunbeams, bats
//   drawSunFront    the lake's water over your legs
// The still parts are painted once (bossart/kit.js pieces: rock, things). Every position is read from the map (layout.js),
// so whatever the studio moves, this draws there.
import { paintAhead, ribbon, cr } from '../bossart/kit.js';
import { liftOffset } from '../../world/physics.js';
import { vis, live, remember, blank, toward, near, windy, brush, line, dot, steam, star, ringAt } from '../livekit.js';
import { layoutOf, ROOF } from './layout.js';
import { drawFar, drawFarDark, farPieces } from './back.js';
import { TAU, lerp, clamp, rgba, mixHex, hash, at, stand, glow, mod, ease, lathePts, LIGHT, NEON, KINDS, BRASS, INK, ICE, GOLD } from './paint.js';
import * as R from './rock.js';
import * as T from './things.js';

const isHere = (map) => map?.look?.painted === 'sunpipes';
let L = null;
let M = null;
let NOW = 0;
const use = (map, time) => { L = layoutOf(map); M = map; NOW = time; };

// ---------- the light, and what happens when somebody pulls the plug ----------
export const OUT = { drain: 2.4, dark: 19, fill: 2.6, all: 23 };
export const lightOf = (map, time = 0) => (live(map, time).v.light ??= { t: -99, held: false, n: 0 });
// how lit the cave is at height y, `u` seconds after the plug was pulled: it goes from the top down, and comes back the same way
export function litAfter(u, y, h) {
  const q = clamp((y - 180) / (h - 300), 0, 1);
  const off = 0.35 + OUT.drain * q;
  const on = OUT.dark + OUT.fill * q;
  if (u < off) return 1;
  if (u < off + 0.28) return 1 - ease((u - off) / 0.28);
  if (u < on) return 0;
  if (u > on + 0.7) return 1;
  // (a lamp coming on thinks about it first)
  return ease((u - on) / 0.5) * (u < on + 0.34 ? 0.55 + 0.45 * Math.sin(u * 60) : 1);
}
const litAt = (y) => { const v = live(M, NOW).v; return v.gone ? 0 : litAfter(NOW - lightOf(M, NOW).t, y, L.H); };
const darkAt = (y) => 1 - litAt(y);
const pulled = () => NOW - lightOf(M, NOW).t;
// holding any of the chains pulls its plug: once, until you let go and the light's all back
export function watchPlug(map, time, hero) {
  const q = lightOf(map, time);
  if (time < q.t) q.t = -99;
  const c = hero?.rope && hero.x != null ? L.PLUGS.find((p) => Math.abs(p.x - hero.x) < 5 && hero.y > p.top + 6 && hero.y < p.bottom + 40) : null;
  if (c && !q.held && time - q.t > OUT.all) { q.t = time; q.n = c.n; }
  q.held = Boolean(c);
  return q;
}

// ---------- the cloud goes off the sun ----------
// Every so often the sun comes out from behind a cloud up there, and a sheet of light falls through the crack and goes
// slantwise through the whole cave, top left to bottom right. Every crystal lights up as it gets there and goes out slowly
// behind it, the lamps swell and swing, the lake glitters. Then it's quiet again.
export const SHEET = { every: 17, speed: 560, slant: 0.55, tail: 400 };
const edgeAt = (time) => mod(time, SHEET.every) * SHEET.speed - 260; // how far down its way the front of it is
// how much of it is on a spot of the cave: up in a moment, down slowly
export function sheetOn(x, y, time) {
  const d = edgeAt(time) - (x * SHEET.slant + y);
  return d < -50 || d > SHEET.tail * 5 ? 0 : d < 0 ? ease((d + 50) / 50) : Math.exp(-d / SHEET.tail);
}
const pass = (x, y) => sheetOn(x, y, NOW) * litAt(y);
// something's other picture (the one that shines) laid over it where the light is: in strips behind the front of it, so it
// goes along the thing and doesn't come up all at once
function washed(ctx, pc, x, y, w, tall, a = 0.8) {
  const front = (edgeAt(NOW) - y) / SHEET.slant; // where it crosses this height
  if (front < x - 90 || front - (SHEET.tail * 3) / SHEET.slant > x + w) return;
  const lit = litAt(y); if (lit < 0.05) return;
  const strip = 74;
  for (let k = 0; k < 14; k++) {
    const x1 = Math.min(front - k * strip, x + w); const x0 = Math.max(front - (k + 1) * strip, x - 30);
    if (x1 <= x0) continue;
    ctx.save(); ctx.beginPath(); ctx.rect(x0, y - 60, x1 - x0, tall + 60); ctx.clip(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha *= a * lit * Math.exp((-(k + 0.2) * strip * SHEET.slant) / SHEET.tail); at(ctx, pc, x, y); ctx.restore();
  }
}
// a clump of crystal with the sun on it: it flares, and throws its colours down past its tip
function flare(ctx, x, y, h, fam, big = 1) {
  const w = pass(x, y); if (w < 0.03) return;
  glow(ctx, x, y - h * 0.5, 30 + h * 0.7, LIGHT[fam[0]][1], 0.8 * w); glow(ctx, x, y - h * 0.3, 12 + h * 0.2, '#ffffff', 0.85 * w);
  ctx.save(); ctx.globalAlpha *= 0.75 * Math.min(1, w * 1.3); at(ctx, R.spectrum(), x, y - 5, 0, big); ctx.restore();
  star(ctx, x, y - 3, 13 * big * Math.sin(Math.PI * Math.min(1, (1 - w) * 2 + 0.12)), w);
}
// the sheet itself, across the air: barely there, or you'd stop seeing where you walk
function theSheet(ctx, cam, width, height) {
  const lit = litAt(cam.y + height / 2); if (lit < 0.05) return;
  const at0 = edgeAt(NOW) - cam.y; // x * slant + y, on the screen
  if (at0 - cam.x * SHEET.slant < -60 || at0 - cam.x * SHEET.slant > width * SHEET.slant + height + 420) return;
  const n = Math.hypot(SHEET.slant, 1); const [ux, uy] = [SHEET.slant / n, 1 / n]; const d = (at0 - cam.x * SHEET.slant) / n;
  const g = ctx.createLinearGradient(ux * (d - 260), uy * (d - 260), ux * (d + 26), uy * (d + 26));
  g.addColorStop(0, 'rgba(255,246,208,0)'); g.addColorStop(0.7, rgba('#fff2c4', 0.15 * lit)); g.addColorStop(0.9, rgba('#fffbe6', 0.38 * lit)); g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, width, height);
}

// ---------- the far view ----------
export function drawSunBack(ctx, t, cam, width, height, time, layerY, air, map) {
  if (!isHere(map)) return;
  use(map, time);
  drawFar(ctx, cam, width, height, time, litAt(cam.y + height / 2), (x, y) => sheetOn(cam.x + x, cam.y + y, time));
  theSheet(ctx, cam, width, height);
}

// ---------- what you stand on ----------
// the steady seed of a shelf: what's on it
const seedOf = (s) => [...(s.on ?? 'a')].reduce((a, c) => a + c.charCodeAt(0), 0) % 97;
const seeY = (cam, y0, y1) => y1 > cam.y - 30 && y0 < cam.y + 400;
export function drawSunGround(ctx, map, cam, width, time) {
  if (!isHere(map)) return;
  use(map, time);
  live(map, time);
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  const see = (x0, x1) => vis(cam, width, x0, x1);
  if (L.CRACK && see(L.CRACK.x, L.CRACK.x + L.CRACK.w) && seeY(cam, 0, 190)) theCrack(ctx, map, time);
  eachBeam(cam, see, (b, k, n) => { at(ctx, R.beam(b.w, b.c, k % 3), 0, 0); }, (b) => at(ctx, R.beamTip(b.w, b.c), 0, 0), ctx);
  for (const b of L.BEAMS) if (see(b.x0 - b.w, b.x1 + b.w) && seeY(cam, b.y0 - b.w, b.y1 + b.w)) theGlint(ctx, b);
  for (let j = Math.floor((cam.y - 40) / R.SPAN); j * R.SPAN < cam.y + 400 && j * R.SPAN < L.H; j++) { if (j < 0) continue; if (see(-10, 70)) at(ctx, R.wall(j, -1), 0, j * R.SPAN); if (see(L.WIDTH - 70, L.WIDTH + 10)) at(ctx, R.wall(j, 1), L.WIDTH, j * R.SPAN); }
  if (cam.y < ROOF + 140) for (let i = 0; i * R.SPAN < L.WIDTH; i++) if (see(i * R.SPAN - 30, (i + 1) * R.SPAN + 30)) { at(ctx, R.roof(i, L.CRACK, ROOF), i * R.SPAN, 0); const w = pass(i * R.SPAN + R.SPAN / 2, ROOF); if (w > 0.03) { ctx.save(); ctx.globalAlpha *= 0.7 * w; at(ctx, R.roofGlow(i, L.CRACK, ROOF), i * R.SPAN, 0); ctx.restore(); for (const q of R.roofParts(i, L.CRACK, ROOF)) if (q.h > 40) flare(ctx, i * R.SPAN + q.x, q.y + q.h, q.h, q.fam, 1.3); } }
  if (L.CRACK && cam.y < 240) for (const k of [1, 2]) { const x = L.CRACK.x + (k === 1 ? 0 : L.CRACK.w); if (!see(x - 100, x + 100)) continue; for (const b of R.blooms(k, L.CRACK, ROOF)) at(ctx, R.bloom(b.k % 3), b.x, b.y, 0.12 * Math.sin(time * 1.1 + b.x)); at(ctx, R.turf(k, L.CRACK, ROOF), x, 0); }
  for (const r of L.RUNS) if (see(r.x0 - 20, r.x1 + 20) && seeY(cam, r.y0, r.y1)) thePipe(ctx, r, time);
  // (the corners last, so where one pipe runs into another the joint is whole)
  for (const r of L.RUNS) for (const [x, y] of r.pts.slice(1, -1)) if (see(x - 20, x + 20) && seeY(cam, y - 20, y + 20)) at(ctx, T.elbow(), x, y);
  for (const l of L.LAMPS) if (!l.art && see(l.x - 30, l.x + 30)) theLamp(ctx, map, l, time);
  if (L.CHANDELIER && see(L.CHANDELIER.x - 30, L.CHANDELIER.x1 + 30)) theChandelier(ctx, map, time);
  for (const p of L.PIPES) if (see(p.x - 50, p.x1 + 50) && seeY(cam, p.y, p.y + 40)) theWalkway(ctx, p, cam, width, time);
  for (const p of L.SHELVES) if (see(p.x - 40, p.x1 + 40) && seeY(cam, p.y - 20, p.y + R.DEEP)) { at(ctx, R.shelf(p.w, p.wall, seedOf(p)), p.x, p.y); washed(ctx, R.shelfGlow(p.w, p.wall, seedOf(p)), p.x, p.y, p.w, R.DEEP + 30); for (const h of R.partsOf(p.w, p.wall, seedOf(p)).hang) if (h.n > 4 && see(p.x + h.x - 60, p.x + h.x + 100)) flare(ctx, p.x + h.x, p.y + R.depthAt(h.x, p.w, p.wall, seedOf(p)) + h.h - 8, h.h, R.famOf(seedOf(p))); }
  for (const p of L.SLABS) if (see(p.x - 80, p.x1 + 20)) { const [dx, dy] = restOf(p); at(ctx, R.slab(p.w, dx, dy), p.x, p.y); }
  for (const r of L.LADDERS) if (see(r.x - 20, r.x + 20) && seeY(cam, r.top, r.bottom)) at(ctx, R.ladder(r.bottom - r.top), r.x, r.top + 1);
  for (const r of L.PLUGS) if (see(r.x - 60, r.x + 60) && seeY(cam, r.top, r.bottom + 30)) theChain(ctx, map, r, time);
  for (const [a, b] of L.SLICES) if (see(a, b)) { at(ctx, R.ground(...sliceOf(a, b)), a, L.GY); washed(ctx, R.groundGlow(...sliceOf(a, b)), a, L.GY, b - a, L.H - L.GY + 50, 0.55); }
  if (cam.y + 360 > L.GY - 60) soakedIn(ctx, cam, width, time);
  if (L.DOCK && see(L.DOCK.x - 30, L.DOCK.x1 + 20)) at(ctx, R.dock(L.DOCK.w), L.DOCK.x, L.DOCK.y);
  ctx.restore();
}
// some of the sun soaks into the rock: it runs along the stripes, and a geode it passes lights up and glitters a while
const SOAKS = [[24, 'mint', 290, 40, 2.6], [36, 'rose', 350, -32, 3.6], [73, 'aqua', 410, 27, 2.6], [104, 'violet', 370, -36, 4]];
function soakedIn(ctx, cam, width, time) {
  const lit = litAt(L.GY); if (lit < 0.02) return;
  const stones = [];
  for (const [a, b] of L.SLICES) if (b > cam.x - 40 && a < cam.x + width + 40) { const s = sliceOf(a, b); for (const q of R.buried(s[0], s[2], s[4], s[1])) if (q.t === 'geode') stones.push({ x: a + q.x, y: L.GY + q.y, r: q.r }); }
  const inStone = (x, y) => stones.some((q) => Math.hypot((x - q.x) / (q.r * 1.7), (y - q.y) / (q.r * 1.1)) < 1);
  const hot = stones.map((q) => pass(q.x, q.y));
  for (const [d, c, gap, v, w] of SOAKS) for (let k = Math.floor((cam.x - time * v - 160) / gap); k * gap + time * v < cam.x + width + 160; k++) {
    const x0 = k * gap + time * v + 120 * hash(mod(k, 97) + d);
    const y = (x) => L.groundY(x) + d + R.bob(x, Math.floor(d / 26));
    // (one smooth streak, faint at both ends, broken only where a stone's in the way)
    const g = ctx.createLinearGradient(x0, 0, x0 + 110, 0); for (const [u, a] of [[0, 0], [0.35, 0.6], [v > 0 ? 0.75 : 0.5, 1], [1, 0]]) g.addColorStop(u, rgba(LIGHT[c][0], 0.9 * lit * a));
    ctx.strokeStyle = g; ctx.lineWidth = w; ctx.lineCap = 'butt'; ctx.beginPath();
    for (let i = 0, up = true; i <= 22; i++) { const x = x0 + i * 5; if (inStone(x, y(x))) { up = true; continue; } ctx[up ? 'moveTo' : 'lineTo'](x, y(x)); up = false; }
    ctx.stroke();
    stones.forEach((s, j) => { const m = Math.abs(x0 + 54 - s.x); hot[j] = Math.max(hot[j], 1 - m / 95); });
  }
  stones.forEach((s, j) => {
    const h = hot[j]; if (h <= 0) return;
    glow(ctx, s.x, s.y, s.r * 2.6, '#fff0b8', 0.55 * h * lit, s.r * 1.7);
    for (let k = 0; k < 4; k++) { const q = mod(time * 0.9 + k * 0.27 + hash(s.x), 1); const t = k * 1.7 + hash(s.x) * 6; star(ctx, s.x + Math.cos(t) * s.r * 0.95, s.y + Math.sin(t) * s.r * 0.56, 4.4 * Math.sin(q * Math.PI), h * lit * Math.sin(q * Math.PI)); }
  });
}
const sliceOf = (a, b) => {
  const prof = [[a - 420, L.groundY(a - 420)], ...L.TERRAIN.filter(([x]) => x > a - 420 && x < b + 420), [b + 420, L.groundY(b + 420)]].map(([x, y]) => [x - a, y - L.GY]);
  return [a, prof, b - a, Math.min(...prof.map((q) => q[1])), L.H - L.GY + 44];
};
// the shelf just west of a slab: how far across to it, how far down to its floor
const restOf = (p) => { const s = L.SHELVES.filter((q) => q.x1 <= p.x && p.x - q.x1 < 80).sort((a, b) => Math.abs(a.y - p.y) - Math.abs(b.y - p.y))[0]; return s ? [p.x - s.x1, s.y - p.y] : [30, 40]; };
// every stretch of every great crystal in sight, its own frame set up: x along it, y across, its lit side up
function eachBeam(cam, see, body, tip, ctx) {
  for (const b of L.BEAMS) {
    if (!see(b.x0 - b.w, b.x1 + b.w) || !seeY(cam, b.y0 - b.w, b.y1 + b.w)) continue;
    const [[rx, ry], [tx, ty]] = [b.pts[0], b.pts.at(-1)];
    const len = Math.hypot(rx - tx, ry - ty);
    const a = Math.atan2(ry - ty, rx - tx);
    const flip = Math.abs(a) > Math.PI / 2 ? -1 : 1;
    ctx.save();
    ctx.translate(tx, ty);
    ctx.rotate(a);
    ctx.scale(1, flip);
    const [c, s] = [Math.cos(a), Math.sin(a)];
    for (let k = 0, x = b.w; x < len; x += R.LONG, k++) {
      const [x0, x1] = [tx + c * x, tx + c * (x + R.LONG)]; const [y0, y1] = [ty + s * x, ty + s * (x + R.LONG)];
      if (!see(Math.min(x0, x1) - b.w, Math.max(x0, x1) + b.w) || !seeY(cam, Math.min(y0, y1) - b.w, Math.max(y0, y1) + b.w)) continue;
      ctx.save(); ctx.translate(x, 0); body(b, k, len); ctx.restore();
    }
    ctx.translate(b.w, 0);
    tip(b);
    ctx.restore();
  }
}
// the light going down the inside of a great crystal, and what comes out of its low side: a little of every colour
function theGlint(ctx, b) {
  const [[rx, ry], [tx, ty]] = [b.pts[0], b.pts.at(-1)]; const [x0, y0, x1, y1] = ry < ty ? [rx, ry, tx, ty] : [tx, ty, rx, ry];
  const len = Math.hypot(x1 - x0, y1 - y0); const [dx, dy] = [(x1 - x0) / len, (y1 - y0) / len];
  const per = dx * SHEET.slant + dy; if (per < 0.1) return;
  const u = (edgeAt(NOW) - (x0 * SHEET.slant + y0)) / per; // how far along it has got
  if (u < -60 || u > len + 700) return;
  const a = litAt(clamp(y0 + dy * u, y0, y1)); if (a < 0.05) return;
  ctx.save(); ctx.translate(x0, y0); ctx.rotate(Math.atan2(dy, dx));
  const h = b.w / 2 - 1;
  const g = ctx.createLinearGradient(u - 420, 0, u + 30, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.75, rgba('#fffbe4', 0.34 * a)); g.addColorStop(0.93, rgba('#ffffff', 0.8 * a)); g.addColorStop(1, 'rgba(255,255,255,0)');
  const [p, q] = [Math.max(b.w * 0.9, u - 420), Math.min(len - b.w * 0.9, u + 30)];
  if (q > p) { ctx.fillStyle = g; ctx.fillRect(p, -h, q - p, 2 * h); }
  ctx.restore();
}
// what you see up through the crack: the sky over the garden
function theCrack(ctx, map, time) {
  const { x, w } = L.CRACK;
  at(ctx, R.opening(w), x, 0);
  for (let k = 0; k < 4; k++) { const cx = x - 60 + mod(k * 190 + time * 7, w + 120); for (const [dx, dy, r] of [[-24, 4, 13], [0, -3, 18], [24, 4, 14], [46, 8, 9]]) dot(ctx, cx + dx, 58 + 18 * (k % 2) + dy, r * 1.4, r, 'rgba(255,255,255,0.95)'); }
}
const pathOf = (ctx, l, r = 12) => { ctx.beginPath(); ctx.moveTo(...l[0]); for (let i = 1; i < l.length - 1; i++) ctx.arcTo(...l[i], ...l[i + 1], r); ctx.lineTo(...l.at(-1)); };
// a colour down the height of something, as lit as the cave is at each height
const falling = (ctx, y0, y1, c, a) => { if (pulled() > OUT.all && !live(M, NOW).v.gone) return rgba(c, a); const g = ctx.createLinearGradient(0, y0, 0, y1 + 1); for (let k = 0; k <= 6; k++) g.addColorStop(k / 6, rgba(c, a * litAt(lerp(y0, y1, k / 6)))); return g; };
function flow(ctx, l, y0, y1, c, w, time, speed = 62) {
  const C = LIGHT[c] ?? GOLD;
  ctx.setLineDash([]); ctx.strokeStyle = falling(ctx, y0, y1, C[2], 1); ctx.lineWidth = w; ctx.stroke();
  ctx.strokeStyle = falling(ctx, y0, y1, C[1], 0.95); ctx.lineWidth = w * 0.5; ctx.stroke();
  ctx.setLineDash([26, 14, 8, 40]); ctx.lineDashOffset = -time * speed; ctx.strokeStyle = falling(ctx, y0, y1, '#ffffff', 0.95); ctx.lineWidth = w * 0.42; ctx.stroke();
  ctx.setLineDash([]);
}
function thePipe(ctx, r, time) {
  const C = LIGHT[r.c === 'white' ? 'gold' : r.c] ?? GOLD;
  ctx.save();
  ctx.lineCap = 'butt'; ctx.lineJoin = 'round';
  pathOf(ctx, r.pts);
  for (const [c, w] of [[mixHex(C[3], '#4c84a8', 0.5), 14.6], ['#d4f2f4', 12.8], [mixHex(C[4], '#38648c', 0.6), 9.8]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.stroke(); }
  flow(ctx, r.pts, r.y0, r.y1, r.c === 'white' ? 'gold' : r.c, 8, time);
  ctx.restore();
  // the shine on the glass, then brass at every corner and now and then along the way
  for (let i = 1; i < r.pts.length; i++) {
    const [[x0, y0], [x1, y1]] = [r.pts[i - 1], r.pts[i]];
    const v = Math.abs(x1 - x0) < 2;
    const n = Math.hypot(x1 - x0, y1 - y0);
    if (n > 40) line(ctx, v ? [[x0 - 4.6, Math.min(y0, y1) + 15], [x0 - 4.6, Math.max(y0, y1) - 15]] : [[Math.min(x0, x1) + 15, y0 - 4.6], [Math.max(x0, x1) - 15, y0 - 4.6]], 'rgba(255,255,255,0.75)', 1.5);
    const m = Math.floor(n / 130);
    for (let k = 1; k <= m; k++) { const u = k / (m + 1); at(ctx, T.collar(), lerp(x0, x1, u), lerp(y0, y1, u), v ? 0 : Math.PI / 2); }
  }
}
// whatever is just over a lamp: a pipe, or the underside of a shelf
function hookOf(l) {
  let y = -1;
  for (const r of L.RUNS) for (let i = 1; i < r.pts.length; i++) { const [[x0, y0], [x1, y1]] = [r.pts[i - 1], r.pts[i]]; if (Math.abs(y0 - y1) < 2 && l.x >= Math.min(x0, x1) - 2 && l.x <= Math.max(x0, x1) + 2 && y0 < l.y && y0 > y) y = y0 + 6; }
  for (const p of [...L.SHELVES, ...L.PIPES]) if (l.x >= p.x && l.x <= p.x1 && p.y < l.y && p.y + 10 > y) y = p.y + (p.p.art === 'pipe' ? 28 : R.depthAt(l.x - p.x, p.w, p.wall, seedOf(p)) - 6);
  return y < 0 ? R.roofY(l.x, L.CRACK, ROOF) - 5 : y;
}
const HOOKS = new Map();
const hook = (l) => { const k = `${L.key.length}:${l.x}:${l.y}`; if (!HOOKS.has(k)) HOOKS.set(k, hookOf(l)); return HOOKS.get(k); };
const swing = (map, l, time) => 0.03 * Math.sin(time * 1.1 + l.x) + 0.22 * brush(map, `l${l.x}`, l.x, time, 36) * (near(map, l.x, l.y + 60, 60, 110) ? 1 : 0.3) + 0.12 * pass(l.x, l.y) * Math.sin(time * 4.2);
function lampTip(map, l, time) { if (l.art === 'post') return [l.x, l.y + 8]; if (l.art === 'street') return [l.x, l.y]; const y0 = hook(l); const a = swing(map, l, time); const h = l.y - y0; return [l.x - Math.sin(a) * (h + 14), y0 + Math.cos(a) * (h + 14)]; }
function theLamp(ctx, map, l, time) {
  const y0 = hook(l); const a = swing(map, l, time); const h = l.y - y0;
  ctx.save(); ctx.translate(l.x, y0); ctx.rotate(a);
  line(ctx, [[0, -2], [0, h - 8]], BRASS[3], 2.9); line(ctx, [[0, -2], [0, h - 8]], BRASS[2], 1.4);
  at(ctx, T.bulb(l.c), 0, h);
  ctx.restore();
}
// the big pipes you walk along, the light going by under your feet
function theWalkway(ctx, p, cam, width, time) {
  at(ctx, R.pipeBack(p.w), p.x, p.y);
  const C = LIGHT[p.c] ?? GOLD; const a = litAt(p.y);
  const [x0, x1] = [Math.max(p.x + 4, cam.x - 20), Math.min(p.x1 - 4, cam.x + width + 20)];
  if (a > 0.01 && x1 > x0) {
    ctx.save(); ctx.beginPath(); ctx.roundRect(p.x + 2, p.y + 3, p.w - 4, R.PIPE * 2 - 6, 8); ctx.clip();
    const top = (x) => p.y + 8 + 2.2 * Math.sin(x * 0.05 - time * 3) + 1.2 * Math.sin(x * 0.13 - time * 5);
    for (const [c, dy, q] of [[C[3], 0, 1], [C[2], 3, 1], [C[1], 8, 0.8]]) { ctx.fillStyle = rgba(c, a * q); ctx.beginPath(); ctx.moveTo(x0, p.y + 40); for (let x = x0; x <= x1 + 8; x += 8) ctx.lineTo(x, top(x + dy * 9) + dy); ctx.lineTo(x1, p.y + 40); ctx.fill(); }
    for (let k = Math.floor((x0 - time * 74) / 58); k * 58 + time * 74 < x1; k++) { const x = k * 58 + time * 74; const y = p.y + 12 + 12 * hash(k * 1.7); line(ctx, [[x, y], [x + 14 + 18 * hash(k), y + 0.6]], rgba('#ffffff', 0.9 * a), 2.2); dot(ctx, x + 30, p.y + 10 + 12 * hash(k * 3.1), 1.8, 1.8, rgba('#ffffff', 0.8 * a)); }
    ctx.restore();
  }
  at(ctx, R.pipeFront(p.w), p.x, p.y);
}
// the chandelier: four chains up to a ring, one on up to the roof, its candles all round
const chandY = (map) => L.CHANDELIER.y + liftOffset(L.CHANDELIER.p, map.clock ?? 0);
function theChandelier(ctx, map, time) {
  const c = L.CHANDELIER; const y = chandY(map);
  const roof = L.roofs(c.mid, c.y); const top = roof ? roof.y + 12 : ROOF;
  const ring = y - 92;
  line(ctx, [[c.mid, top], [c.mid, y - 98]], BRASS[3], 4.4); line(ctx, [[c.mid - 0.6, top], [c.mid - 0.6, y - 98]], BRASS[1], 1.8);
  for (let k = y - 122; k > top; k -= 44) { line(ctx, [[c.mid, k - 4], [c.mid, k + 4]], BRASS[3], 8); line(ctx, [[c.mid, k - 4], [c.mid, k + 4]], BRASS[2], 5.8); line(ctx, [[c.mid - 1.4, k - 3.4], [c.mid - 1.4, k + 3.4]], '#fff0c0', 1.5); }
  for (const [x, back] of [[c.x + 34, 1], [c.x1 - 34, 1], [c.x + 5, 0], [c.x1 - 5, 0]]) { const l = [[c.mid, ring + 6], [lerp(c.mid, x, 0.5), lerp(ring, y, 0.56)], [x, y + 1]]; line(ctx, l, BRASS[back ? 4 : 3], back ? 2.4 : 3.1); line(ctx, l, back ? BRASS[3] : BRASS[1], back ? 1.1 : 1.6); }
  at(ctx, T.chandring(), c.mid, ring);
  at(ctx, T.chandelier(c.w), c.x, y);
}
const tagTurn = (map, r, time) => { const q = lightOf(map, time); const u = Math.min(6, pulled()); return 0.06 * Math.sin(time * 1.7 + r.n) + (q.n === r.n ? 0.2 * Math.sin(u * 9) * Math.exp(-u * 1.3) : 0); };
function theChain(ctx, map, r, time) {
  const h = r.bottom - r.top - 26;
  const q = lightOf(map, time); const held = q.held && q.n === r.n;
  const pull = toward(map, `pull${r.n}`, held ? 9 : 0, time, 70);
  const sw = held ? 0 : 0.012 * Math.sin(time * 0.9 + r.x) + 0.02 * brush(map, `ch${r.n}`, r.x, time, 26);
  ctx.save(); ctx.translate(r.x, r.top + 2 + pull); ctx.rotate(sw);
  at(ctx, R.chain(h + 30), 0, 0); at(ctx, R.plug(), 0, h);
  at(ctx, R.tag(r.n), 0, h - 34, tagTurn(map, r, time) - sw);
  ctx.restore();
  // (a brass collar where it goes into the floor over it)
  at(ctx, T.collar(), r.x, r.top + 34);
}

// ---------- the things on the floors ----------
export function drawSunStreet(ctx, map, cam, width, time, hero = {}) {
  if (!isHere(map)) return false;
  use(map, time);
  const s = remember(map, time, hero, map.groundY);
  s.v.now = time;
  s.v.gone = Boolean(hero.caveDark);
  s.v.star = Boolean(hero.nightLit);
  if (!s.v.gone) watchPlug(map, time, hero);
  steps(map, time);
  paintAhead(ctx, map, cam, (g, c, w) => {
    for (const pc of [...farPieces(), ...R.rockPieces(), ...T.thingPieces()]) at(g, pc, 0, 0);
    const m = blank(map);
    drawSunGround(g, m, c, w, 0);
    paintFloors(g, m, c, w, 0);
    g.save(); g.translate(-c.x, -c.y); shining(g, m, c, w, 0, 0.01, 1); g.restore();
    use(map, time);
  });
  paintFloors(ctx, map, cam, width, time);
  return true;
}
// where you've just trodden, for the crystals to remember in the dark
function steps(map, time) {
  const v = live(map, time).v; const l = (v.steps ??= []); const y = map.live.you;
  if (!y || time < (l.at(-1)?.t ?? 0)) { l.length = 0; return; }
  const q = l.at(-1);
  if (!q || Math.hypot(q.x - y.x, q.y - y.y) > 15) l.push({ x: y.x, y: y.y, t: time });
  while (l.length && (time - l[0].t > 3.2 || l.length > 26)) l.shift();
}
function paintFloors(ctx, map, cam, width, time) {
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  const see = (x0, x1) => vis(cam, width, x0, x1);
  const seen = (o, r, up = 240) => Boolean(o) && see(o.x - r, o.x + r) && seeY(cam, o.y - up, o.y + 30);
  sprigs(ctx, see, cam, false);
  for (const d of Object.values(L.DOORS)) if (see(d.x - 100, d.x + 100) && seeY(cam, d.y - 220, d.y + 20)) theDoor(ctx, map, d, time);
  for (const l of L.LAMPS) if (l.art === 'post' && see(l.x - 30, l.x + 30)) { stand(ctx, T.post(), l.x, L.groundY(l.x)); at(ctx, T.bulb(l.c), l.x, L.groundY(l.x) - 74, Math.PI); }
  if (seen(L.BATS, 140, 300)) theBats(ctx, map, time, false);
  if (seen(L.FUNNEL, 90)) theFunnel(ctx, time);
  if (seen(L.LOUNGER, 60)) theLounger(ctx, map, time);
  if (seen(L.TUB, 90)) theTub(ctx, map, time);
  for (const k of L.SKIES) if (seen(k, 60)) { stand(ctx, T.jarBack(k.say), k.x, k.y); theSky(ctx, k, time); at(ctx, T.jarFront(), k.x, k.y); }
  if (seen(L.CANDLES, 120)) stand(ctx, T.candles(), L.CANDLES.x, L.CANDLES.y);
  if (seen(L.ORGAN, 130)) theOrgan(ctx, map, time);
  if (seen(L.BALL, 60, 420)) theBall(ctx, map, time);
  if (seen(L.SHADOW, 100)) theThing(ctx, map, time);
  for (const b of L.BOARDS) if (seen(b, 60)) { stand(ctx, T.board(b.say), b.x, b.y); at(ctx, T.boardlamp(), b.x + 24, b.y - 121, 0.06 * Math.sin(time * 1.3 + b.x) + 0.3 * brush(map, `bd${b.x}`, b.x, time, 30)); }
  if (seen(L.BUCKET, 30, 420)) theBucket(ctx, time);
  if (seen(L.TANK, 160, 300)) theTank(ctx, map, time);
  if (seen(L.GAUGE, 40)) theGauge(ctx, time);
  if (seen(L.BED, 120)) theBed(ctx, map, time);
  if (seen(L.WORKS, 170)) theWorks(ctx, time);
  if (seen(L.CABINET, 100)) stand(ctx, T.cabinet(), L.CABINET.x, L.CABINET.y);
  if (seen(L.STREET, 100)) stand(ctx, T.street(), L.STREET.x, L.STREET.y);
  if (seen(L.SUNFLOWERS, 110)) theSunflowers(ctx, map, time);
  if (seen(L.EMPTIES, 110)) { stand(ctx, T.empties(), L.EMPTIES.x, L.EMPTIES.y); const r = 1.2 * Math.sin(time * 0.8); at(ctx, T.onebottle(), L.EMPTIES.x + 88 + 9 * r, L.EMPTIES.y - 6, 0); dot(ctx, L.EMPTIES.x + 88 + 9 * r + 7 * Math.sin(time * 0.8 - 0.5), L.EMPTIES.y - 3.6, 4.6, 2, rgba(GOLD[2], 0.95)); }
  if (seen(L.OURS, 80)) stand(ctx, T.ours(), L.OURS.x, L.OURS.y);
  if (seen(L.BORROWED, 130)) { const { x, y } = L.BORROWED; stand(ctx, T.borrowed(), x, y); at(ctx, T.beacon(), x + T.BEACON[0], y + T.BEACON[1]); }
  if (L.LAKE && see(L.LAKE.x1 - 10, L.LAKE.x2 + 10) && cam.y + 400 > L.LAKE.y - 80) theLake(ctx, map, cam, width, time);
  ctx.restore();
}
// loose crystals along the floors, clear of everything that stands there
const SPRIGS = { key: null, list: [] };
function sprigs(ctx, see, cam, dark) {
  if (SPRIGS.key !== L.key) {
    const bar = [...[L.FUNNEL, L.CANDLES, L.ORGAN, L.SHADOW, L.TANK, L.BED, L.WORKS, L.CABINET, L.STREET, L.SUNFLOWERS, L.EMPTIES, L.OURS, L.BORROWED, L.TUB, L.LOUNGER, L.BATS].filter(Boolean).map((o) => [o.x, o.y, 150]), ...L.SKIES.map((o) => [o.x, o.y, 60]), ...L.BOARDS.map((o) => [o.x, o.y, 60]), ...[L.GAUGE, L.BUCKET].filter(Boolean).map((o) => [o.x, o.y, 50]), ...Object.values(L.DOORS).map((o) => [o.x, o.y, 100]), ...L.NODES.map((o) => [o.x, o.y, 46]), ...[...L.LADDERS, ...L.PLUGS].flatMap((r) => [[r.x, r.top, 34], [r.x, r.bottom, 34]]), ...L.LAMPS.filter((l) => l.art === 'post').map((l) => [l.x, L.groundY(l.x), 40])];
    const free = (x, y) => !bar.some(([a, b, r]) => Math.abs(a - x) < r && Math.abs(b - y) < 60);
    const list = [];
    for (const p of L.SHELVES) for (let x = p.x + 40; x < p.x1 - 34; x += 74) { const q = x + 30 * hash(x + p.y); if (hash(x * 0.7 + p.y) > 0.4 && free(q, p.y)) list.push({ x: q, y: p.y, k: Math.floor(hash(x * 1.3) * T.SPRIGS) }); }
    for (let x = 40; x < L.WIDTH - 40; x += 88) { const q = x + 40 * hash(x); const y = L.groundY(q); if (Math.abs(y - L.groundY(q + 14)) < 2 && Math.abs(y - L.groundY(q - 14)) < 2 && !(L.LAKE && q > L.LAKE.x1 - 70 && q < L.LAKE.x2 + 24) && hash(x * 2.1) > 0.3 && free(q, y)) list.push({ x: q, y, k: Math.floor(hash(x * 3.3) * T.SPRIGS) }); }
    Object.assign(SPRIGS, { key: L.key, list });
  }
  for (const s of SPRIGS.list) if (see(s.x - 30, s.x + 30) && seeY(cam, s.y - 50, s.y)) { if (dark) at(ctx, T.sprig(s.k, true), s.x, s.y); else { stand(ctx, T.sprig(s.k, false), s.x, s.y); const q = M.live?.you; const n = q && Math.abs(q.y - s.y) < 40 ? Math.max(0, 1 - Math.abs(q.x - s.x) / 70) : 0; const u = Math.max(pass(s.x, s.y - 12), toward(M, `sp${Math.round(s.x)}:${s.y}`, n, NOW, 2.6)); if (u > 0.02) { ctx.save(); ctx.globalAlpha *= 0.85 * u; at(ctx, T.sprig(s.k, true), s.x, s.y); ctx.restore(); glow(ctx, s.x, s.y - 16, 46, '#ffffff', 0.5 * u); } } }
}
function theDoor(ctx, map, d, time) {
  if (d.kind === 'oldthrone') {
    stand(ctx, T.oldthrone(), d.x, d.y);
    at(ctx, T.plate(d.label), d.x, d.y - 92);
    at(ctx, T.note(), d.x + 2, d.y - 62, 0.05 * Math.sin(time * 1.1) + 0.2 * brush(map, 'note', d.x, time, 40));
    return;
  }
  if (d.kind === 'darkdoor' || d.kind === 'darkthrone') {
    stand(ctx, T.darkdoor(), d.x, d.y);
    at(ctx, T.plate(d.label), d.x, d.y - 136);
    const [wx, wy] = [d.x, d.y + T.DARK.win[1]]; const a = Math.max(litAt(d.y), live(map, time).v.star ? 1 : 0);
    if (a > 0.01) { dot(ctx, wx, wy, T.DARK.r - 1, T.DARK.r - 1, rgba('#fff4c4', a)); dot(ctx, wx, wy, 8, 8, rgba('#ffffff', a)); line(ctx, [[wx, wy - 12], [wx, wy + 12]], rgba('#a8703c', a), 2); line(ctx, [[wx - 12, wy], [wx + 12, wy]], rgba('#a8703c', a), 2); }
    return;
  }
  stand(ctx, T.geodoor(d.peek), d.x, d.y);
  at(ctx, T.plate(d.label), d.x, d.y - 112);
  if (d.peek === 'springs') steam(ctx, d.x, d.y - 24, time, { n: 4, rise: 50, speed: 0.22, r0: 4, r1: 9, a: 0.7, sway: 5 });
  for (let k = 0; k < 4; k++) { const q = mod(time * 0.5 + k * 0.27, 1); const a = Math.PI + (k + Math.floor(time * 0.5 + k * 0.27) * 1.7) * 1.1; star(ctx, d.x + Math.cos(a) * 42, d.y - 50 + Math.sin(a) * 52, 5 * Math.sin(q * Math.PI), 0.95); }
}
// ---------- the top ----------
function theFunnel(ctx, time) {
  const { x, y } = L.FUNNEL; const F = T.FUN;
  stand(ctx, T.funnel(), x, y);
  const a = litAt(y - 100);
  if (a < 0.01) return;
  dot(ctx, x, y + F.y + 0.6, 55, 9, rgba(GOLD[2], a));
  for (let k = 0; k < 4; k++) { const u = mod(time * 0.55 + k / 4, 1); ctx.strokeStyle = rgba(k % 2 ? '#ffffff' : GOLD[1], a * Math.sin(u * Math.PI)); ctx.lineWidth = 2.6 * (1 - u * 0.5); ctx.beginPath(); ctx.ellipse(x, y + F.y + 1 + 2 * u, 54 * (1 - u), 8.6 * (1 - u), 0, time * 3 + k, time * 3 + k + 4.2); ctx.stroke(); }
  glow(ctx, x, y + F.y, 96, '#fff0b0', 0.6 * a, 44);
}
function theLounger(ctx, map, time) {
  const { x, y } = L.LOUNGER;
  stand(ctx, T.parapole(), x + T.PARA.x, y);
  stand(ctx, T.lounger(), x, y);
  // its parasol, going round
  const [px, py] = [x + T.PARA.x, y + T.PARA.y];
  const N = 8; const r = 44;
  const edge = (a) => [px + Math.sin(a) * r, py + 4 + Math.cos(a) * 5];
  ctx.save(); ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(px - r - 1, py + 4); ctx.quadraticCurveTo(px - r * 0.7, py - 24, px, py - 26); ctx.quadraticCurveTo(px + r * 0.7, py - 24, px + r + 1, py + 4); ctx.quadraticCurveTo(px, py + 13, px - r - 1, py + 4); ctx.closePath();
  ctx.strokeStyle = '#b87890'; ctx.lineWidth = 2.8; ctx.stroke(); ctx.fillStyle = '#fff6e4'; ctx.fill(); ctx.clip();
  for (let k = 0; k < N; k++) { const a0 = time * 0.35 + (k / N) * TAU; const a1 = a0 + TAU / N; if (Math.cos((a0 + a1) / 2) < -0.35 || k % 2) continue; const [p, q] = [edge(a0), edge(a1)]; ctx.fillStyle = '#ff8ca8'; ctx.beginPath(); ctx.moveTo(px, py - 27); ctx.quadraticCurveTo((px + p[0]) / 2 + (p[0] - px) * 0.28, py - 18, p[0], p[1] + 8); ctx.lineTo(q[0], q[1] + 8); ctx.quadraticCurveTo((px + q[0]) / 2 + (q[0] - px) * 0.28, py - 18, px, py - 27); ctx.fill(); }
  ctx.fillStyle = 'rgba(60,40,110,0.2)'; ctx.beginPath(); ctx.ellipse(px, py + 9, r, 8, 0, 0, TAU); ctx.fill();
  ctx.restore();
  dot(ctx, px, py - 28, 3, 3, BRASS[3]); dot(ctx, px, py - 28, 2.2, 2.2, BRASS[1]);
}
function theTub(ctx, map, time) {
  const { x, y } = L.TUB; const a = litAt(y); const t = y + T.TUB.rim; const C = GOLD;
  const fill = t - 4 + 22 * (1 - a);
  if (a > 0.02) {
    // it stands a little over the rim, which is how he likes it
    ctx.fillStyle = rgba(C[2], a); ctx.beginPath(); ctx.moveTo(x - 48, t + 8); for (let q = -48; q <= 48; q += 6) ctx.lineTo(x + q, fill + 1.6 * Math.sin(q * 0.12 + time * 2.4)); ctx.lineTo(x + 48, t + 8); ctx.fill();
    ctx.fillStyle = rgba(C[1], a); ctx.beginPath(); ctx.moveTo(x - 48, fill + 4); for (let q = -48; q <= 48; q += 6) ctx.lineTo(x + q, fill - 0.6 + 1.6 * Math.sin(q * 0.12 + time * 2.4)); ctx.lineTo(x + 48, fill + 4); ctx.fill();
    const dx = 26 * Math.sin(time * 0.42); const flip = Math.cos(time * 0.42);
    ctx.save(); ctx.translate(x - 6 + dx, fill - 4 + 1.4 * Math.sin(time * 2.1)); ctx.rotate(0.07 * Math.sin(time * 1.7)); ctx.scale(Math.abs(flip) < 0.18 ? 0.18 * (flip < 0 ? 1 : -1) : -flip > 0 ? Math.min(1, -flip * 2) : -Math.min(1, flip * 2), 1); at(ctx, T.tubduck(), 0, 0); ctx.restore();
    for (let k = 0; k < 9; k++) { const q = mod(time * 0.3 + k / 9, 1); dot(ctx, x - 40 + 80 * hash(k * 2.3) + 4 * Math.sin(q * 7 + k), fill - 2 - 46 * q, 2.2 + 3 * hash(k), 2.2 + 3 * hash(k), rgba('#fffbe0', 0.8 * a * Math.sin(q * Math.PI))); }
    // the tap
    const [tx, ty] = [x + 42, t - 24]; line(ctx, [[tx, ty], [tx + 0.6 * Math.sin(time * 9), fill]], rgba(C[2], a), 5); line(ctx, [[tx - 0.8, ty], [tx - 0.8, fill]], rgba('#ffffff', 0.9 * a), 1.8);
  }
  at(ctx, T.tub(), x, y);
  if (a > 0.02) {
    for (const s of [-1, 1]) { const px = x + s * 49; line(ctx, [[px, t - 1], [px - s * 2, t + 15], [px - s * 9, y - 14]], rgba(C[1], 0.95 * a), 3); for (let k = 0; k < 3; k++) { const u = mod(time * 0.9 + k / 3 + (s > 0 ? 0.15 : 0), 1); dot(ctx, px - s * (3 + 8 * u), lerp(t + 10, y - 2, u * u), 1.8, 2.6, rgba(C[1], a * (1 - u * 0.4))); } ringAt(ctx, px - s * 11, y - 1, mod(time * 0.9, 1), 13, 0.9 * a, '255,232,154'); }
    glow(ctx, x, t - 6, 92, '#ffd870', 0.42 * a, 60);
  }
}
// the sky shut up in a jar. It keeps, whatever happens to the pipes
const SKYJ = { DAWN: ['#7c8ce0', '#ffb4b8', '#ffe6b4', '#ffd870', '#7c6cae'], NOON: ['#3c9cf4', '#8cd4ff', '#e8fbff', '#fff4b0', '#6cc088'], DUSK: ['#2c2c70', '#8a4c9c', '#ff9c7c', '#ffb454', '#46386e'] };
function theSky(ctx, k, time) {
  const c = SKYJ[k.say] ?? SKYJ.NOON; const J = T.JAR; const [x, y] = [k.x, k.y];
  ctx.save();
  ctx.beginPath(); cr([[-9, J.top + 8], [-26, J.top + 16], [-35, J.top + 40], [-35, -44], [-31, J.foot], [31, J.foot], [35, -44], [35, J.top + 40], [26, J.top + 16], [9, J.top + 8]], false, 7).forEach(([a, b], i) => ctx[i ? 'lineTo' : 'moveTo'](x + a, y + b)); ctx.closePath(); ctx.clip();
  const g = ctx.createLinearGradient(0, y + J.top, 0, y + J.foot); c.slice(0, 3).forEach((q, i) => g.addColorStop(i / 2.4, q)); ctx.fillStyle = g; ctx.fillRect(x - 40, y + J.top, 80, 100);
  const sy = k.say === 'NOON' ? y - 84 + 2 * Math.sin(time * 0.5) : y - 46 + 4 * Math.sin(time * 0.4) * (k.say === 'DAWN' ? -1 : 1);
  glow(ctx, x + 6, sy, 34, c[3], 0.9); dot(ctx, x + 6, sy, 8, 8, '#fffbe4');
  if (k.say === 'DUSK') for (let n = 0; n < 7; n++) star(ctx, x - 28 + 56 * hash(n * 3), y - 100 + 30 * hash(n * 5), 2.6 * (0.6 + 0.4 * Math.sin(time * 2 + n * 2)), 0.95);
  for (let n = 0; n < 3; n++) { const cx = x - 60 + mod(n * 43 + 20 * hash(n + k.x) + time * 5, 120); const cy = y - 94 + mod(n * 17 + 9, 34); for (const [dx, r] of [[-7, 4], [0, 6], [8, 4.4]]) dot(ctx, cx + dx, cy, r * 1.3, r * 0.8, rgba(k.say === 'NOON' ? '#ffffff' : mixHex(c[2], '#ffffff', 0.4), 0.85)); }
  ctx.fillStyle = mixHex(c[4], c[2], 0.3); ctx.beginPath(); ctx.moveTo(x - 40, y - 20); for (let q = -40; q <= 40; q += 5) ctx.lineTo(x + q, y - 40 - 6 * Math.sin(q * 0.1 + 1)); ctx.lineTo(x + 40, y - 20); ctx.fill();
  ctx.fillStyle = c[4]; ctx.beginPath(); ctx.moveTo(x - 40, y - 20); for (let q = -40; q <= 40; q += 5) ctx.lineTo(x + q, y - 33 - 4 * Math.sin(q * 0.13 + 3)); ctx.lineTo(x + 40, y - 20); ctx.fill();
  if (k.say === 'DAWN') for (let n = 0; n < 3; n++) { const bx = x - 40 + mod(time * 9 + n * 12, 90); const f = 2.4 * Math.sin(time * 9 + n); line(ctx, [[bx - 4, y - 74 + n * 5 - f], [bx, y - 73 + n * 5], [bx + 4, y - 74 + n * 5 - f]], '#5c4c8c', 1.4); }
  ctx.restore();
}
function theBats(ctx, map, time, dark) {
  const { x, y } = L.BATS; const w = 230; const py = y - 168;
  if (dark) return;
  for (const s of [14, w - 14]) { const ry = R.roofY(x - w / 2 + s, L.CRACK, ROOF) - 5; line(ctx, [[x - w / 2 + s, ry], [x - w / 2 + s, py - 50]], BRASS[3], 2.9); line(ctx, [[x - w / 2 + s, ry], [x - w / 2 + s, py - 50]], BRASS[2], 1.5); }
  at(ctx, T.perch(w), x - w / 2, py);
  at(ctx, T.hush(), x, py + 8, 0.05 * Math.sin(time * 0.9));
  const awake = darkAt(y) > 0.5;
  for (let k = 0; k < 4; k++) { const bx = x - 94 + [8, 38, 152, 182][k]; if (awake && !live(map, time).v.gone) continue; at(ctx, T.bat(k), bx, py - 2, 0.04 * Math.sin(time * 0.8 + k * 1.7) + 0.1 * brush(map, `bat${k}`, bx, time, 20) + [0.05, -0.04, -0.07, 0.05][k] + 0.06 * pass(bx, py) * Math.sin(time * 5 + k), [0.96, 1.08, 0.86, 1.02][k]); if (k === 1 || k === 3) { const u = mod(time * 0.35 + k * 0.2, 1); line(ctx, [[bx + 12 + 8 * u, py + 22 - 24 * u], [bx + 17 + 9 * u, py + 22 - 24 * u], [bx + 12 + 8 * u, py + 28 - 24 * u], [bx + 17 + 9 * u, py + 28 - 24 * u]], rgba('#ffffff', 0.95 * Math.sin(u * Math.PI)), 1.5); } }
}
// a bat going by, side on: the far wing, its furry body and one big ear, the near wing with the fingers in it. `f` its beat
function aBat(ctx, x, y, r, f, d, c) {
  const C = [['#dcc8f4', '#a88cd4', '#7c64ac'], ['#c8d4fc', '#8ca0dc', '#6474b4'], ['#f0c8e0', '#c08cb8', '#906494']][c % 3];
  const up = Math.sin(f); const fold = 0.5 + 0.5 * Math.cos(f); // (they fold a little coming up and open going down)
  const wing = (o, q) => {
    const tx = -7 - 5 * fold + o; const ty = -15 * up - 2; const wx = 4 + o; const wy = -8.5 * up - 4;
    const p = new Path2D(); p.moveTo(3 + o, -2); p.quadraticCurveTo(wx + 2, wy * 0.7 - 1, wx, wy); p.quadraticCurveTo(-1 + o, (wy + ty) / 2 - 3, tx, ty);
    p.quadraticCurveTo(tx + 2.4, ty * 0.6 + 2, tx - 1, ty * 0.45 + 3); p.quadraticCurveTo(-7 + o, 2.4 + ty * 0.15, -8 + o, 4); p.quadraticCurveTo(-3 + o, 2, 3 + o, -2); p.closePath();
    ctx.fillStyle = q; ctx.fill(p); return [wx, wy, tx, ty];
  };
  ctx.save(); ctx.translate(x, y - 2.4 * up); ctx.scale(d * r, r); ctx.rotate(-0.12);
  wing(3, C[2]);
  ctx.fillStyle = C[1]; ctx.beginPath(); ctx.moveTo(6, -4); ctx.quadraticCurveTo(-4, -5.4, -11, 1.4); ctx.quadraticCurveTo(-5, 5, 5, 3.6); ctx.fill();
  for (const [a, b, e] of [[6.4, -5, C[2]], [9, -4.6, C[1]]]) { ctx.fillStyle = e; ctx.beginPath(); ctx.moveTo(a - 2.2, b + 1.4); ctx.quadraticCurveTo(a - 5, b - 5, a - 2.8, b - 8.6); ctx.quadraticCurveTo(a + 1.2, b - 5, a + 1.8, b + 1.4); ctx.fill(); }
  dot(ctx, 8.4, -1.8, 5, 4.5, C[1]); dot(ctx, 11.8, -0.4, 2.6, 2, C[0]); dot(ctx, 14, -0.9, 0.8, 0.7, C[2]); dot(ctx, 10, -2.7, 0.95, 1.2, '#2c2c58'); dot(ctx, 10.3, -3.1, 0.4, 0.4, '#ffffff'); dot(ctx, 4, 0.4, 4, 3.4, C[0]);
  const [wx, wy, tx, ty] = wing(0, C[1]);
  line(ctx, [[3, -2], [wx, wy], [tx, ty]], C[0], 1.3); line(ctx, [[wx, wy], [tx + 1, ty * 0.45 + 2.6]], rgba(C[0], 0.7), 0.8); line(ctx, [[wx, wy], [-7, 3.4]], rgba(C[0], 0.7), 0.8);
  ctx.restore();
}
// ---------- the upper works ----------
// the organ plays by itself: each pipe's colour up and down as if somebody was leaning on it
const tune = (i, time) => 0.5 + 0.28 * Math.sin(time * 1.7 + i * 0.9) + 0.2 * Math.sin(time * 3.1 - i * 1.7);
function theOrgan(ctx, map, time) {
  const { x, y } = L.ORGAN; const a = litAt(y - 60); const you = map.live?.you;
  at(ctx, T.organBack(), x, y);
  T.ORG.forEach(([dx, h, c], i) => {
    const C = LIGHT[c]; const by = y - 24; const hn = you && Math.abs(you.y - y) < 60 ? Math.max(0, 1 - Math.abs(you.x - x - dx) / 26) : 0;
    const u = clamp(tune(i, time) * 0.86 + 0.5 * hn + 0.5 * pass(x + dx, y - 60), 0.06, 0.96) * a; const top = by - (h - 32) * u;
    if (a < 0.02) return;
    ctx.fillStyle = rgba(C[2], 0.95 * a); ctx.beginPath(); ctx.roundRect(x + dx - 6.6, top, 13.2, by - top, 5); ctx.fill();
    ctx.fillStyle = rgba(C[1], 0.95 * a); ctx.beginPath(); ctx.roundRect(x + dx - 4.4, top + 2, 4.6, Math.max(2, by - top - 4), 2.3); ctx.fill();
    dot(ctx, x + dx, top + 3, 5.4, 2.6, rgba('#ffffff', 0.95 * a));
    // a puff of it out of the top
    for (let k = 0; k < 2; k++) { const q = mod(time * 0.5 + i * 0.37 + k * 0.5, 1); dot(ctx, x + dx + 5 * Math.sin(q * 5 + i), y - h - 4 - 40 * q, (1.6 + 3 * q) * (0.6 + 0.6 * hn), (1.6 + 3 * q) * (0.6 + 0.6 * hn), rgba(C[1], 0.85 * a * u * Math.sin(q * Math.PI))); }
  });
  stand(ctx, T.organFront(), x, y);
  if (a > 0.02) for (let k = 0; k < 5; k++) { const q = mod(time * 0.7 + k / 5, 1); const c = LIGHT[['rose', 'gold', 'mint', 'aqua', 'violet'][k]]; line(ctx, [[x + (k - 2) * 2, y - 24], [x + (k - 2) * 20, y - 36 - 8 * Math.abs(Math.sin(time * 2 + k))]], rgba(c[1], 0.75 * a * (0.5 + 0.5 * Math.sin(q * Math.PI))), 2.4); }
}
const ballY = () => L.BALL.y - 134;
function theBall(ctx, map, time) {
  const { x } = L.BALL; const y = ballY(); const r = T.BALLR; const top = hook({ x, y });
  const a = litAt(y);
  line(ctx, [[x, top], [x, y - r - 12]], BRASS[3], 3.1); line(ctx, [[x, top], [x, y - r - 12]], BRASS[2], 1.6);
  ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.clip(); ctx.fillStyle = '#3c5c84'; ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
  for (let j = 0; j < 8; j++) {
    const [v0, v1] = [(j / 8) * Math.PI, ((j + 1) / 8) * Math.PI]; const [y0, y1] = [y - r * Math.cos(v0), y - r * Math.cos(v1)]; const n = Math.max(6, Math.round(16 * Math.sin((v0 + v1) / 2)));
    for (let i = 0; i < n; i++) { const p = (i / n) * TAU + time * 0.5; const q = p + (TAU / n) * 0.9; if (Math.cos((p + q) / 2) < 0.02) continue; const R0 = r * Math.sin((v0 + v1) / 2); const [x0, x1] = [x + R0 * Math.sin(p), x + R0 * Math.sin(q)]; const f = 0.5 + 0.5 * Math.sin(i * 2.4 + j * 1.9 + time * 0.5 * n * 0.3); const c = LIGHT[KINDS[(i * 3 + j * 5) % 6]]; ctx.fillStyle = f > 0.86 ? '#ffffff' : mixHex(mixHex('#587ca4', c[1], 0.3 + 0.6 * f), '#22345c', (1 - a) * 0.6); ctx.fillRect(x0, y0 + 0.7, Math.max(0.8, x1 - x0), y1 - y0 - 1.4); }
  }
  ctx.restore();
  at(ctx, T.ballshade(), x, y); at(ctx, T.ballcap(), x, y - r - 2);
}
// something terrible, on the wall. Every so often the lamp's knocked and you see what it is
export const THING = { every: 13, shown: 3.4 };
const honest = (time) => { const u = mod(time, THING.every); return u < THING.every - THING.shown ? 0 : ease((u - (THING.every - THING.shown)) / 0.5) * (1 - ease((u - THING.every + 0.6) / 0.5)); };
function theThing(ctx, map, time) {
  const { x, y } = L.SHADOW; const a = litAt(y); const [x0, y0, x1] = T.SHADE.slab;
  at(ctx, T.shadeslab(), x, y);
  const k = honest(time);
  if (a > 0.02) {
    ctx.save(); ctx.beginPath(); ctx.moveTo(x - 66, y); ctx.lineTo(x - 68, y - 118); ctx.lineTo(x - 51, y - 146); ctx.lineTo(x - 20, y - 156); ctx.lineTo(x + 15, y - 148); ctx.lineTo(x + 28, y - 116); ctx.lineTo(x + 26, y); ctx.closePath(); ctx.clip();
    const g = ctx.createRadialGradient(x - 16, y - 72, 6, x - 16, y - 72, 92); g.addColorStop(0, rgba('#fffbe0', 0.9 * a)); g.addColorStop(0.7, rgba('#ffe49c', 0.5 * a)); g.addColorStop(1, rgba('#ffe49c', 0)); ctx.fillStyle = g; ctx.fillRect(x + x0 - 10, y + y0 - 20, x1 - x0 + 30, 170);
    const b = 1 + 0.04 * Math.sin(time * 1.6); const c = '#57505f'; // (one flat colour, let through as a whole: no darker patches where two bits of it meet)
    if (k < 0.98) {
      // teeth, horns, claws, the lot
      ctx.save(); ctx.globalAlpha *= (1 - k) * a; ctx.translate(x - 18 + 3 * Math.sin(time * 0.9), y - 4); ctx.scale(b, b + 0.03 * Math.sin(time * 2.3)); ctx.fillStyle = c;
      const jaw = 6 + 6 * Math.max(0, Math.sin(time * 1.9));
      ctx.beginPath(); ctx.moveTo(38, 4); ctx.bezierCurveTo(44, -40, 40, -70, 22, -84); ctx.bezierCurveTo(28, -104, 38, -112, 36, -132); ctx.bezierCurveTo(20, -124, 8, -112, 4, -96); ctx.bezierCurveTo(-4, -98, -10, -96, -14, -92); ctx.bezierCurveTo(-18, -106, -30, -114, -40, -116); ctx.bezierCurveTo(-36, -102, -36, -90, -30, -82);
      ctx.bezierCurveTo(-40, -76, -48, -70, -52, -62); for (let n = 0; n < 5; n++) { ctx.lineTo(-46 + n * 8, -50 - 1.4 * n); ctx.lineTo(-42 + n * 8, -62 + 0.6 * n); } ctx.lineTo(-10, -50); for (let n = 4; n >= 0; n--) { ctx.lineTo(-42 + n * 7, -42 + jaw * 0.5); ctx.lineTo(-45 + n * 7, -34 + jaw); }
      ctx.bezierCurveTo(-44, -22 + jaw, -24, -20, -18, -16); ctx.bezierCurveTo(-30, -8, -34, -2, -36, 4); ctx.closePath(); ctx.fill();
      for (const [ax, ay, s] of [[30, -52, 1], [-18, -20, -1]]) for (let n = 0; n < 3; n++) { const q = -0.5 + n * 0.5 + 0.2 * Math.sin(time * 2.6); line(ctx, [[ax, ay], [ax + s * 16 * Math.cos(q), ay - 12 + 14 * Math.sin(q)], [ax + s * 24 * Math.cos(q), ay - 8 + 26 * Math.sin(q)]], c, 5 - n * 0.6); }
      ctx.fillStyle = '#fffbe0'; ctx.beginPath(); ctx.ellipse(-20, -72, 6.4, 3.2, 0.42, 0, TAU); ctx.fill(); ctx.restore();
    }
    if (k > 0.02) { ctx.save(); ctx.globalAlpha *= k * a; ctx.fillStyle = c; ctx.translate(x - 14, y - 46 + 1.4 * Math.sin(time * 3)); const s = 25; ctx.beginPath(); cr([[-s * 0.9, s * 0.1], [-s * 0.5, -s * 0.2], [s * 0.3, -s * 0.12], [s * 1.12, -s * 0.56], [s * 1.02, s * 0.3], [s * 0.4, s * 0.72], [-s * 0.5, s * 0.68]], true, 6).forEach(([a2, b2], i) => ctx[i ? 'lineTo' : 'moveTo'](a2, b2)); ctx.fill(); dot(ctx, -s * 0.52, -s * 0.66, s * 0.54, s * 0.5, c); ctx.beginPath(); ctx.moveTo(-s * 0.9, -s * 0.78); ctx.lineTo(-s * 1.5, -s * 0.62); ctx.lineTo(-s * 1.46, -s * 0.48); ctx.lineTo(-s * 0.9, -s * 0.42); ctx.fill(); ctx.restore(); }
    ctx.restore();
    // the lamp's own light, across to the wall
    ctx.fillStyle = rgba('#ffeaa4', 0.2 * a); ctx.beginPath(); ctx.moveTo(x + 70, y - 46); ctx.lineTo(x + 28, y - 120); ctx.lineTo(x + 28, y - 2); ctx.lineTo(x + 70, y - 26); ctx.fill();
  }
  ctx.save(); ctx.translate(x, y); if (k > 0.02 && k < 0.98) ctx.rotate(0.02 * Math.sin(time * 30)); stand(ctx, T.shadeset(), 0, 0); ctx.restore();
}
// ---------- the middle ----------
// a pipe that's never been right: a drop gathers, and falls a long way into a bucket
function theBucket(ctx, time) {
  const { x, y } = L.BUCKET; const p = L.PIPES.filter((q) => q.y < y && Math.abs(q.x - x) < 60).sort((a, b) => b.y - a.y)[0]; const a = litAt(y);
  stand(ctx, T.bucket(), x, y);
  const y0 = p ? p.y + 24 : y - 260; const C = LIGHT[p?.c ?? 'gold'];
  if (a < 0.02) return;
  for (const s of [0, 0.5]) { const u = mod(time * 0.62 + s, 1); if (u < 0.36) { const g = u / 0.36; dot(ctx, x, y0 + 3 * g, 1 + 2.4 * g, 1 + 3.4 * g, rgba(C[2], a)); } else { const q = (u - 0.36) / 0.64; const yy = lerp(y0 + 4, y - 22, q * q); dot(ctx, x, yy, 2.6, 4.4 + 2 * q, rgba(C[2], a)); dot(ctx, x - 0.8, yy - 1, 0.9, 1.8, rgba('#ffffff', a)); } if (u < 0.3) { ringAt(ctx, x, y - 20, u / 0.3, 12, a, '255,240,190'); for (const d of [-1, 1]) dot(ctx, x + d * (4 + 22 * u), y - 22 - 34 * u + 130 * u * u, 1.6, 1.6, rgba(C[1], a * (1 - u * 3))); } }
}
// how full the tank is: to the neck, or as far as the plug has let it down
const TANKL = lathePts(T.TANKP);
const tankFull = () => { const u = pulled(); if (live(M, NOW).v.gone) return 0; return u < 0.2 ? 1 : u < 4 ? 1 - ease((u - 0.2) / 3.4) : u < OUT.dark ? 0 : ease((u - OUT.dark - 0.8) / 2.8); };
function theTank(ctx, map, time) {
  const { x, y } = L.TANK; const full = tankFull();
  stand(ctx, T.tankBack(), x, y);
  if (full > 0.01) {
    const [top, bot] = [lerp(-40, -226, full), -32]; const rock = 3 + 5 * Math.sin(Math.min(1, pulled()) * Math.PI) * (pulled() < 4 ? 1 : 0);
    ctx.save(); ctx.beginPath(); TANKL.forEach(([w, q], i) => ctx[i ? 'lineTo' : 'moveTo'](x + w * 0.985, y + q)); ctx.closePath(); ctx.clip();
    const wave = (q, p) => y + top + rock * Math.sin(q * 0.03 + time * 1.7 + p) + 1.4 * Math.sin(q * 0.09 - time * 2.6);
    const body = (p, d) => { ctx.beginPath(); ctx.moveTo(x - 140, y + bot + 4); for (let q = -140; q <= 140; q += 10) ctx.lineTo(x + q, wave(q, p) + d); ctx.lineTo(x + 140, y + bot + 4); ctx.fill(); };
    ctx.fillStyle = GOLD[1]; body(1.2, -3);
    const g = ctx.createLinearGradient(0, y + top, 0, y + bot); g.addColorStop(0, '#ffe684'); g.addColorStop(0.5, '#ffc44c'); g.addColorStop(1, '#f08c3c'); ctx.fillStyle = g; body(0, 0);
    // long slow currents of brighter light, right across it, going up
    for (let k = 0; k < 4; k++) { const u = mod(time * 0.05 + k / 4, 1); const cy = y + lerp(bot - 6, top + 10, u); const up = (i) => cy + 9 * Math.sin(i * 0.2 + time * 0.5 + k * 2) + 4 * Math.sin(i * 0.43 - time * 0.3 + k); const th = (i) => (7 + 4 * Math.sin(k * 3)) * (0.5 + 0.5 * Math.sin(i * 0.26 + time * 0.35 + k * 1.7)); ctx.fillStyle = rgba(k % 2 ? '#fff6c0' : '#ffec9c', 0.5 * Math.sin(u * Math.PI)); ctx.beginPath(); for (let i = 0; i <= 28; i++) ctx[i ? 'lineTo' : 'moveTo'](x - 140 + i * 10, up(i)); for (let i = 28; i >= 0; i--) ctx.lineTo(x - 140 + i * 10, up(i) + th(i)); ctx.fill(); }
    for (let k = 0; k < 7; k++) { const u = mod(time * (0.12 + 0.08 * hash(k)) + hash(k * 3), 1); const by = y + lerp(bot, top + 3, u); dot(ctx, x + (hash(k * 7) - 0.5) * 190 + 4 * Math.sin(u * 12 + k), by, 1.6 + 2.6 * hash(k), 1.6 + 2.6 * hash(k), rgba('#fffbe0', 0.9 * Math.min(1, u * 6, (1 - u) * 8))); }
    if (pulled() < 4) { const u = pulled(); for (let k = 0; k < 5; k++) { const q = mod(u * 1.1 + k / 5, 1); ctx.strokeStyle = rgba('#fff6c0', 0.9 * (1 - q)); ctx.lineWidth = 2.4; ctx.beginPath(); ctx.ellipse(x, y + bot - 10 - 18 * (1 - q), 46 * (1 - q), 9 * (1 - q), 0, u * 7 + k, u * 7 + k + 4.4); ctx.stroke(); } }
    line(ctx, Array.from({ length: 29 }, (_, i) => [x - 140 + i * 10, wave(-140 + i * 10, 0)]), rgba('#ffffff', 0.95), 2.2);
    ctx.restore();
  }
  stand(ctx, T.tankFront(), x, y);
}
function theGauge(ctx, time) {
  const { x, y } = L.GAUGE; const G = T.GAUGE;
  stand(ctx, T.gauge(), x, y);
  const v = toward(M, 'gauge', litAt(y), time, 0.9);
  const a = lerp(-2.56, -0.6, v) + 0.04 * Math.sin(time * 9) + (v < 0.1 ? 0.1 * Math.sin(time * 31) : 0);
  line(ctx, [[x - Math.cos(a) * 4, y + G.y - Math.sin(a) * 4], [x + Math.cos(a) * 18, y + G.y + Math.sin(a) * 18]], '#a83c5c', 2.4); line(ctx, [[x, y + G.y], [x + Math.cos(a) * 16, y + G.y + Math.sin(a) * 16]], '#e8506c', 1.4);
  dot(ctx, x, y + G.y, 3, 3, BRASS[3]); dot(ctx, x, y + G.y, 2, 2, BRASS[1]);
  line(ctx, [[x - 14, y + G.y - 13], [x - 5, y + G.y - 18]], 'rgba(255,255,255,0.9)', 2);
}
// ---------- the lower works ----------
function theBed(ctx, map, time) {
  const { x, y } = L.BED; const B = T.BED;
  stand(ctx, T.bed(), x, y);
  stand(ctx, T.tallies(), x + 118, y);
  // the mobile, turning over his pillow
  const [mx, my] = [x + B.mobile[0], y + B.mobile[1]];
  line(ctx, [[mx, my - 10], [mx, my + 4]], INK, 1.8); dot(ctx, mx, my + 4, 2.6, 2.6, BRASS[2]);
  const parts = Array.from({ length: 4 }, (_, k) => { const a = time * 0.5 + (k * TAU) / 4; return { k, dx: 33 * Math.cos(a), z: Math.sin(a) }; }).sort((a, b) => a.z - b.z);
  for (const p of parts) { const ex = mx + p.dx; const ey = my + 6 + 2 * p.z; const sw = 3 * Math.sin(time * 1.3 + p.k); line(ctx, [[mx, my + 4], [ex, ey]], INK, 1.8); line(ctx, [[ex, ey], [ex + sw * 0.4, ey + 17 + 5 * (p.k % 2)]], INK, 1.1); at(ctx, T.mobilestar(p.k), ex + sw * 0.4, ey + 23 + 5 * (p.k % 2), 0.1 * sw, 0.86 + 0.14 * p.z); }
}
// one day after another: filled, its lid put on, off down the belt
export const STEP = 2.6;
export const lineAt = (time) => { const n = Math.floor(time / STEP); const u = time / STEP - n; return { n, u, go: ease((u - 0.62) / 0.38) }; };
function theWorks(ctx, time) {
  const { x, y } = L.WORKS; const W = T.LINE; const a = litAt(y);
  const v = live(M, NOW).v; const k0 = (v.line ??= { t: time, at: 0 }); const dt = clamp(time - k0.t, 0, 0.1); k0.t = time; k0.at += dt * (a > 0.5 ? 1 : 0);
  const { n, u, go } = lineAt(k0.at);
  stand(ctx, T.line(), x, y);
  for (let k = -3; k <= 3; k++) at(ctx, T.roller(), x + k * 46, y - 21.5, ((n + go) * W.each) / 6);
  const belt = y + W.belt;
  for (let k = -3; k <= 3; k++) if (Math.abs(k * 46 + mod((n + go) * W.each, 46) - 21) < W.w - 10) line(ctx, [[x + k * 46 + mod((n + go) * W.each, 46) - 23, belt], [x + k * 46 + mod((n + go) * W.each, 46) - 19, belt]], rgba('#8ca4b4', 0.8), 1.6);
  const bx = (i) => x + (i + go) * W.each; // i: how many places past the spout it is
  for (let i = -3; i <= 3; i++) {
    const px = bx(i); if (px < x - W.w + 10 || px > x + W.w - 10) continue;
    const d = T.DAYS[mod(n - i, 7)]; const C = d === 'SUN' ? GOLD : LIGHT[['violet', 'aqua', 'mint', 'rose', 'mint', 'aqua'][T.DAYS.indexOf(d)]];
    const f = i < 0 ? 0 : i === 0 ? ease((u - 0.08) / 0.46) : 1;
    if (f > 0.01) { const h = 29 * f; ctx.save(); ctx.beginPath(); ctx.roundRect(px - 11.6, belt - 1.6 - 30, 23.2, 30, 5); ctx.clip(); ctx.fillStyle = C[2]; ctx.fillRect(px - 12, belt - 1.6 - h, 24, h); ctx.fillStyle = C[1]; ctx.fillRect(px - 12, belt - 1.6 - h + 1 * Math.sin(time * 5), 24, 4); dot(ctx, px + 5 * Math.sin(time + i), belt - 8 - 12 * mod(time * 0.6 + i * 0.3, 1), 1.6, 1.6, 'rgba(255,255,255,0.9)'); ctx.restore(); glow(ctx, px, belt - 15, 30, C[1], 0.55 * f); }
    at(ctx, T.bottle(d), px, belt - 0.5);
    const capped = i > 1 || (i === 1 && u > 0.34); if (capped) at(ctx, T.lid(), px, belt - 36);
  }
  const fill = u > 0.08 && u < 0.56 ? 1 : 0;
  if (fill && a > 0.5) { line(ctx, [[x, y + W.spout[1]], [x, belt - 8]], GOLD[2], 5); line(ctx, [[x - 0.8, y + W.spout[1]], [x - 0.8, belt - 8]], '#ffffff', 2); glow(ctx, x, y + W.spout[1], 26, '#ffe89a', 0.8); }
  const down = u < 0.5 ? Math.sin(clamp((u - 0.16) / 0.34, 0, 1) * Math.PI) : 0;
  at(ctx, T.ram(), x + W.each, y + W.lid[1] + 10 + 18 * down);
  if (u > 0.33 && u < 0.5) for (let k = 0; k < 5; k++) { const q = (u - 0.33) / 0.17; const g = Math.PI + (k / 4) * Math.PI; star(ctx, x + W.each + Math.cos(g) * (9 + 14 * q), belt - 38 + Math.sin(g) * 10 * q, 4 * (1 - q), 1); }
}
// ---------- the bottom ----------
// sunflowers look for the light: the lamp over them, or you. With none to look at they look at each other
function theSunflowers(ctx, map, time) {
  const { x, y } = L.SUNFLOWERS; const you = map.live?.you; const a = litAt(y);
  stand(ctx, T.planter(), x, y);
  T.SUNS.forEach(([dx, h], i) => {
    const sx = x + dx; const close = you && Math.abs(you.x - sx) < 220 && Math.abs(you.y - y) < 130;
    const want = a < 0.5 ? (i % 2 ? -0.8 : 0.8) : close ? clamp((you.x - sx) / 70, -1, 1) : 0.7 * Math.sin(time * 0.35 + i * 0.4);
    const d = toward(map, `sun${i}`, want, time, 1.5); const sag = toward(map, `sag${i}`, a < 0.5 ? 1 : 0, time, 0.8);
    const tx = sx + 7 * d + 2 * Math.sin(time * 0.9 + i); const ty = y - 16 - h * (1 - 0.14 * sag);
    const l = cr([[sx, y - 15], [sx - 4 * d, lerp(y - 16, ty, 0.5)], [tx, ty]], false, 6);
    line(ctx, l, '#2f7c58', 4.8); line(ctx, l, '#48a866', 3.4); line(ctx, l.map(([a2, b]) => [a2 - 0.9, b]), '#8cd87c', 1);
    for (const s of [-1, 1]) { const q = l[Math.floor(l.length * (s < 0 ? 0.35 : 0.55))]; ctx.save(); ctx.translate(q[0], q[1]); ctx.scale(s, 1); ctx.rotate(0.1 * Math.sin(time * 1.1 + i + s) + 0.3 * sag); at(ctx, T.sunleaf(), 0, 0); ctx.restore(); }
    ctx.save(); ctx.translate(tx + 4 * d, ty - 2 + 5 * sag); ctx.rotate(0.34 * d + 0.05 * Math.sin(time * 1.3 + i)); ctx.scale((1 - 0.3 * Math.abs(d)) * (0.86 + 0.1 * (i % 2)), 0.86 + 0.1 * (i % 2)); at(ctx, T.sunhead(), 0, 0); ctx.restore();
  });
}
const bedPath = (ctx, d = 0) => { const K = L.LAKE; ctx.beginPath(); ctx.moveTo(K.x1 - 4, K.y + d); for (let x = K.x1; x <= K.x2; x += 8) ctx.lineTo(x, L.groundY(x) + 3); ctx.lineTo(K.x2 + 4, K.y + d); ctx.closePath(); };
// the lake, lit from under by the pipe that empties into it
function theLake(ctx, map, cam, width, time) {
  const K = L.LAKE; const a = litAt(K.y); const F = L.FOUNTAIN;
  ctx.save();
  bedPath(ctx); ctx.clip();
  const g = ctx.createLinearGradient(0, K.y, 0, K.y + 46); g.addColorStop(0, mixHex('#2c6ca0', '#7ce4f8', a)); g.addColorStop(1, mixHex('#1c3c78', '#2c9cd0', a)); ctx.fillStyle = g; ctx.fillRect(K.x1 - 10, K.y - 2, K.x2 - K.x1 + 20, 60);
  if (F) glow(ctx, F.x, K.y + 30, 260, '#e8ffff', 0.9 * a, 60);
  // ripples of light over the bed
  for (let k = Math.floor((cam.x - 40) / 54); k * 54 < cam.x + width + 40; k++) { const x = k * 54 + 16 * Math.sin(time * 0.6 + k * 2); if (x < K.x1 || x > K.x2) continue; const y = K.y + 14 + 20 * hash(k); line(ctx, cr([[x - 20, y], [x - 8, y - 3 + 2 * Math.sin(time * 1.4 + k)], [x + 6, y + 1], [x + 20, y - 2]], false, 4), rgba('#eaffff', (0.4 + 0.25 * Math.sin(time * 1.1 + k)) * (0.4 + 0.6 * a)), 2); }
  ctx.restore();
  if (F && a > 0.02) {
    // where it comes up: light, thrown about like water
    const [x, y] = [F.x, K.y];
    for (let k = 0; k < 30; k++) { const u = mod(time * (0.62 + 0.14 * hash(k)) + hash(k * 2.7), 1); const s = (hash(k * 4.3) - 0.5) * 2; const h = 74 * (0.5 + 0.5 * hash(k * 6.1)) * (1 - 0.35 * Math.abs(s)); const C = LIGHT.aqua; dot(ctx, x + s * 54 * u, y - 4 * h * u * (1 - u), 3.2 * (1 - 0.5 * u), 3.8 * (1 - 0.5 * u), rgba(k % 3 === 0 ? '#ffffff' : C[k % 2 ? 1 : 2], a * Math.min(1, (1 - u) * 5))); }
    for (let k = -2; k <= 2; k++) { const l = Array.from({ length: 11 }, (_, i) => { const u = i / 10; return [x + k * 15 * u + 1.5 * Math.sin(time * 7 + i + k), y - (62 - 9 * Math.abs(k)) * 4 * u * (1 - u) * (0.94 + 0.06 * Math.sin(time * 5 + k))]; }); line(ctx, l, rgba(LIGHT.aqua[1], 0.85 * a), 4.4 - Math.abs(k) * 0.6); line(ctx, l, rgba('#ffffff', 0.9 * a), 1.6); }
    for (const q of [0, 0.33, 0.66]) ringAt(ctx, x, y, mod(time * 0.6 + q, 1), 90, 0.95 * a);
    glow(ctx, x, y - 30, 110, '#c8fbff', 0.6 * a, 80);
  }
  skin(ctx, map, cam, width, time, 1);
}
function skin(ctx, map, cam, width, time, a) {
  const K = L.LAKE; const [x0, x1] = [Math.max(K.x1 - 2, cam.x - 10), Math.min(K.x2 + 2, cam.x + width + 10)];
  if (x1 <= x0) return;
  const l = []; for (let x = x0; x <= x1; x += 9) l.push([x, K.y + 1.1 * Math.sin(x * 0.05 + time * 1.5) + 0.8 * Math.sin(x * 0.11 - time * 2.1)]);
  line(ctx, l, rgba('#f0ffff', 0.95 * a), 2.2);
  for (let k = Math.floor(x0 / 70); k * 70 < x1; k++) { const x = k * 70 + 20 * hash(k); const u = mod(time * 0.5 + hash(k * 3), 1); if (x > x0 && x < x1) star(ctx, x, K.y + 1, (4.4 + 6 * pass(x, K.y)) * Math.sin(u * Math.PI), 0.95 * a); }
}

// ---------- light, dark, and what's loose in the air ----------
// everything that shines by itself, `a` how dark it is: `lo`..`hi` the heights to bother with
// every sign in sight: where its foot is, what it says, how wide
const signOf = (x, y, s, w) => ({ x, y, s, w: w ?? Math.max(...s[0].map((r) => r.length)) * s[3] * 0.78 + 24 });
function signsHere(see) {
  const out = Object.values(L.DOORS).map((d) => signOf(d.x, d.y - (d.kind === 'oldthrone' ? 92 : d.kind === 'geode' ? 112 : 136), T.plateRows(d.label)));
  for (const b of L.BOARDS) out.push(signOf(b.x, b.y, T.SAYS.board(b.say), 98));
  for (const [o, k] of [[L.CANDLES, 'candles'], [L.OURS, 'ours'], [L.BORROWED, 'borrowed']]) if (o) out.push(signOf(o.x, o.y, T.SAYS[k]));
  if (L.BATS) out.push(signOf(L.BATS.x, L.BATS.y - 160, T.SAYS.hush));
  return out.filter((q) => see(q.x - 60, q.x + 60, q.y + q.s[1], q.y + q.s[2]));
}
// only what's behind the floors and the big things: each cut out of where you may draw
function behindAll(ctx, cam, width) {
  const out = (path) => { ctx.beginPath(); ctx.rect(cam.x - 50, cam.y - 50, width + 100, 500); path(); ctx.clip('evenodd'); };
  const poly = (l) => { l.forEach(([x, y], i) => ctx[i ? 'lineTo' : 'moveTo'](x, y)); ctx.closePath(); };
  const see = (x0, x1, y0, y1) => vis(cam, width, x0, x1) && seeY(cam, y0, y1);
  if (cam.y + 400 > L.GY - 80) out(() => { const l = [[cam.x - 60, cam.y + 470]]; for (let x = cam.x - 60; x <= cam.x + width + 60; x += 10) l.push([x, (L.LAKE && x > L.LAKE.x1 && x < L.LAKE.x2 ? L.LAKE.y : L.groundY(x)) + 1]); l.push([cam.x + width + 60, cam.y + 470]); poly(l); });
  for (const p of L.SHELVES) if (see(p.x - 20, p.x1 + 20, p.y, p.y + R.DEEP)) out(() => { const l = [[p.x, p.y], [p.x1, p.y]]; for (let x = p.w; x >= 0; x -= 16) l.push([p.x + x, p.y + R.depthAt(x, p.w, p.wall, seedOf(p))]); poly(l); });
  for (const p of L.PIPES) if (see(p.x, p.x1, p.y, p.y + 30)) out(() => ctx.rect(p.x, p.y, p.w, 30));
  for (const d of Object.values(L.DOORS)) if (see(d.x - 80, d.x + 80, d.y - 200, d.y)) out(() => { if (d.kind === 'geode') { ctx.moveTo(d.x + 57, d.y - 50); ctx.ellipse(d.x, d.y - 50, 57, 67, 0, 0, TAU); } else poly((d.kind === 'oldthrone' ? [[-48, 0], [-48, -118], [-40, -142], [0, -160], [40, -142], [48, -118], [48, 0]] : [[-38, 0], [-38, -92], [-34, -116], [0, -134], [34, -116], [38, -92], [38, 0]]).map(([x, y]) => [d.x + x, d.y + y])); });
  for (const q of signsHere(see)) out(() => ctx.rect(q.x - q.w / 2, q.y + q.s[1] - 4, q.w, q.s[2] - q.s[1] + 8));
  if (L.TANK && see(L.TANK.x - 140, L.TANK.x + 140, L.TANK.y - 270, L.TANK.y)) out(() => poly([[-92, -31], [92, -31], [118, -8], [122, 0], [-122, 0], [-118, -8]].map(([x, y]) => [L.TANK.x + x, L.TANK.y + y]))), out(() => poly([...TANKL.map(([w, q]) => [L.TANK.x + w, L.TANK.y + q])]));
  if (L.ORGAN && see(L.ORGAN.x - 110, L.ORGAN.x + 110, L.ORGAN.y - 190, L.ORGAN.y)) out(() => poly([[-110, 0], [-110, -84], [-104, -112], [-60, -158], [0, -194], [60, -158], [104, -112], [110, -84], [110, 0]].map(([x, y]) => [L.ORGAN.x + x, L.ORGAN.y + y])));
}
function shining(ctx, map, cam, width, time, lo, hi) {
  const see = (x0, x1) => vis(cam, width, x0, x1);
  const dim = live(map, time).v.gone ? 0.5 : 1;
  const on = (y, f) => { const a = darkAt(y); const k = (hi === 1 && lo > 0 ? 1 : a) * dim; if (k < 0.02) return; ctx.save(); ctx.globalAlpha *= k; f(k); ctx.restore(); };
  const beat = (n) => 0.82 + 0.18 * Math.sin(time * 1.2 + n);
  // (the far view and the great crystals are behind everything: they don't show through it)
  ctx.save();
  behindAll(ctx, cam, width);
  for (const b of L.BEAMS) {
    if (!see(b.x0 - b.w, b.x1 + b.w) || !seeY(cam, b.y0 - b.w, b.y1 + b.w)) continue;
    const [[rx, ry], [tx, ty]] = [b.pts[0], b.pts.at(-1)]; const a = Math.atan2(ry - ty, rx - tx);
    on(clamp(cam.y + 180, b.y0, b.y1), () => { ctx.translate(tx, ty); ctx.rotate(a); ctx.scale(1, Math.abs(a) > Math.PI / 2 ? -1 : 1); R.beamShine(ctx, b.w, b.c, Math.hypot(rx - tx, ry - ty), beat(b.w)); });
  }
  ctx.restore();
  if (cam.y < ROOF + 140) for (let i = 0; i * R.SPAN < L.WIDTH; i++) if (see(i * R.SPAN - 30, (i + 1) * R.SPAN + 30)) on(ROOF, () => at(ctx, R.roofGlow(i, L.CRACK, ROOF), i * R.SPAN, 0));
  for (const p of L.SHELVES) if (see(p.x - 40, p.x1 + 40) && seeY(cam, p.y - 20, p.y + R.DEEP)) on(p.y, () => at(ctx, R.shelfGlow(p.w, p.wall, seedOf(p)), p.x, p.y));
  for (const p of L.SLABS) if (see(p.x - 20, p.x1 + 20)) on(p.y, () => at(ctx, R.slabGlow(p.w), p.x, p.y));
  for (const p of L.PIPES) if (see(p.x, p.x1)) on(p.y, () => { line(ctx, [[p.x + 4, p.y + 1], [p.x1 - 4, p.y + 1]], NEON.ice[1], 1.6); });
  if (L.CHANDELIER && see(L.CHANDELIER.x - 20, L.CHANDELIER.x1 + 20)) { const y = chandY(map); on(y, () => at(ctx, T.chandelierGlow(L.CHANDELIER.w), L.CHANDELIER.x, y)); }
  for (const [a, b] of L.SLICES) if (see(a, b) && cam.y + 400 > L.GY - 80) on(L.GY, () => at(ctx, R.groundGlow(...sliceOf(a, b)), a, L.GY));
  on(cam.y + 200, () => sprigs(ctx, see, cam, true));
  // what's written in crystal
  for (const q of signsHere((x0, x1, y0, y1) => see(x0, x1) && seeY(cam, y0, y1))) on(q.y - 60, () => at(ctx, T.signGlow(q.s), q.x, q.y));
  for (const p of L.PLUGS) if (see(p.x - 50, p.x + 50)) on(p.bottom - 60, () => at(ctx, R.tagGlow(p.n), p.x, p.bottom - 58, tagTurn(map, p, time)));
}
export function drawSunLife(ctx, map, cam, width, height, time) {
  if (!isHere(map)) return;
  use(map, time);
  const v = live(map, time).v;
  const gone = v.gone;
  const some = gone || pulled() < OUT.all + 1;
  if (some) {
    const g = ctx.createLinearGradient(0, 0, 0, height);
    for (let k = 0; k <= 8; k++) g.addColorStop(k / 8, rgba('#0a1234', 0.84 * darkAt(cam.y + (height * k) / 8)));
    ctx.fillStyle = g; ctx.fillRect(0, 0, width, height);
    ctx.save(); ctx.translate(-cam.x, -cam.y); behindAll(ctx, cam, width); ctx.translate(cam.x, cam.y); drawFarDark(ctx, cam, width, height, time, darkAt(cam.y + height / 2) * (gone ? 0.6 : 1)); ctx.restore();
  }
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  const see = (x0, x1) => vis(cam, width, x0, x1);
  const seen = (o, r) => Boolean(o) && see(o.x - r, o.x + r);
  if (some) shining(ctx, map, cam, width, time, 0, 1);
  if (some && cam.y + height > L.GY - 60 && L.LAKE && see(L.LAKE.x1, L.LAKE.x2)) { const a = darkAt(L.LAKE.y); ctx.save(); ctx.globalAlpha *= 0.75 * a; bedPath(ctx); ctx.clip(); const g = ctx.createLinearGradient(0, L.LAKE.y, 0, L.LAKE.y + 46); g.addColorStop(0, '#7cf4ff'); g.addColorStop(1, '#2c64e4'); ctx.fillStyle = g; ctx.fillRect(L.LAKE.x1, L.LAKE.y - 4, L.LAKE.x2 - L.LAKE.x1, 60); ctx.restore(); skin(ctx, map, cam, width, time, a); }
  theShafts(ctx, time, see, cam);
  // what keeps its own light
  if (some) for (const k of L.SKIES) if (seen(k, 60) && darkAt(k.y) > 0.02) { ctx.save(); ctx.globalAlpha *= darkAt(k.y); theSky(ctx, k, time); at(ctx, T.jarFront(), k.x, k.y); glow(ctx, k.x, k.y - 66, 90, SKYJ[k.say][3], 0.5); ctx.restore(); }
  if (seen(L.OURS, 80)) theWorms(ctx, time);
  if (seen(L.CANDLES, 120)) theFlames(ctx, map, time);
  if (seen(L.CABINET, 100)) for (const n of T.NIGHTS) { const a = litAt(L.CABINET.y) * (0.35 + 0.65 * (0.5 + 0.5 * Math.sin(time * (0.8 + 0.9 * hash(n.k)) + n.k * 2.4)) ** 2); glow(ctx, L.CABINET.x + n.x, L.CABINET.y + n.y, 21, n.c, 0.95 * a); glow(ctx, L.CABINET.x + n.x, L.CABINET.y + n.y, 9, '#ffffff', 0.5 * a); }
  if (seen(L.BORROWED, 330)) theHeap(ctx, time);
  if (seen(L.BED, 100)) { const a = litAt(L.BED.y); glow(ctx, L.BED.x, L.BED.y - 8, 74, '#ffd470', 0.6 * a * (0.94 + 0.06 * Math.sin(time * 7)), 22); }
  if (seen(L.TANK, 260)) { const f = tankFull(); glow(ctx, L.TANK.x, L.TANK.y - 110, 250, '#ffd470', 0.42 * f, 200); }
  if (seen(L.BALL, 420)) theSpots(ctx, time);
  for (const b of L.BOARDS) if (seen(b, 60)) glow(ctx, b.x + 20, b.y - 108, 48, '#ffeaa4', 0.6 * litAt(b.y));
  if (L.CHANDELIER && see(L.CHANDELIER.x - 90, L.CHANDELIER.x1 + 90)) { const c = L.CHANDELIER; const y = chandY(map); const a = litAt(y); for (let k = 0; k < 6; k++) { const q = (k / 6) * TAU + 0.3; if (Math.sin(q) > 0.3) continue; const [x, f] = [c.mid + Math.cos(q) * (c.w / 2 - 6), y - 2 + Math.sin(q) * 3]; line(ctx, [[x, f], [x, f - 10]], '#fff6e4', 4); flame(ctx, x, f - 11, 1, time + k * 2, a, 0); } glow(ctx, c.mid, y + 10, 130, '#ffe8b0', 0.4 * a, 90); }
  // the lamps
  for (const l of L.LAMPS) { if (!see(l.x - 150, l.x + 150) || !seeY(cam, l.y - 100, l.y + 150)) continue; const a = litAt(l.y); if (a < 0.02) continue; const [x, y] = l.art ? [l.x, l.art === 'post' ? L.groundY(l.x) - 88 : l.y] : lampTip(map, l, time); const w = pass(l.x, l.y); const b = 0.97 + 0.03 * Math.sin(time * 2.2 + l.x) + 0.3 * w; glow(ctx, x, y, 132 * b, l.c, (0.42 + 0.22 * w) * a); glow(ctx, x, y, 34, '#ffffff', 0.85 * a * b); for (let k = 0; k < 2; k++) { const u = mod(time * 0.4 + k * 0.5 + l.x, 1); star(ctx, x + 13 * Math.cos(k * 3 + l.x), y + 12 * Math.sin(k * 3 + l.x), 4 * Math.sin(u * Math.PI), 0.9 * a); } }
  if (seen(L.STREET, 80)) for (let k = 0; k < 5; k++) { const a = litAt(L.STREET.y); const q = time * (1.1 + 0.3 * k) + k * 2; const [x, y] = [L.STREET.x + 19 * Math.cos(q) + 4 * Math.sin(q * 2.3), L.STREET.y - 80 + 12 * Math.sin(q * 1.3)]; const f = Math.abs(Math.sin(time * 14 + k)); dot(ctx, x - 2, y, 2.6 * f + 0.6, 1.7, rgba('#fff8dc', 0.95 * a), 0.6); dot(ctx, x + 2, y, 2.6 * f + 0.6, 1.7, rgba('#fff8dc', 0.95 * a), -0.6); }
  // his own star, after it's all over
  if (v.star) { const d = Object.values(L.DOORS).find((q) => q.kind === 'darkthrone'); if (d && seen(d, 90)) { const [x, y] = [d.x + 52, d.y - 58 + 3 * Math.sin(time * 1.4)]; glow(ctx, x, y, 80, '#ffe684', 0.7); star(ctx, x, y, 13 + Math.sin(time * 2), 1, '255,226,110'); star(ctx, x, y, 6, 1); for (let k = 0; k < 4; k++) { const u = mod(time * 0.5 + k / 4, 1); star(ctx, x + 20 * Math.cos(k * 2 + time), y + 18 * Math.sin(k * 2 + time), 4 * Math.sin(u * Math.PI), 0.9); } } }
  theDraught(ctx, time, see);
  // where you trod, shining for a bit
  const trod = v.steps ?? [];
  for (const s of trod) { const a = darkAt(s.y); if (a < 0.05) continue; const u = (time - s.t) / 3.2; const C = NEON[KINDS[Math.floor(s.x / 60) % 6]]; const k = a * (1 - u); glow(ctx, s.x, s.y, 40, C[1], 0.8 * k, 14); ringAt(ctx, s.x, s.y, Math.min(1, u * 3), 24, k); if (hash(s.t) > 0.4) star(ctx, s.x + 14 * (hash(s.t * 3) - 0.5), s.y - 6 - 22 * u, 5 * (1 - u), k); }
  // the bats have been waiting for this
  if (some && !gone) for (let k = 0; k < 4; k++) {
    const at0 = L.BATS; if (!at0) continue;
    const a = darkAt(at0.y); if (a < 0.05) continue;
    // (one way across and away into the dark, never turning on the spot)
    const go = k % 2 ? 1 : -1; const u = mod(time * (0.15 + 0.014 * k) + k * 0.37, 1); const w = 520;
    const x = at0.x + go * w * (2 * u - 1); const y = at0.y - 120 + 34 * Math.sin(u * 9 + k) + 12 * Math.sin(u * 23 + k * 2);
    if (see(x - 20, x + 20)) { ctx.save(); ctx.globalAlpha *= a * Math.min(1, u * 8, (1 - u) * 8); aBat(ctx, x, y, 0.9 + 0.15 * (k % 3), time * 13 + k * 2, go, k); ctx.restore(); }
  }
  // the glass and brass catch it as it goes by
  for (const [o, dx, dy, r] of catches()) { const w = sheetOn(o.x + dx, o.y + dy, time); if (w > 0.12 && w < 0.995 && see(o.x + dx - 30, o.x + dx + 30) && seeY(cam, o.y + dy - 20, o.y + dy + 20)) { const u = 1 - (w - 0.12) / 0.88; star(ctx, o.x + dx, o.y + dy, r * Math.sin(Math.min(1, u * 1.6) * Math.PI), litAt(o.y + dy)); } }
  thePull(ctx, map, time);
  ctx.restore();
}
// where each thing that's polished catches the light
const catches = () => [[L.FUNNEL, -40, -128, 22], [L.TUB, -38, -38, 15], [L.ORGAN, 0, -206, 18], [L.ORGAN, -70, -100, 14], [L.BALL, -10, -146, 24], [L.TANK, -66, -190, 26], [L.TANK, 60, -60, 16], [L.GAUGE, -12, -66, 14], [L.CHANDELIER && { x: L.CHANDELIER.x, y: chandY(M) }, 14, 4, 16], [L.BED, -88, -150, 14], [L.BORROWED, 0, -96, 22], ...L.SKIES.map((k) => [k, -22, -84, 16]), ...L.BOARDS.map((b) => [b, -36, -100, 13]), ...Object.values(L.DOORS).map((d) => [d, d.kind === 'geode' ? -38 : 0, d.kind === 'geode' ? -72 : -120, 16])].filter(([o]) => o);
// daylight, in through the crack: on the funnel, on the bath, on a patch of floor
function theShafts(ctx, time, see, cam) {
  const C = L.CRACK; if (!C || !see(C.x - 400, C.x + C.w + 400) || cam.y > 420) return;
  const a = live(M, NOW).v.gone ? 0.16 : lerp(0.3, 1, litAt(160)); const c = a > 0.5 ? '#fff4c4' : '#bcd8ff';
  const list = [[C.x + 60, 66, L.FUNNEL ? L.FUNNEL.x : C.x - 150, 100, L.FUNNEL ? L.FUNNEL.y + T.FUN.y : 330, 0.6], [C.x + w3(C, 0.42), 70, C.x + w3(C, 0.5), 150, 330, 0.3], [C.x + w3(C, 0.66), 60, L.TUB ? L.TUB.x : C.x + C.w * 0.7, 120, L.TUB ? L.TUB.y - 40 : 330, 0.44], [C.x + w3(C, 0.86), 44, C.x + C.w + 40, 96, 330, 0.28]];
  for (const [x0, w0, x1, w1, y, k] of list) { const s = 6 * Math.sin(time * 0.3 + x0); const g = ctx.createLinearGradient(0, 150, 0, y); g.addColorStop(0, rgba(c, 0)); g.addColorStop(0.4, rgba(c, 0.8 * k * a)); g.addColorStop(1, rgba(c, 0.5 * k * a)); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x0 - w0 / 2, 0); ctx.lineTo(x0 + w0 / 2, 0); ctx.lineTo(x1 + w1 / 2 + s, y); ctx.lineTo(x1 - w1 / 2 + s, y); ctx.fill(); for (let n = 0; n < 6; n++) { const u = mod(time * 0.06 + hash(n + x0), 1); const x = lerp(x0, x1, u) + (hash(n * 3 + x0) - 0.5) * lerp(w0, w1, u); dot(ctx, x + 4 * Math.sin(time + n), y * u, 1.7, 1.7, rgba('#ffffff', 0.9 * a * Math.sin(u * Math.PI))); } }
  // petals off the garden, now and then
  for (let k = 0; k < 5; k++) { const u = mod(time * 0.07 + k / 5, 1); dot(ctx, C.x + C.w * (0.1 + 0.8 * hash(k * 3.3)) + 40 * Math.sin(u * 6 + k), 10 + 318 * u, 4, 1.4 + 1.4 * Math.abs(Math.sin(time * 2 + k)), rgba(k % 2 ? '#ffc8dc' : '#ffffff', Math.min(1, (1 - u) * 6)), time + k); }
}
const w3 = (C, u) => C.w * u;
function flame(ctx, x, y, s, t, a, lean) {
  if (a < 0.02) return;
  const f = 1 + 0.12 * Math.sin(t * 11) + 0.08 * Math.sin(t * 17);
  glow(ctx, x, y - 4 * s, 19 * s, '#ffb04c', 0.7 * a);
  for (const [c, k] of [['#ff9a3c', 1], ['#ffe070', 0.68], ['#ffffff', 0.36]]) { ctx.fillStyle = rgba(c, a); ctx.beginPath(); ctx.moveTo(x - 3.4 * s * k, y - 1); ctx.quadraticCurveTo(x - 3 * s * k, y - 6 * s * k, x + lean * 7 * s * k + 0.8 * Math.sin(t * 5), y - 12 * s * f * k); ctx.quadraticCurveTo(x + 3 * s * k, y - 6 * s * k, x + 3.4 * s * k, y - 1); ctx.quadraticCurveTo(x, y + 1.6, x - 3.4 * s * k, y - 1); ctx.fill(); }
}
function theFlames(ctx, map, time) {
  const { x, y } = L.CANDLES; const a = litAt(y);
  for (const f of T.FLAMES) flame(ctx, x + f.x, y + f.y, 0.84 + 0.2 * hash(f.k), time + f.k * 1.3, a, 0.9 * brush(map, `fl${f.k}`, x + f.x, time, 30) + 0.14 * Math.sin(time * 1.1 + f.k));
  glow(ctx, x, y - 46, 150, '#ffc070', 0.4 * a, 96);
  // blown out: a thread of smoke off each
  if (a < 0.3 && pulled() < 6 && !live(map, time).v.gone) for (const f of T.FLAMES) if (f.k % 3 === 0) steam(ctx, x + f.x, y + f.y, time, { n: 2, rise: 30, speed: 0.5, r0: 1, r1: 3, a: 0.6 * Math.max(0, 1 - pulled() / 6), seed: f.k * 0.3 });
}
function theWorms(ctx, time) {
  const { x, y } = L.OURS;
  T.OURS.forEach((dx, i) => { const h = 22 + 6 * (i % 2); const c = ['#c8ff8c', '#8cffd8', '#fff08c', '#8ce8ff', '#e0b4ff'][i]; glow(ctx, x + dx, y - 15 - h / 2, 28, c, 0.75); for (let k = 0; k < 4; k++) { const u = 0.5 + 0.5 * Math.sin(time * (0.7 + 0.2 * k) + k * 2.2 + i); dot(ctx, x + dx + 4.4 * Math.sin(time * (0.9 + 0.1 * k) + k * 1.7 + i), y - 18 - (h - 8) * u, 1.7, 1.7, rgba(k ? c : '#ffffff', 1)); } });
}
function theHeap(ctx, time) {
  const { x, y } = L.BORROWED; const a = litAt(y);
  if (a < 0.02) return;
  T.HEAP.forEach(([dx, dy, r, c], i) => { const b = 0.75 + 0.25 * Math.sin(time * (1 + 0.5 * hash(i)) + i * 2); glow(ctx, x + dx, y + dy, r * 1.4, c, 0.36 * a * b); });
  // the harbour's lamp still goes round, whether there are ships or not
  const [bx, by] = [x + T.BEACON[0], y + T.BEACON[1]]; const q = time * 0.8; const s = Math.sin(q); const f = Math.max(0, Math.cos(q));
  for (const d of [1, -1]) { const k = s * d; const len = 260 * Math.abs(k) + 20; const w = 10 + 34 * Math.abs(k); const g = ctx.createLinearGradient(bx, 0, bx + Math.sign(k || 1) * len, 0); g.addColorStop(0, rgba('#fff6c8', 0.5 * a)); g.addColorStop(1, rgba('#fff6c8', 0)); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(bx, by - 9); ctx.lineTo(bx + Math.sign(k || 1) * len, by - w); ctx.lineTo(bx + Math.sign(k || 1) * len, by + w); ctx.lineTo(bx, by + 9); ctx.fill(); }
  glow(ctx, bx, by, 44 + 60 * f ** 6, '#fffbe0', a * (0.6 + 0.4 * f ** 4)); star(ctx, bx, by, 10 + 26 * f ** 8, 0.95 * a);
}
// what the mirror ball throws about
function theSpots(ctx, time) {
  const { x } = L.BALL; const y = ballY(); const a = litAt(y);
  if (a < 0.02) return;
  for (let k = 0; k < 16; k++) { const p = time * 0.28 + k * 2.4; const r = 60 + 260 * hash(k * 1.9); const sx = x + Math.cos(p) * r; const sy = y + 22 + Math.sin(p) * r * 0.42 + 20 * (hash(k * 3) - 0.5); const c = LIGHT[KINDS[k % 6]]; const b = 0.5 + 0.5 * Math.sin(time * 1.3 + k * 1.7); dot(ctx, sx, sy, 6.4, 4, rgba(mixHex(c[1], '#ffffff', 0.45), 0.55 * a * b), Math.atan2(sy - y, sx - x)); }
  for (let k = 0; k < 5; k++) { const q = mod(time * 0.8 + k / 5, 1); const g = hash(k + Math.floor(time * 0.8 + k / 5) * 3) * TAU; star(ctx, x + Math.cos(g) * 22, y + Math.sin(g) * 22, 9 * Math.sin(q * Math.PI), 0.95 * a); }
}
// warm air off the springs, going up and out: the way Tora's fire was leaning
function theDraught(ctx, time, see) {
  const D = L.DRAUGHT; if (!D || !see(D.x - 60, D.x + 60)) return;
  const h = D.bottom - D.top;
  for (let k = 0; k < 9; k++) { const u = mod(time * (0.13 + 0.03 * hash(k)) + k * 0.37, 1); const l = Array.from({ length: 22 }, (_, i) => { const y = D.bottom - h * u - i * 4; return [D.x + (hash(k * 3) - 0.5) * D.w * 0.8 + 7 * Math.sin(y * 0.024 + time * 1.2 + k), y]; }).filter(([, y]) => y > D.top && y < D.bottom); for (const q of [0, 0.16, 0.32]) { const m = l.slice(Math.floor(l.length * q), Math.ceil(l.length * (1 - q))); if (m.length > 2) line(ctx, m, 'rgba(255,240,212,0.26)', 2.8); } }
  for (let k = 0; k < 40; k++) { const u = mod(time * (0.1 + 0.05 * hash(k)) + hash(k * 2.9), 1); const y = D.bottom - h * u; const x = D.x + (hash(k * 4.1) - 0.5) * D.w * 0.9 + 6 * Math.sin(y * 0.03 + k); star(ctx, x, y, 3.2 + 1.6 * Math.sin(time * 4 + k), 0.9 * Math.min(1, u * 12, (1 - u) * 12), k % 2 ? '255,236,190' : '255,255,255'); }
  for (const k of [0, 0.33, 0.66]) { const y = D.bottom - 30 - 90 * mod(time * 0.4 + k, 1); const a = Math.sin(mod(time * 0.4 + k, 1) * Math.PI); line(ctx, [[D.x - 11, y + 8], [D.x, y], [D.x + 11, y + 8]], `rgba(255,248,224,${0.9 * a})`, 3.4); }
}
// the moment it goes: a glug, and a ring off the plug
function thePull(ctx, map, time) {
  const q = lightOf(map, time); const u = pulled(); const r = L.PLUGS.find((p) => p.n === q.n);
  if (!r || u > 1.2 || u < 0) return;
  const y = r.bottom - 20;
  for (const d of [0, 0.22]) if (u > d) { ctx.strokeStyle = rgba('#fff6c0', 0.95 * (1 - u / 1.2)); ctx.lineWidth = 3 * (1 - u / 1.2); ctx.beginPath(); ctx.arc(r.x, y, 8 + 60 * ease((u - d) / 1), 0, TAU); ctx.stroke(); }
  for (let k = 0; k < 8; k++) { const a = (k / 8) * TAU; dot(ctx, r.x + Math.cos(a) * (14 + 46 * ease(u)), y + Math.sin(a) * (14 + 46 * ease(u)) + 18 * u * u, 3.4 * (1 - u / 1.2), 3.4 * (1 - u / 1.2), GOLD[1 + (k % 2)]); }
}

// ---------- in front of you ----------
export function drawSunFront(ctx, map, cam, width, height, time) {
  if (!isHere(map)) return;
  use(map, time);
  if (!L.LAKE || !vis(cam, width, L.LAKE.x1, L.LAKE.x2) || cam.y + height < L.LAKE.y - 10) return;
  const a = litAt(L.LAKE.y);
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  ctx.save(); bedPath(ctx); ctx.clip();
  ctx.fillStyle = rgba(mixHex('#2c4cb4', '#4cc4e8', a), 0.42); ctx.fillRect(L.LAKE.x1, L.LAKE.y, L.LAKE.x2 - L.LAKE.x1, 60);
  for (let k = 0; k < 14; k++) { const u = mod(time * 0.3 + k / 14, 1); const x = lerp(L.LAKE.x1 + 40, L.LAKE.x2 - 40, hash(k * 2.9 + 1)); dot(ctx, x + 4 * Math.sin(u * 8 + k), L.LAKE.y + 38 - 36 * u, 1.8, 1.8, rgba('#f0ffff', 0.8 * Math.sin(u * Math.PI))); }
  ctx.restore();
  skin(ctx, map, cam, width, time, 1);
  ctx.restore();
}
export { ribbon, ICE, windy };
