// The art library (docs/library.md, 2026-11-30): every theme listed once with its pack, mood and key colours, and
// every item a built theme saves is a real piece, background or effect the studio and the game can use: known
// shape types, colour ramps and textures, no near-black colours (soft ink only), effect kinds the painter knows,
// backgrounds layered far to near with skies for every hour, generators the same for the same seed and never on
// Math.random, and the game never importing the library.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { THEMES, PACKS } from '../src/data/library/index.js';
import { FX_KINDS } from '../src/render/madefx.js';

const ROOT = fileURLToPath(new URL('../src/', import.meta.url));
const LIB = join(ROOT, 'data', 'library');
const RAMPS = ['walnut', 'oak', 'heart', 'bark', 'brass', 'iron', 'cream', 'paper', 'plum', 'indigo', 'rose', 'sage', 'lavender', 'moss', 'wax', 'night', 'stone', 'slate', 'sand', 'leaf', 'sky', 'peach', 'butter', 'coral'];
const TEXTURES = ['grain', 'speckle', 'weave', 'stripes', 'bricks', 'blocks', 'tiles', 'scales', 'leaves', 'folds'];
const SEASONS = ['all', 'spring', 'summer', 'autumn', 'winter'];
const MOVES = ['sway', 'pendulum', 'hinge', 'bend', 'turn', 'flicker', 'breakable', 'rope', 'cloth', 'water', 'bob', 'spin', 'glow'];
const HOURS = ['dawn', 'day', 'golden', 'dusk', 'night'];
const hexes = (o) => JSON.stringify(o).match(/#[0-9a-fA-F]{6}\b/g) ?? [];
const lum = (h) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

test('every theme is listed once, in a pack, with a mood and key colours', () => {
  const ids = Object.keys(THEMES);
  assert.ok(ids.length >= 100, `${ids.length} themes`);
  for (const [id, th] of Object.entries(THEMES)) {
    assert.match(id, /^[a-z][a-z0-9_]*$/);
    assert.ok(PACKS[th.pack], `${id}: pack ${th.pack}`);
    assert.ok(th.name && th.mood, id);
    assert.ok(th.keys.length >= 3, id);
    for (const h of th.keys) assert.match(h, /^#[0-9a-f]{6}$/i);
  }
});

test('the game never imports the library (it costs the game nothing until an item is added)', () => {
  const walk = (dir) => readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    if (statSync(p).isDirectory()) return p.includes(`${join('data', 'library')}`) ? [] : walk(p);
    return n.endsWith('.js') ? [p] : [];
  });
  for (const f of walk(ROOT)) assert.ok(!/data\/library/.test(readFileSync(f, 'utf8')), `${f} imports the library`);
});

// A built theme's items, checked whatever the theme.
const built = Object.keys(THEMES).filter((id) => existsSync(join(LIB, id, 'index.js')));
for (const id of built) {
  test(`theme ${id}: its items are real pieces, backgrounds and effects`, async () => {
    const th = (await import(pathToFileURL(join(LIB, id, 'index.js')).href)).default;
    assert.equal(th.id, id);
    const ramps = new Set([...RAMPS, ...Object.keys(th.palette ?? {})]);
    const seen = new Set();
    for (const p of th.items?.props ?? []) {
      assert.ok(!seen.has(p.id), `${id}: ${p.id} twice`);
      seen.add(p.id);
      assert.ok(p.name && p.shapes?.length, `${id}/${p.id}: a name and shapes`);
      assert.ok(SEASONS.includes(p.season ?? 'all'), `${id}/${p.id}: season`);
      assert.ok(p.tags?.length, `${id}/${p.id}: tags`);
      if (p.moves) assert.ok(MOVES.includes(p.moves.kind), `${id}/${p.id}: moves ${p.moves.kind}`);
      for (const s of p.shapes) {
        assert.ok(['path', 'line', 'ellipse'].includes(s.type), `${id}/${p.id}/${s.id}: type ${s.type}`);
        if (s.ramp && !['main', 'accent'].includes(s.ramp)) assert.ok(ramps.has(s.ramp), `${id}/${p.id}/${s.id}: ramp ${s.ramp}`);
        if (s.texture) assert.ok(TEXTURES.includes(s.texture), `${id}/${p.id}/${s.id}: texture ${s.texture}`);
      }
      for (const r of [p.main, p.accent]) if (r) assert.ok(ramps.has(r), `${id}/${p.id}: ramp ${r}`);
      for (const h of hexes(p.shapes)) assert.ok(lum(h) > 0.06, `${id}/${p.id}: ${h} is near-black (soft ink only)`);
    }
    for (const b of th.items?.backgrounds ?? []) {
      for (const h of HOURS) assert.ok(b.sky?.[h], `${id}/${b.id}: a sky at ${h}`);
      const ds = b.layers.map((l) => l.depth);
      assert.deepEqual([...ds].sort((x, y) => x - y), ds, `${id}/${b.id}: layers far to near`);
      for (const l of b.layers) assert.ok(l.scroll > 0 && l.scroll <= 1, `${id}/${b.id}/${l.id}: scroll ${l.scroll}`);
      for (const f of b.foreground ?? []) assert.ok(f.scroll > 1, `${id}/${b.id}: foreground scrolls faster than the play`);
    }
    for (const fx of th.items?.fx ?? []) {
      assert.ok(fx.dur > 0 && fx.layers?.length, `${id}/${fx.id}`);
      for (const l of fx.layers) assert.ok(FX_KINDS.includes(l.kind), `${id}/${fx.id}: kind ${l.kind}`);
    }
    // (generators: the same seed, the same draft; never Math.random)
    const genPath = join(LIB, id, 'gen.js');
    if (existsSync(genPath)) {
      // (the code, its comments left out: a comment saying "never Math.random" is fine)
      const code = readFileSync(genPath, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '');
      assert.ok(!/Math\.random\s*\(/.test(code), `${id}/gen.js uses Math.random`);
      const gen = await import(pathToFileURL(genPath).href);
      for (const fam of gen.FAMILIES ?? []) assert.deepEqual(fam.draft(7), fam.draft(7), `${id}: ${fam.id} drafts the same for the same seed`);
    }
  });
}
