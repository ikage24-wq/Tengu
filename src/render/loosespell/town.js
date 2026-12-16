// Moonleaf Grove's houses and the things along its lane, each the person's who lives in it: Yuzu's, which is mostly doors;
// Nim's, which is a candle; the Mage Tower under its hat; Celeste's, tucked in; the house that went up. (0, 0) is a thing's
// foot on the ground, unless it says so. What moves on them is drawn live in index.js.
import { piece, poly, ell, cr, ribbon, lin, rad, rgba, mixHex, lerp, hash, rect, soft, smooth, TAU, INK, OWN, ownLine, SILVER, LIT, DARK, MOSS, STONE, SOIL, GOLD, PLUM, FOX, ROSE, CREAM, OAK, TEAL, O, wood, moonleaf, leaves, word, wordWidth, plaque, pane, door, boards, shingles, mossfoot } from './paint.js';

const ink = (lw = 2) => ({ lw, lc: OWN });
// a name on a leaf: how wide the leaf has to be
const leafFor = (P, text, x, y, size, o = {}) => { plaque(P, x, y, wordWidth(text, size) + size * 2.2, size * 2.3, o); word(P, text, x, y + size * 0.5, size, o.word ?? {}); };

// ---------- how many spells are running ----------
export const COUNT_AT = [0, -66]; // where its number is
export const countboard = () => piece('lo:countboard', [-74, -126, 74, 4], (P) => {
  for (const x of [-38, 38]) wood(P, [[x, 4], [x * 1.02, -60], [x, -112]], 9, 7, { seed: x });
  const b = P.add(soft(-60, -110, 120, 62, 9), lin(0, -110, 0, -48, [[0, DARK[3]], [1, DARK[5]]]), true, ink(2.4));
  P.stroke([[-56, -106], [56, -106]], rgba(DARK[1], 0.7), 2, { clip: b });
  for (const [a, c] of [[[-60, -110], [60, -110]], [[60, -110], [60, -48]], [[60, -48], [-60, -48]], [[-60, -48], [-60, -110]]]) { P.stroke([a, c], ownLine(SILVER[2]), 6.3); P.stroke([a, c], SILVER[2], 4.6); P.stroke([[a[0], a[1] - 1], [c[0], c[1] - 1]], SILVER[0], 1.3); }
  word(P, 'SPELLS STILL', 0, -93, 8.6);
  word(P, 'RUNNING', 0, -79.6, 8.6);
  for (const [x, y, a] of [[-62, -108, 2.6], [60, -110, 0.4], [62, -50, 0.9]]) moonleaf(P, x, y, 8, a, LIT, { lw: 1.9 });
  mossfoot(P, -38, 0, 18, 3); mossfoot(P, 38, 0, 18, 8);
}, O);
export const countnum = (n) => piece(`lo:countnum:${n}`, [-30, -12, 30, 16], (P) => { word(P, String(n), 0, 10, 19, { w: 0.2 }); }, O);

// ---------- Yuzu's: mostly doors ----------
// A plank house the colour of a fox, its roof with two ears, its chimney a tail. The middle door is the real one.
export const YUZU_DOORS = [[-47, -5, 22, 36], [47, -5, 22, 34], [24, -84, 15, 22]]; // the wrong ones: foot x, foot y, w, h
export const YUZU_TAIL = [-34, -112];
const roofline = [[-78, -56], [-60, -74], [-47, -92], [-44, -126], [-24, -108], [0, -112], [24, -108], [44, -126], [47, -92], [60, -74], [78, -56]];
export const yuzuhouse = () => piece('lo:yuzuhouse', [-88, -134, 88, 5], (P) => {
  const b = P.add(poly([[-62, 4], [-64, -62], [64, -62], [62, 4]]), lin(-64, 0, 64, 0, [[0, CREAM[1]], [0.5, CREAM[2]], [1, CREAM[3]]]), true, ink(2.4));
  for (let x = -52; x < 62; x += 13) P.stroke([[x, 4], [x + 1, -62]], rgba(CREAM[4], 0.35), 1.2, { clip: b });
  P.stroke([[-70, -56], [70, -56]], rgba(CREAM[5], 0.5), 12, { clip: b, blur: 2 });
  const r = P.add(poly([...cr(roofline, false, 5), ...cr([[78, -56], [50, -51], [0, -55], [-50, -51], [-78, -56]], false, 5)]), lin(-70, 0, 70, 0, [[0, FOX[1]], [0.4, FOX[2]], [1, FOX[3]]]), true, ink(2.6));
  shingles(P, (u, v) => [lerp(-84, 84, u) * lerp(0.6, 1, v), lerp(-104, -56, v)], 5, 15, FOX, r, { r: 7.6, seed: 3 });
  for (const d of [-1, 1]) { P.detail(poly(cr([[d * 43, -118], [d * 46, -95], [d * 31, -103]], true, 4)), PLUM[4], { clip: r }); P.detail(poly(cr([[d * 42, -112], [d * 44, -96], [d * 34, -102]], true, 4)), ROSE[2], { clip: r }); }
  P.stroke(cr([[78, -57], [50, -52], [0, -56], [-50, -52], [-78, -57]], false, 5), FOX[0], 4, { clip: r });
  P.stroke(cr([[-74, -60], [-57, -77], [-45, -94], [-43, -120]], false, 5), rgba('#ffffff', 0.5), 2, { clip: r });
  // the real one
  door(P, 0, 0, 28, 48, { C: FOX, dir: 1 });
  P.detail(ell(0, -36, 5, 5), GOLD[1]); P.stroke(cr([[-5, -36], [0, -39], [5, -36]], false, 4), rgba(FOX[4], 0.7), 1.2);
  P.add(rect(-19, 0, 38, 4), STONE[1], true, ink(1.8));
  // where the wrong ones are hung: bricks behind two of them, and sky behind the one in the roof
  for (const [i, [x, y, w, h]] of YUZU_DOORS.entries()) {
    P.add(soft(x - w / 2 - 3, y - h - 3, w + 6, h + 5, 3), SILVER[1], true, ink(1.9));
    const hole = P.detail(rect(x - w / 2, y - h, w, h), i === 2 ? DARK[3] : ROSE[4]);
    if (i < 2) for (let k = 0; k < 7; k++) for (let q = 0; q < 4; q++) P.detail(soft(x - w / 2 - 4 + q * 9 + (k % 2) * 4.5, y - h + k * 5.6, 7.6, 4.2, 1), mixHex(ROSE[3], FOX[3], hash(k * 3 + q + i)), { clip: hole });
    else for (const [a, c] of [[-3, -6], [3, -14], [-2, -18]]) P.detail(ell(x + a, y + c, 1, 1), GOLD[0], { clip: hole });
  }
  // her lanterns' hooks, teacups nobody lent her along the sill
  for (const x of [-47, 47]) P.detail(rect(x - 14, -5, 28, 3.4), SILVER[2]);
  mossfoot(P, -60, 0, 20, 2); mossfoot(P, 62, 0, 16, 6);
}, O);
export const yuzudoor = (i) => piece(`lo:yuzudoor:${i}`, [-3, -50, 28, 4], (P) => { const [, , w, h] = YUZU_DOORS[i]; const C = [TEAL, PLUM, GOLD][i]; const d = P.add(soft(0, -h, w, h, 1.6), lin(0, 0, w, 0, [[0, C[1]], [0.5, C[2]], [1, C[3]]]), true, ink(1.8)); for (const u of [0.33, 0.66]) P.stroke([[w * u, 0], [w * u, -h]], rgba(C[4], 0.6), 1.1, { clip: d }); P.detail(ell(w * 0.82, -h * 0.45, 1.5, 1.5), i === 2 ? PLUM[3] : GOLD[1]); P.stroke([[1.6, -1], [1.6, -h]], rgba('#ffffff', 0.5), 1.2, { clip: d }); }, O);
export const foxtail = () => piece('lo:foxtail', [-34, -44, 16, 8], (P) => {
  const c = cr([[0, 6], [-3, -8], [-14, -18], [-20, -28], [-12, -38]], false, 7);
  const w = (u) => 7 + 10 * Math.sin(Math.PI * Math.min(1, u * 1.04)) ** 0.9 * (1 - 0.1 * u) - 4 * u;
  const b = P.add(poly(ribbon(c, w, { n: 1 })), lin(-26, 0, 6, 0, [[0, FOX[1]], [0.5, FOX[2]], [1, FOX[3]]]), true, ink(2.2));
  P.detail(ell(-15, -37, 11, 9), FOX[0], { clip: b }); P.stroke([[-25, -28], [-20, -30], [-16, -26], [-11, -29], [-7, -26]], FOX[0], 5, { clip: b });
  P.stroke(cr([[-2, 2], [-7, -9], [-18, -20]], false, 5), rgba('#ffffff', 0.5), 2, { clip: b });
}, O);
export const namesign = (text, size = 9) => piece(`lo:namesign:${text}:${size}`, [-size * text.length * 0.62 - 26, -size * 1.7, size * text.length * 0.62 + 26, size * 1.7], (P) => { leafFor(P, text, 0, 0, size); }, O);

