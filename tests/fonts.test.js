// The game's own fonts (engine upgrade 6, 2026-12-13): tools/fonts.mjs turned Google's stylesheets
// into assets/fonts/fonts.css (the same faces, own file first, the internet second) beside the
// files and their licences, and index.html links it. Nothing is fetched here.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

import { GOOGLE_LINKS, parseFaces, fileNames, ownCss, check, fontNames, SUBSETS } from '../tools/fonts.mjs';

// (cut down from Google's real answer for the game's links, 2026-12-13)
const GOOGLE = `/* cyrillic */
@font-face {
  font-family: 'Nunito';
  font-style: normal;
  font-weight: 500;
  font-display: swap;
  src: url(https://fonts.gstatic.com/s/nunito/v32/cyr.woff2) format('woff2');
  unicode-range: U+0301, U+0400-045F;
}
/* latin-ext */
@font-face {
  font-family: 'Nunito';
  font-style: normal;
  font-weight: 500;
  font-display: swap;
  src: url(https://fonts.gstatic.com/s/nunito/v32/ext.woff2) format('woff2');
  unicode-range: U+0100-02BA, U+02BD-02C5;
}
/* latin */
@font-face {
  font-family: 'Nunito';
  font-style: normal;
  font-weight: 500;
  font-display: swap;
  src: url(https://fonts.gstatic.com/s/nunito/v32/lat.woff2) format('woff2');
  unicode-range: U+0000-00FF, U+0131;
}
/* latin */
@font-face {
  font-family: 'Nunito';
  font-style: normal;
  font-weight: 800;
  font-display: swap;
  src: url(https://fonts.gstatic.com/s/nunito/v32/lat.woff2) format('woff2');
  unicode-range: U+0000-00FF, U+0131;
}
/* latin */
@font-face {
  font-family: 'Mali';
  font-style: italic;
  font-weight: 500;
  font-display: swap;
  src: url(https://fonts.gstatic.com/s/mali/v13/it.woff2) format('woff2');
  unicode-range: U+0000-00FF, U+0131;
}
`;

test("the game's own font sheet: today's faces and letters, its own file first and the internet second", () => {
  const faces = parseFaces(GOOGLE).filter((f) => SUBSETS.includes(f.subset));
  assert.deepEqual(faces.map((f) => `${f.family} ${f.style} ${f.weight} ${f.subset}`), ['Nunito normal 500 latin-ext', 'Nunito normal 500 latin', 'Nunito normal 800 latin', 'Mali italic 500 latin']);
  const names = fileNames(faces);
  assert.equal(names.get('https://fonts.gstatic.com/s/nunito/v32/lat.woff2'), 'nunito-normal-500-800-latin.woff2', 'one file holds both weights');
  assert.equal(new Set(names.values()).size, names.size, 'every file its own name');
  const css = ownCss(faces);
  assert.equal(parseFaces(css.replace(/url\('[^']+'\) format\('woff2'\), /g, '')).length, 4, 'four faces, as Google gave them');
  assert.ok(css.includes("src: url('nunito-normal-500-800-latin.woff2') format('woff2'), url('https://fonts.gstatic.com/s/nunito/v32/lat.woff2') format('woff2');"));
  assert.ok(css.includes('unicode-range: U+0000-00FF, U+0131;'));
  assert.ok(!css.includes('cyr.woff2'), 'no letters the game never writes');
});

test('the game letters itself from its own folder: every face, its file and its licence are there', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.ok(html.includes('<link href="assets/fonts/fonts.css" rel="stylesheet" />'));
  assert.ok(!html.includes('fonts.googleapis.com'), 'no font from the internet first');
  assert.deepEqual(check(), { ok: true, say: 'all 36 font files are there' });
  const css = readFileSync(new URL('../assets/fonts/fonts.css', import.meta.url), 'utf8');
  const families = [...new Set([...css.matchAll(/font-family: '([^']+)'/g)].map((m) => m[1]))];
  // (every family Google's two stylesheets name, nothing more)
  const asked = GOOGLE_LINKS.flatMap((u) => [...u.matchAll(/family=([^:&]+)/g)].map((m) => m[1].replace(/\+/g, ' ')));
  assert.deepEqual([...families].sort(), [...asked].sort());
  for (const name of new Set([...css.matchAll(/url\('([^':]+)'\)/g)].map((m) => m[1]))) {
    const n = fontNames(readFileSync(new URL(`../assets/fonts/${name}`, import.meta.url)));
    assert.match(`${n[13]} ${n[14]}`, /Open Font License|openfontlicense|OFL/i, name);
  }
  for (const f of families) assert.ok(existsSync(new URL(`../assets/fonts/licences/${f.toLowerCase().replace(/ /g, '')}-OFL.txt`, import.meta.url)), f);
});
