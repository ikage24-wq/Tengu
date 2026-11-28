// The Moonlit Manor's residents waiting disguised as part of their rooms, and giving themselves away
// as the group comes near (2026-11-29, from the player's OK'd concept): a Topiary Hedgehog curled up
// as a clipped hedge ball in its urn, a Lantern Wisp as the lamp on a garden lamp post, a Ghost Maid
// painted in a picture frame (the gallery) or settled as dust along the shelves (the library), a
// Candle Bride in a dark alcove whose candles light one by one, Pinsworth in his sewing box on a side
// table, a Teacup Hermit as a teacup on its saucer. When they're found (world/dungeon.js engage), each
// plays its own way out in `LURK_TIME`; what it hid in stays behind (an empty urn, a bare lamp post, an
// empty frame, a lit alcove, an open sewing box, a saucer).
// The props stand where their monster stood (the room's own record of them, so they stay after it's
// beaten); drawn behind the monsters, their bursts (leaves, pins, dust, sparkles) over them.
import { TAU, lerp, clamp, cr, poly, ell, rgba, mixHex, lin, rad, ribbon, piece, drawPiece, star4 } from './bossart/kit.js';
import { drawMonster } from './monsters.js';

const OUT = '#4a3048';
const GILT = ['#fff2c0', '#f2cc6a', '#d49a3a', '#9a6420', '#5e3a14'];
const WOOD = ['#a8683a', '#8a5030', '#6a3a22', '#4a2616'];
const rect = (x, y, w, h) => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]]);
const both = (ctx, pc) => {
  drawPiece(ctx, pc, 'line');
  drawPiece(ctx, pc, 'fill');
};
const ease = (u) => 1 - (1 - clamp(u, 0, 1)) ** 3;
const easeBack = (u) => {
  const v = clamp(u, 0, 1);
  return 1 + 2.2 * (v - 1) ** 3 + 1.2 * (v - 1) ** 2;
};
const span = (u, a, b) => clamp((u - a) / (b - a), 0, 1);

