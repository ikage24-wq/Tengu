// The easy studio (docs/studio.md, "The easy studio"): the friendly shell over the studio's tools. Three big modes
// (Build: drag parts into the room; Play: from where the pointer is; Check: how the room is doing, with fixes),
// the Workshop drawer with every expert tool, one Save for everything, a Mochi helper who talks you through it
// and reacts, soft sounds from the game's own library, the map's picture on its chip, time-of-day buttons, and a
// first-time tour. It never replaces a tool: every expert tool is one click away in the Workshop.
import { navOf } from '../../../src/world/nav.js';
import { h } from './ui.js';

const $ = (id) => document.getElementById(id);

// ---------- sounds (cut from the player's library: assets/audio/rec) ----------
const SOUNDS = {
  place: ['furnPlace', 'sweetPop'],
  pick: ['click'],
  remove: ['tcbubblepop'],
  undo: ['tmswish'],
  save: ['sweetChime'],
  mode: ['open'],
  play: ['leapWhoosh'],
  mochi: ['mochiBoop1', 'mochiBoop2', 'mochiChirp1', 'mochiChirp2', 'mochiPeep1'],
  happy: ['mochiTrill1', 'mochiTrill2'],
  oops: ['mochiSqueak1'],
};
const cache = new Map();
export function sound(S, kind) {
  if (S.store.get('easy:mute', false)) return;
  const list = SOUNDS[kind];
  if (!list) return;
  const name = list[Math.floor(Math.random() * list.length)];
  try {
    let a = cache.get(name);
    if (!a) cache.set(name, (a = new Audio(`/assets/audio/rec/${name}.mp3`)));
    const b = a.cloneNode();
    b.volume = kind === 'mochi' || kind === 'happy' ? 0.28 : 0.4;
    b.play().catch(() => null);
  } catch {
    // (no sound is never a problem)
  }
}

// ---------- the helper ----------
const TIPS = [
  'Pick a group on the left, then drag a part from the tray into the room. It snaps onto floors and shelves.',
  'Click a piece to pick it: a small card shows its size, colour and a Remove button.',
  'Right-drag or hold Space to move around the room; the wheel zooms.',
  'Press Play (P) and you start right where your pointer is. Press it again to come back.',
  'Check (C) scores the room and offers fixes you can take with one click.',
  'Every expert tool is still here: Workshop (W).',
  'Ctrl+Z undoes anything. Nothing is lost.',
  'Star a part (☆) to keep it in Favourites.',
];
let talkTimer = null;
export function say(S, text, { actions = [], ms = 5200, mood = null } = {}) {
  const t = $('helpertalk');
  const b = $('helperbody');
  if (!t || !b) return;
  t.replaceChildren(h('div', {}, text), ...actions.map((a) => h('span', { class: 'act', onClick: () => (a.run(), t.classList.remove('on')) }, a.label)));
  t.classList.add('on');
  b.classList.remove('hop', 'spin', 'happy');
  void b.offsetWidth;
  if (mood) b.classList.add(mood);
  if (mood === 'happy') setTimeout(() => b.classList.remove('happy'), 1600);
  clearTimeout(talkTimer);
  if (ms) talkTimer = setTimeout(() => t.classList.remove('on'), ms);
}
export function react(S, mood) {
  const b = $('helperbody');
  if (!b) return;
  b.classList.remove('hop', 'spin', 'happy');
  void b.offsetWidth;
  b.classList.add(mood);
  if (mood === 'happy') setTimeout(() => b.classList.remove('happy'), 1600);
}
// A little burst of sparkles where something landed (world point).
export function burst(S, x, y) {
  const c = S.toCanvas(x, y);
  const r = S.canvas.getBoundingClientRect();
  const st = $('stage').getBoundingClientRect();
  const left = r.left - st.left + (c.x / S.canvas.width) * r.width;
  const top = r.top - st.top + (c.y / S.canvas.height) * r.height;
  const el = h('div', { class: 'burst', style: { left: left + 'px', top: top + 'px' } });
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    el.append(h('i', { style: { '--dx': Math.cos(a) * 30 + 'px', '--dy': Math.sin(a) * 30 - 8 + 'px', background: ['#fff', '#ffd98a', '#ffb3d4', '#b9f0d8'][i % 4] } }));
  }
  $('overstage').append(el);
  setTimeout(() => el.remove(), 700);
}

