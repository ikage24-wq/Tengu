// The close-up cutscenes (2026-11-28, the player: "fully rework it to be higher quality and epic ...
// it should have portraits face close ups, it should never be generic"; tried on the Moonlit Manor
// first). Instead of a little face in the corner of a box, a spoken line becomes a conversation: the
// speaker's bust big on their side of the screen, lit and forward on a panel of their own pattern,
// whoever they're talking to on the other side, dimmed, reacting; the line in a box trimmed in the
// speaker's own style, its shouted words popping. The bosses' mouths read the letters as they type
// (pressed on m b p, ah, oh, ee, a shout on capitals); the hero and the islanders are drawn as the game
// draws them, blown up ("don't redraw characters, it's funny if my character shows up").
// Also: a cut-in (an extreme close-up sliced across the frozen screen at a boss's big moment) and a
// boss's title card. Which scenes use it: CLOSEUP_SCENES (data/scenes.js). The staging steps that
// drive the cut-in, the title card and the group walking in: world/director.js.
import { drawHero } from '../render/hero.js';
import { drawMonster } from '../render/monsters.js';
import { NPCS } from '../data/npcs.js';
import { MOBS } from '../data/mobs.js';
import { JOBS } from '../data/jobs.js';
import { SCENES } from '../data/story.js';
import { wornGear } from '../core/character.js';
import { castOf } from '../world/cast.js';
import { font, FONT } from './kit.js';

const W = 640;
const H = 360;
const TAU = Math.PI * 2;
const GOLD = '#f4d488';
const GOLD_DK = '#9a6a28';
const ease = (u) => 1 - (1 - Math.min(1, Math.max(0, u))) ** 3;
const easeBack = (u) => {
  const v = Math.min(1, Math.max(0, u));
  return 1 + 2.4 * (v - 1) ** 3 + 1.4 * (v - 1) ** 2;
};
const rgba = (hex, a) => `rgba(${parseInt(hex.slice(1, 3), 16)},${parseInt(hex.slice(3, 5), 16)},${parseInt(hex.slice(5, 7), 16)},${a})`;

// ---------- Who's who: each character's own look on screen ----------
// `bg` two colours of their panel, `pat` its pattern, `trim` their box's edge, `ink` and `hi` the box's
// text and shouted words, `name` their ribbon. Bosses: `up` how far above their feet their face sits
// and `k` how big their bust is drawn (rig units), `eye` where their eyes are for the cut-in.
const THEME = {
  velvet: { bg: ['#5a2e66', '#2e1438'], pat: 'lace', trim: 'lace', name: '#7e3a6c', ink: '#fbeefa', hi: '#ff8fb0', box: 'rgba(46,20,56,0.94)', up: 86, k: 2.95, eye: 87 },
  waltzrondo: { bg: ['#3a2e58', '#16121f'], pat: 'mirror', trim: 'mirror', name: '#33284e', ink: '#eef0ff', hi: '#ff8a9a', box: 'rgba(24,20,40,0.94)', up: 80, k: 3, eye: 82, cut: 2.6 },
  waltzminuet: { bg: ['#d8c8f0', '#8a70b8'], pat: 'mirror', trim: 'mirror', name: '#8a5aa8', ink: '#fdf6ff', hi: '#ffb0d0', box: 'rgba(70,46,100,0.94)', up: 80, k: 3, eye: 73, cut: 2.6, fx: 13 },
  marigold: { bg: ['#ffcf7a', '#c8602e'], pat: 'petal', trim: 'petal', name: '#c8602e', ink: '#fff8ec', hi: '#ffe36b', box: 'rgba(96,40,30,0.93)', up: 92, k: 2.8, eye: 98, fx: 15 },
  // (Lady Chanterelle: her basket cloth's gingham on chanterelle gold, little chanterelles drifting)
  chanterelle: { bg: ['#ffd27a', '#a8562a'], pat: 'gingham', trim: 'gingham', name: '#a8462a', ink: '#fff8ec', hi: '#ffe08a', box: 'rgba(86,42,26,0.94)', up: 86, k: 2.9, eye: 71 },
  // (Warden Nightquill: her roost's patchwork quilt, indigo and plum squares stitched with stars and moons,
  // on the night sky; lantern gold for her shouted words)
  nightquill: { bg: ['#6a5cb0', '#1c1636'], pat: 'quilt', trim: 'quilt', name: '#6a58b0', ink: '#f6f2ff', hi: '#ffd98a', box: 'rgba(30,24,60,0.94)', up: 92, k: 2.8, eye: 91 },
  // (Mother Alder: her heartwood's honey growth rings, leaves drifting down and little lullaby notes floating up
  // across them; moss green for her name, soft spring green for her shouted words)
  alder: { bg: ['#f6cc88', '#7a4626'], pat: 'lullaby', trim: 'lullaby', name: '#5a8a46', ink: '#fff8ec', hi: '#d8f6b0', box: 'rgba(70,40,24,0.94)', up: 100, k: 2.85, eye: 97 },
  sakura: { bg: ['#ffd6e4', '#e86f8f'], pat: 'sakura', trim: 'petal', name: '#e86f8f', ink: '#fff6f8', hi: '#ffe36b', box: 'rgba(110,40,64,0.93)' },
};
// The hero's panel follows their job's line: water for mages, storm for warriors, moths for thieves,
// feathers for archers.
const JOB_THEME = {
  mage: { bg: ['#4a8ad0', '#1c3458'], pat: 'waves', name: '#2e6aa8' },
  warrior: { bg: ['#5a6ac8', '#1e2450'], pat: 'storm', name: '#3a4aa0' },
  thief: { bg: ['#4a3a7a', '#16122e'], pat: 'moths', name: '#5a4a9a' },
  archer: { bg: ['#ffb44a', '#c8602e'], pat: 'feathers', name: '#c86a2a' },
};
function themeOf(world, who) {
  if (THEME[who]) return THEME[who];
  if (who === 'player') {
    const j = JOB_THEME[JOBS[world.char.job]?.family] ?? JOB_THEME.mage;
    return { ...j, trim: 'waves', ink: '#f4fbff', hi: '#ffd0e4', box: 'rgba(22,40,70,0.94)' };
  }
  const c = castOf(world, who)?.color ?? NPCS[who]?.color ?? '#b98ad8';
  return { bg: [c, '#2a1838'], pat: 'sparkle', trim: 'sparkle', name: c, ink: '#fff8ff', hi: '#ffe36b', box: 'rgba(40,24,56,0.94)' };
}

