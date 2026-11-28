// Moonlit Manor's rooms (world/manor.js runs them), in the scenery's outlined chibi style: garden
// lanterns to light, the gallery's turning portraits and the family crest, the lost books
// fluttering along the shelves, door levers and the doors they open, the garden fountains, the
// hallway's tea trolley, page storms, and the bosses' tells (the hostess floating out of reach). The
// Mirrored Ballroom, the Mirror Twins' own room, is in render/twins/room.js.
// (x, y) is the bottom center on the floor; `time` (seconds) animates.

import { R, E, T, F, sprite, blit, mix, snap } from './pixel.js';
import { art, place, BEHIND_GROUND } from './scenery.js';
import { drawVelvetHall, drawVelvetDoors } from './velvet/room.js';
import { drawMarigoldRoof, drawMarigoldFront } from './hostess/room.js';
import { drawTwinsHall, drawTwinsFloor } from './twins/room.js';
import { drawGardenLife, drawGardenLantern } from './moongarden/index.js';
import { drawGalleryPortrait } from './gallery/index.js';
import { trolleyArt } from './mobs/manorboss.js';
import { doorOpen } from '../world/manor.js';
import { drawMochiAnim } from './mochi-anim.js';
import { rollMochi } from '../data/mochi-genes.js';
import { SAKURA } from '../data/scenes.js';

const TAU = Math.PI * 2;
const GOLD = '#ffd36b';
const GOLD_DK = '#c8902a';
const PLUM = '#5a3e86';

function glow(ctx, x, y, r, color, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
  ctx.restore();
}
function sparkle(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.quadraticCurveTo(x, y, x, y + r);
  ctx.quadraticCurveTo(x, y, x - r, y);
  ctx.quadraticCurveTo(x, y, x, y - r);
  ctx.fill();
}
function shadow(ctx, x, y, rx) {
  ctx.save();
  ctx.globalAlpha = 0.16;
  ctx.fillStyle = '#3a2d4f';
  ctx.beginPath();
  ctx.ellipse(x, y, rx, rx * 0.25, 0, 0, TAU);
  ctx.fill();
  ctx.restore();
}

// ---------- Garden lantern ----------
// (the Moonlit Garden's, rebuilt with it 2026-11-28: render/moongarden/)

// ---------- Portraits ----------
// (the Portrait Gallery's, the family's own, rebuilt with it 2026-11-28: render/gallery/)

// ---------- Lost books ----------

function bookArt(open, c) {
  return art(`mn-book|${open}|${c}`, 24, 18, () => {
    const cover = c;
    const page = '#fff8ec';
    // The covers flap like wings: open (pages fanning) or near-closed.
    const k = open / 2;
    return [
      T([[12, 14], [1, 6 + k * 8], [3, 2 + k * 8], [12, 9]], cover), T([[12, 14], [23, 6 + k * 8], [21, 2 + k * 8], [12, 9]], cover),
      F(T([[12, 13], [3, 6 + k * 7], [4.4, 3.4 + k * 7], [12, 9.6]], page)), F(T([[12, 13], [21, 6 + k * 7], [19.6, 3.4 + k * 7], [12, 9.6]], page)),
      F(R(11.4, 8, 1.2, 7, mix(cover, '#000000', 0.25))),
      F(E(8, 7 + k * 6, 0.8, 0.8, '#3a2d4f')), F(E(16, 7 + k * 6, 0.8, 0.8, '#3a2d4f')),
    ];
  });
}
function drawBook(ctx, x, y, o, time) {
  const c = ['#ff8fb8', '#7fb8ff', '#9ad8a0'][o.id % 3];
  if (o.done) return;
  const bob = Math.sin(time * 3 + o.id) * 3;
  const flap = Math.round((Math.sin(time * 10 + o.id) + 1));
  shadow(ctx, x, y, 7);
  glow(ctx, x, y - 30 + bob, 20, '#fff6dc', 0.35);
  place(ctx, bookArt(flap, c), x, y - 22 + bob);
  // Loose pages trailing behind it.
  ctx.save();
  ctx.globalAlpha = 0.7;
  ctx.fillStyle = '#fff8ec';
  for (let k = 0; k < 2; k++) {
    const u = (time * 0.8 + k * 0.5 + o.id) % 1;
    ctx.fillRect(Math.round(x - 10 - u * 16), Math.round(y - 30 + bob + Math.sin(u * 8) * 4 + u * 10), 3, 2);
  }
  ctx.restore();
}

// ---------- Levers and doors ----------

