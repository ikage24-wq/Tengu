// Mushroom Jelly (mushjelly, for the Toadstool's slot in Rootwood Hollow's Canopy Door, 2026-12-15): a jellyfish that
// grew in the wood instead of the sea: its bell a glowing mushroom's cap, gills under the brim, ruffled lace for legs,
// golden spore lights at the tips of its threads. A dreamy drifter. Its base is its own copy (./base.js, of
// render/mobs/blanktentacle.js's jellyfish), its painted cap and face ./head.js.
import { TENTACLE_ARTS, TENTACLE_DEFS } from './base.js';

const def = TENTACLE_DEFS.jellyfish;
export const MUSHJELLY_ART = { ...TENTACLE_ARTS.blank_jellyfish, noHop: true };
export const MUSHJELLY_SIZE = { w: def.w, h: def.h, speed: def.speed };
