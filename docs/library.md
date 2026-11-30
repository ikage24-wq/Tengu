# The art library: props, backgrounds and effects in every theme (started 2026-11-30)

The player, 2026-11-30: "add an infinite amount of highly detailed props that I can add in later, don't stop
until all of this is done, props and backgrounds in many many many themes not just 1 theme ... and effects".

**What it is.** A library the game never loads by itself: every theme's props, backgrounds and effects, drafted
by generators (so there's always more: every seed a new one) and the best of them saved, ready for the player to
pick and add to a room later. Nothing goes into a map without the player's click (the studio's rule for every
generator). It's built on what the studio already has (docs/studio.md): the piece format and its painter
(`src/render/roompieces/made.js`), the Art tool's generators and prop families with hearts and breeding
(`tools/studio/core/grow.js`), the readability gate (`core/readable.js`), area colours (`core/palettes.js`), the
effect format and painter (`src/data/fx`, `src/render/madefx.js`) and the effects generator (`core/fxgen.js`), and
on Rig 2 (docs/rigging.md): the props toolkit (section 17) for things that move, lighting (section 19), seasons
from the game's calendar.

## Where it lives

```
src/data/library/
  index.js                    THEMES: every theme's name, pack, mood, key colours, status (no imports: the game
                              never loads the library; the studio loads a theme's folder when it's browsed)
  <theme>/
    index.js                  export default { id, name, pack, palette: { <ramp>: [5 colours, lit .. deep] },
                              items: { props: [...], backgrounds: [...], fx: [...] } } (the items imported from
                              its folders); a theme counts as built once this file exists (sessions never edit
                              ../index.js, which many share; the coordinator updates its `built` flags)
    props/<id>.js             a piece in the studio's piece format (docs/studio.md "Art"), plus library fields
    backgrounds/<id>.js       a background set (below)
    fx/<id>.js                an effect in the studio's effect format (docs/studio.md "Effects"), plus library
                              fields
    gen.js                    the theme's generators: prop families and background layers drafted from a seed
                              (endless variants), each a pure function of its seed (rngOf from core/gen.js style;
                              never Math.random)
```

