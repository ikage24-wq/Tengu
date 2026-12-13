// Gargoyle Kid (gargkid): the Roof Sentinel, a young stone gargoyle on its own copy of the lynx base (./base.js, of
// render/mobs/blankcat.js, preset `gargkid`), its head painted in head.js (horns A, eyes A, picked by the player).
// Design it on that copy and in these files, never on the base itself. Studio-only until the player approves it.
import { CAT_ARTS, CAT_DEFS } from './base.js';

const art = CAT_ARTS.blank_gargkid;
const def = CAT_DEFS.gargkid;
// The part check (tools/partcheck.html): its outlines all drawn first and its fills over them, so only its outer
// edge is inked (`lines: 'outer'`). Each far leg under the body and its near leg, the far wing and the tail under the
// body, the head's far side (far ear and horn) under the skull; the body, its legs, tail and neck one shape (no line
// where they join); its far paws and its near wing seen while it stands, its face always.
// (foreF2 is the far foreleg once it has come round past the middle of a turn, drawn as the near one is: it has no
// rule of its own, and `foreF` draws nothing then.)
const CHECKS = {
  lines: 'outer',
  under: [['hindF', ['body', 'hindN']], ['foreF', ['body', 'foreN']], ['wingF', ['body']], ['tail', ['body']], ['headB', ['head']]],
  oneOf: [['body', 'hindN', 'foreN', 'hindF', 'foreF', 'tail', 'neck']],
  visible: [['hindF', 0.2, 'calm'], ['foreF', 0.2, 'calm'], ['wingN', 0.6, 'calm'], ['face', 0.9, 'all']],
};
// (noHop: it never does the shared happy hops; a sentinel keeps its feet, and every move of its own comes later)
export const GARGKID_ART = { ...art, noHop: true, checks: CHECKS };
export const GARGKID_SIZE = { w: def.w, h: def.h, speed: def.speed };
