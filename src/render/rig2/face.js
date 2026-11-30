// Rig 2 (docs/rigging.md section 7): the face rig. The controls every face is driven by (Live2D's standard
// parameters, the FACS action units Live2D leaves out, every one of ARKit's 52 face shapes, the cartoon and
// chibi extras), the expressions as presets of them, the mouth shapes for talking, and the face's own life:
// blinks, little glances (darts), the lids following the eyes, pupils, the marks' own timing. No drawing
// here: a face's drawer reads the controls and draws its own eyes (every monster its own eye shape family)
// the game's way (lids close, then a one-frame swap to the shut line growing from a flat line; never a
// cross-fade: eyeShut), and swaps any two different drawings (mouth styles, swirl eyes) where they look alike,
// never blending them (swapAt, pinch).
// Deterministic: a face's life comes from its seed (the monster's uid) and the clock, never Math.random.
// Left and right (…L / …R) are the face's own: its left eye is on the screen's right when it faces you.
//
//   faceAt({ seed, t, mood, gaze: [x, y], over, talk, light, hero, styles, blinks, converge, cartoon })
//                                                -> { control: value, ..., shut, styleK, push, t, seed }
//       mood     an expression's name (EXPRESSIONS, or BIG_EXPRESSIONS on monsters and bosses), or a mix
//                { happy: 0.6, ... } (moodAt(keys, t) eases one into the next with a light bounce)
//       gaze     where the eyes look, -1..1 each way (eyeBallX/Y); the darts ride on it
//       over     a move's or a cutscene's own keys, laid over the expression (`mouthStyle` swaps at once)
//       talk     { track, t0 } from visemeTrack(text): the mouth's shapes as the words go
//       light    0 dark .. 1 bright (pupils)
//       hero     true for the player's hero: the big cartoon set (pushed poses, eye pops, eyes that squash
//                and stretch) is never applied to her (the no-squash rule), ranges stay normal
//       styles   [{ t, v }] mouth style keys, each swapped in through a pinch (swapAt)
//       blinks   [t, ...] extra blinks at these moments (a big head turn, a cue)
//       converge 0..1 both eyes turned in (a close target)
//   visemeTrack(text, { rate }) -> keys for talking;  visemesAt(track, t) -> the mouth's controls
//   blinkAt(seed, t, { scared, sleepy, extra }), dartAt(seed, t) -> the life on its own
//   eyeShut(open) -> how a drawer shows an eye at this openness (open, lid down, or the shut line growing)
//   swapAt(keys, t), pinch(v) -> one drawing swapped for another at their smallest, never blended
//   markAt(t, t0, t1), markSize(v), markLife(t, seed) -> the expression marks' timing

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const smooth = (u) => {
  const v = clamp(u, 0, 1);
  return v * v * (3 - 2 * v);
};
// (eased out past the end and back: a light bounce; s 1.4 overshoots about 7%, 1.7 about 10%)
export const backOut = (u, s = 1.4) => {
  const v = clamp(u, 0, 1) - 1;
  return 1 + (s + 1) * v * v * v + s * v * v;
};
// (eased in and out, a touch past the end and back: b 0.3 about 7%, 0.2 about 3%)
export const settle = (u, b = 0.3) => smooth(u) * (1 + b * Math.sin(Math.PI * clamp(u, 0, 1)));
// (a seeded number 0..1 for slot i: the same every time)
export function rand(seed, i) {
  let h = (Math.imul((seed | 0) ^ 0x9e3779b9, 0x85ebca6b) + Math.imul(i | 0, 0xc2b2ae35)) | 0;
  h ^= h >>> 16;
  h = Math.imul(h, 0x7feb352d);
  h ^= h >>> 15;
  h = Math.imul(h, 0x846ca68b);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

// [id, min, default, max, what]. Live2D's standard first (its IDs without "Param", its ranges), then the
// FACS action units (AU numbers) and the extras Live2D's minimum leaves out.
export const FACE = [
  ['angleX', -30, 0, 30, 'head turn (+ toward screen right)'],
  ['angleY', -30, 0, 30, 'nod (+ face up)'],
  ['angleZ', -30, 0, 30, 'head tilt'],
  ['eyeOpenL', 0, 1, 1, 'left eye open (to 1.5 wide, -0.5 squeezed)'],
  ['eyeOpenR', 0, 1, 1, 'right eye open'],
  ['eyeSmileL', 0, 0, 1, 'left eye smiling (lower lid up, curved)'],
  ['eyeSmileR', 0, 0, 1, 'right eye smiling'],
  ['eyeBallX', -1, 0, 1, 'gaze left/right'],
  ['eyeBallY', -1, 0, 1, 'gaze down/up'],
  ['eyeBallForm', -1, 0, 1, 'pupils small/large'],
  ['browLY', -1, 0, 1, 'left brow down/up'],
  ['browRY', -1, 0, 1, 'right brow down/up'],
  ['browLX', -1, 0, 1, 'left brow in (-)/out'],
  ['browRX', -1, 0, 1, 'right brow in (-)/out'],
  ['browLAngle', -1, 0, 1, 'left brow angry (-)/worried (+)'],
  ['browRAngle', -1, 0, 1, 'right brow angry (-)/worried (+)'],
  ['browLForm', -1, 0, 1, 'left brow shape angry (-)'],
  ['browRForm', -1, 0, 1, 'right brow shape angry (-)'],
  ['mouthForm', -1, 0, 1, 'mouth angry (-)/smiling (+)'],
  ['mouthOpenY', 0, 0, 1, 'mouth open (to 1.5)'],
  ['cheek', 0, 0, 1, 'blush'],
  ['bodyX', -10, 0, 10, 'body turn'],
  ['bodyY', -10, 0, 10, 'body lean toward/away'],
  ['bodyZ', -10, 0, 10, 'body side tilt'],
  ['breath', 0, 0, 1, 'breathe in'],
  ['shoulderY', -10, 0, 10, 'shrug'],
  ['hairFront', -1, 0, 1, 'front hair sway (physics)'],
  ['hairSide', -1, 0, 1, 'side hair sway (physics)'],
  ['hairBack', -1, 0, 1, 'back hair sway (physics)'],
  ['hairFluffy', -1, 0, 1, 'hair spreading out'],
  ['bustX', -1, 0, 1, 'bust sway (only where a design has one)'],
  ['bustY', -1, 0, 1, 'bust sway up/down'],
  ['browInnerUp', 0, 0, 1, 'AU1 inner brow raiser'],
  ['browOuterUp', 0, 0, 1, 'AU2 outer brow raiser'],
  ['browDown', 0, 0, 1, 'AU4 brow lowerer'],
  ['lidUp', 0, 0, 1, 'AU5 upper lid raiser (wide eyes)'],
  ['cheekUp', 0, 0, 1, 'AU6 cheek raiser (the smile squint)'],
  ['lidTight', 0, 0, 1, 'AU7 lid tightener'],
  ['noseWrinkle', 0, 0, 1, 'AU9 nose wrinkler'],
  ['lipUpperUp', 0, 0, 1, 'AU10 upper lip raiser'],
  ['cornerUpL', 0, 0, 1, 'AU12 lip corner puller, left'],
  ['cornerUpR', 0, 0, 1, 'AU12 lip corner puller, right'],
  ['dimple', 0, 0, 1, 'AU14 dimpler'],
  ['cornerDownL', 0, 0, 1, 'AU15 lip corner depressor, left'],
  ['cornerDownR', 0, 0, 1, 'AU15 lip corner depressor, right'],
  ['chinUp', 0, 0, 1, 'AU17 chin raiser (pout)'],
  ['pucker', 0, 0, 1, 'AU18 lip pucker'],
  ['stretch', 0, 0, 1, 'AU20 lip stretcher'],
  ['press', 0, 0, 1, 'AU24 lip press'],
  ['jawDrop', 0, 0, 1, 'AU26 jaw drop'],
  ['jawSide', -1, 0, 1, 'AU30 jaw sideways'],
  ['lipLowerIn', 0, 0, 1, 'lower lip tucked under the teeth (F, V)'],
  ['teethUp', 0, 0, 1, 'upper teeth showing'],
  ['teethDown', 0, 0, 1, 'lower teeth showing'],
  ['tongue', 0, 0, 1, 'tongue out'],
  ['puffL', 0, 0, 1, 'left cheek puffed'],
  ['puffR', 0, 0, 1, 'right cheek puffed'],
  ['sneerL', 0, 0, 1, 'left sneer'],
  ['sneerR', 0, 0, 1, 'right sneer'],
  // (the rest of ARKit's 52 face shapes, side by side where they come in pairs, so any face capture or any 3D
  // face rig's shapes have a control here)
  ['eyeSquintL', 0, 0, 1, 'left eye squint'],
  ['eyeSquintR', 0, 0, 1, 'right eye squint'],
  ['eyeWideL', 0, 0, 1, 'left eye wide'],
  ['eyeWideR', 0, 0, 1, 'right eye wide'],
  ['eyeLookInL', 0, 0, 1, 'left eye looks in (cross)'],
  ['eyeLookInR', 0, 0, 1, 'right eye looks in (cross)'],
  ['jawForward', 0, 0, 1, 'jaw forward'],
  ['mouthLock', 0, 0, 1, 'lips sealed while the jaw moves (Mouth Lock, mouthClose)'],
  ['funnel', 0, 0, 1, 'lips funnelled (an O pushed out)'],
  ['mouthShift', -1, 0, 1, 'whole mouth left/right'],
  ['dimpleL', 0, 0, 1, 'left dimple'],
  ['dimpleR', 0, 0, 1, 'right dimple'],
  ['stretchL', 0, 0, 1, 'left lip stretch (corner out)'],
  ['stretchR', 0, 0, 1, 'right lip stretch (corner out)'],
  ['pressL', 0, 0, 1, 'left lip press'],
  ['pressR', 0, 0, 1, 'right lip press'],
  ['lipUpperUpL', 0, 0, 1, 'upper lip up, left'],
  ['lipUpperUpR', 0, 0, 1, 'upper lip up, right'],
  ['lipLowerDownL', 0, 0, 1, 'lower lip down, left'],
  ['lipLowerDownR', 0, 0, 1, 'lower lip down, right'],
  ['lipRollUpper', 0, 0, 1, 'upper lip rolled in'],
  ['lipRollLower', 0, 0, 1, 'lower lip rolled in'],
  ['lipShrugUpper', 0, 0, 1, 'upper lip shrugged out'],
  ['lipShrugLower', 0, 0, 1, 'lower lip shrugged out (pout)'],
  ['browDownL', 0, 0, 1, 'left brow down'],
  ['browDownR', 0, 0, 1, 'right brow down'],
  ['browOuterUpL', 0, 0, 1, 'left brow outer up'],
  ['browOuterUpR', 0, 0, 1, 'right brow outer up'],
  ['cheekSquintL', 0, 0, 1, 'left cheek squint'],
  ['cheekSquintR', 0, 0, 1, 'right cheek squint'],
  // (each mouth corner in on its own: with stretchL/R (out) and the corners' up/down, each corner moves every
  // way by itself, docs/rigging.md "The mouth rig in full")
  ['cornerInL', 0, 0, 1, 'left mouth corner in (narrow)'],
  ['cornerInR', 0, 0, 1, 'right mouth corner in (narrow)'],
  // (cartoon and chibi: big expressions and mouth styles, docs/rigging.md section 7)
  ['eyeScaleL', -1, 0, 1, 'left eye squashed (-)/stretched (+) (monsters and bosses only)'],
  ['eyeScaleR', -1, 0, 1, 'right eye squashed (-)/stretched (+) (monsters and bosses only)'],
  ['eyePop', 0, 0, 1, 'eyes popping wide (monsters and bosses only)'],
  ['mouthStyle', 0, 0, 8, 'mouth style: 0 drawn, 1 cat (ω), 2 shout triangle, 3 wide D grin, 4 fang, 5 wavy, 6 dot, 7 blep, 8 sharp grin'],
  ['markBlush', 0, 0, 1, 'blush lines'],
  ['markAnger', 0, 0, 1, 'anger mark'],
  ['markSweat', 0, 0, 1, 'sweat drop'],
  ['markSparkle', 0, 0, 1, 'sparkle eyes'],
  ['markSwirl', 0, 0, 1, 'swirl eyes (dizzy)'],
  ['markTears', 0, 0, 1, 'streaming tears'],
  ['earPerk', -1, 0, 1, 'ears droop (-)/perk (+)'],
  ['earFlick', 0, 0, 1, 'ear flick'],
  ['noseTwitch', 0, 0, 1, 'nose twitch'],
  ['tears', 0, 0, 1, 'tears welling'],
];
export const FACE_DEFAULTS = Object.fromEntries(FACE.map(([id, , def]) => [id, def]));
const RANGE = Object.fromEntries(FACE.map(([id, min, , max]) => [id, [min, max]]));
// (the extra room past a control's range Live2D allows: eyes 1.5 wide or squeezed shut, the mouth 1.5)
RANGE.eyeOpenL = [-0.5, 1.5];
RANGE.eyeOpenR = [-0.5, 1.5];
RANGE.mouthOpenY = [0, 1.5];
// (the big cartoon set's room past even that: the jaw dropping past its normal open, the brows far past
// their normal range, the eyes popped; monsters and bosses only)
const PUSH = { ...RANGE, eyeOpenL: [-0.6, 1.8], eyeOpenR: [-0.6, 1.8], mouthOpenY: [0, 1.8], jawDrop: [0, 1.6], browLY: [-1.6, 1.6], browRY: [-1.6, 1.6], browLAngle: [-1.6, 1.6], browRAngle: [-1.6, 1.6], browInnerUp: [0, 1.6], browOuterUp: [0, 1.6], browDown: [0, 1.6] };
export const FACE_RANGE = RANGE;
export const FACE_PUSH = PUSH;
// The chibi mouth styles (mouthStyle's values) and the expression marks.
export const MOUTH_STYLES = ['drawn', 'cat', 'shout', 'grin', 'fang', 'wavy', 'dot', 'blep', 'sharp'];
export const MARKS = ['markBlush', 'markAnger', 'markSweat', 'markSparkle', 'markSwirl', 'markTears'];
// Every one of ARKit's 52 shapes and the control (or controls) that play it.
export const ARKIT = {
  eyeBlinkLeft: 'eyeOpenL', eyeBlinkRight: 'eyeOpenR', eyeLookDownLeft: 'eyeBallY', eyeLookDownRight: 'eyeBallY', eyeLookInLeft: 'eyeLookInL', eyeLookInRight: 'eyeLookInR', eyeLookOutLeft: 'eyeBallX', eyeLookOutRight: 'eyeBallX', eyeLookUpLeft: 'eyeBallY', eyeLookUpRight: 'eyeBallY', eyeSquintLeft: 'eyeSquintL', eyeSquintRight: 'eyeSquintR', eyeWideLeft: 'eyeWideL', eyeWideRight: 'eyeWideR',
  jawForward: 'jawForward', jawLeft: 'jawSide', jawRight: 'jawSide', jawOpen: 'jawDrop',
  mouthClose: 'mouthLock', mouthFunnel: 'funnel', mouthPucker: 'pucker', mouthLeft: 'mouthShift', mouthRight: 'mouthShift', mouthSmileLeft: 'cornerUpL', mouthSmileRight: 'cornerUpR', mouthFrownLeft: 'cornerDownL', mouthFrownRight: 'cornerDownR', mouthDimpleLeft: 'dimpleL', mouthDimpleRight: 'dimpleR', mouthStretchLeft: 'stretchL', mouthStretchRight: 'stretchR', mouthRollLower: 'lipRollLower', mouthRollUpper: 'lipRollUpper', mouthShrugLower: 'lipShrugLower', mouthShrugUpper: 'lipShrugUpper', mouthPressLeft: 'pressL', mouthPressRight: 'pressR', mouthLowerDownLeft: 'lipLowerDownL', mouthLowerDownRight: 'lipLowerDownR', mouthUpperUpLeft: 'lipUpperUpL', mouthUpperUpRight: 'lipUpperUpR',
  browDownLeft: 'browDownL', browDownRight: 'browDownR', browInnerUp: 'browInnerUp', browOuterUpLeft: 'browOuterUpL', browOuterUpRight: 'browOuterUpR',
  cheekPuff: 'puffL', cheekSquintLeft: 'cheekSquintL', cheekSquintRight: 'cheekSquintR',
  noseSneerLeft: 'sneerL', noseSneerRight: 'sneerR', tongueOut: 'tongue',
};

// Expressions: presets of controls (FACS combinations), the starting point a move or a monster adjusts.
export const EXPRESSIONS = {
  calm: {},
  happy: { eyeSmileL: 0.75, eyeSmileR: 0.75, cheekUp: 0.7, mouthForm: 0.85, cornerUpL: 0.6, cornerUpR: 0.6, mouthOpenY: 0.3, cheek: 0.45, browLY: 0.25, browRY: 0.25, eyeBallForm: 0.2 },
  sad: { browInnerUp: 0.85, browLAngle: 0.75, browRAngle: 0.75, cornerDownL: 0.6, cornerDownR: 0.6, mouthForm: -0.45, eyeOpenL: 0.72, eyeOpenR: 0.72, eyeBallY: -0.35, tears: 0.3 },
  angry: { browDown: 0.9, browLAngle: -0.85, browRAngle: -0.85, browLForm: -0.6, browRForm: -0.6, browLX: -0.4, browRX: -0.4, lidTight: 0.45, mouthForm: -0.75, press: 0.35, eyeBallForm: -0.35, noseWrinkle: 0.2 },
  surprised: { browInnerUp: 0.9, browOuterUp: 0.9, browLY: 0.85, browRY: 0.85, lidUp: 0.8, eyeOpenL: 1.25, eyeOpenR: 1.25, jawDrop: 0.6, mouthOpenY: 0.65, pucker: 0.3, eyeBallForm: 0.25 },
  scared: { browInnerUp: 0.95, browOuterUp: 0.5, browDown: 0.3, browLAngle: 0.6, browRAngle: 0.6, lidUp: 0.9, eyeOpenL: 1.3, eyeOpenR: 1.3, stretch: 0.75, mouthOpenY: 0.35, mouthForm: -0.35, eyeBallForm: 0.55, teethUp: 0.5, teethDown: 0.4 },
  disgusted: { noseWrinkle: 0.8, lipUpperUp: 0.6, sneerL: 0.5, cornerDownL: 0.4, cornerDownR: 0.4, chinUp: 0.35, browDown: 0.55, eyeOpenL: 0.72, eyeOpenR: 0.72, mouthForm: -0.5 },
  smug: { cornerUpR: 0.85, mouthForm: 0.3, eyeOpenL: 0.62, eyeOpenR: 0.62, browLY: 0.35, browRY: -0.1, eyeBallX: 0.3, cheekUp: 0.2, dimpleR: 0.6 },
  sleepy: { eyeOpenL: 0.28, eyeOpenR: 0.28, browLY: -0.25, browRY: -0.25, mouthOpenY: 0.1, browInnerUp: 0.2 },
  pout: { chinUp: 0.7, pucker: 0.5, puffL: 0.6, puffR: 0.6, browDown: 0.4, browLAngle: -0.3, browRAngle: -0.3, mouthForm: -0.3, lipShrugLower: 0.6 },
  hurt: { browDown: 0.6, browInnerUp: 0.6, lidTight: 0.9, eyeOpenL: -0.4, eyeOpenR: -0.4, stretch: 0.8, mouthOpenY: 0.45, mouthForm: -0.6, teethUp: 0.6, teethDown: 0.5 },
  dead: { eyeOpenL: 0, eyeOpenR: 0, mouthOpenY: 0.2, browInnerUp: 0.4 },
  // (more of the everyday set, 2026-11-30)
  shy: { eyeBallX: -0.45, eyeBallY: -0.4, eyeOpenL: 0.8, eyeOpenR: 0.8, browInnerUp: 0.45, browLAngle: 0.3, browRAngle: 0.3, mouthForm: 0.3, cornerInL: 0.4, cornerInR: 0.4, cheek: 0.9, eyeSmileL: 0.2, eyeSmileR: 0.2 },
  excited: { eyeOpenL: 1.2, eyeOpenR: 1.2, lidUp: 0.4, browLY: 0.7, browRY: 0.7, browOuterUp: 0.4, mouthForm: 1, cornerUpL: 0.7, cornerUpR: 0.7, mouthOpenY: 0.75, teethUp: 0.6, eyeBallForm: 0.6, cheek: 0.5 },
  laughing: { eyeOpenL: 0, eyeOpenR: 0, eyeSmileL: 1, eyeSmileR: 1, cheekUp: 0.9, browLY: 0.4, browRY: 0.4, browInnerUp: 0.3, mouthForm: 1, cornerUpL: 0.8, cornerUpR: 0.8, mouthOpenY: 0.85, teethUp: 0.7, cheek: 0.6 },
  determined: { browDown: 0.55, browLAngle: -0.45, browRAngle: -0.45, browLX: -0.3, browRX: -0.3, lidTight: 0.35, press: 0.55, mouthForm: -0.15, chinUp: 0.3, eyeBallForm: -0.15 },
  confused: { browLY: 0.75, browRY: -0.35, browRAngle: -0.3, browLAngle: 0.25, mouthShift: 0.45, pucker: 0.25, cornerDownR: 0.3, eyeSquintR: 0.35, eyeBallY: 0.2, eyeBallX: 0.25 },
  worried: { browInnerUp: 0.75, browLAngle: 0.65, browRAngle: 0.65, eyeOpenL: 1.08, eyeOpenR: 1.08, mouthForm: -0.3, stretch: 0.3, cornerDownL: 0.25, cornerDownR: 0.25, press: 0.2 },
  thinking: { eyeBallX: 0.5, eyeBallY: 0.55, browLY: 0.5, browRY: -0.1, mouthShift: -0.35, cornerInR: 0.3, pressL: 0.4, mouthForm: -0.05 },
  bored: { eyeOpenL: 0.5, eyeOpenR: 0.5, browLY: -0.2, browRY: -0.2, mouthForm: -0.15, mouthShift: 0.25, press: 0.3, eyeBallX: -0.3 },
  proud: { eyeOpenL: 0.55, eyeOpenR: 0.55, eyeSmileL: 0.35, eyeSmileR: 0.35, browLY: 0.5, browRY: 0.5, mouthForm: 0.55, cornerUpL: 0.45, cornerUpR: 0.45, chinUp: 0.25, cheek: 0.2 },
  wink: { eyeOpenL: 0, eyeSmileL: 1, cheekSquintL: 0.6, browLY: -0.15, browRY: 0.35, mouthForm: 0.7, cornerUpL: 0.7, cornerUpR: 0.3, dimpleL: 0.5, cheek: 0.35 },
  adoring: { eyeOpenL: 0.82, eyeOpenR: 0.82, eyeSmileL: 0.45, eyeSmileR: 0.45, eyeBallForm: 0.85, browInnerUp: 0.35, browLAngle: 0.25, browRAngle: 0.25, mouthForm: 0.5, cornerUpL: 0.3, cornerUpR: 0.3, cheek: 1 },
  crying: { browInnerUp: 1, browLAngle: 0.9, browRAngle: 0.9, eyeOpenL: -0.15, eyeOpenR: -0.15, lidTight: 0.4, mouthForm: -0.8, stretch: 0.6, mouthOpenY: 0.55, cornerDownL: 0.7, cornerDownR: 0.7, tears: 1, cheek: 0.4 },
  grumpy: { browDown: 0.6, browLAngle: -0.4, browRAngle: -0.4, eyeOpenL: 0.6, eyeOpenR: 0.6, mouthForm: -0.55, cornerDownL: 0.4, cornerDownR: 0.4, press: 0.5, lipShrugLower: 0.35 },
  deadpan: { eyeOpenL: 0.48, eyeOpenR: 0.48, browLY: -0.1, browRY: -0.1, mouthStyle: 6, eyeBallForm: -0.3 },
  catty: { mouthStyle: 1, eyeSmileL: 0.5, eyeSmileR: 0.5, eyeOpenL: 0.75, eyeOpenR: 0.75, mouthForm: 0.6, browLY: 0.2, browRY: 0.2, cheek: 0.45 },
  mischief: { mouthStyle: 4, mouthForm: 0.7, cornerUpL: 0.5, browLY: 0.55, browRY: -0.1, browRAngle: -0.25, eyeSquintR: 0.3, eyeBallX: 0.25 },
};
// The big cartoon expressions (docs/rigging.md section 7, "Big, exaggerated expressions"): pushed poses past
// the normal ranges, eye pops, eyes that squash and stretch, the chibi set's mouths and marks.
// MONSTERS' AND BOSSES' ONLY, NEVER THE HERO'S (faceAt's `hero` drops them; the no-squash rule).
export const BIG_EXPRESSIONS = {
  shocked: { eyePop: 1, eyeScaleL: 0.6, eyeScaleR: 0.6, eyeOpenL: 1.6, eyeOpenR: 1.6, eyeBallForm: -1, browLY: 1.5, browRY: 1.5, browInnerUp: 1.2, browOuterUp: 1.2, mouthOpenY: 1.7, jawDrop: 1.5, mouthForm: -0.4, stretch: 0.2 },
  furious: { mouthStyle: 2, browDown: 1.4, browLAngle: -1.5, browRAngle: -1.5, browLForm: -1, browRForm: -1, browLX: -0.6, browRX: -0.6, eyeScaleL: -0.45, eyeScaleR: -0.45, lidTight: 0.6, eyeBallForm: -0.8, mouthOpenY: 1.2, markAnger: 1, noseWrinkle: 0.6 },
  ecstatic: { mouthStyle: 3, eyeOpenL: 0, eyeOpenR: 0, eyeSmileL: 1, eyeSmileR: 1, eyeScaleL: -0.5, eyeScaleR: -0.5, browLY: 1.3, browRY: 1.3, mouthOpenY: 1.1, mouthForm: 1, cheek: 0.9, markBlush: 0.8 },
  starstruck: { mouthStyle: 3, markSparkle: 1, eyePop: 0.45, eyeOpenL: 1.3, eyeOpenR: 1.3, eyeBallForm: 0.9, browLY: 1.1, browRY: 1.1, mouthOpenY: 0.7, mouthForm: 1, cheek: 0.7 },
  dizzy: { mouthStyle: 5, markSwirl: 1, browInnerUp: 0.9, browLAngle: 0.8, browRAngle: 0.8, mouthOpenY: 0.25, markSweat: 0.7 },
  bawling: { mouthStyle: 2, markTears: 1, eyeOpenL: -0.5, eyeOpenR: -0.5, browInnerUp: 1.5, browLAngle: 1.4, browRAngle: 1.4, mouthOpenY: 1.1, mouthForm: -1, cheek: 0.6 },
  flustered: { mouthStyle: 5, markBlush: 1, markSweat: 1, eyeOpenL: 1.35, eyeOpenR: 1.35, eyePop: 0.3, eyeScaleL: 0.3, eyeScaleR: 0.3, browInnerUp: 1.1, browLAngle: 1.1, browRAngle: 1.1, cheek: 1, mouthOpenY: 0.35 },
  menacing: { mouthStyle: 8, eyeOpenL: 0.55, eyeOpenR: 0.55, eyeScaleL: -0.3, eyeScaleR: -0.3, eyeBallForm: -1, browDown: 1.1, browLAngle: -1.2, browRAngle: -1.2, browLForm: -0.8, browRForm: -0.8, mouthForm: 1, mouthOpenY: 0.65 },
  cheeky: { mouthStyle: 7, eyeOpenL: 0, eyeSmileL: 1, eyeScaleL: -0.35, browLY: -0.2, browRY: 0.9, mouthForm: 0.8, cheek: 0.5 },
  aghast: { eyePop: 0.8, eyeScaleL: 1, eyeScaleR: 1, eyeOpenL: 1.7, eyeOpenR: 1.7, eyeBallForm: -1, browInnerUp: 1.6, browLAngle: 1.6, browRAngle: 1.6, mouthOpenY: 0.9, stretch: 1, teethUp: 0.8, teethDown: 0.8, markSweat: 1 },
};
const preset = (name, hero) => EXPRESSIONS[name] ?? (hero ? null : BIG_EXPRESSIONS[name]);

// Mouth shapes for talking (Preston Blair's set, docs/rigging.md section 7): rest, A/I (wide open), E, O, U,
// W/Q (pushed round), M/B/P (pressed), F/V (lip under the teeth), L (tongue up), the C/D/G/K/N/R/S/T/Th/Y/Z
// shape (teeth together, lips apart) and SH/CH (funnelled, teeth together).
export const VISEMES = {
  rest: {},
  A: { mouthOpenY: 0.88, jawDrop: 0.5, teethUp: 0.45, tongue: 0.12 },
  I: { mouthOpenY: 0.34, stretch: 0.6, teethUp: 0.8, teethDown: 0.6, cornerUpL: 0.12, cornerUpR: 0.12 },
  U: { mouthOpenY: 0.24, pucker: 0.85, funnel: 0.35 },
  E: { mouthOpenY: 0.52, stretch: 0.35, teethUp: 0.6 },
  O: { mouthOpenY: 0.64, pucker: 0.5, funnel: 0.35, jawDrop: 0.28 },
  WQ: { mouthOpenY: 0.14, pucker: 1, funnel: 0.2 },
  MBP: { press: 0.9, mouthLock: 0.6 },
  FV: { mouthOpenY: 0.14, teethUp: 1, lipLowerIn: 0.8 },
  L: { mouthOpenY: 0.46, teethUp: 0.55, tongue: 0.3 },
  S: { mouthOpenY: 0.2, teethUp: 0.75, teethDown: 0.7, stretch: 0.25 },
  SH: { mouthOpenY: 0.22, funnel: 0.65, teethUp: 0.6, teethDown: 0.5 },
};
const LETTER = { a: 'A', i: 'I', y: 'I', u: 'U', w: 'WQ', q: 'WQ', e: 'E', o: 'O', m: 'MBP', b: 'MBP', p: 'MBP', f: 'FV', v: 'FV', l: 'L' };
const VOWEL = new Set(['A', 'I', 'U', 'E', 'O']);
// The words as mouth shapes: a key per sound, vowels held a little longer than consonants, `rate` sounds a
// second; sh/ch a funnel, th the tongue; other consonants teeth together, lips apart; spaces a short rest,
// commas and full stops longer rests. Two of a shape running together hold, never re-opening. -> [{ t, v }]
export function visemeTrack(text, { rate = 13 } = {}) {
  const keys = [];
  let t = 0;
  let last = null;
  const s = String(text).toLowerCase();
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    const two = s.slice(i, i + 2);
    let v;
    if (two === 'sh' || two === 'ch') v = 'SH';
    else if (two === 'th') v = 'L';
    else v = LETTER[ch] ?? (/[a-z]/.test(ch) ? 'S' : 'rest');
    if (v === 'SH' || (two === 'th' && v === 'L')) i++;
    let len = (VOWEL.has(v) ? 1.2 : v === 'rest' ? 0.8 : 0.85) / rate;
    if (ch === ',' || ch === ';' || ch === ':') len = 0.2;
    if (ch === '.' || ch === '!' || ch === '?') len = 0.34;
    if (v !== last) keys.push({ t, v });
    last = v;
    t += len;
  }
  keys.push({ t, v: 'rest' });
  return keys;
}
// The mouth's controls at time t on a track: each shape eased in over `blend` seconds (2-3 frames, as
// animators blend mouth shapes) from wherever the mouth was when its key came, so a fast run of sounds
// never jumps between two very different shapes in one frame; it blends through.
export function visemesAt(track, t, { blend = 0.1 } = {}) {
  if (!track?.length) return {};
  let s = {};
  for (let i = 0; i < track.length && track[i].t <= t; i++) {
    const end = Math.min(t, track[i + 1]?.t ?? Infinity);
    const u = smooth((end - track[i].t) / blend);
    const to = VISEMES[track[i].v] ?? {};
    const next = {};
    for (const id of new Set([...Object.keys(s), ...Object.keys(to)])) next[id] = (s[id] ?? 0) + ((to[id] ?? 0) - (s[id] ?? 0)) * u;
    s = next;
  }
  return s;
}

