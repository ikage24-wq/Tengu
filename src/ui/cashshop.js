// The Cash Shop page (O, or the gift charm), on her satchel's leather: her night boutique, outfits
// bought with Cash. The fitting room is a tall brass mirror (your hero in it, wearing your gear,
// outfit, and whatever you're trying); the catalog hangs on gold rails, each piece in a felt pocket
// on its hook with a pink price tag; the piece you're trying is written up on a cream receipt with
// its colours as felt beads, and Buy & Wear. Outfits only change your look.

import { ITEMS, variantsFor } from '../data/items.js';
import { CASH_ITEMS, OUTFIT_SLOTS, OUTFIT_STYLES, cashPrice } from '../data/cash.js';
import { wornGear, wearOutfit } from '../core/character.js';
import { makeCash, itemName } from '../core/items.js';
import { addItem } from '../core/inventory.js';
import { drawHero } from '../render/hero.js';
import { drawItemIcon } from '../render/icons.js';
import { COLORS, windowFrame, tabs, button, hover, clicked, tooltip, icon, sparkle } from './kit.js';
import { NIGHT, T, TW, serif, stitch, stars, twinkle, tag, rr } from './night.js';
import { itemTooltip } from './tooltips.js';
import { loadWorld } from '../core/save.js';

// The slots the shop sells for (none of its lines makes earrings).
const LABEL = { hat: 'Hat', face: 'Face', top: 'Top', bottom: 'Bottom', shoes: 'Shoes', gloves: 'Gloves', cape: 'Cape', earring: 'Earrings', weapon: 'Weapon' };
const SLOTS = OUTFIT_SLOTS.filter((slot) => CASH_ITEMS.some((id) => ITEMS[id].slot === slot));
const LABELS = SLOTS.map((slot) => LABEL[slot]);
const COLS = 4;
const ROWS = 3;
const PINK = '#d0559a';

const STYLE_LABELS = ['All', 'Casual', 'Swim', 'Funny', 'Outfits', 'Fancy'];

// The catalog for a slot: the casual, swim, and funny lines, cheapest first in each.
const styleRank = (d) => OUTFIT_STYLES.indexOf(d.style);
const bySlot = Object.fromEntries(SLOTS.map((slot) => [slot, CASH_ITEMS.filter((id) => ITEMS[id].slot === slot)
  .sort((a, b) => styleRank(ITEMS[a]) - styleRank(ITEMS[b]) || ITEMS[a].cash - ITEMS[b].cash)]));

