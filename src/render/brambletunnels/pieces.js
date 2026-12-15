// The Bramble Tunnels' painted pieces (render/brambletunnels/): the great roots, the floors, the Sprouts' stump house,
// the moles' rooms, the bramble, the deep's great glowcaps and pools, the two doors. Each painted once; what moves is
// life.js.
import { TAU, cr, poly, ell, rgba, lin, rad, ribbon, piece, lerp, smoothU } from '../bossart/kit.js';
import { BARK, MOSS, TEAL, hash, mossCarpet, woodLimb } from '../canopydoor/paint.js';
import { ROOTS, STEMS, WINDOWS, ceilY } from './layout.js';

const INK = '#2e1810';
const DEEPBARK = ['#a890b0', '#80688e', '#5e4a72', '#423456', '#2a2040'];
const box = (pts, m) => {
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  return [Math.min(...xs) - m, Math.min(...ys) - m, Math.max(...xs) + m, Math.max(...ys) + m];
};
// Moss lying along the top of a curve: its crown just proud of the wood, its hem in soft round lobes, its ends blunt.
// (u0..u1 how far along; w(u) the wood's width there)
// (`round`: its two ends as round as a thumb, instead of thinning away)
export function mossOver(P, pts, w, u0, u1, seed, deep = 0.5, round = false) {
  let c = cr(pts, false, 24);
  let N = c.length - 1;
  let [a, b] = [Math.round(u0 * N), Math.round(u1 * N)];
  let W = w;
  if (round) {
    // (points every 2 px, so the ends have the points to be round with)
    const d = [];
    const U = [];
    for (let i = a; i < b; i++) {
      const n = Math.max(1, Math.round(Math.hypot(c[i + 1][0] - c[i][0], c[i + 1][1] - c[i][1]) / 2));
      for (let j = 0; j < n; j++) {
        d.push([c[i][0] + ((c[i + 1][0] - c[i][0]) * j) / n, c[i][1] + ((c[i + 1][1] - c[i][1]) * j) / n]);
        U.push((i + j / n) / N);
      }
    }
    c = d;
    N = d.length - 1;
    [a, b] = [0, N];
    W = (u) => w(U[Math.round(u * N)]);
  }
  const S = [0];
  for (let i = a + 1; i <= b; i++) S.push(S[S.length - 1] + Math.hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1]));
  const len = S[S.length - 1];
  const [top, hem, mid] = [[], [], []];
  for (let i = a; i <= b; i++) {
    const [p, q] = [c[Math.max(0, i - 1)], c[Math.min(N, i + 1)]];
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
    let [nx, ny] = [(q[1] - p[1]) / l, -(q[0] - p[0]) / l];
    if (ny > 0) [nx, ny] = [-nx, -ny];
    const s = S[i - a];
    const k = Math.min(1, Math.min(s, len - s) / 9);
    const e = round ? Math.sqrt(k * (2 - k)) : Math.min(1, Math.sqrt(Math.min(s, len - s) / 16 + 0.002));
    const h = W(i / N) / 2;
    const lobe = 0.3 + 0.7 * Math.abs(Math.sin(s / 13 + seed + 0.8 * Math.sin(s / 31 + seed)));
    const up = h - 2 + (4 + 0.9 * Math.sin(s / 7 + seed)) * e;
    const dn = h - 2 - (3 + h * deep * lobe) * e;
    top.push([c[i][0] + nx * up, c[i][1] + ny * up]);
    hem.push([c[i][0] + nx * dn, c[i][1] + ny * dn]);
    mid.push([c[i][0] + nx * (up - 2.6), c[i][1] + ny * (up - 2.6)]);
  }
  const b2 = poly([...top, ...hem.slice().reverse()]);
  const ys = [...top, ...hem].map((p) => p[1]);
  P.detail(poly(hem.map(([x, y]) => [x, y + 2.4]).concat(top.slice().reverse())), 'rgba(24,10,20,0.4)');
  P.add(b2, lin(0, Math.min(...ys), 0, Math.max(...ys), [[0, MOSS[0]], [0.5, MOSS[1]], [1, MOSS[2]]]), false, { stroke: rgba(MOSS[4], 0.8), slw: 1.3 });
  const [g, gap] = round ? [5, 14] : [3, 5];
  P.stroke(mid.slice(g, -g), rgba(MOSS[0], 0.85), 1.8, { clip: b2 });
  P.stroke(hem.slice(2, -2).map(([x, y]) => [x, y - 1.2]), rgba(MOSS[3], 0.5), 2, { clip: b2 });
  for (let i = g + 1; i < mid.length - g - 1; i += gap) P.stroke([[mid[i][0], mid[i][1] + 3], [mid[i][0] + 1.4, mid[i][1] - 0.6]], rgba(i % 2 ? MOSS[3] : MOSS[0], 0.6), 1.1, { clip: b2 });
}
const plank = (P, x0, y0, x1, y1, c = ['#c8935c', '#9a6638']) => {
  const b = poly(cr([[x0, y0 + 1], [x0 + 4, y0], [(x0 + x1) / 2, y0 + 0.5], [x1 - 4, y0], [x1, y0 + 1], [x1, y1 - 1], [x1 - 4, y1], [(x0 + x1) / 2, y1 - 0.4], [x0 + 4, y1], [x0, y1 - 1]], true, 3));
  P.add(b, lin(0, y0, 0, y1, [[0, c[0]], [1, c[1]]]), true, { lw: 1.3 });
  for (let k = 1; k < 3; k++) P.stroke([[x0 + 3, y0 + ((y1 - y0) * k) / 3], [x1 - 3, y0 + ((y1 - y0) * k) / 3 + 0.6]], 'rgba(70,36,18,0.3)', 0.9, { clip: b });
  return b;
};

// ---------- The great roots across the roof ----------
export const rootPiece = (i) => {
  const { pts, w } = ROOTS[i];
  return piece(`bt:root:far${i}`, box(pts, 44), (P) => {
    // (an end inside the room thins away to a rootlet; the others go on into the earth)
    const inside = [pts[0][0] > 0 && pts[0][1] > 0, pts[pts.length - 1][0] < 1800 && pts[pts.length - 1][1] > 0];
    const W = (u) => lerp(w[0], w[1], u) * (1 + 0.08 * Math.sin(u * 17 + i)) * (inside[0] ? 0.14 + 0.86 * smoothU(Math.min(1, u / 0.3)) : 1) * (inside[1] ? 0.14 + 0.86 * smoothU(Math.min(1, (1 - u) / 0.3)) : 1);
    P.detail(poly(ribbon(pts.map(([x, y]) => [x + 2, y + 13]), (u) => W(u) * 0.9, { n: 10 })), 'rgba(24,8,16,0.38)', { blur: 7 });
    const deep = pts[2][1] > 800;
    woodLimb(P, pts, W, { seed: 30 + i, lines: 5, C: deep ? DEEPBARK : BARK });
    mossOver(P, pts, W, 0.3, 0.5, 40 + i);
    if (pts.length > 6) mossOver(P, pts, W, 0.62, 0.74, 50 + i);
    // rootlets off its underside
    const c = cr(pts, false, 12);
    for (let k = 3; k < c.length - 3; k += 3) {
      if (hash(k + i * 9) < 0.4) continue;
      const [x, y] = c[k];
      const h = W(k / c.length) / 2 - 1;
      const l = 8 + hash(k * 3 + i) * 20;
      P.band(null, [[x, y + h], [x + 3, y + h + l * 0.5], [x - 1, y + h + l]], (u) => 3 * (1 - u) + 0.5, deep ? DEEPBARK[3] : BARK[3], { n: 5 });
    }
  }, { lw: 0 });
};

