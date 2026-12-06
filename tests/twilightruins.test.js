// Painted Twilight Ruins (render/twilightruins/, the 2026-12-06 remake, docs/remakes/twilight-ruins.md, "A, Nobody Told
// Them": the war ended twenty years ago and nobody told the Pangolin Sentries, so the ruin is still held like a
// fortress). Everything it paints is read from its map (layout.js layoutOf), so what's edited in the studio is what the
// game draws. These hold the ruins together: every ledge painted as what it is, the walls stepping down east to the
// temple, every climb from a floor to a floor, the Temple Roof and the gatehouse the quests send you to, the door
// rules, every door joined both ways, monsters and gathering spots on floors, every lamp on its holder, the Caped
// Candle's state, the bugler's own act, and no position left as a number in the art's code.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { MAPS } from '../src/data/maps.js';
import { QUESTS } from '../src/data/quests.js';
import { layoutOf, floorsOf, DOOR_ROOM, DOOR_CLEAR } from '../src/render/twilightruins/layout.js';
import { GATE, TORII, CROOK } from '../src/render/twilightruins/pieces.js';
import { crowdingOf } from '../tools/studio/core/crowding.js';

const M = MAPS.ruins;
const L = layoutOf(M);
const onFloor = (x, y) => y === L.GY || M.platforms.some((p) => p.y === y && x >= p.x && x <= p.x + p.w);
const floorUnder = (x, y) => Math.min(...floorsOf(L).filter(([a, b, fy]) => x >= a && x <= b && fy >= y).map(([, , fy]) => fy));
const ART = new URL('../src/render/twilightruins/', import.meta.url);

test('the ruins are all there, and every ledge is painted as what it is', () => {
  assert.equal(M.look.painted, 'twilightruins');
  for (const p of M.platforms) {
    assert.ok(p.bare, 'the ruins paint their own ledges');
    assert.ok(['gatehouse', 'rampart', 'watchtower', 'post', 'yard', 'lintel', 'ridge', 'eastwall', 'tower'].includes(p.art), `the ledge at ${p.x},${p.y} has no painted look`);
  }
  assert.deepEqual(M.zones.map((z) => z.name), ['Sunken Crypt', 'Temple Courtyard', 'The Ramparts']);
  // the gatehouse on top west, the rampart and the guard post stepping down east to the courtyard; the watchtower on
  // the rampart; the east wall and the last tower climbing again to the Fox Shrine door
  assert.ok(L.GATEHOUSE.top < L.RAMPART.top && L.RAMPART.top < L.POST.top && L.POST.top < L.YARD.top, 'the walls step down east to the courtyard');
  assert.ok(L.GATEHOUSE.x1 <= L.RAMPART.x0 + 30 && L.RAMPART.x1 <= L.POST.x0 + 50 && L.POST.x1 <= L.YARD.x0 + 70, 'gatehouse, rampart, post and courtyard stand in that order');
  assert.ok(L.WATCH.top < L.RAMPART.top && L.WATCH.x0 >= L.RAMPART.x0 && L.WATCH.x1 <= L.RAMPART.x1, 'the watchtower stands on the rampart');
  assert.ok(L.TOWER.top < L.EASTWALL.top && L.EASTWALL.top < L.YARD.top && L.YARD.x1 <= L.EASTWALL.x0 + 30 && L.EASTWALL.x1 <= L.TOWER.x0 + 30, 'the east wall and the last tower climb again east of the courtyard');
  // the Moon Temple in the courtyard: its ridge walk the Temple Roof, the fallen lintel across its columns
  assert.ok(L.RIDGE.top < L.LINTEL.top && L.LINTEL.top < L.YARD.top, 'the ridge walk over the lintel over the courtyard');
  for (const k of ['RIDGE', 'LINTEL']) assert.ok(L[k].x0 > L.YARD.x0 && L[k].x1 < L.YARD.x1, `the ${k.toLowerCase()} stands over the courtyard`);
  assert.ok(L.TEMPLE.x > L.RIDGE.x0 && L.TEMPLE.x < L.RIDGE.x1 && L.TEMPLE.y === L.YARD.top, 'the temple stands under its ridge walk');
  // the crypt under it all
  assert.ok(L.CRYPT > L.YARD.top && L.CRYPT < L.GY, "the crypt's ceiling is under the courtyard");
  // the wisp-light rises from the censer at the temple's door to the ridge walk
  assert.ok(L.BEAM && L.BEAM.x > L.RIDGE.x0 && L.BEAM.x < L.RIDGE.x1 && L.BEAM.top <= L.RIDGE.top + 60 && L.BEAM.bottom === L.YARD.top, 'the wisp-light lifts you onto the ridge walk');
  // the jokes where the story put them
  assert.ok(L.HALT.y === L.GATEHOUSE.top, 'the HALT! sign stands by the gate');
  assert.ok(L.BUGLER.y === L.WATCH.top, 'the bugler stands on the watchtower');
  assert.ok(L.SANDBAGS.y === L.POST.top, 'the sandbags are at the guard post');
  assert.ok(L.CAPE.y === L.RIDGE.top, 'the Caped Candle is on the Temple Roof');
  assert.ok(L.BOARD.y === L.GY && L.BOARD.x < L.YARD.x0, 'the sentry board is in the barracks');
  assert.ok(L.BUNKS.length >= 2 && L.BUNKS.every((b) => b.y === L.GY && b.x < L.YARD.x0), 'the bunks are in the barracks');
  assert.ok(L.MAILBOX.y === L.GY && L.MAILBOX.x > L.YARD.x1, "the sentries' letterbox is in the east passage");
});

