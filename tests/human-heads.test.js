// Every humanoid made from now on gets a head at the best bosses' level, and its own (2026-12-09, the player on
// the Snow Girl's first head: "The eyes and hair needs to be made from scratch, human characters should never be
// this simple looking. At bare minimum they look like the newest made bosses or other very high quality ones",
// "even trainee is simple hair, find others", then "needs to make a unique fitting head for her, that needs to
// be a check fitting hair eyes also" and "this had to be done to all upcoming humanoid characters").
//
// A humanoid is a monster or boss made from a copy of a person-shaped base (kid, maiden, queen, grown-up,
// player, serpent, winged, centaur, deertaur, and the legless spirit since 2026-12-10). Each one made from now on (not in BEFORE) keeps a head card,
// HEAD_CARD in its folder's head.js, saying what its head is meant to be (id, face and hair pieces, eye centres,
// cheeks, eye family, colours; `head` its skin's piece if apart from its features); this test draws it and holds it to:
//   - its own head shape: not a ball (cheeks, jaw and chin shaped), not a copy of any other painted head, and
//     fitting what it is: a child's face short, a grown-up's long; its cheeks as full where the card says
//   - eyes at the bosses' level: the resting face as finely painted as theirs, each eye built of as many
//     layers (lid wash, crease, lash and wing, lid shadow, white, iris rim and gradient, fibres, lights); and
//     its own eye family (shape, turn and signature glint), checked against its drawn shape, used by no one else
//   - hair at the bosses' level: as many painted marks, real locks, glints and soft shading masses as theirs;
//     hair clearly apart from the skin; light hair shaded in hue-shifted shadows, never just a darker tint
// The levels are the lowest of Lady Marigold's, Chanterelle's, Nightquill's and Velvet's (measured 2026-12-09:
// faces 76..120 marks, eyes 26..47 per eye, hair 105..192 marks, 10..35 locks, 14..36 glints); the Lamia
// Trainee's hair (21 marks, 5 locks, no glints) and the Snow Girl's first head (a ball, 4 marks an eye) fail.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

// (a path that keeps its points, so a piece's shapes can be measured)
globalThis.Path2D = class {
  constructor() { this.p = []; }
  moveTo(x, y) { this.p.push([x, y]); }
  lineTo(x, y) { this.p.push([x, y]); }
  closePath() {}
  rect(x, y, w, h) { this.p.push([x, y], [x + w, y], [x + w, y + h], [x, y + h]); }
  roundRect(x, y, w, h) { this.rect(x, y, w, h); }
  ellipse(x, y, rx, ry, a = 0, s = 0, e = Math.PI * 2) {
    for (let i = 0; i <= 24; i++) {
      const t = s + ((e - s) * i) / 24;
      const px = Math.cos(t) * rx;
      const py = Math.sin(t) * ry;
      this.p.push([x + px * Math.cos(a) - py * Math.sin(a), y + px * Math.sin(a) + py * Math.cos(a)]);
    }
  }
  arc(x, y, r, s, e) { this.ellipse(x, y, r, r, 0, s, e); }
  arcTo() {}
  addPath(q) { this.p.push(...q.p); }
  quadraticCurveTo(a, b, x, y) { this.p.push([x, y]); }
  bezierCurveTo(a, b, c, d, x, y) { this.p.push([x, y]); }
};
const { installFakeScreen, fakeCanvas } = await import('./support/fake-screen.js');
installFakeScreen();
const { ARTS } = await import('../src/render/mobs/index.js');
const { MOBS } = await import('../src/data/mobs.js');
const { allPieces, pieceArt, PIECE_LOG } = await import('../src/render/bossart/kit.js');

