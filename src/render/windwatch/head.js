// The Windwatch Meerkat's head (2026-12-12, remade from scratch for Windy Canyon, the Manticore Cub's place): painted
// with the bosses' fine painting kit (render/bossart/kit.js) the way Lady Fubuki's and the Glass Snail's heads were; its
// face offered as styles on switches (EYE_STYLES, HAIR_STYLES) for the player to pick from, drawn from this real head
// by the stage's `styles` sheet. Nothing past the head and body is built until they pick.
// Who it is: one of the canyon's wind lookouts. Windy Canyon was the island's windiest spot until the wind stopped;
// the meerkats still stand watch on every ledge, up on their toes, for a wind that never comes, a paper pinwheel
// tucked in the scarf to catch the first breath of it. Earnest, a bit sunburnt, very sure it'll be today.
//   head   a round chibi skull, a short pointed muzzle with a dark nose; sand fur, a darker cap on the crown, the
//          muzzle, cheeks and brows cream
//   mask   the meerkat's dark eye patches, soft cocoa (never black), running down and out toward the jaw
//   eyes   big and shiny inside the masks; four designs on the EYE switch
//   crown  the fur on top; three designs on the HAIR switch
//   ears   small dark half-moons low on the sides of the head, on their own springs (earPiece)
// Its design units: the skull about 34 across, its middle near the origin, y down, facing right (+x), turned a little
// toward us; one light from the upper right. `q` turns it round to face us (0 three-quarter, 1 facing us), painted at
// a few steps and never cross-faded. The rig draws it at FK game px to a unit (base.js's head frame).
import { cr, poly, ribbon, swell, rgba, mixHex, lin, rad, ell, piece, drawPiece, lerp, clamp, TAU } from '../bossart/kit.js';
import { eyeGeom, irisAt, browLine } from '../bossart/face.js';

// game px to one of its units (the skull about 16 px across: a chibi's big head)
export const FK = 0.4;
// (its outline: the base's 2 px line, in its units)
const LWD = 2 / FK;

export const T = {
  // (the soft ink: the fur's own deep grey-brown, never near-black)
  out: '#7a6150',
  // sun-bleached grey sand fur (cooler than the honey cast, and it stands off the peach canyon): gloss, light, base,
  // shade, deeper shade, deep; the darker cap on the crown
  F: { hi: '#fbf5ea', lt: '#efe3cc', base: '#ddcaa6', sh1: '#c6ae88', sh2: '#ab926e', deep: '#866e54', cap: '#b9a07e', capDk: '#9a8164' },
  // cream: the muzzle, cheeks and brows (a silvery cream)
  CR: { hi: '#fffefa', base: '#f8f1e2', sh: '#e9dcc4', sh2: '#d9c7a8' },
  // the mask: soft dark umber, a touch cooler than cocoa
  M: { lt: '#6e5a50', base: '#4e3e37', dk: '#372b26' },
  NOSE: { base: '#4f3530', lt: '#9a7a70', hi: '#e8d6cc' },
  EAR: { rim: '#5c4a40', base: '#776358', inside: '#b39c8a', deep: '#41342d' },
  MO: { line: '#6a4234', inside: '#83343c', tongue: '#f08e96', tooth: '#fffaf2' },
  BLUSH: '#ff9c8c',
  WHITE: '#fffaf0',
};

// ---------- The switches ----------
// Four face designs (eyes, masks, brows), each drawn in full in this head. The player picks one; the rest go.
export const EYE_STYLES = {
  A: { label: 'A  lookout: big round shiny dark eyes, two bright glints, the classic teardrop masks' },
  B: { label: 'B  squint: amber eyes narrowed at the horizon, sleek swept-back masks like sunglasses' },
  C: { label: 'C  sky-eyed: sky-blue eyes (the sky it watches), a pale ring inside round soft masks' },
  D: { label: 'D  weary watch: heavy lids, dark eyes, long drooping masks: ten years on duty' },
};
export const EYE = { style: 'D' };
// Three crowns of fur.
export const HAIR_STYLES = {
  A: { label: 'A  sleek: a smooth darker cap, a few soft flicks at the back' },
  B: { label: 'B  last gust: a cowlick swept back, still set from the last day the wind blew' },
  C: { label: 'C  tuft: a little upright tuft on top, the lookout’s antenna' },
};
export const HAIR = { style: 'A' };

