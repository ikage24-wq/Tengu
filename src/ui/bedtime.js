// The Bedtime Kit window: where a piece of gear's numbers roll again (core/items.js). Pick a piece
// you wear (the row along the top) or one from your bag (the Kit button on it there). On the left its
// plain numbers and the Bath Salts; on the right its potential: asleep with a snore until an Alarm
// Clock, then its three lines and the Snooze Button. Every reroll shows old beside new and you keep
// whichever you like. A line can be tucked in (it stays through a Snooze, which then costs two
// buttons), a Snooze can dream about a kind of line (five sand), and a piece in the bag can be melted
// into Dream Sand, which the kit is also made of.
// Drawn as her vanity case, open at night (the screens remake, 2026-12-07): a lining of quilted
// night satin with brass studs, the pieces sitting in little cream cups along the top, a jar of
// Dream Sand in the corner, the plain numbers on a cream bath card, and the potential asleep on
// its own pillow under a sleeping moon (awake, its lines are ribbons; a tucked one wears a pin).

import { ITEMS, EQUIP_SLOTS, RARITIES } from '../data/items.js';
import { itemName, plainOf, linesOf, snore, SNORES, sureIn, useBath, useAlarm, useSnooze, snoozeCost, tuckIn, takeNew, keepOld, meltSand, melt, makeKit } from '../core/items.js';
import { KIT, SAND, FAMILIES, STATS, statName, statText, plainRanges, DREAM_COST } from '../data/gearstats.js';
import { countItem } from '../core/inventory.js';
import { COLORS, windowFrame, button, hover, clicked, tooltip, itemSlot, fit } from './kit.js';
import { NIGHT, T, TW, serif, stitch, twinkle, rr, rangeBar, ease } from './night.js';
import { itemTooltip } from './tooltips.js';
import { sfx } from '../audio/sfx.js';

const W = 336;
const H = 240;
const GREEN = NIGHT.good;
const SLEEP = '#b4a8f0';
const DREAM = '#e6f3ff';

// The piece the window is on: worn or in the bag, by its uid.
function pieceOf(char, uid) {
  for (const slot of EQUIP_SLOTS) if (char.equipment[slot]?.uid === uid) return { inst: char.equipment[slot], worn: true, index: -1 };
  const index = char.inventory.equip.findIndex((e) => e.uid === uid);
  return index >= 0 ? { inst: char.inventory.equip[index], worn: false, index } : null;
}

// Opens the window on a piece (the bag's Kit button).
export function openKit(state, inst) {
  const win = state.windows.kit;
  win.open = true;
  win.uid = inst?.uid ?? win.uid;
  win.melt = false;
}

const rangeText = (k, lo, hi) => (STATS[k]?.pct ? `${Math.round(lo * 1000) / 10}~${Math.round(hi * 1000) / 10}%` : `${Math.round(lo)}~${Math.round(hi)}`);

// Small words that wrap, on the case's own colours. Returns the height used.
function wrapT(ctx, str, x, y, width, o, lh) {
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
  return yy - y + lh;
}

// The case's lining: night satin quilted in diamonds, a brass stud where the seams cross.
function lining(ctx, x, y, w, h) {
  ctx.save();
  rr(ctx, x, y, w, h, 5);
  ctx.clip();
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, NIGHT.felt2);
  g.addColorStop(1, NIGHT.feltD);
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
  const step = 26;
  ctx.strokeStyle = 'rgba(255,215,122,0.13)';
  ctx.lineWidth = 0.6;
  ctx.setLineDash([1.6, 1.8]);
  for (let k = -h; k < w + h; k += step) {
    ctx.beginPath();
    ctx.moveTo(x + k, y);
    ctx.lineTo(x + k + h, y + h);
    ctx.moveTo(x + k, y + h);
    ctx.lineTo(x + k + h, y);
    ctx.stroke();
  }
  ctx.setLineDash([]);
  // Puffs of the quilt: a soft light in every diamond, and a stud at each crossing.
  for (let k = 0; k < w + step; k += step) {
    for (let j = 0; j < h + step; j += step) {
      const sx = x + k + ((j / step) % 2 ? step / 2 : 0);
      const sy = y + j / 2;
      ctx.fillStyle = 'rgba(255,255,255,0.035)';
      ctx.beginPath();
      ctx.ellipse(sx + step / 2, sy + step / 4, step * 0.3, step * 0.15, 0, 0, 7);
      ctx.fill();
      ctx.fillStyle = 'rgba(242,196,90,0.32)';
      ctx.beginPath();
      ctx.arc(sx, sy, 0.8, 0, 7);
      ctx.fill();
    }
  }
  ctx.restore();
}

