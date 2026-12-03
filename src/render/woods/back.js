// Mossy Woods' far view (index.js drawWoodsBack; layout.js BACK lists it for the checks): five painted layers at
// their own depths, each with life:
//   sky     the light through the leaves, sunbeams shimmering (by day), a blue dusk (at night)
//   far     misty tree rows; Manor Hill on its rise to the west, its windows lit at dusk; the Glade's blue glow to the
//           east, breathing; the harbour's rooftops just showing west of the manor; the grove's moonlit trees east
//   mid     middle tree rows, their crowns breathing, leaves drifting down
//   near    near tree rows with moss curtains swaying; fireflies at night
//   ferns   the ferns and tall grass right behind the floor, swaying, droplets falling off the fronds
import { TAU, cr, poly, ell, lin, rgba, mixHex, piece, drawPiece } from '../bossart/kit.js';
import { rng, rect } from '../sproutvillage/ground.js';
import { lump, LEAF, MOSS, tint } from './pieces.js';

const LAYERS = { far: 0.06, mid: 0.14, near: 0.26, ferns: 0.42 };
const BOTTOM = 900;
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
const farY = (x) => 600 - Math.sin(x * 0.004 + 0.3) * 30 - Math.sin(x * 0.013) * 8;
const midY = (x) => 660 + Math.sin(x * 0.006 + 1) * 14;
const nearY = (x) => 710 + Math.sin(x * 0.009 + 2) * 10;
const MANOR = (span) => span * 0.14 + 120;
const HILL = 150;
let SPAN = { far: 1380, mid: 1600, near: 1900 };
const blueAt = (x, span) => Math.max(0, Math.min(1, (x / span - 0.5) / 0.5));

