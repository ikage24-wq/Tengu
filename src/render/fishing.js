// Fishing and cooking in the world (world/fishing.js): each fishing spot's ripples and little sign (an ice hole up on the
// peak), the line from the rod in your hands (render/hero.js draws it) down to the float, sagging while you wait and
// pulled straight by a fish, the float riding the water, dabbed at by a nibble and dragged under by a bite, the splash of
// it all, and the catch heaved out and swinging from the rod. Plus the "▲ Fish" and "▲ Cook" hints. The paintings are in
// render/fishingkit/ (tackle, water, fish, the big-fish meter) and fishingart.js (the sign).

import { unmirrored } from './unmirrored.js';
import { SPOTS } from '../data/fishing.js';
import { text, box, COLORS } from '../ui/kit.js';
import { spotHere } from '../world/fishing.js';
import { groundAt } from '../world/physics.js';
import { rodTip } from './life.js';
import { phase } from './phase.js';
import { drawFishSign, drawFishReeds, drawFishPad } from './fishingart.js';
import { drawFloat, floatTop, drawLine, drawIceHole } from './fishingkit/tackle.js';
import { ring, splash, drop, surfaceAt, waterOf, toneOf } from './fishingkit/water.js';
import { drawCaught, fishLength } from './fishingkit/fish.js';
import { drawMeter } from './fishingkit/meter.js';

const clamp01 = (v) => Math.max(0, Math.min(1, v));
const ease = (v) => { const u = clamp01(v); return u * u * (3 - 2 * u); };
const beat = (v) => ((v % 1) + 1) % 1;

function hint(ctx, x, y, label) {
  ctx.font = '800 8px Nunito, "Trebuchet MS", "Segoe UI", system-ui, sans-serif';
  const w = ctx.measureText(label).width + 12;
  unmirrored(x - w / 2, y, w, 12);
  box(ctx, x - w / 2, y, w, 12, { fill: '#ffffff', edge: COLORS.accent, r: 6 });
  text(ctx, label, x, y + 9, { size: 8, bold: true, align: 'center', color: COLORS.accent });
}

// Behind everyone: the spots.
export function drawSpots(ctx, world, cam, time) {
  waterOf(world.map);
  for (const s of SPOTS[world.map.id] ?? []) {
    const x = s.bx - cam.x;
    const y = s.by - cam.y;
    if (x < -60 || x > 700) continue;
    const tone = toneOf(s);
    // (a round hole cut in the snow; a pool of sky is painted by its own map)
    if (s.ice) drawIceHole(ctx, x, y + 1);
    const rings = (wx, n, speed, off) => {
      const at = surfaceAt(wx, s.by, time);
      for (let k = 0; k < n; k++) ring(ctx, wx - cam.x, at.y - cam.y + 1, beat(time * speed + k / n + off), s.ice ? 0.6 : 0.8, tone, at.skin);
    };
    // Rings spreading on the water now and then (fish about), and a lily pad bobbing on them,
    // each on the spot's own beat.
    const seed = s.bx * 0.013;
    const mine = world.fishing && (world.fishing.spot === s || world.fishing.spot.base === s);
    if (s.span) {
      // A stretch of water: fish rising all along it, and a sign at each end.
      if (!s.fixed) for (let k = 0; k < 4; k++) {
        const wx = s.span[0] + (s.span[1] - s.span[0]) * ((k + 0.5) / 4) + s.face * Math.abs(s.bx - s.x);
        rings(wx, 1, 0.35, k * 0.27 + seed);
      } else if (!mine) rings(s.bx, 2, 0.4, seed);
      for (const end of s.span) if (Math.abs(end - cam.x - 320) < 400) drawFishSign(ctx, 'water', end - cam.x, s.y - cam.y, time);
      continue;
    }
    if (!mine) rings(s.bx, 2, 0.4, seed);
    // (A lily pad only on a lily pond.)
    const wk = (world.map.water ?? []).find((w) => s.bx >= w.x1 && s.bx <= w.x2)?.kind;
    if (wk === 'pond') drawFishPad(ctx, x - s.face * 16, y + 1 + Math.sin(time * 1.3 + seed) * 0.6);
    // A little wooden sign by where you stand, a fish painted on it, reeds at its foot (or on the
    // bank by the water, `sign`, when you stand on something afloat: no reeds grow on an ice cube).
    const sx = (s.sign?.x ?? s.x - s.face * 18) - cam.x;
    const sy = (s.sign?.y ?? s.y) - cam.y;
    drawFishSign(ctx, s.ice ? 'ice' : s.sky ? 'sky' : 'water', sx, sy, time);
    const lean = Math.sin(time * 1.1 + seed * 3) * 0.06;
    if (!s.ice && !s.sky) drawFishReeds(ctx, sx - 6, sy, lean);
  }
}

