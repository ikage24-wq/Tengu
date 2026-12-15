// The Canopy Door's trunk wall: heartwood whose grain flows up the trunk and parts round every hole, ring and knot (one
// field of grain for the whole room, so no tile shows its edge), cut through where the trunk has gaps.
import { TAU, poly, rgba, lin, piece, ell, cr } from '../bossart/kit.js';
import { SIZE, HOLES, RINGS, KNOTS, DOOR, SPOUT } from './layout.js';
import { hash, at } from './paint.js';

// what the grain flows round: [x, y, half width, half height]
const OB = [
  [DOOR.x, DOOR.y, DOOR.rx + 24, DOOR.ry + 22],
  ...HOLES.map((h) => [h.x, h.y, h.rx + 12, h.ry + 12]),
  ...RINGS.map((r) => [r.x, r.y, r.r + 4, r.r + 4]),
  ...KNOTS,
  [SPOUT.x, SPOUT.y, 30, 24],
];
// Where the grain line that starts at x0 runs at height y. Each line keeps to one side of each thing the whole way past
// it (the side it's on at that thing's own height), so no line ever jumps across.
const SIDE = new Map();
function grainX(x0, y, upTo = OB.length) {
  let x = x0 + 9 * Math.sin(y / 170 + x0 / 130) + 3.5 * Math.sin(y / 63 + x0 / 58 + 1);
  for (let i = 0; i < upTo; i++) {
    const [ox, oy, rx, ry] = OB[i];
    const h = Math.abs(y - oy) / (ry * 1.75);
    if (h >= 2.7) continue;
    const key = x0 * 100 + i;
    let dc = SIDE.get(key);
    if (dc === undefined) {
      dc = grainX(x0, oy, i) - ox;
      SIDE.set(key, dc);
    }
    const far = Math.abs(dc) / (rx * 5);
    if (far >= 1) continue;
    const f = (1 - far * far) ** 2;
    const u = Math.max(0, Math.min(1, (2.7 - h) / 0.9));
    const hold = u * u * (3 - 2 * u) * f;
    const R = h < 1.8 ? rx * 1.04 * (1 - (h / 1.8) ** 2) ** 2 : 0;
    x += (ox + dc - x) * hold + (dc < 0 ? -1 : 1) * (Math.sqrt(dc * dc + R * R) - Math.abs(dc)) * f;
  }
  return x;
}
// a hole's edge: a little uneven, never a plain oval
export function holePts(h, grow = 0, n = 44) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU;
    const w = 1 + 0.035 * Math.sin(a * 3 + h.x) + 0.025 * Math.sin(a * 5 + h.y);
    out.push([Math.cos(a) * (h.rx + grow) * w, Math.sin(a) * (h.ry + grow) * w]);
  }
  return out;
}
const TILE = { w: 320, h: 360 };
const STEP = 7;
function wallPiece(tx, ty) {
  const X = tx * TILE.w;
  const Y = ty * TILE.h;
  return piece(`cd:wall${tx},${ty}`, [0, 0, TILE.w, TILE.h], (P) => {
    const R = new Path2D();
    R.rect(-1.5, -1.5, TILE.w + 3, TILE.h + 3);
    P.detail(R, lin(0, -Y, 0, SIZE.h - Y, [[0, '#4a3a52'], [0.2, '#5c4440'], [0.48, '#7a5236'], [0.78, '#94622f'], [1, '#a86e32']]));
    P.detail(R, '#000', {
      clip: R,
      draw: (g) => {
        const ys = [];
        for (let y = -14; y <= TILE.h + 14; y += 9) ys.push(y);
        const i0 = Math.floor((X - 230) / STEP);
        const i1 = Math.ceil((X + TILE.w + 230) / STEP);
        const line = (i) => ys.map((y) => [grainX(i * STEP, y + Y) - X, y]);
        let a = line(i0);
        for (let i = i0; i < i1; i++) {
          const b = line(i + 1);
          // broad flutes in the wood (about 90 px), then each strip of grain its own tone
          const fl = Math.sin((i * STEP) / 15 + 2 * Math.sin((i * STEP) / 210));
          const n = hash(i * 1.7 + 3) - 0.5;
          const v = fl * 0.1 + n * 0.13;
          g.fillStyle = v > 0 ? `rgba(255,214,160,${v * 0.9})` : `rgba(38,16,18,${-v * 1.35})`;
          g.beginPath();
          a.forEach((p, k) => (k ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])));
          for (let k = b.length - 1; k >= 0; k--) g.lineTo(b[k][0] + 0.4, b[k][1]);
          g.fill();
          // where the grain opens round something, finer lines fill the opening, nested in it
          for (const u of [0.2, 0.4, 0.6, 0.8]) {
            const lit = u === 0.4 || u === 0.8;
            g.fillStyle = lit ? 'rgba(255,214,160,0.09)' : 'rgba(34,14,14,0.22)';
            g.beginPath();
            // (each swells with the opening and thins to nothing as it shuts)
            const at2 = (k) => {
              const gap = b[k][0] - a[k][0];
              return [a[k][0] + gap * u, a[k][1], Math.max(0, Math.min(1, (gap - 13) / 26)) * (lit ? 1.6 : 0.75)];
            };
            for (let k = 0; k < a.length - 1; k++) {
              const [x0, y0, w0] = at2(k);
              const [x1, y1, w1] = at2(k + 1);
              if (w0 + w1 <= 0) continue;
              g.moveTo(x0 - w0, y0);
              g.lineTo(x1 - w1, y1);
              g.lineTo(x1 + w1, y1);
              g.lineTo(x0 + w0, y0);
              g.closePath();
            }
            g.fill();
          }
          // furrows: a deep line with a lit lip beside it, fading in and out up the trunk
          const dp = hash(i * 2.3 + 9);
          if (dp < 0.36) {
            const w = dp < 0.1 ? 3 : 1.5;
            const sAt = (k) => Math.max(0, Math.sin((ys[k] + Y) / (70 + dp * 260) + i * 2.1));
            for (const [dx, k2, c] of [[w * 0.85, 0.5, 'rgba(255,220,170,0.15)'], [0, 1, `rgba(34,14,14,${dp < 0.1 ? 0.38 : 0.3})`]]) {
              let run = [];
              const flush = () => {
                if (run.length > 1) {
                  g.fillStyle = c;
                  g.beginPath();
                  run.forEach(([x, y, s], q) => (q ? g.lineTo(x - s * w * k2 * 0.5, y) : g.moveTo(x - s * w * k2 * 0.5, y)));
                  for (let q = run.length - 1; q >= 0; q--) g.lineTo(run[q][0] + run[q][2] * w * k2 * 0.5, run[q][1]);
                  g.fill();
                }
                run = [];
              };
              for (let k = 0; k < a.length; k++) {
                const s = sAt(k);
                run.push([a[k][0] + dx, a[k][1], s]);
                if (s === 0) flush();
              }
              flush();
            }
          }
          a = b;
        }
      },
    });
    // the closed knots: a dark heart, lips of grain curling round it
    for (const [x, y, rx, ry] of KNOTS) {
      const [lx, ly] = [x - X, y - Y];
      if (lx < -60 || lx > TILE.w + 60 || ly < -60 || ly > TILE.h + 60) continue;
      for (let k = 4; k >= 0; k--) {
        const f = 0.25 + k * 0.19;
        const o = holePts({ x: x + k * 3, y, rx: rx * f, ry: ry * f }, 0, 24).map(([a, b]) => [lx + a + k * 0.5, ly + b - k * 0.6]);
        P.detail(poly(o), k % 2 ? 'rgba(226,170,112,0.14)' : 'rgba(44,20,16,0.2)');
      }
      P.detail(poly(cr([[lx - rx * 0.16, ly - ry * 0.1], [lx, ly - ry * 0.34], [lx + rx * 0.2, ly], [lx + 1, ly + ry * 0.34]], true, 6)), 'rgba(30,12,12,0.5)');
    }
    // the trunk closing round at its sides
    for (const [ex, s] of [[-X, 1], [SIZE.w - X, -1]]) {
      const sd = new Path2D();
      sd.rect(Math.min(ex, ex + s * 190), -2, 190, TILE.h + 4);
      P.detail(sd, lin(ex, 0, ex + s * 190, 0, [[0, 'rgba(24,10,16,0.82)'], [0.35, 'rgba(24,10,16,0.42)'], [1, 'rgba(24,10,16,0)']]), { clip: R });
    }
    // and cut through where it has gaps
    for (const h of [...HOLES, DOOR]) P.detail(poly(holePts(h).map(([x, y]) => [x + h.x - X, y + h.y - Y])), '#000', { comp: 'destination-out' });
  }, { out: '#3a2214', lw: 0 });
}
export function drawWall(ctx, cam, width, height) {
  const x0 = Math.floor(cam.x / TILE.w);
  const y0 = Math.floor(cam.y / TILE.h);
  for (let ty = y0; ty * TILE.h < cam.y + height; ty++) for (let tx = x0; tx * TILE.w < cam.x + width; tx++) at(ctx, wallPiece(tx, ty), tx * TILE.w, ty * TILE.h);
}

