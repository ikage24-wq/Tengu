// The Crystal Cave's far view (index.js drawCaveBack; layout.js BACK lists it for the checks): the cavern going back
// into the dark behind the floors, four layers at their own depths, each with life, all drawn new for this cave:
//   deep  the dark blue-violet distance; far crystal beds glittering like a night sky underground, a slow glow
//         breathing through it; the crack's warm daylight and the sunbeam's light falling faintly on the air
//   far   the far grotto: tall pale rock pillars, curtains of crystal hanging from its far roof, a far underground
//         waterfall pouring into mist
//   back  the back wall: rock buttresses veined with crystal, light running along the veins; glowcaps and a few far
//         ledges
//   near  the near rock just behind the floors: stalactites off its roof, crystal clusters on its floor, drips falling
// The cave is tall, so each layer is as tall as it needs to be for its depth: up by the roof you see the far roofs, down
// by the lake the far floors, and as you climb or drop each layer moves by its depth. In Chapter 10 (the light gone)
// it's all darker.
import { TAU, poly, ell, lin, rgba, mixHex, piece, drawPiece } from '../bossart/kit.js';
import { rng } from '../sproutvillage/ground.js';
import { curve } from '../windycanyon/pieces.js';
import { CRYS, AMETH, SUN } from './pieces.js';

const LAYERS = { far: 0.06, back: 0.14, near: 0.28 };
const both = (ctx, pc) => {
  drawPiece(ctx, pc, 'line');
  drawPiece(ctx, pc, 'fill');
};
// (a positive remainder: tiles left of the start have negative numbers)
const pmod = (a, n) => ((a % n) + n) % n;
function glow(ctx, x, y, r, c, a) {
  if (a <= 0.005 || r <= 0.5) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, rgba(c, a));
  g.addColorStop(1, rgba(c, 0));
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}
function twinkle(ctx, x, y, r, a, c = '#fffef4') {
  if (a <= 0.01 || r <= 0.2) return;
  ctx.fillStyle = rgba(c, a);
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x + r * 0.2, y - r * 0.2, x + r, y);
  ctx.quadraticCurveTo(x + r * 0.2, y + r * 0.2, x, y + r);
  ctx.quadraticCurveTo(x - r * 0.2, y + r * 0.2, x - r, y);
  ctx.quadraticCurveTo(x - r * 0.2, y - r * 0.2, x, y - r);
  ctx.fill();
}
// A hazy crystal (no ink, sits back): a six-sided shard from (x, y) `h` long, `w` wide, its end a round nose; `s` -1
// hangs it.
function haze(P, x, y, h, w, lean, c0, c1, s = 1, o = {}) {
  const tx = x + lean * h;
  const pts = [[x - w / 2, y + 2 * s], [x + lean * h * 0.7 - w * 0.42, y - h * 0.72 * s], [tx - w * 0.2, y - h * 0.95 * s], [tx, y - h * s], [tx + w * 0.2, y - h * 0.95 * s], [x + lean * h * 0.7 + w * 0.42, y - h * 0.72 * s], [x + w / 2, y + 2 * s]];
  const body = curve(pts);
  P.detail(body, lin(x - w / 2, 0, x + w / 2, 0, [[0, c0], [1, c1]]), o);
  P.detail(poly([[x - w * 0.36, y], [tx - w * 0.14, y - h * 0.9 * s], [tx - w * 0.02, y - h * 0.9 * s], [x - w * 0.04, y]]), rgba('#ffffff', 0.22), { clip: body });
  return [tx, y - h * s];
}

