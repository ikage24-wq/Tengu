// Monster art: the Tanuki Tea Terraces (the player's pick, 2026-11-10). Every one is a live rig of its
// own now (the last two since 2026-11-20, the player's picks from concept sheets); this file lists them.
//   matchagoat    Matcha Goat Kid (tanukipicker's slot, 2026-12-14): a little matcha-green goat with a picking
//                 basket of tea on its back, a tea bud on its crown, on its own copy of the goat kid base
//                 (render/matchagoat/). It replaced the Tanuki Picker, whose art is gone.
//   whiskspider   Whisk Spider (kettletanuki's slot, 2026-12-14): a round jumping spider of whisked matcha
//                 froth with a bamboo tea whisk for an abdomen and a tea leaf on its crown, on its own copy
//                 of the jumping spider base (render/whiskspider/). It replaced the Kettle Tanuki, whose art
//                 is gone.
//   teamerkid     Iced-Tea Merkid (lantertanuki's slot, 2026-12-14): a little merkid waitress floating in the
//                 Mist Hollow with a tray of iced teas, milk-tea hair in two buns and a tail like a glass of
//                 milk tea, on her own copy of the merkid base (render/teamerkid/). It replaced the Lantern
//                 Tanuki, whose art is gone.
//   grandkettle   The Grand Kettle, the terraces' area boss and Sencha's old master, the Tea Ceremony
//                 Master: a big round formal old tanuki in kimono, haori and hakama, who swings a huge
//                 iron kettle (2026-11-26, rebuilt from scratch on his own copy of the creature base:
//                 render/grandkettle/; his fight, world/grandkettle.js).

import { GRAND_KETTLE_ART, GRAND_KETTLE_SIZE } from '../grandkettle/index.js';
import { MATCHAGOAT_ART, MATCHAGOAT_SIZE } from '../matchagoat/index.js';
import { WHISKSPIDER_ART, WHISKSPIDER_SIZE } from '../whiskspider/index.js';
import { TEAMERKID_ART, TEAMERKID_SIZE } from '../teamerkid/index.js';

export const ART = {
  matchagoat: MATCHAGOAT_ART,
  whiskspider: WHISKSPIDER_ART,
  teamerkid: TEAMERKID_ART,
  grandkettle: GRAND_KETTLE_ART,
};

export const INFO = {
  matchagoat: { name: 'Matcha Goat Kid', w: MATCHAGOAT_SIZE.w, h: MATCHAGOAT_SIZE.h },
  whiskspider: { name: 'Whisk Spider', w: WHISKSPIDER_SIZE.w, h: WHISKSPIDER_SIZE.h },
  teamerkid: { name: 'Iced-Tea Merkid', w: TEAMERKID_SIZE.w, h: TEAMERKID_SIZE.h },
  grandkettle: { name: 'The Grand Kettle', w: GRAND_KETTLE_SIZE.w, h: GRAND_KETTLE_SIZE.h },
};
