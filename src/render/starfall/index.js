// Starfall Heights (remade from scratch 2026-12-16; docs/remakes/starfall-heights.md; data/maps/starfall.js, `painted:
// 'starfall'`): the moon's in for repairs, and every old one they ever used is still hanging in the rack.
//   drawStarBack    the far view (back.js; scenery.js)
//   drawStarGround  behind the walkers (scenery.js BEHIND_GROUND; the floor is `painted`): the whale, the old moons, the
//                   moon in its stand with the crew on it, the sorting office, the moondust, the ways out, what's about
//   drawStarStreet  (town.js drawStreet, every frame): where you are, and how far the story has got (the terrace open, the
//                   whale awake, her lantern, the dream net hung)
//   drawStarLife    over it, still behind the walkers: stars coming down, the light of a full moon, drops of night
//   drawStarFront   in front of the walkers: the pool's water over whoever's in it, its stars, a little dust in the air
// Everything still is painted once (kit.js pieces) in moon.js, office.js, land.js, doors.js and whale.js, from the layout;
// only what moves is drawn live, and it moves because of something: you, a star landing, the wind, or the moon going round.
import { paintAhead } from '../bossart/kit.js';
import { live, remember, blank, toward, brush, passed, settle, thrown, vis, ringAt } from '../livekit.js';
import { liftOffset } from '../../world/physics.js';
import { layoutOf, groundY, BAND } from './layout.js';
import { turnOf, lightAt, TURN } from './turn.js';
import { TAU, clamp, smoothU, lerp, rnd, poly, both, at, plantPiece as plant } from './paint.js';
import { starsOf } from './letters.js';
import * as M from './moon.js';
import * as O from './office.js';
import * as G from './land.js';
import * as D from './doors.js';
import { drawStarFar } from './back.js';
import { drawWhale } from './whale.js';
import { drawCrew } from './residents.js';

let VIEWH = 360;
const isStar = (map) => map?.look?.painted === 'starfall';
const pmod = (a, b) => ((a % b) + b) % b;
const nightOf = (map) => clamp(((map.night ?? 0) - 0.15) / 0.5, 0, 1);
const onScreen = (cam, width, x0, x1, y0, y1) => vis(cam, width, x0, x1) && y1 - cam.y > -50 && y0 - cam.y < VIEWH + 50;
// the wind off the pier: it comes over from the east every so often, and everything loose answers it in its turn
const GUST = { every: 13, speed: 380 };
const swing = (L, x, time, o) => settle(passed(L.WIDTH - x, time, GUST), o);
const near = (map, x, y, rx, ry = 60) => {
  const q = map.live?.you;
  return Boolean(q) && Math.abs(q.x - x) < rx && Math.abs(q.y - y) < ry;
};

// ---------- where you are ----------
export function drawStarStreet(ctx, map, cam, width, time, hero) {
  if (!isStar(map)) return;
  const s = remember(map, time, hero, map.groundY);
  s.story = { terrace: Boolean(hero?.terraceOpen), awake: Boolean(hero?.whaleAwake), lamp: Boolean(hero?.whaleLamp), net: Boolean(hero?.netHung) };
}

// ---------- the far view ----------
export function drawStarBack(ctx, t, cam, width, height, time, layerY, air, map) {
  if (layerY && isStar(map)) drawStarFar(ctx, cam, width, height, time, layerY, map);
}

// ---------- behind the walkers ----------
export function drawStarGround(ctx, map, cam, width, time) {
  if (!isStar(map)) return;
  const L = layoutOf(map);
  VIEWH = map.viewW ? (map.viewW * 9) / 16 : 360;
  paintAhead(ctx, map, cam, (g, c, w, h) => {
    const keep = VIEWH;
    VIEWH = h + 4000;
    scene(g, { ...blank(map), springs: [] }, L, { x: 0, y: 0 }, w, 0, true);
    VIEWH = keep;
  });
  live(map, time);
  const keep = (map.sfLights ??= []);
  keep.length = 0;
  scene(ctx, map, L, cam, width, time, false);
  if ((map.night ?? 0) > 0) (map.skyLights ??= []).push(...keep);
}
const light = (map, cam, x, y, r, c = null, hole = 0.8) => {
  if ((map.night ?? 0) <= 0 || !map.sfLights) return;
  const X = x - cam.x;
  const Y = y - cam.y;
  if (X < -r || Y < -r || X > (map.viewW ?? 640) + r || Y > VIEWH + r) return;
  map.sfLights.push(c ? { x: X, y: Y, r, c, hole } : { x: X, y: Y, r, hole, glow: false });
};
// a soft round light
function glow(ctx, x, y, r, a, c = '255,255,255', ry = r) {
  if (a <= 0.01) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, ry / r);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
  g.addColorStop(0, `rgba(${c},${a})`);
  g.addColorStop(0.35, `rgba(${c},${a * 0.5})`);
  g.addColorStop(1, `rgba(${c},0)`);
  ctx.fillStyle = g;
  ctx.fillRect(-r, -r, r * 2, r * 2);
  ctx.restore();
}
const WARM = '255,238,180';

function scene(ctx, map, L, cam, width, time, ahead) {
  const T = turnOf(map);
  const S = { ctx, map, L, cam, width, time, ahead, T, night: nightOf(map), story: map.live?.story ?? {}, see: (x0, x1, y0, y1) => ahead || onScreen(cam, width, x0, x1, y0, y1) };
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  if (L.WHALE) {
    drawWhale(S, S.story, glow);
    if (ahead) drawWhale(S, { awake: true, lamp: true }, glow);
  }
  drifts(S);
  rack(S);
  if (L.CHEST) office(S);
  if (L.MOON) moon(S);
  for (let x = 0; x < L.WIDTH; x += G.STRIP) if (S.see(x, x + G.STRIP, L.GY - 40, L.H)) both(ctx, G.groundPiece(L, x));
  if (!ahead && S.see(0, L.WIDTH, L.GY - 30, L.H)) dust(S);
  if (L.POOL && S.see(L.POOL.x0, L.POOL.x1, L.GY, L.H)) pool(S);
  ways(S);
  if (L.CABINET && S.see(L.CABINET.x0, L.CABINET.x1, L.CABINET.y, L.GY)) plant(ctx, O.cabinetPiece(L), L.CABINET.x0, L.CABINET.y, 0, L.GY - L.CABINET.y + 1);
  if (L.NET) net(S);
  about(S);
  if (L.PEDAL) pedal(S);
  L.SIGNS.forEach((s, i) => S.see(s.x - 44, s.x + 44, s.y - 92, s.y + 6) && sign(S, s, i));
  ctx.restore();
}