// A cream card set into the lining.
function card(ctx, x, y, w, h, fill = NIGHT.paper) {
  ctx.save();
  ctx.shadowColor = 'rgba(12,8,36,0.5)';
  ctx.shadowBlur = 4;
  ctx.shadowOffsetY = 1.5;
  rr(ctx, x, y, w, h, 5);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.restore();
  rr(ctx, x, y, w, h, 5);
  ctx.strokeStyle = 'rgba(58,47,110,0.35)';
  ctx.lineWidth = 0.7;
  ctx.stroke();
}

// The jar of Dream Sand: glass, a moon-gold lid, sand up to how much you have.
function sandJar(ctx, cx, by, n, t) {
  const w = 12;
  const h = 15;
  const x = cx - w / 2;
  const y = by - h;
  const full = Math.min(1, n / 40);
  ctx.save();
  rr(ctx, x, y, w, h, 3.5);
  ctx.fillStyle = 'rgba(220,230,255,0.18)';
  ctx.fill();
  ctx.clip();
  const sh = (h - 2) * full;
  if (sh > 0) {
    ctx.fillStyle = '#c8b8ff';
    ctx.beginPath();
    ctx.moveTo(x, y + h - sh);
    ctx.quadraticCurveTo(cx, y + h - sh - 2.4, x + w, y + h - sh);
    ctx.lineTo(x + w, y + h);
    ctx.lineTo(x, y + h);
    ctx.fill();
    // A grain or two glinting in it.
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 3; i++) {
      ctx.globalAlpha = 0.4 + 0.4 * Math.sin(t * 2.2 + i * 2.1);
      ctx.fillRect(x + 2.5 + i * 3.3, y + h - sh * (0.3 + 0.2 * i), 0.8, 0.8);
    }
    ctx.globalAlpha = 1;
  }
  ctx.restore();
  rr(ctx, x, y, w, h, 3.5);
  ctx.strokeStyle = 'rgba(230,236,255,0.7)';
  ctx.lineWidth = 0.8;
  ctx.stroke();
  // Shine down the glass.
  ctx.strokeStyle = 'rgba(255,255,255,0.45)';
  ctx.beginPath();
  ctx.moveTo(x + 2.4, y + 3);
  ctx.lineTo(x + 2.4, y + h - 3);
  ctx.stroke();
  rr(ctx, x - 1, y - 3, w + 2, 3.6, 1.4);
  ctx.fillStyle = NIGHT.brass;
  ctx.fill();
  ctx.strokeStyle = NIGHT.brassD;
  ctx.lineWidth = 0.6;
  ctx.stroke();
}

