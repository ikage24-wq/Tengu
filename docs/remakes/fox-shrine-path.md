# Fox Shrine Path remake (2026-12-07)

The next old map in game order after Twilight Ruins: the sacred hill past the Ruins' torii, Lv 23-27 (Chapter 6,
"Foxfire at Dusk"), the way to the Fox Shrine, Tamamo's Sanctum and the Clockwork Carnival. Windy Canyon is the model.
Every rule of "The map remake recipe" (CLAUDE.md) is a line in the checklist at the bottom, ticked before anything is
shown.

## What the game needs from it (keep all of it working)

- **Doors:** `west` to Twilight Ruins (its `shrine`, the torii on the last tower); `sanctum` into Tamamo's Sanctum (the
  Fox Shrine's doorway, sealed with a fox charm until "The Nine-Tailed Empress"); `carnival` to the Carnival Gates
  (its `west`). The last two are pushed onto the map at the bottom of maps.js.
- **Monsters:** Nekomata (Lv 23, darting cats with bells, they nap and play round the big tree) and Kitsune Miko (Lv 27,
  fox shrine maidens carrying wisp flames, who cheat at every stall of the nightly fair).
- **Quests that name places:** "the shrine on the top terrace" (`above: 530`, story "A Forgotten Shrine" and Elowen's
  "A Fox-Fire Offering": relight its lanterns, hang Nekomata bells, say a prayer); "Tricks on the Road" (visit, calm 20
  Nekomata).
- **The story facts:** foxes pick travellers' pockets on the path and leave leaves in the purses; footprints going in
  circles; the shrine up top nobody has visited or left an offering at in years; lighting it wakes Tamamo; past the
  shrine a fair turns up every night and the Kitsune Miko cheat at it; Vex is furious (amateur work, no signature).
- **Moving parts today:** foxfire rising between the pagoda and the cherry (Up to ride it).
- **Gathering today:** wood, a shrine plum tree, a night spot, two cherry spots, an ore spot. A spirit spot.
- **The three zones by height:** Torii Steps (ground), Lantern Terraces (middle), Hokora Heights (top).
- **Today:** 2000 wide, 1000 tall: a pagoda, a sacred cherry, a stone stair under a tunnel of red gates up to the
  summit shrine. Ten hand-placed spawn spots.

## The design

- **What it's for:** the climb to a forgotten shrine on a sacred hill at dusk, where foxes play tricks on everyone. It
  should feel like walking into a fox story: warm, a bit spooky, mostly funny.
