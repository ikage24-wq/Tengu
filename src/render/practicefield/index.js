// The Practice Field (redesigned and repainted 2026-12-16, after Dawnlight Beach and in its manner, the player: "we need
// to do this to the first maps"; "you can freely change the layout to make it better"). Kuro hung the dojo's honey jar
// high in the great blossom tree, out of the Honeypaws' reach, and the cubs have used everything else in the dojo to get
// at it: their honey is on the trunk, the barrel, the ground, all the way home. Gold here always means honey.
// No wind on the isle: petals fall straight down, and what moves is light, honey, smoke, and whatever you brush past.
//   layout.js where everything stands      paint.js  its colours, bamboo, honey, blossom, words of bamboo sticks
//   land.js   the ground, the cubs' den    tree.js   the great tree, Kuro's roost
//   things.js the dojo, the gates, the jar  back.js  the far view
//   drawFieldBack   (scenery.js) the far view         drawFieldStreet (town.js, every frame) notes who walks here
//   drawFieldGround (scenery.js BEHIND_GROUND) the land and what stands on it
//   drawFieldLife   (scenery.js drawCritters) what falls and stirs in front of it
import { TAU, rgba, clamp, drawPiece, drawPieceRows } from '../bossart/kit.js';
import { stirrer } from '../paintedprops.js';
import { phase } from '../phase.js';
import { layoutOf, groundY } from './layout.js';
import { hash, at, glow, tuftPiece, STRAW, HONEY } from './paint.js';
import { STRIP, groundPiece, denPiece } from './land.js';
import { trunkPiece, boughPiece, roostPiece, topPiece, heapPiece, strandPiece, CROWN } from './tree.js';
import {
  gatePath, gatePiece, tasselPiece, beachPeek, dockPeek, dojoPiece, lanternPiece, arrowPiece, targetPiece, matPiece, dummyPiece, swingPiece,
  TOWER, pilePiece, jarPiece, flagPiece, hitPiece, cratePiece, emptyPiece, dropPiece, petalColours, strawColours,
} from './things.js';
import { leanOff } from '../turning.js';
import { drawBack } from './back.js';

const isField = (map) => map?.look?.painted === 'practicefield';
const S = stirrer({ band: 60, fade: 1.6 });
// a thing standing in its floor: cut just under the floor's line, so no bottom edge shows
const plant = (ctx, pc, x, y, r = 0, cut = 1) => {
  ctx.save();
  ctx.translate(x, y);
  if (r) ctx.rotate(r);
  drawPieceRows(ctx, pc, 'line', 0, -1e5, cut);
  drawPieceRows(ctx, pc, 'fill', 0, -1e5, cut);
  ctx.restore();
};
function shade(ctx, x, y, rx, a = 0.2, tone = '40,70,50') {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, 0.2);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
  g.addColorStop(0, `rgba(${tone},${a})`);
  g.addColorStop(0.6, `rgba(${tone},${a * 0.55})`);
  g.addColorStop(1, `rgba(${tone},0)`);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, rx, 0, TAU);
  ctx.fill();
  ctx.restore();
}
const flicker = (time, ph = 0) => 0.5 + 0.28 * Math.sin(time * 5.3 + ph) + 0.22 * Math.sin(time * 9.1 + ph * 2);
const land = (pc) => {
  pc.plant = false; // (it is the ground: nothing to plant it in)
  return pc;
};

export function drawFieldStreet(ctx, map, cam, width, time, hero = {}) {
  if (!isField(map)) return false;
  map.pfYou = hero.x != null ? { x: hero.x, y: hero.y, rope: hero.rope } : null;
  return false;
}
export function drawFieldBack(ctx, t, cam, width, height, time, layerY, air, map) {
  if (!isField(map)) return;
  drawBack(ctx, cam, width, height, time, layerY, map, layoutOf(map), map.pfYou);
}

