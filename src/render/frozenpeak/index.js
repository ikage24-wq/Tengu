// Frozen Peak (remade from scratch 2026-12-16; docs/remakes/frozen-peak.md; data/maps/peak.js, `painted: 'frozenpeak'`):
// one summer's day stopped in clear ice, the sea's morning at the foot and the fireworks on top, and Lady Fubuki's shut
// summer room in the middle, where it still runs.
//   drawPeakBack    the far view (back.js; scenery.js)
//   drawPeakGround  behind the walkers (scenery.js BEHIND_GROUND; the floor is `painted`): the mountain, the summer room
//                   and who's in it, the wave, the sea's ice, the blocks, the ledges, what you climb and everything that
//                   was going on when the day was stopped
//   drawPeakStreet  (town.js drawStreet, every frame): where you are, and whether Yuzu's tail has come home
//   drawPeakLife    over it, still behind the walkers: the light in the ice, the sunroof's warm air, spindrift, snow
//   drawPeakFront   in front of the walkers: the warm pond's near edge, the wave's foam at your feet, the nearest snow
// What's stopped goes on while it's warm: when the hatch lets the day out (day.js), or when you stand by it. Everything
// still is painted once (kit.js pieces) in ice.js, things.js and room.js, from the layout; only what moves is drawn live.
import { TAU, piece, drawPiece, clamp, smoothU, lerp, paintAhead } from '../bossart/kit.js';
import { live, remember, blank, toward, brush, thrown, vis, line, dot } from '../livekit.js';
import { plant, rng, shade } from '../paintedprops.js';
import { phase } from '../phase.js';
import { layoutOf, lineY, groundY } from './layout.js';
import { rgba, mixHex, glint, tone } from './paint.js';
import { dayOn, runAt, warm, beat, RUN } from './day.js';
import * as I from './ice.js';
import * as T from './things.js';
import * as R from './room.js';
import { drawPeakFar } from './back.js';
import { drawHero } from '../hero.js';
import { NPCS } from '../../data/npcs.js';
import { drawResidents } from './residents.js';

let VIEWH = 360;
const isPeak = (map) => map?.look?.painted === 'frozenpeak';
const pmod = (a, b) => ((a % b) + b) % b;
const bump = (u, at, w) => {
  const d = Math.abs(pmod(u - at + 0.5, 1) - 0.5);
  return d >= w ? 0 : smoothU(1 - d / w);
};
const nightOf = (map) => clamp(((map.night ?? 0) - 0.15) / 0.5, 0, 1);
const both = (ctx, pc) => {
  drawPiece(ctx, pc, 'line');
  drawPiece(ctx, pc, 'fill');
};
const at = (ctx, pc, x, y, r = 0, sx = 1, sy = sx) => {
  ctx.save();
  ctx.translate(x, y);
  if (r) ctx.rotate(r);
  if (sx !== 1 || sy !== 1) ctx.scale(sx, sy);
  both(ctx, pc);
  ctx.restore();
};
// The wind comes over the mountain one gust at a time, west to east: what's loose is pushed, swings back past where it
// hung, and settles long before the next. (time, the thing's x) -> about -0.4 .. 0.6, 0 at rest
const gust = (time, x) => {
  const u = pmod(time - x / 380, 9);
  return u > 7 ? 0 : Math.sin(u * 3.3) * Math.exp(-u * 0.85) * (1 - Math.exp(-u * 5));
};
// a knock `u` seconds ago: how it rings and dies away
const ring = (u, f = 9, d = 1.6) => (u <= 0 ? 0 : Math.sin(u * f) * Math.exp(-u * d));
// what can be seen: [x0, x1, y0, y1] in the map's frame
const onScreen = (cam, width, x0, x1, y0, y1) => vis(cam, width, x0, x1) && y1 - cam.y > -50 && y0 - cam.y < VIEWH + 50;

// a breath of steam: soft white, long rather than round, leaning as it goes
function steam(ctx, x, y, time, { n = 4, rise = 40, speed = 0.2, r0 = 3, r1 = 10, a = 0.6, sway = 3, seed = 0, lean = 0 } = {}) {
  for (let i = 0; i < n; i++) {
    const u = pmod(time * speed + i / n + seed, 1);
    const r = lerp(r0, r1, u);
    glint(ctx, x + Math.sin(u * 5 + i * 1.7 + seed * 9) * sway * u + lean * u * u, y - u * rise, r, a * 1.25 * Math.sin(Math.PI * Math.min(1, u * 1.1 + 0.05)), '255,255,255', r * 1.7);
  }
}

// ---------- where you are ----------
export function drawPeakStreet(ctx, map, cam, width, time, hero) {
  if (!isPeak(map)) return;
  const s = remember(map, time, hero, map.groundY);
  s.vx = hero?.x != null && s.px != null && time > s.pt ? Math.abs(hero.x - s.px) / Math.max(0.001, time - s.pt) : 0;
  s.px = hero?.x;
  s.pt = time;
  s.home = Boolean(hero?.tailHome);
}

// ---------- the far view ----------
export function drawPeakBack(ctx, t, cam, width, height, time, layerY, air, map) {
  if (layerY) drawPeakFar(ctx, t, cam, width, height, time, layerY, map);
}

// ---------- behind the walkers ----------
export function drawPeakGround(ctx, map, cam, width, time) {
  if (!isPeak(map)) return;
  const L = layoutOf(map);
  VIEWH = map.viewW ? (map.viewW * 9) / 16 : 360;
  paintAhead(ctx, map, cam, (g, c, w, h) => {
    const keep = VIEWH;
    VIEWH = h + 4000;
    scene(g, { ...blank(map), shut: [] }, L, { x: 0, y: 0 }, w, 0, true);
    VIEWH = keep;
  });
  live(map, time);
  dayOn(map, time);
  // (what gives its own light at night: holes in the dark, in the view's coordinates)
  const keep = map.fpLights ?? (map.fpLights = []);
  keep.length = 0;
  // (the moon's, where it isn't behind the mountain)
  const moon = map.fpMoon;
  if (moon && !I.inMount(L, moon[0] + cam.x, moon[1] + cam.y)) light(map, cam, moon[0] + cam.x, moon[1] + cam.y, 34, null, 0.95);
  scene(ctx, map, L, cam, width, time, false);
  if ((map.night ?? 0) > 0) (map.skyLights ??= []).push(...keep);
}
const light = (map, cam, x, y, r, c = null, hole = 0.8) => {
  if ((map.night ?? 0) <= 0 || !map.fpLights) return;
  const X = x - cam.x;
  const Y = y - cam.y;
  if (X < -r || Y < -r || X > (map.viewW ?? 640) + r || Y > VIEWH + r) return;
  map.fpLights.push(c ? { x: X, y: Y, r, c, hole } : { x: X, y: Y, r, hole, glow: false });
};

function scene(ctx, map, L, cam, width, time, ahead) {
  const S = { ctx, map, L, cam, width, time, ahead, night: nightOf(map), see: (x0, x1, y0, y1) => ahead || onScreen(cam, width, x0, x1, y0, y1) };
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  fireworks(S);
  for (const t of I.mountTiles(L)) if (S.see(t[0], t[2], t[1], t[3])) both(ctx, I.mountPiece(L, t));
  if (!ahead) iceLight(S);
  kite(S);
  room(S);
  sea(S);
  warmAir(S);
  for (const f of L.LEDGES) if (S.see(f.x0, f.x1, f.y - 10, f.y + 80)) both(ctx, I.ledgePiece(f));
  for (const f of L.PORCH) if (S.see(f.x0, f.x1, f.y - 10, f.y + 80)) both(ctx, I.ledgePiece(f));
  rdoors(S);
  top(S);
  lemonade(S);
  roof(S);
  for (const [kind, list] of [['hose', [L.HOSE]], ['kite', [L.KITE]], ['lights', L.LIGHTS], ['trail', L.TRAILS]]) list.forEach((r, i) => r && climb(S, kind, r, i));
  evening(S);
  ways(S);
  L.LOLLIES.forEach((l, i) => S.see(l.x - 30, l.x + 30, l.foot - 70, l.foot + 6) && lolly(S, l, i % 3));
  for (const s of L.SIGNS) if (S.see(s.x - 40, s.x + 40, s.y - 60, s.y + 6)) sign(S, s);
  if (L.LINE) washing(S);
  ctx.restore();
}

// ---------- the light in the ice ----------
let NET = null;
function netOf(ctx) {
  if (NET) return NET;
  if (typeof document === 'undefined' || typeof DOMMatrix === 'undefined') return null;
  const N = 512;
  const c = document.createElement('canvas');
  c.width = c.height = N;
  const g = c.getContext('2d');
  g.lineCap = 'round';
  // a net of soft light, the same on every side: wavy strands, thick and thin
  const r = rng(5);
  for (let pass = 0; pass < 2; pass++) {
    g.filter = pass ? 'blur(2px)' : 'blur(9px)';
    for (let i = 0; i < 9; i++) {
      const y0 = (i + 0.3 + 0.4 * r()) * (N / 9);
      const a = 16 + r() * 18;
      const b = 8 + r() * 10;
      const p = r() * TAU;
      const q = r() * TAU;
      const n = 1 + (i % 2);
      for (const dy of [-N, 0, N]) for (let x = -20; x < N + 20; x += 8) {
        const f = (X) => y0 + dy + a * Math.sin((X / N) * TAU * n + p) + b * Math.sin((X / N) * TAU * 3 + q);
        const w = 0.5 + 0.5 * Math.sin((x / N) * TAU * 2 + p * 2);
        g.strokeStyle = `rgba(255,255,255,${(pass ? 0.75 : 0.5) * w})`;
        g.lineWidth = (pass ? 3 : 16) * (0.3 + w);
        g.beginPath();
        g.moveTo(x, f(x));
        g.lineTo(x + 8, f(x + 8));
        g.stroke();
      }
    }
  }
  NET = ctx.createPattern(c, 'repeat');
  return NET;
}
function iceLight(S) {
  const { ctx, map, L, cam, width, time, night } = S;
  const net = netOf(ctx);
  if (!net?.setTransform) return;
  const run = runAt(map, cam.x + width / 2, cam.y + VIEWH / 2, time);
  const p = phase(map, 'fpNet', time, 1 + run * 1.6);
  ctx.save();
  ctx.clip(I.mountPath(L));
  for (const [k, sx, sy, dx, dy, a] of [[0, 0.62, 0.78, 13, 7, 0.34], [1, 0.8, 0.56, -10, 9, 0.28]]) {
    net.setTransform(new DOMMatrix([sx, 0.12 * (k ? -1 : 1), 0, sy, p * dx, p * dy]));
    ctx.globalAlpha = a * (1 - night * 0.4);
    ctx.fillStyle = net;
    ctx.fillRect(cam.x - 2, cam.y - 2, width + 4, VIEWH + 4);
  }
  ctx.restore();
}

