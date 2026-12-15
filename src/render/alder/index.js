// Mother Alder, Heart of the Hollow, final art (2026-11-29, rebuilt by the game's "Boss build rules": the first
// build was "way worse" than Chanterelle and Nightquill). The ancient dryad of Rootwood Hollow's oldest tree,
// dozing for a hundred years: tall, slender, serene, slow and motherly. Built from Warden Nightquill's files
// (the newest approved boss): her own dressed copy of the blank bases' rig (rig.js) on the maiden's build with
// longer legs (body.js, fbot); her head painted in head.js. Three values: deep teal-moss hair (main), an ivory
// robe and blouse (light), bark brown (dark); rose and fresh green small accents.
//   An ivory blouse wrapping across above her bust, a green piping at its neckline; under the bust a fitted
//   bark-brown bodice laced in cream ribbon through brass eyelets. Over it a long ivory robe open down the front
//   from her shoulders to her ankles: soft gores each on its own spring, a hem in leaf scallops trimmed in
//   green with leaves embroidered above it in a soft sage, its front edges turned back in green, a standing
//   collar behind her neck; cap sleeves to above the elbow ending in a cuff of small leaves. A rose sash with a
//   bow at her far hip, its tails sprung. Below, wide flowing bark-brown trousers gathered at the ankle in a
//   green band; her feet bare, turned to smooth bark, their toes running on into small curling roots. Her
//   forearms turn softly to bark toward her own hands (every finger rigged). A carved wooden locket.
//   In her near hand the Heart Seed: a big glowing acorn-shaped seed, its carved cap scaled, a sprout and a
//   curling tendril rising from it, its light falling warm on her. Leaves fall behind her.
//   Every loose piece is on her parts rig (AL_PARTS); her idle act has three beats (tend, doze, hum).
//   Her fight (2026-11-30, world/alder.js, a lullaby in three seasons): she fights asleep on her feet, rocking
//   and humming, tossing in her sleep; each cast its own pose (CASTS) with her eyes shut as she sings its line,
//   opening them only to look on the tank tenderly, to plead and to let go; Elder Yomogi at her feet in her
//   roots, in her arms while she holds on, and off to cheer once he's free.
import { dressRig } from './rig.js';
import { drawHeadBack, drawHeadFront, G as HG, FACES, faceBones } from './head.js';
import { makeParts } from '../bossart/parts.js';
import { drawMochiAnim } from '../mochi-anim.js';
import { rollMochi } from '../../data/mochi-genes.js';
import { L, INK, BIGK, LW, TAU, clamp, mix, paint, curve, trace, soft, crease, rgbaOf } from './tones.js';
import { leaf, fallingLeaves, orbitLeaves, heartSeed } from './seed.js';
import { trousers, rootFoot, arm, sleeve, handRig, handF, handInfo, cupHand } from './limbs.js';
import { GORES, robeBack, robeFront, train, bodice, sash, cape, underCape, collar, neckShade } from './robe.js';

const e2 = (u) => {
  const v = clamp(u, 0, 1);
  return v * v * (3 - 2 * v);
};
const hold = (x, a0, a1, b0, b1) => (x <= a0 || x >= b1 ? 0 : x < a1 ? e2((x - a0) / (a1 - a0)) : x <= b0 ? 1 : e2((b1 - x) / (b1 - b0)));
function spring(st, key, goal, k, c, dt) {
  const v = (st[key + 'V'] ?? 0) + ((goal - (st[key] ?? goal)) * k - (st[key + 'V'] ?? 0) * c) * dt;
  st[key + 'V'] = v;
  st[key] = (st[key] ?? goal) + v * dt;
  return st[key];
}
// (her legs 12 longer than the base's in body.js, the ankle lowered: the rig drawn LIFT higher so her feet stay
// on the ground)
const LIFT_BODY = 12 / Math.max(200 / 160, 206 / 148);
// (how her clothes find her bones: robe.js; filled once the rig is made)
const K = {};
function enter(ctx, a, D, bone) {
  D.frame(ctx, a, bone);
  const p = D.J[D.PIV[bone]];
  ctx.scale(D.SC, D.SC);
  ctx.translate(-p[0], -p[1]);
}
const ptOf = (a, D, bone, p) => D.at(a, bone, [(p[0] - D.J[D.PIV[bone]][0]) * D.SC, (p[1] - D.J[D.PIV[bone]][1]) * D.SC]);

// ---------- Head ----------
const HCX = 80.7;
// (2026-11-29: lowered with the hood gone, the player: "now the head is floating")
const HCY = 48.6;
// (2026-11-30: 1.24 -> 1.1, the player: "alder needs a better head, seems too large and wide"; head.js NX the
// narrower face)
const HS = 1.1;
function head(ctx, a, mode, D, part) {
  ctx.save();
  enter(ctx, a, D, 'head');
  const n = D.J.neck;
  ctx.translate(n[0], n[1]);
  ctx.scale(HS, HS);
  ctx.translate(-n[0], -n[1]);
  ctx.translate(HCX, HCY);
  ctx.scale(HG, HG);
  const q = a.al ?? {};
  const flash = Math.min(0.85, Math.max(0, (a.flash ?? 0) * 6));
  if (part === 'back') drawHeadBack(ctx, a, mode, q, flash);
  else drawHeadFront(ctx, a, mode, q, flash);
  ctx.restore();
}

// ---------- The Heart Seed in her near hand: both drawn upright, whatever the arm does ----------
function seedHand(ctx, a, mode) {
  const H = handInfo(a, 'N');
  if (!H) return;
  const { hs, hd, cx, cy, r } = H;
  ctx.save();
  ctx.transform(...hs.M);
  const M = ctx.getTransform();
  let turn = Math.atan2(M.c, M.a);
  if (-M.b * Math.sin(turn) + M.d * Math.cos(turn) < 0) turn += Math.PI;
  ctx.translate(cx, cy + r * 0.1);
  ctx.rotate(turn);
  // (the way back to her wrist, in this upright frame)
  const c = Math.cos(-turn);
  const s = Math.sin(-turn);
  const w = [-cx, -(cy + r * 0.1)];
  const wrist = [w[0] * c - w[1] * s, w[0] * s + w[1] * c];
  const k = r * 2.05;
  cupHand(ctx, a, mode, r, wrist, 'back', hd);
  heartSeed(ctx, a, mode, k, -k * 1.12 - Math.max(-0.6, a.parts?.seed ?? 0) * r * 0.32);
  cupHand(ctx, a, mode, r, wrist, 'front', hd);
  ctx.restore();
}

