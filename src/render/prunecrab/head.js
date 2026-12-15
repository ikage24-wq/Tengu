// The Pruning Crab's shell, hat and face (2026-12-15, a new monster for Rootwood Hollow's Bramble Tunnels, in the Bell
// Cub's slot): painted with the bosses' fine painting kit (render/bossart/kit.js); its eyes offered as styles on a
// switch (EYE_STYLES) for the player to pick from.
// Who it is: Warden Nightquill's gardener, who keeps the brambles in trim all night. Fussy, proud of its work, never
// still: always one more twig to snip. A ripe blackberry for a hat, the Warden's navy bow tie with a gold moon on it,
// little wellies on its feet, and one claw that is a pair of garden shears.
// Its design units: 1 unit = FK game px; the middle of the shell at its rim at the origin, y down, facing right (+x).
// Three pieces, so the hat can wobble on its own: the shell (with the mouth), the hat, the eyes on their two bumps.
import { cr, poly, ribbon, swell, rgba, mixHex, lin, rad, ell, piece, drawPiece, clamp, TAU } from '../bossart/kit.js';
import { eyeGeom, irisAt } from '../bossart/face.js';

export const FK = 0.56;
const LWD = 2 / (FK * 0.8); // (drawn at the rig's scale, 0.8: a 2 px line in the game)
export const T = {
  out: '#6b3d5c',
  SHELL: { hi: '#ffdfe2', top: '#f5a3b4', mid: '#e57f9d', low: '#cf6390', belly: '#fff1dd', bellySh: '#f0cdb8', sh: '#a84a80' },
  BERRY: { hi: '#c79ae6', lt: '#8e5cc0', mid: '#5f3798', dk: '#3c2270' },
  LEAF: { hi: '#a6dc7a', mid: '#5fae5a', dk: '#357a4c' },
  NAVY: { lt: '#5268b4', mid: '#34468c', dk: '#222e62' },
  GOLD: { hi: '#fff3b8', mid: '#f7c95a', dk: '#c88a2c' },
  BLUSH: '#ff8296',
  MOUTH: { line: '#6b3d5c', inside: '#a04a5e', tongue: '#ff9aa4' },
  WHITE: '#fffdf8',
  LASH: '#37324c',
};

export const EYE_STYLES = {
  A: { label: 'A  fussy: amber, a lid half down, checking your work; a leaf of light in them' },
  B: { label: 'B  eager: big berry-violet, sparkling like a ripe berry' },
  C: { label: 'C  night shift: deep moonlit blue, a crescent moon shining in them' },
};
export const EYE = { style: 'A' }; // (the player's pick, 2026-12-15)
const IRIS = {
  A: { ring: '#6a3a14', dk: '#9a5a1c', mid: '#dd9128', base: '#ffc34e', lt: '#fff2a6' },
  B: { ring: '#4a1c66', dk: '#6f2f96', mid: '#a34fc8', base: '#dc86e6', lt: '#ffd6f4' },
  C: { ring: '#1a2a66', dk: '#2a4494', mid: '#3f74c8', base: '#74b4ee', lt: '#d8f4ff' },
};
const STY = {
  A: { fam: 'halfmoon', k: [1.12, 1.22], ir: [0.6, 0.72], lid: 0.06, pupil: 0.4, roll: 0.34 },
  B: { fam: 'round', k: [1, 1.04], ir: [0.74, 0.76], lid: 0, pupil: 0.42, roll: 0.3 },
  C: { fam: 'tareme', k: [1.12, 1.16], ir: [0.66, 0.74], lid: 0.04, pupil: 0.4, roll: 0.32 },
};
// (the two bumps its eyes sit in: middle, radius)
const BUMP = [{ x: -0.6, y: -27, r: 10.2, o: -1, w: 14.2, h: 15 }, { x: 20.6, y: -26.4, r: 8.9, o: 1, w: 11.2, h: 14.2 }];

