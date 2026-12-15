// Lady Chanterelle's willow trug and her hip pouch (2026-12-15, redrawn in the polish of her; the old one's finds were
// round and glossy like eggs, its basket a barrel of stripes). A woven willow basket, its rim and handle bound in
// strips, and heaped in it what she's named for: golden chanterelles, their caps frilled funnels with ridges running
// down into the stem; with them a fat porcini, a red cap with cream flecks and a little lilac blewit on a few fern
// leaves. Drawn in the trug's own frame (index.js trug: hung from her fist), about its handle's grip.
import { heldMark } from '../bossart/held.js';
import { aboutPivot, bendDraw } from '../bossart/parts.js';
import { mixHex } from '../bossart/kit.js';
import { TAU, L, INK, LW, clamp, rgbaOf, flashed, paint, curve, trace, soft, fine, crease, dot, glow } from './tones.js';

const K = 0.62;
const e2 = (u) => {
  const v = clamp(u, 0, 1);
  return v * v * (3 - 2 * v);
};

// A chanterelle: the frilled rim of its funnel seen a little from above, its ridged outside below. (`h` how far its
// stem runs down, `wob` which frill it has: no two alike.)
export function chanterelle(ctx, a, mode, x, y, r, rot, { h = 1.7, wob = 0, tone = 0 } = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  const rim = [];
  for (let i = 0; i < 16; i++) {
    const t = (i / 16) * TAU;
    const w = 1 + 0.1 * Math.sin(t * 4 + wob) + 0.06 * Math.sin(t * 7 + wob * 2.3);
    // (the front lip rolls down a little)
    rim.push([Math.cos(t) * r * w, Math.sin(t) * r * 0.42 * w + (Math.sin(t) > 0 ? Math.sin(t) * r * 0.1 : 0)]);
  }
  const top = curve([...rim, rim[0]], 4);
  const C = [L.cap[0], L.cap[1], L.cap[2], L.cap[3]].map((c) => mixHex(c, '#b8662a', tone));
  const under = () => trace(ctx, curve([[-r * 0.98, r * 0.04], [-r * 0.62, r * 0.62], [-r * 0.3, r * 1.1], [-r * 0.2, r * h]], 5), curve([[r * 0.2, r * h], [r * 0.3, r * 1.1], [r * 0.62, r * 0.62], [r * 0.98, r * 0.04]], 5));
  under();
  paint(ctx, a, mode, C[2], '#9a5a20', mode === 'line' ? LW : 0);
  trace(ctx, top);
  paint(ctx, a, mode, C[1], '#9a5a20');
  if (mode === 'fill') {
    ctx.save();
    under();
    ctx.clip();
    soft(ctx, [[-r * 0.9, r * 0.2], [-r * 0.3, r * 1.2], [-r * 0.2, r * h]], C[3], r * 0.9, 0.7);
    for (const q of [-0.72, -0.42, -0.12, 0.18, 0.48, 0.78]) crease(ctx, [[q * r, r * 0.2], [q * r * 0.6, r * 0.75], [q * r * 0.22, r * 1.4]], rgbaOf(C[3], 0.75), r * 0.1);
    soft(ctx, [[-r, r * 0.3], [0, r * 0.62], [r, r * 0.3]], '#a4551c', r * 0.4, 0.5);
    ctx.restore();
    ctx.save();
    trace(ctx, top);
    ctx.clip();
    ctx.save();
    ctx.scale(1, 0.46);
    const g = ctx.createRadialGradient(0, -r * 0.1, 0, 0, 0, r * 1.1);
    g.addColorStop(0, flashed(a, mixHex(C[3], '#a4551c', 0.35)));
    g.addColorStop(0.34, flashed(a, C[2]));
    g.addColorStop(0.78, flashed(a, C[1]));
    g.addColorStop(1, flashed(a, C[0]));
    ctx.fillStyle = g;
    ctx.fillRect(-r * 2, -r * 3, r * 4, r * 6);
    ctx.restore();
    soft(ctx, rim.slice(1, 7).map(([px, py]) => [px * 0.92, py * 0.86]), '#fff8d6', r * 0.2, 0.85, 4);
    ctx.restore();
    fine(ctx, top, rgbaOf('#a4601e', 0.85), 0.16);
  }
  ctx.restore();
}
function domed(ctx, a, x, y, r, cols, stemW) {
  // (a plain cap on a pale stem: matt, lit from the upper right, its rim turned under)
  trace(ctx, curve([[x - stemW, y], [x - stemW * 1.25, y + r * 0.7], [x - stemW * 1.1, y + r * 1.5]], 4), curve([[x + stemW * 1.1, y + r * 1.5], [x + stemW * 1.25, y + r * 0.7], [x + stemW, y]], 4));
  ctx.fillStyle = flashed(a, '#f6ecd8');
  ctx.fill();
  soft(ctx, [[x - stemW, y + 0.2], [x - stemW, y + r * 1.4]], '#b8a080', stemW * 1.2, 0.6);
  const cap = () => trace(ctx, curve([[x - r, y + r * 0.1], [x - r * 0.86, y - r * 0.5], [x - r * 0.38, y - r * 0.88], [x + r * 0.2, y - r * 0.9], [x + r * 0.78, y - r * 0.56], [x + r, y + r * 0.08]], 6), curve([[x + r, y + r * 0.08], [x + r * 0.5, y + r * 0.3], [x - r * 0.4, y + r * 0.32], [x - r, y + r * 0.1]], 5));
  cap();
  ctx.fillStyle = flashed(a, cols[1]);
  ctx.fill();
  ctx.save();
  cap();
  ctx.clip();
  soft(ctx, [[x - r * 1.05, y - r * 0.5], [x - r * 0.8, y + r * 0.2], [x, y + r * 0.45], [x + r, y + r * 0.2]], cols[2], r * 0.9, 0.8, 8);
  glow(ctx, x + r * 0.3, y - r * 0.5, r * 0.75, cols[0], 0.9);
  ctx.restore();
  cap();
  ctx.strokeStyle = rgbaOf(mixHex(cols[2], '#2a1410', 0.3), 0.9);
  ctx.lineWidth = 0.24;
  ctx.stroke();
  return cap;
}
function fern(ctx, a, x, y, len, rot) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  for (let i = 1; i <= 6; i++) {
    const u = i / 6.6;
    const l = 1.9 * Math.sin(Math.PI * (0.25 + u * 0.7));
    for (const sd of [-1, 1]) crease(ctx, [[0, -u * len], [sd * l * 0.6, -u * len - 0.45], [sd * l, -u * len - 1]], flashed(a, sd > 0 ? '#8cab5c' : '#5f7e3c'), 1.1);
  }
  fine(ctx, [[0, 0], [0, -len]], flashed(a, '#56733a'), 0.28);
  ctx.restore();
}

