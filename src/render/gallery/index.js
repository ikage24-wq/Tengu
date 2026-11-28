// The Portrait Gallery (rebuilt 2026-11-28 for the manor's rework, from the player's OK'd concept;
// data/maps.js manor2, `painted: 'gallery'`; its puzzle, world/manor.js). A tall wine-red hall on four
// floors round an open atrium, the great family portrait on its back wall.
//   drawGalleryBack     the hall's back wall (scenery.js, in place of a sky): damask paper, the dado
//                       of each floor, tall moonlit windows and their beams
//   drawGalleryGround   behind the walkers (scenery.js BEHIND_GROUND; the floor is painted): the great
//                       portrait with this run's keepsakes, the chandelier, sconces, busts, the console
//                       of roses, the picture rails, the Entrance Hall's marble floor
//   drawGalleryLedge    the balconies and the gliding paintings (terrain.js: 'gbBalcony', 'gbGlider')
//   drawVelvetCord      the bell-pull cords you climb (scenery.js drawRopes, `look.ropes: 'velvet'`)
//   drawGalleryPortrait one of the family's portraits (render/manor.js draws the room's objects with
//                       it): its keepsake, turning with a flip, the sitter smiling when it locks,
//                       pouting (cheeks puffed, a huff) when it's wrong
import { TAU, rgba, drawPiece } from '../bossart/kit.js';
import { greatPiece, settlePiece, keepsakePiece, portraitPiece, balconyPiece, gliderPiece, bustPiece, sconcePiece, consolePiece, KEEPSAKES, GREAT, GREAT_SITTERS, GLIDER, PORTRAIT, WINE, WOOD, GILT, MARBLE } from './parts.js';
import { sitterPiece } from './family.js';

