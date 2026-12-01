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
    saveBtn.textContent = d ? 'Save ●' : 'Saved ✓';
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
    if (n) {
      sound(S, 'save');
      say(S, 'Saved! The game has it now.', { mood: 'happy', ms: 2600 });
    } else say(S, 'Nothing new to save.', { ms: 2000 });
  };
  S.easy.saveAll = saveAll;
  saveBtn.addEventListener('click', saveAll);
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

  // ---------- Notes: pin what you see to the spot (the Notes tool, opened beside the room) ----------
  const note = () => {
    if (S.mode === 'play') setEasy(S.easy.back ?? 'build', { quiet: true });
    if (body.classList.contains('workshop')) workshop(false);
    if (S.open === 'notes') {
      body.classList.remove('showpanel');
      $('notebtn').classList.remove('on');
      S.openPanel(S.easy.mode === 'check' ? 'checkup' : 'build');
    } else {
      S.openPanel('notes');
      body.classList.add('showpanel');
      $('notebtn').classList.add('on');
      say(S, 'Click the room where something looks off, then say what you see. I\'ll get a picture of the spot.', { ms: 4000, mood: 'hop' });
    }
    sound(S, 'pick');
    setTimeout(() => S.redraw(), 30);
  };
  $('notebtn').addEventListener('click', note);
  key('n', 'Pin a note', note);
  // (any other mode or tool lets go of the Note button)
  const open1 = S.openPanel;
  S.openPanel = (id) => {
    open1(id);
    if (id !== 'notes') $('notebtn')?.classList.remove('on');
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