// ---------- The props (cached pieces, about their feet) ----------
function urnPiece() {
  return piece('lk:urn', [-16, -14, 16, 1], (P) => {
    const bowl = poly(cr([[-13, -13], [13, -13], [10, -5], [5, -2], [6, 0], [-6, 0], [-5, -2], [-10, -5]], true, 3));
    P.add(bowl, lin(-13, 0, 13, 0, [[0, '#e8e2f2'], [0.5, '#c8c0da'], [1, '#8a82a8']]), true, { lw: 1.4 });
    P.add(rect(-14, -14.5, 28, 3), '#d8d0e8', true, { lw: 1.1 });
    P.stroke([[-8, -9], [8, -9]], rgba('#7a7098', 0.45), 0.8, { clip: bowl });
  }, { out: OUT, lw: 1.4 });
}
function hedgeBallPiece() {
  return piece('lk:hedgeball', [-16, -31, 16, -11], (P) => {
    const pts = [];
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * TAU;
      const r = i % 2 ? 13.2 : 14.4;
      pts.push([Math.cos(a) * r, -26 + Math.sin(a) * r]);
    }
    const ball = poly(cr(pts, true, 2));
    P.add(ball, rad(-4, -31, 18, [[0, '#9ad884'], [0.55, '#5aa45a'], [1, '#2e6a3a']]), true, { lw: 1.4 });
    // clipped tufts, a little sheen high on it, a pink rosebud tucked in
    for (const [x, y] of [[-6, -31], [3, -34], [8, -27], [-8, -22], [2, -20], [-1, -28]]) P.detail(ell(x, y, 2.6, 1.6, 0.4), rgba('#b8f0a0', 0.5), { clip: ball });
    P.detail(ell(-5, -34, 5, 2.4, -0.4), rgba('#ffffff', 0.35), { clip: ball, blur: 0.6 });
    P.add(ell(6, -35, 2.2, 2), '#ff9ab8', true, { lw: 0.8 });
  }, { out: '#2a5034', lw: 1.4 });
}
function lampPostPiece() {
  return piece('lk:post', [-10, -78, 18, 1], (P) => {
    const post = poly(ribbon(cr([[0, 0], [0, -40], [0, -70]], false, 4), () => 2.2, {}));
    P.add(post, lin(-2, 0, 2, 0, [[0, '#4a4468'], [1, '#2a2440']]), true, { lw: 1 });
    P.add(poly(cr([[-6, 0], [6, 0], [4, -5], [-4, -5]], true, 2)), '#3a3458', true, { lw: 1 });
    // the curled arm the lamp hangs from
    P.stroke(cr([[0, -68], [2, -76], [9, -77], [13, -72]], false, 6), '#2a2440', 1.8);
    P.add(ell(0, -71, 2.2, 2.2), GILT[2], true, { lw: 0.8 });
  }, { out: '#1e1a30', lw: 1.2 });
}
function lanternPiece(lit) {
  return piece(`lk:lantern${lit ? 1 : 0}`, [-7, -14, 7, 2], (P) => {
    const glass = poly([[-5, -10], [5, -10], [4, 0], [-4, 0]]);
    P.add(glass, lit ? rad(0, -5, 8, [[0, '#fffbe0'], [0.6, '#ffe08a'], [1, '#f0a84a']]) : lin(0, -10, 0, 0, [[0, '#5a5a80'], [1, '#3a3a5a']]), true, { lw: 1 });
    P.add(poly([[-6, -10], [0, -14], [6, -10]]), '#2a2440', true, { lw: 1 });
    P.add(rect(-5, 0, 10, 2), '#2a2440', true, { lw: 0.8 });
    if (lit) P.detail(ell(0, -5, 1.6, 2.6), '#fff8e0');
    else P.stroke([[-3, -8], [-1, -2]], rgba('#ffffff', 0.25), 0.8);
  }, { out: '#1e1a30', lw: 1 });
}
function framePiece() {
  return piece('lk:frame', [-17, -64, 17, -18], (P) => {
    const outer = rect(-16, -63, 32, 44);
    P.add(outer, lin(-16, -63, 16, -19, [[0, GILT[1]], [0.5, GILT[2]], [1, GILT[3]]]), true, { lw: 1.3 });
    P.detail(rect(-12, -59, 24, 36), '#2e1a34', {});
    for (const [x, y] of [[-16, -63], [16, -63], [-16, -19], [16, -19]]) P.add(ell(x, y, 3, 3), GILT[1], true, { lw: 0.9 });
    P.add(ell(0, -63, 4, 2.6), GILT[0], true, { lw: 0.9 });
  }, { out: GILT[4], lw: 1.3 });
}
function alcovePiece() {
  return piece('lk:alcove', [-22, -82, 22, 1], (P) => {
    const arch = poly(cr([[-18, 0], [-18, -56], [-14, -70], [0, -78], [14, -70], [18, -56], [18, 0]], true, 4));
    P.add(arch, lin(0, -78, 0, 0, [[0, '#2a1022'], [1, '#120610']]), true, { lw: 1.6, lc: GILT[3] });
    P.band(arch, [[-18, 0], [-18, -56], [-14, -70], [0, -78], [14, -70], [18, -56], [18, 0]], () => 1.6, GILT[2], { n: 6 });
    // its little shelf, and three candles on it
    P.add(rect(-15, -60, 30, 3), WOOD[1], true, { lw: 0.9 });
    for (const x of [-9, 0, 9]) {
      const h = x === 0 ? 10 : 8;
      P.add(rect(x - 1.8, -60 - h, 3.6, h), lin(x - 2, 0, x + 2, 0, [[0, '#fffaf0'], [1, '#e8dcc8']]), true, { lw: 0.7 });
      P.stroke([[x, -60 - h], [x, -62 - h]], '#3a2a20', 0.6);
    }
  }, { out: '#1e0c18', lw: 1.4 });
}
function tablePiece(w, h) {
  return piece(`lk:table${w}x${h}`, [-w / 2 - 2, -h - 2, w / 2 + 2, 1], (P) => {
    P.add(rect(-w / 2, -h, w, 3.2), lin(0, -h, 0, -h + 3, [[0, WOOD[0]], [1, WOOD[2]]]), true, { lw: 1 });
    for (const x of [-w / 2 + 4, w / 2 - 4]) P.add(poly(ribbon(cr([[x, -h + 3], [x + (x < 0 ? -1.5 : 1.5), -h / 2], [x, 0]], false, 4), () => 1.5, {})), WOOD[1], true, { lw: 0.8 });
    // a lace runner over it
    P.add(poly(cr([[-w / 2 + 6, -h], [w / 2 - 6, -h], [w / 2 - 8, -h + 4], [-w / 2 + 8, -h + 4]], true, 2)), '#fff4fa', true, { lw: 0.7 });
  }, { out: WOOD[3], lw: 1 });
}
function sewingBoxPiece(open) {
  return piece(`lk:sewing${open ? 1 : 0}`, [-16, -34, 16, 0], (P) => {
    const box = poly(cr([[-12, 0], [12, 0], [12, -10], [-12, -10]], true, 2));
    P.add(box, lin(0, -10, 0, 0, [[0, '#b85a7a'], [1, '#7a2a4a']]), true, { lw: 1.1 });
    P.add(rect(-2, -8, 4, 3), GILT[1], true, { lw: 0.6 });
    if (open) {
      // the lid flung back, a spool and a few pins showing
      P.add(poly(cr([[-12, -10], [-14, -30], [-10, -32], [-8, -12]], true, 2)), '#c86a8a', true, { lw: 1 });
      P.add(rect(2, -15, 6, 5), '#8ab8e8', true, { lw: 0.7 });
      for (const x of [-6, -3]) P.stroke([[x, -10], [x + 1, -16]], '#c8c8d8', 0.7);
    } else P.add(poly(cr([[-13, -10], [13, -10], [12, -14], [-12, -14]], true, 2)), '#c86a8a', true, { lw: 1.1 });
  }, { out: '#4a1a30', lw: 1.1 });
}
function teacupPiece(full) {
  return piece(`lk:cup${full ? 1 : 0}`, [-14, -16, 16, 1], (P) => {
    P.add(ell(0, -1.5, 12, 2.4), lin(0, -3, 0, 0, [[0, '#ffffff'], [1, '#e8d8e8']]), true, { lw: 0.9 });
    if (!full) return;
    const cup = poly(cr([[-8, -14], [8, -14], [6, -5], [3, -2.5], [-3, -2.5], [-6, -5]], true, 3));
    P.add(cup, lin(-8, 0, 8, 0, [[0, '#ffffff'], [0.6, '#fbeef6'], [1, '#e0c8d8']]), true, { lw: 1 });
    P.stroke(cr([[8, -12], [12, -10], [11, -6], [6.5, -6]], false, 5), '#d8b8cc', 1.4);
    P.detail(ell(0, -14, 8, 1.6), '#f29ab8');
    P.stroke([[-6, -10], [6, -10]], rgba('#e86a9a', 0.6), 0.8, { clip: cup });
  }, { out: '#8a5a78', lw: 1 });
}
function shelfDustPiece() {
  return piece('lk:dust', [-24, -48, 24, -36], (P) => {
    // a soft drift of dust settled along a shelf's edge, a few glints in it
    P.detail(poly(cr([[-22, -38], [-12, -42], [0, -40], [12, -43], [22, -38], [0, -37]], true, 4)), rgba('#e8e0f4', 0.45), { blur: 1.2 });
    star4(P, -8, -42, 1.6, rgba('#ffffff', 0.7));
    star4(P, 10, -43, 1.3, rgba('#ffffff', 0.6));
  }, { out: OUT, lw: 0 });
}

