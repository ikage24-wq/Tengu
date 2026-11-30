// The cutscene director: stages a scene in the world itself. A scene (data/story.js SCENES) is a
// list of steps; title cards and spoken lines show in the cutscene window (ui/cutscene.js), and
// every other step is staging that plays out on the map while the world's own clock stays
// paused (no monster moves, no buff runs out):
//
//   { cam: target, dur }          pan the camera to an actor, 'player', { x, y }, or a list of
//                                 actors (it frames them all, between them) (eased)
//   { walk: actor, to, by, gap }  walk to a place, another actor (stopping `gap` short), or by dx
//   { walk: actor, away, by }     back off `by` px from another actor (whichever side they're on)
//   { face: actor, to }           turn to face another actor, or 1 / -1
//   { jump: actor }               a little hop
//   { emote: actor, kind, dur }   an emote pops over their head: ! ? heart note sweat anger zzz
//                                 sparkle idea
//   { say: actor, text }          a speech bubble in the world, waits for a press like a line
//   { wait: secs }
//   { fade: 'out' | 'in', dur, color, to }   the screen to a colour (or `to` part way) and back
//   { flash: color }  { shake: strength, dur }
//   { fx: kind, at, top }         a burst (`at` an actor, or a place { x, y }): sparkle hearts petals leaves wind confetti spores notes
//                                 bubbles ink gears pages sparks caramel crumbs feathers coins
//                                 shells clouds shout
//                                 (rings of sound) starfall (stars
//                                 streaking down from the sky over a stretch)
//                                 china (shards of a plate or cup), dust
//                                 (puffs along the floor), rubble (falling from the ceiling); `top`
//                                 bursts from the top of the actor (a tree's crown)
//   { spawn: npc, x, facing }     an NPC steps into the scene ({ spawn, at: actor, by } too)
//   { leave: actor }              they fade out of it
//   { spot: actor, r, dur }       a spotlight: the stage goes dark but for a ring of light on
//                                 them, following them (spot: null lifts it)
//   { act: monster, move, dur }   a monster in the scene moves: 'attack' (its swing, once),
//                                 'windup' (gathers and trembles, pawing), 'sway' (rocks about its
//                                 feet, eased in and out; `amp` radians), 'sink' (drops out of
//                                 sight into the floor at once), 'emerge' (rises back out of it),
//                                 'hoist' (up on a thread `from` px at once), 'descend' (lowers
//                                 on it to the floor), 'float' (drifts up and down, `height` px,
//                                 easing in and out); a rig may act out moves of its own from
//                                 m.cine.act { move, at, dur }
//   { free: monster, as }         a beaten boss stands back up for its farewell (no longer falling),
//                                 wearing the face `as`; then it can act like any actor, and leave
//                                 with 'fade' (fades where it stands), 'ascend' (rises `height` px
//                                 and fades), 'sinkaway' (sinks into the floor) or 'swimup' (rises
//                                 away on a slow sway): gone for good when it's done
//   { mood: monster, as }         holds a face on a monster: blink (asleep), angry, sad, happy,
//                                 hurt (null lets it go)
//   { perform: npc, move, dur, as }  they play one of their own moves (render/moves.js, e.g.
//                                 Malvina's vohoho), wearing the expression `as` while they do, then
//                                 go back to standing (`dur` defaults to the move's own length)
//   { expr: npc, as }             holds an expression on an NPC (as: null lets it go)
//   { trip: npc, dur }            they stumble, pitch forward flat on their face (sliding a little),
//                                 lie there a beat, and pop back up (the figure only tilts, at its
//                                 own size)
//   { place: actor, x }           puts them at x at once, standing on the floor there (for moving
//                                 people while the screen is faded out; a monster too)
//   { wind: false | true }        holds back the wind's return for the scene (false), then lets it
//                                 come back (true): the windmill, chimes and forge come alive
//                                 (render/town.js) at that moment instead of when the scene began
//   { night: 0..1 }               the scene's own time of day (the finale's midnight), whatever the
//                                 clock says; the clock takes over again when the scene ends
//   any step with when: questId   (or a list) plays only if those quests are done (world/story.js)
//   { ride: mount }               you climb onto a mount you own (in a puff of clouds), and stay
//                                 on it after the scene; { ride: null } gets you off
//   { together: [steps] }         run several at once; done when all are
//   any step with async: true     starts and lets the scene carry on at once
//
// Actors are 'player', an NPC on the map (or one spawned for the scene), or a monster on the map
// (by its id: a boss can walk, hop, turn, emote and speak in its own entrance), by id. A step naming an
// actor who isn't there is passed over, so a scene never gets stuck. When the scene ends the
// camera eases back to you, NPCs who walked go back to their places and the ones who came for the
// scene leave. Skipping (Esc) plays the rest out at once, so everyone ends where the scene puts them.

