# Sunny Dock, second remake (2026-12-16)

The player: "we need to do this to the first maps" (heavy polish, alive, fitting the place, words made of the place's own material), "you can freely change the layout to make it better", "need to chill on the added monsters/animals/critters". Painted by `src/render/sunnydock/`; it no longer uses `render/quay.js`.

The story: the wind stopped weeks ago, so the sailors stuck in the bay moved in, and their boats are a village now. Only the paddle ferry goes anywhere. **Red and white pinwheels always mean waiting for the wind**: they stand dead still, spin when you run by, and once Kuro's goodbye is done (`tut_farewell`, `breezeBack` in render/scene.js, `map.sdAir`) they all turn slowly, the pennants fly and the washing sways.

West to east: the gate of oars from the field on its green bank; the pier over clear water, what the sailors dropped lying on the bottom; the board of sailings (LATER, LATER, LATER, NOW); the washing boat and the garden boat with a bridge of planks between their masts; Kuro among the pinwheels; the lighthouse; the luggage (your fluff from the beach, the next honey jar for the field); the ferry. Up the masts: over the cabin roof, or the net. Up the lighthouse: its steps, or the rope. Down: the line of signal flags from the gallery to the ferry.

- Words (FIELD, LATER, NOW, SPROUT) are one mooring rope laid out in round letters, the foot of each whipped in red: `paint.js ropeWord`.
- Art pass 2026-12-16 (one soft look, no dark outlines): the whole bay redone (village, mill, isle, arch, becalmed boats, clouds, all mirrored), a planted sea floor with three dropped things instead of five, the lighthouse and its rock repainted, the bank's wet stones. The sleeping sailor (boots and a hat) is gone: the hammock is still swinging from whoever got out of it.
- Animals: four fish and whoever lives in the teapot.
- The far view: Sprout Village ahead, the beach's arch and the field's blossom tree behind, all of it upside down in the still sea.
- Tests: `tests/sunnydock.test.js`.

---

# Sunny Dock remake (2026-12-01)

The third of the "first 30 minutes" remakes from scratch (after Dawnlight Beach and the Practice Field), built to the
Manor's quality in its own style (CLAUDE.md, "The Manor is the quality bar").

## What the game needs from it (keep all of it working)

- **Doors:** `west` (from the Practice Field's `east`) and `boat`, one way to Sprout Village's `start` (the island
  is left once and for all).
- **Kuro** gives Set Sail (`tut_farewell`); its done scene `isle_farewell` has him feel a breeze, the first in weeks,
  and shrug it off.
- **The tutorial's last lessons** (`world/tutorial.js`): talk to Kuro one last time; board the boat with Up.
- **The quay** (`render/quay.js`): the water, its kerb and piles, the boat at its berth.
- It's the dock you spotted from the lookout on Dawnlight Beach.
- No monsters, no fishing, no gathering; off the world map.

## The design

- **What it's for:** the goodbye. A short, warm walk to the boat; the island's last picture.
- **Its landmark:** the ferry waiting at the quay (the Sea Biscuit's paddle steamer look: it needs no wind).
- **Its joke:** the windless isle one last time: every sailboat in the bay stuck with its sails hanging slack, so the
  paddle ferry is the only boat going anywhere; then Kuro feels the breeze as you leave.
- **The route:** in from the meadow, Kuro on the quay, along to the ferry.

## Drafts

A: the long pier (a wooden pier out over the water to the ferry). B: steps down to the quay (from the meadow down to
a small quay, a lighthouse on a rocky point). C: the becalmed bay (sailboats with slack sails along the quay, the
paddle ferry, a lighthouse at the end). The player picks.

## Built (2026-12-01): draft C

A timber quay from the door on, the sea all along it (the meadow stays on the Practice Field); the quay (`render/quay.js`) along the whole
water: three `sailboat_slack_1` (a new painted piece: a sagging sail off a drooping boom) floated as the quay's new
`{ kind: 'piece' }` boats, the paddle steamer as the ferry at 1150 with the boarding door beside it at 1040, the
lighthouse at 1268, Kuro at 860.

## Gaps pass (2026-12-12): front layer, footsteps, Before & after

In front of everyone: the quay's front water (render/quay.js drawQuayFront).

Underfoot (data/maps.js `underfoot`, read by audio/listen.js groundOf): wood all over (one ground, the dock's own).

## The checklist (written afterwards, 2026-12-12)

This map was remade before the recipe had its checklist. Ticked: only what was checked in the 2026-12-12 gaps pass.
Open: the recipe's other lines, not rechecked here (they may well hold; nobody has gone through them for this map).

Checked in the gaps pass
- [x] A front layer in front of the hero: found in the code; not looked at again in this pass
- [x] Footsteps sound like what is underfoot, ledge by ledge (tests/footsteps.test.js walks every ledge and the floor)
- [x] Before & after: tv/before-after-dock.jpg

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
