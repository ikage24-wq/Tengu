// The lighthouse on its rock behind the pier, with the steps you climb it by; and the paddle ferry at the end of the
// dock, the one boat here that needs no wind, with her boarding arch.
import { cr, poly, ell, rgba, lin, rad, ribbon, piece, clamp, TAU, OWN } from '../bossart/kit.js';
import { WOOD, ROPE, RED, CREAM, MINT, NAVY, GOLD, FLUFF, LEAF, hash, plank, soft, rope, wound, ropeWord } from './paint.js';

const STONE = ['#fffaf8', '#e8dce4', '#c0b0c8', '#9c8cb0', '#8c7ca4'];

// ---------- The rock ----------
export const rockPiece = () => piece('sd:rock', [-128, -52, 128, 14], (P) => {
  const lumps = [
    [[[-118, 10], [-112, -8], [-94, -20], [-74, -17], [-58, 10]], 3], [[[54, 10], [66, -18], [86, -28], [108, -15], [120, 10]], 5],
    [[[-92, 10], [-80, -24], [-58, -40], [-20, -38], [6, 10]], 7], [[[-18, 10], [0, -36], [44, -43], [76, -27], [88, 10]], 9],
  ];
  const all = new Path2D();
  for (const [pts] of lumps) all.addPath(poly(cr(pts, true, 8)));
  P.add(all, lin(0, -44, 0, 12, [[0, STONE[0]], [0.4, STONE[1]], [0.8, STONE[2]], [1, STONE[3]]]), true, { lw: 1.6 });
  for (const [pts, v] of lumps) {
    const b = poly(cr(pts, true, 8));
    const [x, y] = pts[2];
    P.detail(b, rad(x - 8, y + 6, 62, [[0, STONE[0]], [0.4, STONE[1]], [0.8, STONE[2]], [1, STONE[3]]]), { clip: all });
    // its face broken into soft planes, and one crack
    P.detail(poly(cr([[x - 2, y + 6], [x + 16, y + 10], [x + 24, y + 26], [x + 10, y + 46], [x - 6, y + 30]], true, 6)), 'rgba(140,116,168,0.2)', { clip: b, blur: 3 });
    P.detail(ell(x - 8, y + 8, 18, 4.4, -0.16), 'rgba(255,255,255,0.75)', { clip: b, blur: 1.8 });
    P.detail(poly(ribbon([[x - 10 + v, y + 12], [x - 6 + v, y + 22], [x - 12 + v, y + 34]], (u) => 2.4 * (1 - u) + 0.3, { n: 6 })), 'rgba(124,104,152,0.4)', { clip: b });
    // moss lying along its top, running a little way down
    P.detail(poly([...cr([[pts[1][0] - 2, pts[1][1] + 3], [x - 8, y - 2], [(x + pts[3][0]) / 2, (y + pts[3][1]) / 2 - 3], [pts[3][0] + 3, pts[3][1] + 3]], false, 6), ...cr([[pts[3][0] - 4, pts[3][1] + 8], [(x + pts[3][0]) / 2 + 4, (y + pts[3][1]) / 2 + 4], [(x + pts[3][0]) / 2 - 8, (y + pts[3][1]) / 2 + 9], [x + 2, y + 5], [x - 8, y + 11], [pts[1][0] + 8, pts[1][1] + 7]], false, 5)]), lin(0, y - 3, 0, y + 12, [[0, LEAF[0]], [1, LEAF[1]]]), { clip: b });
  }
  P.detail(poly([[-130, 0], [130, 0], [130, 14], [-130, 14]]), rgba(MINT[2], 0.4), { clip: all });
  // sea pinks growing out of the moss
  for (const [x, y, n] of [[-68, -35, 3], [62, -36, 3], [98, -19, 2]]) for (let k = 0; k < n; k++) {
    const [hx, hy] = [x + (k - (n - 1) / 2) * 7 + 1.5, y - 9 - 5 * hash(x + k)];
    P.add(poly(ribbon([[x + (k - 1) * 2, y + 4], [hx, hy]], () => 1.4, { n: 4 })), LEAF[2], true, { lw: 0.7 });
    P.add(ell(hx, hy - 1.6, 3.6, 3), rad(hx - 1, hy - 3, 4.4, [[0, FLUFF[1]], [0.6, FLUFF[2]], [1, FLUFF[3]]]), true, { lw: 0.9 });
  }
}, { out: OWN, lw: 1.6 });

