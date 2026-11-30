// Audit: the whole game checked at once. Every map against the layout checks (reach, safe arrival, ropes, doors,
// spots, floors) and every dressed room against its dressing's checks, in a moment; the dressed rooms' pixel checks
// (light, walls, the fight floor) on request; the worst first, a click to open one; a report into the outbox. The
// background runner (tools/studio/runner.cjs audit) runs the same with no browser pane.
import { MAPS } from '../../../src/data/maps.js';
import { ROOMS } from '../../../src/data/rooms/index.js';
import { navOf } from '../../../src/world/nav.js';
import { CHECKS, runChecks } from '../core/checks.js';
import { layoutFindings } from '../core/layoutchecks.js';
import { section, button, buttons, note, facts, h } from '../core/ui.js';
import { latestBefore, compareAudit } from '../core/regress.js';

const stamp = () => new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-');
const LAYOUT_IDS = new Set(['reach', 'safe-arrival', 'ropes-hang', 'doors-lead', 'spots-room', 'stands', 'platforms-fit']);

export default {
  id: 'audit',
  name: 'Audit',
  icon: '☰',
  group: 'check',
  order: 20,
  hint: 'the whole game checked at once: every map and room, the worst first, a report',
  init() {
    this.rows = null;
    this.pixels = null;
  },
  // Every map's data checks: [{ id, name, bad, warn, top }] (worst first).
  checkAll() {
    const rows = [];
    for (const [id, map] of Object.entries(MAPS)) {
      const found = layoutFindings(map);
      const sheet = ROOMS[id];
      if (sheet) {
        let surfaces = [];
        try {
          surfaces = navOf(map).surfaces;
        } catch {
          // (a map with no floors to stand on)
        }
        for (const c of CHECKS) if (c.kind === 'data' && !LAYOUT_IDS.has(c.id)) for (const f of c.run({ map, sheet, surfaces })) found.push({ check: c.id, name: c.name, ...f });
      }
      const loud = found.filter((f) => f.sev !== 'info');
      rows.push({ id, name: map.name ?? id, bad: loud.filter((f) => f.sev === 'bad').length, warn: loud.filter((f) => f.sev === 'warn').length, top: loud[0]?.msg ?? '', dressed: Boolean(sheet), findings: loud });
    }
    rows.sort((a, b) => b.bad - a.bad || b.warn - a.warn || a.id.localeCompare(b.id));
    this.rows = rows;
    return rows;
  },
  // The dressed rooms' full checks (their art drawn and judged): a room at a time, then back where you were.
  async pixelsAll(S) {
    const back = S.map.id;
    const out = [];
    for (const id of Object.keys(ROOMS)) {
      if (!S.goTo(id, { keepView: true })) continue;
      await new Promise((r) => setTimeout(r, 30));
      const r = await runChecks(S);
      out.push({ id, score: r.score, grade: r.grade, ms: r.ms });
    }
    S.goTo(back, { keepView: true });
    this.pixels = out;
    return out;
  },
  report() {
    const rows = this.rows ?? this.checkAll();
    const broken = rows.filter((r) => r.bad);
    const lines = [
      `# Tengu Studio audit, ${new Date().toLocaleString()}`,
      '',
      `${rows.length} maps: ${broken.length} with something broken, ${rows.filter((r) => !r.bad && r.warn).length} with something to look at, ${rows.filter((r) => !r.bad && !r.warn).length} all good.`,
      '',
      ...(this.pixels ? ['## Dressed rooms (their art judged)', '', ...this.pixels.map((p) => `- ${p.id}: ${p.score}/100 (${p.grade})`), ''] : []),
      '## Maps with findings',
      '',
      ...rows.filter((r) => r.bad || r.warn).flatMap((r) => [`### ${r.name} (${r.id}): ${r.bad} broken, ${r.warn} to look at`, ...r.findings.map((f) => `- **${f.sev}** ${f.name}: ${f.msg}`), '']),
    ];
    return lines.join('\n');
  },
  async auditAll(S, { pixels = false, save = true } = {}) {
    this.checkAll();
    if (pixels) await this.pixelsAll(S);
    const text = this.report();
    let name = null;
    const rows = this.rows;
    if (save) {
      const st = stamp();
      name = `studio/audit/audit-${st}.md`;
      // (its findings kept too, to set the next audit against: what's new since, what's gone)
      const json = { at: new Date().toISOString(), rows: rows.map(({ id, name: n, findings }) => ({ id, name: n, findings: findings.map((f) => ({ check: f.check, sev: f.sev, msg: f.msg })) })) };
      const prev = await latestBefore(S, 'studio/audit', 'audit');
      this.since = prev ? { file: prev.file, ...compareAudit(prev.data, json) } : null;
      await S.api.out(`studio/audit/audit-${st}.json`, new Blob([JSON.stringify(json)], { type: 'application/json' }));
      await S.api.out(name, new Blob([text], { type: 'text/markdown' }));
      S.log(`Saved the audit: ${name}${this.since ? ` (since the last: ${this.since.appeared.length} new, ${this.since.gone.length} gone)` : ''}`, this.since?.appeared.length ? 'warn' : 'ok');
    }
    return { maps: rows.length, broken: rows.filter((r) => r.bad).length, warnings: rows.filter((r) => !r.bad && r.warn).length, rooms: this.pixels, report: name, since: this.since };
  },
  panel(S, el) {
    el.append(
      section('The whole game', [
        note('Every map against the layout checks, every dressed room against its dressing: in a moment. The dressed rooms\' art checks take a few seconds each.'),
        buttons(
          button('Check every map', () => (this.checkAll(), S.refreshPanel()), { kind: 'main' }),
          button('And judge the dressed rooms\' art', async () => (await this.pixelsAll(S), this.checkAll(), S.refreshPanel())),
          this.rows ? button('Save a report', () => this.auditAll(S, { pixels: false })) : null,
        ),
      ], { id: 'audit-run' }),
    );
    if (!this.rows) return;
    const rows = this.rows;
    el.append(
      section('Results', [
        facts([['Maps', String(rows.length)], ['Something broken', String(rows.filter((r) => r.bad).length)], ['Something to look at', String(rows.filter((r) => !r.bad && r.warn).length)], ['All good', String(rows.filter((r) => !r.bad && !r.warn).length)]]),
        ...(this.pixels ?? []).map((p) => h('div', { class: 'row' }, h('span', { class: 'lab' }, `${p.id} (dressed)`), h('span', { class: p.score >= 80 ? '' : 'note warn' }, `${p.score}/100 ${p.grade}`))),
        ...rows.filter((r) => r.bad || r.warn).map((r) => h('div', { class: `finding ${r.bad ? 'bad' : 'warn'}`, title: r.top, onClick: () => S.goTo(r.id) }, h('span', { class: 'n' }, String(r.bad || r.warn)), h('div', {}, h('b', {}, r.name), ' ', r.top))),
        rows.some((r) => r.bad || r.warn) ? null : note('Every map passes.', 'ok'),
      ].filter(Boolean), { id: 'audit-results' }),
    );
    if (this.since) {
      const d = this.since;
      el.append(section('Since the last audit', [
        note(`Against ${d.file.replace(/\.json$/, '')}: ${d.appeared.length} new, ${d.gone.length} gone.`, d.appeared.length ? 'warn' : 'ok'),
        ...d.appeared.map((a) => h('div', { class: 'finding bad', onClick: () => S.goTo(a.map) }, h('span', { class: 'n' }, '+'), h('div', {}, h('b', {}, MAPS[a.map]?.name ?? a.map), ` ${a.what}`))),
        ...d.gone.map((a) => h('div', { class: 'finding ok', onClick: () => S.goTo(a.map) }, h('span', { class: 'n' }, '−'), h('div', {}, h('b', {}, MAPS[a.map]?.name ?? a.map), ` no longer ${a.what}`))),
      ], { id: 'audit-since' }));
    }
  },
};