- **Width:** about 3400 (the old one is crammed into 2000). **Height:** tall (about 1300).
- **Doors by the world map:** the Ruins are west (arrive at the hill's foot, west); the shrine on the summit, east of
  the middle, its doorway the Sanctum; the Carnival is south-east, so its road leaves down the hill's far (east) side.
- **Colours its own:** autumn maples, vermilion gates, gold dusk light and foxfire blue, so it doesn't look like the
  Ruins' lilac stone next door.
- **Taken jokes:** the canyon's "closed for wind", the crag's sword, the ridge's warm star, the Grove's runaway
  candles, the Glade's poetry stage, the Ruins' pangolins who were never told (and its signs and boards).

## Drafts (the player picks)

Concept pictures of all three, the whole hill side on: tools/zz-shrine-concepts.html (`?save=1` writes
tv/studio/concept/fox-shrine-path-concepts.png).

- **A: Round and Round.**
  - The foxes have bent the path so it goes in circles (the story's "footprints going in circles"), and a lost
    pilgrim with an enormous backpack has been walking round the hill for a week.
  - The joke: his camps all the way up, each more moved-in than the last: a tidy bedroll; then a pot on a little fire
    and socks drying on a gate; then a tiny hut with a pumpkin patch and a doormat. His footprints loop in the dust, a
    Nekomata sits on a gate rail wearing his hat, and he walks his round live, stopping to read his map upside down.
  - Shape: the hill climbs east in long switchbacks, each row a tunnel of red gates, little stairs at the turns; the
    forgotten shrine on the summit; the fair's road down the far side.
- **B: Very Good Disguises.**
  - The foxes are shapeshifters, and hopeless at it: half the hill is foxes pretending to be things, and every one
    gives itself away.
  - The joke: a stone lantern with a fluffy tail; a mossy boulder with ears; a maple bush wearing a leaf hat; a
    "tanuki statue" that is clearly a fox in a tanuki suit; a guardian statue that faces the other way every time you
    look back. They freeze stiff as you come near and fidget once you've passed. The two statues at the shrine are real
    foxes standing very still, the only ones doing it well.
  - Shape: a stone stair up the sacred hill through autumn maples, lantern terraces stepping up, the forgotten shrine
    on the summit, the fair's road down the far side.
- **C: The Fox Wedding.**
  - An old saying goes that when it rains while the sun is out, the foxes are holding a wedding. On this hill it's
    always a sun-shower, and the robberies were to pay for it.
  - The joke: a lantern procession of foxes winding up the hill; the bride under a red parasol; the groom hiding behind
    a gate with cold feet; the Nekomata as the band, ringing their bells; a banquet table piled with travellers' purses
    as "gifts"; and the caterer, a tanuki from the Tea Terraces next door, glaring at the basket of leaves he was paid
    in.
  - Shape: the procession route climbing the hill in tiers, the banquet under a great maple halfway up, the forgotten
    shrine on the summit, the fair's road down the far side.

## The pick

A, Round and Round (the player, 2026-12-07; picked from the concept pictures).

## Round two (2026-12-07)

The player on the first build: "looks kinda ugly and messy, might need a new concept". Why: the rows sat right on top of
each other with tall bare banks between them (shelves, not a hill), gate tunnels ran along nearly every row (red posts
everywhere), and nothing led the eye. The first concept drew everyone about three times too big, which hid it. The
player asked for three new drafts, one keeping the lost pilgrim in a cleaner hill. All three use the game's sloped
ground: the hill is the floor itself, one long walkable slope with sky round it, a few ledges, and the gates only where
they mean something. Concept pictures with two play-zoom close-ups each (the hero at her true size):
tools/zz-shrine-concepts2.html (`?save=1` writes tv/studio/concept/fox-shrine-path-concepts-2.png).

- **A: Round and Round, cleaner.** One hill you walk up; the thousand gates climb only its first, steepest slope; his
  camps sit on landings (bedroll, then fire and socks, then a hut at the top); the joke is two signs on one landing
  pointing at each other, and him walking between them all week. The Nekomata in his hat on the great gate.
- **B: The Very Real Inn.** The foxes built an inn on the hill to fool travellers. It's on stilts halfway up (its decks
  are the ledges), and it's made of leaves and it shows: half its roof is a giant leaf, a guest sleeps on a rock "bed"
  under a leaf "quilt", dinner is pine cones, the hot spring is a puddle, the sign says "definitely not foxes".
- **C: The Gate Counter.** The foxes move the thousand gates around every night; an owl counts them every morning and
  never gets 1000 (his board: 1000, 997, 1003, 1000?, 1012!?). A rolling hill of gold pampas; foxes carrying a gate
  off live; a dip where they dump the extra gates (their top beams are the ledges over it); one real tunnel; a gate
  stuck on the shrine's roof.

## Round three (2026-12-07)

The player deleted round two ("delete this and suggest new ones") and asked for a concept sheet like the Windy Canyon
one: three wide pictures, everyone at true size (tools/zz-shrine-concepts3.html, `?save=1` writes
tv/studio/concept/fox-shrine-path-concepts-3.png). Each draft a different shape:

- **A: Leaf Money.** To the foxes, leaves ARE money, so your gold for their leaves is a fair trade (the purses full of
  leaves). The Great Maple is their bank: its boughs your ledges, a vault door in its trunk, an exchange booth
  (1 gold = 1 leaf), the reserves (a leaf heap with a Nekomata asleep on it), the money falling off the tree.
- **B: Hush.** The foxes keep the Empress asleep: two hills and a sagging rope bridge, every bell in a sock, lanterns
  in nightcaps, the temple bell tucked in a quilt.
- **C: The Hill Is a Fox.** The hill is an enormous old fox dozing in the dusk: up her tail, along her back, the shrine
  on her head like a hat, down her nose and paws to the fair.

### The pick: A, Leaf Money (the player, 2026-12-07)

How it's built (fitting the world's facts):
- **No gusts:** the island has had no wind since festival night (Windy Canyon), so the money simply keeps falling off
  the tree (autumn). After the finale the wind is back: the leaves blow away east and the bank's Kitsune Miko chase them.
