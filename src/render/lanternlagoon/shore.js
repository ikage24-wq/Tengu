// The low part of Lantern Lagoon: the cove and its great shells, the boardwalk on its legs, the moon bridge, the net loft,
// the lamps, and the stove by the noodle stall.
import { cr, piece, poly, ell, lin, rad, rgba, mixHex, ribbon, lerp, clamp, TAU } from '../bossart/kit.js';
import { INK, DYE, BAMBOO, BOARD, LACQ, SAND, SHELL, ROPE, SOFT, EDGE, hash, rect, soft, smooth, sumi, paper, hoops, cane, lash } from './paint.js';

// ---------- the boardwalk ----------
// A stretch `w` long, its boards' top at 0, its legs down to the water `drop` below. `n` which one it is.
export const deckrun = (w, n, drop) => piece(`ll:deck:${w}:${n}:${drop}`, [-2, -3, w + 2, drop + 6], (P) => {
  // legs, two to a stretch, each with rope round it and something hung on the rope
  for (let k = 0; k < Math.max(1, Math.round(w / 70)); k++) {
    const x = ((k + 0.5) * w) / Math.max(1, Math.round(w / 70));
    const l = P.add(rect(x - 5, 12, 10, drop - 6), lin(x - 5, 0, x + 5, 0, [[0, BOARD[1]], [0.5, BOARD[2]], [1, BOARD[3]]]), true, { lw: 1.8 });
    P.detail(rect(x - 5, 20, 10, drop - 8), lin(0, 20, 0, drop + 4, [[0, rgba(DYE.teal[3], 0)], [1, rgba(DYE.teal[3], 0.5)]]), { clip: l });
    P.detail(rect(x - 5, 12, 10, 6), rgba(BOARD[4], 0.34), { clip: l });
    lash(P, x, 19, 13, 2);
    if ((k + n) % 3 === 0) {
      // a glass float in its net
      const C = [DYE.teal, DYE.rose, DYE.gold, DYE.violet][(n * 2 + k) % 4];
      P.stroke([[x + 5, 19], [x + 12, 22]], ROPE[4], 1.8);
      const b = P.add(ell(x + 14, 24.6, 5.2, 5.2), rad(x + 12, 22.6, 8, [[0, '#ffffff'], [0.4, C[1]], [1, C[2]]]), true, { lw: 1.6 });
      P.stroke([[x + 9, 23], [x + 19, 26]], rgba(ROPE[0], 0.9), 0.9, { clip: b });
      P.stroke([[x + 16, 19], [x + 12, 30]], rgba(ROPE[0], 0.9), 0.9, { clip: b });
    }
  }
  // the long beam, then the boards' ends on top of it
  P.detail(rect(-2, 9, w + 4, 6.4), lin(0, 9, 0, 15.4, [[0, mixHex(BOARD[2], BOARD[3], 0.8)], [1, BOARD[3]]]));
  P.stroke([[-2, 15.4], [w + 2, 15.4]], rgba(BOARD[4], 0.7), 1.1);
  P.detail(rect(-2, -0.6, w + 4, 10.4), lin(0, 0, 0, 10, [[0, BOARD[0]], [0.3, BOARD[1]], [1, BOARD[2]]]));
  for (let x = 4 + 9 * hash(n), k = 0; x < w; k++) {
    P.stroke([[x, 0], [x + 0.4, 9.4]], rgba(BOARD[3], 0.75), 1.1);
    P.stroke([[x + 1.2, 1.6], [x + 1.5, 8.6]], rgba('#ffffff', 0.5), 0.9);
    const bw = 11 + 5 * hash(n * 5 + k);
    if (hash(n * 3 + k) < 0.3) P.detail(rect(x + 0.8, 0.8, bw - 1, 8.4), rgba(hash(k) < 0.5 ? '#ffffff' : BOARD[3], 0.26));
    P.detail(ell(x + bw / 2, 5.6, 0.9, 0.9), rgba(BOARD[4], 0.6));
    x += bw;
  }
  P.stroke([[-2, 0.7], [w + 2, 0.7]], '#fffafa', 1.5);
  P.stroke([[-2, -0.9], [w + 2, -0.9]], BOARD[3], 1.4);
  P.stroke([[-2, 9.7], [w + 2, 9.7]], rgba(BOARD[4], 0.6), 1.2);
}, SOFT);
// the bare end of the boards, where they stop
export const deckend = (drop, s) => piece(`ll:deckend:${drop}:${s}`, [-9, -4, 9, drop + 6], (P) => {
  const l = P.add(soft(-5.5, -2, 11, drop + 3, 2.6), lin(-5, 0, 5, 0, [[0, BOARD[0]], [0.5, BOARD[1]], [1, BOARD[3]]]), true, { lw: 1.8 });
  P.detail(rect(-6, drop - 6, 12, 8), rgba(DYE.teal[3], 0.55), { clip: l });
  for (const y of [8, 19]) lash(P, 0, y, 13, 3);
}, SOFT);

