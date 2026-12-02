// The People maker (the Tengu Maker's phase 2, docs/studio/maker-plan.md): everything about one person on one card in
// Build. Who they are; their look, piece by piece; their talk look (their own paper, motif, lettering and colour, with
// their tag and a bubble shown as the game draws them, ui/talkskin.js); what they say, written like a script (a blank
// line starts a new page); what they say as the story goes on (pages with a story flag or a quest's state); and, in a
// town with a brain, their day (when they work at their spot, what they do there, what they like). Saved into the data
// edits (data/edits/npcs.js and data/edits/townlife.js), never code; undoable by putting the field back.
import { NPCS } from '../../../src/data/npcs.js';
import { QUESTS } from '../../../src/data/quests.js';
import { MAPS } from '../../../src/data/maps.js';
import { HAIR_STYLES, PICKABLE_EYE_STYLES, BROW_STYLES } from '../../../src/render/hero.js';
import { skinFor, drawNameTag, bubbleLayout, bubbleShape, PAPER } from '../../../src/ui/talkskin.js';
import { TOWN_LIFE } from '../../../src/data/townlife/sprout.js';
import { TOWNLIFE_EDITS } from '../../../src/data/edits/townlife.js';
import { lit } from '../core/jsfile.js';
import { h, slider, button, buttons, toggle, note } from '../core/ui.js';

const MOTIFS = ['star', 'heart', 'mappin', 'moon', 'target', 'bow', 'coin', 'confetti', 'note', 'anchor', 'fish', 'flame', 'letter', 'mochi', 'shield', 'cup', 'eclipse', 'bolt', 'web', 'moth', 'feather', 'drop', 'sword', 'pencil', 'gem'];
const FONTS = [['Mali', 'Mali (round, friendly)'], ['Fraunces', 'Fraunces (warm, bookish)'], ['Lora', 'Lora (gentle, classic)'], ['Alegreya', 'Alegreya (sturdy, woody)'], ['"Cherry Swash"', 'Cherry Swash (dramatic)'], ['Parisienne', 'Parisienne (fancy script)']];
const PAPERS = { guidebook: 'a guidebook page', scroll: 'a scroll', wood: 'a carved board', mirror: 'a mirror card', ledger: 'a ledger', invite: 'an invitation', songsheet: 'a song sheet', chart: 'a sea chart', letter: 'a letter', banknote: 'a banknote', stone: 'a stone tablet', recipe: 'a recipe card', linen: 'a tea towel', notebook: 'a notebook', poster: 'a poster', torn: 'a torn page', book: 'an open book', cloud: 'a nap cloud', checker: 'a racing flag', patch: 'a sewn patch', sketch: 'a sketchbook', treasure: 'a treasure map' };
const FACES = () => [...new Set(Object.values(NPCS).map((n) => n.look?.face).filter(Boolean))].sort();
const JOBS = { guide: 'shows people the way', shop: 'minds a shop', teach: 'teaches', board: 'keeps a notice board', animals: 'tends the animals', villain: 'schemes', mail: 'carries the post', lamps: 'lights the lamps', play: 'plays' };
const ACTS = ['chat', 'read', 'garden', 'watch', 'shop', 'nap', 'dance', 'fish', 'feed', 'sit', 'style', 'animals', 'archery', 'help', 'play'];
const FOODS = ['bread', 'tea', 'cake', 'pie', 'carrot', 'jerky'];