// The floor under a point (or null): the nearest standing surface at or below it.
export function floorUnder(S, x, y) {
  let best = null;
  try {
    for (const s of navOf(S.map).surfaces) {
      if (x < s.x1 || x > s.x2) continue;
      const sy = s.yAt(x);
      if (sy >= y - 30 && (best == null || sy < best)) best = sy;
    }
  } catch {
    best = null;
  }
  return best;
}

export function easy(S) {
  const plug = (id) => S.plugins.find((p) => p.id === id);
  const body = document.body;
  S.easy = { mode: 'build', sound: (k) => sound(S, k), say: (t, o) => say(S, t, o), react: (m) => react(S, m), burst: (x, y) => burst(S, x, y), floorUnder: (x, y) => floorUnder(S, x, y) };
  let pointer = null;
  S.on('pointer', (e) => (pointer = { x: e.x, y: e.y }));

  // ---------- modes ----------
  const modeButtons = [...$('modes').querySelectorAll('button')];
  const show = (m) => modeButtons.forEach((b) => b.classList.toggle('on', b.dataset.mode === m));
  const setEasy = (m, { quiet = false } = {}) => {
    const was = S.easy.mode;
    if (m === 'play') {
      if (S.mode === 'play') return setEasy(S.easy.back ?? 'build');
      S.easy.back = was === 'play' ? 'build' : was;
      // (Play from here: you start where the pointer last was, on the floor under it)
      if (pointer && !S.stage) {
        const { w, h: mh } = S.mapSize();
        if (pointer.x > 0 && pointer.x < w && pointer.y > 0 && pointer.y < mh) {
          const fy = floorUnder(S, pointer.x, pointer.y);
          if (fy != null) S.game.placeHero(Math.round(pointer.x), fy);
        }
      }
      S.easy.mode = 'play';
      show('play');
      body.classList.remove('workshop');
      S.setMode('play');
      if (!quiet) sound(S, 'play');
      return;
    }
    // (leaving Play here: the mode handler below must not send us back to the mode we came from)
    if (S.mode === 'play') {
      S.easy.switching = true;
      S.setMode('edit');
      S.easy.switching = false;
    }
    S.easy.mode = m;
    show(m);
    body.classList.remove('workshop', 'mode-build', 'mode-check');
    body.classList.add('mode-' + m);
    S.openPanel(m === 'check' ? 'checkup' : 'build');
    if (!quiet) sound(S, 'mode');
    // (the canvas may have changed size: draw again)
    setTimeout(() => S.redraw(), 30);
  };
  S.easy.setMode = setEasy;
  modeButtons.forEach((b) => b.addEventListener('click', () => setEasy(b.dataset.mode)));
  // (F8 and the game's own Play keep the buttons in step)
  S.on('mode', (m) => {
    if (m === 'play' && S.easy.mode !== 'play') {
      S.easy.back = S.easy.mode;
      S.easy.mode = 'play';
      show('play');
    } else if (m === 'edit' && S.easy.mode === 'play' && !S.easy.switching) {
      const back = S.easy.back ?? 'build';
      S.easy.mode = back;
      show(back);
      body.classList.remove('mode-build', 'mode-check');
      body.classList.add('mode-' + back);
      setTimeout(() => S.openPanel(back === 'check' ? 'checkup' : 'build'), 0);
    }
  });

  // ---------- the Workshop: every expert tool ----------
  const workshop = (on = !body.classList.contains('workshop')) => {
    if (S.mode === 'play') S.setMode('edit');
    body.classList.toggle('workshop', on);
    $('workshop').textContent = on ? '◂ Back' : 'Workshop ▸';
    if (on) {
      const last = S.store.get('easy:workshop', 'room');
      S.openPanel(plug(last) && plug(last).rail !== false ? last : 'room');
      say(S, 'The Workshop: every expert tool. "◂ Back" takes you to the easy studio.', { ms: 3500 });
    } else setEasy(S.easy.mode === 'play' ? 'build' : S.easy.mode, { quiet: true });
    sound(S, 'mode');
    setTimeout(() => S.redraw(), 30);
  };
  S.easy.workshop = workshop;
  $('workshop').addEventListener('click', () => workshop());
  // (a tool opened in the Workshop is remembered for next time)
  const open0 = S.openPanel;
  S.openPanel = (id) => {
    open0(id);
    if (body.classList.contains('workshop') && !['build', 'checkup'].includes(id)) S.store.set('easy:workshop', id);
  };

  // ---------- one Save for everything ----------
  const dirtyNow = () => {
    const room = plug('room');
    const lay = plug('layout');
    const sc = plug('scene');
    return Boolean(room?.dirty?.has(S.map.id) || lay?.dirty?.has(S.map.id) || sc?.dirty?.size);
  };
  const saveBtn = $('savebtn');
  const paint = () => {
    const d = dirtyNow();
    saveBtn.classList.toggle('dirty', d);
    saveBtn.textContent = S.dry ? 'Try-out: nothing is saved' : d ? 'Save ●' : 'Saved ✓';
  };
  setInterval(paint, 700);
  const saveAll = async () => {
    const room = plug('room');
    const lay = plug('layout');
    const sc = plug('scene');
    let n = 0;
    if (room?.dirty?.has(S.map.id) && room.sheet(S)) (await room.save(S), n++);
    if (lay?.dirty?.has(S.map.id)) (await lay.save(S), n++);
    if (sc?.dirty?.size && sc.sceneId) (await sc.save(S), n++);
    paint();
    if (!dirtyNow()) rescueDrop(S.map.id);
    if (n) {
      sound(S, 'save');
      say(S, 'Saved! The game has it now.', { mood: 'happy', ms: 2600 });
    } else say(S, 'Nothing new to save.', { ms: 2000 });
  };
  S.easy.saveAll = saveAll;
  saveBtn.addEventListener('click', saveAll);

  // ---------- crash-safe: unsaved work kept every 30 s (and on closing), offered back after a crash ----------
  // (kept in this browser's storage, written at once: a crash a moment later still finds it)
  const LAY_KEYS = ['width', 'height', 'groundY', 'terrain', 'platforms', 'ropes', 'portals', 'spawns', 'nodes', 'springs', 'lamps', 'scenery', 'farView', 'water', 'objects', 'storySpots', 'npcs', 'amb', 'perSpawn', 'gadgets', 'rules'];
  const strip = (o) => JSON.parse(JSON.stringify(o, (k, v) => (k.startsWith('_') ? undefined : v)));
  const rescueAll = () => S.store.get('easy:rescue', {});
  const rescueDrop = (id) => {
    const all = rescueAll();
    if (all[id]) {
      delete all[id];
      S.store.set('easy:rescue', all);
    }
  };
  const keep = () => {
    if (!dirtyNow()) return;
    const room = plug('room');
    const lay = plug('layout');
    const sc = plug('scene');
    const id = S.map.id;
    const all = rescueAll();
    all[id] = {
      at: new Date().toISOString(),
      name: S.map.name ?? id,
      room: room?.dirty?.has(id) && room.sheet(S) ? strip(room.sheet(S)) : null,
      layout: lay?.dirty?.has(id) ? Object.fromEntries(LAY_KEYS.map((k) => [k, S.map[k] === undefined ? null : strip(S.map[k])])) : null,
      scenes: Object.fromEntries([...(sc?.dirty ?? [])].map((sid) => [sid, strip(S.plugins.find((p) => p.id === 'scene').steps.call({ sceneId: sid }))])),
    };
    S.store.set('easy:rescue', all);
  };
  setInterval(keep, 30000);
  window.addEventListener('beforeunload', keep);
  S.on('map', () => setTimeout(keep, 0));
  // (on opening: anything kept from a session that ended without saving?)
  const offer = () => {
    const all = rescueAll();
    const ids = Object.keys(all);
    if (!ids.length) return;
    const id = ids[0];
    const r = all[id];
    const when = new Date(r.at).toLocaleString();
    say(S, `You had unsaved work in ${r.name} (${when}). Bring it back?`, {
      ms: 0,
      mood: 'hop',
      actions: [
        { label: 'Bring it back', run: () => restore(id) },
        { label: 'No thanks', run: () => (rescueDrop(id), setTimeout(offer, 300)) },
      ],
    });
  };
  const restore = (id) => {
    const r = rescueAll()[id];
    if (!r) return;
    if (S.map.id !== id) S.goTo(id);
    const room = plug('room');
    const lay = plug('layout');
    const sc = plug('scene');
    if (r.room) {
      if (!room.sheet(S)) room.start(S);
      room.edit(S, 'Brought back unsaved work', (sh) => {
        sh.layers = r.room.layers;
        sh.lights = r.room.lights ?? [];
        sh.life = r.room.life ?? [];
      });
    }
    if (r.layout) lay.edit(S, 'Brought back unsaved layout', (map) => {
      for (const [k, v] of Object.entries(r.layout)) if (v !== null) map[k] = v;
    }, { spawns: true });
    for (const [sid, steps] of Object.entries(r.scenes ?? {})) {
      sc.sceneId = sid;
      sc.edit(S, 'Brought back an unsaved scene', (st) => st.splice(0, st.length, ...steps));
    }
    rescueDrop(id);
    sound(S, 'happy');
    say(S, 'All back! Save when you\'re happy with it.', { mood: 'happy' });
    setTimeout(() => S.redraw(), 50);
  };
  setTimeout(offer, 1600);

  // ---------- the drawing-cost badge: how heavy this view is, measured after each change ----------
  // (drawn at the game's own size, 100%, a few times, the middle one taken; the game's whole drawing budget is 4 ms
  // a frame: CLAUDE.md "Budgets and caps". Orange near it, red over it.)
  const badge = h('div', { class: 'costbadge', title: 'How long this view takes to draw at the game\'s size, after your last change. The game has 4 ms a frame for all its drawing.' });
  $('overstage').append(badge);
  let measureT = null;
  const measure = () => {
    if (S.mode !== 'edit' || S.stage || !['build', 'checkup', 'notes', 'review', 'scenemaker'].includes(S.open)) return (badge.style.display = 'none');
    const keepView = { ...S.view };
    const times = [];
    try {
      S.view.zoom = 1;
      S.keepInside();
      for (let i = 0; i < 5; i++) {
        const t0 = performance.now();
        S.render();
        times.push(performance.now() - t0);
      }
    } finally {
      Object.assign(S.view, keepView);
      S.render();
    }
    times.sort((a, b) => a - b);
    const ms = times[2];
    badge.style.display = '';
    badge.className = 'costbadge ' + (ms > 4 ? 'over' : ms > 3 ? 'near' : 'ok');
    badge.textContent = `🎨 ${ms.toFixed(1)} ms${ms > 4 ? ' · heavy' : ''}`;
  };
  const later = () => {
    clearTimeout(measureT);
    measureT = setTimeout(measure, 700);
  };
  S.history.onChange?.(later);
  for (const ev of ['map', 'mode']) S.on(ev, later);
  const rec0 = S.history.record.bind(S.history);
  S.history.record = (...a) => {
    const r = rec0(...a);
    later();
    return r;
  };
  setTimeout(measure, 2500);
  S.addKey({ key: 's', ctrl: true, label: 'Save everything changed', run: () => (['build', 'checkup'].includes(S.open) ? saveAll() : null) });

  // ---------- reactions ----------
  const hist = S.history;
  for (const [fn, kind, mood] of [['undo', 'undo', 'spin'], ['redo', 'undo', 'hop']]) {
    const f = hist[fn].bind(hist);
    hist[fn] = (...a) => {
      const r = f(...a);
      if (r) {
        sound(S, kind);
        react(S, mood);
      }
      return r;
    };
  }
  const log0 = S.log;
  S.log = (msg, kind) => {
    log0(msg, kind);
    if (kind === 'err') say(S, `Hmm, something went wrong: ${msg}`, { mood: 'hop', ms: 7000 }), sound(S, 'oops');
    else if (kind === 'warn' && S.easy.mode !== 'play') say(S, String(msg), { ms: 4200 });
  };

  // ---------- keys ----------
  const key = (k, label, run) => S.addKey({ key: k, label, run });
  key('b', 'Build', () => setEasy('build'));
  key('p', 'Play from here', () => setEasy('play'));
  key('c', 'Check the room', () => setEasy('check'));
  key('w', 'Workshop (every expert tool)', () => workshop());

  // ---------- side panels from the top bar: 📌 Note (pin what you see), ⭐ Review (say yes to my changes) ----------
  const SIDES = { notes: ['notebtn', 'Click the room where something looks off, then say what you see. I\'ll get a picture of the spot.'], review: ['reviewbtn', 'What I changed, before and after. A 👍 or a 👎 with a comment is all I need.'], finish: ['finishbtn', 'How much of the game is finished and what is left, read from the game itself.'] };
  const side = (id) => {
    if (S.mode === 'play') setEasy(S.easy.back ?? 'build', { quiet: true });
    if (body.classList.contains('workshop')) workshop(false);
    if (S.open === id) {
      body.classList.remove('showpanel');
      S.openPanel(S.easy.mode === 'check' ? 'checkup' : 'build');
    } else {
      S.openPanel(id);
      body.classList.add('showpanel');
      say(S, SIDES[id][1], { ms: 4000, mood: 'hop' });
    }
    sound(S, 'pick');
    setTimeout(() => S.redraw(), 30);
  };
  $('newmapbtn').addEventListener('click', () => {
    if (S.mode === 'play') setEasy('build', { quiet: true });
    plug('newmap')?.open(S);
    sound(S, 'pick');
  });
  $('notebtn').addEventListener('click', () => side('notes'));
  $('reviewbtn').addEventListener('click', () => side('review'));
  $('finishbtn').addEventListener('click', () => side('finish'));
  // (the chip shows the share finished from the start: the last board read, or one read now by the server)
  plug('finish')?.load(S);
  key('n', 'Pin a note', () => side('notes'));
  key('r', 'Review my changes', () => side('review'));
  // (the button of the side panel that's open is lit; any other tool lets go of it)
  const open1 = S.openPanel;
  S.openPanel = (id) => {
    open1(id);
    for (const [k, [btn]] of Object.entries(SIDES)) $(btn)?.classList.toggle('on', id === k);
  };

  // ---------- the map's picture on its chip ----------
  const thumb = () => {
    try {
      const c = document.createElement('canvas');
      c.width = 76;
      c.height = 52;
      const g = c.getContext('2d');
      const { w, h: mh } = S.mapSize();
      const k = Math.max(76 / w, 52 / mh) / S.SCALE;
      const ww = 76 / (k * S.SCALE);
      const hh = 52 / (k * S.SCALE);
      S.game.drawRegion(g, Math.max(0, w / 2 - ww / 2), Math.max(0, mh / 2 - hh / 2), ww, hh, k * S.SCALE, S.t);
      $('mapthumb').style.backgroundImage = `url(${c.toDataURL()})`;
    } catch {
      // (a map that can't be drawn small keeps a plain chip)
    }
  };
  S.on('map', () => setTimeout(thumb, 400));
  setTimeout(thumb, 600);

  // ---------- time of day ----------
  const tw = $('timeweather');
  for (const [label, hour] of [['Dawn', 6], ['Day', 12], ['Dusk', 18.5], ['Night', 22]]) tw.append(h('button', { class: 'btn tiny', onClick: () => (S.game.setClock(hour), S.redraw(), sound(S, 'pick')) }, label));
  tw.append(h('label', { class: 'chk' }, h('input', { type: 'checkbox', checked: S.store.get('easy:mute', false), onChange: (e) => S.store.set('easy:mute', e.target.checked) }), ' Quiet (no sounds)'));
  tw.append(h('button', { class: 'btn tiny', onClick: () => document.getElementById('logwrap').classList.toggle('open') }, 'The log'));
  // (the View menu closes when you click elsewhere)
  document.addEventListener('pointerdown', (e) => {
    const vm = document.querySelector('.viewmenu');
    if (vm?.open && !vm.contains(e.target)) vm.open = false;
  });

  // ---------- the helper ----------
  let tip = 0;
  $('helperbody').addEventListener('click', () => {
    sound(S, 'mochi');
    say(S, TIPS[tip++ % TIPS.length], { mood: 'hop' });
  });

  // ---------- start in the easy studio ----------
  body.classList.add('easy');
  setEasy('build', { quiet: true });
  if (!S.store.get('easy:toured', false)) {
    S.store.set('easy:toured', true);
    const steps = [
      'Hi! I\'m your studio helper. This is the easy studio: Build, Play and Check up top.',
      TIPS[0],
      TIPS[1],
      TIPS[3],
      'That\'s it! Click me any time for a tip.',
    ];
    let i = 0;
    const next = () => {
      if (i >= steps.length) return;
      say(S, steps[i], { ms: 0, mood: 'hop', actions: [{ label: i < steps.length - 1 ? 'Next ▸' : 'Got it', run: () => (i++, sound(S, 'mochi'), next()) }] });
    };
    setTimeout(next, 900);
  } else setTimeout(() => say(S, 'Welcome back! Drag a part into the room to start.', { ms: 3000, mood: 'hop' }), 900);
  return S;
}
