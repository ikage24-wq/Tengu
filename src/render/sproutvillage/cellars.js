// What's under the village: six cellars cut open by the hill's side, so the lane's feet have a life of their own. Each
// belongs to the house over it, and most are hitched to the one rope (machine.js): the farm's giant turnip that every
// heave nearly pulls out; Poppy's dough; the capsules on their way up to the machine; the mill's gears and stones; the
// fountain's cistern; and Malvina's secret laboratory, which nobody is supposed to have noticed.
import { TAU, cr, poly, ell, rgba, mixHex, lin, rad, ribbon, piece, clamp, OWN } from '../bossart/kit.js';
import { hash, at, glow } from '../canopydoor/paint.js';
import { soft } from '../sunnydock/paint.js';
import { WOOD, GRASS } from './ground.js';
import { CELLARS, groundY } from './layout.js';
import { drawGear, turnOf, cord, sackPiece, YEL } from './machine.js';
import { timber } from './buildings.js';

const DARK = '#6c5074'; // (lines drawn live down here; and the shade under the roof)
const SPY = 62; // how far left of the lab's middle Malvina's spyglass goes up (clear of where she stands)
const cellar = (id) => CELLARS.find((c) => c.id === id);
const WALLS = {
  lanterns: { rim: ['#ffdcb0', '#d08c88'], back: ['#845078', '#c48094'], floor: ['#f8c898', '#b06c74'] },
  turnip: { rim: ['#f4c898', '#c88870'], back: ['#a0686c', '#cc9078'], floor: ['#e8b080', '#a87068'] },
  flour: { rim: ['#ffb49c', '#cc747c'], back: ['#b06874', '#eca488'], floor: ['#fcd8a8', '#b87c68'] },
  capsules: { rim: ['#b4ecdc', '#60a4a8'], back: ['#44809c', '#84c8c8'], floor: ['#c8f4e4', '#64a0a8'] },
  gears: { rim: ['#fcecd8', '#cca49c'], back: ['#84607c', '#c89c88'], floor: ['#f4d0a4', '#ac7c74'] },
  cistern: { rim: ['#e0ecfc', '#94a8d4'], back: ['#5c74ac', '#84acd8'], floor: ['#bcd8f4', '#7090c4'] },
  lab: { rim: ['#d8b8f8', '#8c64bc'], back: ['#583c84', '#9468c8'], floor: ['#b890e4', '#6c4ca0'] },
};
// The room itself: a rounded hole with a rim of stones, its back wall, its floor. Drawn round (0, the lane).
function room(P, c, C) {
  const w = c.w / 2;
  const shape = (m) => poly([[-w - m, c.deep + m], ...cr([[-w - m, c.top + 26], [-w + 12, c.top + 6 - m], [0, c.top - m], [w - 12, c.top + 6 - m], [w + m, c.top + 26]], false, 8), [w + m, c.deep + m]]);
  const rim = shape(7);
  P.add(rim, lin(0, c.top, 0, c.deep, [[0, C.rim[0]], [1, C.rim[1]]]), true, { lw: 1.8 });
  const side = (x) => Array.from({ length: 6 }, (_, k) => [x, c.deep - 6 - k * 10]);
  const edge = [...side(-w - 3.5), ...cr([[-w - 3.5, c.top + 24], [-w + 10, c.top + 4], [0, c.top - 3.5], [w - 10, c.top + 4], [w + 3.5, c.top + 24]], false, 4), ...side(w + 3.5).reverse()];
  let run = 0;
  for (let k = 1; k < edge.length; k++) {
    const [a, b] = [edge[k - 1], edge[k]];
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    run += d;
    if (run < 11) continue;
    run = 0;
    const [nx, ny] = [-(b[1] - a[1]) / d, (b[0] - a[0]) / d];
    P.stroke([[b[0] - nx * 5, b[1] - ny * 5], [b[0] + nx * 5, b[1] + ny * 5]], rgba(mixHex(C.rim[1], DARK, 0.3), 0.5), 1.2, { clip: rim });
    P.detail(ell(b[0] + (b[1] - a[1]) * 0 - 2, b[1] - 2.6, 4.4, 1.6, Math.atan2(b[1] - a[1], b[0] - a[0])), 'rgba(255,255,255,0.34)', { clip: rim, blur: 1 });
  }
  const hole = shape(0);
  P.add(hole, lin(0, c.top, 0, c.deep, [[0, C.back[0]], [1, C.back[1]]]), true, { lw: 1.6 });
  // its back wall: worn bricks showing here and there through the plaster
  for (let row = 0; row < 8; row++) for (let k = -8; k <= 8; k++) {
    const h = hash(row * 13 + k * 3 + c.x);
    if (h < 0.5) continue;
    const [x, y] = [k * 15 + (row % 2) * 7, c.top + 8 + row * 11];
    P.detail(poly(soft([[x, y], [x + 13.6, y], [x + 13.6, y + 9], [x, y + 9]], 3)), lin(0, y, 0, y + 9, [[0, rgba(C.rim[0], 0.06 + 0.16 * h)], [1, rgba(C.rim[0], 0.03)]]), { clip: hole });
  }
  // the corners fall away into the dark, the middle takes the lamp
  for (const s of [-1, 1]) P.detail(poly([[s * w, c.top], [s * (w - 20), c.top], [s * (w - 12), c.deep], [s * w, c.deep]]), rgba(C.back[0], 0.7), { clip: hole, blur: 9 });
  P.detail(ell(0, (c.top + c.deep) / 2 + 6, w * 0.5, 26), rgba(C.rim[0], 0.14), { clip: hole, blur: 14 });
  P.detail(poly(ribbon(cr([[-w, c.top + 26], [-w + 12, c.top + 5], [0, c.top - 2], [w - 12, c.top + 5], [w, c.top + 26]], false, 6), () => 18, { n: 3 })), rgba(mixHex(C.back[0], DARK, 0.4), 0.6), { clip: hole, blur: 5 });
  const fl = poly([[-w, c.deep - 7], [w, c.deep - 7], [w, c.deep], [-w, c.deep]]);
  P.add(fl, lin(0, c.deep - 7, 0, c.deep, [[0, C.floor[0]], [1, mixHex(C.floor[0], C.floor[1], 0.6)]]), true, { lw: 1.1 });
  for (let k = -5; k <= 5; k++) P.stroke([[k * 19 + 6 * hash(k + 20), c.deep - 7], [k * 19 + 6 * hash(k + 20), c.deep]], rgba(C.floor[1], 0.5), 1, { clip: fl });
  P.detail(poly([[-w, c.deep - 7], [w, c.deep - 7], [w, c.deep - 5.4], [-w, c.deep - 5.4]]), 'rgba(255,255,255,0.34)', { clip: fl });
}
const shelf = (P, x0, x1, y) => {
  P.detail(poly(soft([[x0 + 1, y + 3], [x1 + 2, y + 3], [x1 + 2, y + 9], [x0 + 1, y + 9]], 2)), 'rgba(60,30,60,0.28)', { blur: 2 });
  for (const x of [x0 + 5, x1 - 8]) timber(P, x, y + 3, 3, 5.4, { lw: 0.9 });
  timber(P, x0, y, x1 - x0, 4, { lw: 1.1 });
};
const loaf = (P, x, y, s = 1) => {
  const b = poly(cr([[x - 8 * s, y], [x - 8.4 * s, y - 4 * s], [x - 4 * s, y - 8 * s], [x + 4 * s, y - 8.2 * s], [x + 8.4 * s, y - 4 * s], [x + 8 * s, y]], true, 5));
  P.add(b, rad(x - 2 * s, y - 7 * s, 13 * s, [[0, '#fff0c4'], [0.5, '#f8c07c'], [1, '#d48c60']]), true, { lw: 1 });
  for (const q of [-3.4, 0.4, 4.2]) P.detail(poly(ribbon([[x + (q + 1) * s, y - 7.2 * s], [x + q * s, y - 5.4 * s], [x + (q - 1.6) * s, y - 3.6 * s]], (u) => 2 * Math.sin(Math.PI * u) + 0.2, { n: 4 })), '#fff6dc', { clip: b });
};
const jar = (P, x, y, c, h = 11) => {
  const b = poly(cr([[x - 5, y], [x - 6, y - h * 0.5], [x - 4.6, y - h], [x + 4.6, y - h], [x + 6, y - h * 0.5], [x + 5, y]], true, 5));
  P.add(b, 'rgba(240,250,255,0.9)', true, { lw: 1 });
  P.detail(poly([[x - 7, y - h * 0.76], [x + 7, y - h * 0.76], [x + 7, y], [x - 7, y]]), lin(x - 6, 0, x + 6, 0, [[0, mixHex(c, '#ffffff', 0.5)], [0.5, c], [1, mixHex(c, '#8c4c8c', 0.3)]]), { clip: b });
  P.stroke([[x - 3.4, y - h + 2.6], [x - 3.8, y - 2.4]], 'rgba(255,255,255,0.9)', 1.3, { clip: b });
  // (a cloth cap, tied down)
  P.add(poly(cr([[x - 6, y - h + 1.6], [x - 5, y - h - 2.4], [x, y - h - 3.6], [x + 5, y - h - 2.4], [x + 6, y - h + 1.6], [x + 2, y - h + 0.8], [x - 2, y - h + 0.8]], true, 4)), lin(x - 6, 0, x + 6, 0, [[0, '#ffffff'], [1, '#f8dcc8']]), true, { lw: 0.9 });
  P.stroke([[x - 4.8, y - h - 0.4], [x + 4.8, y - h - 0.4]], '#f08ca8', 1);
};
// a capsule: a clear-coloured lid on a cream cup, the seam between
const half = (P, x, y, r, c) => {
  const b = ell(x, y, r, r);
  P.add(b, rad(x - r * 0.3, y - r * 0.5, r * 1.5, [[0, mixHex(c, '#ffffff', 0.6)], [0.6, c], [1, mixHex(c, '#a0508c', 0.2)]]), true, { lw: 1 });
  P.detail(poly([[x - r - 1, y], [x + r + 1, y], [x + r + 1, y + r + 1], [x - r - 1, y + r + 1]]), lin(0, y, 0, y + r, [[0, '#ffffff'], [1, '#f0dcdc']]), { clip: b });
  P.stroke([[x - r, y], [x + r, y]], mixHex(c, '#8c5078', 0.35), 0.9, { clip: b });
  P.detail(ell(x - r * 0.36, y - r * 0.5, r * 0.3, r * 0.18, -0.5), 'rgba(255,255,255,0.95)');
};
const BOXES = [[-64, 0, 34, 26], [-26, 0, 30, 22], [-56, 26, 26, 20], [34, 0, 36, 28], [40, 28, 24, 18]]; // [x, up, w, h]
const ROOMS = {
  lanterns: (P, c) => {
    const y = c.deep - 7;
    for (const [i, [x, up, w, h]] of BOXES.entries()) {
      const [x1, y1, y0] = [x + w, y - up, y - up - h];
      // (an open one shows the folded paper lanterns inside)
      if (i === 1 || i === 4) for (let k = 0; k < 3; k++) P.add(ell(x + w * (0.22 + k * 0.28), y0 - 1.5, 5, 5.4), ['#ff9cbc', '#ffe07c', '#8cd4f0'][(k + i) % 3], true, { lw: 1 });
      const n = Math.max(2, Math.round(h / 8));
      for (let q = 0; q < n; q++) timber(P, x, y0 + (q * h) / n, w, h / n, { lw: 1 });
      for (const e of [x, x1 - 5]) timber(P, e, y0, 5, h, { lw: 1 });
      if (i !== 1 && i !== 4) {
        // (what's in it, stencilled on the side: a little paper lantern)
        const [mx, my, col] = [(x + x1) / 2, (y0 + y1) / 2, ['#f48cac', 0, '#8ccc84', '#f4b45c'][i]];
        P.detail(ell(mx, my, 5, 5.4), col);
        for (const q of [-2.4, 0, 2.4]) P.stroke(cr([[mx + q * 0.6, my - 5], [mx + q * 1.2, my], [mx + q * 0.6, my + 5]], false, 3), 'rgba(255,255,255,0.6)', 0.7);
        for (const q of [-5.6, 5.6]) P.stroke([[mx - 2.4, my + q], [mx + 2.4, my + q]], col, 1.4);
      }
    }
    // the ladder nobody has put back up
    const pole = (x0, y0, x1, y1, t) => P.add(poly(ribbon([[x0, y0], [(x0 + x1) / 2, (y0 + y1) / 2], [x1, y1]], () => t, { n: 3, caps: false })), lin(x0 - 3, 0, x0 + 9, 0, [[0, WOOD[0]], [1, WOOD[2]]]), true, { lw: 1 });
    for (let k = 0; k < 6; k++) pole(11 + k * 1.4, y - 7 - k * 9, 23 + k * 1.4, y - 7 - k * 9, 2.4);
    for (const x of [10, 22]) pole(x, y, x + 8, 44, 3.2);
  },
  turnip: (P, c) => {
    const w = c.w / 2;
    const y = c.deep - 7;
    shelf(P, -w + 8, -w + 46, 66);
    jar(P, -w + 17, 66, '#f0546c');
    jar(P, -w + 31, 66, '#ffb03c', 9);
    // a spade and a fork that have given up, and the stool with the teapot
    for (const [x0, x1, k] of [[-w + 12, -w + 22, 0], [-w + 25, -w + 29, 1]]) {
      P.add(poly(ribbon([[x0, y], [(x0 + x1) / 2, (y + 76) / 2], [x1, 76]], () => 3, { n: 3 })), lin(x0, 0, x1 + 3, 0, [[0, WOOD[0]], [1, WOOD[2]]]), true, { lw: 1 });
      P.add(k ? poly(soft([[x0 - 6, y - 8], [x0 + 6, y - 9], [x0 + 4, y], [x0 - 4, y]], 2)) : poly(cr([[x0 - 5, y - 10], [x0 + 5, y - 11], [x0 + 4, y - 2], [x0 - 1, y + 1], [x0 - 5, y - 2]], true, 3)), lin(x0 - 5, 0, x0 + 5, 0, [[0, '#f4f8ff'], [1, '#b0bcd8']]), true, { lw: 1.2 });
    }
    for (const x of [w - 37, w - 20]) timber(P, x, y - 12, 3.2, 12, { lw: 0.9 });
    timber(P, w - 41, y - 15, 28, 4.4, { lw: 1.1 });
    P.add(poly(cr([[w - 34, y - 16], [w - 35, y - 24], [w - 28, y - 28], [w - 21, y - 24], [w - 22, y - 16]], true, 4)), lin(w - 35, 0, w - 21, 0, [[0, '#ffffff'], [1, '#9cc4f0']]), true, { lw: 1.2 });
    P.stroke(cr([[w - 34, y - 19], [w - 39, y - 21], [w - 40, y - 26]], false, 3), '#c4dcf8', 2.4);
    P.add(ell(w - 28, y - 28.6, 2, 1.8), '#f0546c', true, { lw: 0.9 });
    P.stroke(cr([[w - 21, y - 24], [w - 15.6, y - 22], [w - 21, y - 18]], false, 3), '#9cc4f0', 1.8);
  },
  flour: (P, c) => {
    const w = c.w / 2;
    const y = c.deep - 7;
    shelf(P, -w + 8, -w + 62, 58);
    for (const x of [18, 35, 52]) loaf(P, -w + x, 58, 0.95);
    shelf(P, -w + 6, -w + 54, 82);
    for (const x of [16, 32]) loaf(P, -w + x, 82, 0.8);
    jar(P, -w + 46, 82, '#ff8cb4', 9);
    // the trough the dough sits in, and the chute the flour comes down
    const tub = poly(soft([[-33, y - 24], [31, y - 24], [25, y], [-27, y]], 3));
    P.add(tub, lin(-30, 0, 30, 0, [[0, WOOD[0]], [0.5, WOOD[1]], [1, WOOD[3]]]), true, { lw: 1.4 });
    for (const x of [-21, -11, 0, 10, 20]) P.stroke([[x, y - 24], [x * 0.84, y]], rgba(WOOD[3], 0.5), 1.1, { clip: tub });
    for (const q of [17, 6]) P.detail(poly(ribbon(cr([[-34, y - q - 1], [0, y - q + 1], [32, y - q - 1]], false, 5), () => 3.2, { n: 2 })), lin(-30, 0, 30, 0, [[0, '#fff0b4'], [1, '#dca86c']]), { clip: tub });
    P.add(poly(soft([[w - 34, 32], [w - 14, 32], [w - 19, 52], [w - 29, 52]], 2)), lin(w - 34, 0, w - 14, 0, [[0, '#f4f8ff'], [1, '#a8b4d4']]), true, { lw: 1.4 });
  },
  capsules: (P, c) => {
    const w = c.w / 2;
    const y = c.deep - 7;
    // the hopper, full to the brim (the tube up to the machine is drawn live)
    P.add(poly(soft([[-w + 8, 62], [-10, 62], [-14, y - 2], [-w + 18, y - 2]], 6)), lin(-w, 0, 0, 0, [[0, 'rgba(255,255,255,0.45)'], [1, 'rgba(160,230,240,0.25)']]), true, { lw: 1.6 });
    P.add(poly(soft([[-w + 4, 58], [-6, 58], [-6, 63], [-w + 4, 63]], 2)), '#ff9cc0', true, { lw: 1.3 });
    shelf(P, 22, w - 8, 72);
    for (const [x, col] of [[31, '#ff94b4'], [45, '#7cccf0'], [58, '#ffdc74']]) {
      half(P, x, 66, 5.8, col);
    }
  },
  gears: (P, c) => {
    const y = c.deep - 7;
    // the bed stone on its frame (the running stone turns live)
    P.add(poly(soft([[16, y - 22], [60, y - 22], [60, y - 12], [16, y - 12]], 4)), lin(16, 0, 60, 0, [[0, '#fffaff'], [1, '#c0acd0']]), true, { lw: 1.5 });
    P.add(poly(soft([[22, y - 12], [54, y - 12], [52, y], [24, y]], 2)), lin(22, 0, 54, 0, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lw: 1.4 });
  },
  cistern: (P, c) => {
    const w = c.w / 2;
    // iron rungs let into the wall, down into the water
    for (let k = 0; k < 5; k++) {
      const q = 50 + k * 10;
      P.detail(poly(ribbon([[w - 20, q + 3], [w - 7, q + 3]], () => 3, { n: 2 })), 'rgba(50,60,120,0.3)', { blur: 1.4 });
      P.add(poly(ribbon(cr([[w - 21, q - 2], [w - 20, q + 1], [w - 13.5, q + 1.6], [w - 7, q + 1], [w - 6, q - 2]], false, 4), () => 2.6, { n: 2 })), lin(0, q - 2, 0, q + 3, [[0, '#f4f8ff'], [1, '#a8b8dc']]), true, { lw: 0.9 });
    }
    for (let k = 0; k < 8; k++) {
      const x = -w + 20 + k * 18;
      const l = 12 + 11 * hash(k + 5);
      const line = cr([[x, c.top - 2], [x + 2, c.top + l * 0.5], [x - 1 + 3 * hash(k), c.top + l]], false, 3);
      P.stroke(line, GRASS[3], 1.3);
      for (let q = 1; q < line.length; q++) for (const s of [-1, 1]) P.add(ell(line[q][0] + s * (2.8 - q * 0.24), line[q][1] + 1, 3.1 - q * 0.22, 1.5 - q * 0.06, s * 0.75), GRASS[1 + ((q + k) % 3)], true, { lw: 0.7 });
    }
  },
  lab: (P, c) => {
    const w = c.w / 2;
    const y = c.deep - 7;
    shelf(P, -w + 24, -w + 66, 62);
    jar(P, -w + 33, 62, '#9cf06c');
    jar(P, -w + 46, 62, '#f05cc8', 8);
    jar(P, -w + 58, 62, '#54d8ec', 12);
    // the plan, chalked up: the windmill, herself on top of it, and an arrow off to a heart
    const bd = poly(soft([[6, 46], [56, 44], [57, 79], [7, 80]], 2));
    for (const [a, b, e, f] of [[2, 41, 59, 5], [2, 78, 60, 5]]) timber(P, a, b, e, f, { lw: 1 });
    for (const a of [2, 56]) timber(P, a, 41, 5, 42, { lw: 1 });
    P.add(bd, lin(0, 44, 0, 80, [[0, '#5c8c80'], [1, '#487468']]), true, { lw: 1 });
    P.detail(ell(30, 62, 18, 7, -0.3), 'rgba(255,255,255,0.12)', { clip: bd, blur: 5 });
    const k = (pts, col = 'rgba(255,255,255,0.9)') => P.stroke(pts, col, 1.2, { clip: bd });
    k([[16, 75], [18, 61], [24, 61], [26, 75]]);
    k([[13, 54], [29, 68]]);
    k([[29, 54], [13, 68]]);
    k(cr([[20, 52], [21, 47.6], [23, 52]], false, 2), '#d8a4ff');
    k(cr([[32, 70], [38, 62], [44, 60]], false, 4), '#ffd848');
    k([[41, 58], [45, 60], [42, 63]], '#ffd848');
    k(cr([[48, 72], [46, 68], [49, 66.4], [51, 68.4], [53, 66.6], [54, 70], [50.6, 75], [48, 72]], false, 3), '#ff8cb4');
    // her cauldron on its three legs
    for (const x of [-24, -2]) P.add(poly(cr([[x - 2, y - 7], [x + 2, y - 7], [x + (x < -10 ? -1 : 3), y], [x + (x < -10 ? -4 : 0), y]], true, 3)), '#7c64a4', true, { lw: 1 });
    const pot = poly(cr([[-27, y - 22], [-33, y - 14], [-29, y - 6], [-18, y - 2.6], [-8, y - 2.6], [3, y - 6], [7, y - 14], [1, y - 22]], true, 6));
    P.add(pot, rad(-20, y - 18, 34, [[0, '#c8b0ec'], [0.5, '#9478bc'], [1, '#64488c']]), true, { lw: 1.4 });
    P.detail(ell(-24, y - 14, 3, 6, 0.3), 'rgba(255,255,255,0.6)', { clip: pot, blur: 1.6 });
    P.add(poly(soft([[-32, y - 27], [6, y - 27], [6, y - 21.4], [-32, y - 21.4]], 2.6)), lin(0, y - 27, 0, y - 21, [[0, '#d4bcf4'], [1, '#8c70b4']]), true, { lw: 1.2 });
    // a chest with far too many locks
    const lid = poly(cr([[w - 35, y - 10], [w - 34, y - 16], [w - 28, y - 19], [w - 14, y - 19], [w - 8, y - 16], [w - 7, y - 10]], true, 5));
    P.add(poly(soft([[w - 34, y - 11], [w - 8, y - 11], [w - 8, y], [w - 34, y]], 2)), lin(0, y - 11, 0, y, [[0, '#f0a0bc'], [1, '#b86890']]), true, { lw: 1.2 });
    P.add(lid, lin(0, y - 19, 0, y - 9, [[0, '#ffc4d4'], [1, '#e08cac']]), true, { lw: 1.2 });
    P.detail(poly(ribbon([[w - 34, y - 10], [w - 8, y - 10]], () => 2, { n: 2 })), '#ffe49c');
    for (const x of [w - 29, w - 21, w - 13]) {
      P.stroke(cr([[x - 1.6, y - 8], [x - 1.6, y - 10.6], [x + 1.6, y - 10.6], [x + 1.6, y - 8]], false, 3), YEL[3], 1);
      P.add(poly(soft([[x - 2.6, y - 8.4], [x + 2.6, y - 8.4], [x + 2.4, y - 3.6], [x - 2.4, y - 3.6]], 1.2)), lin(0, y - 8, 0, y - 4, [[0, YEL[0]], [1, YEL[2]]]), true, { lw: 0.8 });
    }
  },
};
export const cellarPiece = (id) => {
  const c = cellar(id);
  const pc = piece(`sv:cellar:${id}`, [-c.w / 2 - 12, c.top - 12, c.w / 2 + 12, c.deep + 10], (P) => {
    room(P, c, WALLS[id]);
    ROOMS[id](P, c);
  }, { out: OWN, lw: 1.6 });
  pc.plant = false;
  return pc;
};
// The giant turnip: round its crown (0, 0).
export const turnipPiece = () => piece('sv:turnip', [-62, -26, 62, 64], (P) => {
  for (const [a, l] of [[-1, 22], [-0.5, 26], [0, 25], [0.5, 26], [1, 22]]) P.add(poly(ribbon(cr([[a * 5, 2], [a * 14, -l * 0.5], [a * 30, -l * 0.8]], false, 5), (u) => 3 + 9 * Math.sin(u * 2.9))), lin(0, -l, 0, 2, [[0, GRASS[1]], [1, GRASS[3]]]), true, { lw: 1.5 });
  const b = poly(cr([[0, 0], [-30, 2], [-50, 16], [-46, 36], [-22, 50], [-6, 56], [4, 63], [8, 55], [24, 49], [46, 36], [50, 16], [30, 2]], true, 6));
  P.add(b, rad(-16, 14, 72, [[0, '#ffffff'], [0.45, '#fff0f4'], [1, '#dca0b8']]), true, { lw: 2 });
  P.detail(poly(cr([[-54, -6], [54, -6], [54, 15], [34, 21], [16, 16], [-4, 22], [-24, 17], [-42, 22], [-54, 16]], true, 4)), lin(0, 0, 0, 22, [[0, '#e474b4'], [1, 'rgba(248,160,204,0.8)']]), { clip: b });
  P.detail(ell(-26, 11, 14, 5, -0.4), 'rgba(255,255,255,0.8)', { clip: b, blur: 3 });
  P.detail(ell(38, 30, 14, 22), 'rgba(184,100,156,0.3)', { clip: b, blur: 7 });
  for (const [x, y, l] of [[-34, 33, 13], [20, 36, 15], [-10, 44, 10], [34, 27, 9]]) P.stroke(cr([[x, y], [x + l * 0.5, y + 1.6], [x + l, y]], false, 3), 'rgba(190,100,140,0.5)', 1.5, { clip: b });
  // the rope round its neck
  P.add(poly(ribbon(cr([[-12, -0.6], [0, 1.6], [12, -0.6]], false, 5), () => 4.4, { n: 2 })), lin(-12, 0, 12, 0, [[0, '#fff0cc'], [1, '#e0b484']]), true, { lw: 1.1 });
  for (const q of [-8, -4, 0, 4, 8]) P.stroke([[q - 1, 2.6], [q + 1.4, -1.6]], 'rgba(184,128,108,0.6)', 0.9);
}, { out: OWN, lw: 1.8 });
const heapPiece = () => piece('sv:heap', [-78, -24, 78, 3], (P) => {
  const b = poly([[-76, 1], ...cr([[-74, 0], [-60, -8], [-44, -13], [-30, -10], [-14, -15], [0, -11], [16, -16], [32, -11], [48, -14], [62, -7], [74, 0]], false, 6), [76, 1]]);
  P.add(b, lin(0, -17, 0, 1, [[0, '#e4ac84'], [0.5, '#bc7c6c'], [1, '#94606c']]), true, { lw: 1.6 });
  P.detail(poly(ribbon(cr([[-60, -7], [-44, -11.6], [-30, -8.6], [-14, -13.6], [0, -9.6], [16, -14.6], [32, -9.6], [48, -12.6], [60, -7]], false, 5), () => 3.4, { n: 2 })), 'rgba(255,224,184,0.6)', { clip: b, blur: 1.2 });
  for (const [x, y, r] of [[-50, -4, 3.4], [-20, -5, 2.6], [10, -4, 3.8], [38, -5, 3], [56, -3, 2.4]]) P.add(ell(x, y, r * 1.2, r * 0.8), '#ecd4dc', true, { lw: 1 });
}, { out: OWN, lw: 1.5 });
const doughPiece = () => piece('sv:dough', [-32, -30, 32, 4], (P) => {
  const b = poly(cr([[-27, 2], [-29, -9], [-18, -21], [0, -26], [18, -21], [29, -9], [27, 2]], true, 5));
  P.add(b, rad(-8, -16, 40, [[0, '#ffffff'], [0.6, '#fff2d8'], [1, '#ecc49c']]), true, { lw: 1.6 });
  P.detail(ell(-9, -17, 10, 4.4, -0.4), 'rgba(255,255,255,0.95)', { clip: b, blur: 2.4 });
  P.detail(ell(16, -5, 12, 12), 'rgba(224,160,132,0.34)', { clip: b, blur: 5 });
  for (let k = 0; k < 12; k++) P.detail(ell(-20 + 40 * hash(k * 3), -18 + 12 * hash(k * 5), 1.1, 0.8), 'rgba(255,255,255,0.9)', { clip: b });
}, { out: OWN, lw: 1.5 });
const CAPS = ['#ff94b4', '#ffdc74', '#7cccf0', '#a4e084', '#c0a0f4'];
const capsulePiece = (v) => piece(`sv:capsule:${v}`, [-8, -8, 8, 8], (P) => {
  half(P, 0, 0, 6, CAPS[v]);
}, { out: OWN, lw: 1.2 });

