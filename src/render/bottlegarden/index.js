// The Sky Garden (remade from scratch 2026-12-11 from the player's pick, draft C, "Bottle Garden";
// docs/remakes/sky-garden.md; data/maps.js sky, `painted: 'bottlegarden'`). A giant glass bottle lies on its side in the
// clouds with a whole little garden kept inside it; the cork's string hangs down to the cloud floor and you climb in
// through the neck.
//   drawBottleBack    the far view (back.js; scenery.js)
//   drawBottleGround  behind the walkers (scenery.js BEHIND_GROUND; the floor is `painted`): the cloud cradle, the bottle
//                  and its label, the garden's layers, the bough and the driftwood, the vines, the string and the cork,
//                  the round trees and the note (they sway a little, live), the cloud on the shoulder and its windsock,
//                  the cloud floor, the fishing gap and its dock, the cloud steps (one drifting), the Starlit Terrace and
//                  Rowan's watch box, the ways out, the sign
//   drawBottleStreet  (town.js drawStreet, every frame): where you and the monsters are
//   drawBottleLife    over it (scenery.js drawCritters, still behind the walkers): the garden's own rain cloud and its
//                  rain, rings on the pond, the lily pads, drops off the trees and the driftwood, the fireflies and the
//                  jar, two butterflies, the skyward wind beside the bottle, the goldfish swimming in the air up top, the
//                  terrace's stars, the lamps, the doors' lights, snow and stars
//   drawBottleFront   in front of the walkers (scenery.js drawSceneFront): the glass's sheen, the pond round whoever wades
// Everything still is painted once (bossart/kit.js pieces); only what moves is drawn each frame. Every position is read
// from the map (layout.js), so whatever the studio moves, this draws there.
import { TAU, rgba } from '../bossart/kit.js';
import { at, plant, vis, visY as visYk, stirrer, sway } from '../paintedprops.js';
import { driftOffset } from '../../world/physics.js';
import { layoutOf, POND, PUFF, floorBelow, inBottle } from './layout.js';
import {
  slicesOf, bottlePath, soilTop, bottlePiece, glassFrontPiece, SHEEN, labelPiece, soilPiece, treePiece, boughPiece, driftPiece, vinePiece, stringPiece, corkPiece,
  CORK, notePiece, cradlePiece, CUSHION, shoulderCloudPiece, groundPiece, STRIP, dockPiece, dockAt, stepPiece, terracePiece, starsIn,
  sockPolePiece, sockPiece, SOCK, boothPiece, pennantPiece, BOOTH, lanternPiece, jarPiece, signPiece,
  caveDoorPiece, theatreDoorPiece, marqueeAt, MARQUEE, peakDoorPiece, starDoorPiece, starRimAt, STARRIM, WATER, CRYS, STAR, LEAF, CLOUD,
} from './pieces.js';
import { drawBottleFar, glow, twinkle, puff } from './back.js';

let L = null;
let LKEY = null;
let STRETCHES = [];
let DROPS = [];
let FISH = [];
let FLIES = [];
let DRIFT = [];
let MOTES = [];
let GLASS_PATH = null;
let VIEWH = 360;
const isSky = (map) => map?.look?.painted === 'bottlegarden';
const visY = (cam, y0, y1) => visYk(cam, VIEWH, y0, y1);
const pmod = (a, b) => ((a % b) + b) % b;
const clamp01 = (u) => Math.max(0, Math.min(1, u));
const nightOf = (map) => clamp01(((map.night ?? 0) - 0.15) / 0.5);
// the cork's knot, where its string leaves it: right over the string you climb
const knotOf = () => {
  const B = L.BOTTLE;
  const a = CORK.tilt;
  const dx = L.STRING[0] - B.x1;
  const kx = (dx + CORK.h * Math.sin(a)) / Math.cos(a);
  const ky = kx * Math.sin(a) + CORK.h * Math.cos(a);
  return { kx, x: B.x1 + kx * Math.cos(a) - CORK.h * Math.sin(a), y: B.n0 + 12 + ky + 4 };
};
// the garden's rain cloud's middle now
const rainAt = (time) => (L.RAIN ? { x: L.RAIN.x + Math.sin(time * 0.11) * (L.RAIN.dx ?? 0), y: L.RAIN.y + Math.sin(time * 0.5) * 3 } : null);

// the hanging lanterns: on the windsock pole's arm, on the booth's bracket (each its map lamp's colour)
const lanterns = () => L.LAMPS.flatMap((l) => {
  if (l.art === 'pole' && L.SOCK) return [{ x: L.SOCK.x + SOCK.arm[0], y: L.SOCK.y + SOCK.arm[1], c: l.c ?? '#fff0c8' }];
  if (l.art === 'box' && L.BOX) return [{ x: L.BOX.x + BOOTH.lamp[0], y: L.BOX.y + BOOTH.lamp[1], c: l.c ?? '#fff0c8' }];
  return [];
});