// ---------- Her parts rig (every loose piece by name, each on its own spring; bossart/parts.js says how to drive
// them). Angles in radians about the part's own root, + clockwise on screen unless the doc says otherwise. ----------
export const AL_PARTS = makeParts({
  earL: { k: 120, z: 0.35, min: -0.5, max: 0.5, doc: 'left leaf ear; - lifts it, + droops it' },
  earR: { k: 120, z: 0.35, min: -0.5, max: 0.5, doc: 'right leaf ear; + lifts it, - droops it' },
  sideL: { k: 70, z: 0.5, min: -0.12, max: 0.12, chain: 3, lag: 0.4, seg: 0.07, doc: 'left long side lock: three joints down from her temple' },
  sideR: { k: 70, z: 0.5, min: -0.12, max: 0.12, chain: 3, lag: 0.4, seg: 0.07, doc: 'right long side lock: three joints down from her temple' },
  ...Object.fromEntries([0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => [`fr${i}`, { k: 130 + (i % 4) * 12, z: 0.6, min: -0.06, max: 0.06, chain: 2, lag: 0.35, seg: 0.045, doc: `fringe lock ${i}: two joints, root to tip` }])),
  ...Object.fromEntries([0, 1, 2, 3, 4, 5].map((i) => [`bh${i}`, { k: 60 + (i % 3) * 8, z: 0.6, min: -0.045, max: 0.045, chain: 3, lag: 0.3, seg: 0.04, doc: `back wave ${i}: three joints, crown to tip` }])),
  fringe: { k: 90, z: 0.45, min: -0.18, max: 0.18, doc: 'crown and fringe about the top of her head' },
  backHair: { k: 50, z: 0.4, min: -0.14, max: 0.14, doc: 'the long hair down her back about her crown' },
  crown: { k: 80, z: 0.4, min: -0.4, max: 0.4, doc: 'the twig crown tilting on her head' },
  robeF: { k: 30, z: 0.4, min: -8, max: 8, doc: "the robe's far half swinging, units sideways at the hem" },
  robeN: { k: 30, z: 0.4, min: -8, max: 8, doc: "the robe's near half swinging, units sideways at the hem" },
  sashA: { k: 40, z: 0.35, min: -0.8, max: 0.8, doc: "the sash bow's long tail" },
  sashB: { k: 46, z: 0.35, min: -0.8, max: 0.8, doc: "the sash bow's short tail" },
  locket: { k: 50, z: 0.3, min: -0.6, max: 0.6, doc: 'the locket swinging on its cord' },
  seed: { k: 30, z: 0.5, min: -2, max: 3, doc: 'the Heart Seed lifting off her palm (+ up)' },
  sprout: { k: 16, z: 0.8, min: 0, max: 1.4, rest: 0.6, doc: "the seed's sprout unfurling (0 a bud, 1 open)" },
  glow: { k: 24, z: 0.7, min: 0, max: 3, rest: 1, doc: 'the seed light strength (1 normal)' },
  roots: { k: 18, z: 0.6, min: -1, max: 3, doc: 'the roots at her feet reaching (+ longer), for root attacks' },
  leaves: { k: 12, z: 0.9, min: 0, max: 3, rest: 1, doc: 'how many leaves fall round her (1 normal)' },
  charmA: { k: 26, z: 0.22, min: -1, max: 1, doc: "the acorn charm on the sash's long tail swinging" },
  charmB: { k: 30, z: 0.22, min: -1, max: 1, doc: "the acorn charm on the sash's short tail swinging" },
  sleeveF: { k: 26, z: 0.3, min: -1.5, max: 1.5, doc: "the far sleeve's bell swinging, + forward" },
  sleeveN: { k: 26, z: 0.3, min: -1.5, max: 1.5, doc: "the near sleeve's bell swinging, + forward" },
  capelet: { k: 34, z: 0.35, min: -1.5, max: 1.5, doc: 'the capelet swaying, units sideways at its hem' },
  train: { k: 18, z: 0.4, min: -2, max: 2, doc: 'the train swaying behind her along the floor' },
  braid: { k: 50, z: 0.45, min: -0.16, max: 0.16, chain: 3, lag: 0.4, seg: 0.08, doc: 'her flower braid: three joints down from her temple' },
  orbit: { k: 14, z: 0.9, min: 0, max: 3, rest: 1, doc: 'the ring of leaves and pollen round her (1 normal)' },
});

// ---------- Her casts (world/alder.js) ----------
// Each cast's own pose (m.castPose), her season turns (m.phaseAt: Summer's bloom, gathering Elder Yomogi up as
// she holds on, letting him go) and a scene's own moves by the same names (m.cine.act.move).
// ('count': a scene's only, her entrance: data/scenes.js hollow_alder)
const CASTS = ['pat', 'sow', 'leaves', 'hum', 'rings', 'tuck', 'bow', 'cradle', 'reach', 'release', 'hush', 'bloom', 'gather', 'letgo', 'count'];
const SCENE_POSES = new Set(CASTS);
// (her fight idle's shape, where her casts start and end; and her cradle, Elder Yomogi held at her chest)
const READY = { shN: -40, elN: -84, hwN: 8, shF: 14, elF: -24, head: 6, chest: 1 };
const HOLD = { shN: -50, elN: -86, hwN: 4, reachN: 1.5, shF: -40, elF: -96, reachF: 1, tilt: 2, head: 10, chest: 2 };
// (one pose eased into another)
const A = (pa, pb, k) => {
  const o = {};
  for (const key of new Set([...Object.keys(pa), ...Object.keys(pb)])) o[key] = mix(pa[key] ?? 0, pb[key] ?? 0, k);
  return o;
};

