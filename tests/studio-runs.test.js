// Tengu Studio's whole-game runs (docs/studio.md, "Generators"): the regression alarms raise only what changed
// between two runs; a balance proposal brings a monster's number back to its level; the capsule machines and the
// quest walking are simulated with the game's own rules and data.
import test from 'node:test';
import assert from 'node:assert/strict';
import { compareStuck, compareAudit, compareGuard, alarmsText } from '../tools/studio/core/regress.js';
import { statCurves, proposeFix, moneyPerHour, moneyBreakdown } from '../tools/studio/core/balance.js';
import { simGacha, gachaMachines } from '../tools/studio/core/gacha.js';
import { travel, walkChains } from '../tools/studio/core/routes.js';
import { MOBS } from '../src/data/mobs.js';

test('the regression alarms raise only what changed between two runs', () => {
  // (a stuck spot that moved a few pixels is the same spot; a new one is an alarm; a fixed one is gone)
  const a = { reports: [{ map: 'm1', stuck: [{ x: 100, y: 200 }, { x: 900, y: 40 }] }] };
  const b = { reports: [{ map: 'm1', stuck: [{ x: 110, y: 190 }, { x: 600, y: 200 }] }] };
  const s = compareStuck(a, b);
  assert.equal(s.appeared.length, 1);
  assert.equal(s.gone.length, 1);
  assert.match(s.appeared[0].what, /600/);
  const au = compareAudit({ rows: [{ id: 'm1', findings: [{ check: 'c', msg: 'old', sev: 'warn' }, { check: 'c', msg: 'note', sev: 'info' }] }] }, { rows: [{ id: 'm1', findings: [{ check: 'c', msg: 'old', sev: 'warn' }, { check: 'c', msg: 'new', sev: 'bad' }, { check: 'c', msg: 'note2', sev: 'info' }] }] });
  assert.deepEqual(au.appeared.map((x) => x.what), ['broken: new'], 'notes never raise an alarm');
  assert.equal(au.gone.length, 0);
  const g = compareGuard({ changed: [] }, { changed: [{ map: 'm2', share: 3.5 }] });
  assert.equal(g.appeared.length, 1);
  assert.match(alarmsText([['Pictures', g, 'yesterday']], { m2: 'Map Two' }), /Map Two: its picture changed/);
  assert.match(alarmsText([['Pictures', { appeared: [], gone: [] }, 'yesterday']]), /No new problems/);
});

test('a balance proposal brings a monster back to its level', () => {
  const curves = statCurves();
  for (const k of ['hp', 'atk', 'exp']) {
    for (const o of curves[k].off) {
      const fix = proposeFix(k, o);
      assert.ok(fix, `${k}: ${o.name} has a proposal`);
      assert.equal(fix.path, k);
      const by = fix.value / o.want;
      assert.ok(by < 1.6 && by > 1 / 1.6, `${k}: ${o.name} lands near its level (${fix.value} for about ${o.want})`);
    }
  }
  for (const o of curves.loot.off) {
    const fix = proposeFix('loot', o);
    if (!fix) continue;
    if (fix.path === 'gold') assert.ok(fix.value.length === 2 && fix.value[0] <= fix.value[1], `${o.name}: a gold range`);
    else {
      assert.equal(fix.path, 'drops');
      assert.equal(fix.value.length, MOBS[o.id].drops.length, `${o.name}: the same drops, one chance changed`);
      for (const d of fix.value) assert.ok(d.chance > 0 && d.chance <= 1, `${o.name}: ${d.id}`);
    }
  }
  for (const r of moneyPerHour({ kpm: 4 }).rows) {
    const parts = moneyBreakdown(r.id, { kpm: 4 });
    if (!parts.length) continue;
    const sum = parts.reduce((s, p) => s + p.share, 0);
    assert.ok(Math.abs(sum - 100) <= 3, `${r.name}: its money adds up (${sum}%)`);
  }
});

test('the capsule machines are pulled with the game’s own pull', () => {
  for (const m of gachaMachines()) {
    const g = simGacha(m, { runs: 40, seed: 3 });
    assert.ok(g.looks > 0, `${m}: has looks`);
    assert.ok(g.toSet.least <= g.toSet.middle && g.toSet.middle <= g.toSet.nineIn10 && g.toSet.nineIn10 <= g.toSet.most, `${m}: the set`);
    assert.ok(g.toAlbum.middle >= g.toSet.middle, `${m}: the album page comes with or after the set`);
    assert.ok(g.toStar.middle <= g.toSet.middle, `${m}: the star piece comes before the set is whole`);
    assert.ok(g.shiny >= 0 && g.shiny <= 100);
  }
  assert.deepEqual(simGacha(gachaMachines()[0], { runs: 20, seed: 5 }), simGacha(gachaMachines()[0], { runs: 20, seed: 5 }), 'the same seed, the same pulls');
});

test('every quest can be walked, through the world’s doors', () => {
  assert.equal(travel('sprout', 'sprout').secs, 0);
  const chains = walkChains();
  assert.ok(chains.length >= 20);
  for (let i = 1; i < chains.length; i++) assert.ok(chains[i - 1].secs >= chains[i].secs, 'the longest walks first');
  for (const c of chains) {
    for (const q of c.quests) {
      assert.deepEqual(q.unknown, [], `${q.name}: every objective has a place`);
      assert.ok(Number.isFinite(q.secs) && q.secs >= 0, `${q.name}: its walk`);
      for (const st of q.stops) assert.ok(st.map && Number.isFinite(st.secs), `${q.name}: a stop`);
    }
    for (const f of c.flags) assert.equal(typeof f, 'string');
  }
});

test('the drawing sweep stands the camera where the game can: on the map, from its floors', async () => {
  const { cameraSpots } = await import('../tools/studio/core/sweep.js');
  const { MAPS } = await import('../src/data/maps.js');
  const { VW, VH, BAR_ROOM } = await import('../tools/studio/core/game.js');
  for (const id of ['meadow1', 'hollow4', 'coinbridge']) {
    const m = MAPS[id];
    if (!m) continue;
    const spots = cameraSpots(m);
    assert.ok(spots.length >= 1, `${id}: some views`);
    const mh = (m.height ?? Math.max(VH, (m.groundY ?? VH) + 120)) + BAR_ROOM;
    for (const s of spots) assert.ok(s.x >= 0 && s.y >= 0 && s.x <= Math.max(0, (m.width ?? VW) - VW) && s.y <= Math.max(0, mh - VH), `${id}: ${s.x}, ${s.y} inside the map`);
    assert.equal(new Set(spots.map((s) => `${s.x},${s.y}`)).size, spots.length, `${id}: no view twice`);
  }
});

test('a Mochi race runs headless with the game’s own race, and the grades come home in order', async () => {
  const { raceOnce, simMochi, gradeLadder } = await import('../tools/studio/core/racesim.js');
  const a = raceOnce(simMochi(700, { seed: 3 }), 'sprint', 'beginner', 1234);
  const b = raceOnce(simMochi(700, { seed: 3 }), 'sprint', 'beginner', 1234);
  assert.deepEqual(a, b, 'the same Mochi, the same hour: the same race');
  assert.ok(a.home && a.place >= 1 && a.place <= 6 && a.time > 5);
  const L = await gradeLadder('swim', { races: 3, ranks: ['beginner'] });
  const rows = L.beginner.rows;
  assert.ok(rows[0].place >= rows[2].place, 'the bottom of the range behind the top');
  assert.ok(rows[2].wins >= rows[0].wins);
});
