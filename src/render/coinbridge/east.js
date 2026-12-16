// The east half of Coinbridge: the Gilded Kettle (an inn in a kettle), the town's stove, the workshop with its coin press,
// the Adventurers' Guild and its tea corner and yard, the tower nobody paid for, and the notice at the end of the road.
// Each stands on (0, 0), lit from the upper left.
import { TAU, piece, cr, poly, ell, lin, rad, rgba, mixHex, lerp, ribbon } from '../bossart/kit.js';
import { INK, STONE, DUSK, COPPER, PATINA, GOLD, SILVER, BRONZE, MITHRIL, WOOD, IRON, PLASTER, hash, rect, soft, smooth, ashlar, wall, course, voussoirs, coin, archface, coinWord, stack, beam, planksDown, pane, bolt } from './paint.js';

const SNUG = 30;

// ---------- the Gilded Kettle ----------
export const KETTLE = { spout: [-127, -143], door: [0, -60], windows: [[-58, -54], [58, -54]] };
// the whole pot, `h` up to its shoulder where the lid sits
export const kettle = (h) => piece(`cb:kettle:${h}`, [-146, -h - 8, 128, SNUG], (P) => {
  const G = ['#fff6c0', '#ffce58', '#ec9c38', '#b4602c', '#5a2c28'];
  // the spout to the west, the handle to the east, both behind the belly
  const sp = P.add(poly(ribbon(cr([[-76, -52], [-102, -66], [-108, -96], [-116, -124], [-130, -140]], false, 7), (u) => 17 - 8.5 * u, { n: 1 })), lin(-130, 0, -80, 0, [[0, G[0]], [0.4, G[1]], [1, G[2]]]), true, { lw: 2.5, lc: G[4] });
  P.stroke(cr([[-92, -70], [-101, -84], [-106, -104], [-116, -126]], false, 5), rgba('#ffffff', 0.65), 3, { clip: sp });
  P.add(ell(-128, -142, 11, 5, -0.75), '#7a3c30', true, { lw: 2, lc: G[4] });
  const hd = cr([[74, -134], [102, -140], [114, -112], [108, -78], [86, -56]], false, 8);
  P.add(poly(ribbon(hd, () => 6.4, { n: 1 })), lin(0, -140, 0, -56, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lw: 2.3, lc: WOOD[4] });
  P.stroke(hd.slice(2, -6).map(([x, y]) => [x - 2, y - 1]), rgba(WOOD[0], 0.7), 1.8);
  // the belly
  const b = P.add(smooth([[-50, -h + 2], [50, -h + 2], [80, -h + 28], [99, -92], [101, -56], [88, -20], [74, -6], [-74, -6], [-88, -20], [-101, -56], [-99, -92], [-80, -h + 28]], 7), rad(-38, -118, 190, [[0, G[0]], [0.22, mixHex(G[1], G[0], 0.3)], [0.5, G[1]], [0.78, G[2]], [1, G[3]]]), true, { lw: 2.7, lc: G[4] });
  P.detail(smooth([[-84, -110], [-70, -132], [-50, -146], [-44, -140], [-62, -124], [-74, -100], [-80, -84], [-88, -90]], 5), rgba('#ffffff', 0.6), { clip: b, blur: 1 });
  // beaten all over with a little hammer
  for (let k = 0; k < 46; k++) {
    const a = hash(k * 1.3) * TAU;
    const q = Math.sqrt(hash(k * 2.7));
    const [x, y] = [Math.cos(a) * q * 92, -80 + Math.sin(a) * q * 66];
    P.stroke(cr([[x - 4, y], [x, y + 1.8], [x + 4, y]], false, 3), rgba(k % 2 ? G[3] : G[0], 0.4), 1.2, { clip: b });
  }
  P.detail(rect(-110, -30, 220, 40), lin(0, -30, 0, 0, [[0, rgba('#7a3438', 0)], [1, rgba('#7a3438', 0.5)]]), { clip: b });
  // the hearth it sits on
  const s = poly([[-84, -10], [84, -10], [90, SNUG], [-90, SNUG]]);
  wall(P, s, [-90, -10, 90, SNUG], { seed: 61, h: 12, w: 22 });
  course(P, -92, -13, 184, 7);
  // round windows, then the door between them
  for (const [x, y] of KETTLE.windows) {
    P.add(ell(x, y, 19, 19), lin(x - 18, y - 18, x + 18, y + 18, [[0, G[0]], [0.5, G[2]], [1, G[3]]]), true, { lw: 2, lc: G[4] });
    const g = P.add(ell(x, y, 14.4, 14.4), rad(x, y + 4, 17, [[0, '#fff6c8'], [0.6, '#ffc860'], [1, '#d07840']]), true, { lw: 1.4, lc: G[4] });
    P.stroke([[x, y - 15], [x, y + 15]], rgba(INK, 0.75), 1.7, { clip: g });
    P.stroke([[x - 15, y], [x + 15, y]], rgba(INK, 0.75), 1.7, { clip: g });
    // somebody's mug on the sill
    P.detail(soft(x + 3, y + 7, 6, 7, 1.4), '#c8586c', { clip: g });
    P.stroke(cr([[x - 10, y - 4], [x - 7, y - 10], [x - 2, y - 12.4]], false, 3), rgba('#ffffff', 0.9), 1.8, { clip: g });
  }
  const d = new Path2D();
  d.moveTo(-20, SNUG);
  d.lineTo(-20, -40);
  d.arc(0, -40, 20, Math.PI, 0);
  d.lineTo(20, SNUG);
  d.closePath();
  voussoirs(P, 0, -40, 21, 8, 9, { seed: 14 });
  for (const q of [-1, 1]) P.add(rect(q * 25 - 4.4, -40, 8.8, 40 + SNUG), q < 0 ? STONE[1] : STONE[2], true, { lw: 1.5, lc: STONE[4] });
  P.add(d, WOOD[1], true, { lw: 1.9, lc: WOOD[4] });
  planksDown(P, d, -20, -62, 20, SNUG, 8, WOOD, 3);
  for (const y of [-44, -14]) P.detail(rect(-20, y, 26, 4), IRON[2], { clip: d });
  const w = P.add(ell(0, -32, 7.4, 7.4), '#ffe090', true, { lw: 1.6, lc: IRON[4] });
  P.stroke([[0, -40], [0, -24]], IRON[4], 1.2, { clip: w });
  P.stroke([[-8, -32], [8, -32]], IRON[4], 1.2, { clip: w });
  P.add(ell(13, -20, 2.2, 2.2), GOLD[1], true, { lw: 1.1, lc: GOLD[4] });
  // the name, on a band riveted round the belly
  const n = P.add(poly([...cr([[-96, -112], [0, -106], [96, -112]], false, 8), ...cr([[98, -90], [0, -84], [-98, -90]], false, 8)]), lin(0, -112, 0, -84, [[0, PLASTER.teal[3]], [1, PLASTER.teal[4]]]), true, { lw: 1.9, lc: PLASTER.teal[4], clip: b, lineClip: b });
  P.stroke(cr([[-94, -109.6], [0, -103.6], [94, -109.6]], false, 8), rgba('#ffffff', 0.5), 1.3, { clip: n });
  coinWord(P, 'GILDED KETTLE', 0, -95.5, 6.5, { seed: 6, bow: -3.4, jig: 0.4 });
  // the shoulder: a rolled rim for the lid
  P.add(soft(-60, -h - 1, 120, 10, 5), lin(0, -h, 0, -h + 10, [[0, G[0]], [0.5, G[1]], [1, G[3]]]), true, { lw: 2.1, lc: G[4] });
}, { out: INK });
// its lid, `w` across: (0, 0) the flat you stand on, which is a tray somebody soldered to the knob
export const lid = (w) => piece(`cb:lid:${w}`, [-w / 2 - 8, -6, w / 2 + 8, 20], (P) => {
  const G = ['#fff6c0', '#ffce58', '#ec9c38', '#b4602c', '#5a2c28'];
  const W = w / 2;
  P.add(smooth([[-W + 6, 14], [-W + 16, 6], [-14, 2], [14, 2], [W - 16, 6], [W - 6, 14], [W - 10, 17], [-W + 10, 17]], 5), lin(-W, 0, W, 0, [[0, G[0]], [0.3, G[1]], [1, G[3]]]), true, { lw: 2.1, lc: G[4] });
  P.add(soft(-W, -1, w, 6, 2.6), lin(0, -1, 0, 5, [[0, COPPER[0]], [0.5, COPPER[1]], [1, COPPER[2]]]), true, { lw: 2, lc: COPPER[4] });
  P.stroke([[-W + 4, 0.8], [W - 8, 0.8]], rgba('#ffffff', 0.7), 1.2);
}, { out: INK });
// The inn's sign: a cup and saucer big enough to sit in, out on a scrolled iron arm. (0, 0) the saucer's west end, `w` wide;
// the arm goes back to the kettle's shoulder at (tx, ty)
export const teasign = (w, tx, ty) => piece(`cb:teasign:${w}:${tx}:${ty}`, [-8, -46, Math.max(w + 8, tx + 10), Math.max(30, ty + 10)], (P) => {
  const arm = cr([[tx, ty], [tx - 10, ty * 0.55], [w * 0.8, 22], [w * 0.36, 12]], false, 8);
  P.add(poly(ribbon(arm, () => 3.4, { n: 1 })), IRON[2], true, { lw: 1.9, lc: IRON[4] });
  P.stroke(arm.map(([x, y]) => [x - 1, y - 1]), rgba(IRON[0], 0.7), 1.2);
  const curl = [];
  for (let k = 0; k <= 20; k++) curl.push([w * 0.86 + 4 + Math.cos(k * 0.36) * (13 - k * 0.5), 36 + Math.sin(k * 0.36) * (13 - k * 0.5)]);
  P.stroke(curl, IRON[4], 4.2);
  P.stroke(curl, IRON[1], 2);
  // the cup, behind you
  const c = P.add(poly([...cr([[w * 0.22, -34], [w * 0.5, -32], [w * 0.78, -34]], false, 4), ...cr([[w * 0.76, -18], [w * 0.66, -5], [w * 0.58, 1], [w * 0.42, 1], [w * 0.34, -5], [w * 0.24, -18]], false, 4)]), lin(w * 0.2, 0, w * 0.8, 0, [[0, '#ffffff'], [0.4, '#fff2e0'], [1, '#e0b8b0']]), true, { lw: 2.1, lc: '#6a3448' });
  P.stroke(cr([[w * 0.25, -20], [w * 0.4, -16], [w * 0.5, -20], [w * 0.6, -16], [w * 0.75, -20]], false, 4), '#e0687c', 2.4, { clip: c });
  P.add(ell(w * 0.5, -34, w * 0.28, 4.4), lin(0, -38, 0, -30, [[0, '#e0a890'], [1, '#fff0dc']]), true, { lw: 1.6, lc: '#6a3448' });
  P.detail(ell(w * 0.5, -33.4, w * 0.24, 2.8), '#a85c34');
  P.items.push({ path: ell(w * 0.83, -20, 7.6, 8.4), line: false, strokeOnly: '#6a3448', slw: 6 });
  P.items.push({ path: ell(w * 0.83, -20, 7.6, 8.4), line: false, strokeOnly: '#fff2e0', slw: 2.8 });
  // the saucer
  const s = P.add(poly([...cr([[0, 0], [w * 0.5, 1], [w, 0]], false, 3), ...cr([[w * 0.86, 8], [w * 0.64, 12], [w * 0.36, 12], [w * 0.14, 8]], false, 4)]), lin(0, 0, w, 0, [[0, '#ffffff'], [0.5, '#fff2e0'], [1, '#e0b8b0']]), true, { lw: 2.1, lc: '#6a3448' });
  P.stroke(cr([[w * 0.1, 5], [w * 0.5, 8], [w * 0.9, 5]], false, 4), '#e0687c', 2, { clip: s });
}, { out: INK });

