// The Blizzard Ermine's parts (2026-12-09, Frozen Peak: concept tv/studio/concept/peak-lineup.png). A white stoat in
// its winter coat, standing up tall the way stoats do, surfing the blizzard on its own long knitted scarf: red and
// cream stripes, wound once round its neck, the rest its board. Gold-rimmed goggles on its forehead. Its own face:
// big glossy navy almonds tilted up at their outer corners, lit from below by a bright rim, tiny brow tufts, a pink
// button nose and a little w mouth. Its tail long and thin with the ermine's black tip.
//
// Every part is a piece of the bosses' kit in the creature base's design units (a third of a game pixel; the ground at
// y 0, its middle at x 0, y up negative, facing +x); the painter (index.js) puts each on its bone. Its fur is sleek:
// smooth edges, a few soft tufts only at its cheeks and chest; shaded cool lilac; a soft blue-grey ink, outer edge only.
import { clamp, cr, poly, ell, ribbon, swell, rgba, mixHex, lin, rad, piece } from '../bossart/kit.js';
import { eyeGeom } from '../bossart/face.js';

// its arms sit closer in than the base's (a slim body), a touch lower
export const ARM_SHIFT = { N: [-5, 3], F: [5, 3] };
// its joints at rest (the creature base's, with its own arms)
export const JD = {
  hip: [0, -34], navel: [0, -39.2], ribs: [0, -45.6], stern: [0, -63.2], neck: [1, -67], crown: [1, -108],
  shF: [-9, -56], elF: [-10.2, -45.6], wrF: [-10.5, -36.2], shN: [9, -56], elN: [10.2, -45.6], wrN: [10.5, -36.2],
  hipF: [-8.2, -34], kneeF: [-8.2, -21], ankF: [-8.2, -8], hipN: [8.2, -34], kneeN: [8.2, -21], ankN: [8.2, -8],
};
export const C = {
  fur: '#fffdf9', furL: '#ffffff', furD: '#e6e4f2', furDD: '#cfcbe4', ink: '#9b97bd', belly: '#fff6e6', bellyD: '#f1e2c8',
  pink: '#ffb3c4', pinkD: '#f08aa2', nose: '#ff8fa8', noseD: '#e0647f', tip: '#3c3858', tipL: '#5d5880', tipInk: '#2c2944',
  iris: '#2a2850', irisM: '#3d3f7e', rim: '#8fe0ff', rimL: '#d8f6ff', shine: '#ffffff', brow: '#b3aed0', mouth: '#6c5a7a', blush: '#ffb0c6',
  gold: '#e0b45e', goldL: '#ffe2a0', goldD: '#b8863c', goldInk: '#94692e', lens: '#8fd6f0', lensL: '#e2f8ff', lensD: '#4ea6cc', strap: '#8a6a9a', strapD: '#6c5280',
  red: '#e8566a', redL: '#ff8a96', redD: '#c23c52', cream: '#fff2dc', creamD: '#efd9b6', scarfInk: '#a8404e',
};
export const LW = 1.25;

// a smooth closed shape through `pts`
const blob = (pts, n = 6) => poly(cr(pts, true, n));
// its fur's light: from the upper left, cool lilac in the shade
const furFill = (x0, y0, x1, y1) => lin(x0, y0, x1, y1, [[0, C.furL], [0.45, C.fur], [0.8, C.furD], [1, C.furDD]]);

