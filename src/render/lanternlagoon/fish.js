// The paper fish of Lantern Lagoon, each as big as a house and most of them houses: the angler (Mister Brine's tackle
// shop), the whale nobody has finished, Nori's puffer, the octopus over Twin Noodles, the nautilus with the aquarium in it,
// the ray and the jellyfish you ride. (0, 0) is the middle of the foot of each, unless it says otherwise.
import { cr, piece, poly, ell, lin, rad, rgba, mixHex, ribbon, lerp, TAU } from '../bossart/kit.js';
import { INK, DYE, BAMBOO, BOARD, ROPE, WARM, hash, rect, soft, smooth, sumi, paper, hoops, wax, eye, cane, lash, brushWord } from './paint.js';

// ---------- the angler: Mister Brine's ----------
// It faces west, its mouth wide open, and the mouth is the shop.
export const ANGLER = { lure: [-112, -186], drop: 24, eye: [-34, -118], fin: [34, -46], tail: [88, -74], lamp: [-58, -92], mouth: [-66, -56] };
const AB = cr([[-104, -92], [-96, -118], [-74, -138], [-40, -148], [4, -150], [46, -147], [72, -132], [88, -104], [92, -74], [86, -42], [64, -16], [24, -4], [-28, -2], [-70, -6], [-98, -18], [-112, -34]], false, 8);
const MOUTH = cr([[-104, -92], [-72, -92], [-44, -84], [-26, -66], [-22, -50], [-32, -36], [-60, -29], [-90, -29], [-112, -34]], false, 8);
export const angler = () => piece('ll:angler', [-130, -196, 100, 6], (P) => {
  const C = DYE.indigo;
  // the rod its lamp hangs off, springing out of its forehead
  cane(P, [[-52, -140], [-66, -166], [-86, -184], [-112, -187]], 4.4);
  lash(P, -54, -143, 10, 3, 0.4);
  // the inside of the mouth: the shop, warm and crammed
  const hole = poly([...MOUTH, [-118, -60]]);
  const body = new Path2D();
  [...AB, ...[...MOUTH].reverse()].forEach(([x, y], i) => (i ? body.lineTo(x, y) : body.moveTo(x, y)));
  body.closePath();
  P.add(poly([...MOUTH.slice(0, -1), [-112, -34], [-106, -64]]), lin(0, -94, 0, -28, [[0, '#5c2c54'], [0.5, '#8c4454'], [1, '#c0704c']]), true, { lw: 2.6, lc: INK });
  P.detail(ell(...ANGLER.lamp, 46, 40), rad(...ANGLER.lamp, 46, [[0, rgba(WARM, 0.75)], [1, rgba(WARM, 0)]]), { clip: hole });
  // shelves of jars and reels
  for (const [y, x0, x1] of [[-72, -92, -38], [-54, -104, -30]]) {
    P.detail(rect(x0, y, x1 - x0, 2.6), '#3c2042', { clip: hole });
    for (let x = x0 + 4, k = 0; x < x1 - 4; x += 8.6, k++) {
      const h = 6 + 5 * hash(k * 2.3 + y);
      const c = [DYE.gold, DYE.teal, DYE.red, DYE.paper][(k + (y === -54 ? 1 : 0)) % 4];
      if (k % 3 === 2) {
        P.detail(ell(x, y - 4.4, 4, 4), '#3c2042', { clip: hole });
        P.detail(ell(x, y - 4.4, 2.7, 2.7), c[1], { clip: hole });
        P.detail(ell(x, y - 4.4, 1, 1), '#3c2042', { clip: hole });
      } else {
        P.detail(soft(x - 3.2, y - h - 0.6, 6.4, h + 0.6, 1.6), '#3c2042', { clip: hole });
        P.detail(soft(x - 2.1, y - h + 0.6, 4.2, h - 1, 1), c[1], { clip: hole });
        P.detail(rect(x - 2.1, y - h + 0.4, 1.2, h - 1), rgba('#ffffff', 0.5), { clip: hole });
      }
    }
  }
  // the body
  paper(P, body, C, [-112, -150, 92, -2], { light: [12, -66, 124], seed: 3, lw: 3, fibres: 26 });
  const cl = { clip: body };
  // the dark of its back, laid on with a brush that was still wet
  P.detail(poly(cr([[-96, -118], [-74, -139], [-40, -150], [6, -152], [48, -149], [76, -132], [94, -96], [84, -108], [60, -122], [30, -126], [-4, -121], [-30, -128], [-58, -122], [-80, -112]], true, 6)), lin(0, -150, 0, -108, [[0, rgba(C[3], 0.9)], [1, rgba(C[2], 0.45)]]), { ...cl, blur: 1.4 });
  hoops(P, body, [[[-60, -146], [-62, -118], [-56, -94]], [[-30, -150], [-14, -110], [-18, -78]], [[8, -152], [26, -80], [12, 0]], [[40, -150], [58, -80], [42, -4]], [[-62, -28], [-60, -14], [-54, -2]], [[-28, -36], [-22, -18], [-26, 0]]], C);
  wax(P, body, [[-2, 92, -112], [0, 96, -101], [0, 96, -90], [-4, 96, -46], [-4, 96, -32], [-10, 90, -21]], 6.6, { a: 0.75 });
  // the lips, the gill, the freckles
  sumi(P, [[-106, -93], [-74, -95], [-42, -87], [-23, -67], [-19, -50], [-30, -33], [-60, -26], [-92, -26], [-114, -33]], 6.4, { c: DYE.red[2] });
  sumi(P, [[-104, -94.5], [-74, -97], [-41, -89], [-20, -68]], 1.5, { c: '#ffe0c0' });
  sumi(P, [[2, -104], [12, -82], [8, -56], [-4, -40]], 4.2);
  for (const [x, y, r] of [[-70, -126, 3], [-78, -116, 2], [-58, -132, 2.2], [-66, -106, 1.8], [-78, -14, 2.6], [-66, -17, 1.7], [-50, -12, 2.4]]) P.detail(ell(x, y, r, r), rgba('#ffffff', 0.85), cl);
  // teeth: long paper pegs, soft at the ends, above and below
  const tooth = (x, y, w, h, d) => P.add(poly(cr([[x - w, y], [x - w * 0.72, y + d * h * 0.62], [x, y + d * h], [x + w * 0.72, y + d * h * 0.62], [x + w, y]], false, 5)), lin(0, y, 0, y + d * h, [[0, '#fff0d0'], [1, '#ffffff']]), true, { lw: 1.8, lc: INK });
  for (const [x, y, h] of [[-96, -92, 13], [-83, -92.5, 17], [-69, -92, 14], [-55, -88.5, 12]]) tooth(x, y, 4.6, h, 1);
  for (const [x, y, h] of [[-100, -31, 10], [-86, -29, 14], [-71, -28, 11]]) tooth(x, y, 4.6, h, -1);
  eye(P, ...ANGLER.eye, 13, DYE.gold, { look: [-3.6, 1], lw: 2.4 });
  sumi(P, [[-52, -130], [-38, -137], [-18, -131]], 4.6);
  // the name, done in one go
  const tag = P.add(poly([[20, -82], [84, -86], [85, -62], [21, -57]]), lin(0, -86, 0, -57, [[0, '#fffdf2'], [1, '#ffeccc']]), true, { lw: 1.9, lc: INK });
  brushWord(P, 'TACKLE', 52.6, -64.5, 12, INK, { seed: 4, drips: 0, fat: 0.21, wet: false, clip: tag });
  // the lower jaw's counter
  P.add(soft(-112, -31, 66, 5.4, 2.2), lin(0, -31, 0, -26, [[0, BOARD[0]], [1, BOARD[2]]]), true, { lw: 1.7, lc: BOARD[4] });
  // the stones it's tied down to
  for (const [x, w] of [[-58, 15], [44, 17], [66, 10]]) P.add(ell(x, -3.6, w, 5.4), rad(x - 4, -7, w, [[0, '#d8d0ec'], [1, '#8078ac']]), true, { lw: 2, lc: INK });
}, { out: INK });
// its lure, hanging from (0, 0)
export const lure = () => piece('ll:lure', [-15, -2, 15, 34], (P) => {
  P.stroke([[0, 0], [0, 8]], ROPE[4], 2.6);
  const b = smooth([[0, 6], [9, 11], [12.4, 20], [8, 28.6], [0, 31], [-8, 28.6], [-12.4, 20], [-9, 11]], 6);
  paper(P, b, DYE.gold, [-12, 6, 12, 31], { light: [0, 19, 17], lw: 2.2, fibres: 4 });
  hoops(P, b, [[[-11, 13], [0, 15.4], [11, 13]], [[-13, 19], [0, 22], [13, 19]], [[-10, 25.6], [0, 28.4], [10, 25.6]]], DYE.gold);
  P.add(soft(-5, 4.6, 10, 3.6, 1.4), INK, true, { lw: 1.4 });
}, { out: INK });
// its tail, its root at (0, 0), and the fin on its side
export const anglertail = () => piece('ll:anglertail', [-10, -40, 50, 40], (P) => {
  const C = DYE.indigo;
  const s = smooth([[-8, -10], [12, -18], [32, -38], [46, -32], [40, -12], [44, 4], [47, 26], [34, 36], [14, 18], [-8, 10]], 6);
  paper(P, s, C, [-8, -38, 47, 36], { light: [6, 0, 46], lw: 2.6, seed: 8 });
  for (const q of [[[0, -6], [20, -18], [38, -32]], [[2, 0], [22, -2], [40, -8]], [[0, 5], [20, 14], [38, 28]]]) sumi(P, q, 2.2, { clip: s });
  P.detail(poly(cr([[38, -36], [48, -30], [42, -12], [45, 6], [48, 28], [36, 37], [38, 16], [34, -4]], true, 5)), rgba(DYE.red[2], 0.55), { clip: s, blur: 2 });
}, { out: INK });
export const anglerfin = () => piece('ll:anglerfin', [-8, -14, 42, 30], (P) => {
  const C = DYE.teal;
  const s = smooth([[-4, -8], [14, -12], [34, -4], [39, 10], [30, 24], [14, 22], [-2, 8]], 6);
  paper(P, s, C, [-4, -12, 39, 25], { light: [2, 0, 34], lw: 2.3, seed: 5, fibres: 5 });
  for (const q of [[[0, -4], [16, -5], [33, 1]], [[0, 0], [16, 5], [34, 13]], [[0, 4], [12, 13], [25, 22]]]) sumi(P, q, 1.9, { clip: s });
}, { out: INK });

