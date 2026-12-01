// A sound picker for anything in the studio that plays a sound (a gadget's rule, a scene, a room): every game sound
// (audio/recipes.js) in friendly groups, a box to search them, and ▶ to hear one before you pick it. The jobs' own
// skill sounds stay out of it (they belong to their skills). The full list with where each is used: Assets.
import { RECIPES } from '../../../src/audio/recipes.js';
import { sfx } from '../../../src/audio/sfx.js';
import { unlock } from '../../../src/audio/engine.js';
import { h } from './ui.js';

const GROUPS = [
  ['Chimes and bells', /bell|chime|furin|gong|ting|musicBox|twinkle|sparkle/i],
  ['Little jingles', /^(levelup|questDone|questAccept|rareDrop|itemGet|jobUp|bossDefeated|tier|link|lockOn|heal|phase)$/],
  ['Around the room', /^(furnPlace|open|close|openPaper|openBag|click|cursor|buy|denied|cancel|skillUp|portal|plantSeed|buildHammer|woodCreak|cartCreak|cartStuck|kettle|pageFlutter|phoneBuzz|alarmFaint|clockBells|zipRide)|kettle/],
  ['Nature', /bird|cricket|owl|leaf|wave|gull|drip|hawk|wind|breeze|iceCreak|lake|snow|rock|quake|canyon|crane|turtle|gecko|hen|sheep|cow|mist|gust/i],
  ['Mochi and people', /^mochi|^emote|yawn|snore|chatter|crowd|Cheer|blip/],
  ['Creatures', /^mv|roar|enemyHurt|creature/],
  ['Fanfare and festival', /taiko|matsuri|yagura|fw|king|tana|hurdle|leap|sweet|hill|mt|mochiPound|fireworkFar/],
  ['Hits and magic', /hit|Hit|swing|Swing|thrust|crit|boom|stomp|crack|poof|zap|fire|ice|poison|holy|dark|meteor|cast|burst|buff|powerup|stun|freeze|arrow|crossbow|star|hook|bellbonk|pillar|aegis/],
  ['Moving', /step|Step|jump|land|Land|climb|dash|blink|mount|bunHop|glide|splash|dive|swish|whoosh|plop/i],
];
// (the jobs' own skill sounds: two or three lowercase letters then a word, like tmwave, ecring)
const JOB = /^[a-z]{2}[a-z]+$/;
const JOB_PRE = /^(tm|ec|mm|sv|sf|ph|sb|bw|tp|tg|tc|ms)/;

let grouped = null;
export function soundGroups() {
  if (grouped) return grouped;
  grouped = new Map(GROUPS.map(([g]) => [g, []]));
  grouped.set('Everything else', []);
  for (const name of Object.keys(RECIPES)) {
    if (name.includes('~')) continue;
    if (JOB.test(name) && JOB_PRE.test(name)) continue;
    const g = GROUPS.find(([, re]) => re.test(name))?.[0] ?? 'Everything else';
    grouped.get(g).push(name);
  }
  for (const list of grouped.values()) list.sort((a, b) => a.localeCompare(b));
  return grouped;
}

// Plays one now (the first click also wakes the page's sound).
export function hear(name) {
  unlock();
  setTimeout(() => sfx(name), 30);
}

// A select of every sound in its group, a search box that narrows it, and ▶. `onPick(name)` on a change.
export function soundPicker(value, onPick, { search = true } = {}) {
  const sel = h('select', { style: { flex: '1', minWidth: '0' } });
  const fill = (q = '') => {
    sel.replaceChildren();
    for (const [g, list] of soundGroups()) {
      const shown = list.filter((n) => !q || n.toLowerCase().includes(q) || g.toLowerCase().includes(q));
      if (shown.length) sel.append(h('optgroup', { label: g }, ...shown.map((n) => h('option', { value: n, selected: n === value }, n))));
    }
    if (value && !RECIPES[value]) sel.prepend(h('option', { value, selected: true }, `${value} (gone)`));
  };
  fill();
  sel.addEventListener('change', () => {
    hear(sel.value);
    onPick(sel.value);
  });
  const play = h('button', { class: 'btn tiny', title: 'Hear it', onClick: () => hear(sel.value) }, '▶');
  const box = search ? h('input', { type: 'search', placeholder: 'find…', style: { width: '64px' } }) : null;
  box?.addEventListener('input', () => fill(box.value.trim().toLowerCase()));
  return h('div', { class: 'row soundpick', style: { gap: '4px' } }, box, sel, play);
}
