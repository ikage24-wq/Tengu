// Whispering Glade's far view (index.js drawGladeBack; layout.js BACK lists it for the checks): five painted layers at
// their own depths, each with life, all drawn new for the Glade:
//   sky      soft blue, sunbeams shimmering, petals drifting across (a lilac dusk at night, stars)
//   far      rows of misty willows; Mossy Woods' greener crowns to the west; the bower's enormous white-flowered tree to
//            the east, its blossoms drifting off it
//   mid      middle willows, their hanging leaves swaying
//   near     near willows and the glade hedge, hanging leaves swaying; fireflies at night
//   bells    tall bluebells and grass right behind the floors, nodding, a drop of dew sliding off a petal now and then
// `sing` (after Chapter 3): the willows a little greener, the sky warmer.
import { TAU, cr, poly, ell, lin, rgba, mixHex, ribbon, piece, drawPiece } from '../bossart/kit.js';
import { rng, rect } from '../sproutvillage/ground.js';
import { LEAF, LEAF_SING, MOSS, soft } from './pieces.js';

const LAYERS = { far: 0.06, mid: 0.14, near: 0.26, bells: 0.42 };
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
// each layer's ground line, in the far view's own frame (the floor's top sits at about 760)
const farY = (x) => 610 - Math.sin(x * 0.004 + 0.3) * 24;
const midY = (x) => 670 + Math.sin(x * 0.006 + 1) * 12;
const nearY = (x) => 716 + Math.sin(x * 0.009 + 2) * 8;
let SPAN = { far: 1500, mid: 1700, near: 2100 };

// The trees of the far view, each its own: weeping willows (an irregular cloud of soft lobes, a leaning trunk, curtains
// of strands of every length with gaps between), slim poplars (a tall column of stacked soft lobes) and round blossom
// trees (a few lobes dotted with flowers). One flat colour each (the haze softens them), no outline. `treeOf` makes a
// tree's own shape from its seed; the willows' strands are left out when `strands` is false (drawn swaying instead).
function treeOf(seed, h) {
  const r = rng(seed);
  const kind = r() < 0.62 ? 'willow' : r() < 0.6 ? 'poplar' : 'blossom';
  const lean = (r() - 0.5) * 0.3;
  const w = h * (kind === 'poplar' ? 0.14 : 0.3 + r() * 0.12);
  const tx = lean * h * 0.5;
  const top = -h;
  const lobes = [];
  if (kind === 'poplar') for (let i = 0; i < 4; i++) lobes.push([tx * (1 - i * 0.2) + (r() - 0.5) * w * 0.4, top + h * (0.12 + i * 0.16), w * (0.8 + r() * 0.3) * (1 - i * 0.08), h * 0.12]);
  else {
    const n = 3 + Math.floor(r() * 3);
    for (let i = 0; i < n; i++) {
      const u = n === 1 ? 0.5 : i / (n - 1);
      lobes.push([tx + (u - 0.5) * w * 1.5 + (r() - 0.5) * w * 0.3, top + h * (0.14 + r() * 0.14) + Math.abs(u - 0.5) * h * 0.1, w * (0.42 + r() * 0.2), h * (0.13 + r() * 0.06)]);
    }
  }
  const strands = [];
  if (kind === 'willow') {
    const m = 26 + Math.floor(r() * 14);
    for (let i = 0; i < m; i++) {
      if (r() < 0.12) continue;
      const u = (i + 0.3 + r() * 0.4) / m;
      const x = tx + (u - 0.5) * w * 2.3;
      const edge = Math.abs(u - 0.5) * 2;
      strands.push({ x, y: top + h * (0.24 + r() * 0.08), len: h * (0.16 + edge * 0.22 + r() * 0.22), wd: Math.max(1.4, h * 0.008) * (0.8 + r() * 0.5), curl: (u - 0.5) * 0.2, tone: r() < 0.4 });
    }
  }
  return { kind, lean, w, tx, top, h, lobes, strands, flowers: kind === 'blossom' ? Array.from({ length: 14 }, () => [r(), r()]) : [] };
}
function paintTree(P, T, c, { strands = true, light = 0, ox = 0, oy = 0 } = {}) {
  const { tx, top, h, w, lobes } = T;
  const at = (pts) => pts.map(([x, y]) => [x + ox, y + oy]);
  const bark = mixHex(c, '#8a8098', 0.3);
  // the trunk, bending up to its lean
  P.detail(poly(ribbon(at([[0, 300], [tx * 0.3, -h * 0.3], [tx, top + h * 0.3]]), (u) => h * (T.kind === 'poplar' ? 0.025 : 0.035) * (1 - u * 0.5))), bark);
  if (T.kind === 'willow') for (const s of [-1, 1]) P.detail(poly(ribbon(at([[tx * 0.7, top + h * 0.45], [tx + s * w * 0.4, top + h * 0.3], [tx + s * w * 0.75, top + h * 0.26]]), (u) => h * 0.014 * (1 - u * 0.6))), bark);
  for (const [x, y, rx, ry] of lobes) P.detail(ell(x + ox, y + oy, rx, ry), c);
  // each mass of leaves shaded under, so the crown reads as clumps, not one flat shape
  for (const [x, y, rx, ry] of lobes) P.detail(ell(x + ox, y + ry * 0.45 + oy, rx * 0.85, ry * 0.4), rgba(mixHex(c, '#5a5a80', 0.5), 0.16));
  if (light) for (const [x, y, rx, ry] of lobes) P.detail(ell(x - rx * 0.25 + ox, y - ry * 0.4 + oy, rx * 0.5, ry * 0.3, -0.15), rgba('#ffffff', light));
  // the strands: thin hanging stems with small leaves down them, alternating sides (painted once; the tree sways)
  if (strands) for (const [k, s] of T.strands.entries()) {
    const col = s.tone ? mixHex(c, '#ffffff', 0.18) : c;
    const line = at([[s.x, s.y], [s.x, s.y + s.len * 0.6], [s.x + s.curl * s.len, s.y + s.len]]);
    P.detail(poly(ribbon(line, (u) => s.wd * (1 - u * 0.4))), col);
    for (let d = 8 + (k % 3) * 3; d < s.len - 4; d += 7) {
      const u = d / s.len;
      const lx = s.x + ox + s.curl * s.len * u * u;
      const ly = s.y + oy + d;
      const side = (d / 7 + k) % 2 < 1 ? 1 : -1;
      P.detail(ell(lx + side * s.wd * 1.3, ly, s.wd * 1.5, s.wd * 0.8, side * 0.7), col);
    }
  }
  for (const [k, [u, v]] of T.flowers.entries()) {
    const [x, y, rx, ry] = lobes[Math.floor(u * lobes.length)];
    P.detail(ell(x + (v - 0.5) * rx * 1.4 + ox, y + (((k * 0.37) % 1) - 0.5) * ry + oy, 3, 3), '#fde8f0');
  }
}
// where a layer's trees stand: uneven gaps (some close in pairs, some far apart), each its own size
function grove(span, gapMin, gapMax, hMin, hMax, seed) {
  const r = rng(seed);
  const out = [];
  for (let x = 40 + r() * gapMin; x < span; x += r() < 0.3 ? gapMin * 0.6 : gapMin + r() * (gapMax - gapMin)) out.push({ x, h: hMin + r() * (hMax - hMin), seed: Math.round(seed * 1000 + x) });
  return out;
}
let MIDS = [];
let NEARS = [];
let GKEY = '';

