// Lady Fubuki (2026-12-10, from scratch; the player: "a sassy bossy boss, that is gate keeping the summer area", "she is
// the owner and boss of the area"), Frozen Peak's boss: the grown snow woman who owns the summer room and keeps
// everyone else out in the blizzard. Made the way Lady Chanterelle was: her own dressed copy of the blank bases' rig
// (rig.js) on the queen's build (body.js, tall and grown-up), her head painted in head.js.
// Picked by the player: hair D, eyes C, a tiara of floating ice pearls (head.js); her outfit (outfit.js: an ice-blue
// coat worn as a cape, a snowy fur stole, halter top, sun-clasp belt, wide trousers, ice-heeled sandals); her hands
// (hands.js); her staff, the Frozen Summer (sceptre.js). Her moves and fight come next.
import { dressRig } from './rig.js';
import { shown } from '../partview.js';
import { PIECE_LOG } from '../bossart/kit.js';
import { drawHeadBack, drawHeadFront, G as HG, FACES } from './head.js';
import { makeOutfit } from './outfit.js';
import { makeHands, blendShape } from './hands.js';
import { drawSceptre } from './sceptre.js';
import { fubukiMoves } from './moves.js';
import { drawBodyFx } from './bodyfx.js';
import { frontPose, midSwing, turnHold } from '../mobs/turnkit.js';

const L = {
  ink: '#8f7aa6',
  skin: ['#ffffff', '#f9f8ff', '#e6e4f7', '#c4bfe4'],
};
const INK = L.ink;
// (drawn BIGK times her base's size: about Mother Alder's height, towering over her snow women; her lines thinned
// to match)
const BIGK = 1.1;
const LW = 2 / BIGK;
const W = makeOutfit({ ink: INK, lw: LW });
const HANDS = makeHands({ ink: INK, lw: LW, skin: { lt: L.skin[0], base: L.skin[1], sh: L.skin[2], deep: L.skin[3] } });

function enter(ctx, a, D, bone) {
  D.frame(ctx, a, bone);
  const p = D.J[D.PIV[bone]];
  ctx.scale(D.SC, D.SC);
  ctx.translate(-p[0], -p[1]);
}

// ---------- Head ----------
// (the queen mannequin's head middle, in the base's own units; her painted head a little bigger than its ball)
const HCX = 80.4;
const HCY = 26.4;
const HS = 1.45;
function head(ctx, a, mode, D, part) {
  ctx.save();
  enter(ctx, a, D, 'head');
  const n = D.J.neck;
  ctx.translate(n[0], n[1]);
  ctx.scale(HS, HS);
  ctx.translate(-n[0], -n[1]);
  ctx.translate(HCX, HCY);
  // (her head is drawn facing us, so it's drawn the same way round whichever way she faces: turned to her other side,
  // her drawing is mirrored, and here her head is mirrored back. So her tucked lock, her earrings and her hair's
  // light stay put as she turns round, as they would on a real head, instead of jumping across it in one frame)
  const hsx = a.turnSx ?? (a.flip ? -1 : 1);
  if (hsx < 0) ctx.scale(-1, 1);
  ctx.scale(HG, HG);
  const q = a.fb ?? {};
  // (her glance eased to the middle as she comes round to face us, in steps of a quarter)
  q.lsx = Math.round(hsx * (1 - (a.turnF ?? 0)) * 4) / 4 || 0;
  const flash = Math.min(0.85, Math.max(0, (a.flash ?? 0) * 6));
  if (part === 'back') drawHeadBack(ctx, a, mode, q, flash);
  else drawHeadFront(ctx, a, mode, q, flash);
  ctx.restore();
}

