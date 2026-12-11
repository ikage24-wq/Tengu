// The moon's repair crew (render/starfall/index.js, with the map's life). Not monsters you can reach or hit: the
// workshop's own life, drawn with their real art and their own moves.
//   the painter  a Bell-Cap Monk up the painter's ladder on the dark side, a long paint brush in his near hand, laying
//                wet paint on in slow strokes up and down the moon (the brush pivots in his hand; it is drawn behind
//                him, so his arm lies over its handle)
//   the polishers two Airbloom Lambs in the cleaner's cradle on the bright side, polishing it with their bloom fleece:
//                rubbing side to side, the cradle riding slowly up and down its ropes
//   the frogs     two Harp Frogs sitting in the puddle of moon paint under the moon, facing each other, enjoying it
import { MOBS } from '../../data/mobs.js';
import { drawMonster } from '../monsters.js';
import { rgba } from '../bossart/kit.js';
import { WOOD, PAINT } from './pieces.js';

// Where the monk's near hand is, from his feet, facing west (measured on his drawing); the brush's handle and head.
export const BRUSH = { hand: [-8, -15], len: 74, head: 20 };
// How high up his ladder he stands (from the board at its foot); the polishers' places in the cradle.
export const PAINTER_UP = 150;
const LAMB_XS = [-30, 26];
const FROG_XS = [-46, 52];

let UID = 990000;
const CREW = new WeakMap();
function mob(id, x, y, dir) {
  const def = MOBS[id];
  if (!def) return null;
  return {
    def, x, y, hp: def.hp, dir, state: 'idle', flash: 0, stagger: 0, phase: 0, age: 9, dying: 0, uid: UID++,
    aggroUntil: -99, attackAt: -9, gloatAt: -9, windup: 0, odo: 0, spawn: { x, y },
  };
}
function crewOf(map, L) {
  let c = CREW.get(map);
  if (c?.key === L.key) return c;
  const ladder = L.LADDERS.find((l) => l[3]);
  c = {
    key: L.key,
    painter: ladder ? { m: mob('monk', ladder[0] + 2, ladder[2] - PAINTER_UP, -1), x: ladder[0] + 2, y: ladder[2] - PAINTER_UP } : null,
    lambs: L.CRADLE ? LAMB_XS.map((dx, i) => ({ m: mob('shepherdess', L.CRADLE.x + dx, 0, i ? -1 : 1), dx })) : [],
    frogs: L.PUDDLE ? FROG_XS.map((dx, i) => ({ m: mob('harpist', L.PUDDLE.x + dx, L.PUDDLE.y, i ? -1 : 1), dx })) : [],
  };
  c.lambs = c.lambs.filter((l) => l.m);
  c.frogs = c.frogs.filter((f) => f.m);
  if (c.painter && !c.painter.m) c.painter = null;
  CREW.set(map, c);
  return c;
}

// The cradle's floor at a time: easing up and down its ropes between its `top` and `bottom` (a slow trip each way, a
// rest at each end).
export function cradleY(C, time) {
  const per = 46;
  const u = (((time / per) % 1) + 1) % 1;
  const k = u < 0.4 ? u / 0.4 : u < 0.5 ? 1 : u < 0.9 ? 1 - (u - 0.5) / 0.4 : 0;
  const e = k * k * (3 - 2 * k);
  return C.top + (C.bottom - C.top) * e;
}

// The brush's swing at a time: a slow stroke down, a lift, a stroke back up, a pause to look (radians off level).
export function brushAngle(time) {
  const per = 4.8;
  const u = (((time / per) % 1) + 1) % 1;
  const k = u < 0.42 ? u / 0.42 : u < 0.5 ? 1 : u < 0.92 ? 1 - (u - 0.5) / 0.42 : 0;
  const e = k * k * (3 - 2 * k);
  return -0.9 + e * 0.75;
}

// The painter's brush: the handle from his hand out to the bristles laid on the moon, wet paint on them.
function drawBrush(ctx, hx, hy, a) {
  const { len, head } = BRUSH;
  ctx.save();
  ctx.translate(hx, hy);
  ctx.rotate(Math.PI - a);
  ctx.lineCap = 'round';
  ctx.strokeStyle = WOOD[5];
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-8, 0);
  ctx.lineTo(len, 0);
  ctx.stroke();
  ctx.strokeStyle = WOOD[2];
  ctx.lineWidth = 3;
  ctx.stroke();
  // the ferrule and the bristles, fat with wet paint, a blunt round end
  ctx.fillStyle = '#c4cae0';
  ctx.strokeStyle = '#7c84a6';
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.roundRect(len - 2, -6, 10, 12, 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = PAINT[3];
  ctx.strokeStyle = PAINT[5];
  ctx.beginPath();
  ctx.roundRect(len + 7, -head / 2, 16, head, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = rgba('#d8d2ff', 0.6);
  ctx.beginPath();
  ctx.ellipse(len + 12, -head / 4, 4, 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
// Where the brush's bristles are (for the wet trail and the drips, index.js).
export function brushTip(hx, hy, a) {
  const d = BRUSH.len + 15;
  return [hx + Math.cos(Math.PI - a) * d, hy + Math.sin(Math.PI - a) * d];
}

// The cradle and the lambs in it are drawn here (index.js gives the cradle's piece and its ropes); the painter.
export function drawCrew(ctx, map, L, time, onScreen, drawCradle) {
  const c = crewOf(map, L);
  if (L.CRADLE && onScreen(L.CRADLE.x - 90, L.CRADLE.x + 90)) {
    const y = cradleY(L.CRADLE, time);
    // the lambs rub their fleece on the moon, side to side, each on its own beat (facing each other, never flipping
    // round); the cradle in front of their feet
    c.lambs.forEach((l, i) => {
      l.m.x = L.CRADLE.x + l.dx + Math.sin(time * (1.6 + i * 0.3) + i * 2) * 6;
      l.m.y = y;
      drawMonster(ctx, l.m, l.m.x, y, time, time);
    });
    drawCradle(y);
  }
  // the frogs in the puddle (sitting still but for their own idle; the puddle's rings are index.js's)
  if (L.PUDDLE && onScreen(L.PUDDLE.x - 120, L.PUDDLE.x + 120)) for (const f of c.frogs) drawMonster(ctx, f.m, f.m.x, f.m.y, time, time);
  const P = c.painter;
  if (P && onScreen(P.x - 120, P.x + 60)) {
    const a = brushAngle(time);
    const [hx, hy] = [P.x + BRUSH.hand[0], P.y + BRUSH.hand[1]];
    drawBrush(ctx, hx, hy, a);
    drawMonster(ctx, P.m, P.x, P.y, time, time);
    return { hand: [hx, hy], a };
  }
  return null;
}
