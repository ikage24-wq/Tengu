// Colours: the material ramps every piece is painted with (render/roompieces/paint.js RAMP: walnut, oak, brass,
// plum, rose...), five colours each from lit to deep (the deepest is the material's own soft ink). Edit any step,
// make a whole ramp from one colour, add new ones; checked that each step reads darker than the last; seen on real
// pieces as you go (every piece in the room repaints). Saved as data (data/pieces/colours/palettes.js), laid over the
// game's own ramps.
import { RAMP, PALETTES } from '../../../src/render/roompieces/paint.js';
import { PALETTE_EDITS } from '../../../src/data/pieces/colours/palettes.js';
import { PIECE_KINDS } from '../../../src/render/roompieces/index.js';
import { itemPiece } from '../../../src/render/roomsheet.js';
import { drawPiece, forgetPieces, mixHex } from '../../../src/render/bossart/kit.js';
import { lit } from '../core/jsfile.js';
import { section, button, buttons, note, text, h } from '../core/ui.js';
import { areaFamily, familyNotes } from '../core/palettes.js';

// What each of an area's ramps is for (the family generator's roles), and a piece to show it on.
const ROLE_SAY = { main: 'its own colour', accent: 'the accent', second: 'a second colour', wood: 'its wood', stone: 'its stone', deep: 'its deep shade' };

const STEPS = ['Lit', 'Light', 'Its own', 'Shade', 'Deep (its ink)'];
const luma = (hex) => {
  const n = parseInt(hex.slice(1, 7), 16);
  return (0.2126 * ((n >> 16) & 255) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255)) / 255;
};
// A whole ramp from one colour: lifted toward a warm light, deepened toward the soft plum ink (never black).
export const rampFrom = (c) => [mixHex(c, '#fff8f0', 0.5), mixHex(c, '#fff4e8', 0.24), c, mixHex(c, '#3a2040', 0.36), mixHex(c, '#2a1428', 0.62)];