// The woods' roof: leaf clumps overhead along the top of the view, vines hanging off them (index.js sways the vines).
export function roofPiece(k) {
  return piece(`wd:back:roof:${k}`, [-140, -40, 140, 110], (P) => {
    const r = rng(k * 17 + 5);
    for (let i = 0; i < 5; i++) {
      const cx = -110 + i * 55 + (r() - 0.5) * 20;
      const cy = 10 + r() * 30;
      P.detail(lump(cx, cy, 46 + r() * 14, 30 + r() * 10, 8, k * 31 + i), i % 2 ? '#5e9e6e' : '#6aac74');
      P.detail(lump(cx - 10, cy - 8, 26, 14, 7, k * 7 + i), rgba('#9ad08e', 0.7));
      for (let j = 0; j < 3; j++) P.detail(ell(cx + (r() - 0.5) * 50, cy + 18 + r() * 10, 5, 3, r()), rgba('#4a8660', 0.6));
    }
    P.detail(rect(-140, -40, 280, 30), '#5e9e6e');
  }, { out: '#7a6670', lw: 0 });
}
// one row of trees across a span: trunks, then crowns, bluer toward the Glade's side (east)
function treeRow(P, span, baseY, h, pal, seed, gap, trunkC, alpha = 1) {
  const r = rng(seed);
  for (let x = -20 + r() * 30; x < span + 40; x += gap + r() * gap * 0.5) {
    if (Math.abs(x - MANOR(span)) < 150) continue;
    const y = baseY(x);
    const hh = h * (0.8 + r() * 0.4);
    const p = tint(pal, blueAt(x, span));
    P.detail(rect(x - hh * 0.05, y - hh * 0.6, hh * 0.1, hh * 0.6 + 200), rgba(mixHex(trunkC, p[2], 0.3), alpha));
    for (const [dx, dy, s] of [[-hh * 0.16, -hh * 0.62, 0.8], [hh * 0.16, -hh * 0.66, 0.8], [0, -hh * 0.84, 1]]) {
      P.detail(lump(x + dx, y + dy, hh * 0.24 * s, hh * 0.2 * s, 8, seed + Math.round(x) + Math.round(dx)), rgba(p[2], alpha));
      P.detail(lump(x + dx - hh * 0.04, y + dy - hh * 0.05, hh * 0.15 * s, hh * 0.11 * s, 7, seed + Math.round(x * 3)), rgba(p[1], alpha * 0.8));
    }
  }
}
function farPiece() {
  const span = SPAN.far;
  return piece(`wd:back:far:${span}`, [0, 300, span, BOTTOM], (P) => {
    const land = poly([[0, BOTTOM], ...Array.from({ length: Math.ceil(span / 8) + 1 }, (_, i) => [i * 8, farY(i * 8)]), [span, BOTTOM]]);
    // Manor Hill on its rise to the west: the hill, the manor's towers and roofs, its windows (index.js lights them)
    // (its hill rises clear over the far tree rows, the manor small and misty on its top)
    const mx = MANOR(span);
    const my = farY(mx) - HILL;
    P.detail(poly(cr([[mx - 240, farY(mx - 240) + 20], [mx - 110, my + 30], [mx - 40, my + 2], [mx + 50, my], [mx + 120, my + 34], [mx + 250, farY(mx + 250) + 20]], false, 6).concat([[mx + 250, BOTTOM], [mx - 240, BOTTOM]])), lin(0, my, 0, my + 200, [[0, '#d0c8e4'], [1, '#c0d4cc']]));
    P.detail(rect(mx - 22, my - 34, 44, 34), '#e6e0f2');
    P.detail(poly([[mx - 27, my - 34], [mx, my - 54], [mx + 27, my - 34]]), '#9a8ac4');
    for (const dx of [-30, 30]) {
      P.detail(rect(mx + dx - 6, my - 48, 12, 48), '#e0d8ee');
      P.detail(poly([[mx + dx - 8, my - 48], [mx + dx, my - 64], [mx + dx + 8, my - 48]]), '#8a7ab8');
    }
    // the harbour's rooftops beyond, further west
    for (const [dx, c] of [[-200, '#f0b8b0'], [-176, '#c8dcf4'], [-152, '#f4d8a8']]) {
      const hx = mx + dx;
      const hy = farY(hx) - 6;
      P.detail(rect(hx - 9, hy - 12, 18, 14), '#f4ece6');
      P.detail(poly([[hx - 11, hy - 11], [hx, hy - 22], [hx + 11, hy - 11]]), c);
    }
    // the far misty tree rows, the land under them
    treeRow(P, span, (x) => farY(x) - 30, 150, ['#f0f6f0', '#dcece0', '#c8e0d0', '#b0d0c0', '#98bcac'], 5, 70, '#b8c8c0', 0.9);
    P.detail(land, lin(0, 556, 0, 760, [[0, '#c8e0d0'], [1, '#b4d4c0']]));
    treeRow(P, span, farY, 190, ['#e8f4e4', '#cce6d0', '#b4dcc0', '#9ccaae', '#84b49c'], 9, 80, '#a8b8ac', 0.95);
    // the Glade far to the east: a pale blue hollow glowing (index.js breathes its glow)
    const gx = span * 0.86;
    P.detail(ell(gx, farY(gx) - 40, 90, 60), rgba('#d8ecff', 0.6));
  }, { out: '#7a6670', lw: 0 });
}
function midPiece() {
  const span = SPAN.mid;
  return piece(`wd:back:mid:${span}`, [0, 380, span, BOTTOM], (P) => {
    const land = poly([[0, BOTTOM], ...Array.from({ length: Math.ceil(span / 8) + 1 }, (_, i) => [i * 8, midY(i * 8)]), [span, BOTTOM]]);
    P.detail(land, lin(0, 640, 0, 800, [[0, '#a8d4a8'], [1, '#94c498']]));
  }, { out: '#7a6670', lw: 0 });
}
// one middle-row tree (index.js breathes its crown), round its foot
export function midTreePiece(k, blue) {
  return piece(`wd:back:midtree:${k}:${blue.toFixed(1)}`, [-100, -330, 100, 200], (P) => {
    const pal = tint(['#d4ecca', '#a8d49c', '#7ebc84', '#62a272', '#4a8660'], blue);
    const h = 200 + k * 18;
    P.detail(rect(-8, -h * 0.55, 16, h * 0.55 + 200), '#8a7870');
    P.detail(rect(-8, -h * 0.55, 5, h * 0.55 + 200), rgba('#ffffff', 0.15));
    for (const [dx, dy, s] of [[-26, -h * 0.6, 0.8], [26, -h * 0.62, 0.8], [0, -h * 0.82, 1], [-10, -h * 0.98, 0.6]]) {
      P.detail(lump(dx, dy, 42 * s, 34 * s, 8, k * 13 + dx), pal[2]);
      P.detail(lump(dx - 8, dy - 8, 26 * s, 18 * s, 7, k * 7 + dx), pal[1]);
    }
  }, { out: '#7a6670', lw: 0 });
}
function nearPiece() {
  const span = SPAN.near;
  return piece(`wd:back:near:${span}`, [0, 440, span, BOTTOM], (P) => {
    const land = poly([[0, BOTTOM], ...Array.from({ length: Math.ceil(span / 8) + 1 }, (_, i) => [i * 8, nearY(i * 8)]), [span, BOTTOM]]);
    P.detail(land, lin(0, 700, 0, 860, [[0, '#7abc7a'], [1, '#68a86c']]));
    const r = rng(41);
    for (let x = 20; x < span; x += 40 + r() * 40) P.detail(ell(x, nearY(x) + 6, 26, 8), rgba(MOSS[1], 0.6));
  }, { out: '#7a6670', lw: 0 });
}
// one near-row tree trunk with its moss curtain hooks (index.js sways the curtains), round its foot
export function nearTrunkPiece(k, blue) {
  return piece(`wd:back:neartrunk:${k}:${blue.toFixed(1)}`, [-110, -470, 110, 200], (P) => {
    const pal = tint(LEAF, blue);
    P.detail(poly(cr([[-30, 200], [-22, -10], [-18, -360], [18, -360], [22, -10], [32, 200]], true, 4)), lin(-22, 0, 22, 0, [[0, '#a08676'], [1, '#76605a']]));
    P.detail(poly(cr([[-20, -260], [20, -290], [20, -230], [-20, -200]], true, 4)), rgba(MOSS[2], 0.8));
    for (const [dx, dy] of [[-40, -400], [30, -410], [0, -380]]) P.detail(lump(dx, dy, 50, 34, 8, k * 5 + dx), pal[3]);
  }, { out: '#7a6670', lw: 0 });
}
export function fernPiece(k) {
  return piece(`wd:back:fern:${k}`, [-40, -60, 40, 4], (P) => {
    const r = rng(k + 3);
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + (i - 2) * 0.42;
      const len = 34 + r() * 18;
      const tip = [Math.cos(a) * len, Math.sin(a) * len];
      P.stroke(cr([[0, 0], [tip[0] * 0.5, tip[1] * 0.6], tip], false, 4), i % 2 ? '#6aac6a' : '#5a9c62', 2);
      for (let j = 1; j < 7; j++) {
        const u = j / 7;
        const px = tip[0] * u;
        const py = tip[1] * u * 0.95;
        for (const sd of [-1, 1]) P.detail(ell(px + sd * 5 * (1 - u * 0.5), py + 2, 5 * (1 - u * 0.5), 2, a + sd * 0.8), i % 2 ? '#7cbc78' : '#6aae6c');
      }
    }
  }, { out: '#7a6670', lw: 0 });
}

