// Warden Nightquill's head, final art (2026-11-29; drawn from scratch after the concept, built the way Lady
// Chanterelle's was: Lady Marigold's art style, the hair rules in the game's CLAUDE.md). Painted with the
// bosses' fine painting kit (render/bossart/kit.js) in her own design units (a face about 42 wide, its middle
// at the origin), one light from the upper right.
// The owl who kept the canopy watch when the others left: sleepy, dutiful, startled awake by every visitor.
//   face   her own: a round moon face, cheeks full and low, a tiny soft chin
//   hood   none (2026-11-29, the player picked "remove it, owl tufts in hair"): her own hair shows
//   hair   tawny chestnut, its ends paling to cream like an owl's breast feathers; straight bangs, two
//          locks either side down to her jaw, a soft fluffy bob behind, its ends curling in at her neck
//   tufts  an owl's ear tufts growing from her crown: two soft fans of umber feathers, cream-edged
//   eyes   her own: big and round, a gold-amber owl's iris (two soft rings, fine fibres, an amber glow round
//          the pupil), a heavy sleepy lid, a soft dark ring round each eye like an owl's, a crescent-moon
//          glint; short soft lashes
//   brows  small soft feathery brows that droop when she's drowsy
//   mouth  small; a yawn, a hoot
//   glasses big round walnut spectacles, brass rivets, clear lenses (2026-11-29)
import { TAU, lerp, clamp, cr, poly, smooth, ell, ribbon, sideOf, swell, taper, rgba, mixHex, lin, rad, hlock, star4, piece, drawPiece, drawPieceRows, Painter } from '../bossart/kit.js';
import { crownShine } from '../bossart/hair.js';
import { aboutPivot, bendPiece } from '../bossart/parts.js';

// (a point a share f of the way along a line, by length)
const alongLine = (line, f) => {
  const seg = line.slice(1).map((q, i) => Math.hypot(q[0] - line[i][0], q[1] - line[i][1]));
  let d = f * seg.reduce((x, y) => x + y, 0);
  for (let i = 0; i < seg.length; i++) {
    if (d <= seg[i] || i === seg.length - 1) {
      const u = seg[i] ? Math.min(1, d / seg[i]) : 0;
      return [line[i][0] + (line[i + 1][0] - line[i][0]) * u, line[i][1] + (line[i + 1][1] - line[i][1]) * u];
    }
    d -= seg[i];
  }
  return line[line.length - 1];
};
// (a piece bent along its joints, drawn row by row: bossart/parts.js bendPiece)
const bentPiece = (ctx, pc, mode, flash, joints, chain) => bendPiece(ctx, (y0, y1) => drawPieceRows(ctx, pc, mode, flash, y0, y1), joints, chain, pc.box[1] - 4, pc.box[3] + 4);

export const G = 0.56;
const BIGK = 1.84;
const LWD = 2 / (1.3 * G) / BIGK;
export const T = {
  out: '#6a4a40',
  SK: { hi: '#fffaf6', base: '#fbebe2', sh1: '#efccc2', sh2: '#dcaca2', deep: '#bf8a80', blush: '#f2a0a8', lip: '#dc7884', lipDk: '#9a404c', mouth: '#5a1e28' },
  HR: { hi: '#fff0d8', lt: '#e8b88a', base: '#b07448', sh1: '#8a5430', sh2: '#643a20', deep: '#40220f', rim: '#ffd8b0', out: '#4e2a16' },
  HD: { hi: '#ecd6b6', lt: '#a8825e', base: '#7c5a40', sh1: '#5e422e', sh2: '#432e20', deep: '#2c1e14', rim: '#dcbc94', out: '#3a2618' },
  DISC: ['#fbf2e2', '#efe0c6', '#d4bc98'],
  EY: { dk: '#4a2c04', mid: '#a86e10', base: '#e8a820', lt: '#ffe680', pupil: '#120a02', ring: '#2a1804', gold: '#fff2b0', amber: '#ff9a30' },
  LASH: '#2e2018',
};

// ---------- Her face: a round moon face, full low cheeks, a tiny soft chin ----------
const HEAD_PTS = (() => {
  const upR = [[0, -23.4], [11.8, -21.8], [18.4, -15.6], [21, -6.4], [21.2, 3]];
  const lowR = [[20.8, 9.4], [19.2, 14.6], [15.8, 19], [11, 22], [5.6, 23.8], [2, 24.6]];
  const lowL = lowR.map(([x, y]) => [-x, y]).reverse();
  const upL = upR.slice(1).map(([x, y]) => [-x, y]).reverse();
  return cr([...upR, ...lowR, [0, 25], ...lowL, ...upL], true, 3);
})();
export const HEAD = () => poly(HEAD_PTS);

