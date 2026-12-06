// Moonlit Ridge's far view (index.js drawRidgeBack; layout.js BACK lists it for the checks): four painted layers at
// their own depths, each with life, all drawn new for the ridge:
//   sky   deep blue night, every star standing perfectly still (the sky stood still on festival night), twinkling in
//         place; the big moon, its halo breathing; after the star goes home a new one winks on where it was missing
//   far   snowy peaks; Ember Crag's red mesas to the west, its giant sword a sliver on top and its forge's warm glow;
//         the Observatory's dome on its hill to the east, its slit of light, its telescope slowly turning
//   mid   hills of frosted pines, mist drifting through them, frost glinting on their boughs
//   near  the frosty slope right behind the floors, rocks and rime grass along its foot, rime motes drifting down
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
  ctx.fillStyle = `rgba(255,252,236,${a.toFixed(3)})`;
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x + r * 0.18, y - r * 0.18, x + r, y);
  ctx.quadraticCurveTo(x + r * 0.18, y + r * 0.18, x, y + r);
  ctx.quadraticCurveTo(x - r * 0.18, y + r * 0.18, x - r, y);
  ctx.quadraticCurveTo(x - r * 0.18, y - r * 0.18, x, y - r);
  ctx.fill();
}
// each layer's ground line in the far view's own frame (the floor's top sits at about 760)
const farY = (x) => 650 - Math.sin(x * 0.0026 + 0.8) * 16;
const midY = 700;
const nearY = 748;
// (each far layer is as wide as the map's parallax travel plus a screen and a little)
const SPAN_PAD = 1280;
let SPAN = { far: 1500, mid: 1700, near: 2100 };

