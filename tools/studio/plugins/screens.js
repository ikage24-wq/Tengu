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
    this.was = { hud: S.hud, view: { ...S.view } };
    this.frame(S);
  },
  // Leaving puts the view and the HUD switch back as they were. (2026-12-13: the HUD stayed on over every other
  // tool, the Check tools' marks and the Room tool's pieces drawn under it.)
  onClose(S) {
    const was = this.was;
    this.was = null;
    if (!was) return;
    S.hud = was.hud;
    const box = document.getElementById('hud');
    if (box) box.checked = was.hud;
    Object.assign(S.view, was.view);
    S.keepInside();
    S.emit('view');
    S.redraw();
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
  // Every window pictured alone over the game's own view (the HUD on its own first): each to its own picture and all
  // of them on contact sheets of four with their names and sizes (studio/screens/). The whole interface at a glance,
  // for remaking it or looking it over. The runner's `screens` job runs this with nobody watching.
  async shots(S, { dir = 'studio/screens' } = {}) {
    this.frame(S);
    this.quiet = true;
    const wins = this.wins(S);
    const was = Object.fromEntries(Object.entries(wins).map(([k, w]) => [k, w.open]));
    const grab = () => {
      S.render();
      S.render();
      const c = document.createElement('canvas');
      c.width = S.canvas.width;
      c.height = S.canvas.height;
      c.getContext('2d').drawImage(S.canvas, 0, 0);
      return c;
    };
    const post = async (c, name, type = 'image/png', q) => S.api.out(name, await new Promise((r) => c.toBlob(r, type, q)));
    // One window open and settled (or none, for the HUD alone). The game eases a window in and fades the last one out
    // over real time, so a shot taken straight away showed this one half popped with a ghost of the one before on top:
    // both are skipped here.
    const only = (key) => {
      for (const [k, w] of Object.entries(wins)) {
        w.open = k === key;
        if (!w.open) Object.assign(w, { wasOpen: false, closedAt: -9 });
      }
      S.render();
      if (key) wins[key].openedAt = -9;
    };
    only(null);
    const shots = [{ key: 'hud', label: 'The HUD on its own', c: grab() }];
    const skipped = [];
    for (const key of Object.keys(wins)) {
      if (key === 'trade') continue;
      only(key);
      const c = grab();
      const w = wins[key];
      // (some only open in their own place: a shop's counter, the garden, a cooking pot)
      if (!w.w) skipped.push(key);
      else shots.push({ key, label: `${key}  ${Math.round(w.w)} × ${Math.round(w.h)}`, c });
    }
    only(null);
    for (const [k, o] of Object.entries(was)) wins[k].open = o;
    this.quiet = false;
    S.render();
    for (const s of shots) await post(s.c, `${dir}/${s.key}.png`);
    const sheets = [];
    const [cw, ch, gap, bar] = [shots[0].c.width, shots[0].c.height, 8, 44];
    for (let i = 0; i < shots.length; i += 4) {
      const four = shots.slice(i, i + 4);
      const sheet = document.createElement('canvas');
      sheet.width = cw * 2 + gap;
      sheet.height = (ch + bar) * Math.ceil(four.length / 2) + gap * (Math.ceil(four.length / 2) - 1);
      const g = sheet.getContext('2d');
      g.fillStyle = '#2b2140';
      g.fillRect(0, 0, sheet.width, sheet.height);
      four.forEach((s, j) => {
        const x = (j % 2) * (cw + gap);
        const y = Math.floor(j / 2) * (ch + bar + gap);
        g.fillStyle = '#fff6fb';
        g.font = '800 26px Nunito, sans-serif';
        g.fillText(s.label, x + 14, y + 31);
        g.drawImage(s.c, x, y + bar);
      });
      const name = `${dir}/sheet-${String(sheets.length + 1).padStart(2, '0')}.jpg`;
      await post(sheet, name, 'image/jpeg', 0.9);
      sheets.push(name);
    }
    return { windows: shots.map((s) => s.label), skipped, sheets };
  },
  overlay(S, g) {
    if (this.quiet || S.open !== 'screens' || S.mode !== 'edit' || Math.abs(S.view.zoom - 1) > 1e-6) return;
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
