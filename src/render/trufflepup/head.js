// The Truffle Pup's head (2026-12-15, a new monster for Rootwood Hollow's Canopy Door in the Ermine Apprentice's slot):
// painted with the bosses' fine painting kit (render/bossart/kit.js), turned a little to us so both eyes show; its eyes
// offered as styles on a switch (EYE_STYLES) for the player to pick from.
// Who it is: Lady Chanterelle's truffle hound in training, a curly water-dog puppy. It digs so hard it wears the mud; one
// of her gold mushrooms has taken root in its curls, and it trips over its own ears.
// Its design units: 1 unit = FK game px; the skull's middle at the origin, y down, facing right (+x); one light from the
// upper right. The rig draws it in its head frame (base.js drawHead, drawEar).
import { cr, poly, ribbon, swell, rgba, mixHex, lin, ell, piece, drawPiece, clamp } from '../bossart/kit.js';
import { eyeGeom, irisAt } from '../bossart/face.js';

export const FK = 0.56;
const TAU = Math.PI * 2;
const LWD = 2 / FK;

export const T = {
  out: '#6f4b50',
  F: { hi: '#ffffff', lt: '#fff9ee', base: '#fbead2', sh1: '#f0d0b4', sh2: '#dcae98' },
  EAR: { hi: '#c99574', lt: '#b47d60', base: '#96614c', sh: '#774a41', deep: '#5c3938' },
  MUD: { lt: '#a8785c', base: '#8a5c48', sh: '#6c4439' },
  NOSE: { base: '#4a3038', hi: '#b58f96' },
  MOUTH: { inside: '#8e3f4b', tongue: '#f7959f', line: '#6b4046' },
  SHROOM: { hi: '#fff0b4', lt: '#ffd873', base: '#f8b545', sh: '#dc8a34', line: '#a5622f' },
  BLUSH: '#ff9a8c',
  WHITE: '#fffdf8',
  LASH: '#452c36',
};

export const EYE_STYLES = {
  A: { label: 'A  puppy eyes: huge, warm cocoa with a gold glow' },
  B: { label: 'B  mischief: mossy green, a sly lid' },
  C: { label: 'C  moonlit: deep blue with a star in it' },
};
export const EYE = { style: 'A' };
const IRIS = {
  A: { ring: '#3a1f20', dk: '#54302a', mid: '#8a4f34', base: '#c67f42', lt: '#ffd98a' },
  B: { ring: '#23381f', dk: '#365a30', mid: '#5c8a43', base: '#93bd5c', lt: '#eaf6a0' },
  C: { ring: '#1d2650', dk: '#2b3c7c', mid: '#4762b4', base: '#7fa2e6', lt: '#d2ecff' },
};
const STY = {
  A: { k: [1.08, 1.06], ir: [0.72, 0.74], lid: 0, pupil: 0.42, roll: 0.36 },
  B: { k: [1.06, 0.98], ir: [0.62, 0.66], lid: 0.22, pupil: 0.42, roll: 0.45 },
  C: { k: [1.08, 1.06], ir: [0.7, 0.72], lid: 0, pupil: 0.3, roll: 0.36 },
};

