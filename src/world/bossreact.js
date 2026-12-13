// Bosses that react to her dodges (the feel switch `bossReacts`, the feel list's item 29, 2026-12-13).
//
// Only a boss whose data opts in with `reacts` does it: no boss made before this has one (the player's choice: new
// bosses only, never a redo of the 45 there are). When she just-dodges its blow (world/feel.js justDodge) it is
// flustered; when its blow lands on her right after she dodged (a dodge pressed too early or too late: world.js
// hurtPlayer) it taunts her. Either sets `m.react` = { kind: 'flustered' | 'taunt', at, line } for a moment, which
// render/fightui.js drawBossReacts shows as a little round bubble over the boss with its line, and which a new boss's
// own painter can read for its face and pose. Changes nothing in the fight: no damage, no timing, no stagger.
//
//   reacts: { dodged: ['Eh?!', ...], hit: ['Too slow~', ...], ink: '#7a3a5a', paper: '#fff4f8' }
//   (`dodged`: its lines when she dodges it; `hit`: when it catches her after a dodge; `ink`, `paper`: its bubble's
//   own colours, like its plaque's lettering; any part can be left out.)
import { TRY } from '../core/tryouts.js';

// How long a reaction shows, the least time between two, and how soon after a dodge a hit counts as a missed one.
export const REACT = { hold: 1.8, gap: 3.5, missed: 0.7 };

// An example set for a new boss to start from (tools/feelfilm.html lends it to a boss for the film; no boss has it).
export const EXAMPLE_REACTS = {
  dodged: ['Eh?!', 'Hold still!', 'How?!'],
  hit: ['Too slow~', 'Gotcha!', 'Hehe, missed!'],
};

// The boss a blow came from: the monster itself, or the one that opts in standing where the blow came from.
function bossFrom(world, from) {
  if (from?.def) return from.def.boss && from.def.reacts ? from : null;
  if (from?.x == null) return null;
  return world.mobs?.find((m) => m.hp > 0 && m.def?.boss && m.def.reacts && Math.abs(m.x - from.x) < 1) ?? null;
}

// Set a boss's reaction (if it has them, is up, and hasn't just reacted). True if it did.
export function bossReact(world, from, kind) {
  if (!TRY.bossReacts) return false;
  const m = bossFrom(world, from);
  if (!m || m.hp <= 0) return false;
  if (m.react && world.now - m.react.at < REACT.gap) return false;
  const lines = (kind === 'flustered' ? m.def.reacts.dodged : m.def.reacts.hit) ?? [];
  m.reactN = (m.reactN ?? -1) + 1;
  m.react = { kind, at: world.now, line: lines.length ? lines[m.reactN % lines.length] : null };
  return true;
}

// A blow landed on her: a taunt if she had dodged just before (the dodge missed it).
export function hitAfterDodge(world, fromX) {
  if (!world.dodge || world.now - world.dodge.at > REACT.missed) return false;
  return bossReact(world, { x: fromX }, 'taunt');
}

// The reaction showing now, with how far through it is (u 0-1), or null.
export function reactOf(m, now) {
  const r = m.react;
  if (!r || now - r.at < 0 || now - r.at > REACT.hold) return null;
  return { ...r, u: (now - r.at) / REACT.hold };
}