import { SCENES } from '../data/story.js';
import { groundAt } from './physics.js';
import { seat } from './mount.js';
import { indoors } from './daytime.js';
import { MOVE_MIN } from '../render/moves.js';
import { castStep, castAt, tickCast, leaveSet } from './cast.js';
import { easedPace } from './pace.js';
import { NPCS } from '../data/npcs.js';

const WALK = 72;
const easeInOut = (u) => (u < 0.5 ? 4 * u * u * u : 1 - (-2 * u + 2) ** 3 / 2);

// A step is staging (not a card or a spoken line) when it has no card and its words, if any, are a
// bubble (`say`).
export const isStaging = (step) => Boolean(step) && !step.card && (step.text === undefined || step.say !== undefined);

export function startCine(world) {
  world.cine = { step: -1, run: null, bg: [], cam: null, view: null, zoom: 1, cast: [], flags: {}, fade: { a: 0 }, flash: null, shake: null, emotes: [], bursts: [], say: null, go: false, fast: false, moved: new Map(), spawned: [] };
}

// A monster on the map taking part in a scene, by its id (the first one still standing).
export function mobActor(world, who) {
  // (Or a beaten boss stood back up for its farewell: `free`.)
  const m = world.mobs?.find((q) => q.def.id === who && q.hp > 0) ?? world.mobs?.find((q) => q.def.id === who && q.cine?.freed && !q.cine.gone);
  if (m) m.cine ??= {};
  return m ?? null;
}

// Where an actor stands (feet), or null if they aren't here.
export function actorAt(world, who) {
  // (A place rather than a person: a burst out at sea, a glow at the top of a tower.)
  if (who && typeof who === 'object') return { x: who.x, y: who.y, h: 0 };
  // (One of the scene's own cast: world/cast.js.)
  const k = castAt(world, who);
  if (k) return k;
  if (who === 'player') return { x: world.body.x, y: world.body.y, h: 52 };
  const n = world.map.npcs.find((q) => q.id === who);
  // (Someone not on the hero's body says how tall they stand: Fawnelle.)
  if (n) return { x: n.x, y: groundAt(world.map, n.x) - (n.cine?.lift ?? 0), h: NPCS[n.id]?.tall ?? 52 };
  const m = mobActor(world, who);
  return m ? { x: m.x, y: m.y - (m.cine.lift ?? 0), h: m.def.h, mob: m } : null;
}

function npcOf(world, who) {
  const n = world.map.npcs.find((q) => q.id === who);
  if (!n) return null;
  n.cine ??= {};
  if (!world.cine.moved.has(n) && !n.cine.spawned) {
    world.cine.moved.set(n, n.x);
    // (Their stall or hall stays where it stands while they walk about: render/town.js.)
    n.cine.homeX = n.x;
  }
  return n;
}

function setFacing(world, who, dir) {
  if (who === 'player') world.body.facing = dir;
  else if (mobActor(world, who) && !world.map.npcs.some((q) => q.id === who)) mobActor(world, who).dir = dir;
  else {
    const n = npcOf(world, who);
    if (n) n.cine.facing = dir;
  }
}

// Where a camera target is, as the point the camera centres on.
function camPoint(world, target, up = 0) {
  if (up) {
    const p = camPoint(world, target);
    return p && { x: p.x, y: p.y - up };
  }
  if (Array.isArray(target)) {
    const pts = target.map((t) => camPoint(world, t)).filter(Boolean);
    if (!pts.length) return null;
    return { x: pts.reduce((s, p) => s + p.x, 0) / pts.length, y: Math.max(...pts.map((p) => p.y)) };
  }
  if (target && typeof target === 'object') return { x: target.x, y: target.y ?? groundAt(world.map, target.x) - 30 };
  const a = actorAt(world, target ?? 'player');
  return a ? { x: a.x, y: a.y - 30 } : null;
}

