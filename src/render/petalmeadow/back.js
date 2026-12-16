// What stands behind Petal Meadow: no hills, no houses, no sea. You're as small as a bee, so all you see is more
// flowers, taller and taller into a golden mist, and you see them as a bee does: what's near is clear, what's behind it
// soft, and the farthest only pools of colour with the late sun coming through.
import { TAU, piece, cr, poly, ell, lin, rad, rgba, mixHex, ribbon } from '../bossart/kit.js';
import { hazy } from '../farkit.js';
import { hash, both, glow } from './paint.js';
import { BACK } from './layout.js';

// a point on something round seen from the side: turned by `rot`, pressed flat by `sq`
const seenFrom = (x, y, rot, sq) => (a, b) => [x + a * Math.cos(rot) - b * sq * Math.sin(rot), y + a * Math.sin(rot) + b * sq * Math.cos(rot)];

// ---------- the far flowers, each [light, body, shade, stem] ----------
// wide open, its broad petals nicked at their ends, turned a little away
function cosmos(P, x, y, r, C, rot, sq, n = 8) {
  const T = seenFrom(x, y, rot, sq);
  for (const pass of [0, 1]) for (let k = pass; k < n; k += 2) {
    const a = (k / n) * TAU + 0.2;
    const l = r * (0.94 + 0.14 * hash(k + r));
    const q = (u, v) => T((Math.cos(a) * u - Math.sin(a) * v) * l, (Math.sin(a) * u + Math.cos(a) * v) * l);
    const p = poly(cr([q(0.05, -0.04), q(0.4, -0.27), q(0.8, -0.36), q(0.97, -0.22), q(0.94, -0.1), q(1.01, 0), q(0.94, 0.1), q(0.97, 0.22), q(0.8, 0.36), q(0.4, 0.27), q(0.05, 0.04)], true, 5));
    P.detail(p, lin(...q(0, 0), ...q(1, 0), [[0, C[2]], [0.4, pass ? C[1] : mixHex(C[1], C[2], 0.5)], [1, pass ? C[0] : mixHex(C[0], C[1], 0.5)]]));
    P.detail(poly(ribbon([q(0.2, -0.02), q(0.6, -0.1), q(0.9, -0.12)], () => r * 0.05, { n: 4 })), rgba(C[2], 0.28), { clip: p });
  }
  P.detail(ell(x, y, r * 0.23, r * 0.21 * Math.max(0.62, sq), rot), rad(x - r * 0.05, y - r * 0.08, r * 0.28, [[0, '#fff2b4'], [0.6, '#fbcb78'], [1, '#e6a06c']]));
}
// a poppy's cup, the light standing in it
function cup(P, x, y, r, C, rot) {
  const T = seenFrom(x, y, rot, 1);
  const q = (pts) => poly(cr(pts.map(([a, b]) => T(a * r, b * r)), true, 6));
  const down = (a, b, stops) => lin(...T(0, a * r), ...T(0, b * r), stops);
  for (const s of [-1, 1]) P.detail(q([[0, 0.5], [s * 0.7, 0.2], [s * 1.08, -0.44], [s * 0.84, -0.66], [s * 0.5, -0.62], [s * 0.16, -0.5]]), down(-0.7, 0.4, [[0, mixHex(C[0], C[1], 0.35)], [1, C[2]]]));
  P.detail(q([[0, 0.4], [-0.5, 0], [-0.52, -0.6], [-0.22, -0.8], [0.06, -0.74], [0.34, -0.82], [0.56, -0.56], [0.5, 0]]), down(-0.8, 0.3, [[0, C[0]], [0.5, C[1]], [1, C[2]]]));
  P.detail(ell(...T(0, -0.2 * r), r * 0.42, r * 0.13, rot), rgba('#fff0b0', 0.75));
  const l = q([[0.1, 0.66], [-0.62, 0.36], [-1.02, -0.28], [-0.96, -0.42], [-0.62, -0.3], [-0.3, -0.34], [0.02, -0.2], [0.2, 0.2]]);
  const f = q([[-0.1, 0.66], [0.62, 0.36], [1.02, -0.28], [0.98, -0.42], [0.64, -0.32], [0.34, -0.26], [0.06, -0.3], [-0.16, 0]]);
  for (const p of [l, f]) {
    P.detail(p, down(-0.42, 0.66, [[0, C[0]], [0.3, C[1]], [1, C[2]]]));
    P.detail(ell(...T((p === l ? -0.56 : 0.6) * r, 0.02 * r), r * 0.4, r * 0.24, rot + (p === l ? 0.6 : -0.6)), rgba(C[0], 0.55), { clip: p, blur: r * 0.1 });
    P.detail(ell(...T((p === l ? -0.2 : 0.24) * r, 0.56 * r), r * 0.6, r * 0.2, rot), rgba(C[2], 0.5), { clip: p, blur: r * 0.1 });
  }
}
// a tulip still shut, its petals wrapped round each other and their tips just parting
function shut(P, x, y, r, C, rot) {
  const T = seenFrom(x, y, rot, 1);
  const q = (pts) => poly(cr(pts.map(([a, b]) => T(a * r, b * r)), true, 7));
  const fill = (t) => lin(...T(-0.5 * r, -1.6 * r), ...T(0.3 * r, 0.2 * r), [[0, mixHex(C[0], C[1], t)], [0.55, mixHex(C[1], C[2], t)], [1, mixHex(C[2], C[3], 0.25)]]);
  for (const s of [-1, 1]) P.detail(q([[0, 0.1], [s * 0.5, -0.1], [s * 0.78, -0.72], [s * 0.66, -1.3], [s * 0.5, -1.74], [s * 0.2, -1.3], [s * -0.1, -0.6]]), fill(0.3));
  P.detail(q([[0, 0.14], [-0.5, -0.02], [-0.7, -0.6], [-0.46, -1.18], [-0.08, -1.62], [0.3, -1.14], [0.42, -0.56], [0.3, 0]]), fill(0));
  P.detail(ell(...T(-0.28 * r, -0.72 * r), r * 0.18, r * 0.5, rot + 0.08), rgba(C[0], 0.6), { blur: r * 0.1 });
}
// one that hangs its head: its stem's tip hooks over and the cup nods from it
function nod(P, x, y, r, C, side) {
  const [hx, hy] = [x + side * r * 0.95, y + r * 0.1];
  P.stroke(cr([[x, y + 2], [x + side * r * 0.2, y - r * 0.5], [x + side * r * 0.72, y - r * 0.56], [hx, hy - r * 0.1]], false, 7), mixHex(C[3], C[1], 0.3), r * 0.1);
  cup(P, hx + side * r * 0.12, hy + r * 0.5, r * 0.82, C, Math.PI - side * 0.3);
  P.detail(ell(hx, hy - r * 0.02, r * 0.2, r * 0.13, side * 0.3), C[3]);
}
// a wide flat head of tiny white flowers held up on thin ribs
function lace(P, x, y, r, C, rot) {
  const T = seenFrom(x, y, rot, 1);
  for (let k = 0; k < 9; k++) {
    const u = (k + 0.5) / 4.5 - 1;
    const [ex, ey] = T(u * r * 1.05, -r * (0.82 - 0.42 * u * u));
    P.stroke(cr([[x, y], T(u * r * 0.62, -r * 0.36), [ex, ey]], false, 5), mixHex(C[3], C[0], 0.3), r * 0.045);
    P.detail(ell(ex, ey + r * 0.06, r * 0.25, r * 0.17), C[1]);
    for (let j = 0; j < 11; j++) {
      const a = j * 2.4;
      const d = Math.sqrt(j / 11) * r * 0.22;
      P.detail(ell(ex + Math.cos(a) * d * 1.1, ey + Math.sin(a) * d * 0.8 - r * 0.02, r * 0.066, r * 0.056), j % 4 ? C[0] : mixHex(C[0], C[2], 0.4));
    }
  }
}
const KIND = { cosmos: (P, x, y, r, C, s) => cosmos(P, x, y, r, C, (hash(s) - 0.5) * 0.9, 0.55 + 0.4 * hash(s + 3)), cup: (P, x, y, r, C, s) => cup(P, x, y, r * 1.05, C, (hash(s) - 0.5) * 0.4), shut: (P, x, y, r, C, s) => shut(P, x, y, r * 0.95, C, (hash(s) - 0.5) * 0.3), nod: (P, x, y, r, C, s) => nod(P, x, y, r, C, hash(s) > 0.5 ? 1 : -1), lace: (P, x, y, r, C, s) => lace(P, x, y, r * 1.1, C, (hash(s) - 0.5) * 0.3) };
const ORDER = ['cosmos', 'cup', 'lace', 'shut', 'cosmos', 'nod', 'cup', 'cosmos'];
// one far flower on its long bending stem, two blades of leaf off its foot
function far(P, x, base, h, r, kind, C, s) {
  const lean = (hash(s + 11) - 0.5) * h * 0.34;
  const line = cr([[x, base], [x + lean * 0.1, base - h * 0.4], [x + lean * 0.5, base - h * 0.78], [x + lean, base - h]], false, 8);
  for (const [side, u] of [[-1, 0.62], [1, 0.46]]) {
    const l = h * u * (0.7 + 0.5 * hash(s + side * 3));
    P.detail(poly(ribbon(cr([[x, base], [x + side * l * 0.16, base - l * 0.62], [x + side * l * 0.46, base - l * 0.92], [x + side * l * 0.78, base - l * 0.78]], false, 8), (v) => r * 0.3 * Math.sin(Math.PI * Math.min(1, v * 0.86 + 0.14)) ** 0.8 + 0.4, { n: 1 })), lin(0, base - l, 0, base, [[0, mixHex(C[3], C[0], 0.5)], [1, C[3]]]));
  }
  P.detail(poly(ribbon(line, (u) => r * (0.17 - 0.07 * u), { n: 1 })), lin(0, base - h, 0, base, [[0, mixHex(C[3], C[1], 0.35)], [1, C[3]]]));
  KIND[kind](P, x + lean, base - h, r, C, s);
}
const MIST = [
  ['#fff8e6', '#ffe9c8', '#fbd2ac', '#f1deb0'],
  ['#fff4ee', '#ffdcd2', '#f8c2bc', '#efdcb4'],
  ['#fff8f4', '#f4dcec', '#e2c2de', '#eedcb8'],
];
const WARM = [
  ['#fff0dc', '#ffc8ac', '#f4a094', '#c2c894'],
  ['#fff2f0', '#ffc2cc', '#ee9cb8', '#bcc898'],
  ['#fffae0', '#ffe2a4', '#f6ba84', '#c6cc90'],
  ['#fbf4ff', '#e0ccf4', '#bca4dc', '#b8c4a0'],
];
// (they stand in loose groups with light between them, never in a row; each layer is one long strip, `w` px of it, its
// foot at y 0, drawn at its own slide)
const grove = (P, w, gap, base, [h0, h1], [r0, r1], cols, seed) => {
  for (let k = -1; k * gap < w + gap; k++) {
    const n = 2 + Math.floor(hash(k * 3.7 + seed) * 2.6);
    for (let j = 0; j < n; j++) {
      const s = seed + k * 13.1 + j * 5.3;
      const x = k * gap + gap * (0.16 + (j / n) * 0.62) + (hash(s) - 0.5) * gap * 0.2;
      // (the middle one tallest)
      const tall = 1 - 0.42 * Math.abs((j + 0.5) / n - 0.5) * 2;
      far(P, x, base, (h0 + (h1 - h0) * hash(s + 2)) * tall, r0 + (r1 - r0) * hash(s + 4), ORDER[Math.floor(hash(s + 6) * ORDER.length)], cols[(k + j + cols.length * 2) % cols.length], s);
    }
  }
};
// pools of colour: flowers so far off and so out of focus they're only light
const poolRow = (w) => piece(`pm:row:pool:${w}`, [0, -520, w, 60], (P) => hazy(P, [0, -520, w, 60], 13, (Q) => {
  for (let k = 0; k * 58 < w + 80; k++) {
    const r = 34 + 56 * hash(k * 2.9 + 1);
    Q.detail(ell(k * 58 + 30 * hash(k), -30 - 420 * hash(k * 5.1 + 7), r, r * 0.86), rgba(['#ffd4bc', '#ffe6b4', '#f8c4cc', '#e8ccec', '#fff0cc', '#ffcaa8'][k % 6], 0.7));
  }
}), { lw: 0.01 });
const farRow = (w) => piece(`pm:row:far:${w}`, [0, -520, w, 60], (P) => {
  hazy(P, [0, -520, w, 60], 2.8, (Q) => grove(Q, w, 196, 60, [210, 500], [26, 48], MIST, 3));
  P.detail(poly([[0, -190], [w, -190], [w, 60], [0, 60]]), lin(0, -190, 0, 60, [[0, rgba('#ffe6bc', 0)], [1, rgba('#ffe2b8', 0.95)]]));
}, { lw: 0.01 });
const nearRow = (w) => piece(`pm:row:mid:${w}`, [0, -520, w, 70], (P) => {
  hazy(P, [0, -520, w, 70], 1.15, (Q) => grove(Q, w, 330, 70, [170, 400], [34, 60], WARM, 41));
  P.detail(poly([[0, -160], [w, -160], [w, 70], [0, 70]]), lin(0, -160, 0, 70, [[0, rgba('#ffdcb0', 0)], [0.7, rgba('#ffd4ac', 0.8)], [1, rgba('#ffd0ac', 1)]]));
}, { lw: 0.01 });
// the tall grass just behind the path: tufts bowing over, the mist lying in their feet
const GRASS = [['#f2eaa8', '#ccd288', '#a4bc84'], ['#faecae', '#dcd892', '#b4c488'], ['#e4ecb0', '#b8cc90', '#94b48c']];
const grassRow = (w) => piece(`pm:row:near:${w}`, [0, -210, w, 90], (P) => {
  hazy(P, [0, -210, w, 90], 0.55, (Q) => {
    for (let t = 0; t * 64 < w + 90; t++) {
      const cx = t * 64 + 34 * hash(t * 3.3);
      const tall = 64 + 120 * hash(t * 1.9 + 4) * (0.55 + 0.45 * Math.sin(t * 0.8));
      const n = 7 + Math.floor(hash(t) * 5);
      for (let k = 0; k < n; k++) {
        const u = (k + 0.5) / n - 0.5;
        const s = t * 17 + k * 3.1;
        const h = tall * (1 - 0.9 * u * u) * (0.75 + 0.4 * hash(s));
        const lean = u * 120 + (hash(s + 1) - 0.5) * 40;
        const C = GRASS[Math.floor(hash(s + 2) * 3)];
        // (each rises, bends, and lets its tip hang)
        Q.detail(poly(ribbon(cr([[cx + u * 60, 90], [cx + u * 60 + lean * 0.1, -h * 0.3], [cx + u * 60 + lean * 0.42, -h * 0.82], [cx + u * 60 + lean, -h * (1.02 - 0.1 * Math.abs(u))]], false, 9), (v) => 7.4 * (1 - v) ** 0.7 * (0.7 + 0.6 * Math.sin(Math.PI * Math.min(1, v * 1.5))) + 0.2, { n: 1, caps: false })), lin(0, -h, 0, 40, [[0, C[0]], [0.5, C[1]], [1, C[2]]]));
      }
    }
  });
  P.detail(poly([[0, -100], [w, -100], [w, 90], [0, 90]]), lin(0, -100, 0, 60, [[0, rgba('#ffd0ac', 0)], [0.6, rgba('#fcc4ac', 0.72)], [1, rgba('#f8bcac', 1)]]));
}, { lw: 0.01 });
// the light fanning out from the low sun, no edge to any of it
const rays = () => piece('pm:rays:far', [-460, -460, 460, 460], (P) => hazy(P, [-460, -460, 460, 460], 11, (Q) => {
  for (let k = 0; k < 11; k++) {
    const a = (k / 11) * TAU + 0.5 * hash(k * 3);
    const s = 0.05 + 0.1 * hash(k + 5);
    Q.detail(poly([[Math.cos(a) * 30, Math.sin(a) * 30], [Math.cos(a - s) * 430, Math.sin(a - s) * 430], [Math.cos(a + s) * 430, Math.sin(a + s) * 430]]), rad(0, 0, 430, [[0, rgba('#ffe8b0', 0)], [0.14, rgba('#ffe8b0', 0.3 + 0.2 * hash(k))], [1, rgba('#ffe0a8', 0)]]));
  }
}), { lw: 0.01 });

