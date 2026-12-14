// Monster art: Twilight Ruins and Crystal Cave. Every one is a live rig of its own now (all six remade
// 2026-11-20, the player's picks from concept sheets); this file lists them.
//   acolyte       Ruin Acolyte: a floating hooded temple girl with a censer and a wisp living in it
//                 (2026-11-22, replaced the Will-o'-Wisp; since 2026-11-26 rebuilt to the new standard on
//                 her own copy of the kid base: render/acolyte/).
//   gargkid       Gargoyle Kid: the Roof Sentinel, a young stone gargoyle on four clawed paws, wings folded,
//                 still keeping watch on the temple roof (2026-12-13, made from scratch on its own copy of
//                 the lynx base, replacing the flying gargoyle: render/gargkid/).
//   bellmoth      Moon Moth Bellringer (boneknight): fluffy moon moths still ringing the Moon Guard's dusk bells
//                 (2026-12-14, replaced the Pangolin Sentry; on its own copy of the bee base: render/bellmoth/).
//   pangolinbugler  the old Pangolin Sentry (render/pangolin/), now only the watchtower bugler in the map's art.
//   crystalslime  Gem Mimic: the Chest Hermit, a fluffy ginger critter carrying a treasure chest on its
//                 back like a hermit crab; it bites, and slams the lid (2026-11-24, on the creature
//                 base; render/hermit/).
//   rockgolem     Geode Turtle: an old cave-lake sea turtle whose stone shell cracked open on top like a
//                 geode, soft amethyst crystals growing out of it that glow when it hums (2026-11-27,
//                 replaced the Geode Bear; on its own copy of the shell crawler base: render/geodeturtle/).
//   shade         Bath Hamster: a snow-white winter hamster fresh out of Grandma's baths, a towel round its
//                 head, cheeks stuffed with her bath salts, on Serpent Springs (2026-12-08, replaced the Steam
//                 Capybara; on its own copy of the rodent base: render/bathhamster/).

import { PANGOLIN_ART, PANGOLIN_SIZE } from '../pangolin/index.js';
import { ACOLYTE_ART } from '../acolyte/index.js';
import { HERMIT_ART, HERMIT_SIZE } from '../hermit/index.js';
import { GEODE_TURTLE_ART, GEODE_TURTLE_SIZE } from '../geodeturtle/index.js';
import { BATH_HAMSTER } from '../bathhamster/index.js';
import { GARGKID_ART } from '../gargkid/index.js';
import { BELLMOTH_ART, BELLMOTH_SIZE } from '../bellmoth/index.js';

// Every design flies or walks with its own cadence: `stride` is how far it travels per cycle.
export const ART = {
  acolyte: ACOLYTE_ART,
  bellmoth: BELLMOTH_ART,
  // (the Pangolin Sentry, now only the watchtower bugler in the map's art: render/twilightruins/)
  pangolinbugler: PANGOLIN_ART,
  crystalslime: HERMIT_ART,
  rockgolem: GEODE_TURTLE_ART,
  shade: BATH_HAMSTER.art,
  gargkid: GARGKID_ART,
};

// New display names, and the hitbox each design wants: { key: { name, w, h } }.
export const INFO = {
  acolyte: { name: 'Ruin Acolyte', w: 26, h: 40 },
  gargkid: { name: 'Gargoyle Kid', w: 30, h: 30 },
  bellmoth: { name: 'Moon Moth Bellringer', w: BELLMOTH_SIZE.w, h: BELLMOTH_SIZE.h },
  pangolinbugler: { name: 'Pangolin Sentry', w: PANGOLIN_SIZE.w, h: PANGOLIN_SIZE.h },
  crystalslime: { name: 'Gem Mimic', ...HERMIT_SIZE },
  rockgolem: { name: 'Geode Turtle', w: GEODE_TURTLE_SIZE.w, h: GEODE_TURTLE_SIZE.h },
  shade: { name: 'Bath Hamster', w: BATH_HAMSTER.w, h: BATH_HAMSTER.h },
};