// ---------- The gates ----------
function drawGate(ctx, map, g, i, time) {
  const e = S.at(`gate${i}`, g.x, g.y, 90);
  shade(ctx, g.x, g.y + 1, 56, 0.22);
  ctx.save();
  ctx.translate(g.x, g.y);
  ctx.save();
  ctx.clip(gatePath());
  at(ctx, i ? dockPeek() : beachPeek(), clamp(((map.pfYou?.x ?? g.x) - g.x) * -0.02, -3, 3), 0);
  // the glitter on the sea out there
  for (let k = 0; k < 7; k++) {
    const a = Math.max(0, Math.sin(time * (1.3 + hash(k)) + k * 2.2));
    ctx.fillStyle = `rgba(255,255,255,${0.9 * a})`;
    ctx.beginPath();
    ctx.ellipse(-24 + k * 8, (i ? -28 : -32) + hash(k * 5) * 12, 3.2, 0.8, 0, 0, TAU);
    ctx.fill();
  }
  if (i) glow(ctx, 16, -69, 8 + 4 * Math.max(0, Math.sin(time * 0.9)), '#fff2a0', 0.8);
  glow(ctx, 0, -40, 56, '#fffbe0', 0.2 + 0.3 * e + 0.05 * Math.sin(time * 1.6));
  ctx.restore();
  plant(ctx, gatePiece(i ? 'DOCK' : 'BEACH'), 0, 0);
  for (const s of [-1, 1]) at(ctx, tasselPiece(), s * 13, -79 + (s < 0 ? 0 : 1), 0.02 * Math.sin(time * 1.1 + s) + 0.18 * e * Math.sin(time * 5 + s));
  ctx.restore();
}