export function drawPetalBack(ctx, t, cam, width, height, time, layerY, air, map) {
  if (map?.look?.painted !== 'petalmeadow') return;
  const night = map.night ?? 0;
  const day = 1 - night;
  const wind = map.pmWind ? 1 : 0;
  const bottom = Math.max(0, map.height - height);
  const lift = bottom - cam.y;
  const horizon = map.groundY - bottom;
  // the sun, low and huge behind the flowers (or the moon, in the same place)
  const sx = width * 0.66 - cam.x * 0.02;
  const sy = horizon - 130 + lift * 0.03;
  const strip = (row, f, breathe) => {
    const w = Math.ceil((map.width * f + width + 40) / 10) * 10;
    ctx.save();
    ctx.translate(-cam.x * f - 10, horizon + 10 + lift * f * 0.5);
    if (wind) ctx.transform(1, 0, Math.sin(time * 1.1 + f * 9) * 0.03 + 0.03, 1, 0, 0);
    if (breathe) ctx.scale(1, 1 + Math.sin(time * 0.9 + f * 6) * breathe);
    both(ctx, row(w));
    ctx.restore();
  };
  strip(poolRow, BACK[1].f * 0.5, 0);
  glow(ctx, sx, sy, 400, '#fff0c4', 0.9 * day);
  glow(ctx, sx, sy, 130, '#fffdf0', day);
  if (night > 0.02) {
    glow(ctx, sx, sy, 190, '#d8dcff', 0.7 * night);
    ctx.globalAlpha = night;
    ctx.fillStyle = '#f6f4ff';
    ctx.beginPath();
    ctx.arc(sx, sy, 34, 0, TAU);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  strip(farRow, BACK[1].f, 0.003);
  if (day > 0.05) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = day * (0.5 + 0.08 * Math.sin(time * 0.3));
    ctx.translate(sx, sy);
    ctx.rotate(time * 0.01);
    both(ctx, rays());
    ctx.restore();
  }
  strip(nearRow, BACK[2].f, 0.005);
  // motes of light hanging between the stems, near ones big and faint
  for (let k = 0; k < 24; k++) {
    const x = (((hash(k) * 900 - cam.x * 0.3 + (wind ? time * (20 + 20 * hash(k + 2)) : Math.sin(time * 0.3 + k) * 4)) % (width + 40)) + width + 40) % (width + 40) - 20;
    const y = ((hash(k + 40) * height + time * 3) % (height + 20)) - 10;
    const big = k % 4 === 0;
    const a = (0.35 + 0.35 * Math.sin(time * 0.8 + k * 2)) * (0.3 + 0.7 * day);
    glow(ctx, x, y, big ? 13 + 8 * hash(k + 8) : 3 + 2.4 * hash(k + 8), '#fffbe0', big ? a * 0.4 : a);
  }
  strip(grassRow, BACK[3].f, 0);
  if (night > 0.02) {
    ctx.fillStyle = `rgba(44,34,100,${0.5 * night})`;
    ctx.fillRect(0, 0, width, height);
    // fireflies in the grass
    for (let k = 0; k < 16; k++) {
      const x = (((hash(k + 3) * 1200 - cam.x * 0.5 + Math.sin(time * 0.5 + k) * 18) % (width + 40)) + width + 40) % (width + 40) - 20;
      const y = horizon - 30 - 130 * hash(k + 60) + lift * 0.25 + Math.sin(time * 0.8 + k * 3) * 8;
      const a = night * Math.max(0, Math.sin(time * 1.2 + k * 2.4)) ** 2;
      glow(ctx, x, y, 11, '#ffe87a', a * 0.8);
      glow(ctx, x, y, 3, '#fffce0', a);
    }
  }
}
