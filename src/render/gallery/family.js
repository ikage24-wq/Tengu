// The family of the house, as they sit for their portraits (2026-11-28; the player: "The portraits needs
// to be more detailed"). Painted with the bosses' fine kit, each their own face, hair and dress, head and
// shoulders, chin at (0, 0) in its own units (the head ~24 across); drawn clipped inside a frame
// (render/gallery/index.js). `mood`: 'calm', 'smile' (it locked), 'pout' (wrong keepsake).
//   0 Lord Ambrose     long kind face, swept dark hair with a side parting, a curled moustache; a
//                      silk top hat with a ribbon band and buckle; navy coat with velvet lapels, a gold
//                      waistcoat, a cravat with a pearl pin, a watch chain
//   1 little Marigold  round face, big violet eyes, golden bangs and ringlets, a big pink satin bow;
//                      a pink dress with puffed sleeves and a lace collar, a pearl necklace
//   2 Dame Primrose    soft wide face, round gold spectacles, a white bun with waves under a lace cap
//                      tied with a ribbon; a lavender dress, a lace jabot, a cameo, pearl earrings, a
//                      knitted shawl
//   3 Master Pip       round chubby face, freckles, green eyes, tousled ginger locks; a white sailor
//                      cap with a navy band and ribbon tails; a sailor collar with stripes, a red knot
import { TAU, lerp, cr, poly, ell, rgba, mixHex, lin, rad, ribbon, swell, taper, hlock, piece, star4 } from '../bossart/kit.js';

export const OUT = '#3a1e30';
const INK = '#3a2030';
const SKIN = { hi: '#fff6ee', lt: '#ffe6d6', base: '#fcd4c0', sh: '#eeb29c', deep: '#d08a78', blush: '#ff8fa8' };
const GILT = ['#fff6d2', '#f6da8e', '#dcae52', '#a8782e', '#6e4a1c'];
const PEARL = ['#ffffff', '#f4eef8', '#d8cce6'];
const HAIR = [
  { hi: '#b8a2c0', lt: '#7a6684', base: '#56445e', sh1: '#3e2e48', sh2: '#2a1e34', deep: '#1c1424' },
  { hi: '#fffbe2', lt: '#ffeaa0', base: '#ffd062', sh1: '#eca83a', sh2: '#c07a22', deep: '#8a5016' },
  { hi: '#ffffff', lt: '#f6f2fc', base: '#e4deee', sh1: '#c2b6d4', sh2: '#9c8eb4', deep: '#786a92' },
  { hi: '#ffdcb6', lt: '#f4ae74', base: '#d47e44', sh1: '#ac5c2a', sh2: '#7e401c', deep: '#582c12' },
];
const IRIS = ['#8a5e3e', '#6a6ae0', '#7a8ab0', '#3aa070'];
const rect = (x, y, w, h) => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]]);

