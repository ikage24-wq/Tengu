// The storage chest's window, opened from a storage keeper (Pip in Sprout Village, Marlo at the
// harbour): your bag on the left, the world's chest on the right, a tab for Equip, Use and Etc.
// Click a cell to send it across (a whole stack at a time); anything stored here can be picked up
// by every hero in this save file. Saved straight away, so nothing goes missing.

import { NPCS } from '../data/npcs.js';
import { ITEMS } from '../data/items.js';
import { TAB_SIZE } from '../core/inventory.js';
import { loadWorld, saveGame } from '../core/save.js';
import { storeItem, takeItem, STORAGE_TABS } from '../core/storage.js';
import { COLORS, hover, clicked, tooltip } from './kit.js';
import { T } from './night.js';
import { ownerFrame, herOwn, ownButton, ownTabs, ownCup, ownFont } from './ownerpage.js';
import { itemTooltip } from './tooltips.js';

const W = 404;
const H = 184;
const COLS = 8;
const CELL = 22;
const ROWS = 4;

function grid(ui, world, page, list, x, y, label, dir, onPick) {
  const { ctx } = ui;
  const { th, skin } = page;
  T(ctx, label, x, y - 5, ownFont(skin, 9, { color: th.ink }));
  T(ctx, `${list.length}/${TAB_SIZE}`, x + COLS * CELL - 2, y - 5, { size: 7, wt: 800, align: 'right', color: list.length >= TAB_SIZE ? COLORS.bad : th.dark });
  for (let i = 0; i < COLS * ROWS; i++) {
    const cx = x + (i % COLS) * CELL;
    const cy = y + Math.floor(i / COLS) * CELL;
    const item = list[i] ?? null;
    const hot = hover(ui, cx, cy, CELL - 2, CELL - 2);
    ownCup(ctx, page, cx, cy, CELL - 2, item, { hot: hot && Boolean(item), on: hot && Boolean(item) });
    if (item?.qty > 1) T(ctx, `${item.qty}`, cx + CELL - 4, cy + CELL - 4, { size: 6.4, wt: 900, align: 'right', color: th.ink, stroke: '#ffffff', sw: 2 });
    if (!item) continue;
    if (hot) tooltip(ui, [...itemTooltip(world.char, item.id, item.qty == null ? item : null), { text: dir, size: 7, bold: true, color: th.dark }]);
    if (clicked(ui, cx, cy, CELL - 2, CELL - 2)) onPick(i);
  }
}

export function storageWindow(ui, state, world) {
  const dlg = state.npc;
  const npc = NPCS[dlg.id];
  const win = state.windows.npc;
  if (!dlg.placedStore) {
    win.x = Math.round((640 - W) / 2);
    win.y = Math.max(20, 326 - H - 8);
    dlg.placedStore = true;
  }
  const w = loadWorld(world.char.file ?? 0);
  // Drawn on the keeper's own page (ui/ownerpage.js); her trunk at home is a board of hers.
  const page = w && ownerFrame(ui, win, dlg.trunk ? herOwn(world) : npc, W, H, dlg.trunk ? 'Your Trunk' : `${w.name}'s Storage`, world);
  if (!page) {
    state.npc = null;
    return;
  }
  const { ctx } = ui;
  const { th, skin } = page;
  const char = world.char;
  const t = (dlg.storeTab = ownTabs(ui, page, win.x + 12, win.y + 30, ['Equip', 'Use', 'Etc'], dlg.storeTab ?? 0));
  const tab = STORAGE_TABS[t];
  // (Your trunk at home, world/home.js, opens onto the same storage Pip and Marlo keep.)
  T(ctx, dlg.trunk ? 'The same storage Pip and Marlo keep, from home.' : `${npc.name} keeps it safe for every hero in this world.`, win.x + W - 12, win.y + 40, ownFont(skin, 6.5, { body: true, color: th.dark, align: 'right', max: W - 150 }));
  const gy = win.y + 62;
  const note = (msg, color = COLORS.bad) => (dlg.storeNote = { at: world.now, msg, color });
  grid(ui, world, page, char.inventory[tab] ?? [], win.x + 12, gy, 'Your bag', 'Click to store it', (i) => {
    const name = ITEMS[char.inventory[tab][i].id].name;
    if (storeItem(char, w, tab, i)) {
      saveGame(char);
      note(`Stored ${name}.`, COLORS.good);
    } else note('The chest is full in this tab.');
  });
  // The arrows between the two sides, nudging back and forth, in their colour.
  const ax = win.x + W / 2;
  const nudge = Math.sin(world.now * 3) * 1.5;
  ctx.fillStyle = th.dark;
  for (const [dir, ay] of [[1, gy + 36], [-1, gy + 50]]) {
    ctx.beginPath();
    ctx.moveTo(ax + dir * (6 + nudge), ay);
    ctx.lineTo(ax - dir * (2 - nudge), ay - 5);
    ctx.lineTo(ax - dir * (2 - nudge), ay + 5);
    ctx.closePath();
    ctx.fill();
  }
  grid(ui, world, page, w.storage[tab] ?? [], win.x + W - 12 - COLS * CELL, gy, 'Storage', 'Click to take it', (i) => {
    const name = ITEMS[w.storage[tab][i].id].name;
    if (takeItem(char, w, tab, i)) {
      saveGame(char);
      note(`Took ${name}.`, COLORS.good);
    } else note('Your bag is full in this tab.');
  });
  const fy = win.y + H - 23;
  const n = dlg.storeNote;
  if (n && world.now - n.at < 2) T(ctx, n.msg, win.x + 14, fy + 11, ownFont(skin, 8, { body: true, color: n.color }));
  else T(ctx, 'Click an item to move it across.', win.x + 14, fy + 11, ownFont(skin, 7, { body: true, color: th.dark }));
  if (ownButton(ui, page, win.x + W - 66, fy, 54, 16, dlg.trunk ? 'Close' : 'Back', { size: 8 })) {
    if (dlg.trunk) state.npc = null;
    else dlg.mode = null;
  }
}
