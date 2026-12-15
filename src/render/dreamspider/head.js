// The Dreamcatcher Spider's face, back and feathers (2026-12-15, a new monster for Rootwood Hollow's Bramble Tunnels, in
// the Watch Bat's slot): painted with the bosses' fine painting kit (render/bossart/kit.js); its eyes offered as styles on
// a switch (EYE_STYLES) for the player to pick from.
// Who it is: the one who hangs dreamcatchers in the great tree, so the Warden's nights stay quiet. It has been awake far
// too long. Fluffy and moonlit blue; its round back is a dreamcatcher of its own: a willow hoop, a web over a night sky,
// feathers hanging off it. Two big eyes fighting to stay open, and over them two tiny ones that have already nodded off.
// Design units: FK game px each; y down, facing right (+x); the head's and the back's middles at their own origins.
import { cr, poly, ribbon, rgba, mixHex, lin, rad, ell, piece, drawPiece, clamp, TAU } from '../bossart/kit.js';
import { eyeGeom, irisAt } from '../bossart/face.js';
import { coat, edgeOf, path } from './fluff.js';

export const FK = 0.4;
const LWD = 2 / FK;
const HEAD = 1.1; // (its head, a little big for it)
export const T = {
  out: '#4b4a80',
  FUR: { hi: '#eef8ff', top: '#c3e0f8', mid: '#9bc3ee', low: '#7598d6', sh: '#5f7cc2' },
  CREAM: { hi: '#fffdf6', mid: '#fff2de', sh: '#ecd3c8' },
  NIGHT: { hi: '#5a63b8', mid: '#39408c', dk: '#262a62' },
  WILLOW: { hi: '#ffdca4', mid: '#dfa564', dk: '#9a6238' },
  RIBBON: '#e88fb0',
  THREAD: '#fff8ea',
  BLUSH: '#ff93a8',
  MOUTH: { line: '#4b4a80', inside: '#9a4a6a', tongue: '#ff9eb0' },
  WHITE: '#fffdfa',
  LASH: '#363460',
};

export const EYE_STYLES = {
  A: { label: 'A  stargazer: deep night-blue, tiny stars in them, the lids so heavy' },
  B: { label: 'B  daydream: soft rose, a little cloud drifting across them' },
  C: { label: 'C  moonlit: pale mint, a crescent moon shining in them' },
};
export const EYE = { style: 'A' };
const IRIS = {
  A: { ring: '#1b1a4c', dk: '#2a2c74', mid: '#4450ac', base: '#6f84dc', lt: '#c4dcff' },
  B: { ring: '#7a2a5c', dk: '#b04a84', mid: '#dc78a8', base: '#f7a8c4', lt: '#ffe2ea' },
  C: { ring: '#17504e', dk: '#25807a', mid: '#46b4a4', base: '#86e0c8', lt: '#e2fff0' },
};
const STY = {
  A: { fam: 'tareme', ir: [0.8, 0.92], lid: 0.2, pupil: 0.42 },
  B: { fam: 'round', ir: [0.78, 0.8], lid: 0.12, pupil: 0.36 },
  C: { fam: 'round', ir: [0.78, 0.8], lid: 0.16, pupil: 0.38 },
};
const BIG = [{ x: -3.8, y: 1.4, o: -1, w: 14.2, h: 14.6 }, { x: 12.6, y: 1.6, o: 1, w: 11, h: 14 }];

