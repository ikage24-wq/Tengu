// The far view from the springs, soft and pale so the cliff in front of it reads first: the sky with the sun in the
// steam, Frozen Peak and the pink Candy Volcano; a valley with a spring in every fold of it; white terraces of
// turquoise water; and pillars and bamboo close by, half lost in the steam. (layout.js BACK lists the layers.)
import { piece, ribbon } from '../bossart/kit.js';
import { dot, line, star } from '../livekit.js';
import { C, hash, box, at, plank, poly, cr, lin, rgba, mixHex } from './paint.js';

const NIGHT = ['#20305e', '#3f5488', '#7c80b0'];
const HAZE = '#e6f2ea';
const ell = (x, y, a, b) => {
  const p = new Path2D();
  p.ellipse(x, y, a, b, 0, 0, Math.PI * 2);
  return p;
};
const far = (c, k) => mixHex(c, HAZE, k);
const big = (key, b, build) => {
  const pc = piece(key, b, build, { lw: 0 });
  pc.plant = false;
  return pc;
};

// ---------- the two mountains ----------
const peakPiece = () => big('ss:far:peak', [-170, -190, 170, 70], (P) => {
  const body = poly([[-170, 70], [-120, 8], [-84, -38], [-58, -84], ...cr([[-40, -108], [-16, -148], [2, -166], [20, -150], [36, -122]], false, 4), [66, -78], [92, -44], [128, 6], [170, 70]]);
  P.detail(body, lin(-60, -160, 60, 60, [[0, far('#c9dcf4', 0.2)], [0.5, far('#aebfe4', 0.3)], [1, far('#b8cfe0', 0.72)]]));
  const snow = poly([[-74, -58], ...cr([[-40, -108], [-16, -148], [2, -166], [20, -150], [36, -122]], false, 4), [76, -64], ...cr([[62, -60], [50, -78], [38, -52], [24, -70], [12, -36], [-2, -62], [-16, -30], [-30, -62], [-44, -44], [-56, -66]], false, 5)]);
  P.detail(snow, lin(-50, -150, 50, -30, [[0, '#ffffff'], [0.55, '#f2f7ff'], [1, '#c9d8f2']]));
  P.detail(poly([[2, -166], [20, -150], [36, -122], [76, -64], [60, -62], [30, -96], [10, -130]]), rgba('#a6b9e4', 0.5), { clip: snow });
});
const VOLC = { x: 452, y: 196 };
const volcanoPiece = () => big('ss:far:volcano', [-132, -100, 132, 70], (P) => {
  const b = poly(cr([[-118, 60], [-70, 22], [-40, -24], [-24, -62], [-14, -70], [14, -70], [24, -62], [42, -22], [72, 24], [118, 60]], true, 5));
  P.detail(b, lin(0, -70, 0, 60, [[0, far('#ff9ec0', 0.2)], [0.5, far('#f7b6cc', 0.36)], [1, far('#f4ccd6', 0.8)]]));
  P.detail(poly([[-26, -60], ...cr([[-14, -71], [0, -67], [14, -71]], false, 4), [26, -60], ...cr([[22, -40], [14, -52], [8, -26], [-2, -50], [-10, -32], [-18, -50], [-24, -42]], false, 5)]), far('#fff2d0', 0.12));
  P.detail(ell(0, -69, 14, 3), far('#e0708e', 0.2));
});

// ---------- the far valley ----------
const VW = 760;
// (where its springs steam)
const VENTS = [[60, 34], [176, 12], [268, 44], [392, 22], [498, 48], [590, 16], [704, 38]];
const valleyPiece = () => big('ss:far:valley', [-34, -60, VW + 90, 426], (P) => {
  for (let j = 0; j < 4; j++) {
    const c = far(['#a9d4c8', '#9accb8', '#8ec4a8', '#86bda0'][j], 0.62 - j * 0.1);
    const pts = [];
    for (let x = -20; x <= VW + 20; x += 38) pts.push([x, -26 + j * 24 + Math.sin(x * 0.017 + j * 2.3) * (17 - j * 2) + Math.sin(x * 0.041 + j) * 6]);
    P.detail(poly([...cr(pts, false, 5), [VW + 20, 420], [-20, 420]]), lin(0, -30 + j * 24, 0, 90 + j * 24, [[0, c], [1, far('#d4ece0', 0.5)]]));
    // a few woods lying along each fold: one soft scalloped edge each, lit on top
    for (let k = 0; k < 4; k++) {
      const x0 = ((k + 0.15 + hash(j, k) * 0.5) / 4) * VW;
      const w = 50 + hash(k, j + 3) * 70;
      const at0 = (x) => -20 + j * 24 + Math.sin(x * 0.017 + j * 2.3) * (17 - j * 2) + Math.sin(x * 0.041 + j) * 6;
      const top = [];
      for (let q = 0; q <= 6; q++) top.push([x0 + (w * q) / 6, at0(x0 + (w * q) / 6) - Math.sin((q / 6) * Math.PI) * (9 + hash(k, j) * 6) - (q % 2) * 3.4]);
      const wood = poly([...cr(top, false, 5), ...cr([[x0 + w, at0(x0 + w) + 4], [x0 + w / 2, at0(x0 + w / 2) + 9], [x0, at0(x0) + 4]], false, 5)]);
      P.detail(wood, lin(0, at0(x0) - 14, 0, at0(x0) + 10, [[0, far('#a6d2b0', 0.5 - j * 0.1)], [1, far('#7fb69c', 0.56 - j * 0.1)]]));
    }
  }
  for (const [x, y] of VENTS) {
    P.detail(ell(x, y, 17, 4.4), '#fffaf0');
    P.detail(ell(x, y - 0.4, 14, 3), far('#7fdcd0', 0.2));
  }
});

