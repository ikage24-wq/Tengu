// Mochi race balance (docs/studio.md, "Generators"): races run headless with the game's own race (world/mochi-race.js:
// the real courses, each rank's real rivals for the hour, the rivals' cheering), a Mochi of a set grade in lane one
// with its trainer cheering on the beat. For each course: does a Mochi at the top of a rank's range win that rank,
// does one at the bottom of it lose, do the grades come home in order; and which stats count there (the same Mochi
// with more points in one stat: how much sooner it's home). It reports; it changes nothing.
import { createCharacter } from '../../../src/core/character.js';
import { createWorld } from '../../../src/world/world.js';
import { rollMochi, STATS } from '../../../src/data/mochi-genes.js';
import { newRecord, evolve } from '../../../src/data/mochi-raise.js';
import { startRace, tickRace, cheerTiming, canAffordCheer } from '../../../src/world/mochi-race.js';
import { RACE_STAGES, RACE_RANKS, RANK_ORDER } from '../../../src/data/mochi-race.js';
import { rngOf } from './gen.js';

export const RACE_COURSES = Object.keys(RACE_STAGES);
export const STAT_NAMES = { run: 'Run', swim: 'Swim', power: 'Power', fly: 'Fly', stamina: 'Stamina' };
// The grades raced in each rank: where in the rank's rival range all its stats are (0 its bottom, 1 its top).
export const GRADES = [
  { id: 'bottom', name: 'the bottom of the range', k: 0 },
  { id: 'middle', name: 'the middle', k: 0.5 },
  { id: 'top', name: 'the top', k: 1 },
  { id: 'above', name: 'past the top', k: 1.25 },
];

// (One world for every race, its own: every course open, nobody watching.)
let W = null;
function simWorld() {
  if (W) return W;
  const char = createCharacter('Sim', {});
  char.raceWins = Object.fromEntries(RACE_COURSES.flatMap((s) => RANK_ORDER.map((r) => [`${s}|${r}`, true])));
  W = createWorld(char);
  W.log = () => {};
  return W;
}

// A Mochi with every stat at `points` (or `stats` for some), steady (the stoic pace), grown if asked.
export function simMochi(points, { stats = null, seed = 7, grown = true } = {}) {
  const rec = newRecord(rollMochi(seed, { coat: null }));
  rec.personality = 'stoic';
  for (const st of STATS) {
    const p = Math.max(0, Math.round(stats?.[st] ?? points));
    Object.assign(rec.stats[st], { points: p, level: Math.max(1, Math.min(99, Math.round(p / 16))) });
  }
  if (grown) {
    try {
      Object.assign(rec, { age: 99999, mood: 80 });
      evolve(rec, rngOf(seed));
    } catch {
      rec.stage = 'grown';
    }
    // (grown keeps its points: evolving raises a grade, a stat's ceiling, not its points)
    for (const st of STATS) rec.stats[st].points = Math.max(0, Math.round(stats?.[st] ?? points));
  }
  return rec;
}

// One race: { place, time (seconds; the course's limit if it didn't get home), home }.
export function raceOnce(rec, stage, rank, hour, { cheer = true } = {}) {
  const w = simWorld();
  w.race = null;
  if (!startRace(w, rec, stage, rank, { hour })) return null;
  const R = w.race;
  R.t = 1e4; // (straight past the opening and the countdown)
  const course = w.map.race;
  const quiet = { held: new Set(), pressed: new Set() };
  const you = R.racers[R.me];
  const limit = 60 * ((course.maxTime ?? 120) + 30);
  for (let n = 0; n < limit && R.phase !== 'done' && you.done == null; n++) {
    R.cheerAsk = cheer && R.phase === 'run' && cheerTiming(R, you) === 'perfect' && canAffordCheer(you);
    tickRace(w, 1 / 60, quiet);
    if (w.juice) w.juice.length = 0;
    if (w.events) w.events.length = 0;
  }
  const out = { place: you.place || 6, time: you.done ?? course.maxTime ?? 120, home: you.done != null };
  w.race = null;
  return out;
}

const pause = () => new Promise((r) => setTimeout(r, 0));

// A course's grades, rank by rank: { [rank]: { rows: [{ grade, points, wins, top3, place, home }], flags } }.
// Each grade races `races` times, a different hour's field each time.
export async function gradeLadder(stage, { races = 8, ranks = RANK_ORDER, each = null } = {}) {
  const out = {};
  for (const rank of ranks) {
    const [lo, hi] = RACE_RANKS[rank].rivals;
    const grown = RACE_RANKS[rank].grown >= 0.5;
    const rows = [];
    for (const gr of GRADES) {
      const points = Math.round(lo + (hi - lo) * gr.k);
      let wins = 0;
      let top3 = 0;
      let places = 0;
      let home = 0;
      for (let i = 0; i < races; i++) {
        const r = raceOnce(simMochi(points, { seed: 11 + i, grown }), stage, rank, 1000 + i * 7);
        if (!r) continue;
        wins += r.place === 1 ? 1 : 0;
        top3 += r.place <= 3 ? 1 : 0;
        places += r.place;
        home += r.home ? 1 : 0;
        each?.();
        if (i % 2 === 1) await pause();
      }
      rows.push({ grade: gr.id, name: gr.name, points, wins: wins / races, top3: top3 / races, place: Math.round((places / races) * 10) / 10, home: home / races });
    }
    const by = Object.fromEntries(rows.map((r) => [r.grade, r]));
    const flags = [];
    const pc = (v) => `${Math.round(v * 100)}%`;
    const rn = RACE_RANKS[rank].name;
    if (by.top.wins < 0.6) flags.push(`${rn}: a Mochi at the top of the rivals' range (every stat ${by.top.points}) wins only ${pc(by.top.wins)} of its races: hard to get past`);
    if (by.above.wins < 0.8) flags.push(`${rn}: even past the top of the range (every stat ${by.above.points}) it wins only ${pc(by.above.wins)}`);
    if (by.bottom.wins > 0.34) flags.push(`${rn}: a Mochi at the bottom of the range (every stat ${by.bottom.points}) still wins ${pc(by.bottom.wins)}: too easy`);
    if (by.bottom.home < 0.75 && rank !== 'hatchling') flags.push(`${rn}: a Mochi at the bottom of the range gets home in time in only ${pc(by.bottom.home)} of its races`);
    for (let i = 1; i < rows.length; i++) if (rows[i].place > rows[i - 1].place + 0.3) flags.push(`${rn}: ${rows[i].name} comes home behind ${rows[i - 1].name} (places ${rows[i].place} and ${rows[i - 1].place}): the grades out of order`);
    out[rank] = { rows, flags };
  }
  return out;
}