const STIR = stirrer();
const stir = (id, x, y, r = 48) => STIR.at(id, x, y, r);

function use(map) {
  const lay = layoutOf(map);
  if (lay.key === LKEY) return;
  LKEY = lay.key;
  L = lay;
  STIR.clear();
  STRETCHES = [];
  for (let x = -10; x < L.WIDTH + 10; x += STRIP) STRETCHES.push([x, Math.min(L.WIDTH + 10, x + STRIP)]);
  let seed = 7;
  const r = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  DROPS = [];
  for (let i = 0; i < 40; i++) DROPS.push({ u: r(), per: 0.7 + r() * 0.4, off: r() });
  FISH = [];
  for (let i = 0; i < 3; i++) FISH.push({ per: 26 + r() * 14, off: r(), rx: 120 + r() * 140, ry: 26 + r() * 30, cy: r(), s: 0.8 + r() * 0.4 });
  FLIES = [];
  for (let i = 0; i < 9; i++) FLIES.push({ per: 5 + r() * 5, off: r() * 9, rx: 20 + r() * 40, ry: 10 + r() * 20 });
  // what the high wind carries past the bottle: dandelion fluff, blossom petals off some garden far upwind, and tiny
  // glints of sky; each at its own depth (`z`: nearer ones bigger, faster, sliding more with the camera)
  // (built when first drawn: there's no Path2D outside a browser)
  GLASS_PATH = null;
  // the garden's own still air: pollen motes floating slowly inside the glass
  MOTES = [];
  for (let i = 0; i < 44; i++) MOTES.push({ u: r(), v: r(), vx: (r() - 0.5) * 8, bob: 4 + r() * 8, per: 4 + r() * 5, off: r() * TAU, s: 0.9 + r() * 1.1 });
  DRIFT = [];
  for (let i = 0; i < 130; i++) {
    const k = r();
    DRIFT.push({ x: r(), y: r(), z: 0.5 + r() * 0.9, vx: 22 + r() * 30, bob: 8 + r() * 14, per: 3 + r() * 4, off: r() * TAU, spin: (r() - 0.5) * 3, kind: k < 0.5 ? 'fluff' : k < 0.78 ? 'petal' : 'glint', c: PETALS[Math.floor(r() * PETALS.length)] });
  }
}