// ---------- The floors: a crust of root and moss over the soil (x 0..w the floor) ----------
// (el, er: how far it runs on into the wall at either end)
export const rootFloorPiece = (w, deep, el, er) => piece(`bt:floor${w}${deep ? 'd' : ''}`, [-40, -14, w + 40, 60], (P) => {
  const L = el ? [[-34, 13]] : [[-16, 22], [-4, 13]];
  for (let x = 40; x < w - 20; x += 90) L.push([x, 11 + 2.4 * Math.sin(x / 60 + w)]);
  L.push(...(er ? [[w + 34, 13]] : [[w + 4, 13], [w + 16, 22]]));
  const C = deep ? DEEPBARK : BARK;
  woodLimb(P, L, (u) => 20 - 12 * Math.max(0, Math.abs(u - 0.5) * 2 - 0.94) / 0.06, { seed: w % 37, lines: 5, C });
  // a second root wound round it
  for (let x = 60 + hash(w) * 60; x < w - 220; x += 300 + hash(x) * 260) {
    const l = 90 + hash(x + 3) * 110;
    const f = hash(x + 5) < 0.5;
    const r = [[0, 23], [0.2, 17], [0.55, 8], [0.85, 12], [1, 20]].map(([u, y]) => [x + (f ? 1 - u : u) * l, y]);
    woodLimb(P, r, (u) => (7 + hash(x) * 3) * Math.sin(Math.PI * (0.06 + 0.88 * u)), { seed: x, lines: 2, C });
  }
  for (let x = 26, k = 0; x < w - 20; x += 44 + hash(x + w) * 60, k++) {
    const l = 8 + hash(k * 7 + w) * 20;
    P.band(null, [[x, 18], [x + 4 * (k % 2 ? 1 : -1), 20 + l * 0.5], [x + 1, 20 + l]], (u) => 3.4 * (1 - u) + 0.6, C[3], { n: 5 });
  }
  mossCarpet(P, el ? -34 : -6, er ? w + 34 : w + 6, 0, w % 91, { drape: 8 });
  for (let x = 40, k = 0; x < w - 30; x += 120 + hash(w + k) * 130, k++) {
    // moss stars: tiny white flowers in it
    for (let q = 0; q < 3; q++) {
      const [fx, fy] = [x + q * 7 + hash(q + k) * 3, -4.6 - hash(q * 3 + k) * 4];
      P.stroke([[fx, fy], [fx, 0]], MOSS[3], 0.9);
      for (let p = 0; p < 5; p++) P.detail(ell(fx + Math.cos(p * 1.257) * 1.7, fy + Math.sin(p * 1.257) * 1.7, 1.3, 1), deep ? '#d4ccff' : '#fff6e0');
      P.detail(ell(fx, fy, 0.9, 0.9), '#ffcf58');
    }
  }
}, { lw: 0 });
export const earthFloorPiece = (w) => piece(`bt:shelf${w}`, [-16, -12, w + 16, 44], (P) => {
  // trodden earth, cobbled by the moles with flat round stones
  const top = [[-5, 7], [0, 1]];
  for (let x = 24; x < w - 10; x += 30) top.push([x, 0.2 + 0.5 * Math.sin(x / 19)]);
  top.push([w, 1], [w + 5, 7]);
  const bot = [];
  for (let x = w; x > 0; x -= 20) bot.push([x, 17 + 4 * Math.sin(x / 31) + 2 * Math.sin(x / 9)]);
  const b = poly([...cr(top, false, 3), ...cr(bot, false, 3)]);
  P.add(b, lin(0, 0, 0, 22, [[0, '#e0b07a'], [0.3, '#b98254'], [1, '#7a4c34']]), true, { lw: 1.8 });
  // (flags and cobbles as they came to paw: long ones, broken ones, two small ones stacked, bare earth between)
  const stone = (x, y, rx, ry, k) => {
    const n = 7 + Math.floor(hash(k * 3.1) * 3);
    const pts = [...Array(n)].map((_, i) => {
      const a = (i / n) * TAU + hash(k) * 2;
      const r = 0.84 + 0.26 * hash(k * 7 + i);
      return [x + Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** 0.72 * rx * r, y + Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** 0.72 * ry * r];
    });
    const c = [['#ead0ac', '#b08a68'], ['#d8c4c0', '#9a8488'], ['#f0dcc0', '#bc9a7c'], ['#cfae90', '#947058']][Math.floor(hash(k * 5.3) * 4)];
    const p = poly(cr(pts, true, 4));
    P.detail(p, lin(0, y - ry, 0, y + ry, [[0, c[0]], [1, c[1]]]), { clip: b, stroke: 'rgba(74,40,26,0.6)', slw: 1.1 });
    P.detail(ell(x - rx * 0.15, y - ry * 0.5, rx * 0.5, ry * 0.2), 'rgba(255,250,232,0.5)', { clip: p });
  };
  for (let x = 8, k = 0; x < w - 14; k++) {
    const t = hash(k * 2.7 + 4);
    if (t < 0.3) {
      const rx = 15 + hash(k) * 11;
      stone(x + rx, 8 + hash(k + 2) * 1.6, rx, 4.6 + hash(k + 5), k);
      x += rx * 2 + 2 + hash(k + 8) * 5;
    } else if (t < 0.52) {
      stone(x + 6, 5.4, 6.4, 3, k);
      stone(x + 8, 12, 5.4 + hash(k) * 2, 2.8, k + 50);
      x += 15 + hash(k + 8) * 4;
    } else if (t < 0.8) {
      const rx = 6 + hash(k) * 5;
      stone(x + rx, 8 + hash(k + 2) * 2.4, rx, 4.2 + hash(k + 5) * 1.4, k);
      x += rx * 2 + 2 + hash(k + 8) * 4;
    } else {
      for (let q = 0; q < 4; q++) P.detail(ell(x + 5 + q * 7, 6 + hash(k + q) * 7, 1.6 + hash(q + k * 2), 1.2), q % 2 ? 'rgba(255,232,196,0.55)' : 'rgba(80,44,28,0.4)', { clip: b });
      x += 18 + hash(k) * 26;
    }
  }
  P.stroke(cr(top.slice(1, -1).map(([x, y]) => [x, y + 1.6]), false, 2), 'rgba(255,240,208,0.7)', 1.6, { clip: b });
  for (let x = 60, k = 0; x < w - 90; x += 190 + hash(k + 3) * 160, k++) mossCarpet(P, x, x + 30 + hash(k) * 44, 0, 70 + k, { drape: 6, lift: 2.6 });
}, { out: '#4a2a1c', lw: 1.8 });
// the bottom floor: cool moss over the last of the earth
export const deepFloorPiece = (w) => piece('bt:deepfloor', [-10, -14, w + 10, 30], (P) => {
  mossCarpet(P, -30, w + 30, 0, 20, { drape: 10, lift: 3.6 });
  for (let k = 0, x = 50; x < w - 40; k++, x += 60 + hash(k) * 110) {
    const v = k % 5;
    for (let q = 0; q < 3; q++) {
      const [cx, h] = [x + q * 6 - 5, 5 + hash(v + k * 3 + q) * 6];
      P.stroke([[cx, 0], [cx + 0.6, -h]], '#d4fff4', 1.5);
      P.detail(ell(cx + 0.6, -h, 3, 2.2), q % 2 ? '#8af0e0' : '#c4b4ff', { stroke: rgba(TEAL[4], 0.7), slw: 0.7 });
    }
  }
}, { lw: 0 });