// One person's tackle out on the water: the line, the float and the splashes, `t` seconds into a phase. `o`: the rod's
// tip, the float's place (bx, by on screen; wx, wby in the world), which way they face, the nibbles of the wait.
function drawTackle(ctx, ph, t, o, cam, time) {
  const { tip, dir, seed, tone } = o;
  const at = surfaceAt(o.wx, o.wby, time);
  const bx = o.wx - cam.x;
  const sy = at.y - cam.y;
  // where it dangles, just under the rod's tip
  const rest = [tip[0] + Math.sin(time * 3.1) * 0.8, tip[1] + 13];
  let x = bx;
  let y = sy + Math.sin(time * 2.4 + seed) * (at.skin ? 0.4 : 0.8);
  let lean = Math.sin(time * 1.7 + seed) * 0.07;
  let slack = 11 + Math.sin(time * 1.1 + seed) * 1.6;
  let floor = sy + 1;
  if (ph === 'cast') {
    // It swings with the rod, then flies out on an arc as the rod whips forward, the line looping out behind it.
    const u = clamp01((t - 0.22) / 0.28);
    const f = u * (2 - u) * 0.35 + u * 0.65;
    x = rest[0] + (bx - rest[0]) * f;
    y = rest[1] + (sy - rest[1]) * f - Math.sin(u * Math.PI) * 20;
    lean = -dir * (u > 0 ? 1.1 * Math.sin(u * Math.PI) : 0.5 * ease(t / 0.2));
    slack = 10 * Math.sin(u * Math.PI);
    floor = 1e9;
  } else if (ph === 'wait') {
    // Down with a plop, under and up again; the line settles from a loose loop into its sag.
    y += 5 * Math.sin(t * 11) * Math.exp(-t * 5);
    slack = slack + (3 - slack) * Math.exp(-t * 2.6);
    for (const n of o.nibbles ?? []) {
      // A nibble: two soft dabs, the line twitching tight with each.
      const w = (t - n + 0.1) / 0.6;
      if (w <= 0 || w >= 1) continue;
      const dab = Math.sin(w * Math.PI * 2) ** 2 * (w < 0.5 ? 0.75 : 1);
      y += 3 * dab;
      lean += dir * 0.22 * dab;
      slack *= 1 - 0.6 * dab;
      ring(ctx, bx, sy + 0.5, w, 0.8, tone, at.skin);
    }
    splash(ctx, bx, sy, t, 0, tone, seed, at.skin);
  } else if (ph === 'bite') {
    // Dragged under and tugged about, the line pulled straight.
    const on = ease(t / 0.14);
    const tug = Math.sin(time * 15);
    x += dir * on * (2 + 2.4 * Math.sin(time * 7));
    y += on * (6.2 + 1.8 * tug);
    lean = dir * on * (0.32 + 0.14 * tug);
    slack *= 1 - on;
    floor = sy + 8;
    splash(ctx, bx, sy, t, 1, tone, seed, at.skin);
    // (a few drops flung up with every tug)
    const p = beat(time * 2.4);
    for (let k = 0; k < 3; k++) drop(ctx, x + (k - 1) * 4, sy, p / 2.4 - k * 0.04, (k - 1) * 24, -54 - k * 8, 0.62, tone);
  } else {
    // Gone: the float bobs up, the line falls slack, and it comes back up to the rod.
    const up = ease((t - 0.3) / 0.5);
    if (ph === 'catch') splash(ctx, bx, sy, t, 1, tone, seed, at.skin);
    y -= 5 * Math.sin(Math.min(1, t / 0.3) * Math.PI) * (1 - up);
    x += (rest[0] - x) * up;
    y += (rest[1] - y) * up - Math.sin(up * Math.PI) * 8;
    lean += dir * 0.9 * Math.sin(up * Math.PI);
    slack = (3 + 13 * ease(t / 0.25)) * (1 - up);
    floor = up > 0 ? 1e9 : floor;
    if (up > 0 && up < 1) {
      splash(ctx, bx, sy, t - 0.3, 0, tone, seed, at.skin);
      for (let k = 0; k < 2; k++) drop(ctx, x, y + 5, beat(t * 3 + k * 0.5) / 3, 0, -1, 0.5, tone);
    }
  }
  if (ph === 'wait' || ph === 'bite') for (let k = 0; k < 2; k++) ring(ctx, bx, sy + 0.5, beat(time * 0.5 + k * 0.5 + seed), ph === 'bite' ? 1.35 : 0.9, tone, at.skin);
  drawLine(ctx, tip, ...floatTop(x, y, lean, 0.9), slack, floor);
  // (on water with no skin of its own the part of the float that's under shows faintly through it)
  const afloat = !at.skin && (ph === 'wait' || ph === 'bite' || (ph !== 'cast' && t < 0.3));
  if (!afloat) return drawFloat(ctx, x, y, lean, 0.9);
  aboveWater(ctx, x, sy + 0.8, () => drawFloat(ctx, x, y, lean, 0.9));
  ctx.save();
  ctx.beginPath();
  ctx.rect(x - 20, sy + 0.8, 40, 30);
  ctx.clip();
  ctx.globalAlpha *= 0.42;
  drawFloat(ctx, x, y, lean, 0.9);
  ctx.restore();
}