// The close-up scenes' own steps (they come first: a cut-in's `face` is its boss's face, not a turn).
function closeStep(world, step) {
  const c = world.cine;
  // The close-up scenes' moments (ui/closeup.js): an extreme close-up cut in across the screen, and a
  // boss's title card; each holds for its `dur`.
  if (step.cutin || step.title) {
    const key = step.cutin ? 'cutin' : 'title';
    const dur = step.dur ?? (step.cutin ? 1.6 : 2.8);
    const shown = { who: step[key], face: step.face ?? null, line: step.line ?? null, epithet: step.epithet, sub: step.sub, name: step.name, with: step.with ?? null, t: 0, dur };
    c[key] = shown;
    return (dt, skip) => {
      shown.t = skip ? dur : shown.t + dt;
      if (shown.t < dur) return false;
      if (c[key] === shown) c[key] = null;
      return true;
    };
  }
  // The group walking in together for a boss's entrance (the player, 2026-11-28: "it just becomes a
  // cutscene and they just walk into the room, epic style"): out of a fade, side by side a step apart,
  // the camera with them, each stopping at their place to watch (set by world/dungeon.js, walkIn).
  {
    const w = world.walkIn;
    world.walkIn = null;
    if (!w?.members.length) return () => true;
    const back = step.from ?? 150;
    const speed = step.speed ?? 66;
    const mem = w.members.map((q, i) => {
      const x = w.clamp(q.to + w.side * back);
      q.body.x = x;
      q.body.y = w.floorY(x);
      q.body.vx = 0;
      q.body.facing = -w.side;
      return { ...q, v: 0, wait: i * 0.16 };
    });
    c.fade.a = 1;
    c.fade.color = '#140a1c';
    const centre = () => ({ x: mem.reduce((s, q) => s + q.body.x, 0) / mem.length - w.side * 40, y: w.floorY(mem[0].body.x) - 46 });
    c.cam = centre();
    let t = 0;
    return (dt, skip) => {
      t = skip ? 99 : t + dt;
      c.fade.a = Math.max(0, 1 - t / 0.6);
      let all = true;
      for (const q of mem) {
        const b = q.body;
        if (skip) b.x = q.to;
        const left = q.to - b.x;
        if (t < q.wait || Math.abs(left) < 0.5) {
          b.vx = 0;
          if (Math.abs(left) >= 0.5) all = false;
          else b.facing = Math.sign(w.bossX - b.x) || b.facing;
          continue;
        }
        all = false;
        q.v = easedPace(q.v, speed, Math.abs(left), dt);
        const step1 = Math.min(Math.abs(left), q.v * dt);
        b.x += Math.sign(left) * step1;
        b.y = w.floorY(b.x);
        b.vx = Math.sign(left) * speed;
        b.facing = Math.sign(left);
      }
      const p = centre();
      c.cam = { x: c.cam.x + (p.x - c.cam.x) * Math.min(1, dt * 4), y: p.y };
      if (all) for (const q of mem) {
        q.body.vx = 0;
        q.body.facing = Math.sign(w.bossX - q.body.x) || q.body.facing;
      }
      return all && t > 0.7;
    };
  }
}

// ---------- The steps ----------

