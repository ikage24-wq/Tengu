// The transition check (2026-12-03, the player: "Also needs to add animation transitions, cuz at
// the end of that clip sword just clips back to hand look for bad transitions"). Her duel played
// with real presses (strings, skills, tilts, air moves, landings, a grab, walking off), and every
// frame where the pose changes hands (a move starting, cutting into the next, landing, easing back
// to her guard), her hand and the sword's point carry on from where they were drawn: no pops.
import test from 'node:test';
import assert from 'node:assert/strict';
import { RUNS, popsOf, POP } from '../tools/jumpcheck.mjs';

test('her hand and sword never jump from one pose to the next', () => {
  const pops = Object.keys(RUNS).flatMap(popsOf).map((x) => `${x.run} frame ${x.f}: ${x.from} -> ${x.to}: hand ${x.hand} px, point ${x.tip} px`);
  assert.ok(Object.keys(RUNS).length >= 25);
  assert.deepEqual(pops, [], `more than ${POP.hand} px (hand) or ${POP.tip} px (point) in a frame; node tools/jumpcheck.mjs --all shows every frame`);
});
