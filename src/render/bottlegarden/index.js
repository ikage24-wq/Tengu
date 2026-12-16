// Sky Garden (remade from scratch 2026-12-16; docs/remakes/sky-garden.md; data/maps/sky.js, `painted: 'bottlegarden'`): the
// garden broke out of its bottle, and it's hiding very badly all over the sky.
//   drawBottleBack    the far view (back.js; scenery.js)
//   drawBottleGround  behind the walkers (scenery.js BEHIND_GROUND; the floor is `painted`): the bottle and what's left in
//                     it, the cloud floor, the islands, the ways out, what you climb, and everybody in disguise
//   drawBottleStreet  (town.js drawStreet, every frame): where you are, which way you're looking, and whether Rowan's
//                     watch is done (the Moon-Paint Ducks leave a daisy at every nest)
//   drawBottleLife    over it, still behind the walkers: the gust's leaves, dandelion fluff, the jars' fireflies
//   drawBottleFront   in front of the walkers: a few of the flowers that come out when the cover's blown (cover.js)
// Everything still is painted once (kit.js pieces) in bottle.js, land.js, props.js and doors.js, from the layout; only what
// moves is drawn live, and it moves because of something: you, the gust that crosses the sky, or the bean.
import { paintAhead, smoothU } from '../bossart/kit.js';
import { live, remember, blank, toward, brush, passed, settle, thrown, vis, line, dot } from '../livekit.js';
import { shade } from '../paintedprops.js';
import { phase } from '../phase.js';
import { layoutOf, glassY, lineY, HALF, POND, GLASS } from './layout.js';
import { openAt, coverOf } from './cover.js';
import { TAU, poly, rgba, clamp, lerp, ribbon, rnd, both, at, plantPiece as plant, BLOOMS, GREEN, EARTH, CORAL, LEAFY } from './paint.js';
import * as G from './land.js';
import * as B from './bottle.js';
import * as P from './props.js';
import * as D from './doors.js';
import { drawBottleFar } from './back.js';

let VIEWH = 360;
const isSky = (map) => map?.look?.painted === 'bottlegarden';
const pmod = (a, b) => ((a % b) + b) % b;
const nightOf = (map) => clamp(((map.night ?? 0) - 0.15) / 0.5, 0, 1);
const onScreen = (cam, width, x0, x1, y0, y1) => vis(cam, width, x0, x1) && y1 - cam.y > -50 && y0 - cam.y < VIEWH + 50;
// the one gust: it comes over from the west every so often, and everything loose answers it in its turn
const GUST = { every: 12, speed: 360 };
const gustAgo = (x, time) => passed(x, time, GUST);
const swing = (x, time, o) => settle(gustAgo(x, time), o);
const knock = (u, f = 9, d = 1.6) => (u <= 0 || u > 8 ? 0 : Math.sin(u * f) * Math.exp(-u * d));
const back = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : 1 + 2.7 * (u - 1) ** 3 + 1.7 * (u - 1) ** 2);
// how long ago `on` last began (a big number: not yet)
function since(map, key, on, time) {
  const v = live(map, time).v;
  const q = (v[`s:${key}`] ??= { on: false, t: -1e6 });
  if (on && !q.on) q.t = time;
  q.on = on;
  return time - q.t;
}
const youAt = (map, x, y, rx, ry = 60) => {
  const q = map.live?.you;
  return Boolean(q) && Math.abs(q.x - x) < rx && Math.abs(q.y - y) < ry;
};

// ---------- where you are ----------
export function drawBottleStreet(ctx, map, cam, width, time, hero) {
  if (!isSky(map)) return;
  const s = remember(map, time, hero, map.groundY);
  const vx = hero?.x != null && s.px != null && time > s.pt ? (hero.x - s.px) / Math.max(0.001, time - s.pt) : 0;
  if (Math.abs(vx) > 12 && Math.abs(vx) < 900) s.look = Math.sign(vx);
  s.speed = Math.abs(vx);
  s.px = hero?.x;
  s.pt = time;
  s.daisies = Boolean(hero?.rowanDone);
}

// ---------- the far view ----------
export function drawBottleBack(ctx, t, cam, width, height, time, layerY, air, map) {
  if (layerY && isSky(map)) drawBottleFar(ctx, cam, width, height, time, layerY, map);
}

