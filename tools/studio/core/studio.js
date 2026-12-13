// Tengu Studio (docs/studio.md): one place for everything about the game's maps, art, animation, effects and
// checks, built to keep growing. The core here: the page's layout, the game (core/game.js) drawn in the view
// at any place and zoom, the plugins (plugins/index.js) each adding a panel, marks over the map, shortcuts and
// checks; undo and redo; saving; remembering where you were. It only draws when something changes (or while
// you play, animate or simulate), so it stays light on the machine.
import { createGame, SCALE, VW, VH, BAR_ROOM } from './game.js';
import { createHistory } from './history.js';
import { api } from './api.js';
import { h } from './ui.js';
import { PLUGINS } from '../plugins/index.js';
import { buildRail, installFinder } from './rail.js';

const W = VW * SCALE;
const H = VH * SCALE;
const typing = (e) => /^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName ?? '') || e.target?.isContentEditable;

// The viewer's own settings, kept in this browser (where you were, what was open).
const store = {
  get(k, d) {
    try {
      const v = JSON.parse(localStorage.getItem('tengu-studio:' + k));
      return v ?? d;
    } catch {
      return d;
    }
  },
  set(k, v) {
    try {
      localStorage.setItem('tengu-studio:' + k, JSON.stringify(v));
    } catch {
      // (a private window: nothing remembered)
    }
  },
};

