// The studio's panel pieces, so every tool's panel looks and works the same: sections, rows, toggles,
// sliders, pickers, buttons, notes, lists. Plain DOM (no framework); styles in studio.css.
export function h(tag, props = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props ?? {})) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
    else if (k === 'text') el.textContent = v;
    else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2).toLowerCase(), v);
    else if (v === true) el.setAttribute(k, '');
    else el.setAttribute(k, v);
  }
  for (const c of kids.flat(Infinity)) if (c != null && c !== false) el.append(c instanceof Node ? c : document.createTextNode(String(c)));
  return el;
}

// A titled block of a panel; `open` false starts it folded. Folded or open stays as you left it while the
// studio is open (panels are drawn again after every change), by its title up to any ':' (or `id`).
const FOLDS = new Map();
export function section(title, kids, { open = true, hint, id = String(title).split(':')[0].trim() } = {}) {
  const d = h('details', { class: 'sec', open: FOLDS.get(id) ?? open }, h('summary', { title: hint }, title), h('div', { class: 'secbody' }, kids));
  d.addEventListener('toggle', () => FOLDS.set(id, d.open));
  return d;
}

export const note = (text, kind = '') => h('p', { class: 'note ' + kind }, text);
export const row = (label, control, hint) => h('div', { class: 'row', title: hint }, h('span', { class: 'lab' }, label), control);

export function toggle(label, get, set, hint) {
  const box = h('input', { type: 'checkbox' });
  box.checked = Boolean(get());
  box.addEventListener('change', () => set(box.checked));
  return h('label', { class: 'row toggle', title: hint }, box, h('span', {}, label));
}

export function slider(label, { min, max, step = 1, get, set, fmt = (v) => String(v), hint }) {
  const val = h('span', { class: 'val' }, fmt(get()));
  const inp = h('input', { type: 'range', min, max, step, value: get() });
  inp.addEventListener('input', () => {
    const v = Number(inp.value);
    val.textContent = fmt(v);
    set(v);
  });
  return h('div', { class: 'row slider', title: hint }, h('span', { class: 'lab' }, label), inp, val);
}

// `options` [{ value, label, group }]; a long list gets a search box above it.
export function picker(label, options, get, set, { search = options.length > 14, hint } = {}) {
  const sel = h('select', {});
  const fill = (q = '') => {
    sel.replaceChildren();
    const groups = new Map();
    for (const o of options) {
      if (q && !(o.label + ' ' + o.value).toLowerCase().includes(q)) continue;
      const g = o.group ?? '';
      if (!groups.has(g)) groups.set(g, []);
      groups.get(g).push(o);
    }
    for (const [g, list] of groups) {
      const parent = g ? h('optgroup', { label: g }) : sel;
      for (const o of list) parent.append(h('option', { value: o.value, selected: o.value === get() }, o.label));
      if (g) sel.append(parent);
    }
  };
  fill();
  sel.addEventListener('change', () => set(sel.value));
  const kids = [h('span', { class: 'lab' }, label), sel];
  if (search) {
    const s = h('input', { type: 'search', placeholder: 'search', class: 'search' });
    s.addEventListener('input', () => fill(s.value.trim().toLowerCase()));
    kids.splice(1, 0, s);
  }
  return h('div', { class: 'row picker', title: hint }, kids);
}

// whole: a job over the whole game (every map pictured, wandered, sheeted): it says so when pointed at, and the
// smoke run (runner.cjs smoke) leaves it alone, since each has its own runner job (guard, stuck, sheet).
export function button(label, onClick, { kind = '', title, key, whole = false } = {}) {
  const b = h('button', { class: 'btn ' + kind, title: title ?? (whole ? 'A job over the whole game: it takes a while' : key ? `${label} (${key})` : undefined), onClick }, label);
  if (whole) b.dataset.whole = '1';
  return b;
}
export const buttons = (...btns) => h('div', { class: 'btns' }, btns);

// A small table of name: value pairs.
export function facts(pairs) {
  return h('table', { class: 'facts' }, pairs.filter(Boolean).map(([k, v]) => h('tr', {}, h('th', {}, k), h('td', {}, v))));
}

// A searchable list: `items` [{ id, label, sub, badge }], `onPick(item)`.
export function list(items, onPick, { search = true, empty = 'nothing here', max = 400 } = {}) {
  const ul = h('ul', { class: 'list' });
  let current = null;
  const fill = (q = '') => {
    ul.replaceChildren();
    const shown = items.filter((it) => !q || `${it.label} ${it.id} ${it.sub ?? ''}`.toLowerCase().includes(q)).slice(0, max);
    if (!shown.length) ul.append(h('li', { class: 'empty' }, empty));
    for (const it of shown) {
      const li = h('li', { class: it.id === current ? 'on' : '', title: it.id }, h('span', { class: 'lab' }, it.label), it.sub ? h('span', { class: 'sub' }, it.sub) : null, it.badge ? h('span', { class: 'badge' }, it.badge) : null);
      li.addEventListener('click', () => {
        current = it.id;
        for (const x of ul.children) x.classList.remove('on');
        li.classList.add('on');
        onPick(it);
      });
      ul.append(li);
    }
  };
  fill();
  const wrap = h('div', { class: 'listwrap' });
  if (search) {
    const s = h('input', { type: 'search', placeholder: 'search…', class: 'search wide' });
    s.addEventListener('input', () => fill(s.value.trim().toLowerCase()));
    wrap.append(s);
  }
  wrap.append(ul);
  return wrap;
}

// A row of tabs; `tabs` [{ id, label, render(el) }].
export function tabs(list, start = list[0]?.id) {
  const bar = h('div', { class: 'tabs' });
  const body = h('div', { class: 'tabbody' });
  const open = (id) => {
    for (const b of bar.children) b.classList.toggle('on', b.dataset.id === id);
    body.replaceChildren();
    list.find((t) => t.id === id)?.render(body);
  };
  for (const t of list) bar.append(h('button', { class: 'tab', 'data-id': t.id, onClick: () => open(t.id) }, t.label));
  queueMicrotask(() => open(start));
  return h('div', { class: 'tabset' }, bar, body);
}

// A number typed in (with its step), for exact values: a position, a size.
export function num(label, { get, set, step = 1, min, max, hint }) {
  const inp = h('input', { type: 'number', value: get(), step, min, max });
  inp.addEventListener('change', () => {
    const v = Number(inp.value);
    if (Number.isFinite(v)) set(v);
  });
  return h('div', { class: 'row', title: hint }, h('span', { class: 'lab' }, label), inp);
}
// Some words typed in.
export function text(label, { get, set, placeholder, hint }) {
  const inp = h('input', { type: 'text', value: get() ?? '', placeholder });
  inp.addEventListener('change', () => set(inp.value));
  return h('div', { class: 'row', title: hint }, h('span', { class: 'lab' }, label), inp);
}
