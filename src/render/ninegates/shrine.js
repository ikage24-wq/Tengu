// The shrine at the top of the Fox Shrine Path, that nobody's visited since festival night: green copper roof, its paint
// coming off, webs under the corners, its nine lanterns out. What lights when all nine flames come home is here too: the
// lanterns, the paper doors, and whoever it is behind them with nine tails, dancing.
import { piece, poly, ell, cr, ribbon, lin, rad, rgba, mixHex, rect, soft, O, INK, VERM, CAP, GOLD, PAPER, STONE, STRAW, word, wordWidth, lacquer, rope, shide, moss } from './paint.js';
import { WOOD } from './things.js';

const COPPER = ['#e4f4d4', '#a4ccb0', '#6ca492', '#467c78', '#2e5a62', '#1e3c4a'];
const OLD = ['#f6d8bc', '#dc9a82', '#c47060', '#9a5452', '#6c3c46', '#462834'];
const NAME = "TAMAMO'S SANCTUM";
export const SHRINE = { door: 29, doorTop: -72, name: -129, eave: -116, paper: [41, 96, -64, -12] };
export const NAME_HALF = wordWidth(NAME, 10) / 2 + 9;
// where each of its nine lanterns hangs, along the edge of the roof
export const LANTERN_AT = (k, w) => { const u = (k - 4) / 4; return [u * (w / 2 + 20), SHRINE.eave + 3 - 4 * u * u]; };

