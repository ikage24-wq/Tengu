// The easy studio's gadgets and room rules (Build's Gadgets group; the game side is src/world/gadgets.js): placing a
// lever, a pressure plate, a sign or a bridge, picking them in the room, and their card: "When this is pulled /
// stepped on / read, then: show a bridge, hide it, bring monsters, say a line, play a sound, play a scene". Rules are
// kept in the map's layout (`gadgets`, `rules`) through the Layout tool, so undo and Save are the usual ones.
import { MOBS } from '../../../src/data/mobs.js';
import { SCENES } from '../../../src/data/story.js';
import { ITEMS } from '../../../src/data/items.js';
import { QUESTS } from '../../../src/data/quests.js';
import { MAPS } from '../../../src/data/maps.js';
import { h, button, buttons, toggle, slider, note } from '../core/ui.js';
import { soundPicker } from '../core/soundpick.js';

export const GADGET_PARTS = [
  ['lever', 'Lever', 'Up next to it pulls it: make something happen'],
  ['plate', 'Pressure plate', 'standing on it presses it'],
  ['sign', 'Sign', 'Up next to it reads its words'],
  ['chest', 'Chest', 'opens once and gives what it holds'],
  ['bridge', 'Bridge', 'a ledge that appears (or goes) when a rule says so'],
  ['clear', 'When the room is clear…', 'a rule for when every monster here is beaten'],
];
const WHEN = { lever: ['use', 'When it\'s pulled'], plate: ['step', 'When it\'s stepped on'], sign: ['use', 'When it\'s read'], chest: ['use', 'When it\'s opened'] };
const ACTIONS = [['show', 'Show a bridge'], ['hide', 'Hide a bridge'], ['toggle', 'Flip a bridge'], ['spawn', 'Bring monsters'], ['say', 'Say a line'], ['sound', 'Play a sound'], ['scene', 'Play a scene'], ['flag', 'Set a story flag'], ['unflag', 'Clear a story flag'], ['give', 'Give an item'], ['gold', 'Give gold'], ['quest', 'Offer a quest']];
// Every story flag named anywhere in the game's maps (gadgets' pages, rules), for picking one by name.
const allFlags = () => [...new Set(Object.values(MAPS).flatMap((m) => [...(m.rules ?? []).flatMap((r) => [r.if?.flag, ...(r.do ?? []).map((a) => (a.type === 'flag' ? a.name : null))]), ...(m.gadgets ?? []).flatMap((g) => (g.pages ?? []).map((pg) => pg.if?.flag))]).filter(Boolean))].sort();
// A flag-name box with the game's flags offered as you type.
function flagInput(value, onChange) {
  const id = `flags${Math.random().toString(36).slice(2, 7)}`;
  const inp = h('input', { type: 'text', value: value ?? '', placeholder: 'a story flag, e.g. gateOpen', list: id });
  const dl = h('datalist', { id }, ...allFlags().map((f) => h('option', { value: f })));
  inp.addEventListener('change', () => onChange(inp.value.trim().replace(/\s+/g, '_')));
  return h('span', {}, inp, dl);
}
const itemPick = (value, onChange) => {
  const sel = h('select', {}, ...Object.entries(ITEMS).filter(([, it]) => it.type !== 'cash').sort((a, b) => (a[1].name ?? a[0]).localeCompare(b[1].name ?? b[0])).map(([k, it]) => h('option', { value: k, selected: value === k }, it.name ?? k)));
  sel.addEventListener('change', () => onChange(sel.value));
  return sel;
};
const numBox = (value, onChange, min = 1) => {
  const inp = h('input', { type: 'number', value: value ?? min, min, style: 'width:5em' });
  inp.addEventListener('change', () => onChange(Math.max(min, Math.round(Number(inp.value) || min))));
  return inp;
};

