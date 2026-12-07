// The Bag window (I): your equipment on the left and your items on the right.
//
// Left: the hero in a well with the eight gear slots around them (or the outfit pieces worn over
// the gear, on the Outfit tab), and under them your totals. Hovering, picking or dragging a piece
// in the bag tries it on the hero, lights the slot it goes in, and shows how each total would
// change.
// Right: the item tabs and Sort, a grid of item cells (shared with every other item list through
// kit.js `itemSlot`), how full the tab is, and a detail strip for the hovered or picked item: a
// big icon, what it is, its stats against what you're wearing (or what it does, which hotkey it's
// on, which quest wants it), and what you can do with it.
// Footer: gold, Cash, and a bin to throw things away (it always asks first).
//
// Items drag: onto a cell to move or merge, onto the hero to wear, onto a hotkey to bind a
// potion, onto the bin to throw away; gear dragged off the hero into the grid comes off. A press
// arms the drag and it only starts once the mouse moves, so clicks and double-clicks still work.

import { ITEMS, RARITIES, ELEMENT_NAMES, variantsFor } from '../data/items.js';
import { equipFromBag, unequip, equipBlocker, wearOutfit, removeOutfit, wornGear, stats } from '../core/character.js';
import { itemName, gearBonus } from '../core/items.js';
import { STATS, statText } from '../data/gearstats.js';
import { openKit } from './bedtime.js';
import { sortTab, moveItem, TAB_SIZE } from '../core/inventory.js';
import { questsWanting } from '../core/quests.js';
import { useItem, dropItem as dropOnGround } from '../world/world.js';
import { drawHero } from '../render/hero.js';
import { drawItemIcon } from '../render/icons.js';
import { COLORS, THEMES, windowFrame, button, tabs, text, box, bar, hover, clicked, tooltip, wrap, well, icon, sparkle, itemSlot, itemShadow, fit, textFont } from './kit.js';
import { itemTooltip, sellPrice } from './tooltips.js';
import { equipTool, toolEquipped } from '../core/crafting.js';
import { hotkeyAt } from './hud.js';
import { NIGHT, TIER, T, TW, serif, tag, felt, stitch, stars, twinkle, rangeBar, rr as nrr } from './night.js';
import { plainOf, linesOf, snore, SNORES } from '../core/items.js';
import { TIERS, statName } from '../data/gearstats.js';

const W = 392;
const H = 268;
const CELL = 31;
const SLOT = 21;
const TAB_KEYS = ['equip', 'use', 'etc', 'cash'];
const TAB_NAMES = ['Equip', 'Use', 'Etc', 'Cash'];
const SLOT_NAMES = { hat: 'Hat', face: 'Face', top: 'Top', bottom: 'Bottom', shoes: 'Shoes', weapon: 'Weapon', gloves: 'Gloves', cape: 'Cape', earring: 'Earring', ring: 'Ring', charm: 'Charm' };
const GREEN = '#2f9f58';
const MINT = THEMES.mint;
const LAV = THEMES.lavender;

// The paper doll: four slots down each side of the hero.
// (A fifth down each side: the bench-made ring and charm, data/crafting.js.)
const LEFT = ['hat', 'top', 'bottom', 'shoes', 'ring'];
// The outfit doll has a face slot too (glasses, masks), under the hat.
const OUTFIT_LEFT = ['hat', 'face', 'top', 'bottom', 'shoes'];
const RIGHT = ['weapon', 'gloves', 'cape', 'earring', 'charm'];

// What an empty slot shows, greyed.
const SLOT_GHOST = { hat: 'hat_0', face: 'look_casual_glasses_face', top: 'top_0', bottom: 'bottom_0', shoes: 'shoes_0', weapon: 'sword_0', gloves: 'gloves_0', cape: 'cape_0', earring: 'ear_5', ring: 'ring_copper', charm: 'charm_oak' };

// Short stat names for the compare chips, in the order they show.
// (The rules remake, 2026-12-07: every number a piece gives, its plain ones, its enhancement and its
// woken lines, core/items.js gearBonus.)
export const STAT_SHORT = {
  watk: 'ATK', watkPct: 'ATK', critRate: 'CRIT', critDamage: 'C.DMG', attackSpeed: 'A.SPD', skillHaste: 'HASTE', wdef: 'GUARD', wdefPct: 'GUARD', hp: 'LIFE', maxHpPct: 'LIFE',
  mp: 'MANA', maxMpPct: 'MANA', speed: 'MOVE', bossDamage: 'BOSS', pierce: 'PIERCE', combo: 'COMBO', counter: 'COUNTER', juggle: 'JUGGLE', lifeOnHit: 'LEECH', healBoost: 'HEAL',
  expPct: 'EXP', goldFind: 'GOLD', dropLuck: 'DROPS', tonic: 'TONIC', mpRegen: 'M.REGEN', lootMagnet: 'MAGNET', earlyBird: 'DAY', nightOwl: 'NIGHT', partyCheer: 'CHEER',
};
// (A piece in a shop window has no roll yet: the middle of what it can roll.)
const statsOf = (inst) => (inst ? (inst.stats ? gearBonus(inst) : ITEMS[inst.id].stats ?? {}) : {});
// A number as a chip prints it ("86", "4.2%"), and a change in it ("+6", "-0.5%").
export const chipText = (k, v) => statText(k, v, { sign: false });
export const chipDiff = (k, d) => (STATS[k]?.pct ? `${d > 0 ? '+' : ''}${Math.round(d * 1000) / 10}%` : `${d > 0 ? '+' : ''}${Math.round(d)}`);

// Every stat a piece changes against what's worn in its slot: [key, value, change].
export function compareStats(char, inst) {
  const slot = ITEMS[inst.id].slot;
  const now = statsOf(char.equipment[slot]);
  const next = statsOf(inst);
  const keys = Object.keys(STAT_SHORT).filter((k) => (next[k] ?? 0) || (now[k] ?? 0));
  return keys.map((k) => [k, next[k] ?? 0, (next[k] ?? 0) - (now[k] ?? 0)]);
}

// Better than what's worn in every stat it touches (and worse in none).
const isUpgrade = (char, inst) => {
  const c = compareStats(char, inst);
  return c.some(([, , d]) => d > 0) && !c.some(([, , d]) => d < 0);
};

// The hotkey a Use item is bound to, as its label ("1", "Q"), or null.
const hotkeyOf = (char, id) => {
  const k = Object.entries(char.hotkeys ?? {}).find(([, b]) => b?.item === id)?.[0];
  return k ? k.replace('Key', '').replace('Digit', '') : null;
};

