// Tengu Studio's own tools for finding things and keeping house (docs/studio.md, "Finding things, and whole checks in
// one go"): the finder's ranking, the command-line finder reading the tools' own headers, the outbox tidy (which
// moves and never deletes), and the review board's cards from the command line (pick cards, cards answered in chat).
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, utimesSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { fit, iconOf } from '../tools/studio/core/rail.js';
import { tools } from '../tools/studio/find.mjs';
import { plan } from '../tools/studio/tidy.mjs';

const ROOT = path.resolve(fileURLToPath(new URL('..', import.meta.url)));
const tmp = () => mkdtempSync(path.join(os.tmpdir(), 'tengu-studio-'));

test('the finder ranks a name that starts with what was typed over one that only holds it', () => {
  assert.ok(fit('bal', 'Balance') > fit('bal', 'Global light'), 'a start beats the middle of a word');
  assert.ok(fit('map', 'World map') > fit('map', 'Screens', 'every window on the map'), 'the name beats the description');
  assert.ok(fit('boss fight', 'Boss fights') > 0, 'several words: all found');
  assert.equal(fit('boss zebra', 'Boss fights'), 0, 'several words: one missing is no match');
  assert.equal(fit('', 'Anything'), 1, 'nothing typed: everything shows');
});

test("a tool's icon is only ever a short string (a method named icon was once printed as code)", () => {
  assert.equal(iconOf({ icon: '🎁', name: 'Item maker' }), '🎁');
  assert.equal(iconOf({ icon() {}, name: 'Item maker' }), 'I');
  assert.equal(iconOf({ name: 'Screens' }), 'S');
});

test('the command-line finder reads every runner job and script from their own headers', () => {
  const all = tools(ROOT);
  const jobs = all.filter((t) => t.kind === 'runner job');
  assert.ok(jobs.length >= 25, `the runner's jobs are listed (${jobs.length})`);
  for (const want of ['picture', 'check', 'fieldcheck', 'screens', 'audit']) assert.ok(jobs.some((j) => j.run.includes(`runner.cjs ${want}`)), `${want} is found`);
  // (a job's description carried over several lines stays with its job)
  assert.match(jobs.find((j) => j.run.includes('runner.cjs fieldcheck')).what, /life/);
  for (const want of ['mapcheck.mjs', 'bosscheck.mjs', 'review.mjs', 'status.mjs', 'tidy.mjs', 'perf-check.mjs']) {
    const t = all.find((x) => x.kind === 'script' && x.run.includes(want));
    assert.ok(t, `${want} is found`);
    assert.ok(t.what.length > 20, `${want} says what it is`);
  }
  assert.ok(!all.some((t) => /zz-/.test(t.run)), 'scratch pages are left out');
});

