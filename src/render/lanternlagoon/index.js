// Lantern Lagoon (remade from scratch 2026-12-16, docs/remakes/lantern-lagoon.md; data/maps/lagoon.js, `painted: 'lanternlagoon'`).
// The fish left when the wind did, so the town built its own, out of bamboo and paper, as big as houses; and the water is
// so still that there are two of everything.
//   drawLanternBack    the far view (back.js; scenery.js)
//   drawLanternGround  behind the walkers: the boat, the paper fish, the lighthouse, the long bridge's masts
//   drawLanternStreet  the boardwalk, the cove, the moon bridge, the rock, the ledges and rides; then the water (town.js)
//   drawLanternLife    what's on the water nearest you
//   drawLanternOver    in front of you: the near side of the whale's ribs (scene.js); and the water's look at everybody
//   drawLanternFront   over the night's shade: lantern light, the beam
// The still parts are painted once (bossart/kit.js pieces: fish, shore, point). Every position is read from the map
// (layout.js), so whatever the studio moves, this draws there.
import { TAU, cr, lerp, clamp, smoothU, rgba, paintAhead } from '../bossart/kit.js';
import { drawGlobe } from '../gacha.js';
import { phase } from '../phase.js';
import { driftOffset, liftOffset } from '../../world/physics.js';
import { BISCUIT, steamer, paddles, biscuit } from '../harbor/docks.js';
import { vis, live, remember, blank, toward, near, windy, brush, thrown, line, dot, steam, star, ringAt } from '../livekit.js';
import { drawTurn, fishFront } from '../turning.js';
import { layoutOf } from './layout.js';
import { drawFar } from './back.js';
import { keep, reflect } from './mirror.js';
import { INK, EDGE, DYE, BAMBOO, ROPE, WARM, hash, both, at, stand, glow, cord, slats, ladder } from './paint.js';
import { ANGLER, angler, lure, anglertail, anglerfin, WHALE, whalehead, hoop, spine, fluke, workbench, PUFFER, pufferstand, puffer, OCTOPUS, octohead, noodlestall, noodlesign, NAUTILUS, nautilus, raybody, raywing, trolley, JELLY, jellybell, jellybasket, GACHA, carpback, carpfront, carpcrank } from './fish.js';
import { deckrun, deckend, moonbridge, MOONRAIL, plum, LAMP, lamppost, lantern, netloft, net, beach, tidepool, CONCH, conch, CLAM, clambase, clamlid, PALM, palm, STOVE, stove, grillpan, mast, CARP, carp } from './shore.js';
import { rock, rockend, boatlight, lavender, LIGHT, tower, walk, greatlamp, cage, LARK, larkhouse, POEMS, poemposts, page, lampline } from './point.js';

const isHere = (map) => map?.look?.painted === 'lanternlagoon';
const CABLE = 62; // the ray's line, above its back
const sq = (v) => v * v;

let L = null;
let KEY = null;
let TOPS = [];
let PLUMS = [];
let HANGS = [];
let FLOATS = [];
let TUFTS = [];
function use(map) {
  const lay = layoutOf(map);
  if (lay.key === KEY) return;
  KEY = lay.key;
  L = lay;
  TOPS = L.RIBS.map((r) => [Math.round(r.mid - (L.RIBS[0]?.mid ?? 0)), Math.round(r.y - L.groundY(r.mid))]);
  // little lanterns: along the moon bridge's rail, between its posts; and under the long bridge
  PLUMS = [];
  if (L.MOON) {
    const w = L.MOON.x1 - L.MOON.x0;
    PLUMS = Array.from({ length: 8 }, (_, k) => {
      const x = L.MOON.x0 + (w * (k + 0.5)) / 8;
      return { x, y: L.groundY(x) - MOONRAIL + 2, k };
    });
  }
  HANGS = [];
  if (L.LAMPLINE?.pts) {
    const p = cr(L.LAMPLINE.pts, false, 8);
    const n = Math.round(L.LAMPLINE.w / 52);
    HANGS = Array.from({ length: n }, (_, k) => {
      const [x, y] = p[Math.round(((k + 0.5) / n) * (p.length - 1))];
      return { x, y: y + 8, k };
    });
  }
  // paper boats with a light in them, out in front on the water: farther ones smaller
  FLOATS = [];
  for (let k = 0; k < Math.round(L.WIDTH / 214); k++) {
    const z = hash(k * 3.7);
    FLOATS.push({ x: 110 + k * 214 + 90 * (hash(k * 1.9) - 0.5), y: L.WATER + 36 + 62 * z, s: 0.82 + 0.5 * z, k });
  }
  FLOATS.sort((a, b) => a.y - b.y);
  TUFTS = [];
  if (L.ROCK) {
    const taken = [L.LIGHTHOUSE?.x, L.LARKHOUSE?.x, L.GACHA?.x, L.POEMS?.x, ...L.LAMPS.map((l) => l.x), ...L.LADDERS.map((l) => l.x), ...Object.values(L.PEOPLE)].filter((v) => v != null);
    for (let x = L.ROCK.x0 + 70, k = 0; x < L.ROCK.x1 - 20; x += 61 + 30 * hash(k), k++) if (taken.every((t) => Math.abs(t - x) > 62)) TUFTS.push({ x: Math.round(x), k });
  }
}
const put = (ctx, pc, x, y) => {
  ctx.save();
  ctx.translate(x, y);
  both(ctx, pc);
  ctx.restore();
};
// how lit something is: a little by day, more as you come near, all the way at night
function lit(map, key, x, y, time, rx = 120, ry = 130) {
  return Math.max(toward(map, `lit:${key}`, near(map, x, y, rx, ry) ? 1 : 0, time, 1.7), map.night ?? 0);
}
// the lamp inside a paper thing brightening
const bloom = (ctx, x, y, r, k, c = '#fff2b8', ry = r) => glow(ctx, x, y, r, c, 0.16 + 0.5 * k, ry);

// ---------- the far view ----------
export function drawLanternBack(ctx, t, cam, width, height, time, layerY, air, map) {
  if (!isHere(map)) return;
  use(map);
  drawFar(ctx, cam, width, height, time, map, L, windy(map, time));
}

// ---------- behind the walkers ----------
export function drawLanternGround(ctx, map, cam, width, time) {
  if (!isHere(map)) return;
  use(map);
  live(map, time);
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  const see = (x0, x1) => vis(cam, width, x0, x1);
  const seen = (o, r) => o && see(o.x - r, o.x + r);
  if (seen(L.STEAMER, 130)) seaBiscuit(ctx, map, time);
  if (L.LAMPLINE) longBridge(ctx, map, cam, width, time);
  if (L.RAYPOSTS.length > 1 && L.RAY) rayLine(ctx, see);
  if (seen(L.CARPS, 100)) carps(ctx, map, time);
  if (seen(L.CONCH, 100)) theConch(ctx, map, time);
  if (seen(L.PALM, 110)) thePalm(ctx, map, time);
  if (L.LOFT && see(L.LOFT.x - 20, L.LOFT.x + L.LOFT.w + 20)) theLoft(ctx, map, time);
  if (seen(L.ANGLER, 150)) theAngler(ctx, map, time);
  if (seen(L.WHALE, 290)) theWhale(ctx, map, time);
  if (seen(L.PUFFER, 70)) thePuffer(ctx, map, time);
  if (seen(L.OCTOPUS, 130)) theOctopus(ctx, map, time);
  if (seen(L.NAUTILUS, 100)) theNautilus(ctx, map, time);
  if (L.HAMMOCK && see(L.HAMMOCK.x - 60, L.HAMMOCK.x + L.HAMMOCK.w + 60)) theHammock(ctx, map, time);
  if (seen(L.LIGHTHOUSE, 110)) theLighthouse(ctx, map, time);
  if (seen(L.LARKHOUSE, 100)) larks(ctx, map, time);
  if (seen(L.POEMS, 70)) poems(ctx, map, time);
  ctx.restore();
}

function seaBiscuit(ctx, map, time) {
  const { x } = L.STEAMER;
  const bob = Math.sin(time * 1.2) * 0.7;
  const y = L.WATER - 5 + bob;
  const [fx, fy] = BISCUIT.funnel;
  steam(ctx, x + fx, y + fy, time, { n: 4, rise: 56, speed: 0.16, r0: 4, r1: 11, c: '#fff8f2', c2: '#ead8e8', sway: 2, lean: 52 * windy(map, time) });
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.sin(time * 1.2 + 0.8) * 0.005);
  both(ctx, steamer());
  const [px, py] = BISCUIT.wheel;
  ctx.save();
  ctx.translate(px, py);
  ctx.rotate(phase(map, 'lagoon:paddle', time, 0.35) + 0.1 * Math.sin(time * 2.1));
  both(ctx, paddles());
  ctx.restore();
  at(ctx, biscuit(), px, py);
  ctx.restore();
}

function thePalm(ctx, map, time) {
  const { x, y } = L.PALM;
  const b = brush(map, 'palm', x, time);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(0.006 * Math.sin(time * 0.8) + 0.05 * windy(map, time) * Math.sin(time * 1.7));
  stand(ctx, palm(), 0, 0);
  PALM.hang.forEach(([hx, hy], k) => {
    const a = Math.sin(time * 1.1 + k * 2) * 0.05 + b * 0.35 * Math.cos(k);
    line(ctx, [[hx, hy - 12], [hx, hy]], EDGE, 1.6);
    at(ctx, plum(k + 1), hx, hy, a);
    bloom(ctx, hx, hy + 9, 15, lit(map, 'palm', x, y, time), '#ffe0a0');
  });
  ctx.restore();
}

