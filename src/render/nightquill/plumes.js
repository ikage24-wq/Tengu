// Warden Nightquill's feathers and her lantern crook (2026-12-15, the player: "polish the dungeon bosses, art,
// animations", "heavily polished ... fitting their own unique style").
//   wings   an owl's, folded down her back: seven flight feathers a side, each its own painted plume on its own root,
//           under a shoulder of small coverts; folded they lie close, and as a wing lifts they open one from the next
//           in a real fan (before this the whole wing was one board that tipped)
//   tail    five broad barred plumes in a fan
//   crook   a bent-wood crook, its lantern hanging from the curl: a domed brass cap with a crescent moon, curved bars
//           round warm glass, a live flame
// The plumes, the crook and the lantern's brass are painted once as pieces (bossart/kit.js) and only turned, so all
// this detail costs next to nothing to draw.
import { TAU, clamp, lerp, cr, poly, ell, ribbon, sideOf, swell, rgba, mixHex, lin, rad, piece, drawPiece } from '../bossart/kit.js';
import { aboutPivot } from '../bossart/parts.js';
import { heldMark } from '../bossart/held.js';
import { L, INK, LW, flashed, glow, dot, fine } from './tones.js';

const flashOf = (a) => Math.min(0.85, Math.max(0, (a.flash ?? 0) * 6));
const es = (u) => { const v = clamp(u, 0, 1); return v * v * (3 - 2 * v); };
const thin = (pts, w) => poly(ribbon(pts, swell(w, 0.02), { n: 1 }));

// ---------- One plume ----------
// A feather hanging from (0, 0) down to (0, len), `w` across, its tip a soft round; `bend` how far its middle bows to
// one side. C its colours, root to tip; bars: the owl's barring, soft bands that dip at the shaft.
export function plume(P, len, w, C, { bend = 0, bars = 4, barCol = C[0], tip = C[0], x = 0, y = 0, turn = 0, line = true, root = 0.42, edge = 0.5, round = 0.8, splits = true, shaft = 0.8, point = 0.5 } = {}) {
  const c = Math.cos(turn);
  const s = Math.sin(turn);
  const M = ([px, py]) => [x + px * c - py * s, y + px * s + py * c];
  const spine = cr([[0, 0], [bend * 0.7, len * 0.35], [bend, len * 0.7], [bend * 0.6, len]], false, 14);
  const W = (u) => w * (root + (1 - root) * es(u / 0.42)) * (u > round ? Math.max(0, 1 - ((u - round) / (1 - round)) ** 2.2) ** point : 1) + 0.04;
  const shape = poly(ribbon(spine, W, { n: 1 }).map(M));
  const [a, b] = [M([0, 0]), M([bend * 0.6, len])];
  P.add(shape, lin(...a, ...b, [[0, C[3]], [0.34, C[2]], [0.78, mixHex(C[2], C[1], 0.55)], [0.92, mixHex(C[1], tip, 0.45)], [1, tip]]), line);
  const at = (u, k) => {
    const p = spine[Math.round(clamp(u, 0, 1) * (spine.length - 1))];
    return M([p[0] + k * W(u) * 0.5, p[1] - Math.abs(k) * w * 0.16]);
  };
  for (let i = 0; i < bars; i++) {
    const u = 0.3 + (i / Math.max(1, bars)) * 0.6;
    const band = [at(u, -1.1), at(u + 0.015, -0.5), at(u + 0.035, 0), at(u + 0.015, 0.5), at(u, 1.1)];
    P.detail(poly(ribbon(cr(band, false, 5), () => len * 0.052, { n: 1, caps: false })), rgba(barCol, 0.78), { clip: shape, blur: len * 0.006 });
  }
  const side = (k) => sideOf(spine, W, k, 1).map(M);
  // the far vane turned from the light, the near one catching it
  P.detail(poly(ribbon(side(0.62), (u) => W(u) * 0.5, { n: 1 })), rgba(C[4] ?? C[3], 0.34), { clip: shape, blur: w * 0.08 });
  P.detail(thin(side(-0.72).slice(2, -2), w * 0.12), rgba('#fff6e2', 0.5), { clip: shape, blur: w * 0.03 });
  // the shaft, and two soft splits in the vane
  P.detail(poly(ribbon(spine.slice(0, Math.round(spine.length * 0.9)).map(M), (u) => w * 0.075 * (1 - u * 0.8), { n: 1 })), rgba('#fff2d8', shaft), { clip: shape });
  P.detail(poly(ribbon(spine.slice(0, Math.round(spine.length * 0.9)).map(([px, py]) => M([px + w * 0.07, py])), (u) => w * 0.05 * (1 - u * 0.8), { n: 1 })), rgba(C[4] ?? C[3], 0.45), { clip: shape });
  if (splits) for (const [u, k] of [[0.66, 1], [0.82, -1]]) P.detail(thin([at(u - 0.05, k * 0.25), at(u, k * 0.62), at(u + 0.015, k * 1.02)], w * 0.04), rgba(C[4] ?? C[3], 0.4), { clip: shape });
  // (its own edge, fine, where it lies on the next one)
  if (edge) P.detail(shape, 'rgba(0,0,0,0)', { stroke: rgba(INK, 0.85), slw: edge });
  return shape;
}

