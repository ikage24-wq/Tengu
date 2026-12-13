// Before & after: a picture of the view taken now (the before), then, as you change things, the view with a divider
// to drag across it: the before on the left, the view as it is now on the right. Back to the before's own view in
// one click, so both line up. Saved as the pair side by side, or as a short film of the divider sweeping across.
import { recordCanvas } from '../core/mp4.js';
import { section, slider, button, buttons, note, h } from '../core/ui.js';
import { guardMaps, guardBaseline, guardCompare } from '../core/guard.js';
import { latestBefore, compareGuard } from '../core/regress.js';
import { MAPS } from '../../../src/data/maps.js';

const stamp = () => new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');
const blobOf = (c, type = 'image/png') => new Promise((r) => c.toBlob(r, type, 0.92));

export default {
  id: 'compare',
  name: 'Before & after',
  icon: '◧',
  group: 'output',
  order: 20,
  hint: 'a before picture, then a divider to drag across the view as it is now; the pair or a film saved',
  init() {
    this.before = null; // { canvas, map, view, mode }
    this.split = 0.5;
    this.secs = 3;
  },
  take(S) {
    S.render();
    const c = document.createElement('canvas');
    c.width = S.W;
    c.height = S.H;
    c.getContext('2d').drawImage(S.canvas, 0, 0);
    this.before = { canvas: c, map: S.map.id, view: { ...S.view }, at: new Date().toLocaleTimeString() };
    S.log(`Took the before picture (${S.map.name ?? S.map.id}). Change things, then drag the divider.`, 'ok');
    S.refreshPanel();
    S.redraw();
  },
  // The view where the before was taken (so before and after line up).
  backToIt(S) {
    const b = this.before;
    if (!b) return;
    if (S.map.id !== b.map) S.goTo(b.map, { keepView: true, keepHistory: true });
    Object.assign(S.view, b.view);
    S.emit('view');
    S.redraw();
  },
  // Before on the left of x, the view now on the right, labelled, into g (canvas pixels). The before is handed in:
  // a film keeps the one it started with. (2026-12-13: "Forget the before" pressed while a film was being saved
  // crashed the film on its next frame.)
  compose(g, now, x, before = this.before) {
    if (!before) return;
    const W = now.width;
    const H = now.height;
    g.drawImage(now, 0, 0);
    g.save();
    g.beginPath();
    g.rect(0, 0, x, H);
    g.clip();
    g.drawImage(before.canvas, 0, 0, W, H);
    g.restore();
    g.fillStyle = 'rgba(14,8,22,0.85)';
    g.fillRect(x - 2, 0, 4, H);
    g.fillStyle = '#ffd98a';
    g.fillRect(x - 1, 0, 2, H);
    g.beginPath();
    g.arc(x, H / 2, 11, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#1a1020';
    g.font = '800 13px Nunito, sans-serif';
    g.textAlign = 'center';
    g.fillText('⇆', x, H / 2 + 5);
    const tag = (text, tx) => {
      g.font = '800 15px Nunito, sans-serif';
      const w = g.measureText(text).width + 18;
      g.fillStyle = 'rgba(14,8,22,0.8)';
      g.fillRect(tx - w / 2, 12, w, 26);
      g.fillStyle = '#f4ecff';
      g.fillText(text, tx, 30);
    };
    if (x > 90) tag('Before', Math.min(x / 2, x - 60));
    if (W - x > 90) tag('Now', Math.max(x + (W - x) / 2, x + 60));
    g.textAlign = 'start';
  },
  overlay(S, g) {
    if (S.open !== 'compare' || !this.before || S.mode !== 'edit') return;
    g.save();
    g.setTransform(1, 0, 0, 1, 0, 0);
    const now = document.createElement('canvas');
    now.width = S.W;
    now.height = S.H;
    now.getContext('2d').drawImage(S.canvas, 0, 0);
    this.compose(g, now, Math.round(this.split * S.W));
    g.restore();
  },
  onPointer(S, e) {
    if (!this.before || S.mode !== 'edit') return false;
    if (e.type === 'down' && e.button === 0) this.dragging = true;
    if (e.type === 'up') this.dragging = false;
    if ((e.type === 'down' || e.type === 'move') && this.dragging) {
      const r = S.canvas.getBoundingClientRect();
      this.split = Math.max(0, Math.min(1, (e.raw.clientX - r.left) / r.width));
      S.redraw();
    }
    return true;
  },
  // The view as it is now, without the divider (drawn fresh).
  nowPicture(S) {
    const was = S.open;
    S.open = null;
    S.render();
    S.open = was;
    const c = document.createElement('canvas');
    c.width = S.W;
    c.height = S.H;
    c.getContext('2d').drawImage(S.canvas, 0, 0);
    S.redraw();
    return c;
  },
  async savePair(S) {
    const before = this.before;
    if (!before) return S.log('Take the before picture first.', 'warn');
    const now = this.nowPicture(S);
    const W = S.W;
    const H = S.H;
    const c = document.createElement('canvas');
    c.width = W * 2 + 12;
    c.height = H + 44;
    const g = c.getContext('2d');
    g.fillStyle = '#1a1020';
    g.fillRect(0, 0, c.width, c.height);
    g.drawImage(before.canvas, 0, 44);
    g.drawImage(now, W + 12, 44);
    g.font = '800 20px Nunito, sans-serif';
    g.fillStyle = '#f4ecff';
    g.fillText('Before', 14, 30);
    g.fillText('After', W + 26, 30);
    const name = `studio/${S.map.id}/before-after-${stamp()}.png`;
    const r = await S.api.out(name, await blobOf(c));
    S.log(r.ok ? `Saved the pair: ${name}` : `Couldn't save: ${r.why}`, r.ok ? 'ok' : 'err');
  },
  // A short film: the divider sweeping from one side to the other and back.
  async saveFilm(S) {
    const before = this.before;
    if (!before) return S.log('Take the before picture first.', 'warn');
    const now = this.nowPicture(S);
    const c = document.createElement('canvas');
    c.width = S.W;
    c.height = S.H;
    const g = c.getContext('2d');
    const frames = Math.round(this.secs * 60);
    let i = 0;
    const blob = await recordCanvas(c, frames, () => {
      const u = i++ / Math.max(1, frames - 1);
      const k = 0.5 - 0.5 * Math.cos(u * Math.PI * 2);
      this.compose(g, now, Math.round((0.04 + 0.92 * k) * S.W), before);
    });
    const name = `studio/${S.map.id}/before-after-${stamp()}.mp4`;
    const r = await S.api.out(name, blob);
    S.log(r.ok ? `Saved the film: ${name}` : `Couldn't save: ${r.why}`, r.ok ? 'ok' : 'err');
  },
  // ---------- the picture guard (core/guard.js): every map against its baseline ----------
  async guardBase(S, ids = null) {
    if (this.guarding) return;
    this.guarding = 'Taking the baseline…';
    S.refreshPanel();
    const done = await guardBaseline(S, ids ?? guardMaps(), { each: (i, n) => ((this.guarding = `Taking the baseline: ${i + 1} of ${n}…`), S.open === 'compare' && S.refreshPanel()) });
    this.guarding = null;
    S.log(`The baseline: ${done.length} map${done.length === 1 ? '' : 's'} pictured (in studio/guard-base).`, 'ok');
    if (ids && this.guard) this.guard.changed = this.guard.changed.filter((c) => !ids.includes(c.map));
    S.refreshPanel();
  },
  async guardCheck(S) {
    if (this.guarding) return;
    this.guarding = 'Checking…';
    S.refreshPanel();
    const prev = await latestBefore(S, 'studio/guard', 'guard');
    const run = await guardCompare(S, guardMaps(), { each: (i, n) => ((this.guarding = `Checking: ${i + 1} of ${n}…`), S.open === 'compare' && S.refreshPanel()) });
    this.guard = { ...run, since: prev ? { file: prev.file, ...compareGuard(prev.data, run) } : null };
    this.guarding = null;
    S.log(`Checked every map against its baseline: ${run.changed.length ? `${run.changed.length} changed` : 'nothing changed'}${run.missing.length ? `, ${run.missing.length} with no baseline yet` : ''}.`, run.changed.length ? 'warn' : 'ok');
    S.refreshPanel();
  },
  guardSection(S) {
    const G = this.guard;
    const pick = G?.pick ? G.changed.find((c) => c.map === G.pick) : null;
    const pic = pick ? h('img', { src: `${S.api.outUrl(pick.diff)}?v=${Date.now()}`, style: { width: '100%', borderRadius: '4px', marginTop: '4px' } }) : null;
    return section('Guard every map', [
      note('A picture of every map’s art (at noon, no one in it) kept as a baseline; later each drawn again and compared block by block, so a change meant for one room can’t quietly change others. Drawing is exactly repeatable, so anything it finds really changed.'),
      buttons(
        button(this.guarding && this.guarding.startsWith('Taking') ? this.guarding : 'Take a baseline of every map', () => this.guardBase(S), { kind: 'main', whole: true }),
        button(this.guarding && this.guarding.startsWith('Checking') ? this.guarding : 'Check every map against it', () => this.guardCheck(S), { whole: true }),
      ),
      ...(G ? [
        note(`${G.changed.length} changed, ${G.same} the same${G.missing.length ? `, ${G.missing.length} with no baseline yet` : ''}.`, G.changed.length ? 'warn' : 'ok'),
        ...(G.since ? [note(`Since the last check: ${G.since.appeared.length} newly changed, ${G.since.gone.length} back to their baseline.`)] : []),
        ...G.changed.map((c) => h('div', { class: `finding ${G.pick === c.map ? 'warn' : 'info'}`, onClick: () => ((G.pick = c.map), S.refreshPanel()) }, h('span', { class: 'n' }, `${Math.round(c.share)}`), h('div', {}, h('b', {}, MAPS[c.map]?.name ?? c.map), c.resized ? ' changed size' : ` ${c.share}% of it changed `, G.pick === c.map ? buttons(button('Open it', () => S.goTo(c.map), { kind: 'tiny' }), button('That was meant: its new baseline', () => this.guardBase(S, [c.map]), { kind: 'tiny' })) : null))),
        pic,
      ] : []),
    ].filter(Boolean), { open: Boolean(G), id: 'compare-guard' });
  },
  panel(S, el) {
    el.append(section('Before & after', [
      buttons(button(this.before ? 'Take the before again' : 'Take the before picture', () => this.take(S), { kind: 'main' })),
      this.before
        ? h('div', {}, [
          note(`Before: ${this.before.map}, taken ${this.before.at}. Drag across the view to compare it with now.`),
          slider('Divider', { min: 0, max: 1, step: 0.01, get: () => this.split, set: (v) => ((this.split = v), S.redraw()), fmt: (v) => `${Math.round(v * 100)}%` }),
          buttons(button("Back to the before's view", () => this.backToIt(S)), button('Save the pair', () => this.savePair(S)), button('Save a film of it', () => this.saveFilm(S))),
          slider('Film length', { min: 2, max: 8, step: 0.5, get: () => this.secs, set: (v) => (this.secs = v), fmt: (v) => `${v} s` }),
          buttons(button('Forget the before', () => ((this.before = null), S.refreshPanel(), S.redraw()), { kind: 'danger' })),
        ])
        : note('Take a picture of the view as it is, change things (dress the room, move a platform, paint a piece), then compare.'),
    ], { id: 'compare-main' }));
    el.append(this.guardSection(S));
  },
};
