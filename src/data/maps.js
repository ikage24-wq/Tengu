// World maps. Coordinates are in world pixels; y grows downward.
//
//   groundY    top of the floor that runs the full width
//   platforms  one-way ledges {x, y, w}; y is the top surface. A jump reaches about 100px.
//   ropes      climbable {x, top, bottom}; taller ledges always have one
//   portals    {id, x, y, to, toPortal}; press Up to use. `hidden` portals are spawn points only.
//   npcs       {id, x}; they stand on the ground
//   spawns     {mob, x, y}; y is the surface the monster patrols (flyers hover above it)
//   town       the town you respawn in after dying here
//   world      where the map sits on the world map (in its 400x240 frame)
//   job        towns that are a job's home, where its instructor lives
//   plaza      in towns, where the fountain stands

import { SWEETHEARTS } from './sweethearts.js';
import { climb, lay, settleSpots, clearArrivals } from './climb.js';
// (layouts edited in Tengu Studio, laid over the maps last: data/layouts/)
import { LAYOUTS } from './layouts/index.js';
import { STUDIO_MAPS } from './studio/maps.js';
import { MOBS } from './mobs.js';
import { SPOTS } from './fishing.js';
import { SPOT, NODES } from './gathering.js';
// (each map's data lives in its own file in data/maps/, put together here in the same order)
import sprout from './maps/sprout.js';
import meadow1 from './maps/meadow1.js';
import meadow2 from './maps/meadow2.js';
import harbor from './maps/harbor.js';
import woods from './maps/woods.js';
import ruins from './maps/ruins.js';
import cave from './maps/cave.js';
import sky from './maps/sky.js';
import bossroom from './maps/bossroom.js';
import canyon from './maps/canyon.js';
import crag from './maps/crag.js';
import grove from './maps/grove.js';
import lagoon from './maps/lagoon.js';
import voyages from './maps/voyages.js';
import coinbridge from './maps/coinbridge.js';
import coin_inn from './maps/coin_inn.js';
import pr_flat from './maps/pr_flat.js';
import pr_sea from './maps/pr_sea.js';
import royal_bed from './maps/royal_bed.js';
import dawnbeach from './maps/dawnbeach.js';
import trainfield from './maps/trainfield.js';
import dock from './maps/dock.js';
import hollow_gate from './maps/hollow_gate.js';
import hollow1 from './maps/hollow1.js';
import hollow2 from './maps/hollow2.js';
import hollow3 from './maps/hollow3.js';
import hollow4 from './maps/hollow4.js';
import hollow5 from './maps/hollow5.js';
import hollow6 from './maps/hollow6.js';
import manor_gate from './maps/manor_gate.js';
import manor1 from './maps/manor1.js';
import manor2 from './maps/manor2.js';
import manor3 from './maps/manor3.js';
import manor4 from './maps/manor4.js';
import manor5 from './maps/manor5.js';
import manor6 from './maps/manor6.js';
import tidepool_pier from './maps/tidepool_pier.js';
import aquarium1 from './maps/aquarium1.js';
import aquarium2 from './maps/aquarium2.js';
import aquarium3 from './maps/aquarium3.js';
import aquarium4 from './maps/aquarium4.js';
import aquarium5 from './maps/aquarium5.js';
import aquarium6 from './maps/aquarium6.js';
import carnival_gate from './maps/carnival_gate.js';
import carnival1 from './maps/carnival1.js';
import carnival2 from './maps/carnival2.js';
import carnival3 from './maps/carnival3.js';
import carnival4 from './maps/carnival4.js';
import carnival5 from './maps/carnival5.js';
import carnival6 from './maps/carnival6.js';
import observatory_steps from './maps/observatory_steps.js';
import observatory1 from './maps/observatory1.js';
import observatory2 from './maps/observatory2.js';
import observatory3 from './maps/observatory3.js';
import observatory4 from './maps/observatory4.js';
import observatory5 from './maps/observatory5.js';
import observatory6 from './maps/observatory6.js';
import sugar_trail from './maps/sugar_trail.js';
import volcano1 from './maps/volcano1.js';
import volcano2 from './maps/volcano2.js';
import volcano3 from './maps/volcano3.js';
import volcano4 from './maps/volcano4.js';
import volcano5 from './maps/volcano5.js';
import volcano6 from './maps/volcano6.js';
import theatre_row from './maps/theatre_row.js';
import theatre1 from './maps/theatre1.js';
import theatre2 from './maps/theatre2.js';
import theatre3 from './maps/theatre3.js';
import theatre4 from './maps/theatre4.js';
import theatre5 from './maps/theatre5.js';
import theatre6 from './maps/theatre6.js';
import cloudcatch_pier from './maps/cloudcatch_pier.js';
import skywhale1 from './maps/skywhale1.js';
import skywhale2 from './maps/skywhale2.js';
import skywhale3 from './maps/skywhale3.js';
import skywhale4 from './maps/skywhale4.js';
import skywhale5 from './maps/skywhale5.js';
import skywhale6 from './maps/skywhale6.js';
import glade from './maps/glade.js';
import tea from './maps/tea.js';
import shrine from './maps/shrine.js';
import ridge from './maps/ridge.js';
import springs from './maps/springs.js';
import peak from './maps/peak.js';
import starfall from './maps/starfall.js';
import bower from './maps/bower.js';
import sanctum from './maps/sanctum.js';
import grotto from './maps/grotto.js';
import terrace from './maps/terrace.js';
import nightthrone from './maps/nightthrone.js';
import dawnpalace from './maps/dawnpalace.js';
import { G } from './maps/kit.js';


