// THE HONEST MAIDEN's figurehead: the sneaky eel she was first named for, carved by somebody who loved her, painted over
// in baby colours and given a crown of daisies. Pure timber, if anybody asks. It opens an eye when it thinks you're not near
// enough to see, and shuts it when you are.
import { piece, cr, poly, ell, lin, rad, rgba, mixHex, ribbon, along, sideOf, lerp, OWN } from '../bossart/kit.js';
import { BRASS, smooth, daisy } from './paint.js';

const E = ['#eafff4', '#9fe6cf', '#63c2b4', '#3f95a0', '#356f8c'];
const NECK = [[-13, 46], [-3, 43.5], [10, 36], [21, 18], [16, 0], [13, -15], [20, -27]];
const thick = (u) => lerp(25, 14.5, Math.min(1, u * 1.25) ** 0.8);
export const NAPE = [20, -27];

// the gilded shell she rises out of: ribs opening from (x, y) toward `a`, its lip in soft scallops
const shell = (P, x, y, r, a, spread, n) => {
  const at = (u, l) => [x + Math.cos(a + (u - 0.5) * spread) * l, y + Math.sin(a + (u - 0.5) * spread) * l];
  const lip = [];
  for (let k = 0; k < n; k++) for (let j = 0; j < 6; j++) {
    const v = j / 6;
    const u = (k + v) / n;
    lip.push(at(u, r * (0.8 + 0.2 * Math.sin(Math.PI * u)) * (0.92 + 0.1 * Math.sin(Math.PI * v))));
  }
  lip.push(at(1, r * 0.75));
  const b = P.add(poly([at(0.5, -r * 0.16), ...lip]), rad(x, y, r, [[0, BRASS[2]], [0.55, BRASS[1]], [1, BRASS[0]]]), true, { lw: 1.8 });
  for (let k = 1; k < n; k++) {
    P.detail(poly(ribbon([at(0.5, r * 0.02), at(k / n, r * 0.95)], (u) => 0.5 + 2 * u, { n: 2 })), rgba(BRASS[3], 0.42), { clip: b });
    P.stroke([at(0.5, r * 0.05), at(k / n + 0.035, r * 0.92)], rgba('#ffffff', 0.5), 0.9, { clip: b });
  }
  P.add(ell(x, y, r * 0.17, r * 0.17), lin(0, y - 4, 0, y + 4, [[0, '#ffffff'], [1, '#e8cfe4']]), true, { lw: 1.4 });
};
export const serpentneck = () => piece('hb:serpentneck', [-48, -44, 52, 64], (P) => {
  const front = (k) => sideOf(NECK, thick, k, 8);
  // the fin down her back: one sail of gold leaf on carved rays
  const N = 9;
  const fin = [];
  const root = [];
  const ray = [];
  for (let k = 0; k <= N; k++) {
    const u = lerp(0.2, 0.95, k / N);
    const q = along(NECK, u, 10);
    const h = thick(u) / 2;
    const l = 4 + 12 * Math.sin(Math.PI * (0.14 + 0.78 * (k / N)));
    const at = (r, t) => [q.p[0] - q.n[0] * r - q.d[0] * t, q.p[1] - q.n[1] * r - q.d[1] * t];
    root.push(at(h - 3, 0));
    const tip = at(h + l, l * 0.72);
    ray.push([at(h - 2, 0), at(h + l * 0.55, l * 0.2), tip]);
    if (k) {
      const p = fin.at(-1);
      const m = [(p[0] + tip[0]) / 2 + q.n[0] * l * 0.5, (p[1] + tip[1]) / 2 + q.n[1] * l * 0.5];
      for (let j = 1; j < 7; j++) {
        const v = j / 7;
        fin.push([0, 1].map((i) => (1 - v) ** 2 * p[i] + 2 * v * (1 - v) * m[i] + v * v * tip[i]));
      }
    }
    fin.push(tip);
  }
  const f = P.add(poly([...fin, ...root.reverse()]), lin(-20, 0, 24, 0, [[0, '#ffd9a8'], [0.55, '#ffab92'], [1, '#f2807c']]), true, { lw: 1.7 });
  for (const r of ray) {
    P.detail(poly(ribbon(r, (u) => 2.6 * (1 - u * 0.75), { n: 5 })), BRASS[1], { clip: f });
    P.stroke(cr(r, false, 5).map(([x, y]) => [x - 0.5, y - 0.4]), rgba(BRASS[0], 0.8), 0.7, { clip: f });
  }
  // the body
  const b = P.add(poly(ribbon(NECK, thick, { n: 10 })), lin(-8, -20, 26, 8, [[0, E[1]], [0.5, mixHex(E[1], E[2], 0.6)], [1, E[2]]]), true, { lw: 2 });
  // scales, cut in rows that follow the curve, deeper toward her back
  for (let r = 0; r < 4; r++) for (let k = 0; k < 24; k++) {
    const u = 0.06 + (k + (r % 2) * 0.5) * 0.04;
    if (u > 0.98) continue;
    const q = along(NECK, u, 10);
    const h = thick(u) / 2;
    const s = (o, t) => [q.p[0] + q.n[0] * o + q.d[0] * t, q.p[1] + q.n[1] * o + q.d[1] * t];
    const o = h * (-0.82 + r * 0.36);
    const w = h * 0.2;
    P.stroke(cr([s(o - w, 1.5), s(o - w * 0.7, -1.3), s(o, -2.3), s(o + w * 0.7, -1.3), s(o + w, 1.5)], false, 3), rgba(E[3], 0.5 - r * 0.07), 0.95, { clip: b });
  }
  P.detail(poly(ribbon(front(-0.95), () => 8, { n: 1 })), rgba(E[4], 0.3), { clip: b, blur: 2.4 });
  // the plates down her front, each a soft step
  const belly = P.detail(poly(ribbon(front(0.66), (u) => lerp(9, 5.6, u), { n: 1 })), lin(0, -24, 0, 44, [[0, '#fffdf0'], [1, '#ffe4c4']]), { clip: b });
  for (let k = 1; k < 17; k++) {
    const u = k / 17;
    const q = along(NECK, u, 10);
    const h = thick(u) / 2;
    P.stroke(cr([[q.p[0] + q.n[0] * h * 0.3, q.p[1] + q.n[1] * h * 0.3], [q.p[0] + q.n[0] * h * 0.7 - q.d[0] * 1.5, q.p[1] + q.n[1] * h * 0.7 - q.d[1] * 1.5], [q.p[0] + q.n[0] * h, q.p[1] + q.n[1] * h]], false, 4), rgba('#d49a88', 0.7), 1, { clip: [b, belly] });
  }
  P.stroke(front(0.3), rgba(E[3], 0.45), 1, { clip: b });
  P.detail(poly(ribbon(front(-0.28).slice(14, 50), (u) => 2.8 * Math.sin(Math.PI * u) + 0.2, { n: 1 })), rgba('#ffffff', 0.6), { clip: b, blur: 0.5 });
  // where she grows out of the stem: a gilded shell, over the join
  shell(P, -27, 47, 31, -0.42, 2.5, 7);
  // a collar of rope and pearls at the nape, over the place her head is pegged on
  const q = along(NECK, 0.93, 10);
  for (let k = -3; k <= 3; k++) {
    const o = (k / 3) * 8;
    const t = 1.8 * (1 - (k / 3) ** 2);
    const [x, y] = [q.p[0] + q.n[0] * o - q.d[0] * (t + 1), q.p[1] + q.n[1] * o - q.d[1] * (t + 1)];
    P.add(ell(x, y, 1.9, 1.9), lin(0, y - 2, 0, y + 2, [[0, '#ffffff'], [1, '#e8cfe4']]), true, { lw: 1 });
  }
}, { out: OWN });

