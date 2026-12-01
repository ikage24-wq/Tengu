// Monster art: Rootwood Hollow (the levels 10-15 group dungeon). All of its monsters were remade from
// scratch for Chapter 3 (2026-11-18) as live rigs; this file only lists them. The great tree was woken
// in the night and everything in it is sleepy and grumpy about it. Since 2026-12-01 its field monsters are the
// three bosses' minions, two to a room (the Root Imp, Myconid Shaman and Bramble Bear retired).
//   tansy         Ermine Apprentice: Tansy, Lady Chanterelle's white ermine forager-in-training, a moss-green
//                 apron, a trowel and a mini trug (render/tansy/, 2026-12-01; the Canopy Door's minion)
//   rufus         Toadstool: Rufus, Lady Chanterelle's grumpy toadstool, a big spotted red cap, sulky eyes, a
//                 satchel; Spore Puff from afar, Cap Bonk up close (render/rufus/, 2026-12-01)
//   dudley        Bell Cub: Dudley, Warden Nightquill's little night watchman, a tiger cub in a navy capelet
//                 with a gold bell on his tail; Nip and Bell Bonk (render/dudley/, 2026-12-01)
//   wicket        Watch Bat: Wicket, Warden Nightquill's look-out, a caramel bat in a navy sash and a lace collar;
//                 Ping from afar, Nibble up close (render/wicket/, 2026-12-01)
//   cobnut        Acorn Keykeeper: Cobnut, Mother Alder's keeper of the Root Gate's keys, a rusty squirrel hugging
//                 an acorn, a ring of keys on his belt; Acorn Bonk and Tail Swat (render/cobnut/, 2026-12-01)
//   lucette       Lullaby Firefly: Lucette, Mother Alder's sleepy night-light, a pink firefly humming with a
//                 glowing lantern; Glow Seed from afar, Bump up close (render/lucette/, 2026-12-01)
//   gnarlroot     Gnarlroot: Old Mossbeard, a huge gentle treeherd on the brute base: a canopy of leaves
//                 for hair, knothole eyes glowing amber, a long moss beard; Elder Yomogi in his roots
//                 (render/gnarlroot/, 2026-11-25)
//   sapling       Root Tendril: the Rootling Dryad, a dreamy dryad on the serpent base whose lower body
//                 is a living root along the floor (render/dryad/, 2026-11-24); she's also the
//   leafling      field monster Rootling Dryad: the same rig, with her vine lash, petal gust and root snare

import { DRYAD_ART, DRYAD_SIZE } from '../dryad/index.js';
import { GNARL_ART } from '../gnarlroot/index.js';
// (the Hollow's new bosses, 2026-11-29: their art first, their fights to follow)
import { CHANTERELLE_ART, CHANTERELLE_SIZE } from '../chanterelle/index.js';
import { NIGHTQUILL_ART, NIGHTQUILL_SIZE } from '../nightquill/index.js';
import { ALDER_ART, ALDER_SIZE } from '../alder/index.js';
// (the bosses' minions, 2026-12-01: Lady Chanterelle's ermine apprentice first)
import { TANSY } from '../tansy/index.js';
import { RUFUS } from '../rufus/index.js';
import { DUDLEY } from '../dudley/index.js';
import { WICKET } from '../wicket/index.js';
import { COBNUT } from '../cobnut/index.js';
import { LUCETTE } from '../lucette/index.js';

export const ART = {
  tansy: TANSY.art,
  rufus: RUFUS.art,
  dudley: DUDLEY.art,
  wicket: WICKET.art,
  cobnut: COBNUT.art,
  lucette: LUCETTE.art,
  sapling: DRYAD_ART,
  leafling: DRYAD_ART,
  gnarlroot: GNARL_ART,
  chanterelle: CHANTERELLE_ART,
  nightquill: NIGHTQUILL_ART,
  alder: ALDER_ART,
};

export const INFO = {
  tansy: { name: 'Ermine Apprentice', w: TANSY.w, h: TANSY.h },
  rufus: { name: 'Toadstool', w: RUFUS.w, h: RUFUS.h },
  dudley: { name: 'Bell Cub', w: DUDLEY.w, h: DUDLEY.h },
  wicket: { name: 'Watch Bat', w: WICKET.w, h: WICKET.h },
  cobnut: { name: 'Acorn Keykeeper', w: COBNUT.w, h: COBNUT.h },
  lucette: { name: 'Lullaby Firefly', w: LUCETTE.w, h: LUCETTE.h },
  sapling: { name: 'Root Tendril', w: DRYAD_SIZE.w, h: DRYAD_SIZE.h },
  leafling: { name: 'Rootling Dryad', w: DRYAD_SIZE.w, h: DRYAD_SIZE.h },
  gnarlroot: { name: 'Gnarlroot, the Oldest Tree', w: 120, h: 150 },
  chanterelle: { name: 'Lady Chanterelle', w: CHANTERELLE_SIZE.w, h: CHANTERELLE_SIZE.h },
  nightquill: { name: 'Warden Nightquill', w: NIGHTQUILL_SIZE.w, h: NIGHTQUILL_SIZE.h },
  alder: { name: 'Mother Alder', w: ALDER_SIZE.w, h: ALDER_SIZE.h },
};
