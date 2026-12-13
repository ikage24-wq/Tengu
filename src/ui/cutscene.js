// Story cutscenes (world.scene, data/story.js): the screen letterboxes, a chapter's title card
// sweeps in, and the story plays out line by line in a dialogue box with whoever is speaking drawn
// big beside it, acting out the line (happy, sad, surprised, angry). Between the lines the scene is
// staged in the world itself (world/director.js): the camera pans, people walk, turn and hop,
// emotes pop over their heads, speech bubbles type out over them, bursts of petals or sparkles,
// fades, flashes and shakes. Lines and bubbles type out; Z, Space, Enter, a click or a tap finishes
// one or moves on; holding Z (or the mouse) plays the staging faster; Esc skips the rest.

import { drawHayate } from '../render/hayate.js';
import { NPCS } from '../data/npcs.js';
import { hudBox, hudBoxes, FRAME } from './uisize.js';
import { MOBS } from '../data/mobs.js';
import { SCENES } from '../data/story.js';
import { wornGear } from '../core/character.js';
import { sceneStep, advanceScene, fillScene, isStaging } from '../world/story.js';
import { actorAt as stageActor } from '../world/director.js';
import { castOf } from '../world/cast.js';
import { drawMochiAnim } from '../render/mochi-anim.js';
import { MOCHI_SIZE } from '../render/wagashi.js';
import { babbleAlong } from '../audio/babble.js';
import { drawHero } from '../render/hero.js';
import { drawMonster, rigTop, ARTS } from '../render/monsters.js';
import { drawFawnelleFace } from '../render/fawnelle/index.js';
import { drawCloseLine, drawCutin, drawTitle, closeBars } from './closeup.js';
import { CLOSEUP_SCENES } from '../data/scenes.js';
import { COLORS, THEMES, text, wrap, box, softShadow, roundRect, sparkle, font } from './kit.js';

const BAR = 34;
export const TYPE = 55; // characters a second
const CARD = 2.8; // how long a title card stays up on its own

// Each face a line can carry, for heroes and NPCs.
const FACES = { happy: 'excited', sad: 'sad', surprised: 'shock', angry: 'angry', smug: 'smug',
  // Malvina's own faces (render/hero.js): her scheming smirk, the big laugh, a blush, a tantrum.
  scheme: 'scheme', ohoho: 'ohoho', fluster: 'fluster', tantrum: 'tantrum' };
// The queens' and kings' name ribbons, in their own colours.
const COLORS_OF = { sylvana: '#5fb87f', tamamo: '#f08a3a', lilith: '#e0507e', selene: '#7a96e0', crystalking: '#9a7ae0', alder: '#4f9a82', hayate: '#5aa8c8' };

// Handles the controls while a scene plays. Returns true while one is on.
export function sceneInput(world, input) {
  const sc = world.scene;
  if (!sc) return false;
  const step = sceneStep(world);
  const go = ['KeyZ', 'Space', 'Enter', 'NumpadEnter', 'ControlLeft', 'ArrowUp'].some((k) => input.pressed.has(k)) || input.mouse.clicked;
  if (world.cine) world.cine.fast = input.held.has('KeyZ') || input.held.has('Space') || input.mouse.down;
  if (input.pressed.has('Escape')) advanceScene(world, true);
  else if (isStaging(step)) {
    // Staging plays out by itself; a press moves a speech bubble on.
    if (go && world.cine) world.cine.go = true;
  } else if (step?.card) {
    if ((go && sc.t > 0.6) || sc.t > CARD) advanceScene(world);
  } else if (go) {
    // A line still typing shows in full first.
    if (sc.t * TYPE < fillScene(world, step?.text).length) sc.t = 99;
    else advanceScene(world);
  }
  input.mouse.clicked = false;
  input.pressed.clear();
  input.held.clear();
  return true;
}

export function drawScene(ui, world, cam) {
  const sc = world.scene;
  if (!sc) return;
  const { ctx } = ui;
  const step = sceneStep(world);
  if (!step) return;
  const c = world.cine;
  const real = performance.now() / 1000;
  if (c) {
    c.shownAt ??= real;
    // What the staging puts in the world: bursts, emotes, a speech bubble; then the fade and flash.
    if (cam) {
      // (Pushed in for a close shot, the world is drawn `z` times larger: the bursts grow with it;
      // emotes and bubbles stay their own size, over the same heads.)
      const z = cam.zoom ?? 1;
      ctx.save();
      ctx.scale(z, z);
      for (const p of c.bursts) drawBurst(ctx, p, p.x - cam.x, p.y - cam.y, real);
      ctx.restore();
      for (const e of c.emotes) {
        const a = actorAt(world, e.who);
        if (a) drawEmote(ctx, e, (a.x - cam.x) * z, (a.y - cam.y - a.h) * z - 6, real);
      }
      if (c.say) {
        const a = actorAt(world, c.say.who);
        if (a) drawSay(ctx, world, c.say, (a.x - cam.x) * z, (a.y - cam.y - a.h) * z - 8, real);
      }
    }
    if (c.spot && cam) {
      // The spotlight: dark all round, a soft ring of light on whoever it follows.
      const a = actorAt(world, c.spot.who);
      if (a) {
        const z = cam.zoom ?? 1;
        const sx = (a.x - cam.x) * z;
        const sy = (a.y - cam.y - a.h * 0.5) * z;
        const r = (c.spot.r + a.h * 0.4) * z;
        const g = ctx.createRadialGradient(sx, sy, r * 0.7, sx, sy, r * 1.15);
        g.addColorStop(0, 'rgba(14,8,28,0)');
        g.addColorStop(1, `rgba(14,8,28,${0.78 * c.spot.a})`);
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, 640, 360);
        ctx.fillStyle = `rgba(255,240,200,${0.08 * c.spot.a})`;
        ctx.beginPath();
        ctx.moveTo(sx - 18, 0);
        ctx.lineTo(sx + 18, 0);
        ctx.lineTo(sx + r, sy + a.h * 0.5);
        ctx.lineTo(sx - r, sy + a.h * 0.5);
        ctx.fill();
      }
    }
    if (c.fade.a > 0) {
      ctx.fillStyle = hexA(c.fade.color ?? '#1e1430', c.fade.a);
      ctx.fillRect(0, 0, 640, 360);
    }
    if (c.flash) {
      ctx.fillStyle = hexA(c.flash.color, Math.max(0, c.flash.a) * 0.8);
      ctx.fillRect(0, 0, 640, 360);
    }
    if (c.eyes && cam) drawDarkEyes(ctx, c.eyes, cam);
  }
  // The close-up scenes (ui/closeup.js): a boss's title card, a cut-in.
  const close = CLOSEUP_SCENES.has(sc.id);
  if (c?.cutin) drawCutin(ctx, world, c.cutin, BAR);
  if (c?.title) drawTitle(ctx, world, c.title);
  // Letterbox bars slide in at the start.
  const bar = BAR * easeOut(Math.min(1, (real - (c?.shownAt ?? real - 1)) / 0.35));
  if (close) closeBars(ctx, bar);
  else {
    ctx.fillStyle = 'rgba(30,20,48,0.94)';
    ctx.fillRect(0, 0, 640, bar);
    ctx.fillRect(0, 360 - bar, 640, bar);
  }
  const filled = { ...step, text: fillScene(world, step.text), sub: fillScene(world, step.sub) };
  if (step.card) drawCard(ctx, filled, sc.t);
  else if (!isStaging(step) && close) {
    const prev = SCENES[sc.id][sc.i - 1];
    const rate = TYPE * (step.mood === 'sleepy' ? 0.45 : 1);
    if (step.who) babble(world, `line|${sc.i}`, step.who, step.mood, filled.text, Math.floor(sc.t * rate));
    drawCloseLine(ctx, world, filled, sc.t, {
      bar: BAR, type: rate, name: nameOf(world, step.who), nod: Boolean(prev && prev.who === step.who && prev.text !== undefined && !isStaging(prev)),
      // (someone without a bust of their own, a Mochi or Hayate: their portrait face, bigger)
      fallback: (who, x, y) => {
        ctx.save();
        ctx.translate(x, y + 10);
        ctx.scale(2.2, 2.2);
        drawSpeaker(ctx, world, { ...filled, who, text: who === step.who ? filled.text : '' }, 0, 0, sc.t, false);
        ctx.restore();
      },
    });
  } else if (!isStaging(step)) drawLine(ctx, world, filled, sc.t, lineAtTop(world, step, cam));
  // Where you are in the scene, and how to skip it.
  const n = SCENES[sc.id].length;
  if (n > 40) {
    // (A long scene, the prologue: a thin bar filling as it goes.)
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.fillRect(240, 17, 160, 2);
    ctx.fillStyle = '#ffb8dc';
    ctx.fillRect(240, 17, 160 * Math.min(1, (sc.i + 1) / n), 2);
  } else for (let k = 0; k < n; k++) {
    ctx.fillStyle = k <= sc.i ? '#ffb8dc' : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.arc(320 - (n - 1) * 5 + k * 10, 18, k === sc.i ? 2.6 : 1.8, 0, Math.PI * 2);
    ctx.fill();
  }
  text(ctx, isStaging(step) ? 'Hold Z: faster   Esc: skip' : 'Esc: skip', 630, 21, { size: 7, align: 'right', color: 'rgba(255,255,255,0.55)' });
}