// ---------- Faces ----------
// Each head's outline (chin at the bottom, 0, 0).
// Each head's own shape, the right half from the chin (0, 0) up to the crown, mirrored: a defined,
// human head (the player: heads defined, not round balls), each its own build:
//   Lord Ambrose     a grown man's longer face: a neat squared chin, a jaw angle, cheekbones, the
//                    temples narrowing into a high crown
//   little Marigold  a small girl's: a tiny soft chin, full round cheeks widest just under the eyes, a
//                    big rounded brow
//   Dame Primrose    an old lady's softer, wider lower face: a gentle round chin, soft full jowls, the
//                    cheeks broad, the brow a little narrower
//   Master Pip       a boy's: a small chin, chubby cheeks widest low down, a round crown
const HALF = [
  [[0, 0], [3.6, -0.3], [6.8, -1.4], [9.6, -3.6], [13.4, -7.4], [16.4, -11.2], [18.6, -16.4], [19.8, -22.4], [20, -28.4], [19.2, -34.6], [17, -40.6], [13, -46], [7, -49.8], [0, -51.2]],
  [[0, 0], [2.6, -0.4], [5.8, -1.8], [10, -5], [14.6, -8.6], [18.6, -12.8], [21, -17.6], [22, -23], [21.8, -29], [20.4, -35.4], [17, -41.4], [11.6, -45.8], [6, -47.8], [0, -48.4]],
  [[0, 0], [4, -0.5], [8.2, -2], [12.6, -4.6], [16.6, -8.2], [19.6, -12.6], [21.4, -17.8], [22, -23.6], [21.6, -29.8], [20, -36], [16.8, -41.8], [12, -46.4], [6.4, -49.4], [0, -50.2]],
  [[0, 0], [3, -0.5], [6.6, -2], [11.2, -4.8], [15.8, -8.4], [19.8, -12.8], [22.4, -18], [23.2, -24], [22.4, -30.4], [20.2, -36.2], [16.4, -41.4], [11, -45.2], [5.6, -47], [0, -47.4]],
];
const HEAD = HALF.map((h) => [...h, ...h.slice(1, -1).reverse().map(([x, y]) => [-x, y])]);
function headShape(who) {
  return poly(cr(HEAD[who], true, 4));
}
// A big painted eye at (x, y): an iris with its own colour falling to a deep top, a pupil, two lights;
// a thick upper lid line with a soft flick and three lashes at its outer end, a fine lower lid, the lid's
// shade on the white. `side` -1 left, +1 right (the flick goes outward). Moods: 'calm' open; 'smile' a
// happy closed arc with lashes; 'pout' half-lidded, looking aside.
function eye(P, x, y, side, iris, mood, { size = 1, lashes = 3, clip = null } = {}) {
  const s = size;
  if (mood === 'smile') {
    const arc = cr([[x - side * 5.4 * s, y + 1.2 * s], [x - side * 2 * s, y - 2.6 * s], [x + side * 2.4 * s, y - 2.6 * s], [x + side * 5.6 * s, y + 0.8 * s]], false, 4);
    P.add(poly(ribbon(arc, swell(1.7 * s, 0.4), { n: 1 })), INK, false, { clip });
    for (let k = 0; k < 2; k++) P.add(poly(ribbon([[x + side * (4.6 + k * 1.2) * s, y + (0.2 - k * 1.4) * s], [x + side * (7 + k * 1.2) * s, y - (1.2 + k * 1.6) * s]], swell(0.9 * s, 0.1), {})), INK, false, { clip });
    return;
  }
  const h = mood === 'pout' ? 0.62 : 1;
  const ey = y + (1 - h) * 2.6 * s;
  const white = ell(x, ey, 4.6 * s, 5.8 * s * h);
  P.add(white, '#fffdfd', false, { clip });
  const look = mood === 'pout' ? side * -1.2 * s : 0;
  const ir = ell(x + look, ey + 0.4 * s, 3.8 * s, 5.2 * s * h);
  P.add(ir, lin(0, ey - 5 * s * h, 0, ey + 5 * s * h, [[0, mixHex(iris, '#1a1020', 0.62)], [0.45, iris], [1, mixHex(iris, '#ffffff', 0.35)]]), false, { clip: clip ? [clip, white] : white });
  P.detail(ell(x + look, ey + 0.8 * s, 1.8 * s, 2.6 * s * h), mixHex(iris, '#140a18', 0.8), { clip: clip ? [clip, white] : white });
  // a ring of lighter flecks round the pupil, and the iris's rim
  P.detail(ell(x + look, ey + 2.6 * s * h, 2.6 * s, 1.4 * s), rgba(mixHex(iris, '#ffffff', 0.5), 0.6), { clip: ir, blur: 0.3 });
  P.detail(ir, 'rgba(0,0,0,0)', { stroke: rgba(mixHex(iris, '#140a18', 0.7), 0.8), slw: 0.5 * s, clip: white });
  // the lid's shade across the top of the white
  P.detail(ell(x, ey - 4.6 * s * h, 5 * s, 2.6 * s), rgba('#a07090', 0.35), { clip: white, blur: 0.5 });
  // lights
  P.add(ell(x + look - 1.6 * s, ey - 1.8 * s * h, 1.5 * s, 1.8 * s * h), '#ffffff', false, { clip: white });
  P.add(ell(x + look + 1.4 * s, ey + 2.2 * s * h, 0.7 * s, 0.7 * s), rgba('#ffffff', 0.85), false, { clip: white });
  // the upper lid: thick, curved, a flick outward
  const lid = cr([[x - side * 5 * s, ey - 3.4 * s * h], [x - side * 1.4 * s, ey - 6 * s * h], [x + side * 3 * s, ey - 5.6 * s * h], [x + side * 5.8 * s, ey - 3 * s * h], [x + side * 7 * s, ey - 4.4 * s * h]], false, 4);
  P.add(poly(ribbon(lid, taper(2 * s, 1.2 * s, 0.3, 0.2), { n: 1 })), INK, false, { clip });
  for (let k = 0; k < lashes; k++) {
    const bx = x + side * (3.6 + k * 1.2) * s;
    const by = ey - (5.4 - k * 0.6) * s * h;
    P.add(poly(ribbon([[bx, by], [bx + side * 2.2 * s, by - (1.8 - k * 0.3) * s]], swell(0.8 * s, 0.1), {})), INK, false, { clip });
  }
  // the lower lid, fine, and a soft light under it
  P.add(poly(ribbon(cr([[x - side * 3.4 * s, ey + 5 * s * h], [x, ey + 5.8 * s * h], [x + side * 3.6 * s, ey + 4.8 * s * h]], false, 3), swell(0.6 * s, 0.05), { n: 1 })), rgba(INK, 0.7), false, { clip });
}
// Round soft brows, raised in a smile, drawn in and down for a pout.
function brows(P, R, ex, ey, mood, s = 1, clip = null) {
  for (const sd of [-1, 1]) {
    const x = sd * ex;
    const pts = mood === 'pout' ? [[x + sd * 5 * s, ey - 2.4 * s], [x + sd * 1 * s, ey - 0.6 * s], [x - sd * 3.6 * s, ey + 1.2 * s]] : mood === 'smile' ? [[x + sd * 5 * s, ey + 0.4 * s], [x, ey - 2.2 * s], [x - sd * 4 * s, ey - 0.6 * s]] : [[x + sd * 5 * s, ey + 0.6 * s], [x, ey - 1.4 * s], [x - sd * 4 * s, ey]];
    P.add(poly(ribbon(cr(pts, false, 3), swell(1.5 * s, 0.3), { n: 1 })), R.sh1, false, { clip });
  }
}
function mouth(P, x, y, mood, s = 1, clip = null) {
  if (mood === 'smile') {
    const m = poly(cr([[x - 5 * s, y - 1 * s], [x, y - 0.2 * s], [x + 5 * s, y - 1 * s], [x + 3.4 * s, y + 3 * s], [x, y + 4.4 * s], [x - 3.4 * s, y + 3 * s]], true, 3));
    P.add(m, lin(0, y - 1 * s, 0, y + 4.4 * s, [[0, '#7a2a40'], [1, '#c04a64']]), true, { lw: 1, lc: INK, clip });
    P.detail(ell(x, y + 2.8 * s, 2.6 * s, 1.4 * s), '#ff8fa8', { clip: m });
    P.detail(rect(x - 4 * s, y - 1 * s, 8 * s, 1.2 * s), '#ffffff', { clip: m });
  } else if (mood === 'pout') {
    const m = poly(cr([[x, y - 1.4 * s], [x - 2.4 * s, y - 0.6 * s], [x - 2.6 * s, y + 1.2 * s], [x, y + 2.2 * s], [x + 2.6 * s, y + 1.2 * s], [x + 2.4 * s, y - 0.6 * s]], true, 3));
    P.add(m, lin(0, y - 1.4 * s, 0, y + 2.2 * s, [[0, '#e8708c'], [1, '#c04a64']]), true, { lw: 0.9, lc: INK, clip });
    P.detail(ell(x - 0.8 * s, y - 0.2 * s, 0.9 * s, 0.5 * s), rgba('#ffffff', 0.7), { clip: m });
  } else {
    P.add(poly(ribbon(cr([[x - 3.6 * s, y - 0.4 * s], [x, y + 1.6 * s], [x + 3.6 * s, y - 0.4 * s]], false, 3), swell(1.1 * s, 0.2), { n: 1 })), INK, false, { clip });
    P.detail(ell(x, y + 2.6 * s, 1.6 * s, 0.6 * s), rgba(SKIN.deep, 0.4), { clip });
  }
}
// The face's skin: the head, a warm shade under the hairline and down the far side, cheeks with a gloss,
// a little nose.
function face(P, who, mood) {
  const head = headShape(who);
  P.add(head, rad(-6, -30, 40, [[0, SKIN.hi], [0.4, SKIN.lt], [0.8, SKIN.base], [1, SKIN.sh]]), true, { lw: 1.8 });
  const half = HALF[who];
  // the far side of the face, its cheek and jaw, turned a little from the light: a soft shade along
  // its edge, following the shape down to the chin
  const edge = half.slice(1, 10).map(([x, y]) => [x - 2.6, y]);
  P.band(head, edge, 6, rgba(SKIN.sh, 0.5), { blur: 2.2 });
  P.band(head, half.slice(2, 7).map(([x, y]) => [x - 1.2, y - 0.6]), 2.4, rgba(SKIN.deep, 0.35), { blur: 1 });
  // under the jaw on the near side too, lighter
  P.band(head, half.slice(2, 6).map(([x, y]) => [-x + 1.6, y - 0.4]), 2.6, rgba(SKIN.sh, 0.35), { blur: 1.4 });
  // the near cheek's light, the chin's soft light
  P.detail(ell(-11, -19, who === 0 ? 5 : 7, who === 0 ? 7 : 6), rgba(SKIN.hi, 0.6), { clip: head, blur: 2 });
  P.detail(ell(0, -3.6, who === 0 ? 4.4 : 3.2, 2), rgba(SKIN.hi, 0.7), { clip: head, blur: 0.8 });
  if (who === 0) {
    // a man's face: a cheekbone's line and a hint of the chin's square
    for (const sd of [-1, 1]) P.band(head, [[sd * 17, -24], [sd * 14, -17], [sd * 10, -13]], 1.4, rgba(SKIN.sh, 0.45), { blur: 0.8 });
    P.band(head, [[-4, -2.4], [0, -1.6], [4, -2.4]], 1, rgba(SKIN.sh, 0.4), { blur: 0.4 });
  }
  // the hair's shade along the brow
  P.detail(ell(0, -48, 22, 9), rgba(SKIN.deep, 0.35), { clip: head, blur: 2.4 });
  const puff = mood === 'pout' ? 1.25 : 1;
  for (const sd of [-1, 1]) {
    P.detail(ell(sd * 12.5, -12, 5.4 * puff, 3.2 * puff), rgba(SKIN.blush, mood === 'pout' ? 0.75 : 0.5), { clip: head, blur: 1.2 });
    P.detail(ell(sd * 12.5 - 1.6, -13.2, 1.4, 0.8), rgba('#ffffff', 0.75), { clip: head });
  }
  P.add(poly(ribbon(cr([[-1, -16], [0.6, -14.6], [-0.4, -13.6]], false, 3), swell(0.9, 0.2), { n: 1 })), rgba(SKIN.deep, 0.8), false, { clip: head });
  if (mood === 'pout') for (const sd of [-1, 1]) P.detail(ell(sd * 15, -13, 5, 5.4), rgba(SKIN.hi, 0.45), { clip: head, blur: 1.6 });
  return head;
}