// Each step becomes a runner: update(dt, skip) returns true once it's done.
function runner(world, step) {
  const c = world.cine;
  if (step.together) {
    const parts = step.together.map((s) => runner(world, s));
    return (dt, skip) => parts.map((p) => p(dt, skip)).every(Boolean);
  }
  // The scene's own cast and sets (world/cast.js), and ordinary steps aimed at its cast.
  const own = castStep(world, step);
  if (own) return own;
  if (step.cutin || step.title || step.walkin) return closeStep(world, step);
  if (step.cam !== undefined) {
    const to = camPoint(world, step.cam, step.up ?? 0);
    if (!to) return () => true;
    const from = c.cam ?? c.view ?? to;
    const dur = step.dur ?? 1.4;
    // (`zoom`: the camera pushes in (or pulls out) as it moves, the two eased together.)
    const z0 = c.zoom ?? 1;
    const z1 = step.zoom ?? z0;
    let t = 0;
    return (dt, skip) => {
      t = skip ? dur : t + dt;
      const u = dur <= 0 ? 1 : easeInOut(Math.min(1, t / dur));
      c.zoom = z0 + (z1 - z0) * u;
      c.cam = { x: from.x + (to.x - from.x) * u, y: from.y + (to.y - from.y) * u };
      return t >= dur;
    };
  }
  if (step.walk) {
    const who = step.walk;
    const start = actorAt(world, who);
    if (!start) return () => true;
    let target = step.to;
    if (typeof target === 'string') {
      const other = actorAt(world, target);
      if (!other) return () => true;
      const side = Math.sign(start.x - other.x) || 1;
      target = other.x + side * (step.gap ?? 30);
    } else if (step.away) {
      const other = actorAt(world, step.away);
      if (!other) return () => true;
      target = start.x + (Math.sign(start.x - other.x) || -1) * (step.by ?? 30);
    } else if (step.by != null) target = start.x + step.by;
    if (target == null) return () => true;
    target = Math.max(10, Math.min(world.map.width - 10, target));
    const speed = step.speed ?? WALK;
    const n = who === 'player' ? null : npcOf(world, who);
    const m = who === 'player' || n ? null : mobActor(world, who);
    // (They ease into their stride and out of it: up to speed over a quarter of a second, and slowing
    // to a stop just as they arrive.)
    let v = 0;
    return (dt, skip) => {
      const x = who === 'player' ? world.body.x : n ? n.x : m.x;
      const dir = Math.sign(target - x);
      v = easedPace(v, speed, Math.abs(target - x), dt);
      const nx = skip || Math.abs(target - x) <= Math.max(0.5, v * dt) ? target : x + dir * v * dt;
      const done = nx === target;
      if (who === 'player') {
        const b = world.body;
        b.x = nx;
        // On the floor they follow its rise and fall (never stepping off a ledge onto it).
        const g = groundAt(world.map, nx);
        if (b.onGround && !b.rope && Math.abs(g - b.y) < 24) b.y = g;
        b.vx = done ? 0 : dir * speed;
        if (dir) b.facing = dir;
      } else if (m) {
        // A monster walks in its own gait; the floor carries it.
        m.x = nx;
        m.y = groundAt(world.map, nx);
        m.state = done ? 'idle' : 'walk';
        if (dir) m.dir = dir;
      } else {
        n.x = nx;
        n.cine.walk = !done;
        if (dir) n.cine.facing = dir;
      }
      return done;
    };
  }
  if (step.face) {
    const who = step.face;
    if (!actorAt(world, who)) return () => true;
    let dir = step.to;
    if (typeof dir === 'string') {
      const other = actorAt(world, dir);
      dir = other ? Math.sign(other.x - actorAt(world, who).x) || 1 : null;
    }
    if (dir) setFacing(world, who, dir);
    return () => true;
  }
  if (step.place) {
    const x = step.x;
    if (step.place === 'player') {
      const b = world.body;
      b.x = x;
      b.y = groundAt(world.map, x);
      b.vx = 0;
      b.vy = 0;
      b.onGround = true;
    } else {
      const n = world.map.npcs.some((q) => q.id === step.place) ? npcOf(world, step.place) : null;
      const m = n ? null : mobActor(world, step.place);
      if (n) n.x = x;
      // (a monster, too: a boss placed off across the floor for her entrance)
      else if (m) {
        m.x = x;
        m.y = groundAt(world.map, x);
      }
    }
    return () => true;
  }
  if (step.night !== undefined) {
    if (!('nightWas' in c)) c.nightWas = world.forceNight;
    world.forceNight = step.night;
    world.night = step.night;
    if (!indoors(world.map)) world.map.night = step.night;
    return () => true;
  }
  if (step.wind !== undefined) {
    world.windHold = !step.wind;
    return () => true;
  }
  if (step.perform) {
    const n = npcOf(world, step.perform);
    if (!n) return () => true;
    const dur = step.dur ?? (MOVE_MIN[step.move] ?? 1.4) * 1.15;
    const before = n.cine.face;
    let t = 0;
    n.cine.move = { kind: step.move, p: 0, dur };
    if (step.as) n.cine.face = step.as;
    return (dt, skip) => {
      t = skip ? dur : t + dt;
      n.cine.move.p = Math.min(1, t / dur);
      if (t < dur) return false;
      n.cine.move = null;
      if (step.as) n.cine.face = before;
      return true;
    };
  }
  if (step.expr) {
    const n = npcOf(world, step.expr);
    if (n) n.cine.face = step.as ?? null;
    return () => true;
  }
  if (step.trip) {
    const n = npcOf(world, step.trip);
    if (!n) return () => true;
    const dir = n.cine.facing ?? (world.body.x < n.x ? -1 : 1);
    const x0 = n.x;
    const dur = Math.max(1.6, step.dur ?? 2.2);
    const ease = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
    let t = 0;
    return (dt, skip) => {
      t = skip ? dur : t + dt;
      // A stumble (a skip and a lean back, catching themselves), the fall forward with a slide,
      // flat for a beat with a little wiggle, then up again with a hop.
      const fall = ease((t - 0.22) / 0.3);
      const up = ease((t - (dur - 0.55)) / 0.4);
      const stumble = t < 0.22 ? Math.sin((t / 0.22) * Math.PI) : 0;
      const wiggle = t > 0.6 && t < dur - 0.55 ? Math.sin(t * 22) * 0.04 * Math.max(0, 1 - (t - 0.6) * 1.5) : 0;
      n.cine.tilt = -0.18 * stumble + 1.42 * fall * (1 - up) + wiggle;
      n.cine.lift = 6 * stumble + Math.sin(Math.min(1, Math.max(0, (t - (dur - 0.55)) / 0.4)) * Math.PI) * 8;
      n.x = x0 + dir * 18 * ease((t - 0.3) / 0.35);
      n.cine.walk = false;
      if (t >= dur) {
        n.cine.tilt = 0;
        n.cine.lift = 0;
      }
      return t >= dur;
    };
  }
  if (step.ride !== undefined) {
    const b = world.body;
    const a = actorAt(world, 'player');
    if (step.ride ? !b.rope && seat(world, step.ride) : world.riding) {
      if (!step.ride) world.riding = null;
      burst(c, 'clouds', a.x, a.y - 20, 10);
    }
    return () => true;
  }
  if (step.jump) {
    const who = step.jump;
    if (!actorAt(world, who)) return () => true;
    const n = who === 'player' ? null : npcOf(world, who);
    const m = who === 'player' || n ? null : mobActor(world, who);
    const b = world.body;
    const y0 = b.y;
    let t = 0;
    const dur = 0.42;
    return (dt, skip) => {
      t = skip ? dur : t + dt;
      const u = Math.min(1, t / dur);
      const lift = Math.sin(u * Math.PI) * (step.height ?? 16);
      if (n) n.cine.lift = lift;
      else if (m) m.cine.lift = lift;
      else {
        b.y = y0 - lift;
        b.onGround = u >= 1;
        b.vy = u < 0.5 ? -60 : 60;
      }
      if (u >= 1 && !n) {
        b.y = y0;
        b.vy = 0;
      }
      return u >= 1;
    };
  }
  if (step.emote) {
    if (!actorAt(world, step.emote)) return () => true;
    const e = { who: step.emote, kind: step.kind ?? '!', t: 0, dur: step.dur ?? 1.4 };
    c.emotes = c.emotes.filter((o) => o.who !== e.who);
    c.emotes.push(e);
    // The pop is the beat; the emote stays up on its own while the scene goes on.
    let t = 0;
    return (dt, skip) => skip || (t += dt) >= (step.hold ? e.dur : 0.45);
  }
  if (step.say !== undefined) {
    if (!actorAt(world, step.say)) return () => true;
    c.say = { who: step.say, text: step.text ?? '', t: 0 };
    c.go = false;
    return (dt, skip) => {
      if (skip) {
        c.say = null;
        return true;
      }
      c.say.t += dt;
      if (!c.go) return false;
      c.go = false;
      if (c.say.t * 55 < c.say.text.length) {
        c.say.t = 99;
        return false;
      }
      c.say = null;
      return true;
    };
  }
  if (step.wait != null) {
    let t = 0;
    return (dt, skip) => skip || (t += dt) >= step.wait;
  }
  if (step.fade) {
    const to = step.fade === 'out' ? step.to ?? 1 : 0;
    const from = c.fade.a;
    if (step.color) c.fade.color = step.color;
    const dur = step.dur ?? 0.6;
    let t = 0;
    return (dt, skip) => {
      t = skip ? dur : t + dt;
      c.fade.a = from + (to - from) * Math.min(1, dur <= 0 ? 1 : t / dur);
      return t >= dur;
    };
  }
  if (step.flash) {
    c.flash = { color: typeof step.flash === 'string' ? step.flash : '#ffffff', a: 1 };
    return () => true;
  }
  if (step.shake != null) {
    c.shake = { amp: step.shake, left: step.dur ?? 0.5, dur: step.dur ?? 0.5 };
    // A shake holds the camera where it is, so it shakes about a still point.
    c.cam ??= c.view;
    return () => true;
  }
  if (step.fx) {
    // At an actor it bursts from about their chest (a boss's cap, a hero's heart); or at a point.
    const a = step.at && typeof step.at === 'object' ? step.at : actorAt(world, step.at ?? 'player');
    if (a) burst(c, step.fx, a.x, step.fx === 'dust' ? a.y : a.y - (a.h ? a.h * (step.top ? 0.95 : 0.7) : 0), step.n);
    return () => true;
  }
  if (step.spawn) {
    if (world.map.npcs.some((q) => q.id === step.spawn)) return () => true;
    const near = step.at ? actorAt(world, step.at) : null;
    const x = step.x ?? (near ? near.x + (step.by ?? 40) : world.body.x + 60);
    const n = { id: step.spawn, x, cine: { spawned: true, facing: step.facing ?? (world.body.x < x ? -1 : 1), alpha: 0 } };
    world.map.npcs.push(n);
    c.spawned.push(n);
    let t = 0;
    return (dt, skip) => {
      t = skip ? 0.3 : t + dt;
      n.cine.alpha = Math.min(1, t / 0.3);
      return t >= 0.3;
    };
  }
  if (step.free) {
    const m = world.mobs?.find((q) => q.def.id === step.free);
    if (m) {
      m.cine ??= {};
      Object.assign(m.cine, { freed: true, alpha: 1, mood: step.as ?? null, gone: false });
      if (m.hp <= 0) m.dying = 0;
    }
    // (The fight's last swings and numbers, held still under the scene, are swept away for the farewell.)
    if (world.fx) world.fx.length = 0;
    if (world.numbers) world.numbers.length = 0;
    return () => true;
  }
  if (step.mood !== undefined) {
    const m = mobActor(world, step.mood);
    if (m) m.cine.mood = step.as ?? null;
    return () => true;
  }
  if (step.act) {
    const m = mobActor(world, step.act);
    if (!m) return () => true;
    const dur = step.dur ?? (step.move === 'attack' ? 0.9 : 1);
    let t = 0;
    if (step.move === 'attack') m.attackAt = world.now + (c.clock ?? 0);
    // (Any move, for a rig that acts it out itself.)
    // (`hold`: a rig that acts the move out keeps its last frame that much longer, until its next move)
    m.cine.act = { move: step.move, at: world.now + (c.clock ?? 0), dur, hold: step.hold ?? 0 };
    // (Handing something over: the rig holds it out, then lets it go, e.g. Prismaris's clock.)
    if (step.move === 'give') m.cine.gave = world.now + (c.clock ?? 0);
    // (Given something to hold: Prismaris's little star of his own.)
    if (step.move === 'getstar') m.cine.star = true;
    if (step.move === 'hoist' || (step.move === 'descend' && !m.cine.lift)) {
      m.cine.lift = step.from ?? 220;
      m.cine.thread = true;
      if (step.move === 'hoist') return () => true;
    }
    const lift0 = m.cine.lift ?? 0;
    if (step.move === 'sink') {
      m.cine.sink = m.def.h + 12;
      return () => true;
    }
    const sunk = m.cine.sink ?? 0;
    // A farewell: the boss leaves the scene and the room for good.
    const leaving = ['fade', 'ascend', 'sinkaway', 'swimup'].includes(step.move);
    return (dt, skip) => {
      t = skip ? dur : t + dt;
      const u = Math.min(1, t / dur);
      if (leaving) {
        const e = easeInOut(u);
        if (step.move === 'fade') m.cine.alpha = 1 - e;
        if (step.move === 'ascend') {
          m.cine.lift = lift0 + (step.height ?? 160) * e;
          m.cine.alpha = 1 - easeInOut(Math.max(0, (u - 0.5) / 0.5));
        }
        if (step.move === 'swimup') {
          m.cine.lift = lift0 + (step.height ?? 200) * e;
          m.cine.sway = Math.sin(t * 3) * 0.12 * (1 - u);
          m.cine.alpha = 1 - easeInOut(Math.max(0, (u - 0.6) / 0.4));
        }
        if (step.move === 'sinkaway') {
          m.cine.sink = (m.def.h + 12) * e;
          m.cine.alpha = 1 - easeInOut(Math.max(0, (u - 0.7) / 0.3));
        }
        if (u >= 1 && !m.cine.gone) {
          m.cine.gone = true;
          m.cine.alpha = 0;
          m.cine.sway = 0;
          m.dying = 9;
          // (Gone for good: out of the room now, so it never falls again after the scene.)
          if (m.hp <= 0) world.mobs = world.mobs.filter((q) => q !== m);
        }
        return u >= 1;
      }
      if (step.move === 'windup') m.windup = u < 1 ? dur - t : 0;
      if (step.move === 'emerge') m.cine.sink = sunk * (1 - easeInOut(u));
      if (step.move === 'descend') m.cine.lift = lift0 * (1 - easeInOut(u));
      if (step.move === 'float') m.cine.lift = lift0 + (step.height ?? 16) * (0.5 - 0.5 * Math.cos(t * (step.speed ?? 2))) * Math.sin(u * Math.PI);
      if (step.move === 'sway') m.cine.sway = u < 1 ? Math.sin(t * (step.speed ?? 5)) * (step.amp ?? 0.1) * Math.sin(u * Math.PI) : 0;
      if (u >= 1 && step.move === 'attack') m.attackAt = -9;
      return u >= 1;
    };
  }
  // A room's bell rung (the Watch Loft's curfew bell, render/watchloft): `n` strokes `gap` apart, the bell
  // swinging out to each stroke, then dying away to the end of `dur`; each stroke heard (`sound`, panned to
  // `x`). The swing is kept on the map (`bellSwing`, radians) for the room to draw.
  if (step.ring) {
    const n = step.n ?? 2;
    const gap = step.gap ?? 1;
    const dur = Math.max(step.dur ?? 0, n * gap + 1.4);
    let t = 0;
    let struck = 0;
    return (dt, skip) => {
      t = skip ? dur : t + dt;
      while (!skip && struck < n && t >= (struck + 0.25) * gap) {
        world.juice.push({ type: 'scene', name: step.sound ?? 'curfewBell', x: step.x ?? null });
        struck++;
      }
      const rise = Math.min(1, t / (gap * 0.25));
      const fall = t < n * gap ? 1 : Math.max(0, 1 - (t - n * gap) / (dur - n * gap));
      world.map.bellSwing = t >= dur ? 0 : (step.amp ?? 0.34) * rise * fall * fall * Math.sin((t / gap) * Math.PI * 2);
      return t >= dur;
    };
  }
  // Eyes in the dark (Warden Nightquill's lights out): two big owl eyes glowing gold where a monster's are, over
  // the scene's fade, with one slow blink; `y` how far above its feet they sit, `gap` how far apart.
  if (step.eyes) {
    const m = mobActor(world, step.eyes);
    if (!m) return () => true;
    const dur = step.dur ?? 2.2;
    c.eyes = { x: m.x + (m.dir ?? 1) * (step.dx ?? 1.5), y: m.y - (step.y ?? 91), gap: step.gap ?? 6.5, t: 0, dur };
    return (dt, skip) => {
      if (!c.eyes) return true;
      c.eyes.t = skip ? dur : c.eyes.t + dt;
      if (c.eyes.t < dur) return false;
      c.eyes = null;
      return true;
    };
  }
  if (step.spot !== undefined) {
    const from = c.spot?.a ?? 0;
    const to = step.spot ? 1 : 0;
    if (step.spot) c.spot = { who: step.spot, r: step.r ?? 60, a: from };
    if (!c.spot) return () => true;
    const dur = step.dur ?? 0.6;
    let t = 0;
    return (dt, skip) => {
      // (Gone already: a group keeps calling its finished steps.)
      if (!c.spot) return true;
      t = skip ? dur : t + dt;
      c.spot.a = from + (to - from) * (dur > 0 ? Math.min(1, t / dur) : 1);
      if (t >= dur && !to) c.spot = null;
      return t >= dur;
    };
  }
  if (step.leave) {
    const n = world.map.npcs.find((q) => q.id === step.leave);
    if (!n) return () => true;
    npcOf(world, step.leave);
    let t = 0;
    return (dt, skip) => {
      t = skip ? 0.4 : t + dt;
      n.cine.alpha = 1 - Math.min(1, t / 0.4);
      return t >= 0.4;
    };
  }
  return () => true;
}