// ---------- the white terraces ----------
const TW = 900;
// a hill of basins: [x, y, half width, depth], the widest at the foot; water runs from each to the one under it
const HILLS = [[120, 8, 8], [470, 4, 9], [790, 16, 8]];
const STEP = 44;
const pools = [];
HILLS.forEach(([hx, top, n], h) => {
  for (let j = 0; j < n; j++) {
    const m = 1 + Math.min(4, Math.floor(j * 0.7));
    const wide = 34 + j * 25;
    for (let k = 0; k < m; k++) {
      const u = m === 1 ? 0 : (k / (m - 1)) * 2 - 1;
      pools.push({ x: hx + u * wide * 0.74 + (hash(j, k + h * 7) - 0.5) * 14, y: top + j * STEP + (hash(k + h, j) - 0.5) * 16, r: (34 + j * 2.4) * (0.86 + hash(h + 2, k + j) * 0.34), s: h * 50 + j * 7 + k });
    }
  }
});
const terracePiece = () => big('ss:far:terraces', [-150, -40, TW + 240, 626], (P) => {
  for (const [hx, top, n] of HILLS) {
    const l = [];
    for (let j = 0; j <= n + 3; j++) l.push([hx - 30 - j * 27 + Math.sin(j * 2 + hx) * 8, top + j * STEP]);
    const r = l.map(([x, y]) => [2 * hx - x + Math.sin(y * 0.05) * 8, y]).reverse();
    P.detail(poly([...cr(l, false, 4), [hx, 620], ...cr(r, false, 4)]), lin(0, top, 0, top + 420, [[0, '#fbf6ee'], [1, far('#eadfd2', 0.5)]]));
  }
  for (const q of pools) {
    const { x, y, r, s } = q;
    const d = r * 0.92;
    const b = poly(cr([[x - r, y], [x - r * 0.9, y + d * 0.4], [x - r * 0.45, y + d * 0.86], [x, y + d], [x + r * 0.45, y + d * 0.84], [x + r * 0.9, y + d * 0.4], [x + r, y]], true, 5));
    P.detail(b, lin(x - r, y, x + r * 0.5, y + d, [[0, '#ffffff'], [0.5, far('#f2e6da', 0.25)], [1, far('#d8c8c2', 0.4)]]));
    for (let k = 0; k < 4; k++) P.stroke([[x + (-0.7 + k * 0.45) * r, y + 4], [x + (-0.6 + k * 0.4) * r, y + d * (0.5 + hash(s, k) * 0.3)]], rgba('#ffffff', 0.8), 2, { clip: b });
    P.detail(ell(x, y, r, 5.6), '#ffffff');
    P.detail(ell(x, y - 0.4, r - 4, 3.8), lin(x - r, 0, x + r, 0, [[0, far('#8fe4dc', 0.2)], [0.6, far('#62cfd2', 0.24)], [1, far('#4fb7c6', 0.3)]]));
  }
});