function leverArt(on) {
  return art(`mn-lever|${on}`, 20, 34, () => [
    R(4, 26, 12, 8, '#5a4a7a'), F(R(4, 26, 12, 2, '#8a7aa8')),
    T(on ? [[9, 28], [11, 28], [18, 12], [16, 11]] : [[9, 28], [11, 28], [4, 12], [2, 13]], '#c8b4e6'),
    E(on ? 17 : 3, 11, 3, 3, on ? '#7fe0a0' : '#ff8fa8'), F(E(on ? 16 : 2, 10, 1, 1, '#ffffff')),
  ]);
}
function drawLever(ctx, x, y, on, time) {
  shadow(ctx, x, y, 8);
  if (!on) glow(ctx, x - 7, y - 24, 14, '#ffb3cf', 0.3 + 0.2 * Math.sin(time * 5));
  place(ctx, leverArt(on), x, y);
}
function doorArt(open) {
  return art(`mn-door|${open}`, 48, 110, () => {
    const wood = '#7a4a8a';
    const out = [R(0, 0, 48, 6, '#5a3e6a'), R(0, 0, 6, 110, '#5a3e6a'), R(42, 0, 6, 110, '#5a3e6a'), T([[0, 6], [24, -8], [48, 6]], '#5a3e6a')];
    if (!open) {
      out.push(R(6, 6, 18, 104, wood), R(24, 6, 18, 104, mix(wood, '#000000', 0.1)));
      for (const yy of [20, 56, 88]) out.push(F(R(9, yy, 12, 18, mix(wood, '#ffffff', 0.15))), F(R(27, yy, 12, 18, mix(wood, '#ffffff', 0.08))));
      out.push(E(21, 64, 1.6, 1.6, GOLD), E(27, 64, 1.6, 1.6, GOLD));
    } else {
      out.push(T([[6, 6], [12, 10], [12, 106], [6, 110]], wood), T([[42, 6], [36, 10], [36, 106], [42, 110]], mix(wood, '#000000', 0.1)));
    }
    return out;
  });
}

// ---------- Elder Sakura's tea table ----------
// A little round table on the roof, laid for two: a lace cloth, a cake stand, the teapot and two
// cups. Lady Marigold's one guest stands beside it, dozing on her feet, until she's freed (then
// she's at the palace: render/prologue.js).

function teaTableArt() {
  return art('mn-teatable', 60, 44, () => {
    const out = [T([[10, 20], [50, 20], [55, 42], [5, 42]], '#fff6fa')];
    for (let i = 0; i <= 10; i++) out.push(E(5 + i * 5, 42, 2.8, 2, '#fff6fa'));
    out.push(E(30, 20, 25, 5, '#ffffff'), F(E(30, 19, 21, 3, '#fff0f6')), F(R(9, 26, 42, 1.4, '#ffd6e6')));
    // The cake stand: two plates of little cakes.
    out.push(R(37, 8, 2, 12, '#e0c8f0'), E(38, 16, 8, 1.6, '#f4ecff'), E(38, 9, 6, 1.4, '#f4ecff'));
    for (const [x, y, c] of [[33, 14, '#ffb3c8'], [38, 14, '#ffe08a'], [43, 14, '#b8e8c8'], [35.6, 7.2, '#ffb3c8'], [40.4, 7.2, '#c8b4f0']]) out.push(E(x, y, 2, 1.6, c), F(E(x - 0.5, y - 0.6, 0.8, 0.5, '#ffffff')));
    out.push(E(38, 4.4, 1.2, 1.2, '#ff4a6a'));
    // The teapot and two cups.
    out.push(E(18, 15, 6, 4.6, '#f4f0ff'), E(18, 10.6, 3, 1.2, '#e8e0f8'), E(18, 9.4, 1, 1, GOLD), T([[23, 15], [27, 11], [27.6, 12], [24, 16.4]], '#f4f0ff'), F(E(16, 15, 1.4, 1.4, '#ff9ab8')));
    out.push(E(8.6, 18, 2.6, 1.6, '#ffffff'), F(E(8.6, 17.4, 1.8, 0.7, '#c8864a')), E(28, 18.6, 2.6, 1.6, '#ffffff'), F(E(28, 18, 1.8, 0.7, '#c8864a')));
    return out;
  });
}
const SAKURA_MOCHI = { genes: null, dir: -1, speed: 0, dist: 0, size: 'grown', runPoints: 300, easy: true, idleBits: ['lookaround'] };
function drawTeaParty(ctx, world, cam, time) {
  const t = world.map.teaParty;
  const x = t.x - cam.x;
  const y = world.map.groundY - cam.y;
  if (x < -80 || x > 720) return;
  shadow(ctx, x, y, 26);
  place(ctx, teaTableArt(), x, y);
  // Steam off the teapot.
  for (let k = 0; k < 2; k++) {
    const u = (time * 0.5 + k / 2) % 1;
    ctx.save();
    ctx.globalAlpha = (1 - u) * 0.4;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(x - 3 + u * 4, y - 36 - u * 12, 1.6 + u * 2, 0, TAU);
    ctx.fill();
    ctx.restore();
  }
  if (world.char?.elders?.sakura || world.map.castOn) return;
  SAKURA_MOCHI.genes ??= Object.assign(rollMochi(SAKURA.seed, SAKURA.genes), { wear: { ...SAKURA.wear } });
  drawMochiAnim(ctx, SAKURA_MOCHI, x + 40, y, time + 2.1);
}