// An underground zone's look (a cellar, root tunnels, a crypt): earth or stone all round instead
// of sky, lit by its own glow: no sun, moon, stars, clouds or rainbow, no butterflies, birds or
// bunnies (fireflies and spores instead), no weather and no light rays from above.
const underground = (look) => ({ skyline: 'roots', shrooms: ['#7fe6d6', '#ffb0d0', '#ffd68a'], painted: null, face: null, stars: false, shooting: false, rainbow: 0, critters: ['firefly'], drift: 'spore', light: 'cave', underground: true, ...look });

export const MAPS = {
  sprout,
  meadow1,
  meadow2,
  harbor,
  woods,
  ruins,
  cave,
  sky,
  bossroom,
};

// ---------- The warrior and mage homes, and the canyon road up to the warriors ----------

Object.assign(MAPS, {
  canyon,
  crag,
  grove,
});

// ---------- Lantern Lagoon: the fishing town you sail to from Pastel Harbor ----------
// Off the world map, across the sea: you get there on Captain Bobbin's little paddle steamer, the
// Sea Biscuit (world/voyage.js), which runs on steam, not wind, so it still sails. A cozy island
// village with no monsters at all, only fishing. Left to right and low to high: Shell Cove, a
// sandy beach where the steamer moors in the surf, with rock pools to fish; stairs up to the Stilt
// Village, a lantern-strung boardwalk over the turquoise lagoon (the water and the stilts show
// beneath its planks: render/lagoon.js), with Mister Brine's tackle shop, Lantern Square and
// Nori's derby board, a bridge and net lofts overhead, and the twins' noodle stall; then a ladder
// up the cliff to Lighthouse Point, where Granny Kelp keeps the light (its gallery you can climb)
// and the deep water off the point holds the biggest fish.
Object.assign(MAPS, {
  lagoon,
  ...voyages,
});

// ---------- Coinbridge, the canal trading town (render/coinbridge.js) ----------
// Down the road from Sprout Village's Gate Lane, a merchant port climbing a hillside in four
// terraces joined by grand stairs, a canal with an arched bridge on the docks and the market.
// Bottom to top: the Canal Docks (the town gate, the crane, crates, a moored gondola), the Market
// Canals (the domed Auction House and Madame Ledger, the stalls where players set up shop), the
// Lantern Terraces (the Gilded Kettle inn, the stove and the bench), and Guild Heights (the
// Adventurers' Guild with Guildmaster Halvard, Penny's Trade Hall office, the bell tower). No
// monsters anywhere.
Object.assign(MAPS, {
  coinbridge,
  coin_inn,
});
// The road down to Coinbridge leaves Sprout Village's Gate Lane, past the farmhouse.
MAPS.sprout.portals.push({ id: 'coin', x: 900, y: 840, to: 'coinbridge', toPortal: 'west', label: 'Coinbridge', labelAt: 130, way: true, signed: true, wipe: ['#ffd9a8', '#fff6e4'] });
// The path up the hill at the village's west end, to the Mochi palace and the Queen's Bedchamber.
MAPS.sprout.portals.push({ id: 'palace', x: 120, y: 880, to: 'royal_bed', toPortal: 'door', label: "Queen's Palace", style: 'mochi', labelAt: 162, way: true, signed: true, wipe: ['#c8b8ff', '#f6c8e6'] });
// The lane to the Mochi Market and your own Mochi Garden beyond it (world/market.js), at the east
// end of Windmill Square.
MAPS.sprout.portals.push({ id: 'garden', x: 3780, y: 682, to: 'mochi_market', toPortal: 'sprout', label: 'Mochi Market', style: 'mochi', labelAt: 162, way: true, signed: true, wipe: ['#ffc8d8', '#fff4ec'] });