const ID = 'manor2';
const FLOORS = [1120, 940, 760, 580];
const GREAT_AT = { x: 700, y: 800 };
const WINDOWS = [200, 1200];
const SCONCES = [[160, 1050], [440, 1050], [980, 1050], [1240, 1050], [160, 870], [1240, 870], [440, 690], [980, 690], [160, 510], [1240, 510]];
const BUSTS = [[150, 1120, 0], [1250, 760, 1], [450, 580, 0]];
const CONSOLE_X = 700;
const RAILS = [940, 760, 580];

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
function flame(ctx, x, y, time, k) {
  const f = 1 + 0.08 * Math.sin(time * 5.3 + k) * Math.sin(time * 2.1 + k * 2);
  glow(ctx, x, y - 3, 22, '#ffd08a', 0.35);
  ctx.fillStyle = '#ffb04a';
  ctx.beginPath();
  ctx.ellipse(x, y - 3 * f, 2.6, 5 * f, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#fff4d0';
  ctx.beginPath();
  ctx.ellipse(x, y - 2 * f, 1.2, 2.8 * f, 0, 0, TAU);
  ctx.fill();
}

// ---------- The back wall ----------
let damask = null;
function damaskPattern(ctx) {
  if (damask) return damask;
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = 160;
  c.height = 160;
  const g = c.getContext('2d');
  g.fillStyle = WINE[2];
  g.fillRect(0, 0, 160, 160);
  // a damask motif: a lyre of leaves round a rose, in a tone lighter, twice offset
  const motif = (x, y) => {
    g.save();
    g.translate(x, y);
    g.fillStyle = 'rgba(200,90,140,0.22)';
    g.strokeStyle = 'rgba(230,140,180,0.18)';
    g.lineWidth = 2;
    for (const s of [-1, 1]) {
      g.beginPath();
      g.moveTo(0, 22);
      g.bezierCurveTo(s * 26, 10, s * 22, -18, s * 6, -24);
      g.bezierCurveTo(s * 14, -10, s * 12, 8, 0, 16);
      g.fill();
      g.beginPath();
      g.ellipse(s * 16, 18, 6, 3, s * 0.6, 0, TAU);
      g.fill();
    }
    g.beginPath();
    g.ellipse(0, -2, 7, 7, 0, 0, TAU);
    g.fill();
    g.stroke();
    g.beginPath();
    g.ellipse(0, -30, 3, 6, 0, 0, TAU);
    g.fill();
    g.restore();
  };
  motif(40, 40);
  motif(120, 120);
  motif(120 - 160, 120);
  motif(40 + 160, 40);
  g.fillStyle = 'rgba(255,200,230,0.05)';
  for (let x = 0; x < 160; x += 8) g.fillRect(x, 0, 2, 160);
  damask = ctx.createPattern(c, 'repeat');
  return damask;
}
export function drawGalleryBack(ctx, t, cam, width, height, time, layerY, air, map) {
  if (map?.id !== ID) return;
  const pat = damaskPattern(ctx);
  ctx.save();
  ctx.fillStyle = WINE[3];
  ctx.fillRect(0, 0, width, height);
  if (pat) {
    ctx.translate(-cam.x, -cam.y);
    ctx.fillStyle = pat;
    ctx.fillRect(cam.x, cam.y, width, height);
    ctx.translate(cam.x, cam.y);
  }
  // darker into the gloom up high, warmer low down
  const g = ctx.createLinearGradient(0, 300 - cam.y, 0, 1160 - cam.y);
  g.addColorStop(0, 'rgba(20,6,20,0.55)');
  g.addColorStop(0.6, 'rgba(20,6,20,0.1)');
  g.addColorStop(1, 'rgba(80,30,40,0.15)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, width, height);
  ctx.restore();
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  // each floor's dado: a band of dark panelled wood up the wall behind it, a gilt rail on top
  for (const fy of FLOORS) {
    if (fy < cam.y - 10 || fy - 70 > cam.y + height) continue;
    const x0 = Math.max(0, cam.x - 10);
    const x1 = Math.min(1400, cam.x + width + 10);
    const dg = ctx.createLinearGradient(0, fy - 64, 0, fy);
    dg.addColorStop(0, WOOD[2]);
    dg.addColorStop(1, WOOD[4]);
    ctx.fillStyle = dg;
    ctx.fillRect(x0, fy - 64, x1 - x0, 64);
    ctx.fillStyle = GILT[2];
    ctx.fillRect(x0, fy - 66, x1 - x0, 3);
    ctx.strokeStyle = rgba(WOOD[0], 0.5);
    ctx.lineWidth = 1.4;
    for (let x = Math.floor(x0 / 90) * 90 + 10; x < x1; x += 90) ctx.strokeRect(x, fy - 54, 70, 40);
  }
  // the tall windows high in the hall, moonlight in their panes
  for (const wx of WINDOWS) {
    const top = 360;
    const bot = 560;
    if (wx + 70 < cam.x || wx - 70 > cam.x + width || bot < cam.y) continue;
    ctx.fillStyle = WOOD[3];
    ctx.beginPath();
    ctx.moveTo(wx - 56, bot + 6);
    ctx.lineTo(wx - 56, top + 56);
    ctx.arc(wx, top + 56, 56, Math.PI, 0);
    ctx.lineTo(wx + 56, bot + 6);
    ctx.fill();
    const wg = ctx.createLinearGradient(0, top, 0, bot);
    wg.addColorStop(0, '#5a62b0');
    wg.addColorStop(1, '#a8b0e8');
    ctx.fillStyle = wg;
    ctx.beginPath();
    ctx.moveTo(wx - 46, bot);
    ctx.lineTo(wx - 46, top + 56);
    ctx.arc(wx, top + 56, 46, Math.PI, 0);
    ctx.lineTo(wx + 46, bot);
    ctx.fill();
    ctx.fillStyle = '#fff4e0';
    ctx.beginPath();
    ctx.arc(wx + (wx < 700 ? 14 : -14), top + 50, 14, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = WOOD[3];
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(wx, top + 12);
    ctx.lineTo(wx, bot);
    for (const y of [top + 70, top + 130]) {
      ctx.moveTo(wx - 46, y);
      ctx.lineTo(wx + 46, y);
    }
    ctx.stroke();
    // velvet drapes either side
    for (const s of [-1, 1]) {
      ctx.fillStyle = WINE[1];
      ctx.beginPath();
      ctx.moveTo(wx + s * 60, top);
      ctx.quadraticCurveTo(wx + s * 40, top + 100, wx + s * 54, bot + 10);
      ctx.lineTo(wx + s * 76, bot + 10);
      ctx.lineTo(wx + s * 74, top);
      ctx.fill();
      ctx.fillStyle = GILT[1];
      ctx.beginPath();
      ctx.ellipse(wx + s * 50, top + 120, 6, 4, 0, 0, TAU);
      ctx.fill();
    }
  }
  ctx.restore();
}

// ---------- Behind the walkers ----------
const vis = (cam, width, x0, x1, y0, y1) => x1 - cam.x > -40 && x0 - cam.x < width + 40 && y1 > cam.y - 40 && y0 < cam.y + 400;
export function drawGalleryGround(ctx, map, cam, width, time) {
  if (map.id !== ID) return;
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  // moonbeams from the windows, slanting down across the hall
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const wx of WINDOWS) {
    const dir = wx < 700 ? 1 : -1;
    const g = ctx.createLinearGradient(wx, 420, wx + dir * 420, 1100);
    g.addColorStop(0, 'rgba(150,160,255,0.16)');
    g.addColorStop(1, 'rgba(150,160,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(wx - 40, 420);
    ctx.lineTo(wx + 40, 420);
    ctx.lineTo(wx + dir * 560, 1120);
    ctx.lineTo(wx + dir * 380, 1120);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
  // the great family portrait, and the keepsakes this run's family holds
  if (vis(cam, width, GREAT_AT.x - 200, GREAT_AT.x + 200, GREAT_AT.y - 200, GREAT_AT.y + 200)) {
    ctx.save();
    ctx.translate(GREAT_AT.x, GREAT_AT.y);
    both(ctx, greatPiece());
    // the family, each holding their keepsake, inside the canvas
    ctx.save();
    ctx.beginPath();
    ctx.rect(-GREAT.w / 2, -GREAT.h / 2, GREAT.w, GREAT.h);
    ctx.clip();
    const crest = map.galleryCrest;
    for (const slot of [0, 2, 1, 3]) {
      const [dx, dy, s] = GREAT_SITTERS[slot];
      ctx.save();
      ctx.translate(dx, dy);
      ctx.scale(s, s);
      both(ctx, sitterPiece(slot, 'calm'));
      if (crest) {
        ctx.translate(16, 31);
        both(ctx, keepsakePiece(KEEPSAKES[crest[slot]], 1.2));
      }
      ctx.restore();
    }
    both(ctx, settlePiece());
    ctx.restore();
    ctx.restore();
    glow(ctx, GREAT_AT.x, GREAT_AT.y - 40, 200, '#ffd8a8', 0.08);
  }
  // the chandelier over the atrium
  if (vis(cam, width, 600, 800, 300, 520)) chandelier(ctx, 700, 470, time);
  for (const [x, y] of SCONCES) {
    if (!vis(cam, width, x - 30, x + 30, y - 40, y + 20)) continue;
    ctx.save();
    ctx.translate(x, y);
    both(ctx, sconcePiece());
    ctx.restore();
    flame(ctx, x - 14, y - 22, time, x + y);
    flame(ctx, x + 14, y - 22, time, x + y + 1);
    glow(ctx, x, y - 20, 60, '#ffc880', 0.16);
  }
  for (const [x, y, kind] of BUSTS) {
    if (!vis(cam, width, x - 30, x + 30, y - 150, y)) continue;
    ctx.save();
    ctx.translate(x, y);
    both(ctx, bustPiece(kind));
    ctx.restore();
  }
  // the console of roses under the great portrait, and the velvet rope before it
  if (vis(cam, width, CONSOLE_X - 120, CONSOLE_X + 120, 1000, 1120)) {
    ctx.save();
    ctx.translate(CONSOLE_X, 1120);
    both(ctx, consolePiece());
    ctx.restore();
    for (const sx of [CONSOLE_X - 100, CONSOLE_X + 100]) {
      ctx.fillStyle = GILT[2];
      ctx.fillRect(sx - 3, 1120 - 40, 6, 40);
      ctx.beginPath();
      ctx.ellipse(sx, 1120 - 43, 6, 6, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = GILT[3];
      ctx.fillRect(sx - 9, 1120 - 4, 18, 4);
    }
    ctx.strokeStyle = WINE[0];
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(CONSOLE_X - 100, 1084);
    ctx.quadraticCurveTo(CONSOLE_X, 1104, CONSOLE_X + 100, 1084);
    ctx.stroke();
  }
  // the picture rails the gliding paintings ride, across the atrium a little under each floor above
  for (const ry of RAILS) {
    const y = ry - 150;
    if (!vis(cam, width, 480, 920, y - 10, y + 10)) continue;
    ctx.fillStyle = GILT[3];
    ctx.fillRect(480, y - 3, 440, 6);
    ctx.fillStyle = GILT[1];
    ctx.fillRect(480, y - 3, 440, 2);
    for (const x of [480, 920]) {
      ctx.beginPath();
      ctx.ellipse(x, y, 6, 6, 0, 0, TAU);
      ctx.fill();
    }
  }
  // the Entrance Hall's floor: black and white marble, polished, its front edge
  if (FLOORS[0] < cam.y + 400) {
    const y = FLOORS[0];
    const x0 = Math.floor(Math.max(0, cam.x - 40) / 40) * 40;
    for (let x = x0; x < Math.min(1400, cam.x + width + 40); x += 40) {
      for (let r = 0; r < 2; r++) {
        ctx.fillStyle = (x / 40 + r) % 2 ? MARBLE[1] : '#2e2236';
        ctx.fillRect(x, y + r * 12, 40, 12);
      }
    }
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    ctx.fillRect(cam.x - 40, y, width + 80, 2);
    const fg = ctx.createLinearGradient(0, y + 24, 0, y + 80);
    fg.addColorStop(0, WOOD[3]);
    fg.addColorStop(1, WOOD[4]);
    ctx.fillStyle = fg;
    ctx.fillRect(cam.x - 40, y + 24, width + 80, 80);
    ctx.fillStyle = GILT[3];
    ctx.fillRect(cam.x - 40, y + 24, width + 80, 3);
  }
  ctx.restore();
}
function chandelier(ctx, x, y, time) {
  ctx.strokeStyle = GILT[3];
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(x, 0);
  ctx.lineTo(x, y - 30);
  ctx.stroke();
  // tiers of gilt arms with candles, crystal drops twinkling
  for (const [w, dy] of [[86, 0], [56, -22]]) {
    ctx.fillStyle = GILT[2];
    ctx.beginPath();
    ctx.ellipse(x, y + dy, w, 8, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = GILT[0];
    ctx.beginPath();
    ctx.ellipse(x, y + dy - 2, w - 4, 3, 0, Math.PI, 0);
    ctx.fill();
    const n = w > 60 ? 9 : 6;
    for (let k = 0; k < n; k++) {
      const cx = x - w + 8 + (k * (2 * w - 16)) / (n - 1);
      ctx.fillStyle = '#fff8ee';
      ctx.fillRect(cx - 2, y + dy - 16, 4, 12);
      flame(ctx, cx, y + dy - 17, time, k + dy);
      const tw = 0.4 + 0.6 * Math.max(0, Math.sin(time * 2 + k * 1.3 + dy));
      ctx.fillStyle = `rgba(220,235,255,${0.5 + 0.4 * tw})`;
      ctx.beginPath();
      ctx.ellipse(cx, y + dy + 12, 2.2, 4, 0, 0, TAU);
      ctx.fill();
    }
  }
  glow(ctx, x, y - 10, 160, '#ffd8a0', 0.2);
}

// ---------- The balconies and the gliding paintings ----------
export const GALLERY_LEDGES = new Set(['gbBalcony', 'gbGlider']);
export function drawGalleryLedge(ctx, x, y, w, time, style, map, cam, p) {
  if (style === 'gbBalcony') {
    const openLeft = p && p.x > 500;
    const openRight = p && p.x < 500;
    ctx.save();
    ctx.translate(x, y);
    both(ctx, balconyPiece(w, openLeft, openRight));
    ctx.restore();
    return;
  }
  // a painting gliding on its rail: its two cords up to the rail, swaying a touch as it moves
  const kind = Math.round(((p?.y ?? y + cam.y) - 580) / 180) % 3;
  const railY = y - 150;
  const sway = Math.sin(time * 1.3 + kind) * 1.5;
  ctx.strokeStyle = WINE[1];
  ctx.lineWidth = 1.6;
  for (const dx of [18, GLIDER.w - 18]) {
    ctx.beginPath();
    ctx.moveTo(x + dx + sway, railY);
    ctx.lineTo(x + dx, y);
    ctx.stroke();
    ctx.fillStyle = GILT[1];
    ctx.beginPath();
    ctx.ellipse(x + dx + sway, railY + 2, 4, 3, 0, 0, TAU);
    ctx.fill();
  }
  ctx.save();
  ctx.translate(x, y);
  both(ctx, gliderPiece(Math.abs(kind)));
  ctx.restore();
}

// ---------- The velvet cords ----------
export function drawVelvetCord(ctx, r, cam, time) {
  const x = r.x - cam.x;
  const top = r.top - cam.y;
  const bot = r.bottom - cam.y;
  // a brass ring at the top, the cord twisted in two reds, a gold tassel at its foot
  ctx.fillStyle = GILT[2];
  ctx.beginPath();
  ctx.ellipse(x, top + 2, 7, 5, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#7a1832';
  ctx.fillRect(x - 3.5, top, 7, bot - top - 16);
  ctx.strokeStyle = '#d8406a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let y = top + 4; y < bot - 18; y += 9) {
    ctx.moveTo(x - 3, y);
    ctx.lineTo(x + 3, y + 5);
  }
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,200,220,0.35)';
  ctx.fillRect(x - 2.5, top, 1.4, bot - top - 16);
  ctx.fillStyle = GILT[1];
  ctx.beginPath();
  ctx.ellipse(x, bot - 16, 5, 4, 0, 0, TAU);
  ctx.fill();
  const sw = Math.sin(time * 1.4 + r.x) * 1.5;
  ctx.fillStyle = GILT[2];
  ctx.beginPath();
  ctx.moveTo(x - 4, bot - 13);
  ctx.lineTo(x + 4, bot - 13);
  ctx.lineTo(x + 7 + sw, bot);
  ctx.lineTo(x - 7 + sw, bot);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = GILT[4];
  ctx.lineWidth = 0.8;
  for (let k = -2; k <= 2; k++) {
    ctx.beginPath();
    ctx.moveTo(x + k * 1.6, bot - 12);
    ctx.lineTo(x + k * 2.6 + sw, bot);
    ctx.stroke();
  }
}

// ---------- One of the family's portraits ----------
// (x, y on screen: the floor under it.) It hangs on the wall over the floor; its keepsake in the
// sitter's hands. A turn flips the picture over on its upright (a card turning); when it locks the
// sitter smiles and a little shower of sparkles falls; when it was wrong the sitter pouts and huffs.
const HANG = 96;
// each sitter's chin in their oval and their size (Lord Ambrose's hat has to fit)
const SIT_FIT = [[16, 0.66], [10, 0.7], [12, 0.7], [12, 0.72]];
export function drawGalleryPortrait(ctx, x, y, o, time, now) {
  const cy = y - HANG;
  const since = (t) => (t == null ? Infinity : now - t);
  const turning = since(o.turnedAt) < 0.35;
  const pouting = since(o.poutAt) < 2.2;
  const mood = o.done ? 'smile' : pouting ? 'pout' : 'calm';
  // the flip: the old picture turns away and the new one comes round
  const flip = turning ? Math.abs(Math.cos(Math.PI * (since(o.turnedAt) / 0.35))) : 1;
  // a pout shakes the frame a little, and eases off
  const shake = pouting ? Math.sin(now * 40) * 2.2 * Math.max(0, 1 - since(o.poutAt) / 0.8) : 0;
  if (o.done) glow(ctx, x, cy, 70, '#ffe2a8', 0.25 + 0.05 * Math.sin(time * 2));
  ctx.save();
  ctx.translate(x + shake, cy);
  ctx.scale(Math.max(0.04, flip), 1);
  both(ctx, portraitPiece(o.slot));
  const face = pouting && since(o.poutAt) < 0.5 ? (o.poutFace ?? o.face) : o.face;
  // the sitter, clipped to the oval, and the keepsake they hold up
  ctx.beginPath();
  ctx.ellipse(0, 0, PORTRAIT.w, PORTRAIT.h, 0, 0, TAU);
  ctx.clip();
  const [fy, fs] = SIT_FIT[o.slot];
  ctx.translate(0, fy);
  ctx.scale(fs, fs);
  both(ctx, sitterPiece(o.slot, mood));
  ctx.translate(16, 31);
  both(ctx, keepsakePiece(KEEPSAKES[face], 1.2));
  ctx.restore();
  // the huff: two little puffs from a pouting sitter
  if (pouting) {
    const u = (since(o.poutAt) % 0.9) / 0.9;
    for (const s of [-1, 1]) {
      ctx.fillStyle = `rgba(255,255,255,${0.7 * (1 - u)})`;
      ctx.beginPath();
      ctx.ellipse(x + s * (26 + u * 14), cy - 20 - u * 10, 4 + u * 3, 3 + u * 2, 0, 0, TAU);
      ctx.fill();
    }
  }
  // the lock: sparkles falling from the frame for a moment
  const ls = since(o.smiledAt);
  if (ls < 1.4) {
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * TAU;
      const u = ls / 1.4;
      ctx.fillStyle = `rgba(255,236,180,${1 - u})`;
      ctx.beginPath();
      ctx.arc(x + Math.cos(a) * (PORTRAIT.w + 10 + u * 20), cy + Math.sin(a) * (PORTRAIT.h + 10) + u * 24, 2.4, 0, TAU);
      ctx.fill();
    }
  }
}
export { GREAT };
