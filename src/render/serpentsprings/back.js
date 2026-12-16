// The far view from the springs, soft and pale so the cliff in front of it reads first, nothing in it outlined: the sky
// with the sun in the steam, Frozen Peak and the pink Candy Volcano; a misty valley with a spring here and there; a
// hillside of white terraces, one turquoise pool running into the next; and close by two stands of bamboo and a rock
// stack or two, half lost in the steam. (layout.js BACK lists the layers.)
import { piece } from '../bossart/kit.js';
import { dot } from '../livekit.js';
import { hash, box, ell, at, leafy, poly, cr, lin, rgba, mixHex, ribbon } from './paint.js';

const NIGHT = ['#20305e', '#3f5488', '#7c80b0'];
const HAZE = '#e6f2ea';
const far = (c, k) => mixHex(c, HAZE, k);
const big = (key, b, build) => {
  // (cut clean at its own box: each one ends behind the next thing in front of it, or below the screen)
  const pc = piece(key, b, (P) => {
    build(P);
    const cut = new Path2D();
    cut.rect(b[0], b[1], b[2] - b[0], b[3] - b[1]);
    for (const it of P.items) it.clip = it.clip ? [cut, ...[it.clip].flat()] : cut;
  }, { lw: 0 });
  pc.plant = false;
  return pc;
};
const mod = (a, n) => ((a % n) + n) % n;
const soften = (k) => k * k * (3 - 2 * k);

// ---------- the two mountains ----------
const peakPiece = () => big('ss:far:peak', [-210, -190, 210, 74], (P) => {
  const l = [[-210, 74], [-164, 34], [-128, 6], [-104, -24], [-78, -50], [-60, -82], [-38, -106], [-24, -134], [-8, -150], [4, -168]];
  const r = [[16, -156], [30, -128], [46, -112], [58, -84], [82, -60], [98, -34], [128, -8], [156, 30], [210, 74]];
  const body = poly([...cr([...l, ...r], false, 4), [210, 80], [-210, 80]]);
  P.detail(body, lin(-60, -160, 70, 74, [[0, far('#c4d4f0', 0.16)], [0.5, far('#b2c3e6', 0.36)], [1, far('#c4d8e2', 0.86)]]));
  // snow down to the shoulders, long in the gullies, blown thin on the ribs between them
  const snow = poly([...cr([[-96, -32], [-78, -50], [-60, -82], [-38, -106], [-24, -134], [-8, -150], [4, -168], [16, -156], [30, -128], [46, -112], [58, -84], [82, -60], [104, -30]], false, 4), ...cr([[104, -30], [92, -40], [80, -10], [72, 2], [66, -34], [54, -62], [46, -30], [34, 18], [27, 36], [24, 2], [14, -46], [6, -70], [0, -34], [-12, 6], [-20, -22], [-28, -58], [-36, -30], [-48, 2], [-54, -24], [-64, -52], [-74, -32], [-84, -26], [-96, -32]], false, 4)]);
  P.detail(snow, lin(-60, -150, 60, 10, [[0, '#ffffff'], [0.52, '#f8faff'], [0.74, rgba('#eef3fd', 0.6)], [1, rgba('#e2ebfa', 0)]]), { blur: 3.4, clip: body });
  // the side turned from the sun, and two ridges coming down out of it
  P.detail(poly([...cr([[4, -170], [-2, -130], [16, -96], [6, -58], [30, -20], [22, 26], [44, 80]], false, 5), [230, 80], [120, -60], [40, -170]]), rgba('#9db0dc', 0.42), { clip: body, blur: 3 });
  for (const q of [[[-38, -106], [-30, -70], [-46, -34], [-34, 10], [-56, 70]], [[58, -84], [62, -50], [84, -20], [84, 20], [110, 70]]]) P.detail(poly(ribbon(q, (u) => 3 + u * 26, { n: 6 })), rgba('#a6b8e0', 0.32), { clip: body, blur: 4 });
  P.detail(box(-220, -6, 220, 80), lin(0, -10, 0, 74, [[0, rgba(HAZE, 0)], [1, rgba(HAZE, 0.9)]]), { clip: body });
});
const VOLC = { x: 312, y: 214 };
const volcanoPiece = () => big('ss:far:volcano', [-150, -90, 150, 70], (P) => {
  const b = poly([...cr([[-150, 70], [-96, 46], [-66, 18], [-48, -14], [-32, -44], [-22, -64], [-12, -68], [2, -64], [14, -70], [24, -62], [36, -38], [52, -10], [72, 20], [104, 48], [150, 70]], false, 5)]);
  P.detail(b, lin(-50, -70, 50, 70, [[0, far('#ffb3cc', 0.16)], [0.5, far('#f9bccf', 0.4)], [1, far('#f3d2da', 0.86)]]));
  P.detail(poly([...cr([[8, -70], [14, -30], [8, 4], [30, 40], [30, 76]], false, 5), [160, 76], [60, -40]]), rgba('#d992b4', 0.28), { clip: b, blur: 4 });
  // paler where the sugar has settled round its mouth, the colour coming through as it goes down
  P.detail(ell(-4, -66, 46, 46), (g) => {
    const q = g.createRadialGradient(-6, -70, 4, -4, -62, 46);
    q.addColorStop(0, 'rgba(255,250,242,0.95)');
    q.addColorStop(0.5, 'rgba(255,240,234,0.6)');
    q.addColorStop(1, 'rgba(255,236,232,0)');
    return q;
  }, { clip: b });
  P.detail(poly(cr([[-21, -64], [-12, -67.6], [2, -63.6], [14, -69], [23, -62], [8, -60], [-8, -61]], true, 4)), rgba('#e59ab4', 0.5), { clip: b, blur: 1 });
  P.detail(box(-160, 0, 160, 80), lin(0, 0, 0, 68, [[0, rgba(HAZE, 0)], [1, rgba(HAZE, 0.9)]]), { clip: b });
});

