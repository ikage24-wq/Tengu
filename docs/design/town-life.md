# Town life: the townspeople's brain (2026-12-02)

The player: "Need to add life and routine to the npcs in town ... realistic like skyrim"; "do all, should be the
standard ... they should be very very autonomous with very very very very detailed ai"; "the brain should be
massive, with everything they all should be possible to do everything ... they should feel true to life".

## The important people stay put (2026-12-02)

The player: "important npcs shouldn't move, they should do ur life on ur own spot". The named townsfolk (Mira, the
shopkeepers, the teachers, Malvina) live their whole day on their own spot, so you always find them where you expect:
they eat there, sit, read, chat with whoever comes by, greet you, and doze off on their stool at night (talking to
them wakes them). Everyone else (the residents) roams the town as below.

## What it is

Every person in a town (the named townsfolk like Mira, Pip and Kestrel, and the residents like Wren, Old Fennel or the
windmill team) lives their own day: they sleep at home and wake on their own rhythm, go to work, get hungry and eat,
get lonely and look for a friend, get bored and go do something they like, get tired and sit down, and react to the
weather, the hour, each other and you. Nobody runs a loop: every few moments each one weighs everything they could do
right now and picks what suits them, and anyone can do anything (a shopkeeper may fish off the bridge on her break, a
kid may sit by the fountain, the archer may buy bread).

The pets keep their own acts (the dog, cat and chicks are animals on their own rigs).

## A person

- **Who they are** (data/townlife/<town>.js): their home (a door, or a road out of town for those who live further
  out), their job (a post and hours, or a moving job: lamplighter, mail carrier, the windmill team), their
  personality (rhythm: early bird to night owl; sociable, diligent, curious, appetite, cheer, chattiness, bravery),
  their likes (foods, places, activities) and their bond with each other person (friend, rival, crush, family).
- **Needs** (0 full .. 1 urgent), drifting with the hours and their personality: energy (sleep), hunger, social,
  fun, comfort (sitting, shelter), duty (wanting to work).
- **Mood**, from their needs and what just happened (a good chat, rain, your gift, a festival).
- **Memory**: of you (met, how often you talk, what you've done that they saw or heard of, your outfit, your pet
  Mochi), of each other (who they last talked to and about what), and of the day (the rain this morning).

## What they can do (everyone, anything)

Sleep at home; wake and stretch; walk to work and work their post (a shopkeeper at the counter, Kestrel coaching at
the range, the lamplighter's rounds, deliveries door to door, the windmill team heaving); eat (buy bread at Poppy's
and eat it on a seat, cook at the stove); shop at any stall (browse, buy, carry it off); chat with a friend, gossip in
a little group, visit a friend's door and knock; stroll the lane; sit on a seat (fountain rim, the square's step, the
bench by the workshop); doze off sitting; nap under a blossom tree on a warm afternoon; read Posy's board; play (the
kids' hopscotch and tag, anyone may join); fish off the bridge; watch something (the windmill team, the archers, the
river); help (join the heave, carry a crate); practise archery; pick flowers; dance in the square on a happy evening;
shelter from rain under an awning or a door; leave town for a while (out the meadow gate to pick flowers, down the
Coinbridge road) and come back; and react: wave at you, cheer when you level up, back away from swinging weapons,
gasp at a boss being beaten, notice your new outfit, come over to see your Mochi.

## How they choose

Utility, like the adventurers' minds (world/adventurers/mind.js): every option is scored from the needs it meets,
the hour (their own rhythm), the weather, the place (is it free, how far is it), their personality and likes, their
bonds (who's nearby), and a little chance; they take the best few with weight, and keep at it for a time that suits
it, unless something more urgent comes up (rain, you, a scene). They walk there at their own pace along the lane, up
the ramps and over the bridge.

## Rules it keeps

- Shops and teachers always work: when a keeper is off, their stall has a bell; ring it (Up at the stall) and they
  come hurrying from wherever they are (from home in their nightcap at night).
- Scenes win: anyone a scene needs stops what they're doing and the scene walks them; afterwards they carry on.
- Cheap: it runs only for the map you're on; arriving later, a few hours of their day are caught up at once, so
  they're where they would be.
- Deterministic for tests (its own dice); every quest giver and shop always reachable (a test).
- The finished-town standard (CLAUDE.md): every remade town gets its people's lives.
