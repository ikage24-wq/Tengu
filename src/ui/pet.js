// The Mochi page (P), on her satchel's leather: which of your Mochi comes along with you
// (world/mochi.js). With none hatched yet, where to get one. Otherwise: one of your Mochi on the left
// sitting on its little felt travel cushion in moonlight (the brass arrows for the others), its
// name, and Take along / Send home; on the right in gold on the leather what it does for you:
// fetching loot (how far it reaches), the Life and Mana it gives you a tonic at, what its form lends
// you while it's out, and its five stats.

import { STAGES } from '../data/mochi-genes.js';
import { expToNext } from '../data/mochi-raise.js';
import { companionOf, takeAlong, sendHome, petReach, formHelp } from '../world/mochi.js';
import { drawMochiAnim } from '../render/mochi-anim.js';
import { COLORS, windowFrame, button, hover, clicked, tooltip, toggle, icon } from './kit.js';
import { STAT_ORDER, STAT_INFO, GRADE_COLOR, RARITY_COLOR, portraitOf, cap } from './mochi-kit.js';
import { NIGHT, T, TW, serif, stitch, stars, twinkle, tag, rr } from './night.js';

const W = 340;
const H = 236;
const WORD = { speed: 'move speed', watk: 'Attack', jump: 'jump', regenPct: 'Life back/s', mp: 'Mana', expPct: 'EXP' };
const helpLine = (values) => Object.entries(values).map(([k, v]) => (k === 'regenPct' || k === 'expPct' ? `+${Math.round(v * 1000) / 10}% ${WORD[k]}` : `+${Math.round(v)} ${WORD[k]}`)).join(', ');

// A heading in gold on the leather, a fine thread after it.
function heading(ctx, words, x, y, w) {
  const tw = T(ctx, words, x, y, serif(8, NIGHT.gold));
  ctx.strokeStyle = NIGHT.gold3;
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.moveTo(x + tw + 5, y - 2.5);
  ctx.lineTo(x + w, y - 2.5);
  ctx.stroke();
}

