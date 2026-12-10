// The Workshop's tool list and the finder (2026-12-07, the player: "remove the clutter"). Forty tools in one long
// list is a hunt, so:
//   - each group folds, and stays as you left it;
//   - the tools you pinned (right-click a tool) sit at the top on their own, or, until you pin any, the few you open
//     most;
//   - the finder (Ctrl+K, or the magnifier) finds any tool, map or action by a bit of its name or of what it does.
import { h } from './ui.js';

const GROUPS = ['view', 'edit', 'make', 'check', 'output'];
export const GROUP_NAMES = { view: 'Look around', edit: 'Change the map', make: 'Make things', check: 'Check', output: 'Pictures and films' };
// (a tool's icon is a short string; anything else, a method that happens to be called `icon`, is not shown as text)
export const iconOf = (p) => (typeof p.icon === 'string' && p.icon.length <= 4 ? p.icon : p.name[0]);
const MOST = 5;

export function buildRail(S, rail) {
  const store = S.store;
  const folds = store.get('rail:fold', {});
  const use = store.get('rail:use', {});
  let pins = store.get('rail:pins', []).filter((id) => S.plugins.some((p) => p.id === id && p.rail !== false));
  const tools = S.plugins.filter((p) => p.rail !== false);
  // (the most used, as they stood when the studio opened: the list doesn't shuffle under the pointer while you work)
  const most = tools.filter((p) => (use[p.id] ?? 0) >= 3).sort((a, b) => use[b.id] - use[a.id]).slice(0, MOST).map((p) => p.id);

  const toolButton = (p) => {
    const pinned = pins.includes(p.id);
    return h('button', {
      'data-id': p.id,
      class: pinned ? 'pinned' : '',
      title: `${p.name}${p.hint ? ': ' + p.hint : ''}\n(right-click to ${pinned ? 'unpin' : 'pin to the top'})`,
      onClick: () => S.openPanel(p.id),
      onContextmenu: (e) => {
        e.preventDefault();
        pins = pinned ? pins.filter((id) => id !== p.id) : [...pins, p.id];
        store.set('rail:pins', pins);
        S.log(pinned ? `${p.name} unpinned.` : `${p.name} pinned to the top of the tools.`);
        draw();
      },
    }, h('span', { class: 'ic' }, iconOf(p)), h('span', { class: 'nm' }, p.name));
  };
  const heading = (id, name, n) => h('div', {
    class: 'railgroup' + (folds[id] ? ' folded' : ''),
    role: 'button',
    title: folds[id] ? `${name}: ${n} tools (click to open)` : `${name} (click to fold away)`,
    onClick: () => {
      folds[id] = !folds[id];
      store.set('rail:fold', folds);
      draw();
    },
  }, name, h('span', { class: 'fold' }, folds[id] ? ` ▸ ${n}` : ''));

  function draw() {
    rail.replaceChildren();
    rail.append(h('button', { class: 'railfind', title: 'Find any tool, map or action by typing a bit of its name (Ctrl+K)', onClick: () => S.finder?.open() }, h('span', { class: 'ic' }, '🔍'), h('span', { class: 'nm' }, 'Find')));
    const top = pins.length ? pins : most;
    if (top.length) {
      rail.append(heading('top', pins.length ? 'Pinned' : 'Most used', top.length));
      if (!folds.top) for (const id of top) rail.append(toolButton(tools.find((p) => p.id === id)));
    }
    for (const g of GROUPS) {
      const list = tools.filter((p) => (p.group ?? 'view') === g);
      if (!list.length) continue;
      rail.append(heading(g, GROUP_NAMES[g] ?? g, list.length));
      if (!folds[g]) for (const p of list) rail.append(toolButton(p));
    }
    for (const b of rail.querySelectorAll('button[data-id]')) b.classList.toggle('on', b.dataset.id === S.open);
  }
  draw();

  // (every opening counted, for "Most used")
  const open0 = S.openPanel;
  S.openPanel = (id) => {
    if (S.open !== id) {
      use[id] = (use[id] ?? 0) + 1;
      store.set('rail:use', use);
    }
    // (a tool opened from the finder shows even when its group is folded: unfold it)
    const p = tools.find((q) => q.id === id);
    if (p && folds[p.group ?? 'view'] && !(pins.length ? pins : most).includes(id)) {
      folds[p.group ?? 'view'] = false;
      store.set('rail:fold', folds);
      draw();
    }
    return open0(id);
  };
  return { draw, use };
}

// How well `q` (lower case words) fits a thing called `name` that does `more`: 0 = not at all.
export function fit(q, name, more = '') {
  const n = name.toLowerCase();
  const hay = `${n} ${more.toLowerCase()}`;
  const words = q.split(/\s+/).filter(Boolean);
  if (!words.length) return 1;
  let score = 0;
  for (const w of words) {
    if (n.startsWith(w)) score += 6;
    else if (new RegExp(`(^|[^a-z0-9])${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`).test(n)) score += 4;
    else if (n.includes(w)) score += 3;
    else if (hay.includes(w)) score += 1;
    else return 0;
  }
  return score;
}

