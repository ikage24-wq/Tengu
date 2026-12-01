// X-ray: what the map is made of, drawn over it: where you can stand and how you get between floors (the
// walk paths the bots use), platforms, ropes, doors and where you arrive, monster spawns and the monsters now,
// gathering and fishing spots, springs, lamps, zones, the game's view and where the HUD covers it, a grid.
import { navOf } from '../../../src/world/nav.js';
import { MOBS } from '../../../src/data/mobs.js';
import { section, toggle, note, buttons, button, h } from '../core/ui.js';
import { whatsHere, filesFor } from '../core/whatshere.js';

const LAYERS = [
  ['walk', 'Where you can stand', true],
  ['moves', 'Moves between floors (jump, drop, walk on)', false],
  ['platforms', 'Platforms (their boxes and styles)', false],
  ['ropes', 'Ropes and ladders', true],
  ['doors', 'Doors and where you arrive', true],
  ['spawns', 'Monster spawns', true],
  ['mobs', 'Monsters now', false],
  ['spots', 'Gathering, fishing spots, springs', true],
  ['lamps', 'Lamps (their light at night)', false],
  ['zones', 'Zones', false],
  ['frame', "The game's view around you", false],
  ['hud', 'Where the HUD covers the view', false],
  ['grid', 'Grid (every 100)', false],
];
const COL = { walk: '#7ee0a8', jump: '#ffd98a', drop: '#8fc8ff', walkOn: '#c9b6ff', spout: '#ff9ad5', ledge: '#ffb37a', rope: '#e6c08a', door: '#ff8fc1', spawn: '#ff7d8d', mob: '#ffd0d6', spot: '#82e3ae', lamp: '#ffe9a8', zone: '#b8b0f0', frame: '#ffffff', hud: '#ff7d8d', grid: '#ffffff' };