// ---------- Her turn round ----------
// (the player, 2026-12-10: "make her turn like the player character"; picked: snappy, through a front view, never a
// flip or a squeeze. TURN seconds (the turn check's shortest): she swings round square to us, her arms flicked out
// clear of her sides and a small hop off her heels at the middle, then lands facing the new way)
const TURN = 0.32;
// (facing us: upright and square, her hands hanging either side, mirrored, her feet either side of the middle)
const FRONT = { x: 0, tilt: 0, pelvis: 0, waist: 0, chest: 0, neckR: 0, head: 0, fxN: 0, fyN: 0, fxF: 0, fyF: 0, toeN: 0, toeF: 0, shN: -4, elN: -6, hwN: 4, shF: 4, elF: 6, hwF: -4, shrugN: 1, shrugF: 1, reachN: 0, reachF: 0, drop: 0, turnC: 0, turnP: 0 };
function turnAct(a, out) {
  const S = (a.mo.fbT ??= {});
  const f = frontPose(out, a, FRONT);
  // (walking, her feet plant for the pivot on the turn's own even clock (the rig's `_tu`), eased down to a stand at the
  // middle of the turn and eased back out after it: her front view comes up in a tenth of a second, and planted by it
  // her stride folded up in six frames, her feet slamming together)
  const tu = a.mo.rig?._tu;
  if (tu != null && tu > 0 && tu < 1 && (a.walkW ?? 0) > 0) {
    const c = Math.cos(Math.PI * tu);
    a.strideW = (a.walkW ?? 0) * c * c;
  }
  if (f > 0) {
    const mid = midSwing(f);
    // (her arms flicked out clear of her sides on the way, so neither crosses her body as her drawing changes sides)
    out.shF += 12 * mid;
    out.shN -= 12 * mid;
    out.elF += 6 * mid;
    out.elN -= 6 * mid;
    // (a small hop off her heels, chin up; bounce kept small)
    out.hop += 0.016 * mid;
    out.head -= 3 * mid;
  }
  // (her springs are never snapped: snapped, her stepping feet jumped the moment a walking turn began)
  S.hold = turnHold(S, a, 0.3);
  return f;
}