export function gadgetIcon(kind) {
  const c = document.createElement('canvas');
  c.width = 86;
  c.height = 70;
  const g = c.getContext('2d');
  const soft = (f, fill, ink) => (g.beginPath(), f(), (g.fillStyle = fill), g.fill(), (g.lineWidth = 2), (g.strokeStyle = ink), g.stroke());
  if (kind === 'lever') {
    soft(() => g.roundRect(28, 50, 30, 10, 4), '#b6bdc8', '#5e617e');
    g.translate(43, 50);
    g.rotate(0.5);
    soft(() => g.roundRect(-3, -30, 6, 30, 3), '#c49a6b', '#653726');
    soft(() => g.arc(0, -32, 6, 0, 7), '#8fe0c0', '#2f8f68');
  } else if (kind === 'plate') soft(() => g.roundRect(18, 46, 50, 8, 4), '#e3e5e8', '#8991a9');
  else if (kind === 'chest') {
    soft(() => g.roundRect(20, 32, 46, 26, 5), '#c98a52', '#5a3020');
    soft(() => g.roundRect(18, 22, 50, 14, [7, 7, 2, 2]), '#d89a5e', '#5a3020');
    soft(() => g.roundRect(38, 30, 10, 10, 3), '#f2c85a', '#8a5a1a');
  } else if (kind === 'sign') {
    soft(() => g.roundRect(41, 34, 5, 28, 2), '#a86a3a', '#4a2a1c');
    soft(() => g.roundRect(22, 16, 42, 22, 5), '#d4c4a7', '#653726');
  } else if (kind === 'bridge') {
    g.setLineDash([5, 4]);
    soft(() => g.roundRect(10, 34, 66, 10, 5), 'rgba(168,119,76,0.35)', '#a8774c');
  } else {
    g.font = '900 30px Nunito, sans-serif';
    g.textAlign = 'center';
    g.fillStyle = '#e26a9f';
    g.fillText('⚡', 43, 48);
  }
  return c;
}

const nextId = (list, base) => {
  let n = 1;
  while ((list ?? []).some((q) => q.id === `${base}${n}`)) n++;
  return `${base}${n}`;
};

// Puts a gadget (or a "room is clear" rule) down at (x, floor y). -> its id
export function placeGadget(S, lay, kind, x, y) {
  let id = null;
  if (kind === 'clear') {
    lay.edit(S, 'A rule: when the room is clear', (map) => {
      id = nextId(map.rules, 'clear');
      (map.rules ??= []).push({ id, when: { type: 'clear' }, do: [{ type: 'say', text: 'The room falls quiet.' }] });
    });
    return { rule: id };
  }
  lay.edit(S, `Placed a ${kind}`, (map) => {
    id = nextId(map.gadgets, kind);
    const g = { id, kind, x: Math.round(x), y: Math.round(y) };
    if (kind === 'sign') g.text = 'Hello, traveller!';
    if (kind === 'chest') Object.assign(g, { text: 'A little treasure!', gives: [{ gold: 100 }] });
    if (kind === 'bridge') Object.assign(g, { w: 140, on: false });
    if (kind === 'plate') g.w = 40;
    (map.gadgets ??= []).push(g);
    // (a lever or plate comes with a rule to start from: it shows the nearest bridge if there is one)
    if (kind === 'lever' || kind === 'plate') {
      const br = (map.gadgets ?? []).filter((q) => q.kind === 'bridge').sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))[0];
      (map.rules ??= []).push({ id: nextId(map.rules, 'r'), when: { type: WHEN[kind][0], of: id }, do: br ? [{ type: 'show', of: br.id }] : [{ type: 'say', text: kind === 'lever' ? 'Clunk!' : 'Click.' }] });
    }
  });
  return { gadget: id };
}

export function gadgetAt(S, x, y) {
  return (S.map.gadgets ?? []).find((g) => (g.kind === 'bridge' ? x >= g.x - (g.w ?? 120) / 2 && x <= g.x + (g.w ?? 120) / 2 && Math.abs(y - g.y) < 12 : Math.abs(g.x - x) < 16 && y > g.y - 34 && y < g.y + 6)) ?? null;
}