// Blinks: one in each 4 s slot at a seeded moment (2-6 s apart), a quarter of them doubled; scared faces
// blink more (a second seeded blink per slot, eased in with how scared), sleepy ones slower (shutting and
// opening stretched); `extra` blinks at given moments (a big head turn, a cue). Shutting takes 0.07 s, held
// 0.04 s, opening 0.12 s, eased. -> how shut, 0..1.
export function blinkAt(seed, t, { scared = 0, sleepy = 0, extra = null } = {}) {
  const k = 1 + 1.6 * clamp(sleepy, 0, 1);
  const shape = (u) => {
    const a = 0.07 * k;
    const h = 0.04 * k;
    const b = 0.12 * k;
    return u < 0 ? 0 : u < a ? smooth(u / a) : u < a + h ? 1 : u < a + h + b ? 1 - smooth((u - a - h) / b) : 0;
  };
  let out = 0;
  const s0 = Math.floor(t / 4);
  for (const s of [s0 - 1, s0]) {
    const at = s * 4 + 0.3 + rand(seed, s * 2) * 3.2;
    out = Math.max(out, shape(t - at));
    if (rand(seed, s * 2 + 1) < 0.25) out = Math.max(out, shape(t - at - 0.3 * k));
    if (scared > 0) {
      const at2 = s * 4 + 0.2 + rand(seed + 11, s) * 3.4;
      const amt = smooth((scared - rand(seed + 13, s) * 0.6) / 0.3);
      out = Math.max(out, shape(t - at2) * amt);
    }
  }
  if (extra) for (const e of extra) out = Math.max(out, shape(t - e));
  return out;
}
// Darts: little gaze jumps at rest, one in each seeded slot of 0.7-2.2 s, reached in 0.05 s and held.
export function dartAt(seed, t) {
  const slot = 1.45;
  const k = Math.floor(t / slot);
  const tgt = (s) => [(rand(seed + 7, s * 2) - 0.5) * 0.24, (rand(seed + 7, s * 2 + 1) - 0.5) * 0.14];
  // (slot k's jump comes at a seeded moment in its first half; till then the eyes rest where slot k-1's
  // jump put them, so the jumps come 0.75-2.15 s apart)
  const start = k * slot + rand(seed + 3, k) * 0.7;
  if (t < start) return tgt(k - 1);
  const u = smooth((t - start) / 0.05);
  const a = tgt(k - 1);
  const b = tgt(k);
  return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
}