export function drawWoodsBack(ctx, cam, width, height, time, map, L) {
  SPAN = { far: Math.ceil(L.WIDTH * LAYERS.far + 1300), mid: Math.ceil(L.WIDTH * LAYERS.mid + 1300), near: Math.ceil(L.WIDTH * LAYERS.near + 1300) };
  const night = map.night ?? 0;
  const camBottom = Math.max(0, (map.height ?? L.GY + 40) - height);
  // pinned to the floor's height: where the floor's top shows on screen, the far woods sit behind it
  const dyOf = (f) => (L.GY - 760) - cam.y + (cam.y - camBottom) * (1 - f) * 0.4;
  // the sky through the leaves: green-gold light by day, a blue dusk at night; sunbeams shimmering
  const sky = ctx.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, mixHex('#bfe4c8', '#3a4a7a', night * 0.85));
  sky.addColorStop(0.6, mixHex('#e8f6dc', '#5a5a92', night * 0.8));
  sky.addColorStop(1, mixHex('#f6fbe8', '#8a7ab0', night * 0.7));
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);
  if (night < 0.9) for (let i = 0; i < 6; i++) {
    const bx = ((i * 380 - cam.x * 0.03) % (width + 400) + width + 400) % (width + 400) - 200;
    ctx.save();
    ctx.globalAlpha = (0.09 + 0.05 * Math.sin(time * 0.6 + i * 1.7)) * (1 - night);
    ctx.fillStyle = '#fff8d0';
    ctx.beginPath();
    ctx.moveTo(bx, 0);
    ctx.lineTo(bx + 80, 0);
    ctx.lineTo(bx - 120, height);
    ctx.lineTo(bx - 240, height);
    ctx.fill();
    ctx.restore();
  }
  const layer = (f, pc) => {
    ctx.save();
    ctx.translate(-cam.x * f, dyOf(f));
    both(ctx, pc);
    ctx.restore();
  };
  layer(LAYERS.far, farPiece());
  {
    const ox = -cam.x * LAYERS.far;
    const dy = dyOf(LAYERS.far);
    // the Glade's blue glow breathing; the manor's windows lit at dusk
    const gx = SPAN.far * 0.86;
    glow(ctx, gx + ox, farY(gx) - 40 + dy, 130, '#bcdcff', 0.35 + 0.15 * Math.sin(time * 0.7));
    const mx = MANOR(SPAN.far);
    if (night > 0.05) for (const dx of [-12, 0, 12]) glow(ctx, mx + dx + ox, farY(mx) - HILL - 18 + dy, 5, '#ffe6a6', 0.85 * night);
  }
  layer(LAYERS.mid, midPiece());
  {
    const f = LAYERS.mid;
    const ox = -cam.x * f;
    const dy = dyOf(f);
    for (let i = 0; i < SPAN.mid / 150; i++) {
      const tx0 = 60 + i * 150 + ((i * 53) % 40);
      const tx = tx0 + ox;
      if (tx < -90 || tx > width + 90) continue;
      ctx.save();
      ctx.translate(tx, midY(tx0) + dy);
      const u = time * 0.5 + i;
      ctx.transform(1 + 0.012 * Math.sin(u), 0, 0.016 * Math.sin(u * 0.7), 1 + 0.01 * Math.sin(u + 0.5), 0, 0);
      both(ctx, midTreePiece(i % 4, Math.round(blueAt(tx0, SPAN.mid) * 5) / 5));
      ctx.restore();
      // a leaf drifting down from it now and then
      const a = (time * 0.09 + i * 0.29) % 1;
      if (a < 0.3) {
        const k = a / 0.3;
        ctx.fillStyle = i % 3 ? '#a8d890' : '#f0c878';
        ctx.beginPath();
        ctx.ellipse(tx + 20 + Math.sin(k * 8 + i) * 10, midY(tx0) + dy - 170 + k * 160, 2.4, 1.4, k * 6, 0, TAU);
        ctx.fill();
      }
    }
  }
  layer(LAYERS.near, nearPiece());
  {
    const f = LAYERS.near;
    const ox = -cam.x * f;
    const dy = dyOf(f);
    for (let i = 0; i < SPAN.near / 260; i++) {
      const tx0 = 120 + i * 260 + ((i * 71) % 60);
      const tx = tx0 + ox;
      if (tx < -90 || tx > width + 90) continue;
      const ty = nearY(tx0) + dy;
      ctx.save();
      ctx.translate(tx, ty);
      both(ctx, nearTrunkPiece(i % 3, Math.round(blueAt(tx0, SPAN.near) * 5) / 5));
      // the moss curtains hanging off it, swaying
      ctx.strokeStyle = 'rgba(122,186,104,0.75)';
      ctx.lineWidth = 2.4;
      ctx.lineCap = 'round';
      for (let k = 0; k < 6; k++) {
        const hx = -34 + k * 13;
        const len = 50 + ((k * 37 + i * 11) % 40);
        const sw = Math.sin(time * 0.8 + k * 0.7 + i) * 5;
        ctx.beginPath();
        ctx.moveTo(hx, -380);
        ctx.quadraticCurveTo(hx + sw * 0.4, -380 + len * 0.5, hx + sw, -380 + len);
        ctx.stroke();
      }
      ctx.restore();
    }
    // fireflies at night, drifting among the near trunks
    if (night > 0.05) for (let i = 0; i < 26; i++) {
      const fx = ((i * 211 + Math.sin(time * 0.3 + i) * 40) % (width + 40)) - 20;
      const fy = nearY(fx - ox) + dy - 60 - ((i * 37) % 200) + Math.sin(time * 0.7 + i * 2) * 14;
      glow(ctx, fx, fy, 6, '#f6ffb0', night * (0.5 + 0.5 * Math.sin(time * 2 + i)));
    }
  }
  // the roof of leaves overhead, along the view's top, a vine or two hanging and swaying off each clump
  {
    const f = 0.32;
    const ox = -cam.x * f;
    // (hung from just above the view's top edge, wherever you are: always overhead)
    const top = -34;
    const step = 260;
    const first = Math.floor(-ox / step) - 1;
    for (let i = first; i < first + width / step + 3; i++) {
      const x = i * step + ox;
      ctx.save();
      ctx.translate(x, top + Math.sin(time * 0.5 + i) * 2);
      both(ctx, roofPiece(((i % 3) + 3) % 3));
      ctx.strokeStyle = 'rgba(104,170,110,0.85)';
      ctx.lineWidth = 2.2;
      ctx.lineCap = 'round';
      for (let k = 0; k < 4; k++) {
        const vx = -100 + k * 64 + ((i * 13) % 20);
        const len = 40 + ((k * 31 + i * 17) % 70);
        const sw = Math.sin(time * 0.8 + k + i) * 6;
        ctx.beginPath();
        ctx.moveTo(vx, 40);
        ctx.quadraticCurveTo(vx + sw * 0.4, 40 + len * 0.5, vx + sw, 40 + len);
        ctx.stroke();
      }
      ctx.restore();
    }
  }
  // the ferns right behind the floor, swaying, droplets falling off the fronds
  {
    const f = LAYERS.ferns;
    const ox = -cam.x * f;
    const dy = dyOf(f) + 8;
    const step = 64;
    const first = Math.floor(-ox / step) - 1;
    for (let i = first; i < first + width / step + 3; i++) {
      const x = i * step + ox + ((i * 31) % 20);
      const y = 752 + dy;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(Math.sin(time * 0.9 + i * 0.8) * 0.04);
      both(ctx, fernPiece(((i % 4) + 4) % 4));
      ctx.restore();
      const d = (time * 0.3 + ((i * 0.37) % 1)) % 1.6;
      if (d < 0.5) {
        ctx.fillStyle = 'rgba(214,238,255,0.85)';
        ctx.beginPath();
        ctx.ellipse(x + 18, y - 30 + d * d * 120, 1.3, 2, 0, 0, TAU);
        ctx.fill();
      }
    }
  }
}
