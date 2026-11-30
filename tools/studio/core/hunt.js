// The hunting-flow scorer (docs/studio.md, "Generators"): a hunter farms the map with the game's own physics and
// fighting, as a player training there would: to the nearest monster by the walk paths (world/nav.js), facing it,
// swinging and using a skill now and then until it's down, on to the next. Measured: kills a minute, the share of
// time spent walking with nothing near (empty walking), and how often it doubled back a long way. Then small
// changes to the layout are tried (a platform moved, widened or narrowed) and each is hunted again the same way;
// the ones that hunt better are suggested, never made (the Layout tool makes them, if you want them).
import { navOf, surfaceOf, surfaceBelow, findPath, followPath, forgetNav } from '../../../src/world/nav.js';
import { readScene } from './pilot.js';
import { rngOf } from './gen.js';
import { ropeFor, groundLine } from '../../../src/data/climb.js';

const blank = () => ({ x: -1, y: -1, down: false, clicked: false, double: false, released: false, right: false, wheel: 0 });

function hunterKeys(world, st, r) {
  const b = world.body;
  const held = new Set();
  const pressed = new Set();
  const live = world.mobs.filter((m) => m.hp > 0 && !m.dead);
  if (!live.length) return { held, pressed, near: false };
  const nav = navOf(world.map);
  // (the nearest by the way there: a floor up or down counts double)
  const t = live.reduce((a, m) => (Math.abs(m.x - b.x) + Math.abs(m.y - b.y) * 2 < Math.abs(a.x - b.x) + Math.abs(a.y - b.y) * 2 ? m : a));
  const near = Math.abs(t.x - b.x) < 250 && Math.abs(t.y - b.y) < 90;
  const spot = t.x + (Math.sign(b.x - t.x) || -1) * 90;
  if (Math.abs(t.y - b.y) > 6 || b.rope) {
    const here = surfaceOf(nav, b);
    if (here >= 0 && (!st.path || st.goal !== t)) {
      st.path = findPath(nav, here, b.x, surfaceBelow(nav, t.x, t.y - 4), spot);
      st.goal = t;
    }
    if (st.path) {
      const { intent, lost } = followPath(nav, b, st.path, spot, 6);
      if (lost) st.path = null;
      if (intent.left) held.add('ArrowLeft');
      if (intent.right) held.add('ArrowRight');
      if (intent.up) held.add('ArrowUp');
      if (intent.down) held.add('ArrowDown');
      if (intent.jump) held.add('Space');
    } else if (b.rope) held.add(t.y > b.y ? 'ArrowDown' : 'ArrowUp');
    else held.add(t.x > b.x ? 'ArrowRight' : 'ArrowLeft');
  } else if (Math.abs(b.x - spot) > 24) held.add(spot > b.x ? 'ArrowRight' : 'ArrowLeft');
  else {
    st.path = null;
    b.facing = Math.sign(t.x - b.x) || 1;
    held.add('KeyZ');
    if (r() < 0.02) pressed.add(['KeyQ', 'KeyW', 'KeyE'][Math.floor(r() * 3)]);
  }
  return { held, pressed, near };
}

// Hunts the map for `secs`: { kills, perMin, empty (share of the time), backtracks (a minute) }.
// (each hunt from the same start: the hero as they were, the clock, the random numbers; the hero put back after,
// so the kills' experience and gold don't carry over)
// The world's state (everything but its map, monsters and the other adventurers, kept by reference), to put it
// back exactly as it was.
function snapshot(world) {
  const out = {};
  for (const [k, v] of Object.entries(world)) {
    if (typeof v === 'function' || ['map', 'mobs', 'bots', 'net', 'body'].includes(k)) out[k] = { ref: v };
    else {
      try {
        out[k] = { copy: structuredClone(v) };
      } catch {
        out[k] = { ref: v };
      }
    }
  }
  out.body = { copy: structuredClone(world.body) };
  return out;
}
function restore(world, snap) {
  for (const k of Object.keys(world)) if (!(k in snap)) delete world[k];
  for (const [k, v] of Object.entries(snap)) world[k] = 'copy' in v ? structuredClone(v.copy) : v.ref;
}

export async function hunt(G, mapId, { secs = 300, seed = 1 } = {}) {
  const world = G.world;
  const snap = snapshot(world);
  G.reseed(seed);
  world.now = 1000;
  const why = G.goTo(mapId);
  world.now = 1000;
  if (why) {
    restore(world, snap);
    return { error: why };
  }
  // (a fresh training session: nothing cooling down, no swing half done)
  world.cooldowns = {};
  world.attackTimer = 0;
  world.lockTimer = 0;
  world.recoverAt = null;
  world.attackBuffer = null;
  world.itemReadyAt = 0;
  world.pose = null;
  world.channel = null;
  const bots = world.bots;
  world.bots = null;
  world.god = true;
  const r = rngOf(seed);
  const st = { path: null, goal: null };
  const counted = new WeakSet();
  let kills = 0;
  let empty = 0;
  let backtracks = 0;
  let runDir = 0;
  let runLen = 0;
  let lastX = world.body.x;
  try {
    for (let f = 0; f < secs * 60; f++) {
      if (world.scene) readScene(world);
      const k = world.scene ? { held: new Set(), pressed: new Set(), near: true } : hunterKeys(world, st, r);
      for (const m of world.mobs) if (m.hp > 0) counted.delete(m);
      G.step(1 / 60, { play: true, input: { held: k.held, pressed: k.pressed, mouse: blank(), typed: [], raw: [] } });
      for (const m of world.mobs) {
        if ((m.hp <= 0 || m.dead) && !counted.has(m)) {
          counted.add(m);
          kills++;
        }
      }
      if (world.map.id !== mapId) {
        G.goTo(mapId);
        world.god = true;
      }
      const moving = k.held.has('ArrowLeft') || k.held.has('ArrowRight');
      if (moving && !k.near) empty += 1 / 60;
      const dx = world.body.x - lastX;
      lastX = world.body.x;
      if (Math.abs(dx) > 0.5) {
        const d = Math.sign(dx);
        if (d === runDir) runLen += Math.abs(dx);
        else {
          if (runLen > 240 && runDir !== 0) backtracks++;
          runDir = d;
          runLen = Math.abs(dx);
        }
      }
      if (f % 1200 === 0) await new Promise((res) => setTimeout(res, 0));
    }
  } finally {
    world.bots = bots;
    restore(world, snap);
  }
  const mins = secs / 60;
  return { kills, perMin: Math.round((kills / mins) * 10) / 10, empty: Math.round((empty / secs) * 100) / 100, backtracks: Math.round((backtracks / mins) * 10) / 10 };
}

