// The people (and pets) who live in each town and go about their day there, each tied to the
// town's own places: apprentices at Sprout's archery range (and a cat asleep on the plaza tree's bough), a sailor hauling crates to the ship at
// the harbor, trainees at the crag's dummies, students at the grove's rune circle. They're drawn
// from time alone (render/townlife.js), so they cost the world nothing.
//
//   kind     'person', 'kid' (a smaller person), 'cat', 'dog', or 'chick'
//   seed     picks a person's look; `look` overrides parts of it (the town's colours)
//   gear     what they hold (item ids)
//   act      what they do all day:
//     stroll  walk between a and b, pausing at each end (`speed`, `pause`, `carry` a crate)
//     chase   run between a and b, a kid's game; `lag` follows a playmate that many seconds behind
//     shoot   loose arrows from x at the targets' xs, one at a time
//     train   swing combos at a dummy in front of them
//     spar    trade blows with a partner facing them (`lead` takes the first swing)
//     smith   hammer at an anvil
//     cast    practise spells
//     read    read a book that floats in front of them
//     chat    stand and talk, facing `facing`
//     nap     (pets) curl up and sleep, at `y` if not on the ground
//     peck    (chicks) hop about between a and b
//     gag     a visitor's bit: walk between a and b and play one of `moves` ([move, face, secs])
//             at each end, in turn (facing `faceTo` if set)
//   when     [from, to] game hours: a visitor only in town then (Malvina's rounds)
//   lines    what they say now and then; `greet` when you walk up to them

import { NPCS } from './npcs.js';

// Malvina Grimsworth on her rounds of the island (her tower is in Sprout Village): a few hours of
// each game day in each of the other towns, up to no good, which comes out as some good.
const MALVINA = (over) => ({ name: 'Malvina', kind: 'person', seed: 66, look: { ...NPCS.malvina.look }, ...over });

