// Effects: make an effect in a real room, on a real monster, the way the game plays it (render/madefx.js draws it
// in the game's own effects pass). Layers on a timeline: soft glows and rings, sparkles, a screen flash, and the
// game's own effect shapes (star flashes, blooms, smears, shards, puffs, sparks, ground spikes); each grows, turns
// and fades by its ease, from its start to its end. Played at the hero's feet, at a spot you click, or riding on a
// monster (Shift+click it); faced either way; its drawing time measured. Saved as data (data/fx/<id>.js), played in
// the game by world/madefx.js playMadeFx.
import { MADE_FX } from '../../../src/data/fx/index.js';
import { FX_KINDS, FX_EASES, drawMadeFx } from '../../../src/render/madefx.js';
import { block } from '../core/jsfile.js';
import { RECIPES } from '../../../src/audio/recipes.js';
import { MANIFEST } from '../../../src/audio/manifest.js';
import { sfx } from '../../../src/audio/sfx.js';
import { unlock } from '../../../src/audio/engine.js';
import { section, slider, toggle, picker, button, buttons, note, facts, text, h } from '../core/ui.js';
import { fxRecipe, particlePreset, ELEMENTS, SIZES, SHAPES, PARTICLES, NEW_KINDS } from '../core/fxgen.js';