// The prologue's two rooms (render/prologue.js), off every road: a story scene cuts to them
// (world/cast.js sets). Hayate's flat in the human world at 2 a.m., and the Queen's Bedchamber on
// the hill above Sprout Village, where she woke up a queen.
Object.assign(MAPS, {
  pr_flat,
  pr_sea,
  royal_bed,
});

// Towns in world-map order, for fast travel.
export const TOWNS = ['sprout', 'harbor', 'crag', 'grove'];

// ---------- Dawnlight Isle: the tutorial island (world/tutorial.js walks you through it) ----------
// Three small maps, west to east: the beach you wake up on (ledges to jump to and a rope to
// climb), the practice field (a few harmless Honeypaws), and the dock with the boat to Sprout
// Village. Kuro, a young tengu, waits on each to show you the next thing. None of it is on the
// world map: the island is off the coast.
Object.assign(MAPS, {
  dawnbeach,
  trainfield,
  dock,
});

export function getMap(id) {
  return MAPS[id] ?? MAPS.sprout;
}

// ---------- Rootwood Hollow: the gate off Windy Canyon, and the dungeon's six rooms ----------
//
// Dungeon rooms (`dungeon` set) hold exactly the monsters listed (no copies, no respawns).
// Monsters sharing a `pack` fight together. A `sealed` portal opens once the room is cleared:
// every monster down and the room's `task` done. `objects` are things to use with Up:
// glowcaps to light, and cages to open.
//
// Each room has an idea of its own (world/dungeon.js runs them):
//   dark       the room is pitch black but for the group and the glowcaps they light
//   bouncers   giant bounce mushrooms that launch whoever steps on them up to the high ledges
//   rootfall   roots drop from the low ceiling during fights (step out of their shadows)
//   pillars    stone pillars a charging boss smashes into (and is dazed by)
//   flood      sap surges over the floor now and then: get up on a ledge

const pack = (id, x, ...mobs) => mobs.map((mob, i) => ({ mob, x: x + (i - (mobs.length - 1) / 2) * 34, y: G, pack: id }));

MAPS.canyon.portals.push({ id: 'hollow', x: 2760, y: 1000, to: 'hollow_gate', toPortal: 'south', label: 'Rootwood Hollow', way: true, signed: true, wipe: ['#9a6a9a', '#ffd0a4'], art: { kind: 'cave', light: '#9fe8d8' } });

Object.assign(MAPS, {
  hollow_gate,
  hollow1,
  hollow2,
  hollow3,
  hollow4,
  hollow5,
  hollow6,
});


// ---------- Moonlit Manor (the levels 15-20 group dungeon, docs/design/moonlit-manor.md) ----------
//
// Each room has an idea of its own (world/manor.js runs them), and no two share a shape:
//   fountains   garden fountains spout on a beat and throw whoever stands in the basin up high
//   puzzle      the gallery's portraits turn; set all four to the family crest (`crest` shows it)
//   chandelier  the ballroom's middle, where its chandelier hangs (the Mirror Twins' fight mirrors across it)
//   storms      page storms blow through one floor of the library at a time
//   chase       the hallway's tea trolley rolls after the group; `doors` bar the way until their
//               levers are pulled

Object.assign(MAPS, {
  manor_gate,
  manor1,
  manor2,
  manor3,
  manor4,
  manor5,
  manor6,
});

// ---------- Sunken Aquarium Palace (the levels 20-25 group dungeon, docs/design/aquarium-palace.md) ----------
//
// A dive: every room deeper and darker than the last. Each has an idea of its own (world/aquarium.js
// runs them):
//   updrafts (kind 'bubbles')  bubble lifts: press Up in one to rise
//   currents   [{ x1, x2, y, dir, every, last }]: a floor's water flows one way for `last` seconds
//              every `every` seconds, carrying whoever is on it
//   clams      objects of kind 'clam' with a `mark`: the bell rings an order; open them in it
//   burrows    [x, x]: the moray sisters' holes in the grotto walls
//   flood      (as in the Hollow) the tide surging up the abyss: `color: 'sea'` draws it as water