function eye(P, clip, sp, e) {
  const S = STY[EYE.style] ?? STY.A;
  const IR = IRIS[EYE.style] ?? IRIS.A;
  const w = e.w * 0.48;
  const arc = (up, d) => cr([[e.x - w, e.y + (up ? 2 : 0)], [e.x - w * 0.5, e.y + (up ? 2 - d : d * 0.8)], [e.x, e.y + (up ? 1 - d : d)], [e.x + w * 0.5, e.y + (up ? 2 - d : d * 0.8)], [e.x + w, e.y + (up ? 2 : 0)]], false, 5);
  if (sp.joy) return P.stroke(arc(true, 3.4), T.LASH, 2, { clip });
  if (sp.tight) {
    const d = -e.o;
    return P.stroke(cr([[e.x - d * w, e.y - 3.4], [e.x + d * w * 0.7, e.y + 0.4], [e.x - d * w, e.y + 4]], false, 2), T.LASH, 2, { clip });
  }
  if ((sp.close ?? 0) > 0.9) {
    P.stroke(arc(false, 2.8), T.LASH, 2, { clip });
    return P.stroke([[e.x + e.o * w, e.y], [e.x + e.o * (w + 1.8), e.y - 0.4]], T.LASH, 1.6, { clip });
  }
  const g = eyeGeom(sp.droop ? 'round' : S.fam, e.x, e.y + (sp.droop ? 0.8 : 0), e.w, e.h * (sp.droop ? 0.92 : 1), e.o, { lid: clamp((sp.wide ? 0 : S.lid) + (sp.lid ?? 0), 0, 0.9), cross: sp.cross ?? 0, bot: sp.bot ?? 0, close: 0 });
  const open = poly(cr([...g.top, ...g.bot.slice(1, -1)], true, 5));
  const W = [clip, open];
  P.detail(open, lin(0, e.y - e.h / 2, 0, e.y + e.h / 2, [[0, mixHex(T.WHITE, '#a9b4e0', 0.6)], [0.6, T.WHITE]]), { clip });
  const ia = irisAt(g, { look: (sp.look ?? [0, 0]).map((v) => v * 0.3) }, { r: S.ir, drop: 0.05 });
  const iris = ell(ia.x, ia.y, ia.rx, ia.ry);
  const WI = [...W, iris];
  P.detail(iris, lin(ia.x, ia.y - ia.ry, ia.x, ia.y + ia.ry, [[0, IR.dk], [0.42, IR.mid], [0.78, IR.base], [1, IR.lt]]), { clip: W });
  P.detail(ell(ia.x, ia.y + ia.ry * 0.6, ia.rx * 0.7, ia.ry * 0.3), rgba(IR.lt, 0.8), { clip: WI, blur: 0.8 });
  P.detail(ell(ia.x, ia.y, ia.rx * S.pupil, ia.ry * S.pupil), rgba(IR.ring, 0.92), { clip: WI, blur: 0.6 });
  P.detail(iris, 'rgba(0,0,0,0)', { clip: W, stroke: IR.ring, slw: 0.9 });
  P.detail(poly(ribbon(g.top, () => e.h * 0.2, { n: 1 })), rgba(IR.ring, 0.3), { clip: W, blur: 0.8 });
  const gx = ia.x + ia.rx * 0.3;
  const gy = ia.y - ia.ry * 0.16;
  const r = ia.ry * (EYE.style === 'A' ? 0.24 : 0.3);
  if (EYE.style === 'C') {
    const moon = [];
    const mx = ia.x - ia.rx * 0.02;
    const my = ia.y + ia.ry * 0.06;
    const R = ia.rx * 0.56;
    for (let i = 0; i <= 12; i++) moon.push([mx + Math.cos(-2 + i * 0.3) * R, my + Math.sin(-2 + i * 0.3) * R]);
    for (let i = 12; i >= 0; i--) moon.push([mx - R * 0.42 + Math.cos(-1.35 + i * 0.2) * R * 0.86, my + R * 0.16 + Math.sin(-1.35 + i * 0.2) * R * 0.86]);
    P.detail(poly(moon), '#ffffff', { clip: W });
  } else if (EYE.style === 'B') {
    for (const [a, b, q] of [[-0.75, 0.2, 0.62], [0.05, -0.22, 0.85], [0.85, 0.22, 0.56], [0.05, 0.35, 0.6]]) P.detail(ell(gx + a * r, gy + b * r, q * r, q * r * 0.85), '#ffffff', { clip: W });
  } else P.detail(ell(gx, gy, r, r), '#ffffff', { clip: W });
  if (EYE.style === 'A') for (const [a, b, q] of [[-0.46, -0.1, 0.12], [-0.2, 0.5, 0.15], [0.42, 0.46, 0.1]]) P.detail(ell(ia.x + a * ia.rx, ia.y + b * ia.ry, q * ia.ry, q * ia.ry), '#ffffff', { clip: WI });
  else P.detail(ell(ia.x - ia.rx * 0.42, ia.y + ia.ry * 0.5, ia.rx * 0.17, ia.rx * 0.17), rgba('#ffffff', 0.9), { clip: W });
  P.detail(poly(ribbon(g.top, (u) => 0.8 + Math.sin(u * Math.PI) * 0.8, { n: 3, caps: false })), T.LASH, { clip });
}

