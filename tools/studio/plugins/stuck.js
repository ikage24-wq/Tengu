// Stuck finder (docs/studio.md, "Generators"): wanderers play the map with the game's own physics and keys
// (core/wander.js), each heading for floors it hasn't stood on yet with a player's noise on top, and the map
// shows where they all went (a heat map), where anyone got stuck or was held back, fell out of the world, the
// floors nobody ever got to, and the ones they got to that the checker thinks can't be reached. One map here,
// or every map in a row; the background runner does long runs overnight (runner.cjs stuck all 60).
import { wander, wanderSummary } from '../core/wander.js';
import { MAPS } from '../../../src/data/maps.js';
import { section, button, buttons, note, facts, num, toggle, h } from '../core/ui.js';
import { latestBefore, compareStuck } from '../core/regress.js';

const stamp = () => new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');
const COL = { stuck: '#ff7d8d', held: '#ffc76b', falls: '#c58bff', never: '#ffe36b', extra: '#7fd8ff' };
const bad = (rep) => Boolean(rep && !rep.error && !rep.skipped && (rep.stuck.length || rep.falls.length || rep.never.length));
const odd = (rep) => Boolean(rep && !rep.error && !rep.skipped && (rep.held.length || rep.extra.length));

export default {
  id: 'stuck',
  name: 'Stuck finder',
  icon: '⚑',
  group: 'check',
  order: 15,
  hint: 'wanderers play the map: where anyone gets stuck, falls out, or can never get to',
  init(S) {
    this.reports = {};
    this.world = null;
    this.busy = null;
    this.opts = S.store.get('stuck:opts', { runs: 24, secs: 40, seed: 1 });
    this.heatOn = S.store.get('stuck:heat', true);
  },
  // (after the wanderers: the map as it was, monsters and all)
  restore(S, id) {
    S.recording = false;
    S.goTo(id, { keepView: true, keepHistory: true });
  },
  async run(S) {
    if (this.busy) return;
    const id = S.map.id;
    const { runs, secs, seed } = this.opts;
    this.busy = `Sending out ${runs} wanderers…`;
    S.refreshPanel();
    await new Promise((r) => setTimeout(r, 20));
    S.recording = true;
    let rep;
    try {
      rep = await wander(S.game, id, {
        runs,
        secs,
        seed,
        each: (i) => {
          this.busy = `Wanderer ${i + 1} of ${runs} done…`;
          if (S.open === 'stuck') S.refreshPanel();
        },
      });
    } catch (e) {
      rep = { map: id, error: e.message };
      console.error(e);
    }
    this.restore(S, id);
    this.reports[id] = rep;
    this.busy = null;
    S.log(wanderSummary(rep), bad(rep) ? 'warn' : 'ok');
    S.refreshPanel();
    S.redraw();
    return rep;
  },
  // Every map in a row (`ids`, or all of them but the scene sets), the results kept by map and saved as a report
  // into the outbox (studio/stuck/).
  async runAll(S, { runs = this.opts.runs, secs = this.opts.secs, seed = this.opts.seed, ids = null } = {}) {
    if (this.busy) return null;
    const back = S.map.id;
    const list = ids ?? Object.keys(MAPS).filter((id) => !MAPS[id].set && !id.startsWith('zz_'));
    const out = [];
    const t0 = performance.now();
    S.recording = true;
    for (let i = 0; i < list.length; i++) {
      this.busy = `Map ${i + 1} of ${list.length}: ${MAPS[list[i]].name ?? list[i]}…`;
      if (S.open === 'stuck') S.refreshPanel();
      let rep;
      try {
        rep = await wander(S.game, list[i], { runs, secs, seed });
      } catch (e) {
        rep = { map: list[i], error: e.message };
      }
      this.reports[list[i]] = rep;
      out.push(rep);
    }
    this.restore(S, back);
    const found = out.filter((r) => bad(r) || odd(r) || r.error);
    this.world = { at: new Date().toLocaleString(), runs, secs, maps: out.length, skipped: out.filter((r) => r.skipped).length, minutes: Math.round((performance.now() - t0) / 6000) / 10, found: found.map((r) => r.map) };
    // the report: every map's findings (no heat: that stays in the studio), and a page to read
    const name = `studio/stuck/world-${stamp()}`;
    const slim = out.map(({ heat, ...r }) => r);
    // (set against the run before: only what's new raises an alarm)
    const prev = await latestBefore(S, 'studio/stuck', 'world');
    this.since = prev ? { file: prev.file, ...compareStuck(prev.data, { reports: slim }) } : null;
    await S.api.out(`${name}.json`, new Blob([JSON.stringify({ ...this.world, reports: slim }, null, 1)], { type: 'application/json' }));
    const lines = [`# Stuck finder: every map (${this.world.at})`, '', `${runs} wanderers a map, ${secs} s each; ${out.length} maps in ${this.world.minutes} min (${this.world.skipped} skipped: race courses and maps only the game's own flow opens).`, ''];
    if (!found.length) lines.push('Nobody got stuck, fell out, or failed to get anywhere the checker says they can.');
    for (const r of found) lines.push(`- ${wanderSummary(r).replace(/^[^:]+:/, `**${MAPS[r.map]?.name ?? r.map}** (${r.map}):`)}`);
    await S.api.out(`${name}.md`, new Blob([lines.join('\n')], { type: 'text/markdown' }));
    this.busy = null;
    S.log(`Wandered every map: ${found.length ? `${found.length} with something to look at` : 'nothing found'}${this.since ? `; since the last run ${this.since.appeared.length} new, ${this.since.gone.length} gone` : ''} (report: ${name}.md).`, found.length || this.since?.appeared.length ? 'warn' : 'ok');
    S.refreshPanel();
    S.redraw();
    return { ...this.world, reports: slim, since: this.since };
  },
  overlay(S, g) {
    const rep = this.reports[S.map.id];
    if (S.open !== 'stuck' || !rep || rep.error || rep.skipped) return;
    const px = g.px;
    if (this.heatOn && rep.heat) {
      const { cell, cw, max, cells } = rep.heat;
      for (const [i, n] of cells) {
        const k = Math.sqrt(n / max);
        g.fillStyle = `rgba(${Math.round(90 + 165 * k)},${Math.round(200 + 30 * k)},${Math.round(255 - 150 * k)},${(0.1 + 0.4 * k).toFixed(3)})`;
        g.fillRect((i % cw) * cell, Math.floor(i / cw) * cell, cell, cell);
      }
    }
    const line = (f, col, label) => {
      g.save();
      g.strokeStyle = col;
      g.lineWidth = 4 * px;
      g.setLineDash([10 * px, 6 * px]);
      g.beginPath();
      g.moveTo(f.x1, f.y);
      g.lineTo(f.x2, f.y);
      g.stroke();
      g.setLineDash([]);
      g.fillStyle = col;
      g.font = `800 ${11 * px}px Nunito, sans-serif`;
      g.textAlign = 'center';
      g.fillText(label, (f.x1 + f.x2) / 2, f.y - 8 * px);
      g.restore();
    };
    for (const f of rep.never) line(f, COL.never, 'nobody got here');
    for (const f of rep.extra) line(f, COL.extra, 'got here (the checker says they can’t)');
    const ring = (s, col, sign) => {
      g.save();
      g.strokeStyle = col;
      g.lineWidth = 3 * px;
      g.beginPath();
      g.arc(s.x, s.y - 16, 16 * px, 0, Math.PI * 2);
      g.stroke();
      g.fillStyle = col;
      g.font = `900 ${11 * px}px Nunito, sans-serif`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(`${sign}${s.n > 1 ? s.n : ''}`, s.x, s.y - 16);
      g.restore();
    };
    for (const s of rep.stuck) ring(s, COL.stuck, '!');
    for (const s of rep.held) ring(s, COL.held, '~');
    for (const s of rep.falls) ring(s, COL.falls, '↓');
  },
  panel(S, el) {
    const rep = this.reports[S.map.id];
    const o = this.opts;
    const keep = () => S.store.set('stuck:opts', o);
    const go = (x, y) => {
      S.zoomTo(1);
      S.centerOn(x, y);
    };
    el.append(
      section('Wander this map', [
        num('Wanderers', { get: () => o.runs, set: (v) => ((o.runs = Math.max(1, Math.min(400, Math.round(v)))), keep()), min: 1, max: 400 }),
        num('Seconds each', { get: () => o.secs, set: (v) => ((o.secs = Math.max(5, Math.min(600, Math.round(v)))), keep()), min: 5, max: 600 }),
        num('Seed', { get: () => o.seed, set: (v) => ((o.seed = Math.max(1, Math.round(v))), keep()), min: 1 }),
        buttons(button(this.busy ?? `Send ${o.runs} wanderers`, () => this.run(S), { kind: 'main' })),
        toggle('Show where they went', () => this.heatOn, (v) => ((this.heatOn = v), S.store.set('stuck:heat', v), S.redraw())),
        note('They play with the game’s own physics and keys: each heads for floors it hasn’t stood on, with a player’s jumps, pauses and changes of mind. Monsters are taken out and the hero can’t be hurt; in a dungeon room its task counts as done, so the doors it opens are open. The same seed gives the same runs.'),
      ]),
    );
    if (rep && rep.map === S.map.id) {
      if (rep.error || rep.skipped) el.append(section('What they found', [note(rep.error ? `It couldn’t run here: ${rep.error}` : `Skipped: ${rep.skipped}.`, 'warn')]));
      else {
        const item = (kind, text, at) => h('div', { class: `finding ${kind === 'stuck' || kind === 'falls' || kind === 'never' ? 'bad' : 'info'}`, onClick: () => go(at.x, at.y) }, h('span', { class: 'n', style: `background:${COL[kind]}` }, kind === 'stuck' ? '!' : kind === 'held' ? '~' : kind === 'falls' ? '↓' : '—'), h('div', {}, text));
        const rows = [
          ...rep.stuck.map((s) => item('stuck', h('span', {}, h('b', {}, 'Stuck '), `${s.n} time${s.n > 1 ? 's' : ''} here, ${s.how?.rope ? 'on a rope' : s.how?.ground ? 'on a floor' : 'in the air'} (keys: ${s.how?.keys || 'none'}).`), s)),
          ...rep.held.map((s) => item('held', h('span', {}, h('b', {}, 'Held back '), `${s.n} time${s.n > 1 ? 's' : ''}: walking at full speed and getting nowhere (a current, a wind, a door?).`), s)),
          ...rep.falls.map((s) => item('falls', h('span', {}, h('b', {}, 'Fell out '), `of the world ${s.n} time${s.n > 1 ? 's' : ''} from here.`), s)),
          ...rep.never.map((f) => item('never', h('span', {}, h('b', {}, 'Never reached: '), `the floor from ${f.x1} to ${f.x2} at ${f.y} (the checker says it can be).`), { x: (f.x1 + f.x2) / 2, y: f.y })),
          ...rep.extra.map((f) => item('extra', h('span', {}, h('b', {}, 'Reached anyway: '), `the floor from ${f.x1} to ${f.x2} at ${f.y}, which the checker thinks can’t be (the checker is stricter than the jump there).`), { x: (f.x1 + f.x2) / 2, y: f.y })),
        ];
        el.append(
          section('What they found', [
            facts([
              ['Floors stood on', `${rep.floors.stood} of ${rep.floors.reach}`],
              ['Played', `${rep.runs} × ${rep.secs} s (${Math.round((rep.runs * rep.secs) / 60)} min of play in ${(rep.ms / 1000).toFixed(1)} s)`],
              ['Doors walked through', String(rep.doors)],
            ]),
            rows.length ? h('div', {}, rows) : note('Nobody got stuck, fell out, or failed to get anywhere the checker says they can.', 'ok'),
          ]),
        );
      }
    }
    const W = this.world;
    el.append(
      section('Every map', [
        buttons(button(this.busy && this.busy.startsWith('Map') ? this.busy : 'Wander every map', () => this.runAll(S), { whole: true })),
        W
          ? h('div', {}, [
            note(`${W.at}: ${W.maps} maps (${W.skipped} skipped) in ${W.minutes} min. ${W.found.length ? 'Something to look at in:' : 'Nothing found anywhere.'}`, W.found.length ? 'warn' : 'ok'),
            ...W.found.map((id) => h('div', { class: 'finding warn', onClick: () => S.goTo(id) }, h('span', { class: 'n' }, '→'), h('div', {}, wanderSummary(this.reports[id] ?? { map: id, error: 'no report' })))),
          ])
          : note('Runs the wanderers through every map (about half a minute with the numbers above) and saves a report into the outbox. For a long run overnight, in a terminal: npx electron tools/studio/runner.cjs stuck all 100 60'),
        ...(this.since ? [
          note(`Since the last run (${this.since.file.replace(/\.json$/, '')}): ${this.since.appeared.length} new, ${this.since.gone.length} gone.`, this.since.appeared.length ? 'warn' : 'ok'),
          ...this.since.appeared.map((a) => h('div', { class: 'finding bad', onClick: () => S.goTo(a.map) }, h('span', { class: 'n' }, '+'), h('div', {}, h('b', {}, MAPS[a.map]?.name ?? a.map), ` ${a.what}`))),
          ...this.since.gone.map((a) => h('div', { class: 'finding ok', onClick: () => S.goTo(a.map) }, h('span', { class: 'n' }, '−'), h('div', {}, h('b', {}, MAPS[a.map]?.name ?? a.map), ` no longer: ${a.what}`))),
        ] : []),
      ], { open: Boolean(W) }),
    );
  },
};