// ---------- Nim's: a candle ----------
export const NIM_WICK = [4, -152];
export const nimshop = () => piece('lo:nimshop', [-96, -158, 96, 5], (P) => {
  const b = P.add(poly([[-74, 4], ...cr([[-72, -20], [-68, -70], [-66, -118]], false, 5), [66, -118], ...cr([[66, -118], [68, -70], [72, -20]], false, 5), [74, 4]]), lin(-72, 0, 72, 0, [[0, CREAM[0]], [0.35, CREAM[1]], [0.7, CREAM[2]], [1, CREAM[4]]]), true, ink(2.6));
  // what has run down the outside, over the years
  const drip = (x, w, l, c) => P.stroke(cr([[x, -126], [x, -118 + l * 0.6], [x + 0.6, -118 + l]], false, 5), c, w, { clip: b });
  for (const [x, w, l] of [[-60, 11, 44], [-46, 8, 22], [-34, 12, 34], [36, 10, 26], [50, 13, 52], [62, 9, 34], [16, 9, 16], [-12, 10, 18]]) { drip(x + 1.6, w + 2.4, l + 2, rgba(CREAM[4], 0.5)); drip(x, w, l, CREAM[0]); }
  // the top: a pool of wax inside its rim, and the wick for a chimney
  P.add(poly(cr([[-72, -118], [-58, -128], [-30, -133], [0, -131], [30, -134], [58, -128], [72, -118], [50, -108], [20, -112], [0, -107], [-24, -112], [-50, -107]], true, 5)), lin(0, -134, 0, -106, [[0, CREAM[0]], [0.6, CREAM[1]], [1, CREAM[3]]]), true, ink(2.4));
  P.detail(ell(2, -124, 44, 5.4), GOLD[1]); P.detail(ell(2, -123, 36, 3.4), GOLD[0]);
  P.stroke(cr([[2, -122], [5, -136], [3, -150]], false, 6), ownLine(DARK[3]), 6.3); P.stroke(cr([[2, -122], [5, -136], [3, -150]], false, 6), DARK[3], 4.6); P.stroke([[4, -146], [3, -150]], FOX[2], 4);
  // the door, and the shelves in the window
  door(P, -26, 0, 28, 46, { C: PLUM });
  const g = pane(P, 28, -34, 50, 44, { bars: false });
  for (const y of [-30, -14]) { P.stroke([[2, y], [56, y]], OAK[2], 3, { clip: g }); }
  for (const [x, y, C, s] of [[15, -31.6, TEAL, 6.4], [40, -31.6, ROSE, 6.8], [17, -15.6, PLUM, 6.2], [42, -15.6, MOSS, 6.6]]) { const b = P.add(poly(cr([[x - 1.8, y - s * 2.5], [x + 1.8, y - s * 2.5], [x + 2, y - s * 1.8], [x + s, y - s * 0.9], [x + s * 0.7, y], [x - s * 0.7, y], [x - s, y - s * 0.9], [x - 2, y - s * 1.8]], true, 4)), lin(x - s, 0, x + s, 0, [[0, C[1]], [0.5, C[2]], [1, C[3]]]), true, { lw: 1.4, lc: OWN, clip: g }); P.stroke([[x - s * 0.5, y - s * 1.1], [x - s * 0.4, y - s * 0.4]], '#ffffff', 1.4, { clip: b }); }
  P.add(rect(-45, 0, 38, 4), STONE[1], true, ink(1.8));
  // wax has set round its foot
  for (const [x, w] of [[-70, 12], [66, 15], [52, 8], [-56, 7]]) P.add(poly(cr([[x - w, 4], [x - w * 0.6, -3], [x, -5], [x + w * 0.6, -3], [x + w, 4]], false, 4)), CREAM[1], true, ink(1.8));
}, O);
export const nimsign = () => piece('lo:nimsign', [-84, -24, 84, 22], (P) => { plaque(P, 0, 0, 116, 35, { stalk: false }); word(P, "NIM'S SPELLS", 0, -1.6, 11); word(P, '(SORRY)', 0, 11.4, 7.6, { C: [ROSE[1], ROSE[0], ROSE[2]] }); }, O);