const hexA = (hex, a) => `rgba(${parseInt(hex.slice(1, 3), 16)},${parseInt(hex.slice(3, 5), 16)},${parseInt(hex.slice(5, 7), 16)},${a})`;

// Eyes in the dark (world/director.js `eyes`: Warden Nightquill's lights out): two big round owl eyes glowing
// gold, a soft halo round each, coming up out of the black; halfway, one slow blink (the lids come down from the
// top and go back up); fading as the scene lets go.
function drawDarkEyes(ctx, e, cam) {
  const z = cam.zoom ?? 1;
  const a = Math.min(1, e.t / 0.35) * Math.min(1, Math.max(0, (e.dur - e.t) / 0.3));
  if (a <= 0) return;
  const b0 = e.dur * 0.45;
  const shut = e.t > b0 && e.t < b0 + 0.5 ? Math.sin(((e.t - b0) / 0.5) * Math.PI) : 0;
  const r = 5.2 * z;
  ctx.save();
  ctx.globalAlpha = a;
  for (const sd of [-1, 1]) {
    const x = (e.x + sd * e.gap - cam.x) * z;
    const y = (e.y - cam.y) * z;
    const halo = ctx.createRadialGradient(x, y, r * 0.6, x, y, r * 3.2);
    halo.addColorStop(0, `rgba(255,210,90,${0.38 * (1 - shut * 0.8)})`);
    halo.addColorStop(1, 'rgba(255,190,60,0)');
    ctx.fillStyle = halo;
    ctx.fillRect(x - r * 3.4, y - r * 3.4, r * 6.8, r * 6.8);
    ctx.save();
    // (the lid: what's left of the eye below it as it comes down)
    ctx.beginPath();
    ctx.rect(x - r * 1.2, y - r + 2 * r * shut, r * 2.4, r * 2.4);
    ctx.clip();
    const iris = ctx.createRadialGradient(x - r * 0.2, y - r * 0.25, r * 0.1, x, y, r);
    iris.addColorStop(0, '#fff8c8');
    iris.addColorStop(0.45, '#ffd84e');
    iris.addColorStop(1, '#e8961e');
    ctx.fillStyle = iris;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1c1008';
    ctx.beginPath();
    ctx.arc(x + sd * 0.3 * z, y + 0.3 * z, r * 0.46, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.95)';
    ctx.beginPath();
    ctx.arc(x - r * 0.32, y - r * 0.36, r * 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    // (the lid's edge, a soft dark line as it closes)
    if (shut > 0.02 && shut < 0.98) {
      ctx.strokeStyle = 'rgba(40,24,12,0.9)';
      ctx.lineWidth = 1.2 * z;
      ctx.beginPath();
      ctx.moveTo(x - r * 0.95, y - r + 2 * r * shut);
      ctx.quadraticCurveTo(x, y - r + 2 * r * shut + r * 0.35, x + r * 0.95, y - r + 2 * r * shut);
      ctx.stroke();
    }
  }
  ctx.restore();
}

// Where an actor's feet are and how tall they stand (the hero, an NPC on the map, a monster in the
// scene or one of the scene's own cast, lifted while they hop): world/director.js.
// (A rigged monster stands in a roomy box and its data height is only a guess at its size: emotes,
// bubbles and the spotlight go by its drawn body, measured (render/monsters.js rigTop), over the
// middle of its head, 2026-11-25.)
const actorAt = (world, who) => {
  const a = stageActor(world, who);
  const m = a?.mob;
  const rig = m && ARTS[m.def.art]?.rig;
  const b = rig ? rigTop(m.def.art, rig, m.def) : null;
  if (!b) return a;
  // (as big as it's drawn: data/mob-sizes.js)
  const k = m.def.size ?? 1;
  return { ...a, h: b.h * k, x: a.x + ((m.heading ?? m.dir) < 0 ? -1 : 1) * b.hc * k };
};

const easeOutBack = (u) => 1 + 2.7 * (u - 1) ** 3 + 1.7 * (u - 1) ** 2;

function heart(ctx, x, y, s, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y + s * 0.9);
  ctx.bezierCurveTo(x - s * 1.4, y - s * 0.1, x - s * 0.7, y - s * 1.2, x, y - s * 0.45);
  ctx.bezierCurveTo(x + s * 0.7, y - s * 1.2, x + s * 1.4, y - s * 0.1, x, y + s * 0.9);
  ctx.fill();
}