function eye(P, clip, sp, b) {
  const S = STY[EYE.style] ?? STY.A;
  const IR = IRIS[EYE.style] ?? IRIS.A;
  const e = { x: b.x + 1, y: b.y + 0.6, w: b.w, h: b.h, o: b.o };
  const w = e.w * 0.46;
  const arc = (up, d = 3) => cr([[e.x - w, e.y + (up ? 2 : -0.6)], [e.x - w * 0.5, e.y + (up ? 2 - d : d - 1.2)], [e.x, e.y + (up ? 1 - d : d)], [e.x + w * 0.5, e.y + (up ? 2 - d : d - 1.2)], [e.x + w, e.y + (up ? 2 : -0.6)]], false, 5);
  if (sp.joy) return P.stroke(arc(true, 3.6), T.LASH, 1.8, { clip });
  if (sp.tight) {
    const d = -e.o;
    return P.stroke(cr([[e.x - d * w, e.y - 3.4], [e.x + d * w * 0.7, e.y + 0.4], [e.x - d * w, e.y + 4]], false, 2), T.LASH, 1.7, { clip });
  }
  if ((sp.close ?? 0) > 0.9) return P.stroke(arc(false, 2.8), T.LASH, 1.7, { clip });
  const g = eyeGeom(S.fam, e.x, e.y, e.w * S.k[0], e.h * S.k[1], e.o, { lid: clamp((sp.wide ? 0 : S.lid) + (sp.lid ?? 0), 0, 0.9), cross: sp.cross ?? 0, bot: sp.bot ?? 0, close: 0 });
  const open = poly(cr([...g.top, ...g.bot.slice(1, -1)], true, 5));
  const W = [clip, open];
  P.detail(open, lin(0, e.y - e.h / 2, 0, e.y + e.h / 2, [[0, mixHex(T.WHITE, '#b9b4d8', 0.6)], [0.6, T.WHITE]]), { clip });
  const ia = irisAt(g, { look: (sp.look ?? [0, 0]).map((v) => v * S.roll) }, { r: S.ir, drop: 0.04 });
  const iris = ell(ia.x, ia.y, ia.rx, ia.ry);
  const WI = [...W, iris];
  P.detail(iris, lin(ia.x, ia.y - ia.ry, ia.x, ia.y + ia.ry, [[0, IR.dk], [0.4, IR.mid], [0.76, IR.base], [1, IR.lt]]), { clip: W });
  P.detail(ell(ia.x, ia.y + ia.ry * 0.6, ia.rx * 0.7, ia.ry * 0.32), rgba(IR.lt, 0.75), { clip: WI, blur: 0.8 });
  P.detail(ell(ia.x, ia.y, ia.rx * S.pupil, ia.ry * S.pupil), rgba(IR.ring, 0.94), { clip: WI, blur: 0.5 });
  P.detail(iris, 'rgba(0,0,0,0)', { clip: W, stroke: IR.ring, slw: 0.8 });
  P.detail(poly(ribbon(g.top, () => e.h * 0.18, { n: 1 })), rgba(IR.ring, 0.28), { clip: W, blur: 0.8 });
  const gx = ia.x + ia.rx * 0.3;
  const gy = ia.y - ia.ry * 0.36;
  const r = ia.ry * 0.36;
  if (EYE.style === 'A') {
    // (a leaf of light)
    P.detail(poly(cr([[gx - r, gy + r * 0.7], [gx - r * 0.5, gy - r * 0.5], [gx + r, gy - r * 0.8], [gx + r * 0.5, gy + r * 0.5]], true, 5)), '#ffffff', { clip: W });
  } else if (EYE.style === 'B') {
    // (three dots together, a berry's shine)
    for (const [a, c, q] of [[-0.35, -0.3, 0.62], [0.6, -0.1, 0.5], [0.06, 0.62, 0.42]]) P.detail(ell(gx + a * r, gy + c * r, q * r, q * r), '#ffffff', { clip: W });
  } else {
    // (a crescent)
    const moon = [];
    const mx = ia.x + ia.rx * 0.12;
    const my = ia.y - ia.ry * 0.26;
    const R = ia.ry * 0.42;
    for (let i = 0; i <= 12; i++) moon.push([mx + Math.cos(-2 + i * 0.3) * R, my + Math.sin(-2 + i * 0.3) * R]);
    for (let i = 12; i >= 0; i--) moon.push([mx - R * 0.42 + Math.cos(-1.35 + i * 0.2) * R * 0.86, my + R * 0.16 + Math.sin(-1.35 + i * 0.2) * R * 0.86]);
    P.detail(poly(moon), '#ffffff', { clip: W });
  }
  P.detail(ell(ia.x - ia.rx * 0.42, ia.y + ia.ry * 0.5, ia.rx * 0.16, ia.rx * 0.16), rgba('#ffffff', 0.9), { clip: W });
  P.detail(poly(ribbon(g.top, (u) => 0.9 + Math.sin(u * Math.PI) * 1.1, { n: 3, caps: false })), T.LASH);
}

