// Bedtime Bookworm (bookworm, for the Lullaby Firefly's slot in Rootwood Hollow's Root Gate, 2026-12-15): Mother Alder
// can't sleep, so every night it reads to her. Chubby and pistachio green, in a starry nightcap, round gold glasses and a
// patchwork quilt, its nose always in its book. Its base is its own copy (./base.js, of render/mobs/blankbug.js's
// caterpillar), its painted head, book and colours ./head.js.
import { BUG_ARTS, BUG_DEFS } from './base.js';

const def = BUG_DEFS.caterpillar;
export const BOOKWORM_ART = { ...BUG_ARTS.blank_caterpillar, noHop: true };
export const BOOKWORM_SIZE = { w: def.w, h: def.h, speed: def.speed };