// The sleeping moon on its pillow (a potential that has not woken yet).
function pillow(ctx, cx, cy, t) {
  const breathe = Math.sin(t * 1.6);
  // The pillow: cream, plump, a seam round it and a dimple in the middle.
  ctx.save();
  ctx.shadowColor = 'rgba(12,8,36,0.45)';
  ctx.shadowBlur = 5;
  ctx.shadowOffsetY = 2;
  ctx.beginPath();
  ctx.moveTo(cx - 34, cy - 2);
  ctx.bezierCurveTo(cx - 36, cy - 14, cx - 20, cy - 12, cx, cy - 13);
  ctx.bezierCurveTo(cx + 20, cy - 12, cx + 36, cy - 14, cx + 34, cy - 2);
  ctx.bezierCurveTo(cx + 37, cy + 10, cx + 20, cy + 11, cx, cy + 10);
  ctx.bezierCurveTo(cx - 20, cy + 11, cx - 37, cy + 10, cx - 34, cy - 2);
  ctx.fillStyle = NIGHT.paper;
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = 'rgba(58,47,110,0.4)';
  ctx.lineWidth = 0.7;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(58,47,110,0.25)';
  ctx.setLineDash([1.4, 1.4]);
  ctx.beginPath();
  ctx.ellipse(cx, cy - 1.5, 29, 8, 0, 0, 7);
  ctx.stroke();
  ctx.setLineDash([]);
  // The moon asleep on it, rising and falling with its breath.
  const my = cy - 12 + breathe * 0.8;
  const r = 9;
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, my, r, 0, 7);
  ctx.arc(cx + 5, my - 3.5, r * 0.82, 0, 7, true);
  ctx.fillStyle = NIGHT.gold;
  ctx.fill('evenodd');
  ctx.restore();
  // Its shut eye and a little blush.
  ctx.strokeStyle = NIGHT.brassD;
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.arc(cx - 4.6, my + 1, 1.7, 0.15, Math.PI - 0.15);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,143,184,0.55)';
  ctx.beginPath();
  ctx.ellipse(cx - 4.2, my + 4.4, 1.6, 0.9, 0, 0, 7);
  ctx.fill();
  // Z's drifting up and fading.
  for (let i = 0; i < 3; i++) {
    const u = (t * 0.45 + i / 3) % 1;
    const zx = cx + 10 + u * 14 + Math.sin(u * 6 + i) * 1.5;
    const zy = my - 6 - u * 22;
    ctx.globalAlpha = Math.sin(u * Math.PI);
    T(ctx, 'z', zx, zy, serif(6 + u * 6, NIGHT.gold));
  }
  ctx.globalAlpha = 1;
}

