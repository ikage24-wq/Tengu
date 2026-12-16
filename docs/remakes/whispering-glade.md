# Whispering Glade remake (2026-12-16)

The second remake (the first, 2026-12-06, was an open-air theatre; it's in the git history). Art in `src/render/hushbell/`,
the map in `src/data/maps/glade.js`, its test `tests/hushbell.test.js`.

**The idea: a glade that can't keep a secret.** Sylvana has shut herself up in a flower bud as big as a house. Whatever she
sobs in there, the flower beside the bud hears, and whispers to the next one along, five flowers all the way to the west
door. Every telling gets it more wrong: WOE IS ME, OH DAMP LEAF, A LAMB LEFT, ... JAM THEFT!. You can see a whisper run
along the root they all share, under the path. The motif is curls and bells; the letters are grown from vine.

## Where things are, west to east

- The door to Mossy Woods: a fern curled into an arch. The crier, the last flower, shouts the news at it.
- A great fern uncurling from the rim (the start of the high road), the twins under it, a coiled spring.
- Three bells on one stalk (they ring when stood on), then a big listening leaf, the Ear, with the honey.
- The Go-Between: a flower on a long stem in the pool, leaning from the Ear to the fairies' tree (it's the ride).
- The pool, with a leaf out over it to fish from.
- A flower that breathes upward (the updraft), then the fairies' tree: everything they've "not stolen" in a nest, NOT
  STOLEN!, with Kestrel's arrow (kestrel_glade: above y 500), wind chimes, spoons, a lunchbox.
- The bud: Sylvana's Bower, thorns, GO AWAY, two heaps of screwed-up poems. Its petals are the high road too.
- A puddle with the Puddle Kids' boots and paper boats, three parasol flowers up to the east rim.
- The Keeper: the one flower tied shut. I KNOW NOTHING.

## What reacts

Bluebells duck as you pass (and far ones peep when you stand still); whisperers turn to listen, then to tell; your own name
gets into the gossip; bells ring; parasols dip; in wind the seeds fly and the hung loot swings; lamps in the flowers'
throats at night.

After story_3_2 the bud opens behind the house, the thorns go, the note says COME IN!, the poems fly off as paper darts, the
gossip is glad and the glade hums. While story_3_2 is on, the door opens and the rest stays as it was.

## Kept for the game

Doors `west` and `bower` (story lock), Puddle Kids and Blossom Fairies by the field rule, every gathering spot, the tier 2
fishing pool, the spirit, the Sylvana rematch on the flat ground by her bud.

## Checked

Both roads walked with real keys both ways, every climb, the ride, the spring and the updraft; day, night, wind and all
three story states looked at; tests; map check. Not played: the two quests' scenes start to end.

## The art pass (2026-12-16)

The player approved Pastel Harbor's look and asked for it on every finished map ("i want all to feel from the same game").
Layout, ideas, words and ledges are as they were; everything in `render/hushbell/` was drawn again:

- **Edges** in each thing's own deeper colour (`OWN`), no dark ink anywhere. Softer, lighter colours all through.
- **Throats glow.** The whisperers and the flower that whispers upward had dark speckled mouths that read as holes: now
  there is light inside and long threads standing up out of it. No flower in the far view shows its mouth at all.
- **The floor**: soft plum earth shaded along the ground line (so no seams), one sleeping bulb every 236 px instead of rows
  of them, no pockets and no pebbles.
- **The fern** has separate fronds with air between; **the bells** are five petals each; **the parasols** are flowers
  turned upside down; **the bud** is petals bending over, light at the edge and deep at the foot, its thorn vines ending
  in tendrils; **the fairies' tree** is soft heaps of blossom with a few sprays near enough to see the flowers.
- **Her poems** are scrunched paper with flat faces, plus one sheet she only folded: five things a side, not seventeen.
- **The pool** paints itself (`painted: true` in the map's water): a bowl whose ends run up the bank.
- **The letters** are the same hand, breathed: each stroke swells and thins away.
- **The far view** is new: lilac morning light, long mist with its end wound up, trees in pairs, a wood behind; every
  piece has its own night side. Its light look is `earlylilac` (post.js).
- `render/orespot.js` (every map's mining rock): three lumps well apart instead of five, and shallow dents once mined.
