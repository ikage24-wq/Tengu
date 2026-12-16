# Tengu: notes for working on the game

A pastel chibi 2D side-scroller MMO-style RPG in vanilla JS canvas (no build step). `npm test` runs the
`node:test` suites; `npm start` serves the game at http://localhost:8000. README.md has the game and the
source layout.

Each rule here is one or two lines. The why, the player's exact words, dates and code details behind
every rule are in `docs/rules-history.md` (the full book before the 2026-12-10 tidy); look there when a
rule needs its background. When the two differ, this file wins.

## How rules work

- **Rules are living.** The newest word wins, the same day: update or retire the old rule text when the
  player changes their mind. Each rule lives in one place; fold a correction into the rule it belongs to
  instead of adding one beside it. Prefer the craft principle over one character's details (one
  character's taste is never everyone's default). Small fixes (wording, merging, dates, tool names): just do
  them and mention them. A rule the player set on purpose that clearly makes the result worse: the better
  result wins (2026-12-13: "my rules might be horrible so if the thing is better my bad rule shouldn't
  apply"); say in the report which rule was set aside and why, and fix its text. This covers rules, not
  the player's picks (a look, name or design they chose), and anything that can't be undone still gets a
  question first. Never quietly ignore one.
- **A new rule rechecks old work:** list what breaks it and work down the list; never fix silently or forget.
- **New checks only where they earn their place:** a check or test only for a bug that keeps coming back
  and is hard to see by eye; a one-off gets fixed and looked at. Checks advise; the eye, the player and a
  live run decide on looks. Never switch a check off or loosen it to pass; a wrong check is reworked or
  retired with the player's OK, said plainly.

## Start here: the order of work (written 2026-12-13 after a full audit; read it before every job)

**Why this section exists.** The player: "it takes forever to finish something and sometimes it doesn't even
come out good". Measured that day: the machine checks are quick (monster check about 1 minute, map check 20 s
to 2 minutes, the whole test suite about 3.5 minutes). The time went somewhere else: work built past the point
where the player would have said no (two Lv 48 monsters dropped in one day, both after their moves were made),
parts redesigned that nobody asked to change, checks trusted over eyes, and probes built by hand when a tool
already existed (a film by hand: 30+ minutes; `mobfilm.mjs`: 2 minutes). So the order below is about showing
the cheap thing early and stopping at the stops. **Do not shorten it by skipping a stop, and do not lengthen it
by adding rounds, sheets or checks of your own.**

**Every job, first five minutes**
1. `node tools/studio/status.mjs`, then the memory note for this job and the notes it links (lessons from the
   last time this kind of thing was made live there, not here).
2. `node tools/studio/find.mjs <words>` before building any probe, sheet, film or test page by hand.
3. Say in one or two lines what will be made and where the stops are. Then start.

**A field monster** (one at a time; a remake or a replacement)
- *Step 0, in words:* its slot (level, map, drops and quests that need it) and one idea that fits the place.
  A replacement is a new creature from the map's theme; a newer monster that only lacks quality keeps its idea
  (ask if unsure which). Check it against the cast for look-alikes. No sketch sheets.
- *Step 1, the head:* its own base copy (`new-monster.mjs`; an animal gets a base that fits an animal, never a
  person rig dressed up). Face options (and hair or coat) drawn in its real head as a style switch.
  **STOP 1: the player picks.**
- *Step 2, the body and the walk:* whole body, both arms showing, standing and walking in a real map at game
  speed (`mobfilm.mjs <id> --only=rest,walk,turn`). No front view is drawn for it.
  **STOP 2: no moves until the player OKs the walk.**
- *Step 3, the moves:* its own moves, a hurt flinch and the brace, one film. **STOP 3: the player's yes.**
- *Step 4, into the game (only after the yes):* every data field rewritten (gait, speed, size, stats; keep
  level, map, game id and the drops quests need), its size beside the hero, old art folder to `tv-archive`,
  the tests near the change, the full suite once, the speed check once, commit, memory note updated.
- *Before each STOP:* the monster check under its GAME id (the Honeypaw is `puffle`), then my own eyes on
  every sheet at game size: is any part hidden, missing or stuck on? Passing checks is not looking right.

**A map remake:** the recipe under Maps (three drafts on one sheet is its first stop). **A boss:** the list
under Bosses (concept, face and hair options, final art, then acts and fight, each a stop).

**What runs when** (one rule; it replaces every older "run X after Y" line that disagrees)
- *While trying things out:* nothing but looking. No suite, no speed check, no nightly.
- *Before each showing:* this job's own check only (`mobcheck`, `mapcheck`, `bosscheck`, or the job's own test
  file) plus my own look at the film or tiles.