// ---------- The head's shapes at a turn q (0 three-quarter, 1 facing us) ----------
const L2 = (a, b, q) => [lerp(a[0], b[0], q), lerp(a[1], b[1], q)];
const LP = (A, B, q) => A.map((p, i) => L2(p, B[i], q));
// (every outlined face shape wound clockwise like the skull's ellipse, so their union clips as one face: shapes
// wound the other way cancel where they overlap and that part of the face drops out of every clip)
const cw = (pts) => {
  let s = 0;
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % pts.length];
    s += a[0] * b[1] - b[0] * a[1];
  }
  return s < 0 ? pts.slice().reverse() : pts;
};
// the skull: a round chibi skull, a touch wider than tall
const skullOf = (q) => ({ x: lerp(-0.6, 0, q), y: -2.4, rx: 16.6, ry: 14.8 });
// the lower face: soft full cheeks and the jaw, low, melting into the skull
const CHEEK0 = [[-13.6, 2.4], [-15.4, 7.2], [-12.4, 11.6], [-6.4, 14], [0.8, 14.6], [7.4, 13.4], [12.4, 10.6], [15.2, 6.6], [14.4, 2.2], [0, 0.6]];
const CHEEK1 = [[-14.4, 1.8], [-16, 6.8], [-13.4, 11.4], [-7.4, 13.8], [0, 14.4], [7.4, 13.8], [13.4, 11.4], [16, 6.8], [14.4, 1.8], [0, 0.6]];
const cheekOf = (q) => cw(LP(CHEEK0, CHEEK1, q));
// the snout: short and pointed, under the eyes, out to the right and a touch down; seen end-on facing us
const MUZ0 = [[6.2, 2.4], [10.8, 2.2], [15.2, 2.8], [18.4, 3.8], [19.8, 5.6], [18.6, 7.6], [15.4, 8.8], [11, 9.6], [6.6, 9.8], [4.4, 7.6], [4.6, 3.8]];
const MUZ1 = [[-4.4, 2.4], [-1.5, 1.9], [1.5, 1.9], [4.4, 2.4], [6.1, 5], [5.7, 8.2], [3.3, 10.2], [0, 10.8], [-3.3, 10.2], [-5.7, 8.2], [-6.1, 5]];
const muzzleOf = (q) => cw(LP(MUZ0, MUZ1, q));
const noseAt = (q) => ({ x: lerp(18.9, 0, q), y: lerp(4.6, 4.4, q), w: lerp(4, 5.2, q), h: lerp(3, 3.6, q) });
// each eye's middle and size: the near one, or the far one (far); o its outward side (near: back, -1; far: +1)
const eyeAt = (q, far) => (far ? { x: lerp(9.6, 7, q), y: lerp(-3.4, -2.8, q), w: lerp(8.6, 11, q), h: lerp(11.6, 12, q), o: 1 } : { x: lerp(-3.2, -7, q), y: lerp(-2.8, -2.8, q), w: lerp(11.4, 11, q), h: lerp(12.2, 12, q), o: -1 });
// (everything but the snout: the masks and the far eye go behind its bridge)
const OFF_SNOUT = (q) => {
  const p = new Path2D();
  p.moveTo(-60, -60);
  p.lineTo(60, -60);
  p.lineTo(60, 60);
  p.lineTo(-60, 60);
  p.closePath();
  cr(muzzleOf(q), true, 5).slice().reverse().forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y)));
  p.closePath();
  return p;
};

// ---------- The face designs ----------
// Each: the eye's family and size, its iris (colours, size), glints, lid, mask (how wide, how far its tail runs down
// and out, how far back it sweeps), brows (how high, slant, arch) and its rest mouth.
const IRIS = {
  // dark chestnut, warm at the bottom
  dark: { ring: '#22120c', dk: '#3a2016', mid: '#5a321e', base: '#784426', lt: '#b67640', pupil: '#140905' },
  // amber caramel
  amber: { ring: '#3a1e0c', dk: '#6a3412', mid: '#a0561c', base: '#d08a34', lt: '#f6c46c', pupil: '#1c0d05' },
  // the sky it watches
  sky: { ring: '#284a76', dk: '#3a6aa4', mid: '#5896d2', base: '#86c0ee', lt: '#d6f0ff', pupil: '#1a2844' },
  // espresso
  espresso: { ring: '#1a0e09', dk: '#2c1a11', mid: '#46291a', base: '#5e3c28', lt: '#8e5e3a', pupil: '#120805' },
};
const STY = {
  A: { fam: 'round', k: [1, 1], iris: 'dark', ir: [0.45, 0.48], lid: 0.02, glint: 'two', mask: { pad: 2.2, tail: [2.4, 6.4], sweep: 0, w: 1 }, brow: { up: 1.2, slant: -0.12, arch: 0.4 }, ring: 0, lash: 0.9, mouth: 'w' },
  B: { fam: 'almond', k: [1.06, 0.9], iris: 'amber', ir: [0.42, 0.5], lid: 0.3, glint: 'one', mask: { pad: 1.2, tail: [3.2, 2.8], sweep: 1.8, w: 0.86 }, brow: { up: 0.8, slant: -0.08, arch: 0.25 }, ring: 0, lash: 1.2, mouth: 'smirk' },
  C: { fam: 'round', k: [1.02, 1.06], iris: 'sky', ir: [0.42, 0.45], lid: 0, glint: 'cloud', mask: { pad: 2.8, tail: [1, 3.6], sweep: 0, w: 1.04 }, brow: { up: 2.2, slant: -0.3, arch: 0.5 }, ring: 1, lash: 0.7, mouth: 'o' },
  D: { fam: 'sleepy', k: [1, 1], iris: 'espresso', ir: [0.44, 0.48], lid: 0.2, glint: 'small', mask: { pad: 1.6, tail: [0.6, 7], sweep: -0.4, w: 0.9 }, brow: { up: -0.4, slant: 0.02, arch: 0.05 }, ring: 0, lash: 1, mouth: 'flat' },
};