// ---------- Her wings (in each wing bone's frame) ----------
// each flight feather: [root x, root y, its angle folded (+ outward), length, width, bow], innermost first
const QUILLS = [
  [2, 9, -0.14, 34.4, 6.4, 0.6],
  [4.4, 8.4, -0.1, 33.6, 6.6, 0.7],
  [6.8, 7.8, -0.06, 32, 6.6, 0.8],
  [9, 7.4, -0.02, 29.8, 6.6, 0.9],
  [11, 7.2, 0.02, 27.2, 6.4, 0.9],
  [12.8, 7.2, 0.05, 24.2, 6, 0.9],
  [14.2, 7.4, 0.08, 20.8, 5.6, 0.8],
];
const quillPiece = (i, far) => piece(`nq:quill:${i}:${far ? 1 : 0}`, [-6, -3, 6, 40], (P) => {
  const [, , , len, w, bend] = QUILLS[i];
  const C = far ? L.feather.map((c) => mixHex(c, L.feather[4], 0.22)) : L.feather;
  plume(P, len, w, C, { bend, bars: 5, edge: 0.6 });
}, { out: INK, lw: LW / 0.464 });
// the shoulder: three rows of small round coverts over the quills' roots
const COVERTS = [[13.6, 5, 0, 17.4, 8.6, 5.2], [8.4, 5, 0, 16.8, 8, 5], [3.4, 4, 0.2, 15.6, 8.4, 5.4], [-1.2, 3, 1.6, 13.4, 8.4, 5.6]];
const covertsPiece = (far) => piece(`nq:coverts:${far ? 1 : 0}`, [-6, -9, 24, 28], (P) => {
  const C = far ? L.feather.map((c) => mixHex(c, L.feather[4], 0.22)) : L.feather;
  const cap = poly(cr([[-0.8, -2.6], [4, -4.6], [9, -4.4], [14.4, -0.4], [17.4, 6], [17.8, 13], [14, 16], [6, 16.6], [0, 15], [-1.6, 6]], true, 8));
  P.add(cap, C[2]);
  // (their outlines first, then each row over the one below it)
  for (const pass of ['line', 'fill']) {
    for (const [y, n, x0, x1, len, w] of COVERTS) {
      for (let i = 0; i < n; i++) {
        const u = n === 1 ? 0.5 : i / (n - 1);
        const x = lerp(x0 + w * 0.36, x1 - w * 0.36, u);
        const yy = y - 4 + Math.sin(u * Math.PI) * 1.1;
        const o = { x, y: yy, turn: lerp(0.1, -0.16, u), bars: 0, tip: C[0], root: 0.94, edge: 0.3, round: 0.5, splits: false, shaft: 0.42 };
        if (pass === 'fill') plume(P, len, w, [C[0], C[1], C[2], C[3], C[4]], { ...o, line: false });
        else {
          const before = P.items.length;
          plume(P, len, w, C, o);
          P.items.splice(before + 1);
          P.items[before].fill = 'rgba(0,0,0,0)';
        }
      }
      // (a soft shade where the next row lies over this one)
      if (pass === 'fill') P.detail(thin(cr([[x0 - 1, y - 1.6], [(x0 + x1) / 2, y - 0.6], [x1 + 1, y - 1.8]], false, 8), 4), rgba(C[4], 0.4), { clip: cap, blur: 1 });
    }
  }
  P.detail(ell(8, 0, 7.6, 4), rad(9, -1, 8, [[0, rgba('#fff0d4', far ? 0.18 : 0.42)], [1, rgba('#fff0d4', 0)]]), { clip: cap });
}, { out: INK, lw: LW / 0.464 });

