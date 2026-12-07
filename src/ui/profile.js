// A player's profile: click another player, a friend online, or yourself to see their look, level,
// job, guild, stat build, gear, and full stats, and to see what they wear. A
// friend's profile asks their game for it (and has Invite and Trade buttons).
// Drawn on the night leather (the screens remake, 2026-12-07): the player on a little felt stage under a
// spotlight, their build on cream tags, their gear in felt pockets, their stats a gold ledger.

import { ITEMS, EQUIP_SLOTS, RARITIES } from '../data/items.js';
import { JOBS } from '../data/jobs.js';
import { computeStats } from '../core/stats.js';
import { moveDamage, critMultiplier, BASE_CRIT_RATE } from '../core/formulas.js';
import { itemName } from '../core/items.js';
import { wornGear } from '../core/character.js';
import { buildLabel } from '../world/bots.js';
import { fightWay } from '../world/companions/brain.js';
import { drawHero } from '../render/hero.js';
import { withZoom } from '../render/pixel.js';
import { COLORS, windowFrame, tabs, text, box, button, hover, tooltip, well, sparkle, wrap, icon, font, itemSlot, fit } from './kit.js';
import { itemTooltip } from './tooltips.js';
import { NIGHT, T, TW, serif, rr, stitch, twinkle, tag as paperTag } from './night.js';
import { online } from '../net/online.js';
import { askInspect, askParty, partyBlocker, inParty, askTrade } from '../net/together.js';

const SLOT_NAMES = { weapon: 'Weapon', hat: 'Hat', top: 'Top', bottom: 'Bottom', shoes: 'Shoes', gloves: 'Gloves', cape: 'Cape', earring: 'Earrings', ring: 'Ring', charm: 'Charm' };

export function openProfile(state, who) {
  state.profile = who;
  const win = state.windows.profile;
  win.open = true;
  win.tab = 0;
  state.order = [...state.order.filter((k) => k !== 'profile'), 'profile'];
}

