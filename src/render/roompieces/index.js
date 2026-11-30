// The room pieces: everything Tengu Studio can place in a room (docs/studio.md), each a painted piece with its
// own settings. A piece is { id, name, cat, rests, layer, params, box(p), build(P, p), ink?, lw?, glow?(p),
// live?(ctx, p, t), hint }:
//   rests   what it stands on, hangs from or is fixed to: floor, shelf, wall, hang (on a cord or hook from
//           above), ceiling, free (the foreground frame); the checker holds it to that
//   layer   where it goes by default: back (on the wall, behind the room's own props), mid (over them, behind
//           everyone), front (in front of everyone)
//   params  its settings, each { type: num | ramp | pick | text | bool | seed, def, min, max, step, options, label }
//   box     its bounds around its anchor (0, 0), in the room's pixels, for its picture and for picking it
//   build   paints it once with the shared Painter (render/bossart/kit.js): the cached picture the game draws
//   glow    the light it gives off, if any ([{ x, y, r, c, k, flicker }] around its anchor): the room's light
//           pools come from the things that give light, so no glow is ever without a source
//   live    a little drawing of its own each frame, cheap (a flame's flicker), never a repaint
import { STRUCTURE } from './structure.js';
import { PROPS } from './props.js';
import { FRONT } from './front.js';
import { NATURE } from './nature.js';
import { madePiece } from './made.js';
// (and the pieces painted in the studio's art editor: data, painted by made.js)
import { MADE } from '../../data/pieces/index.js';

export const PIECE_KINDS = {};
for (const def of [...STRUCTURE, ...PROPS, ...FRONT, ...NATURE]) PIECE_KINDS[def.id] = def;
for (const data of Object.values(MADE)) if (!PIECE_KINDS[data.id]) PIECE_KINDS[data.id] = madePiece(data);
export const PIECE_CATS = [...new Set(Object.values(PIECE_KINDS).map((d) => d.cat))];

// A piece's settings with its defaults filled in.
export function paramsOf(def, p = {}) {
  const out = {};
  for (const [k, s] of Object.entries(def.params ?? {})) out[k] = p[k] ?? s.def;
  for (const [k, v] of Object.entries(p)) if (!(k in out)) out[k] = v;
  return out;
}
