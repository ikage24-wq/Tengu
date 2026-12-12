// The Honeypaw (honeypaw, 2026-12-12): Petal Meadow's honey bear cub, the first monster a new player meets, in the
// Blossom Kit's place (its data id stays `puffle`). Made from scratch the way the Marimo and the Glass Snail were: its
// body is its own, begun from its copy of the tiger cub base (./base.js, of render/mobs/blankcat.js) and rebuilt so it
// turns round through a front view; its head is painted in head.js (its face and crown tuft on switches to pick from:
// the player picked eyes A and tufts B). Approved by the player 2026-12-12 (walk, then moves) and swapped in.
import { HONEYPAW_RIG, HONEYPAW_STILL, HONEYPAW_GAIT, HONEYPAW_H, HONEYPAW_W } from './base.js';

// (noHop: it never does the shared happy hops; its acting and its three moves are its own, in base.js)
// The part check (tools/partcheck.html): every leg and the tail under the body, each far leg under its near one, the
// petal behind its crown under the head; the body, legs and tail one shape, the head and near ear one (no line where
// they join: only its outer edge is inked, `lines: 'outer'`); its far paws, far ear and face always seen.
const CHECKS = {
  lines: 'outer',
  under: [['hindF', ['body', 'hindN']], ['foreF', ['body', 'foreN']], ['hindN', ['body']], ['foreN', ['body']], ['tail', ['body']], ['petalB', ['head']]],
  oneOf: [['body', 'hindN', 'foreN', 'hindF', 'foreF', 'tail'], ['head', 'earN']],
  visible: [['hindF', 0.25, 'calm'], ['foreF', 0.25, 'calm'], ['earF', 0.3, 'calm'], ['face', 0.9, 'all']],
};
export const HONEYPAW_ART = { pad: 10, walk: 8, idle: 8, attack: 5, stride: HONEYPAW_GAIT.cycle, atkMs: [110, 180, 340, 240], draw: HONEYPAW_STILL, rig: HONEYPAW_RIG, noHop: true, checks: CHECKS };
export const HONEYPAW_SIZE = { w: HONEYPAW_W, h: HONEYPAW_H, speed: 16 };
