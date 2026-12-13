// Always-on HUD: status bar, hotkeys, minimap, buffs, quest tracker, message log, map banner.

import { awayNow } from '../world/nightmarket.js';
import { drawAnnounce } from '../render/fightui.js';
import { SKILLS, skillAt } from '../data/skills.js';
import { JOBS } from '../data/jobs.js';
import { expToNext } from '../core/exp.js';
import { countItem } from '../core/inventory.js';
import { HOTKEYS } from '../core/character.js';
import { drawItemIcon, drawSkillIcon } from '../render/icons.js';
import { COLORS, THEMES, softShadow, text, box, bar, hover, clicked, tooltip, icon, sparkle, font, roundRect, lighten, darken, paper, tape, sticker, photoCorners, roughRect } from './kit.js';
import { calmOf, soothes, CALM, SOUR } from '../world/calm.js';
import { drawHero } from '../render/hero.js';
import { settings, saveSettings } from '../core/settings.js';
import { partyMembers } from '../world/party.js';
import { fightWay } from '../world/companions/brain.js';
import { price } from '../world/chatter.js';
import { itemTooltip, skillTooltip } from './tooltips.js';
import { DUNGEONS } from '../data/dungeons.js';
import { cooldownLeft, cooldownOf } from '../world/combat.js';
import { HITS_WINDOW } from '../world/world.js';
import { taskProgress, clock } from '../world/dungeon.js';
import { groundAt, npcFoot } from '../world/physics.js';
import { MATERIALS } from '../render/terrain.js';
import { questMarker } from './npc.js';
import { drawQuestTracker, trackerBox } from './quests.js';
import { beginPiece, endPiece, piece, intoPiece, outOfPiece, layoutOf, placed } from './layout.js';
import { hudZoom, anchored, hudBox, hudBoxes, stepDown, TOUCH_SPOTS, FRAME } from './uisize.js';
import { keyName, physOf, ACTIONS } from '../core/keys.js';
import { padOf, buttonName } from '../core/pad.js';
import { drawPadGlyph, padGlyphW } from './padglyph.js';
import { THEMES as SCENE_THEMES } from '../render/scenery.js';
import { TRY } from '../core/tryouts.js';
import { currentLesson, skipLesson } from '../world/tutorial.js';
import { othersHere } from '../net/online.js';
import { drawClock, CLOCK_BOX } from './clock.js';
import { inParty } from '../net/together.js';
import { drawMinimapPings } from './grouping.js';
import { peekAlpha, peekSpots } from './peek.js';
import { NEAR_BONUS } from '../world/teamwork.js';
import { standings, derbyClock } from '../world/derby.js';
import { NIGHT, T, TW, TN, serif, thread, sagY, patch, felt, stitch, tag, stars, twinkle, pie, rr, coin, ease, swingStep } from './night.js';

// (The key a hotkey is on now, after any rebinding.)
const KEY_LABEL = (code) => keyName(physOf(code));
const LAV = THEMES.lavender;
// The bottom of the screen, in the night look (ui/night.js): no trays, nothing that blocks the
// world. Her face sits in a little moon in the corner with Life and Mana as two glowing arcs round
// it; her skills hang as felt patches from a gold thread; the menus are charms on her key ring;
// EXP is a gold thread along the very bottom edge.
const TRAY_Y = 322;
const TRAY_H = 34;
const BOX_Y = 312;
const BOX_H = 48;
const PORT = { x: 25, y: 331, r: 13.5 };
// Hotkeys: twelve patches, a little gap before the four item keys.
const HK_X1 = 172;
const HK_STEP = 23;
const HK_D = 19;
const HK_GAP = 6;
const HK_TY = 318;
const HK_SAG = 1.4;
const hkX = (i) => HK_X1 + 12 + i * HK_STEP + (i >= 8 ? HK_GAP : 0);
const HK_X2 = hkX(HOTKEYS.length - 1) + 12;
const hkTop = (i) => sagY(HK_X1, HK_X2, HK_TY, HK_SAG, hkX(i)) + 4.5;
// The key ring: one charm per menu, alternating round, star and pouch shapes.
const RING_X1 = 466;
const RING_X2 = 634;
const RING_Y = 322;
const RING_STEP = 20.3;
const ringX = (i) => RING_X1 + 13 + i * RING_STEP;
const RING_MENUS = [['Hero', 'stats', 'U', 'user'], ['Bag', 'bag', 'I', 'bag'], ['Skills', 'skills', 'K', 'book'], ['Quests', 'quests', 'L', 'scroll'], ['World Map', 'worldmap', 'M', 'map'], ['Mochi', 'pet', 'P', 'heart'], ['Friends', 'online', 'N', 'friends'], ['Options', 'options', 'Esc', 'gear']];
// Every menu (the phone's grid and the satchel's ribbons show them all).
export const ALL_MENUS = [['Hero', 'stats', 'U', 'user'], ['Bag', 'bag', 'I', 'bag'], ['Skills', 'skills', 'K', 'book'], ['Quests', 'quests', 'L', 'scroll'], ['Life Skills', 'life', 'G', 'leaf'], ['World Map', 'worldmap', 'M', 'map'], ['Mochi', 'pet', 'P', 'heart'], ['Friends', 'online', 'N', 'friends'], ['Collection', 'collection', 'B', 'crown'], ['Cash Shop', 'cashshop', 'O', 'gift'], ['Options', 'options', 'Esc', 'gear']];
const BAG_CHARM = { x: ringX(1), y: RING_Y + 14 };
// The charm's outline: round, a soft star, or the bag's pouch.
function charmPath(ctx, i, key, cx, cy, k = 1) {
  ctx.beginPath();
  if (key === 'bag') ctx.roundRect(cx - 8 * k, cy - 7.5 * k, 16 * k, 15 * k, 5 * k);
  else if (i % 2) {
    for (let n = 0; n < 10; n++) {
      const a = (n / 10) * Math.PI * 2 - Math.PI / 2;
      const r = (n % 2 ? 6.2 : 8.6) * k;
      ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
    }
    ctx.closePath();
  } else ctx.arc(cx, cy, 7.6 * k, 0, Math.PI * 2);
}

// A number counting to its new value over about a third of a second (the feel switch `easeBars`, item 18).
function counted(hud, key, value, dt) {
  if (!TRY.easeBars || hud[key] == null || Math.abs(value - hud[key]) < 0.5) return (hud[key] = value);
  hud[key] = value + (hud[key] - value) * Math.exp(-dt * 12);
  return Math.round(hud[key]);
}

// Bar feedback, from how a value changed since last frame: the chunk just lost holds for a
// moment and then drains; a heal flashes the bar white and sweeps a shine across it; a blow
// nudges it, and one of a tenth of the bar or more shakes it hard.
function meter(state, key, ratio, t) {
  const hud = (state.hud ??= {});
  const m = (hud[key] ??= { v: ratio, trail: ratio, hold: 0, at: t, healAt: -9, hitAt: -9, hurtAt: -9 });
  const dt = Math.max(0, Math.min(0.1, t - m.at));
  m.at = t;
  if (ratio > m.v + 0.0005) {
    if (ratio - m.v > 0.02) m.healAt = t;
    m.gainAt = t;
    m.trail = Math.max(m.trail, ratio);
  } else if (ratio < m.v - 0.0005) {
    if (m.trail <= m.v + 0.001) m.hold = t + 0.6;
    m.trail = Math.max(m.trail, m.v);
    m.hurtAt = t;
    m.hitAt = t;
    m.big = m.v - ratio >= 0.1;
  }
  m.v = ratio;
  if (t > m.hold) m.trail = ratio + (m.trail - ratio) * Math.exp(-dt * 4);
  // (The feel switch `easeBars`, item 18: a heal fills the bar up smoothly instead of in one jump; a loss still drops
  // at once, its chunk left in the trail.)
  m.fill = !TRY.easeBars || m.fill == null || ratio < m.fill ? ratio : ratio + (m.fill - ratio) * Math.exp(-dt * 9);
  const heal = t - m.healAt;
  const hit = t - m.hitAt;
  return {
    fill: m.fill,
    trail: m.trail,
    flash: heal < 0.15 ? 1 - heal / 0.15 : 0,
    shine: heal < 0.4 ? heal / 0.4 : null,
    shake: hit < 0.22 ? Math.round(Math.sin(hit * 80) * (m.big ? 2 : 1) * (1 - hit / 0.22)) : 0,
    hurt: t - m.hurtAt,
    // Refilling: true for a moment after it last went up.
    filling: t - (m.gainAt ?? -9) < 0.6,
  };
}

// The amount just lost or gained, popping out beside a bar and floating off (the HUD redraw):
// "-123" in the bar's warning red, "+80" in its own colour. Changes close together add up.
function changes(state, key, value, t) {
  const hud = state.hud;
  const c = (hud[`${key}Pop`] ??= { last: value, pops: [] });
  const d = value - c.last;
  c.last = value;
  if (d !== 0) {
    const top = c.pops[c.pops.length - 1];
    if (top && t - top.at < 0.25 && Math.sign(top.d) === Math.sign(d)) top.d += d;
    else c.pops.push({ d, at: t });
  }
  c.pops = c.pops.filter((p) => t - p.at < 1);
  return c.pops;
}
function drawPops(ctx, pops, x, y, t, gain) {
  for (const p of pops) {
    const a = t - p.at;
    // Losses pop out on the right of the bar's middle, gains a little to the left, so both read.
    const px = x + (p.d > 0 ? -22 : 0);
    const pop = a < 0.12 ? 1 + 0.5 * (1 - a / 0.12) : 1;
    const k = Math.min(1, (1 - a) / 0.35);
    ctx.globalAlpha = Math.max(0, k);
    TN(ctx, `${p.d > 0 ? '+' : '-'}${Math.abs(p.d).toLocaleString()}`, px, y - a * 10, { size: 6.4 * pop, wt: 900, color: p.d > 0 ? gain : '#ff7a94' });
    ctx.globalAlpha = 1;
  }
}

// The red edge that pulses on the world while HP is low: drawn once, then faded in and out.
let vignette = null;
function lowHpVignette(ctx, k) {
  if (!vignette) {
    vignette = document.createElement('canvas');
    vignette.width = 320;
    vignette.height = 180;
    const v = vignette.getContext('2d');
    const g = v.createRadialGradient(160, 90, 70, 160, 90, 190);
    g.addColorStop(0, 'rgba(255,60,100,0)');
    g.addColorStop(0.55, 'rgba(255,60,100,0.3)');
    g.addColorStop(1, 'rgba(230,30,80,0.85)');
    v.fillStyle = g;
    v.fillRect(0, 0, 320, 180);
  }
  ctx.globalAlpha = k;
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(vignette, 0, 0, 640, 360);
  ctx.imageSmoothingEnabled = false;
  ctx.globalAlpha = 1;
}

