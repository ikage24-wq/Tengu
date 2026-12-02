// Gadgets and room rules: things in a room that do something, and "when this, then that" (made in Tengu Studio's
// easy Build, docs/studio.md "Gadgets and rules"; saved in a map's layout as `gadgets` and `rules`).
// (2026-12-02, the Tengu Maker's phase 0, docs/studio/maker-plan.md: gadgets remember, change with the story and give.
// Story flags (`char.flags`) and each gadget's own switches (`char.selves`, per map and gadget, A to D) are kept
// with the character, so they last; a gadget has `pages`, each with `if` conditions and its own `text`, `gives`
// or look, the last page whose conditions hold being the one in force (RPG Maker's event pages); rules take `if`
// conditions too. A chest gives what it holds once, then stays open.)
//   gadgets: [{ id, kind: 'lever' | 'plate' | 'sign' | 'bridge' | 'chest', x, y, on, w, text, gives, pages }]
//     chest   Up next to it opens it once (its own switch A): gives `gives` [{ item, n } | { gold }], fires 'use'
//   conditions (`if`): { flag, not, self, quest: { id, state } }: a story flag on (or off with `not`), this gadget's
//     own switch, a quest in a state (available, active, ready, done); all must hold
//   more actions: { type: 'flag', name, to } (a story flag), { type: 'self', of, name, to } (a gadget's switch),
//     { type: 'give', item, n } | { type: 'gold', n }, { type: 'quest', id } (offers it: starts it)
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
import { addItem } from '../core/inventory.js';
import { ITEMS } from '../data/items.js';
import { questState, acceptQuest } from '../core/quests.js';

// ---------- what lasts: story flags and each gadget's own switches, kept with the character ----------
export const flagOn = (world, name) => Boolean(world.char?.flags?.[name]);
export function setFlag(world, name, to = true) {
  if (!world.char || !name) return;
  (world.char.flags ??= {})[name] = Boolean(to);
}
const selfKey = (world, gid, name = 'A') => `${world.map.id}:${gid}:${name}`;
export const selfOn = (world, gid, name = 'A') => Boolean(world.char?.selves?.[selfKey(world, gid, name)]);
function setSelf(world, gid, name = 'A', to = true) {
  if (!world.char) return;
  (world.char.selves ??= {})[selfKey(world, gid, name)] = Boolean(to);
}
// Whether conditions hold (no conditions: always).
export function holds(world, cond, gid = null) {
  if (!cond) return true;
  if (cond.flag && flagOn(world, cond.flag) === Boolean(cond.not)) return false;
  if (cond.self && gid != null && !selfOn(world, gid, cond.self)) return false;
  if (cond.quest?.id && world.char && questState(world.char, cond.quest.id) !== cond.quest.state) return false;
  return true;
}
// The page of a gadget in force now: the last one whose conditions hold, laid over the gadget itself.
export function pageOf(world, g) {
  const pages = g.pages ?? [];
  for (let i = pages.length - 1; i >= 0; i--) if (holds(world, pages[i].if, g.id)) return { ...g, ...pages[i] };
  return g;
}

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
      return;
    case 'flag':
      setFlag(world, a.name, a.to ?? true);
      return;
    case 'self':
      setSelf(world, a.of, a.name ?? 'A', a.to ?? true);
      return;
    case 'give':
      give(world, [{ item: a.item, n: a.n ?? 1 }]);
      return;
    case 'gold':
      give(world, [{ gold: a.n ?? 0 }]);
      return;
    case 'quest':
      if (a.id && world.char && questState(world.char, a.id) === 'available') acceptQuest(world.char, a.id);
  }
}
// Hands over items and gold, each named in the log (an item the game doesn't know is skipped). -> false if the bag
// was too full for something (what fit is kept)
function give(world, list) {
  let all = true;
  for (const it of list ?? []) {
    if (it.gold) {
      world.char.gold = (world.char.gold ?? 0) + it.gold;
      world.log?.(`+${it.gold} gold`, '#ffe08a');
    } else if (it.item && ITEMS[it.item]) {
      if (!addItem(world.char.inventory, it.item, it.n ?? 1)) {
        world.log?.('Your bag is full.', '#ffb3c6');
        all = false;
        continue;
      }
      world.log?.(`Got ${ITEMS[it.item].name}${(it.n ?? 1) > 1 ? ` x${it.n}` : ''}!`, '#bff0dc');
    }
  }
  return all;
}

function fire(world, st, type, of) {
  for (const r of world.map.rules ?? []) {
    if (r.when?.type !== type || (r.when.of != null && r.when.of !== of)) continue;
    if (r.once !== false && st.fired[r.id]) continue;
    if (!holds(world, r.if)) continue;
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
  const found = list.find((q) => (q.kind === 'lever' || q.kind === 'sign' || q.kind === 'chest') && Math.abs(q.x - b.x) < NEAR && Math.abs(q.y - b.y) < 30);
  if (!found) return false;
  const g = pageOf(world, found);
  if (g.kind === 'lever') {
    st.on[g.id] = !st.on[g.id];
    world.juice?.push({ type: 'scene', name: 'click', x: g.x });
  } else if (g.kind === 'chest') {
    // (opened once: its own switch A remembers, so it stays open, emptied, from then on)
    if (selfOn(world, g.id, 'A')) world.log?.(String(g.emptyText ?? 'It\'s empty.'), '#ffe9c8');
    else if (give(world, g.gives)) {
      // (only once everything in it is yours does it stay open: a full bag leaves the rest in it)
      setSelf(world, g.id, 'A', true);
      world.juice?.push({ type: 'scene', name: 'furnPlace', x: g.x });
      if (g.text) world.log?.(String(g.text), '#ffe9c8');
    }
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
