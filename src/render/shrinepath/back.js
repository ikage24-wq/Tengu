// The Fox Shrine Path's far view (index.js drawShrineBack; layout.js BACK lists it for the checks): the dusk sky and
// three painted layers at their own depths, each with life, all drawn new for the hill:
//   sky   dusk, violet above to rose to gold at the horizon, the sun going down in the west, its glow breathing; long
//         clouds lit gold from under; geese flying home in a soft line; the first stars as night comes
//   far   the far hills: the Ruins' last tower and its red gate to the west, the Tea Terraces' striped hills, the
//         Clockwork Carnival's big wheel and tents to the east (the wheel turns, its lights twinkle on at dusk)
//   mid   the maple hills: autumn woods in red and gold, a small pagoda roof, a stream of red gates up a far hill
//   near  big soft maple crowns behind the hill's foot, swaying slow
import { TAU, lerp, poly, lin, rgba, mixHex, piece, drawPiece } from '../bossart/kit.js';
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
    // the Ruins' last tower to the west, its red gate beside it
    const tx = W * FAR_SPOTS.tower;
    const ty = farY(tx);
    P.detail(poly([[tx - 18, ty], [tx - 15, ty - 150], [tx - 20, ty - 160], [tx + 20, ty - 160], [tx + 15, ty - 150], [tx + 18, ty]]), lin(tx - 18, 0, tx + 18, 0, [[0, '#e0c8e4'], [1, '#a890bc']]));
    for (const k of [-14, -4, 6]) P.detail(poly([[tx + k, ty - 160], [tx + k, ty - 172], [tx + k + 7, ty - 172], [tx + k + 7, ty - 160]]), '#c8b0d4');
    for (const s of [-1, 1]) P.stroke([[tx + 40 + s * 10, ty], [tx + 40 + s * 10, ty - 30]], '#d87a78', 2.4);
    P.stroke([[tx + 26, ty - 32], [tx + 54, ty - 32]], '#d87a78', 3);
    // the Tea Terraces' striped hills
    for (const u of FAR_SPOTS.tea) {
      const cx = W * u;
      const cy = farY(cx);
      const hill = curve([[cx - 170, cy + 10], [cx - 90, cy - 90], [cx, cy - 120], [cx + 90, cy - 90], [cx + 170, cy + 10]]);
      P.detail(hill, lin(cx - 170, cy - 120, cx + 170, cy, [[0, '#c4d4a8'], [1, '#98ac94']]));
      for (let k = 0; k < 6; k++) P.band(hill, [[cx - 200, cy - 100 + k * 20], [cx + 200, cy - 96 + k * 20]], 4, rgba('#eef4d8', 0.35));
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
export function midPiece(k) {
  return piece(`sp:back:mid:${k}`, [-60, 380, 620, 1100], (P) => {
    const r = rng(k * 7 + 19);
    const line = [];
    for (let x = -60; x <= 620; x += 20) line.push([x, midY(x + k * 560)]);
    const land = poly([...line, [620, 1100], [-60, 1100]]);
    P.detail(land, lin(0, 600, 0, 900, [[0, '#c88494'], [1, '#a46a88']]));
    // autumn woods: soft crown masses along the ridge, red and gold, lit from the west
    for (let x = -40; x < 600; x += 34 + r() * 26) {
      const y = midY(x + k * 560) + 6;
      const rr = 22 + r() * 18;
      const c = [['#f4a878', '#d87068'], ['#f8c890', '#e0907a'], ['#e88a80', '#b86878']][Math.floor(r() * 3)];
      P.detail(curve([[x - rr, y + 4], [x - rr * 0.8, y - rr * 0.8], [x, y - rr * 1.1], [x + rr * 0.8, y - rr * 0.7], [x + rr, y + 4]]), lin(x - rr, y - rr, x + rr, y, [[0, c[0]], [1, c[1]]]));
    }
    // a small pagoda roof among the trees on one tile, a stream of far red gates up the hill on another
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
export function nearPiece(i) {
  return piece(`sp:back:near:${i % 3}`, [-80, 420, 680, 1100], (P) => {
    const r = rng((i % 3) * 5 + 29);
    P.detail(poly([[-80, nearY], [680, nearY], [680, 1100], [-80, 1100]]), lin(0, nearY, 0, 900, [[0, '#b0768a'], [1, '#94607e']]));
    for (let x = -20; x < 640; x += 110 + r() * 80) {
      const rr = 60 + r() * 40;
      const y = nearY - rr * 0.7;
      P.detail(poly([[x - 4, nearY], [x - 3, y], [x + 3, y], [x + 4, nearY]]), '#8a6278');
      const pts = [];
      for (let k = 0; k < 12; k++) {
        const a = (k / 12) * TAU;
        const q = rr * (k % 2 ? 0.86 : 1);
        pts.push([x + Math.cos(a) * q, y + Math.sin(a) * q * 0.8]);
      }
      P.detail(curve(pts), lin(x - rr, y - rr, x + rr, y + rr, [[0, '#f0a080'], [0.6, '#d07070'], [1, '#a85a70']]));
    }
  }, { out: '#94607e', lw: 1 });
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
  // long clouds lit gold from under, drifting
  for (const c of CLOUDS) {
    const span = width + 900;
    const x = ((c.x * span + time * c.sp - cam.x * 0.02) % span + span) % span - 450;
    const y = c.y * height - cam.y * 0.03;
    for (const [dx, dy, rx, ry] of c.puffs) {
      ctx.save();
      ctx.translate(x + dx, y + dy);
      ctx.scale(1, ry / rx);
      const g = ctx.createRadialGradient(0, rx * 0.35, 0, 0, 0, rx);
      g.addColorStop(0, rgba(mixHex('#ffe0b8', '#8a78b8', night), c.a));
      g.addColorStop(0.8, rgba(mixHex('#f0b0c0', '#6a5aa0', night), c.a * 0.8));
      g.addColorStop(1, rgba('#d8a0c0', 0));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, rx, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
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
      both(ctx, midPiece(((i % 4) + 4) % 4));
      ctx.restore();
    }
  }
  // the near maples, swaying slow
  {
    const f = LAYERS.near;
    const ox = -cam.x * f;
    const dy = dyOf(f);
    const step = 600;
    const first = Math.floor(-ox / step) - 1;
    for (let i = first; i < first + width / step + 3; i++) {
      ctx.save();
      ctx.translate(i * step + ox, dy);
      ctx.translate(300, nearY);
      ctx.rotate(Math.sin(time * 0.4 + i) * 0.004);
      ctx.translate(-300, -nearY);
      both(ctx, nearPiece(((i % 3) + 3) % 3));
      ctx.restore();
    }
  }
}
export { lerp, wrapX };