// ---------- the stove ----------
// An old safe nobody had the key to: somebody lit a fire in it. (0, 0) its foot
export const STOVE = { fire: [-3, -18], pan: -44, flue: [23, -92] };
export const stove = () => piece('cb:stove', [-42, -100, 42, SNUG], (P) => {
  P.add(poly([[17, -40], [18, -84], [28, -84], [29, -40]]), lin(17, 0, 29, 0, [[0, IRON[0]], [0.4, IRON[1]], [1, IRON[3]]]), true, { lw: 1.9, lc: IRON[4] });
  P.add(poly([[13, -84], [23, -94], [33, -84]]), PATINA[1], true, { lw: 1.7, lc: PATINA[4] });
  for (const y of [-74, -60]) P.add(soft(15, y, 16, 4, 1.4), GOLD[1], true, { lw: 1.2, lc: GOLD[4] });
  const b = P.add(soft(-32, -42, 64, 42 + SNUG, 5), lin(-32, 0, 32, 0, [[0, '#8c94b8'], [0.35, '#616a94'], [1, '#383c64']]), true, { lw: 2.4, lc: IRON[4] });
  for (const x of [-27, 27]) for (const y of [-36, -22, -7]) bolt(P, x, y, 1.8, IRON);
  P.add(soft(-36, -47, 72, 7, 2.4), lin(0, -47, 0, -40, [[0, IRON[0]], [1, IRON[2]]]), true, { lw: 1.9, lc: IRON[4] });
  // the round door, hanging open on the fire
  P.add(ell(-3, -19, 18, 18), lin(-18, -36, 14, -2, [[0, GOLD[0]], [0.5, GOLD[2]], [1, GOLD[3]]]), true, { lw: 2, lc: GOLD[4] });
  P.add(ell(-3, -19, 13.6, 13.6), '#3c1420', true, { lw: 1.5, lc: GOLD[4] });
  P.add(ell(22, -14, 4.4, 4.4), GOLD[1], true, { lw: 1.4, lc: GOLD[4] });
  for (let k = 0; k < 3; k++) P.stroke([[22, -14], [22 + Math.cos(k * 2.1 + 0.5) * 6.6, -14 + Math.sin(k * 2.1 + 0.5) * 6.6]], GOLD[3], 1.8);
  void b;
}, { out: INK });
export const skillet = () => piece('cb:skillet', [-38, -16, 22, 6], (P) => {
  beam(P, [[-17, -3], [-34, -8]], 5, WOOD, { grain: false });
  P.add(poly(cr([[-19, -7], [19, -7], [16, 1], [-16, 1]], true, 3)), lin(-18, 0, 18, 0, [[0, IRON[1]], [1, IRON[3]]]), true, { lw: 1.9, lc: IRON[4] });
  P.add(ell(0, -7, 18.4, 3.4), '#5c3448', true, { lw: 1.6, lc: IRON[4] });
  for (const [x, c] of [[-9, '#ffd870'], [0, '#f09a54'], [9, '#ffd870']]) P.add(ell(x, -8, 5, 2.6), lin(0, -11, 0, -5, [[0, '#fff2b8'], [1, c]]), true, { lw: 1.1, lc: '#7a3430' });
}, { out: INK });