// A burst of little things at a point: drawn by the cutscene window.
function burst(c, kind, x, y, n) {
  const count = n ?? (kind === 'wind' ? 10 : kind === 'confetti' ? 24 : kind === 'spores' ? 22 : kind === 'rubble' ? 16 : kind === 'notes' ? 8 : kind === 'bubbles' ? 14 : kind === 'ink' ? 26 : kind === 'gears' ? 14 : kind === 'pages' ? 14 : kind === 'starfall' ? 18 : kind === 'sparks' ? 16 : kind === 'caramel' ? 18 : kind === 'crumbs' ? 16 : kind === 'shout' ? 4 : kind === 'feathers' || kind === 'owldown' ? 10 : kind === 'coins' ? 16 : kind === 'shells' ? 16 : kind === 'clouds' ? 8 : 12);
  if (kind === 'shout') {
    // Rings of sound going out one after another.
    for (let k = 0; k < count; k++) c.bursts.push({ kind, x, y, t: -k * 0.18, life: 0.7, seed: k, vx: 0, vy: 0 });
    return;
  }
  if (kind === 'rubble' || kind === 'dust' || kind === 'starfall') {
    // Rubble shaken loose from the ceiling over a stretch of floor; dust kicked along the floor.
    for (let k = 0; k < count; k++) {
      const side = k % 2 ? 1 : -1;
      c.bursts.push(kind === 'starfall'
        ? { kind, x: x + (Math.random() - 0.5) * 520, y: y - 260 - Math.random() * 120, t: -Math.random() * 1.2, life: 1.4, seed: Math.random() * 10, vx: -40 - Math.random() * 30, vy: 160 + Math.random() * 60 }
        : kind === 'rubble'
        ? { kind, x: x + (Math.random() - 0.5) * 300, y: y - 190 - Math.random() * 60, t: 0, life: 1.6, seed: Math.random() * 10, vx: (Math.random() - 0.5) * 10, vy: 20 + Math.random() * 60 }
        : { kind, x: x + side * Math.random() * 20, y: y - 2, t: 0, life: 0.8 + Math.random() * 0.5, seed: Math.random() * 10, vx: side * (30 + Math.random() * 50), vy: -6 - Math.random() * 10 });
    }
    return;
  }
  for (let k = 0; k < count; k++) {
    const a = (k / count) * Math.PI * 2 + Math.random() * 0.4;
    const sp = kind === 'wind' ? 90 + Math.random() * 40 : 30 + Math.random() * 40;
    c.bursts.push({
      kind, x, y, t: 0, life: kind === 'sparks' ? 0.4 + Math.random() * 0.3 : kind === 'owldown' ? 2 + Math.random() * 0.9 : kind === 'wind' ? 1.2 : kind === 'spores' || kind === 'notes' || kind === 'bubbles' || kind === 'ink' ? 1.6 + Math.random() * 0.8 : 1 + Math.random() * 0.6, seed: Math.random() * 10,
      vx: kind === 'wind' ? sp * (k % 2 ? 1 : -1) * 0.8 : Math.cos(a) * sp * (kind === 'sparks' ? 3 : kind === 'caramel' || kind === 'crumbs' || kind === 'coins' || kind === 'shells' ? 1.6 : 1),
      vy: kind === 'wind' ? -10 + Math.random() * 20 : Math.sin(a) * sp * (kind === 'sparks' ? 3 : 1) - (kind === 'petals' || kind === 'leaves' ? 10 : kind === 'caramel' || kind === 'crumbs' || kind === 'coins' || kind === 'shells' ? 90 : 30),
    });
  }
}