const copy = (v) => structuredClone(v);
// Every sound the game can play by name (its recipes and its recorded library).
const SOUNDS = [...new Set([...Object.keys(RECIPES), ...Object.keys(MANIFEST.sfx?.items ?? {})])].sort();
const hear = (name) => {
  try {
    unlock();
    sfx(name);
  } catch {
    // (no sound on this machine)
  }
};
const idFrom = (name) => (name.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '') || 'fx').slice(0, 32);
const KIND_NAMES = { glow: 'Glow', ring: 'Soft ring', sparkles: 'Sparkles', star: 'Star flash', bloom: 'Bloom', smear: 'Smear', shards: 'Shards', puffs: 'Puffs', needles: 'Sparks', spikes: 'Ground spikes', flash: 'Screen flash', petals: 'Petals', bubbles: 'Bubbles', embers: 'Embers', motes: 'Motes', feathers: 'Feathers' };
// Each kind's starting layer (soft colours: the game's look).
const NEW_LAYER = {
  glow: { s0: 6, s1: 28, a0: 1, a1: 0, color: '#ffd0e8', add: true },
  ring: { s0: 4, s1: 30, a0: 0.9, a1: 0, thick: 6, color: '#ffc8e6' },
  sparkles: { n: 7, s0: 3, s1: 1.8, a0: 1, a1: 0, spread0: 4, spread1: 30, rise: 8, color: '#fff2c0', seed: 1 },
  star: { n: 6, s0: 6, s1: 22, a0: 1, a1: 0, color: '#ff9ad5' },
  bloom: { n: 6, s0: 6, s1: 22, a0: 1, a1: 0, open: 0.6, color: '#9ef0c4' },
  smear: { s0: 22, s1: 26, a0: 1, a1: 0, from: -70, to: 70, thick: 8, color: '#ffd0e8' },
  shards: { n: 9, s0: 6, s1: 34, a0: 1, a1: 0, thick: 4, color: '#c8b6ff', seed: 1 },
  puffs: { n: 5, s0: 5, s1: 8, a0: 1, a1: 0, spread0: 2, spread1: 22, rise: 6, color: '#f4ecff', core: '#c8b8e0', seed: 1 },
  needles: { n: 7, s0: 12, s1: 6, a0: 1, a1: 0, spread0: 4, spread1: 34, thick: 2.2, color: '#ffe9a8', seed: 1 },
  spikes: { n: 5, s0: 4, s1: 24, a0: 1, a1: 0, color: '#ffb3c0', y: 0 },
  flash: { s0: 1, s1: 1, a0: 0.35, a1: 0, color: '#ffffff' },
  petals: { n: 8, s0: 3.2, s1: 2.6, a0: 1, a1: 0.9, spread0: 2, spread1: 30, rise: 4, fall: 26, sway: 6, spin: 1.5, color: '#f4a8bc', core: '#ffe4ec', seed: 1 },
  bubbles: { n: 7, s0: 2.6, s1: 3.6, a0: 1, a1: 0.9, spread0: 2, spread1: 16, rise: 36, sway: 4, color: '#8ec6ee', core: '#ffffff', seed: 1 },
  embers: { n: 9, s0: 1.8, s1: 1.2, a0: 1, a1: 0.8, spread0: 2, spread1: 16, rise: 40, sway: 3, color: '#ffb070', core: '#fff4c8', seed: 1 },
  motes: { n: 8, s0: 3.6, s1: 3, a0: 0.9, a1: 0.7, spread0: 4, spread1: 26, rise: 10, sway: 5, color: '#ffe9a8', core: '#fffbe8', seed: 1 },
  feathers: { n: 4, s0: 3.6, s1: 3.2, a0: 1, a1: 0.9, spread0: 2, spread1: 20, rise: 2, fall: 30, sway: 9, color: '#fffaf2', core: '#d8cfe6', seed: 1 },
};
// (the painter's newer kinds, made for the art library: their names and starting layers)
for (const [k, v] of Object.entries(NEW_KINDS)) {
  KIND_NAMES[k] = v.name;
  NEW_LAYER[k] = v.layer;
}
// Whole effects to start from.
const TEMPLATES = {
  hit: { name: 'Soft hit', dur: 0.45, layers: [
    { id: 'l1', name: 'Core', kind: 'glow', t0: 0, t1: 0.18, y: -24, s0: 4, s1: 22, a0: 1, a1: 0, color: '#ffd0e8', add: true },
    { id: 'l2', name: 'Flash', kind: 'star', t0: 0, t1: 0.14, y: -24, n: 4, s0: 6, s1: 20, a0: 1, a1: 0, r0: 0, r1: 20, color: '#ff9ad5' },
    { id: 'l3', name: 'Ring', kind: 'ring', t0: 0.02, t1: 0.3, y: -24, s0: 4, s1: 26, a0: 0.9, a1: 0, thick: 5, color: '#ffc8e6' },
    { id: 'l4', name: 'Sparkles', kind: 'sparkles', t0: 0.03, t1: 0.45, y: -24, n: 6, s0: 3, s1: 1.6, a0: 1, a1: 0, spread0: 4, spread1: 30, rise: 6, color: '#fff2c0', seed: 2 },
  ] },
  heal: { name: 'Heal bloom', dur: 0.9, layers: [
    { id: 'l1', name: 'Floor ring', kind: 'ring', t0: 0, t1: 0.6, y: 0, squash: 0.35, s0: 8, s1: 40, a0: 0.8, a1: 0, thick: 6, color: '#9ef0c4' },
    { id: 'l2', name: 'Glow', kind: 'glow', t0: 0, t1: 0.6, y: -22, s0: 10, s1: 34, a0: 0.7, a1: 0, color: '#b8f5d6', add: true },
    { id: 'l3', name: 'Bloom', kind: 'bloom', t0: 0, t1: 0.5, y: -22, n: 6, s0: 6, s1: 22, a0: 1, a1: 0, open: 0.6, color: '#9ef0c4' },
    { id: 'l4', name: 'Rising sparkles', kind: 'sparkles', t0: 0.1, t1: 0.9, y: -16, n: 10, s0: 2.8, s1: 1.4, a0: 1, a1: 0, spread0: 6, spread1: 26, rise: 30, color: '#e8fff2', seed: 5 },
  ] },
  telegraph: { name: 'Ground warning', dur: 1.25, layers: [
    { id: 'l1', name: 'Warning ring', kind: 'ring', t0: 0, t1: 1.0, y: 0, squash: 0.32, s0: 34, s1: 36, a0: 0.25, a1: 0.9, thick: 7, ease: 'in', color: '#ff7d8d' },
    { id: 'l2', name: 'Filling glow', kind: 'glow', t0: 0, t1: 1.0, y: 0, squash: 0.32, s0: 6, s1: 38, a0: 0.15, a1: 0.5, ease: 'in', color: '#ff9aa8' },
    { id: 'l3', name: 'It lands', kind: 'spikes', t0: 1.0, t1: 1.25, y: 0, n: 5, s0: 4, s1: 26, a0: 1, a1: 0, color: '#ffb3c0' },
  ] },
  burst: { name: 'Magic burst', dur: 0.7, layers: [
    { id: 'l1', name: 'Glow', kind: 'glow', t0: 0, t1: 0.3, y: -24, s0: 6, s1: 30, a0: 1, a1: 0, color: '#c8b6ff', add: true },
    { id: 'l2', name: 'Star', kind: 'star', t0: 0, t1: 0.2, y: -24, n: 8, s0: 6, s1: 34, a0: 1, a1: 0, color: '#b8b0f0' },
    { id: 'l3', name: 'Shards', kind: 'shards', t0: 0.02, t1: 0.4, y: -24, n: 10, s0: 6, s1: 40, a0: 1, a1: 0, thick: 4, color: '#c8b6ff', seed: 3 },
    { id: 'l4', name: 'Sparks', kind: 'needles', t0: 0.02, t1: 0.35, y: -24, n: 8, s0: 12, s1: 6, a0: 1, a1: 0, spread0: 4, spread1: 40, thick: 2, color: '#e4d4ff', seed: 2 },
    { id: 'l5', name: 'Sparkles', kind: 'sparkles', t0: 0.1, t1: 0.7, y: -24, n: 8, s0: 2.6, s1: 1.4, a0: 1, a1: 0, spread0: 10, spread1: 44, rise: 4, color: '#ffffff', seed: 7 },
  ] },
  aura: { name: 'Sparkle aura', dur: 1.6, layers: [
    { id: 'l1', name: 'Warm glow', kind: 'glow', t0: 0, t1: 1.6, y: -24, s0: 22, s1: 26, a0: 0.35, a1: 0.3, ease: 'smooth', color: '#ffe9a8', add: true },
    { id: 'l2', name: 'Sparkles', kind: 'sparkles', t0: 0, t1: 1.6, y: -14, n: 7, s0: 2.6, s1: 1.4, a0: 1, a1: 0, spread0: 10, spread1: 22, rise: 26, ease: 'linear', color: '#ffe9a8', seed: 4 },
    { id: 'l3', name: 'More sparkles', kind: 'sparkles', t0: 0.6, t1: 1.6, y: -14, n: 5, s0: 2.2, s1: 1.2, a0: 1, a1: 0, spread0: 6, spread1: 18, rise: 20, ease: 'linear', color: '#fff8e0', seed: 9 },
  ] },
  blank: { name: 'New effect', dur: 0.8, layers: [] },
};
const TEMPLATE_NAMES = { hit: 'Soft hit', heal: 'Heal bloom', telegraph: 'Ground warning', burst: 'Magic burst', aura: 'Sparkle aura', blank: 'Blank' };