// ---------- Her own idle and strut ----------
// (the player, 2026-12-10: "heavily polish the animations for her". She owns the summer room and she knows it: she
// stands with her weight on one hip, her near hand on it, her head tilted away, and every so often acts it out: she
// holds up her far hand to admire her nails, tosses her head with a "hmph", taps her foot at whoever's keeping her
// waiting. She struts the same way, hand on hip, her hips swaying, her free arm swinging loose.)
const smooth01 = (v) => (v <= 0 ? 0 : v >= 1 ? 1 : v * v * (3 - 2 * v));
// (a moment's weight at u seconds into it, `dur` long: eased in over `rin`, held, eased out over `rout`)
const env = (u, dur, rin = 0.35, rout = 0.4) => smooth01(u / rin) * smooth01((dur - u) / rout);
const mixIn = (out, k, v, w) => (out[k] = (out[k] ?? 0) + (v - (out[k] ?? 0)) * w);
// (her hand on her hip: upper arm out, elbow bent back, her knuckles on her hip)
// (arm values below are written for her far arm; for her near arm the angles turn the other way (her T-pose is shF 90,
// shN -90). Her hands keep their jobs through a turn: the hand that holds her staff, and the one on her hip, are the
// same hands of hers after it, which are her near and far hands by turns; the player, 2026-12-10: "i dont lke that her
// secpter swaps hands")
const SIGNED = new Set(['sh', 'el', 'hw']);
const armVal = (c, X, v) => (SIGNED.has(c) && X === 'N' ? -v : v);
const addArm = (out, X, vals, w) => {
  for (const [c, v] of Object.entries(vals)) out[c + X] = (out[c + X] ?? 0) + armVal(c, X, v) * w;
};
const mixArm = (out, X, vals, w) => {
  for (const [c, v] of Object.entries(vals)) mixIn(out, c + X, armVal(c, X, v), w);
};
const other = (X) => (X === 'F' ? 'N' : 'F');
// (her hand on her hip: her upper arm out a little, her elbow bent back, her fist resting on her waist; the player,
// 2026-12-10: "her hands are not on her hips")
const HIP = { sh: 36, el: -92, hw: -24, shrug: 2.5 };
// (her stance: her hip popped out on her hand's side, her waist and chest leaning back over it, her head tilted away)
const STANCE = { pelvis: 5, waist: -3, chest: -1, head: -6, neckR: -2 };
const STANCE_ARM = { sh: 8, el: 12, hw: -8 };
// Her moments, one after another on their own clock (it runs only while she stands at ease): [what, seconds].
const MOMENTS = [['rest', 3.4], ['nails', 3], ['rest', 3.8], ['toss', 1.6], ['rest', 3.2], ['tap', 2.6]];
const CYCLE = MOMENTS.reduce((s, [, d]) => s + d, 0);
function momentAt(c) {
  let u = ((c % CYCLE) + CYCLE) % CYCLE;
  for (const [what, dur] of MOMENTS) {
    if (u < dur) return { what, u, dur };
    u -= dur;
  }
  return { what: 'rest', u: 0, dur: 1 };
}
function ownAct(m, a, out, q) {
  const S = (a.mo.fbA ??= {});
  const dt = Math.max(0, Math.min(0.05, a.dt ?? 0));
  // (her staff: held, unless a moment lets go of it or carries it off the ground)
  const staff = (a.fbStaff = { free: 0, carry: 0 });
  if (m.hp <= 0) return { F: 'limp', N: 'limp' };
  // (the player, 2026-12-10, "Livelier finger moves": her fingers act every moment out with her, her old hands kept;
  // one hand holds her staff, the Frozen Summer (T), the other rests on her hip (H))
  const T = a.fbHold ?? 'F';
  const H = other(T);
  const hands = { [T]: 'grip', [H]: 'hip' };
  const walkW = a.walkW ?? 0;
  const still = 1 - walkW;
  // (hurt a moment ago, she lets go of her poise)
  const poise = smooth01(((a.hurtAgo ?? 9) - 0.25) / 0.5);
  // her hand on her hip, standing and strutting
  mixArm(out, H, HIP, poise);
  // her stance, standing (breathing on top of it: the base's own breath is kept in the chest and shoulders)
  for (const [k, v] of Object.entries(STANCE)) out[k] = (out[k] ?? 0) + v * still * poise;
  addArm(out, T, STANCE_ARM, still * poise);
  // her strut (its sway set in DRESS.strut: wide hips, a calm level body); her chin up
  if (walkW > 0) {
    const p = (a.tkfubukiU ?? 0) * Math.PI * 2;
    out.head -= 3 * walkW;
    // (her free arm swings only a little from the shoulder, half the base walk's swing, her hand held poised: the
    // player, 2026-12-10: "the hands not to sway a lot")
    addArm(out, T, { sh: 4 + 9 * Math.cos(p - 0.15), el: 4 }, walkW);
    // (her staff hand's fingers loosening and gathering a little with each step, one after another)
    hands[T] = fingerWave('grip', (i) => 0.05 * Math.sin(p - 0.5 - i * 0.45) * walkW);
    staff.carry = walkW;
  }
  // her moments, standing at ease only (the clock is carried, so it never jumps as she stops and starts)
  const calm = still * poise * (a.calm ?? 1) * (1 - (a.fbBusy ?? 0));
  S.clock = (S.clock ?? 0) + dt * calm;
  const mo = momentAt(S.clock);
  const w = env(mo.u, mo.dur) * calm;
  // (at rest, her fingers resettle on her staff now and then, one after another, the little finger leading)
  if (walkW < 1) hands[T] = blendShape(hands[T], fingerWave('grip', (i) => -0.12 * Math.max(0, Math.sin(S.clock * 1.1 - i * 0.6)) * Math.max(0, Math.sin(S.clock * 0.37))), still);
  if (w > 0.001) {
    const u = mo.u;
    if (mo.what === 'nails') {
      // she lets go of her staff (it stands on its own beside her) and holds her far hand up beside her shoulder,
      // turned this way and that, looked over with half shut eyes; a little puff on them at the end; then takes her
      // staff back
      mixArm(out, T, { sh: 24, el: 122 }, w);
      addArm(out, T, { hw: -14 + 4 * Math.sin(u * 2.6) }, w);
      out.head += 3 * w;
      out.chest += 1.2 * w;
      if (w > 0.5) q.face = u > 2.1 && u < 2.5 ? 'puff' : 'unimpressed';
      // her fingers: straightened to show the nails off as the hand comes up, bent down at the knuckles to look them
      // over, straightened again, then fluttered dry as she blows on them
      let sh = blendShape('relaxed', 'admire', smooth01((u - 0.2) / 0.45));
      sh = blendShape(sh, 'nailsLook', smooth01((u - 1.25) / 0.3) * smooth01((1.95 - u) / 0.25));
      if (u > 2.0 && u < 2.7) {
        S.flut = (S.flut ?? 0) + dt * 14;
        const fw = smooth01((u - 2.0) / 0.12) * smooth01((2.7 - u) / 0.2);
        sh = fingerWave(sh, (i) => 0.22 * fw * Math.max(0, Math.sin(S.flut - i * 0.9)));
        sh.k = 2.4;
      }
      hands[T] = blendShape('grip', sh, w);
      staff.free = w;
    } else if (mo.what === 'toss') {
      // "hmph": her head tossed back and away, her shoulders hitched, eyes shut, settling on a spring
      const k = smooth01(u / 0.22) * Math.exp(-Math.max(0, u - 0.22) * 2.2);
      out.head -= 10 * k * w;
      out.neckR -= 4 * k * w;
      out.shrugN += 3 * k * w;
      out.shrugF += 3 * k * w;
      out.lift += 0.004 * k * w;
      if (w > 0.5 && u > 0.08 && u < 1.25) q.face = 'scoff';
      // and her staff lifted and thumped down on the ground with it
      const up = smooth01((u - 0.12) / 0.16) * (1 - smooth01((u - 0.4) / 0.12));
      addArm(out, T, { el: 20, sh: 7 }, up * w);
      staff.carry = Math.max(staff.carry, w);
    } else if (mo.what === 'tap') {
      // tapping her near foot, toe up and down, three times, her free hand flicking open with it
      S.tap = (S.tap ?? 0) + dt * 5.2 * w;
      const tp = Math.max(0, Math.sin(S.tap));
      out.toeN = (out.toeN ?? 0) - 16 * tp * w;
      out.fyN = (out.fyN ?? 0) + 0.025 * tp * w;
      out.head += 1.5 * tp * w;
      if (w > 0.5) q.face = 'tsk';
      // and her fingers drumming on her hip, little finger to index, over and over
      S.drum = (S.drum ?? 0) + dt * 9 * w;
      const drum = fingerWave('hip', (i) => -0.38 * Math.max(0, Math.sin(S.drum - (3 - i) * 0.8)) ** 2);
      drum.k = 2.5;
      hands[H] = blendShape('hip', drum, w);
    }
  }
  return hands;
}