// ---------- What moves down there ----------
const stroke = (ctx, pts, c, w) => {
  ctx.strokeStyle = c;
  ctx.lineWidth = w;
  ctx.beginPath();
  pts.forEach((p, i) => ctx[i ? 'lineTo' : 'moveTo'](...p));
  ctx.stroke();
};
const ball = (ctx, x, y, r, c) => {
  ctx.fillStyle = c;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
};
// a pipe or a pole along a line: its own deeper edge, its body, the light down one side (no dark line round it)
const pipe = (ctx, pts, w, [edge, body, light]) => {
  stroke(ctx, pts, edge, w);
  stroke(ctx, pts, body, w - 2);
  stroke(ctx, pts.map(([a, b]) => [a - w * 0.18, b - w * 0.1]), light, w * 0.22);
};
const GLASSY = ['#68a8bc', '#a8e4e4', 'rgba(255,255,255,0.75)'];
const LEAD = ['#8c9cc8', '#ccdaf4', 'rgba(255,255,255,0.9)'];
const LILAC = ['#8c6cc4', '#c0a0f4', 'rgba(255,255,255,0.8)'];
const OAK = [WOOD[3], WOOD[1], WOOD[0]];
// the cellars' lamps: a little glass one in a brass cap, on its ring
const lampletPiece = () => piece('sv:lamplet', [-9, -18, 9, 10], (P) => {
  P.stroke([[0, -16], [0, -9]], '#c89c84', 1.3);
  P.add(poly(cr([[-4, -5.4], [-5.4, 0], [-3.4, 5.4], [0, 7], [3.4, 5.4], [5.4, 0], [4, -5.4]], true, 5)), rad(0, 1, 8, [[0, '#ffffff'], [0.5, '#fff4c4'], [1, '#ffd48c']]), true, { lw: 1 });
  P.add(poly(cr([[-5, -5], [-3, -8.4], [0, -9.6], [3, -8.4], [5, -5], [0, -4.4]], true, 4)), lin(-5, 0, 5, 0, [[0, YEL[0]], [1, YEL[2]]]), true, { lw: 0.9 });
  P.add(poly(soft([[-2.6, 6], [2.6, 6], [2, 8.4], [-2, 8.4]], 0.8)), YEL[1], true, { lw: 0.8 });
}, { out: OWN, lw: 1 });
const lantern = (ctx, x, y, time, c = '#ffc060', r = 46) => {
  glow(ctx, x, y, r, c, 0.5 * (0.8 + 0.12 * Math.sin(time * 7 + x) * Math.sin(time * 2.7)));
  at(ctx, lampletPiece(), x, y, 0.04 * Math.sin(time * 1.2 + x));
};
const runnerStone = () => piece('sv:runstone', [-23, -8, 23, 8], (P) => {
  const b = poly(soft([[-20, -5.4], [20, -5.4], [20, 5.4], [-20, 5.4]], 4));
  P.add(b, lin(0, -5, 0, 5, [[0, '#ffffff'], [0.5, '#f0e4fa'], [1, '#c8b4dc']]), true, { lw: 1.2 });
  for (const q of [-13, -5, 4, 12]) P.stroke([[q, -5], [q + 2, 5]], 'rgba(156,128,184,0.4)', 1, { clip: b });
}, { out: OWN, lw: 1.2 });
const boatlet = () => piece('sv:boatlet', [-13, -15, 13, 5], (P) => {
  // a folded paper boat: its sail in two facets, its hull in two more
  P.add(poly([[0, -12.6], [5, -3.6], [-5, -3.6]]), '#ffffff', true, { lw: 0.9 });
  P.detail(poly([[0, -12.6], [5, -3.6], [0.6, -3.6]]), '#e4e0f4');
  P.add(poly(soft([[-11, -4.6], [0, -2.6], [11, -4.6], [6.4, 2.4], [-6.4, 2.4]], 0.6)), '#ffffff', true, { lw: 0.9 });
  P.detail(poly([[0, -2.4], [10.4, -4.2], [6.2, 2.2], [1.4, 2.2]]), '#dcdcf4');
  P.stroke([[-8.6, -2.4], [-1, -1]], '#ffb0c8', 1);
}, { out: OWN, lw: 1 });
// the festival's paper lanterns: unlit and packed away since the wind stopped; every one lit once it's back
const PAPER = [['#ffb4cc', '#ff5c90'], ['#fff0a0', '#f8b430'], ['#b0ecff', '#3cb0e4'], ['#d4ffb4', '#68cc5c'], ['#dcc4ff', '#9468e8']];
const paperPiece = (v) => piece(`sv:paper:${v}`, [-12, -5, 12, 26], (P) => {
  const b = poly(cr([[-4, 1], [-10, 8], [-9, 15], [-4, 20], [4, 20], [9, 15], [10, 8], [4, 1]], true, 5));
  P.add(b, rad(-3, 8, 16, [[0, PAPER[v][0]], [1, PAPER[v][1]]]), true, { lw: 1.4 });
  for (const q of [-4.4, 0, 4.4]) P.stroke(cr([[q * 0.4, 1], [q * 1.5, 10], [q * 0.4, 20]], false, 4), rgba(DARK, 0.28), 0.9, { clip: b });
  for (const q of [0, 20]) P.add(poly(soft([[-4.6, q - 1.6], [4.6, q - 1.6], [4.6, q + 1.6], [-4.6, q + 1.6]], 1)), YEL[2], true, { lw: 1 });
  P.stroke([[0, 21], [0, 25]], '#ff5c7c', 1.8);
}, { out: OWN, lw: 1.3 });
const LIFE = {
  lanterns(ctx, c, T, time) {
    const w = c.w / 2;
    const lit = T.wind ? 1 : 0;
    const on = (u) => [-w + 14 + (c.w - 28) * u, c.top + 9 + 11 * Math.sin(u * Math.PI)];
    glow(ctx, 0, 66, 74, '#ffc46c', 0.16 + 0.3 * lit);
    cord(ctx, Array.from({ length: 15 }, (_, k) => on(k / 14)), 1.4);
    for (let k = 0; k < 5; k++) {
      const [x, y] = on((k + 0.5) / 5);
      if (lit) glow(ctx, x, y + 12, 24, PAPER[k][0], 0.6 + 0.1 * Math.sin(time * 3 + k));
      at(ctx, paperPiece(k), x, y + 1, 0.05 * Math.sin(time * 1.1 + k) + 0.16 * T.beat * Math.sin(time * 6 + k * 1.4), 0.86);
    }
    if (!lit) lantern(ctx, w - 24, c.top + 46, time, '#ffc060', 40);
  },
  turnip(ctx, c, T, time) {
    const y = c.deep - 7;
    // up it comes on the heave... and down it settles again
    const up = 9 * T.beat;
    lantern(ctx, c.w / 2 - 22, c.top + 24, time);
    ctx.save();
    ctx.beginPath();
    ctx.rect(-90, 0, 180, y);
    ctx.clip();
    cord(ctx, [[0, c.top - 2], [0, y - 50 - up]], 3);
    at(ctx, turnipPiece(), 0.8 * T.beat * Math.sin(time * 22), y - 46 - up, 0.02 * T.beat * Math.sin(time * 19));
    drawGear(ctx, 0, c.top + 7, 9, T.a * 2.2);
    // the heap of earth it's stuck in, and the crumbs that jump
    ctx.restore();
    at(ctx, heapPiece(), 0, y);
    for (let k = 0; k < 9; k++) {
      const u = (time * 1.7 + k * 0.37) % 1;
      ball(ctx, -50 + k * 12.4 + (k - 4) * 2 * u, y - 12 - (4 + 18 * hash(k) * T.beat) * 4 * u * (1 - u), 1.6 + hash(k * 3), '#c0785c');
    }
  },
  flour(ctx, c, T, time) {
    const y = c.deep - 7;
    const w = c.w / 2;
    lantern(ctx, 18, c.top + 22, time, '#ffb054', 56);
    // the dough: rising all the while, and thumped by the paddle on every heave
    const rise = 0.5 + 0.5 * Math.sin(time * 0.7);
    at(ctx, doughPiece(), -1, y - 21, 0, 0.9 + 0.1 * T.beat, (0.8 + 0.16 * rise) * (1 - 0.24 * T.beat));
    const py = y - 58 + 10 * T.beat;
    pipe(ctx, [[-2, py - 10], [-2, py + 11]], 5, OAK);
    drawGear(ctx, -2, y - 66, 10, T.a * 2);
    // flour pouring down the chute on to the pile
    at(ctx, sackPiece(0), w - 22, y - 31, 0.03, 0.96);
    at(ctx, sackPiece(0), w - 44, y - 25, -0.1, 0.78);
    for (let k = 0; k < 10; k++) if (hash(k) < 0.3 + T.beat) ball(ctx, w - 24 + 5 * (hash(k * 3) - 0.5), 52 + ((time * 1.5 + k / 10) % 1) * 24, 1.6, 'rgba(255,255,255,0.9)');
  },
  capsules(ctx, c, T, time) {
    const w = c.w / 2;
    const y = c.deep - 7;
    glow(ctx, 0, 70, 70, '#a4fff0', 0.22);
    for (let k = 0; k < 13; k++) {
      const row = Math.floor(k / 5);
      at(ctx, capsulePiece(k % 5), -w + 23 + (k % 5) * 9 + (row % 2) * 4, y - 9 - row * 9 - 3 * T.beat * Math.abs(Math.sin(time * 9 + k)), k + 0.4 * T.beat * Math.sin(time * 8 + k), 0.82);
    }
    // the tube: out of the hopper's foot, up through the roof to the machine, one capsule after another
    const path = [[-12, y - 8], [2, y - 8], [8, y - 16], [8, 3]];
    stroke(ctx, path, GLASSY[0], 15.4);
    stroke(ctx, path, GLASSY[1], 13);
    const len = [0];
    for (let i = 1; i < path.length; i++) len.push(len[i - 1] + Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]));
    const all = len[len.length - 1];
    for (let k = 0; k * 16 < all; k++) {
      const s = (T.a * 12 + k * 16) % (Math.ceil(all / 16) * 16);
      if (s > all) continue;
      const i = Math.max(1, len.findIndex((l) => l >= s));
      const u = (s - len[i - 1]) / (len[i] - len[i - 1]);
      at(ctx, capsulePiece(k % 5), path[i - 1][0] + (path[i][0] - path[i - 1][0]) * u, path[i - 1][1] + (path[i][1] - path[i - 1][1]) * u, s * 0.1, 0.8);
    }
    stroke(ctx, [[4, y - 20], [4, c.top]], 'rgba(255,255,255,0.75)', 2);
    drawGear(ctx, 30, y - 12, 10, T.a * 2);
  },
  gears(ctx, c, T, time) {
    const y = c.deep - 7;
    lantern(ctx, 48, c.top + 24, time, '#ffc060', 60);
    // the shaft down from the sails, the great wheel, its little ones
    pipe(ctx, [[-17, c.top], [-17, c.top + 42]], 9, OAK);
    drawGear(ctx, -17, 78, 25, T.a * 0.7, 16);
    drawGear(ctx, 21, 68, 11, -T.a * 0.7 * (16 / 7), 7);
    drawGear(ctx, -49, 55, 9, -T.a * 0.7 * (16 / 7), 7);
    at(ctx, runnerStone(), 38 + 0.8 * T.beat * Math.sin(time * 26), y - 27);
    // flour sifting out between the stones
    for (let k = 0; k < 14; k++) {
      const u = (time * 1.3 + k / 14) % 1;
      ball(ctx, 38 + (k % 2 ? 1 : -1) * (19 + u * 7), y - 22 + u * 20, 1.8, `rgba(255,255,255,${(0.25 + 0.75 * T.beat) * (1 - u)})`);
    }
  },
  cistern(ctx, c, T, time) {
    const w = c.w / 2;
    const y = c.deep - 7;
    const lv = 72 + 5 * T.beat + 1.2 * Math.sin(time * 1.1);
    const top = (x) => lv + 1.2 * Math.sin(x * 0.12 + time * 2.4) * (0.4 + T.beat);
    const g = ctx.createLinearGradient(0, lv, 0, y + 6);
    g.addColorStop(0, '#a4f0fc');
    g.addColorStop(0.15, '#58c8ec');
    g.addColorStop(1, '#2c64b4');
    const line = [];
    for (let x = -w + 1; x < w - 1; x += 6) line.push([x, top(x)]);
    line.push([w - 1, top(w - 1)]);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(-w + 1, y + 6);
    for (const p of line) ctx.lineTo(...p);
    ctx.lineTo(w - 1, y + 6);
    ctx.closePath();
    ctx.fill();
    stroke(ctx, line, 'rgba(255,255,255,0.9)', 1.6);
    // the pump: a pipe down from the fountain, water going up it on the heave, its yellow wheel and rod
    pipe(ctx, [[0, 4], [0, y - 9]], 11.4, LEAD);
    ctx.fillStyle = `rgba(80,200,240,${0.25 + 0.7 * T.beat})`;
    for (let k = 0; k < 6; k++) {
      ctx.beginPath();
      ctx.ellipse(-1, y - 14 - ((T.a * 0.8 + k / 6) % 1) * (y - 24), 2.4, 4.4, 0, 0, TAU);
      ctx.fill();
    }
    drawGear(ctx, -32, 54, 11, T.a * 1.8);
    const rod = [[-32 + 6 * Math.cos(T.a * 1.8), 54 + 6 * Math.sin(T.a * 1.8)], [-3, 60]];
    pipe(ctx, rod, 4.4, [YEL[3], YEL[2], YEL[0]]);
    // somebody's lost paper boat, going round and round
    const bx = 42 + 20 * Math.sin(time * 0.35);
    ctx.save();
    ctx.translate(bx, top(bx));
    ctx.rotate(0.06 * Math.sin(time * 1.7));
    at(ctx, boatlet(), 0, 0);
    ctx.restore();
    for (let k = 0; k < 4; k++) {
      const u = (time * 0.4 + k / 4) % 1;
      ctx.strokeStyle = `rgba(255,255,255,${0.8 * (1 - u)})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(-52 + k * 32, y - u * (y - lv - 6), 1.6, 0, TAU);
      ctx.stroke();
    }
  },
  lab(ctx, c, T, time) {
    const y = c.deep - 7;
    const f = 0.75 + 0.25 * Math.sin(time * 5) * Math.sin(time * 2.3);
    // the fire, the green stew and its bubbles
    glow(ctx, -13, y - 28, 44, '#9cff6c', 0.55 * f);
    for (const [dx, h, col] of [[-21, 7, '#ff8cd0'], [-13, 10, '#ff8cd0'], [-5, 7, '#ff8cd0'], [-13, 6, '#ffd0ec'], [-21, 4, '#ffd0ec'], [-5, 4, '#ffd0ec']]) {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(dx - 3.6, y);
      ctx.quadraticCurveTo(dx - 4, y - h * 0.6, dx + Math.sin(time * 9 + dx), y - h * (0.8 + 0.3 * f));
      ctx.quadraticCurveTo(dx + 4, y - h * 0.6, dx + 3.6, y);
      ctx.fill();
    }
    ctx.fillStyle = '#a8ec74';
    ctx.beginPath();
    ctx.ellipse(-13, y - 25.6, 16, 2.8, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#dcffa8';
    ctx.beginPath();
    ctx.ellipse(-16, y - 26.2, 9, 1.2, 0, 0, TAU);
    ctx.fill();
    for (let k = 0; k < 6; k++) {
      const u = (time * (0.5 + 0.1 * (k % 3)) + k / 6) % 1;
      const [x, r] = [-24 + k * 4.4 + 2 * Math.sin(time * 2 + k), 1.4 + 3 * u];
      ball(ctx, x, y - 28 - u * 30, r, `rgba(190,255,130,${0.85 * (1 - u)})`);
      ball(ctx, x - r * 0.3, y - 28 - u * 30 - r * 0.3, r * 0.34, `rgba(255,255,255,${0.9 * (1 - u)})`);
    }
    // her spyglass: up through the roof and out beside the tower, having a look about
    pipe(ctx, [[-SPY + 8, 73], [-SPY, 73], [-SPY, 2]], 6.4, LILAC);
  },
};
export function drawCellar(ctx, map, id, time) {
  const c = cellar(id);
  ctx.save();
  ctx.translate(c.x, groundY(c.x));
  at(ctx, cellarPiece(id), 0, 0);
  LIFE[id](ctx, c, turnOf(map, time), time);
  ctx.restore();
}
// The top of Malvina's spyglass, poking out of the lane by her tower: it turns to watch you go by, and ducks when you
// stop right over it.
export function drawSpyglass(ctx, map, time) {
  const x = cellar('lab').x - SPY;
  const y = groundY(x);
  const you = map.svYou;
  const st = (map.svSpy ??= { d: 0, s: 0, t: time });
  const k = 1 - Math.exp(-clamp(time - st.t, 0, 0.1) * 6);
  st.d += ((you ? clamp((you.x - x) / 60, -1, 1) : Math.sin(time * 0.4)) - st.d) * k;
  st.s += ((you && Math.abs(you.x - x) < 22 ? 1 : 0) - st.s) * k;
  st.t = time;
  const top = y - 15 + 11 * st.s;
  const line = [[x, y + 3], [x, top], [x + 9 * st.d, top]];
  pipe(ctx, line, 6.4, LILAC);
  ctx.fillStyle = '#d4fcff';
  ctx.strokeStyle = LILAC[0];
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.ellipse(x + 10 * st.d, top, 1.4 + 2.2 * (1 - Math.abs(st.d)), 3.6, 0, 0, TAU);
  ctx.fill();
  ctx.stroke();
}
