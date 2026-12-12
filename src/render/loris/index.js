// The Weeping Loris (2026-12-12, the Mossy Woods canopy's Lv 18, data id `redpanda`): a slow loris who reads at the
// woods' SAD POETRY READINGS NIGHTLY, its huge night eyes ringed like run mascara, a lace hanky knotted at its throat.
// Its body, limbs, walk and turn: base.js (its own copy of the hamster base); its painted head: head.js.
import { LORIS_RIG, LORIS_DEF } from './base.js';

// Its part checks (tools/partcheck.html; its outlines all first, its fills over them, so only its outer edge is
// outlined): all four legs under its body (its fur's hem hides them, only the paws peek out), its far ear under its
// head, its neck under its head and hanky; each limb (leg and paw) one shape; its head, body, hanky and all four paws
// always seen while calm. (The shares as measured 2026-12-12, standing and walking: head 85, body 62, hanky 47-51,
// near legs 33-39 (16 with its paw lifted up into the hem mid-step), far hind 21-38, far fore 14 standing and 22-29 walking. Low for the legs by design: a leg counts
// whole, and all of it but the paw is under the hem; a far paw stands staggered out from behind the near one.
// Re-measured after the life pass and moves, 2026-12-12, every 0.1 s through the check's walk: far hind 17-18% planted
// beside the near hind and 40-46% stepping; under 11% only in turns (the check's 6.4 s sample falls in its instant
// flip mid-walk, which the game no longer does: it waits for the turn, world/mobs.js turnAndEase). So far hind 10%:
// its planted paw plainly seen at full zoom.)
const CHECKS = {
  lines: 'outer',
  under: [['hindF', ['body']], ['foreF', ['body']], ['hindN', ['body']], ['foreN', ['body']], ['earF', ['head']], ['neck', ['head', 'hanky']]],
  oneOf: [['hindN'], ['foreN'], ['hindF'], ['foreF']],
  visible: [['head', 0.8, 'calm'], ['body', 0.55, 'calm'], ['hindN', 0.14, 'calm'], ['foreN', 0.14, 'calm'], ['hanky', 0.42, 'calm'], ['hindF', 0.1, 'calm'], ['foreF', 0.12, 'calm']],
};
// (noHop: a loris never hops; no shared happy hops or idle notes from the monster drawer: its own moves and face
// carry those moments)
export const LORIS_ART = { ...LORIS_RIG, noHop: true, checks: CHECKS };
export const LORIS_SIZE = { w: LORIS_DEF.w, h: LORIS_DEF.h, speed: LORIS_DEF.speed };
