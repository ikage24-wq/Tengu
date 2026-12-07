// The Fox Shrine Path's far view (index.js drawShrineBack; layout.js BACK lists it for the checks): the dusk sky and
// three painted layers at their own depths, each with life, all drawn new for the hill:
//   sky   dusk, violet above to rose to gold at the horizon, the sun going down in the west, its glow breathing; long
//         clouds lit gold from under; geese flying home in a soft line; the first stars as night comes
//   far   the far hills: the Ruins' last tower and its red gate to the west, the Tea Terraces' bush-rowed hills, the
//         Clockwork Carnival's big wheel and tents to the east (the wheel turns, its lights twinkle on at dusk)
//   mid   the maple hills: autumn woods in red and gold, a small pagoda roof, a stream of red gates up a far hill
//   near  big soft maple crowns behind the hill's foot, swaying slow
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
  if (a <= 0.01) return;
  ctx.fillStyle = rgba('#fffaf0', a);
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x + r * 0.18, y - r * 0.18, x + r, y);
  ctx.quadraticCurveTo(x + r * 0.18, y + r * 0.18, x, y + r);
  ctx.quadraticCurveTo(x - r * 0.18, y + r * 0.18, x - r, y);
  ctx.quadraticCurveTo(x - r * 0.18, y - r * 0.18, x, y - r);
  ctx.fill();
}
const wrapX = (x, span) => ((x % span) + span) % span - 300;
// each layer's ground line in its own frame
const farY = (x) => 640 - Math.sin(x * 0.0021 + 0.8) * 22;
const midY = (x) => 700 - Math.sin(x * 0.004 + 1.3) * 26 - Math.sin(x * 0.011) * 8;
const nearY = 760;
const SPAN_PAD = 1280;
let SPAN = { far: 1500, mid: 1700, near: 2100 };

// ---------- the far hills ----------
export const FAR_SPOTS = { tower: 0.12, tea: [0.4, 0.6], wheel: 0.86 };
export function farPiece() {
  return piece(`sp:back:far:${SPAN.far}`, [-160, 200, SPAN.far + 160, 1100], (P) => {
    const r = rng(53);
    const W = SPAN.far;
    const line = [];
    for (let x = -40; x <= W + 40; x += 20) line.push([x, farY(x)]);
    const land = poly([...line, [W + 40, 1100], [-40, 1100]]);
    P.detail(land, lin(0, 560, 0, 900, [[0, '#c49ab8'], [1, '#a27ca8']]));
    // the far hills' humps, each a soft dome, its far side paler
    for (let x = -60; x < W + 60; x += 160 + r() * 120) {
      const w = 180 + r() * 160;
      const h = 50 + r() * 60;
      const y = farY(x + w / 2);
      P.detail(curve([[x, y + 10], [x + w * 0.2, y - h * 0.7], [x + w * 0.5, y - h], [x + w * 0.8, y - h * 0.6], [x + w, y + 10]]), lin(x, y - h, x + w, y, [[0, '#d8acc4'], [1, '#b08cb4']]));
    }
    // the Ruins' last tower to the west, small and hazy with distance: a slim stone tower, its window slits, its
    // crenellations, a far red gate beside it
    const tx = W * FAR_SPOTS.tower;
    const ty = farY(tx);
    const tw = poly([[tx - 11, ty + 4], [tx - 9, ty - 96], [tx - 13, ty - 102], [tx + 13, ty - 102], [tx + 9, ty - 96], [tx + 11, ty + 4]]);
    P.detail(tw, lin(tx - 12, 0, tx + 12, 0, [[0, '#dcc6e0'], [0.6, '#c4aed4'], [1, '#ae98c4']]));
    for (const k of [-11, -3, 5]) P.detail(poly([[tx + k, ty - 102], [tx + k, ty - 110], [tx + k + 6, ty - 110], [tx + k + 6, ty - 102]]), '#c8b2d6');
    for (const y of [-80, -58, -36]) P.detail(poly([[tx - 1.4, ty + y], [tx + 1.4, ty + y], [tx + 1.4, ty + y + 8], [tx - 1.4, ty + y + 8]]), rgba('#8e78a8', 0.6));
    P.detail(tw, lin(0, ty - 110, 0, ty + 4, [[0, rgba('#e8d4e8', 0)], [1, rgba('#d8bcd4', 0.55)]]));
    for (const s of [-1, 1]) P.stroke([[tx + 34 + s * 7, ty], [tx + 34 + s * 7, ty - 22]], '#d88a88', 2);
    P.stroke([[tx + 23, ty - 23], [tx + 45, ty - 23]], '#d88a88', 2.4);
    // the Tea Terraces' hills, hazy: rows of round tea bushes following the slope, one row over the next
    for (const u of FAR_SPOTS.tea) {
      const cx = W * u;
      const cy = farY(cx);
      const hill = curve([[cx - 170, cy + 10], [cx - 90, cy - 80], [cx, cy - 104], [cx + 90, cy - 80], [cx + 170, cy + 10]]);
      P.detail(hill, lin(cx - 170, cy - 104, cx + 170, cy, [[0, '#cdd4b0'], [1, '#a8ae9c']]));
      for (let k = 0; k < 6; k++) {
        const yy = cy - 88 + k * 17;
        const half = 70 + k * 18;
        for (let x = cx - half; x <= cx + half; x += 9) {
          const bump = curve([[x - 6, yy + 3], [x - 4, yy - 3], [x + 4, yy - 3.4], [x + 6, yy + 3]]);
          P.detail(bump, rgba(k % 2 ? '#b4c09c' : '#c0caa6', 0.9), { clip: hill });
          P.detail(ell(x - 1.5, yy - 1.5, 2.6, 1.2), rgba('#e8eed4', 0.5), { clip: hill });
        }
      }
      P.detail(hill, lin(0, cy - 104, 0, cy + 10, [[0, rgba('#e4d0e0', 0.1)], [1, rgba('#c8acc8', 0.45)]]));
    }
    // the carnival's tents to the east (its wheel turns each frame)
    const wx = W * FAR_SPOTS.wheel;
    const wy = farY(wx);
    for (const [dx, h, c] of [[-80, 46, '#f0a8b0'], [60, 38, '#f4c890'], [110, 30, '#e8a0c8']]) P.detail(curve([[wx + dx - 26, wy + 4], [wx + dx - 22, wy - h * 0.5], [wx + dx, wy - h], [wx + dx + 22, wy - h * 0.5], [wx + dx + 26, wy + 4]]), c);
    P.detail(poly([[wx - 30, wy], [wx - 6, wy - 100], [wx + 6, wy - 100], [wx + 30, wy]]), '#b898c4');
  }, { out: '#a07ca8', lw: 1 });
}
const wheelAt = () => [SPAN.far * FAR_SPOTS.wheel, farY(SPAN.far * FAR_SPOTS.wheel) - 100];

