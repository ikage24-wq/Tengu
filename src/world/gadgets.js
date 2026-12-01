// Gadgets and room rules: things in a room that do something, and "when this, then that" (made in Tengu Studio's
// easy Build, docs/studio.md "Gadgets and rules"; saved in a map's layout as `gadgets` and `rules`).
//   gadgets: [{ id, kind: 'lever' | 'plate' | 'sign' | 'bridge', x, y, on, w, text }]
//     lever   Up next to it flips it (fires 'use')
//     plate   standing on it presses it (fires 'step', and 'leave' when you step off)
//     sign    Up next to it reads its `text` (fires 'use')
//     bridge  a ledge `w` wide at (x, y) that's only there while it's on (`on` at the start)
//   rules: [{ id, when: { type: 'use' | 'step' | 'leave' | 'clear', of }, do: [actions], once }]
//     'clear': every monster in the room beaten; `once` (the default) fires it the first time only
//   actions: { type: 'show' | 'hide' | 'toggle', of: bridgeId } | { type: 'spawn', mob, x, y, n } |
//            { type: 'say', text } | { type: 'sound', name } | { type: 'scene', id }
// A room's state (which levers are flipped, which bridges are up, which rules have fired) is the visit's own: it
// starts fresh each time you come in, and a shown bridge is taken away again when you leave.
import { forgetNav } from './nav.js';
import { forgetLayout } from '../render/scenery.js';
import { spawnMob } from './mobs.js';
import { groundAt } from './physics.js';
import { playScene } from './story.js';

const NEAR = 22;

// The bridges a room has put up are real ledges while they're up (`gadget` marks them).
function setBridge(map, g, up) {
  const has = (map.platforms ?? []).some((p) => p.gadget === g.id);
  if (up === has) return;
  if (up) (map.platforms ??= []).push({ x: Math.round(g.x - (g.w ?? 120) / 2), y: Math.round(g.y), w: g.w ?? 120, gadget: g.id, ...(g.style ? { style: g.style } : {}) });
  else map.platforms = map.platforms.filter((p) => p.gadget !== g.id);
  forgetNav(map);
  forgetLayout(map);
}

// The room's state for this visit (made fresh on a new map; the last map's bridges taken down).
function stateOf(world) {
  const map = world.map;
  const st = world.gadgets;
  if (st?.map === map) return st;
  if (st?.map) for (const g of st.map.gadgets ?? []) if (g.kind === 'bridge') setBridge(st.map, g, false);
  const on = {};
  for (const g of map.gadgets ?? []) {
    on[g.id] = Boolean(g.on);
    if (g.kind === 'bridge') setBridge(map, g, on[g.id]);
  }
  return (world.gadgets = { map, on, fired: {}, standing: {}, hadMobs: false });
}

function act(world, st, a) {
  const map = world.map;
  const g = (map.gadgets ?? []).find((q) => q.id === a.of);
  switch (a.type) {
    case 'show':
    case 'hide':
    case 'toggle': {
      if (!g) return;
      st.on[g.id] = a.type === 'toggle' ? !st.on[g.id] : a.type === 'show';
      if (g.kind === 'bridge') setBridge(map, g, st.on[g.id]);
      world.juice?.push({ type: 'scene', name: 'furnPlace', x: g.x });
      return;
    }
    case 'spawn': {
      const n = Math.max(1, Math.min(8, a.n ?? 1));
      for (let i = 0; i < n; i++) {
        const x = (a.x ?? world.body.x) + (i - (n - 1) / 2) * 40;
        try {
          world.mobs.push(spawnMob(map, { mob: a.mob, x, y: a.y ?? groundAt(map, x) }));
        } catch {
          // (a monster the game doesn't know is skipped)
        }
      }
      return;
    }
    case 'say':
      world.log?.(String(a.text ?? ''), '#ffe9c8');
      return;
    case 'sound':
      world.juice?.push({ type: 'scene', name: a.name, x: world.body.x });
      return;
    case 'scene':
      if (a.id) playScene(world, a.id);
  }
}

function fire(world, st, type, of) {
  for (const r of world.map.rules ?? []) {
    if (r.when?.type !== type || (r.when.of != null && r.when.of !== of)) continue;
    if (r.once !== false && st.fired[r.id]) continue;
    st.fired[r.id] = true;
    for (const a of r.do ?? []) act(world, st, a);
  }
}

// Up next to a lever or a sign uses it (called first by world.js's interact). -> true if one was used
export function useGadget(world) {
  const list = world.map?.gadgets;
  if (!list?.length || !world.body) return false;
  const st = stateOf(world);
  const b = world.body;
  const g = list.find((q) => (q.kind === 'lever' || q.kind === 'sign') && Math.abs(q.x - b.x) < NEAR && Math.abs(q.y - b.y) < 30);
  if (!g) return false;
  if (g.kind === 'lever') {
    st.on[g.id] = !st.on[g.id];
    world.juice?.push({ type: 'scene', name: 'click', x: g.x });
  } else world.log?.(String(g.text ?? '…'), '#ffe9c8');
  fire(world, st, 'use', g.id);
  return true;
}

// Each frame: plates pressed and let go, a room cleared of monsters.
export function tickGadgets(world) {
  const map = world.map;
  if (!map || (!map.gadgets?.length && !map.rules?.length) || !world.body) {
    if (world.gadgets?.map && world.gadgets.map !== map) stateOf(world);
    return;
  }
  const st = stateOf(world);
  const b = world.body;
  for (const g of map.gadgets ?? []) {
    if (g.kind !== 'plate') continue;
    const on = b.onGround && Math.abs(g.x - b.x) < (g.w ?? 36) / 2 && Math.abs(g.y - b.y) < 6;
    if (on && !st.standing[g.id]) {
      st.standing[g.id] = true;
      st.on[g.id] = true;
      world.juice?.push({ type: 'scene', name: 'click', x: g.x });
      fire(world, st, 'step', g.id);
    } else if (!on && st.standing[g.id]) {
      st.standing[g.id] = false;
      st.on[g.id] = false;
      fire(world, st, 'leave', g.id);
    }
  }
  const alive = (world.mobs ?? []).some((m) => m.hp > 0);
  if (alive) st.hadMobs = true;
  else if (st.hadMobs) fire(world, st, 'clear', null);
}

// Whether a gadget is on now (for drawing).
export const gadgetOn = (world, id) => Boolean(world.gadgets?.map === world.map && world.gadgets.on[id]);
