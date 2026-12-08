// Madame Ophidia's body (2026-12-08): the head of the clan, the Proprietress, painted with the bosses' kit in her design
// units (the ground at y 0, her middle at x 0, y up negative; the serpent base's units are these times K, about its
// middle 150, 214; she's drawn at 1.34 of the base: the biggest of the clan by far). She wears a wine-red furisode
// strewn with gold clouds, the clouds thickest at the hem and on the sleeves; three collars at her throat, cream under
// red under wine; long hanging sleeves (their pockets swing a beat behind her arms) lined in red; a wide gold brocade
// obi with a red silk scarf puffed above it, a wine cord tied round it with a jade clasp, and a big gold bow at her back
// that bobs as she moves; her jade tail is laid with gold-rimmed scales, two gold rings near its tip, and ends in a
// slow hook. She is never without her folding fan: gold leaf, a wine cloud painted on it, a red tassel.
//
// Parts are pieces (kit.js), each drawn on its bone by the painter (index.js); the sleeves and the tail are built live
// every frame (sleeveItems, tailItems).
import { lerp, clamp, cr, poly, smooth, ell, ribbon, swell, rgba, mixHex, lin, rad, piece, Painter } from '../bossart/kit.js';
import { JADE, GOLD } from './head.js';

// design units to the base's: x 150 + K x, y 214 + K y
export const K = 0.6875;
// her joints at rest, in design units (the serpent base's, measured; each arm moved in and up by ARM_SHIFT so it hangs
// from the end of a soft sloped shoulder)
export const ARM_SHIFT = { N: [-2.4, -3], F: [2.4, -3] };
export const JD = {
  shF: [-17.4, -180.5], elF: [-20.6, -153.4], wrF: [-21.2, -127.2],
  shN: [17.4, -180.5], elN: [20.6, -153.4], wrN: [21.2, -127.2],
  hip: [0, -128], navel: [0, -139.3], ribs: [0, -153.6], stern: [0, -179.5], neck: [1.5, -187.6],
  serp0: [-32, -18.9], serp1: [-90.2, -14.5], serp2: [-145.5, -8.7],
};
// her head's place on her body: its middle, and how big the face units are in design units
export const HEAD_AT = [0, -226];
export const HEAD_S = 1.08;

export const C = {
  tail: '#3f9a6a', tailD: '#2a7050', tailL: '#a6e4bc', tailInk: '#22573e',
  belly: '#f7e9c4', bellyD: '#d8c49a', bellyInk: '#a8946a',
  skin: '#fde8de', skinL: '#fff8f4', skinD: '#f2c8bc', skinDD: '#d8a096', skinInk: '#b87a76', nail: '#8a1838',
  coat: '#7a2a4e', coatD: '#5a1c38', coatDD: '#3e1026', coatL: '#a04a70', coatInk: '#44122a',
  lining: '#c8304a', liningD: '#8a1a30',
  obi: '#ecc462', obiL: '#fff0b0', obiD: '#c8963c', obiInk: '#8a6024',
  scarf: '#e0506a', scarfL: '#f8a0b0', scarfD: '#a8244a',
  collar: '#f6e8c8', collarD: '#dcc8a0', collarInk: '#9a7a50',
};
// (a warm rose light on her silk, and its dark inside)
const GLOW = '#f0b8cc';
export const INSIDE = '#24060f';

// ---------- her pattern: gold clouds ----------
// A cloud (a kumo, as on old screens): three soft bumps on a flat base, a curl in each, a tail of mist off one side; a
// darker gold cast under it for depth. `M` maps it to where it's drawn; `s` its size; `dir` which way its tail goes.
function cloudPaths(x, y, s, dir) {
  const body = new Path2D();
  const bumps = [[-4.2, 0.2, 2.6], [-0.4, -1.8, 3.4], [3.8, -0.2, 2.6]];
  for (const [dx, dy, r] of bumps) {
    body.moveTo(x + (dx + r) * s, y + dy * s);
    body.arc(x + dx * s, y + dy * s, r * s, 0, Math.PI * 2);
  }
  body.moveTo(x - 7 * s, y + 1.2 * s);
  body.ellipse(x, y + 1.2 * s, 7.2 * s, 1.9 * s, 0, 0, Math.PI * 2);
  // (the mist tail: a long tapering lobe off one side)
  body.moveTo(x + dir * 6 * s, y + 0.2 * s);
  body.bezierCurveTo(x + dir * 9.6 * s, y - 0.6 * s, x + dir * 12.6 * s, y + 0.6 * s, x + dir * 14 * s, y + 2.4 * s);
  body.bezierCurveTo(x + dir * 11 * s, y + 2.8 * s, x + dir * 8 * s, y + 3 * s, x + dir * 5.4 * s, y + 3 * s);
  body.closePath();
  const curls = new Path2D();
  for (const [dx, dy, r] of bumps) {
    const cx = x + dx * s;
    const cy = y + dy * s;
    curls.moveTo(cx + r * 0.55 * s, cy);
    curls.arc(cx, cy, r * 0.55 * s, 0, Math.PI * 1.5);
    curls.arc(cx + r * 0.12 * s, cy, r * 0.28 * s, Math.PI * 1.5, Math.PI * 0.5, true);
  }
  curls.moveTo(x - 6 * s, y + 2.4 * s);
  curls.lineTo(x + 6 * s, y + 2.4 * s);
  return [body, curls];
}
function cloud(P, clip, x, y, s, { M = null, dir = 1, a = 1 } = {}) {
  let [body, curls] = cloudPaths(x, y, s, dir);
  let [shade] = cloudPaths(x + 0.5 * s, y + 0.7 * s, s, dir);
  if (M) {
    const m = (p) => {
      const q = new Path2D();
      q.addPath(p, M);
      return q;
    };
    body = m(body);
    curls = m(curls);
    shade = m(shade);
  }
  P.detail(shade, rgba(C.coatDD, 0.55 * a), { clip });
  P.detail(body, rgba(GOLD[1], 0.92 * a), { clip });
  P.items.push({ path: curls, line: false, strokeOnly: rgba(GOLD[3], 0.9 * a), slw: 0.32 * s * 1.6, clip });
  P.items.push({ path: body, line: false, strokeOnly: rgba(GOLD[3], 0.75 * a), slw: 0.3 * s * 1.6, clip });
}
// (a sprinkle of tiny gold flecks, set out on a fixed scatter so the same piece always draws the same)
function flecks(P, clip, x0, y0, x1, y1, n, seed = 1, M = null) {
  const p = new Path2D();
  let r = seed * 9301 + 49297;
  const rnd = () => ((r = (r * 9301 + 49297) % 233280) / 233280);
  for (let i = 0; i < n; i++) {
    const x = lerp(x0, x1, rnd());
    const y = lerp(y0, y1, rnd());
    const rr = 0.35 + rnd() * 0.4;
    p.moveTo(x + rr, y);
    p.arc(x, y, rr, 0, Math.PI * 2);
  }
  let q = p;
  if (M) {
    q = new Path2D();
    q.addPath(p, M);
  }
  P.detail(q, rgba(GOLD[1], 0.8), { clip });
}

