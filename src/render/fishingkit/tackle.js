// The fishing tackle, painted: the rod in her hands, the float, the line that sags and tightens, and the hole cut in the
// ice. Soft shapes, each with one thin edge in its own deeper colour.
import { piece, drawPiece, cr, poly, ell, lin, rad, rgba, ribbon, OWN } from '../bossart/kit.js';

const both = (ctx, pc) => {
  drawPiece(ctx, pc, 'line');
  drawPiece(ctx, pc, 'fill');
};

// ---------- The rod ----------
// Its middle line (held at (0, 0), pointing up, bending forward under a pull) is the one render/tools.js measures, so her
// hand, its tip and the line leaving it stay where they were; only the painting is new.
const LILAC = ['#c8acf6', '#a98ae6', '#8468c8'];
const CORK = ['#fff0d0', '#f0cc98', '#cc9c74'];
const rodArt = (kind, mid) => piece(`fishing:${kind}`, [-6, -40, 28, 9], (P) => {
  const tip = mid[mid.length - 1];
  // the blank, tapering to a fine tip
  const body = P.add(poly(ribbon(mid, (u) => 2.3 - 1.35 * u, { n: 2 })), lin(0, 0, tip[0], tip[1], [[0, LILAC[2]], [0.35, LILAC[1]], [1, LILAC[0]]]), true, { lw: 0.95 });
  P.detail(poly(ribbon(mid.map(([x, y]) => [x - 0.42, y]), (u) => 0.75 - 0.45 * u, { n: 2 })), rgba('#ffffff', 0.6), { clip: body });
  // pink silk windings, and a gold ring by each for the line to run through
  for (const u of [0.3, 0.56, 0.8]) {
    const i = Math.round(u * (mid.length - 1));
    const [a, b] = [mid[i - 1], mid[i + 1]];
    P.detail(poly(ribbon([a, mid[i], b], () => 3, { n: 2, caps: false })), '#ffa8c8', { clip: body });
    P.add(ell(mid[i][0] + 1.75, mid[i][1], 0.95, 1.1), '#ffe08a', true, { lw: 0.6 });
    P.detail(ell(mid[i][0] + 1.75, mid[i][1], 0.4, 0.5), '#fff8dc');
  }
  P.add(ell(tip[0], tip[1], 0.75, 0.75), '#ffe08a', true, { lw: 0.6 });
  // the reel, under the rod, its little crank
  P.add(poly(ribbon([[3.2, 0.8], [5.4, 1.6]], () => 0.9, { n: 2 })), '#f8c078', true, { lw: 0.6 });
  P.add(ell(5.5, 1.7, 0.85, 0.85), '#ff9cbc', true, { lw: 0.6 });
  const reel = P.add(ell(3, 0.6, 2.3, 2.3), rad(2.3, -0.2, 3, [[0, '#fff4c8'], [0.6, '#ffd886'], [1, '#eca868']]), true, { lw: 0.85 });
  P.detail(ell(3, 0.6, 1.15, 1.15), '#fffaf0', { clip: reel });
  // the cork grip, plump, a lilac cap at its end
  const cork = P.add(poly(cr([[-1.5, -3.2], [0, -3.8], [1.5, -3.2], [1.9, -0.4], [1.6, 4], [0, 4.8], [-1.6, 4], [-1.9, -0.4]], true, 6)), lin(-1.9, 0, 1.9, 0, [[0, CORK[0]], [0.5, CORK[1]], [1, CORK[2]]]), true, { lw: 0.95 });
  P.detail(ell(0, 4.8, 2, 1.1), LILAC[2], { clip: cork });
}, { out: OWN, lw: 0.95 });
// Drawn by render/hero.js in the rod's own frame, in place of a tool's sprite.
export function drawRod(ctx, kind, mid) {
  ctx.imageSmoothingEnabled = true;
  both(ctx, rodArt(kind, mid));
}

