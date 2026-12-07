// The Tanuki Tea Terraces' far view (index.js drawTeaBack; layout.js BACK lists it for the checks): the morning sky and
// three painted layers at their own depths, each with life, all drawn new for the tea mountain:
//   sky   warming as you climb: cool mint down in the mist, peach on the middle terraces, gold and rose at the top; a
//         high morning sun in the east, its glow breathing; small soft clouds; a pair of cranes flying slow loops
//   far   far ridges in hazy blue-green; the Twilight Ruins' last tower to the west, the Crystal Cave's lilac peak to
//         the east, glittering
//   mid   the tea hills: round hills striped with tea rows, a far teahouse with its own little steam, a lake with glints,
//         a far picker's straw hat working along a row on every hill
//   near  soft tea hedges and bamboo clumps behind the mountain's foot (bamboo breathing, leaf glints)
// As you climb, the far country sinks a little below you (each layer by its depth).
import { TAU, lerp, poly, ell, lin, rgba, mixHex, piece, drawPiece } from '../bossart/kit.js';
import { rng } from '../sproutvillage/ground.js';
import { curve } from '../windycanyon/pieces.js';

const LAYERS = { far: 0.05, mid: 0.13, near: 0.27 };
const both = (ctx, pc) => {
  drawPiece(ctx, pc, 'line');
  drawPiece(ctx, pc, 'fill');
};
function glow(ctx, x, y, r, c, a) {
  if (a <= 0.005) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, rgba(c, a));
  g.addColorStop(1, rgba(c, 0));
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}
function twinkle(ctx, x, y, r, a) {
  if (a <= 0.01 || r <= 0.2) return;
  ctx.fillStyle = rgba('#fffef4', a);
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x + r * 0.2, y - r * 0.2, x + r, y);
  ctx.quadraticCurveTo(x + r * 0.2, y + r * 0.2, x, y + r);
  ctx.quadraticCurveTo(x - r * 0.2, y + r * 0.2, x - r, y);
  ctx.quadraticCurveTo(x - r * 0.2, y - r * 0.2, x, y - r);
  ctx.fill();
}
// each layer's ground line in its own frame (the horizon is y 700 of each)
const farY = (x) => 640 - Math.sin(x * 0.0023 + 0.4) * 26 - Math.sin(x * 0.007) * 8;
const midY = (x) => 700 - Math.sin(x * 0.0042 + 1.1) * 30 - Math.sin(x * 0.012) * 6;
const nearY = 760;
const SPAN_PAD = 1280;
let SPAN = { far: 1500, mid: 1700, near: 2100 };
const HAZE = '#cfe6dc';

