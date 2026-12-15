// Pruning Crab (prunecrab, for the Bell Cub's slot in Rootwood Hollow's Bramble Tunnels, 2026-12-15): Warden Nightquill's
// gardener, a round berry-rose crab with a ripe blackberry for a hat, his navy bow tie, little wellies, and one claw that
// is a pair of garden shears. Fussy and always busy. Its base is its own copy (./base.js, of render/mobs/blankcrab.js's
// fiddler), its painted shell, hat and face ./head.js.
import { CRAB_ARTS, CRAB_DEFS } from './base.js';

const def = CRAB_DEFS.fiddler;
export const PRUNECRAB_ART = { ...CRAB_ARTS.blank_fiddler, noHop: true };
export const PRUNECRAB_SIZE = { w: def.w, h: def.h, speed: def.speed };
