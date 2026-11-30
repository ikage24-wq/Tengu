// The autopilot (from the dungeon test's, tests/dungeon.test.js, and the old dungeon page's): the hero plays a
// dungeon run by itself. It fights what the group fights, steps out of telegraphs and jumps the slams, lights,
// frees and picks up what each room needs, wakes what's left asleep, opens the chest and leaves. Its keys each
// frame: { held, pressed } (Sets of key codes), played through the game's own input. The Play tool's autopilot
// and the background runner's dungeon job use it.
import { navOf, surfaceOf, surfaceBelow, findPath, followPath } from '../../../src/world/nav.js';
import { groupOf, isUp } from '../../../src/world/dungeon.js';
import { sceneStep, advanceScene, fillScene, isStaging } from '../../../src/world/story.js';

const blank = () => ({ x: -1, y: -1, down: false, clicked: false, double: false, released: false, right: false, wheel: 0 });
// A scene read through the way a player reads it: each line held a moment after it has typed out.
export function readScene(w) {
  const sc = w.scene;
  const st = sceneStep(w);
  if (!st) return;
  if (isStaging(st)) {
    const say = w.cine?.say;
    if (say && say.t > fillScene(w, say.text).length / 55 + 1.3) w.cine.go = true;
  } else if (st.card ? sc.t > 2.8 : sc.t > fillScene(w, st.text).length / 55 + 1.5) advanceScene(w);
}
// The autopilot's keys as the game's input for one step (scenes read through as it goes).
export function pilotInput(world, rng = Math.random) {
  if (world.scene) {
    readScene(world);
    return { held: new Set(), pressed: new Set(), mouse: blank(), typed: [], raw: [] };
  }
  const { held, pressed } = pilot(world, rng);
  return { held, pressed, mouse: blank(), typed: [], raw: [] };
}