// ---------- behind the walkers ----------
export function drawBottleGround(ctx, map, cam, width, time) {
  if (!isSky(map)) return;
  use(map);
  STIR.tick(time, [...(map.fpYou ? [map.fpYou] : []), ...(map.fpMobs ?? [])]);
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  const B = L.BOTTLE;
  const T = L.TOP;
  if (B) {
    const slices = slicesOf(L);
    const inView = (k) => vis(cam, width, slices[k][0], slices[k][1] + (k === 2 ? 140 : 0));
    // the cloud cradle the bottle lies in, then the bottle
    if (visY(cam, B.mid, B.bottom + CUSHION.deep + 30)) slices.forEach((_, k) => inView(k) && at(ctx, cradlePiece(L, k), 0, 0));
    if (visY(cam, B.top - 20, B.bottom + 10)) slices.forEach((_, k) => inView(k) && at(ctx, bottlePiece(L, k), 0, 0));
    if (L.LABEL && vis(cam, width, L.LABEL.x - 90, L.LABEL.x + 90) && visY(cam, B.n0, B.n1)) at(ctx, labelPiece(), L.LABEL.x, (B.n0 + B.n1) / 2 - 18);
    // the garden's layers
    if (L.SOIL && visY(cam, L.BANK?.y ?? L.SOIL.y, B.bottom)) slices.forEach((_, k) => inView(k) && at(ctx, soilPiece(L, k), 0, 0));
    // the big tree's bough, the driftwood limb, the vines
    for (const b of L.BOUGHS) if (vis(cam, width, b.tree.x - 30, b.x1 + 30) && visY(cam, b.y - 20, b.y + 60)) at(ctx, boughPiece(L, b), 0, 0);
    for (const d of L.DRIFTS) if (vis(cam, width, d.x0 - 20, d.foot.x + 50) && visY(cam, d.y - 30, d.foot.y + 10)) plant(ctx, driftPiece(L, d), 0, 0, 0, d.foot.y + 1);
    for (const [x, top, bottom] of L.VINES) if (vis(cam, width, x - 20, x + 20) && visY(cam, top, bottom)) at(ctx, vinePiece(bottom - top), x, top);
    // the round trees, swaying a little on their own beats, rustling as you pass
    L.TREES.forEach((t, i) => {
      if (!vis(cam, width, t.x - 90, t.x + 90) || !visY(cam, t.y - 240, t.y + 12)) return;
      const e = stir(`tree${i}`, t.x, t.y, 50);
      plant(ctx, treePiece(Boolean(t.big)), t.x, t.y, sway(time, t.x, { amp: 0.012, f: 0.7 }, e));
    });
    // the jar hung in the big tree, swinging a touch
    for (const l of L.LAMPS) {
      if (l.art !== 'jar' || !vis(cam, width, l.x - 20, l.x + 20) || !visY(cam, l.y - 40, l.y + 30)) continue;
      at(ctx, jarPiece(18), l.x, l.y - 30, 0.05 * Math.sin(time * 0.9));
    }
    if (L.NOTE && vis(cam, width, L.NOTE.x - 30, L.NOTE.x + 30) && visY(cam, L.NOTE.y - 70, L.NOTE.y + 10)) {
      const e = stir('note', L.NOTE.x, L.NOTE.y, 40);
      plant(ctx, notePiece(), L.NOTE.x, L.NOTE.y, 0.02 * Math.sin(time * 1.7) + 0.06 * e * Math.sin(time * 9));
    }
    // the cork's string down to the clouds, and the cork
    if (L.STRING) {
      const k = knotOf();
      const [x, , bottom] = L.STRING;
      if (vis(cam, width, x - 20, x + 20) && visY(cam, k.y, bottom)) at(ctx, stringPiece(Math.round(bottom - k.y)), x, k.y);
    }
    // the cloud caught on the shoulder and its windsock
    if (T && vis(cam, width, T.c0 - 30, T.c1 + 40) && visY(cam, T.y - 20, B.n0 + 10)) at(ctx, shoulderCloudPiece(L), 0, 0);
    // the cork, sticking out of the mouth in front of the cloud draped over it
    if (L.CORK && L.STRING && vis(cam, width, B.x1 - 80, B.x1 + L.CORK.out + 30) && visY(cam, B.n0 - 20, B.n0 + 160)) at(ctx, corkPiece(L.CORK.out, knotOf().kx), B.x1, B.n0 + 12, CORK.tilt);
  }
  if (L.SOCK && vis(cam, width, L.SOCK.x - 20, L.SOCK.x + 80) && visY(cam, L.SOCK.y - 100, L.SOCK.y + 10)) {
    const o = L.SOCK;
    plant(ctx, sockPolePiece(), o.x, o.y);
    // it fills and swings round with the wind: never quite still
    const w = 0.5 + 0.5 * Math.sin(time * 0.37) * Math.sin(time * 0.23 + 1);
    ctx.save();
    ctx.translate(o.x, o.y - SOCK.top + 4);
    ctx.rotate(0.5 - w * 0.45 + 0.05 * Math.sin(time * 3.1));
    ctx.scale(0.75 + w * 0.25, 1);
    at(ctx, sockPiece(), 0, 0);
    ctx.restore();
  }
  // the cloud floor, its fishing gap and the dock
  if (visY(cam, L.TOPG - 40, L.H + 200)) {
    const bottom = L.H + 160;
    for (const [x0, x1] of STRETCHES) if (vis(cam, width, x0, x1)) at(ctx, groundPiece(L, x0, x1, bottom), 0, 0);
    if (L.DOCK && vis(cam, width, L.DOCK.x0, L.DOCK.x1)) plant(ctx, dockPiece(L), ...dockAt(L));
  }
  // the cloud steps (the drifting one where it has glided to now), the Starlit Terrace, Rowan's watch box
  for (const s of L.STEPS) {
    const off = s.drift ? driftOffset({ drift: s.drift }, map.clock ?? 0) : 0;
    if (!vis(cam, width, s.x0 + off - 30, s.x1 + off + 30) || !visY(cam, s.y - 20, s.y + PUFF.deep + 20)) continue;
    at(ctx, stepPiece(Math.round(s.x1 - s.x0)), s.x0 + off, s.y);
  }
  const TR = L.TERRACE;
  if (TR && vis(cam, width, TR.x0 - 30, TR.x1 + 30) && visY(cam, TR.y - 20, TR.y + PUFF.deep * 2 + 10)) at(ctx, terracePiece(L), 0, 0);
  if (L.BOX && vis(cam, width, L.BOX.x - 60, L.BOX.x + 60) && visY(cam, L.BOX.y - 110, L.BOX.y + 10)) {
    const o = L.BOX;
    const e = stir('box', o.x, o.y, 44);
    plant(ctx, boothPiece(), o.x, o.y, 0.02 * e * Math.sin(time * 8));
    const [fx, fy] = BOOTH.flag;
    ctx.save();
    ctx.translate(o.x + fx, o.y + fy);
    ctx.transform(0.8 + 0.2 * Math.sin(time * 4.2), 0.06 * Math.sin(time * 5.3), 0, 1, 0, 0);
    at(ctx, pennantPiece(), 0, 0);
    ctx.restore();
  }
  // the lanterns: the windsock's and the booth's, hung on their arms
  for (const o of lanterns()) if (vis(cam, width, o.x - 20, o.x + 20) && visY(cam, o.y - 10, o.y + 30)) at(ctx, lanternPiece(), o.x, o.y, 0.06 * Math.sin(time * 1.3 + o.x));
  // the ways out
  for (const d of L.DOORS) {
    if (!vis(cam, width, d.x - 100, d.x + 100) || !visY(cam, d.y - 150, d.y + 20)) continue;
    if (d.kind === 'cave') plant(ctx, caveDoorPiece(), d.x, d.y);
    else if (d.kind === 'theatre') plant(ctx, theatreDoorPiece(), d.x, d.y);
    else if (d.kind === 'peak') plant(ctx, peakDoorPiece(), d.x, d.y);
    else if (d.kind === 'starfall') plant(ctx, starDoorPiece(), d.x, d.y);
  }
  for (const [i, s] of L.SIGNS.entries()) {
    if (!vis(cam, width, s.x - 50, s.x + 50) || !visY(cam, s.y - 90, s.y + 10)) continue;
    const e = stir(`sign${i}`, s.x, s.y, 40);
    plant(ctx, signPiece(s.say), s.x, s.y, 0.014 * Math.sin(time * 1.4 + s.x) + 0.05 * e * Math.sin(time * 9));
  }
  ctx.restore();
}