// ---------- the fireworks ----------
// Each burst over the summit, stopped at its fullest; while the night runs they go on: each thins and falls, and opens
// again from a spark.
function burstsOf(L) {
  if (L.BURSTS) return L.BURSTS;
  const s = L.SUMMIT;
  const m = (s.x0 + s.x1) / 2;
  const t0 = L.TRAILS[0]?.x ?? m - 100;
  const t1 = L.TRAILS[1]?.x ?? m + 100;
  return (L.BURSTS = [
    { x: m + 4, y: s.y - 188, k: 0, r: 104, n: 16, per: 5.2 }, { x: t0 - 96, y: s.y - 148, k: 1, r: 72, n: 12, per: 4.4, from: t0 }, { x: t1 + 34, y: s.y - 238, k: 2, r: 66, n: 12, per: 4.8, from: t1 },
    { x: s.x0 - 150, y: s.y - 20, k: 3, r: 56, n: 10, per: 4.1 }, { x: s.x1 + 300, y: s.y - 40, k: 4, r: 60, n: 11, per: 4.6 }, { x: m - 240, y: s.y - 262, k: 4, r: 46, n: 9, per: 3.9 }, { x: m + 330, y: s.y + 130, k: 1, r: 50, n: 9, per: 4.3 }, { x: m - 400, y: s.y + 130, k: 2, r: 46, n: 9, per: 4.7 },
  ]);
}
function fireworks(S) {
  const { ctx, map, L, cam, time, ahead } = S;
  if (!L.SUMMIT) return;
  burstsOf(L).forEach((b, i) => {
    if (!S.see(b.x - b.r * 1.3, b.x + b.r * 1.3, b.y - b.r * 1.3, b.y + b.r * 1.5)) return;
    const pc = T.burstPiece(b.k, b.r, b.n);
    const { u } = ahead ? { u: 0 } : beat(map, `burst${i}`, b.x, b.y, b.per, time, 0);
    // 0 full and stopped; falls and thins to 0.45; a spark goes up; opens again from 0.62
    let k = 1;
    let a = 1;
    let fall = 0;
    if (u > 0 && u < 0.45) {
      const q = u / 0.45;
      a = 1 - smoothU(q);
      k = 1 + 0.07 * q;
      fall = 26 * q * q;
    } else if (u >= 0.45 && u < 0.62) a = 0;
    else if (u >= 0.62) {
      const q = (u - 0.62) / 0.38;
      k = 0.12 + 0.88 * (1 - (1 - q) ** 3);
      a = Math.min(1, q * 4);
    }
    if (b.from && u === 0) {
      // the last of its trail, up from the climb
      const pts = [];
      for (let q = 0; q <= 8; q++) {
        const v = q / 8;
        pts.push([lerp(b.from, b.x, smoothU(v)), lerp(L.SUMMIT.y, b.y + b.r * 0.12, v)]);
      }
      line(ctx, pts, 'rgba(255,236,206,0.45)', 6);
      line(ctx, pts, 'rgba(255,248,230,0.75)', 2.4);
    }
    if (a > 0.01) {
      ctx.save();
      ctx.globalAlpha *= a;
      at(ctx, pc, b.x, b.y + fall, 0, k);
      ctx.restore();
    } else {
      const q = (u - 0.45) / 0.17;
      glint(ctx, b.x, b.y + b.r * 1.5 * (1 - q), 9, 0.95, '255,244,214');
    }
    if (ahead) return;
    // the sparks in it still winking, one after another
    const c = T.BURSTS[b.k][0];
    for (let q = 0; q < 4; q++) {
      const w = pmod(time * 0.42 + q * 0.37 + i * 0.21, 1);
      const s = Math.sin(Math.PI * w) ** 2 * a;
      const n = Math.floor(time * 0.42 + q * 0.37 + i * 0.21) * 7 + q * 5;
      const g = 0.1 + (pmod(n, b.n) / b.n) * TAU;
      const l = b.r * k * (q % 3 ? 1 : 0.6);
      glint(ctx, b.x + Math.cos(g) * l, b.y + fall + Math.sin(g) * l + b.r * 0.2, 9 + (q % 3) * 3, s * 0.95, rgbOf(c));
    }
    glint(ctx, b.x, b.y, b.r * (0.85 + 0.12 * Math.sin(time * 0.9 + i)), 0.2 * a, rgbOf(T.BURSTS[b.k][1]));
    light(map, cam, b.x, b.y + 8, b.r * 1.5, null, 0.92 * a);
  });
}
const RGB = new Map();
const rgbOf = (hex) => {
  let v = RGB.get(hex);
  if (!v) RGB.set(hex, (v = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(',')));
  return v;
};

// ---------- the summer room ----------
function room(S) {
  const { ctx, map, L, cam, width, time, ahead, night } = S;
  const M = L.ROOM;
  if (!M || !S.see(M.x0 - 30, M.x1 + 30, M.top - 40, M.y + 50)) return;
  const tiles = R.roomTiles(L).filter(([a, b]) => S.see(a, b, M.top, M.y));
  for (const [a, b] of tiles) both(ctx, R.viewPiece(L, a, b));
  const sea = M.y - R.HORIZON;
  ctx.save();
  if (!ahead) ctx.clip(R.roomPath(L, 4));
  // clouds going by over the bay, the sun's path on the water, a sail
  [[0, 0.2, 34, 5], [1, 0.62, 58, 4], [0, 0.9, 46, 6]].forEach(([k, u, y, v]) => {
    const x = M.x0 - 60 + pmod(u * (M.x1 - M.x0) + time * v, M.x1 - M.x0 + 120);
    if (S.see(x - 50, x + 50, M.top, M.y)) at(ctx, R.puffCloud(k), x, M.top + y + 16);
  });
  for (let i = 0; i < 34; i++) {
    const u = pmod(i * 0.618, 1);
    const x = (L.SUN?.x ?? (M.x0 + M.x1) / 2) + Math.sin(i * 7.7) * (60 + i * 15) + Math.sin(time * 0.6 + i) * 4;
    if (!vis(cam, width, x - 20, x + 20) || ahead) continue;
    ctx.fillStyle = `rgba(255,255,255,${0.2 + 0.65 * Math.max(0, Math.sin(time * (1.1 + (i % 4) * 0.2) + i * 2.1))})`;
    ctx.beginPath();
    ctx.ellipse(x, sea + 4 + u * 38, 5 + u * 11, 0.9 + u * 0.7, 0, 0, TAU);
    ctx.fill();
  }
  const bx = M.x0 + 420 + pmod(time * 2.6, 620);
  at(ctx, R.sailPiece(), bx, sea + 3 + Math.sin(time * 0.9), 0.03 * Math.sin(time * 0.8));
  // the paper sun: its rays going round, its light on the room
  if (L.SUN) {
    const [x, y] = [L.SUN.x, M.top + R.SUNLIGHT.y];
    const sw = 0.03 * Math.sin(time * 0.7);
    line(ctx, [[x, M.top], [x + sw * 40, y - 24]], '#b98a62', 1.6);
    if (!ahead) {
      glint(ctx, x, y, 190 + 10 * Math.sin(time * 0.8), 0.5, '255,240,190');
      // long soft beams of it, turning with the rays
      for (let i = 0; i < 7; i++) {
        const a = 0.35 + (i / 7) * 2.5 + 0.1 * Math.sin(time * 0.3 + i);
        const w = 0.07 + 0.02 * Math.sin(time * 0.5 + i * 2);
        const l = 330;
        ctx.fillStyle = `rgba(255,246,206,${0.1 + 0.05 * Math.sin(time * 0.7 + i * 1.9)})`;
        ctx.beginPath();
        ctx.moveTo(x + Math.cos(a) * 34, y + Math.sin(a) * 34);
        ctx.lineTo(x + Math.cos(a - w) * l, y + Math.sin(a - w) * l);
        ctx.lineTo(x + Math.cos(a + w) * l, y + Math.sin(a + w) * l);
        ctx.fill();
      }
    }
    at(ctx, R.sunRays(), x, y, time * 0.12, 1 + 0.02 * Math.sin(time * 1.3));
    at(ctx, R.sunPiece(), x, y, sw);
  }
  ctx.restore();
  for (const [a, b] of tiles) both(ctx, R.lawnPiece(L, a, b));
  pond(S);
  // their things, back to front
  const P = L.P;
  if (P.parasol && S.see(P.parasol.x - 70, P.parasol.x + 70, M.top, M.y)) {
    ctx.save();
    ctx.fillStyle = 'rgba(74,110,110,0.2)';
    ctx.beginPath();
    ctx.ellipse(P.parasol.x + 3 * Math.sin(time * 0.5), P.parasol.y + 3, 56, 4.4, 0, 0, TAU);
    ctx.fill();
    ctx.restore();
    plant(ctx, R.parasolPole(), P.parasol.x, P.parasol.y);
  }
  for (const c of L.CHAIRS) {
    if (!S.see(c.x - 84, c.x + 84, M.top, M.y)) continue;
    plant(ctx, c.queen ? R.loungerPiece() : R.deckChair(), c.x, c.y);
    if (!c.queen) at(ctx, R.chairTowel(), c.x + 13, c.y - 40, 0.07 * Math.sin(time * 1.3) + 0.03 * Math.sin(time * 3.1));
  }
  if (P.stall && S.see(P.stall.x - 70, P.stall.x + 70, M.top, M.y)) {
    plant(ctx, R.stallPiece(), P.stall.x, P.stall.y);
    R.STALL_CONES.forEach(([x, y, k], i) => {
      at(ctx, R.snowCone(k), P.stall.x + x, P.stall.y + y);
      if (!ahead) steam(ctx, P.stall.x + x, P.stall.y + y - 14, time, { n: 3, rise: 24, speed: 0.36, r0: 2.4, r1: 6.4, seed: i * 0.31, a: 0.8 });
    });
  }
  if (!ahead && (map.shut ?? []).length) drawResidents(ctx, map, time, (a, b) => vis(cam, width, a, b));
  if (P.parasol && S.see(P.parasol.x - 70, P.parasol.x + 70, M.top, M.y)) at(ctx, R.parasolTop(), P.parasol.x, P.parasol.y + R.CANOPY.y, 0.022 * Math.sin(time * 0.8), 1, 1 + 0.015 * Math.sin(time * 1.7));
  if (P.flowers && S.see(P.flowers.x - 40, P.flowers.x + 40, M.top, M.y)) {
    const { x, y } = P.flowers;
    const lean = 0.02 * Math.sin(time * 0.9);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(lean);
    drawPiece(ctx, R.stalksPiece(), 'line');
    drawPiece(ctx, R.stalksPiece(), 'fill');
    R.SUNFLOWERS.forEach(([fx, fy, s, d], i) => at(ctx, R.flowerHead(), fx + 1.4 * Math.sin(time * 1.1 + i * 1.7), fy + Math.sin(time * 1.4 + i), 0.12 * Math.sin(time * 0.8 + i * 2) + d * 0.1, s));
    ctx.restore();
  }
  // the lanterns along its ceiling
  L.PAPERS.forEach((l, i) => {
    if (!S.see(l.x - 30, l.x + 30, M.top, l.y + 40)) return;
    const a = 0.05 * Math.sin(time * 0.9 + i * 1.6);
    ctx.save();
    ctx.translate(l.x, M.top + 4);
    ctx.rotate(a);
    line(ctx, [[0, 0], [0, l.y - M.top - 20]], '#b98a62', 1.3);
    at(ctx, R.paperPiece(i), 0, l.y - M.top - 4);
    ctx.restore();
    if (!ahead) glint(ctx, l.x, l.y, 40, 0.22 + 0.06 * Math.sin(time * 1.4 + i) + night * 0.2, '255,220,160');
  });
  for (const [a, b] of tiles) both(ctx, R.rimPiece(L, a, b));
  if (ahead) return;
  // drops letting go of its ceiling, one drip after another
  R.roomDrips(L).forEach(([x, y], i) => {
    if (!S.see(x - 6, x + 6, y, M.y)) return;
    const u = pmod(time / (3.1 + (i % 3) * 0.7) + i * 0.37, 1);
    if (u < 0.5) drop(ctx, x, y + 2, 1 + 2.2 * (u / 0.5) ** 2);
    else if (u < 0.72) drop(ctx, x, y + 4 + (M.y - y - 6) * ((u - 0.5) / 0.22) ** 2, 2.4, 1.5);
    else if (u < 0.86) {
      const q = (u - 0.72) / 0.14;
      for (const d of [-1, 1]) dot(ctx, x + d * 7 * q, M.y - 8 * Math.sin(Math.PI * q), 1.3 * (1 - q), 1.3 * (1 - q), '#ffffff');
    }
  });
  // (a room with its own noon in it, whatever the hour outside)
  for (let x = M.x0 + 90; x < M.x1; x += 170) light(map, cam, x, M.y - 110, 190, null, 0.96);
}
function drop(ctx, x, y, r, long = 1.25) {
  dot(ctx, x, y, r + 0.7, r * long + 0.7, '#5fa6cc');
  dot(ctx, x, y, r, r * long, '#dff5ff');
  dot(ctx, x - r * 0.3, y - r * 0.4, r * 0.35, r * 0.4, '#ffffff');
}
// the warm pond: rings going out, steam, and the swim ring somebody left in it
function pond(S) {
  const { ctx, L, time, ahead } = S;
  const F = L.FLOOR;
  if (!S.see(F.b0, F.b1, F.y - 60, F.y + 20)) return;
  const m = (F.b0 + F.b1) / 2;
  if (!ahead) {
    for (let i = 0; i < 4; i++) {
      const u = pmod(time * 0.22 + i / 4, 1);
      ctx.strokeStyle = `rgba(255,255,255,${0.7 * Math.sin(Math.PI * u)})`;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.ellipse(m - 60 + i * 42, F.y - 6, 5 + 26 * u, 1.2 + 4.4 * u, 0, 0, TAU);
      ctx.stroke();
    }
    for (let i = 0; i < 4; i++) steam(ctx, F.b0 + 34 + i * 64, F.y - 10, time, { n: 4, rise: 46, speed: 0.2, r0: 2.6, r1: 9, seed: i * 0.23, a: 0.6, sway: 5 });
  }
  const b = Math.sin(time * 1.2);
  at(ctx, T.swimRingPiece(), m + 56 + 6 * Math.sin(time * 0.3), F.y - 9 + b * 0.8, 0.04 * b, 0.86);
}

