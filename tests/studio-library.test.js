// Tengu Studio's Library tool (tools/studio/plugins/library.js, core/library*.js; docs/library.md): every theme listed
// with its pack, built or not; the season and night views and the filters; colour variations; backgrounds read in
// either of the ways the packs write them (a sky's colours or stops, a sun as a colour or with its own place, an
// hour's light as lamps or as a tint, a season's changes per layer or as one swap); drafting and breeding; Keep's
// edit of a theme's index (one import, one name in the list, nothing else touched, and taken back out exactly); the
// files Add to game writes in the very formats the Art, Effects and Colours tools write; the server writing only a
// built theme's items and index and src/data/backdrops, never code or the shared theme list.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { unlink } from 'node:fs/promises';
import path from 'node:path';
import { THEMES, PACKS } from '../src/data/library/index.js';
import { MADE } from '../src/data/pieces/index.js';
import { MADE_FX } from '../src/data/fx/index.js';
import { RAMP } from '../src/render/roompieces/paint.js';
import { rngOf } from '../tools/studio/core/gen.js';
import * as L from '../tools/studio/core/library.js';
import { dropFromIndex } from '../tools/studio/core/libraryio.js';
import { createStudioServer, libPath, ROOT } from '../tools/studio/server.mjs';
import art from '../tools/studio/plugins/art.js';
import fxTool from '../tools/studio/plugins/fx.js';
import library from '../tools/studio/plugins/library.js';
import { PLUGINS } from '../tools/studio/plugins/index.js';

const imp = (text) => import(`data:text/javascript,${encodeURIComponent(text)}`);
const shape = (id, ramp, extra = {}) => ({ id, name: id, type: 'path', pts: [[0, 0], [-4, -6], [4, -6]], ramp, ...extra });
const prop = (id, o = {}) => ({ id, name: id, cat: 'Plants', rests: 'floor', main: 'grass', accent: 'cream', shapes: [shape('s1', 'main'), shape('s2', 'bark'), shape('s3', 'sun')], tags: ['plant'], season: 'all', size: [10, 8], ...o });

test('the Library tool is on the studio rail, and lists every theme by pack, built or not', () => {
  assert.ok(PLUGINS.includes(library));
  assert.equal(library.id, 'library');
  assert.equal(library.group, 'make');
  const list = L.themeList(THEMES, PACKS, { meadow: { index: true, gen: true }, _sample: { index: true, gen: true } });
  assert.equal(list.length, Object.keys(THEMES).length + Object.keys(L.EXTRA).length);
  for (const t of list) assert.ok(t.name && t.packName, t.id);
  assert.equal(list.find((t) => t.id === 'meadow').built, true);
  assert.equal(list.find((t) => t.id === 'desert').built, false);
  assert.equal(list.find((t) => t.id === '_sample').packName, L.EXTRA_PACK);
});

test('a theme as it looks in a season, at night, and filtered', () => {
  const props = [
    prop('bush'), prop('bush_winter', { season: 'winter', variantOf: 'bush' }), prop('bush_spring', { season: 'spring', variantOf: 'bush' }),
    prop('lamp', { cat: 'Light', tags: ['light', 'glow'] }), prop('lamp_night', { cat: 'Light', time: 'night', variantOf: 'lamp', tags: ['light'] }),
    prop('bench', { cat: 'Furniture', tags: ['sit', 'wood'] }),
  ];
  const ids = (list) => list.map((p) => p.id).sort();
  assert.equal(L.propsView(props).length, 6);
  assert.deepEqual(ids(L.propsView(props, { season: 'winter' })), ['bench', 'bush_winter', 'lamp', 'lamp_night']);
  assert.deepEqual(ids(L.propsView(props, { season: 'summer' })), ['bench', 'bush', 'lamp', 'lamp_night']);
  assert.deepEqual(ids(L.propsView(props, { time: 'night' })), ['bench', 'bush', 'bush_spring', 'bush_winter', 'lamp_night']);
  assert.deepEqual(ids(L.propsView(props, { time: 'day', season: 'spring' })), ['bench', 'bush_spring', 'lamp']);
  assert.deepEqual(ids(props.filter((p) => L.passes(p, { cat: 'Light' }))), ['lamp', 'lamp_night']);
  assert.deepEqual(ids(props.filter((p) => L.passes(p, { tags: ['light', 'glow'] }))), ['lamp']);
  assert.deepEqual(ids(props.filter((p) => L.passes(p, { q: 'ben wood' }))), ['bench']);
  assert.deepEqual(L.looksOf(props[1], props).map((x) => x.label), ['all year', 'spring', 'winter']);
  assert.deepEqual(L.looksOf(props[3], props).map((x) => x.label), ['all year', 'night']);
  assert.deepEqual(L.counts(props, (p) => p.cat)[0], ['Plants', 3]);
});