// A soft neck under the jaw: narrower at the top, the chin's shadow across it.
const NECK = [[7.4, 9], [6.2, 7.8], [7, 8.6], [6.6, 8.2]];
function neck(P, who) {
  const [t, b] = NECK[who];
  const n = poly(cr([[-t, -6], [t, -6], [t + 0.8, 4], [b, 12], [-b, 12], [-t - 0.8, 4]], true, 3));
  P.add(n, lin(-7, 0, 7, 0, [[0, SKIN.sh], [0.45, SKIN.base], [1, SKIN.sh]]), true, { lw: 1.4 });
  P.detail(ell(0, -3, 8, 4.4), rgba(SKIN.deep, 0.55), { clip: n, blur: 1.4 });
}

// Both arms brought in to hold the keepsake up at the chest (16, 30): sleeves with a fold at the elbow,
// cuffs (lace, or the coat's own); the keepsake, drawn over, hides the hands.
function arms(P, c, cuff) {
  for (const sd of [-1, 1]) {
    const line = sd < 0 ? [[-27, 18], [-28, 40], [-12, 44], [10, 33]] : [[27, 18], [30, 40], [27, 44], [21, 34]];
    const sl = poly(ribbon(cr(line, false, 5), taper(12, 9, 0.1), { n: 6, caps: true }));
    P.add(sl, lin(-30, 0, 30, 0, [[0, c[2]], [0.5, c[0]], [1, c[2]]]), true, { lw: 1.6 });
    P.band(sl, cr(line, false, 5).map(([x, y]) => [x - sd * 2, y - 2]), 1.8, rgba('#ffffff', 0.25));
    P.band(sl, [[line[1][0], line[1][1] - 3], [line[1][0] + sd * -3, line[1][1] + 4]], 1.2, rgba(c[2], 0.8));
    const [ex, ey] = line[3];
    const [px, py] = line[2];
    const a = Math.atan2(ey - py, ex - px);
    const cf = ell(ex - Math.cos(a) * 2.6, ey - Math.sin(a) * 2.6, 3.4, 5.2, a);
    P.add(cf, cuff, true, { lw: 1.2 });
    P.add(ell(ex + Math.cos(a) * 2, ey + Math.sin(a) * 2, 3, 2.6), SKIN.base, true, { lw: 1 });
  }
}

