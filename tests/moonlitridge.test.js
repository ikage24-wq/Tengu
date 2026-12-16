// Moonlit Ridge (render/moonlitridge/, remade from scratch 2026-12-16, docs/remakes/moonlit-ridge.md): the Wolves' Night
// Market. A star fell on Howling Rock and it's still warm, so the pack cooks over it, and a street of stalls winds up the
// hill to it. These hold it together: the street all the way up, the big pot's lid, the stew line, the dinner bell's road
// to the star, both doors, what the quests need, and every thing standing where its map says.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { MAPS } from '../src/data/maps.js';
import { QUESTS } from '../src/data/quests.js';
import { layoutOf, thingsOf, floorsOf, lightsOf, bulbs, lineY } from '../src/render/moonlitridge/layout.js';
import { wide } from '../src/render/moonlitridge/letters.js';
import { crowdingOf } from '../tools/studio/core/crowding.js';

const M = MAPS.ridge;
const L = layoutOf(M);
const near = (a, b, d = 3) => Math.abs(a - b) <= d;
const onFloor = (x, y) => floorsOf(L).some(([a, b, fy]) => near(y, fy, 1) && x >= a && x <= b);
const ART = new URL('../src/render/moonlitridge/', import.meta.url);

test('the market is all there, street by street', () => {
  assert.equal(M.look.painted, 'moonlitridge');
  for (const p of M.platforms.filter((q) => q.walk !== false)) assert.ok(p.bare && M.underfoot[p.art], `the ledge at ${p.x},${p.y} has no look or no sound`);
  assert.deepEqual(M.zones.map((z) => z.name), ['Moonlit Meadow', 'Wolf Den', 'Howling Rock']);
  assert.equal(L.TERRACES.length, 6);
  for (const k of ['ARCH', 'STAR', 'DEN', 'LID', 'ZIP', 'POST', 'SULK', 'CRUMBS', 'RUG', 'BRIDGE', 'CRAG']) assert.ok(L[k], `${k} is gone`);
  assert.deepEqual([...new Set(L.STALLS.map((s) => s.sells))].sort(), ['blankets', 'bows', 'buns', 'charms', 'lanterns', 'stew']);
  assert.equal(L.STAR.y, Math.min(...L.TERRACES.map((t) => t.y)), 'the star is not at the top');
});

test('you can run from the meadow to the star without a jump, and never into a slope that slows you', () => {
  const up = [L.GY, ...L.TERRACES.map((t) => t.y)];
  L.STAIRS.forEach((s, i) => {
    assert.ok(near(s.foot[1], up[i], 1) && near(s.head[1], up[i + 1], 1), `the stair at ${s.foot[0]} joins the wrong floors`);
    const run = Math.abs(s.head[0] - s.foot[0]);
    assert.ok((s.foot[1] - s.head[1]) / run <= 0.66, `the stair at ${s.foot[0]} is too steep to run up`);
    assert.ok(onFloor(s.foot[0], s.foot[1]) && onFloor(s.head[0], s.head[1]), `the stair at ${s.foot[0]} ends in the air`);
    if (i > 1) assert.ok(Math.sign(s.head[0] - s.foot[0]) !== Math.sign(L.STAIRS[i - 1].head[0] - L.STAIRS[i - 1].foot[0]), 'the street forgot to turn');
  });
  const B = L.BRIDGE;
  assert.ok(onFloor(B.x0 - 4, lineY(B.pts, B.x0)) && onFloor(B.x1 + 4, lineY(B.pts, B.x1)), 'an end of the bridge hangs loose');
});

test('the lid throws you onto the street, and the stew line sets you down in the meadow', () => {
  const s = M.springs[0];
  assert.ok(near(s.x, L.DEN.x) && s.x >= L.LID.x0 && s.x <= L.LID.x1 && s.y === L.LID.y, 'the spring is not on the pot');
  const over = L.TERRACES.filter((t) => s.x > t.x0 && s.x < t.x1 && t.y > s.y - s.up + 14);
  assert.ok(Math.min(...over.map((t) => t.y)) === 680, 'the lid does not throw you to the fourth terrace');
  const z = M.ziplines[0];
  assert.ok(onFloor(z.x1, z.y1 + z.hang) && onFloor(z.x2, z.y2 + z.hang), 'the line starts or ends in the air');
  for (const p of M.portals) assert.ok(Math.abs(p.x - z.x2) > 120, 'the line sets you down in a doorway');
  assert.ok(near(L.POST.x, z.x1, 40) && L.POST.y === z.y1 + z.hang, 'the line hangs from no post');
});

