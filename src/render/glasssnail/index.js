// The Glass Snail (2026-12-11, new for the Sky Garden, Lv 43, out on the bottle's glass top; it takes the Windsock
// Albatross's place on this map once the player approves it): a chibi snail standing tall like a little slug, soft
// peachy-pink, who keeps the outside of the bottle polished. Its shell is clear glass, the bottle's own glass, tinted
// sea-glass green with a white highlight, a tiny swirl of moss and one drop of water inside. Big gentle honey-amber
// eyes on two eyestalks that lean into the wind, a little worried; a small round mouth. A rubber squeegee held like a
// mop, a pale-yellow polishing cloth knotted round its neck like a scarf, a tiny bucket.
// Made the way Lady Fubuki, Yuki-onna and the Snow Girl were: its own copy of the shell crawler base (snailbase.js),
// its head and eyes painted with the bosses' kit (head.js), its glass shell and gear (gear.js), its crawl, idle, attacks,
// flinches and fall from scratch (moves.js); it turns round through a front view. Step 1: its eyes (the player picked
// B, the marble); step 2: its shell and gear (approved); step 3 (now): its moves.
import { glassSnailRig } from './snailbase.js';
import { HEAD_PTS, drawFace, drawEye } from './head.js';
import { drawGlassShell, drawScarfBack, drawScarf, drawArmF, drawArmFfront, drawArmN, drawTool, drawTrail, drawFx } from './gear.js';
import { glassPose } from './moves.js';

const flashOf = (a) => Math.min(0.85, (a.flash ?? 0) * 6);

const LOOK = {
  headPts: HEAD_PTS,
  pose: glassPose,
  turn: 0.5,
  trail: drawTrail,
  shell: drawGlassShell,
  scarfBack: drawScarfBack,
  armF: drawArmF,
  scarf: drawScarf,
  tool: drawTool,
  armN: drawArmN,
  armFfront: drawArmFfront,
  fx: drawFx,
  face: (ctx, a) => drawFace(ctx, a, flashOf(a), faceOf(a), a.turnF ?? 0),
  // (its eyes: both blink together, the lids closing in one swap)
  eye: (ctx, a, mode, which) => drawEye(ctx, mode, which, mode === 'fill' ? flashOf(a) : 0, faceOf(a), Boolean(a.gsBlink), a.turnF ?? 0),
};
const faceOf = (a) => a.gsFace ?? 'calm';

const R = glassSnailRig(LOOK);
export const GLASSSNAIL_ART = { ...R.art, noHop: true };
export const GLASSSNAIL_SIZE = { w: Math.round(R.w), h: Math.round(R.h), speed: R.speed };