// The mask round an eye: soft dark cocoa, round the eye with `pad` to spare, its tail running down and out (tail [out,
// down]), swept back toward the ear by `sweep`; a smooth closed curve.
function maskPts(e, M) {
  const { x, y, w, h, o } = e;
  const p = M.pad * M.w;
  const hw = w / 2 + p;
  const hh = h / 2 + p;
  return cr([
    [x - o * hw * 0.62, y - hh * 0.86],
    [x + o * hw * 0.3, y - hh * 0.98],
    [x + o * (hw * 0.96 + M.sweep * 0.7), y - hh * 0.5 - M.sweep * 0.25],
    [x + o * (hw * 1.06 + M.sweep), y + hh * 0.08],
    [x + o * (hw * 0.62 + M.tail[0]), y + hh * 0.62 + M.tail[1] * 0.55],
    [x + o * (hw * 0.32 + M.tail[0] * 0.9), y + hh * 0.66 + M.tail[1]],
    [x - o * hw * 0.2, y + hh * 0.86],
    [x - o * hw * 0.86, y + hh * 0.42],
    [x - o * hw * 1.02, y - hh * 0.16],
  ], true, 6);
}

// An eye painted inside its mask: the white's sliver, the iris and pupil, glints, the lid line and a soft lower rim.
// sp: { look [x, y], lid (more lid), close (0..1 a blink) }.
function eye(P, clipFace, e, S, sp) {
  const IR = IRIS[S.iris];
  const g = eyeGeom(S.fam, e.x, e.y, e.w * S.k[0], e.h * S.k[1], e.o, { lid: clamp(S.lid + (sp.lid ?? 0), 0, 0.95), close: sp.close ?? 0, bot: sp.bot ?? 0 });
  const open = poly(cr([...g.top, ...g.bot.slice(1, -1)], true, 5));
  const CF = [].concat(clipFace);
  const W = [...CF, open];
  // (the white: only a warm sliver shows round the iris)
  P.detail(open, lin(0, e.y - e.h / 2, 0, e.y + e.h / 2, [[0, mixHex(T.WHITE, '#e8d6c0', 0.4)], [1, T.WHITE]]), { clip: clipFace });
  const ia = irisAt(g, { look: sp.look ?? [0, 0] }, { r: S.ir, drop: 0.04 });
  const iris = ell(ia.x, ia.y, ia.rx, ia.ry);
  const WI = [...W, iris];
  P.detail(iris, lin(ia.x, ia.y - ia.ry, ia.x, ia.y + ia.ry, [[0, IR.dk], [0.34, IR.mid], [0.72, IR.base], [1, IR.lt]]), { clip: W });
  // the warm glow low in the iris (light through the eye), fine streaks out from the pupil
  P.detail(ell(ia.x, ia.y + ia.ry * 0.46, ia.rx * 0.8, ia.ry * 0.42), rgba(IR.lt, 0.75), { clip: WI, blur: 0.8 });
  for (let k = 0; k < 12; k++) {
    const an = (k / 12) * TAU + 0.3;
    const at = (r) => [ia.x + Math.cos(an) * ia.rx * r, ia.y + Math.sin(an) * ia.ry * r];
    P.stroke([at(0.5), at(0.86)], rgba(IR.lt, 0.18 + (Math.sin(an) > 0 ? 0.22 : 0)), 0.34, { clip: WI });
  }
  P.detail(iris, 'rgba(0,0,0,0)', { clip: WI, stroke: rgba(IR.ring, 0.6), slw: 1.8, blur: 0.5 });
  P.detail(iris, 'rgba(0,0,0,0)', { clip: W, stroke: IR.ring, slw: 0.7 });
  // the pupil, big and soft
  P.detail(ell(ia.x, ia.y + ia.ry * 0.02, ia.rx * 0.48, ia.ry * 0.5), rad(ia.x, ia.y, ia.ry * 0.56, [[0, IR.pupil], [0.7, IR.pupil], [1, rgba(IR.dk, 0.7)]]), { clip: W });
  // the lid's shadow over the top of the eye
  P.detail(poly(ribbon(g.top, () => e.h * 0.24, { n: 1 })), rgba(IR.ring, 0.3), { clip: W, blur: 0.7 });
  // glints: one light from the upper right, the same on both eyes
  const gx = ia.x + ia.rx * 0.34;
  const gy = ia.y - ia.ry * 0.36;
  if (S.glint === 'two') {
    P.detail(ell(gx, gy, ia.rx * 0.36, ia.ry * 0.3, -0.5), '#ffffff', { clip: W });
    P.detail(ell(ia.x - ia.rx * 0.38, ia.y + ia.ry * 0.4, ia.rx * 0.15, ia.rx * 0.15), rgba('#ffffff', 0.9), { clip: W });
  } else if (S.glint === 'one') {
    P.detail(ell(gx, gy + 0.3, ia.rx * 0.3, ia.ry * 0.22, -0.4), '#ffffff', { clip: W });
    P.detail(poly(ribbon(cr([[ia.x - ia.rx * 0.6, ia.y + ia.ry * 0.36], [ia.x - ia.rx * 0.1, ia.y + ia.ry * 0.62], [ia.x + ia.rx * 0.5, ia.y + ia.ry * 0.42]], false, 4), swell(0.7, 0.05), { n: 1 })), rgba('#fff3d8', 0.7), { clip: W, blur: 0.3 });
  } else if (S.glint === 'cloud') {
    // a little cloud for a glint: three soft rounds joined
    for (const [dx, dy, r] of [[-0.12, 0.06, 0.15], [0.06, -0.06, 0.2], [0.24, 0.05, 0.14]]) P.detail(ell(gx + ia.rx * dx, gy + ia.ry * dy, ia.rx * r * 1.1, ia.ry * r), '#ffffff', { clip: W });
    P.detail(ell(ia.x - ia.rx * 0.36, ia.y + ia.ry * 0.42, ia.rx * 0.12, ia.rx * 0.12), rgba('#ffffff', 0.85), { clip: W });
  } else {
    P.detail(ell(gx, gy + ia.ry * 0.18, ia.rx * 0.22, ia.ry * 0.18), '#ffffff', { clip: W });
  }
  // the top lid: a soft dark line, thicker at the outer corner, a small soft flick
  const N = g.top.length;
  const lash = g.top.map((p, i) => p);
  P.detail(poly(ribbon(lash, (u) => (0.45 + u * 0.75) * S.lash, { n: 3, caps: false })), T.M.dk);
  const oc = g.top[N - 1];
  P.detail(poly(ribbon([oc, [oc[0] + e.o * 1.2, oc[1] - 0.5], [oc[0] + e.o * 2.1, oc[1] - 0.3]], (u) => 1.1 * S.lash * (1 - u) + 0.05, { n: 5, caps: false })), T.M.dk);
  // the bottom rim: a pale soft line so the eye reads inside its dark mask
  P.stroke(cr(g.bot.slice(1, -1), false, 4), rgba(S.ring ? T.CR.hi : '#c8a48a', S.ring ? 0.9 : 0.55), S.ring ? 0.9 : 0.5, { clip: CF });
  return g;
}