// (a hand shape with each finger's curl moved by d(i), i 0 index to 3 little finger)
function fingerWave(base, d) {
  const sh = blendShape(base, base, 0);
  for (let i = 0; i < 4; i++) sh.c[i + 1] = sh.c[i + 1].map((x) => Math.max(-0.02, Math.min(1.02, x + d(i))));
  return sh;
}

// ---------- Her coat's swing ----------
// (hung from her shoulders behind her on a soft spring: trailing behind as she struts, swishing with each step, swung
// out by her hip pops and her moves, flaring round as she turns, drifting a little at rest. Its swing is kept in her
// chest's own frame, so at the moment her drawing changes sides it's turned over with it, and swings straight on
// through on screen, never jumping across)
function coatSwing(a, out) {
  const S = (a.mo.fbC ??= { k: 0, v: 0 });
  const dt = Math.max(0, Math.min(0.05, a.dt ?? 0));
  const sx = a.turnSx ?? (a.flip ? -1 : 1);
  if (S.sx !== undefined && S.sx !== sx) {
    S.k = -S.k;
    S.v = -S.v;
  }
  S.sx = sx;
  const walkW = a.walkW ?? 0;
  const p = (a.tkfubukiU ?? 0) * Math.PI * 2;
  S.drift = ((S.drift ?? 0) + dt * 0.8) % (Math.PI * 64);
  const f = a.turnF ?? 0;
  // (the hips' sway throws it the other way; a turn flares it out behind)
  const hipV = (out.pelvis - (S.pel ?? out.pelvis)) / Math.max(1e-3, dt);
  S.pel = out.pelvis;
  const goal = -0.07 * walkW + 0.022 * Math.sin(2 * p - 0.8) * walkW + 0.012 * Math.sin(S.drift) * (1 - walkW) - 0.05 * midSwing(f) - 0.0016 * Math.max(-40, Math.min(40, hipV)) + 0.2 * (a.fbCoatPush ?? 0);
  const K = 46;
  const C = 2 * Math.sqrt(K) * 0.42;
  S.v += (K * (goal - S.k) - C * S.v) * dt;
  S.k += S.v * dt;
  S.k = Math.max(-0.4, Math.min(0.4, S.k));
  // (its reach eased off softly toward its limit, never stopping on it with a jolt)
  a.fbCoat = 0.16 * Math.tanh(S.k / 0.16);
  // (its corners flared out wide by a turn, and by a move that throws it: the hem's cloth, outfit.js coatCloth)
  a.fbCoatFlare = 0.9 * midSwing(f) + 0.6 * Math.abs(a.fbCoatPush ?? 0);
}

