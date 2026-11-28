// The Endless Hallway's corridor (rebuilt 2026-11-28 for the manor's rework, from the player's OK'd
// concept; data/maps.js manor5, `painted: 'hallway'`; the chase, world/manor.js). Madame Velvet's own
// hall from x 2930 is hers (render/velvet/room.js).
//   drawHallBack     the corridor's walls (scenery.js, in place of a sky): each hall its own colour,
//                    striped paper with a motif, a panelled dado and chair rail, a crown moulding
//   drawHallGround   behind the walkers (scenery.js BEHIND_GROUND; the floor is painted): the halls'
//                    things (family portraits, side tables, grandfather clocks with live pendulums,
//                    washing lines of linen swaying, baskets, sconces), the endless mirrors, the doors
//                    (opening when their levers are pulled), the landings, the things to hop, the
//                    floorboards and the long runner rug
//   drawHallLever    a lever (render/manor.js draws the room's objects with it)
//   drawHallTrolley  Madame Velvet's tea trolley, riding over the things in its way (render/manor.js)
//   noteHall         the run's state for the drawing behind (render/manor.js calls it each frame)
import { TAU, lerp, rgba, drawPiece } from '../bossart/kit.js';
import { tablePiece, clockPiece, hallFramePiece, sconcePiece, basketPiece, hopPiece, landingPiece, leverPiece, doorFramePiece, doorLeafPiece, mirrorPiece, trolleyPiece, wheelPiece, HALLS, CLOCK, DOOR, TROLLEY, GILT, WOOD } from './parts.js';
import { sitterPiece } from '../gallery/family.js';

const ID = 'manor5';
const G = 380;
const END = 2930;
// (keep with data/maps.js manor5's terrain: x, width, height, what)
const HOPS = [[380, 26, 22, 'stool'], [600, 80, 16, 'rug'], [820, 46, 26, 'chair'], [1380, 50, 24, 'chair'], [1600, 26, 22, 'stool'], [1780, 72, 20, 'clock'], [2230, 50, 24, 'basket'], [2440, 60, 22, 'linen'], [2600, 70, 16, 'rug']];
const LANDINGS = [[970, 1000, 1110, 1140], [1890, 1920, 2030, 2060], [2690, 2720, 2790, 2820]];
const DOORS = [1180, 2100, 2860];
const MIRRORS = [1104, 2024, 2768];
const PORTRAITS = [[160, 0], [470, 2], [740, 1]];
const TABLES = [[300, 0], [900, 1], [2140, 1]];
const CLOCKS = [1290, 1500, 1690];
const LINES = [[2170, 2410], [2470, 2680]];
const BASKETS = [[2370, 1], [2560, 0]];
const SCONCES = [80, 360, 620, 1250, 1420, 1590, 1800, 2220, 2440, 2660, 2890];

