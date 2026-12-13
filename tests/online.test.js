// Online party play (src/net/online.js) between two games in one process, over the local
// BroadcastChannel link: each player's game loads its own copy of the online module.
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { createCharacter } from '../src/core/character.js';
import { makeEquip } from '../src/core/items.js';
import { createWorld, updateWorld, loadMap } from './support/world.js';

globalThis.TENGU_NET_LOCAL = true;
const DT = 1 / 60;
const idle = { held: new Set(), pressed: new Set() };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

function hero(name) {
  const char = createCharacter(name, {});
  Object.assign(char, { job: 'warrior', level: 30 });
  // (A strong hero: there are no stat points since the rules remake of 2026-12-07, so a strong sword.)
  char.equipment.weapon = makeEquip('sword_30', { quality: 1 });
  const world = createWorld(char);
  loadMap(world, 'woods', 'start');
  world.god = true;
  return world;
}

// Runs both games for a while, letting messages through between frames.
async function play(pairs, seconds) {
  for (let i = 0; i < seconds * 20; i++) {
    for (const [net, world] of pairs) {
      for (let k = 0; k < 3; k++) updateWorld(world, DT, idle);
      net.tickNet(world, DT * 3);
    }
    await wait(5);
  }
}

async function room() {
  const A = await import('../src/net/online.js?player=a' + Math.random());
  const B = await import('../src/net/online.js?player=b' + Math.random());
  const a = hero('Hana');
  const b = hero('Kai');
  A.hostRoom(a);
  await wait(20);
  B.joinRoom(b, A.online.code);
  await play([[A, a], [B, b]], 1);
  return { A, B, a, b, pairs: [[A, a], [B, b]] };
}

test('friends in a room see each other, and the monsters are the first arrival\'s', async () => {
  const { A, B, a, b, pairs } = await room();
  assert.equal(A.online.status, 'on');
  assert.equal(B.online.status, 'on');
  assert.deepEqual(B.online.order, A.online.order);
  assert.equal(A.othersHere(a)[0]?.name, 'Kai');
  assert.equal(B.othersHere(b)[0]?.name, 'Hana');
  // The host got there first: its game runs the monsters, the guest's shows the same ones.
  assert.equal(A.online.claim, 'woods');
  assert.equal(B.online.claim, null);
  assert.equal(b.mobs.length, a.mobs.length);
  assert.ok(b.mobs.every((m) => m.net?.startsWith(`${A.online.id}:`)), 'the guest shows the host\'s monsters');
  // Moving shows up on the other screen.
  b.body.x += 120;
  await play(pairs, 0.6);
  assert.ok(Math.abs(A.othersHere(a)[0].body.x - b.body.x) < 8);
  A.leaveRoom(a);
  B.leaveRoom(b);
});

test('a guest\'s blows land on the host\'s monster, and its fall is shared', async () => {
  const { A, B, a, b, pairs } = await room();
  const m = b.mobs.find((o) => o.hp > 0 && Math.abs(o.y - b.body.y) < 4 && !o.def.boss);
  const owned = a.mobs.find((o) => o.net === m.net || `${A.online.id}:${o.uid}` === m.net);
  assert.ok(owned, 'the same monster in both games');
  owned.hp = 30;
  await play(pairs, 0.3);
  const expA = a.char.exp;
  const expB = b.char.exp;
  for (let i = 0; i < 40 && owned.hp > 0; i++) {
    b.body.x = m.x - 28;
    b.body.facing = 1;
    updateWorld(b, DT, { held: new Set(['KeyZ']), pressed: new Set(['KeyZ']) });
    await play(pairs, 0.15);
  }
  assert.ok(owned.hp <= 0, 'the host\'s monster fell to the guest');
  await play(pairs, 0.3);
  assert.ok(b.char.exp > expB, 'the guest gets the EXP');
  assert.ok(a.char.exp > expA, 'the host on the same map gets a party share');
  assert.ok(b.char.exp - expB > a.char.exp - expA, 'the one who fought it gets more');
  A.leaveRoom(a);
  B.leaveRoom(b);
});

