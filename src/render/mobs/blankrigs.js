// Rig 2 for the human-style bases (docs/rigging.md, 2026-11-30): a copy of render/mobs/blankrigs.js's blankRig,
// rerigged to the standard. The old file is never changed (every monster and boss already built imports it), so
// nothing in the game moves; bases copied from here on get Rig 2. What changed from the copy is marked "(Rig 2)".

// The blank bases, rigged and game-ready (2026-11-22, the player: "rig them to perfection", then
// "heavily animate all of them to be game ready so they can be easily used ... attacks for common
// weapons, common attacks and punches and other martial arts, guns etc"): each blank base
// (blankbase.js, blankbases.js) as a live rig on the kid rig (kidrig.js), at its true size, with the
// whole move set (blankmoves.js), plain weapons (blankprops.js) and legs that walk and run
// (blankgait.js). They're not monsters in the game: dev pages and new builds use them (BLANK_ARTS).
// The player base is a reference for the player character's build only, never a monster's body.
//
// Using one in the game (a monster def on a base):
//   weapon  def.weapon (or m.weapon): sword, dagger, spear, axe, hammer, staff, bow, pistol, rifle,
//           ball; held at rest, carried on the walk and the run, and its moves used to attack
//   moves   def.moves: its own list of attacks (default: the weapon's, or fists and feet, or
//           def.caster's magic); each attack takes the next in turn, so a fight never repeats one
//           swing; m.move forces one
//   the rest is the game's own: the wind-up (m.windup, def.fight.windup) is the move's wind-up,
//   m.attackAt its release; a hit (m.flash) plays a flinch on top of the rig's kick; beaten
//   (hp <= 0) it slumps as it falls; gloating (m.gloatAt) it cheers; m.guard holds a block; m.act
//   = { name, at } plays any move or action on the clock (cutscenes, sheets): jump, dash, dodge,
//   block, hurt, knockdown, cheer as well as every attack.
//
// How each moves at rest:
//   idle    breathing; a slow shift of weight from foot to foot; the arms easing with the breath;
//           every 9 s a glance back over the shoulder and back again.
//   walk    the kid walk (the hero's approved walk on its legs): heel down, roll, toe off, the hips
//           sinking just as far as the planted feet need; the arms swinging opposite the legs.
//   run     past a brisk walk: a longer stride with both feet off the ground between steps, a lean,
//           elbows bent and pumping.
//   poses   (m.pose, for sheets) tpose, wave, crouch; fly (winged): up off the ground, flapping.
//   creature  its tail and round ears swing on their own.
//   spirit  no legs: it hovers, bobbing; it glides leaning forward with its arms out in front,
//           hands drooping, its wisp trailing; a wisp lash for a kick.
//   serpent no legs: it slithers, waves running back down its tail, its upper body swaying like a
//           dancer's; a tail whip for a kick.
//   winged  its wings breathe at rest, lift with the walk, spread on a wind-up and sweep on a blow,
//           swinging on their own; a wing buffet.

//   (Rig 2, engine extras, 2026-11-30: docs/rigging.md sections 4-6, 12, 15)
//   ground  feet meet the ground they stand on (m.yAt, the game's ground line, or a dev page's m.r2ground: a
//           world x to a world y): each foot on the ground under it, its sole along the slope, the hips
//           lowering to the lower foot; a swinging foot clears the ground under it. Flat where there's none.
//   feet    foot roll about real pivots: a step strikes on the heel (the foot turning about it, toes up),
//           rolls flat, then peels about the ball; standing on tiptoe turns about the ball, on the heels about
//           the heel; so a planted foot never slides and never dips into the ground.
//   balance the centre of mass kept over the feet while standing (Cascadeur): a long reach or lean that would
//           carry it past the toes or heels moves the hips back over the feet.
//   jumps   between take-off and landing the body flies a true arc (its centre of mass a parabola, its
//           sideways speed steady), after a push-off from the crouch; on landing its speed sinks into the legs
//           and it recovers. (Every move with a hop: jump, flying kick, dodge, the cheer's hops.)
//   layers  m.r2layers = [{ name, move | pose | clip, mask, mode, weight, at }]: moves and poses laid over the
//           base's own (rig2/layers.js; masks: BODY_GROUPS), e.g. carrying in both hands while walking
//           ({ name: 'carry', pose: CARRY, mask: 'arms' }), a cheer on the arms while running.
//   styles  m.r2style (rig2/style.js): limited animation, smears and ghosts on fast fists and feet, impact
//           frames and hit-stop on its blows (its heavy moves are the heavy blows).
//   serpent its tail lies along the ground (each joint on the ground's curve at its own length); m.r2tailAt
//           (a world point) has the tail reach for it (FABRIK, joints limited), eased in and out.
//   spirit  its wisp never dips into the ground under it.
//   centaur its hooves stand on the ground under each, the body pitching with the slope.

import { makeRig, clamp, TAU, spring } from '../rig2/makerig.js';
import { makeSway } from '../rig2/sway.js';
import { twoBone, lookShares, angDiff, fabrik, chainAngles } from '../rig2/ik.js';
import { makeLayers } from '../rig2/layers.js';
import { markStrike } from '../rig2/style.js';
import { heldFoot } from '../rig2/smallrig.js';
import { kidKit, SOFT, hold, D2R } from './kidrig.js';
import { CX, G, mapShape } from './kidbase.js';
import { blit, sprite } from '../pixel.js';
import { blankBase, blankSkinSpec } from './blankbase.js';
import { blankBody, BODIES, skinSpec } from './blankbases.js';
import { makeSkin } from './blankskin.js';
import { blankGait } from './blankgait.js';
import { weaponOf, weaponSprite, inSprite } from './blankprops.js';
import { MOVES, HOLDS, POOLS, LEGLESS, poseAt, lengthOf, inWindow, since } from './blankmoves.js';
import { legDefs, legPhase, stepAt, lowAngle, sinks, placeLeg } from './blankquad.js';
import { BEAST_ARTS, BEAST_DEFS } from './blankbeast.js';
import { CAT_ARTS, CAT_DEFS } from './blankcat.js';
import { BUNNY_ARTS, BUNNY_DEFS } from './blankbunny.js';
import { BIRD_ARTS, BIRD_DEFS } from './blankbird.js';
import { RODENT_ARTS, RODENT_DEFS } from './blankrodent.js';
import { HOOF_ARTS, HOOF_DEFS } from './blankhoof.js';
import { TENTACLE_ARTS, TENTACLE_DEFS } from './blanktentacle.js';
import { FISH_ARTS, FISH_DEFS } from './blankfish.js';
import { CRAB_ARTS, CRAB_DEFS } from './blankcrab.js';
import { SHELL_ARTS, SHELL_DEFS } from './blankshell.js';
import { VEGGIE_ARTS, VEGGIE_DEFS } from './blankveggie.js';
import { BUG_ARTS, BUG_DEFS } from './blankbug.js';
import { SPIDER_ARTS, SPIDER_DEFS } from './blankspider.js';
import { MERMAID_ARTS, MERMAID_DEFS } from './blankmermaid.js';
import { ARACHNE_ARTS, ARACHNE_DEFS } from './blankarachne.js';
import { SCORPION_ARTS, SCORPION_DEFS } from './blankscorpion.js';
import { SCORPTAUR_ARTS, SCORPTAUR_DEFS } from './blankscorptaur.js';

export const BLANK_KINDS = ['kid', 'maiden', 'queen', 'grownup', 'creature', 'player', 'brute', 'spirit', 'serpent', 'winged', 'centaur', 'deertaur'];

// A base drawn standing (arms hanging), fitted into the kid box (160 x 150, feet on G) at `1 / f` of
// its size; the kit draws it back at `f`, so it keeps its true size, every part re-rendered, never
// stretched. Also where its near hand holds things, how big the hand is, and the tips a trail is
// drawn from (the toes, the serpent's tail, the spirit's wisp).
// (Rig 2) The bind pose (docs/rigging.md section 2): the bones are placed on a T-pose, the arms straight out
// from the shoulders and level, every bone its standing length; `hang` keeps the turns that bring each arm
// down from the T-pose to the standing drawing (radians: upper arm, forearm, hand), so a move made for the
// standing pose plays exactly as before, while the rig's zero is the clean T-pose. The head turns about the
// skull's base (section 3: under and behind the ear line), not the chin, so a nod doesn't slide the head.
// The T-pose is the rig's own; play never shows it.
const wrapA = (d) => Math.atan2(Math.sin(d), Math.cos(d));
function bindPose(S) {
  const ang = (p, q) => Math.atan2(q[1] - p[1], q[0] - p[0]);
  const len = (p, q) => Math.hypot(q[0] - p[0], q[1] - p[1]);
  const J = { ...S };
  const hang = {};
  for (const [k, dir] of [['N', 1], ['F', -1]]) {
    const sh = S[`sh${k}`];
    const el = S[`el${k}`];
    const wr = S[`wr${k}`];
    const hd = S[`hand${k}`];
    const l1 = len(sh, el);
    const l2 = len(el, wr);
    const l3 = len(wr, hd);
    J[`el${k}`] = [sh[0] + l1 * dir, sh[1]];
    J[`wr${k}`] = [sh[0] + (l1 + l2) * dir, sh[1]];
    J[`hand${k}`] = [sh[0] + (l1 + l2 + l3) * dir, sh[1]];
    const t0 = dir > 0 ? 0 : Math.PI;
    hang[`${k}u`] = wrapA(ang(sh, el) - t0);
    hang[`${k}f`] = wrapA(ang(el, wr) - ang(sh, el));
    hang[`${k}h`] = wrapA(ang(wr, hd) - ang(el, wr));
  }
  J.skull = [S.neck[0], S.crown[1] + (S.neck[1] - S.crown[1]) * 0.72];
  return { J, hang };
}
function fitted(kind) {
  const fs = fittedStanding(kind);
  const { J, hang } = bindPose(fs.J);
  return { ...fs, J, hang, Jstand: fs.J };
}
function fittedStanding(kind) {
  if (kind === 'kid') {
    const b = blankBase({ tpose: false, guides: true });
    const J = { ...b.J };
    J.handN = [J.wrN[0], J.wrN[1] + 4];
    J.handF = [J.wrF[0], J.wrF[1] + 4];
    J.toeN = [J.ankN[0] + 3, J.ankN[1] + 2];
    const spec = blankSkinSpec();
    J.ribs = spec.ribs;
    J.navel = spec.navel;
    J.stern = spec.stern;
    return { groups: b.groups, J, f: 1, r: 4.2, spec };
  }
  const b = blankBody(kind, { tpose: false, guides: true });
  const B = BODIES[kind];
  const f = Math.max(b.box[0] / 160, b.box[1] / 148);
  const m = ([x, y]) => [CX + (x - B.cx) / f, G - (b.g - y) / f];
  const groups = {};
  for (const [n, list] of Object.entries(b.groups)) groups[n] = list.map((sh) => mapShape(sh, m, 1 / f));
  const J = Object.fromEntries(Object.entries(b.J).map(([k, v]) => [k, m(v)]));
  // ((Rig 2) round ears are parts of their own, each swinging on its own physics about its root sunk inside
  // the head (`ear<k>`, its tip `ear<k>Tip`); other ears still ride on the head.)
  if (B.ears === 'round' && groups.ears?.length) {
    const hc = [(J.crown[0] + J.neck[0]) / 2, (J.crown[1] + J.neck[1]) / 2];
    for (const [k, side] of [['F', -1], ['N', 1]]) {
      const mine = groups.ears.filter((sh) => (sh.x - hc[0]) * side > 0);
      groups[`ear${k}`] = mine;
      const outer = mine.filter((sh) => sh.t === 'e').sort((p, q) => q.rx - p.rx)[0];
      const d = Math.hypot(hc[0] - outer.x, hc[1] - outer.y) || 1;
      const [ux, uy] = [(hc[0] - outer.x) / d, (hc[1] - outer.y) / d];
      const r = (outer.rx + outer.ry) / 2;
      J[`ear${k}`] = [outer.x + ux * r * 0.8, outer.y + uy * r * 0.8];
      J[`ear${k}Tip`] = [outer.x - ux * r, outer.y - uy * r];
    }
  } else groups.head = [...(groups.ears ?? []), ...(groups.head ?? [])];
  delete groups.ears;
  if (B.tail) {
    J.tail = m([B.cx - 10, 110]);
    // ((Rig 2) the tail's tip, so its physics knows its length and the way it hangs)
    J.tailTip = m([B.cx - 26, 112]);
  }
  const hr = B.arm[4];
  J.handN = m([b.J.wrN[0], b.J.wrN[1] + hr * 0.9]);
  J.handF = m([b.J.wrF[0], b.J.wrF[1] + hr * 0.9]);
  J.toeN = m([b.J.ankN[0] + B.foot * 0.5, b.J.ankN[1] + B.foot * 0.2]);
  if (B.lower === 'serpent') J.tailTip = m([B.cx - 113, b.g - 23.6]);
  if (B.lower === 'ghost') J.wispTip = m([B.cx - 26, B.hips[0] + 44]);
  // Its skin's shape, in the kid box too.
  const sp = skinSpec(kind);
  const my = (y) => G - (b.g - y) / f;
  const w = (v) => v / f;
  const spec = {
    right: sp.right.map(m),
    left: sp.left.map(m),
    cx: m([sp.cx, 0])[0],
    shoulder: { y: my(sp.shoulder.y), w: w(sp.shoulder.w), neckW: w(sp.shoulder.neckW) },
    lines: Object.fromEntries(Object.entries(sp.lines).map(([k, v]) => [k, my(v)])),
    neck: { base: m(sp.neck.base), top: m(sp.neck.top), chin: my(sp.neck.chin), w: w(sp.neck.w) },
    arm: Object.fromEntries(Object.entries(sp.arm).map(([k, v]) => [k, w(v)])),
    leg: { tw: w(sp.leg.tw), kw: w(sp.leg.kw), anw: w(sp.leg.anw), top: my(sp.leg.top), heel: w(sp.leg.heel), toe: w(sp.leg.toe), ftop: w(sp.leg.ftop), fbot: w(sp.leg.fbot) },
    collar: sp.collar.map((c) => c.map(m)),
    belly: sp.belly ? { x: m([sp.belly.x, sp.belly.y])[0], y: m([sp.belly.x, sp.belly.y])[1], rx: w(sp.belly.rx), ry: w(sp.belly.ry) } : null,
    fine: w(sp.fine),
    legs: sp.legs,
    horse: sp.horse
      ? {
          name: sp.horse.name,
          barrel: sp.horse.barrel.map(([x, y, kf, kh]) => [...m([B.cx + x, y]), kf, kh]),
          fore: { top: m([B.cx + sp.horse.fore.top[0], sp.horse.fore.top[1]]), bones: sp.horse.fore.bones.map(([x, y]) => [w(x), w(y)]), w: sp.horse.fore.w.map(w) },
          hind: { top: m([B.cx + sp.horse.hind.top[0], sp.horse.hind.top[1]]), bones: sp.horse.hind.bones.map(([x, y]) => [w(x), w(y)]), w: sp.horse.hind.w.map(w) },
          far: sp.horse.far.map(w),
          hoof: { w: w(sp.horse.hoof.w), h: w(sp.horse.hoof.h), up: w(sp.horse.hoof.up), cloven: sp.horse.hoof.cloven },
          tail: { kind: sp.horse.tail.kind, root: m([B.cx + sp.horse.tail.root[0], sp.horse.tail.root[1]]), len: w(sp.horse.tail.len), w: sp.horse.tail.w.map(w) },
        }
      : null,
  };
  J.ribs = m(sp.ribs);
  J.navel = m(sp.navel);
  J.stern = m(sp.stern);
  // ((Rig 2) `m`: a point in the base's own units into the kid box, for the dress's kit)
  return { groups, J, f, r: hr / f, spec, m };
}