export default {
  id: 'fx',
  name: 'Effects',
  icon: '✦',
  group: 'make',
  order: 30,
  hint: 'make effects on a real monster in a real room: layers on a timeline, soft shapes, their cost',
  init(S) {
    this.fx = null;
    this.fxId = null;
    this.sel = null;
    this.t = 0;
    this.playing = true;
    this.gap = 0.5;
    this.dir = 1;
    this.anchor = null; // { x, y } or { mob }
    this.dirty = false;
    this.cost = null;
    window.addEventListener('beforeunload', (e) => {
      if (this.dirty) {
        e.preventDefault();
        e.returnValue = '';
      }
    });
    S.on('map', () => {
      this.anchor = null;
      this.live = null;
      if (S.open === 'fx') this.place(S);
    });
  },
  onOpen(S) {
    if (!this.fx) this.load(S, S.store.get('fx:last', null), 'hit');
    this.place(S);
    this.loop(S);
  },
  onClose(S) {
    this.running = false;
    const w = S.game.world;
    if (this.live) w.fx = w.fx.filter((f) => f !== this.live);
    this.live = null;
    S.redraw();
  },
  load(S, id, template = 'blank') {
    if (id && MADE_FX[id]) {
      this.fx = copy(MADE_FX[id]);
      delete this.fx.id;
      this.fxId = id;
      S.store.set('fx:last', id);
    } else {
      this.fx = copy(TEMPLATES[template] ?? TEMPLATES.blank);
      this.fxId = null;
    }
    this.sel = this.fx.layers[0]?.id ?? null;
    this.t = 0;
    this.dirty = false;
    this.cost = null;
    S.history.clear();
    if (this.live) this.live.data = this.fx;
  },
  // ---------- the generators (core/fxgen.js) ----------
  // A drafted effect taken in as a new one, to tune and save.
  useDraft(S, data) {
    this.fx = copy(data);
    this.fxId = null;
    this.sel = this.fx.layers[0]?.id ?? null;
    this.t = 0;
    this.dirty = true;
    this.cost = null;
    S.history.clear();
    if (this.live) this.live.data = this.fx;
    this.place(S);
    S.refreshPanel();
  },
  genSection(S) {
    const g = (this.gen ??= { tab: 'recipe', element: 'nature', size: 'hit', shape: 'burst', parts: 'petals', seed: 1 });
    const chips = (list, get, set) => h('div', { class: 'chips' }, Object.entries(list).map(([k, v]) => h('span', { class: `chip${get() === k ? ' on' : ''}`, onClick: () => (set(k), S.refreshPanel()) }, typeof v === 'string' ? v : v.name)));
    const make = () => this.useDraft(S, g.tab === 'recipe' ? fxRecipe(g.element, g.size, g.shape, g.seed) : particlePreset(g.parts, g.seed));
    const kids = [
      h('div', { class: 'chips' }, [['recipe', 'From a recipe'], ['parts', 'Particles']].map(([k, label]) => h('span', { class: `chip${g.tab === k ? ' on' : ''}`, onClick: () => ((g.tab = k), S.refreshPanel()) }, label))),
    ];
    if (g.tab === 'recipe') {
      kids.push(chips(ELEMENTS, () => g.element, (v) => (g.element = v)), chips(SIZES, () => g.size, (v) => (g.size = v)), chips(SHAPES, () => g.shape, (v) => (g.shape = v)));
      kids.push(note('An element, a size and a shape make a layered effect in the game’s soft style; Vary drafts another of the same.'));
    } else {
      kids.push(chips(PARTICLES, () => g.parts, (v) => (g.parts = v)));
      kids.push(note('Plain, soft particles (sparkles never specks; feathers, never anything with legs), each with its own scatter. Vary for another colourway.'));
    }
    kids.push(buttons(button('Make it', () => ((g.seed = 1), make()), { kind: 'main' }), button('Vary', () => ((g.seed += 1), make()))));
    return section('Generate', kids, { open: false, id: 'fx-generate' });
  },
  // Where it plays: a monster it rides on, a spot clicked, or the hero's feet.
  where(S) {
    const w = S.game.world;
    if (this.anchor?.mob && w.mobs.includes(this.anchor.mob)) return { x: this.anchor.mob.x, y: this.anchor.mob.y };
    if (this.anchor && !this.anchor.mob) return this.anchor;
    return { x: w.body.x, y: w.body.y };
  },
  // The effect in the world's own effects, so the game draws it in its own pass.
  place(S) {
    const w = S.game.world;
    if (!this.live) this.live = { kind: 'made', data: this.fx, x: 0, y: 0, t: 0, dur: this.fx?.dur ?? 1, dir: this.dir, studio: true };
    if (!w.fx.includes(this.live)) w.fx.push(this.live);
    const at = this.where(S);
    Object.assign(this.live, { data: this.fx, x: at.x, y: at.y, t: Math.min(this.t, (this.fx?.dur ?? 1) + 0.001), dur: (this.fx?.dur ?? 1) + 9, dir: this.dir });
    S.redraw();
  },
  loop(S) {
    if (this.running) return;
    this.running = true;
    let last = performance.now();
    const tick = (now) => {
      if (!this.running) return;
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      if (this.playing && S.mode === 'edit' && !S.recording) this.advance(S, dt);
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  },
  advance(S, dt) {
    const was = this.t;
    this.t += dt;
    // (its sounds on their frames, as the game plays them, if you want to hear them while it loops)
    if (this.sounds) for (const L of this.fx?.layers ?? []) if (L.sound && !L.hidden && was <= (L.t0 ?? 0) && (L.t0 ?? 0) < this.t) hear(L.sound);
    if (this.t > (this.fx?.dur ?? 1) + this.gap) this.t = 0;
    this.place(S);
    if (S.open === 'fx') this.paintTimeline?.();
  },
  layer(id = this.sel) {
    return this.fx?.layers.find((L) => L.id === id) ?? null;
  },
  edit(S, label, fn, merge) {
    const before = copy(this.fx);
    fn(this.fx);
    const after = copy(this.fx);
    if (JSON.stringify(before) === JSON.stringify(after)) return;
    const apply = (state) => {
      this.fx = copy(state);
      if (this.sel && !this.layer()) this.sel = null;
      this.dirty = true;
      this.cost = null;
      this.place(S);
      if (S.open === 'fx') S.refreshPanel();
    };
    S.history.record({ label, merge, do: () => apply(after), undo: () => apply(before) });
    this.dirty = true;
    this.cost = null;
    this.place(S);
  },
  setLayer(S, patch, label, merge) {
    const id = this.sel;
    this.edit(S, label, (fx) => {
      const L = fx.layers.find((q) => q.id === id);
      for (const [k, v] of Object.entries(patch)) {
        if (v === undefined) delete L[k];
        else L[k] = v;
      }
    }, merge ? `${id}:${merge}` : undefined);
  },
  addLayer(S, kind) {
    const ids = new Set(this.fx.layers.map((L) => L.id));
    let n = 1;
    while (ids.has(`l${n}`)) n++;
    const id = `l${n}`;
    const t0 = Math.min(this.t, Math.max(0, (this.fx.dur ?? 1) - 0.2));
    this.edit(S, `Added ${KIND_NAMES[kind]}`, (fx) => fx.layers.push({ id, name: KIND_NAMES[kind], kind, t0: Math.round(t0 * 100) / 100, t1: Math.min(fx.dur ?? 1, Math.round((t0 + 0.4) * 100) / 100), y: kind === 'spikes' ? 0 : -24, ...copy(NEW_LAYER[kind]) }));
    this.sel = id;
    S.refreshPanel();
  },
  // How long it takes to draw, at the game's size, at its busiest (its drawing time a frame).
  measure() {
    const c = document.createElement('canvas');
    c.width = 1280;
    c.height = 720;
    const g = c.getContext('2d');
    g.setTransform(2, 0, 0, 2, 0, 0);
    const f = { kind: 'made', data: this.fx, t: 0, dir: 1 };
    let worst = 0;
    const steps = 16;
    for (let i = 0; i <= steps; i++) {
      f.t = ((this.fx.dur ?? 1) * i) / steps;
      for (let k = 0; k < 3; k++) drawMadeFx(g, f, 320, 220);
      const t0 = performance.now();
      for (let k = 0; k < 20; k++) drawMadeFx(g, f, 320, 220);
      worst = Math.max(worst, (performance.now() - t0) / 20);
    }
    this.cost = worst;
  },
  async save(S) {
    const fx = this.fx;
    if (!fx?.layers.length) return S.log('Nothing to save yet: add a layer or two.', 'warn');
    const name = String(fx.name ?? '').trim() || 'New effect';
    let id = this.fxId;
    if (!id) {
      const base = idFrom(name);
      id = base;
      for (let n = 2; MADE_FX[id]; n++) id = `${base}${n}`;
    }
    const out = { id, ...copy(fx), name };
    const r = await S.api.save(`src/data/fx/${id}.js`, `// ${name}: an effect made in Tengu Studio's effects editor (docs/studio.md, "Effects"), drawn by\n// render/madefx.js, played by world/madefx.js playMadeFx. The studio writes this file (never by hand).\nexport default ${block(out, '  ')};\n`);
    if (!r.ok) return S.log(`Couldn't save the effect: ${r.why}`, 'err');
    MADE_FX[id] = out;
    if (!(await this.writeIndex(S))) return;
    this.fxId = id;
    this.dirty = false;
    S.store.set('fx:last', id);
    S.log(`Saved the effect "${name}" (${fx.layers.length} layers, ${r.bytes} bytes): play it with playMadeFx(world, '${id}', x, y).`, 'ok');
    S.refreshPanel();
  },
  async writeIndex(S) {
    const list = Object.keys(MADE_FX).sort();
    const r = await S.api.save('src/data/fx/index.js', `// Effects made in Tengu Studio's effects editor (docs/studio.md, "Effects"), by id: { name, dur, layers }\n// (render/madefx.js draws them; world/madefx.js plays one). The studio writes these files (never by hand).\n${list.map((k) => `import ${k} from './${k}.js';`).join('\n')}${list.length ? '\n' : ''}\nexport const MADE_FX = {${list.length ? ` ${list.join(', ')} ` : ''}};\n`);
    if (!r.ok) S.log(`Couldn't write the list of effects: ${r.why}`, 'err');
    return r.ok;
  },
  async deleteFx(S) {
    const id = this.fxId;
    if (id) {
      const r = await S.api.remove(`src/data/fx/${id}.js`);
      if (!r.ok) return S.log(`Couldn't delete the effect: ${r.why}`, 'err');
      const was = MADE_FX[id];
      delete MADE_FX[id];
      if (!(await this.writeIndex(S))) return;
      S.log(`Deleted the effect "${was?.name ?? id}".`, 'ok');
    }
    this.sure = false;
    this.load(S, null, 'blank');
    S.refreshPanel();
  },
  // ---------- the pointer: where it plays ----------
  onPointer(S, e) {
    if (S.mode !== 'edit' || e.type !== 'down' || e.button !== 0 || e.alt) return false;
    const w = S.game.world;
    if (e.shift) {
      // (a monster to ride on: the nearest one to the click)
      let best = null;
      for (const m of w.mobs ?? []) {
        const d = Math.hypot(m.x - e.x, m.y - (m.def?.h ?? 40) / 2 - e.y);
        if (d < 80 && (!best || d < best.d)) best = { m, d };
      }
      if (best) {
        this.anchor = { mob: best.m };
        S.log(`The effect rides on ${best.m.def?.name ?? 'a monster'}.`);
      }
    } else this.anchor = { x: Math.round(e.x), y: Math.round(e.y) };
    this.place(S);
    S.refreshPanel();
    return true;
  },
  overlay(S, g) {
    if (S.open !== 'fx' || S.mode !== 'edit') return;
    const at = this.where(S);
    const px = g.px;
    g.save();
    g.strokeStyle = 'rgba(14,8,22,0.8)';
    g.lineWidth = 3 * px;
    g.beginPath();
    g.moveTo(at.x - 7, at.y);
    g.lineTo(at.x + 7, at.y);
    g.moveTo(at.x, at.y - 7);
    g.lineTo(at.x, at.y + 3);
    g.stroke();
    g.strokeStyle = '#ffd98a';
    g.lineWidth = 1.4 * px;
    g.stroke();
    g.restore();
  },
  keys: [
    { key: 'Enter', label: 'Play / pause (Effects)', run: (S) => {
      const F = S.plugins.find((p) => p.id === 'fx');
      if (S.open !== 'fx') return;
      F.playing = !F.playing;
      S.refreshPanel();
    } },
    { key: 's', ctrl: true, label: 'Save the effect (Effects)', run: (S) => S.open === 'fx' && S.plugins.find((p) => p.id === 'fx').save(S) },
    ...['Delete', 'Backspace'].map((key) => ({ key, label: 'Delete the picked layer (Effects)', run: (S) => {
      const F = S.plugins.find((p) => p.id === 'fx');
      if (S.open !== 'fx' || !F.layer()) return;
      const id = F.sel;
      F.sel = null;
      F.edit(S, 'Deleted a layer', (fx) => (fx.layers = fx.layers.filter((L) => L.id !== id)));
      S.refreshPanel();
    } })),
    ...[['ArrowLeft', -1], ['ArrowRight', 1]].map(([key, d]) => ({ key, label: `A frame ${d < 0 ? 'back' : 'on'} (Effects)`, run: (S) => {
      const F = S.plugins.find((p) => p.id === 'fx');
      if (S.open !== 'fx') return;
      F.playing = false;
      F.t = Math.max(0, Math.min((F.fx?.dur ?? 1) + F.gap, F.t + d / 60));
      F.place(S);
      F.paintTimeline?.();
    } })),
  ],
  // ---------- the panel ----------
  panel(S, el) {
    if (!this.fx) this.load(S, null, 'hit');
    const fx = this.fx;
    const ids = Object.keys(MADE_FX).sort();
    const where = this.anchor?.mob ? `on ${this.anchor.mob.def?.name ?? 'a monster'}` : this.anchor ? `at ${this.anchor.x}, ${this.anchor.y}` : "at the hero's feet";
    el.append(this.genSection(S));
    el.append(
      section('Effect', [
        picker('Open', [{ value: '', label: this.fxId ? '(new effect)' : '(this new effect)' }, ...ids.map((k) => ({ value: k, label: MADE_FX[k].name ?? k }))], () => this.fxId ?? '', (v) => (this.load(S, v || null, 'blank'), this.place(S), S.refreshPanel())),
        h('div', { class: 'chips' }, Object.entries(TEMPLATE_NAMES).map(([k, label]) => h('span', { class: 'chip', title: `Start a new effect: ${label}`, onClick: () => (this.load(S, null, k), this.place(S), S.refreshPanel()) }, `New: ${label}`))),
        text('Name', { get: () => fx.name, set: (v) => this.edit(S, 'Name', (f) => (f.name = v || 'New effect')) }),
        slider('Lasts', { min: 0.1, max: 4, step: 0.05, get: () => fx.dur ?? 1, set: (v) => this.edit(S, 'Length', (f) => (f.dur = v), 'dur'), fmt: (v) => `${v.toFixed(2)} s` }),
        facts([['Saved as', this.fxId ? h('span', { class: 'mono' }, this.fxId) : 'not saved yet'], ['Plays', where], ['Drawing time', this.cost == null ? h('span', { class: 'dim' }, 'not measured') : h('span', { class: this.cost > 0.6 ? 'note warn' : '' }, `${this.cost.toFixed(3)} ms a frame at its busiest`)]]),
        buttons(
          button('Save (Ctrl+S)', () => this.save(S), { kind: 'main' }),
          button(this.playing ? 'Pause (Enter)' : 'Play (Enter)', () => ((this.playing = !this.playing), S.refreshPanel())),
          button(this.dir < 0 ? 'Facing left' : 'Facing right', () => ((this.dir = -this.dir), this.place(S), S.refreshPanel())),
          button('Measure its cost', () => (this.measure(), S.refreshPanel())),
          this.anchor ? button("Back to the hero's feet", () => ((this.anchor = null), this.place(S), S.refreshPanel())) : null,
          this.fxId ? button(this.sure ? 'Sure? Click again' : 'Delete it', () => {
            if (!this.sure) {
              this.sure = true;
              return S.refreshPanel();
            }
            this.deleteFx(S);
          }, { kind: 'danger' }) : null,
        ),
        toggle('Hear its sounds while it loops', () => Boolean(this.sounds), (v) => (this.sounds = v)),
        note('Click in the view to play it there; Shift+click a monster to play it on that monster.'),
      ], { id: 'fx-effect' }),
    );
    el.append(section('Layers', [this.timeline(S), h('div', { class: 'chips' }, FX_KINDS.map((k) => h('span', { class: 'chip', title: `Add: ${KIND_NAMES[k]}`, onClick: () => this.addLayer(S, k) }, `+ ${KIND_NAMES[k]}`)))], { id: 'fx-layers' }));
    const L = this.layer();
    if (L) el.append(this.inspector(S, L));
  },
  // The timeline: a row a layer (its bar from start to end; drag it, or its ends), the playhead; click a row to
  // pick its layer, click empty time to look at that moment.
  timeline(S) {
    const fx = this.fx;
    const W = 300;
    const rowH = 18;
    const H = Math.max(40, 14 + fx.layers.length * rowH);
    const c = h('canvas', { width: W * 2, height: H * 2, class: 'timeline', style: { width: `${W}px`, height: `${H}px` } });
    const g = c.getContext('2d');
    const len = (fx.dur ?? 1) + this.gap;
    const X = (t) => 8 + (t / len) * (W - 16);
    const T = (x) => Math.max(0, Math.min(len, ((x - 8) / (W - 16)) * len));
    const paint = () => {
      g.setTransform(2, 0, 0, 2, 0, 0);
      g.fillStyle = '#1c1426';
      g.fillRect(0, 0, W, H);
      g.fillStyle = 'rgba(255,255,255,0.04)';
      g.fillRect(X(fx.dur ?? 1), 0, W - X(fx.dur ?? 1), H);
      fx.layers.forEach((L, i) => {
        const y = 8 + i * rowH;
        g.fillStyle = L.id === this.sel ? '#ffd98a' : L.hidden ? '#4a3c5c' : L.color ?? '#b8b0f0';
        g.globalAlpha = L.hidden ? 0.5 : 0.9;
        g.fillRect(X(L.t0 ?? 0), y, Math.max(3, X(L.t1 ?? 1) - X(L.t0 ?? 0)), rowH - 5);
        g.globalAlpha = 1;
        g.fillStyle = '#1c1426';
        g.font = '700 10px Nunito, sans-serif';
        g.fillText(L.name ?? L.kind, X(L.t0 ?? 0) + 3, y + rowH - 8);
      });
      g.strokeStyle = '#ff9ad5';
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(X(this.t), 0);
      g.lineTo(X(this.t), H);
      g.stroke();
    };
    this.paintTimeline = paint;
    paint();
    let drag = null;
    c.addEventListener('pointerdown', (e) => {
      const r = c.getBoundingClientRect();
      const x = e.clientX - r.left;
      const i = Math.floor((e.clientY - r.top - 8) / rowH);
      const L = fx.layers[i];
      c.setPointerCapture(e.pointerId);
      if (L && x >= X(L.t0 ?? 0) - 5 && x <= X(L.t1 ?? 1) + 5) {
        this.sel = L.id;
        const part = Math.abs(x - X(L.t0 ?? 0)) < 6 ? 't0' : Math.abs(x - X(L.t1 ?? 1)) < 6 ? 't1' : 'both';
        drag = { id: L.id, part, x, t0: L.t0 ?? 0, t1: L.t1 ?? 1, before: copy(this.fx), moved: false };
        paint();
      } else {
        this.playing = false;
        this.t = T(x);
        this.place(S);
        paint();
      }
    });
    c.addEventListener('pointermove', (e) => {
      if (!drag) return;
      const r = c.getBoundingClientRect();
      const dt = T(e.clientX - r.left) - T(drag.x);
      const L = this.layer(drag.id);
      const r2 = (v) => Math.round(v * 100) / 100;
      const dur = fx.dur ?? 1;
      if (drag.part === 't0') L.t0 = r2(Math.max(0, Math.min(drag.t1 - 0.02, drag.t0 + dt)));
      else if (drag.part === 't1') L.t1 = r2(Math.min(dur, Math.max(drag.t0 + 0.02, drag.t1 + dt)));
      else {
        const span = drag.t1 - drag.t0;
        L.t0 = r2(Math.max(0, Math.min(dur - span, drag.t0 + dt)));
        L.t1 = r2(L.t0 + span);
      }
      drag.moved = true;
      this.place(S);
      paint();
    });
    c.addEventListener('pointerup', () => {
      if (drag) {
        if (drag.moved) {
          const after = copy(this.fx);
          const before = drag.before;
          const apply = (state) => {
            this.fx = copy(state);
            this.dirty = true;
            this.place(S);
            if (S.open === 'fx') S.refreshPanel();
          };
          S.history.record({ label: 'Moved a layer in time', do: () => apply(after), undo: () => apply(before) });
          this.dirty = true;
        }
        S.refreshPanel();
      }
      drag = null;
    });
    return c;
  },
  inspector(S, L) {
    const sl = (label, key, min, max, step, def, fmt) => slider(label, { min, max, step, get: () => L[key] ?? def, set: (v) => this.setLayer(S, { [key]: v }, label, key), fmt: fmt ?? ((v) => String(Math.round(v * 100) / 100)) });
    const colour = (label, key, def) => {
      const inp = h('input', { type: 'color', value: L[key] ?? def });
      inp.addEventListener('input', () => this.setLayer(S, { [key]: inp.value }, label, key));
      return h('div', { class: 'row' }, h('span', { class: 'lab' }, label), inp);
    };
    const k = L.kind;
    const kids = [
      text('Name', { get: () => L.name ?? '', set: (v) => this.setLayer(S, { name: v || KIND_NAMES[k] }, 'Layer name') }),
      picker('Kind', FX_KINDS.map((v) => ({ value: v, label: KIND_NAMES[v] })), () => k, (v) => this.setLayer(S, { kind: v }, 'Kind'), { search: false }),
      sl('Starts', 't0', 0, this.fx.dur ?? 1, 0.01, 0, (v) => `${v.toFixed(2)} s`),
      sl('Ends', 't1', 0, this.fx.dur ?? 1, 0.01, this.fx.dur ?? 1, (v) => `${v.toFixed(2)} s`),
      picker('Eased', Object.keys(FX_EASES).map((v) => ({ value: v, label: v })), () => L.ease ?? 'out', (v) => this.setLayer(S, { ease: v }, 'Ease'), { search: false }),
      sl('Across', 'x', -80, 80, 0.5, 0),
      sl('Up/down', 'y', -120, 40, 0.5, 0),
      sl('Size from', 's0', 0, 120, 0.5, 10),
      sl('Size to', 's1', 0, 160, 0.5, 10),
      sl('Showing from', 'a0', 0, 1, 0.01, 1),
      sl('Showing to', 'a1', 0, 1, 0.01, 0),
    ];
    if (k !== 'glow' && k !== 'flash' && k !== 'ring') kids.push(sl('Turn from', 'r0', -360, 360, 1, 0, (v) => `${v}°`), sl('Turn to', 'r1', -360, 360, 1, 0, (v) => `${v}°`));
    if (['sparkles', 'star', 'bloom', 'shards', 'puffs', 'needles', 'spikes'].includes(k)) kids.push(sl('How many', 'n', 1, 30, 1, 6));
    if (['ring', 'shards', 'smear', 'needles'].includes(k)) kids.push(sl('Thickness', 'thick', 0.5, 20, 0.5, 4));
    if (['glow', 'ring', 'sparkles', 'puffs', 'needles'].includes(k)) kids.push(sl('Flattened (on the floor)', 'squash', 0.15, 1, 0.01, 1));
    if (['sparkles', 'puffs', 'needles'].includes(k)) kids.push(sl('Spread from', 'spread0', 0, 80, 0.5, 4), sl('Spread to', 'spread1', 0, 160, 0.5, 30));
    if (['sparkles', 'puffs'].includes(k)) kids.push(sl('Rises', 'rise', -40, 80, 0.5, 0));
    if (k === 'bloom') kids.push(sl('Opens', 'open', 0, 2, 0.05, 0.6));
    if (k === 'smear') kids.push(sl('Arc from', 'from', -180, 180, 1, -70, (v) => `${v}°`), sl('Arc to', 'to', -180, 180, 1, 70, (v) => `${v}°`));
    if (k === 'spikes') kids.push(sl('Spread', 'w', 2, 120, 0.5, 20));
    if (['sparkles', 'shards', 'puffs', 'needles'].includes(k)) kids.push(buttons(button('Another scatter', () => this.setLayer(S, { seed: ((L.seed ?? 1) % 97) + 5 }, 'Scatter'), { kind: 'tiny' })));
    kids.push(colour('Colour', 'color', '#ffe9a8'), colour(k === 'puffs' ? 'Shadow' : 'Heart', 'core', k === 'puffs' ? '#c8b8e0' : '#ffffff'));
    kids.push(
      picker('Sound as it starts', [{ value: '', label: '(none)' }, ...SOUNDS.map((n) => ({ value: n, label: n }))], () => L.sound ?? '', (v) => this.setLayer(S, { sound: v || undefined }, 'Sound'), { search: true }),
      L.sound ? buttons(button('Hear it', () => hear(L.sound), { kind: 'tiny' })) : null,
    );
    if (k === 'glow' || k === 'ring' || k === 'sparkles') kids.push(toggle('Adds light (glows over what is under it)', () => Boolean(L.add), (v) => this.setLayer(S, { add: v || undefined }, 'Adds light')));
    kids.push(toggle('Hidden', () => Boolean(L.hidden), (v) => this.setLayer(S, { hidden: v || undefined }, 'Hidden')));
    kids.push(buttons(
      button('Copy', () => {
        const ids = new Set(this.fx.layers.map((q) => q.id));
        let n = 1;
        while (ids.has(`l${n}`)) n++;
        const c = { ...copy(L), id: `l${n}`, name: `${L.name ?? k} copy` };
        this.edit(S, 'Copied a layer', (fx) => fx.layers.splice(fx.layers.indexOf(fx.layers.find((q) => q.id === L.id)) + 1, 0, c));
        this.sel = c.id;
        S.refreshPanel();
      }),
      button('Up', () => this.edit(S, 'Up', (fx) => {
        const i = fx.layers.findIndex((q) => q.id === L.id);
        if (i > 0) fx.layers.splice(i - 1, 0, fx.layers.splice(i, 1)[0]);
      })),
      button('Down', () => this.edit(S, 'Down', (fx) => {
        const i = fx.layers.findIndex((q) => q.id === L.id);
        if (i < fx.layers.length - 1) fx.layers.splice(i + 1, 0, fx.layers.splice(i, 1)[0]);
      })),
      button('Delete (Del)', () => {
        const id = L.id;
        this.sel = null;
        this.edit(S, 'Deleted a layer', (fx) => (fx.layers = fx.layers.filter((q) => q.id !== id)));
        S.refreshPanel();
      }, { kind: 'danger' }),
    ));
    return section(`Layer: ${L.name ?? KIND_NAMES[k]}`, kids, { id: 'fx-layer' });
  },
};
