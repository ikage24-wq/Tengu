// The Fish Market and Harbor Square: houses made of boats stood on end, a stall under a rowing boat, Marlo's shop on
// wheels, the clock chained to its mast, a galleon's stern for an office, a fountain that swears it isn't a cannon, the
// party board, the galley stove and the workshop inside half a hull. Every one stands on (0, 0).
import { TAU, piece, cr, poly, ell, lin, rad, rgba, mixHex, ribbon, lerp } from '../bossart/kit.js';
import { INK, TAR, PAINTS, BRASS, RAW, ROPE, IRON, SAIL, hash, rect, soft, smooth, seams, enamel, brushEdge, drip, board, sign, porthole, daisy, furled } from './paint.js';

const SNUG = 30; // how far something runs on below its floor, to be cut off there
// ---------- a boat stood on its stern ----------
export const boathouse = (h) => piece(`hb:house:${h.x}:${h.w}:${h.h}:${h.c}:${h.side}`, [-h.w / 2 - 26, -h.h - 26, h.w / 2 + 26, SNUG], (P) => {
  const [w, H] = [h.w / 2, h.h];
  const C = PAINTS[h.c];
  const half = (u) => w * (u < 0.3 ? 0.9 + 0.1 * Math.sin((u / 0.3) * Math.PI * 0.5) : Math.cos(((u - 0.3) / 0.7) * Math.PI * 0.5) ** 0.62);
  const yAt = (u, k = 1) => SNUG * 0.6 - (H * k + SNUG * 0.6) * u;
  const R = [];
  const Lf = [];
  for (let k = 0; k <= 26; k++) {
    R.push([half(k / 26), yAt(k / 26)]);
    Lf.push([-half(k / 26), yAt(k / 26)]);
  }
  const hull = poly([...Lf, ...R.reverse()]);
  // her stem stands proud of the tip, with a brass ball on it
  P.add(poly([[-4, -H + 14], [-3.4, -H - 16], [3.4, -H - 16], [4, -H + 14]]), TAR[2], true, { lw: 1.8, lc: TAR[4] });
  P.add(ell(0, -H - 18, 4.6, 4.6), BRASS[1], true, { lw: 1.4, lc: BRASS[4] });
  P.add(hull, lin(-w, 0, w, 0, [[0, TAR[1]], [0.35, TAR[0]], [0.5, TAR[1]], [1, TAR[3]]]), true, { lw: 2.8, lc: TAR[4] });
  const line = -H * 0.7;
  const edge = brushEdge(-w - 4, w + 4, line, h.x, { amp: 6, up: 1 });
  enamel(P, poly([...edge, [w + 4, SNUG], [-w - 4, SNUG]]), C, [-w, line, w, 0], { seed: h.x, line: false, clip: hull, a: 1, marks: 34, shine: 0 });
  P.stroke(edge, rgba(C[0], 0.85), 1.8, { clip: hull });
  // her strakes, curving up to the tip
  for (const s of [-1, 1]) for (const q of [0.24, 0.46, 0.66, 0.84]) {
    const l = [];
    for (let k = 0; k <= 20; k++) l.push([s * half(k / 20) * q, yAt(k / 20)]);
    P.stroke(l, rgba(C[4], 0.42), 1.3, { clip: hull });
    P.stroke(l.map(([x, y]) => [x + 1.4, y]), rgba(C[0], 0.4), 1, { clip: hull });
  }
  P.detail(poly(ribbon([[w * 0.92, 0], [w * 0.96, -H * 0.4], [w * 0.5, -H * 0.86]], () => w * 0.5, { n: 8 })), rgba(C[4], 0.32), { clip: hull, blur: 5 });
  P.detail(poly(ribbon([[-w * 0.74, -8], [-w * 0.8, -H * 0.42], [-w * 0.46, -H * 0.82]], (u) => 7 * Math.sin(Math.PI * Math.min(1, u + 0.05)) + 0.5, { n: 8 })), rgba('#ffffff', 0.5), { clip: hull, blur: 1.6 });
  if (h.side === 'keel') {
    // seen from under her: the keel down the middle, her old skull with a daisy over it
    const keel = P.add(poly([[-5, SNUG], [-4.4, -H * 0.9], [0, -H - 2], [4.4, -H * 0.9], [5, SNUG]]), lin(-5, 0, 5, 0, [[0, C[0]], [0.4, C[1]], [1, C[3]]]), true, { lw: 1.6, lc: C[4] });
    P.detail(rect(-6, -H - 4, 12, H * 0.3 + 2), rgba(TAR[2], 0.94), { clip: keel });
    daisy(P, 0, -H * 0.83, 13, { peek: true, clip: hull, seed: 0.4 });
  } else {
    // seen from inside her: gunwales round the edge, her thwarts for shelves
    const inn = [];
    for (let k = 0; k <= 20; k++) inn.push([-half(k / 20) * 0.8, yAt(k / 20, 0.93)]);
    for (let k = 20; k >= 0; k--) inn.push([half(k / 20) * 0.8, yAt(k / 20, 0.93)]);
    const hole = P.add(poly(inn), lin(0, -H, 0, 0, [[0, TAR[3]], [0.4, mixHex(C[3], TAR[2], 0.55)], [1, mixHex(C[3], TAR[2], 0.3)]]), true, { lw: 1.8, lc: TAR[4] });
    for (const q of [-0.5, 0, 0.5]) {
      const l = [];
      for (let k = 0; k <= 16; k++) l.push([q * half(k / 16) * 0.8, yAt(k / 16, 0.94)]);
      P.stroke(l, rgba(TAR[4], 0.4), 1.3, { clip: hole });
    }
    for (const [u, n] of h.h > 200 ? [[0.44, 0]] : [[0.46, 0], [0.64, 1]]) {
      const y = -H * u;
      const b = half(u) * 0.84;
      for (let k = 0; k < 4; k++) {
        const x = lerp(-b * 0.66, b * 0.66, k / 3);
        const c = [PAINTS.coral, PAINTS.sky, PAINTS.butter, PAINTS.mint][(k + n) % 4];
        if (k % 2) P.add(smooth([[x - 4, y], [x - 5, y - 8], [x - 1.8, y - 11], [x - 1.8, y - 16], [x + 1.8, y - 16], [x + 1.8, y - 11], [x + 5, y - 8], [x + 4, y]], 4), lin(x - 5, 0, x + 5, 0, [[0, c[0]], [0.4, c[1]], [1, c[2]]]), true, { lw: 1.2, lc: c[4] });
        else P.add(soft(x - 6, y - 10, 12, 10, 2), lin(0, y - 10, 0, y, [[0, c[1]], [1, c[2]]]), true, { lw: 1.2, lc: c[4] });
      }
      board(P, -b, y, b * 2, 6, n + h.x, C, { nails: false });
    }
  }
  // the door: short, round at the top, with a window in it
  const D = h.c === 'pink' ? PAINTS.sky : h.c === 'mint' ? PAINTS.coral : PAINTS.butter;
  const dx = h.side === 'keel' ? -w * 0.46 : 0;
  const arch = (r) => {
    const p = new Path2D();
    p.moveTo(dx - r, SNUG);
    p.lineTo(dx - r, -36);
    p.arc(dx, -36, r, Math.PI, 0);
    p.lineTo(dx + r, SNUG);
    p.closePath();
    return p;
  };
  const door = arch(15);
  P.add(arch(19), lin(0, -56, 0, 0, [[0, '#ffffff'], [1, PAINTS.cream[2]]]), true, { lw: 1.8, lc: TAR[4] });
  enamel(P, door, D, [dx - 15, -51, dx + 15, 0], { seed: h.x + 3, a: 1, marks: 8, lw: 1.5, shine: 0 });
  for (const x of [-5, 5]) P.stroke([[dx + x, -50], [dx + x, SNUG]], rgba(D[3], 0.6), 1.2, { clip: door });
  porthole(P, dx, -35, 5.6, { lit: 1 });
  P.add(ell(dx + 9, -18, 2.6, 2.6), BRASS[1], true, { lw: 1.2, lc: BRASS[4] });
  if (h.side === 'keel') {
    porthole(P, w * 0.5, -44, 9.6, { lit: 1 });
    porthole(P, -w * 0.44, -H * 0.42, 9, {});
    porthole(P, w * 0.44, -H * 0.42, 9, { lit: 1 });
    porthole(P, w * 0.36, -H * 0.62, 6.6, {});
    P.add(rect(w * 0.5 - 15, -28, 30, 8), D[1], true, { lw: 1.5, lc: D[4] });
    for (let k = 0; k < 5; k++) {
      P.add(ell(w * 0.5 - 12 + k * 6, -31, 4, 3.4), '#68bc84', true, { lw: 1, lc: '#1e5048' });
      P.add(ell(w * 0.5 - 12 + k * 6, -35, 3, 2.8), ['#ff8ca4', '#ffffff', '#ffe070'][k % 3], true, { lw: 1, lc: '#7c3460' });
    }
  }
}, { out: INK });
// the painter's pot, left where the paint stops
export const paintpot = (c) => piece(`hb:paintpot:${c}`, [-12, -26, 12, 6], (P) => {
  P.stroke(cr([[-7, -11], [-5, -20], [0, -23], [5, -20], [7, -11]], false, 5), IRON[3], 1.6);
  const b = P.add(poly([[-8, -12], [8, -12], [7, 2], [-7, 2]]), lin(-8, 0, 8, 0, [[0, IRON[0]], [0.5, IRON[1]], [1, IRON[2]]]), true, { lw: 1.5, lc: IRON[4] });
  P.add(ell(0, -12, 8, 2.8), PAINTS[c][1], true, { lw: 1.4, lc: PAINTS[c][4] });
  for (const [x, l] of [[-5, 7], [1, 11], [4.4, 5]]) drip(P, x, -11, l, 3, PAINTS[c], { clip: b });
}, { out: INK });
// the shelf outside a house's upper hatch: a hatch cover on two brackets
export const balcony = (w, c) => piece(`hb:balcony:${w}:${c}`, [-w / 2 - 8, -34, w / 2 + 8, 34], (P) => {
  const C = PAINTS[c];
  for (const s of [-1, 1]) P.add(poly([[s * (w / 2 - 8), 8], [s * (w / 2 - 15), 8], [s * (w / 2 - 35), 25], [s * (w / 2 - 35), 32]]), TAR[1], true, { lw: 1.6, lc: TAR[4] });
  for (const x of [-w / 2 + 5, w / 2 - 5]) {
    P.add(poly([[x - 2.6, 2], [x - 2.4, -26], [x + 2.4, -26], [x + 2.6, 2]]), '#ffffff', true, { lw: 1.5, lc: TAR[4] });
    P.add(ell(x, -28, 3.6, 3.6), BRASS[1], true, { lw: 1.3, lc: BRASS[4] });
  }
  P.add(soft(-w / 2 - 3, -1, w + 6, 11, 3), lin(0, -1, 0, 10, [[0, C[0]], [0.4, C[1]], [1, C[2]]]), true, { lw: 1.9, lc: C[4] });
  for (let x = -w / 2 + 10; x < w / 2; x += 12) P.stroke([[x, 1], [x, 9]], rgba(C[3], 0.6), 1);
  P.stroke([[-w / 2, 1.2], [w / 2, 1.2]], rgba('#ffffff', 0.8), 1.5);
}, { out: INK });

