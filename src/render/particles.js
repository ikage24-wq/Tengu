// Render-only particles and camera shake: footstep dust, landing puffs, hit sparks, defeat poofs,
// and ambient motes per map theme. Nothing here affects gameplay.

import { snap } from './pixel.js';
import { zoneLook } from './scenery.js';
import { settings } from '../core/settings.js';
import { ITEMS } from '../data/items.js';
import { ELEMENTS } from './elements.js';
import { isWarrior, hasTide, sunLine, thiefLine } from '../world/melee.js';
import { needle, starFlash, shardRing, puff, crown, shock, wisp, contrast, stepped, easeOut, easeIn } from './fxkit.js';
import { sparkle as softSparkle, cloud as softCloud, glowDisc, ring as softRing, springy, sstep } from './mobfx.js';

const MAX = 600;

export function createParticles() {
  return { list: [], trauma: 0, ambientTimer: 0 };
}

// (Exported for the life-skill beats, render/life.js: chips, leaves, fluff, splashes.)
export function addParticle(fx, p) {
  add(fx, p);
}

function add(fx, p) {
  // The Particles setting thins or skips them; ambient motes are part of the scenery and stay.
  if (!p.ambient && settings.particles !== 'full' && (settings.particles === 'off' || Math.random() < 0.5)) return;
  if (fx.list.length >= MAX) fx.list.shift();
  // `delay` holds a particle back (unseen and still) so a burst can play in order.
  fx.list.push({ age: -(p.delay ?? 0), g: 0, drag: 0, grow: 0, shape: 'dot', alpha: 1, spin: 0, ...p });
}

// (No camera kicks any more, and no shake in fights: the player 2026-12-04. The shake below is
// only for cutscenes and gathering.)

// Screen shake is "trauma": every jolt adds to it, it drains away over time, and the camera moves
// by its square along smooth noise, so small bumps barely register and big hits stack up into a
// real quake instead of the newest shake replacing the last. `dur` sets how long a jolt lingers.
const SHAKE_MAX = 10;
export function shake(fx, mag, dur) {
  const was = fx.trauma;
  fx.trauma = Math.min(1, fx.trauma + mag / 9);
  // Drain so this jolt lasts about `dur`, but never cut short a longer quake still running.
  const drain = fx.trauma / Math.max(0.15, dur);
  fx.drain = was > 0 ? Math.min(fx.drain, drain) : drain;
}

// Smooth noise in -1..1 from a few unrelated sines (cheap, continuous, never repeats visibly).
const wobble = (t, seed) => (Math.sin(t * 17.3 + seed) + Math.sin(t * 29.1 + seed * 2.1) * 0.6 + Math.sin(t * 47.7 + seed * 3.7) * 0.3) / 1.9;

// Camera offset for this frame.
export function shakeOffset(fx, time) {
  if (!settings.screenShake || settings.screenShake === 'off') return [0, 0];
  // Low keeps the feel of a hit with less than half the movement.
  const k = fx.trauma * fx.trauma * SHAKE_MAX * (settings.screenShake === 'low' ? 0.45 : 1);
  return [snap(wobble(time, 1) * k), snap(wobble(time, 7) * k * 0.7)];
}

// Cel dust puffs kicked up from the ground: little two-tone lumps that pop up, drift, and
// shrink away. `dir` sends them one way (a footstep); 0 spreads them both ways.
export function dust(fx, x, y, count, dir = 0, color = '#f6ece2', shade = '#e2d2c4', soft = false) {
  for (let i = 0; i < count; i++) {
    const side = dir || (i % 2 ? 1 : -1);
    add(fx, {
      x: x + side * (2 + Math.random() * 4), y: y - 2,
      vx: side * (25 + Math.random() * 45), vy: -12 - Math.random() * 22,
      drag: 5, life: 0.32 + Math.random() * 0.18, size: (2.4 + Math.random() * 1.6) * (soft ? 2.2 : 1), shape: soft ? 'haze' : 'puff', color, shade,
    });
  }
}

