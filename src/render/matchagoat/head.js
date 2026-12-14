// The Matcha Goat Kid's head (2026-12-14, a new monster for the Tanuki Tea Terraces in the Tanuki Picker's slot): painted
// with the bosses' fine painting kit (render/bossart/kit.js) the way Chanterelle's and the Moon Moth's heads were; its face
// offered as styles on switches (EYE_STYLES, TOP_STYLES) for the player to pick from, drawn from this real head by the
// studio's `styles` sheet. Nothing past the head is built until they pick.
// Who it is: a little mountain goat that hops up the terraces nibbling the tea bushes, a picking basket on its back
// (it picks for itself: most of the harvest goes in its mouth). Soft matcha-green fur, a cream muzzle.
//   head   the goat kid base's own head shape (its skull and muzzle ellipses, base.js GOATKID.head), side on
//   eye    big and shiny; four designs on the EYE switch
//   top    what sits on its brow between the horns; three designs on the TOP switch
// Its design units: 1 unit = FK game px; the head's skull middle at the origin, y down, facing right (+x); one light
// from the upper right. The rig draws it in its head frame (base.js drawHead).
import { cr, poly, ribbon, swell, rgba, mixHex, lin, ell, piece, drawPiece, clamp, TAU } from '../bossart/kit.js';
import { eyeGeom, irisAt } from '../bossart/face.js';

// game px to one of its units (the base's skull radius, 7.2 px, over 16 units)
export const FK = 7.2 / 16;
const U = 1 / FK;
const LWD = 2 / FK;

export const T = {
  // (the soft ink, the base's own: the game's outline lifted halfway to a dusty rose)
  out: '#7f6982',
  // matcha fur: gloss, light, base, shade, deeper, deep (shading toward a cool olive, never grey)
  F: { hi: '#f6fbe6', lt: '#e4f0c8', base: '#cfe3ad', sh1: '#b6d295', sh2: '#9cbb80', deep: '#7f9d68' },
  // the cream muzzle
  M: { hi: '#fffdf6', base: '#fbf3de', sh: '#eadbbb' },
  NOSE: '#7a5a4c',
  MO: { line: '#5e4038', inside: '#8a3e4a', tongue: '#f59aa0' },
  LEAF: { dk: '#4f8a36', base: '#6fae4a', lt: '#a6d87a', vein: '#d6f0b0' },
  BLUSH: '#ff9e98',
  WHITE: '#fffaf4',
};

// ---------- The switches ----------
export const EYE_STYLES = {
  A: { label: 'A  button eyes: big glossy dark eyes, two round glints (the concept’s)' },
  B: { label: 'B  goat eyes: warm amber irises, a soft rounded bar of a pupil (a real goat’s, made cute)' },
  C: { label: 'C  full tummy: content half-lidded eyes, long lashes (it has been eating the harvest)' },
  D: { label: 'D  matcha sparkle: bright leaf-green irises, a tea-leaf-shaped glint' },
};
export const EYE = { style: 'B' };
export const TOP_STYLES = {
  A: { label: 'A  sprig: a fresh tea sprig tucked behind its horns (the concept’s)' },
  B: { label: 'B  forelock: a fluffy cream curl of a forelock tumbling over its brow' },
  C: { label: 'C  tea bud: one furled tea bud and its two leaves sprouting from its crown, like it grew there' },
};
export const TOP = { style: 'C' };

// ---------- The head's shape: the base's skull and muzzle ellipses (base units x U), outlined as one ----------
const ELL = [[0, 0, 7.2, 6.6, 0], [5.8, 2.6, 4.8, 3, 0.45], [8.8, 4.4, 2.3, 2.1, 0], [2.4, 4.2, 4.8, 2.8, 0.25], [7.4, 6.2, 1.7, 1.4, 0]]
  .map(([x, y, rx, ry, r]) => [x * U, y * U, rx * U, ry * U, r]);