test('every lantern hangs over a floor between its posts, and everything lit gives light', () => {
  for (const s of L.STRINGS) {
    assert.ok(onFloor(s.x, s.y) && onFloor(s.x2, s.y), `a post of the string at ${s.x} stands on nothing`);
    for (const [x, y] of bulbs(s)) assert.ok(x > s.x && x < s.x2 && s.y - y > 60, 'a lantern hangs in people’s way');
  }
  for (const home of [false, true]) for (const t of [...L.STALLS, ...L.TENTS, L.STAR, L.DEN]) assert.ok(lightsOf(L, home).some(([x]) => x === t.x), `no light at ${t.x}`);
});

test('the words on the signs are ones the pack can sew', () => {
  for (const say of [L.ARCH.say, L.POST.say, L.SULK.say, L.CRUMBS.say, ...L.SIGNS.flatMap((s) => [s.say, s.home ?? s.say])]) {
    assert.ok(!/[JQXZ0-9]/.test(say), `"${say}" has a letter they have no wool for`);
    for (const row of say.split('|')) assert.ok(wide(row, 8) > 0);
  }
  assert.ok(L.SIGNS.some((s) => s.home && s.home !== s.say), 'no sign changes when the star goes home');
});

test('the doors: each joined both ways, on the ground, with room round it', () => {
  assert.deepEqual(L.DOORS.map((d) => [d.id, d.kind]).sort(), [['observatory', 'steps'], ['west', 'road']]);
  for (const p of M.portals) {
    const back = MAPS[p.to].portals.find((q) => q.id === p.toPortal);
    assert.ok(back && back.to === 'ridge' && back.toPortal === p.id, `${p.to} does not lead back to ${p.id}`);
    assert.equal(p.y, L.GY);
    for (const t of thingsOf(M)) if (t.y === p.y && t.x !== p.x) assert.ok(t.x + t.x1 < p.x - 44 || t.x + t.x0 > p.x + 44, `${t.name} stands in the ${p.id} door`);
  }
});

test('where the quests send you is the star itself, and nowhere lower', () => {
  const high = Object.values(QUESTS).flatMap((q) => (q.objectives ?? []).filter((o) => o.type === 'visit' && o.map === 'ridge' && o.above != null).map((o) => [q.id, o.above]));
  assert.ok(high.length >= 3);
  for (const [id, above] of high) assert.deepEqual(L.TERRACES.filter((t) => t.y < above).map((t) => t.y), [L.STAR.y], `${id} is done before you reach the star`);
  for (const n of M.nodes) assert.ok(onFloor(n.x, n.y), `the ${n.kind} spot at ${n.x} is in the air`);
  assert.equal(M.nodes.filter((n) => JSON.stringify(n).includes('moon_thyme')).length, 2, 'the moon thyme is gone');
  assert.ok(!M.look.ownLight, 'the ridge keeps the shared day clock (stargazing dates need its night)');
});

test('about three monsters to a screen, both kinds, on floors, clear of the star and the pot', () => {
  const mobs = M.spawns.filter((s) => !s.respawn);
  const per = (mobs.length * (M.perSpawn ?? 1)) / ((M.width * M.height) / (640 * 360));
  assert.ok(per >= 2.4 && per <= 3.5, `${per.toFixed(2)} monsters a screen`);
  for (const s of mobs) assert.ok(onFloor(s.x, s.y ?? L.GY) || M.platforms.some((p) => p.pts), `a ${s.mob} starts in the air at ${s.x},${s.y}`);
  for (const k of ['lupina', 'meteorgolem']) assert.ok(mobs.some((s) => s.mob === k), `no ${k}`);
});

test('nothing overlaps, floats or stands in a doorway, and every thing lives', () => {
  assert.deepEqual(crowdingOf(M).filter((c) => c.level === 'bad').map((c) => c.text), []);
  for (const t of thingsOf(M)) assert.ok(t.life, `${t.name} just stands there`);
});

test('the art keeps no positions of its own: everything placed comes from the map', () => {
  for (const f of fs.readdirSync(ART)) {
    if (f === 'layout.js' || f === 'back.js') continue; // (the far view is drawn in a space of its own)
    const code = fs.readFileSync(new URL(f, ART), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|\s)\/\/[^\n]*/g, '$1').replace(/'[^'\n]*'/g, "''");
    const bad = [...code.matchAll(/(?<![\w#.$])[1-4]\d{3}(?![\w.%])/g)].map((m) => m[0]).filter((n) => n !== '1000');
    assert.deepEqual(bad, [], `render/moonlitridge/${f} holds a place of its own`);
  }
});