// The marks over the room: bridges as dashed ghosts (they're invisible in the game while down), and a line from
// each lever and plate to what its rules change.
export function drawGadgetMarks(S, g, sel) {
  const px = g.px;
  const list = S.map.gadgets ?? [];
  g.save();
  for (const q of list) {
    if (q.kind === 'bridge') {
      g.setLineDash([7 * px, 5 * px]);
      g.strokeStyle = q.id === sel ? '#ffb02e' : '#a8774c';
      g.fillStyle = 'rgba(168,119,76,0.18)';
      g.lineWidth = 2 * px;
      g.beginPath();
      g.roundRect(q.x - (q.w ?? 120) / 2, q.y, q.w ?? 120, 10, 5 * px);
      g.fill();
      g.stroke();
      g.setLineDash([]);
    } else if (q.id === sel) {
      g.strokeStyle = '#ffb02e';
      g.lineWidth = 2.5 * px;
      g.beginPath();
      g.arc(q.x, q.y - 14, 18, 0, Math.PI * 2);
      g.stroke();
    }
  }
  g.setLineDash([3 * px, 4 * px]);
  g.strokeStyle = 'rgba(226,106,159,0.8)';
  g.lineWidth = 1.5 * px;
  for (const r of S.map.rules ?? []) {
    const from = list.find((q) => q.id === r.when?.of);
    if (!from) continue;
    for (const a of r.do ?? []) {
      const to = list.find((q) => q.id === a.of);
      if (!to) continue;
      g.beginPath();
      g.moveTo(from.x, from.y - 14);
      g.quadraticCurveTo((from.x + to.x) / 2, Math.min(from.y, to.y) - 60, to.x, to.y);
      g.stroke();
    }
  }
  g.restore();
}

