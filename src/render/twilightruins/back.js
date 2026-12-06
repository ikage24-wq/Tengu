// Twilight Ruins' far view (index.js drawRuinsBack; layout.js BACK lists it for the checks): four painted layers at
// their own depths, each with life, all drawn new for the ruins:
//   sky   dusk, lilac above going rose at the horizon (deep indigo as night comes); long dusk clouds lit pink from
//         under, drifting; the first stars twinkling on one by one; the moon rising pale in the east; birds wheeling home
//   far   the far hills: the Moon Tree's huge crown over Moonleaf Grove to the west, its candles twinkling; the Tea
//         Terraces' stepped hills, steam drifting off them; the Fox Shrine's red gate on its hill to the east, lanterns
//   mid   the old Moon Guard's outer works: a broken aqueduct, two far towers with banners rippling, mist between
//   near  the temple precinct right behind the floors: its fallen colonnade, tall cypresses swaying slow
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
// a soft four-point twinkle (the game's curvy sparkle)
function twinkle(ctx, x, y, r, a, col = '255,250,238') {
  if (a <= 0.01) return;
  ctx.fillStyle = `rgba(${col},${a.toFixed(3)})`;
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x + r * 0.18, y - r * 0.18, x + r, y);
  ctx.quadraticCurveTo(x + r * 0.18, y + r * 0.18, x, y + r);
  ctx.quadraticCurveTo(x - r * 0.18, y + r * 0.18, x - r, y);
  ctx.quadraticCurveTo(x - r * 0.18, y - r * 0.18, x, y - r);
  ctx.fill();
}
// each layer's ground line in its own frame (the courtyard's floor sits at about 760)
const farY = (x) => 640 - Math.sin(x * 0.0022 + 0.4) * 18;
const midY = 700;
const nearY = 752;
const SPAN_PAD = 1280;
let SPAN = { far: 1500, mid: 1700, near: 2100 };