// ---------- The room's record of its props ----------
// Every disguised resident of the room as it was set out, kept with the room (world.dungeon.room),
// so what it hid in stays after it's gone.
function propsOf(world) {
  const room = world.dungeon?.room;
  if (!room) return [];
  if (!room.lurk) room.lurk = world.mobs.filter((m) => m.spawn?.lurk).map((m) => ({ kind: m.spawn.lurk, x: m.x, y: m.y, m }));
  return room.lurk;
}
// How far along its way out a monster is: -1 still waiting, 0..1 coming out, 1 out.
function stage(m) {
  if (!m.revealed) return -1;
  if (!m.appear) return 1;
  return clamp((m.appear.t - m.appear.delay) / m.appear.dur, 0, 1);
}

// The monster itself while it comes out: drawn with this (alpha, a lift, a uniform scale about its
// feet), or not at all yet. Null once it's out (drawn as ever).
export function lurkLook(m) {
  if (!m.spawn?.lurk) return null;
  const u = stage(m);
  if (u >= 1) return null;
  if (u < 0) return { hide: true };
  const k = m.spawn.lurk;
  if (k === 'hedge') return u < 0.45 ? { hide: true } : { a: 1, s: lerp(0.55, 1, easeBack(span(u, 0.45, 0.8))), dy: -Math.sin(span(u, 0.45, 0.85) * Math.PI) * 10 };
  if (k === 'lamp') return u < 0.42 ? { hide: true } : { a: ease(span(u, 0.42, 0.55)), s: 1, dy: -lerp(48, 0, ease(span(u, 0.42, 0.9))) - Math.sin(span(u, 0.42, 0.9) * Math.PI) * 14 };
  if (k === 'frame') return u < 0.28 ? { hide: true } : { a: ease(span(u, 0.28, 0.6)), s: lerp(0.55, 1, ease(span(u, 0.28, 0.85))), dy: -lerp(22, 0, ease(span(u, 0.28, 0.85))) };
  if (k === 'alcove') return u < 0.55 ? { hide: true } : { a: ease(span(u, 0.55, 0.9)), s: 1, dy: 0, dark: 1 - span(u, 0.55, 0.95) };
  if (k === 'sewing') return u < 0.15 ? { hide: true } : u < 0.5 ? { a: 1, s: 0.8, dy: -18 - lerp(-6, 8, ease(span(u, 0.15, 0.45))), clipY: -18 } : { a: 1, s: lerp(0.8, 1, span(u, 0.5, 0.9)), dy: -lerp(26, 0, span(u, 0.5, 0.9)) - Math.sin(span(u, 0.5, 0.9) * Math.PI) * 16 };
  if (k === 'cup') return u < 0.45 ? { hide: true } : { a: 1, s: lerp(0.6, 1, easeBack(span(u, 0.45, 0.75))), dy: -lerp(16, 0, span(u, 0.6, 0.95)) - Math.sin(span(u, 0.6, 0.95) * Math.PI) * 12 };
  if (k === 'dust') return u < 0.3 ? { hide: true } : { a: ease(span(u, 0.3, 0.85)), s: lerp(0.8, 1, ease(span(u, 0.3, 0.9))), dy: -lerp(14, 0, ease(span(u, 0.3, 0.9))) };
  return null;
}