// Footsteps, jumps and landings that kick up what the ground is made of (the try-out `groundSteps`, core/tryouts.js;
// `kind` from audio/listen.js groundOf, or 'water'): the puff in the ground's own colours, and a few bits of it, few
// and soft (grass blades, snow powder, grit, wood dust, a wisp of cloud, crystal twinkles, droplets and a ripple).
// `what` is 'step', 'jump' or 'land'; `hard` a hard landing.
const GROUND_KICK = {
  grass: { color: '#eaf6dc', shade: '#c4e2b0', bit: 'leaf', bitColor: '#8fd07a', bitShade: '#6fb460', n: [2, 3, 4], soft: true, bitSize: 1.5 },
  snow: { color: '#ffffff', shade: '#dde6ff', bit: 'dot', bitColor: '#ffffff', n: [3, 5, 8], soft: true },
  sand: { color: '#f6e6c8', shade: '#e2c89c', bit: 'dot', bitColor: '#d8b88a', n: [1, 2, 4] },
  stone: { color: '#f0ecf4', shade: '#d6d0e0', bit: 'dot', bitColor: '#c4bcd0', n: [0, 1, 2] },
  wood: { color: '#f4e8dc', shade: '#e0ccb8', bit: null, n: [0, 0, 0] },
  cloud: { color: '#ffffff', shade: '#e8e4fa', bit: 'cloud', bitColor: '#ffffff', bitShade: '#ece6fa', n: [1, 2, 3] },
  crystal: { color: '#eefaff', shade: '#cfe6f6', bit: 'twinkle', bitColor: '#dff6ff', n: [1, 1, 2] },
  water: { color: '#eef8ff', shade: '#cfe6f6', bit: 'drop', bitColor: '#d6efff', n: [2, 4, 6] },
};
// Joy moments (the feel switch `joyMoments`, the feel list's item 12, 2026-12-13). A level up's burst of the place's
// own bits, after its column of light (render/effects.js 'levelup'): petals in a meadow, soft flakes on snow, crystal
// glints in a cave, warm embers by fire, bubbles by the sea, pastel confetti in town. Round and cute, drifting down.
const JOY = {
  meadow: { shapes: ['petal', 'petal', 'leaf'], colors: ['#ffc0d8', '#ffe0ec', '#fff3c4', '#b8e8a0'], fall: 1 },
  snow: { shapes: ['glow', 'glow', 'twinkle'], colors: ['#ffffff', '#e4f2ff', '#cfe6ff'], fall: 0.5 },
  cave: { shapes: ['glint', 'twinkle', 'glow'], colors: ['#c9b6ff', '#9ae8ff', '#ffffff', '#f0a2d4'], fall: 0.4 },
  fire: { shapes: ['glow', 'glow', 'star'], colors: ['#ffd36b', '#ffb347', '#ffe9a8'], fall: -0.6 },
  sea: { shapes: ['softring', 'glow'], colors: ['#d8fbff', '#9ae8ff', '#ffffff'], fall: -0.8 },
  town: { shapes: ['pixel', 'pixel', 'star'], colors: ['#ffb3c6', '#a8e0ff', '#ffe36b', '#c9f0b0', '#d8c0ff'], fall: 1.2 },
};
export function joyBurst(fx, x, y, place) {
  const J = JOY[place] ?? JOY.meadow;
  for (let i = 0; i < 36; i++) {
    const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.6;
    const sp = 50 + Math.random() * 60;
    const shape = J.shapes[i % J.shapes.length];
    add(fx, {
      x: x + (Math.random() - 0.5) * 10,
      y: y - 70,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp * 0.8,
      g: 60 * J.fall,
      drag: 1.4,
      delay: 0.5 + Math.random() * 0.3,
      life: 2 + Math.random() * 0.8,
      size: shape === 'softring' ? 2.4 : shape === 'pixel' ? 1.8 : 1.8 + Math.random() * 0.7,
      shape,
      spin: (Math.random() - 0.5) * 6,
      sway: 18,
      color: J.colors[i % J.colors.length],
    });
  }
}
// A rare piece of gear landing: a little ring of twinkles in its colour, more for rarer, as its beam grows.
export function rareLanding(fx, x, y, color, rarity) {
  const n = 4 + rarity * 3;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    add(fx, { x, y: y - 8, vx: Math.cos(a) * 46, vy: Math.sin(a) * 30 - 20, drag: 3, life: 0.7 + rarity * 0.12, size: 1.6, shape: i % 2 ? 'twinkle' : 'star', spin: 3, color: i % 3 ? color : '#ffffff' });
  }
  add(fx, { x, y, vx: 0, vy: 0, life: 0.45, size: 3, r1: 18 + rarity * 6, thick: 2, flat: 0.3, shape: 'softring', color });
}

// A big fall's landing (the feel list's item 21): a soft ring of the ground's own colour spreading flat from her feet,
// under the usual hard puff. Round and soft, no shake.
export function bigLanding(fx, x, y, kind = 'grass') {
  const g = GROUND_KICK[kind] ?? GROUND_KICK.grass;
  add(fx, { x, y, vx: 0, vy: 0, life: 0.45, size: 2, r1: 26, thick: 2, flat: 0.22, shape: 'softring', color: kind === 'water' ? '#ffffff' : g.color });
}

export function groundKick(fx, kind, x, y, what, dir = 0, hard = false) {
  const g = GROUND_KICK[kind] ?? GROUND_KICK.grass;
  const i = what === 'step' ? 0 : what === 'jump' ? 1 : 2;
  if (kind === 'water') {
    // (Water: no dust, a ripple spreading on the surface and droplets.)
    add(fx, { x, y, vx: 0, vy: 0, life: what === 'step' ? 0.4 : 0.6, size: 2, r1: what === 'step' ? 9 : hard ? 22 : 15, thick: 1.2, flat: 0.25, shape: 'softring', color: '#ffffff' });
  } else if (what === 'land') {
    // (A landing: one flat ring of the ground's colour spreading from her feet, and its dust.)
    add(fx, { x, y, vx: 0, vy: 0, life: hard ? 0.42 : 0.32, size: 2, r1: hard ? 22 : 14, thick: hard ? 2 : 1.5, flat: 0.22, shape: 'softring', color: g.color });
    kickDust(fx, x, y, hard ? 5 : 3, 0, g);
  } else kickDust(fx, x - dir * 2, y, what === 'step' ? 1 : 3, what === 'step' ? dir : 0, g);
  if (!g.bit) return;
  // (The ground's own bits: a few small round beads in its colour, hopping up and dropping back.)
  const n = Math.min(4, g.n[i] + (hard ? 1 : 0));
  for (let k = 0; k < n; k++) {
    const side = what === 'step' ? dir || 1 : k % 2 ? 1 : -1;
    const up = what === 'step' ? 40 : 70;
    const light = g.bit === 'cloud' || g.bit === 'twinkle';
    add(fx, { x: x + side * (1 + Math.random() * 4), y: y - 1, vx: side * (14 + Math.random() * 34) * (light ? 0.5 : 1), vy: light ? -12 - Math.random() * 14 : -up * (0.6 + Math.random() * 0.6), g: light ? 0 : g.bit === 'drop' ? 520 : 300, drag: light ? 3 : 2, floor: light ? undefined : y, life: 0.4 + Math.random() * 0.2, size: (light ? 2.4 : g.bit === 'leaf' ? 1.9 : 1.5) + Math.random() * 0.7, swell: 0, see: 0.9, plain: true, shape: 'bead', color: g.bitColor, shade: g.bitShade ?? g.bitColor });
  }
}
// The ground's dust for a step, a jump or a landing: see-through round beads in its colours, let go
// low along the floor, drifting and lifting as they thin.
function kickDust(fx, x, y, count, dir, g) {
  for (let i = 0; i < count; i++) {
    const side = dir || (i % 2 ? 1 : -1);
    add(fx, { x: x + side * (2 + Math.random() * 4), y: y - 3, vx: side * (22 + Math.random() * 40), vy: -8 - Math.random() * 16, drag: 5, life: 0.36 + Math.random() * 0.18, size: 4 + Math.random() * 2.2, shape: 'bead', color: g.color, shade: g.shade });
  }
}

// A slam's colours: [rock spikes, dust, dust shade, shockwave].
const SLAM_TINT = ['#c9b6ff', '#efe8fb', '#cdbfe6', '#ffffff'];