// ---------- The dojo ----------
// the arrows that missed: [from the target, over the ground, which way it points, its feathers]
const MISSES = [[-58, 0, 1.1, 0], [-44, 0, 0.72, 1], [47, 0, 1.3, 2], [66, 0, 0.9, 0], [34, 0, 1.75, 1]];
function drawYard(ctx, map, L, time, near) {
  const y = L.GY;
  const night = map.night ?? 0;
  if (near(L.DOJO, 90)) {
    const x = L.DOJO;
    const e = S.at('dojo', x, y, 60);
    shade(ctx, x - 38, y + 1, 18, 0.2, '120,80,60');
    shade(ctx, x + 38, y + 1, 18, 0.2, '120,80,60');
    plant(ctx, dojoPiece(), x, y);
    for (const s of [-1, 1]) {
      const r = 0.03 * Math.sin(time * 1.2 + s) + 0.16 * e * Math.sin(time * 4.6 + s);
      at(ctx, lanternPiece(), x + s * 50, y - 91, r);
      glow(ctx, x + s * 50, y - 79, 24, '#ffc880', 0.26 + 0.55 * night + 0.06 * flicker(time, s));
    }
    at(ctx, arrowPiece(0), x + 37, y - 93, 0.5 + 0.05 * e * Math.sin(time * 26));
  }
  if (near(L.TARGET, 110)) {
    const x = L.TARGET;
    const e = S.at('target', x, y, 44);
    for (const [dx, up, a, v] of MISSES) at(ctx, arrowPiece(v), x + dx, y - up + 1, a + (0.02 + 0.06 * S.at(`ar${dx}`, x + dx, y, 24)) * Math.sin(time * 18 + dx));
    shade(ctx, x, y + 1, 36, 0.2, '120,80,60');
    plant(ctx, targetPiece(), x, y, 0.03 * e * Math.sin(time * 11));
    // (one that came close: in its very rim)
    at(ctx, arrowPiece(1), x - 26, y - 62, 0.34 + 0.04 * e * Math.sin(time * 22));
  }
  if (near(L.MAT, 60)) {
    const x = L.MAT;
    const e = S.at('mat', x, y, 30);
    shade(ctx, x, y + 1, 40, 0.2, '120,80,60');
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1 + 0.05 * e, 1 - 0.14 * e * (0.6 + 0.4 * Math.sin(time * 9)));
    plant(ctx, matPiece(), 0, 0);
    ctx.restore();
    if (e > 0.06) for (let k = 0; k < 8; k++) {
      const u = (time * 0.9 + k / 8) % 1;
      ctx.save();
      ctx.translate(x + (hash(k * 3) - 0.5) * 60 * (0.5 + u), y - 14 - 34 * Math.sin(u * 2.6));
      ctx.rotate(time * 4 + k * 2);
      ctx.fillStyle = strawColours[k % 3];
      ctx.globalAlpha = e * (1 - u);
      ctx.fillRect(-4, -0.8, 8, 1.6);
      ctx.restore();
    }
  }
  if (near(L.DUMMY, 60)) {
    const x = L.DUMMY;
    const e = S.at('dummy', x, y, 36);
    shade(ctx, x, y + 1, 24, 0.2, '120,80,60');
    plant(ctx, dummyPiece(), x, y, 0.012 * Math.sin(time * 1.1) + 0.12 * e * Math.sin(time * 8.4));
  }
}
// Kuro's line: the rope sags from the roost to its stake over the mat, a ring waiting at the top
function drawLine(ctx, map, L, time) {
  const z = L.LINE;
  const on = map.pfYou && map.pfYou.x > z.x2 - 4 && map.pfYou.x < z.x1 - 14 && Math.abs(map.pfYou.y - (z.y1 + ((z.y2 - z.y1) * (map.pfYou.x - z.x1)) / (z.x2 - z.x1) + z.hang)) < 8;
  const mx = on ? map.pfYou.x : (z.x1 + z.x2) / 2;
  const u = (mx - z.x1) / (z.x2 - z.x1);
  const my = z.y1 + (z.y2 - z.y1) * u + (on ? 1 : 3 + 0.8 * Math.sin(time * 1.3));
  ctx.strokeStyle = STRAW[4];
  ctx.lineWidth = 1.6;
  // (the stake at its foot)
  ctx.strokeStyle = '#84a054';
  ctx.lineWidth = 7.6;
  ctx.beginPath();
  ctx.moveTo(z.x2 - 10, L.GY + 1);
  ctx.lineTo(z.x2 - 7, z.y2 - 5);
  ctx.stroke();
  ctx.strokeStyle = '#a4c45c';
  ctx.lineWidth = 4.8;
  ctx.stroke();
  for (const [c, w] of [[STRAW[4], 3.6], [STRAW[1], 2]]) {
    ctx.strokeStyle = c;
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.moveTo(z.x1 + 12, z.y1 - 1);
    if (on) {
      ctx.lineTo(mx, my);
      ctx.lineTo(z.x2 - 8, z.y2);
    } else ctx.quadraticCurveTo(mx, my + 8, z.x2 - 8, z.y2);
    ctx.stroke();
  }
  // the ring you hold
  const rx = on ? mx : z.x1 - 4;
  const ry = on ? my : z.y1 + 3;
  ctx.strokeStyle = '#b04450';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(rx, ry + 7, 5, 6.4, on ? 0.2 : 0.06 * Math.sin(time * 1.4), 0, TAU);
  ctx.stroke();
  ctx.strokeStyle = '#e8504c';
  ctx.lineWidth = 2.2;
  ctx.stroke();
}

