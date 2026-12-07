// The Life Skills page (G), on her satchel's leather: Fishing, Gathering, Mining, Cooking and
// Crafting (core/life.js) as her merit badges. Each is a round embroidered felt badge with the
// skill's picture, its EXP sewn round the rim as a ring of gold stitches filling up, its name and
// level beside it, what the next level gives (and what the next tier opens), and the tool in use.
// Hover a row for what the level does now.
//
// It moves like the rest of the UI: each picture bobs on its own beat, the ring eases to its value
// and glows when EXP comes in, and a level up pops the level number and bursts stars off its badge.

import { LIFE_SKILLS, LIFE_NAMES, LIFE_MAX, TIER_LEVEL, lifeLevel, lifeExp, lifeExpToNext, perksAt, toolFor } from '../core/life.js';
import { drawItemIcon } from '../render/icons.js';
import { lifeIcon } from '../render/life-fx.js';
import { COLORS, windowFrame, hover, tooltip, icon } from './kit.js';
import { NIGHT, T, serif, twinkle } from './night.js';

const W = 340;
const H = 232;
// The skills that take a tool (crafted at a bench); cooking and crafting don't.
const TOOLED = { fishing: 'rod', mining: 'pickaxe', gathering: 'sickle' };
const ROW = 38;
const MINT = '#5fd3a0';

// What each level does for a skill, in words: [perk key, short, long].
const PERKS = {
  fishing: [['time', 'bites sooner', 'Bites come sooner'], ['extra', 'two at once', 'Chance of a second fish'], ['rare', 'rarer fish', 'Rare fish bite more']],
  gathering: [['time', 'quicker', 'Quicker picking'], ['extra', 'more finds', 'Chance of one more find'], ['rare', 'rarer finds', 'Better rare finds'], ['rest', 'regrows sooner', 'Spots grow back sooner']],
  mining: [['time', 'quicker', 'Quicker mining'], ['extra', 'more ore', 'Chance of one more ore'], ['rare', 'more gems', 'Better gem chance'], ['rest', 'veins refill sooner', 'Veins refill sooner']],
  cooking: [['extra', 'extra serving', 'Chance of an extra serving']],
  crafting: [],
};
const ABOUT = {
  fishing: 'Cast at a fishing spot (Up).',
  gathering: 'Herbs, fruit, honey, wood, fibre.',
  mining: 'Ore and gems in cliffs and caves.',
  cooking: 'Cook dishes at a town stove.',
  crafting: 'Gear, tools and charms at a bench.',
};

// A perk's value as a share: how much quicker, the chance, the boost, how much shorter.
const pct = (key, p) => (key === 'time' ? 1 / p.time - 1 : key === 'extra' ? p.extra : key === 'rare' ? p.rare - 1 : key === 'rest' ? 1 - p.rest : 0);
const show = (v) => `${Math.round(v * 1000) / 10}%`;

function toolLine(def) {
  if (!def) return null;
  const l = def.life;
  const bits = [l.speed && `+${Math.round(l.speed * 100)}% speed`, l.yield && `+${Math.round(l.yield * 100)}% finds`, l.rare && `+${Math.round(l.rare * 100)}% rare`].filter(Boolean);
  return `${def.name}${bits.length ? ` (${bits.join(', ')})` : ''}`;
}

