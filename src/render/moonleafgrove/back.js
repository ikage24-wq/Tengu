// Moonleaf Grove's far view (index.js drawGroveBack; layout.js BACK lists it for the checks): four painted layers at
// their own depths, each with life, all drawn new for the Grove:
//   sky   soft lavender by day, deep blue at night (the shared day clock), stars coming out, the moon, its halo
//         breathing, and a few stray candles that drifted up far too high and bob there
//   far   blue hills; Mossy Woods' green round treetops to the west; the Observatory's dome on its hill to the east,
//         its slit of light, its telescope slowly turning
//   mid   the moonlit wood: pale leaning trunks, a branch off each, crowns of leaf clumps (the Moon Tree's own kind,
//         hazed by the distance), lanterns hung in them swaying, mist between them
//   near  a hedge of ferns and glowcaps right behind the floor, the ferns swaying, the caps breathing light, sparks
//         drifting up
import { TAU, poly, lin, rgba, mixHex, piece, drawPiece, ribbon } from '../bossart/kit.js';
import { rng } from '../sproutvillage/ground.js';
import { curve } from '../windycanyon/pieces.js';
import { LEAF, MOSS, CAP, STONE, clump } from './pieces.js';

const LAYERS = { far: 0.05, mid: 0.14, near: 0.3 };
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
  ctx.fillStyle = `rgba(255,252,236,${a.toFixed(3)})`;
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x + r * 0.18, y - r * 0.18, x + r, y);
  ctx.quadraticCurveTo(x + r * 0.18, y + r * 0.18, x, y + r);
  ctx.quadraticCurveTo(x - r * 0.18, y + r * 0.18, x - r, y);
  ctx.quadraticCurveTo(x - r * 0.18, y - r * 0.18, x, y - r);
  ctx.fill();
}
const wrapX = (v, span) => ((v % span) + span) % span - 300;
// each layer's ground line in the far view's own frame (the floor's top sits at about 760)
const farY = (x) => 640 - Math.sin(x * 0.0024 + 0.5) * 18;
const midY = 712;
const nearY = 752;
const SPAN_PAD = 1280;
let SPAN = { far: 1600, mid: 1800, near: 2400 };