// ---------- The sitters ----------
export function sitterPiece(who, mood) {
  return piece(`gb:sit${who}${mood}`, [-48, -112, 48, 124], (P) => [ambrose, marigold, primrose, pip][who](P, mood), { out: OUT, lw: 1.8 });
}

function ambrose(P, mood) {
  const R = HAIR[0];
  // coat and shoulders
  const coat = poly(cr([[-44, 124], [-42, 22], [-30, 10], [-12, 4], [0, 8], [12, 4], [30, 10], [42, 22], [44, 124]], true, 4));
  P.add(coat, lin(-44, 0, 44, 0, [[0, '#2a3466'], [0.35, '#46569a'], [0.7, '#36447e'], [1, '#222a52']]), true, { lw: 1.8 });
  P.band(coat, [[-30, 14], [-34, 40], [-36, 124]], 4, rgba('#6a7ac0', 0.5));
  // velvet lapels
  for (const sd of [-1, 1]) {
    const lap = poly(cr([[sd * 6, 6], [sd * 16, 6], [sd * 22, 18], [sd * 14, 26], [sd * 18, 44], [sd * 8, 50], [sd * 6, 26]], true, 3));
    P.add(lap, lin(sd * 6, 0, sd * 22, 0, [[0, '#1e2448'], [1, '#2e3870']]), true, { lw: 1.4 });
    P.band(lap, [[sd * 14, 8], [sd * 20, 18]], 1.6, rgba('#8a9ae0', 0.5));
  }
  // the gold waistcoat, its buttons, the watch chain
  const vest = poly(cr([[-7, 18], [7, 18], [8, 124], [-8, 124]], true, 2));
  P.add(vest, lin(-8, 0, 8, 0, [[0, GILT[1]], [0.5, GILT[2]], [1, GILT[3]]]), true, { lw: 1.2 });
  for (let k = 0; k < 3; k++) P.add(ell(0, 28 + k * 9, 1.6, 1.6), GILT[0], true, { lw: 0.7 });
  P.stroke(cr([[2, 36], [10, 42], [18, 40]], false, 4), GILT[0], 0.9);
  // the shirt collar and cravat, a pearl pin
  for (const sd of [-1, 1]) P.add(poly(cr([[sd * 1, 4], [sd * 9, 2], [sd * 8, 10], [sd * 2, 9]], true, 2)), '#ffffff', true, { lw: 1 });
  const crav = poly(cr([[-6, 8], [6, 8], [8, 14], [3, 22], [0, 20], [-3, 22], [-8, 14]], true, 3));
  P.add(crav, lin(0, 8, 0, 22, [[0, '#fff8f2'], [1, '#e2d6ea']]), true, { lw: 1.1 });
  P.band(crav, [[-3, 10], [-2, 20]], 1, rgba('#b8a8cc', 0.6));
  P.add(ell(0, 14, 1.6, 1.6), PEARL[1], true, { lw: 0.6 });
  // neck
  neck(P, 0);
  // ears
  for (const sd of [-1, 1]) {
    const er = ell(sd * 20, -24, 3.4, 5.4);
    P.add(er, SKIN.base, true, { lw: 1.2 });
    P.detail(ell(sd * 20, -24, 1.6, 3), rgba(SKIN.deep, 0.5), { clip: er });
  }
  arms(P, ['#46569a', '#36447e', '#222a52'], '#fff8f2');
  const head = face(P, 0, mood);
  eye(P, -8.6, -24, -1, IRIS[0], mood, { size: 0.86, lashes: 1, clip: head });
  eye(P, 8.6, -24, 1, IRIS[0], mood, { size: 0.86, lashes: 1, clip: head });
  brows(P, R, 8.6, -33, mood, 1, head);
  mouth(P, 0, -6, mood, 0.9, head);
  // the moustache: two soft curled locks
  for (const sd of [-1, 1]) hlock(P, R, [[sd * 0.6, -10], [sd * 6, -11], [sd * 11, -9], [sd * 13, -12], [sd * 11, -14]], taper(3.4, 1.2, 0.2), { shade: sd, gloss: 0.6, fy: [-14, -6], gy: [-12, -10], strands: 1 });
  // hair: swept from a side parting, sideburns
  hlock(P, R, [[-4, -50], [-14, -46], [-20, -36], [-20, -26]], taper(9, 4, 0.25), { shade: 1, fy: [-52, -24], gy: [-48, -40] });
  hlock(P, R, [[20, -28], [20, -38], [14, -47], [2, -51]], taper(5, 9, 0.2), { shade: -1, fy: [-52, -24], gy: [-48, -40] });
  hlock(P, R, [[-4, -51], [4, -46], [12, -44], [18, -40]], taper(8, 4, 0.3), { shade: -1, fy: [-52, -24], gy: [-50, -42], strands: 3 });
  for (const sd of [-1, 1]) hlock(P, R, [[sd * 19, -30], [sd * 20, -22], [sd * 18, -16]], taper(3.4, 2, 0.3), { shade: sd, gloss: 0, fy: [-32, -14], strands: 1 });
  // the top hat, set down on his head to just above the brows: the far half of the brim behind the
  // crown, the crown a little wider at its top (silk, a soft sheen down one side, the moon's rim down
  // the other), a ribbon band sitting right on the brim with a gilt buckle, and the near half of the
  // brim curling up at both sides
  const BR = -40;
  const brimBack = poly(cr([[-25, BR - 2], [-18, BR - 6], [0, BR - 7.4], [18, BR - 6], [25, BR - 2], [0, BR - 3]], true, 3));
  P.add(brimBack, lin(0, BR - 8, 0, BR - 2, [[0, '#3a2e48'], [1, '#1c1424']]), true, { lw: 1.4 });
  const crown = poly(cr([[-14.4, BR - 3], [-15.2, BR - 18], [-16.4, BR - 36], [-15.6, BR - 40], [0, BR - 41.6], [15.6, BR - 40], [16.4, BR - 36], [15.2, BR - 18], [14.4, BR - 3]], true, 3));
  P.add(crown, lin(-16.4, 0, 16.4, 0, [[0, '#120e18'], [0.22, '#2e2438'], [0.36, '#5e4e70'], [0.48, '#3a2e48'], [0.8, '#1e1828'], [1, '#2e2640']]), true, { lw: 1.8 });
  P.band(crown, [[-8, BR - 38], [-8.4, BR - 20], [-8, BR - 8]], 2.6, rgba('#b4a6cc', 0.4));
  P.band(crown, [[14.2, BR - 36], [13.6, BR - 8]], 1.2, rgba('#d8d0ff', 0.35));
  // the top of the crown, seen just from below its rim
  const top = ell(0, BR - 40, 15.8, 2.2);
  P.add(top, lin(0, BR - 42, 0, BR - 38, [[0, '#4a3e5a'], [1, '#1e1828']]), true, { lw: 1.2 });
  // the band, on the brim
  const band = poly(cr([[-14.6, BR - 11], [0, BR - 12.4], [14.6, BR - 11], [14.4, BR - 4], [0, BR - 5.4], [-14.4, BR - 4]], true, 3));
  P.add(band, lin(0, BR - 12, 0, BR - 4, [[0, '#e07a98'], [0.5, '#c0587a'], [1, '#8a3456']]), true, { lw: 1.1 });
  P.band(band, [[-13, BR - 10], [13, BR - 10]], 1, rgba('#ffd0dc', 0.55));
  const buckle = poly(cr([[-4.6, BR - 12], [4.6, BR - 12], [4.6, BR - 4.4], [-4.6, BR - 4.4]], true, 1));
  P.add(buckle, 'rgba(0,0,0,0)', true, { lw: 1.6, lc: GILT[2] });
  P.stroke([[-3.6, BR - 11], [3.6, BR - 11]], GILT[0], 0.6);
  // the near brim, curling up at the sides
  const brim = poly(cr([[-26, BR - 6], [-23, BR - 2.6], [-14, BR - 1.4], [0, BR - 1], [14, BR - 1.4], [23, BR - 2.6], [26, BR - 6], [25, BR - 1.4], [16, BR + 2], [0, BR + 2.6], [-16, BR + 2], [-25, BR - 1.4]], true, 3));
  P.add(brim, lin(0, BR - 6, 0, BR + 3, [[0, '#4a3e5c'], [0.5, '#2a2234'], [1, '#141018']]), true, { lw: 1.5 });
  P.band(brim, [[-24, BR - 3.4], [0, BR - 0.4], [24, BR - 3.4]], 0.9, rgba('#9a8cb8', 0.6));
}