Object.assign(MAPS, {
  tidepool_pier,
  aquarium1,
  aquarium2,
  aquarium3,
  aquarium4,
  aquarium5,
  aquarium6,
});

// ---------- Clockwork Carnival (the levels 25-30 group dungeon, docs/design/clockwork-carnival.md) ----------
//
// A loop round the rides. Each room has an idea of its own (world/carnival.js runs them):
//   drifting ledges  the carousel horses, riding back and forth
//   springs (kind 'spring')  the Funhouse's springboards
//   coaster    { every, speed, damage }: the coaster runs the ground track, one way then the other
//   conveyors  [{ x1, x2, y, dir }]: belts that carry whoever stands on them
//   trapezes   [x]: where Leonie swings above the ring (drawn)


Object.assign(MAPS, {
  carnival_gate,
  carnival1,
  carnival2,
  carnival3,
  carnival4,
  carnival5,
  carnival6,
});

// ---------- Star Observatory (the levels 30-35 group dungeon, docs/design/star-observatory.md) ----------
//
// A climb up the tower, floor by floor. Each room has an idea of its own (world/observatory.js):
//   meteors        { every, damage }: meteor showers on whoever's floors
//   constellation  [[a, b], ...]: which star lamps are joined (using one flips it and its neighbours)
//   lowGravity     0..1: how much lighter everyone falls in the air
//   eclipse        the hall split into a sunlit and a shadowed half (the Eclipse Twins' fight)

Object.assign(MAPS, {
  observatory_steps,
  observatory1,
  observatory2,
  observatory3,
  observatory4,
  observatory5,
  observatory6,
});

// ---------- Candy Volcano (the levels 35-40 group dungeon, docs/design/candy-volcano.md) ----------
//
// Down a candy valley and the mines beneath it, then up the cone. Each room has an idea of its own
// (world/volcano.js runs them):
//   sticky     [{ x1, x2, y }]: sticky taffy that halves your pace
//   hotFloor   [[x1, x2]]: hot caramel on the ground floor there that burns
//   dispensers objects of kind 'dispenser' with a `colour`: the kitchen's recipe puzzle
//   lateFlood  the crater's caramel (its `flood`) only rises once the queen calls it

Object.assign(MAPS, {
  sugar_trail,
  volcano1,
  volcano2,
  volcano3,
  volcano4,
  volcano5,
  volcano6,
});

// ---------- The Dream Theatre (levels 40-45, docs/design/dream-theatre.md) ----------
//
// A theatre floating on a cloud off the Sky Garden: the lobby, then a stage whose set changes act by
// act, then backstage, then the final curtain. Each room has an idea of its own (world/theatre.js):
//   spotlights [{ x, span, period }]: beams sweeping the floor; a monster caught in one takes more
//   rocking    { period, push }: the ship's deck rolls, sliding everyone on the floor one way then back
//   cannons    { every, damage }: cannon fire on marked spots round the group
//   cue lamps  objects of kind 'cue' with a `colour`: the forest act's sequence puzzle
//   mast       on a ledge: a lantern hangs there and swings with the deck's roll

Object.assign(MAPS, {
  theatre_row,
  theatre1,
  theatre2,
  theatre3,
  theatre4,
  theatre5,
  theatre6,
});
// ---------- The Sky Whale's Back (levels 45-50, docs/design/sky-whale.md) ----------
//
// A town on a giant whale swimming through the sky, crossed from tail to brow. Each room has an idea
// of its own (world/skywhale.js):
//   tailflip  { every, push }: the tail flips; after a warning everyone on the ground floor slides
//   gusts     { every, dur, push }: the wind shoves everyone one way for a few seconds
//   geysers   [{ x, w, every, up }]: blowholes erupting on a beat, throwing you `up` px high
//   breath    { period, pull }: the lungs breathe in (a pull to the middle) and out (a push outward)
//   moorings and air-blooms: objects of kind 'mooring' and 'airbloom' (blooms open on the breath out)

Object.assign(MAPS, {
  cloudcatch_pier,
  skywhale1,
  skywhale2,
  skywhale3,
  skywhale4,
  skywhale5,
  skywhale6,
});

// (the Sky Garden's own way to Theatre Row is in its entry since its remake, 2026-12-11)

// ---------- The far regions (levels 19-50) ----------
//
// Off the ring road: the Whispering Glade past Mossy Woods, the Fox Shrine Path past the Twilight
// Ruins, Moonlit Ridge above Ember Crag, and the climb from the Crystal Cave through Serpent
// Springs and Frozen Peak to the Sky Garden, with Starfall Heights over its top.