// A snowy peak far off: a soft mountain, its snowcap in a scalloped edge, a lit ridge line; no outline (the haze).
function peak(P, x, base, w, h, col) {
  const top = base - h;
  const body = curve([[x - w / 2, base + 300], [x - w * 0.2, top + h * 0.35], [x - 10, top + 4], [x, top], [x + 12, top + 6], [x + w * 0.24, top + h * 0.4], [x + w / 2, base + 300]]);
  P.detail(body, col);
  const cap = curve([[x - w * 0.15, top + h * 0.26], [x - 8, top + 4], [x, top], [x + 10, top + 6], [x + w * 0.17, top + h * 0.3], [x + w * 0.08, top + h * 0.22], [x + 2, top + h * 0.3], [x - w * 0.06, top + h * 0.2]]);
  P.detail(cap, '#eef0ff');
  P.band(body, [[x, top], [x + w * 0.2, top + h * 0.5], [x + w * 0.4, base]], 8, rgba('#262a6a', 0.18));
}
export function farPiece() {
  return piece(`mr:back:far:${SPAN.far}`, [-160, 160, SPAN.far + 160, 1100], (P) => {
    const r = rng(29);
    // the haze line everything stands in
    const line = [];
    for (let x = -40; x <= SPAN.far + 40; x += 20) line.push([x, farY(x)]);
    P.detail(poly([...line, [SPAN.far + 40, 1100], [-40, 1100]]), '#5a62ac');
    // peaks across the middle, two rows, the back row paler
    for (const [row, col, hh, gap] of [[0, '#7078c0', 300, 300], [1, '#636ab4', 220, 240]]) {
      for (let x = SPAN.far * 0.16 + row * 120; x < SPAN.far * 0.82; x += gap * (0.7 + r() * 0.7)) peak(P, x, farY(x) + row * 30, 260 + r() * 200, hh * (0.6 + r() * 0.5), col);
    }
    // Ember Crag to the west: its red mesas stepped in tiers, gone violet-rose in the night haze, beds across them,
    // the giant sword standing in the top tier, hilt up
    const cx = SPAN.far * 0.07;
    const base = farY(cx) + 60;
    const tiers = [[-230, 190, -96, '#8a6aa6'], [-180, 150, -150, '#9a70aa'], [-120, 100, -190, '#a676ae']];
    for (const [a, b, dy, col] of tiers) {
      const top = base + dy;
      const m = curve([[cx + a, base], [cx + a + 14, top + 30], [cx + a + 30, top + 4], [cx + a + 48, top], [cx + b - 40, top], [cx + b - 20, top + 6], [cx + b - 10, top + 30], [cx + b, base]]);
      P.detail(m, col);
      P.band(m, [[cx + a, top + 3], [cx + b, top + 3]], 3, rgba('#ffd8e8', 0.3));
      P.band(m, [[cx + a, top + 26], [cx + b, top + 22]], 3, rgba('#5a4a8a', 0.22));
      P.band(m, [[cx + b - 30, top], [cx + b, base]], 22, rgba('#5a4a8a', 0.2), { blur: 4 });
    }
    const sx = cx - 10;
    const sy = farY(cx) + 60 - 190;
    P.detail(curve([[sx - 4, sy + 4], [sx - 4, sy - 46], [sx + 4, sy - 46], [sx + 4, sy + 4]]), '#e4e0f8');
    P.detail(curve([[sx - 15, sy - 50], [sx + 15, sy - 50], [sx + 15, sy - 45], [sx - 15, sy - 45]]), '#e8c88a');
    P.detail(curve([[sx - 3, sy - 50], [sx - 3, sy - 64], [sx + 3, sy - 64], [sx + 3, sy - 50]]), '#a8788a');
    P.detail(curve([[sx - 5, sy - 64], [sx, sy - 70], [sx + 5, sy - 64], [sx, sy - 61]]), '#e8c88a');
    // the Observatory's hill to the east and its dome
    const ox = SPAN.far * 0.93;
    P.detail(curve([[ox - 260, farY(ox) + 60], [ox - 120, farY(ox) - 150], [ox, farY(ox) - 176], [ox + 120, farY(ox) - 150], [ox + 260, farY(ox) + 60]]), '#6a72bc');
    const dy = farY(ox) - 176;
    P.detail(curve([[ox - 44, dy + 4], [ox - 44, dy - 20], [ox - 30, dy - 46], [ox, dy - 56], [ox + 30, dy - 46], [ox + 44, dy - 20], [ox + 44, dy + 4]]), '#c8c4ec');
    P.detail(curve([[ox - 50, dy + 8], [ox - 50, dy - 2], [ox + 50, dy - 2], [ox + 50, dy + 8]]), '#a8a2d8');
  }, { out: '#4a4290', lw: 0 });
}
// The Observatory dome's slit and its telescope's root, and the crag's forge, in the far frame.
const domeOf = () => [SPAN.far * 0.93, farY(SPAN.far * 0.93) - 176 - 40];
const forgeOf = () => [SPAN.far * 0.07 + 50, farY(SPAN.far * 0.07) - 124];