// An emote over someone's head: it pops in with a little overshoot, bobs, and fades at the end.
function drawEmote(ctx, e, x, y, real) {
  const pop = easeOutBack(Math.min(1, e.t / 0.28));
  const fade = Math.min(1, (e.dur - e.t) / 0.3);
  const bob = Math.sin(e.t * 5) * 1.2;
  ctx.save();
  ctx.globalAlpha = Math.max(0, fade);
  ctx.translate(Math.round(x + 10), Math.round(y + bob));
  ctx.scale(pop, pop);
  const k = e.kind;
  if (k === 'sweat') {
    // A drop sliding down the side of the head.
    const s = Math.min(1, e.t / 0.6) * 6;
    ctx.fillStyle = '#8fd0ff';
    ctx.strokeStyle = '#4a8ac8';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(4, 14 + s - 6);
    ctx.quadraticCurveTo(8, 14 + s, 4, 14 + s + 4);
    ctx.quadraticCurveTo(0, 14 + s, 4, 14 + s - 6);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    return;
  }
  if (k === 'zzz') {
    for (let i = 0; i < 3; i++) {
      const u = ((e.t * 0.6 + i / 3) % 1);
      ctx.globalAlpha = Math.max(0, fade) * (1 - u);
      text(ctx, 'z', 2 + u * 10 + i * 2, -u * 18, { size: 7 + i * 2, bold: true, color: '#9fb8ff', outline: '#ffffff' });
    }
    ctx.restore();
    return;
  }
  // The rest sit in a round white bubble with a little tail.
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#8f6cc4';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(0, -4, 9, 0, Math.PI * 2);
  ctx.moveTo(-4, 3);
  ctx.lineTo(-7, 9);
  ctx.lineTo(0, 4);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(0, -4, 8.2, 0, Math.PI * 2);
  ctx.fill();
  if (k === '!') text(ctx, '!', 0, 0.5, { size: 13, bold: true, align: 'center', color: '#ffb020', outline: '#7a4a10' });
  else if (k === '?') text(ctx, '?', 0, 0.5, { size: 12, bold: true, align: 'center', color: '#4f95e0', outline: '#1e4a80' });
  else if (k === 'heart') heart(ctx, 0, -4, 5 + Math.sin(e.t * 9) * 0.6, '#ff6b9a');
  else if (k === 'note') text(ctx, '♪', 0.5, 0.5, { size: 12, bold: true, align: 'center', color: '#8f6cc4' });
  else if (k === 'idea') {
    ctx.fillStyle = '#ffe36b';
    ctx.beginPath();
    ctx.arc(0, -6, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c8b8d8';
    ctx.fillRect(-2, -2, 4, 3);
    ctx.strokeStyle = '#ffd020';
    ctx.lineWidth = 1;
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + (i - 2) * 0.55;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 6.5, -6 + Math.sin(a) * 6.5);
      ctx.lineTo(Math.cos(a) * 8, -6 + Math.sin(a) * 8);
      ctx.stroke();
    }
  } else sparkle(ctx, 0, -4, 5 + Math.sin(e.t * 8), '#ffd36b');
  ctx.restore();
}

// A speech bubble in the world over whoever speaks, the words typing out, a little arrow once
// they're all there.
function drawSay(ctx, world, say, x, y, real) {
  const words = fillScene(world, say.text);
  // (A bubble on a person babbles too; one on a thing - a phone's screen - doesn't.)
  if (typeof say.who === 'string') babble(world, `say|${world.scene?.i}`, say.who, null, words, Math.floor(say.t * 55));
  const W = Math.min(180, Math.max(60, words.length * 4.2 + 20));
  ctx.font = font(8, false);
  const lines = Math.max(1, Math.ceil(ctx.measureText(words).width / (W - 16)));
  const H = 12 + lines * 10;
  const bx = Math.max(6, Math.min(634 - W, x - W / 2));
  const by = y - H;
  const pop = easeOutBack(Math.min(1, say.t / 0.2));
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(pop, pop);
  ctx.translate(-x, -y);
  softShadow(ctx, bx, by, W, H, 8, 3);
  box(ctx, bx, by, W, H, { fill: '#ffffff', edge: '#8f6cc4', r: 8, width: 1.6 });
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#8f6cc4';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(x - 5, by + H - 1);
  ctx.lineTo(x, by + H + 7);
  ctx.lineTo(x + 5, by + H - 1);
  ctx.fill();
  ctx.stroke();
  ctx.fillRect(x - 4, by + H - 2.5, 8, 2.5);
  const chars = Math.floor(say.t * TYPE);
  wrap(ctx, words, bx + 8, by + 13, W - 16, { size: 8, chars, lineHeight: 10, color: COLORS.ink });
  if (chars >= words.length) {
    const bob = Math.sin(real * 6) * 1.2;
    ctx.fillStyle = '#ff8fc1';
    ctx.beginPath();
    ctx.moveTo(bx + W - 10, by + H - 8 + bob);
    ctx.lineTo(bx + W - 5, by + H - 5 + bob);
    ctx.lineTo(bx + W - 10, by + H - 2 + bob);
    ctx.fill();
  }
  ctx.restore();
}

