// Build (the easy studio's main mode, docs/studio.md "The easy studio"): everything you can put in a room is a part
// in one tray along the bottom, grouped down the left (floors, climbing, doors, monsters, props, lights, nature,
// the front frame, spots, kits, scenes, eraser). Drag a part into the room (or click it, then click the room): a
// ghost shows where it lands, green where it fits and red where it can't (it snaps onto floors and shelves by
// itself). Click anything in the room to pick it: a small card shows what it is with a few plain settings
// (size, colour, another look, flip, copy, remove) and "More" opens its full tool in the Workshop. It drives the
// Room and Layout tools underneath (their undo, saving and checks), so nothing is done two ways.
import { PIECE_KINDS, paramsOf } from '../../../src/render/roompieces/index.js';
import { PALETTES, ramp } from '../../../src/render/roompieces/paint.js';
import { itemBounds } from '../../../src/render/roomsheet.js';
import { KITS } from '../../../src/data/studio/kits.js';
import { ROOMS } from '../../../src/data/rooms/index.js';
import { MOBS } from '../../../src/data/mobs.js';
import { SCENES } from '../../../src/data/story.js';
import { h, slider, button, buttons, toggle, note } from '../core/ui.js';
import { THEMES, PACKS } from '../../../src/data/library/index.js';
import { MADE } from '../../../src/data/pieces/index.js';
import { themeList, itemsOf, paletteOf } from '../core/library.js';
import { usePalette, propThumb } from '../core/librarydraw.js';
import { libraryFolders, loadTheme, propToGame, fxToGame } from '../core/libraryio.js';
import { drawFx } from '../core/librarydraw.js';
import { MADE_FX } from '../../../src/data/fx/index.js';
import { floorUnder } from '../core/easy.js';
import { NPCS } from '../../../src/data/npcs.js';
import { NPC_EDITS } from '../../../src/data/edits/npcs.js';
import { lit } from '../core/jsfile.js';
import { HAIR_STYLES } from '../../../src/render/hero.js';
import { GADGET_PARTS, gadgetIcon, placeGadget, gadgetAt, gadgetCard, drawGadgetMarks } from './gadgetkit.js';
import { personCard } from './peoplekit.js';

const CATS = [
  { id: 'props', name: 'Props', layer: 'room', subs: ['Furniture', 'Story', 'Structure', 'Floor', 'Made'] },
  { id: 'library', name: 'Library', layer: 'room' },
  { id: 'lights', name: 'Lights', layer: 'room' },
  { id: 'ambience', name: 'Ambience', layer: 'room' },
  { id: 'nature', name: 'Nature', layer: 'room' },
  { id: 'front', name: 'Front', layer: 'room' },
  { id: 'kits', name: 'Kits', layer: 'room' },
  { id: 'floors', name: 'Floors', layer: 'layout' },
  { id: 'climb', name: 'Climb', layer: 'layout' },
  { id: 'doors', name: 'Doors', layer: 'layout' },
  { id: 'monsters', name: 'Monsters', layer: 'layout' },
  { id: 'people', name: 'People', layer: 'layout' },
  { id: 'spots', name: 'Spots', layer: 'layout' },
  { id: 'gadgets', name: 'Gadgets', layer: 'layout' },
  // (a painted map's own scenery: its trees, landmarks and the floor's marks, drawn by the map's painter from the map's
  // `scenery`; only on maps painted that way)
  { id: 'scenery', name: 'Scenery', layer: 'layout', when: (S) => S.map?.look?.painted === 'petalmeadow' },
  { id: 'farview', name: 'Far view', layer: 'none', when: (S) => S.map?.look?.painted === 'petalmeadow' },
  { id: 'scenes', name: 'Scenes', layer: 'none' },
  { id: 'eraser', name: 'Eraser', layer: 'both' },
];
const LIGHTS = [
  ['pool', 'Light pool', 'a warm or cool glow round a point'],
  ['shade', 'Shade', 'a soft dark patch'],
  ['shaft', 'Light shaft', 'a beam from a window'],
  ['motes', 'Dust in the light', 'motes drifting in a beam'],
];
const LAYOUT_PARTS = {
  floors: [['platforms', 'Ledge', 'a floor to stand on: drag its ends in the room to stretch it'], ['terrain', 'Ground point', 'bend the ground: hills and slopes']],
  climb: [['ropes', 'Rope', 'hangs from the ledge above'], ['ladder', 'Ladder', 'a ladder down from the ledge above'], ['springs', 'Spring', 'bounces you up']],
  doors: [['portals', 'Door', 'a door to another map']],
  spots: [['nodes', 'Gathering spot', 'herbs, ore, fruit'], ['lamps', 'Street lamp', 'lights up at night']],
};
// The meadow's painted scenery (render/petalmeadow/), each with how it stands and what it starts as.
const SCENERY_PARTS = [
  ['cherry', 'Cherry tree', 'a big cherry: put boughs (ledges painted as boughs) beside it to climb'],
  ['flower', 'Giant flower', 'the giant flower: its leaves are ledges painted as leaves'],
  ['stake', 'Stake', 'a garden cane propping a flower up'],
  ['hive', 'Hive', 'hangs under the ledge above it'],
  ['bush', 'Bush', 'a soft flowering bush'],
  ['drift', 'Petal drift', 'fallen petals piled on the grass'],
  ['clover', 'Clover patch', 'clover in the grass'],
  ['stone', 'Flat stone', 'a flat stone in the grass'],
  ['path', 'Worn path', 'where everyone walks'],
];
// The little picture for each, drawn the way the meadow paints it (shapes and colours, not a stand-in square).
function sceneryThumb(kind) {
  const c = canvasOf();
  const g = c.getContext('2d');
  const W = c.width;
  const H = c.height;
  const blob = (x, y, rx, ry, fill, ink) => (g.beginPath(), g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2), (g.fillStyle = fill), g.fill(), (g.lineWidth = 1.5), (g.strokeStyle = ink), g.stroke());
  const gy = H - 8;
  if (kind === 'cherry') {
    g.fillStyle = '#a87a6c';
    g.fillRect(W / 2 - 4, gy - 30, 8, 30);
    for (const [dx, dy, r] of [[-12, -38, 14], [12, -40, 14], [0, -50, 15], [0, -34, 12]]) blob(W / 2 + dx, gy + dy, r, r * 0.85, '#ffc0d8', '#c8648e');
  } else if (kind === 'flower') {
    g.strokeStyle = '#7cc278';
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(W / 2 - 6, gy);
    g.quadraticCurveTo(W / 2 - 10, gy - 30, W / 2 + 8, gy - 44);
    g.stroke();
    for (let i = 0; i < 8; i++) blob(W / 2 + 12 + Math.cos(i * 0.785) * 11, gy - 46 + Math.sin(i * 0.785) * 7, 7, 4, '#ffb0cc', '#c8648e');
    blob(W / 2 + 12, gy - 46, 7, 5, '#ffe27a', '#a8701e');
    blob(W / 2 - 16, gy - 20, 12, 4, '#98d888', '#4a9058');
  } else if (kind === 'stake') {
    g.fillStyle = '#e8bf8e';
    g.fillRect(W / 2 - 2, gy - 54, 4, 54);
    g.strokeStyle = '#fbf3e0';
    g.lineWidth = 2;
    for (const y of [gy - 40, gy - 20]) (g.beginPath(), g.moveTo(W / 2, y), g.lineTo(W / 2 + 12, y + 3), g.stroke());
  } else if (kind === 'hive') {
    g.fillStyle = '#98d888';
    g.fillRect(8, 8, W - 16, 6);
    for (let i = 0; i < 4; i++) blob(W / 2, 22 + i * 9, 10 + Math.sin((i + 0.7) / 4 * Math.PI) * 6, 5, i % 2 ? '#ffe27a' : '#f6c44a', '#a8701e');
  } else if (kind === 'bush') {
    for (const [dx, dy, r] of [[-10, -10, 12], [10, -11, 12], [0, -20, 12]]) blob(W / 2 + dx, gy + dy, r, r * 0.85, '#a6e08f', '#46906a');
    for (const [dx, dy] of [[-8, -14], [6, -22], [12, -9]]) blob(W / 2 + dx, gy + dy, 2.4, 2.4, '#ffb0cc', '#c8648e');
  } else {
    g.fillStyle = '#86cf7a';
    g.fillRect(4, gy - 3, W - 8, 6);
    const col = { drift: '#ffd6e6', clover: '#62b27a', stone: '#e2d4ea', path: '#f6e2c4' }[kind];
    if (kind === 'path') blob(W / 2, gy, 26, 3, col, '#d8b088');
    else if (kind === 'stone') blob(W / 2, gy - 1, 14, 4, col, '#9c86b0');
    else for (let i = 0; i < 7; i++) blob(W / 2 - 15 + i * 5, gy - 1 + (i % 2), 3.6, 1.8, col, kind === 'drift' ? '#c8648e' : '#46906a');
  }
  return c;
}
const SWATCH = (name) => ramp(name)?.[2] ?? '#ccc';
// The nature brush: drag along a floor and these grow where you pass (a new look each, never a stamped row).
const BRUSHES = {
  flowers: { name: 'Flowers', pieces: ['flowers', 'flowers', 'fern'], gap: 22 },
  greens: { name: 'Ferns and saplings', pieces: ['fern', 'fern', 'sapling', 'flowers'], gap: 30 },
  stones: { name: 'Stones', pieces: ['stones', 'pebbles', 'pebbles', 'boulder'], gap: 26 },
  mushrooms: { name: 'Mushrooms', pieces: ['mushrooms', 'mushrooms', 'fern'], gap: 28 },
};
// Room starters: the dresser (core/dress.js) set to a style, dressing the room from scratch five ways to pick from.
const STARTERS = [
  { name: 'Cosy cottage', o: { full: 0.7, wood: 'oak', cloth: 'rose', paper: 'cream', metal: 'brass' } },
  { name: 'Old library', o: { full: 0.8, wood: 'walnut', cloth: 'indigo', paper: 'paper', metal: 'brass' } },
  { name: 'Forest hut', o: { full: 0.6, wood: 'bark', cloth: 'sage', paper: 'paper', metal: 'iron' } },
  { name: 'Night tower', o: { full: 0.55, wood: 'heart', cloth: 'lavender', paper: 'cream', metal: 'iron' } },
  { name: 'Neat and simple', o: { full: 0.3, wood: 'walnut', cloth: 'plum', paper: 'paper', metal: 'brass' } },
];