// ---------- the Unfinished Whale ----------
// Its head and shoulders are papered, dyed and scaled; after that it's hoops, and you can walk about in it. Its own
// measurements, west to east: the papered part, then the hoops standing on the deck, then the tail.
export const WHALE = { blow: [-118, -158], eye: [-162, -62], lamp: [-120, -76] };
export const whalehead = () => piece('ll:whalehead', [-232, -172, -44, 6], (P) => {
  const C = DYE.indigo;
  const back = [[-76, -157], [-110, -160], [-160, -160], [-196, -154], [-218, -134], [-226, -104], [-222, -70], [-208, -40], [-184, -18], [-150, -7], [-104, -3], [-66, -2]];
  // the end of the paper: torn by hand, not cut
  const torn = [[-66, -2], [-54, -22], [-62, -40], [-50, -62], [-60, -84], [-48, -108], [-60, -130], [-56, -150], [-76, -157]];
  const s = poly([...cr(back, false, 8), ...cr(torn, false, 5)]);
  paper(P, s, DYE.paper, [-226, -160, -48, -2], { light: [-124, -70, 124], seed: 6, lw: 3, fibres: 34, fade: 0.5 });
  const cl = { clip: s };
  // the blue, as far as the painter had got: brushed on from the nose, thinning out toward the ribs
  const blue = poly(cr([[-232, -60], [-232, -164], [-100, -168], [-84, -150], [-96, -134], [-88, -118], [-104, -100], [-100, -84], [-124, -72], [-150, -70], [-176, -76], [-202, -70]], true, 6));
  P.detail(blue, lin(-230, 0, -84, 0, [[0, C[2]], [0.55, C[1]], [1, rgba(C[1], 0.5)]]), { ...cl, blur: 0.8 });
  P.detail(poly(cr([[-232, -110], [-220, -140], [-196, -160], [-150, -166], [-104, -166], [-112, -150], [-150, -146], [-186, -138], [-206, -118]], true, 6)), rgba(C[3], 0.55), { ...cl, blur: 2.4 });
  for (let k = 0; k < 7; k++) sumi(P, [[-112 + 5 * hash(k), -158 + k * 13], [-96 + 8 * hash(k * 3), -157 + k * 13], [-84 + 14 * hash(k * 7), -156 + k * 13]], 4.6, { ...cl, c: rgba(C[2], 0.5) });
  hoops(P, s, [[[-196, -156], [-182, -82], [-190, -24]], [[-158, -162], [-140, -82], [-152, -6]], [[-118, -162], [-100, -82], [-112, 0]], [[-84, -160], [-68, -82], [-78, 0]], [[-226, -100], [-140, -92], [-50, -94]]], C, { a: 0.42 });
  wax(P, s, [[-214, -100, -146], [-222, -98, -134], [-224, -104, -122], [-228, -108, -110]], 7, { a: 0.75 });
  // pencilled scales, where the painter means to go next
  wax(P, s, [[-84, -50, -124], [-92, -50, -112], [-88, -50, -100]], 7, { c: '#8878a8', a: 0.5, w: 0.9 });
  // the throat's grooves and the long smile
  for (let k = 0; k < 5; k++) P.stroke(cr([[-212 + k * 11, -46 + k * 6.6], [-176 + k * 9, -26 + k * 3.6], [-120 + k * 4, -20 + k * 3.4], [-70, -22 + k * 4]], false, 6), rgba(C[2], 0.5), 1.6, cl);
  sumi(P, [[-226, -78], [-206, -66], [-180, -58], [-152, -52], [-134, -56], [-126, -66]], 5);
  eye(P, ...WHALE.eye, 8.6, DYE.gold, { look: [-1.6, 0.8], lw: 2 });
  sumi(P, [[-176, -72], [-162, -78], [-148, -72]], 3);
  // the blowhole
  P.add(ell(WHALE.blow[0], WHALE.blow[1] - 0.6, 9, 2.6), INK, true, { lw: 1.6 });
  // a fin, glued on already
  const f = P.add(poly(cr([[-128, -40], [-104, -38], [-84, -22], [-78, -6], [-98, -8], [-120, -20]], true, 6)), lin(-128, -40, -80, -6, [[0, C[1]], [1, C[2]]]), true, { lw: 2.4, lc: INK });
  for (const q of [[[-120, -34], [-104, -24], [-88, -10]], [[-114, -37], [-98, -27], [-82, -12]]]) sumi(P, q, 1.7, { clip: f });
}, { out: INK });
// One bare hoop standing on the deck, `h` high at the top of its curve. `half` 'back' is the far side of it, 'front' the
// side that passes in front of you.
const pale = (k) => BAMBOO.map((c, i) => (i < 4 ? mixHex(c, '#b890a8', k) : c));
export const hoop = (h, half) => piece(`ll:hoop:${h}:${half}`, [-20, -h - 8, 26, 4], (P) => {
  const s = half === 'back' ? -1 : 1;
  cane(P, [[s * 12 - 2, 0], [s * 15 - 1, -h * 0.4], [s * 11, -h * 0.78], [0, -h + 2]], half === 'back' ? 4 : 4.8, half === 'back' ? pale(0.34) : BAMBOO, { joint: 26 });
  if (half === 'back') return;
  lash(P, 0, -h + 2, 9, 3, 0.2);
  lash(P, 14, -h * 0.42, 9, 2, 0);
}, { out: INK });
// the long canes that hold the hoops together: `tops` [[x, y], …] up from the deck; behind you
export const spine = (tops) => piece(`ll:spine:${tops.flat().join(',')}`, [tops[0][0] - 30, Math.min(...tops.map((t) => t[1])) - 8, tops.at(-1)[0] + 10, 4], (P) => {
  const C = pale(0.24);
  for (const u of [0.28, 0.56]) cane(P, tops.map(([x, y], i) => [x - 13 + (i === 0 ? -10 : 0), y * (1 - u)]), 3.4, C, { joint: 30 });
  cane(P, [[tops[0][0] - 22, tops[0][1] + 2], ...tops.map(([x, y]) => [x, y + 6])], 4.6, C, { joint: 28 });
  for (const [x, y] of tops) for (const u of [0.28, 0.56]) lash(P, x - 13, y * (1 - u), 8, 2, 0.8);
}, { out: INK });
// the flukes, their root at (0, 0): white paper still, one half dyed
export const fluke = () => piece('ll:fluke', [-30, -44, 66, 30], (P) => {
  const C = DYE.indigo;
  const stalk = poly(cr([[-26, 26], [-10, 4], [4, -8], [16, -6], [8, 10], [-8, 26]], true, 6));
  paper(P, stalk, DYE.paper, [-26, -8, 16, 26], { lw: 2.6, seed: 4, fibres: 6 });
  const s = smooth([[6, -8], [-6, -24], [-22, -34], [-26, -40], [-4, -40], [14, -30], [24, -18], [38, -30], [58, -38], [62, -32], [52, -18], [34, -4], [18, 0]], 6);
  paper(P, s, DYE.paper, [-26, -40, 62, 0], { light: [18, -14, 50], lw: 2.8, seed: 9 });
  P.detail(poly(cr([[18, -16], [38, -32], [64, -40], [64, -24], [46, -10], [26, 2], [14, 0]], true, 5)), lin(16, 0, 60, -30, [[0, rgba(C[1], 0.5)], [1, C[2]]]), { clip: s, blur: 0.8 });
  for (const q of [[[14, -8], [0, -24], [-18, -36]], [[16, -8], [34, -20], [54, -33]], [[17, -5], [32, -12], [48, -20]]]) sumi(P, q, 2, { clip: s });
}, { out: INK });
// what the whale's builders left lying about inside it
export const workbench = () => piece('ll:workbench', [-44, -56, 44, 3], (P) => {
  for (const x of [-34, 32]) P.add(rect(x - 2.6, -24, 5.2, 25), BOARD[2], true, { lw: 1.8, lc: BOARD[4] });
  P.add(soft(-41, -28, 82, 6, 2), lin(0, -28, 0, -22, [[0, BOARD[0]], [1, BOARD[2]]]), true, { lw: 2, lc: BOARD[4] });
  // pots of dye, each with its brush
  for (const [x, c, a] of [[-30, 'red', -0.3], [-17, 'indigo', 0.25], [-5, 'gold', -0.1]]) {
    const C = DYE[c];
    P.stroke([[x, -38], [x + Math.sin(a) * 22, -38 - Math.cos(a) * 14]], BAMBOO[4], 3.4);
    P.stroke([[x, -38], [x + Math.sin(a) * 22, -38 - Math.cos(a) * 14]], BAMBOO[1], 1.8);
    const p = P.add(soft(x - 5.4, -39, 10.8, 11.6, 2.6), lin(x - 5, 0, x + 5, 0, [[0, '#fffaf0'], [1, '#d8c0d0']]), true, { lw: 1.7, lc: INK });
    P.detail(rect(x - 6, -39, 12, 3.4), C[2], { clip: p });
    P.detail(poly(cr([[x - 2, -37], [x + 2.4, -37], [x + 2, -31], [x, -29.4], [x - 1, -33]], true, 4)), C[2], { clip: p });
  }
  // rolls of paper, one coming undone
  for (const [x, y, l] of [[14, -31, 26], [17, -36, 24]]) {
    P.add(soft(x - 3, y - 3, l, 6, 3), lin(0, y - 3, 0, y + 3, [[0, '#ffffff'], [1, '#f0d4c4']]), true, { lw: 1.6, lc: INK });
    P.add(ell(x - 2, y, 2.4, 3), '#ffeedc', true, { lw: 1.4, lc: INK });
    P.stroke([[x - 2.6, y], [x - 1.4, y + 0.6]], INK, 1);
  }
  const u = P.add(poly(cr([[36, -30], [42, -22], [41, -12], [35, -10], [32, -20]], true, 5)), lin(0, -30, 0, -10, [[0, '#fff4e4'], [1, '#ffffff']]), true, { lw: 1.6, lc: INK });
  wax(P, u, [[30, 44, -23], [30, 44, -17]], 3, { c: DYE.indigo[2], a: 0.6, w: 0.9 });
}, { out: INK });

