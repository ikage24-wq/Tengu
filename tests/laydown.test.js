// Laid flat by a launch, she comes down onto her back (2026-12-04, the player, a launch landing
// upside down: "check why she falls above ground"). Through the fall the turn she's drawn at
// (world/duel.js layTurn) never jumps, she touches down lying exactly as the floor pose lays her
// (render/town.js drawFallen: a quarter turn back from her facing, her body at its spot), stays
// lying through the bounce, and the floor pose carries straight on from it.
import test from 'node:test';
import assert from 'node:assert/strict';
import { balanceChar } from '../tools/balance.mjs';
import { createDuel, tickDuel, startRound } from '../src/world/duel.js';
// (The duel's own white room: without it 'zz_duel' fell back to a long map with ledges, where a
// launch clamped her onto the ledge she was first put on. 2026-12-04.)
import '../tools/arena.mjs';

const K = (held = [], pressed = []) => ({ held: new Set(held), pressed: new Set(pressed), locked: false });
const TAU = Math.PI * 2;
const off = (a, b) => Math.abs(((((a - b) % TAU) + TAU * 1.5) % TAU) - Math.PI);

// Each a launch that lays her flat: [name, presses as [frame, keys, held]].
const LAUNCHES = [
  // (The specials, 2026-12-04: Special (A) and a direction.)
  ['Rising Arc (Up + Special)', [[0, ['KeyA'], ['ArrowUp']], [3, [], []]]],
  ['Lunge (side + Special)', [[0, ['KeyA'], ['ArrowRight']], [3, [], []]]],
  ['back throw', [[0, ['KeyC'], []], [12, [], ['ArrowLeft']], [40, [], []]]],
  ['forward throw', [[0, ['KeyC'], []], [12, [], ['ArrowRight']], [40, [], []]]],
];

for (const [name, presses] of LAUNCHES) {
  test(`${name}: laid flat, she comes down onto her back, no jump in her turn, no snap on the floor`, () => {
    const d = createDuel(balanceChar('warrior', 50), balanceChar('warrior', 50), 'zz_duel');
    startRound(d);
    d.phase = 'fight';
    d.t = 1;
    d.b.body.x = d.a.body.x + 48;
    for (let i = 0; i < 3; i++) tickDuel(d, 1 / 60, K(), K());
    let prev = null;
    let landed = 0;
    let held = [];
    for (let f = 0; f < 240; f++) {
      const now = presses.filter((x) => x[0] === f);
      for (const x of now) held = x[2];
      tickDuel(d, 1 / 60, K(held, now.flatMap((x) => x[1])), K());
      const r = d.b.reel;
      const m = d.a.foeMob;
      const flatAir = r?.kind === 'air' && m?.flat && r.turn != null;
      if (flatAir && prev?.turn != null) assert.ok(Math.abs(r.turn - prev.turn) < 0.4, `${name} f${f}: her turn jumped ${(r.turn - prev.turn).toFixed(2)}`);
      if (flatAir && r.laid) assert.ok(off(r.turn, (-d.b.body.facing * Math.PI) / 2) < 1e-6 && r.lay === 1, `${name} f${f}: on the floor not lying as the floor pose has her`);
      // (The floor pose takes over from her lying in the air, never from mid-tumble.)
      // (Bounced, she was lying already; a soft landing comes in on the lying angle.)
      if (r?.kind === 'down' && prev?.kind === 'air' && prev.flat) {
        assert.ok(prev.laid || (off(prev.turn, (-d.b.body.facing * Math.PI) / 2) < 0.1 && prev.lay > 0.95), `${name} f${f}: lying flat from mid-tumble`);
        landed++;
      }
      prev = r ? { kind: r.kind, turn: flatAir ? r.turn : null, laid: r.laid, lay: r.lay, flat: m?.flat } : null;
    }
    assert.ok(landed >= 1, `${name}: never laid flat`);
  });
}