// How a drawer shows an eye at an openness (the game's rule, CLAUDE.md; Chanterelle's eyes are the model):
// the open eye with its upper lid coming down until only a sliver is left (`lid` up to 0.9), then in one
// frame the shut drawing takes its place, its curve growing from a flat line (`grow` 0 -> 1) as it shuts the
// rest of the way; squeezing past shut (`squeeze`) bends the shut line into a > <. Opening runs it back.
// Only one of the two is ever drawn.
export const SHUT_AT = 0.1;
export function eyeShut(open) {
  if (open > SHUT_AT) return { drawn: 'open', lid: clamp(1 - open, 0, 1 - SHUT_AT), grow: 0, squeeze: 0 };
  return { drawn: 'shut', lid: 1, grow: smooth((SHUT_AT - open) / 0.09), squeeze: smooth(-open / 0.5) };
}
// One drawing swapped for another where they look alike, never blended (the same rule for any two
// expressions drawn as different pictures): as `v` goes 0 -> 1 the first shrinks away to nothing by the
// middle, then the second grows from nothing with a light bounce. -> sizes { a, b }, never both above 0.
export function pinch(v) {
  const u = clamp(v, 0, 1);
  if (u <= 0.5) return { a: 1 - smooth(u * 2), b: 0 };
  return { a: 0, b: settle((u - 0.5) * 2) };
}
// Keyed swaps (mouth styles in a cutscene): [{ t, v }] -> { v: the one drawn now, k: its size }. At each key
// the old one shrinks to the pinch over half of `dur`, then the new one grows back from it with a light
// bounce; a style always shows whole, never two at once.
export const PINCH = 0.16;
export function swapAt(keys, t, { dur = 0.18, from = 0 } = {}) {
  if (!keys?.length) return { v: from, k: 1 };
  let i = -1;
  for (let j = 0; j < keys.length; j++) if (keys[j].t <= t) i = j;
  if (i < 0) return { v: from, k: 1 };
  const prev = i > 0 ? keys[i - 1].v : from;
  const cur = keys[i].v;
  const u = (t - keys[i].t) / (keys[i].dur ?? dur);
  if (prev === cur || u >= 1) return { v: cur, k: 1 };
  if (u < 0.5) return { v: prev, k: PINCH + (1 - PINCH) * (1 - smooth(u * 2)) };
  return { v: cur, k: PINCH + (1 - PINCH) * settle((u - 0.5) * 2) };
}