// A small picture for a part (drawn once, kept).
const thumbs = new Map();
function canvasOf(w = 86, h0 = 70) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h0;
  return c;
}
function iconThumb(kind) {
  const c = canvasOf();
  const g = c.getContext('2d');
  g.lineCap = 'round';
  const fill = (col, f) => ((g.fillStyle = col), g.beginPath(), f(), g.fill());
  const rr = (x, y, w, hh, r) => g.roundRect(x, y, w, hh, r);
  switch (kind) {
    case 'platforms':
      fill('#a8774c', () => rr(14, 38, 58, 12, 6));
      fill('#8fd07a', () => rr(12, 32, 62, 10, 5));
      break;
    case 'terrain':
      g.strokeStyle = '#7ec98f';
      g.lineWidth = 6;
      g.beginPath();
      g.moveTo(8, 52);
      g.quadraticCurveTo(30, 18, 50, 40);
      g.quadraticCurveTo(64, 52, 78, 30);
      g.stroke();
      fill('#ffd98a', () => g.arc(50, 40, 5, 0, 7));
      break;
    case 'ropes':
      g.strokeStyle = '#c79a5a';
      g.lineWidth = 5;
      g.setLineDash([5, 3]);
      g.beginPath();
      g.moveTo(43, 8);
      g.lineTo(43, 62);
      g.stroke();
      break;
    case 'ladder':
      g.strokeStyle = '#a87a40';
      g.lineWidth = 4;
      for (const x of [32, 54]) (g.beginPath(), g.moveTo(x, 8), g.lineTo(x, 62), g.stroke());
      g.lineWidth = 3;
      for (let y = 14; y < 60; y += 9) (g.beginPath(), g.moveTo(32, y), g.lineTo(54, y), g.stroke());
      break;
    case 'springs':
      g.strokeStyle = '#ff8fbf';
      g.lineWidth = 4;
      g.beginPath();
      for (let i = 0; i <= 6; i++) g.lineTo(i % 2 ? 54 : 32, 58 - i * 7);
      g.stroke();
      fill('#ffb3d4', () => rr(26, 12, 34, 7, 3));
      break;
    case 'portals':
      fill('#ff8fbf', () => (g.moveTo(28, 62), g.lineTo(28, 30), g.arc(43, 30, 15, Math.PI, 0), g.lineTo(58, 62)));
      fill('#fff6', () => g.arc(52, 46, 2.5, 0, 7));
      break;
    case 'nodes':
      fill('#7ec98f', () => g.ellipse(43, 44, 16, 9, 0, 0, 7));
      fill('#ff9ec8', () => g.arc(36, 36, 5, 0, 7));
      fill('#ffd98a', () => g.arc(50, 34, 5, 0, 7));
      break;
    case 'lamps':
      fill('#8a7aa8', () => rr(41, 24, 4, 38, 2));
      fill('#ffe6a0', () => rr(33, 12, 20, 16, 6));
      g.fillStyle = 'rgba(255,214,110,0.3)';
      g.beginPath();
      g.arc(43, 20, 20, 0, 7);
      g.fill();
      break;
    case 'pool':
      g.fillStyle = 'rgba(255,200,120,0.55)';
      g.beginPath();
      g.arc(43, 35, 26, 0, 7);
      g.fill();
      fill('#ffe6a0', () => g.arc(43, 35, 9, 0, 7));
      break;
    case 'shade':
      g.fillStyle = 'rgba(60,40,90,0.45)';
      g.beginPath();
      g.ellipse(43, 35, 32, 22, 0, 0, 7);
      g.fill();
      break;
    case 'shaft':
      g.fillStyle = 'rgba(220,214,255,0.7)';
      g.beginPath();
      g.moveTo(32, 6);
      g.lineTo(46, 6);
      g.lineTo(70, 64);
      g.lineTo(30, 64);
      g.fill();
      break;
    case 'motes':
      g.fillStyle = '#ffd98a';
      for (const [x, y] of [[30, 20], [50, 30], [40, 46], [58, 52], [26, 50], [62, 16]]) (g.beginPath(), g.arc(x, y, 2.5, 0, 7), g.fill());
      break;
    case 'person':
      fill('#ffd3e6', () => g.arc(43, 22, 11, 0, 7));
      fill('#b9a7f0', () => (g.moveTo(26, 62), g.quadraticCurveTo(43, 26, 60, 62)));
      fill('#4a3a6a', () => (g.arc(39, 21, 1.6, 0, 7), g.arc(47, 21, 1.6, 0, 7)));
      break;
    case 'eraser':
      g.translate(43, 36);
      g.rotate(-0.5);
      fill('#ff9ec8', () => rr(-24, -10, 24, 20, 5));
      fill('#fff', () => rr(0, -10, 24, 20, 5));
      break;
    default:
      fill('#efe6ff', () => g.arc(43, 35, 22, 0, 7));
  }
  return c;
}