// ---------- the far valley ----------
const VW = 800;
const VENTS = [[92, 62], [330, 30], [560, 78], [716, 46]]; // where its springs are
const valleyPiece = () => big('ss:far:valley', [-40, -70, VW + 60, 430], (P) => {
  for (let j = 0; j < 4; j++) {
    const top = (x) => -22 + j * 36 + Math.sin(x * 0.0125 + j * 2.1) * 19 + Math.sin(x * 0.031 + j * 1.3) * 7;
    const pts = [];
    for (let x = -40; x <= VW + 60; x += 25) pts.push([x, top(x)]);
    const hill = poly([...cr(pts, false, 4), [VW + 60, 430], [-40, 430]]);
    const c = ['#b4d8cc', '#a3cfb9', '#93c5a9', '#85ba9d'][j];
    P.detail(hill, lin(0, -40 + j * 36, 0, 60 + j * 36, [[0, far(c, 0.56 - j * 0.1)], [1, far(c, 0.94)]]));
    // woods along its back, in drifts that thin out at both ends
    for (let x = -30, k = 0; x < VW + 50; k++) {
      const n = 8 + Math.floor(hash(k, j + 1) * 10);
      // (two rows of crowns, each row one soft shape: the ones behind stand higher and paler)
      for (const row of [1, 0]) {
        const m = new Path2D();
        let y0 = 1e3;
        for (let q = 0, a = x + row * 5; q < n; q++) {
          const e = Math.sin(((q + 0.5) / n) * Math.PI);
          const w = (3.6 + hash(q, k + j * 5 + row * 3) * 5.4 + j * 0.8) * (0.45 + e * 0.75);
          const y = top(a) + 3 - w * 0.5 - row * e * 5;
          m.moveTo(a + w, y);
          m.ellipse(a, y, w, w * (0.8 + hash(k, q + row) * 0.5), 0, 0, Math.PI * 2);
          y0 = Math.min(y0, y - w);
          a += w * 0.95;
        }
        P.detail(m, lin(0, y0, 0, y0 + 24, [[0, far(mixHex(c, '#d8eeb4', 0.4), 0.4 - j * 0.07 + row * 0.16)], [1, far(mixHex(c, '#5f9c8c', 0.2), 0.56 - j * 0.08 + row * 0.16)]]), { blur: 0.5 });
      }
      x += n * 6 + 24 + hash(j, k) * 110;
    }
    // mist lying in the fold under it
    P.detail(poly([...cr(pts.map(([x, y]) => [x, y + 34]), false, 4), [VW + 60, 430], [-40, 430]]), rgba('#f2f8f2', 0.34), { blur: 9 });
  }
  // (a spring lies in the grass, half under its own steam)
  for (const [x, y] of VENTS) {
    const p = poly(cr([[x - 40, y + 2], [x - 22, y - 3], [x - 4, y - 1.6], [x + 16, y - 4.4], [x + 38, y], [x + 24, y + 4], [x + 2, y + 3], [x - 20, y + 6]], true, 5));
    P.detail(p, lin(x - 38, 0, x + 38, 0, [[0, far('#a9e6dc', 0.4)], [0.5, far('#84dcd2', 0.34)], [1, far('#a9e6dc', 0.5)]]), { blur: 0.8 });
  }
});