// ---------- the far hills ----------
// The Moon Tree to the west (its crown a vast soft dome of leaf over the far wood, a slim trunk), where its candles
// twinkle; the Tea Terraces' stepped hills in the middle, their rows of tea bushes; the Fox Shrine's hill east, its red
// gate on top. Everything in the dusk haze: no outlines, the far side of each hill paler.
export const FAR_SPOTS = { tree: 0.1, tea: [0.36, 0.62], shrine: 0.9 };
export function farPiece() {
  return piece(`tr:back:far:${SPAN.far}`, [-160, 140, SPAN.far + 160, 1100], (P) => {
    const r = rng(37);
    const W = SPAN.far;
    // the haze line everything stands in
    const line = [];
    for (let x = -40; x <= W + 40; x += 20) line.push([x, farY(x)]);
    P.detail(poly([...line, [W + 40, 1100], [-40, 1100]]), '#9c86c4');
    // a soft far wood along the foot, its crowns rounded
    const wood = [[-40, 1100]];
    for (let x = -40; x <= W + 40; x += 28 + r() * 20) wood.push([x, farY(x) - 26 - r() * 22]);
    wood.push([W + 40, 1100]);
    P.detail(curve(wood), '#8c76b8');
    // the Moon Tree: its trunk, its crown
    const tx = W * FAR_SPOTS.tree;
    const ty = farY(tx);
    P.detail(curve([[tx - 26, ty + 20], [tx - 14, ty - 120], [tx - 6, ty - 200], [tx + 6, ty - 200], [tx + 14, ty - 120], [tx + 26, ty + 20]]), '#7a64a8');
    const crown = [];
    for (let i = 0; i <= 18; i++) {
      const a = Math.PI + (i / 18) * Math.PI;
      const k = 1 + Math.sin(i * 1.7) * 0.06;
      crown.push([tx + Math.cos(a) * 220 * k, ty - 200 + Math.sin(a) * 150 * k]);
    }
    crown.push([tx + 200, ty - 170], [tx - 200, ty - 170]);
    P.detail(curve(crown), lin(0, ty - 350, 0, ty - 170, [[0, '#8a7cc8'], [1, '#6e5ca8']]));
    P.band(curve(crown), [[tx - 200, ty - 250], [tx - 60, ty - 340], [tx + 80, ty - 340]], 10, rgba('#ffd8e0', 0.22));
    // the Tea Terraces: two stepped hills, each step a lit lip and a row of tea bushes
    for (const u of FAR_SPOTS.tea) {
      const cx = W * u;
      const by = farY(cx) + 30;
      const steps = 5;
      const hw = 240;
      const hill = [[cx - hw - 80, by + 60]];
      for (let s = 0; s < steps; s++) {
        const w = hw - s * 40;
        hill.push([cx - w - 10, by - s * 34], [cx - w + 6, by - s * 34 - 30]);
      }
      hill.push([cx, by - steps * 34 - 14]);
      for (let s = steps - 1; s >= 0; s--) {
        const w = hw - s * 40;
        hill.push([cx + w - 6, by - s * 34 - 30], [cx + w + 10, by - s * 34]);
      }
      hill.push([cx + hw + 80, by + 60]);
      const h = curve(hill);
      P.detail(h, lin(cx - hw, 0, cx + hw, 0, [[0, '#a492c8'], [1, '#8c78b8']]));
      for (let s = 0; s < steps; s++) {
        const w = hw - s * 40;
        P.band(h, [[cx - w + 4, by - s * 34 - 29], [cx + w - 4, by - s * 34 - 29]], 2.4, rgba('#d8f0c8', 0.35));
        P.band(h, [[cx - w + 10, by - s * 34 - 22], [cx + w - 10, by - s * 34 - 22]], 5, rgba('#7ca88c', 0.32));
      }
      // a teahouse on top
      const top = by - steps * 34 - 14;
      P.detail(curve([[cx - 22, top + 4], [cx - 22, top - 14], [cx + 22, top - 14], [cx + 22, top + 4]]), '#c4b0d8');
      P.detail(curve([[cx - 34, top - 12], [cx, top - 34], [cx + 34, top - 12], [cx + 26, top - 10], [cx - 26, top - 10]]), '#8a6a9a');
    }
    // the Fox Shrine's hill and its red gate on top
    const sx = W * FAR_SPOTS.shrine;
    const sy = farY(sx);
    P.detail(curve([[sx - 280, sy + 60], [sx - 140, sy - 110], [sx, sy - 136], [sx + 140, sy - 110], [sx + 280, sy + 60]]), lin(0, sy - 136, 0, sy + 60, [[0, '#a490cc'], [1, '#9480c0']]));
    const gy = sy - 136;
    for (const s of [-1, 1]) P.detail(curve([[sx + s * 16 - 3, gy + 2], [sx + s * 16 - 2, gy - 32], [sx + s * 16 + 2, gy - 32], [sx + s * 16 + 3, gy + 2]]), '#d86a66');
    P.detail(curve([[sx - 30, gy - 40], [sx, gy - 36], [sx + 30, gy - 40], [sx + 26, gy - 33], [sx - 26, gy - 33]]), '#c45a5e');
    P.detail(curve([[sx - 22, gy - 26], [sx + 22, gy - 26], [sx + 22, gy - 22], [sx - 22, gy - 22]]), '#d86a66');
    // the haze lying over the foot of it all
    P.detail(poly([[-40, farY(0) + 20], [W + 40, farY(W) + 20], [W + 40, 1100], [-40, 1100]]), lin(0, 620, 0, 760, [[0, rgba('#f2c8d4', 0)], [1, rgba('#f2c8d4', 0.45)]]));
  }, { out: '#7a64a8', lw: 0 });
}
// where the far layer's lights are, in its own frame
const treeOf = () => [SPAN.far * FAR_SPOTS.tree, farY(SPAN.far * FAR_SPOTS.tree) - 250];
const shrineOf = () => [SPAN.far * FAR_SPOTS.shrine, farY(SPAN.far * FAR_SPOTS.shrine) - 136];

