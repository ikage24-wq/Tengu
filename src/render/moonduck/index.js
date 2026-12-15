// Moon-Paint Duck (moonduck, for the Windsock Albatross's slot on Starfall Heights, 2026-12-15): one of the painters
// putting the moon's light back on while it's in for repairs. A plump milk-white duck with her paint pot on upside down for
// a helmet, moon paint on her feet, and a tail that is her brush. Her base is her own copy (./base.js, of
// render/mobs/blankbird.js), her painted head ./head.js.
import { BIRD_ARTS, BIRD_DEFS } from './base.js';

const def = BIRD_DEFS.duck;
export const MOONDUCK_ART = { ...BIRD_ARTS.blank_duck, noHop: true };
export const MOONDUCK_SIZE = { w: def.w, h: def.h, speed: def.speed };
