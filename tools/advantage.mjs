// Parked (2026-12-13): the duel is paused by the player; kept in place (tests and other tools load some of these), to pick up when duel work starts again.
// The advantage table (2026-12-04, the combat remake: the numbers a training room would show, the
// player: "i dont care if it doesnt make it better for you", so measured here instead). Every Warrior
// move played on Saffron standing still and on Saffron guarding (high, and low with Down), in the
// duel exactly as played (world/duel.js, real key presses), and counted frame by frame: when each of
// them can act again. Advantage = the frames the attacker is free before her (+ she's ahead and
// can go again, - she can be hit first). A knockdown counts from when the one knocked down is up.
//   node tools/advantage.mjs           the table
//   node tools/advantage.mjs --json    as numbers
import { createDuel, tickDuel, startRound } from '../src/world/duel.js';
import { balanceChar } from './balance.mjs';
import './arena.mjs';

const K = (held = [], pressed = []) => ({ held: new Set(held), pressed: new Set(pressed), locked: false });

// Each move: the presses from a standing start ([frame, keys pressed, keys held from then on]).
const at = (n, keys, held = []) => Array.from({ length: n }, (_, i) => [i * 9, keys, held]);
export const MOVES = {
  'Z1': at(1, ['KeyZ']),
  'Z2': at(2, ['KeyZ']),
  'Z3': at(3, ['KeyZ']),
  'Z4': at(4, ['KeyZ']),
  'Z5': at(5, ['KeyZ']),
  'Z6': at(6, ['KeyZ']),
  'up Z': [[0, ['KeyZ'], ['ArrowUp']], [4, [], []]],
  'down Z': [[0, ['KeyZ'], ['ArrowDown']], [4, [], []]],
  'fwd Z': [[0, ['KeyZ'], ['ArrowLeft']], [4, [], []]],
  'grab': [[0, ['KeyC']]],
  ...Object.fromEntries(['Q', 'W', 'E', 'A', 'S', 'D', 'F', 'G'].map((k) => [`skill ${k}`, [[0, [`Key${k}`]]]])),
  'jump Z': [[0, ['Space'], ['Space']], [8, ['KeyZ'], []]],
  'jump down Z': [[0, ['Space'], ['Space']], [8, ['KeyZ'], ['ArrowDown']]],
  'skill T': [[0, ['Space'], ['Space']], [8, ['KeyT'], []]],
};

// Saffron's side, facing Wren: standing, guarding high, guarding low.
const DUMMY = { stand: [], high: ['KeyX'], low: ['KeyX', 'ArrowDown'] };
const free = (w) => !w.reel && !(w.attackTimer > 0) && !(w.lockTimer > 0) && w.body.onGround && !w.dodge && !(w.now < (w.guardUntil ?? -9));

export function measure(name, dummy, gap = 48) {
  const d = createDuel(balanceChar('warrior', 50), balanceChar('warrior', 50), 'zz_duel');
  startRound(d);
  d.phase = 'fight';
  d.t = 1;
  d.b.body.x = d.a.body.x + gap;
  d.a.body.facing = 1;
  d.b.body.facing = -1;
  // (Her guard up long before, so the blow is never a perfect guard.)
  const hold = DUMMY[dummy];
  for (let i = 0; i < 30; i++) tickDuel(d, 1 / 60, K(), K(hold));
  // (Wren's keys are mirrored for her facing: she's on the left facing right, so forward is Right.)
  const presses = MOVES[name].map(([f, p, h]) => [f, p, (h ?? []).map((k) => (k === 'ArrowLeft' ? 'ArrowRight' : k))]);
  const hp0 = d.b.duelHp;
  let held = [];
  let touched = null;
  let blocked = 0;
  let hits = 0;
  let down = false;
  let lastFlash = 0;
  let aFree = null;
  let bFree = null;
  let lastContact = null;
  for (let f = 0; f < 400; f++) {
    const now = presses.filter((x) => x[0] === f);
    for (const x of now) held = x[2] ?? held;
    const g0 = d.b.guard?.hits ?? 0;
    tickDuel(d, 1 / 60, K(held, now.flatMap((x) => x[1])), K(hold));
    const m = d.a.foeMob;
    if ((d.b.guard?.hits ?? 0) > g0) { blocked++; lastContact = f; touched ??= f; }
    if (m && (m.flash ?? 0) > lastFlash + 1e-4) { hits++; lastContact = f; touched ??= f; }
    lastFlash = m?.flash ?? 0;
    if (d.b.reel && (d.b.reel.kind === 'down' || d.b.reel.kind === 'ko')) down = true;
    const done = f > (presses.at(-1)?.[0] ?? 0) + 2;
    if (done && touched != null) {
      aFree = free(d.a) ? aFree ?? f : null;
      bFree = free(d.b) ? bFree ?? f : null;
      if (aFree != null && bFree != null) break;
    }
  }
  return { name, dummy, hits, blocked, dmg: hp0 - d.b.duelHp, down, first: touched, adv: aFree != null && bFree != null ? bFree - aFree : null, aFree, bFree, lastContact };
}

if (process.argv[1]?.endsWith('advantage.mjs')) {
  const rows = [];
  for (const name of Object.keys(MOVES)) {
    const hit = measure(name, 'stand');
    const hi = measure(name, 'high');
    const lo = measure(name, 'low');
    // (Blocked by whichever guard stops it; neither: it beats guarding (a grab, or it went through).)
    const blk = hi.blocked && !hi.hits ? hi : lo.blocked && !lo.hits ? lo : null;
    rows.push({ name, hit, blk, guard: blk === hi ? 'high' : blk === lo ? 'low' : hi.hits || lo.hits ? 'beats guard' : 'missed' });
  }
  if (process.argv.includes('--json')) console.log(JSON.stringify(rows));
  else {
    const sgn = (v) => (v == null ? '  ?' : `${v > 0 ? '+' : ''}${v}`.padStart(3));
    console.log('move          on hit             on block');
    for (const r of rows) {
      const h = r.hit.hits ? `${sgn(r.hit.adv)} ${r.hit.down ? 'down ' : '     '}${String(r.hit.dmg).padStart(5)} dmg` : 'missed          ';
      const b = r.blk ? `${sgn(r.blk.adv)} (${r.guard})` : r.guard;
      console.log(`${r.name.padEnd(13)} ${h.padEnd(18)} ${b}`);
    }
  }
}