// `grip` her far fist in the rig's space.
// (`o`, for her Basket Tip's great one, looks.js: `load` 0..1 how full it is, `lw` its outline's weight, `trowel` false
// with none tucked in)
export function trug(ctx, a, mode, grip, o = {}) {
  const p = grip;
  a.chTrugAt = p;
  const sw = a.parts?.trug ?? 0;
  ctx.save();
  ctx.translate(p[0], p[1] + 0.4);
  ctx.rotate(sw);
  heldMark(ctx, a, 'trug', 'hang', [0, 0], [0, 12]);
  ctx.translate(0, 4.2);
  ctx.scale(K, K);
  const W = (o.lw ?? LW) / K;
  // the handle: a bent willow hoop, bound round and round in a split strip
  const arch = curve([[-7, 7], [-6.5, 1.6], [-4.4, -2.6], [0, -4.3], [4.4, -2.6], [6.5, 1.6], [7, 7]], 8);
  const n = arch.length - 1;
  const nrm = arch.map((q, i) => {
    const A = arch[Math.max(0, i - 1)];
    const B = arch[Math.min(n, i + 1)];
    const d = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1;
    return [(B[1] - A[1]) / d, -(B[0] - A[0]) / d];
  });
  const side = (k) => arch.map((q, i) => [q[0] + nrm[i][0] * k, q[1] + nrm[i][1] * k]);
  const hoop = () => trace(ctx, side(0.72), side(-0.72).reverse());
  // (the basket's far wall, seen inside over the near rim)
  const mouth = () => {
    ctx.beginPath();
    ctx.ellipse(0, 6, 8.5, 1.9, 0, 0, TAU);
  };
  mouth();
  paint(ctx, a, mode, '#5a3a1e', INK, W);
  hoop();
  paint(ctx, a, mode, L.willow[2], INK, W);
  if (mode === 'fill') {
    ctx.save();
    hoop();
    ctx.clip();
    soft(ctx, side(0.42), '#ffe2a8', 0.7, 0.8);
    soft(ctx, side(-0.6), L.willow[3], 0.8, 0.75);
    for (let i = 1; i < n; i += 2) {
      const [x, y] = arch[i];
      const [nx, ny] = nrm[i];
      const [tx, ty] = [-ny, nx];
      fine(ctx, [[x + nx * 0.9 + tx * 0.4, y + ny * 0.9 + ty * 0.4], [x - nx * 0.9 - tx * 0.4, y - ny * 0.9 - ty * 0.4]], rgbaOf(L.willow[3], 0.6), 0.24);
    }
    ctx.restore();
    // her finds (trugLoad: they bounce in the basket as it's jolted)
    ctx.save();
    ctx.translate(0, clamp(a.parts?.trugLoad ?? 0, -1.2, 1.2) + (1 - (o.load ?? 1)) * 6);
    ctx.scale(o.load ?? 1, o.load ?? 1);
    fern(ctx, a, -6, 6, 6.4, -0.62);
    fern(ctx, a, 6.6, 6.2, 5.6, 0.66);
    domed(ctx, a, -1.2, 2.6, 4.2, ['#d49a68', '#9a6038', '#5c341c'], 1.7);
    domed(ctx, a, 4.7, 3.8, 3, ['#ff9a80', '#d8463a', '#8e2420'], 0.9);
    for (const [x, y, r] of [[3.6, 2.5, 0.42], [5.1, 1.8, 0.36], [6.4, 3, 0.36], [4.9, 3.4, 0.5], [2.9, 3.7, 0.3]]) {
      ctx.beginPath();
      ctx.ellipse(x, y, r, r * 0.75, 0, 0, TAU);
      ctx.fillStyle = flashed(a, '#fff6e6');
      ctx.fill();
    }
    domed(ctx, a, 6.7, 5.6, 1.7, ['#e6d4f6', '#b598d4', '#7c5c9c'], 0.5);
    chanterelle(ctx, a, mode, -5, 4, 2.9, -0.34, { wob: 0.6, tone: 0.1 });
    chanterelle(ctx, a, mode, 1.7, 4.4, 2.8, 0.2, { wob: 2.1, tone: 0.06 });
    chanterelle(ctx, a, mode, -1.6, 5.2, 2.7, -0.06, { wob: 4 });
    ctx.restore();
  }
  // the trowel tucked in among her finds, its handle up, while her hand holds the basket (going down among
  // them as she pulls it out to fight, so nothing pops)
  if (o.trowel !== false) {
    ctx.save();
    const tucked = Math.max(0.001, 1 - e2(((a.parts?.trowelOut ?? 0) - 0.35) / 0.35));
    ctx.translate(4.6, 4.4);
    ctx.rotate(0.35);
    ctx.scale(tucked, tucked);
    const grip2 = () => trace(ctx, curve([[-0.8, -1.6], [-0.95, -3.4], [-0.7, -5.4], [-1.05, -7.4], [-0.6, -8.7], [0.6, -8.7], [1.05, -7.4], [0.7, -5.4], [0.95, -3.4], [0.8, -1.6]], 5));
    grip2();
    paint(ctx, a, mode, L.willow[2], INK, W);
    ctx.beginPath();
    ctx.roundRect(-1.1, -2, 2.2, 1.6, 0.4);
    paint(ctx, a, mode, L.brass[2], INK, W);
    if (mode === 'fill') {
      ctx.save();
      grip2();
      ctx.clip();
      soft(ctx, [[-0.9, -8.6], [-0.9, -1.6]], L.willow[3], 1, 0.6);
      soft(ctx, [[0.35, -8], [0.35, -2]], '#ffe2a8', 0.6, 0.75);
      ctx.restore();
      fine(ctx, [[-0.8, -1.5], [0.9, -1.5]], rgbaOf(L.brass[0], 0.9), 0.3);
    }
    ctx.restore();
  }
  // the basket: a shallow willow boat, woven
  const half = (y) => 8.5 * Math.sqrt(Math.max(0, 1 - ((y - 6.2) / 7.6) ** 2)) ** 0.8;
  const sag = (x) => 1.1 * (1 - (x / 8.5) ** 2);
  const basket = () => trace(ctx, curve([[-8.5, 6.2], [-4.4, 7], [0, 7.3], [4.4, 7], [8.5, 6.2]], 6), curve([[8.5, 6.2], [8.1, 9], [6.6, 11.6], [3.6, 13.3], [0, 13.8], [-3.6, 13.3], [-6.6, 11.6], [-8.1, 9], [-8.5, 6.2]], 6));
  basket();
  paint(ctx, a, mode, L.willow[2], INK, W);
  if (mode === 'fill') {
    ctx.save();
    basket();
    ctx.clip();
    ctx.fillStyle = flashed(a, '#8a5a2e');
    ctx.fillRect(-10, 5, 20, 11);
    // (the weave: upright stakes, and flat willow strips going over one and under the next, each row a step on from the
    // last; a strip darkens at both ends where it dives under)
    const cols = 11;
    const rowH = 1.36;
    const xu = (q) => Math.sin(((q / cols) * 2 - 1) * 1.45) / Math.sin(1.45);
    for (let c = 0; c < cols; c++) {
      const up = [6.6, 9, 11.4, 13.8].map((y) => [((xu(c) + xu(c + 1)) / 2) * half(y), y + sag(xu(c + 0.5) * 8) * 0.4]);
      const wide = (xu(c + 1) - xu(c)) * 8.5;
      fine(ctx, curve(up, 4), flashed(a, mixHex(L.willow[2], L.willow[3], 0.45)), wide * 0.62);
      fine(ctx, curve(up.map(([x, y]) => [x + wide * 0.1, y]), 4), rgbaOf(L.willow[1], 0.4), wide * 0.16);
    }
    for (let r = 0; r < 5; r++) {
      const y0 = 6.9 + r * rowH;
      const h = half(y0 + 0.6);
      for (let c = r % 2 ? 0 : 1; c < cols; c += 2) {
        const x0 = xu(c) * h - 0.3;
        const x1 = xu(c + 1) * h + 0.3;
        const ya = y0 + sag(x0) * 0.8;
        const yb = y0 + sag(x1) * 0.8;
        const lit = clamp(0.6 + ((x0 + x1) / 17) * 0.36 - r * 0.07, 0, 1);
        const mid = mixHex(L.willow[2], L.willow[1], lit);
        const end = mixHex(L.willow[2], L.willow[3], 0.6);
        const g = ctx.createLinearGradient(x0, 0, x1, 0);
        for (const [s, col] of [[0, end], [0.28, mid], [0.72, mid], [1, end]]) g.addColorStop(s, flashed(a, col));
        const ym = (ya + yb) / 2;
        const xm = (x0 + x1) / 2;
        trace(ctx, curve([[x0, ya + 0.16], [xm, ym - 0.04], [x1, yb + 0.16]], 4), curve([[x1, yb + rowH - 0.2], [xm, ym + rowH - 0.04], [x0, ya + rowH - 0.2]], 4));
        ctx.fillStyle = g;
        ctx.fill();
        ctx.strokeStyle = rgbaOf(L.willow[3], 0.6);
        ctx.lineWidth = 0.16;
        ctx.stroke();
        crease(ctx, [[x0 + 0.2, ya + 0.42], [xm, ym + 0.3], [x1 - 0.2, yb + 0.42]], rgbaOf('#ffe6b0', 0.25 + lit * 0.5), 0.34);
      }
    }
    soft(ctx, [[-8.4, 6], [-7.4, 10.6], [-3.6, 13.4], [0, 14], [4, 13.4], [7.6, 10.6]], '#4a2a12', 3.6, 0.62, 10);
    soft(ctx, [[-8.2, 7.6], [0, 8.8], [8.2, 7.6]], '#4a2a12', 1.6, 0.5);
    glow(ctx, 3.2, 9.4, 3.6, '#fff2cc', 0.4);
    ctx.restore();
    // the bound rim: a thick roll, its binding slanting round it
    const rim = curve([[-8.9, 5.9], [-4.6, 6.9], [0, 7.2], [4.6, 6.9], [8.9, 5.9]], 8);
    fine(ctx, rim, flashed(a, L.willow[3]), 2.1);
    fine(ctx, rim, flashed(a, L.willow[2]), 1.7);
    fine(ctx, rim.map(([x, y]) => [x, y - 0.3]), flashed(a, L.willow[1]), 0.85);
    fine(ctx, rim.map(([x, y]) => [x, y - 0.5]), rgbaOf('#ffe9bc', 0.85), 0.3);
    for (let i = 1; i < rim.length - 1; i += 2) fine(ctx, [[rim[i][0] - 0.34, rim[i][1] - 0.8], [rim[i][0] + 0.34, rim[i][1] + 0.8]], rgbaOf(L.willow[3], 0.62), 0.24);
    // a checked cloth tucked in and hanging over the rim's far end (cloth: three joints down from where it's
    // tucked in, so it drapes and flutters along itself)
    const draw = () => {
      const shape = () => trace(ctx, curve([[-8.9, 5.2], [-6.6, 4.7], [-3.5, 5.7]], 5), curve([[-3.5, 5.7], [-3.8, 8], [-4.9, 10.4], [-5.9, 9.8], [-6.9, 12], [-8.1, 9.6], [-8.9, 5.2]], 6));
      shape();
      ctx.fillStyle = flashed(a, '#fff7ee');
      ctx.fill();
      ctx.save();
      shape();
      ctx.clip();
      ctx.save();
      ctx.translate(-6.2, 5);
      ctx.rotate(0.16);
      ctx.fillStyle = rgbaOf(L.rust[1], 0.42);
      for (let i = -4; i <= 4; i++) ctx.fillRect(i * 1.3, -2, 0.65, 10);
      for (let i = -1; i <= 7; i++) ctx.fillRect(-6, i * 1.3, 12, 0.65);
      ctx.restore();
      crease(ctx, [[-6.9, 5.2], [-7, 8], [-7.2, 11.4]], rgbaOf('#8e4a3a', 0.32), 0.9);
      crease(ctx, [[-4.9, 5.6], [-5.1, 8], [-5.5, 10]], rgbaOf('#8e4a3a', 0.28), 0.7);
      soft(ctx, [[-8.8, 5.6], [-3.6, 6.2]], '#ffffff', 0.7, 0.6);
      ctx.restore();
      shape();
      ctx.strokeStyle = rgbaOf(L.rust[2], 0.75);
      ctx.lineWidth = 0.28;
      ctx.lineJoin = 'round';
      ctx.stroke();
    };
    bendDraw(ctx, [-6, 5.6], [0, 1], [0, 2.4, 4.6], a.parts?.clothChain ?? [a.parts?.cloth ?? 0], draw, { soft: 1.2, ov: 0.3, steps: 2 });
  }
  ctx.restore();
}

