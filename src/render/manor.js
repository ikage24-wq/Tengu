// Moonlit Manor's rooms (world/manor.js runs them), in the scenery's outlined chibi style: garden
// lanterns to light, the gallery's turning portraits and the family crest, the lost books
// fluttering along the shelves, door levers and the doors they open, the garden fountains, the
// hallway's tea trolley, page storms, and the bosses' tells (the hostess floating out of reach). The
// Mirrored Ballroom, the Mirror Twins' own room, is in render/twins/room.js.
// (x, y) is the bottom center on the floor; `time` (seconds) animates.

import { R, E, T, F } from './pixel.js';
import { art, place, BEHIND_GROUND } from './scenery.js';
import { drawVelvetHall, drawVelvetDoors } from './velvet/room.js';
import { drawMarigoldRoof, drawMarigoldFront } from './hostess/room.js';
import { drawTwinsHall, drawTwinsFloor } from './twins/room.js';
import { drawGardenLife, drawGardenLantern } from './moongarden/index.js';
import { drawGalleryPortrait } from './gallery/index.js';
import { drawLibraryBook, drawLibraryStorm } from './library/index.js';
import { drawHallLever, drawHallTrolley, noteHall } from './hallway/index.js';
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

// (the Library's lost books, rebuilt with it 2026-11-28: render/library/)

// ---------- Levers and doors ----------
// (the Endless Hallway's, rebuilt with its corridor 2026-11-28: render/hallway/)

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
  // (the Endless Hallway's doors are drawn with its corridor, render/hallway/: it reads which are open)
  if (map.id === 'manor5') noteHall(world, (map.doors ?? []).map((d) => doorOpen(room, d)));
}

// ---------- In front of the group ----------

export function drawManorFront(ctx, world, cam, time) {
  const run = world.dungeon;
  const room = run.room;
  const map = world.map;
  if (map.dungeon !== 'manor') return;
  // The trolley, rattling along the hallway.
  // Madame Velvet's tea trolley, rumbling along the hallway (render/hallway/).
  const c = room.chase;
  if (c && c.state !== 'waiting') drawHallTrolley(ctx, map, c, cam, time);
  // (the Library's page storms, with their windows: render/library/)
  if (map.id === 'manor4') drawLibraryStorm(ctx, world, cam, time);
}

// ---------- The room's things, drawn with the other dungeon objects ----------

// Draws a manor object; returns false for kinds it doesn't know.
export function drawManorObject(ctx, o, x, y, time, now = time) {
  if (o.kind === 'lantern') drawGardenLantern(ctx, x, y, o.done, time);
  else if (o.kind === 'portrait') drawGalleryPortrait(ctx, x, y, o, time, now);
  else if (o.kind === 'book') drawLibraryBook(ctx, x, y, o, time, now);
  else if (o.kind === 'lever') drawHallLever(ctx, x, y, o.done, time);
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