// A brow: a soft cream stroke over the mask, its inner end toward the nose (o outward).
function brow(P, clip, e, B, x = {}) {
  const up = B.up + (x.up ?? 0);
  const pts = browLine(e.x - e.o * e.w * 0.08, e.y - e.h / 2 - up + 0.6, e.w * 0.8, e.o, B.slant + (x.slant ?? 0), B.arch + (x.arch ?? 0));
  // (fuller at its inner end, tapering out; a soft shade under it so it stands off the mask)
  const w = (u) => 2.7 * (1 - u * 0.55) * Math.sin(Math.PI * clamp(u * 0.86 + 0.1, 0, 1)) ** 0.6 + 0.2;
  P.band(clip, pts.map(([px, py]) => [px, py + 1.2]), (u) => w(u) * 0.8, rgba(T.M.dk, 0.4), { blur: 0.6, n: 4 });
  P.band(clip, pts, w, T.CR.base, { blur: 0.15, n: 4 });
  P.band(clip, pts.map(([px, py]) => [px, py - 0.5]), (u) => w(u) * 0.45, rgba(T.CR.hi, 0.9), { blur: 0.3, n: 4 });
}

// The mouth under the nose (x, y: where the split lip meets it; s its width; q the turn).
function mouthOf(P, clip, kind, x, y, s, q) {
  const { MO } = T;
  const lipDown = [[x, y - 1.6], [x - lerp(0.5, 0, q), y]];
  P.stroke(cr(lipDown, false, 3), rgba(MO.line, 0.85), 0.85, { clip });
  // (facing right, its mouth runs back along the muzzle's underside; facing us, across)
  const back = lerp(1, 0, q);
  const L = (dx, dy) => [x - s * back * dx - s * (1 - back) * dx * 0.5, y + dy];
  const R = (dx, dy) => [x + s * (1 - back) * dx * 0.5 + s * back * dx * 0.15, y + dy];
  if (kind === 'w') {
    P.stroke(cr([L(0.8, 0.2), L(0.42, 0.9), [x - 0.2, y], R(0.42, 0.9), R(0.8, 0.2)], false, 4), MO.line, 0.95, { clip });
  } else if (kind === 'smirk') {
    P.stroke(cr([L(0.8, 0.5), L(0.4, 0.8), [x - 0.2, y + 0.1], R(0.42, 0.5), R(0.86, -0.4)], false, 4), MO.line, 0.95, { clip });
  } else if (kind === 'flat') {
    P.stroke(cr([L(0.8, 0.5), L(0.4, 0.4), [x - 0.2, y + 0.1], R(0.42, 0.4), R(0.8, 0.5)], false, 4), MO.line, 0.9, { clip });
  } else if (kind === 'yawn') {
    // (wide open, round, its tongue low in it)
    const c = [x - s * back * 0.62, y + lerp(1.7, 2.4, q)];
    const rx = lerp(2.7, 2.3, q);
    const ry = lerp(2.3, 2.7, q);
    const open = ell(c[0], c[1], rx, ry);
    P.detail(open, MO.inside, { clip });
    P.detail(ell(c[0], c[1] + ry * 0.5, rx * 0.72, ry * 0.42), rgba(MO.tongue, 0.85), { clip: [clip, open] });
    P.detail(open, 'rgba(0,0,0,0)', { clip, stroke: MO.line, slw: 0.6 });
  } else if (kind === 'o') {
    const c = [x - s * back * 0.3, y + 1.6];
    P.detail(ell(c[0], c[1], lerp(1.2, 1.5, q), 1.5), MO.inside, { clip });
    P.detail(ell(c[0], c[1] + 0.6, 0.8, 0.5), rgba(MO.tongue, 0.8), { clip: [clip, ell(c[0], c[1], lerp(1.2, 1.5, q), 1.5)] });
    P.detail(ell(c[0], c[1], lerp(1.2, 1.5, q), 1.5), 'rgba(0,0,0,0)', { clip, stroke: MO.line, slw: 0.5 });
  }
}