// ---------- the fish stall, under a rowing boat ----------
const FISHES = [['#ffd0c8', '#ff8c7c', '#a83c58'], ['#d0f4ff', '#68b8f0', '#28508c'], ['#fff0b8', '#fcc454', '#94502c'], ['#e4ffe0', '#7cd4a8', '#22685c']];
function fish(P, x, y, l, [hi, c, ink], r = 0, dir = 1) {
  const [cs, sn] = [Math.cos(r), Math.sin(r)];
  const f = (pts) => pts.map(([a, b]) => [x + dir * (a * cs - b * sn) * l, y + (a * sn + b * cs) * l]);
  P.add(poly(cr(f([[-0.6, 0], [-1.06, -0.42], [-0.92, 0], [-1.06, 0.42]]), true, 3)), c, true, { lw: 1.3, lc: ink });
  const b = P.add(poly(cr(f([[-0.72, 0], [-0.3, -0.34], [0.3, -0.4], [0.82, -0.1], [0.82, 0.1], [0.3, 0.4], [-0.3, 0.34]]), true, 5)), lin(0, y - l * 0.4, 0, y + l * 0.4, [[0, c], [0.5, mixHex(c, hi, 0.45)], [1, hi]]), true, { lw: 1.3, lc: ink });
  const [ex, ey] = f([[0.5, -0.1]])[0];
  P.detail(ell(ex, ey, l * 0.1, l * 0.11), '#ffffff', { clip: b });
  P.detail(ell(ex + dir * 0.2, ey, l * 0.055, l * 0.07), ink);
  P.stroke(cr(f([[0.26, -0.3], [0.18, 0], [0.28, 0.28]]), false, 4), rgba(ink, 0.7), 1, { clip: b });
  for (const q of [-0.1, -0.34]) P.stroke(cr(f([[q, -0.22], [q - 0.08, 0], [q, 0.22]]), false, 4), rgba('#ffffff', 0.65), 1, { clip: b });
}
export const fishstall = () => piece('hb:fishstall', [-94, -86, 94, SNUG], (P) => {
  // four oars hold it up
  for (const x of [-58, 58]) {
    P.add(poly([[x - 2.6, SNUG], [x - 2.4, -70], [x + 2.4, -70], [x + 2.6, SNUG]]), lin(x - 3, 0, x + 3, 0, [[0, RAW[0]], [0.5, RAW[1]], [1, RAW[2]]]), true, { lw: 1.6, lc: RAW[4] });
  }
  P.detail(rect(-56, -64, 112, 34), lin(0, -64, 0, -30, [[0, rgba(TAR[3], 0.5)], [1, rgba(TAR[3], 0.1)]]));
  // the counter: a big painted crate, ice heaped on it
  const ice = P.add(smooth([[-58, -26], [-54, -40], [-38, -44], [-20, -41], [0, -46], [22, -42], [40, -45], [54, -39], [58, -26]], 5), lin(0, -46, 0, -30, [[0, '#ffffff'], [1, '#b8e8f8']]), true, { lw: 1.6, lc: '#4078a4' });
  for (let k = 0; k < 18; k++) {
    const x = -52 + 104 * hash(k);
    const y = -41 + 9 * hash(k + 9);
    P.stroke([[x, y], [x + 4, y - 2], [x + 6, y + 2]], rgba(k % 2 ? '#ffffff' : '#70bce4', 0.9), 1.1, { clip: ice });
  }
  for (let k = 0; k < 5; k++) fish(P, -43 + k * 21.5, -39 - 2 * (k % 2), 12.5, FISHES[k % 4], -0.16 + 0.1 * hash(k), k % 2 ? -1 : 1);
  const c = P.add(soft(-64, -30, 128, 64, 3), lin(0, -30, 0, 14, [[0, PAINTS.sky[1]], [1, PAINTS.sky[2]]]), true, { lw: 2.1, lc: PAINTS.sky[4] });
  enamel(P, c, PAINTS.sky, [-64, -30, 64, 0], { seed: 8, line: false, marks: 14, shine: 0 });
  seams(P, c, [[[-64, -19], [64, -18]], [[-64, -8], [64, -7]], [[-64, 3], [64, 3]]], PAINTS.sky, { seed: 5 });
  for (let k = 0; k < 8; k++) P.add(soft(-64 + k * 16, -31, 16, 12 + (k % 2) * 2, 4), k % 2 ? '#ffffff' : PAINTS.coral[1], true, { lw: 1.4, lc: PAINTS.coral[4] });
  // the roof: somebody's rowing boat, keel to the sky, and its flat keel is the first step of the high road
  const roof = poly(cr([[-86, -62], [-80, -70], [-66, -75], [-50, -76], [50, -76], [66, -75], [80, -70], [86, -62], [60, -58], [0, -56], [-60, -58]], true, 5));
  enamel(P, roof, PAINTS.coral, [-86, -76, 86, -56], { seed: 21, marks: 18, lw: 2.4 });
  seams(P, roof, [[[-84, -66], [0, -68], [84, -66]], [[-78, -71], [0, -72.4], [78, -71]]], PAINTS.coral, { joints: false });
  P.add(soft(-76, -79, 152, 7, 3), lin(0, -79, 0, -72, [[0, '#ffffff'], [1, PAINTS.cream[2]]]), true, { lw: 1.7, lc: TAR[4] });
  P.add(poly(cr([[-88, -61], [-60, -56.6], [0, -54], [60, -56.6], [88, -61], [86, -56.6], [60, -52], [0, -49], [-60, -52], [-86, -56.6]], true, 4)), lin(0, -61, 0, -50, [[0, '#ffffff'], [1, PAINTS.cream[2]]]), true, { lw: 1.6, lc: TAR[4] });
}, { out: INK });
// one fish on a string
export const hungFish = (n) => piece(`hb:hung:${n}`, [-14, -2, 14, 34], (P) => {
  P.stroke([[0, 0], [0, 9]], ROPE[3], 1.5);
  fish(P, 0, 18, 10, FISHES[n % 4], -1.45, 1);
}, { out: INK });
export const tag = (word) => piece(`hb:tag:${word}`, [-42, -2, 42, 30], (P) => {
  P.stroke([[-8, 0], [-5, 9]], ROPE[3], 1.4);
  P.stroke([[8, 0], [5, 9]], ROPE[3], 1.4);
  sign(P, word, 0, 17, 8.6, { pad: 4, seed: word.length, drips: 1, c: '#a82848' });
}, { out: INK });