// `enter`: the bone's frame. Its part wingF/N: how far the wing is lifted; its chain's second joint the quills' own lag.
export function wing(ctx, a, mode, D, side, enter) {
  ctx.save();
  enter(ctx, a, D, `wing${side}`);
  const [x0, y0] = D.J[`wing${side}`];
  const s = side === 'F' ? -1 : 1;
  const far = side === 'F';
  const up = a.parts?.[`wing${side}`] ?? 0;
  const lag = (a.parts?.[`wing${side}Chain`] ?? [0, 0])[1] ?? 0;
  const fl = flashOf(a);
  ctx.translate(x0, y0);
  ctx.scale(s, 1);
  // (the arm of the wing lifts part of the way, the quills open the rest, each a little further than the one inside it)
  ctx.rotate(-up * 0.72);
  const open = Math.max(0, up) * 0.95;
  for (let i = QUILLS.length - 1; i >= 0; i--) {
    const [qx, qy, an] = QUILLS[i];
    const k = i / (QUILLS.length - 1);
    ctx.save();
    ctx.translate(qx, qy);
    ctx.rotate(-(an + open * (k * 1.05 - 0.08) + (up < 0 ? up * 0.1 * k : 0)) - lag * (0.35 + 0.65 * k));
    drawPiece(ctx, quillPiece(i, far), mode, fl);
    ctx.restore();
  }
  drawPiece(ctx, covertsPiece(far), mode, fl);
  ctx.restore();
}

// ---------- Her tail: five broad barred plumes fanned from under her coat ----------
const tailPiece = (i) => piece(`nq:tail:${i}`, [-5, -2, 5, 20], (P) => {
  const k = Math.abs(i - 2);
  plume(P, 16 - k * 1.5, 6, k === 2 ? L.feather.map((c) => mixHex(c, L.feather[4], 0.16)) : L.feather, { bars: 4, bend: (i - 2) * 0.35, edge: 0.34 });
}, { out: INK, lw: LW });
export function tail(ctx, a, mode, root) {
  const ch = a.parts?.tailChain ?? [a.parts?.tail ?? 0, 0, 0];
  ctx.save();
  ctx.translate(...root);
  ctx.rotate(0.62 + (ch[0] ?? 0));
  // (it opens as it swings: the outer plumes drift further than the middle one)
  const fan = 0.15 + Math.min(0.12, (Math.abs(ch[1] ?? 0) + Math.abs(ch[2] ?? 0)) * 0.6);
  for (const i of [0, 4, 1, 3, 2]) {
    ctx.save();
    ctx.rotate((2 - i) * fan + (ch[1] ?? 0) * 0.6 + (ch[2] ?? 0) * Math.abs(i - 2) * 0.5);
    drawPiece(ctx, tailPiece(i), mode, flashOf(a));
    ctx.restore();
  }
  ctx.restore();
}

