// The Moon Moth Bellringer's head (2026-12-14, a new monster for the Twilight Ruins in the Pangolin Sentry's slot): painted
// with the bosses' fine painting kit (render/bossart/kit.js) the way Chanterelle's and the Meerkat's heads were; its face
// offered as styles on switches (EYE_STYLES, FLUFF_STYLES) for the player to pick from, drawn from this real head by the
// stage's `styles` sheet. Nothing past the head is built until they pick.
// Who it is: the Moon Guard's bells were rung at dusk to call the watch. The guard is long gone, nobody told them; the
// moon moths that nest in the belfry took the job over and still ring their little handbells every dusk, very proud,
// a bit sleepy (dusk is early for a moth).
//   head   a round chibi puff of moth fuzz, cream, the back of it shaded lilac
//   eyes   big and shiny, a moth's; four designs on the EYE switch
//   fluff  the fuzz on top; three designs on the FLUFF switch
// Its design units: the head about 32 across, its middle at the origin, y down, facing right (+x), turned a little toward
// us; one light from the upper right. `q` turns it round to face us (0 three-quarter, 1 facing us), painted at a few
// steps and never cross-faded. The rig draws it at FK game px to a unit (base.js's head frame).
import { cr, poly, ribbon, swell, rgba, mixHex, lin, rad, ell, piece, drawPiece, lerp, clamp, TAU } from '../bossart/kit.js';
import { eyeGeom, irisAt, browLine } from '../bossart/face.js';

// game px to one of its units (the base's head radius, 6.4 x 1.3 px, over 16 units)
export const FK = (6.4 * 1.3) / 16;
// (its outline: the base's 2 px line, in its units)
const LWD = 2 / FK;

export const T = {
  // (the soft ink: the base's own lilac-brown)
  out: '#7f6982',
  // moon-cream fuzz: gloss, light, base, shade, deeper, deep (shading toward lilac, never grey)
  F: { hi: '#fffdf7', lt: '#fff6e6', base: '#f3ead9', sh1: '#e2d2da', sh2: '#cbb6d0', deep: '#a993b8' },
  // the lilac of its body and the back of its head
  L: { lt: '#e9e0f7', base: '#cdbfe6', sh: '#a996cf', dk: '#8c78b8' },
  MO: { line: '#6b4a63', inside: '#8a3e56', tongue: '#f59aa8' },
  BLUSH: '#ffa3b8',
  WHITE: '#fffaf6',
};

// ---------- The switches ----------
// Four face designs, each drawn in full in this head. The player picks one; the rest go.
export const EYE_STYLES = {
  A: { label: 'A  night eyes: huge glossy plum-black eyes, a scatter of starry glints (a moth’s, but cute)' },
  B: { label: 'B  moon eyes: big pale moon-silver irises, round dark pupils, a crescent glint' },
  C: { label: 'C  past bedtime: soft half-lidded violet eyes, long lashes (dusk is early for a moth)' },
  D: { label: 'D  bell-bright: round honey-gold eyes like its bell, a big round glint, little fuzz brows' },
};
export const EYE = { style: 'A' };
// Three tops of fuzz.
export const FLUFF_STYLES = {
  A: { label: 'A  puff: a smooth round puff, a soft fringe of fuzz round the back' },
  B: { label: 'B  fringe: a fluffy fringe of fuzz curls tumbling over its brow (a poodle moth’s)' },
  C: { label: 'C  curl: one swirled tuft on top, like a candle flame' },
};
export const FLUFF = { style: 'A' };