test('every climb starts on a floor and ends on a floor, and every ledge can be reached', () => {
  assert.equal(M.look.ropes, 'painted');
  for (const r of M.ropes) {
    assert.ok(onFloor(r.x, r.top), `the climb at ${r.x} hangs from nothing at ${r.top}`);
    assert.ok(onFloor(r.x, r.bottom), `the climb at ${r.x} ends in the air at ${r.bottom}`);
  }
  for (const p of M.platforms) {
    const climbed = M.ropes.some((r) => r.top === p.y && r.x >= p.x && r.x <= p.x + p.w);
    const lifted = (M.updrafts ?? []).some((u) => u.x > p.x && u.x < p.x + p.w && u.top <= p.y + 60);
    // (the gatehouse is where you come in from the Grove)
    const door = M.portals.some((d) => d.y === p.y && d.x >= p.x && d.x <= p.x + p.w);
    assert.ok(climbed || lifted || door, `nothing takes you up to the ${p.art} ledge`);
  }
  // the sentries' ladders on the walls, ropes down through the courtyard into the crypt
  for (const r of M.ropes) if (r.bottom === L.GY) assert.ok(!r.ladder, 'the ways down into the crypt are ropes');
});

test("the quests' lines are met where they say: the Temple Roof on the ridge walk, the gatehouse on its wall walk", () => {
  const lines = Object.values(QUESTS).flatMap((q) => q.objectives ?? []).filter((o) => o.type === 'visit' && o.map === 'ruins');
  assert.equal(lines.length, 2);
  for (const o of lines) {
    assert.ok(o.above != null && o.x0 != null && o.x1 != null, `"${o.place}" names its place by height and span`);
    const met = floorsOf(L).concat([[L.LINTEL.x0, L.LINTEL.x1, L.LINTEL.top]]).filter(([a, b, y]) => y <= o.above && b >= o.x0 && a <= o.x1);
    assert.equal(met.length, 1, `"${o.place}" is met on one floor only`);
  }
  const roof = lines.find((o) => /Temple Roof/.test(o.place));
  assert.ok(roof.x0 <= L.RIDGE.x0 && roof.x1 >= L.RIDGE.x1 && roof.above >= L.RIDGE.top && roof.above < L.LINTEL.top, 'the Temple Roof is the ridge walk');
  const gate = lines.find((o) => /gatehouse/.test(o.place));
  assert.ok(gate.x0 <= L.GATEHOUSE.x0 && gate.x1 >= L.GATEHOUSE.x1 && gate.above >= L.GATEHOUSE.top && gate.above < L.WATCH.top + 100, "the gatehouse's line is its wall walk");
});

test('the door rules: every door on a floor with room, nothing crowding its doorway', () => {
  for (const p of M.portals.filter((q) => !q.hidden)) {
    const y = p.y ?? L.GY;
    assert.ok(onFloor(p.x, y), `the ${p.id} door stands on a floor`);
    assert.ok(p.x >= DOOR_ROOM && L.WIDTH - p.x >= DOOR_ROOM, `the ${p.id} door has room round it`);
    for (const r of M.ropes) if (r.top === y || r.bottom === y) assert.ok(Math.abs(r.x - p.x) >= DOOR_CLEAR, `a climb at ${r.x} crowds the ${p.id} door`);
    for (const u of M.updrafts ?? []) if (u.bottom === y || u.top <= y) assert.ok(Math.abs(u.x - p.x) >= DOOR_CLEAR + u.w / 2, `the wisp-light crowds the ${p.id} door`);
    // (the Fox Shrine door and the crypt tunnel stand one over the other, on their own floors)
    for (const q of M.portals) if (q !== p && !q.hidden && (q.y ?? L.GY) === y) assert.ok(Math.abs(q.x - p.x) >= 200, `the ${q.id} and ${p.id} doors crowd each other`);
  }
});

