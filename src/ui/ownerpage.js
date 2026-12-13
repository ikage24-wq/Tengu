// Someone else's page (the screens remake, 2026-12-07). Her own menus are her things at night (ui/night.js); a window
// that belongs to someone else (a shop, the storage, a stylist's chair, a stall) is made of THEIR things instead: the
// same paper, colours and lettering as their talk window (ui/talkskin.js: Pip's ledger, Lulu's salon mirror card,
// Kestrel's carved board...), their face in a little medallion peeking over the top, and every piece drawn on it
// (tabs, rows, item cups, buttons) in their palette. So a shop never looks like any other shop.

import { drawHero } from '../render/hero.js';
import { withZoom } from '../render/pixel.js';
import { drawItemIcon } from '../render/icons.js';
import { RARITIES } from '../data/items.js';
import { isNight } from '../world/daytime.js';
import { wornGear } from '../core/character.js';
import { drawFawnellePhoto } from '../render/fawnelle/index.js';
import { skinFor, themeOf, drawPaper, drawFaceFrame, facePath, motif } from './talkskin.js';
import { hover, clicked, tabRow } from './kit.js';
import { T, TW, rr, twinkle } from './night.js';

// Their lettering, at a size.
export const ownFont = (skin, size, { body = false, color = null, ...o } = {}) => {
  const fam = (body ? skin.body : skin.font).replace(/"/g, '');
  const italic = (body ? skin.bodyStyle : skin.fontStyle) === 'italic';
  const script = fam === 'Parisienne';
  return { size: script ? size * 1.3 : size, fam, italic, wt: script ? 400 : 700, color, ...o };
};

const HEAD = 22;

// The frame: their paper, their face, the title in their lettering, a close button in their colours, dragged by the
// top strip. Returns { x, y, w, h, top, th, skin } (top: where the page's own things start), or null when closed.
// `tight`: a slimmer top strip (smaller medallion and title) for the windows laid out under the old 17-unit header.
export function ownerFrame(ui, win, npc, W, H, title, world, { sub = null, margin = 35, tight = false } = {}) {
  const { ctx } = ui;
  const m = ui.mouse;
  const skin = npc.skin ?? skinFor(npc.id);
  const th = themeOf(skin);
  ui.theme = th;
  win.w = W;
  win.h = H;
  if (win.drag) {
    if (m.down) {
      win.x = Math.round(Math.max(0, Math.min(640 - W, m.x - win.drag.dx)));
      win.y = Math.round(Math.max(14, Math.min(340, m.y - win.drag.dy)));
    } else win.drag = null;
  }
  const { x, y } = win;
  const t = world.now;
  drawPaper(ctx, skin, x, y, W, H, t, { margin });

  // Their face in a little medallion over the top-left corner.
  const r = tight ? 11 : 15;
  const fx = x + (tight ? 17 : 22);
  const fy = y + (tight ? 8 : 10);
  drawFaceFrame(ctx, skin, fx, fy, r, true);
  ctx.save();
  facePath(ctx, skin, fx, fy, r - 1);
  ctx.clip();
  if (npc.drawn === 'fawnelle') {
    ctx.translate(fx, fy);
    ctx.scale(0.62 * (r / 15), 0.62 * (r / 15));
    drawFawnellePhoto(ctx, 0, 52, false);
  } else {
    const night = npc.nightGear && isNight(world);
    const s = 1.12 * (r / 15);
    withZoom(3, () => drawHero(ctx, night ? npc.nightLook ?? npc.look : npc.look, (night ? npc.nightGear : npc.gear) ?? null, fx - s, fy + 27 * s, { pose: 'idle', time: t, seed: 3, scale: s, job: npc.showJob }));
  }
  ctx.restore();
  drawFaceFrame(ctx, skin, fx, fy, r, false);

  // The title in their lettering, a flourish under it ending in their motif.
  const tx = x + (tight ? 32 : 42);
  const ty = y + (tight ? 12.5 : 15);
  const tw = T(ctx, title, tx, ty, ownFont(skin, tight ? 9.5 : 11, { color: th.ink, max: W - 110 }));
  let sw = 0;
  if (sub) sw = T(ctx, sub, tx + tw + 7, ty, ownFont(skin, 7, { body: true, color: th.dark, max: W - 120 - tw })) + 7;
  ctx.strokeStyle = th.main;
  ctx.lineWidth = 1.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(tx, ty + 3.5);
  ctx.quadraticCurveTo(tx + (tw + sw) / 2, ty + 6, tx + tw + sw + 4, ty + 3);
  ctx.stroke();
  motif(ctx, skin.motif, tx + tw + sw + 9, ty + 2.5, 3, skin, t);

  // Close: a round button in their colours.
  const cx = x + W - 20;
  const cy = y + (tight ? 3 : 5);
  const hot = hover(ui, cx, cy, 13, 13);
  ctx.beginPath();
  ctx.arc(cx + 6.5, cy + 6.5, 5.8, 0, 7);
  ctx.fillStyle = hot ? th.main : th.light;
  ctx.fill();
  ctx.strokeStyle = th.dark;
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.strokeStyle = hot ? '#ffffff' : th.ink;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(cx + 4.2, cy + 4.2);
  ctx.lineTo(cx + 8.8, cy + 8.8);
  ctx.moveTo(cx + 8.8, cy + 4.2);
  ctx.lineTo(cx + 4.2, cy + 8.8);
  ctx.stroke();
  if (clicked(ui, cx, cy, 13, 13)) return null;
  if (m.clicked && hover(ui, x + 30, y, W - 54, tight ? 17 : HEAD)) {
    win.drag = { dx: m.x - x, dy: m.y - y };
    ui.used = true;
    m.clicked = false;
  }
  return { x, y, w: W, h: H, top: y + (tight ? 21 : HEAD + 4), th, skin };
}

// A button in their colours and lettering: the main one filled in their dark tone, the rest their pale tone.
export function ownButton(ui, page, x, y, w, h, label, { primary = false, enabled = true, size = 8 } = {}) {
  const { ctx } = ui;
  const { th, skin } = page;
  const hot = enabled && hover(ui, x, y, w, h);
  const down = hot && ui.mouse.down;
  const dy = down ? 1 : hot ? -0.6 : 0;
  const bh = h - 2;
  const r = Math.min(bh / 2, 6);
  if (enabled && !down) {
    rr(ctx, x + 0.5, y + 1.6, w, bh, r);
    ctx.fillStyle = 'rgba(40,20,60,0.2)';
    ctx.fill();
  }
  rr(ctx, x, y + dy, w, bh, r);
  ctx.fillStyle = !enabled ? 'rgba(255,255,255,0.45)' : primary ? (hot ? th.main : th.dark) : hot ? '#ffffff' : th.light;
  ctx.fill();
  ctx.strokeStyle = !enabled ? 'rgba(0,0,0,0.12)' : primary ? th.ink : th.dark;
  ctx.lineWidth = 0.9;
  ctx.stroke();
  if (primary && enabled) {
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.setLineDash([1.6, 1.4]);
    ctx.lineWidth = 0.6;
    rr(ctx, x + 1.8, y + dy + 1.8, w - 3.6, bh - 3.6, Math.max(1, r - 1.6));
    ctx.stroke();
    ctx.setLineDash([]);
  }
  const color = !enabled ? 'rgba(0,0,0,0.3)' : primary ? '#ffffff' : th.ink;
  T(ctx, label, x + w / 2, y + dy + bh / 2 + size / 2.8, ownFont(skin, size, { color, align: 'center', max: w - 4 }));
  return enabled && clicked(ui, x, y, w, h);
}

// Index tabs along the page: their pale tone, the open one their main tone and standing taller. Returns the pick.
export function ownTabs(ui, page, x, y, labels, current, { h = 14, gap = 2, pad = 9 } = {}) {
  const { ctx } = ui;
  const { th, skin } = page;
  let picked = current;
  // (A pad's shoulder buttons turn the row nearest its pointer: kit.js tabRow.)
  const turn = tabRow(ui, `o${Math.round(x)},${Math.round(y)}`, x, y - 2, ownTabsWidth(ctx, page, labels, { gap, pad }), h + 2);
  if (turn) picked = (current + turn + labels.length) % labels.length;
  let tx = x;
  labels.forEach((label, i) => {
    const on = i === current;
    const w = TW(ctx, label, ownFont(skin, 7.5)) + pad * 2;
    const hot = hover(ui, tx, y - 2, w, h + 2);
    const top = on ? y - 2 : y;
    rr(ctx, tx, top, w, h + (on ? 2 : 0), 5);
    ctx.fillStyle = on ? th.main : hot ? '#ffffff' : th.light;
    ctx.fill();
    ctx.strokeStyle = on ? th.dark : 'rgba(0,0,0,0.12)';
    ctx.lineWidth = on ? 1 : 0.7;
    ctx.stroke();
    T(ctx, label, tx + w / 2, top + h / 2 + 3.4, ownFont(skin, 7.5, { color: th.ink, align: 'center' }));
    if (clicked(ui, tx, y - 2, w, h + 2)) picked = i;
    tx += w + gap;
  });
  return picked;
}

// The width ownTabs will take.
export function ownTabsWidth(ctx, page, labels, { gap = 2, pad = 9 } = {}) {
  return labels.reduce((n, l) => n + TW(ctx, l, ownFont(page.skin, 7.5)) + pad * 2 + gap, -gap);
}

// An item in a little cup of their pale colour (its rarity ringing it), hopping when hovered.
export function ownCup(ctx, page, x, y, s, item, { on = false, hot = false, scale = 1 } = {}) {
  const { th } = page;
  rr(ctx, x, y, s, s, s * 0.3);
  ctx.fillStyle = on ? '#ffffff' : th.light;
  ctx.fill();
  const rc = item?.rarity ? RARITIES[item.rarity]?.color : null;
  ctx.strokeStyle = rc ?? (on ? th.dark : 'rgba(0,0,0,0.14)');
  ctx.lineWidth = rc ? 1.3 : on ? 1.1 : 0.8;
  ctx.stroke();
  if (!item) return;
  const isz = 16 * scale;
  const hop = hot ? 1 + Math.abs(Math.sin(performance.now() / 140)) * 1.2 : 0;
  drawItemIcon(ctx, item.id, Math.round(x + (s - isz) / 2), Math.round(y + (s - isz) / 2 - hop), scale, item.variant ?? null);
  if (rc && item.rarity >= 1) {
    const k = Math.sin(performance.now() / 450 + x * 0.07);
    if (k > 0.6) {
      ctx.globalAlpha = (k - 0.6) / 0.4;
      twinkle(ctx, x + s - 3, y + 3, 2.2, '#fff3cf');
      ctx.globalAlpha = 1;
    }
  }
}

// A card on their page: their lightest tone, a soft shadow.
export function ownCard(ctx, page, x, y, w, h, { r = 6, fill = null } = {}) {
  ctx.save();
  ctx.shadowColor = 'rgba(40,20,60,0.18)';
  ctx.shadowBlur = 3;
  ctx.shadowOffsetY = 1;
  rr(ctx, x, y, w, h, r);
  ctx.fillStyle = fill ?? 'rgba(255,255,255,0.82)';
  ctx.fill();
  ctx.restore();
  rr(ctx, x, y, w, h, r);
  ctx.strokeStyle = page.th.main;
  ctx.lineWidth = 0.9;
  ctx.stroke();
}

// Words that wrap, in their body lettering. Returns the y under the last line.
export function ownWrap(ctx, page, str, x, y, width, { size = 7, color = null, lh = 9 } = {}) {
  const o = ownFont(page.skin, size, { body: true, color: color ?? page.th.ink });
  const words = String(str).split(' ');
  let line = '';
  let yy = y;
  for (const w of words) {
    const next = line ? `${line} ${w}` : w;
    if (line && TW(ctx, next, o) > width) {
      T(ctx, line, x, yy, o);
      line = w;
      yy += lh;
    } else line = next;
  }
  if (line) T(ctx, line, x, yy, o);
  return yy + lh;
}

// Her own crate or trunk on her island (the sell crate, the storage trunk): a page of hers made of a plank board in
// night colours, her own face in the medallion.
const HER_SKIN = { paper: 'wood', motif: 'star', font: 'Fraunces', fontStyle: 'italic', body: 'Nunito', pal: { light: '#f3ecfb', main: '#c9b8f0', dark: '#3d3486', ink: '#2a2358' } };
export const herOwn = (world) => ({ id: '_her', name: world.char.name, look: world.char.appearance, gear: wornGear(world.char), skin: HER_SKIN });

// A market stall's striped awning, hung under the window's title band (the Mochi Market's stalls, which belong to the
// market rather than a person): `cols` its two stripe colours, a scalloped edge that sways a little in the breeze.
export function awning(ctx, x, y, w, cols, t = 0) {
  const sw = 12;
  const n = Math.ceil(w / sw);
  ctx.save();
  ctx.shadowColor = 'rgba(20,12,50,0.35)';
  ctx.shadowBlur = 3;
  ctx.shadowOffsetY = 1.5;
  for (let i = 0; i < n; i++) {
    const sx = x + i * sw;
    const ww = Math.min(sw, x + w - sx);
    const sway = Math.sin(t * 1.6 + i * 0.7) * 0.6;
    ctx.fillStyle = cols[i % 2];
    ctx.beginPath();
    ctx.moveTo(sx, y);
    ctx.lineTo(sx + ww, y);
    ctx.lineTo(sx + ww, y + 6);
    ctx.arc(sx + ww / 2, y + 6 + sway, ww / 2, 0, Math.PI);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
  ctx.strokeStyle = 'rgba(58,47,110,0.35)';
  ctx.lineWidth = 0.6;
  ctx.beginPath();
  ctx.moveTo(x, y + 0.3);
  ctx.lineTo(x + w, y + 0.3);
  ctx.stroke();
}
