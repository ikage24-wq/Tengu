// Rootwood Hollow's rooms on screen (world/hollow.js): the bounce mushrooms, the sap flooding the Root Gate, Gnarlroot's closing root walls and his open heart, the
// roots dropping from the tunnel ceiling, the Sprouts cheering behind the group, and the dark (the
// Hollow Entrance) with light only around the group, the lit
// glowcaps, the warnings, and the doors.

import { R, E, T, F, mix } from './pixel.js';
import { ramp } from './propkit.js';
import { art, place, face } from './scenery.js';
import { drawSprout, JOIN, SMALL } from './brambletunnels/folk.js';
import { drawRootGateSap } from './rootgate/index.js';
import { groupOf } from '../world/dungeon.js';
import { VW } from '../input.js';

const TAU = Math.PI * 2;

// Mother Alder's lullaby (world/alder.js), a line a cast: in a soft ivory bubble edged in her moss green, the line
// coming word by word over the cast as she sings it, each word settling in with a little bob, a few notes drifting
// up off it; held a moment after, then fading. (Her own lettering: a gentle italic serif, like a song sheet.)
const SUNG = new WeakMap();
function drawLullaby(ctx, say, now, bx, my, side, wide, left) {
  const since = now - say.at;
  const after = since - say.dur;
  if (after > 1.4 || since < 0) return;
  const words = say.line.split(' ');
  const u = Math.max(0, Math.min(1, since / (say.dur * 0.85)));
  const shown = Math.ceil(words.length * u);
  ctx.save();
  ctx.textBaseline = 'middle';
  ctx.globalAlpha = after > 0 ? 1 - Math.max(0, (after - 0.8) / 0.6) : Math.min(1, since / 0.25);
  ctx.font = 'italic 700 14px Alegreya, Georgia, serif';
  const space = ctx.measureText(' ').width;
  const ww = words.map((w) => ctx.measureText(w).width);
  const full = ww.reduce((a, b) => a + b, 0) + space * (words.length - 1);
  const bw = full + 30;
  const bh = 26;
  // (beside her, at her mouth, on the side she has her back to: over her head is her health bar's place; on her other side
  // if there's no room for it there)
  // (chosen as the line starts and kept to its end)
  if (!SUNG.has(say)) SUNG.set(say, (side > 0 ? bx + 64 + bw > wide : bx - 64 - bw < left) ? -side : side);
  side = SUNG.get(say);
  // (and never off the edge of the screen, or under the group's list down its left: `left`)
  const x = Math.max(left + bw / 2 + 5, Math.min(wide - bw / 2 - 5, bx + side * (44 + bw / 2)));
  const y = my + 2;
  const mx = bx + side * 27;
  const e = x - side * (bw / 2);
  // the bubble, its tail drawn out to her
  ctx.fillStyle = '#fffaf0';
  ctx.strokeStyle = '#3f7a62';
  ctx.lineWidth = 1.6;
  const box = new Path2D();
  box.roundRect(x - bw / 2, y - bh / 2, bw, bh, 13);
  const tail = new Path2D();
  tail.moveTo(e + side * 9, y - 8);
  tail.quadraticCurveTo(e - side * 4, y - 4, mx, my);
  tail.quadraticCurveTo(e - side * 3, y + 5, e + side * 9, y + 9);
  tail.closePath();
  for (const q of [box, tail]) ctx.stroke(q);
  for (const q of [box, tail]) ctx.fill(q);
  // a little leaf at its corner
  ctx.fillStyle = '#7fc48a';
  ctx.beginPath();
  ctx.ellipse(x + side * (bw / 2 - 6), y - bh / 2 + 2, 5, 2.6, side * -0.6, 0, Math.PI * 2);
  ctx.fill();
  // the line, word by word
  let cx = x - full / 2;
  for (let k = 0; k < words.length; k++) {
    if (k < shown) {
      const when = (k / words.length) * say.dur * 0.85;
      const pop = Math.min(1, (since - when) / 0.3);
      const ly = y + 1 - (1 - pop) * 5 + Math.sin(now * 2.4 + k * 0.9) * 0.7;
      ctx.globalAlpha *= 1;
      ctx.fillStyle = k === shown - 1 && after <= 0 ? '#2f6f58' : '#4a3a44';
      ctx.save();
      ctx.globalAlpha = (after > 0 ? 1 - Math.max(0, (after - 0.8) / 0.6) : 1) * pop;
      ctx.fillText(words[k], cx, ly);
      ctx.restore();
    }
    cx += ww[k] + space;
  }
  // notes drifting up off it while she sings
  if (after <= 0.6) {
    ctx.font = '700 11px Nunito, sans-serif';
    for (let i = 0; i < 3; i++) {
      const v = ((now * 0.45 + i / 3) % 1 + 1) % 1;
      ctx.save();
      ctx.globalAlpha = Math.sin(v * Math.PI) * 0.8 * (after > 0 ? 1 - after / 0.6 : 1);
      ctx.fillStyle = ['#e07a9a', '#5aa88a', '#d8a23e'][i];
      ctx.fillText(i % 2 ? '♪' : '♫', x + side * (bw / 2 - 10) + (i - 1) * 9 + Math.sin(v * 6 + i) * 3, y - bh / 2 - 4 - v * 18);
      ctx.restore();
    }
  }
  ctx.restore();
}
function glow(ctx, x, y, r, color, alpha) {
  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
  ctx.restore();
}