// Its expressions: the eyes, the mouth (cat, flat, o, open, wobble, grit), blush.
const EXPR = {
  calm: { eye: { look: [0.2, 0.1] }, mouth: 'cat' },
  blink: { eye: { close: 1 }, mouth: 'cat' },
  set: { eye: { look: [0.7, 0.1], cross: 0.1 }, mouth: 'grit' },
  happy: { eye: { joy: 1 }, mouth: 'open', blush: 1.5 },
  ouch: { eye: { tight: 1 }, mouth: 'wobble' },
  peer: { eye: { look: [0.9, 0.5], lid: 0.12, bot: 0.14 }, mouth: 'flat' },
  proud: { eye: { close: 1 }, mouth: 'cat', blush: 1.6 },
  up: { eye: { look: [-0.5, -0.9], wide: 1 }, mouth: 'flat' },
  blow: { eye: { close: 1 }, mouth: 'o', blush: 1.3 },
  squint: { eye: { look: [0.8, -0.1], wide: 1 }, far: { tight: 1 }, mouth: 'flat' },
};
export const FACES = Object.keys(EXPR);
function mouth(P, clip, kind) {
  const M = T.MOUTH;
  const [x, y] = [10.4, -4.4];
  if (kind === 'cat') P.stroke(cr([[x - 3, y - 0.8], [x - 1.5, y + 0.9], [x, y - 0.2], [x + 1.4, y + 0.9], [x + 2.8, y - 0.8]], false, 5), M.line, 1.3, { clip });
  else if (kind === 'flat') P.stroke([[x - 2.2, y], [x + 2, y - 0.2]], M.line, 1.3, { clip });
  else if (kind === 'grit') P.stroke(cr([[x - 2.6, y + 0.6], [x, y - 0.7], [x + 2.6, y + 0.4]], false, 5), M.line, 1.3, { clip });
  else if (kind === 'wobble') P.stroke(cr([[x - 2.8, y + 0.6], [x - 1.4, y - 0.7], [x, y + 0.6], [x + 1.4, y - 0.7], [x + 2.6, y + 0.6]], false, 5), M.line, 1.3, { clip });
  else {
    const [rx, ry] = kind === 'o' ? [1.7, 2] : [3.2, 2.8];
    const m = kind === 'o' ? ell(x, y, rx, ry) : poly(cr([[x - rx, y - 1.2], [x, y - 0.8], [x + rx, y - 1.2], [x + rx * 0.6, y + ry * 0.7], [x - rx * 0.6, y + ry * 0.7]], true, 5));
    P.detail(m, M.inside, { clip, stroke: M.line, slw: 0.9 });
    if (kind !== 'o') P.detail(ell(x, y + ry * 0.6, rx * 0.6, ry * 0.46), M.tongue, { clip: [clip, m] });
  }
}