// Her forager's pouch on her far hip: worn leather on a loop from her waistband, its flap stitched and closed with a
// brass stud, a packet of seeds tucked in behind. (`top` where it hangs from, `c` its middle, rig space; on the parts
// rig, pouch: it swings on its loop, pouchFlap: its flap lifts on its hinge)
export function pouch(ctx, a, mode, top, c0) {
  const sw = a.parts?.pouch ?? 0;
  ctx.save();
  ctx.translate(...top);
  ctx.rotate(sw);
  ctx.translate(c0[0] - top[0], c0[1] - top[1]);
  ctx.rotate(-sw * 0.4);
  const hung = -(c0[1] - top[1]);
  // the loop it hangs by
  const loop = () => trace(ctx, [[-0.75, hung - 0.6], [0.75, hung - 0.6], [0.8, -1.8], [-0.8, -1.8]]);
  loop();
  paint(ctx, a, mode, L.boot[2]);
  if (mode === 'fill') {
    ctx.setLineDash([0.34, 0.3]);
    fine(ctx, [[0, hung - 0.4], [0, -1.8]], 'rgba(255,232,196,0.6)', 0.14);
    ctx.setLineDash([]);
    // the seed packet, at a slant: folded paper, a sprout printed on it
    ctx.save();
    ctx.translate(-1.1, -2.5);
    ctx.rotate(-0.16);
    trace(ctx, [[-1.15, -1], [1.15, -1], [1.15, 2], [-1.15, 2]]);
    ctx.fillStyle = flashed(a, '#f8eed8');
    ctx.fill();
    ctx.strokeStyle = rgbaOf('#a98a66', 0.8);
    ctx.lineWidth = 0.15;
    ctx.stroke();
    fine(ctx, [[-1.1, -0.62], [1.1, -0.62]], rgbaOf('#a98a66', 0.6), 0.13);
    fine(ctx, [[0, 0.7], [0, -0.1]], flashed(a, L.moss[2]), 0.2);
    for (const sd of [-1, 1]) crease(ctx, [[0, 0], [sd * 0.35, -0.3], [sd * 0.75, -0.25]], flashed(a, L.moss[1]), 0.36);
    ctx.restore();
  }
  const body = () => trace(ctx, curve([[-2.5, -2], [-2.85, 0], [-2.7, 2], [-1.6, 2.95], [0, 3.1], [1.6, 2.95], [2.7, 2], [2.85, 0], [2.5, -2]], 6));
  body();
  paint(ctx, a, mode, L.boot[1]);
  if (mode === 'fill') {
    ctx.save();
    body();
    ctx.clip();
    soft(ctx, [[-2.8, -2], [-2.8, 1.8], [-1.2, 3.1], [1.4, 3.1]], L.boot[3], 2, 0.75, 7);
    soft(ctx, [[2.1, -1], [2.2, 1.4]], L.boot[0], 0.9, 0.7);
    ctx.setLineDash([0.34, 0.3]);
    fine(ctx, curve([[-2.35, -1], [-2.3, 1.7], [-1.3, 2.55], [0, 2.65], [1.3, 2.55], [2.3, 1.7], [2.35, -1]], 5), 'rgba(255,232,196,0.6)', 0.14);
    ctx.setLineDash([]);
    ctx.restore();
  }
  const fl = clamp(a.parts?.pouchFlap ?? 0, -0.4, 0.6);
  aboutPivot(ctx, 0, -2, fl * 0.12);
  ctx.translate(0, -2);
  ctx.scale(1, 1 - fl * 0.4);
  const flap = () => trace(ctx, curve([[-2.75, 0], [-1.4, -0.25], [0, -0.32], [1.4, -0.25], [2.75, 0]], 5), curve([[2.75, 0], [2.6, 1.6], [1.3, 2.7], [0, 3.05], [-1.3, 2.7], [-2.6, 1.6], [-2.75, 0]], 6));
  flap();
  paint(ctx, a, mode, mixHex(L.boot[0], L.boot[1], 0.3));
  if (mode === 'fill') {
    ctx.save();
    flap();
    ctx.clip();
    soft(ctx, [[-2.7, 0], [-2.4, 1.7], [-1.2, 2.8]], L.boot[2], 1.7, 0.7, 7);
    soft(ctx, [[-1.8, 0.2], [2.2, 0.2]], '#eebd88', 0.8, 0.6);
    ctx.restore();
    flap();
    ctx.strokeStyle = rgbaOf(L.boot[3], 0.75);
    ctx.lineWidth = 0.2;
    ctx.stroke();
    ctx.setLineDash([0.34, 0.3]);
    fine(ctx, curve([[-2.3, 0.4], [-2.15, 1.4], [-1.1, 2.3], [0, 2.6], [1.1, 2.3], [2.15, 1.4], [2.3, 0.4]], 5), 'rgba(255,236,205,0.8)', 0.14);
    ctx.setLineDash([]);
    dot(ctx, 0, 1.75, 0.52, flashed(a, L.brass[3]));
    dot(ctx, 0, 1.7, 0.42, flashed(a, L.brass[1]));
    dot(ctx, -0.12, 1.56, 0.17, flashed(a, L.brass[0]));
  }
  ctx.restore();
}