const inside = (px, py) => ELL.some(([x, y, rx, ry, r]) => {
  const dx = px - x;
  const dy = py - y;
  const c = Math.cos(-r);
  const s = Math.sin(-r);
  const u = (dx * c - dy * s) / rx;
  const v = (dx * s + dy * c) / ry;
  return u * u + v * v <= 1;
});
// (the union's edge, found along rays from inside it: it is star-shaped round this point)
const HC = [6, 3];
const OUTLINE = (() => {
  const out = [];
  const N = 64;
  for (let i = 0; i < N; i++) {
    const th = (i / N) * TAU;
    let r = 40;
    while (r > 0 && !inside(HC[0] + Math.cos(th) * r, HC[1] + Math.sin(th) * r)) r -= 0.1;
    out.push([HC[0] + Math.cos(th) * r, HC[1] + Math.sin(th) * r]);
  }
  return out;
})();
// the muzzle (the cream): the snout ellipses grown a touch, clipped by the head
const MUZZLE = [[13.6, 6.6, 10.4, 7.4, 0.42], [19.6, 9.8, 5.4, 5, 0], [16.4, 13.4, 5, 4, 0]];

// each part's place, in units
const EYE_AT = { x: 6.4, y: -2.6, w: 10.2, h: 11.6, o: -1 };
const NOSE_AT = [21.4, 7.8];
const MOUTH_AT = [19.4, 13.6];
const BLUSH_AT = [9.6, 6.4];

// ---------- The eye designs ----------
const IRIS = {
  // dark button: deep olive-brown
  button: { ring: '#1a1610', dk: '#221d14', mid: '#2e2818', base: '#44391f', lt: '#8a7444', pupil: '#120f0a' },
  // amber, a goat's
  amber: { ring: '#5a3410', dk: '#8a5214', mid: '#c07a1e', base: '#e2a640', lt: '#ffe39a', pupil: '#24160a' },
  // sleepy tea-brown
  tea: { ring: '#33220f', dk: '#4c331a', mid: '#6c4a26', base: '#93683a', lt: '#d8b07a', pupil: '#1c120a' },
  // matcha green
  matcha: { ring: '#1e3a14', dk: '#2c5a1c', mid: '#3f8228', base: '#66ad3e', lt: '#c4ee8a', pupil: '#10200a' },
};
const STY = {
  A: { k: [1.06, 1.06], iris: 'button', ir: [0.62, 0.62], lid: 0, glint: 'two', lash: 0.8, pupil: null, mouth: 'w' },
  B: { k: [1, 1], iris: 'amber', ir: [0.5, 0.5], lid: 0.04, glint: 'small', lash: 0.9, pupil: 'bar', mouth: 'w' },
  C: { k: [1.02, 0.96], iris: 'tea', ir: [0.5, 0.52], lid: 0.3, glint: 'small', lash: 1.3, pupil: 'round', mouth: 'smile' },
  D: { k: [1, 1.02], iris: 'matcha', ir: [0.48, 0.5], lid: 0, glint: 'leaf', lash: 0.9, pupil: 'round', mouth: 'w' },
};