// Landing: dust skids out to both sides along the ground, with puffs.
export function landing(fx, x, y, hard) {
  for (const side of [-1, 1]) add(fx, { x: x + side * 4, y, vx: side * (hard ? 70 : 45), vy: 0, drag: 6, life: hard ? 0.4 : 0.3, size: hard ? 14 : 9, h: hard ? 5 : 3.5, dir: side, shape: 'wisp', color: '#f6ece2', shade: '#e2d2c4' });
  dust(fx, x, y, hard ? 6 : 3);
}

// A hit, drawn in order like a hand-timed impact: a dark contrast disc for a moment, then a star
// flash snapping open over it (a different spike count each time), teardrop sparks flying off
// the way the blow went (falling as they go), and a little shockwave. Crits flash bigger and
// burst a ring of shards.
export function sparks(fx, x, y, crit, dir, palette = null, real = false) {
  const hot = palette ? palette[0] : crit ? '#ffb347' : '#ffd66b';
  const lag = 1 / 60;
  // The realistic paths (`real`) only throw sparks: their own hit art is the flash.
  if (!real) {
    add(fx, { x, y, vx: 0, vy: 0, life: crit ? 0.05 : 0.034, size: crit ? 10 : 6, shape: 'contrast', color: hot });
    add(fx, { x, y, vx: 0, vy: 0, delay: lag, life: crit ? 0.2 : 0.14, size: crit ? 17 : 10, shape: 'flash', rot: Math.random() * Math.PI, spikes: crit ? 6 : 4 + Math.floor(Math.random() * 2), color: hot });
  }
  const n = crit ? 12 : 7;
  for (let i = 0; i < n; i++) {
    const a = (Math.random() - 0.5) * Math.PI * 1.3 + (dir > 0 ? 0 : Math.PI);
    const sp = 140 + Math.random() * (crit ? 230 : 150);
    add(fx, {
      x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 50, g: 420, drag: 4, delay: lag,
      life: 0.2 + Math.random() * 0.18, size: crit ? 3 : 2.5, shape: 'needle',
      color: palette ? palette[i % palette.length] : i % 3 ? hot : '#ffffff',
    });
  }
  if (real) return;
  add(fx, { x, y, vx: 0, vy: 0, delay: lag, life: crit ? 0.2 : 0.13, size: 4, r1: crit ? 24 : 12, thick: crit ? 2.5 : 1.6, flat: 1, shape: 'shock', color: '#ffffff' });
  if (crit) add(fx, { x, y, vx: 0, vy: 0, delay: lag, life: 0.3, size: 6, r1: 30, thick: 4, shape: 'shards', n: 9, seed: Math.random(), rot: Math.random() * 6, color: hot });
}

// One soft burst of a defeat (2026-11-27, in the remade monsters' soft style, render/mobfx.js): a
// warm glow springing open, one sparkle popping and closing in it, and a few soft clouds puffing out
// and shrinking away (no dark frame, no spiky flash, no smoke torn into holes).
function softBurst(fx, x, y, r, n, delay) {
  add(fx, { x, y, vx: 0, vy: 0, delay, life: 0.3, size: r * 1.6, shape: 'softpop', color: '#fff2d0' });
  add(fx, { x, y, vx: 0, vy: 0, delay, life: 0.32, size: r * 0.7, shape: 'twinkle', rot: (Math.random() - 0.5) * 0.6, color: '#fff3c0' });
  const drift = (Math.random() - 0.5) * 12;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + Math.random() * 0.5;
    const sp = r * (2.4 + Math.random() * 1.4);
    add(fx, {
      x: x + Math.cos(a) * r * 0.3, y: y + Math.sin(a) * r * 0.3, delay: delay + 1 / 60,
      vx: Math.cos(a) * sp + drift, vy: Math.sin(a) * sp * 0.6 - 14, drag: 4.5,
      life: 0.45 + Math.random() * 0.2, size: r * (0.42 + Math.random() * 0.16), shape: 'cloud',
      color: '#ffffff', shade: i % 2 ? '#ece4f8' : '#f8e4ee',
    });
  }
}

// A defeated monster puffs away in a soft cloud, and a few pastel sparkles tossed up after it.
// Bosses go in a few soft bursts across their body, then a big soft ring.
export function poof(fx, x, y, w, h, boss) {
  const cy = y - h / 2;
  const r = Math.max(w, h) * 0.3;
  if (boss) {
    for (let k = 0; k < 4; k++) {
      const a = k * 2.4;
      softBurst(fx, x + Math.cos(a) * w * 0.3 * (k ? 1 : 0), cy + Math.sin(a) * h * 0.3 * (k ? 1 : 0), Math.max(14, r * (k === 3 ? 0.9 : 0.6)), k === 3 ? 6 : 3, k * 0.09);
    }
    add(fx, { x, y: cy, vx: 0, vy: 0, delay: 0.34, life: 0.55, size: 10, r1: 120, thick: 5, flat: 0.45, shape: 'softring', color: '#fff3c0' });
  } else {
    softBurst(fx, x, cy, Math.max(9, r), 5, 0);
  }
  for (let i = 0; i < (boss ? 8 : 3); i++) {
    add(fx, {
      x, y: cy, vx: (Math.random() - 0.5) * 160, vy: -90 - Math.random() * 120, g: 320, drag: 0.8, delay: boss ? 0.4 : 0.05,
      life: 0.7 + Math.random() * 0.3, size: 2.6, shape: 'twinkle', spin: (Math.random() - 0.5) * 4, color: ['#ffe36b', '#ff9ec0', '#8fe3ff', '#c9a6ff'][i % 4],
    });
  }
}

// A tanuki's disguise dropping (2026-11-13): a thick round puff of white smoke where it stood, and
// a single leaf (the leaf it wore to change) tossed up out of it, that rocks and drifts down to the
// ground, lies there a moment and fades.
export function leafPoof(fx, x, y, w, h) {
  const cy = y - h / 2;
  const r = Math.max(9, Math.max(w, h) * 0.32);
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2 + Math.random() * 0.4;
    const sp = r * (2.2 + Math.random() * 1.6);
    add(fx, {
      x: x + Math.cos(a) * r * 0.3, y: cy + Math.sin(a) * r * 0.3, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * 0.6 - 12, drag: 4, curl: 14,
      phase: Math.random() * 6, life: 0.55 + Math.random() * 0.25, size: r * (0.55 + Math.random() * 0.25), shape: 'puff', holes: true, seed: Math.random(),
      color: '#ffffff', shade: i % 2 ? '#e6e2ee' : '#efe6dc',
    });
  }
  add(fx, { x, y: cy, vx: 0, vy: 0, life: 0.5, size: r * 0.9, shape: 'puff', seed: Math.random(), color: '#ffffff', shade: '#e6e2ee' });
  add(fx, {
    x, y: cy - 2, vx: (Math.random() - 0.5) * 14, vy: -85, g: 70, drag: 2.6, sway: 14, phase: Math.random() * 6, delay: 0.06,
    life: 3, size: 4.4, shape: 'leaf', floor: y - 1, color: '#7ccc6a', shade: '#4f9e52',
  });
}

