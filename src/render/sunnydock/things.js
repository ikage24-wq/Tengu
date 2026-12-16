// What stands on the quay at Sunny Dock: the gate of oars back to the field, the board of sailings, the luggage waiting
// for the ferry.
import { cr, poly, ell, rgba, lin, rad, ribbon, piece, OWN } from '../bossart/kit.js';
import { WOOD, GREY, ROPE, RED, CREAM, MINT, NAVY, GOLD, FLUFF, LEAF, hash, plank, soft, rope, wound, ropeWord } from './paint.js';
import { honeyRun } from '../practicefield/paint.js';
import { cloudTower, softTree, wood } from '../farkit.js';

// ---------- The gate of oars ----------
export const gatePath = () => poly(cr([[-27, 3], [-28, -32], [-25, -62], [-12, -80], [0, -84], [12, -80], [25, -62], [28, -32], [27, 3]], true, 7));
const oar = (P, line, blade, seed) => {
  P.add(poly(ribbon(line, () => 5.6, { n: 8 })), lin(-3, 0, 3, 0, [[0, WOOD[0]], [1, WOOD[2]]]), true, { lw: 1.6 });
  const [x, y, a] = blade;
  const q = (u, v) => [x + Math.cos(a) * u - Math.sin(a) * v, y + Math.sin(a) * u + Math.cos(a) * v];
  const b = poly(cr([q(-4, -3), q(6, -7.4), q(20, -7), q(27, -4), q(27, 4), q(20, 7), q(6, 7.4), q(-4, 3)], true, 5));
  P.add(b, lin(...q(0, -7), ...q(0, 7), [[0, CREAM[0]], [1, WOOD[1]]]), true, { lw: 1.7 });
  P.detail(poly([q(15, -9), q(30, -9), q(30, 9), q(15, 9)]), seed ? MINT[2] : RED[1], { clip: b });
  P.stroke([q(-2, 0), q(22, 0)], rgba(WOOD[3], 0.45), 1.3, { clip: b });
};
export const gatePiece = () => piece('sd:gate', [-64, -134, 64, 10], (P) => {
  // two oars a side, crossed over the top
  oar(P, [[-38, 8], [-36, -50], [-18, -96]], [-17, -98, -1.16], 0);
  oar(P, [[38, 8], [36, -50], [18, -96]], [17, -98, -1.98], 1);
  for (const s of [-1, 1]) {
    P.add(poly(ribbon([[s * 32, 8], [s * 31, -44], [s * 20, -74], [0, -87]], () => 6, { n: 8 })), lin(0, -88, 0, 8, [[0, GREY[0]], [1, GREY[2]]]), true, { lw: 1.7 });
    wound(P, s * 34.6, -22, 15, 4, 0.02, 2.6);
    wound(P, s * 33.6, -56, 14, 3, s * 0.1, 2.6);
  }
  wound(P, 0, -87, 12, 4, 1.57, 2.8);
  const b = poly(soft([[-35, -113], [0, -115], [35, -113], [36, -90], [0, -88.6], [-36, -90]], 6));
  P.add(b, lin(0, -115, 0, -88, [[0, WOOD[2]], [1, WOOD[3]]]), true, { lw: 1.8 });
  P.stroke([[-31, -109], [31, -109.6]], 'rgba(255,230,190,0.35)', 1.4, { clip: b });
  ropeWord(P, 'FIELD', 0, -94.2, 14.4, 2);
}, { out: OWN, lw: 1.7 });
// the Practice Field, through it: its sunflowers, the cubs' crate, the great tree far back
export const fieldPeek = () => piece('sd:peek:field', [-44, -92, 44, 8], (P) => {
  P.detail(poly([[-46, -94], [46, -94], [46, 10], [-46, 10]]), lin(0, -90, 0, -20, [[0, '#84d0f8'], [0.7, '#d4f4f4'], [1, '#fff8dc']]));
  cloudTower(P, [34, 40, [-0.3, 0.7, 0.34], [0.3, 1, 0.36]], 5, { tones: ['#ffffff', '#fafeff', '#dcf2fc', '#c4e4f4'], shade: '140,192,228', light: '255,255,255', thin: 0, dark: 0.1, lit: 0.4 });
  P.detail(poly([...cr([[-46, -27], [-24, -33], [4, -27], [26, -31], [46, -26]], false, 6), [46, 10], [-46, 10]]), lin(0, -33, 0, 0, [[0, '#b4e4a8'], [1, '#8cd09c']]));
  wood(P, [[6, -27], [22, -30], [38, -28]], 4, '#ffe4f0', '#f4b0cc', 3, { light: '#ffffff', shade: '#c078a8', foot: 3 });
  softTree(P, -17, -24, 24, ['#fff2f8', '#ffcce0', '#f0a0c4'], '#b08c94', 4);
  P.detail(poly([...cr([[-46, -14], [-18, -20], [12, -15], [46, -20]], false, 6), [46, 10], [-46, 10]]), lin(0, -20, 0, 6, [[0, '#c0ec98'], [1, '#84cc7c']]));
  P.detail(poly(ribbon([[2, 9], [-2, -4], [8, -11], [4, -17]], (u) => 15 - 12 * u, { n: 8 })), '#f8e8c0');
  for (const [x, h, r] of [[15, 40, 8.4], [26, 27, 7], [-30, 20, 6]]) {
    P.detail(poly(ribbon([[x, 4], [x + 1.4, -h * 0.5], [x, -h]], () => 2, { n: 6 })), '#78bc78');
    for (const s of [-1, 1]) P.detail(poly(cr([[x, -h * 0.36], [x + s * 4, -h * 0.5], [x + s * 9, -h * 0.4], [x + s * 5, -h * 0.32]], true, 4)), lin(0, -h * 0.5, 0, -h * 0.3, [[0, '#c0ec90'], [1, '#80c484']]));
    for (const [n, k, c] of [[13, 1, '#f8c04c'], [12, 0.84, '#ffe080']]) for (let i = 0; i < n; i++) {
      const a = (i / n) * 6.283 + k;
      P.detail(poly(ribbon([[x + Math.cos(a) * r * 0.3, -h + Math.sin(a) * r * 0.3], [x + Math.cos(a) * r * 0.7 * k, -h + Math.sin(a) * r * 0.7 * k], [x + Math.cos(a) * r * k, -h + Math.sin(a) * r * k]], (u) => 0.3 + r * 0.34 * Math.sin(Math.PI * Math.min(1, 0.15 + u * 0.85)), { n: 4 })), c);
    }
    P.detail(ell(x, -h, r * 0.42, r * 0.42), rad(x - 1, -h - 1, r * 0.46, [[0, '#b07c50'], [1, '#d8a060']]));
  }
}, { lw: 0 });
// a cork float on a string, hung from (0, 0)
export const floatPiece = (v) => piece(`sd:float${v}`, [-8, -3, 8, 28], (P) => {
  rope(P, [[0, 0], [0.4, 8], [0, 13]], 1.8);
  P.add(ell(0, 19, 6, 6.6), rad(0, 19, 8, [[0, v ? MINT[0] : RED[0]], [0.5, v ? MINT[1] : RED[1]], [1, v ? MINT[3] : RED[2]]], -2, 16), true, { lw: 1.5 });
  P.stroke(cr([[-6, 19], [0, 20.6], [6, 19]], false, 4), CREAM[0], 2.2);
}, { out: OWN, lw: 1.4 });

