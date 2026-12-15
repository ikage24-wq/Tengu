// Truffle Pup (trufflepup, for the Ermine Apprentice's slot in Rootwood Hollow's Canopy Door, 2026-12-15): Lady
// Chanterelle's truffle hound in training, a curly cream water-dog puppy with long cocoa ears, mud on its paws and snout, a
// moss-green gingham neckerchief, and one of her gold mushrooms grown in its curls. Its base is its own copy (./base.js, of
// render/mobs/blankbeast.js's dog), its painted head ./head.js.
import { BEAST_ARTS, BEAST_DEFS } from './base.js';

const def = BEAST_DEFS.dog;
export const TRUFFLEPUP_ART = { ...BEAST_ARTS.blank_dog, noHop: true };
export const TRUFFLEPUP_SIZE = { w: def.w, h: def.h, speed: def.speed };