export function profileWindow(ui, state, world) {
  const win = state.windows.profile;
  const who = state.profile;
  const bot = who?.kind === 'bot' ? world.bots?.list.find((b) => b.id === who.id) : null;
  const friend = who?.kind === 'ghost' ? online.ghosts.get(who.id) : null;
  if (friend) askInspect(friend.id);
  const card = friend?.inspect;
  const char = who?.kind === 'self' ? world.char : friend ? card?.char : bot?.char;
  const H = card ? 262 : 236;
  const W = 320;
  if (!windowFrame(ui, win, W, H, char ? `${char.name}'s Profile` : friend ? `${friend.name}'s Profile` : 'Profile', { page: 'night', icon: 'user' })) return;
  const { ctx } = ui;
  const th = ui.theme;
  if (!char) {
    if (friend) {
      T(ctx, `Asking ${friend.name}'s game...`, win.x + W / 2, win.y + 110, serif(9, NIGHT.mute, { align: 'center' }));
      for (let i = 0; i < 5; i++) {
        const a = world.now * 3 + (i / 5) * Math.PI * 2;
        twinkle(ctx, win.x + W / 2 + Math.cos(a) * 16, win.y + 135 + Math.sin(a) * 8, 2.4, i % 2 ? NIGHT.pink : NIGHT.gold);
      }
    } else T(ctx, 'This player has logged out.', win.x + W / 2, win.y + 60, serif(9, NIGHT.mute, { align: 'center' }));
    return;
  }
  const s = who.kind === 'self' ? world.stats : computeStats(char);

  // The character on a little stage, with their name, job, guild, and build.
  const lx = win.x + 8;
  const ly = win.y + 24;
  // The stage: deep felt, a spotlight on them, a gold running stitch.
  rr(ctx, lx, ly, 104, 204, 8);
  ctx.fillStyle = NIGHT.feltD;
  ctx.fill();
  ctx.save();
  rr(ctx, lx, ly, 104, 204, 8);
  ctx.clip();
  const spot = ctx.createRadialGradient(lx + 52, ly + 96, 3, lx + 52, ly + 70, 70);
  spot.addColorStop(0, 'rgba(255,230,170,0.32)');
  spot.addColorStop(1, 'rgba(200,184,255,0)');
  ctx.fillStyle = spot;
  ctx.fillRect(lx, ly, 104, 204);
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.beginPath();
  ctx.ellipse(lx + 52, ly + 104, 26, 4.5, 0, 0, 7);
  ctx.fill();
  ctx.restore();
  stitch(ctx, lx + 1.8, ly + 1.8, 100.4, 200.4, 6.5, NIGHT.gold2, 0.6);
  ctx.save();
  ctx.beginPath();
  ctx.rect(lx + 2, ly + 2, 100, 110);
  ctx.clip();
  withZoom(2, () => drawHero(ctx, char.appearance, wornGear(char), lx + 52, ly + 104, { pose: 'idle', time: world.now, scale: 1.7, facing: 1, job: char.job }));
  ctx.restore();
  const pro = bot?.pro;
  T(ctx, char.name, lx + 52, ly + 125, serif(10, pro ? NIGHT.brass : NIGHT.gold, { align: 'center', max: 96 }));
  if (pro) twinkle(ctx, lx + 9, ly + 121, 3, NIGHT.brass);
  T(ctx, `Lv ${char.level} ${JOBS[char.job].name}`, lx + 52, ly + 136, { size: 7, wt: 800, align: 'center', color: NIGHT.mute });
  if (bot?.guild) T(ctx, `<${bot.guild}>`, lx + 52, ly + 147, { size: 7, wt: 900, align: 'center', color: '#9be8b8' });
  // A little cream tag, a thread of colour down its front.
  const tag = (label, y, fill) => {
    const w = TW(ctx, label, { size: 7, wt: 900 }) + 18;
    const x0 = lx + 52 - w / 2;
    paperTag(ctx, x0, y, w, 12);
    rr(ctx, x0 + 6, y + 3, 2, 6, 1);
    ctx.fillStyle = fill;
    ctx.fill();
    T(ctx, label, lx + 52 + 4, y + 8.6, { size: 7, wt: 900, align: 'center', color: NIGHT.ink });
  };
  tag(buildLabel(char), ly + 154, th.main);
  if (pro) tag('★ Top player', ly + 169, '#e0a52f');
  if (who.kind === 'self') {
    tag("That's you!", ly + 169, COLORS.accent);
    // Your Monster Book and fish (also B).
    if (button(ui, lx + 12, ly + 183, 80, 16, 'Collection', { size: 7.5, iconName: 'crown', theme: 'gold' })) {
      state.windows.collection.open = true;
      state.order = [...state.order.filter((k) => k !== 'collection'), 'collection'];
    }
  }
  // A friend online: invite them, or trade.
  if (friend) {
    if (inParty(friend.id)) tag('In your party', ly + 169, '#3fae86');
    else {
      const why = partyBlocker(friend);
      if (button(ui, lx + 6, ly + 166, 92, 15, why === 'Waiting for an answer' ? 'Invited...' : 'Invite to party', { size: 7, primary: true, enabled: !why, iconName: 'heart' })) askParty(world, friend.id);
      if (why && why !== 'Waiting for an answer' && hover(ui, lx + 6, ly + 166, 92, 15)) tooltip(ui, [{ text: why, size: 8, color: COLORS.bad }]);
    }
    if (button(ui, lx + 6, ly + 184, 92, 15, 'Trade', { size: 7, enabled: !online.trade, iconName: 'coin' })) askTrade(world, friend.id);
  }
  const way = bot?.party ? fightWay(bot) : null;
  if (way) tag(`Party · ${way.label}`, ly + (pro ? 184 : 169), way.color);

  // Tabs: gear and stats.
  const names = ['Gear', 'Stats'];
  win.tab = Math.min(win.tab ?? 0, names.length - 1);
  const rx = win.x + 120;
  win.tab = tabs(ui, rx, win.y + 24, names, win.tab, { w: 60 });
  const page = names[win.tab];
  const rw = W - 128;
  let y = win.y + 46;

  if (page === 'Gear') {
    // Two columns of five (the gear, then the jewellery and bench-made trinkets). Each row is tall
    // enough for a long name on two lines ("Thornweave Bracers" never cut to "Thornweave Bra...").
    const cw = (rw - 4) / 2;
    const rh = 28;
    EQUIP_SLOTS.forEach((slot, i) => {
      const inst = char.equipment[slot];
      const def = inst ? ITEMS[inst.id] : null;
      const cx = rx + Math.floor(i / 5) * (cw + 4);
      const cy = y + (i % 5) * (rh + 2);
      const rare = inst?.rarity ? RARITIES[inst.rarity] : null;
      const hot = hover(ui, cx, cy, cw, rh);
      rr(ctx, cx, cy, cw, rh, 6);
      ctx.fillStyle = hot ? NIGHT.felt2 : 'rgba(23,18,58,0.45)';
      ctx.fill();
      itemSlot(ctx, cx + 2, cy + (rh - 22) / 2, 22, inst, { shadow: false, ghost: null, state: hot && inst ? 'hot' : null });
      T(ctx, SLOT_NAMES[slot], cx + 28, cy + 8, { size: 6, wt: 700, color: NIGHT.mute });
      const color = rare ? rare.color : def ? NIGHT.text : NIGHT.inkMute;
      const [l1, l2] = def ? twoLines(ctx, itemName(inst), cw - 32, 7) : ['—', ''];
      T(ctx, l1, cx + 28, cy + 16.5, { size: 7, wt: 900, color });
      if (l2) T(ctx, l2, cx + 28, cy + 24.5, { size: 7, wt: 900, color });
      if (inst && hover(ui, cx, cy, cw, rh)) tooltip(ui, itemTooltip(world.char, inst.id, inst));
    });
    return;
  }

  if (page === 'Stats') {
    // (The rules remake, 2026-12-07: no stat points; what their gear adds up to.)
    const pc = (v) => `${Math.round(v * 1000) / 10}%`;
    const rows = [
      ['Life', `${who.kind === 'self' ? char.hp : card?.hp ?? s.maxHp} / ${s.maxHp}`], ['Mana', `${who.kind === 'self' ? char.mp : card?.mp ?? s.maxMp} / ${s.maxMp}`],
      ['Attack', `${Math.round(moveDamage(s, 100)).toLocaleString()}`],
      ['Crit chance', pc(BASE_CRIT_RATE + s.critRate)], ['Crit damage', `x${critMultiplier(s).toFixed(2)}`],
      ['Guard', `${s.wdef}`], ['Attack speed', `+${pc(s.attackSpeed)}`], ['Skill haste', `+${pc(s.skillHaste)}`],
      ['Move speed', `${s.speed}%`],
      ...(card ? [['Monster cards · Fish', `${card.cards ?? 0} · ${card.fish ?? 0}`]] : []),
    ];
    // A gold ledger: the name, a dotted leader, the number.
    y += 7;
    for (const [k, v] of rows) {
      const kw = T(ctx, k, rx + 6, y, { size: 7, wt: 800, color: NIGHT.mute });
      const vw = T(ctx, v, rx + rw - 6, y, serif(8, NIGHT.gold, { align: 'right' }));
      ctx.strokeStyle = 'rgba(255,215,122,0.3)';
      ctx.lineWidth = 0.7;
      ctx.setLineDash([0.8, 2]);
      ctx.beginPath();
      ctx.moveTo(rx + 10 + kw, y - 2);
      ctx.lineTo(rx + rw - 10 - vw, y - 2);
      ctx.stroke();
      ctx.setLineDash([]);
      y += 14;
    }
    return;
  }
}

// A name on up to two lines in `w`: as many words as fit on the first, the rest on the second
// (cut short only if even that runs over).
function twoLines(ctx, name, w, size) {
  ctx.font = font(size, true);
  const words = name.split(' ');
  let first = words[0];
  let k = 1;
  while (k < words.length && ctx.measureText(`${first} ${words[k]}`).width <= w) first += ` ${words[k++]}`;
  const rest = words.slice(k).join(' ');
  return [fit(ctx, first, w, size, true), rest ? fit(ctx, rest, w, size, true) : ''];
}