// A clawfoot tub with bubbles, on the bath card (fuller and foamier while a bath waits for its choice).
function tub(ctx, cx, by, t, foamy) {
  ctx.fillStyle = 'rgba(58,47,110,0.08)';
  ctx.beginPath();
  ctx.ellipse(cx, by + 1, 26, 2.6, 0, 0, 7);
  ctx.fill();
  // Feet.
  ctx.fillStyle = NIGHT.brass;
  for (const fx of [-15, 15]) {
    ctx.beginPath();
    ctx.ellipse(cx + fx, by - 1.5, 2.2, 2.4, 0, 0, 7);
    ctx.fill();
  }
  // The bowl: a soft lavender bath with a rolled cream rim.
  ctx.beginPath();
  ctx.moveTo(cx - 24, by - 16);
  ctx.quadraticCurveTo(cx - 23, by - 2, cx - 10, by - 3);
  ctx.lineTo(cx + 10, by - 3);
  ctx.quadraticCurveTo(cx + 23, by - 2, cx + 24, by - 16);
  ctx.closePath();
  ctx.fillStyle = '#d9cff7';
  ctx.fill();
  ctx.strokeStyle = 'rgba(58,47,110,0.55)';
  ctx.lineWidth = 0.8;
  ctx.stroke();
  rr(ctx, cx - 26, by - 18.5, 52, 4, 2);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.stroke();
  // Foam heaped over the rim.
  const n = foamy ? 7 : 5;
  for (let i = 0; i < n; i++) {
    const fx = cx - 18 + (36 * i) / (n - 1);
    const r = 3.2 + ((i * 7) % 3) * 0.8 + Math.sin(t * 1.5 + i) * 0.25;
    ctx.beginPath();
    ctx.arc(fx, by - 19.5 - (i % 2) * 1.2, r, 0, 7);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.strokeStyle = 'rgba(58,47,110,0.22)';
    ctx.lineWidth = 0.6;
    ctx.stroke();
  }
  // Bubbles drifting up and popping.
  for (let i = 0; i < (foamy ? 5 : 3); i++) {
    const u = (t * 0.35 + i * 0.29) % 1;
    const bx = cx - 12 + i * 7 + Math.sin(u * 7 + i) * 2;
    const yy = by - 24 - u * 16;
    ctx.globalAlpha = Math.sin(u * Math.PI);
    ctx.beginPath();
    ctx.arc(bx, yy, 1.2 + (i % 2) * 0.6, 0, 7);
    ctx.strokeStyle = '#a99ce0';
    ctx.lineWidth = 0.6;
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

// A safety pin (a tucked-in line).
function pin(ctx, x, y) {
  ctx.strokeStyle = NIGHT.brassD;
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + 9, y - 3);
  ctx.arc(x + 9.6, y - 1.6, 1.5, -1.9, 1.3);
  ctx.lineTo(x + 1.4, y + 1.4);
  ctx.stroke();
  ctx.fillStyle = NIGHT.brass;
  ctx.beginPath();
  ctx.arc(x, y + 0.6, 1.4, 0, 7);
  ctx.fill();
}

// One line of a potential, as a ribbon: cream (asleep's dreams pale blue), its prime lines in their tier colour.
function ribbon(ctx, x, y, w, l, { fill = NIGHT.paper, hot = false, tucked = false } = {}) {
  const h = 13;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + w, y);
  ctx.lineTo(x + w - 4, y + h / 2);
  ctx.lineTo(x + w, y + h);
  ctx.lineTo(x, y + h);
  ctx.closePath();
  ctx.fillStyle = hot ? '#ffffff' : fill;
  ctx.fill();
  ctx.strokeStyle = tucked ? NIGHT.brass : 'rgba(58,47,110,0.35)';
  ctx.lineWidth = tucked ? 1.1 : 0.7;
  ctx.stroke();
  const col = l.prime ? RARITIES[l.t].color ?? NIGHT.ink : NIGHT.inkMute;
  if (l.prime) twinkle(ctx, x + 6, y + h / 2, 2.6, col);
  else {
    ctx.fillStyle = NIGHT.inkMute;
    ctx.beginPath();
    ctx.arc(x + 6, y + h / 2, 1, 0, 7);
    ctx.fill();
  }
  const words = `${statName(l.key)} ${statText(l.key, l.v)}`;
  T(ctx, words, x + 11, y + 9.3, { size: 7, wt: l.prime ? 900 : 700, color: l.prime ? col : NIGHT.ink, max: w - (tucked ? 30 : 18) });
  if (tucked) pin(ctx, x + w - 20, y + h / 2 + 1);
}