// ---------- Pose ----------
function jolt(m, a, st, dt) {
  const walk = clamp(a.walkW ?? 0, 0, 1);
  const U = a.tkalderU ?? 0;
  const prev = st.alJU ?? U;
  st.alJU = U;
  let kick = 0;
  if (walk > 0.25 && Math.floor(U * 2) !== Math.floor(prev * 2)) kick += 2.4 * walk;
  const hurt = a.hurtAgo ?? 9;
  if (hurt < (st.alJH ?? 9) - 0.02) kick += 5;
  st.alJH = hurt;
  st.alJV = (st.alJV ?? 0) + kick;
  return clamp(spring(st, 'alJ', 0, 120, 9, dt), -1, 1);
}
// Her idle act (only while calm), the Manor's way: named beats in a 26 s loop, each with its own pose, face
// and parts. tend: the seed lifted to her face, breathed on, its sprout unfurling, her smile; doze: her head
// sinking, eyes closing, the seed dimming, her crown tipping; wake: a slow blink up; hum: eyes closed, a slow
// sway, more leaves falling.
const BEATS = [
  { name: 'tend', t0: 1, len: 6.4 },
  { name: 'doze', t0: 9, len: 6.6 },
  { name: 'hum', t0: 18, len: 6 },
];
function idleAct(m, a, go, q, w, t, goal, st) {
  const lu = (t + (m.uid % 7) * 3.7) % 26;
  const cur = BEATS.find((b) => lu >= b.t0 && lu < b.t0 + b.len);
  if (!cur || w < 0.05) return;
  const u = lu - cur.t0;
  const k = hold(u, 0, 0.6, cur.len - 0.7, cur.len) * w;
  if (cur.name === 'tend') {
    const lift = hold(u, 0.4, 1.4, 4.8, 5.8);
    go({ shN: -14 - 34 * lift, elN: -70 - 46 * lift, hwN: 10, head: -4 + 6 * lift, tilt: 1.4 * lift }, k);
    goal.seed += 1.4 * lift * k;
    goal.glow += 0.9 * lift * k;
    goal.sprout += 0.6 * hold(u, 1.8, 3.4, 5.4, 6) * k;
    if (k > 0.5) q.face = u < 1.6 ? 'serene' : u < 2.6 ? 'asleep' : 'smile';
  } else if (cur.name === 'doze') {
    const sink = hold(u, 0.3, 2.4, 5.2, 5.8);
    const wake = hold(u, 5.2, 5.5, 6.2, 6.6);
    go({ head: 12 * sink, tilt: 2 * sink, chest: 3 * sink, elN: -64 }, k);
    goal.glow -= 0.5 * sink * k;
    goal.crown += 0.16 * sink * k;
    goal.earL += 0.25 * sink * k;
    goal.earR -= 0.25 * sink * k;
    if (k > 0.3) q.face = wake > 0.4 ? 'waking' : sink > 0.8 ? 'asleep' : sink > 0.3 ? 'drowsy' : 'serene';
  } else {
    const sw = Math.sin(u * 1.6);
    go({ tilt: sw * 3, head: -3 + sw * 2, chest: sw * 1.2 }, k);
    goal.leaves += 1 * k;
    if (k > 0.5) q.face = 'asleep';
    if (k > 0.5) q.mouth = Math.sin(u * 3) > 0 ? 'say-m' : 'say-o';
  }
}
function pose(m, a, out) {
  const st = (a.mo.rig ??= {});
  const dt = clamp(a.dt ?? 0, 0, 0.05);
  const t = a.t ?? 0;
  const now = a.now ?? t;
  const dead = m.hp <= 0;
  const hurt = (a.hurtAgo ?? 9) < 0.45;
  const q = { face: 'serene', jig: 0, sway: 0 };
  a.al = q;
  const walk = clamp(a.walkW ?? 0, 0, 1);
  const fighting = !dead && (m.fightTest || (m.aggroUntil ?? 0) > now || now - (m.attackAt ?? -99) < 4 || (a.hurtAgo ?? 9) < 3 || Boolean(m.cast) || Boolean(m.castTest));
  const fwant = fighting ? 1 - walk * 0.7 : 0;
  st.alFW = Number.isFinite(st.alFW) ? st.alFW + clamp(fwant - st.alFW, -dt * 1.6, dt * 1.2) : fwant;
  const fw = e2(st.alFW);
  const calm = (1 - walk) * (dead ? 0 : 1) * (1 - fw);
  const go = (p, k) => {
    if (k > 0.001) for (const [ch, v] of Object.entries(p)) out[ch] = (out[ch] ?? 0) + (v - (out[ch] ?? 0)) * k;
  };
  const br = Math.sin(t * 1.1);
  let hands = null;
  const ap = a.ph ?? { antic: 0, strike: 0 };
  const goal = { seed: Math.sin(t * 1.6) * 0.4, glow: 1, sprout: 0.6, crown: 0, earL: 0, earR: 0, leaves: 1, roots: 0 };
  // Out of a fight: serene and upright, the Heart Seed held before her in her near hand, her far hand resting;
  // a slow breath; her idle act over it
  go({ shF: 8, elF: -14, shN: -14 + br * 1.2, elN: -70, hwN: 10, head: -2 + br * 0.8, chest: -br * 0.5, tilt: -1 }, calm);
  idleAct(m, a, go, q, calm, t, goal, st);
  // Walking: slow and stately, the seed held close, her robe trailing
  go({ shN: -20, elN: -76, shF: 10, elF: -16, head: -2 }, walk * (dead ? 0 : 1));
  // Fight idle (her lullaby fight, 2026-11-30): asleep on her feet and troubled, the Heart Seed held at her
  // heart, her far hand keeping time to the song she hums; a slow rocking sway, a tree in the wind; now and then
  // she tosses in her sleep: her head rolling, her shoulders lifting, a restless frown, then settling
  if (fw > 0.01) {
    const fb = t * (TAU / 3.4);
    const sw = Math.sin(fb);
    const beat = Math.sin(fb * 2);
    const lt = (t + (m.uid % 5) * 1.7) % 7.3;
    const toss = hold(lt, 0, 0.25, 0.7, 1.2);
    const roll = Math.sin(lt * 6.5) * toss;
    go({ ...READY, shN: READY.shN + sw * 3, elN: READY.elN - beat * 6, hwN: READY.hwN + beat * 6, shF: READY.shF + beat * 10, elF: READY.elF - beat * 8, tilt: sw * 2.2, head: READY.head - sw * 2 - toss * 3, chest: READY.chest + sw * 0.6, turnC: sw * 0.05, neckR: -sw * 3 + roll * 7, shrugN: toss * 2.5, shrugF: toss * 2.5 }, fw);
    q.face = toss > 0.35 ? 'restless' : 'troubled';
    hands = { F: 'relaxed', N: 'grip' };
    goal.glow += 0.2 * fw;
    goal.seed += 0.6 * fw;
    goal.roots += 0.3 * fw + toss * 0.8 * fw;
    goal.leaves += 0.4 * fw;
  }
  // The basic attack: she lifts the seed high, then brings it down; the roots answer at her feet
  if (!dead && ap.antic > 0.01) {
    go({ shN: -130, elN: -30, shF: -110, elF: -30, tilt: -5, head: -8 }, ap.antic);
    q.face = 'stern';
    goal.glow += 0.4 * ap.antic;
  }
  if (!dead && ap.strike > 0.01) {
    go({ shN: -30, elN: -10, shF: -20, elF: -10, tilt: 6, head: 4 }, ap.strike);
    q.face = 'stern';
    goal.roots += 2.4 * ap.strike;
    goal.glow += 0.5 * ap.strike;
  }
  // ---------- Her casts and her season turns (2026-11-30): each its own pose on its own weight, each weight on its
  // own soft spring (a pose arrives with a small sway and leaves slowly, as a tree moves; one never swaps under
  // another still fading). Each: a breath in, the beat, a settle. She sings with her eyes shut, asleep, singing her
  // lullaby; she opens them only to look on the tank tenderly, to plead and when she lets go. ----------
  const Wt = (key, g0, k = 26, zz = 0.74) => spring(st, `alW_${key}`, g0, k, 2 * Math.sqrt(k) * zz, dt);
  const pg = {};
  const addPg = (k, v) => {
    pg[k] = (pg[k] ?? 0) + v;
  };
  let castWant = null;
  let ccu = 0;
  if (!dead && m.cast && m.castPose) {
    castWant = m.castPose;
    ccu = clamp((now - m.cast.t0) / Math.max(0.2, m.cast.dur), 0, 1);
  } else if (!dead && m.phaseAt != null && now - m.phaseAt < 1.8) {
    castWant = m.letGo != null && now - m.letGo < 1.8 ? 'letgo' : m.holding && now - m.holding.at < 1.8 ? 'gather' : 'bloom';
    ccu = (now - m.phaseAt) / 1.8;
  } else if (!dead && m.castTest) {
    castWant = m.castTest;
    ccu = (((now * 0.3) % 1) + 1) % 1;
  } else if (!dead && m.cine?.act && SCENE_POSES.has(m.cine.act.move) && now >= m.cine.act.at && now < m.cine.act.at + m.cine.act.dur + (m.cine.act.hold ?? 0)) {
    castWant = m.cine.act.move;
    ccu = Math.min(1, (now - m.cine.act.at) / Math.max(0.2, m.cine.act.dur));
  }
  // her cradle: whenever she holds Elder Yomogi, her arms round him at her chest, rocking him (under her casts).
  // Sing Her to Sleep (world/alder.js): each line sung back to her loosens her arms a little and draws a little
  // smile out of her (m.holding.sung, lineAt); a stone missed and she clutches him tight, shoulders up, head
  // bowed over him, restless (missAt)
  const hw = Wt('hold', m.holding && !dead ? 1 : 0, 18, 0.8);
  st.alHoldW = hw;
  if (hw > 0.01) {
    const rock = Math.sin(t * 1.7);
    const H = m.holding;
    const squeeze = H?.missAt != null ? hold(now - H.missAt, 0, 0.18, 0.7, 1.4) : 0;
    const eased = H?.lineAt != null ? hold(now - H.lineAt, 0, 0.3, 0.6, 1.3) : 0;
    const loose = Wt('loose', clamp((H?.sung ?? st.alSung ?? 0) / 4, 0, 1), 14, 0.9);
    if (H) st.alSung = H.sung ?? 0;
    go({ ...HOLD, shN: HOLD.shN + loose * 6, elN: HOLD.elN + rock * 4 - squeeze * 14 + loose * 10, elF: HOLD.elF - squeeze * 10, tilt: HOLD.tilt + rock * 1.5 + squeeze * 2, head: HOLD.head + rock * 2 + squeeze * 4 - eased * 5, chest: HOLD.chest + squeeze * 2, shrugN: squeeze * 3, shrugF: squeeze * 3, turnC: rock * 0.05, neckR: -rock * 3 + eased * 6 }, clamp(hw, 0, 1));
    hands = { F: 'open', N: 'grip' };
    addPg('glow', 0.1 * hw + 0.4 * eased);
    addPg('sprout', 0.4 * eased);
    if (hw > 0.5) q.face = squeeze > 0.3 ? 'restless' : eased > 0.3 ? 'smile' : loose >= 0.45 ? 'tender' : 'worried';
  }
  let castFace = null;
  let castMouth = null;
  for (const name of CASTS) {
    const w = castWant === name ? Wt(`c_${name}`, 1, 24, 0.72) : Wt(`c_${name}`, 0, 11, 0.9);
    if (Math.abs(w) < 0.002) continue;
    const wk = clamp(w, 0, 1.12);
    const u = castWant === name ? ccu : 1;
    let P = null;
    let f = null;
    let h = null;
    let mo = null;
    // (her near arm does the big gestures, the Heart Seed in its hand, its light leading them; her far arm, hidden
    // behind her whenever it reaches forward, swings back for balance where it shows)
    if (name === 'pat') {
      // There, There: the Heart Seed lifted high, then her near arm lowered slowly in a long arc toward the tank
      // as she leans in to them (its light pats them: render/alder/looks.js), her eyes opening a little, tender;
      // two soft pats at the last
      const up = e2(u / 0.3);
      const down = e2((u - 0.3) / 0.45);
      const pats = u > 0.78 ? Math.sin(((u - 0.78) / 0.2) * TAU * 2) * (1 - e2((u - 0.96) / 0.04)) : 0;
      P = A(A(READY, { shN: -150, elN: -30, hwN: 6, shF: 30, elF: -20, tilt: -3, head: -5, chest: -2, turnC: 0.1, neckR: 6 }, up), { shN: -72, elN: -12, hwN: 14, shF: 26, elF: -24, tilt: 9, waist: 4, head: 8, chest: 3, turnC: 0.06, x: 0.012, neckR: 4 }, down);
      P.elN -= pats * 12;
      P.hwN += pats * 8;
      P.chest += pats * 1.2;
      P.head += pats;
      f = 'tender';
      h = { F: 'relaxed', N: 'grip' };
      addPg('glow', 0.3 * wk);
      addPg('sleeveN', 0.6 * down * wk);
      addPg('earL', 0.15 * wk);
      addPg('earR', -0.15 * wk);
    } else if (name === 'sow') {
      // Seed Sowing: the Heart Seed drawn in to her chest as she turns in over it, gathering its light; then flung
      // out in a long sowing arc, up and over, her body turning out with it, up on her toes, her far arm swinging
      // back; a second, smaller toss
      const gather = e2(u / 0.3) * (1 - e2((u - 0.3) / 0.12));
      const fling = e2((u - 0.34) / 0.3);
      const toss2 = hold(u, 0.72, 0.8, 0.86, 0.96);
      P = A({ ...READY, shN: -20, elN: -122, hwN: 4, shF: -10, elF: -60, turnC: -0.2, tilt: 3, head: 9, drop: 0.012 }, { shN: -126, elN: -10, hwN: -6, shF: 56, elF: -14, turnC: 0.3, turnP: 0.1, tilt: -3, head: -6, x: 0.01, toeN: 6 }, fling);
      P.shN += toss2 * 34;
      P.elN -= toss2 * 30;
      f = 'sing';
      h = { F: fling > 0.2 ? 'open' : 'relaxed', N: 'grip' };
      addPg('glow', (0.6 * gather + 0.15) * wk);
      addPg('orbit', 1.2 * fling * wk);
      addPg('sprout', 0.4 * wk);
      addPg('sleeveN', 0.8 * fling * wk);
      addPg('seed', 0.8 * fling * wk);
    } else if (name === 'leaves') {
      // Falling Leaves: her arms raised high and wide like boughs, the seed up front, her far arm up behind, on her
      // toes, swaying side to side in a slow wind: the leaves let go
      const rise = e2(u / 0.35);
      const sway = Math.sin((u - 0.3) * TAU * 1.6) * hold(u, 0.3, 0.45, 0.85, 1);
      P = A(READY, { shN: -140, elN: -26, shF: 128, elF: 12, lift: 0.022, toeN: 5, toeF: 5, head: -10, chest: -3, shrugF: 3, shrugN: 3 }, rise);
      Object.assign(P, { shN: P.shN - sway * 8, elN: P.elN + sway * 10, shF: P.shF + sway * 10, elF: P.elF - sway * 10, head: P.head + sway * 3, tilt: sway * 4, turnC: sway * 0.08 });
      f = 'sing';
      h = { F: 'open', N: 'grip' };
      addPg('leaves', 2.2 * rise * wk);
      addPg('orbit', 0.8 * wk);
      addPg('crown', 0.1 * sway * wk);
      addPg('sleeveF', 0.8 * sway * wk);
      addPg('sleeveN', -0.8 * sway * wk);
    } else if (name === 'hum') {
      // Sing Along: a breath in, her chest and shoulders lifting, head back; then she sings: the Heart Seed held
      // out on her open palm to the one she sings to, inviting them in, swaying with the song
      const breath = hold(u, 0, 0.18, 0.22, 0.34);
      const sing = e2((u - 0.22) / 0.25);
      const sw = Math.sin((u - 0.22) * TAU * 1.4) * sing;
      P = { ...READY, chest: -4 * breath - sing, shrugN: 3 * breath, shrugF: 3 * breath, head: -8 * breath - 4 * sing + sw * 2, shN: mix(READY.shN, -80, sing) + sw * 4, elN: mix(READY.elN, -34, sing), hwN: -10 * sing, shF: 20 * sing, elF: -30, tilt: sw * 3 - 1, turnC: 0.08 * sing, neckR: sw * 4 };
      f = 'sing';
      h = { F: 'relaxed', N: 'grip' };
      addPg('glow', (0.4 * sing + 0.2 * breath) * wk);
      addPg('sprout', 0.4 * sing * wk);
      addPg('orbit', 0.6 * sing * wk);
      addPg('seed', 0.6 * sing * wk);
    } else if (name === 'rings') {
      // Growth Rings: up on her toes, her arms lifting out wide, front and back; then she sinks onto her heels and
      // presses the seed down toward the floor, head bowed: her roots spread and the rings of new wood grow from her
      // feet
      const rise = e2(u / 0.4) * (1 - e2((u - 0.5) / 0.15));
      const press = e2((u - 0.5) / 0.2);
      P = A(A(READY, { shN: -100, elN: -18, shF: 86, elF: -8, lift: 0.03, toeN: 8, toeF: 8, head: -8, chest: -3, shrugF: 3, shrugN: 3 }, rise), { shN: -26, elN: -10, hwN: 22, shF: 34, elF: -8, drop: 0.012, head: 10, chest: 4, tilt: 4, waist: 3 }, press);
      f = 'sing';
      h = { F: 'open', N: 'grip' };
      addPg('roots', 2.6 * press * wk);
      addPg('glow', 0.2 * press * wk);
      addPg('leaves', 0.8 * press * wk);
    } else if (name === 'tuck') {
      // Tuck In: her arms spread wide, front and back, as if shaking out a blanket, chest lifting; then drawn in
      // and crossed at her chest as she bows, tucking the room in, her eyes half open, tender
      const spread = e2(u / 0.35);
      const tk = e2((u - 0.45) / 0.35);
      P = A(A(READY, { shN: -112, elN: -10, shF: 104, elF: -4, chest: -4, head: -6, shrugF: 2, shrugN: 2 }, spread), { shN: -58, elN: -112, shF: -44, elF: -108, reachN: 2, reachF: 2, tilt: 7, waist: 6, chest: 4, head: 12 }, tk);
      f = tk > 0.3 ? 'tender' : 'sing';
      h = { F: tk > 0.3 ? 'relaxed' : 'open', N: 'grip' };
      addPg('roots', 2.2 * tk * wk);
      addPg('sleeveF', (spread - 1.2 * tk) * wk);
      addPg('sleeveN', (spread - 1.2 * tk) * wk);
    } else if (name === 'bow') {
      // Undergrowth: a breath in, her arms lifting high and wide; then a deep bow from the waist, the seed swept
      // down to the floor before her, her far arm back, coaxing the brambles up (a bow, never a kneel: bent knees
      // splay her legs)
      const inh = hold(u, 0, 0.2, 0.26, 0.38);
      const bw = e2((u - 0.3) / 0.4);
      P = A(A(READY, { shN: -150, elN: -20, shF: 118, elF: 0, head: -10, chest: -4, lift: 0.015 }, inh), { tilt: 14, waist: 16, chest: 8, head: 14, shN: -48, elN: -10, hwN: 18, shF: 40, elF: -10 }, bw);
      f = 'sing';
      mo = bw > 0.3 ? 'say-o' : null;
      h = { F: 'open', N: 'grip' };
      addPg('roots', 3 * bw * wk);
      addPg('glow', 0.3 * bw * wk);
      addPg('leaves', bw * wk);
      addPg('crown', 0.15 * bw * wk);
    } else if (name === 'cradle') {
      // (her casts while she holds Elder Yomogi: sung from her cradle, rocking him a little harder with each line,
      // her cheek bent to him)
      const rk = Math.sin(u * TAU * 2) * hold(u, 0, 0.2, 0.8, 1);
      P = { tilt: HOLD.tilt + 1 + rk * 3, head: HOLD.head + 2 + rk * 2, turnC: rk * 0.1, neckR: rk * 5, elN: HOLD.elN + rk * 5 };
      // (her face is her cradle's: worried, softening with each line sung back, restless at a miss)
      addPg('glow', 0.2 * wk);
    } else if (name === 'reach') {
      // Stay With Me: the Heart Seed drawn to her heart, gathering herself; then her near arm reached out for the
      // one she wants to stay, the seed offered on her palm, her whole body leaning after it, her eyes open now,
      // pleading; at the last her arm draws back in softly, as if to hold on
      const draw = e2(u / 0.25) * (1 - e2((u - 0.28) / 0.15));
      const rc = e2((u - 0.3) / 0.3);
      const close = e2((u - 0.82) / 0.14);
      P = A(A(READY, { shN: -30, elN: -124, hwN: 4, head: 8, chest: 3, tilt: 2, shF: -20, elF: -90 }, draw), { shN: -96, elN: -8, hwN: -8, reachN: 3, tilt: 8, waist: 4, chest: 2, head: -2, x: 0.018, shF: 34, elF: -26, turnC: 0.16, neckR: 4, toeN: 4 }, rc);
      P.elN -= 34 * close;
      P.shN += 14 * close;
      f = rc > 0.2 ? 'plead' : 'worried';
      h = { F: 'relaxed', N: 'grip' };
      addPg('glow', 0.4 * rc * wk);
      addPg('sleeveN', 1.2 * rc * wk);
      addPg('seed', 0.8 * rc * wk);
      addPg('earL', -0.2 * rc * wk);
      addPg('earR', 0.2 * rc * wk);
    } else if (name === 'count') {
      // Her entrance (data/scenes.js hollow_alder): counting her little ones' singing seats in her sleep. Her near
      // arm drifts out toward one, the Heart Seed's glow lowered over it as if to find a small head there; a soft
      // pat on nothing, then another; her head tipped after it, listening; eyes shut all the while; and the arm
      // drawn slowly home again
      const out = e2(u / 0.42) * (1 - e2((u - 0.8) / 0.2));
      const pats = u > 0.46 && u < 0.78 ? Math.sin(((u - 0.46) / 0.32) * TAU * 2) * 0.6 : 0;
      P = A(READY, { shN: -70, elN: -20, hwN: 16, reachN: 1.4, tilt: 10, waist: 4, chest: 3, head: 12, x: 0.012, turnC: 0.12, neckR: 8, shF: 24, elF: -22 }, out);
      P.elN -= pats * 10;
      P.hwN += pats * 8;
      P.head += pats * 0.6;
      f = 'asleep';
      h = { F: 'relaxed', N: 'grip' };
      addPg('glow', 0.25 * out * wk);
      addPg('sleeveN', 0.8 * out * wk);
      addPg('seed', 0.4 * out * wk);
    } else if (name === 'release') {
      // The Last Leaves: her arms crossed at her heart, holding something dear, head bowed; then thrown up and
      // open, front and back, letting it all go, head back; a long sigh out, her arms floating down
      const hi = e2(u / 0.25) * (1 - e2((u - 0.38) / 0.12));
      const op = e2((u - 0.4) / 0.22);
      const sigh = e2((u - 0.74) / 0.24);
      P = A(A(A(READY, { shN: -52, elN: -116, shF: -44, elF: -108, reachN: 2, reachF: 2, head: 12, chest: 4, tilt: 3 }, hi), { shN: -156, elN: -14, shF: 132, elF: -6, head: -12, chest: -5, lift: 0.02, shrugF: 4, shrugN: 4 }, op), { shN: -64, elN: -30, shF: 40, elF: -10, head: 4, chest: 2, shrugF: -3, shrugN: -3, tilt: 1 }, sigh);
      f = hi > 0.5 || sigh > 0.5 ? 'sad' : 'sing';
      h = { F: op > 0.2 ? 'open' : 'relaxed', N: 'grip' };
      addPg('leaves', 2.8 * op * (1 - 0.5 * sigh) * wk);
      addPg('orbit', 1.4 * op * wk);
      addPg('glow', 0.4 * op * wk);
    } else if (name === 'hush') {
      // Hush: the Heart Seed raised to her lips, her head bowed over it as she breathes her note into it (shh...),
      // its light dimming low; then swept slowly out and down over the room, hushing it, its light breathing out
      // with her note
      const fin = e2(u / 0.3) * (1 - e2((u - 0.6) / 0.15));
      const wave = e2((u - 0.6) / 0.35);
      P = A(A(READY, { shN: -10, elN: -150, hwN: 30, reachN: 4, head: 12, tilt: 3, chest: 2, shF: 10, elF: -30 }, fin), { shN: -60, elN: -16, hwN: 16, head: 6, tilt: 5, turnC: 0.12, shF: 30, elF: -16 }, wave);
      P.shN -= 36 * Math.sin(Math.PI * clamp((u - 0.6) / 0.35, 0, 1));
      f = 'tender';
      mo = fin > 0.5 ? 'small' : null;
      h = { F: 'relaxed', N: 'grip' };
      addPg('glow', (-0.5 * fin + 0.7 * wave) * wk);
      addPg('orbit', -0.5 * fin * wk);
    } else if (name === 'bloom') {
      // Summer: she blossoms: up on her toes, arms flung wide and high, front and back, head back, the seed blazing,
      // leaves and pollen whirling round her, a smile; then settling
      const fl = e2(u / 0.35);
      const set = e2((u - 0.7) / 0.3);
      P = A(A(READY, { shN: -162, elN: -10, shF: 136, elF: -6, lift: 0.03, toeN: 8, toeF: 8, head: -14, chest: -6, shrugF: 4, shrugN: 4 }, fl), READY, set * 0.5);
      f = 'smile';
      h = { F: 'open', N: 'grip' };
      addPg('glow', 0.5 * fl * wk);
      addPg('leaves', 2.5 * fl * wk);
      addPg('orbit', 2 * fl * wk);
      addPg('sprout', 0.6 * fl * wk);
    } else if (name === 'gather') {
      // Holding on: frightened, she bends down to the little one at her feet, her eyes opening wide, and scoops
      // him up to her chest on her arm, holding him tight; then her eyes soften as she rocks him
      const bend = e2(u / 0.35) * (1 - e2((u - 0.45) / 0.3));
      const up = e2((u - 0.45) / 0.3);
      P = A(A(READY, { tilt: 12, waist: 14, chest: 6, head: 14, shN: -38, elN: -12, shF: 20, elF: -20 }, bend), HOLD, up);
      f = u < 0.6 ? 'worried' : 'tender';
      h = { F: 'open', N: 'grip' };
      addPg('roots', 1.5 * bend * wk);
    } else if (name === 'letgo') {
      // Letting go: Elder Yomogi free, her arm lowers him to the floor (he hops down and away); her eyes open, a
      // little lost; she straightens, the seed back at her heart
      const op = e2(u / 0.35);
      const up = e2((u - 0.6) / 0.35);
      P = A(A(HOLD, { shN: -56, elN: -30, shF: 20, elF: -20, tilt: 8, waist: 6, head: 12, chest: 3 }, op), READY, up);
      f = u < 0.5 ? 'waking' : 'sad';
      h = { F: 'open', N: 'grip' };
      addPg('glow', -0.3 * wk);
    }
    if (P) go(P, wk);
    if (w > 0.5) {
      if (f) castFace = f;
      if (mo) castMouth = mo;
      if (h) hands = h;
    }
  }
  // (a pose tried live from the check page: globalThis.alTune { channel: value })
  if (globalThis.alTune) go(globalThis.alTune, 1);
  if (castFace) q.face = castFace;
  // (full super armor: no flinch on a hit while she casts or holds him)
  if (dead) q.face = 'dizzy';
  else if (hurt && !castWant && hw < 0.5) q.face = 'hurt';
  const cine = m.cine?.mood;
  if (!dead && !hurt && cine && !castWant) q.face = { happy: 'smile', sad: 'sad', angry: 'stern', surprised: 'waking', sleep: 'asleep', talk: 'drowsy' }[cine] ?? q.face;
  if (m.faceTest && FACES.includes(m.faceTest)) q.face = m.faceTest;
  // her lullaby's line as she sings it (m.saying, world/alder.js; drawn over her head, render/hollow.js): her
  // mouth shaping its sounds, a sound a beat
  if (!dead && m.saying && now >= m.saying.at && now < m.saying.at + m.saying.dur * 0.86) {
    const syl = Math.floor((now - m.saying.at) * 4.4);
    q.mouth = ['say-o', 'say-a', 'say-m', 'say-e', 'say-o', 'say-s', 'say-a', 'say-m'][(syl + (m.saying.line?.length ?? 0)) % 8];
  }
  if (castMouth) q.mouth = castMouth;
  if (m.sayMouth) q.mouth = m.sayMouth;
  faceBones(st, q, t, dt);
  handRig(m, a, st, dt, dead, hands);
  q.jig = jolt(m, a, st, dt);
  const lean = br * 0.25 + walk * Math.sin(t * 6) * 1 + (out.x ?? 0) * 20 + (out.tilt ?? 0) * 0.1;
  const step = walk * Math.sin(t * 6);
  for (let i = 0; i <= GORES; i++) spring(st, `alG${i}`, lean * (0.7 + 0.6 * Math.sin((i / GORES) * Math.PI)), 34 - i * 1.4, 5, dt);
  // her parts: each piece's follow-through, then the act's and any animation's own goals
  const tw = Math.floor((t + (m.uid % 7)) / 6.1);
  if (st.alTw !== tw && calm > 0.5) AL_PARTS.kick(st, tw % 2 ? 'earL' : 'earR', tw % 2 ? -3 : 3);
  st.alTw = tw;
  Object.assign(goal, {
    earL: goal.earL - fw * 0.1,
    earR: goal.earR + fw * 0.1,
    sideL: -lean * 0.02 + q.jig * 0.05 + step * 0.03,
    sideR: -lean * 0.02 - q.jig * 0.05 + step * 0.03,
    fringe: -lean * 0.01,
    backHair: lean * 0.015 + step * 0.03,
    robeF: -lean * 0.6 - step * 1.4,
    robeN: -lean * 0.5 - step * 1.2,
    sashA: lean * 0.08 + step * 0.2,
    sashB: lean * 0.1 + step * 0.24,
    locket: lean * 0.06 + step * 0.12,
    charmA: -lean * 0.1 - step * 0.4 + q.jig * 0.3,
    charmB: -lean * 0.12 - step * 0.45 - q.jig * 0.25,
    sleeveF: -lean * 0.3 - step * 0.6,
    sleeveN: -lean * 0.3 - step * 0.6,
    capelet: -lean * 0.4 - step * 0.6,
    train: -lean * 0.5 - step * 1,
    braid: -lean * 0.02 + q.jig * 0.06 + step * 0.04,
    orbit: 1 + fw * 0.6,
  });
  // (and her casts' own: the seed's light, her roots, the leaves, her sleeves...)
  for (const [k, v] of Object.entries(pg)) goal[k] = (goal[k] ?? 0) + v;
  // (every lock of her hair breathing on its own slow wave, the long ones a beat after the short)
  for (let k = 0; k < 9; k++) {
    goal[`fr${k}`] = -lean * 0.008 + q.jig * 0.02 + Math.sin(t * 1.1 + k * 0.9) * 0.01;
    goal[`fr${k}#1`] = -lean * 0.005 + Math.sin(t * 1.4 + k * 1.3) * 0.013;
  }
  for (let k = 0; k < 6; k++) {
    const g = -lean * 0.006 + step * 0.012;
    goal[`bh${k}`] = g + Math.sin(t * 0.9 + k) * 0.008;
    goal[`bh${k}#1`] = g * 0.6 + Math.sin(t * 1.1 - 0.8 + k) * 0.012;
    goal[`bh${k}#2`] = g * 0.4 + Math.sin(t * 1.1 - 1.6 + k) * 0.015;
  }
  for (const [n, o] of [['sideL', 0], ['sideR', 1.3], ['braid', 0.6]]) for (const j of [1, 2]) goal[`${n}#${j}`] = Math.sin(t * 1.2 - j * 0.8 + o) * 0.008 * (j + 1);
  a.parts = AL_PARTS.step(m, a, st, goal, dt);
  q.sway = spring(st, 'alSw', -lean * 0.04, 30, 6, dt);
}

