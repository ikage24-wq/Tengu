// Dress-up (docs/studio.md, "Dress-up"): the studio's hero big, standing, walking and turned round, as the game draws
// her (render/hero.js), in any outfit: every slot's outfit pieces, each in any of its colours, her hair, eyes and skin.
// It dresses the studio's own hero, so Play shows the same at once. For checking how pieces look together, how a
// new look reads, or picking a gacha set's colours; nothing is saved to the game.
import { ITEMS, EQUIP_SLOTS, VARIANTS } from '../../../src/data/items.js';
import '../../../src/data/cash.js';
import { drawHero, HAIR_STYLES, PICKABLE_EYE_STYLES } from '../../../src/render/hero.js';
import { setHd, nextFrame } from '../../../src/render/pixel.js';
import { wornGear } from '../../../src/core/character.js';
import { SCALE } from '../core/game.js';
import { section, button, buttons, note, h } from '../core/ui.js';

const SLOTS = ['hat', 'face', 'top', 'bottom', 'shoes', 'gloves', 'cape', 'earring', 'weapon'];
const SLOT_NAMES = { hat: 'Hat', face: 'Face', top: 'Top', bottom: 'Bottom', shoes: 'Shoes', gloves: 'Gloves', cape: 'Cape', earring: 'Earrings', weapon: 'Weapon look' };
const VIEWS = [['idle', 1, 'Standing'], ['walk', 1, 'Walking'], ['idle', -1, 'Turned round']];
const SKINS = ['#fbeee4', '#f6dcc8', '#e8c0a0', '#c98e66', '#8a5a3e'];
const piecesFor = (slot) => Object.values(ITEMS).filter((d) => d.type === 'cash' && d.slot === slot).sort((a, b) => (a.name ?? '').localeCompare(b.name ?? ''));
const pick = (list) => list[Math.floor(Math.random() * list.length)];