export function drawBottleStreet(ctx, map, cam, width, time, hero = {}) {
  if (!isSky(map)) return false;
  use(map);
  map.fpYou = hero.x != null ? { x: hero.x, y: hero.y ?? layoutOf(map).GY } : null;
  map.fpMobs = (hero.mobs ?? []).filter((m) => m.hp > 0 && !m.def?.fly).map((m) => ({ x: m.x, y: m.y }));
  return false;
}

// ---------- the far view ----------
export function drawBottleBack(ctx, t, cam, width, height, time, layerY, air, map) {
  if (!isSky(map)) return;
  use(map);
  VIEWH = height;
  drawBottleFar(ctx, cam, width, height, time, map, L);
}

// ---------- over it all (behind the walkers) ----------
function drop(ctx, x, y, s, a, c = WATER[2]) {
  if (a <= 0.01) return;
  ctx.fillStyle = rgba(c, a);
  ctx.beginPath();
  ctx.moveTo(x, y - s * 1.6);
  ctx.quadraticCurveTo(x + s, y, x, y + s);
  ctx.quadraticCurveTo(x - s, y, x, y - s * 1.6);
  ctx.fill();
}
function ring(ctx, x, y, r, a) {
  if (a <= 0.01) return;
  ctx.strokeStyle = rgba('#ffffff', a);
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.ellipse(x, y, r, r * 0.3, 0, 0, TAU);
  ctx.stroke();
}
// a little goldfish swimming in the air: round body, a flowing tail, `dir` its way
function goldfish(ctx, x, y, s, dir, t, a) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir * s, s);
  ctx.globalAlpha *= a;
  const w = Math.sin(t * 6) * 0.35;
  ctx.fillStyle = '#ffb04a';
  ctx.strokeStyle = '#c8642c';
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(-6, 0);
  ctx.quadraticCurveTo(-14, -7 + w * 6, -16, -4 + w * 8);
  ctx.quadraticCurveTo(-12, 0, -16, 5 + w * 8);
  ctx.quadraticCurveTo(-13, 6 + w * 6, -6, 0);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(0, 0, 8, 5.4, 0, 0, TAU);
  ctx.fillStyle = '#ff9a3c';
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,240,200,0.8)';
  ctx.beginPath();
  ctx.ellipse(1, -2, 4, 1.6, -0.2, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#3a2430';
  ctx.beginPath();
  ctx.arc(4.4, -0.8, 1, 0, TAU);
  ctx.fill();
  ctx.restore();
}
function butterfly(ctx, x, y, t, c) {
  const f = Math.abs(Math.sin(t * 9));
  ctx.fillStyle = c;
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(x + s * 2.4 * (0.3 + f * 0.7), y - 1, 2.6 * (0.3 + f * 0.7), 2.2, s * 0.4, 0, TAU);
    ctx.fill();
  }
  ctx.fillStyle = '#5a4a5a';
  ctx.fillRect(x - 0.5, y - 2, 1, 3.4);
}
export function drawBottleLife(ctx, map, cam, width, height, time) {
  if (!isSky(map)) return;
  use(map);
  VIEWH = height;
  const night = nightOf(map);
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  const B = L.BOTTLE;
  const S = L.SOIL;
  // the garden's own rain cloud drifting slowly back and forth inside the glass, raining on the garden; rings where
  // the drops hit the pond
  const R = rainAt(time);
  if (B && R && vis(cam, width, R.x - 160, R.x + 160) && visY(cam, R.y - 60, S?.y ?? B.bottom)) {
    for (const d of DROPS) {
      const x = R.x - 70 + d.u * 140;
      if (!inBottle(L, x, R.y + 30)) continue;
      const fy = floorBelow(L, x, R.y + 24);
      const u = pmod(time / d.per + d.off, 1);
      const y = R.y + 22 + u * (fy - R.y - 22);
      ctx.strokeStyle = rgba(WATER[3], 0.55);
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(x, y - 6);
      ctx.lineTo(x, y);
      ctx.stroke();
      const v = pmod(time / d.per + d.off + 0.02, 1);
      if (v < 0.08) {
        if (S && x > S.p0 && x < S.p1 && Math.abs(fy - S.y) < 2) ring(ctx, x, S.y + POND.surf, 2 + (v / 0.08) * 7, 0.7 * (1 - v / 0.08));
        else drop(ctx, x, fy - 2 - (v / 0.08) * 3, 1.1, 0.6 * (1 - v / 0.08), WATER[2]);
      }
    }
    // the cloud itself: soft grey-white puffs breathing, a soft shade underneath
    for (const [dx, dy, r] of [[-46, 6, 26], [-16, -8, 34], [20, -4, 30], [48, 8, 22], [0, 12, 30]]) {
      const b = 1 + 0.05 * Math.sin(time * 0.8 + dx);
      puff(ctx, R.x + dx, R.y + dy + 6, r * 1.2 * b, 0.4, CLOUD[4]);
      puff(ctx, R.x + dx, R.y + dy, r * b, 0.95, '#ffffff');
    }
  }
  // the pond: two lily pads bobbing, one with a pink flower
  if (S && vis(cam, width, S.p0, S.p1) && visY(cam, S.y - 20, S.y + 20)) {
    [[0.3, 7, true], [0.7, 6, false]].forEach(([u, r, fl], i) => {
      const x = S.p0 + (S.p1 - S.p0) * u + Math.sin(time * 0.2 + i * 3) * 10;
      const y = S.y + POND.surf + 0.6 + Math.sin(time * 1.2 + i) * 0.5;
      ctx.fillStyle = LEAF[3];
      ctx.strokeStyle = LEAF[5];
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.ellipse(x, y, r * 1.6, r * 0.45, 0, 0.3, TAU - 0.3);
      ctx.lineTo(x, y);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      if (fl) {
        for (let q = 0; q < 5; q++) {
          ctx.fillStyle = q % 2 ? '#ffd0e0' : '#ffb4cc';
          ctx.beginPath();
          ctx.ellipse(x + 3 + Math.cos(q * 1.26) * 2.4, y - 3 + Math.sin(q * 1.26) * 1, 2.4, 1.6, q, 0, TAU);
          ctx.fill();
        }
        ctx.fillStyle = '#ffe27a';
        ctx.beginPath();
        ctx.arc(x + 3, y - 3.2, 1, 0, TAU);
        ctx.fill();
      }
    });
  }
  // drops rolling off the trees' leaves now and then, and off the driftwood limb's tip
  L.TREES.forEach((t, i) => {
    if (!vis(cam, width, t.x - 80, t.x + 80) || !visY(cam, t.y - 200, t.y)) return;
    const s = t.big ? 1.25 : 1;
    const u = pmod(time / (4.6 + i) + i * 0.37, 1);
    if (u < 0.3) {
      const x = t.x + (i % 2 ? 34 : -30) * s;
      const y0 = t.y - 84 * s;
      drop(ctx, x, y0 + (u / 0.3) ** 2 * (floorBelow(L, x, y0) - y0), 1.4, 0.8);
    }
  });
  for (const d of L.DRIFTS) {
    const u = pmod(time / 3.8, 1);
    if (u < 0.35 && vis(cam, width, d.x0 - 20, d.x0 + 20)) {
      const fy = floorBelow(L, d.x0, d.y + 20);
      drop(ctx, d.x0 - 4, d.y + 18 + (u / 0.35) ** 2 * (fy - d.y - 18), 1.4, 0.8);
    }
    const v = pmod(time / 5.2, 1);
    if (v < 0.5 && vis(cam, width, d.foot.x, d.foot.x + 40)) drop(ctx, d.foot.x + 16, d.y + 30 + v * (d.foot.y - d.y - 34), 1.2, 0.6 * Math.sin((v / 0.5) * Math.PI));
  }
  // the fireflies round the jar and round the garden's spirit spot, brighter at night; two butterflies by day
  for (const l of L.LAMPS) {
    if (l.art !== 'jar' || !vis(cam, width, l.x - 40, l.x + 40) || !visY(cam, l.y - 40, l.y + 40)) continue;
    glow(ctx, l.x, l.y, 16 + night * 16, '#e8ffb0', 0.25 + night * 0.4 + 0.08 * Math.sin(time * 2.2));
    for (let k = 0; k < 3; k++) glow(ctx, l.x - 3 + Math.sin(time * (1.4 + k) + k) * 3, l.y - 2 + Math.cos(time * (1.1 + k)) * 4, 3, '#f4ffb8', 0.9);
  }
  if (map.spirit && vis(cam, width, map.spirit.x - 80, map.spirit.x + 80) && visY(cam, map.spirit.y - 60, map.spirit.y + 60)) {
    FLIES.forEach((f, i) => {
      const u = pmod(time / f.per + f.off, 1);
      const x = map.spirit.x + Math.sin(u * TAU) * f.rx;
      const y = map.spirit.y + Math.sin(u * TAU * 2 + i) * f.ry;
      const a = (0.3 + night * 0.7) * (0.5 + 0.5 * Math.sin(time * 3 + i * 1.7));
      glow(ctx, x, y, 5, '#f4ffb8', a);
    });
  }
  if (B && night < 0.6 && S) {
    [[0.25, '#ffb4d0'], [0.62, '#fff0a0']].forEach(([u, c], i) => {
      const x = S.x0 + (S.x1 - S.x0) * u + Math.sin(time * 0.3 + i) * 80;
      const y = S.y - 50 - Math.abs(Math.sin(time * 0.9 + i * 2)) * 30;
      if (vis(cam, width, x - 10, x + 10) && visY(cam, y - 10, y + 10)) butterfly(ctx, x, y, time + i, c);
    });
  }
  // the skyward gusts: soft streaks curling up, a leaf and a feather riding each
  for (const W of L.LIFTS) {
    if (!vis(cam, width, W.x - W.w / 2 - 40, W.x + W.w / 2 + 40) || !visY(cam, W.top, W.bottom)) continue;
    // (an updraft's x is its column's middle: world/physics.js)
    const cx = W.x;
    for (let q = 0; q < 8; q++) {
      const u = pmod(time / 2.4 + q / 8, 1);
      const y = W.bottom - u * (W.bottom - W.top);
      const x = cx + Math.sin(u * 9 + q) * W.w * 0.4;
      ctx.strokeStyle = rgba('#ffffff', 0.55 * Math.sin(u * Math.PI));
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(x - 6, y + 22);
      ctx.quadraticCurveTo(x + 6, y + 10, x, y);
      ctx.stroke();
    }
    for (let q = 0; q < 2; q++) {
      const u = pmod(time / 7 + q * 0.5, 1);
      const y = W.bottom - u * (W.bottom - W.top);
      const x = cx + Math.sin(u * 14 + q * 2) * W.w * 0.5;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(time * 3 + q);
      ctx.fillStyle = q ? '#ffffff' : LEAF[2];
      ctx.beginPath();
      ctx.ellipse(0, 0, 4, 1.8, 0, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
    puff(ctx, cx, W.bottom - 6, 30 + 4 * Math.sin(time * 2), 0.4, '#ffffff');
  }
  // the goldfish swimming in the air up by the terrace, in long slow loops
  const TR = L.TERRACE;
  if (TR && visY(cam, TR.y - 260, TR.y + 120)) {
    FISH.forEach((f, i) => {
      const u = pmod(time / f.per + f.off, 1);
      const cx = TR.x0 + (TR.x1 - TR.x0) * (0.25 + 0.5 * f.cy);
      const x = cx + Math.cos(u * TAU) * f.rx;
      const y = TR.y - 90 - i * 30 + Math.sin(u * TAU * 2) * f.ry * 0.5;
      if (vis(cam, width, x - 20, x + 20)) goldfish(ctx, x, y, f.s, Math.sin(u * TAU) < 0 ? 1 : -1, time + i, 0.95);
    });
    // the terrace's stars twinkling
    starsIn(L).forEach(([x, y], i) => {
      const u = pmod(time / (2.6 + (i % 4) * 0.5) + i * 0.29, 1);
      if (u < 0.25 && vis(cam, width, x - 10, x + 10)) twinkle(ctx, x, y, 3.4 * Math.sin((u / 0.25) * Math.PI), 0.95, STAR[1]);
    });
  }
  // the lanterns' light
  for (const o of lanterns()) if (vis(cam, width, o.x - 60, o.x + 60) && visY(cam, o.y - 60, o.y + 60)) glow(ctx, o.x, o.y + 9, 14 + night * 20, o.c, 0.35 + night * 0.4 + 0.06 * Math.sin(time * 1.9 + o.x));
  // the ways out: the cave's crystals glinting and its violet breath; the stage door's chasing bulbs and warm light;
  // the frost arch's snow and cold breath; the star arch's rising stars and breathing rim
  for (const d of L.DOORS) {
    if (!vis(cam, width, d.x - 100, d.x + 100) || !visY(cam, d.y - 160, d.y + 20)) continue;
    if (d.kind === 'cave') {
      glow(ctx, d.x + 10, d.y - 26, 40, CRYS[2], 0.3 + 0.12 * Math.sin(time * 1.1) + night * 0.2);
      [[-24, -122], [-8, -128], [40, -94], [-40, -114]].forEach(([gx, gy], i) => {
        const u = pmod(time / 3.4 + i * 0.25, 1);
        if (u < 0.2) twinkle(ctx, d.x + gx, d.y + gy + 10, 3 * Math.sin((u / 0.2) * Math.PI), 0.95, CRYS[0]);
      });
      for (let q = 0; q < 3; q++) {
        const u = pmod(time / 5 + q / 3, 1);
        puff(ctx, d.x + 30 + u * 40, d.y - 4 - Math.sin(u * Math.PI) * 8, 8 + u * 8, 0.5 * Math.sin(u * Math.PI), '#ffffff');
      }
    } else if (d.kind === 'theatre') {
      glow(ctx, d.x, d.y - 40, 50, '#ffd8a0', 0.25 + 0.08 * Math.sin(time * 1.3) + night * 0.2);
      const lit = Math.floor(time * 6) % 3;
      for (let i = 0; i < MARQUEE.n; i++) {
        const [bx, by] = marqueeAt(i);
        const on = i % 3 === lit;
        glow(ctx, d.x + bx, d.y + by, on ? 7 : 4, '#fff0b0', on ? 0.95 : 0.4);
      }
      const u = pmod(time / 3, 1);
      if (u < 0.2) twinkle(ctx, d.x, d.y - 126, 3.4 * Math.sin((u / 0.2) * Math.PI), 0.95, STAR[0]);
    } else if (d.kind === 'peak') {
      for (let q = 0; q < 6; q++) {
        const u = pmod(time / 3.6 + q / 6, 1);
        const x = d.x - 20 + q * 8 + Math.sin(u * 6 + q) * 6 + u * 30;
        const y = d.y - 80 + u * 70;
        ctx.fillStyle = rgba('#ffffff', 0.9 * (1 - u));
        ctx.beginPath();
        ctx.arc(x, y, 1.4 * (1 - u * 0.6), 0, TAU);
        ctx.fill();
      }
      const g = pmod(time / 4, 1);
      if (g < 0.4) {
        const a = Math.PI + (g / 0.4) * Math.PI;
        twinkle(ctx, d.x + Math.cos(a) * 42, d.y - 60 + Math.sin(a) * 54, 2.6 * Math.sin((g / 0.4) * Math.PI), 0.9);
      }
      puff(ctx, d.x + 30, d.y - 20, 14 + 4 * Math.sin(time * 1.5), 0.35 + 0.1 * Math.sin(time * 1.5), '#eaf6ff');
    } else if (d.kind === 'starfall') {
      for (let i = 0; i < STARRIM; i++) {
        const [sx, sy] = starRimAt(i);
        const b = 0.5 + 0.5 * Math.sin(time * 1.6 + i * 0.9);
        twinkle(ctx, d.x + sx, d.y + sy, 1.6 + b * 1.4, 0.6 + 0.4 * b, STAR[1]);
      }
      for (let q = 0; q < 4; q++) {
        const u = pmod(time / 4.4 + q / 4, 1);
        twinkle(ctx, d.x - 16 + q * 10 + Math.sin(u * 5 + q) * 4, d.y - 40 - u * 90, 2.2 * Math.sin(u * Math.PI), 0.9, '#fff6d8');
      }
    }
  }
  // the sign's cloud wisp tugging free now and then
  for (const s of L.SIGNS) {
    const u = pmod(time / 6 + s.x * 0.001, 1);
    if (u < 0.4 && vis(cam, width, s.x - 10, s.x + 60)) puff(ctx, s.x + u * 60, s.y - 28 - u * 14, 6 + u * 6, 0.6 * Math.sin((u / 0.4) * Math.PI), '#ffffff');
  }
  // pollen motes in the garden's still air, glinting warm (cool and faint at night)
  if (B && vis(cam, width, B.x0, B.x1) && visY(cam, B.top, B.bottom)) {
    for (const m of MOTES) {
      const x = B.x0 + 30 + pmod(m.u * (B.x1 - B.x0 - 90) + time * m.vx, B.x1 - B.x0 - 90);
      const y = B.top + 24 + m.v * (B.bottom - B.top - 40) + Math.sin(time * TAU / m.per + m.off) * m.bob;
      if (!inBottle(L, x, y) || y > soilTop(L, x) - 8 || !vis(cam, width, x - 4, x + 4)) continue;
      const b = 0.6 + 0.4 * Math.sin(time * 1.9 + m.off * 2);
      glow(ctx, x, y, 5 * m.s, night > 0.5 ? '#d8e4ff' : '#fff2b0', 0.35 * b);
      ctx.fillStyle = rgba(night > 0.5 ? '#eef2ff' : '#fffbe0', 0.85 * b);
      ctx.beginPath();
      ctx.arc(x, y, 1.1 * m.s, 0, TAU);
      ctx.fill();
    }
  }
  ctx.restore();
  windborne(ctx, cam, width, height, time, night);
}

// What rides the high wind across the whole sky, drawn where the screen is (each wraps round it): dandelion fluff
// drifting east and bobbing, petals tumbling over and over, glints of light. At night the petals fold away and the fluff glows faintly in the moonlight.
const PETALS = ['#ffd2e0', '#ffe6b8', '#f6c6ff', '#ffffff'];
function windborne(ctx, cam, width, height, time, night) {
  const W = width + 80;
  const Hh = height + 80;
  // (never into the sealed bottle: the wind blows round its glass)
  ctx.save();
  if (L.BOTTLE && !GLASS_PATH) GLASS_PATH = bottlePath(L, 0);
  if (GLASS_PATH) {
    const out = new Path2D();
    out.rect(cam.x - 60, cam.y - 60, width + 120, height + 120);
    out.addPath(GLASS_PATH);
    ctx.translate(-cam.x, -cam.y);
    ctx.clip(out, 'evenodd');
    ctx.translate(cam.x, cam.y);
  }
  for (const f of DRIFT) {
    if (f.kind === 'petal' && night > 0.6) continue;
    const sx = pmod(f.x * W + time * f.vx * f.z - cam.x * (f.z - 1) * 0.5, W) - 40;
    const sy = pmod(f.y * Hh + Math.sin(time * TAU / f.per + f.off) * f.bob - cam.y * (f.z - 1) * 0.3, Hh) - 40;
    const s = f.z;
    if (f.kind === 'fluff') {
      ctx.strokeStyle = rgba('#ffffff', 0.75);
      ctx.lineWidth = 0.6 * s;
      const a = Math.sin(time * 1.3 + f.off) * 0.4;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + Math.sin(a) * 5 * s, sy + Math.cos(a) * 5 * s);
      ctx.stroke();
      ctx.fillStyle = rgba(night > 0.5 ? '#e8f0ff' : '#ffffff', 0.85);
      ctx.beginPath();
      ctx.arc(sx, sy, 2.2 * s, 0, TAU);
      ctx.fill();
      ctx.fillStyle = rgba('#c8d6ee', 0.5);
      ctx.beginPath();
      ctx.arc(sx + 0.5 * s, sy + 0.6 * s, 1.1 * s, 0, TAU);
      ctx.fill();
    } else if (f.kind === 'petal') {
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(time * f.spin + f.off);
      ctx.scale(1, 0.45 + 0.55 * Math.abs(Math.sin(time * 1.7 + f.off)));
      ctx.fillStyle = rgba(f.c, 0.9);
      ctx.beginPath();
      ctx.ellipse(0, 0, 3.2 * s, 1.9 * s, 0, 0, TAU);
      ctx.fill();
      ctx.restore();
    } else {
      const b = 0.5 + 0.5 * Math.sin(time * 2.4 + f.off * 3);
      twinkle(ctx, sx, sy, (1 + b * 1.6) * s, 0.5 + 0.4 * b);
    }
  }
  ctx.restore();
}

// ---------- in front of the walkers ----------
// The glass's sheen over whoever is inside, and the pond's water round whoever wades in it.
export function drawBottleFront(ctx, map, cam, width, height, time) {
  if (!isSky(map)) return;
  use(map);
  const B = L.BOTTLE;
  if (!B) return;
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  const slices = slicesOf(L);
  // (the sheen see-through: drawn at its own opacity, pieces.js SHEEN)
  ctx.globalAlpha = SHEEN;
  if (visY(cam, B.top - 20, B.bottom + 10)) slices.forEach(([a, b], k) => vis(cam, width, a, b) && at(ctx, glassFrontPiece(L, k), 0, 0));
  ctx.globalAlpha = 1;
  const S = L.SOIL;
  if (S && vis(cam, width, S.p0, S.p1) && visY(cam, S.y - 30, S.y + 30)) {
    const top = S.y + POND.surf;
    const bot = S.y + POND.lip + 4;
    const a = S.p0 + 4;
    const b = S.p1 - 4;
    ctx.beginPath();
    ctx.moveTo(a, top + 3);
    ctx.quadraticCurveTo(a + 8, top, a + 22, top);
    for (let x = a + 22; x <= b - 22; x += 12) ctx.lineTo(x, top + Math.sin(x * 0.08 + time * 2.2) * 0.8);
    ctx.lineTo(b - 22, top);
    ctx.quadraticCurveTo(b - 8, top, b, top + 3);
    ctx.quadraticCurveTo(b - 6, bot, b - 26, bot);
    ctx.lineTo(a + 26, bot);
    ctx.quadraticCurveTo(a + 6, bot, a, top + 3);
    ctx.closePath();
    const g = ctx.createLinearGradient(0, top, 0, bot);
    g.addColorStop(0, rgba(WATER[2], 0.7));
    g.addColorStop(1, rgba(WATER[4], 0.85));
    ctx.fillStyle = g;
    ctx.fill();
    ctx.strokeStyle = rgba(WATER[5], 0.6);
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.strokeStyle = rgba('#ffffff', 0.85);
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(a + 22, top + 1);
    ctx.lineTo(b - 22, top + 1);
    ctx.stroke();
  }
  ctx.restore();
}
