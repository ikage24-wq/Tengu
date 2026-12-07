// An NPC's shop, opened from their dialog: Buy and Sell tabs, a list on the left and the picked
// item in full on the right, like the Bag. Drawn on the shopkeeper's own page (ui/ownerpage.js).
//
// The list shows each item in its cell with its name, what it is, its price, and how many you
// already have. The detail pane tries gear on your hero, compares its stats with what you wear,
// lets you pick a color before buying, and sets how many with a stepper (or the wheel), showing
// the total before you pay. Gold changes float off the gold pill. Double-clicking a row buys or
// sells one at once; Shift makes that ten.

import { NPCS, shopStock } from '../data/npcs.js';
import { ITEMS, RARITIES } from '../data/items.js';
import { addItem, removeItem, countItem, TAB_SIZE, STACK_MAX } from '../core/inventory.js';
import { makeEquip, itemName, itemColors } from '../core/items.js';
import { equipBlocker, wornGear } from '../core/character.js';
import { shade } from '../render/pixel.js';
import { drawHero } from '../render/hero.js';
import { COLORS, hover, clicked, tooltip } from './kit.js';
import { T, TW, rr, coin } from './night.js';
import { ownerFrame, herOwn, ownButton, ownTabs, ownTabsWidth, ownCup, ownCard, ownWrap, ownFont } from './ownerpage.js';
import { motif } from './talkskin.js';
import { itemTooltip, sellPrice } from './tooltips.js';
import { questsWanting } from '../core/quests.js';
import { knownRecipes } from './cooking.js';
import { compareStats, STAT_SHORT, chipText, chipDiff } from './bag.js';

const W = 396;
const H = 250;
const LIST_W = 220;
const ROW = 24;
const GREEN = '#2f9f58';
const SLOT_NAMES = { hat: 'Hat', top: 'Top', bottom: 'Bottom', shoes: 'Shoes', weapon: 'Weapon', gloves: 'Gloves', cape: 'Cape', earring: 'Earring', ring: 'Ring', charm: 'Charm' };

// A variant's color, darkened enough to read on the pale window.
function lum(hex) {
  const n = parseInt(hex.slice(1), 16);
  return (0.3 * ((n >> 16) & 255) + 0.59 * ((n >> 8) & 255) + 0.11 * (n & 255)) / 255;
}
const readable = (c) => shade(c, lum(c) > 0.75 ? -45 : -8);

// A shop piece, for its stats and tooltip before you buy it (stats as sold).
const previews = new Map();
function makePreview(id) {
  if (!previews.has(id)) previews.set(id, makeEquip(id));
  return previews.get(id);
}

// What one costs to buy, and what one sells for.
// (A shopkeeper can set her own prices: Kinako, data/npcs.js `prices`.)
const unitCost = (def) => buyer?.prices?.[def.id] ?? def.price;
// Mister Brine (Lantern Lagoon) pays more for fish (`fishBonus`); everyone else the usual price.
let buyer = null;
const fishCut = (id) => (buyer?.fishBonus && ITEMS[id]?.fish ? buyer.fishBonus : 1);
// (Kinako pays her own prices for the Garden's crops and sweets: data/npcs.js `buys`, `buysSweets`.)
const unitGain = (def, e) => buyer?.buys?.[e.id] ?? (buyer?.buysSweets && ITEMS[e.id]?.mochiSweet ? buyer.buysSweets : Math.round(sellPrice(e.id, e.inst) * fishCut(e.id)));

const kindOf = (def) => {
  if (def.type === 'equip') return def.slot === 'weapon' ? def.weaponType[0].toUpperCase() + def.weaponType.slice(1) : SLOT_NAMES[def.slot];
  return def.type === 'use' ? 'Consumable' : 'Material';
};

