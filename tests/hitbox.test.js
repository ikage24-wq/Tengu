// The hit box check (2026-12-03, the player: "please polish the hitboxes they seem horrible, make a
// check for hitboxes"). Every Warrior blade blow's box sits on where its blade is drawn through the
// cut (tools/hitcheck.mjs): no hit where nothing was drawn, no blade that passes through and misses.
// They reached 20-50 px past the blade and up to 100 px over it before.
import test from 'node:test';
import assert from 'node:assert/strict';
import { report, fitted, MARGIN, BODY } from '../tools/hitcheck.mjs';
import { HITBOXES } from '../src/world/hitboxes.js';

const rows = report();
const id = (r) => (r.i ? `${r.key}#${r.i}` : r.key);

test('every Warrior blade blow has a fitted box', () => {
  assert.ok(rows.length >= 40, `${rows.length} blade blows`);
  const missing = rows.filter((r) => !HITBOXES[id(r)]).map(id);
  assert.deepEqual(missing, [], 'run node tools/hitcheck.mjs --write');
  const stale = Object.keys(HITBOXES).filter((k) => !rows.some((r) => id(r) === k));
  assert.deepEqual(stale, [], 'boxes for blows that are gone');
});

test('each box is the one its drawn blade gives: redraw or retime a move and this fails until the boxes are written again', () => {
  const bad = [];
  for (const r of rows) {
    const want = fitted(r.sweep, r.around);
    const got = HITBOXES[id(r)];
    if (got && want.some((v, i) => Math.abs(v - got[i]) > 1)) bad.push(`${id(r)}: [${got}] but its blade gives [${want}]`);
  }
  assert.deepEqual(bad, [], 'node tools/hitcheck.mjs --write');
});

test('no box reaches past its blade by more than a little, and none falls short of it', () => {
  const bad = [];
  // (Not fitted to the blade on purpose, world/melee.js: Skylark's top blow is the flip's whole circle (`circle`).)
  const WIDE = { 'wrskylark#1': ['reach', 'over', 'under'] };
  for (const r of rows) {
    const wide = WIDE[id(r)] ?? [];
    if (wide.length === 3) continue;
    if (wide.includes('reach')) r.over = 0;
    // (In front: MARGIN.x past the tip, or a body's width ahead of her if the blade is closer in.)
    const front = r.around ? Math.max(MARGIN.x, BODY.w + 6 - Math.max(r.sweep.x1, -r.sweep.x0)) : Math.max(MARGIN.x, BODY.w - r.sweep.x1);
    if (r.over > front + 1) bad.push(`${id(r)}: ${r.over} px of reach past the blade`);
    if (r.short > 0) bad.push(`${id(r)}: its blade reaches ${r.short} px past its box`);
    if (r.tall > MARGIN.y + 1) bad.push(`${id(r)}: ${r.tall} px over the blade`);
    if (r.low > MARGIN.y + 1) bad.push(`${id(r)}: ${r.low} px under the blade`);
    if (r.tall < 0 || r.low < 0) bad.push(`${id(r)}: the blade goes outside its box (${r.tall}, ${r.low})`);
  }
  assert.deepEqual(bad, []);
});