// ---------- the moon bridge ----------
// Half a circle of red lacquer; the water does the other half. `pts` its walking line from its west end [x, y up is minus],
// `drop` how far under its ends the water is.
const MOON = { rail: 23 };
export const moonbridge = (pts, drop) => piece(`ll:moonbridge:${pts.flat().join(',')}:${drop}`, [-14, Math.min(...pts.map((p) => p[1])) - 40, pts.at(-1)[0] + 14, drop + 6], (P) => {
  const w = pts.at(-1)[0];
  const top = cr(pts, false, 4);
  const yAt = (x) => {
    const i = Math.max(1, top.findIndex((p) => p[0] >= x));
    const [a, b] = [top[i - 1], top[i] ?? top.at(-1)];
    return lerp(a[1], b[1], clamp((x - a[0]) / (b[0] - a[0] || 1), 0, 1));
  };
  const rise = -Math.min(...pts.map((p) => p[1]));
  // the far railing (you walk in front of it)
  const rail = (o) => top.map(([x, y]) => [x, y - o]);
  for (const [o, c, l] of [[MOON.rail, LACQ[1], 4.4], [12, LACQ[2], 2.6]]) {
    P.stroke(rail(o), LACQ[4], l + 2.6);
    P.stroke(rail(o), c, l);
  }
  P.stroke(rail(MOON.rail + 1), LACQ[0], 1.1);
  for (let k = 0; k <= 8; k++) {
    const x = (w * k) / 8;
    const y = yAt(x);
    const end = k === 0 || k === 8;
    const h = MOON.rail + (end ? 9 : 3);
    P.add(soft(x - (end ? 4 : 2.6), y - h, end ? 8 : 5.2, h + 2, 1.4), lin(x - 4, 0, x + 4, 0, [[0, LACQ[1]], [1, LACQ[3]]]), true, { lw: 1.8 });
    P.add(poly(cr([[x - (end ? 5 : 3.4), y - h + 1], [x, y - h - (end ? 10 : 6)], [x + (end ? 5 : 3.4), y - h + 1], [x, y - h + 3]], true, 5)), rad(x - 1, y - h - 4, 8, [[0, '#fff8c0'], [1, '#e8a034']]), true, { lw: 1.7 });
  }
  // what holds it up: the arch's own belly, a true half-round, and its feet
  const inner = [];
  const [x0, x1] = [30, w - 30];
  const h1 = rise + drop - 17;
  for (let k = 0; k <= 22; k++) {
    const a = Math.PI + (k / 22) * Math.PI;
    inner.push([(x0 + x1) / 2 + Math.cos(a) * ((x1 - x0) / 2), drop + 4 + Math.sin(a) * (h1 + 4)]);
  }
  const side = P.add(poly([[-9, drop + 4], [-9, 3], ...top, [w + 9, 3], [w + 9, drop + 4], ...inner.slice().reverse()]), lin(0, -rise, 0, drop, [[0, LACQ[2]], [0.6, LACQ[2]], [1, LACQ[3]]]), true, { lw: 1.8 });
  // long curved planks of it, gold where they're pinned
  for (const u of [0.36, 0.7]) {
    const l = inner.map(([x, y]) => [lerp(x, clamp((x - x0) / (x1 - x0), 0, 1) * (w + 18) - 9, 1 - u), lerp(y, Math.min(yAt(clamp(x, 0, w)) + 6, drop), 1 - u)]);
    P.stroke(l, rgba(LACQ[4], 0.55), 1.5, { clip: side });
    P.stroke(l.map(([x, y]) => [x, y + 1.6]), rgba(LACQ[0], 0.5), 1, { clip: side });
  }
  P.stroke(inner.map(([x, y]) => [x, y - 3.4]), rgba(LACQ[0], 0.8), 1.5, { clip: side });
  for (let k = 1; k < 8; k++) {
    const x = (w * k) / 8;
    P.add(ell(x, yAt(x) + 8.6, 2.5, 2.5), '#f0b040', true, { lw: 1.2 });
  }
  P.detail(rect(-10, drop - 7, w + 20, 12), rgba(DYE.indigo[3], 0.34), { clip: side });
  // the boards you walk on, edge on
  const edge = P.add(poly([...top.map(([x, y]) => [x, y - 0.6]), ...top.slice().reverse().map(([x, y]) => [x, y + 5])]), lin(0, -rise, 0, 6, [[0, BOARD[0]], [1, BOARD[1]]]), true, { lw: 1.8 });
  for (let x = 6; x < w; x += 11) P.stroke([[x, yAt(x) - 1], [x, yAt(x) + 5]], rgba(BOARD[4], 0.6), 1.1, { clip: edge });
}, SOFT);
export const MOONRAIL = MOON.rail;
// a round lantern no bigger than a plum, for the bridge's posts; and one to hang by its top
const POST = ['red', 'gold', 'rose', 'teal', 'violet'];
export const plum = (k) => piece(`ll:plum:${k}`, [-9, -2, 9, 18], (P) => {
  const C = DYE[POST[k % POST.length]];
  P.stroke([[0, -1], [0, 3]], EDGE, 1.5);
  const b = ell(0, 9, 6.8, 6.4);
  paper(P, b, C, [-7, 2.6, 7, 15.4], { light: [0, 9.6, 9], lw: 1.8, fibres: 2 });
  hoops(P, b, [[[-7, 6.4], [0, 8], [7, 6.4]], [[-7, 10.6], [0, 12.4], [7, 10.6]]], C, { w: 0.9 });
  P.detail(soft(-3.2, 1.6, 6.4, 2.4, 1.1), C[3]);
}, SOFT);

