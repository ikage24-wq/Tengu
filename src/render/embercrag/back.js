// Ember Crag's far view (index.js drawCragBack; layout.js BACK lists it for the checks): four painted layers at their
// own depths, each with life, all drawn new for the crag:
//   sky   a warm peach sky, the sun shimmering, long flat-bottomed clouds sitting still (no wind), two swifts wheeling;
//         a rosy-lilac dusk with stars at night; with the wind back the clouds drift
//   far   rounded red crag spires in the haze; Windy Canyon's flat mesas to the west with its windmill (its sails turn
//         slowly, the Kids walking the wheel); Moonlit Ridge's blue hills to the east, its moon glowing at dusk
//   mid   the crag town's upper terraces: adobe homes stacked on ledges, their windows lit at dusk, threads of chimney
//         smoke rising dead straight (leaning once the wind is back)
//   near  the crag wall right behind the street: red rock in soft layers, dry grass
//         along its foot, dust motes and embers drifting up
import { TAU, poly, lin, rgba, mixHex, piece, drawPiece } from '../bossart/kit.js';
import { rng } from '../sproutvillage/ground.js';
import { curve } from '../windycanyon/pieces.js';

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
// each layer's ground line in the far view's own frame (the street's top sits at about 760)
const farY = (x) => 620 - Math.sin(x * 0.0026 + 1.1) * 16;
const midY = 690;
const nearY = 748;
let SPAN = { far: 1500 };

// A rounded crag spire far off: soft shoulders, a lit band, no outline (the haze softens it).
function spire(P, x, base, w, h, col, r) {
  const top = base - h;
  const p = curve([[x - w * 0.6, base + 300], [x - w * 0.45, top + h * 0.4], [x - w * 0.25, top + 10], [x, top], [x + w * 0.25, top + 12], [x + w * 0.45, top + h * 0.45], [x + w * 0.6, base + 300]]);
  P.detail(p, col);
  P.band(p, [[x - w * 0.4, top + h * 0.3], [x - w * 0.1, top + 14], [x + w * 0.1, top + 12]], 8 + r() * 4, rgba('#ffffff', 0.16));
  P.band(p, [[x - w * 0.6, top + h * 0.6], [x + w * 0.6, top + h * 0.62]], 5, rgba('#ffffff', 0.1));
}
export function farPiece() {
  return piece(`ec:back:far:${SPAN.far}`, [-160, 160, SPAN.far + 160, 1100], (P) => {
    const r = rng(29);
    const line = [];
    for (let x = -40; x <= SPAN.far + 40; x += 20) line.push([x, farY(x)]);
    P.detail(poly([...line, [SPAN.far + 40, 1100], [-40, 1100]]), '#f4d0c0');
    // Windy Canyon's flat mesas to the west (the windmill is drawn live on the nearest)
    for (const [x, w, h] of [[-80, 240, 120], [130, 200, 96]]) {
      const top = farY(x) - h;
      P.detail(curve([[x - 10, farY(x) + 200], [x, top + 10], [x + 14, top], [x + w - 14, top], [x + w, top + 10], [x + w + 10, farY(x) + 200]]), '#f0c2ac');
      P.band(curve([[x, farY(x) + 200], [x, top], [x + w, top], [x + w, farY(x) + 200]]), [[x, top + 30], [x + w, top + 33]], 6, rgba('#ffffff', 0.18));
    }
    // the red crag spires across the middle, two rows
    for (const [row, col, hh, gap] of [[0, '#efbaa6', 260, 230], [1, '#e8a690', 190, 200]]) {
      for (let x = SPAN.far * 0.24 + row * 80; x < SPAN.far * 0.8; x += gap * (0.7 + r() * 0.7)) spire(P, x, farY(x) + row * 26, 90 + r() * 90, hh * (0.6 + r() * 0.5), col, r);
    }
    // Moonlit Ridge's blue hills to the east
    for (const [x, w, h] of [[SPAN.far * 0.84, 300, 110], [SPAN.far * 0.94, 340, 150]]) P.detail(curve([[x - w / 2, farY(x) + 200], [x - w * 0.3, farY(x) - h * 0.7], [x, farY(x) - h], [x + w * 0.3, farY(x) - h * 0.7], [x + w / 2, farY(x) + 200]]), '#cbbcdc');
  }, { out: '#9a5a46', lw: 0 });
}
const windmillOf = () => [130 + 100, farY(130) - 96];
const moonOf = () => [SPAN.far * 0.95, farY(SPAN.far * 0.95) - 230];

