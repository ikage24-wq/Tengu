// Windy Canyon's far view (index.js drawWindyBack; layout.js BACK lists it for the checks): four painted layers at
// their own depths, each with life, all drawn new for the canyon:
//   sky   warm, the sun shimmering, round clouds sitting perfectly still (no wind to push them), a hawk circling; a
//         lilac dusk at night with stars; with the wind back the clouds drift
//   far   mesas in the haze; Petal Meadow's green hills to the west; Ember Crag's mesa and its forge chimney to the east,
//         the smoke rising dead straight up (leaning once the wind is back)
//   mid   buttes and hoodoos, heat shimmer wavering over them by day
//   near  the canyon's back wall right behind the floors, sage and dry grass along its foot, a tumbleweed sitting still
//         (rocking when the bellows puffs), dust motes
import { TAU, lerp, poly, ell, lin, rgba, mixHex, ribbon, piece, drawPiece } from '../bossart/kit.js';
import { rng } from '../sproutvillage/ground.js';
import { curve } from './pieces.js';

const LAYERS = { far: 0.06, mid: 0.14, near: 0.28 };
// the heat haze's lines: how far above the near wall's foot each wavers, and how strong
const HAZE = [[178, 0.26], [206, 0.22], [238, 0.2], [272, 0.16]];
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
// each layer's ground line in the far view's own frame (the floor's top sits at about 760)
const farY = (x) => 640 - Math.sin(x * 0.003 + 0.4) * 14;
const midY = 690;
const nearY = 744;
let SPAN = { far: 1500, mid: 1700, near: 2100 };

// A flat-topped rock seen far off: soft shoulders, a lighter band or two, no outline (the haze softens it).
function mesa(P, x, base, w, h, col, r, bands = 2) {
  const top = base - h;
  const p = curve([[x - 16, base + 300], [x - 4, top + 40], [x + 4, top + 4], [x + 16, top], [x + w - 16, top], [x + w - 4, top + 4], [x + w + 4, top + 40], [x + w + 16, base + 300]]);
  P.detail(p, col);
  for (let k = 0; k < bands; k++) {
    const y = top + 26 + k * (h * 0.32) + r() * 10;
    P.band(p, [[x - 20, y], [x + w / 2, y - 3], [x + w + 20, y + 1]], 6 + r() * 5, rgba('#ffffff', 0.16));
  }
}
// A hoodoo far off: a column under a wider cap.
function hoodoo(P, x, base, h, col) {
  P.detail(curve([[x - 12, base + 200], [x - 9, base - h * 0.5], [x - 11, base - h + 14], [x + 11, base - h + 14], [x + 9, base - h * 0.5], [x + 12, base + 200]]), col);
  P.detail(curve([[x - 18, base - h + 16], [x - 16, base - h + 4], [x + 16, base - h + 4], [x + 18, base - h + 16], [x, base - h + 20]]), mixHex(col, '#ffffff', 0.18));
}

