// What lives in the Canopy Door (render/canopydoor/): the owl family and the owlet in its nest, the little things on
// the cut branches (a snail, a rain drip, a moth, buds, a light), the dreams that float up out of the sap well, the sap
// in its veins, and what shows through the gaps in the trunk's wall.
import { phase } from '../phase.js';
import { TAU, cr, poly, ell, rgba, lin, rad, ribbon, piece, clamp, lerp } from '../bossart/kit.js';
import { BARK, MOSS, SAP, TEAL, hash, at, glow } from './paint.js';
import { holePts } from './wall.js';

// ---------- Owls ----------
// (each about its feet; `pal` 0 the mother, 1..3 the owlets)
const PAL = [
  { b: '#b98f78', l: '#f6e4cc', d: '#866253', o: '#4c332e', disc: '#fff2de' },
  { b: '#b3a2c8', l: '#f0e8f8', d: '#83729c', o: '#45385e', disc: '#fbf4ff' },
  { b: '#e6c188', l: '#fff3d6', d: '#b88a52', o: '#6a4628', disc: '#fff9e8' },
  { b: '#d49a8c', l: '#fde6da', d: '#a26a62', o: '#5e3838', disc: '#fff3ec' },
];
const owlBody = (i) => piece(`cd:owlb${i}`, [-14, -23, 14, 4], (P) => {
  const C = PAL[i];
  const b = poly(cr([[-10, -7], [-9, -15], [-4, -20], [4, -20], [9, -15], [10, -7], [7.4, -0.8], [0, 1], [-7.4, -0.8]], true, 6));
  P.add(b, lin(0, -20, 0, 1, [[0, C.b], [1, C.d]]), true, { lw: 1.4 });
  const t = ell(0, -7.4, 6.8, 8.2);
  P.detail(t, lin(0, -15, 0, 1, [[0, C.l], [1, rgba(C.b, 0.9)]]), { clip: b });
  for (let r = 0; r < 3; r++) for (let k = -1; k <= 1; k++) {
    const x = k * 3.8 + (r % 2 ? 1.9 : 0);
    if (Math.abs(x) > 5.4) continue;
    P.stroke(cr([[x - 1.4, -11 + r * 3.6], [x, -9.8 + r * 3.6], [x + 1.4, -11 + r * 3.6]], false, 4), rgba(C.d, 0.62), 0.9, { clip: b });
  }
  for (const s of [-1, 1]) {
    const w = poly(cr([[s * 7.4, -15.4], [s * 11, -10], [s * 10.6, -4], [s * 7.6, 0], [s * 5.8, -5], [s * 6, -11]], true, 5));
    P.add(w, lin(0, -15, 0, 0, [[0, C.b], [1, C.d]]), true, { lw: 1.2 });
    for (let k = 0; k < 3; k++) P.stroke(cr([[s * (6.6 + k * 0.9), -9 + k * 2.6], [s * (8.6 + k * 0.5), -7.2 + k * 2.6], [s * 10.4, -8.4 + k * 2.4]], false, 4), rgba(C.o, 0.35), 0.8, { clip: w });
  }
  for (const s of [-1, 1]) for (const k of [-1.5, 0, 1.5]) P.detail(ell(s * 3.4 + k, 1, 0.9, 1.5), '#f0a850', { stroke: rgba('#8a5020', 0.7), slw: 0.5 });
}, { out: PAL[i].o, lw: 1.4, scale: i ? 1 : 1.9, line: 1 });
const owlHead = (i) => piece(`cd:owlh${i}`, [-14, -15, 14, 12], (P) => {
  const C = PAL[i];
  const h = poly(cr([[-11.4, 1], [-11, -5], [-10.6, -10.6], [-8.6, -11.2], [-5, -8.4], [0, -9], [5, -8.4], [8.6, -11.2], [10.6, -10.6], [11, -5], [11.4, 1], [7.6, 7.6], [0, 9.4], [-7.6, 7.6]], true, 6));
  P.add(h, lin(0, -11, 0, 9, [[0, C.b], [0.6, C.b], [1, C.d]]), true, { lw: 1.4 });
  for (const s of [-1, 1]) P.detail(poly(cr([[s * 10, -10], [s * 9.4, -5.6], [s * 6.4, -7.4]], true, 4)), rgba(C.l, 0.6), { clip: h });
  P.detail(ell(0, -6.8, 3.4, 2.2), rgba(C.d, 0.35), { clip: h, blur: 0.6 });
}, { out: PAL[i].o, lw: 1.4, scale: i ? 1 : 1.9, line: 1 });
// its face, on its own so it can turn: lids 0 shut, 1 half, 2 open
const owlFace = (i, lid) => piece(`cd:owlf${i}${lid}`, [-12, -8, 12, 10], (P) => {
  const C = PAL[i];
  for (const s of [-1, 1]) P.detail(ell(s * 4.5, 0.6, 5.5, 5.9, s * -0.15), C.disc, { stroke: rgba(C.d, 0.5), slw: 0.8 });
  P.detail(ell(0, 1, 2.4, 4.4), C.disc);
  for (const s of [-1, 1]) {
    const x = s * 4.5;
    if (lid === 0) {
      P.stroke(cr([[x - 2.9, 0.2], [x - 1.5, 1.8], [x, 2.3], [x + 1.5, 1.8], [x + 2.9, 0.2]], false, 5), C.o, 1.35);
    } else {
      const e = ell(x, 0.6, 3.2, 3.5);
      P.detail(e, lin(0, -3, 0, 4, [[0, '#3a2440'], [1, '#7a4a5e']]), { stroke: C.o, slw: 0.9 });
      P.detail(ell(x, 2.2, 2, 1.4), rgba('#ffb86a', 0.55), { clip: e, blur: 0.4 });
      P.detail(ell(x - 0.9, -0.8, 1.15, 1.25), '#ffffff', { clip: e });
      P.detail(ell(x + 1.2, 1.7, 0.6, 0.6), 'rgba(255,255,255,0.8)', { clip: e });
      if (lid === 1) {
        const lidS = new Path2D();
        lidS.rect(x - 5, -6, 10, 6.6);
        P.detail(lidS, C.b, { clip: e });
        P.stroke([[x - 3.2, 0.6], [x + 3.2, 0.6]], C.o, 1.1, { clip: e });
      }
    }
    P.detail(ell(s * 7.4, 4, 1.7, 1), 'rgba(255,140,140,0.45)', { blur: 0.4 });
  }
  P.detail(poly(cr([[-1.7, 2.6], [0, 2], [1.7, 2.6], [1, 4.8], [0, 5.8], [-1, 4.8]], true, 4)), '#ffb454', { stroke: '#8a5020', slw: 0.8 });
}, { lw: 0, scale: i ? 1 : 1.9, line: 1 });
const capPiece = (c) => piece(`cd:owlcap${c}`, [-12, -18, 17, 4], (P) => {
  const [a, b, o] = c ? ['#8fb8e8', '#5a82c4', '#34508a'] : ['#b48ae0', '#7c58b4', '#4a3478'];
  const s = poly(cr([[-7.6, 0], [-6, -7], [0, -12.6], [7, -13], [12, -9], [13, -5.4], [9.6, -7], [6.6, -7.4], [7.6, 0], [0, 1.4]], true, 6));
  P.add(s, lin(-6, -12, 8, 2, [[0, a], [1, b]]), true, { lw: 1.2 });
  for (const [x, y] of [[-2.4, -6], [3.4, -9], [8.6, -10], [2, -3]]) P.detail(ell(x, y, 1, 1), 'rgba(255,246,210,0.95)', { clip: s });
  P.add(poly(cr([[-8.6, -1.6], [0, -3], [8.6, -1.6], [9, 1.2], [0, 2.8], [-9, 1.2]], true, 5)), '#fff8ee', true, { lw: 1.1 });
  P.add(ell(13.2, -4, 2.8, 2.8), '#fffaf2', true, { lw: 1.1 });
}, { out: c ? '#34508a' : '#4a3478', lw: 1.2 });
const zzz = (ctx, x, y, s, a) => {
  if (a <= 0.02) return;
  ctx.save();
  ctx.globalAlpha *= a;
  ctx.lineCap = ctx.lineJoin = 'round';
  for (const [c, w] of [['rgba(60,40,70,0.75)', 3.4], ['#fff8e6', 1.6]]) {
    ctx.strokeStyle = c;
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.moveTo(x - s, y - s);
    ctx.lineTo(x + s, y - s);
    ctx.lineTo(x - s, y + s);
    ctx.lineTo(x + s, y + s);
    ctx.stroke();
  }
  ctx.restore();
};
// `wake` 0 fast asleep .. 1 wide awake, looking at `tx`; `cap` a nightcap's colour or null; `sit` hides its feet
export function drawOwl(ctx, x, y, i, time, { wake = 0, tx = x, cap = null, ph = 0, snore = false, flip = 1 } = {}) {
  const K = i ? 1 : 1.9;
  const br = Math.sin(time * 1.7 + ph);
  const blink = (time * 0.29 + ph * 0.37) % 1 < 0.035;
  const lid = wake < 0.2 ? 0 : wake < 0.5 || blink ? (blink && wake > 0.5 ? 0 : 1) : 2;
  const turn = clamp((tx - x) / 80, -1, 1) * clamp(wake * 1.8, 0, 1);
  const nod = (1 - wake) * (0.07 * Math.sin(time * 0.85 + ph) + 0.05 * flip);
  at(ctx, owlBody(i), x, y, 0, 1 - 0.012 * br, 1 + 0.022 * br);
  const hx = x + turn * 1.4 * K;
  const hy = y + (-19.5 - 0.5 * br + (1 - wake) * 1.5) * K;
  ctx.save();
  ctx.translate(hx, hy);
  ctx.rotate(nod + turn * 0.05 + wake * 0.12 * Math.sin(time * 0.7 + ph));
  at(ctx, owlHead(i), 0, 0);
  at(ctx, owlFace(i, lid), turn * 2.9 * K, 0.4 * K, 0, 1 - 0.14 * Math.abs(turn), 1);
  if (cap != null) at(ctx, capPiece(cap), 0.5, -8, -0.08 + 0.03 * Math.sin(time * 1.1 + ph));
  ctx.restore();
  if (snore && wake < 0.2) {
    // a bubble at its beak, swelling with its breath, and small z's
    const s = 2.4 + 1.8 * (0.5 - 0.5 * br);
    ctx.fillStyle = 'rgba(214,240,255,0.42)';
    ctx.strokeStyle = 'rgba(246,252,255,0.9)';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.arc(hx + flip * 4 * K + s * 0.7, hy + 4.5 * K, s, 0, TAU);
    ctx.fill();
    ctx.stroke();
    for (let k = 0; k < 3; k++) {
      const u = (time * 0.2 + k / 3 + ph) % 1;
      zzz(ctx, hx + flip * (10 * K + u * 13) + Math.sin(u * 7) * 2, hy - 6 * K - u * 24, 1.6 + u * 2.2, Math.sin(u * Math.PI) * 0.9);
    }
  }
}

