// Dreamcatcher Spider (dreamspider, for the Watch Bat's slot in Rootwood Hollow's Bramble Tunnels, 2026-12-15): the one who
// hangs dreamcatchers in the great tree, awake far too long: a fluffy moonlit-blue spider in cream socks, its round back a
// dreamcatcher with feathers. Its base is its own copy (./base.js, of render/mobs/blankspider.js's orb weaver), its
// painted head, back and feathers ./head.js.
import { SPIDER_ARTS, SPIDER_DEFS } from './base.js';

const def = SPIDER_DEFS.orbweaver;
export const DREAMSPIDER_ART = { ...SPIDER_ARTS.blank_orbweaver, noHop: true };
export const DREAMSPIDER_SIZE = { w: def.w, h: def.h, speed: def.speed };