// ---------- Marlo's shop: a skiff on cartwheels ----------
export const cart = () => piece('hb:cart', [-74, -126, 74, 14], (P) => {
  for (const x of [-40, 40]) P.add(poly([[x - 2.6, -24], [x - 2.2, -92], [x + 2.2, -92], [x + 2.6, -24]]), RAW[1], true, { lw: 1.6, lc: RAW[4] });
  P.detail(rect(-40, -82, 80, 46), rgba(TAR[3], 0.28));
  // shelves of finest goods
  for (const [y, a] of [[-62, 0], [-42, 1]]) {
    for (let k = 0; k < 6; k++) {
      const x = -31 + k * 12.4;
      const c = [PAINTS.coral, PAINTS.mint, PAINTS.lilac, PAINTS.butter, PAINTS.sky][(k * 2 + a) % 5];
      const q = (k + a) % 3;
      if (q === 0) {
        P.add(smooth([[x - 4.4, y], [x - 5, y - 6], [x - 1.6, y - 9], [x - 1.6, y - 13], [x + 1.6, y - 13], [x + 1.6, y - 9], [x + 5, y - 6], [x + 4.4, y]], 4), lin(x - 5, 0, x + 5, 0, [[0, c[0]], [0.5, c[1]], [1, c[2]]]), true, { lw: 1.2, lc: c[4] });
        P.add(rect(x - 1.6, y - 15, 3.2, 3), RAW[2], true, { lw: 1, lc: RAW[4] });
      } else if (q === 1) P.add(soft(x - 5, y - 10, 10, 10, 2), lin(0, y - 10, 0, y, [[0, c[1]], [1, c[2]]]), true, { lw: 1.2, lc: c[4] });
      else {
        P.add(smooth([[x - 5, y], [x - 5.4, y - 5], [x - 2, y - 8], [x + 2, y - 8], [x + 5.4, y - 5], [x + 5, y]], 4), BRASS[1], true, { lw: 1.2, lc: BRASS[4] });
        P.add(ell(x, y - 9.4, 2.4, 1.7), BRASS[0], true, { lw: 1, lc: BRASS[4] });
      }
    }
    board(P, -39, y, 78, 4.4, 4 + a, RAW, { nails: false, grain: 1 });
  }
  // the awning, cut from a striped sail
  const aw = (k) => -56 + k * 16;
  for (let k = 0; k < 7; k++) {
    const [a, b] = [lerp(-44, 44, k / 7), lerp(-44, 44, (k + 1) / 7)];
    P.add(poly([[a, -100], [b, -100], [aw(k + 1), -80], [(aw(k) + aw(k + 1)) / 2, -74], [aw(k), -80]]), k % 2 ? '#ffffff' : PAINTS.lilac[1], true, { lw: 1.5, lc: PAINTS.lilac[4] });
    P.detail(poly([[a, -100], [b, -100], [b * 1.07, -95], [a * 1.07, -95]]), rgba('#ffffff', 0.4));
  }
  // the wheels, and the skiff on them
  for (const x of [-32, 32]) {
    P.add(ell(x, -2, 13, 13), RAW[2], true, { lw: 1.9, lc: RAW[4] });
    P.detail(ell(x, -2, 9.4, 9.4), TAR[3]);
    for (let k = 0; k < 6; k++) P.stroke([[x, -2], [x + Math.cos((k * TAU) / 6 + 0.3) * 10.6, -2 + Math.sin((k * TAU) / 6 + 0.3) * 10.6]], RAW[1], 2.4);
    P.add(ell(x, -2, 3.2, 3.2), BRASS[1], true, { lw: 1.2, lc: BRASS[4] });
  }
  const b = poly(cr([[-60, -38], [-30, -33], [10, -33], [44, -35], [62, -42], [54, -20], [40, -10], [-38, -10], [-52, -20]], true, 4));
  enamel(P, b, PAINTS.butter, [-60, -42, 62, -10], { seed: 33, marks: 14, lw: 2.3 });
  seams(P, b, [[[-56, -27], [0, -24], [58, -28]], [[-48, -18], [0, -16], [50, -19]]], PAINTS.butter, { joints: false });
  P.add(poly(ribbon(cr([[-62, -39], [-30, -33.6], [10, -33.4], [44, -35.6], [63, -43]], false, 6), () => 4.6, { n: 1 })), '#ffffff', true, { lw: 1.5, lc: TAR[4] });
  sign(P, "MARLO'S WARES", 0, -89, 11.5, { C: PAINTS.cream, c: PAINTS.lilac[4], seed: 12, pad: 5 });
}, { out: INK });