// ---------- The tower ----------
// from its foot (0, 0) up to the gallery at -h: half as wide at the top, banded red and cream
export const towerAt = (u) => 49 - 19 * clamp(u, 0, 1) ** 0.8; // (half its width, u of the way up)
export const towerPiece = (h) => piece(`sd:tower${h}`, [-62, -h - 10, 62, 16], (P) => {
  const wAt = (y) => towerAt(-y / h);
  const side = (s) => Array.from({ length: 13 }, (_, i) => { const y = 8 - ((h + 8) * i) / 12; return [s * wAt(Math.min(0, y)), y]; });
  const b = poly([...side(-1), ...side(1).reverse()]);
  P.add(b, lin(-50, 0, 50, 0, [[0, '#f0dcd8'], [0.2, CREAM[0]], [0.5, CREAM[1]], [0.8, '#ecd0c8'], [1, '#c8a4b4']]), true, { lw: 1.8 });
  // two bands of red running right round it
  for (const [y0, y1] of [[-52, -112], [-176, -236]]) {
    const bow = (y) => [[-60, y - 2], [-30, y + 3], [0, y + 5], [30, y + 3], [60, y - 2]];
    P.detail(poly([...cr(bow(y0), false, 5), ...cr(bow(y1), false, 5).reverse()]), lin(-50, 0, 50, 0, [[0, '#e4605c'], [0.2, '#ff988a'], [0.48, '#f46c62'], [0.8, '#d44c58'], [1, '#ac4464']]), { clip: b });
  }
  // its courses of stone, showing softly here and there through the paint
  for (let k = 0; k < 20; k++) {
    const y = -12 - Math.floor(hash(k * 3) * ((h - 24) / 10)) * 10;
    const x = (hash(k * 7) - 0.5) * 2 * (wAt(y) - 14);
    const w = 9 + hash(k) * 5;
    const st = poly(soft([[x - w / 2, y - 7.4], [x + w / 2, y - 7.4], [x + w / 2, y], [x - w / 2, y]], 2.2));
    P.detail(st, 'rgba(255,255,255,0.2)', { clip: b });
    P.stroke(cr([[x - w / 2 + 1, y + 0.4], [x, y + 0.8], [x + w / 2, y], [x + w / 2 + 0.4, y - 6]], false, 4), 'rgba(140,76,104,0.2)', 1.1, { clip: b });
  }
  // the light down its sunny side; the shade going round the other
  P.detail(poly(ribbon(Array.from({ length: 9 }, (_, i) => { const y = -8 - ((h - 16) * i) / 8; return [-wAt(y) * 0.62, y]; }), (u) => 9 - 4 * u, { n: 3 })), 'rgba(255,255,255,0.42)', { clip: b, blur: 2.4 });
  P.detail(poly(ribbon(Array.from({ length: 9 }, (_, i) => { const y = -((h - 4) * i) / 8; return [wAt(y) * 0.9, y]; }), (u) => 18 - 7 * u, { n: 3, caps: false })), 'rgba(128,72,128,0.17)', { clip: b, blur: 4 });
  P.detail(poly([[-50, -h - 10], [50, -h - 10], [50, -h + 18], [-50, -h + 18]]), lin(0, -h, 0, -h + 18, [[0, 'rgba(112,72,132,0.34)'], [1, 'rgba(112,72,132,0)']]), { clip: b });
  // windows, deep-set
  for (const [x, y] of [[0, -140], [10, -206], [-8, -268]]) {
    const w = poly(cr([[x - 6, y + 9], [x - 6, y - 3], [x, y - 10], [x + 6, y - 3], [x + 6, y + 9]], true, 4));
    P.add(poly(cr([[x - 9.4, y + 12], [x - 9.4, y - 4], [x, y - 14], [x + 9.4, y - 4], [x + 9.4, y + 12]], true, 4)), CREAM[0], true, { lw: 1.4 });
    P.detail(w, lin(0, y - 10, 0, y + 9, [[0, '#fff0b8'], [1, '#f8bc7c']]), { stroke: 'rgba(192,144,140,0.8)', slw: 1 });
    P.detail(poly([[x - 7, y - 12], [x + 7, y - 12], [x + 7, y - 5], [x - 7, y - 8]]), 'rgba(176,104,108,0.26)', { clip: w, blur: 1 });
    P.stroke([[x, y - 9], [x, y + 9]], 'rgba(192,136,132,0.8)', 1);
    P.stroke([[x - 6, y + 0.6], [x + 6, y + 0.6]], 'rgba(192,136,132,0.8)', 1);
  }
  // its foot: a ring of dressed stones it was built on, set into the rock
  const ring = poly([...cr([[-53, -5], [-28, 0], [0, 1.6], [28, 0], [53, -5]], false, 6), ...cr([[55, 6], [29, 11.4], [0, 13], [-29, 11.4], [-55, 6]], false, 6)]);
  P.add(ring, lin(0, -5, 0, 13, [[0, STONE[0]], [0.4, STONE[1]], [1, STONE[2]]]), true, { lw: 1.7 });
  for (const x of [-40, -24, 24, 40]) P.stroke([[x, -6], [x * 1.03, 14]], rgba(STONE[4], 0.7), 1.4, { clip: ring });
  // the door, at the top of its own two steps
  const d = poly(cr([[-15, 6], [-15, -26], [-9, -38], [0, -42], [9, -38], [15, -26], [15, 6]], false, 5));
  P.add(poly(cr([[-20, 6], [-20, -27], [-12, -42], [0, -48], [12, -42], [20, -27], [20, 6]], false, 5)), lin(-20, 0, 20, 0, [[0, STONE[0]], [1, STONE[2]]]), true, { lw: 1.5 });
  P.detail(d, lin(-15, 0, 15, 0, [[0, MINT[1]], [0.5, MINT[2]], [1, MINT[3]]]), { stroke: MINT[4], slw: 1.6 });
  for (const x of [-7.5, 0, 7.5]) P.stroke([[x, -40], [x, 6]], rgba(MINT[4], 0.5), 1.2, { clip: d });
  P.detail(ell(0, -27, 4.6, 4.6), '#ffe8a4', { stroke: MINT[4], slw: 1.4 });
  P.detail(ell(9, -14, 1.7, 1.7), GOLD[1], { stroke: MINT[4], slw: 0.9 });
}, { out: OWN, lw: 2.1 });
// its gallery: flagstones at y 0, a rail with its gap to the east where the flags go off from
export const galleryPiece = (w) => piece(`sd:gallery${w}`, [-10, -40, w + 12, 36], (P) => {
  for (const x of [12, 34, 56, 78, 100, 118]) if (x < w) P.add(poly(ribbon([[x, 0], [x, -24]], () => 3, { n: 2 })), NAVY[1], true, { lw: 1.3 });
  P.add(poly(ribbon([[4, -24], [w - 4, -24]], () => 4, { n: 3 })), lin(0, -26, 0, -22, [[0, NAVY[0]], [1, NAVY[1]]]), true, { lw: 1.5 });
  for (const x of [4, w - 4]) P.add(ell(x, -24, 3.4, 3.4), GOLD[1], true, { lw: 1.4 });
  // brackets, curling down to the tower
  for (const s of [-1, 1]) for (const k of [0.3, 0.62]) P.add(poly(ribbon([[w / 2 + s * w * 0.46 * (0.5 + k * 0.7), 7], [w / 2 + s * w * 0.28, 14 + k * 8], [w / 2 + s * 30, 34]], (u) => 6 - u * 2, { n: 7 })), NAVY[1], true, { lw: 1.6 });
  P.add(poly(soft([[-5, 0], [w + 5, 0], [w + 5, 8], [w - 6, 14], [6, 14], [-5, 8]], 3)), lin(0, 7, 0, 14, [[0, STONE[1]], [1, STONE[3]]]), true, { lw: 1.7 });
  let x = -5;
  for (let k = 0; x < w + 4; k++) {
    const n = Math.min(w + 5 - x, 20 + hash(k * 3) * 10);
    const l = w + 5 - x - n < 8 ? w + 5 - x : n;
    P.detail(poly(soft([[x + 0.5, 0.2], [x + l - 0.5, 0.2], [x + l - 0.5, 7.8], [x + 0.5, 7.8]], 2)), lin(0, 0, 0, 8, [[0, STONE[0]], [0.4, STONE[1]], [1, STONE[2]]]), { stroke: STONE[4], slw: 1.4 });
    x += l;
  }
}, { out: OWN, lw: 1.7 });
// the lamp room over it: drawn from the gallery's floor (0, 0)
export const lampRoomPiece = () => piece('sd:lamproom', [-44, -98, 44, 6], (P) => {
  const g = poly([[-23, 0], [-21, -46], [21, -46], [23, 0]]);
  P.add(g, lin(-23, 0, 23, 0, [[0, '#e8fcff'], [0.5, '#c0e8f4'], [1, '#84b8d8']]), true, { lw: 1.9 });
  P.detail(poly([[-25, -12], [25, -12], [25, 2], [-25, 2]]), lin(-23, 0, 23, 0, [[0, RED[0]], [0.5, RED[1]], [1, RED[2]]]), { clip: g, stroke: RED[3], slw: 1.4 });
  // the lamp itself, all ribs and glass
  P.detail(ell(0, -29, 10, 12), rad(0, -29, 13, [[0, '#ffffff'], [0.5, '#fff4b0'], [1, '#f8c45c']]), { stroke: GOLD[3], slw: 1.4 });
  for (const k of [-0.6, 0, 0.6]) P.stroke(cr([[-9.6, -29 + k * 12], [0, -27.4 + k * 12], [9.6, -29 + k * 12]], false, 5), 'rgba(200,132,60,0.6)', 1.1);
  for (const x of [-11, 11]) P.stroke([[x * 1.06, 0], [x, -46]], NAVY[2], 2.2);
  P.stroke([[-17, -40], [-14, -18]], 'rgba(255,255,255,0.8)', 2.4);
  // the roof: a red cap, and the post the great pinwheel turns on
  P.add(poly(cr([[-30, -44], [-27, -51], [-13, -64], [0, -71], [13, -64], [27, -51], [30, -44], [0, -41]], true, 6)), lin(-28, 0, 28, 0, [[0, RED[0]], [0.45, RED[1]], [1, RED[2]]]), true, { lw: 2 });
  P.stroke(cr([[-20, -50], [-10, -60], [-2, -65]], false, 5), 'rgba(255,236,220,0.7)', 2.6);
  P.add(poly(ribbon([[0, -68], [0, -86]], () => 4, { n: 3 })), GOLD[1], true, { lw: 1.4 });
}, { out: OWN, lw: 1.9 });
// a step: boards on a bracket out of the wall. `from`: which side the tower's on (1 the east, -1 the west); `wall`: where
// on the step its wall is, for the bracket to stand against
export const stepPiece = (w, from, wall) => piece(`sd:step${w},${from},${wall}`, [-10, -6, w + 10, 48], (P) => {
  const [a, c] = from > 0 ? [wall, 14] : [wall, w - 14];
  P.add(ell(a + from * 2, 37, 6.4, 7.4), lin(a - 6, 0, a + 6, 0, [[0, STONE[0]], [1, STONE[2]]]), true, { lw: 1.6 });
  P.add(poly(ribbon([[a, 36], [(a + c) / 2, 24], [c, 8]], (u) => 7 - u * 1.4, { n: 7 })), lin(0, 8, 0, 36, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lw: 1.7 });
  P.add(poly(ribbon([[-3, 9], [w + 3, 9]], () => 5.4, { n: 3 })), lin(0, 6, 0, 12, [[0, WOOD[1]], [1, WOOD[2]]]), true, { lw: 1.6 });
  for (let k = 0; k < 3; k++) plank(P, (w * k) / 3, 0, (w * (k + 1)) / 3 - 0.8, 8, 200 + k + w + from, { lw: 1.7 });
  wound(P, c, 9, 9, 3, 1.57, 2.4);
}, { out: OWN, lw: 1.7 });