// Its expressions: the eyes, the mouth (cat, flat, o, yawn, open, wobble), blush; the two tiny eyes on top sleep through
// all of it, but pop open when it is hit.
const EXPR = {
  calm: { eye: { look: [0.15, 0.1] }, mouth: 'cat' },
  blink: { eye: { close: 1 }, mouth: 'cat' },
  set: { eye: { look: [0.6, 0.1], cross: 0.06, wide: 1 }, mouth: 'flat' },
  happy: { eye: { joy: 1 }, mouth: 'open', blush: 1.5 },
  ouch: { eye: { tight: 1 }, mouth: 'wobble', awake: 1 },
  sleepy: { eye: { droop: 1, lid: 0.3, look: [0.1, 0.5] }, mouth: 'cat' },
  doze: { eye: { close: 1 }, mouth: 'flat' },
  yawn: { eye: { close: 1 }, mouth: 'yawn', blush: 1.3 },
  startle: { eye: { wide: 1, look: [0.1, -0.1] }, mouth: 'o', awake: 1 },
  wonder: { eye: { lid: -0.08, look: [0.75, -0.6] }, mouth: 'cat', blush: 1.2 },
};
export const FACES = Object.keys(EXPR);
function mouth(P, clip, kind) {
  const M = T.MOUTH;
  const [x, y] = [5, 11];
  if (kind === 'cat') P.stroke(cr([[x - 2.8, y - 0.8], [x - 1.4, y + 0.8], [x, y - 0.2], [x + 1.3, y + 0.8], [x + 2.6, y - 0.8]], false, 5), M.line, 1.5, { clip });
  else if (kind === 'flat') P.stroke([[x - 1.8, y], [x + 1.6, y - 0.2]], M.line, 1.5, { clip });
  else if (kind === 'wobble') P.stroke(cr([[x - 2.8, y + 0.6], [x - 1.4, y - 0.7], [x, y + 0.6], [x + 1.4, y - 0.7], [x + 2.6, y + 0.6]], false, 5), M.line, 1.5, { clip });
  else {
    const [rx, ry] = kind === 'o' ? [1.8, 2.1] : kind === 'yawn' ? [3.2, 4.2] : [3.2, 2.8];
    const m = kind === 'open' ? poly(cr([[x - rx, y - 1.4], [x, y - 1], [x + rx, y - 1.4], [x + rx * 0.6, y + ry * 0.7], [x - rx * 0.6, y + ry * 0.7]], true, 5)) : ell(x, y, rx, ry);
    P.detail(m, M.inside, { clip, stroke: M.line, slw: 1 });
    if (kind !== 'o') P.detail(ell(x, y + ry * 0.6, rx * 0.6, ry * 0.44), M.tongue, { clip: [clip, m] });
  }
}
// (the coats: live fur, ./fluff.js; the painted parts below lie on them)
export const COAT = {
  head: coat(20.2, 18.6, 13, 0.17, 0.2),
  face: coat(16.8, 13.2, 12, 0.11, 0.5, 5.4, 3.8),
  back: coat(23.2, 23, 16, 0.14, 0.1),
};
// (the tuft standing up on its crown: its tips lean with the fur under it)
const CROWN = [[-3.4, -16], [-5.6, -20.6], [-3.4, -24], [0, -22.6], [2.6, -27], [6.8, -26], [6.6, -22], [9.6, -21], [8.4, -16.6], [2.4, -14.6]];
// (the light on its crown, under the face)
const headLit = () => piece('ds:headlit', [-28, -30, 30, 28], (P) => {
  const head = ell(0, 0, 20, 18.4);
  P.detail(ell(2, -15.6, 8.6, 3.6), T.FUR.top, { clip: head, blur: 1.6 });
  P.detail(ell(-6, -13, 8, 3.4, -0.4), rgba(T.FUR.hi, 0.75), { clip: head, blur: 2 });
}, { out: T.out, lw: LWD });
export function headPiece(name = 'calm') {
  const ex = EXPR[name] ?? EXPR.calm;
  return piece(`ds:head:${EYE.style}:${name}`, [-28, -30, 30, 28], (P) => {
    const head = ell(0, 0, 20, 18.4);
    const b = ex.blush ?? 0.9;
    P.detail(ell(-7, 10.8, 3.4, 2), rgba(T.BLUSH, 0.5 * b), { clip: head, blur: 1.1 });
    P.detail(ell(17.2, 10.8, 2.4, 1.9), rgba(T.BLUSH, 0.5 * b), { clip: head, blur: 1.1 });
    for (const e of BIG) eye(P, head, ex.eye ?? {}, e);
    // (the two tiny ones, fast asleep)
    for (const [x, y, r] of [[-8.6, -11.6, 3], [11.4, -13, 2.6]]) {
      P.detail(ell(x, y, r, r), lin(0, y - r, 0, y + r, [[0, T.FUR.hi], [1, T.FUR.top]]), { clip: head, stroke: rgba(T.FUR.sh, 0.55), slw: 0.7 });
      if (ex.awake) {
        P.detail(ell(x, y, r * 0.8, r * 0.86), T.LASH, { clip: head });
        P.detail(ell(x + r * 0.3, y - r * 0.35, r * 0.36, r * 0.36), '#ffffff', { clip: head });
      } else P.stroke(cr([[x - r * 0.72, y + 0.5], [x, y + 1.7], [x + r * 0.72, y + 0.5]], false, 4), T.LASH, 1.3, { clip: head });
    }
    mouth(P, head, ex.mouth ?? 'cat');
  }, { out: T.out, lw: LWD });
}

