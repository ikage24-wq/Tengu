// Content web (docs/studio.md, "Content web"): what there is to do at each level, and how it links up. Level by level
// (bands of five): the hunting maps, the quests (and whose), the dungeons, with the thin bands marked, so a gap shows
// before a player finds it. Then one map's web: who stands there and the quests they give, the monsters that live
// there and what they drop, and which quests send people there (to hunt, to fetch a drop, to visit). It reads the
// game's data; it changes nothing.
import { MAPS } from '../../../src/data/maps.js';
import { MOBS } from '../../../src/data/mobs.js';
import { QUESTS } from '../../../src/data/quests.js';
import { NPCS } from '../../../src/data/npcs.js';
import { ITEMS } from '../../../src/data/items.js';
import { DUNGEONS } from '../../../src/data/dungeons.js';
import { section, button, note, h } from '../core/ui.js';
import { ownQuests } from '../../../src/core/quests.js';

const BANDS = Array.from({ length: 10 }, (_, i) => [i * 5 + 1, i * 5 + 5]);
const hunting = (m) => !m.dungeon && !m.set && !m.indoor && !String(m.id).startsWith('zz') && (m.spawns ?? []).some((s) => MOBS[s.mob] && !MOBS[s.mob].boss);
// The levels a map's monsters span (a tall map's zones go up in level as you climb).
const levelsOf = (m) => {
  const ls = (m.spawns ?? []).map((s) => MOBS[s.mob]).filter((x) => x && !x.boss && x.level != null).map((x) => x.level);
  return ls.length ? [Math.min(...ls), Math.max(...ls)] : null;
};
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const side = (q) => !q.story && !q.daily && q.giver;
// (people who run one of the game's services rather than give quests: the party board, the ferry, the derby...)
const SERVICE = new Set(['board', 'ferry', 'derby', 'auction', 'guild', 'trade', 'inn', 'cards', 'night', 'mochikeeper']);