// her head, pegged at (0, 0), looking out to sea; `open` 0 shut, 1 a slit, 2 looking
export const serpenthead = (open) => piece(`hb:serpenthead:${open}`, [-34, -32, 46, 20], (P) => {
  // the ear fins: a fan of three carved feathers, the far one behind
  const fan = (dx, dy, far) => {
    for (const [a, l] of [[-2.75, 19], [-2.4, 22], [-2.02, 18]]) {
      const tip = [dx + Math.cos(a) * l, dy + Math.sin(a) * l];
      const mid = [dx + Math.cos(a + 0.22) * l * 0.55, dy + Math.sin(a + 0.22) * l * 0.55];
      const s = P.add(poly(ribbon([[dx, dy], mid, tip], (u) => 7.4 * Math.sin(Math.PI * (0.16 + 0.78 * u)) + 0.3, { n: 7 })), lin(dx, dy, tip[0], tip[1], far ? [[0, '#e8908c'], [1, '#f8c49c']] : [[0, '#f2807c'], [0.5, '#ffab92'], [1, '#ffe2b0']]), true, { lw: 1.4 });
      P.stroke(cr([[dx, dy], mid, tip], false, 5), far ? rgba(BRASS[2], 0.6) : BRASS[1], 1.2, { clip: s });
    }
  };
  fan(1, -8, true);
  // brow, muzzle and chin in one long line
  const h = P.add(smooth([[-9, 2], [-8, -7], [-1, -12.5], [8, -13.4], [16, -10.6], [23, -7.2], [31, -6], [36, -2.6], [36, 1.4], [31, 4.2], [22, 5.4], [12, 8], [2, 9.6], [-6, 8]], 7), lin(4, -13, -1, 10, [[0, mixHex(E[0], E[1], 0.6)], [0.45, E[1]], [1, E[2]]]), true, { lw: 2 });
  const jaw = P.detail(smooth([[38, 1], [30, 1.2], [21, 2.6], [12, 4.6], [5, 3.8], [0, 8], [2, 12], [20, 9], [36, 6]], 6), lin(0, 0, 0, 9, [[0, '#fffdf0'], [1, '#ffdfc4']]), { clip: h });
  P.detail(poly(ribbon([[-8, 6], [4, 10], [20, 6.4], [33, 4]], () => 3.4, { n: 6 })), rgba('#e0a090', 0.5), { clip: [h, jaw], blur: 1 });
  // the smile: long, shut, pleased with itself
  P.stroke(cr([[36.4, 0.6], [29, 1.4], [20, 2.8], [11.6, 4.4], [7.6, 2.4]], false, 7), mixHex(E[4], '#8c4868', 0.35), 1.3, { clip: h });
  P.detail(ell(9.4, 0.6, 4, 2.5), rgba('#ff8ca4', 0.55), { clip: h, blur: 0.8 });
  P.stroke(cr([[31.4, -3.8], [32.8, -4.2], [33.8, -3.2]], false, 4), rgba(E[4], 0.8), 1.1, { clip: h });
  // the brow carved over the eye, catching the light
  P.detail(poly(ribbon([[3, -9.6], [10, -11.2], [19, -7.8], [29, -4.8]], (u) => 2.4 * Math.sin(Math.PI * (0.1 + 0.85 * u)), { n: 7 })), rgba('#ffffff', 0.7), { clip: h, blur: 0.4 });
  const lid = [[5.4, -3.8], [9, open ? -6.6 - open * 0.5 : -2.3], [14, open ? -7 - open * 0.5 : -1.9], [19, -4.4]];
  if (open) {
    const eye = smooth([[5.4, -3.6], [9, -6.4 - open * 0.5], [14, -6.8 - open * 0.5], [19, -4.2], [14.4, -1.8 + (open > 1 ? 0.3 : -1.6)], [9, -1.6 + (open > 1 ? 0.3 : -1.4)]], 5);
    P.detail(eye, lin(0, -8, 0, -1, [[0, '#ffe9c0'], [1, '#fffdf4']]), { clip: h });
    P.detail(ell(12 - open * 0.8, -4.4, 2.9, 3.2), lin(0, -7, 0, -1, [[0, BRASS[2]], [1, BRASS[1]]]), { clip: eye });
    P.detail(ell(12 - open * 0.8, -4.4, 0.95, 2.8), '#54306c', { clip: eye });
  }
  P.stroke(cr(lid, false, 7), '#4c4a78', 1.7, { clip: h });
  for (const [u, dx, dy] of open ? [[0, -2.8, -1.6], [1, -2.2, -2.6]] : [[0, -2.6, 1.1], [1, -1.6, 1.9]]) P.stroke([lid[u], [lid[u][0] + dx, lid[u][1] + dy]], '#4c4a78', 1.1);
  if (open) P.stroke(cr([[4.6, -6.6], [10, -9.4], [17, -8.4]], false, 5), rgba(E[3], 0.7), 0.9, { clip: h });
  // scales, just a few, at the cheek
  for (const [x, y] of [[-4, -3], [-3, 2], [-0.4, -6.4], [0.4, -0.6]]) P.stroke(cr([[x - 1.6, y - 1.6], [x + 0.6, y - 1.2], [x + 1, y + 0.6], [x - 0.8, y + 1.7]], false, 3), rgba(E[3], 0.5), 0.9, { clip: h });
  fan(-5, -2, false);
  // the crown of daisies
  for (const [x, y, a] of [[-7.4, -9.4, -2.5], [10.8, -14.6, -0.5]]) P.add(poly(ribbon([[x, y], [x + Math.cos(a) * 4, y + Math.sin(a) * 4], [x + Math.cos(a + 0.3) * 8, y + Math.sin(a + 0.3) * 8]], (u) => 3.6 * Math.sin(Math.PI * (0.15 + 0.8 * u)), { n: 5 })), '#7ccc8c', true, { lw: 1.1 });
  daisy(P, -4.6, -10.8, 5, { n: 8, seed: 0.4 });
  daisy(P, 7.4, -15, 4.6, { n: 8, seed: 1.5 });
  daisy(P, 1.4, -14.6, 6, { n: 9, seed: 0.9 });
}, { out: OWN });
