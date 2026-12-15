// The Canopy Door's plants (render/canopydoor/): glowcaps, sleepbells, curled ferns, hanging moss, ivy, the climbing
// vines and the nest, each leaning and waking by itself as someone passes (`e` how stirred it is, 0..1).
import { phase } from '../phase.js';
import { TAU, cr, poly, ell, rgba, lin, ribbon, piece, lerp } from '../bossart/kit.js';
import { MOSS, TEAL, hash, at, glow } from './paint.js';

// one glowcap of a clump (each on its own, so each leans by itself): [x, height, radius]
export const CAP_SET = [
  [[-11, 14, 8], [9, 11, 7], [0, 24, 11]],
  [[12, 17, 9], [-13, 12, 7], [-2, 29, 12], [20, 9, 5.5]],
];
const capPiece = (v, i) => {
  const [, h, r] = CAP_SET[v][i];
  return piece(`cd:cap${v}${i}`, [-r - 5, -h - r - 4, r + 5, 4], (P) => {
    const bend = (i % 2 ? 1 : -1) * 1.6;
    P.add(poly(ribbon([[0, 2], [bend, -h * 0.45], [0, -h]], (u) => 4.6 - 2 * u + 6 * Math.max(0, 0.2 - u), { n: 8 })), lin(0, -h, 0, 0, [[0, '#ffffff'], [0.5, '#d8f8ee'], [1, '#8ac8bc']]), true, { lw: 1.1 });
    const under = ell(0, -h, r * 0.86, r * 0.24);
    P.detail(under, '#1f7a7c');
    for (let k = -3; k <= 3; k++) P.stroke([[k * 0.8, -h - 1], [(k * r) / 3.8, -h + 2]], rgba('#c8fff4', 0.6), 0.8, { clip: under });
    const cap = poly(cr([[-r, -h + 0.5], [-r * 0.88, -h - r * 0.42], [-r * 0.44, -h - r * 0.86], [0.5, -h - r * 0.98], [r * 0.48, -h - r * 0.84], [r * 0.9, -h - r * 0.4], [r, -h + 0.5], [r * 0.55, -h - 1.2], [0, -h - 1.8], [-r * 0.55, -h - 1.2]], true, 6));
    P.add(cap, lin(0, -h - r, 0, -h, [[0, TEAL[0]], [0.4, TEAL[1]], [0.8, TEAL[2]], [1, TEAL[3]]]), true, { lw: 1.3 });
    for (const [x, y, s] of [[-0.42, 0.5, 0.15], [0.15, 0.68, 0.18], [0.56, 0.34, 0.12], [-0.08, 0.28, 0.1]]) P.detail(ell(x * r, -h - y * r, s * r, s * r * 0.72), 'rgba(244,255,250,0.85)', { clip: cap });
    P.detail(ell(-r * 0.36, -h - r * 0.7, r * 0.34, r * 0.13, -0.5), 'rgba(255,255,255,0.8)', { clip: cap, blur: 0.4 });
  }, { out: '#1d5c62', lw: 1.2 });
};
const tuftPiece = () => piece('cd:tuft', [-30, -9, 30, 5], (P) => {
  const p = [[-27, 3], [-20, -2], [-11, -4], [-3, -6], [8, -4.6], [17, -3], [26, 3]];
  P.add(poly([...cr(p, false, 5), [20, 4], [-20, 4]]), lin(0, -6, 0, 4, [[0, MOSS[0]], [0.5, MOSS[1]], [1, MOSS[2]]]), true, { lw: 1.1 });
  for (let k = 0; k < 12; k++) P.stroke([[-20 + k * 3.6, 1], [-20.8 + k * 3.6 + hash(k) * 2, -3 - hash(k + 4) * 4]], rgba(k % 2 ? MOSS[3] : MOSS[0], 0.7), 1);
}, { out: MOSS[4], lw: 1.1 });
export function drawCaps(ctx, x, y, v, time, e) {
  const breathe = 0.5 + 0.5 * Math.sin(time * 1.3 + x);
  glow(ctx, x + 2, y - 18, 46 + e * 12, '#7ff0e0', 0.3 + 0.14 * breathe + 0.34 * e);
  CAP_SET[v].forEach(([cx], i) => {
    const sq = 1 + 0.02 * Math.sin(time * 1.3 + i + x) + e * 0.05 * Math.sin(time * 11 + i * 2);
    at(ctx, capPiece(v, i), x + cx, y, 0.035 * Math.sin(time * 0.8 + i * 2 + x) + e * 0.13 * Math.sin(time * 8 + i), 2 - sq, sq);
  });
  at(ctx, tuftPiece(), x + 2, y);
  // sparks off the caps
  for (let k = 0; k < 5; k++) {
    const u = (phase(null, `cd:caps${x}`, time, 0.16 + e * 0.1) + hash(k + x)) % 1;
    const a = Math.sin(u * Math.PI) * (0.5 + 0.5 * e);
    glow(ctx, x - 14 + hash(k * 3 + x) * 30 + Math.sin(time + k * 2) * 4, y - 24 - u * 40, 3.4, '#c8fff2', a);
  }
}

