// Magpie Keykeeper (magpie, for the Acorn Keykeeper's slot in Rootwood Hollow's Root Gate, 2026-12-15): the keeper of the
// gate's keys, chosen because nothing shiny has ever got away from it: midnight blue with a teal sheen, a lost ring for a
// crown, the keys on a ribbon round its neck. Its base is its own copy (./base.js, of render/mobs/blankbird.js's songbird),
// its painted head, crown and keys ./head.js.
import { BIRD_ARTS, BIRD_DEFS } from './base.js';

const def = BIRD_DEFS.songbird;
export const MAGPIE_ART = { ...BIRD_ARTS.blank_songbird, noHop: true };
export const MAGPIE_SIZE = { w: def.w, h: def.h, speed: def.speed };
