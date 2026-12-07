// The trade window (net/together.js), open while you trade with a friend: your bag's tradable
// things on the left (tap to offer one; Shift or a double tap for the whole stack), your offer and
// your gold in the middle, theirs on the right, each under its trader standing on a little stage
// (facing each other, cheering once Ready), a chat just between the two of you, and Ready. When you're both ready the swap happens.
// Drawn on her night leather (the screens remake, 2026-12-07): two little felt stages under a spotlight each, the
// offers on cream cards that edge in gold when their trader is Ready.

import { ITEMS } from '../data/items.js';
import { online } from '../net/online.js';
import { offerItem, takeBack, offerGold, setReady, cancelTrade, TRADE_SLOTS } from '../net/together.js';
import { COLORS, windowFrame, tabs, text, box, button, itemSlot, hover, clicked, tooltip, fit, font } from './kit.js';
import { itemTooltip } from './tooltips.js';
import { drawHero } from '../render/hero.js';
import { wornGear } from '../core/character.js';
import { NIGHT, T, serif, rr, stitch, twinkle, coin } from './night.js';

// A cream card on the leather (the offers, the chat), edged in gold once its trader is Ready.
function cream(ctx, x, y, w, h, ready = false) {
  ctx.save();
  ctx.shadowColor = 'rgba(10,6,30,0.45)';
  ctx.shadowBlur = 4;
  ctx.shadowOffsetY = 1.5;
  rr(ctx, x, y, w, h, 7);
  ctx.fillStyle = NIGHT.paper;
  ctx.fill();
  ctx.restore();
  rr(ctx, x, y, w, h, 7);
  ctx.strokeStyle = ready ? NIGHT.brass : 'rgba(58,47,110,0.3)';
  ctx.lineWidth = ready ? 1.6 : 0.8;
  ctx.stroke();
}

const W = 420;
const H = 280;
const STAGE = 70;
const TABS = ['Equip', 'Use', 'Etc'];