// ---------- Her crook, and the lantern hanging from it ----------
export const TOP = -30;
export const HOOK = [8.6, TOP + 2.8];
export const crookPiece = () => piece('nq:crook', [-4, TOP - 10, 14, 9], (P) => {
  const line = cr([[0, 6.4], [-0.1, -8], [0.1, TOP + 10], [-0.1, TOP + 3], [0.9, TOP - 2.6], [4.4, TOP - 5.2], [7.8, TOP - 3.2], [8.9, TOP + 0.4], [8.2, TOP + 2.8], [6.6, TOP + 3.1]], false, 14);
  const W = (u) => 1.75 - 0.5 * u;
  const shape = poly(ribbon(line, W, { n: 1 }));
  P.add(shape, L.wood[1]);
  const side = (k) => sideOf(line, W, k, 1);
  P.detail(poly(ribbon(side(-0.62), (u) => W(u) * 0.55, { n: 1 })), rgba(L.wood[3], 0.6), { clip: shape, blur: 0.22 });
  P.detail(poly(ribbon(side(0.42), (u) => W(u) * 0.34, { n: 1 })), rgba('#f2cf9c', 0.85), { clip: shape, blur: 0.16 });
  // (the grain running with the bend, and a knot where a twig was)
  for (const [k, a0, a1] of [[-0.1, 0.3, 0.52], [0.16, 0.5, 0.66], [-0.3, 0.62, 0.9], [0.05, 0.74, 0.97]]) {
    const l = side(k);
    P.detail(thin(l.slice(Math.round(l.length * a0), Math.round(l.length * a1)), 0.2), rgba(L.wood[3], 0.6), { clip: shape });
  }
  P.detail(ell(-0.15, -13, 0.42, 0.62), rgba(L.wood[3], 0.75), { clip: shape });
  P.detail(ell(-0.2, -13.1, 0.2, 0.34), rgba(L.wood[0], 0.8), { clip: shape });
  // the leather grip wound where her hand holds it
  const grip = new Path2D();
  grip.roundRect(-1.08, -4.6, 2.16, 9.2, 0.5);
  P.add(grip, lin(-1.1, 0, 1.1, 0, [[0, L.leather[3]], [0.6, L.leather[1]], [0.85, L.leather[0]], [1, L.leather[2]]]), true, { lw: LW * 0.7 });
  for (let y = -4.4; y < 5; y += 1.05) P.detail(thin([[-1.15, y - 0.15], [0, y + 0.32], [1.15, y + 0.42]], 0.26), rgba(L.leather[3], 0.85), { clip: grip });
  // brass bands: under the curl, at the grip's foot, a ferrule
  for (const [y, h] of [[TOP + 5.4, 1.5], [5.1, 1.3]]) {
    const band = new Path2D();
    band.roundRect(-1.14, y - h / 2, 2.28, h, 0.45);
    P.add(band, lin(-1.2, 0, 1.2, 0, [[0, L.brass[3]], [0.4, L.brass[1]], [0.68, L.brass[0]], [1, L.brass[2]]]), true, { lw: LW * 0.7, lc: '#5a3a12' });
    P.detail(thin([[-1.1, y + h * 0.22], [1.1, y + h * 0.22]], 0.2), rgba(L.brass[3], 0.7), { clip: band });
  }
  const knob = ell(6.5, TOP + 3.05, 0.95, 0.95);
  P.add(knob, rad(6.8, TOP + 2.6, 1.3, [[0, L.brass[0]], [0.5, L.brass[1]], [1, L.brass[3]]]), true, { lw: LW * 0.7, lc: '#5a3a12' });
}, { out: '#3a2212', lw: LW });

