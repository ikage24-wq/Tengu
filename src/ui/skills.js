// The Skills page (K), on her satchel's leather: her patch sampler.
//
// Every skill of a job is a patch. A learned one is sewn on: felt in the skill's own hue, a gold
// running stitch, its level as a thread filling along the bottom. One she could learn now is only
// traced on the leather in gold chalk stitches that breathe; one out of reach is a faint grey
// tracing. A small brass stud with a + sits on any patch a point can go into, and a cream key tag
// on its corner says which hotkey it's on. The job books are bookmark tabs on top, her skill points
// a spool of gold thread beside them.
// The picked skill is written out in full on a cream pattern card on the right: what it does now
// and at the next level, what it needs, which hotkey it's on, and Level up / Max. Skills drag onto
// the hotkey patches (or click one and press a hotkey) to bind them.

import { SKILLS } from '../data/skills.js';
import { JOBS, jobChain, FIRST_JOB_LEVEL } from '../data/jobs.js';
import { learnSkill, canLearn, maxSkill, replaced } from '../core/character.js';
import { drawSkillIcon, skillTone } from '../render/icons.js';
import { COLORS, windowFrame, button, tabs, hover, clicked, tooltip, wrap, icon } from './kit.js';
import { describeSkill } from './tooltips.js';
import { hotkeyAt } from './hud.js';
import { NIGHT, T, TW, serif, stitch, twinkle, tag, ease, rr as nrr } from './night.js';

const W = 336;
const H = 236;
const SAMPLER_W = 152;
const PW = 72;
const PH = 58;
const GREEN = '#2f9f58';

const kindOf = (s) => (s.type === 'passive' ? 'passive' : s.type === 'buff' ? 'buff' : 'active');
const KIND_NAMES = { passive: 'Passive', buff: 'Buff', active: 'Active' };

// The hotkey a skill is bound to, as its label ("Q"), or null.
const hotkeyOf = (char, id) => {
  const k = Object.entries(char.hotkeys ?? {}).find(([, b]) => b?.skill === id)?.[0];
  return k ? k.replace('Key', '').replace('Digit', '') : null;
};

// Why you can't put a point into a skill right now, or null if you can.
function learnBlocker(char, s) {
  const lv = char.skills[s.id] ?? 0;
  if (lv >= s.maxLevel) return 'Mastered';
  if (!jobChain(char.job).includes(s.job)) return `Learned as a ${JOBS[s.job].name}`;
  if (char.sp <= 0) return 'No SP: level up for more';
  return null;
}

