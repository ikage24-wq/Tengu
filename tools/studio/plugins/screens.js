// Screens: the game's screen as a player sees it (the view at 100%, the HUD over it) with any of its windows open:
// the bag, stats, skills, quests, the shop talk, the map, options and every other. Each open window's box and size
// shown, and what's wrong with where it sits marked: off the screen, under the HUD's bars, over the left column,
// over another open window. Every window checked alone in one go. Where each first opens can be moved; saved as
// data (data/edits/ui.js) over the UI's own layout.
import { UI_EDITS } from '../../../src/data/edits/ui.js';
import { lit } from '../core/jsfile.js';
import { section, toggle, button, buttons, note, num, h } from '../core/ui.js';

const VW = 640;
const VH = 360;
const BARS = 42; // the HUD's bars and slots along the bottom (the game keeps windows above 318: ui/manager.js placeWindow)
// What's wrong with where a window sits: [words].
function problems(key, w, wins) {
  const out = [];
  if (!w.w || !w.h) return out;
  if (w.x < 0 || w.y < 0 || w.x + w.w > VW || w.y + w.h > VH) out.push('off the screen');
  for (const [k, o] of Object.entries(wins)) {
    if (k === key || !o.open || !o.w) continue;
    const ox = Math.max(0, Math.min(w.x + w.w, o.x + o.w) - Math.max(w.x, o.x));
    const oy = Math.max(0, Math.min(w.y + w.h, o.y + o.h) - Math.max(w.y, o.y));
    if (ox * oy > 0.15 * w.w * w.h) out.push(`over ${k}`);
  }
  return out;
}