// ---------- the far ridges ----------
export const FAR_SPOTS = { tower: 0.1, peak: 0.84 };
export function farPiece() {
  return piece(`tt:back:far:${SPAN.far}`, [-160, 200, SPAN.far + 160, 1100], (P) => {
    const r = rng(41);
    const W = SPAN.far;
    // two rows of far ridges, the farther paler
    for (const [k, base, c0, c1] of [[0, -26, '#d6ece8', '#bcdcd8'], [1, 0, '#bcdcd2', '#9ec8c0']]) {
      const line = [];
      for (let x = -60; x <= W + 60; x += 20) line.push([x, farY(x * (1 + k * 0.4) + k * 300) + base]);
      const land = poly([...line, [W + 60, 1100], [-60, 1100]]);
      P.detail(land, lin(0, 560 + base, 0, 860, [[0, c0], [1, c1]]));
      for (let x = -40 + r() * 80; x < W; x += 140 + r() * 140) {
        const w = 160 + r() * 140;
        const h = 30 + r() * 46;
        const y = farY((x + w / 2) * (1 + k * 0.4) + k * 300) + base;
        P.detail(curve([[x, y + 10], [x + w * 0.22, y - h * 0.7], [x + w * 0.5, y - h], [x + w * 0.78, y - h * 0.6], [x + w, y + 10]]), lin(x, y - h, x + w, y, [[0, mixHex(c0, '#ffffff', 0.25)], [1, c1]]));
      }
    }
    // the Twilight Ruins' last tower to the west, small and lilac with distance
    const tx = W * FAR_SPOTS.tower;
    const ty = farY(tx);
    const tw = poly([[tx - 12, ty + 4], [tx - 10, ty - 104], [tx - 14, ty - 110], [tx + 14, ty - 110], [tx + 10, ty - 104], [tx + 12, ty + 4]]);
    P.detail(tw, lin(tx - 12, 0, tx + 12, 0, [[0, '#d8cce8'], [0.6, '#c4b6dc'], [1, '#ae9ecc']]));
    for (const k of [-12, -4, 4]) P.detail(poly([[tx + k, ty - 110], [tx + k, ty - 118], [tx + k + 6, ty - 118], [tx + k + 6, ty - 110]]), '#c8badc');
    for (const y of [-86, -62, -38]) P.detail(poly([[tx - 1.4, ty + y], [tx + 1.4, ty + y], [tx + 1.4, ty + y + 8], [tx - 1.4, ty + y + 8]]), rgba('#8e7eb0', 0.6));
    P.detail(tw, lin(0, ty - 118, 0, ty + 4, [[0, rgba(HAZE, 0)], [1, rgba(HAZE, 0.5)]]));
    // the Crystal Cave's peak to the east: a lilac mountain, crystal facets catching the light
    const px = W * FAR_SPOTS.peak;
    const py = farY(px);
    const peak = curve([[px - 200, py + 10], [px - 120, py - 80], [px - 40, py - 190], [px, py - 214], [px + 50, py - 180], [px + 130, py - 90], [px + 210, py + 10]]);
    P.detail(peak, lin(px - 200, 0, px + 200, 0, [[0, '#a89cd0'], [0.5, '#c2b6e2'], [1, '#d8cef0']]));
    for (const [dx, dy, s] of [[-40, -150, 1], [10, -186, 0.8], [60, -120, 1.1], [-90, -80, 0.9], [110, -60, 0.8]]) {
      P.detail(poly([[px + dx, py + dy - 16 * s], [px + dx + 6 * s, py + dy], [px + dx, py + dy + 4 * s], [px + dx - 6 * s, py + dy]]), rgba('#e8f8ff', 0.75), { clip: peak });
    }
    P.detail(peak, lin(0, py - 214, 0, py + 10, [[0, rgba(HAZE, 0)], [1, rgba(HAZE, 0.5)]]));
  }, { out: '#9ec8c0', lw: 1 });
}
const peakGlints = () => {
  const px = SPAN.far * FAR_SPOTS.peak;
  const py = farY(px);
  return [[-40, -166], [10, -198], [60, -136], [-90, -94], [110, -72]].map(([dx, dy]) => [px + dx, py + dy]);
};

