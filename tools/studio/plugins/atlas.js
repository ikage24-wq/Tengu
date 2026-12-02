// World map: every map in the game as a dot and every door as a line between them, laid out so linked maps sit
// together (a spring layout), coloured by kind (towns, fields, dungeon rooms, rooms, the Mochi places, race
// courses). What's wrong is marked: a door leading nowhere real, a one-way door (no door back), a map nothing leads
// to. Click a map to open it. Its own stage, like the art bench.
import { MAPS } from '../../../src/data/maps.js';
import { section, note, facts, button, h } from '../core/ui.js';
import { doorFindings } from '../core/doors.js';
import { COL, ROW, ROW_NAMES, SPOT, REGION, REGION_OF, routePoints } from '../../../src/data/worldgrid.js';
import { levelRange } from '../../../src/world/routes.js';

// The island view: the game's own world map grid (data/worldgrid.js), each cell 2x larger here, centred.
const IK = 2;
const IX = (x) => (x - 250) * IK;
const IY = (y) => (y - 130) * IK;
const CW = 62 * IK;
const CH = 36 * IK;
// (where a map's stop is in the island view, from its layout's own `world` first, then the grid's list)
const cellOf = (m) => (Number.isInteger(m.world?.col) && ROW[m.world.row] !== undefined ? { x: COL[m.world.col], y: ROW[m.world.row] } : SPOT[m.id] ?? null);
const regionOf = (m) => (m.region && REGION[m.region] ? m.region : REGION_OF[m.id] ?? null);
// The maps that belong on the island as places of their own (not a dungeon's rooms, an inside room, a race or a
// Mochi place, a queen's trial).
const isPlace = (m) => !m.dungeon && !m.indoor && !m.race && !m.trial && !m.garden && !m.mochiTown && !m.mochiRace && !m.mochiShow && !m.mochiSumo;
const REGION_NAMES = { meadow: 'The meadows', highland: 'The highlands', harbor: 'The harbor', trade: 'Coinbridge', lagoon: 'The lagoon', forest: 'The woods', crystal: 'The crystal cliffs', moon: 'The moonlit east', snow: 'The snowy north' };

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
    this.view = 'island';
    this.picked = null; // a map picked in the island view (its region, its level, placing it)
    this.press = null; // a press on a map: a drag to move it (island) or, with Shift, a door to another map
    this.stage = {
      owner: this,
      zoomMax: 4,
      draw: (S, ctx) => this.draw(S, ctx),
      bounds: () => (this.view === 'island' ? { x: -540, y: -290, w: 1080, h: 580 } : { x: -620, y: -420, w: 1240, h: 840 }),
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
  // Where a map's dot is in the view shown.
  posOf(id) {
    if (this.view === 'island') {
      const c = cellOf(MAPS[id]);
      return c ? { x: IX(c.x), y: IY(c.y) } : null;
    }
    return this.layout?.pos.get(id) ?? null;
  },
  // The island view: every cell of the grid, a region's tiles in its colour, each place's stop and name; a press on a
  // stop drags it to another cell (saved in that map's layout); Shift-drag from one place to another joins them.
  drawIsland(S, ctx) {
    const px = ctx.px;
    const taken = new Map();
    for (const id of Object.keys(MAPS)) {
      const c = cellOf(MAPS[id]);
      if (c && isPlace(MAPS[id])) taken.set(`${c.x},${c.y}`, id);
    }
    ctx.fillStyle = '#bfe6f2';
    ctx.beginPath();
    ctx.roundRect(IX(0), IY(0), 500 * IK, 260 * IK, 40);
    ctx.fill();
    for (const r of ROW_NAMES) {
      for (const cx of COL) {
        const id = taken.get(`${cx},${ROW[r]}`);
        const reg = id ? regionOf(MAPS[id]) : null;
        ctx.fillStyle = reg ? REGION[reg].fill : 'rgba(255,255,255,0.22)';
        ctx.beginPath();
        ctx.roundRect(IX(cx) - CW / 2, IY(ROW[r]) - CH / 2, CW, CH, 10);
        ctx.fill();
        if (this.press?.moved && !this.press.join && !id) {
          ctx.setLineDash([5 * px, 4 * px]);
          ctx.strokeStyle = 'rgba(90,63,122,0.5)';
          ctx.lineWidth = 1.5 * px;
          ctx.stroke();
          ctx.setLineDash([]);
        }
      }
      ctx.font = `800 ${9 * px}px Nunito, sans-serif`;
      ctx.fillStyle = 'rgba(90,63,122,0.6)';
      ctx.fillText(r, IX(0) + 4, IY(ROW[r]) + 3);
    }
    // the doors between places, as roads
    for (const L of this.layout?.links ?? []) {
      const a = this.posOf(L.a);
      const b = this.posOf(L.b);
      if (!a || !b || !isPlace(MAPS[L.a]) || !isPlace(MAPS[L.b])) continue;
      ctx.strokeStyle = L.back ? 'rgba(122,94,150,0.55)' : 'rgba(230,120,40,0.9)';
      ctx.lineWidth = 2 * px;
      // (shaped like the game's roads, ui/worldmap.js: straight along a row; between rows, out sideways to the gap
      // between the two columns, along it, and in sideways, so roads don't cut across places)
      // (the game's own road shape, data/worldgrid.js routePoints, in the island view's scale)
      const pts = routePoints(cellOf(MAPS[L.a]), cellOf(MAPS[L.b])).map((q) => ({ x: IX(q.x), y: IY(q.y) }));
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length - 1; i++) ctx.arcTo(pts[i].x, pts[i].y, pts[i + 1].x, pts[i + 1].y, 14);
      ctx.lineTo(pts.at(-1).x, pts.at(-1).y);
      ctx.stroke();
    }
    for (const [key, id] of taken) {
      const [x, y] = key.split(',').map(Number);
      const m = MAPS[id];
      const on = id === this.picked || id === this.hover || id === S.map.id;
      const at = this.press?.moved && !this.press.join && this.press.id === id ? this.press.at : { x: IX(x), y: IY(y) };
      ctx.fillStyle = '#fffaf2';
      ctx.strokeStyle = '#5a3f7a';
      ctx.lineWidth = (on ? 3 : 1.6) * px;
      ctx.beginPath();
      ctx.arc(at.x, at.y, on ? 8 : 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.font = `800 ${10 * px}px Nunito, sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillStyle = '#4a335f';
      ctx.fillText(m.name ?? id, at.x, at.y + 20);
      const lv = levelRange(m);
      if (lv) {
        ctx.font = `700 ${8 * px}px Nunito, sans-serif`;
        ctx.fillStyle = 'rgba(74,51,95,0.7)';
        ctx.fillText(lv, at.x, at.y + 30);
      }
      ctx.textAlign = 'left';
    }
  },
  // A door being drawn from one map to another (Shift-drag): a line from it to the pointer.
  drawJoin(S, ctx) {
    const pr = this.press;
    if (!pr?.join || !pr.moved) return;
    const a = this.posOf(pr.id);
    ctx.strokeStyle = '#3fae86';
    ctx.lineWidth = 3 * ctx.px;
    ctx.setLineDash([8 * ctx.px, 5 * ctx.px]);
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(pr.at.x, pr.at.y);
    ctx.stroke();
    ctx.setLineDash([]);
  },
  draw(S, ctx) {
    const v = S.viewRect();
    const px = ctx.px;
    ctx.fillStyle = '#1a1424';
    ctx.fillRect(v.x, v.y, v.w, v.h);
    if (!this.layout) return;
    if (this.view === 'island') {
      this.drawIsland(S, ctx);
      this.drawJoin(S, ctx);
      return;
    }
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
    this.drawJoin(S, ctx);
  },
  near(e) {
    let best = null;
    for (const id of Object.keys(MAPS)) {
      if (this.view === 'island' && !isPlace(MAPS[id])) continue;
      const p = this.posOf(id);
      if (!p) continue;
      const d = Math.hypot(p.x - e.x, p.y - e.y);
      if (d < (this.view === 'island' ? 16 : 10) && (!best || d < best.d)) best = { id, d };
    }
    return best?.id ?? null;
  },
  // The island cell under a point, if any: { col, row }.
  cellAt(e) {
    const col = COL.findIndex((x) => Math.abs(IX(x) - e.x) < CW / 2);
    const row = ROW_NAMES.find((r) => Math.abs(IY(ROW[r]) - e.y) < CH / 2);
    return col >= 0 && row ? { col, row } : null;
  },
  layoutTool(S) {
    return S.plugins.find((p) => p.id === 'layout');
  },
  // A map moved to a cell of the island (or put on it): its layout's `world`, saved at once.
  async place(S, id, at) {
    const m = MAPS[id];
    const busy = Object.keys(MAPS).find((k) => k !== id && isPlace(MAPS[k]) && cellOf(MAPS[k])?.x === COL[at.col] && cellOf(MAPS[k])?.y === ROW[at.row]);
    if (busy) return S.log(`That spot on the island is ${MAPS[busy].name ?? busy}'s. Pick an empty one.`, 'warn');
    const L = this.layoutTool(S);
    L.edit(S, `${m.name ?? id} on the island`, (map) => (map.world = { col: at.col, row: at.row }), { map: m });
    await L.save(S, m);
    this.picked = id;
    S.redraw();
    S.refreshPanel();
  },
  async setRegion(S, id, region) {
    const m = MAPS[id];
    const L = this.layoutTool(S);
    L.edit(S, `${m.name ?? id} in ${REGION_NAMES[region] ?? region}`, (map) => (region ? (map.region = region) : delete map.region), { map: m });
    await L.save(S, m);
    S.redraw();
    S.refreshPanel();
  },
  // Two maps joined by a door each way: on `a` a door on the side facing `b`, on `b` one facing back, each coming
  // out at the other (toPortal), at ground level a little in from the edge. Doors already there are kept; only
  // what's missing is added. Saved in both maps' layouts; its art (an arch, a gate) is the map's to dress.
  async join(S, a, b) {
    if (a === b) return;
    const A = MAPS[a];
    const B = MAPS[b];
    const pa = this.posOf(a);
    const pb = this.posOf(b);
    const east = pb.x > pa.x || (pb.x === pa.x && pb.y >= pa.y);
    const free = (m, side) => {
      let id = side;
      for (let n = 2; (m.portals ?? []).some((p) => p.id === id); n++) id = `${side}${n}`;
      return id;
    };
    const ab = (A.portals ?? []).find((p) => p.to === b);
    const ba = (B.portals ?? []).find((p) => p.to === a);
    if (ab && ba) return S.log(`${A.name ?? a} and ${B.name ?? b} are already joined both ways.`, 'warn');
    const idA = ab?.id ?? free(A, east ? 'east' : 'west');
    const idB = ba?.id ?? free(B, east ? 'west' : 'east');
    const door = (m, id, to, toPortal, right) => ({ id, x: right ? m.width - 40 : 40, y: m.groundY, to, toPortal });
    const L = this.layoutTool(S);
    if (!ab) L.edit(S, `A door from ${A.name ?? a} to ${B.name ?? b}`, (map) => (map.portals ??= []).push(door(map, idA, b, idB, east)), { map: A, spawns: true });
    if (!ba) L.edit(S, `A door from ${B.name ?? b} to ${A.name ?? a}`, (map) => (map.portals ??= []).push(door(map, idB, a, idA, !east)), { map: B, spawns: true });
    if (!ab) await L.save(S, A);
    if (!ba) await L.save(S, B);
    this.build();
    S.log(`Joined ${A.name ?? a} and ${B.name ?? b}: a door on ${A.name ?? a}'s ${east ? 'right' : 'left'} edge and one back on ${B.name ?? b}'s ${east ? 'left' : 'right'}. Open each map's Layout to move them where they belong and dress them.`, 'ok');
    S.redraw();
    S.refreshPanel();
  },
  onPointer(S, e) {
    if (S.mode !== 'edit') return false;
    if (e.type === 'move' && !this.press) {
      const id = this.near(e);
      if (id !== this.hover) {
        this.hover = id;
        S.redraw();
      }
      return true;
    }
    if (e.type === 'down' && e.button === 0) {
      const id = this.near(e);
      if (id) this.press = { id, join: e.shift, start: { x: e.x, y: e.y }, at: { x: e.x, y: e.y }, moved: false };
      else if (this.view === 'island' && this.picked && !cellOf(MAPS[this.picked])) {
        const at = this.cellAt(e);
        if (at) this.place(S, this.picked, at);
      }
      return true;
    }
    if (e.type === 'move' && this.press) {
      const pr = this.press;
      pr.at = { x: e.x, y: e.y };
      if (Math.hypot(e.x - pr.start.x, e.y - pr.start.y) > 6) pr.moved = true;
      // (a drag in the doors view only joins: there the dots sit where the springs put them)
      if (pr.moved && this.view !== 'island' && !pr.join) pr.join = true;
      S.redraw();
      return true;
    }
    if (e.type === 'up' && this.press) {
      const pr = this.press;
      this.press = null;
      if (!pr.moved) {
        if (this.view === 'island') {
          this.picked = pr.id;
          S.refreshPanel();
        } else {
          S.openPanel('world');
          S.goTo(pr.id);
        }
      } else if (pr.join) {
        const to = this.near(e);
        if (to && to !== pr.id) this.join(S, pr.id, to);
      } else {
        const at = this.cellAt(e);
        if (at) this.place(S, pr.id, at);
      }
      S.redraw();
      return true;
    }
    return false;
  },
  panel(S, el) {
    if (!this.layout) this.build();
    const { ids, links, problems } = this.layout;
    const tab = (v, label) => button(label, () => {
      this.view = v;
      S.fit();
      S.redraw();
      S.refreshPanel();
    }, { kind: this.view === v ? 'primary' : '' });
    el.append(section('World maker', [
      h('div', { class: 'buttons' }, tab('island', '🏝 The island'), tab('doors', '🚪 Every door')),
      note(this.view === 'island'
        ? 'The world map as the game shows it. Drag a place to an empty spot to move it. Shift-drag from one place to another to join them with a door each way. Click a place to pick it: its region and level.'
        : 'Every map and every door. Drag from one map to another to join them with a door each way. Click a map to open it.'),
    ], { id: 'atlas-maker' }));
    if (this.view === 'island') el.append(this.islandSection(S));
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
  // The picked place (its region, its levels, open it) and the places not on the island yet.
  islandSection(S) {
    const kids = [];
    const m = this.picked && MAPS[this.picked];
    if (m) {
      const reg = h('select', {}, h('option', { value: '' }, '(none)'), ...Object.keys(REGION).map((k) => h('option', { value: k, selected: regionOf(m) === k }, REGION_NAMES[k] ?? k)));
      reg.addEventListener('change', () => this.setRegion(S, m.id, reg.value));
      const doors = (m.portals ?? []).filter((p) => p.to && MAPS[p.to]).map((p) => MAPS[p.to].name ?? p.to);
      kids.push(
        facts([['Place', m.name ?? m.id], ['Monsters', levelRange(m) ?? 'none'], ['Doors to', doors.join(', ') || 'nowhere yet']]),
        h('div', { class: 'thenrow' }, h('span', {}, 'Region '), reg),
        cellOf(m) ? note('Drag it to move it on the island.') : note('Not on the island yet: click an empty spot to put it there.', 'warn'),
        h('div', { class: 'buttons' }, button('Open this map', () => (S.openPanel('world'), S.goTo(m.id)))),
      );
    } else kids.push(note('Click a place to pick it.'));
    const waiting = Object.values(MAPS).filter((x) => isPlace(x) && !cellOf(x) && !x.isTown && (x.portals ?? []).some((p) => p.to));
    if (waiting.length) {
      kids.push(h('div', { class: 'sub' }, 'Not on the island yet'));
      kids.push(h('div', { class: 'chips' }, waiting.slice(0, 40).map((x) => h('span', { class: 'chip', style: { cursor: 'pointer' }, onClick: () => {
        this.picked = x.id;
        S.refreshPanel();
      } }, x.name ?? x.id))));
    }
    return section(m ? m.name ?? m.id : 'A place', kids, { id: 'atlas-place' });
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
