// Matcha Goat Kid (matchagoat): a monster on the goatkid base. Its base is its own copy (./base.js, of render/mobs/blankhoof.js): design it
// on that copy and in this file, never on the base itself. For now it's the plain base, so it shows in the studio.
import { HOOF_ARTS, HOOF_DEFS } from './base.js';

const art = HOOF_ARTS[`blank_goatkid`] ?? HOOF_ARTS['goatkid'];
const def = HOOF_DEFS['goatkid'] ?? HOOF_DEFS[`blank_goatkid`];
// (noHop: it has its own idle and its own happy pronk, so none of the shared idle hops and notes)
export const MATCHAGOAT_ART = { ...art, noHop: true };
export const MATCHAGOAT_SIZE = { w: def.w, h: def.h, speed: def.speed };
