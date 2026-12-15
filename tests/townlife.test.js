// The townspeople's brain (world/townlife/brain.js, data/townlife/; docs/design/town-life.md): a real day, run in
// brain time. The residents sleep at home at night and are up by day, work, eat and talk to each other; the important
// people (the named townsfolk) live their day on their own spot and never leave it; Pip keeps to her shop until her
// lunch quest; the lamplighter lights the lamps at dusk; a keeper's bell always opens their shop; scenes have the
// stage; the same day plays the same way twice.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createWorld, loadMap, updateWorld, interact } from './support/world.js';
import { createCharacter } from '../src/core/character.js';
import { playScene } from '../src/world/story.js';
import { groundAt } from '../src/world/physics.js';

const input = { held: new Set(), pressed: new Set(), locked: false };
function dayIn(from = 5, hours = 24, setup = null) {
  const w = createWorld(createCharacter('Hana', {}));
  w.lifeOn = true;
  let hour = from;
  w.lifeClock = () => hour % 24;
  setup?.(w);
  loadMap(w, 'sprout', 'start');
  const seen = {};
  const at = {};
  const steps = Math.round((hours / 24) * 7200 / 0.5);
  for (let s = 0; s < steps; s++) {
    updateWorld(w, 0.5, input);
    hour += (0.5 * 24) / 7200;
    for (const P of Object.values(w.town.people)) {
      const k = P.inside ? 'in' : P.away ? 'away' : P.act.kind;
      (seen[P.id] ??= new Set()).add(k);
      const hh = Math.floor(hour % 24);
      ((at[hh] ??= {})[P.id] ??= new Set()).add(k);
    }
  }
  return { w, seen, at };
}

const NAMED = ['mira', 'lulu', 'pip', 'posy', 'clover', 'kestrel', 'malvina'];
test('a day in Sprout: up by day, in bed at night, work, meals and chats', () => {
  const { seen, at } = dayIn();
  for (const [id, kinds] of Object.entries(seen)) {
    if (!NAMED.includes(id)) assert.ok(kinds.has('in'), `${id} goes home`);
    assert.ok(kinds.has('eat') || kinds.has('cook') || id === 'pip', `${id} eats`);
  }
  for (const id of ['mira', 'lulu', 'kestrel', 'clover']) assert.ok(seen[id].has('work'), `${id} works`);
  // (talk is for friends and has a reason, so not everyone chats every day; most do)
  const talked = Object.values(seen).filter((k) => k.has('chat') || k.has('visit') || k.has('join')).length;
  assert.ok(talked >= Object.keys(seen).length * 0.7, `most people talk to someone (${talked})`);
  // the small hours: the residents in bed, the important people dozing on their spot
  for (const [id, kinds] of Object.entries(at[3])) {
    if (NAMED.includes(id)) assert.ok([...kinds].every((k) => k === 'sleep' || k === 'nap'), `${id} dozes at their spot at 3 (${[...kinds]})`);
    else assert.ok([...kinds].every((k) => k === 'in' || k === 'away'), `${id} is in bed at 3 (${[...kinds]})`);
  }
  // mid-morning: the town is up
  const up = Object.values(at[10]).filter((k) => !k.has('in')).length;
  assert.ok(up >= 14, `the town is up at 10 (${up})`);
});

test('the important people never leave their spot; Pip keeps her shop; the lamplighter', () => {
  const posts = {};
  const { seen, w } = dayIn(5, 16, (w) => {
    for (const n of w.map?.npcs ?? []) posts[n.id] = n.x;
  });
  for (const id of NAMED) {
    const P = w.town.people[id];
    assert.equal(P.x, P.post, `${id} is at their spot`);
    assert.ok(!seen[id].has('in') && !seen[id].has('away'), `${id} never leaves (${[...seen[id]]})`);
  }
  assert.ok([...seen.pip].every((k) => ['work', 'in', 'eat', 'chat', 'idle', 'sleep'].includes(k)), `Pip keeps to her shop (${[...seen.pip]})`);
  assert.ok(seen.wick.has('lamps'), 'the lamplighter does his rounds');
  assert.ok(w.town.lampsLit, 'and the lamps are lit by nine');
});

