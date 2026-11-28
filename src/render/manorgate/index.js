// Manor Hill (rebuilt 2026-11-28 for the manor's rework, from the player's OK'd concept; data/maps.js
// manor_gate, `painted: 'manorgate'`). The hill in three tiers: the Lane out of Mossy Woods over the old
// stone bridge, the Carriage Court with its fountain and the pumpkin coach, the Gate Terrace with the
// great iron gates, Mr. Pumpkins' lodge, and the manor looming behind against a huge moon.
//   drawGateBack    the far view (scenery.js, in place of the flat silhouettes): moon, hills, the manor
//   drawGateGround  everything on the hill, behind the walkers (scenery.js BEHIND_GROUND; the map's
//                   floor is `painted`, so this is the ground you walk on)
//   drawGateLife    what moves (scenery.js drawCritters): the lantern strings, the lamps' light, the
//                   fountain and the stream, the gates swinging open as you come up to them, a dancer
//                   in a far window, sparkles and drifting rose petals
// Everything still is painted once (render/bossart/kit.js pieces); only light, water and the gates'
// swing are drawn each frame.
import { TAU, lerp, rgba, cr, drawPiece } from '../bossart/kit.js';
import { lanePiece, bridgePiece, stairPiece, wallPiece, LANE, COURT, TERR, BOTTOM, S1, S2, RAVINE, WATER_Y } from './ground.js';
import { fountainPiece, coachPiece, gatePiece, leafPiece, lodgePiece, lampPiece, woodsPiece, cypressPiece, hedgePiece, terraceRailPiece, FOUNTAIN, COACH, GATE, LEAF, LODGE, LAMPS, LAMP_H, WARM } from './props.js';
import { manorPiece, moonPiece } from './back.js';

const ID = 'manor_gate';
// The view the far things are lined up for: the camera standing at the gates (render/scene.js keeps
// your feet at 0.6 of the view's height), where the manor's door sits on the gates' axis.
const C0 = { x: GATE.x - 320, y: TERR - 216 };
const far = (cam, xw, yw, f) => [xw - C0.x + (C0.x - cam.x) * f, yw - C0.y + (C0.y - cam.y) * f];
const MANOR = { x: GATE.x, y: TERR - 30, s: 0.44, f: 0.3 };
const MOON = { x: GATE.x + 40, y: TERR - 150, r: 74, f: 0.08 };

function both(ctx, pc) {
  drawPiece(ctx, pc, 'line');
  drawPiece(ctx, pc, 'fill');
}
function glow(ctx, x, y, r, c, a) {
  if (a <= 0.005) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, rgba(c, a));
  g.addColorStop(1, rgba(c, 0));
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}
// a gentle breathing for a flame or a lamp, eased, never a flicker
const breathe = (time, k) => 0.9 + 0.1 * Math.sin(time * 1.7 + k * 2.3) * Math.sin(time * 0.6 + k);