// ---------- the white terraces ----------
const TW = 1080;
// a whole hillside of them: row under row of shallow pools, every row a few of them side by side, spreading as it comes down
const HILLS = [[170, 6, 15], [560, 92, 13], [930, 30, 15]];
const STEP = 27;
const pools = [];
HILLS.forEach(([hx, top, n], h) => {
  for (let j = 0; j < n; j++) {
    const half = 44 + j * 20 - j * j * 0.35;
    const m = 1 + Math.round(j * 0.34 + hash(j, h) * 0.8);
    const cuts = [-1];
    for (let k = 1; k < m; k++) cuts.push(-1 + (2 * (k + (hash(h + k, j) - 0.5) * 0.6)) / m);
    cuts.push(1);
    for (let k = 0; k < m; k++) {
      const c = (cuts[k] + cuts[k + 1]) / 2;
      pools.push({ x: hx + c * half + (hash(h + 4, j) - 0.5) * 26, y: top + j * STEP + (hash(k, j + h * 9) - 0.5) * 13 + c * c * 9, r: ((cuts[k + 1] - cuts[k]) / 2) * half * 1.1, s: h * 100 + j * 8 + k });
    }
  }
});
pools.sort((a, b) => a.y - b.y);
const terracePiece = () => big('ss:far:terraces', [-200, -20, TW + 220, 560], (P) => {
  for (const { x, y, r, s } of pools) {
    const n = Math.max(2, Math.round(r / 15));
    const lip = [];
    for (let k = 0; k <= n * 2; k++) {
      const u = (k / (n * 2)) * 2 - 1;
      lip.push([x + u * r, y + Math.sqrt(Math.max(0, 1 - u * u)) * 8 + (k % 2 ? 1.6 : 0) + (hash(s, k) - 0.5) * 2]);
    }
    const front = cr(lip, false, 4);
    const d = 34 + hash(s, 1) * 16;
    const body = poly([...front, ...cr([[x + r, y], [x + r * 1.08, y + d * 0.4], [x + r * 1.3, y + d], [x, y + d + 8], [x - r * 1.3, y + d], [x - r * 1.08, y + d * 0.4], [x - r, y]], false, 5)]);
    P.detail(body, lin(0, y, 0, y + d + 6, [[0, '#fffdf8'], [0.4, rgba(far('#f8ede2', 0.2), 0.9)], [1, rgba(far('#e8dad0', 0.4), 0)]]));
    P.detail(poly(ribbon([[x + r * 0.5, y + 8], [x + r * 0.7, y + d * 0.6], [x + r * 0.6, y + d]], () => r * 0.3, { n: 4 })), rgba('#cbb2b2', 0.2), { clip: body, blur: 4 });
    const back = cr([[x + r, y], [x + r * 0.6, y - 2.6], [x, y - 3.6], [x - r * 0.6, y - 2.6], [x - r, y]], false, 5);
    P.detail(poly([...front, ...back]), '#fffefa');
    P.detail(poly([...front.map(([a, c]) => [x + (a - x) * 0.94, y + (c - y) * 0.6 - 0.4]), ...back.map(([a, c]) => [x + (a - x) * 0.94, y + (c - y) * 0.6])]), lin(x - r, 0, x + r, 0, [[0, far('#a8ebe2', 0.24)], [0.5, far('#82dcd8', 0.24)], [1, far('#70c8d2', 0.34)]]));
  }
});