export function installFinder(S) {
  const store = S.store;
  const input = h('input', { type: 'text', placeholder: 'Find a tool, a map or an action…', spellcheck: 'false', autocomplete: 'off' });
  const list = h('div', { class: 'finderlist' });
  const box = h('div', { class: 'finderbox' }, input, list, h('div', { class: 'finderhelp' }, '↑ ↓ to choose · Enter to go · Esc to close'));
  const wrap = h('div', { id: 'finder', onMousedown: (e) => e.target === wrap && close() }, box);
  document.body.append(wrap);
  let shown = [];
  let at = 0;

  const plug = (id) => S.plugins.find((p) => p.id === id);
  const openTool = (p) => {
    const mode = { build: 'build', checkup: 'check' }[p.id];
    if (mode) return document.querySelector(`#modes [data-mode="${mode}"]`)?.click();
    if (p.id === 'notes' || p.id === 'review') return S.open === p.id ? null : document.getElementById(p.id === 'notes' ? 'notebtn' : 'reviewbtn')?.click();
    if (!document.body.classList.contains('workshop')) S.easy?.workshop(true);
    S.openPanel(p.id);
  };
  // Everything there is to find: [{ kind, name, more, icon, key, run }]
  const things = () => {
    const out = [];
    for (const p of S.plugins) {
      if (!p.panel) continue;
      out.push({ kind: 'Tool', id: 'tool:' + p.id, name: p.name, more: `${p.hint ?? ''} ${GROUP_NAMES[p.group ?? 'view'] ?? ''} ${p.id}`, icon: iconOf(p), sub: p.hint ?? '', run: () => openTool(p) });
    }
    for (const k of S.shortcuts?.() ?? []) {
      if (!k.label) continue;
      const combo = `${k.ctrl ? 'Ctrl+' : ''}${k.shift ? 'Shift+' : ''}${k.key.length === 1 ? k.key.toUpperCase() : k.key}`;
      out.push({ kind: 'Action', id: 'key:' + combo + k.label, name: k.label, more: combo, icon: '⌨', sub: combo, run: () => k.run(S) });
    }
    for (const m of S.game.maps()) out.push({ kind: 'Map', id: 'map:' + m.value, name: m.label, more: `${m.value} ${m.group ?? ''}`, icon: '🗺', sub: `${m.group ?? ''} · ${m.value}`, run: () => S.goTo(m.value) });
    return out;
  };
  const ORDER = { Tool: 0, Action: 1, Map: 2 };
  function refresh() {
    const q = input.value.trim().toLowerCase();
    const all = things();
    if (!q) {
      // (nothing typed: what you picked last, then the tools you open most)
      const recent = store.get('finder:recent', []);
      const use = store.get('rail:use', {});
      const first = recent.map((id) => all.find((t) => t.id === id)).filter(Boolean);
      const rest = all.filter((t) => t.kind === 'Tool' && !first.includes(t)).sort((a, b) => (use[b.id.slice(5)] ?? 0) - (use[a.id.slice(5)] ?? 0));
      shown = [...first, ...rest].slice(0, 9);
    } else {
      shown = all.map((t) => ({ t, s: fit(q, t.name, t.more) })).filter((x) => x.s > 0).sort((a, b) => b.s - a.s || ORDER[a.t.kind] - ORDER[b.t.kind] || a.t.name.localeCompare(b.t.name)).slice(0, 12).map((x) => x.t);
    }
    at = Math.min(at, Math.max(0, shown.length - 1));
    list.replaceChildren(...(shown.length ? shown.map((t, i) => h('button', { class: 'finderrow' + (i === at ? ' on' : ''), onClick: () => pick(i), onMousemove: () => i !== at && ((at = i), mark()) }, h('span', { class: 'ic' }, t.icon), h('span', { class: 'nm' }, t.name), h('span', { class: 'sub' }, t.sub), h('span', { class: 'kind' }, t.kind))) : [h('p', { class: 'findernone' }, 'Nothing by that name.')]));
  }
  const mark = () => [...list.children].forEach((el, i) => el.classList?.toggle('on', i === at));
  function pick(i) {
    const t = shown[i];
    if (!t) return;
    store.set('finder:recent', [t.id, ...store.get('finder:recent', []).filter((id) => id !== t.id)].slice(0, 5));
    close();
    t.run();
  }
  function open() {
    if (S.mode === 'play') return;
    wrap.classList.add('open');
    input.value = '';
    at = 0;
    refresh();
    input.focus();
  }
  function close() {
    wrap.classList.remove('open');
    input.blur();
  }
  input.addEventListener('input', () => {
    at = 0;
    refresh();
  });
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') close();
    else if (e.key === 'Enter') pick(at);
    else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      at = (at + (e.key === 'ArrowDown' ? 1 : shown.length - 1)) % Math.max(1, shown.length);
      mark();
      list.children[at]?.scrollIntoView({ block: 'nearest' });
    } else return;
    e.preventDefault();
    e.stopPropagation();
  });
  // (Ctrl+K from anywhere, typing or not)
  window.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      wrap.classList.contains('open') ? close() : open();
    }
  }, true);
  S.finder = { open, close, things, isOpen: () => wrap.classList.contains('open') };
  return S.finder;
}