// ---------- the workshop ----------
// The old mint: a press on the ground floor, two crooked storeys over it, `h` up to the flat roof. (0, 0) its foot
export const SHOP = { anvil: [-24, -21], press: [26, -62], blank: [26, -17] };
export const workshop = (h) => piece(`cb:workshop:${h}`, [-74, -h - 8, 74, SNUG], (P) => {
  const C = PLASTER.teal;
  // the open floor
  P.add(rect(-58, -78, 116, 78 + SNUG), lin(0, -78, 0, 4, [[0, '#3c2844'], [1, '#6e4454']]), true, { lw: 2.3, lc: INK });
  for (const [x, l] of [[-44, 13], [-35, 18], [-26, 11], [-17, 16]]) {
    P.stroke([[x, -62], [x, -62 + l]], WOOD[1], 2.4);
    P.add(soft(x - 3.4, -66 + l, 6.8, 5, 1), IRON[1], true, { lw: 1.1, lc: IRON[4] });
  }
  P.stroke([[-50, -63], [-11, -63]], WOOD[2], 3);
  // the press: a frame, a screw (its arm swings: index.js), coins piling up in a tub
  const f = P.add(poly([[8, SNUG], [8, -44], [14, -54], [38, -54], [44, -44], [44, SNUG], [36, SNUG], [36, -42], [16, -42], [16, SNUG]]), lin(8, 0, 44, 0, [[0, IRON[0]], [0.4, IRON[1]], [1, IRON[3]]]), true, { lw: 1.9, lc: IRON[4] });
  void f;
  P.add(soft(12, -16, 28, 16 + SNUG, 2), lin(12, 0, 40, 0, [[0, IRON[1]], [1, IRON[3]]]), true, { lw: 1.8, lc: IRON[4] });
  // the anvil on its block
  const k0 = P.add(poly([[-38, -12], [-10, -12], [-8, SNUG], [-40, SNUG]]), WOOD[1], true, { lw: 1.8, lc: WOOD[4] });
  for (const x of [-32, -24, -16]) P.stroke([[x, -12], [x, SNUG]], rgba(WOOD[3], 0.6), 1.2, { clip: k0 });
  P.add(poly(cr([[-44, -21], [-34, -22], [-9, -22], [-9, -17], [-17, -15], [-17, -12], [-32, -12], [-32, -15], [-40, -17]], true, 3)), lin(0, -22, 0, -12, [[0, IRON[0]], [0.4, IRON[1]], [1, IRON[3]]]), true, { lw: 1.8, lc: IRON[4] });
  for (const s of [-1, 1]) beam(P, [[s * 55, SNUG], [s * 55, -80]], 9, WOOD, { lw: 1.9, seed: s });
  // the storeys
  const s1 = P.add(poly([[-60, -78], [60, -78], [63, -152], [-57, -152]]), lin(-60, 0, 60, 0, [[0, mixHex(C[1], C[0], 0.5)], [0.4, C[1]], [1, mixHex(C[1], C[2], 0.8)]]), true, { lw: 2.3, lc: C[4] });
  const s2 = P.add(poly([[-60, -152], [66, -152], [60, -h + 8], [-62, -h + 8]]), lin(-60, 0, 60, 0, [[0, mixHex(C[1], C[0], 0.6)], [0.4, mixHex(C[1], C[0], 0.2)], [1, mixHex(C[1], C[2], 0.7)]]), true, { lw: 2.3, lc: C[4] });
  for (const [a, b, c] of [[[-56, -80], [-34, -148], s1], [[57, -80], [38, -148], s1], [[-56, -154], [-38, -h + 10], s2], [[60, -154], [40, -h + 10], s2]]) beam(P, [a, b], 5, WOOD, { lw: 1.3, grain: false, seed: c ? 1 : 2 });
  beam(P, [[-63, -78], [64, -78]], 7.6, WOOD, { lw: 1.8 });
  beam(P, [[-62, -152], [69, -152]], 7, WOOD, { lw: 1.8 });
  for (const x of [-16, 16]) pane(P, x + 2, -100, 19, 34, { arch: false, C: WOOD, seed: 2 });
  pane(P, 0, -168, 34, 36, { arch: true, C: WOOD, seed: 5 });
  // the sign of the trade: a hammer and a blank, over the open floor
  coin(P, 0, -78, 11, { C: BRONZE, lw: 1.7, mill: true });
  beam(P, [[-5, -73], [5, -83]], 3, WOOD, { lw: 1.1, grain: false });
  P.add(poly([[1, -86], [6, -90], [11, -85], [6, -81]]), IRON[1], true, { lw: 1.2, lc: IRON[4] });
  course(P, -62, -h, 124, 8, WOOD);
  for (let k = 0; k < 8; k++) P.add(soft(-57 + k * 15.4, -h + 8, 7, 6, 1), WOOD[2], true, { lw: 1.2, lc: WOOD[4] });
}, { out: INK });
// the press's arm, two brass balls on it, and its screw: (0, 0) the top of the frame
export const pressarm = () => piece('cb:pressarm', [-30, -12, 30, 14], (P) => {
  beam(P, [[-24, 0], [24, 0]], 4.4, IRON, { grain: false });
  for (const s of [-1, 1]) P.add(ell(s * 24, 0, 5.4, 5.4), rad(s * 24 - 2, -2, 7, [[0, GOLD[0]], [0.5, GOLD[1]], [1, GOLD[3]]]), true, { lw: 1.5, lc: GOLD[4] });
  P.add(soft(-4, -6, 8, 18, 2), IRON[1], true, { lw: 1.5, lc: IRON[4] });
}, { out: INK });