// ---------- the kimono ----------
// The kimono's body outline (on her chest bone): soft sloped shoulders, the silk falling straight under the arms; the
// painter also uses it to leave the near sleeve's outline off where the sleeve lies on the body.
export const coatBody = () => smooth([[-12, -188.2], [-5.6, -190], [5.6, -190], [12, -188.2], [16.4, -185.6], [19.8, -180.4], [21.8, -170], [21.6, -158], [22.6, -146], [24.6, -128], [0, -126.6], [-24.6, -128], [-22.6, -146], [-21.6, -158], [-21.8, -170], [-19.8, -180.4], [-16.4, -185.6]], 3);
// The silk: its colour, the shade down her far side, the rose light on her near shoulder; `mp` and `M` map the body's
// own frame to where it's drawn (for the live shoulder caps), so the caps' clouds sit where the body's are.
function silk(P, shape, mp = (p) => p, M = null) {
  const a = mp([-20, -190]);
  const b = mp([22, -130]);
  P.add(shape, lin(a[0], a[1], b[0], b[1], [[0, C.coatL], [0.35, C.coat], [1, C.coatD]]));
  // (the cloud on her far shoulder, and the flecks: in the body's frame, so caps and body agree)
  cloud(P, shape, -10, -172, 0.95, { M, dir: -1 });
  flecks(P, shape, -24, -194, 26, -126, 26, 3, M);
  P.band(shape, [[-20, -182], [-21.4, -160], [-23, -130]].map(mp), swell(6, 1), rgba(C.coatDD, 0.5), { blur: 1.4 });
  const g = mp([13, -181]);
  P.glow(shape, g[0], g[1], 12, GLOW, 0.32);
}
// The shoulder caps: the kimono's shoulder, from near the collar round the corner and down to under the arm, built live
// from points each skinned between her chest and her upper arm, so body, shoulder and sleeve never come apart.
export function capItems(pts, M) {
  const P = new Painter({ out: C.coatInk, lw: 1.7 });
  const mp = ([x, y]) => {
    const q = M.transformPoint(new DOMPoint(x, y));
    return [q.x, q.y];
  };
  const cap = poly([...cr(pts.slice(0, 5), false, 4), ...pts.slice(5)]);
  silk(P, cap, mp, M);
  P.path = cap;
  return P;
}
// The kimono's body (on her chest bone): the back collar standing off her nape, then her three collars crossing left
// over right down to the obi: the cream under-collar, a red silk one a finger's width over it, the wine kimono's own
// collar band over both (a darker wine, a fine gold stitch along it).
export function coatPiece() {
  return piece('oph:coat', [-30, -196, 30, -124], (P) => {
    const body = coatBody();
    silk(P, body);
    // (the skin in the open neckline runs on up a little into her neck, in the neck's own colours, over the kimono's top
    // edge: no line across her throat where the kimono meets it)
    const v = poly([[-4.4, -191.8], [4.4, -191.8], [5.6, -190], [7.4, -187], [1.2, -168], [-0.4, -166], [-7.4, -187], [-5.6, -190]]);
    P.detail(v, lin(-5, 0, 6, 0, [[0, C.skinD], [0.6, C.skin], [1, C.skinL]]));
    P.band(v, [[-7, -186], [0, -183.6], [7, -186]], swell(2.4, 0.4), rgba(C.skinDD, 0.3), { blur: 1 });
    // the far collars, under: cream, then red, then wine
    const layer = (pts, fill, ink) => {
      const sh = smooth(pts, 3);
      P.detail(sh, fill, { clip: body, stroke: rgba(ink, 0.8), slw: 0.55 });
      return sh;
    };
    layer([[3.4, -188.6], [9.8, -188.4], [5.6, -170], [1.8, -156], [-2.4, -158], [1.2, -172]], lin(8, -188, 0, -160, [[0, C.collar], [1, C.collarD]]), C.collarInk);
    layer([[5.6, -188.6], [10.6, -188.2], [6.4, -168], [2.8, -154], [0.6, -156], [3.6, -172]], lin(8, -188, 0, -160, [[0, C.scarf], [1, C.liningD]]), C.liningD);
    layer([[7.6, -188.6], [11.6, -188], [7.6, -166], [4, -152], [2.4, -154], [5.4, -172]], lin(8, -188, 0, -160, [[0, C.coatL], [1, C.coatD]]), C.coatInk);
    // the near collars, over: cream widest, red over it, the wine band over both, down to the obi
    const c1 = layer([[-9.8, -188.4], [-3.4, -188.6], [-0.2, -176], [4.6, -160], [9.6, -146], [12.6, -128], [6.4, -127], [2.4, -142], [-3.4, -158], [-7.6, -174]], lin(-8, -188, 8, -128, [[0, C.collar], [1, C.collarD]]), C.collarInk);
    const c2 = layer([[-10.8, -188], [-6, -188.4], [-2.6, -175], [2.4, -159], [7.6, -145], [10.8, -128], [6.6, -127.4], [1.4, -142], [-4.2, -158], [-8.6, -173]], lin(-8, -188, 8, -128, [[0, C.scarf], [1, C.liningD]]), C.liningD);
    const c3 = layer([[-12, -187.6], [-8.4, -188], [-5, -174.6], [0.4, -158], [5.6, -144], [9, -128], [5, -127.4], [-0.6, -142], [-6, -157.4], [-10.2, -172.4]], lin(-8, -188, 8, -128, [[0, C.coat], [1, C.coatDD]]), C.coatInk);
    P.band(c1, [[-8.6, -186.8], [-1.6, -176], [3.4, -160], [8.6, -146], [11.4, -130]], swell(0.8, 0.1), rgba('#ffffff', 0.85), { blur: 0.3 });
    P.band(c2, [[-9.8, -186.4], [-3.6, -175], [1.4, -159], [6.6, -145], [9.8, -130]], swell(0.5, 0.1), rgba(C.scarfL, 0.8), { blur: 0.2 });
    // (the gold stitch down the wine band)
    const st = cr([[-10.6, -185.6], [-7, -174], [-2.6, -159], [2.6, -145], [6.6, -130]], false, 6);
    const dash = new Path2D();
    for (let i = 0; i < st.length - 1; i += 2) {
      dash.moveTo(...st[i]);
      dash.lineTo(...st[i + 1]);
    }
    P.items.push({ path: dash, line: false, strokeOnly: rgba(GOLD[1], 0.85), slw: 0.4, clip: c3 });
    for (const s of [-1, 1]) P.band(body, [[s * 16, -170], [s * 14.6, -152], [s * 15.6, -136]], swell(0.6, 0.05), rgba(C.coatDD, 0.55), { blur: 0.3 });
    P.band(body, [[-24, -131], [0, -129.4], [24, -131]], swell(2, 0.4), rgba(C.coatDD, 0.5), { blur: 0.8 });
    // (her sides keep their edge, below the armpits, over the far sleeve hanging behind: drawn with the fills, as the
    // sleeve and the body are one garment and the outlines all go down first)
    const sides = new Path2D();
    sides.rect(-40, -177, 25, 47);
    sides.rect(15, -177, 25, 47);
    P.items.push({ path: body, line: false, strokeOnly: C.coatInk, slw: 1.7, clip: sides });
  }, { out: C.coatInk, lw: 1.7 });
}
// The kimono's skirt (on her hip bone): long and narrow as a kimono is worn, down over the top of her tail; the front
// panel lapping left over right, its edge lined red, the red hem roll showing at the bottom; the gold clouds gathered
// toward the hem, a gold mist band drifting under them.
export function skirtPiece() {
  return piece('oph:skirt', [-46, -146, 46, -58], (P) => {
    const sk = smooth([[-23.6, -142], [23.6, -142], [27, -124], [30, -104], [33.4, -78], [35.6, -66], [18, -63.4], [2, -63], [-16, -63.4], [-35.6, -66], [-33.4, -78], [-30, -104], [-27, -124]], 3);
    P.add(sk, lin(-30, -140, 34, -64, [[0, C.coatL], [0.3, C.coat], [1, C.coatD]]));
    flecks(P, sk, -36, -142, 36, -66, 30, 7);
    // the mist band, a soft gold wave low on the skirt
    const mist = poly([...cr([[-38, -86], [-20, -90], [-2, -85.6], [16, -90.4], [38, -86]], false, 5), ...cr([[38, -80], [16, -83.6], [-2, -79.4], [-20, -84], [-38, -80]], false, 5)]);
    P.detail(mist, lin(0, -90, 0, -80, [[0, rgba(GOLD[0], 0.85)], [1, rgba(GOLD[2], 0.7)]]), { clip: sk });
    // the clouds, gathered toward the hem
    cloud(P, sk, -18, -100, 1.15, { dir: 1 });
    cloud(P, sk, 14, -112, 0.95, { dir: -1 });
    cloud(P, sk, 22, -74, 1.2, { dir: -1 });
    cloud(P, sk, -24, -72, 1, { dir: 1 });
    cloud(P, sk, -4, -126, 0.7, { dir: 1, a: 0.8 });
    // the hem's red roll
    const hem = poly([...cr([[-37, -69.4], [0, -66.6], [37, -69.4]], false, 4), ...cr([[37, -62], [0, -60.6], [-37, -62]], false, 4)]);
    P.detail(hem, lin(0, -70, 0, -61, [[0, C.scarf], [1, C.liningD]]), { clip: sk });
    P.band(sk, [[-36, -68.6], [0, -66], [36, -68.6]], () => 0.5, rgba(C.scarfL, 0.8), { n: 3 });
    // the front panel's edge, lapping over, lined red
    P.band(sk, [[10.4, -140], [12.4, -110], [14.4, -66]], swell(1.4, 0.2), rgba(C.lining, 0.9), { n: 4 });
    P.band(sk, [[9.4, -140], [11.4, -110], [13.2, -66]], swell(0.6, 0.05), rgba(C.coatInk, 0.85), { n: 4 });
    P.band(sk, [[-27, -124], [-30.6, -100], [-34, -70]], swell(4.6, 0.4), rgba(C.coatDD, 0.5), { blur: 1 });
    P.band(sk, [[18, -136], [22, -110], [26, -80]], swell(2.4, 0.3), rgba(GLOW, 0.22), { blur: 1.2 });
    P.glow(sk, 20, -128, 11, GLOW, 0.3);
    // (its sides keep their edge over the far sleeve hanging behind, as the body's do)
    const sides = new Path2D();
    sides.rect(-46, -142, 26, 60);
    sides.rect(20, -142, 26, 60);
    P.items.push({ path: sk, line: false, strokeOnly: C.coatInk, slw: 1.7, clip: sides });
  }, { out: C.coatInk, lw: 1.7 });
}
// The obi (on her waist bone): wide gold brocade woven with a small wine lozenge, the red silk scarf puffed out over
// its top edge, a wine cord round its middle with a gold thread, tied at the front through a jade clasp.
export function obiPiece() {
  return piece('oph:obi', [-30, -150, 30, -114], (P) => {
    const obi = smooth([[-26, -140.4], [0, -141.6], [26, -140.4], [26.8, -119.4], [0, -118], [-26.8, -119.4]], 2);
    P.add(obi, lin(0, -141, 0, -118, [[0, C.obiL], [0.35, C.obi], [1, C.obiD]]));
    // the brocade: rows of tiny lozenges, each with a dot
    const lz = new Path2D();
    const dots = new Path2D();
    for (let r = 0; r < 4; r++) {
      for (let i = -6; i <= 6; i++) {
        const x = i * 4.4 + (r % 2) * 2.2;
        const y = -137.4 + r * 5.6;
        lz.moveTo(x, y - 1.5);
        lz.lineTo(x + 1.4, y);
        lz.lineTo(x, y + 1.5);
        lz.lineTo(x - 1.4, y);
        lz.closePath();
        dots.moveTo(x + 0.4, y);
        dots.arc(x, y, 0.4, 0, Math.PI * 2);
      }
    }
    P.items.push({ path: lz, line: false, strokeOnly: rgba('#a8244a', 0.55), slw: 0.4, clip: obi });
    P.detail(dots, rgba('#a8244a', 0.6), { clip: obi });
    P.band(obi, [[-26, -138], [-27, -130], [-26, -121]], swell(5, 0.5), rgba(C.obiInk, 0.35), { blur: 1 });
    P.glow(obi, 10, -134, 10, '#ffffff', 0.35);
    // the red scarf, puffed over the top edge
    const sc = smooth([[-25, -139.6], [-16, -143.4], [-4, -142.6], [8, -144], [20, -142.8], [25.4, -139.6], [12, -138.4], [0, -139], [-12, -138.4]], 3);
    P.add(sc, lin(0, -144, 0, -138, [[0, C.scarfL], [0.5, C.scarf], [1, C.scarfD]]), true, { lw: 0.8, lc: C.scarfD });
    for (const x of [-12, 2, 15]) P.band(sc, [[x, -142.6], [x + 1.4, -139.4]], swell(0.4, 0.05), rgba(C.scarfD, 0.6), { n: 2 });
    // the cord round its middle, with the gold thread
    const cordY = -129.6;
    P.band(obi, [[-27, cordY], [0, cordY - 0.4], [27, cordY]], () => 2, '#6a1430');
    P.band(obi, [[-27, cordY - 0.2], [0, cordY - 0.6], [27, cordY - 0.2]], () => 0.9, '#a8244a');
    P.band(obi, [[-27, cordY + 0.2], [0, cordY - 0.2], [27, cordY + 0.2]], () => 0.3, GOLD[1]);
    // the jade clasp at the front: an oval cabochon in a gold rim, a little coiled serpent carved in it
    const cx = -2;
    P.add(ell(cx, cordY - 0.3, 4.4, 3.2), lin(cx, cordY - 3.5, cx, cordY + 3, [[0, GOLD[0]], [1, GOLD[3]]]), true, { lw: 0.6, lc: GOLD[4] });
    const jd = ell(cx, cordY - 0.3, 3.4, 2.3);
    P.add(jd, rad(cx - 1, cordY - 1.2, 4, [[0, JADE[0]], [0.5, JADE[2]], [1, JADE[4]]]), true, { lw: 0.4, lc: JADE[4] });
    P.items.push({ path: (() => { const p = new Path2D(); p.arc(cx, cordY - 0.3, 1.4, 0.3, Math.PI * 1.8); p.arc(cx, cordY - 0.3, 0.6, Math.PI * 1.8, Math.PI * 0.4, true); return p; })(), line: false, strokeOnly: rgba(JADE[4], 0.9), slw: 0.4, clip: jd });
    P.detail(ell(cx - 1.2, cordY - 1.2, 1, 0.5), rgba('#ffffff', 0.85));
    // (the cord's two tails, tucked down from the clasp)
    for (const s of [-1, 1]) P.band(obi, [[cx + s * 1.6, cordY + 2], [cx + s * 2.4, cordY + 5], [cx + s * 2, cordY + 8]], () => 0.8, '#8a1a3a', { n: 3 });
  }, { out: C.obiInk, lw: 1.5 });
}
// The big bow at her back (on her waist bone, behind her: it bobs about its knot, BOW_KNOT, a beat behind her): two
// broad gold wings, rounded, in the same brocade, pleated where they're tied; a short drop hanging under the knot.
export const BOW_KNOT = [-25, -132];
export function bowPiece() {
  return piece('oph:bow', [-66, -170, -8, -96], (P) => {
    const k = BOW_KNOT;
    const wing = (dy, s) => smooth([[k[0], k[1] + dy * 0.2], [k[0] - 12, k[1] + dy * 0.6 - s * 6], [k[0] - 28, k[1] + dy - s * 10], [k[0] - 36, k[1] + dy - s * 4], [k[0] - 34, k[1] + dy + s * 6], [k[0] - 22, k[1] + dy + s * 6.4], [k[0] - 8, k[1] + dy * 0.4 + s * 2]], 3);
    const up = wing(-14, 1);
    const dn = wing(10, -1);
    const drop = smooth([[k[0] - 3, k[1] + 2], [k[0] - 9, k[1] + 16], [k[0] - 13, k[1] + 31], [k[0] - 5, k[1] + 34], [k[0] + 1, k[1] + 30], [k[0] + 1, k[1] + 4]], 3);
    for (const [sh, top] of [[drop, k[1]], [dn, k[1]], [up, k[1] - 24]]) {
      P.add(sh, lin(k[0], top, k[0] - 34, top + 24, [[0, C.obiL], [0.4, C.obi], [1, C.obiD]]));
      // (the brocade, rows of little lozenges, faint)
      const lz = new Path2D();
      for (let x = k[0] - 40; x < k[0] + 4; x += 4.4) {
        for (let y = k[1] - 34; y < k[1] + 38; y += 5.6) {
          lz.moveTo(x, y - 1.3);
          lz.lineTo(x + 1.2, y);
          lz.lineTo(x, y + 1.3);
          lz.lineTo(x - 1.2, y);
          lz.closePath();
        }
      }
      P.items.push({ path: lz, line: false, strokeOnly: rgba('#a8244a', 0.4), slw: 0.35, clip: sh });
    }
    // pleats where they gather at the knot, a light along each wing's crest, a shade under
    for (const [sh, dy] of [[up, -14], [dn, 10]]) {
      for (const f of [0.2, 0.45]) P.band(sh, [[k[0] - 4, k[1] + dy * 0.2], [k[0] - 14, k[1] + dy * (0.6 + f) + f * 4]], swell(0.6, 0.05), rgba(C.obiInk, 0.55), { n: 2 });
      P.band(sh, [[k[0] - 10, k[1] + dy * 0.6 - Math.sign(dy) * 4], [k[0] - 26, k[1] + dy - Math.sign(dy) * 8]], swell(1.4, 0.2), rgba('#ffffff', 0.5), { blur: 0.5 });
    }
    // each wing is a folded loop: its underside turns in (a deep shade along the lower rim), the red lining shows at
    // the turned tip, and the far end sinks into shadow behind her
    for (const [sh, dy, s] of [[up, -14, 1], [dn, 10, -1]]) {
      P.band(sh, [[k[0] - 8, k[1] + dy * 0.4 + s * 2], [k[0] - 22, k[1] + dy + s * 6.4], [k[0] - 34, k[1] + dy + s * 6]], swell(3.2, 0.4), rgba(C.obiInk, 0.5), { blur: 1.4 });
      P.band(sh, [[k[0] - 30, k[1] + dy + s * 6.6], [k[0] - 35.4, k[1] + dy + s * 1], [k[0] - 35, k[1] + dy - s * 4]], swell(1.6, 0.2), C.lining, { n: 2 });
      P.detail(sh, rad(k[0] - 38, k[1] + dy, 18, [[0, rgba(C.obiInk, 0.32)], [1, rgba(C.obiInk, 0)]]), { clip: sh });
    }
    P.band(drop, [[k[0] - 2, k[1] + 4], [k[0] - 8, k[1] + 20], [k[0] - 8, k[1] + 32]], swell(1.6, 0.3), rgba(C.obiInk, 0.4), { blur: 0.8 });
    P.band(drop, [[k[0] - 13, k[1] + 30], [k[0] - 5, k[1] + 34], [k[0] + 1, k[1] + 30]], swell(1.4, 0.2), C.lining, { n: 2 });
    // the knot: a wrapped band, the wine cord crossing it
    const kn = smooth([[k[0] - 5, k[1] - 6], [k[0] + 2, k[1] - 6.4], [k[0] + 2.4, k[1] + 6], [k[0] - 5, k[1] + 6.4]], 2);
    P.add(kn, lin(k[0] - 5, 0, k[0] + 2, 0, [[0, C.obiD], [1, C.obi]]), true, { lw: 0.8, lc: C.obiInk });
    P.band(kn, [[k[0] - 5, k[1] + 0.4], [k[0] + 2.4, k[1] - 0.4]], () => 1.4, '#8a1a3a', { n: 1 });
  }, { out: C.obiInk, lw: 1.5 });
}
// Her neck (on the neck bone), long and fine, up into her head; the shade under her jaw.
export function neckPiece() {
  return piece('oph:neck', [-10, -214, 10, -176], (P) => {
    const nk = smooth([[-4.2, -211], [4.2, -211], [4.6, -192], [6.2, -181.6], [0, -178.6], [-6.2, -181.6], [-4.6, -192]], 3);
    P.add(nk, lin(-5, 0, 6, 0, [[0, C.skinD], [0.6, C.skin], [1, C.skinL]]));
    P.band(nk, [[-5.8, -203], [0, -200], [5.8, -203]], swell(4, 0.5), rgba(C.skinDD, 0.55), { blur: 1 });
    P.band(nk, [[-3.8, -196], [-4.2, -185]], swell(0.8, 0.05), rgba(C.skinDD, 0.4), { blur: 0.4 });
  }, { out: C.skinInk, lw: 1.4 });
}