// ---------- Elder Yomogi (world/alder.js): the little Mochi elder she holds on to. At her feet, wound in her
// roots ("a bit stuck": data/scenes.js hollow_alder has him there); lifted to her chest as she holds on
// (m.holding, her cradle's weight st.alHoldW); when he's free (m.letGo), lowered, a hop down and off to where it's
// safe (m.yomogiX), to sit and cheer her on now and then. Drawn at his own size over her (rig.draw below); gone
// once she's asleep (the ending scene has him). ----------
const YOMO = { seed: 41, force: { dough: '#d8efc0', hairColor: 'yomogi' }, wear: { dress: 'elderrobe', hat: 'elderhat', eyes: 'monocle', face: 'fakebeard' } };
const YOMO_FEET = 46;
function yomogi(ctx, m, a) {
  if (!a.mo || (m.hp ?? 1) <= 0 || m.noYomogi) return;
  const mo = a.mo;
  const y = (mo.alYomo ??= (() => {
    const genes = rollMochi(YOMO.seed, { ...YOMO.force });
    genes.wear = { ...YOMO.wear };
    return { genes, dir: -1, speed: 0, dist: 0, size: 'grown', runPoints: 300, easy: true, noIdle: true };
  })());
  const now = a.now ?? a.t ?? 0;
  const fwd = a.flip ? -1 : 1;
  const arms = [fwd * 17, -66];
  let x = YOMO_FEET;
  let yy = 0;
  let dir = -1;
  let speed = 0;
  let wound = 1;
  if (m.letGo != null) {
    // free: lowered as her arms open, a hop down to the floor, then off to his safe spot, little hops, and there
    // he sits, facing her, cheering her on now and then
    const lt = now - m.letGo;
    const to = (m.yomogiX ?? m.x - fwd * 150) - m.x;
    const land = arms[0] + fwd * 22;
    const dist = Math.abs(to - land);
    const runT = Math.max(0.3, dist / 110);
    const hop = clamp((lt - 0.5) / 0.4, 0, 1);
    const run = clamp((lt - 0.95) / runT, 0, 1);
    wound = 0;
    if (hop <= 0) {
      x = arms[0];
      yy = mix(arms[1], -40, e2(lt / 0.5));
      dir = fwd;
    } else if (hop < 1) {
      x = mix(arms[0], land, hop);
      yy = mix(-40, 0, hop * hop) - Math.sin(hop * Math.PI) * 16;
      dir = fwd;
    } else if (run < 1) {
      x = mix(land, to, e2(run));
      yy = -Math.abs(Math.sin(((run * dist) / 26) * Math.PI)) * 4;
      dir = to > land ? 1 : -1;
      speed = 110;
    } else {
      x = to;
      dir = x > 0 ? -1 : 1;
      if (!y.action && now - (y.cheerAt ?? -9) > 5.5) {
        y.action = { name: 'cheer', t0: now, hold: 1.4 };
        y.cheerAt = now;
      }
    }
  } else {
    // at her feet, then lifted to her chest as she gathers him up
    const lift = m.holding ? e2((now - m.holding.at - 0.55) / 0.75) : clamp(mo.rig?.alHoldW ?? 0, 0, 1);
    wound = 1 - e2(lift * 3);
    x = mix(YOMO_FEET, arms[0], lift);
    yy = mix(0, arms[1], lift) + Math.sin(now * 1.7) * 1.2 * lift;
    dir = lift > 0.5 ? fwd : -1;
  }
  y.dir = dir;
  y.speed = speed;
  if (speed > 0) y.dist = (y.dist ?? 0) + speed * clamp(a.dt ?? 0, 0, 0.05);
  ctx.save();
  ctx.globalAlpha *= clamp(a.alpha ?? 1, 0, 1);
  drawMochiAnim(ctx, y, x, yy - 1, now);
  if (wound > 0.01) {
    // her roots wound softly round him (from her side), a leaf on each
    ctx.globalAlpha *= wound;
    ctx.lineCap = 'round';
    const wob = Math.sin(now * 1.1) * 1.2;
    // (one round his tummy, clear of his face, one lower, each tapering to a curl: the same bark as her feet)
    for (const [pts, w] of [[[[x - 33, -0.6], [x - 25, -1.4], [x - 17, -2.6], [x - 11, -7.6 + wob], [x, -9.4 + wob], [x + 11, -7.2 + wob], [x + 12, -4], [x + 5, -3.4], [x + 4, -6.4]], 5], [[[x - 29, -0.4], [x - 21, -1], [x - 12, -1], [x - 4, -5.6 - wob], [x + 6, -5 - wob], [x + 15, -2.4], [x + 18, -5], [x + 15, -7]], 4.2]]) {
      const c = curve(pts, 6);
      const N = c.length - 1;
      const at = (i, s) => {
        const p = c[Math.max(0, i - 1)];
        const r = c[Math.min(N, i + 1)];
        const d = Math.hypot(r[0] - p[0], r[1] - p[1]) || 1;
        const h = s * mix(w, 1.4, (i / N) ** 1.4) * 0.5 * Math.min(1, 0.12 + (i / N) * 5.5) ** 0.7;
        return [c[i][0] + ((r[1] - p[1]) / d) * h, c[i][1] - ((r[0] - p[0]) / d) * h];
      };
      const run = (s) => c.map((_, i) => at(i, s));
      const path = () => trace(ctx, run(1), run(-1).reverse());
      path();
      paint(ctx, a, 'line', L.bark[1], L.barkInk, 1.9);
      paint(ctx, a, 'fill', L.bark[1]);
      ctx.save();
      path();
      ctx.clip();
      soft(ctx, run(-0.9), L.bark[3], 1.6, 0.8);
      soft(ctx, run(0.45), L.bark[0], 1, 0.9);
      crease(ctx, [at(Math.round(N * 0.2), 0), at(Math.round(N * 0.5), -0.1), at(Math.round(N * 0.8), 0)], rgbaOf(L.bark[3], 0.6), 0.6);
      ctx.restore();
    }
    for (const [px, py, l, an, C] of [[x - 13, -6 + wob, 7, -2.2, L.leaf], [x - 11, -7 + wob, 6, -1.2, L.fresh], [x + 8, -5 - wob, 6, -0.9, L.fresh]]) {
      leaf(ctx, a, 'line', px, py, l, an, C, 0.4);
      leaf(ctx, a, 'fill', px, py, l, an, C, 0.4);
    }
  }
  ctx.restore();
}