// ---------- the lamps along the way ----------
export const LAMP = { up: 62, hang: [15, -70], kinds: ['fish', 'wave', 'shell'] };
// a bent cane with a hook; the lantern hangs off it live
export const lamppost = () => piece('ll:lamppost', [-12, -84, 24, 4], (P) => {
  cane(P, [[0, 1], [-1, -34], [1, -66], [8, -77], [15, -74]], 5, BAMBOO, { joint: 21 });
  P.add(ell(0, -1, 8, 4.4), rad(-2, -3, 9, [[0, '#d8d0ec'], [1, '#a498cc']]), true, { lw: 1.8 });
  P.add(ell(7, 0, 5, 3), '#a8a0cc', true, { lw: 1.7 });
  lash(P, 0, -30, 9, 3);
}, SOFT);
// its lantern, hung by the top at (0, 0), one thing brushed on it
export const lantern = (k) => piece(`ll:lantern:${k}`, [-15, -3, 15, 34], (P) => {
  const kind = LAMP.kinds[k % 3];
  P.stroke([[0, -2], [0, 5]], EDGE, 1.7);
  const b = smooth([[-6, 5], [6, 5], [11.4, 10], [12.4, 17], [11, 24], [6, 28.6], [-6, 28.6], [-11, 24], [-12.4, 17], [-11.4, 10]], 5);
  paper(P, b, DYE.paper, [-12.4, 5, 12.4, 28.6], { light: [0, 17, 18], lw: 1.8, fibres: 3, fade: 0.7 });
  hoops(P, b, [9, 13, 21, 25].map((y) => [[-13, y - 0.6], [0, y + 1.6], [13, y - 0.6]]), DYE.gold, { a: 0.4, w: 0.9 });
  for (const y of [5, 28.6]) P.add(soft(-6.6, y - 1.6, 13.2, 3.4, 1.4), DYE.red[3], true, { lw: 1 });
  const c = DYE[['red', 'indigo', 'violet'][k % 3]][2];
  if (kind === 'fish') {
    P.detail(poly(cr([[-7, 17.4], [-2, 12.8], [4, 15.6], [8, 12.6], [7.4, 17.4], [8, 22], [4, 19], [-2, 21.8]], true, 5)), c, { clip: b });
    P.detail(ell(-3.6, 16.4, 1, 1), '#fffdf0');
  } else if (kind === 'wave') {
    for (const x of [-5, 4]) sumi(P, [[x - 5, 20], [x - 1, 14], [x + 4, 13.6], [x + 5, 17], [x + 1.4, 17.4]], 2.2, { c, clip: b });
  } else {
    const s = poly(cr([[0, 22.4], [-7, 17], [-5.4, 12.4], [0, 11], [5.4, 12.4], [7, 17]], true, 5));
    P.detail(s, c, { clip: b });
    for (const q of [-3, 0, 3]) P.stroke([[0, 22], [q, 12]], '#fffdf0', 0.9, { clip: s });
  }
}, SOFT);