// The props, behind the monsters.
export function drawLurkBack(ctx, world, cam, time) {
  for (const p of propsOf(world)) {
    const x = p.x - cam.x;
    const y = p.y - cam.y;
    if (x < -60 || x > 700) continue;
    const u = stage(p.m);
    ctx.save();
    ctx.translate(x, y);
    if (p.kind === 'hedge') {
      both(ctx, urnPiece());
      if (u < 0.45) {
        // curled up as a hedge ball; found, it wobbles harder and harder until he unrolls
        const wob = u < 0 ? Math.sin(time * 1.3 + p.x) * 0.02 : Math.sin(time * 34) * 0.2 * span(u, 0, 0.45);
        ctx.translate(0, -12);
        ctx.rotate(wob);
        ctx.translate(0, 12);
        both(ctx, hedgeBallPiece());
      }
    } else if (p.kind === 'lamp') {
      both(ctx, lampPostPiece());
      if (u < 0.42) {
        // the lamp: unlit and still; found, it flares alight
        const lit = u >= 0;
        if (lit) glow(ctx, 13, -66, 30 * ease(span(u, 0, 0.3)), '255,220,140', 0.7);
        ctx.translate(13, -58 + Math.sin(time * 1.1 + p.x) * 0.6);
        both(ctx, lanternPiece(lit));
      }
    } else if (p.kind === 'frame') {
      ctx.save();
      both(ctx, framePiece());
      // the maid painted in it, until she drifts out (the paint ripples as she goes)
      if (u < 0.5) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(-12, -59, 24, 36);
        ctx.clip();
        ctx.globalAlpha *= u < 0 ? 0.9 : 0.9 * (1 - span(u, 0.1, 0.5));
        ctx.translate(0, -25);
        ctx.scale(0.5, 0.5);
        // (a still painting: its own figure, held at one moment, so it's painted once)
        p.paint ??= { def: p.m.def, x: 0, y: 0, hp: 1, dir: 1, state: 'idle', flash: 0, stagger: 0, phase: 1, age: 9, dying: 0, uid: p.m.uid + 50000, aggroUntil: 0, attackAt: -9, gloatAt: -9 };
        drawMonster(ctx, p.paint, 0, 0, 3, 3);
        ctx.restore();
        // a varnish over the painting
        ctx.fillStyle = 'rgba(255,230,200,0.12)';
        ctx.fillRect(-12, -59, 24, 36);
      }
      if (u >= 0 && u < 0.6) {
        ctx.strokeStyle = `rgba(255,255,255,${0.5 * (1 - span(u, 0, 0.6))})`;
        ctx.lineWidth = 0.8;
        for (let r = 0; r < 3; r++) {
          const rr = (span(u, 0, 0.6) * 18 + r * 6) % 18;
          ctx.beginPath();
          ctx.ellipse(0, -41, rr, rr * 0.7, 0, 0, TAU);
          ctx.stroke();
        }
      }
      ctx.restore();
    } else if (p.kind === 'alcove') {
      both(ctx, alcovePiece());
      // its candles light one by one as she comes, and stay lit
      for (const [i, cx] of [[0, -9], [1, 0], [2, 9]]) {
        const at = 0.08 + i * 0.16;
        if (u < at) continue;
        const h = cx === 0 ? 10 : 8;
        const f = ease(span(u, at, at + 0.12));
        glow(ctx, cx, -63 - h, 12 * f, '255,200,120', 0.6);
        ctx.fillStyle = '#ffd27a';
        ctx.beginPath();
        ctx.ellipse(cx, -63 - h + Math.sin(time * 9 + i) * 0.3, 1.4 * f, 2.6 * f, 0, 0, TAU);
        ctx.fill();
      }
    } else if (p.kind === 'sewing') {
      both(ctx, tablePiece(34, 18));
      ctx.translate(0, -18);
      both(ctx, sewingBoxPiece(u >= 0.12));
    } else if (p.kind === 'cup') {
      both(ctx, tablePiece(32, 16));
      ctx.translate(0, -16);
      // just a teacup on its saucer; found, it rattles until he climbs out wearing it
      const full = u < 0.45;
      if (full && u >= 0) ctx.rotate(Math.sin(time * 40) * 0.12 * span(u, 0, 0.45));
      both(ctx, teacupPiece(full));
    } else if (p.kind === 'dust' && u < 0.3) {
      ctx.globalAlpha *= u < 0 ? 1 : 1 - span(u, 0, 0.3);
      both(ctx, shelfDustPiece());
    }
    ctx.restore();
  }
}