// ---------- close by: rock stacks, and bamboo (its stand is its own piece, so it can lean) ----------
const STACKS = [[-26, 118, 62], [520, 196, 50], [1010, 60, 66]];
const GROVES = [[196, 1], [760, 2]];
const stackPiece = (k) => big(`ss:far:stack:${k}`, [-130, -50, 130, 780], (P) => {
  const w = STACKS[k][2];
  const c = (h, q = 0.36) => far(h, q);
  const l = [];
  const r = [];
  for (let y = 0; y <= 780; y += 52) {
    const g = Math.min(34, y * 0.07);
    l.push([-w - g + Math.sin(y * 0.021 + k * 2) * 9 + (hash(k, y) - 0.5) * 13, y]);
    r.push([w + g + Math.sin(y * 0.018 + k) * 10 + (hash(y, k) - 0.5) * 13, y]);
  }
  const b = poly([...cr([...l.slice().reverse(), [-w * 0.6, -16], [0, -22], [w * 0.6, -14], ...r], false, 5)]);
  P.detail(b, lin(-w, 0, w, 0, [[0, c('#fdf3e8', 0.2)], [0.5, c('#efe0d2')], [1, c('#d8c4bc')]]));
  // great worn slabs, leaning: lit faces and the clefts between them
  for (let q = 0; q < 8; q++) {
    const y = 20 + q * 92 + hash(q, k) * 30;
    const x = (hash(k + 3, q) - 0.5) * w;
    P.detail(poly(ribbon([[x - 8, y - 20], [x + 6, y + 34], [x - 2, y + 96]], (u) => 5 + Math.sin(u * Math.PI) * 14, { n: 6 })), rgba('#bfa6a6', 0.26), { clip: b, blur: 5 });
    P.detail(poly(ribbon([[x - 30, y - 14], [x - 18, y + 36], [x - 26, y + 90]], (u) => 4 + Math.sin(u * Math.PI) * 18, { n: 6 })), rgba('#ffffff', 0.5), { clip: b, blur: 5 });
  }
  // what grows on its head, hanging over the edge
  const green = [[-w * 0.7, 2, w * 0.5, 17], [w * 0.62, 4, w * 0.48, 16], [-w * 0.1, -14, w * 0.62, 20], [w * 0.3, -2, w * 0.4, 14], [-w * 0.86, 22, w * 0.24, 16]];
  for (const [i, [x, y, a, d]] of green.entries()) {
    const m = leafy(x, y, a, d, k * 5 + i, 8);
    P.detail(m, lin(x - a, y - d, x + a * 0.4, y + d, [[0, c('#cfe8b0', 0.26)], [0.5, c('#a3cf9e', 0.3)], [1, c('#7fb696', 0.34)]]));
    P.detail(leafy(x - a * 0.3, y - d * 0.36, a * 0.46, d * 0.34, i + 3, 6), rgba('#eaf6cc', 0.4), { clip: m, blur: 2 });
  }
});
const grovePiece = (k) => big(`ss:far:grove:${k}`, [-110, -190, 130, 620], (P) => {
  const c = (h, q = 0.46) => far(h, q);
  const stems = [[-58, -30, 5], [-30, -96, 6.4], [-6, -140, 7.4], [22, -70, 6], [52, -112, 6.6], [78, -10, 5]];
  for (const [x, t, w] of stems) {
    const lean = (x - 8) * 0.22;
    const line = [[x, 620], [x + lean * 0.3, 300], [x + lean * 0.8, t + 120], [x + lean * 1.5, t]];
    const s = poly(ribbon(line, (u) => w * (1 - u * 0.4), { n: 12 }));
    P.detail(s, lin(x - w, 0, x + w * 2, 0, [[0, c('#dcebb2')], [0.5, c('#b4d49c')], [1, c('#8fba92')]]));
    for (let y = t + 60; y < 600; y += 58) P.detail(ell(x + lean * 0.7, y, w * 0.8, 1.2), rgba('#f5fbe0', 0.7), { clip: s });
  }
  // leaves: loose hanging tufts, thick near the tips, only a few lower down, no two alike
  for (const [i, [x, t]] of stems.entries()) for (let q = 0; q < 6; q++) {
    const y = t + 2 + q * q * 5 + q * 13 + hash(i, q) * 10;
    const sx = x + (x - 8) * 0.22 * (1.45 - (y - t) * 0.0022);
    const d = hash(q, i + 3) > 0.5 ? 1 : -1;
    const n = 3 + Math.floor(hash(i + 7, q) * 4);
    for (let k = 0; k < n; k++) {
      const a = 0.35 + k * 0.28 + hash(k, i * 7 + q) * 0.3;
      const l = 17 + hash(k + 2, i * 5 + q) * 16;
      const side = k % 4 === 3 ? -d : d;
      P.detail(poly(ribbon([[sx, y], [sx + side * Math.cos(a) * l * 0.5, y + Math.sin(a) * l * 0.42], [sx + side * Math.cos(a) * l * 0.94, y + Math.sin(a) * l + 4]], (u) => 0.5 + 3.5 * Math.sin(Math.PI * Math.min(1, u * 0.86 + 0.08)), { n: 5 })), c(['#b9dcae', '#9fcda4', '#cde7b6', '#8dc29c'][(k + i + q) % 4], 0.42));
    }
  }
});

