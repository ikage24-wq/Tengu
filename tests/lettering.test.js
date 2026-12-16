// Lettering on painted maps (2026-12-02, the player on Pastel Harbor's signs: "the text font looks horrible and
// soulless also, add a rule and check"). Every sign, name board and tag a painted map draws goes through the lettering
// styles (render/lettering.js: a designed font the game loads, its own colours and outline, its board), never the UI's
// plain Nunito; and each style's font is one the game actually loads.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { STYLES, SIGN_FONTS } from '../src/render/lettering.js';

// Painted maps made before this rule, whose signs still need their lettering (a follow-up; may only shrink).
const NOT_YET = ['sproutvillage'];
const PAINTED = ['hotiron', 'stonewind', 'lanternlagoon', 'coinbridge', 'harbor', 'cloverhills', 'petalmeadow', 'sproutvillage', 'slowmoss', 'hushbell', 'loosespell', 'duskbell', 'ninegates', 'onepot', 'sunpipes', 'serpentsprings', 'moonlitridge', 'frozenpeak'];

test('no painted map writes in the plain UI font', () => {
  for (const dir of PAINTED) {
    if (NOT_YET.includes(dir)) continue;
    for (const f of fs.readdirSync(new URL(`../src/render/${dir}/`, import.meta.url))) {
      const src = fs.readFileSync(new URL(`../src/render/${dir}/${f}`, import.meta.url), 'utf8');
      assert.ok(!/Nunito/.test(src), `render/${dir}/${f} writes in Nunito: give it a lettering style (render/lettering.js)`);
      assert.ok(!/signBoard\(/.test(src), `render/${dir}/${f} uses the plain signBoard: use letterSign`);
    }
  }
});

test("every lettering style's font is one the game loads", () => {
  // (the game's own fonts since 2026-12-13: index.html links assets/fonts/fonts.css, tools/fonts.mjs)
  const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.ok(html.includes('href="assets/fonts/fonts.css"'), 'index.html loads the game\'s own fonts');
  const css = fs.readFileSync(new URL('../assets/fonts/fonts.css', import.meta.url), 'utf8');
  for (const [name, s] of Object.entries(STYLES)) {
    assert.ok(SIGN_FONTS.includes(s.font[2]), `${name} uses ${s.font[2]}, not one of the sign fonts`);
    assert.ok(css.includes(`font-family: '${s.font[2]}';`), `${name}'s font ${s.font[2]} isn't one of the game's own fonts`);
  }
});

test('the maps still waiting only get fewer', () => {
  assert.ok(NOT_YET.length <= 1);
});
