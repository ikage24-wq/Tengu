# Rule book history (full text before the 2026-12-10 tidy)

This is the whole rule book as it stood on 2026-12-10, after the rule audit and before the tidy that
shortened every rule to a line or two. It keeps the why, the player's words, dates, code details and
tool gotchas. The live rules are in CLAUDE.md; when the two differ, CLAUDE.md wins. Look here for the
reason behind a rule or the code detail of how it was done.

# Tengu: notes for working on the game

A pastel chibi 2D side-scroller RPG in vanilla JS canvas (no build step). `npm test` runs the
`node:test` suites; `npm start` serves the game at http://localhost:8000. See README.md for the
game itself and the source layout.

## The game the player wants (the player's standing rules, 2026-11-22)

A fun, cute, complete game with lots of side content. Nothing tedious or unfun. Everything good
looking, smooth and HD. No clutter, no low quality, no lazy art, rigging or animation. Everything is
looked at and rechecked so it matches what it really is. Every rule below and in the rest of this
file serves that.

- **Match the real thing.** Before animating anything (a walk, a creature, a tool, water, cloth),
  write down 3-5 things the real motion always does, then check every frame against them. A human
  walk: contact, down, passing and up poses; heel strike, then toe-off; the opposite arm forward;
  hips and shoulders twisting against each other; the head rising at passing. A bird folds its
  wings against its body and walks or hops bird-footed. A cat sits on its haunches with its tail
  wrapped. A door swings on its hinges; water runs downhill. Style (chibi, bouncy, cute) goes on top
  of the real motion, never instead of it (the player's earlier calls: a proper bird, not a
  human-bird mix; the Mochi's realistic runs; the Mochi's real crawl).
- **Things work the way they look.** You climb a ladder hand over hand on its rungs; a door opens
  before you walk through it; a chair is sat in; a cup is held by its handle; a bowstring really
  pulls back. A sound matches its source: footsteps match the ground, a big monster sounds big.