const EYES = [{ x: -0.6, y: -1, w: 9.6, h: 11.2, o: -1 }, { x: 12.7, y: -1.8, w: 6.2, h: 10.4, o: 1 }];
function eye(P, clip, sp, e) {
  const S = STY[EYE.style] ?? STY.A;
  const IR = IRIS[EYE.style] ?? IRIS.A;
  const w = e.w * 0.5;
  if (sp.swirl) {
    const pts = [];
    for (let i = 0; i <= 26; i++) { const q = (i / 26) * TAU * 2.1; const k = i / 26; pts.push([e.x + Math.cos(q) * w * 0.95 * k, e.y + 0.4 + Math.sin(q) * w * 1.05 * k]); }
    P.stroke(cr(pts, false, 3), T.LASH, 1.25, { clip });
    return;
  }
  if (sp.joy) {
    P.stroke(cr([[e.x - w, e.y + 2.4], [e.x - w * 0.55, e.y - 1.2], [e.x, e.y - 2.5], [e.x + w * 0.55, e.y - 1.2], [e.x + w, e.y + 2.4]], false, 5), T.LASH, 1.6, { clip });
    return;
  }
  if (sp.tight) {
    const d = -e.o;
    P.stroke(cr([[e.x - d * w, e.y - 2.4], [e.x + d * w * 0.8, e.y + 0.6], [e.x - d * w, e.y + 3.2]], false, 2), T.LASH, 1.5, { clip });
    return;
  }
  if ((sp.close ?? 0) > 0.9) {
    P.stroke(cr([[e.x - w, e.y + 0.8], [e.x - w * 0.5, e.y + 2.8], [e.x, e.y + 3.4], [e.x + w * 0.5, e.y + 2.8], [e.x + w, e.y + 0.8]], false, 5), T.LASH, 1.5, { clip });
    return;
  }
  const g = eyeGeom('round', e.x, e.y, e.w * S.k[0], e.h * S.k[1], e.o, { lid: clamp(S.lid + (sp.lid ?? 0), 0, 0.95), close: 0, bot: sp.bot ?? 0 });
  const open = poly(cr([...g.top, ...g.bot.slice(1, -1)], true, 5));
  const W = [clip, open];
  P.detail(open, lin(0, e.y - e.h / 2, 0, e.y + e.h / 2, [[0, mixHex(T.WHITE, '#e0c8c4', 0.6)], [1, T.WHITE]]), { clip });
  const ia = irisAt(g, { look: (sp.look ?? [0, 0]).map((v) => v * S.roll) }, { r: S.ir, drop: 0.04 });
  const iris = ell(ia.x, ia.y, ia.rx, ia.ry);
  const WI = [...W, iris];
  P.detail(iris, lin(ia.x, ia.y - ia.ry, ia.x, ia.y + ia.ry, [[0, IR.dk], [0.42, IR.mid], [0.78, IR.base], [1, IR.lt]]), { clip: W });
  P.detail(ell(ia.x, ia.y + ia.ry * 0.58, ia.rx * 0.72, ia.ry * 0.34), rgba(IR.lt, 0.65), { clip: WI, blur: 0.8 });
  P.detail(ell(ia.x, ia.y, ia.rx * S.pupil, ia.ry * S.pupil), rgba(IR.ring, 0.95), { clip: WI, blur: 0.4 });
  P.detail(iris, 'rgba(0,0,0,0)', { clip: W, stroke: IR.ring, slw: 0.7 });
  P.detail(poly(ribbon(g.top, () => e.h * 0.2, { n: 1 })), rgba(IR.ring, 0.3), { clip: W, blur: 0.7 });
  const gx = ia.x + ia.rx * 0.26;
  const gy = ia.y - ia.ry * 0.36;
  if (EYE.style === 'C') {
    const st = [];
    for (let i = 0; i < 10; i++) { const q = -Math.PI / 2 + (i * Math.PI) / 5; const r = ia.ry * 0.36 * (i % 2 ? 0.55 : 1); st.push([gx + Math.cos(q) * r * 0.85, gy + Math.sin(q) * r]); }
    P.detail(poly(st), '#fffdf0', { clip: W });
  } else P.detail(ell(gx, gy, ia.rx * 0.34, ia.ry * 0.28, -0.3), '#ffffff', { clip: W });
  P.detail(ell(ia.x - ia.rx * 0.4, ia.y + ia.ry * 0.42, ia.rx * 0.17, ia.rx * 0.17), rgba('#ffffff', 0.92), { clip: W });
  // (welling up: a bright pool along the lower lid, about to spill)
  if (sp.tear) {
    P.detail(ell(e.x, e.y + e.h * 0.44, e.w * 0.46, e.h * 0.2), 'rgba(214,240,255,0.92)', { clip: W });
    P.detail(ell(e.x - e.w * 0.16, e.y + e.h * 0.36, 0.8, 0.8), '#ffffff', { clip: W });
  }
  P.detail(poly(ribbon(g.top, (u) => 0.7 + Math.sin(u * Math.PI) * 0.8, { n: 3, caps: false })), T.LASH);
}

// Its expressions: the eyes (look, lid, close), the brows (+ worried, - set), blush. (The mouth opens on the rig.)
const EXPR = {
  calm: { eye: { look: [0.2, 0.05] }, blush: 0.8 },
  blink: { eye: { close: 1 }, blush: 0.8 },
  happy: { eye: { joy: 1 }, blush: 1.2 },
  set: { eye: { look: [0.5, 0.15], lid: 0.2 }, brow: -1, blush: 0.7 },
  amazed: { eye: { look: [0.2, 0] }, brow: 1, blush: 1 },
  down: { eye: { look: [0.5, 0.8], lid: 0.05 }, blush: 0.8 },
  up: { eye: { look: [0.1, -0.8] }, brow: 0.6, blush: 0.8 },
  squeeze: { eye: { tight: 1 }, blush: 1 },
  bright: { eye: { look: [0.35, -0.15] }, brow: 0.5, blush: 1 },
  sad: { eye: { look: [0.4, 0.45], lid: 0, tear: 1 }, brow: 2.2, blush: 0.9 },
  dizzy: { eye: { swirl: 1 }, brow: 0.8, blush: 1 },
  ouch: { eye: { close: 1 }, brow: 1, blush: 0.9 },
};
export const FACES = Object.keys(EXPR);