// Which stats count on a course: a Mochi with every stat at each of `levels`, then with `extra` more in one stat;
// how much sooner it's home: { levels: [{ points, base (seconds), gains: { stat: share % } }], gains: [{ stat,
// share }] (the average over the levels, the most first), flags }. The same hours' races for each, so the luck is
// the same and only the stat differs.
// (Stamina and a jump's height go by a stat's style, which steps up at 300, 700, 1100, 1600 and 2100 points: the
// extra takes each level over the next step, so a stat that counts only in steps is seen to count.)
// (Each level raced in the rank it belongs to, whose rivals' range it's in: a course can be set for its rank, a
// hurdles course's bars.)
const rankFor = (points) => RANK_ORDER.find((k) => points >= RACE_RANKS[k].rivals[0] && points <= RACE_RANKS[k].rivals[1]) ?? (points > 2100 ? 'master' : 'beginner');
export async function statFocus(stage, { levels = [250, 800, 1600], extra = 500, races = 8, each = null } = {}) {
  const timeOf = async (points, stats) => {
    const rank = rankFor(points);
    let sum = 0;
    for (let i = 0; i < races; i++) {
      sum += raceOnce(simMochi(points, { stats, seed: 31 + i, grown: RACE_RANKS[rank].grown >= 0.5 }), stage, rank, 2000 + i * 13)?.time ?? 0;
      each?.();
      if (i % 2 === 1) await pause();
    }
    return sum / races;
  };
  const rows = [];
  for (const points of levels) {
    const base = await timeOf(points, null);
    const gains = {};
    for (const st of STATS) gains[st] = Math.round(((base - (await timeOf(points, { [st]: points + extra }))) / base) * 1000) / 10;
    rows.push({ points, base: Math.round(base * 10) / 10, gains });
  }
  const gains = STATS.map((st) => ({ stat: st, share: Math.round((rows.reduce((a, r) => a + r.gains[st], 0) / rows.length) * 10) / 10 })).sort((a, b) => b.share - a.share);
  const S = RACE_STAGES[stage];
  const flags = [];
  const own = [S.stat, S.stat2].filter(Boolean);
  const shareOf = (st) => gains.find((g) => g.stat === st)?.share ?? 0;
  for (const st of own) {
    if (shareOf(st) < 2) flags.push(`${STAT_NAMES[st]} hardly counts here (${extra} more points: ${shareOf(st)}% sooner home, on average), though the course is about it`);
    else {
      const low = rows.filter((r) => r.gains[st] < 1).map((r) => r.points);
      if (low.length) flags.push(`${STAT_NAMES[st]} stops counting here from ${low.join(' and ')} points (less than 1% sooner home)`);
    }
  }
  // (a course with two stats: its first is the one it's named for, so the second shouldn't drown it out)
  if (own.length > 1 && shareOf(own[0]) * 3 < shareOf(own[1])) flags.push(`${STAT_NAMES[own[0]]} counts far less here (${shareOf(own[0])}% sooner home) than ${STAT_NAMES[own[1]]} (${shareOf(own[1])}%), though the course is first of all about ${STAT_NAMES[own[0]]}`);
  const bestOwn = Math.max(0, ...own.map(shareOf));
  if (own.length && !own.includes(gains[0].stat) && gains[0].share > bestOwn * 1.2 && gains[0].share > 2) flags.push(`${STAT_NAMES[gains[0].stat]} counts more here (${gains[0].share}% sooner home) than ${own.map((s) => `${STAT_NAMES[s]} (${shareOf(s)}%)`).join(' or ')}, which the course is about`);
  if (!own.length && gains[0].share > gains[1].share * 2.5) flags.push(`${STAT_NAMES[gains[0].stat]} decides this course (${gains[0].share}% sooner home; the next, ${STAT_NAMES[gains[1].stat]}, ${gains[1].share}%), though it's meant to test them all`);
  return { levels: rows, extra, gains, flags };
}

// A whole course looked at: { stage, name, about, ladder, focus, races, secs }.
export async function raceBalance(stage, { races = 8, each = null } = {}) {
  const t0 = Date.now();
  let n = 0;
  const tick = () => {
    n++;
    each?.(n);
  };
  const ladder = await gradeLadder(stage, { races, each: tick });
  const focus = await statFocus(stage, { races, each: tick });
  return { stage, name: RACE_STAGES[stage].name, about: RACE_STAGES[stage].about, ladder, focus, races: n, secs: Math.round((Date.now() - t0) / 100) / 10 };
}
