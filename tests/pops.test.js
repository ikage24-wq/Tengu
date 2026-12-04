// No teleports (2026-12-04, the player: "the teleport issue it's still there in some skills find out
// why so it doesn't happen again"). tools/popcheck.mjs plays AI duels and draws both fighters every
// frame, following her drawn chest: a frame where it jumps far further than the frames either side
// is a pop. Found and fixed then (737 pops in two duels, up to 77 px, down to a couple of dozen of
// the fast-but-real kind): a held one put straight on the blade's point, a move cut short leaving
// nothing to ease from, a hit snapping into the reaction (and dropping the lunge's cap), a turn
// mirroring her in a frame, the reel drawings each placing her body their own way, a wall splat
// lifting her 30 px at once, a held one let go outside the arena's ends, a tech push's first frame,
// and Lunge's step going 0 to 15 px a frame at once.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { runPops } from '../tools/popcheck.mjs';

test('two AI duels: her drawn body never pops (only a few fast-but-real moves, none far)', () => {
  const { pops, frames } = runPops(2);
  const drawn = pops.filter((p) => !p.kind.startsWith('body jump'));
  const list = (ps) => ps.slice(0, 6).map((p) => `${p.jump}px seed ${p.seed} f${p.frame} side ${p.side}: ${p.kind}`).join('\n');
  // (Switches of the drawing itself: none past 24 px.)
  assert.ok(!drawn.some((p) => p.jump > 24), `drawing pops:\n${list(drawn)}`);
  // (Her body itself: fast moves start fast (a double jump's take-off, a spiked throw), but nothing
  // like a teleport, and few.)
  assert.ok(!pops.some((p) => p.jump > 32), `pops over 32 px:\n${list(pops)}`);
  assert.ok(pops.length < (frames / 50000) * 45, `${pops.length} pops in ${frames} frames:\n${list(pops)}`);
});