// ---------- the clock mast ----------
// a mast `h` tall, painted in candy stripes as high as the ladder went
export const mast = (h, painted, w = 17, key = '') => piece(`hb:mast:${h}:${painted}:${w}:${key}`, [-w - 12, -h - 12, w + 12, 16], (P) => {
  const m = P.add(poly([[-w / 2, 14], [-w * 0.36, -h], [w * 0.36, -h], [w / 2, 14]]), lin(-w / 2, 0, w / 2, 0, [[0, TAR[1]], [0.3, TAR[0]], [0.6, TAR[2]], [1, TAR[3]]]), true, { lw: 2.1, lc: TAR[4] });
  if (painted) {
    const e = brushEdge(-w, w, -painted, 5 + h, { amp: 4, step: 3, up: 1 });
    const coat = poly([...e, [w, 16], [-w, 16]]);
    P.detail(coat, '#fffaf0', { clip: m });
    for (let y = 14; y > -painted - 20; y -= 26) P.detail(poly([[-w, y], [w, y - 13], [w, y - 26], [-w, y - 13]]), PAINTS.coral[1], { clip: [m, coat] });
    P.detail(poly([[w * 0.12, -h], [w, -h], [w, 16], [w * 0.12, 16]]), rgba(PAINTS.coral[4], 0.3), { clip: [m, coat] });
    P.stroke([[-w * 0.26, 10], [-w * 0.24, -painted + 6]], rgba('#ffffff', 0.8), 2, { clip: m });
  }
  for (let y = -44; y > -h + 20; y -= 74) P.add(soft(-w / 2 - 1.6, y, w + 3.2, 7, 2), ROPE[1], true, { lw: 1.3, lc: ROPE[4] });
  P.add(ell(0, -h - 3, w * 0.46, 5), BRASS[1], true, { lw: 1.5, lc: BRASS[4] });
}, { out: INK });
export const tub = () => piece('hb:tub', [-32, -34, 32, SNUG], (P) => {
  const b = P.add(poly([...cr([[-27, 8], [-28, -8], [-24, -26], [24, -26], [28, -8], [27, 8]], false, 5), [27, SNUG], [-27, SNUG]]), lin(-28, 0, 28, 0, [[0, PAINTS.sky[0]], [0.4, PAINTS.sky[1]], [1, PAINTS.sky[2]]]), true, { lw: 2.1, lc: PAINTS.sky[4] });
  for (const x of [-15, -5, 5, 15]) P.stroke(cr([[x * 0.94, -26], [x * 1.1, -8], [x * 0.94, 12]], false, 4), rgba(PAINTS.sky[3], 0.6), 1.2, { clip: b });
  P.add(poly(ribbon(cr([[-27, -18], [0, -16], [27, -18]], false, 6), () => 4.4, { n: 1 })), BRASS[2], true, { lw: 1.3, lc: BRASS[4], clip: b, lineClip: b });
  P.add(ell(0, -26, 24, 4.6), '#7c5040', true, { lw: 1.6, lc: PAINTS.sky[4] });
  for (let k = 0; k < 4; k++) P.detail(ell(-15 + k * 10, -26, 4, 1.8), '#a4705c');
}, { out: INK });
export const CLOCK = { up: 132, r: 25 };
export const clockface = () => piece('hb:clock', [-36, -38, 36, 40], (P) => {
  const r = CLOCK.r;
  P.add(ell(0, 0, r + 6, r + 6), lin(-r, -r, r, r, [[0, BRASS[0]], [0.4, BRASS[1]], [1, BRASS[3]]]), true, { lw: 2.2, lc: BRASS[4] });
  const f = P.add(ell(0, 0, r, r), rad(-6, -8, r * 1.5, [[0, '#ffffff'], [0.7, '#fff4dc'], [1, '#f0d4bc']]), true, { lw: 1.6, lc: BRASS[4] });
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * TAU;
    const q = k % 3 ? 2.2 : 4.6;
    P.stroke([[Math.sin(a) * (r - 3), -Math.cos(a) * (r - 3)], [Math.sin(a) * (r - 3 - q), -Math.cos(a) * (r - 3 - q)]], TAR[3], k % 3 ? 1.5 : 2.6, { clip: f });
  }
  P.stroke(cr([[-17, -9], [-10, -16], [0, -19]], false, 5), '#ffffff', 2.4, { clip: f });
}, { out: INK });
// the chain round it, and the padlock: nobody will steal THIS clock
export const chain = () => piece('hb:chain', [-42, -40, 42, 42], (P) => {
  for (const s of [-1, 1]) for (let k = 0; k < 14; k++) {
    if (s > 0 && (k === 6 || k === 7)) continue;
    const u = k / 13;
    const [x, y] = [lerp(-31 * s, 31 * s, u), lerp(-25, 25, u)];
    const a = Math.atan2(50, 62 * s);
    const l = new Path2D();
    l.ellipse(x, y, 3.9, k % 2 ? 2.6 : 1.1, a, 0, TAU);
    P.add(l, lin(0, y - 4, 0, y + 4, [[0, IRON[0]], [1, IRON[2]]]), true, { lw: 1.3, lc: IRON[4] });
    if (k % 2) P.detail(ell(x, y, 1.9, 0.9, a), IRON[4]);
  }
}, { out: INK });
export const padlock = () => piece('hb:padlock', [-14, -18, 14, 18], (P) => {
  const s = new Path2D();
  s.arc(0, -4, 7.4, Math.PI, 0);
  s.lineTo(7.4, 2);
  s.lineTo(4, 2);
  s.lineTo(4, -4);
  s.arc(0, -4, 4, 0, Math.PI, true);
  s.lineTo(-4, 2);
  s.lineTo(-7.4, 2);
  s.closePath();
  P.add(s, IRON[0], true, { lw: 1.4, lc: IRON[4] });
  enamel(P, soft(-10, 0, 20, 15, 3.4), PAINTS.pink, [-10, 0, 10, 15], { seed: 2, marks: 3, lw: 1.7 });
  P.detail(ell(0, 6, 2.4, 2.4), TAR[4]);
  P.detail(poly([[-1.2, 7], [1.2, 7], [1.8, 12], [-1.8, 12]]), TAR[4]);
}, { out: INK });
// a yard: one thick spar with its sail rolled on it, its top edge the ledge you stand on
export const yard = (w, c, n, sailH = 19, cloth = SAIL) => piece(`hb:yard:${w}:${c}:${n}:${sailH}`, [-w / 2 - 12, -8, w / 2 + 12, sailH * 1.3 + 14], (P) => {
  const C = PAINTS[c];
  furled(P, -w / 2 + 6, w / 2 - 6, 7, sailH, cloth, n);
  const b = P.add(poly([[-w / 2 - 6, 1.6], [-w / 2 + 14, -1], [w / 2 - 14, -1], [w / 2 + 6, 1.6], [w / 2 + 6, 6.4], [w / 2 - 14, 10], [-w / 2 + 14, 10], [-w / 2 - 6, 6.4]]), lin(0, -1, 0, 10, [[0, C[0]], [0.4, C[1]], [1, C[2]]]), true, { lw: 2, lc: C[4] });
  P.stroke([[-w / 2, 1.6], [w / 2, 1.2]], rgba('#ffffff', 0.5), 1.4, { clip: b });
  for (const q of [-1, 1]) P.add(soft(q * (w / 2 + 2) - 3.4, 0, 6.8, 8, 2), BRASS[1], true, { lw: 1.4, lc: BRASS[4] });
}, { out: INK });
// a lookout's tub on a mast
export const nest = (w, c) => piece(`hb:nest:${w}:${c}`, [-w / 2 - 14, -10, w / 2 + 14, 40], (P) => {
  const C = PAINTS[c];
  const b = P.add(poly([[-w / 2 - 4, 6], [w / 2 + 4, 6], [w / 2 - 8, 31], [-w / 2 + 8, 31]]), lin(-w / 2, 0, w / 2, 0, [[0, C[0]], [0.35, C[1]], [1, C[2]]]), true, { lw: 2.1, lc: C[4] });
  for (let k = 1; k < 7; k++) P.stroke([[lerp(-w / 2 - 4, w / 2 + 4, k / 7), 6], [lerp(-w / 2 + 8, w / 2 - 8, k / 7), 31]], rgba(C[3], 0.55), 1.2, { clip: b });
  P.add(poly([[-w / 2 + 2, 17], [w / 2 - 2, 17], [w / 2 - 4, 22], [-w / 2 + 4, 22]]), BRASS[2], true, { lw: 1.3, lc: BRASS[4] });
  P.add(soft(-w / 2 - 7, -1.6, w + 14, 9, 3.4), lin(0, -2, 0, 7, [[0, '#ffffff'], [1, PAINTS.cream[2]]]), true, { lw: 1.9, lc: TAR[4] });
}, { out: INK });
// the fleet's flag, hanging straight down for want of wind: black, with a daisy where the skull was
export const flag = () => piece('hb:flag', [-8, -6, 40, 62], (P) => {
  const f = P.add(poly(cr([[0, 0], [10, 3], [22, 2], [30, 8], [27, 24], [31, 42], [25, 56], [18, 50], [12, 55], [5, 47], [2, 30], [4, 14]], true, 4)), lin(0, 0, 32, 0, [[0, TAR[2]], [0.3, TAR[1]], [0.55, TAR[3]], [0.8, TAR[1]], [1, TAR[3]]]), true, { lw: 1.9, lc: TAR[4] });
  daisy(P, 16, 24, 11, { peek: true, clip: f, seed: 0.7 });
  for (const x of [9, 21]) P.stroke(cr([[x, 2], [x + 2, 26], [x - 1, 50]], false, 5), rgba(TAR[4], 0.45), 2.2, { clip: f });
}, { out: INK });