// The crown of fur on top of the skull, at its style.
function crown(P, sk, style, q) {
  const { F } = T;
  const cx = sk.x;
  const top = sk.y - sk.ry;
  const clip = ell(sk.x, sk.y, sk.rx, sk.ry);
  // the lit top of the cap
  P.glow(clip, lerp(cx + 4, cx + 3, q), top + 4, 7.5, F.base, 0.45);
  if (style === 'B') {
    // a cowlick swept back from the brow, its tip still curling up behind: three locks, the middle one leading
    const locks = q < 0.5
      ? [[[cx + 7, top + 3.4], [cx + 1, top - 0.6], [cx - 6, top - 1.6], [cx - 10.6, top - 4.4], [cx - 11.4, top - 7.4]], [[cx + 2.6, top + 2.6], [cx - 3, top + 0.4], [cx - 8, top - 0.2], [cx - 11.6, top - 2]], [[cx + 9.6, top + 5.6], [cx + 4, top + 2.2], [cx - 1.6, top + 1.2], [cx - 5.4, top + 0.6]]]
      : [[[cx + 1, top + 3.6], [cx + 0.4, top - 0.6], [cx - 1.2, top - 3.8], [cx - 3.6, top - 6], [cx - 6, top - 6.6]], [[cx - 2.4, top + 3], [cx - 3.8, top + 0.4], [cx - 6.4, top - 1.6]], [[cx + 3.6, top + 3.2], [cx + 4.2, top + 0.2], [cx + 3.2, top - 2.2]]];
    const ws = [3.6, 2.6, 2.4];
    locks.forEach((line, i) => {
      const w = (u) => ws[i] * (u < 0.2 ? 0.7 + u * 1.5 : (1 - u) ** 0.8 * 1.25) + 0.08;
      P.add(poly(ribbon(cr(line, false, 5), w, { n: 2 })), lin(0, top - 8, 0, top + 6, [[0, F.lt], [0.45, F.base], [1, F.cap]]), true, { lw: LWD * 0.8 });
      P.band(poly(ribbon(cr(line, false, 5), w, { n: 2 })), line.slice(1), (u) => ws[i] * 0.35 * Math.sin(Math.PI * u), rgba(F.hi, 0.6), { blur: 0.3 });
    });
  } else if (style === 'C') {
    // a little upright tuft: two soft locks and a short one, leaning back a touch
    const lk = [[[cx - 1.6, top + 3.2], [cx - 2, top - 1.8], [cx - 3.6, top - 5.8], [cx - 5.6, top - 7.8]], [[cx + 1.4, top + 3.2], [cx + 1.6, top - 1.4], [cx + 0.6, top - 5], [cx - 1, top - 6.6]], [[cx - 4.4, top + 3.6], [cx - 5.6, top + 0.4], [cx - 7.6, top - 1.6]]];
    const ws = [3.4, 3, 2.2];
    lk.forEach((line, i) => {
      const w = (u) => ws[i] * (u < 0.25 ? 0.75 + u : (1 - u) ** 0.85 * 1.2) + 0.08;
      P.add(poly(ribbon(cr(line, false, 5), w, { n: 2 })), lin(0, top - 8, 0, top + 4, [[0, F.capDk], [0.55, F.cap], [1, F.base]]), true, { lw: LWD * 0.8 });
      P.band(poly(ribbon(cr(line, false, 5), w, { n: 2 })), line.slice(1), (u) => ws[i] * 0.32 * Math.sin(Math.PI * u), rgba(F.lt, 0.7), { blur: 0.3 });
    });
  } else {
    // sleek: a few soft flicks of fur at the back of the cap, drawn into the outline
    const flicks = q < 0.5 ? [[[cx - 12.6, top + 4.8], [cx - 15.4, top + 3.4], [cx - 17.2, top + 3.6]], [[cx - 9.6, top + 2.4], [cx - 12, top + 0.6], [cx - 13.8, top + 0.4]]] : [[[cx - 6, top + 2], [cx - 7.6, top - 0.2], [cx - 9.2, top - 0.6]], [[cx + 6, top + 2], [cx + 7.6, top - 0.2], [cx + 9.2, top - 0.6]]];
    for (const line of flicks) P.add(poly(ribbon(cr(line, false, 4), (u) => 2.6 * (1 - u) ** 0.9 + 0.08, { n: 2 })), F.cap, true, { lw: LWD * 0.8 });
  }
}