// ---------- Behind the group ----------

// A giant bounce mushroom: a wide springy cap on a short stalk, with a sleepy face. `squash` (0..2)
// is how far down the cap is pressed after a bounce.
function bounceArt(squash) {
  return art(`hl-bounce|${squash}`, 48, 40, () => {
    const cap = ramp('#ff9ec8', 0.85);
    const st = ramp('#fff1dc', 0.7);
    const d = squash * 3;
    return [
      E(24, 39, 14, 2, st.sh), R(18, 22 + d, 12, 17 - d, st.base), F(R(26, 22 + d, 4, 17 - d, st.sh)),
      T([[2, 24 + d], [6, 12 + d * 1.4], [16, 5 + d * 1.6], [24, 4 + d * 1.6], [32, 5 + d * 1.6], [42, 12 + d * 1.4], [46, 24 + d]], cap.base),
      F(T([[30, 6 + d * 1.6], [42, 12 + d * 1.4], [46, 24 + d], [36, 24 + d]], cap.sh)), F(T([[6, 16 + d], [14, 8 + d * 1.6], [22, 6 + d * 1.6], [12, 12 + d]], cap.hi)),
      F(E(24, 24 + d, 21, 2.4, cap.deep)), F(E(12, 14 + d, 3, 2, '#ffffff')), F(E(30, 10 + d, 3.4, 2, '#ffffff')), F(E(38, 17 + d, 2.4, 1.6, '#ffffff')),
      ...face(24, 30 + d * 0.4, 3, squash ? 'happy' : 'closed', squash ? 'o' : 'smile'),
    ];
  }, false);
}

export function drawHollowBack(ctx, world, cam, time) {
  const run = world.dungeon;
  const room = run.room;
  const map = world.map;
  const gy = map.groundY - cam.y;
  for (const pad of map.bouncers ?? []) {
    const age = time - (pad.drawnAt ?? -9);
    if (pad.at && pad.at !== pad.seen) {
      pad.seen = pad.at;
      pad.drawnAt = time;
    }
    // The cap springs down and back up with a wobble after each bounce.
    const squash = age < 0.12 ? 2 : age < 0.3 ? 1 : 0;
    glow(ctx, pad.x - cam.x, gy - 18, 30, '#ffc6e0', 0.35 + 0.15 * Math.sin(time * 3));
    place(ctx, bounceArt(squash), pad.x - cam.x, gy + 2);
  }
  // Roots about to drop: a root tip lowering from the ceiling over its shadow.
  for (const z of run.zones) {
    if (!z.root || z.hit) continue;
    const p = Math.min(1, z.t / z.warn);
    const x = z.x - cam.x;
    const tip = (z.y - cam.y) * p * 0.4;
    ctx.save();
    ctx.strokeStyle = '#8f6a66';
    ctx.lineWidth = 6 - p * 2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x, -4);
    ctx.quadraticCurveTo(x + Math.sin(time * 6) * 3, tip * 0.5, x, tip);
    ctx.stroke();
    ctx.restore();
  }
}