const bagOf = (state) => state.windows.bag;
// A tier's colour, deepened to read on cream paper.
const darkenTier = (t) => ['#6a5f90', '#2f7fc0', '#7a3fd0', '#b06a00'][t] ?? NIGHT.ink;

// A key for "have I seen this": equipment by its own id, stacks by item.
const seenKey = (tab, e) => (e.uid != null ? `u${e.uid}` : `${tab}:${e.id}`);

function allKeys(char) {
  const keys = new Set();
  for (const k of TAB_KEYS) for (const e of char.inventory[k] ?? []) keys.add(seenKey(k, e));
  return keys;
}

export function bagWindow(ui, state, world) {
  const win = state.windows.bag;
  const char = world.char;
  // Whatever was in the bag when it last closed counts as seen (the first time, everything does).
  // The manager only draws open windows, so a gap since the last frame means it was closed.
  if (win.lastDrawn == null || world.now - win.lastDrawn > 0.25 || world.now < win.lastDrawn) {
    win.seen = win.lastKeys ?? allKeys(char);
    win.carry = null;
    win.confirm = null;
    win.dropAsk = null;
  }
  win.lastDrawn = world.now;
  win.lastKeys = allKeys(char);
  if (!windowFrame(ui, win, W, H, 'Bag', { page: 'night' })) return;
  const { ctx } = ui;
  const th = ui.theme;
  const ox = win.x;
  const oy = win.y;
  const m = ui.mouse;
  const t = world.now;

  // ---- Layout (the night look: her satchel's Bag page, on the leather itself) ----
  // Left: her paper doll in moonlight with her gear in felt pockets round her, her numbers under
  // it. Right: the item pockets, how full they are, and the picked piece on a cream luggage tag.
  const lx = ox + 4;
  const lw = 124;
  const rx = ox + 138;
  const rw = W - 142;
  const gx = rx;
  const gy = oy + 40;
  const doll = { x: lx, y: oy + 38, w: lw, h: 142 };
  const bin = { x: lx, y: oy + H - 22, w: 22, h: 17 };
  const cellAt = (x, y) => {
    const c = Math.floor((x - gx) / CELL);
    const r = Math.floor((y - gy) / CELL);
    return c >= 0 && c < 8 && r >= 0 && r < TAB_SIZE / 8 ? r * 8 + c : -1;
  };

  // ---- What the mouse is on, read first so the doll can preview it ----
  const tabWas = win.tab ?? 0;
  const tab = TAB_KEYS[tabWas];
  const list = char.inventory[tab] ?? [];
  const drag = win.carry?.live ? win.carry : null;
  const hotIndex = drag ? -1 : cellAt(m.x, m.y);
  const dragged = drag?.from === 'bag' ? list[drag.index] : null;
  const focusIndex = dragged ? drag.index : list[hotIndex] ? hotIndex : win.sel;
  const focus = list[focusIndex] ?? null;
  const tryOn = focus && (tab === 'equip' || tab === 'cash') ? focus : null;

  // ---- Her purse, on the flap: gold and Cash on two paper tags ----
  if (ui.flap) {
    const f = ui.flap;
    const pw = Math.min(84, (f.w - 4) / 2);
    purse(ui, f.x + f.w - pw * 2 - 4, f.y, pw, char.gold.toLocaleString(), '#9a6a10', 'coin', `${char.gold.toLocaleString()} gold`);
    purse(ui, f.x + f.w - pw, f.y, pw, (char.cash ?? 0).toLocaleString(), '#c0407e', 'cash', `${(char.cash ?? 0).toLocaleString()} Cash`);
  }

  // ---- Equipment (left) ----
  win.view = tabs(ui, lx + 12, oy + 22, ['Gear', 'Outfit'], win.view ?? 0, { w: 46, h: 13 });
  const outfit = win.view === 1;
  // The hero, wearing whatever you're pointing at in the bag.
  let gear = wornGear(char);
  const fits = tryOn && (tab === 'cash' || !equipBlocker(char, tryOn));
  const trial = fits && tab === 'equip' ? { ...char, equipment: { ...char.equipment, [ITEMS[tryOn.id].slot]: tryOn } } : null;
  if (trial) gear = wornGear(trial);
  if (fits && tab === 'cash') gear = wornGear(char, { [ITEMS[tryOn.id].slot]: tryOn });
  const wearable = dragged && (tab === 'equip' || tab === 'cash');
  const overDoll = hover(ui, doll.x, doll.y, doll.w, doll.h);
  moonlight(ctx, doll.x, doll.y, doll.w, doll.h, t, wearable ? (overDoll ? 2 : 1) : 0);
  const cx = lx + lw / 2;
  drawHero(ctx, char.appearance, gear, cx + 4, doll.y + 131, { pose: 'idle', time: world.now, scale: 1.3, preview: true });
  if (fits) {
    const label = wearable ? (overDoll ? 'Drop to wear' : 'Drag here to wear') : 'Trying on';
    const tw = TW(ctx, label, { size: 6.2, wt: 900 }) + 16;
    tag(ctx, cx - tw / 2, doll.y + 4, tw, 10);
    T(ctx, label, cx + 3, doll.y + 11.4, { size: 6.2, wt: 900, align: 'center', color: NIGHT.ink });
  }
  const target = tryOn && ((tab === 'equip' && !outfit) || (tab === 'cash' && outfit)) ? ITEMS[tryOn.id].slot : null;
  const worn = outfit ? char.outfit ?? {} : char.equipment;
  const left = outfit ? OUTFIT_LEFT : LEFT;
  // (The outfit doll has no ring or charm.)
  const right = outfit ? RIGHT.filter((s) => s !== 'charm') : RIGHT;
  [...left.map((s, i) => [s, lx + 5, i]), ...right.map((s, i) => [s, lx + lw - 5 - SLOT, i])].forEach(([slot, x, i]) => {
    dollSlot(ui, state, world, slot, x, doll.y + 6 + i * 27, worn[slot], outfit, slot === target, win);
  });

  // Her numbers, and how they'd change with the piece she's trying on.
  statPanel(ui, char, trial, lx, doll.y + doll.h + 4, lw, 60, th, world);

  // ---- Items: tabs, sort, pockets, how full ----
  // Tabs holding something new twinkle.
  const fresh = TAB_KEYS.map((k) => (char.inventory[k] ?? []).some((e) => !win.seen.has(seenKey(k, e))));
  win.tab = tabs(ui, rx + 2, oy + 22, TAB_NAMES, tabWas, { w: 40, h: 13 });
  fresh.forEach((f, i) => f && i !== win.tab && twinkle(ctx, rx + 2 + i * 42 + 37, oy + 22, 3 + Math.sin(t * 5 + i) * 0.6, NIGHT.pink));
  if (win.tab !== tabWas) Object.assign(win, { sel: -1, carry: null, confirm: null, dropAsk: null });
  const sortHot = hover(ui, rx + rw - 30, oy + 22, 30, 13);
  T(ctx, 'Sort', rx + rw - 2, oy + 32, { size: 7, wt: 900, align: 'right', color: sortHot ? '#fff3cf' : NIGHT.gold });
  if (sortHot) {
    ctx.fillStyle = NIGHT.gold2;
    ctx.fillRect(rx + rw - 18, oy + 34, 16, 0.8);
    tooltip(ui, [{ text: 'Sort this tab', bold: true }, { text: 'Merges stacks and lines items up by kind.', color: COLORS.muted, size: 8 }]);
  }
  if (clicked(ui, rx + rw - 30, oy + 22, 30, 13)) {
    const picked = list[win.sel];
    sortTab(char.inventory, tab);
    win.sel = picked ? list.indexOf(picked) : -1;
  }

  const dropCell = drag ? cellAt(m.x, m.y) : -1;
  // Dropping past the last item lands it at the end, so that's the cell that lights.
  const dropAt = dropCell < 0 ? -1 : Math.min(dropCell, Math.max(0, list.length - (drag?.from === 'bag' ? 1 : 0)));
  for (let i = 0; i < TAB_SIZE; i++) {
    gridCell(ui, state, world, tab, list, i, gx + (i % 8) * CELL, gy + Math.floor(i / 8) * CELL, win, i === dropAt);
  }

  // How full the tab is: the count in the title voice and a fine gold thread.
  const cy = gy + 4 * CELL + 5;
  const full = list.length / TAB_SIZE;
  const nw = T(ctx, `${list.length}/${TAB_SIZE}`, gx + 1, cy + 3, serif(8, full >= 1 ? NIGHT.pink : NIGHT.gold));
  T(ctx, full >= 1 ? 'full!' : 'pockets used', gx + 5 + nw, cy + 2.6, { size: 6.2, wt: 800, color: full >= 1 ? NIGHT.pink : NIGHT.mute });
  const bx0 = gx + 70;
  const bw0 = rw - 72;
  nrr(ctx, bx0, cy - 0.6, bw0, 1.8, 0.9);
  ctx.fillStyle = 'rgba(255,215,122,0.16)';
  ctx.fill();
  if (full > 0) {
    nrr(ctx, bx0, cy - 0.6, Math.max(1.8, bw0 * Math.min(1, full)), 1.8, 0.9);
    ctx.fillStyle = full >= 1 ? NIGHT.pink : NIGHT.gold;
    ctx.fill();
  }

  // ---- The picked piece: a cream luggage tag tied on with a gold string ----
  const dy = cy + 8;
  const dh = oy + H - 3 - dy;
  const tier = focus?.pot && !focus.pot.asleep ? focus.pot.tier ?? 0 : 0;
  const glow = focus && !win.confirm && !win.dropAsk && tier > 0 ? TIER[tier] : null;
  ctx.save();
  ctx.shadowColor = glow ?? 'rgba(10,6,30,0.45)';
  ctx.shadowBlur = glow ? 10 : 5;
  ctx.shadowOffsetY = glow ? 0 : 2;
  const pt = tag(ctx, rx, dy, rw, dh);
  ctx.restore();
  tag(ctx, rx, dy, rw, dh);
  // The string: from the tag's hole round the outside of the pockets up to the picked one's row.
  if (focus && focusIndex >= 0 && !drag) {
    const row = Math.floor(focusIndex / 8);
    const sy = gy + row * CELL + CELL / 2;
    ctx.strokeStyle = NIGHT.gold;
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(rx + pt * 0.9, dy + dh / 2);
    ctx.bezierCurveTo(rx - 9, dy + dh / 2 - 4, rx - 8, sy + 10, rx - 2.5, sy);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(rx - 2.5, sy, 1.3, 0, Math.PI * 2);
    ctx.fillStyle = NIGHT.gold;
    ctx.fill();
  }
  details(ui, state, world, tab, rx + pt + 2, dy, rw - pt - 4, dh, focus, drag ? -1 : focusIndex);

  // ---- The bin, under her numbers ----
  const overBin = hover(ui, bin.x, bin.y, bin.w, bin.h);
  const binLit = dragged && overBin;
  felt(ctx, bin.x, bin.y, bin.w, bin.h, 5, { fill: binLit ? '#6a2a5a' : overBin ? NIGHT.felt2 : NIGHT.felt, stitchCol: dragged ? NIGHT.pink : NIGHT.gold3 });
  icon(ctx, 'trash', bin.x + bin.w / 2, bin.y + bin.h / 2 + (binLit ? -1 : 0), 10, dragged ? NIGHT.pink : NIGHT.mute);
  T(ctx, 'Drag out to drop', bin.x + bin.w + 5, bin.y + 7, { size: 6, wt: 700, color: NIGHT.mute });
  T(ctx, 'Bin: throw away', bin.x + bin.w + 5, bin.y + 14.5, { size: 6, wt: 700, color: NIGHT.mute });
  if (overBin && !drag) tooltip(ui, [{ text: 'Throw away', bold: true }, { text: 'Drag an item here, or pick one and click.', size: 8, color: COLORS.muted }, { text: 'You will be asked first.', size: 8, color: COLORS.muted }]);
  if (!drag && clicked(ui, bin.x, bin.y, bin.w, bin.h) && list[win.sel]) Object.assign(win, { confirm: { tab, entry: list[win.sel] }, dropAsk: null });

  // ---- Dragging ----
  if (win.carry) {
    const d = win.carry;
    if (m.down) {
      if (!d.live && Math.hypot(m.x - d.x0, m.y - d.y0) > 4) d.live = true;
    } else {
      if (d.live) placeCarried(world, win, d, { cell: cellAt(m.x, m.y), doll: overDoll, key: hotkeyAt(m.x, m.y), bin: overBin, ground: overGround(ui, state, win) });
      win.carry = null;
    }
  }
  if (win.carry?.live) {
    // The item rides the cursor, lifted, over everything in the window.
    const d = win.carry;
    const inst = d.from === 'bag' ? list[d.index] : (d.outfit ? char.outfit : char.equipment)?.[d.slot];
    if (!inst) win.carry = null;
    else {
      itemShadow(ctx, m.x, m.y + 10);
      drawItemIcon(ctx, inst.id, m.x - 8, m.y - 11, 1, inst.variant);
      const ground = d.from === 'bag' && overGround(ui, state, win);
      const hint = d.from === 'bag' && hotkeyAt(m.x, m.y) && tab === 'use' ? 'Set hotkey' : d.from === 'bag' && overBin ? 'Throw away?' : ground ? (tab === 'cash' ? "Can't drop Cash items" : 'Drop on the ground') : null;
      if (hint) {
        const tw = TW(ctx, hint, { size: 6.4, wt: 900 }) + 16;
        tag(ctx, m.x - tw / 2, m.y - 26, tw, 11, NIGHT.paper, hint === 'Set hotkey' ? NIGHT.ink : hint === 'Drop on the ground' ? '#a85a2f' : '#c0405f');
        T(ctx, hint, m.x + 3, m.y - 18.3, { size: 6.4, wt: 900, align: 'center', color: hint === 'Set hotkey' ? NIGHT.ink : hint === 'Drop on the ground' ? '#a85a2f' : '#c0405f' });
      }
    }
  }
}