// ---------- the far grotto: pillars, crystal curtains, a waterfall ----------
const FAR_TILE = 760;
const FAR = [0, 1].map((k) => {
  const r = rng(k * 11 + 5);
  const pillars = [];
  const fall = k === 1 ? { x: FAR_TILE * 0.5 } : null;
  for (let x = 140 + r() * 120; x < FAR_TILE - 100; x += 420 + r() * 160) if (!fall || Math.abs(x - fall.x) > 110) pillars.push({ x, w: 40 + r() * 30, waist: 0.5 + r() * 0.2, at: 0.4 + r() * 0.3 });
  const glints = [];
  for (let q = 0; q < 5; q++) glints.push([60 + r() * (FAR_TILE - 120), 30 + r() * 30, 2 + r() * 3]);
  return { pillars, fall, glints };
});
// `h` the layer's height (its floor line), rounded so few pieces are made
function farPiece(k, h) {
  return piece(`cc:back:far:${k}:${h}`, [-120, -80, FAR_TILE + 120, h + 160], (P) => {
    const r = rng(k * 7 + 3);
    const T = FAR[k];
    // the far roof's curtains of crystal: rows of thin hazy shards hanging from it
    const roof = [];
    for (let x = -120; x <= FAR_TILE + 120; x += 30) roof.push([x, 40 + Math.sin(x * 0.012 + k) * 16]);
    const roofShape = poly([[-120, -80], [FAR_TILE + 120, -80], ...roof.slice().reverse()]);
    P.detail(roofShape, lin(0, -80, 0, 60, [[0, '#2a2450'], [1, '#3a3268']]));
    for (let x = -100 + r() * 30; x < FAR_TILE + 100; x += 18 + r() * 22) {
      const y = 40 + Math.sin(x * 0.012 + k) * 16 - 2;
      haze(P, x, y, 20 + r() * 50, 6 + r() * 5, (r() - 0.5) * 0.12, '#8ea8d8', '#6a7ab4', -1);
    }
    // the far floor: a low hazy shore with crystal beds, rising into mounds
    const floor = [];
    for (let x = -120; x <= FAR_TILE + 120; x += 30) floor.push([x, h - 40 - Math.sin(x * 0.009 + k * 2) * 18 - Math.sin(x * 0.031) * 5]);
    const floorShape = poly([...floor, [FAR_TILE + 120, h + 160], [-120, h + 160]]);
    P.detail(floorShape, lin(0, h - 70, 0, h + 80, [[0, '#3a3470'], [1, '#2a2654']]));
    for (let x = -100 + r() * 50; x < FAR_TILE + 100; x += 40 + r() * 50) {
      const y = h - 40 - Math.sin(x * 0.009 + k * 2) * 18 - Math.sin(x * 0.031) * 5 + 4;
      haze(P, x, y, 16 + r() * 30, 8 + r() * 6, (r() - 0.5) * 0.3, '#9a8ed8', '#7262b0');
    }
    // the pillars, roof to floor: wide where they meet the roof and the floor, a soft waist
    for (const p of T.pillars) {
      const top = -40;
      const bot = h + 40;
      const wy = top + (bot - top) * p.at;
      const pts = [[p.x - p.w * 1.6, top], [p.x - p.w * 0.7, top + 90], [p.x - p.w * p.waist, wy], [p.x - p.w * 0.7, bot - 110], [p.x - p.w * 1.7, bot], [p.x + p.w * 1.7, bot], [p.x + p.w * 0.7, bot - 110], [p.x + p.w * p.waist, wy], [p.x + p.w * 0.7, top + 90], [p.x + p.w * 1.6, top]];
      const col = curve(pts);
      P.detail(col, lin(p.x - p.w, 0, p.x + p.w, 0, [[0, '#5a5294'], [0.45, '#4a4282'], [1, '#342e64']]));
      // soft ridges down it, a pale lit edge
      for (const dx of [-0.35, 0.1, 0.5]) P.band(col, [[p.x + p.w * dx * 1.2, top + 30], [p.x + p.w * dx * p.waist, wy], [p.x + p.w * dx * 1.2, bot - 30]], 2.2, rgba('#2a2454', 0.35), { blur: 1.5 });
      P.band(col, [[p.x - p.w * 0.6, top + 80], [p.x - p.w * p.waist * 0.8, wy], [p.x - p.w * 0.6, bot - 90]], 3, rgba('#8a82c4', 0.35), { blur: 2 });
      // its haze, thicker low down
      P.detail(col, lin(0, top, 0, bot, [[0, rgba('#3a3268', 0.1)], [1, rgba('#3a3268', 0.35)]]));
    }
    // the waterfall's notch in the far roof, tile 1 (the water itself pours each frame, from the roof to its pool)
    if (T.fall) {
      const { x } = T.fall;
      const ry = 40 + Math.sin(x * 0.012 + k) * 16;
      P.detail(curve([[x - 40, ry - 30], [x - 30, ry + 6], [x - 16, ry + 14], [x + 16, ry + 14], [x + 30, ry + 6], [x + 40, ry - 30]]), '#463e7a');
      P.detail(ell(x, ry + 8, 18, 5), rgba('#a8d0f4', 0.5));
      // its pool in the far floor
      const fy = h - 40 - Math.sin(x * 0.009 + k * 2) * 18 - Math.sin(x * 0.031) * 5 + 6;
      P.detail(ell(x, fy, 70, 9), lin(0, fy - 9, 0, fy + 9, [[0, '#7aa8d4'], [1, '#4a6aa4']]));
    }
  }, { out: '#2a2454', lw: 1 });
}

