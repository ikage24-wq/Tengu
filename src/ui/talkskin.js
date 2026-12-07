// Every person's own talk look (2026-12-02, the player picked "their own things", after "the text box and name tags
// are so generic, make a rule to never add generic stuff"; then "it should be a face portrait" and "make sure text never
// goes out of the bubble or name tag"). A person's chat window is made of something of theirs (Mira's guidebook page,
// Malvina's villain scroll, Kestrel's carved board, Lulu's salon mirror card, Pip's shop ledger, Posy's party
// invitation, Clover's song sheet...), with their face close up, their motif and their own lettering; their name tag
// and speech bubbles match. The Sprout people's are picked by hand (SKINS); everyone else's is built from their own
// things (their role, their town, their colours), never a bare default (skinFor).
//
// Text always fits: tagLayout and bubbleLayout size the box to the words in the skin's own lettering (shrinking a
// little, then wrapping or widening), and tests/talkskin.test.js holds every person's name and lines to it.
import { NPCS } from '../data/npcs.js';

const TAU = Math.PI * 2;
// ---------- colours ----------
const hexToRgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const rgbToHex = (r) => `#${r.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('')}`;
const mix = (a, b, t) => rgbToHex(hexToRgb(a).map((v, i) => v + (hexToRgb(b)[i] - v) * t));
// a palette from one colour: paper light, the main tone, a darker trim, the ink
const palOf = (c) => ({ light: mix(c, '#ffffff', 0.78), main: mix(c, '#ffffff', 0.25), dark: mix(c, '#3a2a4a', 0.35), ink: mix(c, '#2a1a3a', 0.65) });

