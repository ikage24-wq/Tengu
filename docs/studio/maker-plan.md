# The Tengu Maker: a full game maker (plan, 2026-12-02)

The player: "I dont want just simple stuff, it needs to be a full game maker. where i can fully make maps create maps
create npcs script them, and then polish it to make it useful, to make it cohesive and coherent builder that anyone
can understand." Before that: "Deep search mario maker, super mario maker 2 etc. and find the best way to make
map/game/story/npc/effects/everything builder /quests also", and "the props and legit everything needs to be
controlled by the studio."

**The test it has to pass:** someone who has never seen the code makes a new area of the game from nothing (a map,
its look and far view, its monsters and spots, three people who live there and talk, a quest with a little story and
a scene), polishes it, plays it, and it is in the game, without anyone touching code. Everything they made follows the
game's rules by itself, and the Maker tells them in plain words when something doesn't.

## What the best makers teach (research, 2026-12-02)

- **Super Mario Maker 1 and 2** (Nintendo). Making is play: one button flips between making and playing, from where
  you are. The palette is small and every part *just works* where you drop it (it snaps, it stands, it combines: put
  wings on an enemy, a thing inside a block). Tezuka wanted "the act of creation itself" to be the fun part, with
  "hooks" you discover. Playful helpers (the eraser, the undo dog) and sounds on every action. Yamamura's Dojo
  teaches good design inside the game, 45 short lessons (fairness, no unfair traps). World Maker (a free update)
  strings courses into whole worlds on a small map grid. A story mode shows what good courses look like.