// Is the mouse over the game world: outside every open window and above the HUD bar? A bag
// item let go there drops on the ground.
function overGround(ui, state, win) {
  const m = ui.mouse;
  if (m.y >= 326 || m.y < 0 || m.x < 0 || m.x >= 640) return false;
  return !Object.values(state.windows).some((w) => {
    const r = w.hit ?? w;
    return w.open && w.w && m.x >= r.x && m.x < r.x + r.w && m.y >= r.y && m.y < r.y + r.h;
  });
}

// Drops the bag item in cell `index` on the ground: one item goes at once; for a stack, the
// detail strip asks how many first.
function askDrop(world, win, tab, index) {
  const entry = world.char.inventory[tab]?.[index];
  if (!entry) return;
  if (tab === 'cash') world.log("Cash items are yours to keep: they can't be dropped.", '#ffb3c6');
  else if (entry.qty > 1) Object.assign(win, { confirm: null, dropAsk: { tab, entry, qty: entry.qty } });
  else if (dropOnGround(world, tab, index)) win.sel = -1;
}

// Lets go of a dragged item: on a bag cell it moves (or merges), on the doll it's worn, on a
// hotkey a Use item is bound, on the bin it asks to throw it away, and out over the world it
// drops on the ground; a piece dragged off the doll onto the grid is taken off.
function placeCarried(world, win, d, at) {
  const char = world.char;
  const tab = TAB_KEYS[win.tab];
  if (d.from === 'bag') {
    const entry = char.inventory[tab][d.index];
    if (!entry) return;
    if (at.cell >= 0) {
      if (moveItem(char.inventory, tab, d.index, at.cell)) win.sel = Math.min(at.cell, char.inventory[tab].length - 1);
    } else if (at.doll && (tab === 'equip' || tab === 'cash')) {
      activate({ windows: { bag: win } }, world, tab, d.index);
    } else if (at.bin) {
      Object.assign(win, { confirm: { tab, entry }, dropAsk: null });
    } else if (at.key && tab === 'use') {
      for (const [k, b] of Object.entries(char.hotkeys)) if (b?.item === entry.id) delete char.hotkeys[k];
      char.hotkeys[at.key] = { item: entry.id };
      world.log(`${ITEMS[entry.id].name} set to ${at.key.replace('Key', '').replace('Digit', '')}.`, '#d4cbe8');
    } else if (at.ground) {
      askDrop(world, win, tab, d.index);
    }
  } else if (at.cell >= 0) {
    const ok = d.outfit ? removeOutfit(char, d.slot) : unequip(char, d.slot);
    if (!ok) world.log(d.outfit ? 'Your Cash tab is full.' : 'Your bag is full.', '#ffb3c6');
  }
}