export function pilot(world, rng = Math.random) {
  const run = world.dungeon;
  const b = world.body;
  const held = new Set();
  const pressed = new Set();
  if (!run) return { held, pressed };
  const go = (x) => {
    if (Math.abs(x - b.x) > 6) held.add(x > b.x ? 'ArrowRight' : 'ArrowLeft');
  };
  const nav = navOf(world.map);
  const goTo = (x, y) => {
    const here = surfaceOf(nav, b);
    if (here >= 0) {
      const to = surfaceBelow(nav, x, y - 4);
      world.pilotPath = findPath(nav, here, b.x, to, x);
      if (!world.pilotPath) return go(x);
    } else if (!world.pilotPath) {
      if (b.rope) held.add(y > b.y ? 'ArrowDown' : 'ArrowUp');
      return go(x);
    }
    const { intent, lost } = followPath(nav, b, world.pilotPath, x, 6);
    if (lost) world.pilotPath = null;
    if (intent.left) held.add('ArrowLeft');
    if (intent.right) held.add('ArrowRight');
    if (intent.up) held.add('ArrowUp');
    if (intent.down) held.add('ArrowDown');
    if (intent.jump) held.add('Space');
  };
  if (world.dead) return { held, pressed };
  const fights = world.mobs.filter((m) => m.hp > 0 && m.engaged);
  const danger = run.zones.find((z) => !z.hit && z.kind !== 'floor' && (z.kind === 'circle' ? Math.abs(b.x - z.x) < z.w / 2 + 8 : b.x >= z.x - 8 && b.x <= z.x + z.w + 8));
  if (run.zones.some((z) => !z.hit && z.kind === 'floor' && z.warn - z.t < 0.3) && b.onGround) held.add('Space');
  const room = run.room;
  if (danger) {
    const lo = danger.kind === 'circle' ? danger.x - danger.w / 2 - 20 : danger.x - 20;
    const hi = danger.kind === 'circle' ? danger.x + danger.w / 2 + 20 : danger.x + danger.w + 20;
    go(Math.abs(b.x - lo) < Math.abs(b.x - hi) && lo > 30 ? lo : hi);
  } else if (fights.length) {
    const t = fights.reduce((a, m) => (Math.abs(m.x - b.x) + Math.abs(m.y - b.y) < Math.abs(a.x - b.x) + Math.abs(a.y - b.y) ? m : a));
    const spot = t.x + (Math.sign(b.x - t.x) || -1) * 150;
    if (Math.abs(t.y - b.y) > 4 || b.rope) goTo(spot, t.y);
    else if (Math.abs(b.x - spot) > 20) go(spot);
    else {
      b.facing = Math.sign(t.x - b.x) || 1;
      held.add('KeyZ');
      // Skills on the hotkeys now and then, so the run shows more than the basic combo.
      if (Math.round(world.now * 60) % 50 === 0) pressed.add(['KeyQ', 'KeyW', 'KeyE'][Math.floor(rng() * 3)]);
    }
  } else if (room.cleared) {
    const chest = room.objects.find((o) => o.kind === 'chest' && !o.done);
    const door = world.map.portals.find((p) => p.sealed);
    if (!chest && !door) return { held, pressed };
    const [x, y] = chest ? [chest.x, chest.y] : [door.x, door.y];
    goTo(x, y);
    if (Math.abs(x - b.x) < 10 && Math.abs(y - b.y) < 4 && Math.round(world.now * 60) % 10 === 0) pressed.add('ArrowUp');
  } else {
    const key = room.keys.find((k) => !k.got);
    const asleep = world.mobs.filter((m) => m.hp > 0 && !m.engaged);
    // (the same task choices as the dungeon test's pilot, tests/dungeon.test.js: a carried book first,
    // a portrait only while it doesn't show its answer, each room's own order)
    const mine = room.objects.find((o) => o.kind === 'book' && !o.done && o.carrier === 'you');
    const obj = mine ?? room.objects.find((o) => !o.done && o.kind !== 'chest' && o.kind !== 'cache' && (o.kind !== 'book' || (!o.carrier && !mine)) && (o.kind !== 'clam' || room.bell.order[room.bell.next] === o.id) && (o.kind !== 'starlamp' || room.lamps.press.has(o.id)) && (o.kind !== 'dispenser' || (room.recipe.need[o.colour] ?? 0) > (room.recipe.have[o.colour] ?? 0)) && (o.kind !== 'cue' || room.cues.seq[room.cues.next] === o.id) && (o.kind !== 'portrait' || o.face !== room.crest[o.slot]) && !asleep.some((m) => Math.abs(m.x - o.x) < 170 && Math.abs(m.y - o.y) < 60));
    if (key) goTo(key.x, key.y);
    else if (obj) {
      goTo(obj.x, obj.y);
      if (Math.abs(obj.x - b.x) < 8 && Math.abs(obj.y - b.y) < 4 && !world.channel && b.onGround && Math.abs(b.vx) < 1) pressed.add('ArrowUp');
    } else if (asleep.length) {
      // (monsters left idle keep the room shut: go and wake them, the small ones first)
      const pool = asleep.some((m) => !m.def.boss) ? asleep.filter((m) => !m.def.boss) : asleep;
      const t = pool.reduce((a, m) => (Math.abs(m.x - b.x) + Math.abs(m.y - b.y) < Math.abs(a.x - b.x) + Math.abs(a.y - b.y) ? m : a));
      const spot = t.x + (Math.sign(b.x - t.x) || -1) * 60;
      if (Math.abs(t.y - b.y) > 4 || b.rope) goTo(spot, t.y);
      else if (Math.abs(b.x - spot) > 20) go(spot);
      else {
        b.facing = Math.sign(t.x - b.x) || 1;
        held.add('KeyZ');
      }
    } else {
      const tank = groupOf(world).find((g) => g.role === 'tank' && isUp(world, g));
      if (tank) goTo(tank.body.x - 60, tank.body.y);
    }
  }
  return { held, pressed };
}