test('a parked tool stays findable by a word, marked with why, and out of the whole list', () => {
  const all = tools(ROOT);
  const parked = all.filter((t) => t.parked);
  // (2026-12-13: the duel tools while the duel is paused, the job-number tools laid out for the retired paths)
  for (const want of ['duellab.mjs', 'arena.mjs', 'rolecheck.mjs', 'tune.mjs', 'balance.mjs']) {
    const t = parked.find((x) => x.run.includes(want));
    assert.ok(t, `${want} is parked`);
    assert.ok(t.parked.length > 20, `${want} says why`);
    assert.ok(!/Parked \(/.test(t.what), `${want}: the reason is kept apart from what the tool does`);
    assert.ok(existsSync(path.join(ROOT, 'tools', want)), `${want} stays in its place (tests and tools load it)`);
  }
  for (const live of ['status.mjs', 'perf-check.mjs', 'popcheck.mjs', 'jumpcheck.mjs']) assert.ok(!all.find((x) => x.run.includes(live)).parked, `${live} is not parked`);
  const run = (...a) => execFileSync(process.execPath, [path.join(ROOT, 'tools/studio/find.mjs'), ...a], { encoding: 'utf8' });
  const whole = run();
  assert.ok(!/duellab\.mjs/.test(whole), 'the whole list leaves parked tools out');
  assert.match(whole, new RegExp(`\\(${parked.length} parked tools are left out`));
  assert.match(run('duel', 'lab'), /duellab\.mjs.*\(parked\)\s+PARKED: the duel is paused/);
  assert.equal(run('--parked').split('\n').filter((l) => /^(node|npx) /.test(l)).length, parked.length);
});

test("what's unused lists only tools nothing names, and the health report says what is broken", async () => {
  const { unused, unusedText } = await import('../tools/studio/unused.mjs');
  const u = unused({ notes: false });
  assert.ok(u.tools > 50 && u.read > 500, `${u.tools} tools, ${u.read} texts`);
  const listed = [...u.saved, ...u.scratch].map((r) => r.file);
  // (named by the docs, the tests or other tools: never listed)
  for (const f of ['tools/boss-room.html', 'tools/balance.mjs', 'tools/jobbalance.mjs', 'tools/perf-check.mjs']) assert.ok(!listed.includes(f), f);
  // (the studio's own folder is held by its registry and the smoke run)
  assert.ok(listed.every((f) => f.startsWith('tools/') && !f.startsWith('tools/studio/')));
  assert.match(unusedText({ read: 3, tools: 2, saved: [{ file: 'tools/old.html', changed: '2026-10-01' }], scratch: [] }), /Saved with the game, named nowhere: 1\n {2}tools\/old\.html/);
  const { healthText } = await import('../tools/studio/health.mjs');
  const text = healthText({ when: '2026-12-13T16:00:00.000Z', quick: true, took: 90, ok: false, verdict: '1 broken', steps: [{ name: 'The buttons', state: 'broken', line: '1 button ended in an error', more: ['playtests: Record: boom'] }, { name: 'Unused tools', state: 'fine', line: 'every page is named', more: [] }] });
  assert.match(text, /\*\*1 broken\*\*/);
  assert.match(text, /- BROKEN {2}The buttons: 1 button ended in an error\n {4}- playtests: Record: boom\n- fine {2}Unused tools/);
});

test('the studio never sends anyone to a scratch page', () => {
  // (2026-12-13: the Fight maker's "Fight it" opened tools/zz-bossroom.html, a page that was never saved with the
  // game, so in a fresh copy the button opened nothing. The room is tools/boss-room.html now.)
  const dirs = ['tools/studio', 'tools/studio/core', 'tools/studio/plugins'];
  for (const dir of dirs) {
    for (const f of readdirSync(path.join(ROOT, dir))) {
      if (!/\.(js|mjs|cjs|html)$/.test(f)) continue;
      const src = readFileSync(path.join(ROOT, dir, f), 'utf8');
      for (const m of src.matchAll(/['"`](\/?tools\/[\w./-]+\.html)/g)) {
        const page = m[1].replace(/^\//, '');
        assert.ok(!/\/zz-/.test(page), `${dir}/${f} opens a scratch page: ${page}`);
        assert.ok(existsSync(path.join(ROOT, page)), `${dir}/${f} names a page that is not there: ${page}`);
      }
    }
  }
  assert.ok(existsSync(path.join(ROOT, 'tools/boss-room.html')));
});

test('the tidy moves only old check reports and old summaries, and keeps the newest of each', () => {
  const out = tmp();
  try {
    const cave = path.join(out, 'studio', 'cave');
    const sums = path.join(out, 'studio', 'summaries');
    mkdirSync(cave, { recursive: true });
    mkdirSync(sums, { recursive: true });
    for (const f of ['check-20261201-100000.png', 'check-20261201-100000.md', 'check-20261201-100000-tips.png', 'check-20261207-140000.png', 'check-20261207-140000.md', 'cave-after.png']) writeFileSync(path.join(cave, f), 'x'.repeat(10));
    const now = Date.now();
    const old = new Date(now - 10 * 864e5);
    for (const [f, aged] of [['check-cave-2026-11-20-10-00.txt', true], ['check-cave-2026-11-27-10-00.txt', true], ['check-cave-2026-12-07-14-00.txt', false], ['picture-cave-2026-11-20-10-00.txt', true], ['latest.txt', true], ['last-check.json', true]]) {
      writeFileSync(path.join(sums, f), 'x');
      if (aged) utimesSync(path.join(sums, f), old, old);
    }
    // (the two old summaries' order: the 27th is newer than the 20th)
    utimesSync(path.join(sums, 'check-cave-2026-11-27-10-00.txt'), new Date(now - 9 * 864e5), new Date(now - 9 * 864e5));
    const p = plan(out, now);
    const names = p.files.map((f) => f.replace(/\\/g, '/')).sort();
    assert.deepEqual(names, [
      'studio/cave/check-20261201-100000-tips.png',
      'studio/cave/check-20261201-100000.md',
      'studio/cave/check-20261201-100000.png',
      'studio/summaries/check-cave-2026-11-20-10-00.txt',
      'studio/summaries/check-cave-2026-11-27-10-00.txt',
    ]);
    assert.equal(p.bytes, 32);
    // (the only old picture summary is that job's newest, so it stays; so do the newest check and anything not a report)
    for (const f of readdirSync(cave)) assert.ok(existsSync(path.join(cave, f)), 'planning touches nothing');
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
});

test('review cards from the command line: a pick card, and a card answered in chat leaves the waiting list', () => {
  const out = tmp();
  try {
    const env = { ...process.env, TENGU_OUT: out };
    const run = (...a) => execFileSync(process.execPath, [path.join(ROOT, 'tools/studio/review.mjs'), ...a], { env, encoding: 'utf8' });
    for (const n of ['a', 'b', 'c']) writeFileSync(path.join(out, `${n}.png`), n);
    run('add', 'Crystal Cave remade', 'what changed', '-', path.join(out, 'a.png'));
    assert.match(run('pick', 'The look', 'Which look?', `Mochi Soft=${path.join(out, 'a.png')}`, `Pop-Up Book=${path.join(out, 'b.png')}`, `Glass=${path.join(out, 'c.png')}`), /A Mochi Soft, B Pop-Up Book, C Glass/);
    const dir = path.join(out, 'studio', 'reviews');
    const cards = () => readdirSync(dir).filter((f) => f.endsWith('.json')).map((f) => JSON.parse(readFileSync(path.join(dir, f), 'utf8')));
    const pick = cards().find((c) => c.options);
    assert.deepEqual(pick.options.map((o) => o.key + o.label), ['AMochi Soft', 'BPop-Up Book', 'CGlass']);
    for (const o of pick.options) assert.ok(existsSync(path.join(out, o.pic)), `${o.key}'s picture is copied into the outbox`);
    assert.match(run('list'), /2 cards, 2 waiting/);
    // (answered in chat: off the list, and nothing new to read)
    assert.match(run('approved', 'crystal cave', 'yes, commit'), /Off the waiting list: Crystal Cave remade/);
    const done = cards().find((c) => !c.options);
    assert.deepEqual([done.verdict, done.where, done.seen, done.comment], ['yes', 'chat', true, 'yes, commit']);
    assert.match(run('list'), /2 cards, 1 waiting/);
    assert.match(run('answers'), /No new answers/);
    // (the player picks B in the studio: the answer reads as a pick, with its name)
    writeFileSync(path.join(dir, pick.id + '.json'), JSON.stringify({ ...pick, verdict: 'pick', pick: 'B', seen: false }));
    assert.match(run('answers'), /picked B \(Pop-Up Book\): The look/);
    assert.match(run('answers'), /No new answers/);
    // (a "not this" said in chat leaves the waiting list too, as a no)
    run('add', 'Stair and wall', 'merged', '-', '-');
    assert.match(run('declined', 'stair', 'redo it'), /Off the waiting list: Stair and wall \(not this, said in chat/);
    const no = cards().find((c) => c.title === 'Stair and wall');
    assert.deepEqual([no.verdict, no.where, no.seen], ['no', 'chat', true]);
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
});

test('the studio check: no one check can zero a score, and a painted map is not asked to be dressed', () => {
  // (checks.js draws, so it only runs in the studio's page; its rules are held here by reading it)
  const src = readFileSync(path.join(ROOT, 'tools/studio/core/checks.js'), 'utf8');
  assert.match(src, /export const CHECK_CAP = 30;/);
  assert.match(src, /Math\.min\(CHECK_CAP, v\)/, 'the score takes at most the cap from each check');
  assert.match(src, /if \(!sheet && PAINTED_LAYOUTS\[map\.look\?\.painted\]\) return \[\];/, 'a painted map has no dressing to ask for');
});