// ---------- Her pose (her resting face, or the face a check asks for; her turn) ----------
// (her finger springs follow her hands too: at the side change, the near hand's go to the far hand and back)
function swapHandSprings(a) {
  const st = a.fbHandSt;
  if (!st) return;
  const n = {};
  for (const [k, v] of Object.entries(st)) n[k.replace(/^fbH(s?)([FN])/, (_, s2, X) => `fbH${s2}${other(X)}`)] = v;
  a.fbHandSt = n;
}
// Lounging on her sun lounger in the shut summer room (render/frozenpeak/residents.js; 2026-12-11, the player: "fubiki
// laying on a beach chair with tinted glasses on"): her legs out along it, her near knee up, her near hand resting
// on her middle, her far hand tucked at her side, her staff and coat put by; rig.draw lays the whole of her back along the
// lounger's back (LOUNGE_BACK degrees, about her hip). Breathing slowly, now and then her raised foot's toes wiggling.
const LOUNGE_BACK = 50;
const LOUNGE = { x: 0, tilt: 0, pelvis: 0, waist: -3, chest: -2, neckR: 12, head: 26, fxN: 0.58, fyN: 0.52, toeN: 6, fxF: 0.76, fyF: 0.34, toeF: 26, shrugN: 0, shrugF: 2, reachN: 0, reachF: 0, drop: 0, turnC: 0, turnP: 0 };
const LOUNGE_F = { sh: -25, el: -40, hw: -10, shrug: 0 };
const LOUNGE_N = { sh: 30, el: -70, hw: -10, shrug: 0 };
function lounge(m, a, out, hands, q, t) {
  for (const [k, v] of Object.entries(LOUNGE)) out[k] = v;
  out.chest += 0.8 * Math.sin(t * 1.3);
  out.head += 0.6 * Math.sin(t * 1.3 - 0.6);
  const wig = Math.max(0, Math.sin(t * 0.7)) ** 6;
  out.toeN += 10 * wig * Math.sin(t * 9);
  mixArm(out, 'F', LOUNGE_F, 1);
  mixArm(out, 'N', LOUNGE_N, 1);
  hands.F = 'relaxed';
  hands.N = 'relaxed';
  a.fbStaff = { free: 0, carry: 0, gone: 1 };
  q.face = 'boss';
  q.glasses = true;
}
function pose(m, a, out, info) {
  if (info?.leg) a.fbLeg = info.leg;
  // (which hand holds her staff: swapped between near and far each time her drawing changes sides)
  if (a.mo) {
    const sx = a.turnSx ?? (a.flip ? -1 : 1);
    const hd = (a.mo.fbHold ??= { side: 'F', sx });
    if (hd.sx !== sx) {
      hd.side = other(hd.side);
      hd.sx = sx;
      swapHandSprings(a);
    }
    a.fbHold = hd.side;
  }
  const q = (a.fb ??= {});
  q.face = 'boss';
  q.glasses = false;
  q.mouth = m.sayMouth ?? null;
  const hands = out ? ownAct(m, a, out, q) : null;
  if (m.lounge && out && hands) {
    lounge(m, a, out, hands, q, a.t ?? 0);
    HANDS.handRig(m, a, Math.max(0, Math.min(0.05, a.dt ?? 0)), hands);
    return;
  }
  // (a cast or a close swipe of hers, over her stance (render/fubuki/moves.js); a studio sheet may ask for one by its
  // face, 'cast-<id>-<seconds>' (or '-r<seconds>' into its release, '-m<seconds>' before a swipe's strike): a name a
  // picture's file can carry)
  if (typeof m.faceTest === 'string' && m.faceTest.startsWith('cast-')) {
    const [, id, at = '0'] = m.faceTest.split('-');
    m.castTest = `${id}@${at.startsWith('r') ? 'rel:' + at.slice(1) : at.startsWith('m') ? '-' + at.slice(1) : at}`;
  }
  const mv = out && hands ? fubukiMoves(m, a, out, a.fbHold ?? 'F') : null;
  a.fbBusy = mv?.w ?? 0;
  if (mv) {
    const T = a.fbHold ?? 'F';
    if (mv.face && mv.w > 0.5) q.face = mv.face;
    // (a move's hand shapes cross-faded over a fifth of a second as its beats change them, never switched in a frame)
    const HB = (a.mo.fbHB ??= {});
    const dtH = Math.max(0, Math.min(0.05, a.dt ?? 0));
    const fade = (job, want) => {
      const e = (HB[job] ??= { to: want, from: want, u: 1, last: want });
      if (e.to !== want) Object.assign(e, { from: e.last, to: want, u: 0 });
      e.u = Math.min(1, e.u + dtH / 0.2);
      e.last = e.u >= 1 ? want : blendShape(e.from, want, smooth01(e.u));
      return e.last;
    };
    if (mv.hands?.S) hands[T] = blendShape(hands[T], fade('S', mv.hands.S), mv.w);
    if (mv.hands?.H) hands[other(T)] = blendShape(hands[other(T)], fade('H', mv.hands.H), mv.w);
    const st = a.fbStaff;
    for (const k of ['free', 'carry', 'tilt']) st[k] = (st[k] ?? 0) + ((mv.staff?.[k] ?? (k === 'tilt' ? 0 : st[k] ?? 0)) - (st[k] ?? 0)) * mv.w;
    a.fbFx = mv.fx;
    a.fbCoatPush = mv.coat;
  } else (a.fbFx = null), (a.fbCoatPush = 0);
  // (her staff's hold eased, never switched in one frame: a move's beat lets go of it, plants it or tips it in a tenth
  // of a second, so it never stops dead or jumps to her hand)
  if (a.fbStaff) {
    const E = (a.mo.fbStE ??= { ...a.fbStaff });
    const dt = Math.max(0, Math.min(0.05, a.dt ?? 0));
    // (on a critically damped spring, so each change starts gently and settles without a bounce; let go of and taken
    // back a little slower than it's lifted or tipped, so it settles where it stands)
    const V = (a.mo.fbStV ??= {});
    for (const key of ['free', 'carry', 'tilt']) {
      const w = key === 'free' ? 11 : 13;
      const x = E[key] ?? 0;
      V[key] = (V[key] ?? 0) + (w * w * ((a.fbStaff[key] ?? 0) - x) - 2 * w * (V[key] ?? 0)) * dt;
      a.fbStaff[key] = E[key] = x + V[key] * dt;
    }
    a.fbStaff.free = Math.max(0, Math.min(1, a.fbStaff.free));
    a.fbStaff.carry = Math.max(0, Math.min(1, a.fbStaff.carry));
  }
  if (m.faceTest && FACES.includes(m.faceTest)) q.face = m.faceTest;
  if (out) q.front = turnAct(a, out);
  // (turning, her hands loosen with her arms' flick out, then close back)
  if (hands && q.front > 0) {
    const mm = midSwing(q.front) * 0.55;
    // (both only loosen a little: her staff hand round her staff, her fist off her hip (opened wide in the turn's tenth of a
    // second, her fingers flicked))
    for (const X of ['F', 'N']) hands[X] = blendShape(hands[X], 'open', mm * 0.3);
  }
  if (out) coatSwing(a, out);
  HANDS.handRig(m, a, Math.max(0, Math.min(0.05, a.dt ?? 0)), hands);
}