export const shrine = (h, w) => piece(`shrine:shrine:${h}:${w}`, [-w / 2 - 48, -h - 26, w / 2 + 48, 8], (P) => {
  const [p0, p1, py0, py1] = SHRINE.paper;
  // the wall, its posts, and the floor it stands on
  const wall = P.add(rect(-106, -124, 212, 120), lin(0, -124, 0, 0, [[0, '#3e2a38'], [0.4, '#86605a'], [1, '#a47a68']]), true, { lw: 2.3 });
  for (let y = -116; y < -8; y += 9) P.stroke([[-106, y], [106, y]], rgba('#4c3038', 0.34), 1.1, { clip: wall });
  for (const s of [-1, 1]) {
    const f = P.add(rect(Math.min(s * p0, s * p1) - 3, py0 - 3, p1 - p0 + 6, py1 - py0 + 6), WOOD[4], true, { lw: 2 });
    P.detail(rect(Math.min(s * p0, s * p1), py0, p1 - p0, py1 - py0), lin(0, py0, 0, py1, [[0, '#efe0c4'], [1, '#d0b898']]), { clip: f });
    // (a hole in the paper, and a patch somebody put over another one)
    if (s < 0) P.detail(poly(cr([[-60, -26], [-55, -31], [-50, -25], [-54, -19]], true, 3)), '#4c3440');
    else { P.add(rect(66, -50, 11, 10), PAPER[0], true, { lw: 1, lc: rgba(PAPER[4], 0.8) }); P.stroke([[67, -49], [76, -41]], rgba(PAPER[3], 0.9), 1); }
  }
  // the dark behind the doorway
  P.add(rect(-SHRINE.door, SHRINE.doorTop, SHRINE.door * 2, -SHRINE.doorTop + 3), lin(0, SHRINE.doorTop, 0, 0, [[0, '#1c1830'], [1, '#2c3c64']]), true, { lw: 2.2 });
  for (const x of [-106, -38, 30, 98]) lacquer(P, rect(x, -126, 8, 129), [x, -126, x + 8, 3], { C: OLD, seed: x + 200, worn: 4 });
  lacquer(P, rect(-112, -80, 224, 7), [-112, -80, 112, -73], { C: OLD, across: true, seed: 4, worn: 6 });
  // the step, worn down in the middle by everybody who used to come
  const [q, y, t] = [118, -6, 10];
  const s = P.add(poly(cr([[-q, y], [-30, y], [0, y + 1.6], [30, y], [q, y], [q + 3, y + t], [-q - 3, y + t]], true, 3)), lin(0, y, 0, y + t, [[0, STONE[1]], [1, STONE[4]]]), true, { lw: 2.2 });
  P.stroke([[-q + 4, y + 1.6], [-30, y + 1.6], [0, y + 3], [30, y + 1.6], [q - 4, y + 1.6]], STONE[0], 1.7, { clip: s });
  // the roof: old green copper, level along the ridge, its corners swept up
  const r = w / 2;
  const left = cr([[-r - 2, -h - 1], [-r - 10, -h + 18], [-r - 22, -h + 38], [-r - 42, -h + 47]], false, 5);
  const right = left.map(([a, b]) => [-a, b]).reverse();
  const under = cr([[-r - 42, -h + 47], [-r - 30, -h + 58], [-r * 0.5, -h + 57], [0, -h + 55], [r * 0.5, -h + 57], [r + 30, -h + 58], [r + 42, -h + 47]], false, 6);
  const roof = P.add(poly([...left, ...under, ...right]), lin(0, -h, 0, -h + 60, [[0, COPPER[1]], [0.4, COPPER[2]], [1, COPPER[4]]]), true, { lw: 2.6 });
  for (let k = -11; k <= 11; k++) {
    const x = (k / 11) * (r - 3);
    const e = (k / 11) * (r + 32);
    const l = [[x, -h + 8], [x + (e - x) * 0.24, -h + 28], [e, -h + 57]];
    P.stroke(cr(l, false, 5), rgba(COPPER[5], 0.5), 1.7, { clip: roof });
    P.stroke(cr(l.map(([a, b]) => [a + 2.4, b]), false, 5), rgba(COPPER[0], 0.34), 1.4, { clip: roof });
  }
  for (const [x, b, z] of [[-96, -h + 30, 9], [-82, -h + 42, 7], [58, -h + 26, 8], [124, -h + 47, 9], [30, -h + 48, 6]]) moss(P, [[x - z, b], [x, b - 2], [x + z, b + 1]], { r: 5, seed: x, clip: roof });
  const ridge = P.add(poly([[-r - 5, -h - 0.5], [r + 5, -h - 0.5], [r + 3, -h + 9], [-r - 3, -h + 9]]), lin(0, -h, 0, -h + 9, [[0, COPPER[1]], [1, COPPER[3]]]), true, { lw: 2.4 });
  P.stroke([[-r, -h + 1.6], [r, -h + 1.6]], COPPER[0], 2, { clip: ridge });
  for (const d of [-1, 1]) P.add(poly(cr([[d * (r - 2), -h + 10], [d * (r - 1), -h - 4], [d * (r + 8), -h - 15], [d * (r + 12), -h - 6], [d * (r + 10), -h + 11]], true, 4)), lin(0, -h - 15, 0, -h + 10, [[0, GOLD[1]], [1, GOLD[3]]]), true, { lw: 2.2 });
  P.stroke(cr([[-r - 34, -h + 54], [-r * 0.5, -h + 53], [0, -h + 52], [r * 0.5, -h + 53], [r + 34, -h + 54]], false, 5), OLD[2], 3.4, { clip: roof });
  // the rope, going grey, with what's left of its paper
  rope(P, [[-104, -82], [-52, -70], [0, -76], [52, -70], [104, -82]], (u) => 5 + 4 * Math.abs(Math.sin(2 * Math.PI * u)), { lay: 5, C: STRAW.map((c) => mixHex(c, '#b8a8a0', 0.4)) });
  shide(P, -70, -69, 0.7);
  shide(P, 68, -69, 0.7);
  // whose it is: up on the front of the roof, over the lanterns, with a small roof of its own
  const n = NAME_HALF;
  P.add(poly(cr([[-n - 12, SHRINE.name - 11], [-n * 0.5, SHRINE.name - 18], [0, SHRINE.name - 25], [n * 0.5, SHRINE.name - 18], [n + 12, SHRINE.name - 11], [0, SHRINE.name - 15]], true, 5)), lin(0, SHRINE.name - 25, 0, SHRINE.name - 10, [[0, COPPER[1]], [1, COPPER[4]]]), true, { lw: 2.3 });
  P.add(rect(-n, SHRINE.name - 13, n * 2, 21), lin(0, SHRINE.name - 13, 0, SHRINE.name + 8, [[0, CAP[1]], [1, CAP[3]]]), true, { lw: 2.3 });
  const p = P.detail(rect(-n + 3, SHRINE.name - 10, n * 2 - 6, 15), lin(0, SHRINE.name - 10, 0, SHRINE.name + 5, [[0, PAPER[1]], [1, PAPER[2]]]));
  word(P, NAME, 0, SHRINE.name + 2.6, 10, { seed: 30, clip: p, w: 0.2 });
  // webs, under the corners
  for (const d of [-1, 1]) for (let k = 0; k < 4; k++) P.stroke(cr([[d * 97, -74 + k * 6], [d * (93 - k * 3), -72 + k * 2], [d * (90 - k * 6), -74]], false, 4), rgba('#ffffff', 0.6), 0.9);
  for (const x of [-112, -90, 94, 114]) moss(P, [[x - 8, 2], [x, -2], [x + 8, 2]], { r: 4, seed: x });
}, O);
// the paper with a light behind it, and its frames, over whoever's there
export const papers = () => piece('shrine:papers', [-104, -72, 104, -4], (P) => {
  const [a, b, y0, y1] = SHRINE.paper;
  for (const s of [-1, 1]) P.detail(rect(Math.min(s * a, s * b), y0, b - a, y1 - y0), rad((s * (a + b)) / 2, -34, 46, [[0, '#fffce4'], [0.6, '#ffe29c'], [1, '#ffb870']]));
}, O);
export const frames = () => piece('shrine:frames', [-104, -72, 104, -4], (P) => {
  const [a, b, y0, y1] = SHRINE.paper;
  for (const s of [-1, 1]) {
    for (let k = 0; k <= 4; k++) P.stroke([[s * (a + ((b - a) * k) / 4), y0], [s * (a + ((b - a) * k) / 4), y1]], WOOD[4], k % 4 ? 1.5 : 2.4);
    for (let k = 0; k <= 3; k++) P.stroke([[s * a, y0 + ((y1 - y0) * k) / 3], [s * b, y0 + ((y1 - y0) * k) / 3]], WOOD[4], k % 3 ? 1.5 : 2.4);
  }
}, O);
// somebody behind it: a long sleeve up, and nine tails
const SHADE = '#5c2038';
export const shadowtail = () => piece('shrine:shadowtail', [-9, -38, 9, 6], (P) => P.add(poly(ribbon([[0, 0], [0, -18], [1, -34]], (u) => 2 + 8.4 * Math.sin(Math.PI * Math.min(1, 0.1 + u * 0.82)), { n: 6 })), lin(0, -36, 0, 0, [[0, '#f4c08c'], [0.3, '#d88860'], [1, '#b05c50']]), true, { lw: 1.2, lc: '#8c4048' }), O);
export const shadowself = () => piece('shrine:shadowself', [-26, -48, 28, 24], (P) => {
  P.detail(poly(cr([[-5, -20], [5, -20], [8, -6], [13, 20], [-13, 20], [-8, -6]], true, 4)), SHADE);
  P.detail(ell(0, -27, 6.6, 7), SHADE);
  for (const s of [-1, 1]) P.detail(poly(cr([[s * 1.4, -31], [s * 5.6, -41], [s * 6.6, -30]], true, 3)), SHADE);
}, O);
export const shadowsleeve = () => piece('shrine:shadowsleeve', [-4, -18, 28, 16], (P) => P.detail(poly(cr([[0, -3], [13, -10], [23, -13], [24, -8], [19, 10], [11, 12], [8, 1], [0, 4]], true, 4)), SHADE), O);
// what keeps the door shut, till the story opens it
export const charm = () => piece('shrine:charm', [-12, -24, 12, 24], (P) => {
  const s = P.add(rect(-8, -20, 16, 40), lin(0, -20, 0, 20, [[0, PAPER[0]], [1, PAPER[2]]]), true, { lw: 1.9 });
  P.stroke([[-5.6, -17], [5.6, -17], [5.6, 17], [-5.6, 17], [-5.6, -17]], VERM[2], 1.3, { clip: s });
  P.detail(poly(cr([[-4.6, -3], [-4.2, -11], [-1.4, -7], [1.4, -7], [4.2, -11], [4.6, -3], [0, 3]], true, 3)), VERM[2], { clip: s });
  for (const y of [7, 10.6, 14]) P.stroke([[-3.4, y], [3.4, y - 0.6]], INK, 1.4, { clip: s });
}, O);
export const lantern = (on) => piece(`shrine:lantern${on ? 1 : 0}`, [-11, -6, 11, 26], (P) => {
  P.stroke([[0, -5], [0, 2]], INK, 1.8);
  const b = P.add(poly(cr([[-4.6, 3], [4.6, 3], [8, 10], [4.6, 18], [-4.6, 18], [-8, 10]], true, 4)), on ? rad(0, 10, 10, [[0, '#ffffff'], [0.5, '#d8fbff'], [1, '#7ce0f4']]) : lin(0, 3, 0, 18, [[0, '#d8c8b4'], [1, '#a48c84']]), true, { lw: 1.8 });
  for (const y of [6.6, 10.2, 13.8]) P.stroke(cr([[-8, y - 0.8], [0, y + 1], [8, y - 0.8]], false, 4), rgba(on ? '#3c9cc4' : '#6c5458', 0.5), 0.9, { clip: b });
  for (const y of [1.4, 17.4]) P.add(soft(-4.8, y, 9.6, 2.8, 1), CAP[2], true, { lw: 1.5 });
  P.stroke([[0, 20], [0, 24]], VERM[3], 2);
}, O);
export const hanglamp = () => piece('shrine:hanglamp', [-14, -26, 14, 18], (P) => {
  P.stroke([[0, -25], [0, -12]], INK, 1.8);
  P.add(poly(cr([[-12, -8], [0, -15], [12, -8], [8, -5], [-8, -5]], true, 4)), lin(0, -15, 0, -5, [[0, GOLD[2]], [1, GOLD[4]]]), true, { lw: 2 });
  P.add(rect(-7, -5, 14, 15), rad(0, 3, 10, [[0, '#fff8d0'], [1, '#ffb45c']]), true, { lw: 2 });
  for (const x of [-2.4, 2.4]) P.stroke([[x, -5], [x, 10]], GOLD[4], 1.3);
  P.add(soft(-9, 9, 18, 4, 1.4), GOLD[3], true, { lw: 1.9 });
}, O);

export const shrinePieces = (L) => [...(L.SHRINE && L.EAVES ? [shrine(L.SHRINE.y - L.EAVES.y, L.EAVES.w)] : []), papers(), frames(), shadowtail(), shadowself(), shadowsleeve(), charm(), lantern(0), lantern(1), hanglamp()];