// A hill of frosted pines: a soft rounded hill, small pines on it, rime on their tips.
export function midPiece(k) {
  return piece(`mr:back:mid:${k}`, [-200, 380, 560, 1000], (P) => {
    const r = rng(k * 13 + 7);
    const w = 420 + r() * 160;
    const h = 90 + r() * 70;
    const hill = curve([[-160, midY + 200], [-120, midY - h * 0.4], [w * 0.25, midY - h], [w * 0.6, midY - h * 0.8], [w + 40, midY - h * 0.2], [w + 60, midY + 200]]);
    P.detail(hill, '#5a66ae');
    for (let x = -100 + r() * 40; x < w; x += 22 + r() * 30) {
      const u = (x + 120) / (w + 160);
      const base = midY - h * Math.sin(Math.PI * Math.min(1, Math.max(0, u))) * 0.92 + 8;
      const s = 0.5 + r() * 0.5;
      const top = base - 56 * s;
      P.detail(curve([[x - 15 * s, base], [x - 8 * s, base - 20 * s], [x - 10 * s, base - 22 * s], [x, top], [x + 10 * s, base - 22 * s], [x + 8 * s, base - 20 * s], [x + 15 * s, base], [x, base + 4]]), r() < 0.5 ? '#4a5a9a' : '#46548e');
      P.detail(curve([[x - 3 * s, top + 8 * s], [x, top], [x + 3 * s, top + 8 * s], [x, top + 10 * s]]), rgba('#e8f0ff', 0.7));
    }
  }, { out: '#4a4290', lw: 0 });
}
const nearTop = (X) => nearY - 140 - Math.sin(X / 110) * 16 - Math.sin(X / 41 + 1) * 6;
export function nearPiece(k) {
  return piece(`mr:back:near:${k}`, [-20, 440, 620, 1000], (P) => {
    const r = rng(k * 7 + 5);
    // the slope behind the floors in moon-shade, a rime edge along its top, rocks and stiff grass at its foot
    const pts = [[-10, nearY + 260]];
    for (let x = -10; x <= 610; x += 10) pts.push([x, nearTop(k * 600 + x)]);
    pts.push([610, nearY + 260]);
    const slope = poly(pts);
    P.detail(slope, lin(0, nearY - 160, 0, nearY, [[0, '#6a70b8'], [1, '#5a5ea6']]));
    P.band(slope, pts.slice(1, -1).map(([x, y]) => [x, y + 3]), 5, rgba('#e8eeff', 0.55));
    for (let y = nearY - 100; y < nearY; y += 34) P.band(slope, [[-10, y], [300, y - 3], [610, y + 1]], 5, rgba('#ffffff', 0.06));
    for (let x = 20 + r() * 80; x < 600; x += 120 + r() * 220) {
      const n = 1 + Math.floor(r() * 3);
      for (let j = 0; j < n; j++) {
        const s = j === 0 ? 10 + r() * 12 : 5 + r() * 6;
        const rx = x + j * (s + 10);
        const lean = (r() - 0.5) * s;
        const rock = curve([[rx - s * 1.5, nearY + 4], [rx - s * 1.1 + lean * 0.3, nearY - s * 0.8], [rx + lean, nearY - s * 1.3], [rx + s * 1.2, nearY - s * 0.5], [rx + s * 1.5, nearY + 4]]);
        P.detail(rock, lin(rx, nearY - s * 1.3, rx, nearY, [[0, '#9496d4'], [1, '#7678be']]));
        P.band(rock, [[rx - s * 1.2, nearY - s * 0.75], [rx + lean, nearY - s * 1.25], [rx + s * 1.2, nearY - s * 0.45]], s * 0.35, rgba('#f0f4ff', 0.7));
      }
    }
  }, { out: '#4a4290', lw: 0 });
}

// A soft bank of mist (a flattened glow with a defined edge) centred at (x, y), `r` wide, `a` its strength.
function mistBank(ctx, x, y, r, flat, a) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, flat);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
  g.addColorStop(0, `rgba(216,224,255,${a.toFixed(3)})`);
  g.addColorStop(0.8, `rgba(216,224,255,${(a * 0.78).toFixed(3)})`);
  g.addColorStop(1, 'rgba(216,224,255,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, TAU);
  ctx.fill();
  ctx.restore();
}
// Frost twinkles over a band of a layer (y0 .. y1 in its own frame, shifted by ox, dy), one per `step` cell, each
// coming and going in its own time.
function sparkles(ctx, ox, dy, width, time, y0, y1, step, a) {
  const c0 = Math.floor(-ox / step) - 1;
  for (let i = c0; i < c0 + width / step + 2; i++) for (let y = y0; y < y1; y += step) {
    const h = ((((i * 7919 + y * 31) % 101) + 101) % 101) / 101;
    const T = (time / (1.6 + h * 1.8) + h) % 1;
    if (T > 0.4) continue;
    const k = Math.sin((T / 0.4) * Math.PI);
    twinkle(ctx, i * step + ox + h * step, y + dy + ((h * 7) % 1) * step, 1.2 + k * 3, a * k);
  }
}
// how a drifting thing wraps round the view: its place along a loop `span` wide, starting off the west edge
const wrapX = (v, span) => ((v % span) + span) % span - 300;