// ---------- close by: pillars of limestone and bamboo ----------
const NW = 1130;
const PILLARS = [[70, 60, 46], [330, 150, 36], [640, 30, 54], [900, 130, 40], [1080, 70, 48]];
const FOUNT = { x: 212, y: 214 };
const nearPiece = () => big('ss:far:near', [-40, -60, NW + 40, 846], (P) => {
  const c = (h, k = 0.4) => far(h, k);
  // bamboo stands behind the pillars
  for (let k = 0; k < 26; k++) {
    const x = 20 + ((k + hash(k, 1) * 0.8) / 26) * NW;
    const t = 30 + hash(k, 2) * 130;
    const w = 5 + hash(k, 3) * 4;
    const b = box(x - w / 2, t, x + w / 2, 830, 2);
    P.detail(b, lin(x - w / 2, 0, x + w / 2, 0, [[0, c('#cfe0a0')], [0.5, c('#a9cc8e')], [1, c('#86b088')]]));
    for (let y = t + 22; y < 820; y += 40) P.stroke([[x - w / 2, y], [x + w / 2, y]], c('#7ea882', 0.3), 1.4);
    for (let q = 0; q < 5; q++) {
      const s = q % 2 ? 1 : -1;
      const y = t + 4 + q * 17;
      P.detail(poly(ribbon([[x, y], [x + s * 13, y + 2], [x + s * 27, y + 13]], (u) => 5 * Math.sin(Math.PI * (u * 0.84 + 0.12)), { n: 5 })), c(q % 2 ? '#93c294' : '#aed3a0', 0.36));
    }
  }
  for (const [x, t, w] of PILLARS) {
    const l = [];
    const r = [];
    for (let y = t; y <= 840; y += 34) {
      const k = Math.sin(y * 0.031 + x) * 6 + (Math.round((y - t) / 34) % 2 ? 4 : -2) + Math.min(26, (y - t) * 0.06);
      l.push([x - w - k, y]);
      r.push([x + w + Math.sin(y * 0.027 + x * 2) * 6 + Math.min(26, (y - t) * 0.06), y]);
    }
    const b = poly([...cr([[x + w * 0.6, t - 14], [x, t - 20], [x - w * 0.6, t - 13]], false, 4), ...cr(l, false, 4), ...cr(r.reverse(), false, 4)]);
    P.detail(b, lin(x - w, 0, x + w, 0, [[0, c('#fbf0e4', 0.3)], [0.5, c('#ecdccb', 0.34)], [1, c('#cdb6ac', 0.36)]]));
    for (let k = 0; k < 11; k++) P.stroke(cr([[x - w - 30, t + 24 + k * 62], [x, t + 34 + k * 62], [x + w + 30, t + 22 + k * 62]], false, 4), rgba(k % 2 ? '#ffffff' : '#bfa39c', k % 2 ? 0.5 : 0.24), k % 2 ? 3 : 1.6, { clip: b });
    // moss on its head
    P.detail(poly(cr([[x - w - 5, t + 6], [x - w * 0.6, t - 16], [x, t - 23], [x + w * 0.6, t - 17], [x + w + 5, t + 5], [x + w * 0.5, t + 10], [x + 4, t + 4], [x - w * 0.5, t + 12]], true, 5)), lin(0, t - 20, 0, t + 12, [[0, c('#bfe0a6', 0.3)], [1, c('#8fbf92', 0.34)]]));
  }
  // the stand of the bamboo fountain (its spoon is drawn live)
  for (const s of [-9, 9]) plank(P, FOUNT.x + s - 2.4, FOUNT.y - 8, FOUNT.x + s + 2.4, FOUNT.y + 52, { c: ['#dbe3b4', '#b7cb98', '#8fb08c', '#8fb08c'], line: false });
  P.detail(ell(FOUNT.x + 34, FOUNT.y + 50, 34, 8), c('#f3e6d8', 0.2));
  P.detail(ell(FOUNT.x + 34, FOUNT.y + 49, 27, 5), c('#86dcd2', 0.2));
  P.detail(box(FOUNT.x - 22, FOUNT.y + 50, FOUNT.x + 70, 840, 8), lin(FOUNT.x - 20, 0, FOUNT.x + 70, 0, [[0, c('#f6ebde', 0.3)], [1, c('#d2bdb2', 0.36)]]));
});
const spoonPiece = () => big('ss:far:spoon', [-34, -8, 44, 8], (P) => {
  P.detail(poly([[-30, -5], [34, -5], [41, 0], [34, 5], [-30, 5]]), lin(0, -5, 0, 5, [[0, far('#e4ecb4', 0.2)], [0.5, far('#bcd094', 0.24)], [1, far('#8fae80', 0.28)]]));
  for (const x of [-12, 12]) P.stroke([[x, -5], [x, 5]], far('#8fae80', 0.2), 1.6);
});