test('the doors are painted, each joined both ways', () => {
  assert.deepEqual(M.portals.map((p) => p.id).sort(), ['east', 'shrine', 'west']);
  const kinds = { west: 'gate', shrine: 'torii', east: 'tunnel' };
  for (const p of M.portals) {
    assert.equal(p.art?.kind, kinds[p.id], `${p.id} is painted as its own door`);
    assert.ok(p.way && p.signed && p.wipe, `${p.id} is a signed door with its own wipe`);
    const there = MAPS[p.to]?.portals.find((q) => q.id === p.toPortal);
    assert.ok(there, `${p.id} leads to ${p.to}'s ${p.toPortal}, which exists`);
    assert.equal(there.to, 'ruins', `${p.to}'s ${p.toPortal} leads back to the ruins`);
    assert.equal(there.toPortal, p.id, `${p.to}'s ${p.toPortal} comes out at the ruins' ${p.id}`);
  }
  const at = (id) => M.portals.find((p) => p.id === id);
  assert.equal(at('west').to, 'grove');
  assert.equal(at('shrine').to, 'shrine');
  assert.equal(at('east').to, 'tea');
  assert.ok(at('west').y === L.GATEHOUSE.top && at('west').x < L.GATEHOUSE.x1, 'you come in from the Grove at the gatehouse');
  assert.ok(at('shrine').y === L.TOWER.top && at('shrine').x > L.TOWER.x0, 'the Fox Shrine door is on the last tower');
  assert.ok((at('east').y ?? L.GY) === L.GY && at('east').x > L.MAILBOX.x, 'the Tea Terraces tunnel is at the end of the crypt');
});

test('monsters and gathering spots stand on floors, none on the gatehouse, the watchtower or the guard post', () => {
  const quiet = M.platforms.filter((p) => p.noSpawn);
  assert.deepEqual(quiet.map((p) => p.art).sort(), ['gatehouse', 'post', 'watchtower']);
  for (const s of M.spawns ?? []) {
    assert.ok(onFloor(s.x, s.y), `a spawn at ${s.x},${s.y} stands on no floor`);
    for (const p of quiet) assert.ok(!(s.y === p.y && s.x >= p.x && s.x <= p.x + p.w), `a spawn at ${s.x} stands on the ${p.art}`);
  }
  assert.ok((M.spawns ?? []).length >= 15, 'the ruins are a hunting map');
  // the sentries keep to the walls and the crypt: never on the Temple Roof
  for (const s of M.spawns ?? []) if (s.y === L.RIDGE.top) assert.ok(!(s.mobs ?? [s.mob]).includes('boneknight'), 'no sentry on the temple roof');
  for (const n of M.nodes ?? []) assert.ok(onFloor(n.x, n.y), `the ${n.kind} spot at ${n.x},${n.y} stands on no floor`);
});

test('every lamp hangs on its holder', () => {
  const door = (kind) => L.DOORS.find((d) => d.kind === kind);
  const near = (a, b, d) => Math.abs(a - b) <= d;
  for (const l of L.TORCHES) assert.ok(near(l.x, door('gate').x + GATE.torch[0], 4) && near(l.y, door('gate').y + GATE.torch[1], 12), "the torch is in the gate's bracket");
  for (const l of L.SHRINE_LAMPS) assert.ok(near(l.x, door('torii').x + TORII.lamp[0], 4) && near(l.y, door('torii').y + TORII.lamp[1], 16), "the paper lantern hangs from the torii's beam");
  for (const l of L.LANTERNS) assert.ok(near(floorUnder(l.x - 16, l.y) - l.y, CROOK - 15, 4), `the lantern at ${l.x} hangs from its crook`);
  for (const l of L.CENSER_LAMPS) assert.ok(l.x === L.BEAM.x && l.y < L.BEAM.bottom && l.y > L.BEAM.bottom - 80, "the censer's glow is on the censer");
  for (const l of L.BARRACKS_LAMPS) assert.ok(l.x < L.YARD.x0 && l.y > L.CRYPT && l.y < L.GY, 'the barracks lamp hangs in the barracks');
  assert.ok(L.TORCHES.length && L.SHRINE_LAMPS.length && L.LANTERNS.length && L.CENSER_LAMPS.length && L.BARRACKS_LAMPS.length, 'every kind of lamp is lit');
});