export function cashShopWindow(ui, state, world) {
  const win = state.windows.cashshop;
  const W = 360;
  const H = 250;
  if (!windowFrame(ui, win, W, H, 'Cash Shop', { page: 'night' })) {
    win.tryOn = null;
    return;
  }
  const { ctx } = ui;
  const char = world.char;
  // The world's wardrobe: every look any hero in this save file has owned.
  const wardrobe = loadWorld(char.file ?? 0)?.wardrobe ?? null;
  const closet = new Set(wardrobe ?? []);
  const th = ui.theme;
  win.tryOn ??= {};
  win.cat ??= 0;

  // The fitting room: a tall brass mirror with her in it.
  const lx = win.x + 4;
  const ly = win.y + 24;
  const mcx = lx + 56;
  const mcy = ly + 70;
  ctx.save();
  ctx.shadowColor = NIGHT.shade;
  ctx.shadowBlur = 6;
  ctx.shadowOffsetY = 3;
  ctx.beginPath();
  ctx.ellipse(mcx, mcy, 52, 70, 0, 0, Math.PI * 2);
  ctx.fillStyle = NIGHT.brass;
  ctx.fill();
  ctx.restore();
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(mcx, mcy, 48, 66, 0, 0, Math.PI * 2);
  ctx.clip();
  const mg = ctx.createLinearGradient(0, mcy - 66, 0, mcy + 66);
  mg.addColorStop(0, '#4a3f96');
  mg.addColorStop(1, '#7a5fae');
  ctx.fillStyle = mg;
  ctx.fillRect(mcx - 50, mcy - 68, 100, 136);
  stars(ctx, mcx - 48, mcy - 66, 96, 60, 10, 61, 0.5, world.now);
  // (A soft sheen across the glass.)
  ctx.fillStyle = 'rgba(255,255,255,0.07)';
  ctx.beginPath();
  ctx.moveTo(mcx - 40, mcy - 30);
  ctx.lineTo(mcx - 18, mcy - 66);
  ctx.lineTo(mcx - 6, mcy - 66);
  ctx.lineTo(mcx - 32, mcy - 18);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(mcx, mcy + 54, 24, 4.5, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(20,12,50,0.3)';
  ctx.fill();
  const facing = win.turned ? -1 : 1;
  drawHero(ctx, char.appearance, wornGear(char, win.tryOn), mcx, mcy + 54, { pose: win.walk ? 'walk' : 'idle', time: world.now, preview: true, scale: 1.75, facing, job: char.job });
  ctx.restore();
  ctx.beginPath();
  ctx.ellipse(mcx, mcy, 48, 66, 0, 0, Math.PI * 2);
  ctx.strokeStyle = NIGHT.brassD;
  ctx.lineWidth = 1;
  ctx.stroke();
  twinkle(ctx, mcx + 40, mcy - 54, 3.6, NIGHT.paper);
  const by0 = ly + 145;
  if (button(ui, lx + 8, by0, 24, 14, '⟲', { size: 8 })) win.turned = !win.turned;
  if (button(ui, lx + 35, by0, 34, 14, win.walk ? 'Stand' : 'Walk', { size: 6.5 })) win.walk = !win.walk;
  if (Object.keys(win.tryOn).length && button(ui, lx + 72, by0, 34, 14, 'Reset', { size: 6.5 })) win.tryOn = {};
  // Her Cash on a pink tag, and the way to the Mochi.
  const cs = `${(char.cash ?? 0).toLocaleString()} Cash`;
  tag(ctx, lx + 4, ly + 165, 104, 16, '#ffe6f2', PINK);
  icon(ctx, 'star', lx + 19, ly + 173, 8, '#ff6fae');
  T(ctx, cs, lx + 62, ly + 176.5, serif(8.5, PINK, { align: 'center', max: 74 }));
  // Pets are adopted in the Mochi window (P).
  if (button(ui, lx + 12, ly + 186, 88, 17, 'Mochi pets', { size: 7.5, primary: true, iconName: 'heart' })) state.windows.pet.open = true;
  if (hover(ui, lx + 12, ly + 186, 88, 17)) tooltip(ui, [{ text: 'Adopt a Mochi egg', bold: true }, { text: 'A pet that loots, drinks tonics and buffs you. Earn Cash by leveling up and finishing quests.', size: 8, color: COLORS.muted }]);

  // Slots and catalog.
  const rx = win.x + 124;
  const was = `${win.cat}|${win.style}`;
  win.style = Math.min(tabs(ui, rx, win.y + 24, STYLE_LABELS, Math.min(win.style ?? 0, STYLE_LABELS.length - 1), { w: 34.7, h: 12 }), STYLE_LABELS.length - 1);
  win.cat = Math.min(win.cat, SLOTS.length - 1);
  // Two rows of slot tabs act as one set: a click in either row picks that slot.
  const in1 = win.cat < 4 ? win.cat : -1;
  const in2 = win.cat >= 4 ? win.cat - 4 : -1;
  const row1 = tabs(ui, rx, win.y + 42, LABELS.slice(0, 4), in1, { w: 53, h: 12 });
  const row2 = tabs(ui, rx, win.y + 58, LABELS.slice(4), in2, { w: 53, h: 12 });
  if (row1 !== in1) win.cat = row1;
  else if (row2 !== in2) win.cat = row2 + 4;
  if (`${win.cat}|${win.style}` !== was) win.scroll = 0;
  const slot = SLOTS[win.cat];
  const style = win.style ? OUTFIT_STYLES[win.style - 1] : null;
  const list = style ? bySlot[slot].filter((id) => ITEMS[id].style === style) : bySlot[slot];
  const cw = 55;
  const ch = 38;
  const gy = win.y + 76;
  const rowsTotal = Math.ceil(list.length / COLS);
  if (hover(ui, rx, gy, COLS * cw, ROWS * ch)) win.scroll = (win.scroll ?? 0) + ui.mouse.wheel;
  win.scroll = Math.max(0, Math.min(rowsTotal - ROWS, win.scroll ?? 0));
  const trying = win.tryOn[slot];
  // The rails, one a row.
  for (let r = 0; r < Math.min(ROWS, Math.max(1, rowsTotal)); r++) {
    const ry = gy + r * ch - 3.5;
    ctx.strokeStyle = NIGHT.gold;
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(rx - 2, ry);
    ctx.lineTo(rx + COLS * cw - 1, ry);
    ctx.stroke();
    for (const ex of [rx - 2, rx + COLS * cw - 1]) {
      ctx.beginPath();
      ctx.arc(ex, ry, 1.5, 0, Math.PI * 2);
      ctx.fillStyle = NIGHT.gold;
      ctx.fill();
    }
  }
  list.slice(win.scroll * COLS, (win.scroll + ROWS) * COLS).forEach((id, i) => {
    const def = ITEMS[id];
    const x = rx + (i % COLS) * cw;
    const y = gy + Math.floor(i / COLS) * ch;
    const on = trying?.id === id;
    const hot = hover(ui, x, y, cw - 3, ch - 3);
    const owned = char.outfit?.[slot]?.id === id || char.inventory.cash.some((e) => e.id === id);
    const kept = !owned && closet.has(id);
    // Its hook on the row's rail, and the felt pocket hanging from it.
    ctx.strokeStyle = NIGHT.gold2;
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.arc(x + cw / 2 - 1.5, y - 1.2, 2, Math.PI, Math.PI * 2.2);
    ctx.stroke();
    const lift = on ? -1.5 : hot ? -0.8 : 0;
    ctx.save();
    ctx.shadowColor = NIGHT.shade;
    ctx.shadowBlur = on || hot ? 6 : 3;
    ctx.shadowOffsetY = 2;
    rr(ctx, x, y + 1 + lift, cw - 3, ch - 4, 6);
    ctx.fillStyle = on ? '#4a3f96' : hot ? '#3a3180' : NIGHT.felt;
    ctx.fill();
    ctx.restore();
    rr(ctx, x, y + 1 + lift, cw - 3, ch - 4, 6);
    ctx.strokeStyle = on ? NIGHT.pink : NIGHT.seam;
    ctx.lineWidth = on ? 1.2 : 0.8;
    ctx.stroke();
    stitch(ctx, x + 1.6, y + 2.6 + lift, cw - 6.2, ch - 7.2, 4.5, on ? NIGHT.pink : 'rgba(255,215,122,0.25)', 0.6);
    drawItemIcon(ctx, id, x + cw / 2 - 13.5, y + 2 + lift, 1.5, on ? trying.variant : null);
    const price = kept ? 'Free' : `${cashPrice(def, on ? trying.variant : null).toLocaleString()}`;
    const pw = TW(ctx, price, { size: 6 }) + 12;
    tag(ctx, x + (cw - 3) / 2 - pw / 2, y + ch - 13 + lift, pw, 9.5, kept ? '#efe8ff' : '#ffe6f2', kept ? '#7a5ad8' : PINK);
    T(ctx, price, x + (cw - 3) / 2 + 2, y + ch - 6 + lift, { size: 6, color: kept ? '#7a5ad8' : PINK, align: 'center' });
    if (kept || owned) {
      ctx.beginPath();
      ctx.arc(x + 7, y + 7 + lift, 4.4, 0, Math.PI * 2);
      ctx.fillStyle = owned ? '#46b27a' : '#9a7ae0';
      ctx.fill();
      if (owned) T(ctx, '✓', x + 7, y + 9.4 + lift, { size: 6, wt: 900, color: '#ffffff', align: 'center' });
      else icon(ctx, 'hanger', x + 7, y + 7 + lift, 5.5, '#ffffff');
    }
    if (hot) tooltip(ui, [...itemTooltip(char, id, on && trying.variant ? { id, variant: trying.variant } : null), ...(kept ? [{ text: "In your world's wardrobe: free for this hero", size: 7, bold: true, color: '#7a5ad8' }] : []), { text: on ? 'Trying it on' : 'Click to try on', size: 7, color: COLORS.muted }]);
    if (clicked(ui, x, y, cw - 3, ch - 3)) win.tryOn = { ...win.tryOn, [slot]: on ? undefined : { id, variant: null } };
  });
  if (win.tryOn[slot] === undefined) delete win.tryOn[slot];
  if (!list.length) T(ctx, 'Nothing in this style for this slot yet.', rx + (COLS * cw) / 2, gy + 50, { size: 7, align: 'center', color: NIGHT.mute });
  if (rowsTotal > ROWS) T(ctx, `rows ${win.scroll + 1}-${Math.min(rowsTotal, win.scroll + ROWS)} of ${rowsTotal}  \u00b7  scroll`, rx + COLS * cw - 4, gy + ROWS * ch + 3, { size: 5.6, align: 'right', color: NIGHT.mute });

  // The piece being tried on: its colors, its price, and buying it.
  const by = win.y + H - 52;
  // The receipt: cream paper with a torn, zigzag top edge.
  const rw = COLS * cw - 3;
  ctx.save();
  ctx.shadowColor = NIGHT.shade;
  ctx.shadowBlur = 5;
  ctx.shadowOffsetY = 2;
  ctx.beginPath();
  ctx.moveTo(rx, by + 3);
  for (let zx = 0; zx <= rw; zx += 6) ctx.lineTo(rx + zx, by + ((zx / 6) % 2 ? 0 : 3));
  ctx.lineTo(rx + rw, by + 3);
  ctx.lineTo(rx + rw, by + 44);
  ctx.lineTo(rx, by + 44);
  ctx.closePath();
  ctx.fillStyle = NIGHT.paper;
  ctx.fill();
  ctx.restore();
  const pick = win.tryOn[slot];
  if (!pick) {
    T(ctx, 'Click a piece to try it on.', rx + rw / 2, by + 27, serif(8, NIGHT.inkMute, { align: 'center' }));
    return;
  }
  const def = ITEMS[pick.id];
  T(ctx, itemName({ id: pick.id, variant: pick.variant }), rx + 8, by + 15, serif(8.5, PINK, { max: rw - 112 }));
  const variants = variantsFor(def);
  if (variants) {
    [null, ...Object.keys(variants)].forEach((k, i) => {
      const cx = rx + 13 + i * 13;
      const cy = by + 29;
      const sel = (pick.variant ?? null) === k;
      const hot = hover(ui, cx - 5.5, cy - 5.5, 11, 11);
      ctx.fillStyle = sel ? NIGHT.ink : hot ? '#b9a2d6' : 'rgba(58,47,110,0.25)';
      ctx.beginPath();
      ctx.arc(cx, cy, sel ? 5.4 : 4.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = k ? variants[k].main : def.color;
      ctx.beginPath();
      ctx.arc(cx, cy, sel ? 4 : 3.6, 0, Math.PI * 2);
      ctx.fill();
      if (hot) tooltip(ui, [{ text: k ? variants[k].name : 'Standard', bold: true }]);
      if (clicked(ui, cx - 5.5, cy - 5.5, 11, 11)) win.tryOn = { ...win.tryOn, [slot]: { id: pick.id, variant: k } };
    });
  } else T(ctx, 'One look only.', rx + 8, by + 31, { size: 6.5, color: NIGHT.inkMute });
  // A look another hero in this world already owns is in the world's wardrobe: free to take.
  const kept = closet.has(pick.id);
  const cost = kept ? 0 : cashPrice(def, pick.variant);
  const afford = (char.cash ?? 0) >= cost;
  icon(ctx, kept ? 'hanger' : 'star', rx + COLS * cw - 98, by + 14, 8, kept ? '#7a5ad8' : '#ff6fae');
  T(ctx, kept ? 'In your wardrobe' : `${cost.toLocaleString()} Cash`, rx + COLS * cw - 91, by + 17, serif(8, kept ? '#7a5ad8' : afford ? PINK : COLORS.bad, { max: 84 }));
  if (button(ui, rx + COLS * cw - 100, by + 23, 92, 17, kept ? 'Take & Wear' : 'Buy & Wear', { primary: true, enabled: afford, size: 8 })) {
    const inst = makeCash(pick.id, pick.variant);
    if (!addItem(char.inventory, inst)) world.log('Your Cash tab is full.', '#ffb3c6');
    else {
      char.cash -= cost;
      wearOutfit(char, char.inventory.cash.indexOf(inst));
      delete win.tryOn[slot];
      if (wardrobe && !kept) wardrobe.push(pick.id);
      world.log(kept ? `Took ${itemName(inst)} from the wardrobe. You're wearing it now.` : `Bought ${itemName(inst)}! You're wearing it now.`, '#ff8fc1');
      world.fx.push({ kind: 'buff', x: world.body.x, y: world.body.y, t: 0, dur: 0.8, color: '#ff8fc1' });
      sparkle(ctx, mcx, mcy, 8, '#ff8fc1');
    }
  }
}