// its doors: shut while the room is. (Lady Fubuki's snap, world/fubuki.js doorsOpen: while the room is open, the door the
// blizzard blows in at bangs wide and flaps in the gust, easing back as it dies: `map.fpGust`.)
const shutAt = (map, d) => (map.shut ?? []).some((s) => Math.abs(s.y - d.y) < 4 && (Math.abs(d.x - s.x0) < 40 || Math.abs(d.x - s.x1) < 40));
function rdoors(S) {
  const { ctx, map, L, time, ahead, night } = S;
  L.RDOORS.forEach((d, i) => {
    if (!S.see(d.x - 70, d.x + 70, d.y - 100, d.y + 6)) return;
    const breathe = 0.5 + 0.5 * Math.sin(time * 1.1 + i * 2);
    if (!ahead) glint(ctx, d.x, d.y - 38, 78, 0.3 + 0.12 * breathe + night * 0.15, '255,214,150');
    plant(ctx, R.doorFrame(), d.x, d.y);
    let open = 0;
    if (!shutAt(map, d)) {
      const G = map.fpGust;
      let g = 0;
      if (G && Math.abs(G.x - d.x) < 60) {
        G.t0 ??= time;
        const u = time - G.t0;
        g = u < G.from ? 0 : Math.min(1, (u - G.from) / 0.12) * clamp((G.from + G.secs + 0.6 - u) / 0.6, 0, 1);
        if (u > G.from + G.secs + 1) map.fpGust = null;
      }
      open = 0.62 + 0.04 * Math.sin(time * 0.6 + i) + g * (0.24 + 0.1 * Math.sin(time * 9 + Math.sin(time * 3.7)));
    } else if (!ahead) open = 0.012 + 0.012 * Math.sin(time * 1.7 + i);
    // (hinged on the side away from the room)
    ctx.save();
    ctx.translate(d.x + d.side * (R.DOOR.w / 2), d.y);
    ctx.scale(-d.side * (1 - open), 1);
    if (d.side > 0) {
      // (the east door is the same door the other way round, its board still read from the left)
      ctx.translate(R.DOOR.w, 0);
      ctx.scale(-1, 1);
    }
    plant(ctx, R.doorLeaf(), 0, 0);
    ctx.restore();
    if (ahead) return;
    // the warmth leaking round it, and a drip at its foot
    const x = d.x + d.side * 24;
    for (let k = 0; k < 3; k++) {
      const u = pmod(time * 0.34 + k / 3 + i * 0.5, 1);
      glint(ctx, x + d.side * (4 + u * 26), d.y - 12 - k * 20 - u * 10, 8 + u * 9, 0.5 * Math.sin(Math.PI * u), '255,232,190');
    }
  });
}