// ---------- The ferry ----------
// the paddle ferry, round her middle, waterline at y 0: white and red, two decks, a tall funnel, all her lamps strung
export const PADDLE = [-12, -20, 41];
// her lamps: two strings, down from the funnel to the awning and to the wheelhouse: [from, to, how many]
export const LAMPS = [[[-118, -124], [20, -164], 8], [[46, -164], [96, -131], 4]];
export const ferryPiece = () => piece('sd:ferry', [-182, -184, 182, 28], (P) => {
  // the funnel, behind everything
  const f = poly([[18, -100], [20, -172], [46, -172], [48, -100]]);
  P.add(f, lin(18, 0, 48, 0, [[0, RED[0]], [0.4, RED[1]], [1, RED[2]]]), true, { lw: 2 });
  P.detail(poly([[16, -152], [50, -152], [50, -134], [16, -134]]), lin(18, 0, 48, 0, [[0, CREAM[0]], [1, CREAM[2]]]), { clip: f });
  P.add(poly(soft([[15, -180], [51, -180], [50, -169], [16, -169]], 4)), NAVY[2], true, { lw: 1.8 });
  P.stroke([[24, -166], [23, -106]], 'rgba(255,240,230,0.6)', 3.4);
  // the upper deck: the wheelhouse, a bench, a striped awning
  const wh = poly([[70, -88], [72, -122], [118, -122], [122, -88]]);
  P.add(wh, lin(70, 0, 122, 0, [[0, CREAM[0]], [0.6, CREAM[1]], [1, CREAM[2]]]), true, { lw: 1.9 });
  for (const x of [78, 98]) P.detail(poly(soft([[x, -100], [x, -115], [x + 15, -115], [x + 16, -100]], 3.4)), lin(0, -115, 0, -100, [[0, '#a8e0f4'], [1, '#68a4d0']]), { stroke: WOOD[4], slw: 1.4 });
  P.stroke([[81, -103], [87, -112]], 'rgba(255,255,255,0.8)', 1.8);
  P.add(poly(cr([[64, -120], [68, -127], [96, -131], [124, -127], [129, -120], [96, -118]], true, 4)), lin(0, -131, 0, -118, [[0, RED[0]], [1, RED[1]]]), true, { lw: 1.8 });
  const aw = poly(cr([[-122, -106], [-122, -116], [-114, -123], [-60, -124], [-12, -124], [1, -118], [4, -109], [-8, -103], [-22, -108], [-36, -103], [-50, -108], [-64, -103], [-78, -108], [-92, -103], [-106, -108], [-118, -103]], true, 4));
  for (const x of [-116, -62, -6]) P.add(poly(ribbon([[x, -86], [x, -112]], () => 3.2, { n: 2 })), WOOD[1], true, { lw: 1.3 });
  P.add(aw, lin(0, -124, 0, -103, [[0, CREAM[0]], [1, CREAM[2]]]), true, { lw: 1.8 });
  for (let k = 0; k < 7; k++) P.detail(poly([[-128 + k * 20, -128], [-118 + k * 20, -128], [-117 + k * 20, -100], [-127 + k * 20, -100]]), RED[1], { clip: aw });
  // sacks of fluff already aboard, under the awning: yours
  for (const [x, r] of [[-98, 10], [-82, 12], [-40, 10]]) {
    P.add(poly(cr([[x - r, -84], [x - r * 1.05, -92], [x - r * 0.4, -99], [x + r * 0.5, -99], [x + r * 1.05, -91], [x + r, -84]], true, 5)), lin(0, -100, 0, -84, [[0, '#fff0cc'], [1, '#dcb488']]), true, { lw: 1.5 });
    for (const [dx, q] of [[-4, 4], [1, 5], [5, 3.6]]) P.add(ell(x + dx, -101 - (dx === 1 ? 2 : 0), q, q * 0.9), FLUFF[dx === 1 ? 1 : 2], true, { lw: 1.2 });
  }
  // the lower deck, its windows
  const c = poly(soft([[-146, -24], [-141, -84], [142, -84], [150, -24]], 7));
  P.add(c, lin(0, -84, 0, -38, [[0, CREAM[0]], [0.6, CREAM[1]], [1, CREAM[2]]]), true, { lw: 1.9 });
  for (const x of [-126, -102, -78, 42, 66, 90, 114]) {
    // (round-headed, a lamp lit inside, a short red curtain looped back to each side)
    const arched = (r, y0, y1) => poly([...cr([[x - r, y0], [x - r, y1 + r], [x - r * 0.72, y1 + r * 0.3], [x, y1], [x + r * 0.72, y1 + r * 0.3], [x + r, y1 + r], [x + r, y0]], false, 5)]);
    P.add(arched(9.4, -50, -75), lin(0, -75, 0, -50, [[0, '#ffffff'], [1, CREAM[2]]]), true, { lw: 1.1 });
    const w = arched(7, -52, -72.4);
    P.detail(w, lin(0, -72, 0, -52, [[0, '#fff4c4'], [1, '#fcc88c']]), { stroke: 'rgba(192,140,124,0.7)', slw: 0.9 });
    for (const q of [-1, 1]) P.detail(poly(cr([[x + q * 1, -74], [x + q * 8, -74], [x + q * 8, -56], [x + q * 5.6, -61], [x + q * 3.4, -68]], true, 4)), lin(x, -72, x + q * 7, -58, [[0, RED[0]], [1, RED[1]]]), { clip: w });
    P.stroke([[x, -72], [x, -52]], 'rgba(200,152,132,0.7)', 0.9, { clip: w });
    P.stroke([[x - 5.6, -54.6], [x + 5.6, -54.6]], 'rgba(255,255,255,0.7)', 1, { clip: w });
  }
  // the rail of the upper deck
  for (let x = -138; x <= 138; x += 12) P.stroke([[x, -96], [x, -84]], WOOD[4], 3.2);
  for (let x = -138; x <= 138; x += 12) P.stroke([[x, -96], [x, -84]], CREAM[0], 1.6);
  P.add(poly(ribbon([[-142, -96.6], [142, -96.6]], () => 4, { n: 3 })), lin(0, -99, 0, -94, [[0, WOOD[0]], [1, WOOD[2]]]), true, { lw: 1.5 });
  // the hull
  const h = poly([...cr([[-170, -50], [-120, -40], [0, -38], [110, -42], [174, -58]], false, 8), ...cr([[168, -34], [156, -10], [146, 8], [-142, 8], [-158, -14]], false, 6)]);
  P.add(h, lin(0, -54, 0, 8, [[0, '#ffffff'], [0.45, '#f4ecf4'], [1, '#c0b4d0']]), true, { lw: 2.1 });
  P.detail(poly([[-190, -12], [190, -12], [190, 12], [-190, 12]]), lin(0, -12, 0, 8, [[0, RED[1]], [1, RED[2]]]), { clip: h, stroke: RED[3], slw: 1.5 });
  P.stroke(cr([[-166, -43], [-120, -33], [0, -31], [110, -35], [170, -50]], false, 8), NAVY[1], 3.4, { clip: h });
  for (const x of [-124, -98, 60, 86, 112]) P.detail(ell(x, -22, 4.6, 4.6), '#4c7098', { stroke: GOLD[2], slw: 2.2 });
  // the house her paddle turns in
  P.add(poly([...cr([[PADDLE[0] - 48, -16], [PADDLE[0] - 45, -44], [PADDLE[0] - 28, -64], [PADDLE[0], -71], [PADDLE[0] + 28, -64], [PADDLE[0] + 45, -44], [PADDLE[0] + 48, -16]], false, 7)]), lin(0, -70, 0, -16, [[0, RED[0]], [0.5, RED[1]], [1, RED[2]]]), true, { lw: 2 });
  P.detail(ell(PADDLE[0], PADDLE[1], 42, 42), rad(PADDLE[0], PADDLE[1] + 14, 48, [[0, '#8c7098'], [1, '#6c5484']]));
}, { out: OWN, lw: 2 });
// her paddle wheel, round its own middle
export const paddlePiece = () => piece('sd:paddle', [-46, -46, 46, 46], (P) => {
  const n = 10;
  for (let k = 0; k < n; k++) {
    const a = (k / n) * TAU;
    const [c, s] = [Math.cos(a), Math.sin(a)];
    P.stroke([[0, 0], [c * 36, s * 36]], WOOD[4], 5);
    P.stroke([[0, 0], [c * 36, s * 36]], WOOD[1], 2.6);
    const q = (r, t) => [c * r - s * t, s * r + c * t];
    P.add(poly([q(28, -3), q(40, -3), q(40, 3), q(28, 3)]), RED[1], true, { lw: 1.5 });
  }
  for (const [col, w] of [[WOOD[4], 5], [WOOD[0], 2.6]]) P.detail(ell(0, 0, 28, 28), 'rgba(0,0,0,0)', { stroke: col, slw: w });
  P.add(ell(0, 0, 7.4, 7.4), rad(0, 0, 8, [[0, GOLD[0]], [0.5, GOLD[1]], [1, GOLD[2]]], -2, -2), true, { lw: 1.7 });
}, { out: OWN, lw: 1.6 });
// the front half of her paddle house: a fan of slats with the wheel showing between them
export const paddleFrontPiece = () => piece('sd:paddlefront', [-54, -56, 54, 24], (P) => {
  const arc = (r, a0 = Math.PI, a1 = TAU) => Array.from({ length: 17 }, (_, i) => { const a = a0 + ((a1 - a0) * i) / 16; return [Math.cos(a) * r, Math.sin(a) * r]; });
  P.add(poly([...arc(50), ...arc(40).reverse()]), lin(0, -50, 0, 0, [[0, RED[0]], [0.5, RED[1]], [1, RED[2]]]), true, { lw: 1.8 });
  for (let k = 0; k < 7; k++) {
    const a = Math.PI * (1 + (k + 0.5) / 7);
    P.detail(ell(Math.cos(a) * 45, Math.sin(a) * 45, 2.2, 2.2), GOLD[1], { stroke: RED[3], slw: 1 });
  }
  P.add(poly([...arc(17), [17, 3], [-17, 3]]), lin(0, -17, 0, 3, [[0, CREAM[0]], [1, CREAM[2]]]), true, { lw: 1.6 });
  // a wave on it, the way she was painted when she was new
  P.stroke(cr([[-12, -3], [-7, -8], [-3, -6], [0, -3], [4, -8], [8, -6], [12, -3]], false, 6), NAVY[1], 2.4);
}, { out: OWN, lw: 1.8 });

