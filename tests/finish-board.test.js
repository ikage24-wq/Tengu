// The finish board (tools/studio/finish.mjs): it runs, every map and every monster in the game data sits on it exactly
// once, and a kind whose marker reads nothing fails instead of showing as done (2026-12-13, made so the board can be
// trusted: an empty or failed reading must never look like a finished game).
import test from 'node:test';
import assert from 'node:assert/strict';

const NOW = new Date('2026-12-13T00:00:00Z');
const { board, dodgeHeld, retiredNames, screenMarker, leftovers, hitSetOn, remadeOn, KINDS } = await import('../tools/studio/finish.mjs');
const { MAPS } = await import('../src/data/maps.js');
const { MOBS } = await import('../src/data/mobs.js');
const { MATERIAL } = await import('../src/audio/materials.js');

const B = await board({ now: NOW });

test('the board runs and reads every kind', () => {
  assert.deepEqual(B.failed, []);
  for (const k of KINDS) {
    const t = B.totals[k];
    assert.ok(t.total > 0 && t.done > 0 && t.done <= t.total, `${k}: ${t.done} of ${t.total}`);
  }
  assert.equal(B.made, NOW.toISOString());
  assert.ok(B.next, 'it names the next area to finish');
  assert.equal(B.areas[0].area, 'Title screen and character creator', 'the first half hour comes first');
});

test('every map in the game data appears exactly once', () => {
  const seen = B.areas.flatMap((r) => r.maps.map((i) => i.id)).sort();
  assert.deepEqual(seen, Object.keys(MAPS).sort());
});

test('every monster in the game data appears exactly once, and so does each hit sound', () => {
  const seen = B.areas.flatMap((r) => [...r.monsters, ...r.bosses].map((i) => i.id)).sort();
  assert.deepEqual(seen, Object.keys(MOBS).sort());
  assert.deepEqual(B.areas.flatMap((r) => r.sounds.map((i) => i.id)).sort(), Object.keys(MATERIAL).filter((id) => MOBS[id]).sort());
});

test('a kind whose marker reads nothing fails, and is never counted as done', async () => {
  const blind = await board({ now: NOW, readers: { mob: () => ({ cant: 'blind' }), boss: () => undefined, screen: () => ({ facts: [] }), quest: () => null } });
  for (const k of ['monsters', 'bosses', 'screens', 'text']) {
    assert.ok(blind.failed.some((f) => f.startsWith(k)), `${k} reading nothing fails`);
    assert.equal(blind.totals[k].done, 0, `${k} counts nothing as done`);
  }
  const noDodge = await board({ now: NOW, readers: { held: { dungeons: new Set(), bosses: new Set() }, retired: [], mob: () => ({ facts: [{ ok: false }] }), boss: () => ({ facts: [{ ok: false }] }) } });
  assert.ok(noDodge.failed.length >= 3, 'the dodge check and the replaced names read as empty are failures, not "all old"');
});

test('the readings from code: the dodge check\'s lists, replaced names, a screen\'s look, the leftovers', () => {
  const held = dodgeHeld();
  assert.ok(held.dungeons.size > 0 && held.bosses.size > 0);
  const none = dodgeHeld('// nothing here');
  assert.equal(none.dungeons.size + none.bosses.size, 0);
  assert.deepEqual(retiredNames('// (the Fox, in the Tin Owl\'s place; replacing the Mud Crab)'), ['Tin Owl', 'Mud Crab']);
  assert.equal(screenMarker('x', "windowFrame(ui, win, W, H, 'Bag', { page: 'night' })").facts[0].ok, true);
  assert.equal(screenMarker('x', "windowFrame(ui, win, W, H, 'Old')").facts[0].ok, false);
  assert.ok(screenMarker('x', 'ctx.fillRect(0, 0, 1, 1)').cant, 'neither look is "can\'t tell", never a guess');
  assert.ok(screenMarker('x', "import { NIGHT } from './night.js';\nwindowFrame(ui, win, W, H, 'Kit')\nlining(ctx, win.x + 4, win.y + 18, W - 8, H - 22);").facts[0].ok, 'a paper window covered by its own night lining is the night look');
  assert.equal(screenMarker('x', "windowFrame(ui, win, W, H, 'Pick', { page: 'night' })\nbox(ctx, x, y, w, 6, { fill: '#ffffff' })").facts[0].ok, true, 'a thin bar is not a panel');
  assert.equal(screenMarker('x', "ctx.x;\nbox(ctx, x, y, w, 40)").facts[0].ok, false, 'a default paper panel is old');
  const left = leftovers();
  assert.ok(left.kept.some((k) => k.folder === 'src/data/library'), 'the kept library is named as kept');
  assert.ok(!left.never.some((f) => f.folder === 'src/data/library' || f.folder === 'src/render/rig2'));
});

test('a hit sound set before the monster was remade is caught; a speed retune is not a remake', () => {
  const blame = 'abc 1 1 1\ncommitter-time 1764547200\n\tfoo: \'matStone\',\n';
  assert.deepEqual(hitSetOn(blame), { foo: '2025-12-01' });
  const code = "  }),\n  // (the Foo, 2026-12-12, in the Bar's place)\n  // (2026-12-20: walks at 20)\n  foo: mob({ id: 'foo' }),\n";
  assert.equal(remadeOn('foo', code), '2026-12-12');
});

test('flipping when turning is shown, never counted (the player, 2026-12-13: "ignore that")', async () => {
  const flips = await board({ now: NOW, readers: { mob: () => ({ facts: [{ ok: true, key: 'own', say: 'own' }, { ok: false, key: 'turn', info: true, say: 'flips when turning' }] }) } });
  assert.equal(flips.totals.monsters.done, flips.totals.monsters.total, 'a monster of its own build that flips is finished');
  assert.ok(!B.areas.some((r) => r.monsters.some((i) => i.facts?.some((f) => f.key === 'turn'))), 'without --turns the turn is not even measured');
});
