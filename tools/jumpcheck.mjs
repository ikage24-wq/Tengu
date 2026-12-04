// The transition check (2026-12-03, the player: "Also needs to add animation transitions, cuz at the
// end of that clip sword just clips back to hand look for bad transitions"). Plays the duel in node
// with real key presses (her strings, each skill, the tilts, a grab), and every frame works out
// where her hand and the sword's point are drawn (heroPose, exactly as drawHeroBody poses her, then
// bladeOf). Where the pose changes hands (a move starting, cutting into the next, ending, easing
// back to her guard), the hand and the point should carry on from where they were, not jump: a
// jump there is a pop on screen. The cuts themselves are fast on purpose and aren't flagged.
//   node tools/jumpcheck.mjs            the pops, worst first
//   node tools/jumpcheck.mjs --all      every frame of every run (pose, progress, hand, point)
//   node tools/jumpcheck.mjs --json     the pops as numbers (tests/transitions.test.js)
import { createDuel, tickDuel, startRound } from '../src/world/duel.js';
import { heroPose, bladeOf, GUARD_ANGLE, BIG_SWORD } from '../src/render/hero.js';
import { playerPose } from '../src/render/scene.js';
import { wornGear } from '../src/core/character.js';
import { balanceChar } from './balance.mjs';

// How far (px, at her drawn size) the hand and the point may move across a change of pose in one
// frame. A blow's own swing moves the point 15-30 px a frame; easing into or out of one, a few.
// (The point's limit grows with the sword: the giant sword's point, 2026-12-04, BIG_SWORD times as
// far out, moves that much further for the same turn of the hand.)
export const POP = { hand: 4, tip: 10 * BIG_SWORD };
// (A spike: a frame moving this many times more than the frames either side of it.)
const SPIKE = 1.8;

const K = (held = [], pressed = []) => ({ held: new Set(held), pressed: new Set(pressed), locked: false });
const NONE = K();

// The runs: each a list of [frame, keys pressed, keys held through it] from a standing start, and
// how many frames to play.
const step = (n, keys, held = []) => Array.from({ length: n }, (_, i) => [i * 9, keys, held]);
export const RUNS = {
  'Z once': [step(1, ['KeyZ']), 70],
  'Z twice': [step(2, ['KeyZ']), 80],
  'Z three': [step(3, ['KeyZ']), 90],
  'Z four': [step(4, ['KeyZ']), 110],
  'Z string': [step(6, ['KeyZ']), 140],
  'up Z': [[[0, ['KeyZ'], ['ArrowUp']]], 80],
  'down Z': [[[0, ['KeyZ'], ['ArrowDown']]], 80],
  'forward Z': [[[0, ['KeyZ'], ['ArrowRight']]], 80],
  'grab': [[[0, ['KeyC']]], 120],
  'guard': [[[0, ['KeyX'], ['KeyX']], [30, [], []]], 70],
  ...Object.fromEntries(['KeyQ', 'KeyW', 'KeyE', 'KeyA', 'KeyS', 'KeyD', 'KeyF', 'KeyG'].map((k) => [`skill ${k.slice(3)}`, [[[0, [k]]], 130]])),
  // In the air and landing: a jump attack each way, Comet Dive, and a jump attack landing early.
  'jump Z': [[[0, ['Space'], ['Space']], [8, ['KeyZ'], []]], 90],
  'jump up Z': [[[0, ['Space'], ['Space']], [8, ['KeyZ'], ['ArrowUp']]], 90],
  'jump down Z': [[[0, ['Space'], ['Space']], [8, ['KeyZ'], ['ArrowDown']]], 90],
  'jump forward Z': [[[0, ['Space'], ['Space']], [8, ['KeyZ'], ['ArrowRight']]], 90],
  'jump back Z': [[[0, ['Space'], ['Space']], [8, ['KeyZ'], ['ArrowLeft']]], 90],
  'late jump Z': [[[0, ['Space'], ['Space']], [26, ['KeyZ'], []]], 90],
  'skill T': [[[0, ['Space'], ['Space']], [8, ['KeyT'], []]], 110],
  // Walking off out of a move, and a move out of a walk.
  'Z then walk': [[[0, ['KeyZ']], [24, [], ['ArrowLeft']], [50, [], []]], 90],
  'walk then Z': [[[0, [], ['ArrowLeft']], [20, ['KeyZ'], []]], 80],
  'Z Z then Q': [[[0, ['KeyZ']], [9, ['KeyZ']], [18, ['KeyQ']]], 130],
  'Z then W': [[[0, ['KeyZ']], [9, ['KeyW']]], 130],
  'Z Z then G': [[[0, ['KeyZ']], [9, ['KeyZ']], [18, ['KeyG']]], 130],
};

