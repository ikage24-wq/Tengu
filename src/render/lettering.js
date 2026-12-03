// Lettering for painted maps (2026-12-02, the player on Pastel Harbor's signs: "the text font looks horrible and
// soulless also, add a rule and check"). Every sign, name board and tag in a painted map gets lettering designed for
// what it is and who it belongs to, never the UI's plain Nunito: a style here is a font from the ones the game loads
// (index.html), its colours, an outline in its own darker tone, its spacing, a soft drop shadow, and the board it sits
// on (or none, painted straight on the wall). tests/lettering.test.js holds it: no painted map writes in Nunito.
//
//   letterSign(P, x, y, text, style, w)  a sign: its board and its words, centred on (x, y), `w` wide
//   letterWords(P, x, y, text, style)    the words alone (on a tag, a hull, a wall)
//   lettersReady()                       true once the fonts are loaded (a piece with words keys on it, so it is
//                                        painted again once the real fonts arrive, never stuck in a fallback)
import { cr, poly, lin, rgba, mixHex } from './bossart/kit.js';

// The fonts the game loads (index.html); a style names one of these.
export const SIGN_FONTS = ['Fraunces', 'Alegreya', 'Cormorant Garamond', 'Bodoni Moda', 'Cherry Swash', 'Mali', 'Lora', 'Great Vibes', 'Parisienne'];

// font: [weight, style, family, size]; fill, line (its outline), spacing (px), board: 'plank' | 'navy' | 'ribbon' |
// 'scallop' | 'paper' | 'none', b: the board's colours [light, base, deep]
export const STYLES = {
  // the harbour master's: gilt serif capitals on a navy board with a gold rule
  office: { font: [800, 'normal', 'Fraunces', 8], fill: '#ffe39a', line: '#6a4a1a', spacing: 0.8, board: 'navy', b: ['#5a7ac8', '#2f4f8a', '#1f3460'] },
  // Vex's guild: a moonlit italic on a violet ribbon
  moth: { font: [700, 'italic', 'Cormorant Garamond', 10], fill: '#f6eeff', line: '#40306e', spacing: 0.6, board: 'ribbon', b: ['#a890e0', '#6e5ab0', '#40306e'] },
  // Posy's: a swashy pink on a scalloped card
  party: { font: [700, 'normal', 'Cherry Swash', 8], fill: '#ffffff', line: '#c45a86', spacing: 0.4, board: 'scallop', b: ['#ffe0ec', '#ff9ec0', '#c45a86'] },
  // a carpenter's sign: carved serif on a plank, nail heads in its corners
  plank: { font: [800, 'normal', 'Fraunces', 7.5], fill: '#fff2d8', line: '#6a4428', spacing: 0.6, board: 'plank', b: ['#e8bf8e', '#b8844e', '#7a5236'] },
  // a merchant's: a curly display face, cream on plum
  merchant: { font: [700, 'normal', 'Cherry Swash', 7], fill: '#fff6e0', line: '#62469e', spacing: 0.3, board: 'plank', b: ['#d8c4ff', '#8a68c8', '#62469e'] },
  // a ship's name: gilt italic capitals, the old name ghosted under it
  ship: { font: [800, 'italic', 'Fraunces', 9], fill: '#ffd86a', line: '#5a3a1a', spacing: 1.2, board: 'navy', b: ['#3a5a9a', '#1f3a6a', '#12244a'] },
  ghost: { font: [600, 'italic', 'Cormorant Garamond', 8], fill: rgba('#a08a8a', 0.4), line: null, spacing: 1, board: 'none' },
  // big letters painted straight on a brick wall, a little worn
  stencil: { font: [700, 'normal', 'Bodoni Moda', 10], fill: '#fff6ee', line: '#8a4c4c', spacing: 2.4, board: 'none' },
  // a handwritten paper tag
  tag: { font: [700, 'normal', 'Mali', 6], fill: '#6a3a4a', line: null, spacing: 0, board: 'paper', b: ['#fffaf0', '#fff2e0', '#c8b0a0'] },
  // a boat's berth: a rounded hand on a life-ring white board
  berth: { font: [700, 'normal', 'Mali', 7.5], fill: '#2f4f8a', line: '#ffffff', spacing: 0.2, board: 'paper', b: ['#ffffff', '#eef6ff', '#8ab0d8'] },
  // a farm's warning: chunky swash red on weathered wood
  warn: { font: [700, 'normal', 'Cherry Swash', 7.5], fill: '#d8505a', line: '#fff6ee', spacing: 0.8, board: 'plank', b: ['#f0d8b8', '#c8a070', '#8a6a4a'] },
  // a road sign: a friendly serif on a sky board
  road: { font: [700, 'normal', 'Alegreya', 7.5], fill: '#2f4f8a', line: '#ffffff', spacing: 0.4, board: 'plank', b: ['#eef8ff', '#c6e6ff', '#6aa6dc'] },
  // Mossy Woods' poetry sign: a mournful italic, pale blue tears-ink carved on a mossy board
  poetry: { font: [700, 'italic', 'Cormorant Garamond', 9.5], fill: '#eef4ff', line: '#4a5a8a', spacing: 0.8, board: 'plank', b: ['#cfe0c0', '#94b496', '#5e7666'] },
};