// Its expressions: eye (look, more lid, bot) or closed; brows (up, slant, arch moved from the style's); mouth (the
// style's rest mouth if not named); blush.
const EXPR = {
  calm: { eye: { look: [0.12, -0.02] }, blush: 0.6 },
  // (a blink: the lids come down, shut, up again; each its own picture, swapped, never faded)
  lid: { eye: { look: [0.12, 0.05], lid: 0.28 }, blush: 0.6 },
  blink: { eye: { close: 1 }, blush: 0.6 },
  // glances, the eyes alone: ahead the way it faces, or back over its shoulder
  lookF: { eye: { look: [0.62, -0.04] }, blush: 0.6 },
  lookB: { eye: { look: [-0.5, -0.06] }, blush: 0.6 },
  // sniffing the sky for a wind: eyes up, brows lifted
  up: { eye: { look: [0.25, -0.2], lid: -0.2 }, brow: { up: 0.9 }, blush: 0.6 },
  // "was that a breeze?": eyes wide, brows right up, a little o
  hope: { eye: { look: [0.2, -0.16], lid: -0.2 }, brow: { up: 1.6, arch: 0.08 }, mouth: 'o', blush: 0.9 },
  // blowing on its own pinwheel: eyes back and up at it, lips pursed
  blow: { eye: { look: [-0.6, -0.14], lid: -0.06 }, brow: { up: 0.5 }, mouth: 'o', blush: 0.8 },
  // no wind, again: lids low, brows tipped, eyes down
  sigh: { eye: { look: [0.1, 0.25], lid: 0.12 }, brow: { up: -0.3, slant: -0.12 }, blush: 0.5 },
  // a long weary yawn
  yawn: { eye: { close: 1 }, brow: { up: 0.6, slant: -0.08 }, mouth: 'yawn', blush: 0.7 },
  // In a fight. Drawing in a great breath, cheeks red with holding it:
  puff: { eye: { close: 1 }, brow: { up: 0.5 }, mouth: 'flat', blush: 1.4 },
  // its alarm bark, "HUP!": eyes wide on you, brows down hard, mouth wide
  bark: { eye: { look: [0.4, 0], lid: -0.18 }, brow: { up: -0.3, slant: 0.18 }, mouth: 'yawn', blush: 0.8 },
  // digging into you: eyes narrowed, mouth set
  dig: { eye: { look: [0.5, 0.25], lid: 0.2 }, brow: { up: -0.4, slant: 0.16 }, mouth: 'flat', blush: 0.6 },
  // dug in against a string of blows (braced): set and stubborn
  grit: { eye: { look: [0.35, 0.05], lid: 0.16 }, brow: { up: -0.6, slant: 0.2 }, mouth: 'flat', blush: 0.6 },
  // a blow lands: eyes screwed shut, brows up
  ouch: { eye: { close: 1 }, brow: { up: 1.1, slant: -0.12 }, mouth: 'o', blush: 0.8 },
  // pleased with itself after landing one: a smiling squint
  chuffed: { eye: { look: [0.15, 0], lid: 0.25, bot: 0.5 }, brow: { up: 0.6, arch: 0.08 }, mouth: 'w', blush: 1.1 },
};
export const FACES = Object.keys(EXPR);
// (quantized turn steps: the face painted at a few turns round to face us, never cross-faded)
// (nine views through a turn, so the head comes round in small steps)
export const qf = (f, n = 8) => Math.round(clamp(f, 0, 1) * n) / n;