// ---------- the house that went up ----------
// The ground it took with it: (0, 0) the middle of its top, `w` wide
export const clump = (w) => piece(`lo:clump:${w}`, [-w / 2 - 22, -10, w / 2 + 22, 118], (P) => {
  const a = w / 2;
  for (const [x, l, d] of [[-a * 0.7, 46, -1], [-a * 0.34, 88, 1], [a * 0.1, 104, -1], [a * 0.46, 78, 1], [a * 0.78, 44, 1]]) { const c = cr([[x, 20], [x + d * 5, l * 0.6], [x - d * 3, l * 0.84], [x + d * 5, l]], false, 6); P.stroke(c, ownLine(SILVER[3]), 4.3); P.stroke(c, SILVER[3], 2.6); P.stroke(c.map(([p, q]) => [p - 0.8, q]), SILVER[1], 0.9); }
  const b = P.add(poly([[-a, 0], [a, 0], ...cr([[a + 7, 8], [a * 0.86, 26], [a * 0.6, 36], [a * 0.42, 60], [a * 0.12, 72], [-a * 0.1, 62], [-a * 0.36, 70], [-a * 0.62, 44], [-a * 0.84, 28], [-a - 7, 8]], false, 5)]), lin(0, 0, 0, 74, [[0, SOIL[0]], [1, SOIL[2]]]), true, ink(2.6));
  P.stroke(cr([[-a * 0.8, 34], [-a * 0.2, 46], [a * 0.3, 44], [a * 0.8, 30]], false, 6), rgba(SOIL[3], 0.5), 13, { clip: b, blur: 5 });
  const under = []; for (let x = a + 8; x >= -a - 8; x -= 4) under.push([x, 12 + 3 * Math.sin(x * 0.07) + 5 * Math.max(0, Math.sin(x * 0.21)) ** 2]);
  const t = P.detail(poly([[-a - 8, 0], [a + 8, 0], ...under]), lin(0, 0, 0, 18, [[0, MOSS[2]], [1, MOSS[4]]]), { clip: b });
  P.stroke(under, rgba(INK, 0.7), 1.6, { clip: b });
  P.stroke([[-a, 1.4], [a, 1.4]], MOSS[0], 2.6, { clip: t });
  for (let k = 0; k < w / 6; k++) { const x = -a + 3 + k * 6; const h = hash(k * 3.7 + 1); P.stroke([[x, 1], [x + 3 * (h - 0.5), -2 - 4 * h]], k % 3 ? MOSS[1] : MOSS[2], 1.5); }
}, O);
// and the house: a plain little house, rather embarrassed. (0, 0) its foot, up there
export const uphouse = () => piece('lo:uphouse', [-74, -118, 74, 3], (P) => {
  P.add(rect(26, -104, 15, 34), STONE[2], true, ink()); P.detail(rect(27, -104, 4, 30), STONE[0]); P.add(rect(23, -108, 21, 6), STONE[1], true, ink());
  const b = P.add(poly([[-44, 3], [-46, -52], [46, -52], [44, 3]]), lin(-46, 0, 46, 0, [[0, TEAL[0]], [0.5, '#c4e4ee'], [1, '#8cb8d4']]), true, ink(2.4));
  for (const y of [-12, -26, -40]) P.stroke([[-48, y], [48, y]], rgba(TEAL[4], 0.24), 1.3, { clip: b });
  P.stroke([[-50, -48], [50, -48]], rgba(TEAL[5], 0.4), 9, { clip: b, blur: 2 });
  const r = P.add(poly(cr([[-60, -46], [-46, -62], [-18, -88], [2, -95], [22, -86], [48, -62], [60, -46], [30, -49], [0, -47], [-30, -49]], true, 5)), PLUM[2], true, ink(2.6));
  shingles(P, (u, v) => [lerp(-62, 62, u) * lerp(0.34, 1, v), lerp(-88, -48, v)], 5, 12, PLUM, r, { r: 7.4, seed: 8 });
  P.stroke(cr([[-58, -48], [-44, -64], [-17, -89], [1, -95]], false, 5), rgba('#ffffff', 0.5), 2.2, { clip: r });
  door(P, -20, 0, 24, 42, { C: ROSE });
  pane(P, 20, -26, 24, 24);
  P.add(rect(6, -11, 28, 6), OAK[2], true, ink(1.7)); for (const [x, C] of [[10, ROSE], [16, GOLD], [22, PLUM], [28, ROSE]]) { P.stroke([[x, -11], [x, -15]], MOSS[3], 1.4); P.detail(ell(x, -16, 2.8, 2.8), C[2]); P.detail(ell(x - 0.6, -16.6, 1, 1), C[0]); }
  P.add(rect(-36, -1, 32, 3.6), STONE[1], true, ink(1.6));
}, O);
export const stillup = () => piece('lo:stillup', [-58, -5, 58, 44], (P) => {
  for (const x of [-38, 38]) { P.stroke([[x, -4], [x, 10]], ownLine(SILVER[2]), 3.3); P.stroke([[x, -4], [x, 10]], SILVER[2], 1.6); }
  plaque(P, 0, 22, 84, 26, { stalk: false }); word(P, 'STILL UP', 0, 27.6, 11.6);
}, O);
export const peg = () => piece('lo:peg', [-9, -18, 9, 3], (P) => { P.add(poly([[-3, 3], [-4, -13], [4, -13], [3, 3]]), OAK[2], true, ink(1.9)); P.add(ell(0, -13, 5, 3), OAK[1], true, ink(1.7)); P.stroke([[-5, -7], [5, -5]], CREAM[1], 3); }, O);

// ---------- Posy's board ----------
export const partyboard = () => piece('lo:partyboard', [-54, -98, 54, 4], (P) => {
  for (const x of [-27, 27]) wood(P, [[x, 4], [x, -84]], 7, 6, { seed: x + 3 });
  const b = P.add(soft(-31, -62, 62, 42, 4), lin(0, -62, 0, -20, [[0, OAK[1]], [1, OAK[2]]]), true, ink(2.3));
  for (const y of [-48, -34]) P.stroke([[-31, y], [31, y]], rgba(OAK[4], 0.5), 1.3, { clip: b });
  plaque(P, 0, -76, 74, 22, { stalk: false }); word(P, 'PARTIES', 0, -71.4, 9.4);
  mossfoot(P, -27, 0, 14, 4); mossfoot(P, 27, 0, 14, 9);
}, O);
export const note = (k) => piece(`lo:note:${k}`, [-9, -3, 9, 18], (P) => { const C = [CREAM, ROSE, GOLD, TEAL][k % 4]; P.add(poly([[-6.4, 0], [6.4, 0.4], [6, 14], [-6, 13.4]]), lin(0, 0, 0, 14, [[0, C[0]], [1, C[1]]]), true, ink(1.5)); for (let q = 0; q < 3; q++) P.stroke([[-4, 4.4 + q * 2.9], [4 - 3 * hash(k + q), 4.4 + q * 2.9]], rgba(INK, 0.5), 1); P.detail(ell(0, 1.4, 1.8, 1.8), ROSE[3]); P.detail(ell(-0.5, 0.9, 0.7, 0.7), '#ffffff'); }, O);