// ---------- The head's shapes at a turn q (0 three-quarter, 1 facing us) ----------
// the puff: round, a touch wider than tall; fuzzy bumps round the back and top only (the face's front kept smooth)
function puffPts(q) {
  const out = [];
  const N = 40;
  const cx = lerp(-0.4, 0, q);
  for (let i = 0; i < N; i++) {
    const th = (i / N) * TAU;
    // (where the fuzz shows: away from the face, which looks right; facing us, all round but the bottom)
    const faceSide = Math.cos(th) * (1 - q);
    const fuzz = clamp(0.5 - faceSide * 0.9, 0, 1) * (Math.sin(th) > 0.55 ? 0.3 : 1);
    const r = 16 + 0.95 * fuzz * Math.cos(th * 11 + 0.4);
    out.push([cx + Math.cos(th) * r * 1.03, -0.6 + Math.sin(th) * r * 0.97]);
  }
  return out;
}
// each eye's middle and size: the near one, or the far one (far); o its outward side (near: back, -1; far: +1)
const eyeAt = (q, far) => (far
  ? { x: lerp(11.4, 6.6, q), y: lerp(-0.6, -0.4, q), w: lerp(6.6, 10.4, q), h: lerp(11.6, 12.4, q), o: 1 }
  : { x: lerp(1.6, -6.6, q), y: lerp(-0.4, -0.4, q), w: lerp(11.2, 10.4, q), h: lerp(12.8, 12.4, q), o: -1 });

// ---------- The face designs ----------
const IRIS = {
  // plum-black night: almost all dark, a deep violet low in it
  night: { ring: '#160c22', dk: '#1e1230', mid: '#2c1a46', base: '#3e2862', lt: '#7a58b4', pupil: '#0e0818' },
  // moon-silver
  moon: { ring: '#4a4470', dk: '#6c6898', mid: '#9c9ac8', base: '#c8c8ea', lt: '#f4f2ff', pupil: '#221c3a' },
  // dusk violet
  dusk: { ring: '#2e1a4a', dk: '#43286c', mid: '#5f3c96', base: '#8460bc', lt: '#c8a8ee', pupil: '#1a0f2c' },
  // honey gold, the bell's
  honey: { ring: '#4a2a0c', dk: '#7a4612', mid: '#b0701c', base: '#dca23a', lt: '#ffe08a', pupil: '#24120a' },
};
const STY = {
  A: { fam: 'round', k: [1.08, 1.08], iris: 'night', ir: [0.62, 0.62], lid: 0, glint: 'stars', lash: 0.8, brow: null, mouth: 'w' },
  B: { fam: 'round', k: [1, 1.02], iris: 'moon', ir: [0.46, 0.48], lid: 0.02, glint: 'crescent', lash: 0.9, brow: null, mouth: 'w' },
  C: { fam: 'round', k: [1.02, 1], iris: 'dusk', ir: [0.48, 0.5], lid: 0.22, glint: 'small', lash: 1.3, brow: null, mouth: 'w' },
  D: { fam: 'round', k: [0.96, 0.98], iris: 'honey', ir: [0.44, 0.46], lid: 0, glint: 'big', lash: 0.8, brow: { up: 2.4, slant: -0.1, arch: 0.4 }, mouth: 'o' },
};