// ---------- The tree ----------
const STRANDS = [[-262, 206, 7], [-232, 214, 9], [-200, 250, 6], [-168, 262, 5], [182, 256, 5], [216, 214, 4], [258, 204, 6], [342, 178, 7]];
const INSIDE = [[0, 356, 1, 1.15], [-96, 316, 2, 1.25], [118, 336, 2, 1.2]];
function drawTree(ctx, map, L, time) {
  const x = L.TREE;
  const y = groundY(L, x);
  const b = (k) => Math.sin(time * 0.55 + k * 1.7);
  shade(ctx, x, y + 2, 150, 0.22);
  // the crown: all its outlines, then all its blossom, so it is one heap with one edge; the inside first, the trunk in it
  const heaps = (dim) => {
    for (const mode of ['line', 'fill']) CROWN.forEach(([dx, up, v, s, d], i) => {
      if (Boolean(d) !== dim) return;
      ctx.save();
      ctx.translate(x + dx, y - up + 1.2 * b(i));
      ctx.scale(s * (1 + 0.008 * b(i + 2)), s * (1 + 0.012 * b(i)));
      drawPiece(ctx, land(heapPiece(v, d)), mode);
      ctx.restore();
    });
  };
  heaps(true);
  // the boughs grow out from behind the trunk
  for (const [i, p] of L.BOUGHS.entries()) at(ctx, boughPiece(p.w, p.x < x ? 1 : -1, i + 2), p.x, p.y);
  plant(ctx, trunkPiece(330), x, y);
  // (the trunk and its limbs run up into blossom, never to a cut end)
  for (const mode of ['line', 'fill']) INSIDE.forEach(([dx, up, v, s], i) => {
    ctx.save();
    ctx.translate(x + dx, y - up + 1.2 * b(i + 5));
    ctx.scale(s, s);
    drawPiece(ctx, land(heapPiece(v, 1)), mode);
    ctx.restore();
  });
  drawSwing(ctx, L, time);
  drawJar(ctx, map, L, time);
  // strands hanging behind the boughs, parting round whoever goes through
  STRANDS.forEach(([dx, up, n], i) => {
    const e = S.at(`st${i}`, x + dx, y - up + n * 10, 34);
    const d = map.pfYou ? leanOff(x + dx, map.pfYou.x, 12) : 1;
    at(ctx, strandPiece(n), x + dx, y - up - 8, 0.014 * Math.sin(time * 0.8 + i * 1.9) - 0.22 * e * d + 0.04 * e * Math.sin(time * 7 + i));
  });
  heaps(false);
}
function drawRoost(ctx, map, L, time) {
  const night = map.night ?? 0;
  const p = L.ROOST;
  const t = L.TOP;
  plant(ctx, topPiece(t.w), t.x, t.y, 0, 99);
  plant(ctx, hitPiece(), t.x + t.w - 30, t.y);
  const e = S.at('hit', t.x + t.w - 30, t.y, 40);
  at(ctx, arrowPiece(0), t.x + t.w - 30, t.y - 27, 0.08 + 0.06 * e * Math.sin(time * 24));
  at(ctx, roostPiece(p.w), p.x, p.y);
  const r = 0.04 * Math.sin(time * 1.1) + 0.12 * S.at('roost', p.x + 178, p.y, 40) * Math.sin(time * 4.4);
  at(ctx, lanternPiece(), p.x + 178, p.y - 40, r);
  glow(ctx, p.x + 178, p.y - 28, 26, '#ffd890', 0.3 + 0.55 * night + 0.06 * flicker(time, 3));
}
function drawSwing(ctx, L, time) {
  const x = L.SWING;
  const y = groundY(L, x);
  const e = S.at('swing', x, y, 46);
  const l = 236;
  shade(ctx, x, y + 1, 26, 0.18);
  at(ctx, swingPiece(l), x, y - 28 - l, 0.02 * Math.sin(time * 1.2) + 0.17 * e * Math.sin(time * 3));
}
function drawJar(ctx, map, L, time) {
  const night = map.night ?? 0;
  // the jar, on its long rope
  const j = L.JAR;
  const top = j.y - 70;
  const r = 0.03 * Math.sin(time * 0.8) + 0.06 * S.at('jar', j.x, groundY(L, j.x), 60) * Math.sin(time * 2.6);
  ctx.save();
  ctx.translate(j.x, top);
  ctx.rotate(r);
  for (const [c, w] of [[STRAW[4], 4], [STRAW[1], 2.3]]) {
    ctx.strokeStyle = c;
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.moveTo(0, -60);
    ctx.lineTo(0, 37);
    ctx.stroke();
  }
  at(ctx, jarPiece(), 0, 38);
  ctx.restore();
  glow(ctx, j.x, j.y + 6, 54, '#ffcc50', 0.22 + 0.3 * night + 0.05 * Math.sin(time * 1.2));
  const gl = Math.max(0, Math.sin(time * 0.9)) ** 18;
  glow(ctx, j.x - 14, j.y + 2, 11, '#ffffff', gl);
}
// the cubs' tower under the jar: the honey falls from one into the other
function drawTower(ctx, map, L, time) {
  const x = L.TOWER;
  const y = groundY(L, x);
  const e = S.at('tower', x, y, 44);
  const lean = 0.012 * Math.sin(time * 0.9) + 0.035 * e * Math.sin(time * 7);
  shade(ctx, x, y + 1, 34, 0.22);
  let up = 0;
  TOWER.forEach(([kind, h], i) => {
    const dx = [0, 3, -2, 1][i] + up * lean;
    if (!i) plant(ctx, pilePiece(kind), x, y);
    else at(ctx, pilePiece(kind), x + dx, y - up, [0, 0.02, -0.05, 0.03][i] + lean * 1.4);
    up += h;
  });
  const j = L.JAR;
  // a drop: it swells on the lip, stretches, lets go, lands in the pot
  const T = 2.6;
  const u = (time % T) / T;
  const y0 = j.y + 27;
  const y1 = y - up + 1;
  ctx.fillStyle = HONEY[2];
  ctx.strokeStyle = HONEY[4];
  ctx.lineWidth = 1.1;
  const fall = u < 0.6 ? 0 : clamp((u - 0.6) / 0.22, 0, 1);
  if (fall < 1) {
    const g = Math.min(1, u / 0.6);
    const dy = u < 0.6 ? g * 5 : 5 + fall * fall * (y1 - y0 - 5);
    ctx.beginPath();
    ctx.ellipse(j.x + 4.4, y0 + dy, 1.4 + 1.4 * g, 1.6 + 2.6 * g + fall * 1.6, 0, 0, TAU);
    ctx.fill();
    ctx.stroke();
  } else {
    const q = (u - 0.82) / 0.18;
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.arc(j.x + 2 + s * (3 + q * 9), y1 - 10 * Math.sin(q * 3.1), 1.5 * (1 - q * 0.5), 0, TAU);
      ctx.fill();
    }
  }
}
function drawDen(ctx, map, L, time) {
  const p = L.DEN;
  const night = map.night ?? 0;
  const h = L.GY - p.y;
  const cx = p.x + p.w / 2;
  const e = S.at('den', cx, L.GY, 80);
  shade(ctx, cx, L.GY + 2, 112, 0.24);
  plant(ctx, flagPiece(), p.x + 20, p.y + 1, 0.03 * Math.sin(time * 0.9) + 0.1 * e * Math.sin(time * 5));
  plant(ctx, denPiece(p.w, h), p.x, p.y, 0, h + 1);
  glow(ctx, cx, L.GY - 16, 34, '#ffb840', 0.26 + 0.45 * night + 0.06 * Math.sin(time * 1.4));
}
// the crate the next jar came in, and what's left of the jar: it rolls off a little as you go by, and back
function drawCrate(ctx, map, L, time) {
  const x = L.CRATE;
  const y = L.GY;
  const e = S.at('crate', x, y, 46);
  shade(ctx, x - 4, y + 1, 42, 0.22);
  plant(ctx, cratePiece(), x - 6, y, 0.025 * e * Math.sin(time * 9));
  const roll = 0.1 * Math.sin(time * 0.7) + 0.5 * e * Math.sin(time * 2.4);
  // (the last of it, run out of the jar's mouth)
  at(ctx, dropPiece(3), x + 60, y + 0.6, 0, 1.2);
  shade(ctx, x + 37, y + 1, 19, 0.3);
  plant(ctx, emptyPiece(), x + 37 + roll * 5, y - 12.2, 0.1 + roll * 0.12, 99); // (round: it rests on its side)
  if (e > 0.06) for (let k = 0; k < 5; k++) {
    const u = (time * 0.8 + k / 5) % 1;
    ctx.save();
    ctx.translate(x - 6 + (hash(k * 3) - 0.5) * 44 * (0.6 + u), y - 38 - 26 * Math.sin(u * 2.8));
    ctx.rotate(time * 4 + k * 2);
    ctx.fillStyle = strawColours[k % 3];
    ctx.globalAlpha = e * (1 - u);
    ctx.fillRect(-3.6, -0.8, 7.2, 1.6);
    ctx.restore();
  }
}

