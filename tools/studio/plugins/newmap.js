// New map (the top bar's ＋ beside the map chip; docs/studio.md "New map"): a map made in four clicks. Name it, pick a
// map whose place it should look like (its art, light and colours are copied from it), pick a kind (a tall hunting
// map in zones, a long path, a small room) and a size; four layouts are drafted on the game's map rules
// (core/mapgen.js: floors 80 apart, ropes where a jump won't reach, packs on the floors) and drawn small to pick
// from. The map is saved into data/studio/maps.js (the game adds it to its maps) and opened, ready to dress in Build.
// Nothing leads there until a door does: put a Door on another map and set where it leads.
import { MAPS } from '../../../src/data/maps.js';
import { MOBS } from '../../../src/data/mobs.js';
import { STUDIO_MAPS } from '../../../src/data/studio/maps.js';
import { layoutDraft, layoutScore } from '../core/mapgen.js';
import { clearArrivals, settleSpots } from '../../../src/data/climb.js';
import { lit } from '../core/jsfile.js';
import { h, button, buttons, note } from '../core/ui.js';

const KINDS = {
  tall: { name: 'Tall hunting map', hint: 'floors stacked in zones by height, MapleStory style', zones: 3, rows: 3, style: 'mixed' },
  long: { name: 'Long path', hint: 'a journey from one side to the other, a few floors', zones: 2, rows: 1, style: 'split' },
  room: { name: 'Small room', hint: 'one room: a floor and a couple of ledges', zones: 1, rows: 1, style: 'long' },
};
const SIZES = { small: ['Small', 900], medium: ['Medium', 1500], large: ['Large', 2200] };
const COLORS = ['#b9f0d8', '#c8d4ff', '#ffd3e6', '#fff0b8'];
// What a copied map keeps: its look, not its own content.
const DROP = ['id', 'name', 'portals', 'spawns', 'npcs', 'nodes', 'scenery', 'gadgets', 'rules', 'springs', 'quests', 'storySpots', 'objects', 'deco', 'townPieces', 'nest', 'habitats', 'spirit', 'zones', 'platforms', 'ropes', 'terrain', 'water', 'lamps', 'width', 'height', 'groundY', 'dungeon', 'town'];

