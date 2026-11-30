// Rules: the player's rules in their words, each held by the studio's checks: which pass on the map open now, which
// fail, and the rules no check holds yet (to grow the checker from). New rules added as the player gives them, so
// feedback turns into checks instead of being forgotten. Saved as studio data (data/studio/rules.js).
import { RULES } from '../../../src/data/studio/rules.js';
import { ROOMS } from '../../../src/data/rooms/index.js';
import { navOf } from '../../../src/world/nav.js';
import { CHECKS } from '../core/checks.js';
import { lit } from '../core/jsfile.js';
import { section, button, buttons, note, text, picker, h } from '../core/ui.js';

const copy = (v) => structuredClone(v);
// (checks that live in other tools: the animation tool's jitter meter, the checker's drawing time)
const OTHER = { jitter: 'the jitter meter (Animation)', speed: 'the drawing time (Check)' };

export default {
  id: 'rules',
  name: 'Rules',
  icon: '✓✓',
  group: 'check',
  order: 30,
  hint: "the player's rules, each held by checks: which pass here, and which no check holds yet",
  init() {
    this.draft = { said: '', about: 'Rooms', checks: '' };
    this.dirty = false;
  },
  // Each data check's verdict on the map open now: { id: 'pass' | 'fail' }.
  verdicts(S) {
    const map = S.map;
    const sheet = ROOMS[map.id] ?? null;
    let surfaces = [];
    try {
      surfaces = navOf(map).surfaces;
    } catch {
      // (no floors)
    }
    const out = {};
    for (const c of CHECKS) {
      if (c.kind !== 'data') continue;
      try {
        out[c.id] = c.run({ map, sheet, surfaces }).some((f) => f.sev !== 'info') ? 'fail' : 'pass';
      } catch {
        out[c.id] = 'fail';
      }
    }
    return out;
  },
  async save(S) {
    const file = `// The player's rules (docs/studio.md, "Rules"): what they asked for, in their words where we have them, and the\n// studio's checks that hold the game to each (Tengu Studio's Rules tool lists them, adds new ones, and shows which\n// pass on the map open). Studio data only; the studio writes this file.\nexport const RULES = [\n${RULES.map((r) => `  ${lit(r)},`).join('\n')}\n];\n`;
    const r = await S.api.save('src/data/studio/rules.js', file);
    if (!r.ok) return S.log(`Couldn't save the rules: ${r.why}`, 'err');
    this.dirty = false;
    S.log(`Saved the rules (${RULES.length}).`, 'ok');
    S.refreshPanel();
  },
  panel(S, el) {
    const v = this.verdicts(S);
    const names = Object.fromEntries(CHECKS.map((c) => [c.id, c.name]));
    const abouts = [...new Set(RULES.map((r) => r.about))];
    const held = RULES.filter((r) => r.checks?.length).length;
    el.append(section('The rules', [
      note(`${RULES.length} rules; ${held} held by checks, ${RULES.length - held} with none yet. A check's mark: green, it passes on this map (${S.map.name ?? S.map.id}); red, it doesn't; grey, judged in another tool or by the art checks (run Check).`),
      this.dirty ? buttons(button('Save the rules', () => this.save(S), { kind: 'main' })) : null,
    ].filter(Boolean), { id: 'rules-top' }));
    for (const about of abouts) {
      el.append(section(about, RULES.filter((r) => r.about === about).map((r) => h('div', { class: 'rule' }, [
        h('div', { class: 'said' }, `"${r.said}"${r.when ? ` (${r.when})` : ''}`),
        h('div', { class: 'chips' }, (r.checks ?? []).length
          ? r.checks.map((c) => h('span', { class: `chip ${v[c] === 'pass' ? 'pass' : v[c] === 'fail' ? 'fail' : ''}`, title: OTHER[c] ?? names[c] ?? c }, names[c] ?? OTHER[c] ?? c))
          : [h('span', { class: 'chip none' }, 'no check yet')]),
        buttons(button('Remove', () => {
          const i = RULES.indexOf(r);
          if (i >= 0) RULES.splice(i, 1);
          this.dirty = true;
          S.refreshPanel();
        }, { kind: 'tiny' })),
      ])), { open: false, id: `rules-${about}` }));
    }
    // a new rule, as the player said it
    el.append(section('Add a rule', [
      text('Their words', { get: () => this.draft.said, set: (x) => (this.draft.said = x), placeholder: 'what the player asked for' }),
      picker('About', ['Maps', 'Rooms', 'Art', 'Animation', 'Effects', 'Scenes', 'Fights', 'Everything'].map((x) => ({ value: x, label: x })), () => this.draft.about, (x) => (this.draft.about = x), { search: false }),
      text('Held by checks', { get: () => this.draft.checks, set: (x) => (this.draft.checks = x), placeholder: 'their ids, comma between (or none yet)', hint: `Checks: ${[...CHECKS.map((c) => c.id), ...Object.keys(OTHER)].join(', ')}` }),
      buttons(button('Add it', () => {
        const said = this.draft.said.trim();
        if (!said) return;
        const id = said.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 24).replace(/-+$/, '') || `rule${RULES.length + 1}`;
        RULES.push({ id, about: this.draft.about, said, when: new Date().toISOString().slice(0, 10), checks: this.draft.checks.split(',').map((x) => x.trim()).filter(Boolean) });
        this.draft = { said: '', about: this.draft.about, checks: '' };
        this.dirty = true;
        S.refreshPanel();
      }, { kind: 'main' })),
    ], { open: false, id: 'rules-add' }));
    void copy;
  },
};