const row = (label, ...kids) => h('div', { class: 'row' }, h('span', { class: 'lab' }, label), ...kids);
const select = (opts, value, onChange) => {
  const s = h('select', {}, ...opts.map(([v, l]) => h('option', { value: v, selected: v === value }, l)));
  s.addEventListener('change', () => onChange(s.value));
  return s;
};
const colour = (value, onChange) => {
  const c = h('input', { type: 'color', value: value ?? '#c9a6ff' });
  c.addEventListener('change', () => onChange(c.value));
  return c;
};
const section = (title, ...kids) => h('div', { class: 'rulebox' }, h('div', { class: 'whenlab' }, title), ...kids);
// Every story flag named anywhere (maps' gadgets and rules, people's pages), offered as you type.
const allFlags = () => [...new Set([...Object.values(MAPS).flatMap((m) => [...(m.rules ?? []).flatMap((r) => [r.if?.flag, ...(r.do ?? []).map((a) => (a.type === 'flag' ? a.name : null))]), ...(m.gadgets ?? []).flatMap((g) => (g.pages ?? []).map((pg) => pg.if?.flag))]), ...Object.values(NPCS).flatMap((n) => (n.pages ?? []).map((pg) => pg.if?.flag))].filter(Boolean))].sort();

// Their tag and a bubble, drawn by the game's own talk look, so what you pick is what the game shows.
function preview(id, words) {
  const c = h('canvas', { width: 560, height: 120, style: 'width:280px;height:60px;display:block;margin:4px 0;background:#cfe8c4;border-radius:10px' });
  const ctx = c.getContext('2d');
  ctx.scale(2, 2);
  const skin = skinFor(id);
  drawNameTag(ctx, skin, 70, 40, NPCS[id]?.name ?? id);
  const L = bubbleLayout((s, f) => ((ctx.font = f), ctx.measureText(s).width), skin, String(words ?? '…').split(/\n/)[0].slice(0, 60), { max: 120 });
  const bx = 200 - L.w / 2;
  const by = 30 - L.h;
  const { textColor } = bubbleShape(ctx, skin, bx, Math.max(2, by), L.w, L.h, 200, 46);
  ctx.font = L.font;
  ctx.fillStyle = textColor;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'center';
  L.lines.forEach((l, k) => ctx.fillText(l, 200, Math.max(2, by) + 4 + L.lh / 2 + k * L.lh));
  return c;
}

// Saves the town-life edits (data/edits/townlife.js).
async function saveTownLife(S) {
  const body = `// Town life made in Tengu Studio's People maker (docs/studio/maker-plan.md): a person's day in a town with a brain,\n// by town and person, laid over the town's own (data/townlife/<town>.js): when they work at their spot, what they do\n// there, where they live, what they like. The studio writes this file (never by hand).\nexport const TOWNLIFE_EDITS = ${lit(TOWNLIFE_EDITS)};\n`;
  const r = await S.api.save('src/data/edits/townlife.js', body);
  if (!r.ok) S.log(`Couldn't save their day: ${r.why}`, 'err');
  return r.ok;
}