// ---------- the maple hills ----------
// Each tile's crowns along the ridge (where, how big, which reds), so each can breathe on its own.
const MID = [0, 1, 2, 3].map((k) => {
  const r = rng(k * 7 + 19);
  const out = [];
  for (let x = -40; x < 600; x += 34 + r() * 26) {
    const y = midY(x + k * 560) + 6;
    const rr = 22 + r() * 18;
    out.push({ x, y, rr, c: [['#f4a878', '#d87068'], ['#f8c890', '#e0907a'], ['#e88a80', '#b86878']][Math.floor(r() * 3)] });
  }
  return out;
});
export function midPiece(k) {
  return piece(`sp:back:mid:${k}`, [-60, 380, 620, 1100], (P) => {
    const line = [];
    for (let x = -60; x <= 620; x += 20) line.push([x, midY(x + k * 560)]);
    const land = poly([...line, [620, 1100], [-60, 1100]]);
    P.detail(land, lin(0, 600, 0, 900, [[0, '#c88494'], [1, '#a46a88']]));
  }, { out: '#a46a88', lw: 1 });
}
// autumn woods: soft crown masses along the ridge, red and gold, lit from the west
export function midTreePiece(k, j) {
  const { x, y, rr, c } = MID[k][j];
  return piece(`sp:back:midtree:${k}:${j}`, [x - rr - 6, y - rr * 1.1 - 6, x + rr + 6, y + 10], (P) => {
    P.detail(curve([[x - rr, y + 4], [x - rr * 0.8, y - rr * 0.8], [x, y - rr * 1.1], [x + rr * 0.8, y - rr * 0.7], [x + rr, y + 4]]), lin(x - rr, y - rr, x + rr, y, [[0, c[0]], [1, c[1]]]));
  }, { out: '#a46a88', lw: 1 });
}
// a small pagoda roof among the trees on one tile, a stream of far red gates up the hill on another
export function midTopPiece(k) {
  return piece(`sp:back:midtop:${k}`, [-60, 380, 620, 1100], (P) => {
    if (k === 1) {
      const x = 300;
      const y = midY(x + k * 560) - 20;
      for (let t = 0; t < 3; t++) {
        const yy = y - t * 26;
        const w = 46 - t * 10;
        P.detail(curve([[x - w, yy], [x - w * 0.6, yy - 12], [x + w * 0.6, yy - 12], [x + w, yy], [x, yy - 4]]), '#7a5a7e');
        P.detail(poly([[x - w * 0.5, yy], [x + w * 0.5, yy], [x + w * 0.5, yy + 14], [x - w * 0.5, yy + 14]]), '#e8c8c8');
      }
      P.stroke([[x, y - 74], [x, y - 96]], '#7a5a7e', 2);
    }
    if (k === 3) {
      for (let i = 0; i < 9; i++) {
        const x = 120 + i * 22;
        const y = midY(x + k * 560) - 10 - i * 9;
        P.stroke([[x, y], [x, y - 16]], '#e0706a', 1.8);
        P.stroke([[x - 5, y - 15], [x + 5, y - 15]], '#c85a5a', 2);
      }
    }
  }, { out: '#a46a88', lw: 1 });
}