// ---------- body ----------
// Its hips: a slim rounded seat, the haunches fuller behind (it stands, a stoat's long back curving down into them).
const HIPS = [[-12.6, -52], [-15.6, -42], [-15.4, -32], [-10, -25], [0, -23], [9.6, -25], [14.6, -31], [15, -42], [12, -52]];
export function hipsPiece() {
  return piece('er:hips', [-20, -56, 20, -18], (P) => {
    const s = P.add(blob(HIPS), furFill(-12, -44, 12, -26));
    P.band(s, [[-13, -40], [-12, -31], [-6, -27]], swell(2.4, 0.2), rgba(C.furDD, 0.55), { blur: 1 });
    // (its pale belly carries on down its front)
    P.detail(ell(4.6, -40, 7.4, 12, 0.08), rgba(C.belly, 0.9), { clip: s, blur: 1.6 });
  }, { out: C.ink, lw: LW });
}
// Its chest: long and lean up to the neck, the pale bib down its front with a soft tuft at the top.
const CHEST = [[-13.4, -40], [-11.6, -52], [-8, -62], [-3, -67.6], [4, -67.6], [8.6, -62.4], [11.8, -52], [13.6, -40]];
export function chestPiece() {
  return piece('er:chest', [-18, -74, 18, -34], (P) => {
    const s = P.add(blob(CHEST), furFill(-10, -66, 10, -44));
    P.band(s, [[-12, -62], [-12.2, -52], [-11, -45]], swell(2.6, 0.2), rgba(C.furDD, 0.5), { blur: 1 });
    // the bib: cream, its edge two soft tufts
    const bib = blob([[-1, -65], [6.4, -64], [10.4, -56], [11.4, -44], [7, -38], [0.4, -40], [-1.6, -50], [-2.4, -58]]);
    P.detail(bib, lin(0, -64, 0, -40, [[0, C.belly], [1, mixHex(C.belly, C.bellyD, 0.4)]]), { clip: s, blur: 1.2 });
    for (const [x, y] of [[2.4, -55], [3.2, -49.6]]) P.band(s, [[x - 1.6, y - 1.2], [x, y], [x - 1, y + 1.6]], swell(0.55, 0.08), rgba(C.bellyD, 0.8), { blur: 0.2 });
    P.glow(s, -4, -61, 6, C.furL, 0.7);
  }, { out: C.ink, lw: LW });
}

// ---------- head ----------
// Its head: a big round chibi head, a stoat's: broad across the crown, its cheeks puffed out low with two soft tufts
// each side, a little rounded muzzle in front. Drawn turned a touch to its front (+x).
const HEAD = [[-17, -90], [-14.6, -101.6], [-6, -108.4], [5.6, -109.2], [15.6, -103.6], [20.4, -92], [20.2, -82], [16.8, -75.4], [10, -70.8], [2, -69.6], [-6.4, -71], [-13.2, -75], [-16.8, -81.6]];
export const HEAD_C = [2, -89];
export function headPiece() {
  return piece('er:head', [-25, -114, 25, -64], (P) => {
    const s = P.add(blob(HEAD, 7), rad(-2, -100, 34, [[0, C.furL], [0.5, C.fur], [0.85, C.furD], [1, C.furDD]], -4, -102));
    // cheek tufts (soft, round, never spikes): two each side
    for (const [x, y, o] of [[-16.4, -79.6, -1], [19.4, -80.4, 1], [17.2, -76, 1]]) {
      P.add(blob([[x - o * 0.6, y - 2], [x + o * 1.4, y - 0.6], [x + o * 1, y + 1.4], [x - o * 0.8, y + 1.8]], 4), C.fur);
    }
    // its muzzle: a soft pale rise in front, the shade beneath its jaw
    P.detail(ell(5.4, -77, 8.6, 5.6), rgba(C.furL, 0.9), { clip: s, blur: 1.2 });
    P.band(s, [[-11, -73.4], [-2, -70.8], [9, -71.2], [16, -75]], swell(2.2, 0.3), rgba(C.furDD, 0.6), { blur: 1.1 });
    P.glow(s, -6, -101, 9, '#ffffff', 0.8);
  }, { out: C.ink, lw: LW });
}
// Its ears: small, round, a pink inside; the far one behind its head, the near one too (they sit on its crown).
export const EAR_ROOT = { F: [-11.6, -103], N: [12.6, -104.6] };
export function earPiece(k) {
  const [x, y] = EAR_ROOT[k];
  const o = k === 'N' ? 1 : -1;
  return piece(`er:ear:${k}`, [x - 9, y - 12, x + 9, y + 4], (P) => {
    const s = P.add(blob([[x - 5.6, y + 2], [x - 6, y - 4.4], [x - 2.4, y - 8.6], [x + 2.6, y - 8.8], [x + 6, y - 4.4], [x + 5.6, y + 2]], 6), lin(x, y - 9, x, y + 2, [[0, C.furL], [1, C.furD]]));
    P.detail(blob([[x - 3.2, y + 1], [x - 3.4, y - 3.6], [x - 0.6, y - 6.4], [x + 2.4, y - 5.6], [x + 3.4, y - 2.6], [x + 3, y + 1]], 6), lin(x, y - 6, x, y + 1, [[0, C.pink], [1, C.pinkD]]), { clip: s });
    P.glow(s, x - o * 2, y - 6, 3, '#ffffff', 0.6);
  }, { out: C.ink, lw: LW });
}

