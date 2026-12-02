// Pastel Harbor's far view at dusk (index.js drawHarborBack; layout.js BACK lists it for the checks): never a flat sky
// over a band. Four painted layers at their own depths, each with life:
//   far       the far shore across the sea: lilac hills, a headland with its own lighthouse (its beam turns at dusk)
//   sea       the open sea with little sailboats crossing and glints on the water
//   harbour   the harbour behind the town: the breakwater with waves breaking white on it, boats bobbing at anchor
//   roofs     the rooftops and chimneys just behind the street: smoke, washing on lines, lit windows at dusk
import { TAU, poly, ell, lin, rgba, piece, drawPiece } from '../bossart/kit.js';
import { rect } from '../sproutvillage/ground.js';
import { INK } from './buildings.js';

const LAYERS = { far: 0.05, sea: 0.12, harbour: 0.22, roofs: 0.4 };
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
// the layers' lines in the far view's own frame (the street at about 480)
const SEA_Y = 360;
const farY = (x) => SEA_Y - 20 - Math.max(0, Math.sin(x * 0.005 + 1)) * 40 - Math.sin(x * 0.019) * 8;
const roofY = (x) => 430 - Math.abs(Math.sin(x * 0.013)) * 26;
let SPAN = {};

function farPiece() {
  const span = SPAN.far;
  return piece(`hb:back:far:${span}`, [0, 240, span, 400], (P) => {
    const pts = [[0, 400]];
    for (let x = 0; x <= span; x += 8) pts.push([x, farY(x)]);
    pts.push([span, 400]);
    P.detail(poly(pts), lin(0, 260, 0, SEA_Y, [[0, '#c8b4e4'], [1, '#e0c8e0']]));
    // a far town on the hills: little roofs; the headland with its lighthouse at the east
    for (let i = 0; i < 9; i++) {
      const x = span * 0.3 + i * 22;
      const y = farY(x) + 6;
      P.detail(rect(x - 6, y - 8, 12, 8), '#f4ecf0');
      P.detail(poly([[x - 7, y - 7], [x, y - 13], [x + 7, y - 7]]), i % 2 ? '#e8a0b0' : '#a8b0e0');
    }
    const hx = span - 140;
    const hy = farY(hx);
    P.detail(rect(hx - 4, hy - 46, 8, 46), '#fff6ee');
    for (let k = 0; k < 3; k++) P.detail(rect(hx - 4, hy - 40 + k * 14, 8, 4), '#ff9a9a');
    P.detail(rect(hx - 6, hy - 54, 12, 8), '#ffe08a');
  }, { out: INK, lw: 0 });
}
function seaPiece() {
  const span = SPAN.sea;
  return piece(`hb:back:sea:${span}`, [0, SEA_Y - 4, span, 480], (P) => {
    P.detail(rect(0, SEA_Y, span, 120), lin(0, SEA_Y, 0, 470, [[0, '#f0d0e0'], [0.2, '#c8dcf0'], [1, '#98c8e8']]));
    for (let k = 0; k < 6; k++) P.detail(rect(0, SEA_Y + 10 + k * 18, span, 1.2), rgba('#ffffff', 0.18));
  }, { out: INK, lw: 0 });
}
function harbourPiece() {
  const span = SPAN.harbour;
  return piece(`hb:back:harbour:${span}`, [0, 380, span, 480], (P) => {
    // the breakwater: a long low stone arm across the harbour
    P.detail(poly([[0, 452], [span, 446], [span, 470], [0, 476]]), lin(0, 446, 0, 476, [[0, '#d8c8d0'], [1, '#a898a8']]));
    for (let x = 0; x < span; x += 26) P.detail(ell(x + 10, 449 - (x / span) * 6, 12, 4), rgba('#f2e6ee', 0.7));
  }, { out: INK, lw: 0 });
}
function roofsPiece() {
  const span = SPAN.roofs;
  return piece(`hb:back:roofs:${span}`, [0, 360, span, 500], (P) => {
    const cols = ['#f4c8d8', '#d8c8f4', '#f8e4b8', '#c8ecdc', '#f8d4c0', '#c8dcf4'];
    for (let x = 0, i = 0; x < span; i++) {
      const w = 40 + ((i * 37) % 30);
      const y = roofY(x) + 10;
      P.detail(rect(x, y, w, 500 - y), cols[i % cols.length]);
      P.detail(poly([[x - 3, y + 2], [x + w / 2, y - 18], [x + w + 3, y + 2]]), i % 2 ? '#c8909a' : '#9a90c0');
      for (let k = 0; k < 2; k++) P.detail(rect(x + 8 + k * (w - 22), y + 12, 7, 9), '#fff2d0');
      if (i % 3 === 0) P.detail(rect(x + w * 0.7, y - 22, 6, 14), '#b8a0a8');
      x += w + 2;
    }
  }, { out: INK, lw: 0 });
}

