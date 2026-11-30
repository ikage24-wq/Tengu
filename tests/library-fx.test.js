// The art library's shared effects (docs/library.md "Effects", src/data/library/_effects): every effect loads, is listed
// once by its group and uses kinds and icons the painter knows (render/madefx.js); it stays cute (soft colours, never
// near-black; no clusters of tiny dots); loops meet themselves; the generators draft the same for the same seed and
// never use Math.random; and the painter's additions changed nothing that was there: every kind the game's own effects
// (src/data/fx) use draws exactly as before, and the studio's effect recipes draft as before.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { FX_KINDS, FX_SHAPES, FX_EASES, drawMadeFx } from '../src/render/madefx.js';
import { MADE_FX } from '../src/data/fx/index.js';
import LIB, { GROUPS, EFFECTS } from '../src/data/library/_effects/index.js';
import { FAMILIES, SAVED } from '../src/data/library/_effects/gen.js';
import { fxRecipe, particlePreset, ELEMENTS, SIZES } from '../tools/studio/core/fxgen.js';

const SRC = fileURLToPath(new URL('../src/', import.meta.url));
const DIR = join(SRC, 'data', 'library', '_effects');
const CATS = ['impact', 'magic', 'slash', 'projectile', 'status', 'buff', 'debuff', 'heal', 'shield', 'pickup', 'feedback', 'portal', 'summon', 'ambient', 'weather'];
const OLD_KINDS = ['glow', 'ring', 'sparkles', 'star', 'bloom', 'smear', 'shards', 'puffs', 'needles', 'spikes', 'flash', 'petals', 'bubbles', 'embers', 'motes', 'feathers'];
const ALL = Object.values(EFFECTS);
const hexes = (o) => JSON.stringify(o).match(/#[0-9a-fA-F]{6}\b/g) ?? [];
const lum = (h) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

// A canvas that writes down every call and setting (numbers rounded), for fingerprints and seam checks.
function recorder(width, places = 1000, angles = false) {
  const log = [];
  const TAU = Math.PI * 2;
  const fmt = (v) => (typeof v === 'number' ? Math.round(v * places) / places : typeof v === 'string' ? v : v && v.__g ? `g${v.__g}` : typeof v);
  const norm = (k, a) => {
    if (!angles) return a;
    if ((k === 'arc' && a.length >= 5) || (k === 'ellipse' && a.length >= 7)) {
      const i = k === 'arc' ? 3 : 5;
      const s = ((a[i] % TAU) + TAU) % TAU;
      return [...a.slice(0, i), s, s + (a[i + 1] - a[i]), ...a.slice(i + 2)];
    }
    if (k === 'rotate') return [((a[0] % TAU) + TAU) % TAU];
    return a;
  };
  let gid = 0;
  const target = { canvas: { width, height: width * 0.5625 } };
  const ctx = new Proxy(target, {
    get(t, k) {
      if (k === 'canvas') return t.canvas;
      if (k === 'createRadialGradient' || k === 'createLinearGradient') {
        return (...a) => {
          const g = { __g: angles ? 0 : ++gid, addColorStop: (o, c) => log.push(`g${g.__g}.stop(${fmt(o)},${c})`) };
          log.push(`${k}(${a.map(fmt).join(',')})`);
          return g;
        };
      }
      if (k in t) return t[k];
      return (...a) => log.push(`${String(k)}(${norm(String(k), a).map(fmt).join(',')})`);
    },
    set(t, k, v) {
      log.push(`${String(k)}=${fmt(v)}`);
      t[k] = v;
      return true;
    },
  });
  return { ctx, log };
}

test('every shared effect loads, once, listed by its group, in its own file', () => {
  assert.equal(LIB.id, '_effects');
  assert.ok(ALL.length >= 300, `${ALL.length} effects`);
  const listed = Object.values(GROUPS).flatMap((g) => g.ids);
  assert.equal(new Set(listed).size, listed.length, 'each effect listed once');
  assert.deepEqual([...listed].sort(), Object.keys(EFFECTS).sort(), 'every effect is listed, and every listed one exists');
  assert.equal(LIB.items.fx.length, ALL.length);
  for (const [group, g] of Object.entries(GROUPS)) {
    assert.ok(g.name && g.ids.length, group);
    const files = readdirSync(join(DIR, group)).filter((f) => f.endsWith('.js')).map((f) => f.slice(0, -3));
    assert.deepEqual(files.sort(), [...g.ids].sort(), `${group}: a file for each effect, and nothing else`);
    for (const id of g.ids) assert.equal(EFFECTS[id].group, group, `${id} in its own group's folder`);
  }
  // (enough of every kind the plan asks for)
  const count = (f) => ALL.filter(f).length;
  assert.ok(count((fx) => fx.group === 'combat') >= 70, 'combat');
  assert.ok(count((fx) => fx.group === 'magic') >= 16 * 8, 'magic: every element, every form');
  for (const el of ['fire', 'ice', 'water', 'wind', 'earth', 'thunder', 'nature', 'holy', 'shadow', 'stars', 'candy', 'music', 'dream', 'time', 'metal', 'poison']) {
    for (const form of ['cast', 'projectile', 'burst', 'ring', 'rise', 'field', 'aura', 'beam']) assert.ok(count((fx) => fx.element === el && fx.tags.includes(form)) >= 1, `${el} ${form}`);
  }
  for (const w of ['sword', 'dagger', 'spear', 'axe', 'hammer', 'staff', 'bow', 'gun', 'fist', 'claw', 'bite']) assert.ok(count((fx) => fx.tags.includes(w)) >= 3, `${w}: several attacks`);
  for (const s of ['heal', 'regen', 'shield', 'power', 'speed', 'defence', 'slow', 'weaken', 'burn', 'freeze', 'wet', 'poisoned', 'stunned', 'sleep', 'confused', 'charmed', 'silenced', 'cursed', 'cleanse']) assert.ok(count((fx) => fx.tags.includes(s)) >= 1, `status ${s}`);
  for (const s of ['coins', 'item', 'rare', 'level up', 'skill', 'quest', 'achievement', 'teleport', 'portal', 'summon', 'respawn', 'save', 'gathering', 'fishing']) assert.ok(count((fx) => fx.tags.includes(s)) >= 1, `feedback ${s}`);
  for (const s of ['rain', 'snow', 'sleet', 'hail', 'wind', 'fog', 'mist', 'petals', 'leaves', 'seeds', 'fireflies', 'spores', 'embers', 'ash', 'bubbles', 'sunbeams', 'sand', 'steam', 'smoke', 'sparkles', 'stardust', 'aurora', 'spray', 'ripples', 'falling stars']) assert.ok(count((fx) => fx.group === 'ambient' && fx.tags.includes(s)) >= 1, `ambient ${s}`);
  for (const size of ['tap', 'hit', 'big']) assert.ok(count((fx) => fx.tags.includes('hit') && fx.size === size) >= 1, `hits: ${size}`);
});

// Everything a library effect must be (a saved one, or a fresh draft from a family).
function wellFormed(fx, what) {
  assert.ok(fx.name && fx.dur > 0 && fx.layers?.length >= 2, `${what}: a name, a length and layers`);
  assert.equal(fx.theme, 'shared', `${what}: theme`);
  assert.ok(CATS.includes(fx.cat), `${what}: cat ${fx.cat}`);
  assert.ok(['combat', 'magic', 'status', 'feedback', 'ambient'].includes(fx.group), `${what}: group`);
  assert.ok(fx.tags?.length, `${what}: tags`);
  assert.equal(typeof fx.loop, 'boolean', `${what}: loop`);
  if (fx.size) assert.ok(['tap', 'hit', 'big'].includes(fx.size), `${what}: size ${fx.size}`);
  if (fx.element) assert.ok(ELEMENTS[fx.element] || ['earth', 'candy', 'music', 'dream', 'time', 'metal', 'poison'].includes(fx.element), `${what}: element ${fx.element}`);
  const ids = new Set();
  for (const L of fx.layers) {
    assert.ok(L.id && !ids.has(L.id), `${what}: layer ${L.id} has its own id`);
    ids.add(L.id);
    assert.ok(FX_KINDS.includes(L.kind), `${what}: ${L.id} kind ${L.kind}`);
    assert.ok(L.t0 >= 0 && L.t1 <= fx.dur + 1e-6 && L.t0 < L.t1, `${what}: ${L.id} within the effect`);
    if (L.ease) assert.ok(FX_EASES[L.ease], `${what}: ${L.id} ease ${L.ease}`);
    if (L.tease) assert.ok(FX_EASES[L.tease], `${what}: ${L.id} travel ease ${L.tease}`);
    for (const k of ['color', 'core', 'alt', 'tint']) if (L[k] != null) assert.match(L[k], /^#[0-9a-f]{6}$/i, `${what}: ${L.id}.${k}`);
    if (L.colors != null) for (const c of [].concat(L.colors)) assert.match(c, /^#[0-9a-f]{6}$/i, `${what}: ${L.id}.colors`);
    if (L.shape != null) for (const s of [].concat(L.shape)) assert.ok(FX_SHAPES.includes(s), `${what}: ${L.id} shape ${s}`);
    if (L.kind === 'text') assert.ok(typeof L.text === 'string' && L.text.length, `${what}: ${L.id} has its words`);
    for (const [k, v] of Object.entries(L)) if (typeof v === 'number') assert.ok(Number.isFinite(v), `${what}: ${L.id}.${k}`);
  }
}

test('every shared effect is well formed: known kinds, icons, eases and colours, every layer inside its time', () => {
  for (const fx of ALL) wellFormed(fx, fx.id);
});

// Particle kinds, and whether a layer's particles sit in an area (weather) rather than bunch round one place.
const PARTICLE = ['sparkles', 'motes', 'embers', 'bubbles', 'petals', 'feathers', 'icons', 'emit', 'drift', 'orbit', 'trail', 'puffs', 'needles'];
const spread = (L) => (L.kind === 'drift' ? (L.n ?? 16) * 4000 < (L.w ?? 320) * (L.h ?? 180) : false);
test('every shared effect stays cute: soft colours, never near-black, never a cluster of tiny dots', () => {
  for (const fx of ALL) {
    for (const h of hexes(fx.layers)) assert.ok(lum(h) > 0.22, `${fx.id}: ${h} is too dark (soft colours only; the painter adds soft ink)`);
    let tiny = 0;
    for (const L of fx.layers) {
      if (!PARTICLE.includes(L.kind)) continue;
      const big = Math.max(L.s0 ?? 10, L.s1 ?? L.s0 ?? 10);
      assert.ok(big >= 1.4, `${fx.id}/${L.id}: specks (sparkles, never specks)`);
      if (big < 2.2 && !spread(L)) {
        assert.ok((L.n ?? 8) <= 8, `${fx.id}/${L.id}: ${L.n} tiny dots in a bunch`);
        tiny += L.n ?? 8;
      }
    }
    assert.ok(tiny <= 16, `${fx.id}: ${tiny} tiny dots in all`);
  }
});

// The calls a frame draws, sorted, angles turned into one turn (a circle turned by a whole slot draws the same).
function frameAt(fx, t) {
  const { ctx, log } = recorder(1280, 2, true);
  drawMadeFx(ctx, { kind: 'made', data: fx, t, dir: 1 }, 200, 150);
  return log.sort();
}
test('every looping effect meets itself: its last frame draws its first', () => {
  const loops = ALL.filter((fx) => fx.loop);
  assert.ok(loops.length >= 40, `${loops.length} loops`);
  for (const fx of loops) {
    for (const L of fx.layers) {
      const whole = L.t0 === 0 && L.t1 === fx.dur;
      if (whole) assert.ok((L.a0 ?? 1) === (L.a1 ?? 0) && !L.fadeIn && !L.fadeOut && (L.ease ?? 'out') === 'linear', `${fx.id}/${L.id}: a looping layer holds steady over the loop`);
      else assert.ok(L.t0 > 0 && L.t1 < fx.dur, `${fx.id}/${L.id}: a passing layer comes and goes inside the loop`);
    }
    const a = frameAt(fx, 0);
    const b = frameAt(fx, fx.dur);
    const bag = new Map();
    for (const s of a) bag.set(s, (bag.get(s) ?? 0) + 1);
    let miss = 0;
    for (const s of b) {
      const n = bag.get(s) ?? 0;
      if (n) bag.set(s, n - 1);
      else miss++;
    }
    assert.ok(miss <= Math.max(2, a.length * 0.02), `${fx.id}: the loop's last frame differs from its first in ${miss} of ${a.length} calls`);
  }
});

test('every shared effect draws, at every moment, either way it faces, on the full canvas and the glow layer, within a budget', () => {
  let worst = ['', 0];
  for (const fx of ALL) {
    for (const width of [1280, 320]) {
      for (let i = 0; i <= 8; i++) {
        const { ctx, log } = recorder(width);
        drawMadeFx(ctx, { kind: 'made', data: fx, t: (fx.dur * i) / 8, dir: i % 2 ? -1 : 1 }, 200, 150);
        if (log.length > worst[1]) worst = [fx.id, log.length];
      }
    }
    const { ctx, log } = recorder(1280);
    drawMadeFx(ctx, { kind: 'made', data: fx, t: fx.dur * 0.3, dir: 1 }, 200, 150);
    assert.ok(log.length > 0, `${fx.id} draws something`);
  }
  // (a busy frame's drawing calls: the painter's paths and gradients, about a tenth of a millisecond for a busy one)
  assert.ok(worst[1] < 2600, `${worst[0]} makes ${worst[1]} drawing calls in a frame`);
});

test('every new kind and every icon draws something', () => {
  for (const kind of FX_KINDS.filter((k) => !OLD_KINDS.includes(k))) {
    const { ctx, log } = recorder(1280);
    const data = { dur: 1, layers: [{ kind, t0: 0, t1: 1, s0: 10, s1: 20, a0: 1, a1: 1, n: 4, seed: 3, dx: 60, text: 'Hi', shape: 'star', slots: 3 }] };
    for (const t of [0.1, 0.5, 0.9]) drawMadeFx(ctx, { kind: 'made', data, t, dir: -1 }, 100, 100);
    assert.ok(log.length > 0, `${kind} draws`);
  }
  for (const shape of FX_SHAPES) {
    const { ctx, log } = recorder(1280);
    drawMadeFx(ctx, { kind: 'made', data: { dur: 1, layers: [{ kind: 'glyph', shape, t0: 0, t1: 1, s0: 8, s1: 8, a0: 1, a1: 1 }] }, t: 0.5, dir: 1 }, 50, 50);
    assert.ok(log.length > 3, `${shape} draws`);
  }
});

test('the generators draft the same effect for the same seed, a different one for another, and never use Math.random', () => {
  for (const f of ['gen.js']) assert.ok(!/Math\.random/.test(readFileSync(join(DIR, f), 'utf8')), `${f} uses Math.random`);
  assert.ok(!/Math\.random/.test(readFileSync(join(SRC, 'render', 'madefx.js'), 'utf8')), 'the painter uses Math.random');
  assert.ok(FAMILIES.length >= 40, `${FAMILIES.length} families`);
  const ids = new Set();
  for (const fam of FAMILIES) {
    assert.ok(fam.id && !ids.has(fam.id) && fam.name && fam.group && typeof fam.draft === 'function', `family ${fam.id}`);
    ids.add(fam.id);
    for (const seed of [1, 7, 23]) {
      const a = fam.draft(seed);
      assert.deepEqual(a, fam.draft(seed), `${fam.id}: seed ${seed} drafts the same`);
      wellFormed(a, `${fam.id} #${seed}`);
    }
    assert.notDeepEqual(fam.draft(3), fam.draft(4), `${fam.id}: another seed, another draft`);
    for (const [k, list] of Object.entries(fam.opts ?? {})) for (const v of list) wellFormed(fam.draft(5, { [k]: v }), `${fam.id} ${k}=${v}`);
  }
  for (const [id, family, seed] of SAVED) {
    assert.ok(ids.has(family), `${id}: its family ${family}`);
    assert.equal(EFFECTS[id]?.family, family, `${id} is saved`);
    assert.equal(EFFECTS[id].seed, seed, `${id}: its seed`);
  }
});

// Fingerprints of the painter's 16 kinds and the studio generator's drafts, taken before the library's additions
// (2026-11-30): what any effect in src/data/fx draws, and what the studio drafted, must stay exactly the same.
const OLD_PRINTS = {
  glow: 'd99067e0da885fe4',
  ring: '9afdb625047f4a6f',
  sparkles: 'dc8e9abfc663c5d9',
  star: '4aac50bb7e280742',
  bloom: '95849553e5f4fcbb',
  smear: '11b07ba71477feab',
  shards: '93e4f3b254619032',
  puffs: '25f1f5ab8a42802c',
  needles: 'c20059d67c06b75e',
  spikes: 'a617e94b256abc2a',
  flash: '25844654305922c9',
  petals: '85590b587a3d8787',
  bubbles: '51f5e7f7abfae564',
  embers: '03c7654d1b8af628',
  motes: '2da4f7daa0d3a4f1',
  feathers: 'ce9af94514b452e1',
};
const OLD_GEN_PRINT = '46ad9c56cb456027';
const RICH = { x: 7, y: -12, s0: 5, s1: 31, a0: 0.9, a1: 0.2, r0: 15, r1: 70, squash: 0.6, n: 7, seed: 13, thick: 5, spread0: 3, spread1: 29, rise: 11, fall: 9, sway: 4, swayHz: 2, spin: 1.2, stagger: 0.4, open: 0.8, from: -60, to: 80, w: 14, color: '#a8d8f0', core: '#fff8e0', add: true };
test("the game's own effects draw exactly as before (every old kind's fingerprint), and the studio's recipes draft as before", () => {
  assert.deepEqual(FX_KINDS.slice(0, OLD_KINDS.length), OLD_KINDS, 'the old kinds, first, in their order');
  for (const kind of OLD_KINDS) {
    const h = createHash('sha1');
    for (const width of [1280, 320]) {
      for (const cfg of [{}, RICH, { ...RICH, add: false, squash: 1.4, n: 3, seed: 2 }]) {
        for (const ease of [undefined, 'pop', 'smooth', 'linear', 'in']) {
          const data = { dur: 1.2, layers: [{ kind, t0: 0.1, t1: 1.1, ...cfg, ...(ease ? { ease } : {}) }] };
          for (const t of [0, 0.1, 0.23, 0.5, 0.77, 1.05, 1.1, 1.2]) {
            for (const dir of [1, -1]) {
              const { ctx, log } = recorder(width);
              drawMadeFx(ctx, { kind: 'made', data, t, dir }, 100, 80);
              h.update(log.join(';') + '|');
            }
          }
        }
      }
    }
    assert.equal(h.digest('hex').slice(0, 16), OLD_PRINTS[kind], `${kind} draws as it did`);
  }
  for (const [id, fx] of Object.entries(MADE_FX)) for (const L of fx.layers) assert.ok(FX_KINDS.includes(L.kind), `the game's ${id}: ${L.kind}`);
  const g = createHash('sha1');
  for (const e of Object.keys(ELEMENTS).slice(0, 9)) for (const s of Object.keys(SIZES)) for (const sh of ['burst', 'ring', 'rise', 'slash']) for (const seed of [1, 4, 9]) g.update(JSON.stringify(fxRecipe(e, s, sh, seed)));
  for (const p of ['sparkles', 'petals', 'embers', 'bubbles', 'motes', 'feathers']) for (let seed = 1; seed <= 4; seed++) g.update(JSON.stringify(particlePreset(p, seed)));
  assert.equal(g.digest('hex').slice(0, 16), OLD_GEN_PRINT, "the studio's old recipes and presets draft as they did");
});

test("the studio's effects generator knows the new kinds: a name and a starting layer each, and its new recipes draw", async () => {
  const { NEW_KINDS, SHAPES, PARTICLES } = await import('../tools/studio/core/fxgen.js');
  assert.deepEqual(Object.keys(NEW_KINDS).sort(), FX_KINDS.filter((k) => !OLD_KINDS.includes(k)).sort(), 'every new kind, and only those');
  for (const [kind, info] of Object.entries(NEW_KINDS)) {
    assert.ok(info.name && info.layer, kind);
    const { ctx, log } = recorder(1280);
    drawMadeFx(ctx, { kind: 'made', data: { dur: 1, layers: [{ kind, t0: 0, t1: 1, ...info.layer }] }, t: 0.5, dir: 1 }, 200, 150);
    assert.ok(log.length > 0, `${kind}'s starting layer draws`);
  }
  for (const e of Object.keys(ELEMENTS)) for (const s of Object.keys(SIZES)) for (const sh of Object.keys(SHAPES)) {
    const fx = fxRecipe(e, s, sh, 3);
    for (const L of fx.layers) if (L.shape) assert.ok(FX_SHAPES.includes(L.shape), `${e} ${sh}: ${L.shape}`);
    const { ctx, log } = recorder(1280);
    drawMadeFx(ctx, { kind: 'made', data: fx, t: fx.dur * 0.4, dir: 1 }, 200, 150);
    assert.ok(log.length > 0, `${e} ${s} ${sh} draws`);
  }
  for (const p of Object.keys(PARTICLES)) if (p.startsWith('icons:')) assert.ok(FX_SHAPES.includes(p.slice(6)), p);
});

test('the game never imports the shared effects, and they never write into the game', () => {
  const walk = (dir) => readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    if (statSync(p).isDirectory()) return p.includes(join('data', 'library')) ? [] : walk(p);
    return n.endsWith('.js') ? [p] : [];
  });
  for (const f of walk(SRC)) assert.ok(!/data\/library/.test(readFileSync(f, 'utf8')), `${f} imports the library`);
  for (const id of Object.keys(EFFECTS)) assert.ok(!MADE_FX[id], `${id} is already in the game's own effects`);
});