// ---------- the back wall: buttresses veined with crystal, far ledges ----------
const BACK_TILE = 640;
const BACKS = [0, 1, 2].map((k) => {
  const r = rng(k * 19 + 2);
  const butts = [{ x: 140 + r() * (BACK_TILE - 280), w: 74 + r() * 40, lean: (r() - 0.5) * 0.04 }];
  const knobs = [];
  for (let q = 0; q < 2; q++) knobs.push({ side: q ? 1 : -1, u: 0.28 + q * 0.3 + r() * 0.14, w: 22 + r() * 12 });
  return { butts, knobs };
});
// a buttress's west (-1) or east (1) edge at y
const edgeOf = (b, side, y, h) => b.x + side * (b.w / 2 + (side < 0 ? Math.sin(y * 0.01) : Math.sin(y * 0.013)) * 8) + b.lean * (h - y);
// the veins in a buttress (relative to its middle), so the life can run light along them
const veinsOf = (b, h, k, i) => {
  const r = rng(k * 31 + i * 7 + 1);
  const out = [];
  for (let v = 0; v < 3; v++) {
    const pts = [];
    let x = (r() - 0.5) * b.w * 0.4;
    const y0 = h * (0.12 + v * 0.3 + r() * 0.16);
    for (let q = 0; q < 5; q++) {
      const y = y0 - q * (30 + r() * 12);
      x = Math.max(-b.w * 0.36, Math.min(b.w * 0.36, x + (r() - 0.5) * 22));
      pts.push([b.x + x + b.lean * (h - y), y]);
    }
    out.push(pts);
  }
  return out;
};
function backPiece(k, h) {
  return piece(`cc:back:back:${k}:${h}`, [-140, -80, BACK_TILE + 140, h + 140], (P) => {
    const r = rng(k * 5 + 9);
    const T = BACKS[k];
    T.butts.forEach((b, i) => {
      const top = -60;
      const bot = h + 60;
      const sway = (y) => b.lean * (h - y);
      const pts = [];
      for (let y = top; y <= bot; y += 70) pts.push([edgeOf(b, -1, y, h), y]);
      for (let y = bot; y >= top; y -= 70) pts.push([edgeOf(b, 1, y, h), y]);
      const body = curve(pts);
      P.detail(body, lin(b.x - b.w / 2, 0, b.x + b.w / 2, 0, [[0, '#5a5090'], [0.4, '#4a4280'], [1, '#2e2a5a']]));
      // knobbly rock bands across it
      for (let y = top + 40 + r() * 40; y < bot; y += 70 + r() * 60) P.band(body, [[b.x - b.w / 2 + sway(y), y], [b.x + sway(y), y + 6 + r() * 4], [b.x + b.w / 2 + sway(y), y]], 2, rgba('#2a2454', 0.4), { blur: 1 });
      P.band(body, [[b.x - b.w * 0.36 + sway(top), top], [b.x - b.w * 0.36 + sway(bot), bot]], 4, rgba('#8a80c0', 0.3), { blur: 2.4 });
      // its crystal veins (light runs along them each frame)
      for (const v of veinsOf(b, h, k, i)) {
        P.band(body, v, 5, rgba(CRYS[3], 0.25), { blur: 2 });
        P.band(body, v, 1.6, rgba(CRYS[2], 0.7), { blur: 0.4 });
      }
      // rock knobs on its sides, glowcaps on them (they glow each frame)
      for (const n of T.knobs) {
        const y = h * n.u;
        const ex = edgeOf(b, n.side, y, h) - n.side * 8;
        const s = n.side;
        P.detail(curve([[ex, y - 6], [ex + s * n.w * 0.6, y - 2], [ex + s * n.w, y + 3], [ex + s * n.w * 0.7, y + 12], [ex + s * n.w * 0.2, y + 18], [ex - s * 4, y + 20]]), lin(0, y - 6, 0, y + 20, [[0, '#5e5698'], [1, '#3a3470']]));
        P.stroke([[ex + s * 4, y - 3], [ex + s * n.w * 0.6, y - 1], [ex + s * (n.w - 3), y + 3]], rgba('#9a90d4', 0.5), 2);
      }
      // a few crystals at its foot, hazy
      for (let q = 0; q < 3; q++) haze(P, b.x + (q - 1) * b.w * 0.34 + sway(h), h + 6, 18 + r() * 22, 8 + r() * 5, (q - 1) * 0.16, q % 2 ? '#b8a8ec' : '#94bce8', q % 2 ? '#7c68c0' : '#5c84c0');
    });
  }, { out: '#2a2454', lw: 1 });
}