test("a prop's colour variations: its own first, then its theme's ramps, then the game's", () => {
  const palette = { grass: ['#e2f6ba', '#bae68a', '#8ac662', '#5c9644', '#345c2c'], sun: ['#fffacc', '#ffee9a', '#fad666', '#caa242', '#806426'] };
  const vs = L.variations(prop('p'), palette, 5);
  assert.equal(vs.length, 5);
  assert.deepEqual([vs[0].a, vs[0].b], ['grass', 'cream']);
  assert.equal(vs[1].a, 'sun');
  assert.ok(vs.slice(2).every((v) => RAMP[v.a]), 'then the game’s own ramps');
  assert.equal(new Set(vs.map((v) => v.a)).size, 5, 'no two alike');
  // (the painter knows a theme's ramps by a name of their own: two themes may both have a "grass")
  const named = L.renameRamps(prop('p'), L.studioNames(prop('p'), 'meadow', palette));
  assert.equal(named.main, 'lib:meadow:grass');
  assert.deepEqual(named.shapes.map((s) => s.ramp), ['main', 'bark', 'lib:meadow:sun']);
  assert.deepEqual([...L.rampsUsed(prop('p'))].sort(), ['bark', 'cream', 'grass', 'sun']);
});

test('backgrounds are read either way the packs write them', () => {
  // (a sky: colours, stops or an object; a sun as a colour or with its own place; stars on or how many)
  assert.deepEqual(L.skyAt({ sky: { day: ['#111111', '#222222', '#333333'] } }, 'day').stops, [[0, '#111111'], [0.55, '#222222'], [1, '#333333']]);
  assert.deepEqual(L.skyAt({ sky: { day: { stops: [[0, '#aaaaaa'], [1, '#bbbbbb']], sun: '#ffeecc' } } }, 'day').sun, { c: '#ffeecc' });
  const night = L.skyAt({ sky: { night: { stops: ['#1e2052', '#38387a', '#6a5aa0'], moon: { x: 0.7, y: 0.2, r: 16, c: '#f4f0ff' }, stars: 40 } } }, 'night');
  assert.equal(night.moon.c, '#f4f0ff');
  assert.equal(night.moon.r, 16);
  assert.equal(night.stars, 40);
  assert.equal(L.skyAt({ sky: { night: ['#000033', '#111144', '#222255'] } }, 'night').stars, 26);
  for (const h of L.HOURS) assert.ok(L.skyAt({ sky: {} }, h).stops.length >= 2, `a sky at ${h} even when none is given`);
  assert.deepEqual(L.skyThree(L.skyAt({ sky: { day: ['#000000', '#808080', '#ffffff'] } }, 'day')), ['#000000', '#808080', '#ffffff']);
  // (an hour's light: lamps in a layer, or a tint of its own; the tool's light for an hour it doesn't give)
  assert.equal(L.hourLight({ lights: { night: [{ layer: 'mid', x: 1, y: 2 }] } }, 'night').lamps.length, 1);
  const own = L.hourLight({ lights: { night: { tint: '#4a4a8a', a: 0.62, glow: '#8a9ae0', ga: 0.08 } } }, 'night');
  assert.deepEqual([own.tint, own.k, own.glow, own.ga], ['#4a4a8a', 0.62, '#8a9ae0', 0.08]);
  assert.deepEqual(L.hourLight({}, 'dusk'), { ...L.HOUR_LIGHT.dusk, glow: null, ga: 0, lamps: [] });
  // (a season: one swap for every layer, or changes per layer)
  const bg = {
    id: 'b', sky: {},
    layers: [{ id: 'far', depth: 0.2, scroll: 0.2, shapes: [shape('h', 'grass')] }, { id: 'near', depth: 0.8, scroll: 0.7, shapes: [shape('t', 'leaf')] }],
    foreground: [{ id: 'fg', scroll: 1.3, shapes: [shape('f', 'leaf')] }],
    seasons: { winter: { swap: { grass: 'snow', leaf: 'snow' } }, autumn: { layers: { near: { ramps: { leaf: 'amber' }, add: [shape('x', 'amber')] }, far: { hidden: true } } } },
  };
  const w = L.bgIn(bg, 'winter');
  assert.deepEqual([w.layers[0].shapes[0].ramp, w.layers[1].shapes[0].ramp, w.foreground[0].shapes[0].ramp], ['snow', 'snow', 'snow']);
  const a = L.bgIn(bg, 'autumn');
  assert.deepEqual(a.layers.map((l) => l.id), ['near']);
  assert.deepEqual(a.layers[0].shapes.map((s) => s.ramp), ['amber', 'amber']);
  assert.deepEqual(L.seasonsOfBg(bg), ['all', 'autumn', 'winter']);
  assert.equal(L.hazeOf({ depth: 0 }), 0.6);
  assert.equal(L.hazeOf({ depth: 1, haze: 0.2 }), 0.2);
});