// ---------- the low drifts behind the floor ----------
function drifts({ ctx, L, see }) {
  for (let i = 0; i * 260 < L.WIDTH + 200; i++) {
    const x = i * 260 + 90 * rnd(i * 2.9);
    if (see(x - 190, x + 190, L.GY - 60, L.GY)) at(ctx, G.driftPiece(i % 7), x, L.GY + 2);
  }
}

// The stars that went right in, each breathing in its own time; and the wind off the pier taking the top off the dust, in
// long low wisps that lift over a rise and lie down again after it.
function dust(S) {
  const { ctx, L, cam, width, time } = S;
  for (const q of G.buried(L, cam.x - 40, cam.x + width + 40)) {
    const k = Math.sin(time * 1.1 + q.i * 2.1) ** 2;
    glow(ctx, q.x, q.y, 26 + 22 * k, (0.1 + 0.55 * k) * (1 - 0.4 * q.deep), ['255,240,180', '255,206,204', '198,222,255'][q.c]);
  }
  ctx.lineCap = 'round';
  for (let i = 0; i < 26; i++) {
    const pace = 52 + 34 * rnd(i * 3.1);
    const span = L.WIDTH + 300;
    const x = L.WIDTH + 100 - pmod(time * pace + rnd(i * 7.7) * span, span);
    const len = 46 + 50 * rnd(i * 2.3);
    if (!S.see(x, x + len, L.GY - 50, L.GY)) continue;
    const lift = 3 + 9 * rnd(i * 5.1);
    const a = 0.55 + 0.35 * Math.sin(time * 1.3 + i);
    const y = (p) => groundY(L, clamp(p, 0, L.WIDTH)) - lift - 3 * Math.sin(p * 0.05 + time * 1.6 + i);
    const g = ctx.createLinearGradient(x, 0, x + len, 0);
    g.addColorStop(0, 'rgba(255,252,255,0)');
    g.addColorStop(0.3, `rgba(255,252,255,${a})`);
    g.addColorStop(1, 'rgba(255,252,255,0)');
    ctx.strokeStyle = g;
    ctx.lineWidth = 1.5 + rnd(i);
    ctx.beginPath();
    for (let k = 0; k <= 8; k++) {
      const p = x + (len * k) / 8;
      if (k) ctx.lineTo(p, y(p));
      else ctx.moveTo(p, y(p));
    }
    ctx.stroke();
  }
}

// ---------- the rack of old moons ----------
function rack(S) {
  const { ctx, map, L, time, ahead, T } = S;
  L.OLD.forEach((f, i) => {
    const s = M.oldShape(f);
    if (!S.see(f.x0 - 10, f.x1 + 10, f.y - 120, f.y + s.bottom)) return;
    const on = !ahead && near(map, (f.x0 + f.x1) / 2, f.y + 10, s.m + 6, 26);
    const ring = on ? toward(map, `on${i}`, 1, time, 5) : toward(map, `on${i}`, 0, time, 0.8);
    if (!f.sunk) {
      const [px, py] = M.threads(ctx, f.x0, f.x1, f.y + s.ends, ring);
      at(ctx, M.pinPiece(), px, py, 0, 1 + 0.5 * ring + 0.2 * Math.sin(time * 1.3 + i * 2));
    }
    at(ctx, M.oldPiece(L, f, i), f.x0, f.y);
    // it lights a little where you stand on it, and all of it when the moon comes round
    const lit = lightAt(map, L, (f.x0 + f.x1) / 2, f.y, T);
    if (!ahead && lit > 0.01) {
      ctx.save();
      ctx.translate(f.x0, f.y);
      ctx.fillStyle = `rgba(255,250,222,${0.45 * lit})`;
      ctx.fill(s.path);
      ctx.restore();
    }
    if (!ahead && ring > 0.02 && map.live?.you) {
      ctx.save();
      ctx.translate(f.x0, f.y);
      ctx.clip(s.path);
      glow(ctx, map.live.you.x - f.x0, 4, 46, 0.5 * ring, '255,253,232', 26);
      ctx.restore();
    }
    // it's old: it sheds a little, all the time, from underneath, and the dust glitters going down
    if (!ahead && !f.sunk) for (let k = 0; k < Math.round((f.x1 - f.x0) / 22); k++) {
      const pace = 0.1 + 0.08 * rnd(k * 3.7 + i);
      const u = pmod(time * pace + rnd(k * 5.3 + i * 2), 1);
      const p = 0.06 + 0.88 * rnd(k * 2.9 + i * 7);
      const x = lerp(f.x0, f.x1, p) + 5 * Math.sin(time * 0.9 + k);
      const y = f.y + s.bottom * Math.sqrt(1 - (2 * p - 1) ** 2) * 0.96 + 4 + 74 * u;
      const a = Math.min(1, u * 8) * (1 - u) * (0.45 + 0.55 * Math.sin(time * 3.1 + k * 1.9) ** 2);
      ctx.fillStyle = `rgba(255,250,232,${a})`;
      ctx.beginPath();
      ctx.arc(x, y, 1.7 - 0.6 * u, 0, TAU);
      ctx.fill();
    }
    if (!ahead && S.night > 0) light(map, S.cam, (f.x0 + f.x1) / 2, f.y + s.bottom * 0.4, Math.max(50, s.m * 0.9), null, 0.42);
  });
  for (const [x, t, b] of L.LADDERS) {
    if (!S.see(x - 12, x + 12, t - 8, b)) continue;
    const k = ahead ? 0 : 1.4 * brush(map, `chain${x}`, x, time, 16);
    const n = Math.ceil((b - t) / M.LINK);
    ctx.save();
    ctx.beginPath();
    ctx.rect(x - 20, t - 10, 40, b - t + 8);
    ctx.clip();
    for (let i = 0; i < n; i++) at(ctx, M.linkPiece(), x + k * Math.sin((i / n) * Math.PI) * 2, t + i * M.LINK - 3);
    ctx.restore();
  }
}