// The rod's tip where it was drawn this frame, or near their hand.
function tipOn(ctx, at, hx, hy, dir) {
  if (!at) return [hx + dir * 30, hy - 40];
  const p = ctx.getTransform().inverse().transformPoint(at);
  return [p.x, p.y];
}

// In front of the hero: the line while fishing, the float riding the water, the catch fought at the surface and then
// swinging on the line under the raised rod; and the hints.
export function drawFishing(ctx, world, cam, time, hx, hy) {
  const f = world.fishing;
  const b = world.body;
  if (!f) {
    if (spotHere(world) && !world.dead) hint(ctx, hx, hy - 70, '▲ Fish');
    const st = world.map.stove;
    if (st != null && Math.abs(st - b.x) < 30 && Math.abs(groundAt(world.map, st) - b.y) < 6) hint(ctx, st - cam.x, groundAt(world.map, st) - cam.y - 78, '▲ Cook');
    return;
  }
  waterOf(world.map);
  const dir = f.spot.face;
  const o = { tip: tipOn(ctx, rodTip(), hx, hy, dir), dir, seed: f.spot.bx * 0.013, tone: toneOf(f.spot), wx: f.spot.bx, wby: f.spot.by, nibbles: f.nibbles };
  if (f.phase === 'catch' && world.fishCaught) return drawCatch(ctx, world.fishCaught.fish, f.t, o, cam, time);
  if (f.phase === 'reel') return drawReel(ctx, f, o, cam, hx, hy, time);
  drawTackle(ctx, f.phase, f.t, o, cam, time);
  if (f.phase === 'wait') {
    unmirrored(hx - 70, hy - 75, 140, 13);
    text(ctx, 'Wait for the bite... (Z to hook)', hx, hy - 66, { size: 7, bold: true, align: 'center', color: '#ffffff', outline: 'rgba(58,45,79,0.7)' });
  }
}