export function farPiece(sing) {
  return piece(`gl:back:far:${SPAN.far}:${sing ? 1 : 0}`, [-140, 80, SPAN.far + 140, 1100], (P) => {
    const r = rng(17);
    // the hill line the far willows stand on
    const line = [];
    for (let x = -40; x <= SPAN.far + 40; x += 20) line.push([x, farY(x)]);
    P.detail(poly([...line, [SPAN.far + 40, 1100], [-40, 1100]]), sing ? '#cfe6d6' : '#d2dee8');
    // the woods' greener crowns to the west
    for (let x = -30; x < SPAN.far * 0.16; x += 50 + r() * 20) P.detail(ell(x, farY(x) - 70 - r() * 30, 60, 50), sing ? '#b8dcae' : '#bcd8c0');
    // two rows of misty willows
    for (const [row, c, h, gap] of [[0, sing ? '#d6e8dc' : '#dce6f0', 170, 110], [1, sing ? '#c4dcc8' : '#c8d8e6', 210, 150]]) {
      for (let x = SPAN.far * 0.12 + row * 50; x < SPAN.far * 0.82; x += gap * (0.5 + r() * 1.1)) {
        const y = farY(x) + row * 18;
        paintTree(P, treeOf(Math.round(x * 7 + row), h * (0.7 + r() * 0.5)), c, { ox: x, oy: y });
      }
    }
    // the bower's enormous tree to the east: a pale trunk, a vast crown of white flowers
    const bx = SPAN.far * 0.9;
    const by = farY(bx);
    P.detail(soft([[bx - 70, by + 10], [bx - 36, by - 120], [bx - 24, by - 300], [bx + 24, by - 300], [bx + 36, by - 120], [bx + 70, by + 10]]), '#dcd2de');
    for (const [dx, dy, rr] of [[-150, -320, 110], [0, -380, 150], [150, -330, 120], [-80, -420, 100], [90, -430, 100]]) P.detail(ell(bx + dx, by + dy, rr, rr * 0.62), '#eef0f4');
    for (let i = 0; i < 60; i++) P.detail(ell(bx - 240 + r() * 480, by - 500 + r() * 230, 4, 4), i % 3 ? '#ffffff' : '#fde8f0');
  }, { out: '#7a6a84', lw: 0 });
}
// a middle tree and a near tree, each its own (their willows' strands drawn swaying by drawGladeBack)
export function midTreePiece(t, sing) {
  return piece(`gl:back:mid:${t.seed}:${Math.round(t.h)}:${sing ? 1 : 0}`, [-t.h * 0.8, -t.h * 1.2, t.h * 0.8, 320], (P) => {
    paintTree(P, treeOf(t.seed, t.h), midColour(sing));
  }, { out: '#7a6a84', lw: 0 });
}
export function nearTreePiece(t, sing) {
  return piece(`gl:back:near:${t.seed}:${Math.round(t.h)}:${sing ? 1 : 0}`, [-t.h * 0.8, -t.h * 1.2, t.h * 0.8, 320], (P) => {
    paintTree(P, treeOf(t.seed, t.h), nearColour(sing));
  }, { out: '#7a6a84', lw: 0 });
}
const midColour = (sing) => (sing ? '#b4d4c0' : '#b6cad8');
const nearColour = (sing) => mixHex((sing ? LEAF_SING : LEAF)[3], '#b8c4d8', 0.35);
// tall bluebells and grass right behind the floors
export function bellsPiece(k, sing) {
  return piece(`gl:back:bells:${k}:${sing ? 1 : 0}`, [-40, -80, 40, 4], (P) => {
    const r = rng(k + 9);
    for (let i = 0; i < 6; i++) {
      const x = -30 + i * 12 + r() * 4;
      const h = 30 + r() * 34;
      P.detail(poly(ribbon([[x, 2], [x + 2, -h * 0.6], [x + 4, -h]], (u) => 3 * (1 - u * 0.8))), i % 2 ? '#8ec0a4' : '#7cb498');
      if (i % 2 === 0) {
        const hx = x + (sing ? 4 : 7);
        const hy = -h + (sing ? -4 : 6);
        P.detail(soft([[hx - 5, hy], [hx, hy - 6], [hx + 5, hy], [hx, hy + 7]]), sing ? '#d8e4fc' : '#c4d0ec');
      }
    }
  }, { out: '#7a6a84', lw: 0 });
}

