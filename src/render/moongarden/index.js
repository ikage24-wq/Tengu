// The Moonlit Garden (rebuilt 2026-11-28 for the manor's rework, from the player's OK'd concept;
// data/maps.js manor1, `painted: 'moongarden'`; its fountains, world/manor.js). Four tiers climbed in a
// switchback: the Lantern Walk, the Rose Terrace, the Cascade with its bandstand, the Front Steps under
// the manor's lit front.
//   drawGardenBack     the far view (scenery.js): sky, moon, the far garden's cypress rows and mist
//   drawGardenGround   everything behind the walkers (scenery.js BEHIND_GROUND; the floor is painted):
//                      the manor's front, each terrace wall with the back row standing in front of it
//                      (hedges, topiaries, moonflowers, arbours, the bandstand), the fountains' basins
//   drawGardenLife     what moves (scenery.js drawCritters): each fountain's water (dry while asleep;
//                      once its lantern is lit the mask pours into its basin, a lily opens on each beat,
//                      and on three the jet), the bandstand playing itself, moonflowers breathing,
//                      sparkles and petals
//   drawGardenLantern  a garden lantern, lit or not (render/manor.js draws the room's objects with it)
// Everything still is painted once (parts.js); only light, water and music move each frame.
import { TAU, lerp, rgba, drawPiece, piece } from '../bossart/kit.js';
import { wallPiece, basinPiece, lanternPiece, bandstandPiece, harpStrings, bayPiece, doorPiece, walkPiece, hedge, topiary, moonflowers, arbour, BAY, DOOR_W, FRONT, LILY, BASIN, BOTTOM, OUT } from './parts.js';

const ID = 'manor1';
// the tiers: floor y and their ends (keep with data/maps.js manor1)
const T = [
  { y: 1000, x0: 0, x1: 1600 },
  { y: 830, x0: 200, x1: 1520 },
  { y: 660, x0: 120, x1: 1420 },
  { y: 490, x0: 400, x1: 1380 },
];
// the fountains (with world/manor.js's room state by index) and the tier each stands on
const FOUNT = [{ x: 1390, tier: 0 }, { x: 290, tier: 1 }, { x: 1310, tier: 2 }];
// (drawn at BAND.s so its finial stays under the Front Steps, 170 above)
const BAND = { x: 760, y: 660, s: 0.74 };
const atBand = (ctx) => {
  ctx.translate(BAND.x, BAND.y);
  ctx.scale(BAND.s, BAND.s);
  ctx.translate(-BAND.x, -BAND.y);
};
const DOOR_X = 890;
// The back row of each tier (standing on it, in front of the wall of the tier above): hedge runs with
// gaps for the fountains and the lanterns, topiaries, moonflowers, arbours.
const ROWS = [
  { hedges: [[150, 470], [650, 1290], [1490, 1600]], topi: [[330, 'heart'], [780, 'cup'], [1080, 'balls'], [1540, 'spiral']], moon: [420, 960, 1200], arbours: [180] },
  { hedges: [[380, 1150], [1330, 1500]], topi: [[470, 'spiral'], [1010, 'heart'], [1420, 'crown']], moon: [640, 860, 1300], arbours: [] },
  { hedges: [[160, 210], [400, 600], [920, 1110], [1380, 1410]], topi: [[450, 'crown'], [1040, 'cup']], moon: [540, 980], arbours: [] },
  { hedges: [[400, 700], [1080, 1380]], topi: [[460, 'balls'], [1320, 'balls']], moon: [600, 1180], arbours: [] },
];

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
const ease = (u) => {
  const v = Math.max(0, Math.min(1, u));
  return v * v * (3 - 2 * v);
};