// Its cushion: a round felt pillow with a gold stitch and two tassels, in a pool of moonlight.
function cushion(ctx, rec, x, y, w, h, time) {
  const cx = x + w / 2;
  ctx.save();
  rr(ctx, x, y, w, h, 12);
  ctx.clip();
  const g = ctx.createRadialGradient(cx, y - 10, 4, cx, y + h * 0.6, h);
  g.addColorStop(0, 'rgba(255,243,207,0.34)');
  g.addColorStop(1, 'rgba(255,243,207,0)');
  ctx.fillStyle = 'rgba(14,10,40,0.45)';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
  stars(ctx, x, y, w, h * 0.55, 9, 53, 0.55, time);
  ctx.restore();
  stitch(ctx, x + 2.5, y + 2.5, w - 5, h - 5, 10, 'rgba(255,215,122,0.3)', 0.6, [1.6, 1.6]);
  const cy = y + h - 26;
  // (The tassels.)
  for (const sx of [-1, 1]) {
    const tx = cx + sx * 40;
    const sw = Math.sin(time * 1.6 + sx) * 1.2;
    ctx.strokeStyle = NIGHT.gold;
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(cx + sx * 34, cy + 2);
    ctx.quadraticCurveTo(tx, cy + 4, tx + sw, cy + 10);
    ctx.stroke();
    ctx.fillStyle = NIGHT.gold;
    ctx.beginPath();
    ctx.ellipse(tx + sw, cy + 12, 1.8, 3, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.save();
  ctx.shadowColor = 'rgba(8,4,30,0.5)';
  ctx.shadowBlur = 5;
  ctx.shadowOffsetY = 2;
  ctx.beginPath();
  ctx.ellipse(cx, cy, 38, 11, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#b24d86';
  ctx.fill();
  ctx.restore();
  ctx.beginPath();
  ctx.ellipse(cx, cy - 1.5, 35, 8.5, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#d0659f';
  ctx.fill();
  ctx.save();
  ctx.setLineDash([1.8, 1.6]);
  ctx.strokeStyle = NIGHT.gold;
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.ellipse(cx, cy - 1, 31, 6.5, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
  // The Mochi, sitting on it.
  ctx.save();
  ctx.translate(cx, cy - 4);
  ctx.scale(2.3, 2.3);
  drawMochiAnim(ctx, portraitOf(rec), 0, 0, time);
  ctx.restore();
  const rar = rec.rarity && rec.rarity !== 'common' ? rec.rarity : null;
  if (rar) {
    const tw = TW(ctx, cap(rar), { size: 6 }) + 16;
    tag(ctx, x + w - tw - 4, y + 5, tw, 11, NIGHT.paper, RARITY_COLOR[rar]);
    T(ctx, cap(rar), x + w - tw / 2 - 2, y + 13, { size: 6, color: RARITY_COLOR[rar], align: 'center' });
  }
}

// A stat on the leather: its icon, name, grade, level and a thread to the next level.
function statLine(ui, x, y, w, rec, st) {
  const { ctx } = ui;
  const s = rec.stats[st];
  const info = STAT_INFO[st];
  ctx.fillStyle = info.color;
  ctx.beginPath();
  ctx.arc(x + 5.5, y + 6.5, 5, 0, Math.PI * 2);
  ctx.fill();
  icon(ctx, info.icon, x + 5.5, y + 6.5, 6.5, '#ffffff');
  T(ctx, info.name, x + 14, y + 9, { size: 6.6, color: NIGHT.text });
  T(ctx, s.grade, x + 57, y + 9.3, serif(8, GRADE_COLOR[s.grade] ?? NIGHT.mute));
  T(ctx, `Lv ${s.level}`, x + 67, y + 9, { size: 6.4, color: NIGHT.mute });
  const bx = x + 92;
  const bw = w - 94;
  const k = s.level >= 99 ? 1 : Math.min(1, (s.exp ?? 0) / expToNext(s.level));
  rr(ctx, bx, y + 5.8, bw, 1.8, 0.9);
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.fill();
  rr(ctx, bx, y + 5.8, Math.max(1.8, bw * k), 1.8, 0.9);
  ctx.fillStyle = info.color;
  ctx.fill();
  if (hover(ui, x, y, w, 13)) tooltip(ui, [{ text: `${info.name}: grade ${s.grade}, Lv ${s.level}`, bold: true }, { text: s.level >= 99 ? 'Top level' : `${Math.round(k * 100)}% to Lv ${s.level + 1}`, color: COLORS.muted }]);
}

// A small brass arrow stud (◀ ▶).
function arrowStud(ui, cx, cy, dir) {
  const { ctx } = ui;
  const hot = hover(ui, cx - 8, cy - 8, 16, 16);
  ctx.beginPath();
  ctx.arc(cx, cy, hot ? 6.4 : 5.8, 0, Math.PI * 2);
  ctx.fillStyle = NIGHT.brass;
  ctx.fill();
  ctx.strokeStyle = NIGHT.brassD;
  ctx.lineWidth = 0.8;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx + dir * 2.6, cy);
  ctx.lineTo(cx - dir * 1.8, cy - 2.8);
  ctx.lineTo(cx - dir * 1.8, cy + 2.8);
  ctx.closePath();
  ctx.fillStyle = NIGHT.ink;
  ctx.fill();
  return clicked(ui, cx - 8, cy - 8, 16, 16);
}

export function petWindow(ui, state, world) {
  const win = state.windows.pet;
  if (!windowFrame(ui, win, W, H, 'Mochi', { icon: 'paw', page: 'night' })) return;
  const { ctx } = ui;
  const char = world.char;
  const x0 = win.x + 4;
  const y0 = win.y + 26;
  const list = (char.garden?.mochi ?? []).filter((r) => r.stage !== 'egg');
  if (!list.length) {
    // None hatched yet: where they come from, on a cream note.
    const nw = W - 60;
    const nx = win.x + 30;
    const ny = y0 + 30;
    ctx.save();
    ctx.shadowColor = NIGHT.shade;
    ctx.shadowBlur = 6;
    ctx.shadowOffsetY = 3;
    rr(ctx, nx, ny, nw, 92, 6);
    ctx.fillStyle = NIGHT.paper;
    ctx.fill();
    ctx.restore();
    T(ctx, 'Your Mochi can come along!', nx + 12, ny + 20, serif(10, NIGHT.ink));
    const words = "Any Mochi from your Mochi Garden can follow you round: it fetches your loot, gives you a tonic when you run low, and a grown one lends you a little of its form. Hatch one in your Garden (through the Mochi gate past Sprout Village's footbridge).";
    let line = '';
    let ly = ny + 36;
    for (const word of words.split(' ')) {
      const t = line ? `${line} ${word}` : word;
      if (TW(ctx, t, { size: 7, wt: 600 }) > nw - 24 && line) {
        T(ctx, line, nx + 12, ly, { size: 7, wt: 600, color: NIGHT.ink });
        ly += 9.5;
        line = word;
      } else line = t;
    }
    T(ctx, line, nx + 12, ly, { size: 7, wt: 600, color: NIGHT.ink });
    twinkle(ctx, nx + nw - 14, ny + 14, 4, '#e0659f');
    return;
  }
  const out = companionOf(char);
  if (!list.includes(win.pick)) win.pick = out ?? list[0];
  const rec = win.pick;
  // ----- The left: the Mochi on its cushion -----
  const lw = 120;
  cushion(ctx, rec, x0, y0, lw, 120, world.now);
  const along = out === rec && Boolean(char.pet?.out);
  T(ctx, rec.name ?? STAGES[rec.stage] ?? 'Mochi', x0 + lw / 2, y0 + 136, serif(11, NIGHT.gold, { align: 'center', max: lw - 30 }));
  const st = along ? 'Out with you' : 'In the Garden';
  const sw = TW(ctx, st, { size: 6.2 }) + 16;
  tag(ctx, x0 + lw / 2 - sw / 2, y0 + 141, sw, 11, along ? '#e7f6ec' : NIGHT.paper, along ? '#2f8f52' : NIGHT.inkMute);
  T(ctx, st, x0 + lw / 2 + 3, y0 + 149, { size: 6.2, color: along ? '#2f8f52' : NIGHT.ink, align: 'center' });
  if (button(ui, x0 + 14, y0 + 157, lw - 28, 18, along ? 'Send home' : 'Take along', { size: 8, primary: !along, iconName: along ? 'door' : 'paw' })) {
    if (along) sendHome(char);
    else takeAlong(char, rec);
  }
  if (list.length > 1) {
    const at = list.indexOf(rec);
    if (arrowStud(ui, x0 + 22, y0 + 189, -1)) win.pick = list[(at + list.length - 1) % list.length];
    if (arrowStud(ui, x0 + lw - 22, y0 + 189, 1)) win.pick = list[(at + 1) % list.length];
    T(ctx, `${at + 1} / ${list.length}`, x0 + lw / 2, y0 + 191.5, { size: 6.5, color: NIGHT.mute, align: 'center' });
  }
  // ----- The right: how it helps (the settings are kept with whoever's out), its form, its stats -----
  const rx = x0 + lw + 12;
  const rw = win.x + W - 6 - rx;
  let y = y0 + 8;
  heading(ctx, 'Helps you', rx, y, rw);
  y += 6;
  const opts = char.pet?.opts ?? (win.opts ??= { loot: true, hp: 40, mp: 25 });
  T(ctx, 'Fetch loot', rx, y + 9, { size: 7, color: NIGHT.text });
  opts.loot = toggle(ui, rx + 58, y + 1, opts.loot);
  T(ctx, `reaches ${petReach(rec).range}px`, rx + rw, y + 9, { size: 6.2, color: NIGHT.mute, align: 'right' });
  if (hover(ui, rx, y, rw, 14)) tooltip(ui, [{ text: 'Fetches your loot', bold: true }, { text: 'The faster a runner, the further it reaches and the quicker it fetches.', color: COLORS.muted }]);
  y += 17;
  const stepper = (label, key, color) => {
    T(ctx, label, rx, y + 9, { size: 7, color });
    if (button(ui, rx + 58, y, 16, 13, '-', { size: 8 })) opts[key] = Math.max(0, opts[key] - 5);
    T(ctx, opts[key] ? `below ${opts[key]}%` : 'off', rx + 106, y + 9.5, serif(7.6, NIGHT.gold, { align: 'center' }));
    if (button(ui, rx + 138, y, 16, 13, '+', { size: 8 })) opts[key] = Math.min(90, opts[key] + 5);
    y += 16;
  };
  stepper('Life tonic', 'hp', NIGHT.life);
  stepper('Mana tonic', 'mp', NIGHT.mana);
  y += 10;
  // What its form lends you.
  heading(ctx, 'Its form lends you', rx, y, rw);
  y += 4;
  const help = formHelp(rec);
  if (help) {
    T(ctx, help.name, rx, y + 8, { size: 6.8, color: NIGHT.mute, max: rw });
    T(ctx, helpLine(help.values), rx, y + 18, { size: 7, color: '#7ff0b8', max: rw });
    y += 24;
  } else {
    T(ctx, 'Nothing yet: a grown Mochi lends a little of its form.', rx, y + 9, { size: 6.4, color: NIGHT.mute, max: rw });
    y += 16;
  }
  y += 8;
  heading(ctx, 'Stats', rx, y, rw);
  y += 4;
  for (const s2 of STAT_ORDER) {
    statLine(ui, rx, y, rw, rec, s2);
    y += 13;
  }
}