// ...and the same one once the wind is back, flying; n 0..7 round one ripple
export const flagfly = (n) => piece(`hb:flagfly:${n}`, [-8, -16, 56, 44], (P) => {
  const w = (u) => Math.sin(u * 5.4 - (n / 8) * TAU) * 5.4 * Math.min(1, u * 1.8);
  const row = (v) => Array.from({ length: 11 }, (_, k) => [(k / 10) * 48, v + w(k / 10) + 3 * (k / 10)]);
  const f = P.add(poly([...row(0), ...row(27).reverse()]), lin(0, 0, 48, 0, [[0, TAR[2]], [0.3, TAR[1]], [0.6, TAR[3]], [1, TAR[1]]]), true, { lw: 1.9, lc: TAR[4] });
  daisy(P, 23, 14.5 + w(0.48), 10, { peek: true, clip: f, seed: 0.7 });
  for (let k = 2; k < 10; k += 3) P.stroke([[k * 4.8, 1 + w(k / 10)], [k * 4.8 + 1.4, 26 + w(k / 10 + 0.03)]], rgba(TAR[4], 0.4), 2, { clip: f });
}, { out: INK });

// ---------- the Harbor Office: a galleon's stern, sawn off and set down ----------
export const OFFICE = { door: -34 };
export const office = () => piece('hb:office', [-112, -152, 112, SNUG], (P) => {
  const C = PAINTS.sky;
  const b = poly([[-84, SNUG], ...cr([[-84, 0], [-80, -30], [-90, -62], [-98, -84], [-92, -118], [-88, -143]], false, 5), ...cr([[88, -143], [92, -118], [98, -84], [90, -62], [80, -30], [84, 0]], false, 5), [84, SNUG]]);
  P.add(b, TAR[2], true, { lw: 2.9, lc: TAR[4] });
  const e = brushEdge(-100, 100, -127, 12, { amp: 5, up: 1 });
  enamel(P, poly([...e, [110, SNUG], [-110, SNUG]]), C, [-90, -126, 90, 0], { seed: 14, line: false, clip: b, marks: 34, shine: 0 });
  P.stroke(e, rgba(C[0], 0.9), 1.8, { clip: b });
  seams(P, b, [-112, -98, -46, -32, -18, -4].map((y) => [[-100, y], [0, y + 4], [100, y]]), C, { seed: 9 });
  P.detail(rect(54, -150, 60, 190), lin(54, 0, 100, 0, [[0, rgba(C[4], 0)], [1, rgba(C[4], 0.42)]]), { clip: b });
  // the great cabin's windows, bowed out over the street, gilded like a birthday cake
  const bay = poly(cr([[-84, -94], [84, -94], [90, -78], [84, -56], [0, -50], [-84, -56], [-90, -78]], true, 4));
  P.add(bay, lin(0, -94, 0, -50, [[0, '#ffffff'], [1, PAINTS.cream[2]]]), true, { lw: 2.1, lc: TAR[4] });
  for (let k = 0; k < 6; k++) {
    const x = -62 + k * 24.8;
    const g = new Path2D();
    g.moveTo(x - 9.4, -59);
    g.lineTo(x - 9.4, -78);
    g.arc(x, -78, 9.4, Math.PI, 0);
    g.lineTo(x + 9.4, -59);
    g.closePath();
    P.add(g, lin(0, -88, 0, -58, [[0, '#fff8c8'], [0.6, '#ffd070'], [1, '#f09c54']]), true, { lw: 1.6, lc: BRASS[4] });
    P.stroke([[x, -88], [x, -58]], '#ffffff', 1.8, { clip: g });
    P.stroke([[x - 10, -72], [x + 10, -72]], '#ffffff', 1.8, { clip: g });
    P.detail(poly([[x - 8, -76], [x - 3, -84], [x + 1, -84], [x - 8, -68]]), rgba('#ffffff', 0.6), { clip: g });
  }
  for (let k = 0; k < 7; k++) {
    const x = -74.4 + k * 24.8;
    P.add(soft(x - 2.6, -92, 5.2, 38, 2), lin(x - 3, 0, x + 3, 0, [[0, BRASS[0]], [1, BRASS[2]]]), true, { lw: 1.3, lc: BRASS[4] });
    P.add(ell(x, -92, 4, 3.4), BRASS[1], true, { lw: 1.2, lc: BRASS[4] });
  }
  P.add(poly(ribbon(cr([[-92, -55], [0, -47], [92, -55]], false, 10), () => 6, { n: 1 })), lin(0, -58, 0, -44, [[0, BRASS[0]], [1, BRASS[2]]]), true, { lw: 1.7, lc: BRASS[4] });
  P.add(poly(ribbon(cr([[-92, -97], [0, -99], [92, -97]], false, 10), () => 6, { n: 1 })), lin(0, -102, 0, -94, [[0, BRASS[0]], [1, BRASS[2]]]), true, { lw: 1.7, lc: BRASS[4] });
  sign(P, 'HARBOR OFFICE', 0, -117, 13.5, { C: PAINTS.cream, c: PAINTS.sky[4], seed: 6, pad: 8, was: 'CAPTURED' });
  // the door
  const dx = OFFICE.door;
  const door = new Path2D();
  door.moveTo(dx - 15, SNUG);
  door.lineTo(dx - 15, -28);
  door.arc(dx, -28, 15, Math.PI, 0);
  door.lineTo(dx + 15, SNUG);
  door.closePath();
  P.add(soft(dx - 19, -46, 38, 90, 17), '#ffffff', true, { lw: 1.8, lc: TAR[4] });
  enamel(P, door, PAINTS.coral, [dx - 15, -43, dx + 15, 0], { a: 1, marks: 7, lw: 1.6, shine: 0 });
  porthole(P, dx, -27, 5.4, { lit: 1 });
  P.add(ell(dx + 9, -13, 2.5, 2.5), BRASS[1], true, { lw: 1.1, lc: BRASS[4] });
  porthole(P, 52, -24, 9.4, { lit: 1 });
  porthole(P, 20, -24, 9.4, {});
  // the poop deck's edge
  P.add(soft(-94, -145, 188, 10, 3), lin(0, -145, 0, -135, [[0, RAW[0]], [0.4, RAW[1]], [1, RAW[2]]]), true, { lw: 2, lc: TAR[4] });
  for (let x = -88; x < 90; x += 14) P.stroke([[x, -143], [x, -136]], rgba(RAW[3], 0.6), 1);
}, { out: INK });
// a deck's back rail, with two lantern posts at its ends
export const pooprail = (w, c = 'sky') => piece(`hb:pooprail:${w}:${c}`, [-w / 2 - 8, -44, w / 2 + 8, 4], (P) => {
  for (let x = -w / 2 + 12; x < w / 2 - 6; x += 15) P.add(smooth([[x - 2, 2], [x - 3.6, -9], [x - 1.6, -20], [x + 1.6, -20], [x + 3.6, -9], [x + 2, 2]], 4), BRASS[1], true, { lw: 1.3, lc: BRASS[4] });
  P.add(soft(-w / 2, -26, w, 7.4, 3), lin(0, -26, 0, -19, [[0, '#ffffff'], [1, PAINTS[c][1]]]), true, { lw: 1.7, lc: TAR[4] });
  for (const s of [-1, 1]) P.add(poly([[(s * w) / 2 - 3.6, 2], [(s * w) / 2 - 3, -40], [(s * w) / 2 + 3, -40], [(s * w) / 2 + 3.6, 2]]), BRASS[2], true, { lw: 1.6, lc: BRASS[4] });
}, { out: INK });
export const lantern = () => piece('hb:lantern', [-14, -32, 14, 6], (P) => {
  const g = P.add(poly([[-7, 0], [-9, -16], [9, -16], [7, 0]]), lin(0, -16, 0, 0, [[0, '#fff8d0'], [1, '#ffc860']]), true, { lw: 1.7, lc: BRASS[4] });
  for (const x of [-3, 3]) P.stroke([[x * 0.9, 0], [x * 1.2, -16]], BRASS[3], 1.4, { clip: g });
  P.add(poly([[-11, -16], [0, -26], [11, -16]]), PAINTS.coral[1], true, { lw: 1.6, lc: PAINTS.coral[4] });
  P.add(soft(-9, -2, 18, 5, 2), BRASS[1], true, { lw: 1.4, lc: BRASS[4] });
  P.add(ell(0, -27, 2.6, 2.6), BRASS[0], true, { lw: 1.2, lc: BRASS[4] });
}, { out: INK });
// Rook's tea, on the windowsill, where it keeps jumping
export const teacup = () => piece('hb:teacup', [-10, -10, 11, 4], (P) => {
  P.add(ell(5.4, -3.6, 2.8, 2.8), '#ffffff', true, { lw: 1.1, lc: PAINTS.sky[4] });
  P.detail(ell(5.8, -3.6, 1.3, 1.3), PAINTS.sky[2]);
  P.add(smooth([[-5.4, -7], [5.4, -7], [4.4, -2], [2, 0], [-2, 0], [-4.4, -2]], 4), lin(-5, 0, 5, 0, [[0, '#ffffff'], [1, '#d0e0f8']]), true, { lw: 1.3, lc: PAINTS.sky[4] });
  P.detail(ell(0, -7, 5, 1.3), '#b8703c');
  P.add(ell(0, 1, 7.4, 1.5), '#ffffff', true, { lw: 1.1, lc: PAINTS.sky[4] });
}, { out: INK });