// A cloud of curls round (x, y): `n` soft round lumps, `amp` how far each stands out.
export function curls(x, y, rx, ry, n, amp, a0 = 0) {
  const out = [];
  const N = n * 8;
  for (let i = 0; i < N; i++) {
    const q = (i / N) * Math.PI * 2;
    const k = 1 + amp * (Math.abs(Math.sin((q * n) / 2 + a0)) ** 0.8 - 0.5);
    out.push([x + Math.cos(q) * rx * k, y + Math.sin(q) * ry * k]);
  }
  return out;
}
// (a loose curl drawn in the coat: a little hook of a line)
const curl = (P, x, y, r, a, clip, c, w = 0.8) => {
  const pts = [];
  for (let i = 0; i <= 8; i++) { const q = a + (i / 8) * 4; const k = r * (1 - i * 0.055); pts.push([x + Math.cos(q) * k, y + Math.sin(q) * k]); }
  P.stroke(cr(pts, false, 3), c, w, { clip });
};

export function headPiece(name = 'calm') {
  const ex = EXPR[name] ?? EXPR.calm;
  return piece(`tp:head:${EYE.style}:${name}`, [-24, -34, 24, 24], (P) => {
    const { F } = T;
    const skull = poly(curls(0, 0.6, 16.6, 15.4, 13, 0.1, 0.4));
    const top = poly(curls(2, -13.6, 10.6, 7.6, 8, 0.16, 0.2));
    P.add(top, lin(0, -22, 0, -6, [[0, F.hi], [0.6, F.lt], [1, F.base]]));
    P.add(skull, lin(0, -14, 0, 16, [[0, F.lt], [0.55, F.base], [1, F.sh1]]));
    P.band(skull, cr([[-8, -14], [-16, -2], [-12, 11], [-1, 16]], false, 4), swell(7, 1), rgba(F.sh2, 0.5), { blur: 2.6 });
    P.glow(skull, 6, -7, 11, F.hi, 0.85);
    // the curls: under the topknot's edge and on the cheek, never over the eyes
    const line = rgba(F.sh2, 0.85);
    for (const [x, y, r, a] of [[-4.4, -14.2, 2.8, 2.6], [2.4, -16.6, 3, 2.9], [8.6, -14, 2.5, 3.4], [-11.4, 6.6, 2.5, 2], [-7.6, 11.4, 2.3, 1.6]]) curl(P, x, y, r, a, [], line);
    // the short fringe's shade on the forehead
    P.band(skull, cr([[-8, -8.4], [-2, -9.4], [4, -8.6], [10, -9.4], [15, -8]], false, 4), swell(2.6, 1.2), rgba(F.sh2, 0.42), { blur: 1.1 });
    for (const e of EYES) eye(P, skull, ex.eye ?? {}, e);
    // its brows: two soft cocoa spots, as a puppy has
    const b = ex.brow ?? 0;
    P.detail(ell(-1.4, -8.4 - Math.max(0, b) * 0.8, 2.5, 1.25, -0.12 - b * 0.28), rgba(T.EAR.lt, 0.85), { clip: skull });
    P.detail(ell(12.2, -9 - Math.max(0, b) * 0.8, 1.9, 1.15, 0.12 + b * 0.28), rgba(T.EAR.lt, 0.85), { clip: skull });
    P.detail(ell(-4.6, 7.8, 3.6, 2.1, 0.1), rgba(T.BLUSH, 0.5 * (ex.blush ?? 0.8)), { clip: skull, blur: 1.2 });
  }, { out: T.out, lw: LWD });
}

