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

// Stale moves in a duel, the way Smash does it (2026-12-04, the player: "Ya do it smash style,
// should never limit a player's fun"): nothing is ever banned; instead her last nine moves that
// HIT sit in a queue, newest first, and each time a move is in it takes a share off (more for the
// newer places). A stale move hits softer, pushes less and holds for less, so a loop of the same
// moves fizzles out on its own: the hitstun runs short and the other one gets out. Every blow and
// shot counts (jabs, tilts, aerials, specials); a move's swing is staled once, at its first hit,
// and all its hits share that.
// And as in Smash, the more she's been hurt the further every blow sends her (knockback grows
// with damage taken, up to 1 + DUEL_GROW at none left): early on a string links, later the same
// string knocks her out of reach of its next blow, so no route runs on for a whole life bar.
export const DUEL_GROW = 0.8;
// (The most a launch grows to, px/s: about three bodies up. world/world.js.)
export const DUEL_LIFT = 620;
export const duelGrow = (m) => 1 + DUEL_GROW * Math.max(0, 1 - m.hp / (m.def.hp || 1));
export const SMASH_STALE = [0.09, 0.085, 0.076, 0.067, 0.058, 0.049, 0.04, 0.031, 0.022];
export function duelStale(world, key, serial) {
  if (!key) return 1;
  const kept = world.staleSeen ?? [];
  const had = serial != null && kept.find((e) => e.serial === serial);
  if (had) return had.value;
  const q = world.staleQ ?? [];
  let cut = 0;
  q.forEach((k, i) => { if (k === key) cut += SMASH_STALE[i]; });
  const value = 1 - cut;
  world.staleQ = [key, ...q].slice(0, SMASH_STALE.length);
  // (New arrays, never changed in place: the combo finder and the coach copy worlds to branch.)
  if (serial != null) world.staleSeen = [...kept, { serial, value }].slice(-6);
  return value;
}

// A ground blow on a monster: counts toward the knockdown. Returns true when this one knocks it down.
export function chainHit(m, now) {
  m.chain = now - (m.chainAt ?? -9) < CHAIN.forget ? (m.chain ?? 0) + 1 : 1;
  m.chainAt = now;
  if (m.chain < CHAIN.down) return false;
  m.chain = 0;
  return true;
}