// a soft cloud of steam that can stand on its own
export const puffPiece = (k) => big(`ss:far:puff:${k}`, [-70, -34, 70, 34], (P) => {
  const c = [[-47, 12, 14], [-31, 4, 21], [-11, -3, 29], [12, 0, 27], [31, 5, 21], [47, 11, 14], [-20, 13, 19], [3, 12, 20], [23, 14, 18]];
  for (const [x0, y, a] of c) P.detail(ell(x0 + (hash(k, x0) - 0.5) * 12, y, a), (g) => {
    const x = x0 + (hash(k, x0) - 0.5) * 12;
    const q = g.createRadialGradient(x, y, 0, x, y, a);
    q.addColorStop(0, 'rgba(255,255,255,0.46)');
    q.addColorStop(0.45, 'rgba(255,255,255,0.27)');
    q.addColorStop(0.8, 'rgba(255,255,255,0.06)');
    q.addColorStop(1, 'rgba(255,255,255,0)');
    return q;
  });
});
const puffAt = (ctx, k, x, y, s, a, turn = 0) => {
  if (a < 0.02) return;
  ctx.save();
  ctx.globalAlpha *= a;
  ctx.translate(x, y);
  if (turn) ctx.rotate(turn);
  ctx.scale(s, s);
  at(ctx, puffPiece(k), 0, 0);
  ctx.restore();
};

