// Art: paint pieces in the studio, the way the game paints its own (render/roompieces/made.js). Draw soft blobs,
// ellipses and brush lines; each is painted with its material (one light for the whole piece, a shade side, a rim
// of light, a gloss, texture, soft own-colour ink on the silhouette). Halves can mirror each other, details can be
// clipped inside a shape, a reference picture can be traced (drop or paste one), and the piece is shown at the
// game's own size as you go. Saved as data (data/pieces/<id>.js): the Room tool places it like any piece (with its
// colour variations), and the game draws it from a cached picture, costing nothing a frame.
import { MADE } from '../../../src/data/pieces/index.js';
import { ROOMS } from '../../../src/data/rooms/index.js';
import { PIECE_KINDS, PIECE_CATS, paramsOf } from '../../../src/render/roompieces/index.js';
import { madePiece, outlineOf, copiesOf, boundsOf, madeBox, lightDir } from '../../../src/render/roompieces/made.js';
import { PALETTES, ramp } from '../../../src/render/roompieces/paint.js';
import { piece, drawPiece, forgetPieces, poly } from '../../../src/render/bossart/kit.js';
import { block } from '../core/jsfile.js';
import { section, slider, toggle, picker, button, buttons, note, facts, text, h } from '../core/ui.js';
import { plantPiece, rockPiece, skyPiece, propPiece, propParams, nudge, breed, backdropPiece, PLANTS, ROCKS, SKIES, FAMILIES, SKY_MOODS, BACKDROPS as DISTANT } from '../core/grow.js';
import { readability, pictureOf } from '../core/readable.js';
import { rngOf } from '../core/gen.js';

// The generators (core/grow.js), by family: each kind's name.
const GEN = {
  plants: { label: 'Plants', kinds: PLANTS },
  rocks: { label: 'Rocks', kinds: ROCKS },
  skies: { label: 'Skies', kinds: SKIES },
  backdrops: { label: 'Backdrops', kinds: DISTANT },
  props: { label: 'Props', kinds: FAMILIES },
};
const READ_MIN = 55;

const copy = (v) => structuredClone(v);
const RESTS = ['floor', 'shelf', 'wall', 'hang', 'ceiling', 'free'];
const LAYERS = ['back', 'mid', 'front'];
const TEXTURES = ['none', 'grain', 'speckle', 'weave', 'stripes', 'bricks', 'blocks', 'tiles', 'scales', 'leaves', 'folds'];
const BACKDROPS = { dusk: ['#241a30', '#2a1f38'], day: ['#e9dfcf', '#e2d6c3'], night: ['#121022', '#16132a'], plain: ['#6e6478', '#6e6478'] };
const hitCtx = (() => {
  try {
    return (typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(4, 4) : document.createElement('canvas')).getContext('2d');
  } catch {
    return null;
  }
})();

// Starting points for a new piece (each a real little piece, painted the studio's way).
const TEMPLATES = {
  blank: { name: 'New piece', rests: 'floor', layer: 'mid', main: 'walnut', light: -110, contact: { w: 30, a: 0.3 }, shapes: [] },
  pot: {
    name: 'Clay pot',
    rests: 'shelf',
    layer: 'mid',
    main: 'rose',
    accent: 'cream',
    light: -115,
    contact: { w: 30, a: 0.32 },
    shapes: [
      { id: 's1', name: 'Belly', type: 'path', pts: [[0, 0], [-7.5, 0], [-9.5, -1.5], [-13.5, -7], [-15.5, -14.5], [-13.5, -21.5], [-9, -25.5], [-7, -27.5], [0, -28]], sharp: [1], mirror: true, ramp: 'main', tone: 1, shade: 0.65, rim: 0.4, gloss: 0.3, texture: 'speckle', seed: 3 },
      { id: 's2', name: 'Band', type: 'path', pts: [[-16, -17], [0, -14.8], [16, -17], [16, -13.6], [0, -11.4], [-16, -13.6]], ramp: 'accent', tone: 1.1, shade: 0.55, outline: false, rim: 0.2, clip: 's1' },
      { id: 's3', name: 'Lip', type: 'ellipse', e: { cx: 0, cy: -28.2, rx: 8.8, ry: 2.5 }, ramp: 'main', tone: 0.7, shade: 0.4, rim: 0.4, cast: 0.5 },
      { id: 's4', name: 'Mouth', type: 'ellipse', e: { cx: 0, cy: -28.3, rx: 6.4, ry: 1.6 }, ramp: 'main', tone: 3.6, shade: 0, outline: false, clip: 's3' },
    ],
  },
  crate: {
    name: 'Wooden crate',
    rests: 'floor',
    layer: 'mid',
    main: 'oak',
    light: -110,
    contact: { w: 44, a: 0.34 },
    shapes: [
      { id: 's1', name: 'Box', type: 'path', soft: false, pts: [[-20, 0], [-20, -30], [20, -30], [20, 0]], ramp: 'main', tone: 1.2, shade: 0.55, rim: 0.3, texture: 'grain', seed: 5 },
      { id: 's2', name: 'Plank seams', type: 'line', pts: [[-20, -10], [20, -10]], ramp: 'main', tone: 3.4, w: 0.9, clip: 's1' },
      { id: 's3', name: 'Plank seams 2', type: 'line', pts: [[-20, -20], [20, -20]], ramp: 'main', tone: 3.4, w: 0.9, clip: 's1' },
      { id: 's4', name: 'Corner batten', type: 'path', soft: false, pts: [[14, 0], [14, -30], [20, -30], [20, 0]], mirror: true, ramp: 'main', tone: 0.9, shade: 0.4, rim: 0.3, texture: 'grain', seed: 9, cast: 0.45 },
    ],
  },
  lamp: {
    name: 'Hanging lamp',
    rests: 'hang',
    layer: 'mid',
    main: 'brass',
    accent: 'wax',
    light: -100,
    glow: [{ x: 0, y: 22, r: 74, c: '#ffc878', k: 0.38, flicker: 0.2 }],
    shapes: [
      { id: 's1', name: 'Chain', type: 'line', pts: [[0, 0], [0, 9]], ramp: 'main', tone: 2.6, w: 1.2 },
      { id: 's2', name: 'Glass', type: 'path', pts: [[0, 12], [-7, 14], [-9.5, 21], [-8, 28], [0, 30]], mirror: true, ramp: 'accent', tone: 0.15, shade: 0.3, gloss: 0.45, rim: 0.25 },
      { id: 's6', name: 'Glow', type: 'ellipse', e: { cx: 0, cy: 21.5, rx: 7.5, ry: 8 }, ramp: 'brass', tone: 0, flat: true, shade: 0, outline: false, alpha: 0.75, blur: 2.2, clip: 's2' },
      { id: 's7', name: 'Frame bar', type: 'line', pts: [[-4.5, 13.6], [-5.2, 21], [-4.6, 28.8]], mirror: true, ramp: 'main', tone: 2.4, w: 1.1, clip: 's2' },
      { id: 's3', name: 'Cap', type: 'path', pts: [[0, 8], [-4, 9], [-8.5, 13], [0, 14]], mirror: true, ramp: 'main', tone: 1, shade: 0.6, rim: 0.5, gloss: 0.3 },
      { id: 's4', name: 'Base', type: 'ellipse', e: { cx: 0, cy: 30, rx: 6, ry: 2 }, ramp: 'main', tone: 1.4, shade: 0.5, rim: 0.3 },
      { id: 's5', name: 'Flame', type: 'path', pts: [[0, 16.5], [-2.2, 21.5], [0, 25], [2.2, 21.5]], color: '#fffbe6', shade: 0, outline: false, gloss: 0.5 },
    ],
  },
};
const TEMPLATE_NAMES = { blank: 'Blank', pot: 'Clay pot', crate: 'Wooden crate', lamp: 'Hanging lamp' };