const both = (ctx, pc) => {
  drawPiece(ctx, pc, 'line');
  drawPiece(ctx, pc, 'fill');
};
const at = (ctx, x, y, pc) => {
  ctx.save();
  ctx.translate(x, y);
  both(ctx, pc);
  ctx.restore();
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
// The floor's height at x (the map's terrain).
export function hallFloor(map, x) {
  const t = map.terrain;
  if (!t) return map.groundY;
  for (let i = 1; i < t.length; i++) {
    if (x < t[i][0] || i === t.length - 1) {
      if (t[i - 1][0] === t[i][0]) return Math.min(t[i - 1][1], t[i][1]);
      return t[i - 1][1] + ((t[i][1] - t[i - 1][1]) * (x - t[i - 1][0])) / (t[i][0] - t[i - 1][0]);
    }
  }
  return map.groundY;
}

// ---------- The walls ----------
const patterns = new Map();
function stripes(ctx, hall) {
  let p = patterns.get(hall.name);
  if (p) return p;
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = 48;
  c.height = 96;
  const g = c.getContext('2d');
  g.fillStyle = hall.wall[1];
  g.fillRect(0, 0, 48, 96);
  g.fillStyle = rgba(hall.wall[0], 0.7);
  g.fillRect(0, 0, 20, 96);
  g.fillStyle = rgba(hall.motif, 0.35);
  g.fillRect(20, 0, 2, 96);
  g.fillRect(44, 0, 2, 96);
  // a small motif in the wide stripe: a rose, a clock face, a sprig
  g.fillStyle = rgba(hall.motif, 0.5);
  g.beginPath();
  if (hall.name === 'clock') {
    g.arc(10, 30, 5, 0, TAU);
    g.moveTo(10 + 3, 78);
    g.arc(10, 78, 3, 0, TAU);
  } else if (hall.name === 'linen') {
    g.ellipse(10, 30, 3, 6, 0.4, 0, TAU);
    g.ellipse(10, 78, 3, 6, -0.4, 0, TAU);
  } else {
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * TAU;
      g.moveTo(10 + Math.cos(a) * 3 + 2.4, 30 + Math.sin(a) * 3);
      g.arc(10 + Math.cos(a) * 3, 30 + Math.sin(a) * 3, 2.4, 0, TAU);
    }
  }
  g.fill();
  p = ctx.createPattern(c, 'repeat');
  patterns.set(hall.name, p);
  return p;
}
export function drawHallBack(ctx, t, cam, width, height, time, layerY, air, map) {
  if (map?.id !== ID) return;
  ctx.fillStyle = '#2a1a2a';
  ctx.fillRect(0, 0, width, height);
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  for (const hall of HALLS) {
    const x0 = Math.max(hall.x0, cam.x - 10);
    const x1 = Math.min(hall.x1, cam.x + width + 10);
    if (x1 <= x0) continue;
    const pat = stripes(ctx, hall);
    ctx.fillStyle = pat ?? hall.wall[1];
    ctx.fillRect(x0, 0, x1 - x0, G);
    const sh = ctx.createLinearGradient(0, 0, 0, G);
    sh.addColorStop(0, 'rgba(20,8,24,0.5)');
    sh.addColorStop(0.35, 'rgba(20,8,24,0)');
    sh.addColorStop(1, 'rgba(20,8,24,0.25)');
    ctx.fillStyle = sh;
    ctx.fillRect(x0, 0, x1 - x0, G);
    // the crown moulding
    ctx.fillStyle = WOOD[2];
    ctx.fillRect(x0, 30, x1 - x0, 12);
    ctx.fillStyle = GILT[2];
    ctx.fillRect(x0, 42, x1 - x0, 2);
    // the dado: dark panelling, a gilt chair rail
    const dg = ctx.createLinearGradient(0, G - 92, 0, G);
    dg.addColorStop(0, WOOD[2]);
    dg.addColorStop(1, WOOD[4]);
    ctx.fillStyle = dg;
    ctx.fillRect(x0, G - 92, x1 - x0, 92);
    ctx.fillStyle = GILT[2];
    ctx.fillRect(x0, G - 96, x1 - x0, 4);
    ctx.fillStyle = rgba(GILT[0], 0.5);
    ctx.fillRect(x0, G - 96, x1 - x0, 1.2);
    ctx.strokeStyle = rgba(GILT[3], 0.5);
    ctx.lineWidth = 1.2;
    for (let x = Math.floor(x0 / 80) * 80 + 8; x < x1; x += 80) ctx.strokeRect(x, G - 82, 64, 62);
  }
  ctx.restore();
}