// ---------- the tea hills ----------
// Each tile's hills: [x, width, height], their rows of tea following the slope.
const MID = [0, 1, 2, 3].map((k) => {
  const r = rng(k * 13 + 7);
  const out = [];
  for (let x = -40; x < 600; x += 150 + r() * 120) out.push([x, 200 + r() * 140, 70 + r() * 70]);
  return out;
});
export function midPiece(k) {
  // (its box holds every hill whole, the ones leaning over into the next tile too: a hill is never sliced at a tile's
  // edge; the next tile draws over it, hill behind hill)
  return piece(`tt:back:mid:${k}`, [-230, 380, 820, 1100], (P) => {
    for (const [x, w, h] of MID[k]) {
      const y = midY(x + w / 2 + k * 560) + 8;
      // (its foot runs on down under the land, which is laid over it after: the hills rise out of the land, no
      // bottom edge of theirs ever showing)
      const hill = curve([[x - w / 2, y + 44], [x - w * 0.47, y + 4], [x - w * 0.3, y - h * 0.7], [x, y - h], [x + w * 0.3, y - h * 0.72], [x + w * 0.47, y + 4], [x + w / 2, y + 44]]);
      P.detail(hill, lin(x - w / 2, y - h, x + w / 2, y, [[0, '#c2e0ae'], [1, '#98c494']]));
      // its rows of tea: soft bands following the hill's curve
      for (let j = 1; j < 7; j++) {
        const yy = y - h + j * (h / 6.5);
        const half = (w / 2) * Math.sin(Math.min(1, (j / 6.5) * 1.3) * (Math.PI / 2));
        P.band(hill, [[x - half, yy + 4], [x, yy - 3], [x + half, yy + 4]], 4.5, rgba(j % 2 ? '#7eb07a' : '#8cbc84', 0.85));
        P.band(hill, [[x - half, yy + 1], [x, yy - 6], [x + half, yy + 1]], 1.4, rgba('#e4f4d0', 0.5));
      }
      P.detail(hill, lin(0, y - h, 0, y + 12, [[0, rgba(HAZE, 0.25)], [1, rgba(HAZE, 0.05)]]));
    }
    // the land in front of the hills' feet, over the whole box
    const line = [];
    for (let x = -230; x <= 820; x += 10) line.push([x, midY(x + k * 560)]);
    const land = poly([...line, [820, 1100], [-230, 1100]]);
    P.detail(land, lin(0, 640, 0, 900, [[0, '#a8d0a0'], [1, '#88b88c']]));
    // a far teahouse on tile 1 (its steam rises each frame); a lake on tile 3 (its glints each frame)
    if (k === 1) {
      const [hx, hy] = TEAHOUSE;
      P.detail(poly([[hx - 20, hy], [hx + 20, hy], [hx + 20, hy - 18], [hx - 20, hy - 18]]), '#f4ecd8');
      P.detail(curve([[hx - 30, hy - 16], [hx - 18, hy - 30], [hx, hy - 36], [hx + 18, hy - 30], [hx + 30, hy - 16], [hx, hy - 22]]), '#6a8a76');
      P.detail(poly([[hx - 4, hy], [hx + 4, hy], [hx + 4, hy - 10], [hx - 4, hy - 10]]), '#a88a6a');
      P.detail(poly([[hx + 12, hy - 30], [hx + 16, hy - 30], [hx + 16, hy - 42], [hx + 12, hy - 42]]), '#8a7a6a');
    }
    if (k === 3) {
      const [lx, ly] = LAKE;
      P.detail(ell(lx, ly, 120, 14), lin(0, ly - 14, 0, ly + 14, [[0, '#d8f0f0'], [1, '#a8d4dc']]));
      P.detail(ell(lx, ly - 3, 100, 4), rgba('#ffffff', 0.4));
    }
  }, { out: '#88b88c', lw: 1 });
}
const TEAHOUSE = [300, 0];
TEAHOUSE[1] = midY(300 + 560) - 4;
const LAKE = [320, midY(320 + 3 * 560) + 26];
// the far pickers, one on the front hill of each tile, working along its fourth row of tea: its middle x, half its
// reach, the row's top y at its middle
const PICKERS = MID.map((hills, k) => {
  const [x, w, h] = hills[hills.length - 1];
  const y = midY(x + w / 2 + k * 560) + 8;
  return { x, half: (w / 2) * 0.55, y: y - h + 4 * (h / 6.5) - 3 };
});