// ---------- the outer works ----------
// The old Moon Guard's outer works, a stretch of them (k picks which): a broken aqueduct striding along on arches, or a
// far tower with its banner pole (the banner is live), crenellated, a lit window; lilac in the haze, no outlines.
export function midPiece(k) {
  return piece(`tr:back:mid:${k}`, [-40, 300, 650, 1100], (P) => {
    const r = rng(k * 19 + 4);
    const col = '#8e7cb8';
    const lit = rgba('#ffd8d0', 0.3);
    if (k % 2 === 0) {
      // the aqueduct: a run of round arches, a span broken out of it
      const y0 = midY - 150;
      const brk = 1 + Math.floor(r() * 3);
      for (let i = 0; i < 5; i++) {
        if (i === brk) continue;
        const x = 20 + i * 108;
        const pier = curve([[x - 12, midY + 40], [x - 12, y0 + 40], [x - 4, y0 + 30], [x + 4, y0 + 30], [x + 12, y0 + 40], [x + 12, midY + 40]]);
        P.detail(pier, col);
        P.band(pier, [[x - 10, y0 + 30], [x - 10, midY]], 3, lit);
        const span = [];
        for (let a = 0; a <= 12; a++) span.push([x + 12 + (a / 12) * 84, y0 + 40 - Math.sin((a / 12) * Math.PI) * 36]);
        if (i + 1 !== brk && i < 4) P.detail(poly([[x - 12, y0 - 6], [x + 108 + 12, y0 - 6], [x + 108 + 12, y0 + 40], ...span.reverse(), [x - 12, y0 + 40]]), col);
      }
      P.band(poly([[0, y0 - 8], [560, y0 - 8], [560, y0 - 2], [0, y0 - 2]]), [[0, y0 - 6], [560, y0 - 6]], 2.4, lit);
    } else {
      // a far tower, its banner pole on top (the banner is live), a lit slit
      const x = 180 + r() * 220;
      const top = midY - 300 - r() * 60;
      const tw = 70;
      const tower = curve([[x - tw / 2 - 8, midY + 40], [x - tw / 2, top + 30], [x - tw / 2, top], [x + tw / 2, top], [x + tw / 2, top + 30], [x + tw / 2 + 8, midY + 40]]);
      P.detail(tower, col);
      for (let m = -tw / 2; m < tw / 2; m += 24) P.detail(curve([[x + m, top + 2], [x + m, top - 14], [x + m + 14, top - 14], [x + m + 14, top + 2]]), col);
      P.band(tower, [[x - tw / 2 + 3, top], [x - tw / 2 + 6, midY]], 4, lit);
      P.detail(curve([[x - 4, top + 60], [x - 4, top + 84], [x + 4, top + 84], [x + 4, top + 60], [x, top + 54]]), '#6a5890');
      P.detail(poly([[x + 2, top - 14], [x + 4, top - 14], [x + 4, top - 70], [x + 2, top - 70]]), '#6a5890');
      // a broken wall running off from it
      P.detail(curve([[x + tw / 2, midY + 40], [x + tw / 2, midY - 90], [x + tw / 2 + 120, midY - 80], [x + tw / 2 + 170, midY - 40], [x + tw / 2 + 200, midY + 40]]), mixHex(col, '#a898cc', 0.3));
    }
    // the foot of it, lost in the low ground
    P.detail(curve([[-40, midY + 60], [-20, midY + 10], [200, midY], [400, midY + 6], [620, midY + 10], [640, midY + 60]]), '#a08cc6');
  }, { out: '#7a64a8', lw: 0 });
}
// where a far tower's banner pole stands in its stretch (in its own frame)
function towerOf(k) {
  const r = rng(k * 19 + 4);
  const x = 180 + r() * 220;
  const top = midY - 300 - r() * 60;
  return [x + 3, top - 70];
}