// ---------- arms ----------
const alongArm = (a, b) => {
  const d = [b[0] - a[0], b[1] - a[1]];
  const L = Math.hypot(...d) || 1;
  const t = [d[0] / L, d[1] / L];
  const n = [-t[1], t[0]];
  return (u, v) => [a[0] + t[0] * u * L + n[0] * v, a[1] + t[1] * u * L + n[1] * v];
};
const nrm = ([x, y]) => {
  const l = Math.hypot(x, y) || 1;
  return [x / l, y / l];
};
const add2 = (p, ...vs) => vs.reduce((q, [v, k]) => [q[0] + v[0] * k, q[1] + v[1] * k], p);
// The sleeve, built live every frame from where the shoulder, elbow and wrist are now: a kimono's wide sleeve, its
// mouth turning with the forearm, its rim rolled in red; and under it the long hanging pocket of a furisode (the
// tamoto), hung from the sleeve's two lowest points and falling straight down whatever the arm does, swung by `sway`
// (from the painter's spring) a beat behind her; gold clouds on it, its hem rolled red. `yoke`: where the shoulder's
// shared points are now (skinned by the painter).
export function sleeveItems(sh, el, wr, near, yoke, sway = 0) {
  const P = new Painter({ out: C.coatInk, lw: 1.7 });
  const u = nrm([el[0] - sh[0], el[1] - sh[1]]);
  const f = nrm([wr[0] - el[0], wr[1] - el[1]]);
  const nU = [-u[1], u[0]];
  const nF = [-f[1], f[0]];
  const nE = nrm([nU[0] + nF[0], nU[1] + nF[1]]);
  const bend = Math.acos(clamp(u[0] * f[0] + u[1] * f[1], -1, 1));
  const open = Math.min(1, bend / 1.4);
  const raise = clamp((1 - u[1]) / 1.2, 0, 1);
  const wS = 6.6;
  const wE = 9.2;
  const wO = 9.6 + 2.2 * open;
  const depth = 2.2 + 2.6 * open;
  const c = add2(el, [f, 7 - 2 * open], [u, 1.2]);
  const droop = 1.6 + 2.2 * raise;
  const cornerP = add2(c, [nF, wO]);
  const cornerM = add2(c, [nF, -wO]);
  if (cornerP[1] > cornerM[1]) cornerP[1] += droop;
  else cornerM[1] += droop;
  const rim = add2(c, [f, depth * 0.9]);
  const o = near ? -1 : 1;
  const sx = near ? 1 : -1;
  const lift = clamp(1 - u[1], 0, 1) * clamp(0.5 + u[0] * sx * 2, 0, 1);
  const pit = add2(sh, [nU, -o * (wS + wE) / 2], [u, 13]);
  const under = [pit[0] + (yoke.under[0] - pit[0]) * lift, pit[1] + (yoke.under[1] - pit[1]) * lift];
  const elIn = add2(el, [nE, -o * wE * 0.86]);
  const d = Math.hypot(under[0] - elIn[0], under[1] - elIn[1]);
  const sag = [(under[0] + elIn[0]) / 2, (under[1] + elIn[1]) / 2 + 0.12 * d * lift];
  const up = 8 * clamp(-u[1], 0, 1);
  const a1 = add2(sh, [nU, o * wS], [u, 1.2 + up]);
  const inw = clamp((-u[0] * sx) / 0.45, 0, 1);
  const bIn = inw * inw * (3 - 2 * inw);
  const mixP = (a, b) => [a[0] + (b[0] - a[0]) * bIn, a[1] + (b[1] - a[1]) * bIn];
  const pitTop = add2(sh, [nU, -o * (wS + 2)], [u, 1]);
  const collar = mixP(yoke.collar, yoke.collarIn);
  const lead = mixP(yoke.lead, [(pitTop[0] + yoke.collarIn[0]) / 2, (pitTop[1] + yoke.collarIn[1]) / 2]);
  const innerP = mixP(yoke.inner, pitTop);
  const dc = [a1[0] - collar[0], a1[1] - collar[1]];
  const corner = [(a1[0] + collar[0]) / 2 + dc[1] * sx * 0.08, (a1[1] + collar[1]) / 2 - dc[0] * sx * 0.08];
  const elOut = add2(el, [nE, o * wE]);
  const pts = [
    corner, a1, add2(sh, [nU, o * (wS + 0.5)], [u, 4.4 + up * 0.8]), add2(sh, [nU, o * (wS + wE) / 2], [u, 13]), elOut,
    o > 0 ? cornerP : cornerM, rim, o > 0 ? cornerM : cornerP,
    elIn, sag, under, innerP, lead, collar,
  ];
  const ring = cr(pts, true, 4);
  const sl = poly(ring);
  const topEdge = new Path2D();
  [...ring.slice((pts.length - 1) * 4), ...ring.slice(0, 9)].forEach(([x, y], i) => (i ? topEdge.lineTo(x, y) : topEdge.moveTo(x, y)));
  // The hanging pocket: from the sleeve's lowest edge (the elbow's lower side to the mouth's lower corner), straight
  // down to a rounded hem some way under the lower of the two, swung by `sway`; a little up inside the sleeve so they
  // join as one.
  const lowEl = elOut[1] > elIn[1] ? elOut : elIn;
  const lowC = cornerP[1] > cornerM[1] ? cornerP : cornerM;
  const inA = add2(lowEl, [nE, (lowEl === elOut ? -o : o) * 3]);
  const inB = add2(lowC, [nF, (lowC === cornerP ? -1 : 1) * 3]);
  const bottom = Math.max(lowEl[1], lowC[1]) + 24 + 6 * (1 - raise);
  let xa = lowEl[0];
  let xb = lowC[0];
  const mid = (xa + xb) / 2;
  const half = Math.max(8.4, Math.abs(xb - xa) / 2);
  const sgn = xb >= xa ? 1 : -1;
  xa = mid - sgn * half;
  xb = mid + sgn * half;
  const sw = sway * 16;
  const hb = (x) => [x + sw, bottom];
  const bag = cr([inA, lowEl, [xa + sw * 0.4, lerp(lowEl[1], bottom, 0.5)], hb(xa), [mid + sw, bottom + 2.4], hb(xb), [xb + sw * 0.4, lerp(lowC[1], bottom, 0.5)], lowC, inB], true, 4);
  const tam = poly(bag);
  const inner = near ? 1 : -1;
  // (the pocket first, so the sleeve laps over its top; both outlined as one in the line pass)
  const tamM = new DOMMatrix([1, 0, 0, 1, mid + sw * 0.6, bottom - 12]);
  P.add(tam, lin(mid, lowEl[1], mid + sw, bottom, [[0, near ? C.coat : C.coatD], [1, near ? C.coatD : C.coatDD]]));
  flecks(P, tam, -12, -14, 12, 10, 8, near ? 11 : 13, tamM);
  cloud(P, tam, 0, 2, 0.85, { M: tamM, dir: sgn * (near ? 1 : -1), a: near ? 1 : 0.8 });
  const hemLine = cr([hb(xa), [mid + sw, bottom + 2.4], hb(xb)], false, 4);
  P.band(tam, hemLine.map(([x, y]) => [x, y - 0.8]), () => 2.4, rgba(C.lining, 0.95), { n: 2 });
  P.band(tam, [[xa + sw * 0.4 + sgn * 1.4, lerp(lowEl[1], bottom, 0.4)], [xa + sw + sgn * 1.6, bottom - 3]], swell(2.4, 0.3), rgba(C.coatDD, 0.45), { blur: 0.8 });
  if (near) {
    // (the near sleeve is cut from the body's own silk, its clouds and light laid as the body's, riding with the upper arm)
    const M = yoke.armM;
    const mp = ([x, y]) => {
      const q = M.transformPoint(new DOMPoint(x, y));
      return [q.x, q.y];
    };
    const ga = mp([-20, -190]);
    const gb = mp([22, -130]);
    P.add(sl, lin(ga[0], ga[1], gb[0], gb[1], [[0, C.coatL], [0.35, C.coat], [1, C.coatD]]));
    flecks(P, sl, -24, -194, 26, -126, 26, 3, M);
    const g = mp([13, -181]);
    P.glow(sl, g[0], g[1], 12, GLOW, 0.32);
  } else {
    P.add(sl, lin(...add2(sh, [nU, -8 * inner]), ...add2(el, [nU, 8 * inner]), [[0, C.coat], [0.45, C.coatD], [1, C.coatDD]]));
    const M = new DOMMatrix([nU[0], nU[1], u[0], u[1], sh[0], sh[1]]);
    flecks(P, sl, -14, -6, 14, 40, 10, 5, M);
  }
  // (a cloud on the sleeve itself, riding with the forearm)
  const fM = new DOMMatrix([nF[0], nF[1], f[0], f[1], el[0], el[1]]);
  cloud(P, sl, 0, 1, 0.7, { M: fM, dir: inner, a: near ? 0.95 : 0.7 });
  if (!near) P.band(sl, [add2(sh, [nU, (wS - 0.8) * inner], [u, 8]), add2(el, [nE, (wE - 0.9) * inner]), add2(inner > 0 ? cornerP : cornerM, [nF, -0.9 * inner])], (q) => 1.9 * Math.min(1, q * 2.2), rgba(C.coatDD, 0.6), { n: 4, blur: 0.7 });
  if (lift > 0.05) P.band(sl, [elIn, sag, under], swell(2.2 * lift, 0.2), rgba(C.coatDD, 0.55 * lift), { blur: 0.8 });
  P.band(sl, [add2(sh, [nU, -6 * inner], [u, 2]), add2(el, [nE, -6.6 * inner]), add2(c, [nF, -7 * inner])], swell(1.4, 0.1), rgba(near ? GLOW : C.coatL, near ? 0.42 : 0.28));
  if (open > 0.15) {
    const side = Math.sign(u[0] * f[1] - u[1] * f[0]) || 1;
    for (const k of [0, 1]) {
      const q = add2(el, [nE, side * (4 + k * 2.4)], [u, -1.6 - k * 2]);
      P.band(sl, [add2(q, [u, -1.4]), add2(q, [nE, -side * 2.2]), add2(q, [u, 1.6], [nE, -side * 3.8])], swell(0.65 * open, 0.02), rgba(C.coatDD, 0.7 * open));
    }
  }
  const mouth = ell(c[0], c[1], wO, depth, Math.atan2(nF[1], nF[0]));
  P.detail(mouth, lin(...add2(c, [f, -depth]), ...add2(c, [f, depth]), [[0, INSIDE], [1, C.liningD]]), { clip: sl });
  const rimLine = [];
  for (let i = 0; i <= 10; i++) {
    const q = Math.PI * (i / 10);
    rimLine.push(add2(c, [nF, Math.cos(q) * wO], [f, Math.sin(q) * depth]));
  }
  const sh2 = new Painter({ out: C.coatInk, lw: 1.7 });
  sh2.detail(mouth, lin(...add2(c, [f, -depth]), ...add2(c, [f, depth]), [[0, INSIDE], [0.22, rgba(INSIDE, 0.88)], [0.42, rgba(INSIDE, 0.3)], [0.58, rgba(INSIDE, 0)]]), { clip: sl });
  // (the sleeve's mouth rolled in red, a fine gold line inside it)
  const L = new Painter({ out: C.coatInk, lw: 1.7 });
  L.band(sl, rimLine, () => 2.2, rgba(C.lining, 0.98), { n: 2 });
  L.band(sl, rimLine.map((p) => add2(p, [f, -1.1])), () => 0.4, rgba(GOLD[1], 0.9), { n: 2 });
  Object.assign(P, { mouth, body: sl, topEdge, inside: sh2, lip: L, mouthAt: add2(c, [f, 0.8]), exitAt: add2(c, [f, depth + 3]), bag: tam });
  return P;
}
const FOREARM = {};
export function forearmPath(k) {
  if (FOREARM[k]) return FOREARM[k];
  const A = alongArm(JD[`el${k}`], JD[`wr${k}`]);
  return (FOREARM[k] = poly(ribbon([A(-0.05, 0), A(0.5, 0), A(1.02, 0)], (u) => lerp(7.6, 5.6, u), { n: 6 })));
}
export function forearmPiece(k) {
  const near = k === 'N';
  const el = JD[`el${k}`];
  const wr = JD[`wr${k}`];
  const A = alongArm(el, wr);
  return piece(`oph:forearm:${k}`, [el[0] - 10, el[1] - 6, el[0] + 10, wr[1] + 6], (P) => {
    const arm = forearmPath(k);
    P.add(arm, lin(el[0] + 4, 0, el[0] - 4, 0, [[0, near ? C.skinL : C.skin], [0.5, near ? C.skin : C.skinD], [1, C.skinD]]));
    P.band(arm, [A(0.1, -2.8), A(0.6, -2.4), A(1, -2)], swell(1.2, 0.1), rgba(C.skinDD, 0.45), { blur: 0.4 });
    // (a gold bangle with a jade bead, at her near wrist)
    if (near) {
      const b = poly(ribbon([A(0.84, -3.6), A(0.84, 3.6)], () => 1.6, { n: 2 }));
      P.add(b, lin(...A(0.84, -3.6), ...A(0.84, 3.6), [[0, GOLD[0]], [0.5, GOLD[1]], [1, GOLD[3]]]), true, { lw: 0.5, lc: GOLD[4] });
      P.add(ell(...A(0.84, 0.6), 1.1, 1.1), rad(...A(0.82, 0.2), 1.4, [[0, JADE[0]], [1, JADE[3]]]), true, { lw: 0.4, lc: JADE[4] });
    }
  }, { out: C.skinInk, lw: 1.4 });
}
// Her hands (on the hand bone, from the wrist), each a named shape; every finger drawn on its own, long and fine, with
// almond nails lacquered wine and tipped gold:
//   rest   relaxed and graceful, the fingers loosely fanned, the little finger lifted
//   grip   closed round her fan's handle
//   open   spread wide (a command, a summons)
//   point  pointing her closed fan, the index finger along it
//   laugh  the back of the hand raised to her mouth for "ohohoho", the fingers together and bent
//   beckon two fingers curling in ("come here, dear")
export const HANDS = ['rest', 'grip', 'open', 'point', 'laugh', 'beckon'];
export function handPiece(k, shape) {
  const near = k === 'N';
  const wr = JD[`wr${k}`];
  const el = JD[`el${k}`];
  const A = alongArm(el, wr);
  const L = Math.hypot(wr[0] - el[0], wr[1] - el[1]);
  const s = near ? -1 : 1;
  const H = (u, v) => A(1 + u / L, v * s);
  return piece(`oph:hand:${k}:${shape}`, [wr[0] - 16, wr[1] - 10, wr[0] + 16, wr[1] + 18], (P) => {
    const fill = lin(wr[0] + 4, wr[1], wr[0] - 4, wr[1] + 8, [[0, near ? C.skinL : C.skin], [1, near ? C.skin : C.skinD]]);
    const crease = rgba(C.skinDD, 0.85);
    const nail = (u, v, ang = 0) => {
      const [nx, ny] = H(u, v);
      P.detail(ell(nx, ny, 0.95, 0.6, ang), C.nail);
      P.detail(ell(nx + Math.cos(ang) * 0.45, ny + Math.sin(ang) * 0.45, 0.4, 0.4), GOLD[1]);
    };
    // a finger from its knuckle, bending `curl` at each joint (radians, toward the palm), `len` long
    const finger = (bu, bv, dir, len, curl, w = 1.6) => {
      const pts = [H(bu, bv)];
      let a = dir;
      let [u, v] = [bu, bv];
      for (const part of [0.45, 0.33, 0.22]) {
        u += Math.cos(a) * len * part;
        v += Math.sin(a) * len * part;
        pts.push(H(u, v));
        a += curl;
      }
      P.add(poly(ribbon(pts, (q) => w - q * 0.5, { n: 3 })), fill);
      nail(u - Math.cos(a - curl) * 0.6, v - Math.sin(a - curl) * 0.6, Math.atan2(...(() => {
        const p0 = pts[pts.length - 2];
        const p1 = pts[pts.length - 1];
        return [p1[1] - p0[1], p1[0] - p0[0]];
      })()));
    };
    let palm;
    const thumb = (pts, w) => {
      const th = poly(ribbon(pts, w, { n: 3 }));
      P.add(th, fill);
      P.band(th, pts, swell(0.9, 0.1), rgba(C.skinDD, 0.4));
    };
    if (shape === 'grip' || shape === 'point') {
      palm = smooth([H(0, -3), H(1.6, -3.8), H(5, -3.6), H(6.8, -1.8), H(7, 1.4), H(5.2, 3.2), H(1.4, 3.2), H(0, 2.6)], 3);
      P.add(palm, fill);
      for (let i = shape === 'point' ? 1 : 0; i < 4; i++) P.band(palm, [H(4.8, -1.8 + i * 1.3), H(6.9, -1.6 + i * 1.3)], swell(0.45, 0.05), crease);
      for (let i = shape === 'point' ? 1 : 0; i < 4; i++) nail(6.2, -1.4 + i * 1.3);
      if (shape === 'point') finger(4.6, -2.4, -0.06, 9, 0.02, 1.5);
      thumb([H(1.4, -3.6), H(4.2, -4.2), H(6, -2.8)], swell(2, 1));
    } else if (shape === 'open') {
      palm = smooth([H(0, -3), H(2.6, -3.4), H(5.2, -3.2), H(5.8, 0), H(5.2, 3.2), H(2.4, 3.4), H(0, 2.6)], 3);
      [[-0.42, 6.4], [-0.14, 7.4], [0.14, 7], [0.42, 5.6]].forEach(([ang, len]) => finger(4.4, Math.sin(ang) * 4.2, ang, len, 0.06, 1.5));
      thumb([H(1.2, -2.8), H(3.2, -6.6), H(4.2, -8.6)], (q) => 2 - q * 0.6);
      P.add(palm, fill);
    } else if (shape === 'laugh') {
      // (the back of the hand toward you, fingers together and softly bent, the little finger a touch apart)
      palm = smooth([H(0, -3), H(2.6, -3.6), H(5.6, -3.2), H(6.6, 0), H(5.8, 3.2), H(2.4, 3.4), H(0, 2.6)], 3);
      [[-0.2, 7, 0.32], [0, 7.6, 0.34], [0.2, 7.2, 0.34], [0.5, 5.8, 0.2]].forEach(([ang, len, cu], i) => finger(5.2, -2.2 + i * 1.5, ang, len, cu, 1.5));
      P.add(palm, fill);
      P.band(palm, [H(1.6, -1), H(5, -1.4)], swell(0.4, 0.05), rgba(C.skinDD, 0.5));
      P.band(palm, [H(1.6, 1), H(5, 1.2)], swell(0.4, 0.05), rgba(C.skinDD, 0.5));
      thumb([H(1.2, -3.2), H(3.6, -4.8), H(5.4, -4.6)], (q) => 1.9 - q * 0.5);
    } else if (shape === 'beckon') {
      palm = smooth([H(0, -3), H(2.6, -3.6), H(5.4, -3.2), H(6.2, 0), H(5.4, 3.2), H(2.4, 3.4), H(0, 2.6)], 3);
      finger(5, -2.2, -0.1, 7.6, 0.9, 1.5);
      finger(5.2, -0.6, 0, 8, 0.95, 1.5);
      finger(5.2, 0.9, 0.08, 6.4, 0.5, 1.45);
      finger(4.8, 2.3, 0.3, 5.2, 0.3, 1.35);
      P.add(palm, fill);
      thumb([H(1.2, -3.2), H(4, -5), H(6, -4.8)], (q) => 1.9 - q * 0.5);
    } else {
      // rest: loosely fanned, the little finger lifted
      palm = smooth([H(0, -3), H(2.4, -3.6), H(5.6, -3.2), H(6.6, -0.4), H(5.8, 3), H(2.4, 3.4), H(0, 2.6)], 3);
      [[-0.18, 6.8, 0.22], [0, 7.4, 0.24], [0.16, 7, 0.26], [0.5, 5.4, 0.05]].forEach(([ang, len, cu], i) => finger(5.2, -2.2 + i * 1.5, ang, len, cu, 1.5));
      P.add(palm, fill);
      thumb([H(1.2, -3.2), H(4, -4.6), H(5.8, -4.2)], (q) => 1.9 - q * 0.5);
    }
    P.glow(palm, ...H(3, -1.4), 4, '#ffffff', near ? 0.4 : 0.15);
  }, { out: C.skinInk, lw: 1.3 });
}

