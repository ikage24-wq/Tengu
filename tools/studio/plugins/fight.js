// Boss fights: a boss's rotation as it plays, in its own room, with the group fighting it. Every cast of the phase
// it's in on a timeline (the wait before it, its cast bar), where it is now, the boss's health and the time since
// the fight began, a log of the casts and when they came. Each cast's wait and cast time tuned live (a longer
// read, a quicker follow-up), saved as data (data/fights/<boss>.js) over the rotation's own numbers
// (world/bossfight.js runRotation). What each cast does stays the boss's own code.
import { FIGHT_TUNES } from '../../../src/data/fights/index.js';
import { lit } from '../core/jsfile.js';
import { section, slider, button, buttons, note, facts, h } from '../core/ui.js';
import { tuneRotation, filmFight } from '../core/fightsim.js';
import { telegraphSheet, drawPattern } from '../core/telegraphs.js';

const copy = (v) => structuredClone(v);

export default {
  id: 'fight',
  name: 'Boss fights',
  icon: '⚔',
  group: 'make',
  order: 50,
  hint: "a boss's rotation as it plays: casts on a timeline, phases, a log; each cast's timing tuned live",
  init(S) {
    this.boss = null;
    this.tunes = {};
    this.sel = null;
    this.log = [];
    this.lists = [];
    this.dirty = false;
    globalThis.__tenguFight = {
      tune: (boss, step) => (boss === this.boss ? this.tunes[step.cast] ?? null : null),
      pace: (boss) => (boss === this.boss ? this.tunes._pace ?? null : null),
      seen: (boss, list, st, now) => {
        if (boss !== this.boss) return;
        if (!this.lists.includes(list)) this.lists.push(list);
        if (this.start == null) this.start = now;
        // (a cast just begun: into the log)
        if (st.end != null && st.end !== this.lastEnd) {
          this.lastEnd = st.end;
          const step = list[st.i];
          this.log.unshift({ cast: step?.cast ?? '?', at: now - this.start, dur: st.end - now, phase: this.lists.indexOf(list) + 1 });
          this.log.length = Math.min(this.log.length, 40);
        }
        this.now = { list, i: st.i, end: st.end, wait: st.wait, at: now };
      },
    };
    S.on('map', () => this.reset(S));
    // (the panel kept current while the fight runs)
    setInterval(() => {
      if (S.open === 'fight' && S.sim) S.refreshPanel();
    }, 500);
  },
  reset(S) {
    const w = S.game.world;
    this.boss = (w.mobs ?? []).find((m) => m.def.boss) ?? null;
    this.tunes = copy(FIGHT_TUNES[this.boss?.def?.id] ?? {});
    this.log = [];
    this.lists = [];
    this.start = null;
    this.lastEnd = null;
    this.now = null;
    this.sel = null;
    this.dirty = false;
  },
  onOpen(S) {
    this.reset(S);
  },
  fight(S, on) {
    if (on) {
      S.game.showBosses(true);
      S.game.world.god = true;
    }
    S.sim = on;
    const box = document.getElementById('sim');
    if (box) box.checked = on;
    S.redraw();
    S.refreshPanel();
  },
  tune(S, cast, patch) {
    const before = copy(this.tunes);
    this.tunes[cast] = { ...(this.tunes[cast] ?? {}), ...patch };
    const after = copy(this.tunes);
    const apply = (state) => {
      this.tunes = copy(state);
      this.dirty = true;
      if (S.open === 'fight') S.refreshPanel();
    };
    S.history.record({ label: `Tuned ${cast}`, merge: `tune:${cast}:${Object.keys(patch).join()}`, do: () => apply(after), undo: () => apply(before) });
    this.dirty = true;
  },
  async save(S) {
    const id = this.boss?.def?.id;
    if (!id) return;
    const clean = Object.fromEntries(Object.entries(this.tunes).filter(([k, v]) => v && (v.gap != null || v.dur != null || (k === '_pace' && (v.gapK !== 1 || v.durK !== 1)))));
    const file = `// ${this.boss.def.name ?? id}'s fight tuned in Tengu Studio's fight editor (docs/studio.md, "Boss fights"): each cast's\n// wait (gap) and cast time (dur) over its rotation's own (world/bossfight.js). The studio writes this file.\nexport default {\n${Object.entries(clean).map(([k, v]) => `  ${/^[A-Za-z_$][\w$]*$/.test(k) ? k : JSON.stringify(k)}: ${lit(v)},`).join('\n')}\n};\n`;
    const r = Object.keys(clean).length ? await S.api.save(`src/data/fights/${id}.js`, file) : await S.api.remove(`src/data/fights/${id}.js`);
    if (!r.ok) return S.log(`Couldn't save the tuning: ${r.why}`, 'err');
    if (Object.keys(clean).length) FIGHT_TUNES[id] = clean;
    else delete FIGHT_TUNES[id];
    const list = Object.keys(FIGHT_TUNES).sort();
    const r2 = await S.api.save('src/data/fights/index.js', `// Boss fights tuned in Tengu Studio's fight editor (docs/studio.md, "Boss fights"), by boss id, then by cast name:\n// { gap, dur } (the wait before the cast, its cast time), read by world/bossfight.js runRotation over the\n// rotation's own numbers. What each cast does stays in the code. The studio writes these files (never by hand).\n${list.map((k) => `import ${k} from './${k}.js';`).join('\n')}${list.length ? '\n' : ''}\nexport const FIGHT_TUNES = {${list.length ? ` ${list.join(', ')} ` : ''}};\n`);
    if (!r2.ok) return S.log(`Saved, but not the list of tuned fights: ${r2.why}`, 'err');
    this.dirty = false;
    S.log(`Saved ${this.boss.def.name}'s fight tuning (${Object.keys(clean).length} casts).`, 'ok');
    S.refreshPanel();
  },
  // ---------- the rotation tuner and the telegraph sheets (core/fightsim.js, core/telegraphs.js) ----------
  async tuneNow(S) {
    if (this.tuning) return;
    const room = S.map.id;
    this.tuning = 'Fighting it…';
    S.refreshPanel();
    await new Promise((r) => setTimeout(r, 20));
    const was = S.sim;
    S.sim = false;
    S.recording = true;
    try {
      const res = await tuneRotation(S.game, room, { seeds: [1, 2], each: (i, n) => ((this.tuning = `Pace ${i + 1} of ${n}…`), S.open === 'fight' && S.refreshPanel()) });
      this.tuned = res;
    } finally {
      S.recording = false;
      this.tuning = null;
      S.goTo(room, { keepView: true, keepHistory: true });
      S.sim = was;
    }
    S.refreshPanel();
  },
  // A pace filmed: the fight played through the game's camera at three times speed, an MP4 into the outbox.
  async filmPace(S, p) {
    if (this.filming) return;
    const room = S.map.id;
    this.filming = `Filming “${p.say}”…`;
    S.refreshPanel();
    await new Promise((r) => setTimeout(r, 20));
    const was = S.sim;
    S.sim = false;
    try {
      const res = await filmFight(S, room, { gapK: p.gapK, durK: p.durK, seed: 1, speed: 3 });
      if (res.error) S.log(`Couldn't film it: ${res.error}`, 'err');
      else {
        p.film = res.film;
        S.log(`Filmed “${p.say}”: ${res.secs} s of fight, ${res.won ? 'won' : 'not won'} (three times speed): ${res.film}`, 'ok');
      }
    } finally {
      this.filming = null;
      S.goTo(room, { keepView: true, keepHistory: true });
      S.sim = was;
    }
    S.refreshPanel();
  },
  usePace(S, p) {
    this.tune(S, '_pace', { gapK: p.gapK, durK: p.durK });
    S.log(`The fight's pace: ${p.say} (every wait ×${p.gapK}, every cast bar ×${p.durK}). Save to keep it.`, 'ok');
    S.refreshPanel();
  },
  patternSheet(S) {
    this.patSeed = (this.patSeed ?? 0) + 1;
    const pats = telegraphSheet(this.patSeed, { width: 900, n: 6 });
    // (drawn big for the picture saved, shown smaller here)
    const PW = 420;
    const PH = 190;
    const c = h('canvas', { width: (PW * 2 + 6) * 2, height: (PH * 3 + 12) * 2, class: 'timeline', style: { width: '320px', height: `${Math.round((320 * (PH * 3 + 12)) / (PW * 2 + 6))}px` } });
    const g = c.getContext('2d');
    g.setTransform(2, 0, 0, 2, 0, 0);
    g.fillStyle = '#120c18';
    g.fillRect(0, 0, PW * 2 + 6, PH * 3 + 12);
    pats.forEach((p, i) => drawPattern(g, p, (i % 2) * (PW + 6), Math.floor(i / 2) * (PH + 6), PW, PH));
    this.patterns = { pats, pic: c };
    c.toBlob((b) => b && S.api.out(`studio/fights/patterns-${this.patSeed}.png`, b));
    S.refreshPanel();
  },
  genSections(S, el) {
    const T = this.tuned;
    el.append(section('Tune the pace', [
      note('The fight played out with the game’s own code, the group fighting and you on the autopilot, at seven paces (waits quicker or roomier, cast bars shorter or longer), each twice: how long it lasts, wipes, downs. The aim: one and a half to two minutes.'),
      buttons(button(this.tuning ?? 'Fight it at seven paces', () => this.tuneNow(S), { kind: 'main' })),
      ...(T?.error ? [note(`It couldn’t fight here: ${T.error}`, 'warn')] : []),
      ...(T?.tried ?? []).map((p, i) => h('div', { class: `finding ${i === 0 ? 'ok' : 'info'}` }, h('span', { class: 'n' }, String(i + 1)), h('div', {}, h('b', {}, p.say), ` · ${p.secs} s, won ${p.won} of ${p.of}, ${p.wipes} wipes, ${p.downs} downs `, p.gapK !== 1 || p.durK !== 1 ? button('Use this pace', () => this.usePace(S, p), { kind: 'tiny' }) : null, button(this.filming ? '…' : 'Film it', () => this.filmPace(S, p), { kind: 'tiny', title: 'The fight at this pace through the game’s camera, three times speed (an MP4 into your tv folder)' }), p.film ? h('a', { href: S.api.outUrl(p.film), target: '_blank', style: { marginLeft: '6px' } }, 'watch') : null))),
      this.filming ? note(this.filming) : null,
      this.tunes?._pace ? note(`This fight’s pace now: waits ×${this.tunes._pace.gapK}, cast bars ×${this.tunes._pace.durK}${this.dirty ? ' (not saved)' : ''}.`) : null,
    ].filter(Boolean), { open: Boolean(T), id: 'fight-tune' }));
    el.append(section('Telegraph patterns', [
      note('Ideas for mechanics on a sheet: the game’s own telegraphs (circles, donuts, bands, stacks, spreads, busters, raid-wides) in order across a boss floor, with their times. Saved into your tv folder too.'),
      buttons(button(this.patterns ? 'Another sheet' : 'Draw a sheet', () => this.patternSheet(S), { kind: 'main' })),
      this.patterns ? this.patterns.pic : null,
      ...(this.patterns?.pats ?? []).map((p) => h('p', { class: 'note' }, h('b', {}, p.name), `: ${p.say}.`)),
    ].filter(Boolean), { open: Boolean(this.patterns), id: 'fight-patterns' }));
  },
  panel(S, el) {
    if (!this.boss || !S.game.world.mobs.includes(this.boss)) this.reset(S);
    const b = this.boss;
    if (!b) {
      el.append(section('Boss fights', [note("There's no boss in this room. Open a boss's room (a dungeon's last room) to watch and tune its fight.")]));
      return;
    }
    const since = this.now && this.start != null ? this.now.at - this.start : 0;
    const list = this.now?.list ?? null;
    el.append(
      section(b.def.name ?? 'The boss', [
        facts([
          ['Health', `${Math.max(0, Math.round((b.hp / b.def.hp) * 100))}%`],
          ['Phase', list ? `${this.lists.indexOf(list) + 1} (${list.length} casts)` : 'not started'],
          ['Fighting for', `${since.toFixed(1)} s`],
          ['Tuned', this.dirty ? h('span', { class: 'note warn' }, 'not saved') : Object.keys(this.tunes).length ? 'saved' : 'its own timing'],
        ]),
        buttons(
          button(S.sim ? 'Pause the fight' : 'Run the fight', () => this.fight(S, !S.sim), { kind: 'main' }),
          button('Start the room over', () => (S.goTo(S.map.id, { keepView: true, keepHistory: true }), this.reset(S), S.refreshPanel())),
          button('Save (Ctrl+S)', () => this.save(S)),
        ),
        slider('Speed', { min: 0.25, max: 4, step: 0.25, get: () => S.speed, set: (v) => (S.speed = v), fmt: (v) => `${v}x` }),
        note('The group fights it as in the game (you can\'t be hurt). Its casts appear below as it casts them.'),
      ], { id: 'fight-boss' }),
    );
    if (list) el.append(section('This phase', [this.timeline(S, list), this.selector(S, list)], { id: 'fight-phase' }));
    if (this.sel) {
      const step = list?.find((q) => q.cast === this.sel) ?? this.lists.flat().find((q) => q.cast === this.sel);
      const t = this.tunes[this.sel] ?? {};
      el.append(section(`Cast: ${this.sel}`, [
        step?.sub ? note(`Its callout: ${step.sub}`) : null,
        slider('Wait before it', { min: 0, max: 12, step: 0.1, get: () => t.gap ?? step?.gap ?? 2, set: (v) => this.tune(S, this.sel, { gap: v }), fmt: (v) => `${v.toFixed(1)} s${step && (t.gap == null || t.gap === step.gap) ? ' (its own)' : ''}` }),
        slider('Cast time (the read)', { min: 0.3, max: 10, step: 0.1, get: () => t.dur ?? step?.dur ?? 2, set: (v) => this.tune(S, this.sel, { dur: v }), fmt: (v) => `${v.toFixed(1)} s` }),
        buttons(button('Its own timing', () => {
          const before = copy(this.tunes);
          delete this.tunes[this.sel];
          const after = copy(this.tunes);
          S.history.record({ label: 'Own timing', do: () => ((this.tunes = copy(after)), S.refreshPanel()), undo: () => ((this.tunes = copy(before)), S.refreshPanel()) });
          this.dirty = true;
          S.refreshPanel();
        })),
      ].filter(Boolean), { id: 'fight-cast' }));
    }
    el.append(section('What it cast', this.log.length ? this.log.slice(0, 16).map((L) => h('div', { class: 'row' }, h('span', { class: 'dim' }, `${L.at.toFixed(1)} s`), h('span', { class: 'lab' }, L.cast), h('span', { class: 'dim' }, `phase ${L.phase}, ${L.dur.toFixed(1)} s`))) : [note('Nothing yet: run the fight.')], { open: false, id: 'fight-log' }));
    this.genSections(S, el);
  },
  // The phase's casts end to end: the wait before each (faint), its cast (a bar); where it is now.
  timeline(S, list) {
    const W = 300;
    const H = 46;
    const c = h('canvas', { width: W * 2, height: H * 2, class: 'timeline', style: { width: `${W}px`, height: `${H}px` } });
    const g = c.getContext('2d');
    g.setTransform(2, 0, 0, 2, 0, 0);
    const time = (q) => {
      const t = this.tunes[q.cast] ?? {};
      return { gap: t.gap ?? q.gap ?? 2, dur: t.dur ?? q.dur ?? 2 };
    };
    const total = list.reduce((a, q) => a + time(q).gap + time(q).dur, 0) || 1;
    const k = (W - 12) / total;
    g.fillStyle = '#1c1426';
    g.fillRect(0, 0, W, H);
    let x = 6;
    list.forEach((q, i) => {
      const { gap, dur } = time(q);
      x += gap * k;
      g.fillStyle = q.cast === this.sel ? '#ffd98a' : i === this.now?.i ? '#ff9ad5' : '#b8b0f0';
      g.fillRect(x, 12, Math.max(2, dur * k), 20);
      g.fillStyle = '#1c1426';
      g.font = '700 9px Nunito, sans-serif';
      if (dur * k > 26) g.fillText(q.cast.slice(0, Math.floor((dur * k) / 5)), x + 2, 26);
      q._x = [x - gap * k, x + dur * k];
      x += dur * k;
    });
    c.addEventListener('pointerdown', (e) => {
      const r = c.getBoundingClientRect();
      const px = e.clientX - r.left;
      const q = list.find((s) => px >= s._x[0] && px <= s._x[1]);
      if (q) {
        this.sel = q.cast;
        S.refreshPanel();
      }
    });
    return c;
  },
  selector(S, list) {
    return h('div', { class: 'chips' }, list.map((q, i) => h('span', { class: 'chip' + (q.cast === this.sel ? ' on' : ''), title: q.sub ?? '', onClick: () => ((this.sel = q.cast), S.refreshPanel()) }, `${i + 1}. ${q.cast}`)));
  },
  keys: [{ key: 's', ctrl: true, label: "Save the fight's tuning (Boss fights)", run: (S) => S.open === 'fight' && S.plugins.find((p) => p.id === 'fight').save(S) }],
};