**A library prop** = the piece format (`{ id, name, cat, rests, layer, mount, hint, main, accent, light, contact,
glow, shapes }`) plus: `theme`, `tags` (e.g. `['furniture', 'kitchen', 'wood']`), `season` (`all`, or a season
with `variantOf` the all-year piece), `time` (optional: `night` for things lit at night), `size` `[w, h]` (game
px), `moves` (optional, for Rig 2's props toolkit: `{ kind: 'sway' | 'pendulum' | 'hinge' | 'bend' | 'turn' |
'flicker' | 'breakable' | 'rope' | 'cloth' | 'water', ... }` and its settings), `detail` (how many shapes: highly
detailed means 10-40 shapes with textures, shading, rim, gloss and cast shadows, still readable at the game's
size), `seed` and `family` (when drafted by a generator).

**A background set** = `{ id, name, theme, tags, sky: { stops by hour: dawn, day, golden, dusk, night }, layers:
[{ id, depth (0 sky .. 1 play), scroll (sky 0.1, high clouds 0.2, low clouds 0.3, hills 0.5, forest 0.7), shapes
(piece-format shapes, tiling across `w`), haze (toward the sky's colour with depth), y, w }], fog: [{ between,
colour, alpha }], foreground: [{ shapes, scroll > 1, dark silhouettes framing the play }], lights: { by hour },
season variants }`. Far layers paler, lower in contrast and simpler; the most detail in the middle and near;
foreground silhouettes dark; the sky stretched tall enough for any camera height.

**A library effect** = the effect format (`{ id, name, dur, layers: [...] }`) plus `theme`, `tags`, `cat`
(`impact`, `magic`, `slash`, `projectile`, `status`, `buff`, `debuff`, `heal`, `shield`, `pickup`, `feedback`,
`portal`, `summon`, `ambient`, `weather`), `element`, `size` (`tap`, `hit`, `big`), `loop` (ambient and status
effects loop).

## The quality bar (every item)

- the player's art rules: cute, never gross (no eye-like spots, no clusters of little dots, no realistic bugs,
  sparkles not specks); soft ink in each shape's own deeper colour with a touch of plum, never near-black; shapes
  round and friendly; silhouettes first;
- readable at the game's size (the readability gate: never tiny, stringy, wiry, flat, a plain lump, or melting
  into its wall);
- one key light from the upper left (docs/rigging.md section 19), hue-shifted shading (cool shadows, warm lights),
  rim light where it helps;
- each theme's own palette (made with the Colours tool's area colours), checked to tell its ramps apart;
- variety without stamping: no two saved props in a theme the same shape with a new colour (colour variations come
  free from the piece's settings), families with real differences;
- seasons: anything outdoors that would change (leaves, snow on roofs, flowers) gets its spring, summer, autumn and
  winter look; things lit at night have their night look;
- interactive where it fits (a bench to sit on, a vine to climb, a pot that breaks, a door, a gathering spot),
  marked with `moves` and `tags`;
- costs the game nothing until added: pieces paint once into the game's cached pictures (the speed rules).

## Themes

Packs of themes (each pack one session's work; each theme: its palette, 40+ saved props across its categories
with seasonal and night variants, 3+ background sets with day/dusk/night, its ambient effects and a themed set of
effects, its generators, and an art-bible sheet):

1. **Nature greens:** meadow, flower fields, enchanted forest, mushroom forest, bamboo grove, cherry blossom
   hills, autumn woods, jungle, swamp and bog, fairy glade.
2. **Dry, hot and high:** desert dunes, oasis, red canyon and mesa, savanna, volcano and lava fields, hot springs,
   alpine mountains, rocky highlands, badlands of bones (cute fossils).
3. **Cold, sky and night:** snowfields, ice caves, glacier, aurora tundra, sky islands, cloud kingdom, starry
   observatory hill, the moon, celestial palace.
4. **Water and coast:** tropical beach, coral reef, kelp forest, deep sea, sunken ship, harbour and docks, pirate
   cove, lighthouse cliffs, lake and river, waterfall gorge, rainy marsh.
5. **Underground and ancient:** caves, crystal caverns, mines and rails, ancient temple ruins, sky ruins, desert
   pyramid, catacombs (cute), dungeon halls, forgotten library vault.
6. **Towns and homes:** cozy village, market street, inn and tavern, farm and barn, orchard, garden and
   greenhouse, bakery, café, flower shop, toy shop, bedroom, nursery, kitchen, bathhouse, laundry yard, school
   room.
7. **Castles and magic halls:** royal castle, throne room, knights' barracks, magic academy, wizard tower,
   alchemy lab, grand library, museum and gallery, opera house and theatre, ballroom.
8. **Whimsy:** candy land, cake and cookie town, toy box world, circus and carnival, music land, dreamscape,
   mirror world, paper and storybook world, balloon sky fair, bubble bath world.
9. **Eastern and festivals:** shrine and torii path, pagoda palace, tea terraces, koi garden, lantern festival,
   summer fireworks night, harvest festival, winter holidays, spooky festival (cute ghosts and pumpkins), spring
   blossom festival, new year market.
10. **Tech, steam and far worlds:** clockwork tower, workshop and factory, airship deck, train station and
    trains, steampunk city, space station, alien garden, neon arcade city, crystal tech lab, robot junkyard
    (cute).
11. **Haunted and dark (cute):** haunted manor, ghost town, spooky forest, witch's cottage, graveyard garden,
    shadow realm, cursed carnival.

Added the same day (the player: "a human city, fun city, mini city, etc, cute fun themes, a lot a lot more ... it
doesnt only have to be fantasy, it can be everything, future, space, cartoony, anime, movies, current time ... my
game is a bit goofy and funny it has no set time"). Eras and styles can mix freely in any theme (a retro road sign
in a desert, a vending machine at a hot spring):

12. **City life:** downtown city, fun city, mini city, suburbs, city rooftops at night, subway station, airport,
    construction site, cosy office, shopping mall and food court, convenience store and supermarket, apartment
    block.
13. **Fun places:** theme park, water park, zoo, aquarium, bowling alley, roller rink and disco, skate park,
    seaside boardwalk and pier, mini golf, summer camp, county fair, playground.
14. **Food and treats:** diner and drive-in, ramen shop, sushi bar, pizza place, ice cream parlour, bubble tea
    shop, donut shop, food truck park, candy factory, chocolate factory, farmers market, tea party garden.
15. **Times past and future:** dinosaur park, stone age village, Viking village, ancient Greece and Rome,
    medieval fair, cowboy town, 1920s jazz club, 80s retro, 90s bedroom, future city, overgrown future.
16. **Screens, stages and styles:** retro 8-bit world, comic-book city, superhero rooftops, idol concert stage,
    karaoke box, anime school, movie studio backlot, puppet theatre, claymation world, detective city (cute
    noir), magical girl sky.
17. **Space and sci-fi:** Mars colony, moon base, spaceship interior, alien planet, robot city, time machine lab,
    underwater bubble city, Atlantis, floating sky city.
18. **Tiny and giant worlds:** giant's kitchen, bug's-eye garden (no realistic bugs), dollhouse, inside a
    computer, world in a jar, desk adventure, inside a music box, toy train table.
19. **Everyday places:** gym and dojo, art studio, music studio, clinic, fire station, police station, post
    office, pet shop and vet, hair salon, laundromat, train journey, campsite.
20. **Around the world:** canal city, café boulevard, white seaside town, night market, spice bazaar, fiesta
    plaza, fjord village, chalet village, luau beach, arctic research station, safari camp, electric shopping
    street. Places from around the world are drawn with care and respect, from their real architecture,
    crafts and colours, never stereotypes or jokes about people.
21. **Sports and hobbies:** sports stadium, tennis and badminton club, ski resort, surf beach, kart racetrack,
    golf course, fishing lake, garden allotment.

## Effects (beside each theme's own)

- **Combat:** slashes and trails for every weapon (sword, dagger, spear, axe, hammer, staff, bow, guns, fists,
  claws, bites), projectile flights and impacts, hits by size (tap, hit, big), crits, blocks, misses, knockback
  puffs, landing dust, dash streaks.
- **Magic by element:** fire, ice, water, wind, earth, thunder, nature, holy, shadow, stars, candy, music, dream,
  time, metal, poison (cute, never sickly), each as a cast, a projectile, a burst, a ring, a rise, a field, an
  aura, a beam.
- **Status and buffs:** heal, regen, shield, power up, speed up, defence up, the debuffs (slow, weaken, burn,
  freeze, wet, poisoned, stunned stars, sleep, confused swirl, charmed hearts, silenced, cursed), cleanse.
- **Feedback and pickups:** coins, items, rare item, level up, skill learned, quest accepted and complete,
  achievement, teleport, portal open and close, summon, respawn, save point, gathering sparkles, fishing splash.
- **Ambient and weather** (shared and per theme): rain (light, heavy, storm with lightning), snow, sleet, hail
  (cute), wind streaks, fog wisps, mist, petals, leaves, seeds, fireflies, spores, embers, ash, bubbles, dust motes
  in sunbeams, sand drift, steam, smoke, sparkles, stardust, aurora ribbons, waterfall spray, ripples, falling
  stars.

## Order of work

1. The library's folder, theme list and checks (this guide, `src/data/library/index.js`, `tests/library.test.js`).
2. The studio's Library tool: browse by theme, category, tags, season and time of day; preview on a test room;
   draft more from a theme's generators; *Add to game* copies an item into `src/data/pieces` or `src/data/fx`
   (the studio's own writers); art-bible sheets per theme.
3. The packs and the effects, in parallel sessions, each owning its theme folders.

## Status (2026-11-30, at the player's 40-minute limit, 20:01)

The player ended the day's themes with the sessions then running ("we can end themes with these running now");
the rest wait for a later day (the running sessions were then stopped at the player's word). Done:
- **The studio's Library tool** (browse, filters, preview, draft more, Add to game, art bibles) and the checks.
- **Shared effects** (`_effects/`): 341 in every element and kind (combat, magic by element and form, status,
  feedback, ambient), 22 new painter kinds in render/madefx.js (additions only) and the Effects tool showing them.
- **38 of 219 themes built**, about 2,860 props (with their season and night looks), 116 background sets (dawn,
  day, dusk, night, and seasons), 250 theme effects: greens all 10 (meadow, flower fields, enchanted forest,
  mushroom forest, bamboo grove, cherry hills, autumn woods, jungle, swamp, fairy glade); dry 8 of 9 (desert,
  oasis, canyon, savanna, volcano, hot springs, alpine, highlands); cold 2 (snowfields, ice caves); water 3 (beach,
  coral reef, kelp forest); towns 1 (village); whimsy 2 (candy land, cake town); city 3 (downtown, fun city, mini city);
  fun 4 (theme park, water park, zoo, aquarium); food 5 (diner, ramen shop, sushi bar, pizza place, ice cream).
- Each pack's hand-over note (what's done, its tools, what's left) is in the coordinator's side-session notes.

Left (the next sessions pick up from here):
- The rest of the started packs (dry: fossil badlands, left half-made; cold 7, water 8, towns 15, whimsy 8, city 9, fun 8, food 7)
  and the packs not started: under, castles, eastern, tech, haunted, eras, media, scifi, scale, daily, travel,
  sports.
- (Checked 2026-11-30 after the stop: the Library tool already paints every theme in its own colours and
  copies them into the game's palette on Add to game; all 38 themes' colours are found, none falls back to brown.
  The greens session's worry came from its own sheet page.)
- Sheet-review fixes: many ambient and weather effects are too faint or read as specks (fewer, bigger, soft
  glows: sparkles, not specks); some backgrounds have a flat middle band or plain zigzag hills; dry's saved sets
  repeat near-identical looks (alpine's chalet three times, savanna's acacias); small looks (savanna's clay spire,
  volcano's lava fall, alpine's larch, greens' banana leaves and giant chanterelle). Greens fixed its winter trees
  (snow caps, not a grey cloud), specks and flat bands, but its sheets weren't repainted yet.
- The shared effects film shows the bursts and rise pillars from before their fix (a quick re-record).