// `n` monsters evenly along a surface from x1 to x2 at height y, taking turns from `mobs`.
const along = (y, x1, x2, n, ...mobs) => Array.from({ length: n }, (_, i) => ({ mob: mobs[i % mobs.length], x: Math.round(x1 + ((i + 0.5) / n) * (x2 - x1)), y }));

// The tunnel to the springs leaves from Mirror Two's ledge, up the cave's east wall (its warm air the draught).
MAPS.cave.portals.push({ id: 'springs', x: 2540, y: 1080, to: 'springs', toPortal: 'west', label: 'Serpent Springs', way: true, signed: true, wipe: ['#3c6c78', '#fff2dc'], art: { kind: 'tunnel', light: '#ffe2c0' } });

Object.assign(MAPS, {
  glade,
  tea,
  shrine,
  ridge,
  springs,
  peak,
  starfall,
});

Object.assign(MAPS, {
  bower,
  sanctum,
  grotto,
  terrace,
});

MAPS.nightthrone = nightthrone;
// (In the Crystal Cave its door is where Prismaris's sunbeam ends: render/crystalcave/.)
MAPS.cave.portals.push({ id: 'nightthrone', x: 1540, y: 1900, to: 'nightthrone', toPortal: 'west', label: 'The Dark Throne', way: true, signed: true, wipe: ['#1a1440', '#fff0c0'], art: { kind: 'darkthrone', light: '#fff0c0' } });
// (Who waits there, for a quest's "where to go": core/quests.js mobPlaces.)
MAPS.nightthrone.trialBoss = 'nightking';

MAPS.dawnpalace = dawnpalace;
MAPS.dawnpalace.trialBoss = 'alarm';
// (Always dawn there, and never rain: its own light, whatever the clock.)
MAPS.dawnpalace.ownLight = true;
MAPS.sprout.portals.push({ id: 'dawnpalace', x: 380, y: 880, to: 'dawnpalace', toPortal: 'west', label: 'Palace Lawn', labelAt: 196, way: true, signed: true, wipe: ['#ffb0c8', '#ffe0a8'] });

// Lilith's grotto behind the waterfall keeps its own rose-lit dusk, day or night.
MAPS.grotto.ownLight = true;
// (backstage in the Glade: the door in the stage tree's roots, behind the leaf curtains)
MAPS.glade.portals.push({ id: 'bower', x: 2280, y: 920, to: 'bower', toPortal: 'west', label: "Sylvana's Bower", labelAt: 66, way: true, signed: true, wipe: ['#d8f0d8', '#fff8f0'], art: { kind: 'backstage', light: '#fff0d8' } });
// The way to the Clockwork Carnival (its rooms are with the dungeons above).
// (Serpent Springs' own door to the Sugar Trail is with its map above.)
MAPS.shrine.portals.push({ id: 'carnival', x: 3350, y: 700, to: 'carnival_gate', toPortal: 'west', label: 'Clockwork Carnival', way: true, signed: true, wipe: ['#e8786a', '#ffe8c8'], art: { kind: 'road', light: '#ffd8a0' } });
// (the Fox Shrine's own doorway on the summit, sealed with a fox charm until the story gets there)
MAPS.shrine.portals.push({ id: 'sanctum', x: 3010, y: 700, to: 'sanctum', toPortal: 'west', label: "Tamamo's Sanctum", mouth: 29, labelAt: 150, art: { kind: 'shrine', light: '#b8d8ff' } });
// (Serpent Springs: the grotto is through the rose arch behind the waterfall, with its map above.)
// (Twinkle, the fallen star, stands in the moon's hatch on Starfall Heights, as its temporary bulb: with its map above.)