export function drawHud(ui, state, world) {
  const { ctx } = ui;
  peekSpots(state, world);
  const char = world.char;
  const s = world.stats;
  const t = world.now;

  // ----- You: a moon portrait with Life and Mana arcs, her name, the numbers, gold -----
  const need = expToNext(char.level);
  const pct = Number.isFinite(need) ? char.exp / need : 1;
  const hpR = char.hp / s.maxHp;
  const hp = meter(state, 'hp', hpR, t);
  const mp = meter(state, 'mp', char.mp / s.maxMp, t);
  const low = hpR < 0.2 && char.hp > 0;
  const beat = low ? 0.5 + 0.5 * Math.sin(t * 7) : 0;
  if (low) lowHpVignette(ctx, 0.25 + 0.3 * beat);
  const hud = state.hud;
  const dt = Math.max(0, Math.min(0.1, t - (hud.at ?? t)));
  hud.at = t;
  if (hud.level != null && char.level > hud.level) hud.levelAt = t;
  hud.level = char.level;
  const cheer = t - (hud.levelAt ?? -9) < 3;

  // EXP: a gold thread along the very bottom, a tick every tenth; it eases up as EXP comes in and
  // glows all along for a moment on a level up.
  {
    const shown = ease(hud, 'exp', Math.min(1, pct), dt, cheer ? 3 : 6);
    ctx.fillStyle = 'rgba(30,22,70,0.35)';
    ctx.fillRect(0, 357.6, 640, 2.4);
    ctx.save();
    ctx.shadowColor = NIGHT.gold;
    ctx.shadowBlur = 4 + (cheer ? 6 * Math.max(0, 1 - (t - hud.levelAt) / 1.5) : 0);
    ctx.fillStyle = NIGHT.gold;
    ctx.fillRect(0, 358, 640 * shown, 1.6);
    ctx.restore();
    ctx.fillStyle = 'rgba(255,215,122,0.6)';
    for (let k = 1; k < 10; k++) ctx.fillRect(k * 64, 355.8, 0.8, 2.2);
    if (shown > 0.004 && shown < 1) twinkle(ctx, 640 * shown, 358.8, 2.6 + Math.sin(t * 4) * 0.4);
    if (hover(ui, 0, 353, 640, 7)) tooltip(ui, [{ text: 'Experience', bold: true, color: COLORS.gold }, { text: Number.isFinite(need) ? `${char.exp.toLocaleString()} / ${need.toLocaleString()} (${(pct * 100).toFixed(1)}%)` : 'Max level', size: 8 }]);
  }

  // (Each piece of the HUD can be moved, resized or hidden: ui/layout.js.)
  let part = beginPiece(ui, 'player', { x: 4, y: BOX_Y, w: 150, h: BOX_H - 4, ...cardOnTouch(ui) });
  drawPortrait(ctx, char, world, { hurt: hp.hurt < 0.35, low, beat, cheer, hp, mp, hpR, mpR: char.mp / s.maxMp, t });
  if (hover(ui, PORT.x - 22, PORT.y - 22, 44, 44)) tooltip(ui, [{ text: char.name, bold: true }, { text: `Level ${char.level} ${JOBS[char.job].name}`, size: 8, color: COLORS.muted }]);
  const nx = 52 + hp.shake;
  TN(ctx, char.name, 52, 326, serif(9.4, NIGHT.gold, { max: 96 }));
  // (The numbers count to their new value, quickly, as the bars ease: the feel switch `easeBars`.)
  const hw = TN(ctx, counted(hud, 'hpN', char.hp, dt).toLocaleString(), nx, 337.4, { size: 7.4, wt: 900, color: low && beat > 0.5 ? '#ff5f86' : '#ffc2d8' });
  TN(ctx, `/ ${s.maxHp.toLocaleString()}`, nx + 2 + hw, 337.2, { size: 5.8, wt: 800, color: '#ffd9e7' });
  const mw = TN(ctx, `${counted(hud, 'mpN', char.mp, dt).toLocaleString()} mana`, 52, 346.2, { size: 6, wt: 800, color: '#c4e6ff' });
  drawPops(ctx, changes(state, 'hp', char.hp, t), 130 + hp.shake, 335, t, '#7af0a8');
  drawPops(ctx, changes(state, 'mp', char.mp, t), 130, 345, t, '#8fd0ff');

  // Loot lands with a bump: the coin when gold comes in, the Bag charm when an item does.
  const items = Object.values(char.inventory).reduce((n, tab) => n + tab.reduce((m, e) => m + (e ? e.qty ?? 1 : 0), 0), 0);
  // Loot picked up in the world bumps the charm when its icon lands there (drawPickups) instead.
  const flying = world.pickups?.some((f) => world.now - f.at < 0.1);
  if (hud.items != null && items > hud.items && !flying) hud.bagAt = t;
  if (hud.gold != null && char.gold > hud.gold) hud.goldAt = t;
  hud.items = items;
  hud.gold = char.gold;
  const bump = (at) => {
    const a = t - (at ?? -9);
    return a < 0.25 ? 1 + 0.22 * Math.sin((a / 0.25) * Math.PI) : 1;
  };
  // Gold: a brass coin and the sum, after her mana (big fortunes shorten, 1.2m, so they fit).
  const gx0 = 52 + mw + 8;
  ctx.save();
  ctx.translate(gx0 + 3, 344);
  ctx.scale(bump(hud.goldAt), bump(hud.goldAt));
  coin(ctx, 0, 0, 3);
  ctx.restore();
  TN(ctx, char.gold >= 10000 ? price(char.gold) : char.gold.toLocaleString(), gx0 + 8, 346.4, { size: 6.4, wt: 900, color: NIGHT.gold });
  if (hover(ui, gx0 - 2, 338, 50, 11)) tooltip(ui, [{ text: `${char.gold.toLocaleString()} gold`, bold: true, color: COLORS.gold }]);
  endPiece(part);

  // ----- The key ring: a felt charm for each menu, swinging when touched -----
  part = beginPiece(ui, 'menus', ui.input?.touch ? charmOnTouch() : { x: RING_X1 - 4, y: RING_Y - 6, w: RING_X2 - RING_X1 + 8, h: BOX_Y + BOX_H - 4 - (RING_Y - 6) });
  hud.menus = ALL_MENUS;
  hud.touch = Boolean(ui.input?.touch);
  const swings = (hud.swing ??= {});
  const sway = Math.sin(t * 1.1) * 0.25;
  if (ui.input?.touch) {
    // On a phone eight little charms are too small for a thumb: one big star charm opens a grid
    // of every menu (drawMenuGrid, at the end of the HUD).
    const cx = RING_X2 - 22;
    const cy = RING_Y + 12;
    const on = Boolean(state.menuGrid);
    const sw = swingStep((swings.grid ??= {}), dt);
    thread(ctx, cx - 18, cx + 18, RING_Y, 1);
    ctx.save();
    ctx.translate(cx, RING_Y + 1);
    ctx.rotate(sw);
    ctx.translate(-cx, -RING_Y - 1);
    ctx.strokeStyle = NIGHT.gold2;
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(cx, RING_Y + 1);
    ctx.lineTo(cx, cy - 12);
    ctx.stroke();
    ctx.save();
    ctx.shadowColor = NIGHT.shade;
    ctx.shadowBlur = 4;
    ctx.shadowOffsetY = 2;
    charmPath(ctx, 1, 'grid', cx, cy, 1.45);
    ctx.fillStyle = on ? NIGHT.felt2 : NIGHT.felt;
    ctx.fill();
    ctx.restore();
    ctx.strokeStyle = NIGHT.gold;
    ctx.lineWidth = 1.1;
    ctx.stroke();
    for (let i = -1; i <= 1; i++) {
      ctx.fillStyle = NIGHT.gold;
      ctx.fillRect(cx - 4.5, cy - 0.7 + i * 3.4, 9, 1.4);
    }
    if (char.sp > 0 && !on) twinkle(ctx, cx + 10, cy - 9, 4 + Math.sin(t * 6) * 0.6, NIGHT.pink);
    ctx.restore();
    if (clicked(ui, cx - 15, cy - 15, 30, 30)) {
      state.menuGrid = !on;
      state.menuGridAt = t;
      swings.grid.v = (swings.grid.v ?? 0) + 2;
    }
  } else {
    thread(ctx, RING_X1, RING_X2, RING_Y, 1.2, sway);
    RING_MENUS.forEach(([label, key, hotkey, ic], i) => {
      const cx = ringX(i);
      const hy = sagY(RING_X1, RING_X2, RING_Y, 1.2 + sway, cx);
      const cy = hy + 14;
      const open = state.windows[key]?.open;
      const hot = hover(ui, cx - 9.5, cy - 10, 19, 20);
      const sw = (swings[key] ??= { a: 0, v: 0 });
      if (hot && !sw.hot) sw.v += 1.4;
      sw.hot = hot;
      const a = swingStep(sw, dt);
      const k = (key === 'bag' ? bump(hud.bagAt) : 1) * (hot && ui.mouse.down ? 0.92 : 1);
      ctx.save();
      ctx.translate(cx, hy);
      ctx.rotate(a);
      ctx.translate(-cx, -hy);
      ctx.strokeStyle = NIGHT.gold2;
      ctx.lineWidth = 0.7;
      ctx.beginPath();
      ctx.moveTo(cx, hy);
      ctx.lineTo(cx, cy - 8);
      ctx.stroke();
      if (open) {
        ctx.save();
        ctx.shadowColor = NIGHT.gold;
        ctx.shadowBlur = 7;
        charmPath(ctx, i, key, cx, cy, k);
        ctx.fillStyle = NIGHT.felt2;
        ctx.fill();
        ctx.restore();
      }
      ctx.save();
      ctx.shadowColor = NIGHT.shade;
      ctx.shadowBlur = 4;
      ctx.shadowOffsetY = 2;
      charmPath(ctx, i, key, cx, cy, k);
      ctx.fillStyle = open ? NIGHT.felt2 : hot ? '#3a3190' : NIGHT.felt;
      ctx.fill();
      ctx.restore();
      ctx.strokeStyle = NIGHT.gold;
      ctx.lineWidth = open ? 1.3 : 0.9;
      ctx.stroke();
      icon(ctx, ic, cx, cy, 8.2 * k, open || hot ? '#fff3cf' : NIGHT.gold);
      // Skill points waiting: a pink twinkle on the Skills charm.
      if (key === 'skills' && char.sp > 0) twinkle(ctx, cx + 6.5, cy - 7, 3.4 + Math.sin(t * 6) * 0.6, NIGHT.pink);
      ctx.restore();
      if (hot) tooltip(ui, [{ text: label, bold: true }, { text: `Hotkey: ${hotkey.length === 1 ? KEY_LABEL(`Key${hotkey}`) : hotkey}`, size: 8, color: COLORS.muted }]);
      if (clicked(ui, cx - 9.5, cy - 10, 19, 20)) {
        state.windows[key].open = !open;
        sw.v += open ? -1.6 : 2.4;
      }
    });
  }
  endPiece(part);
  drawPickups(ctx, state, world, hud, t);

  // ----- Hotkeys: felt patches hanging from a gold thread, the key on a gold charm under each -----
  // A key sinks when pressed and its patch swings on the thread; a skill it casts pops with a
  // flash and sends a gold ring out, and one you can't afford shakes instead. Skills without the
  // Mana for them grey under a blue veil; a cooldown is a night wedge that sweeps away, with the
  // seconds in the title voice, and a gold rim flashes when it's back. With no monster near, the
  // whole thread fades back so the world shows through.
  part = beginPiece(ui, 'hotkeys', { x: HK_X1 - 4, y: HK_TY - 4, w: HK_X2 - HK_X1 + 8, h: BOX_Y + BOX_H - 4 - (HK_TY - 4) });
  const keys = (hud.keys ??= {});
  const typing = state.chat?.typing != null;
  const carrying = Boolean(state.windows.skills?.carry?.live || (state.windows.bag?.carry?.live && state.windows.bag.tab === 1));
  const overBar = hover(ui, HK_X1 - 4, BOX_Y, HK_X2 - HK_X1 + 8, BOX_H - 4);
  const busy = carrying || overBar || world.mobs.some((m) => m.hp > 0 && Math.abs(m.x - world.body.x) < 380 && Math.abs(m.y - world.body.y) < 220) || HOTKEYS.some((c) => (keys[c]?.cd ?? 0) > 0);
  const fade = ease(hud, 'hkFade', busy ? 1 : 0.55, dt, busy ? 10 : 1.5);
  ctx.save();
  ctx.globalAlpha *= fade;
  thread(ctx, HK_X1, HK_X2, HK_TY, HK_SAG, sway);
  ctx.restore();
  HOTKEYS.forEach((code, i) => {
    const b = char.hotkeys[code];
    const k = (keys[code] ??= { at: -9, ok: true, readyAt: -9, short: false, a: 0, v: 0 });
    const lv = b?.skill ? char.skills[b.skill] ?? 0 : 0;
    const noMp = Boolean(lv && SKILLS[b.skill].type !== 'passive' && char.mp < skillAt(b.skill, lv).mp);
    // (A skill on cooldown: how long is left, and its whole cooldown, for the sweep over its icon.)
    const cdLeft = lv ? cooldownLeft(world, b.skill) : 0;
    const cdAll = cdLeft > 0 ? cooldownOf(char, b.skill, world.stats) : 0;
    k.cd = cdLeft;
    const blocked = noMp || cdLeft > 0;
    if (b?.skill && !blocked && !k.ok) k.readyAt = t;
    k.ok = !blocked;
    if (!typing && ui.input.pressed?.has(code)) {
      k.at = t;
      k.short = blocked;
      if (b) k.v += blocked ? 0 : 7 * (i % 2 ? 1 : -1);
    }
    const age = t - k.at;
    const sink = age < 0.09 ? 1.5 : 0;
    const cx0 = hkX(i);
    const hy = sagY(HK_X1, HK_X2, HK_TY, HK_SAG + sway, cx0);
    const top0 = hy + 4.5;
    const hot = hover(ui, cx0 - HK_D / 2, top0, HK_D, HK_D + 9);
    const rise = hot && age >= 0.09 ? -1 : 0;
    const shake = k.short && age < 0.2 ? Math.round(Math.sin(age * 90) * 1.5) : 0;
    const cx = cx0 + shake;
    const top = top0 + rise + sink;
    const D = HK_D;
    const target = carrying && hot;
    const swing = swingStep(k, dt, 70, 6);
    ctx.save();
    ctx.globalAlpha *= b || target ? fade : 1;
    ctx.translate(cx, hy);
    ctx.rotate(swing * 0.06);
    ctx.translate(-cx, -hy);
    if (b || target) {
      const pop = b?.skill && !k.short && age < 0.16 ? 1 + 0.15 * Math.sin((age / 0.16) * Math.PI) : 1;
      if (target) {
        ctx.save();
        ctx.shadowColor = NIGHT.gold;
        ctx.shadowBlur = 8;
        patch(ctx, cx, top, D, hy, { fill: '#4a3fa0' });
        ctx.restore();
      } else patch(ctx, cx, top, D, hy);
      ctx.save();
      ctx.translate(cx, top + D / 2);
      ctx.scale(pop, pop);
      ctx.translate(-cx, -top - D / 2);
      rr(ctx, cx - D / 2, top, D, D, 4.5);
      ctx.clip();
      if (b?.skill) {
        drawSkillIcon(ctx, b.skill, cx - 8, top + 1.5);
        if (noMp) {
          ctx.beginPath();
          ctx.rect(cx - D / 2, top, D, D);
          ctx.globalCompositeOperation = 'saturation';
          ctx.fillStyle = '#808080';
          ctx.fill();
          ctx.globalCompositeOperation = 'source-over';
          ctx.fillStyle = 'rgba(70,110,190,0.42)';
          ctx.fill();
        }
        if (cdLeft > 0 && cdAll > 0) {
          ctx.beginPath();
          ctx.rect(cx - D / 2, top, D, D);
          ctx.globalCompositeOperation = 'saturation';
          ctx.fillStyle = '#808080';
          ctx.fill();
          ctx.globalCompositeOperation = 'source-over';
          pie(ctx, cx, top + D / 2, D, Math.min(1, cdLeft / cdAll));
          ctx.fillStyle = 'rgba(20,12,50,0.66)';
          ctx.fill();
        }
        if (!k.short && age < 0.12) {
          ctx.fillStyle = `rgba(255,243,207,${0.7 * (1 - age / 0.12)})`;
          ctx.fillRect(cx - D / 2, top, D, D);
        }
      } else if (b?.item) {
        const n = countItem(char.inventory, b.item);
        ctx.globalAlpha *= n ? 1 : 0.35;
        drawItemIcon(ctx, b.item, cx - 8, top + 1.5);
      }
      ctx.restore();
      stitch(ctx, cx - D / 2 + 1.5, top + 1.5, D - 3, D - 3, 3.2, hot || target ? NIGHT.gold : NIGHT.gold2);
      if (b?.skill && cdLeft > 0) {
        const secs = Math.ceil(cdLeft);
        const label = secs >= 60 ? `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}` : `${secs}`;
        TN(ctx, label, cx, top + 13.4, serif(secs >= 60 ? 7.4 : 9.6, '#ffffff', { align: 'center' }));
      }
      if (b?.item) TN(ctx, `${countItem(char.inventory, b.item)}`, cx + 9.6, top + D + (ui.input?.touch ? 1.5 : 0.5), { size: ui.input?.touch ? PHONE_TEXT : 5.6, wt: 900, color: '#ffffff', align: 'right' });
    } else if (carrying || overBar) {
      // An empty spot: only a faint stitched outline, while you're carrying something or over it.
      stitch(ctx, cx - D / 2 + 1, top + 1, D - 2, D - 2, 4, 'rgba(255,215,122,0.42)', 0.7, [1.6, 1.6]);
    } else {
      ctx.beginPath();
      ctx.arc(cx, hy + 0.4, 1.1, 0, 7);
      ctx.fillStyle = 'rgba(255,215,122,0.5)';
      ctx.fill();
    }
    // The key: a tiny gold charm under the patch.
    if ((b || carrying || overBar) && ui.input?.device === 'pad') {
      // With a pad: the button it's on, its trigger's name before it (ui/padglyph.js).
      const id = padOf(code);
      const ky = top + D + 5.6;
      const fam = ui.input.padFamily ?? 'xbox';
      const sh = id.startsWith('L+') ? 6 : id.startsWith('R+') ? 7 : null;
      const bid = id.replace(/^[LR]\+/, '');
      const tw = sh != null ? TW(ctx, buttonName(sh, fam), { size: 4.4, wt: 900 }) + 1 : 0;
      const gw = padGlyphW(bid, 6.6, fam);
      const x0 = cx - (tw + gw) / 2;
      if (sh != null) TN(ctx, buttonName(sh, fam), x0, ky + 1.6, { size: 4.4, wt: 900, color: NIGHT.gold });
      drawPadGlyph(ctx, bid, x0 + tw, ky, 6.6, fam, { alpha: b ? 1 : 0.5 });
    } else if ((b || carrying || overBar) && !ui.input?.touch) {
      const ky = top + D + 5.2;
      ctx.beginPath();
      ctx.arc(cx, ky, 3.7, 0, 7);
      ctx.fillStyle = b ? NIGHT.gold : 'rgba(255,215,122,0.5)';
      ctx.fill();
      const kl = KEY_LABEL(code);
      T(ctx, kl, cx, ky + 2, { size: kl.length > 1 ? 4 : 5, wt: 900, color: NIGHT.ink, align: 'center' });
    }
    ctx.restore();
    if (b?.skill) {
      // A cast sends a gold ring out from the patch.
      if (!k.short && age < 0.3) {
        const u = age / 0.3;
        const g = 1 + 7 * u;
        ctx.globalAlpha = (1 - u) * fade;
        ctx.strokeStyle = NIGHT.gold;
        ctx.lineWidth = 1.6 * (1 - u) + 0.4;
        rr(ctx, cx - D / 2 - g, top - g, D + g * 2, D + g * 2, 4.5 + g);
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
      const ready = t - k.readyAt;
      if (ready < 0.3) {
        ctx.globalAlpha = 1 - ready / 0.3;
        ctx.strokeStyle = '#fff3cf';
        ctx.lineWidth = 1.6;
        rr(ctx, cx - D / 2 - 1, top - 1, D + 2, D + 2, 5.5);
        ctx.stroke();
        twinkle(ctx, cx + D / 2, top, 3 * (1 - ready / 0.3), NIGHT.gold);
        ctx.globalAlpha = 1;
      }
      if (hot) tooltip(ui, skillTooltip(char, b.skill));
    } else if (b?.item && hot) tooltip(ui, itemTooltip(char, b.item));
    if (b && ui.mouse.right && hot) {
      delete char.hotkeys[code];
      ui.used = true;
    }
    clicked(ui, cx - D / 2, top, D, D);
  });
  endPiece(part);

  drawHits(ui, state, world);
  // (The Side by Side badge sits where the old job gauges were; on a phone the Attack and Jump
  // buttons are there, so it moves left, over the hotkeys.)
  // (Its piece is just the badge and its dots, lifted clear of the hotkeys' and the menus' threads below even when the
  // HUD is bigger, ui/uisize.js: no two HUD pieces on each other.)
  const gx = ui.input?.touch ? 420 : 620;
  piece(ui, 'gauge', { x: gx - 10, y: SIDE_Y - 8.5, w: 20, h: 21.5, quiet: !world.team?.near, anchor: 'b' }, () => drawSideBySide(ui, world, gx));
  if (settings.minimap) {
    const p = miniAt();
    const mb = minimapBox(world.map);
    const mr = { x: p.x - 4, y: p.y - 16, w: mb.w + 8, h: settings.minimapMin ? 14 : mb.h + 20 };
    // (See-through while someone's behind it: ui/peek.js.)
    piece(ui, 'minimap', mr, () => {
      ctx.save();
      ctx.globalAlpha *= peekAlpha('minimap', mr.x, mr.y, mr.w, mr.h);
      drawMinimap(ui, world);
      ctx.restore();
    });
  }
  // The game's clock and date (ui/clock.js); click for the calendar. (Not in a dungeon run: it has
  // its own timer, and the root radio talks where the clock sits.)
  // (Hidden while her satchel is open: the bag's ribbons hang there.)
  const satchel = ALL_MENUS.some(([, key]) => state.windows[key]?.open);
  if (!world.dungeon && !satchel) piece(ui, 'clock', clockOnTouch(ui), () => drawClock(ui, state, world));
  piece(ui, 'buffs', { x: 8, y: minimapBottom(world), w: Math.max(3, Object.keys(world.char.buffs).length) * 22, h: 28, quiet: !Object.keys(world.char.buffs).length }, () => drawBuffs(ui, world));
  if (world.dungeon) {
    // (Top right, out in the screen's corner as the quest card is: ui/uisize.js.)
    anchored(ui, 'rt', () => drawDungeonTracker(ui, world));
    drawCallout(ctx, world);
  } else if (world.map.id === 'lagoon' && world.derby && !world.derby.done && derbyClock(world).on) drawDerbyBoard(ui, world);
  else if (settings.questTracker && !satchel) piece(ui, 'tracker', trackerBox ?? { x: 496, y: 6, w: 138, h: 15 }, () => drawQuestTracker(ui, state, world));
  if (settings.messageLog || state.chat?.typing != null) {
    const box = ui.input?.touch && state.chat?.typing == null ? touchLogBox(state) : { x: 4, y: TRAY_Y - 82, w: 262, h: 72 };
    piece(ui, 'log', box, () => drawLog(ui, world, state, box.lines ? box : null));
  }
  drawBanner(ctx, world, state);
  drawTutorial(ui, world);
  if (settings.showFps) drawFps(ctx, state);
  if (ui.input?.touch && state.menuGrid) drawMenuGrid(ui, state, world);
}

// The phone's menu: every menu as a grid of big felt buttons (icon and name) in a little night
// satchel that pops up over the menu charm. A tap opens or closes one and folds the grid; a tap
// outside folds it too.
function drawMenuGrid(ui, state, world) {
  const { ctx } = ui;
  const menus = state.hud?.menus ?? [];
  const cols = 4;
  const bw = 58;
  const bh = 36;
  const gap = 4;
  const w = cols * bw + (cols - 1) * gap + 14;
  const h = Math.ceil(menus.length / cols) * (bh + gap) - gap + 14;
  // (Dropping from the menu charm, up at the top right on a touch screen: TOUCH_SPOTS, ui/touch.js.)
  const at = TOUCH_SPOTS.menu;
  const x = at ? Math.max(4 - FRAME.ox, Math.min(640 + FRAME.ox - 4 - w, at.x - FRAME.ox + 22 - w)) : RING_X2 - w;
  const y = at ? at.y - FRAME.oy + 21 : RING_Y - h - 8;
  const oy0 = at ? y : y + h;
  const age = performance.now() / 1000 - (state.menuGridAt ?? -9);
  const e = Math.min(1, age / 0.2);
  // (An eased pop with a little overshoot, growing out of the charm.)
  const pop = 1 + 2.2 * Math.pow(e - 1, 3) + 1.2 * Math.pow(e - 1, 2);
  ctx.save();
  ctx.globalAlpha = Math.min(1, e * 1.6);
  ctx.translate(x + w - 22, oy0);
  ctx.scale(0.8 + 0.2 * pop, 0.8 + 0.2 * pop);
  ctx.translate(-(x + w - 22), -oy0);
  ctx.save();
  ctx.shadowColor = 'rgba(16,10,40,0.55)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 4;
  rr(ctx, x, y, w, h, 12);
  ctx.fillStyle = NIGHT.leather;
  ctx.fill();
  ctx.restore();
  ctx.save();
  rr(ctx, x, y, w, h, 12);
  ctx.clip();
  stars(ctx, x, y, w, h, 24, 5, 0.5, world.now);
  ctx.restore();
  rr(ctx, x, y, w, h, 12);
  ctx.strokeStyle = NIGHT.seam;
  ctx.lineWidth = 1.3;
  ctx.stroke();
  stitch(ctx, x + 3.5, y + 3.5, w - 7, h - 7, 9, NIGHT.gold2, 0.8, [2.4, 2]);
  const char = world.char;
  menus.forEach(([label, key, , ic], i) => {
    const bx = x + 7 + (i % cols) * (bw + gap);
    const by = y + 7 + Math.floor(i / cols) * (bh + gap);
    const open = state.windows[key]?.open;
    const down = hover(ui, bx, by, bw, bh) && ui.mouse.down ? 1 : 0;
    felt(ctx, bx, by + down, bw, bh, 8, { fill: open ? NIGHT.felt2 : NIGHT.felt, stitchCol: open ? NIGHT.gold : NIGHT.gold2, shadow: !down });
    icon(ctx, ic, bx + bw / 2, by + 13 + down, 12, open ? '#fff3cf' : NIGHT.gold);
    T(ctx, label === 'World Map' ? 'Map' : label === 'Life Skills' ? 'Life' : label === 'Cash Shop' ? 'Shop' : label, bx + bw / 2, by + 30.5 + down, serif(8.6, open ? '#fff3cf' : NIGHT.text, { align: 'center', max: bw - 6 }));
    if (key === 'skills' && char.sp > 0) twinkle(ctx, bx + bw - 7, by + 7, 4, NIGHT.pink);
    if (clicked(ui, bx, by, bw, bh)) {
      state.windows[key].open = !open;
      state.menuGrid = false;
    }
  });
  ctx.restore();
  state.menuGridRect = { x, y, w, h };
  // A tap anywhere else folds it (and still goes through to whatever is there).
  if (ui.mouse.clicked && !hover(ui, x, y, w, h)) state.menuGrid = false;
}

// Loot you pick up flies into the Bag button: from where it lay, up and over on a curve, shrinking
// as it goes, and the button bumps when it lands (fx research: pickup juice).
const FLIGHT = 0.5;
function drawPickups(ctx, state, world, hud, t) {
  const cam = state.cam;
  if (!world.pickups?.length) return;
  world.pickups = world.pickups.filter((f) => {
    const age = world.now - f.at;
    if (age >= FLIGHT || age < 0) {
      if (age >= FLIGHT) hud.bagAt = t;
      return false;
    }
    if (!cam) return true;
    const k = age / FLIGHT;
    // Ease in: it lifts off gently and speeds into the button.
    const e = k * k * (3 - 2 * k) * 0.4 + k * k * 0.6;
    // (The screen is drawn zoomed when the camera is: the action camera in a fight, render/scene.js.)
    const sx = (f.x - cam.x) * (cam.zoom ?? 1);
    const sy = (f.y - cam.y) * (cam.zoom ?? 1);
    const [ex, ey] = outOfPiece('menus', hud.touch ? RING_X2 - 22 : BAG_CHARM.x, hud.touch ? RING_Y + 12 : BAG_CHARM.y);
    const cx = (sx + ex) / 2;
    const cy = Math.min(sy, ey) - 70;
    const x = (1 - e) * (1 - e) * sx + 2 * (1 - e) * e * cx + e * e * ex;
    const y = (1 - e) * (1 - e) * sy + 2 * (1 - e) * e * cy + e * e * ey;
    const s = 1 - 0.45 * e;
    ctx.globalAlpha = k < 0.85 ? 1 : (1 - k) / 0.15 + 0.3;
    drawItemIcon(ctx, f.id, x - 8 * s, y - 8 * s, s, f.variant);
    ctx.globalAlpha = 1;
    return true;
  });
}

// The hotkey slot under a point on screen (for dragging items onto the bar), or null.
export function hotkeyAt(sx, sy) {
  // (The hotkeys may have been moved or resized: ui/layout.js.)
  const [x, y] = intoPiece('hotkeys', sx, sy);
  for (let i = 0; i < HOTKEYS.length; i++) {
    const cx = hkX(i);
    const top = hkTop(i);
    if (x >= cx - HK_STEP / 2 && x < cx + HK_STEP / 2 && y >= top - 3 && y < top + HK_D + 9) return HOTKEYS[i];
  }
  return null;
}

// Side by side (world/teamwork.js): a little party badge by the gauge while members fight near
// you, a pip for each (up to three), easing in and out and bumping when one joins.
const sideHud = new WeakMap();
// On a touch screen the thumbs rest on the bottom corners (the stick, the buttons round Attack: ui/touch.js), so what
// the player must read or reach there moves where no thumb covers it: her card to the top, beside the minimap (its
// top edge level with the minimap's) with the clock after it, and the menu charm to the top right, beside the chat charm.
// (Placed from where the layout last put the minimap, ui/layout.js placed: steady through a cutscene.)
function cardOnTouch(ui) {
  if (!ui.input?.touch) return {};
  const mm = settings.minimap ? placed('minimap') : null;
  return { at: mm ? { x: mm.x + mm.w + 6, y: mm.y } : { x: 4 - FRAME.l, y: 4 - FRAME.t }, fixed: true };
}
function clockOnTouch(ui) {
  const card = ui.input?.touch ? placed('player') : null;
  return card ? { ...CLOCK_BOX, at: { x: card.x + card.w + 6, y: card.y }, fixed: true } : CLOCK_BOX;
}
const CHARM = { x: RING_X2 - 22, y: RING_Y + 12 };
function charmOnTouch() {
  const r = { x: CHARM.x - 18, y: RING_Y - 2, w: 36, h: CHARM.y + 15 - (RING_Y - 2) };
  const at = TOUCH_SPOTS.menu;
  return at ? { ...r, at: { x: at.x - FRAME.ox - 20, y: at.y - FRAME.oy - (CHARM.y - r.y) }, fixed: true } : r;
}
const SIDE_Y = TRAY_Y - 27;
// The smallest words the HUD draws at its own size on a touch screen: 9 points on a phone (390 points tall for 360 units).
const PHONE_TEXT = 8.4;
function drawSideBySide(ui, world, x) {
  const { ctx } = ui;
  const n = world.team?.near ?? 0;
  const hud = sideHud.get(world) ?? sideHud.set(world, { a: 0, n: 0, bump: -9 }).get(world);
  if (n > hud.n) hud.bump = world.now;
  hud.n = n;
  hud.a += ((n ? 1 : 0) - hud.a) * 0.15;
  if (hud.a < 0.02) return;
  const y = SIDE_Y;
  const pop = Math.max(0, 1 - (world.now - hud.bump) / 0.25);
  ctx.save();
  ctx.globalAlpha = hud.a;
  box(ctx, x - 8, y - 8, 16, 16, { fill: 'rgba(255,250,248,0.94)', edge: '#ff9670', r: 8, width: 1.5 });
  // Two little buddies shoulder to shoulder (rose and coral, the one in front bobbing), drawn
  // bold so they read at this size.
  ctx.save();
  ctx.translate(x, y);
  const k = 1 + pop * 0.3;
  ctx.scale(k, k);
  const buddy = (bx, by, fill) => {
    ctx.fillStyle = fill;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.ellipse(bx, by + 4.2, 3.3, 2.8, 0, Math.PI, 0);
    ctx.closePath();
    ctx.stroke();
    ctx.fill();
    ctx.beginPath();
    ctx.arc(bx, by - 0.6, 2.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fill();
  };
  const bob = Math.sin(world.now * 3) * 0.4;
  buddy(-2.4, -0.6, '#c4567a');
  buddy(2.4, -0.2 + bob, '#ff9670');
  ctx.restore();
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = i < hud.n ? '#ff9670' : 'rgba(196,86,122,0.25)';
    ctx.beginPath();
    ctx.arc(x - 4 + i * 4, y + 11, 1.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  if (hover(ui, x - 8, y - 8, 16, 16)) tooltip(ui, [{ text: 'Side by Side', bold: true, color: '#c4567a' }, { text: `Fighting near ${hud.n} party member${hud.n === 1 ? '' : 's'}: +${Math.round(hud.n * NEAR_BONUS * 100)}% damage (up to 3).`, size: 8, color: COLORS.muted }]);
}

// The hit counter, on the right: the count pops each time it climbs, takes a warmer colour as it
// grows, and fades as the combo is about to drop.
const HIT_TIERS = [
  [100, '#ff5ab4'],
  [50, '#ff8a3c'],
  [25, '#ffc83c'],
  [10, '#6fd0ff'],
  [0, '#ffffff'],
];
function drawHits(ui, state, world) {
  const { ctx } = ui;
  const hud = (state.hud ??= {});
  const n = world.hits ?? 0;
  const now = performance.now() / 1000;
  if (n !== hud.hits) {
    if (n > (hud.hits ?? 0)) hud.hitsPop = now;
    hud.hits = n;
  }
  if (n < 2) return;
  const left = HITS_WINDOW - (world.now - (world.hitsAt ?? world.now));
  const a = Math.max(0, Math.min(1, left / 0.6));
  const pop = Math.max(0, 1 - (now - (hud.hitsPop ?? -9)) / 0.16);
  const [, color] = HIT_TIERS.find(([min]) => n >= min);
  const x = 628;
  const y = 150;
  ctx.save();
  ctx.globalAlpha = a;
  ctx.translate(x, y);
  ctx.scale(1 + pop * 0.45, 1 + pop * 0.45);
  ctx.rotate(-0.06);
  text(ctx, `${n}`, 0, 0, { size: 24, bold: true, align: 'right', color, outline: '#4a3560' });
  ctx.restore();
  ctx.save();
  ctx.globalAlpha = a;
  text(ctx, 'HITS', x, y + 11, { size: 8, bold: true, align: 'right', color: '#ffffff', outline: '#4a3560' });
  // The bar under it drains toward the drop.
  box(ctx, x - 52, y + 26, 52, 3, { fill: 'rgba(74,53,96,0.4)', edge: null, r: 1.5 });
  box(ctx, x - 52, y + 26, 52 * Math.max(0, left / HITS_WINDOW), 3, { fill: color, edge: null, r: 1.5 });
  ctx.restore();
}

// Frames per second, smoothed.
function drawFps(ctx, state) {
  const now = performance.now();
  const hud = (state.hud ??= {});
  if (hud.lastFrame) hud.fps = (hud.fps ?? 60) * 0.95 + (1000 / Math.max(1, now - hud.lastFrame)) * 0.05;
  hud.lastFrame = now;
  box(ctx, 290, 4, 60, 13, { fill: 'rgba(40,36,60,0.55)', edge: null, r: 6.5 });
  text(ctx, `${Math.round(hud.fps ?? 60)} FPS`, 320, 13.5, { size: 7.5, bold: true, align: 'center', color: '#bff0dc' });
}

// A round badge with an icon, sitting on the end of a bar.
function badge(ctx, x, y, name, color, k) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(k, k);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(0, 0, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.2;
  ctx.stroke();
  icon(ctx, name, 0, 0.3, 7.5, color);
  ctx.restore();
}

// Her face in a little moon: felt behind, moonlight on her, a gold rim, and Life and Mana as two
// glowing arcs round it (the bit just lost holds pale for a moment, then drains). The face
// reacts: a wince when hit, a worried pout while Life is low, a cheer after a level up, when
// twinkles circle the moon. Her level sits on a cream tag under it.
function drawPortrait(ctx, char, world, { hurt = false, low = false, beat = 0, cheer = false, hp, mp, hpR, mpR, t }) {
  const { x: cx, y: cy, r } = PORT;
  const sx = cx + (hp?.shake ?? 0);
  ctx.save();
  ctx.shadowColor = 'rgba(20,12,50,0.5)';
  ctx.shadowBlur = 6;
  ctx.beginPath();
  ctx.arc(sx, cy, r + 1.5, 0, Math.PI * 2);
  ctx.fillStyle = NIGHT.felt;
  ctx.fill();
  ctx.restore();
  ctx.save();
  ctx.beginPath();
  ctx.arc(sx, cy, r, 0, Math.PI * 2);
  ctx.clip();
  const bg = ctx.createRadialGradient(sx, cy - 6, 1, sx, cy, r + 2);
  bg.addColorStop(0, low ? '#6a3a7a' : '#5a4fb0');
  bg.addColorStop(1, low ? '#3a1f50' : NIGHT.felt);
  ctx.fillStyle = bg;
  ctx.fillRect(sx - r, cy - r, r * 2, r * 2);
  stars(ctx, sx - r, cy - r, r * 2, r * 1.2, 6, 17, 0.6, t);
  const face = cheer ? 'excited' : low ? 'nervous' : char.appearance.face;
  const look = face === char.appearance.face ? char.appearance : { ...char.appearance, face };
  drawHero(ctx, look, null, sx, cy + r * 1.62, { pose: 'idle', time: world.now, scale: r / 13, facing: 1, hurt });
  ctx.restore();
  ctx.beginPath();
  ctx.arc(sx, cy, r + 1.2, 0, Math.PI * 2);
  ctx.strokeStyle = low && beat > 0.5 ? '#ff5f86' : NIGHT.gold;
  ctx.lineWidth = 1.1;
  ctx.stroke();
  const a0 = Math.PI * 0.62;
  const span = Math.PI * 1.76;
  const arc = (rad, wdt, frac, trail, col, pale, back, flash) => {
    ctx.lineCap = 'round';
    ctx.strokeStyle = back;
    ctx.lineWidth = wdt;
    ctx.beginPath();
    ctx.arc(sx, cy, rad, a0, a0 + span);
    ctx.stroke();
    if (trail > frac + 0.002) {
      ctx.strokeStyle = pale;
      ctx.beginPath();
      ctx.arc(sx, cy, rad, a0 + span * Math.max(0, frac), a0 + span * Math.min(1, trail));
      ctx.stroke();
    }
    if (frac > 0.001) {
      ctx.save();
      ctx.shadowColor = col;
      ctx.shadowBlur = 5 + flash * 6;
      ctx.strokeStyle = flash > 0 ? '#ffffff' : col;
      ctx.globalAlpha = 1;
      ctx.beginPath();
      ctx.arc(sx, cy, rad, a0, a0 + span * Math.min(1, frac));
      ctx.stroke();
      if (flash > 0) {
        ctx.globalAlpha = 1 - flash;
        ctx.strokeStyle = col;
        ctx.stroke();
      }
      ctx.restore();
      // A bead of light at the arc's end.
      const ea = a0 + span * Math.min(1, frac);
      ctx.beginPath();
      ctx.arc(sx + Math.cos(ea) * rad, cy + Math.sin(ea) * rad, wdt * 0.42, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
    }
  };
  arc(r + 4.6, 3 + (low ? beat * 0.8 : 0), hp.fill ?? hpR, hp.trail, low && beat > 0.5 ? '#ff4f6b' : NIGHT.life, '#ffd3dc', 'rgba(36,26,82,0.55)', hp.flash);
  arc(r + 8.4, 1.8, mp.fill ?? mpR, mp.trail, NIGHT.mana, '#d6ebff', 'rgba(36,26,82,0.45)', mp.flash);
  if (cheer) {
    for (let n = 0; n < 5; n++) {
      const a = t * 2.2 + (n / 5) * Math.PI * 2;
      twinkle(ctx, sx + Math.cos(a) * (r + 12), cy + Math.sin(a) * (r + 12), 2.4 + Math.sin(t * 6 + n) * 0.8, n % 2 ? NIGHT.gold : '#fff3cf');
    }
  }
  tag(ctx, sx - 10, cy + 15.5, 20, 8.6);
  T(ctx, `${char.level}`, sx + 2.6, cy + 22.4, { size: 6, wt: 900, color: NIGHT.ink, align: 'center' });
}

const SKY = THEMES.sky;

function luma(hex) {
  const n = parseInt(hex.slice(1), 16);
  return (0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
}

// A sheet of her night paper: indigo ink, folded in thirds (a lighter middle panel and two gold
// crease lines), a thin gold edge and a soft shadow.
function nightPaper(ctx, x, y, w, h, folds = false) {
  ctx.save();
  ctx.shadowColor = 'rgba(20,12,50,0.4)';
  ctx.shadowBlur = 6;
  ctx.shadowOffsetY = 2;
  rr(ctx, x, y, w, h, 4);
  ctx.fillStyle = 'rgba(38,30,86,0.82)';
  ctx.fill();
  ctx.restore();
  if (folds) {
    ctx.fillStyle = 'rgba(255,255,255,0.05)';
    ctx.fillRect(x + w / 3, y, w / 3, h);
    ctx.strokeStyle = 'rgba(255,215,122,0.2)';
    ctx.lineWidth = 0.6;
    for (const fx of [x + w / 3, x + (w * 2) / 3]) {
      ctx.beginPath();
      ctx.moveTo(fx, y + 1);
      ctx.lineTo(fx, y + h - 1);
      ctx.stroke();
    }
  }
  rr(ctx, x, y, w, h, 4);
  ctx.strokeStyle = NIGHT.gold2;
  ctx.lineWidth = 0.8;
  ctx.stroke();
}
// A little brass-rimmed felt stud (the map's fold and size buttons).
function stud(ctx, cx, cy, hot) {
  ctx.beginPath();
  ctx.arc(cx, cy, 4.6, 0, Math.PI * 2);
  ctx.fillStyle = hot ? NIGHT.felt2 : NIGHT.felt;
  ctx.fill();
  ctx.strokeStyle = hot ? NIGHT.gold : NIGHT.gold2;
  ctx.lineWidth = 0.9;
  ctx.stroke();
}

// The minimap's size: 150 wide, its height framed on the band of the map where things are.
// The minimap's three sizes (Options, or the size sticker on it), and where it sits.
const MINI_W = { small: 110, normal: 150, big: 210 };
const miniAt = () => settings.minimapPos ?? { x: 8, y: 20 };
// Whether it's in its usual corner (the left column of buffs and party cards stacks under it there).
const miniHome = () => {
  const p = miniAt();
  const o = layoutOf('minimap');
  return p.x < 40 && p.y < 40 && Math.abs(o.dx) < 30 && Math.abs(o.dy) < 30 && o.s === 1 && !o.hide;
};
function minimapBox(map) {
  const w = MINI_W[settings.minimapSize] ?? 150;
  const scale = w / map.width;
  const tops = [...(map.terrain ?? [[0, map.groundY]]).map(([, ty]) => ty), ...map.platforms.map((p) => p.y), ...map.ropes.map((r) => r.top)];
  const top = Math.max(0, Math.min(...tops) - 70);
  const span = map.height - top;
  const k = w / 150;
  const h = Math.max(44 * k, Math.min(96 * k, Math.round(span * scale * 1.6)));
  return { w, scale, top, span, h };
}

// Where the left HUD column starts (under the minimap's frame, or the top when it's off): the
// buffs, then the party panel and the party quest card stack from here.
export function minimapBottom(world) {
  if (!settings.minimap || !world.map || !miniHome()) return 8;
  const p = miniAt();
  return settings.minimapMin ? p.y + 8 : p.y + minimapBox(world.map).h + 4 + 6;
}

// The y under the buff row (the party panel starts here).
export function buffsBottom(world) {
  return minimapBottom(world) + (Object.keys(world.char.buffs).length ? 30 : 0);
}

const miniDrag = { on: false, dx: 0, dy: 0 };
// Where something beside the minimap can start (its right edge when it's in its corner).
export function minimapRight() {
  if (!settings.minimap || !miniHome()) return 6;
  return miniAt().x + (settings.minimapMin ? 120 : MINI_W[settings.minimapSize] ?? 150) + 8;
}

// The minimap's own controls: drag it by its name tape, fold it down to the tape, and step through
// its sizes. Folded, only the tape shows (returns true: nothing else to draw).
function minimapControls(ui, map, x, y, w, h) {
  const { ctx } = ui;
  const m = ui.mouse;
  const drag = miniDrag;
  if (drag.on) {
    if (m.down) {
      const nx = Math.round(Math.max(4, Math.min(640 - w - 8, m.x - drag.dx)));
      const ny = Math.round(Math.max(16, Math.min(330, m.y - drag.dy)));
      settings.minimapPos = { x: nx, y: ny };
    } else {
      drag.on = false;
      saveSettings();
    }
  }
  const nw = Math.min(w, TW(ctx, map.name, serif(ui.input?.touch ? PHONE_TEXT : 7.8)) + 14);
  if (m.clicked && hover(ui, x - 2, y - 14, nw, 13)) {
    drag.on = true;
    drag.dx = m.x - x;
    drag.dy = m.y - y;
    ui.used = true;
    m.clicked = false;
  }
  if (!settings.minimapMin) return false;
  nightPaper(ctx, x - 4, y - 16, nw + 34, 15);
  T(ctx, map.name, x + 1, y - 5, serif(ui.input?.touch ? PHONE_TEXT : 7.8, NIGHT.gold));
  minimapStickers(ui, x, y, w, nw);
  return true;
}

// The stickers at the end of the minimap's tape: fold (or unfold), and its size (S, M or L).
function minimapStickers(ui, x, y, w, nw) {
  const { ctx } = ui;
  const folded = settings.minimapMin;
  const bx = x + (folded ? nw + 4 : w - 22);
  const by = y - 13;
  const hotF = hover(ui, bx, by, 11, 11);
  stud(ctx, bx + 5.5, by + 5.5, hotF);
  ctx.strokeStyle = NIGHT.gold;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  if (folded) ctx.rect(bx + 3.2, by + 3.2, 4.6, 4.4);
  else {
    ctx.moveTo(bx + 3.2, by + 6);
    ctx.lineTo(bx + 7.8, by + 6);
  }
  ctx.stroke();
  if (hotF) tooltip(ui, [{ text: folded ? 'Unfold the map' : 'Fold the map away', bold: true }, { text: 'Drag it by its name to move it', size: 7, color: COLORS.muted }]);
  if (clicked(ui, bx, by, 11, 11)) {
    settings.minimapMin = !folded;
    saveSettings();
  }
  if (folded) return;
  const sx = bx + 13;
  const size = settings.minimapSize ?? 'normal';
  const hotS = hover(ui, sx, by, 11, 11);
  stud(ctx, sx + 5.5, by + 5.5, hotS);
  T(ctx, { small: 'S', normal: 'M', big: 'L' }[size], sx + 5.5, by + (ui.input?.touch ? 8.6 : 8.2), { size: ui.input?.touch ? PHONE_TEXT : 6, wt: 900, align: 'center', color: NIGHT.gold });
  if (hotS) tooltip(ui, [{ text: 'Map size', bold: true }, { text: 'Small, medium or large', size: 7, color: COLORS.muted }]);
  if (clicked(ui, sx, by, 11, 11)) {
    settings.minimapSize = { small: 'normal', normal: 'big', big: 'small' }[size];
    saveSettings();
  }
}

function drawMinimap(ui, world) {
  const { ctx } = ui;
  const map = world.map;
  // (The minimap redraw: wider, and framed on the band of the map where things are, that band
  // shown taller than it is wide-for-wide, so a flat town isn't a three-pixel strip.)
  const { w, scale, top, span, h } = minimapBox(map);
  const sy = h / span;

  const { x, y } = miniAt();
  if (minimapControls(ui, map, x, y, w, h)) return;
  const X = (v) => x + v * scale;
  const Y = (v) => y + (v - top) * sy;
  // (The night look: her own paper map, folded in three and inked in night blue, its name in the
  // title voice. See-through enough that the world shows at its folds.)
  nightPaper(ctx, x - 4, y - 16, w + 8, h + 20, true);
  const ns = ui.input?.touch ? PHONE_TEXT : 7.8;
  const nw = Math.min(w, TW(ctx, map.name, serif(ns)) + 14);
  T(ctx, map.name, x + 1, y - 5, serif(ns, NIGHT.gold, { max: w - 30 }));
  minimapStickers(ui, x, y, w, nw);
  ctx.save();
  roundRect(ctx, x, y, w, h, 6);
  ctx.clip();
  // Night ink: the ground a pale blue wash under a blue line, ledges as blue dashes, ropes as gold
  // threads.
  const line = map.terrain ?? [[0, map.groundY], [map.width, map.groundY]];
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  for (const [tx, ty] of line) ctx.lineTo(x + tx * scale, Y(ty));
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.fillStyle = 'rgba(143,208,255,0.13)';
  ctx.fill();
  ctx.strokeStyle = NIGHT.blue;
  ctx.lineWidth = 1.1;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.beginPath();
  line.forEach(([tx, ty], i) => (i ? ctx.lineTo(X(tx), Y(ty)) : ctx.moveTo(X(tx), Y(ty))));
  ctx.stroke();
  ctx.fillStyle = 'rgba(143,208,255,0.85)';
  for (const p of map.platforms) ctx.fillRect(x + p.x * scale, Y(p.y) - 0.5, Math.max(1, p.w * scale), 1.3);
  ctx.fillStyle = 'rgba(255,215,122,0.6)';
  for (const r of map.ropes) ctx.fillRect(x + r.x * scale - 0.4, Y(r.top), 0.8, (r.bottom - r.top) * sy);
  // Doors: little pink arches.
  for (const p of map.portals) {
    if (p.hidden) continue;
    const px = x + p.x * scale;
    const py = Y(p.y);
    ctx.strokeStyle = NIGHT.pink;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(px, py - 1, 2.6, Math.PI, 0);
    ctx.lineTo(px + 2.6, py);
    ctx.moveTo(px - 2.6, py - 1);
    ctx.lineTo(px - 2.6, py);
    ctx.stroke();
  }
  // People: gold pips, with a "!" or "?" when they have a quest for you.
  for (const n of map.npcs) {
    if (awayNow(world, n)) continue;
    const nx = x + n.x * scale;
    const ny = Y(npcFoot(map, n)) - 2.5;
    const mark = questMarker(world.char, n.id);
    ctx.fillStyle = mark === '?' ? '#7ff0b8' : NIGHT.gold;
    ctx.beginPath();
    ctx.arc(nx, ny, mark ? 2.6 : 1.5, 0, Math.PI * 2);
    ctx.fill();
    if (mark) T(ctx, mark, nx, ny + 1.7, { size: 4.6, wt: 900, align: 'center', color: NIGHT.ink });
  }
  ctx.fillStyle = '#ff8fb8';
  for (const m of world.mobs) if (m.hp > 0) ctx.fillRect(x + m.x * scale - 0.75, Y(m.y) - 1.5, 1.5, 1.5);
  // Your companions, each in her way of fighting's colour.
  for (const b of partyMembers(world.bots)) {
    if (!b.body || b.map !== map.id) continue;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(x + b.body.x * scale, Y(b.body.y) - 2, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = fightWay(b)?.color ?? '#3fc48a';
    ctx.beginPath();
    ctx.arc(x + b.body.x * scale, Y(b.body.y) - 2, 1.5, 0, Math.PI * 2);
    ctx.fill();
  }
  // Other players hunting here: small cream dots.
  for (const b of world.bots?.list ?? []) {
    if (!b.hunter || !b.body || b.map !== map.id) continue;
    ctx.fillStyle = 'rgba(20,12,50,0.6)';
    ctx.beginPath();
    ctx.arc(x + b.body.x * scale, Y(b.body.y) - 2, 1.9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = NIGHT.mute;
    ctx.beginPath();
    ctx.arc(x + b.body.x * scale, Y(b.body.y) - 2, 1.3, 0, Math.PI * 2);
    ctx.fill();
  }
  // Friends online: sky-blue dots, party friends a bigger rose dot with a white heart-ring.
  for (const g of othersHere(world)) {
    const gx = x + g.body.x * scale;
    const gy = Y(g.body.y) - 2.5;
    const mate = inParty(g.id);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(gx, gy, mate ? 3.3 : 2.7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = g.dead ? '#b8a8c8' : mate ? '#ff6b9a' : '#3fae86';
    ctx.beginPath();
    ctx.arc(gx, gy, mate ? 2.3 : 1.9, 0, Math.PI * 2);
    ctx.fill();
  }
  // The party's pings.
  drawMinimapPings(ctx, world, X, Y);
  // You: a pink arrow pointing the way you face, with a ring pulsing out from it.
  const px = x + world.body.x * scale;
  const py = Y(world.body.y) - 3;
  const f = world.body.facing ?? 1;
  const pulse = (world.now * 1.5) % 1;
  ctx.strokeStyle = NIGHT.gold;
  ctx.globalAlpha = 1 - pulse;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(px, py, 2 + pulse * 5, 0, Math.PI * 2);
  ctx.stroke();
  ctx.globalAlpha = 1;
  const arrow = (k) => {
    ctx.beginPath();
    ctx.moveTo(px + f * 3.6 * k, py);
    ctx.lineTo(px - f * 2.6 * k, py - 3 * k);
    ctx.lineTo(px - f * 1.2 * k, py);
    ctx.lineTo(px - f * 2.6 * k, py + 3 * k);
    ctx.closePath();
    ctx.fill();
  };
  ctx.fillStyle = NIGHT.pink;
  ctx.lineJoin = 'round';
  arrow(1.45);
  ctx.fillStyle = '#ffffff';
  arrow(1);
  ctx.restore();
  // The map's calm (world/calm.js) on the right of the title bar: a petal and a little bar that
  // fills pink as the map calms, and glows once it's calm. (Between the name's tape and the fold
  // and size buttons, shorter when a long name leaves less room: it sat over both buttons, the
  // 2026-11-21 NPC sweep. With no room at all, just inside the map's top corner.)
  if (soothes(map)) {
    const v = calmOf(world);
    const right = x + w - 27;
    let bx = Math.max(x + nw + 12, right - 36);
    let by = y - 10;
    if (right - bx < 14) {
      bx = x + w - 40;
      by = y + 4;
    }
    const bw = by < y ? right - bx : 36;
    rr(ctx, bx, by + 1, bw, 3, 1.5);
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    ctx.fill();
    ctx.save();
    if (v >= CALM) {
      ctx.shadowColor = NIGHT.pink;
      ctx.shadowBlur = 4;
    }
    rr(ctx, bx, by + 1, Math.max(3, bw * v), 3, 1.5);
    ctx.fillStyle = v >= CALM ? '#ff7fb6' : v < SOUR ? '#8a80b0' : '#ffb3d1';
    ctx.fill();
    ctx.restore();
    icon(ctx, 'heart', bx - 6, by + 2.5, 6, v >= CALM ? NIGHT.pink : NIGHT.mute);
    if (hover(ui, bx - 10, by - 3, bw + 12, 11)) tooltip(ui, v >= CALM ? 'Calm: its spirit is back. More EXP here, extra finds when gathering.' : v < SOUR ? 'Souring: hunt here to calm it.' : `Calming: ${Math.round(v * 100)}%. Hunt here to calm it.`);
  }
}

// Active buffs: little felt rounds, a gold ring running down round each as it wears off (pink
// and blinking in its last five seconds), the seconds under it in the night halo.
function drawBuffs(ui, world) {
  const { ctx } = ui;
  const buffs = Object.entries(world.char.buffs);
  const y = minimapBottom(world);
  buffs.forEach(([id, b], i) => {
    const x = 8 + i * 22;
    const left = Math.max(0, b.until - world.now);
    const total = b.until - (b.since ?? b.until - 60);
    // (`keep`: it lasts as long as what gives it, your Mochi out with you: a full ring, no count.)
    const frac = b.keep ? 1 : total > 0 ? Math.min(1, left / total) : 1;
    ctx.save();
    ctx.shadowColor = NIGHT.shade;
    ctx.shadowBlur = 3;
    ctx.shadowOffsetY = 1.5;
    ctx.beginPath();
    ctx.arc(x + 9, y + 9, 9.6, 0, Math.PI * 2);
    ctx.fillStyle = NIGHT.felt;
    ctx.fill();
    ctx.restore();
    ctx.save();
    ctx.beginPath();
    ctx.arc(x + 9, y + 9, 8.4, 0, Math.PI * 2);
    ctx.clip();
    if (b.food || b.icon) drawItemIcon(ctx, b.food ?? b.icon, x + 1, y + 1);
    else drawSkillIcon(ctx, id, x + 1, y + 1);
    ctx.restore();
    const ending = !b.keep && left < 5;
    ctx.strokeStyle = 'rgba(20,12,50,0.5)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(x + 9, y + 9, 9.6, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = ending && Math.sin(world.now * 10) > 0 ? NIGHT.pink : NIGHT.gold;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(x + 9, y + 9, 9.6, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * frac);
    ctx.stroke();
    ctx.lineCap = 'butt';
    if (!b.keep) TN(ctx, `${Math.ceil(left)}`, x + 9, y + 26, { size: 6.4, wt: 900, align: 'center', color: ending ? '#ffc2d8' : '#fff3cf' });
    if (hover(ui, x, y, 18, 18)) tooltip(ui, [{ text: SKILLS[id]?.name ?? b.name, bold: true }, ...(b.about ? [{ text: b.about }] : []), { text: b.keep ? 'While it lasts' : `${Math.ceil(left)}s left`, color: COLORS.muted }]);
  });
}

// The message log: each line on its own soft pill so it reads over any background.
// On a phone the log never sits under the thumb stick or the buttons (2026-12-13): it takes the left column under
// the minimap, the buffs and the party, down to where the party panel stops above the stick (ui/party.js), the
// newest few lines only and narrow, so it never reaches the middle where she stands.
const TOUCH_LOG_FLOOR = 214;
function touchLogBox(state) {
  // (and below a boss's plaque while one's up, ui/uisize.js hudBox: on a taller screen the column moves up beside it)
  const boss = hudBoxes().find((b) => b.name === 'boss');
  const y = Math.max((state.leftColumnY ?? 110) + 2, boss ? boss.y + boss.h + 4 - FRAME.oy + FRAME.t : 0);
  const lines = Math.max(1, Math.min(3, Math.floor((TOUCH_LOG_FLOOR - y) / (11 * hudZoom()))));
  return { x: 4, y, w: 196, h: lines * 11 + 3, lines, anchor: 'lt' };
}

function drawLog(ui, world, state, box = null) {
  const { ctx } = ui;
  if (box) {
    world.messages.slice(-box.lines).forEach((m, i, shown) => {
      const y = box.y + 9 + (i - shown.length + box.lines) * 11;
      const a = Math.min(1, m.t);
      if (a <= 0) return;
      ctx.globalAlpha = a;
      ctx.beginPath();
      ctx.arc(8, y - 2.6, 1.2, 0, Math.PI * 2);
      ctx.fillStyle = NIGHT.gold2;
      ctx.fill();
      // A long line is cut short (the rest is in the full log) rather than squeezed small.
      const o = { size: 7.6, wt: 800, color: m.color };
      let line = m.text;
      if (TW(ctx, line, o) > box.w - 12) {
        while (line.length > 4 && TW(ctx, `${line}…`, o) > box.w - 12) line = line.slice(0, -1);
        line = `${line.trimEnd()}…`;
      }
      TN(ctx, line, 12, y, o);
    });
    ctx.globalAlpha = 1;
    return;
  }
  // While chatting the log sits above the chat bar and shows in full (on the Party tab, the
  // party's lines only).
  const typing = state.chat?.typing != null;
  const msgs = typing && state.chat.channel === 'party' && !state.chat.sendTo ? world.partyLog ?? [] : world.messages;
  msgs.forEach((m, i) => {
    const y = TRAY_Y - (typing ? 24 : 14) - (msgs.length - 1 - i) * 11;
    const a = typing ? 1 : Math.min(1, m.t);
    if (a <= 0) return;
    ctx.globalAlpha = a;
    // (The night look: no slips, just the words in a soft night halo, a gold bead before each.)
    ctx.beginPath();
    ctx.arc(8, y - 2.6, 1.2, 0, Math.PI * 2);
    ctx.fillStyle = NIGHT.gold2;
    ctx.fill();
    TN(ctx, m.text, 12, y, { size: 7.6, wt: 800, color: m.color, max: 250 });
  });
  ctx.globalAlpha = 1;
}

// The map name drops in on a ribbon when you arrive somewhere.
function drawBanner(ctx, world, state) {
  if (state.banner <= 0) return;
  // (Under any piece above it, as the player's card at the top on a phone: ui/uisize.js stepDown.)
  const wide = TW(ctx, world.map.name, serif(17)) + 76;
  const down = stepDown({ x: 320 - wide / 2, y: 22, w: wide, h: 26 }, hudBoxes(), ['radio']);
  // The map's name, written over the world in the title voice between two gold threads that draw
  // out from the middle, a twinkle at each end. It drifts down into place and fades away.
  const age = 2.5 - state.banner;
  const drop = Math.min(1, age / 0.45);
  const e = 1 - Math.pow(1 - drop, 3);
  const y = 40 + down + (1 - e) * -14;
  hudBox('banner', { x: 320 - wide / 2, y: y - 17, w: wide, h: 22 });
  ctx.save();
  ctx.globalAlpha = Math.min(1, state.banner * 1.5, drop * 2);
  const w = TW(ctx, world.map.name, serif(17));
  const reach = (w / 2 + 34) * Math.min(1, age / 0.6);
  for (const sd of [-1, 1]) {
    ctx.strokeStyle = NIGHT.gold2;
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(320 + sd * (w / 2 + 8), y - 5);
    ctx.lineTo(320 + sd * reach, y - 5);
    ctx.stroke();
    twinkle(ctx, 320 + sd * reach, y - 5, 3 + Math.sin(world.now * 4 + sd) * 0.8);
  }
  TN(ctx, world.map.name, 320, y, serif(17, NIGHT.gold, { align: 'center' }));
  ctx.restore();
}

// ---------- Dungeon ----------

// The run at the top right: the dungeon, this room, what's left to do, and the clock.
function drawDungeonTracker(ui, world) {
  const { ctx } = ui;
  const run = world.dungeon;
  const def = DUNGEONS[run.id];
  const th = THEMES.mint;
  const w = 138;
  const x = 640 - w - 6;
  const y = 6;
  const rows = [];
  const bosses = world.mobs.filter((m) => m.def.boss && m.hp > 0);
  const left = world.mobs.filter((m) => m.hp > 0 && !m.def.boss && !m.add).length;
  if (bosses.length) rows.push({ label: `Defeat ${bosses[0].def.name}`, done: false });
  else if (left) rows.push({ label: `Clear the room (${left} left)`, done: false });
  const task = taskProgress(world);
  if (task) rows.push({ label: `${task.label} ${task.have}/${task.need}`, done: task.have >= task.need });
  if (run.room?.cleared) rows.push({ label: 'Head through the exit', done: false, next: true });
  const h = 30 + rows.length * 10;
  hudBox('dungeon', { x, y, w, h });
  // (See-through while someone's behind it: ui/peek.js.)
  ctx.save();
  ctx.globalAlpha *= peekAlpha('dungeon', x, y, w, h);
  nightPaper(ctx, x, y, w, h);
  T(ctx, def.name, x + 6, y + 11, serif(8.2, NIGHT.gold, { max: w - 44 }));
  T(ctx, clock(world.now - run.start), x + w - 6, y + 11, serif(8, '#fff3cf', { align: 'right' }));
  const n = def.rooms.indexOf(world.map.id) + 1;
  T(ctx, `${n}/${def.rooms.length}  ${world.map.name}`, x + 6, y + 22, { size: 6.8, wt: 800, color: NIGHT.text, max: w - 40 });
  rows.forEach((r, i) => T(ctx, `${r.done ? '✓' : r.next ? '➜' : '·'} ${r.label}`, x + 8, y + 32 + i * 10, { size: 6.4, wt: r.next ? 900 : 700, color: r.done ? '#7ff0b8' : r.next ? NIGHT.gold : NIGHT.mute, max: w - 14 }));
  if (run.wipes) T(ctx, `Wipes: ${run.wipes}`, x + w - 6, y + 22, { size: 6, wt: 800, align: 'right', color: NIGHT.pink });
  ctx.restore();
}

// The Fishing Derby's live board at Lantern Lagoon (world/derby.js): time left, the top five, and
// where you stand if you're further down.
function drawDerbyBoard(ui, world) {
  const { ctx } = ui;
  const d = world.derby;
  const th = THEMES.peach ?? THEMES.mint;
  const w = 138;
  const x = 640 - w - 6;
  const y = 6;
  const rows = standings(d, d.secs ?? 0);
  const you = rows.findIndex((r) => r.you);
  const shown = rows.slice(0, 5);
  if (you >= 5) shown.push(rows[you]);
  const h = 30 + Math.max(1, shown.length) * 10;
  const left = derbyClock(world).left ?? 0;
  nightPaper(ctx, x, y, w, h);
  T(ctx, 'Fishing Derby', x + 6, y + 11, serif(8.2, NIGHT.gold));
  T(ctx, `${Math.floor(left / 60)}:${String(Math.floor(left % 60)).padStart(2, '0')}`, x + w - 6, y + 11, serif(8, '#fff3cf', { align: 'right' }));
  T(ctx, you < 0 ? 'Catch a fish to enter!' : `You're ${you + 1}${['st', 'nd', 'rd'][you] ?? 'th'} of ${rows.length}`, x + 6, y + 22, { size: 6.8, wt: 800, color: NIGHT.text });
  shown.forEach((r, i) => {
    const place = rows.indexOf(r) + 1;
    const color = r.you ? NIGHT.pink : place === 1 ? NIGHT.gold : NIGHT.mute;
    T(ctx, `${place}. ${r.name}`, x + 8, y + 32 + i * 10, { size: 6.4, wt: r.you || place === 1 ? 900 : 700, color, max: w - 50 });
    T(ctx, `${r.size} cm`, x + w - 7, y + 32 + i * 10, { size: 6.4, wt: r.you ? 900 : 700, align: 'right', color });
  });
}

// Boss moves and milestones: a boss's name card as its fight begins, a cast's hint under its
// cast bar, anything else called out big across the middle of the screen (render/fightui.js).
function drawCallout(ctx, world) {
  const c = world.dungeon.callout;
  if (!c) return;
  drawAnnounce(ctx, world, c, { age: 2.6 - c.t, life: 2.6, color: '#ff8fc1' });
}

// ---------- Tutorial ----------

// The tutorial's hint (world/tutorial.js): a pastel card at the top of the screen with the
// lesson's number and what to do, keys drawn as little keycaps; it pops in fresh for each lesson.
function drawTutorial(ui, world) {
  const lesson = currentLesson(world.char);
  if (!lesson) return;
  const { ctx } = ui;
  // On a phone, the hint for the touch controls.
  const hint = ui.input?.touch && lesson.phone ? lesson.phone : lesson.hint;
  const parts = hint.split(/(\[[^\]]+\])/).filter(Boolean);
  const size = 8.5;
  ctx.font = font(size, true);
  // With a pad, a key's cap becomes the pad's button for that action.
  const fam = ui.input?.padFamily ?? 'xbox';
  const padId = (p) => {
    if (ui.input?.device !== 'pad' || !p.startsWith('[')) return null;
    const act = ACTIONS.find(([code]) => keyName(physOf(code)) === p.slice(1, -1));
    return act ? padOf(act[0]) || null : null;
  };
  const widths = parts.map((p) => (padId(p) ? padGlyphW(padId(p), 12, fam) + 5 : p.startsWith('[') ? (ctx.font = font(size, true), ctx.measureText(p.slice(1, -1)).width + 10) : (ctx.font = font(size, true), ctx.measureText(p).width)));
  const w = Math.min(600, widths.reduce((a, b) => a + b, 0) + 92);
  const h = 24;
  const x = 320 - w / 2;
  const age = world.now - (world.char.tutorial.at ?? -9);
  const pop = age < 0.25 ? 1 + 0.12 * Math.sin((age / 0.25) * Math.PI) : 1;
  const y = 54;
  ctx.save();
  ctx.translate(320, y + h / 2);
  ctx.scale(pop, pop);
  ctx.translate(-320, -(y + h / 2));
  ctx.save();
  ctx.shadowColor = 'rgba(20,12,50,0.4)';
  ctx.shadowBlur = 5;
  ctx.shadowOffsetY = 2;
  tag(ctx, x - 6, y, w + 6, h);
  ctx.restore();
  tag(ctx, x - 6, y, w + 6, h);
  // The lesson's number, in the title voice on a felt round.
  ctx.beginPath();
  ctx.arc(x + 14, y + h / 2, 8.6, 0, Math.PI * 2);
  ctx.fillStyle = NIGHT.felt;
  ctx.fill();
  stitch(ctx, x + 7, y + h / 2 - 7, 14, 14, 7, NIGHT.gold, 0.6);
  T(ctx, `${lesson.step + 1}`, x + 14, y + h / 2 + 3.4, serif(9, NIGHT.gold, { align: 'center' }));
  T(ctx, `/${lesson.of}`, x + 25, y + h / 2 + 3, { size: 6.5, wt: 800, color: NIGHT.inkMute });
  let cx = x + 44;
  parts.forEach((p, i) => {
    if (padId(p)) drawPadGlyph(ctx, padId(p), cx + 1.5, y + h / 2, 12, fam);
    else if (p.startsWith('[')) {
      const k = p.slice(1, -1);
      felt(ctx, cx, y + 5, widths[i] - 2, 14, 4, { stitchCol: NIGHT.gold3 });
      T(ctx, k, cx + (widths[i] - 2) / 2, y + 15, { size: 7.5, wt: 900, align: 'center', color: NIGHT.gold });
    } else T(ctx, p, cx, y + 15.5, { size, wt: 800, color: NIGHT.ink });
    cx += widths[i];
  });
  // Skip this lesson.
  const sx = x + w - 34;
  const hot = hover(ui, sx, y + 5, 28, 14);
  rr(ctx, sx, y + 5, 28, 14, 7);
  ctx.fillStyle = hot ? '#f3ecfb' : 'rgba(58,47,110,0.06)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(58,47,110,0.35)';
  ctx.lineWidth = 0.8;
  ctx.stroke();
  T(ctx, 'Skip', sx + 14, y + 15, { size: 6.5, wt: 800, align: 'center', color: hot ? NIGHT.ink : NIGHT.inkMute });
  ctx.restore();
  if (clicked(ui, sx, y + 5, 28, 14)) skipLesson(world);
}
