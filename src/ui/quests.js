// The quest log (L) and the HUD quest tracker.
//
// The log is her letters, a page of her satchel. Tabs pick the story, quests in progress, ones you
// can pick up (plus the next few you're close to the level for), and ones you've finished; the
// notes down the left each wear a pushpin (a progress ring, a tick, a "!" or a lock), and the
// picked one is read on the right as an open letter: who gave it and where, the story, each thing
// it asks with where to work on it, what it pays, and a pin for the tracker.
//
// The tracker is a card in the top-right corner with the pinned quests (every quest in progress
// until you pin your own). Counts pop when they move, a finished quest says who to report to,
// the card can be dragged anywhere by its header (the spot is saved), folded, or closed (the
// quest log and Options turn it back on), and clicking a quest opens the log on it.

import { QUESTS } from '../data/quests.js';
import { NPCS } from '../data/npcs.js';
import { MOBS } from '../data/mobs.js';
import { ITEMS } from '../data/items.js';
import { MAPS } from '../data/maps.js';
import { questTarget, setRoute } from '../world/routes.js';
import { questState, objectiveText, objectiveProgress, rewardId, trackedQuests, isTracked, toggleTracked, npcMap, objectiveHint, reportTo } from '../core/quests.js';
import { COLORS, THEMES, windowFrame, button, tabs, text, box, bar, hover, clicked, tooltip, wrap, well, icon, fit, toggle, itemSlot, font, textFont } from './kit.js';
import { itemTooltip } from './tooltips.js';
import { NIGHT, T, TN, TW, SERIF, serif, tag, rr, twinkle, coin, ease } from './night.js';
import { settings, saveSettings } from '../core/settings.js';

const GREEN = '#2f8f52';

// A hunt or a fetch names what it wants ("Turnip Tot"); an errand says the whole thing ("Talk to Pip").
const errand = (o) => o.type !== 'kill' && o.type !== 'collect';
const objName = (o) => {
  const { verb, name } = objectiveText(o);
  return errand(o) ? `${verb} ${name}` : name;
};
const giverName = (q) => NPCS[q.giver]?.name ?? '';
const giverPlace = (q) => MAPS[npcMap(q.giver)]?.name ?? '';
// (Who you report to once it's done: usually the giver.)
const reportName = (q) => NPCS[reportTo(q.id)]?.name ?? '';
const reportPlace = (q) => MAPS[npcMap(reportTo(q.id))]?.name ?? '';

// How far along a quest is (0..1), across all its objectives.
function progressOf(char, id) {
  const objs = objectiveProgress(char, id);
  if (!objs.length) return 1;
  return objs.reduce((n, o) => n + o.have / o.count, 0) / objs.length;
}

// The quests on each tab. In progress lists finished ones (ready to hand in) first. Available
// also shows quests you're up to ten levels short of, locked, so you can plan ahead; quests still
// behind another one stay hidden.
function questLists(char) {
  const ids = Object.keys(QUESTS);
  const st = Object.fromEntries(ids.map((id) => [id, questState(char, id)]));
  const live = ids.filter((id) => st[id] === 'active' || st[id] === 'ready').sort((a, b) => (st[b] === 'ready') - (st[a] === 'ready'));
  const open = ids.filter((id) => st[id] === 'available');
  const soon = ids
    .filter((id) => st[id] === 'locked' && QUESTS[id].minLevel <= char.level + 10 && (!QUESTS[id].prereq || char.quests[QUESTS[id].prereq]?.state === 'done'))
    .sort((a, b) => QUESTS[a].minLevel - QUESTS[b].minLevel);
  const done = ids.filter((id) => st[id] === 'done');
  // The story: every chapter step reached so far, in order, and the next one coming up.
  const story = ids.filter((id) => QUESTS[id].story && (st[id] !== 'locked' || soon.includes(id)));
  const side = (list) => list.filter((id) => !QUESTS[id].story);
  return [story, live, side([...open, ...soon]), side(done)];
}

