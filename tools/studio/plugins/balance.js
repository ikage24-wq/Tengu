// Balance (docs/studio.md, "Generators"; core/balance.js): the monsters' numbers by level drawn as curves with the
// ones off them; money an hour on every hunting map on the money scale; where the levelling pace jumps. It reports
// and never changes a number: any change comes to you first. Today's four jobs are played here too, at one level
// (tools/jobbalance.mjs does every level from the command line; the full levelling pace: tools/playthrough.mjs).
import { statCurves, moneyPerHour, levelPace, proposeFix, moneyBreakdown, STATS } from '../core/balance.js';
import { section, slider, note, button, buttons, h } from '../core/ui.js';
import { MOBS } from '../../../src/data/mobs.js';
import { simGacha, gachaMachines } from '../core/gacha.js';
import { walkChains } from '../core/routes.js';
import { MAPS } from '../../../src/data/maps.js';
import { NPCS } from '../../../src/data/npcs.js';
import { JOBS } from '../../../src/data/jobs.js';
import { TODAY, OFF, jobRow, finishTable } from '../../jobbalance.mjs';

const fmt = (v) => (v >= 10000 ? `${Math.round(v / 1000)}k` : v >= 1000 ? `${(v / 1000).toFixed(1)}k` : String(Math.round(v)));

// A small chart: points by level (log scale up), the usual value at each level as a line, the odd ones ringed.
function chart(points, curve, off, { W = 300, H = 120, label = '' } = {}) {
  const c = h('canvas', { width: W * 2, height: H * 2, class: 'timeline', style: { width: `${W}px`, height: `${H}px` } });
  const g = c.getContext('2d');
  g.setTransform(2, 0, 0, 2, 0, 0);
  g.fillStyle = '#1a1424';
  g.fillRect(0, 0, W, H);
  const P = points.filter((p) => p.v > 0);
  if (!P.length) return c;
  const L0 = Math.min(...P.map((p) => p.l));
  const L1 = Math.max(...P.map((p) => p.l), L0 + 1);
  const v0 = Math.log(Math.min(...P.map((p) => p.v)));
  const v1 = Math.log(Math.max(...P.map((p) => p.v)));
  const x = (l) => 22 + ((l - L0) / (L1 - L0)) * (W - 30);
  const y = (v) => H - 14 - ((Math.log(Math.max(1e-6, v)) - v0) / Math.max(1e-6, v1 - v0)) * (H - 26);
  g.strokeStyle = 'rgba(255,255,255,0.08)';
  for (let l = Math.ceil(L0 / 10) * 10; l <= L1; l += 10) {
    g.beginPath();
    g.moveTo(x(l), 8);
    g.lineTo(x(l), H - 12);
    g.stroke();
    g.fillStyle = '#8a7ea0';
    g.font = '700 8px Nunito, sans-serif';
    g.fillText(`Lv ${l}`, x(l) - 8, H - 3);
  }
  g.strokeStyle = '#ffd66b';
  g.lineWidth = 1.5;
  g.beginPath();
  for (let l = L0; l <= L1; l += 0.5) {
    const v = curve(l);
    if (v > 0) g.lineTo(x(l), y(v));
  }
  g.stroke();
  const odd = new Set(off.map((o) => o.id));
  for (const p of P) {
    g.fillStyle = odd.has(p.id) ? '#ff7d8d' : '#9fd8ff';
    g.beginPath();
    g.arc(x(p.l), y(p.v), odd.has(p.id) ? 3 : 2, 0, Math.PI * 2);
    g.fill();
  }
  g.fillStyle = '#e8ddf6';
  g.font = '800 10px Nunito, sans-serif';
  g.fillText(label, 6, 12);
  return c;
}

