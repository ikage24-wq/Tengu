// Capture: pictures and clips, saved straight into the outbox (the player's tv folder, studio/<map>/...):
// the view as it is, the whole map in one picture, a set of close-ups (the map in tiles at twice the game's
// size, for checking every corner), and a short clip (a few seconds, steady 60 fps however slowly it draws).
// (Replaces the scattered recorders and save helpers.)
import { recordCanvas } from '../core/mp4.js';
import { section, slider, button, buttons, note, toggle, picker, h } from '../core/ui.js';
import { MAPS } from '../../../src/data/maps.js';
import { DUNGEONS } from '../../../src/data/dungeons.js';

// The contact sheets' times of day (hours on the game's clock).
const TIMES = [
  { id: 'dawn', label: 'Dawn', hour: 6 },
  { id: 'day', label: 'Day', hour: 12.5 },
  { id: 'dusk', label: 'Dusk', hour: 18.5 },
  { id: 'night', label: 'Night', hour: 23 },
];
const CELL = { w: 420, h: 236, gap: 8, head: 34, rows: 8 };

const stamp = () => {
  const d = new Date();
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`;
};
const blobOf = (canvas, type = 'image/jpeg', q = 0.9) => new Promise((r) => canvas.toBlob(r, type, q));

export default {
  id: 'capture',
  name: 'Capture',
  icon: '◉',
  group: 'output',
  order: 90,
  hint: 'pictures of the view or the whole map, close-up sets, short clips',
  init(S) {
    this.shots = [];
    this.secs = S.store.get('capture:secs', 5);
    this.sheet = S.store.get('capture:sheet', { which: 'dungeon', times: ['dawn', 'day', 'dusk', 'night'] });
  },
  // ---------- contact sheets ----------
  // The maps a contact sheet shows: this one, its dungeon's rooms, a group of the map list, or all of them.
  sheetMaps(S, which) {
    if (which === 'this') return [S.map.id];
    if (which === 'dungeon') {
      const d = Object.values(DUNGEONS).find((dd) => dd.gate === S.map.id || dd.rooms?.includes(S.map.id));
      return d ? [d.gate, ...d.rooms].filter((id) => MAPS[id]) : [S.map.id];
    }
    const list = S.game.maps().filter((m) => !MAPS[m.value]?.set && !m.value.startsWith('zz_'));
    return (which === 'all' ? list : list.filter((m) => m.group === which)).map((m) => m.value);
  },
  // Every map in `ids` at every time in `times`, a row a map, a column a time, eight rows a page: saved into the
  // outbox (studio/sheets/). The map and the clock are put back after.
  async contactSheet(S, { which = this.sheet.which, times = this.sheet.times } = {}) {
    if (this.busy) return null;
    const ids = this.sheetMaps(S, which);
    const cols = TIMES.filter((t) => times.includes(t.id));
    if (!ids.length || !cols.length) return null;
    this.busy = true;
    const back = S.map.id;
    const clock = S.game.clock;
    const st = stamp();
    const name = String(which).replace(/\W+/g, '-').toLowerCase();
    const pages = [];
    S.recording = true;
    try {
      for (let p = 0; p * CELL.rows < ids.length; p++) {
        const rows = ids.slice(p * CELL.rows, (p + 1) * CELL.rows);
        const c = document.createElement('canvas');
        c.width = cols.length * (CELL.w + CELL.gap) + CELL.gap;
        c.height = CELL.head + rows.length * (CELL.h + CELL.gap) + CELL.gap;
        const g = c.getContext('2d');
        g.fillStyle = '#120c18';
        g.fillRect(0, 0, c.width, c.height);
        g.font = '800 16px Nunito, sans-serif';
        g.fillStyle = '#e8ddf6';
        g.textBaseline = 'middle';
        cols.forEach((t, j) => g.fillText(`${t.label} (${String(Math.floor(t.hour)).padStart(2, '0')}:${t.hour % 1 ? '30' : '00'})`, CELL.gap + j * (CELL.w + CELL.gap) + 6, CELL.head / 2));
        for (let i = 0; i < rows.length; i++) {
          const id = rows[i];
          this.busyText = `Contact sheet: ${MAPS[id]?.name ?? id} (${p * CELL.rows + i + 1} of ${ids.length})…`;
          if (S.open === 'capture') S.refreshPanel();
          const gate = Object.values(DUNGEONS).some((d) => d.gate === id);
          const why = S.game.goTo(id, { plain: gate });
          const m = S.game.world.map;
          const mw = m.width ?? S.VW;
          const mh = (m.height ?? Math.max(S.VH, (m.groundY ?? S.VH) + 120)) + 34;
          const k = Math.min(CELL.w / mw, CELL.h / mh);
          // (the game's arrival glow plays on a map's first frames: one drawn and let pass, as the studio does)
          if (!why) {
            const scrap = document.createElement('canvas');
            scrap.width = scrap.height = 8;
            S.game.drawRegion(scrap.getContext('2d'), 0, 0, 8, 8, 1, S.t);
            S.t += 0.7;
          }
          for (let j = 0; j < cols.length; j++) {
            const x0 = CELL.gap + j * (CELL.w + CELL.gap);
            const y0 = CELL.head + CELL.gap + i * (CELL.h + CELL.gap);
            g.fillStyle = '#0c0812';
            g.fillRect(x0, y0, CELL.w, CELL.h);
            if (!why && m.id === id) {
              S.game.setClock(cols[j].hour, null);
              const ox = x0 + (CELL.w - mw * k) / 2;
              const oy = y0 + (CELL.h - mh * k) / 2;
              S.game.drawRegion(g, 0, 0, mw, mh, k, S.t, ox, oy);
              g.setTransform(1, 0, 0, 1, 0, 0);
            }
            // (the map's name over its first picture)
            if (j === 0) {
              const label = `${MAPS[id]?.name ?? id}${why ? ` (couldn’t open: ${why})` : m.id !== id ? ` (opens as ${m.id})` : ''}`;
              g.font = '800 13px Nunito, sans-serif';
              const tw = g.measureText(label).width;
              g.fillStyle = 'rgba(12,8,18,0.78)';
              g.fillRect(x0, y0, tw + 12, 20);
              g.fillStyle = '#ffe9a8';
              g.fillText(label, x0 + 6, y0 + 10);
            }
          }
          await new Promise((res) => setTimeout(res, 0));
        }
        const file = `studio/sheets/${name}-${st}-${p + 1}.jpg`;
        await this.save(S, file, await blobOf(c, 'image/jpeg', 0.86));
        pages.push(file);
        c.width = c.height = 0;
      }
    } finally {
      S.recording = false;
      S.game.setClock(clock.hour, clock.night);
      this.busy = false;
      this.busyText = null;
      S.goTo(back, { keepView: true, keepHistory: true });
    }
    S.log(`Contact sheet: ${ids.length} map${ids.length > 1 ? 's' : ''} at ${cols.length} time${cols.length > 1 ? 's' : ''} of day, ${pages.length} page${pages.length > 1 ? 's' : ''}.`, 'ok');
    S.refreshPanel();
    return { maps: ids.length, times: cols.length, pages };
  },
  keys: [{ key: 'p', label: 'Picture of the view', run: (S) => S.plugins.find((p) => p.id === 'capture').view(S) }],
  async save(S, name, blob) {
    const r = await S.api.out(name, blob);
    if (r.ok) {
      this.shots.unshift(name);
      S.log(`Saved ${name} (${(blob.size / 1e6).toFixed(1)} MB)`, 'ok');
    } else S.log(`Couldn't save ${name}: ${r.why ?? 'no studio server'}`, 'err');
    if (S.open === 'capture') S.refreshPanel();
    return r;
  },
  folder(S) {
    return `studio/${S.map.id}`;
  },
  async view(S) {
    S.render();
    return this.save(S, `${this.folder(S)}/view-${stamp()}.png`, await blobOf(S.canvas, 'image/png'));
  },
  // The whole map at the game's HD size (smaller for a huge map, so the picture stays a sensible size).
  async whole(S) {
    const { w, h: mh } = S.mapSize();
    const k = Math.min(S.SCALE, 7000 / Math.max(w, mh));
    const c = document.createElement('canvas');
    c.width = Math.ceil(w * k);
    c.height = Math.ceil(mh * k);
    const g = c.getContext('2d');
    S.game.drawRegion(g, 0, 0, w, mh, k, S.t);
    const r = await this.save(S, `${this.folder(S)}/whole-${stamp()}.jpg`, await blobOf(c));
    c.width = c.height = 0;
    return r;
  },
  // Close-ups: the map (or only what's in view) in tiles, each at twice the game's size.
  async closeups(S, { onlyView = false } = {}) {
    const k = S.SCALE * 2;
    const tw = S.W / k;
    const th = S.H / k;
    const area = onlyView ? S.viewRect() : { x: 0, y: 0, ...S.mapSize() };
    if (!onlyView) {
      area.w = area.w;
      area.h = area.h;
    }
    const cols = Math.ceil(area.w / tw);
    const rows = Math.ceil(area.h / th);
    const c = document.createElement('canvas');
    c.width = S.W;
    c.height = S.H;
    const g = c.getContext('2d');
    const st = stamp();
    S.log(`Close-ups: ${cols * rows} tiles of ${Math.round(tw)} × ${Math.round(th)}…`);
    for (let r = 0; r < rows; r++) {
      for (let q = 0; q < cols; q++) {
        g.setTransform(1, 0, 0, 1, 0, 0);
        g.fillStyle = '#0c0812';
        g.fillRect(0, 0, c.width, c.height);
        S.game.drawRegion(g, area.x + q * tw, area.y + r * th, tw, th, k, S.t);
        await this.save(S, `${this.folder(S)}/close-${st}-r${r + 1}c${q + 1}.jpg`, await blobOf(c, 'image/jpeg', 0.9));
        await new Promise((res) => setTimeout(res, 30));
      }
    }
    c.width = c.height = 0;
  },
  // A short clip of the view: time runs at a steady 60 fps (the world too, if Simulate is on).
  async clip(S) {
    if (this.busy) return;
    this.busy = true;
    S.refreshPanel();
    const frames = Math.round(this.secs * 60);
    S.recording = true;
    try {
      const blob = await recordCanvas(
        S.canvas,
        frames,
        () => {
          if (S.sim) S.game.step(1 / 60);
          S.t += 1 / 60;
          S.render();
        },
        { onProgress: (u) => this.bar && (this.bar.style.width = `${Math.round(u * 100)}%`) },
      );
      await this.save(S, `${this.folder(S)}/clip-${stamp()}.mp4`, blob);
    } catch (e) {
      S.log(`The clip failed: ${e.message}`, 'err');
    }
    S.recording = false;
    this.busy = false;
    S.refreshPanel();
  },
  panel(S, el) {
    this.bar = h('i');
    el.append(
      section('Pictures', [
        buttons(button('The view (P)', () => this.view(S), { kind: 'main' }), button('The whole map', () => this.whole(S))),
        buttons(button('Close-ups of the whole map', () => this.closeups(S)), button('Close-ups of the view', () => this.closeups(S, { onlyView: true }))),
        note('Close-ups are the map in tiles at twice the game size, for checking every corner. Everything goes to your tv folder, under studio and the map.'),
      ]),
      section('Clip', [
        slider('Length', { min: 2, max: 10, step: 1, get: () => this.secs, set: (v) => ((this.secs = v), S.store.set('capture:secs', v)), fmt: (v) => `${v} s` }),
        buttons(button(this.busy ? 'Recording…' : 'Record a clip of the view', () => this.clip(S), { kind: 'main' })),
        h('div', { class: 'progress' }, this.bar),
        note('Steady 60 fps, normal MP4. Turn on Simulate in the top bar to have the monsters act in it; Animate to have the room sway and flicker.'),
      ]),
      section('Contact sheets', [
        picker('Maps', [
          { value: 'this', label: 'This map' },
          { value: 'dungeon', label: 'This map’s dungeon' },
          ...[...new Set(S.game.maps().map((m) => m.group))].map((gr) => ({ value: gr, label: gr })),
          { value: 'all', label: 'Every map' },
        ], () => this.sheet.which, (v) => ((this.sheet.which = v), S.store.set('capture:sheet', this.sheet), S.refreshPanel()), { search: false }),
        ...TIMES.map((t) => toggle(t.label, () => this.sheet.times.includes(t.id), (v) => {
          this.sheet.times = v ? [...new Set([...this.sheet.times, t.id])] : this.sheet.times.filter((x) => x !== t.id);
          S.store.set('capture:sheet', this.sheet);
        })),
        buttons(button(this.busy && this.busyText ? this.busyText : `Make the sheet (${this.sheetMaps(S, this.sheet.which).length} maps)`, () => this.contactSheet(S), { kind: 'main', whole: true })),
        note('Each map whole, at each time of day, a row a map: eight maps a page, into your tv folder under studio/sheets. Good for seeing a dungeon or a whole area together.'),
      ]),
      section('Saved this session', [this.shots.length ? h('div', { class: 'shots' }, this.shots.slice(0, 20).map((n) => h('div', {}, h('a', { href: S.api.outUrl(n), target: '_blank' }, n)))) : note('Nothing yet.')]),
    );
  },
};