export default {
  id: 'contentweb',
  name: 'Content web',
  icon: '🕸',
  group: 'view',
  order: 26,
  hint: 'what there is to do at each level, the thin spots, and how a map links to quests and drops',
  bands() {
    return BANDS.map(([a, b]) => {
      const maps = Object.values(MAPS).filter((m) => hunting(m) && levelsOf(m) && levelsOf(m)[0] <= b && levelsOf(m)[1] >= a);
      const quests = Object.values(QUESTS).filter((q) => side(q) && (q.minLevel ?? 1) >= a && (q.minLevel ?? 1) <= b);
      const givers = [...new Set(quests.map((q) => q.giver))];
      const dungeons = Object.values(DUNGEONS).filter((d) => (d.minLevel ?? 0) >= a && (d.minLevel ?? 0) <= b);
      const thin = quests.length < 6 || !maps.length;
      return { a, b, maps, quests, givers, dungeons, thin };
    });
  },
  // Ideas for a band short of things to do: people near its maps who give no quests (or few) and could give a chain,
  // its maps no quest sends anyone to, its monsters no quest names. [{ giver, map, level, say }], best first.
  ideas(B) {
    const sendsTo = (m) => {
      const here = new Set((m.spawns ?? []).map((s) => s.mob));
      const drops = new Set([...here].flatMap((id) => (MOBS[id]?.drops ?? []).map((d) => d.id)));
      return Object.values(QUESTS).some((q) => (q.objectives ?? []).some((o) => (o.type === 'kill' && here.has(o.mob)) || (o.type === 'collect' && drops.has(o.item)) || (o.type === 'visit' && o.map === m.id)));
    };
    const quiet = B.maps.filter((m) => !sendsTo(m));
    const towns = [...new Set(B.maps.map((m) => m.town).filter((t) => MAPS[t]))];
    const near = [...new Set([...towns, ...B.maps.map((m) => m.id)])];
    const people = [];
    for (const mid of near) for (const n of MAPS[mid].npcs ?? []) {
      const id = n.id ?? n;
      if (!NPCS[id] || SERVICE.has(NPCS[id].role) || people.some((p) => p.id === id)) continue;
      const own = ownQuests(id).filter((q) => QUESTS[q] && !QUESTS[q].story && !QUESTS[q].daily);
      if (own.length < 4) people.push({ id, at: mid, own: own.length });
    }
    people.sort((a, b) => a.own - b.own);
    const out = [];
    for (const p of people.slice(0, 3)) {
      const target = quiet[out.length % Math.max(1, quiet.length)] ?? B.maps[0];
      out.push({
        giver: p.id,
        map: target?.id,
        level: B.a,
        say: `${NPCS[p.id].name ?? p.id}${NPCS[p.id].role === 'sweetheart' ? ' (a sweetheart: their scenes start with them walking in)' : ''} in ${MAPS[p.at].name ?? p.at} ${p.own ? `gives only ${p.own} quest${p.own > 1 ? 's' : ''}` : 'gives no quests'}: a chain from level ${B.a}${target ? `, sending players to ${target.name ?? target.id}${quiet.includes(target) ? ' (no quest goes there yet)' : ''}` : ''}.`,
      });
    }
    for (const m of quiet.slice(0, 2)) if (!out.some((o) => o.map === m.id)) out.push({ map: m.id, level: B.a, say: `No quest sends anyone to ${m.name ?? m.id}: a step there would bring players by.` });
    // (everyone near already gives a chain: someone new in the band's town could)
    if (!out.length && towns.length) out.push({ town: towns[0], level: B.a, say: `Everyone near already gives a chain. Someone new in ${MAPS[towns[0]].name ?? towns[0]} (Build, People) could give one from level ${B.a}.` });
    return out;
  },
  panel(S, el) {
    const bands = this.bands();
    // (ideas for the thin bands and the three with the fewest side quests)
    const fewest = new Set([...bands].sort((a, b) => a.quests.length - b.quests.length).slice(0, 3));
    const most = Math.max(...bands.map((b) => b.quests.length), 1);
    const rows = bands.map((B) =>
      h('div', { class: 'cw-band' + (B.thin ? ' thin' : '') },
        h('div', { class: 'cw-lv' }, `${B.a}–${B.b}`),
        h('div', { class: 'cw-body' },
          h('div', { class: 'cw-bar' }, h('i', { style: { width: `${Math.round((B.quests.length / most) * 100)}%` } }), h('span', {}, `${plural(B.quests.length, 'quest')} · ${B.givers.length} ${B.givers.length === 1 ? 'person' : 'people'} · ${plural(B.maps.length, 'map')}${B.dungeons.length ? ` · ${B.dungeons.map((d) => d.name).join(', ')}` : ''}`)),
          h('div', { class: 'cw-chips' }, ...B.maps.map((m) => h('span', { class: 'cw-chip' + (S.map.id === m.id ? ' on' : ''), title: `Lv ${levelsOf(m).join('–')}: open it`, onClick: () => S.goTo(m.id) }, m.name ?? m.id))),
          B.thin ? h('div', { class: 'cw-thin' }, B.quests.length < 6 ? 'Few side quests: a player mostly just hunts here' : 'Nowhere to hunt at these levels') : null,
          B.thin || fewest.has(B)
            ? h('div', { class: 'cw-ideas' }, ...this.ideas(B).map((idea) => h('div', { class: 'cw-idea' }, h('span', {}, `💡 ${idea.say}`), idea.town
                ? button('Add someone there', () => {
                    S.goTo(idea.town);
                    S.easy?.workshop(false);
                    S.easy?.setMode?.('build');
                    S.plugins.find((p) => p.id === 'build')?.pickCat?.(S, 'people');
                  }, { kind: 'tiny' })
                : button('Make this chain', () => {
                    S.easy?.workshop(true);
                    S.openPanel('questmaker');
                    S.plugins.find((p) => p.id === 'questmaker').newChain(S, idea);
                  }, { kind: 'tiny' }))))
            : null,
        ),
      ),
    );
    el.append(section('Each level', [...rows, note('A band is thin with fewer than 6 side quests, or nowhere to hunt. A tall map counts in every band its monsters cover. Click a map to open it.')]));
    el.append(this.web(S));
  },
  // One map's web: people and their quests, monsters and their drops, and the quests that point here.
  web(S) {
    const m = S.map;
    const people = (m.npcs ?? []).map((n) => n.id ?? n).filter((id) => NPCS[id]);
    const mobs = [...new Set((m.spawns ?? []).map((s) => s.mob))].map((id) => MOBS[id]).filter(Boolean);
    const here = new Set(mobs.map((x) => x.id));
    const drops = new Set(mobs.flatMap((x) => (x.drops ?? []).map((d) => d.id)));
    const pointing = Object.values(QUESTS).filter((q) => (q.objectives ?? []).some((o) => (o.type === 'kill' && here.has(o.mob)) || (o.type === 'collect' && drops.has(o.item)) || (o.type === 'visit' && o.map === m.id)));
    const kids = [];
    kids.push(h('div', { class: 'cw-head' }, '👥 Who stands here'));
    if (!people.length) kids.push(note('Nobody.'));
    for (const id of people) {
      const qs = Object.values(QUESTS).filter((q) => q.giver === id);
      kids.push(h('div', { class: 'cw-node' }, h('b', {}, NPCS[id].name ?? id), qs.length ? h('span', { class: 'cw-sub' }, ` gives ${qs.length} quest${qs.length > 1 ? 's' : ''}: ${qs.slice(0, 4).map((q) => q.name).join(', ')}${qs.length > 4 ? '…' : ''}`) : h('span', { class: 'cw-sub' }, ' no quests')));
    }
    kids.push(h('div', { class: 'cw-head' }, '🐾 Who lives here'));
    if (!mobs.length) kids.push(note('No monsters.'));
    for (const x of mobs) {
      const ds = (x.drops ?? []).filter((d) => ITEMS[d.id]);
      kids.push(h('div', { class: 'cw-node' }, h('b', {}, `${x.boss ? '👑 ' : ''}${x.name}`), h('span', { class: 'cw-sub' }, ` Lv ${x.level} · drops ${ds.length ? ds.map((d) => `${ITEMS[d.id].name} ${Math.round((d.chance ?? 0) * 100)}%`).join(', ') : 'nothing'}`)));
    }
    kids.push(h('div', { class: 'cw-head' }, '📜 Quests that send people here'));
    if (!pointing.length) kids.push(note('None: nothing in the quests brings a player here.', 'warn'));
    for (const q of pointing.slice(0, 20)) {
      const why = (q.objectives ?? []).map((o) => (o.type === 'kill' && here.has(o.mob) ? `defeat ${o.count} ${MOBS[o.mob]?.name}` : o.type === 'collect' && drops.has(o.item) ? `bring ${o.count} ${ITEMS[o.item]?.name}` : o.type === 'visit' && o.map === m.id ? 'come here' : null)).filter(Boolean).join(', ');
      kids.push(h('div', { class: 'cw-node' }, h('b', {}, q.name), h('span', { class: 'cw-sub' }, ` from ${NPCS[q.giver]?.name ?? q.giver ?? 'the story'} (Lv ${q.minLevel ?? 1}): ${why}`)));
    }
    return section(`${m.name ?? m.id}: its web`, kids);
  },
};