export function bedtimeWindow(ui, state, world) {
  const win = state.windows.kit;
  if (!windowFrame(ui, win, W, H, 'Bedtime Kit')) return;
  const { ctx } = ui;
  const char = world.char;
  const t = world.now;
  const dt = win.lastDrawn == null ? 0 : Math.max(0, Math.min(0.1, t - win.lastDrawn));
  win.lastDrawn = t;
  win.lift ??= {};
  const have = (id) => countItem(char.inventory, id);
  lining(ctx, win.x + 4, win.y + 18, W - 8, H - 22);
  // (Its own colour still hangs from the band, over the lining.)
  const rb = win.x + W - 52;
  ctx.beginPath();
  ctx.moveTo(rb, win.y + 15);
  ctx.lineTo(rb + 8, win.y + 15);
  ctx.lineTo(rb + 8, win.y + 22);
  ctx.lineTo(rb + 4, win.y + 19.8);
  ctx.lineTo(rb, win.y + 22);
  ctx.closePath();
  ctx.fillStyle = ui.theme.main;
  ctx.fill();
  ctx.strokeStyle = ui.theme.ink;
  ctx.lineWidth = 0.7;
  ctx.stroke();
  const x = win.x + 10;
  let y = win.y + 25;

  // ---- The pieces you wear, and the one from the bag, each in its own little cup ----
  const worn = EQUIP_SLOTS.map((slot) => char.equipment[slot]).filter((it) => it && Object.keys(plainRanges(ITEMS[it.id])).length);
  let cur = win.uid != null ? pieceOf(char, win.uid) : null;
  if (!cur && worn.length) {
    win.uid = worn[0].uid;
    cur = pieceOf(char, win.uid);
  }
  const row = cur && !cur.worn ? [...worn, cur.inst] : worn;
  row.forEach((it, i) => {
    const cx = x + i * 25 + (cur && !cur.worn && i === row.length - 1 ? 4 : 0);
    const on = it.uid === win.uid;
    const hot = hover(ui, cx, y, 23, 23);
    const k = ease(win.lift, it.uid, on ? 1 : hot ? 0.5 : 0, dt, 14);
    const cy = y - k * 2.5;
    // The cup's shadow in the lining, then the cream cup itself.
    ctx.fillStyle = 'rgba(10,6,30,0.4)';
    ctx.beginPath();
    ctx.ellipse(cx + 11.5, y + 23, 10 - k * 1.5, 2.2, 0, 0, 7);
    ctx.fill();
    itemSlot(ctx, cx + 0.5, cy + 0.5, 22, it, { shadow: false, state: on ? 'selected' : hot ? 'hot' : null, r: 8 });
    if (on) twinkle(ctx, cx + 21, cy + 1, 2.6 + Math.sin(t * 3) * 0.5);
    // A roll waiting for its choice: a pink dot on the cup.
    if (it.wait) {
      ctx.fillStyle = NIGHT.pink;
      ctx.beginPath();
      ctx.arc(cx + 20, cy + 20, 2.6, 0, 7);
      ctx.fill();
    }
    if (hot) tooltip(ui, itemTooltip(char, it.id, it));
    if (clicked(ui, cx, y - 3, 23, 26)) {
      win.uid = it.uid;
      win.melt = false;
    }
  });
  // (The piece from the bag stands a little apart: it came out of the satchel, not off her.)
  // What the kit is made of, on the name's line at the right: your sand, in its jar.
  // (Not beside the cups: eleven worn pieces and one from the bag fill that row to its end.)
  const sandN = have(SAND);
  sandJar(ctx, win.x + W - 20, win.y + 66, sandN, t);
  const nw = T(ctx, 'Dream Sand', win.x + W - 30, win.y + 63, { size: 6, wt: 800, color: NIGHT.mute, align: 'right' });
  T(ctx, `${sandN}`, win.x + W - 33 - nw, win.y + 63, serif(10, NIGHT.gold, { align: 'right' }));
  if (hover(ui, win.x + W - 92, win.y + 54, 84, 18)) tooltip(ui, [{ text: 'Dream Sand', bold: true, color: SLEEP }, { text: 'Melt a piece from your bag into it. It makes kit pieces, and buys a Snooze its dreams.', size: 8, color: COLORS.muted }]);
  y += 30;
  if (!cur) {
    card(ctx, x, y + 6, W - 20, 30);
    T(ctx, 'Wear a piece of gear, or pick one in your bag and press Kit.', x + (W - 20) / 2, y + 24, serif(8.5, NIGHT.ink, { align: 'center' }));
    return;
  }
  const { inst } = cur;
  const def = ITEMS[inst.id];
  const rare = inst.rarity ? RARITIES[inst.rarity].color : null;
  T(ctx, `${itemName(inst)}${inst.enh ? `  +${inst.enh}` : ''}`, x + 1, y + 8, serif(10.5, rare ?? NIGHT.text, { max: W - 124 }));
  y += 14;

  // A kit button: how many you have, and making one out of sand when you're out.
  const kitButton = (id, bx, by, bw, label, enabled, run) => {
    const n = have(id);
    const k = KIT[id];
    if (n > 0 || have(SAND) < k.sand) {
      if (button(ui, bx, by, bw, 16, `${label} (${n})`, { primary: n > 0 && enabled, enabled: n > 0 && enabled, size: 7.5 })) run();
      if (hover(ui, bx, by, bw, 16)) tooltip(ui, [{ text: k.name, bold: true, color: k.color }, { text: k.desc, size: 8 }, { text: n ? `You have ${n}.` : `None: monsters of level 25 and up drop them, or make one from ${k.sand} Dream Sand.`, size: 7.5, color: COLORS.muted }]);
    } else {
      if (button(ui, bx, by, bw, 16, `Make one: ${k.sand} sand`, { size: 7 }) && makeKit(char, id)) sfx('itemGet');
      if (hover(ui, bx, by, bw, 16)) tooltip(ui, [{ text: k.name, bold: true, color: k.color }, { text: k.desc, size: 8 }, { text: `Made from ${k.sand} Dream Sand (you have ${have(SAND)}).`, size: 7.5, color: COLORS.muted }]);
    }
  };
  // The choice after a reroll.
  const choice = (bx, by, bw) => {
    if (button(ui, bx, by, bw / 2 - 2, 16, 'Keep old', { size: 7.5 })) keepOld(inst);
    if (button(ui, bx + bw / 2 + 2, by, bw / 2 - 2, 16, 'Take new', { primary: true, size: 7.5 })) {
      takeNew(inst);
      sfx('itemGet');
    }
  };

  // ---- Plain numbers: the bath card ----
  const lw = 152;
  const ph = H - (y - win.y) - 28;
  card(ctx, x, y, lw, ph);
  T(ctx, 'Plain numbers', x + 7, y + 12, serif(8.5, NIGHT.ink));
  const bath = inst.wait?.kind === 'bath' ? inst.wait : null;
  if (bath) T(ctx, 'old  ›  new', x + lw - 7, y + 12, { size: 6, wt: 800, color: NIGHT.inkMute, align: 'right' });
  const { any, ...ranges } = plainRanges(def);
  let ry = y + 18;
  const now = plainOf(inst);
  // (An accessory's one number can change kind in the bath: old kinds and new, side by side.)
  const keys = [...new Set([...now.map((p) => p.key), ...Object.keys(bath?.stats ?? {})])];
  for (const k of keys) {
    const p = now.find((q) => q.key === k);
    T(ctx, statName(k), x + 7, ry + 8, { size: 6.5, wt: 800, color: NIGHT.inkMute, max: 60 });
    const [lo, hi] = ranges[k] ?? [0, 0];
    if (bath) {
      const next = bath.stats[k];
      const d = (next ?? 0) - (p?.v ?? 0);
      T(ctx, `${p ? statText(k, p.v, { sign: false }) : '-'}  ›  ${next != null ? statText(k, next, { sign: false }) : '-'}`, x + lw - 7, ry + 8, { size: 7.5, wt: 900, align: 'right', color: d > 0 ? GREEN : d < 0 ? NIGHT.bad : NIGHT.ink });
    } else {
      // The number, and a fine track showing where in its range it landed (gold near the top).
      const top = p.r >= 0.9;
      T(ctx, `${statText(k, p.v, { sign: false })}${p.plus ? ` +${p.plus}` : ''}`, x + 92, ry + 8, { size: 7.5, wt: 900, align: 'right', color: top ? '#c98a1c' : NIGHT.ink });
      rangeBar(ctx, x + 98, ry + 5, lw - 106, p.r ?? 0, { r: 1.8 });
      if (hover(ui, x + 4, ry, lw - 8, 12)) tooltip(ui, [{ text: statName(k), bold: true }, { text: `Rolls ${rangeText(k, lo, hi)}.${top ? ' This one landed near the top.' : ''}`, size: 8, color: COLORS.muted }]);
    }
    // A dotted rule under each line, as on a card.
    ctx.strokeStyle = 'rgba(58,47,110,0.14)';
    ctx.lineWidth = 0.6;
    ctx.setLineDash([1, 1.6]);
    ctx.beginPath();
    ctx.moveTo(x + 6, ry + 11.5);
    ctx.lineTo(x + lw - 6, ry + 11.5);
    ctx.stroke();
    ctx.setLineDash([]);
    ry += 13.5;
  }
  if (any && !bath) {
    T(ctx, 'A bath can change which number it carries.', x + 7, ry + 7, { size: 6, wt: 700, italic: true, color: NIGHT.inkMute, max: lw - 14 });
    ry += 10;
  }
  // The little tub the salts go in, in the card's free space, bubbles rising off it.
  if (y + ph - 24 - ry > 36) tub(ctx, x + lw / 2, (ry + y + ph - 24) / 2 + 9, t, Boolean(bath));
  if (bath) choice(x + 5, y + ph - 21, lw - 10);
  else kitButton('bath_salts', x + 5, y + ph - 21, lw - 10, 'Bath Salts', !inst.wait, () => {
    if (useBath(char, inst).ok) sfx('itemGet');
  });

  // ---- Potential: its own little bed ----
  const px = x + lw + 6;
  const pw = win.x + W - 10 - px;
  ctx.save();
  rr(ctx, px, y, pw, ph, 6);
  ctx.fillStyle = 'rgba(14,9,40,0.55)';
  ctx.fill();
  ctx.restore();
  stitch(ctx, px + 1.5, y + 1.5, pw - 3, ph - 3, 5, NIGHT.gold2, 0.6);
  const pot = inst.pot;
  if (!pot) {
    T(ctx, 'Potential', px + 7, y + 13, serif(8.5, NIGHT.mute));
    wrapT(ctx, 'Only gear of level 30 and up sleeps on a potential.', px + 7, y + 28, pw - 14, { size: 7, wt: 700, color: NIGHT.mute }, 10);
  } else if (pot.asleep) {
    T(ctx, 'Potential: asleep', px + 7, y + 13, serif(8.5, SLEEP));
    pillow(ctx, px + pw / 2 - 4, y + 44, t);
    T(ctx, `You hear ${SNORES[snore(inst)]}.`, px + pw / 2, y + 70, serif(8, NIGHT.text, { align: 'center', max: pw - 12 }));
    wrapT(ctx, 'The louder the snore, the more awake it will be. An Alarm Clock wakes its three lines.', px + 7, y + 82, pw - 14, { size: 6.5, wt: 700, color: NIGHT.mute }, 9);
    kitButton('alarm_clock', px + 5, y + ph - 21, pw - 10, 'Alarm Clock', true, () => {
      const r = useAlarm(char, inst);
      if (r.ok) {
        sfx('itemGet');
        world.log(`${itemName(inst)} woke up ${RARITIES[r.tier].name}!`, RARITIES[r.tier].color ?? '#d8d0f0');
      }
    });
  } else {
    const tier = RARITIES[pot.tier];
    const snz = inst.wait?.kind === 'snooze' ? inst.wait : null;
    const tw = T(ctx, `Potential: ${tier.name}`, px + 7, y + 13, serif(8.5, tier.color ?? SLEEP));
    twinkle(ctx, px + 12 + tw, y + 9.5, 2.4 + Math.sin(t * 2.4) * 0.5, tier.color ?? SLEEP);
    const sure = sureIn(inst);
    if (sure != null) T(ctx, `sure lift in ${sure}`, px + pw - 7, y + 13, { size: 6, wt: 700, align: 'right', color: NIGHT.mute });
    let ly = y + 19;
    const old = linesOf(inst);
    const next = snz ? linesOf(inst, snz.lines) : null;
    old.forEach((l, i) => {
      const tucked = pot.tuck === i;
      const hot = !snz && hover(ui, px + 5, ly, pw - 10, 13);
      ribbon(ctx, px + 5, ly, pw - 10, l, { hot, tucked });
      if (hot) tooltip(ui, [{ text: tucked ? 'Tucked in' : 'Tuck this line in?', bold: true }, { text: tucked ? 'It stays through every Snooze. Click to let it go.' : 'It stays through every Snooze, which then costs 2 buttons. One line at a time.', size: 8, color: COLORS.muted }]);
      if (!snz && clicked(ui, px + 5, ly, pw - 10, 13)) tuckIn(inst, tucked ? null : i);
      ly += 14.5;
    });
    if (next) {
      T(ctx, snz.lifted ? `It woke more: ${tier.name}! And dreamt of:` : 'It dreamt of:', px + 7, ly + 8, serif(7, snz.lifted ? tier.color ?? SLEEP : NIGHT.blue, { max: pw - 14 }));
      ly += 11;
      next.forEach((l) => {
        ribbon(ctx, px + 5, ly, pw - 10, l, { fill: DREAM });
        ly += 14.5;
      });
      choice(px + 5, y + ph - 21, pw - 10);
    } else {
      // Dream about a kind of line: the Snooze leans to it, for sand.
      T(ctx, 'Dream about', px + 7, ly + 8, { size: 6.5, wt: 800, color: NIGHT.mute });
      const kinds = [null, ...Object.keys(FAMILIES)];
      const labels = { fight: 'a fight', tough: 'tough', lucky: 'treasure' };
      const bw = (pw - 12 + 2) / kinds.length - 2;
      let dx = px + 6;
      for (const k of kinds) {
        const label = k ? labels[k] ?? k : 'anything';
        const on = (win.dream ?? null) === k;
        const hot = hover(ui, dx, ly + 12, bw, 11);
        rr(ctx, dx, ly + 12, bw, 11, 5.5);
        ctx.fillStyle = on ? NIGHT.paper : hot ? NIGHT.felt2 : NIGHT.felt;
        ctx.fill();
        ctx.strokeStyle = on ? NIGHT.brass : NIGHT.seam;
        ctx.lineWidth = 0.8;
        ctx.stroke();
        T(ctx, label, dx + bw / 2, ly + 20, { size: 6, wt: 900, align: 'center', color: on ? NIGHT.ink : NIGHT.mute, max: bw - 2 });
        if (hot) tooltip(ui, [{ text: k ? `Dream about ${FAMILIES[k]}` : 'Dream about anything', bold: true }, { text: k ? `Lines of that kind turn up twice as often. Costs ${DREAM_COST} Dream Sand a Snooze.` : 'No lean, no sand.', size: 8, color: COLORS.muted }]);
        if (clicked(ui, dx, ly + 12, bw, 11)) win.dream = k;
        dx += bw + 2;
      }
      const cost = snoozeCost(inst, win.dream ?? null);
      const can = have('snooze_button') >= cost.buttons && have(SAND) >= cost.sand;
      T(ctx, `A Snooze costs ${cost.buttons} button${cost.buttons > 1 ? 's' : ''}${cost.sand ? ` and ${cost.sand} sand` : ''}.`, px + 7, ly + 35, { size: 6.5, wt: 700, color: can || !have('snooze_button') ? NIGHT.mute : NIGHT.pink, max: pw - 14 });
      kitButton('snooze_button', px + 5, y + ph - 21, pw - 10, 'Snooze Button', can, () => {
        const r = useSnooze(char, inst, Math.random, { dream: win.dream ?? null });
        if (r.ok) sfx('itemGet');
        if (r.lifted) world.log(`${itemName(inst)} woke up more: ${RARITIES[inst.pot.tier].name}!`, RARITIES[inst.pot.tier].color ?? '#d8d0f0');
      });
    }
  }

  // ---- Melting (a piece in the bag only), along the case's front edge ----
  const by = win.y + H - 23;
  const sand = meltSand(inst);
  const say = (s, o = {}) => T(ctx, s, x + 2, by + 11, { size: 6.5, wt: 700, color: NIGHT.mute, max: W - 170, ...o });
  if (cur.worn) say('Take a piece off to melt it into Dream Sand.');
  else if (!sand) say("This piece can't be melted.");
  else if (!win.melt) {
    say(`Melting it gives ${sand} Dream Sand. It is gone for good.`);
    if (button(ui, win.x + W - 74, by, 64, 16, 'Melt', { size: 7.5, theme: 'pink' })) win.melt = true;
  } else {
    say(`Really melt ${fit(ctx, itemName(inst), 110, 6.5)}?`, { wt: 900, color: NIGHT.pink });
    if (button(ui, win.x + W - 142, by, 64, 16, 'Keep it', { size: 7.5 })) win.melt = false;
    if (button(ui, win.x + W - 74, by, 64, 16, `Melt: +${sand}`, { size: 7.5, theme: 'pink' })) {
      const name = itemName(inst);
      const got = melt(char, cur.index);
      win.melt = false;
      if (got) {
        world.log(`Melted ${name} into ${got} Dream Sand.`, '#d8d0f0');
        win.uid = null;
      }
    }
  }
}