// ---------- the moon dial ----------
export const DIAL_MOON = [0, -66];
export const dial = () => piece('lo:dial', [-34, -50, 34, 4], (P) => {
  const b = P.add(poly(cr([[-26, 4], [-23, -5], [-12, -10], [-9, -24], [-20, -32], [-22, -40], [22, -40], [20, -32], [9, -24], [12, -10], [23, -5], [26, 4]], false, 4)), lin(-24, 0, 24, 0, [[0, STONE[0]], [0.4, STONE[1]], [1, STONE[3]]]), true, ink(2.4));
  P.stroke(cr([[-12, -11], [0, -8], [12, -11]], false, 4), rgba(STONE[4], 0.6), 2.2, { clip: b });
  P.add(ell(0, -40, 25, 5.6), STONE[0], true, ink(2.2)); P.detail(ell(0, -39.6, 20, 3.8), DARK[4]);
}, O);
// the eight phases round its rim, lit one at a time: `k` this one, `on` whether it's now
export const rune = (k, on) => piece(`lo:rune:${k}:${on ? 1 : 0}`, [-5, -5, 5, 5], (P) => {
  const c = P.detail(ell(0, 0, 3.4, 3.4), on ? GOLD[0] : STONE[4]);
  const a = (k / 8) * TAU; // how far round: 0 new, 4 full
  const t = Math.cos(a); // the terminator
  const pts = []; for (let i = 0; i <= 10; i++) { const q = -Math.PI / 2 + (i / 10) * Math.PI; pts.push([Math.cos(q) * 3.6 * (a <= Math.PI ? -1 : 1), Math.sin(q) * 3.6]); } for (let i = 10; i >= 0; i--) { const q = -Math.PI / 2 + (i / 10) * Math.PI; pts.push([Math.cos(q) * 3.6 * (a <= Math.PI ? 1 : -1) * t, Math.sin(q) * 3.6]); }
  if (k !== 4) P.detail(k === 0 ? ell(0, 0, 3, 3) : poly(pts), on ? GOLD[4] : DARK[5], { clip: c });
}, O);

// ---------- the stove: a cauldron that stirs itself ----------
export const stove = () => piece('lo:stove', [-33, -44, 33, 4], (P) => {
  for (const [a, b] of [[[-20, 3], [12, -5]], [[20, 3], [-12, -5]]]) wood(P, [a, b], 7, 5, { marks: 0.6, C: OAK.concat(OAK[5]) });
  for (const x of [-25, 25]) { P.stroke([[x, 3], [x * 0.7, -22]], ownLine(SILVER[4]), 4.7); P.stroke([[x, 3], [x * 0.7, -22]], SILVER[4], 3); }
  const b = P.add(poly(cr([[-21, -33], [21, -33], [25, -22], [19, -10], [8, -5], [-8, -5], [-19, -10], [-25, -22]], true, 5)), rad(-9, -24, 34, [[0, DARK[1]], [0.5, DARK[3]], [1, DARK[5]]]), true, ink(2.5));
  P.stroke(cr([[-20, -14], [0, -8], [20, -14]], false, 5), rgba(GOLD[2], 0.7), 3, { clip: b, blur: 1.4 });
  for (const [x, y, a] of [[-11, -20, -0.4], [0, -18, 0], [11, -20, 0.4]]) moonleaf(P, x - Math.cos(a - Math.PI / 2) * 4, y + 4, 4, a - Math.PI / 2, GOLD, { lw: 1.2, vein: false });
  P.add(ell(0, -33, 24, 5.4), DARK[2], true, ink(2.2)); P.detail(ell(0, -33, 20, 3.8), FOX[4]); P.detail(ell(0, -32.4, 19, 3), GOLD[2]); P.detail(ell(-4, -32.8, 9, 1.4), GOLD[0]);
}, O);
export const spoon = () => piece('lo:spoon', [-5, -36, 5, 6], (P) => { P.stroke([[0, 4], [0, -32]], ownLine(OAK[1]), 4.9); P.stroke([[0, 4], [0, -32]], OAK[1], 3.2); P.stroke([[-0.8, 2], [-0.8, -32]], OAK[0], 1); }, O);

// ---------- the bench: the tools do it ----------
export const bench = () => piece('lo:bench', [-44, -32, 44, 4], (P) => {
  for (const x of [-29, 29]) P.add(poly([[x - 5, 4], [x - 3.6, -19], [x + 3.6, -19], [x + 5, 4]]), SILVER[3], true, ink(2));
  P.add(rect(-29, -9, 58, 4), SILVER[4], true, ink(1.7));
  boards(P, -38, -25, 76, 8, { C: OAK, seed: 9, step: 24 });
  P.add(rect(-32, -18, 24, 8), OAK[3], true, ink(1.6)); P.detail(ell(-20, -14, 1.6, 1.6), GOLD[1]);
  P.add(poly([[12, -25], [13, -30], [21, -30], [22, -25]]), DARK[2], true, ink(1.6)); P.add(poly(cr([[8, -33], [27, -33], [24, -29], [12, -29]], true, 3)), DARK[1], true, ink(1.7));
}, O);
export const tool = (k) => piece(`lo:tool:${k}`, [-9, -24, 12, 4], (P) => {
  P.stroke([[0, 2], [0, -14]], ownLine(OAK[1]), 4.3); P.stroke([[0, 2], [0, -14]], OAK[1], 2.6);
  if (k === 0) P.add(soft(-6, -21, 13, 8, 2), SILVER[2], true, ink(1.7));
  if (k === 1) { P.add(poly([[-2.4, -13], [2.4, -13], [1.6, -23], [0, -24], [-1.6, -23]]), SILVER[1], true, ink(1.6)); }
  if (k === 2) { P.add(poly(cr([[-3.4, -13], [3.4, -13], [4, -18], [0, -24], [-4, -18]], true, 4)), ROSE[2], true, ink(1.6)); }
}, O);

