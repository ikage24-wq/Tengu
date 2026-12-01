// Boss fights made in Tengu Studio's Fight maker (2026-12-01): a fight is mechanic cards on a timeline, in phases
// that start at health marks, saved as data (data/fights/made/<id>.js). Each card is one of the mechanics library's
// patterns (world/mechanics.js, docs/mechanics.md) with its warning time kept as the library tuned it, so every card
// stays fair to a human (tools/studio/core/dodgecheck.js); a fight only renames its casts, writes its own callouts
// and sets the wait before each. A boss uses one with `mech: 'made:<id>'` in its def (world/dungeon.js bossMove);
// the blank boss room fights it with ?boss=made:<id>.
import { MECH_TRAINER, enrage } from './mechanics.js';
import { runRotation, raidwide, stack, out, donut, healerOf } from './bossfight.js';
import { callout } from './dungeon.js';
import { MADE_FIGHTS } from '../data/fights/made/index.js';

// Which shelf each card sits on in the maker, and its little picture.
const SHELF = {
  checkerboard: ['out', '🏁'], rain: ['out', '🌧'], exaflare: ['out', '🔥'], 'low-sweep': ['out', '〰'], 'high-sweep': ['out', '🌈'],
  shockwave: ['out', '🌊'], bait: ['out', '🎯'], chase: ['out', '👣'], puddles: ['out', '💧'], cover: ['out', '🗿'],
  'high-and-low': ['out', '↕'], 'cleave-and-its-echo': ['out', '👯'], memory: ['out', '🧠'], knockback: ['out', '💨'],
  'draw-in': ['out', '🌀'], gale: ['out', '🍃'], 'gravity-well': ['out', '🕳'], crumble: ['out', '🧱'], flood: ['out', '🌊'],
  towers: ['together', '🗼'], partners: ['together', '👫'], 'line-stack': ['together', '➖'], proximity: ['together', '📡'],
  bomb: ['together', '💣'], 'hot-potato': ['together', '🌰'], tether: ['together', '🔗'], 'sun-and-moon': ['together', '🌗'],
  'limit-cut': ['together', '🔢'], freeze: ['together', '🧊'], 'keep-moving': ['together', '🏃'], gaze: ['together', '👀'],
  split: ['together', '⚖'], bleed: ['together', '🩹'],
  fixate: ['adds', '👻'], caster: ['adds', '🎤'], orbs: ['adds', '🔮'], shield: ['adds', '🛡'], 'break-bar': ['adds', '💥'],
  'lights-out': ['adds', '🌑'], 'add-wave': ['adds', '🐣'],
  'tank-hit': ['basics', '🔨'], spread: ['basics', '✳'],
};
export const SHELVES = [
  ['basics', 'Basics', 'the everyday hits: on the tank, on everyone, keep apart, gather up'],
  ['out', 'Get out of it', 'something lands on the floor: read it and move'],
  ['together', 'Do it together', 'the group has to work it out between them'],
  ['adds', 'Adds and timers', 'helpers, shields and bars to beat in time'],
];
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// The basics the library's practice rotation doesn't have.
const BASICS = [
  { gap: 2.6, cast: 'Raidwide', dur: 2.6, pose: 'attack', sub: 'A hit on everyone: healer, get ready!', run: (w, m) => raidwide(w, m, 80, 2.6), icon: '🎆' },
  { gap: 2.6, cast: 'Stack', dur: 3, pose: 'attack', sub: 'Gather up on the marker: share the hit!', run: (w, m, up) => stack(w, m, healerOf(up), 260, 3, Math.min(3, up.length)), icon: '🤝' },
  { gap: 2.4, cast: 'Get Out', dur: 2.8, pose: 'attack', sub: 'Away from her!', run: (w, m) => out(w, m, 150, 160, 2.8), icon: '⭕' },
  { gap: 2.4, cast: 'Get In', dur: 2.8, pose: 'attack', sub: 'In close to her!', run: (w, m) => donut(w, m, 90, 420, 160, 2.8), icon: '🍩' },
  { gap: 2.6, cast: 'Tank Buster', dur: 2.6, pose: 'attack', sub: 'A big hit on the tank!', run: (w, m, up) => MECH_TRAINER.find((s) => s.cast === 'Tank Hit').run(w, m, up), hidden: true },
];

let cards = null;
// Every card: { id, name, shelf, icon, cast, sub, gap, dur, pose, run }. (Built on first use: the library's
// rotation is read after every module has loaded.)
export function fightCards() {
  if (cards) return cards;
  cards = {};
  for (const s of [...BASICS, ...MECH_TRAINER]) {
    if (s.hidden) continue;
    const id = slug(s.cast);
    const [shelf, icon] = SHELF[id] ?? ['basics', s.icon ?? '✨'];
    cards[id] = { ...s, id, name: s.cast.replace(' (and its Echo)', ' + Echo'), shelf, icon: s.icon ?? icon };
  }
  return cards;
}

// A made fight's phases as rotations the engine runs (world/bossfight.js runRotation): the same list objects every
// time, so a phase only restarts when it really changes.
const built = new WeakMap();
export function madeLists(spec) {
  if (built.has(spec)) return built.get(spec);
  const C = fightCards();
  const phases = [...(spec.phases ?? [])]
    .sort((a, b) => (b.at ?? 1) - (a.at ?? 1))
    .map((p) => ({
      at: p.at ?? 1,
      list: (p.steps ?? [])
        .filter((s) => C[s.card])
        .map((s) => ({ ...C[s.card], cast: s.cast || C[s.card].cast, sub: s.sub ?? C[s.card].sub, gap: s.gap ?? C[s.card].gap })),
    }))
    .filter((p) => p.list.length);
  built.set(spec, phases);
  return phases;
}

// The phase a boss is in at health fraction `frac`: the last one whose mark it has passed.
export function phaseAt(phases, frac) {
  let cur = phases[0];
  for (const p of phases) if (frac <= p.at + 1e-6) cur = p;
  return cur;
}

// How long one go round a phase takes (s): every wait and every cast.
export const loopSecs = (list) => list.reduce((t, s) => t + (s.gap ?? 2) + (s.dur ?? 0), 0);

export const madeId = (mech) => (typeof mech === 'string' && mech.startsWith('made:') ? mech.slice(5) : null);

// The boss's turn (world/dungeon.js bossMove): true while it casts.
export function madeBoss(world, m, up, dt) {
  const spec = MADE_FIGHTS[madeId(m.def.mech)] ?? globalThis.__tenguMadeFight?.(madeId(m.def.mech));
  if (!spec) return false;
  const phases = madeLists(spec);
  if (!phases.length) return false;
  m.mech ??= {};
  if (spec.enrage && !m.mech.enraged) {
    m.mech.enraged = true;
    enrage(world, m, { soft: spec.enrage, hard: spec.enrage + 60 });
  }
  const p = phaseAt(phases, m.hp / m.def.hp);
  if (m.mech.phaseAt !== p.at) {
    // (a new phase: its name called out, if it has one)
    const named = (spec.phases ?? []).find((q) => (q.at ?? 1) === p.at)?.name;
    if (m.mech.phaseAt != null && named) callout(world, named, spec.phases.find((q) => (q.at ?? 1) === p.at)?.sub ?? '');
    m.mech.phaseAt = p.at;
  }
  return runRotation(world, m, p.list, up, dt);
}