// The marks' timing: a mark keyed from t0 to t1 pops in (eased, a light bounce from markSize), holds, and
// eases away. -> its amount 0..1.
export function markAt(t, t0, t1 = Infinity, { inDur = 0.26, outDur = 0.3 } = {}) {
  if (t < t0) return 0;
  const a = smooth((t - t0) / inDur);
  return t < t1 ? a : a * (1 - smooth((t - t1) / outDur));
}
// How big a mark is drawn for its amount: it pops a touch past full on the way in, then settles (on the way
// out it swells a touch, then shrinks away). Drawers scale marks by this, never fade them in.
export const markSize = (v) => backOut(clamp(v, 0, 1), 1.7);
// Each mark's own life (seeded so two faces' marks never move together): the anger mark throbs, the sweat
// drop slides down and forms again, sparkles turn and twinkle, swirls spin, tears flow, blush lines breathe.
export function markLife(t, seed = 0) {
  const tt = t + rand(seed, 99) * 10;
  return {
    anger: 1 + 0.1 * Math.max(0, Math.sin(tt * 6.6)) ** 2,
    sweat: (((tt / 2.6) % 1) + 1) % 1,
    sparkle: [tt * 0.7, 0.86 + 0.14 * Math.sin(tt * 5.2)],
    swirl: tt * 4.2,
    tears: tt * 1.5,
    blush: 0.5 + 0.5 * Math.sin(tt * 2.3),
    twitch: Math.sin(tt * 31) * Math.max(0, Math.sin(tt * 3.1)),
  };
}