// ---------- the fountain ----------
// a pink cannon stood on its end in a bathtub, spouting water
export const FOUNTAIN = { top: -74, tub: -24, half: 52 };
export const fountain = () => piece('hb:fountain', [-70, -84, 70, SNUG], (P) => {
  // the tub has claw feet and came from a very good hotel
  for (const x of [-42, 42]) P.add(smooth([[x - 7, -8], [x - 8, 4], [x - 3, 11], [x + 3, 11], [x + 8, 4], [x + 7, -8]], 4), BRASS[1], true, { lw: 1.6, lc: BRASS[4] });
  const K = PAINTS.pink;
  P.add(poly([[-13, -14], [-10, -70], [10, -70], [13, -14]]), lin(-13, 0, 13, 0, [[0, K[0]], [0.35, K[1]], [1, K[2]]]), true, { lw: 2.2, lc: K[4] });
  for (const [y, w] of [[-70, 13.4], [-50, 13], [-32, 14.4]]) P.add(soft(-w, y - 4, w * 2, 7.4, 3), lin(-w, 0, w, 0, [[0, '#ffffff'], [0.4, K[1]], [1, K[3]]]), true, { lw: 1.7, lc: K[4] });
  P.detail(ell(0, -73.4, 8.4, 2.2), '#54304c');
  P.detail(poly(ribbon([[-6, -64], [-7.4, -34]], (u) => 3 * Math.sin(Math.PI * Math.min(1, u + 0.1)), { n: 4 })), rgba('#ffffff', 0.75));
  const t = P.add(poly(cr([[-58, -24], [58, -24], [54, -8], [42, 2], [-42, 2], [-54, -8]], true, 4)), lin(0, -24, 0, 2, [[0, '#ffffff'], [0.5, '#f4f0ff'], [1, '#c0b8e4']]), true, { lw: 2.3, lc: '#443a78' });
  P.detail(poly(ribbon(cr([[-50, -16], [-44, -6], [-30, -1]], false, 5), (u) => 3 * (1 - u) + 1, { n: 1 })), '#ffffff', { clip: t });
  P.add(soft(-63, -29, 126, 8, 4), lin(0, -29, 0, -21, [[0, '#ffffff'], [1, '#dcd4f4']]), true, { lw: 2, lc: '#443a78' });
  sign(P, 'A FOUNTAIN', 0, -10, 8.4, { C: PAINTS.mint, c: PAINTS.mint[4], seed: 9, pad: 4, drips: 1 });
}, { out: INK });