// ---------- The Sprouts' stump house ----------
export const housePiece = () => piece('bt:house', [-150, -252, 150, 12], (P) => {
  P.detail(ell(4, 1, 132, 8), 'rgba(24,8,14,0.4)', { blur: 5 });
  // roots it stands on, behind and before
  for (const [L, w] of [[[[-60, -30], [-92, -14], [-124, 0], [-146, 8]], 24], [[[60, -30], [94, -14], [124, 1], [146, 8]], 24]]) woodLimb(P, L, (u) => w * (1 - 0.74 * u), { seed: w + L[0][0], lines: 3 });
  const body = poly(cr([[-88, 5], [-84, -24], [-76, -64], [-72, -110], [-78, -150], [-40, -164], [40, -164], [78, -150], [72, -110], [76, -64], [84, -24], [88, 5], [30, 3], [-30, 3]], true, 7));
  P.add(body, lin(-90, 0, 90, 0, [[0, BARK[3]], [0.22, BARK[1]], [0.5, '#a8784e'], [0.78, BARK[2]], [1, BARK[4]]]), true, { lw: 2.2 });
  for (let k = 0; k < 15; k++) {
    const x = -76 + k * 11;
    const L = [];
    for (let y = -160; y <= 4; y += 10) L.push([x * (1 + ((y + 110) / 110) ** 2 * 0.09) + 2.6 * Math.sin(y / 17 + k * 2), y]);
    P.band(body, L, (u) => 0.6 + 2.4 * Math.sin(u * 9 + k) ** 2, rgba(BARK[4], 0.42), { n: 3 });
    P.stroke(L.map(([a, b]) => [a + 2, b]), rgba(BARK[0], 0.28), 1.1, { clip: body });
  }
  // its moss thatch, its eaves in soft scallops
  const eave = [];
  for (let k = 0; k <= 10; k++) {
    const x = 102 - k * 20.4;
    eave.push([x, -144 - 5 * (1 - (x / 102) ** 2)], [x - 5, -134 - 5 * (1 - (x / 102) ** 2) + hash(k) * 4], [x - 14, -133 - 5 * (1 - (x / 102) ** 2) + hash(k + 4) * 4]);
  }
  P.detail(poly(cr(eave.map(([x, y]) => [x * 0.95, y + 10]), false, 3).concat([[-90, -156], [90, -156]])), 'rgba(24,10,16,0.45)', { clip: body, blur: 4 });
  const roof = poly(cr([[106, -150], [100, -172], [72, -200], [34, -218], [-4, -222], [-44, -214], [-78, -194], [-102, -168], [-108, -150], ...eave.slice().reverse().slice(2, -2)], true, 5));
  P.add(roof, lin(0, -222, 0, -134, [[0, MOSS[0]], [0.4, MOSS[1]], [0.8, MOSS[2]], [1, MOSS[3]]]), true, { lw: 2, lc: MOSS[4] });
  for (let r = 0; r < 4; r++) for (let k = 0; k < 13; k++) {
    const x = -90 + k * 15 + (r % 2) * 7;
    const y = -204 + r * 18 + (x / 100) ** 2 * 26;
    P.band(roof, [[x - 8, y], [x, y + 6], [x + 8, y]], (u) => 3 * Math.sin(Math.PI * u) + 0.2, k % 2 ? rgba(MOSS[3], 0.45) : rgba(MOSS[4], 0.28), { n: 4 });
    P.stroke([[x - 2, y - 3], [x, y - 8]], rgba(MOSS[0], 0.7), 1.2, { clip: roof });
  }
  for (const [x, y, c] of [[-60, -190, '#ffd6e6'], [-46, -200, '#ffffff'], [14, -206, '#ffffff'], [64, -184, '#ffd6e6'], [78, -172, '#ffffff'], [-82, -168, '#fff0b0']]) {
    for (let p = 0; p < 5; p++) P.detail(ell(x + Math.cos(p * 1.257) * 3, y + Math.sin(p * 1.257) * 3, 2.5, 1.9, p * 1.257), c, { stroke: 'rgba(90,70,110,0.35)', slw: 0.6 });
    P.detail(ell(x, y, 1.6, 1.6), '#ffc23e');
  }
  // its chimney, an acorn cap for a hat
  P.add(poly(cr([[36, -206], [38, -232], [54, -232], [57, -202], [46, -200]], true, 3)), lin(36, 0, 56, 0, [[0, '#d8a888'], [1, '#9a6a58']]), true, { lw: 1.6 });
  for (const [x, y] of [[41, -222], [49, -215], [42, -209]]) P.detail(ell(x, y, 3.6, 2.4), 'rgba(255,232,210,0.5)', { stroke: 'rgba(90,48,40,0.45)', slw: 0.8 });
  P.add(poly(cr([[32, -232], [35, -239], [46, -243], [57, -239], [60, -232], [46, -229]], true, 5)), lin(0, -243, 0, -230, [[0, '#b0794a'], [1, '#6e4426']]), true, { lw: 1.4 });
  // the door
  const arch = (r, h) => {
    const o = [[-r, 3]];
    for (let i = 0; i <= 16; i++) o.push([-Math.cos((i / 16) * Math.PI) * r, -h + r - Math.sin((i / 16) * Math.PI) * r]);
    return [...o, [r, 3]];
  };
  P.add(poly(arch(25, 53)), lin(0, -53, 0, 0, [[0, '#e8c08a'], [1, '#b0794a']]), true, { lw: 1.6 });
  const door = poly(arch(19, 46));
  P.add(door, lin(0, -46, 0, 0, [[0, '#7cb86a'], [1, '#3f7f52']]), true, { lw: 1.4 });
  for (const x of [-9, 0, 9]) P.stroke([[x, -46], [x, 2]], 'rgba(24,62,42,0.5)', 1.2, { clip: door });
  P.detail(poly(cr([[0, -24], [-6, -31], [-3.4, -35.4], [0, -32.6], [3.4, -35.4], [6, -31]], true, 5)), '#ffe6a0', { stroke: 'rgba(40,70,40,0.8)', slw: 1.1 });
  P.detail(ell(11.6, -17, 2.3, 2.3), '#ffd060', { stroke: '#7a4a1a', slw: 0.9 });
  P.add(poly(cr([[-32, 6], [-30, 1], [0, 0], [30, 1], [32, 6], [0, 8]], true, 4)), lin(0, 0, 0, 8, [[0, '#dcc4b0'], [1, '#9a7c70']]), true, { lw: 1.3 });
  // the board over it (its name is carved on: index.js)
  plank(P, -35, -76, 35, -60);
  // four round windows, their sills
  for (const [x, y] of WINDOWS) {
    P.add(ell(x, y, 17.5, 17.5), lin(0, y - 17, 0, y + 17, [[0, '#f0cc94'], [1, '#b47c4a']]), true, { lw: 1.6 });
    P.detail(ell(x, y, 13.2, 13.2), lin(0, y - 13, 0, y + 13, [[0, '#3c2a44'], [1, '#5e4258']]), { stroke: 'rgba(60,30,24,0.8)', slw: 1.2 });
    P.detail(poly(cr([[x - 9, y - 6], [x - 4, y - 10], [x - 1, y - 9], [x - 8, y - 1]], true, 4)), 'rgba(200,210,255,0.22)');
    if (y > -80) {
      plank(P, x - 16, y + 15, x + 16, y + 22, ['#b8804e', '#7e4e2c']);
      for (let k = 0; k < 5; k++) {
        const fx = x - 12 + k * 6;
        P.detail(ell(fx, y + 13.6, 4.4, 3), k % 2 ? MOSS[1] : MOSS[2], { stroke: rgba(MOSS[4], 0.6), slw: 0.7 });
        P.detail(ell(fx, y + 11, 2.2, 2), ['#ff9ab4', '#ffffff', '#ffd25a'][k % 3], { stroke: 'rgba(110,50,60,0.45)', slw: 0.6 });
      }
    }
  }
  for (const s of [-1, 1]) mossCarpet(P, s < 0 ? -142 : 40, s < 0 ? -34 : 142, 3, 81 + s, { drape: 4, lift: 4 });
}, { out: BARK[4], lw: 2.2 });
// a lit window's bars, over whoever's looking out
export const barsPiece = () => piece('bt:bars', [-15, -15, 15, 15], (P) => {
  P.stroke([[0, -13], [0, 13]], '#8a5630', 2.4);
  P.stroke([[-13, 0], [13, 0]], '#8a5630', 2.4);
  P.stroke([[-0.6, -13], [-0.6, 13]], 'rgba(255,226,170,0.6)', 0.8);
}, { lw: 0 });
export const postPiece = () => piece('bt:post', [-12, -100, 12, 8], (P) => {
  woodLimb(P, [[0, 6], [2, -40], [-1, -92]], (u) => 8 - 2 * u, { seed: 3, lines: 2 });
  P.add(poly(cr([[-7, -92], [-5, -97], [0, -99], [5, -97], [7, -92], [0, -90]], true, 4)), '#c87a5a', true, { lw: 1.2 });
}, { out: INK, lw: 1.2 });
// the washing: a leaf hat, a sock, a scarf, another sock
export const washPiece = (k) => piece(`bt:wash${k}`, [-13, -4, 13, 27], (P) => {
  if (k === 0) {
    const s = poly(cr([[-9, 0], [9, 0], [10, 8], [3, 14], [1, 22], [-2, 14], [-10, 8]], true, 5));
    P.add(s, lin(0, 0, 0, 22, [[0, MOSS[0]], [1, MOSS[2]]]), true, { lw: 1.2, lc: MOSS[4] });
    P.stroke([[0, 1], [0, 19]], 'rgba(240,255,206,0.7)', 1);
  } else if (k === 2) {
    const s = poly([[-7, 0], [7, 0], [6.4, 22], [-6.6, 22]]);
    P.add(s, '#fff0dc', true, { lw: 1.2 });
    for (let y = 3; y < 20; y += 6) P.detail(poly([[-8, y], [8, y], [8, y + 3], [-8, y + 3]]), '#ff9a8a', { clip: s });
    for (let x = -5; x < 7; x += 3.4) P.stroke([[x, 22], [x, 25]], '#e88a7c', 1.2);
  } else {
    const s = poly(cr([[-4, 0], [4, 0], [4, 12], [10, 16], [9, 21], [0, 21], [-4, 15]], true, 5));
    P.add(s, k === 1 ? '#8ac0f0' : '#ffc45a', true, { lw: 1.2 });
    P.detail(poly([[-6, 2], [6, 2], [6, 5], [-6, 5]]), 'rgba(255,255,255,0.8)', { clip: s });
  }
  P.detail(poly([[-5.6, -3], [-3.6, -3], [-3.6, 3], [-5.6, 3]]), '#c8935c', { stroke: 'rgba(60,30,16,0.7)', slw: 0.7 });
  P.detail(poly([[3.6, -3], [5.6, -3], [5.6, 3], [3.6, 3]]), '#c8935c', { stroke: 'rgba(60,30,16,0.7)', slw: 0.7 });
}, { out: '#4a3038', lw: 1.2 });
export const signPiece = () => piece('bt:sign', [-40, -66, 46, 8], (P) => {
  woodLimb(P, [[-2, 6], [1, -24], [-1, -58]], (u) => 8 - 2 * u, { seed: 9, lines: 2 });
  const b = poly(cr([[-30, -52], [-31, -42], [-29, -33], [22, -32], [39, -42], [23, -53]], true, 2));
  P.add(b, lin(0, -53, 0, -32, [[0, '#dca870'], [1, '#a26e40']]), true, { lw: 1.5 });
  for (const y of [-47, -37]) P.stroke([[-28, y], [28, y + 0.8]], 'rgba(90,48,24,0.3)', 1, { clip: b });
  mossCarpet(P, -28, -4, -52, 5, { drape: 4, lift: 2 });
}, { out: BARK[4], lw: 1.5 });

