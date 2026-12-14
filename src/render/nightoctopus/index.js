// Nightlight Octopus (nightoctopus, for the Geode Turtle's slot in the Crystal Cave's Turtle Lake, 2026-12-14): a
// shy rosy octopus who's scared of the dark, so she wears a jar of glow-worms on her head as a nightlight. On her own
// copy of the octopus base (./base.js, of render/mobs/blanktentacle.js): design her there, never on the base itself.
import { TENTACLE_ARTS, TENTACLE_DEFS } from './base.js';

const art = TENTACLE_ARTS[`blank_octopus`] ?? TENTACLE_ARTS['octopus'];
const def = TENTACLE_DEFS['octopus'] ?? TENTACLE_DEFS[`blank_octopus`];
// (noHop: no idle hop or z/notes over her; the shared hops are gone from every monster, the player 2026-12-14)
export const NIGHTOCTOPUS_ART = { ...art, noHop: true };
export const NIGHTOCTOPUS_SIZE = { w: def.w, h: def.h, speed: def.speed };