// The lip of bark rolled round a gap: ridges following its edge, lit along the top of each, the inside edge catching
// the light from behind it, moss grown along its brow.
export function lipPiece(h, light = '#a8c8ff', moss = true) {
  const T = 21;
  return piece(`cd:lip${h.id ?? 'door'}`, [-h.rx - 38, -h.ry - 38, h.rx + 38, h.ry + 38], (P) => {
    const inner = holePts(h, -2);
    const wob = (a) => T * (0.82 + 0.22 * Math.sin(a * 3 + h.x * 0.7) + 0.14 * Math.sin(a * 7 + h.y));
    const outer = [];
    const N = 72;
    const ring = (k) => {
      const o = [];
      for (let i = 0; i <= N; i++) {
        const a = (i / N) * TAU;
        const w = 1 + 0.035 * Math.sin(a * 3 + h.x) + 0.025 * Math.sin(a * 5 + h.y);
        const t = wob(a) * k;
        o.push([Math.cos(a) * (h.rx * w + t), Math.sin(a) * (h.ry * w + t)]);
      }
      return o;
    };
    outer.push(...ring(1));
    // its shadow on the wall (a ring, never over what shows through the gap)
    const sh = new Path2D();
    ring(1.35).forEach(([x, y], i) => (i ? sh.lineTo(x + 2, y + 5) : sh.moveTo(x + 2, y + 5)));
    sh.closePath();
    ring(0.5).forEach(([x, y], i) => (i ? sh.lineTo(x, y) : sh.moveTo(x, y)));
    sh.closePath();
    P.detail(sh, 'rgba(30,12,14,0.4)', { blur: 5, rule: 'evenodd' });
    const band = new Path2D();
    outer.forEach(([x, y], i) => (i ? band.lineTo(x, y) : band.moveTo(x, y)));
    band.closePath();
    inner.slice().reverse().forEach(([x, y], i) => (i ? band.lineTo(x, y) : band.moveTo(x, y)));
    band.closePath();
    P.detail(band, lin(0, -h.ry - T, 0, h.ry + T, [[0, '#b0805a'], [0.5, '#84573a'], [1, '#5e3a28']]), { rule: 'evenodd', stroke: '#3e2418', slw: 1.8 });
    for (let k = 0; k < 6; k++) {
      const L = ring(0.12 + k * 0.155).map(([x, y], i) => [x + Math.sin(i * 0.8 + k * 2) * 0.8, y + Math.cos(i * 0.7 + k) * 0.8]);
      const from = Math.floor(hash(k + h.x) * N * 0.5);
      const part = k % 2 ? L : [...L.slice(from), ...L.slice(1, Math.max(2, from - 12))];
      P.stroke(part, rgba('#34190f', 0.45), k % 2 ? 1.6 : 1.1);
      P.stroke(part.map(([x, y]) => [x * 0.988, y * 0.988 - 1]), rgba('#e8b888', 0.24), 1);
    }
    P.stroke([...inner, inner[0]], rgba('#24100c', 0.7), 2.6);
    P.stroke([...holePts(h, 1), holePts(h, 1)[0]], rgba(light, 0.5), 1.5);
    if (moss) {
      // (a cushion that swells out of the bark and back into it, its hem in round lobes)
      const [i0, i1] = [40, 63];
      const mid = ring(0.8);
      const out = ring(1.1);
      const up = [];
      const hem = [];
      let lobe = 0;
      for (let i = i0; i <= i1; i++) {
        const v = (i - i0) / (i1 - i0);
        const e = Math.min(1, (Math.sin(Math.PI * v) * 1.9) ** 0.55);
        const q = (i - i0) % 4;
        if (q === 0) lobe = 5 + hash(i + h.x) * 12;
        const [mx, my] = mid[i];
        up.push([mx + (out[i][0] - mx) * e, my + (out[i][1] - my) * e - (1 + hash(i + h.y) * 3) * e]);
        hem.push([mx, my + e * (q === 1 || q === 2 ? lobe : 1)]);
      }
      const shape = poly([...cr(up, false, 5), ...cr(hem.slice().reverse(), false, 5)]);
      P.detail(shape, lin(0, -h.ry - T, 0, -h.ry * 0.35, [[0, '#c6ec9a'], [0.4, '#8ccb6c'], [1, '#4f9450']]), { stroke: '#2b5a3a', slw: 1.4 });
      P.stroke(cr(hem, false, 5), rgba('#3f7c48', 0.6), 3, { clip: shape, blur: 0.8 });
      P.stroke(cr(up.map(([x, y]) => [x, y + 2]), false, 5), rgba('#eaffc8', 0.6), 1.6, { clip: shape });
      for (let i = 1; i < up.length - 1; i++) for (const k of [0.2, 0.55]) P.stroke([[up[i][0] + k * 8, up[i][1] + 7 + k * 5], [up[i][0] + k * 8 + 1.6, up[i][1] + 2 + k * 5]], rgba(i % 2 ? '#3f7c48' : '#d8f6a8', 0.5), 1.1, { clip: shape });
    }
  }, { out: '#3e2418', lw: 0 });
}