// ---------- the capsule machine ----------
export const GLOBE = [0, -46, 17];
export const capsule = () => piece('lo:capsule', [-30, -72, 30, 4], (P) => {
  const b = P.add(poly(cr([[-21, 4], [-19, -8], [-15, -28], [15, -28], [19, -8], [21, 4]], false, 4)), lin(-20, 0, 20, 0, [[0, SILVER[0]], [0.4, SILVER[1]], [1, SILVER[3]]]), true, ink(2.4));
  for (const [x, y] of [[-12, -22], [9, -4], [-14, -4]]) P.band(b, [[x - 4, y], [x, y + 0.8], [x + 5, y]], (u) => 2.2 * Math.sin(Math.PI * u), rgba(SILVER[5], 0.7));
  P.add(ell(0, -10, 8.6, 7.4), DARK[4], true, ink(1.7)); P.detail(ell(0, -8, 6, 4), DARK[5]);
  P.add(ell(-12, -18, 3.6, 3.6), GOLD[2], true, ink(1.6)); P.stroke([[-14.4, -18], [-9.6, -18]], GOLD[0], 1.5);
  P.add(poly(cr([[-19, -27], [0, -25], [19, -27], [17, -33], [-17, -33]], true, 4)), PLUM[2], true, ink(2)); P.stroke([[-15, -31], [15, -31]], PLUM[0], 1.6);
  P.add(ell(0, -46, 20, 20), DARK[2], true, ink(2.4));
  for (const [a, r] of [[-2.2, 8], [-1.57, 9.4], [-0.94, 8]]) moonleaf(P, Math.cos(a) * 12, -56 + Math.sin(a) * 6, r, a, LIT, { lw: 1.9 });
}, O);

// ---------- the Mage Tower ----------
// `h` from its foot to the brim of its hat; the hat's brim is a ledge, so it's its own piece
export const TOWER_WINDOW = [0, -112];
export const magetower = (h) => piece(`lo:magetower:${h}`, [-104, -h - 4, 104, 12], (P) => {
  for (const [d, l] of [[-1, 88], [1, 92]]) wood(P, [[d * 34, -50], [d * 48, -20], [d * l * 0.8, -4], [d * l, 7]], 28, 8, { seed: d + 2, marks: 0.3 });
  const b = wood(P, [[0, 22], [1, -h * 0.4], [-1, -h * 0.8], [0, -h - 20]], 108, 88, { seed: 41, flare: 0.14, marks: 0.45 });
  // the steps that go round it, and two small windows they go up to
  for (let m = 0; m < 9; m++) { const u = m / 8; const sx = lerp(-50, 50, u); const sy = lerp(-h + 102, -h + 72, u) + 9 * Math.sin(Math.PI * u); P.add(poly([[sx - 8, sy], [sx + 8, sy - 3], [sx + 8, sy + 2], [sx - 8, sy + 5]]), OAK[m % 2 ? 1 : 2], true, ink(1.6)); P.stroke([[sx - 6, sy + 6], [sx + 7, sy + 3]], rgba(SILVER[6], 0.5), 2.4, { clip: b }); }
  for (const [x, y] of [[-24, -h + 60], [25, -h + 46]]) { P.detail(ell(x, y, 11, 13), rgba(SILVER[5], 0.5), { clip: b }); pane(P, x, y, 13, 17); }
  // the stage she takes her bows on: curtains, gold cord
  const y = TOWER_WINDOW[1];
  P.add(poly(cr([[-30, y + 22], [-30, y - 14], [-19, y - 31], [0, y - 37], [19, y - 31], [30, y - 14], [30, y + 22]], false, 5)), SILVER[1], true, ink(2.2));
  const g = P.detail(poly(cr([[-25, y + 22], [-25, y - 12], [-16, y - 26], [0, y - 31], [16, y - 26], [25, y - 12], [25, y + 22]], false, 5)), rad(0, y, 34, [[0, GOLD[0]], [0.5, GOLD[1]], [1, GOLD[2]]]));
  for (const d of [-1, 1]) { P.detail(poly(cr([[d * 27, y - 32], [d * 4, y - 30], [d * 9, y - 10], [d * 19, y + 2], [d * 17, y + 24], [d * 30, y + 24]], true, 5)), PLUM[2], { clip: g }); for (const u of [0, 1, 2]) P.stroke(cr([[d * (10 + u * 6), y - 30], [d * (14 + u * 4), y - 8], [d * (20 + u * 3), y + 2], [d * (20 + u * 3), y + 24]], false, 5), rgba(PLUM[u % 2 ? 4 : 0], 0.5), 1.8, { clip: g }); P.stroke([[d * 15, y + 1], [d * 28, y + 3]], GOLD[1], 3, { clip: g }); }
  boards(P, -38, y + 22, 76, 7, { C: OAK, seed: 5 });
  for (const x of [-34, 34]) P.add(poly([[x - 3, y + 29], [x + 3, y + 29], [x * 0.8, y + 42]]), SILVER[3], true, ink(1.7));
  // the door, and its step
  door(P, 0, 0, 32, 54, { C: PLUM, dir: -1 });
  P.add(rect(-22, 0, 44, 4), STONE[1], true, ink(1.8));
  mossfoot(P, -56, 0, 22, 12); mossfoot(P, 58, 0, 22, 14);
}, { out: OWN, lw: 2.5 });
export const towername = () => piece('lo:towername', [-82, -16, 82, 16], (P) => { leafFor(P, 'THE MAGE TOWER', 0, 0, 9.6, { stalk: false }); }, O);
// the hat's crown, behind whoever stands on the brim: (0, 0) the middle of the brim's top
export const HAT_TIP = [38, -126]; // where it bends over
export const hat = () => piece('lo:hat', [-86, -136, 70, 10], (P) => {
  const b = P.add(poly([[-80, 8], ...cr([[-74, -8], [-58, -48], [-34, -92], [0, -126], [24, -134], [44, -128]], false, 6), ...cr([[42, -118], [30, -108], [34, -80], [52, -44], [70, -8]], false, 6), [76, 8]]), lin(-70, 0, 70, 0, [[0, DARK[2]], [0.3, DARK[3]], [1, DARK[5]]]), true, ink(2.8));
  for (const l of [[[-60, -20], [-30, -56], [8, -70]], [[-34, -70], [0, -96], [28, -98]], [[50, -30], [30, -52], [24, -76]]]) P.stroke(cr(l, false, 6), rgba(DARK[5], 0.55), 5, { clip: b });
  P.stroke(cr([[-70, -10], [-53, -50], [-29, -92], [2, -122]], false, 6), rgba(DARK[0], 0.8), 4, { clip: b });
  // the band, and its moon for a buckle
  P.detail(poly([...cr([[-84, -14], [-40, -20], [0, -22], [40, -20], [80, -14]], false, 5), ...cr([[84, 0], [40, -5], [0, -6], [-40, -5], [-84, 0]], false, 5)]), lin(-70, 0, 70, 0, [[0, GOLD[1]], [0.5, GOLD[2]], [1, GOLD[3]]]), { clip: b });
  P.detail(ell(-22, -13, 11, 11), GOLD[4]); P.detail(ell(-22, -13, 9.2, 9.2), LIT[1]); P.detail(ell(-18, -14, 7.6, 7.8), DARK[3]);
  // a patch, where a spell went through
  const patch = P.detail(poly([[16, -60], [34, -56], [31, -38], [13, -42]]), ROSE[3], { clip: b }); P.stroke([[16, -60], [34, -56], [31, -38], [13, -42], [16, -60]], ROSE[0], 1.3, { dash: [3, 3] }); void patch;
}, O);
// the tip of it, flopped over; it nods
export const hattip = () => piece('lo:hattip', [-8, -12, 44, 46], (P) => {
  const b = P.add(poly(cr([[-4, -8], [10, -8], [24, 0], [31, 14], [33, 28], [25, 18], [13, 10], [0, 8], [-5, 2]], true, 5)), lin(0, -8, 20, 24, [[0, DARK[3]], [1, DARK[4]]]), true, ink(2.6));
  P.stroke(cr([[0, -6], [14, -4], [25, 6], [30, 20]], false, 5), rgba(DARK[0], 0.8), 2.6, { clip: b });
  P.stroke([[0, 4], [-6, 2]], DARK[3], 8);
  const s = Array.from({ length: 10 }, (_, i) => { const q = -Math.PI / 2 + (i / 10) * TAU; const r = i % 2 ? 4 : 8.4; return [33 + Math.cos(q) * r, 34 + Math.sin(q) * r]; });
  P.add(smooth(s, 3), rad(31, 31, 10, [[0, GOLD[0]], [1, GOLD[2]]]), true, ink(1.9));
}, O);
// its brim, the ledge itself: (0, 0) the middle of its top, `w` how wide you can stand
export const brim = (w) => piece(`lo:brim:${w}`, [-w / 2 - 30, -10, w / 2 + 30, 34], (P) => {
  const a = w / 2;
  const b = P.add(poly([...cr([[-a - 24, 4], [-a - 12, -2], [-a, 0], [0, 0], [a, 0], [a + 12, -2], [a + 24, 4]], false, 5), ...cr([[a + 18, 12], [a * 0.7, 20], [a * 0.3, 25], [0, 26], [-a * 0.3, 25], [-a * 0.7, 20], [-a - 18, 12]], false, 5)]), lin(0, 0, 0, 26, [[0, DARK[2]], [0.4, DARK[3]], [1, DARK[5]]]), true, ink(2.8));
  P.stroke(cr([[-a - 20, 3], [-a, 1.2], [0, 1.4], [a, 1.2], [a + 20, 3]], false, 5), DARK[0], 2.8, { clip: b });
  P.stroke(cr([[-a - 14, 11], [-a * 0.5, 18], [0, 21], [a * 0.5, 18], [a + 14, 11]], false, 5), GOLD[2], 1.5, { clip: b, dash: [6, 5] });
}, O);