// ---------- the precinct ----------
// The temple precinct right behind the floors, a stretch of it (i picks which): its fallen colonnade (column stubs, a
// still-standing pair carrying a length of architrave), low wall and rubble at its foot, moss; lilac stone in a softer
// haze than the floors, thin soft outlines.
export function nearPiece(i) {
  const k = ((i % 3) + 3) % 3;
  return piece(`tr:back:near:${k}`, [-40, 200, 640, 1100], (P) => {
    const r = rng(k * 23 + 9);
    const st = '#b6a6d4';
    const sh = '#9888bc';
    // the low wall along the foot
    P.add(curve([[-40, nearY + 60], [-40, nearY - 40], [180, nearY - 46], [320, nearY - 30], [440, nearY - 44], [640, nearY - 38], [640, nearY + 60]]), lin(0, nearY - 46, 0, nearY, [[0, st], [1, sh]]), true, { lw: 1, lc: '#8a7ab0' });
    // the colonnade: a standing pair with its architrave, stubs elsewhere
    const xs = [60, 200, 340, 480];
    const pair = k;
    for (const [j, x] of xs.entries()) {
      const standing = j === pair || j === pair + 1;
      const h = standing ? 250 : 40 + r() * 90;
      const c = standing ? poly([[x - 13, nearY - 30], [x - 12, nearY - 30 - h], [x + 12, nearY - 30 - h], [x + 13, nearY - 30]]) : curve([[x - 13, nearY - 30], [x - 12, nearY - 30 - h + 8], [x - 4, nearY - 30 - h], [x + 6, nearY - 30 - h + 6], [x + 12, nearY - 30 - h + 2], [x + 13, nearY - 30]]);
      P.add(c, lin(x - 13, 0, x + 13, 0, [[0, '#cabce2'], [0.5, st], [1, sh]]), true, { lw: 1, lc: '#8a7ab0' });
      P.band(c, [[x - 10, nearY - 30 - h], [x - 10, nearY - 30]], 2.6, rgba('#ffe0d4', 0.4));
      P.add(curve([[x - 18, nearY - 26], [x - 18, nearY - 36], [x + 18, nearY - 36], [x + 18, nearY - 26]]), st, true, { lw: 0.9, lc: '#8a7ab0' });
      if (standing) P.add(curve([[x - 19, nearY - 30 - h], [x - 19, nearY - 42 - h], [x + 19, nearY - 42 - h], [x + 19, nearY - 30 - h]]), st, true, { lw: 0.9, lc: '#8a7ab0' });
    }
    const a = xs[pair];
    const b = xs[Math.min(pair + 1, xs.length - 1)];
    if (b > a) {
      const ay = nearY - 30 - 250 - 12;
      const beam = curve([[a - 26, ay - 24], [b + 26, ay - 24], [b + 26, ay], [a - 26, ay]]);
      P.add(beam, lin(0, ay - 24, 0, ay, [[0, '#cabce2'], [1, sh]]), true, { lw: 1, lc: '#8a7ab0' });
      P.band(beam, [[a - 26, ay - 23], [b + 26, ay - 23]], 2, rgba('#ffe0d4', 0.5));
    }
    // moss along the wall's top
    for (let x = r() * 80; x < 600; x += 120 + r() * 120) P.detail(curve([[x, nearY - 44], [x + 50, nearY - 46], [x + 46, nearY - 36], [x + 24, nearY - 32], [x + 4, nearY - 36]]), rgba('#9ccaa8', 0.6));
  }, { out: '#8a7ab0', lw: 1 });
}
// A cypress (its foot at 0,0): a tall soft flame of dark green, lit along its west side.
export function cypressPiece(s) {
  return piece(`tr:back:cypress:${s}`, [-30 * s, -230 * s, 30 * s, 6], (P) => {
    const body = curve([[-6 * s, 4], [-20 * s, -50 * s], [-24 * s, -120 * s], [-14 * s, -190 * s], [0, -226 * s], [14 * s, -190 * s], [24 * s, -120 * s], [20 * s, -50 * s], [6 * s, 4]]);
    P.add(body, lin(-24 * s, 0, 24 * s, 0, [[0, '#6e9a92'], [0.5, '#56807e'], [1, '#46686c']]), true, { lw: 1, lc: '#3e5a64' });
    for (let y = -30; y > -200; y -= 34) P.band(body, [[-20 * s, y * s], [0, (y - 14) * s], [18 * s, y * s]], 3 * s, rgba('#3e5a64', 0.3));
    P.band(body, [[-16 * s, -40 * s], [-18 * s, -130 * s], [-6 * s, -200 * s]], 4 * s, rgba('#ffd8c4', 0.3));
  }, { out: '#3e5a64', lw: 1 });
}

