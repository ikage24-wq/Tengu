# The rig standard (Rig 2, started 2026-11-30)

The player, 2026-11-30: "rerig the bases with IK / FK Rigs: Inverse Kinematics and physics / rigid body / motions /
everything sooo much more", "rig all bases on a tpose or a clear pose angle, cuz the humans or monsters most of the
time turn out hunched back", and "face rigging hair rigging baking hair motion hair physics, all have to be super
detailed, specific body parts rigging like chest, breasts, etc, i want everything possible covered ... face as in
eyes/mouth every thing possible, same with hair".

This file is the standard every base (and so every monster and boss built on one from now on) is rigged to. It was
written from the Blender (Rigify, IK constraint), Maya (IK solvers, animation layers, graph editor), Spine (IK,
transform, path and physics constraints), Live2D (standard parameters, physics), Toon Boom (cut-out pivots), FACS,
spring-bone and procedural animation guides listed at the end, fitted to this game: 2D canvas, parts drawn once as
cached sprites and placed by transforms (the speed rules), chibi bodies seen from the front three-quarters.

**Rig 2 is a new generation, side by side with the old engine.** Monsters and bosses already built import the old
shared pieces (render/mobs/rig.js, kidrig.js, blankmoves.js, blankgait.js, blankbase.js ...); those files are never
changed for Rig 2, so nothing already in the game moves by a pixel. The bases move onto Rig 2 one family at a time
(the creature base first, as the pilot); a monster copied from a base after that gets Rig 2. Rerigging the bases is
the one sanctioned edit of the bases themselves (the player asked); "never edit a base" holds for everything else.

**Status (2026-11-30, end of day: all 60 bases on Rig 2, the control rig core built):**
- Engine, with tests (tests/rig2-engine.test.js, tests/rig2-face.test.js): `src/render/rig2/ik.js` (two-bone IK
  with bend side, softness, no stretch; IK/FK blend and snap; FABRIK with joint limits; look shares),
  `sway.js` (the physics: pendulum chains and soft masses on a fixed 120 Hz clock; inertia, strength, hang,
  damping, wind, limits, collision circles; teleport reset; pre-roll; record/bake/play), `face.js` (the
  control set, expressions, mouth shapes from text, blinks, darts, lids following the gaze, pupils), `hair.js`
  (hair groups and their feel on sway.js).
- `src/render/rig2/humanoid.js`: the 12 human-style bases on Rig 2 (`R2_ARTS`, `R2_DEFS`, ids `r2_<kind>`), a
  copy of render/mobs/blankrigs.js's blankRig changed where marked "(Rig 2)": bones on a T-pose (`bindPose`,
  the arms' `hang` turns), the head turning about the skull's base (`headAt`), leans riding the chest forward
  upright (`LEAN_KEEP`), shoulders down at rest, the head level on the walk and run, the look (`m.r2look`),
  hands by target (`m.r2ik`: world, chest or rig space, eased FK/IK), the tail and round ears on the physics
  (`stepPhysics`), dev-only `m.r2show` (bones, joints, skull base, physics drawn) and `m.r2draw` (a dev page's
  test face/hair). `m.pose = 'bind'` shows the T-pose.
