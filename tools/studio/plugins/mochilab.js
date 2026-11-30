// Mochi lab (docs/studio.md, "Generators"; core/mochigen.js): the game's own Mochi genes rolled by the hundred and
// bred by the thousand: a garden of eggs drawn as they hatch, how many of each rarity, every coat checked to stand
// out (bright, never murky), the breeding odds (rare, but reachable); and race course drafts with a difficulty
// curve, as a picture and as code for the course (the courses live in the game's code: world/stadium.js); and the
// race balance: races run headless on every course (core/racesim.js), grade against rank, and which stats count.
import { rollStats, coatColours, breedOdds, courseDraft, courseCode, FOCI } from '../core/mochigen.js';
import { raceBalance, RACE_COURSES, STAT_NAMES } from '../core/racesim.js';
import { RACE_STAGES, RACE_RANKS } from '../../../src/data/mochi-race.js';
import { drawMochiAnim } from '../../../src/render/mochi-anim.js';
import { nextFrame } from '../../../src/render/pixel.js';
import { RARITIES } from '../../../src/data/mochi-genes.js';
import { section, slider, button, buttons, note, h } from '../core/ui.js';

const RARE_COL = { common: '#c8c0d8', uncommon: '#9fd88a', rare: '#7fd8ff', epic: '#c58bff', legendary: '#ffd66b', mythic: '#ff9ad5', mutation: '#ff7d8d' };
// (a whole Mochi standing, as the garden draws one: coat and all; radiant shows its path's look)
const drawOne = (ctx, g, x, y, size = 'grown') => {
  nextFrame();
  try {
    const genes = g.coat === 'radiant' ? { ...g, stage: g.stage === 'egg' || !g.stage ? 'amamochi' : g.stage, path: g.path ?? 'angel' } : g;
    drawMochiAnim(ctx, { genes, size, speed: 0, easy: true }, x, y, 1.2);
  } catch {
    // (one that can't be drawn here)
  }
};

