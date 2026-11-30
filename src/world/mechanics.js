// The boss mechanics library (2026-11-30, the player: "deep deep deep search world of warcraft raids/dungeons/
// final fantasy 14/guild wars 2/ but dont just add them in, optimize them for this 2d game so they fit, legit add
// all of them, so we can have better raids and dungeons"). docs/mechanics.md is the catalogue: each one, where it
// comes from (FFXIV, WoW, Guild Wars 2, MapleStory, Dungeon Fighter), how it works side-on, how to read it and how
// to beat it. Each is a pattern a boss's rotation step calls from its run(w, m, up), like world/bossfight.js's:
// it lays down what it needs and the engine does the rest (landing and damage: world/dungeon.js; anything that
// lasts, moves or is held by a player: tickMechanics below; the helpers' part: mechGoal and mechJump below, read
// by world/dungeon.js roleThink and jumpNow). Each draws in the shared look (render/mechfx.js: `mx...` looks)
// unless the boss gives its own (`look`). The ones to get out of are checked against a human's limits
// (tools/studio/core/dodgecheck.js, tests/human-dodge.test.js).
// Every pattern takes an options object: `dur` (its warning, seconds), `damage`, `look`, and its own. Zone
// fields this adds to the engine's: `life`/`tick` (it stays after landing, hurting whoever stands in it every
// `tick` s), `bait` (a marker that follows its player, then fixes in place `lock` s before it lands: they can
// step out of it), kinds 'sweep' (a beam running across the room from `x0` at `speed`, `high` or along the
// floor), 'wave' (rings running out both ways from `x0`), 'cover' (a blast everywhere but in the shadow behind
// the object at `x`, on its `dir` side, `shadow` long), 'tower' (`need` players in it or it bursts), `reveal`
// (drawn only from that many seconds into its warning: a memory sign), `push` (a knockback or a draw-in as it
// lands), `noJump` (the helpers don't jump it: go up on a ledge instead), `call` (what the helpers shout).
import { addZone, adds, callout, hurtMember, groupOf } from './dungeon.js';
import { runRotation, raidwide, stack, spread, buster, tankOf, out } from './bossfight.js';
import { navOf, surfaceBelow } from './nav.js';

