// World map: every map in the game as a dot and every door as a line between them, laid out so linked maps sit
// together (a spring layout), coloured by kind (towns, fields, dungeon rooms, rooms, the Mochi places, race
// courses). What's wrong is marked: a door leading nowhere real, a one-way door (no door back), a map nothing leads
// to. Click a map to open it. Its own stage, like the art bench.
import { MAPS } from '../../../src/data/maps.js';
import { section, note, facts, button, h } from '../core/ui.js';
import { doorFindings } from '../core/doors.js';

const KINDS = [
  ['dungeon', 'Dungeon rooms', '#ff9ad5', (m) => m.dungeon],
  ['race', 'Race courses', '#8fc8ff', (m) => m.race],
  ['mochi', 'Mochi places', '#ffe9a8', (m) => m.garden || m.mochiTown || m.mochiRace || m.mochiShow || m.mochiSumo],
  ['town', 'Towns', '#82e3ae', (m) => m.isTown || m.town === true],
  ['room', 'Rooms', '#c9b6ff', (m) => m.indoor],
  ['field', 'Fields', '#e6c08a', () => true],
];
const kindOf = (m) => KINDS.find(([, , , f]) => f(m)) ?? KINDS[KINDS.length - 1];

export default {
  id: 'atlas',
  name: 'World map',
  icon: '⌘',
  group: 'view',
  order: 15,
  hint: 'every map and every door between them: one-way doors, doors to nowhere, maps nothing leads to',
  init() {
    this.layout = null;
    this.hover = null;
    this.stage = {
      owner: this,
      zoomMax: 4,
      draw: (S, ctx) => this.draw(S, ctx),
      bounds: () => ({ x: -620, y: -420, w: 1240, h: 840 }),
    };
  },
  onOpen(S) {
    this.view0 = { ...S.view };
    this.build();
    S.stage = this.stage;
    S.fit();
  },
  onClose(S) {
    if (S.stage === this.stage) S.stage = null;
    if (this.view0) Object.assign(S.view, this.view0);
    S.keepInside();
    S.emit('view');
    S.redraw();
  },
  // The graph, its problems, and a layout where linked maps sit together.
  build() {
    const ids = Object.keys(MAPS);
    const links = [];
    const problems = [];
    const into = new Map(ids.map((id) => [id, 0]));
    for (const id of ids) {
      for (const p of MAPS[id].portals ?? []) {
        if (!p.to) continue;
        const to = MAPS[p.to];
        if (!to) {
          problems.push({ id, sev: 'bad', msg: `${MAPS[id].name ?? id}: the door "${p.id}" leads to ${p.to}, which isn't a map.` });
          continue;
        }
        into.set(p.to, (into.get(p.to) ?? 0) + 1);
        const back = (to.portals ?? []).some((q) => q.to === id);
        if (p.toPortal && !(to.portals ?? []).some((q) => q.id === p.toPortal)) problems.push({ id, sev: 'warn', msg: `${MAPS[id].name ?? id}: the door "${p.id}" comes out at "${p.toPortal}" in ${to.name ?? p.to}, which isn't a door there.` });
        links.push({ a: id, b: p.to, back });
        if (!back && !p.homestone) problems.push({ id, sev: 'info', msg: `${MAPS[id].name ?? id} → ${to.name ?? p.to}: a one-way door (no door back).` });
      }
    }
    for (const id of ids) if (!into.get(id) && !MAPS[id].race) problems.push({ id, sev: 'info', msg: `${MAPS[id].name ?? id}: no door leads here (reached some other way: a scroll, a race, a story).` });
    // (a spring layout: linked maps pulled together, all pushed apart, a few hundred rounds, the same every time)
    const pos = new Map();
    ids.forEach((id, i) => {
      const a = (i / ids.length) * Math.PI * 2;
      const k = KINDS.indexOf(kindOf(MAPS[id]));
      pos.set(id, { x: Math.cos(a) * (260 + k * 30), y: Math.sin(a) * (200 + k * 20), vx: 0, vy: 0 });
    });
    const P = ids.map((id) => pos.get(id));
    for (let it = 0; it < 320; it++) {
      for (let i = 0; i < P.length; i++) {
        for (let j = i + 1; j < P.length; j++) {
          const dx = P[j].x - P[i].x;
          const dy = P[j].y - P[i].y;
          const d2 = Math.max(60, dx * dx + dy * dy);
          const f = 1800 / d2;
          const d = Math.sqrt(d2);
          P[i].vx -= (dx / d) * f;
          P[i].vy -= (dy / d) * f;
          P[j].vx += (dx / d) * f;
          P[j].vy += (dy / d) * f;
        }
      }
      for (const L of links) {
        const a = pos.get(L.a);
        const b = pos.get(L.b);
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const d = Math.hypot(dx, dy) || 1;
        const f = (d - 46) * 0.02;
        a.vx += (dx / d) * f;
        a.vy += (dy / d) * f;
        b.vx -= (dx / d) * f;
        b.vy -= (dy / d) * f;
      }
      for (const p of P) {
        p.vx -= p.x * 0.004;
        p.vy -= p.y * 0.004;
        p.x += Math.max(-12, Math.min(12, p.vx));
        p.y += Math.max(-12, Math.min(12, p.vy));
        p.vx *= 0.6;
        p.vy *= 0.6;
      }
    }
    this.layout = { pos, links, problems, ids };
  },
  draw(S, ctx) {
    const v = S.viewRect();
    const px = ctx.px;
    ctx.fillStyle = '#1a1424';
    ctx.fillRect(v.x, v.y, v.w, v.h);
    if (!this.layout) return;
    const { pos, links } = this.layout;
    for (const L of links) {
      const a = pos.get(L.a);
      const b = pos.get(L.b);
      ctx.strokeStyle = L.back ? 'rgba(184,176,240,0.35)' : 'rgba(255,164,79,0.8)';
      ctx.lineWidth = (L.back ? 1 : 1.6) * px;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
      if (!L.back) {
        // (an arrow: which way the one-way door goes)
        const ang = Math.atan2(b.y - a.y, b.x - a.x);
        const tx = b.x - Math.cos(ang) * 7;
        const ty = b.y - Math.sin(ang) * 7;
        ctx.fillStyle = 'rgba(255,164,79,0.9)';
        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.lineTo(tx - Math.cos(ang - 0.4) * 6, ty - Math.sin(ang - 0.4) * 6);
        ctx.lineTo(tx - Math.cos(ang + 0.4) * 6, ty - Math.sin(ang + 0.4) * 6);
        ctx.fill();
      }
    }
    const bad = new Set(this.layout.problems.filter((p) => p.sev !== 'info').map((p) => p.id));
    for (const [id, p] of pos) {
      const m = MAPS[id];
      const [, , col] = kindOf(m);
      const on = id === S.map.id || id === this.hover;
      ctx.fillStyle = 'rgba(14,8,22,0.85)';
      ctx.beginPath();
      ctx.arc(p.x, p.y, (on ? 7 : 5) + 1.5 * px, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = bad.has(id) ? '#ff5a6e' : col;
      ctx.beginPath();
      ctx.arc(p.x, p.y, on ? 7 : 5, 0, Math.PI * 2);
      ctx.fill();
      if (on || S.view.zoom > 1.6) {
        ctx.font = `800 ${11 * px}px Nunito, sans-serif`;
        ctx.lineWidth = 3 * px;
        ctx.strokeStyle = 'rgba(14,8,22,0.85)';
        ctx.strokeText(m.name ?? id, p.x + 8, p.y - 6);
        ctx.fillStyle = '#f0e8ff';
        ctx.fillText(m.name ?? id, p.x + 8, p.y - 6);
      }
    }
  },
  near(e) {
    let best = null;
    for (const [id, p] of this.layout?.pos ?? []) {
      const d = Math.hypot(p.x - e.x, p.y - e.y);
      if (d < 10 && (!best || d < best.d)) best = { id, d };
    }
    return best?.id ?? null;
  },
  onPointer(S, e) {
    if (S.mode !== 'edit') return false;
    if (e.type === 'move') {
      const id = this.near(e);
      if (id !== this.hover) {
        this.hover = id;
        S.redraw();
      }
      return true;
    }
    if (e.type === 'down' && e.button === 0) {
      const id = this.near(e);
      if (id) {
        S.openPanel('world');
        S.goTo(id);
      }
      return true;
    }
    return false;
  },
  panel(S, el) {
    if (!this.layout) this.build();
    const { ids, links, problems } = this.layout;
    el.append(
      section('The world', [
        facts([['Maps', String(ids.length)], ['Doors', String(links.length)], ['One-way doors', String(links.filter((L) => !L.back).length)], ['Doors to nowhere', String(problems.filter((p) => p.sev === 'bad').length)]]),
        h('div', { class: 'chips' }, KINDS.map(([, label, col]) => h('span', { class: 'chip', style: { borderLeft: `8px solid ${col}` } }, label))),
        note('Lines are doors (orange with an arrow: one way). Red dots: a door there leads nowhere real. Click a map to open it.'),
      ], { id: 'atlas-world' }),
      section('What to look at', problems.length ? problems.sort((a, b) => (a.sev === 'bad' ? -1 : a.sev === 'warn' ? 0 : 1) - (b.sev === 'bad' ? -1 : b.sev === 'warn' ? 0 : 1)).slice(0, 60).map((p) => h('div', { class: `finding ${p.sev}`, onClick: () => (S.openPanel('world'), S.goTo(p.id)) }, h('span', { class: 'n' }, p.sev === 'bad' ? '!' : p.sev === 'warn' ? '?' : '·'), h('div', {}, p.msg))) : [note('Every door leads somewhere and back.', 'ok')], { id: 'atlas-problems' }),
    );
    el.append(this.doorSection(S));
  },
  // The door planner (core/doors.js): where a way back is missing, the door it would take, put in with a click
  // (through the Layout tool, on that map: saved there); maps no door reaches; dead ends.
  doorSection(S) {
    const found = doorFindings(MAPS);
    const fixes = found.filter((f) => f.fix);
    const rest = found.filter((f) => !f.fix);
    const addBack = (f) => {
      S.openPanel('layout');
      if (!S.goTo(f.fix.map)) return;
      const L = S.plugins.find((p) => p.id === 'layout');
      L.edit(S, `A door back to ${f.fix.portal.to}`, (map) => (map.portals ??= []).push(structuredClone(f.fix.portal)), { spawns: true });
      S.log(`Added a door back on ${MAPS[f.fix.map]?.name ?? f.fix.map} at its ${f.fix.portal.x < 100 ? 'left' : 'right'} edge: move it where it belongs, then save the layout (Ctrl+S). Its art (an arch, a path) is the map's to draw.`, 'ok');
    };
    return section('Door planner', [
      note('When a new area joins the world: every door leads somewhere that’s there, and every way in has a way back. A missing way back can be put in with a click (on that map, through the Layout tool).'),
      ...(fixes.length ? fixes.map((f) => h('div', { class: 'finding warn' }, h('span', { class: 'n' }, '?'), h('div', {}, f.msg, ' ', button('Add the way back', () => addBack(f), { kind: 'tiny' })))) : [note('Every way in has a way back.', 'ok')]),
      ...rest.slice(0, 40).map((f) => h('div', { class: `finding ${f.sev}`, onClick: () => (S.openPanel('world'), S.goTo(f.map)) }, h('span', { class: 'n' }, f.sev === 'bad' ? '!' : f.sev === 'warn' ? '?' : '·'), h('div', {}, f.msg))),
    ], { open: Boolean(fixes.length), id: 'atlas-doors' });
  },
};
