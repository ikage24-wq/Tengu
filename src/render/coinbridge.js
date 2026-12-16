// Inside the Gilded Kettle, Coinbridge's inn (data/maps.js coin_inn; the town itself is render/coinbridge/).
//
// 640 x 480 like the Sweethearts' rooms: the bar with its bottles and taps, the fireplace with the
// great kettle, tables, the card table under its lamp, and the stair up to the rooms.

import { R, E, T, F, mix } from './pixel.js';
import { ramp, planks, stones, wallShade, hash } from './propkit.js';
import { art, place } from './scenery.js';

const TAU = Math.PI * 2;
const WHITE = '#ffffff';
const GOLD = '#ffd36b';
const pick = (list, seed) => list[Math.floor(hash(seed) * list.length) % list.length];

function glow(ctx, x, y, r, color, alpha) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
  ctx.restore();
}
function puffs(ctx, x, y, time, seed, n = 3, rise = 26) {
  ctx.save();
  for (let i = 0; i < n; i++) {
    const u = (time * 0.35 + i / n + seed) % 1;
    ctx.globalAlpha = 0.55 * (1 - u);
    ctx.fillStyle = WHITE;
    ctx.beginPath();
    ctx.arc(x + Math.sin(time + i) * 3 - u * 8, y - u * rise, 2.5 + u * 5, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

// Draws the inn's room (the town piece `cb_innroom`); returns false for anything that isn't it.
export function drawCoinPiece(ctx, map, kind, wx, extra, cam, width, time) {
  if (kind !== 'cb_innroom') return false;
  const x = wx - cam.x;
  place(ctx, innRoomArt(), x, 480 - cam.y);
  innRoomLife(ctx, x - 320, -cam.y, time, map.night ?? 0);
  return true;
}

// ---------- Inside the Gilded Kettle ----------
// What's where (x; the wall is y 0-300, the floor from 300): the door out 60, the stair up to the
// rooms 110-200 (the card table in front of it at 168, Tilly), the fireplace and the great kettle
// 230-350, the bar 380-620 (Juniper behind it at 492, Wendell on a stool at 412).

const WALL_TOP = 40;
function innRoomArt() {
  return art('cb-innroom', 640, 480, () => {
    const out = [];
    const plaster = ramp('#ffe8cc', 0.6);
    const wood = ramp('#9a6a4a', 0.8);
    const floor = ramp('#b8845a', 0.8);
    // The ceiling and its beams.
    out.push(R(0, 0, 640, WALL_TOP + 12, '#7a5a44'));
    for (let x = 20; x < 640; x += 120) out.push(R(x, 0, 16, WALL_TOP + 12, '#5a3a2a'), F(R(x, 0, 3, WALL_TOP + 12, '#7a5a44')));
    // Plaster above, panelling below.
    out.push(R(0, WALL_TOP + 12, 640, 160, plaster.base), ...wallShade(0, WALL_TOP + 12, 640, 160, plaster, 3));
    out.push(R(0, 210, 640, 90, wood.base), R(0, 206, 640, 6, wood.hi));
    for (let x = 8; x < 640; x += 46) out.push(F(R(x, 218, 36, 64, mix(wood.base, wood.hi, 0.3))), F(R(x + 35, 218, 1, 64, wood.sh)));
    out.push(R(0, 290, 640, 11, wood.sh));
    // The floor, painted all the way down.
    out.push(R(0, 300, 640, 180, floor.base), ...planks(0, 301, 640, 179, floor, 10, 3, true), F(R(0, 301, 640, 6, mix(floor.base, '#3a2a4a', 0.28))));
    // The door out, with a round window, and a mat.
    out.push(R(32, 170, 56, 130, '#5a3a3a'), E(60, 170, 28, 22, '#5a3a3a'), R(36, 174, 48, 126, '#a8704a'), E(60, 174, 24, 19, '#a8704a'), ...planks(37, 176, 46, 124, ramp('#a8704a', 0.8), 3, 5));
    out.push(E(60, 196, 9, 9, '#5a3a3a'), E(60, 196, 7, 7, '#9fd8ff'), F(E(58, 194, 2.4, 2.4, WHITE)), F(E(78, 240, 2, 2, GOLD)), R(26, 298, 68, 6, '#d86a5a'), F(R(26, 298, 68, 1.4, '#f08a7a')));
    // The stair up to the rooms, its banister and a "Rooms" sign.
    for (let k = 0; k < 8; k++) out.push(R(110 + k * 11, 290 - k * 26, 96 - k * 11, 10, floor.hi), F(R(110 + k * 11, 298 - k * 26, 96 - k * 11, 2, floor.sh)));
    out.push(T([[110, 290], [200, 82], [204, 86], [114, 294]], wood.base));
    for (let k = 0; k < 8; k++) out.push(R(116 + k * 11, 260 - k * 26, 2, 30, wood.base));
    out.push(R(150, 92, 40, 16, '#7a4a3a'), F(R(152, 94, 36, 12, '#a8704a')));
    // The fireplace and its mantel, the great copper kettle hung over the fire.
    const st = ramp('#d8c8b8', 0.7);
    out.push(R(230, 120, 120, 180, st.base), ...stones(230, 122, 120, 176, st, 4), R(222, 112, 136, 12, wood.base), F(R(222, 112, 136, 2, wood.hi)));
    out.push(R(252, 190, 76, 110, '#3a2a2a'), E(290, 190, 38, 24, '#3a2a2a'));
    out.push(R(289, 150, 2, 52, '#3a3a4a'), E(290, 222, 22, 18, '#d8885a'), F(E(284, 216, 8, 6, '#f8b080')), R(280, 200, 20, 5, '#b8683a'), T([[310, 218], [324, 208], [322, 214], [312, 226]], '#c8784a'), T([[268, 214], [262, 222], [270, 228]], '#a8583a'));
    out.push(R(258, 268, 64, 8, '#6a4a3a'), R(264, 262, 14, 10, '#8a5a3a'), R(296, 262, 16, 10, '#8a5a3a'));
    // Things on the mantel: a clock, a little gold coin trophy, candles.
    out.push(R(244, 92, 16, 20, '#a8704a'), E(252, 100, 5, 5, WHITE), E(330, 106, 7, 6, GOLD), R(327, 98, 6, 4, GOLD));
    // The bar: shelves of bottles behind it, the barrels, the counter, the taps, the stools.
    out.push(R(380, 70, 250, 130, '#7a5a44'));
    for (const y of [104, 150, 196]) {
      out.push(R(386, y, 238, 5, wood.hi), F(R(386, y + 4, 238, 1.4, wood.sh)));
      for (let k = 0; k < 18; k++) {
        const c = pick(['#7fcf9a', '#a8e0ff', '#ff9ec0', '#ffd36b', '#c9a6ff', '#e86a5a'], k * 3.1 + y);
        const bh = 18 + (k % 3) * 4;
        out.push(R(392 + k * 13, y - bh, 7, bh, c), R(394 + k * 13, y - bh - 5, 3, 5, c), F(R(393 + k * 13, y - bh + 2, 1.4, bh - 4, WHITE)));
      }
    }
    for (const bx of [604, 572]) out.push(E(bx, 268, 16, 22, '#a8704a'), F(R(bx - 16, 256, 32, 2, '#5a5a6a')), F(R(bx - 16, 280, 32, 2, '#5a5a6a')), E(bx, 268, 4, 4, '#8a5a3a'));
    out.push(R(376, 232, 210, 68, wood.base), ...planks(378, 236, 206, 62, wood, 8, 9), R(370, 224, 222, 10, '#c89060'), F(R(370, 224, 222, 2, '#e0b080')));
    for (const tx of [430, 470, 510]) out.push(R(tx - 2, 204, 4, 20, '#d8a84a'), E(tx, 202, 4, 3, GOLD), R(tx - 3, 212, 6, 3, pick(['#e85a6a', '#5fb8a0', '#6a8ad0'], tx)));
    for (const sx of [400, 450, 540]) out.push(E(sx, 262, 14, 4, '#c86a5a'), R(sx - 2, 266, 4, 34, '#5a3a2a'), R(sx - 9, 290, 18, 3, '#5a3a2a'));
    // The card table under its hanging lamp, cards laid out, two chairs.
    const TX = 168;
    out.push(R(TX - 1, 0, 2, 214, '#4a4a5a'), T([[TX - 16, 214], [TX + 16, 214], [TX + 10, 204], [TX - 10, 204]], '#5a8a6a'));
    out.push(E(TX, 266, 44, 9, '#2f6a4a'), E(TX, 264, 40, 7, '#3f8a5a'), R(TX - 4, 272, 8, 28, '#6a4a3a'), R(TX - 20, 296, 40, 4, '#5a3a2a'));
    for (const [cx, cy, a] of [[TX - 16, 262, -0.2], [TX - 6, 260, 0.1], [TX + 6, 263, 0.3], [TX + 16, 261, -0.1]]) out.push(T([[cx - 3, cy - 2 + a], [cx + 3, cy - 2 - a], [cx + 3, cy + 2], [cx - 3, cy + 2]], WHITE));
    out.push(E(TX, 256, 3, 2, GOLD), E(TX + 4, 257, 3, 2, GOLD));
    // Pictures on the wall: a ship, the town's bridge.
    out.push(R(408, 54, 60, 2, '#7a5a44'));
    for (const [fx, fy, w, h, bg] of [[214, 64, 46, 34, '#9fd8ff'], [476, 30, 0, 0, null]]) if (bg) out.push(R(fx - 3, fy - 3, w + 6, h + 6, GOLD), R(fx, fy, w, h, bg), T([[fx + 10, fy + 24], [fx + 36, fy + 24], [fx + 32, fy + 30], [fx + 14, fy + 30]], '#a8704a'), R(fx + 22, fy + 6, 2, 18, '#5a3a2a'), T([[fx + 24, fy + 8], [fx + 34, fy + 20], [fx + 24, fy + 20]], WHITE));
    // A rug by the fire where people warm their feet.
    out.push(E(290, 340, 90, 12, '#c84a5a'), E(290, 339, 84, 10, '#e86a6a'), E(290, 339, 66, 7, '#ffd36b'), E(290, 339, 60, 6, '#e86a6a'));
    return out;
  }, false);
}
// The room's life: the fire flickering under the kettle (steam off its spout), the lamp over the
// card table swaying a touch, candle glow, warm light on everything at night.
function innRoomLife(ctx, ox, oy, time, night) {
  const f = 0.6 + 0.4 * Math.sin(time * 9) * Math.sin(time * 5.3);
  for (let k = 0; k < 5; k++) {
    const fx = ox + 272 + k * 9;
    const h = 14 + Math.sin(time * 8 + k * 1.7) * 5;
    ctx.fillStyle = k % 2 ? '#ffb03a' : '#ff7a3a';
    ctx.beginPath();
    ctx.moveTo(fx - 4, oy + 266);
    ctx.quadraticCurveTo(fx, oy + 266 - h, fx + 4, oy + 266);
    ctx.fill();
  }
  glow(ctx, ox + 290, oy + 250, 70, '#ffb03a', 0.3 + f * 0.2);
  puffs(ctx, ox + 322, oy + 206, time, 0.2, 3, 30);
  const sway = Math.sin(time * 0.8) * 1.2;
  glow(ctx, ox + 168 + sway, oy + 216, 44, '#ffe9a6', 0.35 + night * 0.2);
  glow(ctx, ox + 500, oy + 150, 90, '#ffd98a', 0.12);
}
