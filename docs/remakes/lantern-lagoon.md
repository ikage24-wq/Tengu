# Lantern Lagoon, remade from scratch (2026-12-16)

- **The idea:** the wind stopped, the lagoon went as flat as a looking glass, and the fish swam off. So the town built its
  own: lanterns of bamboo and paper, as big as houses. You walk over a true mirror of everything.
- **West to east:** Captain Bobbin's jetty, the shell beach (a rock pool to fish, a clam that throws you, a great conch),
  the net loft with the cat, Mister Brine's tackle shop (an angler fish, its lamp on a rod), the moon bridge (a whole circle
  with its reflection), the great whale still being papered, half of it bare ribs, with the workbench underneath, Nori's
  puffer (blows up for the derby), the Twin Noodles octopus cooking with every arm, the stove, the nautilus aquarium, the
  jellyfish basket, then Lighthouse Point: the sea wall of small lanterns, Kelp's lighthouse, Lark's house, the carp capsule
  machine, and the deep end.
- **The high road:** clam, conch, loft, angler, a ride on the paper ray, the whale's back, down the ribs, the fluke, the
  puffer's bounce to the octopus, the hammock's bounce to the nautilus, the jellyfish up, and the long lantern bridge to
  the lighthouse's gallery. It works both ways, with ladders to join it.
- **Letters:** brushed ink on paper.
- **The mirror:** `render/lanternlagoon/mirror.js` turns the picture above the waterline upside down. People come from the
  frame before. The buttons over heads are left out (`render/unmirrored.js`: call `unmirrored(x, y, w, h)` for new ones).
- **Files:** `src/render/lanternlagoon/`, `src/data/maps/lagoon.js`, `tests/lanternlagoon.test.js`. `src/render/lagoon.js`
  now only holds the ferry trip and the steamer.

## The art pass (2026-12-16, after Pastel Harbor was approved as the model)

Same places, same ideas, everything drawn again. The player: "Otherwise it's perfect."
- **A far view worth stopping for:** a shell-coloured sky, tall sea rocks with trees and stilt houses, paper animals drifting
  home on small boats with nobody in them, strings of lanterns. All of it mirrored; each piece has its own night side.
- **Its own light** (`look.light: 'shell'`): nothing is laid over the sky.
- **Its letters** (`inkWord` in paint.js) are one loaded ink brush, fat down and thin across, with the painter's red seal.
- **Soft edges, not ink:** each thing's thin outline is its own deeper colour (`SOFT`); things drawn live use `EDGE`.
- **Kind faces:** no eyebrows on the fish; nobody behind Lark's window.
- **The point** is great soft blocks with moss hanging over the edge. The lantern hollows are FEW AND FAR APART (`CELL` in
  layout.js): a crowd of them is hard for the player to look at.
