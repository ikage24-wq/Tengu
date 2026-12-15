// Sprout Village's doorways (2026-12-02, the player found the portal swirls "ugly and outdated" and picked: doors
// that are places, a peek of where each one goes, doors that react as you come, name tags only when you're near,
// painted gates for every map). Each exit's opening shows a little painted view of the place it leads to (it shifts
// a touch as you walk past, like looking through a real doorway), its light spills out onto the lane, and the gate
// wakes as you walk up: the Mochi gates open their eyes, the trellis's roses open, the coin on the Coinbridge sign
// spins, the welcome arch's lamps brighten. Data: layout.js DOORS; the portals are `way` (no swirl) and `signed`.
import { TAU, lerp, cr, poly, ell, rgba, lin, rad, piece, drawPiece } from '../bossart/kit.js';
import { OUT, PETAL, groundY, rect } from './ground.js';
import { DOORS, PLACES } from './layout.js';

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
const ease = (u) => u * u * (3 - 2 * u);

// ---------- The peeks ----------
// Each painted once round the doorway's foot (0, 0), wider than the opening so it can shift: x -80..80, y -150..0.
const sky = (P, c0, c1, c2) => P.detail(rect(-90, -160, 180, 162), lin(0, -150, 0, 0, [[0, c0], [0.6, c1], [1, c2]]));
const hill = (P, y, amp, c0, c1, ph = 0) => {
  const pts = [[-90, 2]];
  for (let x = -90; x <= 90; x += 10) pts.push([x, y + Math.sin(x * 0.04 + ph) * amp]);
  pts.push([90, 2]);
  P.detail(poly(pts), lin(0, y - amp, 0, 0, [[0, c0], [1, c1]]));
};
// a path running away into the view from the doorway's foot
const path = (P, c0, c1, w = 22, top = -34) => {
  const p = poly(cr([[-w, 2], [-w * 0.55, top * 0.45], [-3, top], [3, top], [w * 0.5, top * 0.5], [w, 2]], true, 4));
  P.detail(p, lin(0, top, 0, 0, [[0, rgba(c1, 0.55)], [1, rgba(c1, 0.95)]]));
  P.band(p, [[-w + 3, 0], [-3, top + 2]], 1.4, rgba('#ffffff', 0.5));
};
// soft air over a peek: the distance hazes toward the sky's colour
const haze = (P, c) => P.detail(rect(-90, -160, 180, 162), lin(0, -150, 0, 0, [[0, rgba(c, 0)], [0.55, rgba(c, 0.18)], [1, rgba(c, 0)]]));
const PEEKS = {
  // The Queen's palace up the hill: a lilac evening, the palace's pink domes on the crest, lanterns up the path.
  palace: (P) => {
    sky(P, '#c8b8ff', '#f6c8e6', '#ffe6ee');
    hill(P, -70, 4, '#d6c8f6', '#c4b4ec', 1);
    for (const [dx, r, h] of [[-16, 6, 34], [16, 6, 34], [0, 10, 46]]) {
      P.detail(rect(dx - r * 0.7, -70 - h + 6, r * 1.4, h - 6), '#fff6fb');
      P.detail(ell(dx, -70 - h + 6, r, r * 1.1), '#ffaacb');
    }
    P.detail(rect(-26, -78, 52, 10), '#fff6fb');
    hill(P, -40, 6, '#bfe8c8', '#9fd6ae', 2);
    haze(P, '#ffeef6');
    path(P, '#f6e0c8', '#e6c8a6', 18, -60);
    for (const [x, y] of [[-12, -44], [10, -30], [-16, -14]]) {
      P.detail(rect(x - 0.6, y, 1.2, 10), '#8a6a8a');
      P.detail(ell(x, y, 2.6, 3), '#fff0b0');
    }
  },
  // The Palace Lawn at dawn: the sun just up behind the palace, a gold and pink sky, the lawn, a sakura.
  lawn: (P) => {
    sky(P, '#c8b8f0', '#ffc8d8', '#ffe8c0');
    P.detail(ell(14, -84, 34, 34), rad(14, -84, 34, [[0, 'rgba(255,246,214,0.9)'], [1, 'rgba(255,246,214,0)']]));
    P.detail(ell(14, -84, 11, 11), '#fff8e0');
    hill(P, -64, 3, '#e2d6f2', '#d6c8ec', 1.2);
    for (const [dx, r, h] of [[-12, 4, 22], [12, 4, 22], [0, 6, 30]]) {
      P.detail(rect(dx - r * 0.7, -64 - h + 4, r * 1.4, h - 4), '#fbf2fa');
      P.detail(ell(dx, -64 - h + 4, r, r * 1.1), '#ffc4dc');
    }
    P.detail(rect(-18, -70, 36, 7), '#fbf2fa');
    haze(P, '#fff0e6');
    hill(P, -48, 4, '#c8ecc0', '#a8dca8', 0.5);
    path(P, '#fff0d0', '#f2dcb8', 18, -46);
    for (const s of [-1, 1]) {
      P.detail(rect(s * 50 - 2, -44, 4, 44), '#b8887a');
      P.detail(ell(s * 50, -52, 20, 14), '#ffd0e2');
      P.detail(ell(s * 46, -56, 10, 7), '#ffe4ee');
    }
  },
  // Coinbridge down the road (a small, low opening: all of it in the bottom 60 px): a warm afternoon, a row of
  // canal houses with coloured roofs and a gold coin sign, the canal under a humped bridge, the road running down.
  coin: (P) => {
    sky(P, '#ffc890', '#ffe2b8', '#fff2dc');
    for (const [x, h, c, rc] of [[-36, 30, '#fff0dc', '#e8784a'], [-14, 38, '#ffe2c8', '#4a7ac0'], [8, 32, '#fff4e4', '#c85a80'], [30, 36, '#ffe8d4', '#4aa07a']]) {
      P.detail(rect(x - 10, -24 - h, 20, h), lin(x - 10, 0, x + 10, 0, [[0, c], [1, '#e8c8a8']]));
      P.detail(poly([[x - 12, -24 - h], [x, -34 - h], [x + 12, -24 - h]]), rc);
      P.detail(rect(x - 3.5, -24 - h + 8, 7, 7), '#8ac0e8');
      P.detail(rect(x - 3, -30, 6, 6), '#a87a5a');
    }
    P.detail(ell(-14, -78, 5.5, 5.5), rad(-15, -79, 6, [[0, '#fff6c0'], [1, '#e8a830']]));
    P.detail(rect(-90, -24, 180, 9), lin(0, -24, 0, -15, [[0, '#7ac8e8'], [1, '#4a98c8']]));
    for (let k = 0; k < 5; k++) P.detail(rect(-70 + k * 32, -21, 10, 1.2), 'rgba(255,255,255,0.7)');
    const br = poly([[-22, -15], ...cr([[-22, -22], [0, -32], [22, -22]], false, 4), [22, -15]]);
    P.detail(br, lin(0, -32, 0, -15, [[0, '#f4d8b0'], [1, '#d8b088']]));
    P.detail(ell(0, -15, 12, 6), '#4a98c8');
    P.detail(rect(-90, -15, 180, 17), lin(0, -15, 0, 0, [[0, '#e8c8a0'], [1, '#d8b088']]));
    path(P, '#f6e2c4', '#c8a07a', 16, -16);
  },
  // The Mochi Market: a row of striped stalls with warm wooden fronts under a string of paper lanterns, little Mochi
  // waiting at the counters.
  market: (P) => {
    sky(P, '#ffb8cc', '#ffd6e2', '#ffeee8');
    const ln = [];
    for (let i = 0; i <= 12; i++) ln.push([lerp(-80, 80, i / 12), -74 + Math.sin((i / 12) * Math.PI * 2) * 4]);
    P.stroke(ln, 'rgba(120,70,100,0.7)', 0.9);
    ln.forEach(([x, y], i) => {
      if (!(i % 2)) return;
      P.detail(ell(x, y + 5, 3.6, 4.4), rad(x - 1, y + 4, 5, [[0, '#fffbe0'], [1, ['#ffb070', '#ff8fb0', '#8ac8ff'][i % 3]]]));
    });
    for (const [x, c] of [[-46, '#ff7fa8'], [-16, '#5ec89a'], [14, '#ffb04a'], [44, '#7a9cff']]) {
      P.detail(rect(x - 13, -50, 26, 26), lin(0, -50, 0, -24, [[0, '#f0c898'], [1, '#c8945e']]));
      P.detail(rect(x - 11, -46, 22, 10), '#fff2e0');
      P.detail(poly([[x - 15, -58], [x + 15, -58], [x + 17, -48], [x - 17, -48]]), c);
      for (let k = 0; k < 4; k++) P.detail(ell(x - 12 + k * 8, -48, 4, 2.4), k % 2 ? '#ffffff' : c);
    }
    P.detail(rect(-90, -24, 180, 26), lin(0, -24, 0, 0, [[0, '#e8c8b4'], [1, '#d4ac94']]));
    for (const [x, c] of [[-30, '#ffffff'], [6, '#ffd0e2'], [34, '#c8f0d4']]) {
      P.detail(ell(x, -29, 7, 5.6), c);
      P.detail(ell(x, -24, 6, 1.4), 'rgba(120,70,90,0.25)');
      P.detail(ell(x - 2.2, -30, 0.9, 0.9), '#5a3a4e');
      P.detail(ell(x + 2.2, -30, 0.9, 0.9), '#5a3a4e');
      P.detail(ell(x - 4, -28, 1.4, 0.8), 'rgba(255,140,170,0.6)');
    }
  },
  // Petal Meadow: a pink sky over rolling flower hills, the giant flower, the great tree far off, petals in the air.
  meadow: (P) => {
    sky(P, '#ffc6dd', '#ffe3d8', '#fff6e6');
    hill(P, -70, 8, '#f3d3e8', '#e8c0dc', 2);
    P.detail(rect(30, -110, 4, 40), '#a8786a');
    P.detail(ell(32, -116, 20, 14), '#ffb0cc');
    hill(P, -46, 7, '#bfe8b8', '#a6dca0', 0.3);
    P.detail(rect(-30, -78, 3, 32), '#6ab07a');
    for (let k = 0; k < 6; k++) P.detail(ell(-29 + Math.cos((k / 6) * TAU) * 8, -82 + Math.sin((k / 6) * TAU) * 8, 6, 4, (k / 6) * TAU), '#ff8fb8');
    P.detail(ell(-29, -82, 4, 4), '#ffd86a');
    hill(P, -22, 5, '#a6dca0', '#8cc890', 1.4);
    for (let i = 0; i < 18; i++) {
      const x = -80 + ((i * 37) % 160);
      const y = -6 - ((i * 13) % 40);
      P.detail(ell(x, y, 1.6, 1.6), ['#ffffff', '#ffd0e2', '#fff2a8'][i % 3]);
    }
    haze(P, '#fff2f6');
    path(P, '#f6e8cc', '#e8d4b0', 18, -40);
  },
};
function peekPiece(kind) {
  return piece(`sv:peek:${kind}`, [-90, -160, 90, 4], (P) => PEEKS[kind](P), { out: OUT, lw: 0 });
}