const fresh = () => {
  const a = balanceChar('warrior', 50);
  const b = balanceChar('warrior', 50);
  const d = createDuel(a, b, 'zz_duel');
  startRound(d);
  d.phase = 'fight';
  d.t = 1;
  d.b.body.x = d.a.body.x + 48;
  return d;
};

// Her hand and the point this frame, as drawn (null when she's in a pose with no weapon pose to
// measure: walking, in the air between moves, reeling).
function sample(w, look, gear, before = null) {
  const p = playerPose(w);
  const state = { ...p, time: w.now, facing: 1, ready: true, home: true, urgent: true };
  const { state: st, pose, moved } = heroPose(look, gear, state);
  let mv = moved;
  // Standing on guard: the guard the stance holds (hero.js paintHero `guard`; READY_SETTLE is it).
  if (!mv && pose === 'idle') mv = { weapon: GUARD_ANGLE.sword, arm: 14, reach: 9.7, lift: 0, lunge: 0, tilt: 0, turn: 1, stretch: 1 };
  if (!mv) return { pose, p: st.progress, at: null };
  const b = bladeOf(look, gear, mv, pose, st.progress ?? 0, st.dur ?? 0.35, 1, 1, { aloft: st.aloft, floorGap: st.floorGap, hit: st.hit, fin: st.fin });
  if (!b) return { pose, p: st.progress, at: null };
  // (And the move on its own, not eased from the last or to the guard: how far it moves by itself.)
  const own = heroPose(look, gear, { ...state, from: null, settle: null, ready: false, home: false }).moved;
  const solo = own ? bladeOf(look, gear, own, pose, st.progress ?? 0, st.dur ?? 0.35, 1, 1, { aloft: st.aloft, floorGap: st.floorGap, hit: st.hit, fin: st.fin }) : null;
  // (The move it cut in on, on its own where it was cut: it moves on a frame by itself too.)
  const was = st.from && st.blend < 1 ? heroPose(look, gear, { ...state, pose: st.from.kind, progress: st.from.progress, dur: st.from.dur, hit: st.from.hit, last: st.from.last, fin: st.from.fin, from: null, settle: null, ready: false, home: false }).moved : null;
  // (In the air or not as it was then: landing out of a dive, it was drawn with no floor under it.)
  const left = was ? bladeOf(look, gear, was, st.from.kind, st.from.progress, st.from.dur, 1, 1, { aloft: before?.aloft ?? st.aloft, floorGap: before?.floorGap ?? st.floorGap, hit: st.from.hit, fin: st.from.fin }) : null;
  const tag = st.settle != null ? `settle ${st.settle.toFixed(2)}` : st.from && st.blend < 1 ? `from ${st.from.kind} ${Math.max(0, st.blend).toFixed(2)}` : '';
  return { pose, p: st.progress, tag, aloft: st.aloft, floorGap: st.floorGap, at: { hand: b.hand, tip: b.tip }, solo: solo && { hand: solo.hand, tip: solo.tip }, left: left && { hand: left.hand, tip: left.tip }, fromKind: st.from?.kind };
}

const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