export const TOWNSFOLK = {
  sprout: [
    { id: 'sp-apprentice1', name: 'Wren', kind: 'person', seed: 11, look: { outfitColor: '#bff0dc' }, gear: { weapon: { id: 'bow_50' } },
      act: { type: 'life', id: 'wren', x: 4370 }, lines: ['Steady... breathe...', 'Bullseye! ...almost.', 'Kestrel says aim small, miss small.'] },
    { id: 'sp-apprentice2', name: 'Alder', kind: 'person', seed: 23, look: { outfitColor: '#d9f7c7' }, gear: { weapon: { id: 'bow_50' } },
      act: { type: 'life', id: 'alder', x: 4345 }, lines: ['My arm hurts.', 'One more quiver, then lunch!'] },
    { id: 'sp-kid1', name: 'Pippa', kind: 'kid', seed: 37, act: { type: 'life', id: 'pippa', x: 495 }, lines: ["Can't catch me!", 'Tag, you\'re it!'] },
    { id: 'sp-kid2', name: 'Tobi', kind: 'kid', seed: 41, act: { type: 'life', id: 'tobi', x: 520 }, lines: ['Wait for meee!', 'No fair!'] },
    { id: 'sp-dog', kind: 'dog', seed: 3, act: { type: 'chase', a: 2530, b: 3070, speed: 62, lag: 1.5 } },
    { id: 'sp-elder', name: 'Old Fennel', kind: 'person', seed: 52, look: { hairColor: '#e9ebfa', outfitColor: '#e0cfff' },
      act: { type: 'life', id: 'fennel', x: 1215 }, lines: ['The well water is sweetest at dawn.', 'In my day, we shot with sticks!'], greet: ['Ah, a new face!', 'Mind the chickens, dear.'] },
    { id: 'sp-chick1', kind: 'chick', seed: 5, act: { type: 'peck', a: 1076, b: 1112 } },
    { id: 'sp-chick2', kind: 'chick', seed: 9, act: { type: 'peck', a: 1094, b: 1134 } },
    { id: 'sp-cat', kind: 'cat', seed: 2, act: { type: 'nap', x: 2848, y: 510 } },
    // The windmill team: with no wind, three villagers turn its sails by hand, heaving on a rope that runs over a
    // pulley on the tower up to the hub (render/sproutvillage/: the sails jerk round a notch with each heave). Once the
    // wind is back they go home (`unless`: the map's sproutWind).
    { id: 'sp-heave1', name: 'Bram', kind: 'person', seed: 61, look: { outfitColor: '#ffd0a8' }, act: { type: 'life', id: 'bram', x: 2890 }, lines: ['HEAVE!', 'Is it turning? It is turning!', 'My arms are noodles.'] },
    { id: 'sp-heave2', name: 'Dot', kind: 'person', seed: 67, look: { outfitColor: '#bfe0ff' }, act: { type: 'life', id: 'dot', x: 2912 }, lines: ['Ho!', 'Who stopped the wind anyway?'] },
    { id: 'sp-heave3', name: 'Lump', kind: 'person', seed: 71, look: { outfitColor: '#bff0dc' }, act: { type: 'life', id: 'lump', x: 2934 }, lines: ['Heave... ho...', 'Same time tomorrow?'] },
    // (with a brain: world/townlife/brain.js, data/townlife/sprout.js) the lamplighter, the post, the farmer
    { id: 'sp-wick', name: 'Wick', kind: 'person', seed: 83, look: { outfitColor: '#e0cfff', hairColor: '#3b3650' }, act: { type: 'life', id: 'wick', x: 2840 } },
    { id: 'sp-pell', name: 'Pell', kind: 'person', seed: 89, look: { outfitColor: '#bfe0ff' }, act: { type: 'life', id: 'pell', x: 900 } },
    { id: 'sp-hob', name: 'Hob', kind: 'person', seed: 97, look: { outfitColor: '#d9f7c7', hairColor: '#7a5238' }, act: { type: 'life', id: 'hob', x: 1082 } },
  ],
  harbor: [
    { id: 'hb-sailor', name: 'Bosun Gill', kind: 'person', seed: 61, look: { outfitColor: '#bfe0ff' },
      act: { type: 'stroll', a: 470, b: 1680, speed: 26, pause: 3, carry: true }, lines: ['Heave... ho...', 'Last crate. Probably.'], greet: ['Ahoy!', 'Mind your step, matey.'] },
    { id: 'hb-gossip1', name: 'Nell', kind: 'person', seed: 72, look: { outfitColor: '#ffd0a8' }, act: { type: 'chat', x: 480, facing: 1 },
      lines: ['Did you hear about the cave?', 'The captain\'s lost his hat again.', 'Fresh fish, half price!'] },
    { id: 'hb-gossip2', name: 'Dory', kind: 'person', seed: 83, look: { outfitColor: '#fff3a6' }, act: { type: 'chat', x: 526, facing: -1, offset: 3 },
      lines: ['No! Really?', 'Ooh, tell me more.', 'I saw shadows on the rooftops...'] },
    { id: 'hb-sneak', name: '???', kind: 'kid', seed: 94, look: { outfitColor: '#5a5878', hairColor: '#3b3650' },
      act: { type: 'stroll', a: 1420, b: 1800, speed: 34, pause: 2.5 }, lines: ['...', 'Nothing to see here.'], greet: ['Wasn\'t me!', 'Shh!'] },
    { id: 'hb-cat', kind: 'cat', seed: 7, act: { type: 'nap', x: 3284, y: 838 } },
    { id: 'hb-cat2', kind: 'cat', seed: 4, act: { type: 'stroll', a: 2090, b: 2640, speed: 20, pause: 5 } },
    // The honest harbour’s shady regulars (2026-12-02, the player: "add funny shady inhabitants that fit"):
    // Squint the lookout up on the warehouse roof, who never spots anything right.
    { id: 'hb-squint', name: 'Squint', kind: 'kid', seed: 41, look: { outfitColor: '#5a5878', hairColor: '#ffb070' }, act: { type: 'chat', x: 3196, y: 838, facing: -1, face: 'judging' },
      lines: ['All clear! ...I think.', 'Ship ahoy! ...no, a seagull.', 'Nobody’s coming. Definitely. Probably.', 'I see everything. Except my lunch. Where’s my lunch?'], greet: ['You didn’t see me up here.', 'Lookout on duty! Shh.'] },
    // Slick, opening his long coat to whoever passes: everything in it is "genuine".
    { id: 'hb-slick', name: 'Slick', kind: 'person', seed: 57, look: { outfitColor: '#6a5a7a', hairColor: '#2a2230' }, when: [6, 19], act: { type: 'gag', a: 2826, b: 2890, speed: 14, pause: 6, moves: [['vscheme', 'scheme', 3], ['vpoint', 'smug', 2.2], ['vswirl', 'smug', 1.8]] },
      lines: ['Psst. Wanna buy a watch? It’s a spoon. Tells time if you believe.', 'Genuine pirate gold. Chocolate inside. Still counts.', 'No refunds, no receipts, no questions.', 'Map to buried treasure! ...Under the fountain. Bring a spade. Don’t tell Rook.'], greet: ['Psst! Over here!', 'Friend! Have I got a deal for you.'] },
    // Earnest and Verity, two thieves on the boardwalk loudly agreeing how honest they are.
    { id: 'hb-earnest', name: 'Earnest', kind: 'person', seed: 63, look: { outfitColor: '#3a3a5a' }, act: { type: 'chat', x: 2180, facing: 1, face: 'smug' },
      lines: ['What a fine day to NOT steal anything!', 'Is that the captain? ACT NATURAL.', 'I have never once stolen a ship. This week.'], greet: ['Good day, honest citizen!'] },
    { id: 'hb-verity', name: 'Verity', kind: 'person', seed: 74, look: { outfitColor: '#7a3a5a' }, act: { type: 'chat', x: 2224, facing: -1, offset: 3, face: 'smug' },
      lines: ['Indeed! I, too, have stolen NOTHING.', 'My pockets? Full of honesty.', 'Whistle. Casually. Like honest folk.'], greet: ['Nothing to see! Nothing to take! I mean...'] },
    // Dabs, up on the galleon’s main deck, repainting her name. Again.
    { id: 'hb-dabs', name: 'Dabs', kind: 'person', seed: 88, look: { outfitColor: '#fff2e0', hairColor: '#c86a4a' }, when: [6, 19], act: { type: 'gag', a: 2330, b: 2430, y: 912, speed: 16, pause: 5, moves: [['vfluster', 'fluster', 2.4], ['vscheme', 'scheme', 2.6]] },
      lines: ['Third name this week.', 'How do you spell honest? One H? Two?', 'THE HONEST MAIDEN. Or was it MAIDON...', 'Nobody look at the old name. It’s wet.'], greet: ['Mind the paint!', 'Ahoy! Don’t touch the H.'] },
    // After dark Slick moves his business to the night market on the galleon's deck (render/harbor/ paints its stall).
    { id: 'hb-slick-night', name: 'Slick', kind: 'person', seed: 57, look: { outfitColor: '#6a5a7a', hairColor: '#2a2230' }, when: [19, 6], act: { type: 'gag', a: 2328, b: 2338, y: 912, speed: 6, pause: 7, faceTo: 1, moves: [['vscheme', 'scheme', 3], ['vohoho', 'ohoho', 2.2]] },
      lines: ['Psst. The night market’s open. Everything’s legal. Mostly.', 'Moonlight special: two spoons for the price of three.', 'Treasure maps! Freshly drawn! I mean, ancient.', 'Chocolate doubloons. Melt in your hand, not your purse.'], greet: ['Welcome, night owl!', 'Keep your voice down. It’s a very legal market.'] },
    // Gristle, mending nets at the rack: forty years at sea, one boot.
    { id: 'hb-gristle', name: 'Old Gristle', kind: 'person', seed: 31, look: { outfitColor: '#8a9ab0', hairColor: '#e8e4f0' }, act: { type: 'chat', x: 3456, facing: 1, face: 'tired' },
      lines: ['Forty years at sea. Caught one boot.', 'That boot’s still my finest catch.', 'Don’t touch the nets. They know things.', 'In my day the krakens were bigger. And politer.'], greet: ['Arr.', 'Mind the hooks, sprog.'] },
    // Morty, the warehouse’s guard, dozing by its doors (it’s definitely empty, so why guard it?).
    { id: 'hb-morty', name: 'Morty', kind: 'person', seed: 52, look: { outfitColor: '#a8b8d8' }, act: { type: 'gag', a: 3128, b: 3140, speed: 6, pause: 9, moves: [['emsleepy', 'sleepy', 7], ['vfluster', 'fluster', 1.6]] },
      lines: ['Zzz... nothing in there... zzz...', 'WHA- I mean, it’s EMPTY. Move along.', 'Definitely empty. I checked. I think.'], greet: ['Halt! ...Hello.'] },
    // Bilge, the docks' scruffy dog, trotting after whoever smells of fish.
    { id: 'hb-bilge', name: 'Bilge', kind: 'dog', seed: 9, act: { type: 'stroll', a: 3450, b: 3860, speed: 30, pause: 3 } },
    // Putting up WANTED posters of herself. Nobody takes them down; people keep framing them.
    MALVINA({ id: 'hb-malvina', when: [6, 10], act: { type: 'gag', a: 1306, b: 1340, moves: [['vpoint', 'scheme', 2], ['vohoho', 'ohoho', 2.2], ['vstomp', 'tantrum', 2.2]] },
      lines: ['WANTED: Malvina Grimsworth. Extremely dangerous. ...Is my hair nice in this drawing?', 'Have you seen this terrible villain? It\'s me. I\'m the terrible villain.', 'Someone FRAMED my wanted poster. In a nice frame. With a little bow.', 'Ohohoho! Pastel Harbor shall tremble! ...Is that crêpe stand open?'],
      greet: ['YOU! Minion! Act natural.', 'Ohoho! Fancy meeting you here.', 'Shh! I\'m on a villainous errand.'] }),
  ],
  crag: [
    { id: 'cg-trainee1', name: 'Rusk', kind: 'person', seed: 15, look: { outfitColor: '#ffb38a' }, gear: { weapon: { id: 'sword_50' } },
      act: { type: 'train', x: 262, facing: 1 }, lines: ['Hyah!', 'Take that, dummy!'] },
    { id: 'cg-trainee2', name: 'Brindle', kind: 'person', seed: 28, look: { outfitColor: '#ffd0a8' }, gear: { weapon: { id: 'axe_25' } },
      act: { type: 'train', x: 484, facing: -1, offset: 0.5 }, lines: ['One hundred and one...', 'My arms are jelly.'] },
    { id: 'cg-spar1', name: 'Hale', kind: 'person', seed: 33, look: { outfitColor: '#e0504d' }, gear: { weapon: { id: 'sword_50' } },
      act: { type: 'spar', x: 1908, facing: 1, lead: true }, lines: ['Guard up!', 'Again!'] },
    { id: 'cg-spar2', name: 'Kova', kind: 'person', seed: 47, look: { outfitColor: '#5a6fb0' }, gear: { weapon: { id: 'sword_50' } },
      act: { type: 'spar', x: 1952, facing: -1 }, lines: ['Too slow!', 'Hah!'] },
    { id: 'cg-smith', name: 'Cinder', kind: 'person', seed: 58, look: { outfitColor: '#c98e66' }, gear: { weapon: { id: 'axe_25' } },
      act: { type: 'smith', x: 3262, facing: -1 }, lines: ['Hot hot hot!', 'Tora says the blade sings when it\'s ready.'] },
    { id: 'cg-dog', kind: 'dog', seed: 6, act: { type: 'stroll', a: 1620, b: 2240, speed: 40, pause: 4 } },
    // Sabotaging the sparring: she "hid" the practice swords (polished them and put them back).
    MALVINA({ id: 'cg-malvina', when: [12, 16], act: { type: 'gag', a: 2060, b: 2110, faceTo: -1, moves: [['vscheme', 'scheme', 2.2], ['vstomp', 'tantrum', 2.2], ['vswirl', 'smug', 1.8]] },
      lines: ['I have sabotaged every sword in Ember Crag! ...I polished them. They gleam. It is UNBEARABLE.', 'Spar harder! Exhaust yourselves! ...Do stretch first, though.', 'I put HOT PEPPERS in the trainees\' lunch! They said it was the best chili they\'ve ever had.', 'Brann called me "a valued member of the community." How DARE he.'],
      greet: ['Minion! Did anyone see me?', 'Ohoho! The crag is MINE. For an hour or so.', 'Shh! Sabotage in progress.'] }),
  ],
  grove: [
    { id: 'gv-student1', name: 'Luma', kind: 'person', seed: 19, look: { outfitColor: '#e0cfff' }, gear: { weapon: { id: 'staff_50' } },
      act: { type: 'cast', x: 1796, facing: 1 }, lines: ['Sparkle... sparkle...', 'I made it glow! How do I make it stop?'] },
    { id: 'gv-student2', name: 'Orrin', kind: 'person', seed: 31, look: { outfitColor: '#bfe0ff' }, gear: { weapon: { id: 'staff_50' } },
      act: { type: 'cast', x: 1886, facing: -1, offset: 1.4 }, lines: ['Was that supposed to happen?', 'The runes are warm tonight.'] },
    { id: 'gv-reader', name: 'Sage Ilsa', kind: 'person', seed: 44, look: { outfitColor: '#c9a6ff', hairColor: '#e9ebfa' },
      act: { type: 'read', x: 604, facing: -1 }, lines: ['Hmm, chapter seven... oh. It flew off.', 'The books come back when they\'re ready.'] },
    { id: 'gv-lamp', name: 'Fen', kind: 'person', seed: 56, look: { outfitColor: '#fff3a6' },
      act: { type: 'stroll', a: 150, b: 390, speed: 16, pause: 4 }, lines: ['Fifteen spells. No, sixteen. No...', 'I only count them. Stopping them is somebody else.'], greet: ['Evening! Mind the broom.', 'If it floats, it\'s probably fine.'] },
    // (asleep on the Moon Tree's west bough)
    { id: 'gv-cat', kind: 'cat', seed: 8, look: { coat: '#3b3650' }, act: { type: 'nap', x: 1800, y: 590 } },
    // Brewing a dreadful curse under the moon tree. It keeps coming out as a lullaby.
    MALVINA({ id: 'gv-malvina', when: [18, 22], act: { type: 'gag', a: 2430, b: 2490, moves: [['vscheme', 'scheme', 2.2], ['vohoho', 'ohoho', 2.2], ['vfluster', 'fluster', 2.4]] },
      lines: ['Double, double, toil and... towel and bubble? Elowen, how does it GO?', 'I have cursed this grove with ETERNAL SLEEP! ...The owls say they feel very rested.', 'Moonlight, nightshade, the tears of a— oh, it\'s chamomile again.', 'Fear the night, for Malvina walks it! ...Not too late. I like my sleep.'],
      greet: ['Ohoho! A night stroll, minion?', 'You! Fetch me an eye of newt! ...Or a grape. Similar shape.', 'Shh! The curse is nearly ready.'] }),
  ],
  // Lantern Lagoon: Pearl at the noodle pots beside her twin, a sailor hauling the Sea Biscuit's
  // crates up from the cove, two kids racing the boardwalk, an old angler with his tide tables,
  // and a cat asleep on a roof terrace.
  lagoon: [
    { id: 'lg-pearl', name: 'Pearl', kind: 'person', seed: 91, look: { hairStyle: 'twintails', hairColor: '#ff8fb0', outfitColor: '#ffd6e6' },
      act: { type: 'chat', x: 2346, facing: -1 }, lines: ['Stir, stir, stir...', 'Coral! More bowls!', 'The broth is the secret. Shh.'], greet: ['Hungry? Coral takes the orders!', 'Bring us a fish and use our stove!'] },
    { id: 'lg-deckhand', name: 'Gully', kind: 'person', seed: 14, look: { outfitColor: '#bfe0ff' },
      act: { type: 'stroll', a: 800, b: 1170, speed: 22, pause: 4, carry: true }, lines: ['Crates for Brine...', 'Who packs bait in a crate this heavy?'], greet: ['Ahoy!', 'Mind the planks, they creak.'] },
    { id: 'lg-kid1', name: 'Kai', kind: 'kid', seed: 47, act: { type: 'chase', a: 1540, b: 2040, speed: 58 }, lines: ['Last one to the lantern is a soggy sardine!', 'I saw a turtle!'] },
    { id: 'lg-kid2', name: 'Mina', kind: 'kid', seed: 58, act: { type: 'chase', a: 1540, b: 2040, speed: 58, lag: 0.9 }, lines: ['No fair, you started early!', 'Nori says she caught a whale. She did NOT.'] },
    { id: 'lg-angler', name: 'Old Hake', kind: 'person', seed: 66, look: { hairColor: '#e9ebfa', outfitColor: '#c8d8a8' },
      act: { type: 'read', x: 331 }, lines: ['High tide at noon. Fish bite at the turn.', 'In my day the derby lasted all week.'], greet: ['The deep water off the point, that\'s where the big ones are.', 'Bait, lad. Always bait.'] },
    { id: 'lg-cat', kind: 'cat', seed: 7, act: { type: 'nap', x: 846, y: 726 } },
  ],
};