function eye(P, clip, e, S, sp) {
  const IR = IRIS[S.iris];
  const g = eyeGeom('round', e.x, e.y, e.w * S.k[0], e.h * S.k[1], e.o, { lid: clamp(S.lid + (sp.lid ?? 0), 0, 0.95), close: sp.close ?? 0, bot: sp.bot ?? 0 });
  if ((sp.close ?? 0) > 0.9) {
    P.stroke(cr(g.top, false, 4), T.out, 1.4, { clip });
    return g;
  }
  const open = poly(cr([...g.top, ...g.bot.slice(1, -1)], true, 5));
  const W = [clip, open];
  P.detail(open, lin(0, e.y - e.h / 2, 0, e.y + e.h / 2, [[0, mixHex(T.WHITE, '#d8dcc0', 0.5)], [1, T.WHITE]]), { clip });
  const ia = irisAt(g, { look: sp.look ?? [0, 0] }, { r: S.ir, drop: 0.04 });
  const iris = ell(ia.x, ia.y, ia.rx, ia.ry);
  const WI = [...W, iris];
  P.detail(iris, lin(ia.x, ia.y - ia.ry, ia.x, ia.y + ia.ry, [[0, IR.dk], [0.38, IR.mid], [0.74, IR.base], [1, IR.lt]]), { clip: W });
  P.detail(ell(ia.x, ia.y + ia.ry * 0.5, ia.rx * 0.78, ia.ry * 0.4), rgba(IR.lt, 0.65), { clip: WI, blur: 0.8 });
  for (let k = 0; k < 12; k++) {
    const an = (k / 12) * TAU + 0.3;
    const at = (r) => [ia.x + Math.cos(an) * ia.rx * r, ia.y + Math.sin(an) * ia.ry * r];
    P.stroke([at(0.52), at(0.88)], rgba(IR.lt, 0.12 + (Math.sin(an) > 0 ? 0.2 : 0)), 0.32, { clip: WI });
  }
  P.detail(iris, 'rgba(0,0,0,0)', { clip: WI, stroke: rgba(IR.ring, 0.6), slw: 1.8, blur: 0.5 });
  P.detail(iris, 'rgba(0,0,0,0)', { clip: W, stroke: IR.ring, slw: 0.7 });
  if (S.pupil === 'bar') {
    // a goat's bar of a pupil, made soft: a fat rounded lozenge across the iris
    P.detail(poly(ribbon(cr([[ia.x - ia.rx * 0.62, ia.y + 0.2], [ia.x, ia.y], [ia.x + ia.rx * 0.62, ia.y + 0.2]], false, 4), (u) => 2.4 * Math.sin(Math.PI * clamp(u, 0.08, 0.92)) ** 0.5, { n: 4 })), IR.pupil, { clip: W });
  } else if (S.pupil === 'round') {
    P.detail(ell(ia.x, ia.y + ia.ry * 0.02, ia.rx * 0.48, ia.ry * 0.5), IR.pupil, { clip: W });
  }
  P.detail(poly(ribbon(g.top, () => e.h * 0.24, { n: 1 })), rgba(IR.ring, 0.3), { clip: W, blur: 0.7 });
  const gx = ia.x + ia.rx * 0.3;
  const gy = ia.y - ia.ry * 0.38;
  if (S.glint === 'two') {
    P.detail(ell(gx, gy, ia.rx * 0.34, ia.ry * 0.3, -0.4), '#ffffff', { clip: W });
    P.detail(ell(ia.x - ia.rx * 0.36, ia.y + ia.ry * 0.42, ia.rx * 0.15, ia.rx * 0.15), rgba('#ffffff', 0.92), { clip: W });
  } else if (S.glint === 'leaf') {
    // a glint like a tea leaf: a pointed oval, a fine vein
    P.detail(poly(ribbon(cr([[gx - ia.rx * 0.3, gy + ia.ry * 0.16], [gx, gy], [gx + ia.rx * 0.28, gy - ia.ry * 0.2]], false, 4), (u) => 2.2 * Math.sin(Math.PI * u), { n: 4 })), '#ffffff', { clip: W });
    P.detail(ell(ia.x - ia.rx * 0.36, ia.y + ia.ry * 0.42, ia.rx * 0.12, ia.rx * 0.12), rgba('#ffffff', 0.85), { clip: W });
  } else {
    P.detail(ell(gx, gy + ia.ry * 0.1, ia.rx * 0.24, ia.ry * 0.2), '#ffffff', { clip: W });
    P.detail(ell(ia.x - ia.rx * 0.36, ia.y + ia.ry * 0.4, ia.rx * 0.11, ia.rx * 0.11), rgba('#ffffff', 0.8), { clip: W });
  }
  // the lid: a soft dark line, thicker at the outer (back) corner, a lash or three
  const N = g.top.length;
  P.detail(poly(ribbon(g.top, (u) => (0.5 + u * 0.7) * S.lash, { n: 3, caps: false })), '#2e2a20');
  const nl = S.lash > 1.2 ? 3 : 1;
  for (let i = 0; i < nl; i++) {
    const b = g.top[Math.max(0, N - 1 - i * 2)];
    P.detail(poly(ribbon([b, [b[0] + e.o * (1.3 + i * 0.1), b[1] - 0.7 - i * 0.5], [b[0] + e.o * (2.3 - i * 0.3), b[1] - 0.5 - i * 1.1]], (u) => 1.05 * (1 - u) + 0.05, { n: 5, caps: false })), '#2e2a20');
  }
  P.stroke(cr(g.bot.slice(1, -1), false, 4), rgba('#a8b890', 0.6), 0.5, { clip });
  return g;
}