export function farPiece(night) {
  return piece(`wc:back:far:${SPAN.far}`, [-140, 200, SPAN.far + 140, 1100], (P) => {
    const r = rng(23);
    // the haze line everything stands in
    const line = [];
    for (let x = -40; x <= SPAN.far + 40; x += 20) line.push([x, farY(x)]);
    P.detail(poly([...line, [SPAN.far + 40, 1100], [-40, 1100]]), '#f2d2c0');
    // Petal Meadow's green hills to the west
    for (const [x, w, h] of [[-60, 260, 70], [120, 220, 54], [260, 200, 40]]) P.detail(curve([[x, farY(x) + 40], [x + w * 0.2, farY(x) - h * 0.8], [x + w * 0.5, farY(x) - h], [x + w * 0.8, farY(x) - h * 0.7], [x + w, farY(x) + 40]]), '#cfe6c4');
    for (let k = 0; k < 14; k++) P.detail(ell(-40 + r() * 400, farY(100) - 10 - r() * 40, 2, 2), ['#ffd6e4', '#fff6c8'][k % 2]);
    // mesas across the middle, two rows
    for (const [row, col, hh, gap] of [[0, '#efc6b4', 200, 260], [1, '#e8b6a0', 150, 220]]) {
      for (let x = SPAN.far * 0.2 + row * 90; x < SPAN.far * 0.82; x += gap * (0.7 + r() * 0.8)) {
        const w = 120 + r() * 160;
        mesa(P, x, farY(x) + row * 24, w, hh * (0.6 + r() * 0.5), col, r);
      }
    }
    // Ember Crag to the east: a broad mesa, the forge's chimney on top (its smoke is drawn live)
    const cx = SPAN.far * 0.9;
    mesa(P, cx - 150, farY(cx), 300, 230, '#e4a894', r, 3);
    const top = farY(cx) - 230;
    P.detail(curve([[cx - 12, top + 4], [cx - 10, top - 60], [cx + 10, top - 60], [cx + 12, top + 4]]), '#c88a7e');
    P.detail(curve([[cx - 15, top - 56], [cx - 15, top - 66], [cx + 15, top - 66], [cx + 15, top - 56]]), '#b07a70');
    for (const dx of [-90, -50, 60, 100]) P.detail(curve([[cx + dx - 14, top + 6], [cx + dx - 14, top - 16], [cx + dx, top - 26], [cx + dx + 14, top - 16], [cx + dx + 14, top + 6]]), '#d49a8a');
  }, { out: '#a0644e', lw: 0 });
}
// The forge chimney's top in the far frame (its smoke rises from here).
const chimneyOf = () => [SPAN.far * 0.9, farY(SPAN.far * 0.9) - 296];

export function midPiece(k) {
  return piece(`wc:back:mid:${k}`, [-180, 300, 520, 1000], (P) => {
    const r = rng(k * 13 + 5);
    mesa(P, 0, midY, 160 + r() * 120, 120 + r() * 90, '#e4a48a', r, 2);
    for (let i = 0; i < 3; i++) hoodoo(P, 280 + i * (40 + r() * 30), midY + 10, 70 + r() * 70, '#dc9a80');
  }, { out: '#a0644e', lw: 0 });
}
const nearTop = (X) => nearY - 160 - Math.sin(X / 90) * 14 - Math.sin(X / 37 + 1) * 6;
export function nearPiece(k) {
  return piece(`wc:back:near:${k}`, [-20, 420, 620, 1000], (P) => {
    const r = rng(k * 7 + 3);
    // the back wall: a long low cliff of the canyon's sandstone in shade, its strata, sage along its foot
    // (its top a function of the far x, so the pieces side by side join into one wall)
    const pts = [[-10, nearY + 260]];
    for (let x = -10; x <= 610; x += 10) pts.push([x, nearTop(k * 600 + x)]);
    pts.push([610, nearY + 260]);
    const wall = poly(pts);
    P.detail(wall, lin(0, nearY - 180, 0, nearY, [[0, '#e6aa88'], [1, '#d8987a']]));
    for (let y = nearY - 120; y < nearY; y += 40) P.band(wall, [[-10, y], [300, y - 3], [610, y + 1]], 6, rgba('#fff0e0', 0.2));
    for (let x = 10 + r() * 30; x < 600; x += 50 + r() * 50) {
      for (const [dx, rr] of [[-7, 7], [0, 10], [7, 7]]) P.detail(curve([[x + dx - rr, nearY + 2], [x + dx - rr * 0.8, nearY - rr * 0.7], [x + dx, nearY - rr], [x + dx + rr * 0.8, nearY - rr * 0.7], [x + dx + rr, nearY + 2]]), r() < 0.5 ? '#b8cca4' : '#c8d4ac');
    }
  }, { out: '#a0644e', lw: 0 });
}
// A tumbleweed (round, a soft scribble of dry twigs).
export function tumblePiece() {
  return piece('wc:back:tumble', [-18, -18, 18, 18], (P) => {
    P.detail(ell(0, 0, 14, 13), rgba('#d8b888', 0.35));
    const r = rng(41);
    for (let k = 0; k < 9; k++) {
      const a = r() * TAU;
      const b = a + 1.6 + r() * 1.6;
      P.stroke([[Math.cos(a) * 13, Math.sin(a) * 12], [Math.cos((a + b) / 2) * 4, Math.sin((a + b) / 2) * 4], [Math.cos(b) * 13, Math.sin(b) * 12]], k % 2 ? '#c09868' : '#a88050', 1.3);
    }
  }, { out: '#a0644e', lw: 0 });
}