// ---------- Behind the walkers ----------
// (the run's state, for the doors and the clock: render/manor.js calls this each frame)
export function noteHall(world, open) {
  world.map.hallOpen = open;
  world.map.hallNow = world.now;
}
const vis = (cam, width, x0, x1) => x1 - cam.x > -60 && x0 - cam.x < width + 60;
export function drawHallGround(ctx, map, cam, width, time) {
  if (map.id !== ID) return;
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  // sconces, their candles alight
  for (const x of SCONCES) {
    if (!vis(cam, width, x - 30, x + 30)) continue;
    at(ctx, x, 150, sconcePiece());
    for (const s of [-1, 1]) flame(ctx, x + s * 12, 132, time, x + s);
    glow(ctx, x, 140, 70, '#ffcf8a', 0.2);
  }
  // the Portrait Corridor: the family, side tables
  for (const [x, who] of PORTRAITS) {
    if (!vis(cam, width, x - 40, x + 40)) continue;
    at(ctx, x, 214, hallFramePiece());
    ctx.save();
    ctx.translate(x, 214);
    ctx.beginPath();
    ctx.rect(-28, -38, 56, 76);
    ctx.clip();
    ctx.translate(0, 10);
    ctx.scale(0.62, 0.62);
    both(ctx, sitterPiece(who, 'calm'));
    ctx.restore();
  }
  for (const [x, k] of TABLES) if (vis(cam, width, x - 40, x + 40)) at(ctx, x, G, tablePiece(k));
  // the Clock Corridor: grandfather clocks, their pendulums swinging, their hands telling the time
  const now = map.hallNow ?? time;
  for (const x of CLOCKS) {
    if (!vis(cam, width, x - 30, x + 30)) continue;
    at(ctx, x, G, clockPiece());
    // the pendulum, eased at both ends of its swing
    const sw = Math.sin(now * Math.PI) * 0.1;
    const py = G + CLOCK.pendY;
    ctx.save();
    ctx.beginPath();
    ctx.rect(x - 9, G - 110, 18, 62);
    ctx.clip();
    ctx.strokeStyle = GILT[2];
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(x, py);
    ctx.lineTo(x + Math.sin(sw) * 52, py + Math.cos(sw) * 52);
    ctx.stroke();
    ctx.fillStyle = GILT[1];
    ctx.beginPath();
    ctx.arc(x + Math.sin(sw) * 56, py + Math.cos(sw) * 56, 5, 0, TAU);
    ctx.fill();
    ctx.restore();
    // the hands (a ticking second hand that eases into each tick)
    const cy = G + CLOCK.dialY;
    const tick = Math.floor(now) + ease((now % 1) / 0.2);
    for (const [len, a, w] of [[8, (now / 60) * TAU, 1.6], [11, (tick / 60) * TAU, 0.9]]) {
      ctx.strokeStyle = '#3a2a30';
      ctx.lineWidth = w;
      ctx.beginPath();
      ctx.moveTo(x, cy);
      ctx.lineTo(x + Math.sin(a) * len, cy - Math.cos(a) * len);
      ctx.stroke();
    }
  }
  // the Linen Corridor: washing lines of linen swaying a little, baskets
  for (const [a, b] of LINES) {
    if (!vis(cam, width, a, b)) continue;
    washing(ctx, a, b, time);
  }
  for (const [x, full] of BASKETS) if (vis(cam, width, x - 30, x + 30)) at(ctx, x, G, basketPiece(full));
  // the endless mirrors
  for (const x of MIRRORS) if (vis(cam, width, x - 40, x + 40)) {
    at(ctx, x, G, mirrorPiece());
    // a glint passing down the glass now and then
    const u = (time * 0.2 + x * 0.001) % 1;
    if (u < 0.3) glow(ctx, x - 10 + u * 40, G - 190 + u * 300, 16, '#ffffff', 0.25 * Math.sin((u / 0.3) * Math.PI));
  }
  // the doors: their frames, and the two leaves, swung open once their lever is pulled
  const open = map.hallOpen ?? [];
  DOORS.forEach((x, i) => {
    if (!vis(cam, width, x - 60, x + 60)) return;
    at(ctx, x, G, doorFramePiece());
    const o = open[i] ? 1 : 0;
    map.hallSwing ??= [0, 0, 0];
    map.hallSwing[i] += (o - map.hallSwing[i]) * 0.08;
    const k = ease(map.hallSwing[i]);
    if (k > 0.05) glow(ctx, x, G - 70, 80, '#ffd8a8', 0.3 * k);
    for (const s of [-1, 1]) {
      ctx.save();
      ctx.translate(x + s * DOOR.w / 2, G);
      ctx.transform(-s * Math.cos(k * 1.35), -k * 0.08, 0, 1, 0, 0);
      both(ctx, doorLeafPiece());
      ctx.restore();
    }
  });
  // the landings, the things to hop
  for (const [a0, x0, x1, a1] of LANDINGS) if (vis(cam, width, a0, a1)) at(ctx, 0, G, landingPiece(a0, x0, x1, a1, 40));
  for (const [x, w, h, kind] of HOPS) if (vis(cam, width, x - 10, x + w + 10)) at(ctx, x, G, hopPiece(kind, w, h));
  // the floor: polished boards, and the long runner rug down the corridor
  const x0 = Math.max(0, Math.floor((cam.x - 40) / 40) * 40);
  const x1 = Math.min(3600, cam.x + width + 40);
  const fg = ctx.createLinearGradient(0, G, 0, G + 50);
  fg.addColorStop(0, WOOD[2]);
  fg.addColorStop(1, WOOD[4]);
  ctx.fillStyle = fg;
  ctx.fillRect(x0, G, x1 - x0, 60);
  ctx.strokeStyle = rgba(WOOD[4], 0.7);
  ctx.lineWidth = 1;
  for (let x = x0; x < x1; x += 40) {
    ctx.beginPath();
    ctx.moveTo(x, G + 4);
    ctx.lineTo(x - 8, G + 40);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,220,180,0.25)';
  ctx.fillRect(x0, G, x1 - x0, 1.6);
  if (x0 < END) {
    const r1 = Math.min(x1, END);
    ctx.fillStyle = '#8a2a3e';
    ctx.fillRect(x0, G + 4, r1 - x0, 14);
    ctx.fillStyle = GILT[2];
    ctx.fillRect(x0, G + 5, r1 - x0, 1.4);
    ctx.fillRect(x0, G + 16, r1 - x0, 1.4);
    ctx.fillStyle = rgba(GILT[1], 0.8);
    for (let x = Math.floor(x0 / 26) * 26; x < r1; x += 26) {
      ctx.beginPath();
      ctx.moveTo(x, G + 11);
      ctx.lineTo(x + 5, G + 8);
      ctx.lineTo(x + 10, G + 11);
      ctx.lineTo(x + 5, G + 14);
      ctx.closePath();
      ctx.fill();
    }
  }
  ctx.restore();
}
function flame(ctx, x, y, time, k) {
  const f = 1 + 0.08 * Math.sin(time * 5.3 + k) * Math.sin(time * 2.1 + k * 2);
  glow(ctx, x, y - 3, 18, '#ffd08a', 0.35);
  ctx.fillStyle = '#ffb04a';
  ctx.beginPath();
  ctx.ellipse(x, y - 3 * f, 2.4, 4.6 * f, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#fff4d0';
  ctx.beginPath();
  ctx.ellipse(x, y - 2 * f, 1.1, 2.6 * f, 0, 0, TAU);
  ctx.fill();
}
// A washing line from a to b with sheets, pillowcases, aprons and a sock, pegged, swaying a little.
const WASH = ['#fffaf2', '#ffd6e0', '#d6e8ff', '#fff0c8', '#e8f6e0'];
function washing(ctx, a, b, time) {
  const y0 = 96;
  const sag = 24;
  const at2 = (u) => [lerp(a, b, u), y0 + Math.sin(u * Math.PI) * sag];
  ctx.strokeStyle = '#d8d0c0';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  for (let k = 0; k <= 20; k++) {
    const [x, y] = at2(k / 20);
    if (k) ctx.lineTo(x, y);
    else ctx.moveTo(x, y);
  }
  ctx.stroke();
  for (const [x, y] of [at2(0), at2(1)]) {
    ctx.fillStyle = GILT[2];
    ctx.beginPath();
    ctx.arc(x, y, 3, 0, TAU);
    ctx.fill();
  }
  const n = Math.round((b - a) / 54);
  for (let k = 0; k < n; k++) {
    const u = (k + 0.5) / n;
    const [x, y] = at2(u);
    const c = WASH[(k + Math.round(a)) % WASH.length];
    const sway = Math.sin(time * 1.1 + k * 0.9 + a) * 0.06;
    const kind = (k + Math.round(a / 7)) % 3;
    const w = kind === 2 ? 14 : 30;
    const h = kind === 0 ? 46 : kind === 1 ? 30 : 22;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(sway);
    ctx.fillStyle = c;
    ctx.strokeStyle = 'rgba(120,100,90,0.6)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    if (kind === 2) {
      // a little sock
      ctx.moveTo(-5, 0);
      ctx.lineTo(5, 0);
      ctx.lineTo(5, 14);
      ctx.quadraticCurveTo(12, 16, 12, 22);
      ctx.lineTo(0, 22);
      ctx.quadraticCurveTo(-5, 22, -5, 14);
    } else {
      ctx.moveTo(-w / 2, 0);
      ctx.lineTo(w / 2, 0);
      ctx.quadraticCurveTo(w / 2 + 2, h * 0.6, w / 2 - 1, h);
      for (let s = 0; s < 4; s++) ctx.quadraticCurveTo(w / 2 - (s + 0.5) * (w / 4), h + 3, w / 2 - (s + 1) * (w / 4), h);
      ctx.quadraticCurveTo(-w / 2 - 2, h * 0.6, -w / 2, 0);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    if (kind === 0) {
      ctx.strokeStyle = 'rgba(200,170,160,0.5)';
      ctx.beginPath();
      ctx.moveTo(-w / 2 + 4, h - 8);
      ctx.lineTo(w / 2 - 4, h - 8);
      ctx.stroke();
    }
    ctx.fillStyle = WOOD[1];
    ctx.fillRect(-w / 2 + 2, -3, 3, 6);
    ctx.fillRect(w / 2 - 5, -3, 3, 6);
    ctx.restore();
  }
}

// ---------- The levers and the trolley ----------
export function drawHallLever(ctx, x, y, on, time) {
  if (!on) glow(ctx, x + 10, y - 58, 18, '#ff9ab0', 0.3 + 0.15 * Math.sin(time * 4));
  else glow(ctx, x, y - 36, 22, '#8affb0', 0.3);
  at(ctx, x, y, leverPiece(on));
}
// (x on screen, the room's map for the floor's height under it, its state)
export function drawHallTrolley(ctx, map, c, cam, time) {
  const wx = c.x;
  // it rides over whatever's in its way: the floor under its wheels, the higher of the two
  const fy = Math.min(hallFloor(map, wx - 30), hallFloor(map, wx + 30));
  const rolling = c.state === 'rolling';
  const bob = rolling ? Math.abs(Math.sin(time * 14)) * 1.4 : 0;
  const x = wx - cam.x;
  const y = fy - cam.y - bob;
  // dust kicked up behind it
  if (rolling) for (let k = 0; k < 3; k++) {
    const u = (time * 2 + k / 3) % 1;
    ctx.fillStyle = `rgba(230,220,240,${0.5 * (1 - u)})`;
    ctx.beginPath();
    ctx.arc(x - 48 - u * 30, y - 6 - u * 8, 3 + u * 4, 0, TAU);
    ctx.fill();
  }
  ctx.save();
  ctx.translate(x, y);
  both(ctx, trolleyPiece());
  for (const dx of TROLLEY.wheels) {
    ctx.save();
    ctx.translate(dx, TROLLEY.wheelY + bob);
    ctx.rotate(wx / TROLLEY.wheelR);
    both(ctx, wheelPiece());
    ctx.restore();
  }
  ctx.restore();
  // the cups rattling on top
  if (rolling) for (let k = 0; k < 2; k++) {
    const u = (time * 3 + k * 0.5) % 1;
    ctx.fillStyle = `rgba(255,255,255,${0.6 * (1 - u)})`;
    ctx.font = 'bold 8px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('♪', x + 16 + k * 8, y - 96 - u * 14);
  }
}