// ---------- The land, and what stands on it ----------
const TUFTS = [[138, 3], [228, 0], [852, 1], [946, 3], [1146, 0], [1238, 4], [1424, 2], [1540, 5], [1676, 1], [1888, 5], [1962, 2], [2040, 3], [2128, 0], [2206, 4], [2398, 5], [2446, 1]];
const TRAIL = [[846, 1], [900, 0], [1006, 2], [1104, 1], [1310, 2], [1384, 3], [1412, 0], [1462, 1], [1520, 0], [1574, 2], [1640, 1], [1700, 0], [1900, 1], [1976, 0], [2034, 2], [2112, 1], [2176, 0]];
const ahead = (L) => [
  ...Array.from({ length: Math.ceil((L.W + 30) / STRIP) }, (_, i) => () => land(groundPiece(L, i * STRIP))),
  () => trunkPiece(330), ...[0, 1, 2].flatMap((v) => [() => heapPiece(v, 0), () => heapPiece(v, 1)]), () => roostPiece(L.ROOST.w), () => denPiece(L.DEN.w, L.GY - L.DEN.y),
  ...L.BOUGHS.map((p, i) => () => boughPiece(p.w, p.x < L.TREE ? 1 : -1, i + 2)), () => jarPiece(), () => dojoPiece(), () => targetPiece(), () => dummyPiece(), () => gatePiece('DOCK'), () => dockPeek(), () => cratePiece(),
];
// The big pictures, painted one a frame as soon as the map opens, out of sight, so none holds the game up later.
function paintAhead(ctx, map, L) {
  if (map.pfAhead === true) return;
  map.pfAhead ??= ahead(L);
  const next = map.pfAhead.shift();
  if (!next) {
    map.pfAhead = true;
    return;
  }
  const pc = next();
  ctx.save();
  ctx.translate(-1e5, -1e5);
  drawPiece(ctx, pc, 'line');
  drawPiece(ctx, pc, 'fill');
  ctx.restore();
}
export function drawFieldGround(ctx, map, cam, width, time) {
  if (!isField(map)) return;
  const L = layoutOf(map);
  const near = (x, r) => x + r > cam.x - 10 && x - r < cam.x + width + 10;
  S.tick(time, map.pfYou ? [map.pfYou] : []);
  paintAhead(ctx, map, L);
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  ctx.lineCap = ctx.lineJoin = 'round';
  const tree = near(L.TREE, 420);
  if (tree) drawTree(ctx, map, L, time);
  for (let x0 = 0; x0 < L.W + 30; x0 += STRIP) if (near(x0 + STRIP / 2, STRIP / 2)) at(ctx, land(groundPiece(L, x0)), 0, 0);
  L.GATES.forEach((g, i) => near(g.x, 80) && drawGate(ctx, map, g, i, time));
  if (tree) drawRoost(ctx, map, L, time);
  if (near((L.LINE.x1 + L.LINE.x2) / 2, 230)) drawLine(ctx, map, L, time);
  if (near(570, 340)) drawYard(ctx, map, L, time, near);
  // the rope up to the second bough
  const r = L.ROPE;
  if (near(r.x, 30)) {
    const on = map.pfYou?.rope && Math.abs(map.pfYou.x - r.x) < 10;
    const sway = 3 * Math.sin(phase(map, 'pf:rope', time, on ? 4 : 0.8)) * (on ? 1 : 0.5);
    for (const [c, w] of [[STRAW[4], 5.4], [STRAW[1], 3.4]]) {
      ctx.strokeStyle = c;
      ctx.lineWidth = w;
      ctx.beginPath();
      ctx.moveTo(r.x, r.top + 1);
      ctx.quadraticCurveTo(r.x + sway, (r.top + r.bottom) / 2, r.x, r.bottom);
      ctx.stroke();
    }
    for (const dy of [-1, 3, 7]) for (const [c, w] of [[STRAW[4], 5], [STRAW[1], 3]]) {
      ctx.strokeStyle = c;
      ctx.lineWidth = w;
      ctx.beginPath();
      ctx.moveTo(r.x - 6, r.top + dy + 1);
      ctx.lineTo(r.x + 6, r.top + dy - 1);
      ctx.stroke();
    }
    for (let y = r.top + 26; y < r.bottom - 6; y += 22) {
      const q = sway * 2 * ((y - r.top) / (r.bottom - r.top)) * (1 - (y - r.top) / (r.bottom - r.top));
      ctx.fillStyle = STRAW[2];
      ctx.strokeStyle = STRAW[4];
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.ellipse(r.x + q, y, 4.4, 3.4, 0, 0, TAU);
      ctx.fill();
      ctx.stroke();
    }
  }
  if (near(L.TOWER, 80)) drawTower(ctx, map, L, time);
  if (near(L.DEN.x + 80, 130)) drawDen(ctx, map, L, time);
  if (near(L.CRATE, 80)) drawCrate(ctx, map, L, time);
  // the cubs' trail: honey dropped all the way home, a glint running along it to say which way
  for (const [i, [x, v]] of TRAIL.entries()) if (near(x, 20)) {
    const y = groundY(L, x);
    at(ctx, dropPiece(v), x, y + 0.6, Math.atan2(groundY(L, x + 4) - groundY(L, x - 4), 8));
    const k = Math.max(0, Math.sin(time * 1.6 - i * 0.55)) ** 10;
    glow(ctx, x - 2, y - 2, 9, '#fff6c0', k);
  }
  ctx.restore();
}