// ---------- The moles' rooms ----------
const roomPts = (rx, h) => cr([[-rx, 0], [-rx - 1, -h * 0.4], [-rx * 0.82, -h * 0.76], [-rx * 0.42, -h * 0.96], [0, -h], [rx * 0.42, -h * 0.96], [rx * 0.82, -h * 0.76], [rx + 1, -h * 0.4], [rx, 0]], false, 8);
export const ROOM = { rx: 90, h: 138 };
export const roomPiece = (id) => piece(`bt:room:${id}`, [-ROOM.rx - 26, -ROOM.h - 26, ROOM.rx + 26, 8], (P) => {
  const { rx, h } = ROOM;
  const W = { bed: ['#e8b27c', '#b87a58', '#7a4a44'], pantry: ['#ffc880', '#c8844a', '#80492e'], shed: ['#e0b48c', '#a87c60', '#6a4844'] }[id];
  P.detail(poly(roomPts(rx + 17, h + 17)), 'rgba(28,10,14,0.4)', { blur: 6 });
  // the ring of packed clay and stones round it
  const ring = poly(roomPts(rx + 12, h + 12));
  P.add(ring, lin(0, -h - 12, 0, 0, [[0, '#d09a6c'], [1, '#8a583c']]), true, { lw: 1.8 });
  const out = roomPts(rx + 6, h + 6);
  for (let i = 2; i < out.length - 1; i += 4) {
    const [x, y] = out[i];
    const s = 4.6 + hash(i + rx) * 2.2;
    P.detail(ell(x, y, s * 1.25, s, Math.atan2(y + h * 0.4, x) + Math.PI / 2), i % 3 ? '#ecd2b0' : '#cbb4b0', { stroke: 'rgba(80,44,30,0.6)', slw: 1.1 });
    P.detail(ell(x - 1, y - 1.6, s * 0.6, s * 0.32), 'rgba(255,252,240,0.5)');
  }
  const R = poly(roomPts(rx, h));
  P.detail(R, rad(0, -h * 0.4, h * 0.95, [[0, W[0]], [0.6, W[1]], [1, W[2]]]), { stroke: 'rgba(56,26,18,0.8)', slw: 1.8 });
  // papered with pressed leaves, in soft rows
  for (let r = 0; r < 6; r++) for (let k = -4; k <= 4; k++) P.detail(ell(k * 22 + (r % 2) * 11, -16 - r * 22, 4.4, 1.9, r % 2 ? 0.7 : -0.7), 'rgba(255,240,206,0.16)', { clip: R });
  P.detail(poly(roomPts(rx, h).map(([x, y]) => [x, y])), 'rgba(0,0,0,0)', { stroke: 'rgba(50,18,20,0.4)', slw: 15, clip: R, blur: 5 });
  const floor = poly([[-rx - 4, -6], [rx + 4, -6], [rx + 4, 3], [-rx - 4, 3]]);
  P.detail(floor, lin(0, -6, 0, 2, [[0, '#c48a58'], [1, '#8a5638']]), { clip: R });
  if (id === 'bed') {
    // a picture of a Sprout, a candle on a stool, the rug, the bed's back board
    P.add(poly([[26, -104], [52, -106], [53, -78], [27, -76]]), '#e8b86c', true, { lw: 1.3 });
    P.detail(poly([[30, -100], [49, -102], [49.6, -82], [31, -80]]), '#d8f0e8', { stroke: 'rgba(90,50,26,0.6)', slw: 0.9 });
    P.detail(ell(40, -88, 5.4, 5.8), '#a6e07e', { stroke: '#3f7c48', slw: 0.9 });
    for (const s of [-1, 1]) P.detail(ell(40 + s * 3, -96, 3.4, 1.7, s * 0.6), MOSS[1], { stroke: '#3f7c48', slw: 0.7 });
    for (const x of [36, 45]) {
      P.detail(poly(cr([[x - 4, -0.6], [x - 3.6, -4.4], [x, -5.4], [x + 4, -2.6], [x + 4.4, -0.6]], true, 4)), '#f2a0b4', { stroke: 'rgba(110,40,66,0.8)', slw: 1 });
      P.detail(ell(x + 2.6, -3.6, 1.5, 1.3), '#fff4e6');
    }
    for (const x of [58, 70]) P.stroke([[64 + (x - 64) * 0.6, -18], [x, 0]], '#7a4a2c', 2.6);
    P.add(ell(64, -19, 11, 3.4), '#b8804e', true, { lw: 1.2 });
    P.detail(poly([[61, -20], [67, -20], [66.4, -31], [61.8, -31]]), '#fff4dc', { stroke: 'rgba(120,84,50,0.7)', slw: 0.9 });
    P.add(poly(cr([[-80, 0], [-80, -50], [-68, -57], [-56, -50], [-56, 0]], true, 4)), lin(0, -56, 0, 0, [[0, '#8fc4b4'], [1, '#4a8484']]), true, { lw: 1.5 });
    P.detail(poly(cr([[-68, -38], [-73, -45], [-70.5, -48], [-68, -46], [-65.5, -48], [-63, -45]], true, 4)), '#fff0c8', { stroke: 'rgba(30,70,74,0.8)', slw: 0.9 });
  } else if (id === 'pantry') {
    // shelves of jam, each jar with its own light (life.js), strings of onions and dried caps, a table
    plank(P, 6, -84, 78, -78);
    plank(P, 14, -54, 84, -48);
    for (const x of [14, 70]) P.stroke(cr([[x, -78], [x + 2, -71], [x + 9, -70]], false, 3), '#6a3e22', 2);
    P.stroke(cr([[-40, -131], [-24, -116], [-4, -114], [14, -130]], false, 6), '#8a6a44', 1.3);
    for (const [x, y, c] of [[-31, -118, '#ffd890'], [-21, -110, '#f0a0b8'], [-9, -108, '#ffd890'], [4, -114, '#e8c8ff']]) {
      P.stroke([[x, y - 5], [x, y]], '#8a6a44', 1);
      P.detail(poly(cr([[x, y - 2], [x + 4.6, y + 4], [x, y + 9], [x - 4.6, y + 4]], true, 5)), c, { stroke: 'rgba(90,46,36,0.6)', slw: 0.9 });
    }
    // the stove, round as a pot, its pipe going up into the roof
    P.add(poly([[-58, -50], [-50, -50], [-50, -126], [-58, -123]]), lin(-58, 0, -50, 0, [[0, '#8a8494'], [1, '#54505e']]), true, { lw: 1.2 });
    P.add(poly(cr([[-78, -8], [-80, -32], [-68, -48], [-40, -48], [-28, -32], [-30, -8], [-54, -3]], true, 6)), lin(0, -48, 0, -4, [[0, '#7c7688'], [1, '#3e3a48']]), true, { lw: 1.6 });
    for (const x of [-70, -38]) P.stroke([[x, -8], [x + (x < -54 ? -3 : 3), 1]], '#3e3a48', 4);
    P.add(ell(-54, -49, 25, 4), '#9a94a6', true, { lw: 1.2 });
    P.detail(ell(-54, -23, 12.6, 11), '#2a1a1e', { stroke: '#a8a2b2', slw: 2 });
    P.detail(ell(-70, -36, 4, 7, 0.5), 'rgba(255,255,255,0.22)');
  } else {
    // the clock's case, tools on pegs, a map of the tunnels, the workbench
    P.add(poly(cr([[-72, -2], [-72, -84], [-56, -101], [-40, -84], [-40, -2]], true, 3)), lin(-72, 0, -40, 0, [[0, '#b87c4a'], [1, '#7a4a2a']]), true, { lw: 1.6 });
    P.detail(poly(cr([[-65, -12], [-65, -50], [-56, -55], [-47, -50], [-47, -12]], true, 3)), '#4a2a22', { stroke: '#e0b070', slw: 1.4 });
    P.detail(ell(-56, -75, 11.6, 11.6), '#fff4dc', { stroke: '#e0a850', slw: 2.2 });
    for (let k = 0; k < 12; k++) P.detail(ell(-56 + Math.cos(k * 0.5236) * 8.6, -75 + Math.sin(k * 0.5236) * 8.6, 0.8, 0.8), '#7a4a2a');
    P.add(poly([[-18, -112], [26, -116], [27, -82], [-17, -80]]), '#f8e6c0', true, { lw: 1.2 });
    P.stroke(cr([[-12, -104], [0, -106], [8, -98], [-4, -92], [4, -87], [20, -90]], false, 5), '#c86a5a', 1.6);
    P.stroke([[17, -93], [22, -88]], '#7a3a3a', 1.6);
    P.stroke([[22, -93], [17, -88]], '#7a3a3a', 1.6);
    for (const [x, k] of [[46, 0], [60, 1], [72, 2]]) {
      P.stroke([[x, -102], [x, -78]], '#9a6638', 2.8);
      if (k === 0) P.detail(poly(cr([[x - 5, -78], [x + 5, -78], [x + 4, -68], [x, -64], [x - 4, -68]], true, 4)), '#c8ccd8', { stroke: 'rgba(50,50,66,0.7)', slw: 1 });
      else if (k === 1) for (const d of [-4, 0, 4]) P.stroke([[x + d, -78], [x + d * 1.2, -67]], '#b8bcc8', 1.8);
      else P.detail(poly(cr([[x - 7, -80], [x, -77], [x + 7, -80], [x + 6, -75], [x - 6, -75]], true, 3)), '#c8ccd8', { stroke: 'rgba(50,50,66,0.7)', slw: 1 });
    }
    plank(P, 20, -32, 84, -26);
    for (const x of [28, 76]) P.stroke([[x, -26], [x, 0]], '#7e4e2c', 4.4);
    P.detail(ell(36, -37, 6, 5.4), '#f0a0b4', { stroke: 'rgba(120,50,70,0.7)', slw: 1 });
    P.stroke(cr([[31, -39], [36, -35], [41, -38]], false, 4), 'rgba(170,70,100,0.6)', 1);
    P.detail(poly([[52, -32], [72, -32], [70, -41], [54, -41]]), '#8ab0c8', { stroke: 'rgba(40,60,80,0.7)', slw: 1.1 });
  }
}, { out: '#42201a', lw: 1.8 });