// ---------- the near maples ----------
// Each tile's trees (where they stand, how big), so each can sway on its own trunk and drop its own leaves.
const NEAR = [0, 1, 2].map((k) => {
  const r = rng(k * 5 + 29);
  const out = [];
  for (let x = -20; x < 640; x += 110 + r() * 80) out.push({ x, rr: 60 + r() * 40 });
  const q = rng(k * 11 + 3);
  for (const t of out) t.leaves = [0, 1].map(() => ({ dx: (q() - 0.5) * t.rr * 1.3, per: 5 + q() * 4, off: q() * 9, sw: 6 + q() * 8, c: ['#f0a080', '#e08070', '#f8c890'][Math.floor(q() * 3)] }));
  return out;
});
export function nearPiece(i) {
  return piece(`sp:back:near:${i % 3}`, [-80, 420, 680, 1100], (P) => {
    P.detail(poly([[-80, nearY], [680, nearY], [680, 1100], [-80, 1100]]), lin(0, nearY, 0, 900, [[0, '#b0768a'], [1, '#94607e']]));
  }, { out: '#94607e', lw: 1 });
}
// A soft clump's outline: a round mass whose edge is a row of small scallops (leaf masses), never a smooth balloon.
function scallop(cx, cy, r, sy, lobes) {
  const pts = [];
  const N = lobes * 6;
  for (let i = 0; i < N; i++) {
    const th = (i / N) * TAU;
    const q = r * (0.9 + 0.1 * Math.sin(((i % 6) / 6) * Math.PI));
    pts.push([cx + Math.cos(th) * q, cy + Math.sin(th) * q * sy]);
  }
  return poly(pts);
}
// A near maple: a slim trunk forking into the crown, and the crown a few soft clumps, lit from the west (the sun going
// down), its underside in shade; hazy reds so it sits back behind the hill.
export function nearTreePiece(k, j) {
  const { x, rr } = NEAR[k][j];
  const y = nearY - rr * 0.7;
  return piece(`sp:back:neartree2:${k}:${j}`, [x - rr * 1.2 - 8, y - rr - 12, x + rr * 1.2 + 8, nearY + 4], (P) => {
    const r = rng(k * 31 + j * 7 + 5);
    P.detail(poly([[x - 4.5, nearY], [x - 2.5, y + rr * 0.2], [x - 9, y - rr * 0.1], [x - 6, y - rr * 0.14], [x, y + rr * 0.08], [x + 6, y - rr * 0.18], [x + 9, y - rr * 0.12], [x + 2.5, y + rr * 0.2], [x + 4.5, nearY]]), lin(x - 5, 0, x + 5, 0, [[0, '#a07488'], [1, '#7a5470']]));
    // the clumps: a wide low core, a fan of clumps over it, one on top
    const clumps = [[x, y + rr * 0.12, rr * 0.72, 0.62]];
    const n = 4;
    for (let c = 0; c < n; c++) {
      const a = Math.PI + ((c + 0.5) / n) * Math.PI;
      clumps.push([x + Math.cos(a) * rr * 0.5, y + Math.sin(a) * rr * 0.32 - rr * 0.02, rr * (0.42 + r() * 0.1), 0.78]);
    }
    clumps.push([x + (r() - 0.5) * rr * 0.2, y - rr * 0.42, rr * 0.4, 0.8]);
    const fill = lin(x - rr, y - rr, x + rr * 0.6, y + rr * 0.6, [[0, '#f8b48c'], [0.5, '#e08878'], [1, '#b86274']]);
    for (const [cx, cy, cr, sy] of clumps) P.detail(scallop(cx, cy, cr, sy, Math.max(6, Math.round(cr / 6))), fill);
    // each clump lit on its west shoulder, the crown's underside in shade
    for (const [cx, cy, cr, sy] of clumps) {
      const shape = scallop(cx, cy, cr, sy, Math.max(6, Math.round(cr / 6)));
      P.detail(ell(cx - cr * 0.3, cy - cr * sy * 0.35, cr * 0.5, cr * sy * 0.36), rgba('#ffd2a8', 0.45), { clip: shape, blur: cr * 0.2 });
    }
    P.detail(ell(x, y + rr * 0.5, rr * 0.9, rr * 0.3), rgba('#94607e', 0.35), { clip: scallop(...clumps[0].slice(0, 3), clumps[0][3], 8), blur: rr * 0.15 });
  }, { out: '#94607e', lw: 1 });
}
// A far leaf: a tiny tumbling fleck.
function fleck(ctx, x, y, s, rot, c, a) {
  if (a <= 0.02) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(1, 0.3 + 0.7 * Math.abs(Math.cos(rot * 0.7)));
  ctx.fillStyle = rgba(c, a);
  ctx.beginPath();
  ctx.moveTo(-s, 0);
  ctx.quadraticCurveTo(0, -s * 0.8, s, 0);
  ctx.quadraticCurveTo(0, s * 0.8, -s, 0);
  ctx.fill();
  ctx.restore();
}