// ---------- her fan ----------
// Her folding fan (in her hand: the rivet at the grip, 0, 0, the fan along -y), `k` how far open (0 shut, FAN_STEPS wide): its
// sticks lacquered wine, its leaf gold, pleated, a wine cloud painted across it, a red tassel and a jade bead hanging
// from the rivet. Shut it's a slim lacquered baton (she points with it, raps with it).
export const FAN_STEPS = 6;
export function fanPiece(k = 0) {
  const n = clamp(Math.round(k), 0, FAN_STEPS);
  return piece(`oph:fan:${n}`, [-26, -30, 26, 14], (P) => {
    const R = 22;
    const r0 = 8;
    const spread = lerp(0.14, 2.6, n / FAN_STEPS);
    const at = (a, r) => [Math.sin(a) * r, -Math.cos(a) * r];
    // the tassel, hanging from the rivet
    P.band(null, [[0, 1.4], [0.6, 4.6], [0.4, 7]], () => 0.5, '#8a1a3a', { n: 3 });
    P.add(ell(0.4, 7.6, 1.2, 1.2), rad(0, 7.2, 1.5, [[0, JADE[0]], [1, JADE[3]]]), true, { lw: 0.4, lc: JADE[4] });
    const ts = smooth([[-0.6, 8.6], [1.4, 8.6], [2.4, 13], [0.4, 13.6], [-1.4, 13]], 2);
    P.add(ts, lin(0, 8.6, 0, 13.6, [[0, C.scarf], [1, C.scarfD]]), true, { lw: 0.4, lc: C.scarfD });
    for (const x of [-0.6, 0.4, 1.4]) P.band(ts, [[x, 9.4], [x + 0.2, 13.2]], () => 0.2, rgba(C.scarfD, 0.8), { n: 1 });
    if (n === 0) {
      const stick = poly(ribbon([[0, 2.4], [0, -10], [0, -R]], (q) => 1.8 + q * 0.6, { n: 4 }));
      P.add(stick, lin(-2, 0, 2, 0, [[0, C.coatL], [0.5, '#5a1030'], [1, '#2a0616']]));
      P.band(stick, [[-0.7, 1], [-0.7, -R + 1]], () => 0.4, rgba('#ffffff', 0.5), { n: 1 });
      P.band(stick, [[0.6, -r0 + 1], [0.6, -R + 0.6]], () => 0.6, rgba(GOLD[1], 0.85), { n: 1 });
    } else {
      // the leaf, pleated: each pleat a wedge, lit and shaded in turn
      const NP = 14;
      const leaf = new Path2D();
      const outer = [];
      for (let i = 0; i <= 24; i++) outer.push(at(-spread / 2 + (spread * i) / 24, R));
      const inner = [];
      for (let i = 24; i >= 0; i--) inner.push(at(-spread / 2 + (spread * i) / 24, r0));
      [...outer, ...inner].forEach(([x, y], i) => (i ? leaf.lineTo(x, y) : leaf.moveTo(x, y)));
      leaf.closePath();
      P.add(leaf, rad(0, 0, R, [[0, GOLD[2]], [0.45, GOLD[1]], [1, GOLD[0]]]));
      for (let i = 0; i < NP; i++) {
        const a0 = -spread / 2 + (spread * i) / NP;
        const a1 = a0 + spread / NP;
        P.detail(poly([at(a0, r0), at(a0, R), at(a1, R), at(a1, r0)]), rgba(i % 2 ? '#ffffff' : GOLD[3], i % 2 ? 0.22 : 0.28), { clip: leaf });
      }
      // the painted cloud, across the leaf (it opens with it)
      const cM = new DOMMatrix([Math.max(0.2, spread / 2.6), 0, 0, 1, 0, -15]);
      cloud(P, leaf, 0, 0, 0.9, { M: cM, dir: 1 });
      // (the wine border along its top, the gold edge)
      P.band(leaf, outer.map(([x, y]) => [x * 0.96, y * 0.96]), () => 1.2, '#7a1a3e', { n: 2 });
      P.band(leaf, outer, () => 0.4, GOLD[0], { n: 2 });
      // the sticks: the two guards lacquered wine, the inner ones showing under the leaf's root
      const sticks = new Path2D();
      for (let i = 0; i <= NP; i++) {
        const a = -spread / 2 + (spread * i) / NP;
        const [x, y] = at(a, r0 + 0.6);
        sticks.moveTo(0, 0);
        sticks.lineTo(x, y);
      }
      P.items.push({ path: sticks, line: false, strokeOnly: '#4a0a24', slw: 1, clip: null });
      for (const s2 of [-1, 1]) {
        const a = (s2 * spread) / 2;
        P.add(poly(ribbon([[0, 1], at(a, R * 0.6), at(a, R + 0.6)], (q) => 1.8 - q * 0.5, { n: 3 })), lin(0, 0, ...at(a, R), [[0, '#5a1030'], [1, '#2a0616']]));
      }
    }
    // the rivet, gold
    P.add(ell(0, 0.6, 1.3, 1.3), rad(-0.3, 0.3, 1.6, [[0, GOLD[0]], [1, GOLD[3]]]), true, { lw: 0.4, lc: GOLD[4] });
  }, { out: '#2a0616', lw: 1 });
}