// ---------- the sea: the wave, the ice, the blocks ----------
const SEAFISH = [[0.1, 56, 0], [0.43, 48, 1], [0.645, 58, 2]];
function sea(S) {
  const { ctx, map, L, cam, width, time, ahead } = S;
  if (!S.see(0, L.WIDTH, (L.FOAM[0]?.y ?? L.GY) - 260, L.H)) return;
  const W = L.WAVE ? I.waveOf(L) : null;
  if (W && S.see(W.B.x0 - 50, W.X + 40, W.C.y - 10, L.GY)) {
    both(ctx, I.wavePiece(L));
    const run = ahead ? 0 : warm(map, W.eye[0] + 60, L.GY, time, 260);
    if (!ahead) {
      // light coming down the barrel, and water still creeping up the wave's back into its lip
      glint(ctx, W.eye[0], W.eye[1] + 10, 74 + 8 * Math.sin(time * 0.9), 0.5, '255,250,220');
      ctx.save();
      ctx.clip(W.body);
      const p = phase(map, 'fpWave', time, 0.05 + run * 0.4);
      for (let k = 0; k < 9; k++) {
        const u = pmod(p + k / 9, 1);
        const [x, y] = onWave(W, u, (k % 3) / 3);
        glint(ctx, x, y, 26 + (k % 3) * 8, 0.62 * Math.sin(Math.PI * u), '255,255,255');
      }
      ctx.restore();
    }
    // three fish stopped in its shoulder
    for (let k = 0; k < 3; k++) {
      const q = ahead ? { u: 0 } : beat(map, `wf${k}`, W.C.x1 - 20, L.GY - 60, 5 + k * 0.4, time, 190);
      const a = q.u * TAU;
      const x = W.C.x1 - 46 + (k % 3) * 34 + (k > 2 ? 14 : 0) + Math.sin(a) * 22;
      const y = W.C.y + 78 + (k > 2 ? 38 : 0) + (k % 3) * 9 + Math.sin(a * 2) * 6;
      ctx.save();
      ctx.globalAlpha = 0.86;
      at(ctx, I.fishPiece(k % 3), x, y, 0.28 * Math.cos(a * 2) * (q.u > 0 ? 1 : 0), Math.cos(a) < 0 ? -1 : 1, 1);
      ctx.restore();
    }
    L.FOAM.forEach((f, i) => {
      const q = ahead ? { u: 0 } : beat(map, `foam${i}`, (f.x0 + f.x1) / 2, f.y, 1.9, time, 120);
      at(ctx, I.foamPiece(f), 0, f.y * (-0.02 * Math.sin(q.u * TAU) ** 2), 0, 1, 1 + 0.02 * Math.sin(q.u * TAU) ** 2);
    });
  }
  // what stands on the sea, then its ice
  for (const c of [...L.BLOCKS, ...L.CUBES]) {
    const b = I.cubeBox(L, c);
    if (b.stands && S.see(b.x0, b.x1, b.y0 - 8, b.y1)) block(S, c, b);
  }
  for (let x = 0; x < L.WIDTH; x += I.STRIP) if (S.see(x, x + I.STRIP, L.GY - 24, L.H)) both(ctx, I.groundPiece(L, x, Math.min(L.WIDTH, x + I.STRIP)));
  if (!ahead && cam.y + VIEWH > L.GY - 20) {
    // light going through the ice underfoot, and the fish stopped in it
    const net = netOf(ctx);
    const p = phase(map, 'fpNet2', time, 1);
    if (net?.setTransform) {
      if (cam.x + width > I.shoreOf(L)) {
        ctx.save();
        for (const [k, sx, dx] of [[0, 0.5, 15], [1, 0.62, -11]]) {
          net.setTransform(new DOMMatrix([sx, k ? -0.05 : 0.05, 0, 0.34, p * dx, p * 2]));
          ctx.globalAlpha = 0.42;
          ctx.fillStyle = net;
          ctx.fill(I.waterPath(L));
        }
        ctx.restore();
      }
    }
  }
  SEAFISH.forEach(([u, d, k], i) => {
    const x0 = I.shoreOf(L) + 190 + u * (L.WIDTH - I.shoreOf(L) - 260);
    if (!S.see(x0 - 60, x0 + 60, L.GY, L.H) || (L.ICE && x0 > L.ICE.x0 - 40 && x0 < L.ICE.x1 + 40)) return;
    const q = ahead ? { u: 0 } : beat(map, `sf${i}`, x0, L.GY, 6 + (i % 3), time, 110);
    const a = q.u * TAU;
    ctx.save();
    ctx.globalAlpha = 0.9;
    at(ctx, I.fishPiece(k), x0 + Math.sin(a) * 34, L.GY + d + Math.sin(a * 2) * 6 - 8, 0, (Math.cos(a) < 0 ? -1 : 1) * (i % 2 ? -0.9 : 0.9), 0.9);
    ctx.restore();
  });
  if (L.ICE && S.see(L.ICE.x0 - 20, L.ICE.x1 + 20, L.ICE.y - 40, L.ICE.y + 40)) {
    both(ctx, I.holePiece(L));
    if (!ahead && L.HOLE) steam(ctx, L.HOLE.x, L.HOLE.y - 2, time, { n: 4, rise: 34, speed: 0.22, r0: 4, r1: 12, a: 0.5, sway: 4 });
  }
  const P = L.P;
  if (P.castle && S.see(P.castle.x - 30, P.castle.x + 30, L.GY - 60, L.GY)) {
    shade(ctx, P.castle.x, P.castle.y + 2, 32, { tone: '150,110,80' });
    plant(ctx, T.castlePiece(), P.castle.x, P.castle.y);
    const q = ahead ? { u: 0 } : beat(map, 'flag', P.castle.x, P.castle.y, 0.8, time, 70);
    pennant(ctx, P.castle.x + T.CASTLE_FLAG[0], P.castle.y + T.CASTLE_FLAG[1], q.u * TAU - (ahead ? 0 : 3 * gust(time, P.castle.x)), 0.6 + 0.4 * (q.w ?? 0));
  }
  if (P.lifeguard) lifeguard(S, P.lifeguard);
}
// a point on the wave's back, `u` along it from its foot to the tip of its lip, `v` across
function onWave(W, u, v) {
  const K = [[W.X - 30 - v * 90, W.G - 20], [W.C.x1 - 10 - v * 60, W.C.y + 90], [W.C.x1 - 70, W.C.y + 26 + v * 40], [W.C.x0 + 60, W.C.y + 24 + v * 50], [W.A.x0 + 50, W.A.y - 10 + v * 40], [W.B.x0 + 40, W.B.y + v * 20], [W.B.x0 + 2, W.G - 20]];
  const q = u * (K.length - 1);
  const i = Math.min(K.length - 2, Math.floor(q));
  return [lerp(K[i][0], K[i + 1][0], q - i), lerp(K[i][1], K[i + 1][1], q - i)];
}
function pennant(ctx, x, y, p, w) {
  const pts = [];
  for (let i = 0; i <= 6; i++) pts.push([x + i * 2.6, y + 2 + Math.sin(p - i * 0.9) * i * 0.34 * w]);
  ctx.beginPath();
  pts.forEach(([a, b], i) => (i ? ctx.lineTo(a, b) : ctx.moveTo(a, b)));
  [...pts].reverse().forEach(([a, b], i) => ctx.lineTo(a, b + 9 - (6 - i) * 0.9));
  ctx.closePath();
  ctx.strokeStyle = '#b8606a';
  ctx.lineWidth = 2;
  ctx.lineJoin = 'round';
  ctx.stroke();
  ctx.fillStyle = '#ff8f80';
  ctx.fill();
}
// a block, and what's stopped in it
function block(S, c, b) {
  const { ctx, map, time, ahead } = S;
  both(ctx, I.cubeBack(S.L, c));
  const x = (b.x0 + b.x1) / 2;
  const w = b.x1 - b.x0;
  const q = ahead ? { u: 0, w: 0 } : beat(map, `bl${c.x0}`, x, b.y0 + 20, w > 200 ? 3.4 : 2.2, time, w * 0.5 + 50);
  const near = ahead ? 0 : toward(map, `bn${c.x0}`, warm(map, x, b.y1 - 6, time, w * 0.5 + 40), time, 2);
  const k = Math.sin(q.u * TAU);
  ctx.save();
  ctx.beginPath();
  ctx.rect(b.x0 + 3, b.y0 + 3, w - 6, b.y1 - b.y0 - 8);
  ctx.clip();
  if (c.holds === 'swan' || c.holds === 'splash') {
    // the water it was in, with the light on it
    const sy = b.y0 + (b.y1 - b.y0) * 0.72;
    const top = [];
    for (let i = 0; i <= 20; i++) top.push([b.x0 + (w * i) / 20, sy + Math.sin(i * 0.9 + q.u * TAU) * 2.4]);
    const g = ctx.createLinearGradient(0, sy, 0, b.y1);
    g.addColorStop(0, 'rgba(120,212,216,0.75)');
    g.addColorStop(1, 'rgba(58,150,180,0.8)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(b.x0, b.y1);
    top.forEach(([a, d]) => ctx.lineTo(a, d));
    ctx.lineTo(b.x1, b.y1);
    ctx.fill();
    if (c.holds === 'swan') {
      at(ctx, T.swanPiece(), x + 14, sy + 5 + k * 2.4, 0.035 * k);
    } else {
      const s = 1 + 0.1 * Math.sin(q.u * TAU);
      at(ctx, T.crownPiece(), x - 14, sy + 4, 0, 1, s);
      at(ctx, T.swimRingPiece(), x - 106, sy + 1 + k * 3, 0.1 + 0.06 * k);
      at(ctx, T.hatPiece(0), x - 10 + 4 * k, b.y0 + 26 - 8 * Math.sin(q.u * Math.PI) ** 2, 0.3 + q.u * TAU);
    }
    line(ctx, top, 'rgba(255,255,255,0.85)', 1.6);
  } else {
    at(ctx, T.heldSmall(c.holds), x, (b.y0 + b.y1) / 2 - 2 - 4 * Math.abs(Math.sin(q.u * TAU)), 0.12 * k + (c.holds === 'ball' ? q.u * TAU : 0.08));
  }
  // a band of light going through the block, always
  if (!ahead) {
    const u = pmod(time * 0.16 + c.x0 * 0.0017, 1);
    const gx = b.x0 - 60 + u * (w + 120);
    const g = ctx.createLinearGradient(gx - 34, 0, gx + 34, 0);
    g.addColorStop(0, 'rgba(255,255,255,0)');
    g.addColorStop(0.5, `rgba(255,255,255,${0.36 + near * 0.12})`);
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.transform(1, 0, -0.3, 1, b.y0 * 0.3 + 20, 0);
    ctx.fillRect(gx - 34, b.y0, 68, b.y1 - b.y0);
  }
  ctx.restore();
  both(ctx, I.cubeGlaze(S.L, c));
}
// The lifeguard's chair, nobody in it. His whistle swings as you pass and settles; run past, and it lifts on its cord and
// blows by itself. The cap on the post tips in the gusts and drops back.
function lifeguard(S, o) {
  const { ctx, map, time, ahead } = S;
  if (!S.see(o.x - 50, o.x + 60, o.y - 130, o.y)) return;
  shade(ctx, o.x, o.y + 2, 40, { tone: '70,120,140' });
  plant(ctx, T.chairTowerPiece(), o.x, o.y);
  const you = map.live?.you;
  const g = ahead ? 0 : gust(time, o.x);
  const b = ahead ? 0 : brush(map, 'lgWhistle', o.x, time, 60);
  const run = !ahead && you && Math.abs(you.x - o.x) < 190 && Math.abs(you.y - o.y) < 90 && (map.live.vx ?? 0) > 60 ? 1 : 0;
  const blow = ahead ? 0 : toward(map, 'lgBlow', run, time, 5);
  at(ctx, T.capPiece(), o.x + T.GUARD.cap[0], o.y + T.GUARD.cap[1] - 3 * Math.abs(g), 0.06 - 0.5 * Math.max(0, g) + 0.2 * Math.min(0, g));
  const [wx, wy] = [o.x + T.GUARD.whistle[0], o.y + T.GUARD.whistle[1]];
  const a = lerp(-0.6 * g - 0.7 * b, 1.5 + 0.12 * Math.sin(time * 31), blow);
  at(ctx, T.whistlePiece(), wx, wy, a);
  if (blow > 0.3) for (let k = 0; k < 3; k++) {
    const u = pmod(time * 1.8 + k / 3, 1);
    dot(ctx, wx - 24 - u * 18, wy - 2 - u * 9, 2.6 * (1 - u) + 0.8, 2.4 * (1 - u) + 0.8, `rgba(255,255,255,${0.9 * (1 - u) * blow})`);
  }
}

// ---------- noon ----------
function lemonade(S) {
  const { ctx, map, L, time, ahead } = S;
  const { glass, jug } = L.P;
  if (!glass || !jug || !S.see(glass.x - 60, jug.x + 60, jug.y - 90, glass.y + 6)) return;
  const q = ahead ? { p: 0, u: 0, w: 0 } : beat(map, 'pour', (glass.x + jug.x) / 2, (glass.y + jug.y) / 2, 1.5, time, 170);
  plant(ctx, T.glassPiece(), glass.x, glass.y);
  both(ctx, T.pourPiece(L));
  if (!ahead) {
    // the light in it, slow while it's stopped, running with the pour
    const pts = T.pourLine(L);
    const p = phase(map, 'fpPour', time, 0.06 + q.w * 0.7);
    for (let k = 0; k < 6; k++) {
      const u = pmod(p + k / 6, 1);
      const i = Math.min(pts.length - 2, Math.floor(u * (pts.length - 1)));
      const f = u * (pts.length - 1) - i;
      glint(ctx, lerp(pts[i][0], pts[i + 1][0], f), lerp(pts[i][1], pts[i + 1][1], f), 13, 0.85 * Math.sin(Math.PI * u), '255,255,236');
    }
    // bubbles up the glass
    for (let k = 0; k < 6; k++) {
      const u = pmod(time * 0.24 + k / 6, 1);
      dot(ctx, glass.x - 16 + ((k * 13) % 34), glass.y - 8 - u * 56, 1.5, 1.5, `rgba(255,255,255,${0.85 * Math.sin(Math.PI * u)})`);
    }
    glint(ctx, glass.x, glass.y - 40, 58, 0.3 + 0.1 * Math.sin(time * 1.2), '255,222,120');
  }
  at(ctx, T.jugPiece(), jug.x, jug.y, -0.03 * Math.sin(q.u * TAU));
  for (const c of L.CUBES) {
    const b = I.cubeBox(L, c);
    if (b.stands || !S.see(b.x0, b.x1, b.y0 - 8, b.y1)) continue;
    both(ctx, I.cubeBack(L, c));
    both(ctx, I.cubeGlaze(L, c));
    if (ahead) continue;
    const u = pmod(time * 0.2 + c.x0 * 0.003, 1);
    ctx.save();
    ctx.beginPath();
    ctx.rect(b.x0 + 3, b.y0 + 3, b.x1 - b.x0 - 6, b.y1 - b.y0 - 6);
    ctx.clip();
    glint(ctx, b.x0 - 20 + u * (b.x1 - b.x0 + 40), b.y0 + 22, 30, 0.7, '255,255,255');
    ctx.restore();
  }
}
function roof(S) {
  const { ctx, map, L, cam, time, ahead, night } = S;
  const f = L.ROOF;
  if (!f || !S.see(f.x0, f.x1, f.y - 190, f.y + 70)) return;
  both(ctx, I.roofPiece(L));
  const P = L.P;
  if (!ahead) I.panesOf(L).forEach(([a, b], i) => {
    if (!S.see(a, b, f.y - 170, f.y + 40)) return;
    // the room's light coming up through each window, breathing and leaning, its own beat
    const m = (a + b) / 2;
    const k = 0.55 + 0.45 * Math.sin(time * 0.8 + i * 1.3);
    const lean = 13 * Math.sin(time * 0.35 + i);
    ctx.save();
    ctx.beginPath();
    ctx.rect(a - 90, f.y - 210, b - a + 180, 209);
    ctx.clip();
    ctx.transform(1, 0, -lean / 150, 1, (lean / 150) * f.y, 0);
    glint(ctx, m, f.y, (b - a) * 0.72, 0.3 + 0.3 * k + night * 0.14, '255,238,190', 178);
    ctx.restore();
    for (let q = 0; q < 2; q++) {
      const u = pmod(time * 0.13 + q / 2 + i * 0.29, 1);
      glint(ctx, m + Math.sin(u * 7 + i + q * 2) * 26 + lean * u, f.y - 8 - u * 130, 4.5, 0.95 * Math.sin(Math.PI * u), '255,244,200');
    }
    light(map, cam, m, f.y + 18, 54, null, 0.85);
  });
  if (P.cart && S.see(P.cart.x - 70, P.cart.x + 90, f.y - 180, f.y)) {
    const { x, y } = P.cart;
    const q = ahead ? { p: 0, u: 0 } : beat(map, 'cart', x, y, 4, time, 110);
    shade(ctx, x, y + 2, 62, { tone: '80,100,160' });
    plant(ctx, T.cartPiece(), x, y);
    plant(ctx, T.wheelPiece(), x + T.CART.wheel[0], y + T.CART.wheel[1] + 0.6, 0, 40);
    // its bell, for nobody: it swings back, rings, and hangs still again
    const bell = ahead ? 0 : 0.75 * ring(q.u * 4, 8.5, 1.3) - 0.4 * gust(time, x) - 0.5 * brush(map, 'cartBell', x - 50, time, 40);
    at(ctx, T.bellPiece(), x + T.CART.bell[0], y + T.CART.bell[1], bell);
  }
  if (P.reel) {
    // the kite's reel: pulled round as the kite pulls, wound back as it eases
    const { x, y } = P.reel;
    const q = kiteAt(S);
    const K = L.KITE;
    const pull = Math.sin(q.u * TAU);
    shade(ctx, x, y + 2, 20, { tone: '80,100,160' });
    if (K) {
      const a = [x + 1, y + T.REEL[1] - 8.6];
      const sag = 5 - 4 * pull;
      const str = Array.from({ length: 11 }, (_, i) => [lerp(a[0], K.x - 4, i / 10), lerp(a[1], K.bottom - 3, i / 10) + sag * Math.sin((i / 10) * Math.PI)]);
      line(ctx, str, '#b98aa4', 2.2);
      line(ctx, str, '#fff8ee', 1.1);
    }
    plant(ctx, T.reelStand(), x, y);
    at(ctx, T.reelPiece(), x + T.REEL[0], y + T.REEL[1], 2.4 * pull + (ahead ? 0 : 0.12 * gust(time, x)));
  }
  if (L.HATCH) hatch(S);
}
// how far its lid is up, how long the day still has, and how long since somebody jumped on it
function lidOf({ map, time, ahead }) {
  const d = map.live?.v.day;
  const left = ahead || !d ? 99 : d.until - time;
  let open = 0;
  if (left > 0 && left <= RUN) {
    const s = time - d.from;
    open = s < 0.16 ? s / 0.16 : 1 + 0.12 * Math.exp(-(s - 0.16) * 5) * Math.sin((s - 0.16) * 22);
    if (left < 0.5) open *= smoothU(left / 0.5);
  }
  return { open, left };
}
// the warm air pouring out of it, up past the floors over it: soft light and steam, strongest as it lets go
function warmAir(S) {
  const { ctx, map, L, time, ahead } = S;
  if (!L.HATCH || ahead) return;
  const { x, y, up } = L.HATCH;
  const { open } = lidOf(S);
  if (open <= 0.05 || !S.see(x - 80, x + 80, y - up, y)) return;
  const k = Math.min(1, open) * (0.5 + 0.5 * Math.exp(-Math.min(6, thrown(map, 'hatch')) * 1.1));
  ctx.save();
  ctx.beginPath();
  ctx.rect(x - 120, y - up * 1.1, 240, up * 1.1);
  ctx.clip();
  glint(ctx, x, y, 54, 0.95 * k, '255,236,176', up);
  glint(ctx, x, y, 30, 0.8 * k, '255,250,222', up * 0.6);
  ctx.restore();
  for (let i = 0; i < 12; i++) {
    const q = pmod(time * 0.8 + i / 12, 1);
    glint(ctx, x + Math.sin(q * 6 + i * 2.2) * (9 + q * 26), y - q * up * 0.9, 9 + q * 13, 0.6 * k * Math.sin(Math.PI * q), '255,250,226', 16 + q * 26);
  }
}
// the hatch: rattling with the warm air under it; jumped on it bangs open, the air pours out of it while the day runs,
// and a broom comes up and hooks it shut
function hatch(S) {
  const { ctx, map, L, time, ahead, cam } = S;
  const { x, y } = L.HATCH;
  const { open, left: u } = lidOf(S);
  at(ctx, T.hatchFrame(), x, y);
  const rattle = ahead || open > 0.05 ? 0 : 0.045 * Math.max(0, Math.sin(time * 0.9)) ** 3 * Math.abs(Math.sin(time * 17)) + 0.12 * Math.abs(brush(map, 'hatch', x, time, 40)) * 0.4;
  if (!ahead && open < 0.05) for (let i = 0; i < 3; i++) {
    const q = pmod(time * 0.5 + i / 3, 1);
    glint(ctx, x + 22 + q * 8 - i * 20, y - 7 - q * 22, 5 + q * 7, 0.65 * Math.sin(Math.PI * q), '255,240,206');
  }
  // the broom, from inside, over the lid's far edge
  if (u > 0 && u < 2.4) {
    const k = smoothU(clamp((2.4 - u) / 0.8, 0, 1)) * smoothU(clamp(u / 0.4, 0, 1));
    ctx.save();
    ctx.beginPath();
    ctx.rect(x - 90, y - 140, 180, 137);
    ctx.clip();
    const hook = smoothU(clamp((1.6 - u) / 0.7, 0, 1));
    at(ctx, T.broomPiece(), x + 6 - 13 * hook, y + 44 - 50 * k, -0.34 * hook + 0.05 * Math.sin(time * 8));
    ctx.restore();
  }
  at(ctx, T.hatchLid(), x - 23, y - 2, -1.95 * open - rattle);
  light(map, cam, x, y, 40, null, 0.85);
}

// ---------- the kite ----------
const kiteAt = (S) => (S.kite ??= S.ahead || !S.L.P.reel ? { u: 0 } : beat(S.map, 'kite', S.L.P.reel.x, S.L.P.reel.y, 4.2, S.time, 90));
function kite(S) {
  const { ctx, L, time, ahead } = S;
  const K = L.KITE;
  if (!K || !L.P.reel) return;
  const [kx, ky] = [K.x + 214, K.top - 392];
  if (!S.see(K.x - 10, kx + 60, ky - 60, K.top)) return;
  const q = kiteAt(S);
  const x = kx + 26 * Math.sin(q.u * TAU);
  const y = ky + 13 * Math.sin(q.u * TAU * 2);
  // (its string tied where its two spars cross, its tail to its foot)
  const lean = 0.42 + 0.14 * Math.cos(q.u * TAU);
  const [bx, by] = [x - 34 * Math.sin(lean), y + 34 * Math.cos(lean)];
  const str = [];
  for (let i = 0; i <= 14; i++) {
    const u = i / 14;
    str.push([lerp(K.x, x, u ** 1.15), lerp(K.top, y, u) + 16 * Math.sin(Math.PI * u)]);
  }
  line(ctx, str, '#b98aa4', 2.4);
  line(ctx, str, '#fff8ee', 1.3);
  // its tail, bows on it
  const tail = [];
  for (let i = 0; i <= 12; i++) tail.push([bx - i * 5 + Math.sin(q.u * TAU - i * 0.7) * i * 0.8, by + i * 4 - (Math.sin(i * 0.8 + q.u * TAU) - Math.sin(q.u * TAU)) * 5 * Math.min(1, i / 3)]);
  line(ctx, tail, '#b98aa4', 1.8);
  for (let i = 0; i < 5; i++) {
    const [a, b] = tail[2 + i * 2];
    const [a1, b1] = tail[3 + i * 2 > 12 ? 12 : 3 + i * 2];
    at(ctx, T.bowPiece(i % 4), a, b, Math.atan2(b1 - b, a1 - a) - Math.PI / 2, 0.82 - i * 0.05);
  }
  at(ctx, T.kitePiece(), x, y, lean);
  if (!ahead) glint(ctx, x - 8, y - 12, 20, 0.35 + 0.3 * Math.sin(time * 1.1), '255,255,255');
}

// ---------- what you climb ----------
// (how fast the light runs up each kind: one steady pace apiece)
const UPWARD = { hose: 0.2, kite: 0.2, trail: 0.3 };
function climb(S, kind, r, i) {
  const { ctx, map, cam, time, ahead, night } = S;
  if (!S.see(r.x - 24, r.x + 24, r.top - 10, r.bottom + 4)) return;
  const art = T.climbPiece(kind, r.bottom - r.top, i);
  if (kind === 'lights') art.plant = false; // (it hangs: its end stays over the snow)
  both2(ctx, art, r.x, r.top);
  if (ahead) return;
  if (kind === 'lights') for (const [y, s] of T.bulbsOf(r.bottom - r.top)) {
    const x = Math.sin(y / 20 + i) * 4 + s * 10;
    const k = 0.5 + 0.5 * Math.sin(time * 1.6 - y * 0.06);
    glint(ctx, r.x + x, r.top + y + 2, 15, 0.35 + 0.45 * k + night * 0.15, '255,226,150');
    if (s > 0) light(map, cam, r.x, r.top + y, 34, '#ffd890', 0.6);
  } else {
    // light running up it
    const u = pmod(time * UPWARD[kind] + i * 0.4, 1);
    for (let k = 0; k < 3; k++) {
      const v = pmod(u + k / 3, 1);
      glint(ctx, r.x, lerp(r.bottom, r.top, v), kind === 'trail' ? 17 : 11, (kind === 'trail' ? 0.85 : 0.6) * Math.sin(Math.PI * v), kind === 'trail' ? '255,232,180' : '255,255,255');
    }
    if (kind === 'trail') light(map, cam, r.x, (r.top + r.bottom) / 2, 80, null, 0.5);
  }
}
const both2 = (ctx, pc, x, y) => at(ctx, pc, x, y);

// ---------- the afternoon, the evening, the night ----------
function evening(S) {
  const { ctx, map, L, cam, time, ahead, night } = S;
  const P = L.P;
  if (P.badminton && S.see(P.badminton.x - 100, P.badminton.x + 100, P.badminton.y - 110, P.badminton.y)) {
    const { x, y } = P.badminton;
    const q = ahead ? { u: 0 } : beat(map, 'rally', x, y, 1.9, time, 130);
    const net = ahead ? 0 : 0.07 * gust(time, x) + 0.05 * brush(map, 'net', x, time, 30);
    ctx.save();
    ctx.translate(x, y);
    ctx.transform(1, 0, net, 1, 0, 0);
    plant(ctx, T.netPiece(), 0, 0);
    ctx.restore();
    const a = q.u * TAU;
    const sx = x + 46 * Math.sin(a);
    const sy = y - 34 - 42 * Math.abs(Math.cos(a)) - 6;
    // two rackets left stood in the snow, and the rally going on without anybody: each leans back, whips over to meet the
    // shuttle, and shivers itself still
    for (const [k, d, hit] of [[0, -1, 0.75], [1, 1, 0.25]]) {
      const rx = x + d * 62;
      const v = pmod(q.u - hit + 0.5, 1) - 0.5;
      const whip = v < -0.07 ? -0.26 * smoothU(clamp((v + 0.24) / 0.17, 0, 1)) : v < 0 ? lerp(-0.26, 0.42, smoothU((v + 0.07) / 0.07)) : 0.42 * Math.cos(v * 38) * Math.exp(-v * 11);
      const loose = ahead ? 0 : 0.1 * gust(time, rx) + 0.16 * brush(map, `rk${k}`, rx, time, 26);
      shade(ctx, rx, y + 2, 13, { tone: '130,90,140' });
      at(ctx, T.racketPiece(k), rx, y, d * 0.12 - d * whip * Math.min(1, (q.w ?? 0) * 3 + (q.u ? 0.3 : 0)) + loose);
      dot(ctx, rx, y + 0.4, 8, 2.6, '#f4f6ff');
    }
    at(ctx, T.shuttlePiece(), sx, sy, (Math.cos(a) >= 0 ? -1 : 1) * 1.25 * (0.7 + 0.3 * Math.abs(Math.sin(a))));
    if (!ahead && q.u === 0) {
      // (stopped over the net: the streak it left is stopped too)
      for (let k = 1; k < 5; k++) dot(ctx, sx - 5 - k * 7, sy + 0.6 * k * k * 0.5, 3.4 - k * 0.5, 0.9, `rgba(255,255,255,${0.75 - k * 0.13})`);
      glint(ctx, sx, sy, 13, 0.4 + 0.3 * Math.sin(time * 1.8), '255,255,255');
    }
  }
  if (P.paddling && S.see(P.paddling.x - 60, P.paddling.x + 60, P.paddling.y - 90, P.paddling.y)) {
    const { x, y } = P.paddling;
    const q = ahead ? { u: 0 } : beat(map, 'leap', x, y, 2.3, time, 90);
    shade(ctx, x, y + 2, 46, { tone: '130,90,140' });
    plant(ctx, T.poolToyBack(), x, y);
    // somebody's splash, and nobody: stopped at its tallest (0), it drops back in, the water dips, and up it goes again,
    // a little too high
    const u = q.u;
    const up = u < 0.28 ? 1 - (u / 0.28) ** 2 : u < 0.64 ? 0 : u < 0.86 ? 1.16 * Math.sin(((u - 0.64) / 0.22) * Math.PI * 0.5) : 1 + 0.16 * Math.cos(((u - 0.86) / 0.14) * Math.PI * 0.5);
    if (up > 0.04) at(ctx, T.plopPiece(), x, y - 11, 0, 1 + 0.3 * (1 - Math.min(1, up)), up);
    if (u > 0.26 && u < 0.6) {
      const k = (u - 0.26) / 0.34;
      for (let i = 0; i < 9; i++) {
        const g = -Math.PI * (0.1 + 0.8 * (i / 8));
        dot(ctx, x + Math.cos(g) * 46 * k, y - 14 + Math.sin(g) * 34 * k + 46 * k * k, 2.8 * (1 - k * 0.7), 3.2 * (1 - k * 0.7), `rgba(200,244,250,${1 - k})`);
      }
    }
    plant(ctx, T.poolToyFront(), x, y);
    if (!ahead) for (let i = 0; i < 4; i++) {
      const v = pmod(time * 0.3 + i / 4, 1);
      dot(ctx, x - 24 + i * 16, y - 14, 8 * v, 1.2, `rgba(255,255,255,${0.85 * Math.sin(Math.PI * v)})`);
    }
  }
  if (P.campfire && S.see(P.campfire.x - 140, P.campfire.x + 140, P.campfire.y - 130, P.campfire.y)) {
    const { x, y } = P.campfire;
    const q = ahead ? { u: 0, w: 0 } : beat(map, 'fire', x, y, 1.1, time, 120);
    const f = ahead ? 0 : 0.5 + 0.5 * Math.sin(time * 1.5);
    if (!ahead) {
      glint(ctx, x, y - 22, 118 + 10 * f, 0.4 + 0.14 * f + night * 0.16, '255,190,110');
      light(map, cam, x, y - 26, 118, '#ffc27a', 0.85);
    }
    for (const d of [-1, 1]) {
      shade(ctx, x + d * 66, y + 2, 20, { tone: '120,70,120' });
      plant(ctx, T.stoolPiece(d > 0 ? 1 : 0), x + d * 66, y);
    }
    shade(ctx, x, y + 2, 30, { tone: '120,70,120' });
    const lick = (p, k) => (q.u ? k * Math.sin(q.u * TAU * 2 + p) : 0);
    at(ctx, T.flamePiece(0), x, y - 5, lick(2.6, 0.04), 1 - lick(1, 0.05), 1 + lick(1, 0.12));
    at(ctx, T.flamePiece(1), x - 1, y - 5, lick(0, 0.05), 1 - lick(0, 0.05), 1 + lick(0, 0.11));
    plant(ctx, T.firePiece(), x, y);
    at(ctx, T.flamePiece(2), x + 3, y - 4, lick(4, 0.06), 1, 1 + lick(4, 0.16));
    // two sticks stuck in the snow over it, a marshmallow on each: they sag, plump up, and are done on that side
    for (const d of [-1, 1]) {
      const b = (q.u ? 0.025 * Math.sin(q.u * TAU + d) : 0) + (ahead ? 0 : 0.05 * gust(time, x + d * 50));
      ctx.save();
      ctx.translate(x + d * 51, y);
      ctx.rotate(b);
      ctx.scale(d * -0.8, 0.8);
      both(ctx, T.stickPiece());
      ctx.restore();
      const sw = q.u ? 0.1 * Math.sin(q.u * TAU * 2 + d) : 0;
      at(ctx, T.mallowPiece(), x + d * (51 - T.MALLOW[0] * 0.8) + 20 * b, y + T.MALLOW[1] * 0.8, d * 0.3 + sw, 0.95 + sw * 0.5, 0.95 - sw * 0.5);
    }
    if (!ahead) {
      glint(ctx, x, y - 18, 24, 0.5 + 0.35 * f, '255,250,200');
      // the sparks over it, stopped where they were; they climb while it burns
      for (let i = 0; i < 9; i++) {
        const u = pmod(i / 9 + phase(map, 'fpSpark', time, q.w * 0.5) / 1, 1);
        const a = Math.min(1, (1 - u) * 2.4);
        const gx = x + Math.sin(i * 2.4 + u * 4) * (8 + u * 16);
        const gy = y - 44 - u * 62;
        glint(ctx, gx, gy, 7, a * (0.6 + 0.4 * Math.sin(time * 2 + i * 1.9)), '255,206,120');
        dot(ctx, gx, gy, 1.3, 1.3, `rgba(255,246,210,${a})`);
      }
    }
  }
  if (P.sunset && S.see(P.sunset.x - 100, P.sunset.x + 100, P.sunset.y - 150, P.sunset.y)) sunset(S, P.sunset);
  if (P.rockets && S.see(P.rockets.x - 80, P.rockets.x + 80, P.rockets.y - 220, P.rockets.y)) rockets(S, P.rockets);
  // the hammock and its tassels
  if (L.HAMMOCK && S.see(L.HAMMOCK.x0 - 30, L.HAMMOCK.x1 + 30, L.HAMMOCK.y - 60, L.HAMMOCK.y + 70)) {
    const h = L.HAMMOCK;
    I.hammockHem(h).forEach(([x, y], i) => {
      const b = ahead ? 0 : brush(map, `ham${i}`, x, time, 24) * 0.5 - 0.6 * gust(time, x);
      const ex = x + Math.sin(b) * 12;
      const ey = y - 1 + Math.cos(b) * 12;
      line(ctx, [[x, y - 2], [ex, ey]], '#a8566a', 4);
      line(ctx, [[x, y - 2], [ex, ey]], i % 2 ? '#ffdf9e' : '#ffb3a4', 2.4);
    });
    both(ctx, I.hammockPiece(h));
  }
  if (L.SPRAY && S.see(L.SPRAY.x0 - 20, L.SPRAY.x1 + 20, L.SPRAY.y - 50, L.SPRAY.y + 50)) {
    const f = L.SPRAY;
    both(ctx, I.sprayPiece(f));
    if (!ahead) {
      const run = runAt(map, (f.x0 + f.x1) / 2, f.y, time);
      const p = phase(map, 'fpSpray', time, 0.09 + run * 0.9);
      for (let k = 0; k < 9; k++) {
        const u = pmod(p + k / 9, 1);
        const x = lerp(f.x0, f.x1, u);
        glint(ctx, x, lineY(f.pts, x) + 8, 14, 0.8 * Math.sin(Math.PI * u), '255,255,255');
      }
    }
  }
}
function sunset(S, o) {
  const { ctx, map, cam, time, ahead } = S;
  const { x, y } = o;
  const q = ahead ? { u: 0 } : beat(map, 'sunset', x, y, 8, time, 100);
  // going down, nearly gone; then it's put back, with a bounce
  const u = q.u;
  const down = u < 0.66 ? smoothU(u / 0.66) : u < 0.84 ? 1 - smoothU((u - 0.66) / 0.18) * 1.12 : -0.12 * Math.cos(((u - 0.84) / 0.16) * Math.PI * 0.5);
  if (!ahead) {
    glint(ctx, x, y - 66, 126, 0.42 + 0.07 * Math.sin(time * 0.8), '255,180,140');
    light(map, cam, x, y - 60, 104, '#ffb48c', 0.9);
  }
  shade(ctx, x, y + 2, 76, { tone: '110,70,130' });
  plant(ctx, T.slabBack(), x, y);
  ctx.save();
  ctx.translate(x, y);
  ctx.clip(T.slabPicture());
  const sy = T.SLAB.sea - 3 + 20 * down;
  if (!ahead) glint(ctx, 0, sy, 62, 0.8, '255,236,170');
  dot(ctx, 0, sy, 22, 22, '#ffe28c');
  dot(ctx, -3, sy - 3, 16, 16, '#fff3bc');
  both(ctx, T.slabSea());
  if (!ahead) for (let i = 0; i < 12; i++) {
    const v = i / 12;
    const w = (6 + v * 15) * (1 - 0.4 * down);
    dot(ctx, Math.sin(i * 5.1) * 5 + Math.sin(time * 0.9 + i) * 2.4, T.SLAB.sea + 4 + v * 36, w, 1 + v * 0.7, `rgba(255,240,186,${0.4 + 0.5 * Math.sin(time * 1.2 + i * 1.7) ** 2})`);
  }
  ctx.restore();
  plant(ctx, T.slabGlaze(), x, y);
  // the two hats on the bench, side by side, tipped towards each other: they dip with the sun and hop when it's put back
  plant(ctx, T.benchPiece(), x, y);
  const hop = u > 0.84 ? 4 * Math.abs(Math.sin(((u - 0.84) / 0.16) * Math.PI * 2)) * (1 - (u - 0.84) / 0.16) : 0;
  const dip = 0.08 * smoothU(Math.min(1, u * 3)) * (u > 0.84 ? (1 - u) / 0.16 : 1);
  const w = ahead ? 0 : 0.16 * gust(time, x) + 0.12 * brush(map, 'hats', x, time, 40);
  at(ctx, T.hatPiece(2), x + 14, y - 28.6 - hop, -0.14 - dip + w * 0.7);
  at(ctx, T.hatPiece(1), x - 11, y - 28.8 - hop * 0.7, 0.1 + dip + w);
}
function rockets(S, o) {
  const { ctx, map, cam, time, ahead } = S;
  const { x, y } = o;
  const cx = x + 14;
  const q = ahead ? { u: 0, n: 0 } : beat(map, 'rocket', x, y, 5.4, time, 100);
  const u = q.u;
  shade(ctx, cx, y + 2, 36, { tone: '70,60,140' });
  const fly = clamp((u - 0.5) / 0.28, 0, 1);
  const up = u < 0.5 ? 0 : u < 0.78 ? 88 * fly ** 1.6 : 0;
  // (it shudders on its stick before it goes; the others, and the ear muffs, jump as it does)
  const shiver = u > 0.38 && u < 0.5 ? 1.1 * Math.sin(u * 420) * ((u - 0.38) / 0.12) : 0;
  const jolt = u > 0.5 ? ring((u - 0.5) * 5.4, 15, 3.4) : 0;
  // the crate's rockets, the first of them the one that goes
  [[-19, 1, -0.12], [17, 2, 0.1], [-1, 0, 0], [8, 3, 0.05]].forEach(([dx, k, r], i) => {
    if (i !== 2) at(ctx, T.rocketPiece(k), cx + dx, y - 18 - 2 * Math.abs(jolt), r + 0.06 * jolt);
  });
  const back = u < 0.78 ? 0 : 22 * (1 - smoothU((u - 0.78) / 0.22));
  if (u >= 0.5 && u < 0.78) {
    const pts = [];
    for (let i = 0; i <= 6; i++) pts.push([cx - 1 + Math.sin(i * 1.2 + time * 6) * 1.4, lerp(y - 24, y - 18 - up, i / 6)]);
    line(ctx, pts, 'rgba(255,240,214,0.55)', 6);
    glint(ctx, cx - 1, y - 14 - up, 16, 0.95, '255,220,140');
  }
  if (u < 0.78 || back < 20) at(ctx, T.rocketPiece(0), cx - 1 + shiver, y - 18 - up + back + (shiver ? 1.4 : 0), 0);
  if (u > 0.76 && u < 0.98) {
    const k = (u - 0.76) / 0.22;
    ctx.save();
    ctx.globalAlpha *= 1 - k * k;
    at(ctx, T.burstPiece(0, 66, 16), cx - 1, y - 104 + 8 * k * k, 0, 0.2 + 0.42 * (1 - (1 - k) ** 3));
    ctx.restore();
  }
  plant(ctx, T.cratePiece(), cx, y);
  at(ctx, T.muffsPiece(), cx + 20, y - 26 - 9 * Math.abs(jolt), 0.1 + 0.3 * jolt + (ahead ? 0 : 0.12 * brush(map, 'muffs', cx + 20, time, 30)));
  // the fuse, from the match left burning in the snow to the crate, its spark stopped halfway
  const fx = x - 32;
  const a = [fx + T.MATCH[0] + 2, y + T.MATCH[1] + 3];
  const fuse = Array.from({ length: 9 }, (_, i) => [lerp(a[0], cx - 21, i / 8), lerp(a[1], y - 23, i / 8) + 11 * Math.sin((i / 8) * Math.PI)]);
  const s = u === 0 ? 0.45 : u < 0.45 ? 0.45 + 0.55 * (u / 0.45) : u < 0.8 ? 1 : 0.45 * ((u - 0.8) / 0.2);
  line(ctx, fuse, '#a58a78', 2.2);
  line(ctx, fuse, '#e8d4a4', 1);
  const si = s * 8;
  const i0 = Math.min(7, Math.floor(si));
  const sp = [lerp(fuse[i0][0], fuse[i0 + 1][0], si - i0), lerp(fuse[i0][1], fuse[i0 + 1][1], si - i0)];
  if (!ahead && (u < 0.5 || u > 0.8)) {
    glint(ctx, sp[0], sp[1], 13 + 2 * Math.sin(time * 6), 0.95, '255,210,110');
    for (let i = 0; i < 5; i++) {
      const g = i * 1.26 + time * 0.5;
      const l = 4 + 4 * (0.5 + 0.5 * Math.sin(time * 3 + i * 2));
      dot(ctx, sp[0] + Math.cos(g) * l, sp[1] + Math.sin(g) * l, 1.1, 1.1, '#fff4c0');
    }
    dot(ctx, sp[0], sp[1], 1.8, 1.8, '#ffffff');
    light(map, cam, sp[0], sp[1], 56, '#ffd080', 0.8);
  }
  shade(ctx, fx, y + 2, 10, { tone: '70,60,140' });
  plant(ctx, T.matchPiece(), fx, y);
  if (!ahead) {
    // its flame, leaning with the gusts
    const [mx, my] = [fx + T.MATCH[0], y + T.MATCH[1]];
    const g = 0.5 * gust(time, fx) + 0.06 * Math.sin(time * 5.3);
    glint(ctx, mx, my - 6, 24, 0.55, '255,190,100');
    for (const [h, w, c] of [[15, 4.4, '#ff9f62'], [10, 3, '#ffd37c'], [5.6, 1.7, '#fffbe4']]) {
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.moveTo(mx - w, my - 1);
      ctx.quadraticCurveTo(mx - w * 1.1, my - h * 0.5, mx + g * h, my - h);
      ctx.quadraticCurveTo(mx + w * 1.1, my - h * 0.5, mx + w, my - 1);
      ctx.quadraticCurveTo(mx, my + 2, mx - w, my - 1);
      ctx.fill();
    }
    light(map, cam, mx, my - 5, 46, '#ffd080', 0.7);
  }
}
function top(S) {
  const { ctx, map, L, cam, time, ahead } = S;
  if (L.CLOUD && S.see(L.CLOUD.x0 - 30, L.CLOUD.x1 + 30, L.CLOUD.y - 10, L.CLOUD.y + 60)) both(ctx, I.cloudPiece(L.CLOUD));
  const f = L.SUMMIT;
  if (!f || !S.see(f.x0, f.x1, f.y - 60, f.y + 90)) return;
  both(ctx, I.summitPiece(f));
  both(ctx, I.poolPiece(f));
  const m = (f.p0 + f.p1) / 2;
  if (!ahead) {
    ctx.save();
    ctx.clip(I.poolShape(f, 3.4));
    // the sky in it: small stars, the colours of the fireworks over it, and the Tail Star, only ever here
    for (let i = 0; i < 12; i++) {
      const x = f.p0 + 12 + pmod(i * 0.618, 1) * (f.p1 - f.p0 - 24);
      dot(ctx, x, f.y + 3 + (i % 4) * 5, 1, 0.8, `rgba(255,255,255,${0.35 + 0.6 * Math.sin(time * (0.7 + (i % 3) * 0.2) + i * 2) ** 2})`);
    }
    glint(ctx, f.p0 + 24, f.y + 9, 34, 0.4 + 0.12 * Math.sin(time * 0.6), '255,160,200');
    glint(ctx, f.p1 - 26, f.y + 9, 34, 0.4 + 0.12 * Math.sin(time * 0.7 + 2), '150,240,214');
    const w = Math.sin(time * 1.1);
    const sx = m + 8;
    const sy = f.y + 10;
    for (let i = 0; i < 9; i++) glint(ctx, sx - 8 - i * 5.4, sy + i * 0.9 + Math.sin(time * 1.3 - i * 0.5) * 1.2, 8 - i * 0.6, 0.75 - i * 0.07, '255,232,168');
    glint(ctx, sx, sy, 24 + w * 2, 0.95, '255,240,190');
    ctx.restore();
    at(ctx, starPiece(), sx, sy, 0.06 * w, 1 + 0.05 * w, 0.72);
    // its light standing over the pool
    ctx.save();
    ctx.beginPath();
    ctx.rect(f.p0 - 20, f.y - 110, f.p1 - f.p0 + 40, 110);
    ctx.clip();
    glint(ctx, m, f.y, 78, 0.34 + 0.08 * w, '255,240,200', 92);
    ctx.restore();
    light(map, cam, m, f.y + 2, 76, null, 0.8);
  }
  // Yuzu, once she's been told why her tail grew: the game's own drawing of her, both tails, stood by her own star
  const home = L.P.yuzu;
  if (home && !ahead && map.live?.home && S.see(home.x - 40, home.x + 40, home.y - 70, home.y)) {
    shade(ctx, home.x, home.y + 2, 18, { tone: '70,60,140' });
    const { look, gear } = NPCS.yuzu;
    drawHero(ctx, (HOME ??= { ...look, tails: 2 }), gear, home.x, home.y, { pose: 'idle', time, seed: 5, facing: -1 });
  }
}
let HOME = null;
const starPiece = () => piece('fp:tailstar', [-13, -13, 13, 13], (P) => {
  const p = new Path2D();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i / 10) * TAU;
    const b = a + TAU / 10;
    const r0 = i % 2 ? 5.6 : 10.6;
    const r1 = i % 2 ? 10.6 : 5.6;
    const mx = ((Math.cos(a) * r0 + Math.cos(b) * r1) / 2);
    const my = ((Math.sin(a) * r0 + Math.sin(b) * r1) / 2);
    if (!i) p.moveTo(mx, my);
    else p.quadraticCurveTo(Math.cos(a) * r0, Math.sin(a) * r0, mx, my);
  }
  p.quadraticCurveTo(0, -10.6, (Math.cos(-Math.PI / 2) * 10.6 + Math.cos(-Math.PI / 2 + TAU / 10) * 5.6) / 2, (Math.sin(-Math.PI / 2) * 10.6 + Math.sin(-Math.PI / 2 + TAU / 10) * 5.6) / 2);
  p.closePath();
  P.add(p, '#fff4c4', true, { lc: '#f0c46a', lw: 1.2 });
  P.detail(p, 'rgba(255,255,255,0.4)');
});

