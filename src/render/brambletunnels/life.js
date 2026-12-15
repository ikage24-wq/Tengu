// What moves in the Bramble Tunnels (render/brambletunnels/): the ants, worms and glow-worms in their passages, the
// lanterns, the blossoms, the pools and the spores they breathe out, the knotted roots you climb. (The Sprouts, the
// moles and the dormice: folk.js.) `e` is how stirred a thing is by someone passing, 0..1.
import { TAU, cr, poly, ell, lin, piece, clamp, lerp, smoothU } from '../bossart/kit.js';
import { TEAL, hash, at, glow } from '../canopydoor/paint.js';
import { passY } from './layout.js';
import { petalPiece, leafPts } from './pieces.js';
import { stroke, sproutLeaf } from './folk.js';

// ---------- Along the passages ----------
const antPiece = () => piece('bt:ant', [-9, -8, 9, 3], (P) => {
  P.add(ell(-4.6, -3.4, 3.6, 2.6, 0.1), '#b0563c', true, { lw: 0.9 });
  P.add(ell(0, -3, 2, 1.8), '#c86a48', true, { lw: 0.9 });
  P.add(ell(4.2, -4, 2.8, 2.6), '#d87c54', true, { lw: 0.9 });
  P.detail(ell(5.2, -4.4, 0.8, 1), '#2a1014');
}, { out: '#4a1c18', lw: 0.9 });
// what they carry home: a petal, a crumb, a berry, a leaf
const LOADS = [
  ['#b06088', (P, o) => P.add(ell(0, -3, 5, 3, -0.3), '#ffc2d8', true, o)],
  ['#9a6a30', (P, o) => P.add(poly(cr([[-4, 0], [-3.4, -5], [2, -6], [4.4, -1]], true, 3)), '#ffe9b0', true, o)],
  ['#3c2064', (P, o) => P.add(ell(0, -3.4, 3.6, 3.6), '#9a60cc', true, o)],
  ['#2b5a3a', (P, o) => P.add(poly(leafPts(-6, -2, -0.2, 0.8)), '#93cf72', true, o)],
];
const loadPiece = (k) => piece(`bt:load${k}`, [-9, -10, 9, 3], (P) => LOADS[k][1](P, { lw: 1 }), { out: LOADS[k][0], lw: 1 });
const wormHead = () => piece('bt:wormhead', [-12, -19, 13, 7], (P) => {
  P.add(poly(cr([[-6, -4], [-3, -12], [-9, -13], [2, -16], [6, -5]], true, 4)), lin(0, -15, 0, -4, [[0, '#b8d4ff'], [1, '#6c8cd8']]), true, { lw: 1.1 });
  P.add(ell(0, 0, 6.6, 5.4), lin(0, -5, 0, 5, [[0, '#ffc4bc'], [1, '#e0848c']]), true, { lw: 1.2 });
  P.stroke(cr([[0.6, -1], [2.4, 0.2], [4.2, -1]], false, 4), '#5a2436', 1.1);
  P.detail(ell(1, 2.4, 1.6, 1), 'rgba(255,110,130,0.55)');
  P.add(ell(-8, -13, 1.9, 1.9), '#fff6dc', true, { lw: 0.8 });
}, { out: '#7a2e48', lw: 1.2 });
export function drawPassage(ctx, p, time) {
  const len = p.x1 - p.x0 - 24;
  const X = (u) => p.x0 + 12 + u * len;
  ctx.lineCap = ctx.lineJoin = 'round';
  if (p.who === 'ants') {
    // in file one way along it, gone into the earth at the end (they fade as they go in and come out)
    const n = Math.round(len / 46);
    for (let k = 0; k < n; k++) {
      const u = ((time * 15) / len + k / n + (hash(k + p.x0) * 0.35) / n) % 1;
      const x = X(u);
      ctx.save();
      ctx.globalAlpha *= Math.min(1, (u * len) / 16, ((1 - u) * len) / 16);
      ctx.translate(x, passY(p, x) + 4.6);
      ctx.rotate(Math.atan2(passY(p, x + 3) - passY(p, x - 3), 6));
      for (let j = -1; j <= 1; j++) stroke(ctx, [[j * 1.8, -2.6], [j * 3 + 1.8 * Math.sin(time * 13 + j * 2 + k), 0.6]], '#4a1c18', 1);
      at(ctx, antPiece(), 0, 0.4 * Math.sin(time * 13 + k), 0, 0.92);
      stroke(ctx, [[5.4, -6], [8, -8 + Math.sin(time * 6 + k)]], '#4a1c18', 0.8);
      if (k % 3 !== 1) at(ctx, loadPiece((k + Math.round(p.x0)) % 4), -0.6, -5.6 + 0.4 * Math.sin(time * 13 + k), 0.06 * Math.sin(time * 6 + k), 0.9);
      ctx.restore();
    }
  } else if (p.who === 'worm') {
    // to the far end and back, its body drawing up and stretching out as it goes; at each end it turns in its own length
    const v = (time * 0.021 + hash(p.x0)) % 2;
    const hx = X(lerp(0.1, 0.9, v < 1 ? smoothU(v) : smoothU(2 - v)));
    const d = clamp(Math.sin(v * Math.PI) * 5, -1, 1);
    const st = 1 + 0.2 * Math.sin(time * 2.6);
    const L = [];
    for (let k = 0; k <= 16; k++) {
      const x = hx - d * k * 2.7 * st;
      L.push([x, passY(p, x) + 1.4 + 1.5 * Math.sin(k * 0.9 - time * 2.6) * Math.min(1, k / 5)]);
    }
    stroke(ctx, L, '#7a2e48', 9.4);
    stroke(ctx, L, '#eb969a', 7);
    stroke(ctx, L.map(([x, y]) => [x, y - 1.6]), 'rgba(255,226,220,0.75)', 1.8);
    for (let k = 2; k < 16; k += 2) stroke(ctx, [[L[k][0], L[k][1] - 3], [L[k][0] - d, L[k][1] + 3]], 'rgba(150,60,90,0.45)', 1);
    ctx.save();
    ctx.translate(L[0][0], L[0][1] - 0.6);
    ctx.scale(Math.abs(d) < 0.2 ? 0.2 * (d < 0 ? -1 : 1) : d, 1);
    at(ctx, wormHead(), 1.5, 0, 0.06 * Math.sin(time * 2.6), 0.86);
    ctx.restore();
  } else {
    // glow-worms in line, their tails alight one after the other
    const n = 7;
    const u0 = (time * 0.018) % 1;
    for (let k = 0; k < n; k++) {
      const u = u0 * (1 + (n * 24) / len) - (k * 24) / len;
      if (u < 0 || u > 1) continue;
      const x = X(u);
      const a = Math.min(1, (u * len) / 16, ((1 - u) * len) / 16);
      glow(ctx, x - 6, passY(p, x) + 2.2, 18, '#d8ff8a', a * (0.54 + 0.36 * Math.sin(time * 2.2 - k * 0.8)));
      ctx.save();
      ctx.globalAlpha *= a;
      const L = [];
      for (let q = 0; q <= 8; q++) L.push([x + 7 - q * 1.9, passY(p, x + 7 - q * 1.9) + 2.4 - 1.5 * Math.max(0, Math.sin(time * 5 - q * 0.8 + k))]);
      stroke(ctx, L, '#3a4a34', 6.6);
      stroke(ctx, L, '#8aa864', 4.6);
      stroke(ctx, L.slice(5), '#f2ffb4', 4.4);
      ctx.fillStyle = '#20281e';
      ctx.beginPath();
      ctx.arc(L[0][0] + 0.8, L[0][1] - 0.6, 0.9, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
  }
}

// ---------- Rootlets under the great roots, each with a bead of dew that swells, drops, and swells again ----------
export function drawRootlet(ctx, x, y, n, time, e, cool) {
  const len = 12 + hash(n) * 22;
  const a = 0.13 * Math.sin(time * (0.8 + 0.4 * hash(n + 1)) + n) + e * 0.22 * Math.sin(time * 5 + n);
  const tip = [x + Math.sin(a * 1.6) * len, y + Math.cos(a) * len];
  const L = cr([[x, y - 3], [x + Math.sin(a * 0.5) * len * 0.5 + 1.5, y + len * 0.5], tip], false, 5);
  ctx.lineCap = 'round';
  stroke(ctx, L, cool ? '#2a2040' : '#2e1810', 3.2);
  stroke(ctx, L, cool ? '#80688e' : '#966440', 1.6);
  const q = time * (0.16 + 0.08 * hash(n + 2)) + hash(n + 3);
  const u = q % 1;
  const c = cool ? '#c4fff6' : '#fff0c0';
  if (u < 0.8) {
    glow(ctx, tip[0], tip[1] + 2, 9, c, 0.5 * u + 0.15);
    glow(ctx, tip[0], tip[1] + 1.6, 2 + 2 * u, '#ffffff', 0.95);
  } else {
    const v = (u - 0.8) / 0.2;
    glow(ctx, tip[0], tip[1] + 3 + v * v * 90, 3.2, c, 1 - v, 5);
  }
}

// ---------- A blossom: five petals, folded up into a bud, laid back as it opens ----------
export function drawBlossom(ctx, x, y, r, open, k = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(r);
  for (let p = 0; p < 5; p++) {
    // (a bud's petals all point up, side by side; open, they go all the way round)
    const a = lerp((p - 2) * 0.2, ((p - 2) / 5) * TAU, open);
    at(ctx, petalPiece(), Math.sin(a) * 1.3 * k, -Math.cos(a) * 1.3 * k, a, k * lerp(0.62, 1, open), k * lerp(0.82, 0.94, open));
  }
  if (open > 0.3) {
    ctx.fillStyle = '#ffd24e';
    ctx.strokeStyle = '#b0702c';
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.arc(0, 0, 2.5 * k * open, 0, TAU);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}
// ---------- A lantern: a glow-worm going round and round its leaf ----------
export function drawLantern(ctx, x, top, drop, time, e, pc) {
  const a = 0.045 * Math.sin(time * 0.9 + x) + e * 0.12 * Math.sin(time * 4.4);
  glow(ctx, x - Math.sin(a) * drop, top + drop + 8, 74, '#d8ffa0', 0.36 + 0.07 * Math.sin(time * 1.7 + x) + e * 0.12);
  ctx.save();
  ctx.translate(x, top);
  ctx.rotate(a);
  ctx.lineCap = 'round';
  const L = cr([[0, -8], [1.6, drop * 0.35], [-1.4, drop * 0.7], [0, drop - 3]], false, 8);
  stroke(ctx, L, '#2e1810', 3.6);
  stroke(ctx, L, '#8a5a38', 1.9);
  at(ctx, pc, 0, drop);
  const wa = time * 0.7 + x;
  glow(ctx, Math.cos(wa) * 3.4, drop + 12 + Math.sin(wa) * 4, 8, '#ffffd0', 0.95);
  ctx.restore();
}

// ---------- The pools breathing out: two twists of spores going up round each other ----------
export function drawSpores(ctx, u, cam, height, time, on) {
  const top = u.top - 26;
  const h = u.bottom - top;
  if (u.x + 80 < cam.x || u.x - 80 > cam.x + 700) return;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let y = u.bottom - 30; y > top; y -= 66) if (y > cam.y - 70 && y < cam.y + height + 70) glow(ctx, u.x + 5 * Math.sin(time * 0.7 + y / 80), y, u.w * 0.78, '#58c8c4', (0.13 + 0.05 * Math.sin(time * 1.6 + y / 60) + on * 0.08) * clamp((y - top) / 90, 0, 1), 62);
  ctx.restore();
  for (let i = 0; i < 46; i++) {
    const p = ((time * 46) / h + i / 46) % 1;
    const y = u.bottom - 6 - p * (h - 6);
    if (y < cam.y - 10 || y > cam.y + height + 10) continue;
    const a = p * 15 + (i % 2) * Math.PI + time * 0.5;
    const r = (u.w / 2 - 3) * (0.5 + 0.5 * Math.min(1, p * 5)) * (0.75 + 0.25 * Math.sin(i * 3.3));
    const near = Math.sin(a) > 0;
    glow(ctx, u.x + Math.cos(a) * r, y, near ? 5 : 3.6, i % 3 === 0 ? '#d8c0ff' : '#b8fff0', Math.min(1, p * 9, (1 - p) * 5) * (near ? 1 : 0.45));
  }
}
export function drawPoolLife(ctx, P, y, time, movers) {
  const r = P.w / 2;
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(P.x, y + 2, r - 1.5, 8.6, 0, 0, TAU);
  ctx.clip();
  const ring = (cx, cy, w, a) => {
    ctx.strokeStyle = `rgba(236,255,250,${a})`;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(cx, cy, w, w * 0.17 + 0.4, 0, 0, TAU);
    ctx.stroke();
  };
  for (let k = 0; k < 4; k++) {
    const q = time * 0.36 + k / 4;
    const u = q % 1;
    ring(P.x + (hash(k * 7 + Math.floor(q) * 3) - 0.5) * r * 1.4, y - 1 + hash(k + Math.floor(q)) * 6, 3 + u * 26, 0.8 * (1 - u));
  }
  for (const m of movers ?? []) if (Math.abs(m.y - y) < 5 && Math.abs(m.x - P.x) < r) for (let k = 0; k < 2; k++) {
    const u = (time * 0.9 + k / 2) % 1;
    ring(m.x, y + 2, 6 + u * 24, 0.9 * (1 - u));
  }
  ctx.restore();
  // drops from the roof, each landing in it
  const T = (time * 0.42 + hash(P.x)) % 1;
  if (T < 0.3) glow(ctx, P.x + r * 0.5, y - 150 * (1 - (T / 0.3) ** 2), 3.2, TEAL[0], 1, 6);
}

// ---------- The roots you climb: two twisted together, knotted every little way for small paws ----------
const knotPiece = () => piece('bt:knot', [-9, -7, 9, 7], (P) => {
  P.add(poly(cr([[-6.6, 0], [-4.6, -4.6], [2, -5], [6.6, -1.4], [5, 4], [-2, 5]], true, 5)), lin(0, -5, 0, 5, [[0, '#cf9c68'], [1, '#83583a']]), true, { lw: 1.3 });
  P.stroke(cr([[-4, 2], [0, -1.4], [4.4, -2.4]], false, 4), 'rgba(60,30,18,0.6)', 1.1);
}, { out: '#2e1810', lw: 1.3 });
const hitchPiece = () => piece('bt:hitch', [-18, -10, 18, 11], (P) => {
  for (const [L, c] of [[[[-13, 4], [-9, -4], [0, -6], [8, -3], [5, 7]], '#83583a'], [[[13, 4], [9, -4], [0, -4.4], [-7, 0], [-4, 8]], '#ab7a50']]) {
    P.stroke(cr(L, false, 8), '#2e1810', 6.4);
    P.stroke(cr(L, false, 8), c, 4.2);
    P.stroke(cr(L.map(([a, b]) => [a - 0.6, b - 1]), false, 8), 'rgba(255,224,176,0.5)', 1.1);
  }
}, { lw: 0 });
export function drawKnottedRoot(ctx, r, cam, time, you) {
  const [x, top, bot] = [r.x - cam.x, r.top - cam.y - 4, r.bottom - cam.y];
  // (someone on it: it gives a little round them)
  const on = you?.rope && Math.abs(you.x - r.x) < 14 && you.y > r.top - 10 && you.y < r.bottom + 60 ? you.y - cam.y : null;
  const X = (y) => {
    const u = clamp((y - top) / (bot - top), 0, 1);
    return x + 2.2 * Math.sin(time * 0.8 + r.x + u * 3) * Math.sin(Math.PI * Math.min(1, u * 1.15)) ** 0.7 * (on == null ? 1 : 0.5) + (on == null ? 0 : 1.6 * Math.sin(time * 7) * Math.max(0, 1 - Math.abs(y - on) / 70));
  };
  ctx.save();
  ctx.lineCap = ctx.lineJoin = 'round';
  const L = (ph, lift = 0) => {
    const o = [];
    for (let y = top; y <= bot; y += 4) o.push([X(y) + 2.5 * Math.sin((y - top) * 0.16 + ph) - lift, y]);
    return o;
  };
  for (const [ph, c] of [[Math.PI, '#83583a'], [0, '#ab7a50']]) {
    stroke(ctx, L(ph), '#2e1810', 6);
    stroke(ctx, L(ph), c, 4);
    stroke(ctx, L(ph, 0.9), 'rgba(255,224,176,0.5)', 1.1);
  }
  for (let y = top + 30, k = 0; y < bot - 10; y += 38, k++) {
    at(ctx, knotPiece(), X(y), y, 0.12 * Math.sin(k * 2.1));
    if (k % 2 === 0) continue;
    const s = k % 4 === 1 ? 1 : -1;
    ctx.save();
    ctx.translate(X(y) + s * 5, y - 1);
    ctx.scale(s, 1);
    at(ctx, sproutLeaf(), 0, 0, -0.2 + 0.12 * Math.sin(time * 1.4 + k), 0.75);
    ctx.restore();
  }
  at(ctx, hitchPiece(), x, r.top - cam.y);
  ctx.restore();
}