// Its back: a fluffy ball wearing a dreamcatcher.
export const HOOP = { x: -3.4, y: -0.6, r: 16.6 };
export function backPiece() {
  return piece('ds:back', [-32, -32, 32, 32], (P) => {
    const { FUR, NIGHT, WILLOW, THREAD } = T;
    const body = ell(0, 0, 23, 22.8);
    P.detail(ell(-4, -20, 12, 4), rgba(FUR.hi, 0.8), { clip: body, blur: 2 });
    const { x, y, r } = HOOP;
    const sky = ell(x, y, r, r);
    P.detail(sky, rad(x - 3, y - 5, r * 1.5, [[0, NIGHT.hi], [0.55, NIGHT.mid], [1, NIGHT.dk]]), { clip: body });
    for (const [a, b, q] of [[-9, -5, 0.8], [5.6, -8.6, 0.7], [8.4, 4, 0.8], [-4.6, 9.4, 0.7], [-10, 4.6, 0.6], [1.6, 11.6, 0.6]]) P.detail(ell(x + a, y + b, q, q), '#fff3c0', { clip: body });
    // the web: each round hung from the middles of the one outside it
    const N = 8;
    const at = (q, k) => [x + Math.cos(q) * k, y + Math.sin(q) * k];
    let rr = r - 1;
    for (let k = 0; k < 4; k++) {
      const next = rr * 0.66;
      for (let i = 0; i < N; i++) {
        const q0 = ((i + k * 0.5) / N) * TAU - 0.3;
        const q1 = q0 + TAU / N;
        const p0 = at(q0, rr);
        const p1 = at(q1, rr);
        const m = at((q0 + q1) / 2, next);
        P.stroke(cr([p0, at(q0 + (TAU / N) * 0.22, rr * 0.8), m, at(q1 - (TAU / N) * 0.22, rr * 0.8), p1], false, 3), THREAD, 1 - k * 0.1, { clip: sky });
      }
      rr = next;
    }
    P.detail(ell(x, y, 2.3, 2.3), rad(x + 0.6, y - 0.8, 2.8, [[0, '#ffe2ec'], [0.6, T.RIBBON], [1, '#b8587e']]), { clip: body });
    // the hoop, wrapped with ribbon here and there
    const ring = [];
    for (let i = 0; i <= 40; i++) ring.push(at((i / 40) * TAU, r));
    P.detail(poly(ribbon(ring, () => 4.4, { n: 1 })), WILLOW.dk, { clip: body });
    P.detail(poly(ribbon(ring, () => 3, { n: 1 })), WILLOW.mid, { clip: body });
    P.stroke(ring.slice(22, 37), WILLOW.hi, 1, { clip: body });
    for (const q of [0.7, 2.25, 3.85, 5.3]) for (const d of [-0.1, 0.02, 0.14]) P.stroke([at(q + d, r - 2.1), at(q + d + 0.05, r + 2.1)], T.RIBBON, 1.9, { clip: body });
  }, { out: T.out, lw: LWD });
}
// One of its feathers, hanging from the origin: a thread, a bead, a soft plume.
export function featherPiece(v = 0) {
  const tip = ['#f7a8c0', '#8fd8c8', '#ffd07a'][v];
  return piece(`ds:feather${v}`, [-7, -3, 7, 27], (P) => {
    const l = [17, 20, 16][v];
    P.add(poly(cr([[0, 4], [3.4, 8], [3.9, l * 0.66 + 3], [0.6, l + 5], [-3.2, l * 0.7 + 3], [-3.6, 8]], true, 6)), lin(0, 4, 0, l + 5, [[0, '#fffdf6'], [0.5, '#fff0e2'], [1, tip]]));
    P.stroke([[0, 4], [0.4, l + 2]], rgba('#b98a8a', 0.6), 0.8);
    P.stroke([[0, 0], [0, 4]], T.THREAD, 1.2);
    P.add(ell(0, 2.6, 2.1, 2.1), ['#8fd8c8', '#ffd07a', '#e88fb0'][v], true, { lw: 1 });
  }, { out: T.out, lw: LWD });
}
const put = (ctx, pc, mode, flash) => {
  ctx.save();
  ctx.scale(FK, FK);
  drawPiece(ctx, pc, mode, flash);
  ctx.restore();
};
// A coat: its edge (`pts`), lit from above; a few soft strokes of fur on it, stirring with the tufts beside them.
const ink = (ctx) => {
  ctx.strokeStyle = T.out;
  ctx.lineWidth = LWD;
  ctx.lineJoin = 'round';
  ctx.stroke();
};
function fur(ctx, pts, y0, y1, stops, flash) {
  path(ctx, pts);
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  for (const [u, c] of stops) g.addColorStop(u, mixHex(c, '#ffffff', flash));
  ctx.fillStyle = g;
  ctx.fill();
}
function strands(ctx, F, st, list, flash) {
  ctx.strokeStyle = rgba(mixHex(T.FUR.hi, '#ffffff', flash), 0.8);
  ctx.lineCap = 'round';
  ctx.lineWidth = 1.5;
  for (const [i, k, l] of list) {
    const u = F.tufts[i];
    const o = st?.o?.[i] ?? [0, 0];
    const [c, n] = [Math.cos(u.q2), Math.sin(u.q2)];
    const at = (e, side, w) => [F.cx + c * F.rx * e - n * side + o[0] * w, F.cy + n * F.ry * e + c * side + o[1] * w];
    ctx.beginPath();
    ctx.moveTo(...at(k, -l, 0.3));
    ctx.quadraticCurveTo(...at(k + 0.13, -l * 0.2, 0.9), ...at(k + 0.05, l, 0.6));
    ctx.stroke();
  }
}
// `coats` its springs now (head, back); `breath` -1..1.
export function drawHead(ctx, mode, flash, face, coats = {}, breath = 0) {
  const { FUR, CREAM } = T;
  const st = coats.head;
  const o = st?.o?.[9] ?? [0, 0];
  const p = st?.p ?? 0;
  const crown = cr(CROWN.map(([x, y]) => {
    const k = clamp((-14.6 - y) / 12, 0, 1);
    return [x + o[0] * k * 1.5, y - p * 3 * k + o[1] * k * 0.7];
  }), true, 5);
  ctx.save();
  ctx.scale(FK * HEAD, FK * HEAD);
  const pts = edgeOf(COAT.head, st, breath);
  if (mode === 'line') {
    path(ctx, pts);
    ink(ctx);
    path(ctx, crown);
    ink(ctx);
    ctx.restore();
    return;
  }
  fur(ctx, pts, -20, 20, [[0, FUR.top], [0.5, FUR.mid], [1, FUR.low]], flash);
  fur(ctx, crown, -27, -14, [[0, FUR.hi], [1, FUR.top]], flash);
  drawPiece(ctx, headLit(), mode, flash);
  strands(ctx, COAT.head, st, [[5, 0.74, 2.6], [6, 0.78, 3], [4, 0.78, 2.4]], flash);
  fur(ctx, edgeOf(COAT.face, st, breath, 0.5, COAT.head.tufts.length), -8, 17, [[0, CREAM.hi], [0.6, CREAM.mid], [1, CREAM.sh]], flash);
  drawPiece(ctx, headPiece(face), mode, flash);
  ctx.restore();
}
export function drawBack(ctx, mode, flash, coats = {}, breath = 0) {
  const { FUR } = T;
  ctx.save();
  ctx.scale(FK, FK);
  const pts = edgeOf(COAT.back, coats.back, breath);
  if (mode === 'line') {
    path(ctx, pts);
    ink(ctx);
    ctx.restore();
    return;
  }
  fur(ctx, pts, -24, 25, [[0, FUR.top], [0.45, FUR.mid], [1, FUR.low]], flash);
  drawPiece(ctx, backPiece(), mode, flash);
  strands(ctx, COAT.back, coats.back, [[13, 0.86, 2.6], [14, 0.84, 3], [12, 0.9, 2.2]], flash);
  ctx.restore();
}
export const drawFeather = (ctx, mode, flash, v) => put(ctx, featherPiece(v), mode, flash);