// Each boss's faces, by the line's mood, when the line doesn't name one (`feel`).
const MOOD_FACE = {
  velvet: { rest: 'stern', angry: 'tsk', happy: 'fond', sad: 'sigh', surprised: 'scandal' },
  waltzrondo: { rest: 'poised', angry: 'stern', happy: 'satisfied', surprised: 'shock', sad: 'poised' },
  waltzminuet: { rest: 'sly', angry: 'pout', happy: 'giggle', surprised: 'boo', sad: 'pout' },
  marigold: { rest: 'gracious', angry: 'focus', happy: 'delighted', sad: 'wistful', surprised: 'pleading' },
  chanterelle: { rest: 'prim', angry: 'cross', happy: 'pleased', sad: 'fluster', surprised: 'gasp' },
  nightquill: { rest: 'sleepy', angry: 'stern', happy: 'pleased', sad: 'drowsy', surprised: 'alert', sleep: 'asleep' },
  alder: { rest: 'serene', angry: 'stern', happy: 'smile', sad: 'sad', surprised: 'waking', sleep: 'asleep' },
};
// Each boss's own lettering (2026-11-30, the player: "the font needs to fit every boss, looks kinda generic"):
// `title` [family, weight, scale] for their name on the title card and their cut-in line; `body` [family, weight,
// shouted weight, scale] for what they say, their name ribbon and the card's small words. Loaded with the game's
// own font (index.html); anyone without lettering of their own (the hero, the islanders) keeps the game's.
const TYPE = {
  // (Madame Velvet: a lace script; a strict, elegant Garamond)
  velvet: { title: ['"Pinyon Script"', 400, 1.3], body: ['"Cormorant Garamond"', 600, 700, 1.22] },
  // (the Mirror Twins: ballroom Bodoni, mirrored)
  waltzrondo: { title: ['"Bodoni Moda"', 700, 1], body: ['"Bodoni Moda"', 500, 700, 1] },
  waltzminuet: { title: ['"Bodoni Moda"', 700, 1], body: ['"Bodoni Moda"', 500, 700, 1] },
  // (Lady Marigold: a warm flowing script; a gracious book serif)
  marigold: { title: ['"Great Vibes"', 400, 1.3], body: ['Lora', 500, 700, 1] },
  // (Lady Chanterelle: a soft, prim cottage serif, like her jam labels)
  chanterelle: { title: ['Fraunces', 800, 1], body: ['Fraunces', 500, 800, 1] },
  // (Warden Nightquill: a bedtime storybook's swash; her logbook's round handwriting)
  nightquill: { title: ['"Cherry Swash"', 700, 1], body: ['Mali', 500, 700, 1.04] },
  // (Mother Alder: a soft flowing script, like a lullaby written out by hand; an old storybook's calligraphic serif)
  alder: { title: ['Parisienne', 400, 1.25], body: ['Alegreya', 500, 800, 1.06] },
};
for (const [id, ty] of Object.entries(TYPE)) if (THEME[id]) THEME[id].type = ty;
const SERIF = 'Georgia, serif';
// What a theme says in (its `body` lettering, or the game's own).
function bodyFont(th, size, bold) {
  const b = th?.type?.body;
  return b ? `${bold ? b[2] : b[1]} ${(size * b[3]).toFixed(1)}px ${b[0]}, ${FONT}` : font(size, bold);
}
// Its name and shouts (its `title` lettering, or the cards' old Georgia).
function titleFont(th, size, italic = false) {
  const tt = th?.type?.title;
  if (!tt) return `${italic ? 'italic ' : ''}bold ${size}px ${SERIF}`;
  return `${italic && tt[2] === 1 ? 'italic ' : ''}${tt[1]} ${(size * tt[2]).toFixed(1)}px ${tt[0]}, ${SERIF}`;
}
// (asked for once each, so the first card isn't drawn in a stand-in face)
const asked = new Set();
function ensureType(th) {
  const ty = th?.type;
  if (!ty || asked.has(ty) || typeof document === 'undefined' || !document.fonts) return;
  asked.add(ty);
  for (const f of [titleFont(th, 20), bodyFont(th, 12, false), bodyFont(th, 12, true), `italic ${bodyFont(th, 12, false)}`]) document.fonts.load(f).catch(() => {});
}

// The hero's (and islanders') faces by mood: render/hero.js's face styles.
const HERO_FACE = { happy: 'excited', sad: 'sad', surprised: 'shock', angry: 'angry', smug: 'smug' };

