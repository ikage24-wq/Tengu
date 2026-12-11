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
  // The Whispering Glade's theatre (2026-12-06): the billboard's tonight in a theatre-bill serif, the reading's title
  // in a swooning script, its notes in a soft italic; the box office's SOLD OUT card, chunky and rosy; the backstage
  // plaque in gilt italic capitals; the ticket price in a little round hand
  billhead: { font: [800, 'normal', 'Bodoni Moda', 12], fill: '#fff6ea', line: '#8a5a7a', spacing: 3.2, board: 'none' },
  billboard: { font: [400, 'normal', 'Parisienne', 20], fill: '#5a3a6a', line: '#fffaf6', spacing: 0.4, board: 'none' },
  billsmall: { font: [600, 'italic', 'Cormorant Garamond', 12], fill: '#7a5a8a', line: null, spacing: 0.6, board: 'none' },
  soldout: { font: [700, 'normal', 'Cherry Swash', 7.5], fill: '#d8506a', line: '#fff6f2', spacing: 1, board: 'paper', b: ['#fffaf2', '#fff0e2', '#c8a8a8'] },
  soldsmall: { font: [700, 'normal', 'Mali', 6.5], fill: '#a8506a', line: null, spacing: 0.2, board: 'none' },
  backstage: { font: [800, 'italic', 'Fraunces', 6.5], fill: '#ffe9b0', line: '#6a4a3a', spacing: 1.2, board: 'plank', b: ['#e8c8a8', '#a88468', '#725a56'] },
  // the old playbills pasted on the seat rows' stone: the poem's name in a small swooning script, the rest in italic
  playbill: { font: [400, 'normal', 'Parisienne', 6.5], fill: '#6a4a7a', line: null, spacing: 0.1, board: 'none' },
  playtiny: { font: [600, 'italic', 'Cormorant Garamond', 5], fill: '#8a7a9a', line: null, spacing: 0.3, board: 'none' },
  ticket: { font: [700, 'normal', 'Mali', 5.5], fill: '#6a3a5a', line: null, spacing: 0, board: 'paper', b: ['#ffffff', '#fff4f8', '#c8a8b8'] },
  // Windy Canyon (2026-12-06), the windiest spot on the island with no wind: the Kids' bellows lettered by hand in a
  // round marker, chunky and proud; the souvenir stall's tourist italic, its small print; the forecast board's TV-weather
  // serif and its chalk; the hung NONE card; the road sign in a friendly sandstone serif
  wcHome: { font: [700, 'normal', 'Mali', 9], fill: '#fff6ea', line: '#8a4a36', spacing: 1.2, board: 'none' },
  wcHomeBig: { font: [700, 'normal', 'Cherry Swash', 17], fill: '#ff9a7a', line: '#7a3a2a', spacing: 1.6, board: 'none' },
  wcStall: { font: [700, 'italic', 'Alegreya', 9], fill: '#2f5f9a', line: '#ffffff', spacing: 0.4, board: 'paper', b: ['#ffffff', '#f4faff', '#8ab0d8'] },
  wcSmall: { font: [600, 'italic', 'Cormorant Garamond', 8], fill: '#f4faff', line: '#3a5a80', spacing: 0.3, board: 'none' },
  wcChalk: { font: [700, 'normal', 'Mali', 7], fill: '#fff6e6', line: null, spacing: 0.3, board: 'none' },
  wcForecast: { font: [800, 'normal', 'Fraunces', 10], fill: '#fff6ea', line: '#2f4f8a', spacing: 1.6, board: 'none' },
  wcCard: { font: [700, 'normal', 'Cherry Swash', 10], fill: '#e0603e', line: '#fff6ea', spacing: 1.2, board: 'none' },
  wcRoad: { font: [700, 'normal', 'Alegreya', 7.5], fill: '#8a3a2a', line: '#fff6ea', spacing: 0.4, board: 'plank', b: ['#ffeed4', '#ecc090', '#a87850'] },
  // The Mochi Garden (2026-12-07, "Mind the Edge"): the Mochi's own bouncy round hand (Cherry Swash) in sakura and sky;
  // the warnings a cheerful red on a cloud-white plank, the asides in small handwriting, the net's tag on a paper card.
  sgEdge: { font: [700, 'normal', 'Cherry Swash', 8], fill: '#e0506a', line: '#fff8f2', spacing: 0.5, board: 'plank', b: ['#fff6ea', '#f4d6b4', '#b88a64'] },
  sgSmall: { font: [600, 'italic', 'Mali', 5.5], fill: '#8a5a5a', line: null, spacing: 0.2, board: 'none' },
  sgTag: { font: [700, 'normal', 'Mali', 6.5], fill: '#5a6aa8', line: null, spacing: 0.2, board: 'paper', b: ['#ffffff', '#f4f8ff', '#a8b8dc'] },
  sgLift: { font: [700, 'normal', 'Cherry Swash', 7.5], fill: '#ffffff', line: '#c45a86', spacing: 0.4, board: 'scallop', b: ['#fff0f6', '#ffb8d4', '#c45a86'] },
  sgBoing: { font: [700, 'normal', 'Cherry Swash', 7], fill: '#ff7aa0', line: '#ffffff', spacing: 1, board: 'none' },
  // Ember Crag (2026-12-06), the warriors' town: the Warrior Hall's name in heavy carved capitals, ember on bronze; the
  // sword's plaque in a stately engraved serif on brass; Tora's sign a blacksmith's chunky swash, hot orange on soot;
  // Rowan's house a big friendly rounded hand on a sky-blue board (a gentle giant's); Posy's board her own pink card;
  // the road signs a sun-bleached carved serif on adobe-red planks
  ecHall: { font: [900, 'normal', 'Fraunces', 11], fill: '#ffe2a0', line: '#6a2a1e', spacing: 2.4, board: 'navy', b: ['#e0866a', '#b0503a', '#6a2a1e'] },
  ecPlaque: { font: [700, 'normal', 'Bodoni Moda', 8.5], fill: '#5a3a1e', line: '#fff2c8', spacing: 1.6, board: 'none' },
  ecPlaqueSmall: { font: [600, 'italic', 'Cormorant Garamond', 7.5], fill: '#6a4a2a', line: null, spacing: 0.4, board: 'none' },
  ecTora: { font: [700, 'normal', 'Cherry Swash', 10], fill: '#ffb060', line: '#3a2628', spacing: 1, board: 'plank', b: ['#8a7a80', '#5a4a52', '#3a2c34'] },
  ecRowan: { font: [700, 'normal', 'Mali', 8.5], fill: '#ffffff', line: '#3a5a8a', spacing: 0.6, board: 'plank', b: ['#dceeff', '#9cc4ee', '#5a7ab0'] },
  ecParty: { font: [700, 'normal', 'Cherry Swash', 8], fill: '#ffffff', line: '#c45a86', spacing: 0.6, board: 'scallop', b: ['#ffe0ec', '#ff9ec0', '#c45a86'] },
  ecRoad: { font: [700, 'normal', 'Alegreya', 8], fill: '#fff4e2', line: '#7a3428', spacing: 0.5, board: 'plank', b: ['#f0a888', '#c86a50', '#8a4030'] },
  ecNote: { font: [700, 'normal', 'Mali', 5.5], fill: '#6a3a4a', line: null, spacing: 0, board: 'none' },
  // Moonlit Ridge (2026-12-06), the frosty night ridge: the marshmallow sign hand-painted by the pack, a careful round
  // hand in violet with its one red plea; the road signs a frost-pale carved serif on moonlit lilac planks
  mrSign: { font: [700, 'normal', 'Mali', 7.5], fill: '#4a3a7a', line: null, spacing: 0.4, board: 'none' },
  mrPlea: { font: [700, 'normal', 'Cherry Swash', 8.5], fill: '#e05a6e', line: '#fff6f0', spacing: 0.6, board: 'none' },
  mrRoad: { font: [700, 'normal', 'Alegreya', 8], fill: '#f6f4ff', line: '#4a427e', spacing: 0.5, board: 'plank', b: ['#e4e0fa', '#a8a0d8', '#5e5898'] },
  // Moonleaf Grove (render/moonleafgrove/): Nim's ribbon board, Yuzu's plaque, Celeste's starry plaque, the Mage Tower's
  // carved plaque, Posy's scalloped board, the candle crossing's warning plank, Nim's lost notice, the road signs.
  mgNim: { font: [700, 'italic', 'Cormorant Garamond', 10], fill: '#fff6ff', line: '#7a4a8e', spacing: 0.6, board: 'ribbon', b: ['#f6c4e0', '#d08ab8', '#7a4a8e'] },
  mgNote: { font: [700, 'normal', 'Mali', 4], fill: '#a05676', line: null, spacing: 0, board: 'none' },
  mgYuzu: { font: [700, 'normal', 'Cherry Swash', 9], fill: '#fff4e8', line: '#8e3a2e', spacing: 0.8, board: 'plank', b: ['#ffd0b0', '#f08a6a', '#92463c'] },
  mgCeleste: { font: [600, 'italic', 'Cormorant Garamond', 9], fill: '#fff4c0', line: '#2a2c66', spacing: 0.8, board: 'navy', b: ['#7e88d2', '#545aaa', '#2a2c66'] },
  mgMage: { font: [900, 'normal', 'Fraunces', 8.5], fill: '#e8f6ff', line: '#2e3a78', spacing: 2, board: 'navy', b: ['#90a4e8', '#5a64c2', '#2e3a78'] },
  mgParty: { font: [700, 'normal', 'Cherry Swash', 7.5], fill: '#ffffff', line: '#c45a86', spacing: 0.6, board: 'scallop', b: ['#ffe0ec', '#ff9ec0', '#c45a86'] },
  mgWarn: { font: [800, 'normal', 'Fraunces', 6.5], fill: '#5a4a1a', line: null, spacing: 1, board: 'plank', b: ['#fff2b0', '#f0cc68', '#a8823a'] },
  mgLost: { font: [700, 'normal', 'Cherry Swash', 7.5], fill: '#c0506e', line: null, spacing: 0.6, board: 'none' },
  mgLostSmall: { font: [700, 'normal', 'Mali', 5], fill: '#6a5a8a', line: null, spacing: 0, board: 'none' },
  mgRoad: { font: [700, 'normal', 'Alegreya', 8], fill: '#f6f4ff', line: '#4a4280', spacing: 0.5, board: 'plank', b: ['#e0dcf8', '#a49cd8', '#5e5898'] },
  // Twilight Ruins (render/twilightruins/): the Moon Guard's stern stencilled orders (HALT!, the sentry board), the
  // politer afterthoughts in a sentry's own careful hand, the chalked tally, the road signs.
  trOrder: { font: [900, 'normal', 'Fraunces', 10], fill: '#b8424e', line: '#fff4e8', spacing: 1.6, board: 'none' },
  trOrderSmall: { font: [800, 'normal', 'Fraunces', 6.5], fill: '#6a3a4e', line: null, spacing: 1.2, board: 'none' },
  trPlease: { font: [700, 'normal', 'Mali', 6], fill: '#5a4a8a', line: null, spacing: 0.2, board: 'none' },
  trBoard: { font: [800, 'normal', 'Fraunces', 6.5], fill: '#f4eeff', line: null, spacing: 1.2, board: 'none' },
  trChalk: { font: [700, 'normal', 'Cherry Swash', 12], fill: '#fff6e8', line: null, spacing: 0.6, board: 'none' },
  trRoad: { font: [700, 'normal', 'Alegreya', 8], fill: '#f6f2ff', line: '#4a3a7a', spacing: 0.5, board: 'plank', b: ['#e2d8f6', '#a898d4', '#5e4e96'] },
  // the Fox Shrine Path: a cedar road sign in a warm italic serif, cream on weathered cedar
  spRoad: { font: [700, 'italic', 'Lora', 8], fill: '#fff6e8', line: '#6a4a48', spacing: 0.4, board: 'none' },
  // the lost pilgrim's hand: a round, careful print, chalked on his day stakes
  spTag: { font: [700, 'normal', 'Mali', 6.5], fill: '#fffaf0', line: '#7a5a52', spacing: 0.6, board: 'none' },
  // his chalk on the hill: big hopeful capitals
  spChalk: { font: [700, 'normal', 'Mali', 11], fill: '#fffaf4', line: null, spacing: 1.4, board: 'none' },
  // the foxes' bank: its gilt name on black lacquer in a proper banker's serif, the small print under it in a sly
  // italic, the reserves' tag in a fussy clerk's hand
  spBank: { font: [800, 'normal', 'Fraunces', 10], fill: '#f6d68a', line: '#5a3a2a', spacing: 2, board: 'none' },
  spBankSmall: { font: [600, 'italic', 'Cormorant Garamond', 7.5], fill: '#fff2d8', line: null, spacing: 0.3, board: 'none' },
  spClerk: { font: [700, 'normal', 'Mali', 6], fill: '#6a4038', line: null, spacing: 0.8, board: 'none' },
  // the Tanuki Tea Terraces: the road signs in a fresh green italic; Sencha's stall in a showman's swash with a
  // too-earnest small print under it and a doodled price; each temperature sign its own temper (HOT in heavy capitals,
  // warm in a relaxed italic, cool in a calm round hand, ICED in thin frosty capitals spaced wide)
  ttRoad: { font: [700, 'italic', 'Lora', 8], fill: '#f8fff0', line: '#46664a', spacing: 0.4, board: 'none' },
  ttCave: { font: [700, 'italic', 'Lora', 8], fill: '#f2f0ff', line: '#4a3e7a', spacing: 0.4, board: 'none' },
  ttStall: { font: [800, 'normal', 'Cherry Swash', 10], fill: '#fffdf2', line: '#3e7046', spacing: 0.8, board: 'none' },
  ttStallSmall: { font: [600, 'italic', 'Cormorant Garamond', 7.5], fill: '#3e6a48', line: null, spacing: 0.3, board: 'none' },
  ttPrice: { font: [700, 'normal', 'Mali', 6], fill: '#5a6a3a', line: null, spacing: 0.4, board: 'none' },
  ttHot: { font: [800, 'normal', 'Fraunces', 10], fill: '#fff4e0', line: '#9a3a2a', spacing: 1.6, board: 'none' },
  ttWarm: { font: [700, 'italic', 'Alegreya', 9], fill: '#fff8e4', line: '#9a6a2a', spacing: 0.8, board: 'none' },
  ttCool: { font: [700, 'normal', 'Mali', 8.5], fill: '#f4fff0', line: '#4a8060', spacing: 0.8, board: 'none' },
  ttIced: { font: [800, 'normal', 'Bodoni Moda', 9.5], fill: '#ffffff', line: '#4a88a8', spacing: 2.2, board: 'none' },
  // the Crystal Cave: Prismaris's own signs, a nervous, very polite royal: small engraved capitals in violet ink on clear
  // crystal, his signature a big looping script; the mirrors' numbers in a gilt italic; his thrones' plaques in a
  // stately engraved serif on gilt; his MOVED note in his rounder everyday hand; the road signs a cool lilac serif
  ccPlease: { font: [800, 'normal', 'Bodoni Moda', 6], fill: '#5a3e96', line: null, spacing: 1, board: 'none' },
  ccSig: { font: [400, 'normal', 'Great Vibes', 11], fill: '#8a56c8', line: null, spacing: 0, board: 'none' },
  ccNo: { font: [800, 'italic', 'Fraunces', 6.5], fill: '#6a4428', line: null, spacing: 0.6, board: 'none' },
  ccPlaque: { font: [800, 'normal', 'Bodoni Moda', 6.5], fill: '#fff4d0', line: '#5a3a6a', spacing: 1.6, board: 'none' },
  ccSmall: { font: [700, 'normal', 'Bodoni Moda', 4.6], fill: '#5a3e96', line: null, spacing: 0.9, board: 'none' },
  ccNote: { font: [700, 'normal', 'Mali', 5.5], fill: '#6a46a0', line: null, spacing: 0.2, board: 'none' },
  ccRoad: { font: [700, 'normal', 'Alegreya', 8], fill: '#f6f2ff', line: '#4a3e7a', spacing: 0.5, board: 'none' },
  // Serpent Springs, No Rent: three hands on its signs. Marlo's rent notices in a stern rust-red slab and his own small
  // pleading hand; Grandma's bathhouse boards in a round friendly swash and her small neat hand; and the Lamias', who
  // answer in a looping pink script (no) and sign their own things in gold italic on plum. The road signs a warm cream
  // serif; the scoreboard in chalk.
  ssRent: { font: [800, 'normal', 'Fraunces', 6], fill: '#b23a2c', line: null, spacing: 0.5, board: 'none' },
  ssMarlo: { font: [700, 'normal', 'Mali', 4.6], fill: '#6a4a3a', line: null, spacing: 0.1, board: 'none' },
  ssNo: { font: [400, 'normal', 'Great Vibes', 10], fill: '#d2407c', line: null, spacing: 0, board: 'none' },
  ssGran: { font: [700, 'normal', 'Cherry Swash', 7], fill: '#7a4a34', line: null, spacing: 0.4, board: 'none' },
  ssGranSmall: { font: [700, 'normal', 'Mali', 4.8], fill: '#6a4434', line: null, spacing: 0.2, board: 'none' },
  ssOcc: { font: [800, 'normal', 'Bodoni Moda', 5.6], fill: '#fff6ee', line: null, spacing: 1.2, board: 'none' },
  ssLamia: { font: [700, 'italic', 'Cormorant Garamond', 8.5], fill: '#ffe08a', line: null, spacing: 1, board: 'none' },
  ssLamiaSmall: { font: [700, 'italic', 'Cormorant Garamond', 5.4], fill: '#ffe08a', line: null, spacing: 0.3, board: 'none' },
  ssAside: { font: [700, 'italic', 'Cormorant Garamond', 4.6], fill: '#ffc8e0', line: null, spacing: 0.1, board: 'none' },
  ssAside2: { font: [700, 'italic', 'Cormorant Garamond', 5], fill: '#b03a70', line: null, spacing: 0.1, board: 'none' },
  ssSauna: { font: [800, 'normal', 'Fraunces', 8], fill: '#ffe9c0', line: null, spacing: 1.6, board: 'none' },
  ssMilk: { font: [700, 'normal', 'Cherry Swash', 5], fill: '#ffffff', line: null, spacing: 0.4, board: 'none' },
  ssChalk: { font: [700, 'normal', 'Mali', 6], fill: '#f0fff4', line: null, spacing: 0.6, board: 'none' },
  ssChalkBig: { font: [700, 'normal', 'Mali', 11], fill: '#f0fff4', line: null, spacing: 0, board: 'none' },
  ssRoad: { font: [700, 'normal', 'Alegreya', 8], fill: '#fff6ee', line: '#6a4a52', spacing: 0.5, board: 'none' },
  // Frozen Peak (render/frozenpeak/): the snow women's own hand, frosty blue on white boards; their summer signs in a
  // warm holiday red; the snow-cone stall's awning lettering; the summit's star sign in a thin silvery italic.
  fpSummer: { font: [700, 'normal', 'Cherry Swash', 8.5], fill: '#e0604a', line: '#fff8ee', spacing: 0.8, board: 'none' },
  fpSmall: { font: [700, 'normal', 'Mali', 5.2], fill: '#4a5e96', line: null, spacing: 0.2, board: 'none' },
  fpStall: { font: [800, 'normal', 'Cherry Swash', 8], fill: '#fffaf2', line: '#c4506a', spacing: 0.6, board: 'none' },
  fpStallSmall: { font: [600, 'italic', 'Cormorant Garamond', 7], fill: '#a0485e', line: null, spacing: 0.3, board: 'none' },
  fpStar: { font: [700, 'italic', 'Cormorant Garamond', 8.5], fill: '#f4f8ff', line: '#3e4a86', spacing: 1.2, board: 'none' },
  fpRoad: { font: [700, 'normal', 'Alegreya', 8], fill: '#f6f8ff', line: '#46548e', spacing: 0.5, board: 'none' },
  fpTag: { font: [700, 'normal', 'Mali', 4.4], fill: '#c4506a', line: null, spacing: 0.2, board: 'none' },
  // the Sky Garden's (render/bottlegarden): the bottle's printed label, the garden's hurried note, the string's sign,
  // Rowan's name board
  bgLabel: { font: [800, 'normal', 'Fraunces', 14], fill: '#3e7a5e', line: '#ffffff', spacing: 1.6, board: 'none' },
  bgSmall: { font: [700, 'italic', 'Lora', 8], fill: '#c85a5a', line: null, spacing: 0.8, board: 'none' },
  bgNote: { font: [700, 'normal', 'Mali', 6.4], fill: '#3a6ab0', line: null, spacing: 0.2, board: 'none' },
  bgNoteSmall: { font: [600, 'normal', 'Mali', 4.6], fill: '#5a7ab8', line: null, spacing: 0, board: 'none' },
  bgSign: { font: [700, 'normal', 'Cherry Swash', 8], fill: '#4a8a5a', line: '#ffffff', spacing: 0.8, board: 'none' },
  bgSignSmall: { font: [700, 'normal', 'Mali', 4.4], fill: '#7a6a5a', line: null, spacing: 0.1, board: 'none' },
  bgBooth: { font: [800, 'normal', 'Alegreya', 5.4], fill: '#4a3f8c', line: null, spacing: 0.4, board: 'none' },
  // Starfall Heights (render/starfall/): the moon workshop's road signs in a warm serif on pale wood; the Moon Terrace's
  // in a moonlit italic; the paint tins' stencilled labels; the board's chalk hand; the jack's stamped brass plate; the
  // TEMPORARY BULB tag's cheery hand-lettering; the cradle's painted company name.
  sfRoad: { font: [700, 'normal', 'Alegreya', 8], fill: '#fff8ec', line: '#7a5a3e', spacing: 0.5, board: 'none' },
  sfMoonRoad: { font: [700, 'italic', 'Cormorant Garamond', 9], fill: '#4a4290', line: '#ffffff', spacing: 0.6, board: 'none' },
  sfPot: { font: [800, 'normal', 'Alegreya', 6.2], fill: '#3a3458', line: null, spacing: 0.4, board: 'none' },
  sfChalkBig: { font: [700, 'normal', 'Mali', 10], fill: '#f6f4ff', line: null, spacing: 0.6, board: 'none' },
  sfChalk: { font: [600, 'normal', 'Mali', 7], fill: '#e8e6f6', line: null, spacing: 0.3, board: 'none' },
  sfPlate: { font: [800, 'normal', 'Fraunces', 6.4], fill: '#6a4a1e', line: null, spacing: 0.5, board: 'none' },
  sfPlateSmall: { font: [600, 'italic', 'Fraunces', 5], fill: '#7a5a2e', line: null, spacing: 0.3, board: 'none' },
  sfBulb: { font: [700, 'normal', 'Cherry Swash', 8], fill: '#7a3a2a', line: '#fff8e0', spacing: 0.5, board: 'none' },
  sfCradle: { font: [800, 'normal', 'Fraunces', 7], fill: '#f4fbff', line: '#3e6e98', spacing: 0.8, board: 'none' },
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
// (`maxW`: the words are narrowed to fit that width, so they never run off what they're written on)
export function letterWords(P, x, y, text, style, maxW = null) {
  const s = typeof style === 'string' ? STYLES[style] : style;
  P.items.push({ line: false, draw: (ctx) => {
    ctx.save();
    ctx.font = fontOf(s);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if ('letterSpacing' in ctx) ctx.letterSpacing = `${s.spacing}px`;
    const tw = maxW ? ctx.measureText(text).width : 0;
    if (tw > maxW) {
      ctx.translate(x, y);
      ctx.scale(maxW / tw, 1);
      ctx.translate(-x, -y);
    }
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

// How wide the words come out (null where there's no canvas to measure with).
let MEASURE = null;
export function wordsWidth(text, style) {
  const s = typeof style === 'string' ? STYLES[style] : style;
  if (!MEASURE) {
    if (typeof document === 'undefined') return null;
    MEASURE = document.createElement('canvas').getContext('2d');
  }
  MEASURE.font = fontOf(s);
  if ('letterSpacing' in MEASURE) MEASURE.letterSpacing = `${s.spacing}px`;
  return MEASURE.measureText(text).width;
}

// A sign: its board, then its words. The board grows to fit its words (never words running off their board: the Glade's
// SOLD OUT card, 2026-12-06), and the words are held inside it.
export function letterSign(P, x, y, text, style, w) {
  const s = typeof style === 'string' ? STYLES[style] : style;
  const pad = Math.max(3, s.font[3] * 0.6);
  const tw = wordsWidth(text, s);
  if (tw != null) w = Math.max(w, Math.ceil(tw + pad * 2));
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
  letterWords(P, x, y + 0.5, text, s, w - pad);
}