test('drafting more: the same seed the same draft; bred settings stay in their ranges; never a throw', () => {
  const spec = { h: [10, 20], kind: ['a', 'b', 'c'] };
  const fam = {
    id: 'blob',
    spec,
    seasons: ['winter'],
    night: true,
    draft(seed, params = null, opts = {}) {
      const r = rngOf(seed);
      const q = params ?? { h: Math.round(r.range(10, 20) * 10) / 10, kind: r.pick(spec.kind) };
      const suffix = opts.season ? `_${opts.season}` : opts.time === 'night' ? '_night' : '';
      return { id: `blob_${seed}${suffix}`, name: 'Blob', shapes: [{ ...shape('s1', 'main'), pts: [[0, 0], [-q.h / 2, -q.h], [q.h / 2, -q.h]] }], size: [q.h, q.h], season: opts.season ?? 'all', time: opts.time, seed, params: q, family: 'blob' };
    },
  };
  assert.deepEqual(L.draftOne(fam, 4), L.draftOne(fam, 4));
  assert.ok(L.draftOne({ id: 'bad', draft: () => { throw new Error('oops'); } }, 1).error.includes('oops'));
  assert.ok(L.draftOne({ id: 'odd', draft: () => ({ nothing: true }) }, 1).error);
  const looks = L.variantsOf(fam, L.draftOne(fam, 4));
  assert.deepEqual(looks.map((v) => v.id), ['blob_4_winter', 'blob_4_night']);
  const r = rngOf(3);
  const bred = L.moreLike(fam, [L.draftOne(fam, 4), L.draftOne(fam, 9)], r, 12);
  assert.equal(bred.length, 12);
  for (const { item } of bred) {
    assert.ok(item.params.h >= 10 && item.params.h <= 20, `h ${item.params.h}`);
    assert.ok(spec.kind.includes(item.params.kind));
  }
  // (a family with no settings: fresh drafts, the most alike first)
  const plain = { id: 'plain', draft: (seed) => fam.draft(seed) };
  const like = L.moreLike(plain, [{ ...L.draftOne(fam, 4), params: null }], rngOf(5), 6);
  assert.equal(like.length, 6);
  for (let i = 1; i < like.length; i++) assert.ok(like[i - 1].like >= like[i].like);
});