export default {
  id: 'xray',
  name: 'X-ray',
  icon: '◎',
  group: 'view',
  order: 20,
  hint: 'see paths, platforms, doors, spawns and spots over the map',
  init(S) {
    this.on = S.store.get('xray', Object.fromEntries(LAYERS.map(([k, , d]) => [k, d])));
    this.enabled = S.store.get('xray:enabled', false);
    this.pickOn = S.store.get('xray:pick', true);
    this.here = null;
    // (for a script or the console: what's at a world spot, and the files that draw each thing)
    S.whatsHere = async (x, y, o) => {
      const items = whatsHere(S, x, y, o);
      for (const it of items) it.files = (await filesFor(S, it.find)).map((f) => `${f.file}:${f.line}`);
      return items;
    };
  },
  // What's here: a click (with this tool open) lists everything at that spot and the game files that draw it.
  onPointer(S, e) {
    if (!this.pickOn || e.type !== 'down' || e.button !== 0 || e.alt) return false;
    const at = { x: e.x, y: e.y };
    this.here = { at, items: whatsHere(S, e.x, e.y), files: null };
    S.redraw();
    S.refreshPanel();
    filesFor(S, this.here.items.flatMap((o) => o.find)).then((files) => {
      if (this.here?.at !== at) return;
      this.here.files = files;
      S.log(`What's here (${Math.round(at.x)}, ${Math.round(at.y)}): ${this.here.items.map((o) => o.kind + ' ' + o.name).join('; ')}`);
      S.refreshPanel();
    });
    return true;
  },
  keys: [{ key: 'x', label: 'X-ray on/off', run(S) {
    const p = S.plugins.find((q) => q.id === 'xray');
    p.enabled = !p.enabled;
    S.store.set('xray:enabled', p.enabled);
    S.redraw();
    if (S.open === 'xray') S.refreshPanel();
  } }],
  panel(S, el) {
    const save = () => (S.store.set('xray', this.on), S.redraw());
    el.append(
      section('X-ray', [
        toggle('Show the x-ray (X)', () => this.enabled, (v) => ((this.enabled = v), S.store.set('xray:enabled', v), S.redraw())),
        ...LAYERS.map(([k, label]) => toggle(label, () => this.on[k], (v) => ((this.on[k] = v), save()))),
        buttons(button('All', () => (LAYERS.forEach(([k]) => (this.on[k] = true)), save(), S.refreshPanel())), button('None', () => (LAYERS.forEach(([k]) => (this.on[k] = false)), save(), S.refreshPanel()))),
        note('Green: floors you can stand on. Gold: jumps up. Blue: drops down. Pink: doors (a dot where you arrive). Red: monster spawns. Mint: life-skill spots.'),
      ]),
      section("What's here", [
        toggle('Click the map to see what is there', () => this.pickOn, (v) => ((this.pickOn = v), S.store.set('xray:pick', v))),
        ...(this.here
          ? [
              note(`At ${Math.round(this.here.at.x)}, ${Math.round(this.here.at.y)}:`),
              ...this.here.items.map((o) => h('div', { class: 'row' }, h('span', { class: 'lab' }, o.kind), h('span', {}, o.name + (o.where ? ` (${o.where})` : '')))),
              note(this.here.files ? 'Drawn or set in: ' + (this.here.files.map((f) => `${f.file}:${f.line}`).join(', ') || 'no file names it') : 'Finding the files that draw it…'),
            ]
          : [note('Click anything on the map: its monster, door, platform, room piece or spot, and the game files that draw it.')]),
      ]),
    );
  },
  overlay(S, g) {
    if (this.here && S.open === 'xray') {
      g.beginPath();
      g.arc(this.here.at.x, this.here.at.y, 8 * g.px, 0, Math.PI * 2);
      g.strokeStyle = '#ffd98a';
      g.lineWidth = 2.5 * g.px;
      g.stroke();
    }
    if (!this.enabled) return;
    const on = this.on;
    const m = S.map;
    const px = g.px;
    const v = S.viewRect();
    const label = (text, x, y, col, size = 11) => {
      g.save();
      g.font = `700 ${size * px}px Nunito, sans-serif`;
      g.lineWidth = 3 * px;
      g.strokeStyle = 'rgba(10,6,16,0.85)';
      g.strokeText(text, x, y);
      g.fillStyle = col;
      g.fillText(text, x, y);
      g.restore();
    };
    const line = (pts, col, w = 2, dash = null) => {
      g.save();
      g.strokeStyle = col;
      g.lineWidth = w * px;
      if (dash) g.setLineDash(dash.map((d) => d * px));
      g.beginPath();
      pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
      g.stroke();
      g.restore();
    };
    const dot = (x, y, r, col, fill = true) => {
      g.beginPath();
      g.arc(x, y, r * px, 0, Math.PI * 2);
      if (fill) {
        g.fillStyle = col;
        g.fill();
      } else {
        g.strokeStyle = col;
        g.lineWidth = 2 * px;
        g.stroke();
      }
    };
    if (on.grid) {
      g.save();
      g.strokeStyle = 'rgba(255,255,255,0.12)';
      g.lineWidth = px;
      const step = 100;
      for (let x = Math.floor(v.x / step) * step; x < v.x + v.w; x += step) line([[x, v.y], [x, v.y + v.h]], 'rgba(255,255,255,0.12)', 1);
      for (let y = Math.floor(v.y / step) * step; y < v.y + v.h; y += step) line([[v.x, y], [v.x + v.w, y]], 'rgba(255,255,255,0.12)', 1);
      for (let x = Math.floor(v.x / step) * step; x < v.x + v.w; x += step) label(String(x), x + 3 * px, v.y + 14 * px, 'rgba(255,255,255,0.55)', 10);
      for (let y = Math.floor(v.y / step) * step; y < v.y + v.h; y += step) label(String(y), v.x + 4 * px, y - 3 * px, 'rgba(255,255,255,0.55)', 10);
      g.restore();
      const { w, h } = S.mapSize();
      g.strokeStyle = 'rgba(255,143,193,0.6)';
      g.lineWidth = 2 * px;
      g.strokeRect(0, 0, w, h);
    }
    if (on.zones) {
      for (const z of m.zones ?? []) {
        const at = z.from ?? 0;
        if (m.zonesBy === 'y') line([[0, at], [m.width, at]], COL.zone, 1.5, [8, 6]);
        else line([[at, 0], [at, m.height ?? 1000]], COL.zone, 1.5, [8, 6]);
        label(z.name, m.zonesBy === 'y' ? v.x + 8 * px : at + 6 * px, m.zonesBy === 'y' ? at + 16 * px : v.y + 30 * px, COL.zone);
      }
    }
    let nav = null;
    try {
      nav = on.walk || on.moves ? navOf(m) : null;
    } catch {
      nav = null;
    }
    if (nav && on.walk) {
      for (const s of nav.surfaces) {
        const pts = [];
        for (let x = s.x1; x <= s.x2; x += Math.max(4, (s.x2 - s.x1) / 40)) pts.push([x, s.yAt(x)]);
        pts.push([s.x2, s.yAt(s.x2)]);
        line(pts, s.ground ? COL.walk : 'rgba(126,224,168,0.85)', s.ground ? 3 : 2.5);
      }
    }
    if (nav && on.moves) {
      nav.surfaces.forEach((s, i) => {
        for (const e of nav.edges[i] ?? []) {
          const b = nav.surfaces[e.to];
          if (!b) continue;
          const x0 = (e.lo + e.hi) / 2;
          const y0 = s.yAt(Math.max(s.x1, Math.min(s.x2, x0)));
          const x1 = e.land ?? Math.max(b.x1, Math.min(b.x2, x0));
          const y1 = b.yAt(Math.max(b.x1, Math.min(b.x2, x1)));
          const col = e.kind === 'jump' ? COL.jump : e.kind === 'drop' ? COL.drop : e.kind === 'spout' ? COL.spout : COL.walkOn;
          line([[x0, y0], [(x0 + x1) / 2, Math.min(y0, y1) - 18], [x1, y1]], col, 1.5, e.kind === 'drop' ? [4, 4] : null);
          dot(x1, y1, 2.5, col);
        }
      });
    }
    if (on.platforms) {
      for (const p of m.platforms ?? []) {
        g.strokeStyle = COL.ledge;
        g.lineWidth = 1.5 * px;
        g.strokeRect(p.x, p.y, p.w, 10);
        label(`${p.style ?? 'ledge'} ${p.w}`, p.x + 4 * px, p.y - 5 * px, COL.ledge, 10);
      }
    }
    if (on.ropes) {
      for (const r of m.ropes ?? []) {
        line([[r.x, r.top], [r.x, r.bottom]], COL.rope, 2.5, [6, 4]);
        dot(r.x, r.top, 3, COL.rope);
      }
    }
    if (on.doors) {
      for (const p of m.portals ?? []) {
        g.strokeStyle = COL.door;
        g.lineWidth = 2 * px;
        g.strokeRect(p.x - 16, p.y - 52, 32, 52);
        dot(p.x, p.y, 3.5, COL.door);
        label(`${p.id} → ${p.to}${p.sealed ? ' 🔒' : ''}${p.hidden ? ' (hidden)' : ''}`, p.x - 16, p.y - 58 * 1 - 4 * px, COL.door);
      }
    }
    if (on.spawns) {
      for (const s of m.spawns ?? []) {
        dot(s.x, s.y - 2, 4, COL.spawn, false);
        label(MOBS[s.mob]?.name ?? s.mob, s.x + 7 * px, s.y - 8 * px, COL.spawn, 10);
      }
    }
    if (on.mobs) {
      for (const mo of S.game.world.mobs ?? []) {
        const hh = mo.def?.h ?? 40;
        g.strokeStyle = mo.def?.boss ? COL.door : COL.mob;
        g.lineWidth = 1.5 * px;
        g.strokeRect(mo.x - (mo.def?.w ?? 30) / 2, mo.y - hh, mo.def?.w ?? 30, hh);
        label(`${mo.def?.name ?? '?'} ${mo.state ?? ''}`, mo.x - (mo.def?.w ?? 30) / 2, mo.y - hh - 4 * px, COL.mob, 10);
      }
    }
    if (on.spots) {
      for (const n of m.nodes ?? []) {
        dot(n.x, n.y - 6, 5, COL.spot, false);
        label(n.kind, n.x + 8 * px, n.y - 10 * px, COL.spot, 10);
      }
      for (const n of m.spots ?? []) {
        dot(n.x, n.y - 6, 5, '#8fc8ff', false);
        label('fishing', n.x + 8 * px, n.y - 10 * px, '#8fc8ff', 10);
      }
      for (const sp of m.springs ?? []) {
        line([[sp.x, sp.y], [sp.x, sp.y - (sp.up ?? 120)]], COL.spout, 2, [3, 3]);
        label(sp.kind ?? 'spring', sp.x + 6 * px, sp.y - 6 * px, COL.spout, 10);
      }
    }
    if (on.lamps) {
      for (const l of m.lamps ?? []) {
        dot(l.x, l.y, 80 / px / 1, 'rgba(255,233,168,0.08)');
        dot(l.x, l.y, 3, COL.lamp);
      }
    }
    if (on.frame || on.hud) {
      const b = S.game.world.body;
      const fx = Math.max(0, Math.min((m.width ?? 640) - S.VW, b.x - S.VW / 2));
      const fy = Math.max(0, Math.min((m.height ?? 360) - S.VH, b.y - S.VH * 0.6));
      if (on.frame) {
        g.strokeStyle = 'rgba(255,255,255,0.7)';
        g.lineWidth = 2 * px;
        g.setLineDash([10 * px, 6 * px]);
        g.strokeRect(fx, fy, S.VW, S.VH);
        g.setLineDash([]);
        label('what you see in the game', fx + 6 * px, fy + 14 * px, '#ffffff', 10);
      }
      if (on.hud) {
        // (the quest tracker top right, the bars and quick slots along the bottom, the chat bottom left)
        g.fillStyle = 'rgba(255,125,141,0.16)';
        g.fillRect(fx + S.VW - 170, fy + 34, 160, 70);
        g.fillRect(fx, fy + S.VH - 46, S.VW, 46);
        g.fillRect(fx, fy, 230, 34);
        label('quest tracker', fx + S.VW - 166, fy + 50, COL.hud, 10);
        label('bars and slots', fx + 6, fy + S.VH - 32, COL.hud, 10);
        label('status', fx + 6, fy + 20, COL.hud, 10);
      }
    }
  },
};
