// Moon Moth Bellringer (bellmoth, 2026-12-14): the new Twilight Ruins Lv 24 monster in the Pangolin Sentry's slot (its
// data id `boneknight` stays). A fluffy moon moth who still rings the temple's cracked bells at dusk. On its own copy of
// the bee base (./base.js, of render/mobs/blankbug.js); for now its simple concept, drawn on that copy. Design it there
// and in this folder, never on the base itself. Approved by the player step by step 2026-12-14 (face A, fluff A).
import { BUG_ARTS, BUG_DEFS } from './base.js';

const art = BUG_ARTS.blank_bee;
const def = BUG_DEFS.bee;
// (noHop, 2026-12-14: it has its own idle and its own proud bow, so none of the shared idle hops and notes)
export const BELLMOTH_ART = { ...art, noHop: true };
export const BELLMOTH_SIZE = { w: def.w, h: def.h, speed: def.speed };
