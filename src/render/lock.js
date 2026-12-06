// Auto lock: every prop set down on a painted map snaps onto its floor and slides clear of what it mustn't touch, so
// nothing hangs over an edge, stands in water, sits on a tree's roots, crowds a doorway or presses into another prop.
// (The player, 2026-12-06, after the Glade's stage foot lay over the pit's bank stone and the fog machine sat on the
// stage tree's roots: "Need to build a merge and auto lock and a lot a lot of placement fixes so it doesnt happen
// again". Merge is kit.js drawMerged and planted; the check that finds what slipped through is
// tools/studio/core/tips.js.)
//   lockAll(props, floors, blocks)
//     props   [{ id, x, half, pad?, y?, most? }] in order of importance (the first ones keep their place, later ones
//             move); `y` picks its floor by height (else the ground under x); `most` how far it may slide (past that it
//             finds no room and takes none: a row of chairs drops the one that won't fit instead of piling up)
//     floors  [[x0, x1, y]] the flat floors props may stand on
//     blocks  [{ x0, x1, y, why }] what's in the way on a floor (a door's doorway, a climb's foot, roots, water)
//   returns   [{ id, x, y, moved, why }]: where each one stands now; `why` set if it found no room (it stays put)
// Pure data: the tests run it (tests/lock.test.js), the painters draw where it says.
export const LOCK_GAP = 6; // px left between two props at least

export function lockAll(props, floors, blocks = []) {
  const taken = blocks.map((b) => ({ ...b }));
  const out = [];
  for (const p of props) {
    const pad = p.pad ?? LOCK_GAP;
    const f = floorUnder(floors, p.x, p.y);
    if (!f) {
      out.push({ id: p.id, x: p.x, y: p.y ?? null, moved: 0, why: 'no floor under it' });
      continue;
    }
    const [a, b, y] = f;
    // where on this floor its whole footprint fits, clear of everything taken
    const lo = a + p.half + pad;
    const hi = b - p.half - pad;
    if (lo > hi) {
      out.push({ id: p.id, x: p.x, y, moved: 0, why: 'its floor is too narrow' });
      continue;
    }
    const gaps = freeOn(taken.filter((t) => Math.abs(t.y - y) <= 2), lo, hi, p.half + pad);
    let best = null;
    for (const [g0, g1] of gaps) {
      const x = Math.max(g0, Math.min(g1, p.x));
      if (!best || Math.abs(x - p.x) < Math.abs(best - p.x)) best = x;
    }
    if (best == null || (p.most != null && Math.abs(best - p.x) > p.most)) {
      out.push({ id: p.id, x: p.x, y, moved: 0, why: 'no room left on its floor' });
      continue;
    }
    out.push({ id: p.id, x: best, y, moved: Math.abs(best - p.x) });
    taken.push({ x0: best - p.half, x1: best + p.half, y, why: p.id });
  }
  return out;
}

// The floor a prop at x stands on: the one at its own height `y` if given, else the ground under x (the lowest).
export function floorUnder(floors, x, y = null) {
  const under = floors.filter(([a, b, fy]) => x >= a && x <= b && (y == null || Math.abs(fy - y) <= 2));
  return under.sort((p, q) => q[2] - p[2])[0] ?? null;
}

// The stretches of [lo, hi] where a prop's middle may stand: `reach` (its half width and gap) clear of every taken span.
function freeOn(taken, lo, hi, reach) {
  let spans = [[lo, hi]];
  for (const t of taken) {
    const c0 = t.x0 - reach;
    const c1 = t.x1 + reach;
    spans = spans.flatMap(([s0, s1]) => (c1 <= s0 || c0 >= s1 ? [[s0, s1]] : [...(c0 > s0 ? [[s0, c0]] : []), ...(c1 < s1 ? [[c1, s1]] : [])]));
  }
  return spans;
}