// Only what's out of the water shows of a fish still in it.
function aboveWater(ctx, x, y, draw) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x - 60, y - 90, 120, 90);
  ctx.clip();
  draw();
  ctx.restore();
}
function shadowUnder(ctx, x, y, long, a) {
  ctx.save();
  ctx.globalAlpha *= a;
  ctx.fillStyle = '#4c78a4';
  ctx.beginPath();
  ctx.ellipse(x, y + 3.4, long, 2.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// The catch (1.4 s): a tug of war at the surface, the heave that lifts it clear on an arc, and then it hangs from the
// line by its mouth, swinging and settling, its tail still going.
const WAR = 0.59;
const HEAVE = 0.24;
function drawCatch(ctx, fish, t, o, cam, time) {
  const { tip, dir, seed, tone } = o;
  const at = surfaceAt(o.wx, o.wby, time);
  const bx = o.wx - cam.x;
  const sy = at.y - cam.y;
  const len = fishLength(fish);
  const u = clamp01((t - WAR) / HEAVE);
  const k = u * u * (3 - 2 * u);
  // the fight: its head out of the water, pulling this way and that
  const in0 = ease(t / 0.1);
  const pull = Math.sin(time * 13);
  const mx = bx + pull * 4 * (1 - k);
  const my = sy - len * (0.42 + 0.14 * Math.sin(time * 9)) * in0;
  // the hang: a pendulum on a short line, settling
  const s = Math.max(0, t - WAR - HEAVE);
  const swing = u >= 1 ? -dir * 0.5 * Math.sin(s * 10.5) * Math.exp(-s * 3.4) : 0;
  const drop0 = 9;
  const hang = [tip[0] + dir * 5 - Math.sin(swing) * drop0, tip[1] + Math.cos(swing) * drop0];
  const x = mx + (hang[0] - mx) * k;
  const y = my + (hang[1] - my) * k - Math.sin(u * Math.PI) * 16;
  const a = -dir * (0.5 + 0.2 * pull) * (1 - k) - dir * 0.75 * Math.sin(u * Math.PI) + swing * 1.25;
  const calm = Math.exp(-s * 2.2);
  const wag = u < 1 ? 0.3 * Math.sin(time * 19) : (0.07 + 0.2 * calm) * Math.sin(time * 12);
  splash(ctx, bx, sy, t, 1, tone, seed, at.skin);
  if (t < WAR) {
    shadowUnder(ctx, bx - dir * 3, sy, len * 0.42, 0.22 * in0);
    const p = beat(time * 2.2);
    for (let q = 0; q < 3; q++) drop(ctx, mx + (q - 1) * 6, sy, p / 2.2 - q * 0.05, (q - 1) * 30, -60 - q * 10, 0.7, tone);
  }
  if (t < WAR + 0.2) for (let q = 0; q < 2; q++) ring(ctx, bx, sy + 0.5, beat(time * 1.3 + q * 0.5), 1.35, tone, at.skin);
  splash(ctx, bx, sy, t - WAR, 2, tone, seed + 5, at.skin);
  drawLine(ctx, tip, x, y, u > 0 && u < 1 ? 5 * Math.sin(u * Math.PI) : 0);
  const draw = () => drawCaught(ctx, fish, x, y, a, wag);
  if (u < 0.6) aboveWater(ctx, x, sy + 0.8, draw);
  else draw();
  // water running off its tail
  if (u > 0.3) for (let q = 0; q < 2; q++) if (s + q * 0.2 < 0.5) drop(ctx, x - Math.sin(a) * len * 0.8 + (q - 0.5) * 3, y + Math.cos(a) * len * 0.8, beat(time * 2.6 + q * 0.5) / 2.6, 0, -1, 0.55, tone);
}

// A friend fishing (online), or an adventurer: their line and float, landing, dipping and coming back as yours does.
// (Only the phase comes over, so when it began is noted here, by where they stand.)
const friends = new Map();
export function drawFriendFishing(ctx, f, hx, hy, cam, time, at = null) {
  // (The rod is in their hands, drawn with them in the same fishing poses as yours; `at` is
  // where its tip was drawn, render/life.js friendFishPose.)
  const key = `${f.bx}|${Math.round(hx + cam.x)}`;
  let m = friends.get(key);
  if (!m || m.phase !== f.phase || time < m.since || time - m.seen > 1) {
    if (friends.size > 60) friends.clear();
    // (someone already at it when they come into view isn't just landing their line)
    friends.set(key, (m = { phase: f.phase, since: m && time - m.seen <= 1 ? time : time - 5, seen: time }));
  }
  m.seen = time;
  const t = time - m.since;
  if (t > 0.9 && (f.phase === 'catch' || f.phase === 'miss')) return;
  const spot = { tip: tipOn(ctx, at, hx, hy, f.face), dir: f.face, seed: f.bx * 0.013, tone: 'water', wx: f.bx, wby: f.by };
  drawTackle(ctx, f.phase, t, spot, cam, time);
}

// A big one on the line (world/fishing.js reel): its shadow pulling to and fro under the water, its head breaking the
// surface now and then, the line as tight as the fight is; and over the hero the tug of war itself (fishingkit/meter.js),
// with what to do now.
const fights = new WeakMap();
function drawReel(ctx, f, o, cam, hx, hy, time) {
  const r = f.reel;
  const { tip, dir, tone } = o;
  const run = r.run > 0;
  const at = surfaceAt(o.wx, o.wby, time);
  const sy = at.y - cam.y;
  // (how wild it is eases up and down with each run, so nothing jumps when one starts)
  let m = fights.get(r);
  if (!m) fights.set(r, (m = { t: time, wild: 0, tight: r.tension }));
  const dt = Math.max(0, Math.min(0.1, time - m.t));
  m.t = time;
  m.wild += ((run ? 1 : 0) - m.wild) * (1 - Math.exp(-dt * 7));
  m.tight += (r.tension - m.tight) * (1 - Math.exp(-dt * 12));
  const len = fishLength(f.fish);
  const x = o.wx - cam.x + Math.sin(phase(r, 'reel:shake', time, run ? 6 : 2.6)) * (4 + 7 * m.wild) - (r.got - 0.5) * 10 * dir;
  const rise = ease(Math.sin(phase(r, 'reel:breach', time, run ? 4.4 : 2.4)) * 0.9 + 0.4);
  shadowUnder(ctx, x, sy, len * 0.5, 0.26);
  for (let k = 0; k < 3; k++) ring(ctx, x, sy + 0.5, beat(phase(r, 'reel:ripple', time, run ? 1.7 : 0.9) + k / 3), 1.15 + 0.35 * m.wild, tone, at.skin);
  const y = sy + 2 - len * 0.62 * rise;
  drawLine(ctx, tip, x, Math.min(y, sy + 1), 7 * (1 - Math.min(1, m.tight * 1.8)) * (1 - m.wild), sy + 1);
  if (rise > 0.02) {
    const pull = Math.sin(phase(r, 'reel:pull', time, 11));
    aboveWater(ctx, x, sy + 0.8, () => drawCaught(ctx, f.fish, x, y, -dir * (0.55 + 0.16 * pull), 0.22 * pull));
  }
  const p = phase(r, 'reel:drops', time, run ? 2.6 : 1.7);
  for (let k = 0; k < 4; k++) {
    const u = beat(p + k * 0.27);
    const side = (k - 1.5) / 1.5;
    drop(ctx, x + side * 7, sy, u * 0.42, side * 30, -(44 + 26 * m.wild + (k % 2) * 12), 0.6 + 0.12 * m.wild, tone);
  }
  const top = hy - 96;
  drawMeter(ctx, hx, top, f.fish, r.got, m.tight, phase(r, 'reel:swim', time, run ? 9 : 5), phase(r, 'reel:turn', time, r.holding ? 9 : run ? -14 : -1));
  const say = run && r.holding ? "It's running! Let go!" : run ? 'Wait it out...' : r.holding ? 'Reeling...' : 'Hold Z to reel!';
  unmirrored(hx - 70, top - 16, 140, 13);
  text(ctx, say, hx, top - 7, { size: 7, bold: true, align: 'center', color: run ? '#ffd36b' : '#ffffff', outline: 'rgba(58,45,79,0.8)' });
}