// The queens roam their regions as field bosses (from the start: the story is optional), back
// every ten minutes or so after they fall.
MAPS.glade.spawns.push({ mob: 'sylvana', x: 2100, y: 920, respawn: 600 });
MAPS.shrine.spawns.push({ mob: 'tamamo', x: 1500, y: 1160, respawn: 600 });
// (Lilith on her own rose ledge up the cliff, off the main ways through.)
MAPS.springs.spawns.push({ mob: 'lilith', x: 2250, y: 1080, respawn: 600 });
// (Madame Ophidia, the Lamia clan's head, holds the Grand Bath on the roof: her staff's field boss.)
MAPS.springs.spawns.push({ mob: 'ophidia', x: 950, y: 760, respawn: 600 });
// (Lady Fubuki owns the summer room on Frozen Peak, the field boss of the Peak: while the room is shut (`peak.shut`) she
// lounges in it, out of reach, and her field spawn waits for the quest that opens it: { mob: 'fubuki', x: 1660, y: 1640,
// respawn: 600, x1: 980, x2: 2020 }, never in the warm pond, 1270..1530)
// (Selene walks the workshop floor under the moon in for repairs, east of the jacks.)
MAPS.starfall.spawns.push({ mob: 'selene', x: 2300, y: 2000, respawn: 600 });
// (Nimbelle, the bottle's rain cloud, sulks on the Sky Garden's cloud floor under her umbrella, well clear of both doors:
// her fight wants a flat floor about 1100 px wide.)
MAPS.sky.spawns.push({ mob: 'nimbelle', x: 1200, y: 1580, respawn: 600, x1: 700, x2: 1900 });

// (No homestones: the shortcut-home stones at the big hunting maps' far ends were removed 2026-12-02, the player:
// "just remove this portal mechanic". tests/routes.test.js keeps them out.)

// Maps that spawn by the field rule from their own floors (`spawnRule`, data/climb.js lay()): their monsters are
// spread over whatever floors they have now, clear of every way in, gathering spot, fishing spot, bounce spring and
// the ground's low pools.
for (const m of Object.values(MAPS)) {
  const R = m.spawnRule;
  if (!R) continue;
  const quiet = [
    ...m.portals.filter((p) => !p.hidden).map((p) => [p.x, p.y ?? m.groundY, 160]),
    ...(m.nodes ?? []).map((n) => [n.x, n.y, 120]),
    ...(SPOTS[m.id] ?? []).flatMap((f) => [[f.x, f.y, 300], [f.x, m.groundY, 300]]),
    ...(m.springs ?? []).map((s) => [s.x, s.y, 60]),
    ...(m.terrain ?? []).filter(([, y]) => y > m.groundY).map(([x, y]) => [x, y, 400]),
    // (`quiet` of its own: places on the map no monster should stand, like the Fox Shrine Path's foxfire)
    ...(R.quiet ?? []),
  ];
  // (`noSpawn`: a ledge no monster belongs on, like the moon gate's lintel)
  // (a ledge only the painter uses, `walk: false`, holds nobody; one whose top follows a line, `pts`, lends its flat
  // stretches, so nobody starts inside the hill it runs over)
  const ledges = m.platforms
    .filter((p) => !p.drift && !p.thick && !p.noSpawn && p.art !== 'lip' && p.walk !== false)
    .flatMap((p) => (p.pts ? p.pts.slice(1).flatMap(([x, y], i) => (y === p.pts[i][1] && x > p.pts[i][0] ? [{ ...p, pts: undefined, x: p.pts[i][0], y, w: x - p.pts[i][0] }] : [])) : [p]));
  // (a field boss placed by hand, a queen's rematch, keeps its own spot)
  const bosses = (m.spawns ?? []).filter((s) => s.respawn);
  let laid = lay({ width: m.width, ground: m.groundY, by: 'y', terrain: m.terrain, ledges, zones: R.zones, quiet, ropes: m.ropes ?? [], monsters: R.monsters }).spawns;
  // (`ground`: at most this many points on the ground floor, kept evenly spread: lay() gives the longest floor the
  // most, so in a canyon whose riverbed is far longer than its ledges the monsters would herd along the bottom.)
  if (R.ground != null) {
    const low = laid.filter((s) => s.y === m.groundY).sort((a, b) => a.x - b.x);
    const keep = new Set(Array.from({ length: Math.min(R.ground, low.length) }, (_, i) => low[Math.round(((i + 0.5) * low.length) / Math.min(R.ground, low.length) - 0.5)]));
    laid = laid.filter((s) => s.y !== m.groundY || keep.has(s));
  }
  m.spawns = [...laid, ...bosses];
}

// Safe arrival (the map rules): no monster starts near a way in or where you appear.
for (const m of Object.values(MAPS)) if (!m.dungeon && m.spawns?.length) clearArrivals(m, MOBS, NODES[m.id]);

// Every map's gathering spots, settled clear of what was added after its layout (data/climb.js).
for (const m of Object.values(MAPS)) settleSpots(m, SPOTS[m.id]);