export function play(name) {
  const [presses, frames] = RUNS[name];
  const d = fresh();
  const look = d.a.char.appearance;
  const gear = wornGear(d.a.char);
  // (Standing on guard a few frames first, sampled too: the press out of the guard is a change of pose.)
  const out = [];
  for (let i = -6; i < 0; i++) {
    tickDuel(d, 1 / 60, NONE, NONE);
    out.push({ f: i, ...sample(d.a, look, gear, out[out.length - 1]) });
  }
  let held = [];
  for (let f = 0; f < frames; f++) {
    const now = presses.filter((x) => x[0] === f);
    for (const x of now) held = x[2] ?? held;
    tickDuel(d, 1 / 60, K(held, now.flatMap((x) => x[1])), NONE);
    out.push({ f, ...sample(d.a, look, gear, out[out.length - 1]) });
  }
  return out;
}

// The pops in a run: frames where the hand or point jumped by more than the move itself moves.
export function popsOf(name) {
  const fr = play(name);
  const pops = [];
  for (let i = 1; i < fr.length; i++) {
    const a = fr[i - 1];
    const b = fr[i];
    if (!a.at || !b.at) continue;
    // (Every frame, not only where the pose changes: an ease (out of the last move, out of the
    // guard, on into it, `homeward`) must never add a jump of its own on top of the move either.)
    const changed = a.pose !== b.pose || a.tag.split(' ')[0] !== b.tag.split(' ')[0] || (b.p ?? 0) < (a.p ?? 0) - 0.01;
    if (!changed && !(a.pose === b.pose && a.solo && b.solo)) continue;
    // (Less what the move itself moves between those frames, when it's the same move: a cut landing
    // just as the ease from the last move ends is its own swing, not a pop.)
    // (Or, cutting in, what the last move moved on its own from that frame to where it was cut.)
    const same = a.pose === b.pose && a.solo && b.solo;
    const cut = !same && b.fromKind === a.pose && a.solo && b.left;
    const own = same ? [a.solo, b.solo] : cut ? [a.solo, b.left] : null;
    const hand = dist(a.at.hand, b.at.hand) - (own ? dist(own[0].hand, own[1].hand) : 0);
    const tip = dist(a.at.tip, b.at.tip) - (own ? dist(own[0].tip, own[1].tip) : 0);
    // (Inside a move an ease has to carry the blade somewhere, a few frames of travel: it's a pop
    // only as a spike, a frame moving far more than the frames either side of it.)
    if (!changed) {
      const step = (x, y, k) => (x?.at && y?.at ? dist(x.at[k], y.at[k]) : 0);
      const spike = (k, lim) => dist(a.at[k], b.at[k]) > SPIKE * Math.max(lim, step(fr[i - 2], a, k), step(b, fr[i + 1], k));
      if (!((hand > POP.hand && spike('hand', POP.hand)) || (tip > POP.tip && spike('tip', POP.tip)))) continue;
    }
    if (hand > POP.hand || tip > POP.tip) pops.push({ run: name, f: b.f, from: `${a.pose} ${a.p?.toFixed(2) ?? ''} ${a.tag}`.trim(), to: `${b.pose} ${b.p?.toFixed(2) ?? ''} ${b.tag}`.trim(), hand: Math.round(hand), tip: Math.round(tip) });
  }
  return pops;
}

if (process.argv[1]?.endsWith('jumpcheck.mjs')) {
  if (process.argv.includes('--all')) {
    for (const name of Object.keys(RUNS)) {
      console.log(`\n== ${name}`);
      for (const x of play(name)) console.log(String(x.f).padStart(3), x.pose.padEnd(12), (x.p?.toFixed(2) ?? '').padEnd(5), (x.tag ?? '').padEnd(22), x.at ? `hand ${x.at.hand.map(Math.round)} tip ${x.at.tip.map(Math.round)}` : '-');
    }
  } else {
    const all = Object.keys(RUNS).flatMap(popsOf).sort((a, b) => b.tip + b.hand * 3 - (a.tip + a.hand * 3));
    if (process.argv.includes('--json')) console.log(JSON.stringify(all));
    else {
      for (const x of all) console.log(`${x.run.padEnd(12)} f${String(x.f).padStart(3)}  ${x.from.padEnd(30)} -> ${x.to.padEnd(30)} hand ${String(x.hand).padStart(3)}  point ${String(x.tip).padStart(3)}`);
      console.log(`${all.length} pops`);
    }
  }
}