// the far hills: two rows of soft blue hills, Mossy Woods' green treetops at the west end, the Observatory's hill east
export function farPiece() {
  return piece(`mg:back:far:${SPAN.far}`, [-160, 220, SPAN.far + 160, 1100], (P) => {
    const r = rng(31);
    const back = [];
    for (let x = -40; x <= SPAN.far + 40; x += 20) back.push([x, farY(x) - 70 - Math.sin(x * 0.006) * 30 - Math.sin(x * 0.0021 + 1) * 40]);
    P.detail(poly([...back, [SPAN.far + 40, 1100], [-40, 1100]]), '#8e88cc');
    const front = [];
    for (let x = -40; x <= SPAN.far + 40; x += 20) front.push([x, farY(x) - Math.sin(x * 0.0045 + 2) * 26]);
    P.detail(poly([...front, [SPAN.far + 40, 1100], [-40, 1100]]), '#7a74be');
    // Mossy Woods to the west: a band of round green-blue treetops
    for (let x = -20; x < Math.min(420, SPAN.far); x += 34 + r() * 16) {
      const y = farY(x) - 10 - r() * 14;
      P.detail(curve([[x - 26, y + 24], [x - 22, y - 10], [x, y - 22], [x + 22, y - 10], [x + 26, y + 24]]), mixHex('#7ab8a8', '#7a74be', 0.35));
    }
    // the Observatory's hill to the east, its dome on top
    const ox = SPAN.far - 260;
    const oy = farY(ox) - 120;
    P.detail(curve([[ox - 260, farY(ox - 260) + 30], [ox - 120, oy + 40], [ox, oy], [ox + 120, oy + 30], [ox + 260, farY(ox + 260) + 30], [ox, 1100]]), '#8680c6');
    P.detail(curve([[ox - 34, oy + 4], [ox - 30, oy - 26], [ox, oy - 40], [ox + 30, oy - 26], [ox + 34, oy + 4]]), '#c8c2ec');
    P.detail(poly([[ox - 40, oy + 2], [ox + 40, oy + 2], [ox + 36, oy + 14], [ox - 36, oy + 14]]), '#aaa2dc');
    // haze lying in the dips, soft
    P.band(poly([...front, [SPAN.far + 40, 1100], [-40, 1100]]), front.map(([x, y]) => [x, y + 22]), 18, rgba('#ece6ff', 0.22));
  });
}
// (where the Observatory's dome sits in the far layer, for its light and telescope)
const domeOf = () => {
  const ox = SPAN.far - 260;
  return [ox, farY(ox) - 160];
};
// the moonlit wood: pale trunks of their own heights and leans, a branch off each, crowns of leaf clumps lit on top,
// hazed by the distance, no outlines (one piece per stretch)
export function midPiece(k) {
  return piece(`mg:back:mid:${k}`, [-140, 200, 660, 800], (P) => {
    const r = rng(53 + k * 7);
    const haze = '#8e88cc';
    const bark = [mixHex('#d6d0f4', haze, 0.2), mixHex('#a49cd4', haze, 0.2)];
    for (let i = 0; i < 5; i++) {
      const x = 20 + i * 120 + (r() - 0.5) * 40;
      const top = 470 + r() * 80;
      const w = 70 + r() * 36;
      const lean = (r() - 0.5) * 30;
      const s = r() < 0.5 ? -1 : 1;
      const cx = x + lean;
      // the trunk, tapering, and a branch reaching off to one side
      P.detail(poly(ribbon([[x, midY + 40], [x + lean * 0.4, (midY + top) / 2], [cx, top + 12]], (u) => 8 - u * 4, { n: 6 })), lin(x - 8, 0, x + 8, 0, [[0, bark[0]], [1, bark[1]]]));
      const by = lerp2(midY, top, 0.62);
      P.detail(poly(ribbon([[x + lean * 0.55, by], [cx + s * w * 0.35, by - 26], [cx + s * w * 0.6, top + w * 0.12]], (u) => 4 - u * 2.4, { n: 6 })), bark[1]);
      // its crown: a few clumps, the back ones deeper, each lit on top
      const clumps = [
        [cx + s * w * 0.55, top + w * 0.16, w * 0.48, w * 0.36, 0],
        [cx - s * w * 0.5, top + w * 0.24, w * 0.44, w * 0.32, 0],
        [cx, top, w * 0.72, w * 0.5, 1],
        [cx + s * w * 0.12, top - w * 0.36, w * 0.48, w * 0.34, 1],
      ];
      for (const [j, [qx, qy, rx, ry, front]] of clumps.entries()) {
        const c = clump(qx, qy, rx, ry, 700 + k * 40 + i * 5 + j);
        const hi = mixHex(LEAF[1], haze, front ? 0.38 : 0.5);
        const lo = mixHex(LEAF[3], haze, front ? 0.36 : 0.45);
        P.detail(c, lin(0, qy - ry, 0, qy + ry, [[0, hi], [1, lo]]));
        P.band(c, [[qx - rx * 0.8, qy - ry * 0.35], [qx - rx * 0.2, qy - ry * 0.9], [qx + rx * 0.5, qy - ry * 0.7]], ry * 0.28, rgba('#ffffff', 0.14), { blur: 3 });
        P.band(c, [[qx - rx, qy + ry * 0.6], [qx, qy + ry * 0.95], [qx + rx, qy + ry * 0.6]], ry * 0.3, rgba(LEAF[4], 0.16), { blur: 3 });
      }
    }
    // the wood floor's soft line
    P.detail(poly([[-140, midY], [660, midY - 6], [660, 800], [-140, 800]]), '#8a84c8');
  });
}
const lerp2 = (a, b, u) => a + (b - a) * u;
// where each stretch of the wood hangs its lanterns (stretch-local), and how long their strings are
const MID_LANTERNS = [[80, 520, 34], [250, 490, 28], [420, 540, 40]];
// the near hedge: ferns and glowcaps right behind the floor
export function nearPiece(k) {
  return piece(`mg:back:near:${k}`, [-60, 560, 660, 860], (P) => {
    const r = rng(91 + k * 13);
    const bank = [];
    for (let x = -60; x <= 660; x += 30) bank.push([x, nearY - 46 - Math.sin(x * 0.02 + k) * 10 - r() * 8]);
    P.detail(curve([...bank, [660, 860], [-60, 860]]), lin(0, nearY - 70, 0, nearY + 10, [[0, mixHex(MOSS[2], '#8e88cc', 0.45)], [1, mixHex(MOSS[3], '#7a74be', 0.5)]]));
    // glowcaps along it at their own spacing
    for (let x = 30 + r() * 60; x < 600; x += 120 + r() * 120) {
      const s = 0.7 + r() * 0.6;
      const y = nearY - 30 - r() * 10;
      P.detail(poly([[x - 2 * s, y + 20], [x - 2 * s, y], [x + 2 * s, y], [x + 2 * s, y + 20]]), STONE[2]);
      P.detail(curve([[x - 14 * s, y + 2], [x - 10 * s, y - 12 * s], [x, y - 16 * s], [x + 10 * s, y - 12 * s], [x + 14 * s, y + 2]]), mixHex(CAP[2], '#8e88cc', 0.3));
    }
  });
}
const STARS = (() => {
  const r = rng(17);
  const out = [];
  for (let i = 0; i < 150; i++) out.push({ x: r(), y: r() * 0.55, s: 0.7 + r() * r() * 3.2, sp: 1.1 + r() * 2.2, ph: r() * TAU });
  return out;
})();
// the stray candles that drifted far too high and bob up there in the sky
const STRAYS = [[0.18, 0.2, 0.7], [0.47, 0.12, 1], [0.71, 0.24, 0.8], [0.9, 0.1, 0.6]];

