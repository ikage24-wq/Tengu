// The moon's repair crew (index.js draws them with the map). Not monsters you can reach or hit: people at work, drawn with
// the real monsters' art and their own moves.
//   the painter    a Bell-Cap Monk on a plank at the edge of the dark, laying the night on with a long brush: a stroke down,
//                  a lift, a stroke back up, and a stop to look at it. While the moon's going round he just holds on.
//   the polishers  two Airbloom Lambs on another, rubbing the bright side with their fleece
import { MOBS } from '../../data/mobs.js';
import { drawMonster } from '../monsters.js';
import { phase } from '../phase.js';
import { pc, at, bar, lin, limb, soft, smoothU, clamp, BRASS, DARK } from './paint.js';
import { perchPiece, WOOD } from './office.js';

const HAND = [-8, -15]; // the monk's near hand, from his feet, facing west
const REACH = 62;
const PERCH = { painter: 66, polish: 92 };
let UID = 990000;
const CREW = new WeakMap();
function mob(id, dir) {
  const def = MOBS[id];
  return def && {
    def, x: 0, y: 0, hp: def.hp, dir, state: 'idle', flash: 0, stagger: 0, phase: 0, age: 9, dying: 0, uid: UID++,
    aggroUntil: -99, attackAt: -9, gloatAt: -9, windup: 0, odo: 0, spawn: { x: 0, y: 0 },
  };
}
const crewOf = (map) => {
  let c = CREW.get(map);
  if (!c) CREW.set(map, (c = { monk: mob('monk', -1), lambs: [mob('shepherdess', 1), mob('shepherdess', -1)].filter(Boolean) }));
  return c;
};
const brushPiece = () => pc('longbrush', [-12, -12, REACH + 22, 12], (P) => {
  P.add(limb([[-9, 0], [REACH * 0.5, 0.6], [REACH, 0]], 4, 3.4), lin(0, -2, 0, 2, [[0, WOOD[0]], [1, WOOD[2]]]), true, { lw: 1.4 });
  P.add(bar(REACH - 2, -6, REACH + 6, 6, 1.6), lin(0, -6, 0, 6, [[0, BRASS[0]], [1, BRASS[2]]]), true, { lw: 1.3 });
  P.add(soft([[REACH + 5, -7], [REACH + 14, -8], [REACH + 19, -3], [REACH + 19, 4], [REACH + 14, 8], [REACH + 5, 7]]), lin(0, -8, 0, 8, [[0, DARK[0]], [1, DARK[2]]]), true, { lw: 1.3 });
});
// how high the brush is held (radians over level), `p` through a stroke
function strokeAt(p) {
  const u = ((p % 1) + 1) % 1;
  const k = u < 0.36 ? u / 0.36 : u < 0.48 ? 1 : u < 0.8 ? 1 - (u - 0.48) / 0.32 : 0;
  return 0.75 - 1.05 * smoothU(clamp(k, 0, 1));
}
// Gives back where the brush's bristles are.
export function drawCrew(S, T) {
  const { ctx, map, L, time, ahead } = S;
  const c = crewOf(map);
  const hang = (x, y, w, top) => {
    ctx.strokeStyle = 'rgba(214,190,206,0.9)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (const s of [3, w - 3]) {
      ctx.moveTo(x - w / 2 + s, y);
      ctx.lineTo(x - w / 2 + s, top(x - w / 2 + s));
    }
    ctx.stroke();
    at(ctx, perchPiece(w), x - w / 2, y);
  };
  const rim = (x) => L.MOON.y - Math.sqrt(Math.max(0, (L.MOON.r + 22) ** 2 - (x - L.MOON.x) ** 2));
  const held = T.on ? 0 : 1;
  const Q = L.POLISH;
  if (Q && (ahead || S.see(Q.x - 90, Q.x + 90, Q.y - 70, Q.y + 20))) {
    hang(Q.x, Q.y, PERCH.polish, rim);
    if (!ahead) c.lambs.forEach((m, i) => {
      // (a rub, a rub, a rest)
      const p = phase(map, `rub${i}`, time, held * (1.1 + i * 0.16)) + i * 0.4;
      const u = ((p % 5) + 5) % 5;
      m.x = Q.x + (i ? 22 : -22) + (u < 3 ? Math.sin(u * Math.PI * 2) * 5 * Math.sin((u / 3) * Math.PI) : 0);
      m.y = Q.y;
      drawMonster(ctx, m, m.x, m.y, time, time);
    });
  }
  const W = L.PAINTER;
  if (!W || !(ahead || S.see(W.x - 120, W.x + 60, W.y - 110, W.y + 30))) return null;
  hang(W.x, W.y, PERCH.painter, rim);
  const a = strokeAt(phase(map, 'paint', time, held / 5.2));
  const [hx, hy] = [W.x + HAND[0], W.y + HAND[1]];
  ctx.save();
  ctx.translate(hx, hy);
  ctx.scale(-1, 1);
  at(ctx, brushPiece(), 0, 0, -a);
  ctx.restore();
  if (c.monk && !ahead) {
    c.monk.x = W.x;
    c.monk.y = W.y;
    drawMonster(ctx, c.monk, W.x, W.y, time, time);
  }
  return [hx - Math.cos(a) * (REACH + 14), hy - Math.sin(a) * (REACH + 14)];
}