export default {
  id: 'balance',
  name: 'Balance',
  icon: '⚖',
  group: 'check',
  order: 18,
  hint: "monsters' numbers by level, money an hour on every map, where the levelling pace jumps: reported, never changed",
  init() {
    this.kpm = 4;
    this.perDay = 1.5;
    this.jobLevel = 30;
    this.jobs = null;
    this.jobsBusy = null;
  },
  // Today's four jobs played at one level, one job a moment so the page keeps drawing (about a second each).
  async measureJobs(S) {
    if (this.jobsBusy) return;
    const level = this.jobLevel;
    const rows = [];
    for (const j of TODAY) {
      this.jobsBusy = `Playing the ${JOBS[j].name}…`;
      if (S.open === this.id) S.refreshPanel();
      await new Promise((r) => setTimeout(r, 30));
      rows.push(jobRow(j, level));
    }
    this.jobs = finishTable(rows, level);
    this.jobsBusy = null;
    if (S.open === this.id) S.refreshPanel();
  },
  // A proposal taken: the change made through the Data tool (undoable; saved only with its save).
  useFix(S, o, fix) {
    const D = S.plugins.find((p) => p.id === 'data');
    if (!D) return;
    D.tab = 'mobs';
    D.set(S, o.id, fix.path, fix.value);
    S.log(`${o.name}: ${fix.say} set to ${Array.isArray(fix.value) && typeof fix.value[0] !== 'object' ? fix.value.join(' to ') : fix.path === 'drops' ? 'the new chance' : fix.value}. Save the monster changes to keep it (one undo takes it back).`, 'ok');
    S.refreshPanel();
  },
  panel(S, el) {
    const T = this.jobs;
    const share = (by) => h('span', { class: 'dim', style: { flex: '0 0 44px', textAlign: 'right' } }, `${Math.round(by * 100)}%`);
    // (red: a damage job more than a quarter off the others, or a tank out-damaging them; a tank below them is as meant)
    const jbar = (by, tank) => h('div', { class: 'fbar', style: { maxWidth: '90px' } }, h('i', { style: { width: `${Math.min(100, Math.round(by * 50))}%`, background: (tank ? by > 1 : Math.abs(by - 1) > OFF) ? '#ffb4a8' : tank ? '#b9a7f0' : '#7fd6b4' } }));
    el.append(section("Today's four jobs", [
      note('Each job played in the real game against practice dummies, the better of two ways: one skill leaned on, or every skill pressed as it comes ready. The share is of the damage jobs\' average. Numbers only: nothing is changed.'),
      slider('Level', { min: 5, max: 50, step: 5, get: () => this.jobLevel, set: (v) => (this.jobLevel = v) }),
      buttons(button(this.jobsBusy ?? (T ? 'Play them again' : 'Play the four jobs'), () => this.measureJobs(S), { kind: 'main', title: 'About five seconds' })),
      ...(T ? [
        h('div', { class: 'fkind' }, `Level ${T.level}: damage a second on one target (average ${T.single})`),
        ...T.rows.map((r) => h('div', { class: 'row', title: `Played with: ${r.singleHow}` }, h('span', { class: 'lab' }, r.name), jbar(r.singleBy, r.role === 'tank'), h('span', { style: { flex: '0 0 48px', textAlign: 'right' } }, fmt(r.single)), share(r.singleBy))),
        h('div', { class: 'fkind' }, `On five targets (average ${T.pack})`),
        ...T.rows.map((r) => h('div', { class: 'row', title: `Played with: ${r.packHow}` }, h('span', { class: 'lab' }, r.name), jbar(r.packBy, r.role === 'tank'), h('span', { style: { flex: '0 0 48px', textAlign: 'right' } }, fmt(r.pack)), share(r.packBy))),
        h('div', { class: 'fkind' }, 'Life, and how long a full MP bar lasts'),
        ...T.rows.map((r) => h('div', { class: 'row' }, h('span', { class: 'lab' }, r.name), h('span', { class: 'dim' }, `${r.maxHp} life, ${r.mpLasts == null || r.mpLasts === Infinity ? 'uses no MP' : `MP lasts ${r.mpLasts} s`}${r.heal ? `, heals ${r.heal} a second` : ''}`))),
        ...(T.standsOut.length ? T.standsOut.map((s) => note(`Stands out: ${s}.`, 'warn')) : [note('None of the four stands out at this level.', 'ok')]),
      ] : []),
    ], { id: 'balance-jobs' }));
    const curves = statCurves();
    const D = S.plugins.find((p) => p.id === 'data');
    const unsaved = D?.dirty?.has('mobs');
    el.append(section('Monsters by level', [
      note('Every ordinary monster’s numbers by its level (bosses are their own, and so are the helpers a boss calls up that never strike). The yellow line is what the monsters round each level have; the red ones are far off it (more than 1.6 times, or less than a 1.6th): a mistake, or a monster meant to be special (one living only in a dungeon, a key carrier, is often meant to be tougher). Each comes with a proposed number; take one with a click (undoable, kept only when you save).'),
      unsaved ? buttons(button('Save the monster changes', () => ((D.tab = 'mobs'), D.save(S)), { kind: 'main' })) : null,
      ...Object.entries(STATS).flatMap(([k, label]) => [
        chart(curves[k].points, curves[k].curve, curves[k].off, { label }),
        ...curves[k].off.slice(0, 6).map((o) => {
          const fix = proposeFix(k, o);
          const now = MOBS[o.id];
          const done = fix && JSON.stringify(now?.[fix.path]) === JSON.stringify(fix.value);
          const meant = o.dungeon ? ` It lives only in a dungeon${o.key ? ' and carries a key' : ''}: a tougher one may be meant.` : '';
          return h('div', { class: `finding ${done ? 'ok' : o.dungeon ? 'info' : 'warn'}` }, h('span', { class: 'n' }, o.by > 1 ? '↑' : '↓'), h('div', {}, h('b', {}, o.name), ` (Lv ${o.l}): ${label.toLowerCase()} ${fmt(o.v)}, where its level has about ${fmt(o.want)} (×${o.by}).${meant} `, fix ? (done ? h('span', { class: 'dim' }, 'Proposal taken.') : button(`Use ${fix.path === 'drops' ? 'the proposal' : Array.isArray(fix.value) ? fix.value.join('–') : fix.value}`, () => this.useFix(S, o, fix), { kind: 'tiny', title: `Sets ${fix.say}` })) : null));
        }),
      ]),
    ].filter(Boolean), { id: 'balance-stats' }));
    const money = moneyPerHour({ kpm: this.kpm });
    el.append(section('Money an hour', [
      note('On every hunting map: its monsters’ gold and what their drops sell for, at the kills a minute below. On the money scale, 100 gold is little, 1,000 decent, 100,000 a lot. The red ones are more than twice, or less than half, what the maps round their level give.'),
      slider('Kills a minute', { min: 1, max: 12, step: 0.5, get: () => this.kpm, set: (v) => ((this.kpm = v), S.refreshPanel()), fmt: (v) => String(v) }),
      chart(money.rows.map((r) => ({ id: r.id, l: r.level, v: r.perHour })), money.curve, money.off.map((r) => ({ id: r.id })), { label: 'Gold an hour, by map level' }),
      ...money.rows.flatMap((r) => [
        h('div', { class: `row${r.by > 2 || r.by < 0.5 ? ' warn' : ''}`, style: { cursor: 'pointer' }, title: 'Where its money comes from', onClick: () => ((this.open = this.open === r.id ? null : r.id), S.refreshPanel()) }, h('span', { class: 'lab' }, `${this.open === r.id ? '▾' : '▸'} ${r.name} (Lv ${r.level})`), h('span', { class: r.by > 2 || r.by < 0.5 ? 'note bad' : 'dim' }, `${fmt(r.perHour)} an hour${r.by > 2 || r.by < 0.5 ? ` (×${r.by} the curve)` : ''}`)),
        ...(this.open === r.id ? moneyBreakdown(r.id, { kpm: this.kpm }).slice(0, 6).map((p) => h('div', { class: 'row' }, h('span', { class: 'lab dim' }, `  ${p.what}`), h('span', { class: 'dim' }, `${p.share}%`))) : []),
      ]),
      note('Field bosses are left out: nobody farms them at this pace.'),
    ], { open: false, id: 'balance-money' }));
    const pace = levelPace({ kpm: this.kpm });
    const walls = pace.levels.filter((L) => L.wall);
    el.append(section('Where the levelling pace jumps', [
      note('Hours for each level hunting the best map for it, at the kills a minute above: where one level takes more than twice the ones round it, the pace hits a wall. Only the shape: the playthrough tool measures the real pace (about 34 hours to 50 is the aim).'),
      chart(pace.levels.filter((L) => L.hours).map((L) => ({ id: L.level, l: L.level, v: L.hours })), (l) => pace.levels.find((L) => L.level === Math.round(l))?.hours ?? 0, walls.map((L) => ({ id: L.level })), { label: 'Hours a level' }),
      walls.length ? note(`Walls at level ${walls.map((L) => `${L.level} (${L.hours} h)`).join(', ')}.`, 'warn') : note('No walls: every level takes about as long as the ones round it.', 'ok'),
    ], { open: false, id: 'balance-pace' }));
    // the capsule machines
    const days = (n) => (n == null ? '?' : `${Math.ceil(n / this.perDay)} day${Math.ceil(n / this.perDay) === 1 ? '' : 's'}`);
    el.append(section('Capsule machines', [
      note('A thousand players pulling each machine with the game’s own pull (pieces you have are left out, a bundle always in, a shiny 1 in 15), until its set is whole and its album page full. Tickets come from daily quests, bosses and dungeons, so it’s counted in tickets and days.'),
      slider('Tickets a day', { min: 0.25, max: 6, step: 0.25, get: () => this.perDay, set: (v) => ((this.perDay = v), S.refreshPanel()), fmt: (v) => String(v) }),
      buttons(button(this.gacha ? 'Pull them all again' : 'Pull them all', () => ((this.gacha = gachaMachines().map((m) => simGacha(m, { runs: 1000, seed: (this.gachaSeed = (this.gachaSeed ?? 0) + 1) }))), S.refreshPanel()), { kind: 'main' })),
      ...(this.gacha ?? []).map((g) => h('div', { class: 'finding info' }, h('span', { class: 'n' }, String(g.looks)), h('div', {}, h('b', {}, `${g.set}`), ` (${g.name}): the whole set in ${g.toSet.middle} tickets for the middle player (${days(g.toSet.middle)}), nine in ten by ${g.toSet.nineIn10} (${days(g.toSet.nineIn10)}); the star piece by ticket ${g.toStar.middle}; the album page by ${g.toAlbum.middle}; ${g.shiny}% have a shiny by then.`))),
    ].filter(Boolean), { open: Boolean(this.gacha), id: 'balance-gacha' }));
    // quest walking
    const mins = (secs) => (secs >= 90 ? `${Math.round(secs / 60)} min` : `${Math.round(secs)} s`);
    el.append(section('Quest walking', [
      note('Every quest walked as a player would, through the world’s doors (and a big map’s homestone home) at walking pace: from its giver to the nearest place each objective can be done and back to whoever takes it in. Each giver’s chain as a whole, the longest walks first; flagged: a quest that’s over four minutes of walking; a place that can’t be told; and the same far place in quests running that each need a trip of their own (one opening when the last is handed in, within two levels of it; a thing to bring from where the quest before went can be gathered then, if that quest says to keep it).'),
      buttons(button(this.routes ? 'Walk them again' : 'Walk every quest', () => ((this.routes = walkChains()), S.refreshPanel()), { kind: 'main' })),
      ...(this.routes ?? []).flatMap((c) => [
        h('div', { class: `finding ${c.flags.length ? 'warn' : 'info'}`, onClick: () => ((this.openChain = this.openChain === c.giver ? null : c.giver), S.refreshPanel()) }, h('span', { class: 'n' }, String(c.quests.length)), h('div', {}, h('b', {}, NPCS[c.giver]?.name ?? c.giver), ` · ${mins(c.secs)} of walking over ${c.quests.length} quest${c.quests.length === 1 ? '' : 's'}`, ...c.flags.map((f) => h('div', { class: 'note warn' }, f)))),
        ...(this.openChain === c.giver ? c.quests.map((q) => h('div', { class: 'row' }, h('span', { class: 'lab dim' }, `  ${q.name}`), h('span', { class: 'dim' }, `${mins(q.secs)}: ${[...q.stops.map((st) => MAPS[st.map]?.name ?? st.map).filter((n, i, a) => i === 0 || n !== a[i - 1]), q.back ? `back to ${MAPS[q.back]?.name ?? q.back}` : null].filter(Boolean).join(' → ') || 'right here'}`))) : []),
      ]),
    ].filter(Boolean), { open: Boolean(this.routes), id: 'balance-routes' }));
  },
};