// ---------- Posy's party board: a staysail laced in a frame ----------
export const partyboard = () => piece('hb:board', [-62, -108, 62, SNUG], (P) => {
  for (const x of [-38, 38]) board(P, x - 3.4, -74, 6.8, 104, x + 50, PAINTS.pink, { nails: false });
  const s = P.add(poly(cr([[-41, -67], [0, -65], [41, -67], [39, -42], [41, -16], [0, -19], [-41, -16], [-39, -42]], true, 5)), lin(0, -67, 0, -22, [[0, '#ffffff'], [1, '#f8e8d0']]), true, { lw: 2, lc: RAW[4] });
  for (const y of [-61, -48, -35, -22]) for (const q of [-1, 1]) {
    P.stroke([[q * 34, y], [q * 42, y + 2]], ROPE[2], 2);
    P.detail(ell(q * 34, y, 1.4, 1.4), BRASS[2]);
  }
  [[-22, -53, 'coral', 0.08], [0, -51, 'mint', -0.06], [22, -53, 'butter', 0.05], [-13, -31, 'lilac', -0.08], [12, -31, 'sky', 0.07]].forEach(([x, y, c, r], i) => {
    const [cs, sn] = [Math.cos(r), Math.sin(r)];
    const q = (a, b) => [x + a * cs - b * sn, y + a * sn + b * cs];
    P.add(poly([q(-8.6, -8), q(8.6, -8), q(8.6, 9), q(-8.6, 9)]), mixHex(PAINTS[c][1], '#ffffff', 0.5), true, { lw: 1.2, lc: PAINTS[c][4], clip: s });
    for (let k = 0; k < 3; k++) P.stroke([q(-5.4, -2.6 + k * 3.4), q(5 - k * 1.6 - (i % 2) * 2, -2.6 + k * 3.4)], rgba(PAINTS[c][4], 0.75), 1.2);
    P.add(ell(...q(0, -7), 2, 2), PAINTS.coral[2], true, { lw: 1, lc: PAINTS.coral[4] });
  });
  sign(P, 'PARTY BOARD', 0, -79, 11, { C: PAINTS.cream, c: '#c83c78', seed: 5, pad: 6 });
}, { out: INK });

// ---------- the galley stove ----------
export const STOVE = { pot: -54, flue: [24, -104] };
export const stove = () => piece('hb:stove', [-42, -112, 46, SNUG], (P) => {
  const fl = poly(ribbon(cr([[22, -40], [24, -62], [24, -96]], false, 6), () => 10, { n: 1, caps: false }));
  P.add(fl, lin(18, 0, 30, 0, [[0, IRON[1]], [0.4, IRON[0]], [1, IRON[2]]]), true, { lw: 1.8, lc: IRON[4] });
  for (const y of [-60, -80]) P.add(soft(17, y, 14, 5, 2), PAINTS.coral[1], true, { lw: 1.3, lc: PAINTS.coral[4] });
  P.add(poly([[14, -96], [34, -96], [30, -104], [18, -104]]), IRON[2], true, { lw: 1.6, lc: IRON[4] });
  // the body: half a mooring buoy with a door cut in it
  const b = P.add(poly([...cr([[-34, 2], [-35, -14], [-29, -36], [-14, -45], [14, -45], [29, -36], [35, -14], [34, 2]], false, 5), [33, SNUG], [-33, SNUG]]), lin(-34, 0, 34, 0, [[0, PAINTS.coral[0]], [0.35, PAINTS.coral[1]], [1, PAINTS.coral[2]]]), true, { lw: 2.3, lc: PAINTS.coral[4] });
  enamel(P, b, PAINTS.coral, [-34, -45, 34, 4], { line: false, marks: 9, seed: 41, shine: 0 });
  P.detail(rect(-40, -37, 80, 8), '#fffaf0', { clip: b });
  for (const y of [-37, -29]) P.stroke([[-40, y], [40, y]], rgba(PAINTS.coral[4], 0.6), 1.2, { clip: b });
  P.detail(poly(ribbon(cr([[-25, -38], [-30, -16], [-28, 2]], false, 5), () => 3.4, { n: 1 })), rgba('#ffffff', 0.6), { clip: b, blur: 0.6 });
  const m = new Path2D();
  m.moveTo(-14, 4);
  m.lineTo(-14, -11);
  m.arc(0, -11, 14, Math.PI, 0);
  m.lineTo(14, 4);
  m.closePath();
  P.add(m, lin(0, -25, 0, 4, [[0, '#4a1e30'], [1, '#8c3430']]), true, { lw: 3, lc: IRON[3] });
  const p = P.add(smooth([[-20, -54], [-22, -46], [-16, -40], [16, -40], [22, -46], [20, -54]], 4), lin(-22, 0, 22, 0, [[0, BRASS[0]], [0.35, BRASS[1]], [1, BRASS[3]]]), true, { lw: 1.9, lc: BRASS[4] });
  P.detail(ell(-11, -48, 4, 2), rgba('#ffffff', 0.8), { clip: p });
  for (const q of [-1, 1]) P.add(ell(q * 23, -50, 3.4, 2.4), BRASS[2], true, { lw: 1.4, lc: BRASS[4] });
}, { out: INK });
export const potlid = () => piece('hb:potlid', [-24, -14, 24, 4], (P) => {
  P.add(poly(cr([[-21, 1], [-14, -6], [0, -8.6], [14, -6], [21, 1]], true, 4)), lin(-21, 0, 21, 0, [[0, BRASS[0]], [0.4, BRASS[1]], [1, BRASS[3]]]), true, { lw: 1.8, lc: BRASS[4] });
  P.add(ell(0, -9.4, 3, 2.6), PAINTS.coral[1], true, { lw: 1.3, lc: PAINTS.coral[4] });
}, { out: INK });