const CHANNELS = ['x', 'lift', 'hop', 'drop', 'pitch', 'paw', 'tilt', 'pelvis', 'waist', 'chest', 'neckR', 'shrugN', 'shrugF', 'reachN', 'reachF', 'hwN', 'hwF', 'turnC', 'turnP', 'head', 'shF', 'elF', 'shN', 'elN', 'wa', 'fxN', 'fyN', 'fxF', 'fyF', 'toeN', 'toeF', 'wing', 'wisp', 'tailW'];
// ((Rig 2) The body-part masks for layers (rig2/layers.js, docs/rigging.md section 12), as channel groups: a layer
// masked to 'arms' moves the arms only, the walk keeping the legs and hips.)
const ARM_N = ['shN', 'elN', 'hwN', 'shrugN', 'reachN', 'wa'];
const ARM_F = ['shF', 'elF', 'hwF', 'shrugF', 'reachF'];
const LEGS = ['fxN', 'fyN', 'fxF', 'fyF', 'toeN', 'toeF', 'drop'];
const HIPS = ['x', 'lift', 'hop', 'pelvis', 'turnP', 'tilt', 'pitch', 'paw'];
export const BODY_GROUPS = {
  armN: ARM_N,
  armF: ARM_F,
  arms: [...ARM_N, ...ARM_F],
  legs: LEGS,
  hips: HIPS,
  locomotion: [...LEGS, ...HIPS],
  spine: ['waist', 'chest', 'turnC'],
  // (the action slot's usual mask: the arms and the chest they swing from)
  upper: [...ARM_N, ...ARM_F, 'waist', 'chest', 'turnC'],
  look: ['head', 'neckR'],
  wings: ['wing'],
  tail: ['tailW', 'wisp'],
  body: CHANNELS,
};
// A pose for carrying something in both hands in front of the chest (an action layer over the walk).
export const CARRY = { shN: -46, elN: -78, hwN: -6, shF: -38, elF: -84, hwF: 4, reachN: 0.01, reachF: 0.008, shrugN: 1, shrugF: 1 };
// (the moves that land a heavy blow: an impact frame and a hit-stop's 'heavy')
const HEAVY = new Set(['straight', 'uppercut', 'roundhouse', 'flyingKick', 'hammerSmash', 'axeChop', 'spearThrust', 'staffBonk', 'rising', 'tailWhip', 'wingBuffet', 'wispLash', 'combo', 'rear']);
const MOVE_NAMES = new Map(Object.entries(MOVES).map(([k, v]) => [v, k]));
// ((Rig 2) A move's flights: each stretch of its keys where the body leaves the ground (hop), from the key before
// it rises (the push-off) to the key where it's back down, and how high it goes (body heights).)
const FLIGHTS = new Map();
function flightsOf(mv) {
  if (FLIGHTS.has(mv)) return FLIGHTS.get(mv);
  const K = mv.keys;
  const out = [];
  for (let i = 0; i < K.length; i++) {
    if ((K[i][1].hop ?? 0) < 0.06) continue;
    let j = i;
    let h = 0;
    while (j < K.length && (K[j][1].hop ?? 0) >= 0.06) h = Math.max(h, K[j++][1].hop);
    out.push({ t0: K[Math.max(0, i - 1)][0], t1: K[Math.min(K.length - 1, j)][0], h });
    i = j;
  }
  // (hops back to back, as a cheer's: each lands a moment early, so it sinks and pushes off again, never bouncing
  // straight back up off the ground)
  for (let k = 0; k + 1 < out.length; k++) if (out[k].t1 >= out[k + 1].t0 - 1e-9) out[k].t1 -= Math.min(0.06, (out[k].t1 - out[k].t0) * 0.25);
  FLIGHTS.set(mv, out);
  return out;
}
const D2Rr = Math.PI / 180;
const smooth01 = (u) => {
  const v = Math.min(1, Math.max(0, u));
  return v * v * (3 - 2 * v);
};
// ((Rig 2) The ground under the rig: a point of its own space (x from its feet) to how far the ground there lies
// below the ground under its root (y down, px), from the game's ground line (m.yAt) or a dev page's (m.r2ground),
// both world x to world y; null where there's none (flat).)
function groundOf(m, a, lim) {
  const f = m.r2ground ?? m.yAt;
  if (typeof f !== 'function') return null;
  const sx = a.flip ? -1 : 1;
  const x0 = m.x ?? 0;
  const y0 = f(x0);
  if (!Number.isFinite(y0)) return null;
  return (x) => {
    const y = f(x0 + sx * x);
    return Number.isFinite(y) ? clamp(y - y0, -lim, lim) : 0;
  };
}
// (Guns lie along the forearm; everything else sticks out of the fist across it.)
const ALONG = new Set(['pistol', 'rifle']);
const smoothstep = (u) => {
  const v = Math.min(1, Math.max(0, u));
  return v * v * (3 - 2 * v);
};
// (a point turned about the origin, radians)
const rotR = ([x, y], r) => [x * Math.cos(r) - y * Math.sin(r), x * Math.sin(r) + y * Math.cos(r)];
const DEAD = { drop: 0.35, tilt: 18, waist: 12, head: 22, shN: 8, elN: -5, shF: -8, elF: 5, fxN: 0.1, fxF: -0.05, wing: -10, wisp: 10 };
const isBow = (w) => w === 'bow' || w === 'bowDrawn';
const BLANK_COLORS = { lt: '#f2eefa', base: '#e2dcee', sh: '#c8c0dc', deep: '#aea4c6' };
// A part drawn live by the skin (blankskin.js) rather than from a sprite: it sits at the rig's root
// and draws in the rig's space, its outline in the first pass and its fill in the second.
const EMPTY = () => sprite('rig|blankempty', () => ({ w: 1, h: 1, shapes: [], res: 1, bare: true }));
const live = (name, draw) => ({ name, live: draw });
// The two passes, as twoPass (kidrig.js) does for drawn parts: every part's outline first, then every
// part's fill, so only the figure's outer edge is outlined; live parts draw their outline, then
// their fill, in the same order.
function skinPasses(list) {
  const liveAs = (p, mode, suffix) => ({ name: `${p.name}${suffix}`, parent: null, at: () => [0, 0], pivot: [0, 0], s: EMPTY, paint: (ctx, a, S) => p.live(ctx, a, mode, S) });
  const first = list.map((p) => (p.live ? liveAs(p, 'line', '') : p.s ? { ...p, paint: undefined, s: (a, S) => p.s(a, S, false) } : p));
  const second = list.filter((p) => p.s || p.live).map((p) => (p.live ? liveAs(p, 'fill', '~b') : { ...p, name: `${p.name}~b`, s: (a, S) => p.s(a, S, true) }));
  return [...first, ...second];
}
// The rig's bones (2026-11-23, the player: "the whole body shouldn't move when animating ... a
// complex rig system that has many parts"): the hips (the pelvis, the root: the legs hang from it),
// the waist (the belly, bending from the hips at the navel), the chest (the ribcage, bending from
// the waist at the ribs), a collarbone each side from the top of the breastbone (the shoulder
// rising, `shrug`, and coming forward, `reach`, with its arm), the neck (from the breastbone) and
// the head on it, the arms on the collarbones, the hands turning at the wrists (`hw`), the legs.
// A lean (`tilt`) is shared up the spine, least at the hips, most in the chest, so a lean bends the
// back and the hips stay over the feet; `pelvis`, `waist`, `chest` turn each on top; `turnC` and
// `turnP` turn the chest and the hips round toward or away (their lines slide round, blankskin.js).
// (Rig 2) A lean on a body seen from the front three-quarters: the hips tip a little, the belly bends into
// the lean, and the chest rights itself, so the ribcage rides forward over the front foot nearly upright
// (only LEAN_KEEP of the lean shows as a tip). The old split tipped the whole torso over sideways, chest
// most: on a front-facing body that read as a slump (docs/rigging.md sections 1 and 4).
const LEAN_KEEP = 0.25;
const rootAng = (S) => (S.tilt ?? 0) * 0.15 + (S.pelvis ?? 0);
const waistRel = (S) => (S.tilt ?? 0) * 0.85 + (S.waist ?? 0) * 0.55;
const chestRel = (S) => (S.tilt ?? 0) * (LEAN_KEEP - 1) + (S.waist ?? 0) * 0.45 + (S.chest ?? 0);
const chestAng = (S) => (S.tilt ?? 0) * LEAN_KEEP + (S.pelvis ?? 0) + (S.waist ?? 0) + (S.chest ?? 0);