// A colour mixed toward another (0 = a, 1 = b).
const mix = (a, b, k) => {
  const p = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  const A = p(a);
  const B = p(b);
  return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * k)).join(',')})`;
};
const toneOf = (s) => skillTone(s.id) ?? ['#f4dcf4', '#ad62bb'];

// The skill's icon, greyed when out of reach.
function skillIcon(ctx, s, cx, cy, scale, lit, hot) {
  const half = 8 * scale;
  if (hot && lit) ctx.filter = 'brightness(1.12) saturate(1.15)';
  ctx.globalAlpha = lit ? 1 : 0.45;
  drawSkillIcon(ctx, s.id, cx - half, cy - half, scale);
  ctx.filter = 'none';
  if (!lit) {
    ctx.globalCompositeOperation = 'saturation';
    ctx.fillStyle = '#808080';
    ctx.fillRect(cx - half, cy - half, half * 2, half * 2);
    ctx.globalCompositeOperation = 'source-over';
  }
  ctx.globalAlpha = 1;
}

// Her skill points: a brass spool wound with gold thread.
function spool(ui, x, y, sp) {
  const { ctx } = ui;
  const wound = Math.min(1, sp / 20);
  nrr(ctx, x, y + 1, 10, 13, 2);
  ctx.fillStyle = NIGHT.brassD;
  ctx.fill();
  nrr(ctx, x + 1.5, y + 7 - 5 * Math.max(0.2, wound), 7, 10 * Math.max(0.2, wound), 2);
  ctx.fillStyle = sp ? NIGHT.gold : 'rgba(255,215,122,0.25)';
  ctx.fill();
  for (const yy of [y, y + 13]) {
    nrr(ctx, x - 1.5, yy, 13, 2.4, 1.2);
    ctx.fillStyle = NIGHT.brass;
    ctx.fill();
  }
  T(ctx, `${sp}`, x + 14, y + 10.5, serif(9.5, sp ? NIGHT.gold : NIGHT.mute));
  T(ctx, 'SP', x + 15 + TW(ctx, `${sp}`, serif(9.5)), y + 10.5, { size: 6, color: NIGHT.mute });
  if (hover(ui, x - 2, y - 1, 34, 17)) tooltip(ui, [{ text: 'Skill points', bold: true }, { text: 'Each level up gives you more. Sew them into a patch with its + stud.', size: 8, color: COLORS.muted }]);
}

export function skillsWindow(ui, state, world) {
  const win = state.windows.skills;
  // A drag in flight ends when the window closes.
  if (win.lastDrawn == null || world.now - win.lastDrawn > 0.25) win.carry = null;
  const dt = win.lastDrawn == null ? 0 : Math.max(0, Math.min(0.1, world.now - win.lastDrawn));
  win.lastDrawn = world.now;
  if (!windowFrame(ui, win, W, H, 'Skills', { page: 'night' })) return;
  const { ctx } = ui;
  const char = world.char;
  const m = ui.mouse;
  const ox = win.x;
  const oy = win.y;
  const chain = jobChain(char.job);
  win.tab = Math.min(win.tab ?? chain.length - 1, chain.length - 1);

  // ---- The job books, and her thread ----
  const sx = ox + 4;
  const tabW = Math.min(50, Math.floor((SAMPLER_W - 40) / chain.length) - 2);
  const was = win.tab;
  // (Each book's tab as wide as its name needs, out of the same row: a long name ("Thunderguard") isn't squeezed small.)
  win.tab = tabs(ui, sx + 2, oy + 25, chain.map((j) => JOBS[j].short ?? JOBS[j].name), win.tab, { h: 14, total: chain.length * (tabW + 2) - 2 });
  if (win.tab !== was) win.pick = null;
  const job = chain[win.tab];
  spool(ui, sx + SAMPLER_W - 20 - TW(ctx, `${char.sp}`, serif(9.5)) - TW(ctx, 'SP', { size: 6 }), oy + 24, char.sp);

  // (The stat-only skills grow by themselves, and a replaced one is gone: neither is listed.)
  // (Not the duel's specials: they're the duel test bed's, world/melee.js SPECIALS, 2026-12-04.)
  const all = Object.values(SKILLS).filter((s) => s.job === job && !s.grows && !s.special && !replaced(char, s.id));
  if (!all.some((s) => s.id === win.pick)) win.pick = all[0]?.id ?? null;

  // ---- The sampler ----
  const gy = oy + 46;
  const rows = 3;
  const per = rows * 2;
  win.scroll ??= {};
  if (hover(ui, sx, gy, SAMPLER_W, rows * (PH + 4))) win.scroll[job] = (win.scroll[job] ?? 0) + Math.sign(m.wheel || 0) * 2;
  const pages = Math.max(0, Math.ceil((all.length - per) / 2));
  const top = (win.scroll[job] = Math.max(0, Math.min(pages * 2, win.scroll[job] ?? 0)));
  win.lift ??= {};
  all.slice(top, top + per).forEach((s, i) => samplerPatch(ui, state, world, s, sx + (i % 2) * (PW + 6), gy + Math.floor(i / 2) * (PH + 4), win, dt));
  if (pages) T(ctx, `${top / 2 + 1}/${pages + 1}  scroll`, sx + SAMPLER_W / 2, oy + H - 2, { size: 5.5, color: NIGHT.mute, align: 'center' });

  // ---- The pattern card ----
  const dx = sx + SAMPLER_W + 8;
  patternCard(ui, state, world, SKILLS[win.pick], dx, oy + 24, ox + W - 4 - dx, H - 26, win);

  if (job === 'novice' && char.level >= FIRST_JOB_LEVEL && chain.length === 1) {
    const ty = oy + H - 22;
    tag(ctx, sx, ty, SAMPLER_W, 15);
    T(ctx, `Lv ${FIRST_JOB_LEVEL}: pick a job! (M for the map)`, sx + SAMPLER_W / 2 + 4, ty + 10.5, { size: 6.8, color: NIGHT.ink, align: 'center', max: SAMPLER_W - 16 });
  }

  // ---- Dragging a skill onto the hotkey patches ----
  if (win.carry) {
    const d = win.carry;
    if (m.down) {
      if (!d.live && Math.hypot(m.x - d.x0, m.y - d.y0) > 4) d.live = true;
    } else {
      const key = d.live ? hotkeyAt(m.x, m.y) : null;
      if (key) bindSkill(world, d.id, key);
      win.carry = null;
    }
  }
  if (win.carry?.live) {
    const s = SKILLS[win.carry.id];
    ctx.globalAlpha = 0.92;
    drawSkillIcon(ctx, s.id, m.x - 8, m.y - 10);
    ctx.globalAlpha = 1;
    const label = hotkeyAt(m.x, m.y) ? 'Sew it on' : 'Drop on a hotkey';
    const tw = TW(ctx, label, { size: 6.5 }) + 16;
    tag(ctx, m.x - tw / 2, m.y - 26, tw, 12);
    T(ctx, label, m.x + 3, m.y - 17.5, { size: 6.5, color: NIGHT.ink, align: 'center' });
  }
}

// Binds a skill to a hotkey, taking it off any other key first.
function bindSkill(world, id, key) {
  const char = world.char;
  for (const [k, b] of Object.entries(char.hotkeys)) if (b?.skill === id) delete char.hotkeys[k];
  char.hotkeys[key] = { skill: id };
  world.log(`${SKILLS[id].name} set to ${key.replace('Key', '').replace('Digit', '')}.`, '#d4cbe8');
}

// One patch on the sampler: sewn on when learned, chalk-traced when not; its name, its level thread,
// its hotkey tag, and a + stud when a point can go in.
function samplerPatch(ui, state, world, s, x, y, win, dt) {
  const { ctx } = ui;
  const char = world.char;
  const lv = char.skills[s.id] ?? 0;
  const open = canLearn(char, s.id);
  const on = win.pick === s.id;
  const binding = state.selectedSkill === s.id;
  const hot = hover(ui, x, y, PW, PH) && !hover(ui, x + PW - 15, y - 3, 18, 18);
  const [light, deep] = toneOf(s);
  // (It lifts a touch, eased, when hovered or picked.)
  const lift = ease(win.lift, s.id, on || hot ? 1 : 0, dt, 14);
  const py = y - lift * 1.5;
  if (lv) {
    ctx.save();
    ctx.shadowColor = NIGHT.shade;
    ctx.shadowBlur = 3 + lift * 4;
    ctx.shadowOffsetY = 1.5 + lift * 1.5;
    nrr(ctx, x, py, PW, PH, 9);
    ctx.fillStyle = mix(deep, NIGHT.felt, 0.55);
    ctx.fill();
    ctx.restore();
    const g = ctx.createLinearGradient(0, py, 0, py + PH);
    g.addColorStop(0, 'rgba(255,255,255,0.1)');
    g.addColorStop(1, 'rgba(0,0,0,0.12)');
    nrr(ctx, x, py, PW, PH, 9);
    ctx.fillStyle = g;
    ctx.fill();
    ctx.strokeStyle = NIGHT.seam;
    ctx.lineWidth = 0.9;
    ctx.stroke();
    stitch(ctx, x + 2, py + 2, PW - 4, PH - 4, 7, on ? NIGHT.gold : NIGHT.gold2, on ? 0.8 : 0.6, [1.8, 1.5]);
  } else {
    // Not sewn on yet: a tracing in chalk stitches (breathing gold when a point can go in).
    const k = open ? 0.55 + 0.45 * Math.sin(world.now * 3.2) : 0;
    nrr(ctx, x, py, PW, PH, 9);
    ctx.fillStyle = open ? `rgba(255,215,122,${0.05 + k * 0.05})` : 'rgba(255,255,255,0.03)';
    ctx.fill();
    stitch(ctx, x + 1, py + 1, PW - 2, PH - 2, 8, open ? `rgba(255,215,122,${0.45 + k * 0.4})` : 'rgba(185,174,224,0.35)', open ? 0.9 : 0.7, [2.6, 2.2]);
  }
  if (on || binding) {
    ctx.save();
    ctx.shadowColor = binding ? '#fff3cf' : NIGHT.gold;
    ctx.shadowBlur = 6;
    nrr(ctx, x - 0.5, py - 0.5, PW + 1, PH + 1, 9.5);
    ctx.strokeStyle = binding ? '#fff3cf' : NIGHT.gold;
    ctx.lineWidth = 1.1;
    ctx.stroke();
    ctx.restore();
  }
  skillIcon(ctx, s, x + PW / 2, py + 19, 1.5, lv || open, hot);
  T(ctx, s.name, x + PW / 2, py + 41, { size: 6.4, color: lv ? NIGHT.text : open ? NIGHT.gold : NIGHT.mute, align: 'center', max: PW - 10 });
  // The level, as a thread filling along the bottom.
  const tx = x + 9;
  const tw = PW - 18;
  nrr(ctx, tx, py + 47, tw, 2, 1);
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.fill();
  if (lv) {
    nrr(ctx, tx, py + 47, Math.max(2, (tw * lv) / s.maxLevel), 2, 1);
    ctx.fillStyle = lv >= s.maxLevel ? NIGHT.gold : light;
    ctx.fill();
  }
  T(ctx, lv >= s.maxLevel ? 'mastered' : `${lv}/${s.maxLevel}`, x + PW / 2, py + 55.5, { size: 5.4, color: lv >= s.maxLevel ? NIGHT.gold : NIGHT.mute, align: 'center' });
  if (lv >= s.maxLevel) twinkle(ctx, x + PW / 2 + TW(ctx, 'mastered', { size: 5.4 }) / 2 + 4, py + 53.5, 2.2);
  // Its hotkey: a cream key tag on the corner.
  const key = hotkeyOf(char, s.id);
  if (key) {
    const kw = Math.max(9, TW(ctx, key, { size: 5.6, wt: 900 }) + 5);
    nrr(ctx, x - 2, py - 3, kw, 9, 3);
    ctx.fillStyle = NIGHT.paper;
    ctx.fill();
    ctx.strokeStyle = NIGHT.ink;
    ctx.lineWidth = 0.8;
    ctx.stroke();
    T(ctx, key, x - 2 + kw / 2, py + 3.6, { size: 5.6, wt: 900, color: NIGHT.ink, align: 'center' });
  }
  // The + stud.
  if (open) {
    const bx = x + PW - 6;
    const by = py + 6;
    const bhot = hover(ui, bx - 8, by - 8, 16, 16);
    ctx.save();
    ctx.shadowColor = NIGHT.gold;
    ctx.shadowBlur = bhot ? 7 : 3;
    ctx.beginPath();
    ctx.arc(bx, by, bhot ? 6.4 : 5.6, 0, Math.PI * 2);
    ctx.fillStyle = NIGHT.brass;
    ctx.fill();
    ctx.restore();
    ctx.strokeStyle = NIGHT.brassD;
    ctx.lineWidth = 0.9;
    ctx.stroke();
    T(ctx, '+', bx, by + 3.2, { size: 9, wt: 900, color: NIGHT.ink, align: 'center' });
    if (bhot) tooltip(ui, [{ text: `Raise ${s.name}`, bold: true }]);
    if (clicked(ui, bx - 8, by - 8, 16, 16)) {
      learnSkill(char, s.id);
      win.pick = s.id;
      return;
    }
  }
  if (hot && !on) tooltip(ui, [{ text: s.name, bold: true }, { text: `${KIND_NAMES[kindOf(s)]} \u00b7 Lv ${lv}/${s.maxLevel}`, size: 8, color: COLORS.muted }, ...(!lv && !open ? [{ text: learnBlocker(char, s) ?? '', size: 8, color: COLORS.muted }] : [])]);
  if (clicked(ui, x, y, PW, PH)) {
    win.pick = s.id;
    // A learned skill you cast is picked up: drag it to a hotkey, or press one now.
    if (lv && s.type !== 'passive') {
      state.selectedSkill = binding ? null : s.id;
      win.carry = { id: s.id, x0: ui.mouse.x, y0: ui.mouse.y, live: false };
    }
  }
}

// The picked skill on a cream pattern card.
function patternCard(ui, state, world, s, x, y, w, h, win) {
  const { ctx } = ui;
  const char = world.char;
  ctx.save();
  ctx.shadowColor = NIGHT.shade;
  ctx.shadowBlur = 6;
  ctx.shadowOffsetY = 3;
  nrr(ctx, x, y, w, h, 7);
  ctx.fillStyle = NIGHT.paper;
  ctx.fill();
  ctx.restore();
  nrr(ctx, x, y, w, h, 7);
  ctx.strokeStyle = 'rgba(58,47,110,0.55)';
  ctx.lineWidth = 0.9;
  ctx.stroke();
  // (A pattern card's dashed cut line just inside.)
  stitch(ctx, x + 3, y + 3, w - 6, h - 6, 5, 'rgba(58,47,110,0.2)', 0.6, [3, 2.4]);
  if (!s) return;
  const lv = char.skills[s.id] ?? 0;
  const open = canLearn(char, s.id);
  const kind = kindOf(s);
  const [light, deep] = toneOf(s);
  // The patch, big, in a felt circle.
  const ix = x + 24;
  const iy = y + 24;
  const hot = Math.hypot(ui.mouse.x - ix, ui.mouse.y - iy) < 17;
  ctx.save();
  ctx.shadowColor = 'rgba(58,47,110,0.3)';
  ctx.shadowBlur = 4;
  ctx.shadowOffsetY = 2;
  ctx.beginPath();
  ctx.arc(ix, iy, 16.5, 0, Math.PI * 2);
  ctx.fillStyle = lv ? mix(deep, NIGHT.felt, 0.5) : '#e9e2f3';
  ctx.fill();
  ctx.restore();
  ctx.beginPath();
  ctx.arc(ix, iy, 14.5, 0, Math.PI * 2);
  ctx.setLineDash([1.8, 1.5]);
  ctx.strokeStyle = lv ? NIGHT.gold2 : 'rgba(58,47,110,0.3)';
  ctx.lineWidth = 0.7;
  ctx.stroke();
  ctx.setLineDash([]);
  skillIcon(ctx, s, ix, iy, 1.7, lv || open, hot);
  if (hot && lv && s.type !== 'passive') tooltip(ui, [{ text: 'Drag onto a hotkey to bind', bold: true }]);
  if (lv && s.type !== 'passive' && Math.hypot(ui.mouse.x - ix, ui.mouse.y - iy) < 17 && clicked(ui, ix - 17, iy - 17, 34, 34)) win.carry = { id: s.id, x0: ui.mouse.x, y0: ui.mouse.y, live: false };
  const tx = x + 46;
  const tw = w - 52;
  T(ctx, s.name, tx, y + 17, serif(10.5, lv ? NIGHT.ink : NIGHT.inkMute, { max: tw }));
  T(ctx, `${KIND_NAMES[kind]}  \u00b7  ${JOBS[s.job].name}`, tx, y + 26, { size: 6.3, color: NIGHT.inkMute, max: tw });
  // The level thread, big.
  const gw = tw - 26;
  nrr(ctx, tx, y + 31, gw, 3, 1.5);
  ctx.fillStyle = '#ece4f6';
  ctx.fill();
  if (lv) {
    nrr(ctx, tx, y + 31, Math.max(3, (gw * lv) / s.maxLevel), 3, 1.5);
    ctx.fillStyle = lv >= s.maxLevel ? NIGHT.brass : deep;
    ctx.fill();
  }
  T(ctx, `${lv}/${s.maxLevel}`, tx + tw, y + 35, serif(7.5, lv ? NIGHT.ink : NIGHT.inkMute, { align: 'right' }));

  // What it does, then now and next.
  let ly = wrap(ctx, s.desc ?? '', x + 9, y + 52, w - 18, { size: 7, color: NIGHT.ink, lineHeight: 9 }) + 3;
  const block = (label, body, color, fill) => {
    const lines = Math.max(1, Math.ceil(TW(ctx, body, { size: 7, wt: 400 }) / (w - 46)));
    const bh = 6 + lines * 9;
    nrr(ctx, x + 6, ly - 7, w - 12, bh, 6);
    ctx.fillStyle = fill;
    ctx.fill();
    T(ctx, label, x + 10, ly, serif(7, color));
    ly = wrap(ctx, body, x + 34, ly, w - 42, { size: 7, color: NIGHT.ink, lineHeight: 9 }) + 5;
  };
  if (lv > 0) block('Now', describeSkill(s.id, lv), GREEN, '#e7f6ec');
  if (lv < s.maxLevel) block(lv ? 'Next' : 'Lv 1', describeSkill(s.id, lv + 1), '#c43c78', '#fdebf2');
  const notes = [s.weapons && `Needs ${s.weapons.join(' or ')}`, s.lock && `Roots you ${s.lock}s`].filter(Boolean).join('  \u00b7  ');
  if (notes) T(ctx, notes, x + 9, ly + 2, { size: 6.3, color: NIGHT.inkMute, max: w - 18 });

  // Footer: the hotkey, and Level up / Max.
  const fy = y + h - 22;
  const key = hotkeyOf(char, s.id);
  let hint;
  // A proc sets itself off in a fight; other passives are simply always on.
  if (s.type === 'passive' && s.at(1, s.maxLevel).proc) hint = 'Goes off by itself';
  else if (s.type === 'passive') hint = 'Always on';
  else if (!lv) hint = 'Learn to use it';
  else if (state.selectedSkill === s.id) hint = 'Now press a key';
  else if (key) hint = 'Its hotkey';
  else hint = 'Drag to a hotkey';
  let hx = x + 9;
  if (key && s.type !== 'passive') {
    const kw = Math.max(11, TW(ctx, key, { size: 7, wt: 900 }) + 6);
    nrr(ctx, hx, fy + 3, kw, 11, 3);
    ctx.fillStyle = NIGHT.felt;
    ctx.fill();
    stitch(ctx, hx + 1, fy + 4, kw - 2, 9, 2, NIGHT.gold2);
    T(ctx, key, hx + kw / 2, fy + 11.2, { size: 7, wt: 900, color: NIGHT.gold, align: 'center' });
    hx += kw + 4;
  }
  const mastered = lv >= s.maxLevel;
  T(ctx, hint, hx, fy + 11, { size: 6.5, color: state.selectedSkill === s.id ? '#c43c78' : NIGHT.inkMute, max: x + w - (mastered ? 68 : 100) - hx });
  const why = learnBlocker(char, s);
  // Mastered: a gold ribbon instead of a dead button.
  if (mastered) {
    const rx = x + w - 64;
    nrr(ctx, rx, fy + 1, 58, 15, 4);
    ctx.fillStyle = NIGHT.felt;
    ctx.fill();
    stitch(ctx, rx + 1.5, fy + 2.5, 55, 12, 3, NIGHT.gold, 0.7);
    twinkle(ctx, rx + 9, fy + 8.5, 3.2);
    T(ctx, 'Mastered', rx + 34, fy + 11.5, serif(7.5, NIGHT.gold, { align: 'center' }));
    return;
  }
  if (button(ui, x + w - 60, fy, 54, 17, lv ? 'Level up' : 'Learn', { enabled: open, primary: open, size: 7.5 })) learnSkill(char, s.id);
  if (!open && why && hover(ui, x + w - 60, fy, 54, 17)) tooltip(ui, [{ text: why, bold: true }]);
  // Max: every point it can take, in one click.
  if (button(ui, x + w - 89, fy, 27, 17, 'Max', { enabled: open, size: 7.5 })) {
    const n = maxSkill(char, s.id);
    world.log(`${s.name} Lv ${char.skills[s.id]}${char.skills[s.id] < s.maxLevel ? ` (out of SP after ${n})` : ' \u00b7 Mastered!'}`, '#d4cbe8');
  }
  if (hover(ui, x + w - 89, fy, 27, 17)) tooltip(ui, [{ text: open ? `Spend up to ${Math.min(char.sp, s.maxLevel - lv)} SP` : why ?? '', bold: true }]);
}