function theConch(ctx, map, time) {
  const { x, y } = L.CONCH;
  stand(ctx, conch(), x, y);
  const k = toward(map, 'conch', near(map, x, y, 110, 90) ? 1 : 0, time, 1.2);
  const [mx, my] = CONCH.mouth;
  glow(ctx, x + mx, y + my, 26, '#ffb0c8', 0.18 + 0.4 * k + 0.08 * Math.sin(time * 1.4));
  // it hums, and you can see it
  if (k > 0.05) for (let j = 0; j < 3; j++) {
    const u = (time * 0.42 + j / 3) % 1;
    ctx.strokeStyle = `rgba(255,248,240,${0.85 * k * (1 - u) * Math.min(1, u * 5)})`;
    ctx.lineWidth = 2.2 - u;
    ctx.beginPath();
    ctx.ellipse(x + mx - 12 - u * 30, y + my - 2, 5 + 9 * u, 13 + 20 * u, 0, Math.PI * 0.62, Math.PI * 1.38);
    ctx.stroke();
  }
}

function theLoft(ctx, map, time) {
  const p = L.LOFT;
  const h = Math.round(L.groundY(p.mid) - p.y);
  const b = brush(map, 'loft', p.mid, time, 60);
  ctx.save();
  ctx.translate(p.x + 8, p.y + 8);
  ctx.transform(1, 0, 0.02 * Math.sin(time * 0.9) + 0.06 * b + 0.05 * windy(map, time) * Math.sin(time * 2.1), 1, 0, 0);
  both(ctx, net(Math.round(p.w - 16), 62));
  ctx.restore();
  at(ctx, netloft(Math.round(p.w), h), p.x, p.y);
}

function theAngler(ctx, map, time) {
  const { x, y } = L.ANGLER;
  const k = lit(map, 'angler', x, y, time);
  const br = Math.sin(time * 1.1);
  at(ctx, anglertail(), x + ANGLER.tail[0], y + ANGLER.tail[1], 0.07 * Math.sin(time * 0.9), 1 + 0.04 * Math.sin(time * 0.9), 1);
  stand(ctx, angler(), x, y);
  bloom(ctx, x + 12, y - 70, 74, k * 0.7);
  // the lamp in its mouth, on a short chain
  const [mx, my] = ANGLER.lamp;
  glow(ctx, x + mx, y + my + 10, 38, WARM, 0.42 + 0.3 * k + 0.05 * br);
  dot(ctx, x + mx, y + my + 5, 4.6, 5, EDGE);
  dot(ctx, x + mx, y + my + 5, 3.2, 3.6, '#fff4c0');
  at(ctx, anglerfin(), x + ANGLER.fin[0], y + ANGLER.fin[1], 0.16 * Math.sin(time * 1.3) - 0.05);
  // the lure: always a little ahead of you
  const [lx, ly] = ANGLER.lure;
  const a = 0.1 * Math.sin(time * 1.2) + brush(map, 'lure', x + lx, time, 60) * 0.5;
  const tip = [x + lx, y + ly + 1];
  const drop = ANGLER.drop - 20;
  const p = [tip[0] + Math.sin(a) * -drop, tip[1] + drop];
  line(ctx, [tip, p], ROPE[4], 2.2);
  at(ctx, lure(), p[0], p[1], a);
  glow(ctx, p[0] - Math.sin(a) * 19, p[1] + 19, 34, '#fff0a0', 0.4 + 0.35 * k + 0.1 * Math.sin(time * 2.3));
}

// three carp on one pole: hanging straight down in the calm, swimming when the wind is back
function carps(ctx, map, time) {
  const { x, y } = L.CARPS;
  const h = 186;
  stand(ctx, mast(h, 'carp'), x, y);
  const w = windy(map, time);
  const N = 9;
  for (let k = 0; k < 3; k++) {
    const s = 1 - k * 0.12;
    const p = phase(map, `lagoon:carp${k}`, time, 1.2 + 6.5 * w);
    let [px, py] = [x + 4, y - h + 14 + k * 30 * (1 - 0.1 * k) + (1 - w) * k * 12];
    line(ctx, [[x, py], [px, py]], EDGE, 2);
    for (let i = 0; i < N; i++) {
      const u = i / N;
      const a = lerp(1.42 + 0.05 * Math.sin(p + k), 0.05 + 0.3 * Math.sin(p - u * 4.4 + k) * (0.3 + u), smoothU(w));
      const l = (CARP.w / N) * s;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(a);
      ctx.scale(s, s * (1 - 0.34 * (1 - w)));
      ctx.beginPath();
      ctx.rect(i ? -0.4 : -4, -20, CARP.w / N + (i === N - 1 ? 6 : i ? 0.9 : 4.5), 40);
      ctx.clip();
      ctx.translate((-i * CARP.w) / N, 0);
      both(ctx, carp(k));
      ctx.restore();
      px += Math.cos(a) * l;
      py += Math.sin(a) * l;
    }
  }
}

const SPOUT = 8.5;
function theWhale(ctx, map, time) {
  const { x, y } = L.WHALE;
  if (TOPS.length) {
    const r0 = L.RIBS[0].mid;
    at(ctx, spine(TOPS), r0, y);
    L.RIBS.forEach((r) => at(ctx, hoop(Math.round(y - r.y), 'back'), r.mid, y));
    // a string of bare bulbs along its backbone, coming on one after another as you walk through
    L.RIBS.forEach((r, k) => {
      const on = lit(map, `rib${k}`, r.mid, y, time, 60, 170);
      line(ctx, [[r.mid - 6, r.y + 12], [r.mid - 6, r.y + 24]], EDGE, 1.6);
      dot(ctx, r.mid - 6, r.y + 27, 4.4, 5, EDGE);
      dot(ctx, r.mid - 6, r.y + 27, 3.1, 3.7, on > 0.4 ? '#fffbe0' : '#f0c890');
      glow(ctx, r.mid - 6, r.y + 27, 34, '#ffe098', 0.12 + 0.62 * on);
    });
  }
  if (L.WORKBENCH) {
    stand(ctx, workbench(), L.WORKBENCH.x, L.WORKBENCH.y);
    // a drop of red gets up the nerve to fall off the brush
    const u = (time * 0.32) % 1;
    const [dx, dy] = [L.WORKBENCH.x - 36.4, L.WORKBENCH.y - 51];
    if (u < 0.7) dot(ctx, dx, dy + 2, 1.4 * (u / 0.7), 2 * (u / 0.7), DYE.red[2]);
    else dot(ctx, dx, dy + 2 + sq((u - 0.7) / 0.3) * 22, 1.4, 2.2, DYE.red[2]);
  }
  // its tail, up and down
  if (L.FLUKE) at(ctx, fluke(), L.FLUKE.mid - 18, L.FLUKE.y + 39, 0.018 * Math.sin(time * 0.8));
  const k = lit(map, 'whale', x - 120, y, time, 140);
  stand(ctx, whalehead(), x, y);
  bloom(ctx, x + WHALE.lamp[0], y + WHALE.lamp[1], 84, k * 0.8, '#fff0c0', 70);
  // warm air comes up through it, and brings the scraps off the floor
  const you = map.live?.you;
  const onHead = you && L.HEAD && Math.abs(you.x - L.HEAD.mid) < 70 && Math.abs(you.y - L.HEAD.y) < 8;
  const s = live(map, time);
  if (onHead && !s.onHead && time - (s.spout ?? -9) > 3) s.spout = time;
  s.onHead = onHead;
  if (time - (s.spout ?? -99) > SPOUT) s.spout = time;
  const u = time - s.spout;
  const [bx, by] = [x + WHALE.blow[0], y + WHALE.blow[1] - 2];
  if (u < 1.5) for (let j = 0; j < 7; j++) {
    const q = u * 1.1 - j * 0.06;
    if (q < 0 || q > 1) continue;
    steam(ctx, bx, by - q * 42, 0.3 + q, { n: 1, rise: 10, r0: 3, r1: 8, a: 0.9 * (1 - q), seed: j * 0.3 });
  }
  if (u < 6) for (let j = 0; j < 11; j++) {
    const a = (hash(j * 2.7) - 0.5) * 1.3;
    const v = 92 + 44 * hash(j * 4.1);
    // up in a rush, then down like the paper it is
    const up = Math.min(u, 0.62);
    const fall = Math.max(0, u - 0.62 - 0.1 * hash(j));
    const sx = bx + Math.sin(a) * v * up * 0.9 + Math.sin(fall * 2.3 + j) * 9 * Math.min(1, fall);
    const sy = by - v * up * (1 - up * 0.55) + fall * (17 + 7 * hash(j * 6.1));
    if (u > 5.2) ctx.globalAlpha = Math.max(0, (6 - u) / 0.8);
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(Math.sin(fall * 2.3 + j) * 0.9 + j);
    ctx.scale(1, 0.45 + 0.55 * Math.abs(Math.cos(fall * 2 + j + u * 3)));
    ctx.fillStyle = EDGE;
    ctx.fillRect(-3.4, -2.7, 6.8, 5.4);
    ctx.fillStyle = [DYE.indigo[1], '#fffdf0', DYE.red[1], DYE.gold[1]][j % 4];
    ctx.fillRect(-2.5, -1.8, 5, 3.6);
    ctx.restore();
    ctx.globalAlpha = 1;
  }
}