// Their bursts, over the monsters: leaves off the hedge, sparks from the lamp, pins from the box, a
// puff of dust, a twinkle as each one lands.
export function drawLurkFront(ctx, world, cam, time) {
  for (const p of propsOf(world)) {
    const u = stage(p.m);
    if (u < 0 || u >= 1 || !p.m.appear) continue;
    const x = p.x - cam.x;
    const y = p.y - cam.y;
    if (x < -60 || x > 700) continue;
    const seed = (p.x * 13) % 7;
    ctx.save();
    ctx.translate(x, y);
    if (p.kind === 'hedge' && u > 0.38) {
      const f = span(u, 0.38, 1);
      for (let i = 0; i < 8; i++) {
        const a = -Math.PI / 2 + (i - 3.5) * 0.42 + seed * 0.1;
        const r = 8 + f * 30;
        leaf(ctx, Math.cos(a) * r, -26 + Math.sin(a) * r + f * f * 26, a + f * 5, 1 - f * 0.6);
      }
    } else if (p.kind === 'lamp' && u < 0.6) {
      const f = span(u, 0, 0.6);
      for (let i = 0; i < 5; i++) twinkle(ctx, 13 + Math.cos(i * 1.3 + seed) * (6 + f * 18), -62 + Math.sin(i * 1.3 + seed) * (6 + f * 14), 2.6 * (1 - f) + 0.6);
    } else if (p.kind === 'sewing' && u > 0.1 && u < 0.7) {
      const f = span(u, 0.1, 0.7);
      ctx.strokeStyle = `rgba(214,214,232,${1 - f})`;
      ctx.lineWidth = 1;
      for (let i = 0; i < 6; i++) {
        const a = -Math.PI / 2 + (i - 2.5) * 0.5;
        const r = 6 + f * 26;
        const px = Math.cos(a) * r;
        const py = -30 + Math.sin(a) * r + f * f * 30;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(px + Math.cos(a + f * 6) * 4, py + Math.sin(a + f * 6) * 4);
        ctx.stroke();
        ctx.fillStyle = `rgba(232,106,138,${1 - f})`;
        ctx.beginPath();
        ctx.arc(px, py, 1, 0, TAU);
        ctx.fill();
      }
    } else if (p.kind === 'dust' || p.kind === 'frame' || p.kind === 'cup') {
      // a soft puff (dust: a whole cloud, the others a little one as they come out)
      const big = p.kind === 'dust';
      const f = span(u, big ? 0 : 0.3, big ? 0.9 : 0.8);
      if (f > 0 && f < 1) {
        const a = Math.sin(f * Math.PI) * (big ? 0.85 : 0.5);
        for (const [dx, dy, r] of big ? [[-12, -30, 9], [0, -36, 11], [12, -30, 9], [-6, -22, 7], [8, -44, 7]] : [[-8, -14, 5], [8, -14, 5], [0, -18, 6]]) puff(ctx, dx * (1 + f * 0.5), dy - f * 6 - (p.kind === 'cup' ? 16 : 0), r * (0.7 + f * 0.6), a);
      }
    }
    // the twinkle as it lands
    if (u > 0.8) twinkle(ctx, 10 + seed, -36 - seed * 2, 3.4 * Math.sin(span(u, 0.8, 1) * Math.PI));
    ctx.restore();
  }
}

function glow(ctx, x, y, r, c, a) {
  if (r <= 0.5) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${c},${a})`);
  g.addColorStop(1, `rgba(${c},0)`);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
}
function twinkle(ctx, x, y, r) {
  if (r <= 0.2) return;
  ctx.fillStyle = 'rgba(255,248,220,0.95)';
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU;
    const rr = i % 2 ? r * 0.3 : r;
    ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
  }
  ctx.fill();
}
function leaf(ctx, x, y, a, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(a);
  ctx.fillStyle = '#7ac46a';
  ctx.strokeStyle = '#3a6a3a';
  ctx.lineWidth = 0.6;
  ctx.beginPath();
  ctx.ellipse(0, 0, 3 * s, 1.6 * s, 0, 0, TAU);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}
function puff(ctx, x, y, r, a) {
  const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r);
  g.addColorStop(0, `rgba(255,252,255,${a})`);
  g.addColorStop(1, `rgba(232,224,246,${a * 0.6})`);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
}