// ---------- the Adventurers' Guild ----------
export const GUILD = { medals: [-72, -24, 24, 72], hook: -196, door: 78, lamps: [-44, 44] };
// what was to be the middle tower of the bridge: `w` across, `h` up to its battlement
export const guild = (w, h) => piece(`cb:guild:${w}:${h}`, [-w / 2 - 12, -h - 22, w / 2 + 12, SNUG], (P) => {
  const W = w / 2;
  const s = poly([[-W + 6, -h + 8], [W - 6, -h + 8], [W, -20], [W, SNUG], [-W, SNUG], [-W, -20]]);
  wall(P, s, [-W, -h + 8, W, SNUG], { seed: 71, h: 19, w: 38, lw: 2.6, side: 0.42 });
  // big corner stones, proud of the wall
  for (const q of [-1, 1]) for (let y = -h + 22, k = 0; y < 12; y += 20, k++) {
    const l = k % 2 ? 17 : 24;
    const x = q * (W - 5 + 5 * ((y + h) / h));
    P.add(soft(q < 0 ? x : x - l, y, l, 19, 1.6), mixHex(STONE[1], q < 0 ? STONE[0] : STONE[2], 0.4 + 0.3 * hash(k + q)), true, { lw: 1.5, lc: STONE[4] });
  }
  course(P, -W - 4, -h, w + 8, 11);
  for (let k = 0; k < Math.floor(w / 20); k++) P.add(soft(-W + 5 + k * 20, -h + 11, 11, 9, 1.5), lin(0, -h + 11, 0, -h + 20, [[0, STONE[2]], [1, STONE[3]]]), true, { lw: 1.4, lc: STONE[4] });
  // four niches, one to a rank, a ring of darker stone round where each medal hangs
  for (const x of GUILD.medals) {
    P.add(ell(x, GUILD.hook + 25, 22, 22), lin(x - 20, GUILD.hook, x + 20, GUILD.hook + 48, [[0, STONE[3]], [1, STONE[2]]]), true, { lw: 1.7, lc: STONE[4] });
    P.add(soft(x - 3, GUILD.hook - 2, 6, 6, 1.4), IRON[2], true, { lw: 1.2, lc: IRON[4] });
  }
  for (const x of [-74, 74]) pane(P, x, -44, 20, 38, { seed: 3 });
  // the door: oak and iron, two leaves, one left ajar on the firelight
  const d = new Path2D();
  d.moveTo(-26, SNUG);
  d.lineTo(-26, -52);
  d.arc(0, -52, 26, Math.PI, 0);
  d.lineTo(26, SNUG);
  d.closePath();
  voussoirs(P, 0, -52, 27, 13, 11, { seed: 17 });
  for (const q of [-1, 1]) for (let y = -52, k = 0; y < 14; y += 17, k++) P.add(soft(q < 0 ? -40 : 27, y, 13, 16.4, 1.4), mixHex(STONE[1], STONE[2], 0.2 + 0.5 * hash(k + q * 3)), true, { lw: 1.4, lc: STONE[4] });
  P.add(d, lin(0, -78, 0, 0, [[0, '#8a3c38'], [0.5, '#f09a48'], [1, '#ffd888']]), true, { lw: 2.1, lc: WOOD[4] });
  for (const [a, b] of [[-26, -1], [9, 26]]) {
    const l = P.detail(rect(a, -80, b - a, 80 + SNUG), WOOD[1], { clip: d });
    planksDown(P, [d, l], a, -80, b, SNUG, 8.4, WOOD, a);
    P.stroke([[b, -80], [b, SNUG]], WOOD[4], 1.8, { clip: d });
    P.stroke([[a, -80], [a, SNUG]], WOOD[4], 1.8, { clip: d });
    for (const y of [-56, -20]) P.detail(rect(a, y, b - a, 5), IRON[2], { clip: d });
    for (const y of [-53.5, -17.5]) for (let x = a + 4; x < b - 2; x += 7) P.detail(ell(x, y, 1.2, 1.2), IRON[0], { clip: d });
  }
  P.items.push({ path: ell(-7, -36, 4, 4), line: false, strokeOnly: IRON[4], slw: 3.2 });
  P.items.push({ path: ell(-7, -36, 4, 4), line: false, strokeOnly: GOLD[1], slw: 1.5 });
  // the word
  const b = P.add(soft(-60, -136, 120, 26, 4), lin(0, -136, 0, -110, [[0, '#8c9ce0'], [0.3, '#5c6cbc'], [1, '#38448c']]), true, { lw: 2, lc: '#1e244c' });
  P.stroke([[-56, -133.4], [56, -133.4]], rgba('#ffffff', 0.5), 1.4, { clip: b });
  coinWord(P, 'GUILD', 0, -123, 9.4, { seed: 9, C: SILVER });
  for (const s2 of [-1, 1]) P.detail(poly([[s2 * 50, -130], [s2 * 56, -123], [s2 * 50, -116], [s2 * 46, -123]]), GOLD[1]);
}, { out: INK });
// a rank's medal on its ribbon: 0 Copper, 1 Silver, 2 Gold, 3 Mithril. (0, 0) the hook
export const medal = (k) => piece(`cb:medal:${k}`, [-20, -4, 20, 46], (P) => {
  const C = [BRONZE, SILVER, GOLD, MITHRIL][k];
  P.add(poly([[-6, 0], [6, 0], [4.4, 13], [-4.4, 13]]), ['#d8687c', '#6c8cdc', '#58b08c', '#a878e0'][k], true, { lw: 1.4, lc: INK });
  coin(P, 0, 26, 15.4, { C, lw: 2, face: (Q, x, y, r, clip) => {
    // one star for each step up
    for (let j = 0; j <= k; j++) {
      const a = k ? (j / (k + 1)) * TAU - Math.PI / 2 : 0;
      const [cx, cy] = [x + (k ? Math.cos(a) * r * 0.36 : 0), y + (k ? Math.sin(a) * r * 0.36 : 0)];
      const R = k ? r * 0.25 : r * 0.42;
      const p = [];
      for (let i = 0; i < 10; i++) p.push([cx + Math.sin((i / 10) * TAU) * R * (i % 2 ? 0.46 : 1), cy - Math.cos((i / 10) * TAU) * R * (i % 2 ? 0.46 : 1)]);
      Q.detail(poly(p), C[3], { clip });
    }
  } });
}, { out: INK });
// the tea corner: a table, a pot that's always on, two stools
export const teacorner = () => piece('cb:teacorner', [-40, -36, 40, SNUG], (P) => {
  for (const x of [-29, 29]) {
    for (const q of [-4, 4]) P.stroke([[x + q * 0.6, -9], [x + q, SNUG]], WOOD[4], 4);
    for (const q of [-4, 4]) P.stroke([[x + q * 0.6, -9], [x + q, SNUG]], WOOD[2], 2);
    P.add(soft(x - 8, -13, 16, 5, 2), PLASTER.wine[1], true, { lw: 1.5, lc: PLASTER.wine[4] });
  }
  for (const x of [-11, 11]) beam(P, [[x, -17], [x * 1.2, SNUG]], 4.4, WOOD, { lw: 1.5, grain: false });
  P.add(soft(-18, -21, 36, 5, 2), lin(0, -21, 0, -16, [[0, WOOD[0]], [1, WOOD[1]]]), true, { lw: 1.7, lc: WOOD[4] });
  P.add(poly(ribbon(cr([[3, -25], [10, -27], [13, -33]], false, 4), () => 1.8, { n: 1 })), '#5c7cc0', true, { lw: 1.4, lc: '#1e2a5c' });
  P.add(smooth([[-7, -22], [-8, -29], [-3, -33], [3, -33], [8, -29], [7, -22]], 5), lin(-8, 0, 8, 0, [[0, '#d0e4ff'], [0.5, '#84a8e4'], [1, '#4c6cb4']]), true, { lw: 1.7, lc: '#1e2a5c' });
  P.add(ell(0, -33.6, 2, 1.6), GOLD[1], true, { lw: 1, lc: GOLD[4] });
  for (const x of [-13, 14]) P.add(soft(x - 2.6, -26, 5.2, 5, 1.4), '#fff4e4', true, { lw: 1.2, lc: '#6a3448' });
}, { out: INK });
// the yard's straw man, a coin for a bull's-eye; (0, 0) the foot of his post
export const dummy = () => piece('cb:dummy', [-24, -62, 24, SNUG], (P) => {
  beam(P, [[0, SNUG], [0, -50]], 5.4, WOOD);
  beam(P, [[-19, -36], [19, -37]], 5, WOOD, { seed: 3 });
  const b = P.add(smooth([[-11, -42], [11, -42], [13, -26], [9, -11], [-9, -11], [-13, -26]], 5), lin(-12, 0, 12, 0, [[0, '#fff0b0'], [0.5, '#f0c860'], [1, '#c08c40']]), true, { lw: 1.9, lc: '#6a4428' });
  for (let k = 0; k < 7; k++) P.stroke([[-9 + k * 3, -40], [-8 + k * 2.6, -13]], rgba('#8a5c30', 0.45), 1.1, { clip: b });
  P.stroke([[-12, -19], [12, -19]], '#b0584c', 2.6, { clip: b });
  coin(P, 0, -29, 7, { C: BRONZE, lw: 1.5, face: archface(BRONZE), mill: false });
  P.add(smooth([[-8, -46], [-9, -54], [0, -59], [9, -54], [8, -46], [0, -43]], 5), '#f4d078', true, { lw: 1.8, lc: '#6a4428' });
  for (const s of [-1, 1]) P.stroke([[s * 3.4 - 1.4, -52.4], [s * 3.4 + 1.4, -49.6]], '#6a4428', 1.4), P.stroke([[s * 3.4 + 1.4, -52.4], [s * 3.4 - 1.4, -49.6]], '#6a4428', 1.4);
  P.add(ell(0, -58, 11, 3.4), IRON[1], true, { lw: 1.5, lc: IRON[4] });
  P.add(poly(cr([[-6, -59], [-4, -62], [4, -62], [6, -59]], true, 3)), IRON[1], true, { lw: 1.4, lc: IRON[4] });
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) P.stroke([[s * 18, -36.5], [s * (23 - k), -40 + k * 3.4]], '#f0c860', 1.8);
}, { out: INK });
// A shelf `w` long on the workshop's wall (its east end), (0, 0) its west end: three buns and a loaf, over the warm pipe
export const bunshelf = (w) => piece(`cb:bunshelf:${w}`, [-8, -18, w + 6, 44], (P) => {
  beam(P, [[w - 2, 38], [w * 0.3, 7]], 5.4, WOOD, { lw: 1.7, seed: 3 });
  P.add(soft(w - 6, 30, 9, 14, 2), IRON[1], true, { lw: 1.6, lc: IRON[4] });
  const bun = (x, r, h, loaf) => {
    const b = P.add(smooth([[x - r, 1], [x - r - 0.6, -h * 0.5], [x - r * 0.5, -h], [x + r * 0.5, -h], [x + r + 0.6, -h * 0.5], [x + r, 1]], 5), lin(0, -h, 0, 1, [[0, '#ffe2a0'], [0.45, '#f0b060'], [1, '#c47c44']]), true, { lw: 1.6, lc: '#5e3230' });
    if (loaf) for (const q of [-0.5, 0, 0.5]) P.stroke(cr([[x + q * r - 2, -h * 0.5], [x + q * r + 2, -h * 0.92]], false, 2), '#fff2cc', 1.9, { clip: b });
    else P.stroke(cr([[x - r * 0.5, -h * 0.62], [x - r * 0.1, -h * 0.84]], false, 3), '#fff8dc', 1.5, { clip: b });
  };
  bun(13, 7, 9);
  bun(30, 7, 10);
  bun(47, 7, 9);
  bun(w - 27, 13, 11, true);
  beam(P, [[-4, 3.4], [w + 2, 3.4]], 7, WOOD, { lw: 1.8, seed: 9 });
}, { out: INK });
// the plank way's planks, one at a time
export const plank = (k) => piece(`cb:plank:${k}`, [-7, -3, 7, 8], (P) => {
  const b = P.add(soft(-5.6, -0.6, 11.2, 6.4, 1.2), lin(0, 0, 0, 6, [[0, mixHex(WOOD[1], WOOD[0], 0.6)], [1, k ? WOOD[2] : WOOD[1]]]), true, { lw: 1.6, lc: WOOD[4] });
  P.stroke([[-4.6, 0.8], [4, 0.8]], rgba('#fff0d0', 0.6), 1.1, { clip: b });
}, { out: INK });