// ---------- The far view ----------
function farHill(xw) {
  return 590 + Math.sin(xw / 310) * 22 + Math.sin(xw / 120 + 1.3) * 7;
}
function manorHill(xw) {
  // rising from the lane's side up to the manor's crest, falling a little beyond
  const u = (xw - 700) / 980;
  if (u < 1) return 790 - 180 * Math.sin(Math.max(0, Math.min(1, u)) * Math.PI * 0.5) + Math.sin(xw / 90) * 4;
  return 610 + (xw - 1680) * 0.08 + Math.sin(xw / 90) * 4;
}
export function drawGateBack(ctx, t, cam, width, height, time, layerY, air, map) {
  if (map?.id !== ID) return;
  // the moon and its wide soft halo
  const [mx, my] = far(cam, MOON.x, MOON.y, MOON.f);
  glow(ctx, mx, my, MOON.r * 3.6, '#ffe8d2', 0.32);
  glow(ctx, mx, my, MOON.r * 1.7, '#fff0e0', 0.35);
  ctx.save();
  ctx.translate(mx, my);
  ctx.scale(MOON.r / 100, MOON.r / 100);
  drawPiece(ctx, moonPiece(), 'fill');
  ctx.restore();
  // the far hills, two rolls, hazy
  for (const [f, dy, c0, c1] of [[0.1, -20, '#5a4a92', '#4a3c80'], [0.16, 10, '#4c3e84', '#3c3070']]) {
    ctx.beginPath();
    ctx.moveTo(-10, height + 10);
    for (let sx = -10; sx <= width + 16; sx += 16) {
      const xw = sx + C0.x - (C0.x - cam.x) * f;
      const [, sy] = far(cam, xw, farHill(xw * (1 + f)) + dy, f);
      ctx.lineTo(sx, sy);
    }
    ctx.lineTo(width + 16, height + 10);
    ctx.closePath();
    const g = ctx.createLinearGradient(0, far(cam, 0, 560 + dy, f)[1], 0, height);
    g.addColorStop(0, c0);
    g.addColorStop(1, c1);
    ctx.fillStyle = g;
    ctx.fill();
  }
  // mist over the far hills
  const [, mistY] = far(cam, 0, 600, 0.16);
  const mg = ctx.createLinearGradient(0, mistY - 30, 0, mistY + 50);
  mg.addColorStop(0, 'rgba(200,180,240,0)');
  mg.addColorStop(0.5, 'rgba(200,180,240,0.22)');
  mg.addColorStop(1, 'rgba(200,180,240,0)');
  ctx.fillStyle = mg;
  ctx.fillRect(0, mistY - 30, width, 80);
  // the manor and the hill it stands on
  const [hx, hy] = far(cam, MANOR.x, MANOR.y, MANOR.f);
  if (hx > -260 && hx < width + 260) {
    ctx.save();
    ctx.translate(hx, hy);
    ctx.scale(MANOR.s, MANOR.s);
    both(ctx, manorPiece());
    ctx.restore();
    // its lit windows and door breathing a glow out into the night
    glow(ctx, hx, hy - 14, 46, '#ffd8a0', 0.28 * breathe(time, 1));
    dancer(ctx, hx, hy, time);
    // the haze between it and the gates, so it sits far up the hill
    const hg = ctx.createLinearGradient(0, hy - 220 * MANOR.s, 0, hy + 10);
    hg.addColorStop(0, 'rgba(120,100,190,0)');
    hg.addColorStop(1, 'rgba(120,100,190,0.32)');
    ctx.fillStyle = hg;
    ctx.fillRect(hx - 440 * MANOR.s, hy - 220 * MANOR.s, 880 * MANOR.s, 220 * MANOR.s + 10);
  }
  ctx.beginPath();
  ctx.moveTo(-10, height + 10);
  for (let sx = -10; sx <= width + 16; sx += 12) {
    const xw = sx + C0.x - (C0.x - cam.x) * MANOR.f;
    ctx.lineTo(sx, far(cam, xw, manorHill(xw), MANOR.f)[1]);
  }
  ctx.lineTo(width + 16, height + 10);
  ctx.closePath();
  const g = ctx.createLinearGradient(0, hy - 10, 0, hy + 200);
  g.addColorStop(0, '#463a7c');
  g.addColorStop(1, '#2e2658');
  ctx.fillStyle = g;
  ctx.fill();
}
// One lady dancing alone past a far window: a soft plum shape that drifts across the lit glass and
// back, turning as she goes (the party that never stopped).
function dancer(ctx, hx, hy, time) {
  const s = MANOR.s;
  const wx = hx + 260 * s;
  const wy = hy - 160 * s;
  ctx.save();
  ctx.beginPath();
  ctx.rect(wx - 12 * s, wy - 28 * s, 24 * s, 56 * s);
  ctx.clip();
  const u = 0.5 + 0.5 * Math.sin(time * 0.35);
  const x = wx + lerp(-18, 18, u * u * (3 - 2 * u)) * s;
  const turn = Math.sin(time * 1.4) * 0.25;
  ctx.fillStyle = 'rgba(110,60,110,0.75)';
  ctx.beginPath();
  ctx.ellipse(x, wy - 14 * s, 3.2 * s, 3.6 * s, 0, 0, TAU);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x - 3 * s, wy - 9 * s);
  ctx.quadraticCurveTo(x - (10 + turn * 6) * s, wy + 10 * s, x - 11 * s, wy + 28 * s);
  ctx.lineTo(x + 11 * s, wy + 28 * s);
  ctx.quadraticCurveTo(x + (10 - turn * 6) * s, wy + 10 * s, x + 3 * s, wy - 9 * s);
  ctx.fill();
  ctx.restore();
}