// ---------- drawing it ----------
const STARS = (() => {
  const r = rng(71);
  return Array.from({ length: 120 }, () => ({ x: r(), y: r() * 0.55, s: r() < 0.12 ? 2.5 + r() * 2.5 : 0.8 + r() * 1, ph: r() * TAU, sp: 1 + r() * 1.6, on: r() }));
})();
const CLOUDS = (() => {
  const r = rng(67);
  return Array.from({ length: 6 }, (_, i) => {
    const n = 3 + Math.floor(r() * 3);
    const len = 260 + r() * 260;
    return { x: i / 6 + r() * 0.08, y: 0.16 + r() * 0.36, sp: 6 + r() * 6, a: 0.32 + r() * 0.12, puffs: Array.from({ length: n }, (_, k) => [(k / (n - 1) - 0.5) * len, (r() - 0.5) * 12, 80 + r() * 70, 14 + r() * 10]) };
  });
})();
const BIRDS = Array.from({ length: 5 }, (_, i) => ({ ph: i * 1.7, y: 0.18 + (i % 3) * 0.06, sp: 22 + i * 3 }));
const wrapX = (v, span) => ((v % span) + span) % span - 300;
function mistBank(ctx, x, y, w, a0, a1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, 0.18);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, w);
  g.addColorStop(0, `rgba(246,226,240,${a1})`);
  g.addColorStop(0.6, `rgba(236,214,236,${a0})`);
  g.addColorStop(1, 'rgba(236,214,236,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, w, 0, TAU);
  ctx.fill();
  ctx.restore();
}