// ---------- signs, lamps, the washing line, the ways out ----------
function sign(S, s) {
  const { ctx, map, cam, time, ahead } = S;
  shade(ctx, s.x, s.y + 2, 34, { tone: '80,90,150' });
  plant(ctx, T.signPiece(s.say, s.y), s.x, s.y);
  if (ahead) return;
  // the light going through its slab, corner to corner
  const u = pmod(time * 0.14 + s.x * 0.0031, 1);
  ctx.save();
  ctx.beginPath();
  ctx.rect(s.x - 27, s.y - 44, 54, 42);
  ctx.clip();
  glint(ctx, s.x - 44 + u * 88, s.y - 40 + u * 34, 24, 0.36, '255,255,255');
  ctx.restore();
  light(map, cam, s.x, s.y - 24, 46, null, 0.62);
}
function lolly(S, l, k) {
  const { ctx, map, time, ahead, night } = S;
  shade(ctx, l.x, l.foot + 1, 13, { tone: '80,90,150' });
  if (!ahead) glint(ctx, l.x, l.foot + T.LOLLY.mid, 34, 0.32 + 0.1 * Math.sin(time * 1.2 + l.x) + night * 0.3, rgbOf(l.c));
  plant(ctx, T.lollyPiece(l.c, l.foot, k), l.x, l.foot);
  if (ahead) return;
  glint(ctx, l.x, l.foot + T.LOLLY.mid, 11, 0.45 + 0.25 * Math.sin(time * 1.2 + l.x), '255,255,240');
  // it drips when you stand by it
  const q = beat(map, `lo${l.x}:${l.foot}`, l.x, l.foot, 1.5, time, 44);
  if (q.u > 0) {
    const u = q.u;
    if (u < 0.5) dot(ctx, l.x + 4, l.foot - 18 + u * 3, 1.2 + u * 1.4, 1.4 + u * 2, l.c);
    else dot(ctx, l.x + 4, l.foot - 16 + 16 * ((u - 0.5) / 0.5) ** 2, 1.8, 2.3, l.c);
  }
}
function washing(S) {
  const { ctx, map, L, cam, width, time, ahead } = S;
  const z = map.ziplines?.[0] ?? L.LINE;
  if (!S.see(Math.min(z.x1, z.x2) - 20, Math.max(z.x1, z.x2) + 20, z.y1 - 20, z.y2 + 60)) return;
  const ride = z.rideD != null && !ahead;
  const len = Math.hypot(z.x2 - z.x1, z.y2 - z.y1);
  const u = ride ? clamp(z.rideD / len, 0, 1) : 0.006;
  const dip = ahead ? 0 : toward(map, 'zipDip', ride ? 1 : 0, time, 4);
  const p = (v) => {
    const k = v < u ? v / Math.max(0.01, u) : (1 - v) / Math.max(0.01, 1 - u);
    return [lerp(z.x1, z.x2, v), lerp(z.y1, z.y2, v) + 5 * dip * k];
  };
  const seen = (x, y) => ahead || onScreen(cam, width, x - 50, x + 50, y - 60, y + 60);
  if (seen(z.x1, z.y1)) {
    shade(ctx, z.x1, z.y1 + z.hang + 2, 14, { tone: '80,90,150' });
    plant(ctx, T.postPiece(z.hang, true), z.x1, z.y1 + z.hang);
  }
  if (seen(z.x2, z.y2)) {
    shade(ctx, z.x2, z.y2 + z.hang + 2, 14, { tone: '80,90,150' });
    plant(ctx, T.postPiece(z.hang, false), z.x2, z.y2 + z.hang);
  }
  const pts = [p(0), ...(u > 0.02 ? [p(u)] : []), p(1)];
  line(ctx, pts, '#8a5f96', 3);
  line(ctx, pts, '#fff8ee', 1.6);
  // the washing, pegged out along it, stiff as boards: it only knocks about when somebody goes by or the day runs
  const n = 9;
  for (let i = 0; i < n; i++) {
    const v = 0.07 + (i / (n - 1)) * 0.85;
    const [x, y] = p(v);
    if (!seen(x, y)) continue;
    const near = ride ? Math.exp(-(((v - u) * len) ** 2) / 5000) : 0;
    const run = ahead ? 0 : runAt(map, x, y, time);
    const k = ahead ? 0 : toward(map, `wash${i}`, Math.max(near, run * 0.6), time, near > 0.1 ? 8 : 1.1);
    const a = (ahead ? 0 : -0.3 * gust(time, x)) + k * 0.36 * Math.sin(time * 6.2 + i);
    at(ctx, T.washPiece(T.WASH[i % T.WASH.length]), x, y + 1, a, 0.9);
  }
  const [tx, ty] = p(u);
  if (seen(tx, ty)) at(ctx, T.trolleyPiece(), tx, ty, ride ? 0.12 : 0.04 * Math.sin(time * 1.4));
}
function ways(S) {
  const { ctx, map, L, cam, time, ahead, night } = S;
  for (const d of L.DOORS) {
    if (!S.see(d.x - 80, d.x + 140, d.y - 130, d.y + 10)) continue;
    if (d.kind === 'springs') {
      shade(ctx, d.x, d.y + 2, 60, { tone: '150,110,80' });
      plant(ctx, T.springsDoor(), d.x, d.y);
      if (ahead) continue;
      glint(ctx, d.x + 2, d.y - 34, 46, 0.35 + 0.12 * Math.sin(time * 1.1) + night * 0.2, '255,226,190');
      for (let k = 0; k < 2; k++) steam(ctx, d.x - 8 + k * 22, d.y - 14, time, { n: 5, rise: 78, speed: 0.17, r0: 4, r1: 13, seed: k * 0.4, a: 0.5, sway: 7, lean: 22 });
      light(map, cam, d.x, d.y - 36, 64, null, 0.7);
      light(map, cam, d.x + 72, d.y - 96, 60, null, 0.75);
    } else {
      shade(ctx, d.x, d.y + 2, 50, { tone: '120,110,190' });
      plant(ctx, T.skyDoor(), d.x, d.y);
      if (ahead) continue;
      glint(ctx, d.x, d.y - 34, 40, 0.5 + 0.16 * Math.sin(time * 0.9), '255,255,255');
      for (let k = 0; k < 7; k++) {
        const u = pmod(time * 0.16 + k / 7, 1);
        glint(ctx, d.x + Math.sin(u * 5 + k * 2.1) * 15, d.y - 6 - u * 58, 7 + 6 * u, 0.75 * Math.sin(Math.PI * u), '255,255,255');
      }
      light(map, cam, d.x, d.y - 40, 76, null, 0.7);
      light(map, cam, d.x, d.y - 100, 44, null, 0.7);
    }
  }
}