// The rows of a tab. Buying: the shop's stock in a category. Selling: your bag tab, with
// stackables gathered into one row per item.
function entriesOf(npc, char, dlg) {
  if (dlg.tab === 0) {
    const kind = (id) => (ITEMS[id].type !== 'equip' ? 3 : ITEMS[id].slot === 'weapon' ? 2 : 1);
    // (Kinako's secret stall, after dark: its own stock.)
    const stock = dlg.secret ? npc.secretShop ?? [] : shopStock(npc, char);
    return stock.filter((id) => !dlg.buyTab || kind(id) === dlg.buyTab).map((id) => ({ id, key: `b:${id}` }));
  }
  const tab = ['equip', 'use', 'etc'][dlg.sellTab ?? 0];
  const out = [];
  char.inventory[tab].forEach((e, index) => {
    // Quest items stay with you (and the Mochi Garden's own pieces, `keep`).
    if (ITEMS[e.id].quest || ITEMS[e.id].keep) return;
    if (tab === 'equip') out.push({ id: e.id, inst: e, index, tab, key: `u${e.uid}` });
    else {
      const have = out.find((o) => o.id === e.id);
      if (have) have.qty += e.qty;
      else out.push({ id: e.id, qty: e.qty, tab, key: `i:${e.id}` });
    }
  });
  return out;
}