// ---------- Nori's puffer ----------
// It hangs under a plate of bamboo by its lashings, and swells all hour long. (0, 0) the middle of the plate's top.
export const PUFFER = { drop: 34, r: 25, board: [0, 74], boardW: 78, boardH: 43 };
export const pufferstand = (h) => piece(`ll:pufferstand:${h}`, [-52, -14, 52, h + 4], (P) => {
  for (const s of [-1, 1]) cane(P, [[s * 44, h + 1], [s * 42, h * 0.5], [s * 36, 4]], 5.4, BAMBOO, { joint: 26 });
  // the board: who's winning
  const [, by] = PUFFER.board;
  const [w, bh] = [PUFFER.boardW, PUFFER.boardH];
  P.add(soft(-w / 2 - 4, by - 10, w + 8, bh + 13, 3.5), lin(0, by - 10, 0, by + bh, [[0, BOARD[1]], [1, BOARD[2]]]), true, { lw: 2.2, lc: BOARD[4] });
  P.add(rect(-w / 2, by + 2, w, bh - 4), lin(0, by, 0, by + bh, [[0, '#fffdf2'], [1, '#ffeed4']]), true, { lw: 1.5, lc: BOARD[4] });
  const head = P.add(poly([[-34, by - 14], [35, by - 15], [33, by + 1], [-33, by + 2]]), lin(0, by - 14, 0, by + 1, [[0, DYE.red[1]], [1, DYE.red[2]]]), true, { lw: 2, lc: INK });
  brushWord(P, 'DERBY', 0, by - 2, 10, '#fffbe8', { seed: 9, drips: 0, fat: 0.22, wet: false, clip: head });
  for (const s of [-1, 1]) lash(P, s * 43, by + 8, 9, 3, 0);
}, { out: INK });
// its body, drawn bigger or smaller round its middle (0, 0)
export const puffer = () => piece('ll:puffer', [-44, -36, 42, 36], (P) => {
  const C = DYE.gold;
  // the prickles, each a twist of paper
  for (let k = 0; k < 15; k++) {
    const a = (k / 15) * TAU + 0.2;
    const [c, s] = [Math.cos(a), Math.sin(a)];
    P.add(poly(cr([[c * 23 - s * 3.6, s * 23 + c * 3.6], [c * 31, s * 31], [c * 32.4 + s, s * 32.4 - c], [c * 23 + s * 3.6, s * 23 - c * 3.6]], true, 4)), C[0], true, { lw: 1.7, lc: INK });
  }
  // the tail and the pout
  const t = P.add(smooth([[22, -4], [32, -13], [38, -10], [35, 0], [39, 9], [32, 13], [22, 5]], 5), lin(22, 0, 39, 0, [[0, DYE.red[0]], [1, DYE.red[2]]]), true, { lw: 2.1, lc: INK });
  for (const q of [-5, 0, 5]) sumi(P, [[24, q * 0.4], [30, q * 0.9], [36, q * 1.5]], 1.4, { clip: t });
  const b = ell(0, 0, 25, 25);
  paper(P, b, C, [-25, -25, 25, 25], { light: [-2, 4, 30], lw: 2.7, seed: 7, fibres: 10 });
  P.detail(ell(2, -20, 25, 17), rgba(DYE.red[2], 0.5), { clip: b, blur: 3 });
  hoops(P, b, [[[-12, -24], [-18, 0], [-12, 24]], [[0, -26], [-1, 0], [0, 26]], [[12, -24], [18, 0], [12, 24]]], C, { a: 0.45, w: 1.2 });
  for (const [x, y, r] of [[4, -15, 2.4], [13, -9, 2], [-4, -19, 1.7], [12, -17, 1.6], [19, -3, 1.6], [4, -6, 1.5]]) P.detail(ell(x, y, r, r), '#fffdf0', { clip: b });
  P.add(ell(-24, 5, 4.6, 5), DYE.red[2], true, { lw: 1.9, lc: INK });
  P.detail(ell(-25.4, 5, 1.7, 2.4), INK);
  eye(P, -14, -6, 6.6, DYE.teal, { look: [-1.4, 0.4], lw: 1.9 });
  P.add(smooth([[4, 2], [13, 0], [16, 7], [10, 12], [3, 8]], 5), C[1], true, { lw: 1.8, lc: INK });
}, { out: INK });