// ---------- Fountains ----------
// (the Moonlit Garden's, with their waltz: render/moongarden/)

// ---------- Behind the group ----------

export function drawManorBack(ctx, world, cam, time) {
  const run = world.dungeon;
  const room = run.room;
  const map = world.map;
  if (map.dungeon !== 'manor') return;
  // (the Mirror Twins' Mirrored Ballroom: its polished marble floor, render/twins/room.js)
  if (map.id === 'manor3') drawTwinsFloor(ctx, world, cam, time);
  // (the Moonlit Garden's fountains, bandstand and moonflowers: render/moongarden/)
  if (map.id === 'manor1') drawGardenLife(ctx, map, cam, 640, 360, time, world);
  if (map.teaParty) drawTeaParty(ctx, world, cam, time);
  if (map.id === 'manor5') drawVelvetDoors(ctx, world, cam, time);
  if (map.id === 'manor6') drawMarigoldFront(ctx, world, cam, time);
  for (const d of map.doors ?? []) {
    const x = d.x - cam.x;
    if (x < -60 || x > 700) continue;
    place(ctx, doorArt(doorOpen(room, d)), x - 4, map.groundY - cam.y);
  }
}

// ---------- In front of the group ----------

export function drawManorFront(ctx, world, cam, time) {
  const run = world.dungeon;
  const room = run.room;
  const map = world.map;
  if (map.dungeon !== 'manor') return;
  // The trolley, rattling along the hallway.
  const c = room.chase;
  if (c && c.state !== 'waiting') {
    const x = c.x - cam.x;
    const y = map.groundY - cam.y;
    const f = Math.floor(time * 10) % 4;
    const s = sprite(`mn-trolley|${f}`, () => ({ soft: 'cel', crisp: true, ink: 'dark', selout: true, pad: 4, ...trolleyArt(f) }));
    blit(ctx, s, x - s.w / 2, y - s.h + 2 + (c.state === 'rolling' ? (f % 2) : 0));
    if (c.state === 'rolling') {
      // Dust kicked up behind, and rattling teacups.
      for (let k = 0; k < 3; k++) {
        const u = (time * 2 + k / 3) % 1;
        ctx.save();
        ctx.globalAlpha = (1 - u) * 0.5;
        ctx.fillStyle = '#e6dcf0';
        ctx.beginPath();
        ctx.arc(x - 30 - u * 30, y - 4 - u * 6, 3 + u * 4, 0, TAU);
        ctx.fill();
        ctx.restore();
      }
    }
  }
  // Page storm: pages streaming across the floor the wind blows through.
  const st = room.storm?.on;
  if (st) {
    const y = st.y - cam.y;
    const on = st.t > st.warn;
    ctx.save();
    for (let k = 0; k < (on ? 26 : 8); k++) {
      const u = (time * (on ? 1.4 : 0.5) + k * 0.137) % 1;
      const px = st.dir > 0 ? u * 680 - 20 : 660 - u * 680;
      ctx.globalAlpha = on ? 0.85 : 0.4;
      ctx.fillStyle = k % 3 ? '#fff8ec' : '#e6dcfa';
      ctx.save();
      ctx.translate(px, y - 10 - ((k * 37) % 50) + Math.sin(time * 6 + k) * 4);
      ctx.rotate(time * 4 + k);
      ctx.fillRect(-3, -2, 6, 4);
      ctx.restore();
    }
    ctx.restore();
  }
}

// ---------- The room's things, drawn with the other dungeon objects ----------

// Draws a manor object; returns false for kinds it doesn't know.
export function drawManorObject(ctx, o, x, y, time, now = time) {
  if (o.kind === 'lantern') drawGardenLantern(ctx, x, y, o.done, time);
  else if (o.kind === 'portrait') drawGalleryPortrait(ctx, x, y, o, time, now);
  else if (o.kind === 'book') drawBook(ctx, x, y, o, time);
  else if (o.kind === 'lever') drawLever(ctx, x, y, o.done, time);
  else return false;
  return true;
}
// The hint over a manor object you can use.
export const MANOR_HINT = { lantern: '▲ Light', portrait: '▲ Turn', book: '▲ Catch', lever: '▲ Pull' };

// Madame Velvet's end of the Endless Hallway, behind the floor and ledges (render/velvet/room.js).
BEHIND_GROUND.push(drawVelvetHall);
// Lady Marigold's rooftop party, behind the floor and chimneys (render/hostess/room.js).
BEHIND_GROUND.push(drawMarigoldRoof);
// The Mirror Twins' Mirrored Ballroom, behind the floor and ledges (render/twins/room.js).
BEHIND_GROUND.push(drawTwinsHall);
