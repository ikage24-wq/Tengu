// The Hero page (the Bag lives in bag.js, Skills in skills.js, Quests in quests.js).
// (The rules remake, 2026-12-07: there are no stat points any more. Everything here comes from your
// level, your job and your gear, so the page only reads out what they add up to and where each number
// comes from. Its look: "Her Things at Night", her satchel's Hero page.)

import { JOBS } from '../data/jobs.js';
import { expToNext } from '../core/exp.js';
import { moveDamage, critMultiplier, BASE_CRIT_RATE } from '../core/formulas.js';
import { wornGear } from '../core/character.js';
import { STATS, STAT_HELP, statText } from '../data/gearstats.js';
import { drawHero } from '../render/hero.js';
import { COLORS, windowFrame, hover, tooltip } from './kit.js';
import { NIGHT, T, TW, serif, stars, twinkle, rr as nrr } from './night.js';

// The fight: [label, shown, what it means, where it comes from].
function fightRows(char, s) {
  const pct = (v) => `${Math.round(v * 1000) / 10}%`;
  return [
    ['Attack', `${Math.round(moveDamage(s, 100)).toLocaleString()}`, 'What a plain hit of yours deals. Every move is a share of it.', `Gear ${s.watk}, your level x${s.levelShare.toFixed(2)}, your job x${s.power}`],
    ['Crit chance', pct(BASE_CRIT_RATE + s.critRate), STAT_HELP.critRate, `Everyone ${pct(BASE_CRIT_RATE)}, gear ${pct(s.critRate)}`],
    ['Crit damage', `x${critMultiplier(s).toFixed(2)}`, 'How much harder a crit hits.', `Everyone x1.50, gear ${statText('critDamage', s.critDamage)}`],
    ['Attack speed', statText('attackSpeed', s.attackSpeed), STAT_HELP.attackSpeed, null],
    ['Skill haste', statText('skillHaste', s.skillHaste), STAT_HELP.skillHaste, null],
    ['Guard', `${s.wdef.toLocaleString()}`, STAT_HELP.wdef, s.guard < 1 ? `Your job also shrugs off ${pct(1 - s.guard)} of every hit` : null],
    ['Life', `${s.maxHp.toLocaleString()}`, STAT_HELP.hp, null],
    ['Mana', `${s.maxMp.toLocaleString()}`, STAT_HELP.mp, null],
    ['Move speed', `${s.speed}%`, STAT_HELP.speed, null],
    ['Jump', `${s.jump}%`, 'How high you jump.', null],
  ];
}

// The moments and the finds: numbers only gear lines give, greyed out while you have none of one.
const EXTRA = ['bossDamage', 'pierce', 'combo', 'counter', 'juggle', 'lifeOnHit', 'healBoost', 'expPct', 'goldFind', 'dropLuck', 'tonic', 'mpRegen', 'lootMagnet'];