- Pilot page: tools/zz-rig2pilot.html (sheets old vs Rig 2, `film()`), test face and hairdo tools/zz-rig2demo.js.
- Later the same day: Rig 2 moved into the bases themselves (no monster imports the base files, only the shared
  engine underneath, so nothing built changes): render/mobs/blankrigs.js is now the Rig 2 human-style rig (the
  pilot's rig2/humanoid.js folded in and removed) with dressing built in (`blankRig(kind, { hide, under, over,
  skin })`, rig2/outfit.js `mixOutfits`); the 17 animal families build on `rig2/makerig.js` (rig.js's makeRig
  with soft layers on the fixed clock). The face rig has 102 controls (every ARKit face shape, cartoon extras).
  The test of all 60 bases (tools/zz-rig2all.html: sheets with skeletons, and checks): the human-style 12 pass
  (loose parts within half a pixel at 30 vs 144 fps; settled, except wings and the wisp which breathe by design;
  the worst frame jump is a running foot's strike, natural; head within 4-7% of the height over the hips,
  most on the run). **The animal families have no bones**: every part is drawn live by the family's own maths
  (no parents, no soft parts), so Rig 2's builder changes nothing visible for them and there's no skeleton to
  show; each family needs rebuilding on a bone hierarchy to get Rig 2's bones, physics and checks.
- The four-legged families are on bones (the rig2-quad session, 2026-11-30): `blankbeast.js`, `blankcat.js`,
  `blankhoof.js` (dog, wolf, fox, cat, tigercub, lynx, lamb, foal, goatkid) rebuilt as parented bone hierarchies
  on a standing-square rest pose, leg IK and foot roll, tails and ears on the physics, the same look; their
  skeletons show on the all-bases sheet, the checks pass, tests/rig2-quad.test.js; 934 tests pass.
- Later the same day, every animal family is on bones too (sessions rig2-small, rig2-legs, rig2-swim): the
  bunnies, rodents and birds (wings with fold/spread, hops), the spiders, crabs, bugs, scorpions and their half-
  human kinds (feet set down in the world, stepping without sliding: planted feet drift at most 0.86 px), the
  fish, tentacles, mermaids, shells and veggie critters (spine waves, curls, bell pulses); all 60 bases show their
  skeletons on the all-bases sheet and pass the checks. Also built that day, each with its own tests and a film
  sent to the player: cloth and long-hair simulation (`rig2/cloth.js`, `rig2/strand.js`), the full face rig drawn
  on a test face (`rig2/face.js`, tools/zz-rig2face.html), the props and world toolkit (`rig2/props*.js`, ropes),
  engine extras (`rig2/layers.js`, `rig2/style.js`: layers with masks, on twos, smears, impact frames, hit-stop;
  ground-aware feet with foot roll, balance, jump arcs, FABRIK tails), and lighting and shading
  (`rig2/light*.js`).
- The control rig core and the two-legged control rig (section 20) work in the studio's Animation tool on all 12
  human-style bases (the ctrl-core session, 2026-11-30, before the player's 20:01 limit): see section 20's status.
- Not yet: the control rigs for four legs and birds, many legs and splines, faces and props (section 20); the
  posture check as a test; monsters and bosses moved onto Rig 2 (only the bases are on it; nothing built changes).

---------------------------------------------------------------------------------------------------------------------

## 1. Why the old bodies read hunched (found 2026-11-30, posture sheet of 5 bases and 4 bosses)

1. **A forward lean is an in-plane tilt.** The human-style bases are drawn from the front three-quarters, but
   "leaning forward" (`tilt`) rotates the body in the picture plane, shared up the spine with the most in the chest
   (`chestRel` = 0.4 of it). On a front-facing body that tips the chest and head over sideways toward the facing
   side: a slump, not a lean. The shared move set (blankmoves.js) has 113 `tilt` keys, many of 8-14 degrees; the
   run leans 9, the spirit's glide 8.
2. **The shoulders are always shrugged.** Idle `shrug` 1 +/- 1.5, walk 1.5 +/- 1.2, run 3 +/- 2.5: the collarbones
   ride up toward the ears at rest, which buries the short chibi neck.
3. **The head dips while moving.** Walk `head` -1, run `head` -3 and `neckR` -3.
4. **No clean zero.** Joints were placed on a standing drawing with the arms already hanging (BLANK_J); there is no
   upright bind pose every move starts from and returns to, so offsets pile up.
5. **The neck is placed for the drawing, not the skeleton.** The neck joint sits low at the top of the breastbone
   with a very short neck; any shrug or dip hides it.

Fixes (sections 2-4): a T-pose bind pose, joints placed by the rules below, an upright standing pose, forward leans
drawn the three-quarter way (section 4), shrug 0 at rest, the head kept level by the look-at chain, and a posture
check that fails a build that slumps.

## 2. Bind pose, standing pose, views

**Bind pose (rig pose): a T-pose in the game's own camera angle.** Guides agree the ideal rig pose is the T-pose
(clean symmetry, straight limbs, exact joint placement); the A-pose is better only for 3D skin round the shoulder,
which our separate limb parts don't need. So every human-style and upright base is rigged on:
- the game's three-quarter front view, facing right (left is the mirror);
- spine straight and plumb, pelvis level, chest level, neck straight up, head level and looking straight ahead;
- arms straight out from the shoulders in the picture plane at shoulder height, palms down, fingers straight and
  together, thumb 40-45 degrees off the index;
- legs straight down from the hip sockets, feet flat, toes forward (the three-quarter way);
- eyes open, looking ahead, mouth closed, brows level; ears up; tail straight out behind and down 20 degrees;
- hair, cloth and ribbons hanging straight under gravity, no wind.

Every joint angle 0 means this pose. Every part is drawn straight and unbent in it.

**The slight-bend rule (Maya, Rigify):** elbows and knees are drawn with a 3-5 degree bend in the bind pose, toward
the way they fold. A perfectly straight chain leaves the IK solver guessing and a knee can flip.

**Standing pose (the first pose over the bind pose, never baked in):** arms down 70-75 degrees from the T, elbows
8-12 degrees, wrists relaxed, fingers in the "rest" hand shape, weight centred, shrug 0, head level. Idle, walk and
every move are offsets from this.

**Four-legged bases** are rigged "standing square" in side view: each leg straight under its shoulder or hip, spine
level, neck 35-45 degrees up, head level, mouth closed, ears up, tail straight back. Flyers: wings spread flat (the
"T" of a wing). Legless bases (spirit, serpent, mermaid, fish): body straight, tail or wisp straight down or back.

**Turn ranges (Live2D's standard): the two-and-a-half-D head and body.** A front three-quarter puppet still turns:
- head `angleX` -30..30 (turn left/right: face parts and hair slide by depth, far side narrows), `angleY` -30..30
  (nod: face parts slide down/up, the skull top shows), `angleZ` -30..30 (tilt in the picture plane);
- body `bodyX` -10..10 (turn), `bodyY` -10..10 (lean toward/away from the camera), `bodyZ` -10..10 (side tilt).
These replace "rotate the whole sprite" for turns and leans (section 4).

## 3. Joint placement

General (Rigify bone positioning guide, Maya joint tutorials, Toon Boom pivots):
- **Pivots sit on the real joint, not the silhouette edge.** Every part rotates about where the anatomy bends.
- **Rigid zones get one bone, flexible zones two:** pelvis 1, belly/waist 2, ribcage 1, neck 2, head 1.
- **The spine runs through the middle of the body**, a touch toward the back; never along the front.
- **Chains stay connected:** where one bone ends and the next starts, they share the point, in every pose.
- **The master/ground pivot sits between the feet** (Toon Boom); the root (pelvis) at the hip centre.
- **Mirror check:** left and right joints mirror exactly in the bind pose (the three-quarter offset aside).

Human-style and upright bases (front three-quarters; heights as fractions of the hip-to-crown height H):
| joint | where |
|---|---|
| ground | between the feet, on the floor |
| pelvis (root) | centre between the hip sockets |
| hip socket L/R | at the crease of the hip, a third of the way in from the pelvis's outer edge |
| waist 1, waist 2 | navel, and halfway from the navel to the ribcage's bottom |
| chest | centre of the ribcage (between the nipple line and the armpits) |
| neck 1 | top centre of the chest, on the spine line (not the breastbone front) |
| neck 2 | middle of the neck |
| head | skull base: under and just behind the ear line, so a nod turns the face down without sliding the head forward |
| jaw | hinge just in front of and below the ear |
| collarbone L/R | from the top of the breastbone (the notch) out to the shoulder; the shoulder rises and comes forward on it |
| shoulder L/R | centre of the ball of the upper arm, inside the deltoid, not on its outline |
| elbow, wrist | centre of the joint; forearm twist between them |
| palm, fingers | knuckles placed finger by finger, three joints each; thumb from the wrist's base |
| knee, ankle | centre of the joint; ankle at the ankle bone |
| heel, ball, toe | the three foot-roll pivots on the sole |
| tail | root inside the body above the seat, centred |
| ears | root inside the head (animal ears: at the skull's top-side) |
| eyes | eyeball centre; lids hinge on it; brows pivot at their middle |

Animal bases: spine centred, slightly toward the back; shoulder blade top above the foreleg's first joint;
pelvis at the hip, rump to tail; neck 2-3 bones; head at the skull base behind the ears; jaw hinge under the ear;
legs as their real joint count (blankquad.js already places three-bone legs).

The chibi neck: the neck is short, but the gap between the chin and the shoulder line is kept at rest (each base
records its minimum gap; the posture check enforces it).

## 4. Posture: upright by default, and the posture check

**Plumb line** (animation posing guides: "keep the chest and head stacked over the hips"; the gravity line hangs
from the pit of the neck to the supporting foot):
- standing, idle, walk: head centre, neck 1, chest, pelvis and the point between the feet sit on one vertical line
  within 2% of H (the walk's own sway allowed);
- weight on one foot: that foot under the line;
- shrug 0 at rest; breathing lifts the chest and shoulders no more than 0.6% of H;
- the head stays level: the look-at chain (section 6) counters any lean so the eyes stay on the target.

**Leaning the three-quarter way.** A lean toward or away from the camera is `bodyY` (the chest pitches: the chest
and shoulders drop a little and round toward the viewer, the head rides forward a little in depth and counters up),
plus at most 3-4 degrees of in-plane tilt toward the facing side. A lunge or a bow uses the full body lean; idle,
walk and run keep the line. A move that leans returns to the line by its end.

**Line of action.** Strong poses read as one broad C or S curve through the body (posing guides); reverse the curve
between key poses where the move allows. Never a collapsed C at rest.

**The posture check** (tests): for every base and every move at 10 moments, measured from the rig's joints:
head-centre offset from the pelvis-to-feet line, shoulder height above the standing pose, chin-to-shoulder gap, head
angle, chest in-plane tilt. Fails: idle/walk/run head offset over 2% of H, shrug over 0.6% of H, neck gap under the
base's minimum, head pitched down over 4 degrees outside a move that means it, chest in-plane tilt over 4 degrees in
locomotion. Moves may break the line on purpose but must end on it.

## 5. Limbs: IK, FK, pins, props

- **Two-bone IK** on every arm and leg (Spine's IK limit: one or two bones each; longer chains get several IK
  constraints or FABRIK). Solved exactly (law of cosines), never iterated.
- **Bend direction (the pole):** a sign or a pole point per limb picks where the elbow/knee points, so it never
  flips (Maya's rotate-plane solver).
- **Softness near full reach** (Spine): the last few percent of reach eases in, so a limb never snaps straight.
- **No stretch** (the player's no squash/stretch rule; Rigify users report stretchy IK jitters).
- **IK/FK blend per limb, keyable, with snap** (Rigify): switching matches the pose first, so nothing pops. Swings
  and arcs in FK; contacts in IK.
- **Pins:** a hand or foot locked to a world point or a prop for a key range (hand on a bell, paws flat on the floor,
  a planted trowel), eased in and out.
- **Prop spaces** (Blender Child Of, Maya parent constraint): a prop belongs to a hand, the body or the world and
  passes between them with matching (throw, catch, drop, pick up, hand to hand). Two-handed grips: the off hand IKs
  to the prop's second grip point.
- **Foot roll:** heel, ball and toe pivots; steps strike on the heel, roll, push off the toe (Rigify foot roll).
- **Feet on the real ground:** slopes and steps; the hips lower to the lower foot.
- **World-placed steps for many legs** (spiders, crabs, bugs, scorpions; Rain World; Maya's spring IK for insect
  legs): feet stay put and step when the body has moved past a reach; steps alternate in groups; a settle step on
  stopping. No foot ever slides.
- **Joint limits** on every joint (Blender Limit Rotation): physics and IK can't bend past them.
- **Constraint order matters** (Spine): path, then IK, then transform, then physics.

## 6. Look-at chain, balance, momentum

- **Look-at** (Blender Damped Track, Maya aim): eyes lead (0.05-0.1 s), head follows (0.15-0.25 s), neck, then a
  little chest; shares eyes 40%, head 35%, neck 15%, chest 10% of the turn, each with its own limit; the eyes keep
  the target even when a move turns the head away. Blinks on big head turns (people do).
- **Balance** (David Rosen, Overgrowth): the pelvis shifts over the supporting foot; a long reach leans the body back
  to counter; landing sinks and recovers.
- **Momentum:** the body leans into speeding up, slowing down and turning, from the real movement (not a fixed
  angle); loose parts feel the root's real acceleration (Spine's inertia).
- **Overlap order:** hips lead, chest follows 1-2 frames, head 2-3, arms 2-4, hair, ears and tail 3-6.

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

## 9. Body parts

- **Pelvis:** rigid; root of legs, tail, skirt anchors; tilts with the weight shift.
- **Waist/belly (two bones):** bends; soft-body jiggle on chubby designs (Fawnelle's approach: springs kicked by
  footfalls, volume kept, never on the hero).
- **Chest (ribcage, one bone):** breath lifts chest and shoulders; bodyY pitches it; turns against the hips on the
  walk.
- **Bust:** only where a design has one (never on kid or creature bases; subtle on grown-up designs). One jiggle
  point per side parented under the chest, not fixed to it (game rigging practice: one joint each is enough), high
  strength and damping, a small range, volume kept; driven by breath, footfalls and the chest's motion; bustX/bustY.
- **Shoulders:** collarbone (shrug, reach), shoulder ball; a raised arm swaps in a corrective shoulder drawing past
  ~100 degrees (pose-space correctives) so the join never breaks.
- **Arms:** upper arm, forearm with a twist, wrist; IK/FK; sleeves puff when the elbow bends.
- **Hands:** palm, three-joint fingers, thumb; named hand shapes (rest, fist, point, open, grip(prop size), cup,
  claw, wave) driven by one control each (set driven keys / drivers); grips close until they touch the handle.
- **Legs:** thigh, shin, ankle; IK with a pole; knee limits.
- **Feet:** heel, ball, toe pivots; toes curl on the push-off.
- **Neck (two bones) and head:** section 3; the neck never hides at rest.
- **Tails:** chains (curve-following or FABRIK) with poses (curl, wag, tuck, puff, question mark) and physics on top.
- **Ears:** section 7.
- **Wings:** shoulder, elbow, wrist, feather groups; one fold/spread control drives them all; flap cycles.
- **Whiskers, antennae, horns, antlers:** whiskers and antennae as short physics chains; horns and antlers rigid,
  rooted inside the head.
- **Cheeks:** puff and squish controls (volume kept).

## 9b. Animals, creatures and monsters that aren't people

Every base family keeps its own body plan (never derived from another); Rig 2 gives them the same standard: a
clean rest pose the bones are placed on, joints on the real anatomy, loose parts on the physics clock, the
posture and physics checks. Per body plan (Rigify/Maya quadruped rigs, Gnomon's production quadruped, procedural
locomotion talks):
- **Four legs (dog, wolf, fox, cats, bunnies, rodents, hoofed, centaur and deer lower halves):** rest pose
  "standing square" (each leg straight under its shoulder or hip, back level, neck 35-45 degrees up, head level,
  tail straight back, ears up). Spine: pelvis, loin, ribcage, then two or three neck bones, the head at the
  skull's base behind the ears; centred in the body, a touch toward the back. Legs as their real joint count:
  plantigrade (bears, rodents: heel down), digitigrade (dogs, cats: three bones and a raised hock, walking on the
  toes), unguligrade (hoofed: on the tips); the hock and the wrist fold the right way (the knee forward on the
  hind leg's upper joint, the hock back); the shoulder blade slides along the ribs with the foreleg's swing (an
  auto-scapula following the leg at part strength) and locks while the foot carries weight. Foot roll on every
  paw. Gaits by phase: a walk's four beats (hind, fore on the same side, then the other side), a trot's diagonal
  pairs, a gallop gathered; the back flexes with the stride; the head nods against the forelegs. Posture: the
  topline level at rest, never a roached (arched up) back or a head hung low unless the animal means it.
- **Many legs (spiders, crabs, bugs, scorpions, arachne and scorpion halves):** two- or three-bone legs by IK to
  feet placed in the world; a foot steps only when the body has carried it past its reach (or onto its predicted
  landing), along an arc, so nothing ever slides; slow walking lifts one leg at a time in a wave, faster walking
  switches to alternating tripods (insects) or pairs; the body keeps its height over the ground and bobs a
  little; claws and stingers are their own chains with poses. Crabs walk sideways.
- **No legs (serpent, mermaid tails, fish, whale, seahorse, worms, caterpillar, the spirit's wisp):** the body is
  a chain (FABRIK or curve-following) with a wave travelling down it, its size growing toward the tail, the head
  kept steady; turning bends the chain, never the whole sprite; fins and tail fans are small physics chains.
- **Tentacles (octopus, jellyfish, starfish arms):** each arm a chain with curl and wave controls (DreamWorks'
  octopus: a tail rig with general wave and curl shapes), reaching by IK when it grabs; a jellyfish's bell pulses
  (squeeze, then a slower relax) and its trailing tentacles are physics chains fed by the pulse.
- **Wings (birds, winged, bees, bats):** shoulder, elbow and wrist bones with feather groups following the forearm;
  one fold/spread control drives the whole wing (feathers have their own spread so extending doesn't pull them
  out wrong); a flap cycle where the body rises on each downstroke; wings rest folded along the body.
- **Shells and veggie critters (snail, tortoise, sea turtle, root, mushroom, sprout):** the shell or cap rigid,
  the body or stem soft (a wave along a snail's foot, a tortoise's legs plantigrade and its head drawing in),
  leaves and caps on physics with strong return.

## 10. Clothes, outfits and layers (and the body parts they hide)

From Spine (slots and skins: a slot holds one picture at a time and sets its place in the drawing order; an
outfit is a skin of pictures in slots, skins mixed at runtime), Character Creator (clothing hides the body under
it so nothing pokes through: auto-hide inner meshes, hide-body tools), Live2D (draw order and clipping masks:
front hair above the face, back hair at the bottom) and the game's own dressed bosses (render/chanterelle/rig.js
`dressRig`: `hide`, `under`, `over`).

**The layer order of a human-style base** (front three-quarters, facing right), back to front; each body part is a
slot with an `under` and an `over` layer of its own, so every piece of an outfit sits exactly where it belongs:
1. back hair, back curls, far ears, capes' backs, tails, back wings: under the far arm (the first part drawn),
   never under the neck's skin (the behind-head rule);
2. the far arm and its sleeve, glove; the far leg and its trouser, sock, boot;
3. the body: torso skin, then inner layers (shirt, bodice), then outer layers (vest, coat), belt, sash;
4. the near leg and its pieces; skirts and dresses over both legs;
5. the neck and collar, scarf; the head: head skin, then the face (eyes, brows, mouth, blush), side hair, front
   hair (bangs), then hats and hoods (a hat clips the hair above its brim);
6. the near arm, its sleeve, the held weapon under the fingers, the hand and glove; capes' fronts, things held up
   in front.
A move can swap a part's place for a moment (Spine's draw-order keys): a near arm swinging back behind the body,
a far arm reaching across in front.

**Hiding what's covered** (no skin ever pokes through a sleeve, a boot or a skirt, and covered parts cost nothing
to draw):
- a piece that covers a body part whole hides it (`hide: ['armNf', 'handN']`): the part stays as a bone for the
  clothes to follow, drawn by nothing (the dressed rigs' rule, now the base's own);
- a piece that covers part of a body part is drawn over it, enclosing it, with the body part clipped to show only
  outside the piece's opening (a short sleeve over the upper arm, shorts over the thigh);
- hair under a hat or hood is clipped above the brim; ears inside a hood are hidden;
- an outfit is a set of pieces, each naming its slot, its layer (under or over), what it hides and its physics
  chains (skirt panels, cape strips, ribbons: section 11); outfits mix piece by piece (a hat from one, a coat from
  another), their hides joined and their pieces stacked in slot order.

## 10b. Props

Cloth on physics:
- **Skirts:** panels, each a short chain, colliding with the legs; front panels lift with a stepping knee.
- **Capes, aprons, scarves:** cloth strips (verlet chains, pinned on top, limited so they only swing in toward the body
  and never fly out), colliding with the body.
- **Sleeves, cuffs, frills, bows, ribbons:** small chains; ribbons trail.
- **Hats:** rigid on the head with a small spring; ears through them stay attached.
- **Belts, pouches, charms, keys, lanterns:** pendulums with periods away from the stride, damped (z 0.4+).
- **Props:** a grip pivot; hand IK on the handle; prop spaces (section 5); knocked-off props become light rigid bodies
  (spin, bounce, settle), never fade out.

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

## 20. Advanced IK control rigs (the animator's controls, after the rigging is done)

The player, 2026-11-30: "after all of the rigging is done, you can start advanced IK rigs ... find the best ones
for each rig type", showing a production control rig (circles, boxes and pole targets over a character). A
control rig is the layer an animator poses with, drawn over the bones in the studio's Animation tool (dev only,
never in the game): grab a control and the rig follows; the moves it keys are saved as the studio's moves
(`src/data/moves`). The best of each tool, per body plan (Blender Rigify's rig types, Maya's Advanced Skeleton
and mGear, Auto-Rig Pro, Unreal Control Rig, ribbon and spline rigs):

**Every rig:** a root (the big circle at the feet: moves everything), a body/centre-of-gravity control; FK
controls as circles round each joint (turn), IK controls as boxes (move), poles as small spheres or arrows off
the knee or elbow, limb masters as gears, sliders and attributes on a panel; colours by side and kind (the near
side one colour, the far side another, the centre a third; IK and FK told apart, as Rigify's red IK and green FK);
space switching on every IK control and the head (follow the root, the body, the chest or the world), changed on
the current frame without a jump (Rigify's parent switching keeps the world place); IK/FK switch with snap both
ways; mirror pose, reset pose, selection sets, layers to show and hide control groups; keys only on controls,
never on the bones underneath.

**Two legs (the human-style bases and the taurs' upper bodies):** hips, an IK spine (hips and chest controls)
with FK spine circles over it, neck FK, head with follow-chest/follow-world, eye aim (both eyes, and each),
jaw; clavicles (with an auto-shrug as the arm rises); arms FK and IK (a hand box, an elbow pole) with the switch;
fingers: a master per hand (curl, spread, fist) and each finger's FK; legs IK with foot roll (heel, ball, toe
pivots, rock and bank, separate IK and FK toes) and a knee pole, FK legs to switch to; Rigify's human and
Advanced Skeleton's biped as the models.

**Four legs (dog, wolf, fox, cats, bunnies, rodents, hoofed, the taurs' lower halves):** hips and shoulders
controls with an IK spine between, neck chain and head, tail (below), ears FK with physics; front legs as
Rigify's front paw (the change of angle between shin and paw limited as the paw moves), hind legs as the rear paw
(thigh and paw kept nearly parallel, the hock following), three-bone IK for toe-walkers (Auto-Rig Pro), an
auto-scapula (the shoulder blade following the leg at part strength and locking while the foot carries weight),
foot roll on every paw, poles on knees and hocks; Advanced Skeleton's quadruped as the model.

**Birds:** legs as paws with toe controls; wings FK (shoulder, elbow, wrist) with one fold/spread slider and
feather spread controls of their own; neck as a spline; tail fan spread; the flap cycle on a slider.

**Many legs (spiders, crabs, bugs, scorpions):** a body control and an abdomen control; each leg an IK box at its
foot with a pole, plus a switch to hand the feet to the procedural stepping; claws and pedipalps FK with an IK
option; the stinger as a spline tail.

**No legs and tentacles (serpent, fish, whale, mermaid tails, tentacles, caterpillar, every tail):** a spline
(Rigify's spline tentacle, a ribbon rig) with a control every 3-5 bones, FK controls on top, a switch between
them, a tip control, wave and curl sliders, and a physics blend (the chain's own sway mixed in by a slider).

**Faces:** controls on the face (brows, lids, mouth corners, lips, jaw, cheeks) and a panel with every face
control (section 7) as a slider, expression presets as buttons, eye aim.

**Props:** a hinge control for doors and lids, spline controls for ropes, vines and bridges, FK on trees'
branches, pin controls for cloth.

**Status (2026-11-30, 20:00).** Built: the core and the two-legged rig, in the Animation tool's Rig picker as
"Bases: control rig" (tools/studio/core/`ctrl.js` the shared behaviour and `RIG_TYPES`, `ctrlbiped.js` the
two-legged rig, `ctrlkeys.js` keys and the recording, `ctrldraw.js`, `ctrlmath.js`; tests/studio-ctrl.test.js and
studio-ctrl-parts.test.js, 17 tests). Everything listed above for two legs is there: root ring, body diamond,
hips, chest IK box with FK waist and chest circles, neck, head following the chest or the world, eye aim, jaw,
collarbones with the auto-shrug, arms IK/FK with elbow poles and snapping switches, a finger gear per hand and
every finger joint, legs with foot boxes, foot roll and knee poles; side colours, boxes for IK and circles for
FK, space switching without a jump (keyed on the frame inside a move), mirror, reset (standing or T-pose),
selection sets, layers, undo. Keys go on controls only; Play and Save bake a frame-by-frame recording the game
plays exactly (`src/data/moves/blank_<kind>.js`). The bases change only while the control rig holds one or a move
made with it plays (render/mobs/blankrigs.js: legs placed by angle when held, finger bones with
`{ fingers: true }`, `info.ctrl`; rig2/makerig.js exposes `rig.spec` and plays a move's `bake` exactly); the
"hooks off" test and the base tests confirm nothing else moved. Found on the way: the bases stand within the last
4% of the leg's reach, where the solver eases in, so the control rig eases in only beyond the standing reach and
the feet stay planted. A new rig type is data plus `make()` added to `RIG_TYPES` (the comment at the top of
`ctrl.js`; the hand-over note control-rigs.md). Later that evening: the film made and sent (the arms start in FK as
in Rigify, so the film switches the near arm to IK before dragging its hand); every panel button checked in the
tool (mirror, copies, resets, undo/redo, keying, the eight IK/FK switch and snap buttons leave every bone in place,
the 11 layer chips, the 10 selection sets); the curve editor (tools/studio/core/ctrlcurves.js, in the Move panel):
the picked controls' curves with every number on its own line, dots dragged to change a value, a per-control curve
into each key (`cv` on the key: an ease, 'flow' on through the key on a spline, or a bezier `bz` shaped in the ease
box), presets smooth, linear, ease in, ease out, light bounce, flow through, stepped; the bake follows the curves
(tests/studio-ctrl-curves.test.js). Then the animal control rig (tools/studio/core/ctrlquad.js, `QUAD`) on 18
bases: the dog, wolf, fox, cat, tiger cub, lynx, lamb, foal and kid goat (rig2/quadrig.js `heldLegs`,
`quadCtrlInfo`), and the bunny, lop, hare, squirrel, hamster, mouse, songbird, duck and owl (rig2/smallrig.js
`heldFoot`, `smallCtrlInfo`): a root, the body over planted paws (moved, tipped nose up or down), the back's
bend, neck and head circles, the jaw or beak, ears, the tail with its wag, swish or flick, a wings gear for the
birds (each wing folded or spread, flap, feathers and tail fan spread), a poses gear with each family's own
poses (sit, lie, crouch, stretch, loaf, graze, rear, fluff, hover ...), and an IK box on every paw or foot (its
roll, its foot bone's slant); the base takes its paws from the control rig only while held (q{x,y,a,r}<leg>
channels, baked like any of its moves); tests/studio-ctrl-quad.test.js. Found on the way: the studio read a
rig's bones before the rig had placed them for the frame (rig2/makerig.js called the `seen` hook before
`under`), so the four-legged bases' IK legs showed stuck in the Animation tool; the hook now runs after the
drawing. 2026-12-01: the many-legged control rig (tools/studio/core/ctrlmany.js, `MANY`) on 14 bases (the crab,
fiddler, hermit, ladybug, jumper, orb weaver, fuzzy spider, spider kid, arachne, scorpion, desertling, emperor,
scorptaur, scorp kid; rig2/legs.js `heldRel`, `manyCtrlInfo`): a root, the body over its planted feet (moved,
tipped; its turn in depth held square while posing), the family's poses, and a box on every foot nudging it from
where its own stepping put it (qdx<i>, qdy<i>); drawn in depth, so the boxes take their places from the drawing
(a.r2feet, told to the control rig after each frame); a leg at full reach falls short of its box and never
stretches; tests/studio-ctrl-many.test.js. Then the slider control rig (tools/studio/core/ctrlchan.js, `CHAN`;
the player chose sliders over per-bone curve handles) on the 16 legless and curvy bases (fish, whale, seahorse,
octopus, jellyfish, starfish, mermaid, merkid, snail, tortoise, sea turtle, root, mushroom, sprout, bee,
caterpillar): a root, the body moved and tipped, and gears of sliders: head and neck, the shape (bend, curl, whip,
thrash, stream, splay, raise, squeeze, fins, stems, caps, arms ...), poses and moves; each slider's range is what
the creature does itself (watched idling, walking and attacking, a little past both ends); while posing the rig
holds every channel; tests/studio-ctrl-chan.test.js. Every base now has a control rig. Then the face control
rig: every rig type gets a 'face' gear holding all of rig2/face.js's controls (and the mouth style), keyed like
the body and baked as f_<control> channels for a face drawn on a copy (core/ctrl.js `withFace`; a swap trades the
face's left and right); the Animation tool's Face rig section previews it on the test face (tools/studio/core/
facedraw.js, the demo page's drawer moved into the studio), sets any expression or big cartoon expression at a
click, aims the eyes by dragging on the face, and lists every control as a slider; tests/studio-ctrl-face.test.js.
Then the prop rig, in the Library tool where the props are (a prop's rig is its `moves`, read by the props toolkit
through core/librarymove.js moverFor, in the studio and the game): a Prop rig section on the picked prop picks what
moves it (any of the toolkit's kinds, or still) and sets how: its pivot (a gold ring on the picture to drag, or
sliders), its reach shown as a gold arc, a rope's or cloth's length, the farthest swing, the period, damping, how
much it catches the wind, a hinge's opening and timing and whether it lies flat, a turner's speed, blades and way,
a float's bob, a pot's breaking blow; play it, push it, save its rig (core/libraryio.js saveItem rewrites its
file). Then the taurs' horse halves: the centaur and deertaur get an IK box on each hoof (ctrlbiped.js
`withHooves`; blankrigs.js's horse legs read rig2/smallrig.js heldFoot), nudging it from where their gait puts it,
its slider slanting the cannon; and motion trails in the Animation tool (each picked control's path through the
move, dotted, its keys brighter); tests/studio-ctrl-hooves.test.js. Left (optional): per-bone curve handles; the
serpent tail and wisp beyond the two-legged rig; rope bridges and trees' branches as their own multi-point rigs
(the library's props move as one picture on one pivot).

## 16. 3D tools and what we take from each

- **Blender:** Rigify (IK/FK with snapping, pole targets, foot roll, the face and mouth rig with Mouth Lock),
  shape keys and drivers (one slider moving many parts), Grease Pencil (2D animation inside 3D: onion skins,
  an Interpolate tool that makes in-betweens), the NLA editor (moves as strips laid and blended on a timeline),
  Wiggle Bones and jiggle add-ons (spring bones), cloth (pin groups with weights, structural and bending
  stiffness, spring and air damping, self-collision) and hair dynamics, baking simulations before rendering.
- **Maya:** the IK solvers (rotate plane with a pole, spring IK for many-jointed legs, spline IK), set driven
  keys, blend shapes, animation layers, the graph editor's tangents, motion trails and ghosts, nCloth and nHair.
- **Cascadeur:** physics-assisted posing (AutoPhysics): every character has a centre of mass that must stay over
  its support while standing and fly a parabola in a jump (the ballistic trajectory), with secondary motion and
  balance corrections suggested over the keys. For us: the posture check's balance (centre of mass over the
  feet), and jumps whose body follows a true arc between take-off and landing.
- **Houdini Vellum, Unreal Chaos Cloth and Groom, Unity cloth:** the same position-based cloth and hair we use
  (section 11b), for reference on settings.
- **Unreal Control Rig, Unity Animation Rigging:** full-body IK, procedural layers, blend spaces (blending moves
  by speed and direction), additive layers, root motion.
- **ARKit's 52 face shapes** (the standard for 3D face capture): eyeBlink, eyeLook (up, down, in, out),
  eyeSquint, eyeWide (each side); jawOpen, jawForward, jawLeft, jawRight; mouthClose (lips sealed with the jaw
  open), mouthFunnel, mouthPucker, mouthLeft, mouthRight, mouthSmile, mouthFrown, mouthDimple, mouthStretch,
  mouthPress, mouthLowerDown, mouthUpperUp (each side), mouthRollUpper/Lower, mouthShrugUpper/Lower; browDown
  (each side), browInnerUp, browOuterUp (each side); cheekPuff, cheekSquint (each side); noseSneer (each side);
  tongueOut. Our face controls (section 7) cover every one of them, so a face could even be driven by a phone's
  face capture for a cutscene.
- **2D tools:** Spine (bones, IK, physics, skins), Live2D (parameters, deformers, physics, clipping), Toon Boom
  Harmony and Moho (cut-out rigs, pegs, smart bones, switch layers for mouths), Rive (bones and state
  machines), Adobe Character Animator (mouth shapes from speech).

## 12. Layers and blending

- **Layer stack, each with a body-part mask** (Maya animation layers): locomotion (legs, pelvis) -> action (arms,
  chest) -> look (eyes, head, neck, chest share) -> face (expression, visemes, blinks) -> additive (breath, shiver,
  flinch, giggle) -> IK and pins -> physics last.
- **Additive vs override** per layer; weights eased.
- **Inertia blending:** when a move starts, the old motion's speed carries on and fades into the new one; nothing
  snaps (the springs already soften, this keeps the new move's timing).
- Holding while walking (Cobnut hugging his acorn, Dudley's bell tail) is an action layer over the walk.

## 13. Studio tools (Tengu Studio's animation tool)

- Drag handles for hands, feet and poles; pins; IK/FK switch with snap.
- A face panel with every control in section 7 (sliders), expression presets, a viseme track.
- A hair panel: groups, per-segment settings, collision preview, reset, pre-roll, bake.
- Curve editor with handles (Maya's graph editor tangents: auto, clamped (never overshoots), flat, linear, stepped).
- Onion skin and motion trails (Maya ghosting and trails) to check arcs.
- Breakdown slider (an in-between pose leaning toward either side), pose library, mirror pose.
- A posture overlay: the plumb line and the joints on the bind pose.

## 14. Checks (tests)

posture (section 4); foot slide (a planted foot drifts at most 1 px); no knee or elbow flip or snap; joint limits;
chains connected (no part leaves its root); the consecutive-frame jitter probe at 1/144, 1/60, 1/30 and with spikes;
everything settles within ~1.5 s of standing still; no collision passes through; bind-pose symmetry; speed (no new
sprite keys per frame); the eye-close swap rule; the behind-head layer order.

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