// ---------- the net loft ----------
export const netloft = (w, h) => piece(`ll:netloft:${w}:${h}`, [-8, -2, w + 8, h + 4], (P) => {
  for (const x of [6, w - 6]) cane(P, [[x, h + 1], [x + (x < w / 2 ? 1 : -1), h * 0.5], [x, 4]], 6.4, BAMBOO, { joint: 23 });
  cane(P, [[4, h * 0.6], [w - 4, h * 0.56]], 4, BAMBOO, { joint: 25 });
  for (const x of [6, w - 6]) lash(P, x, h * 0.585, 10, 3, 0.3);
}, SOFT);
// the net that dries on it, hung along y 0: `s` how many folds of it
export const net = (w, h) => piece(`ll:net:${w}:${h}`, [-4, -4, w + 4, h + 10], (P) => {
  const b = [[0, 0], [w, 0]];
  const N = 5;
  const low = [];
  for (let k = 0; k < N; k++) for (let j = 1; j <= 5; j++) low.push([w - (w * (k + j / 5)) / N, h - 8 + 7 * Math.sin((j / 5) * Math.PI)]);
  const s = poly([...b, ...low]);
  P.detail(s, rgba(DYE.teal[2], 0.2));
  for (let x = -h; x < w + h; x += 9.6) {
    P.stroke(cr([[x, 0], [x + h * 0.45, h * 0.5], [x + h * 0.8, h]], false, 4), rgba(DYE.teal[2], 0.9), 1, { clip: s });
    P.stroke(cr([[x, 0], [x - h * 0.45, h * 0.5], [x - h * 0.8, h]], false, 4), rgba(DYE.teal[2], 0.9), 1, { clip: s });
  }
  P.stroke([[w, h - 8], ...low], ROPE[4], 2.6);
  P.stroke([[w, h - 8], ...low], ROPE[1], 1.2);
  for (let k = 0; k <= N; k++) {
    const C = [DYE.rose, DYE.teal, DYE.gold][k % 3];
    P.add(ell((w * k) / N, h - 6, 4, 4), rad((w * k) / N - 1, h - 7, 6, [[0, '#ffffff'], [0.5, C[1]], [1, C[2]]]), true, { lw: 1.5 });
  }
}, SOFT);