// The Hero page (U), on her satchel's leather. Top left her portrait in a brass locket with her name,
// level, EXP and Life and Mana on fine threads; under it the numbers she fights with as a gold ledger;
// on the right a cream card pinned to the leather with what her gear's lines add for the right moment
// and for what monsters leave behind (greyed while she has none of one).
export function statsWindow(ui, state, world) {
  const win = state.windows.stats;
  const W = 272;
  const H = 232;
  if (!windowFrame(ui, win, W, H, 'Hero', { page: 'night' })) return;
  const { ctx } = ui;
  const char = world.char;
  const s = world.stats;
  const job = JOBS[char.job];
  const t = world.now;
  const ox = win.x;
  const oy = win.y;
  const lx = ox + 4;
  const lw = 130;
  let tip = null;

  // ---- Who she is: the locket ----
  const lcx = lx + 22;
  const lcy = oy + 52;
  ctx.save();
  ctx.shadowColor = NIGHT.shade;
  ctx.shadowBlur = 5;
  ctx.shadowOffsetY = 2;
  ctx.beginPath();
  ctx.ellipse(lcx, lcy, 20, 25, 0, 0, Math.PI * 2);
  ctx.fillStyle = NIGHT.brass;
  ctx.fill();
  ctx.restore();
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(lcx, lcy, 17.5, 22.5, 0, 0, Math.PI * 2);
  ctx.clip();
  const lg = ctx.createRadialGradient(lcx, lcy - 18, 2, lcx, lcy, 30);
  lg.addColorStop(0, '#5b4cb0');
  lg.addColorStop(1, NIGHT.feltD);
  ctx.fillStyle = lg;
  ctx.fillRect(lcx - 20, lcy - 25, 40, 50);
  stars(ctx, lcx - 18, lcy - 23, 36, 24, 6, 41, 0.6, t);
  drawHero(ctx, char.appearance, wornGear(char), lcx, lcy + 30, { pose: 'idle', time: t, scale: 1.2 });
  ctx.restore();
  ctx.beginPath();
  ctx.ellipse(lcx, lcy, 17.5, 22.5, 0, 0, Math.PI * 2);
  ctx.strokeStyle = NIGHT.brassD;
  ctx.lineWidth = 1;
  ctx.stroke();
  // (The locket's bail, a little loop on top.)
  ctx.beginPath();
  ctx.arc(lcx, lcy - 27, 2.6, 0, Math.PI * 2);
  ctx.strokeStyle = NIGHT.brass;
  ctx.lineWidth = 1.3;
  ctx.stroke();
  twinkle(ctx, lcx + 15, lcy - 19, 3.2);

  const nx = lx + 47;
  const nw = lw - 47;
  T(ctx, char.name, nx, oy + 39, serif(12, NIGHT.gold, { max: nw }));
  T(ctx, `Lv ${char.level}  \u00b7  ${job.name}`, nx, oy + 49, { size: 6.5, color: NIGHT.mute, max: nw });
  // EXP: a gold thread filling as it grows, a bead where it's got to.
  const need = expToNext(char.level);
  const pct = Number.isFinite(need) ? Math.max(0, Math.min(1, char.exp / need)) : 1;
  const line = (y, frac, col, back) => {
    nrr(ctx, nx, y - 1, nw, 2, 1);
    ctx.fillStyle = back;
    ctx.fill();
    nrr(ctx, nx, y - 1, Math.max(2, nw * frac), 2, 1);
    ctx.fillStyle = col;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(nx + nw * frac, y, 2, 0, Math.PI * 2);
    ctx.fillStyle = col;
    ctx.fill();
    ctx.strokeStyle = NIGHT.seam;
    ctx.lineWidth = 0.6;
    ctx.stroke();
  };
  line(oy + 55, pct, NIGHT.gold, 'rgba(255,215,122,0.18)');
  T(ctx, Number.isFinite(need) ? `EXP ${(pct * 100).toFixed(1)}%` : 'Max level', nx, oy + 63, { size: 5.8, color: NIGHT.gold2 });
  if (hover(ui, nx - 2, oy + 51, nw + 4, 14)) tip = [{ text: 'Experience', bold: true, color: COLORS.gold }, { text: Number.isFinite(need) ? `${char.exp.toLocaleString()} / ${need.toLocaleString()}` : 'Max level', size: 8 }];
  line(oy + 69, Math.max(0, Math.min(1, char.hp / s.maxHp)), NIGHT.life, 'rgba(255,122,168,0.18)');
  line(oy + 75, Math.max(0, Math.min(1, char.mp / s.maxMp)), NIGHT.mana, 'rgba(124,198,255,0.18)');
  if (hover(ui, nx - 2, oy + 66, nw + 4, 12)) tip = [{ text: `Life ${char.hp.toLocaleString()} / ${s.maxHp.toLocaleString()}`, bold: true, color: COLORS.hp }, { text: `Mana ${char.mp.toLocaleString()} / ${s.maxMp.toLocaleString()}`, bold: true, color: COLORS.mp }];

  // ---- What she fights with: a gold ledger on the leather ----
  T(ctx, 'How she fights', lx + 4, oy + 92, serif(8.5, NIGHT.gold));
  twinkle(ctx, lx + 4 + TW(ctx, 'How she fights', serif(8.5)) + 5, oy + 89, 2.4, NIGHT.gold2);
  let y = oy + 99;
  for (const [label, shown, about, from] of fightRows(char, s)) {
    const hot = hover(ui, lx, y, lw, 12);
    if (hot) {
      nrr(ctx, lx, y, lw, 12, 4);
      ctx.fillStyle = 'rgba(255,215,122,0.12)';
      ctx.fill();
      tip = [{ text: label, bold: true }, { text: about, size: 8 }, ...(from ? [{ text: from, size: 7.5, color: COLORS.muted }] : [])];
    }
    const lwid = T(ctx, label, lx + 4, y + 8.5, { size: 6.3, color: hot ? NIGHT.text : NIGHT.mute });
    const vw = T(ctx, shown, lx + lw - 4, y + 9, serif(8, NIGHT.gold, { align: 'right', max: 56 }));
    // (A dotted gold leader from the name to the number.)
    ctx.save();
    ctx.setLineDash([0.8, 2]);
    ctx.strokeStyle = 'rgba(255,215,122,0.3)';
    ctx.lineWidth = 0.8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(lx + 8 + lwid, y + 8);
    ctx.lineTo(lx + lw - 8 - Math.min(vw, 56), y + 8);
    ctx.stroke();
    ctx.restore();
    y += 12.5;
  }

  // ---- What her gear's lines add: a cream card pinned to the leather ----
  const cx = ox + 142;
  const cw = W - 146;
  const cy = oy + 26;
  const ch = H - 30;
  ctx.save();
  ctx.shadowColor = NIGHT.shade;
  ctx.shadowBlur = 6;
  ctx.shadowOffsetY = 3;
  nrr(ctx, cx, cy, cw, ch, 6);
  ctx.fillStyle = NIGHT.paper;
  ctx.fill();
  ctx.restore();
  nrr(ctx, cx, cy, cw, ch, 6);
  ctx.strokeStyle = 'rgba(58,47,110,0.55)';
  ctx.lineWidth = 0.9;
  ctx.stroke();
  // (Faint ruled lines, like her notebook.)
  ctx.strokeStyle = 'rgba(124,160,230,0.22)';
  ctx.lineWidth = 0.6;
  for (let ly = cy + 32.5; ly < cy + ch - 4; ly += 13) {
    ctx.beginPath();
    ctx.moveTo(cx + 4, ly);
    ctx.lineTo(cx + cw - 4, ly);
    ctx.stroke();
  }
  // (A brass pin holding it on.)
  ctx.beginPath();
  ctx.arc(cx + cw / 2, cy + 2, 3, 0, Math.PI * 2);
  ctx.fillStyle = NIGHT.brass;
  ctx.fill();
  ctx.strokeStyle = NIGHT.brassD;
  ctx.lineWidth = 0.8;
  ctx.stroke();
  T(ctx, 'From her gear', cx + 8, cy + 17, serif(8.5, NIGHT.ink));
  EXTRA.forEach((k, i) => {
    const v = s[k] ?? 0;
    const ry = cy + 21 + i * 13;
    const hot = hover(ui, cx + 3, ry, cw - 6, 12);
    if (hot) {
      nrr(ctx, cx + 3, ry, cw - 6, 12, 4);
      ctx.fillStyle = 'rgba(255,143,184,0.16)';
      ctx.fill();
      tip = [{ text: STATS[k].name, bold: true }, { text: STAT_HELP[k], size: 8 }, ...(v ? [] : [{ text: 'No piece of yours has a line of it yet.', size: 7.5, color: COLORS.muted }])];
    }
    T(ctx, STATS[k].name, cx + 8, ry + 9, { size: 6.3, color: v ? NIGHT.ink : NIGHT.inkMute, max: cw - 50 });
    if (v) T(ctx, statText(k, v), cx + cw - 7, ry + 9.5, serif(8, '#b0306a', { align: 'right', max: 40 }));
    else T(ctx, '\u2013', cx + cw - 8, ry + 9, { size: 7, color: 'rgba(154,143,184,0.6)', align: 'right' });
  });
  if (tip) tooltip(ui, tip);
}
