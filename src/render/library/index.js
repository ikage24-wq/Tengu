// The Library (rebuilt 2026-11-28 for the manor's rework, from the player's OK'd concept; data/maps.js
// manor4, `painted: 'library'`; its books and storms, world/manor.js). Four floors of shelves round a
// tall hall, rolling ladders between them, the great round window at the top.
//   drawLibraryBack    the back wall (scenery.js, in place of a sky): shelf bays floor to ceiling, the
//                      round window and its moonbeam
//   drawLibraryGround  behind the walkers (scenery.js BEHIND_GROUND; the floor is painted): the end
//                      windows, each lost book's gap on the shelves (glowing till it's home, then its
//                      spine), the Reading Room's fireplace and fire, armchairs, desks and lamps, the
//                      globe, the Map Room's table, the parquet floor and rug
//   drawLibraryLedge   the catwalks (terrain.js 'lbWalk')
//   drawLibraryLadder  the rolling ladders (scenery.js drawRopes, `look.ropes: 'library'`)
//   drawLibraryBook    a lost book, flying (flapping), held still to be caught, carried over its
//                      carrier's head, or blown back to its perch (render/manor.js)
//   drawLibraryStorm   a page storm: the upwind window banging open, pages streaming across the floor
import { TAU, lerp, rgba, drawPiece } from '../bossart/kit.js';
import { bayPiece, walkPiece, ladderPiece, windowPiece, fireplacePiece, armchairPiece, deskPiece, globePiece, mapTablePiece, coverPiece, spinePiece, BAY, WINDOW, BOOKC, WALNUT, BRASS } from './parts.js';
import { phase } from '../phase.js';

const ID = 'manor4';
const FLOORS = [1100, 920, 740, 560];
const TOP = 380;
const FIRE = { x: 750, y: 1100 };
const CHAIRS = [[610, 1], [890, -1]];
const DESKS = [[300, 1100], [1200, 1100], [1040, 740], [470, 560]];
const GLOBE = [1380, 1100];
const MAPTABLE = [760, 740];
// the lit lamps on the desks, for their glow (each desk's lamp sits up left of its middle)
const LAMPS = DESKS.map(([x, y]) => [x - 6, y - 58]);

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
const at = (ctx, x, y, pc) => {
  ctx.save();
  ctx.translate(x, y);
  both(ctx, pc);
  ctx.restore();
};

// ---------- The back wall ----------
export function drawLibraryBack(ctx, t, cam, width, height, time, layerY, air, map) {
  if (map?.id !== ID) return;
  ctx.fillStyle = '#1e1008';
  ctx.fillRect(0, 0, width, height);
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  // the shelf bays, a band of them up the wall behind each floor, and one more over the top floor
  const bands = [...FLOORS, TOP + BAY.h];
  bands.forEach((fy, bi) => {
    if (fy < cam.y - 10 || fy - BAY.h > cam.y + height + 10) return;
    for (let x = Math.floor(cam.x / BAY.w) * BAY.w; x < cam.x + width + 10; x += BAY.w) {
      if (x < 0 || x >= 1500) continue;
      if (bi >= 3 && x + BAY.w > WINDOW.x - WINDOW.r - 24 && x < WINDOW.x + WINDOW.r + 24) continue;
      at(ctx, x, fy, bayPiece((x / BAY.w * 7 + bi * 5) % 8));
    }
  });
  // the great round window and the moon's light falling from it down the hall
  if (cam.y < WINDOW.y + WINDOW.r + 40) {
    ctx.fillStyle = '#2a160c';
    ctx.fillRect(WINDOW.x - WINDOW.r - 24, TOP - 10, (WINDOW.r + 24) * 2, BAY.h + 20);
    at(ctx, WINDOW.x, WINDOW.y, windowPiece());
    glow(ctx, WINDOW.x, WINDOW.y, WINDOW.r * 1.6, '#c8d0ff', 0.18);
  }
  ctx.restore();
}