const GLASS = [[-2, 3.7], [2, 3.7], [2.75, 5.5], [2.55, 8], [2.1, 9.3], [-2.1, 9.3], [-2.55, 8], [-2.75, 5.5]];
// its glass (lit from inside), then its brass over it
export const lanternPiece = () => piece('nq:lantern', [-5, -2, 5, 13], (P) => {
  const brass = lin(-2.8, 0, 2.8, 0, [[0, L.brass[3]], [0.3, L.brass[2]], [0.62, L.brass[1]], [0.8, L.brass[0]], [1, L.brass[2]]]);
  const o = { lc: '#5a3a12' };
  const glass = poly(cr(GLASS, true, 6));
  P.add(glass, rad(0, 6.9, 4.2, [[0, '#fffdf0'], [0.35, L.lamp[0]], [0.65, L.lamp[1]], [1, L.lamp[2]]]), true, o);
  P.detail(thin(cr([[-2.1, 4.4], [-2.45, 6], [-2, 8.6]], false, 8), 1.1), rgba(L.lamp[3], 0.55), { clip: glass, blur: 0.4 });
  P.detail(thin(cr([[2.1, 4.4], [2.45, 6], [2, 8.6]], false, 8), 1.1), rgba(L.lamp[3], 0.55), { clip: glass, blur: 0.4 });
  // four bars bowed round it
  for (const [x0, x1, x2, w] of [[-1.9, -2.6, -2, 0.42], [-0.72, -0.98, -0.76, 0.3], [0.72, 0.98, 0.76, 0.3], [1.9, 2.6, 2, 0.42]]) {
    P.detail(poly(ribbon(cr([[x0, 3.6], [x1, 6], [x2, 9.4]], false, 8), () => w, { n: 1 })), rgba(L.brass[2], 0.95));
    P.detail(poly(ribbon(cr([[x0 + 0.06, 3.7], [x1 + 0.06, 6], [x2 + 0.06, 9.3]], false, 8), () => w * 0.35, { n: 1 })), rgba(L.brass[0], 0.9));
  }
  P.detail(thin(cr([[-1.55, 4.6], [-1.85, 6.2], [-1.6, 7.8]], false, 8), 0.4), 'rgba(255,255,255,0.9)', { clip: glass, blur: 0.06 });
  // its foot: a rolled tray on three round feet
  for (const x of [-1.7, 1.7, 0]) P.add(ell(x, 10.75, 0.5, 0.5), rad(x + 0.15, 10.55, 0.6, [[0, L.brass[0]], [0.6, L.brass[1]], [1, L.brass[3]]]), true, { ...o, lw: LW / 1.45 * 0.8 });
  const tray = new Path2D();
  tray.roundRect(-2.85, 9.15, 5.7, 1.35, 0.65);
  P.add(tray, brass, true, o);
  P.detail(thin([[-2.5, 9.55], [0, 9.5], [2.5, 9.55]], 0.26), rgba('#ffffff', 0.7), { clip: tray });
  P.detail(thin([[-2.6, 10.25], [0, 10.3], [2.6, 10.25]], 0.3), rgba(L.brass[3], 0.7), { clip: tray });
  // its cap: a little dome with a rolled brim, lit on its near side
  const dome = poly([...cr([[-2.35, 3.5], [-2.1, 2.3], [-1.1, 1.45], [0, 1.2], [1.1, 1.45], [2.1, 2.3], [2.35, 3.5]], false, 8)]);
  P.add(dome, brass, true, o);
  P.detail(ell(0.95, 2.2, 0.75, 0.4, -0.5), rgba('#ffffff', 0.75), { clip: dome, blur: 0.12 });
  for (const x of [-1.15, 0, 1.15]) P.detail(ell(x, 2.95, 0.26, 0.34), rgba('#6a4210', 0.8), { clip: dome });
  const brim = new Path2D();
  brim.roundRect(-2.75, 3.15, 5.5, 0.95, 0.46);
  P.add(brim, brass, true, o);
  P.detail(thin([[-2.4, 3.42], [0, 3.36], [2.4, 3.42]], 0.22), rgba('#ffffff', 0.75), { clip: brim });
  // the crescent moon on top, and its ring
  const ring = ell(0, 0.15, 0.62, 0.62);
  P.detail(ring, 'rgba(0,0,0,0)', { stroke: '#5a3a12', slw: 0.62 });
  P.detail(ring, 'rgba(0,0,0,0)', { stroke: L.brass[1], slw: 0.32 });
}, { out: '#5a3a12', lw: LW / 1.45 });