test('when the player running a map leaves it, the next one takes its monsters over', async () => {
  const { A, B, a, b, pairs } = await room();
  loadMap(a, 'harbor', 'start');
  await play(pairs, 0.6);
  assert.equal(B.online.claim, 'woods', 'the guest runs the woods now');
  const alive = b.mobs.filter((m) => m.hp > 0).length;
  assert.ok(alive > 0);
  // Its monsters keep moving and come back when they fall, as in single player.
  const m = b.mobs.find((o) => o.hp > 0 && !o.def.boss);
  m.hp = 0;
  await play(pairs, 0.3);
  assert.ok(b.spawner.slots.some((s) => s.mob === m || s.mob?.hp === 0), 'the fallen one waits in its spawn slot');
  // Coming back, the host is shown the guest's monsters instead of its own.
  loadMap(a, 'woods', 'start');
  await play(pairs, 0.6);
  assert.equal(A.online.claim, null);
  assert.equal(B.online.claim, 'woods');
  assert.ok(a.mobs.length > 0 && a.mobs.every((o) => o.net?.startsWith(`${A.online.id}:`) || o.net?.startsWith(`${B.online.id}:`)));
  // Leaving the room, the host's game runs what it shows.
  A.leaveRoom(a);
  B.leaveRoom(b);
  assert.equal(a.mirror, null);
});


test('a boss\'s two-person mechanics reach friends on the map: the ring, who\'s in it, the guard and its break', async () => {
  const { spawnMob } = await import('../src/world/mobs.js');
  const { mechOf, coopHit } = await import('../src/world/coopboss.js');
  const { A, B, a, b, pairs } = await room();
  // The host runs the woods: a Queen Bee and Old MacGoblin turn up beside the two of them.
  const queen = spawnMob(a.map, { mob: 'queenbee', x: a.body.x + 60, y: a.body.y });
  const mac = spawnMob(a.map, { mob: 'macgoblin', x: a.body.x - 90, y: a.body.y });
  a.mobs.push(queen, mac);
  b.body.x = a.body.x + 10;
  await play(pairs, 0.6);
  const split = mechOf(queen, 'split');
  assert.ok(split, 'the host armed the queen');
  split.next = 0;
  await play(pairs, 0.6);
  const ring = split.ring;
  assert.ok(ring, 'a share ring is marked');
  const shown = b.mobs.find((m) => m.net === queen.net);
  assert.ok(shown?.coop, 'the guest\'s queen carries the mechanics');
  const seen = mechOf(shown, 'split').ring;
  assert.ok(seen && Math.abs(seen.x - ring.x) < 2 && seen.w === ring.w, 'the guest sees the same ring');
  assert.ok(seen.t > 0 && seen.t <= seen.warn, 'its countdown runs on the guest\'s screen too');
  assert.equal(typeof seen.n, 'number', 'with the count of who stands in it');
  // The guard: struck from both sides on the host, the guest sees it break.
  const macShown = b.mobs.find((m) => m.net === mac.net);
  assert.equal(mechOf(macShown, 'sides').guard, true, 'the guest sees the guard up');
  coopHit(a, mac, { damage: 100, fromX: mac.x - 50 });
  await play(pairs, 0.3);
  assert.ok(mechOf(macShown, 'sides').hits[-1] != null, 'the struck side shows lit');
  coopHit(a, mac, { damage: 100, fromX: mac.x + 50 });
  await play(pairs, 0.3);
  assert.equal(mechOf(macShown, 'sides').guard, false, 'broken on the guest\'s screen');
  assert.ok(b.coopFx.some((f) => f.kind === 'crack' && f.boss === 'macgoblin'), 'and the guest sees it shatter');
  // The bosses gone, the guest's screen clears.
  queen.hp = 0;
  mac.hp = 0;
  await play(pairs, 0.6);
  assert.ok(!b.mobs.some((m) => m.coop && m.hp > 0), 'no telegraphs left on the guest\'s screen');
  A.leaveRoom(a);
  B.leaveRoom(b);
});