// The stars: fixed places across the sky, a few bigger ones as soft four-point twinkles.
const STARS = (() => {
  const r = rng(53);
  return Array.from({ length: 190 }, () => ({ x: r(), y: r() * 0.66, s: r() < 0.1 ? 3 + r() * 3 : 0.9 + r() * 1.1, ph: r() * TAU, sp: 1.2 + r() * 1.8 }));
})();
// the night clouds: where each starts (a fraction of its loop), its height (a fraction of the view), its drift speed
// (steady, px a second) and its puffs [dx, dy, rx, ry], long and low
const CLOUDS = (() => {
  const r = rng(61);
  return Array.from({ length: 8 }, (_, i) => {
    const n = 3 + Math.floor(r() * 3);
    const len = 220 + r() * 260;
    return {
      x: i / 8 + r() * 0.06,
      y: 0.1 + r() * 0.42,
      sp: 9 + r() * 8,
      a: 0.2 + r() * 0.12,
      puffs: Array.from({ length: n }, (_, k) => [(k / (n - 1) - 0.5) * len, (r() - 0.5) * 14, 90 + r() * 70, 18 + r() * 14]),
    };
  });
})();
// the moon's soft grey seas: a few lopsided patches (never a row of round dots), traced once
const MOON_SEAS = [[[-40, -22], 22, 14, 0.3], [[8, 4], 20, 12, -0.4], [[-14, 28], 12, 7, 0.2]].map(([[cx, cy], a, b, t]) => {
  const out = [];
  for (let i = 0; i < 24; i++) {
    const u = (i / 24) * TAU;
    const k = 1 + 0.18 * Math.sin(u * 3 + cx) + 0.1 * Math.cos(u * 5 + cy);
    const x = Math.cos(u) * a * k;
    const y = Math.sin(u) * b * k;
    out.push([cx + x * Math.cos(t) - y * Math.sin(t), cy + x * Math.sin(t) + y * Math.cos(t)]);
  }
  return out;
});
// where the fallen star was (its place in the sky, as a fraction of the view)
const GAP = [0.62, 0.16];