const RENDER = fileURLToPath(new URL('../src/render/', import.meta.url));
const HUMANOID = ['kid', 'maiden', 'queen', 'grownup', 'player', 'serpent', 'winged', 'centaur', 'deertaur', 'spirit'];
// (the humanoids made on base copies before this check, 2026-12-09; and those on their own copy of the dressed rig
// (render/<name>/rig.js, dressRig) before it learned to read them, 2026-12-11)
const BEFORE = new Set(['lamiamanager', 'lamiastaff', 'lamiatrainee', 'ophidia', 'saunalamia', 'alder', 'chanterelle', 'diva', 'hostess', 'marionette', 'monday', 'nightquill', 'twins', 'velvet']);
// The levels: the lowest of the best bosses'.
const LEVEL = { face: 75, eye: 24, hair: 100, locks: 10, glints: 6, soft: 60 };
// How different a head's shape must be from every other (its widths down the face against theirs, and its
// length: Velvet's against the Lamia Trainee's, the closest two meant to differ, is 6.3), and how far from a
// plain oval (the bosses' are 6.8..9.2 from one, the Snow Girl's first head 3.9).
const OWN_SHAPE = 6;
const NOT_A_BALL = 6;
// What a face's length (against its width) says about its age, by base.
const AGE = { kid: [0.9, 1.12], grownup: [1.2, 1.6], queen: [1.2, 1.6] };
const AGE_ANY = [1.05, 1.5];
// The eye families taken: the bosses' painted eyes (shape, turn, glint).
const TAKEN = [
  ['tall', 'down', 'flower'], // Lady Marigold: tall soft drooping eyes, a five-petal marigold glint
  ['almond', 'level', 'round'], // Velvet: deep-set almond under a heavy lid
  ['tall', 'level', 'round'], // Chanterelle
  ['round', 'level', 'round'], // Nightquill (behind her glasses)
  ['almond', 'up', 'slit'], // the Lamia: gold slit
];

// The boss heads the new ones are measured against (the shape only: their pieces vary in kind).
const BOSSES = { marigold: /^mg:face/, chanterelle: /^ch:faceBase/, nightquill: /^nq:faceBase/, velvet: /^vv:face/, lamiatrainee: /^lamT:face/ };

function drawOnce(id) {
  const def = MOBS[id];
  assert.ok(def, `no monster '${id}'`);
  const m = { def, hp: def.hp, uid: 1, x: 0, y: 0, dir: 1, state: 'idle', attackAt: -99, gloatAt: -99, aggroUntil: 0, odo: 0, flash: 0, phase: 0 };
  const a = { t: 0.5, now: 0.5, dt: 1 / 30, mood: 'calm', moving: false, mo: {}, hurtAgo: 9, flip: false, flash: 0, alpha: 1 };
  ARTS[def.art].rig.draw(fakeCanvas(300, 300).getContext('2d'), m, a);
  return allPieces().filter((p) => p.P);
}
const boxOf = (pts) => {
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) };
};
// a head's outline: the biggest outlined shape in its face piece
function headOutline(items) {
  const area = (q) => {
    const b = boxOf(q.path.p);
    return (b.x1 - b.x0) * (b.y1 - b.y0);
  };
  return items.filter((q) => q.line && q.path.p.length > 8).sort((a, b) => area(b) - area(a))[0]?.path.p;
}
// its widths down the face (top to chin, a share of its width), its length against its width, where it's widest
function profile(pts) {
  const b = boxOf(pts);
  const W = b.x1 - b.x0;
  const H = b.y1 - b.y0;
  const rows = [];
  let widest = 0;
  let at = 0;
  for (let k = 1; k < 40; k++) {
    const y = b.y0 + (H * k) / 40;
    const hit = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      const q = pts[(i + 1) % pts.length];
      if ((p[1] - y) * (q[1] - y) <= 0 && p[1] !== q[1]) hit.push(p[0] + ((y - p[1]) / (q[1] - p[1])) * (q[0] - p[0]));
    }
    const w = hit.length > 1 ? (Math.max(...hit) - Math.min(...hit)) / W : 0;
    rows.push(w);
    if (w > widest) [widest, at] = [w, k / 40];
  }
  return { rows, long: H / W, at };
}
const shapeGap = (a, b) => Math.sqrt(a.rows.reduce((s, v, k) => s + (v - b.rows[k]) ** 2, 0) / a.rows.length) * 100 + Math.abs(a.long - b.long) * 50;
const ballGap = (a) => Math.sqrt(a.rows.reduce((s, v, k) => s + (v - Math.sqrt(Math.max(0, 1 - (2 * ((k + 1) / 40) - 1) ** 2))) ** 2, 0) / a.rows.length) * 100;
const isWhite = (f) => typeof f === 'string' && /255,\s*255,\s*255|#fff\b|#ffffff/i.test(f);
const hsl = (hex) => {
  const n = parseInt(hex.slice(1, 7), 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => v / 255);
  const mx = Math.max(r, g, b);
  const mn = Math.min(r, g, b);
  const l = (mx + mn) / 2;
  if (mx === mn) return [0, 0, l];
  const d = mx - mn;
  const s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
  const h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, s, l];
};
const hueGap = (a, b) => Math.abs(((hsl(a)[0] - hsl(b)[0] + 540) % 360) - 180);