// ---------- Sleepbells: pale bells on bowed stems, nodding ----------
const bellPiece = () => piece('cd:bellflower', [-8, -3, 8, 15], (P) => {
  P.stroke([[0, -1], [0, 2]], MOSS[3], 1.2);
  const b = poly(cr([[-1.6, 1], [-4, 4], [-4.6, 8], [-6, 11], [-2.8, 10.4], [0, 12], [2.8, 10.4], [6, 11], [4.6, 8], [4, 4], [1.6, 1]], true, 5));
  P.detail(ell(0, 12, 1.2, 1.5), '#ffd66a');
  P.add(b, lin(0, 0, 0, 12, [[0, '#d8d0ff'], [0.4, '#f2eeff'], [1, '#ffffff']]), true, { lw: 0.9 });
  for (const s of [-1, 1]) P.stroke([[s * 1.6, 3], [s * 2.6, 10]], 'rgba(150,130,210,0.45)', 0.7, { clip: b });
}, { out: '#6a5c98', lw: 0.9 });
const line = (ctx, pts, c, w) => {
  ctx.strokeStyle = c;
  ctx.lineWidth = w;
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.stroke();
};
export function drawBells(ctx, x, y, v, time, e) {
  ctx.lineCap = ctx.lineJoin = 'round';
  const stems = v ? [[-5, 26, -15], [4, 36, 17]] : [[-3, 34, -16], [6, 24, 14], [1, 20, -8]];
  stems.forEach(([sx, h, reach], i) => {
    const s = 1.6 * Math.sin(time * 0.9 + i * 2 + x) + e * 4 * Math.sin(time * 7 + i);
    const L = cr([[x + sx, y + 1], [x + sx + reach * 0.1, y - h * 0.6], [x + sx + reach * 0.45 + s * 0.6, y - h], [x + sx + reach + s, y - h * 0.82]], false, 6);
    line(ctx, L, MOSS[4], 2.8);
    line(ctx, L, MOSS[2], 1.5);
    const tip = L[L.length - 1];
    const mid = L[Math.floor(L.length * 0.66)];
    at(ctx, bellPiece(), mid[0], mid[1], 0.1 * Math.sin(time * 1.6 + i) + e * 0.4 * Math.sin(time * 9 + i + 1), 0.82);
    at(ctx, bellPiece(), tip[0], tip[1], 0.12 * Math.sin(time * 1.4 + i * 2 + 1) + e * 0.5 * Math.sin(time * 9 + i), 1);
    // a little light let go as it is brushed
    if (e > 0.1) for (let k = 0; k < 3; k++) {
      const u = (time * 0.7 + k / 3 + i * 0.3) % 1;
      glow(ctx, tip[0] + Math.sin(u * 6 + k) * 4, tip[1] + 11 + u * 18, 3, '#fff2b8', e * Math.sin(u * Math.PI) * 0.9);
    }
  });
  // two broad leaves at its foot
  for (const s of [-1, 1]) {
    const a = s * (0.85 + 0.05 * Math.sin(time * 0.8 + s));
    ctx.save();
    ctx.translate(x + s * 2, y + 1);
    ctx.rotate(a);
    ctx.beginPath();
    ctx.moveTo(-1, 0);
    ctx.bezierCurveTo(-5, -6, -4, -14, 0, -17);
    ctx.bezierCurveTo(4, -14, 5, -6, 1, 0);
    ctx.fillStyle = s < 0 ? MOSS[1] : MOSS[2];
    ctx.strokeStyle = MOSS[4];
    ctx.lineWidth = 1.2;
    ctx.fill();
    ctx.stroke();
    line(ctx, [[0, -1], [0, -13]], rgba(MOSS[0], 0.8), 0.8);
    ctx.restore();
  }
}