// Footsteps of an endgame weapon's wielder: feathers, stardust, sparks, flames, splashes, embers,
// soul wisps, light streaks, chainsaw sparks and smoke, or neon pixels.
export function elementStep(fx, x, y, element, dir) {
  const c = ELEMENTS[element].sparks;
  switch (element) {
    case 'holy':
      for (let i = 0; i < 2; i++) add(fx, { x: x + (Math.random() - 0.5) * 8, y: y - 2, vx: -dir * 10 + (Math.random() - 0.5) * 20, vy: -30 - Math.random() * 20, drag: 2.5, life: 0.9, size: 1.5, shape: 'petal', spin: 3, sway: 10, phase: i, color: '#ffffff' });
      add(fx, { x, y: y - 1, vx: 0, vy: -20, drag: 2, life: 0.6, size: 0.5, shape: 'star', spin: 0, color: '#ffe36b' });
      break;
    case 'cosmic':
      for (let i = 0; i < 3; i++) add(fx, { x: x + (Math.random() - 0.5) * 10, y: y - 1, vx: -dir * 15 + (Math.random() - 0.5) * 20, vy: -25 - Math.random() * 30, drag: 2, life: 0.8, size: 0.5 + (i % 2), shape: 'star', spin: 0, color: c[i % c.length] });
      break;
    case 'storm':
      for (let i = 0; i < 4; i++) {
        const a = -Math.PI / 2 + (Math.random() - 0.5) * 2;
        add(fx, { x, y: y - 1, vx: Math.cos(a) * 110, vy: Math.sin(a) * 110, g: 200, drag: 4, life: 0.22, size: 1, shape: 'streak', color: c[i % 2] });
      }
      break;
    case 'fire':
      for (let i = 0; i < 3; i++) add(fx, { x: x + (Math.random() - 0.5) * 8, y: y - 1, vx: -dir * 8 + (Math.random() - 0.5) * 10, vy: -35 - Math.random() * 25, drag: 2, life: 0.5, size: 2.2 - i * 0.5, grow: -2, color: c[i % 3] });
      break;
    case 'water':
      for (let i = 0; i < 4; i++) add(fx, { x, y: y - 1, vx: (Math.random() - 0.5) * 70, vy: -60 - Math.random() * 50, g: 420, life: 0.45, size: 1, color: i % 2 ? '#ffffff' : '#8fe3ff' });
      ring(fx, x, y, '#c9f6ff', 2, 26);
      break;
    case 'demonic':
      for (let i = 0; i < 3; i++) add(fx, { x: x + (Math.random() - 0.5) * 8, y: y - 1, vx: -dir * 6 + (Math.random() - 0.5) * 10, vy: -30 - Math.random() * 30, drag: 2, life: 0.55, size: 2 - i * 0.5, grow: -2.5, color: ['#3a0614', '#ff3b2b', '#ffb03b'][i] });
      add(fx, { x, y: y - 2, vx: (Math.random() - 0.5) * 20, vy: -50, drag: 1.5, life: 0.8, size: 0.6, color: '#ffb03b' });
      break;
    case 'bone':
      for (let i = 0; i < 2; i++) add(fx, { x: x + (Math.random() - 0.5) * 8, y: y - 2, vx: -dir * 8 + (Math.random() - 0.5) * 12, vy: -18 - Math.random() * 14, drag: 1.5, life: 0.9, size: 2.2, grow: 1.5, color: i ? '#bfffe0' : '#6bff9a', alpha: 0.45 });
      add(fx, { x, y: y - 1, vx: (Math.random() - 0.5) * 50, vy: -40, g: 300, life: 0.4, size: 0.8, color: '#f3e9cf' });
      break;
    case 'laser':
      for (let i = 0; i < 2; i++) add(fx, { x, y: y - 1 - i * 2, vx: -dir * (140 + i * 60), vy: 0, drag: 6, life: 0.25, size: 1, shape: 'streak', color: c[i] });
      add(fx, { x, y: y - 1, vx: 0, vy: -10, life: 0.4, size: 1.2, shape: 'glow', color: '#5ff3ff' });
      break;
    case 'chainsaw':
      for (let i = 0; i < 3; i++) {
        const a = -Math.PI / 2 - dir * (0.4 + Math.random() * 0.8);
        add(fx, { x, y: y - 1, vx: Math.cos(a) * 120, vy: Math.sin(a) * 120, g: 380, drag: 2, life: 0.3, size: 0.8, shape: 'streak', color: c[i % 3] });
      }
      add(fx, { x: x - dir * 4, y: y - 3, vx: -dir * 10, vy: -14, drag: 1.5, life: 0.8, size: 2, grow: 4, color: '#9a9aa6', alpha: 0.4 });
      break;
    case 'cyber':
      for (let i = 0; i < 3; i++) add(fx, { x: x + Math.round((Math.random() - 0.5) * 10), y: y - 1, vx: 0, vy: -20 - Math.random() * 30, life: 0.6, size: 1, shape: 'pixel', color: c[i % 2] });
      break;
  }
  // A brief glowing footprint.
  add(fx, { x, y, vx: 0, vy: 0, life: 0.5, size: 3, grow: 2, shape: 'flatring', color: ELEMENTS[element].color, alpha: 0.7 });
}