// ---------- the workshop, in half a hull sawn through ----------
export const SHED = { anvil: [39, -30] };
export const workshed = () => piece('hb:shed', [-94, -154, 94, SNUG], (P) => {
  const C = PAINTS.mint;
  const bow = (k) => {
    const p = [];
    for (let i = 0; i <= 20; i++) {
      const a = Math.PI * (1 + i / 20);
      p.push([Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** 0.62 * 82 * k, -(Math.abs(Math.sin(a)) ** 0.7) * 141 * k]);
    }
    return [[-82 * k, SNUG], ...p, [82 * k, SNUG]];
  };
  const out = poly(bow(1));
  P.add(out, TAR[2], true, { lw: 2.9, lc: TAR[4] });
  enamel(P, out, C, [-82, -141, 82, 0], { seed: 17, line: false, marks: 22, shine: 0 });
  const inn = P.add(poly(bow(0.86)), lin(0, -122, 0, 0, [[0, '#4a3450'], [0.6, '#6c4858'], [1, '#8a5e5c']]), true, { lw: 2, lc: TAR[4] });
  // planks of her far side, and her ribs
  for (let y = -110; y < 10; y += 15) P.stroke([[-80, y], [80, y + 1]], rgba('#2c1c38', 0.4), 1.3, { clip: inn });
  for (const x of [-46, 0, 46]) P.add(poly(ribbon(cr([[x, SNUG], [x * 0.98, -60], [x * 0.7, -122]], false, 8), () => 9, { n: 1, caps: false })), lin(x - 5, 0, x + 5, 0, [[0, RAW[2]], [1, RAW[3]]]), true, { lw: 1.6, lc: '#2c1c38', clip: inn, lineClip: inn });
  P.detail(ell(8, -40, 74, 60), rad(8, -40, 74, [[0, rgba('#ffb860', 0.5)], [1, rgba('#ffb860', 0)]]), { clip: inn });
  // tools hung on a board
  const iron = (pts, n = 4) => P.add(poly(cr(pts, true, n)), lin(0, -90, 0, -50, [[0, IRON[0]], [1, IRON[2]]]), true, { lw: 1.5, lc: IRON[4] });
  const haft = (x, y0, y1) => P.add(soft(x - 2, y0, 4, y1 - y0, 1.6), RAW[1], true, { lw: 1.4, lc: RAW[4] });
  board(P, -56, -94, 112, 6, 8, RAW);
  haft(-42, -86, -52);
  iron([[-50, -90], [-34, -90], [-34, -80], [-50, -80]], 1);
  haft(-22, -86, -62);
  iron([[-29, -64], [-22, -52], [-15, -64], [-19, -69], [-25, -69]], 3);
  iron([[-4, -84], [4, -84], [5, -58], [2, -54], [-5, -58]], 2);
  haft(0, -94, -84);
  const ringp = new Path2D();
  ringp.arc(22, -76, 10, 0, TAU);
  ringp.arc(22, -76, 6, 0, TAU, true);
  P.add(ringp, ROPE[1], true, { lw: 1.5, lc: ROPE[4] });
  haft(42, -86, -54);
  iron([[37, -88], [47, -88], [46, -78], [38, -78]], 2);
  // the bench: a hatch cover on two kegs
  for (const x of [-42, -4]) {
    P.add(smooth([[x - 10, 8], [x - 12, -8], [x - 10, -24], [x + 10, -24], [x + 12, -8], [x + 10, 8]], 4), lin(x - 12, 0, x + 12, 0, [[0, PAINTS.butter[0]], [0.4, PAINTS.butter[1]], [1, PAINTS.butter[2]]]), true, { lw: 1.8, lc: PAINTS.butter[4] });
    P.stroke([[x - 11, -17], [x + 11, -17]], BRASS[3], 2.6);
  }
  board(P, -60, -31, 74, 8, 19, RAW);
  P.add(soft(-52, -39, 18, 8, 2), PAINTS.sky[1], true, { lw: 1.4, lc: PAINTS.sky[4] });
  P.add(poly([[-26, -31], [-16, -38], [-12, -36], [-20, -31]]), IRON[1], true, { lw: 1.3, lc: IRON[4] });
  // the anvil on its stump
  P.add(smooth([[26, 8], [28, -6], [30, -15], [50, -15], [52, -6], [55, 8]], 3), lin(26, 0, 54, 0, [[0, RAW[1]], [1, RAW[3]]]), true, { lw: 1.8, lc: RAW[4] });
  P.add(poly(cr([[18, -30], [56, -30], [56, -25], [48, -21], [50, -15], [30, -15], [33, -21], [26, -24]], true, 2)), lin(0, -30, 0, -15, [[0, IRON[0]], [0.4, IRON[1]], [1, IRON[3]]]), true, { lw: 1.9, lc: IRON[4] });
  // the flat of her keel up top
  P.add(soft(-77, -145, 154, 9, 3), lin(0, -145, 0, -136, [[0, '#ffffff'], [1, C[1]]]), true, { lw: 1.9, lc: TAR[4] });
  sign(P, 'WORKSHOP', -11, -121, 12, { C: PAINTS.cream, c: C[4], seed: 22, was: 'LOOT HERE', pad: 8 });
}, { out: INK });