// The mouth, under the nose at the muzzle's front (x, y its middle).
function mouthOf(P, clip, kind, x, y) {
  const { MO, LEAF } = T;
  if (kind === 'w') {
    // a small goat ":3", one curl back from the nose
    P.stroke(cr([[x + 1.6, y - 2.4], [x + 1.4, y - 0.4], [x, y + 0.6], [x - 1.4, y], [x - 2.4, y + 0.6], [x - 3.6, y - 0.2]], false, 4), MO.line, 0.85, { clip });
  } else if (kind === 'smile') {
    P.stroke(cr([[x + 1.6, y - 2.2], [x + 1, y - 0.2], [x - 1.4, y + 0.8], [x - 3.8, y - 0.2]], false, 4), MO.line, 0.85, { clip });
  } else if (kind === 'flat') {
    P.stroke(cr([[x + 1.6, y - 2.2], [x + 1.2, y - 0.2], [x - 1, y + 0.3], [x - 3.2, y + 0.2]], false, 4), MO.line, 0.85, { clip });
  } else if (kind === 'o') {
    const m = ell(x - 0.6, y + 0.4, 1.9, 2.2);
    P.detail(m, MO.inside, { clip });
    P.detail(ell(x - 0.6, y + 1.2, 1.3, 0.9), rgba(MO.tongue, 0.85), { clip: [clip, m] });
    P.detail(m, 'rgba(0,0,0,0)', { clip, stroke: MO.line, slw: 0.5 });
  } else if (kind === 'chew') {
    // munching: the mouth pushed to one side, a tea leaf poking out of it
    P.stroke(cr([[x + 1.6, y - 2.2], [x + 0.8, y - 0.1], [x - 1.6, y + 0.4], [x - 3, y - 0.4]], false, 4), MO.line, 0.85, { clip });
    const lf = poly(ribbon(cr([[x + 0.6, y + 0.2], [x + 3, y + 1.8], [x + 5.6, y + 2]], false, 4), (u) => 2.4 * Math.sin(Math.PI * u) ** 0.8, { n: 4 }));
    P.add(lf, LEAF.base, true, { lw: LWD * 0.6 });
    P.stroke(cr([[x + 0.8, y + 0.3], [x + 3, y + 1.6], [x + 5.2, y + 1.9]], false, 4), rgba(LEAF.vein, 0.8), 0.35);
  }
}

// A tea leaf on its own: a pointed oval from base b along angle an, length L, width W.
function leaf(P, b, an, L, W, tone = 'base') {
  const { LEAF } = T;
  const at = (s, n) => [b[0] + Math.cos(an) * s - Math.sin(an) * n, b[1] + Math.sin(an) * s + Math.cos(an) * n];
  const spine = cr([at(0, 0), at(L * 0.45, -W * 0.08), at(L, 0)], false, 5);
  const lf = poly(ribbon(spine, (u) => W * Math.sin(Math.PI * clamp(u, 0, 1)) ** 0.75 + 0.05, { n: 3 }));
  P.add(lf, lin(...at(0, -W), ...at(0, W), [[0, LEAF.lt], [0.55, LEAF[tone]], [1, LEAF.dk]]), true, { lw: LWD * 0.7 });
  P.stroke(spine.slice(1, -2), rgba(LEAF.vein, 0.85), 0.4, { clip: lf });
  for (const s of [0.3, 0.5, 0.7]) P.stroke([at(L * s, 0), at(L * (s + 0.1), -W * 0.5)], rgba(LEAF.vein, 0.5), 0.3, { clip: lf });
  P.glow(lf, ...at(L * 0.4, -W * 0.3), W * 0.8, LEAF.vein, 0.4);
}