// ---------- the hand-picked Sprout skins ----------
// paper: what their window is made of; motif: their little symbol; font: their name's lettering; body: the lettering of
// their words in bubbles (readable small); pal: their colours.
export const SKINS = {
  mira: { paper: 'guidebook', motif: 'mappin', font: 'Mali', body: 'Mali', pal: { light: '#fffaf0', main: '#bff0d2', dark: '#5eb48c', ink: '#2e6a54' } },
  malvina: { paper: 'scroll', motif: 'moon', font: '"Cherry Swash"', body: 'Lora', pal: { light: '#f4e8d6', main: '#c8aaf0', dark: '#6a3e9a', ink: '#3a1a5a' } },
  kestrel: { paper: 'wood', motif: 'target', font: 'Alegreya', body: 'Alegreya', pal: { light: '#f2e6d0', main: '#a6dca0', dark: '#6e4a2e', ink: '#3e2a1a' } },
  lulu: { paper: 'mirror', motif: 'bow', font: 'Parisienne', body: 'Lora', bodyStyle: 'italic', pal: { light: '#fff0fa', main: '#f6c6e6', dark: '#c86aa8', ink: '#7a2a5e' } },
  pip: { paper: 'ledger', motif: 'coin', font: 'Fraunces', body: 'Fraunces', pal: { light: '#fffbf0', main: '#ffd8b0', dark: '#d8783a', ink: '#6a3a1a' } },
  posy: { paper: 'invite', motif: 'confetti', font: 'Mali', body: 'Mali', pal: { light: '#fff4fa', main: '#ffc8e0', dark: '#e0659f', ink: '#8a2a5a' } },
  clover: { paper: 'songsheet', motif: 'note', font: 'Lora', fontStyle: 'italic', body: 'Lora', pal: { light: '#fbfff4', main: '#d8f2c0', dark: '#6aa85a', ink: '#2e5a2a' } },
  poppy: { paper: 'letter', motif: 'heart', font: 'Fraunces', fontStyle: 'italic', body: 'Fraunces', pal: { light: '#fff6f0', main: '#ffc8c8', dark: '#e0607a', ink: '#7a2a3a' } },
};
// The guild's sixteen adventurers (data/adventurers.js), each from their own story: Bram's stew-stained recipe card,
// Maribel's gingham tea towel, Vesper's boss notebook, Rory's tall-tale poster, Jett's torn-off page, Lyra's song
// sheet, Ottilie's open book, Gideon's banknote, Arlo's carved board (like Bram's), Dulcie's nap cloud, Scarlett's
// racing flag, Delphine's sea chart, Milo's apology letter, Hattie's stitched patch, Thea's sketchbook, Fennick's
// treasure map.
export const ADV_SKINS = {
  bram: { paper: 'recipe', motif: 'shield', font: 'Alegreya', body: 'Alegreya', pal: { light: '#fbf3e4', main: '#e8c49a', dark: '#8a5a32', ink: '#4a2e1a' } },
  maribel: { paper: 'linen', motif: 'cup', font: 'Lora', fontStyle: 'italic', body: 'Lora', pal: { light: '#f6fbfa', main: '#bfe6e0', dark: '#3a9a90', ink: '#24564f' } },
  vesper: { paper: 'notebook', motif: 'eclipse', font: 'Fraunces', body: 'Fraunces', pal: { light: '#f6f4fb', main: '#c9b4ee', dark: '#4a3a78', ink: '#2a2048' } },
  rory: { paper: 'poster', motif: 'flame', font: '"Cherry Swash"', body: 'Fraunces', pal: { light: '#fff4e0', main: '#ffc27a', dark: '#d0582a', ink: '#6e2a12' } },
  jett: { paper: 'torn', motif: 'bolt', font: 'Mali', body: 'Mali', pal: { light: '#f4f6fc', main: '#c4d0f0', dark: '#c8344a', ink: '#2a2a48' } },
  lyra: { paper: 'songsheet', motif: 'note', font: 'Lora', fontStyle: 'italic', body: 'Lora', bodyStyle: 'italic', pal: { light: '#fffbea', main: '#ffe6a0', dark: '#3e9a5a', ink: '#2a5a34' } },
  ottilie: { paper: 'book', motif: 'web', font: 'Lora', body: 'Lora', pal: { light: '#fbf8f2', main: '#cfc6ec', dark: '#5a4a98', ink: '#30285a' } },
  gideon: { paper: 'banknote', motif: 'coin', font: 'Fraunces', fontStyle: 'italic', body: 'Fraunces', pal: { light: '#f0f8f0', main: '#b4dcc4', dark: '#2e6a54', ink: '#1a3e30' } },
  arlo: { paper: 'wood', motif: 'shield', font: 'Alegreya', body: 'Alegreya', pal: { light: '#f4e6d4', main: '#f0c090', dark: '#7a4a2b', ink: '#3e2614' } },
  dulcie: { paper: 'cloud', motif: 'moth', font: 'Mali', body: 'Mali', pal: { light: '#fbf6ff', main: '#e6d6fa', dark: '#9a7ad8', ink: '#4e3a7a' } },
  scarlett: { paper: 'checker', motif: 'feather', font: 'Alegreya', fontStyle: 'italic', body: 'Alegreya', pal: { light: '#fff8f0', main: '#ffd0b0', dark: '#d83a4a', ink: '#6a1a24' } },
  delphine: { paper: 'chart', motif: 'fish', font: 'Mali', body: 'Mali', pal: { light: '#f0fafc', main: '#a8dcec', dark: '#2a88a8', ink: '#1a4a5e' } },
  milo: { paper: 'letter', motif: 'drop', font: 'Mali', body: 'Mali', pal: { light: '#f4f8fc', main: '#cfe0f2', dark: '#6a8ab0', ink: '#34465e' } },
  hattie: { paper: 'patch', motif: 'sword', font: 'Mali', body: 'Mali', pal: { light: '#fff6ea', main: '#ffcf9a', dark: '#e0702a', ink: '#6a2e0e' } },
  thea: { paper: 'sketch', motif: 'pencil', font: 'Mali', fontStyle: 'italic', body: 'Mali', pal: { light: '#fdfdf8', main: '#c8ecd0', dark: '#e0709a', ink: '#3a4a3e' } },
  fennick: { paper: 'treasure', motif: 'gem', font: 'Fraunces', body: 'Fraunces', pal: { light: '#f8eed8', main: '#e8d0a0', dark: '#6a4a7a', ink: '#3a2a3e' } },
};
// An adventurer's look by their id, or a guest's (anyone else on the guild's books) from their colour.
export const advSkin = (id, color = null) => ADV_SKINS[id] ?? folkSkin(`adv:${id}`, color ?? '#9ab8e8', null);
// What each kind of work keeps about them, for everyone else's skin: the paper and the motif.
const BY_ROLE = {
  guide: ['guidebook', 'mappin'], shop: ['ledger', 'coin'], stylist: ['mirror', 'bow'], instructor: ['wood', 'star'], dungeon: ['stone', 'key'],
  stable: ['songsheet', 'note'], builder: ['wood', 'hammer'], mochikeeper: ['invite', 'mochi'], board: ['invite', 'confetti'], ferry: ['chart', 'anchor'],
  derby: ['chart', 'fish'], sweetheart: ['letter', 'heart'], auction: ['banknote', 'coin'], guild: ['wood', 'shield'], trade: ['banknote', 'coin'],
  inn: ['wood', 'cup'], rumor: ['scroll', 'quill'], cards: ['invite', 'card'], night: ['scroll', 'moon'],
};
const BY_TOWN_FONT = ['Mali', 'Fraunces', 'Lora', 'Alegreya', '"Cherry Swash"'];
const cache = new Map();
// A person's skin: hand-picked, or built from who they are.
export function skinFor(id, fallbackColor = null) {
  // (a person's own talk look picked in the studio's People maker, `talk: { paper, motif, font, body, color }`, first)
  const own = NPCS[id]?.talk;
  if (own) {
    const key = `own:${id}:${JSON.stringify(own)}`;
    if (!cache.has(key)) cache.set(key, { paper: own.paper ?? 'letter', motif: own.motif ?? 'star', font: own.font ?? 'Mali', body: own.body ?? (own.font === '"Cherry Swash"' || own.font === 'Parisienne' ? 'Lora' : own.font ?? 'Mali'), pal: palOf(own.color ?? NPCS[id]?.look?.outfitColor ?? fallbackColor ?? '#c9a6ff') });
    return cache.get(key);
  }
  if (SKINS[id]) return SKINS[id];
  if (cache.has(id)) return cache.get(id);
  const n = NPCS[id];
  const [paper, motif] = BY_ROLE[n?.role] ?? ['letter', 'star'];
  const col = n?.look?.outfitColor ?? fallbackColor ?? '#c9a6ff';
  let h = 0;
  for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const font = BY_TOWN_FONT[h % BY_TOWN_FONT.length];
  const s = { paper, motif, font, body: font === '"Cherry Swash"' ? 'Lora' : font, pal: palOf(col) };
  cache.set(id, s);
  return s;
}
// A resident's skin (the townsfolk with a brain): from their outfit colour and their job.
const FOLK_MOTIF = { lamps: 'flame', mail: 'letter', animals: 'egg', heave: 'rope', archery: 'target', play: 'star' };
export function folkSkin(id, color, jobKind = null) {
  const key = `folk:${id}`;
  if (cache.has(key)) return cache.get(key);
  let h = 0;
  for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const font = ['Mali', 'Fraunces', 'Lora', 'Alegreya'][h % 4];
  const s = { paper: 'letter', motif: FOLK_MOTIF[jobKind] ?? 'star', font, body: font, pal: palOf(color ?? '#c9a6ff') };
  cache.set(key, s);
  return s;
}
// The colours the rows drawn on a person's window use (choice rows, cards, buttons), from their own palette.
export const themeOf = (skin) => (skin.theme ??= { main: mix(skin.pal.dark, skin.pal.main, 0.35), light: skin.pal.main, dark: skin.pal.dark, ink: skin.pal.ink });
const fontOf = (skin, size, which = 'font') => {
  const style = (which === 'font' ? skin.fontStyle : skin.bodyStyle) ?? '';
  const fam = which === 'font' ? skin.font : skin.body;
  const weight = fam === 'Parisienne' ? '400' : '700';
  // (a thin script reads small: drawn a size up so it holds its own beside the others)
  const px = fam === 'Parisienne' ? Math.round(size * 1.35 * 2) / 2 : size;
  return `${style} ${weight} ${px}px ${fam}, Nunito, sans-serif`.trim();
};
// What each paper's tag and bubble are like.
const PAPER = {
  guidebook: { tag: 'luggage', bubble: 'round' }, scroll: { tag: 'banner', bubble: 'spiky' }, wood: { tag: 'plaque', bubble: 'square' },
  mirror: { tag: 'bowpill', bubble: 'heart' }, ledger: { tag: 'receipt', bubble: 'ticket' }, invite: { tag: 'ticket', bubble: 'round' },
  songsheet: { tag: 'notepill', bubble: 'cloud' }, chart: { tag: 'rope', bubble: 'round' }, letter: { tag: 'envelope', bubble: 'round' },
  banknote: { tag: 'stamp', bubble: 'square' }, stone: { tag: 'plaque', bubble: 'square' },
  recipe: { tag: 'ticket', bubble: 'square' }, linen: { tag: 'pill', bubble: 'round' }, notebook: { tag: 'plaque', bubble: 'square' },
  poster: { tag: 'banner', bubble: 'spiky' }, torn: { tag: 'luggage', bubble: 'spiky' }, book: { tag: 'pill', bubble: 'round' },
  cloud: { tag: 'pill', bubble: 'cloud' }, checker: { tag: 'banner', bubble: 'square' }, patch: { tag: 'ticket', bubble: 'round' },
  sketch: { tag: 'luggage', bubble: 'cloud' }, treasure: { tag: 'banner', bubble: 'square' },
};