// Where a drawing puts her body: the canvas transform as the hero drawing starts (it asks for it
// first thing), then stopped there.
import { drawFallen, LIE } from '../src/render/town.js';
import { drawReel, GETUP, getUpAfter } from '../src/render/duel.js';
import { KNOCKDOWN } from '../src/world/mobs.js';
import { createCharacter, wornGear } from '../src/core/character.js';
const STOP = new Error('stop');
function placed(draw) {
  let T = [1, 0, 0, 1, 0, 0];
  const mul = (a, b) => [a[0] * b[0] + a[2] * b[1], a[1] * b[0] + a[3] * b[1], a[0] * b[2] + a[2] * b[3], a[1] * b[2] + a[3] * b[3], a[0] * b[4] + a[2] * b[5] + a[4], a[1] * b[4] + a[3] * b[5] + a[5]];
  const ctx = new Proxy({}, {
    get: (t, k) => {
      if (k in t) return t[k];
      if (k === 'translate') return (x, y) => { T = mul(T, [1, 0, 0, 1, x, y]); };
      if (k === 'rotate') return (r) => { T = mul(T, [Math.cos(r), Math.sin(r), -Math.sin(r), Math.cos(r), 0, 0]); };
      if (k === 'getTransform') return () => { throw STOP; };
      return () => {};
    },
    set: (t, k, v) => ((t[k] = v), true),
  });
  try { draw(ctx); } catch (e) { if (e !== STOP) throw e; }
  return T;
}
const near = (a, b) => a.every((v, i) => Math.abs(v - b[i]) < 1.01);
const ch = createCharacter('W', {});
const look = ch.appearance;
const gear = wornGear(ch);

test('lying, her legs are on the floor line, a little short of a quarter turn so her head rests on the floor too', () => {
  assert.ok(LIE.turn < Math.PI / 2 && LIE.turn > Math.PI / 3, 'tilted, not a whole quarter turn');
  assert.ok(Math.abs(LIE.dy) <= 3, 'her feet on the floor');
});

for (const facing of [1, -1]) {
  test(`facing ${facing}: landing out of the air lying, the floor pose and the get-up carry straight on, no snap`, () => {
    const state = { facing, time: 1, pose: 'idle' };
    const lying = placed((ctx) => drawFallen(ctx, look, gear, 100, 100, state, 2));
    const air = { now: 5, reel: { kind: 'air', turn: (-facing * Math.PI) / 2 + Math.PI * 2, lay: 1, laid: true, at: 4 }, duelFoe: { foeMob: { flat: true, flash: 0, air: 0 } } };
    assert.ok(near(placed((ctx) => drawReel(ctx, air, look, gear, 100, 100, state, null)), lying), 'touching down in the air drawing as the floor pose lies');
    const down = { now: 4.2, reel: { kind: 'down', was: 'air', at: 4 }, duelFoe: { foeMob: { flash: 0 } } };
    assert.ok(near(placed((ctx) => drawReel(ctx, down, look, gear, 100, 100, state, null)), lying), 'lying down');
    // Getting up (render/duel.js drawGetUp): out of where she lay, frame by frame with no jump in
    // her place or her turn, onto her feet upright where she stands. (The player 2026-12-04: "right
    // now its just a clip back".)
    const at = 4 + getUpAfter('air');
    const end = 4 + KNOCKDOWN.time;
    // (One fighter through it: knocked down at 4, the floor letting her go at `end`.)
    const one = { duelFoe: { foeMob: { flash: 0 } } };
    const getup = (t) => Object.assign(one, { now: t, reel: t < end ? { kind: 'down', was: 'air', at: 4 } : null, rose: t < end ? null : end, duelFoe: { foeMob: { flash: 0, downT: Math.max(0, end - t) } } });
    assert.ok(near(placed((ctx) => drawReel(ctx, getup(at), look, gear, 100, 100, state, null)), lying), 'getting up from where she lay');
    let last = null;
    for (let t = at; t <= at + GETUP + 1e-9; t += 1 / 60) {
      const T = placed((ctx) => drawReel(ctx, getup(Math.min(t, at + GETUP - 1e-6)), look, gear, 100, 100, state, null));
      const turn = Math.atan2(T[1], T[0]);
      if (last) {
        assert.ok(Math.hypot(T[4] - last.T[4], T[5] - last.T[5]) < 4.5, `getting up, her body jumped ${Math.hypot(T[4] - last.T[4], T[5] - last.T[5]).toFixed(1)} px in a frame`);
        assert.ok(Math.abs(turn - last.turn) < 0.36, `getting up, she turned ${(turn - last.turn).toFixed(2)} in a frame`);
      }
      last = { T, turn };
    }
    assert.ok(Math.abs(last.turn) < 0.02 && Math.abs(last.T[4] - 100) < 1.01 && Math.abs(last.T[5] - 100) < 1.01, 'up on her feet, upright, where she stands');
  });
}
