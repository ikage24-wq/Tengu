// The job balance tool for today's four jobs (tools/jobbalance.mjs; made 2026-12-13, when the old reports were found
// to be laid out for the eight retired paths). It measures and never changes a number.
import test from 'node:test';
import assert from 'node:assert/strict';
import { TODAY, OFF, jobRow, finishTable, jobText } from '../tools/jobbalance.mjs';
import { run } from '../tools/balance.mjs';
import { JOBS } from '../src/data/jobs.js';

test("the job balance tool plays today's jobs, never a retired path", () => {
  assert.deepEqual([...TODAY].sort(), ['moonmoth', 'sunfeather', 'tidemage', 'warrior']);
  for (const j of TODAY) assert.ok(!JOBS[j].retired && JOBS[j].tier === 1, j);
});

test('a job is played two ways and the better one counts', () => {
  const r = jobRow('tidemage', 20, { secs: 6 });
  assert.equal(r.name, JOBS.tidemage.name);
  assert.ok(r.single > 0 && r.pack > 0 && r.maxHp > 0, JSON.stringify(r));
  assert.ok(r.skills >= 2, 'a Mage of 20 has attack skills to press');
  // (every skill pressed as it comes ready is a list handed to the same fight runner the old tool uses)
  const one = run('tidemage', 20, { secs: 6, main: null }).dps;
  assert.ok(r.single >= Math.round(one), 'never worse than basic attacks alone');
});

test('what stands out is said in plain words, a tank below the damage jobs is as meant', () => {
  const row = (name, role, single, pack, survive = 100) => ({ job: name, name, role, level: 30, single, pack, survive, singleHow: 'every skill', packHow: 'every skill', mpLasts: 100, maxHp: 900, heal: 0 });
  const t = finishTable([row('Tank', 'tank', 700, 1000), row('Strong', 'dps', 1400, 3000), row('Fair', 'dps', 1000, 3100), row('Weak', 'dps', 600, 2900)], 30);
  assert.equal(t.single, 1000);
  assert.ok(Math.abs(t.rows[1].singleBy - 1.4) < 1e-9 && 0.25 === OFF);
  assert.deepEqual(t.standsOut, ["Strong does 140% of the damage jobs' average on one target", "Weak does 60% of the damage jobs' average on one target"]);
  const soft = finishTable([row('A', 'dps', 100, 100, 300), row('B', 'dps', 100, 100, 300)], 10);
  assert.match(soft.standsOut.join(' '), /too soft/);
  assert.match(jobText([t]), /Level 30[\s\S]*Strong[\s\S]*stands out: Weak/);
});
