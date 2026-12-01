// Library: the art library (docs/library.md), every theme's props, backgrounds and effects, to browse and to add to
// the game later. Its board takes over the view (like the Art tool's bench), drawn by the game's own painters:
//   Props        every prop at the game's size (zoom in for detail), filtered by category, tags, season and time of
//                day; one picked: its colour variations, its seasons and night look, how readable it is, moving with
//                Rig 2's props toolkit when it moves (swinging, spinning, swaying, breaking)
//   Backgrounds  a set scrolling in parallax at dawn, day, golden hour, dusk and night, in each of its seasons
//   Effects      every effect playing
//   Draft more   the theme's generators (gen.js) drafting new ones from new seeds, judged at the game's size (the
//                unreadable never shown), hearted, bred (More like the hearted); Keep saves one into the theme
//   Art bible    a sheet of the theme (its palette, every prop, its backgrounds at four times of day, its effects)
//                into the outbox
// Add to game copies a prop into src/data/pieces, an effect into src/data/fx, a background set into
// src/data/backdrops; it never places anything in a map (the player does, in the Room tool).
import { THEMES, PACKS } from '../../../src/data/library/index.js';
import { section, toggle, slider, picker, button, buttons, note, facts, text, h } from '../core/ui.js';
import { HOURS, HOUR_NAMES, SEASONS, themeList, itemsOf, kindOf, paletteOf, counts, propsView, passes, looksOf, variations, seasonsOfBg, studioNames, renameRamps, draftOne, moreLike, variantsOf, hazeOf, EXTRA_PACK } from '../core/library.js';
import { usePalette, forgetLibrary, propPic, drawPic, drawGlow, propThumb, BACKS, bgPainter, drawFx, fxCost } from '../core/librarydraw.js';
import { moveWorld, moverFor, drawMoved, MOVE_WORDS, MOVE_KINDS } from '../core/librarymove.js';
import { libraryFolders, loadTheme, keepDraft, unkeep, propToGame, propOutOfGame, fxToGame, fxOutOfGame, bgToGame, bgOutOfGame, saveItem } from '../core/libraryio.js';
import { bibleSheet } from '../core/librarybible.js';
import { readability } from '../core/readable.js';
import { rngOf } from '../core/gen.js';