// The crag town's upper terraces: a ledge of red rock with adobe homes stacked on it, windows (lit at dusk: live).
export const MID_WIN = [];
export function midPiece(k) {
  return piece(`ec:back:mid:${k}`, [-60, 360, 580, 1000], (P) => {
    const r = rng(k * 11 + 3);
    const ledge = midY - 70 - r() * 60;
    P.detail(curve([[-40, midY + 200], [-30, ledge + 20], [0, ledge], [480, ledge - 4], [530, ledge + 24], [540, midY + 200]]), '#e2a088');
    P.band(curve([[-40, midY + 200], [-40, ledge], [540, ledge], [540, midY + 200]]), [[-40, ledge + 40], [540, ledge + 44]], 6, rgba('#ffffff', 0.14));
    for (let i = 0, x = 20 + r() * 40; x < 460 && i < 4; i++, x += 110 + r() * 40) {
      const w = 60 + r() * 30;
      const h = 40 + r() * 34;
      P.detail(curve([[x, ledge + 4], [x, ledge - h + 6], [x + 6, ledge - h], [x + w - 6, ledge - h], [x + w, ledge - h + 6], [x + w, ledge + 4]]), i % 2 ? '#f2c4a6' : '#f6d2b4');
      P.detail(poly([[x + w * 0.4, ledge + 4], [x + w * 0.4, ledge - 18], [x + w * 0.6, ledge - 18], [x + w * 0.6, ledge + 4]]), '#b8786a');
    }
  }, { out: '#9a5a46', lw: 0 });
}
// where the windows and chimneys sit on a mid piece (the same seeded walk as above)
function midBits(k) {
  const r = rng(k * 11 + 3);
  const ledge = midY - 70 - r() * 60;
  const out = [];
  for (let i = 0, x = 20 + r() * 40; x < 460 && i < 4; i++, x += 110 + r() * 40) {
    const w = 60 + r() * 30;
    const h = 40 + r() * 34;
    out.push({ win: [x + w * 0.18, ledge - h + 14], chim: [x + w * 0.8, ledge - h] });
  }
  return out;
}
const nearTop = (X) => nearY - 190 - Math.sin(X / 110) * 18 - Math.sin(X / 41 + 2) * 7;
export function nearPiece(k) {
  return piece(`ec:back:near:${k}`, [-20, 440, 620, 1012], (P) => {
    const r = rng(k * 5 + 1);
    const pts = [[-10, nearY + 260]];
    for (let x = -10; x <= 610; x += 10) pts.push([x, nearTop(k * 600 + x)]);
    pts.push([610, nearY + 260]);
    const wall = poly(pts);
    P.detail(wall, lin(0, nearY - 200, 0, nearY, [[0, '#e8a68c'], [1, '#d48e78']]));
    for (let y = nearY - 150; y < nearY; y += 36) P.band(wall, [[-10, y], [300, y - 4], [610, y + 2]], 6, rgba('#fff0e4', 0.18));
    // dry grass along the foot
    for (let x = 10 + r() * 30; x < 600; x += 46 + r() * 50) {
      for (let j = 0; j < 4; j++) P.stroke([[x + j * 3, nearY], [x + j * 4 - 6, nearY - 10 - (j % 2) * 6]], j % 2 ? '#d8c080' : '#c4b070', 1.4);
    }
  }, { out: '#9a5a46', lw: 0 });
}