test('in a shared dungeon run friends see each other and the leader\'s monsters; a run of your own stays solo', async () => {
  const { A, B, a, b, pairs } = await room();
  // Both in the first room of Rootwood Hollow, in one shared run that the host leads.
  const { joinRun } = await import('../src/world/dungeon.js');
  joinRun(a, { dungeon: 'hollow', roles: { you: 'tank', [B.online.id]: 'dps' }, leader: A.online.id, hard: false });
  joinRun(b, { dungeon: 'hollow', roles: { [A.online.id]: 'tank', you: 'dps' }, leader: A.online.id, hard: false });
  await play(pairs, 1);
  assert.equal(A.othersHere(a)[0]?.name, 'Kai', 'the leader sees the friend in the run');
  assert.equal(B.othersHere(b)[0]?.name, 'Hana', 'the friend sees the leader');
  assert.ok(b.mobs.length > 0 && b.mobs.every((m) => m.net?.startsWith(`${A.online.id}:`)), 'the friend is shown the leader\'s monsters');
  // Someone on the same map who isn't in your run stays out of sight.
  b.dungeon.roles = { you: 'dps' };
  assert.equal(B.othersHere(b).length, 0, 'another group\'s run is a world of its own');
  // A run of your own (no friends in it) is solo.
  delete a.dungeon.shared;
  assert.equal(A.othersHere(a).length, 0, 'a solo run shows no one');
  A.leaveRoom(a);
  B.leaveRoom(b);
});

// The version check (engine upgrade 7, 2026-12-13): a guest is let in only on the host's version,
// before anything else passes between the games; on a mismatch nobody joins and each side is told
// which game needs updating.
async function pair(hostVersion, guestVersion) {
  const A = await import('../src/net/online.js?player=a' + Math.random());
  const B = await import('../src/net/online.js?player=b' + Math.random());
  A.online.version = hostVersion;
  B.online.version = guestVersion;
  const a = hero('Hana');
  const b = hero('Kai');
  A.hostRoom(a);
  await wait(20);
  B.joinRoom(b, A.online.code);
  await play([[A, a], [B, b]], 1);
  return { A, B, a, b };
}
const said = (world, words) => world.messages.some((m) => m.text.includes(words));

test('two games on the same version join as before', async () => {
  const { A, B, a, b } = await pair('0.1.12', '0.1.12');
  assert.equal(B.online.status, 'on');
  assert.deepEqual(B.online.order, A.online.order);
  assert.equal(A.online.order.length, 2);
  assert.equal(A.othersHere(a)[0]?.name, 'Kai');
  assert.equal(B.othersHere(b)[0]?.name, 'Hana');
  assert.ok(said(b, 'You joined room'));
  assert.equal(B.online.error, null);
  A.leaveRoom(a);
  B.leaveRoom(b);
});

test('a guest on an older version is turned away, and both are told the guest must update', async () => {
  const { A, B, a, b } = await pair('0.1.12', '0.1.11');
  assert.equal(B.online.status, 'off', 'the guest is not in the room');
  assert.equal(B.online.error, 'Your game is older: update Tengu.');
  assert.ok(said(b, "Couldn't join: your game is older than the host's."));
  assert.ok(said(b, 'Update Tengu to play together (host: v0.1.12, you: v0.1.11).'));
  assert.equal(A.online.status, 'on', 'the host keeps its room');
  assert.deepEqual(A.online.order, [A.online.id], 'nobody joined');
  assert.equal(A.online.ghosts.size, 0, 'the host shows no one');
  assert.ok(said(a, "Kai couldn't join: their game is older than yours."));
  assert.ok(said(a, 'They need to update Tengu (them: v0.1.11, you: v0.1.12).'));
  assert.ok(!said(a, 'joined the room'));
  assert.equal(b.net, null, 'the guest plays on alone');
  A.leaveRoom(a);
});