// ---------- the cove ----------
// The sand: `prof` its top [x, y], y down from the water; `foot` how far it comes out in front of the waterline.
export const FOOT = 15;
export const beach = (prof) => piece(`ll:beach:${prof.flat().join(',')}`, [prof[0][0] - 4, Math.min(...prof.map((p) => p[1])) - 4, prof.at(-1)[0] + 4, FOOT + 8], (P) => {
  const [x0, x1] = [prof[0][0], prof.at(-1)[0]];
  const top = cr(prof, false, 4);
  const low = [];
  for (let x = x1; x >= x0; x -= 9) {
    const e = Math.min(1, (x - x0) / 40, (x1 - x) / 40);
    low.push([x, 2 + (FOOT - 4) * Math.max(0, e) ** 0.5 + 2.6 * Math.sin(x * 0.041) * e + 1.4 * Math.sin(x * 0.11) * e]);
  }
  const s = poly([...top, ...low]);
  P.detail(s, lin(0, -24, 0, FOOT, [[0, SAND[0]], [0.3, SAND[1]], [0.72, SAND[2]], [1, mixHex(SAND[2], SAND[3], 0.6)]]));
  // low swells in it, each with the light on its back
  for (let k = 0; k < (x1 - x0) / 46; k++) {
    const x = lerp(x0, x1, (k + hash(k * 1.9)) / ((x1 - x0) / 46));
    const y = lerp(-8, 4, hash(k * 3.7));
    const l = 34 + 30 * hash(k * 2.3);
    P.detail(poly(ribbon(cr([[x - l, y + 2], [x - l * 0.2, y - 2.4], [x + l * 0.5, y - 0.6], [x + l, y + 2.4]], false, 6), (u) => 3 * Math.sin(Math.PI * u), { n: 8 })), rgba('#fffdf4', 0.8), { clip: s, blur: 0.8 });
    P.detail(poly(ribbon(cr([[x - l * 0.8, y + 5], [x, y + 1.4], [x + l * 0.9, y + 5]], false, 6), (u) => 2.4 * Math.sin(Math.PI * u), { n: 8 })), rgba(SAND[3], 0.34), { clip: s, blur: 0.8 });
  }
  // wet, where the water was, and the last line of it
  const tide = low.map(([x, y]) => [x, y - 7 - 2 * Math.sin(x * 0.06)]);
  P.detail(poly([...low, ...tide.slice().reverse()]), lin(0, -6, 0, FOOT, [[0, rgba('#e8bca8', 0.3)], [1, rgba('#d0a0a4', 0.66)]]), { clip: s });
  P.stroke(tide, rgba('#fffaf0', 0.85), 1.5, { clip: s });
  // a few shells, each worth picking up
  for (let k = 0; k < (x1 - x0) / 62; k++) {
    const x = lerp(x0 + 16, x1 - 16, hash(k * 5.3));
    const y = lerp(-3, 5, hash(k * 2.3));
    const C = [DYE.rose, DYE.violet, DYE.gold][k % 3];
    const f = poly(cr([[x, y + 2.6], [x - 4, y - 0.4], [x - 2.6, y - 3], [x, y - 3.8], [x + 2.6, y - 3], [x + 4, y - 0.4]], true, 4));
    P.detail(ell(x + 0.6, y + 2.8, 4.4, 1.3), rgba(SAND[4], 0.4), { clip: s });
    P.detail(f, lin(0, y - 4, 0, y + 3, [[0, '#ffffff'], [1, C[1]]]), { clip: s });
    for (const q of [-1.6, 0, 1.6]) P.stroke([[x, y + 2], [x + q * 1.2, y - 3]], rgba(C[2], 0.6), 0.7, { clip: f });
  }
  P.stroke(low, rgba('#fffdf8', 0.9), 1.8);
  P.stroke(top, rgba(SAND[3], 0.9), 1.3);
  P.stroke(top.map(([x, y]) => [x, y + 1.8]), '#ffffff', 1.8, { clip: s });
}, SOFT);
// the tide pool: a bowl of left-behind sea between its stones
export const POOL = { y: 5, rx: 45 };
export const tidepool = () => piece('ll:tidepool', [-66, -16, 66, 26], (P) => {
  const b = P.add(smooth([[-48, 4], [-30, 0], [0, -1], [30, 0], [48, 4], [40, 14], [16, 20], [-18, 20], [-42, 13]], 6), lin(0, 0, 0, 20, [[0, '#7ce8dc'], [0.5, '#64c8d0'], [1, '#4c94c8']]), true, { lw: 1.8 });
  // weed on the bottom, a star, an anemone
  for (const [x, l] of [[-30, 10], [-24, 13], [20, 12], [27, 9]]) sumi(P, [[x, 20], [x + 2, 20 - l * 0.5], [x - 1, 20 - l]], 2.8, { c: DYE.teal[3], clip: b });
  P.detail(poly(Array.from({ length: 30 }, (_, k) => { const a = (k / 30) * TAU; const r = 3.4 + 3 * Math.cos(a * 5) ** 2 * (Math.cos(a * 2.5) ** 2 > 0.5 ? 1 : 0.2); return [-8 + Math.sin(a) * r, 13 - Math.cos(a) * r * 0.7]; })), DYE.red[1], { clip: b });
  P.detail(ell(8, 16, 6, 3.4), DYE.rose[2], { clip: b });
  P.detail(ell(8, 14.6, 4, 2), DYE.rose[0], { clip: b });
  P.detail(poly(cr([[-40, 5], [-20, 2.6], [10, 2.6], [36, 5], [10, 4.6], [-20, 5]], true, 5)), rgba('#ffffff', 0.7), { clip: b });
  for (const [x, y, rx, ry] of [[-54, 4, 13, 9], [-42, 10, 8, 6], [53, 4, 12, 8.4], [42, 10, 8, 5.4], [61, 8, 7, 5]]) {
    const r = P.add(smooth([[x - rx, y + ry * 0.6], [x - rx * 0.8, y - ry * 0.4], [x - rx * 0.1, y - ry], [x + rx * 0.8, y - ry * 0.5], [x + rx, y + ry * 0.6], [x, y + ry]], 5), lin(0, y - ry, 0, y + ry, [[0, '#d8d0ec'], [0.6, '#a098c8'], [1, '#a094cc']]), true, { lw: 1.8 });
    P.detail(ell(x - rx * 0.2, y - ry * 0.6, rx * 0.5, ry * 0.3), rgba('#ffffff', 0.6), { clip: r });
  }
}, SOFT);
// The conch: as big as a cottage, its spire lost to some old storm. Its ledges sit on its two shoulders.
export const CONCH = { mouth: [-30, -34], glow: 30 };
export const conch = () => piece('ll:conch', [-74, -158, 78, 8], (P) => {
  const spikes = (x, y, r) => P.add(ell(x, y, r, r * 0.8), SHELL[1], true, { lw: 1.8 });
  // whorl on whorl, smallest first
  const W = [[26, -134, 27, 17], [25, -108, 41, 25], [14, -54, 62, 52]];
  for (const [x, y, r] of [[-12, -117, 6], [66, -112, 6.4], [-42, -82, 8], [72, -76, 8]]) spikes(x, y, r);
  W.forEach(([x, y, rx, ry], i) => {
    const s = smooth([[x - rx, y + ry * 0.1], [x - rx * 0.86, y - ry * 0.66], [x - rx * 0.44, y - ry], [x + rx * 0.44, y - ry], [x + rx * 0.9, y - ry * 0.62], [x + rx, y + ry * 0.2], [x + rx * 0.7, y + ry * 0.9], [x, y + ry], [x - rx * 0.76, y + ry * 0.86]], 7);
    P.add(s, rad(x - rx * 0.3, y - ry * 0.4, rx * 1.5, [[0, SHELL[0]], [0.4, SHELL[1]], [0.8, SHELL[2]], [1, SHELL[3]]]), true, { lw: 1.8 });
    // bands wound round it, wide and narrow
    for (let k = 0; k < (i === 2 ? 5 : 3); k++) {
      const v = y - ry * 0.72 + ((k + 0.5) * ry * 1.6) / (i === 2 ? 5 : 3);
      const l = cr([[x - rx - 4, v - 2], [x - rx * 0.3, v + ry * 0.16], [x + rx * 0.4, v + ry * 0.14], [x + rx + 4, v - 4]], false, 6);
      P.detail(poly(ribbon(l, () => (k % 2 ? 2.4 : ry * 0.17), { n: 1 })), rgba(k % 2 ? DYE.violet[2] : DYE.red[1], k % 2 ? 0.5 : 0.5), { clip: s, blur: 0.5 });
    }
    for (let k = 0; k < 9; k++) {
      const u = x - rx * 0.9 + (k * rx * 1.8) / 8;
      P.stroke(cr([[u, y - ry], [u - rx * 0.07, y], [u + rx * 0.03, y + ry]], false, 5), rgba(SHELL[3], 0.35), 1.2, { clip: s });
    }
    P.detail(ell(x + rx * 0.5, y + ry * 0.55, rx * 0.7, ry * 0.5), rgba(DYE.violet[3], 0.2), { clip: s, blur: 5 });
    P.detail(ell(x - rx * 0.42, y - ry * 0.5, rx * 0.3, ry * 0.2, -0.3), rgba('#ffffff', 0.75), { clip: s, blur: 1.5 });
  });
  // the mouth: a lip like the inside of a cheek, and dark further in
  const lip = P.add(smooth([[-58, -4], [-64, -30], [-52, -62], [-30, -76], [-8, -66], [2, -40], [-6, -12], [-26, 2]], 7), lin(-60, 0, 2, 0, [[0, '#fff8f0'], [0.5, DYE.rose[1]], [1, DYE.rose[2]]]), true, { lw: 1.8 });
  for (let k = 0; k < 6; k++) P.stroke(cr([[-60 + k * 4, -8 - k * 11], [-46 + k * 4, -14 - k * 8]], false, 2), rgba(SHELL[3], 0.55), 1.4, { clip: lip });
  const hole = P.add(smooth([[-40, -6], [-46, -30], [-38, -54], [-24, -62], [-12, -52], [-8, -32], [-14, -12], [-26, -2]], 7), rad(-30, -30, 40, [[0, '#e87ca0'], [0.5, '#a85090'], [1, '#7c4484']]), true, { lw: 1.8 });
  P.detail(poly(cr([[-44, -22], [-40, -46], [-28, -60], [-34, -42], [-36, -20]], true, 6)), rgba('#ffb0c4', 0.6), { clip: hole, blur: 1.5 });
  // sand up against it
  P.add(poly(cr([[-70, 4], [-56, -4], [-34, -1], [-4, -5], [26, -3], [58, -7], [76, 4]], false, 5)), SAND[1], true, { lw: 1.8 });
}, SOFT);
// the giant clam, its hinge at the back: (0, 0) the middle of its foot. The lid's hinge is LID above it
export const CLAM = { lid: -10, w: 31 };
const scallop = (r, up) => {
  const p = [];
  for (let k = 0; k <= 30; k++) {
    const a = Math.PI + (k / 30) * Math.PI;
    const m = 1 + 0.055 * Math.cos(a * 10);
    p.push([Math.cos(a) * r * m, Math.sin(a) * up * m]);
  }
  return p;
};
export const clambase = () => piece('ll:clambase', [-38, -20, 38, 6], (P) => {
  // what it's been sitting on all this time
  P.add(ell(0, -9, 29, 7), lin(0, -16, 0, -3, [[0, DYE.rose[1]], [1, DYE.violet[2]]]), true, { lw: 1.8 });
  P.detail(ell(0, -10.4, 23, 4), rgba('#fff0f8', 0.7));
  const b = P.add(poly([...scallop(33, -12).map(([x, y]) => [x, y - 9]).reverse(), [0, -7]]), lin(0, -10, 0, 4, [[0, SHELL[1]], [1, SHELL[2]]]), true, { lw: 1.8 });
  for (let k = -3; k <= 3; k++) P.stroke([[k * 3, 3], [k * 9.4, -10]], rgba(SHELL[3], 0.8), 1.8, { clip: b });
}, SOFT);
export const clamlid = () => piece('ll:clamlid', [-38, -22, 38, 5], (P) => {
  const b = P.add(poly([...scallop(33, 17), [0, 3]]), rad(-8, -13, 38, [[0, SHELL[0]], [0.5, SHELL[1]], [1, SHELL[2]]]), true, { lw: 1.8 });
  for (let k = -3; k <= 3; k++) P.stroke(cr([[k * 4, 1], [k * 7.4, -10], [k * 9, -18]], false, 4), rgba(SHELL[3], 0.75), 1.8, { clip: b });
  P.detail(poly(ribbon(scallop(28, 12.6), () => 2.6, { n: 1 })), rgba(DYE.violet[2], 0.4), { clip: b });
}, SOFT);
// one tall palm, leaning out to look for the boat
export const PALM = { head: [-26, -126], hang: [[-58, -108], [-24, -100], [6, -110]] };
export const palm = () => piece('ll:palm', [-98, -184, 50, 8], (P) => {
  const line = cr([[0, 4], [-2, -36], [-12, -84], [-26, -128]], false, 12);
  const t = P.add(poly(ribbon(line, (u) => lerp(13, 7.4, u), { n: 1 })), lin(-10, 0, 8, 0, [[0, '#ffecd0'], [0.5, '#e8bc9c'], [1, '#b48488']]), true, { lw: 1.8 });
  for (let k = 1; k < 13; k++) {
    const [x, y] = line[Math.floor((k / 13) * (line.length - 1))];
    P.stroke(cr([[x - 8, y - 1], [x, y + 2.6], [x + 8, y - 2]], false, 4), rgba('#a87480', 0.6), 1.5, { clip: t });
  }
  // leaves: each a long soft hand with its fingers combed out
  const [hx, hy] = PALM.head;
  const leaf = (pts, dark) => {
    const c = cr(pts, false, 12);
    const edge = [];
    const back = [];
    const N = c.length - 1;
    for (let k = 0; k <= N; k++) {
      const u = k / N;
      const a = c[Math.max(0, k - 1)];
      const b = c[Math.min(N, k + 1)];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const [nx, ny] = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
      const w = 12.5 * Math.sin(Math.PI * Math.min(1, u * 0.92 + 0.08)) ** 0.7 * (0.8 + 0.2 * Math.cos(k * 1.9));
      edge.push([c[k][0] + nx * w * 0.45, c[k][1] + ny * w * 0.45]);
      back.push([c[k][0] - nx * w, c[k][1] - ny * w]);
    }
    const s = P.add(poly(cr([...edge, ...back.reverse()], true, 3)), lin(hx, hy - 34, hx, hy + 30, [[0, dark ? '#74d0b4' : '#c8f4b8'], [1, dark ? '#489cac' : '#58bca8']]), true, { lw: 1.8 });
    P.stroke(c, rgba('#e4ffe0', dark ? 0.5 : 0.9), 1.5, { clip: s });
    for (let k = 3; k < N; k += 3) P.stroke([c[k], [c[k][0] + (c[k][0] - hx) * 0.1, c[k][1] + 12]], rgba('#489cac', 0.5), 1.1, { clip: s });
  };
  leaf([[hx, hy], [hx + 22, hy - 24], [hx + 46, hy - 18], [hx + 60, hy + 4]], true);
  leaf([[hx, hy], [hx - 22, hy - 28], [hx - 46, hy - 28], [hx - 62, hy - 12]], true);
  leaf([[hx, hy], [hx - 16, hy - 10], [hx - 44, hy - 6], [hx - 60, hy + 22]], false);
  leaf([[hx, hy], [hx + 12, hy - 12], [hx + 34, hy - 2], [hx + 42, hy + 24]], false);
  leaf([[hx, hy], [hx - 4, hy - 22], [hx + 10, hy - 36], [hx + 30, hy - 34]], false);
  for (const [x, y] of [[-6, 4], [5, 5], [-1, 9]]) P.add(ell(hx + x, hy + y, 5.6, 5.4), rad(hx + x - 2, hy + y - 2, 8, [[0, '#ffe0a8'], [1, '#d89470']]), true, { lw: 1.8 });
}, SOFT);

