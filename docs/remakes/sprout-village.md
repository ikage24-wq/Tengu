# Sprout Village remake (2026-12-02)

The fourth of the "first 30 minutes" remakes from scratch, and the biggest: the first town. Built to the Manor's
quality in its own style (CLAUDE.md, "The Manor is the quality bar"); a clean town (one clear heart, groups with room
round them, not a long line of evenly spread props).

## What the game needs from it (keep all of it working)

- **People:** Mira (the guide, near where you arrive), Lulu (stylist), Pip (shop), Posy (party board), Clover
  (stable), Kestrel (the archer instructor, at the range), Malvina (her cursed wares). The data tests want shops and
  instructors within 700 of the plaza.
- **Their 37 quests and 39 scenes**; 10 of those scenes stand people at fixed spots, and chapter 1's opening scenes
  (prologue, ch1_open, ch1_hello, ch1_wind, ch1_baby_done, ch1_queen_done, ch1_sour, ch1_end) play here: every one is
  restaged and played after the remake.
- **Doors:** `start` (off the boat from Sunny Dock), `east` to Petal Meadow, `coin` to Coinbridge, `palace` (the
  Queen's palace, a Mochi door), `dawnpalace` (Palace Lawn), `garden` to the Mochi Market.
- **Town things:** `plaza` and `fountain`, the town `stove`, the craft `bench` in its `workshed`, the `gacha` capsule
  machine, the windmill (its balcony up a ladder) and the watchtower deck, the archery range (bow rack, targets), the
  street lamps, Poppy's House (a sweetheart's door).
- **The story here:** the Mochi blew away on festival night (an empty cushion on every doorstep); the wind hasn't
  blown since.
- Adventurers live and work here (they use the stove and the bench); escort quests and the Mochi doors start here.

## The design

- **What it's for:** your first town: meet Mira, learn where things are, feel at home. Everything a new player needs
  is easy to find.
- **Its landmark:** the windmill, standing still. The joke: with no wind, the villagers turn its sails by hand (a
  rope and a team of helpers), or the miller pedals it.
- **Its heart:** Windmill Square: the fountain, the stove, the capsule machine; the lanes lead to it.
- **Its story:** the empty Mochi cushions on the doorsteps stay, quiet and sweet.

## Drafts

A: up the hill to the windmill (the village climbs in gentle tiers; the square and windmill on top, the range past
it). B: round one big square (a compact village, everything gathered round one square in the middle). C: the river
village (a little river through the middle with a bridge; a water wheel mill, since the windmill can't turn). The
player picks.

## Built (2026-12-02): draft C

The river at x 1490-1670 under a footbridge, the east bank's square a step up (y 456) from 1740 to 2320. West bank:
the doors, Mira, the farmhouse and Poppy's bakery as before, then the capsule machine (1170), Lulu (1290) and Pip
(1430) by the river. East bank: the windmill (1800) with a new spinning `water_wheel_1` in the river beside it
(placed props can `spin` now, render/roomsheet.js), the stove, the fountain, the workshed (2170) and Malvina (2275);
then the Mochi Market door (2400), Posy, Clover and Kestrel, the watchtower (2780) and the range; the east door at
3250 (the map is 100 wider). The plaza (1990) keeps every shop, teacher and the bench within 700. Restaged: Pip's
lunch, Lulu's winter, Clover's parade, Malvina's four scenes (the villagers now come from the square, west of her),
the festival finale round the windmill. The duck pond's fishing spot moved onto the footbridge.
Along the way: the fight tests reroll their dice as the fight starts (so moving a town can't change a boss test),
and The Sulk's Mood Swings gives the second mood 0.55 of the time left (0.45 was a step too short for a person).