// ---------- the near rock: stalactites off its roof, clusters on its floor ----------
const NEAR_TILE = 570;
const NEARS = [0, 1, 2].map((k) => {
  const r = rng(k * 23 + 4);
  const stals = [];
  for (let x = 20 + r() * 40; x < NEAR_TILE - 20; x += 60 + r() * 90) stals.push({ x, l: 50 + r() * 90, w: 18 + r() * 16 });
  const clumps = [];
  for (let x = 40 + r() * 60; x < NEAR_TILE - 40; x += 140 + r() * 120) clumps.push({ x, n: 3 + Math.floor(r() * 3), tone: r() < 0.5 ? 'cyan' : 'lilac' });
  return { stals, clumps };
});
const nearRoof = (x) => 60 + Math.sin(x * 0.014) * 14;
const nearFloor = (x, h) => h - 30 - Math.sin(x * 0.011 + 1) * 14;
function nearPiece(k, h) {
  return piece(`cc:back:near:${k}:${h}`, [-120, -80, NEAR_TILE + 120, h + 140], (P) => {
    const r = rng(k * 13 + 6);
    const T = NEARS[k];
    // the near roof and its stalactites
    const roof = [];
    for (let x = -120; x <= NEAR_TILE + 120; x += 24) roof.push([x, nearRoof(x)]);
    const roofShape = curve([[-120, -80], [NEAR_TILE + 120, -80], ...roof.slice().reverse()]);
    P.detail(roofShape, lin(0, -80, 0, 80, [[0, '#3a3270'], [1, '#544a8c']]));
    for (const s of T.stals) {
      const y = nearRoof(s.x) - 4;
      const pts = [[s.x - s.w / 2, y], [s.x - s.w * 0.3, y + s.l * 0.5], [s.x - 4, y + s.l - 4], [s.x, y + s.l], [s.x + 4, y + s.l - 4], [s.x + s.w * 0.3, y + s.l * 0.5], [s.x + s.w / 2, y]];
      const st = curve(pts);
      P.detail(st, lin(s.x - s.w / 2, 0, s.x + s.w / 2, 0, [[0, '#6e64a8'], [0.5, '#5a5294'], [1, '#3e3670']]));
      P.band(st, [[s.x - s.w * 0.25, y + 4], [s.x - 2, y + s.l - 8]], 2, rgba('#a69ce0', 0.5), { blur: 0.6 });
      P.band(st, [[s.x - s.w * 0.45, y + 10], [s.x, y + 16], [s.x + s.w * 0.45, y + 10]], 1.6, rgba('#2e2858', 0.4), { blur: 0.8 });
    }
    // the near floor and its crystal clumps
    const floor = [];
    for (let x = -120; x <= NEAR_TILE + 120; x += 24) floor.push([x, nearFloor(x, h)]);
    const floorShape = curve([...floor, [NEAR_TILE + 120, h + 140], [-120, h + 140]]);
    P.detail(floorShape, lin(0, h - 60, 0, h + 80, [[0, '#544a8c'], [1, '#342e64']]));
    P.band(floorShape, floor, 2.4, rgba('#9a90d4', 0.4), { blur: 1 });
    for (const c of T.clumps) {
      const y = nearFloor(c.x, h) + 6;
      const C = c.tone === 'cyan' ? CRYS : AMETH;
      for (let q = 0; q < c.n; q++) {
        const u = q - (c.n - 1) / 2;
        haze(P, c.x + u * 11, y, 26 + r() * 30 - Math.abs(u) * 8, 11 + r() * 5, u * 0.14, mixHex(C[2], '#4a4282', 0.35), mixHex(C[4], '#2e2a5a', 0.35));
      }
    }
  }, { out: '#2a2454', lw: 1 });
}
const clumpTips = (k, h) => NEARS[k].clumps.map((c) => [c.x, nearFloor(c.x, h) - 24]);

