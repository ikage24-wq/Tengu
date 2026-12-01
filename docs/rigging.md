# Physics, cloth, hair, face, props and lighting (the toolkit in src/render/rig2/)

**2026-12-01: the IK/FK rigs are gone.** The player: "remove all the ik/fk rigs ... u make characters better without
it". Removed: the limb IK and FK skeletons and the rig builder (`ik.js`, `legs.js`, `makerig.js`, `quadrig.js`,
`smallrig.js`, `swim.js`, `layers.js`, `style.js`, `outfit.js`), the rerig of all 60 bases (every base file is back
exactly as it was on 2026-11-29), the studio's control rigs (the posable handles in the Animation tool), and Tansy's
first art (she is redrawn as her own character). No monster or boss in the game ever used any of it.

**Kept, as tools a character may use where they clearly help** (never as the thing a character is built on: a
character is drawn as itself first, as the Manor and Rootwood Hollow bosses were):
- `sway.js`: the physics (pendulum chains and soft masses on a fixed 120 Hz clock) for tails, ears, loose parts.
- `cloth.js`, `clothkit.js`, `strand.js`, `hair.js`: cloth (skirts, aprons, capes) and long hair on that physics.
- `face.js`: the face controls (expressions, mouth shapes, blinks, gaze), to draw a face from.
- `light.js`, `lightchar.js`, `lightmap.js`: soft character light and map light.
- `props*.js`, `rope.js`: the world toolkit the art library's moving props run on.
Tests: tests/rig2-sway, rig2-cloth*, rig2-face, rig2-light, rig2-props*.

---------------------------------------------------------------------------------------------------------------------

## 7. The face rig (eyes, lids, brows, mouth, jaw, cheeks, nose, ears)

Bases stay faceless (construction guides only), but every base carries the face's bones as guides (eye centres,
lid hinges, brow middles, mouth corners, jaw hinge, cheek and nose points) and the face control set below, so a
face drawn on a copy plugs straight in. Every monster still gets its own eye shape family (own-faces rule), and eyes
close the game's way (lids close, then a one-frame swap growing from a flat line; never a cross-fade).

