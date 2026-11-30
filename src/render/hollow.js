// Rootwood Hollow's rooms on screen (world/hollow.js): the bounce mushrooms, the sap flooding the Root Gate, Gnarlroot's closing root walls and his open heart, the
// roots dropping from the tunnel ceiling, the Sprouts cheering behind the group, and the dark (the
// Hollow Entrance) with light only around the group, the lit
// glowcaps, the warnings, and the doors.

import { R, E, T, F, mix } from './pixel.js';
import { ramp } from './propkit.js';
import { art, place, face } from './scenery.js';
import { sproutArt } from './dungeon.js';
import { groupOf } from '../world/dungeon.js';

const TAU = Math.PI * 2;

// One of Gnarlroot's root arms reaching along the floor from a wall (`root`, world x) toward the gap
// edge `to`, `u` of the way there: thick and gnarled, a leaf here and there along its top, a curl of
// twig fingers at its tip.
function hugArm(ctx, root, to, u, gy, cam, time) {
  const tip = root + (to - root) * u;
  const len = Math.abs(tip - root);
  if (len < 4) return;
  const d = Math.sign(to - root);
  const n = Math.max(4, Math.ceil(len / 14));
  const top = [];
  for (let k = 0; k <= n; k++) {
    const q = k / n;
    const wx = root + d * len * q;
    top.push([wx - cam.x, gy - (48 - 18 * q) + Math.sin(wx * 0.05 + time * 2.2) * 3 * (1 - q * 0.5)]);
  }
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(root - cam.x, gy + 8);
  for (const [x, y] of top) ctx.lineTo(x, y);
  const [tx, ty] = top[top.length - 1];
  ctx.quadraticCurveTo(tx + d * 14, ty + 8, tx + d * 6, gy + 8);
  ctx.closePath();
  ctx.fillStyle = '#a8785a';
  ctx.fill();
  ctx.strokeStyle = '#3a2622';
  ctx.lineWidth = 2.4;
  ctx.stroke();
  // The shade underneath and a light along the top.
  ctx.fillStyle = 'rgba(70,40,40,0.35)';
  ctx.fillRect(Math.min(root, tip) - cam.x, gy - 8, len, 16);
  ctx.strokeStyle = '#d8a882';
  ctx.lineWidth = 2;
  ctx.beginPath();
  top.forEach(([x, y], k) => (k ? ctx.lineTo(x, y + 5) : ctx.moveTo(x, y + 5)));
  ctx.stroke();
  // Twig fingers curling up at the tip.
  for (const [a, l] of [[-60, 14], [-30, 16], [0, 12]]) {
    const r = (a * Math.PI) / 180;
    const fx = tx + d * Math.cos(r) * l;
    const fy = ty + 4 + Math.sin(r) * l;
    for (const [c, w] of [['#3a2622', 5], ['#a8785a', 3]]) {
      ctx.strokeStyle = c;
      ctx.lineWidth = w;
      ctx.beginPath();
      ctx.moveTo(tx, ty + 6);
      ctx.quadraticCurveTo(tx + d * l * 0.7, ty + 4, fx, fy);
      ctx.stroke();
    }
  }
  // Leaves along its top.
  for (let k = 1; k < top.length - 1; k += 2) {
    const [x, y] = top[k];
    ctx.fillStyle = k % 4 === 1 ? '#7fc46a' : '#a2d878';
    ctx.strokeStyle = '#2e4a2a';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(x, y - 2, 5, 2.6, -0.5 * d, 0, TAU);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

// Gnarlroot's words, in a speech bubble out in front of his mouth (mx, my): the last two faint, the
// current one crawling out a letter at a time over its whole wind-up (each letter popping in), then
// flashing as the move lands.
// Mother Alder's lullaby (world/alder.js), a line a cast: in a soft ivory bubble edged in her moss green, the line
// coming word by word over the cast as she sings it, each word settling in with a little bob, a few notes drifting
// up off it; held a moment after, then fading. (Her own lettering: a gentle italic serif, like a song sheet.)
function drawLullaby(ctx, say, now, mx, my, side, by) {
  const since = now - say.at;
  const after = since - say.dur;
  if (after > 1.4 || since < 0) return;
  const words = say.line.split(' ');
  const u = Math.max(0, Math.min(1, since / (say.dur * 0.85)));
  const shown = Math.ceil(words.length * u);
  ctx.save();
  ctx.textBaseline = 'middle';
  ctx.globalAlpha = after > 0 ? 1 - Math.max(0, (after - 0.8) / 0.6) : Math.min(1, since / 0.25);
  ctx.font = 'italic 600 13px Lora, Georgia, serif';
  const space = ctx.measureText(' ').width;
  const ww = words.map((w) => ctx.measureText(w).width);
  const full = ww.reduce((a, b) => a + b, 0) + space * (words.length - 1);
  const bw = full + 30;
  const bh = 26;
  const x = mx + side * (bw / 2 - 30);
  const y = by;
  // the bubble, its tail curling down to her
  ctx.fillStyle = '#fffaf0';
  ctx.strokeStyle = '#3f7a62';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(x - bw / 2, y - bh / 2, bw, bh, 13);
  const t1 = x - side * (bw / 2 - 22);
  ctx.moveTo(t1 - 6, y + bh / 2 - 1);
  ctx.quadraticCurveTo(t1 + side * 2, y + bh / 2 + 8, mx, my);
  ctx.quadraticCurveTo(t1 + side * 8, y + bh / 2 + 4, t1 + 6, y + bh / 2 - 1);
  ctx.fill();
  ctx.stroke();
  ctx.fillRect(t1 - 5, y + bh / 2 - 3, 10, 3);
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
function drawWords(ctx, say, now, mx, my, side, by) {
  const since = now - say.at;
  const after = since - say.dur;
  if (after > 1.2) return;
  const u = Math.max(0, Math.min(1, since / say.dur));
  const shown = Math.ceil(say.word.length * u);
  const font = (px) => `900 ${px}px Nunito, "Trebuchet MS", system-ui, sans-serif`;
  ctx.save();
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.globalAlpha = after > 0 ? 1 - Math.max(0, (after - 0.6) / 0.6) : 1;
  // The words before it, small and faded, to the left.
  ctx.font = font(9);
  const prev = (say.prev ?? []).slice(-1).map((w) => `${w}...`).join(' ');
  ctx.font = font(18);
  const letterW = say.word.split('').map((ch) => ctx.measureText(ch).width);
  const full = letterW.reduce((a, b) => a + b, 0) + ctx.measureText('...').width;
  ctx.font = font(11);
  const pw = prev ? ctx.measureText(`${prev} `).width : 0;
  // The bubble: round, white, its tail pointing back at his mouth.
  // (Up beside his crown, clear of the group's own chat bubbles, its tail down to his mouth.)
  const bw = pw + full + 18;
  const bh = 28;
  const x = mx + side * (bw / 2 + 26);
  const y = by;
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#2e1c26';
  ctx.lineWidth = 2;
  const [t1, t2] = [x - side * (bw / 2 - 12), x - side * (bw / 2 - 24)];
  ctx.beginPath();
  ctx.roundRect(x - bw / 2, y - bh / 2, bw, bh, 11);
  ctx.moveTo(t1, y + bh / 2 - 2);
  ctx.lineTo(mx + side * 2, my - 2);
  ctx.lineTo(t2, y + bh / 2 - 2);
  ctx.fill();
  ctx.stroke();
  // (The bubble's own edge hidden where the tail joins it.)
  ctx.fillRect(Math.min(t1, t2) + 1, y + bh / 2 - 4, 10, 4);
  let cx = x - (pw + full) / 2;
  if (prev) {
    ctx.fillStyle = 'rgba(90,60,80,0.55)';
    ctx.fillText(prev, cx, y + 1);
    cx += pw;
  }
  ctx.font = font(18);
  const lit = after > 0 ? (Math.floor(after * 10) % 2 ? '#e8683a' : '#5a2a40') : '#5a2a40';
  for (let k = 0; k < say.word.length; k++) {
    if (k >= shown) break;
    // (Each letter pops in, a little bounce, as it comes.)
    const when = (k / say.word.length) * say.dur;
    const pop = Math.min(1, (since - when) / 0.18);
    const s = 0.6 + 0.4 * pop + Math.sin(pop * Math.PI) * 0.15;
    const ly = y + Math.sin(now * 3 + k) * 0.8 - (after > 0 ? Math.sin(Math.min(1, after / 0.3) * Math.PI) * 3 : 0);
    ctx.save();
    ctx.translate(cx + letterW[k] / 2, ly);
    ctx.scale(s, s);
    ctx.fillStyle = lit;
    ctx.fillText(say.word[k], -letterW[k] / 2, 0);
    ctx.restore();
    cx += letterW[k];
  }
  // The trailing dots, while he's still getting there.
  if (after <= 0) {
    ctx.fillStyle = 'rgba(90,60,80,0.7)';
    ctx.fillText('...'.slice(0, 1 + (Math.floor(now * 3) % 3)), cx, y);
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

export function drawHollowFront(ctx, world, cam, time) {
  const run = world.dungeon;
  const room = run.room;
  const map = world.map;
  const gy = map.groundY - cam.y;
  // The sap: bubbling on the floor as it comes, then a sticky amber flood.
  const f = room.flood;
  if (f && f.state !== 'calm') {
    const def = map.flood;
    const level = f.state === 'rising' ? (f.since / def.warn) * 6 : f.t < 1 ? 14 * f.t : 14;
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
  // Gnarlroot's hug: his roots sweeping in along the floor from both walls, all but the gap.
  const hug = room.hug;
  if (hug) {
    const since = world.now - hug.at;
    const ease = (v) => v * v * (3 - 2 * v);
    const u = since < hug.warn ? ease(since / hug.warn) : since < hug.warn + 0.4 ? 1 : 1 - ease(Math.min(1, (since - hug.warn - 0.4) / 0.7));
    if (u > 0.01) {
      hugArm(ctx, 0, hug.l, u, gy, cam, time);
      hugArm(ctx, map.width, hug.r, u, gy, cam, time);
    }
  }
  // His sentence, one slow word at a time over his head.
  const tree = world.mobs.find((m) => m.def.mech === 'gnarl' && m.hp > 0 && m.saying);
  if (tree) {
    // (In a bubble out in front of his mouth, below where the damage numbers fly.)
    const side = (tree.heading ?? tree.dir) < 0 ? -1 : 1;
    drawWords(ctx, tree.saying, world.now, tree.x - cam.x + side * 8, tree.y - cam.y - 38, side, tree.y - cam.y - 112);
  }
  // Mother Alder's lullaby, a line a cast, over her head (world/alder.js).
  const alder = world.mobs.find((m) => m.def.mech === 'alder' && m.hp > 0 && m.saying);
  if (alder) {
    const side = (alder.heading ?? alder.dir) < 0 ? -1 : 1;
    drawLullaby(ctx, alder.saying, world.now, alder.x - cam.x + side * 6, alder.y - cam.y - 118, side, alder.y - cam.y - 158);
  }
  // The Sprouts you've freed, cheering along behind you; once the Heart is calm, dancing round
  // you with little hearts.
  const n = Math.min(4, run.cheer ?? 0);
  const b = world.body;
  const party = room.cleared && run.done ? b : null;
  for (let k = 0; k < n; k++) {
    if (party) {
      const a = time * 1.6 + (k / n) * TAU;
      const sx = party.x + Math.cos(a) * 40 - cam.x;
      const hop = Math.abs(Math.sin(time * 7 + k)) * 10;
      place(ctx, sproutArt(true, Math.floor(time * 6 + k) % 2), sx, gy - hop);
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
    const sx = b.x - b.facing * (24 + k * 14) - cam.x;
    const hop = Math.abs(Math.sin(time * 6 + k * 1.3)) * 4;
    place(ctx, sproutArt(true, Math.floor(time * 4 + k) % 2), sx, b.y - cam.y - hop);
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