// Sparkles drifting up around someone holding an endgame weapon. Call every frame.
export function elementAura(fx, x, y, element, dt) {
  fx.auraTimer = (fx.auraTimer ?? 0) - dt * 14;
  const c = ELEMENTS[element].sparks;
  while (fx.auraTimer <= 0) {
    fx.auraTimer += 1;
    add(fx, {
      x: x + (Math.random() - 0.5) * 30, y: y - Math.random() * 48, vx: (Math.random() - 0.5) * 6, vy: -12 - Math.random() * 16,
      life: 0.7 + Math.random() * 0.5, size: Math.random() < 0.3 ? 1 : 0.4, shape: 'star', spin: 0, color: c[Math.floor(Math.random() * c.length)],
    });
  }
}

export function ring(fx, x, y, color, size, grow) {
  add(fx, { x, y, vx: 0, vy: 0, life: 0.35, size, r1: size + grow * 0.35, thick: 2.5, flat: 0.2, shape: 'shock', color });
}

// The player's weapon element, so hits spark in its colors.
function elementOf(world) {
  const w = world.char.equipment.weapon;
  const el = w ? ITEMS[w.id].element : null;
  return el ? ELEMENTS[el] : null;
}

// Handles the world's game-feel cues.
export function absorbJuice(fx, world) {
  for (const j of world.juice) {
    // (No shake or view kick on any fight cue: none in fights, the player 2026-12-04. Cutscenes
    // and gathering still shake the view through their own calls.)
    if (isWarrior(world.char) && (j.type === 'hit' || j.type === 'stomp' || (j.type === 'slam' && !j.mob))) continue;
    // (The Mage's blows draw their own fire, frost and lightning (render/mage-fx.js): the stock
    // sparks over them showed a dark disc and a spiky burst, 2026-12-04.)
    // (The Mage's and the Archer's hits land with their own pops: render/mage-fx.js, render/archer-fx.js.)
    // (And the Thief's: render/thief-fx.js.)
    if (j.type === 'hit' && (hasTide(world.char) || sunLine(world.char) || thiefLine(world.char))) continue;
    if (j.type === 'hit') sparks(fx, j.x, j.y, j.crit, j.dir, elementOf(world)?.sparks);
    else if (j.type === 'kill') {
      if (j.leaf) leafPoof(fx, j.x, j.y, j.w, j.h);
      else poof(fx, j.x, j.y, j.w, j.h, j.boss);
      // (No white flash or slow motion when a boss falls: none in fights, the player 2026-12-06.)
    } else if (j.type === 'shockring') {
      // A flat shockwave ring racing out along the ground from (x, y).
      add(fx, { x: j.x, y: j.y, vx: 0, vy: 0, delay: j.delay ?? 0, life: j.life ?? 0.5, size: j.r0 ?? 10, r1: j.r1 ?? 140, thick: j.thick ?? 8, flat: j.flat ?? 0.3, shape: 'shock', color: j.color ?? '#ffffff' });
    } else if (j.type === 'hurt') {
      // (A blow on you, in the remade monsters' soft style, render/mobfx.js: a soft rose glow
      // springing open, one sparkle popping and closing, and three little ones tossed off it.)
      add(fx, { x: j.x, y: j.y, vx: 0, vy: 0, life: 0.26, size: 19, shape: 'softpop', color: '#ffb0c8' });
      add(fx, { x: j.x, y: j.y, vx: 0, vy: 0, life: 0.32, size: 10, shape: 'twinkle', rot: (Math.random() - 0.5) * 0.5, color: '#ff8fb0' });
      for (let i = 0; i < 3; i++) {
        const a = -Math.PI / 2 + (i - 1) * 0.8 + (Math.random() - 0.5) * 0.3;
        add(fx, { x: j.x, y: j.y, vx: Math.cos(a) * 140, vy: Math.sin(a) * 140, g: 160, drag: 4, delay: 1 / 60, life: 0.42, size: 2.8, shape: 'twinkle', spin: 3 * (i - 1), color: i === 1 ? '#ffffff' : '#ffc4d8' });
      }
    } else if (j.type === 'dust') {
      // A companion's footwork (a lunge, a planted heel): dust kicked up from under a foot.
      dust(fx, j.x, j.y, j.count ?? 3, j.dir ?? 0);
    } else if (j.type === 'oniimpact') {
      // The oni's club landing: a hot starburst and shards flung out.
      add(fx, { x: j.x, y: j.y, vx: 0, vy: 0, life: j.big ? 0.26 : 0.16, size: j.big ? 30 : 16, shape: 'flash', rot: Math.random(), spikes: j.big ? 8 : 5, color: '#ff6a3a' });
      add(fx, { x: j.x, y: j.y, vx: 0, vy: 0, life: j.big ? 0.4 : 0.25, size: 6, r1: j.big ? 56 : 30, thick: j.big ? 6 : 4, shape: 'shards', n: j.big ? 11 : 7, seed: Math.random(), rot: Math.random() * 6, color: '#ffd0a0' });
    } else if (j.type === 'confetti') {
      // A shower of confetti over (x, y), `w` wide: little paper bits tumbling down (a thank-you
      // for helping with a quest).
      const colors = j.colors ?? ['#ff8fc1', '#ffe36b', '#8fd3ff', '#9be08f', '#c9a6ff', '#ffffff'];
      for (let i = 0; i < (j.count ?? 40); i++) {
        add(fx, { x: j.x + (Math.random() - 0.5) * (j.w ?? 160), y: j.y - Math.random() * 40, vx: (Math.random() - 0.5) * 40, vy: -40 - Math.random() * 60, g: 60, drag: 1.5, delay: Math.random() * 0.4, life: 2 + Math.random() * 1.2, size: 1.6 + Math.random(), shape: 'petal', spin: 6 + Math.random() * 6, phase: Math.random() * 6, color: colors[i % colors.length] });
      }
    } else if (j.type === 'firework') {
      // A firework: a streak climbing, then a ring of sparks bursting and drifting down.
      const color = j.color ?? '#ffe36b';
      const up = j.rise ?? 120;
      add(fx, { x: j.x, y: j.y, vx: 0, vy: -up / 0.6, life: 0.6, size: 1.2, shape: 'pixel', color: '#fff3c4', delay: j.delay ?? 0 });
      for (let i = 0; i < 26; i++) {
        const a = (i / 26) * Math.PI * 2;
        const sp = 70 + Math.random() * 40;
        add(fx, { x: j.x, y: j.y - up, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, g: 50, drag: 1.6, delay: (j.delay ?? 0) + 0.6, life: 1.1 + Math.random() * 0.4, size: 1 + Math.random() * 0.8, shape: i % 3 ? 'glow' : 'star', spin: 4, color: i % 4 ? color : '#ffffff' });
      }
    } else if (j.type === 'loot') {
      add(fx, { x: j.x, y: j.y, vx: 0, vy: 0, life: 0.4, size: 4, r1: 34, thick: 3, flat: 0.3, shape: 'shock', color: j.color });
      for (let i = 0; i < 8; i++) add(fx, { x: j.x + (Math.random() - 0.5) * 16, y: j.y, vx: (Math.random() - 0.5) * 30, vy: -110 - Math.random() * 90, drag: 2.5, life: 0.5, size: 1.8, shape: 'needle', color: i % 2 ? j.color : '#ffffff' });
      for (let i = 0; i < 5; i++) add(fx, { x: j.x + (Math.random() - 0.5) * 16, y: j.y, vx: 0, vy: -50 - Math.random() * 60, drag: 1, life: 0.7, size: 1.5, shape: 'star', spin: 4, color: i % 2 ? j.color : '#ffffff' });
    } else if (j.type === 'stomp') {
      // A heavy move plants a foot (only the Warrior's are heavy, and hers are drawn in
      // render/warrior-fx.js, so this is for anyone else's): a puff of dust skids out from under it,
      // and a big one adds a small ring on the ground.
      const [, puff, puffShade] = SLAM_TINT;
      dust(fx, j.x - j.dir * 4, j.y, j.big ? 6 : 3, -j.dir, puff, puffShade);
      dust(fx, j.x + j.dir * 4, j.y, j.big ? 3 : 1, j.dir, puff, puffShade);
      if (j.big) add(fx, { x: j.x, y: j.y, vx: 0, vy: 0, life: 0.3, size: 6, r1: 34, thick: 3, flat: 0.22, shape: 'shock', color: '#ffffff' });
    } else if (j.type === 'slam') {
      // (A field monster's slam: its soft ring and dust clouds are drawn whole in render/mobfx.js.
      // The rest is the warriors' own stomp.)
      if (j.mob) continue;
      // A heavy stomp (an axe's overhead): rock spikes burst up, dust billows along the ground, and a
      // shockwave rolls out in lavender rock.
      const [spike, puff, puffShade, ring] = SLAM_TINT;
      add(fx, { x: j.x, y: j.y, vx: 0, vy: 0, life: 0.3, size: 30, w: 26, n: 5, shape: 'crown', color: spike });
      for (let i = 0; i < 14; i++) dust(fx, j.x + (Math.random() - 0.5) * j.range * 1.6, j.y, 1, 0, puff, puffShade);
      landing(fx, j.x, j.y, true);
      add(fx, { x: j.x, y: j.y, vx: 0, vy: 0, life: 0.45, size: 16, r1: j.range * 1.3, thick: 5, flat: 0.22, shape: 'shock', color: ring });
    }
  }
  world.juice.length = 0;
}