// An eye: the white's sliver, the iris and pupil, glints, the lid line, lashes. sp: { look, lid, close, bot }.
function eye(P, clip, e, S, sp) {
  const IR = IRIS[S.iris];
  const g = eyeGeom(S.fam, e.x, e.y, e.w * S.k[0], e.h * S.k[1], e.o, { lid: clamp(S.lid + (sp.lid ?? 0), 0, 0.95), close: sp.close ?? 0, bot: sp.bot ?? 0 });
  if ((sp.close ?? 0) > 0.9) {
    // shut: a soft happy arc, lashes at the outer end
    P.stroke(cr(g.top, false, 4), T.out, 1.3, { clip });
    return g;
  }
  const open = poly(cr([...g.top, ...g.bot.slice(1, -1)], true, 5));
  const W = [clip, open];
  P.detail(open, lin(0, e.y - e.h / 2, 0, e.y + e.h / 2, [[0, mixHex(T.WHITE, '#d8cce4', 0.5)], [1, T.WHITE]]), { clip });
  const ia = irisAt(g, { look: sp.look ?? [0, 0] }, { r: S.ir, drop: 0.04 });
  const iris = ell(ia.x, ia.y, ia.rx, ia.ry);
  const WI = [...W, iris];
  P.detail(iris, lin(ia.x, ia.y - ia.ry, ia.x, ia.y + ia.ry, [[0, IR.dk], [0.38, IR.mid], [0.74, IR.base], [1, IR.lt]]), { clip: W });
  // the glow low in the iris (light through the eye), fine streaks out from the pupil
  P.detail(ell(ia.x, ia.y + ia.ry * 0.5, ia.rx * 0.78, ia.ry * 0.4), rgba(IR.lt, 0.7), { clip: WI, blur: 0.8 });
  for (let k = 0; k < 12; k++) {
    const an = (k / 12) * TAU + 0.3;
    const at = (r) => [ia.x + Math.cos(an) * ia.rx * r, ia.y + Math.sin(an) * ia.ry * r];
    P.stroke([at(0.52), at(0.88)], rgba(IR.lt, 0.14 + (Math.sin(an) > 0 ? 0.2 : 0)), 0.32, { clip: WI });
  }
  P.detail(iris, 'rgba(0,0,0,0)', { clip: WI, stroke: rgba(IR.ring, 0.6), slw: 1.8, blur: 0.5 });
  P.detail(iris, 'rgba(0,0,0,0)', { clip: W, stroke: IR.ring, slw: 0.7 });
  if (S.iris !== 'night') P.detail(ell(ia.x, ia.y + ia.ry * 0.02, ia.rx * 0.5, ia.ry * 0.52), rad(ia.x, ia.y, ia.ry * 0.56, [[0, IR.pupil], [0.7, IR.pupil], [1, rgba(IR.dk, 0.7)]]), { clip: W });
  // the lid's shadow over the top of the eye
  P.detail(poly(ribbon(g.top, () => e.h * 0.24, { n: 1 })), rgba(IR.ring, 0.3), { clip: W, blur: 0.7 });
  // glints: one light from the upper right, the same on both eyes
  const gx = ia.x + ia.rx * 0.32;
  const gy = ia.y - ia.ry * 0.38;
  if (S.glint === 'stars') {
    // a big soft glint, a small one low, and a few tiny star points across the dark, like the night sky
    P.detail(ell(gx, gy, ia.rx * 0.3, ia.ry * 0.26, -0.5), '#ffffff', { clip: W });
    P.detail(ell(ia.x - ia.rx * 0.36, ia.y + ia.ry * 0.42, ia.rx * 0.13, ia.rx * 0.13), rgba('#ffffff', 0.9), { clip: W });
    for (const [dx, dy, r] of [[-0.42, -0.3, 0.06], [0.1, 0.26, 0.05], [0.5, 0.16, 0.045], [-0.1, -0.52, 0.04]]) P.detail(ell(ia.x + ia.rx * dx, ia.y + ia.ry * dy, ia.rx * r, ia.rx * r), rgba('#fff3c0', 0.85), { clip: W });
  } else if (S.glint === 'crescent') {
    // a little crescent moon for a glint
    const c = ell(gx, gy, ia.rx * 0.32, ia.ry * 0.3);
    const bite = ell(gx + ia.rx * 0.16, gy - ia.ry * 0.1, ia.rx * 0.27, ia.ry * 0.26);
    const m = new Path2D();
    m.addPath(c);
    m.addPath(bite);
    P.add(m, '#ffffff', false, { clip: W, rule: 'evenodd' });
    P.detail(ell(ia.x - ia.rx * 0.36, ia.y + ia.ry * 0.42, ia.rx * 0.12, ia.rx * 0.12), rgba('#ffffff', 0.85), { clip: W });
  } else if (S.glint === 'big') {
    P.detail(ell(gx - ia.rx * 0.04, gy + ia.ry * 0.02, ia.rx * 0.36, ia.ry * 0.34), '#ffffff', { clip: W });
    P.detail(ell(ia.x - ia.rx * 0.38, ia.y + ia.ry * 0.4, ia.rx * 0.14, ia.rx * 0.14), rgba('#ffffff', 0.9), { clip: W });
  } else {
    P.detail(ell(gx, gy + ia.ry * 0.14, ia.rx * 0.22, ia.ry * 0.18), '#ffffff', { clip: W });
    P.detail(ell(ia.x - ia.rx * 0.36, ia.y + ia.ry * 0.4, ia.rx * 0.1, ia.rx * 0.1), rgba('#ffffff', 0.75), { clip: W });
  }
  // the top lid: a soft dark line, thicker at the outer corner, its lashes (a few soft flicks)
  const N = g.top.length;
  P.detail(poly(ribbon(g.top, (u) => (0.5 + u * 0.7) * S.lash, { n: 3, caps: false })), '#3a2848');
  const oc = g.top[N - 1];
  const nl = S.lash > 1.2 ? 3 : 1;
  for (let i = 0; i < nl; i++) {
    const b = g.top[Math.max(0, N - 1 - i * 2)];
    P.detail(poly(ribbon([b, [b[0] + e.o * (1.3 + i * 0.1), b[1] - 0.7 - i * 0.5], [b[0] + e.o * (2.3 - i * 0.3), b[1] - 0.5 - i * 1.1]], (u) => 1.05 * (1 - u) + 0.05, { n: 5, caps: false })), '#3a2848');
  }
  void oc;
  // the bottom rim, soft
  P.stroke(cr(g.bot.slice(1, -1), false, 4), rgba('#c8aac8', 0.6), 0.5, { clip });
  return g;
}