// A paper tag on the satchel's flap for her purse: an icon and a sum (hover for the full count).
function purse(ui, x, y, w, label, color, kind, tip) {
  const { ctx } = ui;
  const pt = tag(ctx, x, y, w, 13.5);
  if (kind === 'coin') {
    ctx.beginPath();
    ctx.arc(x + pt + 5, y + 6.75, 3.3, 0, Math.PI * 2);
    ctx.fillStyle = NIGHT.brass;
    ctx.fill();
    ctx.strokeStyle = NIGHT.brassD;
    ctx.lineWidth = 0.7;
    ctx.stroke();
  } else twinkle(ctx, x + pt + 5, y + 6.75, 4.2, '#ff8fb8');
  T(ctx, label, x + w - 4, y + 9.9, { size: 7, wt: 900, color, align: 'right', max: w - pt - 16 });
  if (hover(ui, x, y, w, 13.5)) tooltip(ui, [{ text: tip, bold: true }]);
}

// Her paper doll's corner of the bag: a dark felt panel with a cone of moonlight falling on her, a
// pale spot on the floor, a fine gold stitch round it. `lit`: something wearable is being dragged
// (1) or is over it (2), so it glows gold to take it.
function moonlight(ctx, x, y, w, h, t, lit = 0) {
  nrr(ctx, x, y, w, h, 8);
  ctx.fillStyle = 'rgba(14,10,40,0.55)';
  ctx.fill();
  ctx.save();
  nrr(ctx, x, y, w, h, 8);
  ctx.clip();
  const cx = x + w / 2;
  const sway = Math.sin(t * 0.7) * 2;
  const g = ctx.createRadialGradient(cx, y - 10, 4, cx, y + 70, 92);
  g.addColorStop(0, 'rgba(255,243,207,0.42)');
  g.addColorStop(1, 'rgba(255,243,207,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(cx - 12 + sway * 0.3, y);
  ctx.lineTo(cx + 12 + sway * 0.3, y);
  ctx.lineTo(cx + 38 + sway, y + h);
  ctx.lineTo(cx - 38 + sway, y + h);
  ctx.closePath();
  ctx.fill();
  stars(ctx, x, y, w, h * 0.6, 10, 29, 0.5, t);
  ctx.restore();
  ctx.beginPath();
  ctx.ellipse(cx + 4, y + h - 11, 26, 4.5, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,243,207,0.22)';
  ctx.fill();
  if (lit) {
    ctx.save();
    ctx.shadowColor = NIGHT.gold;
    ctx.shadowBlur = lit > 1 ? 10 : 5;
    nrr(ctx, x + 0.5, y + 0.5, w - 1, h - 1, 8);
    ctx.strokeStyle = NIGHT.gold;
    ctx.lineWidth = lit > 1 ? 1.8 : 1;
    ctx.stroke();
    ctx.restore();
  } else stitch(ctx, x + 2.5, y + 2.5, w - 5, h - 5, 6, 'rgba(255,215,122,0.35)', 0.6, [1.6, 1.6]);
}

// A piece's enhancement, as a tiny cream tag on its pocket's corner ("+5").
function enhTag(ctx, x, y, enh) {
  if (!enh) return;
  const w = TW(ctx, `+${enh}`, { size: 5.4, wt: 900 }) + 7;
  nrr(ctx, x, y, w, 7.5, 3.75);
  ctx.fillStyle = NIGHT.paper;
  ctx.fill();
  ctx.strokeStyle = NIGHT.ink;
  ctx.lineWidth = 0.6;
  ctx.stroke();
  T(ctx, `+${enh}`, x + w / 2, y + 5.7, { size: 5.4, wt: 900, align: 'center', color: NIGHT.ink });
}

// Totals that gear changes, two to a row; while trying something on, each shows its change.
// [label, where it's read from, prints as a percentage].
const PANEL_STATS = [
  ['Attack', (s) => Math.round(s.attack * s.power), false], ['Guard', (s) => s.wdef, false], ['Crit', (s) => 0.05 + s.critRate, true], ['Life', (s) => s.maxHp, false],
  ['Crit dmg', (s) => 0.5 + s.critDamage, true], ['Mana', (s) => s.maxMp, false], ['Atk speed', (s) => s.attackSpeed, true], ['Haste', (s) => s.skillHaste, true], ['Boss', (s) => s.bossDamage, true], ['Move', (s) => s.speed / 100, true],
];
const panelText = (v, pct) => (pct ? `${Math.round(v * 1000) / 10}%` : Math.round(v).toLocaleString());
// Her numbers in two short columns, gold on night; a number the tried-on piece raises goes mint,
// one it lowers goes pink.
function statPanel(ui, char, trial, x, y, w, h, th, world) {
  const { ctx } = ui;
  const now = stats(char, world.now);
  const next = trial ? stats(trial, world.now) : null;
  const cw = w / 2;
  ctx.fillStyle = 'rgba(255,215,122,0.18)';
  ctx.fillRect(x + cw - 0.4, y + 3, 0.8, h - 8);
  PANEL_STATS.forEach(([label, read, pct], i) => {
    const cx = x + (i % 2) * cw;
    const ry = y + 9 + Math.floor(i / 2) * 11;
    const a = read(now);
    const b = next ? read(next) : a;
    const d = Math.abs(b - a) > 1e-9 ? b - a : 0;
    T(ctx, label, cx + 3, ry, { size: 6, wt: 800, color: NIGHT.mute });
    T(ctx, panelText(b, pct), cx + cw - 4, ry + 0.5, serif(8, d > 0 ? '#7ff0b8' : d < 0 ? '#ff9cbc' : NIGHT.gold, { align: 'right' }));
  });
}

// One equipment slot on the doll. `lit` marks the slot the hovered bag item would go in.
function dollSlot(ui, state, world, slot, x, y, inst, outfit, lit, win) {
  const { ctx } = ui;
  const char = world.char;
  const hot = hover(ui, x, y, SLOT, SLOT);
  if (lit) {
    const k = 0.5 + 0.5 * Math.sin(world.now * 6);
    ctx.save();
    ctx.shadowColor = NIGHT.gold;
    ctx.shadowBlur = 4 + 4 * k;
    nrr(ctx, x - 1.5, y - 1.5, SLOT + 3, SLOT + 3, 6);
    ctx.strokeStyle = NIGHT.gold;
    ctx.lineWidth = 1 + k * 0.6;
    ctx.stroke();
    ctx.restore();
  }
  itemSlot(ctx, x, y, SLOT, inst, { state: hot ? 'hot' : null, ghost: SLOT_GHOST[slot], fill: outfit ? '#ff9ec8' : undefined, edge: outfit ? 'rgba(255,158,200,0.6)' : undefined });
  if (inst?.enh) enhTag(ctx, x - 3, y - 3, inst.enh);
  if (hot && !win.carry?.live) tooltip(ui, inst ? [...itemTooltip(char, inst.id, inst), { text: 'Double-click, or drag it into the bag, to take off', color: COLORS.muted, size: 8 }] : [{ text: `${SLOT_NAMES[slot]}${outfit ? ' outfit' : ''}`, bold: true }, { text: outfit ? 'Wear cash items from the Cash tab.' : 'Nothing worn here', size: 8, color: COLORS.muted }]);
  // Read the click once: clicked() uses it up. A press also arms a drag back into the bag.
  const press = inst && clicked(ui, x, y, SLOT, SLOT);
  const hit = press || (inst && ui.mouse.right && hot);
  if (!hit) return;
  if (press) win.carry = { from: 'doll', slot, outfit, x0: ui.mouse.x, y0: ui.mouse.y, live: false };
  const key = `${outfit ? 'of' : 'eq'}:${slot}`;
  const dbl = ui.mouse.right || ui.mouse.double || (state.lastClick?.key === key && world.now - state.lastClick.at < 0.4);
  if (dbl) {
    const ok = outfit ? removeOutfit(char, slot) : unequip(char, slot);
    if (!ok) world.log(outfit ? 'Your Cash tab is full.' : 'Your bag is full.', '#ffb3c6');
    state.lastClick = null;
  } else state.lastClick = { key, at: world.now };
}

// A small badge in a cell's top-left corner.
function chip(ctx, x, y, label, fill) {
  ctx.font = textFont(5, true);
  const w = Math.max(8, ctx.measureText(label).width + 5);
  box(ctx, x - 1, y - 2, w, 7.5, { fill, edge: '#ffffff', r: 3.75, width: 1 });
  text(ctx, label, x - 1 + w / 2, y + 3.6, { size: 5, bold: true, align: 'center', color: '#ffffff' });
}

// One cell of the item grid.
function gridCell(ui, state, world, tab, list, i, x, y, win, dropHere) {
  const { ctx } = ui;
  const char = world.char;
  const entry = list[i];
  const hot = hover(ui, x, y, CELL - 1, CELL - 1) && !win.carry?.live;
  const lifted = win.carry?.live && win.carry.from === 'bag' && win.carry.index === i;
  itemSlot(ctx, x, y, CELL - 1, entry, { state: dropHere ? 'target' : win.sel === i ? 'selected' : hot ? 'hot' : null });
  if (!entry) return;
  const def = ITEMS[entry.id];
  // The item being dragged leaves a faded copy behind.
  if (lifted) {
    nrr(ctx, x + 1, y + 1, CELL - 3, CELL - 3, 5);
    ctx.fillStyle = 'rgba(42,35,88,0.72)';
    ctx.fill();
  }
  // A woken piece glows its tier's colour; a sleeping one has a little "z" in its corner.
  const pot = tab === 'equip' ? entry.pot : null;
  if (pot && !pot.asleep && (pot.tier ?? 0) > 0) {
    ctx.save();
    ctx.shadowColor = TIER[pot.tier];
    ctx.shadowBlur = 6;
    nrr(ctx, x + 0.6, y + 0.6, CELL - 2.2, CELL - 2.2, 6);
    ctx.strokeStyle = TIER[pot.tier];
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.restore();
  } else if (pot?.asleep) T(ctx, 'z', x + CELL - 8, y + 10, serif(7.6, '#d9c8ff', { alpha: 0.75 + 0.25 * Math.sin(world.now * 2 + i) }));
  if (entry.enh) enhTag(ctx, x + CELL - 15, y + CELL - 10, entry.enh);
  if (tab === 'equip' && equipBlocker(char, entry)) {
    // Can't wear it (yet): a pink wash.
    nrr(ctx, x + 1, y + 1, CELL - 3, CELL - 3, 5);
    ctx.fillStyle = 'rgba(255,107,138,0.22)';
    ctx.fill();
  } else if (tab === 'equip' && isUpgrade(char, entry)) {
    // Better in every way than what you wear: a green arrow badge.
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(x + 5.5, y + CELL - 6.5, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = COLORS.good;
    ctx.beginPath();
    ctx.arc(x + 5.5, y + CELL - 6.5, 3.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(x + 3.6, y + CELL - 5.6);
    ctx.lineTo(x + 5.5, y + CELL - 8.6);
    ctx.lineTo(x + 7.4, y + CELL - 5.6);
    ctx.fill();
  }
  // One badge in the top-left corner, most important first.
  const key = tab === 'use' ? hotkeyOf(char, entry.id) : null;
  if (!win.seen.has(seenKey(tab, entry))) {
    chip(ctx, x, y, 'NEW', '#ff6fae');
    if (hot) win.seen.add(seenKey(tab, entry));
  } else if (tab === 'etc' && questsWanting(char, entry.id).length) chip(ctx, x, y, '!', MINT.dark);
  else if (key) chip(ctx, x, y, key, LAV.main);
  // No tooltip here: the detail strip under the grid shows the hovered item.
  const right = ui.mouse.right && hot;
  if (clicked(ui, x, y, CELL, CELL) || right) {
    const dbl = right || ui.mouse.double || (state.lastClick?.key === `${tab}:${i}` && world.now - state.lastClick.at < 0.4);
    win.sel = i;
    win.confirm = null;
    win.dropAsk = null;
    state.lastClick = { key: `${tab}:${i}`, at: world.now };
    if (!right) win.carry = { from: 'bag', index: i, x0: ui.mouse.x, y0: ui.mouse.y, live: false };
    if (dbl) activate(state, world, tab, i);
  }
}

// The strip under the grid: the hovered (or picked) item in full, and what to do with it.
function details(ui, state, world, tab, x, y, w, h, entry, index) {
  const { ctx } = ui;
  const th = ui.theme;
  const char = world.char;

  // Dropping a stack on the ground: how many?
  const ask = bagOf(state).dropAsk;
  if (ask) {
    const list = char.inventory[ask.tab];
    const at = list.indexOf(ask.entry);
    if (at < 0) bagOf(state).dropAsk = null;
    else {
      const max = ask.entry.qty;
      ask.qty = Math.max(1, Math.min(max, ask.qty));
      itemSlot(ctx, x + 6, y + 6, 40, { ...ask.entry, qty: ask.qty }, { scale: 2, shadow: false, edge: THEMES.peach.main });
      text(ctx, 'Drop how many?', x + 52, y + 15, { size: 8.5, bold: true, color: THEMES.peach.ink });
      text(ctx, fit(ctx, `${itemName(ask.entry.id)} (you have ${max})`, w - 58, 7), x + 52, y + 25, { size: 7, color: COLORS.muted });
      // A stepper: - [n] +, then All; the wheel works over the number too.
      const sx = x + 52;
      const sy = y + 31;
      if (button(ui, sx, sy, 16, 15, '−', { size: 9 })) ask.qty -= ui.input.held?.has('ShiftLeft') ? 10 : 1;
      box(ctx, sx + 19, sy, 40, 13, { fill: '#ffffff', edge: THEMES.peach.light, r: 6.5, width: 1.2 });
      text(ctx, `${ask.qty}`, sx + 39, sy + 9.5, { size: 8.5, bold: true, align: 'center', color: COLORS.ink });
      if (hover(ui, sx + 19, sy, 40, 13)) ask.qty -= ui.mouse.wheel;
      if (button(ui, sx + 62, sy, 16, 15, '+', { size: 9 })) ask.qty += ui.input.held?.has('ShiftLeft') ? 10 : 1;
      // (Ten at a tap, for a phone with no Shift key.)
      if (button(ui, sx + 81, sy, 24, 15, '+10', { size: 6.5 })) ask.qty += 10;
      if (button(ui, sx + 108, sy, 26, 15, 'All', { size: 7 })) ask.qty = max;
      ask.qty = Math.max(1, Math.min(max, ask.qty));
      text(ctx, ui.input?.touch ? 'It stays on the ground for a while; Loot picks it back up.' : 'It stays on the ground for a while; X picks it back up.', x + 52, y + h - 26, { size: 6, color: COLORS.muted });
      if (button(ui, x + w - 104, y + h - 20, 50, 15, 'Cancel', { size: 7.5 })) bagOf(state).dropAsk = null;
      if (button(ui, x + w - 50, y + h - 20, 44, 15, 'Drop', { theme: 'peach', size: 7.5 })) {
        if (dropOnGround(world, ask.tab, at, ask.qty)) bagOf(state).sel = -1;
        bagOf(state).dropAsk = null;
      }
      return;
    }
  }
  // Throwing something away always asks first.
  const c = bagOf(state).confirm;
  if (c) {
    const list = char.inventory[c.tab];
    const at = list.indexOf(c.entry);
    if (at < 0) {
      bagOf(state).confirm = null;
    } else {
      itemSlot(ctx, x + 6, y + 6, 40, c.entry, { scale: 2, shadow: false, edge: COLORS.bad });
      text(ctx, 'Throw this away?', x + 52, y + 15, { size: 8.5, bold: true, color: COLORS.bad });
      const name = `${itemName(c.entry.uid ? c.entry : c.entry.id)}${c.entry.qty > 1 ? ` x${c.entry.qty}` : ''}`;
      text(ctx, fit(ctx, name, w - 58, 7.5), x + 52, y + 26, { size: 7.5, bold: true, color: COLORS.ink });
      // (The Mochi Garden's own pieces aren't thrown away: they go back out with Decorate.)
      const keep = Boolean(ITEMS[c.entry.id]?.keep);
      wrap(ctx, keep ? "It's your garden's own. Set it out again with Decorate (Y)." : c.tab === 'cash' ? "It's gone for good, Cash and all." : "It's gone for good. Shops pay for most things instead.", x + 52, y + 36, w - 58, { size: 6.5, color: COLORS.muted, lineHeight: 8.5 });
      if (button(ui, x + w - 104, y + h - 20, 50, 15, 'Keep it', { size: 7.5 })) bagOf(state).confirm = null;
      if (!keep && button(ui, x + w - 50, y + h - 20, 44, 15, 'Throw', { theme: 'pink', size: 7.5 })) {
        list.splice(at, 1);
        world.log(`Threw away ${name}.`, '#ffb3c6');
        bagOf(state).confirm = null;
        bagOf(state).sel = -1;
      }
      return;
    }
  }
  if (!entry) {
    icon(ctx, 'bag', x + w / 2, y + h / 2 - 12, 15, 'rgba(58,47,110,0.25)');
    const touch = ui.input?.touch;
    T(ctx, touch ? 'Tap a piece to read its tag.' : 'Point at a piece to read its tag.', x + w / 2, y + h / 2 + 6, serif(8, NIGHT.ink, { align: 'center' }));
    T(ctx, touch ? 'Double-tap to use or equip · Loot picks up drops' : 'Double-click to use or equip · X picks up loot', x + w / 2, y + h / 2 + 16, { size: 6.2, wt: 700, align: 'center', color: NIGHT.inkMute, max: w - 8 });
    return;
  }
  const def = ITEMS[entry.id];
  // A big icon in a felt pocket, then its name in the title voice, in its tier's colour.
  itemSlot(ctx, x + 2, y + 7, 36, entry, { scale: 2, shadow: false });
  if (entry.enh) enhTag(ctx, x, y + 5, entry.enh);
  const tx = x + 43;
  const tw = w - 45;
  const ptier = entry.pot && !entry.pot.asleep ? entry.pot.tier ?? 0 : 0;
  const rare = ptier > 0 ? darkenTier(ptier) : entry.rarity ? RARITIES[entry.rarity].color : null;
  const name = itemName(entry.uid ? entry : entry.id);
  T(ctx, name, tx, y + 15, serif(9.4, rare ?? NIGHT.ink, { max: tw }));
  const by = y + h - 20;
  let label = null;
  let foot = null;
  if (tab === 'equip') {
    const why = equipBlocker(char, entry);
    const kind = def.slot === 'weapon' ? def.weaponType[0].toUpperCase() + def.weaponType.slice(1) : SLOT_NAMES[def.slot];
    const pot = entry.pot;
    const tier = pot && !pot.asleep ? pot.tier ?? 0 : 0;
    const tint = entry.variant ? variantsFor(def)?.[entry.variant] : null;
    const sub = why ? `${kind} · Can't equip: ${why}` : [kind, def.reqLevel ? `Lv ${def.reqLevel}` : null, pot ? (pot.asleep ? 'Asleep' : TIERS[tier].name) : null, tint?.name, def.element ? ELEMENT_NAMES[def.element] : null].filter(Boolean).join(' · ');
    T(ctx, sub, tx, y + 24, { size: 6, wt: why ? 900 : 800, color: why ? '#d0405f' : NIGHT.inkMute, max: tw });
    // Its plain numbers, each with where it rolled in its range (gold near the top).
    const lines = pot && !pot.asleep ? linesOf(entry) : [];
    const colW = lines.length || pot?.asleep ? Math.min(124, tw - 66) : tw;
    plainOf(entry).slice(0, 3).forEach(({ key, v, lo, hi, r, plus }, i) => {
      const ry = y + 35 + i * 10.2;
      T(ctx, statName(key), tx, ry, { size: 5.8, wt: 800, color: NIGHT.inkMute, max: 36 });
      T(ctx, statText(key, v + plus, { sign: false }), tx + 60, ry + 0.4, serif(8, NIGHT.ink, { align: 'right' }));
      if (colW >= 110) {
        rangeBar(ctx, tx + 64, ry - 2.4, 26, r);
        T(ctx, `${chipText(key, lo)}-${chipText(key, hi)}`, tx + 93, ry - 0.2, { size: 5, wt: 800, color: NIGHT.inkMute, max: colW - 94 });
      }
    });
    // Its dream lines (or its snore, asleep), beside them past a dotted seam.
    if (lines.length || pot?.asleep) {
      const lx2 = tx + colW + 6;
      ctx.save();
      ctx.setLineDash([2, 2]);
      ctx.strokeStyle = 'rgba(58,47,110,0.3)';
      ctx.lineWidth = 0.7;
      ctx.beginPath();
      ctx.moveTo(lx2 - 4, y + 6);
      ctx.lineTo(lx2 - 4, y + h - 24);
      ctx.stroke();
      ctx.restore();
      if (pot.asleep) {
        T(ctx, 'z z', lx2, y + 15, serif(9, '#8a78c8'));
        T(ctx, SNORES[snore(entry)] ?? 'asleep', lx2, y + 25, { size: 5.8, wt: 800, color: NIGHT.inkMute, max: x + w - lx2 - 2 });
        T(ctx, 'Wake it in the Kit', lx2, y + 34, { size: 5.8, wt: 700, color: NIGHT.inkMute, max: x + w - lx2 - 2 });
      } else lines.forEach((l, i) => T(ctx, `${l.prime ? '✦' : '·'} ${STAT_SHORT[l.key] ?? statName(l.key)} ${statText(l.key, l.v)}`, lx2, y + 14 + i * 10, { size: l.prime ? 6.4 : 5.8, wt: l.prime ? 900 : 700, color: l.prime ? darkenTier(l.t) : NIGHT.inkMute, max: x + w - lx2 - 2 }));
    }
    // Against what's worn: the biggest changes, mint up and pink down.
    const diffs = compareStats(char, entry).filter(([, , d]) => Math.abs(d) > 1e-9).sort((a, b) => Math.abs(b[2]) - Math.abs(a[2])).slice(0, 3);
    let fx2 = x + 4;
    const fy2 = y + h - 8.6;
    fx2 += T(ctx, char.equipment[def.slot] ? (diffs.length ? 'vs worn' : 'same as worn') : 'nothing worn', fx2, fy2, { size: 5.8, wt: 800, color: NIGHT.inkMute }) + 4;
    for (const [k, , d] of diffs) {
      const label = `${STAT_SHORT[k]} ${chipDiff(k, d)}`;
      if (fx2 + TW(ctx, label, { size: 6.2, wt: 900 }) > x + w - 118) break;
      fx2 += T(ctx, label, fx2, fy2, { size: 6.2, wt: 900, color: d > 0 ? GREEN : '#d0405f' }) + 5;
    }
    label = why ? null : 'Equip';
  } else if (tab === 'cash') {
    text(ctx, `Outfit · ${SLOT_NAMES[def.slot] ?? def.slot}`, tx, y + 25, { size: 7, color: '#d0559a', bold: true });
    wrap(ctx, def.cover ? 'Reskins the weapon you hold; its stats stay the same.' : "Shows over your gear's look; your gear keeps its stats.", tx, y + 36, tw, { size: 7, color: COLORS.muted, lineHeight: 9 });
    label = 'Wear';
  } else {
    const kind = tab === 'use' ? 'Consumable' : 'Material';
    text(ctx, `${kind}${entry.qty > 1 ? ` · ${entry.qty} in the bag` : ''}`, tx, y + 25, { size: 7, color: COLORS.muted });
    const desc = def.desc ?? '';
    let ly = wrap(ctx, desc, tx, y + 36, tw, { size: 7, color: COLORS.ink, lineHeight: 9 });
    // Which hotkey it's on, and which quests want it.
    const key = tab === 'use' ? hotkeyOf(char, entry.id) : null;
    if (key) {
      chip(ctx, tx + 1, ly - 4.5, key, LAV.main);
      text(ctx, 'On your hotkey bar', tx + 12, ly + 1, { size: 6.5, bold: true, color: LAV.dark });
      ly += 9;
    }
    for (const q of questsWanting(char, entry.id).slice(0, 1)) {
      chip(ctx, tx + 1, ly - 4.5, '!', MINT.dark);
      text(ctx, fit(ctx, `${q.name}: ${q.have}/${q.count}`, tw - 80, 6.5), tx + 12, ly + 1, { size: 6.5, bold: true, color: MINT.ink });
    }
    if (def.price) foot = `Sells for ${sellPrice(entry.id).toLocaleString()} gold each`;
    if (tab === 'use') label = 'Use';
    // The bedtime kit and its sand open the window they're used in (ui/bedtime.js).
    if (def.kit || entry.id === 'dream_sand') label = 'Use';
    // A life tool (data/crafting.js): equip it for its skill.
    if (def.life) label = toolEquipped(char, entry.id) ? null : 'Equip';
    if (def.life && toolEquipped(char, entry.id)) foot = 'In use for its skill';
  }
  // (A piece of gear has one more button, the Kit: its line starts under the icon to keep its room.)
  const fx = tab === 'equip' ? x + 8 : tx;
  if (foot && tab !== 'equip') text(ctx, fit(ctx, foot, tw + (tx - fx) - (label ? 74 : 24) - (tab !== 'cash' ? 21 : 0) - (tab === 'equip' ? 29 : 0), 6.5, false), fx, by + 11, { size: 6.5, color: tab === 'equip' ? COLORS.muted : COLORS.gold, bold: tab !== 'equip' });
  // Actions, right to left: the main one, drop on the ground, and the bin (which asks first).
  if (index >= 0) {
    let bx = x + w - (label ? 50 : 6);
    if (label && button(ui, bx, by, 44, 15, label, { primary: true, size: 7.5 })) activate(state, world, tab, index);
    if (tab !== 'cash') {
      bx -= 21;
      if (button(ui, bx, by, 18, 15, '', { size: 7.5 })) askDrop(world, bagOf(state), tab, index);
      icon(ctx, 'ground', bx + 9, by + 6.5, 9, THEMES.peach.dark);
      if (hover(ui, bx, by, 18, 15)) tooltip(ui, [{ text: 'Drop on the ground', bold: true }, { text: 'Or drag it out of the bag. X picks it back up.', size: 8, color: COLORS.muted }]);
    }
    bx -= 21;
    if (button(ui, bx, by, 18, 15, '', { size: 7.5 })) Object.assign(bagOf(state), { confirm: { tab, entry }, dropAsk: null });
    icon(ctx, 'trash', bx + 9, by + 6.5, 9, COLORS.muted);
    if (hover(ui, bx, by, 18, 15)) tooltip(ui, [{ text: 'Throw away', bold: true }, { text: 'You will be asked first.', size: 8, color: COLORS.muted }]);
    // The bedtime kit, for a piece of gear: roll its numbers again, wake it, or melt it.
    if (tab === 'equip') {
      bx -= 29;
      if (button(ui, bx, by, 26, 15, 'Kit', { size: 7 })) openKit(state, entry);
      if (hover(ui, bx, by, 26, 15)) tooltip(ui, [{ text: 'Bedtime Kit', bold: true }, { text: 'Roll its numbers again, wake its potential, or melt it into Dream Sand.', size: 8, color: COLORS.muted }]);
    }
  }
}

function activate(state, world, tab, index) {
  const char = world.char;
  const bag = state.windows.bag;
  const entry = char.inventory[tab][index];
  if (!entry) return;
  if (tab === 'equip') {
    const why = equipBlocker(char, entry);
    if (why) world.log(`Can't equip: ${why}.`, '#ffb3c6');
    else {
      equipFromBag(char, index);
      bag.sel = -1;
    }
  } else if (tab === 'cash') {
    wearOutfit(char, index);
    bag.sel = -1;
    bag.view = 1;
  } else if (tab === 'use') {
    useItem(world, entry.id);
  } else if (ITEMS[entry.id]?.kit || entry.id === 'dream_sand') {
    openKit(state, null);
  } else if (ITEMS[entry.id]?.life && equipTool(char, entry.id)) {
    world.log(`Now using your ${ITEMS[entry.id].name}.`, '#d8f5d0');
  }
}
