// Balance (docs/studio.md, "Generators"): the monsters' numbers by level (health, attack, experience, gold) with
// the curve they follow and the ones off it; money an hour on every hunting map, on the money scale (100 gold is
// low, 1,000 decent, 100,000 a lot), with the maps off the curve; and the levelling pace from them, against the
// wanted ~34 hours to level 50. It reports; it never changes a number (any change comes to you first).
import { MOBS } from '../../../src/data/mobs.js';
import { MAPS } from '../../../src/data/maps.js';
import { ITEMS } from '../../../src/data/items.js';
import { expToNext } from '../../../src/core/exp.js';

// (what a shop pays: drops and finds in full, potions and food 40%, gear a tenth: ui/tooltips.js sellPrice)
const sell = (id) => {
  const d = ITEMS[id];
  if (!d) return 0;
  return Math.max(1, Math.floor((d.price || 0) * (d.type === 'etc' ? 1 : d.type === 'equip' ? 0.1 : 0.4)));
};
const goldOf = (m) => (Array.isArray(m.gold) ? (m.gold[0] + m.gold[1]) / 2 : m.gold ?? 0);
export const lootOf = (m) => goldOf(m) + (m.drops ?? []).reduce((a, d) => a + (d.chance ?? 0) * sell(d.id), 0);

// A curve through (level, value) points: value = e^(a + b level), fitted to their logs.
function fit(points) {
  const P = points.filter((p) => p.v > 0);
  const n = P.length;
  if (n < 2) return () => P[0]?.v ?? 0;
  const mx = P.reduce((a, p) => a + p.l, 0) / n;
  const my = P.reduce((a, p) => a + Math.log(p.v), 0) / n;
  const sxy = P.reduce((a, p) => a + (p.l - mx) * (Math.log(p.v) - my), 0);
  const sxx = P.reduce((a, p) => a + (p.l - mx) ** 2, 0) || 1;
  const b = sxy / sxx;
  const a = my - b * mx;
  return (l) => Math.exp(a + b * l);
}

export const STATS = { hp: 'Health', atk: 'Attack', exp: 'Experience', loot: 'Gold and drops a kill' };
const median = (vs) => {
  const a = [...vs].sort((x, y) => x - y);
  return a.length ? (a.length % 2 ? a[(a.length - 1) / 2] : (a[a.length / 2 - 1] + a[a.length / 2]) / 2) : 0;
};
// Each stat by level for the ordinary monsters (bosses are their own): { stat: { points, curve, off } }: `curve`
// the usual value at a level (the middle of the monsters within three levels of it), `off` the ones more than 1.6
// times or less than a 1.6th of what the others at their level have.
// A boss fight's helper (called up by its boss and never striking: a mender feeding it, a bubble, a wind-up mole)
// isn't an ordinary monster: its numbers are the fight's.
export const isHelper = (m) => Boolean(m.fight?.mender) || (m.fight?.every ?? 0) >= 999 || (m.exp === 0 && (m.atk ?? 0) <= 1);
// Where a monster lives: only in dungeon rooms (a dungeon's tougher one may be meant), and whether it carries a key.
function homeOf(id) {
  const maps = Object.values(MAPS).filter((m) => (m.spawns ?? []).some((s) => s.mob === id));
  return { dungeon: maps.length > 0 && maps.every((m) => m.dungeon), key: maps.some((m) => m.spawns.some((s) => s.mob === id && s.key)) };
}
export function statCurves() {
  const mobs = Object.values(MOBS).filter((m) => !m.boss && m.level != null && m.hp > 1 && !isHelper(m));
  const out = {};
  for (const k of Object.keys(STATS)) {
    const points = mobs.map((m) => ({ id: m.id, name: m.name ?? m.id, l: m.level, v: k === 'loot' ? lootOf(m) : m[k] ?? 0 }));
    const near = (l, not = null) => points.filter((p) => p !== not && Math.abs(p.l - l) <= 3 && p.v > 0).map((p) => p.v);
    const curve = (l) => median(near(l));
    const off = [];
    for (const p of points) {
      const others = near(p.l, p);
      if (others.length < 2 || p.v <= 0) continue;
      const want = median(others);
      const by = p.v / want;
      if (by > 1.6 || by < 1 / 1.6) off.push({ ...p, ...homeOf(p.id), want: Math.round(want), by: Math.round(by * 100) / 100 });
    }
    off.sort((a, b) => Math.abs(Math.log(b.by)) - Math.abs(Math.log(a.by)));
    out[k] = { points, curve, off };
  }
  return out;
}

// Money an hour on every hunting map at `kpm` kills a minute (the monsters there in their share of its spawns):
// [{ id, name, level, perHour, expHour }], with `off` the maps far off the curve through all of them.
export function moneyPerHour({ kpm = 10 } = {}) {
  const maps = Object.values(MAPS).filter((m) => !m.dungeon && !m.set && !m.indoor && (m.spawns ?? []).length);
  const rows = [];
  for (const m of maps) {
    // (a field boss isn't farmed: only the ordinary monsters count)
    const mobs = m.spawns.map((s) => MOBS[s.mob]).filter((x) => x && !x.boss);
    if (!mobs.length) continue;
    const loot = mobs.reduce((a, x) => a + lootOf(x), 0) / mobs.length;
    const exp = mobs.reduce((a, x) => a + (x.exp ?? 0), 0) / mobs.length;
    const level = Math.round(mobs.reduce((a, x) => a + (x.level ?? 1), 0) / mobs.length);
    rows.push({ id: m.id, name: m.name ?? m.id, level, perHour: Math.round(loot * kpm * 60), expHour: Math.round(exp * kpm * 60) });
  }
  const curve = fit(rows.map((r) => ({ l: r.level, v: r.perHour })));
  for (const r of rows) {
    r.want = Math.round(curve(r.level));
    r.by = Math.round((r.perHour / Math.max(1, r.want)) * 100) / 100;
  }
  return { rows: rows.sort((a, b) => a.level - b.level), off: rows.filter((r) => r.by > 2 || r.by < 0.5), curve };
}

