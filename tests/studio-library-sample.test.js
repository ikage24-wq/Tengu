// The Library tool's own sample theme (src/data/library/_sample, docs/library.md), held to the checks every pack theme
// gets (tests/library.test.js does those for the theme list's themes; the sample isn't in the list): real pieces,
// backgrounds and effects, soft ink only, every hour's sky, layers far to near; its index lists every file it has,
// and nothing it hasn't; its generators the same for the same seed, their seasons the same piece in another look;
// its backgrounds' strips meeting at both ends so they repeat without a seam. And the props that move, moving on Rig
// 2's props toolkit (core/librarymove.js): every kind of move, the same every time, a pot breaking and its pieces
// coming to rest on the ground.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import theme from '../src/data/library/_sample/index.js';
import { FAMILIES } from '../src/data/library/_sample/gen.js';
import { FX_KINDS } from '../src/render/madefx.js';
import { madeBox } from '../src/render/roompieces/made.js';
import { itemsOf, kindOf, bgIn, seasonsOfBg, HOURS, propsView, looksOf } from '../tools/studio/core/library.js';
import { moveWorld, moverFor, MOVE_KINDS } from '../tools/studio/core/librarymove.js';

const DIR = fileURLToPath(new URL('../src/data/library/_sample/', import.meta.url));
const RAMPS = ['walnut', 'oak', 'heart', 'bark', 'brass', 'iron', 'cream', 'paper', 'plum', 'indigo', 'rose', 'sage', 'lavender', 'moss', 'wax', 'night', 'stone', 'slate', 'sand', 'leaf', 'sky', 'peach', 'butter', 'coral'];
const TEXTURES = ['grain', 'speckle', 'weave', 'stripes', 'bricks', 'blocks', 'tiles', 'scales', 'leaves', 'folds'];
const hexes = (o) => JSON.stringify(o).match(/#[0-9a-fA-F]{6}\b/g) ?? [];
const lum = (h) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const items = itemsOf(theme);

test('the sample theme: real pieces, backgrounds and effects, soft ink only', () => {
  assert.equal(theme.id, '_sample');
  assert.ok(items.props.length >= 12 && items.backgrounds.length >= 2 && items.fx.length >= 3);
  const ramps = new Set([...RAMPS, ...Object.keys(theme.palette)]);
  for (const cols of Object.values(theme.palette)) {
    assert.equal(cols.length, 5);
    for (let i = 1; i < 5; i++) assert.ok(lum(cols[i - 1]) > lum(cols[i]), 'each step deeper');
    assert.ok(lum(cols[4]) > 0.06, 'its ink soft, never near-black');
  }
  const seen = new Set();
  for (const p of items.props) {
    assert.equal(kindOf(p), 'prop', p.id);
    assert.ok(!seen.has(p.id), `${p.id} twice`);
    seen.add(p.id);
    assert.ok(p.name && p.tags?.length && p.cat && p.size?.length === 2, p.id);
    assert.ok(p.shapes.length >= 5, `${p.id}: detailed (${p.shapes.length} shapes)`);
    if (p.moves) assert.ok(MOVE_KINDS.includes(p.moves.kind), `${p.id}: moves ${p.moves.kind}`);
    if (p.variantOf) assert.ok(items.props.some((q) => q.id === p.variantOf), `${p.id}: a look of a prop that's there`);
    for (const s of p.shapes) {
      assert.ok(['path', 'line', 'ellipse'].includes(s.type), `${p.id}/${s.id}`);
      if (s.ramp && !['main', 'accent'].includes(s.ramp)) assert.ok(ramps.has(s.ramp), `${p.id}/${s.id}: ramp ${s.ramp}`);
      if (s.texture) assert.ok(TEXTURES.includes(s.texture), `${p.id}/${s.id}: texture ${s.texture}`);
      if (s.clip) assert.ok(p.shapes.some((q) => q.id === s.clip), `${p.id}/${s.id}: clipped inside a shape that's there`);
    }
    for (const r of [p.main, p.accent]) if (r) assert.ok(ramps.has(r), `${p.id}: ramp ${r}`);
    for (const h of hexes(p.shapes)) assert.ok(lum(h) > 0.06, `${p.id}: ${h} is near-black`);
    assert.ok(madeBox(p).every(Number.isFinite), p.id);
  }
  for (const b of items.backgrounds) {
    assert.equal(kindOf(b), 'background', b.id);
    for (const h of HOURS) assert.ok(b.sky?.[h], `${b.id}: a sky at ${h}`);
    const ds = b.layers.map((l) => l.depth);
    assert.deepEqual([...ds].sort((x, y) => x - y), ds, `${b.id}: layers far to near`);
    for (const l of b.layers) assert.ok(l.scroll > 0 && l.scroll <= 1, `${b.id}/${l.id}: scroll`);
    for (const f of b.foreground ?? []) assert.ok(f.scroll > 1, `${b.id}: the foreground scrolls past the play`);
    for (const s of seasonsOfBg(b)) assert.equal(bgIn(b, s).layers.length, b.layers.length, `${b.id} in ${s}`);
  }
  for (const fx of items.fx) {
    assert.equal(kindOf(fx), 'fx', fx.id);
    assert.ok(fx.cat && fx.tags?.length, fx.id);
    for (const l of fx.layers) assert.ok(FX_KINDS.includes(l.kind), `${fx.id}: ${l.kind}`);
  }
  // (it has its seasons and a night look to browse)
  assert.ok(propsView(items.props, { season: 'winter' }).some((p) => p.season === 'winter'));
  assert.ok(propsView(items.props, { time: 'night' }).some((p) => p.time === 'night'));
  assert.ok(looksOf(items.props.find((p) => p.season === 'winter'), items.props).length >= 4, 'a prop in all its seasons');
});

test("the sample's index lists every file in its folders, and only those", () => {
  const listed = (k) => new Set(items[k].map((it) => it.id));
  for (const [k, dir] of [['props', 'props'], ['backgrounds', 'backgrounds'], ['fx', 'fx']]) {
    const files = readdirSync(path.join(DIR, dir)).filter((f) => f.endsWith('.js') && !f.startsWith('zz_test_')).map((f) => f.slice(0, -3));
    assert.deepEqual([...listed(k)].sort(), files.sort(), `${dir}/`);
  }
});

test("the sample's generators: the same seed the same draft, its looks the same piece, never Math.random", () => {
  assert.ok(!/Math\.random/.test(readFileSync(path.join(DIR, 'gen.js'), 'utf8')));
  for (const fam of FAMILIES) {
    for (const seed of [1, 7, 40]) {
      const a = fam.draft(seed);
      assert.deepEqual(a, fam.draft(seed), `${fam.id} ${seed}`);
      assert.equal(kindOf(a), fam.kind === 'background' ? 'background' : 'prop', fam.id);
      assert.deepEqual(fam.draft(seed, a.params), a, `${fam.id} ${seed}: drawn again from its own settings`);
      for (const season of fam.seasons ?? []) {
        const v = fam.draft(seed, a.params, { season });
        assert.equal(v.season, season);
        assert.equal(v.variantOf, a.id);
        assert.equal(v.id, `${a.id}_${season}`);
      }
      if (fam.night) assert.equal(fam.draft(seed, a.params, { time: 'night' }).time, 'night');
    }
  }
});

test("the sample's backgrounds repeat without a seam: every strip meets itself at both ends", () => {
  for (const b of items.backgrounds) {
    for (const l of [...b.layers, ...(b.foreground ?? [])]) {
      const w = l.w ?? 640;
      for (const s of l.shapes) {
        if (!s.pts || s.type === 'line') continue;
        const xs = s.pts.map((p) => p[0]);
        if (Math.max(...xs) - Math.min(...xs) < w * 0.95) continue;
        // (its top line where it starts and where it ends, at the same height)
        const top = s.pts.filter((p) => p[1] < 40);
        const at0 = top.filter((p) => p[0] <= 0.5).map((p) => p[1]);
        const atW = top.filter((p) => p[0] >= w - 0.5).map((p) => p[1]);
        assert.ok(at0.length && atW.length, `${b.id}/${l.id}/${s.name}: reaches both ends`);
        assert.ok(Math.abs(Math.min(...at0) - Math.min(...atW)) < 1.5, `${b.id}/${l.id}/${s.name}: ${Math.min(...at0)} vs ${Math.min(...atW)}`);
      }
    }
  }
});

test('props that move, move on Rig 2’s toolkit: every kind, the same every time', () => {
  const box = [-10, -30, 10, 3];
  const run = (kind, extra = {}) => {
    const W = moveWorld(7);
    const p = { id: `t_${kind}`, rests: ['pendulum', 'rope', 'cloth'].includes(kind) ? 'hang' : 'floor', moves: { kind, ...extra }, shapes: [{ id: 's1', type: 'path', pts: [[-8, 0], [-8, -28], [8, -28], [8, 0]] }] };
    const m = moverFor(W, p, 100, 200, box);
    assert.ok(m, `${kind}: a mover`);
    const poses = [];
    for (let i = 0; i < 240; i++) {
      W.step(1 / 60);
      poses.push(m.pose());
    }
    return { m, W, poses };
  };
  for (const kind of MOVE_KINDS) {
    const { poses } = run(kind);
    const again = run(kind).poses;
    assert.deepEqual(poses, again, `${kind}: the same every time`);
    const nums = poses.flatMap((q) => Object.values(q).flatMap((v) => (typeof v === 'number' ? [v] : [])));
    assert.ok(nums.every(Number.isFinite), `${kind}: finite`);
    if (kind === 'breakable') continue;
    const moved = new Set(poses.map((q) => JSON.stringify(q))).size;
    assert.ok(moved > 30, `${kind}: it moves (${moved} different poses)`);
  }
  // (a pot hit hard breaks into pieces that come to rest on the ground, never under it)
  const { m, W } = run('breakable');
  m.kick(120);
  for (let i = 0; i < 60 * 6; i++) W.step(1 / 60);
  const q = m.pose();
  assert.ok(q.pieces?.length >= 2, 'in pieces');
  for (const pc of q.pieces) {
    const lowest = Math.max(...pc.poly.map(([x, y]) => pc.y + x * Math.sin(pc.a) + y * Math.cos(pc.a)));
    assert.ok(lowest <= 0.6, `a piece rests on the ground (${lowest.toFixed(2)})`);
  }
  m.reset();
  assert.ok(m.pose().pieces === undefined, 'and mended');
});