export default {
  id: 'build',
  name: 'Build',
  rail: false,
  icon: '✦',
  group: 'edit',
  order: 1,
  hint: 'the easy studio: drag parts into the room',
  init(S) {
    this.S = S;
    this.cat = S.store.get('build:cat', 'props');
    this.sub = null;
    this.find = '';
    this.held = null; // the part held (clicked or being dragged): { kind, id, label }
    this.ghost = null; // where it would land: { x, y, ok, why }
    this.route = null; // who has the pointer this gesture: 'room' | 'layout'
    this.favs = new Set(S.store.get('build:favs', []));
    this.recent = S.store.get('build:recent', []);
    this.monThumbs = new Map();
    // (drawn once every tool has started: the Room tool paints the pieces' pictures)
    setTimeout(() => (this.cats(S), this.tray(S)), 0);
    S.on('map', () => {
      this.held = null;
      this.ghost = null;
      this.tray(S);
      this.card(S);
    });
    // (the card follows whatever is picked, whichever way it was picked)
    S.on('frame', () => this.cardIfChanged(S));
    // dragging a part from the tray into the room
    window.addEventListener('pointermove', (e) => this.dragMove(S, e));
    window.addEventListener('pointerup', (e) => this.dragEnd(S, e));
  },
  room(S) {
    return S.plugins.find((p) => p.id === 'room');
  },
  layout(S) {
    return S.plugins.find((p) => p.id === 'layout');
  },
  as(S, id) {
    return Object.create(S, { open: { value: id } });
  },
  // ---------- the categories ----------
  cats(S) {
    const el = document.getElementById('cats');
    el.replaceChildren();
    for (const c of CATS) {
      if (c.when && !c.when(S)) continue;
      const pic = c.id === 'monsters' ? this.monsterPic(S, Object.keys(MOBS).find((k) => MOBS[k].boss) ?? Object.keys(MOBS)[0], 34, 28) : this.catPic(c.id);
      el.append(h('button', { class: 'cat' + (this.cat === c.id ? ' on' : ''), title: c.name, onClick: () => this.pickCat(S, c.id) }, pic, c.name));
    }
  },
  catPic(id) {
    const map = { ambience: 'motes', people: 'person', props: 'shelf', library: 'clay_pot', lights: 'lantern', nature: 'fern', front: 'fgdrape', kits: null, floors: 'platforms', climb: 'ladder', doors: 'portals', spots: 'nodes', scenes: null, eraser: 'eraser' };
    const k = map[id];
    // (the painted map's own groups: a cherry for Scenery, its far hills for Far view)
    const farPic = () => {
      const c0 = canvasOf();
      const g0 = c0.getContext('2d');
      g0.fillStyle = '#ffe2ee';
      g0.fillRect(0, 0, c0.width, c0.height);
      for (const [y, col] of [[30, '#d4c2ee'], [44, '#cdebc4'], [56, '#a6e08f']]) {
        g0.fillStyle = col;
        g0.beginPath();
        g0.moveTo(0, c0.height);
        for (let x = 0; x <= c0.width; x += 6) g0.lineTo(x, y + Math.sin(x * 0.09 + y) * 6);
        g0.lineTo(c0.width, c0.height);
        g0.fill();
      }
      return c0;
    };
    const big = id === 'gadgets' ? gadgetIcon('lever') : id === 'scenery' ? sceneryThumb('cherry') : id === 'farview' ? farPic() : k && PIECE_KINDS[k] ? this.pieceThumb(k) : iconThumb(k ?? 'x');
    const c = canvasOf(34, 28);
    c.getContext('2d').drawImage(big, 0, 0, 34, 28);
    if (id === 'scenes') {
      const g = c.getContext('2d');
      g.fillStyle = '#fff';
      g.strokeStyle = '#b9a7f0';
      g.lineWidth = 2;
      g.beginPath();
      g.roundRect(4, 4, 26, 16, 6);
      g.fill();
      g.stroke();
      g.fillStyle = '#b9a7f0';
      for (const x of [11, 17, 23]) (g.beginPath(), g.arc(x, 12, 2, 0, 7), g.fill());
    }
    if (id === 'kits') {
      const g = c.getContext('2d');
      g.drawImage(this.pieceThumb('lantern'), 2, 4, 16, 14);
      g.drawImage(this.pieceThumb('cushion'), 14, 12, 18, 14);
    }
    return c;
  },
  pickCat(S, id) {
    // (back from the scene maker: Build has the room again)
    if (id !== 'scenes' && S.open !== 'build') {
      document.body.classList.remove('showpanel');
      S.openPanel('build');
    }
    this.cat = id;
    this.sub = null;
    this.held = id === 'eraser' ? { kind: 'eraser', id: 'eraser', label: 'Eraser' } : null;
    S.store.set('build:cat', id);
    S.easy?.sound('pick');
    this.cats(S);
    this.tray(S);
    S.redraw();
    if (id === 'eraser') S.easy?.say('Eraser: click anything in the room to take it away. Ctrl+Z brings it back.', { ms: 3200 });
    if (id === 'scenes') this.scenePanel(S);
  },
  // ---------- the parts in the tray ----------
  pieceThumb(id) {
    const key = 'p:' + id;
    if (thumbs.has(key)) return thumbs.get(key);
    let c;
    try {
      const src = this.room(this.S)?.thumb(id);
      c = canvasOf();
      const g = c.getContext('2d');
      g.fillStyle = '#fbf7ff';
      g.fillRect(0, 0, 86, 70);
      if (src) g.drawImage(src, 0, 0, src.width, src.height, 0, 0, 86, 70);
    } catch {
      c = iconThumb('x');
    }
    thumbs.set(key, c);
    return c;
  },
  monsterPic(S, id, w = 86, hh = 70) {
    const key = `m:${id}:${w}`;
    if (this.monThumbs.has(key)) return this.monThumbs.get(key);
    const c = canvasOf(w, hh);
    this.monThumbs.set(key, c);
    // (drawn a little later, one at a time, so the tray opens at once)
    (this.monQueue ??= []).push({ id, c });
    if (!this.monBusy) {
      this.monBusy = true;
      const next = () => {
        const job = this.monQueue.shift();
        if (!job) return (this.monBusy = false);
        try {
          const A = S.plugins.find((p) => p.id === 'anim');
          const r = A.render1(job.id, { secs: 0.25, zoom: 1 });
          if (!r.error) {
            const g = job.c.getContext('2d');
            const b = r.box;
            const k = Math.min(job.c.width / b.w, job.c.height / b.h) * 0.92;
            g.drawImage(r.canvas, b.x, b.y, b.w, b.h, (job.c.width - b.w * k) / 2, job.c.height - b.h * k, b.w * k, b.h * k);
          }
        } catch {
          // (a monster that can't be drawn keeps a blank card)
        }
        setTimeout(next, 16);
      };
      setTimeout(next, 50);
    }
    return c;
  },
  // ---------- the art library ----------
  // The built themes (folders with an index), and one theme's props, loaded once.
  async libLoad(S) {
    if (this.libBusy) return;
    this.libBusy = true;
    try {
      if (!this.libThemes) {
        const folders = await libraryFolders(S.api);
        this.libThemes = themeList(THEMES, PACKS, folders).filter((t) => t.built && !t.id.startsWith('_')).sort((a, b) => a.name.localeCompare(b.name));
        this.libTheme = S.store.get('build:libTheme', null);
        if (!this.libThemes.some((t) => t.id === this.libTheme)) this.libTheme = this.libThemes.find((t) => t.id === S.map.theme)?.id ?? this.libThemes[0]?.id ?? null;
      }
      const id = this.libTheme;
      if (id && !this.lib?.[id]) {
        const r = await loadTheme(id, { gen: false });
        const palette = paletteOf(r.th);
        usePalette(id, palette);
        // (one look per prop: its own colours, all seasons; the season and night looks are its variations)
        const props = itemsOf(r.th).props.filter((p) => !p.variantOf && (p.season ?? 'all') === 'all' && Array.isArray(p.shapes));
        (this.lib ??= {})[id] = { th: r.th, palette, props, name: this.libThemes.find((t) => t.id === id)?.name ?? id };
      }
    } catch (e) {
      S.log(`The library didn't load: ${e.message}`, 'warn');
    }
    this.libBusy = false;
    if (this.cat === 'library') this.tray(S);
  },
  async ambLoad(S) {
    if (this.ambBusy) return;
    this.ambBusy = true;
    try {
      const r = await loadTheme('_effects', { gen: false });
      this.ambient = itemsOf(r.th).fx.filter((f) => (f.group ?? f.cat) === 'ambient');
    } catch (e) {
      S.log(`The ambient effects didn't load: ${e.message}`, 'warn');
      this.ambient = [];
    }
    this.ambBusy = false;
    if (this.cat === 'ambience') this.tray(S);
  },
  ambInGame(f) {
    return Object.values(MADE_FX).find((m) => m?.from?.id === f.id)?.id ?? null;
  },
  ambThumb(f) {
    const key = 'amb:' + f.id;
    if (thumbs.has(key)) return thumbs.get(key);
    const c = canvasOf();
    const g = c.getContext('2d');
    g.fillStyle = '#3a2c4c';
    g.fillRect(0, 0, 86, 70);
    try {
      g.save();
      g.translate(43, 35);
      g.scale(0.14, 0.14);
      drawFx(g, f, (f.dur ?? 4) * 0.5, 0, 0);
      g.restore();
    } catch {
      // (an effect that can't be drawn small keeps a plain card)
    }
    thumbs.set(key, c);
    return c;
  },
  // An ambient effect into the room: added to the game's effects the first time (the Library tool's own Add to game),
  // then looped over the room as part of its life.
  async dropAmbient(S, held, L) {
    const f = this.ambient?.find((q) => q.id === held.id);
    if (!f) return;
    let id = this.ambInGame(f);
    if (!id) {
      S.easy?.say(`Adding "${f.name ?? f.id}" to the game's effects…`, { ms: 2000 });
      const r = await fxToGame(S, { fx: f, theme: '_effects', themeName: 'Shared effects' });
      if (!r.ok) return S.log(`Couldn't add it to the game: ${r.why}`, 'err');
      id = r.id;
    }
    const room = this.room(S);
    if (!room.sheet(S)) room.start(S);
    let made = null;
    room.edit(S, `Ambience: ${f.name ?? f.id}`, (sh) => {
      made = { id: `amb_${id}_${(sh.life ?? []).length + 1}`, kind: 'ambient', fx: id, x: Math.round(L.x), y: Math.round(L.y), k: 0.9 };
      (sh.life ??= []).push(made);
    });
    room.sel = [room.findById(S, made.id)].filter(Boolean);
    S.easy?.say(`${f.name ?? f.id} drifts over the room now. Turn on Animate (View) to watch it.`, { mood: 'happy', ms: 3500 });
    this.card(S);
    S.redraw();
  },
  libInGame(p) {
    return Object.values(MADE).find((m) => m?.from?.id === p.id && m.from.theme === this.libTheme && !m.from.variantOf)?.id ?? null;
  },
  libThumb(p) {
    const key = `lib:${this.libTheme}:${p.id}`;
    if (thumbs.has(key)) return thumbs.get(key);
    let c;
    try {
      c = propThumb(p, this.libTheme, this.lib[this.libTheme].palette, { w: 86, h: 70, back: '#fbf7ff', max: 2.5 });
    } catch {
      c = iconThumb('x');
    }
    thumbs.set(key, c);
    return c;
  },
  libProp(id) {
    return this.lib?.[this.libTheme]?.props.find((p) => p.id === id) ?? null;
  },
  partsOf(S) {
    const out = [];
    const pieceParts = (cats) => Object.values(PIECE_KINDS).filter((d) => cats.includes(d.cat)).map((d) => ({ kind: 'piece', id: d.id, label: d.name, hint: d.hint, pic: () => this.pieceThumb(d.id), sub: d.cat }));
    switch (this.cat) {
      case 'props':
        out.push(...pieceParts(['Furniture', 'Story', 'Structure', 'Floor', 'Made']));
        break;
      case 'lights':
        out.push(...pieceParts(['Light']), ...LIGHTS.map(([id, label, hint]) => ({ kind: 'light', id, label, hint, pic: () => iconThumb(id) })));
        break;
      case 'nature':
        out.push(...pieceParts(['Nature']));
        break;
      case 'scenery':
        if (S.map?.look?.painted === 'petalmeadow') out.push(...SCENERY_PARTS.map(([id, label, hint]) => ({ kind: 'scenery', id, label, hint, pic: () => sceneryThumb(id) })));
        break;
      case 'library': {
        // (the art library's props, theme by theme: one dragged into a room is added to the game first)
        const L = this.lib?.[this.libTheme];
        if (!L) {
          this.libLoad(S);
          break;
        }
        for (const p of L.props) out.push({ kind: 'lib', id: p.id, label: p.name ?? p.id, hint: `${p.hint ?? ''}${this.libInGame(p) ? ' (in the game)' : ''}`, pic: () => this.libThumb(p), sub: p.cat });
        break;
      }
      case 'front':
        out.push(...pieceParts(['Foreground']));
        break;
      case 'kits':
        for (const [id, kit] of Object.entries(KITS)) out.push({ kind: 'kit', id, label: kit.name, hint: `${kit.items?.length ?? 0} pieces from ${kit.from}`, pic: () => this.room(S).kitThumb(id) });
        break;
      case 'monsters': {
        const here = new Set((S.map.spawns ?? []).map((s) => s.mob));
        const ids = Object.keys(MOBS).filter((k) => !MOBS[k].boss || here.has(k));
        ids.sort((a, b) => Number(here.has(b)) - Number(here.has(a)) || (MOBS[a].level ?? 0) - (MOBS[b].level ?? 0));
        for (const id of ids) out.push({ kind: 'spawn', id, label: MOBS[id].name, hint: `level ${MOBS[id].level ?? '?'}${here.has(id) ? ', already lives here' : ''}`, pic: () => this.monsterPic(S, id), sub: here.has(id) ? 'Lives here' : 'Others' });
        break;
      }
      case 'ambience': {
        // (the art library's ambient effects: fireflies, falling leaves, mist... looping over the room)
        if (!this.ambient) {
          this.ambLoad(S);
          break;
        }
        for (const f of this.ambient) out.push({ kind: 'ambient', id: f.id, label: f.name ?? f.id, hint: `loops over the room${this.ambInGame(f) ? ' (in the game)' : ''}`, pic: () => this.ambThumb(f) });
        break;
      }
      case 'gadgets':
        for (const [id, label, hint] of GADGET_PARTS) out.push({ kind: 'gadget', id, label, hint, pic: () => gadgetIcon(id) });
        break;
      case 'people': {
        out.push({ kind: 'person', id: 'new', label: 'New townsperson', hint: 'a new person with a look and a hello of their own: name them on their card', pic: () => iconThumb('person') });
        for (const n of S.map.npcs ?? []) out.push({ kind: 'personhere', id: n.id, label: NPCS[n.id]?.name ?? n.id, hint: `${NPCS[n.id]?.title ?? ''}: stands here (click to find them)`, pic: () => iconThumb('person'), sub: 'In this map' });
        break;
      }
      case 'eraser':
        break;
      case 'scenes':
        break;
      default:
        for (const [id, label, hint] of LAYOUT_PARTS[this.cat] ?? []) out.push({ kind: 'layout', id, label, hint, pic: () => iconThumb(id) });
    }
    return out;
  },
  tray(S) {
    const el = document.getElementById('tray');
    if (!el) return;
    el.replaceChildren();
    // (a group only some maps have, open from another map: back to Props)
    if (CATS.find((c) => c.id === this.cat)?.when?.(S) === false) {
      this.cat = 'props';
      this.cats(S);
    }
    const cat = CATS.find((c) => c.id === this.cat);
    let parts = this.partsOf(S);
    const subs = [...new Set(parts.map((p) => p.sub).filter(Boolean))];
    if (this.sub === 'Favourites') parts = this.allParts(S).filter((p) => this.favs.has(p.kind + ':' + p.id));
    else if (this.sub === 'Recent') parts = this.recent.map((k) => this.allParts(S).find((p) => p.kind + ':' + p.id === k)).filter(Boolean);
    else if (this.sub) parts = parts.filter((p) => p.sub === this.sub);
    if (this.find) {
      const q = this.find.toLowerCase();
      parts = this.allParts(S).filter((p) => p.label.toLowerCase().includes(q) || (p.hint ?? '').toLowerCase().includes(q));
    }
    const chip = (label, on, run) => h('span', { class: 'chip' + (on ? ' on' : ''), onClick: run }, label);
    const findBox = h('input', { type: 'search', class: 'find', placeholder: 'Find any part', value: this.find });
    findBox.addEventListener('input', () => {
      this.find = findBox.value;
      clearTimeout(this.findT);
      this.findT = setTimeout(() => (this.tray(S), document.querySelector('#tray .find')?.focus()), 180);
    });
    const tools = [];
    if (cat.layer === 'room' || this.cat === 'eraser') {
      tools.push(button('🏠 Starters', () => this.startersPanel(S), { title: 'Dress the room from scratch in a style: five ways to pick from' }));
      tools.push(button('✨ Make it cosy', () => this.cosy(S, 'dress'), { title: 'The studio adds to the room five ways: pick the one you like' }));
      tools.push(button('🌿 Detail the edges', () => this.cosy(S, 'detail'), { title: 'Moss, vines, flowers and stones along the edges: five ways' }));
    }
    // (the nature brush: paint along a floor)
    const brushRow = [];
    if (this.cat === 'nature') {
      brushRow.push(h('span', { class: 'brushlab' }, '🖌 Brush:'));
      for (const [id, b] of Object.entries(BRUSHES)) brushRow.push(chip(b.name, this.brush === id, () => ((this.brush = this.brush === id ? null : id), (this.held = null), this.tray(S), this.brush && S.easy?.say(`Brush: ${b.name}. Drag along a floor to paint them; one stroke is one undo.`, { ms: 3500 }))));
    }
    // (the library: which theme)
    let themePick = null;
    if (this.cat === 'library' && this.libThemes) {
      themePick = h('select', { class: 'themepick', title: 'A theme of the art library' }, ...this.libThemes.map((t) => h('option', { value: t.id, selected: t.id === this.libTheme }, t.name)));
      themePick.addEventListener('change', () => {
        this.libTheme = themePick.value;
        S.store.set('build:libTheme', this.libTheme);
        this.sub = null;
        this.tray(S);
        this.libLoad(S);
      });
    }
    const AMB = ['meadow', 'forest', 'mountain', 'snow', 'beach', 'dock', 'harbor', 'harbortown', 'isle', 'village', 'port', 'town', 'cave', 'crag', 'ruins', 'sky', 'hollow', 'aquarium', 'carnival', 'observatory', 'volcano', 'skywhale', 'theatre', 'manor', 'palace', 'room', 'flat', 'festival', 'nightsea', 'tanabata'];
    const amb = h('select', { class: 'themepick', title: "The room's background sound (hear it in Play)" }, h('option', { value: '' }, '🔊 sound: its place'), ...AMB.map((a) => h('option', { value: a, selected: S.map.amb === a }, `🔊 ${a}`)));
    amb.addEventListener('change', () => (this.layout(S).setMap(S, { amb: amb.value || undefined }, 'Room sound'), S.easy?.say('Room sound set: hear it in Play.', { ms: 2000 })));
    tools.push(amb);
    tools.push(button('📸 Keep a version', () => this.keepVersion(S), { title: 'Save a picture and a copy of the room now, to come back to' }));
    tools.push(button('🕘 Versions', () => this.versionsPanel(S), { title: 'Earlier versions of this room' }));
    el.append(
      h('div', { class: 'trayhead' },
        h('h3', {}, this.find ? 'Found' : cat.name),
        themePick,
        ...brushRow,
        chip('All', !this.sub && !this.find, () => ((this.sub = null), (this.find = ''), this.tray(S))),
        ...subs.map((s) => chip(s, this.sub === s, () => ((this.sub = s), this.tray(S)))),
        chip('Recent', this.sub === 'Recent', () => ((this.sub = 'Recent'), this.tray(S))),
        chip('★ Favourites', this.sub === 'Favourites', () => ((this.sub = 'Favourites'), this.tray(S))),
        h('div', { class: 'tools' }, ...tools, findBox),
      ),
    );
    const row = h('div', { class: 'parts' });
    if (this.cat === 'eraser') row.append(h('div', { class: 'trayempty' }, 'Click anything in the room to take it away (pieces, lights, ledges, ropes, doors, monsters). Ctrl+Z brings it back.'));
    else if (this.cat === 'farview') {
      // (the far view's settings, the map's `farView`: which places show far off, the colours, what lives there)
      const lay = this.as(S, 'layout');
      const layPl = S.plugins.find((q) => q.id === 'layout');
      const F = { mountains: '#d4c2ee', palace: true, cliffs: true, village: true, barn: true, balloon: true, stream: true, pink: 0.65, band: true, ...(S.map.farView ?? {}) };
      const setF = (patch, label) => (layPl.setMap(S, { farView: { ...(S.map.farView ?? {}), ...patch } }, label), this.tray(S), S.redraw());
      const sw = (key, label) => toggle(label, () => Boolean(F[key]), (v) => setF({ [key]: v }, label));
      const col = h('input', { type: 'color', value: F.mountains });
      col.addEventListener('change', () => setF({ mountains: col.value }, 'Mountain colour'));
      el.append(h('div', { class: 'farview' },
        h('div', { class: 'fvcol' }, h('b', {}, 'Far off'), sw('palace', "The Queen's palace on a peak"), sw('cliffs', "Windy Canyon's cliffs"), h('div', { class: 'row' }, h('span', { class: 'lab' }, 'Mountains'), col)),
        h('div', { class: 'fvcol' }, h('b', {}, 'The fields'), sw('village', "Sprout's roofs and windmill (smoke rising)"), sw('barn', "Clover Hills' barn"), sw('balloon', 'A balloon going up')),
        h('div', { class: 'fvcol' }, h('b', {}, 'Nearer'), sw('stream', 'The stream (glinting)'), slider('Pink groves', { min: 0, max: 1, step: 0.05, get: () => F.pink, set: (v) => setF({ pink: v }, 'Pink groves'), fmt: (v) => `${Math.round(v * 100)}%` }), sw('band', 'Wildflowers behind the floor (swaying)')),
      ));
      void lay;
      return;
    }
    else if (this.cat === 'scenes') {
      // (this room's scenes as cards: click one to open it in the scene maker on the right)
      const sm = S.plugins.find((q) => q.id === 'scenemaker');
      const sc = S.plugins.find((q) => q.id === 'scene');
      const cards = h('div', { class: 'scenecards' });
      for (const id of sm.roomScenes(S)) {
        const first = (SCENES[id] ?? []).find((st) => 'text' in st);
        cards.append(h('button', { class: 'scenecard' + (sc.sceneId === id ? ' on' : ''), onClick: () => ((sc.sceneId = id), S.refreshPanel(), this.tray(S), S.easy?.sound('pick')) }, id, h('small', {}, first ? `"${String(first.text).slice(0, 70)}"` : `${(SCENES[id] ?? []).length} beats`)));
      }
      cards.append(h('button', { class: 'scenecard', onClick: () => (sm.newScene(S), this.tray(S)) }, '＋ New scene', h('small', {}, 'Write one for this room')));
      el.append(cards);
      return;
    }
    else if (!parts.length) row.append(h('div', { class: 'trayempty' }, this.sub === 'Favourites' ? 'No favourites yet: tap ☆ on a part.' : this.sub === 'Recent' ? 'Nothing placed yet.' : this.cat === 'kits' ? 'No kits yet: pick a few pieces in the room and use "Save as a kit" on their card.' : this.cat === 'library' ? 'Opening the art library…' : 'Nothing here.'));
    for (const p of parts) {
      const key = p.kind + ':' + p.id;
      const fav = h('span', { class: 'fav' + (this.favs.has(key) ? ' on' : ''), title: 'Favourite', onClick: (e) => {
        e.stopPropagation();
        if (this.favs.has(key)) this.favs.delete(key);
        else this.favs.add(key);
        S.store.set('build:favs', [...this.favs]);
        this.tray(S);
      } }, this.favs.has(key) ? '★' : '☆');
      const card = h('div', { class: 'part' + (this.held && this.held.kind === p.kind && this.held.id === p.id ? ' held' : ''), title: `${p.label}${p.hint ? ': ' + p.hint : ''}` }, fav, p.pic(), h('span', {}, p.label));
      card.addEventListener('pointerdown', (e) => this.dragStart(S, e, p, card));
      row.append(card);
    }
    el.append(row);
  },
  allParts(S) {
    const keep = this.cat;
    const all = [];
    for (const c of CATS) {
      if (['eraser', 'scenes'].includes(c.id) || (c.when && !c.when(S))) continue;
      this.cat = c.id;
      all.push(...this.partsOf(S));
    }
    this.cat = keep;
    return all;
  },
  // ---------- holding and dropping ----------
  dragStart(S, e, p, card) {
    if (e.button !== 0) return;
    e.preventDefault();
    this.held = { kind: p.kind, id: p.id, label: p.label };
    this.drag = { x: e.clientX, y: e.clientY, p, img: null, moved: false };
    document.querySelectorAll('#tray .part').forEach((n) => n.classList.remove('held'));
    card.classList.add('held');
    S.easy?.sound('pick');
  },
  dragMove(S, e) {
    const d = this.drag;
    if (!d) return;
    if (!d.moved && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 6) return;
    if (!d.moved) {
      d.moved = true;
      const src = d.p.pic();
      d.img = h('canvas', { width: src.width, height: src.height, style: { position: 'fixed', zIndex: 50, pointerEvents: 'none', width: '72px', borderRadius: '14px', transform: 'rotate(-4deg)', boxShadow: '0 8px 18px rgba(110,80,190,.3)' } });
      d.img.getContext('2d').drawImage(src, 0, 0);
      document.body.append(d.img);
    }
    d.img.style.left = e.clientX - 36 + 'px';
    d.img.style.top = e.clientY - 30 + 'px';
    const r = S.canvas.getBoundingClientRect();
    const inView = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
    d.img.style.opacity = inView ? '0.35' : '1';
    if (inView) {
      const at = S.toWorld(e.clientX, e.clientY);
      this.ghost = this.landing(S, this.held, at.x, at.y, e.shiftKey);
    } else this.ghost = null;
    S.redraw();
  },
  dragEnd(S, e) {
    const d = this.drag;
    if (!d) return;
    this.drag = null;
    d.img?.remove();
    if (!d.moved) {
      // (a click: keep holding it, click in the room to put it down)
      S.easy?.say(`Holding: ${this.held.label}. Click in the room to put it down (Shift: keep placing; Esc: let go).`, { ms: 3200 });
      return;
    }
    const r = S.canvas.getBoundingClientRect();
    if (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) {
      const at = S.toWorld(e.clientX, e.clientY);
      this.drop(S, at.x, at.y, e.shiftKey);
    }
    this.held = null;
    this.ghost = null;
    this.tray(S);
    S.redraw();
  },
  // Where a held part would land at (x, y), and whether it fits there.
  landing(S, held, x, y, shift) {
    if (!held || held.kind === 'eraser') return null;
    const room = this.room(S);
    const lay = this.layout(S);
    if (held.kind === 'piece') {
      const def = PIECE_KINDS[held.id];
      const [nx, ny] = room.settle(S, { piece: held.id }, x, y, shift);
      const needs = def.rests === 'floor' || def.rests === 'shelf';
      const ok = shift || !needs || ny !== Math.round(y) || Math.abs(ny - y) < 1;
      return { x: nx, y: ny, ok, why: ok ? (needs ? `Sits on the ${def.rests === 'shelf' ? 'shelf' : 'floor'}` : def.rests === 'hang' ? 'Hangs here' : 'On the wall') : `It needs a ${def.rests === 'shelf' ? 'shelf or floor' : 'floor'} under it`, box: itemBounds({ piece: held.id, x: nx, y: ny }) };
    }
    if (held.kind === 'lib') {
      // (a library prop already in the game lands like any piece; one not yet in uses its own size and resting)
      const inGame = this.libInGame({ id: held.id });
      if (inGame && PIECE_KINDS[inGame]) return this.landing(S, { kind: 'piece', id: inGame }, x, y, shift);
      const p = this.libProp(held.id);
      const [w, hh] = p?.size ?? [40, 40];
      const needs = p?.rests === 'floor' || p?.rests === 'shelf';
      let ny = Math.round(y);
      let ok = true;
      if (needs && !shift) {
        const fy = floorUnder(S, x, y - 16);
        ok = fy != null && fy - y < 60;
        if (ok) ny = Math.round(fy);
      }
      return { x: Math.round(x), y: ny, ok, why: ok ? (needs ? 'Sits on the floor' : 'Goes here') : 'It needs a floor under it', box: [x - w / 2, ny - hh, x + w / 2, ny] };
    }
    if (held.kind === 'ambient') return { x: Math.round(x), y: Math.round(y), ok: true, why: 'Loops over the room from here' };
    if (held.kind === 'light' || held.kind === 'kit') return { x: Math.round(x), y: Math.round(y), ok: true, why: held.kind === 'kit' ? 'The whole kit goes here' : 'Lights go anywhere' };
    if (held.kind === 'gadget') {
      if (held.id === 'bridge' || held.id === 'clear') return { x: Math.round(x), y: Math.round(y), ok: true, why: held.id === 'bridge' ? 'A bridge here (hidden until a rule shows it)' : 'A rule for the whole room' };
      const fy = shift ? y : lay.floorAt(S, x, y);
      return { x: Math.round(x), y: Math.round(fy ?? y), ok: fy != null, why: fy != null ? 'Stands on the floor' : 'Needs a floor under it' };
    }
    if (held.kind === 'scenery') {
      if (held.id === 'hive') {
        const over = (S.map.platforms ?? []).filter((p) => !p.drift && p.y < y && x > p.x + 20 && x < p.x + p.w - 20).sort((a, b) => b.y - a.y)[0];
        return { x: Math.round(x), y: over ? over.y + 6 : Math.round(y), ok: Boolean(over), why: over ? 'Hangs under the ledge above' : 'Put it under a ledge (a leaf)', rope: over };
      }
      const fy = lay.floorAt(S, x, y);
      return { x: Math.round(x), y: Math.round(fy ?? y), ok: fy != null && Math.abs(fy - S.map.groundY) < 30, why: fy != null && Math.abs(fy - S.map.groundY) < 30 ? 'Stands on the ground' : 'It grows from the ground' };
    }
    if (held.kind === 'person' || held.kind === 'spawn' || ['portals', 'nodes', 'springs'].includes(held.id)) {
      const fy = shift ? y : lay.floorAt(S, x, y);
      return { x: Math.round(x), y: Math.round(fy ?? y), ok: fy != null, why: fy != null ? 'Stands on the floor' : 'Needs a floor under it' };
    }
    if (held.id === 'ropes' || held.id === 'ladder') {
      const over = (S.map.platforms ?? []).filter((p) => !p.drift && p.y < y && x >= p.x && x <= p.x + p.w).sort((a, b) => b.y - a.y)[0];
      return { x: Math.round(x), y: over ? over.y : Math.round(y), ok: Boolean(over), why: over ? 'Hangs from the ledge above' : 'Put it under a ledge', rope: over };
    }
    return { x: Math.round(x), y: Math.round(y), ok: true, why: held.id === 'platforms' ? 'A new ledge' : 'Here' };
  },
  // ---------- people ----------
  // A new townsperson: a name of their own (never one the game has), a look mixed from the town's people, a hello;
  // made through the data edits (data/edits/npcs.js, `$new`) and stood on this map (its layout's `npcs`).
  // A look of their own (the art standard: no two named characters share a hair shape and headwear, and no face is on
  // more than a fifth of them): colours mixed from the town's people, a hair shape nobody wears, the least worn face.
  freshLook(not = null) {
    const others = Object.values(NPCS).filter((n) => n.look && n.id !== not);
    const pick = (k) => others[Math.floor(Math.random() * others.length)]?.look?.[k];
    const taken = new Set(others.filter((n) => !n.look.hat).map((n) => n.look.hairStyle));
    const free = HAIR_STYLES.filter((hs) => !taken.has(hs));
    const faces = {};
    for (const n of others) faces[n.look.face] = (faces[n.look.face] ?? 0) + 1;
    const face = Object.keys(faces).sort((a, b) => faces[a] - faces[b])[0] ?? 'happy';
    return { hairStyle: free[Math.floor(Math.random() * free.length)] ?? pick('hairStyle'), hairColor: pick('hairColor'), skinTone: pick('skinTone'), eyeColor: pick('eyeColor'), outfitColor: pick('outfitColor'), eyeStyle: pick('eyeStyle'), face, browStyle: pick('browStyle') };
  },
  async addPerson(S, x) {
    const NAMES = ['Posy', 'Tamsin', 'Wilf', 'Juniper', 'Bramwell', 'Clover', 'Odette', 'Pip', 'Marlowe', 'Hazel', 'Rosalind', 'Fennick', 'Ivy', 'Bartholomew', 'Delphine', 'Linnet', 'Quill', 'Winnie', 'Meadow', 'Rowena'];
    const used = new Set(Object.values(NPCS).map((n) => n.name));
    const name = NAMES.find((n) => !used.has(n)) ?? `Friend ${Object.keys(NPCS).length}`;
    let id = 'p_' + name.toLowerCase().replace(/[^a-z]+/g, '');
    while (NPCS[id]) id += 'x';
    const look = this.freshLook();
    const rec = { id, name, title: 'Townsperson', role: 'townsperson', look, greeting: `Oh, hello! I'm ${name}. Lovely day, isn't it?` };
    NPCS[id] = structuredClone(rec);
    NPC_EDITS[id] = { $new: rec };
    if (!(await this.saveNpcs(S))) return;
    this.layout(S).edit(S, `${name} moves in`, (map) => (map.npcs ??= []).push({ id, x: Math.round(x) }), { spawns: true });
    this.selNpc = id;
    S.easy?.sound('happy');
    S.easy?.say(`${name} lives here now! Name them, give them a hello or another look on their card.`, { mood: 'happy', ms: 4000 });
    this.card(S);
    this.tray(S);
  },
  async saveNpcs(S) {
    const NL = String.fromCharCode(10);
    const rows = Object.entries(NPC_EDITS).map(([k, v]) => `  ${/^[A-Za-z_$][\w$]*$/.test(k) ? k : JSON.stringify(k)}: ${lit(v)},`);
    const file = `// The townsfolk edited in Tengu Studio's data editor (docs/studio.md, "Data"), by id: { 'field' or 'field.sub': value },${NL}// laid over data/npcs.js's own (edits/apply.js); \`$new\`: a whole new person made in the studio. The studio writes this file${NL}// (never by hand).${NL}${NL}export const NPC_EDITS = {${rows.length ? NL + rows.join(NL) + NL : ''}};${NL}`;
    const r = await S.api.save('src/data/edits/npcs.js', file);
    if (!r.ok) S.log(`Couldn't save the townsfolk: ${r.why}`, 'err');
    return r.ok;
  },
  setNpc(S, id, field, value) {
    NPCS[id][field] = value;
    const e = (NPC_EDITS[id] ??= {});
    if (e.$new) e.$new[field] = value;
    else e[field] = value;
    clearTimeout(this.npcT);
    this.npcT = setTimeout(() => this.saveNpcs(S), 600);
  },
  npcAt(S, x, y) {
    const G = S.map.groundY ?? 300;
    return (S.map.npcs ?? []).find((n) => Math.abs(n.x - x) < 16 && y > (n.y ?? G) - 64 && y < (n.y ?? G) + 6) ?? null;
  },
  // A library prop into the room: added to the game's pieces the first time (the Library tool's own Add to game,
  // so it's the same piece file, colours and all), then placed like any piece.
  async dropLib(S, held, L) {
    const room = this.room(S);
    const p = this.libProp(held.id);
    if (!p) return;
    let id = this.libInGame(p);
    if (!id) {
      S.easy?.say(`Adding "${p.name ?? p.id}" to the game's pieces…`, { ms: 2000 });
      const lib = this.lib[this.libTheme];
      const r = await propToGame(S, { prop: p, theme: this.libTheme, themeName: lib.name, palette: lib.palette });
      if (!r.ok) return S.log(`Couldn't add it to the game: ${r.why}`, 'err');
      id = r.id;
      S.log(`"${p.name ?? p.id}" is in the game's pieces now (${id}).`, 'ok');
    }
    if (!room.sheet(S)) room.start(S);
    const [nx, ny] = room.settle(S, { piece: id }, L.x, L.y, false);
    room.add(S, id, nx, ny);
    this.card(S);
    S.redraw();
  },
  drop(S, x, y, shift) {
    const held = this.held;
    if (!held) return false;
    const L = this.landing(S, held, x, y, shift);
    if (!L?.ok) {
      S.easy?.sound('oops');
      S.easy?.say(L?.why ? `${L.why}: try a bit lower, or hold Shift to put it anywhere.` : "It can't go there.", { mood: 'hop', ms: 3000 });
      return false;
    }
    const room = this.room(S);
    const lay = this.layout(S);
    if (['piece', 'light', 'kit'].includes(held.kind) && !room.sheet(S)) room.start(S);
    if (held.kind === 'ambient') {
      this.dropAmbient(S, held, L);
      return true;
    }
    if (held.kind === 'personhere') {
      const n = (S.map.npcs ?? []).find((q) => q.id === held.id);
      if (n) S.centerOn(n.x, (S.map.groundY ?? 300) - 40);
      this.selNpc = held.id;
      this.card(S);
      return true;
    }
    if (held.kind === 'gadget') {
      const made = placeGadget(S, lay, held.id, L.x, L.y);
      this.selGadget = made.gadget ?? null;
      this.selRule = made.rule ?? null;
      S.easy?.sound('place');
      S.easy?.say(held.id === 'bridge' ? 'A bridge! Now put a lever or plate down: it shows the bridge by itself.' : held.id === 'clear' ? 'Say what happens when the room is clear, on its card.' : 'Placed! Its card says what it does: change it any way you like.', { ms: 4000, mood: 'hop' });
      this.card(S);
      S.redraw();
      return true;
    }
    if (held.kind === 'scenery') {
      const y = S.map.groundY;
      const start = { cherry: { s: 1.8, foot: y - 230, seed: Math.round(L.x) % 97 }, flower: { top: [L.x + 108, y - 508], head: { x: L.x + 152, y: y - 480, tilt: 0.62 } }, stake: { top: y - 420 }, hive: { top: L.y, bottom: L.y + 80 } }[held.id] ?? {};
      lay.add(S, 'scenery', L.x, L.y, true);
      if (lay.sel) lay.set(S, { kind: held.id, ...start }, `Placed a ${SCENERY_PARTS.find((q) => q[0] === held.id)?.[1].toLowerCase() ?? held.id}`);
    } else if (held.kind === 'person') this.addPerson(S, L.x);
    else if (held.kind === 'lib') this.dropLib(S, held, L);
    else if (held.kind === 'piece') room.add(S, held.id, L.x, L.y);
    else if (held.kind === 'light') room.addLight(S, held.id, L.x, L.y);
    else if (held.kind === 'kit') room.placeKit(S, held.id, L.x, L.y);
    else if (held.kind === 'spawn') {
      lay.add(S, 'spawns', L.x, L.y, true);
      if (lay.sel) lay.set(S, { mob: held.id }, 'Monster');
    } else if (held.id === 'ladder') {
      lay.add(S, 'ropes', L.x, y, false);
      if (lay.sel) lay.set(S, { ladder: true }, 'A ladder');
    } else lay.add(S, held.id, L.x, held.id === 'ropes' ? y : L.y, shift);
    const key = held.kind + ':' + held.id;
    this.recent = [key, ...this.recent.filter((k) => k !== key)].slice(0, 14);
    S.store.set('build:recent', this.recent);
    S.easy?.sound('place');
    S.easy?.burst(L.x, L.y - 10);
    S.easy?.react('hop');
    if (held.kind === 'spawn') S.easy?.say(`${MOBS[held.id]?.name} will live here now.`, { ms: 2200 });
    this.card(S);
    S.redraw();
    return true;
  },
  // ---------- the pointer in the room ----------
  onPointer(S, e) {
    if (S.mode !== 'edit' || e.alt) return false;
    const room = this.room(S);
    const lay = this.layout(S);
    const asRoom = this.as(S, 'room');
    const asLay = this.as(S, 'layout');
    // the nature brush: a stroke paints as you drag, and becomes one undoable edit when you let go
    if (this.cat === 'nature' && this.brush && !this.held) {
      if (e.type === 'down' && e.button === 0) {
        if (!room.sheet(S)) room.start(S);
        this.stroke = { items: [], lastX: null, n: Date.now() % 1e6 };
        this.paintAt(S, e.x, e.y);
        return true;
      }
      if (e.type === 'move') {
        this.at = { x: e.x, y: e.y };
        if (this.stroke) this.paintAt(S, e.x, e.y);
        S.redraw();
        return true;
      }
      if (e.type === 'up' && this.stroke) {
        const { items } = this.stroke;
        this.stroke = null;
        if (!items.length) return true;
        // (taken out again and put back through the Room tool's own edit: one undo for the whole stroke)
        const sh = room.sheet(S);
        const ids = new Set(items.map((i) => i.o.id));
        for (const L of ['back', 'mid', 'front']) sh.layers[L] = sh.layers[L].filter((o) => !ids.has(o.id));
        room.edit(S, `Painted ${items.length} ${BRUSHES[this.brush].name.toLowerCase()}`, (s2) => {
          for (const it of items) s2.layers[it.layer].push(it.o);
        });
        S.easy?.sound('place');
        S.easy?.react('hop');
        return true;
      }
    }
    if (e.type === 'move') {
      this.at = { x: e.x, y: e.y };
      if (this.held && this.held.kind !== 'eraser' && !this.drag) {
        this.ghost = this.landing(S, this.held, e.x, e.y, e.shift);
        S.redraw();
      }
      if (this.held?.kind === 'eraser') {
        this.eraseHover = room.sheet(S) ? room.pick(S, e.x, e.y) : null;
        this.eraseLay = this.eraseHover ? null : lay.pick(S, e.x, e.y);
        S.redraw();
        return true;
      }
      if (this.route === 'room') return room.onPointer(asRoom, e);
      if (this.route === 'layout') return lay.onPointer(asLay, e);
      if (room.sheet(S)) room.onPointer(asRoom, e);
      return true;
    }
    if (e.type === 'down' && e.button === 0) {
      if (this.held?.kind === 'eraser') {
        this.erase(S, e.x, e.y);
        return true;
      }
      if (this.held) {
        const ok = this.drop(S, e.x, e.y, e.shift);
        if (ok && !e.shift) {
          this.held = null;
          this.ghost = null;
          this.tray(S);
        }
        return true;
      }
      // (a person moving to where you click)
      if (this.movingNpc) {
        const id = this.movingNpc;
        this.movingNpc = null;
        this.layout(S).edit(S, 'Moved a person', (map) => {
          const n = (map.npcs ?? []).find((q) => q.id === id);
          if (n) n.x = Math.round(e.x);
        }, { spawns: true });
        S.easy?.sound('place');
        this.card(S);
        return true;
      }
      // (a person first, then a room piece, then a layout thing, else start a box round pieces)
      const gad = gadgetAt(S, e.x, e.y);
      this.selGadget = gad?.id ?? null;
      this.selRule = null;
      if (gad) {
        room.sel = [];
        lay.sel = null;
        this.selNpc = null;
        S.easy?.sound('pick');
        this.card(S);
        S.redraw();
        return true;
      }
      const npc = this.npcAt(S, e.x, e.y);
      this.selNpc = npc?.id ?? null;
      if (npc) {
        room.sel = [];
        lay.sel = null;
        S.easy?.sound('pick');
        this.card(S);
        return true;
      }
      const hitRoom = room.sheet(S) ? room.pick(S, e.x, e.y) : null;
      const hitLay = hitRoom ? null : lay.pick(S, e.x, e.y);
      this.route = hitRoom ? 'room' : hitLay ? 'layout' : 'room';
      if (this.route === 'room') {
        lay.sel = null;
        if (room.sheet(S)) room.onPointer(asRoom, e);
        else room.sel = [];
      } else {
        room.sel = [];
        lay.onPointer(asLay, e);
      }
      S.easy?.sound('pick');
      this.card(S);
      return true;
    }
    if (e.type === 'up') {
      const r = this.route;
      this.route = null;
      const used = r === 'layout' ? lay.onPointer(asLay, e) : r === 'room' && room.sheet(S) ? room.onPointer(asRoom, e) : false;
      this.card(S);
      return used || true;
    }
    return false;
  },
  // One dab of the brush at (x, y): a piece from the brush's set on the floor under it, each its own size, way round
  // and look, spaced out along the stroke.
  paintAt(S, x, y) {
    const st = this.stroke;
    const b = BRUSHES[this.brush];
    if (!st || !b) return;
    if (st.lastX != null && Math.abs(x - st.lastX) < b.gap) return;
    const fy = floorUnder(S, x, y - 20);
    if (fy == null || fy - y > 70) return;
    const r = (k) => {
      const v = Math.sin((st.n + st.items.length * 7.3 + k * 13.1) * 12.9898) * 43758.5453;
      return v - Math.floor(v);
    };
    const piece = b.pieces[Math.floor(r(1) * b.pieces.length)];
    const def = PIECE_KINDS[piece];
    if (!def) return;
    const seedKey = Object.entries(def.params ?? {}).find(([, s]) => s.type === 'seed')?.[0];
    const o = { id: `${piece}_b${st.n}_${st.items.length}`, piece, x: Math.round(x + (r(2) - 0.5) * 6), y: Math.round(fy), s: Math.round((0.78 + r(3) * 0.4) * 100) / 100 };
    if (r(4) < 0.5) o.flip = true;
    if (seedKey) o.p = { [seedKey]: 1 + Math.floor(r(5) * 900) };
    const layer = def.layer ?? 'mid';
    this.room(S).sheet(S).layers[layer].push(o);
    st.items.push({ o, layer });
    st.lastX = x;
    this.room(S).touch(S);
    if (st.items.length % 3 === 1) S.easy?.burst(o.x, o.y - 8);
  },
  erase(S, x, y) {
    const room = this.room(S);
    const lay = this.layout(S);
    const hit = room.sheet(S) ? room.pick(S, x, y) : null;
    if (hit) {
      room.sel = [hit];
      room.remove(S);
    } else {
      const s = lay.pick(S, x, y);
      if (!s) return S.easy?.say('Nothing to take away there.', { ms: 1600 });
      if (s.kind === 'terrain' || (s.kind === 'platforms' && S.map.platforms.length <= 1)) return S.easy?.say('That one holds the map up: change it in the Workshop.', { ms: 2600 });
      lay.sel = s;
      lay.remove(S);
    }
    S.easy?.sound('remove');
    S.easy?.burst(x, y);
    S.redraw();
  },
  // ---------- the marks over the room ----------
  overlay(S, g) {
    if (S.open !== 'build' || S.mode !== 'edit') return;
    const room = this.room(S);
    const lay = this.layout(S);
    const cat = CATS.find((c) => c.id === this.cat);
    // (the layout's marks when you're working with floors, doors, monsters...; the room's always)
    if (cat.layer === 'layout' || lay.sel) lay.overlay(this.as(S, 'layout'), g);
    room.overlay(this.as(S, 'room'), g);
    if (S.map.gadgets?.length || this.cat === 'gadgets') drawGadgetMarks(S, g, this.selGadget);
    const px = g.px;
    // the brush: a soft circle on the floor where it would paint
    if (this.cat === 'nature' && this.brush && this.at && !this.held) {
      const fy = floorUnder(S, this.at.x, this.at.y - 20);
      const ok = fy != null && fy - this.at.y <= 70;
      g.save();
      g.strokeStyle = ok ? '#5fd6a2' : '#ff6f8f';
      g.fillStyle = ok ? 'rgba(126,224,176,0.2)' : 'rgba(255,111,143,0.12)';
      g.lineWidth = 2.5 * px;
      g.beginPath();
      g.ellipse(this.at.x, ok ? fy : this.at.y, BRUSHES[this.brush].gap, 8, 0, 0, Math.PI * 2);
      g.fill();
      g.stroke();
      g.restore();
    }
    const G = this.ghost;
    if (G && this.held) {
      const col = G.ok ? '#5fd6a2' : '#ff6f8f';
      g.save();
      g.lineWidth = 3 * px;
      g.setLineDash([8 * px, 5 * px]);
      g.strokeStyle = col;
      g.fillStyle = G.ok ? 'rgba(126,224,176,0.18)' : 'rgba(255,111,143,0.16)';
      if (G.box) {
        const [a, b, c, d] = G.box;
        g.beginPath();
        g.roundRect(a - 3, b - 3, c - a + 6, d - b + 6, 8 * px);
        g.fill();
        g.stroke();
      } else if (G.rope) {
        g.beginPath();
        g.moveTo(G.x, G.y);
        g.lineTo(G.x, (this.at?.y ?? G.y) + 40);
        g.stroke();
      } else if (this.held.id === 'platforms') {
        g.beginPath();
        g.roundRect(G.x - 80, G.y, 160, 10, 5 * px);
        g.fill();
        g.stroke();
      } else {
        g.beginPath();
        g.arc(G.x, G.y - 18, 18, 0, Math.PI * 2);
        g.fill();
        g.stroke();
      }
      g.setLineDash([]);
      // (the label: what will happen)
      g.font = `800 ${12 * px}px Nunito, sans-serif`;
      const w = g.measureText(G.why).width + 16 * px;
      const ly = (G.box ? G.box[1] : G.y - 40) - 14 * px;
      g.fillStyle = '#fff';
      g.beginPath();
      g.roundRect(G.x - w / 2, ly - 16 * px, w, 22 * px, 10 * px);
      g.fill();
      g.fillStyle = G.ok ? '#2f8f68' : '#c0436f';
      g.textAlign = 'center';
      g.fillText((G.ok ? '✓ ' : '✕ ') + G.why, G.x, ly);
      g.restore();
    }
    // the eraser's target
    const E = this.eraseHover;
    if (this.held?.kind === 'eraser' && (E || this.eraseLay)) {
      g.save();
      g.strokeStyle = '#ff6f8f';
      g.lineWidth = 3 * px;
      g.setLineDash([6 * px, 4 * px]);
      if (E && E.piece) {
        const [a, b, c, d] = itemBounds(E);
        g.strokeRect(a - 2, b - 2, c - a + 4, d - b + 4);
      } else if (E) {
        g.beginPath();
        g.arc(E.x, E.y, 14, 0, 7);
        g.stroke();
      } else if (this.at) {
        g.beginPath();
        g.arc(this.at.x, this.at.y, 16, 0, 7);
        g.stroke();
      }
      g.restore();
    }
  },
  keys: [
    { key: 'Escape', label: 'Let go of the part (Build)', run(S) {
      const B = S.plugins.find((p) => p.id === 'build');
      if (S.open !== 'build') return;
      B.held = null;
      B.ghost = null;
      B.room(S).sel = [];
      B.layout(S).sel = null;
      B.tray(S);
      B.card(S);
      S.redraw();
    } },
    { key: 'Delete', label: 'Remove what is picked (Build)', run(S) {
      const B = S.plugins.find((p) => p.id === 'build');
      if (S.open !== 'build') return;
      B.removePicked(S);
    } },
    { key: 'd', ctrl: true, label: 'Copy what is picked (Build)', run(S) {
      const B = S.plugins.find((p) => p.id === 'build');
      if (S.open !== 'build') return;
      if (B.room(S).sel.length) B.room(S).duplicate(S);
      else if (B.layout(S).sel) B.layout(S).duplicate(S);
      S.easy?.sound('place');
      B.card(S);
    } },
    { key: 'm', label: 'Mirror what is picked (Build)', run(S) {
      const B = S.plugins.find((p) => p.id === 'build');
      if (S.open !== 'build') return;
      const o = B.room(S).sel[0];
      if (o?.piece) B.room(S).set(S, o, { flip: !o.flip || undefined }, 'Mirrored');
      B.card(S);
    } },
  ],
  removePicked(S) {
    const room = this.room(S);
    const lay = this.layout(S);
    if (room.sel.length) room.remove(S);
    else if (lay.sel) lay.remove(S);
    else return;
    S.easy?.sound('remove');
    this.card(S);
  },
  // ---------- the card for what's picked ----------
  cardIfChanged(S) {
    if (S.open !== 'build') return;
    const room = this.room(S);
    const lay = this.layout(S);
    const sig = room.sel.map((o) => o.id).join(',') + '|' + (lay.sel ? lay.sel.kind + lay.sel.i : '') + '|' + (this.selNpc ?? '') + '|' + (this.selGadget ?? this.selRule ?? '') + '|' + JSON.stringify(S.map.rules ?? []).length + (S.map.gadgets ?? []).length;
    if (sig !== this.cardSig) this.card(S);
  },
  card(S) {
    const host = document.getElementById('overstage');
    if (!host) return;
    host.querySelector('.piececard')?.remove();
    const room = this.room(S);
    const lay = this.layout(S);
    this.cardSig = room.sel.map((o) => o.id).join(',') + '|' + (lay.sel ? lay.sel.kind + lay.sel.i : '') + '|' + (this.selNpc ?? '') + '|' + (this.selGadget ?? this.selRule ?? '') + '|' + JSON.stringify(S.map.rules ?? []).length + (S.map.gadgets ?? []).length;
    if (S.open !== 'build' || S.mode !== 'edit') return;
    let el = null;
    const close = () => {
      room.sel = [];
      lay.sel = null;
      this.card(S);
      S.redraw();
    };
    const head = (title) => h('h4', {}, title, h('span', { class: 'x', title: 'Let go (Esc)', onClick: close }, '✕'));
    const more = (tool) => button('More…', () => (S.easy?.workshop(true), S.openPanel(tool)), { title: 'Every setting, in the Workshop' });
    if (this.selGadget || this.selRule) {
      const stillThere = this.selRule ? (S.map.rules ?? []).some((r) => r.id === this.selRule) : (S.map.gadgets ?? []).some((q) => q.id === this.selGadget);
      if (stillThere) {
        host.append(gadgetCard(S, lay, this.selGadget, { ruleId: this.selRule, close: () => ((this.selGadget = this.selRule = null), this.card(S), S.redraw()), remove: () => ((this.selGadget = this.selRule = null), S.easy?.sound('remove'), this.card(S), S.redraw()) }));
        return;
      }
      this.selGadget = this.selRule = null;
    }
    if (this.selNpc && NPCS[this.selNpc]) {
      const id = this.selNpc;
      const n = NPCS[id];
      // (the People maker's card: plugins/peoplekit.js)
      el = personCard(S, this, id, {
        close: () => ((this.selNpc = null), this.card(S)),
        another: () => {
          const f = this.freshLook(id);
          this.setNpc(S, id, 'look', { ...n.look, hairStyle: f.hairStyle, hairColor: f.hairColor, outfitColor: f.outfitColor, eyeColor: f.eyeColor });
          S.redraw();
          this.card(S);
        },
        move: () => ((this.movingNpc = id), S.easy?.say('Click where they should stand.', { ms: 2500 })),
        remove: () => {
          this.layout(S).edit(S, `${n.name ?? id} moved out`, (map) => (map.npcs = (map.npcs ?? []).filter((q) => q.id !== id)), { spawns: true });
          this.selNpc = null;
          S.easy?.sound('remove');
          this.card(S);
        },
      });
      if (!NPC_EDITS[id]?.$new) el.append(note("Part of the game's own story: changes go into the data edits, like the Data tool's."));
      host.append(el);
      return;
    }
    if (room.sel.length > 1) {
      let name = '';
      const inp = h('input', { type: 'text', placeholder: 'Kit name, e.g. reading nook' });
      inp.addEventListener('input', () => (name = inp.value));
      el = h('div', { class: 'piececard' }, head(`${room.sel.length} picked`), buttons(button('Copy', () => (room.duplicate(S), this.card(S))), button('Remove', () => this.removePicked(S), { kind: 'danger' })), inp, buttons(button('Save as a kit', async () => {
        await room.makeKit(S, name || 'My kit');
        S.easy?.say('Saved as a kit: find it under Kits.', { mood: 'happy' });
        S.easy?.sound('save');
      }, { kind: 'main' })));
    } else if (room.sel.length === 1) {
      const o = room.sel[0];
      if (o.piece) {
        const def = PIECE_KINDS[o.piece];
        const p = paramsOf(def, o.p);
        const rampKey = Object.entries(def.params ?? {}).find(([, s]) => s.type === 'ramp')?.[0];
        const seedKey = Object.entries(def.params ?? {}).find(([, s]) => s.type === 'seed')?.[0];
        const kids = [
          head(def.name),
          slider('Size', { min: 0.3, max: 2.5, step: 0.01, get: () => o.s ?? 1, set: (v) => room.set(S, o, { s: Math.abs(v - 1) < 0.005 ? undefined : v }, 'Size', `${o.id}:s`), fmt: (v) => `${Math.round(v * 100)}%` }),
        ];
        if (def.rests === 'hang') kids.push(slider('Sway', { min: 0, max: 14, step: 0.5, get: () => o.sway ?? 0, set: (v) => room.set(S, o, { sway: v || undefined }, 'Sway', `${o.id}:sway`), fmt: (v) => `${v}°` }));
        if (rampKey) {
          const names = PALETTES.slice(0, 14);
          kids.push(h('div', { class: 'row' }, h('span', { class: 'lab' }, 'Colour'), h('div', { class: 'swatches' }, names.map((n) => h('i', { class: p[rampKey] === n ? 'on' : '', title: n, style: { background: SWATCH(n) }, onClick: () => (room.set(S, o, { [`p.${rampKey}`]: n }, 'Colour'), S.easy?.sound('pick'), this.card(S)) })))));
        }
        kids.push(buttons(
          ...(seedKey ? [button('🎲 Another look', () => (room.set(S, o, { [`p.${seedKey}`]: ((p[seedKey] ?? 1) % 997) + 7 }, 'Another look'), S.easy?.sound('pick')))] : []),
          button('Flip', () => room.set(S, o, { flip: !o.flip || undefined }, 'Mirrored')),
          button('Copy', () => (room.duplicate(S), S.easy?.sound('place'), this.card(S))),
        ));
        kids.push(buttons(button('Remove', () => this.removePicked(S), { kind: 'danger' }), more('room')));
        el = h('div', { class: 'piececard' }, kids);
      } else {
        const kind = o.kind;
        const kids = [head(kind === 'ambient' ? `Ambience: ${MADE_FX[o.fx]?.name ?? o.fx}` : LIGHTS.find((l) => l[0] === kind)?.[1] ?? kind)];
        kids.push(slider('Strength', { min: 0, max: 1, step: 0.01, get: () => o.k ?? 0.3, set: (v) => room.set(S, o, { k: v }, 'Strength', `${o.id}:k`), fmt: (v) => `${Math.round(v * 100)}%` }));
        if (kind === 'pool') kids.push(slider('Reach', { min: 20, max: 500, step: 1, get: () => o.r ?? 90, set: (v) => room.set(S, o, { r: v }, 'Reach', `${o.id}:r`), fmt: (v) => String(v) }));
        if (kind !== 'motes' && kind !== 'ambient') kids.push(h('div', { class: 'row' }, h('span', { class: 'lab' }, 'Colour'), h('div', { class: 'swatches' }, ['#ffc878', '#ffe6a0', '#ffb3d4', '#b9f0d8', '#c8d4ff', '#d8d4ff', '#140c1c'].map((c) => h('i', { class: o.c === c ? 'on' : '', style: { background: c }, onClick: () => (room.set(S, o, { c }, 'Colour'), this.card(S)) })))));
        kids.push(buttons(button('Copy', () => (room.duplicate(S), this.card(S))), button('Remove', () => this.removePicked(S), { kind: 'danger' }), more('room')));
        el = h('div', { class: 'piececard' }, kids);
      }
    } else if (lay.sel) {
      const s = lay.sel;
      const o = S.map[s.kind]?.[s.i];
      if (!o) return;
      const names = { portals: 'Door', spawns: 'Monster', nodes: 'Gathering spot', springs: 'Spring', lamps: 'Street lamp', ropes: o.ladder ? 'Ladder' : 'Rope', terrain: 'Ground point', platforms: 'Ledge', scenery: SCENERY_PARTS.find((q) => q[0] === o.kind)?.[1] ?? 'Scenery' };
      const kids = [head(s.kind === 'spawns' ? MOBS[o.mob]?.name ?? 'Monster' : names[s.kind] ?? s.kind)];
      if (s.kind === 'platforms') kids.push(slider('Width', { min: 24, max: 1200, step: 4, get: () => o.w, set: (v) => lay.set(S, { w: v }, 'Width'), fmt: (v) => `${v}` }));
      if (s.kind === 'ropes') kids.push(toggle('A ladder (not a rope)', () => Boolean(o.ladder), (v) => (lay.set(S, { ladder: v || undefined }, v ? 'A ladder' : 'A rope'), this.card(S))));
      if (s.kind === 'scenery' && o.kind === 'cherry') {
        kids.push(slider('Size', { min: 1, max: 3, step: 0.1, get: () => o.s ?? 2, set: (v) => lay.set(S, { s: v }, 'Tree size'), fmt: (v) => v.toFixed(1) }));
        kids.push(slider('Crown height', { min: S.map.groundY - 400, max: S.map.groundY - 120, step: 5, get: () => o.foot, set: (v) => lay.set(S, { foot: v }, 'Crown height'), fmt: (v) => `${S.map.groundY - v} up` }));
        kids.push(button('🎲 Another look', () => lay.set(S, { seed: Math.floor(Math.random() * 97) + 1 }, 'Another look')));
      }
      if (s.kind === 'scenery' && o.kind === 'flower') {
        kids.push(slider('Height', { min: S.map.groundY - 700, max: S.map.groundY - 200, step: 5, get: () => o.top?.[1], set: (v) => lay.set(S, { top: [o.top[0], v], head: { ...o.head, y: v + 28 } }, 'Flower height'), fmt: (v) => `${S.map.groundY - v} tall` }));
        kids.push(slider('Head droop', { min: 0, max: 1.2, step: 0.02, get: () => o.head?.tilt ?? 0.6, set: (v) => lay.set(S, { head: { ...o.head, tilt: v } }, 'Head droop'), fmt: (v) => v.toFixed(2) }));
      }
      if (s.kind === 'scenery' && o.kind === 'stake') kids.push(slider('Height', { min: S.map.groundY - 600, max: S.map.groundY - 80, step: 5, get: () => o.top, set: (v) => lay.set(S, { top: v }, 'Stake height'), fmt: (v) => `${S.map.groundY - v} tall` }));
      if (s.kind === 'platforms' && S.map.look?.painted === 'petalmeadow') {
        const sel = h('select', {}, ...[['', '(drawn by the area)'], ['bough', 'A cherry bough'], ['leaf', 'A flower leaf'], ['lookout', 'A lookout deck'], ['jetty', 'A jetty']].map(([v, l]) => h('option', { value: v, selected: (o.art ?? '') === v }, l)));
        sel.addEventListener('change', () => lay.set(S, { art: sel.value || undefined, bare: sel.value ? true : undefined }, 'Painted as'));
        kids.push(h('div', { class: 'row' }, h('span', { class: 'lab' }, 'Painted as'), sel));
      }
      if (s.kind === 'springs') kids.push(slider('Bounce', { min: 60, max: 400, step: 5, get: () => o.up ?? 160, set: (v) => lay.set(S, { up: v }, 'Bounce'), fmt: (v) => `${v}` }));
      if (s.kind === 'portals') {
        const sel = h('select', {}, h('option', { value: '' }, '(nowhere yet)'), ...S.game.maps().map((m) => h('option', { value: m.value, selected: o.to === m.value }, m.label)));
        sel.addEventListener('change', () => lay.set(S, { to: sel.value }, 'Door leads to'));
        kids.push(h('div', { class: 'row' }, h('span', { class: 'lab' }, 'Leads to'), sel));
      }
      if (s.kind === 'spawns') {
        kids.push(slider('Comes back after', { min: 3, max: 90, step: 1, get: () => o.respawn ?? 8, set: (v) => lay.set(S, { respawn: v }, 'Comes back after'), fmt: (v) => `${v} s` }));
        if (!S.map.dungeon) kids.push(h('div', { class: 'row' }, h('span', { class: 'lab' }, 'Per spot'), h('div', { class: 'chips' }, [1, 2, 3].map((k) => h('span', { class: 'chip' + ((S.map.perSpawn ?? 2) === k ? ' on' : ''), title: 'How many monsters stand at each spawn spot (the whole map)', onClick: () => (lay.setMap(S, { perSpawn: k === 2 ? undefined : k }, 'Monsters per spot'), this.card(S)) }, String(k))))));
      }
      if (s.kind === 'spawns') {
        const sel = h('select', {}, ...Object.keys(MOBS).filter((k) => !MOBS[k].boss).map((k) => h('option', { value: k, selected: o.mob === k }, MOBS[k].name)));
        sel.addEventListener('change', () => (lay.set(S, { mob: sel.value }, 'Monster'), this.card(S)));
        kids.push(h('div', { class: 'row' }, h('span', { class: 'lab' }, 'Who'), sel));
      }
      kids.push(buttons(button('Copy', () => (lay.duplicate(S), this.card(S))), button('Remove', () => this.removePicked(S), { kind: 'danger' }), more('layout')));
      el = h('div', { class: 'piececard' }, kids);
    }
    if (el) host.append(el);
  },
  // ---------- one-click helpers ----------
  async cosy(S, what) {
    const room = this.room(S);
    S.easy?.say(what === 'dress' ? 'Dressing the room five ways… one moment.' : 'Looking along the edges…', { ms: 0, mood: 'hop' });
    await new Promise((r) => setTimeout(r, 40));
    if (what === 'dress') {
      // (Make it cosy adds to what's there; the room's own woods for the Hollow)
      room.dressOpts = { full: 0.5, wood: S.map.theme === 'hollow' ? 'heart' : 'walnut', cloth: 'plum', paper: 'paper', metal: 'brass', ...(room.dressOpts ?? {}), keep: Boolean(room.sheet(S)) };
      await room.dressOptions(S);
    } else await room.detailOptions(S);
    const st = what === 'dress' ? room.dressing : room.detailing;
    const opts = st?.options ?? [];
    if (!opts.length) return S.easy?.say(st?.note ?? 'Nothing to add here.', { ms: 4000 });
    this.chooser(S, what === 'dress' ? 'Pick a dressing' : 'Pick the edges', opts, (o) => (what === 'dress' ? room.useDress(S, o) : room.useDetail(S, o)), st.note);
  },
  // Room starters: pick a style, and the room is dressed from scratch in it five ways (Ctrl+Z takes it back).
  startersPanel(S) {
    const host = document.getElementById('overstage');
    host.querySelector('.chooser')?.remove();
    const room = this.room(S);
    const el = h('div', { class: 'piececard chooser', style: { left: '24px', right: '24px', width: 'auto', top: 'auto', bottom: '14px' } },
      h('h4', {}, 'Start this room as…', h('span', { class: 'x', onClick: () => el.remove() }, '✕')),
      h('div', { class: 'starters' }, STARTERS.map((st) => h('button', { class: 'starter', onClick: async () => {
        el.remove();
        room.dressOpts = { ...st.o, keep: false };
        S.easy?.say(`Dressing it as ${st.name.toLowerCase()}, five ways… one moment.`, { ms: 0, mood: 'hop' });
        await new Promise((r) => setTimeout(r, 40));
        await room.dressOptions(S);
        const opts = room.dressing?.options ?? [];
        if (!opts.length) return S.easy?.say(room.dressing?.note ?? 'This room has no plain wall to dress.', { ms: 4000 });
        this.chooser(S, `${st.name}: pick one`, opts, (o) => room.useDress(S, o), room.dressing?.note);
      } }, h('div', { class: 'starterswatch' }, ['wood', 'cloth', 'paper', 'metal'].map((k) => h('i', { style: { background: SWATCH(st.o[k]) } }))), h('b', {}, st.name), h('small', {}, st.o.full > 0.65 ? 'full and lived-in' : st.o.full < 0.4 ? 'a few nice things' : 'cosy, not crowded')))),
      note('It starts the room again from its own art (what you placed goes; Ctrl+Z brings it back).'),
    );
    host.append(el);
    S.easy?.sound('pick');
  },
  // A row of pictures to pick one from (over the room).
  // Hovering a dressing previews it in the room itself (put back on leaving); a click keeps it.
  chooser(S, title, opts, use, foot) {
    const host = document.getElementById('overstage');
    host.querySelector('.chooser')?.remove();
    const id = S.map.id;
    const had = ROOMS[id];
    let previewing = false;
    const preview = (o) => {
      if (!o?.o?.layers) return;
      previewing = true;
      ROOMS[id] = o.o;
      S.redraw();
    };
    const restore = () => {
      if (!previewing) return;
      previewing = false;
      if (had) ROOMS[id] = had;
      else delete ROOMS[id];
      S.redraw();
    };
    const close = () => (restore(), el.remove());
    const el = h('div', { class: 'piececard chooser', style: { left: '24px', right: '24px', width: 'auto', top: 'auto', bottom: '14px' } },
      h('h4', {}, title, h('span', { class: 'x', onClick: close }, '✕')),
      h('div', { style: { display: 'flex', gap: '8px', overflowX: 'auto' } }, opts.map((o, i) => {
        const pic = o.pic;
        pic.style.width = '220px';
        pic.style.borderRadius = '12px';
        const b = h('button', { class: 'dresscell', style: { flex: '0 0 auto' }, onClick: () => (restore(), use(o), el.remove(), S.easy?.sound('place'), S.easy?.say('There! Change anything you like, then Save.', { mood: 'happy' }), S.redraw()) }, pic, h('span', {}, `Option ${i + 1}`));
        b.addEventListener('pointerenter', () => preview(o));
        b.addEventListener('pointerleave', restore);
        return b;
      })),
      foot ? note(foot) : null,
    );
    host.append(el);
    S.easy?.say(opts[0]?.o?.layers ? 'Point at one to see it in the room; click to keep it (Ctrl+Z takes it back).' : 'Pick the one you like best (Ctrl+Z takes it back).', { ms: 3500 });
  },
  // ---------- versions: a picture and a copy of the room, to come back to ----------
  async keepVersion(S) {
    const room = this.room(S);
    const lay = this.layout(S);
    const id = S.map.id;
    const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');
    S.render();
    const c = document.createElement('canvas');
    c.width = 320;
    c.height = Math.round((320 * S.canvas.height) / S.canvas.width);
    c.getContext('2d').drawImage(S.canvas, 0, 0, c.width, c.height);
    const blob = await new Promise((r) => c.toBlob(r, 'image/png'));
    const data = { map: id, at: new Date().toISOString(), room: room.sheet(S) ? JSON.parse(JSON.stringify(room.sheet(S), (k, v) => (k.startsWith('_') ? undefined : v))) : null, layout: Object.fromEntries(['platforms', 'ropes', 'portals', 'spawns', 'nodes', 'springs', 'lamps', 'terrain'].map((k) => [k, S.map[k] ?? null])) };
    await S.api.out(`studio/versions/${id}-${stamp}.png`, blob);
    await S.api.out(`studio/versions/${id}-${stamp}.json`, new Blob([JSON.stringify(data)], { type: 'application/json' }));
    void lay;
    S.easy?.sound('save');
    S.easy?.say('Kept a version of this room. Find it under 🕘 Versions.', { mood: 'happy' });
  },
  async versionsPanel(S) {
    const id = S.map.id;
    const ls = await S.api.outls('studio/versions');
    const mine = (ls.files ?? []).map((f) => f.name).filter((n) => n.startsWith(id + '-') && n.endsWith('.json')).sort().reverse().slice(0, 12);
    if (!mine.length) return S.easy?.say('No versions of this room yet: "📸 Keep a version" makes one.', { ms: 3000 });
    const opts = mine.map((n) => {
      const img = h('img', { src: S.api.outUrl('studio/versions/' + n.replace('.json', '.png')), style: { width: '180px', borderRadius: '12px' } });
      return { name: n, pic: img };
    });
    this.chooser(S, 'Go back to a version', opts, async (o) => {
      const data = await fetch(S.api.outUrl('studio/versions/' + o.name), { cache: 'no-store' }).then((r) => r.json());
      const room = this.room(S);
      if (data.room) {
        if (!room.sheet(S)) room.start(S);
        room.edit(S, 'Went back to a version', (sh) => {
          sh.layers = data.room.layers;
          sh.lights = data.room.lights;
          sh.life = data.room.life;
        });
      }
      const lay = this.layout(S);
      lay.edit(S, 'Went back to a version (layout)', (map) => {
        for (const [k, v] of Object.entries(data.layout)) if (v != null) map[k] = v;
      }, { spawns: true });
    });
  },
  // ---------- the quick scene maker (opens the Scenes card on the right) ----------
  scenePanel(S) {
    const sm = S.plugins.find((p) => p.id === 'scenemaker');
    S.openPanel('scenemaker');
    // (after: Build lets go of the side panel when it closes)
    document.body.classList.add('showpanel');
    setTimeout(() => S.redraw(), 30);
    sm?.start?.(S);
  },
  onOpen(S) {
    this.tray(S);
    this.card(S);
  },
  onClose(S) {
    document.getElementById('overstage')?.querySelector('.piececard')?.remove();
    document.body.classList.remove('showpanel');
  },
  panel(S, el) {
    el.append(note('The easy studio: pick a group on the left, drag a part into the room.'));
  },
};