test("Keep adds one import and one name to a theme's index, leaves the rest as written, and takes them out exactly", async () => {
  const styles = [
    `// A theme. Its comments mention items: { props: [x] } and must never be edited.\nimport a from './props/a.js';\n\nexport default {\n  id: 't',\n  palette: {},\n  items: {\n    props: [\n      a,\n    ],\n    backgrounds: [],\n    fx: [],\n  },\n};\n`,
    `import a from './props/a.js';\nexport default { id: 't', items: { props: [a], backgrounds: [], fx: [] } };\n`,
    `import a from './props/a.js';\nconst PROPS = [a];\nexport default { id: 't', items: { props: PROPS, backgrounds: [], fx: [] } };\n`,
    `import a from './props/a.js';\nexport default { id: 't', items: { backgrounds: [], fx: [] } };\nconst unused = [a];\n`,
  ];
  for (const text of styles) {
    const r = L.addToIndex(text, { ident: 'b', path: './props/b.js', list: 'props' });
    assert.ok(r.ok, r.why);
    assert.equal((r.text.match(/import b from '\.\/props\/b\.js';/g) ?? []).length, 1);
    if (text.includes('// A theme.')) assert.ok(r.text.startsWith(`// A theme. Its comments mention items: { props: [x] } and must never be edited.\n`), 'the comment is as it was');
    // (it still loads, with the new item last in its list)
    const mod = await imp(r.text.replace(/import (\w+) from '\.\/props\/(\w+)\.js';/g, "const $1 = { id: '$2' };"));
    assert.deepEqual(mod.default.items.props.map((p) => p.id).slice(-1), ['b']);
    // (and taken back out exactly as it was; a list Keep had to start stays, empty)
    if (/props:/.test(text)) assert.equal(dropFromIndex(r.text, './props/b.js'), text);
    else assert.equal(dropFromIndex(r.text, './props/b.js'), text.replace('items: { backgrounds', 'items: { props: [], backgrounds'));
  }
  assert.equal(L.addToIndex(styles[1], { ident: 'a2', path: './props/a.js', list: 'props' }).ok, false, 'never twice');
  assert.equal(L.addToIndex('export default { id: 1 };\n', { ident: 'b', path: './props/b.js', list: 'props' }).ok, false, 'no items: refused, not guessed');
  assert.equal(L.identOf('pot_2', 'import pot_2 from x'), 'pot_2_2');
  assert.equal(L.identOf('2pots'), '_2pots');
  // (comments and strings are never code)
  const m = L.codeMask("a // b\n'c' /* d */ e");
  assert.deepEqual([m[0], m[3], m[7], m[12], m[18]], [1, 0, 0, 0, 1]);
});