// The muzzle, short and round, out toward us and to the right: muddy at the tip where it digs, the nose on it.
function muzzlePiece() {
  return piece('tp:muzzle', [-6, -4, 26, 22], (P) => {
    const { F, MUD, NOSE, MOUTH } = T;
    const mz = poly(cr([[2.2, 8.4], [4.6, 4], [10, 1.6], [16, 2], [20, 5.2], [20.2, 9.6], [17, 12.4], [12.4, 12.6], [10.6, 12.2], [7, 13.4], [3.4, 12]], true, 6));
    P.add(mz, lin(0, 1, 0, 13, [[0, F.hi], [0.6, F.lt], [1, F.sh1]]));
    const mud = poly(cr([[10.4, 1.2], [9.8, 4.2], [11.2, 5.6], [11, 7.4], [13, 7.2], [14.4, 8.6], [16, 7.2], [18, 7.6], [19.2, 5.6], [19.6, 2], [16, -0.6]], true, 5));
    P.detail(mud, lin(0, 1, 0, 11, [[0, MUD.lt], [1, MUD.base]]), { clip: mz });
    P.detail(ell(7, 9.6, 0.8, 0.7), MUD.base, { clip: mz });
    P.detail(ell(6.2, 6.2, 0.55, 0.5), MUD.lt, { clip: mz });
    // (where it lies over the cheek: a thin soft line at its back and top)
    P.stroke(cr([[8.6, 1.9], [4.6, 4], [2.2, 8.4], [3.4, 12], [7, 13.4]], false, 5), rgba(F.sh2, 0.9), 0.75);
    // the mouth: down from the nose, then a smile each way
    P.stroke(cr([[14.8, 6.6], [14.4, 9.8], [12.6, 12], [9.4, 12.4], [6.4, 10.8]], false, 5), MOUTH.line, 1);
    P.stroke(cr([[14.4, 9.8], [16, 11.6], [18.6, 11]], false, 5), MOUTH.line, 1);
    const n = poly(cr([[11.6, 3.2], [13, 1.4], [16.6, 1.2], [18.6, 2.8], [17.6, 5.4], [15.2, 7], [12.8, 5.6]], true, 6));
    P.add(n, lin(0, 1, 0, 7, [[0, mixHex(NOSE.base, '#8a6068', 0.5)], [1, NOSE.base]]));
    P.detail(ell(15.8, 2.8, 1.5, 0.75, 0.1), rgba(NOSE.hi, 0.95), { clip: n });
  }, { out: T.out, lw: LWD });
}
// The lower jaw, under the muzzle: shut it's hidden; open, the mouth and the tongue show.
function jawPiece() {
  return piece('tp:jaw', [0, 4, 24, 24], (P) => {
    const j = poly(cr([[5.4, 9], [6.4, 14.4], [10.4, 17.2], [14.8, 16.6], [17.8, 13.4], [18, 9]], true, 6));
    P.add(j, T.F.base);
    const m = poly(cr([[6.8, 8], [7.6, 13.4], [10.8, 15.6], [14.4, 15.2], [16.6, 12.6], [17, 8]], true, 6));
    P.detail(m, T.MOUTH.inside, { clip: j });
    P.detail(ell(11.8, 14.4, 3.6, 2.8, -0.1), T.MOUTH.tongue, { clip: [j, m] });
  }, { out: T.out, lw: LWD });
}

// An ear, its root at the origin, hanging down: long and heavy, wavy-edged, cocoa.
export function earPiece(far) {
  return piece(`tp:ear:${far ? 'f' : 'n'}`, [-14, -8, 14, 32], (P) => {
    const { EAR } = T;
    const e = poly(cr([[-3.6, -2.4], [1, -4.6], [5.2, -2], [6.6, 4], [8.2, 9], [7.6, 13.4], [9, 18], [7, 22.6], [3.2, 25.6], [-1, 24.4], [-4.8, 25.2], [-7.6, 21], [-6.8, 16.6], [-8, 12.2], [-5.6, 7.4], [-5.4, 2.4]], true, 6));
    P.add(e, lin(-7, 0, 8, 22, far ? [[0, EAR.deep], [1, EAR.sh]] : [[0, EAR.sh], [0.5, EAR.base], [1, EAR.lt]]));
    if (far) return;
    P.band(e, cr([[-3.4, 0], [-5.6, 8], [-6.4, 16], [-3.6, 24]], false, 4), swell(4, 2), rgba(EAR.deep, 0.35), { blur: 1.8 });
    P.band(e, cr([[2.6, -2.6], [4.8, 4], [5.8, 10]], false, 4), swell(2.2, 0.6), rgba(EAR.hi, 0.9), { blur: 1 });
    for (const [x, y, r, a] of [[0.6, 9, 2.6, 2.6], [-2.6, 15.6, 2.4, 2], [3.6, 17, 2.6, 2.9], [0.2, 21.4, 2.1, 2.2]]) curl(P, x, y, r, a, [e], rgba(EAR.deep, 0.6), 0.75);
  }, { out: T.out, lw: LWD });
}