**The standard controls (Live2D's standard parameter list; ranges and defaults as Live2D, 0 = closed, 1 = open):**
| control | range (default) | what |
|---|---|---|
| angleX / angleY / angleZ | -30..30 (0) | head turn, nod, tilt |
| eyeOpenL / eyeOpenR | 0..1 (1), to 1.5 wide, -0.5 squeezed | lids |
| eyeSmileL / eyeSmileR | 0..1 (0) | the smiling eye (lower lid up, curved) |
| eyeBallX / eyeBallY | -1..1 (0) | gaze |
| eyeBallForm | -1..1 (0) | pupil small to large (mood, light) |
| browLY / browRY | -1..1 (0) | brow up/down |
| browLX / browRX | -1..1 (0) | brows drawn together (-) |
| browLAngle / browRAngle | -1..1 (0) | angry (-) to worried (+) slant |
| browLForm / browRForm | -1..1 (0) | brow shape, angry (-) |
| mouthForm | -1..1 (0) | angry (-) to smiling (+) |
| mouthOpenY | 0..1 (0), to 1.5 | jaw open |
| cheek | 0..1 (per character) | blush |
| bodyX / bodyY / bodyZ | -10..10 (0) | body turn, lean, side tilt |
| breath | 0..1 (0) | breathe in |
| shoulderY | -10..10 (0) | shrug |
| armLA/RA, armLB/RB, handL/R | as needed | arm sets, hand shapes |
| hairFront / hairSide / hairBack | -1..1 (0) | hair sway (set by physics) |
| hairFluffy | -1..1 (0) | hair spreading out (mirrored) |
| bustX / bustY | -1..1 (0) | bust sway, only where a design has one (section 9) |
| baseX / baseY | -10..10 (0) | whole body offset |

**Extra face controls (FACS action units, for faces richer than Live2D's minimum):** inner brow raiser (AU1), outer
brow raiser (AU2), brow lowerer (AU4), upper lid raiser / wide eyes (AU5), cheek raiser (AU6, the smile squint),
lid tightener (AU7), nose wrinkler (AU9), upper lip raiser (AU10), lip corner puller L/R (AU12, smirks one side),
dimpler (AU14), lip corner depressor (AU15), chin raiser / pout (AU17), lip pucker (AU18), lip stretcher (AU20), lip
press (AU24), lips part (AU25), jaw drop (AU26), mouth stretch (AU27), jaw sideways and thrust (AU29-30), eyes
closed (AU43), plus tongue out, teeth show (upper/lower), cheek puff L/R (hamster cheeks), sneer L/R, ear perk,
droop, flick and swivel (animals), nose twitch, whisker spread.

**Expressions are presets of controls**, never separate drawings: happy (AU6+12, eyeSmile), sad (AU1+4+15), angry
(AU4+5+7+23, brow angle -), surprised (AU1+2+5+26), scared (AU1+2+4+5+20+26), disgusted (AU9+15+17), smug (AU12 one
side + lids half), sleepy (eyeOpen 0.3, slow blinks), hurt (AU4+7 + eyes squeezed + mouth stretched), plus each
monster's own. Moves and cutscenes key controls; a preset is a starting point.

**Eyes in detail:**
- lids follow the gaze: looking down lowers the upper lid, looking up lifts it (Softimage Face Robot: the lid leads
  at the start of a look and eases near the end);
- blinks: auto every 2-6 s (seeded, never random per frame), sometimes doubled, on big head turns, faster when
  scared, slower when sleepy; the close is the game's lid-then-swap, the open eases;
- squint: the lower lid rises (cheek raiser) for smiles and effort;
- pupils (eyeBallForm): smaller in bright light and anger, bigger in the dark, fear and delight; eased;
- highlights stay fixed to the light, not to the head's tilt; they shrink a touch when the pupil does;
- darts (saccades): small quick gaze jumps every 0.5-2 s at rest, a 2-3 frame move then a hold;
- convergence for close targets; the near eye leads a look by a frame on three-quarter faces.

**Mouth in detail:**
- jaw hinge opens the mouth (mouthOpenY), separate from the mouth's shape (mouthForm, corners, lips);
- corners L/R move on their own (smirk, lopsided frown);
- layers: lips, mouth inside, upper teeth, lower teeth (riding the jaw), tongue (its own two-bone chain);
- talking (close-ups): visemes from the dialogue text: rest (closed), A (wide open), I (wide, teeth), U (small round),
  E (mid open), O (round), M/B/P (pressed), F/V (lip under teeth), with eased blends of 2-3 frames between shapes
  (animators smooth switches the same way); 6-8 shapes is the usual 2D set;
- breathing through the mouth when running or tired (mouthOpenY 0.15-0.3 pulsing);
- chewing, nibbling, yawning as idle quirks per monster.

**The mouth rig in full** (Blender Rigify's jaw and mouth, Blender Studio's facial rigging course, Maya
cartoon face rigs, 2D mouth charts):
- the jaw opens the mouth; the lips are their own loops, the lower lip riding the jaw more than the upper,
  the effect fading from the lips' middle to the corners (Rigify's lip loops with jaw influence and falloff);
- `mouthLock` (Rigify's Mouth Lock: sticky lips): the lips stay sealed while the jaw moves (chewing, a held-back
  grin, a pout with the jaw shifting);
- each corner on its own: up/down (smile/frown) and in/out (narrow/wide), left and right apart (smirks,
  lopsided frowns, a sneer);
- upper and lower lip each up/down, rolled in, pushed out (a pout); a pucker narrows and pushes the lips
  (Rigify: scaling the mouth bones narrow and tall); a lip press; the whole mouth shifted sideways;
- corrective shapes for a wide-open mouth (the cheeks and chin following), teeth and tongue as their own parts;
- talking: Preston Blair's nine shapes (A/I, E, O, U, C/D/G/K/N/R/S/Th/Y/Z, F/V, L, M/B/P, W/Q, rest) or the
  six-shape simple set, never jumping between two very different shapes in one frame (blend through).
**Big, exaggerated expressions** (cartoon face rigs, "Stop Staring"'s cartoon variants, 2D animation): pushed
poses, sharper timing, changed forms: eyes that squash and stretch (allowed on monsters and bosses, never on the
hero), eyes popping wide, a jaw dropping past its normal open, brows far past their normal range, the whole face
leaning into the expression. Plus the chibi/anime face set, as mouth styles a face may switch to: the cat mouth
(ω), the shouting triangle, the wide "D" grin, a single fang, the wavy flustered mouth, the tiny dot, the "blep"
(tongue tip out), the sharp-toothed grin; and the expression marks drawn on the face or beside it: blush lines,
an anger mark, a sweat drop, sparkle eyes, swirl eyes, streaming tears (cute, never gross).

**Cheeks, nose, ears:** cheek puff (pout, Cobnut's Cheek Cannon), blush (cheek); nose twitch and wrinkle; animal ears
as two- or three-bone chains with expression poses (perk, droop, flat back when angry, flick on a hit, swivel toward
a sound) and physics on top (section 11).

## 8. The hair rig

Bases have no hair, but the hair engine and its groups are part of Rig 2; every haired design uses it. The hair
rules already standing still hold: hair is designed silhouette-first, few clumps, shade masses, ink on the outer
silhouette only, comma tips; back hair, back curls and far ears hang behind the far arm layer, never under the neck
skin; nothing flops, hair is pinned and only stirs.

**Groups** (Live2D practice: split front, side and back, then each lock its own piece; shadows belong to each lock):
| group | bones | feel |
|---|---|---|
| front (bangs), one chain per clump | 2-3 | stiff, small swing, roots pinned on the scalp inside the hairline |
| side locks, per lock | 3-4 | medium |
| back mass | 2-3 + a fluff spread | slow, heavy |
| long hair, ponytail, twin tails | 5-10 | multi-stage pendulum, heavy at the tip |
| braids | 6-10, segments rigid between joints | rope-like |
| ahoge (antenna strand) | 2 | springy, quick |
| sideburns, stray strands | 1-2 | quick |
| hair ornaments | ride the lock they sit on | |

**Physics model per group** (Live2D physics and Spine physics constraints, merged):
- *inputs* and their influence: head angleX/Z changes, body bodyX/Z, body bodyY (a jump fluffs it up), the root's
  real velocity and acceleration (walk, run, knockback, falls), wind, gravity. Balance angleX/Y/Z so hair doesn't fly
  off when looking up (Live2D tip);
- *pendulum per segment:* length, ease of swing 0.7-0.99, reaction time (child after parent), speed of convergence
  (damping, stronger on fast motion as in Spine), strength (pull back to the drawn pose: high = pinned), mass;
- *multi-stage:* each segment a pendulum on its parent's tip; output numbers matched segment by segment;
- *output scale and limits:* never past the drawn range (Live2D: past 100% the swing "swings out" and goes choppy);
- *mirrored fluff:* left and right locks spread out together (Live2D "reflect");
- *collision:* a head circle and a shoulder line (capsules) the locks can't pass (spring-bone hit radius);
- *periods kept off the stride:* a lock's natural period never near the walk's step (Nightquill's lantern lesson);
- *head-turn parallax:* on angleX, front hair slides most, side less, back least (depth), the 2.5D turn;
- *roots never move off the scalp;* a lock pivots only about its own root sunk inside the hairline.

**Baking hair motion:**
- the hair (and every physics part) runs on a fixed clock (section 11), so a recorded run replays exactly;
- `bake(rig, from, to)` records every physics output at the fixed rate into keys; cutscenes and films play the
  baked keys (Blender bakes simulations before rendering; Wiggle bakes to keyframes);
- pre-roll: simulate 1-2 s before a scene's first frame so the hair has settled (Blender's negative start frame);
- reset on teleports, respawns and scene cuts (a reset, never a snap through the body);
- a baked take can be hand-touched in the studio like any keys.

## 11. The physics engine

- One step at a fixed 120 Hz, sub-stepped, dt clamped (a lag spike never explodes it); the drawing interpolates.
- Verlet chains for strands, tails, cloth; pendulum chains (Live2D/Spine settings) for hair and small swingers; a
  rigid-stick jiggle point (Valve's jigglebone) for soft masses.
- Settings per chain: strength (return to pose), damping, inertia (how much the root's motion feeds in), mass, gravity,
  wind, limits, collision radius; a keyable mix per move (stiffen during a big swing).
- Collision shapes per body: circles and capsules on the head, chest, pelvis and limbs.
- Fields: the room's wind and gravity (a breezy map stirs every ribbon the same way; rain days hang heavier).
- Deterministic: seeded, no per-frame randomness; a reset; a pre-roll; baking (section 8).
- Never moves a sprite's pixels: physics outputs are bone angles and offsets, parts stay cached (the speed rules).
- Bosses keep full super armour: physics stirs their loose parts but never flinches or staggers them.

## 11b. Cloth and hair simulation

Two kinds of simulation, beside the pendulum chains above (which stay for short locks, ears, tails, charms):
- **Cloth (skirts, capes, aprons, scarves, banners, curtains):** position-based dynamics on the fixed clock
  (Jakobsen's Verlet cloth, Müller's position-based dynamics, XPBD for stiffness that doesn't change with the
  step size): the cloth is a strip or grid of points; one distance constraint per edge keeps it from falling
  apart (structural), a second set across every other point resists folding (bending: the wrinkle control);
  pinned points ride the body's bones (a pin weight per point, as Blender's pin group); long-range attachments
  tie every free point to its pin so it can't stretch past its length (no rubbery capes); collisions keep it
  outside the body's circles and capsules (legs, hips, chest), pushed out each step; wind and gravity; damping
  of its speed (Blender's spring damping) and of the air (air damping) so it settles. Drawn as one filled shape
  through its points (shaded in bands, inked on its outer edge), never as a stretched picture.
- **Hair (long hair, ponytails, twin tails, braids):** strands of points, inextensible by Dynamic
  Follow-the-Leader (Müller, Chentanez and Kim 2012: each point put back at its segment's length from the one
  before, the correction fed back into the speeds), held in their styled shape by shape matching (each strand
  pulled toward its drawn rest shape, locally and as a whole: Han and Harada's shape constraints), kept outside
  the head and shoulders, with gravity and wind. A few guide strands are simulated and the lock's drawn shape
  follows them (games simulate guides and fill in the rest). Bangs and short locks stay on pendulum chains
  (they only stir).
- Both: deterministic, the fixed 120 Hz clock, a reset on teleports, a pre-roll before scenes, recorded and baked
  for cutscenes; never moving a cached picture's pixels (the cloth and strands are drawn live, like the skin).

## 15. Animation styles to draw on (2D and 3D)

The game is 2D; these are the styles and tricks, 2D and 3D, that can be borrowed, and how:
- **Pose to pose** (keys first, then breakdowns and in-betweens) for planned moves; **straight ahead** for
  wild, loose actions (fire, a tumble), usually done here by the physics.
- **Limited animation: on twos or threes** (anime, Guilty Gear Xrd's 3D drawn as 2D, Spider-Verse): the body
  holds each pose for 2-3 frames and jumps to the next, while the camera, effects and physics stay at the full
  rate (that's what makes it read as style, not lag). A rig option for close-up cutscenes and special moves;
  never the default (the player wants smooth, eased motion).
- **Smear frames and multiples** (Spider-Verse, classic 2D): one frame of a stretched or repeated limb in a very
  fast swing. Drawn as an effect over the limb (a soft streak, ghost copies), never by stretching the hero.
- **Impact frames** (anime): one or two frames where the picture flashes to a few flat colours on a big hit.
- **Hit-stop** (fighting games): both sides freeze for a few frames on a heavy hit, then go on; with screen
  shake only from your own hits.
- **Anticipation, attack, recovery**: every attack in three readable phases (Dark Souls' enemy attacks), each
  distinguishable whatever the speed; cancels (buffered or instant) let a move flow into the next.
- **Juice**: shake, hit pause, impact frames, squash and stretch on effects and monsters, with mass and volume
  kept consistent.
- **Squash and stretch, rubber hose, cartoon timing** (Looney Tunes, Cuphead): for monsters and bosses where it
  fits their character, volume kept; never the hero.
- **2.5D** (Live2D, parallax): heads and bodies turning by sliding their parts by depth; background layers at
  different depths.
- **Procedural and physics** (Overgrowth, Rain World): IK, balance, look-at, cloth and hair on top of keyed
  moves; ragdolls only for cute flops.
- **Stop-motion and claymation looks** (stepped timing with a little "boil", the lines shimmering), **cel
  shading** (flat colour bands, which the game already is), **pre-rendered 3D as sprites** (Donkey Kong Country):
  styles a special scene could use.
- **3D looks worth knowing** (for special scenes, effects or reference): realistic (physically based light),
  toon/cel (flat colour zones, hard shadow bands), anime-look 3D (cel bands plus limited animation), low poly
  (Mario 64, Ocarina of Time), PS1 retro (low-res textures, wobbly vertices, fog), painterly (brush-like light,
  Arcane's painted textures over cel shading), watercolour and other non-photoreal looks, stop-motion and
  claymation (stepped timing, a little boil), voxel, pre-rendered 3D as sprites.
- **Motion capture and motion matching** (3D): not a pipeline for a 2D chibi game, but worth learning from:
  captured motion is the best reference for timing and weight, and motion matching's idea (pick the next bit of
  motion that best fits where the character is going) can guide how moves hand over. Only stretchy IK on the
  hero is ruled out (the no-stretch rule).

## 17. Rigging the world: props, plants, buildings, interiors

The same engine rigs everything that moves in the world, not just characters (the player, 2026-11-30: "learn to
rig every prop possible"). Every prop gets a rest pose its bones are placed on, its loose bits on the physics
clock, and the room's wind field; nothing loops on a bare sine (motion reacts to the wind, to people passing and
to hits).
- **Trees and big plants:** trunk 1-3 bones, each main branch a short chain, leaf clusters as small pendulums on
  the branches; the wind's gusts travel across the screen so neighbouring trees move one after another, not in
  step; a hit or a jump on a branch shakes it and drops a few leaves; fruit hangs on pendulums.
- **Grass, flowers, reeds, bushes:** bend away from anyone walking through and spring back slowly (in games this
  is the player's position fed to the foliage, bending inside a radius, fading back over time; in 2D, sliding
  the top of each tuft); flowers nod in the wind and close at night (the clock).
- **Hanging things:** signs on chains, lanterns, bells, wind chimes, mobiles, hanging plants, charms: pendulums
  with periods away from the walk's step, kicked by wind, hits and doors slamming.
- **Ropes, chains, vines, bridges, washing lines:** Verlet chains (points with distance constraints, solved a few
  times a step; more passes is stiffer), pinned at their ends, sagging under weight; a bridge's planks ride its
  ropes and dip under whoever stands on them.
- **Cloth in the world:** flags, banners, curtains, awnings, tablecloths, laundry: the cloth simulation (section
  11b) pinned along their top or pole, in the room's wind; curtains part when someone walks through.
- **Doors, gates, shutters, lids, drawers, levers:** hinges and sliders with limits, eased, with a little
  overshoot and settle; they swing on hits and wind; a door opens toward whoever comes through.
- **Buildings:** chimney smoke (particles drifting with the wind), turning windmills and water wheels (steady turns
  with a little wobble), weather vanes (turning into the wind on a spring), creaking signs, flickering lamps,
  window lights on the clock.
- **Interiors:** clock pendulums and hands, ceiling fans, flickering candles and fireplaces, steaming kettles and
  pots, bubbling cauldrons, swaying hanging lamps, book pages fluttering, pets' beds and cushions dipping when sat
  on, rocking chairs, fish tanks.
- **Water and air:** water surfaces as a row of springs (ripples spread when something lands), splashes,
  floating things bobbing on them, falling leaves and petals tumbling on the wind, clouds drifting at depth.
- **Breakables and loose items:** pots, crates and barrels break into a few rigid pieces that tumble and settle;
  items dropped bounce and roll (light rigid bodies, section 11).

## 18. Art styles to raise the look (research, 2026-11-30)

Ways 2D games lift their art, for the later passes over every map (the queued map rework) and the characters:
- **Rim light:** a thin bright edge on the side facing the light, so flat characters read as round (a rim-light
  pass on the outermost pixels of a sprite).
- **Light and shadow layers:** a light map over the scene (warm pools under lamps, cool shade), soft contact
  shadows under everyone, normal-mapped light only where it's drawn by hand (quick normals on 2D art look bad).
- **Depth and atmosphere:** layers fading toward the sky's colour with distance (aerial perspective), parallax
  at several depths, mist and light shafts, foreground silhouettes framing the play area; rules of light for
  each kind of art so a big world stays one look (Hollow Knight's approach).
- **Colour:** a few colour scripts per area (a main hue, an accent, a shadow hue never plain grey), values
  grouped so the playable space reads clearly against the background.
- **Shape language:** round and soft for friendly things, the game's cute style; clean silhouettes first.
- **Styles worth trying on special scenes:** painterly backgrounds behind crisp characters, a storybook paper
  texture, a glowing night style with bloom, the anime look (cel bands, speed lines, impact frames).

## 19. Lighting and shading, characters and maps (research, 2026-11-30)

The player: "learn lighting and shading for characters and maps". From the Team Fortress 2 illustrative rendering
paper, toon shaders (Unity Toon Shader, Unreal cel shading, Blender Studio's toon workflows), 2D lighting in
games (Unity's 2D lights and Happy Harvest, Godot's 2D lights and CanvasModulate, Graveyard Keeper's day/night
LUTs, Broken Age's character tinting, Dwerve's dynamic 2D light) and atmosphere guides.

**Characters** (every rig draws these from its own shapes, so they follow the bones):
- one key light for the whole game, from the upper left (the bases are already shaded that way), with each
  area able to add its own lights;
- bands, not mud: base, light, shade, deep shade (the core shadow) and a highlight; their borders hard or
  feathered by style (the cute chibi look: soft cel, a narrow feather);
- hue-shifted shading: shadows shift cool (toward violet and blue), never grey or black; lights warm (toward
  gold); the edge where light turns to shadow (the terminator) a touch warmer and more saturated, strongest on
  skin (the glow of light under skin); the extremes kept for the ink and the highlights;
- rim light: a thin bright edge on the side away from the key light, tinted by the area's light, so characters
  read against any background;
- bounce light: a faint light from the ground into the lower shade, tinted by the ground's colour;
- form shadows (where a shape turns away) and cast shadows (bangs on the forehead, a hat's brim on the face, an
  arm across the body, a cape on the back), both following the bones as they move;
- shine: a band of shine along the hair's flow (the anime "angel ring"), glints on eyes, metal and glossy shells,
  small and few, never noisy;
- sitting in the world: each character takes the area's ambient colour, darkens a little toward the feet (a
  soft gradient, the floor's occlusion), and casts a soft contact shadow, tighter and darker on the ground,
  fading and widening as it jumps;
- near a lamp or a torch, the side facing it lit warm and the far side in shade; light falling off with
  distance (the inverse square, softened);
- the ink: lighter on the lit side, deeper in the shade (line colour and weight varying with the light).

**Maps:**
- a light layer over each scene: the area's ambient darkening (multiply) and its lights added (screen/add) with
  smooth falloff: warm pools under lamps and in front of windows, cool moonlight; flicker for torches, candles
  and fireplaces on seeded noise (never Math.random), a slow pulse for magic glows;
- time of day and weather from the game's calendar clock: colour grading per hour (dawn, day, golden hour, dusk,
  night: Graveyard Keeper's per-hour LUTs), per-area tints; rain darker and cooler, snow brighter and cooler;
  windows lighting up at dusk;
- shadows: soft blob shadows under props and characters; long, soft cast shadows for big things from the main
  light where they help the picture; ambient occlusion baked into the art where things meet the ground and in
  corners (never so much that open areas go dark);
- depth: atmospheric perspective (far layers toward the sky's colour with less contrast), fog between parallax
  planes (placed mid-scene so the playfield keeps its contrast), dark foreground silhouettes framing the play;
- light shafts through windows, leaves and cave mouths; bloom only on true light sources and kept low;
- readability first: the playfield and the characters always keep their contrast whatever the light;
- the speed rules: light layers drawn at a lower resolution and cached, grading as a palette or a filter pass,
  nothing keyed on the raw clock.

## Sources

Blender: IK constraint (docs.blender.org/manual/en/5.1/animation/constraints/tracking/ik_solver.html); Rigify rig
features and bone positioning guide (docs.blender.org/manual/en/4.3/addons/rigging/rigify/rig_features.html,
docs.blender.org/manual/en/4.0/addons/rigging/rigify/bone_positioning.html); Wiggle Bones and Wiggle 2
(extensions.blender.org/add-ons/wiggle-bones, github.com/shteeve3d/blender-wiggle-2); baking physics
(blender.org/manual/en/physics/baking.html); Blender Studio facial rigging course (studio.blender.org/training/
facial-rigging). Maya: IK solvers, rotate plane, spring IK, animation layers, motion trails, ghosting
(help.autodesk.com). Spine: IK, physics and other constraints (esotericsoftware.com/spine-ik-constraints,
esotericsoftware.com/spine-physics-constraints). Live2D: standard parameter list and physics setup
(docs.live2d.com/en/cubism-editor-manual/standard-parameter-list, .../physical-operation-setting). Toon Boom: cut-out
rigging and pivots (docs.toonboom.com/help/harmony-24/premium/getting-started/character-building.html). T-pose vs
A-pose (blog.cgcookie.com, forums.unrealengine.com). FACS (facsref.ucsd.edu; create.roblox.com FACS poses). Spring
bones (VRChat PhysBones, Godot SpringBoneSimulator3D, VgoSpringBone). Jiggle bones (developer.valvesoftware.com
Jigglebone; wiki.facepunch.com sbox Jiggle_Bones). Procedural animation: David Rosen, "An Indie Approach to Procedural
Animation" (GDC); Rain World animation (GDC 2016); FABRIK (docs.vulkan.org tutorial); Ubisoft "Fitting the World"
foot IK (GDC 2016). Posing: line of action, centre of gravity (awn.com animation lesson; cgchannel posing tutorial).