// ---------- Bramble ----------
export const VINE = ['#b4d27c', '#7fae58', '#527f48', '#345a3c', '#1f3b2e'];
export function leafPts(x, y, a, s) {
  const q = [[0, 0], [2.6, -3.4], [6.4, -4.4], [8, -3.2], [10.4, -3.8], [12, -1.8], [15, 0], [12, 1.8], [10.4, 3.8], [8, 3.2], [6.4, 4.4], [2.6, 3.4]];
  return cr(q.map(([u, v]) => [x + (u * Math.cos(a) - v * Math.sin(a)) * s, y + (u * Math.sin(a) + v * Math.cos(a)) * s]), true, 4);
}
function leafSpray(P, x, y, a, s, k) {
  P.stroke([[x, y], [x + Math.cos(a) * 5 * s, y + Math.sin(a) * 5 * s]], VINE[3], 1.5);
  const [bx, by] = [x + Math.cos(a) * 4 * s, y + Math.sin(a) * 4 * s];
  for (const d of [-0.95, 0.95, 0]) {
    const L = poly(leafPts(bx, by, a + d, s * (d ? 0.82 : 1)));
    P.detail(L, lin(bx, by - 9 * s, bx, by + 9 * s, [[0, VINE[0]], [1, k % 2 ? VINE[2] : VINE[1]]]), { stroke: VINE[4], slw: 1 });
    P.stroke([[bx, by], [bx + Math.cos(a + d) * 11 * s, by + Math.sin(a + d) * 11 * s]], 'rgba(238,255,206,0.55)', 0.8);
  }
}
export function berry(P, x, y, s, ripe) {
  const C = ripe ? ['#b088e8', '#6a3f9c', '#3c2064'] : ['#ffb0b8', '#e0607c', '#8e2c50'];
  P.detail(ell(x, y, 5.4 * s, 6.2 * s), C[2], { stroke: rgba('#2a1038', 0.8), slw: 1 });
  for (const [a, b] of [[-2.6, -3], [0.4, -4], [3, -2.4], [-3.6, 0.2], [-0.4, -0.8], [2.8, 0.8], [-2.2, 3], [1, 2.8], [0, 5]]) P.detail(ell(x + a * s, y + b * s, 1.9 * s, 1.9 * s), rad(x + (a - 0.6) * s, y + (b - 0.7) * s, 2.4 * s, [[0, C[0]], [1, C[1]]]));
  for (const d of [-0.7, 0, 0.7]) P.detail(ell(x + d * 4 * s, y - 6 * s, 2.5 * s, 1.1 * s, d), VINE[1], { stroke: VINE[4], slw: 0.6 });
}
export const stemPiece = (i) => {
  const pts = STEMS[i];
  return piece(`bt:stem:mid${i}`, box(pts, 30), (P) => {
    const w = (u) => 13 - 6.5 * u + 2 * Math.sin(u * 13 + i);
    P.detail(poly(ribbon(pts.map(([x, y]) => [x + 3, y + 7]), w, { n: 12 })), 'rgba(22,8,28,0.34)', { blur: 4 });
    woodLimb(P, pts, w, { C: VINE, seed: 60 + i, lines: 3 });
    const c = cr(pts, false, 12);
    for (let k = 5; k < c.length - 2; k += 6) {
      const [x, y] = c[k];
      if (y > 806) continue;
      const t = Math.atan2(c[k + 1][1] - y, c[k + 1][0] - x);
      const s = (k / 6) % 2 < 1 ? 1 : -1;
      const a = t + s * (1.15 + hash(k + i) * 0.4);
      // (soft round nubs where another bramble would have thorns)
      P.detail(ell(x - Math.cos(a) * 6, y - Math.sin(a) * 6, 2.3, 2.1), VINE[1], { stroke: rgba(VINE[4], 0.8), slw: 0.8 });
      leafSpray(P, x + Math.cos(a) * 4, y + Math.sin(a) * 4, a, 0.95 + hash(k * 3 + i) * 0.45, k);
      if (hash(k * 7 + i * 3) < 0.5) {
        const [bx, by] = [x - s * 5, y + 12];
        P.stroke([[x, y + 3], [bx, by - 6]], VINE[3], 1.4);
        berry(P, bx, by, 1, hash(k + i * 5) < 0.66);
        if (hash(k + i) < 0.5) berry(P, bx + 9, by + 3, 0.82, hash(k * 2 + i) < 0.5);
      }
    }
  }, { lw: 0 });
};
// where its blossoms sit, and where its young shoots start: [x, y, angle]
const SPOTS = STEMS.map((pts, i) => {
  const c = cr(pts, false, 12);
  const o = [];
  for (let k = 8; k < c.length - 3; k += 9) if (c[k][1] < 796 && c[k][1] > ceilY(2, c[k][0]) + 8) o.push([c[k][0], c[k][1], Math.atan2(c[k + 1][1] - c[k][1], c[k + 1][0] - c[k][0]), k + i * 40]);
  return o;
});
export const stemSpots = (i) => SPOTS[i];
export const petalPiece = () => piece('bt:petal', [-5, -11, 5, 2], (P) => {
  P.add(poly(cr([[0, 0], [-3.4, -4], [-3.6, -7.6], [-1.6, -9.4], [0, -8.6], [1.6, -9.4], [3.6, -7.6], [3.4, -4]], true, 5)), lin(0, -9, 0, 0, [[0, '#ffffff'], [0.6, '#ffd4e4'], [1, '#ff9cc0']]), true, { lw: 0.9 });
}, { out: '#8e4470', lw: 0.9 });

// the dormice's leaf
export const hammockPiece = (front) => piece(`bt:hammock${front ? 1 : 0}`, [-56, -10, 56, 40], (P) => {
  if (!front) {
    P.add(poly(cr([[-46, 0], [-30, 8], [0, 12], [30, 8], [46, 0], [30, 20], [0, 26], [-30, 20]], true, 6)), '#3f7c48', true, { lw: 1.4 });
    return;
  }
  const b = poly(cr([[-48, -2], [-34, 12], [-14, 18], [0, 19], [14, 18], [34, 12], [48, -2], [38, 20], [18, 31], [0, 33], [-18, 31], [-38, 20]], true, 6));
  P.add(b, lin(0, 0, 0, 33, [[0, MOSS[0]], [0.5, MOSS[1]], [1, MOSS[2]]]), true, { lw: 1.6 });
  P.stroke(cr([[-44, 4], [-20, 23], [0, 26], [20, 23], [44, 4]], false, 6), 'rgba(240,255,210,0.75)', 1.5, { clip: b });
  for (let k = -3; k <= 3; k++) P.stroke([[k * 10, 25 - Math.abs(k) * 2], [k * 11 + 4, 14]], 'rgba(240,255,210,0.4)', 1, { clip: b });
}, { out: MOSS[4], lw: 1.6 });