export async function boot() {
  const $ = (id) => document.getElementById(id);
  const canvas = $('view');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d', { willReadFrequently: false });
  let dirty = true;
  const handlers = new Map();
  const keys = [];

  const S = {
    W,
    H,
    SCALE,
    VW,
    VH,
    api,
    store,
    canvas,
    ctx,
    mode: 'edit',
    view: { x: 320, y: 180, zoom: 1 },
    t: 100,
    live: store.get('live', false),
    sim: false,
    speed: 1,
    hud: false,
    open: null,
    // A tool's own stage in place of the map (the art editor's bench): { draw(S, ctx), bounds() -> { x, y, w, h },
    // zoomMax }. Drawn in its own units with the same view (pan, zoom) as the map.
    stage: null,
    plugins: [],
    history: null,
    game: null,
    on(ev, fn) {
      if (!handlers.has(ev)) handlers.set(ev, []);
      handlers.get(ev).push(fn);
    },
    emit(ev, ...a) {
      for (const fn of handlers.get(ev) ?? []) {
        try {
          fn(...a);
        } catch (e) {
          S.log(`${ev}: ${e.message}`, 'err');
          console.error(e);
        }
      }
    },
    // Asks for the view to be drawn again (once, on the next frame).
    redraw() {
      dirty = true;
    },
    log(msg, kind = '') {
      const line = h('div', { class: 'logline ' + kind }, h('span', { class: 'when' }, new Date().toLocaleTimeString()), ' ', msg);
      $('log').prepend(line);
      while ($('log').children.length > 300) $('log').lastChild.remove();
      if (kind === 'err') $('logwrap').classList.add('alert');
    },
    status(text) {
      $('status').textContent = text;
    },
    // Canvas pixels to a game pixel at this zoom.
    k() {
      return S.mode === 'play' ? SCALE : SCALE * S.view.zoom;
    },
    // The piece of the world in view: { x, y, w, h }.
    viewRect() {
      if (S.mode === 'play') return { x: S.game.cam.x, y: S.game.cam.y, w: VW, h: VH };
      const k = S.k();
      const w = W / k;
      const hh = H / k;
      return { x: S.view.x - w / 2, y: S.view.y - hh / 2, w, h: hh };
    },
    // A point on the page to the world, and back (the world point to canvas pixels).
    toWorld(clientX, clientY) {
      const r = canvas.getBoundingClientRect();
      const px = ((clientX - r.left) / r.width) * W;
      const py = ((clientY - r.top) / r.height) * H;
      const v = S.viewRect();
      const k = S.k();
      return { x: v.x + px / k, y: v.y + py / k };
    },
    toCanvas(x, y) {
      const v = S.viewRect();
      const k = S.k();
      return { x: (x - v.x) * k, y: (y - v.y) * k };
    },
    get map() {
      return S.game.world.map;
    },
    // The map's size as the game can show it (a map that doesn't say how tall it is: as tall as its lowest floor
    // needs; plus the room the game's camera leaves below it for the HUD's bars).
    mapSize() {
      if (S.stage) {
        const b = S.stage.bounds();
        return { w: b.w, h: b.h };
      }
      const m = S.map;
      return { w: m.width ?? VW, h: (m.height ?? Math.max(VH, (m.groundY ?? VH) + 120)) + BAR_ROOM };
    },
    centerOn(x, y) {
      S.view.x = x;
      S.view.y = y;
      S.keepInside();
      S.redraw();
      S.remember();
    },
    // Keeps the view on the map (as the game's camera does): a map smaller than the view sits in its middle.
    keepInside() {
      // (a stage has room all round: it keeps the view near what's on it)
      if (S.stage) {
        const b = S.stage.bounds();
        S.view.x = Math.max(b.x, Math.min(b.x + b.w, S.view.x));
        S.view.y = Math.max(b.y, Math.min(b.y + b.h, S.view.y));
        return;
      }
      const { w, h: mh } = S.mapSize();
      const v = S.viewRect();
      S.view.x = v.w >= w ? w / 2 : Math.max(v.w / 2, Math.min(w - v.w / 2, S.view.x));
      S.view.y = v.h >= mh ? mh / 2 : Math.max(v.h / 2, Math.min(mh - v.h / 2, S.view.y));
    },
    zoomTo(z, about = null) {
      // (up to 300%: past that the cached pieces repaint at sizes that cost real memory)
      const nz = Math.max(0.08, Math.min(S.stage?.zoomMax ?? 3, z));
      if (about) {
        // (the point under the pointer stays under the pointer)
        const v = S.viewRect();
        const fx = (about.x - v.x) / v.w;
        const fy = (about.y - v.y) / v.h;
        S.view.zoom = nz;
        const v2 = S.viewRect();
        S.view.x = about.x - fx * v2.w + v2.w / 2;
        S.view.y = about.y - fy * v2.h + v2.h / 2;
      } else S.view.zoom = nz;
      S.redraw();
      S.emit('view');
      S.remember();
    },
    // The whole map in view.
    fit() {
      if (S.stage) {
        const b = S.stage.bounds();
        S.view.zoom = Math.max(0.08, Math.min(S.stage.zoomMax ?? 3, Math.min(W / (SCALE * b.w), H / (SCALE * b.h)) * 0.9));
        S.view.x = b.x + b.w / 2;
        S.view.y = b.y + b.h / 2;
        S.redraw();
        S.emit('view');
        return;
      }
      const { w, h: mh } = S.mapSize();
      S.view.zoom = Math.max(0.08, Math.min(1, W / (SCALE * w), H / (SCALE * mh)) * 0.98);
      S.view.x = w / 2;
      S.view.y = mh / 2;
      S.redraw();
      S.emit('view');
      S.remember();
    },
    // Opens a map (a dungeon room inside a run of its dungeon).
    goTo(id, o = {}) {
      const why = S.game.goTo(id, o);
      if (why) {
        S.log(`Couldn't open ${id}: ${why}`, 'err');
        return false;
      }
      // (re-entering the same map after a layout edit keeps its undo: keepHistory)
      if (!o.keepHistory) S.history.clear();
      const b = S.game.world.body;
      if (!o.keepView) {
        S.view.zoom = 1;
        S.view.x = b.x;
        S.view.y = b.y - 60;
        S.keepInside();
      }
      // (the game's HD arrival glow plays on a map's first frames: let it pass at once)
      render();
      S.t += 0.7;
      S.redraw();
      S.emit('map', id);
      for (const p of S.plugins) p.onMap?.(S);
      S.status(`${S.map.name ?? id}  ·  ${id}`);
      store.set('map', id);
      S.remember();
      S.refreshPanel();
      return true;
    },
    setMode(m) {
      if (m === S.mode) return;
      S.mode = m;
      document.body.classList.toggle('playing', m === 'play');
      if (m === 'play') {
        S.game.cam.ready = false;
        S.log('Playing: the game has your keys. F8 to edit again.');
        canvas.focus();
      } else {
        const c = S.game.cam;
        S.view.x = c.x + VW / 2;
        S.view.y = c.y + VH / 2;
        S.view.zoom = 1;
      }
      S.emit('mode', m);
      S.redraw();
      S.refreshPanel();
    },
    // Opens a plugin's panel in the inspector.
    openPanel(id) {
      const was = S.plugins.find((q) => q.id === S.open);
      if (was && was.id !== id) was.onClose?.(S);
      const now = S.plugins.find((q) => q.id === id);
      const changed = S.open !== id;
      S.open = id;
      if (changed) now?.onOpen?.(S);
      // (a tool's marks over the view go with it: 2026-12-13, the Full check's squares stayed over the map under
      // every tool opened after it, until something else happened to redraw the view)
      if (changed) S.redraw();
      for (const b of $('rail').querySelectorAll('button')) b.classList.toggle('on', b.dataset.id === id);
      store.set('open', id);
      S.refreshPanel();
    },
    refreshPanel() {
      const p = S.plugins.find((q) => q.id === S.open);
      const el = $('panelbody');
      el.replaceChildren();
      $('paneltitle').textContent = p ? p.name : '';
      if (!p?.panel) return;
      try {
        p.panel(S, el);
      } catch (e) {
        el.append(h('p', { class: 'note bad' }, `This panel broke: ${e.message}`));
        console.error(e);
      }
    },
    // A shortcut: { key: 'f', ctrl, shift, label, run(S), play: works while playing too }.
    addKey(k) {
      keys.push(k);
    },
    // (every shortcut there is, for the finder)
    shortcuts() {
      return keys;
    },
    remember() {
      store.set('view', S.view);
    },
  };

  S.history = createHistory((hist) => {
    $('undo').disabled = !hist.canUndo;
    $('redo').disabled = !hist.canRedo;
    S.redraw();
  });

  // ---------- The game ----------
  S.game = createGame(canvas, { playing: () => S.mode === 'play' });

  // ---------- Drawing ----------
  function render() {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.imageSmoothingEnabled = false;
    if (S.mode === 'play') S.game.drawPlay(ctx, S.t, { hud: true });
    else {
      ctx.fillStyle = '#0c0812';
      ctx.fillRect(0, 0, W, H);
      const r = S.viewRect();
      if (S.stage) {
        const k = S.k();
        ctx.save();
        ctx.setTransform(k, 0, 0, k, -r.x * k, -r.y * k);
        ctx.px = 1 / k;
        try {
          S.stage.draw(S, ctx);
        } catch (e) {
          if (!S.stage._err) S.log(`The stage broke: ${e.message}`, 'err');
          S.stage._err = true;
          console.error(e);
        }
        ctx.restore();
      } else {
        S.game.drawRegion(ctx, r.x, r.y, r.w, r.h, S.k(), S.t);
        if (S.hud && Math.abs(S.view.zoom - 1) < 1e-6) S.game.drawHud(ctx);
      }
    }
    // Each plugin's marks over the world, in world units (g.px: one canvas pixel).
    const r = S.viewRect();
    const k = S.k();
    for (const p of S.plugins) {
      if (!p.overlay || (S.stage && S.stage.owner !== p)) continue;
      ctx.save();
      ctx.setTransform(k, 0, 0, k, -r.x * k, -r.y * k);
      ctx.px = 1 / k;
      try {
        p.overlay(S, ctx);
      } catch (e) {
        if (!p._overlayErr) S.log(`${p.name} marks: ${e.message}`, 'err');
        p._overlayErr = true;
        console.error(e);
      }
      ctx.restore();
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    S.emit('frame');
  }
  S.render = render;

  let last = performance.now();
  let acc = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    // (a clip being recorded steps the world itself, a frame at a time: nothing else may)
    if (S.recording) return;
    if (S.mode === 'play') {
      acc += dt * S.speed;
      let n = 0;
      while (acc >= 1 / 60 && n < 4) {
        // (the autopilot plays the hero, when it's on: the Play tool)
        S.game.step(1 / 60, { play: true, input: S.autopilot ? S.autopilot(S.game.world) : null });
        S.t += 1 / 60;
        acc -= 1 / 60;
        n++;
      }
      if (n >= 4) acc = 0;
      render();
      return;
    }
    if (S.sim) {
      acc += dt * S.speed;
      let n = 0;
      while (acc >= 1 / 60 && n < 4) {
        S.game.step(1 / 60);
        S.t += 1 / 60;
        acc -= 1 / 60;
        n++;
      }
      if (n >= 4) acc = 0;
      dirty = true;
    } else if (S.live) {
      S.t += dt * S.speed;
      dirty = true;
    }
    if (dirty) {
      dirty = false;
      render();
    }
  }

  // ---------- The view: pan, zoom, pointer to the tools ----------
  let drag = null;
  let spaceDown = false;
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  canvas.addEventListener('wheel', (e) => {
    if (S.mode === 'play') return;
    e.preventDefault();
    const at = S.toWorld(e.clientX, e.clientY);
    S.zoomTo(S.view.zoom * Math.pow(1.0015, -e.deltaY), at);
  }, { passive: false });
  const pointer = (type, e) => {
    const at = S.toWorld(e.clientX, e.clientY);
    const ev = { type, x: at.x, y: at.y, button: e.button, shift: e.shiftKey, alt: e.altKey, ctrl: e.ctrlKey || e.metaKey, raw: e };
    const p = S.plugins.find((q) => q.id === S.open);
    let used = false;
    try {
      used = Boolean(p?.onPointer?.(S, ev));
    } catch (err) {
      S.log(`${p.name}: ${err.message}`, 'err');
    }
    if (!used) for (const q of S.plugins) if (q !== p && q.onPointerAlways?.(S, ev)) break;
    S.emit('pointer', ev);
    return used;
  };
  canvas.addEventListener('pointerdown', (e) => {
    if (S.mode === 'play') return;
    canvas.setPointerCapture(e.pointerId);
    if (e.button === 1 || e.button === 2 || spaceDown) {
      drag = { x: e.clientX, y: e.clientY, vx: S.view.x, vy: S.view.y };
      canvas.classList.add('panning');
      return;
    }
    pointer('down', e);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (S.mode === 'play') return;
    if (drag) {
      const r = canvas.getBoundingClientRect();
      const k = S.k() * (r.width / W);
      S.view.x = drag.vx - (e.clientX - drag.x) / k;
      S.view.y = drag.vy - (e.clientY - drag.y) / k;
      S.redraw();
      return;
    }
    const at = S.toWorld(e.clientX, e.clientY);
    $('coords').textContent = `${Math.round(at.x)}, ${Math.round(at.y)}`;
    pointer('move', e);
  });
  canvas.addEventListener('pointerup', (e) => {
    if (S.mode === 'play') return;
    if (drag) {
      drag = null;
      canvas.classList.remove('panning');
      S.remember();
      return;
    }
    pointer('up', e);
  });

  // ---------- Keys ----------
  window.addEventListener('keydown', (e) => {
    if (e.code === 'F8') {
      e.preventDefault();
      S.setMode(S.mode === 'play' ? 'edit' : 'play');
      return;
    }
    if (typing(e)) return;
    if (e.code === 'Space' && S.mode === 'edit') {
      spaceDown = true;
      e.preventDefault();
    }
    const ctrl = e.ctrlKey || e.metaKey;
    if (ctrl && e.key.toLowerCase() === 'z') {
      e.preventDefault();
      const l = e.shiftKey ? S.history.redo() : S.history.undo();
      if (l) S.log(`${e.shiftKey ? 'Redid' : 'Undid'}: ${l}`);
      return;
    }
    if (ctrl && e.key.toLowerCase() === 'y') {
      e.preventDefault();
      const l = S.history.redo();
      if (l) S.log(`Redid: ${l}`);
      return;
    }
    // (every tool with this shortcut hears it: each acts only when it's the one open)
    let hit = false;
    for (const k of keys) {
      if (S.mode === 'play' && !k.play) continue;
      if (k.key.toLowerCase() !== e.key.toLowerCase() || Boolean(k.ctrl) !== ctrl || Boolean(k.shift) !== e.shiftKey) continue;
      hit = true;
      k.run(S);
    }
    if (hit) e.preventDefault();
  });
  window.addEventListener('keyup', (e) => {
    if (e.code === 'Space') spaceDown = false;
  });

  // ---------- The top bar ----------
  const mapSel = $('map');
  for (const o of S.game.maps()) {
    let g = [...mapSel.children].find((x) => x.label === o.group);
    if (!g) {
      g = h('optgroup', { label: o.group });
      mapSel.append(g);
    }
    g.append(h('option', { value: o.value }, `${o.label}  (${o.value})`));
  }
  mapSel.addEventListener('change', () => S.goTo(mapSel.value));
  S.on('map', (id) => (mapSel.value = id));
  $('mode').addEventListener('click', () => S.setMode(S.mode === 'play' ? 'edit' : 'play'));
  S.on('mode', (m) => ($('mode').textContent = m === 'play' ? 'Edit (F8)' : 'Play (F8)'));
  $('live').checked = S.live;
  $('live').addEventListener('change', () => {
    S.live = $('live').checked;
    store.set('live', S.live);
    S.redraw();
  });
  $('sim').addEventListener('change', () => {
    S.sim = $('sim').checked;
    S.redraw();
  });
  $('hud').addEventListener('change', () => {
    S.hud = $('hud').checked;
    S.redraw();
  });
  $('fit').addEventListener('click', () => S.fit());
  $('one').addEventListener('click', () => S.zoomTo(1));
  $('two').addEventListener('click', () => S.zoomTo(2));
  $('undo').addEventListener('click', () => S.history.undo());
  $('redo').addEventListener('click', () => S.history.redo());
  S.on('view', () => ($('zoom').textContent = `${Math.round(S.view.zoom * 100)}%`));
  $('logtoggle').addEventListener('click', () => {
    $('logwrap').classList.toggle('open');
    $('logwrap').classList.remove('alert');
  });
  S.addKey({ key: 'f', label: 'Fit the whole map', run: () => S.fit() });
  S.addKey({ key: '1', label: 'Zoom 100%', run: () => S.zoomTo(1) });
  S.addKey({ key: '2', label: 'Zoom 200%', run: () => S.zoomTo(2) });
  S.addKey({ key: 'h', label: 'HUD over the view (at 100%)', run: () => ($('hud').checked = S.hud = !S.hud, S.redraw()) });
  S.addKey({ key: 'l', label: 'Animate (props sway, lights flicker)', run: () => ($('live').checked = S.live = !S.live, S.redraw()) });

  // ---------- The plugins ----------
  S.plugins = [...PLUGINS].sort((a, b) => (a.order ?? 50) - (b.order ?? 50));
  // (the Workshop's list: every tool but those reached another way, `rail: false`: the easy modes, Notes. Its groups
  // fold, your pinned or most used tools sit on top, and the finder, Ctrl+K, finds any tool, map or action: core/rail.js)
  S.rail = buildRail(S, $('rail'));
  installFinder(S);
  $('findbtn')?.addEventListener('click', () => S.finder.open());
  for (const p of S.plugins) {
    for (const k of p.keys ?? []) S.addKey({ ...k, run: () => k.run(S) });
    try {
      p.init?.(S);
    } catch (e) {
      S.log(`${p.name} didn't start: ${e.message}`, 'err');
      console.error(e);
    }
  }

  // ---------- Start where you were ----------
  const ping = await api.ping();
  $('server').classList.toggle('ok', Boolean(ping.ok));
  $('server').title = ping.ok ? `Studio server: saving edits into ${ping.root}, pictures into ${ping.out}` : 'No studio server: this page is being served by something else, so it can look but not save.';
  if (!ping.ok) S.log('No studio server: open the studio from its own launch config to save edits and pictures.', 'warn');
  // (a dry server, server.mjs --dry, is a try-out studio: it says so where the Saved sign is, so nobody builds a
  // room in it and believes it was kept)
  S.dry = Boolean(ping.dry);
  if (S.dry) {
    document.body.classList.add('dry');
    $('server').title = `A try-out studio: nothing is saved into the game (pictures go into ${ping.out})`;
    S.log('A try-out studio: every save is answered and written nowhere.', 'warn');
  }
  const startMap = new URLSearchParams(location.search).get('map') ?? store.get('map', 'hollow4');
  S.goTo(startMap) || S.goTo('hollow4');
  const v = store.get('view', null);
  if (v && !new URLSearchParams(location.search).get('map')) Object.assign(S.view, v);
  S.emit('view');
  S.openPanel(store.get('open', 'world'));
  requestAnimationFrame(frame);
  window.studio = S;
  return S;
}