// ---------- The board of sailings ----------
// three sailing boats, and the ferry: LATER, LATER, LATER, NOW
export const ROWS = [-82, -62.4, -42.8, -22.4];
export const boardPiece = () => piece('sd:board', [-52, -122, 52, 10], (P) => {
  for (const s of [-1, 1]) {
    P.add(poly(ribbon([[s * 38, 8], [s * 37.6, -60], [s * 38, -112]], () => 6.6, { n: 6 })), lin(s * 38 - 3, 0, s * 38 + 3, 0, [[0, WOOD[0]], [0.4, WOOD[1]], [1, WOOD[2]]]), true, { lw: 1.8 });
    wound(P, s * 38, -101, 10, 4, 0, 2.5);
  }
  // a little roof of its own, shingled with old oars' blades
  for (let k = 0; k < 7; k++) {
    const x = -42 + k * 14;
    P.add(poly(cr([[x - 8, -118], [x + 8, -118], [x + 8.4, -107], [x, -103], [x - 8.4, -107]], true, 4)), lin(0, -118, 0, -103, [[0, k % 2 ? MINT[0] : MINT[1]], [0.5, k % 2 ? MINT[1] : '#74ccb8'], [1, MINT[2]]]), true, { lw: 1.4 });
    P.detail(poly(ribbon([[x, -118], [x, -105]], (u) => 2 - u, { n: 3 })), 'rgba(255,255,255,0.4)');
  }
  // and a boat painted on the post of each row's hook
}, { out: OWN, lw: 1.8 });
// a row: its board hung by two rings from (0, 0). `v` which boat: 0 to 2 the stuck ones, 3 the ferry
const SAILS = [CREAM, FLUFF, GOLD];
export const rowPiece = (v) => piece(`sd:row${v}`, [-37, -18, 37, 6], (P) => {
  const now = v === 3;
  const b = poly(soft([[-34, -14], [0, -14.8], [34, -14], [34, 1.8], [0, 2.4], [-34, 1.8]], 5));
  P.add(b, now ? lin(0, -15, 0, 2, [[0, RED[1]], [1, RED[2]]]) : lin(0, -15, 0, 2, [[0, NAVY[1]], [1, NAVY[2]]]), true, { lw: 1.6 });
  P.stroke([[-30, -11.8], [30, -12.2]], 'rgba(255,255,255,0.3)', 1.2, { clip: b });
  const x = -23.4;
  if (now) {
    // the ferry: funnel, wheel and all
    P.detail(poly([[x - 7, -4], [x + 8, -4], [x + 6, 0], [x - 5, 0]]), CREAM[0], { stroke: RED[3], slw: 1 });
    P.detail(poly([[x - 4, -8], [x + 4, -8], [x + 4, -4], [x - 4, -4]]), CREAM[1], { stroke: RED[3], slw: 1 });
    P.detail(poly([[x - 1, -12.6], [x + 2.4, -12.6], [x + 2.4, -8], [x - 1, -8]]), GOLD[1], { stroke: RED[3], slw: 1 });
  } else {
    P.detail(poly([[x - 7, -3.6], [x + 7, -3.6], [x + 4.6, 0], [x - 5, 0]]), WOOD[1], { stroke: NAVY[3], slw: 1 });
    P.stroke([[x - 1, -3.6], [x - 1, -13]], CREAM[0], 1.3);
    P.detail(poly(cr([[x, -12.6], [x + 2.6, -8], [x + 5.4, -5], [x, -4.6]], true, 4)), SAILS[v][1]);
  }
  ropeWord(P, now ? 'NOW' : 'LATER', 8.4, -1.2, 11, 7 + v * 3, { whip: now ? CREAM[0] : RED[1] });
}, { out: OWN, lw: 1.6 });