- **The bank's staff are the hill's own:** the Kitsune Miko (the foxes; they cheat at every stall) run it: one behind
  the exchange counter stamping leaves, others under the tree catching the falling money; a Nekomata asleep on the
  reserves. Live puppets on their own rigs, as the canyon's Kids are.
- **Shape, west to east:** the hill's foot (the great gate, the door to the Ruins); a short rise onto the bank's
  plateau (the exchange, the Great Maple with the vault door in its trunk, the reserves); four boughs climbing the tree
  (vines between them, paper lanterns under them; the foxfire rising beside the trunk, Up to ride it, onto the top
  bough); east of the tree the one gate tunnel, climbing the steep stone stair up the hill's flank to the summit
  (the only red tunnel on the map); the forgotten shrine on the summit (the Sanctum through its door) and the road
  down the far side to the Carnival.
- **Heights:** the foot 1240, the plateau 1160, the boughs 1040 / 920 / 800 / 680, the summit 700 (the "shrine on
  the top terrace" quests now check `above: 720`).

## Gaps pass (2026-12-12): front layer, footsteps, Before & after

In front of everyone: new, drawShrineFront: near maple leaves (five round-tipped lobes, a gap at the stem, never
edge-on) falling past the view, thicker by the bank's great tree, blown east when the wind is back.

Underfoot (data/maps.js `underfoot`, read by audio/listen.js groundOf): stone on the path, wood on the boughs.

## The checklist (written afterwards, 2026-12-12)

This map was remade before the recipe had its checklist. Ticked: only what was checked in the 2026-12-12 gaps pass.
Open: the recipe's other lines, not rechecked here (they may well hold; nobody has gone through them for this map).

Checked in the gaps pass
- [x] A front layer in front of the hero: looked at in the field stage at 2x, day and night; Before & after in
      tv/front-layers-before-after.jpg
- [x] Footsteps sound like what is underfoot, ledge by ledge (tests/footsteps.test.js walks every ledge and the floor)
- [x] tools/studio/mapcheck.mjs after this pass: its own test, the shared map tests and the speed check pass; life's
      quietest screen 0.269 (it was 0.244 without this pass, so no worse), under the 0.28 bar
- [ ] The map check's art findings on the painted pieces (flags tips 54 and more in the full report): not this pass's
      work, left open, and the life under the bar with them
- [x] render/shrinepath/layout.js reads every position from the map; its own test passes (tests/shrinepath.test.js)

Open (not rechecked in this pass)
- [ ] What it's for, one landmark with its own joke, one clear heart; three drafts to pick from
- [ ] Roomy: groups have air; districts by purpose, not props spaced evenly along a line
- [ ] Painted once, the softer standard: thin own-tone outlines, no blob rows, clusters with room; all new HD props
- [ ] Every sign in a lettering style
- [ ] Solid where you stand; joints where the ground changes kind painted over
- [ ] Alive: every thing has `life`; the landmark's joke acted out; the life probe at least 0.5 on every screen
- [ ] Far view: at least four painted layers, life in three, the neighbours showing
- [ ] Every state: day and night and every story state
- [ ] Lock, merge, plant, tips check; every prop looked at close at 2x, the whole map at 1x
- [ ] A play check with real keys: every ladder, every door, every NPC talked to; the review card