// ---------- Hair and ear tufts (designed, then drawn; no stray lines: every line inside the hair is drawn right
// after its own lock, clipped to it, before the locks in front) ----------
const FY = [-40, 50];
// her hair: tawny chestnut down from the roots, paling to cream at the ends
const hairFill = (y0, y1) => lin(0, y0, 0, y1, [[0, mixHex(T.HR.base, T.HR.hi, 0.18)], [0.45, T.HR.base], [0.78, mixHex(T.HR.base, T.HR.lt, 0.6)], [1, '#f6e2c2']]);
// The fringe (2026-11-29, the player: "Need bangs covering forehead", then "Straight bangs"): straight
// bangs across her whole forehead, each lock falling straight down from her crown and ending in a soft
// round tip just over her brows, the tips at nearly one height with a gentle unevenness; the locks overlap so
// no forehead shows between them; two fine locks over them. Each [line root..tip, width, shade side, main?].
const FRINGE_LOCKS = (() => {
  const xs = [-17.6, -12, -6.4, -0.8, 4.8, 10.4, 16];
  // (a bit longer, the player: "Make it a bit longer": the tips just past her brows)
  const tips = [1.2, 1.8, 0.8, 2, 1.2, 1.6, 0.6];
  const out = xs.map((x, i) => [[[x * 0.82, -25.6], [x * 0.94, -14], [x, -4], [x * 1.01, tips[i]]], taper(7.8, 3, 0.25), x < 0 ? -1 : 1, true]);
  out.push([[[-3.6, -24.6], [-3.8, -13], [-3.6, -2]], taper(2.2, 0.6), -1, false]);
  out.push([[[7.6, -24.6], [7.8, -13], [7.8, -2.4]], taper(2.2, 0.6), 1, false]);
  return out;
})();
// the locks either side of her face, from under her crown to her jaw, their ends turning in
const SIDE_LOCKS = (s) => [
  [[[s * 18, -14], [s * 20.2, -2], [s * 20, 9], [s * 18.6, 16], [s * 16.2, 20.4]], taper(6.4, 2.6, 0.3), -s],
  [[[s * 16.4, -12], [s * 17.6, -1], [s * 17, 8], [s * 15.6, 13.4]], taper(4.2, 1.8, 0.3), -s],
];
// Her hair behind her head (2026-11-29, in place of the hood): a soft fluffy bob, a deep mass round the
// crown down to her neck, three full locks a side swelling out past her cheeks and curling back in under at
// her neck, each ending in a soft round cream tip.
const BACK = 40;
const CROWN = [[23.4, -4], [24, -13.4], [20.4, -22.6], [12.2, -29], [0, -31.6], [-12.2, -29], [-20.4, -22.6], [-24, -13.4], [-23.4, -4]];
const EDGE = [[-20.4, 1], [-17.8, -6.4], [-13, -13], [-7.4, -16.8], [0, -18], [7.4, -16.8], [13, -13], [17.8, -6.4], [20.4, 1]];
// (2026-11-30, more bones, as Lady Chanterelle's: the mass, and each of the six locks its own piece, bending
// along its own three joints, pinned; BACK_LOCKS: [side, line root..tip, width at root, width at tip])
const BACK_LOCKS = [-1, 1].flatMap((s) => [
  [s, [[s * 10, -26], [s * 22, -12], [s * 26.4, 4], [s * 26, 16.4], [s * 22, 24.4], [s * 18, 25.4]], 10, 4.4],
  [s, [[s * 15, -22], [s * 25.6, -6], [s * 28.6, 9], [s * 27.6, 20], [s * 23.8, 26.8], [s * 20.2, 27]], 9, 4],
  [s, [[s * 19, -16], [s * 27.8, 0], [s * 29.6, 12.4], [s * 28.4, 22.4], [s * 25.2, 27.6]], 7, 3.2],
]);
function backPiece() {
  const { HR } = T;
  return piece('nq:back', [-40, -46, 40, BACK], (P) => {
    const pts = [[22.6, -6], [26.4, 6], [26.6, 18], [22, 26], [12, 27], [0, 26], [-12, 27], [-22, 26], [-26.6, 18], [-26.4, 6], [-22.6, -6], [-21.6, -22], [-12.2, -30.6], [0, -32.4], [12.2, -30.6], [21.6, -22]];
    const back = smooth(pts, 5);
    P.add(back, lin(0, -32, 0, 26, [[0, mixHex(HR.base, HR.sh1, 0.4)], [1, mixHex(HR.sh1, HR.sh2, 0.5)]]));
    P.band(back, [[-16, 12], [0, 15], [16, 12]], 7, rgba(HR.deep, 0.45), { blur: 1.2 });
  }, { out: T.HR.out, lw: LWD });
}
function backLockPiece(i) {
  const { HR } = T;
  const [sd, line, w0, w1] = BACK_LOCKS[i];
  return piece(`nq:back:${i}`, [-40, -46, 40, BACK], (P) => {
    hlock(P, HR, line, taper(w0, w1, 0.3), { shade: -sd, fill: hairFill(-30, 29), fy: FY, gy: [-12, 2], strands: 1, gloss: 0.5, edge: 0.4 });
  }, { out: T.HR.out, lw: LWD });
}
// Her slim braid (2026-11-29, "rich, never plain"; its own part, braid): a thin braid falling in front of her
// far side lock from her temple to her jaw, its plaits lit along their tops, tied off with a cream ribbon and a
// little gold crescent bead.
function braidPiece() {
  const { HR } = T;
  return piece('nq:braid', [-28, -12, -10, 30], (P) => {
    const n = 7;
    const pts = [];
    for (let k = 0; k <= n; k++) pts.push([lerp(-20.2, -18.8, k / n) + Math.sin(k * 0.8) * 0.3, lerp(-4, 17, k / n)]);
    for (let k = 0; k < n; k++) {
      const [x, y] = pts[k];
      const sd = k % 2 ? 1 : -1;
      const pl = poly(cr([[x + sd * 1.4, y - 0.5], [x + sd * 0.2, y - 1.4], [x - sd * 1.3, y + 1.1], [x - sd * 0.2, y + 3.2], [x + sd * 1.3, y + 2.2]], true, 3));
      P.add(pl, lin(x, y - 1.4, x, y + 3.2, [[0, mixHex(HR.base, HR.hi, 0.25)], [0.5, HR.base], [1, HR.sh1]]), true, { lc: HR.out, lw: LWD * 0.8 });
      P.stroke([[x + sd * 0.9, y - 0.5], [x - sd * 0.5, y + 0.9]], rgba(HR.hi, 0.6), 0.25, { clip: pl });
    }
    const e = pts[n];
    P.add(ell(e[0] - 0.9, e[1] - 0.3, 1.1, 0.6, 0.4), T.DISC[0], true, { lc: T.HD.out, lw: LWD * 0.6 });
    P.add(ell(e[0] + 0.9, e[1] - 0.3, 1.1, 0.6, -0.4), T.DISC[0], true, { lc: T.HD.out, lw: LWD * 0.6 });
    const moon = new Path2D();
    moon.ellipse(e[0], e[1] + 1.4, 0.9, 0.9, 0, 0, TAU);
    moon.ellipse(e[0] + 0.4, e[1] + 1.2, 0.75, 0.75, 0, 0, TAU);
    P.detail(moon, '#f4c450', { rule: 'evenodd' });
  }, { out: T.HR.out, lw: LWD });
}
// The locks either side of her face, a piece each (each its own part: sideL, sideR).
function sidePiece(s) {
  const { HR } = T;
  return piece(`nq:side:${s}`, [-28, -20, 28, 26], (P) => {
    {
      for (const [line, w, sh] of SIDE_LOCKS(s)) {
        const shp = hlock(P, HR, line, w, { shade: sh, fill: hairFill(-14, 22), fy: FY, gy: [-6, 2], strands: 1, rim: 0.5, edge: 0.4 });
        const e = sideOf(line, w, sh * 0.9);
        P.stroke(e.slice(Math.round(e.length * 0.3), Math.round(e.length * 0.8)), rgba(HR.sh2, 0.45), 0.4, { clip: shp });
      }
    }
  }, { out: T.HR.out, lw: LWD });
}
// Her crown (2026-11-30, more bones: the fringe's locks now each a piece of their own, bending along two
// joints): lit from above with a ring of shine, its sides deeper.
const capFillOf = () => lin(0, -31, 0, 4, [[0, mixHex(T.HR.base, T.HR.hi, 0.3)], [0.5, T.HR.base], [1, mixHex(T.HR.base, T.HR.sh1, 0.36)]]);
function topPiece() {
  const { HR } = T;
  return piece('nq:top', [-28, -40, 28, 8], (P) => {
    const cap = poly(cr([...EDGE, ...CROWN], true, 5));
    P.add(cap, capFillOf());
    P.detail(poly(cr(ribbon(EDGE, () => 3, { n: 4 }), true, 2)), rgba(HR.sh1, 0.4), { clip: cap, blur: 0.6 });
    const sides = new Path2D();
    sides.rect(-30, -34, 60, 40);
    P.detail(sides, lin(-25, 0, 25, 0, [[0, rgba(HR.sh1, 0.4)], [0.25, rgba(HR.sh1, 0)], [0.75, rgba(HR.sh1, 0)], [1, rgba(HR.sh1, 0.32)]]), { clip: cap });
    crownShine(P, HR, cap, -22, CROWN.slice(1, 5).map(([x, y]) => [x - 1.6, y + 1.3]).reverse());
  }, { out: T.HR.out, lw: LWD });
}
// one lock of her bangs, its side lines inside it, its one glint on the shine ring
function fringeLockPiece(i) {
  const { HR } = T;
  return piece(`nq:fr:${i}`, [-28, -40, 28, 8], (P) => {
    const [line, w, sd, main] = FRINGE_LOCKS[i];
    const shp = hlock(P, HR, line, w, { shade: sd, fill: capFillOf(), fy: FY, gloss: 0, strands: main ? 1 : 0, outline: main, tone: main ? 0 : -0.06 });
    if (main) for (const k of [-0.9, 0.9]) {
      const e = sideOf(line, w, k);
      P.stroke(e.slice(Math.round(e.length * 0.3), Math.round(e.length * 0.8)), rgba(HR.sh2, 0.5), 0.42, { clip: shp });
    }
    const arcY = (dx) => -17 + 5.6 * (dx / 20) ** 2;
    const mid = sideOf(line, w, -sd * 0.12);
    const hit = mid.findIndex(([x, y]) => y > arcY(x) - 0.4);
    if (hit < 0) return;
    const seg = mid.slice(Math.max(0, hit - 3), hit + 4);
    if (seg.length < 3) return;
    const k = main ? 1 : 0.7;
    P.detail(poly(ribbon(seg, swell(1.15 * k, 0.05), { n: 1 })), rgba(HR.hi, 0.6), { clip: shp, blur: 0.25 });
    P.detail(poly(ribbon(seg.slice(1, -1), swell(0.42 * k, 0.03), { n: 1 })), rgba('#ffffff', 0.85), { clip: shp, blur: 0.08 });
  }, { out: T.HR.out, lw: LWD });
}
// Her ear tufts (2026-11-29, in place of the hood): an owl's tufts growing from her crown, each a soft fan of
// three broad rounded feathers leaning out, the middle one longest; umber deepening at the root, paling to a
// cream edge at the tip; a lit shaft down each (inside it). Their roots hide under her crown.
function tuftPiece(s) {
  const { HD } = T;
  return piece(`nq:tuft:${s}`, [-46, -66, 46, -14], (P) => {
    {
      const tx = s * 13.4;
      const ty = -24.6;
      // (big and soft, leaning well out: never thin spikes or antlers)
      for (const [ang, len, w, sh] of [[1.2, 13.6, 8.4, -1], [0.78, 17.4, 9.6, 1], [0.4, 13.2, 8, 1]]) {
        const dx = Math.sin(ang) * s;
        const dy = -Math.cos(ang);
        const line = [[tx, ty], [tx + dx * len * 0.45 + s * 0.6, ty + dy * len * 0.45], [tx + dx * len, ty + dy * len]];
        const wf = taper(w, w * 0.62, 0.45);
        const tip = line[2];
        const fill = lin(tx, ty, tip[0], tip[1], [[0, HD.base], [0.5, mixHex(HD.base, HD.lt, 0.6)], [0.8, HD.hi], [1, T.DISC[0]]]);
        const shp = hlock(P, HD, line, wf, { shade: sh * s, fill, fy: [-48, -24], gy: [-46, -38], strands: 0, gloss: 0.5 });
        const e = sideOf(line, wf, 0);
        P.stroke(e.slice(Math.round(e.length * 0.2), Math.round(e.length * 0.82)), rgba(HD.hi, 0.5), 0.35, { clip: shp });
      }
    }
  }, { out: T.HD.out, lw: LWD });
}

