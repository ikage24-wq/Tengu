// Check: the quality checker (core/checks.js). Runs every check on the map you're on and scores it; each
// finding in plain words, marked on the map (click one to go to it); plain wall patches shown as a heat map;
// a report (the room's picture with every mark on it, and the findings) saved for the player.
import { runChecks, CHECKS } from '../core/checks.js';
import { tipsSheet } from '../core/tips.js';
import { sweepMap, heatColour, SLOW_MS, HOT_BY, HOT_MIN } from '../core/sweep.js';
import { VW, VH } from '../core/game.js';
import { section, button, buttons, note, toggle, h } from '../core/ui.js';

const SEV = { bad: '#ff7d8d', warn: '#ffc76b', info: '#a596bf' };
const stamp = () => new Date().toISOString().replace(/[-:]/g, '').replace('T', '-').slice(0, 15);

export default {
  id: 'check',
  name: 'Full check',
  icon: '✓',
  group: 'check',
  order: 10,
  hint: "score the room against the player's rules, see what's wrong and where",
  init(S) {
    this.result = null;
    this.heatOn = S.store.get('check:heat', true);
    this.sweepOn = S.store.get('check:sweep', true);
    S.on('map', () => ((this.result = null), (this.sweep = null)));
  },
  // The drawing-time sweep of the map you're on (core/sweep.js), its heat over the map.
  async sweepIt(S) {
    if (this.sweeping) return;
    this.sweeping = '…';
    S.refreshPanel();
    await new Promise((r) => setTimeout(r, 20));
    try {
      this.sweep = await sweepMap(S, { each: (i, n) => ((this.sweeping = `round ${i + 1} of ${n}`), S.status(`Timing every view, round ${i + 1} of ${n}…`)) });
      const r = this.sweep;
      S.log(`Swept ${r.name}: ${r.spots.length} camera spots in ${r.secs} s; the middle one draws in ${r.middle.toFixed(1)} ms, the slowest in ${r.worst.toFixed(1)} ms.`, r.slow.length ? 'warn' : 'ok');
    } catch (e) {
      S.log(`The sweep broke: ${e.message}`, 'err');
      console.error(e);
    }
    this.sweeping = null;
    S.status(`${S.map.name ?? S.map.id}`);
    S.refreshPanel();
    S.redraw();
  },
  sweepMarks(g, r, px) {
    g.save();
    g.textAlign = 'center';
    g.font = `800 ${11 * px}px Nunito, sans-serif`;
    for (const sp of r.spots) {
      const cx = sp.x + VW / 2;
      const cy = sp.y + VH / 2;
      g.fillStyle = heatColour(sp.ms, r.middle);
      g.beginPath();
      g.roundRect(cx - 70, cy - 38, 140, 76, 14);
      g.fill();
      g.fillStyle = '#fff6ff';
      g.fillText(`${sp.ms.toFixed(1)} ms`, cx, cy + 4 * px);
    }
    const w = r.slow[0];
    if (w) {
      g.strokeStyle = '#ff4fd8';
      g.lineWidth = 3 * px;
      g.setLineDash([10 * px, 6 * px]);
      g.strokeRect(w.x, w.y, VW, VH);
      g.setLineDash([]);
      g.fillStyle = '#ff4fd8';
      g.textAlign = 'left';
      g.fillText(`the slowest view: ${w.ms.toFixed(1)} ms`, w.x + 8 * px, w.y + 16 * px);
    }
    g.restore();
  },
  async run(S) {
    S.status('Checking…');
    this.busy = true;
    S.refreshPanel();
    await new Promise((r) => setTimeout(r, 20));
    try {
      this.result = await runChecks(S);
      this.result.map = S.map.id;
      S.log(`Checked ${S.map.name ?? S.map.id}: ${this.result.score}/100 (${this.result.grade}).`, this.result.grade <= 'B' ? 'ok' : 'warn');
    } catch (e) {
      S.log(`The checker broke: ${e.message}`, 'err');
      console.error(e);
    }
    this.busy = false;
    S.status(`${S.map.name ?? S.map.id}`);
    S.refreshPanel();
    S.redraw();
  },
  // The report: the room's picture with every mark on it, and the findings, into the outbox.
  async report(S) {
    const r = this.result;
    if (!r) return;
    const c = document.createElement('canvas');
    c.width = r.lit.width;
    c.height = r.lit.height;
    const g = c.getContext('2d');
    g.drawImage(r.lit, 0, 0);
    this.marks(g, r, 1);
    const base = `studio/${S.map.id}/check-${stamp()}`;
    const pic = await new Promise((res) => c.toBlob(res, 'image/png'));
    await S.api.out(`${base}.png`, pic);
    const lines = [`# ${S.map.name ?? S.map.id}: ${r.score}/100 (${r.grade})`, '', ...r.findings.map((f) => `- **${f.sev}** ${f.name}: ${f.msg}`)];
    await S.api.out(`${base}.md`, new Blob([lines.join('\n')], { type: 'text/markdown' }));
    // (the tips check's close-ups, on a sheet of their own)
    const tips = r.findings.filter((f) => f.tip).map((f) => f.tip);
    const sheet = tips.length ? tipsSheet(tips) : null;
    if (sheet) await S.api.out(`${base}-tips.png`, await new Promise((res) => sheet.toBlob(res, 'image/png')));
    S.log(`Saved the report: ${base}.png and .md${sheet ? ' and the close-ups' : ''}`, 'ok');
  },
  marks(g, r, px) {
    if (this.heatOn) {
      g.fillStyle = 'rgba(255,125,141,0.22)';
      for (const c of r.heat) g.fillRect(c.x, c.y, 40, 40);
    }
    if (r.seen) {
      // (what's never seen in play, dimmed)
      g.fillStyle = 'rgba(10,6,16,0.55)';
      g.fillRect(0, 0, 99999, r.seen[0]);
      g.fillRect(0, r.seen[1], 99999, 9999);
    }
    r.findings.forEach((f, i) => {
      if (!f.at || f.quiet) return;
      g.save();
      g.strokeStyle = SEV[f.sev];
      g.lineWidth = 2 * px;
      g.setLineDash([6 * px, 4 * px]);
      g.strokeRect(f.at.x, f.at.y, f.at.w, f.at.h);
      g.setLineDash([]);
      g.fillStyle = SEV[f.sev];
      g.beginPath();
      g.arc(f.at.x + 8 * px, f.at.y + 8 * px, 8 * px, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#1a1020';
      g.font = `800 ${10 * px}px Nunito, sans-serif`;
      g.textAlign = 'center';
      g.fillText(String(i + 1), f.at.x + 8 * px, f.at.y + 11.5 * px);
      g.restore();
    });
  },
  overlay(S, g) {
    if (S.open !== 'check') return;
    if (this.sweepOn && this.sweep && this.sweep.map === S.map.id) this.sweepMarks(g, this.sweep, g.px);
    if (!this.result || this.result.map !== S.map.id) return;
    this.marks(g, this.result, g.px);
  },
  sweepSection(S) {
    const r = this.sweep && this.sweep.map === S.map.id ? this.sweep : null;
    const look = (sp) => (S.zoomTo(Math.max(0.5, Math.min(1.5, Math.min(S.W / S.SCALE / (VW + 120), S.H / S.SCALE / (VH + 120))))), S.centerOn(sp.x + VW / 2, sp.y + VH / 2));
    const p = r?.parts;
    return section('Drawing time across the map', [
      note(`Every view the camera can frame on this map (from every floor, a quarter of a view apart) drawn as the game draws it, with whoever is here now, and timed: green is fine, red is slow (${SLOW_MS} ms or more for the drawing alone, half a frame, or ${HOT_BY} times the map's middle view and at least ${HOT_MIN} ms). The check above times only where you stand.`),
      buttons(button(this.sweeping ? `Timing ${this.sweeping}` : r ? 'Sweep it again' : 'Sweep this map', () => this.sweepIt(S), { kind: 'main' })),
      r ? toggle('Show the drawing heat', () => this.sweepOn, (v) => ((this.sweepOn = v), S.store.set('check:sweep', v), S.redraw())) : null,
      r ? note(`${r.spots.length} views timed in ${r.secs} s: the middle one draws in ${r.middle.toFixed(1)} ms, the slowest in ${r.worst.toFixed(1)} ms.${r.slow.length ? '' : ' Nothing slow anywhere.'}`, r.slow.length ? 'warn' : 'ok') : null,
      ...(r?.slow ?? []).slice(0, 6).map((sp, i) => h('div', { class: `finding ${sp.ms >= SLOW_MS ? 'bad' : 'warn'}`, onClick: () => look(sp) }, h('span', { class: 'n' }, String(i + 1)), h('div', {}, h('b', {}, `${sp.ms.toFixed(1)} ms`), ` the view at ${sp.x + VW / 2}, ${sp.y + VH / 2} (${r.middle > 0 ? `${(sp.ms / r.middle).toFixed(1)} times the middle view` : 'slow'}). Click to look at it.`))),
      p ? note(`The slowest view taken apart (${p.all.toFixed(1)} ms): ${[p.dressing != null ? `the room's dressing costs ${p.dressing >= 0 ? '+' : ''}${p.dressing.toFixed(1)} ms of it` : 'no room dressing here', p.monsters != null ? `its ${p.mobs} monster${p.mobs === 1 ? '' : 's'} ${p.monsters >= 0 ? '+' : ''}${p.monsters.toFixed(1)} ms` : 'no monsters'].join(', ')}; the rest is the map's own art.`) : null,
    ].filter(Boolean), { open: Boolean(r), id: 'check-sweep' });
  },
  panel(S, el) {
    const r = this.result && this.result.map === S.map.id ? this.result : null;
    el.append(
      section('Check this room', [
        buttons(button(this.busy ? 'Checking…' : 'Check it', () => this.run(S), { kind: 'main' }), r ? button('Save a report', () => this.report(S)) : null),
        toggle('Show plain wall patches', () => this.heatOn, (v) => ((this.heatOn = v), S.store.set('check:heat', v), S.redraw())),
        note(`${CHECKS.length} checks of the player's rules, plus its drawing time. Every finding is marked on the map; click one to look at it.`),
      ]),
      this.sweepSection(S),
    );
    if (!r) return;
    const col = r.score >= 80 ? 'ok' : r.score >= 60 ? 'warn' : 'bad';
    el.append(
      section('Score', [h('div', { class: `score ${col}` }, h('b', {}, String(r.score)), h('span', {}, `/100  ·  ${r.grade}`))]),
      section(
        'Findings',
        r.findings.map((f, i) =>
          h('div', { class: `finding ${f.sev}`, onClick: () => f.at && (S.zoomTo(Math.max(0.6, Math.min(2, Math.min(S.W / S.SCALE / (f.at.w + 80), S.H / S.SCALE / (f.at.h + 80))))), S.centerOn(f.at.x + f.at.w / 2, f.at.y + f.at.h / 2)) }, h('span', { class: 'n' }, f.at ? String(i + 1) : '·'), h('div', {}, h('b', {}, f.name), ' ', f.msg)),
        ),
      ),
      section('The rules it checks', CHECKS.map((c) => h('p', { class: 'note' }, h('b', {}, c.name), ': ', c.rule)), { open: false }),
    );
  },
};