// ---------- the garden ----------
export const bed = (w) => piece(`lo:bed:${w}`, [-w / 2 - 6, -34, w / 2 + 6, 4], (P) => {
  const a = w / 2;
  for (const [i, u] of [0.1, 0.3, 0.5, 0.7, 0.9].entries()) { const x = lerp(-a, a, u); const h = 13 + 9 * hash(i * 3 + 1); P.stroke(cr([[x, -5], [x + 2, -5 - h * 0.5], [x, -5 - h]], false, 4), ownLine(MOSS[2]), 3.5); P.stroke(cr([[x, -5], [x + 2, -5 - h * 0.5], [x, -5 - h]], false, 4), MOSS[2], 1.8); moonleaf(P, x, -5 - h, 5.4, -Math.PI / 2 + 0.3 * (hash(i) - 0.5), i % 2 ? GOLD : LIT, { lw: 1.7 }); for (const d of [-1, 1]) moonleaf(P, x + 1, -5 - h * 0.4, 3.6, d > 0 ? -0.5 : Math.PI + 0.5, MOSS, { lw: 1.5, vein: false }); }
  P.add(poly(cr([[-a, -4], [-a * 0.5, -9], [0, -10], [a * 0.5, -9], [a, -4], [a, 3], [-a, 3]], true, 4)), SOIL[1], true, ink(2));
  boards(P, -a - 2, -5, w + 4, 8, { C: SILVER, seed: 7, step: 22 });
}, O);
export const can = () => piece('lo:can', [-24, -20, 28, 14], (P) => {
  P.stroke(cr([[-9, -8], [-20, -10], [-20, 5], [-9, 7]], false, 5), ownLine(TEAL[1]), 4.3); P.stroke(cr([[-9, -8], [-20, -10], [-20, 5], [-9, 7]], false, 5), TEAL[1], 2.6);
  P.add(poly([[9, 4], [21, -9], [24, -6], [10, 9]]), TEAL[2], true, ink(1.9)); P.add(poly([[18, -12], [26, -5], [24, -3], [16, -10]]), TEAL[1], true, ink(1.6));
  const b = P.add(poly(cr([[-11, -10], [10, -10], [12, 2], [10, 11], [-11, 11], [-12, 2]], true, 4)), lin(-11, 0, 12, 0, [[0, TEAL[1]], [0.5, TEAL[2]], [1, TEAL[3]]]), true, ink(2.2)); P.stroke([[-8, -7], [-8, 7]], rgba('#ffffff', 0.6), 1.8, { clip: b }); P.stroke([[-13, 5], [13, 5]], TEAL[4], 1.4, { clip: b });
}, O);
// a stone of the rune ring, half sunk, its mark cut in it (`lit`: at night)
export const runestone = (k, lit) => piece(`lo:runestone:${k}:${lit ? 1 : 0}`, [-12, -24, 12, 4], (P) => {
  const h = [18, 13, 16, 12][k % 4];
  const b = P.add(poly(cr([[-8, 4], [-8.6, -h * 0.5], [-5, -h], [4, -h - 1], [8.4, -h * 0.6], [8, 4]], false, 4)), lin(-8, 0, 8, 0, [[0, STONE[1]], [1, STONE[3]]]), true, ink(2));
  const s = [[[-3, -4], [0, -10], [3, -4]], [[0, -3], [0, -11], [3.4, -8]], [[-3, -10], [3, -8], [-3, -4]], [[-2.6, -8], [0, -4], [2.6, -8]]][k % 4];
  if (lit) P.stroke(s, rgba(TEAL[1], 0.6), 4.4, { clip: b, blur: 1.4 }); P.stroke(s, lit ? TEAL[0] : STONE[5], 1.7, { clip: b });
  P.detail(ell(-6, 2, 6, 3), MOSS[3], { clip: b });
}, O);