// What sits on its brow, at its style.
function top(P, face, style) {
  const { F, M } = T;
  if (style === 'B') {
    // a fluffy cream forelock: three soft curls tumbling forward over the brow, between the horns
    for (const [x, y, r] of [[-3.6, -13.4, 4.4], [1.2, -14.6, 4.8], [5.8, -12.6, 4.2], [9, -9.4, 3.2]]) {
      const p = ell(x, y, r * 1.05, r);
      P.add(p, lin(0, y - r, 0, y + r, [[0, M.hi], [0.6, M.base], [1, M.sh]]), true, { lw: LWD * 0.8 });
      P.band(p, cr([[x - r, y + r * 0.3], [x, y + r * 0.95], [x + r, y + r * 0.3]], false, 4), swell(r * 0.5, 0.1), rgba(M.sh, 0.8), { blur: 0.9 });
      P.glow(p, x + r * 0.25, y - r * 0.35, r * 0.8, M.hi, 0.8);
      P.stroke(cr([[x - r * 0.45, y - r * 0.1], [x - r * 0.05, y + r * 0.4], [x + r * 0.45, y + r * 0.1], [x + r * 0.2, y - r * 0.25]], false, 4), rgba('#c9b48c', 0.7), 0.6);
    }
  } else if (style === 'C') {
    // one furled tea bud and its two first leaves, growing from its crown like a sprout
    const stem = cr([[-1, -13.6], [-1.6, -17.4], [-0.6, -20.6]], false, 4);
    P.add(poly(ribbon(stem, (u) => 1.2 - u * 0.4, { n: 2 })), T.LEAF.dk, true, { lw: LWD * 0.6 });
    leaf(P, [-1.4, -17], -2.6, 7.4, 2.6);
    leaf(P, [-1.2, -17.6], -0.5, 7, 2.5, 'lt');
    // the bud: a slim furled point, downy
    const bud = poly(ribbon(cr([[-0.6, -19.6], [-0.4, -23.4], [0.6, -26.4]], false, 4), (u) => 2 * Math.sin(Math.PI * clamp(u * 0.9 + 0.1, 0, 1)) ** 0.6, { n: 3 }));
    P.add(bud, lin(0, -26, 0, -19, [[0, T.LEAF.vein], [1, T.LEAF.lt]]), true, { lw: LWD * 0.7 });
    P.stroke(cr([[-0.2, -20], [0.2, -23], [0.6, -25.6]], false, 3), rgba('#ffffff', 0.7), 0.4, { clip: bud });
  } else {
    // a fresh tea sprig tucked behind the horns: two leaves and a bud, leaning back
    leaf(P, [-5.4, -11], -2.3, 11, 3.3);
    leaf(P, [-4.4, -12], -1.75, 10, 3, 'lt');
    const bud = poly(ribbon(cr([[-4.8, -11.6], [-5.8, -16], [-5.2, -20.6]], false, 4), (u) => 1.7 * Math.sin(Math.PI * clamp(u * 0.9 + 0.1, 0, 1)) ** 0.6, { n: 3 }));
    P.add(bud, lin(0, -20, 0, -11, [[0, T.LEAF.vein], [1, T.LEAF.lt]]), true, { lw: LWD * 0.7 });
  }
  void F;
  void face;
}

// Its expressions: eye (look, more lid, bot) or closed; mouth (the style's rest mouth if not named); blush.
const EXPR = {
  calm: { eye: { look: [0.15, 0] }, blush: 0.7 },
  blink: { eye: { close: 1 }, blush: 0.7 },
  // nibbling the harvest
  chew: { eye: { look: [0.1, 0.1], lid: 0.25 }, mouth: 'chew', blush: 1 },
  // head down for the charge: lids low, set on you
  focus: { eye: { look: [0.55, 0.1], lid: 0.22 }, mouth: 'flat', blush: 0.6 },
  // pronking for joy: eyes shut happy, mouth open
  happy: { eye: { close: 1 }, mouth: 'o', blush: 1.3 },
  // flicking leaves out of its basket: a cheeky look back, the ":3"
  cheeky: { eye: { look: [-0.35, -0.05], lid: 0.12 }, mouth: 'w', blush: 1.1 },
  ouch: { eye: { close: 1 }, mouth: 'o', blush: 0.8 },
};
export const FACES = Object.keys(EXPR);