// ---------- over it, still behind the walkers ----------
const FLAKES = [];
{
  const r = rng(83);
  for (let i = 0; i < 64; i++) FLAKES.push({ x: r(), y: r(), z: 0.6 + r() * 0.8, vx: 10 + r() * 16, vy: 16 + r() * 18, w: r() * TAU, s: 1.1 + r() * 1.3 });
}
export function drawPeakLife(ctx, map, cam, width, height, time) {
  if (!isPeak(map)) return;
  const L = layoutOf(map);
  VIEWH = height;
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  // frost blown along the long floors and off their ends
  const floors = [...L.LEDGES, ...L.PORCH, ...L.BLOCKS, L.ROOF, L.SUMMIT].filter((f) => f && f.x1 - f.x0 > 290);
  floors.push({ x0: I.shoreOf(L), x1: L.ICE?.x0 ?? L.WIDTH, y: L.GY, ground: true });
  floors.forEach((f, k) => {
    if (!onScreen(cam, width, f.x0 - 10, f.x1 + 70, f.y - 30, f.y + 60)) return;
    const w = f.x1 - f.x0;
    const n = Math.round(w / 74);
    for (let i = 0; i < n; i++) {
      const u = pmod(time * (30 + (i % 4) * 7) + (i * w) / n + k * 37, w + 60);
      const x = f.x0 + u;
      if (!vis(cam, width, x - 20, x + 20)) continue;
      const off = Math.max(0, u - w);
      const y = (f.ground ? groundY(L, x) : f.y) - 4 - 3 * Math.sin(time * 1.1 + i * 1.9) + off * off * 0.012;
      const a = Math.min(1, u / 40) * (off ? 1 - off / 60 : 1);
      glint(ctx, x, y, 11 + (i % 3) * 5, 0.5 * a, '255,255,255');
      glint(ctx, x - 12, y + 1.4, 8 + (i % 3) * 3, 0.36 * a, '255,255,255');
    }
  });
  day(ctx, map, L, cam, width, time);
  ctx.restore();
  // snow, hardly falling
  ctx.save();
  const inside = L.ROOM;
  for (const f of FLAKES) {
    const x = pmod(f.x * (width + 40) + time * f.vx * f.z + Math.sin(time * 0.7 + f.w) * 9 - cam.x * f.z * 0.6, width + 40) - 20;
    const y = pmod(f.y * (height + 40) + time * f.vy * f.z - cam.y * f.z * 0.6, height + 40) - 20;
    const X = x + cam.x;
    const Y = y + cam.y;
    if (inside && X > inside.x0 && X < inside.x1 && Y > inside.top - 40 && Y < inside.y + 10) continue;
    dot(ctx, x, y, f.s * f.z + 0.5, f.s * f.z + 0.5, rgba(tone(Y).deep, 0.28));
    dot(ctx, x, y, f.s * f.z, f.s * f.z, 'rgba(255,255,255,0.92)');
  }
  ctx.restore();
}
// The day let out: its warmth going out from the hatch in a soft ring, and, wherever it has got to, the warm air rising.
function day(ctx, map, L, cam, width, time) {
  const d = map.live?.v.day;
  if (!d || d.until < 0) return;
  const s = time - d.from;
  if (s > 0 && s < 4) {
    const r = s * 620;
    const a = 0.4 * (1 - s / 4);
    const g = ctx.createRadialGradient(d.x, d.y, Math.max(0, r - 130), d.x, d.y, r + 24);
    g.addColorStop(0, 'rgba(255,232,176,0)');
    g.addColorStop(0.75, `rgba(255,232,176,${a})`);
    g.addColorStop(1, 'rgba(255,232,176,0)');
    ctx.fillStyle = g;
    ctx.fillRect(cam.x, cam.y, width, VIEWH);
  }
  for (let i = 0; i < 30; i++) {
    const u = pmod(time * 0.12 + i * 0.5698, 1);
    const x = cam.x + pmod(i * 0.7549 + 0.13 * Math.sin(i * 3.1), 1) * width + Math.sin(u * 6 + i) * 18;
    const y = cam.y + VIEWH * (1.04 - u * 1.1);
    const a = runAt(map, x, y, time) * Math.sin(Math.PI * u);
    if (a > 0.02) {
      glint(ctx, x, y, 9 + (i % 3) * 3, 0.65 * a, '255,226,150');
      dot(ctx, x, y, 1.5, 1.5, `rgba(255,250,224,${a})`);
    }
  }
}