// ---------- Celeste's: tucked in ----------
export const CELESTE_CHIMNEY = [36, -118];
// its wall and door; the quilt over it rises and falls, so it's its own piece
export const celestehouse = () => piece('lo:celestehouse', [-70, -122, 70, 4], (P) => {
  P.add(poly([[28, -70], [29, -112], [43, -112], [44, -70]]), STONE[2], true, ink(2.1)); P.add(rect(25.6, -117, 21, 6), STONE[1], true, ink(1.8));
  const b = P.add(poly(cr([[-56, 4], [-58, -30], [-50, -66], [0, -86], [50, -66], [58, -30], [56, 4]], false, 5)), lin(-56, 0, 56, 0, [[0, CREAM[0]], [0.5, CREAM[1]], [1, CREAM[3]]]), true, ink(2.5));
  for (const [x, y] of [[-44, -12], [44, -8], [-26, -50], [30, -52]]) P.stroke([[x - 4, y], [x + 4, y]], rgba(CREAM[4], 0.5), 1.4, { clip: b });
  door(P, 0, 0, 28, 46, { C: DARK });
  for (const [x, y] of [[-4, -30], [5, -36], [-2, -16]]) P.detail(ell(x, y, 1.2, 1.2), GOLD[0]);
  // her windows, the blinds half down
  for (const d of [-1, 1]) { const g = pane(P, d * 36, -28, 19, 22, { bars: false }); P.detail(rect(d * 36 - 12, -44, 24, 15), DARK[1], { clip: g }); for (const y of [-38, -34, -30]) P.stroke([[d * 36 - 12, y], [d * 36 + 12, y]], DARK[3], 1.2, { clip: g }); }
  P.add(rect(-19, 0, 38, 4), STONE[1], true, ink(1.8));
  mossfoot(P, -54, 0, 16, 21); mossfoot(P, 56, 0, 16, 22);
}, O);
// (its hem, east to west: seven soft scallops)
const hem = (up) => Array.from({ length: 57 }, (_, i) => { const x = 74 - (148 * i) / 56; return [x, -55 + 8 * (x / 74) ** 2 + 9 * Math.sqrt(Math.abs(Math.sin((i / 8) * Math.PI))) + up]; });
// the quilt, patched from every blanket she ever fell asleep on: (0, 0) the middle of the house's foot
export const quilt = () => piece('lo:quilt', [-84, -124, 84, -32], (P) => {
  const b = P.add(poly([...cr([[-74, -46], [-66, -74], [-40, -99], [0, -110], [40, -99], [66, -74], [74, -48]], false, 6), ...hem(0)]), DARK[1], true, ink(2.6));
  const C = ['#7c94e0', PLUM[1], LIT[2], ROSE[1], '#5c78cc', GOLD[1], TEAL[1]];
  const at2 = (u, v) => { const q = lerp(-1, 1, u); const R = lerp(0.5, 1.12, v); return [q * 76 * R, -112 + 68 * v * (0.72 + 0.28 * q * q) + 26 * q * q]; };
  for (let j = 0; j < 4; j++) for (let i = 0; i < 8; i++) {
    const q = [at2(i / 8, j / 4), at2((i + 1) / 8, j / 4), at2((i + 1) / 8, (j + 1) / 4), at2(i / 8, (j + 1) / 4)];
    const c = C[Math.floor(hash(i * 5.3 + j * 2.9 + 2) * 7)];
    const p = P.detail(poly(q), mixHex(c, '#4a4a98', 0.04 + 0.22 * (i / 8)), { clip: b });
    const [mx, my] = [(q[0][0] + q[2][0]) / 2, (q[0][1] + q[2][1]) / 2];
    const h = hash(i * 3 + j * 7);
    if (h > 0.7) P.detail(ell(mx, my, 3, 2.6), rgba('#ffffff', 0.75), { clip: p }); else if (h > 0.45) for (const k of [-4, 0, 4]) P.stroke([[mx - 8, my + k], [mx + 8, my + k + 1]], rgba('#ffffff', 0.42), 1.4, { clip: p });
    P.stroke([...q, q[0]], rgba(DARK[5], 0.5), 1.2, { clip: b });
  }
  // puffed: light along its top, shade under its hem, buttons
  P.stroke(cr([[-68, -60], [-60, -78], [-36, -98], [0, -107], [34, -99]], false, 6), rgba('#ffffff', 0.5), 4.4, { clip: b });
  P.stroke(hem(-5), rgba(DARK[5], 0.4), 5, { clip: b });
  P.stroke(hem(-0.6), CREAM[1], 2.8, { clip: b });
}, O);
// her telescope, out through the quilt, a nightcap on it
export const scope = () => piece('lo:scope', [-10, -44, 34, 8], (P) => {
  const R = (p, q) => { const a = -0.9; return [p * Math.cos(a) - q * Math.sin(a), p * Math.sin(a) + q * Math.cos(a)]; };
  P.add(poly([R(-4, -5), R(20, -6), R(20, 6), R(-4, 5)]), lin(0, -10, 10, 4, [[0, GOLD[1]], [1, GOLD[3]]]), true, ink(2.1));
  P.add(poly([R(18, -7.4), R(34, -8), R(34, 8), R(18, 7.4)]), lin(10, -24, 24, -12, [[0, GOLD[0]], [1, GOLD[2]]]), true, ink(2.1));
  P.stroke([R(19, -7), R(19, 7)], PLUM[2], 3);
  P.add(poly(cr([R(31, -10), R(37, -9), R(40, 0), R(37, 9), R(31, 10)], true, 4)), ROSE[1], true, ink(1.9)); P.stroke([R(32, -9), R(32, 9)], CREAM[0], 3.4);
}, O);

// ---------- the brooms' rack ----------
export const rack = () => piece('lo:rack', [-60, -104, 60, 4], (P) => {
  for (const x of [-42, 42]) { wood(P, [[x, 4], [x, -72]], 8, 7, { seed: x + 1 }); mossfoot(P, x, 0, 14, x + 60); }
  P.stroke([[-47, -60], [47, -60]], ownLine(OAK[1]), 6.5); P.stroke([[-47, -60], [47, -60]], OAK[1], 4.8); P.stroke([[-46, -61.4], [46, -61.4]], OAK[0], 1.3);
  plaque(P, 0, -86, 92, 28, { stalk: false }); word(P, 'BROOMS ASLEEP', 0, -86, 7); word(P, 'SHH', 0, -76, 6.4, { C: [LIT[2], LIT[0], LIT[3]] });
}, O);