// ---------- the octopus over Twin Noodles ----------
// Its crown is what you stand on; under its chin, the counter and the two big pots. Its arms are drawn live (index.js).
export const OCTOPUS = { eyes: [[-19, -104], [19, -104]], pots: [[-27, -45], [27, -45]], roots: [[-44, -82], [-34, -77], [34, -77], [44, -82]], lamp: [0, -108], sign: [0, -69] };
export const octohead = () => piece('ll:octohead', [-64, -156, 64, -64], (P) => {
  const C = DYE.red;
  const s = smooth([[-46, -149], [0, -152], [46, -149], [57, -132], [58, -110], [50, -92], [54, -80], [40, -72], [20, -74], [0, -70], [-20, -74], [-40, -72], [-54, -80], [-50, -92], [-58, -110], [-57, -132]], 6);
  paper(P, s, C, [-58, -152, 58, -70], { light: [0, -104, 66], lw: 3, seed: 11, fibres: 18 });
  const cl = { clip: s };
  hoops(P, s, [[[-30, -152], [-42, -112], [-32, -70]], [[0, -154], [0, -112], [0, -68]], [[30, -152], [42, -112], [32, -70]]], C, { a: 0.4 });
  P.detail(ell(0, -154, 64, 16), rgba(C[3], 0.42), { ...cl, blur: 4 });
  for (const [x, y, r] of [[-40, -134, 5], [-27, -141, 3], [-12, -134, 4], [8, -142, 3], [24, -134, 5], [40, -138, 3.4], [-48, -120, 2.6], [48, -121, 3], [0, -125, 2.2]]) {
    P.detail(ell(x, y, r, r * 0.9), '#fffbe8', cl);
    P.detail(ell(x, y, r * 0.5, r * 0.45), rgba(C[2], 0.8), cl);
  }
  for (const [x, y] of OCTOPUS.eyes) {
    eye(P, x, y, 9.4, DYE.gold, { look: [0, 2.4], lw: 2.1 });
    sumi(P, [[x - 11, y - 10], [x, y - 14], [x + 11, y - 10]], 3.4);
  }
  for (const x of [-34, 34]) P.detail(ell(x, -90, 7, 4), rgba('#fff0b0', 0.55), { ...cl, blur: 1.6 });
  // it's blowing on somebody's soup
  P.add(ell(0, -87, 5.4, 4.8), C[3], true, { lw: 2, lc: INK });
  P.detail(ell(0, -86.4, 2.6, 2.6), INK);
}, { out: INK });
export const noodlestall = () => piece('ll:noodlestall', [-92, -86, 92, 5], (P) => {
  // the back wall, warm, bowls on its shelf
  const w = P.add(rect(-78, -74, 156, 46), lin(0, -74, 0, -28, [[0, '#7c3450'], [1, '#c8684c']]), true, { lw: 2.2, lc: INK });
  P.detail(rect(-78, -50, 156, 3), '#4c2048', { clip: w });
  for (let k = 0; k < 9; k++) {
    const x = -70 + k * 17.4;
    const C = [DYE.paper, DYE.teal, DYE.gold][k % 3];
    for (const d of [0, 3.4]) P.add(poly([[x - 6, -57 - d], [x + 6, -57 - d], [x + 3.4, -50.4 - d], [x - 3.4, -50.4 - d]]), C[1], true, { lw: 1.4, lc: INK });
  }
  // posts
  for (const x of [-80, 80]) cane(P, [[x, 1], [x, -40], [x * 0.94, -80]], 6, BAMBOO, { joint: 22 });
  // the counter: a hull's old planks, with a wave dyed along the cloth
  const c = P.add(soft(-88, -30, 176, 31, 3), lin(0, -30, 0, 1, [[0, BOARD[1]], [1, BOARD[3]]]), true, { lw: 2.4, lc: BOARD[4] });
  for (let x = -72; x < 88; x += 19) P.stroke([[x, -26], [x + 1, 1]], rgba(BOARD[4], 0.6), 1.2, { clip: c });
  const hem = [[-84, -27]];
  for (let k = 0; k < 8; k++) for (let j = 0; j <= 10; j++) hem.push([-84 + 21 * (k + 0.5 - 0.5 * Math.cos((j / 10) * Math.PI)), -12 + 6.4 * Math.sin((j / 10) * Math.PI)]);
  hem.push([84, -27]);
  const cloth = P.add(poly(hem), lin(0, -27, 0, -6, [[0, DYE.indigo[2]], [1, DYE.indigo[3]]]), true, { lw: 1.8, lc: INK });
  for (let k = 0; k < 8; k++) {
    const x = -84 + 21 * (k + 0.5);
    for (const r of [7.6, 4.8, 2]) P.stroke(Array.from({ length: 9 }, (_, i) => [x + Math.cos(Math.PI + (i / 8) * Math.PI) * r, -12 + Math.sin(Math.PI + (i / 8) * Math.PI) * r]), rgba('#fffbe8', 0.9), 1.1, { clip: cloth });
  }
  P.add(soft(-91, -34, 182, 6.4, 2.6), lin(0, -34, 0, -28, [[0, BOARD[0]], [1, BOARD[2]]]), true, { lw: 2, lc: BOARD[4] });
  // the twins' two pots, exactly the same, except to the twins
  OCTOPUS.pots.forEach(([x, y], i) => {
    const b = P.add(poly(cr([[x - 17, y - 2], [x - 18, y + 5], [x - 13, y + 12], [x + 13, y + 12], [x + 18, y + 5], [x + 17, y - 2]], false, 5)), lin(x - 18, 0, x + 18, 0, [[0, '#6c5c8c'], [0.35, '#a898c4'], [1, '#463868']]), true, { lw: 2, lc: INK });
    P.detail(rect(x - 20, y + 1, 40, 3), [DYE.rose, DYE.teal][i][1], { clip: b });
    P.add(ell(x, y - 2, 17, 3.8), lin(0, y - 6, 0, y + 2, [[0, '#ffe8b0'], [1, '#f0a860']]), true, { lw: 1.8, lc: INK });
    for (let k = 0; k < 4; k++) P.stroke(cr([[x - 11 + k * 5, y - 2.4], [x - 7 + k * 5, y - 3.6 + (k % 2) * 1.4], [x - 2 + k * 4, y - 1.8]], false, 4), '#fffbe0', 1.3);
  });
}, { out: INK });
export const noodlesign = () => piece('ll:noodlesign', [-74, -15, 74, 15], (P) => {
  const s = P.add(poly(cr([[-60, -7.4], [0, -9.6], [60, -7.4], [61, 6], [0, 8.6], [-61, 6]], true, 5)), lin(0, -9, 0, 9, [[0, '#fffdf0'], [1, '#ffe8c0']]), true, { lw: 2.1, lc: INK });
  brushWord(P, 'TWIN', -35, 4.4, 8.8, INK, { seed: 5, drips: 0, fat: 0.21, wet: false, clip: s });
  brushWord(P, 'NOODLES', 16, 4.4, 8.8, INK, { seed: 6, drips: 0, fat: 0.21, wet: false, clip: s });
}, { out: INK });