// ((Rig 2) Dressing, the base's own now (docs/rigging.md section 10; it was the dressed bosses' copies' own,
// render/chanterelle/rig.js dressRig). A monster on a copy of this base dresses it with
// blankRig(kind, { hide, under, over, skin, id }):
//   hide   body parts covered whole by a piece (a boot hides 'footNskin', a long sleeve 'armN'): each stays a
//          bone for the dress to follow, drawn by nothing
//   under  { part: (ctx, a, mode, S, D) => ... } drawn just under that body part, in both passes (outline,
//          then fill), so each piece sits in its own slot in the drawing order (section 10's list)
//   over   the same, just over it
//   skin   the base's colours (the dress's own skin tone)
//   D      the dress's kit: K, J, SC, skin, PIV (each bone's pivot joint), base(bone, point in the base's own
//          units) -> game px in that bone's frame, loc(joint, bone), frame(ctx, a, bone), at(a, bone, point)
// Outfits mix piece by piece with mixOutfits (rig2/outfit.js).
export const PIV = { torso: 'hip', waistB: 'navel', chest: 'ribs', claF: 'stern', claN: 'stern', neckB: 'stern', head: 'neck', wingF: 'wingF', wingN: 'wingN', armFu: 'shF', armFf: 'elF', handF: 'wrF', armNu: 'shN', armNf: 'elN', handN: 'wrN', thighF: 'hipF', shinF: 'kneeF', footF: 'ankF', thighN: 'hipN', shinN: 'kneeN', footN: 'ankN', tail: 'tail', earF: 'earF', earN: 'earN' };
export function blankRig(kind, opts = {}) {
  const B = BODIES[kind] ?? {};
  const { groups, J, f, r: handR, spec, hang: HG, m: toKid0 } = fitted(kind);
  const toKid = toKid0 ?? ((p) => p);
  const K = kidKit(`blank${kind}${opts.id ? `|${opts.id}` : ''}`, () => ({ groups }), J, { scale: f, flat: true });
  const { rel, SC } = K;
  const skin = makeSkin({ J, SC, C: opts.skin ?? BLANK_COLORS, spec });
  const D = {
    K, J, SC, skin, PIV,
    base: (bone, p) => {
      const k = toKid(p);
      return [(k[0] - J[PIV[bone]][0]) * SC, (k[1] - J[PIV[bone]][1]) * SC];
    },
    loc: (j, bone) => [(J[j][0] - J[PIV[bone]][0]) * SC, (J[j][1] - J[PIV[bone]][1]) * SC],
    frame: (ctx, a, bone) => ctx.transform(...a.blMat(bone)),
    at: (a, bone, p) => {
      const M = a.blMat(bone);
      return [M[0] * p[0] + M[2] * p[1] + M[4], M[1] * p[0] + M[3] * p[1] + M[5]];
    },
  };
  const hidden = new Set(opts.hide ?? []);
  const dressParts = (list) =>
    list
      .map((p) => (hidden.has(p.name) ? { ...p, s: null, paint: undefined, live: undefined } : p))
      .flatMap((p) => [
        ...(opts.under?.[p.name] ? [live(`${p.name}<`, (ctx, a, mode, S) => opts.under[p.name](ctx, a, mode, S, D))] : []),
        p,
        ...(opts.over?.[p.name] ? [live(`${p.name}>`, (ctx, a, mode, S) => opts.over[p.name](ctx, a, mode, S, D))] : []),
      ]);
  const legs = B.legs !== false;
  const spirit = B.lower === 'ghost';
  const serpent = B.lower === 'serpent';
  const wings = Boolean(B.wings);
  // Its size: H its height (game px), `leg` its leg's length; every move's distances come from
  // these, so a tall queen lunges as far for her height as the kid does for its.
  const sz = f;
  const leg = (J.ankN[1] - J.hipN[1]) * SC;
  const Hk = G - J.crown[1];
  const H = Hk * SC;
  // (A four-legged lower half, blankquad.js: its legs at rest, a foreleg's length; it strides on them.)
  const horse = spec.horse;
  const QL = horse ? legDefs(horse, (v) => v * SC) : null;
  const hLF = QL ? QL.foreN.lens.reduce((x, y) => x + y, 0) : 0;
  const stride = (horse ? hLF : leg) * 1.15;
  const key = `bl${kind}`;
  const walkSpeed = stride * 1.4;
  const WK = blankGait(K, { stride, kick: leg * 0.24, key, walkSpeed, lean: rootAng });
  // ((Rig 2) The legs on the real ground with a real foot roll (docs/rigging.md section 5). The gait's own timing
  // (blankgait.js: the same phase, reach, strike and peel), but each foot placed on the ground under it, along
  // its slope, and turned about the point it really rolls on: the heel as it strikes (toes up), the ball as it
  // peels (heel up), so the part on the ground stays put and nothing dips under it; in the air it turns about
  // the ankle. The ankle's rise as the heel peels comes from the roll itself (the gait's stand-in lift is left
  // out). Two bones a leg, the knee forward, the last of the reach eased (rig2/ik.js twoBone), never stretched.)
  // (each leg its own lengths, from its own drawing: the far leg in the three-quarter view is drawn a touch apart)
  const LT = { N: (J.kneeN[1] - J.hipN[1]) * SC, F: (J.kneeF[1] - J.hipF[1]) * SC };
  const LS = { N: (J.ankN[1] - J.kneeN[1]) * SC, F: (J.ankF[1] - J.kneeF[1]) * SC };
  const LG = spec.leg ?? { heel: 4.4, toe: 8.6 };
  const restAnk = { N: rel('ankN'), F: rel('ankF') };
  // (the sole's pivots in the foot's own frame, the ankle at 0, 0: the sole lies where the drawing meets the ground)
  const soleY = -restAnk.N[1];
  const PIVOTS = { heel: [-LG.heel * SC, soleY], ball: [LG.toe * 0.9 * SC, soleY], mid: [((LG.toe * 0.9 - LG.heel) / 2) * SC, soleY] };
  // (each foot's own: its sole where its own drawing meets the ground, so both stand exactly as drawn)
  const SOLE = Object.fromEntries(['N', 'F'].map((k) => [k, Object.fromEntries(Object.entries(PIVOTS).map(([n, v]) => [n, [v[0], -restAnk[k][1]]]))]));
  // (each leg's reach standing as drawn: a planted foot's hips never ride higher than this lets it reach)
  const REST_REACH = Object.fromEntries(['N', 'F'].map((k) => [k, Math.hypot(rel(`ank${k}`)[0] - rel(`hip${k}`)[0], rel(`ank${k}`)[1] - rel(`hip${k}`)[1])]));
  const kickG = leg * 0.24;
  const gaitPar = (r, k = 1) => {
    const duty = 0.52 - 0.17 * r;
    const st = stride * k * (1 + 0.75 * r);
    return { duty, reach: (st * duty) / 2, kk: kickG * (1 + 1.3 * r), strike: 16 + 8 * r, peel: 30 + 22 * r };
  };
  const ease01 = (u) => smooth01(u);
  // A foot at phase u: { dx off its rest, lift (its height off the ground), roll (degrees, + heel up) }.
  // (The swing leaves and lands at the stance's own speed backward, so the foot is still in the world as it lifts
  // and as it lands: it carries on back a little after the toe leaves, swings through, reaches a touch past its
  // mark and draws back onto it (a real swing's retraction), instead of skating in on its heel.)
  function footPhase(u, ph, r, k) {
    const { duty, reach, kk, strike, peel } = gaitPar(r, k);
    const q = (((u + ph) % 1) + 1) % 1;
    if (q < duty) {
      const s = q / duty;
      const pl = s > 0.7 ? (s - 0.7) / 0.3 : 0;
      return { dx: reach - 2 * reach * s, lift: 0, roll: s < 0.15 ? -strike * (1 - s / 0.15) : peel * pl };
    }
    const v = (q - duty) / (1 - duty);
    const m0 = ((-2 * reach) / duty) * (1 - duty);
    return { dx: -reach + 2 * reach * (3 * v * v - 2 * v * v * v) + m0 * (2 * v * v * v - 3 * v * v + v), lift: kk * Math.sin(Math.PI * ease01(v ** (0.7 - 0.2 * r))), roll: peel * (1 - v) ** 2 - strike * v ** 3 };
  }
  const rotV = ([x, y], r) => [x * Math.cos(r) - y * Math.sin(r), x * Math.sin(r) + y * Math.cos(r)];
  const socketAt = (S, k) => {
    const [hx, hy] = rel('hip');
    const [ox, oy] = rel(`hip${k}`, 'hip');
    const r = rootAng(S) * D2R;
    return [hx + (S.x ?? 0) + ox * Math.cos(r) - oy * Math.sin(r), hy - (S.lift ?? 0) - (S.hop ?? 0) + ox * Math.sin(r) + oy * Math.cos(r)];
  };
  // ((Rig 2) Feet that stay where they stand (docs/rigging.md section 5: no foot ever slides). The walk says where
  // each foot should be; a foot on the ground stays where it was put in the world until the walk lifts it, then
  // swings to where the walk wants it, whatever it was doing before, and lands there. So starting, stopping,
  // speeding up and slowing down never skate a foot along the ground (the walk alone would have slid it, its
  // stride growing and shrinking under a planted foot). Standing still, a foot left off its place takes a small
  // settle step back to it, one foot at a time. Worked out once a frame (in pose): a.r2feet[k] = { x, lift, roll }.)
  function stepFeet(m, a, st) {
    const gf = typeof (m.r2ground ?? m.yAt) === 'function' ? m.r2ground ?? m.yAt : null;
    const w = a.walkW ?? 0;
    const sx = a.flip ? -1 : 1;
    const wx = (m.x ?? 0) * sx;
    const F = (st.r2feet ??= {});
    const now = a.now ?? 0;
    const out = {};
    const still = w < 0.05 && (a.gait?.v ?? 0) < 2;
    for (const k of ['N', 'F']) {
      const ph = footPhase(a[`${key}U`] ?? 0, k === 'F' ? 0.5 : 0, a[`${key}R`] ?? 0, a[`${key}K`] ?? 1);
      const want = ph.dx * w;
      const lift = ph.lift * w;
      let s = F[k];
      // (new, turned round or moved far in a moment: the feet start afresh where the walk puts them)
      if (!s || s.flip !== a.flip || Math.abs(wx - s.wx) > leg * 3) s = F[k] = { mode: 'down', x: want + wx, flip: a.flip };
      s.wx = wx;
      let x = want;
      let up = lift;
      let roll = ph.roll * w;
      let base;
      // (the world's ground under a point of the rig's own space, for a swing's start and end)
      const worldG = (rx2) => (gf ? gf((m.x ?? 0) + sx * (restAnk[k][0] + rx2 + PIVOTS.mid[0])) - gf(m.x ?? 0) : 0);
      if (s.mode === 'down') {
        if (lift > leg * 0.012) {
          s.mode = 'swing';
          s.off = s.x - wx - want;
          // (the ground it leaves, in the world)
          s.gw0 = gf ? gf((m.x ?? 0) + sx * (restAnk[k][0] + s.x - wx + PIVOTS.mid[0])) : 0;
        } else {
          x = s.x - wx;
          up = 0;
        }
      }
      if (s.mode === 'swing') {
        const q = (((a[`${key}U`] ?? 0) + (k === 'F' ? 0.5 : 0)) % 1 + 1) % 1;
        const { duty, reach } = gaitPar(a[`${key}R`] ?? 0, a[`${key}K`] ?? 1);
        const v = q < duty ? 1 : (q - duty) / (1 - duty);
        x = want + s.off * (1 - smooth01(v / 0.85));
        // (it swings over the ground between where it left and where it'll land, rising or falling smoothly with
        // it, so a step up or down is taken in one easy arc, never a jump as it passes the edge)
        if (gf) {
          const left = (1 - v) * (1 - duty) / Math.max(0.05, a.gait?.cadence ?? 1);
          const land = worldG((a.gait?.v ?? 0) * left + reach * w);
          base = (s.gw0 - gf(m.x ?? 0)) + (land - (s.gw0 - gf(m.x ?? 0))) * smooth01(v);
        }
        if (lift <= leg * 0.012 && (q < duty || v > 0.5 || w < 0.05)) {
          // (down again: it stays where it landed)
          s.mode = 'down';
          s.x = x + wx;
          up = 0;
          base = undefined;
        }
      }
      if (s.mode === 'settle') {
        const u = (now - s.t0) / s.dur;
        x = s.from * (1 - smooth01(u));
        up = Math.sin(Math.PI * Math.min(1, Math.max(0, u))) * leg * 0.07;
        roll = 0;
        if (u >= 1) {
          s.mode = 'down';
          s.x = wx;
          x = 0;
          up = 0;
        }
      }
      out[k] = { x, lift: up, roll, base };
    }
    // (standing still: the foot furthest off its place steps back to it, then the other)
    if (still && !Object.values(F).some((s) => s.mode !== 'down')) {
      const off = ['N', 'F'].map((k) => [k, F[k].x - wx]).sort((p, q) => Math.abs(q[1]) - Math.abs(p[1]))[0];
      if (Math.abs(off[1]) > Math.max(0.6, leg * 0.04) && now >= (st.r2settleAt ?? -9)) {
        Object.assign(F[off[0]], { mode: 'settle', from: off[1], t0: now, dur: 0.26 });
        st.r2settleAt = now + 0.3;
      }
    }
    a.r2feet = out;
  }
  // Where each foot goes: its ankle, its turn, how much it bears on the ground (0..1).
  function footOf(S, a, k) {
    const g = a.r2g;
    const w = a.walkW ?? 0;
    const ph = footPhase(a[`${key}U`] ?? 0, k === 'F' ? 0.5 : 0, a[`${key}R`] ?? 0, a[`${key}K`] ?? 1);
    const ft = a.r2feet?.[k] ?? { x: ph.dx * w, lift: ph.lift * w, roll: ph.roll * w };
    const [rx, ry] = restAnk[k];
    const ax = rx + ft.x + ((S.x ?? 0) - (a.r2balS ?? 0)) * 0.4 * (1 - w) + (S[`fx${k}`] ?? 0);
    // (its height off the ground: the step's own lift, and a move's lifting it (a jump, a kick))
    const upMove = (S.hop ?? 0) + (S[`fy${k}`] ?? 0);
    const up = ft.lift + upMove;
    const cx = ax + PIVOTS.mid[0];
    // (its ground: under its sole's middle, or for a foot swinging over a step, the arc's ground if that's higher;
    // its tilt: from heel to ball, never steeper than a foot can stand, so one over an edge rests on it)
    const gy = g ? (ft.base != null ? Math.min(ft.base, g(cx)) : g(cx)) : 0;
    const hb = [ax + PIVOTS.heel[0], ax + PIVOTS.ball[0]];
    const slope = g ? clamp(Math.atan2(g(hb[1]) - g(hb[0]), hb[1] - hb[0]), -0.45, 0.45) : 0;
    const rollStep = ft.roll * D2R;
    const roll = rollStep + (S[`toe${k}`] ?? 0) * D2R;
    const planted = 1 - smooth01(up / Math.max(0.5, leg * 0.07));
    // (flat on its ground, along the slope; then turned about its heel (toes up) or its ball (heel up). The step's
    // own roll always turns about them, from the strike right through the swing, so the foot never jumps as it
    // leaves or meets the ground; a move pointing the foot turns it about them only while it stands on the
    // ground, in the air about the ankle.)
    const P = SOLE[k];
    const flat = [cx - rotV(P.mid, slope)[0], ry + P.mid[1] + gy - rotV(P.mid, slope)[1]];
    // (resting on uneven ground: let down or lifted until its sole just touches the highest ground under it, heel,
    // middle or ball; on flat ground or an even slope it already does)
    if (g) {
      let gap = Infinity;
      for (const pv of [P.heel, P.mid, P.ball]) {
        const q = rotV(pv, slope);
        gap = Math.min(gap, (ft.base != null ? Math.min(ft.base, g(flat[0] + q[0])) : g(flat[0] + q[0])) - (flat[1] + q[1]));
      }
      if (Number.isFinite(gap) && Math.abs(gap) > 1e-9) flat[1] += gap;
    }
    const disp = (r) => {
      const pv = r < 0 ? P.heel : P.ball;
      const p0 = rotV(pv, slope);
      const p1 = rotV(pv, slope + r);
      return [p0[0] - p1[0], p0[1] - p1[1]];
    };
    const onFoot = 1 - smooth01(upMove / Math.max(0.5, leg * 0.07));
    const dS = disp(rollStep);
    const dT = disp(roll);
    const ankle = [flat[0] + dS[0] + (dT[0] - dS[0]) * onFoot, flat[1] - up + dS[1] + (dT[1] - dS[1]) * onFoot];
    // (and never into the ground: if its heel or ball would go under, the foot is lifted clear)
    let pen = 0;
    for (const pv of [P.heel, P.ball]) {
      const q = rotV(pv, slope + roll);
      pen = Math.max(pen, ankle[1] + q[1] - (g ? g(ankle[0] + q[0]) : 0));
    }
    if (pen > 1e-6) ankle[1] -= pen;
    return { ankle, rot: slope + roll, planted, gy, ph };
  }
  const legsOf = (S, a) => {
    const c = a.r2legs;
    if (c?.S === S) return c;
    const out = { S };
    // ((Rig 2, control rigs, opt-in) held by the studio's control rig or a move made on one (a.r2ctrlW, 0..1, set by
    // rig2/makerig.js): the legs placed by the angles it worked out (ctrlLeg), eased from the rig's own by that weight)
    const cw = clamp(a.r2ctrlW ?? 0, 0, 1);
    for (const k of ['F', 'N']) {
      const hip = socketAt(S, k);
      let l = null;
      if (cw < 1) {
        const f = footOf(S, a, k);
        const r = twoBone(hip, f.ankle, LT[k], LS[k], { bend: 1, soft: 0.04 });
        l = { hip, knee: r.mid, ankle: r.end, rot: f.rot, planted: f.planted, gy: f.gy };
      }
      out[k] = cw > 0 ? ctrlLeg(S, k, hip, l, cw) : l;
    }
    return (a.r2legs = out);
  };
  // ((Rig 2, control rigs, opt-in) A leg by angles: `lt<k>` the thigh's turn from the hips (degrees; 0 straight down
  // the hips' own way), `ls<k>` the knee's (the shin's turn on the thigh), `lf<k>` the foot's on the shin (0 with the
  // shin plumb: flat as drawn). The studio's control rig works them out from its IK or FK controls; every bone keeps
  // its length (each joint placed by its angle), eased from the rig's own leg the short way round by `cw`.)
  const downBy = (th, L) => [-Math.sin(th) * L, Math.cos(th) * L];
  function ctrlLeg(S, k, hip, own, cw) {
    let th = rootAng(S) * D2R + (S[`lt${k}`] ?? 0) * D2R;
    let sh = th + (S[`ls${k}`] ?? 0) * D2R;
    let ft = sh + (S[`lf${k}`] ?? 0) * D2R;
    if (own && cw < 1) {
      const bt = Math.atan2(-(own.knee[0] - own.hip[0]), own.knee[1] - own.hip[1]);
      const bs = Math.atan2(-(own.ankle[0] - own.knee[0]), own.ankle[1] - own.knee[1]);
      th = bt + angDiff(bt, th) * cw;
      sh = bs + angDiff(bs, sh) * cw;
      ft = own.rot + angDiff(own.rot, ft) * cw;
    }
    const kv = downBy(th, LT[k]);
    const knee = [hip[0] + kv[0], hip[1] + kv[1]];
    const av = downBy(sh, LS[k]);
    const ankle = [knee[0] + av[0], knee[1] + av[1]];
    return { hip, knee, ankle, rot: ft, planted: own?.planted ?? 1, gy: own?.gy ?? 0 };
  }
  const aimDown = (p, q) => Math.atan2(-(q[0] - p[0]), q[1] - p[1]);
  const LEG_PARTS = ['F', 'N'].flatMap((k) => [
    { name: `thigh${k}`, parent: null, pivot: K.pv(`hip${k}`), at: (S, a) => legsOf(S, a)[k].hip, rot: (S, a) => aimDown(legsOf(S, a)[k].hip, legsOf(S, a)[k].knee) },
    { name: `shin${k}`, parent: null, pivot: K.pv(`knee${k}`), at: (S, a) => legsOf(S, a)[k].knee, rot: (S, a) => aimDown(legsOf(S, a)[k].knee, legsOf(S, a)[k].ankle) },
    { name: `foot${k}`, parent: null, pivot: K.pv(`ank${k}`), at: (S, a) => legsOf(S, a)[k].ankle, rot: (S, a) => legsOf(S, a)[k].rot },
  ]);
  // (How far the hips must come down so no planted foot's leg reaches further than it does standing as drawn.)
  function legCap(S, a) {
    let need = 0;
    for (const k of ['N', 'F']) {
      const f = footOf(S, a, k);
      if (f.planted < 0.02) continue;
      const hp = socketAt(S, k);
      const dx = f.ankle[0] - hp[0];
      const R = REST_REACH[k];
      if (Math.abs(dx) >= R) continue;
      const over = f.ankle[1] - hp[1] - Math.sqrt(R * R - dx * dx);
      if (over > 0) need = Math.max(need, over * smooth01(f.planted * 1.5));
    }
    return need;
  }
  // (How far the hips drop for the ground under the feet: to the lower planted foot, so both still reach; in the
  // air, the ground under the hips. Worked out on the pose's goals, so the springs ease it.)
  function groundDrop(res, a) {
    const g = a.r2g;
    if (!g || !legs) return 0;
    const under = g(res.x ?? 0);
    let drop = -Infinity;
    for (const k of ['F', 'N']) {
      const ph = footPhase(a[`${key}U`] ?? 0, k === 'F' ? 0.5 : 0, a[`${key}R`] ?? 0, a[`${key}K`] ?? 1);
      const w = a.walkW ?? 0;
      const ft = a.r2feet?.[k] ?? { x: ph.dx * w, lift: ph.lift * w };
      const x = restAnk[k][0] + ft.x + (res.x ?? 0) * 0.4 * (1 - w) + (res[`fx${k}`] ?? 0) + PIVOTS.mid[0];
      const p = 1 - smooth01((ft.lift + Math.max(0, res.hop ?? 0) + Math.max(0, res[`fy${k}`] ?? 0)) / Math.max(0.5, leg * 0.07));
      drop = Math.max(drop, g(x) * p + under * (1 - p));
    }
    return drop;
  }
  // ((Rig 2) The centre of mass (docs/rigging.md section 6, Cascadeur): the body's main masses placed from the
  // channels (the same chain the bones are placed by), a chibi's big head the heaviest; [x, y] in the rig's space.)
  const MASS = { head: 0.26, chest: 0.2, waist: 0.1, hips: 0.14, armU: 0.025, armL: 0.025, thigh: 0.06, shin: 0.04 };
  function comOf(S, a) {
    const [hx, hy] = rel('hip');
    const R0 = [hx + (S.x ?? 0), hy - (S.lift ?? 0) - (S.hop ?? 0)];
    const nv = rot2(navelAt, rootAng(S));
    const N0 = [R0[0] + nv[0], R0[1] + nv[1]];
    const rb = rot2(ribsAt, rootAng(S) + waistRel(S));
    const Rb = [N0[0] + rb[0], N0[1] + rb[1]];
    const C = chestAng(S);
    const sv = rot2(sternAt, C);
    const St = [Rb[0] + sv[0], Rb[1] + sv[1]];
    const nk = C + (S.neckR ?? 0);
    const hp = rot2(headAt(S), nk);
    const hc = rot2(headMid, nk + (S.head ?? 0));
    const Hd = [St[0] + hp[0] + hc[0], St[1] + hp[1] + hc[1]];
    const pts = [[Hd, MASS.head], [[(Rb[0] + St[0]) / 2, (Rb[1] + St[1]) / 2], MASS.chest], [[(N0[0] + Rb[0]) / 2, (N0[1] + Rb[1]) / 2], MASS.waist], [R0, MASS.hips]];
    for (const k of ['N', 'F']) {
      const cl = k === 'N' ? C - (S.shrugN ?? 0) : C + (S.shrugF ?? 0);
      const sh0 = rot2(k === 'N' ? shoulderAt : shoulderAtF, cl);
      const rs = rot2([sternAt[0] + (S[`reach${k}`] ?? 0), sternAt[1]], C);
      const sh = [Rb[0] + rs[0] + sh0[0], Rb[1] + rs[1] + sh0[1]];
      const ua = C + (S[`sh${k}`] ?? 0) + HG[`${k}u`] / D2R;
      const el = rot2([upperLen[k], 0], ua + (k === 'F' ? 180 : 0));
      const E = [sh[0] + el[0], sh[1] + el[1]];
      const fa = rot2([reachLen[k], 0], ua + (S[`el${k}`] ?? 0) + HG[`${k}f`] / D2R + (k === 'F' ? 180 : 0));
      pts.push([[(sh[0] + E[0]) / 2, (sh[1] + E[1]) / 2], MASS.armU], [[E[0] + fa[0] * 0.5, E[1] + fa[1] * 0.5], MASS.armL]);
    }
    if (legs && !horse) {
      const L2 = legsOf(S, a);
      for (const k of ['N', 'F']) {
        const l = L2[k];
        pts.push([[(l.hip[0] + l.knee[0]) / 2, (l.hip[1] + l.knee[1]) / 2], MASS.thigh], [[(l.knee[0] + l.ankle[0]) / 2, (l.knee[1] + l.ankle[1]) / 2], MASS.shin]);
      }
    }
    let sw = 0;
    let x = 0;
    let y = 0;
    for (const [p, w] of pts) {
      x += p[0] * w;
      y += p[1] * w;
      sw += w;
    }
    return [x / sw, y / sw];
  }
  const tail = Boolean(groups.tail);
  const dist = (p, q) => Math.hypot(J[q][0] - J[p][0], J[q][1] - J[p][1]) * SC;
  const sub = (p, q) => [(J[p][0] - J[q][0]) * SC, (J[p][1] - J[q][1]) * SC];

  // Its weapons, sized to it (the bow's draw a little less than its arm's reach).
  const reach = (Math.hypot(J.elN[0] - J.shN[0], J.elN[1] - J.shN[1]) + Math.hypot(J.wrN[0] - J.elN[0], J.wrN[1] - J.elN[1])) * 0.85;
  const W = {};
  const weapon = (w) => (W[w] ??= w === 'bowDrawn' ? weaponOf('bow', Hk, handR, reach, true) : weaponOf(w, Hk, handR, reach));
  const handAt = sub('handN', 'elN');

  // The serpent's tail: each piece's turn as the waves pass (and as it whips), so the joints rise to
  // the waves' heights (the first stays on the ground where the body comes down to it).
  const LA = serpent ? dist('serp0', 'serp1') : 1;
  const LB = serpent ? dist('serp1', 'serp2') : 1;
  const LC = LB * 0.55;
  const hgt = serpent ? (J.serp0[1] - J.hip[1]) * SC : 1;
  // ((Rig 2) its joints at rest (the rig's space) and its pieces' lengths, for the ground and the reach)
  const SERP = serpent ? ['serp0', 'serp1', 'serp2', 'tailTip'].map((j) => rel(j)) : null;
  const SERP_L = serpent ? [LA, LB, dist('serp2', 'tailTip')] : null;
  const SERP_REST = serpent ? chainAngles(SERP) : null;
  const segs = (S, a) => {
    const c = a.blSegs;
    if (c?.S === S) return c.v;
    const w = a.walkW ?? 0;
    const ph = a.blSl ?? 0;
    const amp = (0.25 + 1.1 * w) * sz;
    const h = [0, 1, 2, 3].map((j) => (j ? amp * (0.5 + 0.5 * Math.sin(ph - j * 1.7)) : 0));
    // ((Rig 2) on the ground: each joint's height is its wave less the ground's drop under it, each found one after
    // another along the ground, so the tail lies along a slope or over a bump; the first rides the body)
    const g = a.r2g;
    if (g) {
      const lens = [LA, LB, LC];
      let x = SERP[0][0];
      let y = 0;
      for (let j = 1; j <= 3; j++) {
        const span = SERP[j - 1][0] - SERP[j][0];
        let xj = SERP[j][0];
        for (let it = 0; it < 3; it++) {
          const dh = h[j] - g(xj) - y;
          xj = x - span * Math.cos(Math.asin(clamp(dh / lens[j - 1], -0.7, 0.7)));
        }
        h[j] -= g(xj);
        x = xj;
        y = h[j];
      }
    }
    const ang = (d, L) => Math.asin(clamp(d / L, -0.7, 0.7));
    const tw = S.tailW ?? 0;
    let A = ang(h[1] - h[0], LA) + tw * 0.62;
    let Bt = ang(h[2] - h[1], LB) + tw * 1.45;
    let C = ang(h[3] - h[2], LC) + Math.sin(ph - 5.6) * (0.06 + 0.1 * w) + tw * 2.4;
    // ((Rig 2) reaching (m.r2tailAt): the chain as it lies, then FABRIK to the point, each joint kept within a turn
    // of its rest, the root on the body; eased in and out by its weight)
    if (a.r2tail && a.r2tail.w > 0.001) {
      const P = [SERP[0]];
      [A, Bt, C].forEach((r, j) => {
        const v = rotR([SERP[j + 1][0] - SERP[j][0], SERP[j + 1][1] - SERP[j][1]], r);
        P.push([P[j][0] + v[0], P[j][1] + v[1]]);
      });
      const Q = fabrik(P, SERP_L, a.r2tail.at, { iters: 12, limits: [Infinity, 1.1, 1.2], rest: SERP_REST });
      const turn = (j) => angDiff(Math.atan2(P[j + 1][1] - P[j][1], P[j + 1][0] - P[j][0]), Math.atan2(Q[j + 1][1] - Q[j][1], Q[j + 1][0] - Q[j][0])) * a.r2tail.w;
      [A, Bt, C] = [A + turn(0), Bt + turn(1), C + turn(2)];
    }
    const v = [A, Bt - A, C - Bt];
    a.blSegs = { S, v };
    return v;
  };
  // ((Rig 2) The spirit's wisp never dips into the ground under it: turned back just enough to clear it, its tip
  // kept a little above it. Its swing on top (rig.js soft) is left out of the reckoning: at most a few degrees.)
  const wispClear = (S, a) => {
    const g = a.r2g;
    if (!g || !spirit || !a.blMat) return 0;
    const M = a.blMat('torso');
    const P = at(M, J.lower, 'hip');
    const v0 = [(J.wispTip[0] - J.lower[0]) * SC, (J.wispTip[1] - J.lower[1]) * SC];
    const base = Math.atan2(M[1], M[0]) + (S.wisp ?? 0) * D2R;
    const gap = H * 0.03;
    const below = (d) => {
      const v = rotR(v0, base + d);
      return P[1] + v[1] - (g(P[0] + v[0]) - gap);
    };
    if (below(0) <= 0) return 0;
    let lo = 0;
    let hi = 1.05;
    if (below(hi) > 0) return hi;
    for (let i = 0; i < 14; i++) {
      const mid = (lo + hi) / 2;
      if (below(mid) > 0) lo = mid;
      else hi = mid;
    }
    return hi;
  };

  // Where the near hand is for a pose (the rig's space, feet at 0, 0, y down), and the weapon's
  // angle turned up from the ground if its tip or head would be under it.
  const rot2 = ([x, y], deg) => {
    const r = deg * D2R;
    return [x * Math.cos(r) - y * Math.sin(r), x * Math.sin(r) + y * Math.cos(r)];
  };
  const navelAt = rel('navel', 'hip');
  const ribsAt = rel('ribs', 'navel');
  const sternAt = rel('stern', 'ribs');
  const shoulderAt = rel('shN', 'stern');
  const elbowAt = rel('elN', 'shN');
  // ((Rig 2) where the head's pivot goes so the skull's base stays put as the head turns)
  const neckAt0 = rel('neck', 'stern');
  const skullV = rel('skull', 'neck');
  // ((Rig 2) the head's middle, from its pivot: for the centre of mass and the posture checks)
  const headMid = [((J.crown[0] + J.neck[0]) / 2 - J.neck[0]) * SC, ((J.crown[1] + J.neck[1]) / 2 - J.neck[1]) * SC];
  const headAt = (S) => {
    const r = (S.head ?? 0) * D2R;
    const c = Math.cos(r);
    const s = Math.sin(r);
    return [neckAt0[0] + skullV[0] - (c * skullV[0] - s * skullV[1]), neckAt0[1] + skullV[1] - (s * skullV[0] + c * skullV[1])];
  };
  // ((Rig 2) hands placed by target (docs/rigging.md section 5): the shoulder found on the eased skeleton
  // (the same chain the bones are placed by), then the arm solved exactly to the target, the forearm and
  // hand as one reach, the elbow bending down below the line to the target unless a move says which way.
  // No stretch: past its reach the arm points at the target and eases straight.)
  const shoulderAtF = rel('shF', 'stern');
  const upperLen = { N: dist('shN', 'elN'), F: dist('shF', 'elF') };
  const reachLen = { N: dist('elN', 'wrN') + dist('wrN', 'handN'), F: dist('elF', 'wrF') + dist('wrF', 'handF') };
  function sternOf(S, reach = 0) {
    const [hx, hy] = rel('hip');
    const nv = rot2(navelAt, rootAng(S));
    const rb = rot2(ribsAt, rootAng(S) + waistRel(S));
    const st = rot2([sternAt[0] + reach, sternAt[1]], chestAng(S));
    return [hx + (S.x ?? 0) + nv[0] + rb[0] + st[0], hy - (S.lift ?? 0) - (S.hop ?? 0) + nv[1] + rb[1] + st[1]];
  }
  function ikArm(k, S, a) {
    const s0 = a.mo?.rig?.r2ik?.[k];
    if (!s0 || s0.w < 0.001 || !s0.at) return null;
    const C = chestAng(S);
    const cl = k === 'N' ? C - (S.shrugN ?? 0) : C + (S.shrugF ?? 0);
    const st = sternOf(S, k === 'N' ? S.reachN ?? 0 : S.reachF ?? 0);
    const shv = rot2(k === 'N' ? shoulderAt : shoulderAtF, cl);
    const sh = [st[0] + shv[0], st[1] + shv[1]];
    let tg = s0.at;
    if (s0.space === 'world') tg = [(tg[0] - s0.mx) * s0.sx, tg[1] - s0.my];
    else if (s0.space === 'chest') {
      const base = sternOf(S);
      const v = rot2(tg, C);
      tg = [base[0] + v[0], base[1] + v[1]];
    }
    // ((Rig 2) the elbow's side: the move's, or else the one that hangs it lower when the hand is first placed,
    // kept from then on while the hand stays placed, so the elbow never flips over as the target moves round)
    let bend = s0.bend;
    if (bend == null) {
      if (s0.side == null) {
        const r1 = twoBone(sh, tg, upperLen[k], reachLen[k], { bend: 1, soft: 0.03 });
        const r2 = twoBone(sh, tg, upperLen[k], reachLen[k], { bend: -1, soft: 0.03 });
        s0.side = r2.mid[1] > r1.mid[1] ? -1 : 1;
      }
      bend = s0.side;
    }
    const r = twoBone(sh, tg, upperLen[k], reachLen[k], { bend, soft: 0.03 });
    const bind = k === 'N' ? 0 : Math.PI;
    return { u: angDiff(0, r.a1 - bind - cl * D2R), f: r.a2, w: s0.w };
  }
  // (an arm bone's turn: its FK turn eased toward the IK one by the IK's weight)
  const armTurn = (k, which, fk, S, a) => {
    const ik = ikArm(k, S, a);
    if (!ik) return fk;
    const to = which === 'u' ? ik.u : which === 'f' ? ik.f : 0;
    return fk + angDiff(fk, to) * ik.w;
  };
  function aboveGround(P, wn, drawn) {
    const [hx, hy] = rel('hip');
    const T = [hx + P.x, hy - P.lift - P.hop];
    const C = chestAng(P);
    const nv = rot2(navelAt, rootAng(P));
    const rb = rot2(ribsAt, rootAng(P) + waistRel(P));
    const st = rot2([sternAt[0] + (P.reachN ?? 0), sternAt[1]], C);
    const sh = rot2(shoulderAt, C - (P.shrugN ?? 0));
    // ((Rig 2) the bones lie on the T-pose: each arm's turn down to standing added)
    const el = rot2(elbowAt, C + P.shN + HG.Nu / D2R);
    const hd = rot2(handAt, C + P.shN + P.elN + (HG.Nu + HG.Nf) / D2R);
    const hand = [T[0] + nv[0] + rb[0] + st[0] + sh[0] + el[0] + hd[0], T[1] + nv[1] + rb[1] + st[1] + sh[1] + el[1] + hd[1]];
    const w = weapon(drawn ? 'bowDrawn' : wn);
    const pts = [w.tip, [w.box[0], 0], [w.box[2], 0]].map(([x, y]) => [x * SC, y * SC]);
    const along = ALONG.has(wn);
    const lowest = (wa) => Math.max(...pts.map((p) => hand[1] + rot2(p, along ? wa : wa + 90)[1]));
    const floor = -0.6;
    let wa = P.wa;
    if (lowest(wa) <= floor) return wa;
    // (Turned toward level on the side it points to, a few degrees at a time.)
    const dir = Math.sin(wa * D2R) > 0 ? 1 : -1;
    for (let i = 0; i < 40 && lowest(wa) > floor; i++) wa += dir * 3 * (Math.cos(wa * D2R) > 0 ? 1 : -1);
    return wa;
  }

  // A four-legged lower half (blankbases.js HORSE, DEER; its legs blankquad.js): its body rides level
  // under the rider's lean (and pitches up to rear, about its hind legs) and rocks over its legs as
  // they step, about the rider's hips (so she stays on it), flexing along its back with the stride;
  // each leg, three bones, reaches its hoof's place from its top joint inside the body; walking, the
  // hooves step one at a time, trotting in diagonal pairs, galloping gathered, hinds then fores;
  // jumping the legs tuck up, rearing the forelegs paw the air; the body's outline follows the near
  // legs' upper bones (blankskin.js); the tail flows from the rump (a pony's) or flicks up (a deer's).
  let Dh = 0;
  if (horse) Dh = (J.hip[0] - horse.hind.top[0]) * SC;
  // The step this frame: each hoof's place, how low each end is held, walk, trot or gallop.
  const horseGait = (a) => {
    const u = a[`${key}U`] ?? 0;
    const R = a[`${key}R`] ?? 0;
    const trot = smoothstep(R / 0.5);
    const run = smoothstep((R - 0.5) / 0.5);
    const cyc = stride * (1 + 0.75 * R);
    const steps = {};
    for (const k of Object.keys(QL)) steps[k] = stepAt(u, legPhase(k, trot, run), run, cyc, hLF);
    return { u, trot, run, steps, ...sinks(QL, steps) };
  };
  function horseUnder(S, a, matOf) {
    const M = matOf('barrel');
    const w = a.walkW ?? 0;
    const t = a.t;
    const hop = S.hop ?? 0;
    const gt = horseGait(a);
    const bang = Math.atan2(M[1], M[0]);
    // (rocking: the back end held lower as the hind legs slant; the back flexing behind its middle)
    const D = (horse.fore.top[0] - horse.hind.top[0]) * SC;
    const rock = -Math.atan2((gt.hS - gt.fS) * w, D);
    const flex = Math.sin(4 * Math.PI * gt.u + 0.5) * (0.8 + 1.2 * gt.trot + 4 * gt.run) * w * D2R;
    const kOf = (p) => smoothstep(((J.hip[0] - p[0]) * SC - D * 0.35) / (D * 0.45));
    const angAt = (p) => bang + rock + flex * kOf(p);
    const loc = (p) => {
      const q = rotR([(p[0] - J.hip[0]) * SC, (p[1] - J.hip[1]) * SC], rock + flex * kOf(p));
      return [M[0] * q[0] + M[2] * q[1] + M[4], M[1] * q[0] + M[3] * q[1] + M[5]];
    };
    const tuck = clamp(hop / (H * 0.15), 0, 1);
    const paw = clamp(S.paw ?? 0, 0, 1);
    const ground = -horse.hoof.up * SC;
    // (brought low, knocked down or beaten, its legs fold under it as it lies: the forelegs' cannons
    // tucked back under the chest, the hind legs' along the ground under the belly)
    const low = smoothstep((M[5] - (J.hip[1] - G) * SC - hLF * 0.12) / (hLF * 0.4)) * (1 - tuck);
    const legs = {};
    for (const [k, L] of Object.entries(QL)) {
      const g = gt.steps[k];
      // (the shoulder blade slides along the ribs with the foreleg's swing; the hip is fixed)
      const T = loc(L.hind ? L.top : [L.top[0] + (g.dx / SC) * 0.1 * w, L.top[1]]);
      let foot = [(L.rest[3][0] - CX) * SC + g.dx * w + (S.x ?? 0) * 0.3 * (1 - w), ground - g.lift * w - hop];
      // ((Rig 2) each hoof on the ground under it)
      if (a.r2g) foot[1] += a.r2g(foot[0]);
      let a3 = L.a3 + (lowAngle(L, g) - L.a3) * w;
      const to = (q, ang, k2) => {
        foot = [foot[0] + (q[0] - foot[0]) * k2, foot[1] + (q[1] - foot[1]) * k2];
        a3 += (ang - a3) * k2;
      };
      // (leaping, the legs fold up under the belly: the forelegs' cannons folded back under the
      // forearms, the hind legs' hocks flexed tight, their cannons forward under the body)
      if (tuck > 0) to([T[0] + hLF * (L.hind ? 0.15 : 0.08), T[1] + hLF * (L.hind ? 0.42 : 0.3)], L.hind ? 1.5 : -2.2, tuck);
      if (low > 0) to([T[0] + hLF * (L.hind ? 0.42 : 0.3), ground], L.hind ? 1.5 : -2.2, low);
      if (!L.hind && paw > 0) {
        // (rearing, the forelegs paw the air in turn)
        const ph = t * 13 + (L.far ? 1.7 : 0);
        to([T[0] + hLF * (0.3 + 0.14 * Math.sin(ph)), T[1] + hLF * (0.44 - 0.12 * Math.abs(Math.cos(ph)))], -1.5 + 0.55 * Math.sin(ph), paw);
      }
      // ((control rigs, opt-in) a control rig holding the base places the hoof: rig2/smallrig.js heldFoot)
      [foot, a3] = heldFoot(k, foot, a3, S, a, false);
      const bones = placeLeg(L, T, foot, a3);
      // (a planted hoof stands flat, rolling over its toe as it leaves; a lifted one tips with its leg)
      const flat = g.v < 0 && Math.max(tuck, low) < 0.5 && (L.hind || paw < 0.5) ? 0.22 : 0.62;
      legs[k] = { hind: L.hind, far: L.far, ...bones, rot: (a3 - L.a3) * flat, w: L.w };
    }
    // The body's outline: each point follows the body, and near the near legs those legs' upper
    // bones (the chest's bottom by the elbow turning with the upper arm, the haunch with the thigh).
    const dF = legs.foreN.up - (QL.foreN.up + angAt(QL.foreN.top));
    const dH = legs.hindN.up - (QL.hindN.up + angAt(QL.hindN.top));
    const turnAbout = (q, c, ang) => {
      const [x, y] = rotR([q[0] - c[0], q[1] - c[1]], ang);
      return [c[0] + x, c[1] + y];
    };
    const mix = (p, q, u) => [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u];
    const bodyPt = (p) => {
      let q = loc(p);
      if (p[2]) q = mix(q, turnAbout(q, legs.foreN.T, dF), p[2]);
      if (p[3]) q = mix(q, turnAbout(q, legs.hindN.T, dH), p[3]);
      return q;
    };
    const root = loc(horse.tail.root);
    const ra = angAt(horse.tail.root);
    const tail = [root];
    if (horse.tail.kind === 'flag') {
      // A deer's: short, out back from the rump and a little down, flicking up now and then (a few
      // quick flips), raised like a flag as it runs or leaps.
      const fl = hold(t % 4.7, 1, 1.08, 1.5, 1.7);
      const raise = Math.min(1, fl * (0.55 + 0.45 * Math.abs(Math.sin(t * 19))) + gt.run * 0.9 + w * 0.15 + tuck * 0.8);
      const seg = (horse.tail.len * SC) / 3;
      for (let i = 1; i <= 3; i++) {
        const th = ra + Math.PI - 0.55 + raise * 1.15 - (i - 1) * (0.32 - raise * 0.2);
        const [px, py] = tail[i - 1];
        tail.push([px + Math.cos(th) * seg, py + Math.sin(th) * seg]);
      }
    } else {
      // A pony's: out back from the croup first, then falling away down, an arc, never a stick;
      // moving, it streams out behind; a sway runs down it, the tip a beat behind the root.
      const seg = (horse.tail.len * SC) / 6;
      for (let i = 1; i <= 6; i++) {
        const k = i / 6;
        const th = ra + 2.75 - 1.05 * k ** 0.8 + (w * 0.35 + gt.run * 0.45) * k + Math.sin(t * 1.8 - i * 0.6) * (0.05 + 0.1 * w) * (k + 0.3) - tuck * 0.35 * k;
        const [px, py] = tail[i - 1];
        tail.push([px + Math.cos(th) * seg, py + Math.sin(th) * seg]);
      }
    }
    a.blHorse = { legs, tail, bodyPt };
  }

  // The move playing now: [move, time from its release (< 0: winding up), how far into the wind-up].
  function moveNow(m, a, st, weaponHeld) {
    if (m.act && MOVES[m.act.name]) {
      const mv = MOVES[m.act.name];
      const T = a.now - m.act.at;
      if (T >= 0 && T < mv.anticT + lengthOf(mv)) {
        const t = T - mv.anticT;
        return [mv, t, t < 0 ? (mv.anticT > 0 ? Math.min(1, T / mv.anticT) : 1) : 1];
      }
    }
    // An attack: the next move off its list, picked as it starts winding up (or as it strikes).
    const on = a.ph.antic > 0 || a.ph.since >= 0;
    if (on) {
      if (!st.blAtk) {
        const pool = m.def.moves ?? POOLS[weaponHeld ?? (m.def.caster ? 'magic' : 'fist')] ?? POOLS.fist;
        st.blN = (st.blN ?? m.uid) + 1;
        st.blPick = m.move ?? pool[st.blN % pool.length];
      }
      st.blAtk = true;
      const mv = MOVES[m.move ?? st.blPick];
      if (mv) {
        if (a.ph.since >= 0) return [mv, a.ph.since, 1];
        return [mv, -(1 - a.ph.antic) * mv.anticT, a.ph.antic];
      }
    } else st.blAtk = false;
    if (m.hp > 0 && (a.hurtAgo ?? 9) < lengthOf(MOVES.hurt)) return [MOVES.hurt, a.hurtAgo, 1];
    const gl = a.now - (m.gloatAt ?? -9);
    if (m.hp > 0 && gl >= 0 && gl < lengthOf(MOVES.cheer)) return [MOVES.cheer, gl, 1];
    return [null, 0, 0];
  }

  // ((Rig 2) A layer as m.r2layers declares it: `move` (a move's name, played from `at` on the layer's own clock,
  // its wind-up then its keys, back to the pose under it at its end), `pose` (held) or `clip` (t, base) => pose;
  // all in move units, as the moves are (rig2/layers.js does the rest).)
  function layerClip(o) {
    if (!o.move) return o;
    const mv = MOVES[o.move];
    if (!mv) return { ...o, pose: {} };
    return { ...o, clip: (t, base) => (t < mv.anticT ? poseAt(mv, t - mv.anticT, mv.anticT > 0 ? Math.min(1, t / mv.anticT) : 1, base) : poseAt(mv, t - mv.anticT, 1, base)) };
  }

  // ((Rig 2) The jump arc (docs/rigging.md section 16, Cascadeur's ballistic trajectory). For each flight in the
  // move playing (flightsOf: from the key before the hop rises to the key where it's down again): a push-off from
  // the crouch, the hips rising with steady force while the feet stay down, to just the speed that carries the
  // body to the keys' height; then the flight, the centre of mass a true parabola (the hips moving against the
  // pose's own shift of it in the middle of the flight, so arms flung up or legs tucked don't bend the arc), its
  // sideways speed steady to where the keys land it; then the landing, its speed handed to the hips and knees,
  // which sink and recover on their springs. Every frame of it the springs are told where the body is and how
  // fast, so the hand-back is seamless.)
  const setSpring = (st, name, x, v) => {
    const s = (st[name] ??= { x, v: 0 });
    s.x = x;
    s.v = v;
  };
  const comRel = (S, a) => comOf({ ...S, x: 0, lift: 0, hop: 0 }, a);
  function jumpArc(S, m, a, st) {
    const mvn = a.blMove;
    const fl = mvn && !serpent && m.hp > 0 && !m.pose ? flightsOf(mvn.mv).find((f) => mvn.t >= f.t0 && mvn.t < f.t1) : null;
    const J0 = st.r2jump;
    if (!fl) {
      if (J0 && !J0.landed) {
        // (touch down: the body's downward speed goes into the knees; the feet are on the ground)
        J0.landed = true;
        const since = mvn && mvn.id === J0.id ? Math.max(0, Math.min(0.05, mvn.t - J0.fl.t1)) : 0;
        S.hop = 0;
        S.lift = Math.min(S.lift, -J0.v0 * 0.7 * since);
        setSpring(st, 'hop', 0, 0);
        setSpring(st, 'lift', S.lift, -J0.v0 * 0.7);
        setSpring(st, 'x', S.x, J0.vx);
      }
      return;
    }
    if (!J0 || J0.fl !== fl || J0.id !== mvn.id || J0.landed) {
      const c = Math.max(0, -(S.lift ?? 0));
      const T = Math.max(0.12, fl.t1 - fl.t0);
      const hpx = fl.h * H;
      // (the push-off: from the crouch, as long as the crouch gives it at the speed the flight needs, but never
      // under 0.05 s, so even a hop from hardly any crouch is pushed, not popped)
      let v0 = (4 * hpx + 2 * c) / T;
      let tp = (2 * c) / v0;
      if (tp < 0.05) {
        tp = 0.05;
        v0 = (4 * hpx) / (T - tp);
      }
      const xL = poseAt(mvn.mv, fl.t1 - 1e-4, 1, a.blBase ?? {}).x * H;
      st.r2jump = { fl, id: mvn.id, c, v0, tp, vIn: st.lift?.v ?? 0, Tf: T - tp, x0: S.x, vx: (xL - S.x) / Math.max(0.05, T - tp), com0: null, landed: false };
    }
    const Jp = st.r2jump;
    const tau = mvn.t - fl.t0;
    if (tau < Jp.tp) {
      // (the hips from the crouch up to standing, leaving it at the speed the flight starts with: a curve from the
      // speed they had to the take-off's, so nothing jolts)
      const u = tau / Jp.tp;
      const [h00, h10, h01, h11] = [2 * u ** 3 - 3 * u * u + 1, u ** 3 - 2 * u * u + u, -2 * u ** 3 + 3 * u * u, u ** 3 - u * u];
      S.lift = -Jp.c * h00 + Jp.vIn * Jp.tp * h10 + Jp.v0 * Jp.tp * h11 + 0 * h01;
      const dl = ((6 * u * u - 6 * u) * -Jp.c + (3 * u * u - 4 * u + 1) * Jp.vIn * Jp.tp + (3 * u * u - 2 * u) * Jp.v0 * Jp.tp) / Jp.tp;
      S.hop = 0;
      S.x = Jp.x0;
      setSpring(st, 'lift', S.lift, dl);
      setSpring(st, 'hop', 0, 0);
      setSpring(st, 'x', S.x, 0);
      return;
    }
    const ft = Math.min(tau - Jp.tp, Jp.Tf);
    const g = (2 * Jp.v0) / Jp.Tf;
    let hop = Jp.v0 * ft - 0.5 * g * ft * ft;
    let x = Jp.x0 + Jp.vx * ft;
    const pose = { ...S, x: 0, lift: 0, hop: 0 };
    const c = comRel(pose, a);
    Jp.com0 ??= c;
    const k = smooth01(ft / (Jp.Tf * 0.25)) * smooth01((Jp.Tf - ft) / (Jp.Tf * 0.25));
    hop += (c[1] - Jp.com0[1]) * k;
    x -= (c[0] - Jp.com0[0]) * k;
    S.hop = hop;
    S.lift = 0;
    S.x = x;
    setSpring(st, 'hop', hop, Jp.v0 - g * ft);
    setSpring(st, 'lift', 0, 0);
    setSpring(st, 'x', x, Jp.vx);
  }

  // ((Rig 2, control rigs, opt-in) The fingers (docs/rigging.md section 3: knuckles finger by finger, three joints each,
  // the thumb from the base of the hand). The base draws a mitten, so they're bones only, made when asked
  // (blankRig(kind, { fingers: true })): for a copy that draws fingers and for the studio's control rig. Each in its
  // hand's own frame on the T-pose (the wrist at 0, 0, the hand pointing out along the arm), fanned a little, the thumb
  // about 42 degrees off the index; a joint turns by `f<k>_<finger><1..3>` (degrees, + curls it in toward the palm,
  // either hand).)
  const FINGER_NAMES = ['thumb', 'index', 'middle', 'ring', 'pinky'];
  function fingerLayout(k) {
    const d = k === 'N' ? 1 : -1;
    const r = handR * SC;
    const C = [(J[`hand${k}`][0] - J[`wr${k}`][0]) * SC, (J[`hand${k}`][1] - J[`wr${k}`][1]) * SC];
    const F = {
      thumb: [[-0.2, -0.5], -0.73, [0.38, 0.32, 0.26]],
      index: [[0.62, -0.36], -0.1, [0.44, 0.3, 0.24]],
      middle: [[0.7, -0.08], 0, [0.48, 0.32, 0.25]],
      ring: [[0.64, 0.2], 0.08, [0.44, 0.3, 0.23]],
      pinky: [[0.5, 0.44], 0.18, [0.34, 0.24, 0.2]],
    };
    return Object.fromEntries(FINGER_NAMES.map((n) => {
      const [[x, y], rest, segs] = F[n];
      return [n, { at: [C[0] + d * x * r, C[1] + y * r], rest: rest * d, dir: d, segs: segs.map((s) => s * r) }];
    }));
  }
  const FINGERS = { N: fingerLayout('N'), F: fingerLayout('F') };
  const fingerParts = () =>
    ['F', 'N'].flatMap((k) =>
      FINGER_NAMES.flatMap((n) => {
        const fg = FINGERS[k][n];
        return [1, 2, 3].map((j) => ({
          name: `f${k}_${n}${j}`,
          parent: j === 1 ? `hand${k}` : `f${k}_${n}${j - 1}`,
          pivot: [0, 0],
          at: () => (j === 1 ? fg.at : [fg.dir * fg.segs[j - 2], 0]),
          rot: (S) => (j === 1 ? fg.rest : 0) + fg.dir * (S[`f${k}_${n}${j}`] ?? 0) * D2R,
        }));
      }),
    );
  // ((Rig 2, control rigs) The face's guides in the head's own frame (its pivot, the neck joint, at 0, 0), where the
  // test face puts them (tools/zz-rig2demo.js LAY): eyes, mouth, chin, the jaw's hinge; for eye aim and the jaw.)
  const faceGuides = () => {
    const mid = [(J.crown[0] + J.neck[0]) / 2, (J.crown[1] + J.neck[1]) / 2 - 2];
    const R = Math.abs(J.neck[1] - J.crown[1]) * SC * 0.47;
    const c = [(mid[0] - J.neck[0]) * SC, (mid[1] - J.neck[1]) * SC];
    const p = (x, y) => [c[0] + x * R, c[1] + y * R];
    return { mid: c, R, eyeL: p(0.38, 0.47), eyeR: p(-0.38, 0.47), mouth: p(0, 0.885), chin: p(0, 1.06), jaw: p(0.62, 0.79) };
  };

  const rig = makeRig({
    w: K.BW,
    h: K.BH,
    soft: true,
    stride,
    recover: 1.4,
    springs: {
      x: [170, 15], lift: [170, 13], hop: [140, 13], tilt: [130, 11], pelvis: [150, 13], waist: [150, 13], chest: [150, 13], neckR: [120, 11], head: [110, 10], pitch: [150, 13], paw: [200, 16],
      shrugN: [170, 14], shrugF: [170, 14], reachN: [170, 14], reachF: [170, 14], hwN: [220, 17], hwF: [220, 17], turnC: [140, 12], turnP: [140, 12],
      shF: [150, 12], elF: [160, 12], shN: [150, 12], elN: [160, 12], wa: [170, 14],
      fxN: [260, 22], fyN: [260, 22], fxF: [260, 22], fyF: [260, 22], toeN: [400, 30], toeF: [400, 30],
      wing: [260, 16], wisp: [90, 8], tailW: [140, 12],
    },
    walkStiff: { x: [500, 44], lift: [1400, 75], tilt: [400, 38], pelvis: [380, 34], waist: [380, 34], chest: [380, 34], head: [260, 28], neckR: [260, 28], shrugN: [300, 30], shrugF: [300, 30], reachN: [300, 30], reachF: [300, 30], turnC: [320, 32], turnP: [320, 32], shN: [320, 32], shF: [320, 32], elN: [200, 22], elF: [200, 22], wa: [320, 32] },
    fast: CHANNELS,
    fastNow: (m, a) => Boolean(a.mo.rig?.blActive),
    kick: { tilt: -40, head: 60 },
    turnKick: { tilt: 24, head: -30 },
    pose(m, a) {
      const st = (a.mo.rig ??= {});
      const t = a.t + (m.uid % 7) * 1.1;
      const U0 = a[`${key}U`] ?? st[`${key}U`] ?? 0;
      // ((Rig 2) the ground under it this frame, for the feet, the tail, the wisp and the hooves)
      a.r2g = groundOf(m, a, (horse ? hLF : leg) * 0.6);
      WK.step(m, a);
      if (legs && !horse) stepFeet(m, a, st);
      const U = a[`${key}U`] ?? 0;
      const run = a[`${key}R`] ?? 0;
      // (The slither's phase: run on by the distance slithered, and slowly at rest; kept, never
      // worked out from the clock, so it never jumps as the walk eases in and out.)
      st.blSl = ((st.blSl ?? 0) + (((U - U0 + 1) % 1) * TAU) + Math.max(0, a.dt) * 1.2 * (1 - (a.walkW ?? 0))) % (TAU * 64);
      a.blSl = st.blSl;
      const held = m.weapon ?? m.def.weapon ?? null;
      const [mv0, mt, anticW] = moveNow(m, a, st, held);
      // (A body without legs fights with its tail or wisp instead of a kick.)
      const mv = mv0?.legs && !legs ? MOVES[LEGLESS[B.lower]] : mv0;
      const weaponNow = held ?? mv?.weapon ?? null;
      a.blWeaponHeld = Boolean(weaponNow);

      // The rest pose: idle, walk, run, holding its weapon.
      const breath = Math.sin(t * 1.5);
      const shift = Math.sin(t * 0.45);
      const glance = hold(t % 9, 4, 4.7, 6, 6.8) * (a.calm ?? 1);
      const hover = spirit ? (0.7 + 0.6 * Math.sin(t * 2.1)) * sz : 0;
      const idle = {
        // (Standing still: the feet and the hips stay put. The weight shifting from foot to foot
        // drops one hip, the waist and chest righting the body over it, the chest turning a touch
        // against the hips; each breath lifts the chest and the shoulders, never the whole body; a
        // glance turns the neck, then the head.)
        x: shift * 0.12 * sz, lift: hover, hop: 0, drop: 0, tilt: 0, pelvis: shift * 2.6, waist: -shift * 1.8, chest: -shift * 0.7 - breath * 0.7, neckR: -breath * 0.4 - glance * 2.6, head: breath * 0.3 - glance * 4.6,
        shF: 4 + breath * 1.2, elF: 6 + breath, shN: -4 - breath * 1.2, elN: -6 - breath, wa: -100,
        fxN: shift * 0.25 * sz, fyN: 0, fxF: -shift * 0.12 * sz, fyF: 0, toeN: 0, toeF: 0,
        // ((Rig 2) the shoulders down at rest: the breath lifts them a touch, never a standing shrug)
        shrugN: breath * 0.5, shrugF: breath * 0.5, reachN: 0, reachF: 0, hwN: 4 + breath, hwF: -4 - breath, turnC: shift * 0.08, turnP: -shift * 0.06,
        wing: 3 + Math.sin(t * 1.6) * 3, wisp: Math.sin(t * 2.2) * 5, tailW: 0,
      };
      const p = U * TAU;
      const roll = Math.sin(p - 0.5);
      const fold = (v) => (1 - Math.cos(v)) / 2;
      const swing = Math.cos(p - 0.15);
      const walk = {
        // (Walking: the hips rock with each step and turn with the forward leg, the chest turns
        // against them with the swinging arms, each shoulder coming forward with its arm; the head
        // rides steady on the neck.)
        // ((Rig 2) the head carried level, not dipping; each shoulder rising and falling with its own arm,
        // never shrugged as a pair)
        x: (0.2 + roll * 0.25) * sz, lift: -WK.sink(a) - 0.6 * sz + WK.bob(a) * 1.3 * sz, hop: 0, drop: 0, tilt: 1 + roll * 0.8, pelvis: Math.sin(p - 0.3) * 3, waist: 1 - Math.sin(p - 0.3) * 2.4, chest: -Math.sin(p - 0.3) * 1.2, neckR: WK.headBob(a) * 1.5, head: -roll * 0.4 + WK.headBob(a) * 2,
        shF: 4 - swing * 18, elF: 8 - fold(p - 0.4) * 16, shN: -4 + swing * 18, elN: -8 - fold(p - 0.4 + Math.PI) * 16, wa: -100,
        fxN: 0, fyN: 0, fxF: 0, fyF: 0, toeN: 0, toeF: 0,
        shrugN: swing * 1.0, shrugF: -swing * 1.0, reachN: -swing * H * 0.014, reachF: swing * H * 0.014, hwN: 6, hwF: -6, turnC: -swing * 0.22, turnP: swing * 0.17,
        wing: 6 + Math.sin(p * 2 - 0.6) * 4, wisp: 0, tailW: 0,
      };
      // The run: leaning in, elbows bent and pumping, the head steady.
      if (run > 0 && legs) {
        const rn = {
          // ((Rig 2) the head up and level on the run, the shoulders loose, not hunched up; the chest kept within the
          // standard's 4 degrees of in-plane tilt (docs/rigging.md section 4): the lean rides the ribcage forward
          // over the hips, the waist and chest no longer bending it over on top)
          x: 0.6 * sz, lift: -WK.sink(a) - 0.4 * sz + WK.bob(a) * H * 0.045, tilt: 9 + roll * 1.4, pelvis: Math.sin(p - 0.3) * 3.6, waist: 1 - Math.sin(p - 0.3) * 3, chest: -Math.sin(p - 0.3) * 1.6, neckR: -0.5, head: WK.headBob(a) * 2.5,
          shrugN: 0.5 + swing * 2, shrugF: 0.5 - swing * 2, reachN: -swing * H * 0.026, reachF: swing * H * 0.026, turnC: -swing * 0.36, turnP: swing * 0.26, hwN: 10, hwF: -10,
          shF: 6 - swing * 38, elF: -78 + swing * 10, shN: -6 + swing * 38, elN: -78 - swing * 10, wing: 12 + Math.sin(p * 2) * 5,
        };
        for (const [k2, v] of Object.entries(rn)) walk[k2] += (v - walk[k2]) * run;
      }
      if (spirit) {
        // The glide: leaning forward, arms out in front with the hands drooping, the wisp trailing.
        const sw = Math.sin(t * 2.1);
        // ((Rig 2) its chest kept within 4 degrees of tilt as it glides: the lean rides it forward instead)
        Object.assign(walk, { x: 0.6 * sz, lift: hover + 0.6 * sz, tilt: 8 + sw * 0.8 + run * 6, pelvis: -4 + sw, waist: 4 - sw, chest: sw * 0.5 - run * 0.5, shrugN: 2, shrugF: 2, reachN: H * 0.02, reachF: H * 0.01, head: -5 + sw, shF: -58 + sw * 3, elF: 38, shN: -68 + sw * 3, elN: 42, wisp: 14 + run * 10 + Math.sin(t * 4) * 5 });
      } else if (serpent) {
        // The slither: the upper body swaying forward and back with the waves, a dancer's arms.
        const ph = a.blSl;
        Object.assign(walk, { x: Math.sin(ph) * 0.9 * sz, lift: Math.cos(ph * 2) * 0.3 * sz, tilt: 3 + run * 2.5 + Math.sin(ph) * 2.4, pelvis: Math.sin(ph) * 2.4, waist: -Math.sin(ph - 0.6) * 3, chest: -Math.sin(ph - 1.2) * 2, turnC: Math.sin(ph - 0.8) * 0.3, turnP: -Math.sin(ph) * 0.2, shrugN: 2 + Math.sin(ph) * 2, shrugF: 2 - Math.sin(ph) * 2, head: -Math.sin(ph) * 2.4, shF: 10 + Math.sin(ph) * 8, elF: 16 - Math.sin(ph) * 6, shN: -12 + Math.sin(ph) * 8, elN: -18 + Math.sin(ph) * 6 });
        Object.assign(idle, { x: Math.sin(ph) * 0.3 * sz, tilt: Math.sin(ph) * 1, pelvis: Math.sin(ph) * 1.6, waist: -Math.sin(ph - 0.6) * 2.6, chest: -Math.sin(ph - 1.2) * 1.2, turnC: Math.sin(ph - 0.8) * 0.18, turnP: -Math.sin(ph) * 0.12 });
      }
      if (horse) {
        // (The rider rides its steps: lower as the forelegs slant under her, floating in a gallop's
        // flight, no stepping of her own.)
        const gt = horseGait(a);
        Object.assign(walk, { x: 0.2 * sz, lift: -gt.fS + (gt.down ? 0 : hLF * 0.07 * gt.run), tilt: 1 + roll * 0.5 + run * 4 });
        idle.x = shift * 0.05 * sz;
      }
      // Holding a weapon: the near arm keeps it ready (swinging a little on the walk), and the far
      // hand stays on a two-handed one.
      const hp0 = weaponNow ? HOLDS[weaponNow] : null;
      if (hp0) {
        for (const [k2, v] of Object.entries(hp0)) {
          idle[k2] = v + (k2 === 'shN' || k2 === 'shF' ? breath * 1.2 : 0) + (k2 === 'wa' ? Math.sin(t * 1.3) * 3 : 0);
          walk[k2] = v + (k2 === 'shN' ? swing * 5 : k2 === 'shF' ? -swing * 5 : 0) + (k2 === 'wa' ? Math.sin(p) * 4 : 0);
        }
      }
      // In move units: body offsets in body heights, feet and sitting in leg lengths.
      const base = {};
      for (const k2 of CHANNELS) base[k2] = (idle[k2] ?? 0) * (1 - a.walkW) + (walk[k2] ?? 0) * a.walkW;
      for (const k2 of ['x', 'lift', 'hop']) base[k2] /= H;
      for (const k2 of ['drop', 'fxN', 'fyN', 'fxF', 'fyF']) base[k2] /= leg;
      const out = mv ? poseAt(mv, mt, anticW, base) : { ...base };
      a.blBase = base;
      // ((Rig 2) Layers (docs/rigging.md section 12): moves and poses laid over this one, each on its own body parts,
      // eased in and out by inertia (rig2/layers.js); m.r2layers declares them, a frame at a time.)
      if (m.r2layers || st.r2L) {
        st.r2L ??= makeLayers({ groups: BODY_GROUPS, angles: ['wa'] });
        st.r2L.sync((m.r2layers ?? []).map(layerClip), a.now);
        Object.assign(out, st.r2L.apply(out, a.now, a.dt));
      }
      // ((Rig 2) its blows, told to the style options as they land: a heavy move's are heavy)
      if (m.r2style && mv) {
        const prevT = st.r2mvT;
        for (const s0 of mv.spark ?? []) if (prevT != null && prevT < s0 && mt >= s0 && st.r2mv === mv) markStrike(st, HEAVY.has(MOVE_NAMES.get(mv)) ? 'heavy' : 'strike');
      }
      st.r2mv = mv;
      st.r2mvT = mv ? mt : null;
      // A block held (m.guard), eased in and out.
      st.blGuard = (st.blGuard ?? 0) + ((m.guard && !mv ? 1 : 0) - (st.blGuard ?? 0)) * Math.min(1, a.dt * 12);
      if (st.blGuard > 0.001) {
        const g = poseAt(MOVES.block, 0.4, 1, out);
        for (const k2 of CHANNELS) out[k2] += (g[k2] - out[k2]) * st.blGuard;
      }
      // Beaten: it slumps as it falls.
      if (m.hp <= 0) {
        st.blDeadAt ??= a.now;
        const w = Math.min(1, (a.now - st.blDeadAt) / 0.3);
        for (const [k2, v] of Object.entries(DEAD)) out[k2] += (v - out[k2]) * w;
      } else st.blDeadAt = undefined;
      // Set poses, for sheets and checks.
      const lay = (pose) => {
        for (const [k2, v] of Object.entries(pose)) out[k2] = v;
      };
      const hv = hover / H;
      if (m.pose === 'tpose') lay({ x: 0, lift: hv, hop: 0, drop: 0, tilt: 0, pelvis: 0, waist: 0, head: 0, shF: 90, elF: 0, shN: -90, elN: 0, fxN: 0, fxF: 0, fyN: 0, fyF: 0, toeN: 0, toeF: 0, wing: 0, wisp: 0 });
      // ((Rig 2) the bind pose itself: every bone at its zero, the T-pose the rig is placed on; for checking
      // the rig, never played)
      else if (m.pose === 'bind') {
        for (const k2 of CHANNELS) out[k2] = 0;
        lay({ lift: hv, shN: -HG.Nu / D2R, elN: -HG.Nf / D2R, hwN: -HG.Nh / D2R, shF: -HG.Fu / D2R, elF: -HG.Ff / D2R, hwF: -HG.Fh / D2R });
      }
      else if (m.pose === 'wave') lay({ x: 0, lift: (breath * 0.2 * sz + hover) / H, hop: 0, tilt: -3, pelvis: 2, waist: -3, head: -4, shF: 6, elF: 8, shN: -84, elN: -72 + Math.sin(t * 8) * 14, fxN: 0, fxF: 0, wing: 4 + Math.sin(t * 2) * 3 });
      else if (m.pose === 'crouch') {
        if (spirit) lay({ x: (-0.4 * sz) / H, lift: (hover - 1.6 * sz) / H, hop: 0, tilt: 9, head: -7, shF: 20, elF: 40, shN: -26, elN: -56, wisp: 26 });
        else lay({ x: (-0.6 * sz) / H, lift: (-leg * 0.16) / H, hop: 0, tilt: 7, head: -6, shF: 16, elF: 30, shN: -30, elN: -50, fxN: (1.4 * sz) / leg, fxF: (-0.7 * sz) / leg, wing: 12 });
      } else if (m.pose === 'fly') {
        // Up off the ground, flapping: the body rises on each downstroke, the feet hang, toes down.
        const fl = Math.sin(t * 7);
        lay({ x: 0, lift: 0, hop: ((5 + Math.sin(t * 7 - 1.2) * 0.8) * sz) / H, tilt: 4, pelvis: -4, waist: Math.sin(t * 7 - 0.6) * 3, head: -3, shF: 22, elF: 20, shN: -22, elN: -20, fxN: (0.6 * sz) / leg, fxF: (-0.3 * sz) / leg, fyN: (0.8 * sz) / leg, toeN: 26, toeF: 22, wing: 4 + fl * 28 });
      }
      // Back to game pixels. (A serpent can't leave the ground: a jump rears it up instead; a fall coils
      // it lower. A spirit sinks only so far.)
      const res = {};
      for (const k2 of CHANNELS) res[k2] = out[k2] ?? 0;
      res.x = out.x * H;
      res.hop = out.hop * H;
      res.lift = out.lift * H - out.drop * leg * (serpent ? 0.3 : spirit ? 0.5 : horse ? 0.55 : 1);
      // (Rearing pitches the barrel up about its hind legs: the front rises with it.)
      if (horse) res.lift += Dh * Math.sin(clamp(out.pitch ?? 0, -40, 60) * D2R);
      if (serpent) {
        // (Its body can't leave its tail: it rears back instead, the tail lifting with it.)
        res.lift = Math.min(res.lift, H * 0.03) + Math.min(res.hop * 0.15, H * 0.02);
        res.tilt -= (res.hop / H) * 22;
        res.tailW += (res.hop / H) * 1.3;
        res.hop = 0;
      }
      for (const k2 of ['fxN', 'fyN', 'fxF', 'fyF']) res[k2] = out[k2] * leg;
      delete res.drop;
      res.elN = clamp(res.elN, -150, 150);
      res.elF = clamp(res.elF, -150, 150);
      // The shoulders and the chest follow the arms, in every pose and move: an arm raised past the
      // shoulder lifts its collarbone; an arm reaching ahead brings its shoulder forward and turns
      // the chest into it (an arm drawn back, back and away), the hips turning a little against
      // the chest; so a punch is thrown from the shoulder and the body, not the whole figure.
      {
        const raise = (v) => {
          const u = clamp((Math.abs(v) - 55) / 125, 0, 1);
          return u * u * (3 - 2 * u);
        };
        if (m.pose !== 'bind') {
          res.shrugN += 16 * raise(res.shN);
          res.shrugF += 16 * raise(res.shF);
        }
        const ext = (el) => 1 - Math.min(1, Math.abs(el) / 130);
        const fwdN = Math.max(0, -Math.sin(res.shN * D2R)) * (0.4 + 0.6 * ext(res.elN));
        const backN = Math.max(0, Math.sin(res.shN * D2R));
        const fwdF = Math.max(0, -Math.sin(res.shF * D2R)) * (0.4 + 0.6 * ext(res.elF));
        const set = m.pose === 'tpose' || m.pose === 'wave' || m.pose === 'bind';
        if (!set) {
          res.reachN += H * (0.034 * fwdN - 0.022 * backN);
          res.reachF += H * 0.026 * fwdF;
        }
        // (Not in a set pose: a T-pose's arm out to the side isn't reaching anywhere.)
        const turn = set ? 0 : 0.42 * fwdN - 0.34 * backN - 0.2 * fwdF;
        res.turnC = clamp(res.turnC + turn, -0.85, 0.85);
        res.turnP = clamp(res.turnP - turn * 0.35, -0.6, 0.6);
        // (A hand holding a weapon keeps it square in the fist.)
        if (a.blWeaponHeld) res.hwN = 0;
      }
      // Follow-through, from how fast each part was moving last frame: a hand trails its arm's swing
      // at the wrist and snaps through after it; the neck and head trail the chest's turn a beat;
      // the chest trails the hips when they lunge or pull back; so a move flows out through the body
      // and settles, never all of it at once.
      {
        const vel = (n) => st[n]?.v ?? 0;
        if (!a.blWeaponHeld) res.hwN += clamp(-(vel('shN') + vel('elN')) * 0.02, -20, 20);
        res.hwF += clamp(-(vel('shF') + vel('elF')) * 0.02, -20, 20);
        const chestV = vel('tilt') * 0.4 + vel('pelvis') + vel('waist') * 0.45 + vel('chest');
        res.neckR += clamp(-chestV * 0.012, -6, 6);
        res.head += clamp(-chestV * 0.02, -9, 9);
        res.waist += clamp((-vel('x') / H) * 5, -5, 5);
      }
      // ((Rig 2) The look (docs/rigging.md section 6): `m.r2look`, a point in the world, or the head kept
      // level. Shared down the chain, head most, then neck, then chest, each capped; the springs give each
      // its own lag, so the head leads and the chest follows. With nothing to look at, the head still
      // counters half of the chest's and neck's tip, so the eyes stay near level whatever the body does.)
      if (m.hp > 0 && m.pose !== 'bind') {
        const sx = a.flip ? -1 : 1;
        let pitch = -(chestAng(res) + res.neckR) * 0.5;
        if (m.r2look) {
          const hx = (J.skull[0] - CX) * SC;
          const hy = (J.skull[1] - G) * SC;
          const dx = Math.abs((m.r2look[0] - (m.x ?? 0)) * sx - hx) + H * 0.3;
          const dy = m.r2look[1] - (m.y ?? 0) - hy;
          pitch = clamp(Math.atan2(dy, dx) / D2R, -28, 22);
        }
        // (On a front-three-quarter body only a little of a look up or down shows as a tip of the head (the
        // face is turned about a fifth of the way): the rest is the eyes' and the face's (rig2/face.js), so
        // the tip is kept small and never reads as leaning away.)
        if (m.r2look) pitch *= 0.4;
        const [hd, nk, ch] = lookShares(pitch * D2R, [0.6, 0.25, 0.15], [9 * D2R, 4 * D2R, 3 * D2R]).map((v) => v / D2R);
        st.r2gaze = m.r2look ? pitch / 0.4 : 0;
        res.head += hd;
        res.neckR += nk;
        res.chest += ch;
      }
      // ((Rig 2) Hands placed by target (section 5): `m.r2ik = { N: { w, at: [x, y], space }, F: ... }`, a
      // point in the world ('world'), on the chest ('chest': carried things ride the body) or in the rig's
      // own space; `w` eases FK to IK. Solved on the eased skeleton as the arms are placed (see ikArm), so a
      // pinned hand stays put however the body bobs.)
      {
        const want = m.r2ik ?? {};
        st.r2ik ??= { N: { w: 0 }, F: { w: 0 } };
        for (const k of ['N', 'F']) {
          const s0 = st.r2ik[k];
          const target = want[k];
          s0.w += ((target ? target.w ?? 1 : 0) - s0.w) * Math.min(1, (a.dt ?? 0) * 8);
          // ((Rig 2) let go: the elbow's side is chosen afresh next time)
          if (!target && s0.w < 0.002) s0.side = null;
          if (target) Object.assign(s0, { at: target.at, space: target.space ?? 'rig', bend: target.bend });
          s0.mx = m.x ?? 0;
          s0.my = m.y ?? 0;
          s0.sx = a.flip ? -1 : 1;
        }
      }
      // ((Rig 2) The ground (docs/rigging.md section 5): the hips lower to the lower planted foot (or, for a
      // centaur, to its legs' ground), so every foot still reaches its own ground; on flat ground, nothing.)
      if (a.r2g && m.pose !== 'bind') {
        if (horse) {
          // (its body pitches about the rider's hips to the line between its legs' ground: the hips drop to that
          // line where it passes under them)
          const fx0 = (horse.fore.top[0] - CX) * SC + res.x;
          const hx0 = (horse.hind.top[0] - CX) * SC + res.x;
          const u = (rel('hip')[0] + res.x - hx0) / (fx0 - hx0 || 1);
          res.lift -= a.r2g(hx0) + (a.r2g(fx0) - a.r2g(hx0)) * u;
        } else if (legs) res.lift -= groundDrop(res, a);
      }
      // ((Rig 2) The hips never ride higher than a planted foot lets its leg reach standing as drawn, so a planted
      // foot is never pulled up off the ground or along it (the walk's and the run's bounce rose a touch too high
      // over the planted foot); in the air between running steps they rise freely.)
      // ((control rigs, opt-in: a control rig holding the legs places them itself, a.r2ctrlW)
      if (legs && !horse && m.pose !== 'bind') res.lift -= legCap(res, a) * (1 - clamp(a.r2ctrlW ?? 0, 0, 1));
      // ((Rig 2) Balance (section 6, Cascadeur): standing, the centre of mass stays over the feet. A reach or a lean
      // that would carry it past the toes or the heels moves the hips back over them, eased, the planted feet staying
      // where they are; walking, flying, sitting down or while a foot is stepping, the move's own balance.)
      if (legs && !horse) {
        let fix = 0;
        const stepping = Object.values(st.r2feet ?? {}).some((s) => s.mode !== 'down');
        // (never inside a keyed move: every move keeps the balance it was made with)
        const bw = m.hp > 0 && !m.pose && !stepping && !mv ? (1 - (a.walkW ?? 0)) * (1 - smooth01(res.hop / (H * 0.03))) * (1 - smooth01((out.drop ?? 0) / 0.3)) * (1 - clamp(a.r2ctrlW ?? 0, 0, 1)) : 0;
        if (bw > 0.01) {
          const L2 = legsOf(res, a);
          let lo = Infinity;
          let hi = -Infinity;
          for (const k of ['N', 'F']) {
            if (L2[k].planted < 0.5) continue;
            lo = Math.min(lo, L2[k].ankle[0] + PIVOTS.heel[0]);
            hi = Math.max(hi, L2[k].ankle[0] + PIVOTS.ball[0]);
          }
          if (hi > lo) {
            const c = comOf(res, a)[0];
            const mg = (hi - lo) * 0.18;
            const want = clamp(c, lo + mg, hi - mg);
            fix = clamp(want - c, -H * 0.08, H * 0.08) * bw;
          }
        }
        st.r2bal = (st.r2bal ?? 0) + (fix - (st.r2bal ?? 0)) * Math.min(1, (a.dt ?? 0) * 8);
        res.x += st.r2bal;
        // (the hips' balance shift through the same spring the hips' place goes through, so the feet can leave it
        // out: a planted foot never moves for it)
        let [k0, c0] = [170, 15];
        const ws = a.walkW ?? 0;
        k0 += (500 - k0) * ws;
        c0 += (44 - c0) * ws;
        if (a.ph.strike > 0 || a.ph.antic > 0.8 || st.blActive) [k0, c0] = [Math.max(k0, 800), Math.max(c0, 44)];
        a.r2balS = spring(st, '_r2bal', st.r2bal, k0, c0, a.dt);
      }
      // ((Rig 2) the serpent's tail reaching for a point (m.r2tailAt, in the world), eased in and out)
      if (serpent) {
        st.r2tw = (st.r2tw ?? 0) + ((m.r2tailAt ? 1 : 0) - (st.r2tw ?? 0)) * Math.min(1, (a.dt ?? 0) * 6);
        if (m.r2tailAt) st.r2tAt = [(m.r2tailAt[0] - (m.x ?? 0)) * (a.flip ? -1 : 1), m.r2tailAt[1] - (m.y ?? 0)];
        a.r2tail = st.r2tw > 0.001 && st.r2tAt ? { at: st.r2tAt, w: smooth01(st.r2tw) } : null;
      }
      // ((Rig 2) a centaur's body pitching with the slope under its legs, the rider upright on it)
      if (horse) {
        const g = a.r2g;
        const fx0 = (horse.fore.top[0] - CX) * SC + res.x;
        const hx0 = (horse.hind.top[0] - CX) * SC + res.x;
        a.r2pitch = g ? Math.atan2(g(fx0) - g(hx0), fx0 - hx0) : 0;
      }
      // (A weapon never digs into the ground: where its tip would go under, it turns up just enough.)
      if (weaponNow && !(mv && mv.ground === false)) res.wa = aboveGround(res, weaponNow, isBow(weaponNow) && mv && inWindow(mv.drawn, mt));
      // (The weapon's angle kept within a turn of the last, so it never spins the long way round.)
      res.wa = st.blWa == null ? res.wa : res.wa + 360 * Math.round((st.blWa - res.wa) / 360);
      st.blWa = res.wa;
      // For the parts and effects: the move, its time, the weapon in hand.
      st.blActive = Boolean(mv);
      const shown = isBow(weaponNow) && mv && inWindow(mv.drawn, mt) ? 'bowDrawn' : weaponNow;
      a.blWeapon = weaponNow === 'ball' && mv?.ball && !inWindow(mv.ball, mt) ? null : shown;
      // ((Rig 2) `id`: when this play of it was released, so a jump arc knows one play from the next)
      a.blMove = mv ? { mv, t: mt, id: Math.round((a.now - mt) * 1000) } : null;
      return res;
    },
    // ((Rig 2) after the springs: a jump's body on its true arc (see jumpArc))
    exact: (S, m, a, st) => {
      jumpArc(S, m, a, st);
      // (and after the springs too: their lag never stretches a planted leg, so a heel never slides as it strikes)
      if (legs && !horse && m.pose !== 'bind') {
        const cap = legCap(S, a) * (1 - clamp(a.r2ctrlW ?? 0, 0, 1));
        if (cap > 0) {
          S.lift -= cap;
          if (st.lift) st.lift.x = S.lift;
        }
      }
    },
    // ((Rig 2) for the style options (rig2/style.js): its size, the fists and toes that smear, the limbs drawn as
    // ghosts, its own blows told as they land (above), and its bounds for an impact frame)
    styleSize: H,
    styleStrikes: true,
    styleBox: [-K.BW * 0.55, -K.BH * 0.98, K.BW * 0.55, K.BH * 0.08],
    styleLimbs: {
      armN: ['claN', 'armNu', 'armNf', 'handN'],
      armF: ['claF', 'armFu', 'armFf', 'handF'],
      ...(legs ? { legN: ['torso', 'thighN', 'shinN', 'footN'], legF: ['torso', 'thighF', 'shinF', 'footF'] } : {}),
    },
    styleTips: (matOf, a) => {
      const r = handR * SC * 1.3;
      const tips = {
        handN: { at: at(matOf('handN'), J.handN, 'wrN'), limb: 'armN', r },
        handF: { at: at(matOf('handF'), J.handF, 'wrF'), limb: 'armF', r },
      };
      if (legs) {
        tips.footN = { at: at(matOf('footN'), J.toeN, 'ankN'), limb: 'legN', r };
        tips.footF = { at: at(matOf('footF'), [J.ankF[0] + J.toeN[0] - J.ankN[0], J.ankF[1] + J.toeN[1] - J.ankN[1]], 'ankF'), limb: 'legF', r };
      }
      if (a.blWeapon && a.blWeapon !== 'ball') tips.weapon = { at: wpt(a, matOf, weapon(a.blWeapon).tip), limb: null, r: r * 0.8 };
      return tips;
    },
    // (a ghost of a limb: its skin drawn with the matrices it had a moment ago, filled, no outline, see-through)
    ghost: (ctx, a, M, limb, alpha) => {
      const keep = a.blMat;
      a.blMat = (p) => M[p] ?? keep(p);
      ctx.save();
      ctx.globalAlpha *= alpha;
      const k = limb.endsWith('N') ? 'N' : 'F';
      if (limb.startsWith('arm')) {
        skin.arm(ctx, a, 'fill', a.r2S, k);
        skin.hand(ctx, a, 'fill', a.r2S, k);
      } else {
        skin.leg(ctx, a, 'fill', a.r2S, k);
        skin.foot(ctx, a, 'fill', a.r2S, k);
      }
      ctx.restore();
      a.blMat = keep;
    },
    // (Each frame the bones are placed first, so the skin can follow them.)
    under: (ctx, m, a, S, matOf) => {
      a.blMat = matOf;
      a.r2S = S;
      if (horse) horseUnder(S, a, matOf);
      // ((Rig 2) the physics follows the live pose, even while limited animation holds the drawing)
      stepPhysics(m, a, a.r2matLive ?? matOf);
      // ((Rig 2) dev only: a test face or hairdo drawn on the rig by a dev page, its back layer here)
      if (m.r2draw) m.r2draw(ctx, { m, a, S, matOf, at, J, SC, layer: 'under' });
    },
    parts: skinPasses(dressParts([
      // The spine: the hips at the root (the legs hang from their sockets), the waist bending from
      // them at the navel, the chest from the waist at the ribs.
      K.layer('torso', { joint: true, pivot: 'hip', at: (S) => [rel('hip')[0] + S.x, rel('hip')[1] - S.lift - (S.hop ?? 0)], rot: (S) => rootAng(S) * D2R }),
      K.layer('waistB', { joint: true, parent: 'torso', pivot: 'navel', from: 'hip', rot: (S) => waistRel(S) * D2R }),
      K.layer('chest', { joint: true, parent: 'waistB', pivot: 'ribs', rot: (S) => chestRel(S) * D2R }),
      // (Wings from the shoulder blades, behind everything; the far one lifts turning one way, the
      // near the other.)
      ...(wings
        ? [
            K.layer('wingF', { parent: 'chest', pivot: 'wingF', rot: (S) => S.wing * D2R, soft: { ...SOFT.FLAP, max: 10, gain: 0.3 } }),
            K.layer('wingN', { parent: 'chest', pivot: 'wingN', rot: (S) => -S.wing * D2R, soft: { ...SOFT.FLAP, max: 10, gain: 0.3 } }),
          ]
        : []),
      // ((Rig 2) the tail swings on the physics clock, from the body's real motion; see stepPhysics)
      ...(tail ? [K.layer('tail', { parent: 'torso', pivot: 'tail', from: 'hip', rot: (S, a) => a.mo?.rig?.r2ph?.tail ?? 0 })] : []),
      // The collarbones, from the top of the breastbone: each lifts (`shrug`) and slides forward
      // (`reach`) its shoulder; the neck from the breastbone too.
      K.layer('claF', { joint: true, parent: 'chest', pivot: 'stern', from: 'ribs', at: (S) => [rel('stern', 'ribs')[0] + (S.reachF ?? 0), rel('stern', 'ribs')[1]], rot: (S) => (S.shrugF ?? 0) * D2R }),
      K.layer('claN', { joint: true, parent: 'chest', pivot: 'stern', from: 'ribs', at: (S) => [rel('stern', 'ribs')[0] + (S.reachN ?? 0), rel('stern', 'ribs')[1]], rot: (S) => -(S.shrugN ?? 0) * D2R }),
      K.layer('neckB', { joint: true, parent: 'chest', pivot: 'stern', from: 'ribs', rot: (S) => (S.neckR ?? 0) * D2R }),
      // The far arm (behind the body), on its collarbone (its angle kept as the arm's own).
      K.layer('armFu', { joint: true, parent: 'claF', pivot: 'shF', from: 'stern', rot: (S, a) => armTurn('F', 'u', (S.shF - (S.shrugF ?? 0)) * D2R + HG.Fu, S, a) }),
      K.layer('armFf', { joint: true, parent: 'armFu', pivot: 'elF', rot: (S, a) => armTurn('F', 'f', S.elF * D2R + HG.Ff, S, a) }),
      K.layer('handF', { joint: true, parent: 'armFf', pivot: 'wrF', rot: (S, a) => armTurn('F', 'h', (S.hwF ?? 0) * D2R + HG.Fh, S, a) }),
      live('armF', (ctx, a, mode, S) => skin.arm(ctx, a, mode, S, 'F')),
      live('handFskin', (ctx, a, mode, S) => skin.hand(ctx, a, mode, S, 'F')),
      // The legs, far then near, running up into the hips.
      ...(legs
        ? [
            // ((Rig 2) the legs on the ground with a real foot roll: see legsOf)
            ...LEG_PARTS,
            live('legF', (ctx, a, mode, S) => skin.leg(ctx, a, mode, S, 'F')),
            live('footFskin', (ctx, a, mode, S) => skin.foot(ctx, a, mode, S, 'F')),
            live('legN', (ctx, a, mode, S) => skin.leg(ctx, a, mode, S, 'N')),
            live('footNskin', (ctx, a, mode, S) => skin.foot(ctx, a, mode, S, 'N')),
          ]
        : []),
      // (The serpent's tail, from the tip forward, each piece over the joint of the one behind it;
      // its body piece leans with the hips about where it meets the ground. Listed before the pieces
      // they hang from, so each names its parent's joint itself.)
      ...(serpent
        ? [
            K.layer('tailC', { parent: 'tailB', pivot: 'serp2', from: 'serp1', rot: (S, a) => segs(S, a)[2] }),
            K.layer('tailB', { parent: 'tailA', pivot: 'serp1', from: 'serp0', rot: (S, a) => segs(S, a)[1] }),
            K.layer('tailA', { pivot: 'serp0', rot: (S, a) => segs(S, a)[0] }),
            K.layer('lower', { pivot: 'serp0', rot: (S) => Math.asin(clamp(S.x / hgt, -0.4, 0.4)) }),
          ]
        : []),
      // (The spirit's wisp hangs from its hips and trails, curling on its own.)
      ...(spirit ? [K.layer('lower', { parent: 'torso', pivot: 'lower', from: 'hip', rot: (S, a) => S.wisp * D2R + wispClear(S, a), soft: { ...SOFT.CLOTH, max: 12 } })] : []),
      // (A centaur's barrel, level under the rider's lean, pitching up to rear; its far legs and
      // its tail behind the body.)
      ...(horse
        ? [
            K.layer('barrel', { joint: true, parent: 'torso', pivot: 'hip', rot: (S, a) => (-rootAng(S) - (S.pitch ?? 0)) * D2R + (a.r2pitch ?? 0) }),
            live('hindF', (ctx, a, mode, S) => skin.horseLeg(ctx, a, mode, S, 'hindF')),
            live('foreF', (ctx, a, mode, S) => skin.horseLeg(ctx, a, mode, S, 'foreF')),
            live('horseTail', (ctx, a, mode, S) => skin.horseTail(ctx, a, mode, S)),
          ]
        : []),
      // The body, one smooth shape over the three bones; the neck up into the head.
      live('torsoSkin', (ctx, a, mode, S) => skin.torso(ctx, a, mode, S)),
      // (The barrel over the rider's hips, so the body rises out of it; the near legs in front.)
      ...(horse
        ? [
            live('barrelSkin', (ctx, a, mode, S) => skin.horseBarrel(ctx, a, mode, S)),
            live('hindN', (ctx, a, mode, S) => skin.horseLeg(ctx, a, mode, S, 'hindN')),
            live('foreN', (ctx, a, mode, S) => skin.horseLeg(ctx, a, mode, S, 'foreN')),
          ]
        : []),
      live('neckSkin', (ctx, a, mode, S) => skin.neck(ctx, a, mode, S)),
      // ((Rig 2) round ears, behind the head, each on its own physics from its root inside the head)
      ...(groups.earF
        ? [
            K.layer('earF', { parent: 'head', pivot: 'earF', from: 'neck', rot: (S, a) => a.mo?.rig?.r2ph?.earF ?? 0 }),
            K.layer('earN', { parent: 'head', pivot: 'earN', from: 'neck', rot: (S, a) => a.mo?.rig?.r2ph?.earN ?? 0 }),
          ]
        : []),
      // ((Rig 2) the head turns about the skull's base: its pivot stays named 'neck' for the skin, and its
      // place moves by just what keeps the skull's base still as it turns)
      K.layer('head', { parent: 'neckB', pivot: 'neck', from: 'stern', at: (S) => headAt(S), rot: (S) => S.head * D2R }),
      // The near arm (in front) on its collarbone, the weapon in its hand under the fingers.
      K.layer('armNu', { joint: true, parent: 'claN', pivot: 'shN', from: 'stern', rot: (S, a) => armTurn('N', 'u', (S.shN + (S.shrugN ?? 0)) * D2R + HG.Nu, S, a) }),
      K.layer('armNf', { joint: true, parent: 'armNu', pivot: 'elN', rot: (S, a) => armTurn('N', 'f', S.elN * D2R + HG.Nf, S, a) }),
      live('armN', (ctx, a, mode, S) => skin.arm(ctx, a, mode, S, 'N')),
      {
        name: 'weapon',
        parent: 'armNf',
        when: (a) => Boolean(a.blWeapon),
        s: (a, S, bare) => weaponSprite(`${kind}|${a.blWeapon}`, weapon(a.blWeapon), SC, bare),
        pivot: (a) => inSprite(weapon(a.blWeapon ?? 'sword'), [0, 0], SC),
        at: () => handAt,
        rot: (S, a) => (S.wa - chestAng(S) - S.shN - S.elN + (ALONG.has(a.blWeapon) ? 0 : 90)) * D2R - HG.Nu - HG.Nf,
      },
      K.layer('handN', { joint: true, parent: 'armNf', pivot: 'wrN', rot: (S, a) => armTurn('N', 'h', (S.hwN ?? 0) * D2R + HG.Nh, S, a) }),
      live('handNskin', (ctx, a, mode, S) => skin.hand(ctx, a, mode, S, 'N')),
      // ((control rigs, opt-in) the finger bones, drawn by nothing here)
      ...(opts.fingers ? fingerParts() : []),
    ])),
    fx: (ctx, m, a, S, matOf) => {
      drawFx(ctx, m, a, S, matOf);
      if (m.r2draw) m.r2draw(ctx, { m, a, S, matOf, at, J, SC, layer: 'over' });
      // ((Rig 2) dev only: the bones, joints and physics roots drawn over the body, to check the rig)
      if (m.r2show) showRig(ctx, a, matOf);
    },
  });

  // ---------- Effects ----------
  // A point of a part's drawing (kid-box units), where it is now in the rig's space.
  const at = (M, [x, y], pivot) => {
    const lx = (x - J[pivot][0]) * SC;
    const ly = (y - J[pivot][1]) * SC;
    return [M[0] * lx + M[2] * ly + M[4], M[1] * lx + M[3] * ly + M[5]];
  };
  // ((Rig 2) The physics (docs/rigging.md section 11): the tail and round ears as pendulums on the fixed clock
  // (rig2/sway.js), fed the body's real motion through the world (its walk, its jumps, a knockback, a turn),
  // so they lag, swing and settle; their swing is laid on their bones the next frame. The tail is loose and
  // hangs back toward its rest way when the body tips; the ears are stiff and only flop a little. A
  // creature turning round mirrors the world, so the swing is mirrored back into the rig's own space.)
  const PH = {};
  if (tail && J.tailTip) PH.tail = { segs: [dist('tail', 'tailTip')], strength: 70, damping: 8, inertia: 1, hang: 25, limit: 0.55, wind: 0.4 };
  if (groups.earF) for (const k of ['F', 'N']) PH[`ear${k}`] = { segs: [dist(`ear${k}`, `ear${k}Tip`)], strength: 300, damping: 15, inertia: 0.45, limit: 0.2, wind: 0.15 };
  const restAng = (p, q) => Math.atan2(J[q][1] - J[p][1], J[q][0] - J[p][0]);
  function stepPhysics(m, a, matOf) {
    if (!Object.keys(PH).length || !a.mo) return;
    const st = (a.mo.rig ??= {});
    st.r2sw ??= makeSway(PH);
    const sx = a.flip ? -1 : 1;
    const world = ([x, y]) => [(m.x ?? 0) + sx * x, (m.y ?? 0) + y];
    const wAng = (ang) => (sx > 0 ? ang : Math.PI - ang);
    const frame = { wind: m.r2wind ?? 0 };
    // (a loose part's root and its drawn angle before its own swing: its parent's bone carries it)
    const chain = (name, parent, pivot, hangRest) => {
      const M = matOf(parent);
      if (!M) return;
      const A = at(M, J[name], pivot);
      const B = at(M, J[`${name}Tip`], pivot);
      const ang = Math.atan2(B[1] - A[1], B[0] - A[0]);
      frame[name] = { root: world(A), pose: [wAng(ang)], hold: [wAng(hangRest ? restAng(name, `${name}Tip`) : ang)] };
    };
    if (PH.tail) chain('tail', 'torso', 'hip', true);
    if (PH.earF) {
      chain('earF', 'head', 'neck', false);
      chain('earN', 'head', 'neck', false);
    }
    st.r2sw.step(a.dt ?? 1 / 60, frame);
    st.r2ph = {};
    for (const name of Object.keys(PH)) st.r2ph[name] = sx * (st.r2sw.out(name)?.[0] ?? 0);
  }
  // ((Rig 2) dev only) The rig drawn over the body, to check it on the T-pose (docs/rigging.md section 3):
  // each bone a line from one joint to the next (part, its pivot joint, from, to), the joints as rings, the
  // head's turning point (the skull's base) as a cross, the physics in teal: each loose part's root and the
  // circles nothing loose may pass through (the head, the chest).
  const BONES = [
    ['torso', 'hip', 'hip', 'navel'], ['waistB', 'navel', 'navel', 'ribs'], ['chest', 'ribs', 'ribs', 'stern'],
    ['claN', 'stern', 'stern', 'shN'], ['claF', 'stern', 'stern', 'shF'], ['neckB', 'stern', 'stern', 'neck'],
    ['head', 'neck', 'skull', 'crown'],
    ['armFu', 'shF', 'shF', 'elF'], ['armFf', 'elF', 'elF', 'wrF'], ['handF', 'wrF', 'wrF', 'handF'],
    ['armNu', 'shN', 'shN', 'elN'], ['armNf', 'elN', 'elN', 'wrN'], ['handN', 'wrN', 'wrN', 'handN'],
    ['thighF', 'hipF', 'hipF', 'kneeF'], ['shinF', 'kneeF', 'kneeF', 'ankF'],
    ['thighN', 'hipN', 'hipN', 'kneeN'], ['shinN', 'kneeN', 'kneeN', 'ankN'], ['footN', 'ankN', 'ankN', 'toeN'],
  ];
  function showRig(ctx, a, matOf) {
    const z = 0.55;
    const pt = (part, pivot, p) => {
      const M = matOf(part);
      return M && J[p] ? at(M, J[p], pivot) : null;
    };
    ctx.save();
    ctx.globalAlpha = 1;
    ctx.lineCap = 'round';
    ctx.setLineDash([]);
    const ring = (p, r, fill, line) => {
      ctx.beginPath();
      ctx.arc(p[0], p[1], r, 0, TAU);
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.lineWidth = z * 0.6;
      ctx.strokeStyle = line;
      ctx.stroke();
    };
    // (the physics: the circles first, under the bones)
    const hc = pt('head', 'neck', 'crown');
    const hn = pt('head', 'neck', 'neck');
    if (hc && hn) {
      const c = [(hc[0] + hn[0]) / 2, (hc[1] + hn[1]) / 2];
      ctx.setLineDash([z * 2, z * 2]);
      ctx.lineWidth = z * 0.7;
      ctx.strokeStyle = '#13a89e';
      ctx.beginPath();
      ctx.arc(c[0], c[1], Math.hypot(hc[0] - hn[0], hc[1] - hn[1]) * 0.52, 0, TAU);
      ctx.stroke();
      const cr = pt('chest', 'ribs', 'ribs');
      const cs = pt('chest', 'ribs', 'stern');
      if (cr && cs) {
        ctx.beginPath();
        ctx.arc((cr[0] + cs[0]) / 2, (cr[1] + cs[1]) / 2, Math.abs((J.shN[0] - J.shF[0]) * SC) * 0.42, 0, TAU);
        ctx.stroke();
      }
      ctx.setLineDash([]);
    }
    // (each loose part: a teal line from its root to its tip, as it hangs now, the root a teal ring)
    for (const [name, part, pivot] of [['tail', 'tail', 'tail'], ['earF', 'earF', 'earF'], ['earN', 'earN', 'earN']]) {
      if (!PH[name]) continue;
      const r0 = pt(part, pivot, name);
      const r1 = pt(part, pivot, `${name}Tip`);
      if (!r0 || !r1) continue;
      ctx.strokeStyle = '#13a89e';
      ctx.lineWidth = z * 1.1;
      ctx.beginPath();
      ctx.moveTo(r0[0], r0[1]);
      ctx.lineTo(r1[0], r1[1]);
      ctx.stroke();
      ring(r0, z * 1.4, '#bff3ec', '#0b6e66');
      ring(r1, z * 0.7, '#13a89e', '#0b6e66');
    }
    for (const [part, pivot, p0, p1] of BONES) {
      let A;
      let B;
      try {
        A = pt(part, pivot, p0);
        B = pt(part, pivot, p1);
      } catch {
        continue;
      }
      if (!A || !B) continue;
      ctx.strokeStyle = '#ff4f8b';
      ctx.lineWidth = z * 1.1;
      ctx.beginPath();
      ctx.moveTo(A[0], A[1]);
      ctx.lineTo(B[0], B[1]);
      ctx.stroke();
      ring(A, z * 1.15, '#ffffff', '#7a2a55');
    }
    const sk = pt('head', 'neck', 'skull');
    if (sk) {
      ctx.strokeStyle = '#ff8c1a';
      ctx.lineWidth = z * 0.9;
      ctx.beginPath();
      ctx.moveTo(sk[0] - z * 2.2, sk[1]);
      ctx.lineTo(sk[0] + z * 2.2, sk[1]);
      ctx.moveTo(sk[0], sk[1] - z * 2.2);
      ctx.lineTo(sk[0], sk[1] + z * 2.2);
      ctx.stroke();
    }
    ctx.restore();
  }
  const wpt = (a, matOf, pt, w = weapon(a.blWeapon ?? 'sword')) => {
    const M = matOf('weapon');
    const [px, py] = inSprite(w, [0, 0], SC);
    const [sx, sy] = inSprite(w, pt, SC);
    return [M[0] * (sx - px) + M[2] * (sy - py) + M[4], M[1] * (sx - px) + M[3] * (sy - py) + M[5]];
  };
  // Where a trail, a sparkle or a puff comes from: [the point, a second point back along it].
  const source = (src, a, matOf) => {
    const w = a.blWeapon ? weapon(a.blWeapon) : null;
    if ((src === 'weapon' || src === 'tip') && w) return [wpt(a, matOf, w.tip), wpt(a, matOf, w.mid)];
    if (src === 'foot' && legs) {
      const M = matOf('footN');
      return [at(M, J.toeN, 'ankN'), at(M, J.ankN, 'ankN')];
    }
    if (src === 'tail' && serpent) {
      const M = matOf('tailC');
      return [at(M, J.tailTip, 'serp2'), at(M, J.serp2, 'serp2')];
    }
    if (src === 'wisp' && spirit) {
      const M = matOf('lower');
      return [at(M, J.wispTip, 'lower'), at(M, J.lower, 'lower')];
    }
    const M = matOf('handN');
    return [at(M, J.handN, 'wrN'), at(M, J.wrN, 'wrN')];
  };
  const star = (ctx, x, y, s, rot, fill) => {
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const rr = i % 2 ? s * 0.32 : s;
      const an = rot + (i * Math.PI) / 4;
      ctx.lineTo(x + Math.cos(an) * rr, y + Math.sin(an) * rr);
    }
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
  };
  const puff = (ctx, x, y, rr, alpha) => {
    ctx.globalAlpha = alpha;
    ctx.fillStyle = '#f3eefa';
    ctx.strokeStyle = '#d6cbe6';
    ctx.lineWidth = Math.max(0.4, rr * 0.12);
    ctx.beginPath();
    ctx.arc(x, y, rr, 0, TAU);
    ctx.fill();
    ctx.stroke();
  };
  const glowBall = (ctx, x, y, rr) => {
    const gr = ctx.createRadialGradient(x, y, 0, x, y, rr);
    gr.addColorStop(0, 'rgba(255,255,255,0.95)');
    gr.addColorStop(0.45, 'rgba(226,206,255,0.75)');
    gr.addColorStop(1, 'rgba(200,170,255,0)');
    ctx.fillStyle = gr;
    ctx.beginPath();
    ctx.arc(x, y, rr, 0, TAU);
    ctx.fill();
  };
  // A sprite drawn about a point of it, turned.
  const stamp = (ctx, s, px, py, x, y, rot, alpha) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    blit(ctx, s, -px, -py, { alpha });
    ctx.restore();
  };

  function drawFx(ctx, m, a, S, matOf) {
    const st = a.mo.rig;
    const mv = a.blMove?.mv;
    const t = a.blMove?.t ?? 0;
    // A swing's trail: the path its edge (or fist, foot, tail, wisp) swept these last moments.
    const TR = 0.14;
    const trail = (st.blTrail ??= []);
    const win = mv?.trail?.find((w) => t >= w[0] && t <= w[1]);
    if (win) {
      const [p0, p1] = source(win[2], a, matOf);
      // (A weapon's swing is drawn round the shoulder it turns from, so it curves as the swing does.)
      const Ms = matOf('armNu');
      trail.push({ at: a.now, p0, p1, kind: win[2], c: [Ms[4], Ms[5]] });
      if (trail.length > 30) trail.shift();
    }
    while (trail.length && (a.now - trail[0].at > TR || a.now < trail[0].at)) trail.shift();
    if (trail.length > 1) {
      ctx.save();
      for (let i = 1; i < trail.length; i++) {
        const A = trail[i - 1];
        const Bq = trail[i];
        const k = 1 - (a.now - A.at) / TR;
        if (k <= 0 || A.kind !== Bq.kind) continue;
        if (A.kind === 'weapon') {
          // A crescent between the paths of the tip and the middle of the blade, swept round the
          // shoulder from one moment to the next (a fast swing covers a wide arc in a frame), the
          // tip's edge lit.
          const [cx0, cy0] = Bq.c;
          const pol = ([x, y]) => [Math.atan2(y - cy0, x - cx0), Math.hypot(x - cx0, y - cy0)];
          const [a0, r0] = pol(A.p0);
          let [a1, r1] = pol(Bq.p0);
          const [b0, q0] = pol(A.p1);
          let [b1, q1] = pol(Bq.p1);
          a1 = a0 + Math.atan2(Math.sin(a1 - a0), Math.cos(a1 - a0));
          b1 = b0 + Math.atan2(Math.sin(b1 - b0), Math.cos(b1 - b0));
          const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) / 0.12));
          const outer = [];
          const inner = [];
          for (let j = 0; j <= n; j++) {
            const u = j / n;
            const ao = a0 + (a1 - a0) * u;
            const ro = r0 + (r1 - r0) * u;
            const ai = b0 + (b1 - b0) * u;
            const ri = q0 + (q1 - q0) * u;
            outer.push([cx0 + Math.cos(ao) * ro, cy0 + Math.sin(ao) * ro]);
            inner.push([cx0 + Math.cos(ai) * ri, cy0 + Math.sin(ai) * ri]);
          }
          const k1 = 1 - (a.now - Bq.at) / TR;
          ctx.globalAlpha = 0.5 * (k + k1) * 0.5;
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          outer.forEach(([x, y], j) => (j ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
          for (let j = inner.length - 1; j >= 0; j--) ctx.lineTo(inner[j][0], inner[j][1]);
          ctx.closePath();
          ctx.fill();
          ctx.globalAlpha = 0.9 * (k + k1) * 0.5;
          ctx.strokeStyle = '#efe6ff';
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          ctx.lineWidth = Math.max(0.5, H * 0.016);
          ctx.beginPath();
          outer.forEach(([x, y], j) => (j ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
          ctx.stroke();
        } else {
          ctx.globalAlpha = 0.55 * k;
          ctx.strokeStyle = '#ffffff';
          ctx.lineCap = 'round';
          ctx.lineWidth = Math.max(0.6, H * 0.07 * k);
          ctx.beginPath();
          ctx.moveTo(A.p0[0], A.p0[1]);
          ctx.lineTo(Bq.p0[0], Bq.p0[1]);
          ctx.stroke();
        }
      }
      ctx.restore();
    }
    if (!mv) {
      st.blShot = null;
      st.blThrow = null;
      return;
    }
    ctx.save();
    // Magic gathering: a soft glow at the staff's crystal (or at the hands), pulsing, with sparkles
    // circling in.
    if (mv.glow && inWindow(mv.glow, t)) {
      const k = Math.max(0, Math.min(1, (t - mv.glow[0]) / 0.15, (mv.glow[1] - t) / 0.1));
      const [[gx0, gy]] = source(mv.glow[2] === 'tip' ? 'tip' : 'fist', a, matOf);
      const gx = gx0 + (mv.glow[2] === 'hand' ? H * 0.05 : 0);
      const rr = H * 0.11 * (1 + 0.12 * Math.sin(a.now * 24));
      ctx.globalAlpha = k;
      glowBall(ctx, gx, gy, rr);
      for (let i = 0; i < 3; i++) {
        const an = a.now * 5 + (i * TAU) / 3;
        const d = rr * (1.5 - ((a.now * 1.5 + i / 3) % 1) * 0.9);
        star(ctx, gx + Math.cos(an) * d, gy + Math.sin(an) * d, H * 0.024, an, '#fff6c8');
      }
    }
    // A spell going off: a flash and a ring of sparkles opening out, and an orb of light flying on.
    if (mv.burst) {
      const bp = since([mv.burst[0]], t, 0.4);
      const op = since([mv.burst[0]], t, 0.45);
      if (op >= 0 && !st.blOrb) st.blOrb = source(mv.burst[1] === 'tip' ? 'tip' : 'fist', a, matOf)[0];
      if (op < 0) st.blOrb = null;
      if (bp >= 0 && st.blOrb) {
        const [bx, by] = st.blOrb;
        const e = 1 - (1 - bp) ** 3;
        ctx.globalAlpha = 1 - bp;
        glowBall(ctx, bx, by, H * 0.14 * (1 - bp * 0.5));
        for (let i = 0; i < 8; i++) {
          const an = (i * TAU) / 8 + 0.3;
          star(ctx, bx + Math.cos(an) * H * 0.24 * e, by + Math.sin(an) * H * 0.24 * e, H * 0.04 * (1 - bp * 0.5), an, i % 2 ? '#e8d8ff' : '#fff2b8');
        }
      }
      if (op >= 0 && st.blOrb && mv !== MOVES.palm) {
        const [bx, by] = st.blOrb;
        const ox = bx + H * 2.4 * op;
        ctx.globalAlpha = Math.min(1, (1 - op) * 3);
        glowBall(ctx, ox, by, H * 0.1);
        for (let i = 1; i < 4; i++) star(ctx, ox - i * H * 0.08, by + Math.sin(a.now * 30 + i) * H * 0.02, H * 0.028 * (1 - i * 0.2), a.now * 8 + i, '#fff6c8');
      }
    }
    // Hit sparkles: a four-point star and a few little ones flying out.
    for (const s0 of mv.spark ?? []) {
      const sp = since([s0], t, 0.22);
      if (sp < 0) continue;
      const src = mv.sparkAt ?? mv.trail?.find((w) => s0 >= w[0] - 0.02 && s0 <= w[1] + 0.02)?.[2] ?? (a.blWeapon ? 'weapon' : 'fist');
      const [[sx, sy]] = source(src, a, matOf);
      const e = 1 - (1 - sp) ** 3;
      ctx.globalAlpha = 1 - sp;
      star(ctx, sx, sy, H * 0.1 * (0.5 + 0.7 * e), sp * 0.8, '#ffffff');
      star(ctx, sx, sy, H * 0.05 * (0.5 + 0.7 * e), sp * 0.8 + 0.4, '#fff2a8');
      for (let i = 0; i < 4; i++) {
        const an = (i * TAU) / 4 + 0.6;
        star(ctx, sx + Math.cos(an) * H * 0.14 * e, sy + Math.sin(an) * H * 0.14 * e, H * 0.025, an, i % 2 ? '#ffc8de' : '#fff6c8');
      }
    }
    // A gun's muzzle flash and a puff of smoke.
    const held = a.blWeapon ? weapon(a.blWeapon) : null;
    for (const f0 of mv.flash ?? []) {
      const fp = since([f0], t, 0.08);
      const sm = since([f0], t, 0.5);
      if (sm < 0 || !held?.muzzle) continue;
      const [mx, my] = wpt(a, matOf, held.muzzle);
      const [qx, qy] = wpt(a, matOf, [held.muzzle[0], held.muzzle[1] + 1]);
      const dl = Math.hypot(qx - mx, qy - my) || 1;
      const ux = (qx - mx) / dl;
      const uy = (qy - my) / dl;
      if (fp >= 0) {
        const L = H * 0.17 * (1 - fp * 0.6);
        ctx.globalAlpha = 1 - fp;
        ctx.fillStyle = '#fff3b0';
        ctx.beginPath();
        ctx.moveTo(mx - uy * L * 0.35, my + ux * L * 0.35);
        ctx.lineTo(mx + ux * L, my + uy * L);
        ctx.lineTo(mx + uy * L * 0.35, my - ux * L * 0.35);
        ctx.closePath();
        ctx.fill();
        star(ctx, mx + ux * L * 0.25, my + uy * L * 0.25, L * 0.45, fp, '#ffffff');
      }
      puff(ctx, mx + ux * H * 0.04 + H * 0.03 * sm, my - H * 0.12 * sm, H * 0.035 * (0.6 + sm), 0.5 * (1 - sm));
    }
    // The shot leaving: an arrow flying on, or a bullet's streak; where from and which way fixed at
    // the moment it left.
    for (const s0 of mv.shot ?? []) {
      const bowShot = isBow(a.blWeapon);
      const sp = since([s0], t, bowShot ? 0.42 : 0.14);
      const id = `${s0}`;
      if (sp < 0) {
        if (st.blShot?.id === id) st.blShot = null;
        continue;
      }
      if (st.blShot?.id !== id) {
        const from = bowShot ? wpt(a, matOf, [0, 0]) : wpt(a, matOf, held?.muzzle ?? held?.tip ?? [0, 0]);
        const M = matOf('armNf');
        const dl = Math.hypot(M[2], M[3]) || 1;
        st.blShot = { id, from, dir: [M[2] / dl, M[3] / dl] };
      }
      const { from, dir } = st.blShot;
      if (bowShot) {
        const d = H * 2.6 * sp;
        const ar = weapon('arrow');
        const [px, py] = inSprite(ar, [0, 0], SC);
        stamp(ctx, weaponSprite(`${kind}|arrow`, ar, SC, false), px, py, from[0] + dir[0] * d, from[1] + dir[1] * d, Math.atan2(dir[1], dir[0]) - Math.PI / 2, Math.min(1, (1 - sp) * 4));
      } else {
        const d = H * 3.2 * sp;
        const tl = H * 0.35;
        ctx.globalAlpha = 1 - sp * 0.6;
        ctx.strokeStyle = '#fff6cc';
        ctx.lineCap = 'round';
        ctx.lineWidth = Math.max(0.6, H * 0.024);
        ctx.beginPath();
        ctx.moveTo(from[0] + dir[0] * Math.max(0, d - tl), from[1] + dir[1] * Math.max(0, d - tl));
        ctx.lineTo(from[0] + dir[0] * d, from[1] + dir[1] * d);
        ctx.stroke();
      }
    }
    // The thrown ball, in an arc ahead, spinning.
    for (const s0 of mv.throwAt ?? []) {
      const sp = since([s0], t, 0.5);
      if (sp < 0) {
        st.blThrow = null;
        continue;
      }
      st.blThrow ??= source('fist', a, matOf)[0];
      const from = st.blThrow;
      const bw = weapon('ball');
      const [px, py] = inSprite(bw, bw.tip, SC);
      stamp(ctx, weaponSprite(`${kind}|ball`, bw, SC, false), px, py, from[0] + H * 2.2 * sp, from[1] - H * 0.3 * Math.sin(Math.PI * sp) + H * 0.25 * sp * sp, sp * 9, Math.min(1, (1 - sp) * 4));
    }
    // Dust where something lands: soft round puffs rolling out along the ground.
    for (const [d0, where] of mv.dust ?? []) {
      const dp = since([d0], t, 0.45);
      if (dp < 0) continue;
      let gx = S.x * 0.5;
      if (where === 'tip' && held) gx = wpt(a, matOf, held.tip)[0];
      else if (where === 'foot' || where === 'tail') gx = source(where, a, matOf)[0][0];
      else if (where === 'hips') gx = S.x;
      else if (where === 'front' && a.blHorse) gx = (a.blHorse.legs.foreN.P[0] + a.blHorse.legs.foreF.P[0]) / 2;
      const e = 1 - (1 - dp) ** 2;
      for (const s2 of [-1, 1]) {
        for (let i = 0; i < 2; i++) {
          const rr = H * (0.05 - i * 0.012) * (0.6 + e * 0.8);
          puff(ctx, gx + s2 * H * (0.06 + i * 0.07) * (0.4 + e), -rr * 0.7 - H * 0.02 * e, rr, 0.75 * (1 - dp));
        }
      }
    }
    // Speed lines behind a dash.
    if (mv.lines && inWindow(mv.lines, t)) {
      const k = Math.max(0, Math.min(1, (t - mv.lines[0]) / 0.05, (mv.lines[1] - t) / 0.1));
      ctx.globalAlpha = 0.75 * k;
      ctx.strokeStyle = '#ffffff';
      ctx.lineCap = 'round';
      ctx.lineWidth = Math.max(0.5, H * 0.02);
      for (let i = 0; i < 4; i++) {
        const y = -H * (0.22 + i * 0.17);
        const x0 = S.x - H * (0.24 + ((t * 3 + i * 0.37) % 1) * 0.25);
        ctx.beginPath();
        ctx.moveTo(x0, y);
        ctx.lineTo(x0 - H * (0.22 + (i % 2) * 0.1), y);
        ctx.stroke();
      }
    }
    // A gust from the wings: arcs of wind rolling ahead.
    for (const g0 of mv.gust ?? []) {
      const gp = since([g0], t, 0.45);
      if (gp < 0) continue;
      ctx.globalAlpha = 0.8 * (1 - gp);
      ctx.strokeStyle = '#ffffff';
      ctx.lineCap = 'round';
      ctx.lineWidth = Math.max(0.5, H * 0.022);
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.arc(S.x + H * (0.3 + gp * 0.9 + i * 0.08), -H * (0.35 + (i - 1) * 0.2), H * 0.12, -0.9, 0.9);
        ctx.stroke();
      }
    }
    ctx.restore();
  }
  // ((Rig 2) `info`: its joints and measures, for the checks (tests/rig2-posture.test.js) and dev pages)
  const info = { J, SC, spec, H, leg, pivots: SOLE, headMid, handR: handR * SC, legs, spirit, serpent, horse: Boolean(horse), hLF };
  // ((Rig 2, control rigs) what the studio's control rig reads (tools/studio/core/ctrlbiped.js): the arms' hang from
  // the T-pose, the legs' bone lengths, the kid box's ground point, the fingers' layout, the face's guides)
  info.ctrl = { kind, hang: HG, CX, G, LT, LS, fingers: FINGERS, fingerNames: FINGER_NAMES, face: faceGuides(), wings, tail, legs: legs && !horse };
  // (a taur's horse legs: each hoof's rest place and its cannon's slant, for the control rig's hoof boxes)
  if (horse) info.ctrl.hooves = Object.fromEntries(Object.entries(QL).map(([k, L]) => [k, { x: (L.rest[3][0] - CX) * SC, y: -horse.hoof.up * SC, a3: L.a3, hind: L.hind }]));
  return { rig, still: K.still, stride, speed: walkSpeed, h: Math.round(K.BH * 0.86), w: Math.round(K.BW * 0.5), H, info };
}