export function tradeWindow(ui, state, world) {
  const tr = online.trade;
  const win = state.windows.trade;
  win.open = Boolean(tr);
  if (!tr) return;
  const friend = online.ghosts.get(tr.with)?.name ?? 'Friend';
  if (!windowFrame(ui, win, W, H, `Trade with ${friend}`, { page: 'night', icon: 'friends' })) {
    cancelTrade(world);
    return;
  }
  const { ctx } = ui;
  const th = ui.theme;
  const char = world.char;
  const x = win.x + 8;
  const y = win.y + 24;
  // Your bag.
  win.tab = tabs(ui, x, y, TABS, win.tab ?? 0, { w: 42, h: 14 });
  const key = ['equip', 'use', 'etc'][win.tab];
  const list = char.inventory[key].filter((e) => e && ITEMS[e.id] && !ITEMS[e.id].quest && !ITEMS[e.id].keep && ITEMS[e.id].type !== 'cash');
  list.slice(0, 24).forEach((e, i) => {
    const sx = x + (i % 6) * 22;
    const sy = y + 20 + Math.floor(i / 6) * 22;
    itemSlot(ctx, sx, sy, 20, e, { shadow: false });
    if (hover(ui, sx, sy, 20, 20)) tooltip(ui, itemTooltip(char, e.id, e.uid ? e : null));
    if (clicked(ui, sx, sy, 20, 20)) offerItem(world, key, e, ui.input.held.has('ShiftLeft') || ui.mouse.double);
  });
  T(ctx, 'Tap to offer (Shift: all)', x, y + 116, { size: 6.5, wt: 700, color: NIGHT.mute });
  tradeChat(ui, state, world, tr, x, y + 122, 132, 104);
  // An offer: its slots and gold.
  const g = online.ghosts.get(tr.with);
  const offer = (o, ox, mine, ready) => {
    const look = mine ? char.appearance : g?.look;
    const sy = y + 2;
    // The stage: deep felt, a soft spotlight falling on its trader, gold stitched round (all gold once Ready).
    rr(ctx, ox, sy, 128, STAGE - 6, 9);
    ctx.fillStyle = NIGHT.feltD;
    ctx.fill();
    ctx.save();
    rr(ctx, ox, sy, 128, STAGE - 6, 9);
    ctx.clip();
    const spot = ctx.createRadialGradient(ox + 64, sy + STAGE - 18, 2, ox + 64, sy + STAGE - 24, 44);
    spot.addColorStop(0, ready ? 'rgba(255,215,122,0.42)' : 'rgba(200,184,255,0.3)');
    spot.addColorStop(1, 'rgba(200,184,255,0)');
    ctx.fillStyle = spot;
    ctx.fillRect(ox, sy, 128, STAGE - 6);
    ctx.restore();
    stitch(ctx, ox + 1.8, sy + 1.8, 124.4, STAGE - 9.6, 7.5, ready ? NIGHT.gold : NIGHT.gold2, ready ? 0.9 : 0.6);
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    ctx.beginPath();
    ctx.ellipse(ox + 64, sy + STAGE - 15, 22, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    if (look) {
      const t = world.now + (mine ? 0 : 0.7);
      const cheer = ready ? { pose: 'cheer', progress: (t % 1.2) / 1.2, dur: 1.2 } : { pose: 'idle' };
      drawHero(ctx, ready ? { ...look, face: 'excited' } : look, mine ? wornGear(char) : g.gear, ox + 64, sy + STAGE - 15, { ...cheer, time: t, scale: 1.1, facing: mine ? 1 : -1, job: mine ? char.job : g.job, seed: mine ? 1 : 2 });
    }
    T(ctx, mine ? char.name : friend, ox + 7, sy + 12, serif(8, NIGHT.gold, { max: ready ? 80 : 112 }));
    if (ready) {
      T(ctx, 'Ready!', ox + 121, sy + 12, serif(8, '#9be8b8', { align: 'right' }));
      twinkle(ctx, ox + 90, sy + 8, 2.2 + Math.sin(world.now * 5) * 0.5, NIGHT.gold);
    }
    const py = sy + STAGE - 2;
    cream(ctx, ox, py, 128, 142, ready);
    T(ctx, mine ? 'You give' : `${friend} gives`, ox + 7, py + 13, serif(8.5, NIGHT.ink, { max: 114 }));
    for (let i = 0; i < TRADE_SLOTS; i++) {
      const it = o.items[i];
      const sx = ox + 8 + (i % 3) * 38;
      const sy = py + 20 + Math.floor(i / 3) * 40;
      if (!it) {
        // (An empty place: a chalk outline on the card.)
        ctx.setLineDash([2, 2]);
        rr(ctx, sx + 1, sy + 1, 32, 32, 8);
        ctx.strokeStyle = 'rgba(58,47,110,0.25)';
        ctx.lineWidth = 0.9;
        ctx.stroke();
        ctx.setLineDash([]);
        continue;
      }
      rr(ctx, sx, sy, 34, 34, 8);
      ctx.fillStyle = NIGHT.felt;
      ctx.fill();
      stitch(ctx, sx + 1.6, sy + 1.6, 30.8, 30.8, 6.5, NIGHT.gold2, 0.6);
      const inst = it.inst ?? (it.uid ? char.inventory.equip.find((e) => e.uid === it.uid) : null);
      itemSlot(ctx, sx + 7, sy + 4, 20, inst ?? { id: it.id, qty: it.qty }, { shadow: false });
      if (hover(ui, sx, sy, 34, 34)) tooltip(ui, itemTooltip(char, inst?.id ?? it.id, inst));
      if (mine && clicked(ui, sx, sy, 34, 34)) takeBack(world, i);
    }
    coin(ctx, ox + 12, py + 110, 3.4);
    T(ctx, `${o.gold.toLocaleString()} gold`, ox + 19, py + 113, serif(8.5, NIGHT.ink));
  };
  offer(tr.mine, x + 140, true, tr.ready.me);
  offer(tr.theirs, x + 276, false, tr.ready.them);
  // Gold.
  for (const [i, n] of [100, 1000, 10000].entries()) {
    if (button(ui, x + 140 + i * 30, y + STAGE + 122, 28, 14, `+${n >= 1000 ? `${n / 1000}k` : n}`, { size: 6.5 })) offerGold(world, tr.mine.gold + n);
  }
  if (button(ui, x + 232, y + STAGE + 122, 30, 14, 'Clear', { size: 6.5 })) offerGold(world, 0);
  // Ready, or call it off.
  const by = win.y + H - 26;
  T(ctx, 'When you are both Ready, the trade happens.', x, by + 11, { size: 7, wt: 700, color: NIGHT.mute });
  if (button(ui, win.x + W - 150, by, 70, 18, tr.ready.me ? 'Waiting...' : 'Ready', { primary: true, enabled: !tr.ready.me, size: 8 })) setReady(world);
  if (button(ui, win.x + W - 76, by, 66, 18, 'Cancel', { size: 8 })) cancelTrade(world);
}

// The trade's chat: the newest lines at the bottom (yours on the right, theirs on the left), and a
// box to type in (tap it, or press Enter).
function tradeChat(ui, state, world, tr, x, y, w, h) {
  const { ctx } = ui;
  const th = ui.theme;
  cream(ctx, x, y, w, h);
  // Wrap each line to the box.
  ctx.font = font(7, false);
  const rows = [];
  for (const m of tr.chat) {
    let line = '';
    const out = [];
    for (const word of `${m.mine ? '' : `${m.who}: `}${m.text}`.split(' ')) {
      const next = line ? `${line} ${word}` : word;
      if (ctx.measureText(next).width > w - 30 && line) {
        out.push(line);
        line = word;
      } else line = next;
    }
    out.push(line);
    out.forEach((l) => rows.push({ text: l, mine: m.mine }));
  }
  const fieldH = 15;
  const room = Math.floor((h - fieldH - 8) / 9);
  const shown = rows.slice(-room);
  if (!shown.length) text(ctx, 'Chat with your trade partner here', x + w / 2, y + (h - fieldH) / 2, { size: 6.5, align: 'center', color: COLORS.muted });
  shown.forEach((r, i) => {
    const ly = y + 10 + i * 9;
    text(ctx, r.text, r.mine ? x + w - 6 : x + 6, ly, { size: 7, align: r.mine ? 'right' : 'left', color: r.mine ? '#7a5ad8' : NIGHT.ink });
  });
  // The box to type in.
  const fx = x + 3;
  const fy = y + h - fieldH - 3;
  const fw = w - 6;
  const typing = state.chat.typing;
  rr(ctx, fx, fy, fw, fieldH, 6);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.strokeStyle = typing != null ? NIGHT.pink : 'rgba(58,47,110,0.3)';
  ctx.lineWidth = typing != null ? 1.5 : 0.9;
  ctx.stroke();
  state.typeField = { x: fx, y: fy, w: fw, h: fieldH };
  if (typing != null) {
    const caret = Math.floor(world.now * 2) % 2 ? '|' : '';
    ctx.font = font(7, false);
    let shownText = typing;
    while (shownText && ctx.measureText(shownText).width > fw - 12) shownText = shownText.slice(1);
    text(ctx, shownText + caret, fx + 5, fy + 10.5, { size: 7, color: COLORS.ink });
  } else {
    text(ctx, 'Tap here or press Enter to chat', fx + 5, fy + 10.5, { size: 6.5, color: COLORS.muted });
    if (clicked(ui, fx, fy, fw, fieldH)) state.chat.typing = '';
  }
}