const TABS = [['props', 'Props'], ['backgrounds', 'Backgrounds'], ['fx', 'Effects'], ['draft', 'Draft more'], ['bible', 'Art bible']];
const READ_MIN = 55;
const BW = 640;
const GAP = 10;
const SMALL = 0.1875; // the five hours' little windows: 120 x 67.5
const FX_PAGE = 24;
const chips = (opts, on, pick) => h('div', { class: 'chips', style: { margin: '3px 0' } }, opts.map(([v, label, title]) => h('span', { class: `chip${on(v) ? ' on' : ''}`, title, onClick: () => pick(v) }, label)));
const swatch = (cols, title) => h('span', { title, style: { display: 'inline-flex', gap: '1px', margin: '0 6px 3px 0', verticalAlign: 'middle' } }, cols.map((c) => h('i', { style: { display: 'inline-block', width: '11px', height: '12px', borderRadius: '2px', background: c } })));
const sub = (t) => h('div', { class: 'subhead', style: { margin: '6px 0 2px', fontWeight: 800, fontSize: '11px', color: '#bfb2d4' } }, t);
const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const trim = (ctx, s, w) => {
  let t = String(s ?? '');
  while (t.length > 3 && ctx.measureText(t).width > w) t = t.slice(0, -2);
  return t === String(s ?? '') ? t : `${t.trimEnd()}…`;
};
function roundRect(ctx, x, y, w, hh, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + hh, r);
  ctx.arcTo(x + w, y + hh, x, y + hh, r);
  ctx.arcTo(x, y + hh, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export default {
  id: 'library',
  name: 'Library',
  icon: '❖',
  group: 'make',
  order: 12,
  hint: "the art library: every theme's props, backgrounds and effects, drafted, kept, added to the game",
  init(S) {
    this.S = S;
    this.folders = {};
    this.themes = themeList(THEMES, PACKS, {});
    this.themeId = S.store.get('library:theme', '_sample');
    this.tab = S.store.get('library:tab', 'props');
    this.th = null;
    this.gen = null;
    this.items = { props: [], backgrounds: [], fx: [] };
    this.palette = {};
    this.sel = { prop: null, bg: null, fx: null, draft: 0 };
    this.vari = 0;
    this.f = { cat: '', tags: new Set(), season: 'any', time: 'any', q: '', back: S.store.get('library:back', 'dusk') };
    this.fxf = { cat: '', element: '', q: '', page: 0 };
    this.bgOpt = { hour: 'day', season: 'all', play: true, speed: 1, all: true, guide: false };
    this.fxOpt = { play: true, speed: 1 };
    this.moving = S.store.get('library:moving', true);
    this.dr = { fam: null, seed: 1, options: null, hearted: new Set(), hidden: 0, n: 0 };
    this.added = [];
    // (colour ramps this session brought into the game: taken out again with the last thing that paints with them)
    this.rampsIn = new Set();
    this.kept = [];
    this.cells = [];
    this.painters = new Map();
    this.thumbs = new Map();
    this.reads = new Map();
    this.costs = new Map();
    this.clock = 0;
    this.cam = 0;
    this.W = null;
    this.movers = new Map();
    this.sheet = null;
    this.stage = {
      owner: this,
      zoomMax: 8,
      draw: (S2, ctx) => this.drawStage(S2, ctx),
      bounds: () => this.bounds(),
    };
  },
  async onOpen(S) {
    this.view0 = { ...S.view };
    S.stage = this.stage;
    if (!this.started) {
      this.started = true;
      this.folders = await libraryFolders(S.api);
      this.themes = themeList(THEMES, PACKS, this.folders);
      await this.openTheme(S, this.themes.some((t) => t.id === this.themeId) ? this.themeId : '_sample');
    } else {
      this.relayout(S);
      S.fit();
    }
    this.animate(S);
  },
  onClose(S) {
    if (S.stage === this.stage) S.stage = null;
    if (this.raf) cancelAnimationFrame(this.raf);
    this.raf = 0;
    if (this.view0) Object.assign(S.view, this.view0);
    S.keepInside();
    S.emit('view');
    S.redraw();
  },
  // ---------- the theme ----------
  async openTheme(S, id, again = false) {
    this.themeId = id;
    S.store.set('library:theme', id);
    this.th = null;
    this.gen = null;
    this.err = null;
    this.items = { props: [], backgrounds: [], fx: [] };
    this.palette = {};
    this.sel = { prop: null, bg: null, fx: null, draft: 0 };
    this.vari = 0;
    this.f.cat = '';
    this.f.tags = new Set();
    this.dr = { fam: null, seed: 1, options: null, hearted: new Set(), hidden: 0, n: 0 };
    // (an art bible made of another theme isn't this one's)
    this.sheet = null;
    this.sheetName = null;
    this.forgetPictures();
    const info = this.info();
    if (!this.folders[id]?.index) {
      this.relayout(S);
      S.fit();
      S.refreshPanel();
      return;
    }
    this.loading = true;
    S.refreshPanel();
    const r = await loadTheme(id, { again });
    if (this.themeId !== id) return;
    this.loading = false;
    if (!r.th) {
      this.err = r.error;
      S.log(`${info?.name ?? id}: ${r.error}`, 'err');
    } else {
      this.th = r.th;
      this.gen = r.gen;
      this.genErr = r.error;
      this.palette = paletteOf(r.th);
      usePalette(id, this.palette);
      this.items = itemsOf(r.th);
      this.sel.prop = this.items.props[0]?.id ?? null;
      this.sel.bg = this.items.backgrounds[0]?.id ?? null;
      this.sel.fx = this.items.fx[0]?.id ?? null;
      this.dr.fam = this.families()[0]?.id ?? null;
      S.log(`Opened ${r.th.name ?? info?.name ?? id}: ${plural(this.items.props.length, 'prop')}, ${plural(this.items.backgrounds.length, 'background')}, ${plural(this.items.fx.length, 'effect')}.`, 'ok');
    }
    this.relayout(S);
    S.fit();
    S.refreshPanel();
  },
  forgetPictures() {
    forgetLibrary();
    for (const p of this.painters.values()) p.forget();
    this.painters.clear();
    this.thumbs.clear();
    this.reads.clear();
    this.costs.clear();
    this.movers = new Map();
    this.W = null;
  },
  info() {
    return this.themes.find((t) => t.id === this.themeId) ?? null;
  },
  families() {
    return (this.gen?.FAMILIES ? [...this.gen.FAMILIES] : []).filter((f) => f && typeof f.draft === 'function');
  },
  themeName() {
    return this.th?.name ?? this.info()?.name ?? this.themeId;
  },
  // ---------- what's shown ----------
  shownProps() {
    const f = this.f;
    return propsView(this.items.props, { season: f.season, time: f.time }).filter((p) => passes(p, { cat: f.cat, tags: [...f.tags], q: f.q }));
  },
  shownFx() {
    return this.items.fx.filter((x) => passes(x, { cat: this.fxf.cat, element: this.fxf.element, q: this.fxf.q }));
  },
  prop() {
    return this.items.props.find((p) => p.id === this.sel.prop) ?? null;
  },
  bg() {
    return this.items.backgrounds.find((b) => b.id === this.sel.bg) ?? null;
  },
  fx() {
    return this.items.fx.find((x) => x.id === this.sel.fx) ?? null;
  },
  painter(bg, key = bg.id) {
    if (!this.painters.has(key)) this.painters.set(key, bgPainter(bg, this.themeId, this.palette));
    return this.painters.get(key);
  },
  varOf(p) {
    if (!p || p.id !== this.sel.prop || !this.vari) return {};
    const v = variations(p, this.palette)[this.vari];
    return v ? { a: v.a, b: v.b } : {};
  },
  pic(p, part = 'all') {
    return propPic(p, this.themeId, this.palette, { ...this.varOf(p), part });
  },
  // ---------- the board ----------
  relayout(S) {
    this.cells = [];
    if (this.tab === 'props') {
      const rows = [];
      let row = [];
      let x = 0;
      const sized = this.shownProps().map((p) => {
        const pic = this.pic(p);
        const [x0, y0, x1, y1] = pic.box;
        return { p, pic, w: Math.max(64, Math.min(240, x1 - x0 + 26)), hh: Math.max(58, y1 - y0 + 36) };
      });
      // (the board as wide as it needs to be about the view's shape: a big theme fills the screen, not a column)
      const area = sized.reduce((a, q) => a + (q.w + GAP) * (q.hh + GAP), 0);
      const bw = Math.max(BW, Math.min(2400, Math.sqrt(area * 1.9)));
      for (const { p, pic, w, hh } of sized) {
        if (x + w > bw && row.length) {
          rows.push(row);
          row = [];
          x = 0;
        }
        row.push({ item: p, x, w, hh, box: pic.box });
        x += w + GAP;
      }
      if (row.length) rows.push(row);
      let y = 0;
      for (const r of rows) {
        const rh = Math.max(...r.map((c) => c.hh));
        for (const c of r) {
          const [x0, y0, x1] = c.box;
          const hang = c.item.rests === 'hang' || c.item.rests === 'ceiling';
          this.cells.push({ ...c, y, h: rh, ax: c.x + c.w / 2 - (x0 + x1) / 2, ay: hang ? y + 7 - Math.min(0, y0) : y + rh - 20, hang });
        }
        y += rh + GAP;
      }
      this.remakeMovers(S);
    } else if (this.tab === 'fx') {
      // (a page at a time: a folder of hundreds of effects never plays them all at once)
      const list = this.shownFx();
      this.fxf.page = Math.max(0, Math.min(this.fxf.page, Math.ceil(list.length / FX_PAGE) - 1));
      list.slice(this.fxf.page * FX_PAGE, (this.fxf.page + 1) * FX_PAGE).forEach((fx, i) => this.cells.push({ item: fx, x: (i % 4) * 160, y: Math.floor(i / 4) * 122, w: 150, h: 112, phase: i * 0.37 }));
    } else if (this.tab === 'draft') {
      (this.dr.options ?? []).forEach((o, i) => this.cells.push({ item: o.item, opt: o, i, x: (i % 3) * 214, y: Math.floor(i / 3) * 184, w: 204, h: 174 }));
    } else if (this.tab === 'backgrounds') {
      this.cells.push({ hour: null, x: 0, y: 0, w: 640, h: 360 });
      if (this.bgOpt.all) HOURS.forEach((hr, i) => this.cells.push({ hour: hr, x: i * 130, y: 384, w: 640 * SMALL, h: 360 * SMALL }));
    }
    S.redraw();
  },
  // (the moving props: one Rig 2 world, a mover for each shown prop that moves)
  remakeMovers(S) {
    this.movers = new Map();
    this.W = null;
    if (!this.moving || this.tab !== 'props') return;
    this.W = moveWorld(7);
    for (const c of this.cells) {
      const p = c.item;
      if (!p.moves?.kind) continue;
      const box = (p.moves.parts ? this.pic(p, 'moving') : this.pic(p)).box;
      const mv = moverFor(this.W, p, c.ax, c.ay, box);
      if (mv) this.movers.set(p.id, mv);
    }
    if (this.movers.size) this.W.preroll?.(1.5);
    this.animate(S);
  },
  bounds() {
    if (this.tab === 'bible' && this.sheet) return { x: -10, y: -10, w: this.sheet.width / 2 + 20, h: this.sheet.height / 2 + 20 };
    if (this.tab === 'backgrounds') return { x: -10, y: -14, w: 660, h: this.bgOpt.all ? 470 : 384 };
    const b = this.cells.reduce((m, c) => ({ w: Math.max(m.w, c.x + c.w), h: Math.max(m.h, c.y + c.h) }), { w: BW, h: 200 });
    return { x: -10, y: -10, w: Math.max(BW, b.w) + 20, h: b.h + 20 };
  },
  drawStage(S, ctx) {
    const b = this.bounds();
    ctx.fillStyle = '#140e1c';
    ctx.fillRect(b.x - 2000, b.y - 2000, b.w + 4000, b.h + 4000);
    ctx.font = '700 8px Nunito, sans-serif';
    ctx.textBaseline = 'alphabetic';
    if (!this.folders[this.themeId]?.index) return this.drawNotBuilt(ctx);
    if (this.loading) return this.say(ctx, 'Loading the theme…');
    if (this.err) return this.say(ctx, `This theme doesn't load yet: ${this.err}`);
    if (this.tab === 'props') this.drawProps(ctx);
    else if (this.tab === 'backgrounds') this.drawBgs(ctx);
    else if (this.tab === 'fx') this.drawFxBoard(ctx);
    else if (this.tab === 'draft') this.drawDrafts(ctx);
    else if (this.tab === 'bible') {
      if (this.sheet) ctx.drawImage(this.sheet, 0, 0, this.sheet.width / 2, this.sheet.height / 2);
      else this.say(ctx, 'Make the sheet (in the panel): it shows here and goes into the outbox.');
    }
  },
  say(ctx, msg) {
    ctx.fillStyle = '#bfb2d4';
    ctx.font = '700 10px Nunito, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(msg, 8, 30);
  },
  drawNotBuilt(ctx) {
    const t = this.info();
    ctx.textAlign = 'left';
    ctx.fillStyle = '#efe6ff';
    ctx.font = '800 16px Nunito, sans-serif';
    ctx.fillText(t?.name ?? this.themeId, 8, 26);
    ctx.font = '700 9px Nunito, sans-serif';
    ctx.fillStyle = '#bfb2d4';
    ctx.fillText(`${t?.packName ?? ''} · ${t?.mood ?? ''}`, 8, 42);
    ctx.fillText('Not built yet: its pack session fills it (props, backgrounds, effects, generators).', 8, 58);
    (t?.keys ?? []).forEach((c, i) => {
      roundRect(ctx, 8 + i * 70, 72, 60, 40, 6);
      ctx.fillStyle = c;
      ctx.fill();
    });
  },
  drawProps(ctx) {
    const back = BACKS[this.f.back] ?? BACKS.dusk;
    const lit = this.f.back === 'dusk' || this.f.back === 'night';
    if (!this.cells.length) return this.say(ctx, this.items.props.length ? 'Nothing matches: loosen the filters.' : 'No props in this theme yet: Draft more makes some.');
    for (const c of this.cells) {
      if (!this.inView(c)) continue;
      const p = c.item;
      const on = p.id === this.sel.prop;
      roundRect(ctx, c.x, c.y, c.w, c.h, 5);
      ctx.fillStyle = back;
      ctx.fill();
      ctx.lineWidth = on ? 1.4 : 0.6;
      ctx.strokeStyle = on ? '#ffd98a' : 'rgba(255,255,255,0.1)';
      ctx.stroke();
      if (!c.hang) {
        ctx.fillStyle = 'rgba(0,0,0,0.12)';
        ctx.fillRect(c.x + 3, c.ay, c.w - 6, c.h - (c.ay - c.y) - 14);
      }
      ctx.save();
      ctx.beginPath();
      ctx.rect(c.x + 1, c.y + 1, c.w - 2, c.h - 14);
      ctx.clip();
      ctx.translate(c.ax, c.ay);
      const mv = this.movers.get(p.id);
      const pose = mv?.pose() ?? null;
      const pic = this.pic(p);
      if (lit) drawGlow(ctx, pic.glow, 0.9 * (pose?.glow ?? 1));
      if (p.moves?.parts && mv) {
        drawPic(ctx, this.pic(p, 'still'));
        drawMoved(ctx, pose, mv.pivot, () => drawPic(ctx, this.pic(p, 'moving')));
      } else drawMoved(ctx, pose, mv?.pivot ?? [0, 0], () => drawPic(ctx, pic));
      if (on && p.moves?.kind) this.drawRig(ctx, p, mv);
      ctx.restore();
      ctx.textAlign = 'center';
      ctx.font = '700 7px Nunito, sans-serif';
      ctx.fillStyle = on ? '#ffd98a' : '#d8cfe6';
      ctx.fillText(trim(ctx, p.name ?? p.id, c.w - 6), c.x + c.w / 2, c.y + c.h - 4.5);
      const tag = p.time === 'night' ? 'night' : p.season && p.season !== 'all' ? p.season : p.moves ? 'moves' : '';
      if (tag) {
        ctx.textAlign = 'left';
        ctx.font = '800 5.5px Nunito, sans-serif';
        ctx.fillStyle = 'rgba(255,217,138,0.8)';
        ctx.fillText(tag, c.x + 4, c.y + 8);
      }
    }
  },
  // (is a cell on the screen now? the rest aren't drawn)
  inView(c) {
    const v = this.S?.viewRect?.();
    return !v || (c.x < v.x + v.w && c.x + c.w > v.x && c.y < v.y + v.h && c.y + c.h > v.y);
  },
  drawBgs(ctx) {
    const bg = this.bg();
    if (!bg) return this.say(ctx, 'No backgrounds in this theme yet.');
    const P = this.painter(bg);
    const o = this.bgOpt;
    P.draw(ctx, 0, 0, { hour: o.hour, season: o.season, camX: this.cam, time: this.clock, res: 2, guide: o.guide });
    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.lineWidth = 0.6;
    ctx.strokeRect(0, 0, 640, 360);
    ctx.textAlign = 'left';
    ctx.font = '800 8px Nunito, sans-serif';
    ctx.fillStyle = '#efe6ff';
    ctx.fillText(`${bg.name ?? bg.id}: ${HOUR_NAMES[o.hour]}${o.season !== 'all' ? `, ${o.season}` : ''}`, 0, -4);
    if (!o.all) return;
    for (const c of this.cells.filter((q) => q.hour)) {
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.scale(SMALL, SMALL);
      P.draw(ctx, 0, 0, { hour: c.hour, season: o.season, camX: this.cam, time: this.clock, res: 0.5 });
      ctx.restore();
      ctx.lineWidth = c.hour === o.hour ? 1.4 : 0.6;
      ctx.strokeStyle = c.hour === o.hour ? '#ffd98a' : 'rgba(255,255,255,0.15)';
      ctx.strokeRect(c.x, c.y, c.w, c.h);
      ctx.fillStyle = c.hour === o.hour ? '#ffd98a' : '#d8cfe6';
      ctx.font = '700 7px Nunito, sans-serif';
      ctx.fillText(HOUR_NAMES[c.hour], c.x, c.y - 3);
    }
  },
  drawFxBoard(ctx) {
    if (!this.cells.length) return this.say(ctx, this.items.fx.length ? 'Nothing matches.' : 'No effects in this theme yet.');
    for (const c of this.cells) {
      if (!this.inView(c)) continue;
      const fx = c.item;
      const on = fx.id === this.sel.fx;
      roundRect(ctx, c.x, c.y, c.w, c.h, 5);
      const g = ctx.createLinearGradient(0, c.y, 0, c.y + c.h);
      g.addColorStop(0, '#2c2140');
      g.addColorStop(1, '#3a2a4c');
      ctx.fillStyle = g;
      ctx.fill();
      ctx.lineWidth = on ? 1.4 : 0.6;
      ctx.strokeStyle = on ? '#ffd98a' : 'rgba(255,255,255,0.1)';
      ctx.stroke();
      const fy = c.y + c.h - 26;
      ctx.fillStyle = 'rgba(0,0,0,0.18)';
      ctx.beginPath();
      ctx.ellipse(c.x + c.w / 2, fy, 30, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.save();
      ctx.beginPath();
      ctx.rect(c.x + 1, c.y + 1, c.w - 2, c.h - 14);
      ctx.clip();
      const t = this.fxOpt.play ? this.clock * this.fxOpt.speed + c.phase : (fx.dur ?? 1) * 0.4;
      drawFx(ctx, fx, t, c.x + c.w / 2, fy);
      ctx.restore();
      ctx.textAlign = 'center';
      ctx.font = '700 7px Nunito, sans-serif';
      ctx.fillStyle = on ? '#ffd98a' : '#d8cfe6';
      ctx.fillText(trim(ctx, `${fx.name ?? fx.id}${fx.loop ? ' (loops)' : ''}`, c.w - 6), c.x + c.w / 2, c.y + c.h - 4.5);
    }
  },
  drawDrafts(ctx) {
    if (!this.families().length) return this.say(ctx, 'This theme has no generators (gen.js) yet.');
    if (!this.cells.length) return this.say(ctx, 'Draft six (in the panel): the drafts show here, twice the game size.');
    for (const c of this.cells) {
      const o = c.opt;
      const on = c.i === this.sel.draft;
      roundRect(ctx, c.x, c.y, c.w, c.h, 5);
      ctx.fillStyle = BACKS[this.f.back] ?? BACKS.dusk;
      ctx.fill();
      ctx.lineWidth = on ? 1.4 : 0.6;
      ctx.strokeStyle = on ? '#ffd98a' : 'rgba(255,255,255,0.1)';
      ctx.stroke();
      ctx.save();
      ctx.beginPath();
      ctx.rect(c.x + 1, c.y + 1, c.w - 2, c.h - 16);
      ctx.clip();
      if (o.kind === 'prop') {
        const pic = propPic({ ...o.item, id: o.key }, this.themeId, this.palette);
        const [x0, y0, x1, y1] = pic.box;
        const k = Math.min(2, (c.w - 16) / (x1 - x0), (c.h - 30) / (y1 - y0));
        const hang = o.item.rests === 'hang';
        ctx.translate(c.x + c.w / 2 - ((x0 + x1) / 2) * k, hang ? c.y + 10 - y0 * k : c.y + c.h - 26);
        ctx.scale(k, k);
        if (this.f.back === 'dusk' || this.f.back === 'night') drawGlow(ctx, pic.glow, 0.9);
        drawPic(ctx, pic);
      } else if (o.kind === 'background') {
        const s = (c.w - 8) / 640;
        ctx.translate(c.x + 4, c.y + 8);
        ctx.scale(s, s);
        this.painter(o.item, o.key).draw(ctx, 0, 0, { hour: this.bgOpt.hour, season: 'all', camX: this.cam, time: this.clock, res: 0.7 });
      } else if (o.kind === 'fx') drawFx(ctx, o.item, this.clock + c.i * 0.3, c.x + c.w / 2, c.y + c.h - 30);
      ctx.restore();
      ctx.textAlign = 'left';
      ctx.font = '700 7px Nunito, sans-serif';
      ctx.fillStyle = on ? '#ffd98a' : '#d8cfe6';
      ctx.fillText(trim(ctx, o.item.name ?? o.item.id, c.w - 52), c.x + 4, c.y + c.h - 4.5);
      ctx.textAlign = 'right';
      ctx.fillStyle = o.read == null ? '#d8cfe6' : o.read.score >= 80 ? '#8fe0a8' : '#ffc76b';
      ctx.fillText(`${o.read ? o.read.score : ''}${this.dr.hearted.has(c.i) ? '  ♥' : ''}`, c.x + c.w - 4, c.y + c.h - 4.5);
    }
  },
  // ---------- the pointer: pick what's under it ----------
  onPointer(S, e) {
    if (this.rigPointer(S, e)) return true;
    if (e.type !== 'down' || e.button !== 0) return false;
    const c = this.cells.find((q) => e.x >= q.x && e.x <= q.x + q.w && e.y >= q.y && e.y <= q.y + q.h);
    if (!c) return false;
    if (this.tab === 'props') {
      if (this.sel.prop !== c.item.id) this.vari = 0;
      this.sel.prop = c.item.id;
      if (e.alt || e.shift) this.movers.get(c.item.id)?.kick(e.shift ? 90 : 30);
    } else if (this.tab === 'fx') this.sel.fx = c.item.id;
    else if (this.tab === 'draft') this.sel.draft = c.i;
    else if (this.tab === 'backgrounds' && c.hour) this.bgOpt.hour = c.hour;
    S.refreshPanel();
    S.redraw();
    return true;
  },
  // ---------- animation: only while something plays ----------
  needsTick() {
    if (this.tab === 'props') return this.moving && this.movers.size > 0;
    if (this.tab === 'backgrounds') return this.bgOpt.play && Boolean(this.bg());
    if (this.tab === 'fx') return this.fxOpt.play && this.cells.length > 0;
    if (this.tab === 'draft') return (this.dr.options ?? []).some((o) => o.kind !== 'prop') && this.bgOpt.play;
    return false;
  },
  animate(S) {
    if (this.raf || !this.needsTick() || S.open !== 'library') return;
    let last = performance.now();
    const step = (now) => {
      this.raf = 0;
      if (S.open !== 'library' || !this.needsTick()) return;
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      this.clock += dt;
      if (this.tab === 'backgrounds' || this.tab === 'draft') this.cam += dt * 36 * this.bgOpt.speed;
      if (this.W) this.W.step(dt);
      S.redraw();
      this.raf = requestAnimationFrame(step);
    };
    this.raf = requestAnimationFrame(step);
  },
  setTab(S, t) {
    this.tab = t;
    S.store.set('library:tab', t);
    this.relayout(S);
    S.fit();
    S.refreshPanel();
    this.animate(S);
  },
  // ---------- the panel ----------
  panel(S, el) {
    const info = this.info();
    const groups = [...new Set(this.themes.map((t) => t.packName))];
    const built = this.themes.filter((t) => t.built && !t.id.startsWith('_')).length;
    const all = this.themes.filter((t) => !t.id.startsWith('_')).length;
    const opts = groups.flatMap((g) => this.themes.filter((t) => t.packName === g).map((t) => ({ value: t.id, label: `${t.name}${t.built ? '' : '  (not built yet)'}`, group: g })));
    const th = this.th;
    const pal = Object.entries(this.palette);
    el.append(section('Theme', [
      picker('Theme', opts, () => this.themeId, (v) => this.openTheme(S, v), { search: true }),
      info ? facts([['Pack', info.packName], ['Mood', th?.mood ?? info.mood], ['Built', this.folders[this.themeId]?.index ? `yes: ${plural(this.items.props.length, 'prop')}, ${plural(this.items.backgrounds.length, 'background')}, ${plural(this.items.fx.length, 'effect')}` : 'not yet'], ['Generators', this.families().length ? `${plural(this.families().length, 'family', 'families')}: ${this.families().slice(0, 6).map((f) => f.name ?? f.id).join(', ')}${this.families().length > 6 ? '…' : ''}` : this.genErr ?? 'none yet']]) : null,
      pal.length ? h('div', { style: { margin: '4px 0' } }, pal.map(([k, cols]) => h('div', { style: { display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px' } }, swatch(cols, k), h('span', {}, k)))) : null,
      info?.keys?.length ? h('div', { style: { fontSize: '11px', margin: '2px 0' } }, 'Key colours ', swatch(info.keys, 'the theme list’s key colours')) : null,
      buttons(button('Look again', async () => {
        this.folders = await libraryFolders(S.api);
        this.themes = themeList(THEMES, PACKS, this.folders);
        await this.openTheme(S, this.themeId, true);
      }, { title: 'Read the library again (new themes, new items)' })),
      note(`${built} of ${all} themes built so far (plus the ${EXTRA_PACK.toLowerCase()}).`),
    ], { id: 'library-theme' }));
    if (!th) return;
    el.append(chips(TABS, (v) => v === this.tab, (v) => this.setTab(S, v)));
    if (this.tab === 'props') this.propsPanel(S, el);
    else if (this.tab === 'backgrounds') this.bgPanel(S, el);
    else if (this.tab === 'fx') this.fxPanel(S, el);
    else if (this.tab === 'draft') this.draftPanel(S, el);
    else if (this.tab === 'bible') this.biblePanel(S, el);
    this.addedPanel(S, el);
  },
  thumb(key, make) {
    if (!this.thumbs.has(key)) this.thumbs.set(key, make());
    return this.thumbs.get(key);
  },
  propsPanel(S, el) {
    const f = this.f;
    const all = this.items.props;
    const shown = this.shownProps();
    const re = () => (this.relayout(S), S.fit(), S.refreshPanel());
    el.append(section(`Show: ${shown.length} of ${all.length}`, [
      sub('Category'),
      chips([['', 'all'], ...counts(all, (p) => p.cat ?? 'Other').map(([c, n]) => [c, `${c} ${n}`])], (v) => f.cat === v, (v) => ((f.cat = v), re())),
      sub('Tags (all of the picked)'),
      chips(counts(all, (p) => p.tags).slice(0, 40).map(([t, n]) => [t, `${t} ${n}`]), (v) => f.tags.has(v), (v) => (f.tags.has(v) ? f.tags.delete(v) : f.tags.add(v), re())),
      sub('Season'),
      chips([['any', 'any'], ...SEASONS.map((s) => [s, s, `the theme as it looks in ${s}`])], (v) => f.season === v, (v) => ((f.season = v), re())),
      sub('Time of day'),
      chips([['any', 'any'], ['day', 'day'], ['night', 'night', 'night looks in place of the day ones']], (v) => f.time === v, (v) => ((f.time = v), re())),
      text('Find', { get: () => f.q, set: (v) => ((f.q = v.trim()), re()), placeholder: 'words in names or tags' }),
      sub('Behind them'),
      chips(Object.keys(BACKS).map((k) => [k, k]), (v) => f.back === v, (v) => ((f.back = v), S.store.set('library:back', v), S.redraw(), S.refreshPanel())),
      toggle('Show them moving (Rig 2)', () => this.moving, (v) => ((this.moving = v), S.store.set('library:moving', v), this.remakeMovers(S), S.redraw()), 'swinging, spinning, swaying, breaking: the props toolkit with a breeze'),
      buttons(
        button('Game size', () => this.zoomOn(S, 1), { title: '100%: exactly as big as the game shows it' }),
        button('Zoomed', () => this.zoomOn(S, 4), { title: '400% on the picked prop' }),
        button('All', () => S.fit()),
      ),
      note('Click a prop to pick it. Alt+click nudges a moving one, Shift+click hits it (a breakable one breaks).'),
    ], { id: 'library-show' }));
    const p = this.prop();
    if (!p) return;
    const vs = variations(p, this.palette);
    const v = vs[this.vari] ?? vs[0];
    const looks = looksOf(p, all);
    const rkey = `${p.id}:${this.vari}`;
    if (!this.reads.has(rkey)) {
      const data = renameRamps(p, studioNames(p, this.themeId, this.palette));
      const sv = this.varOf(p);
      const ren = (n) => (n && this.palette[n] ? `lib:${this.themeId}:${n}` : n);
      try {
        this.reads.set(rkey, readability({ ...data, ...(sv.a ? { main: ren(sv.a) } : {}), ...(sv.b ? { accent: ren(sv.b) } : {}) }));
      } catch (e) {
        this.reads.set(rkey, { score: 0, notes: [`couldn't judge it: ${e.message}`] });
      }
    }
    const read = this.reads.get(rkey);
    const mv = this.movers.get(p.id);
    el.append(section(`Picked: ${p.name ?? p.id}`, [
      facts([
        ['Category', `${p.cat ?? '—'}${p.rests ? ` · rests on the ${p.rests}` : ''}`],
        ['Tags', (p.tags ?? []).join(', ') || '—'],
        ['Season', `${p.season ?? 'all'}${p.time ? ` · ${p.time}` : ''}${p.variantOf ? ` (a look of ${p.variantOf})` : ''}`],
        ['Size', p.size ? `${p.size[0]} × ${p.size[1]} game px` : '—'],
        ['Detail', `${p.shapes.length} shapes`],
        ['Moves', p.moves?.kind ? `${MOVE_WORDS[p.moves.kind] ?? p.moves.kind}` : 'no'],
        p.family ? ['Drafted', `${p.family}, seed ${p.seed}`] : null,
        ['Readable', `${read.score}/100${read.notes.length ? ` (${read.notes.join('; ')})` : ''}`],
      ]),
      sub('Colour variations (click one)'),
      h('div', { class: 'pgrid', style: { gridTemplateColumns: 'repeat(3, 1fr)' } }, vs.map((q, i) => h('div', { class: `pcell${i === this.vari ? ' on' : ''}`, title: q.label, onClick: () => ((this.vari = i), this.relayout(S), S.refreshPanel()) },
        this.thumb(`v:${p.id}:${q.a}:${q.b}:${this.f.back}`, () => propThumb(p, this.themeId, this.palette, { a: q.a, b: q.b, w: 84, h: 70, back: this.f.back })),
        h('span', {}, i ? q.a : 'its own')))),
      looks.length > 1 ? sub('Its seasons and night look') : null,
      looks.length > 1 ? h('div', { class: 'pgrid', style: { gridTemplateColumns: 'repeat(3, 1fr)' } }, looks.map((L) => h('div', { class: `pcell${L.item.id === p.id ? ' on' : ''}`, title: L.item.name, onClick: () => ((this.sel.prop = L.item.id), (this.vari = 0), S.refreshPanel(), S.redraw()) },
        this.thumb(`l:${L.item.id}:${this.f.back}`, () => propThumb(L.item, this.themeId, this.palette, { w: 84, h: 70, back: L.item.time === 'night' ? 'night' : this.f.back })),
        h('span', {}, L.label)))) : null,
      buttons(
        button('Add to game', () => this.addProp(S, p, v), { kind: 'main', title: `Copies it into the game's pieces (${v.label}): the Room tool's library has it at once; nothing is put in a map` }),
        mv && this.moving ? button(p.moves.kind === 'breakable' ? 'Break it' : 'Give it a push', () => (mv.kick(p.moves.kind === 'breakable' ? 90 : 40), S.redraw())) : null,
        mv && mv.reset ? button('Mend it', () => (mv.reset(), S.redraw())) : null,
      ),
      note(`Add to game copies it (in ${this.vari ? `the ${v.a} variation` : 'its own colours'}) into the game's pieces: the Room tool lists it at once, with its colour variations as settings. It never goes into a room by itself.`),
    ], { id: 'library-picked' }));
    el.append(this.rigSection(S, p));
  },
  // ---------- the prop rig (docs/rigging.md sections 17 and 20 "Props") ----------
  // A prop's rig is its `moves`: what moves it (the kind) and how (its pivot, how far it swings or opens, its
  // rope's length, its swing's period, how much it catches the wind ...), read by Rig 2's props toolkit
  // (core/librarymove.js moverFor) here and in the game. The picked prop shows its pivot as a gold ring to drag,
  // and its reach as an arc.
  rigDefaults(p) {
    const box = this.pic(p).box;
    const tall = Math.max(4, box[3] - box[1]);
    const len = Math.round(tall * 0.7);
    const D = {
      pendulum: { len, period: 1.3, zeta: 0.12, sail: 1, limit: 0.9, amount: 1 },
      rope: { len, period: 1.3, zeta: 0.12, sail: 1, limit: 0.9, amount: 1 },
      cloth: { len, period: 1.3, zeta: 0.12, sail: 1.6, limit: 0.9, amount: 1 },
      sway: { period: 1.7, zeta: 0.2, sail: 0.7, amount: 0.3 },
      bend: { period: 1.7, zeta: 0.2, sail: 0.7, amount: 0.45 },
      hinge: { open: 1.1, every: 2.6 },
      turn: { speed: 3, blades: 4, dir: 1 },
      spin: { speed: 3, blades: 4, dir: 1 },
      bob: { amp: 2.2, period: 2.6 },
      water: { amp: 1.4, period: 2.6 },
      breakable: { breakAt: 60 },
    };
    return D[p.moves?.kind] ?? {};
  },
  rigPivot(p, mv) {
    return p.moves?.pivot ?? mv?.pivot ?? [0, 0];
  },
  drawRig(ctx, p, mv) {
    const pv = this.rigPivot(p, mv);
    const m = { ...this.rigDefaults(p), ...p.moves };
    ctx.save();
    ctx.translate(pv[0], pv[1]);
    ctx.lineWidth = 0.7;
    ctx.strokeStyle = '#ffd98a';
    ctx.fillStyle = 'rgba(255,217,138,0.22)';
    // (its reach: how far it swings, bends or opens, an arc about the pivot)
    const r = Math.max(6, (m.len ?? 12) * 0.6);
    const swings = m.kind === 'pendulum' || m.kind === 'rope' || m.kind === 'cloth';
    const reach = m.kind === 'hinge' ? m.open : swings ? m.limit * (m.amount ?? 1) : m.kind === 'sway' || m.kind === 'bend' ? m.amount ?? 0.3 : 0;
    if (reach > 0) {
      const hangs = swings || p.rests === 'hang' || p.rests === 'ceiling';
      const mid = m.kind === 'hinge' ? 0 : hangs ? Math.PI / 2 : -Math.PI / 2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, r, mid - (m.kind === 'hinge' ? 0 : reach), mid + reach);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(0, 0, 2.6, 0, Math.PI * 2);
    ctx.fillStyle = '#1c1426';
    ctx.fill();
    ctx.lineWidth = 1.1;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-1.4, 0);
    ctx.lineTo(1.4, 0);
    ctx.moveTo(0, -1.4);
    ctx.lineTo(0, 1.4);
    ctx.stroke();
    ctx.restore();
  },
  // (dragging the picked prop's pivot ring)
  rigPointer(S, e) {
    const p = this.tab === 'props' ? this.items?.props?.find((q) => q.id === this.sel.prop) : null;
    if (!p?.moves?.kind) return false;
    const c = this.cells.find((q) => q.item.id === p.id);
    if (!c) return false;
    if (e.type === 'down' && e.button === 0) {
      const pv = this.rigPivot(p, this.movers.get(p.id));
      if (Math.hypot(e.x - (c.ax + pv[0]), e.y - (c.ay + pv[1])) > 4) return false;
      this.rigDrag = { c };
      return true;
    }
    if (!this.rigDrag) return false;
    if (e.type === 'move') {
      p.moves.pivot = [Math.round((e.x - c.ax) * 2) / 2, Math.round((e.y - c.ay) * 2) / 2];
      this.rigDirty = true;
      this.remakeMovers(S);
      S.redraw();
      return true;
    }
    if (e.type === 'up') {
      this.rigDrag = null;
      S.refreshPanel();
      return true;
    }
    return false;
  },
  rigSection(S, p) {
    const m = p.moves ?? null;
    const D = this.rigDefaults(p);
    const set = (k, v) => {
      if (v === undefined) delete p.moves[k];
      else p.moves[k] = v;
      this.rigDirty = true;
      this.remakeMovers(S);
      S.redraw();
    };
    const num = (k, label, lo, hi, step, fmt = (v) => String(v)) => slider(label, { min: lo, max: hi, step, get: () => p.moves[k] ?? D[k], set: (v) => set(k, v), fmt });
    const deg = (v) => `${Math.round((v * 180) / Math.PI)}°`;
    const kids = [
      note('Its rig is how it moves, read by Rig 2’s props toolkit here and in the game: pick what moves it, drag its pivot (the gold ring on the picture), then set how far and how fast. The gold arc is its reach.'),
      picker('Moves', [{ value: '', label: '(still)' }, ...MOVE_KINDS.map((k) => ({ value: k, label: `${k}: ${MOVE_WORDS[k] ?? ''}` }))], () => m?.kind ?? '', (v) => {
        if (!v) delete p.moves;
        else p.moves = { ...(p.moves ?? {}), kind: v };
        this.rigDirty = true;
        this.remakeMovers(S);
        S.refreshPanel();
        S.redraw();
      }, { search: false }),
    ];
    if (m?.kind) {
      const k = m.kind;
      kids.push(
        slider('Pivot across', { min: -60, max: 60, step: 0.5, get: () => this.rigPivot(p, this.movers.get(p.id))[0], set: (v) => set('pivot', [v, this.rigPivot(p, this.movers.get(p.id))[1]]) }),
        slider('Pivot up and down', { min: -120, max: 30, step: 0.5, get: () => this.rigPivot(p, this.movers.get(p.id))[1], set: (v) => set('pivot', [this.rigPivot(p, this.movers.get(p.id))[0], v]) }),
      );
      if (k === 'pendulum' || k === 'rope' || k === 'cloth') kids.push(num('len', 'Rope or cloth length', 2, 80, 0.5, (v) => `${v} px`), num('limit', 'Farthest swing', 0.1, 1.5, 0.01, deg), num('period', 'Swing period', 0.3, 4, 0.05, (v) => `${v} s`), num('zeta', 'Settles (damping)', 0.02, 1, 0.01), num('sail', 'Catches the wind', 0, 3, 0.05), num('amount', 'How much it shows', 0, 2, 0.05));
      if (k === 'sway' || k === 'bend') kids.push(num('amount', k === 'bend' ? 'How far it bends' : 'How far it rocks', 0, 1.2, 0.01), num('period', 'Its period', 0.3, 4, 0.05, (v) => `${v} s`), num('zeta', 'Settles (damping)', 0.02, 1, 0.01), num('sail', 'Catches the wind', 0, 3, 0.05));
      if (k === 'hinge') kids.push(num('open', 'Opens as far as', 0.1, 1.5, 0.01, deg), num('every', 'Opens and shuts every', 0.8, 8, 0.1, (v) => `${v} s`), toggle('Lies flat (a lid or a hatch, not a door seen from the front)', () => p.moves.axis === 'flat', (v) => set('axis', v ? 'flat' : undefined)));
      if (k === 'turn' || k === 'spin') kids.push(num('speed', 'Speed', 0.2, 12, 0.1), num('blades', 'Blades', 1, 12, 1), toggle('Turns the other way', () => p.moves.dir === -1, (v) => set('dir', v ? -1 : undefined)));
      if (k === 'bob' || k === 'water') kids.push(num('amp', 'How far it bobs', 0, 8, 0.1, (v) => `${v} px`), num('period', 'Its period', 0.5, 8, 0.1, (v) => `${v} s`));
      if (k === 'breakable') kids.push(num('breakAt', 'Breaks at a blow of', 10, 200, 1));
      const mv = this.movers.get(p.id);
      kids.push(buttons(
        !this.moving ? button('Play it moving', () => ((this.moving = true), this.remakeMovers(S), S.refreshPanel())) : null,
        mv ? button(k === 'breakable' ? 'Break it' : 'Give it a push', () => (mv.kick(k === 'breakable' ? 90 : 40), S.redraw())) : null,
      ));
    }
    kids.push(buttons(button(this.rigDirty ? 'Save its rig' : 'Saved', () => this.saveRig(S, p), { kind: this.rigDirty ? 'main' : '' })));
    return section('Prop rig', kids, { id: 'library-rig' });
  },
  async saveRig(S, p) {
    const r = await saveItem(S, { theme: this.themeId, themeName: this.info()?.name ?? this.themeId, item: p });
    if (r?.ok === false) S.log(`The prop's rig wasn't saved: ${r.why}`, 'err');
    else {
      this.rigDirty = false;
      S.log(`Saved ${p.name ?? p.id}'s rig`);
    }
    S.refreshPanel();
  },
  zoomOn(S, z) {
    const c = this.cells.find((q) => q.item?.id === this.sel.prop);
    S.zoomTo(z);
    if (c) S.centerOn(c.x + c.w / 2, c.y + c.h / 2);
  },
  bgPanel(S, el) {
    const list = this.items.backgrounds;
    const bg = this.bg();
    const o = this.bgOpt;
    el.append(section(`Backgrounds: ${list.length}`, [
      chips(list.map((b) => [b.id, b.name ?? b.id]), (v) => this.sel.bg === v, (v) => ((this.sel.bg = v), (o.season = 'all'), S.refreshPanel(), S.redraw())),
      sub('Time of day'),
      chips(HOURS.map((hr) => [hr, HOUR_NAMES[hr]]), (v) => o.hour === v, (v) => ((o.hour = v), S.refreshPanel(), S.redraw())),
      bg ? sub('Season') : null,
      bg ? chips(seasonsOfBg(bg).map((s) => [s, s === 'all' ? 'its own' : s]), (v) => o.season === v, (v) => ((o.season = v), S.refreshPanel(), S.redraw())) : null,
      toggle('Scroll (parallax)', () => o.play, (v) => ((o.play = v), this.animate(S), S.redraw())),
      slider('Speed', { min: 0.25, max: 4, step: 0.25, get: () => o.speed, set: (v) => (o.speed = v), fmt: (v) => `${v}×` }),
      toggle('All five hours below', () => o.all, (v) => ((o.all = v), this.relayout(S), S.fit())),
      toggle('Where you play (a line)', () => o.guide, (v) => ((o.guide = v), S.redraw())),
    ], { id: 'library-bgs' }));
    if (!bg) return;
    const lay = [...(bg.layers ?? []), ...(bg.foreground ?? []).map((l) => ({ ...l, fg: true }))];
    el.append(section(`Picked: ${bg.name ?? bg.id}`, [
      facts([
        ['Tags', (bg.tags ?? []).join(', ') || '—'],
        ['Layers', lay.map((l) => `${l.name ?? l.id} (${l.fg ? 'foreground, ' : ''}scroll ${l.scroll ?? '?'}${l.fg ? '' : `, haze ${Math.round(hazeOf(l) * 100)}%`})`).join('; ')],
        ['Fog', (bg.fog ?? []).length ? (bg.fog ?? []).map((f) => `between ${[].concat(f.between ?? f.after).join(' and ')}`).join('; ') : 'none'],
        ['Light', [Object.keys(bg.lights ?? {}).filter((k) => (Array.isArray(bg.lights[k]) ? bg.lights[k].length : bg.lights[k])).join(', ') || 'the tool’s light by hour', (bg.glows ?? []).length ? `${plural(bg.glows.length, 'glow')} at dusk and night` : ''].filter(Boolean).join('; ')],
        ['Seasons', seasonsOfBg(bg).filter((s) => s !== 'all').join(', ') || 'one look all year'],
        bg.family ? ['Drafted', `${bg.family}, seed ${bg.seed}`] : null,
      ]),
      buttons(button('Add to game', () => this.addBg(S, bg), { kind: 'main' })),
      note("The game's maps paint their own skies and distant scenery (each map has its sky colours and its far and middle colours), and nothing in the game draws whole layered sets like this one yet. So Add to game saves the set into the game's data with its colours for every hour ready for a map to use now, and the whole set ready for when the game learns to draw them."),
    ], { id: 'library-bg-picked' }));
  },
  fxPanel(S, el) {
    const all = this.items.fx;
    const ff = this.fxf;
    const re = () => (this.relayout(S), S.fit(), S.refreshPanel());
    el.append(section(`Show: ${this.shownFx().length} of ${all.length}`, [
      sub('Kind'),
      chips([['', 'all'], ...counts(all, (x) => x.cat ?? 'other').map(([c, n]) => [c, `${c} ${n}`])], (v) => ff.cat === v, (v) => ((ff.cat = v), (ff.page = 0), re())),
      sub('Element'),
      chips([['', 'all'], ...counts(all, (x) => x.element).map(([c, n]) => [c, `${c} ${n}`])], (v) => ff.element === v, (v) => ((ff.element = v), (ff.page = 0), re())),
      toggle('Play', () => this.fxOpt.play, (v) => ((this.fxOpt.play = v), this.animate(S), S.redraw())),
      slider('Speed', { min: 0.25, max: 2, step: 0.25, get: () => this.fxOpt.speed, set: (v) => (this.fxOpt.speed = v), fmt: (v) => `${v}×` }),
      this.shownFx().length > FX_PAGE ? buttons(
        button('‹ Before', () => ((ff.page -= 1), re()), { title: 'the page before' }),
        button('Next ›', () => ((ff.page += 1), re()), { title: 'the next page' }),
      ) : null,
      this.shownFx().length > FX_PAGE ? note(`Showing ${ff.page * FX_PAGE + 1} to ${Math.min(this.shownFx().length, (ff.page + 1) * FX_PAGE)} of ${this.shownFx().length}, a page at a time so they don't all play at once.`) : null,
    ], { id: 'library-fx-show' }));
    const fx = this.fx();
    if (!fx) return;
    if (!this.costs.has(fx.id)) this.costs.set(fx.id, fxCost(fx));
    el.append(section(`Picked: ${fx.name ?? fx.id}`, [
      facts([
        ['Kind', `${fx.cat ?? '—'}${fx.element ? ` · ${fx.element}` : ''}${fx.size ? ` · ${fx.size}` : ''}`],
        ['Tags', (fx.tags ?? []).join(', ') || '—'],
        ['Length', `${fx.dur} s${fx.loop ? ', loops' : ''}`],
        ['Layers', (fx.layers ?? []).map((l) => l.name ?? l.kind).join(', ')],
        ['Drawing time', `${this.costs.get(fx.id).toFixed(3)} ms at its busiest`],
      ]),
      buttons(button('Add to game', () => this.addFx(S, fx), { kind: 'main' })),
      note("Add to game copies it into the game's effects: the Effects tool opens it, and the game can play it wherever a skill, an attack or a scene calls for it."),
    ], { id: 'library-fx-picked' }));
  },
  // ---------- drafting ----------
  draft(S, more = false) {
    const fam = this.families().find((f) => f.id === this.dr.fam);
    if (!fam) return;
    const d = this.dr;
    if (more) d.seed += 18;
    const got = [];
    for (let i = 0; i < 18; i++) got.push({ item: draftOne(fam, d.seed + i), seed: d.seed + i });
    this.offer(S, fam, got);
  },
  breed(S) {
    const fam = this.families().find((f) => f.id === this.dr.fam);
    const d = this.dr;
    const hearted = (d.options ?? []).filter((o, i) => d.hearted.has(i)).map((o) => o.item);
    if (!fam || !hearted.length) return S.log('Heart one or two first: the next drafts are bred from them.', 'warn');
    const r = rngOf(d.seed * 31 + hearted.length + (d.n += 1));
    d.seed += 18;
    this.offer(S, fam, moreLike(fam, hearted, r, 18));
  },
  // Six shown, each judged at the game's size first (props): the unreadable are never shown.
  offer(S, fam, got) {
    const d = this.dr;
    const out = [];
    let errors = 0;
    let rejected = 0;
    for (const g of got) {
      if (!g.item || g.item.error) {
        errors++;
        continue;
      }
      const kind = kindOf(g.item);
      let read = null;
      if (kind === 'prop') {
        try {
          read = readability(renameRamps(g.item, studioNames(g.item, this.themeId, this.palette)));
        } catch (e) {
          read = { score: 0, notes: [e.message] };
        }
        if (read.score < READ_MIN) {
          rejected++;
          continue;
        }
      }
      out.push({ item: g.item, seed: g.seed, kind, read, key: `draft${++d.n}` });
      if (out.length >= 6) break;
    }
    d.options = out;
    d.hidden = rejected;
    d.hearted = new Set();
    this.sel.draft = 0;
    if (errors) S.log(`${fam.name ?? fam.id}: ${plural(errors, 'draft')} broke while drawing.`, 'warn');
    this.relayout(S);
    S.fit();
    S.refreshPanel();
    this.animate(S);
  },
  draftPanel(S, el) {
    const fams = this.families();
    if (!fams.length) {
      el.append(section('Draft more', [note(this.genErr ?? "This theme has no generators yet (its gen.js, with FAMILIES of draft(seed)).")], { id: 'library-draft' }));
      return;
    }
    const d = this.dr;
    const fam = fams.find((f) => f.id === d.fam) ?? fams[0];
    d.fam = fam.id;
    const kids = [
      chips(fams.map((f) => [f.id, f.name ?? f.id]), (v) => d.fam === v, (v) => ((d.fam = v), (d.options = null), this.relayout(S), S.refreshPanel())),
      buttons(
        button('Draft six', () => this.draft(S), { kind: 'main' }),
        d.options ? button('Six more', () => this.draft(S, true)) : null,
        d.options ? button(`More like the hearted (${d.hearted.size})`, () => this.breed(S)) : null,
      ),
    ];
    if (d.options) {
      kids.push(h('div', { class: 'gengrid' }, d.options.map((o, i) => h('div', { class: 'gencell', style: i === this.sel.draft ? { borderColor: '#ffd98a' } : {}, title: o.read ? `Readable at game size: ${o.read.score}/100${o.read.notes.length ? ` (${o.read.notes.join('; ')})` : ''}` : o.item.name },
        h('button', { class: 'genpic', onClick: () => ((this.sel.draft = i), S.refreshPanel(), S.redraw()) }, o.kind === 'prop' ? this.thumb(`d:${o.key}:${this.f.back}`, () => propThumb({ ...o.item, id: o.key }, this.themeId, this.palette, { w: 112, h: 92, back: this.f.back })) : h('span', { style: { fontSize: '11px', color: '#d8cfe6' } }, o.item.name)),
        h('div', { class: 'genrow' },
          h('span', { class: o.read == null || o.read.score >= 80 ? 'ok' : 'warn' }, o.read ? `${o.read.score}` : '—'),
          h('span', { class: `heart${d.hearted.has(i) ? ' on' : ''}`, onClick: () => (d.hearted.has(i) ? d.hearted.delete(i) : d.hearted.add(i), S.refreshPanel(), S.redraw()) }, d.hearted.has(i) ? '♥' : '♡'))))));
      kids.push(note(`Heart the ones you like, then More like the hearted (bred from their settings).${d.hidden ? ` ${plural(d.hidden, 'more draft')} weren't shown: hard to read at the game's size.` : ''}`));
      const o = d.options[this.sel.draft];
      if (o) {
        const looks = o.kind === 'prop' ? variantsOf(fam, o.item) : [];
        kids.push(sub(`Picked: ${o.item.name ?? o.item.id} (seed ${o.seed})`));
        if (looks.length) kids.push(h('div', { class: 'pgrid', style: { gridTemplateColumns: 'repeat(4, 1fr)' } }, looks.map((L, j) => h('div', { class: 'pcell', title: L.name },
          this.thumb(`dl:${o.key}:${j}:${this.f.back}`, () => propThumb({ ...L, id: `${o.key}L${j}` }, this.themeId, this.palette, { w: 64, h: 56, back: L.time === 'night' ? 'night' : this.f.back })),
          h('span', {}, L.time === 'night' ? 'night' : L.season)))));
        kids.push(buttons(button(looks.length ? `Keep it (and its ${plural(looks.length, 'look')})` : 'Keep it', () => this.keep(S, o, fam), { kind: 'main', title: `Saves it into ${this.themeName()}'s own folder and its list` })));
        kids.push(note(`Keep saves it into ${this.themeName()} (its own file, and its line in the theme's list), so it's in the library for good. It isn't in the game until you add it.`));
      }
    }
    el.append(section(`Draft more: ${fam.name ?? fam.id}`, kids, { id: 'library-draft' }));
  },
  async keep(S, o, fam) {
    const r = await keepDraft(S, { theme: this.themeId, themeName: this.themeName(), item: o.item, fam, items: this.th.items });
    if (!r.ok) return S.log(`Couldn't keep it: ${r.why}`, 'err');
    this.kept.push({ theme: this.themeId, ids: r.ids, kind: r.kind, name: o.item.name ?? r.ids[0] });
    S.log(`Kept "${o.item.name ?? r.ids[0]}" in ${this.themeName()}${r.ids.length > 1 ? ` with its ${plural(r.ids.length - 1, 'look')}` : ''}.`, 'ok');
    this.th = r.th;
    this.forgetPictures();
    usePalette(this.themeId, this.palette);
    this.items = itemsOf(r.th);
    S.refreshPanel();
  },
  // ---------- adding to the game ----------
  async addProp(S, p, v) {
    const r = await propToGame(S, { prop: p, theme: this.themeId, themeName: this.themeName(), palette: this.palette, a: this.vari ? v.a : null, b: this.vari ? v.b : null });
    if (!r.ok) return S.log(`Couldn't add it: ${r.why}`, 'err');
    this.added.push({ kind: 'prop', id: r.id, name: p.name ?? p.id, ramps: r.ramps });
    for (const k of r.ramps) this.rampsIn.add(k);
    S.log(`Added "${p.name ?? p.id}" to the game's pieces as ${r.id}${r.ramps.length ? ` (with ${plural(r.ramps.length, 'colour ramp')}: ${r.ramps.join(', ')})` : ''}: it's in the Room tool's library.`, 'ok');
    S.refreshPanel();
  },
  async addFx(S, fx) {
    const r = await fxToGame(S, { fx, theme: this.themeId, themeName: this.themeName() });
    if (!r.ok) return S.log(`Couldn't add it: ${r.why}`, 'err');
    this.added.push({ kind: 'fx', id: r.id, name: fx.name ?? fx.id });
    S.log(`Added "${fx.name ?? fx.id}" to the game's effects as ${r.id}: the Effects tool has it.`, 'ok');
    S.refreshPanel();
  },
  async addBg(S, bg) {
    const r = await bgToGame(S, { bg, theme: this.themeId, themeName: this.themeName(), palette: this.palette });
    if (!r.ok) return S.log(`Couldn't add it: ${r.why}`, 'err');
    this.added.push({ kind: 'bg', id: r.id, name: bg.name ?? bg.id, ramps: r.ramps });
    for (const k of r.ramps) this.rampsIn.add(k);
    S.log(`Added "${bg.name ?? bg.id}" to the game's data as ${r.id}: nothing in the game draws whole sets yet; its colours for every hour are ready for a map.`, 'ok');
    S.refreshPanel();
  },
  async takeOut(S, a) {
    const b = { ...a, ramps: [...this.rampsIn] };
    const r = a.kind === 'prop' ? await propOutOfGame(S, b) : a.kind === 'fx' ? await fxOutOfGame(S, b) : await bgOutOfGame(S, b);
    if (!r.ok) return S.log(`Couldn't take it out: ${r.why}`, 'err');
    this.added = this.added.filter((x) => x !== a);
    S.log(`Took "${a.name}" (${a.id}) back out of the game.`, 'ok');
    S.refreshPanel();
  },
  async unkeep(S, k) {
    const r = await unkeep(S, k);
    if (!r.ok) return S.log(`Couldn't take it out of the theme: ${r.why}`, 'err');
    this.kept = this.kept.filter((x) => x !== k);
    S.log(`Took "${k.name}" back out of ${this.themeName()}.`, 'ok');
    if (k.theme === this.themeId) {
      this.th = r.th;
      this.forgetPictures();
      usePalette(this.themeId, this.palette);
      this.items = itemsOf(r.th);
      this.sel.prop = this.items.props.some((p) => p.id === this.sel.prop) ? this.sel.prop : this.items.props[0]?.id ?? null;
      this.relayout(S);
    }
    S.refreshPanel();
  },
  addedPanel(S, el) {
    if (!this.added.length && !this.kept.length) return;
    el.append(section('This session', [
      ...this.added.map((a) => h('div', { class: 'row' }, h('span', { class: 'lab', style: { width: 'auto', flex: 1 } }, `In the game: ${a.name} (${a.id})`), button('Take it back out', () => this.takeOut(S, a), { kind: 'tiny' }))),
      ...this.kept.map((k) => h('div', { class: 'row' }, h('span', { class: 'lab', style: { width: 'auto', flex: 1 } }, `Kept in ${k.theme}: ${k.name}${k.ids.length > 1 ? ` (+${k.ids.length - 1})` : ''}`), button('Take it back out', () => this.unkeep(S, k), { kind: 'tiny' }))),
    ], { id: 'library-session' }));
  },
  // ---------- the art bible ----------
  biblePanel(S, el) {
    el.append(section('Art bible', [
      note(`A sheet of ${this.themeName()}: its palette, every prop at twice the game size (with its seasons), its backgrounds at dawn, day, dusk and night, its effects in four moments each. Saved into the outbox (studio/library/).`),
      buttons(button('Make the sheet', () => this.makeBible(S), { kind: 'main' })),
      this.sheetName ? note(`Saved: ${this.sheetName} (${this.sheet.width} × ${this.sheet.height})`) : null,
      this.sheetName ? h('a', { href: S.api.outUrl(this.sheetName), target: '_blank', style: { color: '#ffd98a', fontSize: '12px' } }, 'Open the saved picture') : null,
    ], { id: 'library-bible' }));
  },
  async makeBible(S) {
    S.log(`Making ${this.themeName()}'s art bible…`);
    await document.fonts?.ready;
    const cv = bibleSheet({ th: this.th, id: this.themeId, info: this.info(), palette: this.palette, items: this.items, painter: (bg) => this.painter(bg) });
    const name = `studio/library/${this.themeId.replace(/^_+/, '')}-bible.jpg`;
    const blob = await new Promise((res) => cv.toBlob(res, 'image/jpeg', 0.9));
    const r = await S.api.out(name, blob);
    if (!r.ok) return S.log(`Couldn't save the sheet: ${r.why}`, 'err');
    this.sheet = cv;
    this.sheetName = name;
    S.log(`Saved the art bible: ${name} (${Math.round(r.bytes / 1024)} KB).`, 'ok');
    this.relayout(S);
    S.fit();
    S.refreshPanel();
  },
};