// Expression keys [{ t, mood }] -> the mix at t: each eased in over `blend` seconds from wherever the face
// was, settling with a light bounce (a touch past the new face, then back). Feed it to faceAt's `mood`.
export function moodAt(keys, t, { blend = 0.32 } = {}) {
  let mix = { calm: 1 };
  for (let i = 0; i < keys.length && keys[i].t <= t; i++) {
    const end = Math.min(t, keys[i + 1]?.t ?? Infinity);
    const e = settle((end - keys[i].t) / (keys[i].blend ?? blend), 0.2);
    const to = typeof keys[i].mood === 'string' ? { [keys[i].mood]: 1 } : keys[i].mood;
    const next = {};
    for (const k of new Set([...Object.keys(mix), ...Object.keys(to)])) next[k] = (mix[k] ?? 0) * (1 - e) + (to[k] ?? 0) * e;
    mix = next;
  }
  return mix;
}

// The face this moment: defaults, the mood, a move's own keys, the words, the gaze and its darts, the lids
// following the gaze, the pupils with the light and the mood, then the blink over all of it.
export function faceAt({ seed = 0, t = 0, mood = 'calm', gaze = [0, 0], over = null, talk = null, light = 0.6, alive = true, hero = false, styles = null, blinks = null, converge = 0, cartoon = null } = {}) {
  const c = { ...FACE_DEFAULTS };
  const mix = typeof mood === 'string' ? { [mood]: 1 } : mood ?? {};
  // (the mouth style isn't a number to mix: the style with the most weight shows, shrunk to the pinch where
  // two styles weigh the same, so one swaps for the other at their smallest)
  const styleW = {};
  let big = 0;
  for (const [name, w] of Object.entries(mix)) {
    const ex = preset(name, hero);
    if (!ex) continue;
    if (BIG_EXPRESSIONS[name] && !EXPRESSIONS[name]) big += Math.max(0, w);
    for (const [id, v] of Object.entries(ex)) if (id !== 'mouthStyle' && id in c) c[id] += (v - FACE_DEFAULTS[id]) * w;
    if (w > 0) styleW[ex.mouthStyle ?? 0] = (styleW[ex.mouthStyle ?? 0] ?? 0) + w;
  }
  const ranked = Object.entries(styleW).sort((p, q) => q[1] - p[1]);
  const total = ranked.reduce((s, [, w]) => s + w, 0);
  c.mouthStyle = ranked.length ? Number(ranked[0][0]) : 0;
  c.styleK = ranked.length > 1 && total > 0 ? PINCH + (1 - PINCH) * smooth((ranked[0][1] - ranked[1][1]) / total / 0.6) : 1;
  if (over) {
    for (const [id, v] of Object.entries(over)) if (id in c && id !== 'mouthStyle') c[id] = v;
    if ('mouthStyle' in over) {
      c.mouthStyle = over.mouthStyle;
      c.styleK = over.styleK ?? 1;
    }
  }
  if (styles?.length) {
    const s = swapAt(styles, t);
    c.mouthStyle = s.v;
    c.styleK = s.k;
  }
  if (talk?.track) {
    const m = visemesAt(talk.track, t - (talk.t0 ?? 0));
    for (const [id, v] of Object.entries(m)) c[id] = Math.max(c[id] * 0.4, v);
  }
  const [dx, dy] = alive && !(over && 'eyeBallX' in over) ? dartAt(seed, t) : [0, 0];
  c.eyeBallX = clamp(c.eyeBallX + gaze[0] + dx, -1, 1);
  c.eyeBallY = clamp(c.eyeBallY + gaze[1] + dy, -1, 1);
  c.eyeLookInL = clamp(c.eyeLookInL + converge, 0, 1);
  c.eyeLookInR = clamp(c.eyeLookInR + converge, 0, 1);
  // (the lids follow the eyes: looking down the upper lid comes down with them, looking up it lifts)
  const follow = c.eyeBallY < 0 ? 1 + 0.35 * c.eyeBallY : 1 + 0.08 * c.eyeBallY;
  // (pupils: smaller in bright light, bigger in the dark; the mood's own on top)
  c.eyeBallForm = clamp(c.eyeBallForm + (0.5 - light) * 0.5, -1, 1);
  const scared = Math.max(0, mix.scared ?? 0) + Math.max(0, mix.worried ?? 0) * 0.5;
  const shut = alive ? blinkAt(seed, t, { scared, sleepy: Math.max(0, mix.sleepy ?? 0), extra: blinks }) : 0;
  for (const k of ['L', 'R']) {
    // (the smile's cheek raise narrows the eye mostly from below (the drawer's lower lid); the upper lid
    // only a little)
    const tight = 1 - 0.35 * c.lidTight - 0.12 * c.cheekUp + 0.25 * c.lidUp;
    c[`eyeOpen${k}`] = c[`eyeOpen${k}`] * follow * tight * (1 - shut);
  }
  // (normal ranges, or the big set's room past them as far as a big expression is in the mix; the hero
  // never: no squash or stretch, no pops, nothing pushed)
  const push = hero ? 0 : clamp(cartoon ?? big, 0, 1);
  for (const [id, [lo, hi]] of Object.entries(RANGE)) {
    const [plo, phi] = PUSH[id];
    c[id] = clamp(c[id], lo + (plo - lo) * push, hi + (phi - hi) * push);
  }
  if (hero) {
    c.eyeScaleL = 0;
    c.eyeScaleR = 0;
    c.eyePop = 0;
  }
  c.mouthStyle = Math.round(clamp(c.mouthStyle, 0, MOUTH_STYLES.length - 1));
  c.shut = shut;
  c.push = push;
  c.t = t;
  c.seed = seed;
  return c;
}