// ---------- face ----------
// Its eyes (the face kit's upturned family, its own proportions): big dark navy almonds with no white, the outer
// corner lifted; a bright rim of light along the bottom (the snow's glare from below), one big shine and one small.
// (its own eye shape: a full round almond, deep at the bottom, the outer corner tipped up, the inner corner low and
// soft: a stoat's bright bead made big)
const ER_EYE = { inner: [-0.5, 0.18], outer: [0.5, -0.2], top: [[-0.3, -0.26], [0.04, -0.42], [0.34, -0.4]], bot: [[0.38, 0.2], [0.04, 0.46], [-0.3, 0.42]] };
export const EYES = [[-4.6, -86.2, -1, 0.86], [11.8, -86.6, 1, 1]];
const EYE_W = 8.6;
const EYE_H = 9.2;
const EXPR = {
  idle: { eye: {}, brow: 0, mouth: 'w' },
  blink: { closed: 'down', brow: 0, mouth: 'w' },
  happy: { closed: 'happy', brow: -0.4, mouth: 'open' },
  angry: { eye: { lid: 0.26, cross: 1.4 }, brow: 1, mouth: 'grit' },
  focus: { eye: { lid: 0.16, cross: 0.8 }, brow: 0.6, mouth: 'flat' },
  sniff: { closed: 'happy', brow: -0.2, mouth: 'o' },
  surprised: { eye: { lid: -0.1 }, brow: -1, mouth: 'o' },
  hurt: { closed: 'hurt', brow: -1, mouth: 'open' },
  dizzy: { closed: 'dizzy', brow: -1, mouth: 'open' },
};
export const ER_FACE_TABLE = EXPR;
function openEye(P, clip, x, y, w, h, o, sp, close) {
  const g = eyeGeom(ER_EYE, x, y, w, h, o, { lid: sp.lid ?? 0, cross: sp.cross ?? 0, close });
  const shape = P.add(poly(cr([...g.top, ...g.bot.slice(1, -1)], true, 6)), lin(x, y - h * 0.5, x, y + h * 0.45, [[0, C.iris], [0.6, C.irisM], [1, mixHex(C.irisM, C.rim, 0.35)]]), false, { clip });
  if (close > 0.85) return;
  // (the rim of light along its bottom, and the glare it throws up into the eye)
  P.band(shape, g.bot.map(([px, py]) => [px, py - 0.4]), swell(1.3, 0.2), rgba(C.rim, 0.95), { blur: 0.3 });
  P.glow(shape, x + o * 0.4, y + h * 0.36, w * 0.36, C.rimL, 0.5);
  // shines: a big round one up toward its inner corner, a tiny one low on the outside
  P.detail(ell(x - o * w * 0.12, y - h * 0.16, w * 0.17, h * 0.15), C.shine, { clip: shape });
  P.detail(ell(x + o * w * 0.2, y + h * 0.12, w * 0.07, h * 0.06), rgba(C.shine, 0.9), { clip: shape });
  // (its top lid: a soft dark line, flicked up at the outer corner)
  P.band(clip, g.top, (u) => 0.35 + 0.9 * Math.sin(Math.PI * Math.min(1, u * 0.9 + 0.1)), C.iris, { n: 6 });
  const e = g.top[g.top.length - 1];
  P.band(clip, [e, [e[0] + o * 1.2, e[1] - 1], [e[0] + o * 1.6, e[1] - 2]], (u) => 0.8 - u * 0.5, C.iris, { n: 3 });
}
function closedEye(P, clip, x, y, w, o, kind) {
  if (kind === 'dizzy') {
    const sp = [];
    for (let i = 0; i <= 36; i++) {
      const an = i * 0.44 * o;
      const r = 0.2 + i * 0.1;
      sp.push([x + Math.cos(an) * r, y + Math.sin(an) * r * 0.9]);
    }
    P.band(clip, sp, () => 0.6, C.iris, { n: 1 });
    return;
  }
  if (kind === 'hurt') {
    const tip = [x - o * w * 0.28, y];
    P.band(clip, [[x + o * w * 0.4, y - 2.6], [x + o * w * 0.06, y - 1], tip], (u) => 0.6 + u * 0.6, C.iris, { n: 4 });
    P.band(clip, [tip, [x + o * w * 0.06, y + 1.4], [x + o * w * 0.4, y + 2.8]], (u) => 1.2 - u * 0.6, C.iris, { n: 4 });
    return;
  }
  const up = kind === 'happy' ? -1 : 1;
  // (a soft curve lifted at its outer end, as its open eye is)
  const line = [[x - o * w * 0.5, y + 0.6], [x - o * w * 0.1, y + up * 2], [x + o * w * 0.3, y + up * 1.6], [x + o * w * 0.56, y - 1.2]];
  P.band(clip, line, (u) => 0.45 + 1.1 * Math.sin(Math.PI * Math.min(1, u * 0.85 + 0.08)), C.iris, { n: 6 });
}
function mouth(P, clip, kind) {
  const x = 5.6;
  const y = -75.2;
  if (kind === 'w') {
    P.band(clip, [[x - 3, y - 0.4], [x - 1.6, y + 1], [x, y], [x + 1.6, y + 1], [x + 3, y - 0.4]], () => 0.5, C.mouth, { n: 3 });
  } else if (kind === 'open' || kind === 'o') {
    const r = kind === 'o' ? 1.7 : 2.4;
    const m = P.add(ell(x, y + 1, r, r * 0.95), C.mouth, false, { clip });
    P.detail(ell(x, y + 2.2, r * 0.7, r * 0.5), C.nose, { clip: m });
  } else if (kind === 'grit') {
    const m = P.add(poly(cr([[x - 3.2, y], [x, y - 0.6], [x + 3.2, y], [x + 2.6, y + 2], [x - 2.6, y + 2]], true, 4)), C.mouth, false, { clip });
    P.detail(poly([[x - 2.8, y - 0.2], [x + 2.8, y - 0.2], [x + 2.6, y + 0.8], [x - 2.6, y + 0.8]]), '#ffffff', { clip: m });
  } else P.band(clip, [[x - 2.4, y + 0.6], [x + 2.4, y + 0.6]], () => 0.5, C.mouth, { n: 2 });
}
// One face: `lid` its open eyes closing (a blink, or on the way to a shut face), `grow` a shut eye's curve coming or
// going (the face kit's switch); both in steps, so few pictures are kept.
export function facePiece(name, lid = 0, grow = 1) {
  const ex = EXPR[name] ?? EXPR.idle;
  const L = Math.round(clamp(lid, 0, 1) * 12) / 12;
  const G = Math.round(clamp(grow, 0.25, 1) * 8) / 8;
  return piece(`er:face:${name}:${L}:${G}`, [-14.8, -98, 22, -68], (P) => {
    const head = blob(HEAD, 7);
    // its cheeks: a soft pink flush below each eye
    for (const [bx, k] of [[-6.6, 0.8], [15.6, 1]]) P.detail(ell(bx, -79.6, 3.6 * k, 1.8), rgba(C.blush, 0.6), { clip: head, blur: 0.9 });
    EYES.forEach(([x, y, o, k]) => {
      if (ex.closed) {
        const Q = G < 1 ? squash(P, y, G) : P;
        closedEye(Q, head, x, y, EYE_W * k, o, ex.closed);
      } else openEye(P, head, x, y, EYE_W * k, EYE_H * k, o, ex.eye ?? {}, L);
      // (a tiny round brow tuft above each, slanting with its mood: + cross, - worried)
      const b = ex.brow ?? 0;
      P.band(head, [[x - o * 2.4, y - 7.4 + o * 0 + b * 1.1], [x + o * 0.2, y - 8.4 - b * 0.1], [x + o * 2.2, y - 8.2 - b * 0.9]].map(([px, py]) => [px, py + (o < 0 ? 0 : 0)]), swell(0.75, 0.15), C.brow, { n: 4 });
    });
    // its nose: a pink rounded button, a shine on top
    const n = P.add(poly(cr([[3.2, -80.4], [8, -80.6], [7, -78], [5.6, -77.2], [4.2, -78]], true, 4)), lin(5.6, -81, 5.6, -77, [[0, C.nose], [1, C.noseD]]), false, { clip: head });
    P.detail(ell(4.9, -80, 1, 0.45), rgba('#ffffff', 0.85), { clip: n });
    mouth(P, head, ex.mouth);
  }, { out: C.ink, lw: LW });
}
// (a painter whose lines are squashed toward the line y by sy: a shut eye coming or going)
function squash(P, y, sy) {
  const sq = (pts) => pts.map(([px, py]) => [px, y + (py - y) * sy]);
  return { band: (clip, pts, ...r) => P.band(clip, sq(pts), ...r) };
}