// A map's layout changed for a while (`patch`), hunted, and put back.
async function withLayout(map, patch, fn) {
  const keys = Object.keys(patch);
  const was = Object.fromEntries(keys.map((k) => [k, map[k]]));
  Object.assign(map, structuredClone(patch));
  forgetNav(map);
  try {
    return await fn();
  } finally {
    for (const k of keys) {
      if (was[k] === undefined) delete map[k];
      else map[k] = was[k];
    }
    forgetNav(map);
  }
}

// Small changes worth trying: the biggest platforms moved a little, widened, narrowed (their ropes hung again
// by the map rules).
export function flowTweaks(map, seed = 1, n = 8) {
  const r = rngOf(seed);
  const plats = (map.platforms ?? []).map((p, i) => ({ p, i })).filter(({ p }) => !p.drift).sort((a, b) => b.p.w - a.p.w).slice(0, 8);
  const groundAt = groundLine(map.terrain ?? [[0, map.groundY], [map.width, map.groundY]], map.groundY);
  const out = [];
  const W = map.width ?? 640;
  for (let k = 0; k < n * 3 && out.length < n && plats.length; k++) {
    const { p, i } = plats[Math.floor(r() * plats.length)];
    const kind = r.pick(['left', 'right', 'wider', 'narrower', 'up', 'down']);
    const q = { ...p };
    if (kind === 'left') q.x -= 60;
    else if (kind === 'right') q.x += 60;
    else if (kind === 'wider') {
      q.x -= 40;
      q.w += 80;
    } else if (kind === 'narrower' && q.w > 220) {
      q.x += 40;
      q.w -= 80;
    } else if (kind === 'up') q.y -= 20;
    else if (kind === 'down') q.y += 20;
    else continue;
    if (q.x < 10 || q.x + q.w > W - 10) continue;
    const platforms = map.platforms.map((o, j) => (j === i ? q : o));
    // (the ropes hung from it hung again; anything standing on it moved with it)
    const ropes = (map.ropes ?? []).filter((rp) => !(Math.abs(rp.top - p.y) < 2 && rp.x >= p.x - 16 && rp.x <= p.x + p.w + 16));
    const rp = ropeFor(q, platforms, groundAt);
    if (rp) ropes.push(rp);
    const spawns = (map.spawns ?? []).map((s) => (Math.abs(s.y - p.y) < 2 && s.x >= p.x && s.x <= p.x + p.w ? { ...s, x: Math.max(q.x + 10, Math.min(q.x + q.w - 10, s.x + (q.x - p.x))), y: q.y } : s));
    const say = { left: 'moved 60 left', right: 'moved 60 right', wider: 'made 80 wider', narrower: 'made 80 narrower', up: 'raised 20', down: 'lowered 20' }[kind];
    const key = `${i}:${kind}`;
    if (out.some((o) => o.key === key)) continue;
    out.push({ key, i, say: `The platform at ${Math.round(p.x)}, ${Math.round(p.y)} (${Math.round(p.w)} wide) ${say}`, patch: { platforms, ropes, spawns } });
  }
  return out;
}

// The tweaks tried: each hunted the same way as the map now (the same seeds), the better ones returned best first.
export async function flowSuggest(G, mapId, { tries = 6, secs = 150, seeds = [1, 2], each = null } = {}) {
  const map = G.world.map.id === mapId ? G.world.map : null;
  const M = map ?? (G.goTo(mapId), G.world.map);
  const score = async () => {
    let k = 0;
    let e = 0;
    for (const s of seeds) {
      const h = await hunt(G, mapId, { secs, seed: s });
      k += h.perMin ?? 0;
      e += h.empty ?? 0;
    }
    return { perMin: Math.round((k / seeds.length) * 10) / 10, empty: Math.round((e / seeds.length) * 100) / 100 };
  };
  const base = await score();
  const out = [];
  const tweaks = flowTweaks(M, 7, tries);
  for (let i = 0; i < tweaks.length; i++) {
    each?.(i, tweaks.length);
    const tw = tweaks[i];
    const got = await withLayout(M, tw.patch, score);
    out.push({ ...tw, ...got, gain: base.perMin ? Math.round(((got.perMin - base.perMin) / base.perMin) * 1000) / 10 : 0 });
  }
  return { base, tried: out.sort((a, b) => b.gain - a.gain) };
}
