// What the easy makers (Quest maker, Item maker, Monster card) share: prices on the game's own scales, and saving
// to the data editor's edit files (data/edits/*.js, laid over the game's tables by edits/apply.js).
//   Quest pay: a side quest pays what hunting those same minutes would at its level (the player's "Match hunting",
//   2026-11-21), never more than about 80% of a level (tools/quest-audit.mjs checks the real thing).
//   Drop prices: an ordinary drop is about a quarter of what a kill at its level is worth, at its chance.
//   The money scale: 100 gold is low, 1,000 decent, 100,000 a lot.
import { moneyPerHour, statCurves } from './balance.js';
import { expToNext } from '../../../src/core/exp.js';
import { lit } from './jsfile.js';

// A normal player's pace: kills a minute (balance.js levelPace uses the same).
export const KPM = 4;
let rates = null;
// Hunting at `level` on the best map for it: { expMin, goldMin } a minute.
export function huntRate(level) {
  rates ??= moneyPerHour({ kpm: KPM }).rows;
  const fits = rates.filter((r) => r.level >= level - 6 && r.level <= level + 3);
  const pool = fits.length ? fits : [...rates].sort((a, b) => Math.abs(a.level - level) - Math.abs(b.level - level)).slice(0, 2);
  const best = pool.reduce((a, r) => (r.expHour > a.expHour ? r : a), pool[0] ?? { expHour: 0, perHour: 0 });
  return { expMin: best.expHour / 60, goldMin: best.perHour / 60 };
}
// Rounded the way the game's own numbers are (two significant figures).
export const nice = (v) => {
  if (v <= 0) return 0;
  const p = 10 ** Math.max(0, Math.floor(Math.log10(v)) - 1);
  return Math.round(v / p) * p;
};
// Matched to the game's own side quests (2026-12-01, the median of 96 from level 10 up): a step really takes about
// 2.4 times the straight-line guess below (walking there, finding the monsters, the hand-in), and quests lean
// toward experience (about 1.8 times hunting's share of it).
const REAL_TIME = 2.4;
const EXP_LEAN = 1.8;
// A side quest's pay for `minutes` of work at `level` (stepMinutes' sum): { exp, gold, capped, min } (min: the
// real minutes it takes a normal player).
export function questPay(level, minutes) {
  const r = huntRate(level);
  const cap = 0.8 * expToNext(level);
  const min = minutes * REAL_TIME;
  const exp = r.expMin * min * EXP_LEAN;
  return { exp: nice(Math.min(exp, cap)), gold: nice(r.goldMin * min), capped: exp > cap, min: Math.round(min) };
}
// How long a quest step takes at a normal pace (minutes): killing, collecting at a drop's chance, walking.
export function stepMinutes(o, { chanceOf = () => 0.5 } = {}) {
  if (o.type === 'kill') return (o.count ?? 1) / KPM + 1;
  if (o.type === 'collect') return (o.count ?? 1) / (KPM * Math.max(0.05, chanceOf(o.item))) + 1;
  if (o.type === 'visit') return 3;
  return 2;
}
let curves = null;
// A kill's worth at `level` (gold and drops), and so a fair price for a drop of chance `chance` there.
export function killWorth(level) {
  curves ??= statCurves();
  return curves.loot.curve(level) || 10;
}
export const dropPrice = (level, chance) => Math.max(1, nice((0.25 * killWorth(level)) / Math.max(0.01, chance)));
// The usual numbers of an ordinary monster at `level` (health, attack, experience).
export function usualAt(level) {
  curves ??= statCurves();
  return { hp: nice(curves.hp.curve(level)), atk: nice(curves.atk.curve(level)), exp: nice(curves.exp.curve(level)) };
}
// Words for an amount of gold on the money scale.
export const goldWords = (g) => (g < 100 ? 'pocket money' : g < 1000 ? 'low' : g < 10000 ? 'decent' : g < 100000 ? 'good money' : 'a lot');

// Writes one of the data editor's edit files: `konst` (MOB_EDITS...), `file` (mobs...), `what` (monsters...).
export function saveEditFile(S, { file, konst, what, edits }) {
  const body = `// The ${what} edited in Tengu Studio's data editor (docs/studio.md, "Data"), by id: { 'field' or 'field.sub': value },\n// laid over data/${file}.js's own (edits/apply.js). The studio writes this file (never by hand).\n\nexport const ${konst} = {\n${Object.entries(edits).map(([id, patch]) => `  ${/^[A-Za-z_$][\w$]*$/.test(id) ? id : JSON.stringify(id)}: ${lit(patch)},`).join('\n')}\n};\n`;
  return S.api.save(`src/data/edits/${file}.js`, body);
}
export const idOf = (name, taken) => {
  const base = String(name).toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '') || 'thing';
  let id = base;
  for (let n = 2; taken(id); n++) id = `${base}_${n}`;
  return id;
};