// Her gold mushroom, grown in its curls: a little chanterelle trumpet, its gills running down its stem.
export function shroomPiece() {
  return piece('tp:shroom', [-10, -18, 10, 6], (P) => {
    const { SHROOM } = T;
    // the stem, stout, and the cap over it: a wavy golden dome, its gills showing under the edge
    const st = poly(cr([[-3, 5], [-2.8, -1], [-4.4, -5.6], [4.4, -5.6], [2.8, -1], [3.2, 5]], true, 5));
    P.add(st, lin(-4, 0, 4, 0, [[0, SHROOM.sh], [0.5, SHROOM.lt], [1, SHROOM.hi]]));
    const gl = poly(cr([[-8.8, -6], [-4, -3.4], [0, -2.8], [4, -3.4], [8.8, -6], [0, -8]], true, 5));
    P.add(gl, SHROOM.sh);
    for (const x of [-5, -2.6, 0, 2.6, 5]) P.stroke([[x * 1.1, -7], [x * 0.6, -3]], rgba(SHROOM.line, 0.65), 0.6, { clip: gl });
    const cap = poly(cr([[-9.6, -5.8], [-9, -9.6], [-5, -13], [0, -14.2], [5, -13], [9, -9.6], [9.6, -5.8], [6.4, -4.8], [3.2, -6.2], [0, -5.2], [-3.2, -6.2], [-6.4, -4.8]], true, 5));
    P.add(cap, lin(0, -14, 0, -4.6, [[0, SHROOM.hi], [0.45, SHROOM.lt], [1, SHROOM.base]]));
    P.detail(ell(3, -11, 2.6, 1.2, 0.35), rgba('#ffffff', 0.8), { clip: cap, blur: 0.5 });
  }, { out: T.out, lw: LWD });
}

// The neckerchief: moss-green gingham, knotted behind, its point on the chest. Its origin the throat.
export function scarfPiece() {
  return piece('tp:scarf', [-18, -10, 18, 22], (P) => {
    const G = { lt: '#b9d694', base: '#8fb56c', sh: '#6a9152', deep: '#4f7442', white: '#fdf8e4' };
    const tri = poly(cr([[-11, -3], [-4, -0.6], [4, -0.8], [11.6, -4], [12, 0], [8.6, 7], [4.6, 13.4], [2.6, 14.8], [0.4, 13.2], [-5.4, 7], [-11, 1.6]], true, 5));
    P.add(tri, lin(0, -4, 0, 15, [[0, G.lt], [1, G.base]]));
    for (let i = -3; i <= 5; i++) {
      P.stroke([[i * 4.4 - 6, -8], [i * 4.4 + 2, 18]], rgba(G.white, 0.5), 1.5, { clip: tri });
      P.stroke([[-16, i * 4.4 + 2], [16, i * 4.4 - 2.4]], rgba(G.white, 0.5), 1.5, { clip: tri });
    }
    P.band(tri, cr([[-11, -2], [-3, 0.8], [5, 0.6], [12, -2.6]], false, 4), swell(2.4, 1.6), rgba(G.deep, 0.5), { blur: 1 });
  }, { out: T.out, lw: LWD });
}

// The rig calls these in its head frame, game px. `open` how far the mouth is open (0..1).
export function drawHeadArt(ctx, mode, flash = 0, { face = 'calm', open = 0 } = {}) {
  ctx.save();
  ctx.scale(FK, FK);
  // (a big one and a baby beside it, their feet down in the curls)
  for (const [x, y, q, k] of [[4.6, -19.4, 0.3, 0.5], [-2.6, -18.8, -0.16, 0.78]]) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(q);
    ctx.scale(k, k);
    drawPiece(ctx, shroomPiece(), mode, flash);
    ctx.restore();
  }
  drawPiece(ctx, headPiece(face), mode, flash);
  ctx.save();
  ctx.translate(0, -5.4 + clamp(open, 0, 1) * 6);
  drawPiece(ctx, jawPiece(), mode, flash);
  ctx.restore();
  drawPiece(ctx, muzzlePiece(), mode, flash);
  ctx.restore();
}
// (roots in the head's design units)
export const EAR_AT = { near: [-9.4, -9.6], far: [12.4, -10.6] };
export function drawEarArt(ctx, mode, flash, far, ang) {
  ctx.save();
  ctx.scale(FK, FK);
  ctx.translate(...EAR_AT[far ? 'far' : 'near']);
  ctx.rotate((far ? -0.3 : 0.26) + ang);
  if (far) ctx.scale(-0.8, 0.66);
  drawPiece(ctx, earPiece(far), mode, flash);
  ctx.restore();
}
