// Parked (2026-12-13): the duel is paused by the player; kept in place (tests and other tools load some of these), to pick up when duel work starts again.
// The combo finder (2026-12-04, the player: "simulate a lot of duels ... practice spacing, combing,
// juggling, throwing into wall and keeping the combo up ... learning in a way that looks insanely
// pro"). From each opener, in the duel exactly as played (real key presses into world/duel.js), it
// tries every follow-up (each Z direction, each skill, a grab, a jump and every air blow, a second
// jump) at the earliest moment it comes out and a beat later, keeps only TRUE combos (she's never
// free between blows: her reel never ends), and keeps the best few at each length (a beam search).
// Midscreen and with her back to the wall.
//   node tools/combofinder.mjs                   every opener, both places (one process each)
//   node tools/combofinder.mjs one <opener> <place>   (what each process runs)
// Writes tools/data/combos.json: the best routes per opener and place, with damage, hits, whether
// it ends with her down, and who's free first after it.
import { fork } from 'node:child_process';
import { writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createDuel, tickDuel, startRound } from '../src/world/duel.js';
import { balanceChar } from './balance.mjs';
import './arena.mjs';

const TICK = 1 / 60;
const K = (held = [], pressed = []) => ({ held: new Set(held), pressed: new Set(pressed), locked: false });
// (Damage rolls are random: seeded the same for every replay, so a route plays the same each time.)
function seedRandom(seed) {
  let s = seed >>> 0;
  Math.random = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// The presses: `d` arrows (F her facing, B behind her, T toward Saffron, U, D), `k` the key, `hold`
// frames the keys stay held after (a full jump), `air` only in the air, `ground` only on the floor.
const A = (name, d, k, extra = {}) => ({ name, d, k, ...extra });
export const ACTIONS = [
  A('Z', [], 'KeyZ', { ground: true }),
  A('fZ', ['F'], 'KeyZ', { ground: true }),
  A('uZ', ['U'], 'KeyZ', { ground: true }),
  A('dZ', ['D'], 'KeyZ', { ground: true }),
  // (The specials, 2026-12-04: the Special key with the arrow that picks it, floor or air.)
  A('nB', [], 'KeyA'),
  A('sB', ['F'], 'KeyA'),
  A('uB', ['U'], 'KeyA'),
  // (Reel Cut, the down special since 2026-12-04: a low, and a chop down in the air.)
  A('dB', ['D'], 'KeyA'),
  A('grab', [], 'KeyC', { ground: true }),
  // (The throws, 2026-12-04: C again with the arrow, only while holding her.)
  A('thF', ['F'], 'KeyC', { throw: true }),
  A('thB', ['B'], 'KeyC', { throw: true }),
  A('thU', ['U'], 'KeyC', { throw: true }),
  A('thD', ['D'], 'KeyC', { throw: true }),
  A('jump', ['T'], 'Space', { ground: true, hold: 14 }),
  A('hop', ['T'], 'Space', { ground: true, hold: 2 }),
  A('jumpUp', [], 'Space', { ground: true, hold: 14 }),
  A('nair', [], 'KeyZ', { air: true }),
  A('fair', ['F'], 'KeyZ', { air: true }),
  A('bair', ['B'], 'KeyZ', { air: true }),
  A('uair', ['U'], 'KeyZ', { air: true }),
  A('dair', ['D'], 'KeyZ', { air: true }),
  A('jump2', ['T'], 'Space', { air: true, hold: 10 }),
];
const BY = Object.fromEntries(ACTIONS.map((a) => [a.name, a]));
// (Pressed at once, or held back this many frames first: a juggle often wants her a little lower.)
// (Up to 10 presses deep, was 7, 2026-12-04: room for the long juggles.)
const DELAYS = [0, 8, 16, 24];
// Only what a player can do (the player 2026-12-04: "make it player realistic plays, that a real
// player can do"): every press must still work pressed up to `SLACK` frames late, never only on one
// exact frame.
export const SLACK = 4;
// (And the first press after the opener only once she could have seen it land: a player's hit
// confirm, about this many frames after the blow.)
export const CONFIRM = 13;

export const OPENERS = ['Z', 'fZ', 'uZ', 'dZ', 'sB', 'uB', 'nB', 'dB', 'grab', 'jumpin', 'Tin', 'stool'];
// (How far apart they start for each opener: in reach of its first blow, as the brain would stand.)
const GAP = { Z: 60, fZ: 62, uZ: 44, dZ: 56, sB: 120, uB: 44, nB: 160, dB: 80, grab: 40, jumpin: 90, Tin: 150, stool: 48 };
export const PLACES = { mid: null, wall: 60 };

function setup(opener, place) {
  seedRandom(12345);
  const d = createDuel(balanceChar('warrior', 50), balanceChar('warrior', 50), 'zz_duel');
  startRound(d);
  d.phase = 'fight';
  d.t = 1;
  const W = d.a.map.width;
  // (At the wall: Saffron with her back to the right-hand end, Wren coming at her from the left.)
  const bx = PLACES[place] == null ? W / 2 + 40 : W - PLACES[place];
  d.b.body.x = bx;
  d.a.body.x = bx - GAP[opener];
  d.a.body.facing = 1;
  d.b.body.facing = -1;
  for (let i = 0; i < 6; i++) tickDuel(d, TICK, K(), K());
  return d;
}

const keysOf = (d, a) => {
  const w = d.a;
  const toward = Math.sign(d.b.body.x - w.body.x) || w.body.facing;
  const arrow = (s) => (s > 0 ? 'ArrowRight' : 'ArrowLeft');
  return a.d.map((x) => (x === 'F' ? arrow(w.body.facing) : x === 'B' ? arrow(-w.body.facing) : x === 'T' ? arrow(toward) : x === 'U' ? 'ArrowUp' : 'ArrowDown'));
};

// Plays `seq` ([[action name, delay], ...]) after the opener; returns what happened, or null if a
// press never came out or a blow after the first missed or she got free before it.
export function play(opener, place, seq, { log = false, drift = 0 } = {}) {
  const d = setup(opener, place);
  const w = d.a;
  const v = d.b;
  const m = () => w.foeMob;
  const hp0 = v.duelHp;
  const x0 = v.body.x;
  let hits = 0;
  let lastFlash = m()?.flash ?? 0;
  let firstHit = null;
  let freedAt = null;
  let walls = 0;
  let wallSeen = 0;
  let dmg3 = null;
  let airHits = 0;
  let f = 0;
  const step = (held, pressed) => {
    const wasWall = wallSeen;
    // (Petal Flip's opener is the counter: she jabs into the stance, a few frames after it's up.)
    // (`drift`: knocked up, she steers in the air away from her (1) or in toward her (-1), as a
    // player does (duelbrain.js escapeKeys); a juggle must still work.)
    const away = Math.sign(v.body.x - w.body.x) || 1;
    const steer = drift && v.reel?.kind === 'air' ? [away * drift > 0 ? 'ArrowRight' : 'ArrowLeft'] : [];
    tickDuel(d, TICK, K(held, pressed), opener === 'F' && f === 3 ? K([], ['KeyZ']) : K(steer));
    f++;
    if (log) console.log(f, w.grab?.phase ?? '-', w.pose?.kind ?? '-', w.body.onGround ? 'G' : 'A', 'foe', v.reel?.kind ?? '-', Math.round(m()?.air ?? 0), 'hits', hits);
    const fl = m()?.flash ?? 0;
    if (fl > lastFlash + 1e-4) {
      // (A footstool opener is one only if she bounced off the head before anything landed.)
      if (!hits && opener === 'stool' && v.stooledAt == null) return 'free';
      hits++;
      // (Caught off the floor: a juggle.)
      if ((m()?.air ?? 0) > 20) airHits++;
      firstHit ??= f;
      if (freedAt != null) return 'free';
    }
    lastFlash = fl;
    if (firstHit != null && !v.reel && freedAt == null) freedAt = f;
    if (v.reel && freedAt != null && hits) return 'free';
    if (m()?.wallHit && m().wallHit !== wasWall) {
      wallSeen = m().wallHit;
      walls++;
    }
    return null;
  };
  // The opener.
  // (From a jump: the first air blow is the search's to find, its timing too.)
  const open = opener === 'jumpin' || opener === 'Tin' || opener === 'stool' ? [['jump', 0]] : [[opener, 0]];
  const all = [...open, ...seq];
  const marks = [];
  let confirmed = false;
  let confirmAt = null;
  for (let i = 0; i < all.length; i++) {
    const [name, delay] = all[i];
    const a = BY[name];
    // (The first press after the first blow waits for the confirm: seen to land first. After a jump
    // it's not a blow yet: pressed blind, as a player does.)
    if (i >= 1 && !confirmed && BY[all[i - 1][0]].k !== 'Space') {
      // (A grab's opener lands as the catch: held, the throw comes next.)
      const caught = () => opener === 'grab' && i === 1 && w.grab?.phase === 'hold';
      for (let k = 0; k < 60 && !hits && !caught(); k++) if (step([], []) === 'free') return null;
      if (!hits && !caught()) return null;
      if (!(opener === 'grab' && i === 1)) for (let k = 0; k < CONFIRM; k++) if (step([], []) === 'free') return null;
      confirmed = true;
      confirmAt = i;
    }
    // (The footstool opener: up off her head first, then the rest.)
    if (opener === 'stool' && i === 1) {
      for (let k = 0; k < 80 && v.stooledAt == null; k++) if (step([], []) === 'free') return null;
      if (v.stooledAt == null) return null;
    }
    // (Waiting in the air for an air blow, she drifts in toward Saffron, as a jump-in does: let go
    // of the arrows, she hung where she jumped and the jump-ins never reached.)
    const drift = a.air && !w.body.onGround ? keysOf(d, { d: ['T'] }) : [];
    for (let k = 0; k < delay; k++) if (step(drift, []) === 'free') return null;
    const serial = w.stepSerial;
    const grabbed = Boolean(w.grab);
    const wasGround = w.body.onGround;
    const jumped = w.airJumped;
    if (a.ground && !w.body.onGround) return null;
    if (Boolean(a.throw) !== (w.grab?.phase === 'hold')) return null;
    if (a.air && w.body.onGround) return null;
    const hitsBefore = hits;
    let started = false;
    for (let k = 0; k < 50 && !started; k++) {
      const held = keysOf(d, a);
      if (step(a.k === 'Space' ? [...held, 'Space'] : held, [a.k]) === 'free') return null;
      started = a.k === 'Space' ? (wasGround ? !w.body.onGround : w.airJumped && !jumped) : a.throw ? !w.grab || w.grab.phase === 'throw' : a.k === 'KeyC' ? Boolean(w.grab) && !grabbed : w.stepSerial !== serial;
    }
    if (!started) return null;
    for (let k = 0; k < (a.hold ?? 0); k++) if (step([...keysOf(d, a), 'Space'], []) === 'free') return null;
    marks.push({ i, hitsBefore });
    // (Every blow after the opener must land: a press that missed isn't a combo.)
    if (i > open.length) {
      const prev = marks[i - 1];
      const pa = BY[all[i - 1][0]];
      if (pa.k !== 'Space' && hitsBefore <= prev.hitsBefore) return null;
    }
  }
  // Run out the last one: till both are free, or a while.
  let aFree = null;
  let bFree = null;
  let down = false;
  for (let k = 0; k < 240; k++) {
    if (step([], []) === 'free') return null;
    if (v.reel?.kind === 'down') down = true;
    // (Free: able to start something new, as the brain reads it: duelbrain.js free.)
    const fa = !w.reel && !w.grab && w.body.onGround && !(w.lockTimer > 0) && (!w.pose || w.now >= (w.basicReadyAt ?? -9));
    const fb = !v.reel && v.body.onGround;
    if (fa) aFree ??= f;
    else aFree = null;
    // (Her free only from after the blow that caught her: before it lands she's free too.)
    if (fb && firstHit != null) bFree ??= f;
    else bFree = null;
    if (aFree != null && bFree != null) break;
  }
  const lastName = all.at(-1)[0];
  if (BY[lastName].k !== 'Space' && hits <= marks.at(-1).hitsBefore) return null;
  if (!hits) return null;
  return {
    dmg: Math.round(hp0 - v.duelHp), hits, airHits, specials: all.filter(([n]) => /^[nsud]B$/.test(n)).length, dmg3: dmg3 ?? Math.round(hp0 - v.duelHp), down, walls,
    adv: aFree != null && bFree != null ? bFree - aFree : null,
    carry: Math.round(v.body.x - x0),
    frames: f,
    // (Where the confirm came: the presses before it open, the ones from it on follow a seen hit.)
    confirmAt: confirmAt == null ? null : confirmAt - open.length,
  };
}

// The beam: the best `beam` combos at each length, each grown by every press and delay.
export function search(opener, place, { depth = 10, beam = 10 } = {}) {
  // (A knockdown at its end is worth something, and so is being free first. `dmg3` is the whole
  // combo's since the combo breaker went, 2026-12-04.)
  // (2026-12-04, the player: "i want the ai to be trained on long juggles sick combos": damage
  // alone picked short strings of specials; now every blow counts, a blow on her off the floor (a
  // juggle) more, and leaning on specials past two costs, so the long, varied juggles rise.)
  const score = (r) => (r.dmg3 ?? r.dmg) + 0.4 * (r.dmg - (r.dmg3 ?? r.dmg)) + (r.down ? 120 : 0) + Math.max(-60, Math.min(60, r.adv ?? -30)) * 3 + 150 * r.hits + 200 * (r.airHits ?? 0) - 300 * Math.max(0, (r.specials ?? 0) - 2);
  const r0 = play(opener, place, []);
  // (A grab alone lands its throw only once the hold runs out: a pressed throw is no extra blow on
  // it, so the grab's search grows from nothing.)
  let front = [{ seq: [], r: r0 && opener !== 'grab' ? r0 : { hits: 0, dmg: 0 } }];
  const best = r0 ? [...front] : [];
  for (let dep = 0; dep < depth && front.length; dep++) {
    const next = [];
    const seen = new Set();
    for (const x of front) {
      // (A throw goes at once: held back it reads as a slow grab, the player 2026-12-04, "faster grabs,
      // rn it holds the grabs".)
      for (const a of ACTIONS) for (const dl of a.throw ? [0] : DELAYS) {
        const seq = [...x.seq, [a.name, dl]];
        const r = play(opener, place, seq);
        if (!r || r.hits <= x.r.hits && BY[a.name].k !== 'Space') continue;
        // (And pressed a little late: still a combo, near enough as good.)
        const late = play(opener, place, [...x.seq, [a.name, dl + SLACK]]);
        if (!late || late.hits < r.hits) continue;
        // (And whichever way she steers in the air: 2026-12-04, juggles found on someone who never
        // steered broke apart in real duels halfway through.)
        if ((r.airHits ?? 0) > (x.r.airHits ?? 0) && [1, -1].some((dr) => (play(opener, place, seq, { drift: dr })?.hits ?? 0) < r.hits)) continue;
        const key = `${r.dmg}|${r.hits}|${r.frames}`;
        if (seen.has(key)) continue;
        seen.add(key);
        next.push({ seq, r });
      }
    }
    next.sort((p, q) => score(q.r) - score(p.r));
    front = next.slice(0, beam);
    best.push(...front);
  }
  best.sort((p, q) => score(q.r) - score(p.r));
  return best.slice(0, 60).map((x) => ({ opener, place, seq: x.seq, ...x.r, score: Math.round(score(x.r)) }));
}

const me = fileURLToPath(import.meta.url);
if (process.argv[1] === me) {
  if (process.argv[2] === 'one') {
    const out = search(process.argv[3], process.argv[4]);
    process.send?.(out);
    if (!process.send) console.log(JSON.stringify(out, null, 1));
  } else {
    const jobs = OPENERS.flatMap((o) => Object.keys(PLACES).map((p) => [o, p]));
    const results = [];
    let running = 0;
    const LIMIT = 8;
    await new Promise((done) => {
      const next = () => {
        while (running < LIMIT && jobs.length) {
          const [o, p] = jobs.shift();
          running++;
          const c = fork(me, ['one', o, p]);
          c.on('message', (m) => results.push(...m));
          c.on('exit', () => {
            running--;
            console.log(`done ${o} ${p} (${jobs.length} left)`);
            if (!jobs.length && !running) done();
            else next();
          });
        }
      };
      next();
    });
    mkdirSync(new URL('./data/', import.meta.url), { recursive: true });
    writeFileSync(new URL('./data/combos.json', import.meta.url), JSON.stringify(results, null, 1));
    // The rival brain's routes (world/duelbrain.js): the best three per opener and place, each the
    // presses after the opener ([action, delay]), `confirmAt` the first one that waits to see a hit.
    const learned = {};
    for (const p of Object.keys(PLACES)) {
      learned[p] = {};
      for (const o of OPENERS) {
        // (Three different combos, not one combo at three timings: the best, then the best that goes
        // on a different way from the first press, then the best of any other presses. 2026-12-04,
        // the player: "fix all": one route each and the down air in most, the fights looked samey.)
        const all = results.filter((x) => x.opener === o && x.place === p);
        const names = (x) => x.seq.map(([n]) => n).join(' ');
        const list = [];
        const add = (ok) => { const x = all.find((c) => !list.includes(c) && ok(c)); if (x) list.push(x); };
        add(() => true);
        add((c) => c.seq[0]?.[0] !== list[0]?.seq[0]?.[0]);
        add((c) => list.every((l) => names(l) !== names(c)));
        add((c) => !list.includes(c));
        list.length = Math.min(3, list.length);
        if (list.length) learned[p][o] = list.map((x) => ({ seq: x.seq, confirmAt: x.confirmAt, dmg: x.dmg, dmg3: Math.round(x.dmg3), hits: x.hits, down: x.down }));
      }
    }
    writeFileSync(new URL('../src/world/duel-routes.js', import.meta.url), `// The rival brain's combos, found by tools/combofinder.mjs (do not edit by hand: run it again).
// Per place ('mid', or 'wall': her back to the arena's end) and opener, the best few TRUE combos a
// player can do (each press still works a few frames late; the first after the opening blow only
// once it's seen to land): the presses after the opener, [action, frames held back first].
export const LEARNED = ${JSON.stringify(learned)};
// How far apart each opener starts (an air opener from the jump itself), as the finder had them.
export const GAPS = ${JSON.stringify(GAP)};
export const CONFIRM = ${CONFIRM};
`);
    for (const o of OPENERS) for (const p of Object.keys(PLACES)) {
      const r = results.filter((x) => x.opener === o && x.place === p)[0];
      if (r) console.log(`${o.padEnd(7)} ${p.padEnd(5)} ${String(r.dmg).padStart(5)} dmg ${String(r.hits).padStart(2)} hits  3-hit ${String(r.dmg3).padStart(5)}  ${r.down ? 'down' : '    '} adv ${r.adv ?? '?'}  ${r.seq.map(([n, dl]) => n + (dl ? `+${dl}` : '')).join(' ')}`);
    }
  }
}