// ---------- the nautilus and its aquarium ----------
export const NAUTILUS = { tank: [-22, -46, 33], lamp: [18, -84] };
export const nautilus = () => piece('ll:nautilus', [-84, -146, 84, 5], (P) => {
  // the cradle it sits in
  P.add(poly([[-66, -14], [70, -14], [58, 1], [-54, 1]]), lin(0, -14, 0, 1, [[0, BOARD[1]], [1, BOARD[3]]]), true, { lw: 2.2, lc: BOARD[4] });
  const s = smooth([[-58, -24], [-63, -52], [-52, -78], [-46, -104], [-36, -126], [-10, -139], [26, -141], [54, -128], [72, -100], [75, -68], [64, -36], [40, -14], [4, -6], [-34, -8]], 8);
  paper(P, s, DYE.rose, [-63, -141, 75, -6], { light: [14, -78, 92], lw: 3, seed: 13, fibres: 20 });
  const cl = { clip: s };
  // the stripes: flames licking down from its back toward the middle of the spiral
  const mid = [8, -76];
  for (let k = 0; k < 9; k++) {
    const a = -2.5 + k * 0.5;
    const o = [mid[0] + Math.cos(a) * 80, mid[1] + Math.sin(a) * 78];
    const i = [mid[0] + Math.cos(a + 0.5) * 22, mid[1] + Math.sin(a + 0.5) * 22];
    const m = [mid[0] + Math.cos(a + 0.16) * 52, mid[1] + Math.sin(a + 0.16) * 52];
    P.detail(poly(ribbon([o, m, i], (u) => lerp(19, 2, u ** 0.8), { n: 8 })), lin(...o, ...i, [[0, DYE.red[2]], [1, rgba(DYE.red[1], 0.7)]]), { ...cl, blur: 0.4 });
  }
  // the spiral itself
  const sp = [];
  for (let k = 0; k <= 40; k++) {
    const u = k / 40;
    const a = 2.5 - u * 7.6;
    const r = lerp(64, 5, u ** 0.72);
    sp.push([mid[0] + 1 + Math.cos(a) * r, mid[1] + Math.sin(a) * r * 0.98]);
  }
  sumi(P, sp.filter((_, i) => i % 2 === 0), 3.6, { ...cl, c: DYE.red[4] });
  for (let k = 0; k < 9; k++) P.detail(ell(mid[0] + Math.cos(k * 0.62 + 3.4) * 13, mid[1] + Math.sin(k * 0.62 + 3.4) * 13, 1.4, 1.4), '#fffdf0', cl);
  // the glass in its mouth: brass rim, the dark of the water (the fish are live)
  const [tx, ty, r] = NAUTILUS.tank;
  P.add(ell(tx, ty, r + 5.4, r + 5.4), rad(tx - 12, ty - 14, r * 2, [[0, '#fff4b8'], [0.5, '#ecb450'], [1, '#98582c']]), true, { lw: 2.5, lc: INK });
  P.add(ell(tx, ty, r, r), lin(0, ty - r, 0, ty + r, [[0, '#8cf0e0'], [0.5, '#38a8c0'], [1, '#1c4c88']]), true, { lw: 2, lc: INK });
  for (let k = 0; k < 8; k++) P.detail(ell(tx + Math.cos((k / 8) * TAU) * (r + 2.8), ty + Math.sin((k / 8) * TAU) * (r + 2.8), 1.5, 1.5), '#70401c');
  // the sill, with its name
  const t = P.add(poly([[-64, -13], [20, -15], [21, 0], [-63, 0.6]]), lin(0, -15, 0, 0, [[0, '#fffdf2'], [1, '#ffe8c8']]), true, { lw: 2, lc: INK });
  brushWord(P, 'AQUARIUM', -21.5, -2.8, 8.4, INK, { seed: 12, drips: 0, fat: 0.21, wet: false, clip: t });
}, { out: INK });