// ---------- the moon ----------
function moon(S) {
  const { ctx, map, L, cam, width, time, ahead, T } = S;
  const Q = L.MOON;
  const r = Q.r + BAND.out + 14;
  const seen = S.see(Q.x - r, Q.x + r, Q.y - r, Q.y + r);
  if (ahead) {
    for (let i = 0; i < 3; i++) {
      at(ctx, M.seaPiece(i), Q.x, Q.y);
      at(ctx, M.pitPiece(i), Q.x, Q.y);
    }
  } else if (seen) {
    // the light it gives, round it
    if (T.full > 0.01) glow(ctx, Q.x, Q.y, Q.r * 1.75, 0.75 * T.full, '255,246,208');
    else glow(ctx, Q.x - Q.r * 0.3, Q.y, Q.r * 1.35, 0.3, '255,240,208');
    M.drawBall(ctx, Q, T, T.full);
    // (at night it's the brightest thing for miles, all the way up its lit side)
    if (S.night > 0) {
      light(map, cam, Q.x - Q.r * (0.42 - 0.42 * T.full), Q.y, Q.r * (0.82 + 0.4 * T.full), null, 0.92);
      for (const s of [-1, 1]) light(map, cam, Q.x - Q.r * 0.3 * (1 - T.full), Q.y + s * Q.r * 0.62, Q.r * 0.62, null, 0.8);
    }
  }
  if (seen) {
    const held = T.on ? Math.max(0, 1 - T.t * 3, (T.t - TURN.end + 1) / 1) : 1;
    if (held > 0.02) {
      ctx.save();
      ctx.globalAlpha = held;
      // what the painter's done so far: broad strokes, and the paint running down off the edge of them
      for (let i = 0; i < 9; i++) {
        const v = -0.74 + i * 0.19;
        const x = Q.x + Q.r * M.edgeAt(T.on ? T.lit : 0.1, v, 1);
        const y = Q.y + Q.r * v;
        if (S.see(x, x + 190, y - 20, y + 60)) at(ctx, M.strokesPiece(i % 4), x + 14, y, -0.5 * v);
      }
      M.bulges(0.1).forEach((v, i) => {
        const x = Q.x + Q.r * M.edgeAt(T.on ? T.lit : 0.1, v, 1);
        const y = Q.y + Q.r * v;
        // (each creeps down a little, stops, and creeps again)
        const u = pmod(time / 9 + i * 0.37, 1);
        if (S.see(x - 10, x + 10, y, y + 70)) at(ctx, M.runPiece(i % 4), x + 1, y + 6, 0, 1, 0.82 + 0.18 * smoothU(clamp(u / 0.4, 0, 1)) - 0.18 * smoothU(clamp((u - 0.9) / 0.1, 0, 1)));
      });
      const cy = Q.y - Q.r * 0.26;
      if (S.see(Q.x - 160, Q.x + 20, cy - 40, cy + 40)) at(ctx, M.chalkPiece(), Q.x - 26, cy, -0.03);
      ctx.restore();
    }
    if (!ahead) face(S);
    const tip = drawCrew(S, T);
    if (tip && !ahead && !T.on) glow(ctx, ...tip, 12, 0.35, '196,190,255');
    if (!ahead) band(S);
  }
  if (L.CRADLE) {
    const C = L.CRADLE;
    const y = C.y + (ahead ? 0 : liftOffset(C.p, map.clock ?? 0));
    if (S.see(C.x0 - 10, C.x1 + 10, Q.y - r, C.y + 40)) {
      ctx.strokeStyle = 'rgba(226,202,206,0.95)';
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      for (const x of [C.x0 + 3, C.x1 - 3]) {
        ctx.moveTo(x, y + 2);
        ctx.lineTo(x, Q.y - Math.sqrt(Math.max(0, (Q.r + BAND.out - 16) ** 2 - (x - Q.x) ** 2)));
      }
      ctx.stroke();
      at(ctx, O.cradlePiece(C.x1 - C.x0), C.x0, y);
    }
  }
  if (L.RING) {
    const R = L.RING;
    const n = Math.round((R.x1 - R.x0 - 8) / M.RAIL);
    const step = (R.x1 - R.x0 - 8) / n;
    if (S.see(R.x0, R.x1, R.y - 40, R.y)) for (let i = 0; i <= n; i++) {
      const x = R.x0 + 4 + i * step;
      if (!S.see(x, x + step, R.y - 40, R.y)) continue;
      if (i < n) at(ctx, M.railPiece(), x, R.y, 0, step / M.RAIL, 1);
      at(ctx, M.railPostPiece(), x, R.y);
      if (i === n) continue;
      // (little stars strung along the rope, lighting one after another towards the bulb in the middle)
      const mid = (R.x0 + R.x1) / 2;
      for (const u of [0.25, 0.5, 0.75]) {
        const bx = x + u * step;
        const by = R.y - 31 + 13.6 * u * (1 - u) + 4;
        const k = ahead ? 1 : Math.max(0, Math.cos(time * 2.4 + Math.abs(bx - mid) * 0.022)) ** 2;
        glow(ctx, bx, by, 8 + 10 * k, 0.25 + 0.65 * k, WARM);
        ctx.fillStyle = k > 0.3 ? '#fffbe6' : '#ffe2a4';
        ctx.beginPath();
        ctx.arc(bx, by, 2.1, 0, TAU);
        ctx.fill();
      }
    }
    for (let i = 0; R.x0 + i * M.RINGSTEP < R.x1; i++) {
      const x = R.x0 + i * M.RINGSTEP;
      if (S.see(x - 30, x + M.RINGSTEP + 30, R.y - 8, R.y + 62)) at(ctx, M.ringPiece(L, i), x, R.y);
    }
    for (const b of L.WORKLAMPS) if (S.see(b.x - 60, b.x + 60, b.y - 30, b.y + 90)) {
      const k = ahead ? 0 : 0.1 * swing(L, b.x, time, { freq: 4 });
      glow(ctx, b.x, b.y + 34, 62, 0.34, '255,228,166', 54);
      at(ctx, O.workLampPiece(), b.x, b.y, k);
    }
  }
  if (L.HATCH && S.see(L.HATCH.x - 130, L.HATCH.x + 130, L.HATCH.y - 180, L.HATCH.y + 30)) lampHouse(S);
  if (L.FOOT) foot(S);
}
// What the moon's face is doing: it's the night they're painting it with, so the stars are coming out in the paint; and the
// dust the lambs rub off the bright side drifts down over it, catching the light.
function face(S) {
  const { ctx, L, time, T } = S;
  const Q = L.MOON;
  for (let i = 0; i < 120; i++) {
    const v = -0.94 + 1.88 * rnd(i * 4.1);
    const u = -0.99 + 1.98 * rnd(i * 2.7);
    const half = Math.sqrt(1 - v * v) * 0.97;
    if (Math.abs(u) > half) continue;
    const [x, y] = [Q.x + u * Q.r, Q.y + v * Q.r];
    if (!S.see(x - 8, x + 8, y - 8, y + 8)) continue;
    const edge = M.edgeAt(T.lit, v, T.on ? 0.25 : 1);
    const on = smoothU(clamp((u - edge - 0.05) / 0.12, 0, 1));
    if (on <= 0) continue;
    const pace = 1.6 + 1.4 * rnd(i);
    const a = on * (0.2 + 0.8 * Math.sin(time * pace + i) ** 2);
    const r = 0.8 + 1.1 * rnd(i * 9) ** 2;
    if (r > 1.15) glow(ctx, x, y, r * 6, a * 0.6, '214,220,255');
    ctx.fillStyle = `rgba(244,244,255,${a})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
  }
  // (slow wide washes of its own light going over the bright side, like sun through water; and over the
  // dark, the sheen on paint that isn't dry yet)
  for (let i = 0; i < 44; i++) {
    const wet = i % 2;
    const pace = 0.034 + 0.008 * rnd(i * 7.7);
    const k = pmod(time * pace + i / 44, 1);
    const v = -0.84 + 1.68 * rnd(i * 3.9 + 1);
    const half = Math.sqrt(1 - v * v) * 0.86;
    const edge = M.edgeAt(T.lit, v, T.on ? 0.25 : 1);
    const [w0, w1] = wet ? [edge + 0.16, half] : [-half, edge - 0.16];
    if (w1 - w0 < 0.2) continue;
    const [x, y] = [Q.x + (w0 + (w1 - w0) * k) * Q.r, Q.y + v * Q.r + 14 * Math.sin(time * 0.5 + i * 2)];
    if (!S.see(x - 90, x + 90, y - 90, y + 90)) continue;
    const a = Math.min(1, 5 * Math.min(k, 1 - k));
    glow(ctx, x, y, 58 + 26 * rnd(i * 5.1), a * (wet ? 0.3 : 0.62), wet ? '150,146,236' : i % 3 ? '255,255,240' : '246,200,178');
  }
  // (soft drifts of it, few and big: small hard grains all over a pale wall look like a wall full of holes)
  for (let i = 0; i < 100; i++) {
    const fall = 0.026 + 0.018 * rnd(i * 6.1);
    const k = pmod(time * fall + rnd(i * 3.3), 1);
    const v = -0.9 + 1.8 * k;
    const u = -0.95 + 1.1 * rnd(i * 5.9) + 0.03 * Math.sin(time * 0.8 + i);
    if (Math.abs(u) > Math.sqrt(1 - v * v) * 0.94 || u > M.edgeAt(T.lit, v, T.on ? 0.25 : 1) - 0.07) continue;
    const [x, y] = [Q.x + u * Q.r, Q.y + v * Q.r];
    if (!S.see(x - 20, x + 20, y - 20, y + 20)) continue;
    const a = Math.min(1, 6 * Math.min(k, 1 - k)) * (0.6 + 0.4 * Math.sin(time * 1.6 + i * 1.7));
    const r = 9 + 9 * rnd(i * 2.2);
    glow(ctx, x + 3, y + 4, r * 1.25, 0.5 * a, '236,186,158');
    glow(ctx, x, y, r, 0.95 * a, '255,255,246');
  }
}
// the stand's band, right round the moon: only as much of it as is on screen
function band(S) {
  const { ctx, L, cam, width } = S;
  const Q = L.MOON;
  const r = Q.r + BAND.out - BAND.thick / 2;
  const inView = (a) => {
    const [x, y] = [Q.x + Math.cos(a) * r - cam.x, Q.y + Math.sin(a) * r - cam.y];
    return x > -60 && x < width + 60 && y > -60 && y < VIEWH + 60;
  };
  const n = 72;
  let from = null;
  for (let i = 0; i <= n; i++) {
    const on = i < n && (inView((i / n) * TAU) || inView(((i + 1) / n) * TAU));
    if (on && from == null) from = i;
    if (!on && from != null) {
      const [a0, a1] = [(from / n) * TAU - 0.01, (i / n) * TAU + 0.01];
      M.drawBand(ctx, Q, a0, a1);
      M.drawScale(ctx, Q, a0, a1);
      from = null;
    }
  }
}
function lampHouse(S) {
  const { ctx, map, L, cam, time, ahead, T } = S;
  const H = L.HATCH;
  const beat = 0.5 + 0.5 * Math.sin(time * 1.9);
  if (!ahead) {
    glow(ctx, H.x, H.y - 40, 120 + 70 * T.full, 0.34 + 0.08 * beat + 0.4 * T.full, WARM);
    light(map, cam, H.x, H.y - 40, 120, '#fff0c0', 0.8);
  }
  plant(ctx, M.housePiece(), H.x, H.y);
  if (!ahead) glow(ctx, H.x, H.y - 34, 40, 0.5 + 0.16 * beat + 0.3 * T.full, '255,252,226', 50);
  // its door, open, stirring on its hinge
  ctx.save();
  ctx.translate(H.x + 30, H.y);
  ctx.scale(0.8 + (ahead ? 0 : 0.06 * swing(L, H.x, time) + 0.1 * brush(map, 'leaf', H.x + 30, time, 30)), 1);
  plant(ctx, M.leafPiece(), 0, 0);
  ctx.restore();
  board(S, M.bulbSignPiece(), H.x, H.y - 141, 'bulb', [['TEMPORARY', 0, 14.4, 8, 82], ['BULB', 0, 28.6, 9, 60]], true);
}
function foot(S) {
  const { ctx, map, L, time, ahead, T } = S;
  const F = L.FOOT;
  const top = L.MOON.y + L.MOON.r + BAND.out;
  if (!S.see(F.x - 140, F.x + 140, top - 10, F.y)) return;
  plant(ctx, M.footPiece(Math.round(F.y - top)), F.x, F.y);
  // its wheel goes round with the moon, then ticks back a tooth at a time
  const back = T.on ? 0 : 0.02 * settle(pmod(time, 3), { freq: 9, damp: 3 });
  at(ctx, M.wheelPiece(), F.x, F.y - 148, ahead ? 0 : -T.roll * TAU * 2 + back);
  if (L.PEDAL) {
    // (the rod from the pedal)
    const a = -T.roll * TAU * 2 + 2.6;
    const [x1, y1] = [F.x + Math.cos(a) * 40, F.y - 148 + Math.sin(a) * 40];
    const [x0, y0] = [L.PEDAL.x + 30, L.PEDAL.y - G.PEDALTOP + 5];
    for (const [w, c] of [[5.4, '#8d5c56'], [3.4, '#d99a5c'], [1.2, '#fff0bd']]) {
      ctx.strokeStyle = c;
      ctx.lineWidth = w;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y1);
      ctx.stroke();
    }
  }
}

// ---------- the sorting office ----------
function office(S) {
  const { ctx, map, L, cam, time, ahead } = S;
  const C = L.CHEST;
  for (let i = 0; C.top + i * O.CHESTSTEP < C.bottom; i++) {
    const y = C.top + i * O.CHESTSTEP;
    if (S.see(C.x0 - 14, C.x1 + 14, y - 20, y + O.CHESTSTEP)) at(ctx, O.chestPiece(L, i), C.x0, y);
  }
  if (!ahead) for (const q of O.ajarOf(L)) {
    if (!S.see(q.x - 30, q.x + 30, q.y - 30, q.y + 20)) continue;
    // (what's in there stirs: it brightens, and now and then one floats up out of the gap and thinks better of it)
    const k = Math.sin(time * 1.5 + q.s * 1.3) ** 2;
    glow(ctx, q.x, q.y - 2, 12 + q.w * 0.3, 0.3 + 0.5 * k, '255,236,170', 13 + 5 * k);
    const u = pmod(time + q.s * 1.9, 9) / 3.4;
    if (u < 1) {
      const up = Math.sin(u * Math.PI);
      ctx.save();
      ctx.beginPath();
      ctx.rect(q.x - 30, q.y - 60, 60, 60);
      ctx.clip();
      glow(ctx, q.x, q.y + 5 - 20 * up, 16, 0.7 * up, WARM);
      at(ctx, O.loosePiece(q.s % 4), q.x + 2 * Math.sin(u * 9), q.y + 7 - 20 * up, 0.3 * Math.sin(u * 7), 0.62);
      ctx.restore();
    }
  }
  if (L.DECK && S.see(C.x1, L.DECK.x1 + 12, L.DECK.y, L.DECK.y + 150)) at(ctx, O.deckPiece(L), L.DECK.x0, L.DECK.y);
  L.SHELVES.forEach((f, i) => S.see(f.x0 - 14, f.x1 + 14, f.y - 4, f.y + 64) && at(ctx, O.shelfPiece(L, f, i), f.x0, f.y));
  L.DRAWERS.forEach((d, i) => {
    if (!S.see(d.x0 - 8, d.x1 + 8, d.y - 80, d.y + 30)) return;
    if (d.tray) {
      const [px, py] = M.threads(ctx, d.x0, d.x1, d.y);
      at(ctx, M.pinPiece(), px, py, 0, 1 + 0.2 * Math.sin(time * 1.5 + i));
      at(ctx, O.trayPiece(L, d, i), d.x0, d.y);
    } else {
      // it rattles in its slot as you land on it
      const k = ahead ? 0 : toward(map, `dr${i}`, near(map, (d.x0 + d.x1) / 2, d.y, 44, 12) ? 1 : 0, time, 4);
      at(ctx, O.drawerPiece(L, d, i), d.x0 + 5 * k * (1 - k) * Math.sin(time * 42), d.y, 0, 1);
      if (k > 0.02 && !ahead) glow(ctx, (d.x0 + d.x1) / 2, d.y + 14, 30, 0.45 * k, WARM, 14);
    }
  });
  for (const b of L.LITTLE) if (S.see(b.x - 60, b.x + 60, b.y - 20, b.y + 60)) {
    const k = ahead ? 0 : 0.12 * swing(L, b.x, time, { freq: 4.4 }) + 0.1 * brush(map, `l${b.x}`, b.x, time);
    // (hung like the moons are, on a thread up to a star)
    ctx.strokeStyle = 'rgba(206,204,255,0.62)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(b.x, b.y - 40);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
    at(ctx, M.pinPiece(), b.x, b.y - 40, 0, 1 + 0.2 * Math.sin(time * 1.3 + b.x));
    glow(ctx, b.x, b.y + 16, 46, 0.4, '255,224,150');
    at(ctx, O.lanternPiece(), b.x, b.y - 2, k);
    if (!ahead) light(map, cam, b.x, b.y + 16, 70, '#ffd98e', 0.7);
  }
}

// ---------- the net ----------
function net(S) {
  const { ctx, map, L, time, ahead } = S;
  const N = L.NET;
  if (!S.see(N.x0 - 20, N.x1 + 30, N.y - 110, L.GY)) return;
  const h = L.GY - N.y;
  plant(ctx, O.netPostPiece(h), N.x0 - 1, L.GY);
  // (a post at one end; the other's hung off a star, like everything else up here)
  ctx.strokeStyle = 'rgba(206,204,255,0.62)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(N.x1 - 2, N.y);
  ctx.lineTo(N.x1 - 2, N.y - 96);
  ctx.stroke();
  at(ctx, M.pinPiece(), N.x1 - 2, N.y - 96, 0, 1 + 0.2 * Math.sin(time * 1.5));
  // it goes down under whoever lands in it and throws them up; a star coming down does the same, a little
  const you = thrown(map, 'net');
  const star = ahead ? 99 : landing(time, 0).since;
  const give = (u, k) => (u < 0 || u > 4 ? 0 : k * Math.exp(-u * 2.4) * Math.cos(u * 11));
  const g = ahead ? 0 : give(you, 0.75) + give(star, 0.24);
  at(ctx, O.meshPiece(N.x1 - N.x0), N.x0, N.y, 0, 1, 1 + g);
}

// ---------- stars coming down ----------
// One lands every so often: in the net, then out on the dust, then in the net. `which`: 0 the net, 1 the dust.
const FALL = { every: 11, takes: 1.5 };
function landing(time, which) {
  const t = time + which * (FALL.every / 2);
  return { u: pmod(t, FALL.every) / FALL.takes, since: pmod(t, FALL.every) - FALL.takes, n: Math.floor(t / FALL.every) };
}
function stars(S) {
  const { ctx, L, time } = S;
  const spots = [L.NET && [(L.NET.x0 + L.NET.x1) / 2, L.NET.y + 22], L.P.dent && [L.P.dent.x + 330 + 260 * rnd(landing(time, 1).n), L.GY]];
  spots.forEach((p, i) => {
    if (!p) return;
    const { u, since, n } = landing(time, i);
    const c = n % 4;
    let [x, y] = p;
    if (i) y = groundY(L, x);
    if (u < 1) {
      const q = 1 - u * u * 0.5 - u * 0.5;
      [x, y] = [x - 190 * q, y - 620 * q];
      if (!S.see(x - 90, x + 20, y - 220, y + 20)) return;
      const tail = ctx.createLinearGradient(x, y, x - 60, y - 196);
      tail.addColorStop(0, `rgba(255,244,196,${0.75 * Math.min(1, u * 4)})`);
      tail.addColorStop(1, 'rgba(255,244,196,0)');
      ctx.fillStyle = tail;
      ctx.fill(poly([[x + 5, y - 1], [x - 60, y - 196], [x - 5, y + 2]]));
      at(ctx, O.loosePiece(c), x, y, u * 5);
      return;
    }
    // it hops where it's come down, twice, smaller, and lies there till its light goes
    if (!S.see(x - 70, x + 70, y - 70, y + 20)) return;
    const gone = smoothU(clamp((since - 5.4) / 1.6, 0, 1));
    const hop = since < 0.5 ? 30 * Math.sin((since / 0.5) * Math.PI) : since < 0.82 ? 11 * Math.sin(((since - 0.5) / 0.32) * Math.PI) : 0;
    if (i && since < 1.2) {
      ringAt(ctx, x, y + 2, since / 1.2, 46, 0.8, '255,250,255');
      for (let k = 0; k < 8; k++) {
        const a = Math.PI * (1.08 + (k / 7) * 0.84);
        const v = since / 1.2;
        glow(ctx, x + Math.cos(a) * 44 * v, y + Math.sin(a) * 40 * v * (1.5 - v), 7 + 6 * v, 0.6 * (1 - v), '240,234,255');
      }
    }
    if (gone >= 1) return;
    glow(ctx, x, y - 6 - hop, 40, 0.4 * (1 - gone) * (0.8 + 0.2 * Math.sin(time * 4)), WARM);
    at(ctx, O.loosePiece(c), x, y - 5 - hop, 0.3 * Math.min(1, since), 1 - gone);
  });
}

// ---------- the pool ----------
function pool(S) {
  const { ctx, map, L, time, ahead } = S;
  const Q = L.POOL;
  both(ctx, G.poolPiece(L));
  if (L.BOARD) at(ctx, G.boardOverPiece(L.BOARD.x1 - L.BOARD.x0), L.BOARD.x0, L.BOARD.y);
  if (ahead) return;
  const lit = lightAt(map, L, Q.x0, Q.y);
  for (let i = 0; i < 14; i++) {
    const x = lerp(Q.x0 + 24, Q.x1 - 30, rnd(i * 3.3));
    const y = Q.y + 3 + 15 * rnd(i * 5.1) * Math.min(1, (x - Q.x0) / 40, (Q.x1 - x) / 40);
    const pace = 0.9 + rnd(i);
    const a = 0.35 + 0.65 * Math.sin(time * pace + i * 2) ** 2;
    glow(ctx, x, y, 4 + 2.4 * rnd(i * 7), a * (0.7 + 0.3 * lit), ['255,250,224', '214,226,255', '255,226,232'][i % 3]);
  }
  light(map, S.cam, (Q.x0 + Q.x1) / 2, Q.y, 90, null, 0.5);
}

// ---------- a board hung by its top edge: how it swings, and its letters lighting one star after another ----------
function board(S, piece, x, y, key, words, still = false) {
  const { ctx, map, L, cam, time, ahead } = S;
  const a = ahead || still ? 0 : 0.05 * swing(L, x, time) + 0.07 * brush(map, `b:${key}`, x, time);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(a);
  both(ctx, piece);
  if (!ahead) {
    const all = words.flatMap((w) => starsOf(...w));
    const k = pmod(time * 9 + x * 0.1, all.length + 30);
    for (let j = 0; j < 3; j++) {
      const i = Math.floor(k) - j;
      if (all[i]) glow(ctx, ...all[i], 6, 0.9 - 0.28 * j, '255,252,230');
    }
  }
  ctx.restore();
  if (!ahead) light(map, cam, x, y + 18, 46, null, 0.78);
}
function sign(S, s, i) {
  const { ctx } = S;
  plant(ctx, G.signPostPiece(), s.x, s.y);
  at(ctx, G.signArmPiece(), s.x, s.y);
  const [[a, p], [b, q]] = G.SAYS[s.say];
  board(S, G.signPanePiece(s.say), s.x, s.y - 72, `sign${i}`, [[a, 0, 18.4, p, 62], [b, 0, 31.4, q, 62]]);
}

// ---------- the ways out ----------
function ways(S) {
  const { ctx, map, L, cam, time, ahead, T } = S;
  for (const d of L.DOORS) {
    if (!S.see(d.x - 80, d.x + 80, d.y - 140, d.y + 10)) continue;
    const beat = 0.5 + 0.5 * Math.sin(time * 1.2 + d.x);
    const open = d.kind !== 'terrace' || S.story.terrace;
    if (!ahead) glow(ctx, d.x, d.y - 40, 96, 0.26 + 0.06 * beat, d.kind === 'terrace' ? '236,230,255' : '255,240,210');
    // (its name stands behind the arch, so its feet go down out of sight)
    const k = d.kind;
    board(S, D.namePiece(k), d.x, d.y - 132, `door${k}`, [[D.NAMES[k], 0, 18.2, 8.4, 88]], true);
    if (d.kind === 'garden') {
      plant(ctx, D.gardenPiece(), d.x, d.y);
      const lit = lightAt(map, L, d.x, d.y, T);
      D.GARDEN_BLOOMS.forEach(([x, y, a], i) => {
        const o = 0.62 + 0.14 * S.night + 0.4 * lit + (ahead ? 0 : 0.06 * swing(L, d.x, time, { freq: 5 }));
        at(ctx, D.trumpetPiece(i), d.x + x, d.y + y, a, o, o * (0.85 + 0.15 * lit));
      });
    } else if (d.kind === 'pier') {
      plant(ctx, D.pierPiece(), d.x, d.y);
      const sway = ahead ? 0 : 0.2 * swing(L, d.x, time) + 0.06 * Math.sin(time * 1.1);
      glow(ctx, d.x, d.y - 66, 40, 0.5, '255,228,160');
      at(ctx, O.lanternPiece(), d.x, d.y - 84, sway);
    } else {
      plant(ctx, D.terracePiece(), d.x, d.y);
      const shut = ahead ? 1 : toward(map, 'terrace', open ? 0 : 1, time, 0.8);
      if (shut > 0.01) {
        ctx.save();
        ctx.globalAlpha = shut;
        for (let i = 0; i < 5; i++) at(ctx, D.moonbarPiece(), d.x - 26 + i * 13, d.y - 46, 0, 0.8 + 0.3 * Math.sin(time * 1.6 + i * 1.1), [0.7, 0.9, 0.96, 0.9, 0.7][i]);
        ctx.restore();
      } else glow(ctx, d.x, d.y - 46, 46, 0.25 + 0.2 * beat, '255,250,232');
    }
    if (!ahead) light(map, cam, d.x, d.y - 44, 84, null, 0.8);
  }
}

// ---------- what's been left about ----------
function about(S) {
  const { ctx, map, L, cam, time, ahead, T } = S;
  const { dent, buckets, puddle, tickets, desk, jars, scope, hook, lantern } = L.P;
  if (dent && S.see(dent.x - 70, dent.x + 70, dent.y - 40, dent.y + 20)) {
    both2(ctx, G.dentPiece(), dent.x, dent.y);
    const b = 0.5 + 0.5 * Math.sin(time * 1.4);
    if (!ahead) glow(ctx, dent.x, dent.y + 2, 46, 0.3 + 0.3 * b, WARM, 18);
    G.PEGS.forEach((x, i) => plant(ctx, G.pegPiece(i), dent.x + x, dent.y));
    // the ribbon, peg to peg, lifting in the wind
    const k = ahead ? 0 : swing(L, dent.x, time, { freq: 5 }) + brush(map, 'ribbon', dent.x, time);
    ctx.lineCap = 'round';
    for (const [w, c] of [[3.6, '#d96c7c'], [2.2, '#ff9d96']]) {
      ctx.strokeStyle = c;
      ctx.lineWidth = w;
      ctx.beginPath();
      G.PEGS.slice(1).forEach((x, i) => {
        const a = G.PEGS[i];
        ctx.moveTo(dent.x + a, dent.y - 16);
        ctx.quadraticCurveTo(dent.x + (a + x) / 2 + 3 * k, dent.y - 11 - 5 * k * (i % 2 ? 1 : 0.6), dent.x + x, dent.y - 16);
      });
      ctx.stroke();
    }
  }
  if (puddle && S.see(puddle.x - 70, puddle.x + 70, L.MOON ? L.MOON.y : puddle.y - 60, puddle.y + 20)) {
    both2(ctx, G.puddlePiece(), puddle.x, puddle.y);
    if (!ahead) {
      for (let i = 0; i < 5; i++) glow(ctx, puddle.x - 34 + i * 17, puddle.y + 2 + 3 * rnd(i), 3.4, 0.4 + 0.6 * Math.sin(time * 1.3 + i * 1.9) ** 2, '255,250,224');
      // a drop gathers under the moon, falls the whole way, and rings go out
      const rim = L.MOON ? L.MOON.y + Math.sqrt(Math.max(0, (L.MOON.r + BAND.out) ** 2 - (puddle.x - L.MOON.x) ** 2)) : puddle.y - 400;
      const u = pmod(time, 4.2);
      const fall = (puddle.y - rim) / 520;
      ctx.fillStyle = '#5a52aa';
      ctx.beginPath();
      if (u < 1.6) ctx.ellipse(puddle.x, rim + 2 + u, 2 + u * 0.6, 2 + u * 1.5, 0, 0, TAU);
      else if (u < 1.6 + fall) ctx.ellipse(puddle.x, lerp(rim + 4, puddle.y, ((u - 1.6) / fall) ** 1.7), 2.2, 4.6, 0, 0, TAU);
      ctx.fill();
      const q = (u - 1.6 - fall) / 1.4;
      if (q > 0 && q < 1) {
        ringAt(ctx, puddle.x, puddle.y + 3, q, 34, 0.9, '214,208,255');
        if (q > 0.25) ringAt(ctx, puddle.x, puddle.y + 3, q - 0.25, 34, 0.6, '214,208,255');
      }
    }
  }
  if (buckets && S.see(buckets.x - 40, buckets.x + 40, buckets.y - 60, buckets.y + 8)) {
    const k = ahead ? 0 : brush(map, 'buckets', buckets.x, time);
    at(ctx, O.brushPiece(0), buckets.x - 12, buckets.y - 26, 2.7 + 0.1 * k);
    at(ctx, O.brushPiece(1), buckets.x + 20, buckets.y - 23, 3.5 + 0.13 * k);
    plant(ctx, O.bucketsPiece(), buckets.x, buckets.y);
    if (!ahead) {
      const u = pmod(time, 6);
      ctx.fillStyle = '#fdeec6';
      ctx.beginPath();
      ctx.ellipse(buckets.x - 23, buckets.y - 12 + 10 * smoothU(clamp(u / 4, 0, 1)), 1.8, 2.6, 0, 0, TAU);
      ctx.globalAlpha = Math.min(1, u * 2, Math.max(0, 5 - u));
      ctx.fill();
      ctx.globalAlpha = 1;
    }
  }
  if (tickets && S.see(tickets.x - 44, tickets.x + 44, tickets.y - 86, tickets.y + 8)) {
    plant(ctx, O.boardPostPiece(), tickets.x, tickets.y);
    // its card: turned over when the moon comes round, and back when it goes
    const f = ahead ? 0 : toward(map, 'card', T.full > 0.5 ? 1 : 0, time, 1.6);
    const turn = Math.cos(f * Math.PI);
    ctx.save();
    ctx.translate(tickets.x, tickets.y - 51);
    ctx.rotate(ahead ? 0 : 0.05 * swing(L, tickets.x, time, { freq: 4 }));
    ctx.scale(1, Math.max(0.04, Math.abs(turn)));
    both(ctx, O.cardPiece(f > 0.5));
    if (ahead) both(ctx, O.cardPiece(true));
    ctx.restore();
    if (!ahead) light(map, cam, tickets.x, tickets.y - 46, 46, null, 0.75);
  }
  if (desk && S.see(desk.x - 48, desk.x + 48, desk.y - 80, desk.y + 8)) {
    plant(ctx, O.deskPiece(), desk.x, desk.y);
    // the scales: a star goes in one pan, down it goes, up again as it's weighed against the other
    const u = pmod(time, 8);
    const tip = ahead ? 0 : 0.2 * (smoothU(clamp(u / 0.5, 0, 1)) - smoothU(clamp((u - 4) / 0.5, 0, 1))) * 1.6 - 0.16 + 0.08 * settle(u < 4 ? u - 0.4 : u - 4.4, { freq: 7, damp: 1.6 });
    const [sx, sy] = [desk.x + 12, desk.y - 33];
    at(ctx, O.scalePostPiece(), sx, sy);
    for (const s of [-1, 1]) {
      const [x, y] = [sx + s * 19 * Math.cos(tip), sy - 30 + s * 19 * Math.sin(tip)];
      ctx.strokeStyle = 'rgba(169,111,86,0.9)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (const q of [-7, 7]) {
        ctx.moveTo(x, y);
        ctx.lineTo(x + q, y + 12);
      }
      ctx.stroke();
      at(ctx, O.panPiece(), x, y + 12);
      if (s === 1 ? u < 4 && u > 0.3 : true) at(ctx, O.loosePiece(s === 1 ? 2 : 0), x, y + 8, 0, 0.56);
    }
    at(ctx, O.scalePiece(), sx, sy - 30, tip);
  }
  if (jars && S.see(jars.x - 50, jars.x + 50, jars.y - 70, jars.y + 8)) {
    const lit = lightAt(map, L, jars.x, jars.y, T);
    O.JARS.forEach(([x, , h, c], i) => {
      const u = pmod(time + i * 2.3, 6.4);
      const hop = ahead || u > 0.7 ? 0 : Math.sin((u / 0.7) * Math.PI) * (h - 18);
      const s = [0.62, 1, 0.5][i];
      if (!ahead) glow(ctx, jars.x + x, jars.y - 10, 22 + 18 * s + 20 * lit, (0.3 + 0.2 * s) * (1 + 0.5 * lit), ['255,240,180', '255,206,200', '206,224,255'][c]);
      at(ctx, O.loosePiece(c), jars.x + x, jars.y - 8 * s - 1 - hop, hop * 0.06, s);
      plant(ctx, O.jarPiece(i), jars.x + x, jars.y);
    });
    if (!ahead) light(map, cam, jars.x, jars.y - 20, 74, '#ffe6c0', 0.7);
  }
  if (scope && S.see(scope.x - 50, scope.x + 50, scope.y - 80, scope.y + 8)) {
    plant(ctx, O.scopeStandPiece(), scope.x, scope.y);
    // it looks at the moon; somebody close by, it looks at them, a little, and swings back
    const you = map.live?.you;
    const on = !ahead && near(map, scope.x, scope.y, 130, 60);
    const want = on ? clamp((you.x - scope.x) / 130, -1, 1) : -1;
    const look = ahead ? -1 : toward(map, 'scope', want, time, 1.1);
    ctx.save();
    ctx.translate(scope.x, scope.y - 37);
    ctx.rotate(-Math.PI / 2 + look * 0.95);
    both(ctx, O.barrelPiece());
    ctx.restore();
  }
  if (hook && S.see(hook.x - 30, hook.x + 50, hook.y - 100, hook.y + 8)) {
    plant(ctx, O.hookPiece(), hook.x, hook.y);
    const k = ahead ? 0 : 0.16 * swing(L, hook.x, time) + 0.1 * brush(map, 'hook', hook.x, time);
    if (S.story.net || ahead) {
      const b = 1 + 0.02 * Math.sin(time * 1.4);
      if (!ahead) glow(ctx, hook.x + 18, hook.y - 32, 46, 0.35, '232,214,255');
      at(ctx, O.dreamNetPiece(), hook.x + 18, hook.y - 58, k, b);
    } else {
      ctx.strokeStyle = '#d99a5c';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(hook.x + 18 + 5 * k, hook.y - 51, 5, 0, TAU);
      ctx.stroke();
    }
  }
  if (lantern && S.see(lantern.x - 30, lantern.x + 40, lantern.y - 90, lantern.y + 8)) {
    const [ax, ay] = O.LANTERN_ARM;
    plant(ctx, O.lanternPostPiece(), lantern.x, lantern.y);
    const k = ahead ? 0 : 0.2 * swing(L, lantern.x, time) + 0.12 * brush(map, 'lantern', lantern.x, time);
    if (!ahead) glow(ctx, lantern.x + ax, lantern.y + ay + 17, 60, 0.5 + 0.05 * Math.sin(time * 7), '255,228,150');
    at(ctx, O.lanternPiece(), lantern.x + ax, lantern.y + ay, k);
  }
}
const both2 = (ctx, p, x, y) => at(ctx, p, x, y);

// ---------- the pedal ----------
function pedal(S) {
  const { ctx, map, L, ahead } = S;
  const Q = L.PEDAL;
  if (!S.see(Q.x - 60, Q.x + 60, Q.y - 60, Q.y + 8)) return;
  const u = ahead ? 99 : thrown(map, 'pedal');
  // down hard under you, up past where it was, and settling
  const a = u < 0.1 ? -0.3 * (u / 0.1) : u < 4 ? -0.3 * Math.exp(-(u - 0.1) * 5) * Math.cos((u - 0.1) * 17) : 0;
  const high = G.PEDALTOP - 10; // the tread's underside
  at(ctx, G.coilPiece(), Q.x - 8, Q.y - 3, 0, 1, (high + 38 * Math.sin(a)) / G.SPRING);
  plant(ctx, G.pedalBedPiece(), Q.x, Q.y);
  at(ctx, G.pedalPiece(), Q.x + 30, Q.y - G.PEDALTOP + 5, a);
  if (!ahead && u > 4) glow(ctx, Q.x - 2, Q.y - G.PEDALTOP - 4, 36, 0.3 + 0.2 * Math.sin(S.time * 2.2), WARM, 16);
}

// ---------- over it, still behind the walkers ----------
export function drawStarLife(ctx, map, cam, width, height, time) {
  if (!isStar(map)) return;
  const L = layoutOf(map);
  VIEWH = height;
  const T = turnOf(map);
  const S = { ctx, map, L, cam, width, time, T, see: (x0, x1, y0, y1) => onScreen(cam, width, x0, x1, y0, y1) };
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  stars(S);
  if (T.on && L.MOON) {
    const Q = L.MOON;
    // the light comes down on the dust
    if (T.full > 0.01 && cam.y + height > L.GY - 120) {
      const g = ctx.createRadialGradient(Q.x, L.GY - 40, 40, Q.x, L.GY - 40, 1500);
      g.addColorStop(0, `rgba(255,250,222,${0.58 * T.full})`);
      g.addColorStop(1, 'rgba(255,250,222,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(cam.x, L.H + 60);
      for (let x = cam.x; x <= cam.x + width + 12; x += 12) ctx.lineTo(x, groundY(L, x));
      ctx.lineTo(cam.x + width + 12, L.H + 60);
      ctx.fill();
    }
    // and specks of it come away off the moon and drift out, all round
    for (let i = 0; i < 46; i++) {
      const p = T.t * (0.14 + 0.1 * rnd(i * 3)) + rnd(i * 7);
      const k = pmod(p, 1);
      const a = rnd(i * 1.3) * TAU;
      const d = Q.r + 20 + k * 620;
      const [x, y] = [Q.x + Math.cos(a) * d, Q.y + Math.sin(a) * d * 0.94 + 14 * Math.sin(T.t + i)];
      if (S.see(x - 20, x + 20, y - 20, y + 20)) glow(ctx, x, y, 7 + 6 * rnd(i * 5), T.full * Math.sin(Math.PI * k) * 0.9, '255,250,214');
    }
  }
  ctx.restore();
}

// ---------- in front of the walkers ----------
export function drawStarFront(ctx, map, cam, width, height, time) {
  if (!isStar(map)) return;
  const L = layoutOf(map);
  VIEWH = height;
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  if (L.POOL && onScreen(cam, width, L.POOL.x0, L.POOL.x1, L.GY, L.H)) {
    both(ctx, G.poolFrontPiece(L));
    const you = map.live?.you;
    if (you && you.x > L.POOL.x0 + 14 && you.x < L.POOL.x1 - 14 && you.y > L.GY + 8) for (const o of [0, 0.5]) ringAt(ctx, you.x, L.POOL.y + 1, pmod(time * 0.8 + o, 1), 24, 0.8, '226,222,255');
  }
  // a little dust in the air, close to
  for (let i = 0; i < 9; i++) {
    const u = pmod(time * 0.035 + i / 9, 1);
    const x = cam.x + pmod(rnd(i * 3.7) * width + 26 * Math.sin(time * 0.5 + i) - cam.x * 0.25, width + 40) - 20;
    glow(ctx, x, cam.y + height * (1.05 - 1.1 * u), 3.4 + 2 * rnd(i), 0.5 * Math.sin(Math.PI * u), '255,248,232');
  }
  ctx.restore();
}