export function drawWindyBack(ctx, cam, width, height, time, map, L, wind, puff) {
  SPAN = { far: Math.ceil(L.WIDTH * LAYERS.far + 1300), mid: Math.ceil(L.WIDTH * LAYERS.mid + 1300), near: Math.ceil(L.WIDTH * LAYERS.near + 1300) };
  const night = map.night ?? 0;
  const camBottom = Math.max(0, (map.height ?? L.GY + 40) - height);
  // pinned to the floor's height: where the floor's top shows on screen, the far canyon sits behind it
  const dyOf = (f) => (L.GY - 760) - cam.y + (cam.y - camBottom) * (1 - f) * 0.4;
  const sky = ctx.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, mixHex('#9cc8f4', '#3a3a6e', night * 0.85));
  sky.addColorStop(0.55, mixHex('#ffd8b4', '#6a5490', night * 0.8));
  sky.addColorStop(1, mixHex('#ffeccc', '#9a78a8', night * 0.7));
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);
  if (night > 0.05) for (let i = 0; i < 44; i++) {
    const sx = (i * 197 + 40) % width;
    const sy = (i * 89) % (height * 0.55);
    ctx.fillStyle = `rgba(255,250,240,${night * (0.4 + 0.4 * Math.sin(time * 1.3 + i * 2.1))})`;
    ctx.beginPath();
    ctx.arc(sx, sy, 1.2, 0, TAU);
    ctx.fill();
  }
  // the sun, shimmering in the heat (a pale moon at night)
  {
    const sx = width * 0.78 - cam.x * 0.01;
    const sy = 90 - cam.y * 0.02 + 30;
    glow(ctx, sx, sy, 120, night > 0.5 ? '#e8e6ff' : '#fff2c8', 0.6 + 0.08 * Math.sin(time * 1.1));
    ctx.fillStyle = night > 0.5 ? '#f4f2ff' : '#fff4cc';
    ctx.beginPath();
    ctx.arc(sx, sy, 30 + Math.sin(time * 0.9) * 0.8, 0, TAU);
    ctx.fill();
  }
  // round clouds, sitting perfectly still, dozing (with nothing to push them they nap where they are, breathing slowly
  // in and out, each in its own time); they drift once the wind is back
  const drift = map.wcCloud ?? 0;
  for (let i = 0; i < 5; i++) {
    const span = width + 400;
    const cx = ((i * 380 + 120 - cam.x * 0.03 + drift * (12 + i * 3)) % span + span) % span - 200;
    const breath = wind ? 0 : Math.sin(time * (0.9 + i * 0.13) + i * 1.7);
    const cy = 70 + ((i * 71) % 150) - cam.y * 0.03 + 20 - breath * 1.5;
    const s = (0.8 + ((i * 37) % 10) / 20) * (1 + breath * 0.035);
    ctx.fillStyle = night > 0.5 ? `rgba(220,214,240,${0.5})` : 'rgba(255,250,244,0.92)';
    ctx.beginPath();
    for (const [dx, dy, rr] of [[-34, 4, 24], [0, -8, 32], [34, 2, 26]]) {
      ctx.moveTo(cx + dx * s + rr * s, cy + dy * s);
      ctx.arc(cx + dx * s, cy + dy * s, rr * s, 0, TAU);
    }
    ctx.rect(cx - 58 * s, cy, 116 * s, 18 * s);
    ctx.fill();
  }
  // a hawk circling high up
  if (night < 0.8) {
    const a = time * 0.25;
    const hx = width * 0.4 + Math.cos(a) * 160;
    const hy = 120 + Math.sin(a) * 40 - cam.y * 0.02;
    const flap = Math.sin(time * 5) * 0.4 * (Math.sin(time * 0.7) > 0.6 ? 1 : 0.2);
    ctx.strokeStyle = 'rgba(120,80,90,0.7)';
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(hx - 14, hy - 2 - flap * 6);
    ctx.quadraticCurveTo(hx - 6, hy - 7 - flap * 4, hx, hy);
    ctx.quadraticCurveTo(hx + 6, hy - 7 - flap * 4, hx + 14, hy - 2 - flap * 6);
    ctx.stroke();
  }
  // the far layer, the forge smoke rising from Ember Crag's chimney
  {
    const f = LAYERS.far;
    ctx.save();
    ctx.translate(-cam.x * f, dyOf(f));
    both(ctx, farPiece());
    const [cx, cy] = chimneyOf();
    for (let i = 0; i < 9; i++) {
      const u = (time * 0.08 + i / 9) % 1;
      const lean = wind ? u * u * 120 : Math.sin(u * 5 + i) * 3;
      glow(ctx, cx + lean, cy - u * 160, 10 + u * 22, night > 0.5 ? '#c8c0d8' : '#fff4ec', 0.5 * Math.min(1, u * 5, (1 - u) * 2));
    }
    ctx.restore();
  }
  // the middle buttes and hoodoos, the heat shimmer over them by day
  {
    const f = LAYERS.mid;
    const ox = -cam.x * f;
    const dy = dyOf(f);
    const step = 520;
    const first = Math.floor(-ox / step) - 1;
    for (let i = first; i < first + width / step + 3; i++) {
      ctx.save();
      ctx.translate(i * step + ox + ((i * 97) % 80), dy);
      // (the shimmer: the layer wavers a hair, more at midday)
      if (night < 0.6) ctx.transform(1, 0, 0.004 * Math.sin(time * 2.2 + i), 1, 0, Math.sin(time * 1.7 + i) * 0.6);
      both(ctx, midPiece(((i % 4) + 4) % 4));
      ctx.restore();
    }
  }
  // the heat haze: long soft wavy lines wavering low over the far mesas and the middle buttes, the mirage of a hot,
  // dead-still day (by night it's gone; with the wind back it thins and streams along)
  if (night < 0.7) {
    const dy = dyOf(LAYERS.mid);
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    for (let k = 0; k < HAZE.length; k++) {
      const [up, a0] = HAZE[k];
      const y = nearY + dy - up;
      ctx.strokeStyle = `rgba(255,252,240,${(a0 * (1 - night / 0.7) * (wind ? 0.5 : 1)).toFixed(3)})`;
      ctx.beginPath();
      for (let x = -20; x <= width + 20; x += 10) {
        const wx = x + cam.x * LAYERS.mid;
        const yy = y + Math.sin(wx / 46 + time * (1.3 + k * 0.2) + k * 2) * 2.6 + Math.sin(wx / 130 - time * 0.6) * 3;
        if (x === -20) ctx.moveTo(x, yy);
        else ctx.lineTo(x, yy);
      }
      ctx.stroke();
    }
  }
  // the near wall right behind the floors, the tumbleweed, dust motes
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
    // the tumbleweed: still, rocking when the bellows puffs (or rolling along with the wind back)
    const roll = map.wcTumble ?? 0;
    const tx = ((900 + roll * 40 + ox) % (width + 200) + width + 200) % (width + 200) - 100;
    ctx.save();
    ctx.translate(tx, nearY + dy - 12 - Math.abs(Math.sin(roll * 2)) * (wind ? 10 : 0));
    ctx.rotate(roll + Math.sin(time * 6) * 0.08 * puff);
    both(ctx, tumblePiece());
    ctx.restore();
    if (night < 0.7) for (let i = 0; i < 16; i++) {
      const mx = ((i * 173 + Math.sin(time * 0.2 + i) * 30 + (wind ? time * 30 : 0)) % (width + 40) + width + 40) % (width + 40) - 20;
      const my = nearY + dy - 40 - ((i * 53) % 260) + Math.sin(time * 0.4 + i * 2) * 10;
      ctx.fillStyle = `rgba(255,246,226,${(0.3 + 0.3 * Math.sin(time * 0.9 + i)) * (1 - night)})`;
      ctx.beginPath();
      ctx.arc(mx, my, 1.4, 0, TAU);
      ctx.fill();
    }
  }
}