export function shopWindow(ui, state, world) {
  const dlg = state.npc;
  const npc = NPCS[dlg.id];
  buyer = npc;
  const win = state.windows.npc;
  // The shop is bigger than the talk box it opens from, so it starts centred above the HUD.
  if (!dlg.placedShop) {
    win.x = Math.round((640 - W) / 2);
    win.y = Math.max(20, 326 - H - 8);
    dlg.placedShop = true;
  }
  // (The sell crate on your island's beach, world/home.js: selling only, at the shops' prices.)
  // The shop is drawn on its keeper's own page (ui/ownerpage.js): Pip's ledger, Kinako's stall...
  const title = dlg.crate ? 'Sell Crate' : dlg.secret ? 'Secret Stall' : `${npc.name}'s Shop`;
  // (Her own sell crate is a board of hers, her face on it.)
  const page = ownerFrame(ui, win, dlg.crate ? herOwn(world) : npc, W, H, title, world, { sub: dlg.secret ? 'after dark' : null });
  if (!page) {
    state.npc = null;
    return;
  }
  if (dlg.crate) dlg.tab = 1;
  const { ctx } = ui;
  const th = page.th;
  const char = world.char;
  const shift = ui.input.held.has('ShiftLeft') || ui.input.held.has('ShiftRight');
  const was = `${dlg.tab}|${dlg.sellTab}|${dlg.buyTab}`;
  const ty = win.y + 30;
  if (dlg.crate) ownTabs(ui, page, win.x + 12, ty, ['Sell'], 0);
  else dlg.tab = ownTabs(ui, page, win.x + 12, ty, ['Buy', 'Sell'], dlg.tab ?? 0);
  const kinds = dlg.tab === 0 ? ['All', 'Gear', 'Arms', 'Other'] : ['Equip', 'Use', 'Etc'];
  const kx = win.x + 12 + LIST_W - ownTabsWidth(ctx, page, kinds, { pad: 6 });
  if (dlg.tab === 0) dlg.buyTab = ownTabs(ui, page, kx, ty, kinds, dlg.buyTab ?? 0, { pad: 6 });
  else dlg.sellTab = ownTabs(ui, page, kx, ty, kinds, dlg.sellTab ?? 0, { pad: 6 });
  // A fine rule under the tabs, in their colour.
  ctx.strokeStyle = th.dark;
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(win.x + 10, ty + 14);
  ctx.lineTo(win.x + 12 + LIST_W, ty + 14);
  ctx.stroke();
  const entries = entriesOf(npc, char, dlg);
  // A new list starts at the top, with its first row picked.
  if (was !== `${dlg.tab}|${dlg.sellTab}|${dlg.buyTab}`) Object.assign(dlg, { scroll: 0, sel: null, qty: 1 });
  dlg.pick ??= {};
  if (!entries.some((e) => e.key === dlg.sel)) dlg.sel = entries[0]?.key ?? null;
  const picked = entries.find((e) => e.key === dlg.sel) ?? null;

  // ---- The list: entries written on their page ----
  const lx = win.x + 12;
  const ly = win.y + 48;
  const rows = 7;
  dlg.scroll = Math.max(0, dlg.scroll ?? 0);
  if (hover(ui, lx, ly, LIST_W, rows * ROW)) dlg.scroll += ui.mouse.wheel;
  dlg.scroll = Math.min(dlg.scroll, Math.max(0, entries.length - rows));
  const sb = entries.length > rows;
  const rw = LIST_W - (sb ? 6 : 0);
  entries.slice(dlg.scroll, dlg.scroll + rows).forEach((e, i) => {
    const y = ly + i * ROW;
    if (listRow(ui, world, dlg, e, lx, y, rw, page)) {
      const again = state.lastClick?.key === `shop:${e.key}` && world.now - state.lastClick.at < 0.4;
      if (dlg.sel !== e.key) dlg.qty = 1;
      dlg.sel = e.key;
      state.lastClick = { key: `shop:${e.key}`, at: world.now };
      // Double-click: buy or sell one at once (ten with Shift).
      if (ui.mouse.double || again) trade(world, dlg, e, shift ? 10 : 1);
    }
  });
  if (sb) {
    const trackH = rows * ROW - 3;
    rr(ctx, lx + LIST_W - 3, ly, 3, trackH, 1.5);
    ctx.fillStyle = th.light;
    ctx.fill();
    rr(ctx, lx + LIST_W - 3, ly + (trackH * dlg.scroll) / entries.length, 3, (trackH * rows) / entries.length, 1.5);
    ctx.fillStyle = th.dark;
    ctx.fill();
  }
  if (!entries.length) {
    motif(ctx, page.skin.motif, lx + LIST_W / 2, ly + 58, 7, page.skin, world.now);
    T(ctx, dlg.tab === 0 ? 'Nothing for you here yet.' : 'Nothing in this tab to sell.', lx + LIST_W / 2, ly + 84, ownFont(page.skin, 8.5, { color: th.dark, align: 'center' }));
  }

  // ---- The picked item ----
  const dx = lx + LIST_W + 8;
  details(ui, world, dlg, picked, dx, win.y + 28, win.x + W - 12 - dx, rows * ROW + 22, page, shift);

  // ---- Footer: your gold (changes float off it), bag room, and Back ----
  const fy = win.y + H - 24;
  coin(ctx, lx + 5, fy + 8, 4);
  const gw = T(ctx, char.gold.toLocaleString(), lx + 13, fy + 11.5, ownFont(page.skin, 9.5, { color: th.ink }));
  const f = dlg.flash;
  if (f && world.now - f.at < 0.9) {
    const k = (world.now - f.at) / 0.9;
    ctx.globalAlpha = 1 - k * k;
    T(ctx, f.text, lx + 13 + gw, fy - 1 - k * 12, { size: 8, wt: 900, align: 'right', color: f.color, stroke: '#ffffff', sw: 2 });
    ctx.globalAlpha = 1;
  }
  const bagTab = picked ? ITEMS[picked.id].type : ['equip', 'use', 'etc'][dlg.sellTab ?? 0];
  const used = char.inventory[bagTab]?.length ?? 0;
  T(ctx, `Bag (${bagTab[0].toUpperCase() + bagTab.slice(1)}) ${used}/${TAB_SIZE}`, lx + 22 + gw, fy + 11.5, ownFont(page.skin, 6.5, { body: true, color: used >= TAB_SIZE ? COLORS.bad : th.dark }));
  // Selling: everything that's only worth gold, in one go.
  if (dlg.tab === 1) {
    const junk = junkOf(char);
    const gain = junk.reduce((n, o) => n + o.gain, 0);
    const jx = win.x + W - 140;
    if (ownButton(ui, page, jx, fy, 70, 16, 'Sell junk', { size: 7.5, primary: gain > 0, enabled: gain > 0 })) {
      const got = sellJunk(char);
      dlg.flash = { at: world.now, text: `+${got.toLocaleString()}g`, color: GREEN };
      world.log(`Sold ${junk.reduce((n, o) => n + o.qty, 0)} monster drops for ${got.toLocaleString()} gold.`, '#ffe36b');
    }
    if (hover(ui, jx, fy, 70, 16)) {
      tooltip(ui, gain ? [{ text: `Sell for ${gain.toLocaleString()} gold`, bold: true }, ...junk.slice(0, 8).map((o) => ({ text: `${ITEMS[o.id].name} x${o.qty}`, size: 7 })), ...(junk.length > 8 ? [{ text: `and ${junk.length - 8} more`, size: 7, color: COLORS.muted }] : []), { text: 'Keeps what your quests and recipes need.', size: 7, color: COLORS.muted }]
        : [{ text: 'No junk to sell', bold: true }, { text: 'Monster drops your quests and recipes need are kept.', size: 7, color: COLORS.muted }]);
    }
  } else T(ctx, ui.input?.touch ? 'Double-tap: buy or sell one' : 'Double-click: buy or sell one · Shift: 10', win.x + W - 72, fy + 11.5, ownFont(page.skin, 6, { body: true, color: th.dark, align: 'right' }));
  if (ownButton(ui, page, win.x + W - 64, fy, 52, 16, dlg.crate ? 'Close' : 'Back', { size: 8 })) {
    if (dlg.crate) state.npc = null;
    else dlg.mode = null;
  }
}