// ---------- the tower they never built ----------
// As far as the money went: a stump, its top left in steps. (0, 0) the street, `h` the scaffold's top floor
export const stump = (h) => piece(`cb:stump:${h}`, [-72, -h - 8, 72, SNUG], (P) => {
  const H = h * 0.82;
  const s = poly([[-52, SNUG], [-52, -H * 0.62], [-38, -H * 0.62], [-38, -H * 0.76], [-22, -H * 0.76], [-22, -H], [4, -H], [4, -H * 0.9], [20, -H * 0.9], [20, -H * 0.7], [38, -H * 0.7], [38, -H * 0.5], [54, -H * 0.5], [54, SNUG]]);
  wall(P, s, [-54, -H, 54, SNUG], { seed: 81, h: 17, w: 32, lw: 2.3, side: 0.4, C: [STONE[1], mixHex(STONE[1], STONE[2], 0.55), DUSK[1], DUSK[2], STONE[4]] });
  // the mortar still has trowels in it. Grass has come up in the top course
  for (const [x, y] of [[-30, -H * 0.76], [-12, -H], [12, -H * 0.9], [46, -H * 0.5]]) for (let k = 0; k < 3; k++) P.stroke(cr([[x + k * 3, y], [x + k * 3 + (k - 1) * 2, y - 6], [x + k * 3 + (k - 1) * 5, y - 10]], false, 3), k % 2 ? '#94cc8a' : '#6cae7a', 2);
  // an arch begun on nothing
  voussoirs(P, 0, -30, 24, 12, 11, { seed: 4 });
  const d = new Path2D();
  d.moveTo(-23, SNUG);
  d.lineTo(-23, -30);
  d.arc(0, -30, 23, Math.PI, 0);
  d.lineTo(23, SNUG);
  d.closePath();
  P.add(d, lin(0, -54, 0, 0, [[0, DUSK[4]], [1, DUSK[3]]]), true, { lw: 1.8, lc: STONE[4] });
  ashlar(P, d, [-24, -56, 24, SNUG], { C: DUSK, seed: 6, h: 15, w: 22, k: 0.7 });
}, { out: INK });
// the scaffold round it: poles from the top floor down to the street and the boards of each floor (its map's ledges, as
// [x0, x1, up] from the foot)
export const scaffold = (floors) => piece(`cb:scaffold:${JSON.stringify(floors)}`, [Math.min(...floors.map((f) => f[0])) - 12, -Math.max(...floors.map((f) => f[2])) - 44, Math.max(...floors.map((f) => f[1])) + 12, SNUG], (P) => {
  const top = Math.max(...floors.map((f) => f[2]));
  const a = Math.min(...floors.map((f) => f[0]));
  const b = Math.max(...floors.map((f) => f[1]));
  for (const x of [a + 22, (a + b) / 2 + 6, b - 4]) beam(P, [[x, SNUG], [x - 1, -top - 30]], 5, WOOD, { seed: x, lw: 1.7 });
  beam(P, [[a + 22, -4], [(a + b) / 2 + 6, -top * 0.5]], 3.6, WOOD, { lw: 1.3, grain: false });
  beam(P, [[(a + b) / 2 + 6, -top * 0.52], [a + 24, -top + 4]], 3.6, WOOD, { lw: 1.3, grain: false });
  for (const [x0, x1, up] of floors) {
    beam(P, [[x0 + 2, -up - 24], [x1 - 2, -up - 24]], 3.6, WOOD, { lw: 1.3, grain: false });
    beam(P, [[x0 - 3, -up + 4], [x1 + 2, -up + 4]], 7.6, WOOD, { lw: 1.8, seed: up });
    for (const x of [a + 22, (a + b) / 2 + 6, b - 4]) if (x > x0 && x < x1) {
      P.stroke([[x - 4, -up + 1], [x + 4, -up + 8]], '#fff0c8', 2);
      P.stroke([[x + 4, -up + 1], [x - 4, -up + 8]], '#e0c090', 2);
    }
  }
}, { out: INK });
// the crane on top, its arm out over the gap; (0, 0) the top floor under its post
export const JIB = [150, -84];
export const jib = () => piece('cb:jib', [-34, -96, JIB[0] + 12, 12], (P) => {
  beam(P, [[0, 4], [0, -70]], 8, WOOD, { lw: 2 });
  beam(P, [[0, -20], [78, -69]], 5, WOOD, { lw: 1.6 });
  beam(P, [[-24, -52], [JIB[0], JIB[1]]], 7.6, WOOD, { lw: 2, seed: 4 });
  P.add(soft(-33, -58, 18, 16, 2), lin(0, -58, 0, -42, [[0, STONE[1]], [1, STONE[2]]]), true, { lw: 1.8, lc: STONE[4] });
  coin(P, JIB[0], JIB[1], 6, { C: IRON, lw: 1.6, mill: false });
  coin(P, 0, -57, 5, { C: GOLD, lw: 1.4, mill: false });
}, { out: INK });
// the block on its rope, the bill still tied to it: (0, 0) the ring
export const hungblock = () => piece('cb:hungblock', [-24, -6, 34, 36], (P) => {
  for (const s of [-1, 1]) P.stroke([[0, -4], [s * 14, 9]], '#6a4444', 2.4);
  const b = P.add(soft(-18, 8, 36, 24, 2), lin(0, 8, 0, 32, [[0, STONE[0]], [0.4, STONE[1]], [1, STONE[2]]]), true, { lw: 2.1, lc: STONE[4] });
  P.stroke([[-15, 11], [13, 11]], rgba('#ffffff', 0.6), 1.4, { clip: b });
  for (const s of [-1, 1]) P.stroke([[s * 11, 8], [s * 11, 32]], '#b07c5c', 3, { clip: b });
  P.stroke([[17, 14], [23, 16]], '#6a4444', 1.2);
  const t = P.add(poly([[21, 15], [25, 12], [33, 15], [30, 27], [20, 24]]), '#fff8e0', true, { lw: 1.4, lc: '#6a4444' });
  P.stroke([[23, 18], [30, 20]], '#c84c5c', 1.5, { clip: t });
  P.stroke([[22.4, 21.6], [28, 23]], '#c84c5c', 1.5, { clip: t });
}, { out: INK });
// The notice at the end of the road. It has been up so long that there's ivy on it, and a snail
export const notice = () => piece('cb:notice', [-50, -86, 50, SNUG], (P) => {
  for (const s of [-1, 1]) beam(P, [[s * 32, SNUG], [s * 31, -80]], 6, WOOD, { seed: s });
  const b = P.add(poly([[-44, -76], [43, -78], [44, -40], [-43, -38]]), lin(0, -78, 0, -38, [[0, '#fff4d8'], [1, '#ecd0a4']]), true, { lw: 2.1, lc: WOOD[4] });
  for (const y of [-64, -51]) P.stroke([[-44, y], [44, y - 1]], rgba(WOOD[2], 0.35), 1.1, { clip: b });
  coinWord(P, 'OPENING', 0, -67, 5.9, { seed: 11, C: BRONZE });
  coinWord(P, 'SOON', 0, -50, 5.9, { seed: 13, C: BRONZE });
  for (const [x, y, a] of [[-41, -40, 0.4], [-36, -37, -0.5], [-42, -46, 1], [-43, -54, 0.2], [-31, -38, 0.8], [38, -39, -0.6], [42, -44, 0.6]]) {
    P.add(ell(x, y, 4.2, 2.8, a), hash(x) > 0.5 ? '#6cae7a' : '#94cc8a', true, { lw: 1, lc: '#24504c' });
  }
  // under it, all the offers so far: each nailed over the last
  for (const [x, y, r, c] of [[-14, -27, -0.12, '#ffe8b8'], [13, -26, 0.1, '#e4f0ff'], [0, -22, 0.03, '#fff8ec']]) {
    const q = (u, v) => [x + u * Math.cos(r) - v * Math.sin(r), y + u * Math.sin(r) + v * Math.cos(r)];
    P.add(poly([q(-9, -7), q(9, -7), q(9, 8), q(-9, 8)]), c, true, { lw: 1.3, lc: '#6a4444' });
    P.stroke([q(-6, -2.6), q(5, -2.6)], rgba('#6a4444', 0.8), 1.3);
    P.stroke([q(-6, 1.4), q(6, 1.4)], rgba('#6a4444', 0.8), 1.3);
    P.stroke([q(-7, 4), q(7, -5)], '#e0586c', 1.9);
  }
  beam(P, [[-33, -15], [33, -14]], 4, WOOD, { lw: 1.4, grain: false });
}, { out: INK });
void [ashlar, lerp, MITHRIL, stack];