const STARS = [];
const CLOUDS = [];
const GEESE = [];
{
  const r = rng(61);
  for (let i = 0; i < 46; i++) STARS.push({ x: r(), y: r() * 0.45, s: r() < 0.15 ? 2.6 : 0.9 + r() * 0.8, on: r(), sp: 1 + r() * 2, ph: r() * TAU });
  for (let i = 0; i < 6; i++) {
    const puffs = [];
    for (let k = 0; k < 4; k++) puffs.push([k * 60 - 90 + r() * 20, (r() - 0.5) * 8, 60 + r() * 40, 12 + r() * 8]);
    CLOUDS.push({ x: r(), y: 0.12 + r() * 0.3, sp: 3 + r() * 4, a: 0.45 + r() * 0.25, puffs });
  }
  for (let i = 0; i < 7; i++) GEESE.push({ dx: i * 16, dy: Math.abs(i - 3) * 8 });
}

export function drawShrineFar(ctx, cam, width, height, time, map, L) {
  SPAN = { far: Math.ceil(L.WIDTH * LAYERS.far + SPAN_PAD), mid: Math.ceil(L.WIDTH * LAYERS.mid + SPAN_PAD), near: Math.ceil(L.WIDTH * LAYERS.near + SPAN_PAD) };
  const night = Math.max(0, Math.min(1, ((map.night ?? 0) - 0.15) / 0.5));
  const camBottom = Math.max(0, (map.height ?? L.GY + 40) - height);
  // pinned to the hill's foot: as you climb, the far country sinks a little below you
  const dyOf = (f) => (L.GY - 760) - cam.y + (cam.y - camBottom) * (1 - f) * 0.4;
  const sky = ctx.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, mixHex('#5c4a8e', '#1e1a4a', night));
  sky.addColorStop(0.45, mixHex('#a87aaa', '#3c3274', night));
  sky.addColorStop(0.78, mixHex('#ec9ea8', '#7a5c9a', night));
  sky.addColorStop(1, mixHex('#ffd6a0', '#a07898', night));
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);
  // the sun going down in the west, its glow breathing
  {
    const sx = width * 0.12 - cam.x * 0.01;
    const sy = height * 0.62 - cam.y * 0.02 + night * 120;
    glow(ctx, sx, sy, 260 + Math.sin(time * 0.4) * 10, '#ffd6a0', 0.5 * (1 - night));
    glow(ctx, sx, sy, 90, '#fff2d0', 0.6 * (1 - night));
    ctx.fillStyle = rgba('#fff4d8', 0.9 * (1 - night));
    ctx.beginPath();
    ctx.arc(sx, sy, 34, 0, TAU);
    ctx.fill();
  }
  // the first stars as night comes
  for (const s of STARS) {
    const show = Math.max(0, Math.min(1, (night * 1.3 - s.on * 0.8) * 3));
    if (show <= 0) continue;
    const x = ((s.x * (width + 200) - cam.x * 0.008) % (width + 200) + width + 200) % (width + 200) - 100;
    const y = s.y * height - cam.y * 0.02 + 20;
    const tw = 0.55 + 0.45 * Math.sin(time * s.sp + s.ph);
    twinkle(ctx, x, y, s.s * (1 + 0.2 * tw), (0.6 * tw + 0.3) * show);
  }
  // long clouds drifting: soft domed tops over one flat base, violet on top, rose through the middle, lit gold from
  // under by the sun going down, a bright rim along the base
  for (const c of CLOUDS) {
    const span = width + 900;
    const x = ((c.x * span + time * c.sp - cam.x * 0.02) % span + span) % span - 450;
    const y = c.y * height - cam.y * 0.03;
    const x0 = Math.min(...c.puffs.map(([dx, , rx]) => dx - rx));
    const x1 = Math.max(...c.puffs.map(([dx, , rx]) => dx + rx));
    const tall = Math.max(...c.puffs.map(([, dy, , ry]) => ry * 2.3 - dy));
    const base = 7;
    ctx.save();
    ctx.translate(x, y);
    ctx.beginPath();
    for (const [dx, dy, rx, ry] of c.puffs) {
      ctx.moveTo(dx + rx, base);
      ctx.ellipse(dx, base + dy * 0.5, rx, ry * 2.3, 0, 0, Math.PI, true);
      ctx.closePath();
    }
    ctx.moveTo(x0 + 18, base);
    ctx.lineTo(x1 - 18, base);
    ctx.quadraticCurveTo(x1, base, x1 - 6, base - 4);
    ctx.lineTo(x0 + 6, base - 4);
    ctx.quadraticCurveTo(x0, base, x0 + 18, base);
    const g = ctx.createLinearGradient(0, base - tall, 0, base);
    g.addColorStop(0, rgba(mixHex('#c898c8', '#4c4284', night), c.a * 0.85));
    g.addColorStop(0.55, rgba(mixHex('#f0b2c0', '#6a5aa0', night), c.a));
    g.addColorStop(1, rgba(mixHex('#ffe2bc', '#8a78b8', night), c.a));
    ctx.fillStyle = g;
    ctx.fill();
    ctx.strokeStyle = rgba(mixHex('#fff0d4', '#a898d0', night), c.a * 0.55);
    ctx.lineWidth = 1.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x0 + 22, base - 0.5);
    ctx.lineTo(x1 - 22, base - 0.5);
    ctx.stroke();
    ctx.restore();
  }
  // geese flying home in a soft line
  if (night < 0.85) {
    const span = width + 600;
    const gx = ((time * 22 - cam.x * 0.03) % span + span) % span - 300;
    const gy = height * 0.22 - cam.y * 0.03 + Math.sin(time * 0.3) * 10;
    ctx.strokeStyle = rgba('#5a4878', 0.5 * (1 - night));
    ctx.lineWidth = 1.5;
    ctx.lineCap = 'round';
    for (const [i, g] of GEESE.entries()) {
      const x = gx - g.dx;
      const y = gy + g.dy;
      const f = Math.sin(time * 5 + i * 0.8) * 3;
      ctx.beginPath();
      ctx.moveTo(x - 6, y - f);
      ctx.quadraticCurveTo(x - 3, y - 3, x, y);
      ctx.quadraticCurveTo(x + 3, y - 3, x + 6, y - f);
      ctx.stroke();
    }
  }
  // the far hills, the carnival's wheel turning, its lights
  {
    const f = LAYERS.far;
    const ox = -cam.x * f;
    const dy = dyOf(f);
    ctx.save();
    ctx.translate(ox, dy);
    both(ctx, farPiece());
    const [wx, wy] = wheelAt();
    ctx.strokeStyle = '#c8a8d0';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(wx, wy, 44, 0, TAU);
    ctx.stroke();
    for (let k = 0; k < 8; k++) {
      const a = time * 0.15 + (k / 8) * TAU;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(wx, wy);
      ctx.lineTo(wx + Math.cos(a) * 44, wy + Math.sin(a) * 44);
      ctx.stroke();
      const lit = 0.3 + 0.5 * night + 0.2 * Math.sin(time * 2 + k);
      glow(ctx, wx + Math.cos(a) * 44, wy + Math.sin(a) * 44, 7, '#fff0c0', lit);
    }
    ctx.restore();
  }
  // the maple hills
  {
    const f = LAYERS.mid;
    const ox = -cam.x * f;
    const dy = dyOf(f);
    const step = 560;
    const first = Math.floor(-ox / step) - 1;
    for (let i = first; i < first + width / step + 3; i++) {
      ctx.save();
      ctx.translate(i * step + ox, dy);
      const k = ((i % 4) + 4) % 4;
      // (the crowns breathe each on its own, slow, the way the Great Maple does: no wind needed)
      const parts = [[midPiece(k), null], ...MID[k].map((t, j) => [midTreePiece(k, j), t, (Math.sin(time * 0.8 + j * 2.1 + i * 1.3) * 0.7 + Math.sin(time * 1.31 + j * 1.3) * 0.3) * 0.05]), ...(k === 1 || k === 3 ? [[midTopPiece(k), null]] : [])];
      for (const pass of ['line', 'fill']) {
        for (const [pc, t, a] of parts) {
          if (!t) {
            drawPiece(ctx, pc, pass);
            continue;
          }
          ctx.save();
          ctx.translate(t.x, t.y + 4);
          ctx.rotate(a);
          ctx.translate(-t.x, -t.y - 4);
          drawPiece(ctx, pc, pass);
          ctx.restore();
        }
      }
      // a few leaves drifting down out of the woods
      for (let q = 0; q < 4; q++) {
        const per = 6 + q * 1.3;
        const c = (time + q * 2.7 + i * 1.9) % per;
        const dur = 3.4;
        if (c >= dur) continue;
        const u = c / dur;
        const x0 = 70 + q * 140 + ((i * 37) % 50);
        const y0 = midY(x0 + k * 560) - 30;
        fleck(ctx, x0 + u * 14 + Math.sin(u * TAU) * 5, y0 + u * 30, 1.7, c * 4 + q, q % 2 ? '#f8c890' : '#e88a80', 0.8 * Math.sin(u * Math.PI));
      }
      // the far red gates glow at night
      if (k === 3 && night > 0.05) for (let g = 0; g < 9; g++) {
        const x = 120 + g * 22;
        const y = midY(x + k * 560) - 10 - g * 9 - 15;
        glow(ctx, x, y, 7, '#ffb080', night * (0.4 + 0.15 * Math.sin(time * 1.6 + g)));
      }
      ctx.restore();
    }
  }
  // the near maples, each crown swaying slow on its own trunk, a leaf letting go now and then
  {
    const f = LAYERS.near;
    const ox = -cam.x * f;
    const dy = dyOf(f);
    const step = 600;
    const first = Math.floor(-ox / step) - 1;
    for (let i = first; i < first + width / step + 3; i++) {
      const k = ((i % 3) + 3) % 3;
      const land = nearPiece(k);
      const trees = NEAR[k].map((t, j) => [t, nearTreePiece(k, j), (Math.sin(time * 0.62 + i * 2.3 + j * 1.7) * 0.7 + Math.sin(time * 1.03 + j * 2.9 + i) * 0.3) * 0.03]);
      ctx.save();
      ctx.translate(i * step + ox, dy);
      // (every outline first, then every fill, so the crowns still read as one soft wood)
      for (const pass of ['line', 'fill']) {
        drawPiece(ctx, land, pass);
        for (const [t, pc, a] of trees) {
          ctx.save();
          ctx.translate(t.x, nearY);
          ctx.rotate(a);
          ctx.translate(-t.x, -nearY);
          drawPiece(ctx, pc, pass);
          ctx.restore();
        }
      }
      for (const [t, , a] of trees) {
        const top = nearY - t.rr * 0.7;
        for (const lf of t.leaves) {
          const c = (time + lf.off + i * 3.1) % lf.per;
          const dur = 2.8;
          const lie = 1.4;
          const x0 = t.x + lf.dx + a * (nearY - top);
          const y0 = top + t.rr * 0.25;
          if (c < dur) {
            const u = c / dur;
            fleck(ctx, x0 + u * 10 + Math.sin(u * TAU * 1.2) * lf.sw * Math.sin(u * Math.PI), lerp(y0, nearY - 1, u), 2.6, c * 3.4 + lf.off, lf.c, Math.min(1, u * 6) * 0.9);
          } else if (c < dur + lie) {
            fleck(ctx, x0 + 10, nearY - 1, 2.6, 0.2, lf.c, 0.9 * Math.min(1, (dur + lie - c) / 0.6));
          }
        }
      }
      ctx.restore();
    }
  }
}
export { lerp, wrapX };
