// The four ways out, each a piece of the place it goes to that the garden has grown over, with a board the garden wrote.
import { pc, poly, ell, lin, rad, rgba, mixHex, cr, ribbon, rnd, soft, limb, leafAt, cloudHeap, GREEN, LEAFY, TWIG, PAPER, CORAL, BUTTER, LILAC, TAU } from './paint.js';

// an arch standing on y 0: `w` wide, `h` high, its sides running down under the floor
const arch = (w, h, n = 14) => {
  const r = w / 2;
  const k = Math.min(r * 1.05, h * 0.6);
  return [[-r, 6], [-r, -h + k], ...Array.from({ length: n - 1 }, (_, i) => {
    const a = Math.PI * (1 + (i + 1) / n);
    return [Math.cos(a) * r, -h + k + Math.sin(a) * k];
  }), [r, -h + k], [r, 6]];
};

// down to the Crystal Cave: a geode as big as a shed, cut open, half sunk in the cloud
export function cavePiece() {
  return pc('door:cave', [-58, -98, 62, 8], (P) => {
    const rock = poly(cr([[-50, 6], [-52, -24], [-44, -56], [-26, -80], [0, -90], [28, -84], [46, -62], [54, -30], [52, 6]], false, 6));
    P.add(rock, lin(-50, -70, 50, 0, [[0, '#d9d2ee'], [0.5, '#b3a8d6'], [1, '#8b80bb']]), true, { lw: 2.2 });
    for (let i = 0; i < 20; i++) P.detail(ell(-46 + 94 * rnd(i * 3.7), -84 * rnd(i * 5.3), 3 + 3 * rnd(i), 1.6 + 1.4 * rnd(i * 2)), rgba(i % 2 ? '#efeafb' : '#8277b4', 0.4), { clip: rock });
    const inner = poly(arch(74, 76));
    P.add(inner, lin(0, -76, 0, 4, [[0, '#f4eaff'], [0.5, '#cdb4f4'], [1, '#a68fe0']]), true, { lw: 1.7 });
    const hole = poly(arch(46, 62));
    P.add(hole, lin(0, -62, 0, 4, [[0, '#5d4b9c'], [0.6, '#7f69c0'], [1, '#b79ce8']]), false);
    P.detail(ell(0, 2, 24, 18), 'rgba(246,226,255,0.6)', { clip: hole, blur: 6 });
    // the crystals, growing in to the middle all round
    for (let i = 0; i < 17; i++) {
      const a = Math.PI * (0.96 + (i / 16) * 1.08);
      const R = 36 + 2 * rnd(i);
      const l = 12 + 9 * rnd(i * 3.1);
      const w = 7 + 3 * rnd(i * 7.7);
      const q = (u, v) => [Math.cos(a) * (R - l * u) - Math.sin(a) * v, -32 + Math.sin(a) * (R + 6 - l * u) + Math.cos(a) * v];
      if (q(0, 0)[1] > 2) continue;
      const tone = [['#ffffff', '#dcc8ff', '#ab8ae6'], ['#fff2fb', '#ffc6e8', '#d18fd0'], ['#f2fbff', '#bfe0ff', '#8ea6e6']][i % 3];
      P.add(poly([q(0, -w / 2), q(0.66, -w / 2), q(1, 0), q(0.66, w / 2), q(0, w / 2)]), lin(...q(0.5, -w / 2), ...q(0.5, w / 2), [[0, tone[0]], [0.5, tone[1]], [1, tone[2]]]), true, { lw: 1.5 });
      P.detail(poly([q(0.05, -w * 0.4), q(0.64, -w * 0.4), q(0.9, -0.6), q(0.6, -w * 0.1), q(0.05, -w * 0.1)]), 'rgba(255,255,255,0.6)');
    }
    cloudHeap(P, [[-50, -2, 11], [-40, 3, 9], [44, 2, 9], [53, -3, 12]], null, {});
    for (const [x, y, a] of [[-46, -50, 3.4], [-49, -40, 2.6], [40, -70, -0.4]]) leafAt(P, x, y, a, 11, 7, LEAFY);
  });
}
// Theatre Row's stage door
export const BULBS = Array.from({ length: 13 }, (_, i) => {
  const a = Math.PI * (1 + i / 12);
  return [Math.cos(a) * 37, -50 + Math.sin(a) * 38];
});
export function theatrePiece() {
  return pc('door:theatre', [-60, -102, 60, 8], (P) => {
    const front = poly(arch(98, 98));
    P.add(front, lin(-48, 0, 48, 0, [[0, '#fff4e2'], [0.5, '#f6dfc8'], [1, '#d9b6ac']]), true, { lw: 2.2 });
    P.detail(poly(arch(88, 92)), rgba('#d9a89c', 0.3));
    P.add(poly(arch(84, 90)), lin(-40, 0, 40, 0, [[0, '#fffaf0'], [0.6, '#fbe9d4'], [1, '#e6c6b6']]), true, { lw: 1.4 });
    const hole = poly(arch(62, 76));
    P.add(hole, lin(0, -76, 0, 4, [[0, '#7a3f66'], [0.6, '#a65c74'], [1, '#e79a84']]), true, { lw: 1.7 });
    P.detail(ell(0, 0, 18, 46), 'rgba(255,226,160,0.75)', { clip: hole, blur: 8 });
    for (const x of [-44, 44]) {
      P.add(soft([[x - 8, -8], [x + 8, -8], [x + 9, 6], [x - 9, 6]], 3), lin(x - 8, 0, x + 8, 0, [[0, '#fffaf0'], [1, '#dcb8ac']]), true, { lw: 1.7 });
    }
    // a mask would be a face: a star over the arch instead, like the ones on the dressing rooms
    const star = Array.from({ length: 10 }, (_, i) => [Math.sin((i * Math.PI) / 5) * (i % 2 ? 4.6 : 10), -82 - Math.cos((i * Math.PI) / 5) * (i % 2 ? 4.6 : 10)]);
    P.add(soft(star, 2), lin(-8, -90, 8, -74, [[0, BUTTER[0]], [0.5, BUTTER[1]], [1, BUTTER[2]]]), true, { lw: 1.5 });
  });
}
// one side of its curtain, hung from its top corner (side 1, the right)
export function curtainPiece() {
  return pc('door:curtain', [-2, -2, 34, 76], (P) => {
    const c = poly(cr([[30, 0], [20, 1.4], [10, 8], [3, 18], [0.6, 28], [5, 42], [2, 60], [0, 73], [10, 71], [20, 74], [30, 72]], true, 5));
    P.add(c, lin(0, 0, 30, 0, [[0, CORAL[1]], [0.5, CORAL[2]], [1, '#b84a62']]), true, { lw: 1.7 });
    for (const x of [6, 13, 20, 26]) {
      P.detail(poly(ribbon([[x, 2], [x + 2, 36], [x - 1, 70]], (u) => 1.6 + 2 * u, { n: 5 })), 'rgba(255,190,176,0.55)', { clip: c });
      P.detail(poly(ribbon([[x + 4, 4], [x + 5, 36], [x + 3, 70]], (u) => 1 + 1.6 * u, { n: 5 })), 'rgba(140,48,84,0.4)', { clip: c });
    }
    P.detail(poly([[-2, 66], [34, 66], [34, 69.4], [-2, 69.4]]), BUTTER[1], { clip: c });
  });
}
// back to Frozen Peak: an arch of blown ice, its snow coming through
export function peakPiece() {
  return pc('door:peak', [-62, -98, 62, 10], (P) => {
    const ice = ['#ffffff', '#cdeefa', '#93cfe9', '#6aaed6'];
    const out = poly(cr([[-46, 8], [-49, -20], [-44, -52], [-28, -78], [-4, -90], [22, -84], [42, -60], [49, -24], [46, 8], [28, 8], [30, -24], [22, -50], [2, -64], [-20, -52], [-29, -24], [-28, 8]], true, 6));
    P.detail(poly(arch(64, 72)), lin(0, -70, 0, 6, [[0, 'rgba(176,222,248,0.75)'], [1, 'rgba(255,255,255,0.95)']]));
    // (the mountain a long way off through it)
    P.detail(poly([[-30, 6], [-16, -14], [-8, -10], [4, -34], [12, -22], [16, -25], [30, 6]]), lin(0, -34, 0, 4, [[0, '#ffffff'], [1, '#b9def2']]));
    P.add(out, lin(-46, -80, 46, 0, [[0, ice[0]], [0.35, ice[1]], [0.75, ice[2]], [1, ice[3]]]), true, { lw: 2 });
    for (const [line, w] of [[[[-42, -8], [-41, -46], [-26, -71], [-4, -82]], 4], [[[34, -4], [38, -36], [30, -58]], 2.6]]) P.detail(poly(ribbon(line, (u) => w * Math.sin(Math.PI * (0.08 + 0.84 * u)), { n: 7 })), 'rgba(255,255,255,0.9)');
    for (const [x, y, l] of [[-18, -51, 13], [-7, -60, 17], [5, -61, 12], [16, -54, 15], [24, -42, 9]]) P.add(limb([[x, y], [x + 0.4, y + l * 0.5], [x, y + l]], 5, 0.8), lin(x - 2, 0, x + 2, 0, [[0, ice[0]], [1, ice[2]]]), true, { lw: 1.5 });
    const snow = [[-30, -80, 9], [-18, -88, 10], [-3, -93, 11], [12, -90, 10], [26, -82, 8]].map(([x, y, r]) => [x, y + 4, r * 0.8]);
    cloudHeap(P, snow, null, { warm: 0, dark: 0.16 });
    cloudHeap(P, [[-46, 0, 12], [-34, 4, 9], [36, 4, 9], [48, -1, 12]], null, { warm: 0, dark: 0.18 });
  });
}
// on to Starfall Heights: two old posts the moonflowers have made an arch of
export const ARCHFLOWERS = [[-43, -28], [-38, -62], [-14, -84], [13, -86], [38, -64], [44, -32]];
export function starPiece() {
  return pc('door:starfall', [-64, -102, 64, 8], (P) => {
    const night = poly(arch(79, 85));
    P.detail(night, lin(0, -85, 0, 6, [[0, '#4b479c'], [0.55, '#8b7ccc'], [1, '#ffd9c8']]));
    for (let i = 0; i < 12; i++) P.detail(ell(-26 + 52 * rnd(i * 3.3), -70 + 48 * rnd(i * 6.1), 0.7 + 0.7 * rnd(i), 0.7 + 0.7 * rnd(i)), 'rgba(255,250,220,0.95)', { clip: night });
    for (const s of [-1, 1]) P.add(limb([[s * 42, 6], [s * 41, -30], [s * 37, -58]], 9, 6), lin(s * 41 - 5, 0, s * 41 + 5, 0, [[0, TWIG[0]], [0.5, TWIG[1]], [1, TWIG[2]]]), true, { lw: 1.9 });
    const tones = [['#c3ecd0', '#7fc4a6', '#4f8f8c'], ['#a5dcc0', '#62a99a', '#447c86']];
    const over = cr([[-42, -10], [-44, -44], [-28, -76], [0, -88], [28, -76], [44, -44], [42, -10]], false, 8);
    P.add(poly(ribbon(over.filter((_, i) => i % 4 === 0), (u) => 7 + 5 * Math.sin(Math.PI * u), { n: 5 })), tones[1][1], true, { lw: 1.7 });
    over.forEach(([x, y], i) => {
      if (i % 2) return;
      for (const d of [-1, 1]) leafAt(P, x, y, Math.atan2(y + 40, x) + d * 0.9 + (rnd(i * d + 9) - 0.5), 13 + 4 * rnd(i), 9.6, tones[(i + (d > 0 ? 1 : 0)) % 2], true);
    });
    for (const [x, l] of [[-24, 15], [-9, 22], [12, 18], [25, 13]]) {
      const y = -70 + Math.abs(x) * 0.55;
      P.detail(limb([[x, y - 6], [x + 2, y + l * 0.5], [x, y + l]], 1.8, 0.8), tones[1][2]);
      for (const v of [0.4, 0.95]) leafAt(P, x, y + l * v, 1.57 + (v < 0.5 ? 0.8 : -0.5), 8, 5.4, tones[0]);
    }
    // the turf grown up round its feet
    for (const s of [-1, 1]) for (let i = 0; i < 7; i++) {
      const x = s * (34 + i * 3.1);
      const h = 6 + 6 * rnd(i * 4.7 + s);
      P.detail(limb([[x, 6], [x + 0.8 * s, 1 - h * 0.5], [x + (rnd(i * 2.3 + s) - 0.5) * 7, 1 - h]], 2.4, 0.9), tones[i % 2][1]);
    }
  });
}
export { GREEN, PAPER, LILAC, TAU, rad, mixHex };