// A fuzz brow: a soft little tuft over the eye (style D).
function brow(P, clip, e, B) {
  const pts = browLine(e.x - e.o * e.w * 0.06, e.y - e.h / 2 - B.up + 0.4, e.w * 0.72, e.o, B.slant, B.arch);
  const w = (u) => 2.6 * Math.sin(Math.PI * clamp(u * 0.9 + 0.05, 0, 1)) ** 0.7 + 0.2;
  P.band(clip, pts.map(([px, py]) => [px, py + 1]), (u) => w(u) * 0.8, rgba(T.F.sh2, 0.6), { blur: 0.6, n: 4 });
  P.band(clip, pts, w, T.F.lt, { blur: 0.2, n: 4 });
}

// The mouth: small, under the eyes toward the front (x, y its middle).
function mouthOf(P, clip, kind, x, y, q) {
  const { MO } = T;
  const s = lerp(1.6, 2, q);
  if (kind === 'w') {
    P.stroke(cr([[x - s * 1.1, y - 0.2], [x - s * 0.55, y + 0.9], [x, y], [x + s * 0.55, y + 0.9], [x + s * 1.1, y - 0.2]], false, 4), MO.line, 0.85, { clip });
  } else if (kind === 'flat') {
    P.stroke(cr([[x - s * 0.9, y + 0.3], [x, y + 0.7], [x + s * 0.9, y + 0.2]], false, 4), MO.line, 0.85, { clip });
  } else if (kind === 'o') {
    const m = ell(x, y + 0.7, s * 0.6, s * 0.72);
    P.detail(m, MO.inside, { clip });
    P.detail(ell(x, y + 1.2, s * 0.4, s * 0.3), rgba(MO.tongue, 0.85), { clip: [clip, m] });
    P.detail(m, 'rgba(0,0,0,0)', { clip, stroke: MO.line, slw: 0.5 });
  }
}