const DRESS = {
  id: 'alder',
  skin: { lt: L.skin[0], base: L.skin[1], sh: L.skin[2], deep: L.skin[3], ink: INK, guides: false, out: LW },
  liveHead: true,
  noMoves: true,
  under: {
    // (behind her whole body: the falling leaves, her train, her robe's back, the hair behind her head)
    armF: (ctx, a, mode, S, D) => {
      a.alGeo = null;
      fallingLeaves(ctx, a, mode, ptOf(a, D, 'torso', [80.7, 40]));
      orbitLeaves(ctx, a, mode, ptOf(a, D, 'torso', [80.7, 84]), false);
      train(ctx, a, mode, K);
      robeBack(ctx, a, mode, K);
      head(ctx, a, mode, D, 'back');
    },
  },
  over: {
    armF: (ctx, a, mode) => {
      sleeve(ctx, a, mode, 'F', 'inside');
      arm(ctx, a, mode, 'F');
      sleeve(ctx, a, mode, 'F', 'outside');
    },
    handFskin: (ctx, a, mode) => handF(ctx, a, mode),
    footFskin: (ctx, a, mode) => {
      rootFoot(ctx, a, mode, 'F');
      trousers(ctx, a, mode, 'F');
    },
    footNskin: (ctx, a, mode) => {
      rootFoot(ctx, a, mode, 'N');
      trousers(ctx, a, mode, 'N');
    },
    torsoSkin: (ctx, a, mode) => {
      bodice(ctx, a, mode, K);
      robeFront(ctx, a, mode, K);
      sash(ctx, a, mode, K);
    },
    neckSkin: (ctx, a, mode) => {
      neckShade(ctx, a, mode);
      cape(ctx, a, mode, K);
      collar(ctx, a, mode);
    },
    head: (ctx, a, mode, S, D) => head(ctx, a, mode, D, 'front'),
    armN: (ctx, a, mode) => underCape(ctx, a, mode, K, () => {
      sleeve(ctx, a, mode, 'N', 'inside');
      arm(ctx, a, mode, 'N');
      sleeve(ctx, a, mode, 'N', 'outside');
    }),
    handNskin: (ctx, a, mode, S, D) => {
      seedHand(ctx, a, mode);
      orbitLeaves(ctx, a, mode, ptOf(a, D, 'torso', [80.7, 84]), true);
    },
  },
  pose,
};
const R = dressRig('maiden', DRESS);
Object.assign(K, { J: R.D.J, enter: (ctx, a, bone) => enter(ctx, a, R.D, bone), pt: (a, bone, p) => ptOf(a, R.D, bone, p) });
const rig = R.rig;
const LIFT = LIFT_BODY * R.D.SC;
const draw0 = rig.draw;
rig.draw = (ctx, m, a) => {
  ctx.save();
  ctx.scale(BIGK, BIGK);
  ctx.translate(0, -LIFT);
  a.gaitScale = BIGK;
  draw0(ctx, m, a);
  ctx.restore();
  yomogi(ctx, m, a);
};
rig.w = Math.round(rig.w * BIGK * 1.3);
rig.h = Math.round(rig.h * BIGK * 1.3);
export const ALDER_ART = { pad: 16, walk: 8, idle: 8, attack: 5, stride: R.stride * BIGK, atkMs: [160, 520, 260, 320], draw: R.still, rig, noHop: true };
export const ALDER_SIZE = { w: Math.round(R.w * BIGK * 0.95), h: Math.round((R.h + LIFT) * BIGK), speed: Math.round(R.speed * BIGK * 0.85) };
