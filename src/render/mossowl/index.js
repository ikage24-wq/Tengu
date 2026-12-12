// The Moss Owlet (art id mossowl, mob id mossowlet, 2026-12-12): the Mossy Woods' little owl, a rain-cloud grey owlet chick that has caught the
// woods' sadness, a seedling growing from the moss on its head. Its base is its own copy of the bird base (./base.js,
// of render/mobs/blankbird.js) with its own skeleton and fledgling walk; its head is painted in head.js (eyes and moss
// picked by the player: A puddle, C sprout), its body, wings, legs and toes in body.js. It took the old Leaf Cloak
// Owlet's place (render/owlet/, archived) once the player approved its films.
import { BIRD_ARTS, BIRD_DEFS } from './base.js';

const art = BIRD_ARTS.blank_owl ?? BIRD_ARTS.owl;
const def = BIRD_DEFS.owl ?? BIRD_DEFS.blank_owl;
// Its part checks (tools/partcheck.html): its tail, far wing and legs under its body, its far foot under its near leg;
// each leg and its foot one shape; its head, near wing and near foot always seen while calm. (Its outlines all first,
// its fills over them: only its outer edge is outlined, the parts in front carrying their own.)
const CHECKS = {
  lines: 'outer',
  under: [['tail', ['body']], ['wingF', ['body']], ['legF', ['body', 'legN', 'footN']], ['footF', ['legN', 'footN']], ['legN', ['body']]],
  oneOf: [['legN', 'footN'], ['legF', 'footF']],
  // (the check counts a part seen where hiding it changes the colour. Its head 80%: its cushion of moss sits on its
  // crown. Its near foot 55%: its far foot stands just behind it in the same colours. Its near wing 50%: its shoulder
  // tucks under its big head, and its sheen is the soft grey of its sides, the wing shown there by its outline and
  // feather lines (2026-12-12: at full zoom it reads whole in every calm and walking pose; tucked under its body it
  // would measure near 0%))
  visible: [['head', 0.8, 'calm'], ['cap', 0.9, 'calm'], ['wingN', 0.5, 'calm'], ['footN', 0.55, 'calm'], ['wingF', 0.1, 'calm']],
};
// (noHop: its happy and gloating moments are its own moves and faces, never the shared hops or idle notes)
export const MOSSOWL_ART = { ...art, noHop: true, checks: CHECKS };
export const MOSSOWL_SIZE = { w: def.w, h: def.h, speed: def.speed };