test("a kept item's own file loads back to the same item", async () => {
  const item = { ...prop('pot_7'), family: 'pot', seed: 7, params: { h: 12.5, kind: 'tulip' }, moves: { kind: 'breakable' }, size: [20, 30] };
  const text = L.libItemFile(item, 'prop', 'Meadow');
  assert.match(text, /^\/\/ pot_7 \(Meadow\): a prop drafted by its generator \(pot, seed 7\)/);
  assert.deepEqual((await imp(text)).default, item);
  const bg = { id: 'hills_1', name: 'Hills', sky: { day: ['#8ccaf4', '#c4e8fb', '#fff6e2'] }, layers: [{ id: 'far', depth: 0.2, scroll: 0.2, y: 230, w: 640, shapes: [shape('h', 'stone')] }], foreground: [] };
  const back = (await imp(L.libItemFile(bg, 'background', 'Meadow'))).default;
  assert.deepEqual(back, bg);
  assert.match(L.libItemFile(bg, 'background', 'Meadow'), /\n {6}shapes: \[\n/, 'layers written as blocks, their shapes one to a line');
});

test("Add to game writes exactly what the Art, Effects and Colours tools write", async () => {
  // (the lists of pieces and effects: the same files as the tools' own writers, from the same list)
  assert.equal(L.piecesIndex(Object.keys(MADE)), art.indexFile());
  let saved = null;
  await fxTool.writeIndex({ api: { save: async (p, t) => ((saved = [p, t]), { ok: true }) }, log() {} });
  assert.equal(saved[0], 'src/data/fx/index.js');
  assert.equal(L.fxIndex(Object.keys(MADE_FX)), saved[1]);
  // (and they load: one import a piece, one name each)
  const two = L.piecesIndex(['b_one', 'a_two', 'a_two']);
  assert.match(two, /import a_two from '\.\/a_two\.js';\nimport b_one from '\.\/b_one\.js';\n\nexport const MADE = \{ a_two, b_one \};\n$/);
  // (the colours: the Colours tool's format; nothing added, nothing written but the empty list)
  const edits = { meadow_grass: ['#e2f6ba', '#bae68a', '#8ac662', '#5c9644', '#345c2c'] };
  assert.deepEqual((await imp(L.palettesFile(edits))).PALETTE_EDITS, edits);
  assert.match(L.palettesFile({}), /export const PALETTE_EDITS = \{\};\n$/);
  // (the file as git checked it out: on Windows git may give it CRLF line ends; the tool always writes LF)
  assert.equal(L.palettesFile({}), readFileSync(path.join(ROOT, 'src/data/pieces/colours/palettes.js'), 'utf8').replace(/\r\n/g, '\n').replace(/export const PALETTE_EDITS = [\s\S]*$/, 'export const PALETTE_EDITS = {};\n'));
  assert.deepEqual((await imp(L.backdropsIndex([]))).BACKDROP_SETS, {});
});

test("a library prop goes into the game with its theme's ramps under the theme's name", () => {
  // (a theme no pack will ever have, so the game's own colours never already hold its ramps)
  const palette = { grass: ['#e2f6ba', '#bae68a', '#8ac662', '#5c9644', '#345c2c'], sun: ['#fffacc', '#ffee9a', '#fad666', '#caa242', '#806426'], zztest_leaf: ['#ddffcc', '#bbee99', '#88cc66', '#559944', '#336633'] };
  const taken = { zztest_sun: ['#000000', '#111111', '#222222', '#333333', '#444444'] };
  const has = (n) => taken[n] ?? RAMP[n] ?? null;
  const { map, add } = L.gameRampNames(['grass', 'sun', 'zztest_leaf', 'bark'], '_zztest', palette, has);
  assert.deepEqual(map, { grass: 'zztest_grass', sun: 'zztest_sun2', zztest_leaf: 'zztest_leaf' });
  assert.deepEqual(Object.keys(add).sort(), ['zztest_grass', 'zztest_leaf', 'zztest_sun2']);
  // (the same colours already there: used, not added again)
  assert.deepEqual(L.gameRampNames(['grass'], '_zztest', palette, (n) => (n === 'zztest_grass' ? palette.grass : null)).add, {});
  const p = { ...prop('oak_3', { family: 'oak', seed: 3, params: { a: 1 }, theme: 'meadow', detail: 3, variantOf: 'oak' }) };
  const data = L.gamePiece(p, { id: 'oak_3', theme: 'meadow', a: 'sun', b: null, map });
  assert.equal(data.main, 'zztest_sun2');
  assert.deepEqual(data.shapes.map((s) => s.ramp), ['main', 'bark', 'zztest_sun2']);
  for (const k of ['seed', 'family', 'params', 'theme', 'detail', 'variantOf']) assert.ok(!(k in data), `${k} left behind`);
  assert.deepEqual(data.from, { theme: 'meadow', id: 'oak_3', variantOf: 'oak' });
  assert.equal(L.uniqueId('oak_3', new Set(['oak_3', 'oak_32'])), 'oak_33');
  assert.equal(L.uniqueId('3oak', new Set()), 'p_3oak');
  // (an effect: its format and where it came from; a background set: its colours for a map's look, every hour)
  const fx = L.gameFx({ id: 'puff', name: 'Puff', dur: 0.5, layers: [{ kind: 'glow' }], theme: 'meadow', seed: 2 }, { id: 'puff', theme: 'meadow' });
  assert.deepEqual(Object.keys(fx).sort(), ['dur', 'from', 'id', 'layers', 'name']);
  const bg = L.gameBackdrop({ id: 'hills', name: 'Hills', sky: { day: ['#8ccaf4', '#c4e8fb', '#fff6e2'] }, layers: [{ id: 'far', depth: 0.2, main: 'grass', shapes: [shape('h', 'main')] }, { id: 'mid', depth: 0.5, main: 'grass', shapes: [shape('m', 'main')] }] }, { id: 'hills', theme: 'meadow', map, rampOf: (n) => RAMP[n] ?? palette.grass });
  for (const h of L.HOURS) {
    assert.equal(bg.look[h].sky.length, 3, h);
    for (const c of [...bg.look[h].sky, bg.look[h].far, bg.look[h].mid, bg.look[h].midTrim]) assert.match(c, /^#[0-9a-f]{6}$/);
  }
  assert.equal(bg.layers[0].main, 'zztest_grass');
});

test("the server writes only a built theme's items and index and the game's backdrops, never code", async () => {
  for (const ok of ['src/data/library/meadow/props/oak_3.js', 'src/data/library/_sample/index.js', 'src/data/library/_sample/backgrounds/hills_4.js', 'src/data/library/_effects/fx/puff.js', 'src/data/backdrops/hills_4.js', 'src/data/backdrops/index.js']) assert.ok(libPath(ok), ok);
  for (const bad of ['src/data/library/index.js', 'src/data/library/meadow/gen.js', 'src/data/library/meadow/props/../gen.js', 'src/data/library/meadow/props/x.mjs', 'src/data/library/meadow/notes/x.js', 'src/data/pieces/x.js', 'src/render/made.js', 'src/data/backdrops/sub/x.js', '../x.js']) assert.equal(libPath(bad), null, bad);
  const server = createStudioServer({ out: path.join(ROOT, 'out') });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}`;
  const id = `zz_test_${process.pid}`;
  const file = path.join(ROOT, 'src/data/library/_sample/props', `${id}.js`);
  const post = (what, p, body) => fetch(`${base}/api/library/${what}?path=${encodeURIComponent(p)}`, { method: 'POST', body });
  try {
    const r = await post('save', `src/data/library/_sample/props/${id}.js`, 'export default {};\n');
    assert.equal(r.status, 200);
    assert.ok(existsSync(file));
    assert.equal((await post('save', 'src/data/library/_sample/gen.js', 'x')).status, 403, 'never a generator');
    assert.equal((await post('save', 'src/data/library/index.js', 'x')).status, 403, 'never the shared theme list');
    assert.equal((await post('save', 'src/data/library/zz_not_a_theme/props/x.js', 'x')).status, 403, 'never a theme that is not built');
    assert.equal((await post('remove', 'src/data/library/_sample/index.js')).status, 403, "never a theme's index");
    const gone = await (await post('remove', `src/data/library/_sample/props/${id}.js`)).json();
    assert.equal(gone.removed, true);
    assert.ok(!existsSync(file));
  } finally {
    server.close();
    await unlink(file).catch(() => {});
  }
});