// The head: skull, cheeks, muzzle, mask and eyes, brows, nose, mouth, crown; at turn q, expression name.
export function headPiece(name = 'calm', q = 0) {
  const es = EYE.style;
  const hs = HAIR.style;
  const S = STY[es] ?? STY.A;
  const ex = EXPR[name] ?? EXPR.calm;
  return piece(`ww:head:${es}:${hs}:${name}:${q}`, [-24, -26, 26, 18], (P) => {
    const { F, CR, M, NOSE } = T;
    const sk = skullOf(q);
    const skull = ell(sk.x, sk.y, sk.rx, sk.ry);
    const cheek = poly(cr(cheekOf(q), true, 5));
    const muzPts = cr(muzzleOf(q), true, 5);
    const muz = poly(muzPts);
    const off = OFF_SNOUT(q);
    // (the outlined shapes: their union is the head's one soft outline)
    P.add(skull, lin(0, sk.y - sk.ry, 0, sk.y + sk.ry, [[0, F.base], [0.55, F.base], [1, F.sh1]]));
    P.add(cheek, lin(0, 0, 0, 14, [[0, F.base], [1, F.sh1]]));
    // fluffed fur at the back of the cheek (facing right), each cheek facing us
    const tufts = q < 0.5
      ? [[[-11.8, 8.8], [-15.6, 10.6], [-17.8, 10.4]], [[-8.4, 11.8], [-11.2, 14.4], [-13.2, 15]]]
      : [[[-12.6, 9.4], [-16, 11], [-17.8, 10.6]], [[12.6, 9.4], [16, 11], [17.8, 10.6]]];
    for (const line of tufts) P.add(poly(ribbon(cr(line, false, 4), (u) => 3.6 * (1 - u) ** 0.9 + 0.08, { n: 2 })), F.sh1);
    P.add(muz, lin(0, 2, 0, 10, [[0, CR.base], [0.6, CR.base], [1, CR.sh]]));
    const face = [skull, cheek, muz].reduce((a, b) => {
      const p = new Path2D(a);
      p.addPath(b);
      return p;
    });
    // the darker cap over the crown and the back of the head, down to the brows and round behind the near eye
    const capPts = q < 0.5
      ? [[-17, 4], [-17.4, -6], [-13, -14.6], [-3, -18.4], [8, -17], [15.6, -11], [12, -14.2], [6, -15.4], [1, -15], [-5, -15.6], [-10.4, -13], [-12.4, -6], [-13.4, 1]]
      : [[-15.6, 3], [-16.6, -6], [-12.6, -14.6], [0, -18.6], [12.6, -14.6], [16.6, -6], [15.6, 3], [14, -5], [11.6, -13.6], [4, -15.4], [0, -14.6], [-4, -15.4], [-11.6, -13.6], [-14, -5]];
    P.detail(poly(cr(capPts, true, 5)), lin(0, -18, 0, 2, [[0, F.capDk], [0.45, F.cap], [1, rgba(F.cap, 0.4)]]), { clip: face, blur: 1.3 });
    // light and shade, one light from the upper right (fur: soft, no gloss)
    P.glow(skull, sk.x + lerp(6, 3, q), sk.y - 9, 11, F.lt, 0.32);
    P.band(skull, cr([[sk.x - 14.6, sk.y - 6], [sk.x - 16, sk.y + 2], [sk.x - 13.6, sk.y + 9]], false, 4), swell(4.2, 0.3), rgba(F.deep, lerp(0.32, 0.22, q)), { blur: 1.6 });
    if (q > 0) P.band(skull, cr([[sk.x + 14.6, sk.y - 6], [sk.x + 16, sk.y + 2], [sk.x + 13.6, sk.y + 9]], false, 4), swell(4.2, 0.3), rgba(F.deep, 0.22 * q), { blur: 1.6 });
    // the cream of the face: the cheeks pale under the masks, fading to sand at the jaw's back and the throat
    const creamPts = q < 0.5
      ? [[-8.6, 3.6], [-9.6, 8.6], [-4.6, 12.6], [3, 13.6], [10, 11.6], [14.6, 7.6], [14.6, 2.6], [8, 1], [0, 1.6]]
      : [[-12.4, 3], [-12.6, 8.6], [-7, 12.8], [0, 13.6], [7, 12.8], [12.6, 8.6], [12.4, 3], [6, 1.2], [-6, 1.2]];
    P.detail(poly(cr(creamPts, true, 5)), CR.base, { clip: face, blur: 1.8 });
    // (the snout's root melting into the cheeks: no edge where it starts)
    P.detail(ell(lerp(6.6, 0, q), lerp(6, 6.4, q), 4.6, 4), CR.base, { clip: face, blur: 1.4 });
    // under the jaw, in shade
    P.band(face, cr(q < 0.5 ? [[-12, 11.6], [-4, 14.6], [6, 13.6], [14, 9.6]] : [[-12, 12.6], [0, 14.8], [12, 12.6]], false, 4), swell(2.4, 0.2), rgba(F.sh2, 0.5), { blur: 1 });
    // (the jaw's edge drawn in the fill too, soft, so the head reads in front of the chest it overlaps)
    P.stroke(cr(q < 0.5 ? [[-15.2, 8.4], [-11.6, 12.4], [-5, 14.6], [3, 14.8], [9.4, 12.6], [13.6, 9.6]] : [[-15.2, 8.4], [-10, 13], [0, 14.9], [10, 13], [15.2, 8.4]], false, 5), rgba(T.out, 0.7), 1.1, { blur: 0.3 });
    // the snout: lit along its top; its bridge's soft line against the far cheek
    P.band(muz, cr(q < 0.5 ? [[8, 3.2], [13, 3.2], [18, 4.2]] : [[-3, 2.8], [0, 2.4], [3, 2.8]], false, 4), swell(1.4, 0.1), rgba(CR.hi, 0.95), { blur: 0.5 });
    P.band(muz, cr(q < 0.5 ? [[7, 9.2], [12, 9.4], [17, 8]] : [[-4, 9.6], [0, 10.6], [4, 9.6]], false, 4), swell(1.6, 0.1), rgba(CR.sh2, 0.55), { blur: 0.6 });
    // the masks, round each eye, the far one first, kept off the snout
    for (const far of [true, false]) {
      const e = eyeAt(q, far);
      const m = poly(maskPts(e, S.mask));
      P.detail(m, lin(0, e.y - e.h * 0.7, 0, e.y + e.h * 0.9, [[0, M.lt], [0.35, M.base], [1, M.dk]]), { clip: [face, off], blur: 0.4 });
      // (its own soft sheen along the top)
      P.band([face, off, m], cr([[e.x - e.o * e.w * 0.55, e.y - e.h * 0.66], [e.x, e.y - e.h * 0.8], [e.x + e.o * e.w * 0.55, e.y - e.h * 0.6]], false, 4), swell(1.3, 0.1), rgba(M.lt, 0.6), { blur: 0.7 });
      if (S.ring) P.detail(ell(e.x, e.y + 0.2, e.w * 0.6, e.h * 0.58), 'rgba(0,0,0,0)', { clip: [face, off], stroke: rgba(CR.base, 0.95), slw: 1.3, blur: 0.25 });
    }
    // the pale blaze: up the snout's bridge between the masks to the brow (over the masks, so they never join)
    P.band([face, off], cr(q < 0.5 ? [[6.4, 4.4], [5, -1.6], [3.8, -7], [3, -11.6]] : [[0, 3.6], [0, -2], [0, -7], [0, -11.6]], false, 4), (u) => lerp(4.4, 2.6, u) + 0.2, rgba(CR.base, 0.92), { blur: 1.1 });
    // the eyes and brows
    const ey = ex.eye ?? {};
    for (const far of [true, false]) {
      const e = eyeAt(q, far);
      eye(P, [face, off], e, S, { ...ey, look: [(ey.look?.[0] ?? 0.1) * (1 - q), ey.look?.[1] ?? 0] });
      brow(P, face, e, S.brow, ex.brow ?? {});
    }
    // blush, soft, on the cream cheeks
    const bl = ex.blush ?? 0.6;
    P.detail(ell(lerp(-6.4, -9.6, q), 7.6, 3.4, 2), rgba(T.BLUSH, 0.45 * bl), { clip: face, blur: 1.4 });
    P.detail(ell(lerp(13.4, 9.6, q), 7.4, lerp(2, 3.4, q), 2), rgba(T.BLUSH, 0.4 * bl), { clip: [face, off], blur: 1.4 });
    // the nose: a dark soft rounded triangle at the snout's tip, a glint on top
    const n = noseAt(q);
    const nose = poly(cr([[n.x - n.w * 0.55, n.y - n.h * 0.32], [n.x, n.y - n.h * 0.5], [n.x + n.w * 0.52, n.y - n.h * 0.3], [n.x + n.w * 0.2, n.y + n.h * 0.42], [n.x - n.w * 0.2, n.y + n.h * 0.42]], true, 4));
    P.detail(nose, lin(0, n.y - n.h / 2, 0, n.y + n.h / 2, [[0, NOSE.lt], [0.45, NOSE.base], [1, mixHex(NOSE.base, '#2a1a16', 0.4)]]), { clip: face });
    P.detail(ell(n.x + n.w * 0.12, n.y - n.h * 0.22, n.w * 0.2, n.h * 0.13), rgba(NOSE.hi, 0.85), { clip: face });
    // the mouth
    mouthOf(P, face, ex.mouth ?? S.mouth, n.x - lerp(0.8, 0, q), n.y + n.h * 0.4 + 1.4, lerp(5.6, 5, q), q);
    // a rim of light down the lit side of the skull
    if (q < 1) P.band(skull, cr([[sk.x + 7, sk.y - 13.4], [sk.x + 13, sk.y - 8.4], [sk.x + 15.8, sk.y - 2]], false, 4), swell(1.3, 0.1), rgba(F.hi, 0.7 * (1 - q)), { blur: 0.5 });
    // soft fur strands: a few on the cap, a few at the back of the cheek (one fine line a clump)
    const strands = q < 0.5
      ? [[[-9, -13.2], [-11.6, -11], [-13.2, -8]], [[-4, -15.4], [-6.6, -14.4], [-8.8, -12.4]], [[-12.4, 5.4], [-13.8, 8], [-14.2, 9.8]], [[-9.4, 9.6], [-10.4, 11.6], [-11.2, 12.8]]]
      : [[[-8, -13.6], [-10.6, -11.6], [-12.2, -8.6]], [[8, -13.6], [10.6, -11.6], [12.2, -8.6]], [[-13, 5.4], [-14.2, 8], [-14.6, 9.8]], [[13, 5.4], [14.2, 8], [14.6, 9.8]]];
    for (const ln of strands) P.stroke(cr(ln, false, 4), rgba(F.deep, 0.32), 0.45, { clip: face });
    // the crown
    crown(P, sk, hs, q);
  }, { out: T.out, lw: LWD });
}