// The fuzz on top, at its style.
function fluff(P, face, style, q) {
  const { F, L } = T;
  const cx = lerp(-0.4, 0, q);
  const top = -16.4;
  const fur = (y0, y1) => lin(0, y0, 0, y1, [[0, F.hi], [0.5, F.lt], [1, F.base]]);
  if (style === 'B') {
    // a fringe of soft curls tumbling over the brow: five round puffs, the front ones lower, each with a soft curl line
    const puffs = q < 0.5
      ? [[cx - 10, top + 4.6, 5], [cx - 4, top + 2.4, 5.6], [cx + 2.4, top + 3.6, 5.4], [cx + 7.8, top + 6.8, 4.6], [cx + 11.4, top + 10.8, 3.6]]
      : [[cx - 10, top + 5.4, 4], [cx - 5.4, top + 2.6, 4.6], [cx, top + 1.8, 4.8], [cx + 5.4, top + 2.6, 4.6], [cx + 10, top + 5.4, 4]];
    for (const [x, y, r] of puffs) {
      const p = ell(x, y, r * 1.05, r);
      P.add(p, fur(y - r, y + r), true, { lw: LWD * 0.8 });
      P.band(p, cr([[x - r, y + r * 0.3], [x, y + r * 0.95], [x + r, y + r * 0.3]], false, 4), swell(r * 0.5, 0.1), rgba(F.sh2, 0.75), { blur: 0.9 });
      P.glow(p, x + r * 0.25, y - r * 0.35, r * 0.8, F.hi, 0.8);
      P.stroke(cr([[x - r * 0.45, y - r * 0.1], [x - r * 0.05, y + r * 0.4], [x + r * 0.45, y + r * 0.1], [x + r * 0.2, y - r * 0.25]], false, 4), rgba(L.sh, 0.7), 0.6);
    }
  } else if (style === 'C') {
    // one swirled tuft on top, leaning back, its tip curling over like a candle flame
    const line = q < 0.5 ? [[cx + 3, top + 5], [cx + 1, top - 1.4], [cx - 3.4, top - 6.4], [cx - 2.6, top - 10.6], [cx + 1.6, top - 11.4], [cx + 3.2, top - 8.6]] : [[cx, top + 5], [cx - 0.6, top - 1.4], [cx - 3.6, top - 6.4], [cx - 2.4, top - 10.6], [cx + 1.6, top - 11.4], [cx + 3, top - 8.6]];
    const w = (u) => 9 * (u < 0.15 ? 0.8 + u : (1 - u) ** 0.9) + 0.2;
    const lk = poly(ribbon(cr(line, false, 6), w, { n: 2 }));
    P.add(lk, lin(0, top - 9, 0, top + 4, [[0, F.hi], [0.6, F.lt], [1, F.base]]), true, { lw: LWD * 0.8 });
    P.band(lk, cr(line.slice(1), false, 4), (u) => 1.6 * Math.sin(Math.PI * u), rgba(F.hi, 0.9), { blur: 0.3 });
    P.band(lk, cr(line.slice(0, 4).map(([x, y]) => [x - 2.4, y + 0.6]), false, 4), swell(2.6, 0.1), rgba(L.sh, 0.5), { blur: 0.8 });
    // a couple of small tufts at its foot
    for (const [x, y, a] of [[cx - 5, top + 3.4, -1], [cx + 5.4, top + 4, 1]]) P.add(poly(ribbon(cr([[x, y + 2], [x + a * 0.6, y - 1], [x + a * 2, y - 2.4]], false, 4), (u) => 2.6 * (1 - u) + 0.08, { n: 2 })), F.lt, true, { lw: LWD * 0.8 });
  } else {
    // a smooth round puff: the fuzz's own bumps (in the outline) and a few soft locks drawn into the back of it
    const locks = q < 0.5 ? [[[cx - 11, top + 6], [cx - 14, top + 6.6], [cx - 16.4, top + 8.6]], [[cx - 6, top + 2.4], [cx - 9.6, top + 2.2], [cx - 12, top + 3.6]]] : [[[cx - 7, top + 3], [cx - 10, top + 3.4], [cx - 12, top + 5]], [[cx + 7, top + 3], [cx + 10, top + 3.4], [cx + 12, top + 5]]];
    for (const ln of locks) P.stroke(cr(ln, false, 4), rgba(F.sh2, 0.65), 0.6, { clip: face });
  }
  void L;
}

// Its expressions: eye (look, more lid, bot) or closed; mouth (the style's rest mouth if not named); blush.
const EXPR = {
  calm: { eye: { look: [0.12, -0.02] }, blush: 0.7 },
  lid: { eye: { look: [0.12, 0.05], lid: 0.3 }, blush: 0.7 },
  blink: { eye: { close: 1 }, blush: 0.7 },
  // In a fight. Winding up, set on you: lids lowered a touch, a firm little mouth
  focus: { eye: { look: [0.5, 0.06], lid: 0.2 }, mouth: 'flat', blush: 0.6 },
  // ringing its bell: eyes shut in bliss, singing "o"
  ring: { eye: { close: 1 }, mouth: 'o', blush: 1 },
  // pleased with itself: eyes shut happy, the wavy smile
  proud: { eye: { close: 1 }, mouth: 'w', blush: 1.2 },
  // drawing a breath before the dust: eyes wide, cheeks pink
  puff: { eye: { look: [0.4, -0.1], lid: -0.1 }, mouth: 'flat', blush: 1.3 },
  // shaking the dust out: eyes ahead, a little "o"
  blow: { eye: { look: [0.55, 0], lid: 0.08 }, mouth: 'o', blush: 1 },
  // a blow lands: eyes screwed shut, "o"
  ouch: { eye: { close: 1 }, mouth: 'o', blush: 0.8 },
};
export const FACES = Object.keys(EXPR);
export const qf = (f, n = 8) => Math.round(clamp(f, 0, 1) * n) / n;