// ---------- motifs ----------
export function motif(ctx, kind, x, y, r, skin, t = 0) {
  const P = skin.pal;
  ctx.save();
  ctx.translate(x, y);
  ctx.lineWidth = Math.max(0.8, r * 0.18);
  const fill = (c) => {
    ctx.fillStyle = c;
    ctx.fill();
  };
  ctx.beginPath();
  switch (kind) {
    case 'mappin':
      ctx.moveTo(0, r);
      ctx.bezierCurveTo(-r * 1.1, -r * 0.1, -r * 0.7, -r, 0, -r);
      ctx.bezierCurveTo(r * 0.7, -r, r * 1.1, -r * 0.1, 0, r);
      fill('#e05a5a');
      ctx.beginPath();
      ctx.arc(0, -r * 0.35, r * 0.32, 0, TAU);
      fill('#ffffff');
      break;
    case 'moon':
      ctx.arc(0, 0, r, 0, TAU);
      fill('#ffd86a');
      ctx.beginPath();
      ctx.arc(r * 0.45, -r * 0.3, r * 0.82, 0, TAU);
      fill(skin.darkPaper ? P.light : '#ffffff');
      break;
    case 'target':
      for (const [k, c] of [[1, '#ffffff'], [0.72, '#f07070'], [0.46, '#ffffff'], [0.22, '#cc4a5a']]) {
        ctx.beginPath();
        ctx.arc(0, 0, r * k, 0, TAU);
        fill(c);
      }
      break;
    case 'bow':
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(s * r * 1.5, -r * 1.1, s * r * 1.3, r * 0.6);
        ctx.closePath();
        fill('#ff8fc0');
      }
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.35, 0, TAU);
      fill('#e0659f');
      break;
    case 'coin':
      ctx.arc(0, 0, r, 0, TAU);
      fill('#ffd860');
      ctx.strokeStyle = '#b07a20';
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.6, 0, TAU);
      ctx.stroke();
      break;
    case 'confetti':
      [['#ff8fc0', -0.6, -0.4], ['#ffd86a', 0.5, -0.6], ['#8fd3ff', 0.2, 0.5], ['#b8f0a8', -0.5, 0.5]].forEach(([c, dx, dy], i) => {
        ctx.save();
        ctx.translate(dx * r, dy * r);
        ctx.rotate(i + t);
        ctx.fillStyle = c;
        ctx.fillRect(-r * 0.3, -r * 0.15, r * 0.6, r * 0.3);
        ctx.restore();
      });
      break;
    case 'note':
      ctx.ellipse(-r * 0.3, r * 0.45, r * 0.4, r * 0.3, -0.4, 0, TAU);
      fill(P.ink);
      ctx.fillStyle = P.ink;
      ctx.fillRect(r * 0.05, -r * 0.9, r * 0.16, r * 1.35);
      ctx.beginPath();
      ctx.moveTo(r * 0.2, -r * 0.9);
      ctx.quadraticCurveTo(r * 0.9, -r * 0.6, r * 0.6, 0);
      ctx.lineWidth = r * 0.22;
      ctx.strokeStyle = P.ink;
      ctx.stroke();
      break;
    case 'heart':
      ctx.moveTo(0, r);
      ctx.bezierCurveTo(-r * 1.6, -r * 0.2, -r * 0.6, -r * 1.4, 0, -r * 0.4);
      ctx.bezierCurveTo(r * 0.6, -r * 1.4, r * 1.6, -r * 0.2, 0, r);
      fill('#ff7a9a');
      break;
    case 'anchor':
      ctx.strokeStyle = P.ink;
      ctx.lineWidth = r * 0.22;
      ctx.moveTo(0, -r);
      ctx.lineTo(0, r);
      ctx.moveTo(-r * 0.5, -r * 0.4);
      ctx.lineTo(r * 0.5, -r * 0.4);
      ctx.moveTo(-r * 0.8, r * 0.3);
      ctx.quadraticCurveTo(0, r * 1.3, r * 0.8, r * 0.3);
      ctx.stroke();
      break;
    case 'fish':
      ctx.ellipse(0, 0, r, r * 0.55, 0, 0, TAU);
      fill('#8fd3ff');
      ctx.beginPath();
      ctx.moveTo(r * 0.8, 0);
      ctx.lineTo(r * 1.4, -r * 0.5);
      ctx.lineTo(r * 1.4, r * 0.5);
      fill('#8fd3ff');
      break;
    case 'flame':
      ctx.moveTo(0, -r);
      ctx.quadraticCurveTo(r * 0.9, 0, 0, r);
      ctx.quadraticCurveTo(-r * 0.9, 0, 0, -r);
      fill('#ffb040');
      break;
    case 'letter':
      ctx.rect(-r, -r * 0.65, r * 2, r * 1.3);
      fill('#fffaf0');
      ctx.strokeStyle = P.ink;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-r, -r * 0.65);
      ctx.lineTo(0, r * 0.1);
      ctx.lineTo(r, -r * 0.65);
      ctx.stroke();
      break;
    case 'mochi':
      ctx.ellipse(0, r * 0.15, r, r * 0.75, 0, 0, TAU);
      fill('#fff6f8');
      ctx.strokeStyle = P.dark;
      ctx.stroke();
      ctx.fillStyle = P.ink;
      ctx.fillRect(-r * 0.4, 0, r * 0.15, r * 0.15);
      ctx.fillRect(r * 0.25, 0, r * 0.15, r * 0.15);
      break;
    case 'shield':
      ctx.moveTo(0, -r);
      ctx.quadraticCurveTo(r * 0.5, -r * 0.7, r * 0.9, -r * 0.8);
      ctx.quadraticCurveTo(r * 0.95, r * 0.4, 0, r);
      ctx.quadraticCurveTo(-r * 0.95, r * 0.4, -r * 0.9, -r * 0.8);
      ctx.quadraticCurveTo(-r * 0.5, -r * 0.7, 0, -r);
      fill(P.dark);
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.55);
      ctx.quadraticCurveTo(r * 0.55, r * 0.2, 0, r * 0.6);
      ctx.quadraticCurveTo(-r * 0.55, r * 0.2, 0, -r * 0.55);
      fill('#ffd86a');
      break;
    case 'cup':
      ctx.moveTo(-r * 0.8, -r * 0.3);
      ctx.lineTo(r * 0.6, -r * 0.3);
      ctx.quadraticCurveTo(r * 0.6, r * 0.8, -r * 0.1, r * 0.8);
      ctx.quadraticCurveTo(-r * 0.8, r * 0.8, -r * 0.8, -r * 0.3);
      fill('#ffffff');
      ctx.strokeStyle = P.dark;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(r * 0.68, r * 0.15, r * 0.28, -1.4, 1.4);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-r * 0.25, -r * 0.5);
      ctx.quadraticCurveTo(-r * 0.5, -r * 0.8, -r * 0.2, -r * 1.05);
      ctx.strokeStyle = P.main;
      ctx.stroke();
      break;
    case 'eclipse':
      ctx.arc(0, 0, r, 0, TAU);
      fill('#ffd86a');
      ctx.beginPath();
      ctx.arc(r * 0.25, -r * 0.15, r * 0.85, 0, TAU);
      fill(P.ink);
      break;
    case 'bolt':
      ctx.moveTo(r * 0.3, -r);
      ctx.lineTo(-r * 0.6, r * 0.15);
      ctx.lineTo(-r * 0.05, r * 0.15);
      ctx.lineTo(-r * 0.3, r);
      ctx.lineTo(r * 0.65, -r * 0.2);
      ctx.lineTo(r * 0.1, -r * 0.2);
      ctx.closePath();
      fill('#ffd040');
      ctx.strokeStyle = P.dark;
      ctx.lineWidth = Math.max(0.6, r * 0.1);
      ctx.stroke();
      break;
    case 'web':
      ctx.strokeStyle = P.dark;
      ctx.lineWidth = Math.max(0.5, r * 0.1);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * TAU;
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      for (const k of [0.4, 0.75]) {
        for (let i = 0; i <= 6; i++) {
          const a = (i / 6) * TAU;
          ctx[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r * k, Math.sin(a) * r * k);
        }
      }
      ctx.stroke();
      break;
    case 'moth':
      for (const sd of [-1, 1]) {
        ctx.beginPath();
        ctx.ellipse(sd * r * 0.5, -r * 0.15, r * 0.55, r * 0.42, sd * 0.5, 0, TAU);
        fill('#e6d6fa');
        ctx.beginPath();
        ctx.ellipse(sd * r * 0.38, r * 0.4, r * 0.32, r * 0.26, -sd * 0.4, 0, TAU);
        fill('#c9b4ee');
      }
      ctx.beginPath();
      ctx.ellipse(0, r * 0.05, r * 0.14, r * 0.5, 0, 0, TAU);
      fill(P.ink);
      break;
    case 'feather':
      ctx.moveTo(-r * 0.7, r * 0.9);
      ctx.quadraticCurveTo(-r * 0.6, -r * 0.4, r * 0.8, -r);
      ctx.quadraticCurveTo(r * 0.5, r * 0.3, -r * 0.7, r * 0.9);
      fill('#ffb040');
      ctx.beginPath();
      ctx.moveTo(-r * 0.8, r);
      ctx.quadraticCurveTo(0, 0, r * 0.7, -r * 0.85);
      ctx.strokeStyle = P.dark;
      ctx.lineWidth = Math.max(0.5, r * 0.1);
      ctx.stroke();
      break;
    case 'drop':
      ctx.moveTo(0, -r);
      ctx.quadraticCurveTo(r * 0.85, r * 0.1, r * 0.6, r * 0.5);
      ctx.arc(0, r * 0.35, r * 0.62, 0.25, Math.PI - 0.25);
      ctx.quadraticCurveTo(-r * 0.85, r * 0.1, 0, -r);
      fill('#8fd3ff');
      ctx.beginPath();
      ctx.arc(-r * 0.2, r * 0.35, r * 0.15, 0, TAU);
      fill('#ffffff');
      break;
    case 'sword':
      ctx.save();
      ctx.rotate(-0.7);
      ctx.fillStyle = '#e6ecf4';
      ctx.fillRect(-r * 0.14, -r * 1.05, r * 0.28, r * 1.35);
      ctx.fillStyle = P.dark;
      ctx.fillRect(-r * 0.5, r * 0.28, r, r * 0.2);
      ctx.fillRect(-r * 0.1, r * 0.45, r * 0.2, r * 0.5);
      ctx.restore();
      break;
    case 'pencil':
      ctx.save();
      ctx.rotate(-0.7);
      ctx.fillStyle = '#ffd040';
      ctx.fillRect(-r * 0.22, -r * 0.8, r * 0.44, r * 1.3);
      ctx.fillStyle = '#ff9ab8';
      ctx.fillRect(-r * 0.22, -r * 1, r * 0.44, r * 0.25);
      ctx.beginPath();
      ctx.moveTo(-r * 0.22, r * 0.5);
      ctx.lineTo(r * 0.22, r * 0.5);
      ctx.lineTo(0, r);
      ctx.fillStyle = '#f6d8b0';
      ctx.fill();
      ctx.restore();
      break;
    case 'gem':
      ctx.moveTo(-r * 0.8, -r * 0.25);
      ctx.lineTo(-r * 0.4, -r * 0.75);
      ctx.lineTo(r * 0.4, -r * 0.75);
      ctx.lineTo(r * 0.8, -r * 0.25);
      ctx.lineTo(0, r * 0.85);
      ctx.closePath();
      fill('#8ae0d8');
      ctx.beginPath();
      ctx.moveTo(-r * 0.4, -r * 0.75);
      ctx.lineTo(-r * 0.15, -r * 0.25);
      ctx.lineTo(-r * 0.8, -r * 0.25);
      fill('#d0fff8');
      break;
    default: {
      // a star (and the rest: shield, hammer, cup, quill, card, key, egg, rope, sword drawn as their star until they
      // have their own; each still in the person's colours)
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * TAU - Math.PI / 2;
        const rad = i % 2 ? r * 0.45 : r;
        ctx[i ? 'lineTo' : 'moveTo'](Math.cos(a) * rad, Math.sin(a) * rad);
      }
      ctx.closePath();
      fill(kind === 'egg' ? '#bfe6ff' : '#ffd86a');
    }
  }
  ctx.restore();
}

