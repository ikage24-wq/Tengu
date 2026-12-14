// Whisk Spider (whiskspider): a monster on the jumper base. Its base is its own copy (./base.js, of render/mobs/blankspider.js): design it
// on that copy and in this file, never on the base itself. For now it's the plain base, so it shows in the studio.
import { SPIDER_ARTS, SPIDER_DEFS } from './base.js';

const art = SPIDER_ARTS[`blank_jumper`] ?? SPIDER_ARTS['jumper'];
const def = SPIDER_DEFS['jumper'] ?? SPIDER_DEFS[`blank_jumper`];
// (noHop: its own idle and its own happy dance, none of the shared idle notes)
export const WHISKSPIDER_ART = { ...art, noHop: true };
export const WHISKSPIDER_SIZE = { w: def.w, h: def.h, speed: def.speed };