// ---------- the ways out ----------
// Two old trees leaning together, their tops grown into one: (0, 0) the middle of the way through
export const WAY_NAME = 146; // how far up the name hangs
export const twotrees = () => piece('lo:twotrees', [-98, -186, 98, 12], (P) => {
  for (const d of [-1, 1]) {
    wood(P, [[d * 50, 18], [d * 49, -40], [d * 42, -90], [d * 16, -128]], 26, 15, { seed: d + 6, flare: 0.6 });
    wood(P, [[d * 46, -80], [d * 66, -116], [d * 74, -134]], 10, 5, { seed: d + 7 });
  }
  leaves(P, -60, -140, 34, 1, LIT, { r: 9, sq: 0.74 }); leaves(P, 60, -140, 34, 2, LIT, { r: 9, sq: 0.74 });
  leaves(P, 0, -154, 48, 3, LIT, { r: 10, sq: 0.66 });
  for (const d of [-1, 1]) mossfoot(P, d * 50, 0, 34, d + 30);
}, O);
// what you can see through them: the wood you came from, or a ruin at dusk
export const through = (to) => piece(`lo:through:${to}`, [-46, -124, 46, 3], (P) => {
  const b = P.detail(poly(cr([[-42, 3], [-41, -50], [-34, -92], [0, -120], [34, -92], [41, -50], [42, 3]], false, 5)), to === 'woods' ? lin(0, -120, 0, 0, [[0, '#2e7078'], [0.5, '#74c09c'], [1, '#e0f4b8']]) : lin(0, -120, 0, 0, [[0, '#4a3c88'], [0.5, '#b484c0'], [1, '#ffd0b8']]), { fade: 1 });
  if (to === 'woods') { for (const [x, w, c] of [[-26, 9, '#4c9084'], [20, 12, '#4c9084'], [-6, 6, '#8cc8a0'], [34, 8, '#387c78']]) P.stroke([[x, 6], [x + 2, -124]], c, w, { clip: b }); for (const [x, y, r] of [[-20, -100, 22], [16, -106, 24], [36, -84, 14], [-38, -80, 14]]) P.detail(ell(x, y, r, r * 0.7), '#2e7868', { clip: b }); P.detail(ell(0, 5, 50, 13), '#58b088', { clip: b }); } else { for (const [x, h, w] of [[-30, 76, 13], [-8, 46, 11], [24, 88, 15]]) { P.detail(rect(x - w / 2, -h, w, h + 4), '#8c6ca8', { clip: b }); P.detail(rect(x - w / 2 - 2, -h, w + 4, 5), '#a888bc', { clip: b }); P.detail(rect(x - w / 2, -h, 3, h), '#c8a4cc', { clip: b }); } P.detail(poly(cr([[-34, -74], [-20, -92], [-4, -88], [-10, -80], [-22, -82]], true, 4)), '#8c6ca8', { clip: b }); P.detail(ell(0, 5, 50, 12), '#7c6498', { clip: b }); }
  P.stroke(cr([[-42, 3], [-41, -50], [-34, -92], [0, -120], [34, -92], [41, -50], [42, 3]], false, 5), rgba(INK, 0.4), 8, { clip: b, blur: 3 });
}, O);
export const wayname = (text) => piece(`lo:wayname:${text}`, [-text.length * 5.4 - 34, -20, text.length * 5.4 + 34, 18], (P) => { leafFor(P, text, 0, 0, 12); }, O);
// the ring up on the Starchime, for the road to the stars: (0, 0) its foot on the landing
export const starring = () => piece('lo:starring', [-48, -96, 48, 4], (P) => {
  const hole = P.detail(ell(0, -44, 33, 40), lin(0, -84, 0, -4, [[0, '#141a4c'], [0.6, '#3a3c90'], [1, '#8c78c8']]));
  for (let k = 0; k < 22; k++) P.detail(ell(-30 + 60 * hash(k * 1.7), -80 + 66 * hash(k * 2.9), 0.7 + hash(k), 0.7 + hash(k)), rgba('#fff8d8', 0.5 + 0.5 * hash(k * 5)), { clip: hole });
  for (const [x, y, w, h] of [[-12, -4, 18, 14], [16, -4, 28, 8]]) P.detail(ell(x, y, w, h), '#4c4490', { clip: hole }); P.detail(ell(-12, -18, 9, 8), '#d8d0f4', { clip: hole }); P.stroke([[-12, -18], [-3, -27]], '#d8d0f4', 3, { clip: hole });
  const ring = Array.from({ length: 41 }, (_, i) => { const q = (i / 40) * TAU + Math.PI / 2; return [Math.cos(q) * 34.6, -44 + Math.sin(q) * 41]; });
  P.stroke(ring, ownLine(SILVER[2]), 8.7); P.stroke(ring, SILVER[2], 7); P.stroke(ring.map(([x, y]) => [x - 1, y - 1]), SILVER[0], 2.2);
  for (let k = 0; k < 8; k++) { const q = (k / 8) * TAU - Math.PI / 2; const [cx, cy] = [Math.cos(q) * 34.6, -44 + Math.sin(q) * 41]; if (cy > -8) continue; const s = Array.from({ length: 10 }, (_, i) => { const e = -Math.PI / 2 + (i / 10) * TAU; const r = i % 2 ? 3.6 : 7.8; return [cx + Math.cos(e) * r, cy + Math.sin(e) * r]; }); P.add(poly(s), k % 2 ? GOLD[1] : GOLD[0], true, ink(1.8)); P.detail(ell(cx - 1, cy - 1, 1.6, 1.6), '#ffffff'); }
  for (const x of [-18, 18]) P.add(soft(x - 8, -7, 16, 10, 3), SILVER[3], true, ink(1.9));
}, O);
export const townPieces = () => [countboard(), yuzuhouse(), yuzudoor(0), yuzudoor(1), yuzudoor(2), foxtail(), nimshop(), nimsign(), uphouse(), stillup(), peg(), partyboard(), note(0), note(1), note(2), note(3), dial(), stove(), spoon(), bench(), tool(0), tool(1), tool(2), capsule(), towername(), hat(), hattip(), can(), celestehouse(), quilt(), scope(), rack(), twotrees(), through('woods'), through('ruins'), starring(), ...Array.from({ length: 8 }, (_, k) => rune(k, false)), ...Array.from({ length: 8 }, (_, k) => rune(k, true)), ...[0, 1, 2, 3].flatMap((k) => [runestone(k, false), runestone(k, true)]), ...Array.from({ length: 9 }, (_, k) => countnum(13 + k))];