// A bit of a burst: sparkles, little hearts, cherry petals, leaves, wind streaks or confetti.
function drawBurst(ctx, p, x, y, real) {
  if (p.t < 0) return;
  const a = Math.min(1, (p.life - p.t) / 0.4);
  ctx.save();
  ctx.globalAlpha = Math.max(0, a);
  const spin = p.t * 6 + p.seed;
  if (p.kind === 'sparkle') sparkle(ctx, x, y, 2 + Math.sin(spin) * 1, p.seed > 5 ? '#ffe36b' : '#ffffff');
  else if (p.kind === 'hearts') heart(ctx, x, y, 2.6, p.seed > 5 ? '#ff6b9a' : '#ffb8dc');
  else if (p.kind === 'petals' || p.kind === 'leaves') {
    ctx.translate(x + Math.sin(spin) * 3, y);
    ctx.rotate(spin);
    ctx.fillStyle = p.kind === 'petals' ? (p.seed > 5 ? '#ffc6de' : '#ff9ec0') : (p.seed > 5 ? '#8fdc9a' : '#5fae7a');
    ctx.beginPath();
    ctx.ellipse(0, 0, 3, 1.6, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (p.kind === 'coins') {
    // A gold coin flipping as it flies.
    ctx.translate(x, y);
    ctx.scale(Math.cos(spin * 2), 1);
    ctx.fillStyle = '#ffd36b';
    ctx.beginPath();
    ctx.arc(0, 0, 2.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8a83a';
    ctx.fillRect(-0.6, -1.6, 1.2, 3.2);
  } else if (p.kind === 'shells') {
    // A little fan shell, pink or cream, tumbling.
    ctx.translate(x, y);
    ctx.rotate(spin);
    ctx.fillStyle = p.seed > 5 ? '#ffc8d8' : '#fff0dc';
    ctx.beginPath();
    ctx.moveTo(0, 2.4);
    ctx.arc(0, 2.4, 3.4, Math.PI * 1.15, Math.PI * 1.85);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(200,120,150,0.6)';
    ctx.lineWidth = 0.6;
    for (const a of [-0.4, 0, 0.4]) {
      ctx.beginPath();
      ctx.moveTo(0, 2.4);
      ctx.lineTo(Math.sin(a) * 3.2, 2.4 - Math.cos(a) * 3.2);
      ctx.stroke();
    }
  } else if (p.kind === 'clouds') {
    // A soft puff of cloud drifting off, swelling and fading.
    const u = p.t / p.life;
    ctx.globalAlpha = Math.max(0, a) * 0.85;
    ctx.fillStyle = '#ffffff';
    for (const [dx, dy, r] of [[-4, 1, 4], [0, -2, 5], [5, 1, 4]]) {
      ctx.beginPath();
      ctx.arc(x + dx * (1 + u), y + dy, r * (1 + u * 0.8), 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (p.kind === 'shout') {
    // A ring of sound widening out from a megaphone.
    const u = p.t / p.life;
    ctx.globalAlpha = Math.max(0, 1 - u) * 0.9;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y, 6 + u * 46, -0.7, 0.7);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x, y, 6 + u * 46, Math.PI - 0.7, Math.PI + 0.7);
    ctx.stroke();
  } else if (p.kind === 'feathers') {
    // A parrot feather see-sawing down.
    ctx.translate(x, y);
    ctx.rotate(Math.sin(spin) * 0.9);
    ctx.fillStyle = ['#5fc06a', '#e8504a', '#ffd36b'][Math.floor(p.seed) % 3];
    ctx.beginPath();
    ctx.ellipse(0, 0, 1.6, 4.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    ctx.fillRect(-0.3, -4, 0.6, 8);
  } else if (p.kind === 'owldown') {
    // A soft owl feather shaken loose (Warden Nightquill's startle): tawny or cream, barred, see-sawing slowly
    // down on its quill, fading as it lands.
    ctx.translate(x, y);
    ctx.rotate(Math.sin(spin * 0.8) * 0.8 + 0.3);
    const pale = Math.floor(p.seed) % 3 === 0;
    ctx.fillStyle = pale ? '#f6ead4' : '#c89a6a';
    ctx.beginPath();
    ctx.moveTo(0, -5.6);
    ctx.quadraticCurveTo(2.8, -2, 1.6, 3.4);
    ctx.lineTo(0, 4.6);
    ctx.lineTo(-1.6, 3.4);
    ctx.quadraticCurveTo(-2.8, -2, 0, -5.6);
    ctx.fill();
    ctx.fillStyle = pale ? 'rgba(168,128,90,0.55)' : 'rgba(110,70,44,0.6)';
    for (const by of [-2.4, 0.2]) ctx.fillRect(-1.9, by, 3.8, 0.9);
    ctx.strokeStyle = 'rgba(255,250,240,0.8)';
    ctx.lineWidth = 0.5;
    ctx.beginPath();
    ctx.moveTo(0, -5);
    ctx.lineTo(0, 6.2);
    ctx.stroke();
  } else if (p.kind === 'sparks') {
    // A forge spark: a short bright streak along its flight.
    ctx.strokeStyle = p.seed > 5 ? '#ffe36b' : '#ff9a3a';
    ctx.lineWidth = 1.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - p.vx * 0.03, y - p.vy * 0.03);
    ctx.stroke();
  } else if (p.kind === 'caramel') {
    // A glossy drop of caramel (or frosting), stretching as it flies.
    ctx.translate(x, y);
    ctx.rotate(Math.atan2(p.vy, p.vx));
    ctx.fillStyle = p.seed > 5 ? '#e89a3a' : '#f4b860';
    ctx.beginPath();
    ctx.ellipse(0, 0, 3 + Math.min(3, Math.hypot(p.vx, p.vy) / 80), 2.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    ctx.fillRect(-1, -1.4, 1.4, 1);
  } else if (p.kind === 'crumbs') {
    // A crumb of gingerbread, tumbling.
    ctx.translate(x, y);
    ctx.rotate(spin);
    ctx.fillStyle = p.seed > 5 ? '#c07a4a' : '#a8603a';
    ctx.fillRect(-1.6, -1.6, 3.2, 3.2);
    if (p.seed > 7) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-1.6, -1.6, 3.2, 0.8);
    }
  } else if (p.kind === 'pages') {
    // A loose page, fluttering: a white sheet with lines of ink, flipping as it turns.
    ctx.translate(x, y);
    ctx.rotate(Math.sin(spin) * 0.8);
    ctx.scale(Math.cos(spin * 1.3), 1);
    ctx.fillStyle = '#fffaf0';
    ctx.fillRect(-4, -5, 8, 10);
    ctx.fillStyle = '#b8a8c8';
    for (let k = 0; k < 3; k++) ctx.fillRect(-3, -3 + k * 3, 6, 0.8);
  } else if (p.kind === 'starfall') {
    // A falling star: a bright head with a fading streak behind it.
    const len = 18;
    const g = ctx.createLinearGradient(x, y, x - p.vx * 0.12, y - p.vy * 0.12);
    g.addColorStop(0, 'rgba(255,248,210,1)');
    g.addColorStop(1, 'rgba(255,248,210,0)');
    ctx.strokeStyle = g;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - (p.vx / 200) * len, y - (p.vy / 200) * len);
    ctx.stroke();
    sparkle(ctx, x, y, 2.4, '#fff6c8');
  } else if (p.kind === 'gears') {
    // A little brass cog, spinning as it falls.
    ctx.translate(x, y);
    ctx.rotate(spin);
    ctx.fillStyle = p.seed > 5 ? '#e8b84a' : '#c8943a';
    for (let k = 0; k < 6; k++) {
      ctx.rotate(Math.PI / 3);
      ctx.fillRect(-1, -4.2, 2, 2);
    }
    ctx.beginPath();
    ctx.arc(0, 0, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5a3a2a';
    ctx.beginPath();
    ctx.arc(0, 0, 1, 0, Math.PI * 2);
    ctx.fill();
  } else if (p.kind === 'bubbles') {
    // A bubble wobbling up, with a glint.
    const r = 1.8 + (p.seed % 2.4);
    ctx.strokeStyle = 'rgba(200,240,255,0.9)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    ctx.fillRect(x - r * 0.5, y - r * 0.5, 1, 1);
  } else if (p.kind === 'ink') {
    // A blot of sea-witch ink, spreading and thinning.
    const u = p.t / p.life;
    ctx.globalAlpha = Math.max(0, a) * 0.85;
    ctx.fillStyle = p.seed > 5 ? '#3a2a5a' : '#5a3a7a';
    ctx.beginPath();
    ctx.arc(x, y, 4 + u * 12, 0, Math.PI * 2);
    ctx.fill();
  } else if (p.kind === 'notes') {
    // A music note bobbing up.
    text(ctx, p.seed > 5 ? '\u266a' : '\u266b', x, y, { size: 9 + (p.seed % 3), bold: true, align: 'center', color: p.seed > 3 ? '#b88cff' : '#ff8fc1', outline: '#ffffff' });
  } else if (p.kind === 'china') {
    // A shard of fine china: white with a blue rim, spinning.
    ctx.translate(x, y);
    ctx.rotate(spin * 1.6);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(-3, -2);
    ctx.lineTo(3, -1);
    ctx.lineTo(0, 3);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#6a8ad8';
    ctx.fillRect(-3, -2, 6, 1);
  } else if (p.kind === 'dust') {
    // A soft round puff of floor dust, swelling and thinning.
    const u = p.t / p.life;
    ctx.globalAlpha = Math.max(0, a) * 0.7;
    ctx.fillStyle = p.seed > 5 ? '#e8dccc' : '#d8c8b4';
    ctx.beginPath();
    ctx.arc(x, y - u * 6, 3 + u * 7, 0, Math.PI * 2);
    ctx.fill();
  } else if (p.kind === 'rubble') {
    // A tumbling pebble or a crumb of root.
    ctx.translate(x, y);
    ctx.rotate(spin);
    ctx.fillStyle = p.seed > 5 ? '#8a7a6a' : '#a8927a';
    ctx.fillRect(-2, -1.6, 4, 3.2);
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fillRect(-2, -1.6, 2, 1);
  } else if (p.kind === 'spores') {
    // A soft pink puff, swelling a little as it drifts.
    const r = 1.6 + (p.t / p.life) * 2.4 + (p.seed % 1.5);
    ctx.fillStyle = p.seed > 5 ? 'rgba(255,170,210,0.75)' : 'rgba(255,224,240,0.8)';
    ctx.beginPath();
    ctx.arc(x + Math.sin(spin * 0.5) * 2, y, r, 0, Math.PI * 2);
    ctx.fill();
  } else if (p.kind === 'wind') {
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = 1.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - Math.sign(p.vx) * 14, y);
    ctx.quadraticCurveTo(x - Math.sign(p.vx) * 6, y - 4, x, y - 1);
    ctx.stroke();
  } else {
    ctx.translate(x, y);
    ctx.rotate(spin);
    ctx.fillStyle = ['#ffd36b', '#7fd8ff', '#ff9ab8', '#9fe0a8'][Math.floor(p.seed) % 4];
    ctx.fillRect(-2, -1, 4, 2);
  }
  ctx.restore();
}

const easeOut = (u) => 1 - (1 - u) ** 3;

// A chapter card: a ribbon sweeps across the middle with the chapter's name on it.
function drawCard(ctx, step, t) {
  const u = Math.min(1, t / 0.5);
  const out = t > CARD - 0.4 ? Math.max(0, (CARD - t) / 0.4) : 1;
  ctx.save();
  ctx.globalAlpha = out;
  ctx.fillStyle = `rgba(40,22,62,${0.45 * easeOut(u)})`;
  ctx.fillRect(0, BAR, 640, 360 - BAR * 2);
  const w = 360 * easeOut(u);
  const y = 150;
  softShadow(ctx, 320 - w / 2, y, w, 64, 32, 4);
  box(ctx, 320 - w / 2, y, w, 64, { fill: '#fff6fb', edge: '#ffb8dc', r: 32, width: 3 });
  if (u > 0.6) {
    const a = (u - 0.6) / 0.4;
    ctx.globalAlpha = out * a;
    text(ctx, step.card.toUpperCase(), 320, y + 22, { size: 9, bold: true, align: 'center', color: '#c46a9a' });
    text(ctx, step.sub, 320, y + 47, { size: 18, bold: true, align: 'center', color: COLORS.ink });
    for (let k = 0; k < 6; k++) {
      const ang = t * 1.4 + (k / 6) * Math.PI * 2;
      sparkle(ctx, 320 + Math.cos(ang) * (w / 2 + 8), y + 32 + Math.sin(ang) * 40, 2.4, k % 2 ? '#ffe36b' : '#ffb8dc');
    }
  }
  ctx.restore();
}

// Whether a line's box goes at the top of the screen: it sits along the bottom unless it would
// cover the hero, whoever speaks, or a monster taking part in the scene (any of them, head to
// feet). Decided once per line, so it never jumps about.
function lineAtTop(world, step, cam) {
  const sc = world.scene;
  if (sc.boxFor === sc.i) return sc.boxTop;
  const top = 360 - BAR - 86 - 8;
  const cast = [step.who, 'player', ...(world.mobs ?? []).filter((m) => m.cine && m.hp > 0).map((m) => m.def.id), ...(world.cine?.cast ?? []).filter((a) => a.alpha > 0.5).map((a) => a.id)];
  const low = Boolean(cam) && cast.some((who) => {
    const a = who && actorAt(world, who);
    if (!a) return false;
    const z = cam.zoom ?? 1;
    const x = (a.x - cam.x) * z;
    const feet = (a.y - cam.y) * z;
    return x > 70 && x < 570 && feet > top + 4 && feet - a.h * z < top + 86;
  });
  sc.boxFor = sc.i;
  sc.boxTop = low;
  return low;
}

// ---------- Talking babble ----------
// Everyone babbles along as their words type out (audio/babble.js), each in a voice of their own:
// a Mochi high and quick (its own voice's style and pitch), Hayate soft and slow (and drifting down
// when she mumbles in her sleep), bosses low, everyone else somewhere between, by who they are.
// The line's mood colours it: up when happy or startled, down when sad.
const hashStr = (str) => [...str].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7);
const MOCHI_WAVE = { chirp: 'triangle', coo: 'sine', squeak: 'square', trill: 'triangle', peep: 'triangle', hum: 'sine', purr: 'sawtooth', boop: 'sine' };
function voiceFor(world, who, mood) {
  const cast = castOf(world, who);
  let v;
  if (cast?.kind === 'mochi') {
    const g = cast.m.genes;
    v = { pitch: 560 * (g.voice?.pitch ?? 1) * (cast.m.size === 'grown' ? 0.82 : 1), wave: MOCHI_WAVE[g.voice?.style] ?? 'triangle', formant: 1.25, every: 2, len: 0.05, soft: 3 };
  } else if (who === 'hayate') {
    v = mood === 'sleepy' ? { pitch: 300, wave: 'sine', formant: 1.05, every: 2, len: 0.1, soft: 6, droop: 0.14 } : { pitch: 360, wave: 'triangle', formant: 1.1, every: 3, len: 0.06, soft: 3 };
  } else if (who === 'player') {
    const h = hashStr(world.char.name ?? 'you');
    v = { pitch: 330 + (h % 90), wave: 'triangle', formant: 1.05, every: 3 };
  } else if (MOBS[who]) {
    const h = hashStr(who);
    v = { pitch: 190 + (h % 80), wave: 'sawtooth', formant: 0.85, every: 3, soft: 6 };
  } else {
    const h = hashStr(who ?? 'someone');
    v = { pitch: 300 + (h % 160), wave: ['triangle', 'sine', 'square'][h % 3], formant: 1 + (h % 20) / 100, every: 3, soft: h % 3 === 2 ? 7 : 2 };
  }
  const k = { happy: 1.06, surprised: 1.12, sad: 0.92, angry: 0.9 }[mood] ?? 1;
  return { ...v, pitch: v.pitch * k, droop: v.droop ?? (mood === 'sad' ? 0.08 : 0) };
}
// Babbles whatever of `words` has typed since last frame (a whole line shown at once, on a press,
// is skipped rather than blurted out). `key` keeps each line or bubble's own count.
function babble(world, key, who, mood, words, chars) {
  const sc = world.scene;
  if (!sc || !who) return;
  if (sc.babble?.key !== key) sc.babble = { key, at: 0, state: {} };
  const b = sc.babble;
  const to = Math.min(chars, words.length);
  if (to - b.at > 6) b.at = to;
  if (to > b.at) babbleAlong(voiceFor(world, who, mood), words, b.at, to, b.state);
  b.at = Math.max(b.at, to);
}

// One line: the dialogue box along the bottom (or the top, clear of the actors), with the speaker's
// face in a framed window at its left end (the player's call, 2026-11-17: a face portrait, not the
// whole body). The box rises into place when a line follows staging; a new speaker's face slides in
// and the same speaker's gives a little nod on each new line.
const PORTRAIT = 70;
function nameOf(world, who) {
  if (!who) return '';
  const cast = castOf(world, who);
  return who === 'player' ? world.char.name : NPCS[who] ? NPCS[who].name : MOBS[who] ? MOBS[who].name.split(',')[0] : cast?.name ?? (who === 'hayate' ? 'Hayate' : '');
}
const hexMix = (a, b, k) => {
  const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [x, y] = [p(a), p(b)];
  return `#${x.map((v, i) => Math.round(v + (y[i] - v) * k).toString(16).padStart(2, '0')).join('')}`;
};
const easeOutCubic = (u) => 1 - (1 - Math.min(1, Math.max(0, u))) ** 3;
function drawLine(ctx, world, step, t, atTop = false) {
  const who = step.who;
  const npc = who && NPCS[who];
  const mob = who && MOBS[who];
  const narration = !who;
  const cast = castOf(world, who);
  const name = nameOf(world, who);
  const color = cast?.color ?? COLORS_OF[who] ?? (who === 'player' ? '#ff8fc1' : THEMES.pink.main);
  // What came before: another line (the box stays put), or staging and cards (it rises in).
  const sc = world.scene;
  const prev = sc ? SCENES[sc.id]?.[sc.i - 1] : null;
  const after = prev && !prev.card && !isStaging(prev) ? prev : null;
  const rise = after ? 1 : easeOutCubic(t / 0.22);
  const newFace = !after || after.who !== who;
  const W = 470;
  const H = 86;
  const x = (640 - W) / 2;
  const y = (atTop ? BAR + 12 : 360 - BAR - H - 8) + (1 - rise) * (atTop ? -10 : 10);
  ctx.save();
  ctx.globalAlpha *= rise;
  softShadow(ctx, x, y, W, H, 12, 4);
  hudBox('scene words', { x, y, w: W, h: H });
  if (narration) box(ctx, x, y, W, H, { fill: 'rgba(46,32,72,0.92)', edge: '#c9b6ff', r: 14, width: 2.5 });
  else {
    box(ctx, x, y, W, H, { fill: 'rgba(255,250,246,0.97)', edge: color, r: 14, width: 2.5 });
    // A wash of the speaker's colour rising from the bottom of the box.
    ctx.save();
    roundRect(ctx, x + 2, y + 2, W - 4, H - 4, 12);
    ctx.clip();
    const g = ctx.createLinearGradient(0, y, 0, y + H);
    g.addColorStop(0, 'rgba(255,255,255,0)');
    g.addColorStop(1, hexMix(color, '#ffffff', 0.82));
    ctx.fillStyle = g;
    ctx.fillRect(x, y + H * 0.35, W, H);
    ctx.restore();
  }
  roundRect(ctx, x + 3, y + 3, W - 6, H - 6, 11);
  ctx.strokeStyle = narration ? 'rgba(201,182,255,0.4)' : '#ffffff';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  // The speaker's face, in its window.
  if (!narration) {
    const px = x + 9;
    const py = y + 8;
    const slide = newFace ? easeOutCubic(t / 0.2) : 1;
    ctx.save();
    roundRect(ctx, px, py, PORTRAIT, PORTRAIT, 12);
    ctx.clip();
    const bg = ctx.createLinearGradient(0, py, 0, py + PORTRAIT);
    bg.addColorStop(0, hexMix(color, '#ffffff', 0.86));
    bg.addColorStop(1, hexMix(color, '#ffffff', 0.62));
    ctx.fillStyle = bg;
    ctx.fillRect(px, py, PORTRAIT, PORTRAIT);
    const halo = ctx.createRadialGradient(px + PORTRAIT / 2, py + PORTRAIT * 0.42, 4, px + PORTRAIT / 2, py + PORTRAIT * 0.42, PORTRAIT * 0.55);
    halo.addColorStop(0, 'rgba(255,255,255,0.85)');
    halo.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = halo;
    ctx.fillRect(px, py, PORTRAIT, PORTRAIT);
    ctx.globalAlpha *= slide;
    drawSpeaker(ctx, world, step, px + PORTRAIT / 2 - (1 - slide) * 14, py + PORTRAIT * 0.46, t, !newFace);
    ctx.restore();
    roundRect(ctx, px, py, PORTRAIT, PORTRAIT, 12);
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.5;
    ctx.stroke();
    roundRect(ctx, px + 2, py + 2, PORTRAIT - 4, PORTRAIT - 4, 10);
    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    ctx.lineWidth = 1;
    ctx.stroke();
  }
  const tx = narration ? x + 24 : x + 94;
  const tw = narration ? W - 48 : W - 124;
  if (name) {
    ctx.font = font(10, true);
    const nw = ctx.measureText(name).width;
    box(ctx, tx - 6, y - 9, nw + 20, 18, { fill: color, edge: '#ffffff', r: 9, width: 2 });
    text(ctx, name, tx + 4, y + 4, { size: 10, bold: true, color: '#ffffff', outline: shadeInk(color) });
  }
  const chars = Math.floor(t * TYPE * (step.mood === 'sleepy' ? 0.45 : 1));
  if (!narration) babble(world, `line|${world.scene?.i}`, who, step.mood, step.text, chars);
  if (step.mood === 'sleepy') drawSleepy(ctx, step.text, tx, y + 26, tw, chars, t);
  else wrap(ctx, step.text, tx, y + 26, tw, { size: 9, chars, lineHeight: 12.5, color: narration ? '#f4ecff' : COLORS.ink });
  if (chars >= step.text.length) {
    // The "go on" mark: a little chevron bobbing in the corner, fading in once the line is done.
    const done = Math.min(1, (t - step.text.length / (TYPE * (step.mood === 'sleepy' ? 0.45 : 1))) / 0.25);
    const bob = Math.sin(t * 5) * 1.6;
    ctx.globalAlpha *= Math.max(0, done);
    ctx.fillStyle = narration ? '#ffe36b' : color;
    ctx.beginPath();
    ctx.moveTo(x + W - 24, y + H - 17 + bob);
    ctx.lineTo(x + W - 14, y + H - 12 + bob);
    ctx.lineTo(x + W - 24, y + H - 7 + bob);
    ctx.lineTo(x + W - 21, y + H - 12 + bob);
    ctx.fill();
  }
  ctx.restore();
}

// A line mumbled in her sleep: it types out slowly, each letter drifting on its own slow wave,
// fading toward the end of the line as she trails off, with little z's floating up from the end.
function drawSleepy(ctx, words, x, y, w, chars, t) {
  ctx.save();
  ctx.font = font(9, false);
  let cx = x;
  let cy = y;
  const shown = words.slice(0, chars);
  for (let i = 0; i < shown.length; i++) {
    const ch = shown[i];
    const cw = ctx.measureText(ch).width;
    if (ch === ' ') {
      // (A word that won't fit goes down a line.)
      const next = words.slice(i + 1).split(' ')[0];
      if (cx + cw + ctx.measureText(next).width > x + w) {
        cx = x;
        cy += 12.5;
        continue;
      }
    }
    const wave = Math.sin(t * 2.2 - i * 0.45) * 1.3;
    const fade = 1 - 0.55 * (i / Math.max(1, words.length));
    ctx.globalAlpha = fade;
    text(ctx, ch, cx, cy + wave, { size: 9, color: '#5a4a8a' });
    cx += cw;
  }
  ctx.globalAlpha = 1;
  for (let k = 0; k < 3; k++) {
    const u = (t * 0.5 + k / 3) % 1;
    ctx.globalAlpha = Math.sin(u * Math.PI) * 0.8;
    text(ctx, 'z', cx + 6 + u * 10 + k * 3, cy - u * 14, { size: 7 + k * 1.5, bold: true, color: '#9fb8ff', outline: '#ffffff' });
  }
  ctx.restore();
}

const shadeInk = (c) => {
  const n = parseInt(c.slice(1), 16);
  const f = (v) => Math.max(0, Math.round(v * 0.62)).toString(16).padStart(2, '0');
  return `#${f(n >> 16)}${f((n >> 8) & 255)}${f(n & 255)}`;
};

// Whoever speaks, acting their line, their face filling the portrait window centred on (x, y):
// heroes and NPCs with the line's face, queens and monsters their upper half, Hayate as the scene
// has her, a Mochi of the cast. They breathe, bob as they talk, and nod on a new line of their own.
const FACE_S = 2.15;
// Where a speaking monster's face is: `at`, a share of its height above its feet (else 0.74); `fit`,
// how much of its height the window shows (else 0.55); `dx`, a nudge sideways for a face that isn't
// over its feet. (The queens are drawn small and tall, so the window closes right in on them.)
const QUEEN_FACE = { at: 0.86, fit: 0.3, dx: -12 };
const FACE_AT = {
  alder: { at: 0.86, fit: 0.32 }, sylvana: QUEEN_FACE, tamamo: QUEEN_FACE, lilith: QUEEN_FACE, selene: QUEEN_FACE,
  crystalking: { at: 0.6, fit: 0.46, dx: 1 }, alarm: { at: 0.63, fit: 0.44, dx: 1 }, moraymurri: { at: 0.58, dx: -5 }, morayena: { at: 0.58, dx: -5 },
  gearheart: { at: 0.58, fit: 0.62 }, astraea: { at: 0.8, fit: 0.42, dx: 2 }, bonbon: { at: 0.5 }, persona: { at: 0.78 }, directrice: { at: 0.7, dx: -4 }, playwright: { at: 0.6, fit: 0.5 }, gale: { at: 0.7, dx: -3 },
  matriarch: { at: 0.8, dx: 1 }, whaledream: { at: 0.52, dx: -23 }, marigold: { at: 0.86 }, velvet: { at: 0.74, fit: 0.66 },
  abyssia: { at: 0.7, fit: 0.42 }, coralie: { at: 0.68, fit: 0.42 }, leonie: { at: 0.66 }, marionetta: { at: 0.68 },
  mugboss: { at: 0.86, fit: 0.42 }, noodledragon: { at: 0.8, fit: 0.42 }, monday: { at: 0.8, fit: 0.42 },
};
// How far above the feet a figure's face sits, per unit of its scale (the hero base: a little under
// the top of the head, so the brow is in the middle of the window with the shoulders under it).
const FACE_UP = 24.5;
function drawSpeaker(ctx, world, step, x, y, t, nod = false) {
  const who = step.who;
  const talking = t * TYPE < step.text.length;
  const face = FACES[step.mood];
  const lift = (nod && t < 0.3 ? Math.sin((t / 0.3) * Math.PI) * 1.6 : 0) + (talking ? Math.abs(Math.sin(t * 9)) * 0.7 : 0) + Math.sin((world.now + t) * 1.7) * 0.4;
  const feet = y + FACE_UP * FACE_S - lift;
  ctx.save();
  if (who === 'player') {
    const look = face ? { ...world.char.appearance, face } : world.char.appearance;
    drawHero(ctx, look, wornGear(world.char), x, feet, { pose: 'idle', time: world.now + t, seed: 1, scale: FACE_S, job: world.char.job, talking, facing: 1 });
  } else if (NPCS[who]?.drawn === 'fawnelle') {
    // (Fawnelle's face comes from her own painter, acting the line: render/fawnelle/; the bob is hers.)
    drawFawnelleFace(ctx, x, y - lift);
  } else if (NPCS[who]) {
    const npc = NPCS[who];
    const look = face ? { ...npc.look, face } : npc.look;
    drawHero(ctx, look, npc.gear ?? null, x, feet, { pose: 'idle', time: world.now + t, seed: 3, scale: FACE_S, job: npc.showJob, talking, facing: 1 });
  } else if (MOBS[who]) {
    const def = MOBS[who];
    const m = { def, x: 0, y: 0, hp: def.hp, dir: 1, state: 'idle', flash: 0, stagger: 0, phase: t, age: 9, dying: 0, uid: 9000 + who.length, aggroUntil: step.mood === 'angry' ? Infinity : 0, attackAt: -9, gloatAt: step.mood === 'happy' ? world.now + t : -9 };
    // (Persona speaks a sad line in Tragedy, her blue side to you: render/mobs/personarig.js.)
    if (who === 'persona') m.mech = { mask: step.mood === 'sad' ? 'tragedy' : 'comedy' };
    // (Its face fills the window, whatever its size: FACE_AT is how high up its body the face is,
    // for the few whose face isn't up near the top - a tree's is in its trunk.)
    const f = FACE_AT[who] ?? {};
    const k = Math.min(2.6, (PORTRAIT * 0.95) / (def.h * (f.fit ?? 0.55)));
    ctx.translate(x + (f.dx ?? 0), y - lift + def.h * k * (f.at ?? 0.74));
    ctx.scale(k, k);
    drawMonster(ctx, m, 0, 0, world.now + t, world.now + t);
  } else if (castOf(world, who)?.kind === 'mochi') {
    // One of the scene's Mochi, the same size in the window as anyone, gesturing as it talks.
    const a = castOf(world, who);
    const k = FACE_S / MOCHI_SIZE[a.m.size ?? 'baby'];
    a.portrait ??= { genes: a.m.genes, size: a.m.size, speed: 0, dist: 0, dir: 1, noIdle: true };
    a.portrait.genes = a.m.genes;
    if (talking && !a.portrait.action) a.portrait.action = { name: 'talk', t0: null };
    ctx.translate(x, feet);
    ctx.scale(k, k);
    drawMochiAnim(ctx, a.portrait, 0, 0, world.now + t);
  } else if (who === 'hayate') {
    // Hayate herself (render/hayate.js), as the scene has her: still in her hoodie in the prologue,
    // crowned or not yet; startled or sad on such a line, awake on a happy one, else asleep.
    const a = castOf(world, 'hayate');
    const state = a ? { human: a.human, crown: Boolean(a.crown), sprout: a.sprout } : {};
    const own = step.mood && step.mood !== 'happy' && step.mood !== 'sleepy' ? FACES[step.mood] ?? null : null;
    drawHayate(ctx, x, feet + 4, world.now + t, { s: FACE_S, awake: step.mood === 'happy', talking, face: own, ...state });
  }
  ctx.restore();
}

// ---------- The root radio ----------

// Someone talking over the root radio during a dungeon run: a small box at the top middle of the
// screen, clear of the players and the floor, with their face in a round frame and the line typing
// out, fading after a few seconds. While the room's name banner is up it eases down to sit under it.
export function drawRadio(ui, world, banner = 0) {
  const r = world.radio;
  if (!r) return;
  if (world.scene) return;
  // (Back after a while unseen - a cutscene draws no interface - it takes its place afresh rather than easing on from
  // where it was.)
  const under = banner > 0 ? 1 : 0;
  const seen = performance.now();
  if (r.seen == null || seen - r.seen > 200) {
    r.under = under;
    r.spot = null;
  }
  r.seen = seen;
  r.under += (under - r.under) * 0.15;
  const age = world.now - r.at;
  if (age > 5.5) {
    world.radio = null;
    return;
  }
  const { ctx } = ui;
  const a = Math.min(1, age / 0.25, (5.5 - age) / 0.5);
  const npc = NPCS[r.who];
  // Tall enough for the whole line, however it wraps (measured without drawing).
  const tall = (w) => Math.max(34, 19 + wrap(ctx, r.text, 0, 0, w - 46, { size: 7.5, chars: 0, lineHeight: 9 }));
  let W = 250;
  let H = tall(W);
  // (At the top of the screen, like the other pieces in the top third, ui/layout.js: on a taller screen than 16:9 it
  // moves up out of the frame with them; under a banner it stays the banner's distance below it, in the frame.)
  const sink = r.under * r.under * (3 - 2 * r.under);
  const ribbon = hudBoxes().find((b) => b.name === 'banner');
  let y = (6 - FRAME.t) * (1 - sink) + Math.max(58, ribbon ? ribbon.y - FRAME.oy + ribbon.h + 3 : 0) * sink;
  // Never on another HUD piece (ui/uisize.js hudBox: the minimap, the quest card, the boss's plaque, all drawn already
  // this frame): in the free space between the pieces at its height, wider when it needs to be so its line takes fewer
  // rows and fits above the boss's plaque; and if it still can't, under the plaque.
  const others = hudBoxes()
    .filter((b) => b.name !== 'radio' && b.name !== 'banner')
    .map((b) => ({ ...b, x: b.x - FRAME.ox, y: b.y - FRAME.oy }));
  const span = (y0, y1) => {
    let L = 0;
    let R = 640;
    for (const b of others) {
      if (b.name === 'boss' || b.y >= y1 || b.y + b.h <= y0) continue;
      if (b.x + b.w / 2 < 320) L = Math.max(L, b.x + b.w);
      else R = Math.min(R, b.x);
    }
    return [L + 4, R - 4];
  };
  const boss = others.find((b) => b.name === 'boss');
  const fit = (y0, yMax) => {
    const [L, R] = span(y0, Math.min(yMax, y0 + 60));
    const most = Math.max(160, Math.min(400, R - L));
    W = Math.min(250, most);
    H = tall(W);
    while (y0 + H > yMax && W < most) H = tall((W = Math.min(most, W + 30)));
    return [L, R];
  };
  let [L, R] = fit(y, boss ? boss.y - 3 : 360);
  if (boss && y + H > boss.y - 3) {
    y = boss.y + boss.h + 3;
    [L, R] = fit(y, 360);
  }
  // (It glides to a new place - above the plaque, under it - rather than jumping there.)
  const goal = { x: Math.max(L, Math.min(R - W, 320 - W / 2)), y };
  r.spot = r.spot ? { x: r.spot.x + (goal.x - r.spot.x) * 0.25, y: r.spot.y + (goal.y - r.spot.y) * 0.25 } : goal;
  const x = r.spot.x;
  y = r.spot.y;
  ctx.save();
  ctx.globalAlpha = a;
  box(ctx, x, y, W, H, { fill: 'rgba(255,250,246,0.9)', edge: '#a6dca2', r: 12, width: 2 });
  hudBox('radio', { x, y, w: W, h: H });
  // Their face in a round frame, with little signal waves.
  ctx.save();
  ctx.beginPath();
  ctx.arc(x + 18, y + 17, 13, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = '#e8f6e0';
  ctx.fillRect(x + 4, y + 3, 28, 28);
  drawHero(ctx, npc.look, npc.gear ?? null, x + 18, y + 46, { pose: 'idle', time: world.now, seed: 5, scale: 1.2, talking: age * TYPE < r.text.length, facing: 1 });
  ctx.restore();
  ctx.strokeStyle = '#7fbf86';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(x + 18, y + 17, 13, 0, Math.PI * 2);
  ctx.stroke();
  for (let k = 0; k < 2; k++) {
    ctx.globalAlpha = a * (0.4 + 0.4 * Math.sin(world.now * 6 - k));
    ctx.beginPath();
    ctx.arc(x + 31, y + 9, 4 + k * 3, -0.9, 0.3);
    ctx.stroke();
  }
  ctx.globalAlpha = a;
  text(ctx, `${npc.name} (root radio)`, x + 38, y + 11, { size: 6.5, bold: true, color: '#3f9f5f' });
  wrap(ctx, r.text, x + 38, y + 22, W - 46, { size: 7.5, chars: Math.floor(age * TYPE), lineHeight: 9 });
  ctx.restore();
}
