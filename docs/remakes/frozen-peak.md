# Frozen Peak remake (2026-12-08)

The next old map in game order after Serpent Springs: the snowy mountain above the springs, Lv 36-38, on the way up to
the Sky Garden. Serpent Springs and Windy Canyon are the models for the process. Every rule of "The map remake recipe"
(CLAUDE.md) is a line in the checklist at the bottom. Remade from scratch (the player: "dont have to follow current
map, make a unique one like the past ones, monsters might change also after rework is done"): kept are only its level
band, its neighbours and doors, its monsters and every quest and story line that names the place.

## What the game needs from it (keep all of it working)

- **Level band:** 36-38. Yuki-onna Lv 36, Snowpuff Hare (`cloudsheep`) Lv 38. Gathering and fishing tier 4.
- **Doors (two):** `west` to Serpent Springs (its `east`, off the springs' snowy top), `east` to the Sky Garden (its
  `peak`). The way on is up: the Sky Garden door belongs at the top.
- **Monsters:** the Yuki-onna (they nap and play; they carry the island's warmth off in Snow Gems) and the Snowpuff
  Hares (they nap). Spread by the field rule. The player said the monsters may change after this remake.
- **Quests and story:**
  - Chapter story (`story.js`): "The warmth is going up Frozen Peak... or down it?": visit the peak, collect 12 Snow
    Gems from the Yuki-onna; the gems go rose-pink to Lilith. Nim: "it's snowing on Frozen Peak. In summer."
  - Yuzu's `yuzu_peak`: visit **above 460** ("the summit of Frozen Peak"), where "there is no star, only its
    reflection": the Tail Star seen in a pool at the top.
  - Chef Praline's shaved ice (Snow Gems "that never melt, even in a pan"), the tailor's winter line (Snow Gems and
    Cloud Manes), Fawnelle's notes about the Yuki-onna.
- **Fishing:** one spot (`SPOTS.peak`), tier 4, through ice: Icefish, Aurora Trout, Smelt, Glacier Pike, the Seraph.
  A quiet nook no monster walks onto.
- **Gathering:** ore (mithril, starstone; one rock only at night) and the snow peach.
- **The rest:** no NPCs; its souring spirit; lamps; region `grove`.

## The designs (three ideas on one sheet; the player picked B)

Concept page: tools/zz-peak-concepts.html (sheet tv/studio/concept/frozen-peak-concepts.png).

- A "Do Not Melt": an ice sculpture park the snow women guard.
- **B "Summer, Kept Inside" (picked).** A blizzard outside. Cut into the mountain's middle is the Yuki-onna's summer
  holiday home, kept warm with the warmth they took: a painted summer sea and sky, grass hills, a warm pond with a swim
  ring, deck chairs, a beach parasol, sunflowers turned to a gem sun on the ceiling, a snow-cone stall ("SNOW CONES
  (warm)"). Its doors: "SUMMER. KEEP DOOR SHUT." in the west, "WINTER / shut it behind you" in the east, both standing
  open. The joke: the snow women took the island's warmth for Lilith, and kept a cut for a holiday.
- C "Star Not Included": the summit as a stargazing deck.

## What was built

- **The foot:** the warm snow-tunnel road down to Serpent Springs in the west, the snow women's stickered luggage and
  "SUMMER, up (snow women only)" sign, pines, and in the east a sunk ice-fishing hollow with a hole cut in its ice (a
  ground piece of its own, so no monster walks into it).
- **The summer room** on the door ledges' level, walked straight into from both faces.
- **The blizzard faces:** five ledges up each face, mirrored, each grown out of the mountain's rock with a snow pillow
  and icicles, joined by ice ladders that alternate ends; ice lanterns on the way.
- **The summit:** a flat snow cap with the frozen mirror pool showing the Tail Star, "THE TAIL STAR (look down)", and
  a cloud step off its east end up to the Sky Garden's door.
- **Far view:** sky by height, stars and moon at night, the Sky Garden's islands bobbing overhead, far peaks with the
  springs' steam, the Candy Volcano's puff ring, near drifts and pines with spindrift.
- **Life:** gem-sun glow and motes in the room, pond steam, the ring bobbing, the parasol and sunflowers swaying and
  parting as you pass, steam off the warm snow cones, door leaves creaking, warm light spilling out of the doors, the
  blizzard (never inside the room, melting to drops at the doors), gusts and spindrift, icicle drips, the lanterns'
  flames, the Tail Star twinkling, the cloud column to the Sky Garden.

## Checks

- tests/frozenpeak.test.js: the room and what stands in it, both faces climbed ledge by ledge, every floor reachable,
  the summit and cloud step, the foot and its fishing hollow, the door rules, the doors joined both ways, what the game
  needs, the spawn rule (2.7 a screen), crowding, the lock, life on every thing, no positions in the art, the street
  hook, everything planted.
- The party-revive test now uses the new peak's floors (hero on the room floor, party on a ledge above).

## Follow-ups (not done here)

- The old painter render/peakart.js still gives landmarks.js its PEAK_KINDS; clear it out with the other old painters.
- The gathering test "ore at Tora's makes a polish likelier" fails now and then on its own (it did before this map).

## Last pass before review (2026-12-09)
- The bottom floor's plain rock under the summer room now tells the room's story: the turf's roots poking through,
  short warm veins, and the pond's leak frozen into a little icefall ending in an ice mound in the snow.
- The turf rounds off under each doorway; the hills stay above the floor line.
- Mountain rows lap upward and are drawn to their exact edges, so the tips check knows the row cuts.
- Far-view hill strips are outlined along their crests only (no thin vertical lines where strips meet).
- Ledge cracks stay out of the end that fades into the mountain (a faded crack read as a seam).
- Map check: everything passes except the studio score (far-view "bare walls", as on earlier maps) and two thin
  points the checker reads in the east door ledge's soft fade; the real pixels there are smooth.

## Gaps pass (2026-12-12): front layer, footsteps, Before & after

In front of everyone: drawPeakFront (already there).

Underfoot (data/maps.js `underfoot`, read by audio/listen.js groundOf): snow outside and on every ledge, cloud on the
clouds, grass inside the summer room (x 900-2100).

## The checklist (written afterwards, 2026-12-12)

This map was remade before the recipe had its checklist. Ticked: only what was checked in the 2026-12-12 gaps pass.
Open: the recipe's other lines, not rechecked here (they may well hold; nobody has gone through them for this map).

Checked in the gaps pass
- [x] A front layer in front of the hero: found in the code
- [x] Footsteps sound like what is underfoot, ledge by ledge (tests/footsteps.test.js walks every ledge and the floor)
- [x] Before & after: tv/before-after-peak.jpg
- [x] render/frozenpeak/layout.js reads every position from the map; its own test passes (tests/frozenpeak.test.js)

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