export function lifeWindow(ui, state, world) {
  const win = state.windows.life;
  if (!windowFrame(ui, win, W, H, 'Life Skills', { page: 'night' })) return;
  const { ctx } = ui;
  const char = world.char;
  const t = world.now;
  const x = win.x + 6;
  const w = W - 12;
  let y = win.y + 24;
  const anim = (win.anim ??= {});
  for (const [i, skill] of LIFE_SKILLS.entries()) {
    const level = lifeLevel(char, skill);
    const need = lifeExpToNext(level);
    const ratio = level >= LIFE_MAX ? 1 : lifeExp(char, skill) / need;
    // The ring eases toward its value (and from empty after a level up); a gain makes it glow.
    const a = (anim[skill] ??= { shown: ratio, level, exp: lifeExp(char, skill), flashAt: -9, upAt: -9 });
    if (level > a.level) {
      a.upAt = t;
      a.shown = 0;
    }
    if (level !== a.level || lifeExp(char, skill) > a.exp) a.flashAt = t;
    a.level = level;
    a.exp = lifeExp(char, skill);
    const dt = Math.max(0, Math.min(0.1, t - (a.at ?? t)));
    a.at = t;
    a.shown += (ratio - a.shown) * (1 - Math.exp(-dt * 9));
    const hot = hover(ui, x, y, w, ROW - 2);
    if (hot) {
      ctx.beginPath();
      ctx.roundRect(x, y, w, ROW - 2, 8);
      ctx.fillStyle = 'rgba(255,215,122,0.08)';
      ctx.fill();
    }
    if (i) {
      ctx.save();
      ctx.setLineDash([1.6, 2.2]);
      ctx.strokeStyle = 'rgba(255,215,122,0.18)';
      ctx.lineWidth = 0.7;
      ctx.beginPath();
      ctx.moveTo(x + 40, y - 1);
      ctx.lineTo(x + w - 6, y - 1);
      ctx.stroke();
      ctx.restore();
    }

    // The badge: a felt round with the picture, bobbing on its own beat, its EXP stitched round it.
    const cx = x + 18;
    const cy = y + (ROW - 2) / 2;
    const fresh = t - a.flashAt;
    ctx.save();
    ctx.shadowColor = NIGHT.shade;
    ctx.shadowBlur = 3;
    ctx.shadowOffsetY = 1.5;
    ctx.beginPath();
    ctx.arc(cx, cy, 15, 0, Math.PI * 2);
    ctx.fillStyle = ['#2f6f78', '#3f6f4a', '#5a4a7a', '#7a4a4a', '#6a5a3a'][i % 5];
    ctx.fill();
    ctx.restore();
    ctx.beginPath();
    ctx.arc(cx, cy, 15, 0, Math.PI * 2);
    ctx.strokeStyle = NIGHT.seam;
    ctx.lineWidth = 0.8;
    ctx.stroke();
    // (The ring: faint stitches all the way round, gold ones as far as the EXP has got.)
    const n = 28;
    for (let k = 0; k < n; k++) {
      const a0 = -Math.PI / 2 + (k / n) * Math.PI * 2;
      const a1 = a0 + (Math.PI * 2) / n * 0.55;
      const done = k / n < a.shown - 1e-6;
      ctx.beginPath();
      ctx.arc(cx, cy, 12.5, a0, a1);
      ctx.strokeStyle = done ? NIGHT.gold : 'rgba(255,255,255,0.18)';
      ctx.lineWidth = done ? 1.4 : 0.9;
      if (done && fresh < 0.4) {
        ctx.save();
        ctx.shadowColor = NIGHT.gold;
        ctx.shadowBlur = 6 * (1 - fresh / 0.4);
        ctx.stroke();
        ctx.restore();
      } else ctx.stroke();
    }
    const id = lifeIcon(skill);
    const bob = Math.sin(t * 2.2 + i * 1.3) * 1;
    const up = t - a.upAt;
    const pop = up < 0.5 ? 1 + 0.35 * Math.sin((up / 0.5) * Math.PI) : 1;
    if (id) drawItemIcon(ctx, id, cx - 8 * pop, cy - 8 * pop + bob, pop);
    else icon(ctx, 'leaf', cx, cy + bob, 14 * pop, NIGHT.gold);
    if (up < 0.9) {
      // A level up: stars burst off the badge.
      for (let k = 0; k < 6; k++) {
        const ang = (k / 6) * Math.PI * 2 + up * 2;
        const r = 10 + up * 26;
        ctx.globalAlpha = 1 - up / 0.9;
        twinkle(ctx, cx + Math.cos(ang) * r, cy + Math.sin(ang) * r, 3, k % 2 ? NIGHT.gold : '#7ff0b8');
      }
      ctx.globalAlpha = 1;
    }

    // Name and level; the EXP in words; the tool in hand (if it takes one and you have it).
    const nx = x + 40;
    T(ctx, LIFE_NAMES[skill], nx, y + 12, serif(9, NIGHT.text));
    const lvScale = up < 0.4 ? 1 + 0.4 * Math.sin((up / 0.4) * Math.PI) : 1;
    T(ctx, `Lv ${level}`, nx + 92, y + 12, serif(9 * lvScale, NIGHT.gold, { align: 'right' }));
    T(ctx, level >= LIFE_MAX ? 'Mastered' : `${lifeExp(char, skill).toLocaleString()} / ${need.toLocaleString()} EXP`, nx, y + 22, { size: 6, color: NIGHT.mute, max: 92 });
    const held = TOOLED[skill] ? toolFor(char, skill) : null;
    if (held) T(ctx, held.name, nx, y + 31, { size: 6, color: '#7ff0b8', max: 92 });

    // What the next level gives, and what you do.
    const rx = x + 144;
    const rw = x + w - 6 - rx;
    const tool = toolFor(char, skill);
    const now = perksAt(level, tool);
    const next = perksAt(level + 1, tool);
    const opens = TIER_LEVEL.indexOf(level + 1);
    let line;
    let color = NIGHT.text;
    if (level >= LIFE_MAX) {
      line = 'Mastered!';
      color = NIGHT.gold;
    } else if (opens > 1) {
      line = `Tier ${opens} spots and recipes open!`;
      color = NIGHT.gold;
    } else if (PERKS[skill].length) {
      line = PERKS[skill].map(([k, short]) => `+${show(pct(k, next) - pct(k, now))} ${short}`).slice(0, 2).join(', ');
    } else line = 'Better crafts as you level';
    T(ctx, level >= LIFE_MAX ? 'Level' : `At Lv ${level + 1}`, rx, y + 10, serif(6.6, NIGHT.gold2));
    T(ctx, line, rx, y + 20, { size: 6.8, color, max: rw });
    T(ctx, ABOUT[skill], rx, y + 30, { size: 6.2, wt: 700, color: NIGHT.mute, max: rw });

    if (hot) {
      const lines = [{ text: `${LIFE_NAMES[skill]} Lv ${level}`, bold: true }];
      for (const [k, , long] of PERKS[skill]) lines.push({ text: `${long}: ${show(pct(k, now))}`, size: 8 });
      if (!PERKS[skill].length) lines.push({ text: 'Higher levels open recipes and roll better quality.', size: 8 });
      const nextTier = TIER_LEVEL.find((lv) => lv > level);
      if (nextTier) lines.push({ text: `Tier ${TIER_LEVEL.indexOf(nextTier)} opens at Lv ${nextTier}`, size: 8, color: COLORS.gold });
      if (TOOLED[skill]) lines.push(tool ? { text: `Tool: ${toolLine(tool)}`, size: 8, color: '#3f9f5f' } : { text: 'No tool yet: craft one at a bench.', size: 8, color: COLORS.muted });
      lines.push({ text: 'Every action also gives character EXP.', size: 7.5, color: COLORS.muted });
      tooltip(ui, lines);
    }
    y += ROW;
  }
  // Tools: said once, for the skills still without one.
  const missing = Object.keys(TOOLED).filter((s) => !toolFor(char, s));
  if (missing.length) {
    const names = missing.map((s) => ({ fishing: 'rod', mining: 'pickaxe', gathering: 'sickle' })[s]);
    const list = names.length > 1 ? `${names.slice(0, -1).join(', ')} or ${names[names.length - 1]}` : names[0];
    icon(ctx, 'hammer', x + 8, y + 4, 8, NIGHT.gold2);
    T(ctx, `No ${list} yet: craft tools at a bench for quicker, bigger finds.`, x + 16, y + 7, { size: 6.3, wt: 700, color: NIGHT.mute, max: w - 24 });
  }
}