const DRESS = {
  id: 'fubuki',
  skin: { lt: L.skin[0], base: L.skin[1], sh: L.skin[2], deep: L.skin[3], ink: INK, guides: false, out: LW },
  liveHead: true,
  noMoves: true,
  // (her coat, draped from her shoulders behind her, under everything: its own outline and then its fill before any of
  // her own outlines, so her body's and arms' outlines still show over it)
  // (each piece named for the part check, tools/partcheck.html, 2026-12-11)
  under2: (ctx, m, a, S, matOf, D) => {
    // (put by while she lounges: lounge())
    if (!shown('coat') || a.fbStaff?.gone) return;
    W.coat(ctx, a, 'line', D);
    W.coat(ctx, a, 'fill', D);
  },
  // (her fight's little effects at her hands, her staff and her head: render/fubuki/bodyfx.js)
  fx: (ctx, m, a, S, matOf, D) => shown('fx') && drawBodyFx(ctx, m, a, D),
  under: {
    // (behind her whole body: the hair behind her head)
    armF: (ctx, a, mode, S, D) => shown('hairBack') && head(ctx, a, mode, D, 'back'),
  },
  over: {
    // (each trouser leg over its sandal, so the hem falls over her foot)
    footFskin: (ctx, a, mode, S, D) => {
      if (shown('sandals')) W.sandal(ctx, a, mode, D, 'F');
      if (shown('trousers')) W.trouserLeg(ctx, a, mode, D, 'F');
    },
    footNskin: (ctx, a, mode, S, D) => {
      if (shown('sandals')) W.sandal(ctx, a, mode, D, 'N');
      if (shown('trousers')) W.trouserLeg(ctx, a, mode, D, 'N');
    },
    torsoSkin: (ctx, a, mode, S, D) => {
      W.torsoWear(ctx, a, mode, D);
      if (shown('fur')) W.fur(ctx, a, mode, D);
    },
    neckSkin: (ctx, a, mode, S, D) => {
      if (shown('neck')) W.neckBand(ctx, a, mode, D);
      // (her neckband's top, for the head check's posture test: tests/human-heads.test.js)
      if (mode === 'fill' && PIECE_LOG.on) {
        ctx.save();
        D.frame(ctx, a, 'chest');
        const c = (x, y) => [(x - D.J.ribs[0]) * D.SC, (y - D.J.ribs[1]) * D.SC];
        const pts = [c(76.5, 43.2), c(80, 43.8), c(84.3, 43.2), c(84.3, 45.2), c(76.5, 45.2)];
        PIECE_LOG.list.push({ pc: { key: 'fb:collar', box: [-1, -1, 1, 1], P: { items: [{ path: { p: pts } }] } }, m: ctx.getTransform(), a: 0 });
        ctx.restore();
      }
    },
    head: (ctx, a, mode, S, D) => shown('head') && head(ctx, a, mode, D, 'front'),
    // (her staff in whichever hand holds it, her fingers closed over it)
    handFskin: (ctx, a, mode) => {
      if (shown('staff') && !a.fbStaff?.gone) drawSceptre(ctx, a, mode, { ink: INK, lw: LW }, 'F');
      if (shown('handF')) HANDS.hand(ctx, a, mode, 'F');
    },
    handNskin: (ctx, a, mode) => {
      if (shown('staff') && !a.fbStaff?.gone) drawSceptre(ctx, a, mode, { ink: INK, lw: LW }, 'N');
      if (shown('handN')) HANDS.hand(ctx, a, mode, 'N');
    },
    // (the fur's near puffs again over her near shoulder, which is drawn after the body)
    armN: (ctx, a, mode, S, D) => shown('fur') && W.fur(ctx, a, mode, D, true),
  },
  // (the part check's seam points: where each trouser leg meets her hips, outfit.js trouserLeg)
  points: (a) => {
    const P = {};
    for (const [k, q] of Object.entries(a.fbLegTop ?? {})) Object.assign(P, { [`legTop${k}a`]: q[0], [`legTop${k}b`]: q[1] });
    return P;
  },
  pose,
  turn: TURN,
  // (in heels: a small heel-to-toe roll; the walk rule's most is 24 degrees)
  footRoll: 0.45,
  // (her hands held poised: they trail only a little at the wrist)
  wristLag: 0.3,
  // (her strut: her hips swaying wide with every step, the rest of her calm, level and unbothered: hardly any bob or
  // rock, her chest and shoulders steady, her head riding level; the player, 2026-12-10: "rework the walk to have a hip
  // sway and the whole body shouldnt move as much ... she kinda looks stiff now")
  strut: { bob: 0.3, roll: 0.35, hips: 2.6, chest: 0.35, head: 0.3, lag: 0.22 },
};
const R = dressRig('queen', DRESS);
const rig = R.rig;
const draw0 = rig.draw;
rig.draw = (ctx, m, a) => {
  ctx.save();
  ctx.scale(BIGK, BIGK);
  a.gaitScale = BIGK;
  if (m.lounge) {
    // (lying back along her lounger, about her hip, which rests on its seat: `m.lounge` the seat's height over the floor)
    const hip = (a.fbLeg ?? 40) * 1.06;
    const seat = (typeof m.lounge === 'number' ? m.lounge : 0) / BIGK;
    const s = m.dir < 0 ? -1 : 1;
    ctx.translate(0, -seat);
    ctx.rotate((-s * LOUNGE_BACK * Math.PI) / 180);
    ctx.translate(0, hip);
  }
  draw0(ctx, m, a);
  ctx.restore();
};
rig.w = Math.round(rig.w * BIGK * 1.3);
rig.h = Math.round(rig.h * BIGK * 1.3);
// Her part checks (tools/partcheck.html, 2026-12-11): her back hair and her coat (draped behind her) under her body and
// clothes; her head and staff seen; each arm meets her body at the shoulder with no line along the seam; her trousers
// one garment where each leg meets her hips; her top and trousers one navy cloth in one light.
const CHECKS = {
  lines: 'outer',
  under: [['hairBack', ['head', 'body', 'top', 'clothes']], ['coat', ['body', 'top', 'belt', 'clothes', 'fur']]],
  visible: [['head', 0.8, 'calm'], ['staff', 0.5, 'all']],
  joins: [
    ['shoulder N', ['armN', 'body', 'top', 'clothes', 'fur'], [['topN', 'shN', 'pitN']], 3, { seamless: true }],
    ['shoulder F', ['armF', 'body', 'top', 'clothes', 'fur'], [['topF', 'shF', 'pitF']], 3, { seamless: true }],
  ],
  garments: [[['clothes', 'trousers'], [['legTopNa', 'legTopNb'], ['legTopFa', 'legTopFb']]]],
  cloth: [[['clothes', 'trousers']]],
};
export const FUBUKI_ART = { pad: 16, walk: 8, idle: 8, attack: 5, stride: R.stride * BIGK, atkMs: [120, 420, 220, 260], draw: R.still, rig, noHop: true, checks: CHECKS };
export const FUBUKI_SIZE = { w: Math.round(R.w * BIGK * 1.08), h: Math.round(R.h * BIGK), speed: Math.round(R.speed * BIGK) };
