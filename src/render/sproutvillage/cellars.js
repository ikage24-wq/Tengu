// What's under the village: six cellars cut open by the hill's side, so the lane's feet have a life of their own. Each
// belongs to the house over it, and most are hitched to the one rope (machine.js): the farm's giant turnip that every
// heave nearly pulls out; Poppy's dough; the capsules on their way up to the machine; the mill's gears and stones; the
// fountain's cistern; and Malvina's secret laboratory, which nobody is supposed to have noticed.
import { TAU, cr, poly, ell, rgba, mixHex, lin, rad, ribbon, piece, clamp } from '../bossart/kit.js';
import { hash, at, glow } from '../canopydoor/paint.js';
import { soft } from '../sunnydock/paint.js';
import { OUT, WOOD, GRASS } from './ground.js';
import { CELLARS, groundY } from './layout.js';
import { drawGear, turnOf, cord, sackPiece, YEL } from './machine.js';

const DARK = '#2c1838';
const SPY = 62; // how far left of the lab's middle Malvina's spyglass goes up (clear of where she stands)
const cellar = (id) => CELLARS.find((c) => c.id === id);
const WALLS = {
  lanterns: { rim: ['#ffd49c', '#b4645c'], back: ['#5c2c5c', '#a85870'], floor: ['#f0b47c', '#7c3c50'] },
  turnip: { rim: ['#e8b078', '#a4604c'], back: ['#7c4448', '#b06c50'], floor: ['#c88850', '#7c4444'] },
  flour: { rim: ['#f49478', '#a8444c'], back: ['#8c4450', '#d47c5c'], floor: ['#f4c88c', '#94543c'] },
  capsules: { rim: ['#9ce4d4', '#347c84'], back: ['#24506c', '#4c9ca4'], floor: ['#b4f0dc', '#34707c'] },
  gears: { rim: ['#f8e4cc', '#a87c74'], back: ['#5c3850', '#a87060'], floor: ['#ecc08c', '#7c4840'] },
  cistern: { rim: ['#d4e4fc', '#6c84bc'], back: ['#243c74', '#4c80bc'], floor: ['#a4c8ec', '#3c5c9c'] },
  lab: { rim: ['#c8a0f4', '#5c3490'], back: ['#2c1450', '#6c3ca4'], floor: ['#9c6cd4', '#3c1c68'] },
};
// The room itself: a rounded hole with a rim of stones, its back wall, its floor. Drawn round (0, the lane).
function room(P, c, C) {
  const w = c.w / 2;
  const shape = (m) => poly([[-w - m, c.deep + m], ...cr([[-w - m, c.top + 26], [-w + 12, c.top + 6 - m], [0, c.top - m], [w - 12, c.top + 6 - m], [w + m, c.top + 26]], false, 8), [w + m, c.deep + m]]);
  const rim = shape(7);
  P.add(rim, lin(0, c.top, 0, c.deep, [[0, C.rim[0]], [1, C.rim[1]]]), true, { lw: 1.8, lc: DARK });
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
    P.stroke([[b[0] - nx * 5, b[1] - ny * 5], [b[0] + nx * 5, b[1] + ny * 5]], rgba(DARK, 0.55), 1.4, { clip: rim });
  }
  const hole = shape(0);
  P.add(hole, lin(0, c.top, 0, c.deep, [[0, C.back[0]], [1, C.back[1]]]), true, { lw: 1.6, lc: DARK });
  for (let row = 0; row < 8; row++) for (let k = -8; k <= 8; k++) if (hash(row * 13 + k * 3 + c.x) > 0.62) {
    const [x, y] = [k * 15 + (row % 2) * 7, c.top + 8 + row * 11];
    P.detail(poly(soft([[x, y], [x + 12, y], [x + 12, y + 8], [x, y + 8]], 2.4)), rgba(C.rim[0], 0.13), { clip: hole });
  }
  P.detail(poly([[-w, c.top - 4], [w, c.top - 4], [w, c.top + 22], [-w, c.top + 22]]), lin(0, c.top, 0, c.top + 22, [[0, rgba(DARK, 0.5)], [1, rgba(DARK, 0)]]), { clip: hole });
  P.add(poly([[-w, c.deep - 7], [w, c.deep - 7], [w, c.deep], [-w, c.deep]]), lin(0, c.deep - 7, 0, c.deep, [[0, C.floor[0]], [1, C.floor[1]]]), true, { lw: 1.2, lc: DARK });
}
const shelf = (P, x0, x1, y) => {
  P.add(poly(soft([[x0, y], [x1, y], [x1, y + 4], [x0, y + 4]], 1)), lin(0, y, 0, y + 4, [[0, WOOD[0]], [1, WOOD[3]]]), true, { lw: 1.2, lc: DARK });
  for (const x of [x0 + 5, x1 - 5]) P.stroke([[x, y + 4], [x, y + 8]], WOOD[3], 2);
};
const loaf = (P, x, y, s = 1) => {
  P.add(poly(cr([[x - 8 * s, y], [x - 8 * s, y - 5 * s], [x - 3 * s, y - 8 * s], [x + 4 * s, y - 8 * s], [x + 8 * s, y - 5 * s], [x + 8 * s, y]], true, 4)), lin(0, y - 8 * s, 0, y, [[0, '#ffe094'], [0.5, '#f0a04c'], [1, '#b8602c']]), true, { lw: 1.2, lc: '#5c2c30' });
  for (const q of [-3, 1, 5]) P.stroke([[x + q * s, y - 6.6 * s], [x + (q - 2) * s, y - 4 * s]], '#fff2c4', 1.1);
};
const jar = (P, x, y, c, h = 11) => {
  const b = poly(soft([[x - 5, y - h], [x + 5, y - h], [x + 6, y], [x - 6, y]], 2));
  P.add(b, lin(x - 6, 0, x + 6, 0, [[0, mixHex(c, '#ffffff', 0.6)], [0.4, c], [1, mixHex(c, DARK, 0.35)]]), true, { lw: 1.2, lc: DARK });
  P.add(poly(soft([[x - 5.6, y - h - 3], [x + 5.6, y - h - 3], [x + 5.6, y - h], [x - 5.6, y - h]], 1)), '#fff0d0', true, { lw: 1, lc: DARK });
  P.stroke([[x - 3, y - h + 3], [x - 3.4, y - 3]], 'rgba(255,255,255,0.85)', 1.3);
};
const BOXES = [[-64, 0, 34, 26], [-26, 0, 30, 22], [-56, 26, 26, 20], [34, 0, 36, 28], [40, 28, 24, 18]]; // [x, up, w, h]
const ROOMS = {
  lanterns: (P, c) => {
    const y = c.deep - 7;
    for (const [i, [x, up, w, h]] of BOXES.entries()) {
      const [x1, y1, y0] = [x + w, y - up, y - up - h];
      // (an open one shows the folded paper lanterns inside)
      if (i === 1 || i === 4) for (let k = 0; k < 3; k++) P.add(ell(x + w * (0.22 + k * 0.28), y0 - 1.5, 5, 5.4), ['#ff6f9c', '#ffd848', '#54c8ec'][(k + i) % 3], true, { lw: 1.2, lc: DARK });
      P.add(poly(soft([[x, y0], [x1, y0], [x1, y1], [x, y1]], 1.6)), lin(0, y0, 0, y1, [[0, WOOD[0]], [0.4, WOOD[1]], [1, WOOD[2]]]), true, { lw: 1.4, lc: DARK });
      for (let q = y0 + 8; q < y1 - 3; q += 8) P.stroke([[x + 1, q], [x1 - 1, q]], rgba(WOOD[4], 0.55), 1);
      for (const e of [x + 3.4, x1 - 3.4]) P.stroke([[e, y0 + 1], [e, y1 - 1]], WOOD[2], 3);
      if (i !== 1 && i !== 4) P.add(ell((x + x1) / 2, (y0 + y1) / 2, 5, 5.6), ['#ff6f9c', 0, '#8ce06c', '#ffb03c'][i], true, { lw: 1.2, lc: DARK });
    }
    // the ladder nobody has put back up
    for (const x of [10, 22]) P.stroke([[x, y], [x + 8, 44]], WOOD[1], 3);
    for (let k = 0; k < 6; k++) P.stroke([[11 + k * 1.4, y - 7 - k * 9], [23 + k * 1.4, y - 7 - k * 9]], WOOD[2], 2.4);
  },
  turnip: (P, c) => {
    const w = c.w / 2;
    const y = c.deep - 7;
    shelf(P, -w + 8, -w + 46, 66);
    jar(P, -w + 17, 66, '#f0546c');
    jar(P, -w + 31, 66, '#ffb03c', 9);
    // a spade and a fork that have given up, and the stool with the teapot
    for (const [x0, x1, k] of [[-w + 12, -w + 22, 0], [-w + 25, -w + 29, 1]]) {
      P.stroke([[x0, y], [x1, 76]], WOOD[3], 3.4);
      P.stroke([[x0, y], [x1, 76]], WOOD[1], 1.8);
      P.add(k ? poly(soft([[x0 - 6, y - 8], [x0 + 6, y - 9], [x0 + 4, y], [x0 - 4, y]], 2)) : poly(cr([[x0 - 5, y - 10], [x0 + 5, y - 11], [x0 + 4, y - 2], [x0 - 1, y + 1], [x0 - 5, y - 2]], true, 3)), lin(x0 - 5, 0, x0 + 5, 0, [[0, '#e8f0fc'], [1, '#8494b4']]), true, { lw: 1.2, lc: DARK });
    }
    P.add(poly(soft([[w - 40, y - 15], [w - 14, y - 15], [w - 14, y - 11], [w - 40, y - 11]], 1.4)), WOOD[1], true, { lw: 1.2, lc: DARK });
    for (const x of [w - 36, w - 18]) P.stroke([[x, y - 11], [x + (x < w - 27 ? -2 : 2), y]], WOOD[3], 2.6);
    P.add(poly(cr([[w - 34, y - 16], [w - 35, y - 24], [w - 28, y - 28], [w - 21, y - 24], [w - 22, y - 16]], true, 4)), lin(w - 35, 0, w - 21, 0, [[0, '#ffffff'], [1, '#9cc4f0']]), true, { lw: 1.2, lc: DARK });
    P.stroke(cr([[w - 34, y - 19], [w - 39, y - 21], [w - 40, y - 26]], false, 3), '#c4dcf8', 2.4);
    P.add(ell(w - 28, y - 28.6, 2, 1.8), '#f0546c', true, { lw: 0.9, lc: DARK });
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
    P.add(poly(soft([[-32, y - 24], [30, y - 24], [24, y], [-26, y]], 3)), lin(-30, 0, 30, 0, [[0, WOOD[0]], [0.5, WOOD[2]], [1, WOOD[3]]]), true, { lw: 1.6, lc: DARK });
    for (const x of [-14, 0, 13]) P.stroke([[x, y - 22], [x * 0.84, y - 2]], rgba(WOOD[4], 0.5), 1.1);
    P.add(poly(soft([[w - 34, 32], [w - 14, 32], [w - 19, 52], [w - 29, 52]], 2)), lin(w - 34, 0, w - 14, 0, [[0, '#e8f0fc'], [1, '#7c8cb0']]), true, { lw: 1.4, lc: DARK });
  },
  capsules: (P, c) => {
    const w = c.w / 2;
    const y = c.deep - 7;
    // the hopper, full to the brim (the tube up to the machine is drawn live)
    P.add(poly(soft([[-w + 8, 62], [-10, 62], [-14, y - 2], [-w + 18, y - 2]], 6)), lin(-w, 0, 0, 0, [[0, 'rgba(255,255,255,0.45)'], [1, 'rgba(160,230,240,0.25)']]), true, { lw: 1.6, lc: DARK });
    P.add(poly(soft([[-w + 4, 58], [-6, 58], [-6, 63], [-w + 4, 63]], 2)), '#ff9cc0', true, { lw: 1.3, lc: DARK });
    shelf(P, 22, w - 8, 72);
    for (const [x, col] of [[31, '#ff6f9c'], [45, '#54c8ec'], [58, '#ffd848']]) {
      P.add(ell(x, 66, 5.6, 5.6), col, true, { lw: 1.2, lc: DARK });
      P.detail(poly([[x - 5.4, 66], [x + 5.4, 66], [x + 4, 70], [x, 71.4], [x - 4, 70]]), '#fffaf0');
      P.stroke([[x - 5.4, 66], [x + 5.4, 66]], DARK, 1);
    }
  },
  gears: (P, c) => {
    const y = c.deep - 7;
    // the bed stone on its frame (the running stone turns live)
    P.add(poly(soft([[16, y - 22], [60, y - 22], [60, y - 12], [16, y - 12]], 4)), lin(16, 0, 60, 0, [[0, '#f8f0fc'], [1, '#8c78a0']]), true, { lw: 1.5, lc: DARK });
    P.add(poly(soft([[22, y - 12], [54, y - 12], [52, y], [24, y]], 2)), lin(22, 0, 54, 0, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lw: 1.4, lc: DARK });
  },
  cistern: (P, c) => {
    const w = c.w / 2;
    for (let k = 0; k < 5; k++) P.stroke([[w - 18, 54 + k * 9], [w - 6, 54 + k * 9]], '#c4d4f0', 2.2);
    for (let k = 0; k < 8; k++) {
      const x = -w + 20 + k * 18;
      P.add(poly(cr([[x - 6, c.top + 4], [x + 6, c.top + 4], [x + 3, c.top + 12 + 7 * hash(k)], [x, c.top + 15 + 9 * hash(k + 5)], [x - 3, c.top + 10]], true, 4)), GRASS[k % 2 ? 2 : 3], true, { lw: 1, lc: GRASS[4] });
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
    P.add(bd, '#2c4c50', true, { lw: 2.4, lc: '#c89468' });
    const k = (pts, col = 'rgba(255,255,255,0.9)') => P.stroke(pts, col, 1.2, { clip: bd });
    k([[16, 75], [18, 61], [24, 61], [26, 75]]);
    k([[13, 54], [29, 68]]);
    k([[29, 54], [13, 68]]);
    k(cr([[20, 52], [21, 47.6], [23, 52]], false, 2), '#d8a4ff');
    k(cr([[32, 70], [38, 62], [44, 60]], false, 4), '#ffd848');
    k([[41, 58], [45, 60], [42, 63]], '#ffd848');
    k(cr([[48, 72], [46, 68], [49, 66.4], [51, 68.4], [53, 66.6], [54, 70], [50.6, 75], [48, 72]], false, 3), '#ff8cb4');
    // her cauldron on its three legs
    P.add(poly(cr([[-26, y - 22], [-31, y - 12], [-22, y - 4], [-4, y - 4], [5, y - 12], [0, y - 22]], true, 5)), lin(-30, 0, 5, 0, [[0, '#8c74b4'], [0.5, '#4c3474'], [1, '#24103c']]), true, { lw: 1.6, lc: DARK });
    P.add(poly(soft([[-31, y - 26], [5, y - 26], [5, y - 21.6], [-31, y - 21.6]], 2)), '#6c5498', true, { lw: 1.4, lc: DARK });
    for (const x of [-24, -2]) P.stroke([[x, y - 5], [x + (x < -10 ? -2 : 2), y]], '#24103c', 2.6);
    // a chest with far too many locks
    P.add(poly(soft([[w - 34, y - 15], [w - 8, y - 15], [w - 8, y], [w - 34, y]], 3)), lin(0, y - 15, 0, y, [[0, '#c0648c'], [1, '#6c2858']]), true, { lw: 1.5, lc: DARK });
    for (const x of [w - 29, w - 21, w - 13]) P.add(ell(x, y - 8, 2.4, 2.8), YEL[1], true, { lw: 1, lc: DARK });
  },
};
export const cellarPiece = (id) => {
  const c = cellar(id);
  const pc = piece(`sv:cellar:${id}`, [-c.w / 2 - 12, c.top - 12, c.w / 2 + 12, c.deep + 10], (P) => {
    room(P, c, WALLS[id]);
    ROOMS[id](P, c);
  }, { out: DARK, lw: 1.6 });
  pc.plant = false;
  return pc;
};
// The giant turnip: round its crown (0, 0).
export const turnipPiece = () => piece('sv:turnip', [-62, -26, 62, 64], (P) => {
  for (const [a, l] of [[-1, 22], [-0.5, 26], [0, 25], [0.5, 26], [1, 22]]) P.add(poly(ribbon(cr([[a * 5, 2], [a * 14, -l * 0.5], [a * 30, -l * 0.8]], false, 5), (u) => 3 + 9 * Math.sin(u * 2.9))), lin(0, -l, 0, 2, [[0, GRASS[1]], [1, GRASS[3]]]), true, { lw: 1.5, lc: GRASS[4] });
  const b = poly(cr([[0, 0], [-30, 2], [-50, 16], [-46, 36], [-22, 50], [-6, 56], [4, 63], [8, 55], [24, 49], [46, 36], [50, 16], [30, 2]], true, 6));
  P.add(b, rad(-16, 14, 72, [[0, '#ffffff'], [0.45, '#fff0f4'], [1, '#dca0b8']]), true, { lw: 2 });
  P.detail(poly(cr([[-54, -6], [54, -6], [54, 15], [34, 21], [16, 16], [-4, 22], [-24, 17], [-42, 22], [-54, 16]], true, 4)), lin(0, 0, 0, 22, [[0, '#d850a4'], [1, 'rgba(236,130,190,0.75)']]), { clip: b });
  P.stroke(cr([[-41, 12], [-34, 7], [-22, 4.4]], false, 4), 'rgba(255,255,255,0.85)', 3.4, { clip: b });
  for (const [x, y, l] of [[-34, 33, 13], [20, 36, 15], [-10, 44, 10], [34, 27, 9]]) P.stroke(cr([[x, y], [x + l * 0.5, y + 1.6], [x + l, y]], false, 3), 'rgba(190,100,140,0.5)', 1.5, { clip: b });
  // the rope round its neck
  P.stroke([[-11, 0], [11, 0]], '#6c3c44', 5.4);
  P.stroke([[-11, 0], [11, 0]], '#f0cc90', 3.4);
}, { out: OUT, lw: 1.8 });
const heapPiece = () => piece('sv:heap', [-78, -24, 78, 3], (P) => {
  const b = poly([[-76, 1], ...cr([[-74, 0], [-60, -8], [-44, -13], [-30, -10], [-14, -15], [0, -11], [16, -16], [32, -11], [48, -14], [62, -7], [74, 0]], false, 6), [76, 1]]);
  P.add(b, lin(0, -17, 0, 1, [[0, '#d89464'], [0.5, '#a8604c'], [1, '#74404c']]), true, { lw: 1.6, lc: DARK });
  P.band(b, cr([[-60, -7], [-44, -11.6], [-30, -8.6], [-14, -13.6], [0, -9.6], [16, -14.6], [32, -9.6], [48, -12.6], [60, -7]], false, 5), 1.8, 'rgba(255,214,160,0.8)');
  for (const [x, y, r] of [[-50, -4, 3.4], [-20, -5, 2.6], [10, -4, 3.8], [38, -5, 3], [56, -3, 2.4]]) P.add(ell(x, y, r * 1.2, r * 0.8), '#ecd4dc', true, { lw: 1, lc: DARK });
}, { out: DARK, lw: 1.5 });
const doughPiece = () => piece('sv:dough', [-32, -30, 32, 4], (P) => {
  const b = poly(cr([[-27, 2], [-29, -9], [-18, -21], [0, -26], [18, -21], [29, -9], [27, 2]], true, 5));
  P.add(b, rad(-8, -16, 40, [[0, '#ffffff'], [0.6, '#fff2d8'], [1, '#ecc49c']]), true, { lw: 1.6 });
  P.stroke(cr([[-19, -14], [-10, -20], [0, -21.6]], false, 4), 'rgba(255,255,255,0.95)', 3);
  for (const [x, y] of [[12, -12]]) P.stroke(cr([[x - 3, y], [x, y + 1.4], [x + 3, y]], false, 3), 'rgba(200,140,110,0.6)', 1.2);
}, { out: '#8c5048', lw: 1.5 });
const CAPS = ['#ff6f9c', '#ffd848', '#54c8ec', '#8ce06c', '#b48cf4'];
const capsulePiece = (v) => piece(`sv:capsule:${v}`, [-8, -8, 8, 8], (P) => {
  const b = ell(0, 0, 6, 6);
  P.add(b, CAPS[v], true, { lw: 1.3, lc: DARK });
  P.detail(poly([[-7, 0], [7, 0], [7, 7], [-7, 7]]), '#fffaf0', { clip: b });
  P.stroke([[-6, 0], [6, 0]], DARK, 1.1);
  P.detail(ell(-2, -3, 1.8, 1.1, -0.5), 'rgba(255,255,255,0.9)');
}, { out: DARK, lw: 1.2 });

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
const lantern = (ctx, x, y, time, c = '#ffc060', r = 46) => {
  glow(ctx, x, y, r, c, 0.5 * (0.8 + 0.12 * Math.sin(time * 7 + x) * Math.sin(time * 2.7)));
  stroke(ctx, [[x, y - 14], [x, y - 6]], DARK, 1.4);
  ctx.fillStyle = '#fff4c0';
  ctx.beginPath();
  ctx.ellipse(x, y, 4.2, 5.6, 0, 0, TAU);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = YEL[2];
  ctx.fillRect(x - 3.6, y - 7, 7.2, 2.4);
};
// the festival's paper lanterns: unlit and packed away since the wind stopped; every one lit once it's back
const PAPER = [['#ffb4cc', '#ff5c90'], ['#fff0a0', '#f8b430'], ['#b0ecff', '#3cb0e4'], ['#d4ffb4', '#68cc5c'], ['#dcc4ff', '#9468e8']];
const paperPiece = (v) => piece(`sv:paper:${v}`, [-12, -5, 12, 26], (P) => {
  const b = poly(cr([[-4, 1], [-10, 8], [-9, 15], [-4, 20], [4, 20], [9, 15], [10, 8], [4, 1]], true, 5));
  P.add(b, rad(-3, 8, 16, [[0, PAPER[v][0]], [1, PAPER[v][1]]]), true, { lw: 1.4, lc: DARK });
  for (const q of [-4.4, 0, 4.4]) P.stroke(cr([[q * 0.4, 1], [q * 1.5, 10], [q * 0.4, 20]], false, 4), rgba(DARK, 0.28), 0.9, { clip: b });
  for (const q of [0, 20]) P.add(poly(soft([[-4.6, q - 1.6], [4.6, q - 1.6], [4.6, q + 1.6], [-4.6, q + 1.6]], 1)), YEL[2], true, { lw: 1, lc: DARK });
  P.stroke([[0, 21], [0, 25]], '#ff5c7c', 1.8);
}, { out: DARK, lw: 1.3 });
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
    stroke(ctx, [[-2, py - 10], [-2, py + 12]], DARK, 5);
    stroke(ctx, [[-2, py - 10], [-2, py + 11]], WOOD[1], 2.8);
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
    stroke(ctx, path, DARK, 16);
    stroke(ctx, path, '#8cd8dc', 13);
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
    ctx.fillStyle = WOOD[2];
    ctx.strokeStyle = DARK;
    ctx.lineWidth = 1.5;
    ctx.fillRect(-21, c.top, 8, 44);
    ctx.strokeRect(-21, c.top, 8, 44);
    drawGear(ctx, -17, 78, 25, T.a * 0.7, 16);
    drawGear(ctx, 21, 68, 11, -T.a * 0.7 * (16 / 7), 7);
    drawGear(ctx, -49, 55, 9, -T.a * 0.7 * (16 / 7), 7);
    ctx.fillStyle = '#f4e8fc';
    ctx.strokeStyle = DARK;
    ctx.beginPath();
    ctx.roundRect(19 + 0.8 * T.beat * Math.sin(time * 26), y - 32, 38, 10, 4);
    ctx.fill();
    ctx.stroke();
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
    stroke(ctx, [[0, 4], [0, y - 8]], DARK, 12);
    stroke(ctx, [[0, 4], [0, y - 9]], '#d4e0f8', 9);
    stroke(ctx, [[3, 4], [3, y - 9]], '#7c94c8', 2);
    ctx.fillStyle = `rgba(80,200,240,${0.25 + 0.7 * T.beat})`;
    for (let k = 0; k < 6; k++) {
      ctx.beginPath();
      ctx.ellipse(-1, y - 14 - ((T.a * 0.8 + k / 6) % 1) * (y - 24), 2.4, 4.4, 0, 0, TAU);
      ctx.fill();
    }
    drawGear(ctx, -32, 54, 11, T.a * 1.8);
    const rod = [[-32 + 6 * Math.cos(T.a * 1.8), 54 + 6 * Math.sin(T.a * 1.8)], [-3, 60]];
    stroke(ctx, rod, DARK, 4.4);
    stroke(ctx, rod, YEL[2], 2.4);
    // somebody's lost paper boat, going round and round
    const bx = 42 + 20 * Math.sin(time * 0.35);
    ctx.save();
    ctx.translate(bx, top(bx));
    ctx.rotate(0.06 * Math.sin(time * 1.7));
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = DARK;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    [[-10, -4], [-3, -4], [0, -12], [3, -4], [10, -4], [6, 2], [-6, 2]].forEach((p, i) => ctx[i ? 'lineTo' : 'moveTo'](...p));
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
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
    for (const [dx, h] of [[-21, 7], [-13, 10], [-5, 7]]) {
      ctx.fillStyle = '#ff7cd4';
      ctx.beginPath();
      ctx.moveTo(dx - 3.6, y);
      ctx.quadraticCurveTo(dx - 4, y - h * 0.6, dx + Math.sin(time * 9 + dx), y - h * (0.8 + 0.3 * f));
      ctx.quadraticCurveTo(dx + 4, y - h * 0.6, dx + 3.6, y);
      ctx.fill();
    }
    ctx.fillStyle = '#a4f85c';
    ctx.beginPath();
    ctx.ellipse(-13, y - 26, 16, 3.4, 0, 0, TAU);
    ctx.fill();
    for (let k = 0; k < 6; k++) {
      const u = (time * (0.5 + 0.1 * (k % 3)) + k / 6) % 1;
      const [x, r] = [-24 + k * 4.4 + 2 * Math.sin(time * 2 + k), 1.4 + 3 * u];
      ball(ctx, x, y - 28 - u * 30, r, `rgba(190,255,130,${0.85 * (1 - u)})`);
      ctx.strokeStyle = `rgba(60,140,60,${1 - u})`;
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    // her spyglass: up through the roof and out beside the tower, having a look about
    stroke(ctx, [[-SPY, 74], [-SPY, 2]], DARK, 7);
    stroke(ctx, [[-SPY, 73], [-SPY, 2]], '#b48cf0', 4.4);
    stroke(ctx, [[-SPY, 73], [-SPY + 8, 73]], DARK, 7);
    stroke(ctx, [[-SPY - 1, 73], [-SPY + 7, 73]], '#b48cf0', 4.4);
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
  stroke(ctx, line, DARK, 7);
  stroke(ctx, line, '#b48cf0', 4.2);
  ctx.fillStyle = '#c4fcff';
  ctx.strokeStyle = DARK;
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.ellipse(x + 10 * st.d, top, 1.4 + 2.2 * (1 - Math.abs(st.d)), 3.6, 0, 0, TAU);
  ctx.fill();
  ctx.stroke();
}