export default {
  id: 'newmap',
  name: 'New map',
  rail: false,
  icon: '＋',
  group: 'edit',
  order: 99,
  init(S) {
    this.o = { name: '', like: S.store.get('newmap:like', 'meadow1'), kind: 'tall', size: 'medium' };
  },
  slug(name) {
    let id = (name || 'new map').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '') || 'new_map';
    if (/^\d/.test(id)) id = 'm_' + id;
    let n = 1;
    let out = id;
    while (MAPS[out]) out = `${id}${++n}`;
    return out;
  },
  // A map's monsters (the ones that live on the map it looks like), for the drafted packs.
  mobsLike(like) {
    const m = MAPS[like];
    const list = [...new Set((m?.spawns ?? []).map((s) => s.mob))].filter((k) => MOBS[k] && !MOBS[k].boss);
    return list.length ? list : Object.keys(MOBS).filter((k) => !MOBS[k].boss).slice(0, 3);
  },
  drafts() {
    const k = KINDS[this.o.kind];
    const W = this.o.kind === 'room' ? Math.min(1000, SIZES[this.o.size][1]) : SIZES[this.o.size][1];
    const G = this.o.kind === 'room' ? 344 : 640;
    const mobs = this.mobsLike(this.o.like);
    const zones = Array.from({ length: k.zones }, (_, i) => ({ name: ['Lower', 'Middle', 'Upper'][i] ?? `Zone ${i + 1}`, color: COLORS[i % COLORS.length], rows: k.rows, style: k.style, mobs: this.o.kind === 'room' ? [] : [mobs[i % mobs.length]] }));
    const desc = { width: W, ground: G, zones, portals: [{ id: 'start', x: 120, y: G, hidden: true }] };
    const out = [];
    for (let s = 1; s <= 12 && out.length < 4; s++) {
      const d = layoutDraft(desc, s * 7 + this.o.size.length);
      const score = layoutScore({ ...d, id: 'draft' }).score ?? 0;
      out.push({ d, score, seed: s });
    }
    return out.sort((a, b) => b.score - a.score).slice(0, 4);
  },
  // A draft drawn small: the ground, the floors, ropes, monsters and the arrival.
  pic(d) {
    const c = document.createElement('canvas');
    c.width = 220;
    c.height = 140;
    const g = c.getContext('2d');
    const k = Math.min(210 / d.width, 130 / d.height);
    const ox = (220 - d.width * k) / 2;
    const oy = (140 - d.height * k) / 2;
    g.fillStyle = '#f3ecff';
    g.fillRect(0, 0, 220, 140);
    g.fillStyle = '#e4d8ff';
    g.fillRect(ox, oy, d.width * k, d.height * k);
    g.strokeStyle = '#7bbb63';
    g.lineWidth = 3;
    g.beginPath();
    d.terrain.forEach(([x, y], i) => (i ? g.lineTo(ox + x * k, oy + y * k) : g.moveTo(ox + x * k, oy + y * k)));
    g.stroke();
    g.fillStyle = '#a8774c';
    for (const p of d.platforms) g.fillRect(ox + p.x * k, oy + p.y * k, Math.max(2, p.w * k), 3);
    g.strokeStyle = '#c79a5a';
    g.lineWidth = 1;
    for (const r of d.ropes) (g.beginPath(), g.moveTo(ox + r.x * k, oy + r.top * k), g.lineTo(ox + r.x * k, oy + r.bottom * k), g.stroke());
    g.fillStyle = '#ff7d8d';
    for (const s of d.spawns) (g.beginPath(), g.arc(ox + s.x * k, oy + s.y * k - 2, 2, 0, 7), g.fill());
    g.fillStyle = '#5fd6a2';
    g.beginPath();
    g.arc(ox + 120 * k, oy + d.groundY * k - 4, 3.5, 0, 7);
    g.fill();
    return c;
  },
  open(S) {
    const host = document.getElementById('overstage');
    host.querySelector('.wizard')?.remove();
    const themes = [];
    const seen = new Set();
    for (const [id, m] of Object.entries(MAPS)) {
      if (m.dungeon || seen.has(m.theme ?? id)) continue;
      seen.add(m.theme ?? id);
      themes.push([id, `${m.name ?? id}${m.theme ? ' (' + m.theme + ')' : ''}`]);
    }
    const name = h('input', { type: 'text', placeholder: 'A name, e.g. Mossy Steps', value: this.o.name });
    name.addEventListener('input', () => (this.o.name = name.value));
    const like = h('select', {}, ...themes.map(([id, label]) => h('option', { value: id, selected: id === this.o.like }, label)));
    like.addEventListener('change', () => ((this.o.like = like.value), S.store.set('newmap:like', like.value), redraft()));
    const chips = (obj, key) => h('div', { class: 'chips' }, Object.entries(obj).map(([id, v]) => h('span', { class: 'chip' + (this.o[key] === id ? ' on' : ''), title: v.hint ?? '', onClick: () => ((this.o[key] = id), this.open(S)) }, v.name ?? v[0])));
    const grid = h('div', { class: 'draftgrid' });
    const redraft = () => {
      grid.replaceChildren();
      for (const [i, x] of this.drafts().entries()) grid.append(h('button', { class: 'dresscell', onClick: () => this.make(S, x.d) }, this.pic(x.d), h('span', {}, `Layout ${i + 1}: ${x.d.platforms.length} floors, ${x.d.spawns.length} monsters`)));
    };
    const el = h('div', { class: 'piececard wizard' },
      h('h4', {}, 'A new map', h('span', { class: 'x', onClick: () => el.remove() }, '✕')),
      h('div', { class: 'row' }, h('span', { class: 'lab' }, 'Name'), name),
      h('div', { class: 'row' }, h('span', { class: 'lab' }, 'Looks like'), like),
      h('div', { class: 'row' }, h('span', { class: 'lab' }, 'Kind'), chips(KINDS, 'kind')),
      h('div', { class: 'row' }, h('span', { class: 'lab' }, 'Size'), chips(Object.fromEntries(Object.entries(SIZES).map(([k, v]) => [k, { name: v[0] }])), 'size')),
      note('Pick a layout (green dot: where you arrive; pink dots: monsters):'),
      grid,
    );
    host.append(el);
    redraft();
    S.easy?.say('Name it, pick a place it should look like, then click a layout.', { ms: 3500, mood: 'hop' });
  },
  async make(S, d) {
    const id = this.slug(this.o.name);
    const base = structuredClone(MAPS[this.o.like] ?? {});
    for (const k of DROP) delete base[k];
    // (the lists every map has, empty to start: the game reads them all)
    const empty = { npcs: [], deco: [], lamps: [], springs: [], objects: [], nodes: [], water: [] };
    const map = { ...empty, ...base, ...structuredClone(d), id, name: this.o.name.trim() || 'New map', portals: d.portals, made: 'studio' };
    if (this.o.kind === 'room') map.zones = [];
    // (a painted meadow paints its own ledges: drafted ones become cherry boughs, each held up by a young cherry)
    if (map.look?.painted === 'petalmeadow') for (const p of map.platforms ?? []) Object.assign(p, { bare: true, art: p.art ?? 'bough' });
    // (the game's own map rules, as every map gets them: nobody starts next to where you arrive, spots settled clear)
    if (!map.dungeon && map.spawns?.length) clearArrivals(map, MOBS, map.nodes);
    settleSpots(map, []);
    STUDIO_MAPS[id] = map;
    MAPS[id] = structuredClone(map);
    const body = `// Maps made in Tengu Studio's New map wizard (docs/studio.md, "New map"), by id: each a whole map (its look taken\n// from a map of the same place, its layout drafted), added to the game's maps (data/maps.js) unless a map of that\n// id already exists. The studio writes this file (never by hand).\nexport const STUDIO_MAPS = {\n${Object.entries(STUDIO_MAPS).map(([k, v]) => `  ${/^[A-Za-z_$][\w$]*$/.test(k) ? k : JSON.stringify(k)}: ${lit(v)},`).join('\n')}\n};\n`;
    const r = await S.api.save('src/data/studio/maps.js', body);
    if (!r.ok) return S.log(`Couldn't save the new map: ${r.why}`, 'err');
    document.querySelector('.wizard')?.remove();
    const sel = document.getElementById('map');
    sel.prepend(h('option', { value: id }, `${map.name}  (${id})`));
    S.goTo(id);
    S.easy?.sound('happy');
    S.easy?.say(`${map.name} is made! Dress it (🏠 Starters or drag parts in), then put a Door on another map that leads here.`, { mood: 'happy', ms: 6000 });
  },
};