// Hours to each level at `kpm`, hunting the best map for the level (the experience-an-hour of the maps whose
// monsters are within a few levels): where the pace jumps (a level that takes far longer than the ones round it).
// A quick shape only: the playthrough tool (tools/playthrough.mjs) measures the real pace, ~34 h to 50 the aim.
export function levelPace({ kpm = 4, to = 50 } = {}) {
  const { rows } = moneyPerHour({ kpm });
  const out = [];
  let total = 0;
  for (let lv = 1; lv < to; lv++) {
    const fits = rows.filter((r) => r.level >= lv - 6 && r.level <= lv + 3);
    const best = fits.length ? Math.max(...fits.map((r) => r.expHour)) : 0;
    const need = expToNext(lv);
    const hours = best > 0 ? need / best : null;
    if (hours != null) total += hours;
    out.push({ level: lv, need, expHour: best, hours: hours == null ? null : Math.round(hours * 100) / 100 });
  }
  // (a wall: a level taking more than twice the middle of the five round it)
  for (const L of out) {
    const round = out.filter((q) => q !== L && Math.abs(q.level - L.level) <= 2 && q.hours != null).map((q) => q.hours);
    L.wall = L.hours != null && round.length >= 2 && L.hours > 2 * median(round);
  }
  return { levels: out, total: Math.round(total * 10) / 10, target: 34 };
}

// A change proposed for a monster off its level's curve: { path, value, say } for the Data tool (edits/mobs.js),
// or null. Health, attack and experience to their level's usual (rounded as the game's own numbers are); loot by
// its gold if gold is most of it, else by its dearest drop's chance.
const round = (v, step) => Math.max(step, Math.round(v / step) * step);
export function proposeFix(stat, o) {
  const m = MOBS[o.id];
  if (!m) return null;
  if (stat === 'hp') return { path: 'hp', value: round(o.want, o.want >= 1000 ? 50 : o.want >= 100 ? 10 : 1), say: 'health' };
  if (stat === 'atk') return { path: 'atk', value: Math.max(1, Math.round(o.want)), say: 'attack' };
  if (stat === 'exp') return { path: 'exp', value: round(o.want, o.want >= 100 ? 5 : 1), say: 'experience' };
  if (stat === 'loot') {
    const gold = goldOf(m);
    const drops = (m.drops ?? []).map((d) => ({ ...d, worth: (d.chance ?? 0) * sell(d.id) }));
    const dropWorth = drops.reduce((a, d) => a + d.worth, 0);
    if (gold >= dropWorth && Array.isArray(m.gold)) {
      const k = Math.max(0, (o.want - dropWorth) / Math.max(1e-6, gold));
      return { path: 'gold', value: [Math.max(0, Math.round(m.gold[0] * k)), Math.max(1, Math.round(m.gold[1] * k))], say: 'gold' };
    }
    const top = drops.sort((a, b) => b.worth - a.worth)[0];
    if (!top || top.worth <= 0) return null;
    const rest = o.v - top.worth;
    const chance = Math.max(0.0005, Math.min(1, (top.chance * Math.max(0, o.want - rest)) / top.worth));
    const value = (m.drops ?? []).map((d) => (d.id === top.id ? { ...d, chance: Math.round(chance * 10000) / 10000 } : { ...d }));
    return { path: 'drops', value, say: `the chance of ${ITEMS[top.id]?.name ?? top.id} (${top.chance} to ${Math.round(chance * 10000) / 10000})` };
  }
  return null;
}

// Where a hunting map's money comes from: its monsters' gold and each drop, by share: [{ what, perHour, share }].
export function moneyBreakdown(mapId, { kpm = 4 } = {}) {
  const map = MAPS[mapId];
  const mobs = (map?.spawns ?? []).map((s) => MOBS[s.mob]).filter((x) => x && !x.boss);
  if (!mobs.length) return [];
  const parts = new Map();
  const add = (what, v) => parts.set(what, (parts.get(what) ?? 0) + v);
  for (const m of mobs) {
    add(`${m.name ?? m.id}'s gold`, goldOf(m) / mobs.length);
    for (const d of m.drops ?? []) add(`${ITEMS[d.id]?.name ?? d.id} (from ${m.name ?? m.id}, ${Math.round((d.chance ?? 0) * 1000) / 10}%, sells for ${sell(d.id).toLocaleString()})`, ((d.chance ?? 0) * sell(d.id)) / mobs.length);
  }
  const total = [...parts.values()].reduce((a, v) => a + v, 0) || 1;
  return [...parts.entries()].map(([what, v]) => ({ what, perHour: Math.round(v * kpm * 60), share: Math.round((v / total) * 1000) / 10 })).sort((a, b) => b.share - a.share);
}