// Floating motes that give each kind of map its mood.
const AMBIENT = {
  town: { rate: 3, make: (x, y) => ({ x, y, vx: 14 + Math.random() * 10, vy: 12 + Math.random() * 8, life: 7, size: 1.5, shape: 'petal', color: '#ffc2d6', spin: 2, sway: 18 }) },
  meadow: { rate: 3, make: (x, y) => ({ x, y, vx: 10, vy: 8 + Math.random() * 6, life: 7, size: 1.5, shape: 'petal', color: Math.random() < 0.5 ? '#ffffff' : '#ffe36b', spin: 2, sway: 22 }) },
  harbor: { rate: 2, make: (x, y) => ({ x, y, vx: 6, vy: -4, life: 6, size: 1, shape: 'glint', color: '#ffffff', sway: 8 }) },
  forest: { rate: 3, make: (x, y) => ({ x, y, vx: 0, vy: -3, life: 6, size: 1.5, shape: 'glow', color: '#d8ff8a', sway: 14 }) },
  ruins: { rate: 2, make: (x, y) => ({ x, y, vx: 3, vy: -5, life: 6, size: 1, shape: 'glow', color: '#c9a6ff', sway: 10 }) },
  cave: { rate: 3, make: (x, y) => ({ x, y, vx: 0, vy: -6, life: 5, size: 1, shape: 'glint', color: '#8fe3ff', sway: 6 }) },
  sky: { rate: 3, make: (x, y) => ({ x, y, vx: 18, vy: 2, life: 7, size: 1.5, shape: 'glint', color: '#fff3a6', sway: 10 }) },
  shrine: { rate: 3, make: (x, y) => ({ x, y, vx: 12, vy: 10 + Math.random() * 6, life: 7, size: 1.5, shape: 'petal', color: Math.random() < 0.6 ? '#ffc6de' : '#ffffff', spin: 2, sway: 20 }) },
  tea: { rate: 2, make: (x, y) => ({ x, y, vx: 8, vy: 8 + Math.random() * 5, life: 7, size: 1.5, shape: 'petal', color: Math.random() < 0.6 ? '#9fd88a' : '#d8f0b0', spin: 2, sway: 16 }) },
  ridge: { rate: 2, make: (x, y) => ({ x, y, vx: 2, vy: -4, life: 6, size: 1.2, shape: 'glow', color: '#cfe0ff', sway: 10 }) },
  springs: { rate: 2, make: (x, y) => ({ x, y, vx: 2, vy: -8, life: 5, size: 1.5, shape: 'glow', color: '#ffffff', sway: 12 }) },
  snow: { rate: 4, make: (x, y) => ({ x, y, vx: 6, vy: 14 + Math.random() * 8, life: 7, size: 1.4, shape: 'glow', color: '#ffffff', sway: 16 }) },
};