// ---------- In front of the group ----------

// The freed Sprouts' places in line behind you, and where each has got to on its way there.
const LINE = { map: null, t: 0, at: [] };
const cheerPlace = (b, k) => [b.x - b.facing * (26 + k * 17), b.y];
export const cheerSpot = (world, cam, k) => {
  const [x, y] = cheerPlace(world.body, Math.min(3, k));
  return { x: x - cam.x, y: y - cam.y };
};
export function drawHollowFront(ctx, world, cam, time, zoom = 1) {
  const run = world.dungeon;
  const room = run.room;
  const map = world.map;
  const gy = map.groundY - cam.y;
  // The sap: bubbling on the floor as it comes, then a sticky amber flood.
  const f = room.flood;
  const level = !f || f.state === 'calm' ? 0 : f.state === 'rising' ? (f.since / map.flood.warn) * 6 : f.t < 1 ? 14 * f.t : 14;
  // (the Root Gate's own: render/rootgate/)
  if (level > 0 && map.id === 'hollow5') drawRootGateSap(ctx, cam, 640, gy, level, f.state === 'rising' ? 1 : 0, time);
  else if (f && f.state !== 'calm') {
    const def = map.flood;
    const sea = def.color === 'sea';
    const melt = def.color === 'caramel';
    const frost = def.color === 'frosting';
    ctx.save();
    ctx.globalAlpha = sea ? 0.6 : frost ? 0.86 : 0.72;
    ctx.fillStyle = sea ? '#3a8ab0' : frost ? '#ffb4cc' : melt ? '#d8803a' : '#e8a24a';
    ctx.beginPath();
    ctx.moveTo(0, gy + 10);
    for (let x = 0; x <= 640; x += 16) ctx.lineTo(x, gy - level + Math.sin(time * 2 + (x + cam.x) * 0.05) * 2);
    ctx.lineTo(640, gy + 10);
    ctx.fill();
    ctx.globalAlpha = 0.6;
    ctx.fillStyle = sea ? '#bfeeff' : frost ? '#fff4f8' : '#ffd68a';
    for (let x = 0; x <= 640; x += 16) ctx.fillRect(x, gy - level - 1 + Math.sin(time * 2 + (x + cam.x) * 0.05) * 2, 9, 2);
    // Bubbles popping up through it.
    for (let k = 0; k < 10; k++) {
      const u = (time * 0.7 + k * 0.37) % 1;
      const bx = ((k * 97 - cam.x) % 640 + 640) % 640;
      ctx.globalAlpha = (1 - u) * 0.8;
      ctx.strokeStyle = sea ? '#ffffff' : '#fff1c4';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(bx, gy - u * (level + 6), 2 + u * 2, 0, TAU);
      ctx.stroke();
    }
    ctx.restore();
  }
  // Gnarlroot's root walls closing in from both sides (the Archive's are bookcases, drawn there).
  if (room.walls && map.dungeon !== 'observatory') {
    for (const [edge, dir] of [[room.walls.l, -1], [room.walls.r, 1]]) {
      const x = edge - cam.x;
      ctx.save();
      ctx.fillStyle = '#5a3f4c';
      ctx.beginPath();
      ctx.moveTo(x, -10);
      for (let y = -10; y <= gy + 10; y += 12) ctx.lineTo(x + Math.sin(y * 0.08 + time * 1.5) * 6, y);
      ctx.lineTo(dir < 0 ? -10 : 650, gy + 10);
      ctx.lineTo(dir < 0 ? -10 : 650, -10);
      ctx.fill();
      // Thorns along its face.
      ctx.fillStyle = '#8f6a66';
      for (let y = 10; y < gy; y += 26) {
        const tx = x + Math.sin(y * 0.08 + time * 1.5) * 6;
        ctx.beginPath();
        ctx.moveTo(tx, y - 5);
        ctx.lineTo(tx - dir * 12, y);
        ctx.lineTo(tx, y + 5);
        ctx.fill();
      }
      ctx.restore();
    }
  }
  // Mother Alder's lullaby, a line a cast, beside her (world/alder.js).
  const alder = world.mobs.find((m) => m.def.mech === 'alder' && m.hp > 0 && m.saying);
  if (alder) {
    const side = (alder.heading ?? alder.dir) < 0 ? -1 : 1;
    drawLullaby(ctx, alder.saying, world.now, alder.x - cam.x, alder.y - cam.y - 102, -side, VW / zoom, 130 / zoom);
  }
  // The Sprouts you've freed, cheering along behind you; once the Heart is calm, dancing round
  // you with little hearts.
  // (one just freed in the Bramble Tunnels is still on its way into line: render/brambletunnels/folk.js)
  const coming = room.objects.filter((o) => o.kind === 'cage' && o.done && world.now - (o.doneAt ?? -9) < JOIN).length;
  const n = Math.min(4, (run.cheer ?? 0) - coming);
  const b = world.body;
  const dt = Math.min(0.1, Math.max(0, time - LINE.t));
  LINE.t = time;
  if (LINE.map !== world.map) Object.assign(LINE, { map: world.map, at: [] });
  const party = room.cleared && run.done ? b : null;
  for (let k = 0; k < n; k++) {
    if (party) {
      const a = time * 1.6 + (k / n) * TAU;
      const sx = party.x + Math.cos(a) * 40 - cam.x;
      const hop = Math.abs(Math.sin(time * 7 + k)) * 10;
      drawSprout(ctx, sx, gy - hop, time, { face: 1, wave: 1, ph: k * 1.9, k: SMALL });
      const u = (time * 0.8 + k / n) % 1;
      ctx.save();
      ctx.globalAlpha = 1 - u;
      ctx.fillStyle = '#ff8fb0';
      const hx = sx + Math.sin(u * 6 + k) * 4;
      const hy = gy - 26 - u * 30;
      ctx.beginPath();
      ctx.moveTo(hx, hy + 3);
      ctx.bezierCurveTo(hx - 4, hy, hx - 3, hy - 3, hx, hy - 1);
      ctx.bezierCurveTo(hx + 3, hy - 3, hx + 4, hy, hx, hy + 3);
      ctx.fill();
      ctx.restore();
      continue;
    }
    // (each hurries after its place, the last in line the latest; hopping along as it goes, swaying on the spot when it's there)
    const [tx, ty] = cheerPlace(b, k);
    const p = (LINE.at[k] ??= { x: tx, y: ty, v: 0 });
    if (Math.hypot(tx - p.x, ty - p.y) > 260) Object.assign(p, { x: tx, y: ty });
    const was = p.x;
    p.x += (tx - p.x) * (1 - Math.exp(-dt * (9 - k)));
    p.y += (ty - p.y) * (1 - Math.exp(-dt * 14));
    if (dt > 0) p.v += (Math.min(1, Math.abs(p.x - was) / dt / 60) - p.v) * (1 - Math.exp(-dt * 10));
    const hop = Math.abs(Math.sin(time * 8 + k * 1.3));
    drawSprout(ctx, p.x - cam.x, p.y - cam.y - hop * (1 + 5 * p.v), time, { face: p.v > 0.3 ? 1 : 0, wave: p.v < 0.2 && (time * 0.5 + k * 0.25) % 1 < 0.3 ? 1 : 0, r: 0.07 * Math.sin(time * 3 + k) * (1 - p.v), ph: k * 1.9, k: SMALL });
  }
}