// The far view, painted for the day clock: `k` how far into night it is (0 day, 1 night).
export function drawGroveFar(ctx, cam, width, height, time, map, L, k) {
  SPAN = { far: Math.ceil(L.WIDTH * LAYERS.far + SPAN_PAD), mid: Math.ceil(L.WIDTH * LAYERS.mid + SPAN_PAD), near: Math.ceil(L.WIDTH * LAYERS.near + SPAN_PAD) };
  const camBottom = Math.max(0, (map.height ?? L.GY + 40) - height);
  const dyOf = (f) => (L.GY - 760) - cam.y + (cam.y - camBottom) * (1 - f) * 0.4;
  const sky = ctx.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, mixHex('#7a6cc8', '#1e1e5c', k));
  sky.addColorStop(0.55, mixHex('#a89ae0', '#3e3c90', k));
  sky.addColorStop(1, mixHex('#e8def9', '#8c7ec8', k));
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);
  // the stars, coming out with the night
  const shift = -cam.x * 0.008;
  const sa = 0.25 + 0.75 * k;
  for (const s of STARS) {
    const x = ((s.x * (width + 200) + shift) % (width + 200) + width + 200) % (width + 200) - 100;
    const y = s.y * height - cam.y * 0.02 + 16;
    const tw = 0.55 + 0.45 * Math.sin(time * s.sp + s.ph);
    if (s.s > 2.4) {
      glow(ctx, x, y, s.s * 3, '#fff8e0', 0.22 * tw * sa);
      twinkle(ctx, x, y, s.s * (0.8 + 0.2 * tw), (0.8 * tw + 0.2) * sa);
    } else {
      ctx.fillStyle = `rgba(255,252,240,${((0.3 + 0.5 * tw) * sa).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(x, y, s.s, 0, TAU);
      ctx.fill();
    }
  }
  // the moon, its halo breathing (pale by day)
  {
    const mx = width * 0.78 - cam.x * 0.01;
    const my = 104 - cam.y * 0.02;
    glow(ctx, mx, my, 170 + Math.sin(time * 0.5) * 8, '#eceaff', 0.25 + 0.3 * k);
    ctx.fillStyle = `rgba(250,248,255,${(0.55 + 0.45 * k).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(mx, my, 54, 0, TAU);
    ctx.fill();
    ctx.fillStyle = `rgba(206,204,236,${(0.3 + 0.2 * k).toFixed(3)})`;
    for (const [dx, dy, rx, ry] of [[-18, -12, 16, 11], [14, 10, 13, 9], [-6, 22, 8, 6]]) {
      ctx.beginPath();
      ctx.ellipse(mx + dx, my + dy, rx, ry, 0.3, 0, TAU);
      ctx.fill();
    }
  }
  // the stray candles bobbing high up in the sky, their flames winking
  for (const [i, [fx, fy, s]] of STRAYS.entries()) {
    const x = fx * width - cam.x * 0.012 + Math.sin(time * 0.3 + i * 2) * 14;
    const y = fy * height - cam.y * 0.02 + Math.sin(time * 0.5 + i) * 8;
    glow(ctx, x, y - 6 * s, 16 * s, '#ffd890', 0.35 + 0.35 * k);
    ctx.fillStyle = 'rgba(255,246,226,0.9)';
    ctx.fillRect(x - 2 * s, y - 4 * s, 4 * s, 8 * s);
    ctx.fillStyle = '#ffc860';
    ctx.beginPath();
    ctx.ellipse(x, y - 7 * s, 1.6 * s, 2.6 * s + Math.sin(time * 7 + i) * 0.5, 0, 0, TAU);
    ctx.fill();
  }
  // the far hills, the Observatory's slit of light and its telescope turning slowly
  {
    const f = LAYERS.far;
    ctx.save();
    ctx.translate(-cam.x * f, dyOf(f));
    both(ctx, farPiece());
    const [ox, oy] = domeOf();
    glow(ctx, ox, oy + 6, 24, '#ffe8a0', 0.3 + 0.35 * k + 0.08 * Math.sin(time * 0.9));
    ctx.strokeStyle = '#fff0b8';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(ox - 1, oy - 10);
    ctx.lineTo(ox + 2, oy + 16);
    ctx.stroke();
    const a = -0.95 + Math.sin(time * 0.12) * 0.35;
    ctx.strokeStyle = '#dcd8f4';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(ox + 4, oy - 6);
    ctx.lineTo(ox + 4 + Math.cos(a) * 36, oy - 6 + Math.sin(a) * 36);
    ctx.stroke();
    ctx.restore();
  }
  // the moonlit wood, its lanterns swaying, mist drifting between the trunks
  {
    const f = LAYERS.mid;
    const ox = -cam.x * f;
    const dy = dyOf(f);
    const step = 560;
    const first = Math.floor(-ox / step) - 1;
    for (let i = first; i < first + width / step + 3; i++) {
      const bx = i * step + ox;
      ctx.save();
      ctx.translate(bx, dy);
      both(ctx, midPiece(((i % 3) + 3) % 3));
      ctx.restore();
      for (const [j, [lx, ly, len]] of MID_LANTERNS.entries()) {
        const sw = Math.sin(time * 0.9 + i * 1.3 + j * 2) * 0.12;
        const x = bx + lx + Math.sin(sw) * len;
        const y = dy + ly + Math.cos(sw) * len;
        ctx.strokeStyle = 'rgba(220,214,240,0.6)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(bx + lx, dy + ly);
        ctx.lineTo(x, y);
        ctx.stroke();
        glow(ctx, x, y + 6, 26, '#ffd890', 0.3 + 0.4 * k);
        ctx.fillStyle = '#ffe6b0';
        ctx.beginPath();
        ctx.ellipse(x, y + 6, 5, 7, 0, 0, TAU);
        ctx.fill();
      }
    }
    for (let m = 0; m < 5; m++) {
      const drift = 8 + (m % 3) * 4; // (each mist bank its own steady drift)
      const x = wrapX(time * drift + m * 300 - cam.x * f, width + 600);
      const y = midY + dy - 60 + m * 14;
      const g = ctx.createRadialGradient(x, y, 0, x, y, 260);
      g.addColorStop(0, `rgba(240,236,255,${(0.2 - k * 0.06).toFixed(3)})`);
      g.addColorStop(1, 'rgba(240,236,255,0)');
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(1, 0.18);
      ctx.translate(-x, -y);
      ctx.fillStyle = g;
      ctx.fillRect(x - 260, y - 260, 520, 520);
      ctx.restore();
    }
  }
  // the near hedge: the ferns swaying, the caps breathing light, sparks drifting up
  {
    const f = LAYERS.near;
    const ox = -cam.x * f;
    const dy = dyOf(f);
    const step = 600;
    const first = Math.floor(-ox / step) - 1;
    for (let i = first; i < first + width / step + 3; i++) {
      ctx.save();
      ctx.translate(i * step + ox, dy);
      both(ctx, nearPiece(((i % 4) + 4) % 4));
      ctx.restore();
    }
    // the ferns: soft fronds curling up off the hedge, each swaying in its own time
    ctx.lineCap = 'round';
    const g0 = Math.floor(-ox / 46) - 1;
    for (let i = g0; i < g0 + width / 46 + 2; i++) {
      const h = ((((i * 7919) % 53) + 53) % 53) / 53;
      const x = i * 46 + ox + h * 20;
      const y = nearY + dy - 40 - h * 8;
      const tall = 22 + h * 16;
      const sway = Math.sin(time * (0.8 + h * 0.5) + i * 0.9) * (3 + h * 2);
      ctx.strokeStyle = `rgba(150,210,190,${(0.7 - k * 0.2).toFixed(3)})`;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(x, y + 6);
      ctx.quadraticCurveTo(x + sway * 0.4, y - tall * 0.6, x + sway + 6, y - tall);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x + 2, y + 6);
      ctx.quadraticCurveTo(x - 8 + sway * 0.3, y - tall * 0.4, x - 12 + sway, y - tall * 0.7);
      ctx.stroke();
    }
    // the glowcaps breathing light, brighter at night
    for (let i = 0; i < 16; i++) {
      const x = ((i * 157 + 40 - cam.x * f) % (width + 80) + width + 80) % (width + 80) - 40;
      const y = nearY + dy - 46 - ((i * 37) % 14);
      glow(ctx, x, y, 20, '#d8c0ff', (0.12 + 0.28 * k) * (0.6 + 0.4 * Math.sin(time * 0.8 + i * 1.7)));
    }
    // sparks drifting up out of the hedge
    for (let i = 0; i < 18; i++) {
      const u = (time * (0.05 + (i % 4) * 0.012) + i * 0.13) % 1;
      const x = ((i * 191 + Math.sin(time * 0.4 + i) * 20 - cam.x * f * 0.6) % (width + 40) + width + 40) % (width + 40) - 20;
      const y = nearY + dy - 40 - u * 220;
      ctx.fillStyle = `rgba(255,236,180,${((0.4 + 0.5 * k) * Math.sin(u * Math.PI)).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(x, y, 1.6 + (i % 3) * 0.5, 0, TAU);
      ctx.fill();
    }
  }
}