// ---------- Running it ----------

// Called every tick while a scene plays (the world's own clock is paused): runs the staging step
// the scene is on, and anything running in the background.
export function tickCine(world, dt, { skip = false } = {}) {
  const sc = world.scene;
  if (!sc) return;
  world.cine ??= (startCine(world), world.cine);
  const c = world.cine;
  // (On its first tick the monsters on the map come to a stand: the world is still while a scene plays, so a
  // step caught halfway would hold all through it, legs apart (Warden Nightquill's entrance, the player,
  // 2026-11-30). The scene walks them itself when they should move (`walk`).)
  if (!c.settled) {
    c.settled = true;
    for (const m of world.mobs ?? []) {
      if (m.state !== 'walk') continue;
      m.state = 'idle';
      m.vx = 0;
    }
  }
  if (c.fast && !skip) dt *= 3;
  c.bg = c.bg.filter((r) => !r(dt, skip));
  const step = SCENES[sc.id]?.[sc.i];
  if (isStaging(step)) {
    if (c.step !== sc.i || !c.run) {
      c.step = sc.i;
      c.run = runner(world, step);
      if (step.async) {
        c.bg.push(c.run);
        c.run = null;
        nextStep(world);
        return;
      }
    }
    if (c.run(dt, skip)) {
      c.run = null;
      nextStep(world);
    }
  } else {
    c.step = sc.i;
    c.run = null;
  }
  // The scene's own clock, for its monsters' moves (the world's is paused).
  c.clock = (c.clock ?? 0) + dt;
  tickCast(world);
  // A monster that had only just appeared when the scene froze the world finishes appearing.
  for (const m of world.mobs ?? []) if (m.age < 0.3) m.age = Math.min(0.3, m.age + dt);
  for (const e of c.emotes) e.t += dt;
  c.emotes = c.emotes.filter((e) => e.t < e.dur);
  for (const p of c.bursts) {
    p.t += dt;
    if (p.t < 0) continue;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vx = p.kind === 'feathers' || p.kind === 'owldown' ? p.vx * 0.95 + Math.sin(p.t * 5 + p.seed) * 3 : p.kind === 'notes' || p.kind === 'bubbles' ? Math.sin(p.t * 4 + p.seed) * 14 : p.kind === 'ink' ? p.vx * 0.94 : p.vx * (p.kind === 'dust' ? 0.93 : 0.97);
    // Spores drift up and away; petals and leaves flutter down; the rest fall.
    p.vy = p.kind === 'coins' || p.kind === 'shells' ? p.vy + 280 * dt : p.kind === 'clouds' ? p.vy * 0.94 : p.kind === 'feathers' ? p.vy + (14 - p.vy) * Math.min(1, 3 * dt) : p.kind === 'owldown' ? p.vy + (9 - p.vy) * Math.min(1, 2.4 * dt) : p.kind === 'sparks' ? p.vy + 120 * dt : p.kind === 'caramel' || p.kind === 'crumbs' ? p.vy + 260 * dt : p.kind === 'starfall' ? p.vy : p.kind === 'pages' ? p.vy * 0.95 + 10 * dt : p.kind === 'gears' ? p.vy + 200 * dt : p.kind === 'notes' ? -18 : p.kind === 'bubbles' ? -26 : p.kind === 'ink' ? p.vy * 0.94 : p.kind === 'china' ? p.vy + 260 * dt : p.kind === 'rubble' ? p.vy + 300 * dt : p.kind === 'dust' ? p.vy * 0.9 : p.kind === 'wind' ? p.vy * 0.95 : p.kind === 'spores' ? p.vy * 0.96 - 8 * dt : p.vy + (p.kind === 'petals' || p.kind === 'leaves' ? 14 : 60) * dt;
  }
  c.bursts = c.bursts.filter((p) => p.t < p.life);
  if (c.flash) {
    c.flash.a -= dt * 2.5;
    if (c.flash.a <= 0) c.flash = null;
  }
  if (c.shake) {
    c.shake.left -= dt;
    if (c.shake.left <= 0) c.shake = null;
  }
}