- *After the player's yes:* `affected.mjs --run`, then the full suite once, the speed check once, then commit.
- *One known shaky test (not this job's fault; rerun once before believing a fail, never edit it to pass):*
  "monsters never gather in a heap" (tests/habits.test.js) fails about one run in five when the PC is busy;
  something in the monsters' logic reads the real clock. Fixing it properly is on the list. (The other old
  shaky one, the ore polish at Tora's, was a random roll inside the test itself; fixed 2026-12-13.)
- *A test must give the same answer every run:* no random roll and no real clock inside a test; pass a fixed
  roll in. A test that fails at random teaches every session to ignore red.

**When it goes wrong**
- After a "no", slow down. Hurrying after a rejection made the next round worse every time.
- Change only what was pointed at, one fix a round. Never redesign an approved part unasked: twice a turn's
  front view was "improved" unasked and came back "much much much worse" (2026-12-12 and 13).
- A third fix stacked on the same part (shoulder patches, moved layers) means the base is wrong: stop and say
  so instead of patching on.
- "Not bad, but..." is a new round, never a pick.
- A check that stays red on something the player approved knowing about it: write it in that monster's memory
  note with the player's words, so the next session does not chase it. Never loosen the check for it.
- Clean up at the end of the job: your own scratch files (`tests/_nb_*`, `tools/zz-*`) are deleted or named in
  the report, never left for the next session to wonder about.

**Notes for whoever edits this book next** (so it is not made worse)
- The stops, the "what runs when" order and the "when it goes wrong" list each came from a real failure with
  the player's own words behind it (docs/rules-history.md and the memory notes). Reword them, never drop them.
- Adding a rule: fold it into the rule it belongs to. This book got slow once from rules sitting side by side
  that disagreed (checks "before showing" in one place, "only after approval" in another).
- Adding a check or test: only by the rule in "How rules work". Say how long it takes. A check that takes
  minutes gets a quick mode. A check may never read an empty result as a pass.
- Menus are menus: lists called "idea menu" or "pick from" are choices, not a to-do list to complete.

## The game the player wants

Fun, cute, complete, lots of side content, nothing tedious, good looking, smooth and HD, no clutter, no low
quality or lazy art, rigging or animation. It's a grind by design (long chase, fodder in reward systems).

- **Match the real thing:** before animating anything, write 3-5 things the real motion always does and
  check every frame against them; style goes on top of real motion, never instead of it.
- **Things work the way they look:** ladders climbed on their rungs, doors open first, cups held by the
  handle; sounds match their source.
- **Make no mistakes:** the player should never find a bug. Before anything is shown: its own tests pass;
  it's tried live with real key presses in every case (each direction, ground and air, cancelled, by a
  wall, with several monsters); looked at frame by frame at game size; checked for jumps and pops. Say
  plainly what isn't checked yet. The full suite runs once, after the player's yes, right before the commit.
- **Nothing tedious:** no waiting with nothing to do, no walking back over empty ground, no button-mashing
  to progress, at most two menu steps for common things, no progress lost to bad luck. (The garden-only
  Mochi clock stays.)
- **Side content is complete or not in** (a start you find in play, a middle that matters, an end goal),
  played once from a fresh save; **side content links up** (each feeds another; every region has something
  besides fighting).