// ---------- The dark ----------

// How dark the room is right now (0 light, 1 pitch black), easing in and out.
function darkness(world) {
  const room = world.dungeon.room;
  if (world.map.dark) return room.cleared ? 0.45 : 0.9;
  const left = (room.darkUntil ?? 0) - world.now;
  if (left <= 0) return 0;
  // (it falls as the cast lands, room.darkFrom, a hint of it gathering before; it lifts at its end)
  const from = room.darkFrom ?? room.darkUntil - 10;
  return 0.86 * Math.min(1, left / 0.6, Math.max(0, (world.now - from) / 0.6) + 0.1);
}

// Darkness over the world with soft holes of light: around everyone in the group, the lit
// glowcaps (and a faint glimmer from the dozing ones), the warnings about to go off, and the doors.
export function drawDarkness(ctx, world, cam, time) {
  const k = darkness(world);
  if (k <= 0) return;
  const W = 640;
  const H = 360;
  const c = (drawDarkness.canvas ??= document.createElement('canvas'));
  if (c.width !== W || c.height !== H) {
    c.width = W;
    c.height = H;
  }
  const g = c.getContext('2d');
  g.globalCompositeOperation = 'source-over';
  g.clearRect(0, 0, W, H);
  // A room can grow darker with depth (`darkDepth`: [top, bottom] shares of the darkness): moonlight
  // reaches the canopy, the trunk floor below is pitch black.
  const dd = world.map.darkDepth;
  if (dd) {
    const top = 120 - cam.y;
    const bot = world.map.groundY - cam.y;
    const gr = g.createLinearGradient(0, top, 0, bot);
    gr.addColorStop(0, `rgba(14,8,26,${k * dd[0]})`);
    gr.addColorStop(1, `rgba(14,8,26,${k * dd[1]})`);
    g.fillStyle = gr;
  } else g.fillStyle = `rgba(14,8,26,${k})`;
  g.fillRect(0, 0, W, H);
  g.globalCompositeOperation = 'destination-out';
  const hole = (x, y, r, a = 1) => {
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, `rgba(0,0,0,${a})`);
    gr.addColorStop(0.6, `rgba(0,0,0,${a * 0.8})`);
    gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  };
  const flick = 1 + 0.04 * Math.sin(time * 9);
  for (const m of groupOf(world)) hole(m.body.x - cam.x, m.body.y - 24 - cam.y, (m.bot ? 62 : 80) * flick);
  const room = world.dungeon.room;
  for (const o of room.objects) {
    if (o.kind !== 'glowcap') continue;
    hole(o.x - cam.x, (o.y ?? world.map.groundY) - 24 - cam.y, o.done ? 190 * flick : 34, o.done ? 1 : 0.6);
  }
  for (const z of world.dungeon.zones) if (!z.hit && z.kind === 'circle') hole(z.x - cam.x, z.y - cam.y, z.w / 2 + 26, 0.8);
  // (pools of lantern light set down in the dark: Warden Nightquill's Curfew)
  for (const z of world.dungeon.zones) if (!z.hit && z.light) hole(z.x - cam.x, z.y - 20 - cam.y, z.w / 2 + 30, 1);
  for (const p of world.map.portals) if (!p.hidden) hole(p.x - cam.x, p.y - 30 - cam.y, 60, 0.7);
  // A boss's eyes glint in the dark.
  for (const m of world.mobs) if (m.hp > 0 && m.def.boss) hole(m.x - cam.x, m.y - m.def.h * 0.7 - cam.y, 40, 0.5);
  ctx.save();
  ctx.drawImage(c, 0, 0, W, H);
  ctx.restore();
}