// ---------- The hill ----------
const PIECES = {
  woods: () => [woodsPiece(), -80, 380],
  cyp1: () => [cypressPiece(200), 880, 880],
  cyp2: () => [cypressPiece(160), 920, 920],
  cyp3: () => [cypressPiece(190), 1186, 1186],
  railT1: () => [terraceRailPiece('mg:railT1', 1470, 1560), 1440, 1590],
  railT2: () => [terraceRailPiece('mg:railT2', 1800, 1830), 1770, 1860],
  hedgeT1: () => [hedgePiece('mg:hedgeT1', 1446, 1566, TERR - 26, 30, 9), 1446, 1566],
  hedgeT2: () => [hedgePiece('mg:hedgeT2', 1794, 1966, TERR - 26, 30, 13), 1794, 1966],
};
const CYP_AT = { cyp1: [880, COURT], cyp2: [924, COURT], cyp3: [1188, COURT] };
const vis = (cam, width, x0, x1) => x1 - cam.x > -40 && x0 - cam.x < width + 40;
export function drawGateGround(ctx, map, cam, width, time) {
  if (map.id !== ID) return;
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  // behind: the woods' edge, the cypresses, the hedge behind the terrace's rail
  if (vis(cam, width, -80, 380)) both(ctx, woodsPiece());
  for (const k of ['cyp1', 'cyp2', 'cyp3']) {
    const [x, y] = CYP_AT[k];
    if (!vis(cam, width, x - 40, x + 40)) continue;
    ctx.save();
    ctx.translate(x, y - 4);
    both(ctx, PIECES[k]()[0]);
    ctx.restore();
  }
  if (vis(cam, width, 1440, 1960)) {
    both(ctx, PIECES.hedgeT1()[0]);
    both(ctx, PIECES.hedgeT2()[0]);
    both(ctx, PIECES.railT1()[0]);
    both(ctx, PIECES.railT2()[0]);
  }
  // the gates: the leaves first (behind the piers' faces), swinging; the piers and the arch over them
  if (vis(cam, width, GATE.x - 160, GATE.x + 160)) {
    const open = gateOpen(map, cam, time);
    for (const s of [-1, 1]) {
      ctx.save();
      ctx.translate(GATE.x + s * (GATE.half - 22), TERR);
      // turning in on its hinge, away from you: its width foreshortens, its far edge lifts a touch
      const k = Math.cos(open * 1.25);
      ctx.transform(-s * k, -open * 0.06, 0, 1, 0, 0);
      both(ctx, leafPiece());
      ctx.restore();
    }
    both(ctx, gatePiece());
  }
  if (vis(cam, width, LODGE.x - 80, LODGE.x + 80)) both(ctx, lodgePiece());
  if (vis(cam, width, FOUNTAIN.x - 100, FOUNTAIN.x + 100)) both(ctx, fountainPiece());
  if (vis(cam, width, COACH.x - 90, COACH.x + 90)) both(ctx, coachPiece());
  for (const [x, y] of LAMPS) {
    if (!vis(cam, width, x - 20, x + 20)) continue;
    ctx.save();
    ctx.translate(x, y);
    both(ctx, lampPiece());
    ctx.restore();
  }
  // the ground itself: the lane (the stream between its banks), the bridge, the stairs and walls
  if (vis(cam, width, -10, 660)) {
    both(ctx, lanePiece());
    drawStream(ctx, time);
    both(ctx, bridgePiece());
  }
  if (vis(cam, width, S1[0] - 30, S1[1] + 30)) both(ctx, stairPiece('mg:stair1', S1, LANE, COURT, 11, 31));
  if (vis(cam, width, 800, 1240)) both(ctx, wallPiece('mg:wallC', 820, 1220, COURT, 41, { pil: 4 }));
  if (vis(cam, width, S2[0] - 30, S2[1] + 30)) both(ctx, stairPiece('mg:stair2', S2, COURT, TERR, 12, 51));
  if (vis(cam, width, 1430, 1960)) both(ctx, wallPiece('mg:wallT', 1440, 1972, TERR, 61, { pil: 4 }));
  ctx.restore();
}
// How far open the gates are (0 shut .. 1 open): they swing open as you come up to them and close
// behind you as you go, eased. (The view follows you, so its middle is where you are.)
function gateOpen(map, cam, time) {
  const st = (map.mgGate ??= { o: 0, t: time });
  const dt = Math.max(0, Math.min(0.1, time - st.t));
  st.t = time;
  const near = Math.abs(cam.x + 320 - GATE.x) < 230 && cam.y < TERR - 120;
  st.o += ((near ? 1 : 0) - st.o) * (1 - Math.exp(-dt * 2.2));
  const u = Math.max(0, Math.min(1, st.o));
  return u * u * (3 - 2 * u);
}
// The stream under the bridge: dark water between the banks, the moon's broken reflection, slow
// ripples, a couple of lily pads with roses drifting a little.
function drawStream(ctx, time) {
  const x0 = 276;
  const x1 = 464;
  ctx.save();
  ctx.beginPath();
  const bed = cr(RAVINE, false, 4);
  bed.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
  ctx.clip();
  const g = ctx.createLinearGradient(0, WATER_Y, 0, 1086);
  g.addColorStop(0, '#6e86cc');
  g.addColorStop(0.35, '#4a58a2');
  g.addColorStop(1, '#2a2a66');
  ctx.fillStyle = g;
  ctx.fillRect(x0 - 20, WATER_Y, x1 - x0 + 40, 60);
  // the surface: a lit line, the moon's reflection broken into soft bars that drift
  ctx.fillStyle = 'rgba(214,228,255,0.7)';
  ctx.fillRect(x0 - 20, WATER_Y - 0.5, x1 - x0 + 40, 1.6);
  for (let k = 0; k < 6; k++) {
    const y = WATER_Y + 3 + k * 5;
    const w = 22 - k * 3;
    const dx = Math.sin(time * 0.9 + k * 1.3) * 4;
    ctx.fillStyle = `rgba(255,240,214,${0.5 - k * 0.07})`;
    ctx.beginPath();
    ctx.ellipse(392 + dx, y, w, 1.3, 0, 0, TAU);
    ctx.fill();
  }
  // slow ripple lines, flowing along
  ctx.strokeStyle = 'rgba(210,225,255,0.3)';
  ctx.lineWidth = 1;
  for (let k = 0; k < 3; k++) {
    const y = WATER_Y + 8 + k * 9;
    const off = (time * 12 + k * 40) % 80;
    ctx.beginPath();
    for (let x = x0 - 80 + off; x < x1; x += 80) {
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + 10, y - 1.6, x + 22, y);
    }
    ctx.stroke();
  }
  ctx.restore();
  // lily pads riding the surface, bobbing a little, each with a rose
  for (const [x, c, ph] of [[306, '#ffc4da', 0], [440, '#fff0f6', 2]]) {
    const y = WATER_Y + Math.sin(time * 1.1 + ph) * 0.6;
    ctx.fillStyle = '#5e9c7a';
    ctx.strokeStyle = '#2e5a4a';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(x, y, 11, 3, 0, 0.3, TAU - 0.1);
    ctx.lineTo(x, y);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.ellipse(x + 3, y - 2, 3.4, 2.6, 0, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = '#c86a96';
    ctx.stroke();
  }
}