// ---------- Interiors (the interior rule, docs/art/art-bible.md) ----------
// Every room that is inside something is built like a room: a ceiling over it, a floor of its own
// material, ledges that belong to the building (galleries hung on chains in halls, iron or timber
// catwalks in workshops, forges, mines and backstage; the Hollow keeps its root ledges), and
// indoor things on its floor instead of grass and flowers. Rooms that are outdoors (the manor's
// garden and rooftop, the reef, the midway, the stage acts painted as outdoor sets) stay as they are.
const GALLERY_PROPS = { props: ['candle', 'books', 'column', 'candle', 'orb'], ledgeProp: 'candle' };
const SEA_HALL = { islands: 'gallery', material: 'marble', ceiling: 'manor', trim: '#bfeeff', ceilingTint: { band: '#2e5a86', trim: '#bfeeff', swag: '#4fb8c0', lamp: '#d8fbff' }, props: ['crystal', 'orb', 'crystal'], ledgeProp: 'crystal', edges: null, propKeep: 0.64 };
// (The manor's halls: candles, books and crystal balls, kept sparse; no empty stub pedestals.)
const MANOR_HALL_PROPS = { props: ['candle', 'books', 'orb', 'candle'], ledgeProp: 'candle', propKeep: 0.66 };
const THEATRE_HALL = { islands: 'gallery', material: 'parquet', ceiling: 'curtain', trim: '#ffd36b', props: ['column', 'lamp', 'poster', 'candle'], ledgeProp: 'candle', edges: null };
const INTERIORS = {
  // (Rootwood Hollow's rooms draw their own root ceiling as scenery, not the cave's stone one.)
  // The manor's halls: galleries on gilded chains.
  // (The gallery, ballroom and hallway's ledges are marble balconies on columns, 2026-11-18.)
  manor3: { islands: 'balcony', ...MANOR_HALL_PROPS },
  // The palace's inner halls in sea-glass marble, their ledges Queen Coralie's display tanks; the
  // grotto is a cave.
  aquarium3: { ...SEA_HALL, islands: 'tank', ledgeProp: null }, aquarium6: { ...SEA_HALL, islands: 'tank', ledgeProp: null }, aquarium4: { ceiling: true, props: ['rock', 'crystal', 'rock'], ledgeProp: 'crystal' },
  // The carnival's buildings: the funhouse, the big top's ring, the toy workshop.
  // (The Funhouse's floors are crooked candy slabs on striped stilts: render/fairground.js, 2026-11-18.)
  carnival2: { islands: 'funfloor', material: 'parquet', ceiling: 'beams', trim: '#ff9ab8', ceilingTint: { band: '#a0507a', lamp: '#ffe2a0' }, props: ['poster', 'lantern'], ledgeProp: null, edges: null, propKeep: 0.66 },
  carnival4: { islands: 'catwalk', material: 'sawdust', ceiling: 'tent', metal: '#c06a8a', props: ['barrel', 'poster', 'crate', 'lantern'], ledgeProp: null, edges: null },
  carnival5: { islands: 'catwalk', material: 'parquet', ceiling: 'beams', metal: '#8a7aa8', props: ['crate', 'barrel', 'books', 'lantern'], ledgeProp: null, edges: null },
  // The observatory's halls: galleries on brass chains.
  // (Their props sparse, and no empty stub pedestals among them: 2026-11-18.)
  observatory2: { islands: 'gallery', ...GALLERY_PROPS, props: ['candle', 'orb', 'books', 'candle'], propKeep: 0.66 }, observatory3: { islands: 'gallery', ...GALLERY_PROPS, props: ['books', 'orb', 'books', 'candle'], propKeep: 0.66 },
  observatory4: { islands: 'gallery', ...GALLERY_PROPS, props: ['books', 'books', 'candle'] }, observatory5: { islands: 'gallery', ...GALLERY_PROPS, props: ['orb', 'candle'], propKeep: 0.66 },
  // The volcano's insides (remade 2026-11-19, render/sugarworks.js): the mine's licorice trestles
  // under rock, the kitchen's tables under beams, the forge's iron grates on toffee-brick piers.
  volcano2: { islands: 'licorice', ceiling: true, props: [], ledgeProp: null, edges: null },
  volcano3: { islands: 'table', material: 'parquet', ceiling: 'beams', trim: '#ff9ab8', ceilingTint: { band: '#9a6048' }, props: [], ledgeProp: null, edges: null },
  volcano4: { islands: 'forgepier', ceiling: 'beams', ceilingTint: { band: '#6a3a3a', lamp: '#ffb070' }, props: [], ledgeProp: null, edges: null },
  // The theatre: its halls under the red valance; backstage under bare beams on catwalks; the
  // acts are painted sets, so only the valance changes over them.
  // (The acts of the Queen's dream are painted sets under the valance: render/dreamsets.js.)
  theatre1: THEATRE_HALL, theatre4: { ceiling: 'curtain' }, theatre6: { ceiling: 'curtain' },
  theatre2: { ceiling: 'curtain' }, theatre3: { ceiling: 'curtain' }, theatre5: { ceiling: 'curtain' },
};
for (const [id, look] of Object.entries(INTERIORS)) MAPS[id].look = { ...MAPS[id].look, ...look };

