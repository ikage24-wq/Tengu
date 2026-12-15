// Monster art: Rootwood Hollow (the levels 10-15 group dungeon). All of its monsters were remade from
// scratch for Chapter 3 (2026-11-18) as live rigs; this file only lists them. The great tree was woken
// in the night and everything in it is sleepy and grumpy about it. Since 2026-12-01 its field monsters are the
// three bosses' minions, two to a room (the Root Imp, Myconid Shaman and Bramble Bear retired).
//   trufflepup    Truffle Pup (the mob `tansy`): Lady Chanterelle's truffle hound in training, a curly cream puppy with
//                 long cocoa ears and her gold mushrooms in its curls; Dig Fling, Ear Trip, Truffle Toss
//                 (render/trufflepup/, 2026-12-15; the Canopy Door's minion)
//   mushjelly     Mushroom Jelly (the mob `rufus`): a jellyfish that grew in the wood, a glowing violet mushroom cap on lace
//                 legs, spore lights on its threads; sneezes baby mushrooms, Cap Bonk up close (render/mushjelly/, 2026-12-15)
//   prunecrab     Pruning Crab (the mob `dudley`): Warden Nightquill's gardener, a rose-pink crab with a blackberry for a hat,
//                 wellies and a claw of garden shears; Snip, Sweep, Topiary (render/prunecrab/, 2026-12-15)
//   dreamspider   Dreamcatcher Spider (the mob `wicket`): hangs the great tree's dreamcatchers, awake far too long; fluffy,
//                 moonlit blue, its back a dreamcatcher, its fur live; Toss, Flick, Bonk (render/dreamspider/, 2026-12-15)
//   magpie        Magpie Keykeeper (the mob `cobnut`): Mother Alder's keeper of the Root Gate's keys, midnight blue, a lost
//                 ring for a crown, the keys on a ribbon; Peck, Key Clonk, Snatch (render/magpie/, 2026-12-15)
//   bookworm      Bedtime Bookworm (the mob `lucette`): reads Mother Alder her bedtime stories, a chubby green caterpillar in a
//                 nightcap, round glasses and a quilt; Letters, Sneeze, Snap (render/bookworm/, 2026-12-15)
//   sapling       Root Tendril: the Rootling Dryad, a dreamy dryad on the serpent base whose lower body
//                 is a living root along the floor (render/dryad/, 2026-11-24); she's also the
//   leafling      field monster Rootling Dryad: the same rig, with her vine lash, petal gust and root snare

import { DRYAD_ART, DRYAD_SIZE } from '../dryad/index.js';
// (the Hollow's new bosses, 2026-11-29: their art first, their fights to follow)
import { CHANTERELLE_ART, CHANTERELLE_SIZE } from '../chanterelle/index.js';
import { NIGHTQUILL_ART, NIGHTQUILL_SIZE } from '../nightquill/index.js';
import { ALDER_ART, ALDER_SIZE } from '../alder/index.js';
// (the bosses' minions, 2026-12-01; being replaced one by one since 2026-12-15, the Truffle Pup first)
import { TRUFFLEPUP_ART, TRUFFLEPUP_SIZE } from '../trufflepup/index.js';
import { MUSHJELLY_ART, MUSHJELLY_SIZE } from '../mushjelly/index.js';
import { PRUNECRAB_ART, PRUNECRAB_SIZE } from '../prunecrab/index.js';
import { DREAMSPIDER_ART, DREAMSPIDER_SIZE } from '../dreamspider/index.js';
import { MAGPIE_ART, MAGPIE_SIZE } from '../magpie/index.js';
import { BOOKWORM_ART, BOOKWORM_SIZE } from '../bookworm/index.js';

export const ART = {
  trufflepup: TRUFFLEPUP_ART,
  mushjelly: MUSHJELLY_ART,
  prunecrab: PRUNECRAB_ART,
  dreamspider: DREAMSPIDER_ART,
  magpie: MAGPIE_ART,
  bookworm: BOOKWORM_ART,
  sapling: DRYAD_ART,
  leafling: DRYAD_ART,
  chanterelle: CHANTERELLE_ART,
  nightquill: NIGHTQUILL_ART,
  alder: ALDER_ART,
};

export const INFO = {
  trufflepup: { name: 'Truffle Pup', w: TRUFFLEPUP_SIZE.w, h: TRUFFLEPUP_SIZE.h },
  mushjelly: { name: 'Mushroom Jelly', w: MUSHJELLY_SIZE.w, h: MUSHJELLY_SIZE.h },
  prunecrab: { name: 'Pruning Crab', w: PRUNECRAB_SIZE.w, h: PRUNECRAB_SIZE.h },
  dreamspider: { name: 'Dreamcatcher Spider', w: DREAMSPIDER_SIZE.w, h: DREAMSPIDER_SIZE.h },
  magpie: { name: 'Magpie Keykeeper', w: MAGPIE_SIZE.w, h: MAGPIE_SIZE.h },
  bookworm: { name: 'Bedtime Bookworm', w: BOOKWORM_SIZE.w, h: BOOKWORM_SIZE.h },
  sapling: { name: 'Root Tendril', w: DRYAD_SIZE.w, h: DRYAD_SIZE.h },
  leafling: { name: 'Rootling Dryad', w: DRYAD_SIZE.w, h: DRYAD_SIZE.h },
  chanterelle: { name: 'Lady Chanterelle', w: CHANTERELLE_SIZE.w, h: CHANTERELLE_SIZE.h },
  nightquill: { name: 'Warden Nightquill', w: NIGHTQUILL_SIZE.w, h: NIGHTQUILL_SIZE.h },
  alder: { name: 'Mother Alder', w: ALDER_SIZE.w, h: ALDER_SIZE.h },
};