export function updateParticles(fx, dt, world, cam, viewW, viewH) {
  fx.trauma = Math.max(0, fx.trauma - (fx.drain ?? 1) * dt);

  // (Indoors, none of the town's outdoor motes: no petals or sea glints drifting round a room.)
  // (`look.noAmbient`: a map with its own ambience, like Mossy Woods' leaves and fireflies.)
  const amb = world.map.indoor || world.map.look?.noAmbient ? null : AMBIENT[world.map.theme];
  if (amb) {
    fx.ambientTimer -= dt * amb.rate;
    while (fx.ambientTimer <= 0) {
      fx.ambientTimer += 1;
      const x = cam.x - 40 + Math.random() * (viewW + 40);
      const y = cam.y + Math.random() * viewH;
      add(fx, { ...amb.make(x, y), ambient: true, phase: Math.random() * 6 });
    }
  }

  // Weather (world/weather.js): rain streaking down, or snow drifting, across the view.
  // (None falls in an underground zone: render/scenery.js zones.)
  if (world.weather && !zoneLook(world.map, cam.y + viewH * 0.6, cam.x + viewW / 2)?.underground) {
    const rain = world.weather === 'rain';
    // (Where the map would rather: blossom petals instead of rain, Sakura Sprint's.)
    const petals = rain && world.map.look?.petalRain;
    fx.weatherTimer = (fx.weatherTimer ?? 0) - dt * (petals ? 34 : rain ? 110 : 26);
    while (fx.weatherTimer <= 0) {
      fx.weatherTimer += 1;
      const x = cam.x - 40 + Math.random() * (viewW + 80);
      const y = cam.y - 10 + Math.random() * 30;
      if (petals) {
        add(fx, { x, y, vx: -16 + Math.random() * 10, vy: 30 + Math.random() * 16, life: viewH / 34, size: 1 + Math.random() * 0.7, color: ['#ffc4d6', '#ffe2ec', '#ff9fbc'][Math.floor(Math.random() * 3)], alpha: 0.95, ambient: true, phase: Math.random() * 6, sway: 20 });
        continue;
      }
      add(fx, rain
        ? { x, y, vx: -30, vy: 380 + Math.random() * 80, life: (viewH + 20) / 420, size: 0.9, shape: 'needle', color: '#d6ebff', alpha: 0.85, ambient: true, phase: 0 }
        : { x, y, vx: -8 + Math.random() * 16, vy: 22 + Math.random() * 14, life: viewH / 28, size: 0.8 + Math.random() * 0.7, color: '#ffffff', alpha: 0.9, ambient: true, phase: Math.random() * 6 });
    }
  }

  for (const p of fx.list) {
    p.age += dt;
    if (p.age < 0) continue;
    p.vy += p.g * dt;
    // Smoke curls as it drifts.
    if (p.curl) p.vx += Math.sin(p.age * 4 + p.phase) * p.curl * dt * 4;
    const k = Math.exp(-p.drag * dt);
    p.vx *= k;
    p.vy *= k;
    p.x += p.vx * dt + (p.sway && !p.landed ? Math.sin(p.age * 1.6 + p.phase) * p.sway * dt : 0);
    p.y += p.vy * dt;
    // (Something that settles on the ground: it stops where it lands.)
    if (p.floor !== undefined && p.y >= p.floor && p.vy >= 0) {
      p.y = p.floor;
      p.vy = 0;
      p.vx = 0;
      p.g = 0;
      p.landed ??= p.age;
    }
    p.size += p.grow * dt;
  }
  fx.list = fx.list.filter((p) => p.age < p.life);
}

// Shapes drawn as solid cel art (see fxkit.js).
const CEL = new Set(['needle', 'flash', 'shock', 'shards', 'puff', 'crown', 'wisp', 'contrast', 'twinkle', 'cloud', 'softpop', 'softring']);