// The head: the puff, its lilac shading, eyes, blush, mouth, the fuzz on top; at turn q, expression name.
export function headPiece(name = 'calm', q = 0) {
  const es = EYE.style;
  const fs = FLUFF.style;
  const S = STY[es] ?? STY.A;
  const ex = EXPR[name] ?? EXPR.calm;
  return piece(`bm:head:${es}:${fs}:${name}:${q}`, [-26, -30, 26, 22], (P) => {
    const { F, L } = T;
    const pts = cr(puffPts(q), true, 3);
    const face = poly(pts);
    P.add(face, lin(0, -17, 0, 16, [[0, F.lt], [0.5, F.base], [1, F.sh1]]));
    // the back of the head shading to lilac (facing right; facing us, both sides a little)
    P.band(face, cr([[-12, -10], [-16.4, -1], [-13, 10]], false, 4), swell(lerp(9, 5, q), 0.6), rgba(L.base, lerp(0.75, 0.4, q)), { blur: 3.2 });
    if (q > 0) P.band(face, cr([[12, -10], [16.4, -1], [13, 10]], false, 4), swell(5, 0.6), rgba(L.base, 0.4 * q), { blur: 3.2 });
    // under the chin in shade, the crown lit
    P.band(face, cr([[-10, 12], [0, 15.6], [10, 12.6]], false, 4), swell(3, 0.3), rgba(F.sh2, 0.6), { blur: 1.6 });
    P.glow(face, lerp(5, 2, q), -9, 10, F.hi, 0.9);
    // the face's soft pale mask round the eyes (moon-cream, a touch brighter)
    P.detail(ell(lerp(6.4, 0, q), 1.2, lerp(9.6, 13, q), 9.6), rgba(F.hi, 0.7), { clip: face, blur: 2.2 });
    // the eyes, far first
    const ey = ex.eye ?? {};
    for (const far of [true, false]) {
      const e = eyeAt(q, far);
      eye(P, face, e, S, { ...ey, look: [(ey.look?.[0] ?? 0.1) * (1 - q), ey.look?.[1] ?? 0] });
      if (S.brow) brow(P, face, e, S.brow);
    }
    // blush under each eye
    const bl = ex.blush ?? 0.7;
    P.detail(ell(lerp(1.4, -7.4, q), 8.4, 3.4, 1.9), rgba(T.BLUSH, 0.5 * bl), { clip: face, blur: 1.3 });
    P.detail(ell(lerp(13.4, 7.4, q), 8, lerp(1.8, 3.4, q), 1.8), rgba(T.BLUSH, 0.45 * bl), { clip: face, blur: 1.3 });
    // the mouth
    mouthOf(P, face, ex.mouth ?? S.mouth, lerp(8.6, 0, q), 8.4, q);
    // a rim of light down the lit side
    if (q < 1) P.band(face, cr([[7, -14], [13, -9], [15.6, -2]], false, 4), swell(1.4, 0.1), rgba(F.hi, 0.9 * (1 - q)), { blur: 0.5 });
    // soft fuzz strands round the back
    const strands = q < 0.5
      ? [[[-12, -9], [-14, -6.6], [-14.8, -4]], [[-13.4, 2], [-15, 4.4], [-15.2, 6.6]], [[-8, -13], [-10.6, -11.6], [-12.4, -9.8]]]
      : [[[-12, -9], [-14, -6.6], [-14.8, -4]], [[12, -9], [14, -6.6], [14.8, -4]]];
    for (const ln of strands) P.stroke(cr(ln, false, 4), rgba(L.sh, 0.35), 0.5, { clip: face });
    fluff(P, face, fs, q);
  }, { out: T.out, lw: LWD });
}

// ---------- Drawing (the rig calls this in its head frame, game px) ----------
export function drawHeadArt(ctx, mode, flash = 0, name = 'calm', f = 0) {
  ctx.save();
  ctx.scale(FK, FK);
  drawPiece(ctx, headPiece(name, qf(f)), mode, flash);
  ctx.restore();
}