// The card: what it is, its own settings, and its rules ("When it's pulled, then: …").
export function gadgetCard(S, lay, id, { ruleId = null, close, remove } = {}) {
  const map = S.map;
  const gd = (map.gadgets ?? []).find((q) => q.id === id);
  const rules = ruleId ? (map.rules ?? []).filter((r) => r.id === ruleId) : (map.rules ?? []).filter((r) => r.when?.of === id);
  const bridges = (map.gadgets ?? []).filter((q) => q.kind === 'bridge');
  const editRule = (rid, label, fn) => lay.edit(S, label, (m) => fn(m.rules.find((r) => r.id === rid)));
  const kids = [h('h4', {}, gd ? { lever: 'Lever', plate: 'Pressure plate', sign: 'Sign', bridge: 'Bridge', chest: 'Chest' }[gd.kind] : 'When the room is clear', h('span', { class: 'x', onClick: close }, '✕'))];
  const editG = (label, fn) => lay.edit(S, label, (m) => fn(m.gadgets.find((q) => q.id === id)));
  if (gd?.kind === 'chest') {
    // what it holds: items and gold, each a row; its words when opened and once empty
    const rows = (gd.gives ?? []).map((it, i) => h('div', { class: 'thenrow' },
      it.gold != null ? h('span', {}, 'Gold ', numBox(it.gold, (v) => editG('Gold in the chest', (q) => (q.gives[i].gold = v)))) : h('span', {}, itemPick(it.item, (v) => editG('What\'s in the chest', (q) => (q.gives[i].item = v))), ' x ', numBox(it.n, (v) => editG('How many', (q) => (q.gives[i].n = v)))),
      h('span', { class: 'x', title: 'Take it out', onClick: () => editG('Took it out of the chest', (q) => q.gives.splice(i, 1)) }, '✕')));
    const said = h('input', { type: 'text', value: gd.text ?? '' });
    said.addEventListener('change', () => editG('What the chest says', (q) => (q.text = said.value || undefined)));
    const empty = h('input', { type: 'text', value: gd.emptyText ?? '', placeholder: "It's empty." });
    empty.addEventListener('change', () => editG('What it says once empty', (q) => (q.emptyText = empty.value || undefined)));
    kids.push(h('div', { class: 'rulebox' }, h('div', { class: 'whenlab' }, 'It holds (given once, then it stays open):'), ...rows,
      buttons(button('＋ An item', () => editG('An item in the chest', (q) => (q.gives ??= []).push({ item: 'red_potion', n: 1 }))), button('＋ Gold', () => editG('Gold in the chest', (q) => (q.gives ??= []).push({ gold: 100 }))))),
      h('div', { class: 'row' }, h('span', { class: 'lab' }, 'Opening it says'), said),
      h('div', { class: 'row' }, h('span', { class: 'lab' }, 'Once empty'), empty));
  }
  if (gd && (gd.kind === 'sign' || gd.kind === 'chest')) {
    // pages: "when this story flag is on, it says ... instead" (the last page that fits is the one in force)
    const pages = (gd.pages ?? []).map((pg, i) => {
      const t = h('input', { type: 'text', value: pg.text ?? '' });
      t.addEventListener('change', () => editG('What it says then', (q) => (q.pages[i].text = t.value)));
      const notT = toggle('…is off', () => Boolean(pg.if?.not), (v) => editG('Flag on or off', (q) => (q.pages[i].if = { ...q.pages[i].if, not: v || undefined })));
      return h('div', { class: 'thenrow' }, h('span', {}, 'When '), flagInput(pg.if?.flag, (v) => editG('Which flag', (q) => (q.pages[i].if = { ...q.pages[i].if, flag: v }))), notT, h('span', {}, ' it says '), t,
        h('span', { class: 'x', title: 'Take this page out', onClick: () => editG('Took a page out', (q) => q.pages.splice(i, 1)) }, '✕'));
    });
    kids.push(h('div', { class: 'rulebox' }, h('div', { class: 'whenlab' }, 'As the story goes on (pages):'), ...pages,
      buttons(button('＋ When the story changes…', () => editG('A page', (q) => (q.pages ??= []).push({ if: { flag: allFlags()[0] ?? 'storyFlag' }, text: '…' }))))));
  }
  if (gd?.kind === 'sign') {
    const t = h('textarea', { rows: 2 }, gd.text ?? '');
    t.addEventListener('change', () => lay.edit(S, 'The sign\'s words', (m) => (m.gadgets.find((q) => q.id === id).text = t.value)));
    kids.push(h('div', { class: 'row' }, h('span', { class: 'lab' }, 'It says'), t));
  }
  if (gd?.kind === 'bridge') {
    kids.push(slider('Width', { min: 40, max: 600, step: 4, get: () => gd.w ?? 120, set: (v) => lay.edit(S, 'Bridge width', (m) => (m.gadgets.find((q) => q.id === id).w = v)), fmt: (v) => String(v) }));
    kids.push(toggle('Up from the start', () => Boolean(gd.on), (v) => lay.edit(S, v ? 'Bridge up at the start' : 'Bridge down at the start', (m) => (m.gadgets.find((q) => q.id === id).on = v || undefined))));
    kids.push(note('Levers and plates show, hide or flip it. It\'s a real ledge in the game while it\'s up.'));
  }
  if (!gd || WHEN[gd.kind]) {
    for (const r of rules) {
      const rows = (r.do ?? []).map((a, i) => {
        const type = h('select', {}, ...ACTIONS.map(([v, l]) => h('option', { value: v, selected: a.type === v }, l)));
        type.addEventListener('change', () => editRule(r.id, 'What happens', (rr) => (rr.do[i] = type.value === 'unflag' ? { type: 'flag', name: allFlags()[0] ?? '', to: false } : { type: type.value, ...(['show', 'hide', 'toggle'].includes(type.value) ? { of: bridges[0]?.id } : type.value === 'spawn' ? { mob: Object.keys(MOBS).find((k) => !MOBS[k].boss), n: 2 } : type.value === 'say' ? { text: '…' } : type.value === 'sound' ? { name: 'chimeBell' } : type.value === 'flag' ? { name: allFlags()[0] ?? 'storyFlag' } : type.value === 'give' ? { item: 'red_potion', n: 1 } : type.value === 'gold' ? { n: 100 } : { id: '' }) })));
        if (a.type === 'flag' && a.to === false) type.value = 'unflag';
        let arg = null;
        if (['show', 'hide', 'toggle'].includes(a.type)) {
          arg = h('select', {}, ...(bridges.length ? bridges.map((b) => h('option', { value: b.id, selected: a.of === b.id }, b.id)) : [h('option', { value: '' }, '(place a Bridge first)')]));
          arg.addEventListener('change', () => editRule(r.id, 'Which bridge', (rr) => (rr.do[i].of = arg.value)));
        } else if (a.type === 'spawn') {
          arg = h('select', {}, ...Object.keys(MOBS).filter((k) => !MOBS[k].boss).map((k) => h('option', { value: k, selected: a.mob === k }, MOBS[k].name)));
          arg.addEventListener('change', () => editRule(r.id, 'Which monster', (rr) => (rr.do[i].mob = arg.value)));
        } else if (a.type === 'say') {
          arg = h('input', { type: 'text', value: a.text ?? '' });
          arg.addEventListener('change', () => editRule(r.id, 'What it says', (rr) => (rr.do[i].text = arg.value)));
        } else if (a.type === 'sound') {
          // (every game sound, grouped, with ▶ to hear it: core/soundpick.js)
          arg = soundPicker(a.name, (n) => editRule(r.id, 'Which sound', (rr) => (rr.do[i].name = n)), { search: false });
        } else if (a.type === 'flag') {
          arg = flagInput(a.name, (v) => editRule(r.id, 'Which story flag', (rr) => (rr.do[i].name = v)));
        } else if (a.type === 'give') {
          arg = h('span', {}, itemPick(a.item, (v) => editRule(r.id, 'Which item', (rr) => (rr.do[i].item = v))), ' x ', numBox(a.n, (v) => editRule(r.id, 'How many', (rr) => (rr.do[i].n = v))));
        } else if (a.type === 'gold') {
          arg = numBox(a.n, (v) => editRule(r.id, 'How much gold', (rr) => (rr.do[i].n = v)));
        } else if (a.type === 'quest') {
          arg = h('select', {}, h('option', { value: '' }, '(pick a quest)'), ...Object.entries(QUESTS).map(([k, q]) => h('option', { value: k, selected: a.id === k }, q.name ?? k)));
          arg.addEventListener('change', () => editRule(r.id, 'Which quest', (rr) => (rr.do[i].id = arg.value)));
        } else if (a.type === 'scene') {
          arg = h('select', {}, h('option', { value: '' }, '(pick a scene)'), ...Object.keys(SCENES).filter((k) => !k.includes('~')).map((k) => h('option', { value: k, selected: a.id === k }, k)));
          arg.addEventListener('change', () => editRule(r.id, 'Which scene', (rr) => (rr.do[i].id = arg.value)));
        }
        const x = h('span', { class: 'x', title: 'Take this out', onClick: () => editRule(r.id, 'Took a step out', (rr) => rr.do.splice(i, 1)) }, '✕');
        return h('div', { class: 'thenrow' }, type, arg, x);
      });
      kids.push(h('div', { class: 'rulebox' },
        h('div', { class: 'whenlab' }, (gd ? WHEN[gd.kind][1] : 'When every monster here is beaten') + ', then:'),
        ...rows,
        h('div', { class: 'thenrow' }, h('span', {}, 'Only while '), flagInput(r.if?.flag, (v) => editRule(r.id, 'Only while…', (rr) => (rr.if = v ? { ...rr.if, flag: v } : undefined))), toggle('…is off', () => Boolean(r.if?.not), (v) => editRule(r.id, 'Flag on or off', (rr) => (rr.if = { ...rr.if, not: v || undefined })))),
        buttons(
          button('＋ Then…', () => editRule(r.id, 'Another step', (rr) => (rr.do ??= []).push({ type: 'say', text: '…' }))),
          toggle('Only the first time', () => r.once !== false, (v) => editRule(r.id, v ? 'Only the first time' : 'Every time', (rr) => (rr.once = v ? undefined : false))),
        ),
      ));
    }
    if (gd && !rules.length) kids.push(buttons(button('＋ A rule', () => lay.edit(S, 'A rule', (m) => (m.rules ??= []).push({ id: nextId(m.rules, 'r'), when: { type: WHEN[gd.kind][0], of: id }, do: [{ type: 'say', text: '…' }] })))));
  }
  kids.push(buttons(button('Remove', () => {
    lay.edit(S, 'Removed a gadget', (m) => {
      if (gd) m.gadgets = m.gadgets.filter((q) => q.id !== id);
      m.rules = (m.rules ?? []).filter((r) => (gd ? r.when?.of !== id : r.id !== ruleId)).map((r) => ({ ...r, do: (r.do ?? []).filter((a) => a.of !== id) }));
    });
    remove?.();
  }, { kind: 'danger' })));
  return h('div', { class: 'piececard gadgetcard' }, kids);
}