// ---------- the tail ----------
// Her tail's centre line at rest (design units) and its width, each point on the bone that carries it: from her hips
// down to the floor under her skirt, along it behind her, then rising at the tip in a slow elegant hook.
export const TAIL = [
  [0, -132, 46, 'lower'], [3, -112, 48, 'lower'], [5.6, -86, 49, 'lower'], [6.4, -60, 48, 'lower'], [-2, -36, 46, 'lower'], [-18, -22.4, 44, 'lower'],
  [-32, -20.2, 41, 'tailA'], [-52, -18.6, 38, 'tailA'], [-72, -16.8, 34.6, 'tailA'],
  [-90.2, -15.2, 31, 'tailB'], [-110, -13.4, 27, 'tailB'], [-128, -11.6, 23, 'tailB'],
  [-145.5, -9.8, 19.4, 'tailC'], [-162, -10.4, 15.6, 'tailC'], [-176, -14.6, 12, 'tailC'], [-186, -23, 8.6, 'tailC'], [-189, -34, 5.6, 'tailC'], [-185.4, -42, 3, 'tailC'],
];
// The tail's items for one frame: `pts` its centre line now and each point's width. One piece from the hips to the
// tip: one outline, the cream belly plates, two staggered rows of scales across its back, each rimmed in gold, a light
// along the top, two gold rings set with jade near the tip, and a gold cap on the very end.
export function tailItems(pts, ws, bs = 1) {
  const P = new Painter({ out: C.tailInk, lw: 1.9 });
  const N = pts.length;
  const line = cr(pts, false, 5);
  const M = line.length;
  const W = line.map((_, i) => {
    const f = (i / (M - 1)) * (N - 1);
    const j = Math.min(N - 2, Math.floor(f));
    return lerp(ws[j], ws[j + 1], f - j);
  });
  const T = line.map((_, i) => {
    const a = line[Math.max(0, i - 1)];
    const b = line[Math.min(M - 1, i + 1)];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  });
  const edge = (i, k) => [line[i][0] + T[i][1] * (W[i] / 2) * k, line[i][1] - T[i][0] * (W[i] / 2) * k];
  // (her markings' side: bs 1 as drawn; turning round, it eases through 0 to -1, the drawing mirrored, so the belly
  // stays under her and the outline never changes)
  const side = (i, k) => edge(i, k * bs);
  const Lp = [];
  const Rp = [];
  for (let i = 0; i < M; i++) {
    Lp.push(edge(i, -1));
    Rp.push(edge(i, 1));
  }
  const tip = line[M - 1];
  const capPts = [];
  for (let k = 1; k < 6; k++) {
    const a = (k / 6) * Math.PI;
    const t = T[M - 1];
    const h = W[M - 1] / 2;
    capPts.push([tip[0] + (-t[1] * Math.cos(a) + t[0] * Math.sin(a)) * h, tip[1] + (t[0] * Math.cos(a) + t[1] * Math.sin(a)) * h]);
  }
  const body = poly([...Lp, ...capPts, ...Rp.reverse()]);
  P.add(body, C.tail);
  const bellyLine = [];
  for (let i = 0; i < M; i++) bellyLine.push(side(i, 0.7));
  P.band(body, bellyLine, (u) => W[Math.round(u * (M - 1))] * 0.4, C.belly, { n: 1 });
  for (let i = 3; i < M - 4; i += 3) {
    const a = side(i, 0.36);
    const b = side(i, 1.05);
    P.items.push({ path: (() => { const p = new Path2D(); p.moveTo(...a); p.quadraticCurveTo(...side(i + 1, 0.7), ...b); return p; })(), line: false, strokeOnly: C.bellyD, slw: 0.9, clip: body });
  }
  P.band(body, bellyLine.map((p, i) => side(i, 0.32)), (u) => W[Math.round(u * (M - 1))] * 0.06, rgba(C.tailInk, 0.35), { n: 1 });
  P.band(body, line.map((_, i) => side(i, -0.62)), (u) => W[Math.round(u * (M - 1))] * 0.38, rgba(C.tailD, 0.45), { n: 1 });
  // the scales: two rows across the back, staggered, each a rounded scallop opening toward her hips, the upper row
  // rimmed in gold, the lower in pale jade
  const scales = new Path2D();
  const rims = new Path2D();
  const pale = new Path2D();
  for (let i = 4; i < M - 8; i += 4) {
    for (const [k, off, dst] of [[-0.62, 0, rims], [-0.1, 2, pale]]) {
      const j = Math.min(M - 2, i + off);
      const r = W[j] * 0.17;
      if (r < 1) continue;
      const [x, y] = side(j, k);
      const t = T[j];
      const a0 = Math.atan2(t[1], t[0]);
      scales.moveTo(x + Math.cos(a0 - Math.PI / 2) * r, y + Math.sin(a0 - Math.PI / 2) * r);
      scales.arc(x, y, r, a0 - Math.PI / 2, a0 + Math.PI / 2);
      dst.moveTo(x + Math.cos(a0 - Math.PI / 2) * r, y + Math.sin(a0 - Math.PI / 2) * r);
      dst.arc(x, y, r, a0 - Math.PI / 2, a0 + Math.PI / 2);
    }
  }
  P.detail(scales, rgba(C.tailD, 0.4), { clip: body });
  P.items.push({ path: rims, line: false, strokeOnly: rgba(GOLD[1], 0.95), slw: 0.8, clip: body });
  P.items.push({ path: pale, line: false, strokeOnly: rgba(C.tailL, 0.9), slw: 0.7, clip: body });
  P.band(body, line.slice(2, M - 8).map((_, i) => side(i + 2, -0.78)), swell(Math.max(1.6, W[4] * 0.07), 0.1), rgba('#ffffff', 0.45), { n: 1 });
  // the two gold rings, a jade set in each, and the gold cap at the tip
  for (const ri of [M - 24, M - 17]) {
    if (ri < 3) continue;
    const band = poly([edge(ri - 1, -1.08), edge(ri + 1, -1.08), edge(ri + 1, 1.08), edge(ri - 1, 1.08)]);
    P.add(band, lin(...edge(ri, -1), ...edge(ri, 1), [[0, GOLD[0]], [0.5, GOLD[1]], [1, GOLD[3]]]), true, { lw: 0.8, lc: GOLD[4] });
    const [jx, jy] = side(ri, -0.4);
    P.add(ell(jx, jy, 1.5, 1.5), rad(jx - 0.4, jy - 0.4, 1.8, [[0, JADE[0]], [0.5, JADE[2]], [1, JADE[4]]]), true, { lw: 0.4, lc: JADE[4] });
    P.detail(ell(jx - 0.5, jy - 0.5, 0.5, 0.35), rgba('#ffffff', 0.9));
  }
  const ci = M - 4;
  const cap = poly([edge(ci, -1.12), ...capPts.map(([x, y]) => [x + (x - tip[0]) * 0.15, y + (y - tip[1]) * 0.15]), edge(ci, 1.12)]);
  P.add(cap, lin(...edge(ci, -1), ...edge(ci, 1), [[0, GOLD[0]], [1, GOLD[3]]]), true, { lw: 0.6, lc: GOLD[4] });
  return P;
}