// ---------- Curled ferns: rolled up asleep, unrolling as someone passes ----------
export function drawFern(ctx, x, y, v, time, e) {
  ctx.lineCap = ctx.lineJoin = 'round';
  const open = e * e * (3 - 2 * e);
  const N = v ? [[-1, 34, 0], [0.35, 44, 1], [1.2, 30, 2]] : [[-0.7, 42, 1], [0.8, 33, 0]];
  for (const [lean, len, k] of N) {
    const pts = [[x + lean * 2, y + 1]];
    let a = -Math.PI / 2 + lean * 0.22 + 0.04 * Math.sin(time * 0.8 + k * 2 + x);
    const S = 34;
    const dir = lean < 0 ? -1 : 1;
    for (let i = 1; i <= S; i++) {
      const u = i / S;
      // (curl: straight at its foot, wound tight at its tip; far looser when awake)
      const c = u < 0.45 ? 0.01 : lerp(0.52, 0.075, open) * ((u - 0.45) / 0.55) ** 0.8;
      a += dir * c;
      const st = (len * 1.5) / S * (u < 0.45 ? 1.15 : lerp(0.66 - 0.3 * u, 0.92, open));
      const p = pts[pts.length - 1];
      pts.push([p[0] + Math.cos(a) * st, p[1] + Math.sin(a) * st]);
    }
    line(ctx, pts, MOSS[4], 4);
    // leaflets down both sides, folded in while it sleeps
    for (let i = 8; i < S - 1; i += 2) {
      const [p, q] = [pts[i], pts[i + 1]];
      const t = Math.atan2(q[1] - p[1], q[0] - p[0]);
      const L = (3 + 6.5 * Math.sin(Math.PI * (i / S) ** 0.8)) * lerp(i > 17 ? 0.28 : 0.62, 1, open);
      for (const s of [-1, 1]) {
        const b = t + s * lerp(0.5, 1.05, open);
        ctx.fillStyle = s < 0 ? MOSS[1] : MOSS[2];
        ctx.strokeStyle = MOSS[4];
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.ellipse(p[0] + Math.cos(b) * L * 0.6, p[1] + Math.sin(b) * L * 0.6, L * 0.62, L * 0.24 + 0.5, b, 0, TAU);
        ctx.fill();
        ctx.stroke();
      }
    }
    line(ctx, pts, MOSS[1], 2.3);
    line(ctx, pts.map(([a1, b1]) => [a1 - 0.5, b1 - 0.4]), rgba(MOSS[0], 0.8), 0.8);
  }
}