function marigold(P, mood) {
  const R = HAIR[1];
  // ringlets behind, both sides
  // long golden waves either side, each curling up softly at its end
  for (const sd of [-1, 1]) {
    for (const [x0, len, wd, ph] of [[24, 62, 10, 0], [18, 50, 8.4, 1.4], [12, 40, 7, 2.6]]) {
      const pts = [];
      for (let k = 0; k <= 6; k++) pts.push([sd * (x0 + Math.sin(k * 1.1 + ph) * 3.4 + k * 0.6), -36 + (len * k) / 6]);
      const [ex, ey] = pts[6];
      pts.push([ex + sd * 3.6, ey + 4], [ex + sd * 6, ey - 1], [ex + sd * 3, ey - 4]);
      hlock(P, R, pts, taper(wd, wd * 0.5, 0.18, 0.1), { shade: sd, fy: [-40, 30], gy: [-30, -16], strands: 3 });
    }
  }
  // the dress: puffed sleeves, a fitted bodice
  for (const sd of [-1, 1]) {
    const sl = ell(sd * 30, 26, 15, 13);
    P.add(sl, rad(sd * 26, 20, 18, [[0, '#ffd6e6'], [0.6, '#f49ac0'], [1, '#d06a96']]), true, { lw: 1.6 });
    for (let k = 0; k < 3; k++) P.band(sl, [[sd * (20 + k * 7), 14], [sd * (22 + k * 7), 38]], 1.2, rgba('#b8507a', 0.4));
  }
  const bod = poly(cr([[-26, 124], [-24, 22], [-14, 8], [0, 10], [14, 8], [24, 22], [26, 124]], true, 4));
  P.add(bod, lin(-26, 0, 26, 0, [[0, '#e07aa6'], [0.4, '#ffb6d2'], [0.7, '#f494bc'], [1, '#c8608c']]), true, { lw: 1.8 });
  for (const dx of [-10, 0, 10]) P.band(bod, [[dx, 22], [dx * 1.2, 124]], 1.4, rgba('#c0587e', 0.35));
  // the lace collar: two rows of scallops with eyelets
  for (let row = 0; row < 2; row++) {
    for (let k = -4; k <= 4; k++) {
      const x = k * 4.4 + (row ? 2.2 : 0);
      const y = 9 + row * 4 + Math.abs(k) * 0.8;
      const sc = ell(x, y, 3.2, 2.6);
      P.add(sc, '#fffafc', true, { lw: 0.7 });
      P.detail(ell(x, y + 0.4, 0.8, 0.8), rgba('#d8b8cc', 0.9), { clip: sc });
    }
  }
  // the pearl necklace
  for (let k = -5; k <= 5; k++) P.add(ell(k * 2.6, 6 + Math.abs(k) * 0.3 - (k * k) * 0.05 + 8, 1.2, 1.2), rad(k * 2.6 - 0.4, 13, 1.4, [[0, PEARL[0]], [1, PEARL[2]]]), true, { lw: 0.4 });
  neck(P, 1);
  arms(P, ['#ffc4da', '#f494bc', '#c8608c'], '#fffafc');
  const head = face(P, 1, mood);
  eye(P, -9, -21, -1, IRIS[1], mood, { size: 1.08, lashes: 3, clip: head });
  eye(P, 9, -21, 1, IRIS[1], mood, { size: 1.08, lashes: 3, clip: head });
  brows(P, R, 9, -31, mood, 0.9, head);
  mouth(P, 0, -6, mood, 0.9, head);
  // the hair: a crown of soft locks, rounded bangs over the brow
  hlock(P, R, [[0, -48], [-14, -44], [-21, -32], [-22, -22]], taper(10, 5, 0.25), { shade: 1, fy: [-50, -18], gy: [-46, -38] });
  hlock(P, R, [[0, -48], [14, -44], [21, -32], [22, -22]], taper(10, 5, 0.25), { shade: -1, fy: [-50, -18], gy: [-46, -38] });
  const bangs = [[-16, -44, -18, -30], [-8, -47, -10, -32], [0, -48, -1, -33], [8, -47, 9, -32], [16, -44, 17, -30]];
  bangs.forEach(([x0, y0, x1, y1], i) => hlock(P, R, [[x0, y0], [lerp(x0, x1, 0.5) + (i % 2 ? 1 : -1), lerp(y0, y1, 0.55)], [x1, y1]], taper(7, 2, 0.4, 0.2), { shade: i < 2 ? 1 : -1, fy: [-50, -26], gy: [-46, -40], strands: 2 }));
  // the big pink satin bow on top: two loops with folds, a knot, tails
  for (const sd of [-1, 1]) {
    const loop = poly(cr([[sd * 3, -50], [sd * 12, -64], [sd * 26, -62], [sd * 28, -50], [sd * 18, -46], [sd * 6, -48]], true, 4));
    P.add(loop, lin(sd * 3, -64, sd * 28, -46, [[0, '#ffd6e6'], [0.5, '#ff9ec2'], [1, '#d8648e']]), true, { lw: 1.6 });
    P.band(loop, [[sd * 8, -52], [sd * 16, -58], [sd * 24, -56]], 2.4, rgba('#c04a78', 0.4));
    P.band(loop, [[sd * 10, -60], [sd * 20, -62]], 1.6, rgba('#ffffff', 0.65));
    const tail = poly(cr([[sd * 6, -52], [sd * 20, -50], [sd * 28, -44], [sd * 26, -40], [sd * 18, -45], [sd * 6, -48]], true, 3));
    P.add(tail, lin(0, -52, 0, -40, [[0, '#ff9ec2'], [1, '#c8507e']]), true, { lw: 1.2 });
  }
  const knot = ell(0, -51, 5, 4.4);
  P.add(knot, rad(-1, -52, 5, [[0, '#ffc4da'], [1, '#d0588a']]), true, { lw: 1.4 });
  P.detail(ell(-1.4, -52.6, 1.6, 1), rgba('#ffffff', 0.7), { clip: knot });
}

