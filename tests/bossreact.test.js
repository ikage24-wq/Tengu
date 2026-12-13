// Bosses that react to her dodges (world/bossreact.js, the feel list's item 29): only a boss that opts in with
// `reacts` does, no boss made before it has one, and reacting changes nothing in the fight.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bossReact, hitAfterDodge, reactOf, REACT, EXAMPLE_REACTS } from '../src/world/bossreact.js';
import { justDodge } from '../src/world/feel.js';
import { MOBS } from '../src/data/mobs.js';

const boss = (reacts) => ({ hp: 50, x: 300, y: 400, stagger: 0, def: { boss: true, hp: 50, reacts } });
const world = (mobs, now = 10) => ({ now, mobs, fx: [], juice: [], body: { x: 260, y: 400, h: 40 } });

test('no boss in the game opts in yet (new bosses only)', () => {
  const opted = Object.entries(MOBS).filter(([, d]) => d.reacts).map(([id]) => id);
  assert.deepEqual(opted, []);
});

test('a boss without `reacts` never reacts', () => {
  const m = boss(undefined);
  const w = world([m]);
  assert.equal(bossReact(w, m, 'flustered'), false);
  assert.equal(m.react, undefined);
});

test('a just dodge of its blow flusters it; nothing else about the fight changes', () => {
  const m = boss(EXAMPLE_REACTS);
  const w = world([m]);
  w.dodge = { at: 9.95 };
  assert.ok(justDodge(w, m));
  assert.equal(m.react.kind, 'flustered');
  assert.ok(EXAMPLE_REACTS.dodged.includes(m.react.line));
  assert.equal(m.hp, 50);
  assert.equal(m.stagger, 0, 'a boss is not staggered by it');
});

test('its blow landing right after a dodge is a taunt; long after, nothing', () => {
  const m = boss(EXAMPLE_REACTS);
  const late = world([m]);
  late.dodge = { at: 10 - REACT.missed - 0.1 };
  assert.equal(hitAfterDodge(late, m.x), false);
  const w = world([m]);
  w.dodge = { at: 9.7 };
  assert.ok(hitAfterDodge(w, m.x));
  assert.equal(m.react.kind, 'taunt');
  assert.ok(EXAMPLE_REACTS.hit.includes(m.react.line));
});

test('one reaction at a time, shown for a moment', () => {
  const m = boss(EXAMPLE_REACTS);
  const w = world([m]);
  assert.ok(bossReact(w, m, 'flustered'));
  w.now += 1;
  assert.equal(bossReact(w, m, 'taunt'), false, 'too soon after the last');
  assert.ok(reactOf(m, w.now));
  assert.equal(reactOf(m, w.now + REACT.hold), null);
  w.now += REACT.gap;
  assert.ok(bossReact(w, m, 'taunt'));
});