// the humanoids made from now on: base copies on a person-shaped base, not in BEFORE
// (2026-12-11, the player: "teaching the two checks to read the new rig": a character on its own copy of the dressed
// rig, render/<name>/rig.js, says its kind in its index.js's dressRig('<kind>', ...), Yuki-onna and Lady Fubuki the first)
const NEW = [];
for (const dir of readdirSync(RENDER)) {
  if (BEFORE.has(dir)) continue;
  const base = join(RENDER, dir, 'base.js');
  const dressed = join(RENDER, dir, 'rig.js');
  const index = join(RENDER, dir, 'index.js');
  const kind = existsSync(base)
    ? readFileSync(base, 'utf8').match(/blankRig\('(\w+)'/)?.[1]
    : existsSync(dressed) && existsSync(index) && /export function dressRig/.test(readFileSync(dressed, 'utf8'))
      ? readFileSync(index, 'utf8').match(/dressRig\('(\w+)'/)?.[1]
      : null;
  if (HUMANOID.includes(kind)) NEW.push({ dir, kind });
}
const CARDS = [];
for (const { dir, kind } of NEW) {
  const file = join(RENDER, dir, 'head.js');
  const card = existsSync(file) ? (await import(new URL(`../src/render/${dir}/head.js`, import.meta.url))).HEAD_CARD : null;
  CARDS.push({ dir, kind, card });
}
const BOSS_SHAPES = {};
for (const [id, re] of Object.entries(BOSSES)) {
  const pcs = drawOnce(id);
  BOSS_SHAPES[id] = profile(headOutline(pcs.find((p) => re.test(p.key)).P.items));
}
const measured = new Map();
function measure({ card }) {
  if (measured.has(card.id)) return measured.get(card.id);
  const pcs = drawOnce(card.id);
  const face = pcs.find((p) => card.face.test(p.key));
  assert.ok(face, `${card.id}: no piece matching its card's face (${card.face})`);
  // (its skin may be its own piece, card.head: then the outline is read there and both count as its face)
  const skin = card.head ? pcs.find((p) => card.head.test(p.key)) : face;
  assert.ok(skin, `${card.id}: no piece matching its card's head (${card.head})`);
  const fi = face.P.items;
  const eyes = card.eyes.map(([ex, ey]) => fi.filter((q) => {
    if (!q.path?.p?.length) return false;
    const b = boxOf(q.path.p);
    return Math.abs((b.x0 + b.x1) / 2 - ex) < 7 && Math.abs((b.y0 + b.y1) / 2 - ey) < 7 && b.x1 - b.x0 < 18;
  }).length);
  const hair = pcs.filter((p) => card.hair.test(p.key)).flatMap((p) => p.P.items);
  const r = {
    // (a head drawn narrower than it's laid out, card.nx, is measured as it's shown)
    shape: profile(headOutline(skin.P.items).map(([x, y]) => [x * (card.nx ?? 1), y])),
    face: fi.length + (skin === face ? 0 : skin.P.items.length),
    eyes,
    hair: hair.length,
    locks: hair.filter((q) => q.line).length,
    glints: hair.filter((q) => isWhite(q.fill)).length,
    soft: hair.filter((q) => q.blur).length,
  };
  measured.set(card.id, r);
  return r;
}

test('every humanoid made from now on keeps a head card', () => {
  for (const { dir, card } of CARDS) {
    assert.ok(card, `${dir}: a humanoid made from now on needs HEAD_CARD in render/${dir}/head.js (tests/human-heads.test.js says what it holds)`);
    for (const k of ['id', 'face', 'hair', 'eyes', 'shape', 'eye', 'colours']) assert.ok(card[k] != null, `${dir}: its head card has no '${k}'`);
  }
});

test('its head is its own shape, not a ball, and fits what it is', () => {
  const seen = [];
  for (const c of CARDS.filter((q) => q.card)) {
    const { card, kind } = c;
    const s = measure(c).shape;
    assert.ok(ballGap(s) >= NOT_A_BALL, `${card.id}: its head is a plain oval (${ballGap(s).toFixed(1)} from one, at least ${NOT_A_BALL}): shape its cheeks, jaw and chin`);
    for (const [id, o] of [...Object.entries(BOSS_SHAPES), ...seen]) {
      assert.ok(shapeGap(s, o) >= OWN_SHAPE, `${card.id}: its head's shape is ${id}'s (${shapeGap(s, o).toFixed(1)} apart, at least ${OWN_SHAPE})`);
    }
    const [lo, hi] = AGE[kind] ?? AGE_ANY;
    assert.ok(s.long >= lo && s.long <= hi, `${card.id}: its face is ${s.long.toFixed(2)} long to its width; on a ${kind} base it should be ${lo}..${hi}`);
    const full = { high: [0, 0.42], mid: [0.4, 0.52], low: [0.5, 1] }[card.shape.cheeks];
    assert.ok(full, `${card.id}: its card's shape.cheeks is high, mid or low`);
    assert.ok(s.at >= full[0] && s.at <= full[1], `${card.id}: its card says its cheeks are fullest ${card.shape.cheeks}, but its face is widest at ${(s.at * 100).toFixed(0)}% down`);
    seen.push([card.id, s]);
  }
});

test("its eyes are painted at the bosses' level, in a family of its own", () => {
  const taken = TAKEN.map((f) => f.join(' '));
  for (const c of CARDS.filter((q) => q.card)) {
    const { card } = c;
    const r = measure(c);
    assert.ok(r.face >= LEVEL.face, `${card.id}: its resting face has ${r.face} painted marks (the bosses' at least ${LEVEL.face})`);
    r.eyes.forEach((n, i) => assert.ok(n >= LEVEL.eye, `${card.id}: eye ${i + 1} is built of ${n} layers (the bosses' at least ${LEVEL.eye}: lid wash, crease, lash and wing, lid shadow, white, iris rim and gradient, fibres, lights)`));
    const { family, turn, glint, open } = card.eye;
    // (its drawn opening must be what its family says: round about as tall as wide, tall taller, almond wider)
    const b = boxOf(open);
    const asp = (b.y1 - b.y0) / (b.x1 - b.x0);
    const ok = { round: [0.85, 1.12], tall: [1.1, 1.6], almond: [0.5, 0.86], wide: [0.5, 0.86] }[family];
    assert.ok(ok, `${card.id}: eye family '${family}' is round, tall, almond or wide`);
    assert.ok(asp >= ok[0] && asp <= ok[1], `${card.id}: its eyes are called ${family} but are ${asp.toFixed(2)} tall to wide`);
    const key = [family, turn, glint].join(' ');
    assert.ok(!taken.includes(key), `${card.id}: its eyes (${key}) are another's: change the shape, the turn or the signature glint`);
    taken.push(key);
  }
});

test("its hair is painted at the bosses' level, apart from its skin", () => {
  for (const c of CARDS.filter((q) => q.card)) {
    const { card } = c;
    const r = measure(c);
    assert.ok(r.hair >= LEVEL.hair, `${card.id}: its hair has ${r.hair} painted marks (the bosses' at least ${LEVEL.hair})`);
    assert.ok(r.locks >= LEVEL.locks, `${card.id}: its hair has ${r.locks} locks (the bosses' at least ${LEVEL.locks})`);
    assert.ok(r.glints >= LEVEL.glints, `${card.id}: its hair has ${r.glints} glints (the bosses' at least ${LEVEL.glints})`);
    assert.ok(r.soft >= LEVEL.soft, `${card.id}: its hair has ${r.soft} soft shading marks (the bosses' at least ${LEVEL.soft})`);
    const { skin, hair, hairShadow } = card.colours;
    const [, , ls] = hsl(skin);
    const [, , lh] = hsl(hair);
    assert.ok(hueGap(skin, hair) >= 40 || Math.abs(ls - lh) >= 0.12, `${card.id}: its hair (${hair}) is too near its skin (${skin}) to read apart`);
    if (lh > 0.7) assert.ok(hueGap(hair, hairShadow) >= 12, `${card.id}: light hair needs hue-shifted shadows (${hair} to ${hairShadow} only ${hueGap(hair, hairShadow).toFixed(0)} degrees)`);
  }
});

// (2026-12-09, the player on the Snow Girl's near sleeve sitting on her coat as its own outlined blob: "flag this, like
// the lamia thing exactly the same problem of it not merging and looking out of place". The Lamia queen's fix: sleeve
// and body one cloth at the shoulder, no outline along the seam; her part check's "shoulder" join, seamless, catches a
// line there. The Snow Girl's checks had elbows and knees but no shoulder, so nothing looked.)
test("its part checks look at its shoulders: a seamless shoulder join", () => {
  for (const c of CARDS.filter((q) => q.card)) {
    const { card } = c;
    const joins = ARTS[MOBS[card.id].art]?.checks?.joins ?? [];
    // (both shoulders: 2026-12-09, the Snow Girl's far sleeve with her coat's edge outlined across its root, "the other
    // hand is not fixed, needs the queen lamia kinda fix ... make a check for it")
    for (const k of ['N', 'F']) {
      const sh = joins.filter(([label, , , , opt = {}]) => new RegExp(`^shoulder ${k}`).test(label) && (opt.seamless === undefined || opt.seamless === true || (Array.isArray(opt.seamless) && opt.seamless.includes(0))));
      assert.ok(sh.length, `${card.id}: its part checks (checks.joins) need a seamless 'shoulder ${k}' join along the seam where its ${k === 'N' ? 'near' : 'far'} sleeve meets its body (tools/partcheck.html; the Lamia queen's, render/ophidia/index.js; the Snow Girl's)`);
    }
  }
});

// (2026-12-09, the player on the Snow Girl's coat, its top on her chest and its skirt on her hips: "even the dress
// needs a check to make it an actual dress not 2 disconnected parts". Clothes drawn in pieces get the part check's
// garment rule along every seam between pieces (colour flows on across it, the outline runs on with no notch); a
// humanoid with no clothes in pieces says so on its card: `garment: false`.)
test("its clothes are checked as whole garments: a garments rule along each seam between pieces", () => {
  for (const c of CARDS.filter((q) => q.card)) {
    const { card } = c;
    if (card.garment === false) continue;
    const g = ARTS[MOBS[card.id].art]?.checks?.garments ?? [];
    assert.ok(g.length && g.every(([part, seams]) => [part].flat().every((p) => typeof p === 'string') && seams.length), `${card.id}: its part checks need checks.garments: [[part, [[seamEndA, seamEndB], ...]]] for clothes drawn in pieces (tools/partcheck.html; the Snow Girl's coat), or garment: false on its HEAD_CARD`);
  }
});

// (2026-12-09, the player on the Snow Girl's sleeves, each a shade off where its pieces met, at the elbow and the
// shoulder: "color mismatch on both hands clothing, need a check for it". The part check's cloth rule: drawn without
// outlines, no hard step between two shades of one colour anywhere inside the clothes' fill. Clothes in pieces share
// one light (the Snow Girl's sleeves take her coat's gradient into their own frames every frame).)
test("its clothes are one cloth in one light: a cloth rule over its sleeves and body clothes", () => {
  for (const c of CARDS.filter((q) => q.card)) {
    const { card } = c;
    if (card.garment === false) continue;
    const cl = ARTS[MOBS[card.id].art]?.checks?.cloth ?? [];
    assert.ok(cl.length && cl.every(([parts]) => Array.isArray(parts) && parts.length), `${card.id}: its part checks need checks.cloth: [[[parts...]]] over its clothes (both sleeves and what they join), tools/partcheck.html; or garment: false on its HEAD_CARD`);
  }
});

// (2026-12-09, the player on the Snow Girl's faces: "her tongue is out a lot how are you missing this". Her
// resting face showed the tip of her tongue, so did her blink, her shiver, her aim and her dizzy face. A tongue out is
// for the moments about it (a lick, catching a snowflake): each face is drawn and a tongue out found by its dark
// colour, card.tongue.dark, in a shaded fill; the faces showing one must be those card.tongue.faces names, at most
// two, never the resting face or the blink. card.faces names its faces, card.facePiece draws one.)
// (a colour however it's written, '#ff93ac' or 'rgba(255, 147, 172, 0.95)', as its red, green and blue, so a tongue
// painted see-through in its own colour is still found)
const rgbOf = (v) => {
  const t = String(v ?? '').trim().toLowerCase();
  if (/^#[0-9a-f]{6}/.test(t)) return [1, 3, 5].map((i) => parseInt(t.slice(i, i + 2), 16)).join(',');
  const m = t.match(/^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/);
  return m ? m.slice(1, 4).join(',') : t;
};
const stopsOf = (f) => {
  if (typeof f === 'string') return [f];
  if (typeof f !== 'function') return [];
  const st = [];
  const g = { addColorStop: (o, c) => st.push(c) };
  try { f({ createLinearGradient: () => g, createRadialGradient: () => g, createConicGradient: () => g }); } catch { /* not a gradient */ }
  return st;
};
test('its tongue is only out when it means to be, never at rest', () => {
  for (const c of CARDS.filter((q) => q.card)) {
    const { card } = c;
    assert.ok(card.faces?.length && typeof card.facePiece === 'function' && card.tongue?.dark && Array.isArray(card.tongue.faces), `${card.id}: its head card needs faces, facePiece and tongue: { dark, faces } (tests/human-heads.test.js)`);
    const dark = rgbOf(card.tongue.dark);
    const out = card.faces.filter((name) => {
      const pc = card.facePiece(name);
      pieceArt(pc, 1);
      return pc.P.items.some((q) => stopsOf(q.fill).some((v) => rgbOf(v) === dark) || rgbOf(q.lc) === dark);
    });
    for (const f of out) assert.ok(card.tongue.faces.includes(f), `${card.id}: its '${f}' face shows its tongue out, not one of its card's tongue faces (${card.tongue.faces.join(', ')})`);
    assert.ok(card.tongue.faces.length <= 2, `${card.id}: its tongue is out in ${card.tongue.faces.length} faces: keep it to the moments about it, two at most`);
    for (const f of ['idle', 'blink']) assert.ok(!card.tongue.faces.includes(f) && !out.includes(f), `${card.id}: its tongue shows in its ${f} face`);
  }
});

// (2026-12-09, the player on the Snow Girl: "She's hunched over please for fuck sakes make a check to not make it
// again". Her head sat 4.6 units in front of her spine and low, her chin sunk into her collar. Drawn standing at
// rest over a few breaths: its head's middle must sit over its feet (within POSTURE.forward of its head's width) and
// its chin clear of its collar's top under it (above it by at least -POSTURE.sunk of its head's height: a chin resting on the collar reads as hunched). card.collar: its
// collar or neckline piece.)
const POSTURE = { forward: 0.08, sunk: -0.02 };
const onScreen = (T, [x, y]) => [T.a * x + T.c * y + T.e, T.b * x + T.d * y + T.f];
test('it stands up straight: its head over its body, its chin clear of its collar', () => {
  for (const c of CARDS.filter((q) => q.card)) {
    const { card } = c;
    assert.ok(card.collar, `${card.id}: its head card needs collar: its collar or neckline piece (tests/human-heads.test.js)`);
    const def = MOBS[card.id];
    const m = { def, hp: def.hp, uid: 1, x: 0, y: 0, dir: 1, state: 'idle', attackAt: -99, gloatAt: -99, aggroUntil: 0, odo: 0, flash: 0, phase: 0, restUntil: 0 };
    const mo = {};
    let worstF = 0, worstS = -1;
    for (let f = 0; f <= 150; f++) {
      const t = 0.5 + f / 30;
      const a = { t, now: t, dt: 1 / 30, mood: 'calm', moving: false, mo, hurtAgo: 9, flip: false, flash: 0, alpha: 1 };
      PIECE_LOG.list = [];
      PIECE_LOG.on = f % 30 === 0 && f > 0;
      ARTS[def.art].rig.draw(fakeCanvas(300, 300).getContext('2d'), m, a);
      if (!PIECE_LOG.on) continue;
      PIECE_LOG.on = false;
      const headRe = card.head ?? card.face;
      const H = PIECE_LOG.list.find((e) => headRe.test(e.pc.key));
      const K = PIECE_LOG.list.find((e) => card.collar.test(e.pc.key));
      assert.ok(H && K, `${card.id}: its head (${headRe}) and collar (${card.collar}) weren't drawn at rest`);
      const hp = headOutline(H.pc.P.items).map((p) => onScreen(H.m, p));
      const hb = boxOf(hp);
      const kp = (K.pc.P.items.flatMap((q) => q.path?.p ?? [])).map((p) => onScreen(K.m, p));
      const chinX = hp.reduce((b, p) => (p[1] > b[1] ? p : b))[0];
      const near = kp.filter((p) => Math.abs(p[0] - chinX) < (hb.x1 - hb.x0) * 0.12);
      const collarTop = Math.min(...(near.length ? near : kp).map((p) => p[1]));
      // (its feet are where it stands: the drawing's origin, x 0; it faces +x here (dir 1, not flipped). Forward only
      // (2026-12-11): the rule is about a hunch; a head tipped back in a yawn or a laugh is not one (Yuki-onna's yawn))
      const fwd = (hb.x0 + hb.x1) / 2 / (hb.x1 - hb.x0);
      const sunk = (hb.y1 - collarTop) / (hb.y1 - hb.y0);
      worstF = Math.max(worstF, fwd);
      worstS = Math.max(worstS, sunk);
    }
    console.log(`# ${card.id}: head forward ${worstF.toFixed(3)} of its width, chin sunk ${worstS.toFixed(3)} of its height`);
    assert.ok(worstF <= POSTURE.forward, `${card.id}: its head sits ${(worstF * 100).toFixed(0)}% of its width off its feet at rest: hunched forward (at most ${POSTURE.forward * 100}%)`);
    assert.ok(worstS <= POSTURE.sunk, `${card.id}: its chin is sunk ${(worstS * 100).toFixed(0)}% of its head's height into its collar at rest: hunched (it must sit at least ${-POSTURE.sunk * 100}% above it)`);
  }
});
