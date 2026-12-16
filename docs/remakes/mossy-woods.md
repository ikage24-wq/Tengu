# Mossy Woods: nothing here is in a hurry (2026-12-16)

The second remake (the first was 2026-12-02; its text is in git). Moss only grows on what stays put, so everything in
these woods stays put, or goes very slowly.

## What the game needs from it

- **Doors:** `west` Pastel Harbor, `east` Moonleaf Grove, `manor` Moonlit Manor (up in the first crown), `glade`
  Whispering Glade (up in the last crown).
- **Monsters:** Moss Piglets, Moss Owlets and Weeping Lorises, spawned by the field rule.
- **Gathering:** ore, wood, chanterelle, fibre, honey, a night herb; fishing at the willow's pond.
- **Finds:** the Ivy Gecko on its twig behind the last crown, the meadow spirit's spot.
- **Story:** someone is weeping past these woods (Sylvana). Once the Glade sings again the willow stops crying and her
  leaves turn gold.

## What's there, west to east

- **The tree that is falling.** TIMBER! ANY DAY NOW. Its neighbour caught it, with one bough. You walk up it.
- **The camp** under it. Two tents, two pairs of socks, a tally of the days, all grown over. They are still asleep.
- **The first great tree:** shelves of bracket mushroom up its trunk, the way to the Manor in its crown.
- **The snail.** A stop, a sign, a seat on its shell. It crosses to the willow on a vine.
- **The cart:** BACK IN 5 MINUTES. A maple has grown up through it.
- **The willow,** bent right over her pond, sobbing into a bedsheet. Her hair is the curtain; her plaits are the climbs.
- **The stage:** SAD POETRY READINGS NIGHTLY, on a stump, with a washing line of tissues over it. The sheet on the line
  throws you up to the next bough.
- **The last great tree:** the way to the Glade, and the gecko's twig.
- **You, too:** stand still for a while and moss grows over your toes.

The words are moss grown into letters on dark bark. Code: `src/render/slowmoss/`, test `tests/slowmoss.test.js`.

## Notes for the next change

- Companions can't use the sheet, so the willow's limb and the next bough must stay within 44 px of each other.
- The climbing moss and the plaits are ropes: their bottoms sit on a floor.
- The far crowns only come down into view as you climb; on the ground the sky stays open.