- **Make no mistakes (the player's standing rule, 2026-12-02).** The player should never be the one
  to find a bug. Nothing is called done, shown or sent until it has been checked the way a player
  meets it: its own tests pass (the full suite runs once, after the player's yes, right before the
  commit; never on try-outs); it is loaded live and every case is tried with real
  key presses (each move, each direction, ground and air, cancelled half way, beside a wall, with
  several monsters); it is looked at frame by frame at game size; and anything that changes over
  time is checked for jumps, pops and things reshuffling between frames. If something can't be
  checked yet, say so plainly instead of guessing.
- **New checks only where they earn their place** (the player's rule audit, 2026-12-10: a check for
  every kind of mistake grew to 189 test files and work bent to pass checks instead of looking good).
  Add a check or test only for a bug that keeps coming back and is hard to see by eye; a one-off gets
  fixed and looked at, not a test. Checks advise; the eye, the player and a live run decide on looks.
  Never switch a check off or loosen it just to make work pass; a check that is wrong (it fights a newer
  rule or fails good work) is reworked or retired with the player's OK and said plainly.
- **Nothing tedious.** Before anything ships, ask what the player does, decides or enjoys in every
  minute of it. No waiting with nothing to do, no walking back over empty ground, no clicking one
  button over and over to progress, no more than two menu steps for something done often, no
  progress lost to bad luck. Long goals are fine; dead time isn't. If a live play feels like a chore
  anywhere, fix it: shorter, more varied, or rewarding along the way. (The Mochi garden clock that
  only runs while you're in the garden stays as it is: the player's call, 2026-11-22.)
- **Side content is complete or not in.** Every side activity has a start you find and learn in
  play, a middle (goals, variety, rewards that matter on the money scale) and an end goal (a
  trophy, title, collection or legendary look). It is played once from a fresh save before it's
  called done. No half-built side modes.
- **Side content links up.** Every side activity feeds at least one other (fish to dishes, dishes
  to Mochi sweets, sweets to races; gathering to crafting to the island). Every region offers at
  least one thing to do that isn't fighting.
- **One HD standard, no old leftovers.** No old low-resolution or old-frame art sits next to HD art.
  Keep a list of everything still drawn the old way and remake it to today's standard. Every piece is
  judged at real size, in a real map, beside its neighbours.
- **A new rule rechecks the old work.** When a rule is added, list the existing things that break
  it and work down that list (for example, the Harbor gacha set still predates the legendary rule).
  Never fix them silently, and never forget them.
- **Every prop has a job:** a landmark, something usable, a district's one hero piece, or framing.
  Otherwise it goes. Props come in small groups with open ground between them, and clutter is judged
  live at real size, walking the floor.
- **The Manor is the quality bar, never the look** (the player, 2026-12-01: "I don't want stuff to look like
  the manor, just the quality"; "the game isnt serious it's meant to be funny so having random era's is ok. I am
  talking about the game being very messy"). Every place keeps its own style, era and joke; never pull one toward
  another's palette or props for "cohesion". What every place must match is the craft: one clear thing to look at
  on each screen with calmer space round it; the background quieter than the play layer, so the hero, people,
  monsters and the path read at a glance; props grouped on purpose (above), nothing floating, overlapping or cut
  off; light that gives depth, not flat colour; a clean finish (soft outlines, no rough or placeholder bits); a
  map you can read while walking it (where to go, which ledges are ledges); and the joke landing, not lost in
  clutter. Mess is fixed mostly by taking away and grouping, then polishing what's left.
- **Never add anything generic** (the player, 2026-12-02: "the text box and name tags are so generic, make a rule to
  never add generic stuff"). Nothing goes in as a plain default: no stock white box, plain pill tag, flat panel, default
  font, template icon or one-size-fits-all bubble. Every piece of UI and art is designed for who or what it belongs to:
  a person's speech bubble, name tag and chat window carry their own look and personality (colours, shape, trim, a
  little motif, their own lettering), a town's things carry the town's style. When something shared is needed, it gets
  a designed base that each owner dresses, never a bare default. If a generic piece is found, it is redesigned, not
  left.
  People's talk looks live in src/ui/talkskin.js (chat window = something of theirs + face close-up + their lettering;
  name tag and bubbles match). **Text never leaves its box** (2026-12-02): tags, headers and bubbles size themselves to
  their words (tagLayout, headerLayout, bubbleLayout), and tests/talkskin.test.js checks every name and line; new text
  pieces use the same layouts and get added to that test.
- **The finished-town standard** (the player, 2026-12-02, after Sprout Village's polish round: "do all, should be
  the standard"). A remade town is done only when all of these hold; Sprout Village is the worked example
  (render/sproutvillage/, docs/remakes/sprout-village.md):
  - its landmark acts out the town's own joke, alive (Sprout's windmill turned by a heaving team, since no wind);
  - every working piece (capsule machine, craft bench, stove, fountain, board) painted in the town's own style,
    keeping its life (crank, sparks, steam, water);
  - the ground never one stamped strip: doormats, ruts, puddles, chalk, worn spots, flowers between stones, each
    flat on the floor;
  - every exit a painted doorway with a peek of where it leads, waking as you come, its own sign, the name tag
    only up close (doors: `way`, `signed`, `wipe`);
  - water with life (plants, ripples, things turning in it), stalls that show their keeper's personality, life in
    the props (breathing crowns, bobbing balloons, glints, steam), no hand-drawn animals (the town's critters, or
    the creature rig);
  - far landmarks standing on their own ground and passing with their district;
  - night looked at (lamps and lit windows where the windows are) and every story state (before and after the
    town's big beat, things brought home at their right spots);
  - nothing floating, overlapping or blocked (the crowding and grounded checks), the painting in step with the
    map (a sync test), every scene and resident restaged, the speed check clean, and a real walk through it.
- **The map remake recipe: why Sprout Village came out good** (the player, 2026-12-02: "see how good it turned out,
  save why it became good, and don't let me keep sending bugs or wrongly placed stuff"). Every remade map follows it:
  1. *Design before drawing, from scratch* (the player 2026-12-07: "it doesnt have to follow the old map, it can be a
     unique new map from scratch"): the old map's layout, zones and props are no template, every draft its own shape;
     kept are only its level band, neighbours, monsters, people and quest story. What the map is for, one landmark
     with the place's own joke, one clear heart; a concept
     picture and two or three drafts the player picks from, each with two close-ups at play zoom and the hero drawn
     at her true size (2026-12-07: the Fox Shrine Path's first concept drew everyone three times too big, so rows
     stacked 180 apart looked fine on paper and came out as bare walls and shelves in game). Then roomy: wide enough that groups have air round them
     (Sprout went 3300 to 4900); districts by purpose, not props spaced evenly along a line. Sized for the small
     heroes (the player 2026-12-06 on the Grove: "stuff feel to high for the small players", "not climbs just other
     stuff"): homes, shops, signs and towers drawn against the chibi hero's height (render/moonleafgrove/layout.js
     SIZE scales each piece with its doors, signs and live anchors); climbs, boughs and decks keep their height.
  2. *One list of where things stand:* render/<map>/layout.js (places, things with their feet, trees, doors, lamps,
     lane bits), read by the art, the map data and the checks, so nothing drifts; added to the crowding check's
     PAINTED_LAYOUTS and given a sync test (painted ground = walked ground, every door and working piece where the
     game has it), like tests/sproutvillage.test.js.
  3. *Painted once, in the place's own style,* with the bosses' kit. The model is whichever remake is the best so far, and it moves when a better one lands
     (the player 2026-12-06: "windy canyon is the best right now, but keep it adaptive"; "pastel harbor is kinda
     bad", "even sprout is not that good"). Now: render/windycanyon/ (layout read from the map, lock, plant, tips
     check, life measured). Working
     pieces repainted but keeping their life; the floor varied (mats, ruts, puddles, flowers), flat on the ground.
     Quality, not busyness (2026-12-02, the player on Clover Hills: "too much black outlines and blops, looks low
     quality"): no rows of identical ovals or dots (stone edgings, clover dots, scattered pebbles); small detail is
     painted without an outline (strokes, soft shades); outlines in the thing's own darker colour, thin, never the
     same dark ink on everything; grass as blades, not flat ovals; fewer, better-made things in clusters with room.
     Every ore spot is the painted mining rock (render/orespot.js, the standard): never a second rock painted under it.
     Lettering with soul (2026-12-02, the player: "the text font looks horrible and soulless"): every sign, name
     board and tag a painted map draws uses a lettering style (render/lettering.js: a designed font the game loads,
     its own colours, outline and board, chosen for what it is and whose it is), never the UI's plain Nunito;
     tests/lettering.test.js holds it. And whatever floats (a ship, a lighthouse on its breakwater) has water under it.
     Solid where you stand, seamless where things meet (2026-12-02, Pastel Harbor: the far town showed through the
     galleon under her rail; the quay wall stopped in a hard cut at the bay): anything you stand on in a painting has
     solid painting right under it (a ship's bulwark above her deck, a gallery's floor), and every place the ground
     changes kind (street to boardwalk, wall to water) gets a joint painted over it (a pier-head, a corner stone, a
     step), never a straight cut. The map's sync test holds both (tests/harbor.test.js).
  4. *Alive, measured* (the player, 2026-12-02, after Petal Meadow shipped nearly still: "i told u clearly to add life,
     why did rules and check ignore it". The step was there but nothing measured it, so my self-check skipped it).
     Every thing in layout.js says how it lives (`life`: what moves on it, what it does as you come) and the art
     does it (tests/alive.test.js); the plants and props move on their own (sway, breathe, drip, ripple, fall) and
     react to whoever passes (flowers and grass part, leaves dip, bushes rustle, gates wake); the landmark's joke is
     acted out; critters on the rig; people where there are people. Then the life probe (`lifeProbe()` on
     tools/field-stage.html, monsters out of the picture; `spots` for chosen screens): every screen at least Sprout's
     level, the Canyon's where the place allows. (2026-12-07: the probe used to look while the camera was still gliding
     over from its last spot, and the glide read as life, so the old "half its cells, 0.58-0.73" was never real. Now it
     waits for the camera to settle and times a true second: Sprout 0.28-0.37, Glade 0.36-0.68, Canyon 0.47-0.55,
     the Ruins about 0.05, below the bar.) The earth under the floor and big stone walls can't move, so the rest of the
     screen carries it. Monsters don't count as the map's life.
  4a. *A far view with depth and life* (2026-12-02, the player: "background looks so plain and bad, with no life,
     please add that into rules and checks"): never a flat sky over a band or two of hills. At least four painted
     layers at their own depths (far, middle, near, the band right behind the play floor), the neighbouring places
     showing where they are (a town's roofs, the next map's landmark), and life in three of them at least (smoke,
     glints on water, a balloon, swaying flowers, lights at dusk), the place's own joke carried into the distance.
     layout.js lists them (`BACK`, each with its `f` and `life`); tests/alive.test.js holds it, and the life probe
     counts the sky too.
  4c. *Every spot where it belongs* (2026-12-02, the player: "place gathering spots, trees, ores, fishing in a fitting
     place, not just placing them randomly"): ore at rocks or a rock face, wood at a tree or a fallen bough, herbs on
     the patch they grow in, honey by the hive, fruit on its tree, fishing at a jetty's end or a quiet bank. The map
     paints each place and layout.js lists it (`SOURCES`: kind, x, y, reach, name); tests/gathering-fit.test.js puts
     every spot on a place of its own kind and every place has its spot. Never a spot dropped on an empty floor.
  4b. *Its monsters spread right* (2026-12-02, "check the spawn packs in field maps, needs to spawn them correctly":
     snails heaped at the flower, wolves 24 px apart on a short ledge, heaps on twelve fields): a ledge holds only as
     many as fit 48 px apart (the rest move to the nearest floor with room), monsters give each other room, a
     favourite spot draws only those near it, two at a time; tests/habits.test.js runs every field for three minutes
     and fails on any heap. Keep the map's monster count per screen at least what it was (a wider map gets more spots).
     A remade field map spawns by the field rule from its own floors (`spawnRule`, data/climb.js lay(): every floor you
     can fight on gets monsters, all clear of doors, spots and ropes), never a hand-placed list (2026-12-02, Clover
     Hills: "fix spawn rules in this map, spawn field monsters ... it's the whole map"). And the painted floor covers
     every bit of walkable floor: no walking off the painting into solid earth.
  5. *Every state:* day and night, before and after its story beat, every scene restaged and played from its start.
  6. *Before the player sees it, the self-check* (each line is a bug the player had to send for Sprout; finding them
     is my job, not theirs): the crowding and grounded checks and the map's sync test pass (nothing overlapping,
     floating, hanging past an edge, or blocked by a tree or sign); every door's swirl or doorway on its floor; the
     hero and every scene's people standing on the floor at a scene's start; every prop and tree looked at close in
     the pane, district by district, at day and at night; every animated piece watched moving (ropes held in hands,
     walking without glitches); no generic piece and no text out of its box; the life probe on every screen and the
     habits test passing; the studio used, not only one-off pages (`status.mjs` first, `mapcheck.mjs <map>` for
     everything a machine can check in one go: tests, speed, the studio's check, tips, cut-off props and life; a
     Before & after against the old map, `review.mjs add` when done); the speed check clean; a real walk end to end
     with real keys, every door used. Only then is it shown, with pictures.
  7. *Placed by the lock, merged, planted, checked for points* (the player 2026-12-06, after the Glade's royal-box
     boughs crossed in an X on the trunk's top and the stage's foot lay as a thin flat point over the pit's bank
     stone: "make a check for this, so it pops out like this"; "I also mean props that looks unmerged and out of
     place"; "build a merge and auto lock and a lot a lot of placement fixes so it doesnt happen again"). Props
     stand where the auto lock (`render/lock.js` `lockAll`) puts them: wholly on their floor, clear of doorways,
     climbs' feet, posts, roots, water banks, gathering spots and each other; the map's own data is kept where the
     lock would leave it (tests/lock.test.js). Parts that join are one piece, so they share one outline (a bough
     grows out of its trunk; never a rod laid across it). *Everything standing on a floor is planted*: its body
     runs on below the floor line and the painter cuts it there (kit.js `drawPieceRows`/`drawPlanted`, the Glade's
     `plant()`), so its bottom outline never shows (the player 2026-12-06 on the box office's rounded bottom on the
     grass: "stuff just seems placed there like this with its down outline looks out of place"); grass is tucked
     round the foot of whatever stands in turf, and a floor's edge rail never rises above the floor line. On every
     reworked map the kit also plants on its own (scenery.js `grounded()`, kit.js `GROUND`: a piece with a solid
     foot on a floor is carried down and cut; `pc.plant = false` opts one out; a new reworked map joins the list in
     scenery.js `PLANTS`, tests/planted.test.js). Every end of a prop or scenery piece is a blunt round nose, never a thin point
     (props only: hair locks taper to clean points, see the hair rules). Two ways
     points sneak in: `cr()` through points spaced very unevenly overshoots at the short end (a lip, a toe swinging
     out, a lozenge tip): give round ends their own closely spaced curve and keep the long edges straight, or add
     points along the long edge; and an outlined part clipped to another (`clip:`) keeps its outline outside unless
     it also has `lineClip:`. Signs grow to fit their words (lettering.js letterSign). One
     build of the same stuff (a stair arriving at a wall) is drawn as one: one set of courses, all its lines first,
     then all its fills, one `pc.family` (the player 2026-12-07, the Shrine's stair slab over the wall's end: "Not
     merged"). Standing under water is still standing: a thing on a pond's or pool's bed is planted in the bed
     like anything on a floor, its end never drawn over the earth (the player 2026-12-07, the Tea Terraces' straw,
     its flat end on the bed's pebbles: "not merged ... make a check"). The tips
     check proves it: the studio check's "No thin points, crossings, stuck-on, seams, half-buried, set-down or sunk
     props" (its report saves a sheet of 4x close-ups; 'sunk' is a prop's end pushed below the ground's line yet
     drawn whole over the earth where it still shows), or `tipProbe('<prefix>')` in the field stage, run a few times
     and in every mood, comes back empty (or every finding left is looked at and judged fine: ladder rungs, rails,
     roof eaves and rope ends read as points to it; a blossom caught falling a frame above the grass). A stuck-on,
     set-down or sunk finding is never judged fine because the thing "stands in water" or "is meant to sit there":
     that's how the straw got past me; fix it. The check is not enough on its own: before any film or picture,
     render the whole map as 2x tiles with no hero in the way and look at every tile yourself (the player found
     bugs 1 s into a film the check had passed); `window.spots(map, [[x, y], ...], file)` in the field stage puts
     close-ups of any spots side by side for checking each fix.
- **The newest word wins, the same day, and the rules keep improving** (the player, 2026-12-01: "rules
  are malleable, some are old some are bad, some were saved for no reason so its better if they
  improve overtime"). When the player changes their mind, the old rule text is updated or retired
  that day. Each rule lives in one place (this file, the art guide, the job recipe) and notes point
  to it, so a stale rule can't steer work again. Fold a new correction into the rule it belongs to
  instead of adding another beside it. When a rule clashes with newer feedback or makes the result
  worse, say so and improve it: small fixes (wording, merging, dates, tool names) just get done and
  mentioned; reversing a rule the player set on purpose is asked first. Never quietly ignore a rule.
- **Fun is checked live.** Each new feature gets one real play with a fresh character, with real
  key presses, the way a new player would meet it. It isn't done until that play is fun, clear and
  smooth.

## Combat rules (every job, every new skill)

Rewritten 2026-12-02, when the player retired every old job and asked for combat that feels like
the newest Devil May Cry and Smash Ultimate (only a little Bayonetta), saying to ignore the old
combat rules for it. The shared feel lives in `world/feel.js`; every job gets all of it.

- **Dodge (Shift).** A quick eased dash the way you hold, a backstep with nothing held, a dash ahead
  in the air (one per jump). Untouchable for most of it. It cancels a move only once the move's
  blow is out (the Warrior's kit commits her through the wind-up: `wrCommitted`, world/melee.js).
- **Just dodge.** Dodge right as something would hit you (`DODGE.perfect`): a split-second freeze
  (no flash, camera punch or slow motion: fights have none since 2026-12-06), a monster that whiffed reels, and your next blow is a sure crit that launches. Only a
  blow that would really have landed counts (a monster stirred up, past its attack gap, coming at
  you), never one that is only standing there. Bosses don't reel. The world never slows down.
- **Jump cancels** a move whose blow landed (her way into the air off an uppercut); a wind-up
  can't be jumped out of, a whiff only a beat after its blow (`FREE`). A jump pressed while she's
  still committed is remembered (`JUMP_BUFFER`) and goes off the moment she's free, never lost.
- **No lost presses** (2026-12-03, the player: "combat feels so stiff"). A press made a little early
  keeps the direction it was made with (forward/back as well as up/down), and a key pressed since
  the last tick counts as held for it, so an arrow tapped with attack during a hit's freeze still
  picks the move. A tapped attack still waiting beats walking out of a landed move, and walking out
  keeps that move's cut-in (Forward is the thrust's arrow as well as walking: holding it over a
  landed jab used to walk her out and lock the thrust out for the jab's whole length). Tests in
  tests/feel.test.js.
- **No blade passes under her on the ground** (2026-12-03). The floor is in the way, so a swing that
  scoops from behind under her flips the drawn blade round in one frame; rising cuts lower the point
  ahead instead. Only flat swings round her (the sweep, the slide cut, the spin) may pass in front in
  one frame, on the cut. tests/anim.test.js samples every move's drawn blade finely for flips.
- **Her cuts as drawn** (2026-12-03). Each Warrior drawing says where its cut starts and ends
  (`CUT_FROM`, `CONTACT`, render/moves.js), and is re-timed so the cut ends on the blow's own frame,
  whatever the frame data: the hit lands as the blade sweeps through, never frames after it stopped.
  A cut always gets at least `CUT_FRAMES` (3) frames, taken out of the wind-up (quick moves skip the
  wind-up, never the swing). The sword's held-back beat bends only the wind-up and follow-through.
  A blade angle is written one way round while it moves (-164 on to -316, not -164 then 196): back
  the usual way only while it's still, or the follow-through reads the switch as a turn back. Her
  swings skip the frame-mixing glide (it smeared fast cuts and flicked the blade). Checked frame by
  frame at each move's real frame data in tests/anim.test.js: never near half a turn in one frame,
  never out and back.
- **Her attacks on the combat joints** (2026-12-03, the player's pick over the old drawing, then
  over sprite-by-sprite frames). Every Warrior attack is drawn as before, then put on the joints
  (`JOINTS`, render/moves.js): the arm free to go overhead and behind the head (`free`), both hands
  on the hilt for the big swings (stabs and the shoulder bump stay one-handed, so the free arm
  flung back sells them and no second hand crowds her face), her head and twin-tails a beat behind
  the body, and blows held level at their end. A hold steers the arm only (`to: [arm, null]`) when
  pulling the blade toward its end would beat the drawing's own cut (the blade then spikes). Her
  big sword's crossguard never sinks into the floor: the hand is lifted first, then the blade
  tipped a little (`clearGuard`, render/hero.js, shared by the drawing and the hit box). A level
  blade therefore sits at about chin height; a hand over the face is allowed. Checked old beside new at
  real frame timing (tools/zz-rigtest.html; skills and grabs play at full length, `play=1`; air
  moves and Crash Down's fall drawn `aloft=1`, with no floor, as the game draws them);
  tests/rig.test.js keeps every ground move's guard clear. The skills, dash slide, plunge, landings,
  grabs and throws are on the joints too. An arm swung back past her shoulder goes behind her head,
  unless the move keeps it in front (`front`: the back throw, whose fists vanished for the heave).
  A spin or roll written as a full turn of `tilt` needs `air: 1` (she turns about her middle);
  otherwise it's taken as a lean over planted feet and capped (the air Crash Down's roll never
  showed, then flopped her on her side). Key frames on the finishers (the player's pick of three):
  Skybreaker holds a key pose at the top, the sword straight up over her head in front of her, both
  hands on it at arm's length (`KEY_SKY`): her fists can't reach above her big head, so held straight
  up overhead the grip split her face; out at arm's length it runs beside her cheek. While held she
  stretches up (not arched back), the blade is `firm` (no follow-through carrying it past and back
  over her eye), and it goes behind her head again the moment it tips back. A swing's smear is the
  effects' job, never drawn into her.
- **Hitlag.** Every blow freezes the world in proportion to how hard it hits (`hitPause`), the
  monster it hit shaking in place through it; never past `MAX_STOP`. The camera never punches in, shakes or slows down
  in a fight (removed 2026-12-06, tests/no-fight-shake.test.js).
- **A platform fighter you can hack and slash in** (2026-12-02, the player: "It should play like a 2d
  platformer fighting game, it should be balanced and fun"; this replaced the endless DMC strings).
  One button and a direction, one move each (the Warrior's `WR_MOVES`, world/melee.js): on the
  ground the jab string, Fwd a string of its own, Up uppercut (launches; she stays down and
  jumps after it herself), Down low sweep (trips), and the slide cut out of a run; in the air
  neutral, Fwd, Back (turns first), Up and Down (the plunge). No random swing picks, no pause
  combo, no dodge-into-Stinger, no hovering air string (all removed). No hold-to-charge (tried and
  removed: "so bad").
- **Z strings: the direction starts it, then mash Z** (2026-12-03, the player: "need more combos,
  new animations, simple tho no hard combos, mostly spamming z"; the player picked each part). The
  direction held on a string's first press picks it; after that Z alone (the arrow let go or still
  held) runs it on, step by step from each step's `link` frame, five steps to a big finisher that
  knocks down or launches. Nothing held: chop, rising cut, cross cuts (three quick cuts), spin,
  Skybreaker (a leaping crescent that throws it up and away). Forward: thrust, wheel cut, twin stab,
  shoulder bash, leaping cleave (slams it flat). Up (2026-12-03): uppercut, halo cut, twin up-stabs,
  hop cut, Ascend (throws it up and hops her after it). Down: low sweep (trips), floor skewer (its
  one pop off the floor), low cross, low spin, Quake (spikes, stuns). In the air, a short string of
  three: neutral, windmill, meteor (spikes); Ascend runs on into it, Up still held. What each hits
  stays at its blades' height (the player's rule: the hit is where the blade is): the up string
  keeps it bobbing at head height (`juggle`, px off the floor), the down string a little pop off
  it, the air string's middle blow holds it level with her; never thrown out of the blade's reach
  with a box grown to match. No blow of the air string stops her falling (the hovering air string
  stays removed): it's short and quick enough to fit a jump instead. Down-string blades skim the
  floor and are `firm` (no follow-through): the floor rule would fling a blade run on under it up
  behind her for a frame. Each direction mashed stays near the jab's damage (tests/feel.test.js).
  A move with several blows lists each blow's frame
  (`WR_FRAMES` `more`) and its drawing lists each contact (`CONTACT` as a list, render/moves.js):
  only the first is re-timed, so the drawing's blows must sit where the frame data puts them
  (tests/anim.test.js). Only a move's first blow counts toward a string's knockdown (`nochain`,
  world/brawl.js `CHAIN`), so the five steps reach their finisher. Linking strings by hand (a
  gatling into another direction's move when a blow lands) still works on top.
- **Game skills are MMO hotbar skills** (2026-12-04, the player: "It will be a hotbar cooldown skills,
  more mmo like"). Each job's skills sit on their own keys with their own cooldowns, learned by level;
  the old five combo skills (Rush, Rising Edge, Whirlwind, Sword Wave, Crash Down, once per combo, no
  cooldowns) are gone. Once a Z blow lands a skill can cut straight in, and Z picks the string back up
  from the skill's `link` frame. Skill blows are `nochain` so they never cut a string's knockdown
  short. What a skill throws up must stay in view of her blade, never tucked behind her
  (`JUGGLE_BLOCK`, world/melee.js). Teleport skills have no cooldown (the player's rule). The duel
  keeps its own no-cooldown Smash rules. Tests in tests/feel.test.js and each skill's own test.
- **Frame data, routes, commitment** (2026-12-02, the player: "look up how 2d side scrollers
  fighting games are made. This seems super unbalanced and spammy"; rebuilt on real frame data
  2026-12-03, the player: "look at fighting games combos and how attacks works and then redo it ...
  attacking just pushes me back"). Every Warrior move is written in frames (`WR_FRAMES`, world/
  melee.js: startup, total, link), modelled on Smash's greatsword fighters and counted as Smash
  counts them (the press's own frame is frame 1): its blow lands on its startup frame, it frees her
  the frame after its last. Light moves quick and weak, heavy ones reach and hit harder but leave her
  open (`after`, end lag, drawn as a stretched follow-through). A blow that lands holds the monster
  in hitstun (`hs`) past the next blow's startup, so a string truly combos: a monster walking in at
  her can't act or step out between its first hit and its last. The jab and the forward string
  carry on from their `link` frame, hit or miss, and only then (mashing runs no faster on a monster
  than at nothing); any other ground move not used yet in that string can be cut in the moment a
  blow lands (a gatling, `warriorCancelOK`; never a fresh jab), each once per string; in the air each
  move once per jump, given back on landing. Both strings end in a finisher (the jab's throws it up
  and away, the forward one's slams it flat), and a monster on the floor takes one hit, which pops it
  back up (OTG, world/mobs.js).
  No push-back on her: her own blows never move her back (the old `RECOIL` did, and the player hated
  it); light blows barely move the monster, she steps into each, and the step stops at its body
  (`roomAhead`, `PRESS`), so she never walks through it. A whiff plays out its wind-up and blow, and
  she can walk or jump away a beat after it (`FREE`). Damage falls off the longer a string runs
  (`SCALE`) and the more one move repeats (`STALE`, world/brawl.js). Mashed alone, no ground move
  out-damages the jab by a quarter. All of it is held by tests/feel.test.js (frame data, true combos,
  mash balance, each string mashed at taps every 2, 4 and 6 frames); check them before changing a
  number.
- **Balance:** an air move cut short by the floor leaves her crouched for its own `lag` (`LAND_LAG`
  when none, world/melee.js); a short-hop air move that finishes in the air has none. Juggles fade fast: each air
  hit lifts less and after about six hits or ten seconds it slips out (`JUGGLE`, world/mobs.js; a
  hit on the floor resets it). A monster reeling from her blows can't hit back, but a whiff right
  next to one opens her up (`WHIFF`, world/world.js). Mashing must never be the best move.
- **The duel** (2026-12-03, the player: "play a 1v1 fight pvp, vs a simulated player ... ai must be
  insanely good. Then we can see the weaknesses"; HP bars, best of three). tools/zz-duel.html: two
  Lv 50 Warriors in a bare arena, you on the keys (skills on Q W E A S), the rival Saffron on the
  duel brain; `?ai=both` brain against brain; `sim(n)` runs whole duels without drawing (about 25 a
  second) and `report()` sums them up (combo damage per opener, what each fighter was doing when
  hit, what the brains picked); `tryRoute(name)` runs one combo on a still rival. Each fighter is
  her own world (world/duel.js): her blows land on a stand-in for the other in her monster list,
  which carries the other's body while it reels (input ignored), and is untouchable through her
  dodge (`ghost`, also for grabs and shots in flight); drawing in render/duel.js. The brain
  (world/duelbrain.js) only presses keys, sees a new move 10 frames late (top-player reaction),
  hit-confirms every combo press, dodges blows on reaction, punishes and learns what works. Change
  the fighting, then re-run `sim` against the numbers in the last write-up before calling it better.
  Health 7200 a bar (rounds ~13 s); a brain stuck on safe play (wave, wait, bait) for 2.5 s quiet
  goes in. Duels are seeded (`play(seed)` replays the same duel live, `sim` scores each by
  `thrill`); `film(seed, name)` records one with the show camera, calls and HUD (default stage the
  moonlit Manor, `?stage=<map>` for another). The hit flash goes through `hitFlash` (render/duel.js):
  never a white silhouette. The way out of a combo (`BREAK`, world/duel.js, from Brawlhalla, Guilty
  Gear and Smash): from a combo's 3rd blow Dodge breaks her out into her own dodge (once in 4 s);
  Dodge just before landing flat techs into a roll; each blow after the 2nd does 8% less, down to
  35% (`COMBO_SCALE`). Only a blow or a grab starts a reel; a free stand-in (`duelFree`) never falls
  by itself (her own jump used to freeze her). Tests in tests/duel.test.js.
- **Watch pro plays = rebuild the combat** (2026-12-03, the player: "when i say watch pro plays just
  look how combat is, you can keep looking and build a whole system you can redesin remake reanimte
  redo it fully ... you dont have to limit urself to pro games only, you can legit learn from
  everything ... make no mistakes"). Study only the fighting (neutral, openings, combo length,
  escapes, defence, pacing, hit feel, the KO), from any game or genre with great combat, and keep
  looking; not only sword fighters but archers, mages and thieves too, so every job gets its own
  great kit. Then redesign, remake and reanimate the combat as needed to make it the most exciting it
  can be, without asking move by move. Learn the craft, never copy a game's moves, names or look.
  Her drawing, face, hair, walk and idle stay (their own rules). Every change is measured with the
  duel sims, tests, live checks and film frames before it's shown. Research deeply first (text and
  pro videos, many games; the player called out shallow research). The 2026-12-03 research and the
  picked plan (about ten skills per job with clear jobs, free skills on cooldowns + MP skills + an
  Ultimate at low health, invincible reversals with long cooldowns, super armor broken by grabs and
  Break skills, counter-hit and punish, event banners, combos kept short, and a block with a timed
  "Just" reward once the player agrees) live in the memory note "combat research and picks"; build
  from it and add to it. Video study is at least 5 minutes per game over several matches, new games
  only.
- **Effects follow the blade** (2026-12-03, the player: "the effects are not matching the sword
  hitbox ... make sure it never happens again"). Every blade effect (smear, thrust lance, spike) is
  placed from where the drawn blade is at the blow (`strikePose` / `bladeAt`, which keep the same
  floor rule the drawing keeps), never at a set body height; a smear on the ground is clipped at
  the floor; each blow's blade lies inside its own hit box. Checked by tests/anim.test.js for every
  Warrior blow; a new move or effect must pass it.
- **Juggles.** Strikes with `hold` keep a monster level with her while hits land; a ground blow on
  one already up holds it about chest height (`GROUND_JUGGLE`). Hard launches tumble; a spike drives
  it into the floor and it bounces.
- **Movement tech.** Enemy Step (Jump in the air touching a monster: a fresh jump and the air dodge
  given back; not off a monster she just launched), short hop, fast fall, eight-way air dodge, just
  dodge. A press buffered mid-swing keeps the direction it was pressed with.
- **Grabs: duel only** (the player took grab out of the game on 2026-12-04; what follows is how it
  works in the duel). **(C, rebindable; Stats moved to U for it; `world/grab.js`).** Grab with the weapon (the player: "better to grab with
  the weapon"): run it through and hold it on the blade's point, the monster riding the tip as the
  pose swings it. Attack jabs it; C again throws the way you hold: forward flings it bowling over
  others, back over the shoulder, up a sky toss, down a pile-driver (from the air, a meteor). Throws
  never miss; bosses can't be grabbed; a miss costs a beat; dodge or jump lets go; held too long she
  throws it forward.
- **Smash/DMC feel, every job (`world/feel.js`, `world/physics.js`, `world/mobs.js`).** Short hop
  (Jump tapped) and fast fall (Down past the jump's top); a
  monster that bounces off a hard landing lies down a beat, and a hit on it pops it back up; thrown
  hard into the map's end it bounces back off once; a crumpling blow leaves it reeling. Running jumps
  carry further, turning at a run skids, coyote time and a jump buffer forgive late and early
  presses, and the air dodge goes eight ways (down into the floor it slides on). Fast moves leave
  grey afterimages (`RUSH_MOVES`, render/scene.js). Each has a test in tests/feel.test.js.
  Monsters react: hit in the air they twist with the blow, land with a squash and a dust puff (a rig
  gets its hit jolt), and show dizzy stars while crumpled, down or just up. A heavy blow sends one
  flying on a low arc that bowls over the next, which flies on in turn (monster ping-pong,
  `sendFlying` in world/grab.js; never on a crumpling blow). Attack out of a short run is the slide
  cut, a pop-up you can jump after.
- **Blows hit where the monster really is** (2026-12-02, the player: "hitbox ... follows it", "lunches
  the monster to air with no reason"). A monster's hit box rises with it into the air, never
  stretched down to the floor (`airBox`, world/combat.js). A plain press never launches: only Up +
  attack (and launch skills) send a monster up. A ground blow on a monster already up holds it about
  chest height (`GROUND_JUGGLE`). An air string never lifts her: blows that land hold her level, a
  whiff lets her drift down. Grabbed monsters let go where the throw puts them, never dragged back
  into her. Tests in tests/feel.test.js.
- **Skills still play out.** A skill plays its whole motion and a beat of recovery before another
  skill (`world.skillReadyAt`); only the dodge and jump cut it short. Basic attacks and skills weave
  once a blow lands (from the skill's `link` frame, see above). Game skills run on cooldowns; no
  once-per-combo rule anywhere (the player: "should never limit a player's fun").
- **Hits land on the animation, not on the key press,** and presses are buffered: build attacks as
  timed combo steps (`world/melee.js`: a move, a duration, strikes timed with `at`), so timing,
  stepping, knockback, launches and hitlag all follow the same rules.
- `tests/feel.test.js` holds the feel, `tests/melee.test.js` the combos and pace; extend them with
  every new job or skill.

## Making a job (2026-12-02: four base jobs, made from scratch)

The player retired every old job, path and skill system on 2026-12-02 and asked to forget the old
job rules. The game gets four base jobs, Warrior, Archer, Mage and Thief, finished one at a time
before any advanced job is planned; the player cares most about animation and feel. The Warrior is
the first and the model.

- **Nothing reused from the old jobs:** no old moves, effects, gauges or skills. Draw each move for
  the job (`render/moves.js`, its own prefix, like the Warrior's `wr*`) and each effect in
  `tools/fx-art.js` (`python tools/build-fx.py --only <prefix>`), in the effects style below.
- **Every job gets the whole feel above,** with a full moveset of its own like the Warrior's
  (jab, Fwd/Up/Down tilts, dash attack, five aerials), a dodge, and hotbar skills with cooldowns.
  No grab in the game (duel only).
- **Plain classic look for the base jobs** (the Warrior's is plain steel): a theme comes with the
  advanced jobs later.
- **Checked like a player before it's shown** (the "make no mistakes" rule): every move live with
  real key presses, frame sheets at game size, then one short clip.
- `docs/design/making-a-job.md` describes the retired system; read it only for history.

## Art, animation, and effects

**The research is there when it helps, not a reading list** (retired as a must-read 2026-12-10, the
player's rule audit: reading it before every design cost a lot and rarely changed the result).
`docs/art/research/` holds about 350 saved sources (UI and icons in `env.md`, effects and feel in
`fx.md`, animation in `anim.md`). Look something up when a design question is truly open; design
from the craft and the thing itself, not from our own older work.

**Effects are Tengu's own art, in the style the player picked: HD with a soft glow.** Effects
are drawn for the game in `tools/fx-art.js` as soft pastel shapes (4-tone ramps that lean violet in
the shadows, white cores, the game's curvy sparkle stars, outlined in a darker shade of their own
colour), rendered in HD (`FXHD.render`: three strip pixels per game pixel, smooth edges) with a soft
glow bloomed from their bright parts only. `tools/build-fx.py` renders them into the `cel*` strips
in `assets/fx/`; the game draws them smoothed, and blends each drawing into the next so effects
flow instead of stepping. Every effect is a short run of key drawings: a shape pops in, holds a
beat, then breaks up into beads and sparkles. Big versions (`big()`) are re-rendered at their own
size from the same art, never stretched strips. The player rejected code-drawn gradient glows, pack effects (pixel and HD alike) and bold black-outlined
anime effects; every effect in `assets/fx/` is now Tengu's own. Look at
references first (research/fx.md section 6, MapleStory) for what each moment should show. For job
skills, code drawing is for small supporting touches only (a tracer line, a sight's ticks).
Monster and boss effects are drawn in the creature's own soft remake style (rounded, own-colour
outlines, eased, fully detailed: `render/mobfx.js`, each boss's `looks.js`, the studio's Effects
tool), never plain gradient glows, flat rings or specks (see "Boss fights look alive").

**Indoors is indoors (the player's standing rule, 2026-11-04).** A room inside a building has
nothing of the outdoors in it: no birds, butterflies, gulls, fireflies or other critters, no
petals, leaves, snow, rain or outdoor motes drifting through, no street life, no sky, and no
birdsong or outdoor sounds. The outside shows only through a window or door; the room's own life
(a fire, steam, lanterns, a hammock) is drawn with it, and the floor you walk on is the room's own
painted floor, never a default ground strip (`look.floor: 'painted'`). Rooms set `indoor: true` (and a ceiling)
so the outdoor look, particles and ambience stay outside; see `docs/art/art-bible.md`, "Exterior
and interior design", and check every room for it before showing it.

**Squash and stretch on the character: allowed again (the player retired the old no-squash rule,
2026-12-03: "ignore my squish rule i think its not needed anymore").** Use it where it reads
better (a hit's recoil, a landing, a jump's take-off, a big swing), kept subtle and on real events,
volume kept. The old moves still carry squash values written before the rule, so `rigid` in
`render/hero.js` still flattens them and `tests/anim.test.js` still checks that: lift `rigid` for a
move only when that move is reworked and judged on film, never for all of them at once.
Monsters and bosses keep their soft-body jiggle (springy parts jolted by footfalls, like
Fawnelle's deer body), with their volume kept (2026-11-28). **A bit of bounce, not much** (the player,
2026-12-10: "stop over bouncy animating stuff, a bit is nice, but ur over doing it"): fluid and eased,
a small overshoot at real beats, damped springs; no big squish, no wobbly hovering, no jiggle on
everything. This limit beats any older rule asking for more bounce or for every part to move.

**The quality bar (the player's standing rules, 2026-11-01 and 2026-11-02, for everything).** The
bar is the newest work the player approved and liked, not any one old job (the Tide Mage that used to
be named here was retired with the old jobs). Every character, summon, NPC, monster, move,
effect, UI piece and map is held to it:
- **Its own idea, never generic.** Every move is drawn for what the thing *is*: a dancer dances
  (piqué, pirouette, arabesque, fouetté, a bow), a knight fights like a knight. Name each move for
  the figure it is and build the whole set from that one idea. Never borrow another job's swings,
  throws, poses or effects and re-skin them: reuse the engine (the rig, the timing, the strike
  system), never the motion.
- **Alive.** Nothing sits frozen: characters, monsters, props, plants, platforms, effects, UI and
  HUD all have motion or idle life; living things breathe and shift their weight, and faces and
  bodies act (react, emote, idle).
- **Fluid.** Anticipation, a clean strike landing early, follow-through and a held end pose; hair,
  cloth, tails, ears, capes, sleeves and dangling gear trail and settle on their own timing; changes ease in and out (smoothstep, springs, blends),
  never snap or switch on and off; motion runs on time at the frame rate with nothing stuttering,
  flickering or popping; animation phases come from a thing's own place in the world or its id,
  never from where it is on screen, and things on a moving platform move with it. Never multiply the
  clock by a speed that changes (`time * (base + mood)`): every change to the speed teleports the thing
  (Mossy Woods' willow tears, 2026-12-02). Carry a phase forward (`phase += dt * speed`), ease the
  mood driving it, keep a fixed number of drops or slots and fade them in rather than popping the count,
  and keep a face locked to the body it's painted on (tests/clock-speed.test.js scans every drawing).
- **Re-rig freely to get there.** Change how the weapon is held (its grip point, rest and ready
  angles), idle fidgets and the rig's poses whenever it makes the motion read better. Never the weapon
  itself: its size, shape and look stay as equipped.
- **Readable.** Standing, idle fidgets, ready, walking, jumping, talking and scenes keep the face
  clear. During a move, a hand or a held bow, crossbow, spear or staff may pass in front of the face
  or head (the player's calls, 2026-11-09 and 2026-11-16: it reads better than cutting the weapon
  out round her head), but no tip ever pokes out of her hair. The silhouette says what the move is
  at game size.
- **Its effects follow the moves**, in the job's own colour and shapes, never another job's
  defaults (no steel trails, pillars or emblems on a coral dancer).
- **Checked moving, then shown.** Look at every move as a strip of moments (`tools/move-strip.html`)
  and every pose for the face (`tools/hold-sheet.html`), fix what looks wrong, then send a short
  clip at the checkpoint as a normal MP4 (encode with ffmpeg; never GIF or WebP).

If something reads as plain, rigid or "default", it isn't done: rework it before showing it.

**Summons are built on a player character, with a new rig (the player's standing rule, for every
summon and companion).** Every person-shaped summon (a companion, a guardian, a spirit in a
person's shape like the kitsune guardian or an oni, anything humanoid a job calls to fight beside
it) starts from the player character (the hero's body, parts and drawing, so it belongs in the
game's look). A summon that is an animal or creature (a bird, a wolf, a phoenix) is never a person
in a costume: it is built on the creature rig like every other animal, with its own face, body plan
and gait (2026-11-22, matching "monsters never on the hero's body" and "creatures on the rig").
Either way it gets:
- a new rig of its own: its own skeleton, poses and joints on top of that base, never the
  player's moves and never another summon's;
- new animations of its own: very, very smooth and expressive, with anticipation, overshoot,
  follow-through and overlap, idle life and personality in every move, unique to it;
- a unique look: its own outfit, hair, ears, tail, face and props (draw new parts freely), and its
  own size and silhouette where the design calls for it (bigger or smaller, never stretched).
Never take a shortcut by reusing another character's rig or animations, and never draw a
person-shaped summon from scratch outside the player-character base.

**Freedom for polish, check-ins for real choices (the player's standing rules).** Small fixes and
polish that are clearly better (smoother motion, a cleaner pose, a fixed effect, a re-pose so a move
reads) don't need asking. Real choices (a job's idea, a look, how something should feel, what to build
next) go to the player first: stop at those points with 2-4 concrete options, your recommendation
first, and show samples (pictures or short videos) before the full build and between stages.
**Concept rounds for monsters and bosses** (merged 2026-12-10 from three rules that disagreed): one
concept for the whole design that fits its place and theme (no pick round for the body, outfit or
moves, 2026-11-26), but the face and the hair, the parts that most often go wrong, get three or four quick
options side by side to pick from before they're built (2026-12-10). Never ask about what an OK'd
concept already shows (2026-12-01). "Not bad, but..." is not a pick: it asks for a new round.
Keep the other standing rules (hits on the animation, no spam, never restyle a weapon) and show the
result with pictures or videos.

## The art standard (the player's standing rules, 2026-11-09)

Every character, monster, summon, NPC, move, prop, map, effect and UI piece meets all of these.
"(test)" marks a rule a test checks: the rigs and motion in `tests/rig.test.js` (every frame of
every move), placement and readability in `tests/placement.test.js`, map-change cleanup in `tests/session.test.js`, and silhouettes, faces, mouths, stamped props and
wind-ups in `tests/art-standard.test.js`. Moves or files that broke a rule when its check was
written sit on that test's KNOWN list, to be fixed (a fixed one must come off it). Rules without a
test are checked by eye on the strips, the hold sheet and a real map before showing anything.

**Rigs**
- **Joints bend the right way:** elbows and knees never bend backward or past a natural limit. (test)
- **Hands really hold things:** the weapon's grip sits in the hand on every frame; no floating
  weapon, no gap between fist and handle. (test)
- **Nothing comes apart:** arms, legs and head overlap the body at the joints in every pose. (test)
- **Feet stay planted** on the ground during attacks, idles and turns; they slide only when stepping. (test)
- **Limbs never change length:** upper arm, forearm, thigh and shin keep their length in every pose. (test)
- **Joints pivot at real joints** (shoulder, elbow, hip, knee, neck).
- **The neck has limits:** the head turns and tilts within a natural range. (test)
- **Feet follow the ground:** on slopes and steps the feet tilt with it and the body adjusts.
- **Hands have shapes:** a fist to punch, a grip to hold, an open hand to cast or wave, a point to
  point; never one hand shape for everything.
- **Layer order never flickers:** the back arm stays behind the body and the front arm in front; a
  part changes layer only at a planned moment of a move.

**Dressed monsters and bosses on the blank bases** (the player's fixes, 2026-11-28; Lady Marigold
and Madame Velvet are the model)
- **Every polish the model boss got, every new boss gets:** before showing a new boss's final art, go
  down everything Lady Marigold was polished with (these rules: shoulders sloped, rolling with the arm
  and merged into one smooth shape; necks one outline, shaded with a jaw shadow; one shared skin; clothes
  locked to the body; skirt from the true waist; bust and chest shaped with light; trims on chokers and
  bands; hair, faces and heads by "Painted heads and hair"; footfall jiggle; glow under the outlines;
  outer outline only) and do each one for the new boss, not only what the player happens to point at.
- **Every finger rigged** (the player, 2026-11-28, the Mirror Twins): any character with hands that
  have fingers (bosses, people-shaped monsters, NPCs, summons on the player rig) gets real fingers, each
  rigged on its own: every finger and the thumb its own curl (two joints, foreshortened as it folds),
  the spread its own too. Poses set named hand shapes (relaxed, open, fist, point, clasp, and any the
  character needs), eased with a light bounce, the fingers following one after another, never snapping.
  Never a round mitten under a glove, and never a bare base hand left drawn under a dressed one.
- **A concept is only a placeholder:** it settles the design (silhouette, colours, hair, face, outfit,
  gimmick) for the player's OK. The final art is then redrawn from scratch at full detail: new head,
  hair, face, outfit and props, never the concept's shapes with detail added on top. The agreed design,
  the untouched base copies (rig, body, skin) and everything learned (techniques, the painting kit,
  these rules) carry over; the concept's own drawings don't.
- **What's behind the head hangs behind the whole body:** back hair, curls and far ears are hung under
  'armF', the first part drawn, never under the neck, or they lie over the shoulders and the shoulder
  looks broken on the walk. Something behind the head that really sits in front of the body says
  "in front of the body" in its comment. (test: `tests/boss-layers.test.js`)
- **Clothes are locked to the body:** anything lying on the body (necklines, frills, bands, bibs,
  straps) is clipped to the body's outline this frame (`a.blTorsoPts`) before it is drawn in a bone's
  frame, so it never hangs past the sides on the walk. Only things that hang free (tails, bows,
  watches, keys) draw outside the clip.
- **One skin, painted once:** every bare skin area (chest, shoulders, upper arms, neck) is painted with
  the same skin function in the same frame, clipped to each part's own outline, so no seam shows where
  the base's flat skin meets painted skin. No glows patched over a join.
- **Necks are one outline:** a neck is a single outline shape (never a chain of discs, which bulge
  into a dome), repainted only where it rises above the body, with no blend band onto the chest.
- **The shoulder and arm are one shape:** one convex shape over the shoulder corner, the round of the
  arm and the upper arm down into the armpit, with a soft armpit hollow so the arm grows out of the
  body. Every point of it moves smoothly (fixed points of the outline, fixed shares of the arm; never
  a nearest point or a scan that can jump), the hollow fades out before its neighbours can change,
  and it is drawn from a fixed number of even steps. The shoulder corner is skinned partly to the
  upper arm so it rolls with the arm.
- **Fit the head and neck to the character:** a base's head and neck are only a mannequin's. Each new
  character gets its own face shape (defined: cheeks, jaw and chin, never a round ball) and its own
  neck fitted to its painted head: when the head is drawn bigger or smaller than the base's, the neck's
  width and the head's height on it are changed in the character's body copy to carry it (a short,
  wide enough neck under a big doll head; never the base's thin stalk left under a resized head, and
  never the chin sunk onto the collar). Check it next to the other bosses.
- **Shoulders slope:** a woman's shoulders run down from the neck in one soft line to rounded tips
  (the round of the arm sits clearly below the foot of the neck), never level and square like the
  mannequin's.
- **Nothing pops:** every dressed rig passes `node tools/jitter-probe.mjs <id> --sched=60` with no
  jumps of its own. (test: `tests/boss-jitter.test.js` for the remade bosses)

**Boss fights look alive** (the player, 2026-11-28, after watching Lady Marigold's full fight)
- **Super armor:** a party's blows only light a living boss up. Never a stagger, a flinch, a jolt of its
  springs or loose parts, a hurt face or a hit-stop shudder (2026-11-29, the player: "hitting her shakes
  her a lot, all bosses should have super armor", "bosses should never stagger"): render/monsters.js
  passes no hit to a boss's rig (`mo.flashT` only), render/scene.js skips its shudder, and
  tests/boss-armor.test.js checks every rigged boss. Its own idles, faces and attacks show through the
  whole fight.
- **A fight idle of its own:** between casts a boss keeps acting in character (Marigold's waltz sway,
  giggle, flourish and watch glance; Velvet's tapping toe, spectacles push, finger wag), with faces
  that change as the fight goes on and darken with each phase. Never standing still with one face.
- **Its own basic attack:** a wind-up and a strike posed in character from the rig's attack phase
  (`a.ph.antic`, `a.ph.strike`), eased, with its face; never a rig with no attack motion. Keep the
  elbow softly bent in a fast strike (about 25° or more): a limb swung in fast and straightened
  overshoots into its joint's stop and snaps (the jitter probe caught it on Madame Velvet's swat).
- **Effects are never simple:** every cast's telegraph and landing is drawn in full detail in the
  boss's own look and smoothly animated (In Full Bloom: a real ruffled marigold opening ring by ring,
  its petals flung outward on a scalloped shockwave, petals raining down). Flat ovals, plain rings or
  specks are not finished art; flying bits are big enough to read as what they are.
- **Fights are learnable and themed** (2026-11-18, 2026-11-26, 2026-11-30): FFXIV-style named rotations
  per phase with a cast bar (`world/bossfight.js`: buster, raidwide, stack/spread and 1-2 signature
  moves), health sized from a live run so a group fights about 1.5-2 minutes. Every cast is an action
  of the boss's own story with its own drawn look; a remade boss keeps the story, never the old boss's
  mechanics or adds. Signature moves may come from the mechanics library (`docs/mechanics.md`), and
  every fight passes the human-dodge check: a fail means more time or a second way out, never a test
  change. Hard-mode and co-op extras wait until every dungeon is remade.

**Painted heads and hair** (bosses' heads painted with `render/bossart/kit.js`; the player's fixes on
Lady Marigold, 2026-11-28)
- **Hair has its own outline colour:** a deeper tone of the hair itself, soft and never near-black.
  The costume's lighter ink round dark hair reads as a pale halo, not a line.
- **Glows go under the outlines:** a glow or aura behind a figure is drawn in the outline pass, before
  any outline, never in the fill pass, where it would lie over the outlines like a haze.
- **Hair is designed, then drawn** (the player, 2026-11-29, Lady Chanterelle: "the hair is incoherent
  ... this is the weakest part"; these rules replaced older ones that pushed toward lock-by-lock line
  work). In this order:
  1. **Silhouette first:** the hair's whole outer shape is designed as one mass before any lock: simple,
     recognisable, with real volume above the skull and sides that curve with the head (never straight
     walls like a helmet). Check it as one solid fill.
  2. **Flow from the parting:** every clump grows from the parting or crown and follows the skull's curve
     outward and down, like water from a fountain. Fringe, side locks and back hair continue one another
     as one head of hair; never separate pieces stacked on a cap.
  3. **A few big clumps:** each area (fringe, each side, back) is 3 to 5 clumps of clearly different
     sizes, one dominant; a clump may split into a smaller lock near its end. Never an even row of
     same-size locks (a comb or a curtain).
  4. **Shade in masses, not lines:** the form is carried by value: a big shadow under the fringe and
     inside the hair at the nape and behind the face, a lit top, a rim of light on the lit side, one
     shine band. A clump is told from the one behind it by its own shadow on it, never by a drawn line;
     at most one fine separation line per clump, and none on light hair at game size.
  5. **Light hair gets strong shadows:** white, blonde and pastel hair uses a clearly darker, hue-shifted
     shade (warm or cool, never grey) for its shadow masses, or its shape vanishes.
  6. **Each head's hair is its own** (2026-12-10, the player's rule audit: the old "Lady Marigold's art
     style is the model for every head" made every boss's hair look alike). Copy the craft, never one
     boss's look: front hair outlined only round its outside in its own deep colour, no line ever
     crossing inside the hair. How the locks are shaded, shined and finished (glint rings, baby hairs,
     fine locks over big ones, the kit's hlock or something new) is chosen for this character's hair
     type and style: straight, wavy, curly, heavy, wispy, sleek, messy.
  7. **Tips taper to clean points** (the player, 2026-12-10): a lock narrows smoothly to a clean point,
     never a round drip blob, a notch or a split end. Rejected on Lady Chanterelle: needle points with skin
     showing between them, V-shaped leaf points with thick ink, round blobs on thin locks (drips), stubs
     turning back up (claws), radial spikes. (Props are the other way round: blunt round ends.)
  Each new head's hair is planned in a short hair brief with the concept (silhouette, parting, flow
  direction, clump plan, where the shadow masses go), and a boss's hair is tried as three clearly
  different options on the same face for the player to pick. Offer samples as a
  switch in the boss's head.js (`export const HAIR = { style: 'A' }` and `HAIR_STYLES`, the style in every
  piece's cache key, like Chanterelle's EYE / EYE_STYLES) and show them with the runner's `styles <boss>`.
- **No stray lines in hair** (the player, 2026-11-29: "Please add the lines rule it keeps coming"; it came
  back on Lady Chanterelle four rounds running). Every line inside the hair belongs to one lock: it is
  drawn right after that lock, clipped to that lock, and before the locks in front of it, so they cover
  it. So no line ever crosses another lock, runs past a lock's edge, dangles outside the hair, or
  reaches the tip (side lines stop at about four fifths of the lock). Never a pass that strokes every
  lock's lines after all the locks are filled (each behind lock's line then lies over the ones in
  front). No decorative scratches: no combed strands on the crown, no loose wisps hanging free, no
  strand lines on light hair at game size. Before showing any head, look at the hair alone at 10x on a
  plain background and check for any line that crosses, floats, dangles or ends in a dark mark.
- **Only hanging locks are outlined:** never the hairline of hair swept back off the face (Madame Velvet:
  an outline round her hairline framed her face like a hood and she "looks worse"; reverted).
- **No loops at the parting:** any fine line between locks runs down each lock's sides only, starting
  below its root, never all the way round its rounded start.
- **No stray lines across the face:** loose wisps sit at the temples and hairline edge, never across
  the forehead or brows, where they read as cracks.
- **Hair shine is crisp:** one short, thin glint on each lock where it turns, lining up across the
  locks into a broken ring; never a wide blurred band laid across the hair, which reads as a smear.
- **Hanging curls get a finer outline** than the head's hair (about three quarters), so long ringlets
  don't look heavy beside a pale face and dress; see-through ghost tips may fade outline and all.
- **Buns and updos show their coils:** a bun is drawn with locks sweeping round it (their fine edges
  and a glint where they turn over), never a plain ball.
- **Define a cute head with shading, not length:** a SHORT soft V or heart jaw (2026-12-10), light on
  the cheekbone and chin, a soft shade under the cheekbone; never round, never a longer face or a long
  sharp V spike ("Marigold head looks horrible now and not cute", reverted). For a head the player already approved, change one thing at a time.
- **Small accessories get trims that match the outfit:** a choker or band gets fine gold edges and a
  lace frill like the bodice's; a scalloped edge is one soft wavy line, never a row of separate dots.
- **Hurt eyes are > <** (the player, 2026-11-29: "fix all the hurt eyes from < > to > <"): squeezed-shut
  eyes point toward the nose, the left eye > and the right eye <, never < >. Every new or remade boss.
- **Every loose part rigged** (the player, 2026-11-29: "rig pretty much everything for easier animations"):
  each boss gets a parts rig from `render/bossart/parts.js` (`makeParts`): ears, tufts, each side lock,
  fringe, back hair, glasses, bows, tails, coat tails, wings, props, effect strengths, each a named part
  with its own pivot and spring (follow-through, small idle twitches), driven in pose() by `goal.<part>`,
  from outside by `m.parts`, jolted by `kick`. Head hair pieces are split a piece per side so each turns
  about its own root. Check every part at both ends of its range with `tools/zz-partsheet.js`.
  Every small detail that would hang or sway in life is on it too (the player, 2026-11-29: "rig
  everything so detailed and perfect smooth"): chains, charms, whistles, pouches, cloths, tassels, lockets,
  each swinging about the point it hangs from like a little pendulum (low stiffness, light damping),
  driven by her lean, steps and jolts; never drawn fixed. Anything inside a cached head piece that must
  move is drawn live beside the piece, never keyed by its angle. Perfectly smooth: eased goals, springs that
  settle without wobble or pops, nothing snapping; the motion probe shows 0 jumps and only intended
  effects never settle.
- **Boss build rules** (the player, 2026-11-29, on Mother Alder's first final art: "the 2 other bosses are
  way better they should have rules to build her better ... look at how the manor bosses were made ... also
  from the 2 new made bosses ... newer > manor in that order"). Taken from how Lady Chanterelle and Warden
  Nightquill (render/chanterelle, render/nightquill: first) and the Manor bosses (render/marigold, velvet,
  twins: second) were built and fixed. Where they differ, the newer two win. Every boss's final art:
  1. *Start from a copy of a blank base, at the newest bosses' finish* (fixed 2026-12-10: the old "copy the
     newest boss's files" broke the player's IMPORTANT base rule). The body is always the monster's own copy
     of one of the 60 blank bases, never another boss's files. The shared kits (painting kit, hair, face,
     cloth, parts and turn helpers) are used for their mechanics; the look is designed new. Never a quick
     build at a lower level of finish.
  2. *A real body.* A legged human-style build unless the concept truly can't stand (Marigold floats on a
     train: a ghost). A trunk or wisp under a painted head reads as a costume column.
  3. *Her own height and build*, set with the leg length (`fbot`, the rig shifted so feet stay on the
     ground) and BIGK; widths for stocky or slim; never the same as the last boss.
  4. *Real clothes with structure, not a dress by default*: Chanterelle's dungarees (bib, straps, stitched
     seams, pocket, brass buttons, turned-up cuffs, laced boots with eyelets), Nightquill's double-breasted
     coat (gold piping, two rows of buttons, cravat, stand collar, split coat tails), breeches gathered in
     banded cuffs; the Manor's boning seams, lapels stitched at their edges, pleated shirt fronts, satin
     gloves with a sheen line and cuff, cuff links. Folds shaded as cloth; every hem finished (piping,
     scallops, a stitched line).
  5. *Three values*: one main colour (usually the hair), one light neutral, one dark neutral, one small
     accent; hair, skin and the biggest garment clearly apart in value at game size. Clothes in her own
     colour family. (Rejected: Chanterelle orange-on-orange, Alder green-on-green, Nightquill's navy.)
  6. *Motifs as accents only*: leaves, feathers, petals, scales and chevrons on trims, cuffs, hems, a
     pocket, a capelet's edge, in low contrast; big areas smooth. No stripes on skin or sleeves; no two
     line patterns crossing (plaid).
  7. *Nature or animal features that read at game size*: ears, tufts, tails, wings, feet (big, placed in
     the silhouette, each with its own form: coverts, barring, grizzle, talons).
  8. *A signature prop, large and finely detailed, in the near hand* (the far arm hides behind the body),
     with its own light or effect (Nightquill's lantern: cap, finial, bars, flame, warm glow on her;
     Chanterelle's trug of different mushrooms). Small accessories with a story (Marigold's dance card and
     stopped watch, Velvet's spectacles and keys, the Twins' metronome and badge).
  9. *Hair at the newer bosses' finish*: bangs or a bare forehead as the character's design calls for
     (no fixed rule either way, 2026-12-10), defined locks each with its own
     light and lines inside it, crown shine, back hair shaped in locks; one hue a little apart from the
     clothes. Head on the body (a neck, a collar or hair joining it; never floating).
  10. *A face of her own*: own face shape, own nose, a full set of faces (hurt is > <); and never generic
      eyes, brows or mouth (the player, 2026-11-29: "special iris rule, mouth rule, eyebrows rule, it
      shouldnt be generic"):
      - *Iris*: its own pattern built from her theme, not rings + fibres + a round glint on every boss: its
        structure (Nightquill's owl disc, Alder's tree rings), its colour story, its pupil's shape and its
        glint's shape (Nightquill a crescent moon, Chanterelle a leaf, Alder a dewdrop) all hers. No two
        bosses share a glint or a pupil shape.
      - *Brows*: their own shape family from her theme and character (Chanterelle small round soft badger
        brows, Alder willow leaves with a lit midrib), each expression bending that shape, never a plain
        line.
      - *Mouth*: her own vocabulary: lip shape, how its corners turn, the outline of every open mouth and
        talking vowel drawn for her (never the shared small/o/frown/smile set copied from another boss).
  11. *Everything that hangs moves*: every loose piece on the parts rig (each lock, ear, tuft, tail, coat
      tail, sash tail, skirt panel, prop), each on its own spring like Marigold's petals, train and sash
      tails; small idle twitches.
  12. *Presence*: a signature idle the newer way (near arm, readable at game size: Chanterelle sniffing her
      trug, Nightquill nodding off and jolting awake) grown toward the Manor's acts (named beats with
      props and moods, Marigold's 30 s act); one soft ambient effect in her own style (spores, lantern
      light, petals); her own fight idle and attack poses.
  13. *Very detailed* (the player, 2026-11-29: "they need to be very detailed"): a boss carries the small
      true-to-life details a costume designer would add, each fitting her story, picked for her (hardware,
      seams and stitching, pockets, trims, a few accessories, texture on props). Fine, low-contrast, never
      noise: they reward a close look without cluttering the game-size read.
  14. *Rich, never plain* (the player, 2026-11-29, on Mother Alder: "looks kinda plain"). Since the
      2026-12-10 rule audit this is an idea menu, not a must-have list (giving every boss all of it made them
      one recipe and cluttered): pick what fits her: a flowing secondary shape (sleeves, cape, train, coat
      tails, wings, a tail), layered garments with an embroidered border, hair ornaments woven in, a presence
      effect around her (cross-faded front and back so it never pops), a signature prop that reads at game
      size. Compare her with the approved bosses in the line-up; if she's the plainest there, she isn't done.
  15. *Check before showing*: side by side with Chanterelle, Nightquill and a Manor boss at game size and
      at 3x; the motion probe, the parts sheet, the layer and art tests; fix anything plainer, busier or
      flatter than them first.
  16. *Held things point the right way* (the player, 2026-11-29, on Lady Chanterelle holding her trowel
      blade-back toward her own face through her whole fight: "How did u not catch this? can u add a check to
      always find these erros"). A blade, tool or wand has its working end out ahead of the hand, toward
      whoever she faces, the handle's butt back toward her; a staff or held-up thing stands up from the hand;
      a basket or lantern hangs down. Every held or hung prop marks itself as it's drawn
      (render/bossart/held.js `heldMark(ctx, a, name, 'point' | 'up' | 'hang', grip, end, shown)`), and the
      boss goes into tests/held-props.test.js with its props and cast poses: it plays her through idle, walk,
      fight idle, wind-up, strike and every cast, facing both ways, and fails on any frame pointing wrong or
      any listed prop that never marks itself. Beyond the test, every pose sheet gets a close-up of each hand
      holding something, and it is judged as a prop in use: which end is gripped, which end does the work.
  17. *Act with the whole rig* (the player, 2026-11-29, on Lady Chanterelle's fight: "Her own animations are
      a bit generic and bland, could use waaaay more expressive fitting animations", "could look better feels
      stiff", "wasnt she fully rigged part by part?", "please in the rules, u must use all of her rig"). A boss
      is rigged part by part so that every part acts: her own animations (fight idle and its moments, every
      basic attack, every cast, phase moments) drive ALL of it on purpose, not just a lean, the head and two
      arm angles blended between held poses:
      - the body as separate joints: hips (pelvis, turnP), waist, chest (turnC), shoulders (shrug, reach),
        neck (neckR) and head, each with its own timing, a move rolling up through them (hips lead, the head
        last, each overshooting and settling);
      - the legs and feet: weight shifting through the knees, steps, rising onto the toes, a heel lift, a
        stomp, a hop, never planted still through a fight;
      - both arms through shoulder, elbow and wrist (hw), and the hands finger by finger: their own shapes
        for each beat (a fist, a point, a fussy flutter, a pinch, a grip tightening), moving, not three fixed
        grips;
      - every sprung part cued as an actor in the beat, not only following: ears flick, prick and pin back,
        the tail lashes or lifts, hair and ribbons are tossed, a held prop swings, jostles or is brandished;
      - her face changing with the beat.
      Acting harder must never break her: an arm drawn in front of her body comes round her side (never out of
      her chest: "arms enters her body"), and a far arm never reaches past her middle. Expressive is not
      bouncy: the "a bit of bounce, not much" limit (2026-12-10) wins, and a part that has no reason to move
      in a beat stays calm. tests/rig-use.test.js no longer fails a boss for quiet parts (retired 2026-12-10:
      it pushed every boss to overact); it still fails a front-drawn arm that starts inside her outline. Each
      boss's rig reports its final pose every frame (`a.mo.rigOut`, `a.mo.handsOut`). Judge the acting on
      film, moving, not on stills.
  18. *Many bones, every body part* (the player, 2026-11-29: "the rig is very simple, it needs to have waaay
      more bones that can cover each body part"; Lady Chanterelle's rebuild approved "Looks good"). A boss rig
      is not a body plus a few swinging parts. Since the 2026-12-10 rule audit, bones go where her moves use
      them, not every bone on every boss: build the ones her acting and look need from this list:
      - hair locks, ears, tails, ribbons and cloth as jointed chains (`chain`, 2-5 joints), drawn bending
        seamlessly (`bendMap` for live shapes, `bendPiece` for cached pieces), so a flick runs down them;
      - every finger and the thumb in three joints, each its own spring (tips settling last), wrists that tip
        the hand both ways, forearms that twist;
      - face bones (`faceBones`): each brow's inner and outer end, upper and lower lids, eye widening and look,
        jaw and each mouth corner, cheeks, nose, springing between expressions (but an open eye and a shut-eye
        drawing never blend: lids close, then one-frame swap, the eye-close rule);
      - clothes as parts: sleeves that swell and squash, straps, bibs, frills scallop by scallop, cuffs;
      and her moves cue these bones on purpose (rule 17). Keep the drawing cost close to the Manor bosses'.
      Bones are not a licence to flop about ("back hair moves to much needs to be pinned, if u find anything
      that moves a lot pin it also"): hair is pinned, stiff and well damped, only stirring (her back locks'
      tips a few degrees over a whole fight); ribbons, cloth, frills and ears settle quickly; check each
      part's range with tools/zz-riguse.mjs and on film, and pin whatever swings a lot.
**Animation**
- **Arcs:** limbs and weapons travel on curves, never straight lines between poses.
- **Uneven timing:** every move has one fast moment and one held moment, never even spacing.
- **No linear motion in bodies:** every pose change of a character, monster or summon eases in and
  out. (test) Things that really travel at a steady speed (arrows and bolts in flight, drifting
  clouds, scrolling backgrounds, moving platforms, loading bars) are exempt.
- **A chain, not a block:** on a big move the hips lead, then the chest, the arm, the hand or
  weapon, each a beat after the last.
- **A strong line of action:** every key pose has one clear C or S curve through the body.
- **Silhouettes read:** every key pose says what it is as a solid black shape.
- **Moving holds:** a held pose keeps breathing or drifting after about a third of a second.
- **Turning has a turn** for NPCs, adventurers, monsters and cutscenes: the head looks first and the
  body follows, through a front view, never an instant flip or a narrowing squeeze (the strict turn rule,
  2026-12-09; tests/turns.test.js for every new monster). Your own turns are instant: you face the way you press.
- **Landings land:** a jump ends in a crouch that takes the weight, then a rise (a small squash is fine
  since 2026-12-03, kept subtle). It's only the look: you can move, jump or attack straight out of it, with no lock.
- **Power shows in the wind-up:** for monsters and bosses, the bigger the hit, the longer and deeper
  the anticipation and the heavier the recovery. For you, a big move shows its power in the pose, but
  it still starts on the frame you press, and skills keep their timing.
- **Hits react to their direction:** a monster flinches away from the side it was hit on.
- **Every enemy attack has a visible wind-up**, so you can see it coming. (test)

**Drawing**
- **One light, one style:** every sprite, prop, map and effect is lit from the same upper-front light,
  at the same HD scale, with the same outline weight (see the art bible).
- **Big, medium, small:** one big shape that reads from far away, a few medium ones, small detail only
  where the eye should go (face, hands, weapon).
- **Values first:** a design works in greyscale before it gets colour, the strongest contrast at the face.
- **Real volume:** forms wrap, overlap and turn; nothing is a flat cut-out.
- **Materials read as what they are:** metal shines sharp, cloth folds soft, wood has grain, skin is warm.
- **Clean clusters:** no stray pixels, wobbly lines or muddy gradients; line weight follows form.
- **Consistent proportions:** each character keeps the same head-to-body ratio, eye height and hand
  size in every pose, outfit and scene. (test)
- **Recognisable silhouettes:** every named character has its own hair shape or accessory; no two
  share a silhouette. (test)
- **Hands and feet stay readable** at game size, never blobs.
- **A final polish pass:** zoomed in, at real size in a real map, and (for new designs and big
  changes) beside a reference from a top-quality game. If it looks worse side by side, it isn't done.

**Hair**
- **Volume:** hair sits above the skull with real thickness, the part in the same place in every pose.
- **Moves by its weight:** long heavy hair swings slow and settles late, short hair bounces quick;
  every lock follows the way you move and the wind.
- **Bangs never hide both eyes** unless the style is designed to, and hair never cuts across the
  eyes by accident in motion.

**Eyes**
- **Eyes look at something** (the player, a monster, whoever is talking) and dart from point to point
  quickly rather than sliding; gaze uses a few fixed directions (speed rules).
- **Eyes fit the personality:** soft and lowered for shy, sharp and level for confident, half-lidded
  for sleepy; each character has its own set.
- **Eyes stay a fixed distance apart, never cross, and keep steady highlights.**

**Face and mouth**
- **The face reacts first:** an emotion shows on the face a beat before the body follows.
- **Brows do the acting,** one at a time for mixed feelings.
- **Expressions change through an in-between,** never snapping from calm to shocked; faces use fixed
  shapes (speed rules).
- **Marks are rare:** an extra flush, sweat drops and anger marks for real moments only. The soft
  cheek blush that's part of a normal face stays.
- **A full set of mouth shapes:** closed, small o, open, wide, smile, frown, a tight line, teeth; at
  least six in regular use. (test)
- **Talking uses real shapes:** vowel-like mouths, not open-close flapping (fixed shapes, speed rules).
- **Mouths stay centred and the same size,** on the face's centre line in every pose.
- **No stuck default smile** on NPCs, bots and monsters: their mouths rest naturally and react. The
  face a player picks for their own character in the creator is kept as chosen. (test)

**Life**
- **Personality in the idle:** every named character (NPCs, sweethearts, bosses) has an idle that says
  who they are; bots draw from a pool of personality idles (the crowd's loops stay in the cache).
- **Eyes are alive:** each blinks at its own rhythm (set from its id, never a random number), glances
  around and looks at you when you come near.
- **Shutting eyes: close, then swap, never fade** (the player, 2026-11-29, on Lady Chanterelle: "found a bug
  with eyes", then "this fix is good save it in the rules it should always be done"). An open eye never
  cross-fades into a shut-eye drawing (happy arcs, > <, a squeeze): two different line drawings half see-through
  read as doubled ghost lines, and a fade that never quite finishes leaves the open eye faintly under the shut
  one. Always: the lids close almost wholly on the open eye; then in one frame the shut eye replaces it, growing
  from a flat line into its curve; opening, it flattens back to a line, swaps, and the lids open from there.
  One drawing or the other, each wholly drawn, at every frame (Chanterelle's `drawFaceBones` is the model).
  The same for any two expressions drawn as different pictures: swap at a moment they look alike, never
  blend them.
- **Breathing and weight:** everything living breathes and shifts its weight; nothing stands like a statue.
- **Secondary motion:** hair, ears, tails, capes, sleeves, ribbons and dangling gear trail and settle on
  their own timing, never in lockstep with the body.
- **Characters react to the world** through animation on existing characters only (a flinch at a hit,
  a cheer at your level-up, a shiver in snow), never a new system or gag.
- **Acting, not posing:** emotions use the whole body, each character in their own way.
- **No twinning:** poses are never perfectly symmetrical (one shoulder higher, weight on one leg,
  hands doing different things).
- **The world breathes:** grass sways, water ripples, lamps flicker, smoke drifts, signs creak. No
  filler critters (hopping birds, random bugs, scattered wildlife: the player removed the town
  critters and the canyon's ground birds). An animal with a purpose (farm animals, pets, the Mochi)
  is welcome, built as a live puppet on the creature rig with its own face.

**Design**
- **No overused defaults without a twist.** Banned as the core of a design: plain fire/ice/lightning
  trios, basic slimes, generic skeleton knights, runes on everything, and new monsters or jobs that are
  just a recolour (cosmetic colour options are fine). Every new design has a one-line idea and one
  signature detail nobody else has.
- **Readability first:** you, monsters and anything you can interact with stand out from the
  background in greyscale on every map. (test)
- **Colour discipline:** each area keeps a small palette; its brightest accent goes to what matters
  (loot, portals, quest people) and to legendary gacha sets, the chase.

**AI-like tells (banned)**
- Stamped or mirrored copies of the same prop or building (test); random clutter; light from different
  directions in one scene; mixed pixel sizes; glow on things that don't give off light (effects, lamps
  and magic may glow); busy noise detail that adds nothing to the shape; things clipping into each other.

**Placement**
- **Everything rests on something:** props and characters sit on a surface with a small contact shadow;
  only magic things float, with a shadow below. MapleStory ledges, platforms, clouds and sky islands
  are exempt and stay floating. (test)
- **Nothing overlaps:** standing NPCs, props, doors, signs and portals never overlap each other. (test)
  Moving players, bots and monsters may pass through each other, as in any MMO.
- **Scale makes sense:** doors, chairs, beds and stairs fit the hero's size.

**Feel**
- **Every press answers at once:** the move starts on the frame you press; each sound plays at its own
  moment of the move (no extra sound on the press), and the hit still lands on the animation.

## Speed rules (no lag: the player's standing rule, 2026-11-08)

The player plays on a 144 Hz screen: a frame has **6.9 ms** for all of its work. Every rule below
is a lag that was really found and fixed; breaking one brings that lag back. `npm test` (the speed
tests, `tests/perf.test.js`) and `npm run speed` (`tools/perf-check.mjs`: every map, every job's
skills, every window) count what each frame does and fail when one is broken.

**Pictures (sprites)**
- **Never build a sprite key from a raw value** (time, a spring, a progress, a speed, a colour
  that blends): a new key every frame is a new painting every frame (2–6 ms each, plus 1–3 MB of
  garbage that stalls a frame later when the browser clears it). Round to fixed steps or loop.
- **Walks run on 24 fixed frames** (`WALK_FRAMES`), the hair and cloth springs held for each cycle
  (`walkHeld`, moving on only when they've really moved, 2 px), the breeze and flutter in time with
  the steps (`walkLoop`); the walk is painted ahead in the background (`spriteSoon`). The held gait
  compares in quarters: an exact gait reset the loop every frame you sped up.
- **Moves step**: yours 24 steps a move, everyone else's 16; a blend between moves 3 steps, the old
  move on 8; springs in whole pixels during a swing, breeze and flutter in time with the move.
- **Standing still loops**: the crowd 6 s at 8 fps (48 pictures each, so a town of thirty fits the
  cache), you 8 s at 20 fps, previews (shop, bag, creator) ~11 s at 20 fps. Scripted chore poses
  and `drawPosed` figures on half pixels. Mount springs on half steps; the dog in quarters.
- **Who paints where**: you are drawn exactly on the spot; everyone else's non-walking poses go to
  the sprite worker (`spriteAsync`, their last frame standing in for a frame or two); their walks are
  painted ahead; people up to 320 px off screen are painted ahead (`prepareHeroes`); a newcomer
  past the 2.5 ms crowd budget waits a frame for the worker rather than stalling it.
- **The sprite cache** holds 12,000 sprites / 384 MB on a computer (160 MB on a phone without
  `deviceMemory`): too small and a busy town's loops push each other out and repaint forever.

**Canvases, tints and copies**
- **No new canvas, tint pass or pixel read every frame.** Cache it, keyed by things that only change
  in steps, and cap the cache.
- **A copy of a character is drawn once and stamped**: afterimages are drawn and tinted once when
  they appear, then only placed and faded (`ghostImage`); copies in your own pose (illusions, clones) are drawn once a frame per tint and stamped at each copy
  (`copyImage`), into reused canvases. Never redraw the whole hero per copy per frame.
- **Static backdrop pieces keep their picture**: set-back hazed decos are redrawn 30 times a second
  at most (`hazedKept`), never every frame.
- **Colour blends step**: zone blends in eighths (`blendLook`), day and night in sixteenths
  (`tickDaytime`); per-sprite tint and veil copies keep at most 12 colours.
- **Swaying things lean a cached picture**: hanging drips are painted once straight and leaned by
  their sway as they're placed, never repainted for each step of sway. Bushes the same.
- **The glow pass only runs when something can glow** (effects, sparks, dungeon, boss mechanics,
  team link, zones on screen).

**Placing things on screen**
- **The camera sits on whole screen pixels** (`snap` in `drawWorld`): between them every thin line
  (grass blades, lip spikes, outlines) flickered as you walked.
- **Never `Math.round` a world position to whole world pixels** for drawing (houses, ledges, ropes,
  pets): it shakes against everything else, which lines up with the screen's own pixels (`snap`,
  `place`, `blit`). Cached pictures are drawn one to one, on whole screen pixels.
- **Nothing drawn may use `Math.random` or the real clock**: drawn twice with nothing moving, a frame
  must be identical (or it flickers). Animation runs on the `time` it's given.

**Budgets and caps (2026-11-09)**
- **Every system has a share of the frame:** drawing 4 ms, game logic 1.5 ms, bots 0.8 ms, sound
  0.3 ms (of 6.9 ms). Anything new fits inside its system's share; the speed check measures each and
  fails when one goes over. (The busy hunting fields, 83-101 fps live on 2026-11-08, must be brought
  inside it.)
- **The worst frames count:** the check tracks the slowest 1% of frames, not just the average.
- **Everything that spawns has a limit** (particles, effects, damage numbers, sounds at once,
  projectiles, loot on the ground); at the limit the oldest fades out. Nothing is unlimited.
- **Far away updates less:** monsters, bots and props well past the 320 px painted-ahead edge update a
  few times a second, and anything far off stops animating until it's close. Animation stays on time,
  so nothing pops or jumps when it comes into view.
- **Bots think on a timer:** their decisions (targets, paths, chat) run a few times a second, spread
  over frames so they never all think at once; their movement stays smooth every frame.
- **Routes are worked out once,** when a map loads, never every frame.

**Long sessions**
- **No slow build-up:** a 30-minute simulated session (hunting, map changes, windows, a boss) fails if
  memory or frame time keeps growing.
- **Leaving a map cleans up completely:** its monsters, effects, timers, sounds and cached pictures go;
  a test changes map 100 times and checks nothing piles up.
- **No garbage every frame:** normal play makes no throwaway arrays, objects or strings in hot code.

**Loading and size**
- **Fast loads:** the Windows app (or a cached web start) starts in under 3 s; a first web visit shows
  the title screen quickly while the rest loads behind it; a map change under 0.5 s, windows instant (timed).
- **No size limits** on files (the player's call, 2026-11-09): an effect gets as many drawings as it
  needs to move smoothly at 144 fps.

**Weaker machines**
- **The phone and busy-scene check:** with a phone's memory budget, a full town, a party fight and a
  boss together still hold 60 fps.
- **Fast/Sharp steps down on its own:** when frames run slow it lowers extras first (particles, glow,
  background detail), never the core look; it is the existing setting, not a new system.

**Every change**
- **No new feature without a speed check:** anything that draws, spawns or thinks goes into the speed
  test when it is built, not after lag shows up.
- **Never slower without saying so:** a new version is never slower than the last without saying so (the
  speed check at the end of a job compares against the last run).

**Errors are lag too**: an error thrown while drawing stops the frame (the buff icon for a buff that
isn't a skill; an attack in the air before you've landed reading an empty combo step). Guard
lookups that can miss.

**Testing it (the player's rule: test like a player, everywhere)**
- Measure speed **live, with the browser pane showing** (requestAnimationFrame timings); a hidden
  pane is throttled and lies. Counts of paintings (`paintStats`) are the reliable offline measure.
- **A check must be on the map it means**: dungeon rooms are entered through a run started at the
  gate (`startRun`), never loaded bare (that sends you back to the gate), and the check asserts the
  map. A check of the gate instead of the rooms passed unseen once.
- **Inputs like a real key**: a press is both `pressed` and `held` (the jump reads held; the flash
  jump needs a second press in the air).
- **Every corner**: spots spread over every floor and ledge (`surfacesOf`), not just the arrival.
- Write the findings to a log for the player.
- **The budgets and the long session:** `npm run speed budgets` times the logic and the bots on the
  busiest places; `node --expose-gc tools/perf-check.mjs session` plays 30 minutes. The drawing's
  budget is measured live in the game: in the browser console, `__frameTimes.reset()`, play a few
  seconds, then `__frameTimes.summary()` (each part's average and slowest 1%, in ms, and its budget).

## Tools to reach for first (Tengu Studio, 2026-12-01)

The studio (`docs/studio.md`; launch config **studio**, `http://localhost:8790/tools/studio/`) draws with the
game's own renderer, sends no cache headers (never a stale module), and saves into game data with undo. Its
background runner (`npx electron tools/studio/runner.cjs <job> ...`) does the same in a hidden window and
writes reports, pictures and films into the outbox (`C:/Users/admin/tv/studio/...`), which can be read as
text instead of taking screenshots. Use them before writing a one-off test page (no new `tools/zz-*` page
when a studio tool or runner job does the job; when one doesn't, make it a studio plugin or runner job).

**They add to the checks in the rest of this book, never replace one.** Stills (close-ups, line-ups, face,
value and style sheets, storyboards, a film's frame sheet) find problems fast and cheaply, but motion is
still judged on film and the jitter probe, and every piece is still judged at real size in a real map beside
its neighbours (the art standard) before it's shown. Numbers (values, drawing cost, loudness, a simulated
fight) flag what to look at; the eye and a live run decide. If a tool ever makes a check weaker or slower
than doing it by hand, use the hand way and fix or retire the tool.

- **Which tool does this?** `node tools/studio/find.mjs <a word or two>` lists every runner job and script
  that matches, with how to run it (it reads what the tools say about themselves, so it's never out of date);
  in the studio itself, Ctrl+K finds any tool, map or action. Look before building: a job that exists gets
  used, not rebuilt by hand (2026-12-07: a whole-map picture hand-rolled while `picture <map>` sat there).
- **Start of a session:** `node tools/studio/status.mjs` (first what's waiting on me: the player's new answers
  and picks, their open pinned notes, rules they made, and the errors the desktop app logged during their own
  play in the last week: tell the player what they are; then the branch, uncommitted work by area, unpushed
  commits, and only the fresh map checks, boss checks and runner jobs). Read the
  player's open notes (`studio/notes/*.json`, each with its picture and the files that draw the spot) before
  guessing what they meant. The status also lists the player's review answers (`node tools/studio/review.mjs
  answers`), their notes from real play (F9 in the game) and the rules they made in the studio
  (`docs/studio/new-rules.md`): write each new rule into this file where it belongs, then tick it.
- **Every finished change goes up for review:** `node tools/studio/review.mjs add "<title>" "<what changed, plain
  words>" <before.png> <after.png>` (the player answers under ⭐ Review; any picture there opens big, Before and
  After swapped in place with Space); mark notes being fixed and fixed with
  `review.mjs doing|fixed <note-id> [after.png]`. A choice between directions (a concept sheet) goes up as a pick
  card: `review.mjs pick "<title>" "<the question>" "<name>=<picture>" "<name>=<picture>" ...` (A, B, C, each with
  its own Pick button). When the player answers a card in chat instead, take it off the waiting list at once:
  `review.mjs approved "<words of its title>" ["what they said"]` (`review.mjs list` shows every card), so the
  board only ever shows what really waits on them (2026-12-07: 13 cards sat "waiting" for maps approved days
  before).
- **Reading results:** every runner job writes a short summary (`studio/summaries/latest.txt` and one per
  job); read that, and open the full report or pictures only when it points at something.
- **Finding the code for something on screen:** X-ray's *What's here* (click it), or `studio.whatsHere(x, y)`
  in the page: each thing there and the game files that draw it.
- **Showing the player a change live:** the studio in the browser pane, one change at a time. It opens as the
  easy studio (Build / Play / Check, the parts tray, quick scenes, the helper: docs/studio.md "The easy studio");
  room, layout and scene work the player may want to do themselves goes through it, and every expert tool (World,
  Room, Layout, Art, Animation, Effects, Scenes, Boss fights...) is in its Workshop. **Checking on my own:** the runner, one job at a time,
  never while the pane is rendering something heavy (the player's PC).
- **Never make a place worse:** take a Before & after (or `guard` against the baseline) before and after
  any art or layout change; the changed-map list says what moved.
- **Maps and layouts:** the Layout tool's checks and walk paths after every change (they include "Nothing stands on
  top of anyone": no spot on a person, nobody in a doorway or on someone, no prop over a person, door or bridge end;
  `tests/crowding.test.js` holds every map to it). **Nothing hangs in the air** (2026-12-02, the player: "let it
  never happen again"): every floor prop stands on level floor under both its feet (a tree on its trunk), every
  painted town thing stands on level ground with nothing reaching past an edge or over a slope, painted towns keep
  their buildings, signs and doors clear of each other and of the people and trees (render/<town>/layout.js is the
  one list of where things stand, read by both the art and the check), and every door swirl rests on its floor
  (`mouth` at most 29). The studio's "grounded" check, the crowding check and tests hold every map to it.
  `stuck <map>` for
  where players get stuck; World map / Door planner for doors; Map drafts and Task placer for drafts the
  player picks.
- **Before showing a map:** `node tools/studio/mapcheck.mjs <map>` (about two minutes; `--quick` for only the
  tests and the speed check, a few seconds): the map's own test and the shared map tests, the speed check, the
  studio's check, and the field stage's self-check in a hidden window (the runner's `fieldcheck <map>`: every
  tile at 2x saved for the look-over, the tips check, cut-off props with strips that meet on purpose left out,
  and the life probe on every screen of every floor, a low reading looked at three times). One report
  (`studio/<map>/selfcheck/report.txt`), which ends with what it can't check and is still mine: looking at every
  tile, night and every story state, a real walk with real keys, the Before & after, the review card. Once the
  player has said yes to the map, `mapcheck.mjs <map> --accept "<their words>"` keeps what the studio's check
  still says about it (`tools/studio/accepted.json`); from then on that map fails only for what got worse
  since. Never accept before their yes, and never to hide something new.
- **Rooms:** `check <map>` for the room's score and findings (bare walls, flat light, stamped copies,
  floating things, drawing time) before showing it; the Check tool's drawing-time sweep when a map may be
  slow to draw (`sweep all` for every map). (One check takes at most 30 off a score, so a map needs several
  different things wrong to fail; a painted map isn't asked to be "dressed".)
- **The game's windows:** `npx electron tools/studio/runner.cjs screens [map]` pictures the HUD and every
  window alone over the game's view, four to a sheet (`studio/screens/`), for any UI work: look at them all
  before and after.
- **A page to a picture:** `npx electron tools/studio/shot.cjs <page> <picture in the outbox> [width]` renders any
  page whole, off screen, at its true size: for concept sheets made of words and mock-ups (a plain page, then
  pictured), and for anything the pane's 800 px screenshots are too small for.
- **The outbox kept tidy:** `node tools/studio/tidy.mjs` says what old studio output has piled up (old check
  reports, old summaries); `--go` moves it to the archive beside the outbox. It never deletes.
- **Monsters and bosses:** a new one starts with `node tools/studio/new-monster.mjs <id> "<Name>" <base>`
  (a copy of a blank base, never the base itself); `jitter <monster> <secs>` (or `tools/jitter-probe.mjs`)
  once the work is approved; poses and moves in the Animation tool (exact scrubbing, onion skins).
  Close looks without screenshots: `closeup <monster> [part] [state] [face] [zoom]` (part: head, hand, tail,
  any part name) and `lineup <id,id,...> [zoom]` (feet on one line, labelled); `faces <monster>` (every face
  it has, its own list when its folder exports FACES); `values <monster>` (colour, grey and solid shape, and
  its three value groups: under 15 apart means they melt together); `cost <id,id,...>` (ms a frame);
  `styles <boss> [HAIR|EYE|...]` (every style of a switch on the same face); `oldnew <monster> [commit] [part]`
  (as it was at a commit beside now, drawn by that commit's own code: proof a change didn't make it worse).
- **Before showing a boss's final art:** `node tools/studio/bosscheck.mjs <boss>` (`--quick` skips the slow
  armor and jitter runs): her held-props, whole-rig, layer and armor tests, the jitter probe, pictures of
  her beside Chanterelle, Nightquill and Marigold at game size and 3x, her head and hands close, her face
  sheet and values picture, and her drawing cost beside theirs. A "gap" line
  means she isn't in that test yet: add her. Then judge the pictures (boss rule 15).
- **Boss fights:** Boss fights tool *Tune the pace* (the fight simulated at seven paces, saved as `_pace`)
  to get a fight near 1.5-2 minutes before the first live run (then confirm and tune its health on a live run,
  as "Fights are learnable and themed" says); `fightfilm <room>` to watch it; the human-dodge check for
  every cast.
- **Drafting a new boss fight:** the Fight maker (Workshop) lays out a rotation from the mechanics library's cards
  and fights it in the blank boss room at once; it's a draft to learn the shape from. A real boss's fight is still
  its own code with its own themed mechanics and looks (boss fight rules); its Normal and Hard versions get the
  pace tuner and the human-dodge check like any other.
- **New quests, drops, monster numbers:** the Quest maker (a chain to the chain standard, rewards priced to match
  the game's side quests), the Item maker (drops and potions on the money scale, who drops them) and the Monster card
  (numbers against the level's usual): they write the data editor's overlays, undoable. Still run
  `node tools/quest-audit.mjs` after adding quests, and the playthrough after a batch of them.
- **What there is to do at a level:** the Content web (Workshop, Look around): thin level bands, and which quests
  send players to a map. Read it before planning new content.
- **Trying a change as different players:** Play's Test hero (any job, level and gear in one click).
- **Cutscenes:** the Scenes tool (play from any step, edit in plain words); `storyboard <map> <scene>` to
  review its lines, faces and framing as a comic strip (a picture at every line, title card and cut-in, with
  its words); `scene <map> <scene> <secs>` to film it, and its moves are judged on that film.
- **Sounds:** `node tools/studio/soundsheet.mjs <filter>` shows each matching sound's waveform with its
  length, average and peak loudness and how far it sits from the set's middle (more than 6 dB off is flagged):
  level new sounds against their neighbours with it.
- **Tests:** once a change is approved (no tests on try-outs), `node tools/studio/affected.mjs --run` runs only
  the tests close to what changed (`--wide` adds the ones that merely load it); the whole suite still runs
  once before a batch is committed.
- **Dungeon full-run films:** the Play tool's autopilot, or the runner's `dungeon <id> film`.
- **Words:** the Text tool lists every line the player reads with its slips (placeholders, lines too long
  for a close-up panel, doubled words): use it for any text sweep.
- **Numbers:** the Balance tool (monster curves, money an hour, quest walking, capsule odds) and the Mochi
  lab (race balance) report; changes go to the player first, then through the Data tool (undoable overlays).
- **Before committing a big batch:** `nightly` (audit + stuck finder + picture guard against the last run)
  and read only its alarms.
- **Films for the player:** Capture (steady 60 fps MP4) or the runner's `film`. Every MP4 the studio saves
  gets a `-sheet.png` (about 18 moments in one picture: a first look at poses and timing; pops between
  frames only show on the film itself and the jitter probe) and a `-phone.mp4` (720p, for Remote Control)
  beside it; for clips made elsewhere, `node tools/studio/filmkit.mjs <clip.mp4>`.
  Never GIF or WebP.
- **The Rules tool** (`src/data/studio/rules.js`) holds the map and room rules a check can enforce. When the
  player gives such a rule, add it there with its check as well as here.

## Other standing rules

- **A job never replaces the weapon (the player's standing rule, 2026-11-09).** Every job holds the
  weapon you equip exactly as it looks: no job-only finish, recolour, prop or redesign of it (no
  hourglass, lantern or banner on the staff). A job's theme lives in its moves, effects and play;
  anything extra it summons is an effect drawn beside the weapon, never part of it.
- **Sounds come from the player's library (the player's standing rule, 2026-11-08).** Every new or
  remade sound effect, voice and ambience is cut from the Sonniss bundles at
  `C:\Users\admin\Desktop\claudeo` (tools/build-fight.py, build-voices.py, build-amb.py read it via
  `SONNISS_ALL`), layered, pitched and levelled to match the game's other sounds, and credited in
  assets/audio/SOURCES.md. Only when the library truly has nothing fitting (bows, footsteps) does a
  sound keep its old recording; tuned musical notes stay as they are.

- **Wiped jobs stay gone.** The old Mage line (Mage, Sorcerer, Cleric and every earlier try at them,
  wiped 2026-11-08) and the old Archer and Thief lines (wiped 2026-11-16) are never reused, restored or
  borrowed from (git history included), and earlier picks or rules given for them don't apply. All jobs
  since 2026-12-02 are the four base jobs (Warrior, Archer, Mage, Thief), built from scratch.
- **Never check retired jobs (the player's standing rule, 2026-11-04).** Jobs in `RETIRED_JOBS`
  (`src/data/jobs.js`) and anything left only for them are never audited, measured, reworked or
  reported on; audits and sweeps cover only the jobs a player can be today (`JOBS`).
- Commits end with `Co-Authored-By: Claude <noreply@anthropic.com>` (this beats any default
  attribution line); no model names in code or commits.
- When reporting to the user, describe what changed in the game in plain words: no code, file
  names, function names, or technical jargon. Show pictures instead.
- Don't open pull requests unless asked.
- Check in with the player at real choice points and fold their answers back into the work: see
  "Freedom for polish, check-ins for real choices" (art section) for how, and its two exceptions.
- **The game is funny, goofy and satirical (the player's standing rule, 2026-11-05).** All writing
  (quest text, scenes, NPC lines, story, bot chat, item text) pokes fun at RPG and MMO habits
  (fetch quests, "kill 20 of X", drop rates, quest givers who never leave their spot, grinding),
  town life and business, and anime, cartoon, movie and comic clichés (training montages, power-up
  speeches, rivals, dramatic reveals), plus plain silliness. Parody the clichés, never copy a
  specific show or game. Every character keeps their own personality and the jokes come from it:
  a story's humour grows from who the character is (Nim's shyness and her bedtime storybooks, Marlo's
  money-grubbing), never a new random theme each step, and parodies are things that character would
  do. Each story still lands one sincere beat under the jokes at its end.
- **Every quest giver's quests are one short story (the player's standing rule, 2026-11-05).** A
  giver's loose quests become a chain of about 4 steps (`prereq`), with a scene played where the
  giver stands after every step (`QUEST_SCENES` and `SIDE_SCENES` in `src/data/scenes.js`): a twist
  in the middle that no other story has used, and an ending that lands a sincere beat and points to
  what comes next. Keep the giver's personality and lore, and make it funny from who they are (the
  rule above). Stage scenes with care: only people who stand near the giver (others come in with
  `spawn`), fixed spots so nobody overlaps a person, a prop or water, the camera framing what the
  words describe, and new cutscene moves or effects when a moment needs them (`ride`, `trip`,
  bursts at a place). Rewards pay like hunting the same minutes at the quest's level (the player's
  pick, 2026-11-21: "match hunting"; weigh it with the quest pay audit). Add a
  play-through test in `tests/director.test.js`, watch every scene in the game, fix what looks
  wrong, and send pictures or a video.
- Bot and NPC chat must never read generic, spammy or repetitive (the player's standing ask).
  Everything the other players say goes through the chat gate (`src/world/chatlog.js`: no repeats
  for ten minutes, one line of their own per 30 s, a paced chat log), and every line is about
  something real for the speaker (their own gear, job and map, its monsters, where they're headed,
  what just happened on the server); a line that doesn't fit isn't said. New features that make
  bots talk follow the same rules, and new townsfolk get lines of their own beyond their trade's.
- **No useless features (the player's standing rule).** Before building anything the player asks
  for (or that you'd suggest), check that it actually helps or improves the game: something the
  player does, decides, earns or enjoys in play, not background flavour, a one-off gag, a chore, a
  copy of a system that already exists, or a setting nobody would touch. If it doesn't clear that
  bar, say so plainly before building it, explain why in a sentence, and offer a version that would
  help (or suggest skipping it). Build it only if the player still wants it after hearing that.
  The 2026-10-31 cleanup removed a long list of such things (fake-player town gags, gear layers
  that duplicated polishing, chores like running out of stars or a hungry pet): don't bring them
  back.
- **Hunting maps are built MapleStory style: tall, in zones (the player's standing rule, from
  the Blossom Heights example, `tools/tall-map.html`).** A main hunting map climbs high (about
  1000-1500 px, 8-14 floors 80 px apart, ropes and ladders between them) and is split by height
  into zones, each with its own look and its own monsters, so players spread out over the floors
  instead of crowding one line. Exits sit on different floors (the best one at the top, as the
  reward for the climb), and floors vary: wide ledges, short zig-zag hops, gaps to drop through.
  Not every map has to be big, and size is decided per map, not by its kind: a town or a linking
  map can be big too when that makes it better (a town climbing a cliff in districts, a linking
  path up a mountain), as long as it is designed really well, with a reason for every floor and
  nothing that's just filler. Boss rooms and trial arenas are usually their own size, built for
  the fight. New maps follow this, and older maps get it when they are reworked.
  **Layouts vary (the player's standing rule, 2026-11-01): not every map is a bottom-middle-top
  climb, and no two neighbouring maps share a shape.** The shapes: a tall climb (zones by
  height); side by side (zones left to right, a journey across); sky islands (floating islands at
  different heights, gaps crossed by drifting clouds and updrafts); a descent (arrive at the top,
  the best part at the bottom); a valley (high at both ends, down into a low middle and up out);
  and surface and underground (a walk along the top with tunnels beneath, holes and ladders
  between). Floor shapes vary too: no stamped repeats of the same rows (nor of props or
  buildings: the art standard's AI-like tells). Every map follows the core rules below (the player picked
  them); the idea menu after them is picked from per map (since the 2026-12-10 rule audit: forcing every
  idea on every map made maps samey and slow to build; the player had declined this change on 2026-11-22
  and approved it on 2026-12-10):
  - **Hunt in a loop:** monsters and ropes are placed so you can hunt round a floor or zone
    without walking back over empty ground, and respawns keep up with one hunter.
  - **Room to fight:** hunting floors are wide enough for dashes, knockbacks and launches; no low
    ceilings or tiny ledges where skills fall off.
  - **Safe arrival:** no monsters at portals or where you appear.
  - **A landmark per zone:** one big piece you recognise from far away (a giant mushroom, a
    shrine bell), so you always know where you are.
  - **Adventurers use the whole map:** the adventurers spread across every floor and zone like real
    players, not bunched on the ground floor.
  - **Day and night:** maps follow the game clock (a 2-hour day since 2026-11-24: an hour of sun, an
    hour of night, the same for everyone; seasonal things read `world/calendar.js`); at night some
    floors change, other monsters come out, lanterns light up and a night-only spot opens.
  - **Monsters live there:** they act like it's their home (gather at the pond,
    chase each other, flee to their nest when hurt), a habitat rather than a spawn list.
  - **Fishing spots are quiet nooks:** a spot sits where no monster walks or flies to (a dock or
    a ledge of its own over the water), never on a floor monsters roam. No invisible walls or
    invincibility: the safety comes from the map's design.
  - **Towns are split into districts with a feel:** each town's quarters (homes, market, plaza,
    its job's quarter...) are districts like a hunting map's zones, each with its own name, look
    and street life.
  - **Everything is close to the plaza in a town:** the shops, the stove and the job instructor are
    a short walk from the plaza (about 850 px at most; 700 until 2026-12-02, when the player asked for a much
    wider Sprout Village); nothing important is up a ladder. Climbs in
    town lead to views, secrets and cozy spots.
  - **Life skills are important (the player's words):** every map has spots for fishing, mining
    and gathering that fit its theme and zones (fishing where there's water, ore veins in caves
    and cliffs, herbs and fruit in woods and meadows), worth visiting alongside hunting.
  **The idea menu** (pick the ones that make this map better; none is required):
  - **A secret:** one hidden find worth finding (a hidden ledge with a view, a rare monster), never
    just flavour.
  - **Maps heal as you hunt:** the island's spirits are souring (the story); as players hunt, a map
    grows calmer and prettier, and left alone it slowly sours again.
  - **A fun moving part:** a way to get around beyond ropes (bouncy mushroom caps, swinging vines,
    drifting clouds, zip lines, updrafts).
  - **An area boss nest:** hunt enough and the map's own boss wakes in a set spot.
  - **Maps connect in the view:** the next map shows in the far background.
  - **Weather that changes play a little** (wind pushes jumps, rain raises ponds, snow slows monsters).
  - **A quick way back** on a long map (a slide or a zip line; never a portal stone: those were removed
    for good on 2026-12-02).

## Progression plan

"Continue the progression plan" means: read `docs/design/progression-plan.md` (the MapleStory +
FFXIV-style plan: story, job advancement, dungeons, bosses, collecting), pick the next unchecked
phase, build it, and tick it off there.