// Junk: monster drops in your bag that no quest you're on wants and no recipe you know uses.
// [{ id, qty, gain }] (what each stack sells for).
export function junkOf(char) {
  const cooking = new Set(knownRecipes(char).flatMap((d) => Object.keys(d.needs)));
  const out = [];
  for (const e of char.inventory.etc) {
    if (!ITEMS[e.id].loot || cooking.has(e.id) || questsWanting(char, e.id).length) continue;
    const have = out.find((o) => o.id === e.id);
    if (have) have.qty += e.qty;
    else out.push({ id: e.id, qty: e.qty });
  }
  for (const o of out) o.gain = sellPrice(o.id) * o.qty;
  return out;
}

// Sells all the junk at once. Returns the gold it made.
export function sellJunk(char) {
  let gold = 0;
  for (const o of junkOf(char)) {
    removeItem(char.inventory, o.id, o.qty);
    gold += o.gain;
  }
  char.gold += gold;
  return gold;
}

// One row, written on their page: the item in a little cup, its name (in its colour), what it is, how many you
// have, and its price after a dotted leader. The picked row wears a swipe of highlighter in their colour.
function listRow(ui, world, dlg, e, x, y, w, page) {
  const { ctx } = ui;
  const { th, skin } = page;
  const char = world.char;
  const def = ITEMS[e.id];
  const on = dlg.sel === e.key;
  const hot = hover(ui, x, y, w, ROW - 2);
  const variant = e.inst?.variant ?? null;
  const shown = e.inst ?? { id: e.id, variant };
  const rare = e.inst?.rarity ? RARITIES[e.inst.rarity].color : null;
  if (on || hot) {
    // (A highlighter swipe: a soft, slightly wavy band, never a box.)
    ctx.save();
    ctx.globalAlpha = on ? 0.55 : 0.25;
    ctx.fillStyle = th.main;
    ctx.beginPath();
    ctx.moveTo(x + 22, y + 2.5);
    ctx.quadraticCurveTo(x + w / 2, y + 1, x + w - 1, y + 3);
    ctx.lineTo(x + w - 2, y + ROW - 4);
    ctx.quadraticCurveTo(x + w / 2, y + ROW - 2, x + 22, y + ROW - 3.5);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  ownCup(ctx, page, x, y + 1, 20, { id: e.id, variant, rarity: e.inst?.rarity }, { on, hot });
  const color = rare ?? (variant ? readable(itemColors(shown).main) : th.ink);
  const priceW = 50;
  const nw = T(ctx, itemName(shown), x + 25, y + 9.5, ownFont(skin, 8, { body: true, color, max: w - priceW - 30 }));
  // What it is, and whether you can use it.
  let sub = kindOf(def);
  let subColor = th.dark;
  if (def.type === 'equip') {
    if (def.reqLevel) sub += ` · Lv ${def.reqLevel}`;
    if (char.level < def.reqLevel) subColor = COLORS.bad;
  }
  const have = dlg.tab === 0 && def.type !== 'equip' ? countItem(char.inventory, e.id) : e.qty;
  if (have && def.type !== 'equip') sub += dlg.tab === 0 ? ` · have ${have}` : ` · x${have}`;
  T(ctx, sub, x + 25, y + 18, { size: 6.2, wt: 700, color: subColor, alpha: 0.9, max: w - priceW - 30 });
  // The price: what one costs (or sells for); red when you can't afford it. A dotted leader runs to it.
  const price = dlg.tab === 0 ? unitCost(def, variant) : unitGain(def, e);
  const afford = dlg.tab === 1 || char.gold >= price;
  const pw = T(ctx, price.toLocaleString(), x + w - 4, y + 13, ownFont(skin, 8, { color: afford ? th.ink : COLORS.bad, align: 'right' }));
  coin(ctx, x + w - 10 - pw, y + 10, 2.8);
  ctx.strokeStyle = th.main;
  ctx.lineWidth = 0.8;
  ctx.setLineDash([0.8, 2]);
  ctx.beginPath();
  ctx.moveTo(Math.min(x + 28 + nw, x + w - priceW - 2), y + 11);
  ctx.lineTo(x + w - 16 - pw, y + 11);
  ctx.stroke();
  ctx.setLineDash([]);
  if (hot) tooltip(ui, itemTooltip(char, e.id, e.inst ?? null));
  return clicked(ui, x, y, w, ROW - 2);
}

// How many of the picked item the stepper can go up to.
function maxQty(char, dlg, e, def, variant) {
  if (def.type === 'equip') return 1;
  if (dlg.tab === 1) return e.qty;
  const each = unitCost(def, variant);
  return Math.max(1, Math.min(STACK_MAX, Math.floor(char.gold / Math.max(1, each))));
}

// Buys or sells `qty` of an entry. Returns true when it went through.
function trade(world, dlg, e, qty) {
  const char = world.char;
  const def = ITEMS[e.id];
  const variant = e.inst?.variant ?? null;
  qty = Math.max(1, Math.min(qty, maxQty(char, dlg, e, def, variant)));
  if (dlg.tab === 0) {
    const cost = unitCost(def, variant) * qty;
    if (char.gold < cost) {
      world.log('Not enough gold.', '#ffb3c6');
      return false;
    }
    const item = def.type === 'equip' ? makeEquip(e.id) : e.id;
    // Stars come by the full set; addItem splits them into sets.
    if (!addItem(char.inventory, item, def.type === 'equip' ? 1 : qty)) {
      world.log('Your bag is full.', '#ffb3c6');
      return false;
    }
    char.gold -= cost;
    dlg.flash = { at: world.now, text: `-${cost.toLocaleString()}g`, color: COLORS.bad };
    world.log(`Bought ${itemName(def.type === 'equip' ? item : e.id)}${qty > 1 ? ` x${qty}` : ''}.`, itemColors(def.type === 'equip' ? item : { id: e.id }).main);
    return true;
  }
  let gain;
  if (e.inst) {
    char.inventory.equip.splice(char.inventory.equip.indexOf(e.inst), 1);
    gain = sellPrice(e.id, e.inst);
  } else {
    removeItem(char.inventory, e.id, qty);
    gain = unitGain(ITEMS[e.id], e) * qty;
  }
  char.gold += gain;
  dlg.flash = { at: world.now, text: `+${gain.toLocaleString()}g`, color: GREEN };
  world.log(`Sold ${itemName(e.inst ?? e.id)}${qty > 1 ? ` x${qty}` : ''} for ${gain.toLocaleString()} gold.`, COLORS.gold);
  dlg.qty = 1;
  return true;
}

// The picked item in full, on a card pinned to their page: its cup, name and kind; gear tried on your hero in a
// little oval looking-glass with its stats against yours; otherwise what it does. Then how many, the total, and
// Buy/Sell.
function details(ui, world, dlg, e, x, y, w, h, page, shift) {
  const { ctx } = ui;
  const { th, skin } = page;
  const char = world.char;
  ownCard(ctx, page, x, y, w, h);
  if (!e) return;
  const def = ITEMS[e.id];
  const variant = e.inst?.variant ?? null;
  const shown = e.inst ?? (def.type === 'equip' ? makePreview(e.id) : { id: e.id, variant });
  const rare = e.inst?.rarity ? RARITIES[e.inst.rarity].color : null;
  ownCup(ctx, page, x + 6, y + 6, 36, { id: e.id, variant, rarity: e.inst?.rarity }, { on: true, scale: 2 });
  const tx = x + 47;
  const tw = w - 53;
  const color = rare ?? (variant ? readable(itemColors(shown).main) : th.ink);
  const name = itemName(e.inst ?? { id: e.id, variant });
  const nf = ownFont(skin, 9, { color });
  let ny;
  if (TW(ctx, name, nf) > tw) {
    // Two lines, split at the word nearest the middle.
    const words = name.split(' ');
    let cut = 1;
    for (let k = 1; k < words.length; k++) if (TW(ctx, words.slice(0, k).join(' '), nf) <= tw) cut = k;
    T(ctx, words.slice(0, cut).join(' '), tx, y + 15, { ...nf, max: tw });
    T(ctx, words.slice(cut).join(' '), tx, y + 25, { ...nf, max: tw });
    ny = y + 35;
  } else {
    T(ctx, name, tx, y + 17, nf);
    ny = y + 27;
  }
  const why = def.type === 'equip' ? equipBlocker(char, shown) : null;
  T(ctx, why ? `Can't use: ${why}` : `${kindOf(def)}${def.reqLevel ? ` · Lv ${def.reqLevel}` : ''}`, tx, ny, { size: 6.5, wt: why ? 900 : 700, color: why ? COLORS.bad : th.dark, max: tw });

  let cy = y + 48;
  if (def.type === 'equip') {
    // Your hero wearing it, in a little oval looking-glass, and its stats against what you wear.
    const gx = x + 26;
    const gy = cy + 26;
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(gx, gy, 19, 26, 0, 0, 7);
    ctx.fillStyle = th.light;
    ctx.fill();
    ctx.clip();
    const glow = ctx.createRadialGradient(gx - 6, gy - 10, 2, gx, gy, 26);
    glow.addColorStop(0, 'rgba(255,255,255,0.9)');
    glow.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(gx - 20, gy - 27, 40, 54);
    drawHero(ctx, char.appearance, wornGear({ ...char, equipment: { ...char.equipment, [def.slot]: shown } }), gx, gy + 22, { pose: 'idle', time: world.now, scale: 0.85 });
    ctx.restore();
    ctx.beginPath();
    ctx.ellipse(gx, gy, 19, 26, 0, 0, 7);
    ctx.strokeStyle = th.dark;
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.strokeStyle = th.main;
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.ellipse(gx, gy, 21, 28, 0, 0, 7);
    ctx.stroke();
    let sx = x + 51;
    let sy = cy + 8;
    for (const [k, v, d] of compareStats(char, shown)) {
      const s = `${STAT_SHORT[k]} ${chipText(k, v)}`;
      const ds = Math.abs(d) > 1e-9 ? ` ${chipDiff(k, d)}` : '';
      const sw = TW(ctx, s, { size: 6.5, wt: 800 });
      const cw = sw + (ds ? TW(ctx, ds, { size: 6.5, wt: 900 }) : 0) + 7;
      if (sx + cw > x + w - 5) {
        sx = x + 51;
        sy += 11;
        if (sy > cy + 50) break;
      }
      rr(ctx, sx, sy - 7, cw, 9.5, 4.75);
      ctx.fillStyle = d > 0 ? '#e3f8ea' : d < 0 ? '#ffe6ec' : th.light;
      ctx.fill();
      T(ctx, s, sx + 3.5, sy, { size: 6.5, wt: 800, color: th.ink });
      if (ds) T(ctx, ds, sx + 3.5 + sw, sy, { size: 6.5, wt: 900, color: d > 0 ? GREEN : COLORS.bad });
      sx += cw + 2.5;
    }
    if (!char.equipment[def.slot]) T(ctx, `Nothing worn as ${SLOT_NAMES[def.slot].toLowerCase()}`, x + 51, cy + 50, { size: 6, wt: 700, color: th.dark });
    cy += 58;
  } else {
    cy = ownWrap(ctx, page, def.desc ?? '', x + 7, cy + 2, w - 14, { size: 7.5, lh: 9.5 }) - 4;
    const have = countItem(char.inventory, e.id);
    T(ctx, have ? `You have ${have}` : "You don't have any", x + 7, cy + 6, { size: 6.5, wt: 800, color: th.dark });
    cy += 12;
  }

  // How many, and the total.
  const max = maxQty(char, dlg, e, def, variant);
  dlg.qty = Math.max(1, Math.min(max, dlg.qty ?? 1));
  const by = y + h - 22;
  if (max > 1) {
    const sy = by - 21;
    const step = shift ? 10 : 1;
    if (ownButton(ui, page, x + 6, sy, 16, 15, '−', { size: 9 })) dlg.qty -= step;
    rr(ctx, x + 25, sy, 34, 13, 6.5);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.strokeStyle = th.main;
    ctx.lineWidth = 1;
    ctx.stroke();
    T(ctx, `${dlg.qty}`, x + 42, sy + 9.5, ownFont(skin, 8.5, { color: th.ink, align: 'center' }));
    if (hover(ui, x + 25, sy, 34, 13)) dlg.qty -= ui.mouse.wheel;
    if (ownButton(ui, page, x + 62, sy, 16, 15, '+', { size: 9 })) dlg.qty += step;
    // (Ten at a time with a tap, for a phone with no Shift key.)
    if (ownButton(ui, page, x + 81, sy, 24, 15, '+10', { size: 6.5 })) dlg.qty += 10;
    if (ownButton(ui, page, x + 108, sy, 26, 15, 'Max', { size: 6.5 })) dlg.qty = max;
    dlg.qty = Math.max(1, Math.min(max, dlg.qty));
  }
  const each = dlg.tab === 0 ? unitCost(def, variant) : unitGain(def, e);
  const total = each * dlg.qty;
  const afford = dlg.tab === 1 || char.gold >= total;
  T(ctx, dlg.tab === 0 ? 'Total' : 'You get', x + 7, by + 5, { size: 6.5, wt: 800, color: th.dark });
  coin(ctx, x + 10.5, by + 12.5, 3.2);
  T(ctx, total.toLocaleString(), x + 17, by + 15.5, ownFont(skin, 10, { color: afford ? th.ink : COLORS.bad }));
  const label = dlg.tab === 0 ? 'Buy' : 'Sell';
  if (ownButton(ui, page, x + w - 54, by, 48, 17, label, { enabled: afford, primary: true, size: 8.5 })) trade(world, dlg, e, dlg.qty);
}