// ---------- The deep: great glowcaps and the spore pools ----------
const VIOLET = ['#f6eeff', '#d8c0ff', '#ac8cf0', '#7258b8', '#3e2e78'];
export const giantPiece = (h, r, v) => piece(`bt:giant${h},${r},${v}`, [-r - 12, -h - r * 0.9 - 8, r + 12, 8], (P) => {
  const C = v ? VIOLET : TEAL;
  const bend = v ? -5 : 6;
  const st = poly(ribbon([[0, 0], [bend * 0.4, -h * 0.3], [bend, -h * 0.66], [0, -h]], (u) => r * (0.3 + 0.36 * Math.max(0, 0.3 - u) / 0.3 - 0.07 * Math.sin(u * 3)), { n: 10 }));
  P.add(st, lin(-r * 0.3, 0, r * 0.3, 0, [[0, '#ffffff'], [0.5, v ? '#e6dcff' : '#d8fbf2'], [1, C[2]]]), true, { lw: 1.8 });
  for (let k = -2; k <= 2; k++) P.stroke(cr([[k * r * 0.1, 0], [bend * 0.4 + k * r * 0.08, -h * 0.35], [bend + k * r * 0.07, -h * 0.66], [k * r * 0.08, -h]], false, 6), rgba(C[3], 0.28), 1.1, { clip: st });
  // its skirt
  const sy = -h * 0.8;
  P.add(poly(cr([[-r * 0.28, sy - 5], [r * 0.28, sy - 5], [r * 0.44, sy + 6], [r * 0.2, sy + 3], [0, sy + 8], [-r * 0.2, sy + 3], [-r * 0.44, sy + 6]], true, 5)), lin(0, sy - 5, 0, sy + 8, [[0, '#ffffff'], [1, C[1]]]), true, { lw: 1.4 });
  // the gills, lit from inside
  const under = ell(0, -h, r * 0.94, r * 0.28);
  P.add(under, lin(0, -h - r * 0.2, 0, -h + r * 0.28, [[0, C[4]], [1, C[1]]]), true, { lw: 1.4 });
  for (let k = -9; k <= 9; k++) P.stroke([[k * 1.2, -h - r * 0.1], [k * r * 0.105, -h + r * 0.28]], rgba(C[0], 0.6), 1, { clip: under });
  const cap = poly(cr([[-r, -h + 1], [-r * 0.93, -h - r * 0.36], [-r * 0.58, -h - r * 0.72], [0, -h - r * 0.86], [r * 0.58, -h - r * 0.72], [r * 0.93, -h - r * 0.36], [r, -h + 1], [r * 0.72, -h - 1], [r * 0.5, -h + 2.6], [r * 0.25, -h - 1.4], [0, -h + 2], [-r * 0.25, -h - 1.4], [-r * 0.5, -h + 2.6], [-r * 0.72, -h - 1]], true, 6));
  P.add(cap, lin(0, -h - r * 0.86, 0, -h + 2, [[0, C[0]], [0.35, C[1]], [0.78, C[2]], [1, C[3]]]), true, { lw: 2 });
  for (const [x, y, s] of [[-0.62, 0.34, 0.1], [-0.3, 0.58, 0.14], [0.1, 0.36, 0.11], [0.3, 0.66, 0.1], [0.62, 0.4, 0.13], [-0.1, 0.76, 0.07], [0.82, 0.16, 0.07], [-0.84, 0.12, 0.06]]) P.detail(ell(x * r, -h - y * r, s * r * 1.1, s * r * 0.8), 'rgba(255,255,255,0.72)', { clip: cap });
  P.detail(ell(-r * 0.38, -h - r * 0.62, r * 0.32, r * 0.1, -0.5), 'rgba(255,255,255,0.85)', { clip: cap, blur: 0.7 });
  P.stroke(cr([[-r * 0.96, -h - 2], [-r * 0.5, -h + 0.6], [0, -h - 0.4], [r * 0.5, -h + 0.6], [r * 0.96, -h - 2]], false, 6), rgba(C[0], 0.7), 1.5, { clip: cap });
  mossCarpet(P, -r * 0.5 - 8, r * 0.5 + 8, 2, h, { drape: 3, lift: 4 });
}, { out: v ? '#3a2a70' : '#1a5660', lw: 1.8 });
export const poolPiece = (w) => piece(`bt:pool${w}`, [-w / 2 - 34, -16, w / 2 + 34, 26], (P) => {
  const r = w / 2;
  P.detail(ell(0, 5, r + 20, 15), 'rgba(16,12,36,0.6)', { blur: 3 });
  const bank = poly(cr([[-r - 20, 3], [-r - 6, -6], [-r * 0.5, -10], [0, -11], [r * 0.5, -10], [r + 6, -6], [r + 20, 3], [r * 0.7, 14], [0, 18], [-r * 0.7, 14]], true, 6));
  P.add(bank, lin(0, -11, 0, 18, [[0, '#6a6488'], [1, '#3a3058']]), true, { lw: 1.6 });
  P.detail(ell(0, 2, r, 9.6), lin(0, -8, 0, 12, [[0, '#2a8a94'], [0.5, '#58d4cc'], [1, '#c8fff0']]), { stroke: rgba('#124450', 0.9), slw: 1.6 });
  P.stroke([...Array(21)].map((_, i) => [Math.cos(Math.PI * (i / 20)) * (r - 3), 2 + Math.sin(Math.PI * (i / 20)) * 7.6]), 'rgba(240,255,250,0.7)', 1.4);
  for (let k = 0; k < 11; k++) {
    const a = (k / 11) * TAU + 0.2;
    const [x, y] = [Math.cos(a) * (r + 7), 3 + Math.sin(a) * 12];
    const s = 5 + hash(k + w) * 4.4;
    P.detail(poly(cr([[x - s, y + 1], [x - s * 0.6, y - s * 0.62], [x + s * 0.5, y - s * 0.66], [x + s, y], [x + s * 0.5, y + s * 0.5], [x - s * 0.6, y + s * 0.5]], true, 4)), lin(0, y - s * 0.7, 0, y + s * 0.6, [[0, '#b8bcd8'], [1, '#62608a']]), { stroke: 'rgba(30,26,60,0.8)', slw: 1.1 });
  }
  for (const [a, b] of [[-r - 28, -r + 2], [r * 0.5, r + 26]]) mossCarpet(P, a, b, 8, w + a, { drape: 4, lift: 3 });
}, { out: '#241c44', lw: 1.6 });