// ---------- the two you ride ----------
// The ray: (0, 0) the middle of its flat back.
export const raybody = (w) => piece(`ll:raybody:${w}`, [-w / 2 - 12, -6, w / 2 + 62, 26], (P) => {
  const C = DYE.teal;
  const h = w / 2;
  cane(P, [[h + 4, 8], [h + 22, 13], [h + 40, 11], [h + 54, 4]], 3);
  P.add(poly(cr([[h + 48, 8], [h + 56, -2], [h + 57, 8], [h + 52, 12]], true, 4)), DYE.red[1], true, { lw: 1.7, lc: INK });
  const s = smooth([[-h - 6, 5], [-h + 4, 0], [0, -1], [h - 4, 0], [h + 8, 6], [h - 6, 13], [10, 20], [-18, 20], [-h + 2, 14]], 6);
  paper(P, s, C, [-h - 8, -1, h + 8, 20], { light: [0, 9, h + 8], lw: 2.6, seed: 15, fibres: 10 });
  hoops(P, s, [[[-22, 0], [-18, 10], [-22, 20]], [[0, 0], [4, 10], [0, 20]], [[22, 0], [26, 10], [20, 20]]], C, { a: 0.45, w: 1.2 });
  for (const [x, y, r] of [[-12, 5, 2.4], [-1, 8, 3], [12, 5, 2.4], [24, 8, 2], [-23, 9, 2], [8, 14, 1.8], [-9, 14, 1.8]]) P.detail(ell(x, y, r, r * 0.8), '#fffdf0', { clip: s });
  for (const q of [0, 1]) sumi(P, [[-h + 8 + q * 5, 14], [-h + 12 + q * 5, 10], [-h + 11 + q * 5, 6]], 1.7, { clip: s });
  eye(P, -h + 3, 5.4, 4, DYE.gold, { look: [-1, 0], lw: 1.6 });
}, { out: INK });
// one wing, its root along (0, 0), hanging toward you
export const raywing = () => piece('ll:raywing', [-34, -6, 34, 32], (P) => {
  const C = DYE.teal;
  const s = smooth([[-30, 0], [0, -2], [30, 0], [22, 10], [14, 22], [2, 29], [-6, 20], [-18, 10]], 6);
  paper(P, s, C, [-30, -2, 30, 29], { light: [0, 2, 34], lw: 2.4, seed: 17, fibres: 8 });
  for (const q of [[[-16, 2], [-6, 12], [1, 24]], [[0, 1], [3, 12], [3, 25]], [[16, 2], [11, 12], [5, 24]]]) sumi(P, q, 1.7, { clip: s });
  P.detail(ell(1, 27, 9, 8), rgba(DYE.indigo[3], 0.55), { clip: s, blur: 2 });
}, { out: INK });
export const trolley = () => piece('ll:trolley', [-12, -9, 12, 9], (P) => {
  P.add(soft(-8, -3, 16, 8, 2.6), lin(0, -3, 0, 5, [[0, BAMBOO[0]], [1, BAMBOO[2]]]), true, { lw: 1.8, lc: BAMBOO[4] });
  for (const s of [-1, 1]) P.add(ell(s * 5, -2.4, 3.4, 3.4), '#ecb450', true, { lw: 1.6, lc: INK });
}, { out: INK });
// The jellyfish's bell: (0, 0) the middle of its rim; hot air in it
export const JELLY = { rim: -74, r: 37 };
export const jellybell = () => piece('ll:jellybell', [-46, -58, 46, 16], (P) => {
  const C = DYE.violet;
  const s = new Path2D();
  const dome = cr([[-38, 2], [-40, -16], [-31, -38], [-13, -50], [13, -50], [31, -38], [40, -16], [38, 2]], false, 8);
  dome.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
  // the frill: rounded scallops
  for (let k = 0; k < 6; k++) s.quadraticCurveTo(38 - 12.67 * (k + 0.5), 16, 38 - 12.67 * (k + 1), 2);
  s.closePath();
  paper(P, s, C, [-40, -50, 40, 9], { light: [0, -8, 52], lw: 2.9, seed: 19, fibres: 12 });
  hoops(P, s, [[[-30, 3], [-31, -20], [-12, -50]], [[-11, 4], [-13, -22], [-3, -52]], [[11, 4], [13, -22], [3, -52]], [[30, 3], [31, -20], [12, -50]]], C, { a: 0.5, w: 1.3 });
  P.detail(poly(cr([[-42, 0], [0, 4], [42, 0], [42, 18], [-42, 18]], true, 5)), rgba(DYE.rose[2], 0.6), { clip: s, blur: 2.4 });
  for (const [x, y, r] of [[-18, -33, 4], [0, -39, 4.6], [18, -33, 4], [-9, -24, 2.4], [9, -24, 2.4], [-27, -18, 3], [27, -18, 3]]) {
    P.detail(ell(x, y, r, r * 0.86), '#fffdf2', { clip: s });
    P.detail(ell(x, y, r * 0.5, r * 0.42), C[2], { clip: s });
  }
}, { out: INK });
export const jellybasket = (w) => piece(`ll:jellybasket:${w}`, [-w / 2 - 8, -5, w / 2 + 8, 22], (P) => {
  const h = w / 2;
  const b = P.add(poly(cr([[-h + 2, 2], [-h + 6, 11], [-h + 13, 17], [h - 13, 17], [h - 6, 11], [h - 2, 2]], false, 5)), lin(0, 2, 0, 18, [[0, BAMBOO[1]], [1, BAMBOO[3]]]), true, { lw: 2.1, lc: BAMBOO[4] });
  for (let x = -h; x < h; x += 6) for (const d of [-1, 1]) P.stroke([[x, 0], [x + d * 12, 19]], rgba(BAMBOO[3], 0.6), 1.2, { clip: b });
  const t = P.add(soft(-h - 4, -1, w + 8, 5.4, 2.6), lin(0, -1, 0, 4.4, [[0, BAMBOO[0]], [1, BAMBOO[2]]]), true, { lw: 1.9, lc: BAMBOO[4] });
  for (let x = -h + 6; x < h; x += 13) P.stroke([[x, -1], [x, 5]], BAMBOO[3], 1.1, { clip: t });
  for (const s of [-1, 1]) lash(P, s * (h - 1), 1.6, 8, 3, Math.PI / 2, DYE.rose.map((c, i) => (i === 1 ? DYE.rose[2] : c)));
}, { out: INK });