// ---------- Drawing ----------
// How near you are to each doorway (0 far .. 1 at it), eased over time: the gates wake slowly and doze again.
function nearness(map, cam, width, time) {
  const st = (map.svDoors ??= { t: time, k: {} });
  const dt = Math.max(0, Math.min(0.1, time - st.t));
  st.t = time;
  // (where you stand: the street pass notes it each frame; the camera stops at the map's ends, so its middle is no guide there)
  const you = map.svYouX ?? cam.x + width / 2;
  for (const d of DOORS) {
    const x = PLACES[d.at];
    const want = Math.abs(you - x) < 110 ? 1 : 0;
    const k = st.k[d.id] ?? 0;
    st.k[d.id] = k + (want - k) * (1 - Math.exp(-dt * 3));
  }
  return st.k;
}
const openingPath = (d, x, y) => {
  const [x0, y0, x1] = d.open;
  const p = new Path2D();
  p.moveTo(x + x0, y);
  p.lineTo(x + x0, y + y0 + (d.arch ?? 0));
  if (d.arch) p.quadraticCurveTo(x + (x0 + x1) / 2, y + y0 - d.arch, x + x1, y + y0 + d.arch);
  else p.lineTo(x + x1, y + y0);
  p.lineTo(x + x1, y);
  p.closePath();
  return p;
};
// The views through the openings, drawn before the gates (the gates frame them).
export function drawDoorPeeks(ctx, map, cam, width, time) {
  for (const d of DOORS) {
    const x = PLACES[d.at];
    if (x - cam.x < -120 || x - cam.x > width + 120) continue;
    const y = groundY(x);
    const shift = Math.max(-14, Math.min(14, (x - (cam.x + width / 2)) * 0.05));
    ctx.save();
    ctx.clip(openingPath(d, x, y));
    ctx.translate(x + shift, y);
    both(ctx, peekPiece(d.peek));
    ctx.restore();
    // the opening's soft inner shade at its edges, so the view sits back inside the frame
    ctx.save();
    ctx.clip(openingPath(d, x, y));
    const [x0, y0, x1] = d.open;
    const g = ctx.createLinearGradient(x + x0, 0, x + x1, 0);
    g.addColorStop(0, 'rgba(90,60,90,0.25)');
    g.addColorStop(0.18, 'rgba(90,60,90,0)');
    g.addColorStop(0.82, 'rgba(90,60,90,0)');
    g.addColorStop(1, 'rgba(90,60,90,0.25)');
    ctx.fillStyle = g;
    ctx.fillRect(x + x0, y + y0 - 40, x1 - x0, -y0 + 40);
    ctx.restore();
  }
}
// What wakes in front of the gates: the light spilling out onto the lane, the Mochi gates' eyes, the roses, the coin,
// the lamps.
export function drawDoorLife(ctx, map, cam, width, time) {
  const near = nearness(map, cam, width, time);
  for (const d of DOORS) {
    const x = PLACES[d.at];
    if (x - cam.x < -120 || x - cam.x > width + 120) continue;
    const y = groundY(x);
    const k = ease(near[d.id] ?? 0);
    const breath = 0.85 + 0.15 * Math.sin(time * 1.4 + x * 0.01);
    // the light from the place beyond, spilling out over the doorstep, brighter as you come
    glow(ctx, x, y - 6, 44, d.light, (0.08 + 0.12 * k) * breath);
    ctx.fillStyle = rgba(d.light, (0.16 + 0.18 * k) * breath);
    ctx.beginPath();
    ctx.ellipse(x, y + 4, (d.open[2] - d.open[0]) * 0.6, 4.5, 0, 0, TAU);
    ctx.fill();
    if (d.kind === 'mochi') mochiEyes(ctx, x, y, k, time);
    if (d.kind === 'trellis') roses(ctx, x, y, k, time);
    if (d.kind === 'road') coin(ctx, x, y, k, time);
    if (d.kind === 'arch') for (const s of [-1, 1]) glow(ctx, x + s * 66, y - 128, 26 + 10 * k, '#ffe6a0', 0.25 + 0.4 * k);
  }
}
// The Mochi gates' faces: asleep (painted closed) until you come; then the eyes open, each growing from a flat line
// to round (never a cross-fade), a slow blink now and then while you stay.
function mochiEyes(ctx, x, y, k, time) {
  if (k < 0.05) return;
  const blink = (time % 4.3) < 0.14 ? 0.15 : 1;
  const open = Math.min(1, k * 1.25) * blink;
  for (const [fx, fy] of [[x - 46, y - 34], [x + 46, y - 34], [x, y - 92]]) {
    for (const s of [-1, 1]) {
      const ex = fx + s * 4;
      const ey = fy + 0.6;
      // the cheek skin over the painted closed eye, then the open eye on it
      ctx.fillStyle = '#fbf6f2';
      ctx.beginPath();
      ctx.ellipse(ex, ey, 2.8, 2.4, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = OUT;
      ctx.beginPath();
      ctx.ellipse(ex, ey, 1.5, Math.max(0.35, 2 * open), 0, 0, TAU);
      ctx.fill();
      if (open > 0.6) {
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(ex - 0.5, ey - 0.8, 0.55, 0, TAU);
        ctx.fill();
      }
    }
  }
}
// The meadow trellis: as you come, roses open along the arch, each in turn, from bud to bloom.
function roses(ctx, x, y, k, time) {
  for (let i = 0; i < 9; i++) {
    const u = (i + 0.5) / 9;
    const t = Math.max(0, Math.min(1, k * 1.6 - i * 0.07));
    if (t <= 0.01) continue;
    const rx = x + Math.cos(Math.PI * u) * 42;
    const ry = y - 100 - Math.sin(Math.PI * u) * 30 + Math.sin(time * 1.3 + i) * 0.6;
    const r = 1.4 + 2.4 * ease(t);
    ctx.fillStyle = PETAL[2];
    ctx.strokeStyle = PETAL[4];
    ctx.lineWidth = 0.8;
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * TAU + i;
      ctx.beginPath();
      ctx.ellipse(rx + Math.cos(a) * r * 0.7, ry + Math.sin(a) * r * 0.7, r * 0.6, r * 0.6, 0, 0, TAU);
      ctx.fill();
      ctx.stroke();
    }
    ctx.fillStyle = '#ffd86a';
    ctx.beginPath();
    ctx.arc(rx, ry, r * 0.35, 0, TAU);
    ctx.fill();
  }
}
// The coin on the Coinbridge sign: swaying a little on its ring, spinning round as you come (it shows its back,
// an embossed bridge, as it turns).
function coin(ctx, x, y, k, time) {
  const cx = x;
  const cy = y - 104;
  const spin = k > 0.3 ? Math.cos(time * 5) : Math.cos(Math.sin(time * 0.8) * 0.35);
  const sx = Math.max(0.12, Math.abs(spin));
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(Math.sin(time * 1.1) * 0.06);
  ctx.scale(sx, 1);
  const g = ctx.createRadialGradient(-3, -3, 0, 0, 0, 11);
  g.addColorStop(0, '#fff6c0');
  g.addColorStop(0.6, '#ffd860');
  g.addColorStop(1, '#d8a030');
  ctx.fillStyle = g;
  ctx.strokeStyle = OUT;
  ctx.lineWidth = 1.4 / sx;
  ctx.beginPath();
  ctx.arc(0, 0, 9, 0, TAU);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = '#b07a20';
  ctx.lineWidth = 1.2 / sx;
  ctx.beginPath();
  if (spin > 0) {
    ctx.moveTo(-2, -4);
    ctx.lineTo(-2, 4);
    ctx.lineTo(2, 4);
  } else {
    ctx.moveTo(-5, 2);
    ctx.quadraticCurveTo(0, -4, 5, 2);
  }
  ctx.stroke();
  ctx.restore();
  // a glint as it turns face on
  if (k > 0.3 && Math.abs(spin) > 0.97) {
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU;
      const r = i % 2 ? 1.4 : 5;
      if (i) ctx.lineTo(cx + 5 + Math.cos(a) * r, cy - 6 + Math.sin(a) * r);
      else ctx.moveTo(cx + 5 + Math.cos(a) * r, cy - 6 + Math.sin(a) * r);
    }
    ctx.fill();
  }
}