// ---------- The two doors ----------
export const DOOR = { hw: 30, h: 88 };
const doorPts = (hw, h) => {
  const o = [[-hw - 2, 4]];
  for (let i = 0; i <= 24; i++) o.push([-Math.cos((i / 24) * Math.PI) * hw, -h + hw - Math.sin((i / 24) * Math.PI) * hw]);
  return [...o, [hw + 2, 4]];
};
export const doorPath = () => poly(doorPts(DOOR.hw, DOOR.h));
export const peekPiece = (east) => piece(`bt:peek${east ? 'E' : 'W'}`, [-40, -96, 40, 6], (P) => {
  const s = poly(doorPts(DOOR.hw + 4, DOOR.h + 4));
  if (!east) {
    // back to the Kitchen Garden: trugs, a lamp, rows of caps in the warm
    P.detail(s, rad(-4, -44, 70, [[0, '#ffe6a4'], [0.4, '#eeab5c'], [1, '#86492c']]));
    P.detail(poly([[-40, -14], [40, -11], [40, 8], [-40, 8]]), '#70442a', { clip: s });
    for (let k = 0; k < 5; k++) P.detail(ell(-26 + k * 12, -15 + k * 0.6, 4.6, 3.4), k % 2 ? '#ffc860' : '#f08a6a', { stroke: 'rgba(90,40,20,0.7)', slw: 0.9 });
    P.stroke([[-8, -92], [-8, -70]], '#6a3e22', 1.2);
    P.detail(ell(-8, -64, 5, 6), '#fffbd8', { stroke: '#a8602c', slw: 1.2 });
  } else {
    // up to the Watch Loft: blue night, a moon, a feather
    P.detail(s, lin(0, -92, 0, 4, [[0, '#3a3c7c'], [0.6, '#7a78bc'], [1, '#c8b4e0']]));
    P.detail(ell(9, -62, 11, 11), '#fff6d4');
    P.detail(ell(13, -65, 8.6, 9), '#64669c');
    for (const [x, y] of [[-16, -70], [-8, -54], [-20, -40], [18, -40], [0, -80]]) P.detail(ell(x, y, 1, 1), '#ffffff');
    for (let k = 0; k < 4; k++) P.detail(poly([[-40, -20 + k * 7], [40, -24 + k * 7], [40, -19 + k * 7], [-40, -15 + k * 7]]), k % 2 ? '#6a5a94' : '#544680', { clip: s });
  }
}, { lw: 0 });
export const stoneArchPiece = () => piece('bt:westarch', [-66, -130, 66, 12], (P) => {
  P.detail(poly(ribbon(doorPts(DOOR.hw + 13, DOOR.h + 13).map(([x, y]) => [x + 2, y + 5]), () => 30, { n: 2 })), 'rgba(26,8,14,0.45)', { blur: 6 });
  // river stones stacked round it, the keystone a big flat one with a mushroom on
  const N = 11;
  for (let i = 0; i < N; i++) {
    const u = i / (N - 1);
    const c = doorPts(DOOR.hw + 12, DOOR.h + 12);
    const total = (c.length - 1) * u;
    const [p, q] = [c[Math.floor(total)], c[Math.min(c.length - 1, Math.floor(total) + 1)]];
    // (the two straight sides are one step each: stones spread along them too)
    const f = total - Math.floor(total);
    let [x, y] = [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f];
    if (i < 3 || i > N - 4) {
      const j = i < 3 ? i : N - 1 - i;
      x = (i < 3 ? -1 : 1) * (DOOR.hw + 13 - j * 0.4);
      y = -5 - j * 19;
    } else {
      const a = Math.PI * ((i - 3 + 0.5) / (N - 6));
      x = -Math.cos(a) * (DOOR.hw + 12);
      y = -DOOR.h + DOOR.hw - Math.sin(a) * (DOOR.hw + 12);
    }
    const a = i < 3 || i > N - 4 ? Math.PI / 2 : Math.atan2(y + DOOR.h - DOOR.hw, x) + Math.PI / 2;
    const [w, h] = [12.4 + hash(i + 2) * 2.4, 10.5 + hash(i * 3) * 2];
    const pts = blob(x, y, w, h, i, a);
    P.add(poly(pts), lin(0, y - h, 0, y + h, [[0, i % 3 ? '#e2cfc0' : '#cfc4d0'], [1, i % 3 ? '#94786e' : '#82748a']]), true, { lw: 1.7 });
    P.detail(ell(x - 2, y - h * 0.45, w * 0.5, h * 0.22, a * 0.1), 'rgba(255,255,250,0.5)');
  }
  mossOver(P, [[-36, -92], [-18, -108], [2, -113], [22, -107], [38, -90]], () => 16, 0, 1, 6, 0.9);
  for (const [x, h, r] of [[-14, 10, 7], [-3, 14, 9], [10, 8, 5.6]]) {
    P.add(poly(ribbon([[x, -114], [x + 1, -114 - h]], () => 3.4, { n: 3 })), '#fff2dc', true, { lw: 1 });
    P.add(poly(cr([[x + 1 - r, -113 - h], [x + 1 - r * 0.6, -113 - h - r * 0.8], [x + 1, -113 - h - r], [x + 1 + r * 0.6, -113 - h - r * 0.8], [x + 1 + r, -113 - h], [x + 1, -112 - h]], true, 5)), lin(0, -113 - h - r, 0, -113 - h, [[0, '#ff9a86'], [1, '#cc5050']]), true, { lw: 1.1 });
    P.detail(ell(x - 1, -115 - h - r * 0.3, 1.4, 1.1), '#fff8ec');
    P.detail(ell(x + 3.4, -114 - h - r * 0.5, 1.1, 0.9), '#fff8ec');
  }
  for (const s of [-1, 1]) mossCarpet(P, s < 0 ? -60 : 28, s < 0 ? -28 : 60, 2, 90 + s, { drape: 4, lift: 4 });
}, { out: '#3e2824', lw: 1.7 });
function blob(x, y, rx, ry, seed, a) {
  const o = [];
  for (let i = 0; i < 22; i++) {
    const t = (i / 22) * TAU;
    const w = 1 + 0.07 * Math.sin(t * 3 + seed) + 0.04 * Math.sin(t * 5 + seed * 2);
    const [u, v] = [Math.cos(t) * rx * w, Math.sin(t) * ry * w];
    o.push([x + u * Math.cos(a) - v * Math.sin(a), y + u * Math.sin(a) + v * Math.cos(a)]);
  }
  return o;
}
export const wreathPiece = () => piece('bt:eastarch', [-74, -136, 62, 12], (P) => {
  P.detail(poly(ribbon(doorPts(DOOR.hw + 10, DOOR.h + 10).map(([x, y]) => [x + 2, y + 5]), () => 28, { n: 2 })), 'rgba(14,6,30,0.5)', { blur: 6 });
  // two old bramble stems grown up either side and wound together over it
  for (const s of [-1, 1]) woodLimb(P, [[s * 47, -6], [s * 43, -32], [s * 44, -62], [s * 26, -98], [s * -6, -110], [s * -34, -108], [s * -46, -122]], (u) => 20 - 12 * u, { C: VINE, seed: 70 + s, lines: 4 });
  for (const s of [1, -1]) woodLimb(P, [[s * 38, -4], [s * 37, -36], [s * 35, -64], [s * 18, -90], [s * -10, -100]], (u) => 12 - 7 * u, { C: VINE, seed: 74 + s, lines: 2 });
  for (const [x, y, a, s] of [[-50, -40, 2.8, 1.1], [-46, -76, 3.6, 1.2], [-28, -110, 4.2, 1], [22, -114, 5.2, 1.2], [44, -84, 5.8, 1], [49, -46, 0.3, 1.1], [-2, -116, 4.6, 1.1]]) leafSpray(P, x, y, a, s, Math.round(x));
  for (const [x, y, s, r] of [[-42, -100, 1, 1], [-34, -92, 0.8, 0], [38, -100, 1, 1], [50, -66, 0.85, 1], [-54, -60, 0.9, 1]]) berry(P, x, y, s, r);
  for (const s of [-1, 1]) mossCarpet(P, s < 0 ? -66 : 28, s < 0 ? -28 : 58, 2, 94 + s, { drape: 4, lift: 4 });
}, { lw: 0 });
// the bramble across it, stem by stem
const BARS = [[[-36, -64], [-10, -54], [14, -60], [38, -44]], [[38, -72], [10, -42], [-12, -36], [-38, -18]], [[-36, -34], [-8, -22], [12, -26], [38, -8]], [[-14, -96], [-9, -60], [-14, -28], [-8, 6]], [[14, -96], [10, -62], [15, -30], [9, 6]]];
export const BAR_N = BARS.length;
export const barPiece = (v) => piece(`bt:bar${v}`, [-50, -108, 50, 16], (P) => {
  woodLimb(P, BARS[v], (u) => 8.4 - 2 * Math.abs(u - 0.5), { C: VINE, seed: v + 80, lines: 2 });
  const c = cr(BARS[v], false, 8);
  for (const k of [6, 15]) leafSpray(P, c[k][0], c[k][1], v + k, 0.62, k);
}, { lw: 0 });