// An ear: a small dark half-moon, its pale inside; its base at the origin, pointing up (rotated by the rig's spring).
export function earPiece(far = false, q = 0) {
  return piece(`ww:ear:${far ? 'F' : 'N'}`, [-5, -6, 5, 2], (P) => {
    const { EAR } = T;
    const o = far ? 1 : -1;
    const shape = poly(cr([[-3 * o, 1.4], [-4 * o, -1.6], [-2.8 * o, -4.4], [0.2 * o, -5.2], [2.6 * o, -3.8], [3 * o, -1], [1.8 * o, 1.2], [-0.4 * o, 2]], true, 5));
    P.add(shape, lin(0, -5, 0, 2, [[0, EAR.base], [1, EAR.rim]]));
    const inside = poly(cr([[-2 * o, 0.4], [-2.4 * o, -2.2], [-0.8 * o, -3.8], [1.4 * o, -3.6], [2.4 * o, -1.8], [1.6 * o, 0.4]], true, 4));
    P.detail(inside, lin(0, -4, 0, 1, [[0, mixHex(EAR.inside, '#ffffff', 0.12)], [1, EAR.inside]]), { clip: shape, blur: 0.3 });
    P.detail(ell(0.4 * o, -0.6, 1.8, 1.6), rgba(EAR.deep, 0.55), { clip: [shape, inside], blur: 0.6 });
    void q;
  }, { out: T.out, lw: LWD });
}

// ---------- Drawing (the rig calls these in its head frame, game px) ----------
export function drawHeadArt(ctx, mode, flash = 0, name = 'calm', f = 0) {
  ctx.save();
  ctx.scale(FK, FK);
  drawPiece(ctx, headPiece(name, qf(f)), mode, flash);
  ctx.restore();
}
// An ear at its place on the head (head units), turned by `ang` (radians) from upright.
export function drawEarArt(ctx, mode, far, flash = 0, f = 0, ang = 0) {
  const q = qf(f);
  const at = far ? [lerp(6, 16.4, q), lerp(-4, -0.6, q)] : [lerp(-16, -16.4, q), lerp(-0.4, -0.6, q)];
  ctx.save();
  ctx.scale(FK, FK);
  ctx.translate(at[0], at[1]);
  ctx.rotate(ang + (far ? lerp(0.2, 0.42, q) : lerp(-0.5, -0.42, q)));
  drawPiece(ctx, earPiece(far, q), mode, flash);
  ctx.restore();
}