// ---------- the stove ----------
export const STOVE = { fire: [0, -17], pan: -43, flue: [23, -70] };
export const stove = () => piece('ll:stove', [-36, -76, 38, 4], (P) => {
  // the flue: jars with their bottoms out, stacked
  for (let k = 0; k < 4; k++) {
    const y = -34 - k * 10;
    P.add(poly(cr([[17, y], [16, y - 6], [18, y - 11], [28, y - 11], [30, y - 6], [29, y]], true, 4)), lin(16, 0, 30, 0, [[0, [DYE.teal, DYE.paper, DYE.rose, DYE.paper][k][1]], [1, [DYE.teal, DYE.paper, DYE.rose, DYE.paper][k][3]]]), true, { lw: 1.8 });
  }
  const b = P.add(smooth([[-32, 1], [-34, -18], [-28, -33], [-12, -38], [12, -38], [28, -33], [34, -18], [32, 1]], 7), rad(-10, -26, 50, [[0, '#ffb890'], [0.5, '#f49078'], [1, '#c4606c']]), true, { lw: 1.8 });
  // white glaze, run down from the top
  const g = [[-30, -40], [30, -40], [33, -27]];
  for (let k = 0; k < 8; k++) g.push([29 - k * 8.4, -24 + (k % 2 ? 9 : 0) * hash(k + 2) - 2], [25 - k * 8.4, -27]);
  g.push([-34, -27]);
  P.detail(poly(cr(g, true, 4)), lin(0, -38, 0, -16, [[0, '#ffffff'], [1, '#ffe4d8']]), { clip: b });
  P.stroke(cr([[-25, -10], [-28, -20], [-24, -29]], false, 5), rgba('#ffffff', 0.7), 2.4, { clip: b });
  // the fire's door
  P.add(ell(...STOVE.fire, 13.6, 13.6), '#84486c', true, { lw: 1.8 });
  P.stroke(Array.from({ length: 13 }, (_, k) => [Math.cos(Math.PI + (k / 12) * Math.PI) * 15.4, STOVE.fire[1] + Math.sin(Math.PI + (k / 12) * Math.PI) * 15.4]), rgba('#ffe0c0', 0.9), 1.5);
  P.add(soft(-24, -41.4, 40, 5, 2), '#8474a8', true, { lw: 1.8 });
}, SOFT);
export const grillpan = () => piece('ll:grillpan', [-18, -10, 34, 6], (P) => {
  P.stroke([[14, -2], [30, -6]], EDGE, 4.3);
  P.stroke([[14, -2], [30, -6]], BAMBOO[2], 2.6);
  P.add(poly(cr([[-15, -5], [-12, 2], [12, 2], [15, -5]], false, 4)), lin(0, -5, 0, 3, [[0, '#8078a8'], [1, '#7468a0']]), true, { lw: 1.8 });
  P.add(ell(0, -5, 15, 3), '#6c5c94', true, { lw: 1.6 });
}, SOFT);