export function shellPiece(name = 'calm') {
  const ex = EXPR[name] ?? EXPR.calm;
  return piece(`pc:shell:${name}`, [-40, -26, 40, 16], (P) => {
    const { SHELL, NAVY, GOLD } = T;
    // a crab's shell: broad and low, a row of soft round bumps along each side of its rim, tucked in under it
    const body = poly(cr([[-33, -3.4], [-34.4, -6.6], [-31.4, -8.6], [-31, -11.6], [-27.2, -12.2], [-25.6, -15.2], [-21.4, -14.6], [-12, -18], [2, -19.4], [16, -18], [24.2, -14.4], [28, -14.6], [29.6, -11.4], [33, -10.4], [32.8, -7], [35, -4.4], [32.6, -1.6], [27.6, 4.4], [17, 8.6], [2, 10], [-13, 8.8], [-26, 4.4]], true, 7));
    P.add(body, lin(0, -20, 0, 8, [[0, SHELL.top], [0.5, SHELL.mid], [1, SHELL.low]]));
    P.band(body, cr([[-18, -17], [-28, -11], [-32, -4], [-24, 5]], false, 5), swell(7, 2), rgba(SHELL.sh, 0.5), { blur: 3 });
    // its cream front, below a soft scalloped edge
    const front = poly(cr([[-21, -0.6], [-14, -5], [-6, -8], [3, -9.8], [11, -10.2], [19, -8.8], [26, -5.4], [30, -0.6], [27, 5], [17, 9.6], [2, 11], [-12, 9.4], [-20, 4.4]], true, 7));
    P.detail(front, lin(0, -10, 0, 10, [[0, SHELL.belly], [0.6, SHELL.belly], [1, SHELL.bellySh]]), { clip: body });
    P.band(body, cr([[-8, -16.4], [4, -17.2], [14, -15.8], [24, -11.4]], false, 5), swell(3, 0.8), rgba(SHELL.hi, 0.9), { blur: 1.2 });
    // a few freckles on its back
    for (const [x, y, r] of [[-20, -9.6, 1.9], [-15, -12.4, 1.3], [-24.6, -6, 1.2]]) P.detail(ell(x, y, r, r * 0.86), rgba(SHELL.hi, 0.75), { clip: body });
    const b = ex.blush ?? 0.9;
    P.detail(ell(-3, -3.4, 3.8, 2.1), rgba(T.BLUSH, 0.5 * b), { clip: body, blur: 1.1 });
    P.detail(ell(23.6, -3.6, 3, 2), rgba(T.BLUSH, 0.5 * b), { clip: body, blur: 1.1 });
    mouth(P, body, ex.mouth ?? 'cat');
    // the Warden's navy bow tie, a gold moon for its knot
    const [bx, by] = [10.6, 4.6];
    for (const sd of [-1, 1]) {
      const wing = poly(cr([[bx + sd, by - 1.2], [bx + sd * 6, by - 4.2], [bx + sd * 8.4, by - 3.4], [bx + sd * 8, by + 2.2], [bx + sd * 5.6, by + 3.2], [bx + sd, by + 1]], true, 5));
      P.detail(wing, lin(0, by - 4, 0, by + 4, [[0, NAVY.lt], [0.5, NAVY.mid], [1, NAVY.dk]]), { stroke: NAVY.dk, slw: 1 });
      P.stroke([[bx + sd * 2.4, by - 0.2], [bx + sd * 5.6, by - 1.2]], rgba(NAVY.dk, 0.7), 0.7, { clip: wing });
    }
    P.detail(ell(bx, by - 0.1, 2.7, 2.7), rad(bx - 0.6, by - 1, 3.2, [[0, GOLD.hi], [0.6, GOLD.mid], [1, GOLD.dk]]), { stroke: GOLD.dk, slw: 0.8 });
  }, { out: T.out, lw: LWD });
}