// ---------- What shows through the gaps ----------
const deepPiece = (h) => piece(`cd:deep:far${h.id}`, [-h.rx - 40, -h.ry - 34, h.rx + 40, h.ry + 34], (P) => {
  const [W, H] = [h.rx + 40, h.ry + 34];
  const R = new Path2D();
  R.rect(-W, -H, W * 2, H * 2);
  const C = { deep: ['#3a3c78', '#8a5678', '#e89a52'], spring: ['#1f3a48', '#2c5a54', '#4a7a52'], owls: ['#4a3050', '#7a4a46', '#b8743e'] }[h.id];
  P.detail(R, lin(0, -H, 0, H, [[0, C[0]], [0.55, C[1]], [1, C[2]]]));
  // the far side's fluted wood
  for (let k = 0; k < 13; k++) {
    const x = -W + (k + hash(k + h.x) * 0.7) * ((W * 2) / 12);
    const L = [];
    for (let y = -H; y <= H; y += 20) L.push([x + 7 * Math.sin(y / 50 + k), y]);
    P.band(R, L, 7 + hash(k) * 12, rgba(k % 2 ? '#1c1028' : '#ffcf9a', k % 2 ? 0.2 : 0.08), { blur: 3 });
  }
  if (h.id === 'deep') {
    for (const [pts, w] of [[[[-W, 46], [-70, 22], [0, 30], [70, 8], [W, 14]], 15], [[[-W, -26], [-50, -40], [20, -62], [W, -58]], 10]]) {
      P.band(R, pts, w, rgba('#38203a', 0.85), { n: 10 });
      P.band(R, pts.map(([x, y]) => [x, y - w * 0.36]), 2.2, rgba('#e8a878', 0.5), { n: 10 });
    }
    // the sap's light far below, and small round windows of other rooms, lit
    P.detail(ell(0, H * 0.75, W, 70), rgba('#ffc470', 0.55), { blur: 16 });
    for (const [x, y, r] of [[-64, -34, 7], [-46, -20, 4.6], [48, -18, 8.4], [70, -34, 5], [4, -52, 5.4]]) {
      P.detail(ell(x, y, r * 2.4, r * 2.4), rgba('#ffcf7a', 0.45), { blur: 5 });
      P.detail(ell(x, y, r + 2, r + 2.6), '#4a2a40');
      P.detail(ell(x, y, r, r + 0.6), rad(x - 1, y - 1, r * 1.4, [[0, '#fff4c4'], [1, '#ffb450']]));
      P.stroke([[x, y - r], [x, y + r]], rgba('#6a3c34', 0.8), 1.1);
      P.stroke([[x - r, y], [x + r, y]], rgba('#6a3c34', 0.8), 1.1);
    }
  }
  if (h.id === 'owls') P.detail(ell(20, -10, 96, 56), rgba('#ffcf8a', 0.42), { blur: 18 });
  if (h.id === 'spring') P.detail(ell(0, 12, 70, 34), rgba('#a8f0d0', 0.3), { blur: 14 });
}, { lw: 0 });
const nearPiece = (h) => piece(`cd:deep:mid${h.id}`, [-h.rx - 30, -h.ry - 24, h.rx + 30, h.ry + 24], (P) => {
  const [W, H] = [h.rx + 28, h.ry + 22];
  if (h.id === 'deep') {
    const B = [[-W, 74], [-60, 52], [10, 60], [80, 44], [W, 50]];
    P.band(null, B, 26, '#2a1728', { n: 10 });
    P.band(null, B.map(([x, y]) => [x, y - 10]), 4, rgba('#d89868', 0.65), { n: 10 });
    for (const [x, y, s] of [[-72, 44, 1], [-62, 47, 0.7], [34, 45, 0.9], [46, 42, 1.2]]) smallCap(P, x, y, s);
    for (const [x, l] of [[-96, 48], [-80, 30], [62, 40], [98, 58]]) P.stroke(cr([[x, -H], [x + 4, -H + l * 0.6], [x - 1, -H + l + 16]], false, 6), rgba('#4e6a4e', 0.95), 2.4);
  } else if (h.id === 'spring') {
    // moss banks, stones, a shelf the water falls from, its little pool
    const bank = [[-W, H], [-W, 18], [-64, 10], [-38, 24], [-12, 31], [18, 30], [44, 18], [66, 4], [W, 8], [W, H]];
    P.detail(poly(cr(bank, true, 5)), lin(0, 0, 0, H, [[0, MOSS[1]], [0.4, MOSS[2]], [1, MOSS[4]]]), { stroke: rgba('#1c4236', 0.8), slw: 1.4 });
    P.detail(ell(2, 33, 32, 6.5), lin(0, 27, 0, 40, [[0, '#c8fff2'], [1, '#4ab4ac']]), { stroke: rgba('#1c5a5a', 0.8), slw: 1.3 });
    const rock = poly(cr([[-W, -H], [-40, -H], [-14, -40], [2, -26], [-6, -16], [-30, -14], [-58, -22], [-W, -14]], true, 5));
    P.detail(rock, lin(0, -H, 0, -14, [[0, '#4e5a68'], [1, '#8a98a0']]), { stroke: rgba('#22343c', 0.85), slw: 1.4 });
    P.detail(poly(cr([[-60, -26], [-30, -20], [-2, -26], [4, -30], [-20, -32], [-50, -34]], true, 5)), MOSS[1], { stroke: rgba(MOSS[4], 0.7), slw: 1 });
    for (const [x, y, s] of [[-58, 10, 1.2], [-48, 15, 0.8], [52, 12, 1], [64, 4, 1.4], [42, 20, 0.7]]) smallCap(P, x, y, s);
    for (const [x, y, s] of [[-30, 30, 6], [34, 32, 5], [-22, 33, 4]]) P.detail(ell(x, y, s * 1.3, s * 0.8), lin(0, y - s, 0, y + s, [[0, '#b8c4c0'], [1, '#66787a']]), { stroke: rgba('#2a3c40', 0.7), slw: 1 });
  } else {
    // straw and down heaped at the back, a mobile of feathers hung over it
    P.detail(poly(cr([[-W, H], [-W, 36], [-80, 22], [-30, 34], [20, 26], [76, 34], [W, 24], [W, H]], true, 6)), lin(0, 20, 0, H, [[0, '#e0b070'], [1, '#8a5a34']]), { stroke: rgba('#5a3420', 0.6), slw: 1.3 });
    for (let k = 0; k < 40; k++) {
      const x = -W + hash(k) * W * 2;
      const y = 34 + hash(k + 9) * 24;
      P.stroke([[x, y], [x + 12 + hash(k) * 8, y + (hash(k + 3) - 0.5) * 12]], rgba(k % 2 ? '#fbe0a8' : '#7a4c2a', 0.6), 1.2);
    }
  }
}, { lw: 0 });
function smallCap(P, x, y, s) {
  P.detail(poly(ribbon([[x, y + 2], [x + 0.6, y - 6 * s]], () => 2 * s, { n: 2 })), '#d8fff4');
  P.detail(ell(x, y - 7 * s, 9 * s, 8 * s), rgba(TEAL[1], 0.25), { blur: 3 });
  P.detail(poly(cr([[x - 5 * s, y - 6 * s], [x - 3 * s, y - 10 * s], [x, y - 11 * s], [x + 3 * s, y - 10 * s], [x + 5 * s, y - 6 * s], [x, y - 5.4 * s]], true, 4)), lin(0, y - 11 * s, 0, y - 5 * s, [[0, TEAL[0]], [1, TEAL[2]]]), { stroke: rgba(TEAL[4], 0.7), slw: 0.8 });
}
const perchPiece = () => piece('cd:perch', [-150, -20, 150, 26], (P) => {
  const L = [[-150, 12], [-80, 6], [0, 8], [80, 4], [150, 10]];
  const b = poly(ribbon(L, () => 15, { n: 12 }));
  P.add(b, lin(0, -4, 0, 16, [[0, BARK[0]], [0.4, BARK[1]], [1, BARK[3]]]), true, { lw: 1.6 });
  for (let k = 0; k < 4; k++) P.stroke(cr(L.map(([x, y], i) => [x, y - 4 + k * 3 + Math.sin(i * 2 + k)]), false, 8), rgba(k % 2 ? BARK[0] : BARK[4], 0.4), 1.1, { clip: b });
  for (const [x, a, k] of [[-112, -0.7, 0], [-100, 0.4, 1], [118, -0.4, 1], [106, 0.7, 0]]) P.detail(ell(x, -4, 8, 3.6, a), k ? MOSS[1] : MOSS[2], { stroke: rgba(MOSS[4], 0.8), slw: 1 });
}, { out: BARK[4], lw: 1.6 });
const featherPiece = (v) => piece(`cd:feather${v}`, [-5, -14, 5, 17], (P) => {
  P.stroke([[0, -13], [0, 0]], '#e8d0b0', 0.8);
  const f = poly(cr([[0, -1], [3.2, 3], [3.2, 9], [0.6, 14.6], [-2.8, 10], [-3, 4]], true, 5));
  P.detail(f, lin(0, 0, 0, 15, v ? [[0, '#ffffff'], [1, '#d8b49a']] : [[0, '#f0e4ff'], [1, '#a892c8']]), { stroke: rgba('#6a4c5a', 0.7), slw: 0.8 });
  P.stroke([[0, 0], [0.2, 13.6]], 'rgba(255,255,255,0.75)', 0.8, { clip: f });
}, { lw: 0 });
export function drawDeep(ctx, h, cam, width, height, time, S, you) {
  ctx.save();
  ctx.translate(h.x, h.y);
  ctx.clip(poly(holePts(h, 2)));
  // (farther things slide less as you walk by)
  const px = clamp((cam.x + width / 2 - h.x) * 0.07, -26, 26);
  const py = clamp((cam.y + height / 2 - h.y) * 0.05, -16, 16);
  at(ctx, deepPiece(h), px, py);
  if (h.id === 'deep') {
    for (let k = 0; k < 9; k++) {
      const u = (time * (0.02 + 0.012 * hash(k)) + hash(k + 4)) % 1;
      const r = 3 + hash(k + 8) * 5;
      const x = -90 + hash(k) * 180 + Math.sin(time * 0.4 + k) * 7 + px * 0.8;
      const y = 90 - u * 190;
      glow(ctx, x, y, r * 3, '#ffce8a', 0.34 * Math.sin(u * Math.PI));
      ctx.strokeStyle = `rgba(255,236,206,${0.6 * Math.sin(u * Math.PI)})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, TAU);
      ctx.stroke();
    }
    // now and then an owl glides across, far off
    const g = (time * 0.055) % 1;
    if (g < 0.34) {
      const u = g / 0.34;
      const x = lerp(-150, 150, u);
      const y = -22 + 16 * Math.sin(u * 3.4);
      const f = Math.sin(time * 5) * (u > 0.35 && u < 0.75 ? 0.25 : 1);
      ctx.fillStyle = 'rgba(34,22,48,0.85)';
      ctx.beginPath();
      ctx.ellipse(x, y, 7, 4.2, 0, 0, TAU);
      ctx.ellipse(x + 6.5, y - 1.5, 3.8, 3.6, 0, 0, TAU);
      ctx.fill();
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(x + 4, y - 1);
        ctx.quadraticCurveTo(x + s * 4, y - 11 * f - 4, x - 5 + s * 12, y - 8 * f);
        ctx.quadraticCurveTo(x - 1 + s * 4, y - 1 * f, x - 5, y + 1);
        ctx.fill();
      }
    }
  }
  at(ctx, nearPiece(h), px * 0.45, py * 0.4);
  if (h.id === 'spring') {
    const [ox, oy] = [px * 0.45, py * 0.4];
    // the trickle, its splash, rings on the pool, small lights over the moss
    ctx.lineCap = 'round';
    const L = cr([[-3 + ox, -27 + oy], [3 + ox, -20 + oy], [5 + ox, 0 + oy], [5 + ox, 31 + oy]], false, 6);
    for (const [c, w, d, sp] of [['rgba(150,232,230,0.75)', 4.6, [], 0], ['rgba(240,255,252,0.95)', 1.6, [9, 8], 62], ['rgba(226,255,250,0.7)', 1.2, [5, 12], 84]]) {
      ctx.strokeStyle = c;
      ctx.lineWidth = w;
      ctx.setLineDash(d);
      ctx.lineDashOffset = -time * sp;
      ctx.beginPath();
      L.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      ctx.stroke();
    }
    ctx.setLineDash([]);
    for (let k = 0; k < 3; k++) {
      const u = (time * 0.7 + k / 3) % 1;
      ctx.strokeStyle = `rgba(240,255,252,${0.85 * (1 - u)})`;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.ellipse(5 + ox, 33 + oy, 3 + u * 22, 1 + u * 4, 0, 0, TAU);
      ctx.stroke();
      glow(ctx, 5 + ox + (hash(k) - 0.5) * 14 * u, 30 + oy - 10 * Math.sin(u * Math.PI), 2.4, '#f4fffc', 0.9 * (1 - u));
    }
    for (let k = 0; k < 8; k++) glow(ctx, -66 + hash(k) * 132 + Math.sin(time * 0.6 + k * 2) * 9, 14 - hash(k + 5) * 40 + Math.sin(time * 0.9 + k) * 5, 4, '#d8ffd0', 0.45 + 0.4 * Math.sin(time * 1.7 + k * 2.2));
  }
  if (h.id === 'owls') {
    const tx = you ? you.x - h.x : 0;
    // the feather mobile
    for (let k = 0; k < 4; k++) {
      const a = time * 0.35 + (k / 4) * TAU;
      at(ctx, featherPiece(k % 2), 62 + Math.cos(a) * 24, -38 + Math.sin(a) * 3 + (k % 2) * 5, 0.12 * Math.sin(time * 1.3 + k), 0.8 + 0.25 * Math.sin(a));
    }
    const wake = (i, x) => S.at(`owl${i}`, h.x + x, 790, 150 - i * 12);
    const F = 33;
    at(ctx, perchPiece(), 0, F + 1);
    for (const [i, x, cap, flip] of [[0, -20, null, 1], [1, -74, 1, -1], [2, 26, null, 1], [3, 58, 0, 1]]) {
      const y = F + 3 + (i === 1 ? 1 : 0);
      drawOwl(ctx, x, y, i, time, { wake: wake(i, x), tx, cap, ph: i * 1.9 + 0.4, snore: i === 0 || i === 1, flip });
    }
  }
  ctx.restore();
}

// ---------- The small lives on the cut branches ----------
const snailPiece = () => piece('cd:snail', [-13, -14, 12, 3], (P) => {
  P.add(poly(cr([[-11, 0.6], [-7, -2.4], [3, -3.4], [6.4, -7.6], [9.4, -7.4], [10, -3.4], [7.4, 0.6], [0, 1.2]], true, 6)), lin(0, -8, 0, 1, [[0, '#ffe8c4'], [1, '#e8b48a']]), true, { lw: 1.1 });
  const s = ell(-2.4, -6, 6.4, 6);
  P.add(s, rad(-4, -8, 9, [[0, '#ffd0dc'], [0.6, '#e88ca8'], [1, '#a8587c']]), true, { lw: 1.2 });
  const sp = [];
  for (let i = 0; i <= 26; i++) {
    const a = i * 0.46;
    const r = 5.2 * (1 - i / 29);
    sp.push([-2.4 + Math.cos(a) * r, -6 + Math.sin(a) * r * 0.94]);
  }
  P.stroke(sp, rgba('#8a3e62', 0.75), 1.1, { clip: s });
  P.detail(ell(-5, -9.2, 1.8, 1.1, -0.6), 'rgba(255,255,255,0.75)', { clip: s });
  for (const [x, y] of [[7, -11.4], [10, -11]]) {
    P.stroke([[8.2, -7], [x, y]], '#7a4c42', 1.5);
    P.detail(ell(x, y, 1.1, 1.1), '#4a2c38');
  }
  P.stroke(cr([[7, -4.2], [8, -3.5], [9, -4.2]], false, 4), '#7a3c3c', 0.8);
}, { out: '#6a3c48', lw: 1.1 });
const leafCup = () => piece('cd:leafcup', [-15, -9, 15, 9], (P) => {
  P.add(poly(cr([[-13, -5], [-6, -1.5], [4, -1.5], [12, -5], [9, 3.4], [0, 7], [-9, 3.4]], true, 6)), lin(0, -5, 0, 7, [[0, MOSS[0]], [1, MOSS[2]]]), true, { lw: 1.2 });
  P.stroke(cr([[-9, 0.6], [0, 4], [9, 0]], false, 5), 'rgba(240,255,206,0.8)', 1);
}, { out: MOSS[4], lw: 1.2 });
const wingPiece = () => piece('cd:mothwing', [-2, -13, 15, 10], (P) => {
  const a = poly(cr([[0, -1], [3, -9], [10, -11.4], [13.4, -7], [10.4, -1.6], [4, 0.4]], true, 6));
  const b = poly(cr([[0, 0], [5, -0.6], [9.4, 1], [9, 6], [4.6, 8], [1, 4]], true, 6));
  P.add(b, lin(0, 0, 8, 8, [[0, '#ffe2b4'], [1, '#e89a78']]), true, { lw: 1 });
  P.add(a, lin(0, 0, 12, -10, [[0, '#fff2d4'], [0.6, '#f4c08c'], [1, '#c8746a']]), true, { lw: 1 });
  P.detail(ell(8.6, -6.6, 2, 2), '#7a4a78', { clip: a });
  P.detail(ell(8.2, -7, 0.8, 0.8), '#fffbe8', { clip: a });
  P.detail(ell(5.6, 4, 1.4, 1.4), '#b86a7a', { clip: b });
}, { out: '#6e3e46', lw: 1 });
const budPiece = (open) => piece(`cd:bud${open}`, [-10, -10, 10, 10], (P) => {
  P.detail(ell(0, 3, 5, 2.6), MOSS[2], { stroke: rgba(MOSS[4], 0.8), slw: 0.9 });
  if (!open) P.add(poly(cr([[-2.8, 2], [-2.8, -2.6], [0, -6.6], [2.8, -2.6], [2.8, 2]], true, 5)), lin(0, -7, 0, 2, [[0, '#ffb0c8'], [1, '#ffe2ea']]), true, { lw: 1 });
  else {
    const r = open === 1 ? 3 : 5;
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * TAU - Math.PI / 2;
      P.add(ell(Math.cos(a) * r * 0.8, Math.sin(a) * r * 0.8, r * 0.74, r * 0.54, a), lin(0, -8, 0, 8, [[0, '#fff4f7'], [1, '#ff9fbe']]), true, { lw: 0.9 });
    }
    P.detail(ell(0, 0, r * 0.4, r * 0.4), '#ffd060', { stroke: rgba('#b87828', 0.7), slw: 0.6 });
  }
}, { out: '#a04a6c', lw: 1 });
export function drawRingLife(ctx, R, i, time, S) {
  const e = S.at(`ring${i}`, R.x, Math.round((R.y + 80) / 10) * 10, 110);
  if (i === 0) {
    // the snail, round and round: a lap takes about two minutes
    const a = time * 0.05 - 1.1;
    at(ctx, snailPiece(), R.x + Math.cos(a) * (R.r + 4), R.y + Math.sin(a) * (R.r + 3), a + Math.PI / 2, 1 + 0.05 * Math.sin(time * 2.2), 1 - 0.04 * Math.sin(time * 2.2));
  } else if (i === 1) {
    // rain: a drop falls every second and a half; the sixth tips the leaf
    const T = 1.5;
    const n = Math.floor(time / T);
    const u = (time % T) / T;
    const full = n % 6 === 5;
    const tip = full ? Math.sin(clamp((u - 0.5) / 0.5, 0, 1) * Math.PI) : 0;
    const [cx, cy] = [R.x + R.r * 0.72, R.y + R.r + 4];
    at(ctx, leafCup(), cx, cy, tip * 0.75 + (u > 0.42 && u < 0.7 ? 0.06 * Math.sin(u * 60) : 0));
    const top = R.y - R.r - 6;
    ctx.fillStyle = '#d8f4ff';
    ctx.strokeStyle = 'rgba(74,124,160,0.75)';
    ctx.lineWidth = 0.8;
    const dy = u < 0.14 ? top : u < 0.45 ? top + (cy - 4 - top) * ((u - 0.14) / 0.31) ** 2 : null;
    if (dy != null) {
      const s = Math.min(1, u / 0.14) * 2.6;
      ctx.beginPath();
      ctx.ellipse(cx - 3, dy, s * 0.85, s * 1.25, 0, 0, TAU);
      ctx.fill();
      ctx.stroke();
    } else for (let k = -1; k <= 1; k++) {
      const v = (u - 0.45) / 0.3;
      if (v < 1) glow(ctx, cx - 3 + k * 9 * v, cy - 5 - 9 * Math.sin(v * Math.PI) * (k ? 0.7 : 1), 2.6, '#e8faff', 1 - v);
    }
    if (tip > 0.05) for (let k = 0; k < 4; k++) glow(ctx, cx + 12 + k * 1.5, cy + 4 + ((time * 70 + k * 9) % 34), 2.8, '#c8ecff', tip);
  } else if (i === 2) {
    // the moth: up and round in a loop when stirred, then down again
    const f = e * e * (3 - 2 * e);
    const a = time * 1.6;
    const x = R.x + 16 + f * (Math.cos(a) * 34 - 14);
    const y = R.y - R.r + 8 + f * (Math.sin(a * 2) * 10 - 24);
    const w = f > 0.08 ? 0.28 + 0.72 * Math.abs(Math.sin(time * 15)) : 0.62 + 0.36 * Math.sin(time * 1.1);
    for (const s of [-1, 1]) at(ctx, wingPiece(), x, y, 0.1 * s, s * w, 1);
    ctx.fillStyle = '#7a4a48';
    ctx.beginPath();
    ctx.ellipse(x, y - 0.5, 1.6, 5, 0, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = '#7a4a48';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    for (const s of [-1, 1]) {
      ctx.moveTo(x, y - 5);
      ctx.quadraticCurveTo(x + s * 2, y - 9, x + s * 4.4, y - 9.6);
    }
    ctx.stroke();
  } else if (i === 3) {
    // buds round its rim, opening one after another
    for (let k = 0; k < 7; k++) {
      const a = -2.75 + k * 0.4 + (k > 3 ? 0.22 : 0);
      const v = clamp(e * 2.6 - k * 0.2, 0, 1);
      const s = v > 0.66 ? 2 : v > 0.25 ? 1 : 0;
      at(ctx, budPiece(s), R.x + Math.cos(a) * (R.r + 3), R.y + Math.sin(a) * (R.r + 2), a + Math.PI / 2 + 0.06 * Math.sin(time * 1.2 + k), 0.9 + 0.16 * v + 0.02 * Math.sin(time * 2 + k));
    }
  } else {
    // a little light going round it, its glow passing over the wood
    const a = time * 0.7;
    const x = R.x + Math.cos(a) * (R.r + 11);
    const y = R.y + Math.sin(a) * (R.r * 0.5) - 6 + 4 * Math.sin(time * 1.9);
    for (let k = 5; k > 0; k--) {
      const b = a - k * 0.11;
      glow(ctx, R.x + Math.cos(b) * (R.r + 11), R.y + Math.sin(b) * (R.r * 0.5) - 6 + 4 * Math.sin((time - k * 0.16) * 1.9), 5 - k * 0.6, '#ffe89a', 0.42 - k * 0.07);
    }
    glow(ctx, x, y, 26, '#ffe29a', 0.5);
    glow(ctx, x, y, 5, '#fffbe0', 1);
  }
  return e;
}

// ---------- The tree's dreams ----------
// What each bubble holds (about 20 px across): the things she remembers of the day.
const DREAMS = ['cloud', 'sun', 'snail', 'umbrella', 'boat', 'acorn', 'visitor', 'bird'];
const dreamPiece = (k) => piece(`cd:dream${k}`, [-12, -12, 12, 12], (P) => {
  const o = { stroke: 'rgba(96,58,70,0.75)', slw: 0.9 };
  if (k === 'cloud') {
    P.detail(poly(cr([[-7, 1], [-7.4, -2.4], [-3.6, -3.6], [-0.6, -6.4], [3.6, -5], [4.6, -2.4], [7.4, -1.4], [6.6, 1.4], [0, 2]], true, 5)), lin(0, -6, 0, 2, [[0, '#ffffff'], [1, '#c8d8f8']]), o);
    for (const [x, y] of [[-4, 4.6], [0, 6.4], [4, 4.6]]) P.detail(ell(x, y, 0.9, 1.6, 0.2), '#8ac8f4');
  } else if (k === 'sun') {
    for (let i = 0; i < 9; i++) P.detail(ell(Math.cos((i / 9) * TAU) * 7.4, Math.sin((i / 9) * TAU) * 7.4, 1.8, 1, (i / 9) * TAU), '#ffc45a');
    P.detail(ell(0, 0, 5, 5), rad(-1, -2, 7, [[0, '#fff2b0'], [1, '#ffb84a']]), o);
    for (const s of [-1, 1]) P.stroke(cr([[s * 2 - 1, -0.6], [s * 2, 0.3], [s * 2 + 1, -0.6]], false, 3), '#8a4a2a', 0.8);
    P.stroke(cr([[-1, 1.8], [0, 2.5], [1, 1.8]], false, 3), '#8a4a2a', 0.8);
  } else if (k === 'snail') {
    P.detail(poly(cr([[-7, 4.4], [-4, 2.6], [4, 2], [6, -1.6], [8, -1], [7.4, 4], [0, 5]], true, 5)), '#ffe0b8', o);
    P.detail(ell(-1, 0, 4.6, 4.4), rad(-2, -2, 6, [[0, '#ffc8d8'], [1, '#d87a9c']]), o);
    P.stroke(cr([[2, 0], [-1, 2.4], [-3, 0], [-1, -1.6], [0.4, 0]], false, 5), '#a04a70', 0.8);
  } else if (k === 'umbrella') {
    P.stroke(cr([[0, -6], [0, 5], [1.6, 7], [3.4, 5.6]], false, 5), '#8a5a3a', 1.2);
    P.detail(poly(cr([[-8, 0.6], [-6, -4.6], [0, -7], [6, -4.6], [8, 0.6], [4, -0.8], [0, 0.6], [-4, -0.8]], true, 5)), lin(0, -7, 0, 1, [[0, '#ff9ab0'], [1, '#e85e80']]), o);
    P.stroke(cr([[0, -7], [-2.4, -3], [-3.4, -0.6]], false, 4), 'rgba(255,230,236,0.85)', 0.9);
  } else if (k === 'boat') {
    P.detail(poly(cr([[-7.6, 1.4], [0, 2.6], [7.6, 1.4], [4.6, 5.6], [-4.6, 5.6]], true, 5)), lin(0, 1, 0, 6, [[0, '#a8dc78'], [1, '#5a9a4c']]), o);
    P.stroke([[0, 2], [0, -7]], '#8a5a3a', 1.1);
    P.detail(poly(cr([[0.6, -7], [5.4, -1.6], [0.6, 0.2]], true, 4)), '#fff6e4', o);
  } else if (k === 'acorn') {
    P.detail(poly(cr([[-4.2, -1], [-3.6, 3.4], [0, 7], [3.6, 3.4], [4.2, -1]], true, 5)), lin(-4, 0, 4, 0, [[0, '#ffd08a'], [1, '#c8803e']]), o);
    P.detail(poly(cr([[-5.4, -0.6], [-4.4, -4.4], [0, -5.6], [4.4, -4.4], [5.4, -0.6], [0, 0.4]], true, 5)), '#9a6038', o);
    P.stroke([[0, -5.4], [1, -7.6]], '#7a4a2a', 1.4);
  } else if (k === 'visitor') {
    // somebody small, waving: she would like a visitor
    P.detail(poly(cr([[-4, 7], [-3.6, 0.6], [0, -1], [3.6, 0.6], [4, 7]], true, 5)), lin(0, 0, 0, 7, [[0, '#8ab8f0'], [1, '#5a82c8']]), o);
    P.stroke(cr([[3, 1.4], [6, -1.4], [6.4, -4.4]], false, 4), '#ffe0c4', 1.8);
    P.detail(ell(0, -3.6, 3.8, 3.6), '#ffe6cc', o);
    P.detail(poly(cr([[-4.2, -3.6], [-3.4, -7.2], [0, -8], [3.4, -7.2], [4.2, -3.6], [0, -5.2]], true, 5)), '#a86a48', o);
    for (const s of [-1, 1]) P.detail(ell(s * 1.4, -3, 0.5, 0.7), '#5a3040');
  } else {
    P.detail(poly(cr([[-7, 1.6], [-3.4, -2.4], [1.4, -4.6], [5, -3.4], [5.4, 0], [1, 3.4], [-3.4, 3]], true, 5)), lin(0, -5, 0, 3, [[0, '#c8e8ff'], [1, '#7ab0e4']]), o);
    P.detail(poly(cr([[-2, -1.6], [2, -0.8], [0, 2.4], [-5, 3]], true, 4)), '#5a90cc', o);
    P.detail(poly([[5, -2.4], [8, -1.4], [5.2, -0.4]]), '#ffb44a');
    P.detail(ell(3.2, -2, 0.7, 0.8), '#3a3050');
  }
}, { lw: 0 });
const filmPiece = () => piece('cd:film', [-21, -21, 21, 21], (P) => {
  const b = ell(0, 0, 20, 20);
  P.detail(b, rad(0, 0, 20, [[0, 'rgba(255,236,200,0.16)'], [0.7, 'rgba(255,214,160,0.16)'], [0.9, 'rgba(255,220,236,0.4)'], [1, 'rgba(255,250,232,0.85)']]));
  for (const [a0, c] of [[0.5, 'rgba(170,240,255,0.75)'], [1.7, 'rgba(255,190,230,0.75)'], [3.4, 'rgba(206,255,206,0.6)']]) {
    const L = [];
    for (let i = 0; i <= 10; i++) L.push([Math.cos(a0 + i * 0.11) * 17.6, Math.sin(a0 + i * 0.11) * 17.6]);
    P.band(b, L, (u) => 3 * Math.sin(Math.PI * u) + 0.1, c, { blur: 0.8 });
  }
  P.detail(ell(-9, -10.4, 5.4, 2.7, -0.75), 'rgba(255,255,255,0.92)', { blur: 0.4 });
  P.detail(ell(-13.6, -4, 1.5, 1.2), 'rgba(255,255,255,0.9)');
  P.detail(ell(10, 11.4, 3.4, 1.4, -0.75), 'rgba(255,255,255,0.5)', { blur: 0.5 });
}, { lw: 0 });
export function drawDreams(ctx, cam, width, height, time, well, you) {
  for (let i = 0; i < 11; i++) {
    const T = 44 + hash(i) * 22;
    const q = time / T + hash(i + 3);
    const u = q % 1;
    const n = Math.floor(q);
    const y0 = well.y - 6 - u * 1000;
    if (y0 < cam.y - 40 || y0 > cam.y + height + 40) continue;
    const R = (12 + hash(i * 3 + n) * 8) * Math.min(1, u / 0.022);
    const pop = clamp((u - 0.985) / 0.015, 0, 1);
    let x = well.x + (hash(i + n * 5) - 0.5) * 190 * Math.min(1, u * 7) + Math.sin(time * 0.45 + i * 2) * 13;
    let y = y0 + Math.sin(time * 0.8 + i) * 3;
    // it bobs out of the way of whoever comes by
    if (you) {
      const [dx, dy] = [x - you.x, y - (you.y - 18)];
      const d = Math.hypot(dx, dy) || 1;
      if (d < 62) {
        const k = (1 - d / 62) ** 2 * 34;
        x += (dx / d) * k;
        y += (dy / d) * k * 0.6;
      }
    }
    if (pop > 0) {
      for (let k = 0; k < 8; k++) glow(ctx, x + Math.cos((k / 8) * TAU) * (R + pop * 16), y + Math.sin((k / 8) * TAU) * (R + pop * 16), 4, k % 2 ? '#ffe9b8' : '#ffd0e4', 1 - pop);
      continue;
    }
    const w = 1 + 0.045 * Math.sin(time * 2.1 + i * 1.7);
    glow(ctx, x, y, R * 2, '#ffd898', 0.3);
    at(ctx, dreamPiece(DREAMS[(i * 3 + n) % DREAMS.length]), x, y + 0.5, 0.14 * Math.sin(time * 0.9 + i), (R / 20) * 1.32);
    at(ctx, filmPiece(), x, y, 0.2 * Math.sin(time * 0.5 + i), (R / 20) * w, (R / 20) * (2 - w));
  }
}

// ---------- The sap in its veins ----------
const PATHS = new Map();
function veinPath(key, pts) {
  let p = PATHS.get(key);
  if (!p) {
    const L = cr(pts, false, 12).map(([x, y], i) => [x + 2.2 * Math.sin(i * 0.5), y + 1.2 * Math.sin(i * 0.37 + 1)]);
    const path = new Path2D();
    L.forEach(([x, y], i) => (i ? path.lineTo(x, y) : path.moveTo(x, y)));
    const ys = L.map((q) => q[1]);
    const xs = L.map((q) => q[0]);
    const D = [0];
    for (let i = 1; i < L.length; i++) D.push(D[i - 1] + Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1]));
    p = { path, L, D, box: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)] };
    PATHS.set(key, p);
  }
  return p;
}
// `lit` 0..1: how much of its word has been heard (a heard vein runs bright and quick)
export function drawVein(ctx, key, pts, cam, width, height, time, lit, thin = 1) {
  const { path, box, L, D } = veinPath(key, pts);
  if (box[2] < cam.x - 20 || box[0] > cam.x + width + 20 || box[3] < cam.y - 20 || box[1] > cam.y + height + 20) return;
  ctx.lineCap = ctx.lineJoin = 'round';
  const st = (c, w) => {
    ctx.strokeStyle = c;
    ctx.lineWidth = w * thin;
    ctx.stroke(path);
  };
  // the channel in the wood, the sap lying in it
  st('rgba(46,18,14,0.5)', 7.5);
  st('rgba(255,206,140,0.16)', 9.5);
  st('rgba(94,40,16,0.95)', 5.2);
  st(rgba(lit ? SAP[3] : '#b0601e', 0.95), 3.4);
  st(rgba(lit ? SAP[1] : SAP[2], 0.5 + 0.5 * lit), 1.4);
  // and the light going up it, a long breath apart
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const gap = 190 - 70 * lit;
  const len = D[D.length - 1];
  for (let s = (phase(null, `cd:sap${D.length}:${Math.round(len)}`, time, (46 + 60 * lit) / gap) % 1) * gap; s < len; s += gap) {
    let i = 0;
    // (a soft head of light, its tail thinning out behind it)
    for (let k = 9; k >= 0; k--) {
      const d = s - k * 4.2;
      if (d < 0) continue;
      while (i < D.length - 2 && D[i + 1] < d) i++;
      const u = (d - D[i]) / (D[i + 1] - D[i] || 1);
      const x = L[i][0] + (L[i + 1][0] - L[i][0]) * u;
      const y = L[i][1] + (L[i + 1][1] - L[i][1]) * u;
      if (k % 3 === 0) glow(ctx, x, y, (26 - k * 1.6) * thin, '#ff9a3a', 0.26 * (1 - k / 11));
      glow(ctx, x, y, (6.4 - k * 0.42) * thin, '#ffe6a0', 0.85 * (1 - k / 10));
    }
  }
  ctx.restore();
}