// ---------- the capsule machine: a gold carp holding a bubble ----------
export const GACHA = { y: -58, r: 24, crank: [26, -22] };
export const carpback = () => piece('ll:carpback', [-44, -112, 54, 5], (P) => {
  const C = DYE.gold;
  // the fins down its back, then round behind the bubble it goes, head over the top, tail under
  for (const [x, y, a] of [[44, -50, 0.1], [40, -80, -0.6], [14, -100, -1.4]]) P.add(ell(x, y, 10, 6, a + Math.PI / 2), DYE.red[1], true, { lw: 1.9, lc: INK });
  const line = cr([[26, -10], [38, -38], [34, -72], [10, -93], [-16, -88]], false, 10);
  const b = P.add(poly(ribbon(line, (u) => lerp(17, 24, Math.sin(u * Math.PI)), { n: 1 })), lin(0, -100, 0, -10, [[0, C[1]], [1, C[2]]]), true, { lw: 2.8, lc: INK });
  wax(P, b, Array.from({ length: 15 }, (_, k) => [-30, 50, -100 + k * 6.4]), 4.2, { a: 0.85, w: 1.2 });
  P.detail(poly(ribbon(line.map(([x, y]) => [x + 6, y - 5]), () => 6, { n: 1 })), rgba(DYE.red[2], 0.55), { clip: b, blur: 2 });
  P.add(ell(0, GACHA.y, GACHA.r + 1.5, GACHA.r + 1.5), '#e8fbff', true, { lw: 2.6, lc: INK });
}, { out: INK });
export const carpfront = () => piece('ll:carpfront', [-50, -106, 44, 5], (P) => {
  const [c, r] = [GACHA.y, GACHA.r];
  const ring = new Path2D();
  ring.arc(0, c, r + 2, 0, TAU);
  ring.arc(0, c, r - 1.8, TAU, 0, true);
  P.detail(ring, '#c8f4f4');
  P.stroke(Array.from({ length: 12 }, (_, k) => [Math.cos(3.5 + k * 0.09) * (r - 5), c + Math.sin(3.5 + k * 0.09) * (r - 5)]), rgba('#ffffff', 0.95), 3.4);
  // waves at its foot, with the slot and the drawer
  const w = P.add(poly(cr([[-40, 1], [-42, -12], [-34, -25], [-24, -24], [-21, -17], [-9, -29], [2, -28], [7, -20], [17, -30], [29, -27], [34, -14], [38, 1]], false, 6)), lin(0, -30, 0, 0, [[0, DYE.teal[1]], [0.5, DYE.indigo[2]], [1, DYE.indigo[3]]]), true, { lw: 2.6, lc: INK });
  for (const [x, y] of [[-32, -18], [-6, -21], [21, -22]]) for (const q of [7, 4]) P.stroke(Array.from({ length: 9 }, (_, k) => [x + Math.cos(2.6 + k * 0.5) * q, y + Math.sin(2.6 + k * 0.5) * q]), '#f4fffa', 1.7, { clip: w });
  P.add(soft(-10, -14, 20, 13, 3), '#2c2050', true, { lw: 1.8, lc: INK });
  P.add(soft(-8, -4, 16, 4, 1.6), '#ecb450', true, { lw: 1.5, lc: INK });
  // the head, peering round at what you'll get
  const C = DYE.gold;
  const h = P.add(smooth([[-8, -100], [-26, -100], [-40, -88], [-44, -74], [-36, -67], [-24, -70], [-14, -76], [-4, -82]], 6), rad(-22, -84, 26, [[0, C[0]], [0.6, C[1]], [1, C[2]]]), true, { lw: 2.6, lc: INK });
  P.detail(ell(-14, -100, 18, 9), rgba(DYE.red[2], 0.6), { clip: h, blur: 2 });
  eye(P, -26, -87, 4.8, DYE.teal, { look: [0.8, 1.4], lw: 1.8 });
  sumi(P, [[-43, -74], [-36, -74], [-30, -77]], 2.2);
  for (const q of [[[-40, -70], [-46, -62], [-42, -54]], [[-34, -68], [-36, -58], [-31, -52]]]) {
    P.stroke(cr(q, false, 5), INK, 3);
    P.stroke(cr(q, false, 5), C[1], 1.5);
  }
}, { out: INK });
export const carpcrank = () => piece('ll:carpcrank', [-11, -11, 11, 11], (P) => {
  P.stroke([[0, 0], [7, 0]], INK, 5);
  P.stroke([[0, 0], [7, 0]], '#ecb450', 2.6);
  P.add(ell(0, 0, 3.8, 3.8), '#fff0a8', true, { lw: 1.7, lc: INK });
  P.add(ell(7.4, 0, 3, 3), DYE.red[2], true, { lw: 1.6, lc: INK });
}, { out: INK });