function primrose(P, mood) {
  const R = HAIR[2];
  // the bun behind, its waves
  const bun = ell(0, -54, 15, 11);
  P.add(bun, hairFillLocal(R, -66, -42), true, { lw: 1.6 });
  for (let k = 0; k < 4; k++) P.band(bun, cr([[-12 + k * 2, -60 + k * 3], [0, -64 + k * 3], [12 - k * 2, -60 + k * 3]], false, 3), 1, rgba(R.sh2, 0.45));
  // the shawl and dress
  const dress = poly(cr([[-40, 124], [-38, 22], [-26, 10], [0, 12], [26, 10], [38, 22], [40, 124]], true, 4));
  P.add(dress, lin(-40, 0, 40, 0, [[0, '#6a4e98'], [0.4, '#a888d4'], [0.7, '#8a6ab8'], [1, '#56408a']]), true, { lw: 1.8 });
  // the knitted shawl over her shoulders: a wavy band with a stitch texture
  const shawl = poly(cr([[-40, 30], [-34, 14], [-18, 8], [-10, 24], [-20, 40], [-40, 46]], true, 4));
  const shawl2 = poly(cr([[40, 30], [34, 14], [18, 8], [10, 24], [20, 40], [40, 46]], true, 4));
  for (const sh of [shawl, shawl2]) {
    P.add(sh, lin(-40, 0, 40, 0, [[0, '#f6eef8'], [1, '#d8c8e6']]), true, { lw: 1.4 });
    for (let k = 0; k < 7; k++) P.band(sh, [[-40 + k * 12, 10], [-44 + k * 12, 48]], 0.9, rgba('#b8a4cc', 0.5));
  }
  // the lace jabot and the cameo
  for (let k = 0; k < 4; k++) {
    const j = poly(cr([[-7 + k, 10 + k * 7], [7 - k, 10 + k * 7], [5 - k, 18 + k * 7], [0, 20 + k * 7], [-5 + k, 18 + k * 7]], true, 3));
    P.add(j, '#fffafc', true, { lw: 0.8 });
    P.band(j, [[-5 + k, 16 + k * 7], [5 - k, 16 + k * 7]], 0.6, rgba('#c8b0d8', 0.8));
  }
  const cam = ell(0, 12, 4.4, 5.4);
  P.add(cam, lin(0, 6, 0, 18, [[0, GILT[0]], [1, GILT[3]]]), true, { lw: 1 });
  P.add(ell(0, 12, 3, 4), '#f4b8c8', false);
  P.add(ell(0.4, 11, 1.4, 2), rgba('#ffffff', 0.9), false);
  neck(P, 2);
  // pearl earrings
  for (const sd of [-1, 1]) P.add(ell(sd * 21, -14, 1.8, 2.2), rad(sd * 21 - 0.5, -15, 2.4, [[0, PEARL[0]], [1, PEARL[2]]]), true, { lw: 0.5 });
  arms(P, ['#c0a4e4', '#9a7ac8', '#6a4e98'], '#fffafc');
  const head = face(P, 2, mood);
  eye(P, -9, -24, -1, IRIS[2], mood === 'calm' ? 'smile' : mood, { size: 0.9, lashes: 2, clip: head });
  eye(P, 9, -24, 1, IRIS[2], mood === 'calm' ? 'smile' : mood, { size: 0.9, lashes: 2, clip: head });
  // the round gold spectacles, with glints
  for (const sd of [-1, 1]) {
    const lens = ell(sd * 9, -23, 6.6, 6);
    P.add(lens, rgba('#ffffff', 0.18), true, { lw: 1.4, lc: GILT[3], clip: head, lineClip: head });
    P.detail(poly(ribbon([[sd * 9 - 3.6, -26], [sd * 9 - 1.4, -28]], swell(1, 0.1), {})), rgba('#ffffff', 0.85), {});
  }
  P.stroke([[-2.6, -24], [2.6, -24]], GILT[3], 1.2);
  brows(P, R, 9, -33, mood === 'pout' ? 'pout' : 'smile', 0.9, head);
  mouth(P, 0, -7, mood === 'calm' ? 'calm' : mood, 0.86, head);
  // the white hair in soft waves
  for (const sd of [-1, 1]) {
    hlock(P, R, [[sd * 2, -50], [sd * 13, -49], [sd * 22, -40], [sd * 23, -28], [sd * 20, -22]], taper(12, 6, 0.3, 0.2), { shade: sd, fy: [-52, -20], gy: [-48, -40], strands: 3 });
    hlock(P, R, [[sd * 4, -49], [sd * 10, -45], [sd * 15, -40]], taper(6, 3, 0.4), { shade: -sd, fy: [-52, -20], gy: [-48, -42], strands: 2 });
  }
  for (const sd of [-1, 1]) for (let k = 0; k < 2; k++) P.band(headShape(2), cr([[sd * (6 + k * 6), -48 + k * 3], [sd * (12 + k * 4), -42 + k * 3], [sd * (16 + k * 3), -34 + k * 2]], false, 3), 0.9, rgba(R.sh2, 0.5));
  // the lace cap: a ruffled frill all round, ribbon ties
  const cap = poly(cr([[-22, -44], [-16, -56], [0, -61], [16, -56], [22, -44], [0, -50]], true, 3));
  P.add(cap, lin(0, -61, 0, -44, [[0, '#ffffff'], [1, '#ece2f4']]), true, { lw: 1.4 });
  for (let k = 0; k < 12; k++) {
    const u = k / 11;
    const x = lerp(-23, 23, u);
    const y = -44 - Math.sin(u * Math.PI) * 6;
    const fr = ell(x, y, 3.2, 2.6);
    P.add(fr, '#fffcff', true, { lw: 0.7 });
    P.detail(ell(x, y + 0.6, 1, 0.6), rgba('#c8b0d8', 0.9), { clip: fr });
  }
  for (const sd of [-1, 1]) P.add(poly(ribbon(cr([[sd * 21, -40], [sd * 22, -26], [sd * 18, -12]], false, 4), taper(2.4, 2, 0.2), {})), '#c8a8e8', true, { lw: 1 });
}
const hairFillLocal = (R, y0, y1) => lin(0, y0, 0, y1, [[0, R.hi], [0.4, R.base], [1, R.sh1]]);

