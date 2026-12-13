// Job balance for today's four jobs (Warrior, Mage, Thief, Archer), played in the real game against practice
// dummies: tools/balance.mjs makes the hero and runs the fight, this lays the numbers out for the jobs the game has
// now. Made 2026-12-13: the old reports (balance.mjs's own, rolecheck, tune, skillcheck) are laid out for the eight
// retired paths. It measures and never changes a number ("balance later": numbers are the player's call).
//   node tools/jobbalance.mjs                levels 10, 20, 30, 40, 50 (about 40 s)
//   node tools/jobbalance.mjs 30 45          only these levels
//   node tools/jobbalance.mjs --json         the same as data
// Report: <outbox>/studio/jobs/jobs.txt and jobs.json. The studio's Balance tool shows the same table for one level.
//
// Each job is played two ways and the better one counts, since the jobs' skills are hotbar skills with cooldowns:
//   one skill     the old way: the one attack skill that does the most, pressed whenever it may, basics between
//   every skill   every attack skill pressed as it comes ready, the strongest first, basics between
// Columns: damage a second on one dummy and on five (each as a share of the damage jobs' average), how long a full
// MP bar lasts, life, seconds alive in a pack that hits back (300 = the whole test), healing a second.
import { run, measure, balanceChar, kind, BALANCE_JOBS } from './balance.mjs';
import { JOBS } from '../src/data/jobs.js';
import { SKILLS } from '../src/data/skills.js';

// (the retired paths are still data, for old saves, and play as their base jobs)
export const TODAY = BALANCE_JOBS.filter((j) => JOBS[j] && !JOBS[j].retired);
// A damage job this far from the others' average is marked.
export const OFF = 0.25;
export const LEVELS = [10, 20, 30, 40, 50];

const skillName = (id) => (id ? SKILLS[id]?.name ?? id : 'basic attacks');

// One job at one level: { job, name, role, level, single, singleHow, pack, packHow, mpLasts, maxHp, survive, heal }.
export function jobRow(job, level, { secs = 30 } = {}) {
  const m = measure(job, level, { secs });
  const c = balanceChar(job, level);
  const attacks = Object.keys(c.skills).filter((id) => kind(id) === 'attack');
  const every = (n) => {
    if (attacks.length < 2) return 0;
    const order = attacks.map((id) => ({ id, dps: run(job, level, { n, secs: Math.min(12, secs), main: id }).dps })).sort((a, b) => b.dps - a.dps).map((a) => a.id);
    return Math.round(run(job, level, { n, secs, main: order }).dps);
  };
  const e1 = every(1);
  const e5 = every(5);
  return {
    job, name: JOBS[job].name, role: m.role, level, skills: attacks.length,
    single: Math.max(m.single, e1), singleHow: e1 > m.single ? 'every skill' : skillName(m.singleSkill),
    pack: Math.max(m.pack, e5), packHow: e5 > m.pack ? 'every skill' : skillName(m.packSkill),
    mpLasts: m.mpLasts, maxHp: m.maxHp, survive: m.survive, heal: m.heal,
  };
}

// The four at one level, each with its share of the damage jobs' average, and what stands out in plain words.
export function finishTable(rows, level) {
  const dps = rows.filter((r) => r.role !== 'tank');
  const avg = (k) => dps.reduce((a, r) => a + r[k], 0) / Math.max(1, dps.length);
  const a1 = avg('single');
  const a5 = avg('pack');
  for (const r of rows) {
    r.singleBy = a1 ? r.single / a1 : 0;
    r.packBy = a5 ? r.pack / a5 : 0;
  }
  const out = [];
  const pc = (v) => `${Math.round(v * 100)}%`;
  for (const r of rows) {
    for (const [k, what] of [['singleBy', 'on one target'], ['packBy', 'on five']]) {
      if (r.role === 'tank') {
        if (r[k] > 1) out.push(`${r.name} (a tank) does ${pc(r[k])} of the damage jobs' average ${what}`);
      } else if (Math.abs(r[k] - 1) > OFF) out.push(`${r.name} does ${pc(r[k])} of the damage jobs' average ${what}`);
    }
  }
  if (rows.length > 1 && rows.every((r) => r.survive >= 300)) out.push('all of them last the whole five minutes in the pack: that test is too soft to tell them apart');
  if (rows.length > 1 && rows.every((r) => r.survive <= 2)) out.push('all of them fall at once in the pack: that test hits too hard at this level to tell them apart');
  return { level, rows, single: Math.round(a1), pack: Math.round(a5), standsOut: out };
}

export function jobTable(level, opts) {
  return finishTable(TODAY.map((j) => jobRow(j, level, opts)), level);
}

export function jobText(tables) {
  const L = [`Today's four jobs, each played the better of two ways (node tools/jobbalance.mjs; how: its header)`];
  for (const t of tables) {
    L.push('');
    L.push(`Level ${t.level}   (the damage jobs' average: ${t.single} on one target, ${t.pack} on five)`);
    L.push('  job           role   one target        how                  five targets      how                  MP lasts  life   in a pack  heals/s');
    for (const r of t.rows) {
      const n = (v, by) => `${String(v).padStart(6)} ${`(${Math.round(by * 100)}%)`.padEnd(7)}`;
      const lasts = r.mpLasts == null || r.mpLasts === Infinity ? '   never' : `${String(r.mpLasts).padStart(6)} s`;
      L.push(`  ${r.name.padEnd(13)} ${String(r.role).padEnd(6)} ${n(r.single, r.singleBy)}   ${r.singleHow.padEnd(20).slice(0, 20)} ${n(r.pack, r.packBy)}   ${r.packHow.padEnd(20).slice(0, 20)} ${lasts} ${String(r.maxHp).padStart(6)} ${`${r.survive >= 300 ? '300+' : r.survive} s`.padStart(9)} ${String(r.heal).padStart(7)}`);
    }
    for (const s of t.standsOut) L.push(`  stands out: ${s}`);
  }
  return L.join('\n');
}

// ---------- Command line ----------
if (typeof process !== 'undefined' && process.argv?.[1] && import.meta.url === (await import('node:url')).pathToFileURL(process.argv[1]).href) {
  const fs = await import('node:fs');
  const path = await import('node:path');
  const args = process.argv.slice(2);
  const levels = args.filter((a) => /^\d+$/.test(a)).map(Number);
  const t0 = Date.now();
  const tables = (levels.length ? levels : LEVELS).map((l) => jobTable(l));
  const root = path.resolve(path.dirname((await import('node:url')).fileURLToPath(import.meta.url)), '..');
  const out = process.env.TENGU_OUT ?? (fs.existsSync(path.resolve(root, '..', 'tv')) ? path.resolve(root, '..', 'tv') : path.join(root, 'out'));
  const dir = path.join(out, 'studio', 'jobs');
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'jobs.json'), JSON.stringify(tables, null, 1));
  fs.writeFileSync(path.join(dir, 'jobs.txt'), jobText(tables) + '\n');
  if (args.includes('--json')) console.log(JSON.stringify(tables, null, 1));
  else console.log(jobText(tables) + `\n\nTook ${Math.round((Date.now() - t0) / 1000)} s. Written to ${path.join(dir, 'jobs.txt')}`);
}