export function drawParticles(ctx, fx, cam, time) {
  ctx.save();
  for (const p of fx.list) {
    if (p.age < 0) continue;
    const t = p.age / p.life;
    // Ambient motes fade in and out; most effects fade out, and cel shapes stay solid and shrink
    // or break apart instead, only fading right at the end.
    const a = p.ambient ? Math.min(1, t * 5, (1 - t) * 4) * (p.shape === 'glow' ? 0.5 + 0.5 * Math.sin(time * 4 + p.phase) : 1) : CEL.has(p.shape) ? Math.min(1, (1 - t) / 0.2) : 1 - t;
    ctx.globalAlpha = Math.max(0, a * p.alpha);
    ctx.fillStyle = p.color;
    ctx.strokeStyle = p.color;
    const x = p.x - cam.x;
    const y = p.y - cam.y;
    switch (p.shape) {
      case 'bead': {
        // A see-through round bead in its own colour (the ground's dust and bits, 2026-12-14): pops
        // open with a little bounce, swells a touch and thins away. Soft edge, white heart.
        const k = t < 0.22 ? springy(t / 0.22) : 1 + (p.swell ?? 0.35) * (t - 0.22);
        const r = Math.max(0.4, p.size * k);
        const gr = ctx.createRadialGradient(x - r * 0.2, y - r * 0.25, 0, x, y, r);
        gr.addColorStop(0, p.plain ? p.color : '#ffffff');
        gr.addColorStop(0.4, p.color);
        gr.addColorStop(0.8, p.shade ?? p.color);
        gr.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.globalAlpha = Math.max(0, (p.alpha ?? 1) * (p.see ?? 0.8) * (1 - sstep(Math.max(0, (t - 0.35) / 0.65))));
        ctx.fillStyle = gr;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'needle': {
        const sp = Math.hypot(p.vx, p.vy);
        needle(ctx, x, y, Math.atan2(p.vy, p.vx), Math.max(2, Math.min(10, sp * 0.05)) * (1 - t * 0.5), p.size * (1 - t * 0.7), p.color);
        break;
      }
      case 'contrast':
        contrast(ctx, x, y, p.size, p.color);
        break;
      case 'flash': {
        // Opens tiny-to-huge in one jump, then the spikes pull in and thin out, held on twos
        // (30 drawings a second) so it pops like hand-timed animation.
        const st = stepped(t, Math.max(3, Math.round(p.life * 30)));
        const k = st === 0 ? 0.45 : st < 0.3 ? 1.12 : 1 - ((st - 0.3) / 0.7) * 0.55;
        starFlash(ctx, x, y, p.size * k, p.spikes ?? 4, p.rot ?? 0, p.color, '#ffffff', p.size * 0.3 * (1 - st * 0.8));
        break;
      }
      case 'shock': {
        // Expands fast and thins out; a flat ring never gets thicker than it is tall.
        const r = p.size + (p.r1 - p.size) * easeOut(t);
        shock(ctx, x, y, r, r * (p.flat ?? 1), Math.min(p.thick * (1 - t) ** 1.3, r * (p.flat ?? 1) * 0.8), p.color);
        break;
      }
      case 'shards':
        shardRing(ctx, x, y, p.size + (p.r1 - p.size) * easeOut(t), p.thick * (1 - t) ** 1.2, p.n, p.seed, p.rot + t * 0.6, p.color);
        break;
      // (The monsters' soft shapes, render/mobfx.js: each springs open with a little overshoot and
      // eases away.)
      case 'twinkle': {
        const k = t < 0.3 ? springy(t / 0.3) : 1 - sstep((t - 0.3) / 0.7) * 0.85;
        softSparkle(ctx, x, y, p.size * k, p.color, 1, (p.rot ?? 0) + p.age * p.spin);
        break;
      }
      case 'cloud': {
        const k = t < 0.3 ? springy(t / 0.3) : 1 - sstep((t - 0.3) / 0.7) * 0.8;
        softCloud(ctx, x, y, p.size * k, p.color, p.shade ?? '#e4dcf4');
        break;
      }
      case 'softpop':
        glowDisc(ctx, x, y, p.size * springy(Math.min(1, t / 0.35)), p.color, 1 - sstep(t));
        break;
      case 'softring': {
        const r = p.size + (p.r1 - p.size) * easeOut(t);
        softRing(ctx, x, y, r, r * (p.flat ?? 1), p.thick * (1 - t) ** 1.2, p.color);
        break;
      }
      case 'haze': {
        // Soft dust, no outline (the realistic jobs' stomps): a blurred cloud that swells and thins.
        const k = t < 0.2 ? easeOut(t / 0.2) : 1;
        const r = p.size * (0.6 + 0.6 * t) * k;
        ctx.save();
        for (const [rr, al] of [[1, 0.18], [0.65, 0.22], [0.35, 0.2]]) {
          ctx.fillStyle = p.color;
          ctx.globalAlpha = al * (1 - t);
          ctx.beginPath();
          ctx.arc(x, y, r * rr, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
        break;
      }
      case 'puff': {
        // Billows out fast, then shrinks away.
        const k = t < 0.25 ? easeOut(t / 0.25) : 1 - ((t - 0.25) / 0.75) ** 0.8;
        puff(ctx, x, y, p.size * k, p.color, p.shade ?? '#e4dcf4', p.holes && t > 0.45 ? (t - 0.45) / 0.55 : 0, p.seed ?? 0);
        break;
      }
      case 'crown': {
        const k = t < 0.18 ? easeOut(t / 0.18) : 1 - easeIn((t - 0.18) / 0.82);
        crown(ctx, x, y, p.size * k, p.w, p.n, p.color);
        break;
      }
      case 'wisp': {
        const k = easeOut(Math.min(1, t * 3)) * (1 - easeIn(t));
        wisp(ctx, x, y, p.size * k, p.h * (1 - t * 0.5), p.dir, p.color, p.shade);
        break;
      }
      case 'streak': {
        const len = Math.min(6, Math.hypot(p.vx, p.vy) * 0.03);
        ctx.lineWidth = p.size;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x - (p.vx / (Math.hypot(p.vx, p.vy) || 1)) * len, y - (p.vy / (Math.hypot(p.vx, p.vy) || 1)) * len);
        ctx.stroke();
        break;
      }
      case 'ring':
      case 'flatring':
        ctx.lineWidth = 2 * (1 - t) + 0.5;
        ctx.beginPath();
        ctx.ellipse(x, y, Math.max(0.3, p.size), Math.max(0.3, p.shape === 'flatring' ? p.size * 0.18 : p.size), 0, 0, Math.PI * 2);
        ctx.stroke();
        break;
      case 'star': {
        const r = p.size + 1;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(p.age * p.spin);
        ctx.fillRect(-r, -0.5, r * 2, 1.5);
        ctx.fillRect(-0.5, -r, 1.5, r * 2);
        ctx.restore();
        break;
      }
      case 'leaf': {
        // Rocks side to side as it falls, settles flat when it lands, and fades out at the end.
        ctx.globalAlpha = Math.max(0, Math.min(1, (p.life - p.age) / 0.6)) * p.alpha;
        const rock = p.landed !== undefined ? 0.25 * Math.exp(-(p.age - p.landed) * 5) * Math.cos((p.age - p.landed) * 14) : Math.sin(p.age * 3.4 + p.phase) * 0.8;
        const L = p.size * 1.3;
        const W = p.size * 0.62;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(rock + (p.landed !== undefined ? 0.12 : 0));
        ctx.beginPath();
        ctx.moveTo(-L, 0);
        ctx.quadraticCurveTo(0, -W * 1.6, L, 0);
        ctx.quadraticCurveTo(0, W * 1.6, -L, 0);
        ctx.fill();
        ctx.fillStyle = p.shade;
        ctx.fillRect(-L * 0.8, -0.3, L * 1.6, 0.6);
        ctx.fillRect(-L - 1.2, -0.3, 1.4, 0.6);
        ctx.restore();
        break;
      }
      case 'petal':
        ctx.beginPath();
        ctx.ellipse(x, y, p.size + 0.5, p.size * (0.4 + 0.4 * Math.abs(Math.sin(p.age * p.spin + p.phase))), p.age, 0, Math.PI * 2);
        ctx.fill();
        break;
      case 'glow':
        ctx.globalAlpha *= 0.35;
        ctx.beginPath();
        ctx.arc(x, y, p.size * 2.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha /= 0.35;
        ctx.fillRect(snap(x), snap(y), 1, 1);
        break;
      case 'glint': {
        const tw = Math.abs(Math.sin(time * 3 + p.phase));
        ctx.fillRect(snap(x), snap(y), 1, 1);
        if (tw > 0.7) {
          ctx.fillRect(snap(x) - 1, snap(y), 3, 1);
          ctx.fillRect(snap(x), snap(y) - 1, 1, 3);
        }
        break;
      }
      case 'pixel':
        ctx.fillRect(snap(x), snap(y), p.size * 2, p.size * 2);
        break;
      default:
        ctx.beginPath();
        ctx.arc(x, y, Math.max(0.3, p.size), 0, Math.PI * 2);
        ctx.fill();
    }
  }
  ctx.restore();
}