// Nori's clock: how full it is says how long till the derby
function thePuffer(ctx, map, time) {
  const top = L.PUFFTOP;
  const { x, y } = L.PUFFER;
  const ty = top?.y ?? y - 120;
  at(ctx, pufferstand(Math.round(y - ty)), x, ty);
  const on = Boolean(map.derbyOn);
  const fill = on ? 1 : clamp(map.derbyFill ?? 0.55, 0, 1);
  const u = thrown(map, 'puffer');
  const hit = u < 1.6 ? Math.cos(u * 13) * Math.exp(-u * 3) : 0;
  const s = lerp(0.58, 0.9, fill) * (1 + 0.025 * Math.sin(time * 1.5) + (on ? 0.02 * Math.sin(time * 17) : 0));
  const [sx, sy] = [s * (1 + 0.2 * hit), s * (1 - 0.26 * hit)];
  const cy = ty + 7 + 26 * sy;
  for (const q of [-1, 1]) line(ctx, [[x + q * 20, ty + 3], [x + q * 13 * sx, cy - 20 * sy]], ROPE[4], 2.4);
  for (const q of [-1, 1]) line(ctx, [[x + q * 20, ty + 3], [x + q * 13 * sx, cy - 20 * sy]], ROPE[1], 1);
  const k = lit(map, 'puffer', x, y, time);
  at(ctx, puffer(), x, cy, 0.04 * Math.sin(time * 0.9), sx, sy);
  bloom(ctx, x, cy, 30 * s, on ? 0.7 + 0.3 * Math.sin(time * 6) : k * 0.8, '#fff0a0');
  // when it's full, it whistles at both ends
  if (on) for (let j = 0; j < 6; j++) {
    const a = (j / 6) * TAU + time * 0.8;
    star(ctx, x + Math.cos(a) * 42, cy + Math.sin(a) * 32, 4 + 2 * Math.sin(time * 5 + j), 0.95, '255,244,170');
  }
  // the board
  const by = ty + PUFFER.board[1];
  const rows = map.derbyLines?.length ? map.derbyLines.slice(0, 4) : ['Every hour,', 'on the hour!', 'Biggest catch wins'];
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = INK;
  const size = rows.length > 3 ? 7.2 : 8;
  rows.forEach((t, i) => {
    ctx.font = `700 ${size}px Mali`;
    ctx.fillText(t, x, by + 12 + (i + 0.4) * (rows.length > 3 ? 8 : 10), PUFFER.boardW - 8);
  });
  ctx.restore();
}

// One arm of the octopus along `pts`, drawn live, its suckers on the side `s`.
function arm(ctx, pts, w0, w1, s = 1) {
  const c = cr(pts, false, 7);
  const n = c.length - 1;
  const [a, b] = [[], []];
  const mid = [];
  c.forEach(([x, y], i) => {
    const p = c[Math.max(0, i - 1)];
    const q = c[Math.min(n, i + 1)];
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
    const [nx, ny] = [-(q[1] - p[1]) / l, (q[0] - p[0]) / l];
    const w = lerp(w0, w1, i / n) / 2;
    a.push([x + nx * w, y + ny * w]);
    b.push([x - nx * w, y - ny * w]);
    mid.push([x + nx * w * 0.5 * s, y + ny * w * 0.5 * s, w]);
  });
  dot(ctx, ...c[n], w1 / 2 + 1.2, w1 / 2 + 1.2, '#e87468');
  ctx.beginPath();
  [...a, ...b.reverse()].forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#e87468';
  ctx.lineWidth = 2.4;
  ctx.stroke();
  const g = ctx.createLinearGradient(...c[0], ...c[n]);
  g.addColorStop(0, DYE.red[2]);
  g.addColorStop(0.5, DYE.red[1]);
  g.addColorStop(1, DYE.red[0]);
  ctx.fillStyle = g;
  ctx.fill();
  dot(ctx, ...c[n], w1 / 2, w1 / 2, DYE.red[0]);
  for (let i = 3; i < n; i += 3) {
    const [x, y, w] = mid[i];
    dot(ctx, x, y, w * 0.36, w * 0.36, '#fffbe8');
  }
  return c[n];
}
function theOctopus(ctx, map, time) {
  const { x, y } = L.OCTOPUS;
  const k = lit(map, 'octopus', x, y, time);
  const come = toward(map, 'come', near(map, x, y, 150, 60) ? 1 : 0, time, 1.6);
  const P = (pts) => pts.map(([a, b]) => [x + a, y + b]);
  const R = OCTOPUS.roots;
  stand(ctx, noodlestall(), x, y);
  glow(ctx, x, y - 52, 70, WARM, 0.2 + 0.24 * k, 26);
  // the tray, held up off the counter for whoever comes along the roofs
  if (L.TRAY) {
    const [tx, ty] = [L.TRAY.mid - x, L.TRAY.y - y];
    arm(ctx, P([R[0], [-66, -70], [-92 + Math.sin(time * 0.9) * 1.2, -80], [tx, ty + 7]]), 15, 7.4, -1);
  }
  // the left pot is stirred
  const a = time * 2.1;
  const [p0, p1] = OCTOPUS.pots;
  const hand = [p0[0] - 4 + 7 * Math.cos(a), p0[1] - 21 + 1.6 * Math.sin(a)];
  line(ctx, [[x + hand[0], y + hand[1]], [x + p0[0] + 6 * Math.cos(a), y + p0[1] - 2]], EDGE, 4);
  line(ctx, [[x + hand[0], y + hand[1]], [x + p0[0] + 6 * Math.cos(a), y + p0[1] - 2]], BAMBOO[1], 2);
  arm(ctx, P([R[1], [-56, -70], [-58, -57], hand]), 13, 6.4, -1);
  // the right one is lifted, looked at, and dropped back in
  const q = (time * 0.42) % 1;
  const up = q < 0.4 ? smoothU(q / 0.4) : q < 0.7 ? 1 : 1 - smoothU((q - 0.7) / 0.3);
  const h2 = [p1[0] + 5, p1[1] - 16 - 13 * up];
  ctx.lineCap = 'round';
  for (const [c, w] of [['#d8a054', 2.8], ['#fff4c8', 1.6]]) for (let j = -2; j <= 2; j++) {
    ctx.strokeStyle = c;
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.moveTo(x + h2[0] - 6 + j * 0.8, y + h2[1] + 2);
    ctx.quadraticCurveTo(x + h2[0] - 6 + j * 2.6 + Math.sin(time * 5 + j) * up, y + lerp(h2[1], p1[1], 0.6), x + p1[0] + j * 3, y + p1[1] - 2);
    ctx.stroke();
  }
  arm(ctx, P([R[2], [56, -71], [56, -58 - 6 * up], h2]), 13, 6.4);
  OCTOPUS.pots.forEach(([px, py], i) => steam(ctx, x + px, y + py - 6, time, { n: 4, rise: 30, r0: 2, r1: 6, speed: 0.42, seed: i * 0.5, a: 0.75, lean: 26 * windy(map, time) }));
  // and one arm for you: come, come; sit, eat
  const w = Math.sin(time * 5.2) * come;
  const tip = arm(ctx, P([R[3], [64, -74], [86, -66], lerp2([84, -46], [98 + 5 * w, -52 - 6 * w], come)]), 15, 6.4);
  if (come > 0.5) {
    ctx.globalAlpha = (come - 0.5) * 2;
    dot(ctx, tip[0] + 1, tip[1] - 5, 8.4, 4.6, EDGE);
    dot(ctx, tip[0] + 1, tip[1] - 5, 7, 3.4, DYE.teal[1]);
    dot(ctx, tip[0] + 1, tip[1] - 7, 5.8, 2.2, '#ffe8a8');
    ctx.globalAlpha = 1;
    steam(ctx, tip[0] + 1, tip[1] - 9, time, { n: 2, rise: 13, r0: 1, r1: 3, a: 0.7 * come });
  }
  // its head, over all this
  at(ctx, octohead(), x, y, 0, 1 + 0.006 * Math.sin(time * 1.6), 1);
  bloom(ctx, x, y - 112, 54, k, '#fff0b0');
  at(ctx, noodlesign(), x + OCTOPUS.sign[0], y + OCTOPUS.sign[1], 0.012 * Math.sin(time * 1.3) + 0.03 * brush(map, 'sign', x, time));
}
const lerp2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];