// how deep you are, and the deep's colour by it (darker up by the roof, bluer down by the lake)
const DEEP = [
  ['#18142e', '#221c42', '#2c2452'],
  ['#1e1a40', '#2a2456', '#2e2c60'],
  ['#1c2242', '#22305a', '#2a4068'],
];
const DARKEN = '#0c0a1c';
function deepAt(c, k) {
  const a = c < 0.5 ? DEEP[0][k] : DEEP[1][k];
  const b = c < 0.5 ? DEEP[1][k] : DEEP[2][k];
  return mixHex(a, b, c < 0.5 ? c * 2 : (c - 0.5) * 2);
}
// the far crystal beds: tiny glints scattered over the deep, each on its own beat
const BEDS = [];
{
  const r = rng(81);
  for (let i = 0; i < 240; i++) BEDS.push({ x: r(), y: r(), per: 1.6 + r() * 2.6, off: r() * 6, s: 0.6 + r() * 1.2, c: r() < 0.5 ? '#9ad8ff' : r() < 0.6 ? '#d4b8ff' : '#ffc8e8' });
}

// A soft band of light along a line (a beam's glow on the air): one smooth fall-off across it, the same round fall-off
// at both ends (a stadium of light), so no stripes and no rings.
const FALL = [[0, 1], [0.2, 0.82], [0.4, 0.5], [0.6, 0.22], [0.8, 0.06], [1, 0]];
export function airGlow(ctx, ax, ay, bx, by, W, c, a) {
  const len = Math.hypot(bx - ax, by - ay);
  ctx.save();
  ctx.translate(ax, ay);
  ctx.rotate(Math.atan2(by - ay, bx - ax));
  const g = ctx.createLinearGradient(0, -W, 0, W);
  for (let i = FALL.length - 1; i > 0; i--) g.addColorStop(0.5 - FALL[i][0] / 2, rgba(c, a * FALL[i][1]));
  for (const [u, f] of FALL) g.addColorStop(0.5 + u / 2, rgba(c, a * f));
  ctx.fillStyle = g;
  ctx.fillRect(0, -W, len, W * 2);
  for (const [x, a0] of [[0, Math.PI / 2], [len, -Math.PI / 2]]) {
    const r = ctx.createRadialGradient(x, 0, 0, x, 0, W);
    for (const [u, f] of FALL) r.addColorStop(u, rgba(c, a * f));
    ctx.fillStyle = r;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.arc(x, 0, W, a0, a0 + Math.PI);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}
export function drawCaveFar(ctx, cam, width, height, time, map, L) {
  const night = Math.max(0, Math.min(1, ((map.night ?? 0) - 0.15) / 0.5));
  const dark = map.spDark ? 1 : 0;
  const light = dark ? 0 : 1 - night * 0.6;
  const camBottom = Math.max(1, (map.height ?? L.GY + 40) - height);
  const c = Math.max(0, Math.min(1, cam.y / camBottom));
  // ---- the deep ----
  const g = ctx.createLinearGradient(0, 0, 0, height);
  g.addColorStop(0, deepAt(c, 0));
  g.addColorStop(0.55, deepAt(c, 1));
  g.addColorStop(1, deepAt(c, 2));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, width, height);
  // a slow glow breathing through it
  glow(ctx, width * 0.3, height * 0.55, Math.max(width, height) * 0.55, '#6a58b0', 0.12 + 0.04 * Math.sin(time * 0.3));
  // slow mist lying across the deep at a few heights
  for (let q = 0; q < 3; q++) {
    const y = pmod(q * 0.37 * height + height * 0.2 - cam.y * 0.03, height * 1.2) - height * 0.1;
    const mg = ctx.createLinearGradient(0, y - 60, 0, y + 60);
    mg.addColorStop(0, rgba('#5a4c9a', 0));
    mg.addColorStop(0.5, rgba('#5a4c9a', 0.16 + 0.04 * Math.sin(time * 0.25 + q)));
    mg.addColorStop(1, rgba('#5a4c9a', 0));
    ctx.fillStyle = mg;
    ctx.fillRect(0, y - 60, width, 120);
  }
  // the far crystal beds glittering
  for (const b of BEDS) {
    const x = ((b.x * (width + 200) - cam.x * 0.02) % (width + 200) + width + 200) % (width + 200) - 100;
    const y = b.y * height;
    const u = ((time + b.off) % b.per) / b.per;
    ctx.fillStyle = rgba(b.c, 0.35);
    ctx.beginPath();
    ctx.arc(x, y, b.s * 0.7, 0, TAU);
    ctx.fill();
    if (u < 0.3) twinkle(ctx, x, y, b.s * 2.6 * Math.sin((u / 0.3) * Math.PI), 0.85, b.c);
  }
  // the crack's warm daylight on the air up by the roof, and the beam's light falling faintly on it
  if (light > 0.01 && L.CRACK) {
    const cx = (L.CRACK.x0 + L.CRACK.x1) / 2 - cam.x;
    const cy = L.ROOF - cam.y;
    glow(ctx, cx, cy, 420, mixHex(SUN[2], '#9aa8e8', night), 0.1 * light);
  }
  if (light > 0.01 && L.BEAM) {
    const c = mixHex(SUN[1], '#c8d4ff', night);
    for (const s of L.BEAM.segs) airGlow(ctx, s.a[0] - cam.x, s.a[1] - cam.y, s.b[0] - cam.x, s.b[1] - cam.y, 150, c, 0.1 * light);
  }
  // each layer: its own height (its floor line) so up by the roof you see its roof and down by the lake its floor
  const hOf = (f) => Math.round((height + camBottom * f) / 20) * 20;
  // ---- the far grotto ----
  {
    const f = LAYERS.far;
    const h = hOf(f);
    const ox = -cam.x * f;
    const oy = -cam.y * f;
    const first = Math.floor(-ox / FAR_TILE) - 1;
    for (let i = first; i < first + width / FAR_TILE + 3; i++) {
      const k = ((i % 2) + 2) % 2;
      ctx.save();
      ctx.translate(i * FAR_TILE + ox, oy);
      both(ctx, farPiece(k, h));
      const T = FAR[k];
      // the curtains' crystals glinting
      for (const [q, [gx, gd, per]] of T.glints.entries()) {
        const gy = 40 + Math.sin(gx * 0.012 + k) * 16 + gd;
        if (gy + oy < -10) continue;
        const u = pmod(time + q * 1.3 + i * 0.7, per + 1.5) / (per + 1.5);
        if (u < 0.2) twinkle(ctx, gx, gy, 2.6 * Math.sin((u / 0.2) * Math.PI), 0.8, '#e8f4ff');
      }
      // the waterfall pouring from the far roof, streaks running down it, mist breathing at its foot
      if (T.fall) {
        // (a soft sheet of water, brightest down its middle, its edges wavering; streaks of white falling down it;
        // spray and mist where it lands)
        const { x } = T.fall;
        const top = 40 + Math.sin(x * 0.012 + k) * 16 + 8;
        const fy = h - 40 - Math.sin(x * 0.009 + k * 2) * 18 - Math.sin(x * 0.031) * 5 + 4;
        const vy0 = Math.max(top, -oy - 20);
        const vy1 = Math.min(fy, -oy + height + 20);
        if (vy1 > vy0) {
          const wg = ctx.createLinearGradient(x - 22, 0, x + 22, 0);
          wg.addColorStop(0, rgba('#8ab4e0', 0));
          wg.addColorStop(0.22, rgba('#a8d0f4', 0.34));
          wg.addColorStop(0.5, rgba('#d8ecff', 0.5));
          wg.addColorStop(0.78, rgba('#a8d0f4', 0.34));
          wg.addColorStop(1, rgba('#8ab4e0', 0));
          ctx.fillStyle = wg;
          ctx.beginPath();
          for (let y = vy0; y <= vy1; y += 20) ctx.lineTo(x - 22 + Math.sin(y * 0.04 + time * 2) * 2, y);
          for (let y = vy1; y >= vy0; y -= 20) ctx.lineTo(x + 22 + Math.sin(y * 0.05 + time * 2.4) * 2, y);
          ctx.closePath();
          ctx.fill();
          ctx.lineCap = 'round';
          for (let q = 0; q < 9; q++) {
            const len = fy - top;
            const u = pmod(time * 0.55 + q * 0.37, 1);
            const y0 = top + u * len;
            if (y0 + 60 < vy0 || y0 > vy1) continue;
            ctx.strokeStyle = rgba('#f4faff', 0.5 + (q % 3) * 0.1);
            ctx.lineWidth = 1.2 + (q % 2);
            ctx.beginPath();
            ctx.moveTo(x - 13 + q * 3.2, y0);
            ctx.lineTo(x - 13 + q * 3.2, Math.min(fy, y0 + 30 + (q % 3) * 14));
            ctx.stroke();
          }
        }
        for (let q = 0; q < 4; q++) {
          const u = pmod(time * 0.4 + q / 4, 1);
          glow(ctx, x + (q - 1.5) * 14 + Math.sin(time + q) * 4, fy - 4 - u * 34, 18 + u * 22, '#e4f2ff', 0.3 * Math.sin(u * Math.PI));
        }
      }
      ctx.restore();
    }
  }
  // ---- the back wall ----
  {
    const f = LAYERS.back;
    const h = hOf(f);
    const ox = -cam.x * f;
    const oy = -cam.y * f;
    const first = Math.floor(-ox / BACK_TILE) - 1;
    for (let i = first; i < first + width / BACK_TILE + 3; i++) {
      const k = ((i % 3) + 3) % 3;
      ctx.save();
      ctx.translate(i * BACK_TILE + ox, oy);
      both(ctx, backPiece(k, h));
      // light running up the veins, two beads at a time
      BACKS[k].butts.forEach((b, j) => {
        for (const [vi, v] of veinsOf(b, h, k, j).entries()) for (const lag of [0, 0.5]) {
          const u = pmod(time * 0.12 + vi * 0.5 + j * 0.3 + i * 0.17 + lag, 1);
          const seg = u * (v.length - 1);
          const a = v[Math.floor(seg)];
          const z = v[Math.min(v.length - 1, Math.floor(seg) + 1)];
          const t = seg - Math.floor(seg);
          const x = a[0] + (z[0] - a[0]) * t;
          const y = a[1] + (z[1] - a[1]) * t;
          if (y + oy < -20 || y + oy > height + 20) continue;
          glow(ctx, x, y, 16, CRYS[2], 0.45 * Math.sin(u * Math.PI));
          ctx.fillStyle = rgba(CRYS[0], 0.8 * Math.sin(u * Math.PI));
          ctx.beginPath();
          ctx.arc(x, y, 1.6, 0, TAU);
          ctx.fill();
        }
      });
      // glowcaps on the knobs, breathing
      const b0 = BACKS[k].butts[0];
      for (const [q, n] of BACKS[k].knobs.entries()) {
        const y = h * n.u - 1;
        const ex = edgeOf(b0, n.side, y, h) - n.side * 8;
        if (y + oy < -30 || y + oy > height + 30) continue;
        for (let p = 0; p < 3; p++) {
          const x = ex + n.side * (6 + p * n.w * 0.26);
          const b = 0.5 + 0.5 * Math.sin(time * 0.9 + p * 1.3 + q * 2 + i);
          glow(ctx, x, y - 3, 12 + b * 4, p % 2 ? '#f6a6cc' : '#7cd8f0', 0.35 + night * 0.2);
          ctx.fillStyle = p % 2 ? '#f6b6d4' : '#9ce4f6';
          ctx.beginPath();
          ctx.ellipse(x, y - 3, 2.6, 1.8, 0, Math.PI, TAU);
          ctx.fill();
        }
      }
      ctx.restore();
    }
  }
  // ---- the near rock ----
  {
    const f = LAYERS.near;
    const h = hOf(f);
    const ox = -cam.x * f;
    const oy = -cam.y * f;
    const first = Math.floor(-ox / NEAR_TILE) - 1;
    for (let i = first; i < first + width / NEAR_TILE + 3; i++) {
      const k = ((i % 3) + 3) % 3;
      ctx.save();
      ctx.translate(i * NEAR_TILE + ox, oy);
      both(ctx, nearPiece(k, h));
      // drips off its stalactites' tips, falling to its floor
      for (const [q, s] of NEARS[k].stals.entries()) {
        const per = 3.6 + ((q * 7 + k * 3) % 5);
        const cyc = pmod(time + q * 1.3 + i * 0.7, per);
        const tip = nearRoof(s.x) - 4 + s.l;
        if (tip + oy > height + 10 || tip + oy < -10) continue;
        if (cyc < 0.7) {
          ctx.fillStyle = rgba(CRYS[1], 0.7);
          ctx.beginPath();
          ctx.ellipse(s.x, tip + 1 + cyc * 1.4, 0.6 + cyc * 1.6, 0.8 + cyc * 2, 0, 0, TAU);
          ctx.fill();
        } else if (cyc < 2.2) {
          const t = cyc - 0.7;
          const y = tip + 640 * t * t * 0.5;
          if (y < nearFloor(s.x, h)) {
            ctx.fillStyle = rgba(CRYS[1], 0.7);
            ctx.beginPath();
            ctx.ellipse(s.x, y, 1.2, 2.2, 0, 0, TAU);
            ctx.fill();
          }
        }
      }
      // the clumps glinting
      for (const [q, [gx, gy]] of clumpTips(k, h).entries()) {
        const u = pmod(time + q * 1.1 + i * 0.9, 3) / 3;
        if (u < 0.25) twinkle(ctx, gx, gy, 3 * Math.sin((u / 0.25) * Math.PI), 0.85);
        glow(ctx, gx, gy + 10, 36, NEARS[k].clumps[q].tone === 'cyan' ? CRYS[2] : AMETH[2], 0.12 + night * 0.08);
      }
      ctx.restore();
    }
  }
  // in Chapter 10 the whole far cavern sinks into the dark (only its own crystals' faint light left)
  if (dark) {
    ctx.fillStyle = rgba(DARKEN, 0.42);
    ctx.fillRect(0, 0, width, height);
  }
}
