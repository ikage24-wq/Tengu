// Prism Scorpion (prismscorp): a monster on the scorpion base. Its base is its own copy (./base.js, of render/mobs/blankscorpion.js): design it
// on that copy and in this file, never on the base itself. Made 2026-12-14 for the Crystal Cave in the Gem Mimic's slot (crystalslime):
// a little sun-tanned scorpion lounging in the cave's sunbeam in heart sunglasses, its tail's tip a crystal prism.
import { SCORPION_ARTS, SCORPION_DEFS } from './base.js';

const art = SCORPION_ARTS[`blank_scorpion`] ?? SCORPION_ARTS['scorpion'];
const def = SCORPION_DEFS['scorpion'] ?? SCORPION_DEFS[`blank_scorpion`];
// (noHop: no idle z/notes over it; the shared hops are gone from every monster, the player 2026-12-14)
export const PRISMSCORP_ART = { ...art, noHop: true };
export const PRISMSCORP_SIZE = { w: def.w, h: def.h, speed: def.speed };