export function drawCragFar(ctx, cam, width, height, time, map, L, wind, ph) {
  SPAN = { far: Math.ceil(L.WIDTH * LAYERS.far + 1300) };
  const night = map.night ?? 0;
  const dusk = Math.max(0, Math.min(1, (night - 0.15) / 0.5));
  const camBottom = Math.max(0, (map.height ?? L.GY + 40) - height);
  const dyOf = (f) => (L.GY - 760) - cam.y + (cam.y - camBottom) * (1 - f) * 0.4;
  const sky = ctx.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, mixHex('#ffb894', '#3e3470', night * 0.85));
  sky.addColorStop(0.55, mixHex('#ffd6b8', '#7a5490', night * 0.8));
  sky.addColorStop(1, mixHex('#fff0e2', '#b07ea0', night * 0.7));
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);
  if (night > 0.05) for (let i = 0; i < 40; i++) {
    const sx = (i * 211 + 60) % width;
    const sy = (i * 97) % (height * 0.5);
    ctx.fillStyle = `rgba(255,246,236,${night * (0.4 + 0.4 * Math.sin(time * 1.1 + i * 1.9))})`;
    ctx.beginPath();
    ctx.arc(sx, sy, 1.2, 0, TAU);
    ctx.fill();
  }
  // the sun, low and warm, shimmering
  if (night < 0.9) {
    const sx = width * 0.24 - cam.x * 0.01;
    const sy = 110 - cam.y * 0.02 + 20;
    glow(ctx, sx, sy, 140, '#fff0c8', (0.6 + 0.08 * Math.sin(time * 1.3)) * (1 - night));
    ctx.fillStyle = `rgba(255,244,210,${1 - night})`;
    ctx.beginPath();
    ctx.arc(sx, sy, 34 + Math.sin(time * 1.1) * 0.8, 0, TAU);
    ctx.fill();
  }
  // long flat-bottomed clouds, sitting still and breathing (no wind); they drift once it's back
  for (let i = 0; i < 4; i++) {
    const span = width + 500;
    const cx = ((i * 430 + 300 - cam.x * 0.03 + ph.cloud * (14 + i * 4)) % span + span) % span - 250;
    const breath = wind ? 0 : Math.sin(time * (0.8 + i * 0.17) + i * 2.3);
    const cy = 80 + ((i * 83) % 130) - cam.y * 0.03 - breath * 3;
    const s = (0.9 + ((i * 29) % 10) / 18) * (1 + breath * 0.04);
    ctx.fillStyle = night > 0.5 ? 'rgba(226,210,240,0.5)' : 'rgba(255,248,242,0.9)';
    // the puffs cut flat underneath by a clip, so the flat bottom ends in the round of the end puffs (never a square end)
    ctx.save();
    ctx.beginPath();
    ctx.rect(cx - 120 * s, cy - 80 * s, 240 * s, 98 * s);
    ctx.clip();
    ctx.beginPath();
    for (const [dx, dy, rr] of [[-60, 6, 20], [-24, -6, 28], [18, -10, 30], [56, 2, 22]]) {
      ctx.moveTo(cx + dx * s + rr * s, cy + dy * s);
      ctx.arc(cx + dx * s, cy + dy * s, rr * s, 0, TAU);
    }
    ctx.rect(cx - 60 * s, cy - 4 * s, 116 * s, 24 * s);
    ctx.fill();
    ctx.restore();
  }
  // four swifts wheeling over the crag: a pair high in the east, a pair lower in the west
  if (night < 0.8) for (let i = 0; i < 4; i++) {
    const a = time * (0.5 + i * 0.12) + i * 2.4;
    const hx = width * [0.55, 0.67, 0.18, 0.3][i] + Math.cos(a) * (90 + i * 30);
    const hy = [140, 140, 230, 250][i] + Math.sin(a * 1.3) * 30 - cam.y * 0.02;
    const flap = Math.sin(time * 9 + i) * 0.5;
    ctx.strokeStyle = 'rgba(110,70,90,0.65)';
    ctx.lineWidth = 1.8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(hx - 9, hy - 3 - flap * 4);
    ctx.quadraticCurveTo(hx - 3, hy - 1, hx, hy);
    ctx.quadraticCurveTo(hx + 3, hy - 1, hx + 9, hy - 3 - flap * 4);
    ctx.stroke();
  }
  // the far layer: the canyon's windmill turning slowly on its mesa, the ridge's moon at dusk
  {
    const f = LAYERS.far;
    ctx.save();
    ctx.translate(-cam.x * f, dyOf(f));
    both(ctx, farPiece());
    const [mx, my] = windmillOf();
    ctx.fillStyle = '#e4ac98';
    ctx.fillRect(mx - 4, my - 30, 8, 30);
    ctx.strokeStyle = '#e4ac98';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    for (let k = 0; k < 4; k++) {
      const a = ph.mill + (k * TAU) / 4;
      ctx.beginPath();
      ctx.moveTo(mx, my - 30);
      ctx.lineTo(mx + Math.cos(a) * 24, my - 30 + Math.sin(a) * 24);
      ctx.stroke();
    }
    const [ox, oy] = moonOf();
    glow(ctx, ox, oy, 46, '#f4eeff', 0.2 + dusk * 0.4 + 0.04 * Math.sin(time * 0.8));
    ctx.fillStyle = rgba('#fbf6ff', 0.5 + dusk * 0.5);
    ctx.beginPath();
    ctx.arc(ox, oy, 15, 0, TAU);
    ctx.fill();
    ctx.restore();
  }
  // the crag town's upper terraces, their chimney smoke and lit windows
  {
    const f = LAYERS.mid;
    const ox = -cam.x * f;
    const dy = dyOf(f);
    const step = 540;
    const first = Math.floor(-ox / step) - 1;
    for (let i = first; i < first + width / step + 3; i++) {
      const k = ((i % 5) + 5) % 5;
      ctx.save();
      ctx.translate(i * step + ox, dy);
      if (night < 0.6) ctx.transform(1, 0, 0.003 * Math.sin(time * 2 + i), 1, 0, Math.sin(time * 1.5 + i) * 0.5);
      both(ctx, midPiece(k));
      for (const [j, b] of midBits(k).entries()) {
        if (dusk > 0.02) {
          glow(ctx, b.win[0], b.win[1], 14, '#ffd890', dusk * (0.5 + 0.15 * Math.sin(time * 1.7 + j + i)));
          ctx.fillStyle = rgba('#ffe2a0', dusk * 0.9);
          ctx.fillRect(b.win[0] - 3, b.win[1] - 4, 6, 8);
        }
        if ((j + i) % 2 === 0) for (let s = 0; s < 5; s++) {
          const u = (time * 0.07 + s / 5 + j * 0.3) % 1;
          const lean = wind ? u * u * 50 : Math.sin(u * 4 + j) * 2;
          glow(ctx, b.chim[0] + lean, b.chim[1] - u * 90, 5 + u * 12, night > 0.5 ? '#c8c0d8' : '#fff4ec', 0.4 * Math.min(1, u * 5, (1 - u) * 2));
        }
      }
      ctx.restore();
    }
  }
  // the crag wall behind the street, dust motes and embers drifting up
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
    for (let i = 0; i < 26; i++) {
      const ember = i % 3 === 0;
      const u = ((ember ? time * 0.06 : time * 0.03) + i * 0.137) % 1;
      const mx = ((i * 157 + Math.sin(time * 0.3 + i) * 24 + (wind ? time * 30 : 0)) % (width + 40) + width + 40) % (width + 40) - 20;
      const my = nearY + dy - 20 - u * 300;
      const a = Math.min(1, u * 6, (1 - u) * 3);
      ctx.fillStyle = ember ? `rgba(255,170,90,${(0.6 * a).toFixed(3)})` : `rgba(255,246,226,${(0.4 * a * (1 - night)).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(mx, my, ember ? 1.6 : 1.3, 0, TAU);
      ctx.fill();
    }
  }
}