// ---------- the near hedges and bamboo ----------
const NEAR = [0, 1, 2].map((k) => {
  const r = rng(k * 5 + 23);
  const clumps = [];
  for (let x = 20 + r() * 60; x < 600; x += 170 + r() * 140) clumps.push({ x, h: 120 + r() * 70, n: 3 + Math.floor(r() * 3) });
  return clumps;
});
export function nearPiece(k) {
  return piece(`tt:back:near:${k}`, [-100, 420, 760, 1100], (P) => {
    const r = rng(k * 9 + 3);
    P.detail(poly([[-80, nearY], [680, nearY], [680, 1100], [-80, 1100]]), lin(0, nearY, 0, 900, [[0, '#7aac7a'], [1, '#5e9068']]));
    // a long hedge of tea along the near hills: soft round bushes run together
    const pts = [[-80, nearY + 6]];
    for (let x = -80; x < 680; x += 26 + r() * 20) {
      const w = 26 + r() * 20;
      const h = 22 + r() * 10;
      pts.push([x + w * 0.15, nearY - h * 0.8], [x + w * 0.5, nearY - h], [x + w * 0.85, nearY - h * 0.8]);
    }
    pts.push([680, nearY + 6]);
    const hedge = curve(pts);
    P.detail(hedge, lin(0, nearY - 34, 0, nearY + 6, [[0, '#9ccc88'], [1, '#6a9c6c']]));
    for (let x = -60; x < 680; x += 40 + r() * 30) P.detail(ell(x, nearY - 24 + r() * 6, 12, 4), rgba('#d4ecbc', 0.45), { clip: hedge, blur: 2 });
  }, { out: '#5e9068', lw: 1 });
}
// One bamboo clump: a few slim stalks with nodes, leaf sprays at the top, hazy so it sits back.
export function bambooPiece(k, j) {
  const { x, h, n } = NEAR[k][j];
  return piece(`tt:back:bamboo:${k}:${j}`, [x - 50, nearY - h - 40, x + 50, nearY + 4], (P) => {
    const r = rng(k * 17 + j * 5 + 1);
    for (let i = 0; i < n; i++) {
      const sx = x + (i - (n - 1) / 2) * 9 + (r() - 0.5) * 4;
      const top = nearY - h * (0.75 + r() * 0.25);
      const lean = (r() - 0.5) * 10;
      P.stroke([[sx, nearY + 2], [sx + lean * 0.5, (nearY + top) / 2], [sx + lean, top]], '#8ab878', 4.2);
      for (let y = nearY - 24; y > top + 8; y -= 26) {
        const u = (nearY - y) / (nearY - top);
        P.stroke([[sx + lean * u - 2.4, y], [sx + lean * u + 2.4, y]], '#6a9a64', 1.2);
      }
      // a spray of slim leaves at its top and one part way down
      for (const [yy, m] of [[top + 4, 4], [top + (nearY - top) * 0.4, 2]]) {
        const u = (nearY - yy) / (nearY - top);
        const bx = sx + lean * u;
        for (let q = 0; q < m; q++) {
          const a = -Math.PI / 2 + (q - (m - 1) / 2) * 0.7 + (r() - 0.5) * 0.3;
          const l = 16 + r() * 8;
          const c = Math.cos(a);
          const s = Math.sin(a);
          const ex = bx + c * l;
          const ey = yy + s * l * 0.6 + 6;
          P.detail(curve([[bx, yy], [bx + c * l * 0.5 - s * 3, yy + s * l * 0.3 + 3], [ex, ey], [bx + c * l * 0.5 + s * 3, yy + s * l * 0.3 + 5]]), q % 2 ? '#9cc888' : '#86b878');
        }
      }
    }
  }, { out: '#5e9068', lw: 1 });
}

const CLOUDS = [];
const CRANES = [];
{
  const r = rng(67);
  for (let i = 0; i < 7; i++) {
    const puffs = [];
    for (let k = 0; k < 3 + Math.floor(r() * 2); k++) puffs.push([k * 34 - 50 + r() * 12, (r() - 0.5) * 6, 26 + r() * 18, 14 + r() * 8]);
    CLOUDS.push({ x: r(), y: 0.08 + r() * 0.34, sp: 2 + r() * 3, a: 0.55 + r() * 0.25, puffs });
  }
  for (let i = 0; i < 2; i++) CRANES.push({ ph: i * 0.9, r: 60 + i * 14 });
}
// the sky by how high you are (0 down in the mist, 1 at the summit) and how dark it is
const SKY = [
  ['#9cd4dc', '#d2eee6', '#f2fbf2'],
  ['#94c8f0', '#ffe4c8', '#fff6e8'],
  ['#84b4ec', '#ffbc9c', '#ffe4c4'],
];
const NIGHT = ['#26305e', '#4a4a86', '#7a6a9a'];
function skyAt(c, k, night) {
  const a = c < 0.5 ? SKY[0][k] : SKY[1][k];
  const b = c < 0.5 ? SKY[1][k] : SKY[2][k];
  return mixHex(mixHex(a, b, c < 0.5 ? c * 2 : (c - 0.5) * 2), NIGHT[k], night * 0.85);
}