- **Dreams and LittleBigPlanet** (Media Molecule). Logic as *gadgets joined by wires* (sensors, logic, effects),
  hidden until you want it ("stealth create": you go deeper only when you're ready). Tutorials were the biggest
  success; the weakness critics named was too little design guidance and too few templates. One radial menu (the
  Popit) holds every tool.
- **Levelhead** (Butterscotch Shenanigans). Switches and receivers as the whole logic system, carefully limited so
  players' endless edge cases still work; makers plan levels like spreadsheets. Clear rules beat raw power.
- **Fortnite Creative / UEFN** (Epic). Every working thing is a *device* with events ("when someone steps on it")
  and actions ("open", "give an item"); you join one device's event to another's action by name, no code. Code
  (Verse) only extends a device when the options run out.
- **RPG Maker.** Every thing on a map is an *event with pages*: each page has conditions (a story switch is on, this
  chest's own switch A is on) and what the thing looks like, says and does then; the highest page that fits wins.
  Self switches remember "this chest was opened"; global switches remember the story ("BridgeFixed"). Beginners
  get it at once.
- **Skyrim's Creation Kit and The Witcher 3's quest editor.** A quest is *stages* (numbered 10, 20, 30, so one can
  be slotted in later), *aliases* (roles like "the courier" or "a bandit leader", filled when the quest runs),
  *objectives* shown to the player, and its dialogue and scenes. Witcher 3 draws a quest as a graph of nodes.
- **Ink, Yarn Spinner, articy:draft.** Writers write dialogue as text (lines, choices, conditions) and the tool turns
  it into the running conversation, so they think about the story, not the bookkeeping; articy keeps characters,
  places, quests and dialogue in one database.
- **Niagara (Unreal) and Effekseer.** Effects as a simple *stack* of ready-made modules for most work, a full graph
  only for the hard cases; build a spark shower once, reuse it everywhere.

## The principles the Maker follows (from the above, and the game's own rule book)

1. **Make and play are one place.** One key flips to playing from where you are, and back; nothing has to be saved
   or built first.
2. **Everything is a thing you can pick.** Map pieces, scenery, people, doors, spots, lights, effects, triggers: all
   picked, dragged, copied, removed and undone the same way, with the same small card.
3. **Everything just works where you drop it.** It lands on a floor, keeps its room, fits its place (ore by rocks,
   honey by the hive), lives (sways, breathes, reacts), and the rule book's checks run as you go, in plain words,
   with a button to fix it when there is one.
4. **Plain words, no code.** Logic is sentences: "When the player talks to Pip after quest Pip's Lunch is done, she
   says ... and gives ...". Dialogue is written like a script. Numbers only where a number is the natural thing.
5. **Depth when you want it.** The card first; "More..." opens the full panel; the Workshop has every expert tool.
6. **Learn by doing.** A guided first area, short lessons (the player's own rule book as lesson cards, like the
   Dojo), templates and finished examples to copy and change.
7. **It must be finishable.** Nothing is marked done until the Maker has played it through (an autopilot clears the
   quest, walks every floor, uses every door) and you have too, like Mario Maker's clear check.
8. **What you make is the game.** It saves into the game's data (never its code), and the game draws exactly what the
   Maker shows. No hand-placed numbers left in code for anything a maker might want to move.
9. **Cohesive.** One look (the game's pastel style), one way to pick and edit, one Save, one Undo, one place that
   says what's unfinished, the same words everywhere.
10. **Delight.** Little sounds and bounces as you place things, the helpers have personality, building should feel
    like playing.

## One model for everything

- **World** - regions, the maps in them, the doors between them, level ranges, music. (World Maker.)
- **Map** - its ground, floors, climbs, water, zones, far view layers, scenery, lights, life, monsters (packs and
  how many a screen), gathering places, doors.
- **Thing** - anything placed on a map: a place (x, y), a look, *pages* (conditions, then its look, words and
  actions: RPG Maker's model), and *events* ("when stepped on", "when talked to", "when the bell rings")
  joined to actions on other things (Fortnite's model). Props, doors, chests, signs, switches, lamps are things.
- **Person** - a thing with a character: their look (the game's character maker), their talk look (their own
  bubble, tag and window), voice, their day (home, work, needs, friends: the town brain), their pages and lines.
- **Quest** - stages (10, 20, 30...), roles (the people and things it uses, filled from the world), objectives the
  player sees, rewards, the dialogue and scenes at each stage, and story flags it sets.
- **Scene** - a cutscene as steps in plain words (the Scenes tool already does this).
- **Flag** - a named story fact ("Mochi came home", "the wind is back"), set by quests, scenes and actions, read
  by pages and conditions.
- **Effect, sound, light** - from libraries, layered and tuned, then reused.

## The Maker's six rooms

1. **World** - the world map with every map as a card; make a new map from a template (meadow, town, forest, cave,
   room...), draw a door by dragging from one map to another, set the region's levels and music.
2. **Map** - Build / Play / Check as now, plus: shape the ground and water by drawing; the far view built in layers
   (sky, far, middle, near, the band behind the floor), each with its life; painted scenery for painted maps
   (trees, landmarks, gates) placed and tuned like props; monster packs placed by area with the spawn checks live;
   gathering spots dropped on the places they belong; the map's life measured as you go.
3. **People** - make a person (look, name, talk look, voice), place them, give them a day (home, work, where they
   eat and chat), their pages (what they do and say when), their lines (written as a script), their shop or
   service. Talk to them in Play at once.
4. **Story** - the quest board: a quest as cards along its stages, each stage with what the player must do, what
   people say, the scene that plays and the flags it sets; roles picked from the world; rewards on the money
   scale; the whole chain shown as a path. The clear check plays it through.
5. **Look and feel** - effects as a stack of ready modules on a timeline (the Effects tool), sounds from the
   library, lights, music cues, the map's life; presets saved and reused.
6. **Check and ship** - everything unfinished in one list in plain words (rule cards with their fixes), Before &
   after, the autopilot run, the speed check, the review board for the player's answers.

## What exists already (Tengu Studio) and what's missing

Already there: the easy studio (Build / Play / Check, a parts tray, kits, starters, the nature brush), Room and
Layout editing, the Art and Colours tools, Animation on the rig, Effects on a timeline, Scenes as plain steps, Boss
fights, Data (items, monsters, quests' fields, townsfolk lines), Check / Audit / Rules, the Stuck finder, Balance,
Task placer, Map drafts, Notes and the review board, Playtests, Capture.

Built since (2026-12-02), phases 0-5:
- Painted maps' scenery, far view and water are map data, placed and tuned in Build and Layout (Petal Meadow first).
- The thing model in the game: signs, levers, plates, bridges, chests with rules (when / if / do), story flags and
  per-thing memory, pages that change with flags or quests (Gadget kit).
- New map in four clicks from a look-alike place; the Far view builder; the life probe and the alive, far-view,
  spots-fit and spawn-spread checks.
- People maker: look, talk look, day, pages, lines written as a script (a blank line turns the page).
- Quest maker: chains with story flags in plain words (offered only while a flag is on or off, flags set when taken
  and done) and a "Can it be finished?" walk-through; ending scenes per step.
- World maker (World map tool): the island as the game shows it; drag a place to a new spot, Shift-drag between
  places to join them with a door each way (saved in both maps' layouts), region and levels per place.
- Maker guide: "Your first area" steps that tick themselves from the game's data, with the Mochi helper; the rule
  book as lesson cards (why, how, and whether the open map keeps it).

Still missing: music per map in the World maker; templates of finished small areas to copy; a plain-words sweep of
every tool; dialogue choices (branching answers) in people's scripts.

## The build, in phases (each ends with a check the player can see)

- **Phase 0, the ground under it** - every painted thing in map data and editable (Petal Meadow, then Sprout);
  gathering spots on their places; the thing model (pages, events, actions) in the game's runtime with the first
  things (sign, chest, switch, door lock). *Done when:* nothing on a painted map is a hand-placed number in code,
  and a chest that opens once works without code.
- **Phase 1, Map maker complete** - new map from a template, ground and water drawing, the far view builder,
  scenery placing for painted maps, monster packs by area, the life probe in Check. *Done when:* a small new map
  made only in the Maker passes every check and plays.
- **Phase 2, People maker** - make, place and talk to a new person; their talk look, day and pages; lines as a
  script. *Done when:* three new people live on that map, each with their own day and words, made without code.
- **Phase 3, Story maker** - the quest board (stages, roles, objectives, rewards), flags, dialogue scripts with
  choices and conditions, scenes hooked to stages, the autopilot clear check. *Done when:* a three-step quest with
  a scene is made, cleared by the autopilot and by hand, and shows up in the game's quest log.
- **Phase 4, World maker** - maps and doors on the world map, regions and levels, music. *Done when:* the new map is
  joined to the world by dragging a door and you can walk there from Sprout.
- **Phase 5, Polish and teach** - lesson cards from the rule book, a guided first area, templates and examples to
  copy, the Maker's sounds and bounces, every word checked for plainness. *Done when:* someone new follows the
  guide and makes a small area alone.
- **Phase 6, the proof** - a brand-new small area of the real game made entirely in the Maker, start to finish;
  every rough edge found on the way fixed in the Maker itself.

Each phase is several sessions of work; a phase starts only when the one before it passes its check.

## Sources

- Super Mario Maker 2: https://en.wikipedia.org/wiki/Super_Mario_Maker_2 ; World Maker:
  https://www.mariowiki.com/World_Maker ; Yamamura's Dojo: https://www.mariowiki.com/Yamamura%27s_Dojo
- Super Mario Maker (Tezuka on creation as the fun part): https://en.wikipedia.org/wiki/Super_Mario_Maker ;
  https://time.com/4030885/super-mario-maker-nintendo-wii-u/
- Dreams toolset: https://www.gamedeveloper.com/design/how-media-molecule-designed-a-fun-and-robust-toolset-for-i-dreams-i- ;
  https://venturebeat.com/business/dreams-hands-on-how-media-molecule-builds-plays-and-changes-the-game/ ;
  https://gameinformer.com/review/dreams/bringing-your-imagination-to-life
- Levelhead: https://blog.bscotch.net/post/levelhead-solving-the-play-problem-for-user-generated-content/ ;
  https://shacknews.com/article/107551/levelhead-interview-discusses-the-challenges-of-custom-level-creators
- Fortnite devices: https://dev.epicgames.com/documentation/en-us/fortnite/direct-event-binding-in-unreal-editor-for-fortnite
- RPG Maker events: https://rpgmakerofficial.com/product/MV_Help/page/01_09_01.html
- Skyrim quests: https://ck.uesp.net/wiki/Bethesda_Tutorial_Quest_Aliases ; Witcher 3 quest editor:
  https://cdprojektred.atlassian.net/wiki/spaces/W3REDkit/pages/6327742/HOW-TO+Use+quest+nodes
- Dialogue tools: https://medium.com/@haikus_by_KN/authoring-interactive-narrative-in-twine-2-vs-ink-a-quick-and-dirty-comparison-using-examples-e695eb4dfc3e
- Niagara: https://dev.epicgames.com/documentation/unreal-engine/key-concepts-in-niagara-effects-for-unreal-engine