export default {
  id: 'mochilab',
  name: 'Mochi lab',
  icon: '❀',
  group: 'make',
  order: 60,
  hint: 'hundreds of Mochi from their genes, rarities, coats checked, breeding odds; race course drafts; race balance',
  init() {
    this.seed = 1;
    this.course = { focus: 'mixed', hard: 0.5, length: 2000, seed: 1 };
    this.raceOn = 'sprint';
    this.races = {};
  },
  // The race balance of one course, or every course (`'all'`).
  async raceIt(S, which) {
    if (this.racing) return;
    const list = which === 'all' ? RACE_COURSES : [which];
    this.racing = true;
    S.refreshPanel();
    try {
      for (const st of list) {
        const name = RACE_STAGES[st].name;
        S.status(`Racing ${name}…`);
        this.races[st] = await raceBalance(st, { races: 8, each: (n) => n % 40 === 0 && S.status(`Racing ${name}: ${n} races run…`) });
        S.refreshPanel();
      }
      const flags = list.flatMap((st) => this.flagsOf(this.races[st]));
      S.log(`Raced ${list.length === 1 ? RACE_STAGES[list[0]].name : `every course`}: ${flags.length ? `${flags.length} thing${flags.length === 1 ? '' : 's'} to look at` : 'the grades come home in order and the right stats count'}.`, flags.length ? 'warn' : 'ok');
    } catch (e) {
      S.log(`The races broke: ${e.message}`, 'err');
      console.error(e);
    }
    this.racing = false;
    S.status(`${S.map.name ?? S.map.id}`);
    S.refreshPanel();
  },
  flagsOf(r) {
    return r ? [...Object.values(r.ladder).flatMap((L) => L.flags), ...r.focus.flags] : [];
  },
  raceRows(r) {
    const flags = this.flagsOf(r);
    const pc = (v) => `${Math.round(v * 100)}%`;
    const word = { bottom: 'bottom', middle: 'middle', top: 'top', above: 'past the top' };
    return [
      h('div', { class: `finding ${flags.length ? 'warn' : 'ok'}` }, h('span', { class: 'n' }, flags.length ? '!' : '✓'), h('div', {}, h('b', {}, r.name), ` · ${r.races} races in ${r.secs} s.${flags.length ? '' : ' The grades come home in order, and the stats it’s about count most.'}`, ...flags.map((f) => h('div', { class: 'note warn' }, f)))),
      ...Object.entries(r.ladder).map(([rank, L]) => h('div', { class: 'row', title: L.rows.map((x) => `${x.name} (every stat ${x.points}): wins ${pc(x.wins)}, top three ${pc(x.top3)}, place ${x.place} on average`).join('\n') }, h('span', { class: 'lab' }, `${RACE_RANKS[rank].name} wins`), h('span', { class: 'dim' }, L.rows.map((x) => `${word[x.grade]} ${pc(x.wins)}`).join(' · ')))),
      h('div', { class: 'row', title: r.focus.levels.map((L) => `at ${L.points} points (home in ${L.base} s): ${Object.entries(L.gains).filter(([, v]) => v > 0.4).map(([k, v]) => `${STAT_NAMES[k]} ${v}%`).join(', ') || 'nothing'}`).join('\n') }, h('span', { class: 'lab' }, `${r.focus.extra} more in`), h('span', { class: 'dim' }, r.focus.gains.filter((g) => g.share > 0.4).map((g) => `${STAT_NAMES[g.stat]} ${g.share}% sooner`).join(' · ') || 'nothing helps')),
    ];
  },
  garden() {
    const st = rollStats(3000, this.seed * 100000);
    const cols = 8;
    const c = h('canvas', { width: 960, height: 760, class: 'timeline', style: { width: '320px', height: '253px' } });
    const g = c.getContext('2d');
    g.fillStyle = '#e2f2d4';
    g.fillRect(0, 0, c.width, c.height);
    g.fillStyle = '#cfe8bc';
    for (let r = 0; r < 5; r++) g.fillRect(0, 140 + r * 150, c.width, 4);
    st.samples.slice(0, 40).forEach((gn, i) => {
      g.save();
      g.translate(62 + (i % cols) * 116, 140 + Math.floor(i / cols) * 150);
      g.scale(2, 2);
      drawOne(g, gn, 0, 0);
      g.restore();
    });
    this.rolled = { st, pic: c };
  },
  drawCourse(d) {
    const W = 320;
    const H = 120;
    const c = h('canvas', { width: W * 2, height: H * 2, class: 'timeline', style: { width: `${W}px`, height: `${H}px` } });
    const g = c.getContext('2d');
    const k = W / d.width;
    g.setTransform(2 * k, 0, 0, 2 * k, 0, 0);
    g.fillStyle = '#cfe8f6';
    g.fillRect(0, 0, d.width, 700);
    g.fillStyle = '#9fd88a';
    g.beginPath();
    g.moveTo(0, 700);
    for (const [x, y] of d.terrain) g.lineTo(x, y);
    g.lineTo(d.width, 700);
    g.fill();
    g.fillStyle = 'rgba(94,150,198,0.75)';
    for (const [x0, x1, y] of d.water) g.fillRect(x0, y, x1 - x0, 80);
    g.fillStyle = 'rgba(255,255,255,0.8)';
    for (const [x0, x1] of d.slow) g.fillRect(x0, 560, x1 - x0, 24);
    g.strokeStyle = '#3a2c4c';
    g.lineWidth = 4 / k / 2;
    g.beginPath();
    d.terrain.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.stroke();
    g.fillStyle = '#ff7d8d';
    g.fillRect(d.start - 4, 0, 8 / k / 2, 700);
    g.fillStyle = '#ffd66b';
    g.fillRect(d.finish - 4, 0, 8 / k / 2, 700);
    return c;
  },
  panel(S, el) {
    // a garden of eggs
    const R = this.rolled;
    el.append(section('A garden of eggs', [
      note('Mochi hatched from their genes as the game hatches them (the same rolls), sixty drawn; three thousand counted by how rare they come out.'),
      buttons(button(R ? 'Another garden' : 'Hatch a garden', () => ((this.seed += R ? 1 : 0), this.garden(), S.refreshPanel()), { kind: 'main' })),
      R ? R.pic : null,
      ...(R ? RARITIES.map((r) => h('div', { class: 'row' }, h('span', { class: 'lab', style: { color: RARE_COL[r] } }, r), h('span', { class: 'dim' }, `${R.st.byRarity[r] ?? 0} of ${R.st.n} (${(((R.st.byRarity[r] ?? 0) / R.st.n) * 100).toFixed(1)}%)`))) : []),
    ].filter(Boolean), { open: Boolean(R), id: 'mochi-garden' }));
    // coats
    el.append(section('Coats', [
      note('Every coat drawn on a Mochi beside the same Mochi without it: how bright, how strong its colours, how far it stands from plain. A rare must stand out and never look duller (the dark Mutations are dark on purpose).'),
      buttons(button(this.coats ? 'Check again' : 'Check the coats', () => ((this.coats = coatColours(drawOne)), S.refreshPanel()), { kind: 'main' })),
      ...(this.coats ?? []).map((c) => h('div', { class: `finding ${c.dull ? 'warn' : 'info'}` }, h('span', { class: 'n', style: { background: RARE_COL[c.tier] } }, c.dull ? '!' : '·'), h('div', {}, h('b', {}, c.coat), ` (${c.tier}, 1 in ${Math.round(1 / c.odds).toLocaleString()}): bright ${c.bright}, strength ${c.strength}, ${c.apart} from plain${c.dull ? ': close to plain at a glance (worth a look: its look may be all in small glints or movement)' : c.dark ? ' (dark on purpose)' : ''}.`))),
    ], { open: Boolean(this.coats), id: 'mochi-coats' }));
    // breeding
    el.append(section('Breeding odds', [
      note('Thousands of eggs bred from a parent with each tier’s coat (and from two): how often a baby has it, and how many eggs a player waits for one, against finding one wild. Rare, but reachable.'),
      buttons(button(this.odds ? 'Breed again' : 'Breed them', () => ((this.odds = breedOdds(2000, this.seed)), S.refreshPanel()), { kind: 'main' })),
      ...(this.odds ?? []).map((o) => h('div', { class: 'row' }, h('span', { class: 'lab', style: { color: RARE_COL[o.tier] } }, o.tier), h('span', { class: 'dim' }, `wild 1 in ${o.waitWild.toLocaleString()} · one parent 1 in ${o.waitOne ?? '∞'} · both 1 in ${o.waitTwo ?? '∞'}`))),
    ], { open: Boolean(this.odds), id: 'mochi-breed' }));
    // race courses
    const C = this.course;
    const draft = () => {
      this.drafted = courseDraft({ focus: C.focus, hard: C.hard, length: C.length }, C.seed);
      S.refreshPanel();
    };
    const code = this.drafted ? h('textarea', { class: 'mono', rows: 6, style: { width: '100%' }, readonly: true }, courseCode(this.drafted)) : null;
    el.append(section('Race course drafts', [
      note('A course’s ground, climbing walls, water, glide drops and legs, with a difficulty curve: an easy start, a rise, a breather, the hardest, the run in. Within the course rules (walls a climb’s step, glides only off a height, the finish on the flat). Its art, sky and pieces are the course’s own to draw.'),
      h('div', { class: 'chips' }, Object.entries(FOCI).map(([k, v]) => h('span', { class: `chip${C.focus === k ? ' on' : ''}`, onClick: () => ((C.focus = k), S.refreshPanel()) }, v))),
      slider('How hard', { min: 0, max: 1, step: 0.05, get: () => C.hard, set: (v) => (C.hard = v), fmt: (v) => (v < 0.34 ? 'beginner' : v < 0.67 ? 'expert' : 'master') }),
      slider('Length', { min: 1200, max: 2800, step: 100, get: () => C.length, set: (v) => (C.length = v), fmt: (v) => `${v}` }),
      buttons(button('Draft a course', () => ((C.seed = 1), draft()), { kind: 'main' }), this.drafted ? button('Another', () => ((C.seed += 1), draft())) : null),
      this.drafted ? this.drawCourse(this.drafted) : null,
      this.drafted ? note(this.drafted.legs.map((l) => (l.kind === 'climb' ? `climb ${l.from - l.to}` : l.kind === 'swim' ? 'swim' : l.kind === 'glide' ? 'glide' : 'run')).join(' → ')) : null,
      code,
      code ? buttons(button('Copy the code', () => (navigator.clipboard?.writeText(code.value), S.log('Copied the course’s ground and race.', 'ok')), { kind: 'tiny' })) : null,
    ].filter(Boolean), { open: Boolean(this.drafted), id: 'mochi-course' }));
    // race balance
    const RB = this.races;
    const shown = this.raceOn === 'all' ? RACE_COURSES.filter((st) => RB[st]) : RB[this.raceOn] ? [this.raceOn] : [];
    el.append(section('Race balance', [
      note('Races run with the game’s own race (the real courses, each rank’s real rivals hour by hour, their trainers cheering), a Mochi with every stat at one grade in lane one and its trainer cheering on the beat: does one at the top of a rank’s rival range win it, one at the bottom lose, do the grades come home in order? Then which stats count on the course: the same Mochi with 500 more points in one stat (at 250, 800 and 1,600 points), how much sooner it’s home. Eight races each; a few seconds a course.'),
      h('div', { class: 'chips' }, [...RACE_COURSES.map((k) => h('span', { class: `chip${this.raceOn === k ? ' on' : ''}`, onClick: () => ((this.raceOn = k), S.refreshPanel()) }, RACE_STAGES[k].tab ?? k)), h('span', { class: `chip${this.raceOn === 'all' ? ' on' : ''}`, onClick: () => ((this.raceOn = 'all'), S.refreshPanel()) }, 'Every course')]),
      buttons(button(this.racing ? 'Racing…' : this.raceOn === 'all' ? 'Race every course' : RB[this.raceOn] ? 'Race it again' : 'Race it', () => this.raceIt(S, this.raceOn), { kind: 'main' })),
      ...shown.flatMap((st) => this.raceRows(RB[st])),
    ].filter(Boolean), { open: Boolean(shown.length), id: 'mochi-races' }));
  },
};