export function drawRuinsFar(ctx, cam, width, height, time, map, L) {
  SPAN = { far: Math.ceil(L.WIDTH * LAYERS.far + SPAN_PAD), mid: Math.ceil(L.WIDTH * LAYERS.mid + SPAN_PAD), near: Math.ceil(L.WIDTH * LAYERS.near + SPAN_PAD) };
  const night = Math.max(0, Math.min(1, ((map.night ?? 0) - 0.15) / 0.5));
  const camBottom = Math.max(0, (map.height ?? L.GY + 40) - height);
  // pinned to the courtyard's height (the crypt is underground): where the courtyard shows on screen, the far hills
  // sit behind it
  const base = L.YARD ? L.YARD.top : L.GY;
  const dyOf = (f) => (base - 760) - cam.y + (cam.y - camBottom) * (1 - f) * 0.4;
  // the sky: dusk, going deep indigo as night comes
  const sky = ctx.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, mixHex('#4c3e8e', '#1e1a4a', night));
  sky.addColorStop(0.45, mixHex('#9c7cc2', '#3c3274', night));
  sky.addColorStop(0.8, mixHex('#eab4c8', '#7a5c9a', night));
  sky.addColorStop(1, mixHex('#fcd4c4', '#a07898', night));
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);
  // the first stars, twinkling on one by one as the night comes
  const shift = -cam.x * 0.008;
  for (const s of STARS) {
    const show = Math.max(0, Math.min(1, (0.25 + night * 1.2 - s.on) * 4));
    if (show <= 0) continue;
    const x = ((s.x * (width + 200) + shift) % (width + 200) + width + 200) % (width + 200) - 100;
    const y = s.y * height - cam.y * 0.02 + 20;
    const tw = 0.55 + 0.45 * Math.sin(time * s.sp + s.ph);
    if (s.s > 2) {
      glow(ctx, x, y, s.s * 3, '#fff6e8', 0.2 * tw * show);
      twinkle(ctx, x, y, s.s * (0.8 + 0.2 * tw), (0.8 * tw + 0.2) * show);
    } else {
      ctx.fillStyle = `rgba(255,250,240,${((0.3 + 0.5 * tw) * show).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(x, y, s.s, 0, TAU);
      ctx.fill();
    }
  }
  // the moon rising pale in the east, its halo breathing
  {
    const mx = width * 0.8 - cam.x * 0.01;
    const my = 150 - cam.y * 0.02 + (1 - night) * 30;
    glow(ctx, mx, my, 150 + Math.sin(time * 0.5) * 6, '#fff0f4', 0.35 + 0.15 * night);
    ctx.fillStyle = mixHex('#fbeef4', '#fffaf4', night);
    ctx.beginPath();
    ctx.arc(mx, my, 44, 0, TAU);
    ctx.fill();
    ctx.fillStyle = rgba('#e4cce0', 0.5);
    ctx.beginPath();
    ctx.ellipse(mx - 12, my - 8, 13, 9, 0.3, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(mx + 12, my + 12, 9, 6, -0.4, 0, TAU);
    ctx.fill();
  }
  // long dusk clouds, lit pink from under, drifting slowly east
  for (const c of CLOUDS) {
    const span = width + 900;
    const x = ((c.x * span + time * c.sp - cam.x * 0.02) % span + span) % span - 450;
    const y = c.y * height - cam.y * 0.03;
    for (const [dx, dy, rx, ry] of c.puffs) {
      ctx.save();
      ctx.translate(x + dx, y + dy);
      ctx.scale(1, ry / rx);
      const g = ctx.createRadialGradient(0, rx * 0.3, 0, 0, 0, rx);
      g.addColorStop(0, rgba(mixHex('#ffd8dc', '#8a78b8', night), c.a));
      g.addColorStop(0.8, rgba(mixHex('#e8b8d4', '#6a5aa0', night), c.a * 0.8));
      g.addColorStop(1, rgba('#c8a0cc', 0));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, rx, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
  }
  // birds wheeling home across the dusk, each a soft curved stroke flapping
  if (night < 0.8) {
    ctx.strokeStyle = rgba('#4a3a70', 0.55 * (1 - night));
    ctx.lineWidth = 1.6;
    ctx.lineCap = 'round';
    for (const b of BIRDS) {
      const span = width + 400;
      const x = ((time * b.sp + b.ph * 300 - cam.x * 0.03) % span + span) % span - 200;
      const y = b.y * height + Math.sin(time * 0.6 + b.ph) * 14 - cam.y * 0.03;
      const f = Math.sin(time * 6 + b.ph * 3) * 3;
      ctx.beginPath();
      ctx.moveTo(x - 7, y - f);
      ctx.quadraticCurveTo(x - 3, y - 4, x, y);
      ctx.quadraticCurveTo(x + 3, y - 4, x + 7, y - f);
      ctx.stroke();
    }
  }
  // the far hills, the Moon Tree's candles twinkling, the shrine's lanterns, steam off the tea hills
  {
    const f = LAYERS.far;
    const ox = -cam.x * f;
    const dy = dyOf(f);
    ctx.save();
    ctx.translate(ox, dy);
    both(ctx, farPiece());
    const [tx, ty] = treeOf();
    for (let i = 0; i < 9; i++) {
      const x = tx + Math.cos(i * 2.3) * (60 + (i * 37) % 120);
      const y = ty + Math.sin(i * 1.9) * 50 + 40;
      const k = 0.5 + 0.5 * Math.sin(time * (1.1 + (i % 4) * 0.3) + i);
      glow(ctx, x, y, 6, '#fff0c8', 0.4 * k + 0.2 * night);
    }
    const [sx, sy] = shrineOf();
    for (const dx of [-36, 36]) glow(ctx, sx + dx, sy - 8, 10, '#ffb894', 0.35 + 0.3 * night + 0.1 * Math.sin(time * 1.4 + dx));
    for (const u of FAR_SPOTS.tea) {
      const cx = SPAN.far * u;
      for (let k = 0; k < 3; k++) {
        const T = (time * 0.12 + k / 3 + u) % 1;
        mistBank(ctx, cx + Math.sin(T * 4 + k) * 20, farY(cx) - 200 - T * 80, 40 + T * 30, 0.06 * (1 - T), 0.12 * (1 - T));
      }
    }
    ctx.restore();
    for (let k = 0; k < 3; k++) mistBank(ctx, wrapX(time * (6 + k * 3) + k * 400 - cam.x * f, width + 600), 640 - 40 - k * 30 + dy, 280, 0.16, 0.24);
  }
  // the outer works, their banners rippling, mist between
  {
    const f = LAYERS.mid;
    const ox = -cam.x * f;
    const dy = dyOf(f);
    const step = 560;
    const first = Math.floor(-ox / step) - 1;
    for (let i = first; i < first + width / step + 3; i++) {
      const k = ((i % 4) + 4) % 4;
      const x0 = i * step + ox + ((i * 97) % 80);
      ctx.save();
      ctx.translate(x0, dy);
      both(ctx, midPiece(k));
      if (k % 2) {
        const [bx, by] = towerOf(k);
        ctx.beginPath();
        ctx.moveTo(bx, by);
        for (let u = 0; u <= 1; u += 0.2) ctx.lineTo(bx + u * 34, by + 2 + Math.sin(time * 2.6 - u * 3 + i) * 3 * u);
        for (let u = 1; u >= 0; u -= 0.2) ctx.lineTo(bx + u * 34, by + 16 - u * 2 + Math.sin(time * 2.6 - u * 3 + i) * 3 * u);
        ctx.closePath();
        ctx.fillStyle = '#6a5ca8';
        ctx.fill();
      }
      ctx.restore();
    }
    for (let k = 0; k < 5; k++) mistBank(ctx, wrapX(time * (9 + (k % 3) * 4) + k * 300 - cam.x * f, width + 600), midY + dy - 100 + k * 26, 300, 0.16, 0.26);
  }
  // the precinct right behind the floors, its cypresses swaying slow
  {
    const f = LAYERS.near;
    const ox = -cam.x * f;
    const dy = dyOf(f);
    const step = 600;
    const first = Math.floor(-ox / step) - 1;
    for (let i = first; i < first + width / step + 3; i++) {
      ctx.save();
      ctx.translate(i * step + ox, dy);
      for (const [cx, s] of [[130, 1], [270, 0.8], [560, 1.1]]) {
        if (((i + cx) % 3) === 0) continue;
        ctx.save();
        ctx.translate(cx, nearY - 30);
        ctx.rotate(Math.sin(time * 0.5 + i + cx) * 0.012);
        both(ctx, cypressPiece(s));
        ctx.restore();
      }
      both(ctx, nearPiece(i));
      ctx.restore();
    }
    for (let k = 0; k < 3; k++) mistBank(ctx, wrapX(time * (10 + k * 4) + k * 420 - cam.x * f, width + 600), nearY + dy - 40 - k * 40, 280, 0.12, 0.2);
  }
}
export { lerp };