export function drawRidgeBack(ctx, cam, width, height, time, map, L, home) {
  SPAN = { far: Math.ceil(L.WIDTH * LAYERS.far + SPAN_PAD), mid: Math.ceil(L.WIDTH * LAYERS.mid + SPAN_PAD), near: Math.ceil(L.WIDTH * LAYERS.near + SPAN_PAD) };
  const camBottom = Math.max(0, (map.height ?? L.GY + 40) - height);
  // pinned to the floor's height: where the floor's top shows on screen, the far ridge sits behind it
  const dyOf = (f) => (L.GY - 760) - cam.y + (cam.y - camBottom) * (1 - f) * 0.4;
  const sky = ctx.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, '#1c2258');
  sky.addColorStop(0.5, '#3c4896');
  sky.addColorStop(1, '#8a86cc');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);
  // the stars, standing still, each twinkling in its own time
  const shift = -cam.x * 0.008;
  for (const s of STARS) {
    const x = ((s.x * (width + 200) + shift) % (width + 200) + width + 200) % (width + 200) - 100;
    const y = s.y * height - cam.y * 0.02 + 20;
    const tw = 0.55 + 0.45 * Math.sin(time * s.sp + s.ph);
    if (s.s > 2.5) {
      glow(ctx, x, y, s.s * 3, '#fff8e0', 0.25 * tw);
      twinkle(ctx, x, y, s.s * (0.8 + 0.2 * tw), 0.85 * tw + 0.15);
    } else {
      ctx.fillStyle = `rgba(255,252,240,${(0.35 + 0.5 * tw).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(x, y, s.s, 0, TAU);
      ctx.fill();
    }
  }
  // the star that went home: a new one, a little brighter than the rest, winking (smugly)
  if (home) {
    const x = GAP[0] * width - cam.x * 0.008;
    const y = GAP[1] * height - cam.y * 0.02 + 20;
    const w = 0.7 + 0.3 * Math.sin(time * 2.2);
    glow(ctx, x, y, 26, '#fff4c8', 0.45 * w);
    twinkle(ctx, x, y, 7 + w * 2, 0.95);
  }
  // the big moon, its halo breathing, soft grey seas on its face
  {
    const mx = width * 0.22 - cam.x * 0.01;
    const my = 120 - cam.y * 0.02;
    const br = Math.sin(time * 0.5);
    glow(ctx, mx, my, 190 + br * 8, '#e0e4ff', 0.5);
    glow(ctx, mx, my, 90, '#ffffff', 0.35);
    ctx.fillStyle = '#f6f4ff';
    ctx.beginPath();
    ctx.arc(mx, my, 62, 0, TAU);
    ctx.fill();
    ctx.save();
    ctx.beginPath();
    ctx.arc(mx, my, 62, 0, TAU);
    ctx.clip();
    ctx.fillStyle = 'rgba(200,198,232,0.5)';
    for (const sea of MOON_SEAS) {
      ctx.beginPath();
      sea.forEach(([dx, dy], i) => (i ? ctx.lineTo(mx + dx, my + dy) : ctx.moveTo(mx + dx, my + dy)));
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }
  // thin night clouds drifting slowly east across the stars, each a few soft puffs, their undersides lit by the moon
  for (const c of CLOUDS) {
    const span = width + 900;
    const x = ((c.x * span + time * c.sp - cam.x * 0.02) % span + span) % span - 450;
    const y = c.y * height - cam.y * 0.03;
    for (const [dx, dy, rx, ry] of c.puffs) {
      ctx.save();
      ctx.translate(x + dx, y + dy);
      ctx.scale(1, ry / rx);
      const g = ctx.createRadialGradient(0, rx * 0.25, 0, 0, 0, rx);
      g.addColorStop(0, `rgba(232,234,255,${c.a.toFixed(3)})`);
      g.addColorStop(0.82, `rgba(206,210,250,${(c.a * 0.85).toFixed(3)})`);
      g.addColorStop(1, 'rgba(180,186,240,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, rx, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
  }
  // the far layer: the crag's forge glow, the Observatory's slit of light and its telescope turning slowly
  {
    const f = LAYERS.far;
    ctx.save();
    ctx.translate(-cam.x * f, dyOf(f));
    both(ctx, farPiece());
    const [fx, fy] = forgeOf();
    glow(ctx, fx, fy, 40, '#ffb070', 0.35 + 0.08 * Math.sin(time * 1.3));
    const [ox, oy] = domeOf();
    glow(ctx, ox + 4, oy + 10, 22, '#ffe8a0', 0.5 + 0.1 * Math.sin(time * 0.9));
    ctx.strokeStyle = '#fff0b8';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(ox + 2, oy - 6);
    ctx.lineTo(ox + 6, oy + 20);
    ctx.stroke();
    const a = -0.9 + Math.sin(time * 0.12) * 0.35;
    ctx.strokeStyle = '#dcd8f4';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(ox + 6, oy - 2);
    ctx.lineTo(ox + 6 + Math.cos(a) * 42, oy - 2 + Math.sin(a) * 42);
    ctx.stroke();
    ctx.restore();
    // the snowcaps and the haze glittering faintly far off
    sparkles(ctx, -cam.x * f, dyOf(f), width, time, 650 - 280, 650 - 20, 36, 0.55);
    // mist lying round the mountains' flanks, drifting east
    for (let k = 0; k < 4; k++) mistBank(ctx, wrapX(time * (7 + k * 3) + k * 330 - cam.x * f, width + 600), 650 - 90 - k * 34 + dyOf(f), 260, 0.14, 0.2);
  }
  // the pine hills, mist drifting through them, frost glinting
  {
    const f = LAYERS.mid;
    const ox = -cam.x * f;
    const dy = dyOf(f);
    const step = 520;
    const first = Math.floor(-ox / step) - 1;
    for (let i = first; i < first + width / step + 3; i++) {
      ctx.save();
      ctx.translate(i * step + ox + ((i * 97) % 90), dy);
      both(ctx, midPiece(((i % 4) + 4) % 4));
      ctx.restore();
    }
    // the mist: long soft bands drifting slowly east through the hills
    for (let k = 0; k < 6; k++) mistBank(ctx, wrapX(time * (10 + (k % 3) * 5) + k * 260 - cam.x * f, width + 600), midY + dy - 120 + k * 30, 300, 0.18, 0.28);
    for (let i = 0; i < 14; i++) {
      const T = (time / (2 + (i % 5) * 0.4) + i * 0.37) % 1;
      if (T > 0.25) continue;
      const x = ((i * 211 + 60 - cam.x * f) % width + width) % width;
      const y = midY + dy - 70 - ((i * 47) % 70);
      twinkle(ctx, x, y, 1.5 + Math.sin((T / 0.25) * Math.PI) * 3, 0.8 * Math.sin((T / 0.25) * Math.PI));
    }
  }
  // the near slope, rime motes drifting down
  {
    const f = LAYERS.near;
    const ox = -cam.x * f;
    const dy = dyOf(f);
    const step = 600;
    const first = Math.floor(-ox / step) - 1;
    for (let i = first; i < first + width / step + 3; i++) {
      ctx.save();
      ctx.translate(i * step + ox, dy);
      both(ctx, nearPiece(i));
      ctx.restore();
    }
    // the slope's stiff frosted grass along its foot, each clump swaying in its own time
    ctx.strokeStyle = 'rgba(216,226,250,0.7)';
    ctx.lineWidth = 1.4;
    ctx.lineCap = 'round';
    const g0 = Math.floor(-ox / 14) - 1;
    for (let i = g0; i < g0 + width / 14 + 2; i++) {
      const h = ((((i * 7919) % 53) + 53) % 53) / 53;
      const x = i * 14 + ox + h * 8;
      const tall = 6 + h * 9;
      const sway = Math.sin(time * (0.9 + h * 0.6) + i * 0.7) * (2 + h * 2);
      ctx.beginPath();
      ctx.moveTo(x, nearY + dy + 2);
      ctx.quadraticCurveTo(x + sway * 0.3, nearY + dy - tall * 0.5, x + sway, nearY + dy - tall);
      ctx.stroke();
    }
    for (let k = 0; k < 3; k++) mistBank(ctx, wrapX(time * (12 + k * 4) + k * 420 - cam.x * f, width + 600), nearY + dy - 30 - k * 40, 280, 0.12, 0.22);
    // frost on the slope catching the moon: soft twinkles coming and going all over it
    sparkles(ctx, ox, dy, width, time, nearY - 120, nearY - 8, 28, 0.75);
    for (let i = 0; i < 22; i++) {
      const u = (time * (0.03 + (i % 4) * 0.008) + i * 0.17) % 1;
      const mx = ((i * 173 + Math.sin(time * 0.3 + i) * 24) % (width + 40) + width + 40) % (width + 40) - 20;
      const my = nearY + dy - 300 + u * 320;
      ctx.fillStyle = `rgba(240,246,255,${(0.6 * Math.sin(u * Math.PI)).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(mx, my, 1.4 + (i % 3) * 0.4, 0, TAU);
      ctx.fill();
    }
  }
}
export { lerp, mixHex };