export function drawGladeBack(ctx, cam, width, height, time, map, L, sing) {
  SPAN = { far: Math.ceil(L.WIDTH * LAYERS.far + 1300), mid: Math.ceil(L.WIDTH * LAYERS.mid + 1300), near: Math.ceil(L.WIDTH * LAYERS.near + 1300) };
  const night = map.night ?? 0;
  const camBottom = Math.max(0, (map.height ?? L.GY + 40) - height);
  // pinned to the floor's height: where the floor's top shows on screen, the far glade sits behind it
  const dyOf = (f) => (L.GY - 760) - cam.y + (cam.y - camBottom) * (1 - f) * 0.4;
  // the sky: soft blue by day (warmer once the glade sings), a lilac dusk at night with stars
  const sky = ctx.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, mixHex(sing ? '#c4dcf4' : '#c4d4ee', '#3a3a6e', night * 0.85));
  sky.addColorStop(0.6, mixHex(sing ? '#e6f2f0' : '#dce8f2', '#5a5490', night * 0.8));
  sky.addColorStop(1, mixHex(sing ? '#fbf6e4' : '#eef2f0', '#8a78b0', night * 0.7));
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);
  if (night > 0.05) for (let i = 0; i < 40; i++) {
    const sx = (i * 197 + 40) % width;
    const sy = (i * 89) % (height * 0.5);
    ctx.fillStyle = `rgba(255,250,240,${night * (0.4 + 0.4 * Math.sin(time * 1.3 + i * 2.1))})`;
    ctx.beginPath();
    ctx.arc(sx, sy, 1.2, 0, TAU);
    ctx.fill();
  }
  if (night < 0.9) for (let i = 0; i < 5; i++) {
    const bx = ((i * 420 - cam.x * 0.03) % (width + 400) + width + 400) % (width + 400) - 200;
    ctx.save();
    ctx.globalAlpha = (0.08 + 0.05 * Math.sin(time * 0.6 + i * 1.7)) * (1 - night);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(bx, 0);
    ctx.lineTo(bx + 80, 0);
    ctx.lineTo(bx - 120, height);
    ctx.lineTo(bx - 240, height);
    ctx.fill();
    ctx.restore();
  }
  // petals drifting across the sky
  for (let i = 0; i < 10; i++) {
    const u = (time * 0.03 + i * 0.1) % 1;
    const px = ((u * (width + 200) + i * 137) % (width + 200)) - 100;
    const py = 60 + ((i * 53) % 200) + Math.sin(time * 0.8 + i) * 20 + u * 80;
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(time * 0.9 + i);
    ctx.fillStyle = i % 3 ? 'rgba(255,255,255,0.8)' : 'rgba(255,214,228,0.8)';
    ctx.beginPath();
    ctx.ellipse(0, 0, 3.2, 1.8, 0, 0, TAU);
    ctx.fill();
    ctx.restore();
  }
  // the far layer, the bower tree's blossoms drifting off it
  {
    const f = LAYERS.far;
    ctx.save();
    ctx.translate(-cam.x * f, dyOf(f));
    both(ctx, farPiece(sing));
    const bx = SPAN.far * 0.9;
    const by = farY(bx);
    for (let i = 0; i < 12; i++) {
      const u = (time * 0.05 + i / 12) % 1;
      ctx.fillStyle = `rgba(255,255,255,${0.85 * Math.min(1, (1 - u) * 4)})`;
      ctx.beginPath();
      ctx.ellipse(bx - 200 + ((i * 47) % 400) - u * 160 + Math.sin(u * 9 + i) * 14, by - 420 + u * 380, 2.6, 1.6, u * 6, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }
  // the middle and near trees (each its own shape, unevenly spaced), their willows' strands swaying; fireflies at night
  const gk = `${SPAN.mid}:${SPAN.near}`;
  if (gk !== GKEY) {
    GKEY = gk;
    MIDS = grove(SPAN.mid, 120, 300, 200, 300, 3).map((t) => ({ ...t, T: treeOf(t.seed, t.h) }));
    NEARS = grove(SPAN.near, 170, 420, 300, 420, 5).map((t) => ({ ...t, T: treeOf(t.seed, t.h) }));
  }
  for (const [list, f, yOf, pieceOf] of [[MIDS, LAYERS.mid, midY, midTreePiece], [NEARS, LAYERS.near, nearY, nearTreePiece]]) {
    const ox = -cam.x * f;
    const dy = dyOf(f);
    for (const [i, t] of list.entries()) {
      const tx = t.x + ox;
      if (tx < -t.h * 0.8 || tx > width + t.h * 0.8) continue;
      ctx.save();
      ctx.translate(tx, yOf(t.x) + dy);
      const u = time * 0.5 + i;
      // (swaying from the foot: the crown and its strands lean a little and back)
      ctx.transform(1, 0, 0.02 * Math.sin(u * 0.7), 1 + 0.005 * Math.sin(u), 0, 0);
      both(ctx, pieceOf(t, sing));
      ctx.restore();
    }
  }
  {
    const ox = -cam.x * LAYERS.near;
    const dy = dyOf(LAYERS.near);
    if (night > 0.05) for (let i = 0; i < 26; i++) {
      const fx = ((i * 211 + Math.sin(time * 0.3 + i) * 40) % (width + 40)) - 20;
      const fy = nearY(fx - ox) + dy - 60 - ((i * 37) % 200) + Math.sin(time * 0.7 + i * 2) * 14;
      glow(ctx, fx, fy, 6, '#f0f6ff', night * (0.5 + 0.5 * Math.sin(time * 2 + i)));
    }
  }
  // the bluebells right behind the floor, nodding, a dewdrop sliding off now and then
  {
    const f = LAYERS.bells;
    const ox = -cam.x * f;
    const dy = dyOf(f) + 8;
    const step = 70;
    const first = Math.floor(-ox / step) - 1;
    for (let i = first; i < first + width / step + 3; i++) {
      const x = i * step + ox + ((i * 31) % 20);
      const y = 752 + dy;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(Math.sin(time * 0.9 + i * 0.8) * 0.05);
      both(ctx, bellsPiece(((i % 4) + 4) % 4, sing));
      ctx.restore();
      const d = (time * 0.25 + ((i * 0.37) % 1)) % 1.8;
      if (d < 0.5) {
        ctx.fillStyle = 'rgba(214,238,255,0.85)';
        ctx.beginPath();
        ctx.ellipse(x - 20, y - 50 + d * d * 140, 1.3, 2, 0, 0, TAU);
        ctx.fill();
      }
    }
  }
}
export { MOSS };