export const TRAINER_MECHS = new Set(['trainer']);
const floorOf = (w) => ({ x0: 60, x1: w.map.width - 60 });
const side = () => (Math.random() < 0.5 ? -1 : 1);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const shuffle = (list) => {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
// The top of whatever's under a body (the floor or a ledge).
function surfY(w, body) {
  const nav = navOf(w.map);
  const s = nav.surfaces[surfaceBelow(nav, body.x, body.y - 4)];
  return s ? s.yAt(body.x) : w.map.groundY;
}
const bodyOf = (w, id) => groupOf(w).find((g) => g.id === id)?.body ?? null;
// Moving: walking, sliding or off the ground.
const moving = (body) => Math.abs(body.vx ?? 0) > 12 || !body.onGround;
// A push along the floor (a knockback or a draw-in): a hop, sliding `dx` over `time`, no say over it meanwhile.
export function push(body, dx, time = 0.6) {
  body.rope = null;
  body.zip = null;
  body.vx = dx / time;
  body.vy = -180;
  body.onGround = false;
  body.knockTimer = time;
}
// What the library keeps for a room: things scheduled for later, and what lasts (the wind, a well, the potato,
// orbs, who last moved when).
const mxOf = (w) => (w.dungeon.room.mx ??= { later: [], moved: {} });
// Runs `fn` `delay` seconds from now (a pattern laid out over time: rain, a chase, an echo).
export function later(w, delay, fn) {
  mxOf(w).later.push({ at: w.now + delay, fn });
}

// ======================================================================================================
// Get out of it
// ======================================================================================================

// 1. Checkerboard: the floor in squares; every other one lands, then the rest.
export function checker(w, m, { cells = 8, dur = 3, gap = 1.6, damage = 160, look = 'mxCheck' } = {}) {
  const F = floorOf(w);
  const wd = (F.x1 - F.x0) / cells;
  const first = Math.random() < 0.5 ? 0 : 1;
  for (let k = 0; k < cells; k++) {
    const wave = (k + first) % 2;
    addZone(w, { kind: 'band', x: F.x0 + k * wd, w: wd, warn: dur + wave * gap, damage, from: m, look, cell: k, wave, dodgeIn: wave ? gap - 0.1 : undefined });
  }
}

// 2. Rain: things drop from the top of the screen one after another, on players (`aimed` of them) and anywhere.
export function rain(w, m, up, { n = 10, every = 0.35, dur = 2.2, r = 34, aimed = 0.5, damage = 140, look = 'mxRain' } = {}) {
  const F = floorOf(w);
  for (let i = 0; i < n; i++) {
    later(w, i * every, () => {
      if (m.hp <= 0) return;
      const live = groupOf(w).filter((g) => g.body && up.some((u) => u.id === g.id));
      const g = live.length && Math.random() < aimed ? live[Math.floor(Math.random() * live.length)] : null;
      const x = g ? g.body.x : F.x0 + Math.random() * (F.x1 - F.x0);
      addZone(w, { kind: 'circle', x, y: g ? surfY(w, g.body) : w.map.groundY, w: r * 2, warn: dur, damage, from: m, noSprout: true, look, seed: i });
    });
  }
}

// 3. Exaflare: a hazard hops across the floor from a wall a stretch at a time; `both`, one from each wall, half a
// hop apart.
export function exaflare(w, m, { from = side(), hops = 7, every = 0.6, dur = 2.4, damage = 170, both = false, look = 'mxExa' } = {}) {
  const F = floorOf(w);
  const wd = (F.x1 - F.x0) / hops;
  const one = (sd, off) => {
    for (let k = 0; k < hops; k++) {
      const x = sd < 0 ? F.x0 + k * wd : F.x1 - (k + 1) * wd;
      addZone(w, { kind: 'band', x, w: wd, warn: dur + off + k * every, damage, from: m, look, dir: -sd, step: k, of: hops, dodgeIn: every + 0.3 });
    }
  };
  one(from, 0);
  if (both) one(-from, every / 2);
}

// 4. Sweep: a beam across the whole room from one wall: low (jump it, or be up on a ledge) or `high` (stay on the
// floor).
export function sweep(w, m, { from = side(), high = false, speed = 340, dur = 2.4, width = 30, damage = 160, look = high ? 'mxSweepHi' : 'mxSweep' } = {}) {
  const W = w.map.width;
  const x0 = from < 0 ? 0 : W;
  const life = W / speed + 0.1;
  addZone(w, { kind: 'sweep', x: x0, x0, dir: -from, speed, sw: width, high, w: width, warn: dur, damage, from: m, look, life, hold: life + 0.2, call: high ? 'high' : 'low' });
}

// 5. Shockwave: rings run out along the floor both ways from her, one after another: jump each.
export function shockwave(w, m, { count = 3, every = 1.3, speed = 260, width = 26, dur = 2.2, damage = 120, look = 'mxWave' } = {}) {
  const life = w.map.width / speed;
  for (let k = 0; k < count; k++) addZone(w, { kind: 'wave', x: m.x, x0: m.x, speed, sw: width, w: width, warn: dur + k * every, damage, from: m, look, k, life, hold: life + 0.2, call: 'low' });
}

// 6. Bait: a strike marker follows each player, then fixes in place `lock` s before it lands: step out of it then.
export function bait(w, m, up, { dur = 2.8, lock = 1.2, r = 40, damage = 150, look = 'mxBait' } = {}) {
  for (const g of up) addZone(w, { kind: 'circle', bait: true, target: g.id, x: g.body.x, y: surfY(w, g.body), w: r * 2, warn: dur, lock, damage, from: m, noSprout: true, look });
}

// 7. Chase: puddles drop under one player again and again: keep walking.
export function chase(w, m, g, { n = 6, every = 0.7, warn = 1.3, r = 36, damage = 120, look = 'mxChase' } = {}) {
  if (!g) return;
  addZone(w, { kind: 'raid', tele: true, damage: 0, target: g.id, x: g.body.x, y: g.body.y, w: 0, warn: (n - 1) * every + warn, lock: 0, from: m, look: 'mxChaseMark', of: n, every });
  for (let i = 0; i < n; i++) {
    later(w, i * every, () => {
      const b = bodyOf(w, g.id);
      if (!b || m.hp <= 0) return;
      addZone(w, { kind: 'circle', x: b.x, y: surfY(w, b), w: r * 2, warn, damage, from: m, noSprout: true, look, seed: i });
    });
  }
}

// 8. Puddles: everyone drops a pool at their feet that stays a while: drop it out of the way.
export function puddles(w, m, up, { dur = 3, lock = 0.8, r = 38, life = 9, tick = 0.5, damage = 60, look = 'mxPuddle' } = {}) {
  for (const g of up) addZone(w, { kind: 'circle', bait: true, puddle: true, target: g.id, x: g.body.x, y: surfY(w, g.body), w: r * 2, warn: dur, lock, damage, from: m, noSprout: true, look, life, tick, hold: life + 0.4 });
}

// 9. Cover: a blast fills the room from her; something solid stands on the floor, one each side of her (or just
// the one `at`): stand in a shadow, behind a stone on its far side from her. (One stone alone was out of a
// human's reach from the other side of her: tools/studio/core/dodgecheck.js.)
export function cover(w, m, { at = null, shadow = 140, dur = 3.6, damage = 260, look = 'mxCover' } = {}) {
  const F = floorOf(w);
  const xs = at != null ? [at] : [-1, 1].map((sd) => m.x + sd * (200 + Math.random() * 80));
  const stones = xs.map((x0) => {
    const x = clamp(x0, F.x0 + shadow + 20, F.x1 - shadow - 20);
    return { x, dir: Math.sign(x - m.x) || 1, shadow };
  });
  addZone(w, { kind: 'cover', x: stones[0].x, dir: stones[0].dir, shadow, stones, w: w.map.width, warn: dur, damage, from: m, look, call: 'cover' });
}
// Is x in the shadow of one of a cover's stones?
export const inShadow = (z, x) => (z.stones ?? [z]).some((s) => (s.dir > 0 ? x >= s.x && x <= s.x + s.shadow : x <= s.x && x >= s.x - s.shadow));

// 10. High and low: sweeps at head height (stay on the floor) and along the floor (jump) in a quick string.
export function highLow(w, m, seq = ['low', 'high', 'low'], { dur = 2.4, gap = 1.2, damage = 140 } = {}) {
  const W = w.map.width;
  seq.forEach((h, i) => addZone(w, h === 'low'
    ? { kind: 'floor', x: 0, w: W, warn: dur + i * gap, damage, from: m, look: 'mxLow', soft: true, step: i, call: 'low' }
    : { kind: 'band', high: true, x: 0, w: W, warn: dur + i * gap, damage, from: m, look: 'mxHigh', step: i, call: 'high' }));
}

// 11. Echo: she makes a move (this runs it), and a ghostly copy of her repeats that same move from somewhere else
// `delay` s later: the same side, the same spots round her (whatever the move picked by chance is picked the same
// again), so what you saw her do tells you what the ghost will do.
export function echo(w, m, up, step, { at = null, delay = 2.4, look = 'mxEcho' } = {}) {
  const F = floorOf(w);
  const x = clamp(at ?? m.x + side() * 300, F.x0 + 40, F.x1 - 40);
  const picks = [];
  const real = Math.random;
  Math.random = () => {
    const v = real();
    picks.push(v);
    return v;
  };
  try {
    step.run(w, m, up);
  } finally {
    Math.random = real;
  }
  addZone(w, { kind: 'raid', tele: true, damage: 0, x, y: w.map.groundY, w: 0, warn: delay + (step.dur ?? 2.4), from: m, look });
  later(w, delay, () => {
    if (m.hp <= 0) return;
    const x0 = m.x;
    const was = Math.random;
    let i = 0;
    m.x = x;
    Math.random = () => (i < picks.length ? picks[i++] : was());
    w.dungeon.nextLook = step.look ?? null;
    w.dungeon.lookI = 0;
    try {
      step.run(w, m, up);
    } finally {
      Math.random = was;
      m.x = x0;
      w.dungeon.nextLook = null;
    }
  });
}

// 12. Memory: signs over her head one by one (left, right, in, out); later they all land in that order, each only
// showing on the floor a moment before.
export function memory(w, m, signs = shuffle(['left', 'right', 'in', 'out']).slice(0, 3), { show = 1, after = 1.2, gap = 1.6, damage = 170 } = {}) {
  const W = w.map.width;
  const t0 = show * signs.length + after;
  addZone(w, { kind: 'raid', tele: true, damage: 0, x: m.x, y: m.y, w: 0, warn: t0 + gap * (signs.length - 1) + 0.2, from: m, look: 'mxSigns', signs, show });
  signs.forEach((sg, i) => {
    const warn = t0 + i * gap;
    const base = { warn, damage, from: m, reveal: warn - 0.8, dodgeIn: gap + 0.1, sign: sg, step: i };
    if (sg === 'left') addZone(w, { ...base, kind: 'band', x: 0, w: m.x + 24, look: 'mxHalf', dir: 1 });
    else if (sg === 'right') addZone(w, { ...base, kind: 'band', x: m.x - 24, w: W - m.x + 24, look: 'mxHalf', dir: -1 });
    else if (sg === 'out') addZone(w, { ...base, kind: 'circle', x: m.x, y: w.map.groundY, w: 300, look: 'mxOut', noSprout: true });
    else addZone(w, { ...base, kind: 'donut', x: m.x, y: w.map.groundY, w: W * 3, inner: 96, look: 'mxIn' });
  });
}

// 13. Knockback: a blast pushes everyone near her `dist` away (mind the walls: the trainer puts thorns there).
export function knockback(w, m, { r = 240, dist = 200, dur = 2.8, damage = 60, look = 'mxKnock' } = {}) {
  addZone(w, {
    kind: 'raid', x: m.x, y: m.y, w: r * 2, warn: dur, damage: 0, from: m, look, push: { r, dist, x: m.x },
    onLand: (w2, z, members) => {
      for (const g of members) {
        const d = g.body.x - m.x;
        if (Math.abs(d) > r || Math.abs(g.body.y - m.y) > 80) continue;
        push(g.body, (Math.sign(d) || 1) * dist);
        if (damage) hurtMember(w2, g, damage, m.x, { knock: false });
      }
    },
  });
}

// 14. Draw-in: everyone pulled to her side, then something goes off round her: run out.
export function drawIn(w, m, { r = 600, dur = 2.6, after = 2, out: rOut = 130, damage = 220, look = 'mxPull' } = {}) {
  addZone(w, {
    kind: 'raid', x: m.x, y: m.y, w: r * 2, warn: dur, damage: 0, from: m, look, push: { r, to: 24, x: m.x },
    onLand: (w2, z, members) => {
      for (const g of members) {
        const d = g.body.x - m.x;
        if (Math.abs(d) > r || Math.abs(d) < 30) continue;
        push(g.body, -(d - Math.sign(d) * 24), 0.45);
      }
    },
  });
  addZone(w, { kind: 'circle', x: m.x, y: w.map.groundY, w: rOut * 2, warn: dur + after, damage, from: m, noSprout: true, look: 'mxOut' });
}

// 15. Gale: a wind pushes everyone one way across the floor for a while, toward a thorn hedge at that wall.
export function gale(w, m, { dir = side(), push: pv = 70, secs = 6, dur = 2.2, hedge = 150, damage = 90, look = 'mxGale' } = {}) {
  const W = w.map.width;
  mxOf(w).wind = { dir, push: pv, from: w.now + dur, until: w.now + dur + secs };
  addZone(w, { kind: 'band', x: dir > 0 ? W - hedge : 0, w: hedge, warn: dur, damage, from: m, look, life: secs, tick: 0.6, hold: secs + 0.3, dir, wind: true, drift: pv });
}

// 16. Gravity well: a point dragging everyone near toward it, something nasty in it.
export function well(w, m, { at = null, pull = 75, r = 420, secs = 6, dur = 2.2, core = 60, damage = 70, look = 'mxWell' } = {}) {
  const F = floorOf(w);
  const x = clamp(at ?? m.x + side() * 260, F.x0 + 60, F.x1 - 60);
  mxOf(w).well = { x, pull, r, from: w.now + dur, until: w.now + dur + secs };
  addZone(w, { kind: 'circle', x, y: w.map.groundY, w: core * 2, warn: dur, damage, from: m, noSprout: true, look, life: secs, tick: 0.5, hold: secs + 0.3, reach: r, pull });
}

// 17. Crumble: stretches of the floor give way to a hazard for a while; ledges and what's left are safe.
export function crumble(w, m, { segs = 3, width = 210, life = 7, dur = 2.6, damage = 60, look = 'mxCrumble' } = {}) {
  const F = floorOf(w);
  const slots = Math.floor((F.x1 - F.x0) / (width * 1.6));
  const picks = shuffle([...Array(slots).keys()]).slice(0, segs);
  for (const k of picks) addZone(w, { kind: 'band', x: F.x0 + k * width * 1.6 + width * 0.3, w: width, warn: dur, damage, from: m, look, life, tick: 0.6, hold: life + 0.3, seed: k });
}

// 18. Flood: the whole floor fills for a few beats: up on the ledges (the helpers go up: mechFlood).
export function flood(w, m, { beats = 5, every = 0.8, dur = 3, damage = 50, look = 'mxFlood' } = {}) {
  const W = w.map.width;
  mxOf(w).floodUntil = w.now + dur + beats * every + 0.4;
  const all = beats * every + 0.4;
  for (let k = 0; k < beats; k++) addZone(w, { kind: 'floor', x: 0, w: W, warn: dur + k * every, damage, from: m, look, tick: k, of: beats, every, soft: true, noJump: true, call: 'flood', hold: k === 0 ? all : undefined });
}

// ======================================================================================================
// Do the right thing together
// ======================================================================================================

// 19. Tower: needs `need` players standing in it when it goes off, or it bursts over everyone. (The helpers
// picked for it go: `by`.)
export function tower(w, m, x, y, up, { need = 1, dur = 4.4, r = 34, fail = 220, look = 'mxTower' } = {}) {
  const taken = new Set(w.dungeon.zones.filter((z) => z.kind === 'tower' && !z.hit).flatMap((z) => z.by ?? []));
  const by = up.filter((g) => g.bot && !taken.has(g.id)).sort((a, b) => Math.abs(a.body.x - x) + (a.role === 'tank' ? 900 : 0) - Math.abs(b.body.x - x) - (b.role === 'tank' ? 900 : 0)).slice(0, need).map((g) => g.id);
  addZone(w, {
    kind: 'tower', soak: true, need, x, y, w: r * 2, warn: dur, damage: 0, from: m, look, by, call: 'tower',
    onLand: (w2, z, members) => {
      const on = members.filter((g) => Math.abs(g.body.x - z.x) < r + 4 && Math.abs(g.body.y - z.y) < 16);
      z.got = on.length;
      if (on.length >= need) z.sung = true;
      else {
        z.missed = true;
        for (const g of members) hurtMember(w2, g, fail, z.x, { knock: false });
        callout(w2, 'The tower burst!', `It needed ${need} standing in it`);
      }
    },
  });
}
// Towers spread round the room, `n` of them, `need` each.
export function towers(w, m, up, { n = 2, need = 1, ...o } = {}) {
  const F = floorOf(w);
  const xs = n === 1 ? [m.x + side() * 220] : Array.from({ length: n }, (_, i) => F.x0 + ((i + 0.5) / n) * (F.x1 - F.x0));
  for (const x of xs) tower(w, m, clamp(x, F.x0 + 40, F.x1 - 40), w.map.groundY, up, { need, ...o });
}

// 20. Partners: half the group gets a share marker that needs exactly two.
export function partners(w, m, up, { dur = 3.2, r = 46, damage = 240, look = 'mxPair' } = {}) {
  const list = shuffle(up);
  const k = Math.max(1, Math.floor(list.length / 2));
  w.dungeon.nextLook = look;
  for (let i = 0; i < k; i++) stack(w, m, list[i], damage, dur, 2, r * 2);
  w.dungeon.nextLook = null;
}

// 21. Line stack: she charges one player; everyone between her and them (on the floor) shares the hit.
export function lineStack(w, m, g, { dur = 3.4, damage = 480, need = 3, look = 'mxLine' } = {}) {
  if (!g) return;
  addZone(w, {
    kind: 'raid', damage: 0, target: g.id, lock: 0.5, x: g.body.x, y: g.body.y, w: 0, warn: dur, from: m, look, line: true, need,
    onLand: (w2, z, members) => {
      const a = Math.min(m.x, z.x) - 24;
      const b = Math.max(m.x, z.x) + 24;
      const inLine = members.filter((o) => o.body.x >= a && o.body.x <= b && Math.abs(o.body.y - w2.map.groundY) < 34);
      const n = Math.max(1, inLine.length);
      const each = Math.round((damage / n) * (n >= need ? 1 : 1.5));
      for (const o of inLine) hurtMember(w2, o, each, m.x, { knock: false });
      z.got = inLine.length;
    },
  });
}

// 22. Proximity: a crash that hurts less the farther away you are.
export function proximity(w, m, { at = null, dur = 3.2, damage = 420, falloff = 650, look = 'mxProx' } = {}) {
  const x = at ?? m.x;
  addZone(w, {
    kind: 'raid', damage: 0, x, y: w.map.groundY, w: falloff * 2, warn: dur, from: m, look, falloff, prox: true,
    onLand: (w2, z, members) => {
      for (const g of members) hurtMember(w2, g, Math.round(damage * Math.max(0.12, 1 - Math.abs(g.body.x - x) / falloff)), x, { knock: false });
    },
  });
}

// 23. Bomb: a bomb on one player, ticking: carry it away from everyone (they take half; anyone near, all of it).
export function bomb(w, m, g, { secs = 6, r = 100, damage = 260, look = 'mxBomb' } = {}) {
  if (!g) return;
  addZone(w, {
    kind: 'raid', damage: 0, target: g.id, lock: 0, x: g.body.x, y: g.body.y, w: r * 2, warn: secs, from: m, look, bomb: true, r,
    onLand: (w2, z, members) => {
      const holder = members.find((o) => o.id === g.id);
      const bx = holder?.body.x ?? z.x;
      const by = holder?.body.y ?? z.y;
      for (const o of members) if (Math.abs(o.body.x - bx) < r + 6 && Math.abs(o.body.y - by) < 70) hurtMember(w2, o, o.id === g.id ? Math.round(damage / 2) : damage, bx);
    },
  });
}

// 24. Hot potato: a hot chestnut on one player that must change hands `passes` times before it pops (pass it by
// touching someone, not back to who gave it), or it pops over everyone.
export function potato(w, m, g, { secs = 9, passes = 3, damage = 240, look = 'mxPotato' } = {}) {
  if (!g) return;
  const z = addZone(w, {
    kind: 'raid', damage: 0, x: g.body.x, y: g.body.y, w: 0, warn: secs, from: m, look, potato: true,
    onLand: (w2, zz, members) => {
      const p = mxOf(w2).potato;
      mxOf(w2).potato = null;
      if (!p || p.passes >= p.need) return;
      for (const o of members) hurtMember(w2, o, damage, zz.x, { knock: false });
      callout(w2, 'The chestnut popped!', `It needed passing ${p.need} times`);
    },
  });
  mxOf(w).potato = { holder: g.id, last: null, passes: 0, need: passes, cd: 0, zone: w.dungeon.zones.at(-1) ?? z };
}

// 25. Tether: two players joined by a line that hurts if it's short when it snaps: walk apart.
export function tether(w, m, a, b, { secs = 6, min = 320, damage = 280, look = 'mxTether' } = {}) {
  if (!a || !b) return;
  addZone(w, {
    kind: 'raid', damage: 0, x: (a.body.x + b.body.x) / 2, y: a.body.y, w: 0, warn: secs, from: m, look, ta: a.id, tb: b.id, min, ax: a.body.x, ay: a.body.y, bx: b.body.x, by: b.body.y,
    onLand: (w2, z, members) => {
      const A = members.find((o) => o.id === a.id);
      const B = members.find((o) => o.id === b.id);
      if (!A || !B) return;
      z.long = Math.abs(A.body.x - B.body.x) >= min;
      if (!z.long) for (const o of [A, B]) hurtMember(w2, o, damage, z.x, { knock: false });
    },
  });
}

// 26. Sun and moon: a sun or a moon over everyone; her one side lit sun, the other moon: be in your own half.
export function sunMoon(w, m, up, { dur = 4.4, damage = 220, look = 'mxSunMoon' } = {}) {
  const sunLeft = Math.random() < 0.5;
  const marks = {};
  shuffle(up).forEach((g, i) => (marks[g.id] = i % 2 ? 'moon' : 'sun'));
  const split = m.x;
  addZone(w, {
    kind: 'raid', damage: 0, x: split, y: w.map.groundY, w: w.map.width, warn: dur, from: m, look, marks, sunLeft,
    onLand: (w2, z, members) => {
      for (const g of members) {
        const here = (g.body.x < split) === sunLeft ? 'sun' : 'moon';
        if (marks[g.id] && marks[g.id] !== here) hurtMember(w2, g, damage, split, { knock: false });
      }
    },
  });
}
// The half a player's sun or moon wants (for the helpers and the dodge check): -1 left of `split`, 1 right.
export function sunMoonSide(z, id) {
  const mark = z.marks?.[id];
  if (!mark) return 0;
  return (mark === 'sun') === z.sunLeft ? -1 : 1;
}

// 27. Limit cut: numbers over everyone; a strike on #1, then #2, #3, #4 in turn, each hitting anyone close to
// them: spread out, and keep clear of whoever's number is next.
export function limitCut(w, m, up, { every = 1.4, dur = 3, r = 50, damage = 180, look = 'mxNumber' } = {}) {
  shuffle(up).slice(0, 4).forEach((g, i) => {
    addZone(w, { kind: 'spread', target: g.id, x: g.body.x, y: g.body.y, w: r * 2, warn: dur + i * every, lock: 0.5, damage, from: m, look, num: i + 1 });
  });
}

// 28. Freeze: be still when it goes off.
export function freeze(w, m, up, { dur = 3.4, damage = 220, look = 'mxFreeze' } = {}) {
  addZone(w, {
    kind: 'raid', damage: 0, x: m.x, y: m.y, w: 0, warn: dur, from: m, look, still: true,
    onLand: (w2, z, members) => {
      for (const g of members) if (moving(g.body)) hurtMember(w2, g, damage, m.x, { knock: false });
    },
  });
}

// 29. Keep moving: anyone who's been standing still `still` s when it goes off is hit.
export function keepMoving(w, m, up, { dur = 4, still = 0.9, damage = 200, look = 'mxRun' } = {}) {
  const mx = mxOf(w);
  for (const g of up) mx.moved[g.id] = w.now;
  addZone(w, {
    kind: 'raid', damage: 0, x: m.x, y: m.y, w: 0, warn: dur, from: m, look, keepMoving: true, still,
    onLand: (w2, z, members) => {
      for (const g of members) if (w2.now - (mx.moved[g.id] ?? -9) > still) hurtMember(w2, g, damage, m.x, { knock: false });
    },
  });
}

// 30. Gaze: her eyes flash; anyone facing her is hit: turn your back. (The helpers turn: world/party.js gazeNow.)
export function gaze(w, m, { dur = 2.8, damage = 160, look = 'mxGaze' } = {}) {
  addZone(w, {
    kind: 'raid', gaze: true, x: m.x, y: m.y, w: 0, warn: dur, damage: 0, from: m, look,
    onLand: (w2, z, members) => {
      for (const g of members) if (Math.sign(m.x - g.body.x) === Math.sign(g.body.facing ?? 1)) hurtMember(w2, g, damage, m.x, { knock: false });
    },
  });
}

// 31. Split: a line through her divides the room; the two sides must hold the same number (one more is fine).
export function split(w, m, up, { dur = 4.4, damage = 200, look = 'mxSplit' } = {}) {
  addZone(w, {
    kind: 'raid', damage: 0, x: m.x, y: w.map.groundY, w: w.map.width, warn: dur, from: m, look, split: true,
    onLand: (w2, z, members) => {
      const left = members.filter((g) => g.body.x < z.x).length;
      const right = members.length - left;
      z.left = left;
      z.right = right;
      if (Math.abs(left - right) > 1) {
        for (const g of members) hurtMember(w2, g, damage, z.x, { knock: false });
        callout(w2, 'Uneven!', 'The same number on each side of the line');
      }
    },
  });
}

// 32. Bleed: a hit on everyone that keeps hurting a while after (a healer's check).
export function bleed(w, m, { dur = 2.8, damage = 90, ticks = 5, every = 0.8, tickDamage = 32, look = 'mxBleed' } = {}) {
  w.dungeon.nextLook = look;
  raidwide(w, m, damage, dur);
  w.dungeon.nextLook = null;
  for (let k = 1; k <= ticks; k++) {
    later(w, dur + k * every, () => {
      if (m.hp <= 0) return;
      for (const g of groupOf(w)) if (g.body && !g.down) hurtMember(w, g, tickDamage, g.body.x, { knock: false, pierce: true });
    });
  }
}

// ======================================================================================================
// Adds, shields and timers
// ======================================================================================================

// 33. Fixate: a slow add chases one player and bursts on whoever it touches: walk it away while the others kill
// it. (Its chase: fixateTick, from world/dungeon.js fight.)
export function fixate(w, m, g, { mob = 'rootling', speed = 62, life = 12, r = 54, damage = 220, look = 'mxFixate' } = {}) {
  if (!g) return;
  const F = floorOf(w);
  const x = clamp(g.body.x < m.x ? F.x1 - 40 : F.x0 + 40, F.x0, F.x1);
  adds(w, m, mob, [x], null);
  const a = w.dungeon.room.adds.at(-1);
  if (!a) return;
  a.fixate = { id: g.id, speed, until: w.now + life, r, damage };
  addZone(w, { kind: 'raid', tele: true, damage: 0, x: a.x, y: a.y, w: 0, warn: life, from: m, look, fixer: a, fixId: g.id, tx: g.body.x, ty: g.body.y });
}
export function fixateTick(world, m, up, dt) {
  const f = m.fixate;
  const g = up.find((o) => o.id === f.id) ?? null;
  if (world.now > f.until || !g) {
    m.hp = 0;
    m.dying = 0;
    m.fixate = null;
    return;
  }
  const dx = g.body.x - m.x;
  m.dir = Math.sign(dx) || m.dir;
  m.state = 'walk';
  m.x = clamp(m.x + Math.sign(dx) * Math.min(Math.abs(dx), f.speed * dt), m.x1 ?? 0, m.x2 ?? world.map.width);
  if (Math.abs(g.body.x - m.x) < 16 && Math.abs(g.body.y - m.y) < 40) {
    for (const o of up) if (Math.abs(o.body.x - m.x) < f.r && Math.abs(o.body.y - m.y) < 60) hurtMember(world, o, f.damage, m.x, { knock: true });
    world.dungeon.vfx.push({ kind: 'crash', x: m.x, y: m.y, t: 0, dur: 0.5 });
    m.hp = 0;
    m.dying = 0;
    m.fixate = null;
  }
}

// 34. Caster add: an add with a long cast over it that heals her (or hurts everyone): kill it before it finishes.
export function casterAdd(w, m, { mob = 'rootling', at = null, cast = 'Mending Song', secs = 9, heal = 0.06, damage = 0, look = 'mxCaster' } = {}) {
  const F = floorOf(w);
  const x = clamp(at ?? m.x + side() * 340, F.x0 + 40, F.x1 - 40);
  adds(w, m, mob, [x], null);
  const a = w.dungeon.room.adds.at(-1);
  if (!a) return;
  a.addCast = { name: cast, t0: w.now, dur: secs, heal, damage, boss: m };
  addZone(w, { kind: 'raid', tele: true, damage: 0, x: a.x, y: a.y, w: 0, warn: 999, from: m, look, caster: a, hold: 0.1 });
}

// 35. Orbs: orbs drift toward her; any that reach her heal her: catch them first (walk into them).
export function orbs(w, m, { n = 4, speed = 50, heal = 0.025, look = 'mxOrb' } = {}) {
  const F = floorOf(w);
  for (let i = 0; i < n; i++) {
    const sd = i % 2 ? 1 : -1;
    const x = sd < 0 ? F.x0 + 20 + Math.random() * 60 : F.x1 - 20 - Math.random() * 60;
    addZone(w, { kind: 'raid', tele: true, damage: 0, x, y: w.map.groundY - 26, w: 30, warn: 999, from: m, look, orb: { speed: speed * (0.85 + Math.random() * 0.3), heal, boss: m, delay: i * 0.9 }, hold: 0.5 });
  }
}

// 36. Shield: she shields herself (`hp`, a share of her health): break it before `secs` run out, or it bursts.
export function shield(w, m, { hp = 0.06, secs = 10, fail = 300, look = 'mxShield' } = {}) {
  const max = Math.round(m.def.hp * hp);
  m.absorb = { hp: max, max, until: w.now + secs, fail };
  addZone(w, { kind: 'raid', tele: true, damage: 0, x: m.x, y: m.y, w: 0, warn: secs, from: m, look, shieldOf: m });
}

// 37. Break bar: a big cast with a bar of its own; hit her hard enough during it and it breaks: the cast is
// stopped and she's dazed (takes more damage) a few seconds. If not, it lands on everyone.
export function breakbar(w, m, { need = 0.05, dur = 6, fail = 360, look = 'mxBreak' } = {}) {
  m.breakbar = { need: Math.round(m.def.hp * need), have: 0, until: w.now + dur };
  w.dungeon.nextLook = look;
  raidwide(w, m, fail, dur);
  w.dungeon.nextLook = null;
  const z = w.dungeon.zones.at(-1);
  if (z) {
    z.breakOf = m;
    m.breakbar.zone = z;
  }
}

// 38. Enrage: after `soft` s her hits grow by `k`; at `hard` s, a hit nobody lives through (every 3 s).
export function enrage(w, m, { soft = 180, k = 1.5, hard = 240, look = 'mxEnrage' } = {}) {
  m.enrage = { soft: w.now + soft, hard: w.now + hard, k, said: false, next: 0, look };
}

// 39. Lights out: the room goes dark but for light round the group (render/hollow.js drawDarkness).
export function lightsOut(w, m, { secs = 8, dur = 1.2 } = {}) {
  const room = w.dungeon.room;
  room.darkFrom = w.now + dur;
  room.darkUntil = w.now + dur + secs;
}

// 40. Add wave: adds pour in, a caster among them (kill it first).
export function addWave(w, m, { mob = 'rootling', n = 3, caster = true } = {}) {
  const F = floorOf(w);
  const xs = Array.from({ length: n }, (_, i) => clamp(m.x + (i % 2 ? 1 : -1) * (160 + i * 70), F.x0 + 40, F.x1 - 40));
  adds(w, m, mob, xs, null);
  if (caster) casterAdd(w, m, { mob, secs: 10 });
}

// ======================================================================================================
// The engine's side: every tick (world/dungeon.js tickDungeon), on a hit (noteHit), the helpers
// ======================================================================================================

// Where a moving zone's fronts are now (`after` s since it landed): [x, ...].
export function frontsOf(z, after = z.after ?? 0) {
  if (z.kind === 'sweep') return [z.x0 + z.dir * z.speed * after];
  if (z.kind === 'wave') return [z.x0 - z.speed * after, z.x0 + z.speed * after];
  return [];
}
// Is a body hit by a zone that lasts (a pool, a hedge) or moves (a sweep, a wave) right now?
export function inLasting(world, z, body) {
  const G = world.map.groundY;
  const low = Math.abs(body.y - G) < 34 && body.onGround !== false;
  if (z.kind === 'sweep' || z.kind === 'wave') {
    const hitsHeight = z.high ? body.y < G - 36 : low;
    return hitsHeight && frontsOf(z).some((x) => Math.abs(body.x - x) < (z.sw ?? 26) / 2 + 6);
  }
  if (z.kind === 'circle') return Math.abs(body.x - z.x) < z.w / 2 + 6 && Math.abs(body.y - z.y) < 16;
  if (z.kind === 'band') return body.x >= z.x - 6 && body.x <= z.x + z.w + 6 && Math.abs(body.y - G) < 34;
  return false;
}

export function tickMechanics(world, dt, group, up) {
  const run = world.dungeon;
  const room = run.room;
  const now = world.now;
  // the bosses' own timers: a shield running out, a break bar not broken, enrage
  for (const m of world.mobs) {
    if (m.hp <= 0) continue;
    if (m.absorb && m.absorb.hp <= 0) {
      m.absorb = null;
      callout(world, 'Shield broken!', '');
    } else if (m.absorb && now > m.absorb.until) {
      for (const g of up) hurtMember(world, g, m.absorb.fail, m.x, { knock: false });
      callout(world, 'The shield burst!', 'Break it in time next time');
      m.absorb = null;
    }
    if (m.breakbar && now > m.breakbar.until) m.breakbar = null;
    if (m.enrage) {
      const e = m.enrage;
      if (!e.said && now > e.soft) {
        e.said = true;
        callout(world, `${m.def.name} grows stronger!`, 'Her hits hurt more from now on');
      }
      if (now > e.hard && now >= e.next) {
        e.next = now + 3;
        for (const g of up) hurtMember(world, g, 99999, m.x, { knock: false });
      }
    }
    // a caster add's cast
    if (m.addCast) {
      const c = m.addCast;
      if (now - c.t0 >= c.dur) {
        const b = c.boss;
        if (b?.hp > 0 && c.heal) b.hp = Math.min(b.def.hp, b.hp + Math.round(b.def.hp * c.heal));
        if (c.damage) for (const g of up) hurtMember(world, g, c.damage, m.x, { knock: false });
        callout(world, `${c.name}!`, c.heal ? `${m.def.name} finished its song: kill it first next time` : '');
        c.t0 = now;
      }
    }
  }
  // (what the room keeps: made the first time it's needed; a zone of the library's that follows something needs
  // its updates below whether or not the room has kept anything yet)
  if (!room.mx && !run.zones.length) return;
  const mx = room.mx ?? (room.mx = { later: [], moved: {} });
  // things laid out over time
  if (mx.later.length) {
    const due = mx.later.filter((l) => l.at <= now);
    mx.later = mx.later.filter((l) => l.at > now);
    for (const l of due) l.fn();
  }
  // who's moving (keep moving)
  for (const g of up) if (moving(g.body)) mx.moved[g.id] = now;
  // the wind, a well
  const W = world.map.width;
  if (mx.wind && now >= mx.wind.from && now < mx.wind.until) {
    for (const g of up) if (!g.remote) g.body.x = clamp(g.body.x + mx.wind.dir * mx.wind.push * dt, 16, W - 16);
  }
  if (mx.well && now >= mx.well.from && now < mx.well.until) {
    const wl = mx.well;
    for (const g of up) {
      const d = wl.x - g.body.x;
      if (!g.remote && Math.abs(d) < wl.r && Math.abs(d) > 2) g.body.x += Math.sign(d) * Math.min(Math.abs(d), wl.pull * dt);
    }
  }
  // the hot potato
  const p = mx.potato;
  if (p) {
    p.cd = Math.max(0, p.cd - dt);
    const h = up.find((g) => g.id === p.holder);
    if (h) {
      if (p.zone) {
        p.zone.x = h.body.x;
        p.zone.y = h.body.y;
        p.zone.holder = h.id;
        p.zone.passes = p.passes;
        p.zone.need = p.need;
      }
      const next = !p.cd && up.find((g) => g.id !== h.id && g.id !== p.last && Math.abs(g.body.x - h.body.x) < 22 && Math.abs(g.body.y - h.body.y) < 30);
      if (next) {
        p.last = h.id;
        p.holder = next.id;
        p.passes++;
        p.cd = 0.6;
      }
    }
  }
  // zones that last or move, and the ones that follow something (or show something over everyone)
  for (const z of run.zones) {
    if (z.marks || z.still || z.keepMoving || z.split) z.pos = up.map((g) => [g.id, g.body.x, g.body.y]);
    if (z.ta) {
      const A = up.find((g) => g.id === z.ta);
      const B = up.find((g) => g.id === z.tb);
      if (A && B) Object.assign(z, { ax: A.body.x, ay: A.body.y, bx: B.body.x, by: B.body.y, x: (A.body.x + B.body.x) / 2 });
    }
    if (z.fixer) {
      z.x = z.fixer.x;
      z.y = z.fixer.y;
      const g = up.find((o) => o.id === z.fixId);
      if (g) Object.assign(z, { tx: g.body.x, ty: g.body.y });
      if (z.fixer.hp <= 0 || !z.fixer.fixate) z.warn = Math.min(z.warn, z.t);
    }
    if (z.caster) {
      z.x = z.caster.x;
      z.y = z.caster.y;
      const c = z.caster.addCast;
      if (c) Object.assign(z, { castName: c.name, castP: clamp((now - c.t0) / c.dur, 0, 1) });
      if (z.caster.hp <= 0) z.warn = Math.min(z.warn, z.t);
    }
    if (z.shieldOf) {
      z.x = z.shieldOf.x;
      z.y = z.shieldOf.y;
      z.left = z.shieldOf.absorb ? z.shieldOf.absorb.hp / z.shieldOf.absorb.max : 0;
      z.bossH = z.shieldOf.def.h;
      if (!z.shieldOf.absorb) z.warn = Math.min(z.warn, z.t);
    }
    if (z.breakOf) {
      const b = z.breakOf.breakbar;
      z.filled = b ? b.have / b.need : 1;
      z.bossH = z.breakOf.def.h;
    }
    if (z.orb && !z.hit) {
      const o = z.orb;
      if (z.t < o.delay) continue;
      const b = o.boss;
      const d = b.x - z.x;
      z.x += Math.sign(d) * Math.min(Math.abs(d), o.speed * dt);
      if (up.some((g) => Math.abs(g.body.x - z.x) < 18 && Math.abs(g.body.y - (z.y + 26)) < 40)) {
        z.caught = true;
        z.warn = z.t;
      } else if (Math.abs(b.x - z.x) < 20) {
        if (b.hp > 0) b.hp = Math.min(b.def.hp, b.hp + Math.round(b.def.hp * o.heal));
        z.reached = true;
        z.warn = z.t;
      }
    }
    if (!z.hit || !z.life || z.after >= z.life) continue;
    if (z.kind === 'sweep' || z.kind === 'wave') {
      z.hitIds ??= new Set();
      for (const g of up) {
        if (g.remote || z.hitIds.has(g.id) || !inLasting(world, z, g.body)) continue;
        z.hitIds.add(g.id);
        hurtMember(world, g, z.damage, frontsOf(z)[0], { knock: true });
      }
    } else {
      z.ticked ??= {};
      for (const g of up) {
        if (g.remote || !inLasting(world, z, g.body) || now - (z.ticked[g.id] ?? -9) < (z.tick ?? 0.5)) continue;
        z.ticked[g.id] = now;
        hurtMember(world, g, z.damage, z.x, { knock: false });
      }
    }
  }
}

// On a hit on a boss (world/dungeon.js noteHit): dazed after a broken bar (takes more), a shield taking it first,
// a break bar filling.
export function mechDamage(world, m, damage) {
  let d = damage;
  if (m.dazedUntil > world.now) d = Math.round(d * 1.3);
  if (m.breakbar) {
    const b = m.breakbar;
    b.have += d;
    if (b.have >= b.need) {
      if (b.zone) b.zone.cancelled = true;
      world.dungeon.zones = world.dungeon.zones.filter((z) => z !== b.zone);
      m.breakbar = null;
      m.dazedUntil = world.now + 4;
      m.cast = null;
      m.castPose = null;
      m.windup = 0;
      if (m.mech?.rot) m.mech.rot.end = null;
      callout(world, 'Broken!', `${m.def.name} is dazed: hit her hard!`);
    }
  }
  if (m.absorb && m.absorb.hp > 0) {
    const took = Math.min(m.absorb.hp, d);
    m.absorb.hp -= took;
    d -= took;
  }
  return d;
}

// Something whole-floor coming that the helpers should take to the ledges for (world/hollow.js floodComing).
export const mechFlood = (world) => (world.dungeon?.room?.mx?.floodUntil ?? 0) > world.now;

// A sweep or a wave about to reach a body on the floor: jump (world/dungeon.js jumpNow).
export function mechJump(world, body) {
  const G = world.map.groundY;
  if (!body.onGround || Math.abs(body.y - G) > 2) return false;
  return world.dungeon.zones.some((z) => {
    if ((z.kind !== 'sweep' && z.kind !== 'wave') || z.high) return false;
    // (still warning: the time until it starts and runs to them; running: from where it is now)
    const start = z.hit ? 0 : z.warn - z.t;
    const after = z.hit ? z.after : 0;
    if (z.hit && after >= z.life) return false;
    return frontsOf(z, after).some((x, i) => {
      const dir = z.kind === 'sweep' ? z.dir : i ? 1 : -1;
      const ahead = (body.x - x) * dir;
      if (ahead < -10) return false;
      const t = start + ahead / z.speed;
      return t < 0.24 && t > -0.05;
    });
  });
}

// Where a helper should be for a mechanic now (world/dungeon.js roleThink): { x, y } (or { stay: true }: don't
// move), or null.
export function mechGoal(world, g) {
  const run = world.dungeon;
  const zones = run.zones;
  const G = world.map.groundY;
  const W = world.map.width;
  const F = { x0: 60, x1: W - 60 };
  const up = groupOf(world).filter((o) => o.body && !o.down);
  const others = up.filter((o) => o.id !== g.id);
  const mx = run.room.mx;
  // a tower picked for them
  const tw = zones.find((z) => z.kind === 'tower' && !z.hit && z.by?.includes(g.id));
  if (tw) return { x: tw.x, y: tw.y };
  // freeze: stop where they are, a beat before it goes off
  if (zones.some((z) => z.still && !z.hit && z.warn - z.t < 0.9)) return { stay: true };
  // a bomb on them: away from everyone, to the emptier wall
  const bm = zones.find((z) => z.bomb && !z.hit && z.target === g.id);
  if (bm) {
    const mean = others.length ? others.reduce((s, o) => s + o.body.x, 0) / others.length : W / 2;
    return { x: mean < W / 2 ? F.x1 - 20 : F.x0 + 20, y: G };
  }
  // keep clear of someone else's bomb
  const ob = zones.find((z) => z.bomb && !z.hit && z.target !== g.id);
  if (ob) {
    const holder = up.find((o) => o.id === ob.target);
    if (holder && Math.abs(holder.body.x - g.body.x) < ob.r + 40) return { x: clamp(holder.body.x + (g.body.x >= holder.body.x ? 1 : -1) * (ob.r + 70), F.x0, F.x1), y: G };
  }
  // the hot potato: the holder runs it to the nearest who can take it; the one it's coming to waits
  if (mx?.potato) {
    const p = mx.potato;
    if (p.holder === g.id) {
      const to = others.filter((o) => o.id !== p.last).sort((a, b) => Math.abs(a.body.x - g.body.x) - Math.abs(b.body.x - g.body.x))[0];
      if (to) return { x: to.body.x, y: to.body.y };
    }
  }
  // a tether: walk away from the other end
  const tt = zones.find((z) => z.ta && !z.hit && (z.ta === g.id || z.tb === g.id));
  if (tt) {
    const ox = tt.ta === g.id ? tt.bx : tt.ax;
    return { x: ox < g.body.x ? F.x1 - 30 : F.x0 + 30, y: G };
  }
  // sun and moon: their own half
  const sm = zones.find((z) => z.marks && !z.hit);
  if (sm) {
    const s = sunMoonSide(sm, g.id);
    if (s && Math.sign(g.body.x - sm.x) !== s) return { x: clamp(sm.x + s * 90, F.x0, F.x1), y: G };
  }
  // the split: the first half of the group (by id) left of the line, the rest right
  const sp = zones.find((z) => z.split && !z.hit);
  if (sp) {
    const order = up.map((o) => o.id).sort();
    const sd = order.indexOf(g.id) < order.length / 2 ? -1 : 1;
    if (Math.sign(g.body.x - sp.x) !== sd) return { x: clamp(sp.x + sd * 90, F.x0, F.x1), y: G };
  }
  // a line stack: between her and its player
  const ls = zones.find((z) => z.line && !z.hit);
  if (ls && ls.target !== g.id) {
    const m = ls.from;
    const lo = Math.min(m.x, ls.x);
    const hi = Math.max(m.x, ls.x);
    if (g.body.x < lo || g.body.x > hi || Math.abs(g.body.y - G) > 30) return { x: clamp(g.body.x, lo + 10, hi - 10), y: G };
  }
  // proximity: as far as can be
  const pr = zones.find((z) => z.prox && !z.hit);
  if (pr) return { x: pr.x < W / 2 ? F.x1 - 10 : F.x0 + 10, y: G };
  // partners: someone without a marker goes to the nearest marked player nobody else is going to
  const pairs = zones.filter((z) => z.kind === 'stack' && !z.hit && z.need === 2);
  if (pairs.length && !pairs.some((z) => z.target === g.id)) {
    const unmarked = up.filter((o) => !pairs.some((z) => z.target === o.id)).map((o) => o.id).sort();
    const z = pairs[unmarked.indexOf(g.id) % pairs.length];
    if (z) return { x: z.x, y: z.y };
  }
  // a fixate on them: walk it away from everyone
  const fx = world.mobs.find((a) => a.fixate && a.hp > 0 && a.fixate.id === g.id);
  if (fx) return { x: fx.x < g.body.x ? F.x1 - 20 : F.x0 + 20, y: G };
  // a chase on them: keep walking, away from the group
  const ch = zones.find((z) => z.look === 'mxChaseMark' && !z.hit && z.target === g.id);
  if (ch) {
    const mean = others.length ? others.reduce((s, o) => s + o.body.x, 0) / others.length : W / 2;
    return { x: mean < g.body.x ? F.x1 - 20 : F.x0 + 20, y: G };
  }
  // their puddle: out to the nearest wall to drop it there
  const pd = zones.find((z) => z.puddle && !z.hit && z.target === g.id && z.t < z.warn - z.lock);
  if (pd) return { x: g.body.x < W / 2 ? F.x0 + 30 : F.x1 - 30, y: G };
  // orbs: the nearest one heading in that nobody nearer is after
  const orbsNow = zones.filter((z) => z.orb && !z.hit && z.t >= z.orb.delay);
  if (orbsNow.length && g.role !== 'tank') {
    const mine = orbsNow.find((z) => {
      const nearest = up.filter((o) => o.role !== 'tank').sort((a, b) => Math.abs(a.body.x - z.x) - Math.abs(b.body.x - z.x))[0];
      return nearest?.id === g.id;
    });
    if (mine) return { x: mine.x, y: G };
  }
  // keep moving: a little walk back and forth
  if (zones.some((z) => z.keepMoving && !z.hit)) return { x: clamp(g.body.x + (Math.floor(world.now * 1.2) % 2 ? 50 : -50), F.x0, F.x1), y: G };
  // a knockback coming: in from the walls, so it can't throw them into one
  const kb = zones.find((z) => z.push?.dist && !z.hit);
  if (kb && Math.abs(g.body.x - kb.x) < kb.push.r) {
    const lands = g.body.x + Math.sign(g.body.x - kb.x || 1) * kb.push.dist;
    if (lands < F.x0 + 160 || lands > F.x1 - 160) return { x: kb.x + Math.sign(g.body.x - kb.x || 1) * 40, y: G };
  }
  return null;
}

// ======================================================================================================
// The practice rotation: every mechanic, one after another (the blank boss room's ?boss=trainer)
// ======================================================================================================
const T = { buster: 260, raid: 80 };
const pickNon = (up) => {
  const pool = up.filter((g) => g.role !== 'tank');
  return (pool.length ? pool : up)[Math.floor(Math.random() * (pool.length || up.length))] ?? null;
};
// (a whole half of the room: 3.2 s, time for someone 260 px out on that side to get round her with no ledge to
// hop onto: tools/studio/core/dodgecheck.js)
const CLEAVE = { gap: 2.4, look: 'mxHalf', cast: 'Cleave', dur: 3.2, pose: 'attack', sub: 'Her one side: get to the other!', run: (w, m) => { const sd = side(); addZone(w, { kind: 'band', x: sd < 0 ? 0 : m.x - 20, w: sd < 0 ? m.x + 20 : w.map.width - m.x + 20, warn: 3.2, damage: 180, from: m, dir: -sd, look: 'mxHalf' }); } };
const step = (cast, dur, sub, run, gap = 2.6) => ({ gap, cast, dur, pose: 'attack', sub, run });
export const MECH_TRAINER = [
  step('Checkerboard', 3, 'Every other square, then the rest!', (w, m) => checker(w, m, { dur: 3 })),
  step('Rain', 2.4, 'Things falling from above: out of the shadows!', (w, m, up) => rain(w, m, up, { dur: 2.2 })),
  step('Exaflare', 2.4, 'A hazard hops across the floor: step in behind it!', (w, m) => exaflare(w, m, { dur: 2.4 })),
  step('Low Sweep', 2.4, 'A beam along the floor: JUMP it, or get up high!', (w, m) => sweep(w, m, { dur: 2.4 })),
  step('High Sweep', 2.4, 'A beam overhead: stay on the floor!', (w, m) => sweep(w, m, { dur: 2.4, high: true })),
  step('Shockwave', 2.2, 'Rings run out along the floor: jump each one!', (w, m) => shockwave(w, m, { dur: 2.2 })),
  step('Bait', 2.8, 'A strike follows each of you: step out once it stops!', (w, m, up) => bait(w, m, up, { dur: 2.8 })),
  step('Chase', 1.6, 'Puddles chase one of you: keep walking!', (w, m, up) => chase(w, m, pickNon(up))),
  step('Puddles', 3, 'Everyone drops a pool: drop it out of the way!', (w, m, up) => puddles(w, m, up, { dur: 3 })),
  step('Cover', 3.6, 'A blast fills the room: hide in the shadow behind the stone!', (w, m) => cover(w, m, { dur: 3.6 })),
  step('High and Low', 2.4, 'Overhead, then the floor, then overhead: down, jump, down!', (w, m) => highLow(w, m, ['high', 'low', 'high'], { dur: 2.4 })),
  { ...CLEAVE, cast: 'Cleave (and its Echo)', run: (w, m, up) => echo(w, m, up, CLEAVE, { delay: 2.4 }) },
  step('Memory', 4.2, 'Remember the signs over her head, in order!', (w, m) => memory(w, m)),
  step('Knockback', 2.8, 'A blast throws you back: keep away from the walls!', (w, m) => { knockback(w, m, { dur: 2.8 }); for (const sd of [-1, 1]) addZone(w, { kind: 'band', x: sd < 0 ? 0 : w.map.width - 130, w: 130, warn: 2.8, damage: 120, from: m, look: 'mxHedge', life: 2.4, tick: 0.5, hold: 2.6, dir: -sd }); }),
  step('Draw-In', 2.6, 'Pulled in to her: then run out!', (w, m) => drawIn(w, m, { dur: 2.6 })),
  step('Gale', 2.2, 'The wind blows you toward the thorns: walk into it!', (w, m) => gale(w, m, { dur: 2.2 })),
  step('Gravity Well', 2.2, 'A well drags you in: keep walking away!', (w, m) => well(w, m, { dur: 2.2 })),
  step('Crumble', 2.6, 'The floor gives way in places: stand on what holds!', (w, m) => crumble(w, m, { dur: 2.6 })),
  step('Flood', 3, 'The floor floods: up on the ledges!', (w, m) => flood(w, m, { dur: 3 })),
  step('Towers', 4.4, 'Stand in each tower!', (w, m, up) => towers(w, m, up, { n: 2, need: 1, dur: 4.4 })),
  step('Partners', 3.2, 'Share markers for two: pair up!', (w, m, up) => partners(w, m, up)),
  step('Line Stack', 3.4, 'She charges one of you: line up between!', (w, m, up) => lineStack(w, m, pickNon(up))),
  step('Proximity', 3.2, 'A crash at her: the farther the better!', (w, m) => proximity(w, m)),
  step('Bomb', 6, 'A bomb on one of you: carry it away!', (w, m, up) => bomb(w, m, pickNon(up)), 2.8),
  step('Hot Potato', 9, 'A hot chestnut: pass it on, three times!', (w, m, up) => potato(w, m, pickNon(up)), 2.8),
  step('Tether', 6, 'Two of you tied together: walk apart!', (w, m, up) => { const s = shuffle(up); tether(w, m, s[0], s[1]); }, 2.8),
  step('Sun and Moon', 4.4, 'Stand in your own half: sun or moon!', (w, m, up) => sunMoon(w, m, up)),
  step('Limit Cut', 3, 'Numbers! Spread out, one strike after another!', (w, m, up) => limitCut(w, m, up)),
  step('Freeze', 3.4, 'Stop moving!', (w, m, up) => freeze(w, m, up)),
  step('Keep Moving', 4, 'Don\'t stand still!', (w, m, up) => keepMoving(w, m, up)),
  step('Gaze', 2.8, 'Turn your back on her!', (w, m) => gaze(w, m)),
  step('Split', 4.4, 'The same number on each side of the line!', (w, m, up) => split(w, m, up)),
  step('Bleed', 2.8, 'A hit on everyone, and a bleed after: healer!', (w, m) => bleed(w, m)),
  step('Fixate', 1.6, 'Something chases one of you: walk it away!', (w, m, up) => fixate(w, m, pickNon(up))),
  step('Caster', 1.6, 'An add starts a long song: kill it first!', (w, m) => casterAdd(w, m)),
  step('Orbs', 1.6, 'Orbs drift to her: catch them first!', (w, m) => orbs(w, m)),
  step('Shield', 1.6, 'She shields herself: break it in time!', (w, m) => shield(w, m)),
  step('Break Bar', 6, 'A huge cast: hit her hard enough to break it!', (w, m) => breakbar(w, m)),
  step('Lights Out', 1.6, 'The lights go out: watch the warnings!', (w, m) => lightsOut(w, m)),
  step('Add Wave', 1.6, 'Adds! The singer first!', (w, m) => addWave(w, m)),
  step('Tank Hit', 2.6, 'A big hit on the tank: everyone else clear!', (w, m, up) => buster(w, m, tankOf(up), T.buster, 2.6, 84)),
  step('Spread', 3, 'A marker on each of you: spread out!', (w, m, up) => spread(w, m, up, 120, 3, 72)),
];
export function trainerBoss(world, m, up, dt) {
  const s = (m.mech ??= {});
  if (!s.enrage) {
    s.enrage = true;
    enrage(world, m, { soft: 600, hard: 900 });
  }
  return runRotation(world, m, MECH_TRAINER, up, dt);
}