// A quest's pushpin, coloured by where it stands: a pink pin with a progress ring while it's
// yours, a green one with a tick when ready (mint once done), a gold one with "!" to pick up, and
// a grey one with a lock when not yet.
function pushpin(ctx, st, x, y, p) {
  const r = 6;
  const fill = { ready: '#46b27a', done: '#9fdcc0', available: NIGHT.brass, locked: '#cfc6dc' }[st] ?? '#ff8fb8';
  ctx.save();
  ctx.shadowColor = 'rgba(40,28,90,0.35)';
  ctx.shadowBlur = 2;
  ctx.shadowOffsetY = 1.2;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.restore();
  ctx.beginPath();
  ctx.arc(x - 1.8, y - 1.8, 1.6, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,255,255,0.65)';
  ctx.fill();
  if (st === 'ready' || st === 'done') icon(ctx, 'check', x + 0.3, y + 0.3, 7.5, st === 'done' ? '#2f7f5a' : '#ffffff');
  else if (st === 'available') T(ctx, '!', x, y + 3, { size: 8.5, wt: 900, color: NIGHT.ink, align: 'center' });
  else if (st === 'locked') icon(ctx, 'lock', x, y + 0.3, 6.5, '#ffffff');
  else {
    // Yours: a ring round the pin fills as it goes.
    ctx.lineCap = 'round';
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = 'rgba(255,143,184,0.3)';
    ctx.beginPath();
    ctx.arc(x, y, r + 2.2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#e0527f';
    ctx.beginPath();
    ctx.arc(x, y, r + 2.2, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(0.04, p));
    ctx.stroke();
    ctx.lineCap = 'butt';
  }
}

// Words wrapped in any voice (night.js T): returns the y under the last line.
function wrapT(ctx, str, x, y, width, o, lh) {
  let line = '';
  for (const word of String(str).split(' ')) {
    const test = line ? `${line} ${word}` : word;
    if (TW(ctx, test, o) > width && line) {
      T(ctx, line, x, y, o);
      y += lh;
      line = word;
    } else line = test;
  }
  if (line) {
    T(ctx, line, x, y, o);
    y += lh;
  }
  return y;
}

// ---------- Quest log ----------
// Her letters, on the satchel's leather. Each quest is a note someone gave her, pinned in a column
// down the left with a pushpin that says where it stands; the picked one slides out and is read
// in full on the right as an open letter with the giver's wax seal: the story in her handwriting
// voice, a checklist of what it asks with a thread for each count, a P.S. of what it pays, and
// Go / Pin at the foot.

const W = 312;
const H = 240;
const LIST_W = 118;
const ROW = 25;
const TABS = ['Story', 'In progress', 'Available', 'Done'];
const EMPTY = ['The story begins with Mira in Sprout Village (look for the ★).', 'Nothing in progress. Look for villagers with a "!" over their heads.', 'No new quests right now. Level up and check back!', 'Finished quests are kept here.'];
const INK = NIGHT.ink;
const HAND = (size, color = INK) => ({ size, fam: SERIF, italic: true, wt: 500, color });

export function questsWindow(ui, state, world) {
  const win = state.windows.quests;
  const dt = win.lastDrawn == null ? 0 : Math.max(0, Math.min(0.1, world.now - win.lastDrawn));
  win.lastDrawn = world.now;
  if (!windowFrame(ui, win, W, H, 'Quests', { page: 'night' })) return;
  const { ctx } = ui;
  const char = world.char;
  const lists = questLists(char);
  win.tab ??= 1;
  const tab = tabs(ui, win.x + 6, win.y + 25, TABS.map((l, i) => (i ? `${l} ${lists[i].length}` : l)), win.tab, { total: W - 14, h: 14 });
  if (tab !== win.tab) Object.assign(win, { tab, sel: null, scroll: 0 });
  const list = lists[win.tab];
  if (!list.includes(win.sel)) win.sel = list[0] ?? null;

  // The notes, scrolled by the wheel; the chosen quest stays in view when picked from the tracker.
  const lx = win.x + 4;
  const ly = win.y + 46;
  const lh = H - 50;
  // Under the notes: the switch for the tracker in play.
  const sy = win.y + H - 18;
  T(ctx, 'Show in play', lx + 4, sy + 9.5, { size: 6.5, color: NIGHT.mute });
  const show = toggle(ui, lx + LIST_W - 30, sy, settings.questTracker);
  if (show !== settings.questTracker) {
    settings.questTracker = show;
    saveSettings();
  }
  const rows = Math.floor((lh - 20) / ROW);
  if (win.reveal) {
    const i = list.indexOf(win.sel);
    if (i >= 0) win.scroll = Math.max(0, i - rows + 1);
    win.reveal = false;
  }
  if (hover(ui, lx, ly, LIST_W, lh)) win.scroll = (win.scroll ?? 0) + ui.mouse.wheel;
  win.scroll = Math.max(0, Math.min(win.scroll ?? 0, list.length - rows));
  if (!list.length) wrapT(ctx, EMPTY[win.tab], lx + 4, ly + 12, LIST_W - 8, { size: 6.8, color: NIGHT.mute }, 10);
  const more = list.length > rows;
  win.slide ??= {};
  list.slice(win.scroll, win.scroll + rows).forEach((id, i) => {
    if (listNote(ui, char, id, lx, ly + i * ROW, LIST_W - (more ? 6 : 0), id === win.sel, win, dt)) win.sel = id;
  });
  if (more) {
    // A gold thread down the side with a bead for where you are.
    const tx = lx + LIST_W - 2;
    const th = rows * ROW - 3;
    ctx.strokeStyle = NIGHT.gold3;
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(tx, ly);
    ctx.lineTo(tx, ly + th);
    ctx.stroke();
    const by = ly + 3 + ((th - 6) * win.scroll) / Math.max(1, list.length - rows);
    ctx.beginPath();
    ctx.arc(tx, by, 2.4, 0, Math.PI * 2);
    ctx.fillStyle = NIGHT.gold;
    ctx.fill();
  }

  const dx = lx + LIST_W + 8;
  letter(ui, char, win.sel, dx, win.y + 45, win.x + W - 4 - dx, H - 47, world);
}

// One note in the column: its pushpin, name, and a line on where it stands. Returns true when
// clicked. The picked one slides out toward the letter (eased), the hovered one a little.
function listNote(ui, char, id, x, y, w, on, win, dt) {
  const { ctx } = ui;
  const q = QUESTS[id];
  const st = questState(char, id);
  const hot = hover(ui, x, y, w, ROW - 2);
  const ready = st === 'ready';
  const k = ease(win.slide, id, on ? 1 : hot ? 0.45 : 0, dt, 14);
  // (Each note sits a hair crooked, always the same way for the same quest.)
  let h = 0;
  for (const c of id) h = (h * 31 + c.charCodeAt(0)) | 0;
  const tilt = ((((h % 5) + 5) % 5) - 2) * 0.005 * (1 - k);
  const nx = x + k * 4;
  ctx.save();
  ctx.translate(nx + w / 2, y + ROW / 2);
  ctx.rotate(tilt);
  ctx.translate(-(nx + w / 2), -(y + ROW / 2));
  ctx.shadowColor = NIGHT.shade;
  ctx.shadowBlur = 2 + k * 4;
  ctx.shadowOffsetY = 1 + k * 1.5;
  rr(ctx, nx, y, w - 4, ROW - 3, 3);
  ctx.fillStyle = on ? NIGHT.paper : hot ? '#f6eedc' : '#e9dfca';
  ctx.fill();
  ctx.shadowColor = 'transparent';
  if (on) {
    ctx.strokeStyle = NIGHT.gold;
    ctx.lineWidth = 1.1;
    ctx.stroke();
  }
  // (A folded corner.)
  ctx.beginPath();
  ctx.moveTo(nx + w - 10, y + ROW - 3);
  ctx.lineTo(nx + w - 4, y + ROW - 9);
  ctx.lineTo(nx + w - 10, y + ROW - 9);
  ctx.closePath();
  ctx.fillStyle = 'rgba(58,47,110,0.12)';
  ctx.fill();
  pushpin(ctx, st, nx + 10, y + 10.5, progressOf(char, id));
  const pinned = (st === 'active' || ready) && isTracked(char, id);
  const nameW = w - 30 - (pinned ? 8 : 0);
  T(ctx, q.name, nx + 21, y + 9.5, { size: 7.2, color: st === 'locked' ? NIGHT.inkMute : ready ? GREEN : INK, max: nameW });
  if (pinned) twinkle(ctx, nx + w - 11, y + 6.5, 3, '#e0527f');
  let sub;
  if (ready) sub = `Report to ${reportName(q)}`;
  else if (st === 'active') {
    const o = objectiveProgress(char, id).find((x) => x.have < x.count);
    sub = o ? (errand(o) ? objName(o) : `${objName(o)} ${o.have}/${o.count}`) : `${Math.round(progressOf(char, id) * 100)}%`;
  } else if (st === 'available') sub = q.story ? `Chapter ${q.chapter} · ${giverName(q)}` : `${giverName(q)}, ${giverPlace(q)}`;
  else if (st === 'locked') sub = `Opens at Lv ${q.minLevel}`;
  else sub = giverName(q);
  T(ctx, sub, nx + 21, y + 18, { size: 6, wt: ready ? 800 : 600, color: ready ? GREEN : NIGHT.inkMute, max: w - 30 });
  ctx.restore();
  return clicked(ui, x, y, w, ROW - 2);
}

// A heading in her hand with a wavy line drawn after it.
function heading(ctx, label, x, y, w) {
  const lw = T(ctx, label, x, y, serif(7.6, INK)) + 4;
  ctx.strokeStyle = 'rgba(58,47,110,0.25)';
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  for (let i = 0; i <= 24; i++) {
    const px = x + lw + ((w - lw) * i) / 24;
    const py = y - 2.5 + Math.sin(i * 1.3) * 0.6;
    if (i) ctx.lineTo(px, py);
    else ctx.moveTo(px, py);
  }
  ctx.stroke();
}

// The chosen quest as an open letter.
function letter(ui, char, id, x0, y0, w0, h0, world = null) {
  const { ctx } = ui;
  ctx.save();
  ctx.shadowColor = NIGHT.shade;
  ctx.shadowBlur = 6;
  ctx.shadowOffsetY = 3;
  rr(ctx, x0, y0, w0, h0, 6);
  ctx.fillStyle = NIGHT.paper;
  ctx.fill();
  ctx.restore();
  rr(ctx, x0, y0, w0, h0, 6);
  ctx.strokeStyle = 'rgba(58,47,110,0.55)';
  ctx.lineWidth = 0.9;
  ctx.stroke();
  // (A soft fold across the middle, like a letter just opened.)
  const fg = ctx.createLinearGradient(0, y0 + h0 * 0.46, 0, y0 + h0 * 0.54);
  fg.addColorStop(0, 'rgba(58,47,110,0)');
  fg.addColorStop(0.5, 'rgba(58,47,110,0.04)');
  fg.addColorStop(1, 'rgba(58,47,110,0)');
  ctx.fillStyle = fg;
  ctx.fillRect(x0 + 1, y0 + h0 * 0.46, w0 - 2, h0 * 0.08);
  if (!id) {
    const cx = x0 + w0 / 2;
    const cy = y0 + h0 / 2 - 8;
    icon(ctx, 'scroll', cx, cy, 20, 'rgba(58,47,110,0.3)');
    T(ctx, 'No letters here yet', cx, cy + 26, serif(8.5, NIGHT.inkMute, { align: 'center' }));
    return;
  }
  const q = QUESTS[id];
  const st = questState(char, id);
  const live = st === 'active' || st === 'ready';
  const x = x0 + 9;
  const w = w0 - 18;
  let y = y0 + 16;

  // The giver's wax seal on the corner, with the level it needs under it.
  const lvOk = char.level >= q.minLevel;
  const sx = x0 + w0 - 15;
  const sy = y0 + 14;
  ctx.beginPath();
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    const r = 9.5 + (i % 2 ? 0.9 : -0.3);
    ctx.lineTo(sx + Math.cos(a) * r, sy + Math.sin(a) * r);
  }
  ctx.closePath();
  ctx.fillStyle = q.story ? '#b88a2a' : '#d4497c';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(sx, sy, 6.8, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 0.8;
  ctx.stroke();
  T(ctx, (giverName(q)[0] ?? '?').toUpperCase(), sx, sy + 3.3, serif(9, '#fff3f7', { align: 'center' }));

  // Name, and who gave it where.
  T(ctx, q.name, x, y, serif(10, st === 'ready' ? GREEN : INK, { max: w - 26 }));
  y += 10;
  const fw = T(ctx, `from ${giverName(q)}, ${giverPlace(q)}`, x, y, { size: 6.2, wt: 700, color: NIGHT.inkMute, max: w - 52 });
  T(ctx, `·  Lv ${q.minLevel}`, x + Math.min(fw, w - 52) + 4, y, { size: 6.2, wt: 900, color: lvOk ? NIGHT.inkMute : COLORS.bad });

  // The story, as the giver told it, in her handwriting voice.
  y = wrapT(ctx, q.text, x, y + 11, w, HAND(7.2, '#5b4a8a'), 8.8) + 2;

  // What it asks: a checklist, each count with a thread while it's hers.
  heading(ctx, 'To do', x, y, w);
  y += 4;
  const objs = objectiveProgress(char, id);
  if (!objs.length) {
    T(ctx, `Talk to ${giverName(q)}.`, x + 10, y + 8, { size: 7, color: INK });
    y += 12;
  }
  for (const o of objs) {
    const done = live && o.have >= o.count;
    const { verb } = objectiveText(o);
    const label = errand(o) ? objName(o) : live ? `${verb} ${objName(o)}` : `${verb} ${o.count} ${objName(o)}`;
    // The tick box, drawn by hand.
    rr(ctx, x + 1, y + 2.5, 6, 6, 1.2);
    ctx.strokeStyle = done ? GREEN : 'rgba(58,47,110,0.6)';
    ctx.lineWidth = 0.8;
    ctx.stroke();
    if (done) {
      ctx.strokeStyle = GREEN;
      ctx.lineWidth = 1.4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x + 2, y + 5.5);
      ctx.lineTo(x + 4, y + 7.8);
      ctx.lineTo(x + 8.5, y + 1);
      ctx.stroke();
      ctx.lineCap = 'butt';
    }
    T(ctx, label, x + 11, y + 8, { size: 7, color: done ? GREEN : INK, max: w - 40 });
    if (live) {
      T(ctx, `${o.have}/${o.count}`, x + w - 1, y + 8.3, serif(7.4, done ? GREEN : '#c43c78', { align: 'right' }));
      const tw = w - 12;
      rr(ctx, x + 11, y + 10.5, tw, 1.8, 0.9);
      ctx.fillStyle = '#ece4f6';
      ctx.fill();
      rr(ctx, x + 11, y + 10.5, Math.max(1.8, (tw * Math.min(o.have, o.count)) / o.count), 1.8, 0.9);
      ctx.fillStyle = done ? '#46b27a' : '#ff8fb8';
      ctx.fill();
      y += 4;
    }
    const hint = objectiveHint(o);
    if (hint) {
      icon(ctx, 'map', x + 14, y + 13.6, 6, NIGHT.inkMute);
      T(ctx, hint, x + 19, y + 16, { size: 6, wt: 600, color: NIGHT.inkMute, max: w - 20 });
      y += 8;
    }
    y += 12;
  }

  // What it pays, as a P.S.: the items in felt pockets (hover for details), then EXP and gold.
  y += 4;
  T(ctx, 'P.S.', x, y + 9, serif(7.6, INK));
  let ix = x + 20;
  for (const r of q.rewards.items) {
    const rid = rewardId(char, r);
    itemSlot(ctx, ix, y, 18, { id: rid, qty: r.qty, variant: r.variant === 'roll' ? null : r.variant ?? null }, { shadow: false });
    if (hover(ui, ix, y, 18, 18)) tooltip(ui, itemTooltip(char, rid));
    ix += 20;
  }
  const rx = ix + 3;
  twinkle(ctx, rx + 3, y + 5, 3.4, '#e0a52f');
  T(ctx, `${q.rewards.exp.toLocaleString()} EXP`, rx + 9, y + 7.5, { size: 6.8, color: INK });
  coin(ctx, rx + 3, y + 14, 2.8);
  T(ctx, `${q.rewards.gold.toLocaleString()} gold`, rx + 9, y + 16.5, { size: 6.8, color: INK });

  // Footer: what to do next, Go and the tracker pin.
  const fy = y0 + h0 - 21;
  const pinW = live ? 46 : 0;
  let note;
  let color = NIGHT.inkMute;
  if (st === 'ready') {
    note = `Report to ${reportName(q)} in ${reportPlace(q)}!`;
    color = GREEN;
  } else if (st === 'active') note = `${Math.round(progressOf(char, id) * 100)}% done`;
  else if (st === 'available') note = `Talk to ${giverName(q)} in ${giverPlace(q)} to start.`;
  else if (st === 'locked') note = `Reach Lv ${q.minLevel} to start.`;
  else {
    note = 'Done, with thanks!';
    color = GREEN;
  }
  // "Go": the guide leads you to wherever the quest wants you next.
  const target = world && (live || st === 'available') ? questTarget(char, id) : null;
  const goW = target && target !== world.map.id ? 28 : 0;
  wrapT(ctx, note, x, fy + 7, w - pinW - goW - 6, { size: 6.6, wt: 800, color }, 8);
  if (goW && button(ui, x + w - pinW - goW - 3, fy, goW, 17, 'Go', { primary: true, theme: 'pink', size: 7.5 })) setRoute(world, target);
  if (live) {
    const on = isTracked(char, id);
    if (button(ui, x + w - pinW, fy, pinW, 17, on ? 'Pinned' : 'Pin', { primary: on, size: 7.2, iconName: 'pin' })) toggleTracked(char, id);
  }
}

