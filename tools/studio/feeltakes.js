// The Feel film's takes (tools/studio/feelfilm.mjs, its page tools/feelfilm.html; made 2026-12-13 for the feel list,
// tv/feel-check/feel-list.md). Each take is one fixed moment of play: a map, where she stands (`at`, or the map's west
// door), the monsters set out for it (each given HP to last the take), and `play`, the script of real key presses the
// page runs (see tools/feelfilm.html PLAYS). `switches`: the feel switches (src/core/tryouts.js) the take is for, what a
// before film turns off. `sound`: filmed at
// normal speed with the game's sound (sound can't be slowed). `close`: a close-up that follows her (things at her feet
// or on her face). `night`, `god` ('0': she can be hurt), `job` as the field stage takes them. `weak`: the
// take's monsters fall to a single blow (the others are made unbeatable). `hour`: the player's
// clock set to that hour (the towns' and fields' night sounds and music follow it). `music`: the music left on in a
// film with sound (otherwise off, so the sounds are heard).
export const TAKES = {
  // Petal Meadow: walk, stop, turn, walk on, a five-blow string into two monsters, a jump and an air blow, land.
  fight: { what: 'A fight in Petal Meadow: a string of blows, a jump and an air blow', map: 'meadow1', at: [300, 640], mobs: [['snailbun', 440], ['puffle', 470]], play: 'fight' },
  // The same moves on two tall monsters, the action camera zoomed in on them (damage numbers).
  bigfight: { what: 'A zoomed fight on two tall monsters (damage numbers)', map: 'meadow1', at: [300, 640], mobs: [['yeticub', 450], ['lamia', 485]], play: 'fight' },
  // The same moves on the Frozen Peak's snow.
  snow: { what: 'The fight moves on the Frozen Peak snow', map: 'peak', play: 'fight' },
  // A climb: up a vine, along a bough, a drop back to the ground.
  climb: { what: 'A climb up the Petal Meadow vine, along the bough, a drop', map: 'meadow1', at: [470, 640], play: 'climb', switches: ['climbLook'] },
  // Steps, a jump on the spot, a running jump and its landing: on grass, on snow, into the lily pond.
  grass: { what: 'Steps and jumps on grass', map: 'meadow1', at: [640, 640], play: 'steps', switches: ['groundSteps'], close: true },
  // Footprints: on snow, and wet ones walking out of the lily pond onto the grass.
  prints_snow: { what: 'Footprints in the snow', map: 'peak', nudge: 60, play: 'steps', switches: ['footprints'], close: true },
  prints_wet: { what: 'Wet footprints out of the lily pond', map: 'meadow1', at: [2240, 640], play: 'wade', switches: ['footprints'], close: true },
  snowsteps: { what: 'Steps and jumps on snow', map: 'peak', nudge: 60, play: 'steps', switches: ['groundSteps'], close: true },
  pond: { what: 'Steps and jumps into the lily pond', map: 'meadow1', at: [2180, 640], play: 'steps', switches: ['groundSteps'], close: true },
  // In the Crystal Cave: steps, a jump, a landing and a string of blows on a monster.
  echo: { what: 'Steps, a landing and blows in the Crystal Cave, with sound', map: 'cave', play: 'steps', fight: true, switches: ['placeEcho'], sound: true },
  // Three exits that had no wipe of their own: a cottage door in town, the inn's door, a field's east end.
  exits: { what: 'Three exits: a cottage door, the inn door, a field end', map: 'sprout', play: 'exits', exits: [['sprout', 'swh_poppy'], ['coinbridge', 'inn'], ['trainfield', 'east']], switches: ['exitWipes'] },
  // A yeti cub walking after her across the grass.
  stomps: { what: 'A yeti cub follows her over the grass, with sound', map: 'meadow1', at: [300, 640], mobs: [['yeticub', 470]], play: 'stomps', switches: ['bigSteps'], sound: true },
  // Her face in its moments: a level up, a boss's slam warned round her, the slam's hit.
  face: { what: 'Her face: a level up, a boss slam warned round her, its hit', map: 'meadow1', at: [600, 640], mobs: [['macgoblin', 720]], god: '0', play: 'face', switches: ['faceActs'], close: true },
  // Joy moments: a level up, then a potion, a unique piece and a Mochi egg dropping round her (with sound): in the meadow, on the snow, in
  // town among the townsfolk.
  joy: { what: 'A level up, then a potion, a unique piece and a Mochi egg land, in Petal Meadow, with sound', map: 'meadow1', at: [640, 640], play: 'joy', switches: ['joyMoments'], sound: true },
  joy_snow: { what: 'A level up on the Frozen Peak snow, with sound', map: 'peak', play: 'joy', switches: ['joyMoments'], sound: true },
  joy_town: { what: 'A level up on the Sprout Village plaza among the townsfolk, with sound', map: 'sprout', at: [3020, 480], folk: 3, play: 'joy', switches: ['joyMoments'], sound: true },
  // Batch 3. Walking through the Bower's flowers and wind chimes and back (the things you can bump).
  bumps: { what: "Walking through the Bower's flowers and chimes and back", map: 'bower', play: 'walk', switches: ['bumps'], close: true },
  // A Mage's fight, with sound: her spells' big blows and crits (the low thud under big blows that had none).
  hits: { what: "A Mage's fight in Petal Meadow, with sound", map: 'meadow1', at: [300, 640], mobs: [['snailbun', 440], ['puffle', 470]], job: 'tidemage', play: 'fight', switches: ['heavyHits'], sound: true },
  // Standing in Petal Meadow at night with the music on (the calm night version of a field's song).
  nightsong: { what: 'Petal Meadow at night, its music', map: 'meadow1', at: [640, 640], night: 1, hour: 23, play: 'listen', switches: ['nightMusic'], sound: true, music: true },
  // Ember Crag's town by day and at night, its own sounds (the towns' own sounds, quieter at night).
  crag_day: { what: "Ember Crag's town by day, its sounds", map: 'crag', hour: 13, play: 'listen', switches: ['townSounds'], sound: true },
  crag_night: { what: "Ember Crag's town at night, its sounds", map: 'crag', night: 1, hour: 23, play: 'listen', switches: ['townSounds'], sound: true },
  // Batch 4. A hop, a full jump, then a big fall (lifted 260 px and let go): her shadow in the air, and the landings.
  airshadow: { what: 'A hop, a jump and a big fall on the dock: her shadow', map: 'dock', at: [600, 480], play: 'jumps', switches: ['airShadow'], close: true },
  landings: { what: 'A hop, a jump and a big fall in Petal Meadow: the landings', map: 'meadow1', at: [470, 640], play: 'jumps', switches: ['landings'], close: true },
  // A boss standing behind her, then in front: her eyes on it.
  lookboss: { what: 'Old MacGoblin behind her, then ahead: her eyes on him', map: 'meadow1', at: [600, 640], mobs: [['macgoblin', 470]], play: 'look', switches: ['lookAt'], close: true },
  // A weak boss beaten by each job: the victory pose.
  victory_warrior: { what: "The Warrior beats a weak Old MacGoblin: her victory pose", map: 'meadow1', at: [600, 640], mobs: [['macgoblin', 650]], weak: true, play: 'victory', switches: ['victory'], close: true },
  victory_mage: { what: "The Mage beats a weak Old MacGoblin: her victory pose", map: 'meadow1', at: [600, 640], mobs: [['macgoblin', 650]], weak: true, job: 'tidemage', play: 'victory', switches: ['victory'], close: true },
  victory_bow: { what: "The Archer at level 15 (a bow) beats a weak Old MacGoblin: her victory pose", map: 'meadow1', at: [600, 640], mobs: [['macgoblin', 650]], weak: true, job: 'sunfeather', lv: 15, play: 'victory', switches: ['victory'], close: true },
  victory_archer: { what: "The Archer (the Sunfeather's crossbow) beats a weak Old MacGoblin: her victory pose", map: 'meadow1', at: [600, 640], mobs: [['macgoblin', 650]], weak: true, job: 'sunfeather', play: 'victory', switches: ['victory'], close: true },
  victory_thief: { what: "The Thief beats a weak Old MacGoblin: her victory pose", map: 'meadow1', at: [600, 640], mobs: [['macgoblin', 650]], weak: true, job: 'moonmoth', play: 'victory', switches: ['victory'], close: true },
  // Standing still a while in four places: snow, heat, night, an open day.
  idle_snow: { what: 'Standing still in the snow', map: 'peak', play: 'idle', switches: ['placeIdles'], close: true },
  idle_heat: { what: 'Standing still in Ember Crag', map: 'crag', play: 'idle', switches: ['placeIdles'], close: true },
  idle_night: { what: 'Standing still at night in Petal Meadow', map: 'meadow1', at: [640, 640], night: 1, play: 'idle', switches: ['placeIdles'], close: true },
  idle_day: { what: 'Standing still on an open day in Petal Meadow', map: 'meadow1', at: [640, 640], play: 'idle', switches: ['placeIdles'], close: true },
  // Batch 6. Her Mochi with her in the snow, then her victory pose: it copies her a beat later.
  mochi_snow: { what: 'Standing in the snow with her Mochi out', map: 'peak', mochi: true, play: 'idle', switches: ['mochiCopies'], close: true },
  mochi_win: { what: 'The Warrior beats a weak Old MacGoblin with her Mochi out', map: 'meadow1', at: [600, 640], mobs: [['macgoblin', 650]], weak: true, mochi: true, play: 'victory', switches: ['mochiCopies'], close: true },
  // A boss that opts in to reactions (lent the example lines for the film): flustered by a just dodge, then a
  // taunt when its blow lands right after a dodge pressed too early.
  bossreact: { what: 'Old MacGoblin, lent the example reactions: a just dodge, then a dodge too early', map: 'meadow1', at: [600, 640], mobs: [['macgoblin', 690]], god: '0', play: 'react', switches: ['bossReacts'] },
  // Batch 5. Walking up to a townsperson in Sprout Village: they wave, she waves back.
  wave: { what: 'Walking up to a townsperson in Sprout Village: a wave each way', map: 'sprout', at: [3020, 480], play: 'greet', switches: ['waves'], close: true },
  // Stopping at a bench a while, then off again: she sits on it. (The game's one seat is the fair bench in the Ferris
  // Wheel room, a dungeon room the stage can't open on its own: the same bench is stood on the dock for the film.)
  bench: { what: "Stopping at the fair's bench (stood in Petal Meadow for the film), then setting off", map: 'meadow1', at: [890, 640], deco: [['fairbench', 900]], play: 'sit', switches: ['benchPet'], close: true },
  // Standing by a cat on the dock: she pets it.
  pet: { what: 'Standing by a cat on the dock', map: 'dock', at: [712, 480], play: 'sit', switches: ['benchPet'], close: true },
  // Petal Meadow's birds as she runs through them; then standing still for a butterfly.
  critters: { what: "Running through Petal Meadow's birds, then standing still", map: 'meadow2', at: [250, 1000], play: 'critters', switches: ['critters'], close: true },
  // The dock through the evening into night: its lamps coming on.
  // Standing a while where petals drift (Sprout Village) and in the Frozen Peak's snow: some settle on the floor.
  settle_petals: { what: 'Standing in Sprout Village as petals drift down and settle', map: 'sprout', at: [3020, 480], play: 'listen', still: 9000, switches: ['settle'], close: true },
  settle_snow: { what: 'Standing at the foot of the Frozen Peak as the snow settles', map: 'peak', play: 'listen', still: 9000, switches: ['settle'], close: true },
  // The far background: Sprout Village's sky by day (a flock of birds going over) and at night (a shooting star).
  farlife_day: { what: "Sprout Village's far sky by day", map: 'sprout', at: [3020, 480], play: 'listen', still: 45000, switches: ['farLife'] },
  farlife_night: { what: "Sprout Village's far sky at night", map: 'sprout', at: [3020, 480], night: 1, hour: 23, play: 'listen', still: 25000, switches: ['farLife'] },
  dusk: { what: 'The dock from day through dusk into night: its lamps', map: 'dock', at: [700, 480], play: 'dusk', switches: ['townLights'] },
};

// The scripts the page knows (tools/feelfilm.html PLAYS).
export const PLAYS = ['fight', 'climb', 'steps', 'wade', 'exits', 'stomps', 'face', 'idle', 'joy', 'walk', 'listen', 'jumps', 'look', 'victory', 'greet', 'sit', 'critters', 'dusk', 'react'];