export default {
  id: 'dressup',
  name: 'Dress-up',
  icon: '👗',
  group: 'make',
  order: 55,
  hint: 'the hero in any outfit and colours, big and moving; she wears it in Play too',
  char(S) {
    return S.game.world.char;
  },
  wear(S, slot, id, variant = null) {
    const c = this.char(S);
    c.outfit ??= {};
    if (id) c.outfit[slot] = { id, variant };
    else delete c.outfit[slot];
    S.easy?.sound(id ? 'pick' : 'remove');
    S.refreshPanel();
    S.redraw();
  },
  randomize(S) {
    const c = this.char(S);
    c.outfit = {};
    const tone = pick([null, null, ...Object.keys(VARIANTS)]);
    for (const slot of ['hat', 'top', 'bottom', 'shoes', ...(Math.random() < 0.4 ? ['cape'] : [])]) {
      const list = piecesFor(slot);
      if (list.length) c.outfit[slot] = { id: pick(list).id, variant: tone };
    }
    S.easy?.sound('place');
    S.refreshPanel();
    S.redraw();
  },
  onOpen(S) {
    const loop = () => {
      if (S.open !== 'dressup') return;
      this.draw(S);
      this.raf = requestAnimationFrame(loop);
    };
    cancelAnimationFrame(this.raf);
    this.t0 = performance.now();
    this.raf = requestAnimationFrame(loop);
  },
  onClose() {
    cancelAnimationFrame(this.raf);
  },
  draw(S) {
    const cv = this.cv;
    if (!cv?.isConnected) return;
    const ctx = cv.getContext('2d');
    const Z = 3;
    const W = cv.width / VIEWS.length;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, cv.width, cv.height);
    const c = this.char(S);
    const gear = wornGear(c);
    const t = (performance.now() - this.t0) / 1000;
    VIEWS.forEach(([pose, facing], j) => {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(j * W + 3, 3, W - 6, cv.height - 6, 14);
      ctx.fillStyle = j % 2 ? '#f3ecff' : '#fdf2f8';
      ctx.fill();
      ctx.clip();
      nextFrame();
      setHd(true, Z);
      ctx.setTransform(Z, 0, 0, Z, 0, 0);
      try {
        drawHero(ctx, c.appearance, gear, (j * W + W / 2) / Z, (cv.height - 10) / Z, { pose, time: t + j * 0.37, facing, alpha: 1, job: c.job });
      } catch {
        // (a piece that can't be drawn: the rest still shows)
      }
      ctx.restore();
    });
    // (back to the studio view's own sharpness: core/game.js SCALE)
    setHd(true, SCALE);
  },

  panel(S, el) {
    const c = this.char(S);
    this.cv = h('canvas', { width: 330, height: 210, class: 'du-stage' });
    el.append(
      section('Dress-up', [
        this.cv,
        h('div', { class: 'du-views' }, ...VIEWS.map(([, , l]) => h('span', {}, l))),
        buttons(button('🎲 Surprise me', () => this.randomize(S), { kind: 'main' }), button('Take it all off', () => ((c.outfit = {}), S.refreshPanel(), S.redraw()))),
      ]),
    );

    // ---- the outfit, slot by slot ----
    const rows = SLOTS.map((slot) => {
      const list = piecesFor(slot);
      if (!list.length) return null;
      const on = c.outfit?.[slot];
      const sel = h('select', { style: { flex: '1', minWidth: '0' } }, h('option', { value: '' }, '—'), ...list.map((d) => h('option', { value: d.id, selected: on?.id === d.id }, d.name)));
      sel.addEventListener('change', () => this.wear(S, slot, sel.value || null, on?.variant ?? null));
      const tones = h('div', { class: 'du-tones' }, ...[null, ...Object.keys(VARIANTS)].map((v) => h('span', { class: 'du-tone' + ((on?.variant ?? null) === v ? ' on' : ''), title: v ?? 'its own colour', style: { background: v ? VARIANTS[v].main ?? VARIANTS[v].swatch ?? '#ccc' : 'conic-gradient(#ffb3d4, #b9a7f0, #8fe0c0, #ffe08a, #ffb3d4)' }, onClick: () => on && this.wear(S, slot, on.id, v) })));
      const step = (d) => {
        const i = list.findIndex((x) => x.id === on?.id);
        this.wear(S, slot, list[(i + d + list.length) % list.length].id, on?.variant ?? null);
      };
      return h('div', { class: 'du-slot' }, h('div', { class: 'row' }, h('span', { class: 'lab' }, SLOT_NAMES[slot]), h('span', { class: 'x', title: 'The one before', onClick: () => step(-1) }, '◀'), sel, h('span', { class: 'x', title: 'The next one', onClick: () => step(1) }, '▶')), on ? tones : null);
    });
    el.append(section('Outfit', rows.filter(Boolean)));

    // ---- her look ----
    const a = c.appearance;
    const set = (k, v) => ((a[k] = v), S.refreshPanel(), S.redraw());
    const hair = h('select', {}, ...HAIR_STYLES.map((s) => h('option', { value: s, selected: a.hairStyle === s }, s)));
    hair.addEventListener('change', () => set('hairStyle', hair.value));
    const hairC = h('input', { type: 'color', value: a.hairColor ?? '#6a4a38' });
    hairC.addEventListener('change', () => set('hairColor', hairC.value));
    const eyes = h('select', {}, ...PICKABLE_EYE_STYLES.map((s) => h('option', { value: s, selected: a.eyeStyle === s }, s)));
    eyes.addEventListener('change', () => set('eyeStyle', eyes.value));
    const eyeC = h('input', { type: 'color', value: a.eyeColor ?? '#4a7ad8' });
    eyeC.addEventListener('change', () => set('eyeColor', eyeC.value));
    el.append(
      section('Her look', [
        h('div', { class: 'row' }, h('span', { class: 'lab' }, 'Hair'), hair, hairC),
        h('div', { class: 'row' }, h('span', { class: 'lab' }, 'Eyes'), eyes, eyeC),
        h('div', { class: 'row' }, h('span', { class: 'lab' }, 'Skin'), h('div', { class: 'du-tones' }, ...SKINS.map((s) => h('span', { class: 'du-tone' + (a.skinTone === s ? ' on' : ''), style: { background: s }, onClick: () => set('skinTone', s) })))),
        note('This dresses the studio’s hero only: Play shows her like this. Nothing here changes the game.'),
      ]),
    );
  },
};