// ---------- The far view ----------
export function drawGardenBack(ctx, t, cam, width, height, time, layerY, air, map) {
  if (map?.id !== ID) return;
  // the moon, high over the garden to the left, its halo
  const mx = 150 - cam.x * 0.06;
  const my = 70 - (cam.y - 500) * 0.08;
  glow(ctx, mx, my, 230, '#ffe8d2', 0.28);
  glow(ctx, mx, my, 90, '#fff0e0', 0.4);
  const g0 = ctx.createRadialGradient(mx - 14, my - 14, 4, mx, my, 50);
  g0.addColorStop(0, '#fffbf0');
  g0.addColorStop(1, '#f2dccc');
  ctx.fillStyle = g0;
  ctx.beginPath();
  ctx.arc(mx, my, 48, 0, TAU);
  ctx.fill();
  // the far garden: rows of tall cypresses and a long clipped hedge, darker and hazier going back
  for (const [f, base, h, col, step] of [[0.2, 760, 150, '#2c3a5e', 46], [0.35, 860, 190, '#24344e', 58]]) {
    const y0 = base - cam.y * f - (1 - f) * 380;
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(-10, height + 10);
    ctx.lineTo(-10, y0);
    for (let sx = -40 - ((cam.x * f) % step); sx < width + step; sx += step) {
      const k = Math.floor((sx + cam.x * f) / step);
      const hh = h * (0.7 + 0.3 * Math.abs(Math.sin(k * 1.7)));
      ctx.lineTo(sx - step * 0.2, y0);
      ctx.quadraticCurveTo(sx - step * 0.18, y0 - hh * 0.6, sx, y0 - hh);
      ctx.quadraticCurveTo(sx + step * 0.18, y0 - hh * 0.6, sx + step * 0.2, y0);
    }
    ctx.lineTo(width + 10, y0);
    ctx.lineTo(width + 10, height + 10);
    ctx.closePath();
    ctx.fill();
    const mg = ctx.createLinearGradient(0, y0 - 60, 0, y0 + 30);
    mg.addColorStop(0, 'rgba(170,160,230,0)');
    mg.addColorStop(1, 'rgba(170,160,230,0.22)');
    ctx.fillStyle = mg;
    ctx.fillRect(0, y0 - 60, width, 90);
  }
}

// ---------- Behind the walkers ----------
const pieces = new Map();
const once = (key, make) => {
  let p = pieces.get(key);
  if (!p) pieces.set(key, (p = make()));
  return p;
};
// a tier's back row, painted once
function rowPiece(i) {
  const tier = T[i];
  const row = ROWS[i];
  return piece(`mgd:row${i}`, [tier.x0 - 60, tier.y - 160, tier.x1 + 60, tier.y + 2], (P) => {
    for (const [a, b] of row.hedges) hedge(P, a, b, tier.y, i === 3 ? 54 : 70, 10 + i * 7 + a);
    for (const x of row.arbours) arbour(P, x, tier.y, 31 + x);
    for (const [x, kind] of row.topi) topiary(P, x, tier.y, kind);
    for (const x of row.moon) moonflowers(P, x, tier.y, 51 + x);
  }, { out: OUT, lw: 2 });
}
const vis = (cam, width, x0, x1) => x1 - cam.x > -60 && x0 - cam.x < width + 60;
export function drawGardenGround(ctx, map, cam, width, time) {
  if (map.id !== ID) return;
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  // the manor's front, over the Front Steps: bays either side of the door
  if (cam.y < FRONT.base + 40) {
    const left = DOOR_X - DOOR_W / 2;
    for (let x = left - BAY; x >= T[3].x0 - 20; x -= BAY) {
      if (!vis(cam, width, x, x + BAY)) continue;
      ctx.save();
      ctx.translate(x, 0);
      both(ctx, once('bay', bayPiece));
      ctx.restore();
    }
    for (let x = left + DOOR_W; x + BAY <= T[3].x1 + 20; x += BAY) {
      if (!vis(cam, width, x, x + BAY)) continue;
      ctx.save();
      ctx.translate(x, 0);
      both(ctx, once('bay', bayPiece));
      ctx.restore();
    }
    ctx.save();
    ctx.translate(left, 0);
    both(ctx, once('door', doorPiece));
    ctx.restore();
  }
  // from the top tier down: its back row, then the wall under it (the back of the tier below)
  for (let i = 3; i >= 0; i--) {
    const tier = T[i];
    if (vis(cam, width, tier.x0, tier.x1) && tier.y - 170 < cam.y + 400 && tier.y > cam.y - 20) both(ctx, once(`row${i}`, () => rowPiece(i)));
    if (i === 2 && vis(cam, width, BAND.x - 120, BAND.x + 120)) {
      ctx.save();
      atBand(ctx);
      both(ctx, once('band', () => bandstandPiece(BAND.x, BAND.y)));
      ctx.restore();
    }
    for (const f of FOUNT) {
      if (f.tier !== i || !vis(cam, width, f.x - 80, f.x + 80)) continue;
      both(ctx, once(`basin${f.x}`, () => basinPiece(`mgd:basin${f.x}`, f.x, tier.y)));
    }
    if (i === 0) {
      if (vis(cam, width, 0, 1600)) both(ctx, once('walk', () => walkPiece(-10, 1610, T[0].y)));
      continue;
    }
    const below = T[i - 1];
    const masks = FOUNT.filter((f) => f.tier === i - 1).map((f) => f.x);
    if (vis(cam, width, tier.x0, tier.x1) && tier.y < cam.y + 400 && below.y > cam.y) both(ctx, once(`wall${i}`, () => wallPiece(`mgd:wall${i}`, tier.x0, tier.x1, tier.y, below.y, masks, 60 + i * 13)));
  }
  ctx.restore();
}
// (the tiers' ledges are the walls' copings, painted above: nothing more to draw for them)
export function drawGardenLedge() {}