// Each base as an art entry (for a dev page to put in render/mobs ARTS) and a stand-in monster
// that uses it.
export const BLANK_ARTS = {};
export const BLANK_DEFS = {};
for (const kind of BLANK_KINDS) {
  const r = blankRig(kind);
  BLANK_ARTS[`blank_${kind}`] = { pad: 10, walk: 8, idle: 8, attack: 5, stride: r.stride, atkMs: [110, 180, 340, 240], draw: r.still, rig: r.rig, r2: r.info };
  BLANK_DEFS[kind] = { id: `blank_${kind}`, name: `Blank ${kind}`, art: `blank_${kind}`, w: r.w, h: r.h, speed: r.speed, hp: 100, fight: { windup: 0.5 }, bodyH: r.H };
}
// (The animal bases, blankbeast.js, alongside.)
Object.assign(BLANK_ARTS, BEAST_ARTS);
Object.assign(BLANK_DEFS, BEAST_DEFS);
Object.assign(BLANK_ARTS, CAT_ARTS);
Object.assign(BLANK_DEFS, CAT_DEFS);
Object.assign(BLANK_ARTS, BUNNY_ARTS);
Object.assign(BLANK_DEFS, BUNNY_DEFS);
Object.assign(BLANK_ARTS, BIRD_ARTS);
Object.assign(BLANK_DEFS, BIRD_DEFS);
Object.assign(BLANK_ARTS, RODENT_ARTS);
Object.assign(BLANK_DEFS, RODENT_DEFS);
// (the 2026-11-25 bases, each built from scratch for its own creature: hoofed, tentacle, fish, crab,
// shell crawler, veggie critter, round bug)
Object.assign(BLANK_ARTS, HOOF_ARTS);
Object.assign(BLANK_DEFS, HOOF_DEFS);
Object.assign(BLANK_ARTS, TENTACLE_ARTS);
Object.assign(BLANK_DEFS, TENTACLE_DEFS);
Object.assign(BLANK_ARTS, FISH_ARTS);
Object.assign(BLANK_DEFS, FISH_DEFS);
Object.assign(BLANK_ARTS, CRAB_ARTS);
Object.assign(BLANK_DEFS, CRAB_DEFS);
Object.assign(BLANK_ARTS, SHELL_ARTS);
Object.assign(BLANK_DEFS, SHELL_DEFS);
Object.assign(BLANK_ARTS, VEGGIE_ARTS);
Object.assign(BLANK_DEFS, VEGGIE_DEFS);
Object.assign(BLANK_ARTS, BUG_ARTS);
Object.assign(BLANK_DEFS, BUG_DEFS);
// (and five more the same day: spider, mermaid, arachne, scorpion, scorpion-taur)
Object.assign(BLANK_ARTS, SPIDER_ARTS);
Object.assign(BLANK_DEFS, SPIDER_DEFS);
Object.assign(BLANK_ARTS, MERMAID_ARTS);
Object.assign(BLANK_DEFS, MERMAID_DEFS);
Object.assign(BLANK_ARTS, ARACHNE_ARTS);
Object.assign(BLANK_DEFS, ARACHNE_DEFS);
Object.assign(BLANK_ARTS, SCORPION_ARTS);
Object.assign(BLANK_DEFS, SCORPION_DEFS);
Object.assign(BLANK_ARTS, SCORPTAUR_ARTS);
Object.assign(BLANK_DEFS, SCORPTAUR_DEFS);