// ---------- The float ----------
// A plump berry of a float, pink over cream, a leaf-green stick: (0, 0) is where the water comes up to.
const floatArt = () => piece('fishing:float', [-7, -13, 7, 8], (P) => {
  P.add(poly(ribbon(cr([[0, -4], [0.2, -8], [0.8, -10.6]], false, 4), (u) => 1.5 - 0.3 * u, { n: 1 })), '#a4dc94', true, { lw: 0.8 });
  P.add(ell(0.9, -10.8, 1.5, 1.4), '#ffe08a', true, { lw: 0.8 });
  const b = P.add(poly(cr([[0, -5.4], [3.4, -3.8], [4.5, -0.4], [3.3, 3.2], [0, 5.4], [-3.3, 3.2], [-4.5, -0.4], [-3.4, -3.8]], true, 6)), lin(0, -5, 0, 6, [[0, '#fffdf4'], [0.6, '#fff0e4'], [1, '#f0c8d0']]), true, { lw: 1.1 });
  P.detail(poly(cr([[-6, -7], [6, -7], [5.4, -0.5], [2.4, 0.5], [0, 0], [-2.4, 0.6], [-5.4, -0.4]], true, 5)), lin(-4, 0, 5, 0, [[0, '#ffa4b4'], [0.55, '#ff7c98'], [1, '#e8608c']]), { clip: b });
  P.detail(ell(-1.9, -2.5, 1.2, 0.85, -0.6), rgba('#ffffff', 0.9), { clip: b });
}, { out: OWN, lw: 1.1 });
export function drawFloat(ctx, x, y, lean = 0, k = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(lean);
  if (k !== 1) ctx.scale(k, k);
  both(ctx, floatArt());
  ctx.restore();
}
// where the line is tied, from the float's middle
export const floatTop = (x, y, lean = 0, k = 1) => [x + (0.9 * Math.cos(lean) + 9.6 * Math.sin(lean)) * k, y + (0.9 * Math.sin(lean) - 9.6 * Math.cos(lean)) * k];

// ---------- The line ----------
// From the rod's tip to (x, y): `slack` how far it sags between them (0 pulls it straight), never hanging under `floor`.
// A pale thread with a soft cool shade on its under side, so it shows on a light sky and on dark water alike.
export function drawLine(ctx, tip, x, y, slack, floor = 1e9) {
  const dx = x - tip[0];
  const dy = y - tip[1];
  const a = [tip[0] + dx * 0.26, Math.min(floor, tip[1] + dy * 0.46 + slack)];
  const b = [tip[0] + dx * 0.68, Math.min(floor, tip[1] + dy * 0.84 + slack * 0.75)];
  // (pulled straight: both bends slide back onto the line between its ends)
  const s = Math.min(1, slack / 6);
  const mix = (p, u) => [(tip[0] + dx * u) * (1 - s) + p[0] * s, (tip[1] + dy * u) * (1 - s) + p[1] * s];
  const [p, q] = [mix(a, 0.33), mix(b, 0.67)];
  ctx.save();
  ctx.lineCap = 'round';
  for (const [c, w, o] of [['rgba(122,108,168,0.5)', 1.15, 0.35], ['#fffdf6', 0.75, 0]]) {
    ctx.strokeStyle = c;
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.moveTo(tip[0], tip[1] + o);
    ctx.bezierCurveTo(p[0], p[1] + o, q[0], q[1] + o, x, y + o);
    ctx.stroke();
  }
  ctx.restore();
}

// ---------- The hole in the ice ----------
const holeArt = () => piece('fishing:icehole', [-32, -11, 32, 12], (P) => {
  const snow = P.add(poly(cr([[-28, 1], [-22, -5], [-12, -6.4], [-4, -8], [8, -6.8], [17, -6.6], [26, -2.6], [28, 2.4], [20, 7], [6, 9], [-8, 8.4], [-21, 7]], true, 6)), lin(0, -8, 0, 9, [[0, '#ffffff'], [0.6, '#f0f6ff'], [1, '#c8d8f4']]), true, { lw: 1.4 });
  P.detail(ell(-2, 6.6, 22, 3), rgba('#a8c0ec', 0.35), { clip: snow, blur: 1.2 });
  const rim = P.detail(ell(0, 0.6, 18.4, 5.2), '#c4dcf8');
  const pool = P.detail(ell(0, 1.4, 17, 4.4), lin(0, -3, 0, 6, [[0, '#5088c4'], [0.5, '#68a8dc'], [1, '#9cd4f0']]), { clip: rim });
  P.detail(poly(ribbon([[-11, 1.2], [-5, 2.6], [2, 2.8]], (u) => 1.5 * Math.sin(Math.PI * u) + 0.1, { n: 6 })), rgba('#ffffff', 0.6), { clip: pool });
  // two lumps of the ice that was cut out, left on the rim
  for (const [x, y, k] of [[-23, -2.4, 1], [22, 0.6, 0.8]]) {
    const b = P.add(poly(cr([[x - 4 * k, y + 2 * k], [x - 3 * k, y - 2.6 * k], [x + 1 * k, y - 3.8 * k], [x + 4 * k, y - 1 * k], [x + 3.4 * k, y + 2.4 * k], [x, y + 3 * k]], true, 5)), lin(0, y - 4, 0, y + 3, [[0, '#f4fcff'], [1, '#a8d0f4']]), true, { lw: 1 });
    P.detail(ell(x - 0.8 * k, y - 1.6 * k, 1.7 * k, 0.8 * k, -0.3), rgba('#ffffff', 0.9), { clip: b });
  }
}, { out: OWN, lw: 1.4 });
export function drawIceHole(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  both(ctx, holeArt());
  ctx.restore();
}