// The head: the matcha fur, the cream muzzle, nose, eye, blush, mouth, its top; with expression name.
export function headPiece(name = 'calm') {
  const es = EYE.style;
  const ts = TOP.style;
  const S = STY[es] ?? STY.A;
  const ex = EXPR[name] ?? EXPR.calm;
  return piece(`mg:head:${es}:${ts}:${name}`, [-22, -30, 30, 24], (P) => {
    const { F, M } = T;
    const pts = cr(OUTLINE, true, 3);
    const face = poly(pts);
    P.add(face, lin(0, -15, 0, 16, [[0, F.lt], [0.5, F.base], [1, F.sh1]]));
    // the back of the head and under the jaw in shade, the crown lit
    P.band(face, cr([[-10, -11], [-16, -1], [-11, 11]], false, 4), swell(7, 0.6), rgba(F.sh2, 0.7), { blur: 3 });
    P.band(face, cr([[-6, 14], [4, 16], [12, 17]], false, 4), swell(3, 0.3), rgba(F.sh2, 0.55), { blur: 1.6 });
    P.glow(face, 3, -9, 10, F.hi, 0.9);
    // the cream muzzle, its own soft shading, the lit bridge
    const mz = new Path2D();
    for (const [x, y, rx, ry, r] of MUZZLE) mz.addPath(ell(x, y, rx, ry, r));
    P.detail(mz, lin(0, 1, 0, 19, [[0, M.hi], [0.6, M.base], [1, M.sh]]), { clip: face, blur: 0.6 });
    P.band(face, cr([[10, 14], [16, 17.4], [21, 15]], false, 4), swell(2.2, 0.3), rgba(M.sh, 0.8), { blur: 1.2 });
    P.glow(face, 16, 3.6, 5, M.hi, 0.9);
    // the nose: a small soft heart of a nose, a glint
    const [nx, ny] = NOSE_AT;
    P.detail(ell(nx, ny, 1.7, 1.2, 0.5), T.NOSE, { clip: face });
    P.detail(ell(nx + 0.4, ny - 0.4, 0.6, 0.35, 0.5), rgba('#ffffff', 0.6), { clip: face });
    // the eye
    eye(P, face, EYE_AT, S, ex.eye ?? {});
    // the blush
    P.detail(ell(BLUSH_AT[0], BLUSH_AT[1], 3.6, 2, 0.2), rgba(T.BLUSH, 0.5 * (ex.blush ?? 0.7)), { clip: face, blur: 1.3 });
    // the mouth
    mouthOf(P, face, ex.mouth ?? S.mouth, ...MOUTH_AT);
    // a rim of light along the forehead and down the bridge
    P.band(face, cr([[2, -14.4], [10, -9], [17, -1], [21, 4]], false, 4), swell(1.3, 0.1), rgba(F.hi, 0.85), { blur: 0.5 });
    // soft fur strands at the back of the head
    for (const ln of [[[-11, -8], [-13.6, -5.6], [-14.8, -3]], [[-12.4, 3], [-14, 5.4], [-14.2, 7.6]]]) P.stroke(cr(ln, false, 4), rgba(F.deep, 0.35), 0.5, { clip: face });
    top(P, face, ts);
  }, { out: T.out, lw: LWD });
}

// ---------- Drawing (the rig calls this in its head frame, game px) ----------
export function drawHeadArt(ctx, mode, flash = 0, name = 'calm') {
  ctx.save();
  ctx.scale(FK, FK);
  drawPiece(ctx, headPiece(name), mode, flash);
  ctx.restore();
}