// ---------- Faces ----------
const EXPR = {
  sleepy: { eye: { lid: 0.42, bot: 0.08 }, mouth: 'small', brow: -0.1, blush: 0.45 },
  drowsy: { eye: { lid: 0.64 }, mouth: 'small', brow: 0.3, blush: 0.4 },
  yawn: { closed: 'squint', mouth: 'yawn', brow: 0.6, blush: 0.55 },
  alert: { eye: { lid: 0, wide: 1.06, ik: 0.88 }, mouth: 'o', brow: 1, blush: 0.5 },
  stern: { eye: { lid: 0.3, lift: 0.1, bot: 0.2 }, mouth: 'frown', brow: -1, blush: 0.35 },
  hoot: { eye: { lid: 0.12 }, mouth: 'hoot', brow: 0.4, blush: 0.6 },
  pleased: { closed: 'happy', mouth: 'smile', brow: 0.4, blush: 0.75 },
  hurt: { closed: 'hurt', mouth: 'grit', brow: 1, blush: 0.4 },
  dizzy: { closed: 'dizzy', mouth: 'wave', brow: 0.6, blush: 0.4 },
  // (fast asleep on her feet, her entrance: lids shut in soft sagging curves, a little open-mouthed snore)
  asleep: { closed: 'sleep', mouth: 'small', brow: 0.15, blush: 0.6 },
  // (her entrance, 2026-11-30: one eye opened to check, the way owls do, the other still shut; peering over her
  // glasses; smug and heavy-lidded as she puts the light out)
  peek: { eye: { lid: 0.06, lidL: 1, wide: 1.05, ik: 0.9, lift: 0.1 }, mouth: 'small', brow: 0.5, blush: 0.5 },
  peer: { eye: { lid: 0.34, lift: 0.16, bot: 0.24, ik: 0.92 }, mouth: 'small', brow: -0.7, blush: 0.4 },
  smug: { eye: { lid: 0.56, bot: 0.16 }, mouth: 'smile', brow: -0.25, blush: 0.65 },
};
export const FACES = Object.keys(EXPR);
const EYES = [[-9.2, -1], [9.2, 1]];
const EYE_Y = 7.8;
// big round owl eyes: the corners level, the lid flattening as it lowers (sleepy, never cross)
function eyeShape(x, y, o, sp) {
  const w = 12.4;
  const h = 12 * (sp.wide ?? 1);
  const L = (sp.lid ?? 0) * h;
  const lift = (sp.lift ?? 0) * h;
  const b = (sp.bot ?? 0) * h;
  const inner = [x - o * w * 0.48, y + h * 0.04];
  const outer = [x + o * w * 0.5, y + h * 0.02 - lift];
  const top = [inner, [x - o * w * 0.34, y - h * 0.4 + L * 0.9], [x + o * w * 0.02, y - h * 0.5 + L], [x + o * w * 0.38, y - h * 0.4 + L * 0.95], outer];
  const bot = [outer, [x + o * w * 0.4, y + h * 0.4 - b], [x, y + h * 0.5 - b], [x - o * w * 0.36, y + h * 0.42 - b], inner];
  return { w, h, inner, outer, top, bot };
}
const normalAt = (pts, i, o) => {
  const a0 = pts[Math.max(0, i - 1)];
  const b0 = pts[Math.min(pts.length - 1, i + 1)];
  const l = Math.hypot(b0[0] - a0[0], b0[1] - a0[1]) || 1;
  return [o * (b0[1] - a0[1]) / l, -o * (b0[0] - a0[0]) / l];
};
const bandOf = (mid, wid) => {
  const Lp = [];
  const Rp = [];
  for (let i = 0; i < mid.length; i++) {
    const a0 = mid[Math.max(0, i - 1)];
    const b0 = mid[Math.min(mid.length - 1, i + 1)];
    const l = Math.hypot(b0[0] - a0[0], b0[1] - a0[1]) || 1;
    const nx = -(b0[1] - a0[1]) / l;
    const ny = (b0[0] - a0[0]) / l;
    Lp.push([mid[i][0] + nx * wid[i] * 0.5, mid[i][1] + ny * wid[i] * 0.5]);
    Rp.push([mid[i][0] - nx * wid[i] * 0.5, mid[i][1] - ny * wid[i] * 0.5]);
  }
  return poly(cr([...Lp, ...Rp.reverse()], true, 3));
};
// (2026-11-30, face bones, as Lady Chanterelle's: drawn in layers, `layer`: 'under' (the ring, the lid's
// colour, the white), 'iris' (iris, pupil, glints, drawn centred: moved by its look and clipped to the white
// live), 'over' (the lid's shade, the lashes, the crease, the lower lid); 'all' as before)
function openEye(P, clip, x, y, o, sp, layer = 'all') {
  const U = layer === 'all' || layer === 'under';
  const I = layer === 'all' || layer === 'iris';
  const O = layer === 'all' || layer === 'over';
  const E = eyeShape(x, y, o, sp);
  const { EY, SK } = T;
  const top = cr(E.top, false, 6);
  const bot = cr(E.bot, false, 6);
  const white = poly([...top, ...bot.slice(1)]);
  const W = layer === 'iris' ? null : white;
  const C = (...xs) => {
    const v = xs.filter(Boolean);
    return v.length ? v : undefined;
  };
  if (U) {
  // an owl's soft dark ring round the eye, and a warm shade on the lid
  P.detail(ell(x + o * 0.2, y + 0.6, E.w * 0.66, E.h * 0.62), rgba('#8a5a48', 0.14), { clip, blur: 1.6 });
  P.detail(poly(ribbon(top.map(([px, py]) => [px, py - 2]), (u) => 2.6 * Math.sin(Math.PI * Math.min(1, u * 1.1)) + 0.2, { n: 1 })), rgba('#d89a88', 0.4), { clip, blur: 1 });
  P.detail(white, lin(x, y - E.h * 0.5, x, y + E.h * 0.5, [[0, '#eadcd8'], [0.35, '#ffffff'], [1, '#fff8f0']]), { clip });
  }
  if (I) {
  const look = sp.look ?? [0, 0];
  const ir = 6.1 * (sp.ik ?? 1);
  const ix = x + look[0] * E.w * 0.5 + o * 0.15;
  const iy = y + look[1] * E.h * 0.5 + E.h * 0.04;
  const ry = ir * 1.06;
  const iris = ell(ix, iy, ir, ry);
  P.detail(iris, rad(ix, iy - ry * 0.4, ir * 1.35, [[0, EY.dk], [0.32, EY.mid], [0.68, EY.base], [1, EY.lt]]), { clip: C(W) });
  // (the owl's iris: two soft rings, fine fibres light and dark in turn, an amber glow round the pupil, a
  // bright bounce of light along its lower edge, a dark limbal ring)
  P.detail(ell(ix, iy + ry * 0.42, ir * 0.82, ry * 0.42), rgba(EY.lt, 0.7), { clip: C(W, iris), blur: 0.5 });
  P.detail(iris, 'rgba(0,0,0,0)', { clip: C(W, iris), stroke: rgba(EY.dk, 0.75), slw: 1.4, blur: 0.5 });
  for (let k = 0; k < 34; k++) {
    const an = (k / 34) * TAU + 0.1;
    const c = Math.cos(an);
    const sn = Math.sin(an);
    const r0 = 0.42 + ((k * 7) % 5) * 0.015;
    const r1 = 0.72 + ((k * 11) % 7) * 0.03;
    P.stroke([[ix + c * ir * r0, iy + sn * ry * r0], [ix + c * ir * r1, iy + sn * ry * r1]], k % 2 ? rgba(EY.dk, 0.3) : rgba(EY.lt, 0.45), k % 2 ? 0.2 : 0.24, { clip: C(W, iris) });
  }
  for (const [rr, al] of [[0.66, 0.4], [0.84, 0.3]]) P.detail(ell(ix, iy, ir * rr, ry * rr), 'rgba(0,0,0,0)', { clip: C(W, iris), stroke: rgba(EY.gold, al), slw: 0.3 });
  P.detail(ell(ix, iy + 0.2, ir * 0.58, ry * 0.58), rad(ix, iy + 0.2, ir * 0.6, [[0, rgba(EY.amber, 0.85)], [0.7, rgba(EY.amber, 0.5)], [1, rgba(EY.amber, 0)]]), { clip: C(W, iris), blur: 0.3 });
  P.detail(poly(ribbon(cr([[ix - ir * 0.64, iy + ry * 0.56], [ix, iy + ry * 0.88], [ix + ir * 0.64, iy + ry * 0.56]], false, 6), swell(0.7, 0.03), { n: 1 })), rgba(EY.lt, 0.9), { clip: C(W, iris), blur: 0.3 });
  P.detail(iris, 'rgba(0,0,0,0)', { clip: C(W), stroke: EY.ring, slw: 0.7 });
  const pr = ir * 0.4;
  P.detail(ell(ix, iy + 0.2, pr, pr * 1.05), rad(ix, iy, pr * 1.3, [[0, EY.pupil], [0.75, EY.pupil], [1, EY.dk]]), { clip: C(W) });
  // her glints: a crescent moon high on the iris, a small star low opposite, a faint reflection
  const gx = ix - o * ir * 0.36;
  const gy = iy - ry * 0.36;
  const moon = new Path2D();
  moon.ellipse(gx, gy, ir * 0.3, ir * 0.3, 0, 0, TAU);
  moon.ellipse(gx + o * ir * 0.14, gy - ir * 0.1, ir * 0.24, ir * 0.24, 0, 0, TAU);
  P.detail(moon, '#ffffff', { clip: C(W), rule: 'evenodd' });
  star4(P, ix + o * ir * 0.4, iy + ry * 0.4, ir * 0.2, 'rgba(255,255,255,0.9)', 0, { clip: C(W) });
  P.detail(poly(ribbon(cr([[ix - o * ir * 0.5, iy + ry * 0.12], [ix - o * ir * 0.64, iy + ry * 0.38], [ix - o * ir * 0.5, iy + ry * 0.6]], false, 4), swell(0.4, 0.02), { n: 1 })), rgba('#ffffff', 0.4), { clip: C(W), blur: 0.15 });
  }
  if (!O) return;
  // the shade the heavy lid casts across the top of the eye
  P.detail(poly(ribbon(top, () => E.h * 0.2, { n: 1 })), rgba('#d8a898', 0.5), { clip: [white], blur: 0.6 });
  // ---- the upper lashes: a soft line hugging the lid, a little fuller toward the outer corner, a short soft
  // tail; two small round flicks like the fine feathers at an owl's eye ----
  const N = top.length;
  const th = (u) => 0.55 + 1.1 * u + 0.3 * Math.sin(Math.PI * u);
  const lashMid = [];
  const lashW = [];
  for (let i = 0; i < N; i++) {
    const n = normalAt(top, i, o);
    const t = th(i / (N - 1));
    lashMid.push([top[i][0] + n[0] * t * 0.5, top[i][1] + n[1] * t * 0.5]);
    lashW.push(t);
  }
  const e0 = lashMid[N - 1];
  const tE = lashW[N - 1];
  for (const [[dx, dy], k] of [[[0.9, 0.1], 0.6], [[1.6, 0.2], 0.28], [[2, 0.2], 0.05]]) {
    lashMid.push([e0[0] + o * dx, e0[1] + dy]);
    lashW.push(tE * k);
  }
  P.detail(bandOf(lashMid, lashW), lin(E.inner[0], 0, E.outer[0], 0, [[0, mixHex(T.LASH, SK.deep, 0.45)], [0.3, T.LASH], [1, T.LASH]]));
  for (const u of [0.72, 0.88]) {
    const i = Math.round(u * (N - 1));
    const n = normalAt(top, i, o);
    const r0 = [top[i][0] + n[0] * lashW[i] * 0.55, top[i][1] + n[1] * lashW[i] * 0.55];
    P.detail(bandOf([r0, [r0[0] + n[0] * 0.8 + o * 0.5, r0[1] + n[1] * 0.8], [r0[0] + n[0] * 1.3 + o * 1.2, r0[1] + n[1] * 1.3 + 0.1]], [lashW[i] * 0.8, lashW[i] * 0.5, 0.12]), T.LASH);
  }
  P.stroke(cr(E.top.slice(1, 5).map(([px, py]) => [px, py - 2.6]), false, 4), rgba(SK.deep, 0.65), 0.4);
  P.stroke(cr(E.bot.slice(1, 4), false, 4), rgba(SK.deep, 0.6), 0.42);
  P.detail(ell(E.inner[0] + o * 0.6, E.inner[1] - 0.2, 0.9, 0.6), rgba('#f2a6b0', 0.7));
  P.detail(poly(ribbon(bot.slice(0, Math.round(bot.length * 0.3)), (u) => 0.5 * (1 - u) ** 0.8 + 0.04, { n: 1 })), rgba(T.LASH, 0.65));
}
function closedEye(P, x, y, o, kind) {
  const w = 12;
  const L = T.LASH;
  if (kind === 'happy') {
    P.stroke(cr([[x - o * w * 0.5, y + 1.6], [x, y - 2.4], [x + o * w * 0.5, y + 1.6]], false, 5), L, 1.4);
  } else if (kind === 'sleep') {
    // (asleep: the lid shut in a soft sagging curve, its lashes resting at the outer corner)
    P.stroke(cr([[x - o * w * 0.5, y - 0.2], [x - o * w * 0.1, y + 2], [x + o * w * 0.48, y + 0.6]], false, 5), L, 1.35);
    P.stroke(cr([[x + o * w * 0.44, y + 0.8], [x + o * w * 0.62, y + 2.2]], false, 2), rgba(L, 0.8), 0.8);
  } else if (kind === 'squint') {
    // (a yawn: screwed shut, the lids pressed into soft arcs)
    P.stroke(cr([[x - o * w * 0.5, y - 0.6], [x - o * w * 0.1, y + 0.8], [x + o * w * 0.45, y + 0.2]], false, 5), L, 1.4);
    P.stroke(cr([[x - o * w * 0.3, y + 2.2], [x + o * w * 0.1, y + 2.6], [x + o * w * 0.35, y + 2]], false, 3), rgba(L, 0.6), 0.8);
  } else if (kind === 'hurt') {
    // (> <, each point toward the nose: the player, 2026-11-29)
    P.stroke([[x + o * w * 0.45, y - 2.2], [x - o * w * 0.3, y + 0.4], [x + o * w * 0.45, y + 2.8]], L, 1.3);
  } else if (kind === 'dizzy') {
    const pts = [];
    for (let k = 0; k <= 30; k++) {
      const an = (k / 30) * TAU * 1.8;
      const r = 0.6 + (k / 30) * 4;
      pts.push([x + Math.cos(an) * r, y + Math.sin(an) * r]);
    }
    P.stroke(pts, L, 0.9);
  } else {
    P.stroke(cr([[x - o * w * 0.5, y + 0.4], [x, y + 2.2], [x + o * w * 0.52, y + 0.6]], false, 5), L, 1.3);
  }
}
// Her brows (2026-11-29, "eyebrows rule": her own, an owl's): three small soft feathers each, overlapping, fanning
// from the inner end out and up, the outermost rising into a little tuft; tawny, each lit along its top; they
// droop at the outer ends when she's sleepy and press down at the inner ends when she's stern
function brows(P, clip, b) {
  const { HR } = T;
  for (const [x, o] of EYES) {
    const cx = x - o * 1.4;
    const cy = EYE_Y - 6.4 - b * 0.6;
    const droop = b < 0.3 ? 0.9 : 0;
    const press = Math.min(0, b) * -0.7;
    // each feather: [root x, root y, angle up from level, length, width]
    const feathers = [[-3, 0.5 + press, 0.05, 3, 1.1], [-0.8, -0.2 + press * 0.4, -0.15 + droop * 0.25, 3.2, 1.2], [1.4, -0.3, -0.45 + droop * 0.6, 3, 1]];
    for (const [fx, fy, ang, len, w] of feathers) {
      const r = [cx + o * fx, cy + fy];
      const dir = [o * Math.cos(ang), Math.sin(ang)];
      const tip = [r[0] + dir[0] * len, r[1] + dir[1] * len];
      const nrm = [-dir[1], dir[0]];
      const f = poly(cr([r, [r[0] + dir[0] * len * 0.45 + nrm[0] * w * 0.5, r[1] + dir[1] * len * 0.45 + nrm[1] * w * 0.5], tip, [r[0] + dir[0] * len * 0.45 - nrm[0] * w * 0.5, r[1] + dir[1] * len * 0.45 - nrm[1] * w * 0.5]], true, 3));
      P.detail(f, lin(r[0], r[1] - 1, r[0], r[1] + 1, [[0, HR.lt], [0.5, HR.base], [1, HR.sh2]]), { clip });
      P.stroke([[r[0] + dir[0] * 0.4, r[1] + dir[1] * 0.4 - 0.15], [tip[0] - dir[0] * 0.5, tip[1] - dir[1] * 0.5 - 0.15]], rgba(HR.hi, 0.55), 0.16, { clip: [clip, f] });
    }
  }
}
// Her mouth (2026-11-29, "mouth rule": her own, an owl's): small and round, sleepy; its top edge comes to one
// soft point in the middle (a hint of the owl, never a beak); every open mouth a rounded shape under that
// point, a hoot a little pursed ring; a dimple at each corner when she smiles.
function mouth(P, clip, kind) {
  const { SK } = T;
  const y = 17.6;
  const st = (pts, w = 0.7, col = SK.lipDk) => P.stroke(cr(pts, false, 5), col, w, { clip });
  const vTop = (xw, yy) => [[-xw, yy], [-xw * 0.45, yy + 0.1], [0, yy + 0.55], [xw * 0.45, yy + 0.1], [xw, yy]];
  const open = (xw, top, bot, opt = {}) => {
    const pts = [...vTop(xw, top), [xw * 0.95, top + (bot - top) * 0.45], [xw * 0.6, bot - 0.2], [0, bot], [-xw * 0.6, bot - 0.2], [-xw * 0.95, top + (bot - top) * 0.45]];
    const mo = poly(cr(pts, true, 4));
    P.detail(mo, SK.mouth, { clip, stroke: SK.lipDk, slw: 0.4 });
    if (opt.teeth) P.detail(poly([[-5, top - 1], [5, top - 1], [5, top + 1.1], [-5, top + 1.1]]), '#ffffff', { clip: [mo] });
    if (opt.tongue !== false) P.detail(ell(0, bot - 0.6, xw * 0.6, 0.8), rgba('#ff8a9a', 0.9), { clip: [mo] });
    return mo;
  };
  const dimples = (xw, yy) => {
    for (const sd of [-1, 1]) st([[sd * xw, yy - 0.3], [sd * (xw + 0.35), yy + 0.15]], 0.35);
  };
  if (kind === 'small') {
    // asleep on her feet: a small soft round mouth a little open
    open(1.1, y, y + 1.6, { tongue: false });
  } else if (kind === 'yawn') {
    open(2.6, y - 0.8, y + 4.8);
  } else if (kind === 'hoot') {
    // a pursed ring
    P.detail(ell(0, y + 0.8, 1.5, 1.6), SK.mouth, { clip, stroke: SK.lipDk, slw: 0.55 });
    P.detail(ell(0, y + 0.8, 1.5, 1.6), 'rgba(0,0,0,0)', { clip, stroke: rgba(SK.lip, 0.8), slw: 0.35 });
    P.detail(ell(0, y + 1.5, 0.7, 0.4), rgba('#ff8a9a', 0.8), { clip });
  } else if (kind === 'o') {
    open(1.7, y - 0.2, y + 3);
  } else if (kind === 'frown') {
    st([[-2.4, y + 1], [-1, y + 0.3], [0, y + 0.55], [1, y + 0.3], [2.4, y + 1]], 0.75);
  } else if (kind === 'grit') {
    const mo = open(3, y, y + 2, { tongue: false });
    P.detail(poly([[-3, y], [3, y], [3, y + 1.7], [-3, y + 1.7]]), '#ffffff', { clip: [mo] });
  } else if (kind === 'wave') {
    st([[-3, y + 0.6], [-1.4, y - 0.2], [0, y + 0.7], [1.4, y - 0.2], [3, y + 0.6]], 0.65);
  } else if (kind === 'smile') {
    open(2.6, y - 0.3, y + 2.5);
    dimples(2.6, y - 0.3);
  } else if (kind.startsWith('say-')) {
    const k = kind.slice(4);
    if (k === 'm') st(vTop(2, y + 0.3), 0.85);
    else if (k === 's') open(1.8, y, y + 1.7);
    else if (k === 'a') open(2.2, y - 0.3, y + 3);
    else if (k === 'o') open(1.3, y - 0.2, y + 2.5, { tongue: false });
    else if (k === 'e') open(2.6, y, y + 1.6, { tongue: false, teeth: true });
    else open(3, y - 0.4, y + 4, { teeth: true });
  }
}
// ---------- Her face on bones (2026-11-30, as Lady Chanterelle's: the player, "the rig is very simple, it needs
// to have waaay more bones that can cover each body part"): laid in layers, every moving feature on its own bone,
// each eased on its own spring toward what her expression asks, so a face melts into the next:
//   brows   each brow's inner and outer end       lids    each eye's upper and lower lid, its outer corner's lift,
//   look    where both irises look (their size)           how wide it opens (blinks, squints, shut)
//   jaw     how open her mouth is                 corners each corner up or down; ring (a hoot's pucker)
//   cheeks  her blush and a puff of each cheek    nose    a twitch
// Shutting her eyes: her lids close, then the shut eye swaps in from a flat line (never a fade; CLAUDE.md).
// her feather brows from their bones: [inner, outer] each, + up
function browsBones(P, clip, B) {
  const { HR } = T;
  for (const [x, o] of EYES) {
    const [bi, bo] = o < 0 ? B.L : B.R;
    const cx = x - o * 1.4;
    const cy = EYE_Y - 6.4 - (bi + bo) * 0.3;
    const droop = clamp(0.3 - bo, 0, 1.2) * 0.75;
    const press = Math.min(0, bi) * -0.7;
    const feathers = [[-3, 0.5 + press - (bi - bo) * 0.2, 0.05, 3, 1.1], [-0.8, -0.2 + press * 0.4, -0.15 + droop * 0.25, 3.2, 1.2], [1.4, -0.3 - (bo - bi) * 0.25, -0.45 + droop * 0.6, 3, 1]];
    for (const [fx, fy, ang, len, w] of feathers) {
      const r = [cx + o * fx, cy + fy];
      const dir = [o * Math.cos(ang), Math.sin(ang)];
      const tip = [r[0] + dir[0] * len, r[1] + dir[1] * len];
      const nrm = [-dir[1], dir[0]];
      const fp = poly(cr([r, [r[0] + dir[0] * len * 0.45 + nrm[0] * w * 0.5, r[1] + dir[1] * len * 0.45 + nrm[1] * w * 0.5], tip, [r[0] + dir[0] * len * 0.45 - nrm[0] * w * 0.5, r[1] + dir[1] * len * 0.45 - nrm[1] * w * 0.5]], true, 3));
      P.detail(fp, lin(r[0], r[1] - 1, r[0], r[1] + 1, [[0, HR.lt], [0.5, HR.base], [1, HR.sh2]]), { clip });
      P.stroke([[r[0] + dir[0] * 0.4, r[1] + dir[1] * 0.4 - 0.15], [tip[0] - dir[0] * 0.5, tip[1] - dir[1] * 0.5 - 0.15]], rgba(HR.hi, 0.55), 0.16, { clip: [clip, fp] });
    }
  }
}
// her mouth from its bones: M = { w (half width), jaw (how open), cL, cR (each corner + up), ring (a hoot's
// pucker), teeth, tongue (how much shows), wave (a flustered wobble) }; its top edge always that one soft point
function mouthBones(P, clip, M) {
  const { SK } = T;
  const y = 17.6;
  const { jaw, cL, cR, ring } = M;
  const w = M.w * (1 - ring * 0.45);
  const top = [[-w, y - cL], [-w * 0.45, y + 0.1], [0, y + 0.55], [w * 0.45, y + 0.1], [w, y - cR]];
  if (jaw > 0.02) {
    const bot = y + jaw * 4.8;
    const mo = poly(cr([...top, [w * 0.95, y + (bot - y) * 0.45], [w * 0.6, bot - 0.2], [0, bot], [-w * 0.6, bot - 0.2], [-w * 0.95, y + (bot - y) * 0.45]], true, 4));
    P.detail(mo, SK.mouth, { clip, stroke: SK.lipDk, slw: 0.4 + ring * 0.2 });
    if (ring > 0.05) P.detail(mo, 'rgba(0,0,0,0)', { clip, stroke: rgba(SK.lip, 0.8 * ring), slw: 0.35 });
    if (M.teeth > 0.02) P.detail(poly([[-5, y - 1], [5, y - 1], [5, y + 1.1], [-5, y + 1.1]]), '#ffffff', { clip: [mo], alpha: Math.min(1, M.teeth) });
    if (M.tongue > 0.02) P.detail(ell(0, bot - 0.6, w * 0.6, 0.8), rgba('#ff8a9a', 0.9 * Math.min(1, M.tongue)), { clip: [mo] });
  }
  const sw = (1 - Math.min(1, M.wave)) * (1 - clamp(jaw * 4, 0, 1));
  if (sw > 0.02) P.stroke(cr(top, false, 5), rgba(SK.lipDk, sw), 0.7, { clip });
  if (M.wave > 0.02) P.stroke(cr([[-3, y + 0.6], [-1.4, y - 0.2], [0, y + 0.7], [1.4, y - 0.2], [3, y + 0.6]], false, 5), rgba(SK.lipDk, Math.min(1, M.wave)), 0.65, { clip });
  if (Math.min(cL, cR) > 0.3 && jaw > 0.1) for (const sd of [-1, 1]) P.stroke([[sd * w, y - 0.6], [sd * (w + 0.35), y - 0.15]], rgba(SK.lipDk, 0.6), 0.35, { clip });
}
// the base: her head, its shading, the fringe's shadow, the facial disc, the cheek tufts (no eyes, brows, nose,
// mouth or blush: those are on bones)
function faceBasePiece() {
  const { SK } = T;
  return piece('nq:faceBase', [-24, -27, 24, 28], (P) => {
    const head = HEAD();
    P.add(head, lin(0, -23, 0, 25, [[0, SK.hi], [0.55, SK.base], [1, mixHex(SK.base, SK.sh1, 0.45)]]), true, { stroke: rgba(SK.deep, 0.3), slw: 0.5 });
    P.glow(head, 7, -6, 22, SK.hi, 0.65);
    P.band(head, [[-19.6, -6], [-20.4, 4], [-19, 13], [-14, 20]], swell(3.2, 0.3), rgba(SK.sh1, 0.5), { blur: 1.2 });
    P.glow(head, 12.4, 10.6, 7, SK.hi, 0.6);
    for (const sd of [-1, 1]) P.band(head, [[sd * 19.6, 11], [sd * 17.6, 16.6], [sd * 13.4, 21], [sd * 7.8, 23.4]], swell(2.2, 0.2), rgba(SK.sh1, sd < 0 ? 0.44 : 0.26), { blur: 1.1 });
    P.detail(ell(0.6, 22.6, 3.2, 1.6), rad(0.6, 22.6, 3.2, [[0, rgba(SK.hi, 0.75)], [1, rgba(SK.hi, 0)]]), { clip: head });
    for (const [line, w, , main] of FRINGE_LOCKS) if (main) P.detail(poly(ribbon(line.map(([x, y]) => [x + 0.4, y + 2]), w, { n: 8 })), rgba(SK.sh2, 0.5), { clip: head, blur: 0.8 });
    P.band(head, [[20.4, -2], [20.2, 7], [18.2, 14], [14, 19.6]], swell(1, 0.1), rgba('#fff6ea', 0.85), { blur: 0.5 });
    for (const [ex2] of EYES) P.detail(ell(ex2, EYE_Y + 1, 9.4, 8.6), rad(ex2, EYE_Y + 1, 9.4, [[0, 'rgba(255,250,240,0)'], [0.72, 'rgba(255,250,240,0)'], [0.88, 'rgba(255,250,240,0.55)'], [1, 'rgba(255,250,240,0)']]), { clip: head, blur: 0.6 });
    for (const sd of [-1, 1]) {
      for (const [y0, len] of [[12, 3], [15.4, 2.6], [18.4, 2.2]]) {
        const x0 = sd * (20.6 - (y0 - 12) * 0.36);
        P.detail(poly(cr([[x0, y0 - 1.2], [x0 - sd * len, y0 + 0.2], [x0 - sd * len * 0.3, y0 + 0.4], [x0, y0 + 1.2]], true, 3)), '#fbf2e2', { clip: head });
      }
    }
  }, { out: T.out, lw: LWD });
}
// her small soft nose, its own piece so it can twitch
function nosePiece() {
  const { SK } = T;
  return piece('nq:nose', [-4, 10, 4, 17], (P) => {
    const head = HEAD();
    P.detail(ell(-0.8, 13.4, 1, 1.6), rgba(SK.sh2, 0.45), { clip: head, blur: 0.5 });
    P.detail(ell(0.3, 14.3, 0.7, 0.5), rgba('#ffffff', 0.85), { clip: head });
  }, { out: T.out, lw: LWD });
}
function irisPiece(o) {
  const x = EYES.find((e) => e[1] === o)[0];
  return piece(`nq:iris:${o}`, [x - 10, EYE_Y - 10, x + 10, EYE_Y + 10], (P) => {
    openEye(P, null, x, EYE_Y, o, { look: [0, 0], ik: 1, wide: 1, lid: 0, lift: 0, bot: 0 }, 'iris');
  }, { out: T.out, lw: LWD });
}
function closedPiece(kind, o) {
  const x = EYES.find((e) => e[1] === o)[0];
  return piece(`nq:shut:${kind}:${o}`, [x - 10, EYE_Y - 8, x + 10, EYE_Y + 8], (P) => closedEye(P, x, EYE_Y, o, kind), { out: T.out, lw: LWD });
}
const MOUTH_BONES = {
  small: { w: 1.1, jaw: 0.33, cL: 0, cR: 0, ring: 0, teeth: 0, tongue: 0, wave: 0 },
  yawn: { w: 2.6, jaw: 1.18, cL: 0, cR: 0, ring: 0, teeth: 0, tongue: 1, wave: 0 },
  hoot: { w: 1.6, jaw: 0.42, cL: 0, cR: 0, ring: 1, teeth: 0, tongue: 0.4, wave: 0 },
  o: { w: 1.7, jaw: 0.66, cL: 0, cR: 0, ring: 0.2, teeth: 0, tongue: 1, wave: 0 },
  frown: { w: 2.4, jaw: 0, cL: -0.7, cR: -0.7, ring: 0, teeth: 0, tongue: 0, wave: 0 },
  grit: { w: 3, jaw: 0.42, cL: -0.2, cR: -0.2, ring: 0, teeth: 1, tongue: 0, wave: 0 },
  wave: { w: 3, jaw: 0, cL: 0, cR: 0, ring: 0, teeth: 0, tongue: 0, wave: 1 },
  smile: { w: 2.6, jaw: 0.58, cL: 0.5, cR: 0.5, ring: 0, teeth: 0, tongue: 1, wave: 0 },
  'say-m': { w: 2, jaw: 0, cL: 0, cR: 0, ring: 0, teeth: 0, tongue: 0, wave: 0 },
  'say-s': { w: 1.8, jaw: 0.36, cL: 0, cR: 0, ring: 0, teeth: 0, tongue: 1, wave: 0 },
  'say-a': { w: 2.2, jaw: 0.68, cL: 0, cR: 0, ring: 0, teeth: 0, tongue: 1, wave: 0 },
  'say-o': { w: 1.3, jaw: 0.56, cL: 0, cR: 0, ring: 0.5, teeth: 0, tongue: 0, wave: 0 },
  'say-e': { w: 2.6, jaw: 0.34, cL: 0, cR: 0, ring: 0, teeth: 1, tongue: 0, wave: 0 },
  'say-!': { w: 3, jaw: 0.92, cL: 0, cR: 0, ring: 0, teeth: 1, tongue: 1, wave: 0 },
  shout: { w: 3, jaw: 0.92, cL: 0, cR: 0, ring: 0, teeth: 1, tongue: 1, wave: 0 },
};
// Eases her face bones toward her expression (once a frame, from her pose): q.face, q.mouth; st her rig's state.
export function faceBones(st, q, t, dt) {
  const ex = EXPR[q.face] ?? EXPR.sleepy;
  const sp = (key, goal, k, z = 0.7) => {
    const v = (st[`fb_${key}V`] ?? 0) + ((goal - (st[`fb_${key}`] ?? goal)) * k - (st[`fb_${key}V`] ?? 0) * 2 * Math.sqrt(k) * z) * dt;
    st[`fb_${key}V`] = v;
    st[`fb_${key}`] = (st[`fb_${key}`] ?? goal) + v * dt;
    return st[`fb_${key}`];
  };
  if (!ex.closed) st.fbOpen = q.face;
  const eo = (EXPR[st.fbOpen] ?? EXPR.sleepy).eye ?? {};
  const shut = ex.closed ? 1 : 0;
  // a slow sleepy blink every few seconds (none while shut)
  const bt = ((t % 4.6) + 4.6) % 4.6;
  const blink = bt < 0.28 ? Math.sin((bt / 0.28) * Math.PI) : 0;
  const lidGoal = (base) => clamp(base + (1 - base) * Math.max(shut, blink * (1 - shut)), 0, 1);
  const B = {
    lid: [sp('lidL', lidGoal(eo.lidL ?? eo.lid ?? 0), 260, 0.8), sp('lidR', lidGoal(eo.lidR ?? eo.lid ?? 0), 260, 0.8)],
    bot: [sp('botL', eo.bot ?? 0, 120), sp('botR', eo.bot ?? 0, 120)],
    lift: [sp('liftL', eo.lift ?? 0, 120), sp('liftR', eo.lift ?? 0, 120)],
    wide: sp('wide', eo.wide ?? 1, 140, 0.6),
    ik: sp('ik', eo.ik ?? 1, 140, 0.6),
    shut: clamp(sp('shut', shut, 240, 0.9), 0, 1),
    shutKind: ex.closed ?? st.fbShutKind ?? 'happy',
  };
  if (ex.closed) st.fbShutKind = ex.closed;
  // (a pose can steer her gaze: q.look, [x, y] in eye widths, + right and down)
  const lk = q.look ?? eo.look ?? [0, 0];
  const g = Math.floor((t + 1.3) / 3.4);
  B.look = [sp('lookX', lk[0] + Math.sin(g * 12.9898) * 0.12, 140, 0.75), sp('lookY', lk[1] + Math.sin(g * 78.233) * 0.05, 140, 0.75)];
  const b = ex.brow ?? 0;
  B.brows = { L: [sp('bLi', b * (b < 0 ? 1.4 : 1.2), 110, 0.6), sp('bLo', b, 110, 0.6)], R: [sp('bRi', b * (b < 0 ? 1.4 : 1.2), 100, 0.6), sp('bRo', b, 100, 0.6)] };
  const mk = q.mouth ?? ex.mouth;
  const M0 = MOUTH_BONES[mk] ?? MOUTH_BONES.small;
  B.mouth = {};
  for (const [k, v] of Object.entries(M0)) B.mouth[k] = sp(`m_${k}`, v, k === 'jaw' ? 200 : 140, k === 'jaw' ? 0.62 : 0.7);
  B.mouth.jaw = Math.max(0, B.mouth.jaw);
  B.mouth.ring = clamp(B.mouth.ring, 0, 1);
  B.blush = Math.max(0, sp('blush', ex.blush ?? 0.4, 60, 0.9));
  B.puff = sp('puff', mk === 'hoot' || mk === 'shout' ? 1 : 0, 90, 0.55);
  const nt = ((t % 4.1) + 4.1) % 4.1;
  B.nose = sp('nose', nt < 0.3 ? Math.sin((nt / 0.3) * Math.PI * 2) * 0.5 : 0, 400, 0.5);
  q.bones = B;
  return B;
}
// her face from its bones, in the fill pass (the base piece draws its outline in the line pass)
function drawFaceBones(ctx, a, mode, B, flash) {
  drawPiece(ctx, faceBasePiece(), mode, flash);
  if (mode !== 'fill') return;
  const T0 = ctx.getTransform();
  const k = Math.hypot(T0.a, T0.b);
  const head = HEAD();
  const { SK } = T;
  ctx.save();
  ctx.clip(head);
  for (const [bx] of EYES) {
    const pf = 1 + Math.max(0, B.puff) * 0.14;
    ctx.save();
    ctx.translate(bx * 1.24, 14.6);
    ctx.scale(pf, pf);
    const gr = ctx.createRadialGradient(0, 0, 0, 0, 0, 5.4);
    gr.addColorStop(0, rgba(SK.blush, B.blush * 0.8));
    gr.addColorStop(1, rgba(SK.blush, 0));
    ctx.fillStyle = gr;
    ctx.scale(1, 2.6 / 5.4);
    ctx.beginPath();
    ctx.arc(0, 0, 5.4 * 1.15, 0, TAU);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
  for (const [x, o] of EYES) {
    const i = o < 0 ? 0 : 1;
    const sp = { lid: B.lid[i], bot: B.bot[i], lift: B.lift[i], wide: B.wide, look: [0, 0], ik: 1 };
    const su = clamp((Math.min(B.shut, B.lid[i]) - 0.9) / 0.09, 0, 1);
    if (su <= 0) {
      ctx.save();
      const P = new Painter({ out: T.out, lw: LWD });
      openEye(P, head, x, EYE_Y, o, sp, 'under');
      P.paint(ctx, k, 'fill');
      const E = eyeShape(x, EYE_Y, o, sp);
      const white = poly([...cr(E.top, false, 6), ...cr(E.bot, false, 6).slice(1)]);
      ctx.save();
      ctx.clip(white);
      const ix0 = x + o * 0.15;
      const iy0 = EYE_Y + E.h * 0.04;
      const ix = ix0 + B.look[0] * E.w * 0.5;
      const iy = iy0 + B.look[1] * E.h * 0.5;
      ctx.translate(ix, iy);
      ctx.scale(B.ik, B.ik);
      ctx.translate(-ix0, -iy0);
      drawPiece(ctx, irisPiece(o), 'fill', flash);
      ctx.restore();
      const P2 = new Painter({ out: T.out, lw: LWD });
      openEye(P2, head, x, EYE_Y, o, sp, 'over');
      P2.paint(ctx, k, 'fill');
      ctx.restore();
    } else {
      ctx.save();
      const sy = 0.25 + 0.75 * su * su * (3 - 2 * su);
      ctx.translate(0, EYE_Y);
      ctx.scale(1, sy);
      ctx.translate(0, -EYE_Y);
      drawPiece(ctx, closedPiece(B.shutKind, o), 'fill', flash);
      ctx.restore();
    }
  }
  const P3 = new Painter({ out: T.out, lw: LWD });
  browsBones(P3, head, B.brows);
  P3.paint(ctx, k, 'fill');
  ctx.save();
  ctx.translate(0, 13.8);
  ctx.scale(1 + B.nose * 0.07, 1 - B.nose * 0.06);
  ctx.translate(0, -13.8 + B.nose * 0.25);
  drawPiece(ctx, nosePiece(), 'fill', flash);
  ctx.restore();
  const P4 = new Painter({ out: T.out, lw: LWD });
  mouthBones(P4, head, B.mouth);
  P4.paint(ctx, k, 'fill');
}
export function facePiece(name, blink = false, say = null) {
  const ex = EXPR[name] ?? EXPR.sleepy;
  const { SK } = T;
  return piece(`nq:face:${name}:${blink ? 1 : 0}:${say ?? ''}`, [-24, -27, 24, 28], (P) => {
    const head = HEAD();
    P.add(head, lin(0, -23, 0, 25, [[0, SK.hi], [0.55, SK.base], [1, mixHex(SK.base, SK.sh1, 0.45)]]), true, { stroke: rgba(SK.deep, 0.3), slw: 0.5 });
    P.glow(head, 7, -6, 22, SK.hi, 0.65);
    P.band(head, [[-19.6, -6], [-20.4, 4], [-19, 13], [-14, 20]], swell(3.2, 0.3), rgba(SK.sh1, 0.5), { blur: 1.2 });
    P.glow(head, 12.4, 10.6, 7, SK.hi, 0.6);
    for (const sd of [-1, 1]) P.band(head, [[sd * 19.6, 11], [sd * 17.6, 16.6], [sd * 13.4, 21], [sd * 7.8, 23.4]], swell(2.2, 0.2), rgba(SK.sh1, sd < 0 ? 0.44 : 0.26), { blur: 1.1 });
    P.detail(ell(0.6, 22.6, 3.2, 1.6), rad(0.6, 22.6, 3.2, [[0, rgba(SK.hi, 0.75)], [1, rgba(SK.hi, 0)]]), { clip: head });
    // the fringe's soft shadow on her face
    for (const [line, w, , main] of FRINGE_LOCKS) if (main) P.detail(poly(ribbon(line.map(([x, y]) => [x + 0.4, y + 2]), w, { n: 8 })), rgba(SK.sh2, 0.5), { clip: head, blur: 0.8 });
    P.band(head, [[20.4, -2], [20.2, 7], [18.2, 14], [14, 19.6]], swell(1, 0.1), rgba('#fff6ea', 0.85), { blur: 0.5 });
    for (const [bx] of EYES) P.detail(ell(bx * 1.24, 14.6, 5.4, 2.6), rgba(SK.blush, ex.blush * 0.8), { clip: head, blur: 1.2 });
    const kind = blink ? 'down' : ex.closed;
    for (const [x, o] of EYES) {
      if (kind) closedEye(P, x, EYE_Y, o, kind);
      else openEye(P, head, x, EYE_Y, o, { ...ex.eye, lid: (o < 0 ? ex.eye?.lidL : ex.eye?.lidR) ?? ex.eye?.lid });
    }
    brows(P, head, ex.brow);
    // a small soft nose: a shade on its shadow side, a tip of light (the beak tried 2026-11-29 was reverted:
    // the player wanted her own nose back)
    P.detail(ell(-0.8, 13.4, 1, 1.6), rgba(SK.sh2, 0.45), { clip: head, blur: 0.5 });
    P.detail(ell(0.3, 14.3, 0.7, 0.5), rgba('#ffffff', 0.85), { clip: head });
    // the owl's facial disc: a soft pale halo round each eye, no lines (lines here read as cracks)
    for (const [ex2] of EYES) P.detail(ell(ex2, EYE_Y + 1, 9.4, 8.6), rad(ex2, EYE_Y + 1, 9.4, [[0, 'rgba(255,250,240,0)'], [0.72, 'rgba(255,250,240,0)'], [0.88, 'rgba(255,250,240,0.55)'], [1, 'rgba(255,250,240,0)']]), { clip: head, blur: 0.6 });
    // soft feather tufts of down at her cheeks' edges, cream, lit, under her side locks
    for (const sd of [-1, 1]) {
      for (const [y0, len] of [[12, 3], [15.4, 2.6], [18.4, 2.2]]) {
        const x0 = sd * (20.6 - (y0 - 12) * 0.36);
        const tuft = poly(cr([[x0, y0 - 1.2], [x0 - sd * len, y0 + 0.2], [x0 - sd * len * 0.3, y0 + 0.4], [x0, y0 + 1.2]], true, 3));
        P.detail(tuft, '#fbf2e2', { clip: head });
      }
    }
    mouth(P, head, say ?? ex.mouth);
  }, { out: T.out, lw: LWD });
}

// Her brows again, alone, to show through her bangs (the anime way: brows seen faintly through the hair)
function browsPiece(name) {
  const ex = EXPR[name] ?? EXPR.sleepy;
  return piece(`nq:brows:${name}`, [-20, -8, 20, 8], (P) => brows(P, HEAD(), ex.brow), { out: T.out, lw: LWD });
}

// ---------- Her glasses (2026-11-29, the player: "large wooden highly detailed round glasses") ----------
// Big round spectacles carved from walnut: each rim a ring of wood lit from the upper right, its grain in
// fine arcs round the ring, a small dark knot low on the far side, a bevel of shade on the inner edge and a
// line of light along the top of the outer; brass rivets at the hinges and where the arched bridge meets the
// rims; clear lenses, a soft shade inside the rim, two streaks of glare and a glint; the frames' soft shadow
// on her face. The arms run back under her side locks.
// (2026-11-29, polish: the thick dark rims read as goggles at game size: thinner, a lighter honey wood)
const LENS = { x: 10, y: 8.2, r: 7.8, w: 1.15 };
const WOOD = { dk: '#7a4e26', sh: '#a8763e', base: '#c8955a', lt: '#e4b878', hi: '#f8e0b0', out: '#6a4020' };
const BRASS = ['#fff2b8', '#f0c860', '#c8962c', '#7a5214'];
function rivet(P, x, y, r) {
  P.detail(ell(x, y, r, r), rad(x - r * 0.3, y - r * 0.3, r, [[0, BRASS[0]], [0.45, BRASS[1]], [1, BRASS[3]]]), { stroke: rgba(WOOD.out, 0.7), slw: 0.18 });
  P.detail(ell(x - r * 0.3, y - r * 0.35, r * 0.32, r * 0.24), rgba('#ffffff', 0.85));
}
function glassesPiece() {
  const { x: LX, y: LY, r: R, w: W } = LENS;
  const head = HEAD();
  return piece('nq:glasses', [-26, -6, 26, 30], (P) => {
    // the frames' soft shadow on her face, a little below and to the left
    for (const sd of [-1, 1]) {
      const cx = sd * LX - 0.6;
      const cy = LY + 1.3;
      const sh = new Path2D();
      sh.ellipse(cx, cy, R + W, R + W, 0, 0, TAU);
      sh.ellipse(cx, cy, R, R, 0, 0, TAU);
      P.detail(sh, rgba(T.SK.deep, 0.28), { clip: head, rule: 'evenodd', blur: 0.7 });
    }
    // the arms, back from the hinges under her side locks
    for (const sd of [-1, 1]) {
      const x0 = sd * (LX + R + W * 0.7);
      const arm = poly(cr([[x0, LY - 2.6], [sd * 20.4, LY - 2.8], [sd * 20.8, LY - 1.7], [x0, LY - 1.2]], true, 2));
      P.add(arm, lin(0, LY - 3, 0, LY - 1.2, [[0, WOOD.lt], [1, WOOD.sh]]), true, { lc: WOOD.out });
    }
    // the bridge: a carved arch between the rims
    const bridge = poly(cr([[-LX + R + W * 0.4, LY - 2.2], [-1.4, LY - 4.4], [0, LY - 4.8], [1.4, LY - 4.4], [LX - R - W * 0.4, LY - 2.2], [LX - R - W * 0.4, LY - 0.9], [1.2, LY - 3.1], [0, LY - 3.5], [-1.2, LY - 3.1], [-LX + R + W * 0.4, LY - 0.9]], true, 3));
    P.add(bridge, lin(0, LY - 4.8, 0, LY - 1, [[0, WOOD.hi], [0.4, WOOD.lt], [1, WOOD.sh]]), true, { lc: WOOD.out });
    P.stroke(cr([[-1.6, LY - 4.1], [0, LY - 4.5], [1.6, LY - 4.1]], false, 4), rgba(WOOD.hi, 0.8), 0.2, { clip: bridge });
    for (const sd of [-1, 1]) {
      const cx = sd * LX;
      const cy = LY;
      const lens = ell(cx, cy, R, R);
      // the lens: clear glass, a soft shade inside the rim, glare streaks across its upper part, a glint
      P.detail(lens, rgba('#e8f2ff', 0.08));
      P.detail(lens, rad(cx, cy, R, [[0, 'rgba(60,40,30,0)'], [0.78, 'rgba(60,40,30,0)'], [1, 'rgba(60,40,30,0.26)']]));
      for (const [off, w, al] of [[-2.6, 1.5, 0.32], [0.4, 0.55, 0.42]]) {
        const a0 = [cx - R + off * 0.4, cy - 1 + off];
        P.stroke([[a0[0] - 1, a0[1] + 4.6], [a0[0] + 5.6, a0[1] - 2.6]], rgba('#ffffff', al), w, { clip: lens, blur: 0.25 });
      }
      star4(P, cx + R * 0.46, cy - R * 0.5, 0.9, 'rgba(255,255,255,0.9)', 0, { clip: lens });
      // the rim: a ring of walnut
      const ring = new Path2D();
      ring.ellipse(cx, cy, R + W, R + W, 0, 0, TAU);
      ring.ellipse(cx, cy, R, R, 0, 0, TAU);
      P.add(ring, lin(cx - R - W, cy + R + W, cx + R + W, cy - R - W, [[0, WOOD.dk], [0.3, WOOD.sh], [0.55, WOOD.base], [0.8, WOOD.lt], [1, WOOD.hi]]), true, { rule: 'evenodd', lc: WOOD.out });
      // its grain: fine arcs following the ring, dark and light, never whole circles
      const grain = [[0.22, 0.4, 2.6, 'd'], [0.5, 1.1, 1.9, 'l'], [0.7, 3.3, 5.2, 'd'], [0.36, 4.2, 5.9, 'l'], [0.84, 0.2, 1.3, 'l'], [0.6, 2.2, 3.4, 'd'], [0.15, 3.6, 4.6, 'l'], [0.44, 5.4, 6.1, 'd']];
      for (const [u, a0, a1, kind] of grain) {
        const rr = R + W * u;
        const pts = [];
        for (let k = 0; k <= 10; k++) {
          const an = (sd > 0 ? a0 : Math.PI - a1) + ((a1 - a0) * k) / 10;
          pts.push([cx + Math.cos(an) * rr, cy + Math.sin(an) * rr]);
        }
        P.stroke(pts, kind === 'd' ? rgba(WOOD.dk, 0.7) : rgba(WOOD.hi, 0.6), 0.16, { clip: ring });
      }
      // a small knot low on the far side
      const ka = sd > 0 ? 2.5 : Math.PI - 2.5;
      const kx = cx + Math.cos(ka) * (R + W * 0.5);
      const ky = cy + Math.sin(ka) * (R + W * 0.5);
      P.detail(ell(kx, ky, 0.65, 0.4, ka), rgba(WOOD.dk, 0.75), { clip: ring });
      P.detail(ell(kx, ky, 0.65, 0.4, ka), 'rgba(0,0,0,0)', { clip: ring, stroke: rgba(WOOD.hi, 0.5), slw: 0.1 });
      // the bevel: shade on the inner edge, light along the top of the outer
      P.detail(ell(cx, cy, R + 0.18, R + 0.18), 'rgba(0,0,0,0)', { clip: ring, stroke: rgba(WOOD.dk, 0.7), slw: 0.4 });
      const top = [];
      for (let k = 0; k <= 12; k++) {
        const an = -2.4 + (2.2 * k) / 12;
        top.push([cx + Math.cos(an) * (R + W - 0.32), cy + Math.sin(an) * (R + W - 0.32)]);
      }
      P.stroke(top, rgba('#fff4dc', 0.75), 0.26, { clip: ring, blur: 0.06 });
      // the hinge block and its rivet, and a rivet where the bridge meets the rim
      const hx = cx + sd * (R + W * 0.55);
      const hinge = poly(cr([[hx - 0.9, LY - 3.2], [hx + 0.9, LY - 3.2], [hx + 1.1, LY - 0.6], [hx - 1.1, LY - 0.6]], true, 2));
      P.add(hinge, lin(0, LY - 3.2, 0, LY - 0.6, [[0, WOOD.lt], [1, WOOD.sh]]), true, { lc: WOOD.out });
      rivet(P, hx, LY - 1.9, 0.5);
      rivet(P, sd * (LX - R - W * 0.35), LY - 1.6, 0.42);
    }
  }, { out: WOOD.out, lw: LWD });
}
// The glasses' fine beaded chain (2026-11-29, "very detailed", then rigged: glassChain), drawn live beside the
// cached glasses so it can sway: from the near hinge in a soft loop down past her jaw and back up behind her
// side lock, its lowest point swinging with her steps and nods.
function glassChain(ctx, sw) {
  const { x: LX, y: LY, r: R, w: W } = LENS;
  const x0 = LX + R + W * 0.6;
  const y0 = LY - 1.6;
  const pts = [];
  for (let k = 0; k <= 16; k++) {
    const u = k / 16;
    const sag = Math.sin(u * Math.PI * 0.9);
    pts.push([x0 + Math.sin(u * Math.PI) * 1.6 - u * 2 + sw * 4 * sag, y0 + sag * 19]);
  }
  ctx.save();
  ctx.strokeStyle = 'rgba(200,150,44,0.9)';
  ctx.lineWidth = 0.2;
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.stroke();
  ctx.fillStyle = BRASS[1];
  for (let k = 1; k < 16; k += 2) {
    ctx.beginPath();
    ctx.arc(pts[k][0], pts[k][1], 0.32, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}
// ---------- Drawing her head each frame ----------
// q: { face, jig, sway, nod (a sleepy nod's tilt), mouth }
export function drawHeadBack(ctx, a, mode, q, flash) {
  const j = clamp(q.jig ?? 0, -1, 1);
  ctx.save();
  ctx.translate(0, -10);
  ctx.scale(1 + j * 0.03, 1 / (1 + j * 0.03));
  ctx.translate(0, 10);
  aboutPivot(ctx, 0, -22, a.parts?.backHair ?? 0);
  drawPiece(ctx, backPiece(), mode, flash);
  // (each of the six locks along its own three joints, from its root toward its tip)
  BACK_LOCKS.forEach(([, line], i) => {
    const chain = a.parts?.[`bh${i}Chain`] ?? [a.parts?.[`bh${i}`] ?? 0];
    bentPiece(ctx, backLockPiece(i), mode, flash, [line[0], alongLine(line, 0.4), alongLine(line, 0.72)], chain);
  });
  ctx.restore();
}
export function drawHeadFront(ctx, a, mode, q, flash) {
  const t = a.t ?? 0;
  const f = FACES.includes(q.face) ? q.face : 'sleepy';
  const blink = !EXPR[f].closed && (t % 4.6) < 0.16;
  // (her face on its bones when her pose has set them; the whole-face pictures otherwise: sheets, tests)
  if (q.bones) drawFaceBones(ctx, a, mode, q.bones, flash);
  else drawPiece(ctx, facePiece(f, blink, q.mouth ?? null), mode, flash);
  // (her glasses over her face, under her hair; their outline drawn again in the fill pass, the face having
  // covered it)
  const P = a.parts ?? {};
  ctx.save();
  // (their parts: glasses tilts them about her nose, glassesY slides them down it, + down)
  ctx.translate(0, P.glassesY ?? 0);
  aboutPivot(ctx, 0, LENS.y - 2, P.glasses ?? 0);
  if (mode === 'fill') drawPiece(ctx, glassesPiece(), 'line', 0);
  drawPiece(ctx, glassesPiece(), mode, flash);
  if (mode === 'fill') glassChain(ctx, P.glassChain ?? 0);
  ctx.restore();
  const sw = clamp(q.sway ?? 0, -0.08, 0.08);
  const at = (k) => {
    ctx.translate(0, -30);
    ctx.rotate(sw * k);
    ctx.translate(0, 30);
  };
  // (the side locks, her braid, her tufts, then the crown and the fringe's locks over their roots; each piece's
  // outline drawn again over her face in the fill pass, the face's fill having covered it: Lady Marigold's way.
  // 2026-11-30, more bones: each bends along its own joints from its root (BEND), pinned; a fringe lock turns
  // with the whole fringe first.)
  const list = [
    [sidePiece(-1), 0.3, 'sideL', -18, -14],
    [sidePiece(1), 0.3, 'sideR', 18, -14],
    [braidPiece(), 0.3, 'braid', -20.2, -4],
    [tuftPiece(-1), 0.2, 'tuftL', -13.4, -24.6],
    [tuftPiece(1), 0.2, 'tuftR', 13.4, -24.6],
    [topPiece(), 0.35, 'fringe', 0, -27],
    ...FRINGE_LOCKS.map((l, i) => [fringeLockPiece(i), 0.35, `fr${i}`, 0, -27]),
  ];
  const BEND = {
    sideL: { joints: [SIDE_LOCKS(-1)[0][0][0], alongLine(SIDE_LOCKS(-1)[0][0], 0.45), alongLine(SIDE_LOCKS(-1)[0][0], 0.8)] },
    sideR: { joints: [SIDE_LOCKS(1)[0][0][0], alongLine(SIDE_LOCKS(1)[0][0], 0.45), alongLine(SIDE_LOCKS(1)[0][0], 0.8)] },
    braid: { joints: [[-20.2, -4], [-19.7, 3], [-19.3, 10]] },
    tuftL: { joints: [[-13.4, -24.6], [-17, -32]] },
    tuftR: { joints: [[13.4, -24.6], [17, -32]] },
  };
  FRINGE_LOCKS.forEach(([line], i) => {
    BEND[`fr${i}`] = { joints: [line[0], alongLine(line, 0.5)], under: 'fringe' };
  });
  const put = (pc, k, part, px, py, m2, fl) => {
    const B = BEND[part];
    at(k);
    if (B?.under) aboutPivot(ctx, px, py, P[B.under] ?? 0);
    if (B) bentPiece(ctx, pc, m2, fl, B.joints, P[`${part}Chain`] ?? [P[part] ?? 0]);
    else {
      aboutPivot(ctx, px, py, P[part] ?? 0);
      drawPiece(ctx, pc, m2, fl);
    }
  };
  const over = (pc) => !pc.key.startsWith('nq:tuft') && pc.key !== 'nq:braid';
  // (a group's outlines over her face first, then the group: no lock's outline over the one before it)
  const groupOf = (key) => (key.startsWith('nq:fr') || key === 'nq:top' ? 'top' : key);
  for (let i = 0; i < list.length; ) {
    let j = i + 1;
    while (j < list.length && groupOf(list[j][0].key) === groupOf(list[i][0].key)) j++;
    const grp = list.slice(i, j);
    if (mode === 'fill') {
      for (const [pc, k, part, px, py] of grp) {
        if (!over(pc)) continue;
        ctx.save();
        ctx.clip(HEAD());
        put(pc, k, part, px, py, 'line', 0);
        ctx.restore();
      }
    }
    for (const [pc, k, part, px, py] of grp) {
      ctx.save();
      put(pc, k, part, px, py, mode, flash);
      ctx.restore();
    }
    if (groupOf(grp[0][0].key) === 'top' && mode === 'fill') {
      // (her brows showing faintly through the bangs)
      ctx.save();
      ctx.globalAlpha *= 0.6;
      if (q.bones) {
        const PB = new Painter({ out: T.out, lw: LWD });
        browsBones(PB, HEAD(), q.bones.brows);
        PB.paint(ctx, Math.hypot(ctx.getTransform().a, ctx.getTransform().b), 'fill');
      } else drawPiece(ctx, browsPiece(f), 'fill', flash);
      ctx.restore();
    }
    i = j;
  }
}