// ---------- Lip-sync ----------
// The mouth reads the letter being typed, a beat at a time (12 a second, so it never flickers): pressed
// on m b p, ah on a i, oh on o u w, ee on e y s, a shout on a word in capitals; a little open on the
// rest; resting on a space; shut once the line is out.
const SAY_RATE = 12;
export function sayMouth(words, chars, t, rate) {
  if (!words || chars >= words.length) return null;
  const i = Math.min(chars - 1, Math.floor((Math.floor(t * SAY_RATE) / SAY_RATE) * rate));
  if (i < 0) return null;
  const ch = words[i];
  if (!/[a-z]/i.test(ch)) return null;
  // (the word it's in: all capitals, two letters or more, is shouted)
  let a = i;
  let b = i;
  while (a > 0 && /[a-z']/i.test(words[a - 1])) a -= 1;
  while (b < words.length - 1 && /[a-z']/i.test(words[b + 1])) b += 1;
  const word = words.slice(a, b + 1);
  if (word.length > 1 && word === word.toUpperCase() && /[A-Z]/.test(word)) return 'say-!';
  const c = ch.toLowerCase();
  return 'mbp'.includes(c) ? 'say-m' : 'ai'.includes(c) ? 'say-a' : 'ouw'.includes(c) ? 'say-o' : 'eys'.includes(c) ? 'say-e' : 'say-s';
}

// ---------- Patterns ----------
// A crescent moon's outline about (0, 0), its back to the left and its horns to the right (path only).
function crescent(ctx, r) {
  const ph = 1.2;
  const c = r * 0.5;
  const R = Math.hypot(r * Math.cos(ph) - c, r * Math.sin(ph));
  const a = Math.atan2(r * Math.sin(ph), r * Math.cos(ph) - c);
  ctx.arc(0, 0, r, -ph, ph, true);
  ctx.arc(c, 0, R, a, -a, false);
  ctx.closePath();
}

function pattern(ctx, th, x0, y0, w, h, t, k = 1) {
  const g = ctx.createLinearGradient(x0, y0, x0 + w * 0.6, y0 + h);
  g.addColorStop(0, th.bg[0]);
  g.addColorStop(1, th.bg[1]);
  ctx.fillStyle = g;
  ctx.fillRect(x0, y0, w, h);
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const drift = (t * 6) % 40;
  if (th.pat === 'lace') {
    // lavender lace rosettes and a few keys drifting
    ctx.strokeStyle = 'rgba(232,200,240,0.16)';
    ctx.lineWidth = 0.9 * k;
    const s = 34 * k;
    for (let y = y0 - s + (drift * k) % s; y < y0 + h + s; y += s) for (let x = x0 - s + (Math.round(y / s) % 2) * s * 0.5; x < x0 + w + s; x += s) {
      for (let q = 0; q < 8; q++) {
        const a = (q * TAU) / 8;
        ctx.beginPath();
        ctx.ellipse(x + Math.cos(a) * 6.5 * k, y + Math.sin(a) * 6.5 * k, 3.2 * k, 1.8 * k, a, 0, TAU);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(x, y, 2.2 * k, 0, TAU);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(244,212,136,0.32)';
    ctx.lineWidth = 1.4 * k;
    for (const [u, v, a] of [[0.2, 0.22, 0.4], [0.74, 0.66, -0.6], [0.88, 0.18, 1.2]]) {
      ctx.save();
      ctx.translate(x0 + w * u, y0 + h * v + Math.sin(t * 0.8 + u * 9) * 3 * k);
      ctx.rotate(a + Math.sin(t * 0.6 + v * 7) * 0.08);
      ctx.scale(k, k);
      ctx.beginPath();
      ctx.arc(0, -8, 4, 0, TAU);
      ctx.moveTo(0, -4);
      ctx.lineTo(0, 11);
      ctx.lineTo(3.5, 11);
      ctx.moveTo(0, 7);
      ctx.lineTo(3, 7);
      ctx.stroke();
      ctx.restore();
    }
  } else if (th.pat === 'mirror') {
    // oval mirror frames in gilt, each with a glint sliding over its glass
    const s = 46 * k;
    for (let y = y0 + 6 * k; y < y0 + h + s; y += s * 1.3) for (let x = x0 + 10 * k + (Math.round(y / s) % 2) * s * 0.5; x < x0 + w + s; x += s) {
      ctx.strokeStyle = 'rgba(244,212,136,0.24)';
      ctx.lineWidth = 1.4 * k;
      ctx.beginPath();
      ctx.ellipse(x, y, 12 * k, 18 * k, 0, 0, TAU);
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.06)';
      ctx.fill();
      const gl = ((t * 0.3 + x * 0.003) % 1) * 2 - 0.5;
      ctx.strokeStyle = 'rgba(255,255,255,0.18)';
      ctx.lineWidth = 2 * k;
      ctx.beginPath();
      ctx.moveTo(x - 8 * k + gl * 10 * k, y - 10 * k);
      ctx.lineTo(x - 2 * k + gl * 10 * k, y - 15 * k);
      ctx.stroke();
    }
  } else if (th.pat === 'petal' || th.pat === 'sakura') {
    // flowers (marigolds, or sakura) and petals drifting down across the panel
    const pink = th.pat === 'sakura';
    const s = 44 * k;
    for (let y = y0 - s + (drift * k) % s; y < y0 + h + s; y += s) for (let x = x0 - s + (Math.round(y / s) % 2) * s * 0.5; x < x0 + w + s; x += s) {
      const n = pink ? 5 : 10;
      ctx.fillStyle = pink ? 'rgba(255,240,246,0.22)' : 'rgba(255,240,200,0.2)';
      for (let q = 0; q < n; q++) {
        const a = (q * TAU) / n + y * 0.01;
        ctx.beginPath();
        ctx.ellipse(x + Math.cos(a) * 5 * k, y + Math.sin(a) * 5 * k, (pink ? 4 : 3.6) * k, 2.2 * k, a, 0, TAU);
        ctx.fill();
      }
      ctx.fillStyle = pink ? 'rgba(255,200,220,0.3)' : 'rgba(255,170,60,0.3)';
      ctx.beginPath();
      ctx.arc(x, y, 2.4 * k, 0, TAU);
      ctx.fill();
    }
  } else if (th.pat === 'gingham') {
    // her basket cloth's gingham, soft rust checks over the gold, and little chanterelles drifting down
    const s = 22 * k;
    const off = (drift * k * 0.5) % (s * 2);
    ctx.fillStyle = 'rgba(200,80,50,0.1)';
    for (let x = x0 - s * 2 + off; x < x0 + w + s; x += s * 2) ctx.fillRect(x, y0, s, h);
    for (let y = y0 - s * 2 + off; y < y0 + h + s; y += s * 2) ctx.fillRect(x0, y, w, s);
    ctx.fillStyle = 'rgba(255,250,235,0.08)';
    for (let x = x0 - s * 2 + off; x < x0 + w + s; x += s * 2) ctx.fillRect(x + s, y0, s * 0.12, h);
    const m = 60 * k;
    for (let y = y0 - m + ((drift * 1.6 * k) % m); y < y0 + h + m; y += m) {
      for (let x = x0 + (Math.round(y / m) % 2) * m * 0.5; x < x0 + w + m; x += m) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(Math.sin(y * 0.05 + x * 0.02 + t) * 0.4);
        ctx.fillStyle = 'rgba(255,236,170,0.32)';
        ctx.beginPath();
        ctx.moveTo(-1.4 * k, 4 * k);
        ctx.lineTo(-1.8 * k, -1 * k);
        ctx.quadraticCurveTo(-6 * k, -3 * k, -6.4 * k, -5 * k);
        ctx.quadraticCurveTo(0, -3.6 * k, 6.4 * k, -5 * k);
        ctx.quadraticCurveTo(6 * k, -3 * k, 1.8 * k, -1 * k);
        ctx.lineTo(1.4 * k, 4 * k);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    }
  } else if (th.pat === 'quilt') {
    // her roost's patchwork quilt: soft indigo and plum squares, a running stitch along every seam, a little
    // stitched star or crescent in some of the squares; drifting slowly, as a sleepy quilt would
    const s = 30 * k;
    const off = (drift * k * 0.35) % s;
    const tints = ['rgba(150,120,220,0.13)', 'rgba(200,110,170,0.11)', 'rgba(20,14,50,0.14)', 'rgba(255,230,200,0.06)'];
    for (let y = y0 - s + off, r = 0; y < y0 + h + s; y += s, r++) {
      for (let x = x0 - s + off, q = 0; x < x0 + w + s; x += s, q++) {
        const i = (r * 7 + q * 3 + ((r * q) % 5)) % 4;
        ctx.fillStyle = tints[i];
        ctx.fillRect(x, y, s, s);
        const c = (r * 5 + q * 11) % 6;
        if (c > 1) continue;
        ctx.save();
        ctx.translate(x + s / 2, y + s / 2);
        ctx.fillStyle = 'rgba(255,236,190,0.26)';
        ctx.beginPath();
        if (c === 0) {
          for (let p = 0; p < 10; p++) {
            const a = -Math.PI / 2 + (p * Math.PI) / 5;
            const rr = (p % 2 ? 2.4 : 6) * k;
            ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
          }
        } else {
          crescent(ctx, 6 * k);
        }
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    }
    ctx.strokeStyle = 'rgba(255,240,220,0.2)';
    ctx.lineWidth = 0.9 * k;
    ctx.setLineDash([3.4 * k, 3 * k]);
    ctx.beginPath();
    for (let x = x0 - s + off; x < x0 + w + s; x += s) {
      ctx.moveTo(x + 2 * k, y0);
      ctx.lineTo(x + 2 * k, y0 + h);
    }
    for (let y = y0 - s + off; y < y0 + h + s; y += s) {
      ctx.moveTo(x0, y + 2 * k);
      ctx.lineTo(x0 + w, y + 2 * k);
    }
    ctx.stroke();
    ctx.setLineDash([]);
  } else if (th.pat === 'lullaby') {
    // her heartwood: honey growth rings round the panel's foot, leaves drifting slowly down across them and little
    // lullaby notes floating up, each turning a little
    ctx.strokeStyle = 'rgba(255,236,200,0.13)';
    ctx.lineWidth = 1.3 * k;
    const cx = x0 + w * 0.5;
    const cy = y0 + h * 1.1;
    for (let r = 30 * k; r < Math.max(w, h) * 1.5; r += 15 * k) {
      ctx.beginPath();
      ctx.ellipse(cx, cy, r, r * 0.74, 0, Math.PI, TAU);
      ctx.stroke();
    }
    for (let q = 0; q < 16; q++) {
      const note = q % 3 === 0;
      const v = (((q * 37) + t * (note ? 5 : 7)) % 100) / 100;
      const bx = x0 + (((q * 61) + 17) % 100) / 100 * w + Math.sin(t * 0.7 + q) * 8 * k;
      const by = note ? y0 + h - v * h : y0 + v * h;
      ctx.save();
      ctx.translate(bx, by);
      ctx.rotate(Math.sin(t * 0.8 + q * 1.3) * 0.6);
      if (note) {
        ctx.fillStyle = 'rgba(255,248,226,0.3)';
        ctx.beginPath();
        ctx.ellipse(-1.5 * k, 3 * k, 2.6 * k, 1.9 * k, -0.4, 0, TAU);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,248,226,0.3)';
        ctx.lineWidth = 1 * k;
        ctx.beginPath();
        ctx.moveTo(0.8 * k, 2.6 * k);
        ctx.lineTo(0.8 * k, -6 * k);
        ctx.quadraticCurveTo(4 * k, -4.4 * k, 4.6 * k, -1.8 * k);
        ctx.stroke();
      } else {
        ctx.fillStyle = q % 3 === 1 ? 'rgba(190,230,150,0.26)' : 'rgba(255,226,160,0.24)';
        ctx.beginPath();
        ctx.moveTo(-5 * k, 0);
        ctx.quadraticCurveTo(-1 * k, -3.6 * k, 5 * k, -0.6 * k);
        ctx.quadraticCurveTo(1 * k, 2.8 * k, -5 * k, 0);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (th.pat === 'waves') {
    ctx.strokeStyle = 'rgba(190,230,255,0.18)';
    ctx.lineWidth = 1.2 * k;
    for (let y = y0 + 10 * k; y < y0 + h; y += 18 * k) {
      ctx.beginPath();
      for (let x = x0; x <= x0 + w; x += 4) ctx.lineTo(x, y + Math.sin((x + y) / (9 * k) + t * 1.4) * 2.4 * k);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(220,245,255,0.18)';
    for (let q = 0; q < 10; q++) {
      const bx = x0 + ((q * 97) % 100) / 100 * w;
      const by = y0 + h - (((t * 18 + q * 53) * k) % (h + 20));
      ctx.beginPath();
      ctx.arc(bx + Math.sin(t * 2 + q) * 3, by, (1.6 + (q % 3)) * k, 0, TAU);
      ctx.fill();
    }
  } else if (th.pat === 'storm') {
    ctx.strokeStyle = 'rgba(220,230,255,0.16)';
    ctx.lineWidth = 1.2 * k;
    for (let q = 0; q < 9; q++) {
      const bx = x0 + (q / 9) * w + 10;
      const by = y0 + ((q * 41) % 70) / 70 * h;
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.quadraticCurveTo(bx + 6 * k, by + 8 * k, bx + 2 * k, by + 14 * k);
      ctx.quadraticCurveTo(bx + 8 * k, by + 20 * k, bx + 5 * k, by + 28 * k);
      ctx.stroke();
    }
  } else if (th.pat === 'moths' || th.pat === 'feathers' || th.pat === 'sparkle') {
    ctx.fillStyle = 'rgba(255,248,230,0.2)';
    for (let q = 0; q < 14; q++) {
      const bx = x0 + ((q * 61) % 100) / 100 * w;
      const by = y0 + ((q * 37 + t * 8) % 100) / 100 * h;
      ctx.save();
      ctx.translate(bx, by);
      ctx.rotate(Math.sin(t + q) * 0.4);
      ctx.beginPath();
      if (th.pat === 'moths') for (const s of [-1, 1]) ctx.ellipse(s * 3 * k, 0, 3 * k, 2 * k, s * 0.5, 0, TAU);
      else if (th.pat === 'feathers') ctx.ellipse(0, 0, 2 * k, 6 * k, 0.4, 0, TAU);
      else for (let i = 0; i < 8; i++) {
        const a = (i * TAU) / 8;
        const r = (i % 2 ? 1 : 4) * k;
        ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.fill();
      ctx.restore();
    }
  }
  ctx.restore();
}

// ---------- The busts ----------
// A boss, its own rig at bust size, its face at (x, y), with the line's face and mouth.
function bossBust(ctx, world, who, x, y, t, face, mouth, dir, k) {
  const def = MOBS[who];
  const th = THEME[who] ?? {};
  const m = { def, x: 0, y: 0, hp: def.hp, dir, state: 'idle', flash: 0, stagger: 0, phase: 1, age: 9, dying: 0, uid: 9200 + who.length, aggroUntil: 0, attackAt: -9, gloatAt: -9, faceTest: face, sayMouth: mouth };
  ctx.save();
  ctx.translate(x, y + (th.up ?? def.h * 0.82) * k);
  ctx.scale(k, k);
  drawMonster(ctx, m, 0, 0, t, t);
  ctx.restore();
}
// The hero or an islander, as the game draws them, blown up: pixels and all.
const HERO_K = 4.2;
function heroBust(ctx, world, who, x, y, t, face, talking, facing) {
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  const feet = y + 24.5 * HERO_K;
  if (who === 'player') {
    const look = face ? { ...world.char.appearance, face } : world.char.appearance;
    drawHero(ctx, look, wornGear(world.char), x, feet, { pose: 'idle', time: t, seed: 1, scale: HERO_K, job: world.char.job, talking, facing });
  } else {
    const npc = NPCS[who];
    const look = face ? { ...npc.look, face } : npc.look;
    drawHero(ctx, look, npc.gear ?? null, x, feet, { pose: 'idle', time: t, seed: 3, scale: HERO_K, job: npc.showJob, talking, facing });
  }
  ctx.restore();
}
// Whoever it is, at (x, y), facing `dir` (toward the middle of the screen).
function bust(ctx, world, who, x, y, t, o) {
  if (MOBS[who] && THEME[who]) {
    const fc = o.face ?? MOOD_FACE[who]?.[o.mood] ?? MOOD_FACE[who]?.rest;
    bossBust(ctx, world, who, x, y, t, fc, o.mouth, o.dir, (THEME[who].k ?? 3) * (o.scale ?? 1));
  } else if (who === 'player' || (NPCS[who] && !NPCS[who].drawn)) {
    heroBust(ctx, world, who, x, y, t, o.face ?? HERO_FACE[o.mood] ?? null, o.talking, o.dir);
  } else if (o.fallback) o.fallback(x, y);
}

// ---------- A spoken line ----------
// Who stands where: the hero always on the left; whoever speaks to them on the right; two others
// talking to each other (the Twins) take a side each and keep it. Settled once per line.
function slotsFor(world, step) {
  const sc = world.scene;
  if (sc.cu?.at === sc.i) return sc.cu;
  const lines = SCENES[sc.id];
  const prev = sc.cu ?? { L: 'player', R: null };
  const spk = step.who;
  // who they're speaking to: whoever spoke last (not themselves), else the hero, or (if it's the
  // hero speaking) the next one to answer
  let lis = sc.lastWho && sc.lastWho !== spk ? sc.lastWho : null;
  if (!lis) lis = spk === 'player' ? lines.slice(sc.i).find((s) => s.who && s.who !== 'player' && s.text)?.who ?? prev.R : 'player';
  let side;
  if (prev.L === spk) side = 'L';
  else if (prev.R === spk) side = 'R';
  else if (spk === 'player') side = 'L';
  else side = prev.R && prev.R === lis ? 'L' : 'R';
  const cu = { at: sc.i, L: side === 'L' ? spk : lis, R: side === 'R' ? spk : lis, side, lis, spk, was: prev };
  if (cu.L === cu.R) cu[side === 'L' ? 'R' : 'L'] = null;
  sc.cu = cu;
  sc.lastWho = spk;
  return cu;
}

// The line's words laid out for the box: a list of rows of words, each word knowing whether it's shouted.
function layout(ctx, words, width, size, th) {
  ctx.font = bodyFont(th, size, false);
  const space = ctx.measureText(' ').width;
  const rows = [[]];
  let x = 0;
  let at = 0;
  for (const w of words.split(' ')) {
    const shout = w.length > 1 && /[A-Z]/.test(w) && w === w.toUpperCase();
    ctx.font = bodyFont(th, size, shout);
    const ww = ctx.measureText(w).width * (shout ? 1.12 : 1);
    if (x > 0 && x + ww > width) {
      rows.push([]);
      x = 0;
    }
    rows[rows.length - 1].push({ w, x, shout, at, ww });
    x += ww + space;
    at += w.length + 1;
  }
  return rows;
}

function trimEdge(ctx, kind, x, y, w, t) {
  ctx.save();
  if (kind === 'lace') {
    // a lace edging along the top: one band of joined scallops with a fine thread inside it
    const x0 = x + 14;
    const n = Math.floor((w - 28) / 16);
    const sw = (w - 28) / n;
    ctx.beginPath();
    ctx.moveTo(x0, y + 1);
    for (let i = 0; i < n; i++) ctx.arc(x0 + sw * (i + 0.5), y + 1, sw / 2, Math.PI, 0);
    ctx.lineTo(x0 + sw * n, y + 2.6);
    ctx.lineTo(x0, y + 2.6);
    ctx.closePath();
    ctx.fillStyle = 'rgba(255,240,250,0.94)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(190,140,200,0.8)';
    ctx.lineWidth = 0.6;
    ctx.beginPath();
    for (let i = 0; i < n; i++) ctx.arc(x0 + sw * (i + 0.5), y + 1, sw / 2 - 2.2, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
  } else if (kind === 'mirror') {
    // a gilt mirror frame's beading at the corners and a glint sliding along the top
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 1.2;
    for (const cx of [x + 14, x + w - 14]) {
      ctx.beginPath();
      ctx.ellipse(cx, y, 6, 9, 0, 0, TAU);
      ctx.stroke();
      ctx.fillStyle = 'rgba(230,240,255,0.5)';
      ctx.fill();
    }
    const gx = x + 30 + ((t * 0.35) % 1) * (w - 60);
    const g = ctx.createLinearGradient(gx - 30, 0, gx + 30, 0);
    g.addColorStop(0, 'rgba(255,255,255,0)');
    g.addColorStop(0.5, 'rgba(255,255,255,0.8)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(gx - 30, y - 1, 60, 2);
  } else if (kind === 'petal') {
    // petals tucked along the top edge, a few
    for (let q = 0; q < 7; q++) {
      const px = x + 26 + (q / 6) * (w - 52);
      ctx.save();
      ctx.translate(px, y + Math.sin(t * 1.5 + q) * 0.6);
      ctx.rotate(q * 1.7);
      ctx.fillStyle = q % 2 ? '#ffd27a' : '#ffb24a';
      ctx.beginPath();
      ctx.ellipse(0, 0, 4.2, 2.4, 0, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
  } else if (kind === 'quilt') {
    // a quilted binding along the top: patches of indigo and plum, a cream running stitch through them, and a
    // little crescent moon at each end
    const g0 = x + 14;
    const g1 = x + w - 14;
    for (let px = g0, i = 0; px < g1; px += 14, i++) {
      ctx.fillStyle = ['rgba(120,100,200,0.95)', 'rgba(170,96,160,0.95)', 'rgba(70,58,140,0.95)'][i % 3];
      ctx.fillRect(px, y - 2.5, Math.min(14, g1 - px), 5);
    }
    ctx.strokeStyle = 'rgba(255,244,224,0.9)';
    ctx.lineWidth = 0.8;
    ctx.setLineDash([2.4, 2.2]);
    ctx.beginPath();
    ctx.moveTo(g0, y);
    ctx.lineTo(g1, y);
    ctx.stroke();
    ctx.setLineDash([]);
    for (const [cx, sd] of [[g0, -1], [g1, 1]]) {
      ctx.save();
      ctx.translate(cx, y + Math.sin(t * 1.4 + cx) * 0.5);
      ctx.rotate(sd * 0.3);
      ctx.fillStyle = '#ffd98a';
      ctx.scale(-sd, 1);
      ctx.beginPath();
      crescent(ctx, 6);
      ctx.fill();
      ctx.restore();
    }
  } else if (kind === 'gingham') {
    // a band of her red gingham along the top, a little chanterelle button at each end
    const g0 = x + 14;
    const g1 = x + w - 14;
    ctx.fillStyle = 'rgba(255,246,232,0.95)';
    ctx.fillRect(g0, y - 2, g1 - g0, 4);
    ctx.fillStyle = 'rgba(210,70,50,0.85)';
    for (let px = g0; px < g1; px += 8) ctx.fillRect(px, y - 2, 4, 2);
    for (let px = g0 + 4; px < g1; px += 8) ctx.fillRect(px, y, 4, 2);
    for (const cx of [g0, g1]) {
      ctx.save();
      ctx.translate(cx, y + Math.sin(t * 2 + cx) * 0.5);
      ctx.fillStyle = '#e8a040';
      ctx.beginPath();
      ctx.moveTo(-1.4, 4);
      ctx.lineTo(-1.8, -1);
      ctx.quadraticCurveTo(-6, -3, -6.4, -5);
      ctx.quadraticCurveTo(0, -3.6, 6.4, -5);
      ctx.quadraticCurveTo(6, -3, 1.8, -1);
      ctx.lineTo(1.4, 4);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#fff2bc';
      ctx.beginPath();
      ctx.ellipse(0, -4.8, 6, 1.4, 0, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
  } else if (kind === 'lullaby') {
    // a sprig of leaves along the top edge (her quilt of leaves), a little note at each end
    const g0 = x + 14;
    const g1 = x + w - 14;
    ctx.strokeStyle = 'rgba(150,100,56,0.9)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    for (let px = g0; px <= g1; px += 4) ctx.lineTo(px, y + Math.sin(px / 14) * 0.8);
    ctx.stroke();
    for (let px = g0 + 8, i = 0; px < g1 - 4; px += 13, i++) {
      ctx.save();
      ctx.translate(px, y + Math.sin(px / 14) * 0.8);
      ctx.rotate((i % 2 ? 1 : -1) * 0.7 + Math.sin(t * 1.6 + i) * 0.08);
      ctx.fillStyle = ['#9ccc6e', '#7ab860', '#b8dc8a'][i % 3];
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(3, -3.2, 7, -1);
      ctx.quadraticCurveTo(3, 1.4, 0, 0);
      ctx.fill();
      ctx.restore();
    }
    for (const cx of [g0, g1]) {
      ctx.save();
      ctx.translate(cx, y + Math.sin(t * 1.4 + cx) * 0.6);
      ctx.fillStyle = '#ffe8a8';
      ctx.beginPath();
      ctx.ellipse(-1.5, 2.4, 2.6, 1.9, -0.4, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = '#ffe8a8';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(0.8, 2);
      ctx.lineTo(0.8, -6);
      ctx.quadraticCurveTo(4, -4.4, 4.6, -1.8);
      ctx.stroke();
      ctx.restore();
    }
  } else if (kind === 'waves') {
    ctx.strokeStyle = 'rgba(200,240,255,0.85)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    for (let px = x + 14; px <= x + w - 14; px += 3) ctx.lineTo(px, y + Math.sin(px / 6 + t * 3) * 1.4);
    ctx.stroke();
  } else {
    for (const [u, r] of [[0.08, 3], [0.5, 2.4], [0.92, 3]]) {
      ctx.fillStyle = GOLD;
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i * TAU) / 8 + t;
        const rr = i % 2 ? r * 0.3 : r;
        ctx.lineTo(x + w * u + Math.cos(a) * rr, y + Math.sin(a) * rr);
      }
      ctx.fill();
    }
  }
  ctx.restore();
}

const BOX = { x: 64, w: 512, h: 62 };
export function drawCloseLine(ctx, world, step, t, opts) {
  const { bar, type, nod } = opts;
  const now = world.now + t;
  const words = step.text ?? '';
  const chars = Math.floor(t * type);
  const by = H - bar - BOX.h - 6;
  // Narration: the world stays in view; the words in a dark ribbon, in italics.
  if (!step.who) {
    const rise = ease(t / 0.25);
    ctx.save();
    ctx.globalAlpha *= rise;
    ctx.fillStyle = 'rgba(20,12,30,0.86)';
    ctx.beginPath();
    ctx.roundRect(BOX.x, by + (1 - rise) * 8, BOX.w, BOX.h, 10);
    ctx.fill();
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(244,212,136,0.35)';
    ctx.lineWidth = 0.6;
    ctx.beginPath();
    ctx.roundRect(BOX.x + 4, by + 4 + (1 - rise) * 8, BOX.w - 8, BOX.h - 8, 8);
    ctx.stroke();
    typeRows(ctx, words, chars, BOX.x + 26, by + 28, BOX.w - 52, { ink: '#f4ecff', hi: '#ffe36b' }, t, 'italic');
    ctx.restore();
    if (chars >= words.length) goOn(ctx, BOX.x + BOX.w - 22, by + BOX.h - 14, t, GOLD);
    return;
  }
  const cu = slotsFor(world, step);
  const spk = step.who;
  const th = themeOf(world, spk);
  // (a new voice slides in; the same one going on just nods)
  const newSpeaker = cu.was?.spk !== spk;
  const slide = newSpeaker ? easeBack(t / 0.32) : 1;
  const talking = chars < words.length;
  // The world behind, dimmed and pushed back.
  ctx.save();
  ctx.fillStyle = 'rgba(14,8,22,0.5)';
  ctx.fillRect(0, bar, W, H - bar * 2);
  const vg = ctx.createRadialGradient(W / 2, H / 2, 120, W / 2, H / 2, 380);
  vg.addColorStop(0, 'rgba(14,8,22,0)');
  vg.addColorStop(1, 'rgba(14,8,22,0.6)');
  ctx.fillStyle = vg;
  ctx.fillRect(0, bar, W, H - bar * 2);
  ctx.restore();
  // The listener, on the other side: dim, a little smaller, reacting.
  const lisSide = cu.side === 'L' ? 'R' : 'L';
  const lis = cu[lisSide];
  const sx = (side) => (side === 'L' ? 150 : 490);
  const faceY = bar + 110;
  if (lis) {
    ctx.save();
    // (kept between the bars)
    ctx.beginPath();
    ctx.rect(0, bar, W, H - bar * 2);
    ctx.clip();
    const lx = sx(lisSide) + (lisSide === 'L' ? -18 : 18);
    const breathe = Math.sin(now * 1.6) * 0.6;
    bust(ctx, world, lis, lx, faceY + 10 + breathe, now, { face: step.react ?? null, mood: null, mouth: null, dir: lisSide === 'L' ? 1 : -1, scale: 0.9, talking: false, fallback: opts.fallback && ((x, y) => opts.fallback(lis, x, y)) });
    // (dimmed: a wash over their side, deepest at the screen's edge)
    const g = ctx.createLinearGradient(lisSide === 'L' ? 0 : W, 0, W / 2, 0);
    g.addColorStop(0, 'rgba(18,10,28,0.55)');
    g.addColorStop(1, 'rgba(18,10,28,0.25)');
    ctx.fillStyle = g;
    if (lisSide === 'L') ctx.fillRect(0, bar, W / 2 + 10, H - bar * 2);
    else ctx.fillRect(W / 2 - 10, bar, W / 2 + 10, H - bar * 2);
    ctx.restore();
  }
  // The speaker's panel: their own pattern on a slanted card, a light on them, sliding in.
  const R = cu.side === 'R';
  const off = (1 - slide) * (R ? 90 : -90);
  const poly = R ? [[352, bar], [W, bar], [W, H - bar], [306, H - bar]] : [[0, bar], [288, bar], [334, H - bar], [0, H - bar]];
  ctx.save();
  ctx.translate(off, 0);
  ctx.beginPath();
  poly.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
  ctx.save();
  ctx.clip();
  pattern(ctx, th, R ? 290 : 0, bar, 360, H - bar * 2, now, 1);
  const lx = sx(cu.side);
  const light = ctx.createRadialGradient(lx, faceY + 10, 20, lx, faceY + 10, 190);
  light.addColorStop(0, 'rgba(255,240,222,0.34)');
  light.addColorStop(1, 'rgba(255,240,222,0)');
  ctx.fillStyle = light;
  ctx.fillRect(R ? 290 : 0, bar, 360, H - bar * 2);
  // the speaker: breathing, bobbing as they talk, a nod on a new line of their own
  const lift = (nod && t < 0.3 ? Math.sin((t / 0.3) * Math.PI) * 2.4 : 0) + (talking ? Math.abs(Math.sin(t * 9)) * 0.8 : 0) + Math.sin(now * 1.7) * 0.6;
  const mouth = sayMouth(words, chars, t, type);
  bust(ctx, world, spk, lx, faceY - lift, now, { face: step.feel ?? null, mood: step.mood, mouth, dir: R ? -1 : 1, talking, fallback: opts.fallback && ((x, y) => opts.fallback(spk, x, y)) });
  ctx.restore();
  // its gilt edge
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 2;
  ctx.beginPath();
  if (R) {
    ctx.moveTo(poly[0][0], bar);
    ctx.lineTo(poly[3][0], H - bar);
  } else {
    ctx.moveTo(poly[1][0], bar);
    ctx.lineTo(poly[2][0], H - bar);
  }
  ctx.stroke();
  ctx.strokeStyle = rgba(GOLD_DK, 0.8);
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  if (R) {
    ctx.moveTo(poly[0][0] + 6, bar);
    ctx.lineTo(poly[3][0] + 6, H - bar);
  } else {
    ctx.moveTo(poly[1][0] - 6, bar);
    ctx.lineTo(poly[2][0] - 6, H - bar);
  }
  ctx.stroke();
  ctx.restore();
  // The box, in the speaker's own trim, rising in when the speaker changes.
  const rise = newSpeaker ? ease(t / 0.22) : 1;
  ctx.save();
  ctx.globalAlpha *= rise;
  const y = by + (1 - rise) * 8;
  ctx.fillStyle = th.box;
  ctx.beginPath();
  ctx.roundRect(BOX.x, y, BOX.w, BOX.h, 9);
  ctx.fill();
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(244,212,136,0.38)';
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.roundRect(BOX.x + 4, y + 4, BOX.w - 8, BOX.h - 8, 7);
  ctx.stroke();
  trimEdge(ctx, th.trim, BOX.x, y, BOX.w, now);
  // the name ribbon, on the speaker's side, a notched banner
  const name = opts.name;
  ensureType(th);
  ctx.font = bodyFont(th, 11, true);
  const nw = ctx.measureText(name).width + 34;
  const nx = R ? BOX.x + BOX.w - nw - 18 : BOX.x + 18;
  const ny = y - 13;
  ctx.fillStyle = th.name;
  ctx.beginPath();
  ctx.moveTo(nx, ny);
  ctx.lineTo(nx + nw, ny);
  ctx.lineTo(nx + nw - 8, ny + 13);
  ctx.lineTo(nx + nw, ny + 26);
  ctx.lineTo(nx, ny + 26);
  ctx.lineTo(nx + 8, ny + 13);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.fillText(name, nx + nw / 2, ny + 17.5);
  ctx.textAlign = 'left';
  typeRows(ctx, words, chars, BOX.x + 24, y + 30, BOX.w - 64, th, t);
  ctx.restore();
  if (chars >= words.length) goOn(ctx, BOX.x + BOX.w - 22, y + BOX.h - 14, t, GOLD);
}

// The words typing out, row by row; a shouted word bigger, bold, in the speaker's bright colour, with
// a little pop as it lands.
function typeRows(ctx, words, chars, x, y, width, th, t, style = '') {
  const size = 12.5;
  const rows = layout(ctx, words, width, size, th);
  rows.forEach((row, r) => {
    for (const wd of row) {
      if (wd.at >= chars) return;
      const shown = wd.w.slice(0, chars - wd.at);
      ctx.save();
      ctx.translate(x + wd.x, y + r * 16.5);
      if (wd.shout) {
        const age = (chars - wd.at) / 55;
        const pop = 1 + Math.max(0, 0.35 - age) * 0.8;
        ctx.scale(1.12 * pop, 1.12 * pop);
        ctx.font = `${style} ${bodyFont(th, size, true)}`;
        ctx.lineWidth = 2.4;
        ctx.strokeStyle = 'rgba(20,8,24,0.6)';
        ctx.strokeText(shown, 0, 0);
        ctx.fillStyle = th.hi;
      } else {
        ctx.font = `${style} ${bodyFont(th, size, false)}`;
        ctx.fillStyle = th.ink;
      }
      ctx.fillText(shown, 0, 0);
      ctx.restore();
    }
  });
}
function goOn(ctx, x, y, t, color) {
  const b = Math.sin(t * 5) * 1.4;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x - 5, y - 3 + b);
  ctx.lineTo(x + 5, y - 3 + b);
  ctx.lineTo(x, y + 3 + b);
  ctx.fill();
}

// ---------- The cut-in ----------
// An extreme close-up of a boss's eyes in a slanted band across the frozen screen, speed lines toward
// them, a word under it. Wipes in, holds, wipes out.
export function drawCutin(ctx, world, ci, bar) {
  const { who, t, dur } = ci;
  const th = THEME[who] ?? themeOf(world, who);
  const now = world.now + t;
  const inU = ease(t / 0.22);
  const outU = t > dur - 0.25 ? ease((t - (dur - 0.25)) / 0.25) : 0;
  ctx.save();
  ctx.fillStyle = `rgba(10,6,18,${0.55 * inU * (1 - outU)})`;
  ctx.fillRect(0, 0, W, H);
  const top = [[0, 118], [W, 88]];
  const bot = [[W, 236], [0, 266]];
  // (wiping in from the left, out to the right)
  const x0 = outU * W;
  const x1 = inU * W;
  ctx.beginPath();
  ctx.rect(x0, 0, x1 - x0, H);
  ctx.clip();
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(...top[0]);
  ctx.lineTo(...top[1]);
  ctx.lineTo(...bot[0]);
  ctx.lineTo(...bot[1]);
  ctx.closePath();
  ctx.clip();
  pattern(ctx, th, 0, 60, W, 240, now, 1.6);
  if (MOBS[who] && THEME[who]) {
    const def = MOBS[who];
    const k = (THEME[who].k ?? 3) * (THEME[who].cut ?? 3.6) * (1 + t * 0.03);
    const m = { def, x: 0, y: 0, hp: def.hp, dir: -1, state: 'idle', flash: 0, stagger: 0, phase: 1, age: 9, dying: 0, uid: 9300, aggroUntil: 0, attackAt: -9, gloatAt: -9, faceTest: ci.face ?? MOOD_FACE[who]?.rest };
    ctx.save();
    // (`fx`: a face turned off its feet's line, brought back to the middle)
    ctx.translate(W / 2 + (THEME[who].fx ?? 0) * k, 168 + (THEME[who].eye ?? def.h * 0.85) * k);
    ctx.scale(k, k);
    drawMonster(ctx, m, 0, 0, now, now);
    ctx.restore();
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.32)';
  ctx.lineWidth = 1.4;
  for (let q = 0; q < 36; q++) {
    const a = (q * TAU) / 36 + q * 0.13;
    const r0 = 270 + ((q * 37 + t * 600) % 60);
    ctx.beginPath();
    ctx.moveTo(W / 2 + Math.cos(a) * r0, 175 + Math.sin(a) * r0 * 0.6);
    ctx.lineTo(W / 2 + Math.cos(a) * (r0 + 90), 175 + Math.sin(a) * (r0 + 90) * 0.6);
    ctx.stroke();
  }
  ctx.restore();
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(...top[0]);
  ctx.lineTo(...top[1]);
  ctx.moveTo(...bot[0]);
  ctx.lineTo(...bot[1]);
  ctx.stroke();
  if (ci.line) {
    const lu = ease((t - 0.25) / 0.3);
    ctx.globalAlpha *= lu;
    ensureType(th);
    ctx.font = th.type ? titleFont(th, 21, true) : `italic ${font(20, true)}`;
    ctx.textAlign = 'center';
    ctx.lineWidth = 4;
    ctx.strokeStyle = 'rgba(16,6,20,0.92)';
    ctx.strokeText(ci.line, W / 2, 300 - lu * 6);
    ctx.fillStyle = th.hi ?? '#ffd6e6';
    ctx.fillText(ci.line, W / 2, 300 - lu * 6);
    ctx.textAlign = 'left';
  }
  ctx.restore();
}

// ---------- The title card ----------
// A boss's name and title as they arrive: their own pattern filling the screen, their portrait on a
// slanted panel, the name inked in letter by letter in a gilt rule.
export function drawTitle(ctx, world, tc) {
  const { who, t, dur } = tc;
  const th = THEME[who] ?? themeOf(world, who);
  const def = MOBS[who];
  const now = world.now + t;
  const inU = ease(t / 0.4);
  const outU = t > dur - 0.35 ? ease((t - (dur - 0.35)) / 0.35) : 0;
  ctx.save();
  ctx.globalAlpha *= 1 - outU;
  ctx.translate(0, 0);
  pattern(ctx, th, 0, 0, W, H, now, 1.2);
  ctx.fillStyle = 'rgba(14,8,22,0.25)';
  ctx.fillRect(0, 0, W, H);
  // the portrait, sliding in from the right on its panel
  const off = (1 - inU) * 260;
  ctx.save();
  ctx.translate(off, 0);
  ctx.beginPath();
  ctx.moveTo(290, 0);
  ctx.lineTo(W, 0);
  ctx.lineTo(W, H);
  ctx.lineTo(210, H);
  ctx.closePath();
  ctx.save();
  ctx.clip();
  pattern(ctx, th, 200, 0, 440, H, now * 0.7, 1);
  const g = ctx.createRadialGradient(460, 160, 20, 460, 160, 260);
  g.addColorStop(0, 'rgba(255,236,240,0.5)');
  g.addColorStop(1, 'rgba(255,236,240,0)');
  ctx.fillStyle = g;
  ctx.fillRect(200, 0, 440, H);
  // (two of them, the Twins: side by side, turned to each other)
  const who2 = tc.with && MOBS[tc.with] && THEME[tc.with] ? tc.with : null;
  for (const [id, x, dir] of who2 ? [[who, 400, 1], [who2, 545, -1]] : [[who, 460, -1]]) {
    if (!MOBS[id] || !THEME[id]) continue;
    const d = MOBS[id];
    const k = (THEME[id].k ?? 3) * (who2 ? 0.8 : 0.92);
    const m = { def: d, x: 0, y: 0, hp: d.hp, dir, state: 'idle', flash: 0, stagger: 0, phase: 1, age: 9, dying: 0, uid: 9400 + x, aggroUntil: 0, attackAt: -9, gloatAt: -9, faceTest: id === who ? tc.face ?? MOOD_FACE[id]?.rest : MOOD_FACE[id]?.rest };
    ctx.save();
    ctx.translate(x, (who2 ? 140 : 126) + (THEME[id].up ?? d.h * 0.82) * k);
    ctx.scale(k, k);
    drawMonster(ctx, m, 0, 0, now, now);
    ctx.restore();
  }
  ctx.restore();
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(290, 0);
  ctx.lineTo(210, H);
  ctx.stroke();
  ctx.strokeStyle = GOLD_DK;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(297, 0);
  ctx.lineTo(217, H);
  ctx.stroke();
  ctx.restore();
  // the words, inked in
  const name = tc.name ?? def?.name.split(',')[0] ?? who;
  const parts = name.split(' ');
  const eu = ease((t - 0.3) / 0.4);
  ctx.globalAlpha *= eu;
  ensureType(th);
  ctx.font = th.type ? `italic ${bodyFont(th, 15, false)}` : `italic 15px Georgia, serif`;
  ctx.fillStyle = GOLD;
  ctx.fillText(tc.epithet ?? '', 36, 138 - (1 - eu) * 6);
  let shown = Math.floor(Math.max(0, t - 0.45) * 22);
  ctx.font = titleFont(th, 42);
  parts.forEach((p, i) => {
    const s = p.slice(0, Math.max(0, shown));
    shown -= p.length;
    const y = 184 + i * 46;
    const tg = ctx.createLinearGradient(0, y - 36, 0, y);
    tg.addColorStop(0, '#fffaf0');
    tg.addColorStop(1, th.hi ?? '#f4b8d4');
    ctx.lineWidth = 6;
    ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgba(30,8,30,0.9)';
    ctx.strokeText(s, 32, y);
    ctx.fillStyle = tg;
    ctx.fillText(s, 32, y);
  });
  const ry = 184 + (parts.length - 1) * 46 + 18;
  const ru = ease((t - 0.8) / 0.4);
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(34, ry);
  ctx.lineTo(34 + 180 * ru, ry);
  ctx.stroke();
  for (const x of [34, 34 + 180 * ru]) {
    ctx.fillStyle = GOLD;
    ctx.beginPath();
    ctx.arc(x, ry, 3, 0, TAU);
    ctx.fill();
  }
  ctx.globalAlpha *= ru;
  ctx.font = bodyFont(th, 10, true);
  ctx.fillStyle = '#f4eaff';
  ctx.fillText((tc.sub ?? '').toUpperCase(), 36, ry + 20);
  ctx.restore();
  // sparkles drifting over it all
  ctx.save();
  ctx.globalAlpha *= (1 - outU) * inU;
  for (let q = 0; q < 7; q++) {
    const x = ((q * 131 + now * 12) % W);
    const y = (q * 71) % H;
    const r = 2 + (q % 3) + Math.sin(now * 3 + q) * 0.8;
    ctx.fillStyle = 'rgba(255,246,214,0.85)';
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i * TAU) / 8;
      const rr = i % 2 ? r * 0.3 : r;
      ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
    }
    ctx.fill();
  }
  ctx.restore();
}

// The letterbox bars, gilt-edged for these scenes.
export function closeBars(ctx, bar) {
  ctx.fillStyle = '#140a1c';
  ctx.fillRect(0, 0, W, bar);
  ctx.fillRect(0, H - bar, W, bar);
  ctx.fillStyle = GOLD_DK;
  ctx.fillRect(0, bar - 1.5, W, 1.5);
  ctx.fillRect(0, H - bar, W, 1.5);
}
