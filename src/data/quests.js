// Quests. Objectives: kill a monster N times; collect N of an item (handed in on completion);
// talk to an NPC (`say` is what they answer); deliver an item to an NPC (`gives` hands it to you
// on accepting); or visit a map (`above`: climb above that height there). Talks and deliveries
// in one quest go in order. A quest with no objectives completes as soon as you accept it.
// `daily` quests can be done again every new day. Rewards may add `cash`, and cash outfit pieces
// go in `items` like anything else.

// A reward marked `forJob` is job gear: the hero gets their own job's piece instead (the id names
// the slot and level). `variant` gives it a color ('roll' picks one).
import { STORY_QUESTS } from './story.js';
import { QUEST_SCENES } from './scenes.js';
// (quests edited in Tengu Studio: data/edits/)
import { applyEdits } from './edits/apply.js';
import { QUEST_EDITS } from './edits/quests.js';

export const QUESTS = {
  // Dawnlight Isle, the tutorial (Kuro; world/tutorial.js).
  tut_hello: {
    id: 'tut_hello', name: 'Washed Ashore', giver: 'kuro', minLevel: 1,
    text: "You're awake! Your boat came in on the tide last night, what's left of it. Here, some tonics and a practice sword. You'll get your job's own weapon when you pick a job at level 5.",
    objectives: [],
    rewards: { exp: 5, gold: 9, items: [{ id: 'sword_0', qty: 1 }, { id: 'red_potion', qty: 5 }] },
  },
  tut_lookout: {
    id: 'tut_lookout', name: 'A Better View', giver: 'kuro', minLevel: 1, prereq: 'tut_hello',
    text: "See the cliff behind my camp? Climb up to the lookout on top and look out to sea, and you'll spot the dock where the boat to the mainland ties up. Tell me what you see. I'll be at the Practice Field, just past the clifftop.",
    objectives: [{ type: 'visit', map: 'dawnbeach', above: 500, place: 'the lookout on the clifftop' }],
    rewards: { exp: 40, gold: 15, items: [{ id: 'red_potion', qty: 3 }] },
  },
  tut_practice: {
    id: 'tut_practice', name: 'Practice Makes Perfect', giver: 'kuro', minLevel: 1, prereq: 'tut_lookout',
    text: 'Those Honeypaws are harmless little honey thieves, they just love a game of chase. Defeat 3 with Z and pick up 3 Cub Fluff with X.',
    objectives: [{ type: 'kill', mob: 'puffle', count: 3 }, { type: 'collect', item: 'fluff', count: 3 }],
    rewards: { exp: 130, gold: 24, items: [{ id: 'blue_potion', qty: 5 }] },
  },
  tut_farewell: {
    id: 'tut_farewell', name: 'Set Sail', giver: 'kuro', minLevel: 1, prereq: 'tut_practice',
    text: "You're ready! The boat at the end of the dock goes to Sprout Village. Find Mira there, she'll look after you. Good luck out there!",
    objectives: [],
    rewards: { exp: 20, gold: 30, items: [] },
    scenes: { done: 'isle_farewell' },
  },
  first_steps: {
    id: 'first_steps', name: 'First Steps', giver: 'mira', minLevel: 1,
    text: "Kuro found you a weapon, I see! An adventurer needs sturdy clothes too, so take these Cotton Shorts and some tonics, put them on from your bag, then head east to Petal Meadow.",
    objectives: [],
    rewards: { exp: 10, gold: 19, items: [{ id: 'red_potion', qty: 10 }] },
  },
  fluffy: {
    id: 'fluffy', name: 'Fluffy Business', giver: 'mira', minLevel: 1, prereq: 'first_steps',
    text: 'The Honeypaws in Petal Meadow shed the softest fluff, and it smells of honey. Could you bring me 8 Cub Fluff?',
    objectives: [{ type: 'collect', item: 'fluff', count: 8 }],
    rewards: { exp: 220, gold: 42, items: [] },
  },
  // Your island (data/home.js): Captain Rook hands you the deed to a little cove he can't use.
  island_deed: {
    id: 'island_deed', name: 'A Deed to a Little Island', giver: 'rook', minLevel: 10,
    text: "An old sailor left me the deed to a tiny beach cove out past the harbor. I'm too busy to ever go! Take it, and this Home Shell: hold it to your ear and it takes you home, wherever you are. There's a hermit crab carpenter living there who'll build it up for you. Oh, and your skiff's tied up at the end of the quay.",
    objectives: [],
    rewards: { exp: 3100, gold: 90, items: [{ id: 'home_shell', qty: 1 }], island: true },
  },
  // The first mount (data/mounts.js): Clover's runaway Puff Buns.
  // Clover's story: the Puff Bun keeper who can't count her buns and writes a song about
  // everything. The whole island camps for a legendary one-in-ten-thousand Golden Bun, which is
  // just Muffin after falling in the honey; when the crowds go home, she throws him a parade.
  clover_count: {
    id: 'clover_count', name: 'Count the Buns', giver: 'clover', minLevel: 8,
    text: "Can you help me count my buns? I've got either twelve or a hundred. Every time I start, the Hayloft Tortoises in Clover Hills wander in and pretend to be buns, and I lose count. Calm 12 of them. They're round and brown and they sit very still. Buns don't have feet. I keep forgetting.",
    objectives: [{ type: 'kill', mob: 'lambkin', count: 12 }],
    rewards: { exp: 1350, gold: 100, items: [{ id: 'red_potion', qty: 10 }] },
  },
  bun_buddy: {
    id: 'bun_buddy', name: 'Bun Round-Up', giver: 'clover', minLevel: 8, prereq: 'clover_count',
    text: "The Turnip Tots in Clover Hills headbutted my Puff Buns clean out of their hutch! Calm 15 of them, and pick 8 Lucky Clover in the hills to coax the buns home. The bravest one has taken a shine to you, I can tell. Its name is Fluffy. They're all called Fluffy. It's easier.",
    objectives: [{ type: 'kill', mob: 'sproutling', count: 15 }, { type: 'collect', item: 'clover', count: 8 }],
    rewards: { exp: 900, gold: 120, items: [], mount: 'bun' },
  },  clover_golden: {
    id: 'clover_golden', name: 'The Golden Bun', giver: 'clover', minLevel: 16, prereq: 'bun_buddy',
    text: "The whole island's gone bun-crazy! Someone saw the legendary Golden Bun in Mossy Woods. One in ten thousand! Adventurers have been camping there for days, shouting 'GOLDEN BUN SPAWN?' in every chat. The Moss Piglets keep waddling right in front of it. Calm 20 of them so I can get a look. I'm writing a song. It's mostly the word 'golden'.",
    objectives: [{ type: 'kill', mob: 'mosstort', count: 20 }],
    rewards: { exp: 33000, gold: 840, items: [{ id: 'orange_potion', qty: 10 }] },
  },
  clover_parade: {
    id: 'clover_parade', name: 'One-Bun Parade', giver: 'clover', minLevel: 21, prereq: 'clover_golden',
    text: "Muffin's been moping since everyone stopped camping him. So I'm throwing him a parade! Bring me 8 Sylph Feathers from the Whispering Glade for his plume, and ask Kestrel to carry the banner. She'll say no. Ask anyway. Ask twice.",
    objectives: [
      { type: 'collect', item: 'sylph_feather', count: 8 },
      { type: 'talk', npc: 'kestrel', say: "A parade? For a sticky bun? ...Fine. I'll carry the banner. NOT the drum. I have a reputation. And don't tell Clover I said yes the first time." },
    ],
    rewards: { exp: 75000, gold: 2100, items: [{ id: 'ear_20', qty: 1, variant: 'roll' }] },
  },

  // Pip's story: the shopkeeper who has never once left her counter, because shopkeepers
  // "can't". She orders a compass for herself, collects the world as souvenirs, and when Mira
  // says nobody ever told her she couldn't, she closes for lunch and goes as far as the gate.
  snail_trouble: {
    id: 'snail_trouble', name: 'Snail Trouble', giver: 'pip', minLevel: 3,
    text: "Bud Snails keep sneezing pollen on my crates! Everything's yellow! Defeat 12 of them and I'll pay you in tonics. PLUS a loyalty stamp! Ten stamps gets you... something. I haven't decided. It's very exciting.",
    objectives: [{ type: 'kill', mob: 'snailbun', count: 12 }],
    rewards: { exp: 290, gold: 36, items: [{ id: 'red_potion', qty: 15 }, { id: 'blue_potion', qty: 5 }] },
  },

  sprout_sweep: {
    id: 'sprout_sweep', name: 'Sprout Sweep', giver: 'mira', minLevel: 5, prereq: 'fluffy',
    text: 'Turnip Tots are hopping all over Clover Hills, past the meadow, headbutting anything that stands still. Defeat 10 of them!',
    objectives: [{ type: 'kill', mob: 'sproutling', count: 10 }],
    rewards: { exp: 440, gold: 40, items: [] },
  },
  // Bramble's story: the Hollow Warden who checks everyone's gear, roles and "aggro" before he
  // lets them in, because ten years ago he was the young warden who charged the Hollow's heart alone
  // yelling his own name and woke the whole canyon. At the end he charges once more, for fun.
  bramble_check: {
    id: 'bramble_check', name: 'Gear Check', giver: 'bramble', minLevel: 10,
    text: "Nobody goes into the Hollow without a gear check. Nobody. Show me you can hold a fight together: calm 15 Rockhound Kids in Windy Canyon, and never pull more than three at once. I'll know. I have a feeling for these things.",
    objectives: [{ type: 'kill', mob: 'pebblet', count: 15 }],
    rewards: { exp: 3100, gold: 140, items: [{ id: 'red_potion', qty: 15 }] },
  },
  hollow_heart: {
    id: 'hollow_heart', name: 'Nobody Charges In', giver: 'bramble', minLevel: 10, prereq: 'bramble_check',
    text: "Rule 12: proof or it didn't happen. The Hollow's full of acorns, and the Rootlings hoard them. Take a group of four down, one tank, one healer, two fighters. Not three fighters. Not 'two fighters and a bard'. Bring me 5 Hollow Acorns so I know you went all the way down.",
    objectives: [{ type: 'collect', item: 'hollow_acorn', count: 5 }],
    rewards: { exp: 9000, gold: 600, items: [] },
    thanks: "Five acorns. And the old tree finished his sentence? Mira's been timing him. Three days, she says. THREE DAYS. Good work.",
  },
  bramble_wipe: {
    id: 'bramble_wipe', name: 'The Great Wipe', giver: 'bramble', minLevel: 12, prereq: 'hollow_heart',
    text: "Why all the rules? Because of the Great Wipe, that's why. Ten years ago some fool ran into the Hollow alone and woke the whole canyon. Don't ask who. Clear 15 Windwatch Meerkats off the canyon road, and whatever you do, don't ask Brann in Ember Crag. He wasn't even there. Probably.",
    objectives: [
      { type: 'kill', mob: 'scorpip', count: 15 },
      { type: 'talk', npc: 'brann', say: "The Great Wipe? I was the tank that day. A young warden ran right past me into the Hollow, yelling his own name. 'BRAAAAMBLE!' The canyon shook for a month. Tell him I still hear it at night." },
    ],
    rewards: { exp: 6900, gold: 200, items: [] },
  },
  bramble_charge: {
    id: 'bramble_charge', name: 'One Last Charge', giver: 'bramble', minLevel: 14, prereq: 'bramble_wipe',
    text: "Fine. It was me. I've been thinking. Ten years of rules and I can't remember the last time a fight was fun. Go to Mossy Woods and charge into the Moss Piglets, 20 of them. Loud. Then come back, and bring a healer. Out of habit.",
    objectives: [{ type: 'kill', mob: 'mosstort', count: 20 }],
    rewards: { exp: 11000, gold: 320, items: [{ id: 'hollow_acorn', qty: 5 }] },
  },

  mush_menace: {
    id: 'mush_menace', name: 'Toadstool Trouble', giver: 'rook', minLevel: 8,
    text: 'Pumpkin Goblins have been sneaking onto the docks. Clear out 20 of them in Clover Hills.',
    objectives: [{ type: 'kill', mob: 'pumpgob', count: 20 }],
    rewards: { exp: 1600, gold: 140, items: [{ id: 'orange_potion', qty: 20 }] },
  },
  leaf_samples: {
    id: 'leaf_samples', name: 'Feather Samples', giver: 'rook', minLevel: 12, prereq: 'mush_menace',
    text: 'Our fletcher needs 15 Mossy Down feathers from the Moss Owlets in Mossy Woods.',
    objectives: [{ type: 'collect', item: 'owl_down', count: 15 }],
    rewards: { exp: 10000, gold: 330, items: [] },
  },
  tusk_trader: {
    id: 'tusk_trader', name: 'Scute Trader', giver: 'marlo', minLevel: 15, prereq: 'marlo_scales',
    text: "Mossy scutes sell like hotcakes. Hotcakes, meanwhile, sell like mossy scutes. The market is confusing. Bring me 15 from the Moss Piglets in Mossy Woods and I'll share the profits. The jar's getting heavy, partner. Not that you've seen any jar.",
    objectives: [{ type: 'collect', item: 'moss_scute', count: 15 }],
    rewards: { exp: 22000, gold: 570, items: [] },
  },
  restless_ruins: {
    id: 'restless_ruins', name: 'Restless Ruins', giver: 'rook', minLevel: 20, prereq: 'leaf_samples',
    text: "The Moon Moths in the Twilight Ruins still ring the old Moon Guard's dusk bells, calling a watch that ended twenty years ago. Nobody told them. Settle 25 of them down for the night.",
    objectives: [{ type: 'kill', mob: 'boneknight', count: 25 }],
    rewards: { exp: 79000, gold: 2100, items: [{ id: 'ear_20', qty: 1, variant: 'roll' }] },
  },
  // A job trial: Brann asks it of a warrior before teaching either level 30 path (`family` keeps
  // it to warriors).
  warrior_trial: {
    // (Put away while the Warrior's paths are retired, 2026-12-04: Brann no longer offers it.)
    retired: true,
    id: 'warrior_trial', name: "The Warrior's Trial", giver: 'brann', minLevel: 30, family: 'warrior',
    text: "You've grown strong, but the next path asks more than strength. Go to the Crystal Cave and face down 20 Nightlight Octopuses. Stand your ground the whole time, ink and all. If you step back, I'll know. I'll feel it in my shield arm. Then come back and I'll show you the Stormwall's way and the Tempest's way.",
    objectives: [{ type: 'kill', mob: 'rockgolem', count: 20 }],
    rewards: { exp: 220000, gold: 5400, items: [{ id: 'elixir', qty: 5 }] },
  },
  // Elowen's trial for a Tide Mage before her level 30 path (the Maelstrom; the support path is
  // still to come).
  mage_trial: {
    // (Put away while the Mage's paths are retired, 2026-12-04: Elowen no longer offers it.)
    retired: true,
    id: 'mage_trial', name: "The Mage's Trial", giver: 'elowen', minLevel: 30, family: 'mage',
    text: "The water you've called so far is the friendly kind, the kind that sits on top. There is more under it. Go to the Crystal Cave and cool off 20 Prism Scorpions: sunbaked little things, so hit them with everything the sea has. Then come back, and I'll show you the deep.",
    objectives: [{ type: 'kill', mob: 'crystalslime', count: 20 }],
    rewards: { exp: 120000, gold: 3100, items: [{ id: 'elixir', qty: 5 }] },
  },
  // Kestrel's trial for a Sunfeather before her level 30 path (the Phoenix or the Songbird). (Out on
  // the field like the other trials since the 2026-11-21 playthrough: its Comet Couriers only lived
  // inside the Star Observatory, four group runs for one trial. Fifteen Comet Foals are about the
  // same work as twenty couriers, and Lumen wants them gone too.)
  archer_trial: {
    // (Put away while the Archer's paths are retired, 2026-12-05: Kestrel no longer offers it.)
    retired: true,
    id: 'archer_trial', name: "The Archer's Trial", giver: 'kestrel', minLevel: 30, family: 'archer',
    text: "Anyone can hit a scarecrow. Up on Moonlit Ridge the Comet Foals came down with the falling star, and they kick like one too. Bring down 15 of them, from a good long way off, and I'll show you the two ways a sunbird can grow up.",
    objectives: [{ type: 'kill', mob: 'meteorgolem', count: 15 }],
    rewards: { exp: 76000, gold: 1900, items: [{ id: 'elixir', qty: 5 }] },
  },
  // Vex's trial for a Moon Moth before her level 30 path (the Eclipse).
  thief_trial: {
    // (Put away while the Thief's paths are retired, 2026-12-05: Vex no longer offers it.)
    retired: true,
    id: 'thief_trial', name: "The Thief's Trial", giver: 'vex', minLevel: 30, family: 'thief',
    text: "Moths fly in the dark, sweetie, but the dark has eyes too. Up at the Hot Spring Pools the Lamias watch for anything that moves. Take out 20 of them without letting them see you coming. Then come back, and I'll show you what happens when the moon puts out the sun.",
    objectives: [{ type: 'kill', mob: 'lamia', count: 20 }],
    rewards: { exp: 88000, gold: 2200, items: [{ id: 'elixir', qty: 5 }] },
  },

  // ---------- Side quests: every town's people, every field ----------

  // Sprout Village.
  pip_parcel: {
    id: 'pip_parcel', name: 'Special Delivery', giver: 'pip', minLevel: 3, prereq: 'snail_trouble',
    text: "This parcel's for Captain Rook in Pastel Harbor, past Petal Meadow and Clover Hills. I'd take it myself, but I can't leave the shop! Shopkeepers can't. Everyone knows that. Probably. Mind the corners, it's fragile. And mysterious.",
    gives: [{ id: 'parcel' }],
    objectives: [{ type: 'deliver', npc: 'rook', item: 'parcel', say: "A parcel from Pip? The tag says... 'From Pip. To Pip. Do not open until brave.' Ha! It's hers, kid. I'll send it back on the next cart. You've walked far enough." }],
    // (Handed in right here: no walk all the way back to Sprout for it.)
    handIn: 'rook',
    thanks: "Pip's parcel, safe and sound, and a fine walk you've had. Mind you tell her it got here.",
    rewards: { exp: 180, gold: 70, items: [{ id: 'return_scroll', qty: 3 }, { id: 'red_potion', qty: 10 }] },
  },
  pip_souvenirs: {
    id: 'pip_souvenirs', name: 'Souvenirs of the World', giver: 'pip', minLevel: 5, prereq: 'pip_parcel',
    text: "Will you bring me souvenirs from out there? I want to know what the world feels like. 6 Dandelion Seeds from the Dandelion Puffs in Petal Meadow, and 6 Hay Quills from the Strawhogs in Clover Hills. They shed them when they're cross, which is always. For display. Not for sale. Probably not for sale.",
    objectives: [{ type: 'collect', item: 'sprite_petal', count: 6 }, { type: 'collect', item: 'hay_quill', count: 6 }],
    rewards: { exp: 1100, gold: 110, items: [{ id: 'red_potion', qty: 15 }] },
  },
  pip_lunch: {
    id: 'pip_lunch', name: 'Closed for Lunch', giver: 'pip', minLevel: 8, prereq: 'pip_souvenirs',
    text: "I'm going to do it. I'm going to leave the shop. For one whole lunch. First, ask Mira if shopkeepers are even allowed. Then clear 15 Hayloft Tortoises out of Clover Hills, in case I go really far. I won't. But in case.",
    objectives: [
      { type: 'talk', npc: 'mira', say: "Allowed? Oh, sweetheart. Nobody ever said Pip couldn't leave. She just never asked. Tell her the gate's been open her whole life." },
      { type: 'kill', mob: 'lambkin', count: 15 },
    ],
    rewards: { exp: 1900, gold: 170, items: [{ id: 'return_scroll', qty: 5 }, { id: 'red_potion', qty: 20 }] },
  },

  // Malvina Grimsworth's story: the villainess whose every evil scheme comes out helpful.
  malv_minion: {
    id: 'malv_minion', name: 'A Minion Is Required', giver: 'malvina', minLevel: 4,
    text: "You there! Yes, you, with the face. Congratulations: you are now my MINION. Fetch me 8 Dandelion Seeds and 6 Puffbee Fluff from the meadow. I shall brew a Wilting Powder so vile that every flower in Sprout Village droops in SHAME. Ohohoho! ...Off you go. Wear a hat, it's sunny.",
    objectives: [{ type: 'collect', item: 'sprite_petal', count: 8 }, { type: 'collect', item: 'bee_fuzz', count: 6 }],
    rewards: { exp: 800, gold: 130, items: [{ id: 'vial_of_despair', qty: 3 }] },
  },
  malv_well: {
    id: 'malv_well', name: 'The Well Shall Run Black', giver: 'malvina', minLevel: 6, prereq: 'malv_minion',
    gives: [{ id: 'hex_brew' }],
    text: "The flowers... BLOOMED. Enormous. People are taking PICTURES. Fine. Phase Two. Pour this Hex Brew into Mira's well and the water will turn black and bitter! Then thin out 10 Pumpkin Goblins in Clover Hills, so nobody can bake a pumpkin pie to cheer the village up. I am so evil it frightens even me.",
    objectives: [
      { type: 'deliver', npc: 'mira', item: 'hex_brew', say: "Malvina sent this? Oh, how sweet. *pours* ...Goodness, the water's gone pink and fizzy, and my sore feet stopped aching the moment I paddled in it! Tell her thank you. No, tell her LOUDLY." },
      { type: 'kill', mob: 'pumpgob', count: 10 },
    ],
    rewards: { exp: 850, gold: 90, items: [{ id: 'vial_of_despair', qty: 3 }, { id: 'poisoned_apple', qty: 5 }] },
  },
  malv_mob: {
    id: 'malv_mob', name: 'The Torches Are Coming', giver: 'malvina', minLevel: 7, prereq: 'malv_well',
    text: "Minion. MINION. Lights. Gathering at night. Whispering. Posy's been seen buying ROPE. It's a mob, I know a mob when I see one, I've read every book about them. Go and find out what Posy is planning, and bring me 10 Hay Quills from the Strawhogs: I am building scarecrow guards. Spiky ones. Don't ask. Very frightening ones. With little hats.",
    objectives: [
      { type: 'talk', npc: 'posy', say: "Shhh! The rope is for BUNTING! We're throwing Malvina a surprise party, 'Thank You, Malvina Day'! The flowers, the well, she's helped everyone! Don't you dare tell her. Just get her to stay home tonight." },
      { type: 'collect', item: 'hay_quill', count: 10 },
    ],
    rewards: { exp: 1200, gold: 100, items: [{ id: 'vial_of_despair', qty: 4 }] },
  },
  malv_diary: {
    id: 'malv_diary', name: 'The Villain Diary', giver: 'malvina', minLevel: 9, prereq: 'malv_mob',
    text: "A... party. For me. They CHEERED. Do you know how hard it is to look menacing with a party hat on? I must restore my terrible reputation at once. Bring me 10 Curly Hay from the Hayloft Tortoises in Clover Hills: I shall weave a straw cloak so dreadful that children weep. ...Not too much. Just a little sniffle.",
    objectives: [{ type: 'collect', item: 'curly_wool', count: 10 }],
    rewards: { exp: 2500, gold: 180, title: 'Minion of Malvina', items: [{ id: 'vial_of_despair', qty: 5 }, { id: 'bottled_scream', qty: 5 }] },
  },

  lulu_gossip: {
    id: 'lulu_gossip', name: 'Town Gossip', giver: 'lulu', minLevel: 3,
    text: "Be a dear and ask around: what does everyone think of my new window display? Mira, Pip and Kestrel. Don't tell them I sent you!",
    objectives: [
      { type: 'talk', npc: 'mira', say: "Lulu's window? Those little hats with ears are adorable!" },
      { type: 'talk', npc: 'pip', say: "It's lovely. The pink is very... pink." },
      { type: 'talk', npc: 'kestrel', say: "Tell her the feathered cap is perfect. Don't tell her I said so." },
    ],
    rewards: { exp: 220, gold: 90, cash: 300, items: [{ id: 'cash_casual_bow', qty: 1 }] },
  },
  lulu_runway: {
    id: 'lulu_runway', name: 'Runway Ready', giver: 'lulu', minLevel: 8, prereq: 'lulu_gossip',
    text: "Inspiration struck! A spring line with fluffy trim and straw buttons. I need 9 Cub Fluff from the Honeypaws and 7 Curly Hay from the Hayloft Tortoises in Clover Hills. The first piece is yours!",
    objectives: [{ type: 'collect', item: 'fluff', count: 9 }, { type: 'collect', item: 'curly_wool', count: 7 }],
    rewards: { exp: 2000, gold: 170, items: [{ id: 'cash_casual_cardigan', qty: 1 }] },
  },
  // Kestrel's story (her archers'): the arrow she shot off Windy Canyon at the Spring Fair when she
  // was a girl. It never came down, everyone laughed, and she's never lived it down. The wind
  // carried it to the Whispering Glade, where the Blossom Fairies have kept it as treasure ever since.
  kestrel_targets: {
    id: 'kestrel_targets', name: 'Moving Targets', giver: 'kestrel', minLevel: 7,
    text: "Standing targets teach you nothing. They just stand there. Smug. The Hayloft Tortoises in Clover Hills look slow, but every one of them tosses a hay bale the moment you look away: catch 15 of them, whatever you fight with, and you'll have quick eyes for life.",
    objectives: [{ type: 'kill', mob: 'lambkin', count: 15 }],
    rewards: { exp: 1700, gold: 120, items: [{ id: 'orange_potion', qty: 15 }] },
  },
  mira_letter: {
    id: 'mira_letter', name: 'A Letter for Elowen', giver: 'mira', minLevel: 10, prereq: 'sprout_sweep',
    text: "Elowen and I were apprentices together, long ago. She keeps the spirits' grove now, in Moonleaf Grove past Mossy Woods. Would you take her this letter? It's been far too long.",
    gives: [{ id: 'letter' }],
    objectives: [{ type: 'deliver', npc: 'elowen', item: 'letter', say: "From Mira? Oh, she still dots her i's with hearts. Thank you, traveler." }],
    rewards: { exp: 3100, gold: 180, items: [{ id: 'blue_potion', qty: 20 }] },
  },
  daily_meadow: {
    id: 'daily_meadow', name: 'Daily: Hill Patrol', giver: 'mira', minLevel: 6, daily: true,
    text: "The Pumpkin Goblins sneak back into Clover Hills every night. Help me keep them in check: 15 will do for today.",
    objectives: [{ type: 'kill', mob: 'pumpgob', count: 15 }],
    rewards: { exp: 1200, gold: 110, items: [{ id: 'orange_potion', qty: 5 }, { id: 'gacha_ticket', qty: 1 }] },
  },

  // Pastel Harbor.
  canyon_eggs: {
    id: 'canyon_eggs', name: 'Scaly Situation', giver: 'rook', minLevel: 9,
    text: "Rockhound Kids have moved into Windy Canyon, north of Petal Meadow, and they keep CHOMPING my sailors' boots with those felt hoods. Calm 15 of the little biters.",
    objectives: [{ type: 'kill', mob: 'pebblet', count: 15 }],
    rewards: { exp: 2200, gold: 140, items: [{ id: 'red_potion', qty: 20 }] },
  },
  canyon_stingers: {
    id: 'canyon_stingers', name: 'Mending the Windsock', giver: 'rook', minLevel: 11, prereq: 'canyon_eggs',
    text: "The Windwatch Meerkats up there are worse. They bark at the crew all day for a wind that never comes, in jumpers cut from our old windsocks. Bring me 12 scraps of windsock back and I'll stitch us a new one.",
    objectives: [{ type: 'collect', item: 'stinger', count: 12 }],
    rewards: { exp: 10000, gold: 320, items: [] },
  },
  canyon_lookout: {
    id: 'canyon_lookout', name: 'The Lookout', giver: 'rook', minLevel: 12, prereq: 'canyon_stingers',
    text: "Something's stirring under that canyon. Climb to the very top ledge of Windy Canyon and take a good look, then tell Bramble at the Hollow Gate what you saw. He'll want to know.",
    objectives: [
      { type: 'visit', map: 'canyon', above: 430, place: 'the top of Windy Canyon' },
      { type: 'talk', npc: 'bramble', say: "Roots moving under the rock? Then Mother Alder's waking. Thank you: I'll need brave folk soon." },
    ],
    rewards: { exp: 6900, gold: 240, items: [{ id: 'hollow_acorn', qty: 3 }, { id: 'orange_potion', qty: 20 }] },
  },
  // ----- Lantern Lagoon: Granny Kelp and the light on the point -----
  // The lighthouse has been flickering since the wind went quiet, and the fish are acting strange:
  // Old Lumen, the great lantern fish who has lived under the point since Granny was a girl, is
  // restless. Any level can do it: it asks for fishing, not fighting (world/lumen.js).
  kelp_1: {
    id: 'kelp_1', name: 'The Dim Light', giver: 'kelp', minLevel: 3,
    text: "See my light? Flickering like a guttering candle, it is, and it's never done that. The fish know why, dearie. Bring me three Lantern Gobies from the cove's rock pools: their little glow tells me the mood of the tide.",
    objectives: [{ type: 'collect', item: 'fish_goby', count: 3 }],
    rewards: { exp: 150, gold: 90, items: [{ id: 'lantern_bait', qty: 3 }] },
  },
  kelp_2: {
    id: 'kelp_2', name: 'Strange Bites', giver: 'kelp', minLevel: 4, prereq: 'kelp_1',
    text: "The gobies are dim as dishwater. Something's stirring the deep. Go ask the folk who know the water: Nori, Mister Brine, and that sleepy Bobbin, if he's awake. Then come tell me.",
    objectives: [
      { type: 'talk', npc: 'nori', say: "Weird? Yeah! The big fish keep swimming toward the point, all at once, like they're scared. Don't tell anyone I said scared." },
      { type: 'talk', npc: 'brine', say: "My nets came up with scales last week. Glowing ones. Big as dinner plates. I didn't sell them. I didn't sleep either." },
      { type: 'talk', npc: 'bobbin', say: "Saw a light under the Biscuit on the way in. Big as my boat. Thought I was dreaming. I usually am." },
    ],
    rewards: { exp: 250, gold: 120, items: [] },
  },
  kelp_3: {
    id: 'kelp_3', name: 'Oil for the Lamp', giver: 'kelp', minLevel: 6, prereq: 'kelp_2',
    text: "Big glowing scales... it's Old Lumen, then. He's lived under the point since I was a girl, and he's never been restless. First, my light: it burns angler oil. Catch me two Lantern Anglers off the boardwalk, then climb up to the gallery and see how dark the sea's gone.",
    objectives: [
      { type: 'collect', item: 'fish_angler', count: 2 },
      { type: 'visit', map: 'lagoon', above: 470, place: 'the lighthouse gallery' },
    ],
    rewards: { exp: 500, gold: 200, items: [{ id: 'rod_oak', qty: 1 }] },
  },
  kelp_4: {
    id: 'kelp_4', name: 'The Deep Water', giver: 'kelp', minLevel: 8, prereq: 'kelp_3',
    text: "The light's back, and look: the deep water's all churned up off the point. Lumen's down there, and he won't come to just anybody's line. Show him you can handle the deep: catch a Sailfin Tuna from the point.",
    objectives: [{ type: 'catch', fish: 'fish_tuna', count: 1, map: 'lagoon', place: 'Lighthouse Point' }],
    rewards: { exp: 800, gold: 300, items: [{ id: 'lantern_bait', qty: 5 }] },
  },
  kelp_5: {
    id: 'kelp_5', name: 'Old Lumen', giver: 'kelp', minLevel: 10, prereq: 'kelp_4',
    text: "He's frightened, dearie. With no wind the currents have gone still, and the old fellow thinks the sea is dying. Cast off the point and he'll come. Reel him in, gently, let him see the light up close, and let him go. He'll understand. Mind: he's the biggest thing you'll ever hook.",
    objectives: [{ type: 'catch', fish: 'fish_lumen', count: 1, map: 'lagoon', place: 'the deep water off Lighthouse Point' }],
    rewards: { exp: 3100, gold: 680, items: [{ id: 'rod_skywood', qty: 1 }, { id: 'lantern_bait', qty: 10 }] },
  },
  // Marlo's story: every coin goes in a jar marked THE DREAM, and the dream is the bathhouse at
  // Serpent Springs that was Marlo's grandmother's, lost to the Lamia long ago. The spa at the end
  // is that bathhouse, open again.
  marlo_scales: {
    id: 'marlo_scales', name: 'Shiny Scales', giver: 'marlo', minLevel: 9,
    text: "Felt scales! Off the Rockhound Kids' hoods. Ladies in the capital sew them on their gloves. Next month it'll be something else. Fashion! Bring me 15 before the trend dies and I'll make it worth your while.",
    objectives: [{ type: 'collect', item: 'pebble', count: 15 }],
    rewards: { exp: 4300, gold: 270, items: [] },
  },
  vex_rumor: {
    id: 'vex_rumor', name: 'A Quiet Word', giver: 'vex', minLevel: 14,
    text: "Word is someone's buying up Wisp Flames on the quiet. Ask Marlo who's been selling, then ask Tora in Ember Crag who's been buying. Keep it casual.",
    objectives: [
      { type: 'talk', npc: 'marlo', say: "Wisp Flames? Some kid from the Grove sold me a whole jar. Said they were 'escapees'." },
      { type: 'talk', npc: 'tora', say: "Buying? Not me. Nim from the Grove lost a box of candles, though. Poor thing hasn't slept." },
    ],
    rewards: { exp: 15000, gold: 430, items: [] },
  },
  rook_harpies: {
    id: 'rook_harpies', name: 'Ducks Ahoy', giver: 'rook', minLevel: 40, prereq: 'restless_ruins',
    text: "The Moon-Paint Ducks have been riding the clouds down from Starfall Heights and borrowing our gulls' nests. Borrowing! And they leave them GLOWING. Go up there and ground 30 of them.",
    objectives: [{ type: 'kill', mob: 'windbird', count: 30 }],
    rewards: { exp: 160000, gold: 2900, items: [] },
  },
  daily_harbor: {
    id: 'daily_harbor', name: 'Daily: Tortoise Traffic', giver: 'rook', minLevel: 14, daily: true,
    text: "Moss Piglets keep parking in the middle of the woods road where our carts go. Shift them: 20 Piglets today.",
    objectives: [{ type: 'kill', mob: 'mosstort', count: 20 }],
    rewards: { exp: 9600, gold: 280, items: [{ id: 'orange_potion', qty: 10 }, { id: 'gacha_ticket', qty: 1 }] },
  },

  // Ember Crag.
  // Tora's story: the Great Forge's fire has burned low since the wind stopped. She rigs bellows
  // to work by hand, and when the old girl finally roars, every flame leans one way: something
  // out past the Crystal Cave is drinking the island's warmth. Geode Cores hold heat nothing can
  // take, so they light her for good, and the trail leads on to the cold springs (chapter 5).
  tora_handles: {
    id: 'tora_handles', name: 'Heartwood Handles', giver: 'tora', minLevel: 17,
    text: "The best hilts are Heartwood. The Puddle Kids in the Whispering Glade keep fishing it out of their puddles, don't ask me how. Bring me 12. Why 12? Because 10 felt lazy and 15 felt mean. I'll put an edge on your gear, and maybe keep a couple back. Don't ask what for.",
    objectives: [{ type: 'collect', item: 'moss_stone', count: 12 }],
    rewards: { exp: 22000, gold: 590, items: [] },
  },
  tora_bellows: {
    id: 'tora_bellows', name: 'Wings for the Old Girl', giver: 'tora', minLevel: 21, prereq: 'tora_handles',
    text: "Bellows need a flap that breathes. Gutter Feathers, from the Twilight Ruins: the Gargoyle Kids line their nests in the temple gutters with them, light as air, tough as boots. Bring me 10. They'll pout. Gargoyles always pout. Builds character.",
    objectives: [{ type: 'collect', item: 'bat_wing', count: 10 }],
    rewards: { exp: 110000, gold: 3100, items: [] },
  },
  tora_draught: {
    id: 'tora_draught', name: 'Follow the Lean', giver: 'tora', minLevel: 25, prereq: 'tora_bellows',
    text: "Every flame on Forge Row is leaning toward the Crystal Cave like it heard gossip. Go and see where my heat is going. Climb to the high crystal ledges where the air moves, and clear 20 Prism Scorpions on the way. They look like they're on holiday. They are not on holiday. They pinch.",
    objectives: [{ type: 'visit', map: 'cave', above: 450, place: 'the Skylight Ledge under the crack, where the draught goes out' }, { type: 'kill', mob: 'crystalslime', count: 20 }],
    rewards: { exp: 140000, gold: 4000, items: [] },
  },
  tora_cores: {
    id: 'tora_cores', name: 'Hot Iron', giver: 'tora', minLevel: 30, prereq: 'tora_draught',
    text: "Geode Cores burn hotter than any coal and hold their heat like a grudge: nothing can slurp it out of them. 10 from the Nightlight Octopuses: they hoard them round their lake to keep the dark away. They'll say they need them. Everybody says that. Her first fire makes you a proper pair of gloves, made for your trade.",
    objectives: [{ type: 'collect', item: 'rock_core', count: 10 }],
    rewards: { exp: 240000, gold: 6100, items: [] },
  },
  // Master Sencha's Ancient Tea Ceremony (the Tanuki Tea Terraces, levels 24-28): he sells a
  // "forty-seven step" ceremony he invented last Tuesday, and the leaves are all picked by the
  // Matcha Goat Kids. Midway the twist: the goat kids aren't wild at all, they're his
  // pickers, on strike, and you've been knocking out the staff. It ends with one honest pot of tea
  // shared with them, brewed by the Grand Kettle, the old tanuki master he learned it all from.
  tea_leaves: {
    id: 'tea_leaves', name: 'The Forty-Seven Steps', giver: 'sencha', minLevel: 24,
    text: "Step one of the Ancient Ceremony: the leaves must be picked by the goat kids of these terraces. Step two: the leaves must be taken FROM the goat kids. By you. Before they eat step one. Bring me 10 Fresh Tea Leaves. Steps three to forty-seven are mostly waiting. You'll love them.",
    objectives: [{ type: 'collect', item: 'tea_leaf', count: 10 }],
    rewards: { exp: 42000, gold: 1200, items: [{ id: 'white_potion', qty: 10 }] },
  },
  tea_kettles: {
    id: 'tea_kettles', name: 'Kettle Discipline', giver: 'sencha', minLevel: 25, prereq: 'tea_leaves',
    text: "Bad news: my whisks have grown legs. Eight each. They sit on the Kettle Steps whisking the hot pools into froth and pouncing on anyone who comes for a cup. Calm 15 Whisk Spiders and bring me 5 of the tines they shed. A whisk that's lost a few tines is a whisk that listens.",
    objectives: [{ type: 'kill', mob: 'kettletanuki', count: 15 }, { type: 'collect', item: 'bamboo_tine', count: 5 }],
    rewards: { exp: 44000, gold: 1200, items: [] },
  },
  tea_lanterns: {
    id: 'tea_lanterns', name: 'Competition in the Mist', giver: 'sencha', minLevel: 26, prereq: 'tea_kettles',
    text: "Someone is serving tea in the Mist Hollow. ICED tea. With little pearls in it! On MY terraces! Go out into the mist and bring me 8 Boba Cups so I can taste the competition. Not because I'm worried. Grand Tea Masters don't worry. They steep.",
    objectives: [{ type: 'visit', map: 'tea', place: 'the Mist Hollow' }, { type: 'collect', item: 'lantern_paper', count: 8 }],
    rewards: { exp: 130000, gold: 3100, items: [] },
  },
  tea_grandkettle: {
    id: 'tea_grandkettle', name: 'One Pot for Everyone', giver: 'sencha', minLevel: 28, prereq: 'tea_lanterns',
    text: "The Grand Kettle. My old master. He's been asleep in the teapot hut since I, um, took over the business. Hunt the terraces until he wakes, and he will, grumpy, then calm him down. Only he knows how to brew a pot big enough for everyone. Even interns.",
    objectives: [{ type: 'kill', mob: 'grandkettle', count: 1 }],
    rewards: { exp: 62000, gold: 1600, items: [{ id: 'elixir', qty: 3 }] },
  },
  daily_tea: {
    id: 'daily_tea', name: 'Daily: Tea Break', giver: 'sencha', minLevel: 24, daily: true, prereq: 'tea_grandkettle',
    text: "The pickers get a tea break now. Contractually. Someone still has to pick. And the Matcha Goat Kids are in the Upper Rows again, 'picking'. Into their own mouths. Shoo 20 of them, and I'll pay you in actual gold, not exposure.",
    objectives: [{ type: 'kill', mob: 'tanukipicker', count: 20 }],
    rewards: { exp: 21000, gold: 400, items: [{ id: 'white_potion', qty: 10 }, { id: 'gacha_ticket', qty: 1 }] },
  },
  daily_crag: {
    id: 'daily_crag', name: 'Daily: Off Duty', giver: 'brann', minLevel: 24, daily: true,
    text: "Those Moon Moths are back at their bells every dusk, ringing for a watch nobody stands any more. Settle 20 of them today, and mind the dust: it'll have you sliding.",
    objectives: [{ type: 'kill', mob: 'boneknight', count: 20 }],
    rewards: { exp: 23000, gold: 600, items: [{ id: 'white_potion', qty: 10 }, { id: 'gacha_ticket', qty: 1 }] },
  },

  // Observatory Steps.
  // Professor Lumen's story: the night the sky stood still, one star fell anyway, onto Moonlit
  // Ridge. Where it landed, foals climbed out of the crater: the Comet Foals aren't guarding the star,
  // they ARE it, in pieces, trying to stand up and go home. He builds a telescope that works
  // backwards, and from the top of Howling Rock you send the star home (and he points you on to a
  // fox in the Grove who keeps borrowing his maps).
  lumen_lens: {
    id: 'lumen_lens', name: 'A Lens for the Old Eye', giver: 'lumen', minLevel: 29,
    text: "The wolves on Moonlit Ridge howl at the stars all night. Now that the stars have stopped, they howl louder, as if to start them again. Lovely sentiment. Terrible acoustics. They cracked my telescope's lens. A Moonhowl Fang ground fine makes the clearest glass there is. 12 should do. The wolves won't mind. Well. They'll mind a bit.",
    objectives: [{ type: 'collect', item: 'moon_fang', count: 12 }],
    rewards: { exp: 62000, gold: 1600, items: [{ id: 'white_potion', qty: 10 }] },
  },
  lumen_fallen: {
    id: 'lumen_fallen', name: 'Where It Landed', giver: 'lumen', minLevel: 30, prereq: 'lumen_lens',
    text: "A star fell while the sky stood still. That shouldn't be possible. I adore it. It came down on Howling Rock, high on the ridge, and since then there have been foals up there with comets for tails, jumping at the sky and falling on their noses. Climb up and have a look, and settle 15 of those Comet Foals. Gently, if you can. I have a theory, and it's a sad one.",
    objectives: [{ type: 'visit', map: 'ridge', above: 520, place: 'the top of Howling Rock' }, { type: 'kill', mob: 'meteorgolem', count: 15 }],
    rewards: { exp: 100000, gold: 2600, items: [] },
  },
  lumen_chips: {
    id: 'lumen_chips', name: 'Pieces of a Star', giver: 'lumen', minLevel: 32, prereq: 'lumen_fallen',
    text: "A telescope brings the sky down to you. Turned around, it should send something back up. In theory. I've never tried. I'm building one anyway. Bring me 10 Meteorite Chips and 2 Astral Shards from the foals: the warm ones, the ones that still hum. That's the star in them.",
    objectives: [{ type: 'collect', item: 'meteorite', count: 10 }, { type: 'collect', item: 'astral_shard', count: 2 }],
    rewards: { exp: 62000, gold: 1600, items: [{ id: 'elixir', qty: 3 }] },
  },
  lumen_home: {
    id: 'lumen_home', name: 'Send It Home', giver: 'lumen', minLevel: 33, prereq: 'lumen_chips',
    text: "The Star Sling is done. Possibly. It hums, which is either very good or very bad. Carry it up to the top of Howling Rock, where it fell, point it at the gap in the sky, and let go. Then come back and tell me everything. Everything. I'll be up here pretending I'm not worried.",
    objectives: [{ type: 'visit', map: 'ridge', above: 520, place: 'the top of Howling Rock, with the Star Sling' }],
    rewards: { exp: 100000, gold: 2500, items: [{ id: 'mochi_egg', qty: 1 }] },
  },

  // Marina's story (Tidepool Pier, 2026-11-21): her bubble charm is leaking, the deep's gone dark
  // and cold since the tide stuck, and the old diving bell hasn't rung since her grandmother's
  // day. You patch the charm with wisp-fire, chase the Gargoyle Kids off her lamp glass, bring the divers
  // something warm, and Granny Kelp remembers the bell's last song.
  marina_charm: {
    id: 'marina_charm', name: 'A Leaky Bubble', giver: 'marina', minLevel: 22, prereq: 'story_tide',
    text: "My bubble charm's leaking. Not a lot. Just enough that I come up with one wet ear. A bubble wants to be warm to stay round, so: the wisps in the Ruin Acolytes' censers burn without burning anything. Bring me 10 Wisp Flames and I'll tuck them in the charm. Don't sit on them.",
    objectives: [{ type: 'collect', item: 'wisp_flame', count: 10 }],
    rewards: { exp: 56000, gold: 1600, items: [{ id: 'orange_potion', qty: 15 }] },
  },
  marina_imps: {
    id: 'marina_imps', name: 'Light Fingers', giver: 'marina', minLevel: 23, prereq: 'marina_charm',
    text: "The Gargoyle Kids in Twilight Ruins flew off with the glass from my diving lamp. Shiny things. They can't help it. I can't dive in the dark either, so we're at an impasse. Shoo 15 of them and see if one drops it. If one's wearing it as a hat, let her keep the hat. Just get the glass.",
    objectives: [{ type: 'kill', mob: 'gloombat', count: 15 }],
    rewards: { exp: 110000, gold: 2900, items: [] },
  },
  marina_tea: {
    id: 'marina_tea', name: 'Something Warm', giver: 'marina', minLevel: 24, prereq: 'marina_imps',
    text: "Since the tide stuck, the deep's gone cold. Not 'brr' cold. 'I can hear my teeth from up here' cold. The divers come up blue. The goat kids on the Tea Terraces pick the best tea on the island, and they're very protective of it. Mostly because they're eating it. Bring me 10 Fresh Tea Leaves. Ask nicely first. Then less nicely.",
    objectives: [{ type: 'collect', item: 'tea_leaf', count: 10 }],
    rewards: { exp: 41000, gold: 1100, items: [{ id: 'white_potion', qty: 10 }] },
  },
  marina_bell: {
    id: 'marina_bell', name: 'The Bell Rings Twice', giver: 'marina', minLevel: 25, prereq: 'marina_tea',
    text: "That diving bell on the pier hasn't rung since my gran's day. She said it rang twice when the sea was happy. I tried everything. Hitting it. Asking it. Singing at it. Granny Kelp at the lighthouse dived with my gran. Ask her how it went. The song, not the hitting.",
    objectives: [{ type: 'talk', npc: 'kelp', say: "The bell? Oh, dearie. Your Marina's gran never rang it. She hummed to the fish, and the fish rang it for her, bumping it with their noses. Twice, when they were happy. Tell her to hum. Off key is fine. Fish are very forgiving." }],
    rewards: { exp: 62000, gold: 1700, items: [{ id: 'elixir', qty: 3 }] },
  },

  // Tock's story (Carnival Gates): a runaway tin soldier who has never once stopped. His key slips,
  // the Nekomata keep pinching the fair's bells, and he has never slept: you mend his key with a
  // whisk's bamboo tines, help him drum a march, stand watch on the carousel with him, and bring him a
  // boba cup whose empty glass makes a lantern, so he can rest in the dark without being scared of it.
  tock_key: {
    id: 'tock_key', name: 'A Spare Key', giver: 'tock', minLevel: 26, prereq: 'story_fair',
    text: "Sir! My key, sir. It slips. Every turn, a little less tock in the tick. Spring, sir, that's what it wants, and the Whisk Spiders on the Tea Terraces shed the springiest bamboo on the island. As tines. Bring me 8 Bamboo Tines and I'll wind a spare. For emergencies, sir. Like now.",
    objectives: [{ type: 'collect', item: 'bamboo_tine', count: 8 }],
    rewards: { exp: 77000, gold: 1800, items: [{ id: 'white_potion', qty: 10 }] },
  },
  tock_bells: {
    id: 'tock_bells', name: 'Drum Practice', giver: 'tock', minLevel: 27, prereq: 'tock_key',
    text: "A soldier needs a march, sir, and a march needs bells! The fair's bells keep going missing, and every Nekomata on the Fox Shrine Path jingles when it walks. I'm not saying. I'm just saying. Bring me 10 Nekomata Bells and we'll have the finest march on the island!",
    objectives: [{ type: 'collect', item: 'nekomata_bell', count: 10 }],
    rewards: { exp: 94000, gold: 2300, items: [] },
  },
  tock_watch: {
    id: 'tock_watch', name: 'On Patrol', giver: 'tock', minLevel: 28, prereq: 'tock_bells',
    text: "Sentry duty, sir! Climb to the top of the carousel by the gates. Best lookout at the fair. Then help me with the Iced-Tea Merkids on the Tea Terraces: they keep skimming their trays at our sign, and the horses get splashed with tea. 15 of them, sir. Politely!",
    objectives: [{ type: 'visit', map: 'carnival_gate', above: 230, place: 'the top of the carousel' }, { type: 'kill', mob: 'lantertanuki', count: 15 }],
    rewards: { exp: 120000, gold: 3000, items: [{ id: 'elixir', qty: 2 }] },
  },
  tock_rest: {
    id: 'tock_rest', name: 'At Ease, Soldier', giver: 'tock', minLevel: 29, prereq: 'tock_watch',
    text: "Sir. A confession, sir. I've never stopped. Not once. I'm afraid of what happens when the key runs down. It goes dark, sir. Everyone says the Queen sleeps beautifully. I'd like to try. Just a little. With a light. They say something sweet before bed helps. Bring me 8 Boba Cups and I'll try one. You can stay. If you like.",
    objectives: [{ type: 'collect', item: 'lantern_paper', count: 8 }],
    rewards: { exp: 89000, gold: 2100, items: [{ id: 'elixir', qty: 3 }] },
  },

  // Chef Praline's story (Sugar Trail): a new tasting menu for the island now the volcano's calm.
  // Hot-spring eggs from Serpent Springs, snow syrup from Frozen Peak, a silk-fine sieve from a
  // Bath Hamster's Tiny Towel, and a tasting round for the people who helped.
  praline_eggs: {
    id: 'praline_eggs', name: 'Onsen Eggs', giver: 'praline', minLevel: 36, prereq: 'story_dessert',
    text: "New menu, chef! Course one: eggs poached in the hot springs, wobbly as a jelly. The Lamias at Serpent Springs guard the hot pools and hiss at my egg basket. Calm 15 of them so I can get in. They're grumpy without their bath. I'm grumpy without my eggs. We understand each other.",
    objectives: [{ type: 'kill', mob: 'lamia', count: 15 }],
    rewards: { exp: 85000, gold: 1900, items: [{ id: 'white_potion', qty: 15 }] },
  },
  praline_snow: {
    id: 'praline_snow', name: 'Snow Syrup', giver: 'praline', minLevel: 37, prereq: 'praline_eggs',
    text: "Course two: shaved ice! Not just any ice. The Yuki-onna on Frozen Peak carry Snow Gems that never melt, even in a pan. I checked. Accidentally. Bring me 8 and I'll shave them over strawberry syrup. It'll be the coldest dessert in history. Yes, chef!",
    objectives: [{ type: 'collect', item: 'snow_gem', count: 8 }],
    rewards: { exp: 100000, gold: 2200, items: [] },
  },
  praline_sieve: {
    id: 'praline_sieve', name: 'Fine as Mist', giver: 'praline', minLevel: 38, prereq: 'praline_snow',
    text: "Course three: the softest cream on the island, but it wants a sieve finer than any sieve I own. The Bath Hamsters on Serpent Springs pinch Grandma's towels and wear them on their heads, and a towel that tiny is woven finer than silk. You see where I'm going. Bring me 8 Tiny Towels. Clean ones, please. Well. As clean as anything that lives in a bath gets.",
    objectives: [{ type: 'collect', item: 'tiny_towel', count: 8 }],
    rewards: { exp: 320000, gold: 7200, items: [{ id: 'elixir', qty: 3 }] },
  },
  praline_menu: {
    id: 'praline_menu', name: 'The Tasting Round', giver: 'praline', minLevel: 39, prereq: 'praline_sieve',
    text: "It's ready! Three courses. Now the most important part: other people's faces. Take a tasting box to Professor Lumen at the observatory, and one to Yuzu in Moonleaf Grove. Watch their faces. Tell me everything. Especially the bad parts. Actually, don't. Tell me the good parts.",
    objectives: [
      { type: 'talk', npc: 'lumen', say: "A tasting box? For me? Oh my. *eats the shaved ice* It tastes like a clear night. How does it taste like a clear night? Tell the chef it's the best thing that's happened to my teeth in forty years." },
      { type: 'talk', npc: 'yuzu', say: "Is this a trick? It's a trick. *eats an egg* ...It's not a trick. It wobbles! Tell the chef my second tail likes it. My FIRST tail is reserving judgement." },
    ],
    rewards: { exp: 150000, gold: 3500, items: [{ id: 'elixir', qty: 4 }] },
  },

  // Madame Encore's story (Theatre Row): her comeback tour. A cloud gown, nerves on the poster
  // column with hecklers in the sky, a bouquet of feathers since nothing flowers on a cloud, and
  // the invitations to opening night.
  encore_gown: {
    id: 'encore_gown', name: 'A Gown of Cloud', giver: 'encore', minLevel: 41, prereq: 'story_encore',
    text: "Darling, a comeback needs a gown, and a gown on a cloud should be MADE of cloud. The Snowpuff Hares in the Sky Garden grow collars of cloud like whipped cream. Bring me 12 Cloud Manes. I'll sew all night. I always sewed all night. That's why I was always late for rehearsal.",
    objectives: [{ type: 'collect', item: 'wool', count: 12 }],
    rewards: { exp: 130000, gold: 2400, items: [{ id: 'white_potion', qty: 20 }] },
  },
  encore_nerves: {
    id: 'encore_nerves', name: 'Stage Fright', giver: 'encore', minLevel: 42, prereq: 'encore_gown',
    text: "Forty years, and my knees still knock, darling. The trick is to find the highest place in the house and say your first line to the back row. Climb the poster column out here and say it for me: 'Good evening!' Then the Moon-Paint Ducks up on Starfall Heights, who quack through every show I've ever done. Twenty of them. Exit, pursued by you.",
    objectives: [{ type: 'visit', map: 'theatre_row', above: 260, place: 'the top of the poster column' }, { type: 'kill', mob: 'windbird', count: 20 }],
    rewards: { exp: 190000, gold: 3700, items: [] },
  },
  encore_bouquet: {
    id: 'encore_bouquet', name: 'Flowers for the Leading Lady', giver: 'encore', minLevel: 43, prereq: 'encore_nerves',
    text: "A leading lady must be thrown flowers, darling. It's in the contract. Nothing flowers on a cloud, so we'll be clever: a bouquet of feathers. Bring me 10 Painted Feathers from the Moon-Paint Ducks on Starfall Heights. Pink, if they come in pink. They never do. I ask anyway. It keeps the ducks humble.",
    objectives: [{ type: 'collect', item: 'feather', count: 10 }],
    rewards: { exp: 130000, gold: 2400, items: [{ id: 'elixir', qty: 4 }] },
  },
  encore_invites: {
    id: 'encore_invites', name: 'Opening Night', giver: 'encore', minLevel: 44, prereq: 'encore_bouquet',
    text: "Invitations, darling! A show is nothing without an audience, and I want the best one on the island. Take these to Skipper Nimbus at Cloudcatch Pier and Chef Praline on the Sugar Trail. Front row seats. Tell them to come as they are. Tell Praline to bring dessert.",
    objectives: [
      { type: 'talk', npc: 'nimbus', say: "Opening night? Front row? I'll wear my good hat. The one without the seagull in it. ...I'll wear the one with the seagull. He likes the theatre." },
      { type: 'talk', npc: 'praline', say: "Front row! For me? I'll bring dessert. Three courses. Four! An intermission course! Tell her yes, chef! Tell her YES!" },
    ],
    rewards: { exp: 200000, gold: 4100, items: [{ id: 'elixir', qty: 5 }] },
  },

  // Yuzu's story (Moonleaf Grove, by the Moon Tree): she borrows Professor Lumen's star maps because
  // a fox who reaches the Tail Star at the top of the world grows her second tail, or so the elder
  // spirits told her. At the summit of Frozen Peak there is no star, only its reflection in the
  // ice: they made it up to keep her busy. So she makes a tail of her own to show them, and the
  // Grove's kind words turn it real, because foxes grow tails when they're loved.
  yuzu_maps: {
    id: 'yuzu_maps', name: 'The Rude Constellations', giver: 'yuzu', minLevel: 33, prereq: 'lumen_home',
    text: "Lumen sent you? Pfft. I BORROWED his maps. And the constellations aren't rude, they're a ROUTE. ...Okay, one of them is a bit rude. I need a lantern to read them by: Lamia Scales from Serpent Springs shine like the moon. Bring me 10 and I'll show you a secret. A fox secret!",
    objectives: [{ type: 'collect', item: 'lamia_scale', count: 10 }],
    rewards: { exp: 62000, gold: 1600, items: [{ id: 'white_potion', qty: 10 }] },
  },
  yuzu_peak: {
    id: 'yuzu_peak', name: 'The Tail Star', giver: 'yuzu', minLevel: 34, prereq: 'yuzu_maps',
    text: "The route ends at the very top of Frozen Peak, at the Tail Star. A fox who touches it grows her second tail. The elders said so! But the snow women up there freeze anything with fur. Climb to the summit, chase off 15 Yuki-onna, and tell me what you see. I'd go myself. My paws get cold. That's the only reason.",
    objectives: [{ type: 'visit', map: 'peak', above: 460, place: 'the summit of Frozen Peak' }, { type: 'kill', mob: 'yukionna', count: 15 }],
    rewards: { exp: 110000, gold: 2800, items: [] },
  },
  yuzu_tail: {
    id: 'yuzu_tail', name: 'A Tail of Her Own', giver: 'yuzu', minLevel: 36, prereq: 'yuzu_peak',
    text: "Fine. FINE. If there's no star, I'll make my own tail and wave it under their noses. It has to be the softest thing on the island: 8 Cloud Manes from the Snowpuff Hares, and 6 Snow Gems to make it sparkle, from the Yuki-onna. Don't look at me like that. It's a GOOD plan.",
    objectives: [{ type: 'collect', item: 'wool', count: 8 }, { type: 'collect', item: 'snow_gem', count: 6 }],
    rewards: { exp: 97000, gold: 2200, items: [{ id: 'elixir', qty: 3 }] },
  },
  yuzu_loved: {
    id: 'yuzu_loved', name: 'Foxes Grow Tails', giver: 'yuzu', minLevel: 37, prereq: 'yuzu_tail',
    text: "The tail's done. It's perfect. It's also fake, and the elders will know. ...Hey. Before I show them. Would you go round the Grove and ask people what they think of me? Nim, Elowen, Celeste. Just so I know. Don't tell them I asked! Tell them you're doing a survey.",
    objectives: [
      { type: 'talk', npc: 'nim', say: "Yuzu? She returns my things before I've noticed they're gone. With a flower on top. I-I've started leaving things out for her to borrow." },
      { type: 'talk', npc: 'elowen', say: "She took my teacups and gave them back washed. Twice. Tell her the kettle's always on. Don't tell her I said so. She'll get smug." },
      { type: 'talk', npc: 'celeste', say: "Mm... Yuzu? She tucks a blanket on me when I fall asleep under the stars. I pretend I'm still asleep. ...I'm always awake. Tell her thank you." },
    ],
    rewards: { exp: 200000, gold: 4500, items: [{ id: 'mochi_egg', qty: 1 }] },
  },

  // Rowan's story (Ember Crag, by the arena): every Crag knight stands one night's watch on the
  // Sky Garden's Starlit Terrace, and the biggest knight on the island never has, because he is
  // terrified of heights. You scout it for him and find the Moon-Paint Ducks, who paint on Starfall
  // Heights all day and nest down on the Roost's ledges, only attack to guard their ducklings, the way he guards everyone; with a little help from Brann and Tora he climbs, and stands
  // his watch over the nests instead.
  rowan_rope: {
    id: 'rowan_rope', name: 'A Very Long Rope', giver: 'rowan', minLevel: 37, prereq: 'yuzu_loved',
    text: "Could you help me make a rope? A long one. A very long one. Cloud Mane from the Snowpuff Hares is the strongest thread there is. 10 should be enough. 12. Let's say 10 and I'll be brave about it. It's for... tying things. To other things. Like me, to the ground.",
    objectives: [{ type: 'collect', item: 'wool', count: 10 }],
    rewards: { exp: 85000, gold: 1900, items: [{ id: 'white_potion', qty: 10 }] },
  },
  rowan_scout: {
    id: 'rowan_scout', name: 'Scout the Roost', giver: 'rowan', minLevel: 38, prereq: 'rowan_rope',
    text: "The way to the Starlit Terrace goes right through the Windsock Roost in the Sky Garden. Could you go up first? Climb to the high ledges and have a look. Then drive off 15 of those Moon-Paint Ducks, just above on Starfall Heights, so it's safe. They rush at anyone who goes near. And tell me how high it is. Honestly. No. Don't tell me. Tell me a bit. Oh! And if they drop feathers, keep them. Eight would be nice. I'll explain later. It's a brave thing.",
    objectives: [{ type: 'visit', map: 'sky', above: 500, place: 'the high ledges of the Windsock Roost' }, { type: 'kill', mob: 'windbird', count: 15 }],
    rewards: { exp: 130000, gold: 3000, items: [] },
  },
  rowan_courage: {
    id: 'rowan_courage', name: 'A Plume for Courage', giver: 'rowan', minLevel: 40, prereq: 'rowan_scout',
    text: "I can't do it alone. Would you ask Brann and Tora how they got brave? Then bring me 8 Painted Feathers from the Moon-Paint Ducks. A knight wears a plume when he's being brave, and I'd like to look brave. Even if I'm only pretending. Mum said pretending counts if you keep doing it.",
    objectives: [
      { type: 'talk', npc: 'brann', say: "Brave? I've never been brave a day in my life, lad. You just pick the thing you love more than the thing you're scared of, and walk toward it. Tell him that. Then tell him I said nothing soppy." },
      { type: 'talk', npc: 'tora', say: "Tell Rowan to look at what's in front of him, not what's under him. That's how I climb the forge chimney. Also: don't look down. Also: if he looks down, don't scream. I screamed. Once." },
      { type: 'collect', item: 'feather', count: 8 },
    ],
    rewards: { exp: 230000, gold: 4400, items: [{ id: 'elixir', qty: 3 }] },
  },
  rowan_watch: {
    id: 'rowan_watch', name: "The Knight's Watch", giver: 'rowan', minLevel: 41, prereq: 'rowan_courage',
    text: "Plume on. Rope on. Daisies in the helmet, for luck. I'm ready. I'm not ready. Will you stand the watch with me? Climb all the way to the Starlit Terrace, the very top of the Sky Garden, and I'll be right behind you. Right behind. Holding your cape. Is that all right?",
    objectives: [{ type: 'visit', map: 'sky', above: 360, place: 'the Starlit Terrace at the top of the Sky Garden, with Rowan' }],
    rewards: { exp: 170000, gold: 3500, items: [{ id: 'mochi_egg', qty: 1 }] },
  },

  // Celeste's story (Moonleaf Grove, by her house): she keeps dreaming things that then happen. A
  // feather pillow makes the dreams clearer; the star tangled in a kite on Starfall Heights is real;
  // and the twist: they aren't her dreams at all. Someone far away is asleep and dreaming the whole
  // island, and Celeste catches the edges. A net of Sky Silk at the top of the heights lets her see
  // the dreamer: a girl made of wind, smiling in her sleep at someone who keeps showing up. You.
  // (It points toward the story's ending, chapter 10, without giving it away.)
  celeste_pillow: {
    id: 'celeste_pillow', name: 'A Pillow for Clear Dreams', giver: 'celeste', minLevel: 41, prereq: 'yuzu_loved',
    text: "Mm... I dreamed there were ducks painting the moon. Then there were. That's the third dream this week that came true. A pillow of Painted Feathers makes dreams clearer. Everybody knows that. I just made it up, but everybody knows it now. 10, please. And a snack, if you see one.",
    objectives: [{ type: 'collect', item: 'feather', count: 10 }],
    rewards: { exp: 130000, gold: 2400, items: [{ id: 'white_potion', qty: 10 }] },
  },
  celeste_kite: {
    id: 'celeste_kite', name: 'A Star in a Kite', giver: 'celeste', minLevel: 42, prereq: 'celeste_pillow',
    text: "I dreamed a star got caught in a Sky Seahorse's curly tail on Starfall Heights, and the Sky Seahorses wouldn't let it go. If it's true... could you go and see? And free it? 12 of them should be enough to make the rest let go. I'd come, but I'd fall asleep on the way. Twice. Oh, and any Sky Silk you see up there, keep it. I dreamed I'd need ten.",
    objectives: [{ type: 'visit', map: 'starfall' }, { type: 'kill', mob: 'kiterider', count: 12 }],
    rewards: { exp: 170000, gold: 3400, items: [] },
  },
  celeste_silk: {
    id: 'celeste_silk', name: 'A Net for Dreams', giver: 'celeste', minLevel: 43, prereq: 'celeste_kite',
    text: "If someone else is dreaming and I'm only catching the edges, I need a better net. Sky Silk, from the Airbloom Lambs on Starfall Heights. It grows in their fleece round the blooms, so it holds onto dreams after you wake. 10, please. I'll weave it tonight. I'm good at nights.",
    objectives: [{ type: 'collect', item: 'sky_silk', count: 10 }],
    rewards: { exp: 130000, gold: 2100, items: [{ id: 'elixir', qty: 3 }] },
  },
  celeste_dreamer: {
    id: 'celeste_dreamer', name: 'Whoever Is Dreaming', giver: 'celeste', minLevel: 44, prereq: 'celeste_silk',
    text: "The net's done. It has to hang somewhere high, where the dreams drift past: the very top of Starfall Heights. Hang it, then come back and sit with me while I sleep. Not in a strange way. In a stargazer way. I'll tell you who's dreaming us. I think I already know.",
    objectives: [{ type: 'visit', map: 'starfall', above: 400, place: 'the top of Starfall Heights, to hang the dream net' }],
    rewards: { exp: 170000, gold: 3500, items: [{ id: 'mochi_egg', qty: 1 }] },
  },

  // Skipper Nimbus's story (Cloudcatch Pier): the Sky Whale is awake and flying again, and her old
  // sailor patches her sail, clears the storms that keep her low, and makes her a star lantern so
  // she can find her own way in the dark, because he thinks she doesn't need a skipper any more.
  // When it's lit she sings back: she was never going to leave him behind. He stays her skipper,
  // and offers to fly the hero up to the Moon Terrace whenever they're ready (chapter 10).
  nimbus_sail: {
    id: 'nimbus_sail', name: 'A New Sail', giver: 'nimbus', minLevel: 46, prereq: 'story_whale',
    text: "She's awake! Flying! Singing in her sleep, except she's not asleep! ...And her sail got torn to ribbons on the way up. Sky Silk off the Airbloom Lambs on Starfall Heights makes the best sail there is. 10 bolts of it, and she'll fly like she's twenty again. She's four hundred. Don't tell her I said.",
    objectives: [{ type: 'collect', item: 'sky_silk', count: 10 }],
    rewards: { exp: 150000, gold: 2100, items: [{ id: 'white_potion', qty: 10 }] },
  },
  nimbus_storm: {
    id: 'nimbus_storm', name: 'Clear Skies', giver: 'nimbus', minLevel: 47, prereq: 'nimbus_sail',
    text: "New sail, and she still can't climb past the heights. The Stormsong Frogs up on Starfall Heights keep singing thunder into the clouds, and she won't fly through thunder. Never would. Quiet 15 of them for me, and the sky's ours again.",
    objectives: [{ type: 'kill', mob: 'harpist', count: 15 }],
    rewards: { exp: 165000, gold: 2100, items: [] },
  },
  nimbus_lantern: {
    id: 'nimbus_lantern', name: 'A Lantern for the Dark', giver: 'nimbus', minLevel: 48, prereq: 'nimbus_storm',
    text: "One more thing for her, and then I'll stop fussing. When it's dark she can't see her way home, so she always waited for me to whistle. A star lantern on her brow would light the way for her. 8 Stardust from the Comet Goldfish should make it. She'll be able to go wherever she likes. Without me.",
    objectives: [{ type: 'collect', item: 'stardust', count: 8 }],
    rewards: { exp: 180000, gold: 2500, items: [{ id: 'elixir', qty: 3 }] },
  },
  nimbus_voyage: {
    id: 'nimbus_voyage', name: 'The Last Voyage', giver: 'nimbus', minLevel: 49, prereq: 'nimbus_lantern',
    text: "The lantern's ready. Take it up to the very top of Starfall Heights, where she passes closest, and hold it up so she sees it. Then come back and tell me she took it. I'll be here. Packing. Probably. Hat on the hook, and all that.",
    objectives: [{ type: 'visit', map: 'starfall', above: 400, place: 'the top of Starfall Heights, holding up the star lantern' }],
    rewards: { exp: 200000, gold: 3400, items: [{ id: 'mochi_egg', qty: 1 }] },
  },

  // Twinkle, the fallen star on Starfall Heights' West Rim (2026-11-21, levels 45-48): she wants to
  // get back up into the sky, finds out it never missed her, finds out three people down here did,
  // and goes to be a light for the one who needs it most (Prismaris, scared of the dark).
  twinkle_glow: {
    id: 'twinkle_glow', name: 'A Star in the Crater', giver: 'twinkle', minLevel: 45,
    text: "Oh! You can see me? Good. I'm a star. I fell. On festival night the wind went out, the whole sky wobbled, and I slipped. If I glow brighter, the sky will notice I'm gone and pull me back up. Bring me 12 Stardust from the Comet Goldfish. They snack on falling stars, so please hurry. I'm very small up there.",
    objectives: [{ type: 'collect', item: 'stardust', count: 12 }],
    rewards: { exp: 88000, gold: 2000, items: [{ id: 'white_potion', qty: 10 }] },
  },
  twinkle_kite: {
    id: 'twinkle_kite', name: 'Kite Lessons', giver: 'twinkle', minLevel: 45, prereq: 'twinkle_glow',
    text: "Plan B: I go UP. The Sky Seahorses ride the winds all day off the West Rim. Beat 20 of them and they'll HAVE to give us a ride. That's how seahorses work. I think.",
    objectives: [{ type: 'kill', mob: 'kiterider', count: 20 }],
    rewards: { exp: 110000, gold: 3400, items: [] },
  },
  twinkle_feather: {
    id: 'twinkle_feather', name: 'Light as a Feather', giver: 'twinkle', minLevel: 46, prereq: 'twinkle_kite',
    text: "I was too heavy for the seahorse. Rude, but true. The Moon-Paint Ducks' feathers are the lightest thing in the sky, and they glow! Like me! Bring me 12 and I'll stick them on. All of them. Everywhere.",
    objectives: [{ type: 'collect', item: 'feather', count: 12 }],
    rewards: { exp: 88000, gold: 2000, items: [{ id: 'elixir', qty: 3 }] },
  },
  twinkle_count: {
    id: 'twinkle_count', name: 'Counting Stars', giver: 'twinkle', minLevel: 47, prereq: 'twinkle_feather',
    text: "New plan! The Airbloom Lambs keep the sky's tally. Everyone counts sheep to fall asleep, so the sheep count everything else: every cloud, every star, every night. They count very carefully. Mostly up to one. If I'm missing from it, somebody up there must be worried sick. They won't just hand the tally book over, so... beat 15 of them. Very politely.",
    objectives: [{ type: 'kill', mob: 'shepherdess', count: 15 }],
    rewards: { exp: 100000, gold: 3000, items: [] },
  },
  twinkle_notice: {
    id: 'twinkle_notice', name: 'Somebody Noticed', giver: 'twinkle', minLevel: 47, prereq: 'twinkle_count',
    text: "...You're still here? Even though the sky didn't miss me? ...Okay. Then do one thing for me. Ask Professor Lumen, Celeste and Nim if they saw a little star go out on festival night. Just ask.",
    objectives: [
      { type: 'talk', npc: 'lumen', say: "Saw it? I MEASURED it. A little one over the crater went out at eleven forty-two. I've left a gap in my star chart for it ever since. In pencil." },
      { type: 'talk', npc: 'celeste', say: "The little one over the crater? I've left my window open for it every night. In case it wanted somewhere soft to land." },
      { type: 'talk', npc: 'nim', say: "Every night one of my wish candles won't light. I thought it was me. I-I've been saving it. For whoever it's for." },
    ],
    rewards: { exp: 210000, gold: 4800, items: [{ id: 'elixir', qty: 3 }] },
  },
  twinkle_light: {
    id: 'twinkle_light', name: 'The Darkest Place', giver: 'twinkle', minLevel: 48, prereq: 'twinkle_notice',
    text: "Three people noticed me. That's more than the whole sky! I don't want to go back up any more. I want to be somebody's light, down here. Somebody who really needs one. Ask Captain Rook where the darkest place on the island is. And bring 8 Sky Silk, so you can carry me there in a sling. I'm very carryable.",
    objectives: [
      { type: 'talk', npc: 'rook', say: "Darkest place on the island? The Crystal Cave, kid. There's a big crystal fella down there so scared of the dark he drinks every light he can find. Poor lad." },
      { type: 'collect', item: 'sky_silk', count: 8 },
    ],
    rewards: { exp: 140000, gold: 3600, items: [{ id: 'mochi_egg', qty: 1 }] },
  },

  // Moonleaf Grove.
  nim_candles: {
    id: 'nim_candles', name: 'The Runaway Candles', giver: 'nim', minLevel: 20, prereq: 'nim_chimes',
    text: "M-my floating candles ran away in the night. They left a note. It just says BYE. Now they're wisps, living in the Ruin Acolytes' censers in the Twilight Ruins. The acolytes think they found them. Could you bring back 12 Wisp Flames? Gently, please. They're going through a phase.",
    objectives: [{ type: 'collect', item: 'wisp_flame', count: 12 }],
    rewards: { exp: 31000, gold: 820, items: [{ id: 'mana_elixir', qty: 10 }, { id: 'ear_20', qty: 1, variant: 'roll' }] },
    scenes: { accept: 'candles_open', done: 'candles_done' },
  },
  nim_cape: {
    id: 'nim_cape', name: 'The Caped Candle', giver: 'nim', minLevel: 23, prereq: 'nim_candles',
    text: "One candle is still out there. The big one. Every night it climbs to the Temple Roof of the Twilight Ruins and just stands there, glowing, like the hero on the cover of the storybook I read them. I-I may have read it to them too many times. The Gargoyle Kids up there think it's their boss now. Clear 15 Gargoyle Kids on the roof and bring it home? Please don't tell it I said 'big'.",
    objectives: [{ type: 'visit', map: 'ruins', above: 400, x0: 2090, x1: 2310, place: 'the Temple Roof of the Twilight Ruins' }, { type: 'kill', mob: 'gloombat', count: 15 }],
    rewards: { exp: 130000, gold: 3700, items: [{ id: 'mana_elixir', qty: 10 }] },
  },

  nim_stardust: {
    id: 'nim_stardust', name: 'Stardust Wishes', giver: 'nim', minLevel: 38, prereq: 'nim_cape',
    text: "I want to make a real wish candle, out of Stardust. Go up to the very top of the Sky Garden where the Comet Goldfish swim, then bring me 10 Stardust? This time the candles and I make the wish together. As a team. Like in the books.",
    objectives: [{ type: 'visit', map: 'sky', above: 570, place: 'the top of the Sky Garden' }, { type: 'collect', item: 'stardust', count: 10 }],
    rewards: { exp: 140000, gold: 3100, cash: 1000, items: [{ id: 'elixir', qty: 10 }] },
    scenes: { done: 'stardust_done' },
  },

  // Fawnelle, the Moonlit Doe under the moon tree (2026-11-23, levels 39-42; her story reworked
  // 2026-11-24): she comes from Mistmere, a hidden realm of mythical creatures beyond the mist where
  // humans are only a story, and has come to study them, writing her Field Notes Beyond the Mist. She
  // watches from behind the moon tree and runs whenever she creeps close. Her charms give her away
  // (Cloud Mane to hush them), then her racing heart (Snow Gems to calm it, which melt); then her
  // unsent letters of questions, and the twist: Nim, Elowen and Posy have seen her watching all along
  // and been quietly kind. With a feather quill for each of them, she says good evening.
  fawnelle_charms: {
    id: 'fawnelle_charms', name: 'Hush, Little Charms', giver: 'fawnelle', minLevel: 39,
    text: "You're a human. A real one! I'm Fawnelle, from Mistmere, beyond the mist. Back home, everyone says humans are only a story, so I came to study you. But every time I creep close to watch, the charms on my antlers jingle, everyone turns round, and I run. Snowpuff Hares grow the softest cloud collars in the sky; we have them at home too. Bring me 15 Cloud Mane from the Sky Garden or the Frozen Peak, and I'll hush every charm.",
    objectives: [{ type: 'collect', item: 'wool', count: 15 }],
    rewards: { exp: 90000, gold: 2200, items: [{ id: 'white_potion', qty: 10 }] },
  },
  fawnelle_snow: {
    id: 'fawnelle_snow', name: 'A Calm Heart', giver: 'fawnelle', minLevel: 40, prereq: 'fawnelle_charms',
    text: "It wasn't the charms. It was me. Whenever a human looks my way, my heart goes like a rabbit's and my notes turn into scribbles. The Yuki-onna on the Frozen Peak walk right up to travellers, cool as snow, and in Mistmere they say a Snow Gem held to your chest keeps your heart slow. Bring me 12. I'll hold all of them.",
    objectives: [{ type: 'collect', item: 'snow_gem', count: 12 }],
    rewards: { exp: 132000, gold: 3000, items: [{ id: 'mana_elixir', qty: 10 }] },
  },
  fawnelle_letters: {
    id: 'fawnelle_letters', name: 'Letters to Humans', giver: 'fawnelle', minLevel: 41, prereq: 'fawnelle_snow',
    text: "Humans talk to each other with little marks on paper. Letters! So I wrote some. To Nim, to Elowen, to Posy. Questions, for my research. 'Why do you light a candle every night?' That sort of thing. They've been in the moon tree's hollow for weeks; I've never sent one. Would you take them? Please don't read them out loud.",
    objectives: [
      { type: 'talk', npc: 'nim', say: "F-for me? From the doe under the moon tree? ...She asks why I light a candle on the plaza every night. I started when I saw her watching from the tree. So she'd have light to walk by. Tell her that." },
      { type: 'talk', npc: 'elowen', say: "'Do humans read to remember, or to forget?' What a lovely question. I've seen her watching from the tree; I keep my eyes on my book so I don't frighten her. Tell her: both. And that the Grove would very much like to say good evening." },
      { type: 'talk', npc: 'posy', say: "She wants to know what a PARTY is?! I've kept her a spot on the Party Board since the day she showed up! It just says 'Doe?' with a heart. Tell her she's invited. To ALL of them!" },
    ],
    rewards: { exp: 220000, gold: 5000, items: [{ id: 'elixir', qty: 3 }] },
  },
  fawnelle_evening: {
    id: 'fawnelle_evening', name: 'Good Evening, Moonleaf Grove', giver: 'fawnelle', minLevel: 42, prereq: 'fawnelle_letters',
    text: "They knew I was watching, and they were kind about it. Nobody in Mistmere would believe that. Then I'll do something very human: say good evening, properly. And humans bring gifts when they visit. Painted Feathers make the loveliest quills, one for each of them. Bring me 14 from the Moon-Paint Ducks, and stand next to me while I say it. Close. Closer than that.",
    objectives: [{ type: 'collect', item: 'feather', count: 14 }],
    rewards: { exp: 114000, gold: 2650, items: [{ id: 'mochi_egg', qty: 1 }] },
  },


  // The instructors: a short story each, between your first job and the trial at 30.
  // Brann's: the shield he lost holding a doorway in the Twilight Ruins, the scared recruit he
  // held it for (Tora, his blacksmith now), and the night it comes back to him.
  brann_stand: {
    id: 'brann_stand', name: 'Stand Your Ground', giver: 'brann', minLevel: 15, family: 'warrior',
    text: "A warrior holds the line. That's it. That's the whole class. The Moss Piglets in Mossy Woods hit like falling logs: face 25 of them and don't take a step back. Sideways is fine. I checked the rules.",
    objectives: [{ type: 'kill', mob: 'mosstort', count: 25 }],
    rewards: { exp: 22000, gold: 570, items: [] },
  },
  kestrel_canyon: {
    id: 'kestrel_canyon', name: 'The Arrow That Never Landed', giver: 'kestrel', minLevel: 12, prereq: 'kestrel_targets',
    text: "Fine, you heard the story. Everyone has. There's a song. It rhymes 'Kestrel' with 'never fell'. I shot it from the very top of Windy Canyon and it never came down. Climb up there and tell me what the wind does. Mind the Windwatch Meerkats keeping watch on the ledges: calm 15 of them.",
    objectives: [{ type: 'visit', map: 'canyon', above: 420, place: 'the very top of Windy Canyon' }, { type: 'kill', mob: 'scorpip', count: 15 }],
    rewards: { exp: 6900, gold: 180, items: [] },
  },
  kestrel_glade: {
    id: 'kestrel_glade', name: 'Fairy Treasure', giver: 'kestrel', minLevel: 21, prereq: 'kestrel_canyon',
    text: "The wind up there blows east, all the way to the Whispering Glade. And the Blossom Fairies there steal anything shiny or clever, which explains my arrow AND my lunchbox. Go to the top of the Glade where they keep their hoard, and calm 15 of them so you can look. Please.",
    objectives: [{ type: 'visit', map: 'glade', above: 500, place: 'the fairies\' hoard at the top of the Glade' }, { type: 'kill', mob: 'blossomfairy', count: 15 }],
    rewards: { exp: 76000, gold: 2100, items: [{ id: 'mana_elixir', qty: 5 }] },
  },
  kestrel_wings: {
    id: 'kestrel_wings', name: 'Wings in the Dark', giver: 'kestrel', minLevel: 22, prereq: 'kestrel_glade',
    text: "Its fletching's in tatters, but the shaft is straight as the day I made it. Gutter Feathers make the best fletching there is. Shoot down 15 Gargoyle Kids in the Twilight Ruins and bring me 7 of their feathers. Only about half of them drop one. Where do the others go? Nobody knows. Science can't explain it. This time, it lands.",
    objectives: [{ type: 'kill', mob: 'gloombat', count: 15 }, { type: 'collect', item: 'bat_wing', count: 7 }],
    rewards: { exp: 110000, gold: 3100, items: [] },
  },
  // Elowen's story: the teapot she and Mira broke as apprentices, each keeping
  // half (Mira the pot, Elowen the lid; data/scenes.js letter_open). The real quarrel was never
  // about the teapot, and at the end Mira comes to the Grove to put it back together.
  elowen_dance: {
    id: 'elowen_dance', name: 'Dance of the Owlets', giver: 'elowen', minLevel: 15, family: 'mage',
    text: "The Moss Owlets of Mossy Woods glide along the branches like they're dancing, but they've forgotten the steps. Now they just wobble, like uncles at a wedding. Calm 15 of them, and bring me 7 of their soft down to stitch into charms. Festival charms. Not that I'm going.",
    objectives: [{ type: 'kill', mob: 'mossowlet', count: 15 }, { type: 'collect', item: 'owl_down', count: 7 }],
    rewards: { exp: 22000, gold: 580, items: [] },
  },
  // Vex's story (her Wind Dancers'): Tora's good hammer, which Vex "borrowed" to build a secret
  // stage on the harbor for its first dance festival, then lost to the Kitsune Miko's light
  // fingers. On opening night it goes home to Tora, who knew all along.
  vex_shadows: {
    id: 'vex_shadows', name: 'Shadow Run', giver: 'vex', minLevel: 15,
    text: "A dancer's legs carry the whole show. Run to the top of Windy Canyon, cross to Ember Crag and say hi to Tora for me. Quick feet now. Training-montage pace. I'll hum.",
    objectives: [
      { type: 'visit', map: 'canyon', above: 430, place: 'the top of Windy Canyon' },
      { type: 'talk', npc: 'tora', say: "Vex sent you? Ha. Tell that rascal I want my good hammer back. She thinks I didn't notice. I notice EVERYTHING. ...Have you seen my glasses?" },
    ],
    rewards: { exp: 22000, gold: 590, items: [] },
  },

  // ---------- The far regions ----------
  // Nim's story: she wishes on a candle for the wind to come back, and her floating candles,
  // who overheard, run off to find it for her. The biggest one becomes a caped "hero" on the
  // Temple Roof. They come home, and Nim and her candles make the wish together, as a team.
  nim_chimes: {
    id: 'nim_chimes', name: 'Stolen Chimes', giver: 'nim', minLevel: 19,
    text: "Th-the Blossom Fairies in the Whispering Glade keep stealing my wind chimes. They wear them as earrings. They look really good in them, which makes it worse. Shoo 15 of them away and bring back 6 of the feathers they leave lying about? (Where do fairies even get feathers?) As a, um, trade? Is that how trading works?",
    objectives: [{ type: 'kill', mob: 'blossomfairy', count: 15 }, { type: 'collect', item: 'sylph_feather', count: 6 }],
    rewards: { exp: 26000, gold: 700, items: [{ id: 'mana_elixir', qty: 5 }] },
  },

  elowen_wisps: {
    id: 'elowen_wisps', name: 'Kettle Lights', giver: 'elowen', minLevel: 20, prereq: 'elowen_dance', family: 'mage',
    text: "Our teacher's teapot only sang when the lid and the pot were warmed in wisp-light together. Yes, a magic teapot. Every mage has one, it's in the handbook. If I'm ever to give the lid back, it should be ready. Bring me 8 Wisp Flames from the Will-o'-Wisps in the Twilight Ruins, next door.",
    objectives: [{ type: 'collect', item: 'wisp_flame', count: 8 }],
    rewards: { exp: 32000, gold: 850, items: [] },
  },
  elowen_foxfire: {
    id: 'elowen_foxfire', name: 'A Fox-Fire Offering', giver: 'elowen', minLevel: 24, prereq: 'elowen_wisps', family: 'mage',
    text: "Past the Twilight Ruins, the Fox Shrine Path climbs to a little shrine on the top terrace. The foxes there grant courage, they say. Bring 10 of the little bells the Nekomata wear to hang at the shrine, and leave a prayer there for me. A long one. Use big words. I'll need it.",
    objectives: [{ type: 'collect', item: 'nekomata_bell', count: 10 }, { type: 'visit', map: 'shrine', above: 1000, x0: 3560, x1: 4480, place: 'the shrine on the top terrace' }],
    rewards: { exp: 77000, gold: 1900, items: [{ id: 'white_potion', qty: 20 }] },
  },
  elowen_lid: {
    id: 'elowen_lid', name: 'The Lid, Returned', giver: 'elowen', minLevel: 25, prereq: 'elowen_foxfire', family: 'mage',
    text: "I can't take it to her myself. My knees won't let me. My pride won't either, but mostly the knees. Will you carry the lid to Mira in Sprout Village? It's wrapped, so she can choose not to open it. Then come back and tell me what her face did. In detail.",
    gives: [{ id: 'parcel' }],
    objectives: [{ type: 'deliver', npc: 'mira', item: 'parcel', say: "The lid? She kept it, all these years? Oh, that silly, stubborn, dramatic witch. Go back and tell her to put the kettle on. I'm coming. I'm bringing biscuits, so she can't win." }],
    rewards: { exp: 64000, gold: 1600, items: [{ id: 'ear_25', qty: 1, variant: 'roll' }] },
  },
  vex_stage: {
    id: 'vex_stage', name: 'Quick Feet, Quiet Hands', giver: 'vex', minLevel: 18, prereq: 'vex_shadows',
    text: "The hammer's for a good cause, and that's all I'm saying. A good cause also needs boards. Heartwood, from the Puddle Kids' puddles in the Whispering Glade: bring me 8. Don't tell anyone what it's for. You don't know what it's for. Nobody knows anything. Act natural.",
    objectives: [{ type: 'collect', item: 'moss_stone', count: 8 }],
    rewards: { exp: 22000, gold: 580, items: [] },
  },
  vex_miko: {
    id: 'vex_miko', name: 'Miko Mischief', giver: 'vex', minLevel: 26, prereq: 'vex_stage',
    text: "Someone stole a hammer I stole. From ME. The audacity. Kitsune Miko, on the Fox Shrine Path: little fox ears, sticky fingers, no respect for professionals. Teach 25 of them some manners and get it back, before Tora counts her tools.",
    objectives: [{ type: 'kill', mob: 'kitsunemiko', count: 25 }],
    rewards: { exp: 97000, gold: 2400, items: [] },
  },
  vex_festival: {
    id: 'vex_festival', name: 'Opening Night', giver: 'vex', minLevel: 27, prereq: 'vex_miko',
    text: "Stage built, hammer found, conscience... loud. Take it back to Tora in Ember Crag, wrapped nicely. Say it fell into a pond for a year. Then come straight back: the show starts tonight, and I want you in the front row.",
    gives: [{ id: 'parcel' }],
    objectives: [{ type: 'deliver', npc: 'tora', item: 'parcel', say: "My good hammer! Polished, even. That rascal. Tell her I'll be at her show, front row, and she's buying the snacks." }],
    rewards: { exp: 93000, gold: 2300, items: [{ id: 'ear_25', qty: 1, variant: 'roll' }] },
  },
  brann_ruins: {
    id: 'brann_ruins', name: 'Where the Line Broke', giver: 'brann', minLevel: 22, prereq: 'brann_stand', family: 'warrior',
    text: "Twenty years ago I held the old gatehouse at the top of the Twilight Ruins, alone, all night. Picture it in black and white, with rain. By morning my shield was gone. Climb up there for me. The moon moths up there still ring the Moon Guard's dusk bells because nobody told them the war ended: settle 15 Moon Moth Bellringers on the way.",
    objectives: [{ type: 'visit', map: 'ruins', above: 310, x0: 0, x1: 660, place: 'the old gatehouse at the top of the ruins' }, { type: 'kill', mob: 'boneknight', count: 15 }],
    rewards: { exp: 120000, gold: 3300, items: [{ id: 'white_potion', qty: 10 }] },
  },
  brann_forge: {
    id: 'brann_forge', name: "The Smith's Secret", giver: 'tora', minLevel: 24, prereq: 'brann_ruins', family: 'warrior',
    text: "Shh! Don't tell him. That shield? I've got it. I was the scared recruit he held that gatehouse for. I went back for it years later, and it's been in pieces under my bench ever since, next to my feelings. Bring me 10 Bone Shards for rivets, and I'll make it whole. The Moon Moths line their nests in the crypt with them, so they'll have plenty.",
    objectives: [{ type: 'collect', item: 'bone_shard', count: 10 }],
    rewards: { exp: 130000, gold: 3500, items: [] },
  },
  brann_howl: {
    id: 'brann_howl', name: 'Howl at the Moon', giver: 'brann', minLevel: 28, prereq: 'brann_forge', family: 'warrior',
    text: "Tora told me. I can't hold it yet. Not after that night. I'd need a training montage first, and we don't have the budget. You carry it. Climb the howling rock on Moonlit Ridge with it raised, and calm 25 of Lupina's pack under it. If it still holds, maybe I can too.",
    objectives: [{ type: 'visit', map: 'ridge', above: 510, place: 'the top of the howling rock' }, { type: 'kill', mob: 'lupina', count: 25 }],
    rewards: { exp: 100000, gold: 2500, items: [] },
  },
  marlo_key: {
    id: 'marlo_key', name: 'The Brass Key', giver: 'marlo', minLevel: 23, prereq: 'tusk_trader',
    text: "Grandma's bathhouse key went missing on the Fox Shrine Path the night we fled. Nekomata hoard anything that jingles, so it's in one of their bell piles. I'd bet my cart on it. Not the jar. Never the jar. Bring me 8 Nekomata Bells and let's see.",
    objectives: [{ type: 'collect', item: 'nekomata_bell', count: 8 }],
    rewards: { exp: 54000, gold: 1500, items: [] },
  },
  marlo_spa: {
    id: 'marlo_spa', name: 'Spa Day', giver: 'marlo', minLevel: 31, prereq: 'marlo_key',
    text: "Serpent Springs, off the Crystal Cave. Hot pools, steam, Grandma's tiles. The Lamia still lounge in it like they own the place. They don't pay rent. I've asked. Clear them out and bring me 9 of their scales for new tiles. Then we open.",
    objectives: [{ type: 'collect', item: 'lamia_scale', count: 9 }, { type: 'kill', mob: 'lamia', count: 10 }],
    rewards: { exp: 62000, gold: 1600, cash: 500, items: [{ id: 'mochi_egg', qty: 1 }, { id: 'cash_casual_towel', qty: 1 }] },
  },
  lulu_winter: {
    id: 'lulu_winter', name: 'Winter Collection', giver: 'lulu', minLevel: 35, prereq: 'lulu_runway',
    text: "Snow season! For my winter line I need 8 Snow Gems from the Yuki-onna on Frozen Peak and 6 Cloud Manes from the Yeti Cubs up there (they shed like mad). You'll get the first parka, of course!",
    objectives: [{ type: 'collect', item: 'snow_gem', count: 8 }, { type: 'collect', item: 'wool', count: 6 }],
    rewards: { exp: 110000, gold: 2400, items: [{ id: 'cash_casual_parka', qty: 1 }, { id: 'cash_casual_mittens', qty: 1 }] },
  },
  rook_stars: {
    id: 'rook_stars', name: 'Wishing on Stars', giver: 'rook', minLevel: 45,
    text: "My old crew swears that at Starfall Heights, over the Sky Garden, you can catch a falling star. Calm 15 Comet Goldfish up there and bring back 6 Stardust. A sailor never stops wishing!",
    objectives: [{ type: 'kill', mob: 'starspirit', count: 15 }, { type: 'collect', item: 'stardust', count: 6 }],
    rewards: { exp: 140000, gold: 2400, items: [{ id: 'elixir', qty: 15 }] },
  },
};

// The main story's quests (data/story.js) live with the rest.
Object.assign(QUESTS, STORY_QUESTS);
// Cutscenes for the side quests that matter most (data/scenes.js).
for (const [id, scenes] of Object.entries(QUEST_SCENES)) QUESTS[id].scenes = scenes;

// Quests edited in Tengu Studio's data editor (docs/studio.md, "Data"; data/edits/quests.js), laid over the
// quests above, last.
applyEdits(QUESTS, QUEST_EDITS);