// ---------- poles ----------
// a plain bamboo mast `h` tall with a cross-arm or a wheel for a rope at its head
export const mast = (h, kind = 'line') => piece(`ll:mast:${h}:${kind}`, [-14, -h - 12, 14, 4], (P) => {
  cane(P, [[0, 1], [1, -h * 0.5], [0, -h]], 6.2, BAMBOO, { joint: 25 });
  P.add(ell(-1, -0.6, 9, 4), rad(-2, -2, 9, [[0, '#d8d0ec'], [1, '#a498cc']]), true, { lw: 1.8 });
  lash(P, 0, -h * 0.36, 10, 3);
  if (kind === 'line') P.add(ell(0, -h + 1, 5, 5), rad(-1.4, -h - 0.6, 6, [[0, '#fff8c0'], [1, '#e8a034']]), true, { lw: 1.8 });
  else {
    P.add(poly(cr([[-6, -h + 4], [-5, -h - 4], [0, -h - 8], [5, -h - 4], [6, -h + 4]], true, 5)), DYE.red[2], true, { lw: 1.8 });
    P.detail(ell(-1.6, -h - 2, 1.6, 2.6), '#ffd0b0');
  }
}, SOFT);
// A flying carp, hung by its mouth at (0, 0), straight out: the drawing bends it (index.js carps). Painted in strips.
export const CARP = { w: 62, h: 19 };
export const carp = (k) => piece(`ll:carpflag:${k}`, [-3, -CARP.h / 2 - 3, CARP.w + 3, CARP.h / 2 + 3], (P) => {
  const C = DYE[['indigo', 'red', 'teal'][k % 3]];
  const [w, h] = [CARP.w, CARP.h / 2];
  const s = smooth([[0, -h * 0.72], [10, -h], [30, -h * 0.94], [46, -h * 0.5], [w, -h * 0.95], [w - 6, 0], [w, h * 0.95], [46, h * 0.5], [30, h * 0.94], [10, h], [0, h * 0.72]], 6);
  P.add(s, lin(0, -h, 0, h, [[0, C[2]], [0.55, C[1]], [1, '#fffaf0']]), true, { lw: 1.8 });
  for (let j = 0; j < 4; j++) for (let i = -1; i < 2; i++) P.stroke(cr([[19 + j * 7, i * 5 - 3], [23 + j * 7, i * 5], [19 + j * 7, i * 5 + 3]], false, 4), '#fffdf0', 1.2, { clip: s });
  P.stroke(cr([[13, -h], [17, 0], [13, h]], false, 5), C[3], 1.6, { clip: s });
  P.detail(ell(8, -2.4, 3.6, 3.6), '#ffffff', { clip: s });
  P.detail(ell(7.6, -2.4, 1.9, 1.9), INK, { clip: s });
  for (const q of [-4, 0, 4]) P.stroke([[47, q * 0.5], [w - 3, q * 1.7]], C[3], 1.2, { clip: s });
}, SOFT);