function pip(P, mood) {
  const R = HAIR[3];
  // the cap's two ribbon tails, hanging down behind his head
  for (const [dx, len] of [[15, 30], [19, 26]]) {
    const rb = poly(ribbon(cr([[dx, -42], [dx + 6, -32], [dx + 9, -42 + len]], false, 4), taper(3.2, 2.6, 0.12), {}));
    P.add(rb, lin(0, -42, 0, -42 + len, [[0, '#3a56a8'], [1, '#22357a']]), true, { lw: 1 });
    P.add(poly(cr([[dx + 6.6, -42 + len], [dx + 11.6, -42 + len], [dx + 9, -38 + len]], true, 2)), '#22357a', true, { lw: 0.9 });
  }
  // the sailor top
  const top = poly(cr([[-38, 124], [-36, 22], [-24, 10], [0, 12], [24, 10], [36, 22], [38, 124]], true, 4));
  P.add(top, lin(-38, 0, 38, 0, [[0, '#d0d4ec'], [0.4, '#ffffff'], [0.7, '#eceef8'], [1, '#b8bcd8']]), true, { lw: 1.8 });
  for (const dx of [-14, 14]) P.band(top, [[dx, 24], [dx * 1.3, 124]], 1.4, rgba('#a8acd0', 0.5));
  // the sailor collar with its white stripes
  const col = poly(cr([[-26, 10], [26, 10], [30, 26], [12, 30], [0, 44], [-12, 30], [-30, 26]], true, 2));
  P.add(col, lin(0, 10, 0, 44, [[0, '#4a6ac0'], [1, '#2e4690']]), true, { lw: 1.4 });
  for (const d of [3, 6]) P.stroke([[-28 + d, 26 - d * 0.2], [-12 + d * 0.4, 30 - d], [0, 44 - d * 1.6], [12 - d * 0.4, 30 - d], [28 - d, 26 - d * 0.2]], '#ffffff', 1);
  // the red neckerchief knot
  const kn = poly(cr([[-5, 30], [5, 30], [7, 38], [0, 36], [-7, 38]], true, 3));
  P.add(kn, lin(0, 30, 0, 38, [[0, '#ff7a8a'], [1, '#c83a50']]), true, { lw: 1.2 });
  for (const sd of [-1, 1]) P.add(poly(cr([[sd * 2, 36], [sd * 8, 46], [sd * 4, 48], [sd * 0.5, 40]], true, 3)), lin(0, 36, 0, 48, [[0, '#f05a6e'], [1, '#a82a40']]), true, { lw: 1 });
  neck(P, 3);
  for (const sd of [-1, 1]) {
    const er = ell(sd * 22, -22, 3.4, 5);
    P.add(er, SKIN.base, true, { lw: 1.2 });
    P.detail(ell(sd * 22, -22, 1.4, 2.8), rgba(SKIN.deep, 0.5), { clip: er });
  }
  arms(P, ['#ffffff', '#e2e4f4', '#b8bcd8'], '#4a6ac0');
  const head = face(P, 3, mood);
  // freckles, soft
  for (const sd of [-1, 1]) for (const [dx, dy] of [[9, -14], [12, -12], [15, -14], [11, -16]]) P.detail(ell(sd * dx, dy, 0.8, 0.7), rgba('#c07a50', 0.75), { clip: head });
  eye(P, -9, -22, -1, IRIS[3], mood === 'calm' ? 'calm' : mood, { size: 1, lashes: 1, clip: head });
  eye(P, 9, -22, 1, IRIS[3], mood === 'calm' ? 'calm' : mood, { size: 1, lashes: 1, clip: head });
  brows(P, R, 9, -32, mood, 0.95, head);
  mouth(P, 0, -6, mood === 'calm' ? 'smile' : mood, 0.9, head);
  // tousled soft locks (rounded, never spiky)
  const locks = [[[-2, -46], [-12, -44], [-18, -36], [-20, -28]], [[2, -46], [12, -44], [19, -36], [21, -28]], [[-10, -45], [-12, -37], [-9, -29]], [[-2, -47], [-3, -38], [0, -30]], [[6, -46], [8, -38], [6, -30]], [[13, -43], [16, -36], [14, -29]]];
  locks.forEach((ln, i) => hlock(P, R, ln, taper(i < 2 ? 8 : 6.4, i < 2 ? 4 : 2.2, 0.35, 0.15), { shade: ln[0][0] < 0 ? 1 : -1, fy: [-48, -26], gy: [-37, -32], strands: 2 }));
  // the sailor cap, one soft piece sitting down on his head and tipped a little to one side: a navy band
  // round his brow following the curve of his head (a gold line along it); out of it the white crown
  // swells up and out into the wide flat top, no gap between; a stitched ring and a sheen on the top,
  // a fluffy red pompom in its middle (its ribbon tails hang behind his head, drawn first)
  const tip = -0.1;
  const C = [0, -44];
  const rot = ([x, y]) => [C[0] + (x - C[0]) * Math.cos(tip) - (y - C[1]) * Math.sin(tip), C[1] + (x - C[0]) * Math.sin(tip) + (y - C[1]) * Math.cos(tip)];
  const R2 = (pts) => pts.map(rot);
  // the crown: from the band's top edge, swelling out, up to the flat top's rim
  const crownC = poly(cr(R2([[-20, -42], [-25, -46], [-28.5, -51], [-27, -55], [0, -57], [27, -55], [28.5, -51], [25, -46], [20, -42], [0, -44]]), true, 4));
  P.add(crownC, lin(0, -57, 0, -42, [[0, '#f4f6fd'], [0.55, '#dde1f2'], [1, '#aeb5d4']]), true, { lw: 1.5 });
  P.band(crownC, R2([[-24, -47], [0, -49.6], [24, -47]]), 2.6, rgba('#9aa2c8', 0.45));
  // the band round his brow
  const band = poly(cr(R2([[-21.6, -44.6], [-12, -47], [0, -47.6], [12, -47], [21.6, -44.6], [21.8, -38], [12, -40.6], [0, -41.2], [-12, -40.6], [-21.8, -38]]), true, 3));
  P.add(band, lin(0, -48, 0, -38, [[0, '#4a6ac8'], [0.5, '#34509e'], [1, '#22357a']]), true, { lw: 1.3 });
  P.stroke(cr(R2([[-20, -41.6], [0, -44.2], [20, -41.6]]), false, 3), rgba(GILT[1], 0.95), 0.8);
  P.band(band, cr(R2([[-20, -45.4], [0, -46.8], [20, -45.4]]), false, 3), 0.9, rgba('#9ab4ff', 0.6));
  // the flat top, lit, its rim rolled
  const flat = poly(cr(R2([[-28, -55], [-19, -59.6], [0, -61.2], [19, -59.6], [28, -55], [19, -52.6], [0, -52], [-19, -52.6]]), true, 3));
  P.add(flat, rad(-6, -59, 32, [[0, '#ffffff'], [0.6, '#f4f6fd'], [1, '#d6daee']]), true, { lw: 1.5 });
  P.detail(poly(cr(R2([[-18, -56.2], [-10, -58.8], [0, -59.4], [10, -58.8], [18, -56.2], [10, -54.2], [0, -53.8], [-10, -54.2]]), true, 3)), 'rgba(0,0,0,0)', { stroke: rgba('#a8b0d0', 0.9), slw: 0.8, dash: [1.6, 1.4], clip: flat });
  P.band(flat, R2([[-23, -56.6], [-8, -60], [8, -60]]), 1.6, rgba('#ffffff', 0.95));
  P.band(flat, R2([[-26, -54.4], [0, -52.6], [26, -54.4]]), 1.2, rgba('#b8bed8', 0.7));
  // the pompom: a fluffy cluster
  const [px, py] = rot([0, -57.6]);
  for (const [dx, dy, r] of [[-2.4, 0.4, 2.6], [2.4, 0.4, 2.6], [0, -1.8, 2.8], [-1.2, 1.8, 2.2], [1.4, 1.8, 2.2], [0, 0, 2.6]]) {
    const pp = ell(px + dx, py - 3 + dy, r, r);
    P.add(pp, rad(px + dx - 0.8, py - 3.8 + dy, r * 1.2, [[0, '#ff9aaa'], [0.6, '#e8506a'], [1, '#b02a44']]), true, { lw: 0.9 });
  }
  P.add(ell(px - 1.4, py - 5, 1, 0.7), rgba('#ffffff', 0.75), false);
}
export { star4 };