// ---------- in front of the walkers ----------
export function drawPeakFront(ctx, map, cam, width, height, time) {
  if (!isPeak(map)) return;
  const L = layoutOf(map);
  VIEWH = height;
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  if (L.FLOOR && onScreen(cam, width, L.FLOOR.b0 - 20, L.FLOOR.b1 + 20, L.FLOOR.y - 20, L.FLOOR.y + 20)) both(ctx, R.pondLip(L));
  // low foam where the wave's lip comes down and where its back comes up, round your ankles
  if (L.WAVE) {
    const W = I.waveOf(L);
    for (const [x0, i] of [[W.B.x0 - 44, 0], [W.X - 34, 1]]) if (onScreen(cam, width, x0 - 10, x0 + 80, L.GY - 20, L.GY + 10)) both(ctx, spumePiece(x0, L.GY, i));
  }
  ctx.restore();
}
const spumePiece = (x0, y, i) => piece(`fp:spume:${i}:${x0}`, [x0 - 8, y - 18, x0 + 82, y + 10], (P) => {
  const r = rng(i + 3);
  const p = new Path2D();
  const at0 = [];
  for (let k = 0; k <= 6; k++) at0.push([x0 + 4 + k * 11, y + 1 - r() * 2, 5.4 + 5 * Math.sin((k / 6) * Math.PI) + r() * 2]);
  for (const [x, yy, s] of at0) {
    p.moveTo(x + s, yy);
    p.ellipse(x, yy, s, s * 0.8, 0, 0, TAU);
  }
  P.add(p, '#fafffe', true, { lc: '#6fb8c4', lw: 1.2 });
  for (const [x, yy, s] of at0) P.stroke([0, 1, 2, 3].map((q) => [x + Math.cos(0.6 + q * 0.5) * s * 0.6, yy + Math.sin(0.6 + q * 0.5) * s * 0.46]), 'rgba(150,216,216,0.7)', 1);
}, { out: '#6fb8c4', lw: 1.2 });

// every piece, for the build check
export const peakPieces = (L) => [...I.icePieces(L), ...T.thingPieces(L), ...R.roomPieces(L)];