// ---------- What moves ----------
export function drawGardenLife(ctx, map, cam, width, height, time, world) {
  if (map.id !== ID) return;
  const room = world?.dungeon?.room;
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  const on = (x0, x1, y) => x1 - cam.x > -80 && x0 - cam.x < width + 80 && y > cam.y - 260 && y < cam.y + height + 60;
  // the moonflowers breathing a soft light
  ROWS.forEach((row, i) => {
    for (const x of row.moon) if (on(x - 40, x + 40, T[i].y)) glow(ctx, x, T[i].y - 22, 40, '#dcdcff', 0.2 + 0.07 * Math.sin(time * 1.2 + x));
  });
  // the fountains
  FOUNT.forEach((f, k) => {
    const tier = T[f.tier];
    if (!on(f.x - 90, f.x + 90, tier.y)) return;
    fountain(ctx, f.x, tier.y, T[f.tier + 1].y, room?.fountains?.[k] ?? null, time, world?.now ?? time);
  });
  // the bandstand: the cello's bow drawn back and forth, the harp's strings shimmering, notes rising
  if (on(BAND.x - 120, BAND.x + 120, BAND.y)) {
    ctx.save();
    atBand(ctx);
    band(ctx, time);
    ctx.restore();
  }
  // the lit door's warm light on the Front Steps
  if (on(DOOR_X - 100, DOOR_X + 100, FRONT.base)) glow(ctx, DOOR_X, FRONT.base - 50, 110, '#ffd8a8', 0.22);
  // sparkles drifting up from the moonflowers, a few
  for (let k = 0; k < 8; k++) {
    const row = ROWS[k % 4];
    const x0 = row.moon[k % row.moon.length];
    const u = (time * 0.1 + k * 0.31) % 1;
    const x = x0 + Math.sin(time * 0.6 + k * 2) * 24;
    const y = T[k % 4].y - 30 - u * 120;
    if (on(x, x, y)) twinkle(ctx, x, y, 2.4 + (k % 3), Math.sin(u * Math.PI) * 0.8);
  }
  ctx.restore();
  // rose petals on the breeze
  for (let k = 0; k < 4; k++) {
    const u = (time * (0.028 + k * 0.005) + k * 0.31) % 1;
    const sx = width * (1.1 - u * 1.3) + Math.sin(time * 0.8 + k * 2) * 22;
    const sy = height * (0.14 + 0.18 * k) + Math.sin(time * 1.1 + k) * 14 + u * 40;
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(time * 0.8 + k);
    ctx.scale(1, 0.5 + 0.5 * Math.abs(Math.cos(time * 1.2 + k)));
    ctx.fillStyle = k % 2 ? '#ffc4da' : '#ffe0ec';
    ctx.strokeStyle = 'rgba(200,100,150,0.6)';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(0, -4);
    ctx.quadraticCurveTo(4, -2, 2.4, 3);
    ctx.quadraticCurveTo(0, 4.4, -2.4, 3);
    ctx.quadraticCurveTo(-4, -2, 0, -4);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
}
function twinkle(ctx, x, y, r, a) {
  if (a <= 0.02) return;
  ctx.fillStyle = `rgba(255,246,224,${a})`;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const an = (i / 8) * TAU;
    const rr = i % 2 ? r * 0.28 : r;
    if (i) ctx.lineTo(x + Math.cos(an) * rr, y + Math.sin(an) * rr);
    else ctx.moveTo(x + Math.cos(an) * rr, y + Math.sin(an) * rr);
  }
  ctx.closePath();
  ctx.fill();
}
// One fountain, from its room state (world/manor.js): asleep, a dry basin under a dry mask; awake,
// the mask pours a stream down the wall into the basin, the water ripples; a lily blooms on the rim
// on 'one', the next on 'two', the third on the spout, and the jet climbs past the terrace above.
function fountain(ctx, x, y, yUp, f, time, now) {
  const rimY = y - BASIN.rim;
  const awake = f && f.state !== 'asleep';
  // (filling for a moment after it wakes)
  const woke = awake ? (f.woke == null ? 1 : ease((now - f.woke) / 1.2)) : 0;
  if (!awake) {
    // a cold blue hint where the water will be, and a dry leaf or two
    ctx.fillStyle = 'rgba(80,90,140,0.6)';
    ctx.beginPath();
    ctx.ellipse(x, rimY + 2, BASIN.w - 6, 3, 0, 0, TAU);
    ctx.fill();
    return;
  }
  ctx.save();
  // the stream from the mask (up on the wall above) down into the basin
  const mY = yUp + 38 + 12;
  const g = ctx.createLinearGradient(x - 6, 0, x + 6, 0);
  g.addColorStop(0, 'rgba(160,200,250,0.35)');
  g.addColorStop(0.5, 'rgba(230,244,255,0.9)');
  g.addColorStop(1, 'rgba(160,200,250,0.35)');
  ctx.fillStyle = g;
  const fall = lerp(mY, rimY, woke);
  ctx.beginPath();
  ctx.moveTo(x - 3, mY);
  ctx.quadraticCurveTo(x - 5, (mY + fall) / 2, x - 6, fall);
  ctx.lineTo(x + 6, fall);
  ctx.quadraticCurveTo(x + 5, (mY + fall) / 2, x + 3, mY);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.8)';
  ctx.lineWidth = 1.2;
  ctx.setLineDash([6, 10]);
  ctx.lineDashOffset = -time * 90;
  ctx.beginPath();
  ctx.moveTo(x, mY);
  ctx.lineTo(x, fall);
  ctx.stroke();
  ctx.setLineDash([]);
  // the basin's water, rising as it fills
  const wy = rimY + 3 - 2 * woke;
  const wg = ctx.createLinearGradient(0, wy - 3, 0, wy + 4);
  wg.addColorStop(0, '#d8ecff');
  wg.addColorStop(1, '#7ea2e0');
  ctx.fillStyle = wg;
  ctx.beginPath();
  ctx.ellipse(x, wy, (BASIN.w - 6) * (0.4 + 0.6 * woke), 3.6, 0, 0, TAU);
  ctx.fill();
  for (let k = 0; k < 3; k++) {
    const u = (time * 0.6 + k / 3) % 1;
    ctx.strokeStyle = `rgba(240,248,255,${0.6 * (1 - u)})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(x, wy, 6 + u * 30, 1 + u * 2, 0, 0, TAU);
    ctx.stroke();
  }
  // the beats: a lily opens on each, gently; they close again in the rest
  const st = f.state;
  const opened = [st === 'one' || st === 'two' || st === 'spout' ? 1 : 0, st === 'two' || st === 'spout' ? 1 : 0, st === 'spout' ? 1 : 0];
  LILY.forEach((dx, k) => {
    const fresh = (k === 0 && st === 'one') || (k === 1 && st === 'two') || (k === 2 && st === 'spout');
    const o = st === 'rest' ? Math.max(0, 1 - f.since / 0.5) * (k === 2 ? 1 : 1) : opened[k] ? (fresh ? ease(f.since / 0.25) : 1) : 0;
    lily(ctx, x + dx, rimY - 3, o, k, fresh ? f.since : 1);
  });
  // the jet: up on three, past the terrace above, a crown of spray, then falling back
  if (st === 'spout') {
    const u = f.since;
    const rise = ease(u / 0.22) * (1 - ease((u - 0.7) / 0.3));
    const h = (y - yUp + 40) * rise;
    const top = rimY - 18 - h;
    const jg = ctx.createLinearGradient(x - 14, 0, x + 14, 0);
    jg.addColorStop(0, 'rgba(150,190,250,0.25)');
    jg.addColorStop(0.5, 'rgba(235,246,255,0.92)');
    jg.addColorStop(1, 'rgba(150,190,250,0.25)');
    ctx.fillStyle = jg;
    ctx.beginPath();
    ctx.moveTo(x - 12, rimY - 16);
    ctx.quadraticCurveTo(x - 9, (rimY + top) / 2, x - 7, top);
    ctx.lineTo(x + 7, top);
    ctx.quadraticCurveTo(x + 9, (rimY + top) / 2, x + 12, rimY - 16);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 12]);
    ctx.lineDashOffset = time * 160;
    ctx.beginPath();
    ctx.moveTo(x - 2, rimY - 16);
    ctx.lineTo(x - 2, top);
    ctx.stroke();
    ctx.setLineDash([]);
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * TAU + time * 2;
      const rr = 10 + 12 * rise;
      ctx.fillStyle = `rgba(230,244,255,${0.7 * rise})`;
      ctx.beginPath();
      ctx.arc(x + Math.cos(a) * rr, top + 2 + Math.sin(a) * rr * 0.4, 3.2, 0, TAU);
      ctx.fill();
    }
    glow(ctx, x, top, 40, '#d8ecff', 0.35 * rise);
    for (let k = 0; k < 4; k++) twinkle(ctx, x + Math.cos(k * 1.7 + time * 3) * 18, top + 10 + k * 14, 3, 0.8 * rise);
  } else {
    // a little bubbling at the nozzle between beats
    ctx.fillStyle = 'rgba(230,244,255,0.75)';
    for (let k = 0; k < 3; k++) {
      const u = (time * 1.4 + k / 3) % 1;
      ctx.beginPath();
      ctx.arc(x + Math.sin(k * 2.1 + time) * 3, rimY - 22 - u * (st === 'two' ? 16 : st === 'one' ? 10 : 5), 1.6 + u, 0, TAU);
      ctx.fill();
    }
  }
  ctx.restore();
}
// A water lily on the rim: a pink cup of petals opening (o 0..1), a little gold heart; a note pops
// off it as it opens.
function lily(ctx, x, y, o, k, since) {
  ctx.save();
  ctx.translate(x, y);
  const c = ['#ffd0e2', '#ffe2ee', '#ffb6d0'][k];
  for (let i = 0; i < 6; i++) {
    const a = -Math.PI / 2 + (i - 2.5) * (0.22 + 0.32 * o);
    const len = 3 + 5 * o;
    ctx.fillStyle = c;
    ctx.strokeStyle = '#b86a96';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.ellipse(Math.cos(a) * len * 0.5, Math.sin(a) * len * 0.5, 1.8 + o, len * 0.55, a + Math.PI / 2, 0, TAU);
    ctx.fill();
    ctx.stroke();
  }
  ctx.fillStyle = '#ffe08a';
  ctx.beginPath();
  ctx.arc(0, -1, 1.2 + o * 0.8, 0, TAU);
  ctx.fill();
  if (o > 0.5) glow(ctx, 0, -3, 12, '#ffd6ea', 0.35 * o);
  if (since < 0.6) {
    const u = since / 0.6;
    ctx.globalAlpha = 1 - u;
    ctx.fillStyle = '#fff2c8';
    ctx.font = 'bold 9px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(k === 1 ? '♫' : '♪', 4, -10 - u * 14);
  }
  ctx.restore();
}
// The bandstand plays the waltz by itself.
function band(ctx, time) {
  const { x, y } = BAND;
  const cx = x - 40;
  const cy = y - 18;
  // the cello's bow, drawn across the strings and back
  const b = Math.sin(time * 2.1) * 14;
  ctx.strokeStyle = '#4a3040';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(cx - 22 + b, cy - 44);
  ctx.lineTo(cx + 26 + b, cy - 34);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,246,220,0.8)';
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(cx - 20 + b, cy - 41);
  ctx.lineTo(cx + 24 + b, cy - 31);
  ctx.stroke();
  // the harp's strings, a shimmer running across them
  harpStrings(x, y).forEach(([[x0, y0], [x1, y1]], k) => {
    const a = 0.45 + 0.4 * Math.max(0, Math.sin(time * 3 - k * 0.8));
    ctx.strokeStyle = `rgba(255,240,200,${a})`;
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.stroke();
  });
  // notes drifting up off them
  for (let k = 0; k < 5; k++) {
    const u = (time * 0.25 + k / 5) % 1;
    const nx = x + (k % 2 ? 30 : -40) + Math.sin(time + k) * 10 + u * 20;
    const ny = y - 80 - u * 90;
    ctx.globalAlpha = Math.sin(u * Math.PI) * 0.85;
    ctx.fillStyle = k % 2 ? '#fff2c8' : '#ffd6ea';
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(k % 3 ? '♪' : '♫', nx, ny);
  }
  ctx.globalAlpha = 1;
  glow(ctx, x, y - 90, 90, '#e8d8ff', 0.12);
}

// ---------- A garden lantern ----------
// (x, y on screen: its foot.) Lit, warm light pools round it.
export function drawGardenLantern(ctx, x, y, lit, time) {
  if (lit) glow(ctx, x + 22, y - 110, 70, '#ffd99a', 0.42 + 0.05 * Math.sin(time * 1.7));
  else glow(ctx, x + 22, y - 108, 18, '#a8d4ff', 0.25 + 0.1 * Math.sin(time * 2.4));
  ctx.save();
  ctx.translate(x, y);
  both(ctx, lanternPiece(lit));
  ctx.restore();
}
