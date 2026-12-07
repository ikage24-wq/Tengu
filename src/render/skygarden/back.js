// The Mochi Garden's far view (index.js drawSkyBack; layout.js BACK lists it for the checks), drawn new for the
// floating garden: four layers at their own depths, each with life.
//   sky   open blue going warm at the bottom, the sun, round clouds drifting at their own speeds; at night a big soft
//         moon and stars
//   far   little floating islets far off, each with a thread of a waterfall shimmering; the Mochi Stadium on an islet
//         of its own (pennants fluttering); the Mochi Market's roofs far below through a gap in the clouds, its
//         lanterns lit at dusk
//   mid   the cloud sea below, rolling slowly; balloons rising out of it now and then
//   near  big soft clouds drifting by under the island
import { TAU, poly, ell, lin, rgba, mixHex, piece, drawPiece } from '../bossart/kit.js';
import { rng } from '../sproutvillage/ground.js';
import { curve, CLOUD, CLAY, GRASS, SAKURA } from './pieces.js';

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

// A little floating islet far off: grass cap, a clay cone under it, a tree or two, a thread of falls.
function islet(P, x, y, w, r, { tree = true, falls = false } = {}) {
  const d = w * (0.55 + r() * 0.25);
  const body = curve([[x - w / 2, y], [x - w * 0.2, y - 2], [x + w * 0.2, y - 2], [x + w / 2, y], [x + w * 0.3, y + d * 0.45], [x + w * 0.05, y + d], [x - w * 0.2, y + d * 0.5]]);
  P.detail(body, lin(0, y, 0, y + d, [[0, '#f4dccc'], [1, '#dcbcb4']]));
  P.detail(poly([[x - w / 2, y - 1], [x + w / 2, y - 1], [x + w / 2 - 2, y + 4], [x - w / 2 + 2, y + 4]]), '#cfe8c4');
  if (tree) {
    const tx = x + (r() - 0.5) * w * 0.5;
    P.detail(poly([[tx - 1.5, y], [tx + 1.5, y], [tx + 1, y - 10], [tx - 1, y - 10]]), '#d8b8a8');
    P.detail(ell(tx, y - 14, 8 + r() * 4, 7), '#bfe0b4');
    P.detail(ell(tx - 2, y - 17, 4, 3), rgba('#ffffff', 0.4));
  }
  if (falls) P.detail(poly([[x + w / 2 - 6, y + 1], [x + w / 2 - 2, y + 1], [x + w / 2 + 1, y + d * 1.6], [x + w / 2 - 5, y + d * 1.6]]), rgba('#e8f8ff', 0.8));
  return { x: x + w / 2 - 3.5, y, d };
}