export function drawHarborFar(ctx, cam, width, height, time, map, L) {
  for (const k of Object.keys(LAYERS)) SPAN[k] = Math.ceil(L.WIDTH * LAYERS[k] + 1200);
  const night = map.night ?? 0;
  const dusk = Math.max(0.35, night);
  // (pinned to the street on screen, the street at 480 in this frame; the nearer layers drift a little with the camera)
  const dyOf = (f) => -cam.y + (L.GY - 480) + cam.y * f * 0.5;
  const layer = (f, pc) => {
    ctx.save();
    ctx.translate(-cam.x * f, dyOf(f));
    both(ctx, pc);
    ctx.restore();
  };
  layer(LAYERS.far, farPiece());
  // the headland lighthouse's beam turning at dusk
  {
    const lx = SPAN.far - 140 - cam.x * LAYERS.far;
    const ly = farY(SPAN.far - 140) - 50 + dyOf(LAYERS.far);
    glow(ctx, lx, ly, 14, '#fff2a0', 0.6 * dusk);
    ctx.save();
    ctx.globalAlpha = 0.16 * dusk;
    ctx.translate(lx, ly);
    ctx.rotate(Math.sin(time * 0.5) * 1.2);
    ctx.fillStyle = '#fff6c0';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-160, -18);
    ctx.lineTo(-160, 18);
    ctx.fill();
    ctx.restore();
  }
  layer(LAYERS.sea, seaPiece());
  // little sailboats crossing the open sea, glints on the water
  {
    const ox = -cam.x * LAYERS.sea;
    const dy = dyOf(LAYERS.sea);
    for (let i = 0; i < 4; i++) {
      const span = SPAN.sea;
      const bx = ((i * span * 0.31 + time * (6 + i * 2)) % (span + 80)) - 40 + ox;
      if (bx < -30 || bx > width + 30) continue;
      const by = SEA_Y + 22 + i * 16 + dy + Math.sin(time * 1.3 + i) * 1.2;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(bx, by - 2);
      ctx.lineTo(bx, by - 16 + i);
      ctx.lineTo(bx + 9, by - 2);
      ctx.fill();
      ctx.fillStyle = i % 2 ? '#ff9ec0' : '#9ad0f0';
      ctx.fillRect(bx - 7, by - 2, 16, 3);
    }
    for (let i = 0; i < 24; i++) {
      const gx = (i * 87.3) % SPAN.sea + ox;
      if (gx < 0 || gx > width) continue;
      const u = ((time * 0.5 + i * 0.37) % 2) / 0.5;
      if (u > 1) continue;
      ctx.fillStyle = `rgba(255,255,255,${0.8 * Math.sin(u * Math.PI)})`;
      ctx.fillRect(gx, SEA_Y + 14 + (i % 5) * 18 + dy, 6, 1.2);
    }
  }
  layer(LAYERS.harbour, harbourPiece());
  // waves breaking white on the breakwater; boats bobbing at anchor behind it
  {
    const ox = -cam.x * LAYERS.harbour;
    const dy = dyOf(LAYERS.harbour);
    for (let i = 0; i < 10; i++) {
      const wx = (i * 167) % SPAN.harbour + ox;
      if (wx < -20 || wx > width + 20) continue;
      const u = ((time * 0.4 + i * 0.29) % 1);
      ctx.fillStyle = `rgba(255,255,255,${0.7 * Math.sin(u * Math.PI)})`;
      ctx.beginPath();
      ctx.ellipse(wx, 446 + dy - u * 8, 6 + u * 10, 2 + u * 3, 0, 0, TAU);
      ctx.fill();
    }
    for (let i = 0; i < 5; i++) {
      const bx = 120 + i * (SPAN.harbour / 5) + ox;
      if (bx < -30 || bx > width + 30) continue;
      const by = 436 + dy + Math.sin(time * 1.2 + i * 1.7) * 1.4;
      ctx.fillStyle = ['#ff9ec0', '#9ad0f0', '#ffe08a'][i % 3];
      ctx.beginPath();
      ctx.moveTo(bx - 12, by);
      ctx.lineTo(bx + 12, by);
      ctx.lineTo(bx + 8, by + 5);
      ctx.lineTo(bx - 8, by + 5);
      ctx.fill();
      ctx.strokeStyle = '#a8805a';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.lineTo(bx, by - 18);
      ctx.stroke();
    }
  }
  layer(LAYERS.roofs, roofsPiece());
  // chimney smoke, washing flapping on lines between the chimneys, lit windows at dusk
  {
    const ox = -cam.x * LAYERS.roofs;
    const dy = dyOf(LAYERS.roofs);
    for (let x = 0, i = 0; x < SPAN.roofs; i++) {
      const w = 40 + ((i * 37) % 30);
      const sx = x + ox;
      if (sx > -60 && sx < width + 60) {
        const y = roofY(x) + 10 + dy;
        if (i % 3 === 0) for (let k = 0; k < 3; k++) {
          const u = ((time * 0.2 + k / 3 + i * 0.13) % 1);
          ctx.fillStyle = `rgba(255,255,255,${0.5 * (1 - u)})`;
          ctx.beginPath();
          ctx.arc(sx + w * 0.7 + 3 + u * 12, y - 24 - u * 34, 2 + u * 5, 0, TAU);
          ctx.fill();
        }
        if (i % 4 === 1) {
          ctx.strokeStyle = 'rgba(120,100,110,0.6)';
          ctx.lineWidth = 0.7;
          ctx.beginPath();
          ctx.moveTo(sx, y + 4);
          ctx.quadraticCurveTo(sx + w / 2, y + 10, sx + w, y + 4);
          ctx.stroke();
          for (let k = 0; k < 3; k++) {
            const cx = sx + 8 + k * (w / 3);
            const sw = Math.sin(time * 2.4 + k + i) * 2;
            ctx.fillStyle = ['#ffb0cc', '#bfe4ff', '#fff2a0'][k];
            ctx.fillRect(cx + sw * 0.2, y + 6, 7, 9 + sw * 0.3);
          }
        }
        glow(ctx, sx + 11, y + 16, 9, '#ffe6a6', 0.5 * dusk);
      }
      x += w + 2;
    }
  }
}