// The hat: a ripe blackberry sat on a ruff of its own leaves, a bramble flower tucked in the side. Its foot (where it
// sits on the shell) at the origin.
export function hatPiece() {
  return piece('pc:hat', [-24, -34, 24, 12], (P) => {
    const { BERRY, LEAF } = T;
    // (the leaves, hanging down round it)
    for (const [x, y, q, l] of [[-12, -1.6, 2.75, 10.5], [12, -2, 0.42, 10], [-6, 0.4, 2.1, 9], [6.4, 0.2, 1.06, 9], [0.4, 0.8, 1.58, 8.4]]) {
      const c = Math.cos(q);
      const s = Math.sin(q);
      const at = (u, v) => [x + u * c - v * s, y + u * s + v * c];
      const leaf = poly(cr([at(-3, 0), at(1, -3.8), at(l * 0.55, -3.6), at(l, 0), at(l * 0.55, 3.6), at(1, 3.8)], true, 5));
      P.add(leaf, lin(0, -5, 0, 10, [[0, LEAF.mid], [0.5, LEAF.mid], [1, LEAF.hi]]), true, { lw: 1 });
      P.stroke([at(0, 0), at(l * 0.82, 0)], rgba(LEAF.dk, 0.7), 0.8, { clip: leaf });
    }
    // the berry: plump beads in rows, the ones in front over the ones behind
    const beads = [];
    const rows = [[-25.4, 1, 0], [-21.4, 3, 6.4], [-16, 4, 6.8], [-10.2, 4, 7.4], [-4.4, 5, 6]];
    rows.forEach(([y, n, gap], i) => {
      for (let k = 0; k < n; k++) {
        const x = (k - (n - 1) / 2) * gap + (i % 2 ? 0.4 : -0.4);
        beads.push([x, y - Math.cos((x / 16) * 1.3) * 1.6 + 1.6, 4.9 - Math.abs(x) * 0.07]);
      }
    });
    const berry = beads.map(([x, y, r]) => ell(x, y, r, r));
    for (const b of berry) P.add(b, BERRY.mid);
    beads.forEach(([x, y, r], i) => {
      const lit = clamp(0.5 + x * 0.03 - (y + 14) * 0.028, 0, 1);
      P.detail(berry[i], rad(x + r * 0.25, y - r * 0.35, r * 1.35, [[0, mixHex(BERRY.mid, BERRY.lt, 0.35 + lit * 0.65)], [0.6, mixHex(BERRY.dk, BERRY.mid, 0.5 + lit * 0.5)], [1, BERRY.dk]]), { stroke: rgba(BERRY.dk, 0.8), slw: 0.6 });
      P.detail(ell(x + r * 0.3, y - r * 0.42, r * 0.26, r * 0.2, -0.4), rgba('#ffffff', 0.3 + lit * 0.6));
      P.detail(ell(x - r * 0.4, y + r * 0.45, r * 0.3, r * 0.18, 0.5), rgba(BERRY.hi, 0.4));
    });
    // the flower: five soft petals, a gold middle
    for (let i = 0; i < 5; i++) {
      const q = (i / 5) * TAU - 0.3;
      P.detail(ell(-12.4 + Math.cos(q) * 3, -4.4 + Math.sin(q) * 3, 2.7, 2.3, q), lin(0, -9, 0, 0, [[0, '#ffffff'], [1, '#ffd9e6']]), { stroke: '#d99ab4', slw: 0.6 });
    }
    P.detail(ell(-12.4, -4.4, 1.9, 1.9), '#ffd25e', { stroke: '#d99a3a', slw: 0.5 });
  }, { out: T.out, lw: LWD });
}

export function eyesPiece(name = 'calm') {
  const ex = EXPR[name] ?? EXPR.calm;
  return piece(`pc:eyes:${EYE.style}:${name}`, [-22, -42, 34, -8], (P) => {
    const { SHELL } = T;
    for (const b of BUMP) {
      // (the stalk, short and stout, its foot one with the shell; the ball on it, lidded above)
      const foot = b.x * 0.9 + 1;
      const stalk = poly(ribbon(cr([[foot, -13], [foot * 0.4 + b.x * 0.6, -18], [b.x, b.y + 4]], false, 4), (u) => 4.4 - u * 0.4, {}));
      P.add(stalk, lin(0, -22, 0, -12, [[0, SHELL.mid], [1, SHELL.top]]));
      const ball = ell(b.x, b.y, b.r, b.r * 1.02);
      P.add(ball, lin(0, b.y - b.r, 0, b.y + b.r, [[0, SHELL.hi], [0.34, SHELL.top], [1, SHELL.mid]]));
      eye(P, ball, (b.o > 0 && ex.far) || (ex.eye ?? {}), b);
    }
  }, { out: T.out, lw: LWD });
}
const put = (ctx, pc, mode, flash) => {
  ctx.save();
  ctx.scale(FK, FK);
  drawPiece(ctx, pc, mode, flash);
  ctx.restore();
};
export const drawShell = (ctx, mode, flash, face) => put(ctx, shellPiece(face), mode, flash);
export const drawHat = (ctx, mode, flash) => put(ctx, hatPiece(), mode, flash);
export const drawEyes = (ctx, mode, flash, face) => put(ctx, eyesPiece(face), mode, flash);
// (where the hat sits, in design units)
export const HAT_AT = [-14.4, -15.4];