test("the Caped Candle's state: on the Temple Roof until Nim's quest sends it home", async () => {
  const { ruinsState } = await import('../src/render/twilightruins/index.js');
  const map = { ...M };
  ruinsState(map, {});
  assert.equal(map.trCapeHome, false);
  assert.equal(map.trYou, null);
  ruinsState(map, { capeHome: true, x: 400 });
  assert.equal(map.trCapeHome, true);
  assert.equal(map.trYou.y, L.GY);
  const scene = fs.readFileSync(new URL('../src/render/scene.js', import.meta.url), 'utf8');
  assert.ok(/capeHome: world\.char\.quests\?\.nim_cape\?\.state === 'done'/.test(scene));
  assert.ok(!M.look.ownLight, 'the ruins keep the shared day clock');
});

test("the sentry board counts the game's days, and the bugler has his own act", () => {
  const src = fs.readFileSync(new URL('index.js', ART), 'utf8');
  assert.ok(/dateOf\(map\.dayMs\)/.test(src), "the board reads the game's day");
  const day = fs.readFileSync(new URL('../src/world/daytime.js', import.meta.url), 'utf8');
  assert.ok(/world\.map\.dayMs = /.test(day), 'the day clock hands every map its time');
  // the watchtower bugler blows the evening call; the wild sentries keep their own four pieces (no bugles in the field)
  const acts = src.match(/acts: \[([^\]]+)\]/)[1];
  assert.ok(acts.includes("'bugle'") && !acts.includes("'dig'"), 'the bugler bugles and never digs up on his tower');
  const pg = fs.readFileSync(new URL('../src/render/pangolin/index.js', import.meta.url), 'utf8');
  assert.ok(/const ORDER = \['salute', 'dig', 'nap', 'polish'\];/.test(pg) && /m\.acts \?\? ORDER/.test(pg), "the wild sentries' act is unchanged");
});

test('nothing in the ruins overlaps, floats or stands in a doorway (the crowding check)', () => {
  const bad = crowdingOf(M).filter((c) => c.level === 'bad');
  assert.deepEqual(bad.map((c) => c.text), []);
});

test('the lock keeps every prop where the map says (within a little)', () => {
  assert.ok(L.LOCKS.length >= 8);
  for (const l of L.LOCKS) {
    assert.ok(!l.why, `${l.id} found no place: ${l.why}`);
    assert.ok(Math.abs(l.x - l.from) <= 4, `${l.id} was moved ${l.x - l.from} px: move it in the map`);
  }
});

test('the art keeps no positions of its own: everything placed comes from the map', () => {
  for (const f of fs.readdirSync(ART)) {
    if (f === 'layout.js') continue;
    const src = fs.readFileSync(new URL(f, ART), 'utf8');
    for (const n of ['660', '1040', '1160', '1290', '1510', '1720', '2490', '2890', '1194', '1336', '1420', '1530', '2170', '2380', '2500', '2900', '1850', '1265', '1770', '2760', '3320', '3258', '2610', '1110', '2290', '2060', '2960', '2700']) assert.ok(!new RegExp(`(?<![.\\w#-])${n}(?![.\\w])`).test(src), `${f} still places something at ${n}`);
  }
});

// Planted (the player 2026-12-06: no bottom outline sitting on a floor): everything the ruins stand on a floor is drawn
// through plant(), cut at the floor line. Only what hangs, sways, turns or is the floor itself is drawn whole.
test('everything the ruins stand on a floor is planted in it, never set down on it', () => {
  const src = fs.readFileSync(new URL('index.js', ART), 'utf8');
  for (const n of ['watchtower', 'ladder', 'rope', 'gate', 'gateLeaf', 'torii', 'tunnel', 'halt', 'sandbags', 'crook', 'mint', 'lily', 'steps', 'column', 'censer', 'capeCandle', 'bunk', 'board', 'mailbox', 'cella']) {
    assert.ok(src.includes(`plant(ctx, ${n}Piece(`), `${n}Piece is drawn without plant(): its bottom outline would sit on its floor`);
    assert.ok(!src.includes(`at(ctx, ${n}Piece(`) && !src.includes(`both(ctx, ${n}Piece(`), `${n}Piece is drawn whole somewhere (at/both): plant it`);
  }
  // (drawn whole: the walls, the courtyard's slab, the crypt and the fallen lintel are floors themselves; the roof rests
  // on the columns and the nest on its eaves; the helmets, the lamps and the lanterns hang; the blanket lies on its bunk;
  // the letterbox's flag turns)
  const whole = new Set(['wall', 'yard', 'crypt', 'lintel', 'roof', 'nest', 'helmet', 'blanket', 'hangLamp', 'paperLantern', 'lantern', 'mailFlag']);
  for (const [, n] of src.matchAll(/(?:at|both)\(ctx, (\w+)Piece\(/g)) assert.ok(whole.has(n), `${n}Piece is drawn whole: if it stands on a floor, plant it (and add it to the planted list here)`);
});