// ---------- the papers (the chat window's body) ----------
const rr = (ctx, x, y, w, h, r) => {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
};
const lin = (ctx, x0, y0, x1, y1, stops) => {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [o, c] of stops) g.addColorStop(o, c);
  return g;
};
// `margin`: where a ledger's red margin runs (the talk window keeps it clear of the face; a shop puts it after the cups).
export function drawPaper(ctx, skin, x, y, w, h, t = 0, { margin = 100 } = {}) {
  const P = skin.pal;
  ctx.save();
  ctx.fillStyle = 'rgba(40,20,60,0.22)';
  rr(ctx, x + 3, y + 4, w, h, 6);
  ctx.fill();
  switch (skin.paper) {
    case 'scroll':
      ctx.fillStyle = lin(ctx, 0, y, 0, y + h, [[0, P.light], [1, mix(P.light, '#c8a878', 0.35)]]);
      rr(ctx, x + 8, y, w - 16, h, 3);
      ctx.fill();
      for (const ex of [x, x + w]) {
        ctx.fillStyle = lin(ctx, ex - 8, 0, ex + 8, 0, [[0, mix(P.light, '#000000', 0.2)], [0.5, mix(P.light, '#ffffff', 0.2)], [1, mix(P.light, '#000000', 0.2)]]);
        rr(ctx, ex - 8, y - 5, 16, h + 10, 8);
        ctx.fill();
      }
      ctx.strokeStyle = P.dark;
      ctx.lineWidth = 1.5;
      rr(ctx, x + 13, y + 5, w - 26, h - 10, 2);
      ctx.stroke();
      for (let k = 0; k < 10; k++) motif(ctx, 'star', x + 30 + ((k * 73) % (w - 60)), y + 10 + ((k * 41) % (h - 20)), 1.6, skin);
      break;
    case 'wood':
      ctx.fillStyle = lin(ctx, 0, y, 0, y + h, [[0, '#fbe2c0'], [0.5, '#e8bf8e'], [1, '#cf9a68']]);
      rr(ctx, x, y, w, h, 5);
      ctx.fill();
      ctx.strokeStyle = 'rgba(122,82,54,0.28)';
      ctx.lineWidth = 0.8;
      for (let k = 1; k < h / 14; k++) {
        ctx.beginPath();
        ctx.moveTo(x + 4, y + k * 14);
        ctx.bezierCurveTo(x + w * 0.3, y + k * 14 + 2, x + w * 0.7, y + k * 14 - 2, x + w - 4, y + k * 14);
        ctx.stroke();
      }
      ctx.strokeStyle = P.dark;
      ctx.lineWidth = 2.5;
      rr(ctx, x + 1, y + 1, w - 2, h - 2, 5);
      ctx.stroke();
      for (const [nx, ny] of [[x + 7, y + 7], [x + w - 7, y + 7], [x + 7, y + h - 7], [x + w - 7, y + h - 7]]) {
        ctx.beginPath();
        ctx.arc(nx, ny, 2, 0, TAU);
        ctx.fillStyle = '#7a8498';
        ctx.fill();
      }
      break;
    case 'mirror':
      ctx.fillStyle = lin(ctx, x, y, x + w, y + h, [[0, P.light], [1, P.main]]);
      rr(ctx, x, y, w, h, 14);
      ctx.fill();
      ctx.strokeStyle = P.dark;
      ctx.lineWidth = 2;
      rr(ctx, x + 3, y + 3, w - 6, h - 6, 12);
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.beginPath();
      ctx.moveTo(x + w * 0.55, y + 4);
      ctx.lineTo(x + w * 0.62, y + 4);
      ctx.lineTo(x + w * 0.5, y + h - 4);
      ctx.lineTo(x + w * 0.43, y + h - 4);
      ctx.fill();
      motif(ctx, 'bow', x + w / 2, y + 2, 6, skin);
      break;
    case 'ledger':
      ctx.fillStyle = P.light;
      rr(ctx, x, y, w, h, 3);
      ctx.fill();
      ctx.strokeStyle = 'rgba(120,160,200,0.35)';
      ctx.lineWidth = 0.7;
      for (let ly = y + 16; ly < y + h - 4; ly += 11) {
        ctx.beginPath();
        ctx.moveTo(x + 4, ly);
        ctx.lineTo(x + w - 4, ly);
        ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(220,80,80,0.5)';
      ctx.beginPath();
      ctx.moveTo(x + margin, y + 2);
      ctx.lineTo(x + margin, y + h - 2);
      ctx.stroke();
      ctx.strokeStyle = P.dark;
      ctx.lineWidth = 1.6;
      rr(ctx, x, y, w, h, 3);
      ctx.stroke();
      break;
    case 'invite':
      ctx.fillStyle = lin(ctx, 0, y, 0, y + h, [[0, '#ffffff'], [1, P.light]]);
      rr(ctx, x, y, w, h, 8);
      ctx.fill();
      ctx.strokeStyle = P.dark;
      ctx.setLineDash([4, 3]);
      ctx.lineWidth = 1.4;
      rr(ctx, x + 4, y + 4, w - 8, h - 8, 6);
      ctx.stroke();
      ctx.setLineDash([]);
      for (let k = 0; k < 14; k++) motif(ctx, 'confetti', x + 14 + ((k * 67) % (w - 28)), y + 8 + ((k * 31) % (h - 16)), 3, skin, k);
      break;
    case 'songsheet':
      ctx.fillStyle = P.light;
      rr(ctx, x, y, w, h, 6);
      ctx.fill();
      ctx.strokeStyle = 'rgba(90,140,80,0.28)';
      ctx.lineWidth = 0.7;
      for (let s = 0; s < 2; s++) for (let k = 0; k < 5; k++) {
        const ly = y + 18 + s * (h / 2) + k * 4;
        ctx.beginPath();
        ctx.moveTo(x + 6, ly);
        ctx.lineTo(x + w - 6, ly);
        ctx.stroke();
      }
      ctx.strokeStyle = P.dark;
      ctx.lineWidth = 1.6;
      rr(ctx, x, y, w, h, 6);
      ctx.stroke();
      break;
    case 'chart':
      ctx.fillStyle = lin(ctx, 0, y, 0, y + h, [[0, '#f6f0dc'], [1, '#e6dcc0']]);
      rr(ctx, x, y, w, h, 4);
      ctx.fill();
      ctx.save();
      rr(ctx, x, y, w, h, 4);
      ctx.clip();
      ctx.strokeStyle = 'rgba(80,120,170,0.25)';
      for (let k = 0; k < 6; k++) {
        ctx.beginPath();
        ctx.arc(x + w - 40, y + h / 2, 10 + k * 14, 0, TAU);
        ctx.stroke();
      }
      ctx.restore();
      ctx.strokeStyle = P.dark;
      ctx.lineWidth = 1.6;
      rr(ctx, x, y, w, h, 4);
      ctx.stroke();
      break;
    case 'banknote':
      ctx.fillStyle = lin(ctx, x, y, x + w, y + h, [[0, '#f0f8ec'], [1, P.light]]);
      rr(ctx, x, y, w, h, 3);
      ctx.fill();
      ctx.strokeStyle = P.dark;
      ctx.lineWidth = 1;
      for (let k = 0; k < 3; k++) {
        rr(ctx, x + 3 + k * 3, y + 3 + k * 3, w - 6 - k * 6, h - 6 - k * 6, 3);
        ctx.stroke();
      }
      break;
    case 'recipe': {
      // a recipe card from Bram's stew box: a red rule at the head, blue lines, a soft stew stain
      ctx.fillStyle = P.light;
      rr(ctx, x, y, w, h, 4);
      ctx.fill();
      ctx.strokeStyle = 'rgba(110,150,200,0.3)';
      ctx.lineWidth = 0.7;
      for (let ly = y + 30; ly < y + h - 4; ly += 11) {
        ctx.beginPath();
        ctx.moveTo(x + 6, ly);
        ctx.lineTo(x + w - 6, ly);
        ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(220,80,80,0.55)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(x + 6, y + 22);
      ctx.lineTo(x + w - 6, y + 22);
      ctx.stroke();
      ctx.fillStyle = 'rgba(190,130,70,0.12)';
      ctx.beginPath();
      ctx.ellipse(x + w - 60, y + h - 26, 22, 16, 0.3, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = P.dark;
      ctx.lineWidth = 1.6;
      rr(ctx, x, y, w, h, 4);
      ctx.stroke();
      break;
    }
    case 'linen': {
      // Maribel's tea towel: soft cloth with a gingham border
      ctx.fillStyle = P.light;
      rr(ctx, x, y, w, h, 7);
      ctx.fill();
      ctx.save();
      rr(ctx, x, y, w, h, 7);
      ctx.clip();
      ctx.fillStyle = P.main;
      ctx.globalAlpha = 0.55;
      for (let k = 0; k < w; k += 8) {
        ctx.fillRect(x + k, y, 4, 7);
        ctx.fillRect(x + k, y + h - 7, 4, 7);
      }
      for (let k = 0; k < h; k += 8) {
        ctx.fillRect(x, y + k, 7, 4);
        ctx.fillRect(x + w - 7, y + k, 7, 4);
      }
      ctx.restore();
      ctx.strokeStyle = P.dark;
      ctx.setLineDash([2, 2]);
      ctx.lineWidth = 1;
      rr(ctx, x + 9, y + 9, w - 18, h - 18, 4);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.lineWidth = 1.6;
      rr(ctx, x, y, w, h, 7);
      ctx.stroke();
      break;
    }
    case 'notebook': {
      // Vesper's boss notebook: grid paper, the dark cover showing round it, an elastic band
      ctx.fillStyle = P.dark;
      rr(ctx, x - 3, y - 2, w + 6, h + 4, 6);
      ctx.fill();
      ctx.fillStyle = P.light;
      rr(ctx, x + 2, y + 1, w - 4, h - 2, 3);
      ctx.fill();
      ctx.strokeStyle = 'rgba(90,80,140,0.14)';
      ctx.lineWidth = 0.6;
      for (let gx = x + 8; gx < x + w - 2; gx += 8) {
        ctx.beginPath();
        ctx.moveTo(gx, y + 2);
        ctx.lineTo(gx, y + h - 2);
        ctx.stroke();
      }
      for (let gy = y + 8; gy < y + h - 2; gy += 8) {
        ctx.beginPath();
        ctx.moveTo(x + 3, gy);
        ctx.lineTo(x + w - 3, gy);
        ctx.stroke();
      }
      ctx.fillStyle = P.main;
      ctx.fillRect(x + w - 40, y - 2, 6, h + 4);
      break;
    }
    case 'poster': {
      // Rory's tall-tale poster: warm card, a sunburst behind, stars on the bottom corners
      ctx.fillStyle = lin(ctx, 0, y, 0, y + h, [[0, P.light], [1, mix(P.light, P.main, 0.5)]]);
      rr(ctx, x, y, w, h, 3);
      ctx.fill();
      ctx.save();
      rr(ctx, x, y, w, h, 3);
      ctx.clip();
      ctx.fillStyle = 'rgba(255,190,110,0.18)';
      for (let i = 0; i < 16; i += 2) {
        const a0 = (i / 16) * TAU;
        const a1 = ((i + 1) / 16) * TAU;
        ctx.beginPath();
        ctx.moveTo(x + w * 0.7, y + h * 0.5);
        ctx.lineTo(x + w * 0.7 + Math.cos(a0) * 400, y + h * 0.5 + Math.sin(a0) * 400);
        ctx.lineTo(x + w * 0.7 + Math.cos(a1) * 400, y + h * 0.5 + Math.sin(a1) * 400);
        ctx.fill();
      }
      ctx.restore();
      ctx.strokeStyle = P.dark;
      ctx.lineWidth = 2;
      rr(ctx, x, y, w, h, 3);
      ctx.stroke();
      ctx.lineWidth = 0.8;
      rr(ctx, x + 4, y + 4, w - 8, h - 8, 2);
      ctx.stroke();
      motif(ctx, 'star', x + 4, y + h - 4, 5, skin);
      break;
    }
    case 'torn': {
      // Jett's page torn out in a hurry: a jagged top and bottom, a scribbled storm streak
      ctx.beginPath();
      ctx.moveTo(x, y);
      for (let k = 0; k <= w; k += 6) ctx.lineTo(x + k, y + ((k / 6) % 2 ? 3 : 0));
      ctx.lineTo(x + w, y + h);
      for (let k = w; k >= 0; k -= 6) ctx.lineTo(x + k, y + h - ((k / 6) % 2 ? 3 : 0));
      ctx.closePath();
      ctx.fillStyle = P.light;
      ctx.fill();
      ctx.strokeStyle = P.dark;
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.strokeStyle = 'rgba(200,52,74,0.22)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x + w - 70, y + 14);
      ctx.lineTo(x + w - 52, y + h * 0.45);
      ctx.lineTo(x + w - 62, y + h * 0.5);
      ctx.lineTo(x + w - 40, y + h - 12);
      ctx.stroke();
      break;
    }
    case 'book': {
      // Ottilie's open book: two pages, a soft gutter shadow, a ribbon bookmark
      ctx.fillStyle = P.light;
      rr(ctx, x, y, w, h, 5);
      ctx.fill();
      const gx = x + 101;
      ctx.fillStyle = lin(ctx, gx - 14, 0, gx + 14, 0, [[0, 'rgba(90,74,152,0)'], [0.5, 'rgba(90,74,152,0.16)'], [1, 'rgba(90,74,152,0)']]);
      ctx.fillRect(gx - 14, y + 1, 28, h - 2);
      ctx.fillStyle = P.dark;
      ctx.beginPath();
      ctx.moveTo(x + w - 48, y);
      ctx.lineTo(x + w - 40, y);
      ctx.lineTo(x + w - 40, y + 26);
      ctx.lineTo(x + w - 44, y + 22);
      ctx.lineTo(x + w - 48, y + 26);
      ctx.fill();
      ctx.strokeStyle = P.dark;
      ctx.lineWidth = 1.6;
      rr(ctx, x, y, w, h, 5);
      ctx.stroke();
      break;
    }
    case 'cloud': {
      // Dulcie's nap cloud: a soft scalloped top and bottom, a few sleepy z's
      ctx.fillStyle = P.dark;
      ctx.beginPath();
      for (let k = 12; k < w - 6; k += 20) {
        ctx.moveTo(x + k + 12, y + 3);
        ctx.arc(x + k, y + 3, 12, 0, TAU);
        ctx.moveTo(x + k + 12, y + h - 3);
        ctx.arc(x + k, y + h - 3, 12, 0, TAU);
      }
      ctx.fill();
      ctx.fillStyle = P.light;
      ctx.beginPath();
      for (let k = 12; k < w - 6; k += 20) {
        ctx.moveTo(x + k + 10.6, y + 3);
        ctx.arc(x + k, y + 3, 10.6, 0, TAU);
        ctx.moveTo(x + k + 10.6, y + h - 3);
        ctx.arc(x + k, y + h - 3, 10.6, 0, TAU);
      }
      ctx.fill();
      ctx.strokeStyle = P.dark;
      ctx.lineWidth = 1.4;
      rr(ctx, x, y + 3, w, h - 6, 12);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = P.light;
      ctx.fillRect(x + 2, y + 4.5, w - 4, h - 9);
      ctx.fillStyle = P.main;
      ctx.font = '700 9px Mali, Nunito, sans-serif';
      ctx.fillText('z', x + w - 44, y + h - 16);
      ctx.font = '700 7px Mali, Nunito, sans-serif';
      ctx.fillText('z', x + w - 36, y + h - 23);
      break;
    }
    case 'checker': {
      // Scarlett's racing flag: a chequered band down the far end, a finish-line stripe on top
      ctx.fillStyle = P.light;
      rr(ctx, x, y, w, h, 4);
      ctx.fill();
      ctx.save();
      rr(ctx, x, y, w, h, 4);
      ctx.clip();
      ctx.fillStyle = 'rgba(106,26,36,0.18)';
      for (let cy = 0; cy < h; cy += 6) for (let cx = 0; cx < 30; cx += 6) if (((cx + cy) / 6) % 2 === 0) ctx.fillRect(x + w - 30 + cx, y + cy, 6, 6);
      ctx.fillStyle = P.dark;
      ctx.globalAlpha = 0.85;
      ctx.fillRect(x, y, w, 3);
      ctx.restore();
      ctx.strokeStyle = P.dark;
      ctx.lineWidth = 1.6;
      rr(ctx, x, y, w, h, 4);
      ctx.stroke();
      break;
    }
    case 'patch': {
      // Hattie's sewn-on patch: thick cloth, big running stitches round it
      ctx.fillStyle = lin(ctx, 0, y, 0, y + h, [[0, P.light], [1, mix(P.light, P.main, 0.4)]]);
      rr(ctx, x, y, w, h, 10);
      ctx.fill();
      ctx.strokeStyle = P.dark;
      ctx.lineWidth = 2.2;
      rr(ctx, x, y, w, h, 10);
      ctx.stroke();
      ctx.lineWidth = 1.4;
      ctx.lineCap = 'round';
      ctx.setLineDash([5, 4]);
      rr(ctx, x + 5, y + 5, w - 10, h - 10, 7);
      ctx.stroke();
      ctx.setLineDash([]);
      break;
    }
    case 'sketch': {
      // Thea's sketchbook: a spiral along the top, a few loose pencil lines of a monster in the corner
      ctx.fillStyle = P.light;
      rr(ctx, x, y, w, h, 4);
      ctx.fill();
      ctx.strokeStyle = 'rgba(80,90,80,0.22)';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.ellipse(x + w - 46, y + h - 30, 20, 15, 0, 0, TAU);
      ctx.moveTo(x + w - 58, y + h - 42);
      ctx.lineTo(x + w - 62, y + h - 52);
      ctx.moveTo(x + w - 34, y + h - 42);
      ctx.lineTo(x + w - 30, y + h - 52);
      ctx.stroke();
      ctx.strokeStyle = P.dark;
      ctx.lineWidth = 1.4;
      rr(ctx, x, y, w, h, 4);
      ctx.stroke();
      ctx.strokeStyle = '#8a90a0';
      ctx.lineWidth = 1.3;
      for (let k = x + 120; k < x + w - 40; k += 12) {
        ctx.beginPath();
        ctx.ellipse(k, y, 2.5, 4, 0, 0, TAU);
        ctx.stroke();
      }
      break;
    }
    case 'treasure': {
      // Fennick's treasure map: old paper with singed edges, a dotted trail to a red X
      ctx.fillStyle = lin(ctx, x, y, x + w, y + h, [[0, P.light], [1, mix(P.light, '#c89a5a', 0.3)]]);
      rr(ctx, x, y, w, h, 4);
      ctx.fill();
      ctx.save();
      rr(ctx, x, y, w, h, 4);
      ctx.clip();
      ctx.strokeStyle = 'rgba(120,70,30,0.3)';
      ctx.lineWidth = 6;
      rr(ctx, x - 1, y - 1, w + 2, h + 2, 4);
      ctx.stroke();
      ctx.restore();
      ctx.strokeStyle = 'rgba(110,70,40,0.35)';
      ctx.setLineDash([3, 3]);
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(x + w - 120, y + h - 12);
      ctx.bezierCurveTo(x + w - 90, y + 14, x + w - 60, y + h - 10, x + w - 34, y + h - 30);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.strokeStyle = '#d04a4a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x + w - 38, y + h - 34);
      ctx.lineTo(x + w - 30, y + h - 26);
      ctx.moveTo(x + w - 30, y + h - 34);
      ctx.lineTo(x + w - 38, y + h - 26);
      ctx.stroke();
      ctx.strokeStyle = P.dark;
      ctx.lineWidth = 1.4;
      rr(ctx, x, y, w, h, 4);
      ctx.stroke();
      break;
    }
    case 'stone':
      ctx.fillStyle = lin(ctx, 0, y, 0, y + h, [[0, '#e6e0ea'], [1, '#b8b0c4']]);
      rr(ctx, x, y, w, h, 6);
      ctx.fill();
      ctx.strokeStyle = P.dark;
      ctx.lineWidth = 2;
      rr(ctx, x + 1, y + 1, w - 2, h - 2, 6);
      ctx.stroke();
      break;
    case 'letter':
      ctx.fillStyle = lin(ctx, 0, y, 0, y + h, [[0, '#fffdf8'], [1, P.light]]);
      rr(ctx, x, y, w, h, 5);
      ctx.fill();
      ctx.strokeStyle = P.dark;
      ctx.lineWidth = 1.6;
      rr(ctx, x, y, w, h, 5);
      ctx.stroke();
      // airmail stripes along the top
      ctx.save();
      rr(ctx, x, y, w, h, 5);
      ctx.clip();
      for (let k = 0; k < w / 10; k++) {
        ctx.fillStyle = k % 2 ? P.main : P.dark;
        ctx.globalAlpha = 0.5;
        ctx.beginPath();
        ctx.moveTo(x + k * 10, y);
        ctx.lineTo(x + k * 10 + 5, y);
        ctx.lineTo(x + k * 10 + 1, y + 4);
        ctx.lineTo(x + k * 10 - 4, y + 4);
        ctx.fill();
      }
      ctx.restore();
      break;
    default: {
      // the guidebook page: cream paper, a dotted path map faint behind, a folded corner
      ctx.fillStyle = lin(ctx, 0, y, 0, y + h, [[0, '#fffaf0'], [1, '#f6ead2']]);
      rr(ctx, x, y, w, h, 5);
      ctx.fill();
      ctx.strokeStyle = 'rgba(120,90,60,0.3)';
      ctx.setLineDash([3, 4]);
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(x + 110, y + h - 10);
      ctx.bezierCurveTo(x + w * 0.45, y + h * 0.3, x + w * 0.7, y + h, x + w - 20, y + 20);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.strokeStyle = P.dark;
      ctx.lineWidth = 1.6;
      rr(ctx, x, y, w, h, 5);
      ctx.stroke();
      ctx.fillStyle = '#efdcbc';
      ctx.beginPath();
      ctx.moveTo(x + w, y + h - 16);
      ctx.lineTo(x + w - 16, y + h);
      ctx.lineTo(x + w, y + h);
      ctx.fill();
    }
  }
  ctx.restore();
}

// The face portrait's frame (the face itself is drawn by the caller, clipped to `facePath`): a shape that suits the
// paper, the motif pinned on it.
export function facePath(ctx, skin, cx, cy, r) {
  ctx.beginPath();
  if (['wood', 'ledger', 'banknote', 'notebook', 'recipe', 'checker', 'treasure', 'poster'].includes(skin.paper)) ctx.roundRect(cx - r, cy - r, r * 2, r * 2, r * 0.25);
  else if (skin.paper === 'mirror') ctx.ellipse(cx, cy, r * 0.92, r * 1.06, 0, 0, TAU);
  else ctx.arc(cx, cy, r, 0, TAU);
}
export function drawFaceFrame(ctx, skin, cx, cy, r, back = true) {
  const P = skin.pal;
  ctx.save();
  if (back) {
    facePath(ctx, skin, cx, cy, r);
    ctx.fillStyle = skin.darkPaper ? mix(P.light, '#000000', 0.3) : mix(P.main, '#ffffff', 0.35);
    ctx.fill();
  } else {
    facePath(ctx, skin, cx, cy, r);
    ctx.strokeStyle = P.dark;
    ctx.lineWidth = 2.4;
    ctx.stroke();
    motif(ctx, skin.motif, cx + r * 0.72, cy - r * 0.78, 6, skin);
  }
  ctx.restore();
}

// ---------- the chat window's header ----------
// Their name and title on one line within `room`: both step down together until they fit; past that the title is cut
// with an ellipsis (never the name), so nothing runs off the window.
export function headerLayout(measure, skin, name, title = '', room = 286) {
  let ns = 13;
  let ts = 7.5;
  let t = title ?? '';
  const size = () => [measure(name, fontOf(skin, ns)), measure(t, fontOf(skin, ts, 'body'))];
  let [nw, tw] = size();
  while (nw + tw + 8 > room && ts > 6) {
    ns -= 0.5;
    ts -= 0.25;
    [nw, tw] = size();
  }
  while (t && nw + tw + 8 > room) {
    t = `${t.slice(0, -2).trimEnd()}…`;
    if (t === '…') t = '';
    [nw, tw] = size();
  }
  return { nameFont: fontOf(skin, ns), titleFont: fontOf(skin, ts, 'body'), title: t, nw, tw, w: nw + (t ? tw + 8 : 0) };
}

// ---------- the name tag ----------
// Sized to the name in their own lettering: the font steps down a little for a long name, the tag grows to fit.
export function tagLayout(measure, skin, name, size = 8) {
  let s = size;
  let w = measure(name, fontOf(skin, s));
  while (w > 120 && s > 6.5) {
    s -= 0.5;
    w = measure(name, fontOf(skin, s));
  }
  // `lead`: room for their motif at the tag's front end; `tail`: the far end's margin (more past a notch)
  const h = Math.ceil(s + 6);
  const lead = Math.ceil(7 + h * 0.3 + 4);
  const tail = { banner: 8, ticket: 7, receipt: 5 }[PAPER[skin.paper]?.tag] ?? 6;
  return { w: Math.ceil(lead + w + tail), h, size: s, font: fontOf(skin, s), textW: w, lead, tail };
}
export function drawNameTag(ctx, skin, x, y, name, { hot = false, size = 8 } = {}) {
  const P = skin.pal;
  const L = tagLayout((s, f) => {
    ctx.font = f;
    return ctx.measureText(s).width;
  }, skin, name, size);
  const { w, h } = L;
  const x0 = x - w / 2;
  const kind = PAPER[skin.paper]?.tag ?? 'envelope';
  ctx.save();
  const paperFill = skin.darkPaper ? P.light : '#fffaf2';
  ctx.lineWidth = 1;
  ctx.strokeStyle = hot ? '#ffffff' : P.dark;
  ctx.beginPath();
  switch (kind) {
    case 'luggage':
      ctx.moveTo(x0 + 6, y);
      ctx.lineTo(x0 + w, y);
      ctx.lineTo(x0 + w, y + h);
      ctx.lineTo(x0 + 6, y + h);
      ctx.lineTo(x0, y + h / 2);
      ctx.closePath();
      break;
    case 'banner':
      ctx.moveTo(x0, y);
      ctx.lineTo(x0 + w, y);
      ctx.lineTo(x0 + w - 5, y + h / 2);
      ctx.lineTo(x0 + w, y + h);
      ctx.lineTo(x0, y + h);
      ctx.lineTo(x0 + 5, y + h / 2);
      ctx.closePath();
      break;
    case 'receipt':
      ctx.moveTo(x0, y);
      ctx.lineTo(x0 + w, y);
      for (let k = 0; k <= 8; k++) ctx.lineTo(x0 + w - (k * w) / 8, y + h - (k % 2 ? 0 : 2));
      ctx.closePath();
      break;
    case 'ticket':
      ctx.moveTo(x0 + 3, y);
      ctx.lineTo(x0 + w - 3, y);
      ctx.arc(x0 + w, y + h / 2, 3, -Math.PI / 2, Math.PI / 2, true);
      ctx.lineTo(x0 + 3, y + h);
      ctx.arc(x0, y + h / 2, 3, Math.PI / 2, -Math.PI / 2, true);
      ctx.closePath();
      break;
    case 'plaque':
      ctx.roundRect(x0, y, w, h, 2);
      break;
    default:
      ctx.roundRect(x0, y, w, h, h / 2);
  }
  ctx.fillStyle = kind === 'plaque' ? lin(ctx, 0, y, 0, y + h, [[0, '#e8c898'], [1, '#c8945e']]) : kind === 'banner' ? P.light : hot ? P.main : paperFill;
  ctx.fill();
  ctx.stroke();
  // their motif on the tag's lead end (the luggage tag's eyelet, the bow on the pill, the target on the plaque)
  const mx = kind === 'luggage' ? x0 + 6 : x0 + 7;
  motif(ctx, skin.motif, mx, y + h / 2, h * 0.3, skin);
  ctx.font = L.font;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = kind === 'plaque' ? '#3e2a1a' : P.ink;
  ctx.fillText(name, x0 + L.lead + L.textW / 2, y + h / 2 + 0.5);
  ctx.restore();
  return L;
}

// ---------- speech bubbles ----------
// The bubble's words wrapped in their own lettering inside a set width, a word too long for a line broken; the
// bubble's size follows the lines, so the words always sit inside it.
export function bubbleLayout(measure, skin, words, { size = 8, max = 118, minW = 30 } = {}) {
  const f = fontOf(skin, size, 'body');
  const lines = [];
  let line = '';
  const push = (w) => {
    // a word wider than a whole line is broken into pieces that fit
    while (measure(w, f) > max) {
      let k = w.length - 1;
      while (k > 1 && measure(`${w.slice(0, k)}-`, f) > max) k--;
      lines.push(`${w.slice(0, k)}-`);
      w = w.slice(k);
    }
    return w;
  };
  for (const raw of String(words).split(' ')) {
    const w = raw;
    const next = line ? `${line} ${w}` : w;
    if (measure(next, f) > max && line) {
      lines.push(line);
      line = push(w);
    } else if (measure(next, f) > max) line = push(next);
    else line = next;
  }
  if (line) lines.push(line);
  const textW = Math.max(...lines.map((l) => measure(l, f)));
  const lh = size + 2;
  return { lines, font: f, w: Math.ceil(Math.max(minW, textW + 14)), h: Math.ceil(lines.length * lh + 8), lh, textW };
}
// The bubble's body and tail by its paper (round, spiky, square, heart-tailed, ticket, cloud), filled and inked in the
// speaker's colours; the caller writes the lines.
export function bubbleShape(ctx, skin, bx, by, w, h, tailX, tipY) {
  const P = skin.pal;
  const kind = PAPER[skin.paper]?.bubble ?? 'round';
  const fill = skin.darkPaper ? P.light : mix(P.light, '#ffffff', 0.3);
  ctx.save();
  ctx.fillStyle = fill;
  ctx.strokeStyle = P.dark;
  ctx.lineWidth = 1.2;
  // the tail down to the speaker
  ctx.beginPath();
  ctx.moveTo(tailX - 3.5, by + h - 1);
  ctx.quadraticCurveTo(tailX, by + h + (tipY - by - h) * 0.5, tailX, tipY);
  ctx.quadraticCurveTo(tailX + 1, by + h + 2, tailX + 3.5, by + h - 1);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  if (kind === 'spiky') {
    const n = Math.max(8, Math.round((w + h) / 9));
    for (let i = 0; i <= n * 2; i++) {
      const a = (i / (n * 2)) * TAU;
      const k = i % 2 ? 1.12 : 1;
      ctx.lineTo(bx + w / 2 + Math.cos(a) * (w / 2) * k, by + h / 2 + Math.sin(a) * (h / 2) * (i % 2 ? 1.25 : 1));
    }
  } else if (kind === 'square' || kind === 'ticket') ctx.roundRect(bx, by, w, h, 2);
  else if (kind === 'cloud') {
    ctx.roundRect(bx, by, w, h, h / 2);
  } else ctx.roundRect(bx, by, w, h, Math.min(9, h / 2));
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillRect(tailX - 2.5, by + h - 1.8, 5, 2.6);
  if (kind === 'ticket') {
    ctx.strokeStyle = mix(P.dark, '#ffffff', 0.4);
    ctx.setLineDash([2, 2]);
    ctx.strokeRect(bx + 2.5, by + 2.5, w - 5, h - 5);
    ctx.setLineDash([]);
  }
  if (kind === 'heart') motif(ctx, 'heart', tailX, tipY + 2, 3, skin);
  // their motif on the bubble's corner
  motif(ctx, skin.motif, bx + 2, by + 2, 3.4, skin);
  ctx.restore();
  return { textColor: P.ink };
}
export { fontOf, PAPER };