- **One HD standard:** no old low-res art beside HD; keep a list of old-way art and remake it.
- **Every prop has a job** (landmark, usable, a district's hero piece, framing), in small groups with open
  ground; clutter judged live at real size.
- **The Manor is the quality bar, never the look:** each place keeps its own style, era and joke (mixed eras
  are fine, the game is funny). Match the craft: one clear focus per screen, quieter background than play
  layer, grouped props, nothing floating/overlapping/cut off, light with depth, clean finish, readable paths.
  Mess is fixed by taking away and grouping, then polishing.
- **Never generic:** no stock box, plain pill tag, default font, template icon or one-size bubble. Every UI
  piece and prop is designed for its owner; shared things get a designed base each owner dresses. People's
  talk looks: `src/ui/talkskin.js`. **Text never leaves its box** (`tagLayout`/`headerLayout`/`bubbleLayout`,
  tests/talkskin.test.js).
- **No useless features:** before building anything, check it helps play; if not, say so in a sentence and
  offer a better version or skipping it. Don't bring back the 2026-10-31 removals or the homestones.
- **Fun is checked live:** one real play with a fresh character, real keys, before it's done.
- **Funny, goofy, satirical writing:** parody RPG/MMO habits, town life and anime/movie clichés, never copy
  a specific work; jokes grow from each character's own personality; each story lands one sincere beat.

## Maps

- **Tall and zoned, MapleStory style:** main hunting maps climb high (8-14 floors ~80 px apart), zones by
  height with their own look and monsters, exits on different floors. Size per map, not by kind; towns and
  linking maps can be big if every floor has a reason. **Layouts vary**: tall climb, side by side, sky
  islands, descent, valley, surface and underground; no two neighbours share a shape, no stamped rows.
- **Core rules, every map:** hunt in a loop; room to fight; safe arrival (no monsters at portals); a landmark
  per zone; adventurers use the whole map; day and night on the game clock (`world/calendar.js`); monsters
  live there (a habitat, not a spawn list); fishing spots are quiet nooks no monster reaches; towns split
  into districts with a feel; shops, stove and instructor within ~850 px of the plaza, nothing important up a
  ladder; spots for fishing, mining and gathering that fit the theme.
- **Idea menu, pick per map (none required):** a secret; maps heal as you hunt; a fun moving part (bouncy caps,
  vines, clouds, zip lines, updrafts); an area boss nest; the next map showing in the far view; weather that
  changes play a little; a quick way back (slide or zip line, never a portal stone).
- **Props sized for the small heroes:** homes, shops, signs, towers drawn against the chibi's height; climbs
  keep their height. Doors, chairs, beds fit the hero.
- **Indoors is indoors:** no critters, petals, weather, sky or outdoor sounds in a room; outside only through
  windows/doors; the room's own painted floor (`look.floor: 'painted'`), walls and a ceiling, `indoor: true`.
  Indoor platforms are architecture (balconies, shelves, catwalks).
- **Every map and dungeon has its own gate or door and seal,** never the woodland one.

- **Easy to run:** holding left or right crosses any ground at full speed; slopes up to ~0.65, rounded at top and
  foot; steeper is a ledge or a cliff and looks like one. Walk each map once without jumping before showing it.
- **Few animals:** four or five small ones a map at most, each with a reason in the place's story; life comes from
  light, water, fire, cloth, leaves first (the player, 2026-12-15: "need to chill on the added ... critters").

**The map design notebook,** `docs/design/map-design.md`: read it before designing a map, add to its log after each.

**The map remake recipe** (every remade map; the Windy Canyon and Dawnlight Beach are the current models, and the
model moves when a better remake lands):
1. *Design first, from scratch:* the old layout is no template; keep only level band, neighbours, monsters,
   people and quest story. One landmark with the place's joke, one clear heart. Send concepts as one sheet of
   three drafts (each with two play-zoom close-ups and the hero at true size); roomy, districts by purpose.
2. *One layout list:* `render/<map>/layout.js` read by the art, the map data and the checks; in the crowding
   check's `PAINTED_LAYOUTS` with a sync test (painted ground = walked ground).
3. *Painted once, in the place's own style,* new HD props for every map (never reused drawings, for now).
   Quality, not busyness: no rows of identical ovals or dots; small detail unoutlined; thin outlines in each
   thing's own darker colour; grass as blades. Ore spots are the painted mining rock (`render/orespot.js`).
   Lettering with soul (`render/lettering.js`, tests/lettering.test.js). Floating things have water under
   them; solid painting under anything you stand on; a painted joint wherever ground changes kind.
4. *Alive, measured:* every layout thing has `life` (tests/alive.test.js); plants and props move and react
   to passers-by; critters on the rig. `lifeProbe()` on every screen: at least Sprout's level (~0.3), the
   Canyon's (~0.5) where possible. Monsters don't count.
   - *A far view with depth:* at least four painted layers (`BACK`), neighbours showing, life in three.
   - *Every spot where it belongs:* ore at rock, wood at trees, fishing at a jetty (`SOURCES`,
     tests/gathering-fit.test.js); never on an empty floor.
   - *Monsters spread right:* 48 px apart on a ledge, no heaps (tests/habits.test.js); remade fields spawn by
     the field rule (`spawnRule`, lay()), never hand lists; per-screen count never drops.
5. *Every state:* day and night, before and after its story beat, every scene restaged and played.
6. *Placed by the lock, merged, planted:* props stand where `lockAll` (`render/lock.js`) puts them; joined parts
   are one piece with one outline; everything on a floor is planted (cut at the floor line, grass tucked
   round, `grounded()`/`PLANTS`, tests/planted.test.js), under water too. Prop ends are blunt round noses,
   never thin points (watch `cr()` overshoot on uneven points; `clip:` needs `lineClip:`). Signs fit their
   words. One build of the same stuff is drawn as one (`pc.family`).
7. *Self-check before showing:* `node tools/studio/mapcheck.mjs <map>`; crowding, grounded and sync tests;
   the tips check (or `tipProbe`) empty or every finding judged in close-up (stuck-on, set-down, sunk are
   never "fine"); then render the whole map as 2x tiles without the hero and look at every tile yourself;
   doors on their floors; people standing on floors; day and night; no text out of its box; a Before &
   after; speed check clean; a real walk with real keys through every door. Map films are plain
   walk-throughs (no attacking, no monsters). Only then show it, with pictures.

**The finished-town standard** (Sprout Village is the worked example): the landmark acts out the town's joke;
every working piece painted in town style keeping its life; varied ground; every exit a painted doorway with
a peek and its own sign; water and stalls with life; far landmarks on their own ground; night and every story
state looked at; nothing floating or blocked; every scene and resident restaged; a real walk.

## Combat (every job, every new skill)

The model is a platform fighter you can hack and slash in (Smash Ultimate and DMC feel), built on real frame
data. Details, numbers and code names: `docs/rules-history.md` "Combat rules"; tests in tests/feel.test.js,
tests/melee.test.js, tests/anim.test.js.

- **Feel, every job** (`world/feel.js`): dodge (Shift; untouchable for most of it, cancels a move only once its
  blow is out); just dodge (a split-second freeze, a whiffed monster reels, next blow a sure crit; bosses don't
  reel); jump cancels on a landed blow, buffered jump; no lost presses; short hop, fast fall, coyote time, eight-
  way air dodge, Enemy Step.
- **Monsters only flinch** (2026-12-12, the player): a blow holds one reeling a moment and pushes it a little
  (a big one skids it along the floor); never launched, juggled, spiked, knocked down or sent flying. After a
  string of six it braces (super armor, 1.4 s) and hits back. Launches, juggles and knockdowns are the duel's
  stand-in's only. Bosses never flinch. world/mobs.js onlyFlinches; tests/feel.test.js.
- **No screen effects in fights:** no shake, camera punch, slow motion, dim, tint or screen flash (the short
  per-blow hit freezes stay). tests/no-fight-shake.test.js.
- **No hard crowd control:** no stuns, freezes, sleeps, roots or pins from moves; hitstun is the control (and
  in the duel knockdowns, launches and throws). A slow is fine.
- **Never limit fun:** no once-per-combo or press-blocking rules; fix loops Smash style (stale moves, damage
  scaling, end lag, real defence).
- **One button and a direction:** each direction starts its own Z string; mash Z through five steps to a big
  finisher. A short three-hit air string. Blows hit where the blade is; a monster is never thrown out of the
  blade's reach. Light blows barely move it; she is never pushed back by her own blows; a whiff leaves her open.
- **Frame data and commitment:** every move in frames (startup, total, link, end lag), true combos via
  hitstun, damage falls off with length and repeats, mashing never the best move.
- **Hits land on the animation,** presses are buffered; each move answers on the frame you press.
- **Her cuts as drawn:** the cut ends on the blow's frame; no blade passes under her on the ground; blade
  angles written one way round; effects placed from where the drawn blade is (`bladeAt`), never a set height.
- **Her attacks on the combat joints** (her look, face, hair, walk and idle stay): both hands for big swings,
  head and twin-tails lag, the big guard never sinks into the floor, Skybreaker's key pose at the top.
- **Game skills are MMO hotbar skills:** own key, own cooldown, learned by level; a skill can cut in once a
  Z blow lands and Z picks the string back up. Teleports have no cooldown. MP on top is still undecided.
- **Grab is duel only.** The duel (`tools/zz-duel.html`, world/duel.js, duelbrain.js) is a test bed for the
  real combat and keeps its own no-cooldown Smash rules; leave it alone until the player brings it up.
- **Watch pro plays = rebuild the combat:** study only the fighting, from any game, then redesign freely
  without asking move by move; learn the craft, never copy moves, names or looks.

## Jobs

- **Four base jobs, made from scratch:** Warrior, Archer, Mage, Thief (all done); themed advanced jobs later.
  Nothing reused from retired jobs (moves, effects, gauges, skills, git history); never audit retired jobs
  (`RETIRED_JOBS`).
- Every job gets the whole feel, a full moveset (jab, tilts, dash attack, aerials), a dodge and hotbar skills;
  plain classic look until the advanced jobs.
- **A job never replaces the weapon:** the equipped weapon is drawn as it is; a job's theme lives in its moves
  and effects.
- **Its own idea, never generic:** every move is drawn for what the job is; reuse the engine, never the
  motion; effects in the job's own colours and shapes.
- **Summons:** a person-shaped summon is built on the player character with a new rig, new animations and a
  new look (new hair, new clothes, never the game's existing styles); an animal summon goes on the creature rig.

## Art and animation

**Quality bar:** the newest approved work the player liked. If something reads plain, rigid or default, it
isn't done. Always ship the improved version; never make a place or character worse (Before & after).

- **Freedom for polish, check-ins for real choices:** clearly better polish needs no asking; real choices
  (an idea, a look, how it feels, what's next) get 2-4 concrete options with my pick first and samples.
- **Concept rounds for monsters and bosses:** one concept for the whole design fitting its place and theme;
  face and hair options (three or four, clearly different) are drawn the way Lady Fubuki's were (her process
  and finish, never her person rig for a creature): in the character's own head at the game's best finish, as
  a style switch (`EYE_STYLES`/`HAIR_STYLES`, runner `styles <id>`). Never quick placeholder sketches
  (2026-12-11: "it's horrible horrible"), never a lineup sheet of several monsters ("that made bad monsters and
  bosses"). Never ask what an OK'd concept already shows. Build what was picked, part for part; the picked
  concept is a placeholder and the final art is drawn fresh at full detail.
- **The research** (`docs/art/research/`, ~350 sources) is there to look things up when a question is open,
  not a reading list.

"(test)" marks a rule a test holds (tests/rig.test.js, placement.test.js, session.test.js,
art-standard.test.js); things that broke a rule when its check was written sit on that test's KNOWN list
until fixed. Everything else is checked by eye on strips, close-ups and a real map.

**Rigs**
- Joints bend the right way (test); hands really hold things (test); nothing comes apart at the joints (test);
  feet stay planted except when stepping (test); limbs keep their length (test); the neck has limits (test);
  joints pivot at real joints; feet follow slopes; hands have shapes; layer order never flickers.
- **Re-rig freely** (grip, poses, fidgets) to make motion read; never the weapon's size, shape or look.
- **Readable:** the face stays clear at rest; during a move a hand or a held weapon may pass in front of the
  face or head (drawn whole, never cut out round the head), but no tip pokes out of the hair.
- **Checked moving, then shown:** one film from the film tool (`mobfilm.mjs`, 2 minutes; it saves the film and a
  frame sheet per part) watched by me first, then sent. Extra close-up strips only where a part moves a lot.
  (This replaced "a strip of moments and a hold sheet for every move" on 2026-12-13: the player had said of
  that way "this went long, make the next ones faster", and hand-made sheets took 30+ minutes a round.)

**Motion**
- **Fluid:** anticipation, a clean strike, follow-through and settle; every change eased (never snaps or
  switches on/off); phases from a thing's world place or id, never screen position. Never `time * (changing
  speed)`: carry a phase forward (tests/clock-speed.test.js).
- **A bit of bounce, not much:** fluid and eased, small overshoot at real beats, damped springs; no big squish,
  no wobbly hovering, no jiggle on everything. This beats any older rule asking for more bounce. Squash and
  stretch is allowed when subtle and tied to real events (lift `rigid` per move, never all at once).
- **Never stiff:** parts on their own timing, a face for every beat; acting with the whole body, expressive
  and themed to the character, judged on film.
- **No front views for monsters** (the player, 2026-12-16: "Don't do front view for monsters"): never draw a new one, also
  not for a monster standing in a map's scenery; a new one goes on BEFORE in tests/turns.test.js. The ones that already turn
  through one keep it. Your own hero turns instantly.
- **Small map animals that aren't monsters** (crabs, fish, birds) turn through a front view, never a flip; grass leans
  through upright (`render/turning.js`, tests/no-flip.test.js).
- **Never a moonwalk (2026-12-12):** turning round mid-walk, a monster never travels against the way it is drawn
  facing (the game holds it till its drawing faces the new way: world/mobs.js turnAndEase, m.faceDrawn), and a foot
  on the ground never slides, turning mid-walk or where it stands: feet stepped by the ground really covered, a
  lifted one always finishing its step, the feet trading places mirrored where the drawing changes sides, never faded
  out while the body still moves (tests/moonwalk.test.js; recipe in render/mossowl/base.js, standing feet in
  render/gargkid/base.js, render/snowgirl/index.js walkOf).
- **Unique moves, many frames:** never reuse another monster's or the base's moves, idles or effects; read
  other code only for plumbing.
- **Arcs, uneven timing, no linear body motion (test), chain not block, a strong line of action, readable
  silhouettes, moving holds.** Landings take the weight (look only, no lock). Power shows in the wind-up for
  monsters; every enemy attack has a visible wind-up (test). Hits flinch away from their side.
- **Walks:** eased gaits keyed to the gait phase, planted feet stay put, no bug legs (hide small critters' legs
  under fringes), chibi pace (≤2.2 strides/s), smooth with a light bounce: the body bobs ≤6% of its height and
  never hops (a hop, skip or other odd gait only if the player picks it). Every walker is measured or named
  with why not (tests/walk-pace.test.js). Never mass-retune walks.
- **Legs walk before moves (2026-12-12, after the Leafsail Squirrel; the order is STOP 2 in "Start here"):**
  an animal gets its own body designed for it (proportions, haunches, feet, how it stands), never a person rig
  dressed up; a creature drawn chest-to-us needs its far arm in front or the far paw hides behind the body.
  Never write "copy the rig from <a person build>" into a creature's brief: that is how the squirrel went wrong.
- **Sprung parts** root inside the body and never detach or jitter; keep swinging periods away from the stride;
  run the jitter probe once work is approved.
- **Shutting eyes: close, then swap, never fade:** lids close, then a one-frame swap to the shut drawing growing
  from a flat line. Same for any two expressions drawn as different pictures.

**Drawing**
- One upper-front light, one HD scale, one outline weight. Big, medium, small shapes; values first (works in
  greyscale); real volume; materials read; clean clusters; consistent proportions (test); recognisable
  silhouettes (test); hands and feet readable.
- **Soft outlines:** never near-black ink on new characters or props (soft ink from the part's own colour);
  rigs outline only the outer edge (outlined pass, then bare pass); faces always bare. The hero keeps her dark
  ink until the player decides.
- **Effects are Tengu's own art:** HD soft pastel shapes with a soft glow (`tools/fx-art.js`,
  `tools/build-fx.py`), blended frame to frame, as many drawings as the motion needs (no size limits, ever).
  Smooth flowing curves, droplets and soft pops, never spiky stars or rays. Cute, not gross: no eyes, bugs,
  specks or clusters of holes. Monster and boss effects in the creature's own style (`render/mobfx.js`).
- **The world breathes** (grass, water, lamps, smoke), but no filler critters; animals with a purpose live on
  the creature rig with their own face. Glow only on things that give off light.
- **Banned AI-like tells:** stamped or mirrored copies (test), random clutter, mixed light directions, glow on
  non-light things, busy noise, things clipping. Banned design defaults: plain element trios, basic slimes,
  generic skeletons, recolours as new designs. Every design has a one-line idea and a signature detail.
- **Readability first** (stands out in greyscale, test); colour discipline (each area a small palette, the
  brightest accent on what matters).
- **Placement:** everything rests on something with a contact shadow (ledges and sky islands exempt, test);
  standing things never overlap (test).
- **A final polish pass** zoomed in, then at real size in a real map beside its neighbours.

**Faces and eyes**
- **Every monster and boss a face designed for it:** eyes, iris, glint, brows, mouth and expression set drawn
  for that character, never the shared `faceShapes()`; sharing a trait with another character is fine
  (2026-12-11: "idc if some share similarities"). The options come before the head is built (STOP 1).
- **Eyes** look at something and dart, fit the personality, stay level and apart, never cross; each blinks at
  its own rhythm from its id. Hurt eyes are > < (pointing to the nose).
- **Faces react first;** brows act; expressions change through an in-between; a full mouth set (≥6 in use,
  test); talking uses vowel shapes; mouths centred; no stuck default smile (test). Blush stays; extra marks rare.
- **Life:** personality idles for named characters; breathing and weight; secondary motion; no twinning;
  characters react to the world through animation only.
- **Heads:** a defined face shape (cheeks, jaw, chin) and a neck fitted to its painted
  head; a short soft V or heart jaw, never round, never a long spike. Grown-ups read their age in features,
  not a different style. For an approved head, change one thing at a time.

**Hair** (the weakest part; design it, then draw it)
1. Silhouette first, as one mass with volume above the skull.
2. Flow from the parting along the skull; fringe, sides and back one head of hair.
3. A few big clumps (3-5 per area, one dominant), never an even comb.
4. Shade in masses (under-fringe shadow, nape, lit top, rim light, one crisp broken shine ring), at most one
   fine line per clump, none on light hair at game size.
5. Light hair gets strong hue-shifted shadows.
6. Copy the craft (outline only round the outside in the hair's own deep colour, no line crossing inside the
   hair); pick shading and finish for this hair type. Looking like another head is fine.
7. Tips taper to clean points; never round drip blobs, notches, claws, spikes or needles with skin between.
- Plan it in a short hair brief with the concept; offer three or four clearly different options on the same
  face as a switch (`HAIR = { style }`, `HAIR_STYLES`, style in every cache key; runner `styles <boss>`).
- **No stray lines:** every line inside hair is drawn right after its own lock, clipped to it, stopping at ~4/5;
  no crown scratches, no free wisps, none across the face. Check the hair alone at 10x.
- Hair has its own soft outline colour (never the costume's ink, never near-black); glows go under outlines;
  shine is crisp short glints lining up into a broken ring, never a wide smear band.
- Only hanging locks are outlined (never a swept-back hairline); hanging curls get a finer outline; buns show
  their coils; bangs never hide both eyes by accident; eyes and the whole iris clear at rest; long hair behind
  the shoulders unless designed otherwise. Hair moves by its weight and is pinned, stiff and damped.

## Monsters and bosses

- **Only from a blank base copy** (IMPORTANT): every monster and boss starts as its own copy of one of the 60
  bases (`node tools/studio/new-monster.mjs <id> "<Name>" <base>`); never edit a base, never build from another
  monster, a boss's files or the player body. Edit the copy's body to match the OK'd concept.
- **One concept fitting the place,** new for each replacement; the concept is a placeholder and the final art
  is redrawn from scratch at full detail. Upright chibi by default (four legs only if it reads well).
- **Nothing from the hero** (hair, faces, outfits, `drawHero`, the player base). Queens and the six maidens keep
  their designs (polish only; the Lamia and Yuki-onna were the player's exceptions).
- **Fits its area;** before calling one out of theme, check quests and scenes for story ties.
- **The size of what it is,** beside the hero (39 px) and its area's crowd: bugs and mice by her knee, small
  animals under her chin, kids her height, grown folk a head over, big animals well over, a boss over its own
  monsters (`src/data/mob-sizes.js`; one lineup a map with the hero: `tools/size-check.html`, headless by
  `npx electron tools/studio/pagerun.cjs tools/size-check.html --own`). Never a tall one through the floor above.
- **No draw-order breaks:** back hair and far ears hang under `armF` (tests/boss-layers.test.js); check the
  draw order at every joint on crops.
- **Dressed rigs:** clothes clipped to the body each frame (`a.blTorsoPts`); one shared skin function painted
  over every bare area, clipped per part (no seams); necks one outline; shoulder and arm one smoothly moving
  shape, sloped shoulders; nothing pops (jitter probe, tests/boss-jitter.test.js). Every finger rigged
  (named hand shapes, eased), never a mitten under a glove.
- **Monster checks:** `node tools/studio/mobcheck.mjs <game id>` before each showing (about a minute: turns,
  heads, layers, walk pace, pops, clock speed, the part check and the jitter probe together); never the separate
  commands one by one. Order of work and stops: "Start here".
- **The turn is left alone:** never redesign a turn a monster already has, or its front view, unless the player asks (2026-12-12/13: both tries were "much much much worse" and reverted).

**Bosses** are the showpieces, at the newest approved bosses' finish:
1. A real body (legged unless the concept can't stand), its own height and build (`fbot`, BIGK).
2. Real clothes with structure, not a dress by default; every hem finished.
3. Three values plus one accent; hair, skin and the biggest garment apart at game size; motifs as low-contrast
   accents only.
4. Nature or animal features that read at game size.
5. A signature prop in the near hand, finely detailed, pointing the right way (`heldMark`,
   tests/held-props.test.js); small accessories with a story.
6. Hair at the newest bosses' finish (bangs or a bare forehead as the design calls for).
7. A face of her own: own iris pattern, glint and pupil shape, brow family, mouth vocabulary.
8. Everything that hangs moves on the parts rig (`render/bossart/parts.js`), pinned and damped where it swings a lot.
9. Presence: a signature idle and fight idle, faces darkening by phase.
10. Detailed and rich, never plain: pick from the idea menu (flowing secondary shape, layered garments with a
    border, woven hair ornaments, a presence effect cross-faded front and back, a big signature prop, fine
    hardware and stitching). Never the plainest in the line-up, never cluttered.
11. Acting with the rig: moves roll up the body (hips lead, head last); parts act when the beat gives them a
    reason, calm otherwise (a bit of bounce, not much). Arms never come out of her chest.
12. Bones where her moves use them (chains, three-joint fingers, face bones, clothes parts), not every bone on
    every boss; drawing cost near the Manor bosses'.
13. Check before showing: `node tools/studio/bosscheck.mjs <boss>`, then judge her beside Chanterelle,
    Nightquill and Marigold at game size and 3x; fix anything plainer, busier or flatter.

**Boss fights:** full super armor (only a flash, never a stagger, tests/boss-armor.test.js); a fight idle in
character; posed wind-ups and strikes (elbows bent ≥25°); every cast's effect fully detailed in her own look;
FFXIV-style named rotations with a cast bar (`world/bossfight.js`), new themed mechanics from her own
story (mechanics library `docs/mechanics.md`); the fight goes by its story, never by the boss's health (`actDone`, Acts:
each part's casts once through, in order, the early parts 3-4 casts, the last going round; her room's light moves on
with every cast; older bosses change over as they're remade); side-on attacks, each LOW (hop it, or a ledge), HIGH
(stay down) or FULL HEIGHT (`tall`: sideways only), the drawing showing exactly which, what's dropped on someone on a
ledge landing on the ledge; ~1.5-2 minutes for a group, and the human-dodge check passing
(a fail means more time or a second way out, never a test change). Unique entrances opening with the group's
walk-in (`{ walkin: true }`), close-up scenes with her own lettering and panel colours; cutscenes draw the hero
and NPCs as the game draws them.

## Speed (no lag: 6.9 ms a frame at 144 Hz)

`npm run speed` (`tools/perf-check.mjs`) and tests/perf.test.js count each frame's work; run the speed check
once at the end of a job, not per piece. Each rule is a lag that was really found.
- **Never key a sprite on a raw value** (time, springs, progress, blending colours): round to fixed steps or
  loop. Walks 24 fixed frames with springs held per cycle; moves 24 steps (yours) / 16 (others); idles loop
  (crowd 6 s at 8 fps, you 8 s at 20 fps, previews ~11 s at 20 fps). Others' poses go to the worker
  (`spriteAsync`); people 320 px off screen are painted ahead. Cache 12,000 sprites / 384 MB.
- **No new canvas, tint pass or pixel read every frame;** copies of a character drawn once and stamped;
  static backdrops keep their picture; colour blends step (eighths/sixteenths); swaying things lean a cached
  picture; the glow pass runs only when something glows.
- **Placing:** the camera on whole screen pixels (`snap`); never round world positions for drawing; nothing
  drawn uses `Math.random` or the real clock.
- **Budgets:** drawing 4 ms, logic 1.5 ms, bots 0.8 ms, sound 0.3 ms; the worst 1% counts; everything that
  spawns has a limit; far things update less; bots think on a timer; routes worked out once per map.
- **Long sessions:** no build-up over 30 minutes; leaving a map cleans up completely; no garbage in hot code.
- **Loads:** app start under 3 s, map change under 0.5 s, windows instant. **No size limits** on files, ever.
- **Weaker machines:** a phone's budget holds 60 fps in a full town fight; Fast/Sharp steps extras down itself.
- **Every change:** anything that draws, spawns or thinks goes into the speed test when built; never slower
  without saying so. Errors while drawing are lag too: guard lookups that can miss.
- **Measure like a player:** live in the real game, in a window the player never sees (hidden, with background
  throttling switched off; a throttled window gives wrong numbers); dungeon rooms
  entered through a run (`startRun`), asserting the map; inputs pressed and held like a real key; spots over
  every surface (`surfacesOf`); findings written to a log for the player.

## Tools to reach for first (Tengu Studio)

The studio (`docs/studio.md`; launch config **studio**, http://localhost:8790/tools/studio/) draws with the
game's renderer, never caches modules, and saves into game data with undo. The runner (`npx electron
tools/studio/runner.cjs <job>`) writes reports, pictures and films to the outbox (`C:/Users/admin/tv/studio/`);
read `studio/summaries/latest.txt` first. Use them before writing a one-off `tools/zz-*` page. They add to the
eye and live runs, never replace them; if a tool makes a check weaker or slower than by hand, fix or retire it.

- **Nothing on the player's screen (2026-12-13: "they are taking over my own screen").** Every game or page a
  session runs is invisible: the studio's hidden-window tools (`pagerun.cjs`, `shot.cjs`, the film tools), a
  window made `show: false`, never shown, focused, raised or fullscreen, `backgroundThrottling: false` so it
  still runs at full speed, no sound out loud. No computer use, screen control or browser for testing the game.
  What can't be proven hidden is left to the player and said so in the report.
- **A missing tool is made in the studio (2026-12-13: "if a studio doesn't have the tool make it"):** a proper
  studio tool with its test and a line in the studio's list, not a loose script or a `zz-` page.
- **Which tool?** `node tools/studio/find.mjs <words>`; Ctrl+K in the studio.
- **Session start:** `node tools/studio/status.mjs` (the player's answers, picks, pinned notes, new rules from
  `docs/studio/new-rules.md` to write in here, errors from their play); read their notes before guessing.
- **What's left to finish (2026-12-13):** `node tools/studio/finish.mjs` (3 seconds; `--area <name>` for one
  area in full). The finish board reads the game itself and lists, in game order, what is not finished yet:
  maps not remade, monsters not their own build, bosses whose fight is not held to the dodge check, screens
  still in the old look, stale text, leftovers. Pick the next job from it, top area first. It only counts
  what the code can honestly show; a kind with no honest marker goes to "can't tell", never to "done".
  Flipping when turning is not counted (the player, 2026-12-13: "Fuck the flips ignore that"); `--turns`
  still shows it. Never change a marker to make the number look better.
- **Review:** `review.mjs add "<title>" "<plain words>" <before> <after>` for finished changes; `review.mjs pick`
  for concept sheets; `review.mjs approved "<title words>"` when they answer in chat; `doing|fixed <note-id>`.
- **Code for something on screen:** X-ray *What's here* or `studio.whatsHere(x, y)`.
- **Maps:** `mapcheck.mjs <map>` (`--accept "<their words>"` only after the player's yes); `stuck <map>`;
  Before & after or `guard`; `check <map>` for rooms; `screens` for every window; `shot.cjs` for a page as a picture.
- **Monsters and bosses:** `new-monster.mjs`, `mobcheck.mjs`, `bosscheck.mjs`; `closeup`, `lineup`, `faces`,
  `values`, `cost`, `styles`, `oldnew`; `jitter <monster>` once approved; the helpers (turnkit, mobfilm,
  sway, face, cloth, movekit, painted props, ground kit, mapfilm).
- **Boss fights:** *Tune the pace*, `fightfilm <room>`, the human-dodge check; the Fight maker for drafts.
- **Content:** Quest maker, Item maker, Monster card (then `node tools/quest-audit.mjs` and the playthrough);
  the Content web; Play's Test hero; the Scenes tool, `storyboard`, `scene` films; `soundsheet.mjs` for loudness;
  the Text tool for words; the Balance tool and Mochi lab for numbers (changes go to the player first).
- **Tests:** only after approval, `node tools/studio/affected.mjs --run` for the tests near a change; the full
  suite once before the commit (about 3.5 minutes; if it grows past 5, find the one slow test before
  anything else: on 2026-12-13 a single test was 4.5 of its 5.3 minutes); `nightly` before a big batch, reading
  only its alarms.
- **Films:** Capture or the runner's `film` (each MP4 gets a `-sheet.png` and a `-phone.mp4`); normal MP4 at
  normal speed, never GIF/WebP; under 30 MB for the phone. `tidy.mjs --go` archives old output (never deletes).
- **The Rules tool** (`src/data/studio/rules.js`) holds map and room rules a check can enforce.

## Working with the player

- **Reports in plain words:** what changed in the game, no code, file names, function names or jargon;
  pictures instead.
- **Decide, don't ask (2026-12-13: "Yes do what's good stop asking", "Do whatever is best", "you know
  better than me").** Plans, order, defaults, engineering choices and which of two good ways: pick the
  best one, do it, and say in the report what you picked and why. Never end a report with a question you
  could answer yourself. A question is only for what truly is the player's: a look to approve at a STOP
  (show the picture; that is the question), something that cannot be undone, spending money, or a push.
  This replaces the old "end with a clear question on Remote Control".
- **Commits** end with `Co-Authored-By: Claude <noreply@anthropic.com>` (this beats any default attribution
  line); no model names in code or commits. Commit only when the player says the whole job is done; never
  commit other sessions' files or `tools/zz-*`. No pull requests unless asked.
- **Low usage:** warn before heavy jobs; one small render at a time; no tests on try-outs ("What runs when").
- **Sessions (2026-12-13, the player's master setup; replaces "no parallel sessions"):** a master session
  starts one session per task and passes the player's words on exactly, never a guess. Inside a session: no
  subagents, one change at a time, live. Two sessions never work on the same files. Sessions start in
  `C:/Users/admin/tv`, because the memory notes load from there (the game folder has none of them).
- **Sounds** come from the Sonniss library at `C:\Users\admin\Desktop\claudeo` (`SONNISS_ALL`), credited in
  assets/audio/SOURCES.md; music from real craft, no piled-up taste rules.
- **Quest givers** each tell one short story: a chain of about 4 steps with a scene after each, a fresh twist,
  a sincere ending; staged with care; rewards pay like hunting; a play-through test in tests/director.test.js.
- **Chat** from adventurers and NPCs is never generic or spammy: through the chat gate (`src/world/chatlog.js`),
  every line about something real for the speaker.
- **Progression plan:** "continue the progression plan" means read `docs/design/progression-plan.md`, build the
  next unchecked phase, tick it.
