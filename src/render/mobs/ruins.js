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
//   prismscorp    Prism Scorpion (crystalslime): a little sun-tanned scorpion lounging in the cave's sunbeam in heart
//                 sunglasses, its tail's tip a crystal prism it focuses the sun through (2026-12-14, replaced the Gem
//                 Mimic; on its own copy of the scorpion base: render/prismscorp/).
//   nightoctopus  Nightlight Octopus (rockgolem): a shy rosy octopus scared of the dark, a jar of glow-worms on her
//                 head as a nightlight (2026-12-14, replaced the Geode Turtle; on its own copy of the octopus base:
//                 render/nightoctopus/).
//   shade         Bath Hamster: a snow-white winter hamster fresh out of Grandma's baths, a towel round its
//                 head, cheeks stuffed with her bath salts, on Serpent Springs (2026-12-08, replaced the Steam
//                 Capybara; on its own copy of the rodent base: render/bathhamster/).

import { ACOLYTE_ART } from '../acolyte/index.js';
import { BATH_HAMSTER } from '../bathhamster/index.js';
import { GARGKID_ART } from '../gargkid/index.js';
import { BELLMOTH_ART, BELLMOTH_SIZE } from '../bellmoth/index.js';
import { PRISMSCORP_ART, PRISMSCORP_SIZE } from '../prismscorp/index.js';
import { NIGHTOCTOPUS_ART, NIGHTOCTOPUS_SIZE } from '../nightoctopus/index.js';

// Every design flies or walks with its own cadence: `stride` is how far it travels per cycle.
export const ART = {
  acolyte: ACOLYTE_ART,
  bellmoth: BELLMOTH_ART,
  prismscorp: PRISMSCORP_ART,
  nightoctopus: NIGHTOCTOPUS_ART,
  shade: BATH_HAMSTER.art,
  gargkid: GARGKID_ART,
};

// New display names, and the hitbox each design wants: { key: { name, w, h } }.
export const INFO = {
  acolyte: { name: 'Ruin Acolyte', w: 26, h: 40 },
  gargkid: { name: 'Gargoyle Kid', w: 30, h: 30 },
  bellmoth: { name: 'Moon Moth Bellringer', w: BELLMOTH_SIZE.w, h: BELLMOTH_SIZE.h },
  prismscorp: { name: 'Prism Scorpion', ...PRISMSCORP_SIZE },
  nightoctopus: { name: 'Nightlight Octopus', ...NIGHTOCTOPUS_SIZE },
  shade: { name: 'Bath Hamster', w: BATH_HAMSTER.w, h: BATH_HAMSTER.h },
};