export default {
  id: 'screens',
  name: 'Screens',
  icon: '▭',
  group: 'view',
  order: 40,
  hint: "the game's screen with any window open: sizes, what covers what, off-screen; where each opens, moved",
  init() {
    this.report = null;
    this.dirty = false;
  },
  wins(S) {
    return S.game.ui.windows;
  },
  // The view as the game shows it: 100%, the hero's own camera spot, the HUD over it.
  frame(S) {
    const w = S.game.world;
    const m = w.map;
    const fx = Math.max(0, Math.min((m.width ?? VW) - VW, w.body.x - VW / 2));
    const fy = Math.max(0, Math.min((m.height ?? VH) - VH + 34, w.body.y - VH * 0.6));
    Object.assign(S.view, { x: fx + VW / 2, y: fy + VH / 2, zoom: 1 });
    S.hud = true;
    const box = document.getElementById('hud');
    if (box) box.checked = true;
    S.emit('view');
    S.redraw();
  },
  onOpen(S) {
    this.frame(S);
  },
  setOpen(S, key, on, only = false) {
    const wins = this.wins(S);
    if (only) for (const k of Object.keys(wins)) wins[k].open = false;
    wins[key].open = on;
    S.render();
    S.refreshPanel();
  },
  // Each window opened alone, drawn once, measured and judged.
  checkAll(S) {
    const wins = this.wins(S);
    const was = Object.fromEntries(Object.entries(wins).map(([k, w]) => [k, w.open]));
    const out = [];
    for (const key of Object.keys(wins)) {
      if (key === 'trade') continue;
      for (const k of Object.keys(wins)) wins[k].open = k === key;
      S.render();
      S.render();
      const w = wins[key];
      // (some only open in their own place: a shop's counter, the garden, a cooking pot; they aren't judged here)
      out.push({ key, w: w.w ?? 0, h: w.h ?? 0, x: w.x, y: w.y, problems: w.w ? problems(key, w, {}) : [], notes: w.w ? (w.y + w.h > VH - BARS ? ["reaches down over the HUD's bars (a big menu: on purpose?)"] : []) : ['opens only in its own place (a shop, the garden...)'] });
    }
    for (const [k, o] of Object.entries(was)) wins[k].open = o;
    S.render();
    this.report = out;
    S.refreshPanel();
  },
  overlay(S, g) {
    if (S.open !== 'screens' || S.mode !== 'edit' || Math.abs(S.view.zoom - 1) > 1e-6) return;
    const wins = this.wins(S);
    g.save();
    g.setTransform(S.SCALE, 0, 0, S.SCALE, 0, 0);
    g.fillStyle = 'rgba(255,125,141,0.10)';
    g.fillRect(0, VH - BARS, VW, BARS);
    for (const [key, w] of Object.entries(wins)) {
      if (!w.open || !w.w) continue;
      const bad = problems(key, w, wins).length > 0;
      g.strokeStyle = bad ? '#ff5a6e' : '#82e3ae';
      g.lineWidth = 1;
      g.setLineDash([4, 3]);
      g.strokeRect(w.x + 0.5, w.y + 0.5, w.w, w.h);
      g.setLineDash([]);
      const label = `${key} ${Math.round(w.w)}×${Math.round(w.h)}`;
      g.font = '800 9px Nunito, sans-serif';
      const tw = g.measureText(label).width + 8;
      g.fillStyle = 'rgba(14,8,22,0.85)';
      g.fillRect(w.x, w.y - 12, tw, 12);
      g.fillStyle = bad ? '#ffb3c0' : '#a6f0c4';
      g.fillText(label, w.x + 4, w.y - 3);
    }
    g.restore();
  },
  // Where a window first opens, moved (live, and kept as its own spot for saving).
  place(S, key, patch) {
    const w = this.wins(S)[key];
    const before = { x: w.x, y: w.y };
    const after = { ...before, ...patch };
    const apply = (p) => {
      Object.assign(w, p);
      w.home = { x: p.x, y: p.y };
      UI_EDITS[key] = { x: p.x, y: p.y };
      this.dirty = true;
      S.render();
      if (S.open === 'screens') S.refreshPanel();
    };
    S.history.record({ label: `${key} placed`, merge: `ui:${key}`, do: () => apply(after), undo: () => apply(before) });
    apply(after);
  },
  async save(S) {
    const file = `// The game's windows placed in Tengu Studio's screen editor (docs/studio.md, "Screens"), by window: { x, y } (where\n// it first opens; the game slides it nearby if something's already there), laid over the UI's own layout\n// (ui/manager.js createUiState). The studio writes this file (never by hand).\n\nexport const UI_EDITS = {\n${Object.entries(UI_EDITS).map(([k, v]) => `  ${k}: ${lit(v)},`).join('\n')}\n};\n`;
    const r = await S.api.save('src/data/edits/ui.js', file);
    if (!r.ok) return S.log(`Couldn't save: ${r.why}`, 'err');
    this.dirty = false;
    S.log(`Saved where the windows open (${Object.keys(UI_EDITS).length} placed).`, 'ok');
    S.refreshPanel();
  },
  panel(S, el) {
    const wins = this.wins(S);
    el.append(section('The screen', [
      buttons(button("The game's own view (100%, the HUD on)", () => this.frame(S), { kind: 'main' }), button('Check every window', () => this.checkAll(S))),
      note("Green boxes fit; red ones don't (off the screen, under the HUD's bars, over another window). The pink strip is the HUD's bars."),
      this.dirty ? buttons(button('Save where the windows open', () => this.save(S))) : null,
    ].filter(Boolean), { id: 'screens-top' }));
    if (this.report) {
      const bad = this.report.filter((r) => r.problems.length);
      el.append(section(`Every window (${this.report.length}, ${bad.length} to look at)`, this.report.map((r) => h('div', { class: `finding ${r.problems.length ? 'warn' : ''}`, onClick: () => this.setOpen(S, r.key, true, true) }, h('span', { class: 'n' }, r.problems.length ? '!' : r.w ? '✓' : '·'), h('div', {}, h('b', {}, r.key), r.w ? ` ${Math.round(r.w)}×${Math.round(r.h)} at ${Math.round(r.x)}, ${Math.round(r.y)}` : '', [...r.problems, ...r.notes].length ? `: ${[...r.problems, ...r.notes].join(', ')}` : ''))), { open: false, id: 'screens-report' }));
    }
    el.append(section('Windows', Object.keys(wins).filter((k) => k !== 'trade').map((key) => {
      const w = wins[key];
      return h('div', { class: 'rule' }, [
        toggle(`${key}${w.open && w.w ? `  ${Math.round(w.w)}×${Math.round(w.h)}` : ''}${UI_EDITS[key] ? '  (placed)' : ''}`, () => w.open, (v) => this.setOpen(S, key, v)),
        w.open ? h('div', { class: 'row' }, [num('x', { get: () => Math.round(w.x), set: (v) => this.place(S, key, { x: Math.round(v) }) }), num('y', { get: () => Math.round(w.y), set: (v) => this.place(S, key, { y: Math.round(v) }) })]) : null,
        w.open ? buttons(button('Only this one', () => this.setOpen(S, key, true, true), { kind: 'tiny' })) : null,
      ].filter(Boolean));
    }), { id: 'screens-windows' }));
  },
};