test('a keeper dozing at their post at night: ring the bell and the shop opens', () => {
  const { w } = dayIn(1, 0.05);
  const lulu = w.map.npcs.find((n) => n.id === 'lulu');
  assert.equal(w.town.people.lulu.act.kind, 'sleep', 'Lulu dozes at her stall at one in the morning');
  w.body.x = lulu.post;
  w.body.y = lulu.y ?? groundAt(w.map, lulu.post);
  w.events.length = 0;
  interact(w);
  assert.ok(w.events.some((e) => e.type === 'talk' && e.npc === 'lulu'), 'her shop opens');
  assert.equal(w.town.people.lulu.act.kind, 'work', 'and she wakes up for you');
  assert.equal(lulu.inside, false);
});

test('a scene has the stage: the brain waits', () => {
  const w = createWorld(createCharacter('Hana', {}));
  w.lifeOn = true;
  w.lifeClock = () => 10;
  loadMap(w, 'sprout', 'start');
  updateWorld(w, 0.5, input);
  const before = JSON.stringify(Object.values(w.town.people).map((P) => [P.x, P.act.kind]));
  playScene(w, 'ch1_open');
  for (let k = 0; k < 20; k++) updateWorld(w, 0.5, input);
  assert.equal(JSON.stringify(Object.values(w.town.people).map((P) => [P.x, P.act.kind])), before);
});

test('the same day plays the same way twice', () => {
  const a = dayIn(6, 3).w;
  const b = dayIn(6, 3).w;
  assert.deepEqual(Object.values(a.town.people).map((P) => [P.id, Math.round(P.x), P.act.kind]), Object.values(b.town.people).map((P) => [P.id, Math.round(P.x), P.act.kind]));
});

// (2026-12-02, the player: walks "bug out". Every frame, everyone: the walking pose only while they take steps, never
// a step on the spot or a slide into place, never walking backwards, no jumps.)
test('walking is clean: steps only while moving, no sliding, no walking backwards, no jumps', async () => {
  const { LIVE } = await import('../src/world/townlife/brain.js');
  const w = createWorld(createCharacter('Hana', {}));
  w.lifeOn = true;
  let hour = 7;
  w.lifeClock = () => hour;
  loadMap(w, 'sprout', 'start');
  const prev = {};
  const bad = [];
  const DT = 1 / 60;
  for (let s = 0; s < 60 * 60 * 4; s++) {
    updateWorld(w, DT, input);
    hour += (DT * 24) / 7200;
    for (const P of Object.values(w.town.people)) {
      const out = P.def.who === 'npc' ? w.map.npcs.find((n) => n.id === P.id)?.life : LIVE.get(P.id);
      if (!out || out.inside) {
        prev[P.id] = null;
        continue;
      }
      const p = prev[P.id];
      if (p) {
        const dx = out.x - p.x;
        if (out.pose === 'walk' && p.pose === 'walk' && Math.abs(dx) < 0.01) bad.push(`${P.id} steps on the spot`);
        if (out.pose !== 'walk' && Math.abs(dx) > 0.05) bad.push(`${P.id} slides (${out.pose})`);
        if (out.pose === 'walk' && Math.sign(dx) && Math.sign(dx) !== out.facing) bad.push(`${P.id} walks backwards`);
        if (Math.abs(dx) > 3) bad.push(`${P.id} jumps ${dx.toFixed(1)}`);
      }
      prev[P.id] = { x: out.x, pose: out.pose };
    }
  }
  assert.deepEqual([...new Set(bad)].slice(0, 10), []);
});

test('the adventurers walk clean in town too: the walking pose only while they step, facing the way they go', async () => {
  const { createBots, updateBots, botsIn } = await import('../src/world/bots.js');
  const w = createWorld(createCharacter('Hana', {}));
  loadMap(w, 'sprout', 'start');
  w.bots = createBots(w);
  const prev = new Map();
  const bad = [];
  const DT = 1 / 60;
  for (let s = 0; s < 60 * 60 * 3; s++) {
    updateWorld(w, DT, input);
    updateBots(w.bots, w, DT);
    for (const b of botsIn(w.bots, 'sprout')) {
      const walking = (b.stepped ?? 0) > 0.01 || b.moving;
      const p = prev.get(b);
      const dx = p ? b.x - p.x : 0;
      // (a jump is someone coming in through a door: not a step)
      if (p && Math.abs(dx) < 3) {
        if (!walking && Math.abs(dx) > 0.05) bad.push(`slides while ${b.state}`);
        if ((b.stepped ?? 0) > 0.01 && Math.sign(dx) && Math.sign(dx) !== b.stepFacing) bad.push(`walks backwards (${b.state})`);
      }
      prev.set(b, { x: b.x });
    }
  }
  assert.deepEqual([...new Set(bad)], []);
});