// ---------- Behind the walkers ----------
const vis = (cam, width, x0, x1, y0, y1) => x1 - cam.x > -40 && x0 - cam.x < width + 40 && y1 > cam.y - 40 && y0 < cam.y + 400;
export function drawLibraryGround(ctx, map, cam, width, time) {
  if (map.id !== ID) return;
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  // the moonbeam from the round window, down through the hall
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const mg = ctx.createLinearGradient(0, WINDOW.y, 0, 1100);
  mg.addColorStop(0, 'rgba(170,180,255,0.2)');
  mg.addColorStop(1, 'rgba(170,180,255,0)');
  ctx.fillStyle = mg;
  ctx.beginPath();
  ctx.moveTo(WINDOW.x - 80, WINDOW.y + 60);
  ctx.lineTo(WINDOW.x + 80, WINDOW.y + 60);
  ctx.lineTo(WINDOW.x + 230, 1100);
  ctx.lineTo(WINDOW.x - 230, 1100);
  ctx.closePath();
  ctx.fill();
  // dust in the beam
  for (let k = 0; k < 10; k++) {
    const u = (time * 0.04 + k * 0.1) % 1;
    const x = WINDOW.x + Math.sin(k * 2.3 + time * 0.3) * (60 + u * 120);
    const y = WINDOW.y + 80 + u * 600;
    ctx.fillStyle = `rgba(230,236,255,${0.5 * Math.sin(u * Math.PI)})`;
    ctx.beginPath();
    ctx.arc(x, y, 1.3, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
  // the windows at both ends of each floor (where the page storms blow in)
  for (const fy of FLOORS) for (const wx of [24, 1476]) {
    if (!vis(cam, width, wx - 30, wx + 30, fy - 160, fy)) continue;
    endWindow(ctx, wx, fy, map.libStorm?.on && Math.abs(map.libStorm.on.y - fy) < 40 && (map.libStorm.on.dir > 0 ? wx < 750 : wx > 750) ? ease((map.libStorm.on.t) / 0.4) : 0);
  }
  // each lost book's gap on the shelves: glowing in its colour till it's home; then its spine
  for (const o of map.libBooks ?? []) {
    const [gx, gy] = o.gap;
    if (!vis(cam, width, gx - 40, gx + 40, gy - 120, gy)) continue;
    const sy = gy - 49;
    const C = BOOKC[o.sign].c;
    if (o.done) {
      at(ctx, gx, sy, spinePiece(o.sign));
      const since = (map.libNow ?? time) - (o.shelvedAt ?? -9);
      if (since < 1.6) for (let k = 0; k < 8; k++) {
        const a = (k / 8) * TAU;
        const u = since / 1.6;
        ctx.fillStyle = `rgba(255,236,180,${1 - u})`;
        ctx.beginPath();
        ctx.arc(gx + Math.cos(a) * (10 + u * 26), sy - 14 + Math.sin(a) * (10 + u * 26), 2.2, 0, TAU);
        ctx.fill();
      }
      continue;
    }
    const pulse = 0.6 + 0.4 * Math.sin(time * 3 + o.sign);
    glow(ctx, gx, sy - 14, 56, C[1], 0.6 * pulse);
    glow(ctx, gx, sy - 14, 20, '#ffffff', 0.3 * pulse);
    ctx.fillStyle = '#0e0604';
    ctx.fillRect(gx - 7, sy - 30, 14, 30);
    ctx.strokeStyle = rgba(C[1], 0.9);
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 3]);
    ctx.lineDashOffset = -time * 8;
    ctx.strokeRect(gx - 7, sy - 30, 14, 30);
    ctx.setLineDash([]);
    // its sign, floating over the gap
    ctx.save();
    ctx.translate(gx, sy - 46 + Math.sin(time * 2 + o.sign) * 2);
    ctx.scale(1.4, 1.4);
    glow(ctx, 0, 0, 12, '#fff6dc', 0.5);
    drawSign(ctx, o.sign, C);
    ctx.restore();
  }
  // the Reading Room: the fireplace and its fire, armchairs, the rug
  if (vis(cam, width, FIRE.x - 120, FIRE.x + 120, FIRE.y - 200, FIRE.y)) {
    at(ctx, FIRE.x, FIRE.y, fireplacePiece());
    fire(ctx, FIRE.x, FIRE.y - 14, time);
    for (const s of [-1, 1]) {
      flame(ctx, FIRE.x + s * 70, FIRE.y - 196, time, s);
    }
    glow(ctx, FIRE.x, FIRE.y - 40, 200, '#ffa860', 0.22 + 0.04 * Math.sin(time * 5.2) * Math.sin(time * 1.7));
  }
  for (const [x, f] of CHAIRS) if (vis(cam, width, x - 40, x + 40, 1020, 1100)) at(ctx, x, 1100, armchairPiece(f));
  for (const [x, y] of DESKS) if (vis(cam, width, x - 50, x + 50, y - 80, y)) at(ctx, x, y, deskPiece());
  for (const [x, y] of LAMPS) if (vis(cam, width, x - 70, x + 70, y - 70, y + 70)) {
    glow(ctx, x - 6, y + 4, 70, '#ffe0a0', 0.28);
    glow(ctx, x - 6, y + 10, 26, '#fff4d0', 0.35);
  }
  if (vis(cam, width, GLOBE[0] - 40, GLOBE[0] + 40, 1000, 1100)) at(ctx, GLOBE[0], GLOBE[1], globePiece());
  if (vis(cam, width, MAPTABLE[0] - 100, MAPTABLE[0] + 100, 680, 740)) at(ctx, MAPTABLE[0], MAPTABLE[1], mapTablePiece());
  // the Reading Room's floor: herringbone parquet, a rug before the fire
  if (FLOORS[0] < cam.y + 400) {
    const y = FLOORS[0];
    const x0 = Math.floor(Math.max(0, cam.x - 40) / 24) * 24;
    for (let x = x0; x < Math.min(1500, cam.x + width + 40); x += 24) {
      for (let r = 0; r < 3; r++) {
        ctx.fillStyle = (x / 24 + r) % 2 ? WALNUT[1] : WALNUT[2];
        ctx.beginPath();
        ctx.moveTo(x, y + r * 10);
        ctx.lineTo(x + 12, y + r * 10 + 5);
        ctx.lineTo(x + 24, y + r * 10);
        ctx.lineTo(x + 24, y + r * 10 + 10);
        ctx.lineTo(x + 12, y + r * 10 + 15);
        ctx.lineTo(x, y + r * 10 + 10);
        ctx.closePath();
        ctx.fill();
      }
    }
    ctx.fillStyle = 'rgba(255,220,170,0.25)';
    ctx.fillRect(cam.x - 40, y, width + 80, 2);
    const fg = ctx.createLinearGradient(0, y + 30, 0, y + 80);
    fg.addColorStop(0, WALNUT[4]);
    fg.addColorStop(1, '#140a06');
    ctx.fillStyle = fg;
    ctx.fillRect(cam.x - 40, y + 30, width + 80, 60);
    // the rug: a border, a medallion
    if (vis(cam, width, 560, 940, y, y + 30)) {
      ctx.fillStyle = '#7a2434';
      ctx.fillRect(580, y + 2, 340, 22);
      ctx.strokeStyle = BRASS[1];
      ctx.lineWidth = 2;
      ctx.strokeRect(586, y + 5, 328, 16);
      ctx.fillStyle = '#c8604a';
      ctx.beginPath();
      ctx.ellipse(750, y + 13, 40, 6, 0, 0, TAU);
      ctx.fill();
      for (let k = 0; k < 18; k++) {
        ctx.fillStyle = BRASS[1];
        ctx.fillRect(580 + k * 19, y + 24, 2, 4);
      }
    }
  }
  ctx.restore();
}
function drawSign(ctx, k, C) {
  ctx.fillStyle = rgba(C[1], 0.95);
  ctx.strokeStyle = rgba(C[3], 0.9);
  ctx.lineWidth = 1;
  ctx.beginPath();
  if (k === 0) {
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * TAU - Math.PI / 2;
      ctx.moveTo(Math.cos(a) * 3.4 + 3, Math.sin(a) * 3.4);
      ctx.arc(Math.cos(a) * 3.4, Math.sin(a) * 3.4, 3, 0, TAU);
    }
  } else if (k === 1) {
    ctx.arc(0, 0, 6, 0.6, TAU - 0.6);
    ctx.quadraticCurveTo(-1, 0, Math.cos(0.6) * 6, Math.sin(0.6) * 6);
  } else {
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * TAU - Math.PI / 2;
      const r = i % 2 ? 2.6 : 6.4;
      if (i) ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      else ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath();
  }
  ctx.fill();
  ctx.stroke();
}
function flame(ctx, x, y, time, k) {
  const f = 1 + 0.08 * Math.sin(time * 5.3 + k) * Math.sin(time * 2.1 + k * 2);
  glow(ctx, x, y - 3, 20, '#ffd08a', 0.35);
  ctx.fillStyle = '#ffb04a';
  ctx.beginPath();
  ctx.ellipse(x, y - 3 * f, 2.6, 5 * f, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#fff4d0';
  ctx.beginPath();
  ctx.ellipse(x, y - 2 * f, 1.2, 2.8 * f, 0, 0, TAU);
  ctx.fill();
}
// The fire in the grate: tongues of flame swaying, a bright heart, sparks lifting, all eased.
function fire(ctx, x, y, time) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let k = 0; k < 7; k++) {
    const dx = (k - 3) * 9;
    const h = 30 + 18 * Math.abs(Math.sin(k * 1.7)) + 8 * Math.sin(time * 3.2 + k * 1.3);
    const sway = Math.sin(time * 2.4 + k) * 4;
    const g = ctx.createLinearGradient(0, y, 0, y - h);
    g.addColorStop(0, 'rgba(255,160,60,0.85)');
    g.addColorStop(0.6, 'rgba(255,110,40,0.55)');
    g.addColorStop(1, 'rgba(255,90,40,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(x + dx - 9, y);
    ctx.quadraticCurveTo(x + dx - 8 + sway * 0.4, y - h * 0.5, x + dx + sway, y - h);
    ctx.quadraticCurveTo(x + dx + 8 + sway * 0.4, y - h * 0.5, x + dx + 9, y);
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(255,240,200,0.8)';
  ctx.beginPath();
  ctx.ellipse(x, y - 6, 24, 7, 0, 0, TAU);
  ctx.fill();
  for (let k = 0; k < 5; k++) {
    const u = (time * 0.5 + k * 0.2) % 1;
    ctx.fillStyle = `rgba(255,200,120,${1 - u})`;
    ctx.beginPath();
    ctx.arc(x + Math.sin(k * 2 + time) * 14, y - 20 - u * 70, 1.6, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}
// A tall narrow window at a floor's end, its shutter swinging open (o 0..1) when a storm blows in.
function endWindow(ctx, x, fy, o) {
  const top = fy - 150;
  ctx.fillStyle = WALNUT[3];
  ctx.fillRect(x - 22, top - 6, 44, 116);
  const g = ctx.createLinearGradient(0, top, 0, top + 104);
  g.addColorStop(0, '#3a4a8a');
  g.addColorStop(1, '#7a8ad0');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(x - 16, top + 104);
  ctx.lineTo(x - 16, top + 16);
  ctx.arc(x, top + 16, 16, Math.PI, 0);
  ctx.lineTo(x + 16, top + 104);
  ctx.fill();
  ctx.strokeStyle = WALNUT[3];
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x, top);
  ctx.lineTo(x, top + 104);
  ctx.moveTo(x - 16, top + 52);
  ctx.lineTo(x + 16, top + 52);
  ctx.stroke();
  // the shutter: a walnut leaf, swung open in the storm
  const k = Math.cos(o * 1.3);
  const side = x < 750 ? 1 : -1;
  ctx.save();
  ctx.translate(x + side * 18, top);
  ctx.scale(side * k, 1);
  ctx.fillStyle = WALNUT[2];
  ctx.fillRect(-34, -4, 34, 112);
  ctx.strokeStyle = WALNUT[4];
  ctx.lineWidth = 1.6;
  for (const y of [14, 50, 86]) ctx.strokeRect(-30, y, 26, 24);
  ctx.restore();
}

// ---------- The catwalks and ladders ----------
export function drawLibraryLedge(ctx, x, y, w) {
  ctx.save();
  ctx.translate(x, y);
  both(ctx, walkPiece(w));
  ctx.restore();
}
export function drawLibraryLadder(ctx, r, cam) {
  const len = Math.round(r.bottom - r.top);
  ctx.save();
  ctx.translate(r.x - cam.x + 5, r.top - cam.y);
  both(ctx, ladderPiece(len));
  ctx.restore();
}

// ---------- A lost book ----------
// (x, y on screen: its perch, or its gap while carried.) Flying, it flaps its covers like wings and
// bobs; held still to be caught, it folds and trembles; carried, it bobs over its carrier's head; blown
// loose, it tumbles back to its perch.
export function drawLibraryBook(ctx, x, y, o, time, now) {
  const C = BOOKC[o.sign].c;
  let bx;
  let by;
  let flap;
  if (o.carrier) {
    bx = x + (o.fx - o.x);
    by = y + (o.fy - o.y) - 74 + Math.sin(now * 3) * 2;
    flap = 0.3 + 0.2 * Math.sin(now * 6);
  } else if (o.lostAt != null && now - o.lostAt < 0.9) {
    const u = ease((now - o.lostAt) / 0.9);
    bx = x + lerp(o.lostFrom[0] - o.home, 0, u);
    by = lerp(y + (o.lostFrom[1] - o.perch) - 74, y - 46, u) - Math.sin(u * Math.PI) * 40;
    flap = 0.5 + 0.5 * Math.sin(now * 22);
  } else {
    const held = o.progress > 0 && o.progress < 1;
    bx = x;
    by = y - 46 + (held ? 0 : Math.sin(now * 2.2 + o.sign) * 6);
    flap = held ? 0.1 + 0.05 * Math.sin(now * 30) : 0.5 + 0.45 * Math.sin(now * 9 + o.sign);
  }
  glow(ctx, bx, by, 34, C[1], 0.35);
  ctx.save();
  ctx.translate(bx, by);
  // the pages between the covers
  ctx.fillStyle = '#fff8ec';
  ctx.beginPath();
  ctx.moveTo(0, -9);
  ctx.lineTo(-16 * Math.cos(flap * 1.1), -9 - 4 * Math.sin(flap * 1.1));
  ctx.lineTo(-16 * Math.cos(flap * 1.1), 9 - 4 * Math.sin(flap * 1.1));
  ctx.lineTo(0, 9);
  ctx.lineTo(16 * Math.cos(flap * 1.1), 9 - 4 * Math.sin(flap * 1.1));
  ctx.lineTo(16 * Math.cos(flap * 1.1), -9 - 4 * Math.sin(flap * 1.1));
  ctx.closePath();
  ctx.fill();
  // the two covers, each turned up about the spine by the flap
  for (const s of [-1, 1]) {
    ctx.save();
    ctx.transform(s * Math.cos(flap * 1.3), -Math.sin(flap * 1.3) * 0.4, 0, 1, 0, 0);
    both(ctx, coverPiece(o.sign));
    ctx.restore();
  }
  ctx.fillStyle = C[3];
  ctx.fillRect(-1.4, -10, 2.8, 20);
  ctx.restore();
  // a sparkle trail while flying
  if (!o.carrier) for (let k = 0; k < 3; k++) {
    const u = (now * 1.2 + k / 3) % 1;
    ctx.fillStyle = `rgba(255,246,214,${0.7 * (1 - u)})`;
    ctx.beginPath();
    ctx.arc(bx - Math.cos(now * 0.9) * u * 24, by + 6 + u * 10, 1.6, 0, TAU);
    ctx.fill();
  }
}

// ---------- A page storm ----------
// Pages streaming across the storm's floor from the window it blows in at, wind streaks, slow at the
// warning and then a gale.
export function drawLibraryStorm(ctx, world, cam, time) {
  const st = world.dungeon?.room?.storm?.on;
  // (for the end windows and the shelved books' sparkle, drawn behind: the run's clock and storm)
  world.map.libStorm = world.dungeon?.room?.storm ?? null;
  world.map.libNow = world.now;
  if (!st) return;
  const y = st.y - cam.y;
  const on = st.t > st.warn;
  const n = on ? 30 : 10;
  ctx.save();
  for (let k = 0; k < 4 && on; k++) {
    const yy = y - 20 - k * 22;
    const off = (time * 900 + k * 160) % 900;
    ctx.strokeStyle = 'rgba(255,248,236,0.35)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    for (let x = -300 + off * (st.dir > 0 ? 1 : -1); x < 940; x += 300) {
      ctx.moveTo(x, yy);
      ctx.quadraticCurveTo(x + 60 * st.dir, yy - 8, x + 140 * st.dir, yy);
    }
    ctx.stroke();
  }
  for (let k = 0; k < n; k++) {
    const u = (phase(world.dungeon?.room?.storm ?? null, 'library:pages', time, on ? 1.3 : 0.4) + k * 0.137) % 1;
    const px = st.dir > 0 ? u * 700 - 30 : 670 - u * 700;
    const py = y - 12 - ((k * 37) % 90) + Math.sin(time * 6 + k) * 6;
    ctx.save();
    ctx.globalAlpha = on ? 0.9 : 0.45;
    ctx.translate(px, py);
    ctx.rotate(time * 5 + k);
    ctx.scale(1, 0.4 + 0.6 * Math.abs(Math.cos(time * 4 + k)));
    ctx.fillStyle = k % 3 ? '#fff8ec' : '#f0e2c8';
    ctx.strokeStyle = 'rgba(120,90,60,0.6)';
    ctx.lineWidth = 0.7;
    ctx.fillRect(-5, -4, 10, 8);
    ctx.strokeRect(-5, -4, 10, 8);
    ctx.strokeStyle = 'rgba(120,90,60,0.4)';
    for (let l = -2; l <= 2; l += 2) {
      ctx.beginPath();
      ctx.moveTo(-3.6, l);
      ctx.lineTo(3.6, l);
      ctx.stroke();
    }
    ctx.restore();
  }
  ctx.restore();
}
export const LIBRARY_ROPES = 'library';