// The far layer: islets across a long strip, the stadium's islet, the Market under its gap in the clouds.
let FALLS = [];
let PENNANTS = [];
let MARKET = [];
export function farPiece(span) {
  return piece(`sg:back:far:${span}`, [-200, 0, span + 200, 900], (P) => {
    const r = rng(53);
    FALLS = [];
    PENNANTS = [];
    MARKET = [];
    for (let x = 80; x < span; x += 240 + r() * 220) {
      const y = 260 + r() * 180;
      const f = islet(P, x, y, 40 + r() * 50, r, { tree: r() < 0.7, falls: r() < 0.5 });
      if (r() < 0.5) FALLS.push(f);
    }
    // the Mochi Stadium on its own islet (the races' home: the Market's stadium gate goes there)
    {
      const x = span * 0.62;
      const y = 300;
      islet(P, x, y, 150, r, { tree: false });
      const bowl = curve([[x - 56, y], [x - 50, y - 26], [x - 20, y - 34], [x + 20, y - 34], [x + 50, y - 26], [x + 56, y]]);
      P.detail(bowl, lin(0, y - 34, 0, y, [[0, '#fff4ec'], [1, '#f0d4d8']]));
      P.detail(poly([[x - 50, y - 25], [x + 50, y - 25], [x + 46, y - 21], [x - 46, y - 21]]), rgba(SAKURA[2], 0.7));
      for (let k = -2; k <= 2; k++) {
        P.detail(poly([[x + k * 22 - 0.8, y - 34], [x + k * 22 + 0.8, y - 34], [x + k * 22 + 0.8, y - 52], [x + k * 22 - 0.8, y - 52]]), '#d8c0c8');
        PENNANTS.push([x + k * 22, y - 52, k]);
      }
    }
    // the Mochi Market far below through a gap in the cloud sea: its roofs and awnings, tiny
    {
      const x = span * 0.18;
      const y = 720;
      P.detail(ell(x, y + 6, 150, 34), '#e6eef4');
      for (let k = 0; k < 9; k++) {
        const hx = x - 110 + k * 26 + r() * 6;
        const hw = 14 + r() * 8;
        const hh = 10 + r() * 10;
        P.detail(poly([[hx, y], [hx + hw, y], [hx + hw, y - hh], [hx, y - hh]]), ['#fff0e8', '#f8e4f0', '#eef4ff'][k % 3]);
        P.detail(poly([[hx - 2, y - hh], [hx + hw / 2, y - hh - 7], [hx + hw + 2, y - hh]]), ['#f6b4c8', '#b4d4f0', '#f8d49a'][k % 3]);
        MARKET.push([hx + hw / 2, y - hh / 2]);
      }
    }
  }, { out: '#d8c8d8', lw: 0.8 });
}
// The farthest: a far-off range of cumulus along the horizon, tiny islets floating among them and long thin streaks
// over them, so however high you climb the sky under you has shape (the islets and the cloud sea sink away below the
// view up there).
export function hazePiece(span) {
  return piece(`sg:back:haze:${span}`, [-170, -40, span + 170, 240], (P) => {
    const r = rng(77);
    // the range: heaped domes of every size, lit on top, lavender in their shade, fading into the haze below
    const range = new Path2D();
    range.addPath(poly([[-100, 150], [span + 100, 150], [span + 100, 240], [-100, 240]]));
    const domes = [];
    for (let x = -90; x < span + 100; ) {
      const big = r() < 0.3;
      const rr = big ? 46 + r() * 30 : 18 + r() * 20;
      domes.push([x + rr * 0.6, 150 - rr * (0.55 + r() * 0.35), rr]);
      x += rr * (0.8 + r() * 0.6);
    }
    for (const [x, y, rr] of domes) range.addPath(ell(x, y + rr * 0.4, rr, rr * 0.8));
    P.detail(range, lin(0, 40, 0, 220, [[0, '#fbf6fb'], [0.45, '#efe6f4'], [1, rgba('#e8def0', 0)]]));
    for (const [x, y, rr] of domes) {
      P.detail(ell(x - rr * 0.25, y + rr * 0.05, rr * 0.55, rr * 0.22), rgba('#ffffff', 0.85), { clip: range });
      P.detail(ell(x + rr * 0.2, y + rr * 0.95, rr * (0.6 + (rr % 7) / 20), rr * 0.2), rgba('#c4b4dc', 0.16), { clip: range });
    }
    // tiny islets afloat in front of it, a little tree on most
    for (let x = 40; x < span; x += 90 + r() * 110) {
      const y = 90 + r() * 110;
      const w = 14 + r() * 18;
      P.detail(curve([[x - w / 2, y], [x + w / 2, y], [x + w * 0.1, y + w * 0.75]]), '#e6c4c4');
      P.detail(ell(x, y - 0.5, w / 2, 2), '#cfe8c0');
      if (r() < 0.65) {
        const tx = x + (r() - 0.5) * w * 0.4;
        P.detail(poly([[tx - 0.8, y], [tx + 0.8, y], [tx + 0.6, y - 5], [tx - 0.6, y - 5]]), '#d4b4a4');
        P.detail(ell(tx, y - 7, 3.4 + r() * 1.6, 3), '#b8dca8');
      }
    }
    // long thin streaks drifting over it
    for (let x = 0; x < span; x += 90 + r() * 120) P.detail(ell(x, -20 + r() * 60, 50 + r() * 80, 2 + r() * 1.6), rgba('#ffffff', 0.55));
  }, { out: '#e0d4e0', lw: 0.6 });
}
// The cloud sea: a long rolling band of cloud tops.
export function seaPiece(span, k) {
  return piece(`sg:back:sea:${span}:${k}`, [-200, -60, span + 200, 500], (P) => {
    const r = rng(91 + k * 13);
    const path = new Path2D();
    path.addPath(poly([[-200, 30], [span + 200, 30], [span + 200, 500], [-200, 500]]));
    for (let x = -180; x < span + 200; x += 40 + r() * 50) path.addPath(ell(x, 26 + r() * 10, 40 + r() * 34, 22 + r() * 16));
    const c = k ? [CLOUD[0], CLOUD[2]] : ['#f2f6ff', '#dce4f6'];
    P.detail(path, lin(0, -40, 0, 200, [[0, c[0]], [1, c[1]]]));
    for (let x = -180; x < span + 200; x += 60 + r() * 60) P.detail(ell(x, 12 + r() * 10, 26 + r() * 18, 6), rgba('#ffffff', 0.6), { clip: path });
  }, { out: CLOUD[3], lw: 0.8 });
}
// A balloon far off (cream and pink), rising slowly out of the cloud sea.
function balloon(ctx, x, y, s, k, night) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = mixHex(k % 2 ? SAKURA[2] : '#ffe6a8', '#8a7aa8', night * 0.5);
  ctx.beginPath();
  ctx.ellipse(0, -14, 10, 12, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = rgba('#ffffff', 0.45);
  ctx.beginPath();
  ctx.ellipse(-3, -18, 3, 6, -0.3, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = rgba('#a88a7a', 0.7);
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(-5, -4);
  ctx.lineTo(-3, 3);
  ctx.moveTo(5, -4);
  ctx.lineTo(3, 3);
  ctx.stroke();
  ctx.fillStyle = '#d8aa7c';
  ctx.fillRect(-3.5, 3, 7, 4);
  ctx.restore();
}

export function drawSkyFar(ctx, cam, width, height, time, map, L) {
  const span = { far: Math.ceil(L.WIDTH * LAYERS.far + 1300), mid: Math.ceil(L.WIDTH * LAYERS.mid + 1300), near: Math.ceil(L.WIDTH * LAYERS.near + 1300) };
  const night = map.night ?? 0;
  const dusk = Math.max(0, Math.min(1, (map.dusk ?? 0) * 3 + night * 0.4));
  // (the far view climbs slower than the island: high up, the cloud sea sinks away below)
  const dyOf = (f) => (L.TOP - 760) - cam.y * (0.25 + f);
  const sky = ctx.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, mixHex('#8ccaf2', '#2c3468', night * 0.9));
  sky.addColorStop(0.6, mixHex('#cfe9f6', '#5a4c88', night * 0.85));
  sky.addColorStop(1, mixHex('#fff2e2', '#8a6a9a', night * 0.75));
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);
  if (night > 0.05) for (let i = 0; i < 56; i++) {
    const sx = (i * 197 + 40) % width;
    const sy = (i * 89) % (height * 0.7);
    ctx.fillStyle = `rgba(255,250,240,${night * (0.35 + 0.4 * Math.sin(time * 1.3 + i * 2.1))})`;
    ctx.beginPath();
    ctx.arc(sx, sy, i % 7 ? 1 : 1.6, 0, TAU);
    ctx.fill();
  }
  // the sun by day, a big soft moon at night
  {
    const sx = width * 0.8 - cam.x * 0.01;
    const sy = 70 - cam.y * 0.03 + 40;
    const moon = night > 0.5;
    glow(ctx, sx, sy, 110, moon ? '#e8e6ff' : '#fff6d8', 0.55 + 0.06 * Math.sin(time * 0.8));
    ctx.fillStyle = moon ? '#f6f2ff' : '#fff8dc';
    ctx.beginPath();
    ctx.arc(sx, sy, moon ? 26 : 28, 0, TAU);
    ctx.fill();
  }
  // round clouds drifting by, each at its own speed and height, breathing a little
  for (let i = 0; i < 6; i++) {
    const sp = width + 420;
    const cx = (((i * 330 + 90 - cam.x * 0.03 + time * (3 + i * 1.3)) % sp) + sp) % sp - 210;
    const breath = Math.sin(time * (0.7 + i * 0.11) + i * 1.7);
    const cy = 50 + ((i * 67) % 170) - cam.y * 0.04 + 30;
    const s = (0.7 + ((i * 37) % 10) / 18) * (1 + breath * 0.03);
    ctx.fillStyle = night > 0.5 ? 'rgba(200,196,232,0.45)' : 'rgba(255,252,250,0.9)';
    ctx.beginPath();
    for (const [dx, dy, rr] of [[-34, 4, 22], [0, -8, 30], [32, 2, 24]]) {
      ctx.moveTo(cx + dx * s + rr * s, cy + dy * s);
      ctx.arc(cx + dx * s, cy + dy * s, rr * s, 0, TAU);
    }
    // (a soft round underside, never a square-cornered base)
    ctx.moveTo(cx + 54 * s, cy + 8 * s);
    ctx.ellipse(cx, cy + 8 * s, 54 * s, 11 * s, 0, 0, TAU);
    ctx.fill();
  }
  // farthest: the haze of tiny islets and cloud streaks, low in every screen, drifting very slowly
  {
    ctx.save();
    const hspan = Math.ceil(L.WIDTH * 0.03 + width + 400);
    ctx.translate(-cam.x * 0.03 - 200 + Math.sin(time * 0.03) * 40, height * 0.42 - cam.y * 0.02);
    ctx.globalAlpha = 1 - night * 0.45;
    both(ctx, hazePiece(hspan + 400));
    ctx.restore();
  }
  // far: the islets, their falls shimmering, the stadium's pennants, the Market's lanterns
  {
    const f = LAYERS.far;
    ctx.save();
    ctx.translate(-cam.x * f, dyOf(f));
    ctx.globalAlpha = 1 - night * 0.3;
    both(ctx, farPiece(span.far));
    ctx.globalAlpha = 1;
    for (const [k, fl] of FALLS.entries()) {
      const u = (time * 0.6 + k * 0.37) % 1;
      ctx.fillStyle = rgba('#ffffff', 0.7);
      ctx.fillRect(fl.x - 1, fl.y + 2 + u * fl.d * 1.4, 2, 4);
    }
    for (const [x, y, k] of PENNANTS) {
      const fl = Math.sin(time * 4 + k) * 2;
      ctx.fillStyle = ['#ff9ab8', '#ffd86a', '#a8dcf8', '#c8f0a8', '#cab8f4'][(k + 2) % 5];
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + 9, y + 2.5 + fl * 0.3);
      ctx.lineTo(x, y + 5);
      ctx.fill();
    }
    if (dusk > 0.05) for (const [k, [x, y]] of MARKET.entries()) glow(ctx, x, y, 9, '#ffd28a', dusk * (0.5 + 0.2 * Math.sin(time * 2 + k)));
    ctx.restore();
  }
  // mid: the cloud sea, rolling (two bands sliding past each other), balloons rising out of it
  {
    const f = LAYERS.mid;
    const y = 560 + dyOf(f);
    for (const [k, slide] of [[0, 4], [1, -6]]) {
      ctx.save();
      const off = (time * slide) % 400;
      ctx.translate(-cam.x * f + off - 200, y + k * 40);
      ctx.globalAlpha = 1 - night * 0.35;
      both(ctx, seaPiece(span.mid + 400, k));
      ctx.restore();
    }
    for (let k = 0; k < 3; k++) {
      const per = 46 + k * 17;
      const u = ((time + k * 23) % per) / per;
      const bx = ((k * 420 + 160 - cam.x * f) % (width + 200) + width + 200) % (width + 200) - 100;
      balloon(ctx, bx + Math.sin(time * 0.4 + k) * 10, y + 30 - u * 340, 0.7 + k * 0.15, k, night);
    }
  }
}