// The Sweethearts live in their towns (data/sweethearts.js), each by their own house
// (render/sweethouses.js), whose door leads into their room: a cosy inside like your hut's.
const groundOf = (map, x) => {
  const t = map.terrain;
  if (!t) return map.groundY;
  for (let i = 1; i < t.length; i++) {
    if (x <= t[i][0]) return t[i - 1][1] + (t[i][1] - t[i - 1][1]) * ((x - t[i - 1][0]) / (t[i][0] - t[i - 1][0] || 1));
  }
  return t[t.length - 1][1];
};
// Where each room's door stands (render/sweethouses.js draws it in the house's own style).
const ROOM_DOOR = { poppy: 608, lark: 450, rowan: 605, yuzu: 60, celeste: 420, marlowe: 605 };
for (const h of Object.values(SWEETHEARTS)) {
  if (h.special) continue;
  const town = MAPS[h.map];
  town.npcs.push({ id: h.id, x: h.x });
  (town.townPieces ??= []).push([`swhouse_${h.id}`, h.house]);
  // (a painted town whose homes carry their own painted name signs, look.homesSigned, shows the door's name tag only when
  // you stand at it, like its other signed doors)
  town.portals.push({ id: `swh_${h.id}`, x: h.house, y: Math.round(groundOf(town, h.house)), to: `swh_${h.id}`, toPortal: 'door', label: `${h.name}'s House`, door: true, ...(town.look?.homesSigned ? { signed: true } : {}) });
  MAPS[`swh_${h.id}`] = {
    id: `swh_${h.id}`, name: `${h.name}'s House`, theme: town.theme, isTown: true, private: true, indoor: true, town: town.town, music: town.music,
    // (Just tall enough that the camera shows the whole wall up to the ceiling line, with you on
    // the floor above the status bar.)
    width: 640, height: 372, groundY: 344,
    // (Its floor is painted with the room, render/sweethouses.js: no ground strip of its own.)
    look: { ceiling: true, floor: 'painted', sky: ['#ffe8d8', '#fff2e6', '#fff8f0'], material: 'parquet', propKeep: 1 },
    cottages: [],
    terrain: [[0, 344], [640, 344]],
    platforms: [], ropes: [],
    townPieces: [[`swroom_${h.id}`, 320]],
    portals: [{ id: 'door', x: ROOM_DOOR[h.id], y: 344, to: h.map, toPortal: `swh_${h.id}`, label: 'Outside', door: true }, { id: 'start', x: ROOM_DOOR[h.id], y: 344, hidden: true }],
    npcs: [], spawns: [], deco: [], lamps: [{ x: 320, y: 120, c: '#ffd27a' }],
  };
}

// Maps made in Tengu Studio's New map wizard (data/studio/maps.js): added if no map of that id exists.
for (const [id, m] of Object.entries(STUDIO_MAPS)) if (!MAPS[id]) MAPS[id] = structuredClone(m);

// Layouts edited in Tengu Studio (docs/studio.md; data/layouts/<map>.js): a map's edited platforms, ropes,
// doors, spawns, spots, springs, lamps, ground line or size, laid over everything above, last, so what the
// studio shows is what the game plays.
// (Every map carries its own gathering spots, so the studio's Layout tool shows and moves them; an edited layout's
// spots are written back to data/gathering.js's table, which the game reads first. 2026-12-02: spots kept only in that
// table were invisible to the studio, and a moved one did nothing in the game.)
for (const [id, list] of Object.entries(NODES)) if (MAPS[id] && !MAPS[id].nodes) MAPS[id].nodes = list;
for (const [id, L] of Object.entries(LAYOUTS)) if (MAPS[id] && L?.set) Object.assign(MAPS[id], structuredClone(L.set));
for (const [id, m] of Object.entries(MAPS)) if (NODES[id] && m.nodes && m.nodes !== NODES[id]) NODES[id] = m.nodes;
