// Pieces painted in Tengu Studio's art editor (docs/studio.md, "Art"; data/pieces/, render/roompieces/made.js):
// every saved piece is well formed (its shapes, their colours and settings, what they're clipped inside), it is a
// room piece like any other, and the mirror rule holds (a half that meets the middle is one whole with its mirror
// image; one off the middle is a pair).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { MADE } from '../src/data/pieces/index.js';
import { PIECE_KINDS } from '../src/render/roompieces/index.js';
import { PALETTES } from '../src/render/roompieces/paint.js';
import { joinedOf, copiesOf, madeBox } from '../src/render/roompieces/made.js';

const DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'src', 'data', 'pieces');
const TYPES = new Set(['path', 'line', 'ellipse']);
// (every texture render/roompieces/made.js paints)
const TEXTURES = new Set(['grain', 'speckle', 'weave', 'stripes', 'bricks', 'blocks', 'tiles', 'scales', 'leaves', 'folds']);
const UNIT = ['shade', 'rim', 'gloss', 'edge', 'alpha'];

test('a mirrored half that meets the middle is one whole; one off the middle is a pair', () => {
  const half = { type: 'path', mirror: true, pts: [[0, 0], [-8, -2], [-9, -10], [0, -12]] };
  assert.ok(joinedOf(half), 'joined with its mirror image');
  assert.equal(copiesOf(half).length, 1);
  const xs = copiesOf(half)[0].map(([x]) => x);
  assert.ok(Math.min(...xs) < -7 && Math.max(...xs) > 7, 'the whole reaches both sides');
  const handle = { type: 'path', mirror: true, pts: [[-12, -4], [-16, -8], [-12, -12]] };
  assert.equal(joinedOf(handle), null);
  assert.equal(copiesOf(handle).length, 2, 'a pair of handles');
  const smile = { type: 'line', mirror: true, pts: [[0, -4], [-3, -5], [-5, -7]] };
  assert.equal(joinedOf(smile).length, 5, 'a line from the middle runs through it to the other side');
});

test('every painted piece is well formed and a room piece like any other', () => {
  const files = readdirSync(DIR).filter((f) => f.endsWith('.js') && f !== 'index.js').map((f) => f.slice(0, -3));
  assert.deepEqual(files.sort(), Object.keys(MADE).sort(), 'every piece file is listed, and every listed one exists');
  for (const [id, d] of Object.entries(MADE)) {
    assert.equal(d.id, id);
    assert.ok(d.name, `${id} has a name`);
    assert.ok(PALETTES.includes(d.main ?? 'walnut'), `${id}: its material is a real colour ramp`);
    if (d.accent) assert.ok(PALETTES.includes(d.accent), `${id}: its accent is a real colour ramp`);
    assert.ok(d.shapes?.length, `${id} has shapes`);
    const ids = new Set();
    for (const s of d.shapes) {
      assert.ok(s.id && !ids.has(s.id), `${id}: shape ${s.id} has its own id`);
      ids.add(s.id);
      assert.ok(TYPES.has(s.type), `${id}: ${s.id} is a known kind of shape`);
      if (s.type === 'ellipse') assert.ok(['cx', 'cy', 'rx', 'ry'].every((k) => Number.isFinite(s.e?.[k])), `${id}: ${s.id} is a whole ellipse`);
      else assert.ok(s.pts?.length >= (s.type === 'line' ? 2 : 3) && s.pts.every((p) => p.length === 2 && p.every(Number.isFinite)), `${id}: ${s.id} has its points`);
      if (s.ramp && !['main', 'accent'].includes(s.ramp)) assert.ok(PALETTES.includes(s.ramp), `${id}: ${s.id} is painted in a real colour ramp`);
      if (s.ramp === 'accent') assert.ok(d.accent, `${id}: ${s.id} uses the accent, so the piece has one`);
      if (s.tone != null) assert.ok(s.tone >= 0 && s.tone <= 4, `${id}: ${s.id}'s tone is on the ramp`);
      for (const k of UNIT) if (s[k] != null) assert.ok(s[k] >= 0 && s[k] <= 1, `${id}: ${s.id}.${k} is 0 to 1`);
      if (s.texture) assert.ok(TEXTURES.has(s.texture), `${id}: ${s.id}'s texture is a known one`);
      if (s.clip) {
        const t = d.shapes.find((q) => q.id === s.clip);
        assert.ok(t && t.type !== 'line' && t !== s, `${id}: ${s.id} is inside a real shape`);
      }
      if (s.color) assert.match(s.color, /^#[0-9a-f]{6}$/i, `${id}: ${s.id}'s own colour is a colour`);
    }
    const def = PIECE_KINDS[id];
    assert.ok(def?.made, `${id} is in the pieces the Room tool places`);
    assert.ok(madeBox(d).every(Number.isFinite), `${id} has a sensible box`);
  }
});

test('every colour ramp edited in the studio is five colours, lit to deep, and in the game', async () => {
  const { PALETTE_EDITS } = await import('../src/data/pieces/colours/palettes.js');
  const { RAMP, PALETTES: ALL } = await import('../src/render/roompieces/paint.js');
  for (const [name, cols] of Object.entries(PALETTE_EDITS)) {
    assert.equal(cols.length, 5, `${name} has five colours`);
    for (const c of cols) assert.match(c, /^#[0-9a-f]{6}$/i, `${name}: ${c} is a colour`);
    assert.ok(ALL.includes(name) && RAMP[name] === cols, `${name} is one of the game's ramps`);
  }
});