const FISHES = [['red', 0.5, 15, 0, 1], ['gold', -0.38, 20, 2.2, 0.8], ['violet', 0.29, 11, 4.1, 1.15]];
function theNautilus(ctx, map, time) {
  const { x, y } = L.NAUTILUS;
  stand(ctx, nautilus(), x, y);
  bloom(ctx, x + NAUTILUS.lamp[0], y + NAUTILUS.lamp[1], 66, lit(map, 'nautilus', x, y, time) * 0.8, '#fff0c8');
  const [tx, ty, r] = NAUTILUS.tank;
  const [cx, cy] = [x + tx, y + ty];
  const s = live(map, time);
  const nose = near(map, cx, y, 46, 30);
  const look = toward(map, 'tank', nose ? 1 : 0, time, 1.2);
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r - 1, 0, TAU);
  ctx.clip();
  // weed, gravel, a very small lighthouse
  ctx.fillStyle = '#ffd8b0';
  ctx.beginPath();
  ctx.ellipse(cx, cy + r, r, 11, 0, 0, TAU);
  ctx.fill();
  dot(ctx, cx + 13, cy + r - 9, 4.4, 2, EDGE);
  line(ctx, [[cx + 13, cy + r - 10], [cx + 13, cy + r - 21]], EDGE, 7);
  line(ctx, [[cx + 13, cy + r - 10], [cx + 13, cy + r - 20]], '#ffffff', 4.4);
  line(ctx, [[cx + 13, cy + r - 14.4], [cx + 13, cy + r - 16]], DYE.red[2], 4.4);
  dot(ctx, cx + 13, cy + r - 23, 2.6, 2.6, '#ffe070');
  for (const [wx, h, c] of [[-20, 22, '#48c0a0'], [-14, 15, '#7cd8a8'], [24, 14, '#48c0a0']]) line(ctx, [0, 1, 2, 3].map((j) => [cx + wx + Math.sin(time * 1.3 + j * 0.9 + wx) * j * 0.9, cy + r - 7 - (h * j) / 3]), c, 3 - 0.2);
  for (const [c, v, ry, p, k] of FISHES) {
    // round and round, unless somebody has their nose on the glass
    const a = phase(map, `tank:${c}`, time, v * (1 - 0.9 * look)) + p;
    const fx = cx + lerp(Math.cos(a) * 21, -10 + p * 5, look * 0.8);
    const fy = cy - 6 + lerp(Math.sin(a * 1.7 + p) * ry * 0.5, -4 + 6 * Math.sin(time * 1.5 + p), look * 0.8);
    const d = look > 0.5 ? (s.you && s.you.x < fx ? -1 : 1) : -Math.sin(a) * v > 0 ? 1 : -1;
    const turn = toward(map, `tankturn:${c}`, d, time, 3.4);
    ctx.save();
    ctx.translate(fx, fy);
    ctx.scale(k, k);
    const t = Math.sin(time * 7 + p) * 2;
    const D = DYE[c];
    drawTurn(ctx, turn, () => {
      for (const [col, g] of [[EDGE, 1.3], [D[2], 0]]) {
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.moveTo(-5, 0);
        ctx.lineTo(-11 - g, -5 - g + t * 0.4);
        ctx.lineTo(-10, t * 0.5);
        ctx.lineTo(-11 - g, 5 + g + t * 0.4);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(0, 0, 7.4 + g, 4.8 + g, 0, 0, TAU);
        ctx.fill();
      }
      dot(ctx, 0.5, -1.2, 5.2, 2.6, D[1]);
      for (const q of [-2.6, 0.8]) line(ctx, [[q, -3.6], [q, 3.6]], '#fffdf0', 1.5);
      dot(ctx, 4.4, -0.9, 1.5, 1.5, EDGE);
      dot(ctx, 4.8, -1.4, 0.6, 0.6, '#ffffff');
    }, (q) => fishFront(ctx, 4.8, { body: D[2], light: '#fffdf0', fin: D[2], eye: EDGE, line: EDGE }, time + p, q));
    ctx.restore();
  }
  for (let j = 0; j < 4; j++) {
    const u = (time * 0.36 + j / 4) % 1;
    ctx.strokeStyle = `rgba(255,255,255,${0.85 * (1 - u * 0.5)})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(cx - 6 + Math.sin(u * 9 + j) * 2, cy + r - 9 - u * (2 * r - 12), 1.2 + 1.2 * u, 0, TAU);
    ctx.stroke();
  }
  // a window's shine on the glass
  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(cx, cy, r - 7, 3.5, 4.4);
  ctx.stroke();
  ctx.restore();
}

function theHammock(ctx, map, time) {
  const p = L.HAMMOCK;
  const u = thrown(map, 'hammock');
  const on = near(map, p.mid, p.y, p.w / 2 + 4, 10);
  const sag = 7 + 5 * toward(map, 'hammock', on ? 1 : 0, time, 8) + (u < 1.4 ? 9 * Math.cos(u * 12) * Math.exp(-u * 3) : 0);
  const W = [L.CROWN ? L.CROWN.x + L.CROWN.w + 3 : p.x - 34, (L.CROWN?.y ?? p.y - 30) + 4];
  const E = [L.SHELLTOP ? L.SHELLTOP.x + 2 : p.x + p.w + 34, (L.SHELLTOP?.y ?? p.y - 22) + 5];
  const [a, b] = [[p.x + 2, p.y - 2], [p.x + p.w - 2, p.y - 2]];
  for (const [q, r] of [[W, a], [E, b]]) for (const d of [-4, 4]) cord(ctx, [q, [lerp(q[0], r[0], 0.5), lerp(q[1], r[1], 0.5) + 1], [r[0], r[1] + d * 0.5]], 1.7);
  const N = 12;
  const low = [];
  const top = [];
  for (let i = 0; i <= N; i++) {
    const v = i / N;
    const bow = Math.sin(v * Math.PI);
    top.push([lerp(a[0], b[0], v), a[1] + bow * sag * 0.42]);
    low.push([lerp(a[0], b[0], v), a[1] + 5 + bow * (sag + 9)]);
  }
  ctx.beginPath();
  [...top, ...low.reverse()].forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
  ctx.lineJoin = 'round';
  ctx.strokeStyle = EDGE;
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = DYE.teal[1];
  ctx.fill();
  ctx.save();
  ctx.clip();
  low.reverse();
  for (let i = 0; i < N; i += 2) {
    ctx.fillStyle = i % 4 ? '#fffaf0' : DYE.red[1];
    ctx.beginPath();
    ctx.moveTo(...top[i]);
    ctx.lineTo(...top[i + 1]);
    ctx.lineTo(...low[i + 1]);
    ctx.lineTo(...low[i]);
    ctx.fill();
  }
  line(ctx, low.map(([x, y]) => [x, y - 2]), rgba(DYE.indigo[3], 0.3), 5);
  ctx.restore();
  for (const [x, y] of [a, b]) {
    line(ctx, [[x, y - 5], [x, y + 8]], BAMBOO[4], 5);
    line(ctx, [[x, y - 5], [x, y + 8]], BAMBOO[1], 2.6);
  }
}

const cableY = () => L.RAY.y - CABLE;
function rayLine(ctx, see) {
  const [a, b] = [L.RAYPOSTS[0], L.RAYPOSTS.at(-1)];
  if (!see(a.x - 20, b.x + 20)) return;
  const y = cableY();
  for (const p of [a, b]) stand(ctx, mast(Math.round(p.y - y)), p.x, p.y);
}
function theRay(ctx, map, time) {
  const r = L.RAY;
  const x = r.mid + driftOffset(r.p, map.clock ?? time);
  const y = cableY();
  const [a, b] = [L.RAYPOSTS[0], L.RAYPOSTS.at(-1)];
  if (a && b) cord(ctx, [[a.x, y], [lerp(a.x, x, 0.5), y + 2.4], [x, y + 3], [lerp(x, b.x, 0.5), y + 2.4], [b.x, y]], 2);
  const f = Math.sin(time * 1.9);
  // the far wing lifts behind you, the near one sinks in front of the line of its back
  at(ctx, raywing(), x, r.y + 3, 0, 1, -(0.42 + 0.22 * f));
  for (const s of [-1, 1]) line(ctx, [[x + s * 5, y + 4], [x + s * (r.w / 2 - 4), r.y + 1]], EDGE, 2.4);
  for (const s of [-1, 1]) line(ctx, [[x + s * 5, y + 4], [x + s * (r.w / 2 - 4), r.y + 1]], ROPE[1], 1);
  at(ctx, trolley(), x, y);
  at(ctx, raybody(Math.round(r.w)), x, r.y);
  const k = lit(map, 'ray', x, r.y, time, 80, 60);
  bloom(ctx, x, r.y + 9, 42, k, '#e8ffd8', 14);
  at(ctx, raywing(), x, r.y + 10, 0.02 * f, 1, 0.5 - 0.24 * f);
}

function theJelly(ctx, map, time) {
  const j = L.JELLY;
  const y = j.y + liftOffset(j.p, map.clock ?? time);
  const x = j.mid;
  const beat = Math.sin(time * 1.7);
  const ry = y + JELLY.rim;
  const k = lit(map, 'jelly', x, y, time, 100, 110);
  // its long arms trail under the basket, as far as there's room for
  const room = clamp(L.groundY(x) - y - 24, 0, 46);
  for (let i = 0; i < 5; i++) {
    const tx = x - 22 + i * 11;
    const l = Math.min(room, 34 + 12 * hash(i));
    if (l < 5) continue;
    const pts = cr([0, 1, 2, 3, 4].map((q) => [tx + Math.sin(time * 1.5 - q * 0.9 + i) * q * 1.5, y + 13 + (l * q) / 4]), false, 5);
    const C = i % 2 ? DYE.rose : DYE.violet;
    for (const [c, o] of [[C[2], 0.9], [C[1], 0]]) {
      ctx.fillStyle = c;
      ctx.beginPath();
      const n = pts.length - 1;
      const half = (q) => 2.9 * (1 - 0.82 * (q / n)) * (1 + 0.2 * Math.sin(q * 1.3 + time * 2)) + o;
      for (let q = 0; q <= n; q++) ctx.lineTo(pts[q][0] - half(q), pts[q][1]);
      ctx.arc(pts[n][0], pts[n][1], half(n), Math.PI, 0, true);
      for (let q = n; q >= 0; q--) ctx.lineTo(pts[q][0] + half(q), pts[q][1]);
      ctx.fill();
    }
    line(ctx, pts.slice(0, -3).map(([a, b]) => [a - 0.9, b]), 'rgba(255,255,255,0.6)', 0.9);
  }
  for (const s of [-1, 1]) for (const [a, b] of [[34, j.w / 2 - 2], [13, j.w / 2 - 12]]) {
    line(ctx, [[x + s * a, ry + 3], [x + s * b, y + 1]], EDGE, 2.3);
    line(ctx, [[x + s * a, ry + 3], [x + s * b, y + 1]], ROPE[1], 1);
  }
  // the little fire that does the lifting
  const fl = 0.7 + 0.3 * Math.sin(time * 9) * Math.sin(time * 4.3);
  dot(ctx, x, ry + 17, 6.4, 3.4, EDGE);
  dot(ctx, x, ry + 16.4, 5, 2.2, '#ecb450');
  for (const [c, r] of [['#ff9048', 1], ['#ffd060', 0.66], ['#fff8d0', 0.34]]) {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.moveTo(x - 4.6 * r, ry + 14.6);
    ctx.quadraticCurveTo(x - 5 * r, ry + 8, x + Math.sin(time * 6) * 0.8, ry + 14 - 15 * r * fl);
    ctx.quadraticCurveTo(x + 5 * r, ry + 8, x + 4.6 * r, ry + 14.6);
    ctx.fill();
  }
  for (const s of [-1, 1]) line(ctx, [[x + s * 6, ry + 16], [x + s * 20, ry + 2]], EDGE, 1.4);
  at(ctx, jellybell(), x, ry, 0.012 * Math.sin(time * 0.9), 1 + 0.035 * beat, 1 - 0.045 * beat);
  bloom(ctx, x, ry - 14, 46, 0.3 + 0.7 * k, '#fff0d8');
  at(ctx, jellybasket(Math.round(j.w)), x, y);
}

function longBridge(ctx, map, cam, width, time) {
  const b = L.LAMPLINE;
  if (!vis(cam, width, b.x - 30, b.x + b.w + 30)) return;
  const yAt = (x) => {
    const i = Math.max(1, b.pts.findIndex((p) => p[0] >= x));
    const [p, q] = [b.pts[i - 1], b.pts[i]];
    return lerp(p[1], q[1], clamp((x - p[0]) / (q[0] - p[0]), 0, 1));
  };
  // it hangs from three tall canes
  for (const u of [0.008, 0.34, 0.67]) {
    const x = b.x + b.w * u;
    const g = L.groundY(x);
    stand(ctx, mast(Math.round(g - yAt(x) + 26)), x, g);
  }
  void map;
  void time;
}
function hangs(ctx, map, see, time) {
  for (const h of HANGS) if (see(h.x - 20, h.x + 20)) {
    const a = 0.07 * Math.sin(time * 1.1 + h.k) + 0.35 * brush(map, `hang${h.k}`, h.x, time, 24) + 0.25 * windy(map, time) * Math.sin(time * 2.4 + h.k);
    at(ctx, plum(h.k), h.x, h.y, a, 1.15);
    bloom(ctx, h.x, h.y + 10, 19, lit(map, `hang${h.k}`, h.x, h.y, time, 46, 60), '#ffe8a8');
  }
}

// How well the great lantern is burning: it gutters, it thinks about it, it catches. With the wind back it burns steady.
function flame(map, time) {
  const w = windy(map, time);
  const u = time % 9.4;
  let f = 0.9 + 0.06 * Math.sin(time * 7.3) * Math.sin(time * 3.1);
  if (u > 5 && u < 7.4) {
    const q = (u - 5) / 2.4;
    f = q < 0.5 ? lerp(0.9, 0.24, smoothU(q / 0.5)) + 0.14 * Math.sin(time * 31) * (1 - q) : 0.24 + 0.1 * Math.sin(time * 23) + (q > 0.82 ? ((q - 0.82) / 0.18) * 0.9 : 0);
  }
  return lerp(clamp(f, 0.1, 1.1), 1, w);
}
function theLighthouse(ctx, map, time) {
  const { x, y } = L.LIGHTHOUSE;
  const h1 = Math.round(y - (L.BALCONY?.y ?? y - 108));
  const h2 = Math.round(y - (L.GALLERY?.y ?? y - 204));
  stand(ctx, tower(h1, h2), x, y);
  for (const [wx, wy] of LIGHT.windows) glow(ctx, x + wx, y + wy, 18, WARM, 0.25 + 0.1 * Math.sin(time * 1.3 + wy));
  // the keeper's kettle, on the upper sill
  const [kx, ky] = LIGHT.windows[1];
  dot(ctx, x + kx + 4, y + ky + 5.4, 4.6, 4, EDGE);
  dot(ctx, x + kx + 4, y + ky + 5.4, 3.3, 2.8, DYE.teal[2]);
  steam(ctx, x + kx + 8, y + ky + 2, time, { n: 3, rise: 18, r0: 0.9, r1: 3, a: 0.75, speed: 0.35, lean: 14 * windy(map, time) });
  if (L.BALCONY) at(ctx, walk(Math.round(L.BALCONY.w), 34, 11), L.BALCONY.mid, L.BALCONY.y);
  if (L.GALLERY) at(ctx, walk(Math.round(L.GALLERY.w), 30, 9), L.GALLERY.mid, L.GALLERY.y);
  // the lantern
  const f = flame(map, time);
  const cy = y - h2 + LIGHT.lamp;
  glow(ctx, x, cy, 92, '#fff0b0', 0.5 * f);
  at(ctx, greatlamp(), x, cy + 2 * (1 - f), 0, 1, 0.94 + 0.06 * f);
  glow(ctx, x, cy + 2, 38, '#fffbe0', 0.85 * f);
  at(ctx, cage(), x, cy);
}

const PAGE = 17;
function larks(ctx, map, time) {
  const { x, y } = L.LARKHOUSE;
  stand(ctx, larkhouse(), x, y);
  const [wx, wy] = LARK.window;
  glow(ctx, x + wx, y + wy, 22, WARM, 0.3 + 0.5 * (map.night ?? 0));
  // a page slips out under the sash and comes down the long way, there being no wind to hurry it
  const u = ((time + 6) % PAGE) / 6.4;
  if (u < 1) {
    const sway = Math.sin(u * 12);
    const px = x + wx - 16 - u * 16 + sway * 13;
    const py = lerp(y + wy - 2, y - 6, u ** 1.1) - Math.abs(Math.cos(u * 12)) * 4;
    at(ctx, page(Math.floor(((time + 6) / PAGE) % 4), sway > 0.5), px, py - 8, sway * 0.8, 0.8, 0.8 * (0.5 + 0.5 * Math.abs(Math.cos(u * 12))));
  }
}

function poems(ctx, map, time) {
  const { x, y } = L.POEMS;
  stand(ctx, poemposts(), x, y);
  const py = (u) => y - POEMS.up + 4 * 5 * u * (1 - u);
  cord(ctx, [0, 0.25, 0.5, 0.75, 1].map((u) => [x - 42 + 84 * u, py(u)]), 1.5);
  for (let k = 0; k < POEMS.n; k++) {
    const u = (k + 0.7) / (POEMS.n + 0.4);
    const px = x - 42 + 84 * u;
    // they're not for reading. Not yet
    const v = toward(map, `poem${k}`, near(map, px, y, 62 + 6 * k, 60) ? 1 : 0, time, 2.2);
    const c = Math.cos(v * Math.PI);
    const a = 0.05 * Math.sin(time * 1.2 + k * 1.7) + 0.5 * windy(map, time) * Math.sin(time * 3 + k) + 0.18 * brush(map, 'poems', px, time, 40);
    at(ctx, page(k, c < 0), px, py(u), a, Math.max(0.12, Math.abs(c)), 1);
  }
}

// ---------- the way itself, and the water ----------
export function drawLanternStreet(ctx, map, cam, width, time, hero = {}) {
  if (!isHere(map)) return false;
  use(map);
  remember(map, time, hero, L.TERRAIN[0][1]);
  paintAhead(ctx, map, cam, (g, c, w, h) => {
    drawLanternGround(g, blank(map), c, w, 0);
    street(g, blank(map), c, w, 0);
    over(g, blank(map), c, w);
    void h;
  });
  street(ctx, map, cam, width, time);
  return true;
}
function street(ctx, map, cam, width, time) {
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  const see = (x0, x1) => vis(cam, width, x0, x1);
  const led = (p, pad = 20) => p && see(p.x - pad, p.x + p.w + pad);
  const G = L.TERRAIN[0][1];
  const drop = L.WATER - G;
  if (led(L.LAMPLINE)) {
    at(ctx, lampline(L.LAMPLINE.pts.map(([x, y]) => [x - L.LAMPLINE.x, y - L.LAMPLINE.y])), L.LAMPLINE.x, L.LAMPLINE.y);
    hangs(ctx, map, see, time);
  }
  if (L.RAY && L.RAYPOSTS.length && see(L.RAYPOSTS[0].x - 60, L.RAYPOSTS.at(-1).x + 60)) theRay(ctx, map, time);
  if (led(L.JELLY, 60)) theJelly(ctx, map, time);
  for (const r of L.LADDERS) if (see(r.x - 30, r.x + 30)) at(ctx, ladder(Math.round(r.bottom - r.top), Math.round(r.x) % 7), r.x, r.top);
  // the split-bamboo floors, each where you can stand on it
  for (const [p, c] of [[L.LOFT, 'teal'], [L.BACK, 'red'], [L.HEAD, 'gold'], [L.FLUKE, 'red'], [L.PUFFTOP, 'indigo'], [L.CROWN, 'indigo'], [L.SHELLTOP, 'teal']]) if (led(p)) at(ctx, slats(Math.round(p.w), c), p.x, p.y);
  for (const p of L.RIBS) if (led(p)) at(ctx, slats(Math.round(p.w), 'gold', 2), p.x, p.y);
  if (led(L.TRAY)) theTray(ctx, time);
  for (const [i, q] of L.LAMPS.entries()) if (see(q.x - 30, q.x + 40)) lampAt(ctx, map, q, i, time);
  if (L.STOVE && see(L.STOVE.x - 50, L.STOVE.x + 50)) theStove(ctx, map, time);
  if (L.GACHA && see(L.GACHA.x - 60, L.GACHA.x + 60)) machine(ctx, map, time);
  // underfoot
  const groundwork = () => {
    for (const s of L.SLICES) if (see(s.x - 4, s.x + s.w + 4)) put(ctx, rock(s.w, s.prof, s.x, s.cells, L.ROOF), s.x, L.WATER);
    if (L.ROCK && see(L.ROCK.x1 - 40, L.ROCK.x1 + 50)) put(ctx, rockend(Math.round(L.WATER - L.groundY(L.ROCK.x1 - 1))), L.ROCK.x1, L.WATER);
    if (L.BEACH && see(L.BEACH.x0, L.BEACH.x1)) put(ctx, beach(L.BEACH.prof), L.BEACH.x0, L.WATER);
  };
  L.DECKS.forEach((d, n) => see(d.x, d.x1) && put(ctx, deckrun(d.x1 - d.x, n, Math.round(L.WATER - d.y)), d.x, d.y));
  groundwork();
  for (const t of TUFTS) if (see(t.x - 20, t.x + 20)) at(ctx, lavender(t.k % 3), t.x, L.groundY(t.x) + 2, 0.05 * Math.sin(time * 1.1 + t.k) + 0.2 * brush(map, `tuft${t.k}`, t.x, time, 26) + 0.2 * windy(map, time));
  for (const [a, b] of L.RUNS) for (const [x, s] of [[a, -1], [b, 1]]) if (x > 4 && x < L.WIDTH - 4 && see(x - 12, x + 12) && !(L.MOON && (x === L.MOON.x0 || x === L.MOON.x1))) put(ctx, deckend(Math.round(L.WATER - L.groundY(x + (s > 0 ? -1 : 1))), s), x, L.groundY(x + (s > 0 ? -1 : 1)));
  if (L.MOON && see(L.MOON.x0 - 20, L.MOON.x1 + 20)) theMoonBridge(ctx, map, time, drop);
  if (L.POOL && see(L.POOL.x - 90, L.POOL.x + 110)) thePool(ctx, map, time);
  if (L.CLAM && see(L.CLAM.x - 50, L.CLAM.x + 50)) theClam(ctx, map, time);
  if (L.POOL && L.CONCH && see(L.POOL.x, L.CONCH.x)) hermit(ctx, map, L.POOL.x + 82, L.CONCH.x - 34, time);
  boatlights(ctx, map, see, time);
  // the water: everything so far, upside down
  const wind = windy(map, time);
  reflect(ctx, map, L.WATER, time, { wind, feet: [G + 1, G + 13] });
  // what stands out in front of the waterline
  ctx.save();
  ctx.beginPath();
  ctx.rect(cam.x - 10, L.WATER - 0.5, width + 20, 60);
  ctx.clip();
  groundwork();
  if (L.POOL && see(L.POOL.x - 90, L.POOL.x + 110)) thePool(ctx, map, time);
  ctx.restore();
  onTheWater(ctx, map, cam, width, time, wind);
  ctx.restore();
}

function theTray(ctx, time) {
  const p = L.TRAY;
  at(ctx, slats(Math.round(p.w), 'red', 3), p.x, p.y);
  // an empty bowl somebody left on it
  const x = p.x + p.w - 9;
  dot(ctx, x, p.y - 4, 6.6, 4.4, EDGE);
  dot(ctx, x, p.y - 4, 5.2, 3.2, DYE.gold[1]);
  dot(ctx, x, p.y - 6, 5.2, 1.6, '#c07078');
  line(ctx, [[x - 2, p.y - 7], [x + 8, p.y - 11 + 0.3 * Math.sin(time)]], BAMBOO[4], 1.6);
}

function lampAt(ctx, map, q, i, time) {
  stand(ctx, lamppost(), q.x, q.y);
  const [hx, hy] = LAMP.hang;
  const a = 0.05 * Math.sin(time * 1.2 + i) + 0.55 * brush(map, `lamp${i}`, q.x, time, 34) + 0.3 * windy(map, time) * (0.5 + 0.5 * Math.sin(time * 2.2 + i));
  at(ctx, lantern(i), q.x + hx, q.y + hy, a);
  bloom(ctx, q.x + hx - Math.sin(a) * 17, q.y + hy + 17, 25, lit(map, `lamp${i}`, q.x, q.y, time, 80), '#fff0b8');
}

function theMoonBridge(ctx, map, time, drop) {
  const m = L.MOON;
  put(ctx, moonbridge(m.prof, drop), m.x0, m.y);
  for (const p of PLUMS) {
    const a = 0.06 * Math.sin(time * 1.3 + p.k) + 0.5 * brush(map, `plum${p.k}`, p.x, time, 22) + 0.25 * windy(map, time) * Math.sin(time * 2.6 + p.k);
    at(ctx, plum(p.k), p.x, p.y, a);
    // they come on one by one as you go over, and go out behind you
    bloom(ctx, p.x, p.y + 9, 17, lit(map, `plum${p.k}`, p.x, p.y, time, 52, 70), '#ffe8a0');
  }
}

function thePool(ctx, map, time) {
  const { x } = L.POOL;
  const y = L.groundY(x) - 4;
  put(ctx, tidepool(), x, y);
  // Lantern Gobies: each with its own small light, not quite up to it
  for (let k = 0; k < 5; k++) {
    const a = time * (0.3 + 0.08 * k) + k * 1.9;
    const gx = x + Math.cos(a) * (12 + 5 * k) + (k - 2) * 4;
    const gy = y + 9 + Math.sin(a * 1.7) * 4;
    const dim = 0.35 + 0.65 * Math.max(0, Math.sin(time * 0.9 + k * 2.2));
    glow(ctx, gx, gy, 10, '#fff0a0', 0.85 * dim, 8);
    ctx.save();
    ctx.translate(gx, gy);
    drawTurn(ctx, clamp(-Math.sin(a) * 2.6, -1, 1), () => {
      ctx.fillStyle = '#ffac80';
      ctx.beginPath();
      ctx.ellipse(0, 0, 3.6, 1.9, 0, 0, TAU);
      ctx.moveTo(-2.8, 0);
      ctx.lineTo(-6, -1.9 + 0.8 * Math.sin(time * 8 + k));
      ctx.lineTo(-6, 1.9 + 0.8 * Math.sin(time * 8 + k));
      ctx.fill();
      dot(ctx, -0.6, -0.6, 1.9, 0.7, '#ffe0b8');
      dot(ctx, 2, -0.4, 0.6, 0.7, '#6c4c84');
      dot(ctx, 4.4, -1.6, 1.5, 1.5, '#fffbe0');
    }, (q) => {
      fishFront(ctx, 2.2, { body: '#ffac80', light: '#ffe0b8', fin: '#ffac80', eye: '#6c4c84' }, time + k, q);
      dot(ctx, q * 2, -2.6, 1.5, 1.5, '#fffbe0');
    });
    ctx.restore();
  }
  ringAt(ctx, x + 14 * Math.sin(Math.floor(time * 0.5) * 2.1), y + 6, (time * 0.5) % 1, 16, 0.7);
}
// One hermit crab. It had a good look at all the shells in the cove and moved into a lantern.
function hermit(ctx, map, a, b, time) {
  const s = live(map, time);
  const q = (s.crab ??= { x: (a + b) / 2, d: 1, t: time, hide: 0, rest: 2 });
  const dt = clamp(time - q.t, 0, 0.05);
  q.t = time;
  const shy = near(map, q.x, L.groundY(q.x), 44, 30);
  q.hide = clamp(q.hide + (shy ? 6 : -0.9) * dt, 0, 1);
  q.rest -= dt;
  const going = q.hide < 0.05 && q.rest < 0;
  if (going) {
    q.x += q.d * 9 * dt;
    if (q.x > b || q.x < a) {
      q.d *= -1;
      q.x = clamp(q.x, a, b);
      q.rest = 2.5;
    }
  }
  const y = L.groundY(q.x) + 1;
  const out = 1 - smoothU(q.hide);
  const st = going ? time * 9 : 0;
  const f = toward(map, 'crabface', q.d, time, 4);
  for (let k = 0; k < 3; k++) if (out > 0.1) line(ctx, [[q.x + f * 4 + (k - 1) * 2, y - 5], [q.x + (f * 7.4 + (k - 1) * 2.8) * out, y - 6 - Math.max(0, Math.sin(st + k * 2)) * 2], [q.x + (f * 9.6 + (k - 1) * 3.4) * out, y]], '#cc5c64', 1.8);
  if (out > 0.1) {
    dot(ctx, q.x + f * 7 * out, y - 6, 4.2, 3.4, EDGE);
    dot(ctx, q.x + f * 7 * out, y - 6, 3, 2.3, '#f47c64');
    for (const d of [-1.6, 1.6]) {
      line(ctx, [[q.x + (f * 8.4 + d) * out, y - 8], [q.x + (f * 9.4 + d * 1.1) * out, y - 11.6]], EDGE, 1.2);
      dot(ctx, q.x + (f * 9.4 + d * 1.1) * out, y - 12, 1.2, 1.2, EDGE);
    }
  }
  const tilt = going ? 0.1 * Math.sin(st) : q.hide > 0.1 ? 0.14 * Math.sin(time * 22) * q.hide * (shy ? Math.max(0, 1 - (time % 2)) : 0) : 0;
  at(ctx, plum(0), q.x - f * 2, y - 16 + 2.4 * smoothU(q.hide), tilt);
  bloom(ctx, q.x - f * 2, y - 7, 16, 0.3 + 0.7 * out, '#ffe0a0');
}

function theClam(ctx, map, time) {
  const { x, y } = L.CLAM;
  const u = thrown(map, 'clam');
  // a yawn now and then; wider when there's company; SNAP
  const t = time % 7;
  let open = 0.16 + 0.4 * (t < 2.4 ? Math.sin((t / 2.4) * Math.PI) ** 2 : 0);
  open = Math.max(open, 0.62 * toward(map, 'clam', near(map, x, y, 90, 50) ? 1 : 0, time, 1.4));
  if (u < 1.6) open = u < 0.5 ? 1.15 - 0.3 * Math.cos(u * 26) * Math.exp(-u * 6) : lerp(1.15, 0.1, smoothU((u - 0.5) / 1.1));
  put(ctx, clambase(), x, y + 1);
  // its one treasure
  const shine = 0.5 + 0.5 * Math.sin(time * 2.1);
  if (open > 0.2) {
    dot(ctx, x + 2, y - 13, 5.6, 5.4, SHELLINK);
    dot(ctx, x + 2, y - 13, 4.3, 4.1, '#fff4fc');
    dot(ctx, x + 0.8, y - 14.6, 1.6, 1.4, '#ffffff');
    star(ctx, x + 5, y - 17, 5 * shine * Math.min(1, open * 1.6), 0.95);
  }
  ctx.save();
  ctx.translate(x, y + CLAM.lid - 2 - 13 * open);
  ctx.scale(1, 1 - 0.14 * open);
  both(ctx, clamlid());
  ctx.restore();
  if (u < 0.5) for (let k = 0; k < 8; k++) {
    const a = -Math.PI / 2 + (k - 3.5) * 0.34;
    dot(ctx, x + Math.cos(a) * 60 * u, y - 14 + Math.sin(a) * 70 * u + 130 * u * u, 2.6 * (1 - u * 1.6), 3 * (1 - u * 1.6), '#d8fff8');
  }
}
const SHELLINK = '#8c6090';

// a light for every boat that ever came home
function boatlights(ctx, map, see, time) {
  const n = map.night ?? 0;
  const you = map.live?.you;
  L.CELLS.forEach(([x, y], k) => {
    if (!see(x - 14, x + 14)) return;
    const d = you ? Math.hypot(you.x - x, (you.y - y) * 0.8) : 999;
    // (and every so often they all breathe, one after another, from the land out to the end of the point)
    const roll = Math.max(0, Math.sin(x * 0.006 - y * 0.004 - time * 0.7)) ** 6;
    const on = Math.max(n, 0.2 + 0.8 * Math.max(0.7 * roll, clamp((190 - d) / 90, 0, 1))) * (0.86 + 0.14 * Math.sin(time * (2 + hash(k)) + k * 1.7));
    put(ctx, boatlight(k * 7 + Math.floor(hash(k) * 5)), x, y);
    glow(ctx, x, y - 6, 17, '#ffd890', 0.78 * on);
  });
}

function theStove(ctx, map, time) {
  const { x, y } = L.STOVE;
  stand(ctx, stove(), x, y);
  const fl = 0.75 + 0.25 * Math.sin(time * 7.1) * Math.sin(time * 3.1);
  const [fx, fy] = [x + STOVE.fire[0], y + STOVE.fire[1]];
  ctx.save();
  ctx.beginPath();
  ctx.arc(fx, fy, 12.6, 0, TAU);
  ctx.clip();
  glow(ctx, fx, fy + 5, 20, '#ff9a60', 0.9 * fl);
  for (const [c, k] of [['#ff7c48', 1], ['#ffbc50', 0.68], ['#fff0b8', 0.36]]) {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.moveTo(fx - 10 * k, fy + 13);
    ctx.bezierCurveTo(fx - 12 * k, fy + 3, fx - 4 * k, fy + 12 - 14 * k * fl, fx - 3 * k + Math.sin(time * 5) * 1.4, fy + 12 - 22 * k * fl);
    ctx.bezierCurveTo(fx + 3 * k, fy + 10 - 13 * k, fx + 3 * k, fy + 12 - 10 * k, fx + 5 * k + Math.sin(time * 6.3) * 1.2, fy + 12 - 17 * k * fl);
    ctx.bezierCurveTo(fx + 12 * k, fy + 4, fx + 10 * k, fy + 10, fx + 10 * k, fy + 13);
    ctx.fill();
  }
  ctx.restore();
  map.stoveHeat = (map.stoveHeat ?? 0) + ((map.stoveBusy ? 1 : 0) - (map.stoveHeat ?? 0)) * 0.05;
  const hot = map.stoveHeat;
  // two sardines, turned over together
  const q = time % (hot > 0.3 ? 1.6 : 5.4);
  const toss = q < 0.8 ? Math.sin((q / 0.8) * Math.PI) : 0;
  const px = x - 5;
  const py = y + STOVE.pan;
  at(ctx, grillpan(), px, py + 2 - 2 * toss, -0.07 * toss);
  for (const s of [-1, 1]) {
    const [sx, sy] = [px + s * 6, py - 4.4 - toss * 17];
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(q < 0.8 ? (q / 0.8) * TAU * s : 0);
    dot(ctx, 0, 0, 6.2, 2.7, EDGE);
    dot(ctx, 0, 0, 4.9, 1.7, s > 0 ? '#f4a868' : '#f8c888');
    line(ctx, [[-5, 0], [-8, -2]], EDGE, 1.8);
    line(ctx, [[-5, 0], [-8, 2]], EDGE, 1.8);
    ctx.restore();
  }
  steam(ctx, px, py - 10, time, { n: 4, rise: 22 + 14 * hot, speed: 0.6, r0: 1.6, r1: 5 + 2 * hot, lean: 16 * windy(map, time) });
  steam(ctx, x + STOVE.flue[0], y + STOVE.flue[1] - 4, time, { n: 4, rise: 34, speed: 0.26, r0: 2.2, r1: 6, c: '#fff6f2', c2: '#e4d0e0', a: 0.6, seed: 0.4, lean: 36 * windy(map, time) });
}

function machine(ctx, map, time) {
  const { x, y } = L.GACHA;
  const turn = performance.now() / 1000 - (map.gachaTurn ?? -99);
  const pulling = turn >= 0 && turn < 0.75;
  const jig = pulling ? Math.sin(turn * 60) : 0;
  stand(ctx, carpback(), x + jig, y);
  ctx.save();
  ctx.beginPath();
  ctx.arc(x + jig, y + GACHA.y, GACHA.r, 0, TAU);
  ctx.clip();
  drawGlobe(ctx, x + jig, y + GACHA.y, GACHA.r, { theme: 'lagoon', time, shake: pulling || time % 7 < 0.3 });
  ctx.restore();
  stand(ctx, carpfront(), x + jig, y);
  at(ctx, carpcrank(), x + GACHA.crank[0] + jig, y + GACHA.crank[1], pulling ? smoothU(turn / 0.75) * TAU * 2 : Math.sin(time * 0.6) * 0.14);
}

// ---------- on the water ----------
function onTheWater(ctx, map, cam, width, time, wind) {
  const W = L.WATER;
  const see = (x0, x1) => vis(cam, width, x0, x1);
  // the waterline: a bright thread, broken here and there, that never stops moving
  for (let x = Math.floor((cam.x - 20) / 46) * 46; x < cam.x + width + 30; x += 46) {
    const k = hash(x * 0.37);
    const a = 0.35 + 0.45 * Math.sin(time * (0.8 + k) + x);
    if (a < 0.05) continue;
    const y = W + 1 + (L.BEACH && x > L.BEACH.x0 - 20 && x < L.BEACH.x1 ? 13 : 0);
    dot(ctx, x + 13 + 15 * k, y, (7 + 13 * k) * (0.7 + 0.3 * a), 0.9, `rgba(255,255,255,${a * 0.8})`);
  }
  // long slow glints farther out, more of them when there's a breeze
  const slide = phase(map, 'lagoon:glints', time, 3 + 14 * wind);
  for (let k = 0; k < 16; k++) {
    const u = hash(k * 3.1);
    const x = cam.x + ((((hash(k * 7.7) * 900 - cam.x * 0.2 + slide) % (width + 80)) + width + 80) % (width + 80)) - 40;
    const a = Math.max(0, Math.sin(time * 0.6 + k * 2.4)) * (0.28 + 0.4 * wind);
    dot(ctx, x + 10 + 15 * u, W + 18 + u * 120, 9 + 17 * u, 0.8 + 0.4 * u, `rgba(240,255,255,${a})`);
  }
  // a fish is rare enough now that one ring gets looked at
  for (let k = 0; k < 2; k++) {
    const n = Math.floor(time * 0.23 + k * 0.5);
    ringAt(ctx, cam.x + 60 + hash(n * 3.3 + k) * (width - 120), W + 34 + hash(n * 5.1 + k) * 70, (time * 0.23 + k * 0.5) % 1, 34, 0.6);
  }
  oldLumen(ctx, map, cam, width, time);
  for (const f of FLOATS) if (see(f.x - 30, f.x + 30)) paperBoat(ctx, map, f, time, wind);
}
// Something very big keeps a long way down, and keeps you company. It has a light of its own.
function oldLumen(ctx, map, cam, width, time) {
  const s = live(map, time);
  const you = s.you;
  const q = (s.lumen ??= { x: (you?.x ?? cam.x + width / 2) - 260, v: 0, d: 1, t: time });
  const dt = clamp(time - q.t, 0, 0.05);
  q.t = time;
  const goal = (you?.x ?? cam.x + width / 2) + Math.sin(time * 0.16) * 210;
  if (Math.abs(goal - q.x) > 900) q.x = goal - Math.sign(goal - q.x) * 520;
  q.v += (clamp((goal - q.x) * 0.5, -46, 46) - q.v) * dt * 0.8;
  q.x += q.v * dt;
  if (Math.abs(q.v) > 5) q.d = Math.sign(q.v);
  const x = Math.max(q.x, L.BEACH ? 40 : 0);
  if (!vis(cam, width, x - 120, x + 120)) return;
  const d = toward(map, 'lumenturn', q.d, time, 0.8);
  const y = L.WATER + 92 + 8 * Math.sin(time * 0.5);
  const b = 0.75 + 0.25 * Math.sin(time * 0.9);
  const n = map.night ?? 0;
  ctx.save();
  glow(ctx, x, y, 120, '#8cf0c8', (0.28 + 0.24 * n) * b, 44);
  ctx.globalAlpha *= 0.3 + 0.1 * n;
  // his back, going by under there
  ctx.fillStyle = '#1c3c7c';
  ctx.beginPath();
  const tail = Math.sin(time * 1.2) * 5;
  const S = [[58, 0], [40, -12], [10, -18], [-24, -11], [-48, -3 + tail * 0.4], [-70, -14 + tail], [-64, tail], [-70, 14 + tail], [-48, 4 + tail * 0.4], [-20, 11], [14, 15], [42, 10]];
  cr(S.map(([a, c]) => [x + a * d, y + c]), true, 5).forEach(([a, c], i) => (i ? ctx.lineTo(a, c) : ctx.moveTo(a, c)));
  // (round, when he's coming straight at you)
  ctx.moveTo(x + 17, y);
  ctx.ellipse(x, y, 17, 15, 0, 0, TAU, d > 0);
  ctx.fill();
  ctx.restore();
  // a row of scales as big as dinner plates, lit one after another
  for (let k = 0; k < 6; k++) {
    const on = 0.3 + 0.7 * Math.max(0, Math.sin(time * 1.5 - k * 0.8));
    glow(ctx, x + (30 - k * 13) * d, y - 3 + (k % 2) * 4, 8, '#f4ffb0', 0.6 * on * b, 6);
  }
  glow(ctx, x + 70 * d, y - 15 + 2 * Math.sin(time), 18, '#fffbc0', 0.75 * b);
}
// a page folded into a boat, a candle end in it
function paperBoat(ctx, map, f, time, wind) {
  const x = f.x + 9 * Math.sin(time * 0.11 + f.k * 2) + 4 * wind * Math.sin(time * 0.6 + f.k);
  const y = f.y + 0.7 * Math.sin(time * 1.1 + f.k);
  const C = [DYE.red, DYE.gold, DYE.rose, DYE.teal, DYE.violet][f.k % 5];
  const hull = (c, flip) => {
    const s = f.s;
    const h = flip ? -0.8 : 1;
    const P = (a, b) => [x + a * s, y + b * s * h];
    const shape = (pts, fill) => {
      ctx.beginPath();
      pts.forEach((p, i) => (i ? ctx.lineTo(...P(...p)) : ctx.moveTo(...P(...p))));
      ctx.closePath();
      ctx.lineJoin = 'round';
      ctx.strokeStyle = EDGE;
      ctx.lineWidth = 2.2;
      ctx.stroke();
      ctx.fillStyle = fill;
      ctx.fill();
    };
    shape([[-7, -8], [0, -19], [7, -8]], '#fffaf0');
    shape([[-17, -10], [-10, 0], [10, 0], [17, -10], [0, -7]], c);
  };
  ctx.save();
  ctx.globalAlpha *= 0.36;
  hull(C[2], true);
  ctx.restore();
  const k = Math.max(0.34, map.night ?? 0);
  glow(ctx, x, y - 10 * f.s, 24 * f.s, '#ffe0a0', 0.8 * k);
  hull(C[1], false);
  glow(ctx, x, y - 12 * f.s, 9 * f.s, '#fffbe0', 0.9);
  ctx.strokeStyle = 'rgba(255,255,255,0.65)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.ellipse(x, y + 1, 15 * f.s, 2.4, 0, 0.1, Math.PI - 0.1);
  ctx.stroke();
}

// ---------- in front of you ----------
export function drawLanternLife() {}
// after everybody's been drawn (scene.js): the near side of each hoop, and then the water takes a look
export function drawLanternOver(ctx, map, cam, width, time) {
  if (!isHere(map)) return;
  use(map);
  over(ctx, map, cam, width);
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  keep(ctx, map, L.WATER, time, cam);
  ctx.restore();
}
function over(ctx, map, cam, width) {
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  for (const r of L.RIBS) if (vis(cam, width, r.mid - 20, r.mid + 30)) {
    const g = L.groundY(r.mid);
    at(ctx, hoop(Math.round(g - r.y), 'front'), r.mid, g);
  }
  ctx.restore();
}

// ---------- over the night's shade ----------
export function drawLanternFront(ctx, map, cam, width, height, time) {
  if (!isHere(map)) return;
  use(map);
  const night = map.night ?? 0;
  if (night < 0.02) return;
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  const see = (x0, x1) => vis(cam, width, x0, x1);
  const br = (p) => 0.9 + 0.1 * Math.sin(time * 1.5 + p);
  ctx.globalCompositeOperation = 'lighter';
  const W = L.WATER;
  // every light is in the water too, a little longer and a little less sure
  const win = (x, y, r, c = '#e0a058', k = 0.6, ry = r) => {
    if (!see(x - 90, x + 90)) return;
    glow(ctx, x, y, r, c, k * night * br(x + y), ry);
    const d = W - y;
    if (d > 0 && d < 170) glow(ctx, x + 1.5 * Math.sin(time * 1.3 + x), W + d, r * 0.72, c, k * 0.62 * night * br(x), ry * 1.15);
  };
  for (const q of L.LAMPS) {
    win(q.x + LAMP.hang[0], q.y + LAMP.hang[1] + 17, 56, '#c07c40', 0.5);
    win(q.x + LAMP.hang[0], q.y + LAMP.hang[1] + 17, 20, '#b08850', 0.42);
  }
  for (const p of PLUMS) win(p.x, p.y + 9, 22, ['#e07848', '#e0a848', '#e07898', '#58b8b0', '#9878e0'][p.k % 5], 0.8);
  for (const p of HANGS) win(p.x, p.y + 10, 24, ['#e07848', '#e0a848', '#e07898', '#58b8b0', '#9878e0'][p.k % 5], 0.8);
  if (L.PALM) for (const [hx, hy] of PALM.hang) win(L.PALM.x + hx, L.PALM.y + hy + 9, 24, '#d89850', 0.7);
  if (L.CONCH) win(L.CONCH.x + CONCH.mouth[0], L.CONCH.y + CONCH.mouth[1], 34, '#d0608c', 0.6);
  if (L.ANGLER) {
    const { x, y } = L.ANGLER;
    win(x + 14, y - 76, 92, '#3878b0', 0.6, 78);
    win(x + ANGLER.lamp[0], y + ANGLER.lamp[1] + 14, 48, '#e89848', 0.75);
    win(x + ANGLER.lure[0], y + ANGLER.lure[1] + 26, 46, '#e8c868', 0.85);
  }
  if (L.WHALE) {
    win(L.WHALE.x + WHALE.lamp[0], L.WHALE.y + WHALE.lamp[1], 112, '#48689c', 0.42, 84);
    win(L.WHALE.x + WHALE.lamp[0] + 34, L.WHALE.y + WHALE.lamp[1] + 10, 60, '#906840', 0.36);
    for (const r of L.RIBS) win(r.mid - 6, r.y + 27, 40, '#d89850', 0.6);
    if (L.FLUKE) win(L.FLUKE.mid, L.FLUKE.y + 22, 40, '#7890c0', 0.5);
  }
  if (L.PUFFER) win(L.PUFFER.x, (L.PUFFTOP?.y ?? L.PUFFER.y - 120) + 34, 46, '#e8b040', map.derbyOn ? 0.9 + 0.1 * Math.sin(time * 8) : 0.75);
  if (L.OCTOPUS) {
    win(L.OCTOPUS.x, L.OCTOPUS.y - 108, 74, '#e06048', 0.72, 60);
    win(L.OCTOPUS.x, L.OCTOPUS.y - 46, 88, '#e09848', 0.5, 36);
  }
  if (L.STOVE) win(L.STOVE.x, L.STOVE.y - 17, 40, '#f08048', 0.7);
  if (L.NAUTILUS) {
    win(L.NAUTILUS.x + NAUTILUS.lamp[0], L.NAUTILUS.y + NAUTILUS.lamp[1], 78, '#d87890', 0.62);
    win(L.NAUTILUS.x + NAUTILUS.tank[0], L.NAUTILUS.y + NAUTILUS.tank[1], 44, '#48b8c8', 0.6);
  }
  if (L.RAY) {
    const x = L.RAY.mid + driftOffset(L.RAY.p, map.clock ?? time);
    win(x, L.RAY.y + 9, 60, '#48b8a0', 0.75, 26);
  }
  if (L.JELLY) {
    const y = L.JELLY.y + liftOffset(L.JELLY.p, map.clock ?? time);
    win(L.JELLY.mid, y + JELLY.rim - 12, 62, '#a070e0', 0.75);
    win(L.JELLY.mid, y + JELLY.rim + 8, 26, '#f0b060', 0.7);
  }
  for (const [k, [x, y]] of L.CELLS.entries()) if (see(x - 20, x + 20)) glow(ctx, x, y - 6, 20, '#e8a058', 0.62 * night * br(k * 2.2));
  for (const f of FLOATS) if (see(f.x - 60, f.x + 60)) {
    const x = f.x + 9 * Math.sin(time * 0.11 + f.k * 2);
    glow(ctx, x, f.y - 12 * f.s, 40 * f.s, '#c88848', 0.7 * night * br(f.k));
    glow(ctx, x + Math.sin(time * 1.2 + f.k), f.y + 16 * f.s, 16 * f.s, '#c07c40', 0.5 * night * br(f.k), 30 * f.s);
  }
  if (map.live?.lumen) glow(ctx, map.live.lumen.x, W + 92, 130, '#3c9c80', 0.6 * night * br(1), 46);
  if (L.POOL) glow(ctx, L.POOL.x, L.POOL.y + 4, 62, '#a08c48', 0.6 * night * br(3), 16);
  if (L.STEAMER) for (const dx of [-34, 34]) win(L.STEAMER.x + dx, W - 52, 24);
  if (L.LARKHOUSE) win(L.LARKHOUSE.x + LARK.window[0], L.LARKHOUSE.y + LARK.window[1], 36);
  if (L.GACHA) win(L.GACHA.x, L.GACHA.y + GACHA.y, 44, '#58b0d0', 0.5);
  if (L.LIGHTHOUSE) {
    const { x, y } = L.LIGHTHOUSE;
    const cy = y - (y - (L.GALLERY?.y ?? y - 204)) + LIGHT.lamp;
    const f = flame(map, time);
    for (const [wx, wy] of LIGHT.windows) win(x + wx, y + wy, 26);
    glow(ctx, x, cy, 136, '#c08c40', 0.62 * night * f);
    glow(ctx, x, cy, 48, '#c8a060', 0.5 * night * f);
    // the beam: round it goes, long when it's out to the side, gone when it looks away
    const a = phase(map, 'lagoon:beam', time, 0.5);
    const c = Math.cos(a);
    const l = 620 * c;
    if (see(x - 640, x + 640)) {
      const g = ctx.createLinearGradient(x, cy, x + l, cy);
      g.addColorStop(0, `rgba(255,236,176,${0.42 * night * f})`);
      g.addColorStop(1, 'rgba(255,236,176,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(x, cy - 9);
      ctx.lineTo(x + l, cy - 64);
      ctx.lineTo(x + l, cy + 70);
      ctx.lineTo(x, cy + 9);
      ctx.fill();
    }
  }
  ctx.globalCompositeOperation = 'source-over';
  ctx.restore();
}