// ---------- goggles ----------
// Gold-rimmed round goggles pushed up on its forehead, a soft purple strap round its head.
export const GOG = { y: -100.6, L: [-3.6, -100.6], R: [11.4, -101], r: 5.4 };
export function gogglePiece() {
  return piece('er:gog', [-16.2, -110, 24, -92], (P) => {
    // the strap across its crown, behind the lenses
    P.add(poly(ribbon([[-16.4, -97.6], [-8, -101.4], [4, -102.6], [14, -102], [20, -98.4]], (u) => 1.5 + 0.2 * Math.sin(Math.PI * u), { n: 6 })), lin(0, -104, 0, -98, [[0, C.strap], [1, C.strapD]]), true, { lc: C.strapD });
    for (const [x, y, k] of [[...GOG.L, 0.9], [...GOG.R, 1]]) {
      const r = GOG.r * k;
      P.add(ell(x, y, r + 1.4, r + 1.3), lin(x, y - r, x, y + r, [[0, C.goldL], [0.5, C.gold], [1, C.goldD]]), true, { lc: C.goldInk });
      const l = P.add(ell(x, y, r, r * 0.95), rad(x - 1.6, y - 1.8, r * 1.3, [[0, C.lensL], [0.55, C.lens], [1, C.lensD]]), false);
      P.detail(poly(cr([[x - r * 0.55, y - r * 0.1], [x - r * 0.2, y - r * 0.6], [x + r * 0.1, y - r * 0.55], [x - r * 0.3, y]], true, 3)), rgba('#ffffff', 0.85), { clip: l });
      P.detail(ell(x + r * 0.42, y + r * 0.42, r * 0.14, r * 0.12), rgba('#ffffff', 0.7), { clip: l });
    }
    // (the bridge between the lenses)
    P.add(poly(ribbon([[GOG.L[0] + 5.6, -100.4], [GOG.R[0] - 6, -100.8]], () => 0.9, { n: 2 })), C.gold, true, { lc: C.goldInk });
  }, { out: C.goldInk, lw: LW });
}