// ---------- Hanging moss and ivy ----------
const strandPiece = (v) => piece(`cd:strand${v}`, [-12, -5, 12, 48], (P) => {
  const n = 2 + (v % 2);
  for (let k = 0; k < n; k++) {
    const len = 18 + hash(v * 5 + k) * 22;
    const x = (k - (n - 1) / 2) * 5;
    P.detail(poly(ribbon([[x, -4], [x + 2 * (k % 2 ? 1 : -1), len * 0.45], [x, len]], (u) => 2.6 - 1.3 * u, { n: 6 })), k % 2 ? MOSS[2] : MOSS[3]);
    let i = 0;
    for (let q = 0.2; q < 0.95; q += 0.16, i++) for (const s of [-1, 1]) P.detail(ell(x + s * 2.4, len * q + (s > 0 ? 2 : 0), 2.8, 1.4, s * 0.7), i % 2 ? MOSS[1] : MOSS[2], { stroke: rgba(MOSS[4], 0.4), slw: 0.6 });
    P.detail(ell(x, len + 1, 1.9, 2.4), v === 3 ? '#fff2b8' : MOSS[0]);
  }
}, { lw: 0 });
export const drawStrand = (ctx, x, y, v, time, e = 0) => at(ctx, strandPiece(v), x, y, 0.09 * Math.sin(time * 0.9 + x * 0.05) + e * 0.12 * Math.sin(time * 6 + x), 0.66 + 0.5 * hash(x * 3.1));
const ivyPiece = (v) => piece(`cd:ivy${v}`, [-12, -4, 12, 76], (P) => {
  const len = [62, 44, 54][v % 3];
  const L = cr([[0, -3], [2.6, len * 0.3], [-2, len * 0.65], [0.6, len]], false, 8);
  P.stroke(L, MOSS[4], 2.2);
  P.stroke(L, MOSS[2], 1.2);
  for (let k = 0; k < len / 8; k++) {
    const y = 3 + k * 8;
    const s = k % 2 ? 1 : -1;
    const r = 5.4 - ((k * 8) / len) * 2;
    P.detail(poly(cr([[s, y], [s * r * 0.9, y - r * 0.6], [s * r * 1.7, y + r * 0.3], [s * r * 1.1, y + r * 1.1], [s * r * 0.3, y + r * 0.8]], true, 5)), k % 3 ? MOSS[2] : MOSS[1], { stroke: rgba(MOSS[4], 0.7), slw: 0.9 });
  }
}, { lw: 0 });
export const drawIvy = (ctx, x, y, v, time, e = 0) => at(ctx, ivyPiece(v), x, y, 0.06 * Math.sin(time * 1.1 + x * 0.09) + e * 0.1 * Math.sin(time * 6 + v));

// ---------- The climbing vines: two stems wound together, heart leaves in pairs, a bud alight here and there ----------
const heartPiece = (v) => piece(`cd:heart${v}`, [-3, -8, 16, 8], (P) => {
  const h = poly(cr([[0, 0], [2, -4.6], [6, -6], [10, -3.6], [13.4, 0.6], [9.4, 4.4], [5, 5.6], [1.6, 4]], true, 6));
  P.add(h, lin(0, -6, 0, 6, v ? [[0, '#b6e68a'], [1, '#5aa458']] : [[0, '#8ed078'], [1, '#3f8850']]), true, { lw: 1.1 });
  P.stroke(cr([[0.5, 0], [6, -0.4], [11, 0.6]], false, 4), 'rgba(236,255,206,0.7)', 0.9, { clip: h });
}, { out: '#2a5a3a', lw: 1.1 });
const budPiece = () => piece('cd:vbud', [-5, -2, 5, 11], (P) => {
  const b = poly(cr([[-1.4, 0], [-3.6, 4], [-2.4, 8], [0, 9.6], [2.4, 8], [3.6, 4], [1.4, 0]], true, 5));
  P.add(b, lin(0, 0, 0, 10, [[0, '#ffd0e0'], [1, '#fff6ea']]), true, { lw: 1 });
  P.stroke([[0, 2], [0, 8.4]], 'rgba(226,130,160,0.6)', 0.8, { clip: b });
}, { out: '#8a4a66', lw: 1 });
export function drawCanopyVine(ctx, r, cam, time, you) {
  const top = r.top - 5;
  const len = r.bottom - top;
  // someone climbing it: the vine gives a little round them, its leaves shaking near their hands
  const on = you && you.rope && Math.abs(you.x - r.x) < 14 && you.y > r.top - 10 && you.y < r.bottom + 60 ? you.y : null;
  const X = (y, ph) => {
    const u = (y - top) / len;
    return r.x + Math.sin(time * 0.8 + r.x * 0.03 + u * 2.4) * 2.2 * Math.sin(Math.PI * Math.min(1, u * 1.1)) ** 0.6 * (on ? 0.4 : 1) + Math.sin(y * 0.11 + ph) * 2.5;
  };
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  ctx.lineCap = ctx.lineJoin = 'round';
  const strand = (ph) => {
    const o = [];
    for (let y = top; y <= r.bottom + 0.5; y += 6) o.push([X(Math.min(y, r.bottom), ph), y]);
    return o;
  };
  const [a, b] = [strand(0), strand(Math.PI)];
  for (const L of [b, a]) {
    line(ctx, L, '#264f36', 5.2);
    line(ctx, L, L === a ? '#63a455' : '#487f49', 3.2);
    line(ctx, L.map(([x, y]) => [x - 0.8, y]), 'rgba(196,236,152,0.65)', 1);
  }
  let k = 0;
  for (let y = top + 13; y < r.bottom - 5; y += 19, k++) {
    const shake = on == null ? 0 : Math.max(0, 1 - Math.abs(y - on + 18) / 46);
    const x = X(y, 0);
    for (const s of [-1, 1]) {
      const w = 0.32 + 0.1 * Math.sin(time * 1.2 + k * 1.7 + s) + shake * 0.35 * Math.sin(time * 13 + k * 3 + s);
      ctx.save();
      ctx.translate(x + s * 1.6, y + (s > 0 ? 4 : 0));
      ctx.scale(s, 1);
      at(ctx, heartPiece((k + (s > 0 ? 1 : 0)) % 2), 0, 0, w, 0.86 + 0.16 * hash(k + r.x));
      ctx.restore();
    }
    if (k % 4 === 2) {
      glow(ctx, x + 5, y + 14, 12, '#ffd8e4', 0.34 + 0.12 * Math.sin(time * 1.5 + k));
      at(ctx, budPiece(), x + 4, y + 8, 0.15 * Math.sin(time * 1.3 + k) + shake * 0.4 * Math.sin(time * 11));
    }
  }
  // where it's wound over the edge it hangs from
  at(ctx, loopPiece(), r.x, r.top, 0);
  ctx.restore();
}
const loopPiece = () => piece('cd:vloop', [-18, -10, 18, 12], (P) => {
  for (const [L, c] of [[[[-13, 2], [-7, -5], [2, -6], [9, -1], [4, 6]], '#487f49'], [[[13, 3], [8, -3], [-1, -4.6], [-8, 1], [-3, 8]], '#63a455']]) {
    P.stroke(cr(L, false, 8), '#264f36', 5.4);
    P.stroke(cr(L, false, 8), c, 3.4);
    P.stroke(cr(L.map(([x, y]) => [x - 0.5, y - 0.8]), false, 8), 'rgba(196,236,152,0.65)', 1);
  }
}, { lw: 0 });