// The card. `b` is Build (for its setNpc, which saves the person's own edits, and its card redraw).
export function personCard(S, b, id, { close, move, remove, another }) {
  const n = NPCS[id];
  const set = (key, value) => (b.setNpc(S, id, key, value), S.redraw());
  const setLook = (key, value) => set('look', { ...n.look, [key]: value });
  const setTalk = (key, value) => (set('talk', { ...(n.talk ?? {}), [key]: value }), b.card(S));
  const field = (label, key, area = false, hint = null) => {
    const inp = area ? h('textarea', { rows: 4 }, n[key] ?? '') : h('input', { type: 'text', value: n[key] ?? '' });
    inp.addEventListener('change', () => set(key, inp.value));
    return h('div', {}, row(label, inp), hint ? note(hint) : null);
  };
  const skin = skinFor(id);
  const kids = [h('h4', {}, n.name ?? id, h('span', { class: 'x', title: 'Let go (Esc)', onClick: close }, '✕'))];
  // ----- who -----
  kids.push(field('Name', 'name'), field('Title', 'title'));
  // ----- look -----
  kids.push(section('Their look',
    row('Hair', select(HAIR_STYLES.map((v) => [v, v]), n.look?.hairStyle, (v) => setLook('hairStyle', v)), colour(n.look?.hairColor, (v) => setLook('hairColor', v))),
    row('Eyes', select(PICKABLE_EYE_STYLES.map((v) => [v, v]), n.look?.eyeStyle, (v) => setLook('eyeStyle', v)), colour(n.look?.eyeColor, (v) => setLook('eyeColor', v))),
    row('Brows', select(BROW_STYLES.map((v) => [v, v]), n.look?.browStyle ?? 'soft', (v) => setLook('browStyle', v))),
    row('Face', select(FACES().map((v) => [v, v]), n.look?.face, (v) => setLook('face', v))),
    row('Skin', colour(n.look?.skinTone, (v) => setLook('skinTone', v)), h('span', { class: 'lab' }, 'Outfit'), colour(n.look?.outfitColor, (v) => setLook('outfitColor', v))),
    buttons(button('🎲 Another look', another)),
  ));
  // ----- talk look -----
  const t = n.talk ?? {};
  kids.push(section('Their talk look (their chat window, tag and bubbles)',
    preview(id, n.greeting),
    row('Made of', select(Object.entries(PAPERS).filter(([k]) => PAPER[k]).map(([k, l]) => [k, l]), t.paper ?? skin.paper, (v) => setTalk('paper', v))),
    row('Motif', select(MOTIFS.map((v) => [v, v]), t.motif ?? skin.motif, (v) => setTalk('motif', v))),
    row('Lettering', select(FONTS, t.font ?? skin.font, (v) => setTalk('font', v))),
    row('Colour', colour(t.color ?? n.look?.outfitColor, (v) => setTalk('color', v))),
    n.talk ? buttons(button('Back to the one worked out for them', () => (set('talk', undefined), b.card(S)))) : note('Worked out from their role and colours until you pick.'),
  ));
  // ----- what they say -----
  kids.push(field('What they say', 'greeting', true, 'Write it like a script: a blank line starts a new page of the talk. {name} is the player.'));
  // ----- as the story goes on -----
  const pages = (n.pages ?? []).map((pg, i) => {
    const kind = pg.if?.quest ? 'quest' : 'flag';
    const edit = (patch) => set('pages', n.pages.map((q, k) => (k === i ? { ...q, ...patch } : q)));
    const says = h('textarea', { rows: 2 }, pg.says ?? '');
    says.addEventListener('change', () => edit({ says: says.value }));
    const flagBox = h('input', { type: 'text', value: pg.if?.flag ?? '', placeholder: 'a story flag', list: `pf${id}${i}` });
    flagBox.addEventListener('change', () => edit({ if: { flag: flagBox.value.trim(), not: pg.if?.not } }));
    const cond = kind === 'quest'
      ? h('span', {}, select(Object.entries(QUESTS).map(([k, q]) => [k, q.name ?? k]), pg.if.quest.id, (v) => edit({ if: { quest: { ...pg.if.quest, id: v } } })), ' is ', select([['available', 'not taken yet'], ['active', 'being done'], ['ready', 'ready to hand in'], ['done', 'done']], pg.if.quest.state, (v) => edit({ if: { quest: { ...pg.if.quest, state: v } } })))
      : h('span', {}, flagBox, h('datalist', { id: `pf${id}${i}` }, ...allFlags().map((f) => h('option', { value: f }))), toggle('…is off', () => Boolean(pg.if?.not), (v) => edit({ if: { ...pg.if, not: v || undefined } })));
    return h('div', { class: 'thenrow' }, h('span', {}, 'When '), cond, h('span', {}, ' they say '), says, h('span', { class: 'x', title: 'Take this page out', onClick: () => set('pages', n.pages.filter((_, k) => k !== i)) }, '✕'));
  });
  kids.push(section('As the story goes on (the last that fits is what they say)', ...pages,
    buttons(
      button('＋ When a story flag…', () => set('pages', [...(n.pages ?? []), { if: { flag: allFlags()[0] ?? 'storyFlag' }, says: '…' }])),
      button('＋ When a quest…', () => set('pages', [...(n.pages ?? []), { if: { quest: { id: Object.keys(QUESTS)[0], state: 'done' } }, says: '…' }])),
    )));
  // ----- their day (a town with a brain) -----
  const town = TOWN_LIFE[S.map.id];
  if (town) {
    const mine = town.people[id];
    const placed = (S.map.npcs ?? []).find((q) => q.id === id);
    const saveDay = (patch) => {
      const e = ((TOWNLIFE_EDITS[S.map.id] ??= { people: {} }).people[id] ??= {});
      Object.assign(e, patch);
      town.people[id] = { ...(town.people[id] ?? {}), ...patch };
      clearTimeout(b.dayT);
      b.dayT = setTimeout(() => saveTownLife(S), 500);
      b.card(S);
    };
    if (!mine) kids.push(section('Their day', note(`${n.name} stands at their spot all day. Give them a day of their own in town:`),
      buttons(button('＋ A day of their own', () => saveDay({
        who: 'npc', home: { road: placed?.x ?? 0 }, job: { at: placed?.x ?? 0, from: 8, to: 18, kind: 'shop' },
        traits: { rhythm: 0.5, social: 0.6, diligence: 0.6, curiosity: 0.6, appetite: 0.5, cheer: 0.7, chatter: 0.6, brave: 0.5, homebody: 0.5, outdoorsy: 0.5 },
        likes: { food: ['bread', 'tea'], acts: ['chat', 'read'], places: [] }, bonds: {},
      })))));
    else {
      const job = mine.job ?? {};
      kids.push(section('Their day (they live it at their own spot)',
        slider('Starts work', { min: 4, max: 14, step: 1, get: () => job.from ?? 8, set: (v) => saveDay({ job: { ...job, from: v } }), fmt: (v) => `${v}:00` }),
        slider('Stops work', { min: 12, max: 24, step: 1, get: () => job.to ?? 18, set: (v) => saveDay({ job: { ...job, to: v } }), fmt: (v) => `${v}:00` }),
        row('At work they', select(Object.entries(JOBS), job.kind ?? 'shop', (v) => saveDay({ job: { ...job, kind: v } }))),
        row('They like doing', h('div', { class: 'chips' }, ACTS.map((a) => h('span', { class: 'chip' + ((mine.likes?.acts ?? []).includes(a) ? ' on' : ''), onClick: () => saveDay({ likes: { ...(mine.likes ?? {}), acts: (mine.likes?.acts ?? []).includes(a) ? mine.likes.acts.filter((q) => q !== a) : [...(mine.likes?.acts ?? []), a] } }) }, a)))),
        row('Their food', h('div', { class: 'chips' }, FOODS.map((a) => h('span', { class: 'chip' + ((mine.likes?.food ?? []).includes(a) ? ' on' : ''), onClick: () => saveDay({ likes: { ...(mine.likes ?? {}), food: (mine.likes?.food ?? []).includes(a) ? mine.likes.food.filter((q) => q !== a) : [...(mine.likes?.food ?? []), a] } }) }, a)))),
        slider('Chatty', { min: 0, max: 1, step: 0.05, get: () => mine.traits?.chatter ?? 0.6, set: (v) => saveDay({ traits: { ...(mine.traits ?? {}), chatter: v, social: v } }), fmt: (v) => `${Math.round(v * 100)}%` }),
        slider('Cheerful', { min: 0, max: 1, step: 0.05, get: () => mine.traits?.cheer ?? 0.7, set: (v) => saveDay({ traits: { ...(mine.traits ?? {}), cheer: v } }), fmt: (v) => `${Math.round(v * 100)}%` }),
      ));
    }
  }
  kids.push(buttons(button('↔ Move', move), button('Remove', remove, { kind: 'danger' })));
  return h('div', { class: 'piececard personcard' }, kids);
}