export default {
  id: 'palette',
  name: 'Colours',
  icon: '◐',
  group: 'make',
  order: 15,
  hint: 'the material colour ramps every piece is painted with: edit, make from one colour, add',
  init() {
    this.sel = 'walnut';
    this.touched = new Set(Object.keys(PALETTE_EDITS));
    this.dirty = false;
    this.newName = '';
    this.newBase = '#c8966a';
    this.area = { base: '#8ac662', name: '', seed: 1, fam: null };
  },
  // An area's family drawn on real pieces: the room's back wall in its deep shade, a shelf in its wood, a boulder in
  // its stone, a little tree and flowers in its second colour and accent, a cushion in its own colour.
  familyPicture(fam) {
    const W = 300;
    const H = 110;
    const c = h('canvas', { width: W * 2, height: H * 2, class: 'timeline', style: { width: `${W}px`, height: `${H}px` } });
    const g = c.getContext('2d');
    g.setTransform(2, 0, 0, 2, 0, 0);
    const by = Object.fromEntries(fam.map((f) => [f.role, f.ramp]));
    const grad = g.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, by.deep[3]);
    grad.addColorStop(1, by.deep[2]);
    g.fillStyle = grad;
    g.fillRect(0, 0, W, H);
    g.fillStyle = by.stone[3];
    g.fillRect(0, 92, W, H - 92);
    const tag = `_a${this.area.seed}${Date.now() % 1000}`;
    for (const f of fam) RAMP[`${tag}${f.role}`] = f.ramp;
    const show = [
      { piece: 'sapling', p: { a: `${tag}second`, b: `${tag}wood`, size: 1.1, seed: 3 }, x: 40 },
      { piece: 'shelf', p: { wood: `${tag}wood`, w: 90 }, x: 112, y: 58 },
      { piece: 'cushion', p: { a: `${tag}main` }, x: 112, y: 58 },
      { piece: 'boulder', p: { a: `${tag}stone`, b: `${tag}second`, seed: 4 }, x: 190 },
      { piece: 'flowers', p: { a: `${tag}second`, b: `${tag}accent`, seed: 2 }, x: 240 },
      { piece: 'mushrooms', p: { a: `${tag}stone`, b: `${tag}accent`, seed: 5, size: 0.8 }, x: 274 },
    ];
    for (const it of show) {
      if (!PIECE_KINDS[it.piece]) continue;
      const pc = itemPiece({ piece: it.piece, p: it.p });
      if (!pc) continue;
      g.save();
      g.translate(it.x, it.y ?? 92);
      try {
        drawPiece(g, pc, 'line');
        drawPiece(g, pc, 'fill');
      } catch {
        // (a piece that can't be drawn here)
      }
      g.restore();
    }
    for (const f of fam) delete RAMP[`${tag}${f.role}`];
    forgetPieces('rp:');
    return c;
  },
  areaSection(S) {
    const A = this.area;
    A.fam ??= areaFamily(A.base, A.seed);
    const pick = h('input', { type: 'color', value: A.base });
    pick.addEventListener('change', () => {
      A.base = pick.value;
      A.fam = areaFamily(A.base, A.seed);
      S.refreshPanel();
    });
    const notes = familyNotes(A.fam);
    const sw = (cols) => h('span', { class: 'swatch' }, cols.map((c) => h('i', { style: { background: c } })));
    return section("An area's colours", [
      note('From one colour, six ramps that go together: its own colour, an accent, a second colour, a wood, a stone and a deep shade. Every one lit warm and shaded cool, its ink soft (never black).'),
      h('div', { class: 'row' }, h('span', { class: 'lab' }, 'The colour'), pick, button('Another', () => ((A.seed += 1), (A.fam = areaFamily(A.base, A.seed)), S.refreshPanel()), { kind: 'tiny' })),
      ...A.fam.map((f) => h('div', { class: 'row' }, h('span', { class: 'lab' }, ROLE_SAY[f.role]), sw(f.ramp))),
      this.familyPicture(A.fam),
      notes.length ? note(notes.join('; '), 'warn') : note('Every ramp steps darker evenly, the six tell apart, every ink reads.', 'ok'),
      text('Their name', { get: () => A.name, set: (v) => (A.name = v.trim().toLowerCase().replace(/[^a-z0-9]+/g, '')), placeholder: 'e.g. hollow (hollowmain, hollowaccent...)' }),
      buttons(button('Add these six ramps', () => {
        if (!A.name) return S.log('Give them a name first (the area’s).', 'warn');
        const taken = A.fam.filter((f) => RAMP[`${A.name}${f.role}`]).map((f) => `${A.name}${f.role}`);
        if (taken.length) return S.log(`There are ramps called ${taken.join(', ')} already: another name, or edit those.`, 'warn');
        for (const f of A.fam) this.setRamp(S, `${A.name}${f.role}`, f.ramp, `${A.name}: ${f.role}`);
        this.sel = `${A.name}main`;
        S.log(`Added ${A.name}'s six ramps: save the colours to keep them.`, 'ok');
        S.refreshPanel();
      })),
    ], { open: false, id: 'palette-area' });
  },
  // A ramp changed: every piece painted with it is painted again.
  repaint(S) {
    forgetPieces('rp:');
    forgetPieces('art:');
    S.plugins.find((p) => p.id === 'room')?.thumbs?.clear();
    const art = S.plugins.find((p) => p.id === 'art');
    if (art) art.pc = null;
    S.redraw();
  },
  setRamp(S, name, colours, label) {
    const before = RAMP[name] ? [...RAMP[name]] : null;
    const after = [...colours];
    const apply = (c) => {
      if (c) RAMP[name] = [...c];
      else delete RAMP[name];
      const i = PALETTES.indexOf(name);
      if (c && i < 0) PALETTES.push(name);
      if (!c && i >= 0) PALETTES.splice(i, 1);
      this.touched.add(name);
      this.dirty = true;
      this.repaint(S);
      if (S.open === 'palette') S.refreshPanel();
    };
    S.history.record({ label, merge: `ramp:${name}:${label}`, do: () => apply(after), undo: () => apply(before) });
    apply(after);
  },
  async save(S) {
    const edits = Object.fromEntries([...this.touched].filter((k) => RAMP[k]).map((k) => [k, RAMP[k]]));
    const file = `// Colour ramps edited or added in Tengu Studio's colour editor (docs/studio.md, "Colours"), by name: five\n// colours from lit to deep (the deepest is the material's own soft ink). Laid over the game's own ramps\n// (render/roompieces/paint.js RAMP). The studio writes this file (never by hand).\n\nexport const PALETTE_EDITS = {\n${Object.entries(edits).map(([k, v]) => `  ${/^[A-Za-z_$][\w$]*$/.test(k) ? k : JSON.stringify(k)}: ${lit(v)},`).join('\n')}\n};\n`;
    const r = await S.api.save('src/data/pieces/colours/palettes.js', file);
    if (!r.ok) return S.log(`Couldn't save the colours: ${r.why}`, 'err');
    Object.assign(PALETTE_EDITS, edits);
    this.dirty = false;
    S.log(`Saved the colours (${Object.keys(edits).length} ramps edited or added).`, 'ok');
    S.refreshPanel();
  },
  // A few pieces painted with the picked ramp (each in its own first colour setting), side by side.
  preview(name) {
    const W = 300;
    const H = 96;
    const c = h('canvas', { width: W * 2, height: H * 2, class: 'timeline', style: { width: `${W}px`, height: `${H}px` } });
    const g = c.getContext('2d');
    g.setTransform(2, 0, 0, 2, 0, 0);
    g.fillStyle = '#2a2036';
    g.fillRect(0, 0, W, H);
    const picks = Object.values(PIECE_KINDS).filter((d) => Object.values(d.params ?? {}).some((p) => p.type === 'ramp')).filter((d) => ['cushion', 'lantern', 'cup', 'shelf', 'curtain', 'clay_pot', 'logbooks', 'peg'].includes(d.id)).slice(0, 5);
    let x = 10;
    for (const d of picks) {
      const key = Object.entries(d.params).find(([, p]) => p.type === 'ramp')[0];
      const it = { piece: d.id, p: { [key]: name } };
      const pc = itemPiece(it);
      if (!pc) continue;
      const [a, b, cc, dd] = pc.box;
      const k = Math.min(1.6, 50 / Math.max(1, cc - a), 72 / Math.max(1, dd - b));
      g.save();
      g.translate(x + ((cc - a) * k) / 2 - ((a + cc) / 2) * k, 84 - dd * k);
      g.scale(k, k);
      try {
        drawPiece(g, pc, 'line');
        drawPiece(g, pc, 'fill');
      } catch {
        // (a piece that can't be drawn here)
      }
      g.restore();
      x += Math.max(40, (cc - a) * k) + 12;
    }
    return c;
  },
  panel(S, el) {
    const name = RAMP[this.sel] ? this.sel : PALETTES[0];
    this.sel = name;
    const R = RAMP[name];
    const sw = (cols) => h('span', { class: 'swatch' }, cols.map((c) => h('i', { style: { background: c } })));
    // the picked ramp
    const inputs = R.map((c, i) => {
      const inp = h('input', { type: 'color', value: c });
      inp.addEventListener('input', () => {
        const next = [...RAMP[name]];
        next[i] = inp.value;
        this.setRamp(S, name, next, `${name}: ${STEPS[i]}`);
      });
      return h('div', { class: 'row' }, h('span', { class: 'lab' }, STEPS[i]), inp, h('span', { class: 'dim mono' }, c));
    });
    const L = R.map(luma);
    const flat = L.slice(1).map((v, i) => L[i] - v).map((d, i) => (d < 0.035 ? `${STEPS[i]} and ${STEPS[i + 1]} are too alike (or the wrong way round)` : null)).filter(Boolean);
    const base = h('input', { type: 'color', value: R[2] });
    el.append(section(`Ramp: ${name}${this.touched.has(name) ? ' (edited)' : ''}`, [
      sw(R),
      ...inputs,
      flat.length ? note(flat.join('; '), 'warn') : note('Each step reads darker than the last.', 'ok'),
      h('div', { class: 'row' }, h('span', { class: 'lab' }, 'Make it from one colour'), base, button('Make', () => this.setRamp(S, name, rampFrom(base.value), `${name} from one colour`), { kind: 'tiny' })),
      this.preview(name),
      buttons(button('Save the colours', () => this.save(S), { kind: 'main' })),
      this.dirty ? note('Not saved yet. Every piece painted with this ramp, everywhere, takes it.', 'warn') : null,
    ].filter(Boolean), { id: 'palette-picked' }));
    // every ramp
    el.append(section(`Every ramp (${PALETTES.length})`, PALETTES.map((n) => h('div', { class: 'row shape' + (n === name ? ' on' : ''), onClick: () => ((this.sel = n), S.refreshPanel()) }, h('span', { class: 'lab' }, `${n}${this.touched.has(n) ? ' ·' : ''}`), sw(RAMP[n]))), { id: 'palette-all' }));
    el.append(this.areaSection(S));
    // a new ramp
    const nb = h('input', { type: 'color', value: this.newBase });
    nb.addEventListener('input', () => (this.newBase = nb.value));
    el.append(section('A new ramp', [
      text('Its name', { get: () => this.newName, set: (v) => (this.newName = v.trim().toLowerCase().replace(/[^a-z0-9]+/g, '')), placeholder: 'e.g. teal' }),
      h('div', { class: 'row' }, h('span', { class: 'lab' }, 'Its colour'), nb),
      buttons(button('Add it', () => {
        const n = this.newName;
        if (!n || RAMP[n]) return S.log(n ? `There's a ramp called ${n} already.` : 'Give it a name.', 'warn');
        this.setRamp(S, n, rampFrom(this.newBase), `New ramp ${n}`);
        this.sel = n;
        this.newName = '';
        S.refreshPanel();
      })),
    ], { open: false, id: 'palette-new' }));
  },
};