// (the crook runs through her fist, its long end up the thumb's side; H: handInfo of her near hand)
export function crook(ctx, a, mode, H) {
  const { hs, cx, cy, r } = H;
  const fl = flashOf(a);
  ctx.save();
  ctx.transform(...hs.M);
  ctx.translate(cx - r * 0.05, cy + r * 0.25);
  ctx.rotate(Math.PI / 2 + (a.parts?.staff ?? 0));
  heldMark(ctx, a, 'staff', 'up', [0, 0], [0, TOP]);
  drawPiece(ctx, crookPiece(), mode, fl);
  // the lantern hangs straight down from the curl whatever the crook's tilt, swinging on its spring
  ctx.translate(...HOOK);
  const M = ctx.getTransform();
  let turn = Math.atan2(M.c, M.a);
  if (-M.b * Math.sin(turn) + M.d * Math.cos(turn) < 0) turn += Math.PI;
  ctx.rotate(turn + (a.parts?.lamp ?? 0));
  heldMark(ctx, a, 'lantern', 'hang', [0, 0], [0, 10]);
  ctx.scale(1.45, 1.45);
  litLantern(ctx, a, mode);
  ctx.restore();
}
// The lantern itself, hanging from (0, 0): its light (a.parts.glow), its live flame leaning off its swing
// (a.parts.lamp), its clock a.t. (Her fight's effects hang the same one: looks.js.)
export function litLantern(ctx, a, mode) {
  const fl = flashOf(a);
  const t = a.t ?? 0;
  const lit = Math.max(0, a.parts?.glow ?? 1);
  if (mode === 'line') {
    glow(ctx, 0, 6.4, 11, L.lamp[2], 0.3 * Math.min(1.5, lit));
    drawPiece(ctx, lanternPiece(), 'line', 0);
    return;
  }
  drawPiece(ctx, lanternPiece(), 'fill', fl);
  // (shuttered or blown out: the glass goes dark)
  if (lit < 0.95) {
    ctx.save();
    ctx.clip(poly(cr(GLASS, true, 6)));
    ctx.fillStyle = `rgba(58,34,20,${(0.72 * (1 - lit)).toFixed(3)})`;
    ctx.fillRect(-3, 3, 6, 7);
    ctx.restore();
  }
  // the flame, alive: it leans away from the lantern's swing and breathes
  const fk = Math.sin(t * 7.3) * 0.5 + Math.sin(t * 11.1 + 1) * 0.35;
  const k = Math.min(1.35, 0.35 + lit * 0.65) * (lit < 0.12 ? lit / 0.12 : 1);
  if (k > 0.02) {
    const lean = clamp(-(a.parts?.lamp ?? 0) * 1.6 + Math.sin(t * 3.1) * 0.12, -0.9, 0.9);
    glow(ctx, 0, 6.8, 2.8, '#ffffff', Math.min(1, 0.6 + fk * 0.12) * Math.min(1, lit));
    for (const [h, w, c] of [[2.7, 1.05, '#ffb03c'], [2, 0.74, '#ffe27a'], [1.2, 0.42, '#ffffff']]) {
      const H2 = h * k * (1 + fk * 0.1);
      ctx.beginPath();
      ctx.moveTo(0, 8.3);
      ctx.bezierCurveTo(-w * 1.5, 8.1, -w * 0.9, 8.3 - H2 * 0.55, lean * (h / 2.7), 8.3 - H2);
      ctx.bezierCurveTo(w * 1.2, 8.3 - H2 * 0.5, w * 1.5, 8.1, 0, 8.3);
      ctx.fillStyle = c;
      ctx.fill();
    }
  }
  fine(ctx, [[0, 8.2], [0, 9.1]], flashed(a, L.brass[3]), 0.3);
  // the crescent on its cap
  ctx.beginPath();
  ctx.arc(0, 1.55, 0.95, 0, TAU);
  ctx.fillStyle = flashed(a, '#5a3a12');
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, 1.55, 0.78, 0.5, TAU - 0.95);
  ctx.arc(0.36, 1.42, 0.56, TAU - 0.9, 0.75, true);
  ctx.closePath();
  ctx.fillStyle = flashed(a, L.brass[0]);
  ctx.fill();
  // its warm light over whatever is near it (her coat, her hand, her hair)
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  glow(ctx, 0, 6.4, 16 * Math.max(0.3, lit), '#ff9a3a', Math.max(0, 0.16 + fk * 0.014) * lit);
  ctx.restore();
}

// ---------- The night round her: a slow ring of fireflies and two little moons, drifting behind her and in front (drawn
// in both layers and cross-faded, so they never pop); the part `sparkles`: how many ----------
export function nightMotes(ctx, a, mode, c, front) {
  if (mode !== 'fill') return;
  const k = clamp(a.parts?.sparkles ?? 1, 0, 3);
  if (k < 0.05) return;
  const t = a.t ?? 0;
  for (let i = 0; i < 9; i++) {
    const vis = clamp(5 + 4 * k - i, 0, 1);
    const th = t * 0.32 + (i / 9) * TAU;
    const wf = clamp(0.5 + Math.sin(th) * 3, 0, 1);
    const tw = 0.5 + 0.5 * Math.sin(t * 2.2 + i * 2.1);
    const al = vis * (0.25 + 0.75 * tw) * (front ? wf : 1 - wf) * 0.9;
    if (al < 0.02) continue;
    const x = c[0] + Math.cos(th) * 26 + Math.sin(t * 0.6 + i * 2.7) * 1.6;
    const y = c[1] + Math.sin(th) * 7 - 4 + Math.sin(t * 0.8 + i * 1.9) * 5;
    ctx.save();
    ctx.globalAlpha *= al;
    glow(ctx, x, y, 2.6, i % 4 === 2 ? '#fff4cc' : '#ffd66a', 0.5);
    if (i % 4 === 2) {
      ctx.translate(x, y);
      ctx.rotate(-0.4 + Math.sin(t + i) * 0.25);
      ctx.beginPath();
      ctx.arc(0, 0, 1.05, 0.5, TAU - 0.95);
      ctx.arc(0.5, -0.18, 0.76, TAU - 0.9, 0.75, true);
      ctx.closePath();
      ctx.fillStyle = '#fff0b4';
      ctx.fill();
    } else {
      glow(ctx, x, y, 0.95, '#fffbe2', 1);
      dot(ctx, x, y, 0.16 + (i % 3) * 0.05, '#ffffff');
    }
    ctx.restore();
  }
}
export { aboutPivot };