// ---------- Her boarding arch ----------
export const ARCH_WORD = 'SPROUT';
export const archPiece = () => piece('sd:arch', [-58, -140, 58, 10], (P) => {
  for (const s of [-1, 1]) {
    P.add(poly(ribbon([[s * 34, 8], [s * 34, -60], [s * 33, -108]], (u) => 8.4 - u * 1.6, { n: 6 })), lin(s * 34 - 4, 0, s * 34 + 4, 0, [[0, WOOD[0]], [0.4, WOOD[1]], [1, WOOD[2]]]), true, { lw: 1.8 });
    for (let y = -8; y > -96; y -= 18) P.stroke([[s * 34 - 4, y], [s * 34 + 4, y - 6]], RED[1], 4);
    wound(P, s * 33.4, -96, 11, 4, 0, 2.6);
    P.add(ell(s * 33, -114, 6, 6), rad(s * 33, -114, 7, [[0, GOLD[0]], [0.5, GOLD[1]], [1, GOLD[2]]], s * 33 - 2, -116), true, { lw: 1.6 });
  }
  for (const x of [-26, 26]) rope(P, [[x, -136], [x, -126]], 2);
  const b = poly(soft([[-49, -127], [0, -129.6], [49, -127], [50, -103], [0, -101.6], [-50, -103]], 7));
  P.add(b, lin(0, -129, 0, -102, [[0, NAVY[1]], [1, NAVY[2]]]), true, { lw: 1.9 });
  P.stroke(cr([[-45, -123.6], [0, -126], [45, -123.6]], false, 4), 'rgba(255,255,255,0.35)', 1.6, { clip: b });
  ropeWord(P, ARCH_WORD, 0, -107.6, 15, 4);
}, { out: OWN, lw: 1.8 });
// the gangway going up from it to her deck, seen from the side: drawn from its foot (0, 0)
export const gangwayPiece = () => piece('sd:gangway', [-34, -66, 76, 10], (P) => {
  const b = poly([[-26, 4], [22, 4], [70, -42], [34, -42]]);
  P.add(b, lin(0, 4, 0, -42, [[0, WOOD[0]], [0.5, WOOD[1]], [1, WOOD[2]]]), true, { lw: 1.8 });
  for (let k = 1; k < 9; k++) {
    const u = k / 9;
    P.stroke([[-26 + 60 * u, 4 - 46 * u], [22 + 48 * u, 4 - 46 * u]], rgba(WOOD[4], 0.65), 1.8);
    P.stroke([[-25 + 60 * u, 2.6 - 46 * u], [22 + 48 * u, 2.6 - 46 * u]], 'rgba(255,255,240,0.5)', 1.2);
  }
  // a strip of red carpet, a bit short
  const r = poly([[-12, 4], [10, 4], [56, -38], [40, -38]]);
  P.detail(r, lin(0, 4, 0, -38, [[0, RED[1]], [1, RED[2]]]), { clip: b });
  for (const [x0, x1] of [[-12, 40], [10, 56]]) P.stroke([[x0, 4], [x1, -38]], GOLD[1], 1.6, { clip: b });
}, { out: OWN, lw: 1.8 });
export const ROPE_INK = ROPE[3];