function nextStep(world) {
  const sc = world.scene;
  sc.i += 1;
  sc.t = 0;
  if (sc.i >= SCENES[sc.id].length) endScene(world);
}

// Plays the rest of the scene out at once (Esc): lines are passed, staging snaps to its end.
export function skipScene(world) {
  for (let k = 0; k < 400 && world.scene; k++) {
    const step = SCENES[world.scene.id]?.[world.scene.i];
    if (!step) {
      endScene(world);
      break;
    }
    if (isStaging(step)) tickCine(world, 0.25, { skip: true });
    else nextStep(world);
  }
  for (const r of world.cine?.bg ?? []) r(1, true);
  if (world.scene) endScene(world);
}

// The scene is over: the world gets its camera and its people back.
export function endScene(world) {
  world.scene = null;
  const c = world.cine;
  if (!c) return;
  for (const r of c.bg) r(1, true);
  // (A scene that ended somewhere off the map comes back to it: world/cast.js.)
  leaveSet(world);
  for (const [n, x] of c.moved) {
    // (Fawnelle walks back to her place herself, world/fawnelle.js, rather than jumping there.)
    if (!NPCS[n.id]?.drawn) n.x = x;
    delete n.cine;
  }
  world.map.npcs = world.map.npcs.filter((n) => !c.spawned.includes(n));
  // Monsters let go of the faces and moves the scene gave them, and stay where it left them.
  for (const m of world.mobs ?? []) {
    if (!m.cine) continue;
    delete m.cine;
    m.windup = 0;
    if (m.attackAt > world.now) m.attackAt = -9;
  }
  world.body.vx = 0;
  world.windHold = false;
  if ('nightWas' in c) world.forceNight = c.nightWas;
  world.cine = null;
}