// ---------- The luggage ----------
export const luggagePiece = () => piece('sd:luggage', [-48, -62, 48, 10], (P) => {
  // a trunk, plastered with labels from everywhere the ferry goes
  const t = poly(soft([[-40, 7], [-41, -23], [-1, -23], [-2, 7]], 5));
  P.add(t, lin(0, -23, 0, 7, [[0, MINT[1]], [0.4, MINT[2]], [1, MINT[3]]]), true, { lw: 1.9 });
  for (const x of [-33, -9]) P.stroke([[x, -24], [x, 7]], WOOD[1], 4, { clip: t });
  P.stroke([[-42, -13.4], [0, -13.4]], rgba(MINT[4], 0.8), 1.7, { clip: t });
  P.detail(poly([[-24, -15.6], [-17, -15.6], [-17, -9], [-24, -9]]), GOLD[1], { stroke: WOOD[4], slw: 1.1 });
  P.detail(poly([[-29, -6], [-19, -7.6], [-18, -0.6], [-28, 0.6]]), CREAM[0], { stroke: MINT[4], slw: 1 });
  P.detail(ell(-23.4, -3.6, 2.6, 2.6), RED[1]);
  P.detail(ell(-5.6, -3, 3.4, 4), '#ffd0e0', { stroke: MINT[4], slw: 1 });
  // the next honey jar for the field, crated up and labelled, a paw print on it already
  for (const [i, y] of [[0, -27], [1, -17.6], [2, -8.2]]) plank(P, 6, y, 38, y + 9, 70 + i, { lw: 1.6 });
  for (const x of [5, 33]) P.add(poly(soft([[x, 7], [x, -29], [x + 6, -29], [x + 6, 7]], 1.6)), lin(x, 0, x + 6, 0, [[0, WOOD[0]], [1, WOOD[2]]]), true, { lw: 1.6 });
  P.detail(ell(22, -12.6, 5.8, 4), GOLD[2], { stroke: WOOD[4], slw: 1.3 });
  for (const x of [20.2, 23.8]) P.stroke([[x, -15.8], [x, -9.4]], WOOD[4], 1.7);
  for (const s of [-1, 1]) P.detail(ell(22 + s * 2.4, -17.4, 3, 2, s * 0.6), CREAM[0], { stroke: WOOD[4], slw: 0.9 });
  honeyRun(P, 10, 22, -28.4, [5, 10, 4]);
}, { out: OWN, lw: 1.8 });
// your fluff, in a sack on top of the trunk, tied up with its own drawstring and not staying in: from its foot (0, 0)
export const sackPiece = () => piece('sd:sack', [-24, -44, 24, 5], (P) => {
  for (const [x, y, r] of [[-7, -31, 7], [6, -33, 8], [0, -37, 7], [12, -28, 5]]) P.add(ell(x, y, r, r * 0.92), rad(x, y, r * 1.3, [[0, FLUFF[0]], [0.55, FLUFF[1]], [1, FLUFF[2]]], x - 2, y - 3), true, { lw: 1.5 });
  const b = poly(cr([[-15, 1], [-17, -10], [-11, -22], [-6, -26], [8, -26], [13, -21], [17, -9], [15, 1], [0, 2.6]], true, 6));
  P.add(b, lin(-16, 0, 16, 0, [[0, '#fff0cc'], [0.5, '#ecd0a0'], [1, '#c89c74']]), true, { lw: 1.8 });
  wound(P, 1, -24, 17, 2, 0.03, 2.4);
  for (const [a, c] of [[[-8, -20], [-10, -8]], [[8, -20], [11, -8]], [[0, -20], [0, -13]]]) P.stroke(cr([a, [(a[0] + c[0]) / 2 + 1, (a[1] + c[1]) / 2], c], false, 4), 'rgba(140,92,64,0.4)', 1.6, { clip: b });
  // a tag, with a little boat on it: whose it is
  P.add(poly([[-8, -13], [5, -14], [8, -9.6], [5, -5], [-8, -5]]), CREAM[0], true, { lw: 1.2 });
  P.detail(poly([[-5, -8.4], [2, -8.4], [0.6, -6.4], [-3.6, -6.4]]), RED[1]);
  P.stroke([[-1.6, -8.4], [-1.6, -12.4]], '#b48c64', 0.9);
}, { out: OWN, lw: 1.7 });
// thrift and dune grass on the bank
export const tuftPiece = (v) => piece(`sd:tuft${v}`, [-20, -28, 20, 4], (P) => {
  const n = 6 + (v % 3);
  for (let k = 0; k < n; k++) {
    const u = k / (n - 1) - 0.5;
    const h = (13 + 9 * hash(v * 9 + k)) * (1 - Math.abs(u) * 0.5);
    P.add(poly(ribbon([[u * 6, 2], [u * 9, -h * 0.5], [u * 24 + (hash(v + k * 3) - 0.5) * 6, -h]], (q) => 2.6 * (1 - q * 0.75), { n: 6 })), lin(0, 0, 0, -h, [[0, LEAF[3]], [0.6, k % 2 ? LEAF[2] : LEAF[1]], [1, LEAF[0]]]), true, { lw: 1 });
  }
  if (v % 2) for (const [x, y] of [[-6, -20], [5, -23]]) {
    P.stroke([[x * 0.4, 0], [x, y]], LEAF[2], 1.4);
    P.add(ell(x, y - 2, 3.8, 3.2), FLUFF[2], true, { lw: 1.1 });
  }
}, { out: OWN, lw: 1 });
export const ROPES = ROPE;
