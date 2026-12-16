// The tug of war with a big fish, over her head: a little painted board with two lanes. On top a run of water with the
// very fish on the line in it, swimming to the landing net as the line is won back; under it how tight the line is, from
// the reel at one end to the rosy stretch at the other where it would snap.
import { piece, drawPiece, cr, poly, ell, lin, rad, rgba, ribbon, OWN } from '../bossart/kit.js';
import { drawSwimmer } from './fish.js';

export const METER = { w: 70, h: 31 };
const boardArt = () => piece('fishing:meter', [-48, -5, 56, 34], (P) => {
  // the board, a pale plank with soft ends
  const b = P.add(poly(cr([[-41, -1.4], [-20, -2.6], [4, -2], [28, -2.6], [42, -1.2], [45.4, 5], [45.8, 17], [43, 25.4], [24, 27], [0, 26.2], [-24, 27], [-42, 25.6], [-45.4, 18], [-45.6, 6]], true, 6)), lin(0, -2, 0, 27, [[0, '#fffdf6'], [0.55, '#fff2e0'], [1, '#f4d8c4']]), true, { lw: 1.6 });
  P.detail(poly(ribbon([[-39, 1], [-10, 0.2], [18, 0.8]], (u) => 1.6 * Math.sin(Math.PI * u) + 0.1, { n: 6 })), rgba('#ffffff', 0.95), { clip: b });
  // the two lanes, sunk in it
  P.add(lane(1.8, 9.6), lin(0, 2, 0, 12, [[0, '#6cc0d8'], [1, '#9ce0e8']]), true, { lw: 1 });
  P.add(lane(16, 6.4), '#e4d6ec', true, { lw: 0.9 });
  // where the line would snap
  P.detail(rightEnd(16, 6.4), '#ffc0cc');
}, { out: OWN, lw: 1.4 });
function lane(y, h) {
  const p = new Path2D();
  p.roundRect(-METER.w / 2, y, METER.w, h, h / 2);
  return p;
}
function rightEnd(y, h) {
  const x = METER.w * 0.3;
  const p = new Path2D();
  p.roundRect(x, y, METER.w / 2 - x, h, [0, h / 2, h / 2, 0]);
  return p;
}
const netArt = () => piece('fishing:net', [-9, -11, 16, 10], (P) => {
  P.add(poly(ribbon(cr([[4, 0], [8, 2.4], [12.6, 5.6]], false, 4), () => 2.2, { n: 1 })), '#e8b884', true, { lw: 0.9 });
  const b = P.add(ell(0, 0, 5.4, 7.4), rgba('#ffffff', 0.55), true, { lw: 1, lc: '#b07858' });
  for (const x of [-2.4, 1]) P.stroke(cr([[x - 1, -8], [x + 1.4, 0], [x - 1, 8]], false, 5), rgba('#b890a0', 0.55), 0.6, { clip: b });
  for (const y of [-3, 1.4]) P.stroke(cr([[-6, y], [0, y + 1.6], [6, y]], false, 5), rgba('#b890a0', 0.55), 0.6, { clip: b });
  P.stroke(cr([[0, -7.4], [4, -5.2], [5.4, 0], [4, 5.2], [0, 7.4], [-4, 5.2], [-5.4, 0], [-4, -5.2], [0, -7.4]], false, 5), '#eec090', 1.5);
}, { out: OWN, lw: 1 });
const spoolArt = () => piece('fishing:spool', [-7, -7, 7, 7], (P) => {
  P.add(ell(0, 0, 4.8, 4.8), rad(-1.4, -1.6, 6.4, [[0, '#fff4c8'], [0.6, '#ffd886'], [1, '#eca868']]), true, { lw: 1 });
  P.detail(ell(0, 0, 2.3, 2.3), '#fffaf0');
  P.stroke([[0, 0], [2.6, -2.6]], '#f08cac', 1.2);
}, { out: OWN, lw: 1 });
const at = (ctx, pc, x, y, a = 0) => {
  ctx.save();
  ctx.translate(x, y);
  if (a) ctx.rotate(a);
  drawPiece(ctx, pc, 'line');
  drawPiece(ctx, pc, 'fill');
  ctx.restore();
};

// Its top middle at (x, y). `got`, `tension` 0..1 (world/fishing.js), `swim` and `turn` phases carried by the caller.
export function drawMeter(ctx, x, y, fish, got, tension, swim, turn) {
  const W = METER.w;
  got = Math.max(0, Math.min(1, got));
  const t = Math.max(0, Math.min(1, tension));
  ctx.save();
  ctx.translate(x, y);
  at(ctx, boardArt(), 0, 0);
  // the water behind the fish: line already won back
  const reach = 5 + (W - 14) * got;
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(-W / 2, 1.8, W, 9.6, 4.8);
  ctx.clip();
  ctx.fillStyle = '#c4f4dc';
  ctx.beginPath();
  ctx.moveTo(-W / 2, 14);
  for (let k = 0; k <= 10; k++) ctx.lineTo(-W / 2 + (reach * k) / 10, 3.6 + Math.sin(k * 1.4 + swim * 0.6) * 0.7);
  ctx.quadraticCurveTo(-W / 2 + reach + 4, 7, -W / 2 + reach, 14);
  ctx.fill();
  ctx.restore();
  at(ctx, netArt(), W / 2 + 1, 6.4);
  drawSwimmer(ctx, fish, -W / 2 + reach, 6.6 + Math.sin(swim) * 0.5, 1, Math.sin(swim * 1.3) * 0.12);
  // how tight the line is: mint, honey, then rose, easing from one to the next
  if (t > 0.01) {
    const w = Math.max(6.4, W * t);
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(-W / 2, 16, W, 6.4, 3.2);
    ctx.clip();
    ctx.beginPath();
    ctx.roundRect(-W / 2, 16, w, 6.4, 3.2);
    for (const [c, a] of [['#8fdcac', 1], ['#ffd070', (t - 0.45) / 0.15], ['#ff7c94', (t - 0.72) / 0.12]]) {
      if (a <= 0) continue;
      ctx.globalAlpha = Math.min(1, a);
      ctx.fillStyle = c;
      ctx.fill();
    }
    ctx.globalAlpha = 0.55;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.roundRect(-W / 2 + 2.4, 17.2, Math.max(0, w - 5), 1.5, 0.75);
    ctx.fill();
    ctx.restore();
  }
  at(ctx, spoolArt(), -W / 2 - 1, 19.2, turn);
  ctx.restore();
}
