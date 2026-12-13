// The feel switches (2026-12-13, the feel list: tv/feel-check/feel-list.md, section 6; the player: "ok do it all in 1
// sesson"). Each new look or sound of the feel work has a switch of its own, so one the player dislikes in its film can
// be turned off alone. ON switches are part of the game; OFF ones are kept for a look and draw nothing. Flipped from the
// browser's console, `__tryouts.<name> = false`, or kept between runs with localStorage 'tengu.tryouts', a JSON object
// such as {"placeEcho": false} (an old list of names, '["name"]', still turns those on).
export const TRY = {
  // Footsteps, jumps and landings kick up what the ground is made of: grass bits, snow powder, wood dust, splashes.
  groundSteps: true,
  // The camera looks ahead up or down a rope the way you climb, and catches up after a drop or a climb on a smooth
  // spring instead of starting at full speed the moment you land (action camera only). Approved by the player with
  // the echo and the ground steps, 2026-12-13: "everything is approved".
  climbLook: true,
  // Each place its own echo: a cave rings, a hall holds a sound, a canyon throws it back, open fields stay dry.
  placeEcho: true,
  // Big monsters' own footsteps: a yeti cub thuds, a towering boss thumps, by their size and the ground.
  bigSteps: true,
  // Never lose her behind scenery: a crown or bush in front of her shows her through it, softly. OFF: no place in the
  // game hides her today (the remade maps keep the space in front of walkers clear), so it fixes nothing.
  seeThrough: false,
  // Her face acts: proud on a level up, startled when a boss's telegraph opens round her, a pout after a hit (item 9).
  faceActs: true,
  // Idles that fit the place: she shivers in snow, fans herself by the forges and hot springs, yawns at night, looks
  // up at the sky on an open day (item 10).
  placeIdles: true,
  // Footprints in snow and sand that fill in slowly, and wet prints for a few steps after the water (item 11).
  footprints: true,
  // Every exit wipes in its place's colours, not only the painted doorways (item 4).
  exitWipes: true,
  // Life and mana bars fill smoothly on a heal; their numbers count to the new value (item 18).
  easeBars: true,
  // Items look alive in the bag: hot dishes steam, gems shimmer, weapons glint now and then (item 19).
  aliveItems: true,
  // A low thud under big spell, star and arrow blows and under crits (item 16). Left off (2026-12-13): measured in a
  // Mage's and a Thief's fight it adds about half a decibel; the big blade blows already had their own thud.
  heavyHits: false,
  // Things you can bump: flowers, reeds and bushes rustle, signs wobble, lanterns and chimes swing (item 13).
  bumps: true,
  // A calmer night version of each field's song: softer, fewer instruments (item 15).
  nightMusic: true,
  // Each town its own sounds (Ember Crag's smithy, Moonleaf's chimes, the lagoon's shore); towns quieter at night
  // (item 14).
  townSounds: true,
  // Joy moments: a level up rains the place's own bits, rare gear twinkles as it lands, townsfolk clap (item 12).
  joyMoments: true,
  // Her shadow stays on the ground under her in a jump, smaller and fainter the higher she goes (item 20).
  airShadow: true,
  // A hop lands lightly (a small dip, soft dust); a big fall lands deep and stays down a beat (item 21).
  landings: true,
  // She looks at what's worth a look: a boss near her, a chest not yet opened, a friend beside her (item 22).
  lookAt: true,
  // After a boss falls, once she stands still: a victory pose of her weapon's own (item 23).
  victory: true,
  // Far-off life in an open sky: a little flock of birds crossing now and then by day, a shooting star at night
  // (item 32).
  // OFF 2026-12-13: after two redos the day flock still didn't show in its film and the night star only faintly (the
  // master's two-redo rule).
  farLife: false,
  // Petals and snowflakes come down near her and settle on the floor and the ledges a while before they fade
  // (item 31, the cheap version).
  settle: true,
  // Townsfolk notice you: a townsperson saying hello, or a villager standing about as you come near, waves with the
  // free hand and smiles (item 24, the cheap version: no turning, no new lines). OFF 2026-12-13: after two redos the
  // wave still didn't show in its film (the master's two-redo rule); her waving back goes with it.
  waves: false,
  // Towns keep the hour: lamps and lit windows dark by day, coming on through dusk, full at night (item 25, the cheap
  // version; the chimney smoke was already there).
  townLights: true,
  // Critters react: a bird she runs at flies off and comes back later; a butterfly perches on her head when she
  // stands still a while (item 26).
  critters: true,
  // Sitting on a bench she stops at, petting a cat she stands by (item 27; the waving back is under `waves`).
  benchPet: true,
  // Bosses react to her dodges (item 29): only bosses that opt in with `reacts` (none of the old ones), world/bossreact.js.
  bossReacts: true,
  // Your Mochi copies you (item 30): her idles, waves, sitting and petting, a beat later, in its own acts (not her victory
  // pose: left out 2026-12-13, see render/scene.js MOCHI_COPY).
  mochiCopies: true,
};

try {
  const kept = JSON.parse(globalThis.localStorage?.getItem('tengu.tryouts') ?? '{}');
  const pairs = Array.isArray(kept) ? kept.map((k) => [k, true]) : Object.entries(kept ?? {});
  for (const [k, v] of pairs) if (k in TRY) TRY[k] = Boolean(v);
} catch {
  // (no storage, or a bad value: every switch as set above)
}
globalThis.__tryouts = TRY;