// ---------- What falls and stirs ----------
export function drawFieldLife(ctx, map, cam, width, height, time) {
  if (!isField(map)) return;
  const L = layoutOf(map);
  const near = (x, r) => x + r > cam.x - 10 && x - r < cam.x + width + 10;
  const you = map.pfYou;
  const night = map.night ?? 0;
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  ctx.lineCap = ctx.lineJoin = 'round';
  // petals: straight down, rocking like little boats, thick under the tree and a few gone astray
  for (let k = 0; k < 46; k++) {
    const x0 = L.TREE + (hash(k * 3.1) + hash(k * 7.3) - 1) * (k % 5 ? 350 : 800);
    if (!near(x0, 30)) continue;
    const gy = groundY(L, x0);
    const top = gy - 250;
    const u = (time * (0.045 + 0.02 * hash(k * 5)) + hash(k * 11)) % 1;
    const rock = Math.sin(time * 1.7 + k * 2.1);
    const y = top + (gy - top) * Math.min(1, u * 1.12);
    const a = u > 0.9 ? (1 - u) * 10 : Math.min(1, u * 8);
    ctx.save();
    ctx.translate(x0 + rock * 7 * (u < 0.89 ? 1 : 0), y);
    ctx.rotate(rock * 0.7);
    ctx.globalAlpha = a;
    ctx.fillStyle = petalColours[k % 3];
    ctx.beginPath();
    ctx.ellipse(0, 0, 3.3, 1.9 * (0.6 + 0.4 * Math.abs(rock)), 0, 0, TAU);
    ctx.fill();
    ctx.restore();
  }
  // morning light down through the crown
  if (near(L.TREE, 300)) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const [dx, w, ph] of [[-150, 34, 0], [-64, 22, 1.4], [84, 30, 2.6], [176, 20, 4]]) {
      const x = L.TREE + dx;
      const y = groundY(L, x);
      const a = (0.1 + 0.05 * Math.sin(time * 0.5 + ph)) * (1 - 0.9 * night);
      const g = ctx.createLinearGradient(0, y - 230, 0, y);
      g.addColorStop(0, rgba('#fff0b8', a / 5));
      g.addColorStop(1, rgba('#fff0b8', 0));
      ctx.fillStyle = g;
      // (five, one inside another, so a beam has no edge)
      for (let q = 1; q <= 5; q++) {
        const k = (w * q) / 5;
        ctx.beginPath();
        ctx.moveTo(x - k * 0.4, y - 230);
        ctx.lineTo(x + k * 0.4, y - 230);
        ctx.lineTo(x + k * 0.95 + 44, y);
        ctx.lineTo(x - k * 0.95 + 44, y);
        ctx.fill();
      }
    }
    ctx.restore();
  }
  // gold dust over the meadow by day, fireflies by night
  for (let k = 0; k < 26; k++) {
    const x = 1440 + hash(k * 3) * 960 + 12 * Math.sin(time * 0.4 + k);
    if (!near(x, 12)) continue;
    const y = L.GY - 14 - hash(k * 7) * 120 + 8 * Math.sin(time * 0.6 + k * 2);
    glow(ctx, x, y, 2 + 2.4 * night, '#fff0a0', (0.4 + 0.5 * night) * (0.5 + 0.5 * Math.sin(time * 1.6 + k * 2.7)));
  }
  // two butterflies, never far from the flowers
  for (const [i, hx] of [980, 1500].entries()) {
    const x = hx + 46 * Math.sin(time * 0.31 + i * 2) + 16 * Math.sin(time * 0.9 + i);
    if (night > 0.6 || !near(x, 20)) continue;
    const y = groundY(L, x) - 38 - 16 * Math.sin(time * 0.53 + i) - 4 * Math.sin(time * 2.3);
    const f = 0.3 + 0.7 * Math.abs(Math.sin(time * 9 + i));
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(0.3 * Math.cos(time * 0.31 + i * 2));
    ctx.strokeStyle = '#b48ca0';
    ctx.lineWidth = 1;
    for (const s of [-1, 1]) {
      ctx.fillStyle = i ? '#ffffff' : '#ffe07c';
      ctx.beginPath();
      ctx.ellipse(s * 3.6 * f, -2, 3.8 * f, 4.2, s * 0.5, 0, TAU);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(s * 2.8 * f, 2.6, 2.7 * f, 2.8, -s * 0.4, 0, TAU);
      ctx.fill();
      ctx.stroke();
    }
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.moveTo(0, -3);
    ctx.lineTo(0, 3.6);
    ctx.stroke();
    ctx.restore();
  }
  // grass: it leans off whoever goes through it
  TUFTS.forEach(([x, v], i) => {
    if (!near(x, 30)) return;
    const y = groundY(L, x);
    const e = S.at(`t${x}`, x, y, 26);
    const d = you ? leanOff(x, you.x) : 1;
    plant(ctx, tuftPiece(v), x, y, 0.02 * Math.sin(time * 0.9 + i * 1.7) + 0.26 * e * d + 0.04 * e * Math.sin(time * 12));
  });
  ctx.restore();
}