// ---------- The nest ----------
export const nestPiece = (front) => piece(`cd:nest${front ? 1 : 0}`, [-52, -26, 52, 8], (P) => {
  if (!front) {
    P.add(poly(cr([[-42, -14], [-20, -21], [20, -21], [42, -14], [30, -4], [-30, -4]], true, 6)), lin(0, -20, 0, 0, [[0, '#6a4628'], [1, '#4a2e1a']]), true, { lw: 1.4 });
    return;
  }
  const b = poly(cr([[-46, -14], [-30, -11], [0, -9], [30, -11], [46, -14], [44, -4], [34, 3], [0, 5], [-34, 3], [-44, -4]], true, 6));
  P.add(b, lin(0, -14, 0, 4, [[0, '#d0a468'], [0.5, '#a27540'], [1, '#6a4626']]), true, { lw: 1.6 });
  for (let k = 0; k < 34; k++) {
    const x = -44 + k * 2.7;
    const y = -12 + hash(k) * 12;
    P.stroke(cr([[x, y], [x + 9, y + 2 + hash(k + 3) * 2], [x + 19, y + (hash(k + 9) - 0.5) * 7]], false, 3), k % 3 ? rgba('#5a3a1e', 0.5) : rgba('#f2d09a', 0.7), 1.3, { clip: b });
  }
  for (const [x, y, a] of [[-30, -13, -0.5], [33, -13, 0.6], [12, -10, 0.2]]) {
    const f = ell(x, y, 8, 2.8, a);
    P.detail(f, '#fff6e6', { stroke: rgba('#9a7c68', 0.7), slw: 0.8 });
    P.stroke([[x - 7 * Math.cos(a), y - 7 * Math.sin(a)], [x + 7 * Math.cos(a), y + 7 * Math.sin(a)]], rgba('#c8a68c', 0.9), 0.7, { clip: f });
  }
}, { out: '#42291a', lw: 1.6 });