// ---------- arms and legs ----------
// Slim arms (a stoat's are short and quick), white, ending in a round paw with a pink pad.
export function upperArmPiece(k) {
  const [s, e] = [JD[`sh${k}`], JD[`el${k}`]];
  return piece(`er:ua:${k}`, [s[0] - 8, s[1] - 6, s[0] + 8, e[1] + 6], (P) => {
    P.add(poly(ribbon([[s[0], s[1] - 1], [e[0], e[1]]], (u) => 4.2 - u * 0.6, { n: 4 })), furFill(s[0] - 4, s[1], s[0] + 4, e[1]));
  }, { out: C.ink, lw: LW });
}
export function forearmPiece(k) {
  const [e, w] = [JD[`el${k}`], JD[`wr${k}`]];
  return piece(`er:fa:${k}`, [e[0] - 8, e[1] - 6, e[0] + 8, w[1] + 6], (P) => {
    P.add(poly(ribbon([[e[0], e[1]], [w[0], w[1]]], (u) => 3.6 - u * 0.5, { n: 4 })), furFill(e[0] - 4, e[1], e[0] + 4, w[1]));
  }, { out: C.ink, lw: LW });
}
export function pawPiece(k) {
  const [x, y] = JD[`wr${k}`];
  return piece(`er:paw:${k}`, [x - 7, y - 4, x + 7, y + 8], (P) => {
    const s = P.add(blob([[x - 3.4, y - 0.6], [x + 3.4, y - 0.6], [x + 4, y + 3], [x + 1.8, y + 5.4], [x - 1.8, y + 5.4], [x - 4, y + 3]], 5), furFill(x - 3, y, x + 3, y + 6));
    for (const dx of [-1.6, 0, 1.6]) P.detail(ell(x + dx, y + 4.8, 0.7, 0.5), rgba(C.pinkD, 0.6), { clip: s });
  }, { out: C.ink, lw: LW });
}
export function thighPiece(k) {
  const [h, n] = [JD[`hip${k}`], JD[`knee${k}`]];
  return piece(`er:th:${k}`, [h[0] - 12, h[1] - 12, h[0] + 12, n[1] + 7], (P) => {
    // (a stoat's haunch: big and round, the knee tucked in under it)
    const c = [(h[0] + n[0]) / 2 + 1.6, (h[1] + n[1]) / 2 - 1];
    const s = P.add(ell(c[0], c[1], 9.4, 9), rad(c[0] - 3, c[1] - 4, 13, [[0, C.furL], [0.55, C.fur], [1, C.furD]]));
    P.band(s, [[c[0] - 8, c[1] + 3], [c[0] - 2, c[1] + 8.4], [c[0] + 6, c[1] + 6.6]], swell(1.6, 0.2), rgba(C.furDD, 0.5), { blur: 0.8 });
  }, { out: C.ink, lw: LW });
}
export function shinPiece(k) {
  const [n, a] = [JD[`knee${k}`], JD[`ank${k}`]];
  return piece(`er:sh:${k}`, [n[0] - 8, n[1] - 5, n[0] + 8, a[1] + 5], (P) => {
    P.add(poly(ribbon([[n[0] + 0.8, n[1]], [a[0], a[1]]], (u) => 4 - u * 0.6, { n: 4 })), furFill(n[0] - 4, n[1], n[0] + 4, a[1]));
  }, { out: C.ink, lw: LW });
}
// its hind paw: long and narrow, a stoat's, toes forward
export function footPiece(k) {
  const [x, y] = JD[`ank${k}`];
  return piece(`er:ft:${k}`, [x - 7, y - 5, x + 12, y + 9], (P) => {
    const s = P.add(blob([[x - 3.6, y - 1.4], [x + 2, y - 1], [x + 6.6, y + 4.4], [x + 7.2, y + 6.8], [x + 4.6, y + 8], [x - 3, y + 8], [x - 4.4, y + 4]], 6), furFill(x - 4, y, x + 7, y + 8));
    P.band(s, [[x - 3, y + 7.4], [x + 2, y + 7.8], [x + 6.6, y + 7]], swell(0.9, 0.2), rgba(C.furDD, 0.7), { blur: 0.4 });
    for (const dx of [3.4, 5.4]) P.band(s, [[x + dx, y + 6], [x + dx + 0.4, y + 7.8]], () => 0.3, rgba(C.ink, 0.5), { n: 2 });
  }, { out: C.ink, lw: LW });
}

