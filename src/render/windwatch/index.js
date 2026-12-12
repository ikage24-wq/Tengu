// The Windwatch Meerkat (windwatch, 2026-12-12): Windy Canyon's wind lookouts, remade from scratch in the Manticore
// Cub's place (its data id `scorpip` stays). On its own copy of the rodent base (./base.js, of render/mobs/blankrodent.js),
// its own MEERKAT preset there; its head and ears painted in ./head.js. Design it on the copy and in this folder,
// never on the base itself.
import { RODENT_ARTS, RODENT_DEFS } from './base.js';

const art = RODENT_ARTS.blank_meerkat;
const def = RODENT_DEFS.meerkat;
// Its part checks (tools/partcheck.html): its tail, far legs and pinwheel under its body (the pinwheel under its head
// too, the far ear under the head); each leg one shape; its head always seen while calm, and the rim of its near ear
// (a meerkat's ear is small and lies flat, tucked behind its head: only its dark rim and inside peek out, as on the
// head the player picked). (Not counted: its near hind leg's share, its thigh being the body's own round haunch by
// design; the pinwheel's, hidden edge-on behind its head whenever it turns to face us; and a paw held over its chest,
// which carries its own outline over the body like the owlet's near wing.) (Every outline first, every fill over
// them: only its outer edge is outlined.)
const CHECKS = {
  lines: 'outer',
  under: [['tail', ['body']], ['foreF', ['body']], ['hindF', ['body', 'hindN']], ['pin', ['body', 'head']], ['earF', ['head']]],
  oneOf: [['foreN'], ['hindN'], ['foreF'], ['hindF'], ['body', 'neck']],
  visible: [['head', 0.9, 'calm'], ['earN', 0.1, 'calm']],
};
// (`noHop`: none of the shared monster drawer's hops or idle notes, its acting is its own; `ownEmotes`: none of its
// marks over the head either, its faces say it)
export const WINDWATCH_ART = { ...art, checks: CHECKS, noHop: true, ownEmotes: true };
export const WINDWATCH_SIZE = { w: def.w, h: def.h, speed: def.speed, H: def.bodyH };
