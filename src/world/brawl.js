// Limits on the hero's strings (2026-12-02, the player: "look up how 2d side scrollers fighting
// games are made. This seems super unbalanced and spammy"), as side-scrolling fighters do it:
//   - A string can't hold a monster forever (Streets of Rage 4's hit cap): after CHAIN.down blows
//     on the ground it's knocked down; hit once more on the floor it pops up (once), after that
//     it's out of reach until it stands.
//   - Damage falls off the longer a string runs (SCALE, fighting games' damage scaling) and the
//     more one move is repeated (STALE, Smash's stale moves), so mashing one button is never the
//     best plan, and variety pays.

export const CHAIN = { down: 6, forget: 0.9 };
export const SCALE = { free: 3, step: 0.08, floor: 0.4, reset: 1.1 };
export const STALE = { keep: 6, step: 0.12, floor: 0.55 };

// The string she's on: how many blows in a row have landed (a gap of SCALE.reset ends it).
export function stringScale(world) {
  const s = world.string;
  const n = s && world.now - s.at < SCALE.reset ? s.n : 0;
  return Math.max(SCALE.floor, 1 - SCALE.step * Math.max(0, n - SCALE.free + 1));
}
export function countString(world) {
  const s = world.string;
  world.string = { n: s && world.now - s.at < SCALE.reset ? s.n + 1 : 1, at: world.now };
}
// How stale a move is: each time it's among her last STALE.keep moves takes a share off.
export function staleScale(world, key) {
  const seen = (world.recentMoves ?? []).filter((k) => k === key).length;
  return Math.max(STALE.floor, 1 - STALE.step * seen);
}
export function noteMove(world, key) {
  const q = world.recentMoves ?? (world.recentMoves = []);
  q.push(key);
  while (q.length > STALE.keep) q.shift();
}

// A ground blow on a monster: counts toward the knockdown. Returns true when this one knocks it down.
export function chainHit(m, now) {
  m.chain = now - (m.chainAt ?? -9) < CHAIN.forget ? (m.chain ?? 0) + 1 : 1;
  m.chainAt = now;
  if (m.chain < CHAIN.down) return false;
  m.chain = 0;
  return true;
}