// ---------- Tracker ----------

// Each objective's last count and when it last went up, so the count can pop.
const seen = new Map();
const POP = 0.6;

// Where the card was last drawn (for the layout editor, ui/layout.js).
export let trackerBox = null;
export function drawQuestTracker(ui, state, world) {
  const log = state.windows.quests;
  if (log.open) return;
  const char = world.char;
  const ids = trackedQuests(char);
  if (!ids.length) return;
  const { ctx } = ui;
  const th = THEMES.mint;
  const t = world.now;
  const cards = ids.map((id) => ({ id, q: QUESTS[id], ready: questState(char, id) === 'ready', objs: objectiveProgress(char, id) }));
  const cardH = (c) => 14 + (c.ready ? 10 : c.objs.length * 12);
  const folded = Boolean(state.trackerFolded);
  const w = 138;
  const h = 15 + (folded ? 0 : cards.reduce((n, c) => n + cardH(c) + 2, 0) + 1);
  // Where it sits: the top right, or wherever it was dragged (kept on screen).
  const pos = settings.trackerPos;
  const x = Math.max(0, Math.min(640 - w, pos ? pos.x : 640 - w - 6));
  const y = Math.max(0, Math.min(360 - 15, pos ? pos.y : 6));
  // Windows drawn over the tracker take the clicks there.
  const m = ui.mouse;
  const covered = Object.values(state.windows).some((win) => win.open && win.w && m.x >= win.x && m.x < win.x + win.w && m.y >= win.y && m.y < win.y + win.h);
  const press = (bx, by, bw, bh) => !covered && clicked(ui, bx, by, bw, bh);

  trackerBox = { x, y, w, h };
  // (The night look: no panel. Her quests are cream paper tags pinned down the right edge, under a
  // little title written over the world.)
  const hotHead = !covered && hover(ui, x, y, w - 28, 14);
  icon(ctx, 'scroll', x + 9, y + 7.5, 8, hotHead || state.trackerDrag ? '#fff3cf' : NIGHT.gold);
  TN(ctx, 'Quests', x + 16, y + 10.5, serif(8, hotHead || state.trackerDrag ? '#fff3cf' : NIGHT.gold));
  TN(ctx, `${ids.length}`, x + 46, y + 10.3, { size: 6.4, wt: 900, color: NIGHT.mute });
  // Two small buttons at the right of the header: fold (an arrow) and close (an x).
  const fx = x + w - 27;
  const cx = x + w - 14;
  for (const [bx, kind] of [[fx, 'fold'], [cx, 'close']]) {
    const hot = !covered && hover(ui, bx, y + 2, 11, 11);
    ctx.beginPath();
    ctx.arc(bx + 5.5, y + 7.5, 5, 0, Math.PI * 2);
    ctx.fillStyle = hot ? NIGHT.felt2 : 'rgba(47,39,104,0.75)';
    ctx.fill();
    ctx.strokeStyle = hot ? NIGHT.gold : NIGHT.gold2;
    ctx.lineWidth = 0.8;
    ctx.stroke();
    ctx.fillStyle = NIGHT.gold;
    ctx.strokeStyle = NIGHT.gold;
    const ax = bx + 5.5;
    const ay = y + 7.5;
    ctx.beginPath();
    if (kind === 'close') {
      ctx.lineWidth = 1.4;
      ctx.lineCap = 'round';
      ctx.moveTo(ax - 2, ay - 2);
      ctx.lineTo(ax + 2, ay + 2);
      ctx.moveTo(ax + 2, ay - 2);
      ctx.lineTo(ax - 2, ay + 2);
      ctx.stroke();
      ctx.lineCap = 'butt';
    } else {
      // Down while open, left when folded.
      if (folded) {
        ctx.moveTo(ax + 1.8, ay - 2.4);
        ctx.lineTo(ax + 1.8, ay + 2.4);
        ctx.lineTo(ax - 1.8, ay);
      } else {
        ctx.moveTo(ax - 2.4, ay - 1.4);
        ctx.lineTo(ax + 2.4, ay - 1.4);
        ctx.lineTo(ax, ay + 2.2);
      }
      ctx.fill();
    }
    if (hot) tooltip(ui, [{ text: kind === 'close' ? 'Close the tracker' : folded ? 'Show quests' : 'Fold away', bold: true }, ...(kind === 'close' ? [{ text: 'Turn it back on in the quest log (L)', color: COLORS.muted, size: 7 }] : [])]);
    if (press(bx, y + 2, 11, 11)) {
      if (kind === 'fold') state.trackerFolded = !folded;
      else {
        settings.questTracker = false;
        saveSettings();
        world.log('Quest tracker hidden. Turn it back on in the quest log (L).', '#bff0dc');
        return;
      }
    }
  }
  // Dragging the header moves the card; letting go saves the spot.
  if (press(x, y, w - 28, 14)) state.trackerDrag = { dx: m.x - x, dy: m.y - y };
  if (state.trackerDrag) {
    if (m.down) {
      settings.trackerPos = { x: Math.round(Math.max(0, Math.min(640 - w, m.x - state.trackerDrag.dx))), y: Math.round(Math.max(0, Math.min(360 - 15, m.y - state.trackerDrag.dy))) };
    } else {
      state.trackerDrag = null;
      saveSettings();
    }
  } else if (hotHead) tooltip(ui, [{ text: 'Drag to move', bold: true }]);
  if (folded) return;

  let cy = y + 16;
  for (const c of cards) {
    const ch = cardH(c);
    const hot = !covered && hover(ui, x + 3, cy, w - 6, ch);
    // Each quest a cream tag, its hole on the left; a finished one glows mint.
    ctx.save();
    ctx.shadowColor = c.ready ? 'rgba(127,240,184,0.7)' : 'rgba(20,12,50,0.35)';
    ctx.shadowBlur = c.ready ? 6 : 3;
    ctx.shadowOffsetY = c.ready ? 0 : 1.5;
    ctx.globalAlpha *= hot ? 1 : 0.94;
    tag(ctx, x + 3, cy, w - 6, ch, c.ready ? '#effcf3' : hot ? '#ffffff' : NIGHT.paper, NIGHT.ink);
    ctx.restore();
    // A quest that just finished glows for a moment.
    const doneKey = `${c.id}|ready`;
    const was = seen.get(doneKey);
    if (!was || was.have !== c.ready) seen.set(doneKey, { have: c.ready, at: was && c.ready ? t : -9 });
    const glow = Math.max(0, 1 - (t - seen.get(doneKey).at) / 1.2);
    if (glow > 0) {
      ctx.globalAlpha = glow * 0.6;
      box(ctx, x + 1.5, cy - 1.5, w - 3, ch + 3, { fill: null, edge: COLORS.good, r: 7, width: 2.5 });
      ctx.globalAlpha = 1;
    }
    T(ctx, c.q.name, x + 15, cy + 9.8, serif(7.6, c.ready ? GREEN : NIGHT.ink, { max: w - (c.ready ? 44 : 32) }));
    if (c.ready) {
      icon(ctx, 'check', x + w - 11, cy + 6.5, 8, COLORS.good);
      const bob = Math.sin(t * 5) * 1;
      T(ctx, `➜ Report to ${reportName(c.q)}`, x + 15 + Math.max(0, bob), cy + 19.5, { size: 6.4, wt: 900, color: GREEN, max: w - 28 });
    } else {
      c.objs.forEach((o, i) => {
        const key = `${c.id}|${i}`;
        const prev = seen.get(key);
        if (!prev || prev.have !== o.have) seen.set(key, { have: o.have, at: prev && o.have > prev.have ? t : -9 });
        const pop = Math.max(0, 1 - (t - seen.get(key).at) / POP);
        const done = o.have >= o.count;
        const oy = cy + 13 + i * 12;
        if (done) icon(ctx, 'check', x + 17, oy + 3.6, 6, COLORS.good);
        else {
          ctx.fillStyle = NIGHT.pink;
          ctx.beginPath();
          ctx.arc(x + 17, oy + 3.6, 1.3, 0, Math.PI * 2);
          ctx.fill();
        }
        T(ctx, objName(o), x + 21, oy + 6, { size: 6.4, wt: 700, color: done ? GREEN : NIGHT.ink, max: w - 58 });
        // The count grows and settles back when it moves.
        const size = 6.4 * (1 + 0.45 * pop * pop);
        T(ctx, `${o.have}/${o.count}`, x + w - 9, oy + 6 + pop, { size, wt: 900, align: 'right', color: done ? GREEN : pop > 0 ? '#d0447a' : NIGHT.ink });
        // Progress: a fine thread that fills pink (mint when done), a twinkle at its tip as it moves.
        const pw = w - 30;
        const fr = Math.min(1, o.have / o.count);
        rr(ctx, x + 21, oy + 8.4, pw, 1.8, 0.9);
        ctx.fillStyle = '#ece4f6';
        ctx.fill();
        if (fr > 0) {
          rr(ctx, x + 21, oy + 8.4, Math.max(1.8, pw * fr), 1.8, 0.9);
          ctx.fillStyle = done ? '#5fd08f' : '#ff8fb8';
          ctx.fill();
        }
        if (pop > 0) twinkle(ctx, x + 21 + pw * fr, oy + 9.3, 3.4 * pop, NIGHT.gold);
        // A party member's kill or find: a little rose heart and their name rise off the count.
        const credit = world.partyCredit?.[`${c.id}|${o.mob ?? o.item}`];
        const age = credit ? t - credit.at : 9;
        if (age < 2.2) {
          const u = age / 2.2;
          ctx.globalAlpha = Math.min(1, age * 6) * (1 - u * u);
          const rise = (1 - Math.pow(1 - u, 3)) * 5;
          const label = `+${credit.name}`;
          ctx.font = font(5.5, true);
          const lw = ctx.measureText(label).width;
          const lx = x + w - 30 - lw;
          icon(ctx, 'heart', lx - 4, oy + 3 - rise, 5, '#ff6b9a');
          text(ctx, label, lx, oy + 5 - rise, { size: 5.5, bold: true, color: '#e0659f' });
          ctx.globalAlpha = 1;
        }
      });
    }
    // A map pin: the guide trail straight to where the quest wants you now.
    const to = questTarget(char, c.id);
    const px = x + w - (c.ready ? 24 : 12);
    const pinHot = to && !covered && hover(ui, px - 5, cy + 1, 11, 11);
    if (to) {
      const guiding = world.route?.to === to;
      if (pinHot || guiding) {
        ctx.beginPath();
        ctx.arc(px, cy + 6.5, 5.2, 0, Math.PI * 2);
        ctx.fillStyle = guiding ? NIGHT.felt : '#f3ecfb';
        ctx.fill();
        ctx.strokeStyle = guiding ? NIGHT.gold : 'rgba(58,47,110,0.4)';
        ctx.lineWidth = 0.8;
        ctx.stroke();
      }
      icon(ctx, 'map', px, cy + 6.5, 7, guiding ? NIGHT.gold : NIGHT.ink);
    }
    if (pinHot) tooltip(ui, [{ text: world.route?.to === to ? 'Stop the guide' : `Show the way: ${MAPS[to].name}`, bold: true }]);
    else if (hot) tooltip(ui, [{ text: c.q.name, bold: true }, { text: 'Click to open the quest log', color: COLORS.muted, size: 7 }]);
    if (to && press(px - 5, cy + 1, 11, 11)) setRoute(world, world.route?.to === to ? null : to);
    else if (press(x + 3, cy, w - 6, ch)) {
      Object.assign(log, { open: true, tab: QUESTS[c.id].story ? 0 : 1, sel: c.id, reveal: true });
    }
    cy += ch + 2;
  }
}