// ---------- What moves ----------
const LANTERN_C = ['#ffd6a0', '#ffc4da', '#c8ecff', '#d8f4c0', '#e8d8ff'];
export function drawGateLife(ctx, map, cam, width, height, time) {
  if (map.id !== ID) return;
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  const on = (x0, x1) => x1 - cam.x > -60 && x0 - cam.x < width + 60;
  // the lamps' light, and the gate piers' lanterns, breathing
  LAMPS.forEach(([x, y], i) => {
    if (!on(x - 80, x + 80)) return;
    const b = breathe(time, i);
    glow(ctx, x, y - LAMP_H + 4, 70, WARM, 0.32 * b);
    glow(ctx, x, y - LAMP_H + 4, 16, '#fff6dc', 0.7 * b);
    glow(ctx, x, y, 46, WARM, 0.12 * b);
  });
  for (const s of [-1, 1]) {
    const x = GATE.x + s * GATE.half;
    const y = TERR - GATE.pierH - 12 + 13;
    if (!on(x - 80, x + 80)) continue;
    glow(ctx, x, y, 64, WARM, 0.36 * breathe(time, 7 + s));
    glow(ctx, x, y, 14, '#fff6dc', 0.8);
  }
  // the warm way in, beyond the gates, brighter as they open
  if (on(GATE.x - 120, GATE.x + 120)) {
    const o = map.mgGate?.o ?? 0;
    glow(ctx, GATE.x, TERR - 60, 90, '#ffd8b0', 0.12 + 0.16 * o);
  }
  // the lodge's window and the coach's window and lantern
  if (on(LODGE.x - 60, LODGE.x + 60)) glow(ctx, LODGE.x - 24, TERR - 48, 34, WARM, 0.4 * breathe(time, 11));
  if (on(COACH.x - 100, COACH.x + 120)) {
    glow(ctx, COACH.x, COACH.y - 90, 40, WARM, 0.32 * breathe(time, 12));
    glow(ctx, COACH.x + 78, COACH.y - 78, 30, WARM, 0.5 * breathe(time, 13));
  }
  // strings of paper lanterns from lamp to lamp, swaying a little
  const hooks = LAMPS.map(([x, y]) => [x, y - LAMP_H + 22]);
  hooks.push([GATE.x - GATE.half, TERR - GATE.pierH + 26]);
  for (let i = 1; i < hooks.length; i++) {
    const [x0, y0] = hooks[i - 1];
    const [x1, y1] = hooks[i];
    if (!on(x0, x1)) continue;
    const sag = 34 + (x1 - x0) * 0.04;
    const sway = Math.sin(time * 0.9 + i) * 3;
    const at = (u) => [lerp(x0, x1, u), lerp(y0, y1, u) + Math.sin(u * Math.PI) * (sag + sway)];
    ctx.strokeStyle = '#3e3258';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    for (let k = 0; k <= 20; k++) {
      const [sx, sy] = at(k / 20);
      if (k) ctx.lineTo(sx, sy);
      else ctx.moveTo(sx, sy);
    }
    ctx.stroke();
    const n = Math.max(3, Math.round((x1 - x0) / 44));
    for (let k = 1; k < n; k++) {
      const [sx, sy] = at(k / n);
      const c = LANTERN_C[(i * 3 + k) % LANTERN_C.length];
      const sw = Math.sin(time * 1.6 + k * 1.7 + i) * 0.1;
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(sw);
      glow(ctx, 0, 9, 14, c, 0.4);
      ctx.fillStyle = '#3e3258';
      ctx.fillRect(-0.5, 0, 1, 3);
      ctx.fillStyle = c;
      ctx.strokeStyle = '#4a3a6a';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(0, 9.5, 5.2, 6.4, 0, 0, TAU);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = 'rgba(74,58,106,0.35)';
      ctx.beginPath();
      ctx.ellipse(0, 9.5, 2.2, 6.2, 0, 0, TAU);
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      ctx.beginPath();
      ctx.ellipse(-2.2, 7, 1, 2.6, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#4a3a6a';
      ctx.fillRect(-2.2, 2.6, 4.4, 1.4);
      ctx.fillRect(-2.2, 15, 4.4, 1.4);
      ctx.restore();
    }
  }
  if (on(FOUNTAIN.x - 100, FOUNTAIN.x + 100)) drawFountainWater(ctx, time);
  // sparkles drifting up in the lamplight, a few, slow
  for (let k = 0; k < 10; k++) {
    const [lx, ly] = LAMPS[k % LAMPS.length];
    const u = (time * 0.12 + k * 0.37) % 1;
    const x = lx + Math.sin(time * 0.7 + k * 2.1) * 30 + (k % 2 ? 14 : -14);
    const y = ly - 40 - u * 110;
    if (!on(x - 10, x + 10)) continue;
    const a = Math.sin(u * Math.PI) * 0.85;
    twinkle(ctx, x, y, 2.6 + (k % 3), a);
  }
  ctx.restore();
  // rose petals drifting down the hill on the breeze, over everything far
  for (let k = 0; k < 4; k++) {
    const u = (time * (0.03 + k * 0.005) + k * 0.29) % 1;
    const sx = width * (1.1 - u * 1.3) + Math.sin(time * 0.8 + k * 2) * 24;
    const sy = height * (0.16 + 0.16 * k) + Math.sin(time * 1.1 + k) * 16 + u * 40;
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
  ctx.fillStyle = `rgba(255,246,214,${a})`;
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
// The fountain's water: thin falls from the little bowl into the shell and from the shell into the
// basin, flowing (dashes running down), drops catching the light, rings widening in the basin.
function drawFountainWater(ctx, time) {
  const { x, y } = FOUNTAIN;
  ctx.save();
  ctx.lineCap = 'round';
  const fall = (sx, sy, ex, ey, w) => {
    const cx = sx + (ex - sx) * 0.75;
    const cy = sy - 6;
    ctx.strokeStyle = 'rgba(200,222,255,0.55)';
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.quadraticCurveTo(cx, cy, ex, ey);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    ctx.lineWidth = w * 0.45;
    ctx.setLineDash([5, 9]);
    ctx.lineDashOffset = -time * 40;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.quadraticCurveTo(cx, cy, ex, ey);
    ctx.stroke();
    ctx.setLineDash([]);
  };
  for (const s of [-1, 1]) {
    fall(x + s * 22, y - 123, x + s * 40, y - 100, 2.6);
    fall(x + s * 48, y - 100, x + s * 74, y - 36, 3.2);
  }
  // rings in the basin
  for (let k = 0; k < 4; k++) {
    const u = (time * 0.5 + k * 0.25) % 1;
    const s = k % 2 ? 1 : -1;
    ctx.strokeStyle = `rgba(230,240,255,${0.5 * (1 - u)})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(x + s * 72, y - 34, 4 + u * 14, 1 + u * 2.4, 0, 0, TAU);
    ctx.stroke();
  }
  ctx.restore();
  for (let k = 0; k < 4; k++) {
    const u = (time * 0.7 + k * 0.25) % 1;
    twinkle(ctx, x + (k % 2 ? 1 : -1) * (46 + u * 26), y - 100 + u * 60, 2.2, Math.sin(u * Math.PI) * 0.8);
  }
}
