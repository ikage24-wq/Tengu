// Comet Foal (cometfoal, for the Meteor Maiden's slot on Moonlit Ridge, 2026-12-15): a piece of the fallen star that woke
// up as a newborn foal, all wobbly legs, a comet's tail for a mane, a plaster on her knee. She keeps trying to gallop back
// up into the sky. Her base is her own copy (./base.js, of render/mobs/blankhoof.js), her painted head ./head.js.
import { HOOF_ARTS, HOOF_DEFS } from './base.js';

const def = HOOF_DEFS.foal;
export const COMETFOAL_ART = { ...HOOF_ARTS.blank_foal, noHop: true };
export const COMETFOAL_SIZE = { w: def.w, h: def.h, speed: def.speed };