const idFrom = (name) => (name.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '') || 'piece').slice(0, 32);
// Distance from (x, y) to the segment a-b.
function segDist(x, y, [ax, ay], [bx, by]) {
  const dx = bx - ax;
  const dy = by - ay;
  const l = dx * dx + dy * dy || 1;
  const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / l));
  return Math.hypot(x - ax - t * dx, y - ay - t * dy);
}

export default {
  id: 'art',
  name: 'Art',
  icon: '✎',
  group: 'make',
  order: 10,
  hint: 'paint pieces the way the game paints its own: shapes, materials, light; saved for the Room tool',
  init(S) {
    this.data = null;
    this.pieceId = null; // the saved piece being edited (null: new, not saved yet)
    this.sel = null; // a shape's id
    this.pt = null; // a picked point of it
    this.tool = 'pick';
    this.draft = null; // a shape being drawn: { type, pts }
    this.drag = null;
    this.hover = null;
    this.dirty = false;
    this.ver = 0;
    this.pc = null;
    this.ref = null; // { img, x, y, s, a, over }
    this.sym = S.store.get('art:sym', true);
    this.backdrop = S.store.get('art:backdrop', 'dusk');
    this.grid = S.store.get('art:grid', false);
    this.lastDown = 0;
    this.stage = {
      owner: this,
      zoomMax: 10,
      draw: (S2, ctx) => this.drawStage(S2, ctx),
      bounds: () => {
        const [a, b, c, d] = this.box();
        const pad = Math.max(10, Math.max(c - a, d - b) * 0.3);
        return { x: a - pad, y: b - pad, w: c - a + pad * 2, h: d - b + pad * 2 };
      },
    };
    window.addEventListener('beforeunload', (e) => {
      if (this.dirty) {
        e.preventDefault();
        e.returnValue = '';
      }
    });
    // a reference picture to trace: dropped on the view, or pasted
    const take = (file) => {
      if (!file || !file.type?.startsWith('image/')) return false;
      const img = new Image();
      img.onload = () => {
        const [a, b, c, d] = this.box();
        const s = Math.max(0.02, ((d - b) * 1.15) / img.height);
        this.ref = { img, s, a: 0.45, over: false, x: (a + c) / 2 - (img.width * s) / 2, y: d - img.height * s };
        S.log(`Reference picture: ${file.name || 'pasted'} (${img.width}×${img.height}); trace over it.`, 'ok');
        S.refreshPanel();
        S.redraw();
      };
      img.src = URL.createObjectURL(file);
      return true;
    };
    S.canvas.addEventListener('dragover', (e) => S.open === 'art' && e.preventDefault());
    S.canvas.addEventListener('drop', (e) => {
      if (S.open !== 'art') return;
      e.preventDefault();
      take(e.dataTransfer?.files?.[0]);
    });
    window.addEventListener('paste', (e) => {
      if (S.open !== 'art') return;
      for (const it of e.clipboardData?.items ?? []) if (it.type.startsWith('image/') && take(it.getAsFile())) return e.preventDefault();
    });
  },
  // ---------- opening and closing: the bench takes over the view ----------
  onOpen(S) {
    this.view0 = { ...S.view };
    if (!this.data) this.load(S, S.store.get('art:last', null));
    S.stage = this.stage;
    S.fit();
    S.redraw();
  },
  onClose(S) {
    if (S.stage === this.stage) S.stage = null;
    if (this.view0) Object.assign(S.view, this.view0);
    S.keepInside();
    S.emit('view');
    S.redraw();
  },
  // Opens a saved piece to edit, or a fresh one from a template.
  load(S, id, template = 'blank') {
    if (id && MADE[id]) {
      this.data = copy(MADE[id]);
      delete this.data.id;
      this.pieceId = id;
      S.store.set('art:last', id);
    } else {
      this.data = copy(TEMPLATES[template] ?? TEMPLATES.blank);
      this.pieceId = null;
    }
    this.sel = null;
    this.pt = null;
    this.draft = null;
    this.dirty = false;
    S.history.clear();
    this.changed(S);
  },
  // ---------- the piece ----------
  changed(S) {
    this.pc = null;
    S.redraw();
  },
  box() {
    return this.data ? madeBox(this.data) : [-30, -40, 30, 4];
  },
  // The piece as the game would paint it now (a fresh cached picture after every change).
  pieceNow() {
    if (!this.pc) {
      forgetPieces('art:');
      const def = madePiece({ ...this.data, id: 'art' });
      const p = paramsOf(def, {});
      this.pc = piece(`art:${++this.ver}`, def.box(p), (P) => def.build(P, p), { out: def.ink(p), lw: def.lw });
    }
    return this.pc;
  },
  shape(id = this.sel) {
    return this.data?.shapes.find((s) => s.id === id) ?? null;
  },
  // One undoable change: `fn(data)` changes the piece.
  edit(S, label, fn, merge) {
    const before = copy(this.data);
    fn(this.data);
    const after = copy(this.data);
    if (JSON.stringify(before) === JSON.stringify(after)) return;
    const apply = (state) => {
      this.data = copy(state);
      if (this.sel && !this.shape()) this.sel = null;
      this.dirty = true;
      this.changed(S);
      if (S.open === 'art') S.refreshPanel();
    };
    S.history.record({ label, merge, do: () => apply(after), undo: () => apply(before) });
    this.dirty = true;
    this.changed(S);
  },
  setShape(S, patch, label, merge) {
    const id = this.sel;
    this.edit(S, label, (d) => {
      const s = d.shapes.find((q) => q.id === id);
      for (const [k, v] of Object.entries(patch)) {
        if (v === undefined) delete s[k];
        else s[k] = v;
      }
    }, merge ? `${id}:${merge}` : undefined);
  },
  setPiece(S, patch, label, merge) {
    this.edit(S, label, (d) => {
      for (const [k, v] of Object.entries(patch)) {
        if (v === undefined) delete d[k];
        else d[k] = v;
      }
    }, merge ? `piece:${merge}` : undefined);
  },
  nextId() {
    let n = 1;
    const ids = new Set(this.data.shapes.map((s) => s.id));
    while (ids.has(`s${n}`)) n++;
    return `s${n}`;
  },
  addShape(S, s) {
    const id = this.nextId();
    const n = this.data.shapes.filter((q) => q.type === s.type).length + 1;
    const name = { path: 'Blob', line: 'Line', ellipse: 'Ellipse' }[s.type];
    this.edit(S, `Drew a ${name.toLowerCase()}`, (d) => d.shapes.push({ id, name: `${name} ${n}`, ...s }));
    this.sel = id;
    this.pt = null;
    S.refreshPanel();
  },
  removeShape(S) {
    const s = this.shape();
    if (!s) return;
    if (this.pt != null && s.pts && s.pts.length > (s.type === 'line' ? 2 : 3)) {
      const i = this.pt;
      this.edit(S, 'Deleted a point', (d) => {
        const q = d.shapes.find((o) => o.id === s.id);
        q.pts.splice(i, 1);
        if (q.sharp) q.sharp = q.sharp.filter((k) => k !== i).map((k) => (k > i ? k - 1 : k));
        if (!q.sharp?.length) delete q.sharp;
      });
      this.pt = null;
      return;
    }
    this.edit(S, `Deleted ${s.name}`, (d) => {
      d.shapes = d.shapes.filter((q) => q.id !== s.id);
      for (const q of d.shapes) if (q.clip === s.id) delete q.clip;
    });
    this.sel = null;
    this.pt = null;
    S.refreshPanel();
  },
  duplicateShape(S) {
    const s = this.shape();
    if (!s) return;
    const c = copy(s);
    c.id = this.nextId();
    c.name = `${s.name} copy`;
    if (c.pts) c.pts = c.pts.map(([x, y]) => [x + 4, y + 4]);
    if (c.e) c.e = { ...c.e, cx: c.e.cx + 4, cy: c.e.cy + 4 };
    const i = this.data.shapes.indexOf(s);
    this.edit(S, `Copied ${s.name}`, (d) => d.shapes.splice(i + 1, 0, c));
    this.sel = c.id;
    S.refreshPanel();
  },
  reorder(S, dir) {
    const s = this.shape();
    if (!s) return;
    const id = s.id;
    this.edit(S, dir > 0 ? 'Forward' : 'Back', (d) => {
      const i = d.shapes.findIndex((q) => q.id === id);
      const j = Math.max(0, Math.min(d.shapes.length - 1, i + dir));
      const [q] = d.shapes.splice(i, 1);
      d.shapes.splice(j, 0, q);
    });
    S.refreshPanel();
  },
  nudge(S, dx, dy) {
    const s = this.shape();
    if (!s) return;
    const id = s.id;
    const i = this.pt;
    this.edit(S, 'Nudged', (d) => {
      const q = d.shapes.find((o) => o.id === id);
      if (q.e && i == null) Object.assign(q.e, { cx: q.e.cx + dx, cy: q.e.cy + dy });
      else if (q.pts && i != null) q.pts[i] = [q.pts[i][0] + dx, q.pts[i][1] + dy];
      else if (q.pts) q.pts = q.pts.map(([x, y]) => [x + dx, y + dy]);
    }, `nudge:${id}:${i}`);
  },
  // The list of made pieces (data/pieces/index.js).
  indexFile() {
    const list = Object.keys(MADE).sort();
    return `// Every piece painted in Tengu Studio's art editor (docs/studio.md, "Art"), by id: its shapes and how each is\n// painted (render/roompieces/made.js paints them; the Room tool places them like any piece). The studio writes\n// these files (never by hand).\n${list.map((k) => `import ${k} from './${k}.js';`).join('\n')}${list.length ? '\n' : ''}\nexport const MADE = {${list.length ? ` ${list.join(', ')} ` : ''}};\n`;
  },
  // Deletes a saved piece: refused while a room still uses it (it says where).
  async deletePiece(S) {
    const id = this.pieceId;
    if (!id) return;
    const used = Object.entries(ROOMS).filter(([, sh]) => ['back', 'mid', 'front'].some((L) => sh.layers[L].some((it) => it.piece === id))).map(([m]) => m);
    if (used.length) return S.log(`"${MADE[id]?.name ?? id}" is still in ${used.join(', ')}: take it out of the room first.`, 'warn');
    const r = await S.api.remove(`src/data/pieces/${id}.js`);
    if (!r.ok) return S.log(`Couldn't delete the piece: ${r.why}`, 'err');
    const was = MADE[id];
    delete MADE[id];
    const r2 = await S.api.save('src/data/pieces/index.js', this.indexFile());
    if (!r2.ok) {
      MADE[id] = was;
      return S.log(`Deleted the file, but not from the list: ${r2.why}`, 'err');
    }
    delete PIECE_KINDS[id];
    S.plugins.find((p) => p.id === 'room')?.thumbs?.delete(id);
    S.log(`Deleted the piece "${was?.name ?? id}".`, 'ok');
    this.sure = false;
    this.load(S, null);
    S.fit();
    S.refreshPanel();
  },
  async save(S) {
    const d = this.data;
    if (!d?.shapes.length) return S.log('Nothing to save yet: draw a shape or two.', 'warn');
    const name = String(d.name ?? '').trim() || 'New piece';
    let id = this.pieceId;
    if (!id) {
      const base = idFrom(name);
      id = base;
      for (let n = 2; PIECE_KINDS[id] || MADE[id]; n++) id = `${base}${n}`;
    }
    const out = { id, ...copy(d), name };
    const file = `// ${name}: a piece painted in Tengu Studio's art editor (docs/studio.md, "Art"), painted by\n// render/roompieces/made.js. The studio writes this file (never by hand).\nexport default ${block(out, '  ')};\n`;
    const r = await S.api.save(`src/data/pieces/${id}.js`, file);
    if (!r.ok) return S.log(`Couldn't save the piece: ${r.why}`, 'err');
    MADE[id] = out;
    const r2 = await S.api.save('src/data/pieces/index.js', this.indexFile());
    if (!r2.ok) return S.log(`Saved the piece, but not the list of pieces: ${r2.why}`, 'err');
    // (the game's pieces know it at once: rooms that use it paint it again, the Room tool's library shows it)
    PIECE_KINDS[id] = madePiece(out);
    if (!PIECE_CATS.includes(PIECE_KINDS[id].cat)) PIECE_CATS.push(PIECE_KINDS[id].cat);
    forgetPieces(`rp:${id}:`);
    S.plugins.find((p) => p.id === 'room')?.thumbs?.delete(id);
    this.pieceId = id;
    this.dirty = false;
    S.store.set('art:last', id);
    S.log(`Saved the piece "${name}" (${d.shapes.length} shapes, ${r.bytes} bytes): it's in the Room tool's library (${PIECE_KINDS[id].cat}).`, 'ok');
    S.refreshPanel();
  },
  // ---------- picking on the bench ----------
  hitShape(x, y) {
    const t = this.tol;
    for (let i = this.data.shapes.length - 1; i >= 0; i--) {
      const s = this.data.shapes[i];
      if (s.hidden) continue;
      const copies = copiesOf(s);
      for (let c = 0; c < copies.length; c++) {
        const pts = copies[c];
        if (s.type === 'line') {
          for (let k = 1; k < pts.length; k++) if (segDist(x, y, pts[k - 1], pts[k]) < Math.max(t, (s.w ?? 1) / 2 + t / 2)) return { id: s.id, mirror: c === 1 };
        } else if (pts.length >= 3 && hitCtx?.isPointInPath(poly(pts), x, y)) return { id: s.id, mirror: c === 1 };
      }
    }
    return null;
  },
  // The picked shape's handle under the pointer: a point (`i`), or an ellipse's middle, width or height.
  hitHandle(x, y) {
    const s = this.shape();
    if (!s) return null;
    const t = this.tol * 1.3;
    if (s.e) {
      const { cx, cy, rx, ry } = s.e;
      if (Math.hypot(x - cx - rx, y - cy) < t) return { part: 'rx' };
      if (Math.hypot(x - cx, y - cy - ry) < t) return { part: 'ry' };
      if (Math.hypot(x - cx, y - cy) < t) return { part: 'c' };
      return null;
    }
    for (let i = (s.pts ?? []).length - 1; i >= 0; i--) if (Math.hypot(x - s.pts[i][0], y - s.pts[i][1]) < t) return { part: 'pt', i };
    return null;
  },
  // ---------- the pointer ----------
  onPointer(S, e) {
    if (S.mode !== 'edit' || !this.data) return false;
    this.tol = 7 / S.k();
    const snap = (v) => (e.shift ? Math.round(v / 2) * 2 : Math.round(v * 2) / 2);
    if (e.type === 'move') {
      this.at = { x: e.x, y: e.y };
      const d = this.drag;
      if (d) {
        const dx = (d.mirror ? -1 : 1) * (e.x - d.x);
        const dy = e.y - d.y;
        if (!d.moved && Math.hypot(e.x - d.x, dy) * S.k() < 3) return true;
        d.moved = true;
        const s = this.data.shapes.find((q) => q.id === d.id);
        const o = d.orig;
        if (d.part === 'pt') s.pts[d.i] = [snap(o.pts[d.i][0] + dx), snap(o.pts[d.i][1] + dy)];
        else if (d.part === 'rx') s.e.rx = Math.max(0.5, snap(o.e.rx + dx));
        else if (d.part === 'ry') s.e.ry = Math.max(0.5, snap(o.e.ry + dy));
        else if (d.part === 'box') {
          // (an ellipse being drawn: corner to corner, Shift a circle)
          const w = (e.x - d.x) / 2;
          const hh = e.shift ? Math.sign(e.y - d.y || 1) * Math.abs(w) : (e.y - d.y) / 2;
          Object.assign(s.e, { cx: snap(d.x + w), cy: snap(d.y + hh), rx: Math.max(0.5, Math.abs(snap(w))), ry: Math.max(0.5, Math.abs(snap(hh))) });
        } else if (s.e) Object.assign(s.e, { cx: snap(o.e.cx + dx), cy: snap(o.e.cy + dy) });
        else s.pts = o.pts.map(([x, y]) => [snap(x + dx), snap(y + dy)]);
        this.changed(S);
        return true;
      }
      const hv = this.tool === 'pick' ? this.hitShape(e.x, e.y)?.id ?? null : null;
      if (hv !== this.hover) this.hover = hv;
      S.redraw();
      return true;
    }
    if (e.type === 'down' && e.button === 0) {
      const now = performance.now();
      // (a double-click: twice quickly in the same spot, not two quick clicks in different places)
      const last = this.lastDown;
      const dbl = last && now - last.t < 330 && Math.hypot(e.x - last.x, e.y - last.y) * S.k() < 8;
      this.lastDown = { t: now, x: e.x, y: e.y };
      const x = snap(e.x);
      const y = snap(e.y);
      // drawing a blob or a line: a point each click; back on the first point, Enter or a double-click finishes it
      if (this.tool === 'blob' || this.tool === 'line') {
        const type = this.tool === 'blob' ? 'path' : 'line';
        if (!this.draft) this.draft = { type, pts: [] };
        const pts = this.draft.pts;
        const ax = this.sym && Math.abs(x) < this.tol * 1.2 ? 0 : x;
        const closing = type === 'path' && pts.length >= 3 && Math.hypot(e.x - pts[0][0], e.y - pts[0][1]) < this.tol * 1.3;
        if (closing || (dbl && pts.length >= (type === 'line' ? 2 : 3))) this.finishDraft(S);
        else pts.push([ax, y]);
        S.redraw();
        return true;
      }
      if (this.tool === 'ellipse') {
        // (drawn by dragging: one undo step for the whole ellipse, when it's let go)
        const before = copy(this.data);
        const id = this.nextId();
        const n = this.data.shapes.filter((q) => q.type === 'ellipse').length + 1;
        const s = { id, name: `Ellipse ${n}`, type: 'ellipse', e: { cx: x, cy: y, rx: 0.5, ry: 0.5, a: 0 }, ramp: 'main', tone: 1, shade: 0.6, rim: 0.35, gloss: 0.2 };
        this.data.shapes.push(s);
        this.sel = id;
        this.pt = null;
        this.drag = { id, part: 'box', x, y, orig: copy(s), before, moved: false, created: true };
        this.changed(S);
        return true;
      }
      // picking: a handle of what's picked, a shape, or nothing
      const hd = this.hitHandle(e.x, e.y);
      const s = this.shape();
      if (hd && s) {
        if (hd.part === 'pt' && dbl) {
          const i = hd.i;
          const sharp = new Set(s.sharp ?? []);
          if (sharp.has(i)) sharp.delete(i);
          else sharp.add(i);
          this.setShape(S, { sharp: sharp.size ? [...sharp].sort((p, q) => p - q) : undefined }, sharp.has(i) ? 'A sharp corner' : 'A soft point');
          this.pt = i;
          S.refreshPanel();
          return true;
        }
        if (hd.part === 'pt' && e.alt && s.pts.length > (s.type === 'line' ? 2 : 3)) {
          this.pt = hd.i;
          this.removeShape(S);
          return true;
        }
        this.pt = hd.part === 'pt' ? hd.i : null;
        this.drag = { id: s.id, part: hd.part, i: hd.i, x: e.x, y: e.y, orig: copy(s), before: copy(this.data), moved: false };
        S.refreshPanel();
        return true;
      }
      // a double-click on the picked shape's edge: a new point there
      if (dbl && s?.pts) {
        const n = s.pts.length;
        let best = null;
        for (let i = 0; i < (s.type === 'line' ? n - 1 : n); i++) {
          const dd = segDist(e.x, e.y, s.pts[i], s.pts[(i + 1) % n]);
          if (dd < this.tol * 2 && (!best || dd < best.d)) best = { i, d: dd };
        }
        if (best) {
          const at = best.i + 1;
          this.edit(S, 'Added a point', (d2) => {
            const q = d2.shapes.find((o) => o.id === s.id);
            q.pts.splice(at, 0, [x, y]);
            if (q.sharp) q.sharp = q.sharp.map((k) => (k >= at ? k + 1 : k));
          });
          this.pt = at;
          S.refreshPanel();
          return true;
        }
      }
      const hit = this.hitShape(e.x, e.y);
      this.sel = hit?.id ?? null;
      this.pt = null;
      if (hit) {
        // (Ctrl: a copy, dragged off)
        if (e.ctrl) this.duplicateShape(S);
        const q = this.shape();
        this.drag = { id: q.id, part: 'body', x: e.x, y: e.y, mirror: hit.mirror, orig: copy(q), before: copy(this.data), moved: false };
      }
      S.refreshPanel();
      S.redraw();
      return true;
    }
    if (e.type === 'up' && this.drag) {
      const d = this.drag;
      this.drag = null;
      if (d.created) {
        // (an ellipse drawn with no drag at all: a sensible size; off the middle with symmetry on: mirrored)
        const s = this.shape();
        if (s && !d.moved) Object.assign(s.e, { rx: 8, ry: 6 });
        if (s && this.sym && Math.abs(s.e.cx) > s.e.rx * 0.6) s.mirror = true;
        const after = copy(this.data);
        const before = d.before;
        const apply = (state) => {
          this.data = copy(state);
          if (this.sel && !this.shape()) this.sel = null;
          this.dirty = true;
          this.changed(S);
          if (S.open === 'art') S.refreshPanel();
        };
        S.history.record({ label: 'Drew an ellipse', do: () => apply(after), undo: () => apply(before) });
        this.dirty = true;
        this.tool = 'pick';
        this.changed(S);
        S.refreshPanel();
        return true;
      }
      if (d.moved) {
        const after = copy(this.data);
        const before = d.before;
        const apply = (state) => {
          this.data = copy(state);
          this.dirty = true;
          this.changed(S);
          if (S.open === 'art') S.refreshPanel();
        };
        S.history.record({ label: d.part === 'pt' ? 'Moved a point' : d.part === 'body' ? 'Moved a shape' : 'Resized an ellipse', do: () => apply(after), undo: () => apply(before) });
        this.dirty = true;
        S.refreshPanel();
      }
      return true;
    }
    return false;
  },
  finishDraft(S) {
    const dr = this.draft;
    this.draft = null;
    if (!dr) return;
    if (dr.pts.length < (dr.type === 'line' ? 2 : 3)) return S.redraw();
    // (symmetry: a shape drawn on one side of the middle gets its mirror twin)
    const side = dr.pts.every(([x]) => x <= 0.5) || dr.pts.every(([x]) => x >= -0.5);
    const mirror = this.sym && side && dr.pts.some(([x]) => Math.abs(x) > 1) ? { mirror: true } : {};
    if (dr.type === 'line') this.addShape(S, { type: 'line', pts: dr.pts, ramp: 'main', tone: 3.2, w: 1.2, taper: true, ...mirror });
    else this.addShape(S, { type: 'path', pts: dr.pts, ramp: 'main', tone: 1, shade: 0.6, rim: 0.35, gloss: 0.15, ...mirror });
  },
  keys: [
    { key: 'Enter', label: 'Finish the shape being drawn (Art)', run: (S) => S.open === 'art' && S.plugins.find((p) => p.id === 'art').finishDraft(S) },
    { key: 'Escape', label: 'Stop drawing / let go (Art)', run: (S) => {
      const A = S.plugins.find((p) => p.id === 'art');
      if (S.open !== 'art') return;
      if (A.draft) A.draft = null;
      else if (A.pt != null) A.pt = null;
      else A.sel = null;
      S.refreshPanel();
      S.redraw();
    } },
    ...['Delete', 'Backspace'].map((key) => ({ key, label: 'Delete the picked shape or point (Art)', run: (S) => S.open === 'art' && S.plugins.find((p) => p.id === 'art').removeShape(S) })),
    { key: 'd', ctrl: true, label: 'Copy the picked shape (Art)', run: (S) => S.open === 'art' && S.plugins.find((p) => p.id === 'art').duplicateShape(S) },
    { key: 's', ctrl: true, label: 'Save the piece (Art)', run: (S) => S.open === 'art' && S.plugins.find((p) => p.id === 'art').save(S) },
    { key: ']', label: 'Shape forward (Art)', run: (S) => S.open === 'art' && S.plugins.find((p) => p.id === 'art').reorder(S, 1) },
    { key: '[', label: 'Shape back (Art)', run: (S) => S.open === 'art' && S.plugins.find((p) => p.id === 'art').reorder(S, -1) },
    { key: 'm', label: 'Mirror the picked shape (Art)', run: (S) => {
      const A = S.plugins.find((p) => p.id === 'art');
      if (S.open === 'art' && A.shape()) A.setShape(S, { mirror: !A.shape().mirror || undefined }, 'Mirrored');
    } },
    ...[['v', 'pick'], ['b', 'blob'], ['n', 'line'], ['e', 'ellipse']].map(([key, tool]) => ({ key, label: `Tool: ${tool} (Art)`, run: (S) => {
      const A = S.plugins.find((p) => p.id === 'art');
      if (S.open !== 'art') return;
      A.tool = tool;
      A.draft = null;
      S.refreshPanel();
      S.redraw();
    } })),
    ...[['ArrowLeft', -1, 0], ['ArrowRight', 1, 0], ['ArrowUp', 0, -1], ['ArrowDown', 0, 1]].flatMap(([key, dx, dy]) => [false, true].map((shift) => ({
      key,
      shift,
      label: `Nudge ${shift ? '5' : '0.5'} (Art)`,
      run: (S) => S.open === 'art' && S.plugins.find((p) => p.id === 'art').nudge(S, dx * (shift ? 5 : 0.5), dy * (shift ? 5 : 0.5)),
    }))),
  ],
  // ---------- the bench ----------
  drawStage(S, ctx) {
    const v = S.viewRect();
    const px = ctx.px;
    const [c1, c2] = BACKDROPS[this.backdrop] ?? BACKDROPS.dusk;
    ctx.fillStyle = c1;
    ctx.fillRect(v.x, v.y, v.w, v.h);
    if (c2 !== c1) {
      // (a soft check, so where the piece ends is clear)
      ctx.fillStyle = c2;
      const step = 16;
      for (let y = Math.floor(v.y / step) * step; y < v.y + v.h; y += step) for (let x = Math.floor(v.x / step) * step + (((y / step) % 2) + 2) % 2 * step; x < v.x + v.w; x += step * 2) ctx.fillRect(x, y, step, step);
    }
    if (this.grid) {
      ctx.strokeStyle = 'rgba(255,255,255,0.07)';
      ctx.lineWidth = px;
      ctx.beginPath();
      for (let x = Math.floor(v.x / 4) * 4; x < v.x + v.w; x += 4) (ctx.moveTo(x, v.y), ctx.lineTo(x, v.y + v.h));
      for (let y = Math.floor(v.y / 4) * 4; y < v.y + v.h; y += 4) (ctx.moveTo(v.x, y), ctx.lineTo(v.x + v.w, y));
      ctx.stroke();
    }
    // where it rests: the floor (or shelf) line under it, the hook over a hanging thing
    const rests = this.data?.rests ?? 'floor';
    ctx.strokeStyle = 'rgba(255,217,138,0.35)';
    ctx.lineWidth = 1.5 * px;
    ctx.beginPath();
    if (rests === 'floor' || rests === 'shelf') (ctx.moveTo(v.x, 0), ctx.lineTo(v.x + v.w, 0));
    else (ctx.moveTo(-12, 0), ctx.lineTo(12, 0));
    ctx.stroke();
    const ref = this.ref;
    if (ref && !ref.over) this.drawRef(ctx);
    if (this.data) {
      const pc = this.pieceNow();
      drawPiece(ctx, pc, 'line');
      drawPiece(ctx, pc, 'fill');
    }
    if (ref?.over) this.drawRef(ctx);
  },
  drawRef(ctx) {
    const r = this.ref;
    ctx.save();
    ctx.globalAlpha = r.a;
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(r.img, r.x, r.y, r.img.width * r.s, r.img.height * r.s);
    ctx.restore();
  },
  overlay(S, g) {
    if (S.open !== 'art' || S.mode !== 'edit' || !this.data) return;
    const px = g.px;
    const DARK = 'rgba(14,8,22,0.8)';
    const ink = (col, w, dash) => {
      g.save();
      g.setLineDash(dash ? dash.map((d) => d * px) : []);
      g.lineJoin = 'round';
      g.strokeStyle = DARK;
      g.lineWidth = (w + 2.2) * px;
      g.stroke();
      g.strokeStyle = col;
      g.lineWidth = w * px;
      g.stroke();
      g.restore();
    };
    const path = (pts, closed) => {
      g.beginPath();
      pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
      if (closed) g.closePath();
    };
    const handle = (x, y, col, on) => {
      g.fillStyle = DARK;
      g.fillRect(x - 5 * px, y - 5 * px, 10 * px, 10 * px);
      g.fillStyle = on ? '#ffffff' : col;
      g.fillRect(x - 3.5 * px, y - 3.5 * px, 7 * px, 7 * px);
    };
    // the middle (mirror line), the anchor, the box
    const [a, b, c, d] = this.box();
    if (this.sym || this.data.shapes.some((s) => s.mirror)) {
      g.beginPath();
      g.moveTo(0, b - 20);
      g.lineTo(0, d + 20);
      ink('rgba(184,176,240,0.6)', 1, [4, 4]);
    }
    g.beginPath();
    g.rect(a, b, c - a, d - b);
    ink('rgba(255,255,255,0.25)', 1, [3, 5]);
    g.beginPath();
    g.moveTo(-6, 0);
    g.lineTo(6, 0);
    g.moveTo(0, -6);
    g.lineTo(0, 6);
    ink('#ffd98a', 1.5);
    // where the light comes from
    const [lx, ly] = lightDir(this.data.light);
    const sx = (a + c) / 2 + lx * ((c - a) / 2 + 14);
    const sy = (b + d) / 2 + ly * ((d - b) / 2 + 14);
    g.beginPath();
    g.moveTo(sx, sy);
    g.lineTo(sx - lx * 10, sy - ly * 10);
    ink('#ffe9a8', 1.5);
    g.fillStyle = '#ffe9a8';
    g.beginPath();
    g.arc(sx, sy, 3.5 * px, 0, Math.PI * 2);
    g.fill();
    // the hovered shape, the picked one and its handles
    const hv = this.shape(this.hover);
    if (hv && hv.id !== this.sel) for (const pts of copiesOf(hv)) (path(pts, hv.type !== 'line'), ink('rgba(255,255,255,0.75)', 1, [3, 3]));
    const s = this.shape();
    if (s) {
      const copies = copiesOf(s);
      copies.forEach((pts, i) => (path(pts, s.type !== 'line'), ink(i ? 'rgba(255,217,138,0.5)' : '#ffd98a', 1.4, i ? [3, 3] : null)));
      if (s.e) {
        handle(s.e.cx, s.e.cy, '#ffd98a');
        handle(s.e.cx + s.e.rx, s.e.cy, '#8fc8ff');
        handle(s.e.cx, s.e.cy + s.e.ry, '#8fc8ff');
      } else if (s.pts) {
        path(s.pts, s.type !== 'line');
        ink('rgba(143,200,255,0.55)', 1, [2, 3]);
        s.pts.forEach(([x, y], i) => {
          if (!(s.sharp ?? []).includes(i)) return handle(x, y, '#8fc8ff', i === this.pt);
          g.save();
          g.translate(x, y);
          g.rotate(Math.PI / 4);
          g.fillStyle = DARK;
          g.fillRect(-5 * px, -5 * px, 10 * px, 10 * px);
          g.fillStyle = i === this.pt ? '#ffffff' : '#ffb37a';
          g.fillRect(-3.5 * px, -3.5 * px, 7 * px, 7 * px);
          g.restore();
        });
      }
    }
    // the shape being drawn
    if (this.draft && this.at) {
      const pts = [...this.draft.pts, [this.at.x, this.at.y]];
      path(pts, false);
      ink('#ffd98a', 1.4, [4, 3]);
      this.draft.pts.forEach(([x, y], i) => handle(x, y, i === 0 ? '#82e3ae' : '#ffd98a'));
    }
    // the piece at the game's own size (100% and 200% of the game's view), bottom left
    g.save();
    g.setTransform(1, 0, 0, 1, 0, 0);
    const pc = this.pieceNow();
    let x = 12;
    for (const z of [1, 2]) {
      const k = S.SCALE * z;
      const w = Math.max(70, (c - a) * k + 20);
      const hh = (d - b) * k + 30;
      const y = S.H - hh - 12;
      g.fillStyle = 'rgba(14,8,22,0.82)';
      g.fillRect(x, y, w, hh);
      g.fillStyle = (BACKDROPS[this.backdrop] ?? BACKDROPS.dusk)[0];
      g.fillRect(x + 4, y + 18, w - 8, hh - 22);
      g.font = '700 11px Nunito, sans-serif';
      g.fillStyle = '#d8cfe6';
      g.fillText(z === 1 ? 'in the game' : 'in the game, 2x', x + 6, y + 13);
      g.save();
      g.setTransform(k, 0, 0, k, x + w / 2 - ((a + c) / 2) * k, y + 22 - b * k);
      drawPiece(g, pc, 'line');
      drawPiece(g, pc, 'fill');
      g.restore();
      x += w + 10;
    }
    g.restore();
  },
  // ---------- the generators ----------
  // One draft of the chosen kind from `seed` (a prop from its settings, when given).
  genOne(kind, seed, params = null) {
    const g = this.gen;
    const o = { main: g.main || undefined, accent: g.accent || undefined, size: g.size };
    if (g.family === 'plants') return plantPiece(kind, seed, o);
    if (g.family === 'rocks') return rockPiece(kind, seed, o);
    if (g.family === 'skies') return skyPiece(kind, seed, o);
    if (g.family === 'backdrops') return backdropPiece(kind, seed, o);
    const q = params ?? propParams(kind, rngOf(seed));
    if (!params && g.main) q.main = g.main;
    if (!params && g.accent) q.accent = g.accent;
    return propPiece(q, seed);
  },
  // Six drafts shown, each judged at the game's size first: ones a player couldn't read aren't shown.
  offer(S, drafts) {
    const out = [];
    for (const data of drafts) {
      if (!data) continue;
      const read = readability(data);
      if (read.score < READ_MIN) continue;
      out.push({ data, read });
      if (out.length >= 6) break;
    }
    this.gen.options = out;
    this.gen.hidden = drafts.filter(Boolean).length - out.length;
    S.refreshPanel();
  },
  generate(S) {
    const g = this.gen;
    const drafts = [];
    for (let i = 0; i < 18; i++) drafts.push(this.genOne(g.kind, g.seed + i));
    this.offer(S, drafts);
  },
  // Props: more like the hearted ones (bred in pairs, or nudged when one is hearted).
  evolve(S) {
    const g = this.gen;
    const parents = (g.options ?? []).filter((o, i) => g.liked.has(i) && o.data.params).map((o) => o.data.params);
    if (!parents.length) return S.log('Heart one or two first: the next drafts are bred from them.', 'warn');
    const r = rngOf(g.seed * 31 + parents.length);
    const drafts = [];
    for (let i = 0; i < 18; i++) {
      const a = r.pick(parents);
      const q = parents.length > 1 && r() < 0.6 ? breed(a, r.pick(parents.filter((x) => x !== a)), r) : nudge(a, r);
      drafts.push(this.genOne(g.kind, r.int(1, 9999), q));
    }
    g.seed += 18;
    g.liked = new Set();
    this.offer(S, drafts);
  },
  // A draft taken into the editor as a new piece, to finish and save.
  useDraft(S, opt) {
    this.data = copy(opt.data);
    delete this.data.params;
    this.pieceId = null;
    this.sel = null;
    this.pt = null;
    this.draft = null;
    this.dirty = true;
    S.history.clear();
    this.changed(S);
    S.fit();
    S.log(`Opened the draft "${this.data.name}": finish it, name it, save it.`, 'ok');
    S.refreshPanel();
  },
  // The piece as a picture (twice the game's size, see-through behind it), into the outbox: a base to paint over.
  async savePicture(S) {
    if (!this.data) return;
    const { canvas } = pictureOf(this.data, 4);
    const name = `studio/art/${(this.pieceId ?? this.data.name ?? 'piece').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.png`;
    const blob = await new Promise((r) => canvas.toBlob(r, 'image/png'));
    const r2 = await S.api.out(name, blob);
    S.log(r2.ok ? `Saved a picture of it: ${name}` : `Couldn't save the picture: ${r2.why}`, r2.ok ? 'ok' : 'err');
  },
  genSection(S) {
    this.gen ??= { family: 'plants', kind: 'vine', main: '', accent: '', size: 1, seed: 1, options: null, liked: new Set(), hidden: 0 };
    const g = this.gen;
    const fam = GEN[g.family];
    const thumb = (opt) => {
      const { canvas } = pictureOf(opt.data, 2);
      const c = document.createElement('canvas');
      c.width = 112;
      c.height = 92;
      const x = c.getContext('2d');
      x.fillStyle = (BACKDROPS[this.backdrop] ?? BACKDROPS.dusk)[0];
      x.fillRect(0, 0, c.width, c.height);
      const k = Math.min(1.4, 104 / canvas.width, 84 / canvas.height);
      x.drawImage(canvas, (c.width - canvas.width * k) / 2, (c.height - canvas.height * k) / 2, canvas.width * k, canvas.height * k);
      return c;
    };
    const kids = [
      h('div', { class: 'chips' }, Object.entries(GEN).map(([k, f]) => h('span', { class: `chip${g.family === k ? ' on' : ''}`, onClick: () => ((g.family = k), (g.kind = Object.keys(f.kinds)[0]), (g.options = null), (g.main = ''), (g.accent = ''), S.refreshPanel()) }, f.label))),
      h('div', { class: 'chips' }, Object.entries(fam.kinds).map(([k, d]) => h('span', { class: `chip${g.kind === k ? ' on' : ''}`, onClick: () => ((g.kind = k), (g.options = null), S.refreshPanel()) }, d.name))),
      picker('Colour', [{ value: '', label: '(its own)' }, ...PALETTES.map((v) => ({ value: v, label: v }))], () => g.main, (v) => (g.main = v), { search: false }),
      picker('Second colour', [{ value: '', label: '(its own)' }, ...PALETTES.map((v) => ({ value: v, label: v }))], () => g.accent, (v) => (g.accent = v), { search: false }),
      g.family !== 'props' ? slider('Size', { min: 0.6, max: 1.6, step: 0.05, get: () => g.size, set: (v) => (g.size = v), fmt: (v) => `${Math.round(v * 100)}%` }) : null,
      buttons(
        button('Draft six', () => this.generate(S), { kind: 'main' }),
        g.options ? button('Six more', () => ((g.seed += 18), this.generate(S))) : null,
        g.family === 'props' && g.options ? button(`More like the hearted (${g.liked.size})`, () => this.evolve(S)) : null,
      ),
    ];
    if (g.options) {
      kids.push(h('div', { class: 'gengrid' }, g.options.map((opt, i) => h('div', { class: 'gencell', title: opt.read.notes.length ? `Readable at game size: ${opt.read.score}/100 (${opt.read.notes.join('; ')})` : `Readable at game size: ${opt.read.score}/100` },
        h('button', { class: 'genpic', onClick: () => this.useDraft(S, opt) }, thumb(opt)),
        h('div', { class: 'genrow' },
          h('span', { class: opt.read.score >= 80 ? 'ok' : 'warn' }, `${opt.read.score}`),
          g.family === 'props' ? h('span', { class: `heart${g.liked.has(i) ? ' on' : ''}`, onClick: () => (g.liked.has(i) ? g.liked.delete(i) : g.liked.add(i), S.refreshPanel()) }, g.liked.has(i) ? '♥' : '♡') : null),
      ))));
      kids.push(note(`Click one to open it in the editor as a new piece.${g.hidden ? ` (${g.hidden} more drafted but not shown: hard to read at the game's size.)` : ''}${g.family === 'props' ? ' Heart the ones you like, then More like the hearted.' : ''}`));
    }
    if (g.family === 'skies') {
      kids.push(h('div', { class: 'subhead' }, 'Sky colours by mood (a map’s look.sky)'));
      kids.push(h('div', {}, Object.entries(SKY_MOODS).map(([mood, cols]) => h('div', { class: 'skyrow', title: 'Click to copy', onClick: () => (navigator.clipboard?.writeText(`sky: ${JSON.stringify(cols).replace(/,/g, ', ')}`), S.log(`Copied the ${mood} sky's colours.`, 'ok')) },
        h('span', { class: 'skyswatch', style: `background: linear-gradient(${cols[0]}, ${cols[1]}, ${cols[2]})` }), h('span', {}, mood)))));
    }
    return section('Generate', kids, { open: Boolean(g.options) });
  },
  // ---------- the panel ----------
  panel(S, el) {
    if (!this.data) this.load(S, null);
    el.append(this.genSection(S));
    const d = this.data;
    const ids = Object.keys(MADE).sort();
    el.append(
      section('Piece', [
        picker('Open', [{ value: '', label: this.pieceId ? '(new piece)' : '(this new piece)' }, ...ids.map((k) => ({ value: k, label: MADE[k].name ?? k }))], () => this.pieceId ?? '', (v) => (v ? this.load(S, v) : this.load(S, null), S.fit(), S.refreshPanel())),
        h('div', { class: 'chips' }, Object.entries(TEMPLATE_NAMES).map(([k, label]) => h('span', { class: 'chip', title: `Start a new piece: ${label}`, onClick: () => (this.load(S, null, k), S.fit(), S.refreshPanel()) }, `New: ${label}`))),
        text('Name', { get: () => d.name, set: (v) => this.setPiece(S, { name: v || 'New piece' }, 'Name') }),
        facts([['Saved as', this.pieceId ? h('span', { class: 'mono' }, this.pieceId) : 'not saved yet'], ['Shapes', String(d.shapes.length)], ['Changes', this.dirty ? h('span', { class: 'note warn' }, 'not saved') : 'saved']]),
        buttons(
          button('Save (Ctrl+S)', () => this.save(S), { kind: 'main' }),
          button('Save a picture of it', () => this.savePicture(S), { title: 'A picture of the piece at four times the game size, see-through behind it, into your tv folder (a base to paint over)' }),
          this.pieceId ? button('Copy as a new piece', () => ((this.pieceId = null), (this.data.name = `${d.name} copy`), (this.dirty = true), S.refreshPanel())) : null,
          this.pieceId ? button(this.sure ? 'Sure? Click again' : 'Delete it', () => {
            if (!this.sure) {
              this.sure = true;
              return S.refreshPanel();
            }
            this.deletePiece(S);
          }, { kind: 'danger' }) : null,
          this.pieceId ? button('Put one in the room', () => {
            const R = S.plugins.find((p) => p.id === 'room');
            S.openPanel('room');
            if (R) {
              R.cat = PIECE_KINDS[this.pieceId]?.cat ?? 'Made';
              R.placing = this.pieceId;
              S.refreshPanel();
            }
          }, { title: 'Back to the room, with this piece ready to put down' }) : null,
        ),
      ], { id: 'art-piece' }),
    );
    // drawing
    el.append(
      section('Draw', [
        h('div', { class: 'chips' }, [['pick', 'Pick (V)'], ['blob', 'Blob (B)'], ['line', 'Line (N)'], ['ellipse', 'Ellipse (E)']].map(([t, label]) => h('span', { class: 'chip' + (this.tool === t ? ' on' : ''), onClick: () => ((this.tool = t), (this.draft = null), S.refreshPanel(), S.redraw()) }, label))),
        toggle('Symmetry: a shape drawn on one side gets its mirror twin', () => this.sym, (v) => ((this.sym = v), S.store.set('art:sym', v), S.redraw())),
        note(
          this.tool === 'blob'
            ? 'Click round the shape, point by point (it is smoothed through them). Click the first point again, press Enter or double-click to finish. Shift snaps to a 2 grid.'
            : this.tool === 'line'
              ? 'Click along the line; Enter or a double-click finishes it. Lines are brush strokes: seams, cracks, strings, grain.'
              : this.tool === 'ellipse'
                ? 'Drag from corner to corner (Shift: a circle).'
                : 'Click a shape to pick it; drag it, or drag its points. Double-click its edge for a new point, double-click a point for a sharp corner (or soft again), Alt+click a point to delete it. Ctrl+drag copies. Arrows nudge, [ ] reorder, M mirrors.',
        ),
      ], { id: 'art-draw' }),
    );
    // the shapes, front first
    const rows = [...d.shapes].reverse().map((s) =>
      h('div', { class: 'row shape' + (s.id === this.sel ? ' on' : ''), onClick: () => ((this.sel = s.id), (this.pt = null), (this.tool = 'pick'), S.refreshPanel(), S.redraw()) },
        h('span', { class: 'sw', style: { background: ramp(s.ramp === 'accent' ? d.accent : !s.ramp || s.ramp === 'main' ? d.main : s.ramp)[Math.round(Math.max(0, Math.min(4, s.tone ?? 1)))] } }),
        h('span', { class: 'lab' }, `${s.name}${s.mirror ? ' ⇋' : ''}${s.clip ? ' ⊂' : ''}`),
        button(s.hidden ? 'Hidden' : 'Shown', (ev) => (ev.stopPropagation(), (this.sel = s.id), this.setShape(S, { hidden: !s.hidden || undefined }, 'Show/hide'), S.refreshPanel()), { kind: 'tiny' }),
      ),
    );
    el.append(section(`Shapes (${d.shapes.length})`, rows.length ? rows : [note('No shapes yet: pick Blob, Line or Ellipse and draw.')], { id: 'art-shapes' }));
    const s = this.shape();
    if (s) el.append(this.inspector(S, s));
    // the piece's light and place
    const ramps = PALETTES.map((n) => ({ value: n, label: n }));
    el.append(
      section('Light, material and place', [
        slider('Light from', { min: -180, max: 0, step: 5, get: () => d.light ?? -110, set: (v) => this.setPiece(S, { light: v }, 'Light', 'light'), fmt: (v) => (v < -135 ? 'the left' : v > -45 ? 'the right' : v < -100 ? 'above, left' : v > -80 ? 'above, right' : 'above') }),
        picker('Material', ramps, () => d.main ?? 'walnut', (v) => this.setPiece(S, { main: v }, 'Material'), { search: false }),
        h('div', { class: 'swatch' }, ramp(d.main).map((c) => h('i', { style: { background: c } }))),
        picker('Accent', ramps, () => d.accent ?? 'cream', (v) => this.setPiece(S, { accent: v }, 'Accent'), { search: false }),
        picker('Rests', RESTS.map((v) => ({ value: v, label: v })), () => d.rests ?? 'floor', (v) => this.setPiece(S, { rests: v }, 'Rests'), { search: false }),
        picker('Layer', LAYERS.map((v) => ({ value: v, label: v })), () => d.layer ?? 'mid', (v) => this.setPiece(S, { layer: v }, 'Layer'), { search: false }),
        d.rests === 'wall' ? text('Fixed by', { get: () => d.mount ?? '', set: (v) => this.setPiece(S, { mount: v || undefined }, 'Fixed by'), placeholder: 'nails, brackets, carved...' }) : null,
        text('Kind', { get: () => d.cat ?? 'Made', set: (v) => this.setPiece(S, { cat: v || undefined }, 'Kind'), placeholder: 'Made' }),
        text('What it is', { get: () => d.hint ?? '', set: (v) => this.setPiece(S, { hint: v || undefined }, 'Hint'), placeholder: 'a line for the library' }),
        toggle('Contact shadow where it rests', () => Boolean(d.contact), (v) => this.setPiece(S, { contact: v ? { w: Math.round((this.box()[2] - this.box()[0]) * 0.8), a: 0.32 } : undefined }, 'Contact shadow')),
        d.contact ? slider('Shadow width', { min: 4, max: 200, step: 1, get: () => d.contact.w ?? 30, set: (v) => this.setPiece(S, { contact: { ...d.contact, w: v } }, 'Shadow width', 'cw') }) : null,
        toggle('It gives off light', () => Boolean(d.glow?.length), (v) => this.setPiece(S, { glow: v ? [{ x: 0, y: Math.round((this.box()[1] + this.box()[3]) / 2), r: 70, c: '#ffc878', k: 0.38, flicker: 0.2 }] : undefined }, 'Gives light')),
        d.glow?.length ? slider('Light reach', { min: 10, max: 300, step: 2, get: () => d.glow[0].r, set: (v) => this.setPiece(S, { glow: [{ ...d.glow[0], r: v }] }, 'Light reach', 'gr') }) : null,
      ], { open: false, id: 'art-light' }),
    );
    // the reference picture and the bench
    el.append(
      section('Reference and bench', [
        this.ref
          ? h('div', {}, [
            slider('See-through', { min: 0.05, max: 1, step: 0.05, get: () => this.ref.a, set: (v) => ((this.ref.a = v), S.redraw()) }),
            slider('Size', { min: 0.02, max: 3, step: 0.01, get: () => this.ref.s, set: (v) => ((this.ref.s = v), S.redraw()) }),
            toggle('Over the piece', () => this.ref.over, (v) => ((this.ref.over = v), S.redraw())),
            buttons(button('Remove the picture', () => ((this.ref = null), S.refreshPanel(), S.redraw()))),
          ])
          : note('Drop a picture on the view, or paste one (Ctrl+V), to trace over it.'),
        picker('Backdrop', Object.keys(BACKDROPS).map((v) => ({ value: v, label: v })), () => this.backdrop, (v) => ((this.backdrop = v), S.store.set('art:backdrop', v), S.redraw()), { search: false }),
        toggle('Grid (every 4)', () => this.grid, (v) => ((this.grid = v), S.store.set('art:grid', v), S.redraw())),
      ], { open: false, id: 'art-bench' }),
    );
  },
  inspector(S, s) {
    const kids = [];
    const sl = (label, key, min, max, step, def) => slider(label, { min, max, step, get: () => s[key] ?? def, set: (v) => this.setShape(S, { [key]: v }, label, key), fmt: (v) => String(Math.round(v * 100) / 100) });
    const mats = [{ value: 'main', label: 'the material' }, { value: 'accent', label: 'the accent' }, ...PALETTES.map((n) => ({ value: n, label: n }))];
    kids.push(
      text('Name', { get: () => s.name, set: (v) => this.setShape(S, { name: v || s.name }, 'Shape name') }),
      picker('Colour', mats, () => s.ramp ?? 'main', (v) => this.setShape(S, { ramp: v === 'main' ? undefined : v }, 'Shape colour'), { search: false }),
      sl(s.type === 'line' ? 'Tone (lit to deep)' : 'Tone (lit to deep)', 'tone', 0, 4, 0.05, s.type === 'line' ? 3.2 : 1),
    );
    if (s.type === 'line') {
      kids.push(sl('Width', 'w', 0.3, 12, 0.1, 1.2), toggle('Brush stroke (thin at both ends)', () => Boolean(s.taper), (v) => this.setShape(S, { taper: v || undefined }, 'Brush stroke')));
    } else {
      kids.push(
        sl('Shade side', 'shade', 0, 1, 0.05, 0.6),
        sl('Rim of light', 'rim', 0, 1, 0.05, 0),
        sl('Gloss', 'gloss', 0, 1, 0.05, 0),
        sl('Inner edge', 'edge', 0, 1, 0.05, 0),
        sl('Shadow on what is under it', 'cast', 0, 1, 0.05, 0),
        toggle('Ink on its outline (where it is the silhouette)', () => s.outline !== false, (v) => this.setShape(S, { outline: v ? undefined : false }, 'Outline')),
        toggle('Flat colour (no body light)', () => Boolean(s.flat), (v) => this.setShape(S, { flat: v || undefined }, 'Flat')),
        picker('Texture', TEXTURES.map((v) => ({ value: v, label: v })), () => s.texture ?? 'none', (v) => this.setShape(S, { texture: v === 'none' ? undefined : v }, 'Texture'), { search: false }),
        s.texture ? buttons(button('Another variation', () => this.setShape(S, { seed: ((s.seed ?? 1) % 97) + 7 }, 'Texture variation'), { kind: 'tiny' })) : null,
      );
      if (s.e) kids.push(slider('Turn', { min: -90, max: 90, step: 1, get: () => s.e.a ?? 0, set: (v) => this.setShape(S, { e: { ...s.e, a: v } }, 'Turn', 'ea'), fmt: (v) => `${v}°` }));
    }
    if (s.pts) kids.push(toggle('Soft (smoothed through its points)', () => s.soft !== false, (v) => this.setShape(S, { soft: v ? undefined : false }, 'Soft')));
    const others = this.data.shapes.filter((q) => q.id !== s.id && q.type !== 'line');
    kids.push(
      toggle('Mirrored about the middle (M)', () => Boolean(s.mirror), (v) => this.setShape(S, { mirror: v || undefined }, 'Mirrored')),
      picker('Inside of', [{ value: '', label: '(nothing: on its own)' }, ...others.map((q) => ({ value: q.id, label: q.name }))], () => s.clip ?? '', (v) => this.setShape(S, { clip: v || undefined }, 'Inside of'), { search: false }),
      sl('Opacity', 'alpha', 0.05, 1, 0.05, 1),
      sl('Softness (blur)', 'blur', 0, 4, 0.1, 0),
    );
    const col = h('input', { type: 'color', value: s.color ?? '#c8966a' });
    col.addEventListener('change', () => this.setShape(S, { color: col.value }, 'Own colour'));
    kids.push(h('div', { class: 'row' }, h('span', { class: 'lab' }, 'Own colour'), col, s.color ? button('Use the material', () => this.setShape(S, { color: undefined }, 'Material colour'), { kind: 'tiny' }) : null));
    kids.push(buttons(button('Copy (Ctrl+D)', () => this.duplicateShape(S)), button('Back ([)', () => this.reorder(S, -1)), button('Forward (])', () => this.reorder(S, 1)), button('Delete (Del)', () => this.removeShape(S), { kind: 'danger' })));
    return section(`Picked: ${s.name}`, kids.filter(Boolean), { id: 'art-picked' });
  },
};
