// Planted, never set down (the player 2026-12-06, on a prop's rounded bottom outline sitting on the grass: "stuff just
// seems placed there like this with its down outline looks out of place", then "do it for all the reworked maps and
// dungeons"). Every reworked map and dungeon room draws its props through the kit's planting (scenery.js grounded():
// a piece standing on a floor is carried down past the floor line and cut there). The studio's tips check ('sits') and
// the field stage's window.spots close-ups are how it's looked at; these hold the wiring.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { MAPS } from '../src/data/maps.js';
import { plantsOn } from '../src/render/scenery.js';
import { PLANT_SKIP } from '../src/render/bossart/kit.js';
import { NOT_PLACED } from '../tools/studio/core/tips.js';

const REWORKED = ['sprout', 'meadow1', 'meadow2', 'harbor', 'woods', 'dawnbeach', 'trainfield', 'dock', 'glade', 'grove', 'ruins', 'shrine', 'tea', 'cave', 'springs', 'ridge', 'peak', ...Object.keys(MAPS).filter((id) => /^(manor|hollow)/.test(id))];

test('every reworked map and dungeon room plants its props', () => {
  for (const id of REWORKED) assert.ok(MAPS[id], `${id} is a map`), assert.ok(plantsOn(MAPS[id]), `${id} sets its props down instead of planting them`);
  assert.ok(REWORKED.filter((id) => /^manor/.test(id)).length >= 7 && REWORKED.filter((id) => /^hollow/.test(id)).length >= 7, 'the Manor and the Hollow, gate and rooms');
});

test('far views are left as they are; a farmgate or a back joint is no far view', () => {
  for (const re of [PLANT_SKIP, NOT_PLACED]) {
    for (const k of ['wd:back:far:1468', 'mg:near:3', 'x:peek']) assert.ok(re.test(k), `${re} should leave ${k} alone`);
    for (const k of ['ch:gate:farmgate:f', 'hb:joint:background', 'pm:middle']) assert.ok(!re.test(k), `${re} wrongly leaves ${k} unplanted/unchecked`);
  }
});

// (a "\b" written through a shell can land in a file as a raw backspace: the checks' far-view filter and the
// no-screen-shake guard each held one, silently matching nothing; 2026-12-06)
test('no raw control characters hiding in the code', () => {
  const bad = [];
  const walk = (d) => {
    for (const f of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, f.name);
      if (f.isDirectory()) { if (f.name !== 'node_modules') walk(p); }
      else if (/\.(js|mjs|cjs|html)$/.test(f.name) && /[\x00-\x08\x0b\x0e-\x1f]/.test(fs.readFileSync(p, 'utf8'))) bad.push(p);
    }
  };
  for (const d of ['src', 'tools', 'tests']) walk(new URL(`../${d}/`, import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1'));
  assert.deepEqual(bad, []);
});