// a soap bubble: a film you can just see, thicker toward its edge, one soft window of light in it
const bubblePiece = () => big('ss:bubble', [-11, -11, 11, 11], (P) => {
  const b = ell(0, 0, 10);
  P.detail(b, (g) => {
    const q = g.createRadialGradient(-2, -2, 3, 0, 0, 10);
    q.addColorStop(0, 'rgba(255,255,255,0.1)');
    q.addColorStop(0.7, 'rgba(236,250,255,0.24)');
    q.addColorStop(1, 'rgba(255,255,255,0.78)');
    return q;
  });
  P.detail(ell(3, 5.4, 6, 3, -0.5), rgba('#ffc9dc', 0.5), { clip: b, blur: 1.6 });
  P.detail(ell(-6, 3, 3, 5, 0.3), rgba('#b7eee6', 0.5), { clip: b, blur: 1.6 });
  P.detail(ell(-3.8, -4.4, 2.6, 1.6, -0.7), rgba('#ffffff', 0.95));
});
export function bubble(ctx, x, y, r, a = 1) {
  if (a < 0.02 || r < 0.4) return;
  ctx.save();
  ctx.globalAlpha *= Math.min(1, a);
  ctx.translate(x, y);
  ctx.scale(r / 10, r / 10);
  at(ctx, bubblePiece(), 0, 0);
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
  // the sun, no edge to it, only where the steam is brightest; or the moon
  const sx = 148;
  const sy = 92 + (1 - k) * 24;
  const breath = 1 + 0.04 * Math.sin(time * 0.5);
  const h = ctx.createRadialGradient(sx, sy, 2, sx, sy, 190 * breath);
  h.addColorStop(0, night > 0.5 ? 'rgba(240,246,255,0.75)' : 'rgba(255,253,240,1)');
  h.addColorStop(0.1, night > 0.5 ? 'rgba(226,236,255,0.4)' : 'rgba(255,251,232,0.92)');
  h.addColorStop(0.24, night > 0.5 ? 'rgba(206,222,255,0.18)' : 'rgba(255,244,214,0.5)');
  h.addColorStop(1, 'rgba(255,240,210,0)');
  ctx.fillStyle = h;
  ctx.fillRect(0, 0, width, height);
  if (night > 0.2) {
    for (let i = 0; i < 26; i++) {
      const a = (night - 0.2) * (0.5 + 0.5 * Math.sin(time * (0.7 + hash(i, 4)) + i * 2));
      const r = 0.6 + hash(i, 3) * 0.7;
      dot(ctx, hash(i, 1) * width, hash(i, 2) * 190, r * 2.6, r * 2.6, `rgba(255,255,255,${a * 0.2})`);
      dot(ctx, hash(i, 1) * width, hash(i, 2) * 190, r, r, `rgba(255,255,255,${a})`);
    }
    dot(ctx, sx, sy, 15, 15, `rgba(250,250,255,${night})`);
    dot(ctx, sx + 5, sy - 2, 4, 3.4, `rgba(206,216,240,${night * 0.7})`);
    dot(ctx, sx - 5, sy + 5, 3, 2.4, `rgba(206,216,240,${night * 0.7})`);
  }
  const my = (1 - k) * 74;
  at(ctx, peakPiece(), 560, 196 + my);
  at(ctx, volcanoPiece(), VOLC.x, VOLC.y + my);
  // its sugar steam: one pink puff after another, swelling as they climb
  for (let i = 0; i < 5; i++) {
    const u = mod(time * 0.045 + i / 5, 1);
    const a = Math.sin(u * Math.PI) * 0.5;
    const r = 5 + u * 15;
    const x = VOLC.x + 1 + Math.sin(u * 3.4 + i) * 7 + u * 16;
    const y = VOLC.y + my - 70 - u * 76;
    const q = ctx.createRadialGradient(x - r * 0.2, y - r * 0.2, 0, x, y, r);
    q.addColorStop(0, `rgba(255,226,236,${a})`);
    q.addColorStop(0.6, `rgba(255,204,222,${a * 0.7})`);
    q.addColorStop(1, 'rgba(255,204,222,0)');
    ctx.fillStyle = q;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  // the valley of springs
  let ox = -cam.x * 0.05 - 20;
  let oy = 244 + (1 - k) * 96;
  at(ctx, valleyPiece(), ox, oy);
  VENTS.forEach(([x, y], i) => {
    const p = time * (0.075 + hash(i, 1) * 0.03) + hash(i, 2);
    for (let j = 8; j >= 0; j--) {
      const u = mod(p + j / 9, 1);
      puffAt(ctx, (i + j) % 3, ox + x + Math.sin(u * 5 + i) * 10 * u + u * u * 34, oy + y - 2 - (1 - (1 - u) ** 1.4) * 150, 0.2 + u * 0.74, Math.min(1, u * 8) * (1 - u) ** 1.2 * thin * (1 - night * 0.4), j * 2.1 + i + u * 0.8);
    }
  });
  // the terraces
  ox = -cam.x * 0.12 - 6;
  oy = 224 + (1 - k) * 214 - 6;
  at(ctx, terracePiece(), ox, oy);
  if (!cold) for (const q of pools) {
    const x = ox + q.x;
    const y = oy + q.y;
    if (x < -q.r || x > width + q.r || y > height + 10) continue;
    // a glint crossing the water
    const v = mod(time * 0.1 + hash(q.s, 5), 1);
    dot(ctx, x - q.r * 0.6 + q.r * 1.2 * v, y + 0.6, 9, 1.1, `rgba(255,255,255,${0.9 * Math.sin(v * Math.PI)})`);
  }
  // close by: the rock stacks, the bamboo leaning as the springs breathe, and the steam they stand in
  ox = -cam.x * 0.24 - 10;
  oy = 120 + (1 - k) * 427;
  if (oy < height + 190) {
    STACKS.forEach(([x, y], i) => { if (ox + x > -140 && ox + x < width + 140) at(ctx, stackPiece(i), ox + x, oy + y); });
    GROVES.forEach(([x, n], i) => {
      if (ox + x < -140 || ox + x > width + 140) return;
      const p = mod(time, 16) - 1 - (x / 1130) * 4;
      const lean = p > 0 && p < 7 ? Math.sin(p * 1.9) * Math.exp(-p * 0.5) * Math.min(1, p) * soften(1 - p / 7) : 0;
      // (bamboo is never quite still: a slow nod under the big one)
      const nod = Math.sin(time * 1.15 + x * 0.01) * 0.13 + Math.sin(time * 0.61 + i) * 0.07;
      ctx.save();
      ctx.translate(ox + x, oy + 620);
      ctx.transform(1, 0, -(lean + nod) * 0.05, 1, 0, 0);
      at(ctx, grovePiece(n), 0, -620, 0, i ? -1 : 1);
      ctx.restore();
    });
  }
  const N = Math.ceil(width / 190) + 2;
  for (let i = 0; i < N; i++) {
    const x = mod(i * 190 + time * 7 - cam.x * 0.3, N * 190) - 150;
    puffAt(ctx, i % 3, x, height - 26 + Math.sin(i * 2.1 + time * 0.2) * 8 + (1 - k) * 30, 2.3, 0.5 * thin * (1 - night * 0.45));
    puffAt(ctx, (i + 1) % 3, mod(i * 190 + 80 - time * 4 - cam.x * 0.18, N * 190) - 150, 226 + Math.sin(i * 3.3 + time * 0.17) * 10 + (1 - k) * 60, 1.7, 0.34 * thin * (1 - night * 0.45));
  }
}