// ---------- Small plants of the tunnels ----------
export const tuftPiece = (k) => piece(`bt:tuft${k}`, [-26, -40, 26, 5], (P) => {
  if (k === 2) {
    // fiddleheads, still rolled up
    for (const [x, h, d, s] of [[-7, 20, -1, 1], [3, 29, 1, 1.2], [12, 14, 1, 0.8]]) {
      const L = [[x * 0.5, 2], [x * 0.8, -h * 0.5], [x, -h]];
      for (let a = 0; a < 5.6; a += 0.4) L.push([x + d * (4.4 - Math.cos(a) * (4.4 - a * 0.6)) * s, -h - Math.sin(a) * (4.6 - a * 0.6) * s]);
      P.band(null, cr(L, false, 3), (u) => 4.6 - 2 * u, MOSS[4], { n: 2 });
      P.band(null, cr(L, false, 3), (u) => 2.7 - 1.2 * u, MOSS[1], { n: 2 });
    }
    mossCarpet(P, -14, 16, 1, 5, { drape: 3, lift: 2.6 });
  } else if (k === 3) {
    // root-violets
    for (const [x, h, s] of [[-12, 13, 1], [-1, 20, 1.15], [11, 12, 0.95]]) {
      P.stroke(cr([[x * 0.5, 2], [x * 0.7, -h * 0.6], [x, -h]], false, 4), MOSS[3], 1.6);
      for (let p = 0; p < 5; p++) {
        const a = (p / 5) * TAU + 0.3;
        P.detail(ell(x + Math.cos(a) * 3.4 * s, -h + Math.sin(a) * 3.2 * s, 3 * s, 2.2 * s, a), p === 1 ? '#f2e6ff' : '#b49af0', { stroke: '#5a4496', slw: 0.9 });
      }
      P.detail(ell(x, -h, 1.7 * s, 1.6 * s), '#ffd24e');
    }
    for (const s of [-1, 1]) P.detail(poly(leafPts(s * 3, 1, s < 0 ? Math.PI + 0.5 : -0.5, 0.9)), s < 0 ? MOSS[2] : MOSS[1], { stroke: MOSS[4], slw: 1 });
    mossCarpet(P, -14, 15, 1, 6, { drape: 3, lift: 2.4 });
  } else if (k) {
    // three toadstools
    for (const [x, h, r] of [[-11, 9, 6.4], [9, 7, 5.4], [0, 16, 9]]) {
      P.add(poly(ribbon([[x, 2], [x + 0.8, -h * 0.5], [x, -h]], (u) => 4.4 - 1.4 * u, { n: 4 })), lin(0, -h, 0, 0, [[0, '#fffaf0'], [1, '#e0c4a4']]), true, { lw: 1.1 });
      const c = poly(cr([[x - r, -h + 0.6], [x - r * 0.82, -h - r * 0.52], [x - r * 0.36, -h - r * 0.9], [x + r * 0.36, -h - r * 0.9], [x + r * 0.82, -h - r * 0.52], [x + r, -h + 0.6], [x, -h - 0.8]], true, 5));
      P.add(c, lin(0, -h - r, 0, -h, [[0, '#ffc09a'], [0.5, '#f0806a'], [1, '#b84a52']]), true, { lw: 1.2 });
      for (const [a, b, s] of [[-0.46, 0.4, 0.17], [0.12, 0.64, 0.17], [0.56, 0.3, 0.13]]) P.detail(ell(x + a * r, -h - b * r, s * r, s * r * 0.8), '#fff8ec', { clip: c });
    }
    mossCarpet(P, -19, 18, 1, 3, { drape: 3, lift: 3 });
  } else {
    // clover
    for (const [x, h, s] of [[-13, 12, 1], [-4, 19, 1.15], [6, 14, 1], [14, 9, 0.86]]) {
      P.stroke(cr([[x * 0.5, 2], [x * 0.8, -h * 0.5], [x, -h]], false, 4), MOSS[3], 1.5);
      for (const a of [-Math.PI / 2, 0.55, Math.PI - 0.55]) {
        const [lx, ly] = [x + Math.cos(a) * 3.6 * s, -h + Math.sin(a) * 3.6 * s];
        P.detail(ell(lx, ly, 3.7 * s, 3.3 * s, a), lin(0, ly - 4, 0, ly + 4, [[0, MOSS[0]], [1, MOSS[2]]]), { stroke: MOSS[4], slw: 1 });
        P.stroke([[x, -h], [lx + Math.cos(a) * 1.6, ly + Math.sin(a) * 1.6]], 'rgba(240,255,206,0.7)', 0.9);
      }
    }
    mossCarpet(P, -15, 16, 1, 8, { drape: 3, lift: 2.6 });
  }
}, { out: '#5a2c30', lw: 1.2 });
// ---------- An opening into a tunnel further in ----------
export const farPts = (rx, ry, seed) => cr([...Array(14)].map((_, i) => {
  const a = (i / 14) * TAU;
  const w = 1 + 0.05 * Math.sin(a * 3 + seed) + 0.03 * Math.sin(a * 5 + seed * 2);
  return [Math.cos(a) * rx * w, Math.sin(a) * ry * (a < Math.PI ? 0.8 : 1) * w];
}), true, 5);
// the passage behind it: its k-th bend, an arch with a flat floor, each smaller and nearer the way it goes
export const bend = ({ rx, ry, x }, k) => {
  const f = [1.16, 0.78, 0.54, 0.35, 0.21][k];
  const d = x % 4 < 2 ? 1 : -1;
  return { x: d * rx * 0.42 * (1 - f), w: rx * 0.86 * f, top: -ry * f * 0.94 + ry * 0.06, floor: ry * (0.12 + 0.42 * f), d };
};
const archOf = ({ x, w, top, floor }) => {
  const o = [[x - w, floor]];
  for (let i = 0; i <= 14; i++) o.push([x - Math.cos((i / 14) * Math.PI) * w, floor * 0.2 - Math.sin((i / 14) * Math.PI) * (floor * 0.2 - top)]);
  return [...o, [x + w, floor]];
};
export const bendPath = (F, k) => poly(archOf(bend(F, k)));
export const farPiece = (F) => piece(`bt:far${F.x}`, [-F.rx - 12, -F.ry - 12, F.rx + 12, F.ry + 12], (P) => {
  const { rx, ry, cool } = F;
  const s = poly(farPts(rx, ry, F.x));
  const C = cool ? ['#2a2450', '#3a3a6c', '#4a5c92', '#5c90b8', '#b4f6f8'] : ['#42221e', '#6a3c28', '#965c36', '#cc8c4c', '#ffe2a2'];
  const wood = cool ? ['#8a86b4', '#4c4878'] : ['#c08a56', '#7a4a2c'];
  P.detail(s, C[0]);
  for (let k = 1; k < 5; k++) {
    const [a, b] = [bend(F, k - 1), bend(F, k)];
    // the floor running on to it, boarded
    P.detail(poly([[a.x - a.w, a.floor], [b.x - b.w, b.floor], [b.x + b.w, b.floor], [a.x + a.w, a.floor]]), lin(0, b.floor, 0, a.floor, [[0, C[Math.min(4, k + 1)]], [1, C[k]]]), { clip: s });
    for (const u of [0.25, 0.55, 0.85]) P.stroke([[lerp(a.x - a.w, b.x - b.w, u), lerp(a.floor, b.floor, u)], [lerp(a.x + a.w, b.x + b.w, u), lerp(a.floor, b.floor, u)]], rgba(C[0], 0.4), 1.5 - k * 0.2, { clip: s });
    P.detail(poly(archOf(b)), C[k], { clip: s });
    // props: two posts and a beam across
    if (k < 4) {
      const t = 5.4 - k * 1.2;
      for (const d of [-1, 1]) P.detail(poly([[b.x + d * b.w - t / 2, b.top * 0.42], [b.x + d * b.w + t / 2, b.top * 0.42], [b.x + d * b.w + t / 2, b.floor + 1], [b.x + d * b.w - t / 2, b.floor + 1]]), lin(0, b.top, 0, b.floor, [[0, wood[0]], [1, wood[1]]]), { clip: s, stroke: rgba(C[0], 0.85), slw: 1 });
      P.detail(poly(cr([[b.x - b.w - t, b.top * 0.5], [b.x, b.top * 0.62], [b.x + b.w + t, b.top * 0.5], [b.x + b.w + t, b.top * 0.5 - t], [b.x, b.top * 0.62 - t], [b.x - b.w - t, b.top * 0.5 - t]], true, 3)), lin(0, b.top, 0, b.top * 0.4, [[0, wood[0]], [1, wood[1]]]), { clip: s, stroke: rgba(C[0], 0.85), slw: 1 });
    }
  }
  // dark round the mouth's own edge
  P.detail(s, 'rgba(0,0,0,0)', { clip: s, stroke: rgba(C[0], 0.4), slw: 12 });
}, { lw: 0 });
export const farLipPiece = ({ rx, ry, cool, x }) => piece(`bt:farlip${x}`, [-rx - 18, -ry - 18, rx + 18, ry + 20], (P) => {
  const [o, i] = [farPts(rx + 8, ry + 7, x + 0.4), farPts(rx, ry, x)];
  const ring = poly(o);
  ring.addPath(poly(i));
  P.detail(ring, lin(0, -ry - 8, 0, ry + 8, cool ? [[0, '#5c4c78'], [1, '#8c86b4']] : [[0, '#7c4e34'], [1, '#d09a68']]), { rule: 'evenodd', stroke: cool ? 'rgba(26,18,54,0.75)' : 'rgba(56,26,18,0.75)', slw: 1.6 });
  for (let k = 0; k < 12; k++) {
    const [a, b] = [o[(k * 6 + 2) % o.length], i[(k * 6 + 2) % i.length]];
    if (hash(k + x) < 0.4) continue;
    P.detail(ell((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 4 + hash(k) * 2, 3, Math.atan2(b[1] - a[1], b[0] - a[0]) + Math.PI / 2), cool ? '#a8a4cc' : '#e6c8a4', { stroke: cool ? 'rgba(30,22,60,0.6)' : 'rgba(74,36,24,0.6)', slw: 1 });
  }
}, { lw: 0 });
// who goes by down it, a long way off: a mole, a lantern on a stick
export const farMolePiece = (cool) => piece(`bt:farmole${cool}`, [-14, -24, 20, 3], (P) => {
  const c = cool ? '#1e2048' : '#43201c';
  P.detail(poly(cr([[-8, 0], [-9, -8], [-5, -14], [0, -15], [4, -18], [9, -15], [12, -12], [8, -10], [7, -4], [6, 0]], true, 5)), c);
  P.stroke([[4, -8], [15, -17]], c, 1.4);
  P.stroke([[15, -17], [15, -12]], c, 0.9);
  P.detail(ell(15, -10, 2.4, 2.8), '#fff2b4');
}, { lw: 0 });
export const mugwortPiece = () => piece('bt:mugwort', [-15, -32, 15, 3], (P) => {
  const l = poly(cr([[0, 1], [-2, -6], [-8, -7], [-12, -12], [-7, -13.4], [-9, -18], [-11.4, -22], [-5.6, -21.6], [-4, -26], [0, -31], [4, -26], [5.6, -21.6], [11.4, -22], [9, -18], [7, -13.4], [12, -12], [8, -7], [2, -6]], true, 4));
  P.add(l, lin(0, -31, 0, 0, [[0, '#d6ffc2'], [0.5, '#84dc94'], [1, '#3c9c64']]), true, { lw: 1.3 });
  P.stroke([[0, 0], [0, -27]], 'rgba(236,255,224,0.85)', 1.2);
  for (const [y, d] of [[-8, 8], [-15, 7], [-21, 6]]) for (const s of [-1, 1]) P.stroke([[0, y], [s * d, y - 3.6]], 'rgba(236,255,224,0.6)', 0.9, { clip: l });
}, { out: '#22603e', lw: 1.3 });
export const lanternPiece = () => piece('bt:lantern', [-13, -8, 13, 26], (P) => {
  // a bell of thin horn with a root ring round it
  P.add(poly(cr([[-4, -4], [4, -4], [5, 0], [-5, 0]], true, 2)), '#9a6638', true, { lw: 1.1 });
  const g = poly(cr([[-5, 0], [-9.4, 8], [-9, 17], [-4, 22], [4, 22], [9, 17], [9.4, 8], [5, 0]], true, 6));
  P.add(g, rad(0, 12, 14, [[0, 'rgba(252,255,226,0.95)'], [0.6, 'rgba(206,255,170,0.75)'], [1, 'rgba(120,204,120,0.7)']]), true, { lw: 1.3 });
  P.detail(ell(-4, 7, 2, 4.6, 0.3), 'rgba(255,255,255,0.8)');
  P.stroke(cr([[-9.6, 9], [0, 12], [9.6, 9]], false, 5), '#8a5a34', 1.6);
  P.add(poly(cr([[-5, 21], [5, 21], [3, 24.6], [-3, 24.6]], true, 3)), '#9a6638', true, { lw: 1 });
}, { out: '#3a4a26', lw: 1.3 });