// a soft cloud of steam that can stand on its own
export const puffPiece = (k) => big(`ss:far:puff:${k}`, [-70, -34, 70, 34], (P) => {
  const c = [[-34, 8, 26, 15], [-8, -4, 32, 22], [26, 4, 30, 18], [46, 12, 20, 11], [-52, 14, 16, 9]];
  for (const [x, y, a, b] of c) P.detail(ell(x + hash(k, x) * 8, y, a, b), (g) => {
    const q = g.createRadialGradient(x, y, 2, x, y, a);
    q.addColorStop(0, 'rgba(255,255,255,0.62)');
    q.addColorStop(1, 'rgba(255,255,255,0)');
    return q;
  });
});
const puffAt = (ctx, k, x, y, s, a) => {
  if (a < 0.02) return;
  ctx.save();
  ctx.globalAlpha *= a;
  ctx.translate(x, y);
  ctx.scale(s, s);
  at(ctx, puffPiece(k), 0, 0);
  ctx.restore();
};
const mod = (a, n) => ((a % n) + n) % n;

// a soap bubble: a film with a rainbow round its edge
export function bubble(ctx, x, y, r, a = 1) {
  ctx.save();
  ctx.globalAlpha *= a;
  dot(ctx, x, y, r, r, 'rgba(255,255,255,0.2)');
  ctx.lineWidth = Math.max(0.8, r * 0.1);
  ctx.strokeStyle = 'rgba(255,255,255,0.8)';
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.stroke();
  for (const [c, a0] of [['255,164,200', 0.2], ['150,226,226', 2.2], ['255,226,150', 4.2]]) {
    ctx.strokeStyle = `rgba(${c},0.75)`;
    ctx.beginPath();
    ctx.arc(x, y, r * 0.88, a0, a0 + 1.5);
    ctx.stroke();
  }
  dot(ctx, x - r * 0.38, y - r * 0.42, r * 0.22, r * 0.14, 'rgba(255,255,255,0.95)', -0.7);
  ctx.restore();
}