export function drawTeaFar(ctx, cam, width, height, time, map, L) {
  SPAN = { far: Math.ceil(L.WIDTH * LAYERS.far + SPAN_PAD), mid: Math.ceil(L.WIDTH * LAYERS.mid + SPAN_PAD), near: Math.ceil(L.WIDTH * LAYERS.near + SPAN_PAD) };
  const night = Math.max(0, Math.min(1, ((map.night ?? 0) - 0.15) / 0.5));
  const camBottom = Math.max(1, (map.height ?? L.GY + 40) - height);
  // how high you've climbed, 0 at the bottom to 1 at the top
  const c = Math.max(0, Math.min(1, 1 - cam.y / camBottom));
  // each layer's horizon (its y 700) on the screen: a little under the middle at the bottom, sinking as you climb,
  // the nearer layers further
  const dyOf = (f) => height * (0.5 + c * (0.12 + 0.6 * f)) - 700;
  const sky = ctx.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, skyAt(c, 0, night));
  sky.addColorStop(0.55, skyAt(c, 1, night));
  sky.addColorStop(1, skyAt(c, 2, night));
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);
  // the high morning sun in the east, its glow breathing (a pale moon once it's night)
  {
    const sx = width * 0.8 - cam.x * 0.01;
    const sy = height * 0.18 + (1 - c) * 20;
    glow(ctx, sx, sy, 200 + Math.sin(time * 0.4) * 8, '#fff2c8', 0.45 * (1 - night));
    glow(ctx, sx, sy, 70, '#fffbe8', 0.7 * (1 - night));
    ctx.fillStyle = rgba('#fffdf0', 0.95 * (1 - night) + 0.6 * night);
    ctx.beginPath();
    ctx.arc(sx, sy, 26 - night * 8, 0, TAU);
    ctx.fill();
    if (night > 0.05) glow(ctx, sx, sy, 60, '#dce8ff', 0.35 * night);
  }
  // small soft clouds, white with warm undersides, drifting slow
  for (const cl of CLOUDS) {
    const span = width + 600;
    const x = ((cl.x * span + time * cl.sp - cam.x * 0.02) % span + span) % span - 300;
    const y = cl.y * height + (1 - c) * 30;
    ctx.save();
    ctx.translate(x, y);
    ctx.beginPath();
    for (const [dx, dy, rx, ry] of cl.puffs) {
      ctx.moveTo(dx + rx, 6);
      ctx.ellipse(dx, 6 + dy * 0.5, rx, ry * 1.6, 0, 0, Math.PI, true);
      ctx.closePath();
    }
    const g = ctx.createLinearGradient(0, -36, 0, 6);
    g.addColorStop(0, rgba(mixHex('#ffffff', '#5a5a90', night), cl.a));
    g.addColorStop(1, rgba(mixHex('#ffe6d4', '#6a6aa0', night), cl.a));
    ctx.fillStyle = g;
    ctx.fill();
    ctx.restore();
  }
  // a pair of cranes flying slow loops over the far hills
  if (night < 0.8) {
    for (const cr of CRANES) {
      const t = time * 0.16 + cr.ph;
      const x = width * 0.35 + Math.cos(t) * cr.r * 2.4 - cam.x * 0.03;
      const y = height * 0.26 + Math.sin(t * 2) * cr.r * 0.3;
      const f = Math.sin(time * 2.6 + cr.ph * 3);
      ctx.strokeStyle = rgba('#ffffff', 0.85 * (1 - night));
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x - 11, y - 4 * f);
      ctx.quadraticCurveTo(x - 5, y - 4 - 2 * f, x, y);
      ctx.quadraticCurveTo(x + 5, y - 4 - 2 * f, x + 11, y - 4 * f);
      ctx.stroke();
      ctx.fillStyle = rgba('#e8605a', 0.9 * (1 - night));
      ctx.beginPath();
      ctx.arc(x + Math.sign(Math.cos(t + Math.PI / 2)) * 2, y - 0.5, 1.1, 0, TAU);
      ctx.fill();
    }
  }
  // the far ridges, the cave's peak glinting
  {
    const f = LAYERS.far;
    ctx.save();
    ctx.translate(-cam.x * f, dyOf(f));
    both(ctx, farPiece());
    for (const [i, [gx, gy]] of peakGlints().entries()) {
      const u = ((time + i * 1.3) % 3.2) / 3.2;
      if (u < 0.3) twinkle(ctx, gx, gy, 4 * Math.sin((u / 0.3) * Math.PI), 0.95);
    }
    ctx.restore();
  }
  // the tea hills, the teahouse's steam, the lake's glints, the pickers' hats
  {
    const f = LAYERS.mid;
    const ox = -cam.x * f;
    const dy = dyOf(f);
    const step = 560;
    const first = Math.floor(-ox / step) - 1;
    for (let i = first; i < first + width / step + 3; i++) {
      const k = ((i % 4) + 4) % 4;
      ctx.save();
      ctx.translate(i * step + ox, dy);
      both(ctx, midPiece(k));
      if (k === 1) {
        const [hx, hy] = TEAHOUSE;
        for (let q = 0; q < 3; q++) {
          const u = ((time * 0.25) + q / 3) % 1;
          glow(ctx, hx + 14 + Math.sin(time + q) * 2, hy - 44 - u * 36, 5 + u * 8, '#ffffff', 0.5 * Math.sin(u * Math.PI));
        }
      }
      if (k === 3) {
        const [lx, ly] = LAKE;
        for (let q = 0; q < 4; q++) {
          const u = ((time + q * 0.9) % 2.4) / 2.4;
          if (u < 0.35) twinkle(ctx, lx - 70 + q * 46, ly - 2 + (q % 2) * 3, 3 * Math.sin((u / 0.35) * Math.PI), 0.9);
        }
      }
      if (night < 0.7) {
        // (a straw hat moving along the row as its picker works: a step, a dip to pick, a step)
        const p = PICKERS[k];
        const t = Math.sin(time * 0.11 + k * 1.9);
        const x = p.x + t * p.half;
        const y = p.y + 7 * (t * p.half / (p.half / 0.55)) ** 2;
        const dip = Math.max(0, Math.sin(time * 1.6 + k)) ** 3 * 2.2;
        ctx.fillStyle = '#ecd08a';
        ctx.beginPath();
        ctx.moveTo(x - 8, y + dip);
        ctx.quadraticCurveTo(x - 1, y - 8 + dip, x, y - 8.5 + dip);
        ctx.quadraticCurveTo(x + 1, y - 8 + dip, x + 8, y + dip);
        ctx.quadraticCurveTo(x, y + 1.6 + dip, x - 8, y + dip);
        ctx.fill();
        ctx.fillStyle = 'rgba(176,132,74,0.7)';
        ctx.fillRect(x - 4.5, y - 3.2 + dip, 9, 1.3);
      }
      ctx.restore();
    }
  }
  // the near hedges and bamboo, each clump breathing slow on its own (no wind: it barely stirs)
  {
    const f = LAYERS.near;
    const ox = -cam.x * f;
    const dy = dyOf(f);
    const step = 600;
    const first = Math.floor(-ox / step) - 1;
    for (let i = first; i < first + width / step + 3; i++) {
      const k = ((i % 3) + 3) % 3;
      ctx.save();
      ctx.translate(i * step + ox, dy);
      const parts = NEAR[k].map((b, j) => [b, bambooPiece(k, j), (Math.sin(time * 0.5 + i * 2.1 + j * 1.7) * 0.6 + Math.sin(time * 0.83 + j) * 0.4) * (map.spWind ? 0.04 : 0.012)]);
      for (const pass of ['line', 'fill']) {
        for (const [b, pc, a] of parts) {
          ctx.save();
          ctx.translate(b.x, nearY);
          ctx.rotate(a);
          ctx.translate(-b.x, -nearY);
          drawPiece(ctx, pc, pass);
          ctx.restore();
        }
        drawPiece(ctx, nearPiece(k), pass);
      }
      // leaf glints on the near hedge
      for (let q = 0; q < 3; q++) {
        const u = ((time + q * 1.7 + i) % 3.6) / 3.6;
        if (u < 0.25) twinkle(ctx, 80 + q * 190 + ((i * 53) % 60), nearY - 26, 2.6 * Math.sin((u / 0.25) * Math.PI), 0.8 * (1 - night));
      }
      ctx.restore();
    }
  }
}