test('a guest on a newer version is turned away, and both are told the host must update', async () => {
  const { A, B, a, b } = await pair('0.1.11', '0.2.0');
  assert.equal(B.online.status, 'off');
  assert.equal(B.online.error, 'The host needs to update Tengu.');
  assert.ok(said(b, "Couldn't join: the host's game is older than yours."));
  assert.ok(said(a, "Kai couldn't join: your game is older than theirs."));
  assert.ok(said(a, 'Update Tengu to play together (them: v0.2.0, you: v0.1.11).'));
  assert.deepEqual(A.online.order, [A.online.id]);
  A.leaveRoom(a);
});

test('a game from before the check is kept out: nothing it sends reaches the host or the other guests', async () => {
  const { openLink } = await import('../src/net/link.js');
  const A = await import('../src/net/online.js?player=a' + Math.random());
  const C = await import('../src/net/online.js?player=c' + Math.random());
  const a = hero('Hana');
  const c = hero('Mira');
  A.hostRoom(a);
  await wait(20);
  C.joinRoom(c, A.online.code);
  await play([[A, a], [C, c]], 0.5);
  assert.equal(C.online.status, 'on');
  // An old game says hello without a version and starts talking at once, as games did before.
  const heard = [];
  const old = openLink(A.online.code, false, {
    onReady() {
      const id = old.id;
      old.send({ t: 'hi', name: 'Oldie', id });
      old.send({ t: 'prof', name: 'Oldie', id, level: 9 });
      old.send({ t: 'chat', text: 'hello?', id });
    },
    onMessage: (msg) => heard.push(msg.t),
    onPeer() {},
    onClose() {},
  });
  await play([[A, a], [C, c]], 0.5);
  assert.ok(heard.includes('version'), 'the old game is told');
  assert.ok(!heard.includes('roster'), 'and never let in');
  assert.equal(A.online.order.length, 2);
  assert.ok(![...A.online.ghosts.values()].some((g) => g.name === 'Oldie'), 'the host shows no old game');
  assert.ok(![...C.online.ghosts.values()].some((g) => g.name === 'Oldie'), 'nor does the other guest');
  assert.ok(!said(c, 'hello?') && !said(a, 'hello?'));
  assert.ok(said(a, "Oldie couldn't join: their game is older than yours."));
  assert.ok(said(a, '(them: old version, you: '));
  old.close();
  A.leaveRoom(a);
  C.leaveRoom(c);
});

test('which version is older, and the words stay short enough for the chat log', async () => {
  const { compareVersions } = await import('../src/net/online.js');
  assert.ok(compareVersions('0.1.9', '0.1.11') < 0);
  assert.ok(compareVersions('0.2.0', '0.1.11') > 0);
  assert.equal(compareVersions('1.0', '1.0.0'), 0);
  assert.ok(compareVersions(undefined, '0.0.1') < 0, 'no version is the oldest');
  assert.equal(compareVersions(undefined, undefined), 0);
  const { versionMessage } = await import('../src/net/online.js');
  for (const [m, t] of [['0.1.11', '0.10.12'], ['0.10.12', '0.1.11'], ['1.0', '1.0.0'], ['0.10.12', undefined]]) {
    // (Names are at most 12 letters: ui/creator.js.)
    for (const words of [versionMessage(m, t, 'the host', true), versionMessage(m, t, 'Abcdefghijkl', false)]) {
      for (const line of words.lines) assert.ok(line.length <= 64, line);
      assert.ok(words.short.length <= 34, words.short); // (the join screen's note is narrow)
    }
  }
});