let ready = false;
let asked = false;
export function lettersReady() {
  if (ready) return true;
  if (typeof document === 'undefined' || !document.fonts) return (ready = true);
  if (!asked) {
    asked = true;
    for (const s of Object.values(STYLES)) document.fonts.load(fontOf(s)).catch(() => {});
  }
  ready = Object.values(STYLES).every((s) => document.fonts.check(fontOf(s)));
  return ready;
}
const fontOf = (s) => `${s.font[1]} ${s.font[0]} ${s.font[3]}px "${s.font[2]}", Georgia, serif`;

// The words: a soft drop shadow, the outline in the style's own tone, the fill, with its own letter spacing.
export function letterWords(P, x, y, text, style) {
  const s = typeof style === 'string' ? STYLES[style] : style;
  P.items.push({ line: false, draw: (ctx) => {
    ctx.save();
    ctx.font = fontOf(s);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if ('letterSpacing' in ctx) ctx.letterSpacing = `${s.spacing}px`;
    if (s.line) {
      ctx.fillStyle = rgba('#3a2440', 0.18);
      ctx.fillText(text, x + 0.6, y + 0.9);
      ctx.lineJoin = 'round';
      ctx.lineWidth = Math.max(1.2, s.font[3] * 0.22);
      ctx.strokeStyle = s.line;
      ctx.strokeText(text, x, y);
    }
    ctx.fillStyle = s.fill;
    ctx.fillText(text, x, y);
    ctx.restore();
  } });
}

// A sign: its board, then its words.
export function letterSign(P, x, y, text, style, w) {
  const s = typeof style === 'string' ? STYLES[style] : style;
  const h = Math.round(s.font[3] * 1.9 + 4);
  const [b0, b1, b2] = s.b ?? [];
  const x0 = x - w / 2;
  const y0 = y - h / 2;
  if (s.board === 'navy') {
    P.add(poly(cr([[x0, y0], [x0 + w, y0], [x0 + w, y0 + h], [x0, y0 + h]], true, 2)), lin(0, y0, 0, y0 + h, [[0, b0], [0.4, b1], [1, b2]]), true, { lw: 1.2, lc: b2 });
    P.stroke([[x0 + 3, y0 + 2.5], [x0 + w - 3, y0 + 2.5]], rgba('#ffe39a', 0.85), 0.8);
    P.stroke([[x0 + 3, y0 + h - 2.5], [x0 + w - 3, y0 + h - 2.5]], rgba('#ffe39a', 0.85), 0.8);
  } else if (s.board === 'ribbon') {
    const t = 7;
    P.add(poly([[x0 - t, y0 + 3], [x0 + 2, y0 + 3], [x0 + 2, y0 + h + 3], [x0 - t, y0 + h + 3], [x0 - t + 4, y0 + h / 2 + 3]]), b2, true, { lw: 1, lc: b2 });
    P.add(poly([[x0 + w + t, y0 + 3], [x0 + w - 2, y0 + 3], [x0 + w - 2, y0 + h + 3], [x0 + w + t, y0 + h + 3], [x0 + w + t - 4, y0 + h / 2 + 3]]), b2, true, { lw: 1, lc: b2 });
    P.add(poly(cr([[x0, y0], [x + 0, y0 - 2], [x0 + w, y0], [x0 + w, y0 + h], [x, y0 + h - 2], [x0, y0 + h]], true, 3)), lin(0, y0, 0, y0 + h, [[0, b0], [1, b1]]), true, { lw: 1.1, lc: b2 });
  } else if (s.board === 'scallop') {
    const pts = [];
    for (let i = 0; i <= 8; i++) pts.push([x0 + (w * i) / 8, y0 + (i % 2 ? -2 : 0)]);
    for (let i = 8; i >= 0; i--) pts.push([x0 + (w * i) / 8, y0 + h + (i % 2 ? 2 : 0)]);
    P.add(poly(cr(pts, true, 2)), lin(0, y0, 0, y0 + h, [[0, b0], [0.5, b1], [1, mixHex(b1, b2, 0.4)]]), true, { lw: 1.1, lc: b2 });
  } else if (s.board === 'paper') {
    P.add(poly([[x0, y0], [x0 + w, y0 + 0.6], [x0 + w - 0.6, y0 + h], [x0 + 0.4, y0 + h - 0.4]]), lin(0, y0, 0, y0 + h, [[0, b0], [1, b1]]), true, { lw: 0.8, lc: b2 });
  } else if (s.board === 'plank') {
    P.add(poly(cr([[x0, y0 + 1], [x0 + w, y0], [x0 + w + 1, y0 + h], [x0 - 1, y0 + h + 0.6]], true, 2)), lin(0, y0, 0, y0 + h, [[0, b0], [0.5, b1], [1, b2]]), true, { lw: 1.2, lc: b2 });
    P.stroke([[x0 + 4, y0 + h * 0.62], [x0 + w - 6, y0 + h * 0.58]], rgba(b2, 0.25), 0.7);
    for (const nx of [x0 + 3.4, x0 + w - 3.4]) P.add(poly(cr([[nx - 1, y0 + h / 2 - 1], [nx + 1, y0 + h / 2 - 1], [nx + 1, y0 + h / 2 + 1], [nx - 1, y0 + h / 2 + 1]], true, 2)), '#8a8090', false);
  }
  letterWords(P, x, y + 0.5, text, s);
}