// ---------- tail ----------
// Its tail: long and thin, its last third the ermine's black tip, a round end; drawn along its chain each frame.
export const TAIL_ROOT = [-10.6, -33];
export const TAIL_SEG = [9, 8.4, 7.8, 7.2, 6.6];
export function tailPath(pts) {
  const w = (u) => 3.4 - u * 1.2 + (u > 0.66 ? Math.sin(Math.PI * (u - 0.66) / 0.34) * 1.1 : 0);
  return poly(ribbon(pts, w, { n: 6 }));
}

// ---------- scarf ----------
// Wound once round its neck: a thick knitted roll, red and cream stripes, the knot in front.
export function collarPiece(f = 0) {
  // (its knot at its front, slid round to the middle as it turns to face us)
  const F = Math.round(clamp(f, 0, 1) * 8) / 8;
  const kx = -8.4 * F;
  return piece(`er:collar:${F}`, [-17, -72, 17, -56], (P) => {
    const roll = P.add(blob([[-12.6, -66], [-6, -69.4], [4, -69.8], [11.6, -67], [13.2, -62.6], [10, -59.4], [2, -58.6], [-7, -59.2], [-12.8, -61.6]], 6), C.red, true, { lc: C.scarfInk });
    // cream stripes round it, bending with the roll
    for (const x of [-8, -1, 6]) P.detail(poly(cr([[x - 1.6, -70], [x + 1.4, -70], [x + 2.6, -64], [x + 1.4, -58], [x - 1.6, -58], [x - 0.4, -64]], true, 3)), C.cream, { clip: roll });
    // knit: soft little v ribs, light on top, shade underneath
    for (let x = -11; x <= 12; x += 2.4) P.band(roll, [[x - 0.8, -66], [x, -64.6], [x + 0.8, -66]], () => 0.3, rgba(C.redD, 0.45), { n: 2 });
    P.band(roll, [[-12, -60.4], [0, -58.8], [12.4, -61]], swell(1.6, 0.3), rgba(C.redD, 0.55), { blur: 0.6 });
    P.glow(roll, -4, -68.4, 5, '#ffffff', 0.45);
    // the knot, in front
    P.add(blob([[6.6 + kx, -66.4], [11 + kx, -66.6], [12 + kx, -62.6], [9.2 + kx, -60.2], [6 + kx, -61.6]], 5), lin(8, -67, 8, -60, [[0, C.redL], [1, C.red]]), true, { lc: C.scarfInk });
  }, { out: C.scarfInk, lw: LW });
}
// The scarf's loose end, from the knot, and its board: both drawn live each frame along their own wavy lines
// (index.js), striped by stripeBand.
export const KNOT = [9, -62];