export function drawFar(ctx, t, cam, width, height, time, map, L) {
  const night = Math.max(0, Math.min(1, ((map.night ?? 0) - 0.1) / 0.6));
  const k = Math.max(0, Math.min(1, cam.y / Math.max(1, L.H - height))); // 0 up in the snow .. 1 in the yard
  const cold = map.live?.v?.cold ?? false;
  const thin = cold ? 0.35 : 1;
  const s = t?.sky ?? ['#86c9d2', '#cfe9e2', '#ffeeda'];
  const g = ctx.createLinearGradient(0, 0, 0, height);
  [0, 0.5, 1].forEach((u, i) => g.addColorStop(u, mixHex(s[i] ?? '#cfe9e2', NIGHT[i], night * 0.86)));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, width, height);
  // the sun in the haze, or the moon
  const sx = 148;
  const sy = 92 + (1 - k) * 24;
  const breath = 1 + 0.05 * Math.sin(time * 0.5);
  const h = ctx.createRadialGradient(sx, sy, 4, sx, sy, 170 * breath);
  h.addColorStop(0, night > 0.5 ? 'rgba(226,236,255,0.5)' : 'rgba(255,248,220,0.95)');
  h.addColorStop(0.2, night > 0.5 ? 'rgba(206,222,255,0.2)' : 'rgba(255,240,206,0.5)');
  h.addColorStop(1, 'rgba(255,240,210,0)');
  ctx.fillStyle = h;
  ctx.fillRect(0, 0, width, height);
  if (night > 0.2) {
    for (let i = 0; i < 26; i++) star(ctx, hash(i, 1) * width, hash(i, 2) * 190, 1.2 + hash(i, 3) * 1.5, (night - 0.2) * (0.5 + 0.5 * Math.sin(time * (0.7 + hash(i, 4)) + i * 2)));
    dot(ctx, sx, sy, 15, 15, `rgba(250,250,255,${night})`);
    dot(ctx, sx + 5, sy - 2, 4, 3.4, `rgba(206,216,240,${night * 0.7})`);
    dot(ctx, sx - 5, sy + 5, 3, 2.4, `rgba(206,216,240,${night * 0.7})`);
  } else dot(ctx, sx, sy, 19, 19, `rgba(255,253,240,${0.9 * (1 - night)})`);
  const my = (1 - k) * 74;
  at(ctx, peakPiece(), 560, 186 + my);
  at(ctx, volcanoPiece(), VOLC.x - 140, VOLC.y + my + 18);
  // its sugar rings, drifting up and widening
  for (let i = 0; i < 3; i++) {
    const u = mod(time * 0.07 + i / 3, 1);
    const a = Math.sin(u * Math.PI) * 0.75;
    ctx.strokeStyle = `rgba(255,190,214,${a})`;
    ctx.lineWidth = 4 - u * 2.4;
    ctx.beginPath();
    ctx.ellipse(VOLC.x - 140 + Math.sin(u * 5 + i) * 6, VOLC.y + my - 54 - u * 74, 8 + u * 22, 2.6 + u * 7, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  // the valley of springs
  let ox = -cam.x * 0.05 - 10;
  let oy = 238 + (1 - k) * 96;
  at(ctx, valleyPiece(), ox, oy);
  VENTS.forEach(([x, y], i) => {
    for (let j = 0; j < 4; j++) {
      const u = mod(time * (0.05 + hash(i, 1) * 0.03) + j / 4 + hash(i, 2), 1);
      puffAt(ctx, (i + j) % 3, ox + x + Math.sin(u * 4 + i) * 6 * u, oy + y - 4 - u * 86, 0.16 + u * 0.4, Math.min(1, u * 5) * (1 - u) * 0.95 * thin);
    }
  });
  // the terraces
  ox = -cam.x * 0.12 - 6;
  oy = 224 + (1 - k) * 214 - 30;
  at(ctx, terracePiece(), ox, oy);
  if (!cold) for (const q of pools) {
    const x = ox + q.x;
    const y = oy + q.y;
    if (x < -60 || x > width + 60 || y > height + 10) continue;
    // a thread of water over its rim, and a glint crossing it
    for (let i = 0; i < 2; i++) {
      const u = mod(time * 0.6 + hash(q.s, i), 1);
      const a = x + (hash(i, q.s) - 0.5) * q.r * 1.2;
      line(ctx, [[a, y + 4 + u * q.r * 0.5], [a, y + 9 + u * q.r * 0.6]], `rgba(255,255,255,${0.85 * Math.sin(u * Math.PI)})`, 1.8);
    }
    const v = mod(time * 0.16 + hash(q.s, 5), 1);
    dot(ctx, x - q.r * 0.7 + q.r * 1.4 * v, y - 0.4, 6, 0.9, `rgba(255,255,255,${0.9 * Math.sin(v * Math.PI)})`);
  }
  // soap bubbles off somebody's bath
  for (let i = 0; i < 6; i++) {
    const u = mod(time * (0.02 + hash(i, 1) * 0.012) + hash(i, 2), 1);
    const x = mod(hash(i, 3) * 800 + time * (5 + i) - cam.x * 0.16, width + 80) - 40;
    bubble(ctx, x + Math.sin(time * 0.7 + i) * 6, 330 - u * 330 + Math.sin(time * 0.9 + i * 2) * 4, 6 + hash(i, 4) * 9, 0.75 * Math.min(1, u * 6, (1 - u) * 6) * (1 - night * 0.4));
  }
  // close by: the pillars, the bamboo, and the steam they stand in
  ox = -cam.x * 0.24 - 10;
  oy = 92 + (1 - k) * 427 - 40;
  if (oy < height + 60) {
    at(ctx, nearPiece(), ox, oy);
    const fx = ox + FOUNT.x;
    const fy = oy + FOUNT.y;
    if (fx > -90 && fx < width + 90 && fy < height + 40) {
      // it fills, tips, empties and knocks back
      const u = mod(time * 0.16, 1);
      const tip = u < 0.72 ? 0 : u < 0.8 ? (u - 0.72) / 0.08 : u < 0.9 ? 1 : (1 - u) / 0.1;
      const e = tip * tip * (3 - 2 * tip);
      line(ctx, [[fx - 22, fy - 60], [fx - 22, fy - 5]], 'rgba(206,246,240,0.8)', 2);
      at(ctx, spoonPiece(), fx, fy, -0.2 + e * 0.6);
      if (e > 0.5) line(ctx, [[fx + 35, fy + 14], [fx + 40, fy + 47]], 'rgba(206,246,240,0.85)', 4 * e);
    }
  }
  const N = Math.ceil(width / 190) + 2;
  for (let i = 0; i < N; i++) {
    const x = mod(i * 190 + time * 7 - cam.x * 0.3, N * 190) - 150;
    puffAt(ctx, i % 3, x, height - 26 + Math.sin(i * 2.1 + time * 0.2) * 8 + (1 - k) * 30, 2.3, 0.5 * thin * (1 - night * 0.45));
    puffAt(ctx, (i + 1) % 3, mod(i * 190 + 80 - time * 4 - cam.x * 0.18, N * 190) - 150, 226 + Math.sin(i * 3.3 + time * 0.17) * 10 + (1 - k) * 60, 1.7, 0.34 * thin * (1 - night * 0.45));
  }
}
export const farPieces = () => [peakPiece(), volcanoPiece(), valleyPiece(), terracePiece(), nearPiece(), spoonPiece()];