// ---------- behind the walkers ----------
export function drawBottleGround(ctx, map, cam, width, time) {
  if (!isSky(map)) return;
  const L = layoutOf(map);
  VIEWH = map.viewW ? (map.viewW * 9) / 16 : 360;
  paintAhead(ctx, map, cam, (g, c, w, h) => {
    const keep = VIEWH;
    VIEWH = h + 4000;
    scene(g, { ...blank(map), springs: [] }, L, { x: 0, y: 0 }, w, 0, true);
    VIEWH = keep;
  });
  live(map, time);
  coverOf(map);
  const keep = (map.bgLights ??= []);
  keep.length = 0;
  if (map.fpMoon) light(map, cam, map.fpMoon[0] + cam.x, map.fpMoon[1] + cam.y, 34, null, 0.95);
  scene(ctx, map, L, cam, width, time, false);
  if ((map.night ?? 0) > 0) (map.skyLights ??= []).push(...keep);
}
const light = (map, cam, x, y, r, c = null, hole = 0.8) => {
  if ((map.night ?? 0) <= 0 || !map.bgLights) return;
  const X = x - cam.x;
  const Y = y - cam.y;
  if (X < -r || Y < -r || X > (map.viewW ?? 640) + r || Y > VIEWH + r) return;
  map.bgLights.push(c ? { x: X, y: Y, r, c, hole } : { x: X, y: Y, r, hole, glow: false });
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

function scene(ctx, map, L, cam, width, time, ahead) {
  const S = { ctx, map, L, cam, width, time, ahead, night: nightOf(map), see: (x0, x1, y0, y1) => ahead || onScreen(cam, width, x0, x1, y0, y1) };
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  if (L.BOTTLE) bottle(S);
  if (L.ROOT && S.see(L.ROOT.x - 30, L.ROOT.x + 30, L.ROOT.top, L.ROOT.bottom)) root(S);
  for (let x = 0; x < L.WIDTH; x += G.STRIP) if (S.see(x, x + G.STRIP, L.GY - 70, L.H)) at(ctx, G.floorPiece(L, x), 0, L.GY);
  if (!ahead && S.see(0, L.WIDTH, L.GY, L.H)) mist(S);
  if (L.GAP && S.see(L.GAP.x0 - 20, L.GAP.x1 + 20, L.GY, L.GY + 70)) gap(S);
  bean(S, false);
  if (L.KNOTS && S.see(L.KNOTS.x - 20, L.KNOTS.x + 20, L.KNOTS.top - 10, L.KNOTS.bottom + 10)) at(ctx, P.knotsPiece(L.KNOTS.bottom - L.KNOTS.top), L.KNOTS.x, L.KNOTS.top, 0.006 * swing(L.KNOTS.x, time) * 1.6);
  for (const f of L.ISLES) if (S.see(f.x0 - 30, f.x1 + 30, f.y - 20, f.y + 90)) isle(S, f);
  for (const f of L.TUFTS) if (S.see(f.x0 - 20, f.x1 + 20, f.y - 20, f.y + 50)) at(ctx, G.tuftPiece(f), f.x0, f.y);
  if (L.CORK && S.see(L.CORK.x0 - 20, L.CORK.x1 + 20, L.CORK.y - 20, L.CORK.y + 60)) at(ctx, G.corkPiece(L.CORK.x1 - L.CORK.x0), L.CORK.x0, L.CORK.y);
  if (L.DOCK && S.see(L.DOCK.x0 - 10, L.DOCK.x1 + 10, L.DOCK.y - 10, L.DOCK.y + 50)) at(ctx, G.dockPiece(L.DOCK.x1 - L.DOCK.x0), L.DOCK.x0, L.DOCK.y);
  if (L.HAMMOCK) hammock(S);
  ways(S);
  roost(S);
  disguised(S);
  terrace(S);
  L.SIGNS.forEach((s, i) => S.see(s.x - 40, s.x + 40, s.y - 76, s.y + 6) && sign(S, s, i));
  bean(S, true);
  if (L.POTS) pots(S);
  if (!ahead) flowers(S, false);
  else {
    // (what only comes out later, painted now, so nothing has to be when it does)
    BLOOMS.forEach((c, i) => {
      for (const k of [0, 1, 2]) at(ctx, P.flowerPiece(k, i, c), i * 30, k * 30);
      at(ctx, P.budPiece(i, c), i * 30, 0);
    });
    at(ctx, P.stalkLeafPiece(), 0, 0);
    at(ctx, P.liftLeafPiece(), 0, 0);
  }
  ctx.restore();
}

// ---------- the bottle ----------
function bottle(S) {
  const { ctx, map, L, cam, time, ahead, night } = S;
  const Q = L.BOTTLE;
  const box = [Q.x - 170, Q.at(Q.s3, 0)[0] + 60, Q.at(Q.s3, Q.nr)[1] - 260, L.GY];
  if (!S.see(...box)) return;
  if (!ahead) B.glassBack(ctx, L);
  // the light that comes down through it, in two broad shafts, as slow as the sun
  if (!ahead && night < 0.9) for (const [s, w] of [[330, 130], [930, 190]]) {
    const k = 0.5 + 0.5 * Math.sin(time * 0.16 + s);
    const [a, b] = [Q.at(s, Q.half(s) - GLASS), Q.at(s + w, Q.half(s + w) - GLASS)];
    const g = ctx.createLinearGradient(a[0], a[1], a[0] + 110, a[1] + 360);
    g.addColorStop(0, `rgba(255,252,226,${(0.3 + 0.16 * k) * (1 - night)})`);
    g.addColorStop(1, 'rgba(255,252,226,0)');
    ctx.fillStyle = g;
    ctx.fill(poly([a, b, [b[0] + 100, lineY(L.GARDEN.pts, b[0] + 100)], [a[0] + 80, lineY(L.GARDEN.pts, a[0] + 80)]]));
  }
  if (L.LABEL) {
    const [x, y] = Q.at(L.LABEL.at, B.LABEL.up);
    if (S.see(x - 150, x + 150, y - 110, y + 110)) at(ctx, B.labelPiece(), x, y, Q.angle);
  }
  if (L.TALLY && S.see(L.TALLY.x - 70, L.TALLY.x + 74, L.TALLY.y - 60, L.TALLY.y + 40)) at(ctx, B.tallyPiece(), L.TALLY.x, L.TALLY.y, -0.05);
  for (const f of L.TWIGS) if (S.see(f.x0 - 20, f.x1 + 20, f.y - 20, f.y + 40)) at(ctx, G.twigsPiece(f), f.x0, f.y);
  L.LEAVES.forEach((f, i) => {
    if (!S.see(f.x0 - 20, f.x1 + 90, f.y - 20, f.y + 170)) return;
    // its stalk, going off down into the bed
    const foot = lineY(L.GARDEN.pts, f.x1 + 46);
    const stalk = [[f.x1 + 5, f.y + 4], [f.x1 + 34, f.y + 26], [f.x1 + 46, foot + 6]];
    ctx.fillStyle = GREEN[3];
    ctx.fill(poly(ribbon(stalk, (u) => 7.4 + 3 * u, { n: 8 })));
    ctx.fillStyle = GREEN[1];
    ctx.fill(poly(ribbon(stalk, (u) => 4.4 + 3 * u, { n: 8 })));
    at(ctx, G.bigLeafPiece(f), f.x0, f.y);
  });
  L.JARS.forEach((j, i) => jar(S, j, i));
  for (let k = 0; L.GARDEN.x0 + k * G.SLOPE < L.GARDEN.x1; k++) {
    const x = L.GARDEN.x0 + k * G.SLOPE;
    const p = G.slopePiece(L, k);
    if (p && S.see(x - 5, x + G.SLOPE + 5, p.box[1], p.box[3])) both(ctx, p);
  }
  pond(S);
  if (L.ROOT) {
    const c = B.crackPiece(L);
    if (S.see(c.x - 50, c.x + 50, c.y - 40, c.y + 40)) c.show = true;
    left(S);
    if (!ahead) B.glassFront(ctx, L, glint(S));
    if (c.show) at(ctx, c.piece, c.x, c.y, Q.angle);
  } else {
    left(S);
    if (!ahead) B.glassFront(ctx, L, glint(S));
  }
  both(ctx, B.cradlePiece(L));
  // inside it's never quite dark: the jars, and the glass holding the moon
}
// the cloud floor is cloud: shreds of it come loose and slide off east through the hollows, slower lower down, each
// thickening as it comes and thinning away again
function mist({ ctx, L, cam, width, time }) {
  for (const [down, pace, apart, big, row] of [[26, 17, 178, 0.8, 0], [58, 14, 214, 1, 1], [96, 12, 196, 1.1, 2], [132, 10, 236, 1.2, 3]]) {
    const go = time * pace + row * 70;
    for (let i = Math.floor((cam.x - 160 - go) / apart); i * apart + go < cam.x + width + 120; i++) {
      const own = rnd(i * 3.7 + down);
      const life = 0.5 + 0.5 * Math.sin(time * 0.21 + own * TAU);
      const a = clamp(life * 1.5, 0, 0.9);
      if (a < 0.04) continue;
      ctx.globalAlpha = a;
      at(ctx, G.wispPiece(Math.floor(own * 3)), i * apart + go + own * 80, L.GY + down + own * 16, 0, big * (0.75 + 0.5 * own), big * (0.6 + 0.4 * life));
      ctx.globalAlpha = 1;
    }
  }
}
// the light going up the glass as the gust comes by
const glint = ({ L, time }) => {
  const u = gustAgo(L.BOTTLE.x, time) / 3.4;
  return u < 1 ? smoothU(u) : null;
};
function pond(S) {
  const { ctx, map, L, time, ahead } = S;
  const A = L.GARDEN;
  if (!S.see(A.p0 - 20, A.p1 + 20, A.py - 30, A.py + 50)) return;
  at(ctx, G.pondPiece(L), A.p0, A.py);
  const w = A.p1 - A.p0;
  const y = A.py + POND.surf;
  if (!ahead) {
    const u = since(map, 'pond', youAt(map, (A.p0 + A.p1) / 2, A.py, w / 2 + 10), time);
    // a drop letting go of the glass over it, and its ring
    const t = pmod(time, 5.2);
    const dx = A.p0 + w * 0.56;
    const top = glassY(L.BOTTLE, dx, 1, GLASS);
    if (t < 1.1) dot(ctx, dx, top + 2 + 1.6 * t, 1.2 + t, 1.4 + 1.4 * t, '#ffffff');
    else if (t < 2) dot(ctx, dx, lerp(top + 4, y, ((t - 1.1) / 0.9) ** 2), 2, 3, '#f2ffff');
    else if (t < 4) for (const k of [0, 0.28]) {
      const q = (t - 2) / 2 - k;
      if (q > 0) rings(ctx, dx, y + 1, q / (1 - k), 34);
    }
    if (u < 3) for (const k of [0, 0.35]) if (u > k) rings(ctx, clamp(map.live.you?.x ?? dx, A.p0 + 20, A.p1 - 20), y + 2, (u - k) / (3 - k), 46);
  }
  [[0.2, 1, true], [0.44, 4, false], [0.8, 2, false]].forEach(([k, d, f], i) => {
    const x = A.p0 + w * k + 2.4 * swing(A.p0, time, { freq: 1.6, damp: 0.5, wait: 0.2 * i });
    at(ctx, G.padPiece(f), x, y + d + 0.5 * Math.sin(time * 0.9 + i * 2), 0, i === 1 ? -0.85 : 1, i === 1 ? 0.85 : 1);
  });
}
function rings(ctx, x, y, u, r) {
  ctx.strokeStyle = `rgba(255,255,255,${0.8 * (1 - u)})`;
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.ellipse(x, y, 2 + r * u, 0.7 + r * 0.13 * u, 0, 0, TAU);
  ctx.stroke();
}
function jar(S, j, i) {
  const { ctx, map, L, cam, time, ahead, night } = S;
  if (!S.see(j.x - 20, j.x + 20, j.y - 40, j.y + 40)) return;
  const hang = [...L.TWIGS, ...L.LEAVES].filter((f) => j.x > f.x0 && j.x < f.x1 && f.y < j.y).sort((a, b) => b.y - a.y)[0];
  const top = (hang?.y ?? j.y - 30) + 6;
  const a = 0.05 * swing(j.x, time) * 1.4 + 0.12 * brush(map, `jar${i}`, j.x, time, 26) * (youAt(map, j.x, j.y, 60, 110) ? 1 : 0);
  ctx.save();
  ctx.translate(j.x, top);
  ctx.rotate(a);
  line(ctx, [[0, 0], [0, j.y - top - 12]], '#c9a282', 1.2);
  at(ctx, P.jarPiece(), 0, j.y - top - 13);
  if (!ahead && night > 0.1) {
    glow(ctx, 0, j.y - top + 1, 22, 0.35 * night, '242,255,176');
    for (let k = 0; k < 5; k++) {
      const p = time * (0.5 + 0.13 * k) + k * 2.1;
      const b = Math.max(0, Math.sin(time * 1.3 + k * 1.9)) ** 0.5;
      dot(ctx, 5 * Math.sin(p * 1.7), j.y - top + 2 + 6 * Math.sin(p), 1.5, 1.5, `rgba(255,255,196,${night * b})`);
    }
  }
  ctx.restore();
  if (!ahead) light(map, cam, j.x, j.y, 46, null, 0.4);
}
// what was left behind in it
function left(S) {
  const { ctx, map, L, time, ahead } = S;
  const { decoy, holes, spoon } = L.P;
  if (decoy && S.see(decoy.x - 40, decoy.x + 40, decoy.y - 100, decoy.y + 10)) {
    const b = brush(map, 'decoy', decoy.x, time, 34) * (youAt(map, decoy.x, decoy.y, 200) ? 1 : 0);
    shade(ctx, decoy.x, decoy.y + 1, 26, { tone: '84,58,70', a: 0.3 });
    plant(ctx, P.decoyPiece(), decoy.x, decoy.y, 0.05 * b, 3.4);
    at(ctx, P.decoyCardPiece(), decoy.x + 1, decoy.y - 34, 0.09 * b - 0.04);
    if (!ahead) {
      // a drop of the paint, still wet
      const t = pmod(time, 6.4);
      const [x, y] = [decoy.x - 12, decoy.y - 51];
      if (t < 1.4) dot(ctx, x, y + t, 0.8 + 0.8 * t, 1 + 1.4 * t, GREEN[2]);
      else if (t < 1.85) dot(ctx, x, y + 2 + 47 * ((t - 1.4) / 0.45) ** 2, 1.5, 2.6, GREEN[2]);
      else if (t < 3.4) dot(ctx, x, decoy.y - 0.6, 3.4, 1, rgba(GREEN[2], 1 - (t - 1.85) / 1.55));
    }
  }
  if (holes && S.see(holes.x - 30, holes.x + 40, holes.y - 50, holes.y + 10)) {
    const b = brush(map, 'holes', holes.x, time, 26) * (youAt(map, holes.x, holes.y, 200) ? 1 : 0);
    at(ctx, P.stakePiece(0), holes.x + 14, holes.y - 3, 0.06 + 0.12 * b, 0.94);
    plant(ctx, P.holePiece(28), holes.x - 5, holes.y, 0, 3);
    if (!ahead) {
      const t = pmod(time + 2, 4.6);
      if (t < 0.9) for (let k = 0; k < 3; k++) {
        const u = clamp(t / 0.9 - k * 0.12, 0, 1);
        if (u > 0 && u < 0.9) dot(ctx, holes.x - 19 + u * (10 + k * 3), holes.y - 6 - 2 * Math.sin(Math.PI * u) + 3.6 * u * u, 1.3, 1.1, EARTH[k % 2]);
      }
    }
  }
  if (spoon && S.see(spoon.x - 40, spoon.x + 40, spoon.y - 70, spoon.y + 10)) {
    const u = since(map, 'spoon', youAt(map, spoon.x, spoon.y, 22), time);
    const a = 0.13 + 0.09 * knock(u, 22, 2.2);
    at(ctx, P.spoonPiece(), spoon.x, spoon.y - 8, a);
    if (!ahead) {
      const t = pmod(time, 7) / 0.8;
      if (t < 1) {
        const l = 44 * t;
        glow(ctx, spoon.x + Math.sin(a) * (l + 6), spoon.y - 10 - Math.cos(a) * (l + 4), 8, 0.95 * Math.sin(Math.PI * t), '255,255,255');
      }
      if (u < 1) for (const s of [-1, 1]) line(ctx, [[spoon.x + 6 + s * (12 + 10 * u), spoon.y - 64 - 4 * u], [spoon.x + 6 + s * (15 + 13 * u), spoon.y - 57]], `rgba(255,255,255,${0.9 * (1 - u)})`, 1.6);
    }
    plant(ctx, P.heapPiece(), spoon.x, spoon.y, 0, 3);
  }
}
function root(S) {
  const { ctx, L } = S;
  const R = L.ROOT;
  // (from the bed down through the glass; what's inside the soil is drawn over by nothing: it starts under the hole)
  const y = B.crackPiece(L).y;
  ctx.save();
  ctx.beginPath();
  ctx.rect(R.x - 40, y - 3, 80, R.bottom - y + 12);
  ctx.clip();
  at(ctx, P.rootPiece(R.bottom - R.top), R.x, R.top);
  ctx.restore();
  // (still in the shade of the hole where it comes out)
  at(ctx, B.rootShadePiece(), R.x, y);
}

// ---------- the cloud floor ----------
function gap(S) {
  const { ctx, L, time, ahead } = S;
  at(ctx, G.gapPiece(L), L.GAP.x0, L.GY);
  if (ahead) return;
  // far down in it, the sea: a little light going by, and cloud crossing under
  const w = L.GAP.x1 - L.GAP.x0;
  ctx.save();
  ctx.beginPath();
  ctx.rect(L.GAP.x0 + 18, L.GAP.y - 3, w - 36, 17);
  ctx.clip();
  for (let k = 0; k < 4; k++) {
    const x = L.GAP.x0 + pmod(k * 47 + time * 5, w + 60) - 30;
    glow(ctx, x, L.GAP.y + 5 + (k % 2) * 5, 22, 0.65, '255,255,255', 3.4);
  }
  for (let k = 0; k < 5; k++) dot(ctx, L.GAP.x0 + 30 + k * 23, L.GAP.y + 3 + ((k * 5) % 9), 3, 0.6, `rgba(255,255,255,${0.5 + 0.5 * Math.sin(time * 1.6 + k * 2)})`);
  ctx.restore();
}
function ways(S) {
  const { ctx, map, L, cam, time, ahead, night } = S;
  for (const d of L.DOORS) {
    if (!S.see(d.x - 80, d.x + 80, d.y - 140, d.y + 10)) continue;
    const tone = d.kind === 'starfall' ? '90,90,150' : '120,130,190';
    shade(ctx, d.x, d.y + 2, 52, { tone });
    const come = since(map, `door:${d.id}`, youAt(map, d.x, d.y, 80), time);
    const board = { cave: [['CRYSTAL', 'CAVE'], 12, -104], theatre: [['THEATRE', 'ROW'], 0, -116], peak: [['FROZEN', 'PEAK'], 0, -108], starfall: [['STARFALL', 'HEIGHTS'], 0, -112] }[d.kind];
    if (d.kind === 'cave') {
      plant(ctx, D.cavePiece(), d.x, d.y, 0, 4);
      if (!ahead) {
        glow(ctx, d.x, d.y - 16, 44, 0.32 + 0.1 * Math.sin(time * 0.8) + 0.2 * night, '244,220,255');
        for (let k = 0; k < 6; k++) {
          const u = pmod(time * 0.34 + k / 6, 1);
          const a = Math.PI * (1.04 + 0.92 * rnd(k * 3));
          if (u < 0.22) glow(ctx, d.x + Math.cos(a) * 30, d.y - 32 + Math.sin(a) * 34, 9, Math.sin((Math.PI * u) / 0.22), '255,255,255');
        }
        light(map, cam, d.x, d.y - 30, 80, '#e8dcff', 0.75);
      }
    } else if (d.kind === 'theatre') {
      plant(ctx, D.theatrePiece(), d.x, d.y, 0, 4);
      // its curtain: it breathes, and lifts aside as you come
      const o = toward(map, 'curtain', youAt(map, d.x, d.y, 70) ? 1 : 0, time, 2.6);
      const wide = 1 - 0.36 * smoothU(o) + 0.03 * swing(d.x, time) + 0.06 * knock(come, 7, 1.8);
      for (const s of [-1, 1]) at(ctx, D.curtainPiece(), d.x + s * 31, d.y - 75, 0, s * -wide, 1);
      if (!ahead) {
        const n = D.BULBS.length;
        D.BULBS.forEach(([x, y], i) => {
          const on = 0.45 + 0.55 * Math.max(0, Math.cos((pmod(time * 5 - i, n) / n) * TAU)) ** 3;
          dot(ctx, d.x + x, d.y + y, 3, 3, '#d9a070');
          dot(ctx, d.x + x, d.y + y, 2.2, 2.2, '#fff6d2');
          glow(ctx, d.x + x, d.y + y, 10, on * (0.55 + 0.3 * night), '255,232,150');
        });
        light(map, cam, d.x, d.y - 46, 92, '#ffe8a0', 0.78);
      }
    } else if (d.kind === 'peak') {
      plant(ctx, D.peakPiece(), d.x, d.y, 0, 4);
      if (!ahead) {
        for (let k = 0; k < 9; k++) {
          const u = pmod(time * 0.24 + k / 9, 1);
          const x = d.x + (rnd(k * 5) - 0.5) * 34 - u * 60;
          dot(ctx, x, d.y - 58 + 56 * u + 5 * Math.sin(u * 7 + k), 1.5, 1.5, `rgba(255,255,255,${Math.sin(Math.PI * u)})`);
        }
        for (let k = 0; k < 4; k++) {
          const u = pmod(time * 0.13 + k / 4, 1);
          glow(ctx, d.x - u * 74, d.y - 5 - 3 * Math.sin(u * 5), 22 + 14 * u, 0.7 * Math.sin(Math.PI * u), '255,255,255', 6);
        }
        light(map, cam, d.x, d.y - 40, 78, null, 0.65);
      }
    } else {
      plant(ctx, D.starPiece(), d.x, d.y, 0, 4);
      D.ARCHFLOWERS.forEach(([x, y], i) => trumpet(S, d.x + x, d.y + y, i, 0.95));
      if (!ahead) {
        for (let k = 0; k < 8; k++) {
          const u = pmod(time * 0.12 + k / 8, 1);
          const x = d.x - 24 + 48 * rnd(k * 3.7) + 4 * Math.sin(u * 8 + k);
          const a = Math.sin(Math.PI * u);
          glow(ctx, x, d.y - 72 + 70 * u, 6, 0.8 * a, '255,244,190');
          dot(ctx, x, d.y - 72 + 70 * u, 1.2, 1.2, `rgba(255,252,226,${a})`);
        }
        light(map, cam, d.x, d.y - 40, 84, '#fff0d8', 0.75);
      }
    }
    const a = 0.02 * swing(d.x, time) + 0.05 * knock(come, 8, 2);
    if (board) {
      at(ctx, P.wayPiece(board[0], d.kind === 'starfall' ? 108 : 98), d.x + board[1], d.y + board[2], a);
      if (!ahead) light(map, cam, d.x + board[1], d.y + board[2], 62, null, 0.72);
    }
  }
}
function sign(S, s, i) {
  const { ctx, map, cam, time, ahead } = S;
  const near = youAt(map, s.x, s.y, 46);
  const u = since(map, `sign${i}`, near, time);
  shade(ctx, s.x, s.y + 1, 18, { tone: '110,110,170' });
  plant(ctx, P.signPostPiece(), s.x, s.y, 0, 3);
  at(ctx, P.signBoardPiece(s.say), s.x, s.y - 43, 0.07 * knock(u, 8, 1.7) + 0.02 * swing(s.x, time) + [-0.03, 0.035, -0.02][i % 3]);
  if (!ahead) light(map, cam, s.x, s.y - 43, 44, null, 0.72);
}
// three potted plants that only move while you're looking the other way
function pots(S) {
  const { ctx, map, L, time, ahead } = S;
  const A = L.POTS;
  if (!S.see(A.x - A.dx - 40, A.x + A.dx + 40, A.y - 70, A.y + 8)) return;
  const v = live(map, time).v;
  const q = (v.pots ??= [0, 1, 2].map((i) => ({ x: A.x + (i - 1) * 74, p: 0, go: 0, t: time })));
  const you = map.live?.you;
  q.forEach((b, i) => {
    const dt = clamp(time - b.t, 0, 0.1);
    b.t = time;
    const d = you && Math.abs(you.y - A.y) < 90 ? you.x - b.x : 1e4;
    const looked = Math.abs(d) < 330 && (map.live.look ?? 1) !== Math.sign(d);
    const want = clamp((you && Math.abs(d) < 900 ? you.x - Math.sign(d || 1) * (44 + i * 34) : A.x + (i - 1) * 74), A.x - A.dx + i * 36, A.x + A.dx - (2 - i) * 36);
    const off = want - b.x;
    // (it stops before it goes the other way, so its feet never swap sides mid-step)
    const about = b.dir && Math.sign(off) !== b.dir && b.go > 0.06;
    const run = !looked && !about && Math.abs(off) > 6 ? 1 : 0;
    b.go += clamp(run - b.go, -9 * dt, 3 * dt);
    if (b.go > 0.05 && Math.abs(off) > 2) {
      const step = (about ? b.dir : Math.sign(off)) * 20 * b.go * dt;
      b.x += step;
      b.p += Math.abs(step) / 11;
      if (!about) b.dir = Math.sign(off);
    }
    // caught: it drops its foot and stands very still, its leaves still going a little
    const caught = since(map, `pot${i}`, looked && Math.abs(d) < 330, time);
    const s = Math.sin(b.p * TAU);
    const up = 3.6 * b.go * Math.abs(s);
    const lean = 0.05 * b.go * s + 0.07 * knock(caught, 15, 4) * (caught < 2 ? 1 : 0);
    shade(ctx, b.x, A.y + 1, 14, { tone: '110,120,180' });
    if (b.go > 0.06) for (const k of [0, 1]) {
      const f = Math.sin(b.p * TAU + k * Math.PI);
      at(ctx, P.rootFootPiece(), b.x + (k ? 5 : -5) + f * 3 * (b.dir ?? 1), A.y - 1 - 3.4 * Math.max(0, Math.cos(b.p * TAU + k * Math.PI)) * b.go, 0, b.dir ?? 1, 1);
    }
    at(ctx, P.pottedPiece(i), b.x, A.y - up - 5 * b.go, lean);
  });
}

// ---------- the bean ----------
// behind (`front` false): the stalk, up behind the island it goes through. In front: its bed, the can, its sprout.
function bean(S, front) {
  const { ctx, map, L, time, ahead } = S;
  const A = L.BEAN;
  if (!A) return;
  const c = coverOf(map);
  const u = c.now - c.from;
  const v = live(map, time).v;
  const isleY = L.ISLES.find((f) => f.hole)?.y ?? A.y - A.up;
  const top = A.y - A.up + 22;
  // how high it's got: under your feet while it's throwing you, then all the way
  const shot = thrown(map, 'bean');
  const out = clamp((c.now - c.until) / 1.5, 0, 1);
  if (u < 0.06 || v.beanY == null) v.beanY = A.y;
  if (u >= 0 && u < 1e6 && out < 1) {
    const q = map.live?.you;
    const riding = shot < 3 && q && Math.abs(q.x - A.x) < 70 && q.y < A.y - 4;
    if (riding) v.beanY = Math.max(top, Math.min(v.beanY, q.y + 3));
    if (shot > 1.1 || !riding) v.beanY = Math.max(top, v.beanY - 900 * clamp(time - (v.beanT ?? time), 0, 0.05));
  } else v.beanY = A.y;
  v.beanT = time;
  const y = lerp(v.beanY, A.y, out * out);
  const grown = A.y - y;
  if (!front) {
    if (grown > 14 && S.see(A.x - 60, A.x + 60, y - 30, A.y)) stalk(S, A, y, u);
    return;
  }
  // the hole's two leaves, folded shut till something comes up through it
  if (S.see(A.x - 50, A.x + 50, isleY - 30, isleY + 30)) {
    const f = L.ISLES.find((q) => q.hole);
    if (f) {
      const o = smoothU(clamp((isleY + 40 - y) / 70, 0, 1)) + 0.05 * swing(A.x, time);
      for (const s of [-1, 1]) at(ctx, G.hatchLeafPiece(), f.hole + s * 27, f.y - 2, s * 1.35 * o, -s, 1);
    }
  }
  if (!S.see(A.x - 60, A.x + 60, A.y - 90, A.y + 10)) return;
  const CX = A.x - 38;
  plant(ctx, P.crookPiece(), CX, A.y, 0, 3);
  // the can over it, that one step on the bed sets pouring
  const t = shot;
  const tip = t < 2.6 ? back(t / 0.22) * (1 - smoothU(clamp((t - 1.5) / 0.7, 0, 1))) : 0;
  const a = 0.95 * tip + 0.05 * swing(A.x, time) + 0.12 * brush(map, 'can', A.x, time, 60) + (t > 2 ? 0.1 * knock(t - 2, 6, 1.4) : 0);
  const hook = [CX + 22, A.y - 58];
  ctx.save();
  ctx.translate(hook[0], hook[1]);
  ctx.rotate(a);
  ctx.scale(-1, 1);
  line(ctx, [[0, -1], [0, 4]], '#9b7668', 1.6);
  at(ctx, P.canPiece(), 0, 23);
  ctx.restore();
  if (!ahead && tip > 0.6) for (let k = 0; k < 9; k++) {
    const w = pmod(t * 2.6 + k / 9, 1);
    dot(ctx, A.x + 9 + (k % 3) * 3 - 8 * w, A.y - 22 + 20 * w * w, 1.2, 2.6, `rgba(190,232,255,${1 - w * 0.4})`);
  }
  if (grown < 14) {
    // the sprout: up, a look either way, and down again if you're near
    const near = youAt(map, A.x, A.y, 74);
    const w = pmod(time, 6.2);
    const up = near ? 0 : smoothU(clamp(w / 0.5, 0, 1)) * (1 - smoothU(clamp((w - 4.4) / 0.3, 0, 1)));
    const h = toward(map, 'sprout', up, time, near ? 9 : 5);
    const look = w > 1 && w < 2.1 ? -1 : w > 2.4 && w < 3.6 ? 1 : 0;
    const l = toward(map, 'sproutlook', look, time, 7);
    if (h > 0.02) at(ctx, P.sproutPiece(), A.x, A.y + 15 * (1 - h) - 5, 0.2 * l, 1 - 0.12 * Math.abs(l), 1);
  }
  plant(ctx, P.beanBedPiece(), A.x, A.y, 0, 4);
}
function stalk(S, A, y, u) {
  const { ctx, cam, time } = S;
  const wob = (Y) => (9 * Math.sin(Y / 64) + 4 * Math.sin(Y / 27 + 1)) * Math.min(1, (A.y - Y) / 60) * Math.min(1, (Y - y) / 90);
  const shake = (Y) => 5 * knock(u, 13, 2.4) * Math.sin(Y / 80) + 2.4 * swing(A.x, time);
  const X = (Y) => A.x + wob(Y) + shake(Y) * Math.min(1, (A.y - Y) / 200);
  const a = Math.max(y, cam.y - 40);
  const b = Math.min(A.y, cam.y + VIEWH + 40);
  if (b > a) {
    const n = Math.max(2, Math.ceil((b - a) / 16));
    const pts = Array.from({ length: n + 1 }, (_, i) => [X(lerp(b, a, i / n)), lerp(b, a, i / n)]);
    const wide = (Y) => 5 + 8 * clamp((Y - y) / 420, 0, 1);
    for (const [c, k, d] of [[GREEN[3], 1.8, 0], [GREEN[1], 0, 0], [GREEN[2], -3, 1.6], [GREEN[0], -4, -1.5]]) {
      ctx.fillStyle = c;
      ctx.fill(poly(ribbon(pts.map(([x, Y]) => [x + d * (wide(Y) / 8), Y]), (q) => Math.max(0.8, wide(lerp(b, a, q)) * (k < 0 ? (k < -3 ? 0.2 : 0.45) : 1) + Math.max(0, k)), { n: 2 })));
    }
  }
  // its leaves spring out as its top goes by them
  for (let k = 0, Y = A.y - 46; Y > y + 24; k++, Y -= 58) {
    if (Y < cam.y - 50 || Y > cam.y + VIEWH + 50) continue;
    const o = back(clamp((Y - y - 24) / 120, 0, 1));
    const s = k % 2 ? 1 : -1;
    at(ctx, P.stalkLeafPiece(), X(Y) + s * 3, Y, s * (0.16 + 0.06 * swing(A.x, time, { wait: 0.06 * k })) - s * 0.5 * (1 - o), s * o * (0.7 + 0.3 * rnd(k)), o * (0.7 + 0.3 * rnd(k)));
  }
  at(ctx, P.liftLeafPiece(), X(y + 1), y, 0.04 * swing(A.x, time));
}

// ---------- the islands ----------
function isle(S, f) {
  const { ctx, map, L, ahead } = S;
  at(ctx, G.islePiece(f), f.x0, f.y);
}
// where the flowers hide: along every island's turf and all over the cloud floor, but never in a doorway, on a spot you
// gather at, or over something standing there
const BUDS = new WeakMap();
function budsOf(L, map) {
  let q = BUDS.get(L);
  if (q) return q;
  const no = [];
  const bar = (o, half) => o && no.push([o.x - half, o.x + half, o.y]);
  for (const d of L.DOORS) bar(d, 52);
  for (const s of L.SIGNS) bar(s, 12);
  for (const n of map.nodes ?? []) bar(n, 30);
  for (const k of ['hedge', 'watchbox', 'decoy', 'holes', 'spoon', 'moonflowers']) bar(L.P[k], HALF[k] - 4);
  for (const n of L.NESTS) bar(n, 28);
  for (const [x, t, b] of L.LADDERS) no.push([x - 13, x + 13, t], [x - 13, x + 13, b]);
  if (L.BEAN) bar(L.BEAN, 46);
  q = [];
  // (in clumps, a tall one with smaller ones at its foot, and open turf between)
  const run = (x0, x1, y, floor) => {
    for (let x = x0 + 14; x < x1 - 10;) {
      const s = Math.round(x * 1.7 + y);
      const n = 1 + Math.floor(3.4 * rnd(s * 2.9));
      for (let k = 0; k < n; k++) {
        const S = s + k * 17;
        const X = x + [0, 12, -9, 20][k] + 4 * rnd(S);
        if (X < x0 + 8 || X > x1 - 8 || no.some(([a, b, Y]) => Math.abs(Y - y) < 4 && X > a && X < b)) continue;
        const small = k > 0 ? 0.5 + 0.28 * rnd(S * 3) : 0.9 + 0.3 * rnd(S * 3);
        q.push({ x: X, y, floor, seed: rnd(S * 1.3), c: Math.floor(5 * rnd(S * 3.3)), sort: Math.floor(3 * rnd(S * 5.9)), size: small, h: small * ((floor ? 22 : 17) + 15 * rnd(S * 7.1)), front: k > 0 && rnd(S * 9.7) > 0.66, peep: k ? 0.9 : 0.65 * rnd(S * 2.3) });
      }
      x += (floor ? 40 : 30) + (floor ? 62 : 48) * rnd(s * 11) + n * 5;
    }
  };
  for (const f of L.ISLES) {
    if (f.hole) {
      run(f.x0, f.hole - 32, f.y, false);
      run(f.hole + 32, f.x1, f.y, false);
    } else run(f.x0, f.x1, f.y, false);
  }
  for (const [x0, x1, y] of L.FLATS) if (y <= L.GY) run(x0, x1, y, true);
  BUDS.set(L, q);
  return q;
}
function flowers(S, front) {
  const { ctx, map, L, cam, width, time } = S;
  const you = map.live?.you;
  for (const b of budsOf(L, map)) {
    if (b.front !== front || !onScreen(cam, width, b.x - 20, b.x + 20, b.y - 50, b.y + 10)) continue;
    const o = openAt(map, b.x, b.y, b.seed);
    // (somebody brushing by bends it over; the gust bows it)
    const d = you && Math.abs(you.y - b.y) < 24 ? b.x - you.x : 99;
    const bend = Math.abs(d) < 24 ? Math.sign(d || 1) * 0.5 * (1 - Math.abs(d) / 24) : 0;
    const a = bend + 0.2 * swing(b.x, time, { freq: 3 + b.seed, damp: 0.8 });
    if (o <= 0.02) {
      if (b.floor || front || b.peep > 0.5) continue;
      // hiding: only a shut bud in the grass, that comes up for a look when you're well away
      const t = pmod(time + b.peep * 46, 11 + 12 * b.seed);
      const up = Math.abs(d) > 90 && t < 1.8 ? Math.sin(Math.PI * smoothU(clamp(t / 1.8, 0, 1))) : 0;
      at(ctx, P.budPiece(b.c, BLOOMS[b.c]), b.x, b.y - 1.5 - 5 * up, a * 0.6);
      continue;
    }
    const h = b.h * o;
    const [tx, ty] = [b.x + Math.sin(a) * h, b.y - Math.cos(a) * h];
    line(ctx, [[b.x, b.y + 1], [b.x + Math.sin(a * 0.4) * h * 0.5, b.y - h * 0.5], [tx, ty]], GREEN[3], 3);
    line(ctx, [[b.x, b.y + 1], [b.x + Math.sin(a * 0.4) * h * 0.5, b.y - h * 0.5], [tx, ty]], GREEN[1], 1.6);
    at(ctx, P.flowerPiece(b.sort, b.c, BLOOMS[b.c]), tx, ty, a, o * b.size);
  }
}

// ---------- everybody in disguise ----------
function disguised(S) {
  const { ctx, map, L, time, ahead } = S;
  const { hedge, sunflowers, wigs } = L.P;
  const you = map.live?.you;
  if (hedge && S.see(hedge.x - 100, hedge.x + 100, hedge.y - 90, hedge.y + 10)) {
    shade(ctx, hedge.x, hedge.y + 1, 80, { tone: '70,100,110' });
    const near = youAt(map, hedge.x, hedge.y, 96);
    const u = since(map, 'hedge', near, time);
    plant(ctx, P.hedgePiece(), hedge.x, hedge.y, 0, 2);
    const o = openAt(map, hedge.x, hedge.y, 0.3);
    if (!ahead) P.HEDGE.at.forEach(([x, y], i) => {
      const q = openAt(map, hedge.x + x, hedge.y + y, rnd(i * 3));
      if (q > 0.02) at(ctx, P.flowerPiece((i * 2) % 3, i % 5, BLOOMS[i % 5]), hedge.x + x, hedge.y + y, 0.3 * Math.sin(i * 5), q * 1.05);
    });
    for (let i = 0; i < 3; i++) {
      // slipping (one peg goes), and hauled straight again
      const t = u - 0.16 * i;
      const slip = t < 0 || t > 2.4 ? 0 : t < 1.2 ? smoothU(t / 0.35) : 1 - back((t - 1.2) / 0.5);
      const s = i % 2 ? -1 : 1;
      at(ctx, P.coatPiece(i), hedge.x - 48 + i * 48, hedge.y - 38 + [0, -4, 1][i] + 9 * slip - 34 * o, s * 0.16 * slip + 0.02 * swing(hedge.x + i * 40, time) + 0.1 * o * Math.sin(time * 2 + i));
    }
  }
  if (sunflowers && S.see(sunflowers.x - 70, sunflowers.x + 70, sunflowers.y - 120, sunflowers.y + 10)) {
    const near = you && Math.abs(you.y - sunflowers.y) < 240 && Math.abs(you.x - sunflowers.x) < 330;
    [[-38, 70, 0.9], [2, 92, 1.1], [42, 62, 0.84]].forEach(([dx, h, k], i) => {
      const x = sunflowers.x + dx;
      const y = sunflowers.y;
      const d = near ? you.x - x : 0;
      // they stare while you look away; turn to them and they've been looking at the sun all along
      const seen = near && (map.live.look ?? 1) === Math.sign(-d || 1) && Math.abs(d) < 220;
      const stare = near && !seen;
      const lx = toward(map, `sun${i}x`, stare ? clamp(d / 46, -1, 1) : -0.75, time, stare ? 1.6 + 0.3 * i : 7);
      const ly = toward(map, `sun${i}y`, stare ? clamp((you.y - 20 - (y - h)) / 90, -0.6, 0.8) : -0.65, time, stare ? 1.6 : 7);
      const a = 0.05 * lx + 0.07 * swing(x, time, { freq: 2.8, wait: 0.1 * i });
      const tip = [x + Math.sin(a) * h, y - Math.cos(a) * h];
      const stem = [[x, y + 2], [x - 3 + i * 2, y - h * 0.5], tip];
      ctx.fillStyle = GREEN[3];
      ctx.fill(poly(ribbon(stem, () => 6 * k, { n: 8 })));
      ctx.fillStyle = GREEN[1];
      ctx.fill(poly(ribbon(stem, () => 3.4 * k, { n: 8 })));
      for (const [v, s] of [[0.34, 1], [0.5, -1]]) at(ctx, P.sunLeafPiece(), x - 1.4 + i, y - h * v, (s > 0 ? -0.34 : 0.34) + 0.12 * a * 6, s * k, k);
      at(ctx, P.sunPetalsPiece(), tip[0] + lx * 2, tip[1] + ly * 2, 0.1 * lx, k * (1 - 0.14 * Math.abs(lx)), k);
      at(ctx, P.sunDiscPiece(), tip[0] + lx * 5.4 * k, tip[1] + ly * 4.4 * k, 0, k * (1 - 0.1 * Math.abs(lx)), k);
    });
  }
  if (wigs && S.see(wigs.x - 80, wigs.x + 80, wigs.y - 110, wigs.y + 10)) [[-30, 0], [34, 1]].forEach(([dx, i]) => {
    const x = wigs.x + dx;
    const [h, r] = [[62, 27], [50, 23]][i];
    shade(ctx, x, wigs.y + 1, 22, { tone: '70,100,110' });
    const lean = 0.035 * swing(x, time, { freq: 2.6, wait: 0.15 * i });
    const u = since(map, `wig${i}`, youAt(map, x, wigs.y, 20), time);
    // it slides, the tree dips after it, and it's back on before you can say anything
    const slide = u < 2.2 ? (u < 0.9 ? smoothU(u / 0.45) : 1 - back((u - 0.9) / 0.4)) : 0;
    const dip = u < 2.2 ? 0.1 * Math.sin(Math.PI * clamp((u - 0.35) / 1.1, 0, 1)) : 0;
    const a = lean + dip * (i ? -1 : 1);
    plant(ctx, P.treePiece(i), x, wigs.y, a, 2);
    const o = openAt(map, x, wigs.y, 0.2 + 0.2 * i);
    ctx.save();
    ctx.translate(x, wigs.y);
    ctx.rotate(a);
    if (!ahead && o > 0.02) for (let k = 0; k < 8; k++) {
      const q = openAt(map, x, wigs.y, rnd(k * 5 + i));
      const t = k * 2.4;
      if (q > 0.02) at(ctx, P.flowerPiece(k % 2 ? 2 : 0, (k + i) % 5, BLOOMS[(k + i) % 5]), Math.cos(t) * r * 0.72 * Math.sqrt((k + 1) / 8), -h + Math.sin(t) * r * 0.7 * Math.sqrt((k + 1) / 8), 0, q * 0.8);
    }
    const s = i ? -1 : 1;
    at(ctx, P.wigPiece(i), s * 22 * slide, -h - r * 0.62 + 13 * slide * slide - 24 * o, s * 0.55 * slide + 0.05 * swing(x, time, { freq: 4.2, wait: 0.1 }) - s * 0.2 * o);
    ctx.restore();
  });
}

// ---------- the Roost ----------
const STRIPE = [[CORAL[0], CORAL[1], CORAL[2]], ['#ffffff', '#fff6ea', '#e2d6e2']];
function roost(S) {
  const { ctx, map, L, cam, time, ahead, night } = S;
  const { sock, clocks } = L.P;
  if (sock && S.see(sock.x - 80, sock.x + 110, sock.y - 150, sock.y + 10)) {
    const h = P.SOCK.h;
    shade(ctx, sock.x, sock.y + 1, 20, { tone: '70,100,110' });
    plant(ctx, P.sockPolePiece(), sock.x, sock.y, 0, 3);
    // it hangs; the gust fills it from the mouth to the toe, it stands out and kicks, and lets go again
    const u = gustAgo(sock.x, time);
    const fill = smoothU(clamp(u / 0.9, 0, 1)) * (1 - smoothU(clamp((u - 4) / 1.8, 0, 1)));
    const ph = phase(map, 'sock', time, 1.6 + 7 * fill);
    const top = [sock.x + 3, sock.y - h + 8];
    const N = 12;
    const R = [];
    let [x, y] = top;
    for (let i = 0; i <= N; i++) {
      const k = i / N;
      const f = smoothU(clamp(fill * 1.8 - k * 0.8, 0, 1));
      const a = lerp(1.5 - 0.1 * Math.sin(ph * 0.6) * k, 0.1 + 0.16 * k + 0.22 * k * Math.sin(ph - k * 4), f);
      const r = lerp(lerp(8.4, 3.4, k), lerp(10, 5, k), f) * (1 + 0.05 * Math.sin(ph * 2 - k * 6) * f);
      R.push([x, y, a, r]);
      x += Math.cos(a) * 5.6;
      y += Math.sin(a) * 5.6;
    }
    const L1 = R.map(([a, b, q, r]) => [a + Math.sin(q) * r, b - Math.cos(q) * r]);
    const L2 = R.map(([a, b, q, r]) => [a - Math.sin(q) * r, b + Math.cos(q) * r]);
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#b85a6c';
    ctx.lineWidth = 2.6;
    ctx.stroke(poly([...L1, ...[...L2].reverse()]));
    for (let i = 0; i < N; i++) {
      const c = STRIPE[Math.floor(i / 2.4) % 2];
      const g = ctx.createLinearGradient(...L1[i], ...L2[i]);
      g.addColorStop(0, c[0]);
      g.addColorStop(0.45, c[1]);
      g.addColorStop(1, c[2]);
      ctx.fillStyle = g;
      const j = Math.min(N, i + 1);
      const e = i < N - 1 ? 0.12 : 0;
      const q = (A, k, t) => [A[k][0] + (A[Math.min(N, k + 1)][0] - A[k][0]) * t, A[k][1] + (A[Math.min(N, k + 1)][1] - A[k][1]) * t];
      ctx.fill(poly([L1[i], q(L1, j, e), q(L2, j, e), L2[i]]));
    }
    // its mouth, and the ring that holds it
    ctx.save();
    ctx.translate(R[0][0], R[0][1]);
    ctx.rotate(R[0][2]);
    ctx.strokeStyle = '#b85a6c';
    ctx.lineWidth = 2.4;
    ctx.fillStyle = '#b4506a';
    ctx.beginPath();
    ctx.ellipse(0, 0, 3.2, R[0][3] + 0.6, 0, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    ctx.save();
    ctx.translate(sock.x - 2, sock.y - h * 0.48);
    ctx.rotate(0.3 * swing(sock.x, time, { freq: 4.4 }) + 0.2 * brush(map, 'socklamp', sock.x, time, 30));
    line(ctx, [[2, 0], [-8, 0]], '#9b7668', 2.4);
    at(ctx, P.lanternPiece(), -8, 0);
    ctx.restore();
    if (!ahead) {
      glow(ctx, sock.x - 10, sock.y - h * 0.48 + 11, 26, 0.2 + 0.15 * night, '255,240,190');
      light(map, cam, sock.x - 10, sock.y - h * 0.48 + 11, 50, null, 0.4);
    }
  }
  if (clocks && S.see(clocks.x - 60, clocks.x + 90, clocks.y - 80, clocks.y + 10)) {
    const run = since(map, 'clocks', youAt(map, clocks.x, clocks.y, 36), time);
    P.DANDS.forEach(([dx, h, r], i) => {
      const x = clocks.x + dx;
      const lean = 0.16 * swing(x, time, { freq: 3.4 + 0.3 * i }) + 0.2 * knock(run - 0.05 * i, 8, 2.2);
      const tip = [x + Math.sin(lean) * h, clocks.y - Math.cos(lean) * h];
      line(ctx, [[x, clocks.y + 2], [x + Math.sin(lean * 0.4) * h * 0.5, clocks.y - h * 0.5], tip], GREEN[3], 3);
      line(ctx, [[x, clocks.y + 2], [x + Math.sin(lean * 0.4) * h * 0.5, clocks.y - h * 0.5], tip], GREEN[1], 1.6);
      // (every other one lets go to the gust, the rest to you; then it grows its fluff again)
      const t = Math.min(i % 2 ? gustAgo(x, time) - 0.4 : 99, run - 0.05 * i < 0 ? 99 : run);
      const full = t < 0 || t > 8 ? 1 : t < 0.2 ? 1 - 0.6 * (t / 0.2) : 0.4 + 0.6 * smoothU((t - 0.2) / 7.8);
      at(ctx, P.fluffPiece(r), tip[0], tip[1], lean, full);
      if (!ahead && t > 0 && t < 5) for (let k = 0; k < 7; k++) {
        const s = t - 0.07 * k;
        if (s <= 0) continue;
        const px = tip[0] + s * (26 + 14 * rnd(i * 7 + k)) + 5 * Math.sin(s * 2 + k);
        const py = tip[1] - s * (10 + 12 * rnd(i * 3 + k)) + 4 * Math.sin(s * 2.6 + k * 2);
        const al = Math.min(1, (5 - t) / 2);
        line(ctx, [[px, py + 4], [px, py]], `rgba(160,140,150,${al})`, 0.8);
        for (const q of [-0.8, 0, 0.8]) line(ctx, [[px, py], [px + 3.2 * Math.sin(q), py - 3.2 * Math.cos(q)]], `rgba(255,255,255,${al})`, 1.1);
      }
    });
    plant(ctx, P.clocksLeavesPiece(), clocks.x, clocks.y, 0, 2);
  }
  L.NESTS.forEach((n, i) => {
    if (!S.see(n.x - 40, n.x + 70, n.y - 70, n.y + 10)) return;
    shade(ctx, n.x, n.y + 1, 26, { tone: '70,100,110' });
    // the ducks' thank-you, stood in the turf beside it
    if (map.live?.daisies || ahead) at(ctx, P.daisyPiece(), n.x + 21, n.y, 0.07 * swing(n.x, time) + 0.08);
    plant(ctx, P.nestPiece(), n.x, n.y, 0, 3);
    // one feather, up on the gust and down in the same place
    const t = gustAgo(n.x, time) - 0.1;
    const u = clamp(t / 4.2, 0, 1);
    const up = u <= 0 || u >= 1 ? 0 : u < 0.2 ? smoothU(u / 0.2) : 1 - (u - 0.2) / 0.8;
    at(ctx, P.featherPiece(), n.x - 12 + 15 * Math.sin(u * 13) * up, n.y - 14 - 34 * up, -0.4 + 0.9 * Math.cos(u * 13) * up, i % 2 ? 1 : 0.9);
  });
}
function hammock(S) {
  const { ctx, map, L, time } = S;
  const H = L.HAMMOCK;
  if (!S.see(H.x0 - 40, H.x1 + 40, H.y - 50, H.y + 50)) return;
  const on = map.live?.you && youAt(map, (H.x0 + H.x1) / 2, H.y, (H.x1 - H.x0) / 2, 6);
  const u = since(map, 'hammock', Boolean(on), time);
  at(ctx, P.hammockPiece(H.x1 - H.x0), H.x0, H.y);
  if (L.MELON) {
    const roll = 0.1 * knock(u, 5, 1.1) + 0.05 * swing(H.x0, time, { freq: 2, damp: 0.5 });
    plant(ctx, P.melonPiece(), L.MELON.x + 26 * roll, L.MELON.y, roll, 3);
  }
}

// ---------- the terrace ----------
function terrace(S) {
  const { ctx, map, L, cam, time, ahead, night } = S;
  const { watchbox, moonflowers } = L.P;
  if (watchbox && S.see(watchbox.x - 60, watchbox.x + 60, watchbox.y - 130, watchbox.y + 10)) {
    const { x, y } = watchbox;
    shade(ctx, x, y + 1, 40, { tone: '80,90,150' });
    // its pennant: it lifts and falls back with the gust
    const u = gustAgo(x, time);
    const f = smoothU(clamp(u / 0.6, 0, 1)) * (1 - smoothU(clamp((u - 3) / 1.6, 0, 1)));
    const ph = phase(map, 'pennant', time, 2 + 8 * f);
    line(ctx, [[x, y - 100], [x, y - 122]], '#9b7668', 1.8);
    const pen = (k, v) => {
      const a = lerp(1.25, 0.06, f);
      return [x + 1 + Math.cos(a) * 25 * k + 1.6 * Math.sin(ph - k * 5) * k, y - 121 + Math.sin(a) * 25 * k + v * 9 * (1 - k) + 2.4 * Math.sin(ph - k * 5) * k * f];
    };
    const flag = poly([pen(0, 0), pen(0.5, 0), pen(1, 0.5), pen(0.5, 1), pen(0, 1)]);
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#c98a3c';
    ctx.lineWidth = 2.2;
    ctx.stroke(flag);
    ctx.fillStyle = '#ffd66c';
    ctx.fill(flag);
    plant(ctx, P.watchboxPiece(), x, y, 0, 3);
    ctx.save();
    ctx.translate(x - 13, y - 69);
    ctx.rotate(0.2 * swing(x, time, { freq: 4.4 }) + 0.16 * brush(map, 'boxlamp', x, time, 40));
    at(ctx, P.lanternPiece(), 0, 0);
    ctx.restore();
    if (!ahead) {
      glow(ctx, x - 13, y - 58, 28, 0.3 + 0.1 * night, '255,240,190');
      light(map, cam, x - 10, y - 46, 70, null, 0.5);
    }
  }
  if (moonflowers && S.see(moonflowers.x - 80, moonflowers.x + 80, moonflowers.y - 100, moonflowers.y + 10)) {
    shade(ctx, moonflowers.x, moonflowers.y + 1, 60, { tone: '80,90,150' });
    plant(ctx, P.trellisPiece(), moonflowers.x, moonflowers.y, 0, 3);
    P.TRUMPETS.forEach(([dx, dy], i) => trumpet(S, moonflowers.x + dx, moonflowers.y + dy, i, 1));
    if (!ahead) light(map, cam, moonflowers.x, moonflowers.y - 40, 90, null, 0.45);
  }
}
// a moonflower: shut by day, open at night and while the garden's out; it furls small, then it's the other one
function trumpet(S, x, y, i, k) {
  const { ctx, map, time, night, ahead } = S;
  const want = Math.max(clamp(night * 1.8 - 0.1 * (i % 5), 0, 1), Math.min(1, openAt(map, x, y, rnd(i * 7))));
  const o = toward(map, `moon${Math.round(x)}:${Math.round(y)}`, want > 0.5 ? 1 : 0, time, 1.7);
  const open = o > 0.5;
  const s = k * (0.5 + 0.5 * back(Math.abs(o - 0.5) * 2));
  const a = 0.14 * swing(x, time, { freq: 3.6, wait: 0.05 * i }) + 0.3 * (rnd(i * 3) - 0.5);
  at(ctx, P.trumpetPiece(open), x, y, a, s);
  if (open && !ahead && night > 0.1) glow(ctx, x, y, 16, 0.3 * night, '240,232,255');
  if (ahead) at(ctx, P.trumpetPiece(!open), x, y, a, s);
}

// ---------- over it, still behind the walkers ----------
export function drawBottleLife(ctx, map, cam, width, height, time) {
  if (!isSky(map)) return;
  const L = layoutOf(map);
  VIEWH = height;
  const night = nightOf(map);
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  // the gust itself: long soft strokes of it, and what it's picked up
  const front = pmod(time, GUST.every) * GUST.speed;
  if (front > cam.x - 500 && front < cam.x + width + 500) for (let k = 0; k < 9; k++) {
    const y = cam.y + height * (0.08 + 0.1 * k) + 10 * Math.sin(k * 5);
    const x = front - 60 - 130 * rnd(k * 3.7);
    const w = 90 + 60 * rnd(k);
    const pts = Array.from({ length: 9 }, (_, i) => [x - w + (w * i) / 8, y + 5 * Math.sin((i / 8) * 4 + k + time)]);
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.fill(poly(ribbon(pts, (u) => 2.4 * Math.sin(Math.PI * clamp(u, 0.02, 0.98)), { n: 3 })));
    if (k % 2) leafLet(ctx, x - 20 + 30 * Math.sin(time * 2 + k), y + 18 * Math.sin(time * 1.7 + k * 2), time * 5 + k, k);
  }
  // the wind that fills the sock's corner: always rising, in long curls, with a leaf or two going round in it
  const U = L.GUST;
  if (U && onScreen(cam, width, U.x - 50, U.x + 50, U.top - 60, U.bottom)) {
    const H = U.bottom - U.top + 40;
    for (let k = 0; k < 7; k++) {
      const u = pmod(time * 0.42 + k / 7, 1);
      const a = 0.85 * Math.sin(Math.PI * u);
      const pts = Array.from({ length: 10 }, (_, i) => {
        const v = u * H + i * 8;
        return [U.x + (U.w / 2 - 9) * Math.sin(v / 74 + k * 2.2) + (k % 3 - 1) * 5, U.bottom - v];
      });
      ctx.fillStyle = `rgba(255,255,255,${a})`;
      ctx.fill(poly(ribbon(pts, (q) => 3.2 * Math.sin(Math.PI * clamp(q, 0.02, 0.98)), { n: 3 })));
    }
    for (let k = 0; k < 3; k++) {
      const u = pmod(time * 0.3 + k / 3, 1);
      leafLet(ctx, U.x + 20 * Math.sin(u * 13 + k), U.bottom - u * H, time * 4 + k, k, Math.sin(Math.PI * u));
    }
  }
  // fluff on the air, a little of it, everywhere
  for (let i = 0; i < 9; i++) {
    const along = 9 + 5 * rnd(i);
    const down = 2 + 3 * rnd(i * 5);
    const x = cam.x + pmod(rnd(i * 3) * 900 + time * along - cam.x * 0.6, width + 80) - 40;
    const y = cam.y + pmod(rnd(i * 7) * 700 - time * down - cam.y * 0.6, height + 60) - 30 + 6 * Math.sin(time * 0.8 + i);
    line(ctx, [[x, y + 3.4], [x, y]], 'rgba(150,140,170,0.6)', 0.7);
    for (const q of [-0.8, 0, 0.8]) line(ctx, [[x, y], [x + 2.8 * Math.sin(q), y - 2.8 * Math.cos(q)]], `rgba(255,255,255,${0.95 - 0.35 * night})`, 1);
  }
  ctx.restore();
}
function leafLet(ctx, x, y, spin, k, a = 1) {
  ctx.save();
  ctx.globalAlpha *= clamp(a, 0, 1);
  ctx.translate(x, y);
  ctx.rotate(spin * 0.6);
  ctx.scale(1, 0.35 + 0.65 * Math.abs(Math.cos(spin)));
  dot(ctx, 0, 0, 4.6, 2.4, GREEN[3]);
  dot(ctx, 0, 0, 3.9, 1.8, k % 2 ? LEAFY[0] : LEAFY[1]);
  ctx.restore();
}

// ---------- in front of the walkers ----------
export function drawBottleFront(ctx, map, cam, width, height, time) {
  if (!isSky(map)) return;
  const L = layoutOf(map);
  VIEWH = height;
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  flowers({ ctx, map, L, cam, width, time }, true);
  ctx.restore();
}
