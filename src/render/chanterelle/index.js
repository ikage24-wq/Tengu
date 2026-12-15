// Lady Chanterelle, final art (2026-11-29; drawn from scratch after the concept, "a concept is only a
// placeholder"). The badger forager of Rootwood Hollow's root cellar: fussy, prim, a little motherly, and
// furious about boots on her mushroom beds. On her own dressed copy of the blank bases' rig (rig.js) on the
// maiden's build (body.js); her head painted in head.js. Her outfit:
//   (2026-11-29, the player: "not everyone should be wearing a dress": a forager's outfit now.) A cream
//   blouse with a lace collar and a rust bow at her throat, its puffed sleeves rolled into a cuff.
//   Moss-green short dungarees: a bib with a stitched pocket and a mushroom on it, straps over her
//   shoulders with brass buttons, shorts to mid-thigh with turned-up cuffs, her charcoal badger legs below.
//   Tall brown leather boots laced to below the knee, a folded cuff at the top.
//   Charcoal gardening gloves to mid-forearm, their cuffs trimmed in ivory fluff (her badger paws), every
//   finger rigged. Dark stockings and little brown lace-up boots.
//   A full bushy badger tail, grizzled charcoal to an ivory tip, swinging behind her.
//   Props: a willow trug of chanterelles hung on her near forearm, and in that hand a silver trowel; her far
//   hand on her hip, or wagging a finger at you.
import { dressRig } from './rig.js';
import { heldMark } from '../bossart/held.js';
import { makeParts, aboutPivot } from '../bossart/parts.js';
import { mixHex } from '../bossart/kit.js';
import { TAU, clamp, mix, L, INK, BIGK, LW, rgbaOf, flashed, paint, glow, curve, trace, soft, fine, crease } from './tones.js';
import { legs, shorts, seat, arm, sleeve, tail as brush } from './limbs.js';
import { trug, pouch, chanterelle } from './trug.js';
import { phase } from '../phase.js';
import { drawHeadBack, drawHeadFront, G as HG, FACES, faceBones } from './head.js';

const e2 = (u) => {
  const v = clamp(u, 0, 1);
  return v * v * (3 - 2 * v);
};
const hold = (x, a0, a1, b0, b1) => (x <= a0 || x >= b1 ? 0 : x < a1 ? e2((x - a0) / (a1 - a0)) : x <= b0 ? 1 : e2((b1 - x) / (b1 - b0)));
const ell = (ctx, x, y, rx, ry, r = 0) => {
  ctx.beginPath();
  ctx.ellipse(x, y, Math.max(0.01, rx), Math.max(0.01, ry), r, 0, TAU);
};
const line = (ctx, pts, col, w) => {
  ctx.beginPath();
  ctx.moveTo(...pts[0]);
  if (pts.length === 3) ctx.quadraticCurveTo(...pts[1], ...pts[2]);
  else for (const p of pts.slice(1)) ctx.lineTo(...p);
  ctx.strokeStyle = col;
  ctx.lineWidth = w;
  ctx.lineCap = 'round';
  ctx.stroke();
};
function spring(st, key, goal, k, c, dt) {
  const v = (st[key + 'V'] ?? 0) + ((goal - (st[key] ?? goal)) * k - (st[key + 'V'] ?? 0) * c) * dt;
  st[key + 'V'] = v;
  st[key] = (st[key] ?? goal) + v * dt;
  return st[key];
}

const DROP_BODY = 7 / Math.max(200 / 160, 206 / 148);
function enter(ctx, a, D, bone) {
  D.frame(ctx, a, bone);
  const p = D.J[D.PIV[bone]];
  ctx.scale(D.SC, D.SC);
  ctx.translate(-p[0], -p[1]);
}
const ptOf = (a, D, bone, p) => D.at(a, bone, [(p[0] - D.J[D.PIV[bone]][0]) * D.SC, (p[1] - D.J[D.PIV[bone]][1]) * D.SC]);
const bodyPath = (ctx, a) => {
  const pts = a.blTorsoPts;
  ctx.beginPath();
  ctx.moveTo(...pts[0]);
  for (const p of pts.slice(1)) ctx.lineTo(...p);
  ctx.closePath();
};

// ---------- Head ----------
const HCX = 80.7;
// (2026-12-15: her head sits lower, so her neck is short and soft, never a long bare post)
const HCY = 49.4;
const HS = 1.24;
function head(ctx, a, mode, D, part) {
  ctx.save();
  enter(ctx, a, D, 'head');
  const n = D.J.neck;
  ctx.translate(n[0], n[1]);
  ctx.scale(HS, HS);
  ctx.translate(-n[0], -n[1]);
  ctx.translate(HCX, HCY);
  ctx.scale(HG, HG);
  const q = a.ch ?? {};
  const flash = Math.min(0.85, Math.max(0, (a.flash ?? 0) * 6));
  if (part === 'back') drawHeadBack(ctx, a, mode, q, flash);
  else drawHeadFront(ctx, a, mode, q, flash);
  ctx.restore();
}

// ---------- The bodice (over the torso, clipped to its outline this frame) ----------
function bodice(ctx, a, mode, S, D) {
  if (mode === 'line' || !a.blTorsoPts) return;
  ctx.save();
  bodyPath(ctx, a);
  ctx.clip();
  // the blouse: cream, lit from the upper right, deepening toward her far side
  ctx.fillStyle = flashed(a, L.apron[1]);
  ctx.fillRect(-500, -500, 1000, 1000);
  ctx.save();
  enter(ctx, a, D, 'chest');
  const cx = 80.7;
  const bg = ctx.createLinearGradient(62, 0, 100, 0);
  bg.addColorStop(0, rgbaOf(L.apron[3], 0.75));
  bg.addColorStop(0.45, rgbaOf(L.apron[2], 0));
  bg.addColorStop(0.8, rgbaOf('#ffffff', 0.5));
  bg.addColorStop(1, rgbaOf(L.apron[3], 0.45));
  ctx.fillStyle = bg;
  ctx.fillRect(50, 50, 62, 50);
  // the blouse's soft folds gathered at the neckline
  for (const sd of [-1, 1]) line(ctx, [[cx + sd * 2.6, 66.6], [cx + sd * 4.4, 69.4], [cx + sd * 5.6, 72]], rgbaOf(L.apron[3], 0.6), 0.35);
  // the dungarees' bib: moss green, from the waist up her chest, its top corners rounded, a stitched seam
  // round it, a pocket with a stitched mushroom; straps up over her shoulders, brass buttons at their ends
  const bb = clamp(a.parts?.bib ?? 0, -0.8, 0.8);
  const bib = () => {
    ctx.beginPath();
    ctx.moveTo(cx - 6.2, 88.6);
    ctx.lineTo(cx - 5.4, 74.4 - bb * 0.6);
    ctx.quadraticCurveTo(cx - 5.3, 72.6 - bb, cx - 3.6, 72.5 - bb);
    ctx.lineTo(cx + 3.6, 72.5 - bb);
    ctx.quadraticCurveTo(cx + 5.3, 72.6 - bb, cx + 5.4, 74.4 - bb * 0.6);
    ctx.lineTo(cx + 6.2, 88.6);
    ctx.closePath();
  };
  // (2026-11-29, more bones: each strap's top slides with its shoulder, strapN/F; the bib's top lifts as she
  // breathes, bib)
  for (const sd of [-1, 1]) {
    const so = a.parts?.[sd > 0 ? 'strapN' : 'strapF'] ?? 0;
    ctx.beginPath();
    ctx.moveTo(cx + sd * 3.4, 73.4);
    ctx.lineTo(cx + sd * 5.2, 73.2);
    ctx.lineTo(cx + sd * (9.6 + so), 62 - Math.abs(so) * 0.4);
    ctx.lineTo(cx + sd * (7.2 + so), 62 - Math.abs(so) * 0.4);
    ctx.closePath();
    ctx.fillStyle = flashed(a, sd > 0 ? L.moss[1] : L.moss[2]);
    ctx.fill();
    ctx.setLineDash([0.6, 0.45]);
    line(ctx, [[cx + sd * 4.2, 72.6], [cx + sd * 8.2, 63]], rgbaOf(L.moss[0], 0.7), 0.16);
    ctx.setLineDash([]);
  }
  // (the bib's soft shadow on the blouse, then the bib)
  ctx.save();
  ctx.translate(-0.4, 0.6);
  bib();
  ctx.fillStyle = rgbaOf(L.apron[3], 0.6);
  ctx.fill();
  ctx.restore();
  bib();
  const mg = ctx.createLinearGradient(cx - 6, 0, cx + 6, 0);
  mg.addColorStop(0, flashed(a, L.moss[3]));
  mg.addColorStop(0.35, flashed(a, L.moss[2]));
  mg.addColorStop(0.75, flashed(a, L.moss[1]));
  mg.addColorStop(1, flashed(a, L.moss[2]));
  ctx.fillStyle = mg;
  ctx.fill();
  ctx.strokeStyle = rgbaOf(L.moss[4], 0.8);
  ctx.lineWidth = 0.3;
  ctx.stroke();
  ctx.save();
  bib();
  ctx.clip();
  ctx.setLineDash([0.6, 0.45]);
  ctx.beginPath();
  ctx.moveTo(cx - 5.4, 88.4);
  ctx.lineTo(cx - 4.7, 74.6);
  ctx.quadraticCurveTo(cx - 4.6, 73.3, cx - 3.4, 73.3);
  ctx.lineTo(cx + 3.4, 73.3);
  ctx.quadraticCurveTo(cx + 4.6, 73.3, cx + 4.7, 74.6);
  ctx.lineTo(cx + 5.4, 88.4);
  ctx.strokeStyle = rgbaOf(L.moss[0], 0.75);
  ctx.lineWidth = 0.17;
  ctx.stroke();
  ctx.setLineDash([]);
  // (2026-11-29, "rich, never plain") an embroidered border along the bib's top: a band a shade lighter between
  // two stitched lines, tiny red-and-gold mushrooms and cream dots in turn along it
  ctx.fillStyle = rgbaOf(L.moss[0], 0.35);
  ctx.fillRect(cx - 5.4, 73.5, 10.8, 1.7);
  for (let k = 0; k < 6; k++) {
    const x = cx - 4.2 + k * 1.7;
    if (k % 2) {
      ell(ctx, x, 74.35, 0.22, 0.22);
      ctx.fillStyle = flashed(a, L.apron[0]);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.moveTo(x - 0.55, 74.4);
      ctx.quadraticCurveTo(x, 73.6, x + 0.55, 74.4);
      ctx.closePath();
      ctx.fillStyle = flashed(a, k % 4 ? L.cap[2] : L.rust[1]);
      ctx.fill();
      line(ctx, [[x, 74.4], [x, 74.95]], flashed(a, L.apron[0]), 0.2);
    }
  }
  // the pocket: a rounded patch, its top folded over, a little chanterelle stitched on it
  const px = cx + 0.4;
  const py = 79.6;
  ctx.beginPath();
  ctx.moveTo(px - 3.2, py - 2.4);
  ctx.lineTo(px + 3.2, py - 2.4);
  ctx.lineTo(px + 3, py + 2);
  ctx.quadraticCurveTo(px, py + 3.4, px - 3, py + 2);
  ctx.closePath();
  ctx.fillStyle = flashed(a, L.moss[1]);
  ctx.fill();
  ctx.strokeStyle = rgbaOf(L.moss[4], 0.6);
  ctx.lineWidth = 0.2;
  ctx.stroke();
  line(ctx, [[px - 3.2, py - 1.6], [px + 3.2, py - 1.6]], rgbaOf(L.moss[3], 0.7), 0.22);
  ctx.beginPath();
  ctx.moveTo(px - 1.5, py + 0.9);
  ctx.quadraticCurveTo(px, py - 1.2, px + 1.5, py + 0.9);
  ctx.closePath();
  ctx.fillStyle = flashed(a, L.cap[2]);
  ctx.fill();
  line(ctx, [[px, py + 0.9], [px, py + 2]], rgbaOf(L.apron[1], 1), 0.4);
  glow(ctx, cx + 3, 76, 4, '#ffffff', 0.22);
  ctx.restore();
  // (2026-11-29, "very detailed") rivets at the pocket's top corners
  for (const sd of [-1, 1]) {
    ell(ctx, cx + 0.4 + sd * 3, 77.2, 0.3, 0.3);
    ctx.fillStyle = flashed(a, L.brass[1]);
    ctx.fill();
  }
  // brass buckles where the straps meet the bib: a rounded frame, a prong across it, the strap's tongue
  // through it, and the button below
  for (const sd of [-1, 1]) {
    const bx = cx + sd * 4.6;
    ctx.beginPath();
    ctx.roundRect(bx - 1.1, 71.5, 2.2, 1.6, 0.4);
    ctx.strokeStyle = flashed(a, L.brass[2]);
    ctx.lineWidth = 0.4;
    ctx.stroke();
    line(ctx, [[bx, 71.6], [bx, 73]], flashed(a, L.brass[0]), 0.18);
    line(ctx, [[bx - 0.9, 71.9], [bx + 0.9, 71.9]], rgbaOf(L.brass[0], 0.7), 0.12);
  }
  for (const sd of [-1, 1]) {
    ell(ctx, cx + sd * 4.3, 73.6, 0.75, 0.75);
    ctx.fillStyle = flashed(a, L.brass[2]);
    ctx.fill();
    ell(ctx, cx + sd * 4.3 - 0.2, 73.35, 0.32, 0.32);
    ctx.fillStyle = flashed(a, L.brass[0]);
    ctx.fill();
  }
  ctx.restore();
  // below the waist: the dungarees' seat (limbs.js, the same cloth as their legs)
  seat(ctx, a, KIT);
  ctx.restore();
}
// Her far arm, all of it in front of her (2026-12-15; until then only the forearm was, from a cut at the elbow, and it
// read as a stump stuck to her side): its sleeve at her shoulder like the near one, the arm coming down out of it and
// round before her waist, then the trug hung from her fist and her hand closed over its handle.
function farArmFront(ctx, a, mode, D) {
  if (!a.blShapes?.armF) return;
  arm(ctx, a, mode, D, 'F');
  sleeve(ctx, a, mode, D, 'F');
  const grip = trugGrip(a);
  if (grip) trug(ctx, a, mode, grip);
  glove(ctx, a, mode, 'F');
}
// A chanterelle in her near hand (picked from the trug to sniff: mush): its stem in her fingers, its golden
// funnel cap past them (drawn before the glove, so the fingers wrap the stem).
function heldMush(ctx, a, mode) {
  const k = a.parts?.mush ?? 0;
  if (k < 0.3) return;
  const H = handInfo(a, 'N');
  if (!H) return;
  const { hs, cx, cy, r } = H;
  const M = hs.M;
  // (drawn upright in the world, from her fist, leaning back toward her nose: a hand's own frame turns with
  // the wrist, and a find held up to be smelled stands up)
  const sc = Math.hypot(M[0], M[1]);
  const rr = r * sc * 1.3;
  const bx = M[0] * cx + M[2] * cy + M[4];
  const by = M[1] * cx + M[3] * cy + M[5];
  ctx.save();
  ctx.translate(bx, by);
  ctx.rotate(-0.42 + (a.parts?.trug ?? 0) * 0.3);
  const grown = e2((k - 0.3) / 0.45);
  ctx.scale(grown, grown);
  const top = -rr * 1.7;
  heldMark(ctx, a, 'mushroom', 'up', [0, 0], [0, top - rr], clamp((k - 0.3) * 3, 0, 1));
  // (the same find as those in her trug, trug.js, its stem down in her fingers)
  chanterelle(ctx, a, mode, 0, top - rr * 0.95, rr * 1.25, 0, { h: 2.2, wob: 1.2 });
  ctx.restore();
}

// ---------- Hands: every finger rigged (charcoal gardening gloves) ----------
const HAND_SHAPES = {
  relaxed: { c: [0.25, 0.15, 0.2, 0.26, 0.34], s: 0 },
  open: { c: [0, 0, 0, 0, 0], s: 1 },
  fist: { c: [1, 1, 1, 1, 1], s: -0.4 },
  point: { c: [0.85, 0, 1, 1, 1], s: -0.2 },
  grip: { c: [0.7, 0.78, 0.84, 0.88, 0.92], s: -0.3 },
  hip: { c: [0.4, 0.5, 0.56, 0.62, 0.66], s: -0.2 },
  limp: { c: [0.15, 0.3, 0.35, 0.4, 0.45], s: 0.25 },
  // (her far hand on the trug's handle, 2026-11-29 polish: a prim pinky raised off it, a tight clutch)
  pinky: { c: [0.72, 0.8, 0.86, 0.9, 0.04], s: -0.15 },
  clutch: { c: [0.9, 0.97, 1, 1, 1], s: -0.5 },
  loose: { c: [0.42, 0.5, 0.56, 0.6, 0.64], s: 0.15 },
  // (2026-11-29, more bones: shapes only jointed fingers can make, [knuckle, middle, tip] each)
  claw: { c: [[0.2, 0.3, 0.3], [0.05, 0.75, 0.85], [0.05, 0.8, 0.9], [0.1, 0.8, 0.9], [0.15, 0.8, 0.85]], s: 0.6 },
  pinch: { c: [[0.55, 0.6, 0.5], [0.55, 0.55, 0.45], [0.35, 0.6, 0.5], [0.45, 0.7, 0.6], [0.55, 0.75, 0.65]], s: -0.1 },
  fan: { c: [[0, 0, 0], [0, 0.05, 0.1], [0.05, 0.1, 0.1], [0.08, 0.12, 0.15], [0.12, 0.15, 0.2]], s: 1.3 },
  prim: { c: [[0.3, 0.2, 0.1], [0.15, 0.25, 0.2], [0.25, 0.35, 0.3], [0.35, 0.45, 0.35], [0.1, 0.05, 0]], s: 0.2 },
};
// her far arm holding the trug before her waist; her near hand dipping into it, then lifting a find to her nose
// (2026-11-29, the player: "i meant her right hands ... it still streches": her far (right) arm held at -14/-64 put
// her hand past her middle, so the forearm drawn round her front ran right across her waist, far longer than a
// forearm; with the elbow bent more, her hand stays before her own side and the forearm reads its length)
const TUNE = (globalThis.__chT ??= { FAR: { sh: 0, el: -90 }, DIP: { sh: 10, el: -12 }, SNIFF: { sh: -50, el: -160 } });
function handTargets(m, a, walk, dead, posed) {
  const test = m.handTest;
  if (test) return typeof test === 'string' ? { F: test, N: test } : test;
  if (dead) return { F: 'limp', N: 'limp' };
  if ((a.hurtAgo ?? 9) < 0.5) return { F: 'grip', N: 'open' };
  if (posed) return { F: 'grip', ...posed };
  return { F: 'grip', N: 'relaxed' };
}
// (2026-11-29, more bones: every finger and the thumb in three joints, knuckle, middle and tip, each on its own
// spring: the knuckle firmest, the tip loosest, so a finger curls in a wave from its knuckle and its tip
// settles last. A shape's finger is either one curl (its joints shared out the way a hand naturally curls) or
// [knuckle, middle, tip] of its own.)
const JOINT_SHARE = [1, 1, 0.85];
const jointsOf = (v) => (Array.isArray(v) ? v : JOINT_SHARE.map((k) => v * k));
function handRig(m, a, st, dt, walk, dead, posed, wag) {
  const tg = handTargets(m, a, walk, dead, posed);
  const out = {};
  for (const side of ['F', 'N']) {
    const sh = HAND_SHAPES[tg[side]] ?? HAND_SHAPES.relaxed;
    const c = [];
    const j = [];
    for (let i = 0; i < 5; i++) {
      const goal = jointsOf(sh.c[i]).slice();
      // (the wagging finger: it taps up and down from its knuckle as she scolds)
      if (tg[side] === 'point' && i === 1) goal[0] += Math.max(0, Math.sin(wag)) * 0.35;
      const base = i === 0 ? 60 : 64 + i * 12;
      const js = goal.map((g, q) => {
        const k = base * [1.1, 0.85, 0.65][q];
        return clamp(spring(st, `chH${side}${i}_${q}`, g, k, 2 * Math.sqrt(k) * [0.74, 0.66, 0.6][q], dt), -0.08, 1.08);
      });
      j.push(js);
      c.push((js[0] + js[1] + js[2] * 0.85) / 2.85);
    }
    out[side] = { c, j, s: spring(st, `chHs${side}`, sh.s, 120, 2 * Math.sqrt(120) * 0.75, dt) };
  }
  a.chHands = out;
  // (for checks: tests/rig-use.test.js)
  if (a.mo) a.mo.handsOut = out;
}
// One finger from its knuckle, along its three joints (2026-11-29, more bones): knuckle, middle and tip each
// fold on their own toward the palm; seen from the back of the hand each bone shortens as it turns away
// (its cosine) and the finger curves a little sideways as it curls; tapering to a round tip.
// `curl`: one number (shared out over the joints) or [knuckle, middle, tip].
function digit(ctx, kx, ky0, ang, len, w0, w1, curl) {
  const J = jointsOf(curl);
  const x0 = kx - Math.sin(ang) * w0 * 0.45;
  const y0 = ky0 - Math.cos(ang) * w0 * 0.45;
  const th1 = J[0] * 1.35;
  const th2 = th1 + J[1] * 1.6;
  const th3 = th2 + J[2] * 1.1;
  const L3 = [len * 0.44, len * 0.32, len * 0.24];
  const seg = [L3[0] * Math.cos(th1), L3[1] * Math.cos(th2), L3[2] * Math.cos(th3)];
  const root = w0 * 0.45;
  const cu = clamp((J[0] + J[1] + J[2] * 0.85) / 2.85, 0, 1);
  const wt = mix(w1, w0 * 0.98, clamp(cu * 1.3, 0, 1));
  const dx = Math.sin(ang);
  const dy = Math.cos(ang);
  const nx = dy;
  const ny = -dx;
  // the centre line, joint by joint: along the finger by each bone's seen length (never folding back past
  // its own knuckle: a curled finger tucks under), a little across as it curls
  const side = (q) => -Math.sin(q) * 0.2;
  const cen = [[0, 0]];
  let along = root;
  let across = 0;
  for (let q = 0; q < 3; q++) {
    along = Math.max(along + seg[q], root + w0 * (0.3 + 0.25 * q));
    across += L3[q] * side([th1, th2, th3][q]);
    cen.push([along, across]);
  }
  const ext = cen[3][0];
  const P = (u, v) => [x0 + dx * u + nx * v, y0 + dy * u + ny * v];
  const N = 12;
  // (points along the centre line, by length)
  const at = (f) => {
    const t = f * 3;
    const q = Math.min(2, Math.floor(t));
    const r = t - q;
    return [mix(cen[q][0], cen[q + 1][0], r), mix(cen[q][1], cen[q + 1][1], r)];
  };
  const pts = [];
  const edge = (f, sd) => {
    const [u, v] = at(f);
    const w = mix(w0, wt, f) / 2;
    return P(u, v + w * sd);
  };
  for (let i = 0; i <= N; i++) pts.push(edge(i / N, 1));
  const [tu, tv] = at(1);
  const tip = P(tu, tv);
  const ta = Math.atan2(ny, nx);
  for (let i = 1; i < 12; i++) {
    const t = ta + (Math.PI * i) / 12;
    pts.push([tip[0] + (Math.cos(t) * wt) / 2, tip[1] + (Math.sin(t) * wt) / 2]);
  }
  for (let i = N; i >= 0; i--) pts.push(edge(i / N, -1));
  const ba = ta + Math.PI;
  for (let i = 1; i < 12; i++) {
    const t = ba + (Math.PI * i) / 12;
    pts.push([x0 + (Math.cos(t) * w0) / 2, y0 + (Math.sin(t) * w0) / 2]);
  }
  ctx.moveTo(...pts[0]);
  for (const p of pts.slice(1)) ctx.lineTo(...p);
  ctx.closePath();
  const [mu, mv] = cen[1];
  return { tip, ext, dx, dy, mid: P(mu, mv), joint2: P(...cen[2]) };
}
// fingers (index toward the thumb at +x): a badger's: a little shorter and broader than a lady's glove
const DIGITS = [
  { x: 0.46, len: 0.7, w: 0.44, ang: 0.07 },
  { x: 0.15, len: 0.76, w: 0.45, ang: 0.02 },
  { x: -0.17, len: 0.72, w: 0.45, ang: -0.03 },
  { x: -0.48, len: 0.58, w: 0.42, ang: -0.1 },
];
function handInfo(a, side) {
  const hs = a.blShapes?.[`hand${side}`];
  if (!hs) return null;
  const hd = a.chHands?.[side] ?? { c: HAND_SHAPES.relaxed.c, s: 0 };
  const [cx, cy] = hs.c;
  const r = hs.r * 1.06;
  return { hs, hd, cx, cy, r, ky: cy + r * 0.05 };
}
// A badger's claw at a fingertip (2026-11-29, the player: "detailed ... fingers"): a short, smooth, cream
// claw peeking out past the glove's tip, curving a little down, lit along its back; hidden once the finger
// folds into the palm.
function clawPath(ctx, info, w) {
  const [tx, ty] = info.tip;
  const dx = info.dx;
  const dy = info.dy;
  const nx = dy;
  const ny = -dx;
  const b = w * 0.24;
  const L0 = w * 0.5;
  const p0 = [tx - dx * w * 0.1 + nx * b, ty - dy * w * 0.1 + ny * b];
  const p1 = [tx - dx * w * 0.1 - nx * b, ty - dy * w * 0.1 - ny * b];
  const tip = [tx + dx * L0 - nx * w * 0.06, ty + dy * L0 - ny * w * 0.06];
  ctx.moveTo(...p0);
  // (rounded: full to near its end, then a soft blunt point)
  ctx.bezierCurveTo(tx + dx * L0 * 0.5 + nx * b * 1.05, ty + dy * L0 * 0.5 + ny * b * 1.05, tip[0] + nx * b * 0.55, tip[1] + ny * b * 0.55, ...tip);
  ctx.bezierCurveTo(tip[0] - nx * b * 0.5, tip[1] - ny * b * 0.5, tx + dx * L0 * 0.45 - nx * b * 1.1, ty + dy * L0 * 0.45 - ny * b * 1.1, ...p1);
  ctx.closePath();
  return { tip, nx, ny };
}
const CLAW = ['#fffaf0', '#efe2c8', '#c8b292', '#8a7660'];
function glove(ctx, a, mode, side) {
  const H = handInfo(a, side);
  if (!H) return;
  const { hs, hd, cx, cy, r, ky } = H;
  ctx.save();
  ctx.transform(...hs.M);
  // (the wrist's second way: the hand tipped toward or away from her, foreshortening it from the wrist)
  const fx = clamp(a.parts?.[`wrist${side}`] ?? 0, -0.35, 0.35);
  if (Math.abs(fx) > 1e-4) {
    const wy = cy - r * 0.92;
    ctx.translate(cx, wy);
    ctx.transform(1, 0, fx * 0.18, 1 - Math.abs(fx) * 0.3, 0, 0);
    ctx.translate(-cx, -wy);
  }
  const sp = hd.s;
  // (2026-11-29, more bones: the forearm's twist, twistN/F, turning the hand: the thumb coming round, the
  // fingers bunching as the back of the hand turns away)
  const tw = clamp(a.parts?.[`twist${side}`] ?? 0, -0.5, 0.5);
  const fist = clamp((hd.c[1] + hd.c[2] + hd.c[3] + hd.c[4]) / 4, 0, 1);
  const palm = () => {
    const kb = r * (0.08 + fist * 0.08);
    ctx.moveTo(cx - r * 0.52, cy - r * 0.92);
    ctx.bezierCurveTo(cx - r * 0.76, cy - r * 0.6, cx - r * 0.8, cy - r * 0.15, cx - r * 0.66, ky - r * 0.02);
    ctx.quadraticCurveTo(cx, ky + kb, cx + r * 0.66, ky - r * 0.02);
    ctx.bezierCurveTo(cx + r * 0.8, cy - r * 0.15, cx + r * 0.7, cy - r * 0.62, cx + r * 0.52, cy - r * 0.92);
    ctx.closePath();
  };
  const fingerAt = (i) => {
    const f = DIGITS[i];
    return { x: cx + f.x * r * (1 + sp * 0.12) * (1 - Math.abs(tw) * 0.3) - tw * r * 0.12, y: ky - Math.abs(f.x) * r * 0.08, ang: f.ang * (1 + sp * 2.2) + sp * f.x * 0.25, len: f.len * r, w: f.w * r, curl: hd.c[i + 1], joints: hd.j?.[i + 1] ?? hd.c[i + 1] };
  };
  const finger = (i) => {
    const f = fingerAt(i);
    return digit(ctx, f.x, f.y, f.ang, f.len, f.w, f.w * 0.92, f.joints);
  };
  const tc = hd.c[0];
  const tj = jointsOf(hd.j?.[0] ?? tc);
  const thumb = () => digit(ctx, cx + r * (0.5 - tw * 0.5), cy - r * 0.4, mix(0.75 + sp * 0.25, -0.55, clamp(tj[0], 0, 1)), r * 0.62 * (1 - tc * 0.12), r * 0.48, r * 0.42, [tj[0] * 0.3, tj[1] * 0.4, tj[2] * 0.4]);
  const order = [3, 2, 1, 0];
  const pieces = [...order.map((i) => () => finger(i)), thumb, palm];
  const col = side === 'F' ? L.glove[2] : L.glove[1];
  // (the claws show only on fingers not folded into the palm)
  const clawOn = (n) => (n < 4 ? fingerAt(order[n]).curl : tc) < 0.55;
  const clawW = (n) => (n < 4 ? fingerAt(order[n]).w : r * 0.48);
  if (mode === 'line') {
    ctx.beginPath();
    for (const p of pieces) p();
    paint(ctx, a, mode, col);
    ctx.beginPath();
    for (let n = 0; n < 5; n++) {
      const info = pieces[n]();
      if (!clawOn(n)) continue;
      ctx.beginPath();
      clawPath(ctx, info, clawW(n));
      paint(ctx, a, mode, CLAW[1]);
    }
    ctx.restore();
    return;
  }
  const fold = rgbaOf(L.glove[3], 0.6);
  const shine = 'rgba(210,200,230,0.22)';
  const knuckle = '#9a92ac';
  for (let n = 0; n < pieces.length; n++) {
    ctx.beginPath();
    const info = pieces[n]();
    paint(ctx, a, mode, col);
    ctx.save();
    ctx.beginPath();
    pieces[n]();
    ctx.clip();
    if (n === 5) {
      glow(ctx, cx + r * 0.1, cy - r * 0.15, r * 0.7, '#d8d0e8', 0.22);
      glow(ctx, cx - r * 0.7, cy + r * 0.2, r * 0.9, '#000000', 0.32);
      // (the glove's stitched seams down the back of the hand)
      for (const k of [-0.24, 0.02, 0.28]) line(ctx, [[cx + k * r, cy - r * 0.78], [cx + k * r * 1.12, cy - r * 0.24]], rgbaOf(L.glove[0], 0.35), r * 0.04);
      ctx.restore();
      continue;
    }
    const f = n < 4 ? fingerAt(order[n]) : null;
    const b0 = f ? [f.x, f.y] : [cx + r * 0.5, cy - r * 0.4];
    const w = f ? f.w : r * 0.48;
    const cu = f ? f.curl : tc;
    const nx = info.dy;
    const ny = -info.dx;
    line(ctx, [[b0[0] - nx * w * 0.42, b0[1] - ny * w * 0.42], [info.tip[0] - nx * w * 0.4, info.tip[1] - ny * w * 0.4]], fold, r * 0.07);
    line(ctx, [[b0[0] + nx * w * 0.12 + info.dx * r * 0.08, b0[1] + ny * w * 0.12 + info.dy * r * 0.08], [mix(b0[0], info.tip[0], 0.75) + nx * w * 0.12, mix(b0[1], info.tip[1], 0.75) + ny * w * 0.12]], shine, r * 0.05);
    glow(ctx, b0[0] + r * 0.03, b0[1] - r * 0.04, r * 0.16, knuckle, 0.4);
    if (f && cu > 0.25) {
      const k = clamp((cu - 0.25) * 2, 0, 1);
      glow(ctx, info.tip[0] - info.dx * w * 0.2, info.tip[1] - info.dy * w * 0.2, w * 0.45, knuckle, 0.35 * k);
      line(ctx, [[info.mid[0] - nx * w * 0.35, info.mid[1] - ny * w * 0.35], [info.mid[0] + nx * w * 0.35, info.mid[1] + ny * w * 0.35]], rgbaOf(L.glove[3], 0.5 * k), r * 0.045);
    }
    // (a soft crease across each straight finger's middle joint, and the stitched seam round its tip)
    if (f && cu <= 0.25) line(ctx, [[info.mid[0] - nx * w * 0.32, info.mid[1] - ny * w * 0.32], [info.mid[0] + nx * w * 0.32, info.mid[1] + ny * w * 0.32]], rgbaOf(L.glove[3], 0.45), r * 0.035);
    ctx.restore();
    // its claw, over its tip and under the next finger
    if (clawOn(n)) {
      ctx.beginPath();
      const cl = clawPath(ctx, info, w);
      const cg = ctx.createLinearGradient(info.tip[0] + cl.nx * w * 0.2, info.tip[1] + cl.ny * w * 0.2, info.tip[0] - cl.nx * w * 0.2, info.tip[1] - cl.ny * w * 0.2);
      cg.addColorStop(0, flashed(a, CLAW[0]));
      cg.addColorStop(0.5, flashed(a, CLAW[1]));
      cg.addColorStop(1, flashed(a, CLAW[2]));
      ctx.fillStyle = cg;
      ctx.fill();
      ctx.save();
      ctx.clip();
      line(ctx, [[info.tip[0] + cl.nx * w * 0.08, info.tip[1] + cl.ny * w * 0.08], [mix(info.tip[0], cl.tip[0], 0.7) + cl.nx * w * 0.04, mix(info.tip[1], cl.tip[1], 0.7) + cl.ny * w * 0.04]], 'rgba(255,255,255,0.85)', w * 0.07);
      ctx.restore();
    }
  }
  ctx.restore();
}

// ---------- Props, in her near hand's frame: the trowel gripped in her fist, the trug hung on her forearm ----------
function trowel(ctx, a, mode) {
  const H = handInfo(a, 'N');
  if (!H) return;
  const { hs, cx, cy, r } = H;
  ctx.save();
  // (in her hand only while she fights: trowelOut; tucked in the trug otherwise)
  // (it slides out through her fist to its full size, never a see-through ghost of itself)
  const out = e2(clamp(((a.parts?.trowelOut ?? 0) - 0.35) / 0.35, 0, 1));
  if (out < 0.03) {
    ctx.restore();
    return;
  }
  ctx.transform(...hs.M);
  // (held through the fist, the blade out past the knuckles, pointing away from her at whoever she's
  // scolding, the handle's butt back toward her; 2026-11-29, the player: "i think her knife is reversed")
  ctx.translate(cx - r * 0.05, cy + r * 0.3);
  ctx.rotate(Math.PI / 2 + (a.parts?.trowel ?? 0));
  const s = r * 0.42;
  heldMark(ctx, a, 'trowel', 'point', [0, 0], [0, s * 8.6], out);
  ctx.scale(out, out);
  // the wooden handle, through her fist
  ctx.beginPath();
  ctx.roundRect(-s * 0.75, -s * 4.4, s * 1.5, s * 5.2, s * 0.7);
  paint(ctx, a, mode, L.willow[2]);
  if (mode === 'fill') {
    line(ctx, [[-s * 0.2, -s * 4], [-s * 0.2, s * 0.4]], rgbaOf(L.willow[0], 0.7), s * 0.35);
    line(ctx, [[-s * 0.75, -s * 1.2], [s * 0.75, -s * 1.2]], rgbaOf(L.willow[3], 0.6), s * 0.16);
  }
  // the brass ferrule, then the blade: a rounded spoon-scoop of steel, its middle ridge lit
  ctx.beginPath();
  ctx.roundRect(-s * 0.85, s * 0.6, s * 1.7, s * 1.2, s * 0.3);
  paint(ctx, a, mode, '#d8a840');
  const blade = () => {
    ctx.beginPath();
    ctx.moveTo(-s * 0.5, s * 1.7);
    ctx.bezierCurveTo(-s * 2.2, s * 2.6, -s * 2.1, s * 6.4, 0, s * 8.6);
    ctx.bezierCurveTo(s * 2.1, s * 6.4, s * 2.2, s * 2.6, s * 0.5, s * 1.7);
    ctx.closePath();
  };
  blade();
  paint(ctx, a, mode, L.steel[1], '#5a6074');
  if (mode === 'fill') {
    ctx.save();
    blade();
    ctx.clip();
    const bg = ctx.createLinearGradient(-s * 2, 0, s * 2, 0);
    bg.addColorStop(0, flashed(a, L.steel[3]));
    bg.addColorStop(0.45, flashed(a, L.steel[1]));
    bg.addColorStop(0.55, flashed(a, L.steel[0]));
    bg.addColorStop(1, flashed(a, L.steel[2]));
    ctx.fillStyle = bg;
    ctx.fillRect(-s * 3, s, s * 6, s * 9);
    line(ctx, [[0, s * 2], [0.1, s * 5], [0, s * 7.8]], 'rgba(255,255,255,0.9)', s * 0.3);
    ctx.restore();
    ctx.fillStyle = 'rgba(255,255,255,0.95)';
    ctx.beginPath();
    ctx.ellipse(-s * 0.9, s * 3.4, s * 0.35, s * 1.1, 0.2, 0, TAU);
    ctx.fill();
    // (where its blade's tip and heel are on screen this frame, for her swing's smear: swingFx)
    if (a.mo?.rig && typeof ctx.getTransform === 'function') {
      const M = ctx.getTransform();
      const at = (px, py) => [M.a * px + M.c * py + M.e, M.b * px + M.d * py + M.f];
      a.mo.rig.chBlade = [...at(0, s * 8.6), ...at(0, s * 2.2)];
    }
  }
  ctx.restore();
}
// ---------- Her swing's effect (2026-11-29, "polish the attack effects"): as her trowel jabs out, a smear of
// light trails its blade (a ribbon over where the blade has just been, brightest at its edge, fading behind);
// at full reach a little burst at its tip (a star, soil crumbs and rust sparks flying, a puff of dust), all
// eased out over the blow. Drawn over her, in her own frame. ----------
function swingFx(ctx, m, a) {
  const st = a.mo?.rig;
  if (!st || typeof ctx.getTransform !== 'function') return;
  const ap = a.ph ?? {};
  const since = ap.since ?? -1;
  const live = since >= 0 && since < 0.42 && m.hp > 0;
  if (!live) {
    st.chTrail = null;
    st.chImpact = null;
    return;
  }
  const T0 = ctx.getTransform();
  const det = T0.a * T0.d - T0.b * T0.c;
  if (!det) return;
  // (the frame's matrix inverted by hand: screen points back into her frame)
  const loc = (px, py) => {
    const qx = px - T0.e;
    const qy = py - T0.f;
    return [(T0.d * qx - T0.c * qy) / det, (-T0.b * qx + T0.a * qy) / det];
  };
  const tr = (st.chTrail ??= []);
  const bl = st.chBlade;
  if (bl && since < 0.26 && (!tr.length || tr[tr.length - 1].t !== a.now)) {
    const [tx, ty] = loc(bl[0], bl[1]);
    const [hx, hy] = loc(bl[2], bl[3]);
    tr.push({ t: a.now, tx, ty, hx, hy });
  }
  while (tr.length && a.now - tr[0].t > 0.11) tr.shift();
  // the smear: a ribbon between the blade's tip and heel over its last moments, fading back
  if (tr.length >= 2) {
    const fadeOut = 1 - clamp((since - 0.18) / 0.14, 0, 1);
    for (let i = 1; i < tr.length; i++) {
      const q0 = tr[i - 1];
      const q1 = tr[i];
      const k = i / (tr.length - 1);
      const m0 = (q) => [mix(q.hx, q.tx, -0.25), mix(q.hy, q.ty, -0.25)];
      const [ax, ay] = m0(q0);
      const [bx, by] = m0(q1);
      ctx.save();
      ctx.globalAlpha *= fadeOut * (0.25 + 0.75 * k);
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(q0.tx, q0.ty);
      ctx.lineTo(q1.tx, q1.ty);
      ctx.lineTo(bx, by);
      ctx.closePath();
      const g = ctx.createLinearGradient(bx, by, q1.tx, q1.ty);
      g.addColorStop(0, 'rgba(255,226,180,0)');
      g.addColorStop(0.55, 'rgba(255,232,196,0.6)');
      g.addColorStop(1, 'rgba(255,255,250,1)');
      ctx.fillStyle = g;
      ctx.fill();
      ctx.restore();
    }
    // its bright leading edge
    const q = tr[tr.length - 1];
    ctx.save();
    ctx.globalAlpha *= fadeOut;
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(255,250,236,0.9)';
    ctx.lineWidth = Math.hypot(q.tx - q.hx, q.ty - q.hy) * 0.14;
    ctx.beginPath();
    ctx.moveTo(tr[0].tx, tr[0].ty);
    for (const p of tr.slice(1)) ctx.lineTo(p.tx, p.ty);
    ctx.stroke();
    ctx.restore();
  }
  // the burst at full reach
  if (since >= 0.07 && !st.chImpact && tr.length) {
    const q = tr[tr.length - 1];
    st.chImpact = { x: q.tx, y: q.ty, L: Math.hypot(q.tx - q.hx, q.ty - q.hy), dx: Math.sign(q.tx - q.hx) || 1 };
  }
  const im = st.chImpact;
  if (im) {
    const u = clamp((since - 0.07) / 0.35, 0, 1);
    const L = im.L;
    const fl = clamp(u / 0.08, 0, 1) * (1 - clamp((u - 0.12) / 0.3, 0, 1));
    if (fl > 0.01) {
      ctx.save();
      ctx.globalAlpha *= fl;
      const gl = ctx.createRadialGradient(im.x, im.y, 0, im.x, im.y, L * 1.4);
      gl.addColorStop(0, 'rgba(255,240,200,1)');
      gl.addColorStop(1, 'rgba(255,244,214,0)');
      ctx.fillStyle = gl;
      ctx.fillRect(im.x - L * 1.4, im.y - L * 1.4, L * 2.8, L * 2.8);
      ctx.translate(im.x, im.y);
      ctx.rotate(u * 1.2);
      ctx.fillStyle = 'rgba(255,255,250,0.95)';
      for (let i = 0; i < 8; i++) {
        const R = L * (0.55 + 0.55 * clamp(u / 0.15, 0, 1)) * (i % 2 ? 0.6 : 1);
        const w = L * 0.09;
        ctx.rotate(TAU / 8);
        ctx.beginPath();
        ctx.moveTo(0, -w);
        ctx.quadraticCurveTo(R * 0.5, -w * 0.5, R, 0);
        ctx.quadraticCurveTo(R * 0.5, w * 0.5, 0, w);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }
    // soil crumbs and rust sparks flying on, falling
    for (let i = 0; i < 16; i++) {
      const v = clamp(u * 1.3 - ((i * 0.37) % 1) * 0.25, 0, 1);
      if (v <= 0 || v >= 1) continue;
      const an = -1 + (i / 15) * 1.7;
      const d = L * (0.4 + v * (1.3 + (i % 3) * 0.5));
      const px = im.x + im.dx * Math.cos(an) * d;
      const py = im.y + Math.sin(an) * d + v * v * L * 1.6;
      ctx.save();
      ctx.globalAlpha *= 1 - v;
      ctx.beginPath();
      if (i % 3 === 0) {
        ctx.ellipse(px, py, L * 0.09, L * 0.09, 0, 0, TAU);
        ctx.fillStyle = '#ffe2a0';
      } else {
        ctx.ellipse(px, py, L * 0.11, L * 0.09, v * 4, 0, TAU);
        ctx.fillStyle = i % 2 ? '#82593a' : '#b0825a';
      }
      ctx.fill();
      ctx.restore();
    }
    // a puff of dust
    const pv = clamp((u - 0.05) / 0.9, 0, 1);
    if (pv > 0 && pv < 1) {
      ctx.save();
      ctx.globalAlpha *= (1 - pv) * 0.85;
      for (const [ox, oy, k, c] of [[0, 0.06, 1, '#d8b48a'], [0.5, 0.26, 0.7, '#d8b48a'], [-0.4, 0.3, 0.65, '#d8b48a'], [0, 0, 0.9, '#f6e8d0'], [0.5, 0.2, 0.62, '#f6e8d0'], [-0.4, 0.24, 0.58, '#f6e8d0']]) {
        ctx.beginPath();
        ctx.ellipse(im.x + im.dx * (ox + pv * 0.6) * L, im.y + (oy - pv * 0.3) * L, L * k * (0.3 + pv * 0.45), L * k * (0.25 + pv * 0.38), 0, 0, TAU);
        ctx.fillStyle = c;
        ctx.fill();
      }
      ctx.restore();
    }
  }
}
// Where her far fist holds the trug by its handle (2026-11-29, the player: "it should be rigged fingers holding the
// basket", then "wrong hand, this hand is used for picking up from the basket": it hangs from her FAR fist, that arm
// brought round in front of her waist, always, fight or not; her near hand picks from it and takes up the trowel).
function trugGrip(a) {
  const H = handInfo(a, 'F');
  if (!H) return null;
  const M = H.hs.M;
  const gx = H.cx;
  const gy = H.cy + H.r * 0.3;
  return [M[0] * gx + M[2] * gy + M[4], M[1] * gx + M[3] * gy + M[5] - 1.5];
}

// Spores (2026-11-29, her ambient effect): a few soft golden motes drifting up out of her trug and fading,
// each on its own slow sway; brighter when she's angry in a fight.
// (2026-12-15: a soft speck of light with no edge, never a hard dot; those before her drift out to her sides and are
// gone below her chin, so none ever crosses her face)
function mote(ctx, x, y, r, al) {
  glow(ctx, x, y, r * 3, '#ffd87a', al * 0.4);
  glow(ctx, x, y, r * 1.35, '#fff6d2', al);
}
function spores(ctx, a, mode) {
  if (mode !== 'fill') return;
  const p = a.chTrugAt;
  if (!p) return;
  const t = a.t ?? 0;
  const N = 7;
  for (let i = 0; i < N; i++) {
    const ph = (t * 0.16 + i / N + (i * 0.37) % 0.2) % 1;
    const al = Math.sin(ph * Math.PI) * 0.85 * clamp(a.parts?.spores ?? 1, 0, 2);
    if (al < 0.03) continue;
    const sd = i % 2 ? 1 : -1;
    const x = p[0] + sd * (3 + ((i * 0.618) % 1) * 4 + ph * 9) + Math.sin(t * 1.1 + i * 1.7) * 1.6 * ph;
    const y = p[1] + 5 - ph * 17;
    const r = 0.35 + ((i * 0.41) % 1) * 0.3;
    mote(ctx, x, y, r, al);
  }
}

// More spores rising behind her (2026-11-29, "rich, never plain"): a soft column of golden motes drifting up
// round her back and fading, fixed slots on their own slow sways (spores: how many).
function sporesBehind(ctx, a, mode, D) {
  if (mode !== 'fill') return;
  const c = ptOf(a, D, 'torso', [78, 96]);
  const t = a.t ?? 0;
  const k = clamp(a.parts?.spores ?? 1, 0, 2);
  for (let i = 0; i < 8; i++) {
    const ph = (t * 0.11 + i / 8 + (i * 0.29) % 0.17) % 1;
    const al = Math.sin(ph * Math.PI) * 0.7 * Math.min(1, k);
    const x = c[0] + (((i * 0.618) % 1) - 0.5) * 34 + Math.sin(t * 0.9 + i * 2.3) * 2.4;
    const y = c[1] + 4 - ph * 44;
    const r = 0.3 + ((i * 0.41) % 1) * 0.3;
    mote(ctx, x, y, r, al);
  }
}

// ---------- The neck, shaded round, the jaw's soft shadow across its top; and the lace collar and bow ----------
function neckShade(ctx, a, mode) {
  const nk = a.blShapes?.neck;
  if (!nk || mode !== 'fill' || !nk.outline) return;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(...nk.outline[0]);
  for (const q of nk.outline.slice(1)) ctx.lineTo(...q);
  ctx.closePath();
  ctx.clip('nonzero');
  const body = a.blTorsoPts;
  if (body) {
    ctx.beginPath();
    ctx.rect(-4000, -4000, 8000, 8000);
    ctx.moveTo(...body[0]);
    for (const p of body.slice(1)) ctx.lineTo(...p);
    ctx.closePath();
    ctx.clip('evenodd');
  }
  const M0 = ctx.getTransform();
  const n = nk.pts.length - 1;
  const top = nk.pts[n];
  const bot = nk.pts[0];
  const d = [top[0] - bot[0], top[1] - bot[1]];
  const Ld = Math.hypot(...d) || 1;
  const nx = -d[1] / Ld;
  const ny = d[0] / Ld;
  const side = (k, u) => {
    const i = Math.round(u * n);
    const p = nk.pts[i];
    return [p[0] + nx * nk.wl[i] * 0.5 * k, p[1] + ny * nk.wl[i] * 0.5 * k];
  };
  for (const k of [-1, 1]) {
    const a0 = side(k * 0.6, 0.3);
    const a1 = side(k * 0.62, 1);
    const g = ctx.createLinearGradient(a0[0], a0[1], a1[0], a1[1]);
    g.addColorStop(0, rgbaOf(L.skin[2], 0));
    g.addColorStop(0.35, rgbaOf(L.skin[3], k < 0 ? 0.4 : 0.24));
    g.addColorStop(1, rgbaOf(L.skin[3], k < 0 ? 0.4 : 0.24));
    ctx.save();
    ctx.filter = `blur(${(nk.wl[n] * 0.12 * Math.hypot(M0.a, M0.b)).toFixed(1)}px)`;
    line(ctx, [a0, side(k * 0.64, 0.62), a1], g, nk.wl[n] * 0.3);
    ctx.restore();
  }
  ctx.save();
  const chin = side(0, 0.82);
  ctx.translate(chin[0], chin[1]);
  ctx.scale(1, 0.55);
  glow(ctx, 0, 0, nk.wl[n] * 1.05, L.skin[2], 0.6);
  ctx.restore();
  ctx.restore();
}
function collar(ctx, a, mode, D) {
  // (no outline of its own: it lies on her shoulders, inside hers)
  if (!a.blTorsoPts || mode === 'line') return;
  // the lace collar: two rounded wings lying on her shoulders from the neckline, clipped to her body, edged
  // in one soft wavy line; at her throat a rust bow
  const draw = () => {
    ctx.save();
    enter(ctx, a, D, 'chest');
    const cx = 80.7;
    for (const sd of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(cx, 64.2);
      ctx.bezierCurveTo(cx + sd * 3, 63.4, cx + sd * 7.6, 63.6, cx + sd * 9.4, 65.6);
      ctx.bezierCurveTo(cx + sd * 9.8, 68.2, cx + sd * 7.6, 70.4, cx + sd * 4.6, 70);
      ctx.bezierCurveTo(cx + sd * 2.4, 69.8, cx + sd * 0.6, 68.4, cx, 66.6);
      ctx.closePath();
      if (mode === 'line') {
        ctx.lineWidth = LW;
        ctx.strokeStyle = INK;
        ctx.stroke();
        continue;
      }
      const g = ctx.createLinearGradient(cx, 63, cx, 70);
      g.addColorStop(0, flashed(a, '#ffffff'));
      g.addColorStop(1, flashed(a, sd > 0 ? L.apron[1] : L.apron[2]));
      ctx.fillStyle = g;
      ctx.fill();
      // its lace: a scalloped edge drawn as one soft wavy line just inside, a fine thread pattern
      ctx.save();
      ctx.clip();
      ctx.beginPath();
      for (let k = 0; k <= 12; k++) {
        const u = k / 12;
        const x = cx + sd * mix(9, 0.6, u) * (0.95 - Math.sin(u * Math.PI) * 0.05);
        const y = mix(66.2, 67, u) + Math.sin(u * Math.PI) * 3 + Math.sin(u * Math.PI * 8) * 0.3;
        if (k) ctx.lineTo(x, y);
        else ctx.moveTo(x, y);
      }
      ctx.strokeStyle = rgbaOf(L.apron[3], 0.6);
      ctx.lineWidth = 0.24;
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  };
  ctx.save();
  if (mode === 'fill') {
    bodyPath(ctx, a);
    ctx.clip();
  }
  draw();
  ctx.restore();
}
function throat(ctx, a, mode) {
  const nk = a.blShapes?.neck;
  if (!nk || mode !== 'fill') return;
  const i = Math.round((nk.pts.length - 1) * 0.14);
  const p = nk.pts[i];
  const q = nk.pts[Math.min(nk.pts.length - 1, i + 1)];
  const an = Math.atan2(q[1] - p[1], q[0] - p[0]);
  ctx.save();
  ctx.translate(...p);
  ctx.rotate(an + Math.PI / 2);
  // (x across the throat, y down it) the lace collar standing round her neck: two soft frills, one over the other,
  // so her neck rises out of lace and never out of a cut edge
  const hw = nk.wl[i] / 2;
  for (const [y0, sag, d, n, col, edge] of [[0.35, 1.1, 1.5, 9, '#efe1c8', 0.5], [-0.35, 0.95, 1.35, 8, '#fffdf6', 0.65]]) {
    const x1 = hw + (n === 9 ? 1.2 : 0.75);
    const at = (u) => [mix(-x1, x1, u), y0 + sag * (1 - (u * 2 - 1) ** 2)];
    const frill = [];
    for (let k = 0; k < n; k++) for (let j = 0; j < 6; j++) {
      const u = (k + j / 6) / n;
      const [px, py] = at(u);
      frill.push([px * 1.06, py + d * (0.78 + 0.22 * Math.sin((j / 6) * Math.PI))]);
    }
    frill.push([x1 * 1.06, y0 + d * 0.78]);
    const top = Array.from({ length: 13 }, (_, k) => at(1 - k / 12));
    trace(ctx, frill, top);
    ctx.fillStyle = flashed(a, col);
    ctx.fill();
    fine(ctx, frill, rgbaOf('#a98a66', edge), 0.15);
    for (let k = 1; k < n; k++) {
      const [px, py] = at(k / n);
      crease(ctx, [[px, py + 0.1], [px * 1.03, py + d * 0.45], [px * 1.06, py + d * 0.78]], rgbaOf('#c2a680', 0.7), 0.16);
    }
    if (n === 8) fine(ctx, top, rgbaOf('#c2a680', 0.8), 0.18);
  }
  // her rust bow over it: two full loops pinched into the knot, two notched tails
  // (2026-11-29, more bones: each loop and each tail turns on its own about the knot: bowLoopL/R, bowTailL/R)
  aboutPivot(ctx, 0, 1.3, a.parts?.bow ?? 0);
  const R = [L.rust[0], L.rust[1], L.rust[2], '#6e2418'];
  for (const sd of [-1, 1]) {
    ctx.save();
    aboutPivot(ctx, 0, 1.4, a.parts?.[`bowTail${sd < 0 ? 'L' : 'R'}`] ?? 0);
    const tail = () => trace(ctx, curve([[sd * 0.1, 1.5], [sd * 0.75, 3], [sd * 1, 5.1]], 5), [[sd * 1.5, 4.5]], curve([[sd * 2.3, 4.8], [sd * 1.6, 3], [sd * 0.6, 1.5]], 5));
    tail();
    ctx.fillStyle = flashed(a, R[2]);
    ctx.fill();
    ctx.save();
    tail();
    ctx.clip();
    soft(ctx, [[sd * 1.5, 2.6], [sd * 1.95, 4.6]], R[1], 0.8, 0.85);
    ctx.restore();
    tail();
    ctx.strokeStyle = rgbaOf(R[3], 0.8);
    ctx.lineWidth = 0.18;
    ctx.stroke();
    ctx.restore();
  }
  for (const sd of [-1, 1]) {
    ctx.save();
    aboutPivot(ctx, 0, 1.3, a.parts?.[`bowLoop${sd < 0 ? 'L' : 'R'}`] ?? 0);
    const loop = () => trace(ctx, curve([[0, 1], [sd * 1.5, -0.35], [sd * 3, -0.75], [sd * 3.75, 0.1], [sd * 3.8, 1.7], [sd * 3.2, 3.05], [sd * 1.6, 2.5], [0, 1.6]], 6));
    loop();
    ctx.fillStyle = flashed(a, sd > 0 ? R[1] : mixHex(R[1], R[2], 0.25));
    ctx.fill();
    ctx.save();
    loop();
    ctx.clip();
    soft(ctx, [[sd * 0.2, 1.3], [sd * 1.5, 1.3]], R[2], 2.4, 0.75);
    soft(ctx, curve([[sd * 1.4, 2.6], [sd * 3, 3], [sd * 3.8, 1.8]], 4), R[2], 1, 0.6);
    soft(ctx, curve([[sd * 1.7, 0.1], [sd * 2.8, -0.2], [sd * 3.4, 0.4]], 4), '#ffb59a', 0.7, 0.8);
    crease(ctx, [[sd * 0.5, 1.1], [sd * 1.5, 0.7], [sd * 2.6, 0.75]], rgbaOf(R[3], 0.6), 0.24);
    crease(ctx, [[sd * 0.5, 1.5], [sd * 1.5, 1.65], [sd * 2.4, 2]], rgbaOf(R[3], 0.55), 0.22);
    ctx.restore();
    loop();
    ctx.strokeStyle = rgbaOf(R[3], 0.8);
    ctx.lineWidth = 0.18;
    ctx.stroke();
    ctx.restore();
  }
  const knot = () => trace(ctx, curve([[-0.75, 0.75], [0, 0.45], [0.75, 0.75], [0.9, 1.4], [0.65, 2.05], [0, 2.25], [-0.65, 2.05], [-0.9, 1.4], [-0.75, 0.75]], 5));
  knot();
  ctx.fillStyle = flashed(a, R[1]);
  ctx.fill();
  ctx.save();
  knot();
  ctx.clip();
  soft(ctx, [[-0.8, 0.9], [-0.6, 2.1], [0.4, 2.2]], R[2], 0.9, 0.7);
  soft(ctx, [[0, 0.85], [0.35, 1]], '#ffc4ac', 0.5, 0.85);
  ctx.restore();
  knot();
  ctx.strokeStyle = rgbaOf(R[3], 0.85);
  ctx.lineWidth = 0.18;
  ctx.stroke();
  ctx.restore();
}

// ---------- Her parts rig (2026-11-29, the player: "rig pretty much everything for easier animations") ----------
// Every loose piece, by name, each on its own spring (bossart/parts.js says how to drive them). Angles in
// radians about the part's own root, + clockwise on screen unless the doc says otherwise.
export const CH_PARTS = makeParts({
  earL: { k: 170, z: 0.45, min: -0.3, max: 0.3, chain: 3, lag: 0.4, seg: 0.07, doc: 'left ear: three joints up from where it sits on her head (earL, earL#1, earL#2); - flicks out, + folds in' },
  earR: { k: 170, z: 0.45, min: -0.3, max: 0.3, chain: 3, lag: 0.4, seg: 0.07, doc: 'right ear: three joints up (earR, earR#1, earR#2); + flicks out, - folds in' },
  sideL: { k: 130, z: 0.6, min: -0.09, max: 0.09, chain: 3, lag: 0.35, seg: 0.06, doc: 'left charcoal side lock: three joints down from her temple (sideL, sideL#1, sideL#2)' },
  sideR: { k: 130, z: 0.6, min: -0.09, max: 0.09, chain: 3, lag: 0.35, seg: 0.06, doc: 'right charcoal side lock: three joints down from her temple (sideR, sideR#1, sideR#2)' },
  fringe: { k: 150, z: 0.6, min: -0.1, max: 0.1, doc: 'crown and fringe about the top of her head' },
  backHair: { k: 120, z: 0.65, min: -0.06, max: 0.06, doc: 'the fluffy back hair about her crown' },
  bow: { k: 90, z: 0.3, min: -0.6, max: 0.6, doc: 'the rust bow at her throat about its knot' },
  // (2026-11-29, more bones: each loop and tail of the bow on its own about the knot)
  bowLoopL: { k: 140, z: 0.32, min: -0.4, max: 0.4, doc: 'left loop of the bow, about the knot' },
  bowLoopR: { k: 150, z: 0.32, min: -0.4, max: 0.4, doc: 'right loop of the bow, about the knot' },
  bowTailL: { k: 70, z: 0.3, min: -0.5, max: 0.5, doc: 'left tail of the bow, about the knot' },
  bowTailR: { k: 76, z: 0.3, min: -0.5, max: 0.5, doc: 'right tail of the bow, about the knot' },
  pouchFlap: { k: 110, z: 0.3, min: -0.4, max: 0.6, doc: 'the pouch flap lifting on its hinge (+ lifts)' },
  // (2026-11-29, more bones: her clothes and forearms)
  puffN: { k: 170, z: 0.32, min: -0.6, max: 0.6, doc: 'her near puff sleeve swelling (+) or squashing (-)' },
  puffF: { k: 170, z: 0.32, min: -0.6, max: 0.6, doc: 'her far puff sleeve swelling (+) or squashing (-)' },
  frillN: { k: 110, z: 0.45, min: -0.3, max: 0.3, chain: 5, lag: 0.45, seg: 0.16, doc: 'the near shorts frill: five scallops along it (frillN, frillN#1..#4)' },
  frillF: { k: 110, z: 0.45, min: -0.3, max: 0.3, chain: 5, lag: 0.45, seg: 0.16, doc: 'the far shorts frill: five scallops along it' },
  cuffN: { k: 130, z: 0.4, min: -0.35, max: 0.35, doc: 'her near boot cuff flexing' },
  cuffF: { k: 130, z: 0.4, min: -0.35, max: 0.35, doc: 'her far boot cuff flexing' },
  strapN: { k: 140, z: 0.5, min: -1.2, max: 1.2, doc: 'the near strap\'s top sliding with her shoulder (px)' },
  strapF: { k: 140, z: 0.5, min: -1.2, max: 1.2, doc: 'the far strap\'s top sliding with her shoulder (px)' },
  bib: { k: 80, z: 0.6, min: -0.8, max: 0.8, doc: 'the bib\'s top lifting as she breathes (px)' },
  twistN: { k: 100, z: 0.6, min: -0.5, max: 0.5, doc: 'her near forearm twisting, turning the hand' },
  twistF: { k: 100, z: 0.6, min: -0.4, max: 0.4, doc: 'her far forearm twisting, turning the hand' },
  // (2026-11-29, more bones: each wrist's second way, the hand tipped toward (+) or away from her)
  wristN: { k: 120, z: 0.55, min: -0.3, max: 0.3, doc: 'her near wrist tipping the hand toward (+) or away (-)' },
  wristF: { k: 120, z: 0.55, min: -0.2, max: 0.2, doc: 'her far wrist tipping the hand toward (+) or away (-)' },
  trugLoad: { k: 90, z: 0.28, min: -1.2, max: 1.2, doc: 'her finds bouncing in the trug (+ down)' },
  tail: { k: 48, z: 0.5, min: -0.7, max: 0.7, chain: 5, lag: 0.45, seg: 0.24, doc: 'her bushy tail: five joints from its root to its tip (tail, tail#1..#4, each about the last)' },
  trug: { k: 30, z: 0.4, min: -0.9, max: 0.9, doc: 'the trug swinging on her forearm' },
  trowel: { k: 90, z: 0.7, min: -2, max: 2, doc: 'the trowel turned in her fist' },
  spores: { k: 20, z: 0.8, min: 0, max: 2, rest: 1, doc: 'how many spores drift from the trug (1 normal)' },
  pouch: { k: 24, z: 0.25, min: -0.8, max: 0.8, doc: 'the hip pouch swinging on its loop' },
  trowelOut: { k: 22, z: 0.95, min: 0, max: 1, doc: 'the trowel: 0 tucked in the trug, 1 in her near hand' },
  mush: { k: 30, z: 0.9, min: 0, max: 1, doc: 'a chanterelle in her near hand (picked from the trug to sniff), 0 none' },
  cloth: { k: 36, z: 0.4, min: -0.28, max: 0.28, chain: 3, lag: 0.45, seg: 0.09, doc: 'the checked cloth over the trug rim: three joints from where it is tucked in (cloth, cloth#1, cloth#2)' },
  // (2026-11-29, more bones: every lock of her hair its own chain: the eight fringe locks two joints each,
  // fr0..fr7 (each about its root at the top of her head, then fr#1 halfway down), the six back locks three
  // joints each, bh0..bh5)
  ...Object.fromEntries([0, 1, 2, 3, 4, 5, 6, 7].map((i) => [`fr${i}`, { k: 170 + (i % 4) * 12, z: 0.6, min: -0.07, max: 0.07, chain: 2, lag: 0.35, seg: 0.05, doc: `fringe lock ${i}: two joints, root to tip` }])),
  // (2026-11-29, the player: "back hair moves to much needs to be pinned, if u find anything that moves a lot pin
  // it also": the hair is pinned, stiff, well damped springs and small limits, so it only stirs; the ears, frill,
  // cloth and tail calmer too)
  ...Object.fromEntries([0, 1, 2, 3, 4, 5].map((i) => [`bh${i}`, { k: 120 + (i % 3) * 10, z: 0.65, min: -0.045, max: 0.045, chain: 3, lag: 0.3, seg: 0.035, doc: `back lock ${i}: three joints, crown to curled tip` }])),
});

// ---------- Pose ----------
function jolt(m, a, st, dt) {
  const walk = clamp(a.walkW ?? 0, 0, 1);
  const U = a.tkchanterelleU ?? 0;
  const prev = st.chJU ?? U;
  st.chJU = U;
  let kick = 0;
  if (walk > 0.25 && Math.floor(U * 2) !== Math.floor(prev * 2)) kick += 3 * walk;
  const hurt = a.hurtAgo ?? 9;
  if (hurt < (st.chJH ?? 9) - 0.02) kick += 5;
  st.chJH = hurt;
  st.chJV = (st.chJV ?? 0) + kick;
  return clamp(spring(st, 'chJ', 0, 170, 9.5, dt), -1, 1);
}
// (her casts' poses a cutscene can ask her to act out by name: her entrance, data/scenes.js hollow_chanterelle)
const SCENE_POSES = new Set(['sniff', 'judge', 'tsk', 'tsk3', 'shake', 'tip', 'stamp', 'dust', 'jab']);
function pose(m, a, out) {
  // ---------- Her animation, made fresh (2026-11-29, the player: "pls scrap the whole animation and make it
  // from scratch, need to be smooth a bit bouncy and expressive but not over aniamted"). How it is built:
  //   - Every pose and every moment has its own weight, and each weight rides its own soft spring that swings
  //     a little past and settles once: a pose arrives with a small bounce and leaves gently, and one moment
  //     cross-fades into the next (never a pose swapped under a weight still showing).
  //   - Clear, readable poses for each beat, each with its face; only one idle moment at a time, with quiet
  //     between; while a pose is held, nothing but slow drifts (a breath, a bob); quick motion only where it is
  //     the point (her finger wagging, the trug shaken out).
  //   - Her far (right) arm holds the trug steady before her own side, its elbow at her side; her near arm keeps
  //     a clear bend at full reach (never stretched); her trowel's blade always out ahead.
  // (2026-12-15, the player: "polish the dungeon bosses, art, animations": her legs act now too. Her weight goes from
  // one hip to the other, she taps a boot as she scolds, steps as she sniffs along, bends before a hop and after a
  // stomp, pushes off her back foot as she jabs; her walk's arms go with her steps; and two more moments of her
  // own out of a fight, one more in its last part.)
  // ----------
  const st = (a.mo.rig ??= {});
  const dt = clamp(a.dt ?? 0, 0, 0.05);
  const t = a.t ?? 0;
  const now = a.now ?? t;
  const dead = m.hp <= 0;
  const hurt = (a.hurtAgo ?? 9) < 0.45;
  const q = { face: 'prim', jig: 0, sway: 0 };
  a.ch = q;
  const walk = clamp(a.walkW ?? 0, 0, 1);
  const fighting = !dead && (m.fightTest || (m.aggroUntil ?? 0) > now || now - (m.attackAt ?? -99) < 4 || (a.hurtAgo ?? 9) < 3 || Boolean(m.cast) || Boolean(m.castTest));
  // (a weight on its spring: k its stiffness, z its damping ratio; z under 1 swings a little past and settles)
  const W = (key, goal, k = 46, z = 0.62) => spring(st, `chW_${key}`, goal, k, 2 * Math.sqrt(k) * z, dt);
  const go = (p, k) => {
    if (!p || Math.abs(k) < 0.001) return;
    for (const [ch, v] of Object.entries(p)) out[ch] = (out[ch] ?? 0) + (v - (out[ch] ?? 0)) * k;
  };
  const fw = clamp(W('fight', fighting ? 1 - walk * 0.7 : 0, 22, 0.85), 0, 1.1);
  const calm = clamp((1 - walk) * (dead ? 0 : 1) * (1 - Math.min(1, fw)), 0, 1);
  const breath = Math.sin(t * 1.6);
  let face = null;
  let hands = null;
  let trowelGoal = -0.7;
  let earsBack = 0;
  let tailUp = 0;
  const wag = t * 9;
  // (2026-11-29, more bones: her moves cue her smaller bones on purpose: wrists, forearm twists, cuffs, frill)
  const cue = {};
  const addCue = (k, v, w = 1) => {
    cue[k] = (cue[k] ?? 0) + v * w;
  };
  const FAR = TUNE.FAR;

  // ---------- Out of a fight: prim and upright, her trug before her side, her near hand resting on its rim, her
  // weight easing from one hip to the other. One moment of her own at a time, quiet between:
  //   she picks a chanterelle from her trug and lifts it to her nose, eyes closed, pleased, then puts it back;
  //   a tsk with a wagging finger, a boot tapping along;
  //   she lifts a boot behind her and looks at its sole (no mushroom had better be on it), shakes it and sets it down;
  //   she hums to her finds, swaying, patting the rim ----------
  const lean2 = Math.tanh(2.4 * Math.sin(t * 0.43)) * calm;
  go({ shF: FAR.sh + breath * 1, elF: FAR.el, shN: 6 + breath * 1.2, elN: -22, head: -4 + breath * 0.7 + lean2 * 1.6, chest: -breath * 0.5 - lean2 * 1.2, tilt: -1, neckR: Math.sin(t * 0.37) * 4, x: lean2 * 0.007, pelvis: lean2 * 4.2, waist: -lean2 * 4.6, toeF: Math.max(0, lean2) * 9, toeN: Math.max(0, -lean2) * 9 }, calm);
  const cu = ((t % 21) + 21) % 21;
  const reach = (hold(cu, 0.8, 1.2, 1.4, 1.7) + hold(cu, 4.45, 4.75, 4.95, 5.3)) * calm;
  const sniffEl = hold(cu, 1.5, 2.0, 4.0, 4.6) * calm;
  const sniffSh = hold(cu, 1.75, 2.3, 3.75, 4.3) * calm;
  const sniff = Math.min(sniffEl, sniffSh);
  const rum = reach * (cu < 3 ? 1 : 0.4);
  go({ shN: TUNE.DIP.sh + Math.sin(t * 15) * 3 * rum, elN: TUNE.DIP.el + Math.sin(t * 15 + 1) * 5 * rum, head: 3, tilt: 2.5, chest: 2 }, reach);
  go({ elN: TUNE.SNIFF.el }, sniffEl);
  // (two little sniffs, her head dipping to the cap, then a long pleased breath)
  const nose = Math.max(0, Math.sin((cu - 2.35) * 9)) * hold(cu, 2.35, 2.45, 2.95, 3.05);
  go({ shN: TUNE.SNIFF.sh, head: -9 + nose * 5, tilt: -2, chest: -1 - hold(cu, 3, 3.5, 3.7, 4.1) * 3, shrugN: hold(cu, 3, 3.5, 3.7, 4.1) * 5, shrugF: hold(cu, 3, 3.5, 3.7, 4.1) * 5 }, sniffSh);
  a.chPick = calm > 0.5 && cu > 1.35 && cu < 5.0 ? 1 : 0;
  if (sniff > 0.35) face = 'pleased';
  if (reach + sniffEl > 0.3) hands = { N: 'grip' };
  const tskC = hold(cu, 7.2, 7.6, 9.2, 9.7) * calm;
  const tap = (k, sp = 8.4) => Math.max(0, Math.sin(t * sp)) * k;
  go({ shN: -46, elN: -114 + Math.sin(t * 13) * 5, head: 5, tilt: 2.4, shrugN: 4, pelvis: 5, waist: -5, toeF: 0, toeN: -tap(17), fxN: 0.05 }, tskC);
  if (tskC > 0.4) {
    face = 'tsk';
    hands = { N: 'point', F: 'pinky' };
  }
  const sole = hold(cu, 11.8, 12.4, 14.1, 14.5) * calm;
  const shk = hold(cu, 13.2, 13.35, 13.9, 14.05) * calm;
  go({ fyN: 0.3 + Math.sin(t * 21) * 0.03 * shk, fxN: -0.2, toeN: 46 + Math.sin(t * 21) * 12 * shk, shN: -34 + Math.sin(t * 3) * 3, elN: -66, head: -12, neckR: -7, tilt: -5, waist: -3, pelvis: 4, x: -0.012, toeF: 0, shrugN: 5 }, sole);
  if (sole > 0.35) {
    face = cu > 13.9 ? 'hmph' : cu > 13.1 ? 'disgust' : 'tsk';
    hands = { N: 'fan', F: 'pinky' };
  }
  const hum = hold(cu, 16, 16.8, 19.6, 20.4) * calm;
  const hs = Math.sin((cu - 16) * 2.8);
  go({ tilt: hs * 3.4, pelvis: -hs * 5, waist: hs * 3.6, x: -hs * 0.008, head: hs * 5.5, neckR: hs * 3, lift: (1 - Math.abs(hs)) * 0.006, toeF: Math.max(0, -hs) * 14, toeN: Math.max(0, hs) * 14, shN: 6 + Math.max(0, -hs) * 5, elN: -24 - Math.max(0, hs) * 10 }, hum);
  if (hum > 0.4) face = 'pleased';

  // ---------- Walking: a brisk, tidy bustle: her near arm swinging with the far leg, her trug steady at her side,
  // a small quick bob and her hips going with each step (all of it on her steps' own phase, a[...U]) ----------
  const step2 = (a.tkchanterelleU ?? 0) * TAU;
  const ws = Math.cos(step2 - 0.15);
  const wr = Math.sin(step2 - 0.4);
  go({ shF: FAR.sh - 2, elF: FAR.el, shN: -10 + ws * 21, elN: -38 - Math.max(0, -ws) * 20, head: -2 - wr * 2, neckR: -wr * 1.5, tilt: 3 + wr * 1.5, pelvis: wr * 4.5, waist: -wr * 4, chest: -wr * 1.5, shrugN: 3 }, walk * (dead ? 0 : 1));

  // ---------- Her fight stance: the trowel held up before her like a fan she means to rap you with, chin up,
  // a small springy bob on a slow beat. Every so often one moment of her own, then quiet: a "Hmph!" (chin up
  // and away, eyes shut, one shrug), or the trowel pointed right at you with a single stamp. Her mood follows
  // the fight: cross, then a sniffy tsk, then flustered and shouting. ----------
  const ph = m.mech?.phase ?? 1;
  if (fw > 0.001) {
    // (her knees take each beat and she rocks from foot to foot across two of them; quicker and deeper as her temper
    // goes)
    const bt = phase(st, 'bob', t, (TAU / 1.8) * [1, 1.12, 1.34][clamp(ph, 1, 3) - 1]);
    const bob = Math.sin(bt);
    const rock = Math.sin(bt / 2);
    const temper = [1, 1.25, 1.6][clamp(ph, 1, 3) - 1];
    go({ shN: -64 + bob * 3, elN: -98, shF: FAR.sh, elF: FAR.el, tilt: 2 + bob * 0.3 + rock * 0.45, head: -3 + bob * 1.4 - rock * 1.6, chest: 1, drop: (0.026 - bob * 0.011) * temper, lift: 0, pelvis: rock * 3 * temper, waist: -rock * 2.6 * temper, neckR: Math.sin(t * 0.45) * 3, fxN: 0.07, fxF: -0.07, toeF: Math.max(0, rock) * 8, toeN: ph === 2 ? -tap(12) * Math.max(0, -rock) : 0 }, Math.min(1, fw));
    hands = { N: 'grip', F: 'grip' };
    trowelGoal = -0.55 + bob * 0.08;
    face = ph >= 3 ? (Math.sin(t * 0.7) > 0.2 ? 'shout' : 'fluster') : ph === 2 ? 'tsk' : 'cross';
  }
  const fu = (((t + (m.uid % 3) * 2.3) % 9) + 9) % 9;
  const hmph = clamp(W('hmph', fw > 0.6 && fu > 1.0 && fu < 2.7 ? 1 : 0, 40, 0.6), -0.2, 1.2) * Math.min(1, fw);
  go({ head: 11, neckR: -8, tilt: -1.8, chest: -2, shrugN: 10, shrugF: 3, shN: -40, elN: -126 }, hmph);
  addCue('twistN', -0.22, hmph);
  addCue('wristN', 0.15, hmph);
  if (hmph > 0.45) {
    face = 'hmph';
    hands = { N: 'fist', F: 'pinky' };
  }
  const pointW = clamp(W('point', fw > 0.6 && fu > 5.0 && fu < 6.6 ? 1 : 0, 44, 0.62), -0.2, 1.2) * Math.min(1, fw);
  const stp = fu > 5.1 && fu < 5.7 ? Math.sin(((fu - 5.1) / 0.6) * Math.PI) : 0;
  go({ shN: -84, elN: -52, tilt: 3.4, head: 5, x: 0.005, fyN: stp * 0.22, drop: 0.02 + (fu > 5.68 && fu < 6 ? Math.sin(((fu - 5.68) / 0.32) * Math.PI) * 0.035 : 0), pelvis: -3, waist: 3 }, pointW);
  addCue('wristN', 0.22, pointW);
  addCue('cuffN', stp * 0.35, pointW);
  addCue('frillN', stp * 0.3, pointW);
  if (pointW > 0.45) {
    face = 'cross';
    hands = { N: 'grip', F: 'clutch' };
    trowelGoal = -0.9;
    earsBack = Math.max(earsBack, pointW * 0.7);
  }
  tailUp = Math.max(tailUp, fw * 0.25 + pointW * 0.4);
  // (the last part of the fight: a little tantrum, both boots drumming, her fist shaken)
  const tant = clamp(W('tant', ph >= 3 && fw > 0.6 && fu > 7.2 && fu < 8.5 ? 1 : 0, 50, 0.7), -0.2, 1.1) * Math.min(1, fw);
  if (tant > 0.01) {
    const d = Math.sin(t * 17);
    go({ fyN: Math.max(0, d) * 0.15, fyF: Math.max(0, -d) * 0.15, shN: -92 + d * 5, elN: -104 - d * 8, drop: 0.035, tilt: d * 1.6, head: -d * 2.4, pelvis: d * 3, shrugN: 8, shrugF: 8, toeF: 0, toeN: 0 }, tant);
    if (tant > 0.45) {
      face = 'shout';
      hands = { N: 'grip', F: 'clutch' };
      earsBack = Math.max(earsBack, tant);
    }
    tailUp = Math.max(tailUp, tant * 0.9);
  }

  // ---------- Her basic attack (a.ph: the wind-up, then the blow): the trowel drawn back as she sinks a
  // little and turns away, then a quick jab with a step, her wrist snapping through, settling back ----------
  const ap = a.ph ?? { antic: 0, strike: 0 };
  if (!dead && ap.antic > 0.01) {
    // (her hips go back first, the far knee taking her weight, the near boot's toe coming up)
    go({ shN: 34, elN: -104, tilt: -7, head: -6, x: -0.022, drop: 0.07, turnC: -0.18, turnP: -0.16, pelvis: -5, waist: -3, fxF: -0.14, toeN: -16 * ap.antic, toeF: 0 }, ap.antic);
    addCue('twistN', -0.3, ap.antic);
    addCue('wristN', -0.18, ap.antic);
    face = 'cross';
    trowelGoal = 0.2;
    hands = { N: 'grip', F: 'clutch' };
    earsBack = Math.max(earsBack, ap.antic);
  }
  if (!dead && ap.strike > 0.01) {
    go({ shN: -80, elN: -46, tilt: 9, head: 3, x: 0.045, drop: 0.06, fxN: 0.22, fxF: -0.16, toeF: 30, toeN: 0, pelvis: 5, waist: 3, hwN: -14, turnC: 0.12, turnP: 0.14 }, ap.strike);
    face = 'shout';
    trowelGoal = -1.2;
    hands = { N: 'grip', F: 'clutch' };
    tailUp = Math.max(tailUp, ap.strike);
  }

  // ---------- Her casts (world/chanterelle.js): each its own pose with its own weight on its spring, so one
  // cast never swaps under another still fading. Each: an anticipation, the beat, a settle. ----------
  let castWant = null;
  let ccu = 0;
  if (!dead && m.cast && m.castPose) {
    castWant = m.castPose;
    ccu = clamp((now - m.cast.t0) / Math.max(0.2, m.cast.dur), 0, 1);
  } else if (!dead && m.phaseAt != null && now - m.phaseAt < 1.6) {
    castWant = ph >= 3 ? 'stamp' : 'dust';
    ccu = (now - m.phaseAt) / 1.6;
  } else if (!dead && m.castTest) {
    castWant = m.castTest;
    ccu = ((now * 0.3) % 1 + 1) % 1;
  } else if (!dead && m.cine?.act && SCENE_POSES.has(m.cine.act.move) && now >= m.cine.act.at && now < m.cine.act.at + m.cine.act.dur) {
    // (a cutscene's own moment (data/scenes.js { act, move }): the pose, props and face of the cast it's
    // named after, played over the scene step's length)
    castWant = m.cine.act.move;
    ccu = (now - m.cine.act.at) / Math.max(0.2, m.cine.act.dur);
  }
  if (castWant) {
    st.chCast = castWant;
    (st.chCastU ??= {})[castWant] = ccu;
  }
  let trowelAway = 0;
  let castLate = 0;
  a.chShake = 0;
  const CASTS = ['jab', 'tsk', 'tsk3', 'shake', 'sniff', 'judge', 'tip', 'stamp', 'dust'];
  for (const name of CASTS) {
    const w = W(`c_${name}`, castWant === name ? 1 : 0, 36, 0.66);
    if (Math.abs(w) < 0.002) continue;
    const u = castWant === name ? ccu : 1;
    const early = e2(u / 0.22);
    const late = e2((u - 0.72) / 0.2);
    const pulse = (c, wd) => Math.max(0, 1 - Math.abs(u - c) / wd);
    const sm = (x) => x * x * (3 - 2 * x);
    let P = null;
    if (name === 'jab') {
      // Trowel Jab (her heavy blow on the tank): she plants her feet, draws the trowel right back and sights
      // along it; on the last beat she lunges
      P = { shN: 30 - late * 112, elN: -112 + late * 64, tilt: -8 + late * 17, head: -6 + late * 8, x: -0.024 + late * 0.07, drop: 0.08 - late * 0.01, fxF: -0.15, fxN: 0.24 * late, toeF: 32 * late, toeN: -14 * early * (1 - late), pelvis: -5 + late * 10, waist: -3 + late * 6, turnC: -0.2 + late * 0.32, turnP: -0.15 + late * 0.28, hwN: -10 * late };
      // (two small waggles of it as she takes aim)
      trowelGoal = mix(trowelGoal, late > 0.3 ? -1.2 : -0.45 + Math.sin(u * 44) * 0.16 * sm(pulse(0.42, 0.2)), w);
      addCue('twistN', 0.15 - late * 0.45, w);
      addCue('wristN', 0.15 - late * 0.3, w);
    } else if (name === 'tsk') {
      // Tsk, Tsk!: hip cocked, chin up, her finger wagging, a slow shake of her head
      P = { shN: -60, elN: -126 + Math.sin(t * 13) * 7, head: 6, neckR: Math.sin(t * 3) * 4, tilt: 3, chest: 2, shrugN: 6, shrugF: 8, pelvis: 7, waist: -6, turnP: 0.2, x: 0.006, fxN: 0.08, toeN: -tap(20, 13), toeF: 0 };
      addCue('wristN', Math.sin(t * 13) * 0.24, w);
      addCue('twistN', 0.2, w);
    } else if (name === 'tsk3') {
      // Tsk, Tsk, TSK!: a lean-in and a jab of the finger on each beat, the last with a stamp of her far boot
      const b = sm(pulse(0.6, 0.09)) + sm(pulse(0.8, 0.09));
      const l = sm(pulse(0.98, 0.1));
      P = { shN: -62 - b * 18 - l * 24, elN: -128 + (b + l) * 48, head: 7 - (b + l) * 5, tilt: 3 + b * 5 + l * 8, chest: 2, fyF: 0.3 * sm(pulse(0.9, 0.08)), fxN: 0.08, drop: 0.03 * b + 0.09 * l, x: b * 0.012 + l * 0.022, pelvis: 4 - (b + l) * 5, waist: -3 + (b + l) * 4, neckR: Math.sin(t * 3) * 3 };
      addCue('wristN', (b + l) * 0.28, w);
      addCue('cuffF', l * 0.4, w);
      addCue('frillF', l * 0.4, w);
    } else if (name === 'shake') {
      // Spore Shake: the trug lifted at her side and shaken out, two little hops, her near fist on her hip
      const sh = early * (1 - late * 0.6);
      P = { shF: -8 + Math.sin(t * 19) * 4 * sh, elF: -138 + Math.sin(t * 19 + 1.2) * 5 * sh, shN: 22, elN: -66, tilt: -2, head: -4 + Math.sin(t * 9.5) * 1.5 * sh, chest: -2, pelvis: Math.sin(t * 9.5) * 4 * sh, waist: -Math.sin(t * 9.5) * 5 * sh, turnP: -0.12, hop: (sm(pulse(0.35, 0.09)) + sm(pulse(0.6, 0.09))) * 0.055, drop: (sm(pulse(0.23, 0.07)) + sm(pulse(0.475, 0.06)) + sm(pulse(0.72, 0.08))) * 0.09, toeN: (sm(pulse(0.35, 0.09)) + sm(pulse(0.6, 0.09))) * 24, toeF: (sm(pulse(0.35, 0.09)) + sm(pulse(0.6, 0.09))) * 18 };
      a.chShake = Math.max(a.chShake, w * sh);
      addCue('twistF', 0.3 * sh, w);
      addCue('wristF', Math.sin(t * 19) * 0.16 * sh, w);
      addCue('puffF', Math.sin(t * 19 + 0.6) * 0.35 * sh, w);
      addCue('frillN', Math.sin(t * 9.5) * 0.25 * sh, w);
      addCue('frillF', Math.sin(t * 9.5 + 1) * 0.25 * sh, w);
    } else if (name === 'sniff') {
      // Truffle Hunt: bent over, nose down, sniffing along; then up she pops with a little skip: aha!
      addCue('wristN', 0.28 * late, w);
      addCue('twistN', -0.15 * late, w);
      P = { drop: 0.16 * (1 - late), tilt: 20 * (1 - late) - late * 3, head: -14 * (1 - late) + Math.sin(t * 8) * 1.5 * (1 - late) + late * 6, chest: 6 * (1 - late), neckR: Math.sin(t * 1.6) * 5 * (1 - late), shN: -18 * (1 - late) - late * 82, elN: -44 * (1 - late) - late * 50, shF: FAR.sh + 4, elF: FAR.el + 4, x: (0.012 + Math.sin(t * 1.6) * 0.008) * (1 - late), pelvis: Math.sin(t * 7) * 4 * (1 - late), fyN: Math.max(0, Math.sin(t * 7)) * 0.09 * (1 - late), fyF: Math.max(0, -Math.sin(t * 7)) * 0.09 * (1 - late), hop: sm(pulse(0.86, 0.09)) * 0.07, toeN: sm(pulse(0.86, 0.09)) * 26, toeF: sm(pulse(0.86, 0.09)) * 18 };
      P.drop += (sm(pulse(0.755, 0.05)) + sm(pulse(0.97, 0.05))) * 0.05;
    } else if (name === 'judge') {
      // Good Mushroom, Bad Mushroom: she presents the two with her open hand; then recoils from the toadstool,
      // leaning away, nose up, her finger thrust at it
      addCue('wristN', 0.2 - late * 0.45, w);
      addCue('twistN', -0.32 * late, w);
      // (weighing them up first, her head going from one to the other)
      const wg = Math.sin(u * 19) * early * (1 - late);
      P = { shN: -40 - late * 46 + wg * 5, elN: -56 + late * 6 - wg * 5, turnC: 0.15 - late * 0.2, reachF: -2.8 * late, tilt: -late * 8 + wg * 1.5, head: 2 + late * 8 + wg * 6, neckR: -late * 10 + wg * 5, chest: -late * 2, x: -late * 0.026 + wg * 0.004, pelvis: wg * 4 + late * 5, waist: -wg * 3 - late * 3, fxF: -0.2 * late, fyF: sm(pulse(0.78, 0.07)) * 0.16, toeN: -12 * late, drop: 0.03 * late };
    } else if (name === 'tip') {
      // Basket Tip: up on her toes, the trug lifted at her side, her near hand raised to send it over; then
      // her wrist turns it out
      addCue('twistF', -0.36 * late, w);
      addCue('wristF', -0.18 * late, w);
      P = { shF: -12 + late * 6, elF: -142 + late * 6, hwF: -20 * late, shN: -118 + late * 24, elN: -52, head: -8 + late * 9, tilt: -5 + late * 9, chest: -2 + late * 3, toeN: 24 * early * (1 - late), toeF: 24 * early * (1 - late), lift: 0.016 * early * (1 - late), x: Math.sin(t * 8) * 0.004 * (1 - late) + late * 0.01, pelvis: Math.sin(t * 8) * 2.4 * (1 - late) + late * 3, drop: sm(pulse(0.88, 0.1)) * 0.07 };
    } else if (name === 'stamp') {
      // Bumper Crop: her knee drawn up, fist raised, a lean back; then the stomp, a dip through her
      addCue('cuffN', 0.32 * (1 - late) - 0.3 * late, w);
      addCue('frillN', 0.35 * late, w);
      addCue('frillF', 0.3 * late, w);
      // (a moment's teeter on the one leg; then down, and up and down once more as it runs through her)
      const tee = Math.sin(t * 9) * early * (1 - late);
      P = { fyN: 0.38 * early * (1 - late), fxN: 0.06 * (1 - late), toeN: 14 * (1 - late), tilt: (-5 + tee * 1.8) * (1 - late) + late * 9, head: (-3 - tee * 2.5) * (1 - late) + late * 8, shN: -136 + late * 96, elN: -60 - late * 50, x: (-0.012 + tee * 0.004) * (1 - late), pelvis: -5 * (1 - late) + late * 2, waist: tee * 2, drop: late * 0.05 + sm(pulse(0.84, 0.07)) * 0.1 + sm(pulse(0.97, 0.06)) * 0.05, chest: -2 + late * 5, shrugN: sm(pulse(0.86, 0.08)) * 8, shrugF: sm(pulse(0.86, 0.08)) * 8 };
    } else if (name === 'dust') {
      // between phases: a brisk brush of her gloves down her bib, then a "hmph" chin-up
      addCue('wristN', Math.sin(t * 9) * 0.22 * (1 - late), w);
      addCue('twistN', Math.sin(t * 9 + 1) * 0.18 * (1 - late), w);
      P = { shN: -22 + Math.sin(t * 9) * 8 * (1 - late), elN: -100 + Math.sin(t * 9 + 1) * 10 * (1 - late), head: -5 + late * 14, neckR: -late * 6, tilt: -2 - late * 3, shrugN: late * 7, shrugF: late * 7, pelvis: Math.sin(t * 9) * 3 * (1 - late) + late * 5, waist: -Math.sin(t * 9) * 2.4 * (1 - late) - late * 4, toeN: late * -14 };
    }
    go(P, clamp(w, -0.25, 1.25));
    if (w > 0.4) {
      const swapped = m.mech?.judge?.swapAt != null && u > m.mech.judge.swapAt;
      face = {
        jab: late > 0.3 ? 'shout' : 'cross', tsk: 'tsk', tsk3: late > 0.3 ? 'shout' : 'tsk', shake: 'smug', sniff: late > 0.2 ? 'aha' : 'sniffing',
        judge: u < 0.4 ? 'prim' : swapped && u < m.mech.judge.swapAt + 0.1 ? 'smug' : 'disgust', tip: late > 0.2 ? 'smug' : 'shout', stamp: 'shout', dust: late > 0.3 ? 'hmph' : 'tsk',
      }[name];
      hands = { jab: { N: 'grip', F: 'clutch' }, tsk: { N: 'point', F: 'pinky' }, tsk3: { N: 'point', F: 'pinky' }, shake: { N: 'hip', F: 'clutch' }, sniff: { N: late > 0.1 ? 'point' : 'relaxed', F: 'grip' }, judge: { N: u < 0.5 ? 'open' : 'point', F: 'pinky' }, tip: { N: 'open', F: late > 0.2 ? 'loose' : 'clutch' }, stamp: { N: 'fist', F: 'clutch' }, dust: { N: 'open', F: 'pinky' } }[name];
      earsBack = Math.max(earsBack, { jab: 0.8, tsk: 0.2, tsk3: 0.5, stamp: 0.9, judge: 0.6 * late }[name] ?? 0);
      tailUp = Math.max(tailUp, { jab: 0.6, shake: 0.6, sniff: 0.9, stamp: 0.8, tsk3: 0.5 }[name] ?? 0);
    }
    if (name !== 'jab' && name !== 'stamp') trowelAway = Math.max(trowelAway, clamp(w, 0, 1));
    castLate = Math.max(castLate, late * clamp(w, 0, 1));
  }

  // ---------- Her face, hands and the rest ----------
  if (dead) face = 'dizzy';
  else if (hurt) face = 'hurt';
  const cine = m.cine?.mood;
  if (!dead && !hurt && cine) face = { happy: 'pleased', sad: 'fluster', angry: 'cross', surprised: 'gasp' }[cine] ?? face;
  if (face) q.face = face;
  if (a.mo) a.mo.faceOut = q.face;
  if (m.faceTest && FACES.includes(m.faceTest)) q.face = m.faceTest;
  if (m.sayMouth) q.mouth = m.sayMouth;
  // (her face on its bones, eased toward the face she's making: head.js faceBones)
  faceBones(st, q, t, dt);
  if (a.mo) a.mo.faceBonesOut = q.bones;
  handRig(m, a, st, dt, walk, dead, hands, wag);
  q.jig = jolt(m, a, st, dt);
  const lean = breath * 0.25 + walk * ws * 1.3 + (out.x ?? 0) * 20 + (out.tilt ?? 0) * 0.1;
  const jig = q.jig;
  const step = walk * ws;
  // Her ears and tail act with her: ears pricked in a fight, pinned back as she winds up or stamps, folded
  // when she's pleased, an ear flicking now and then; her tail lifting when she's riled. Her hair and bow get
  // a light toss on a blow and on a cast's big moment.
  const prick = fw * 0.12 + tskC * 0.15 - sniff * 0.2 - hmph * 0.1;
  const flick = Math.floor((t + (m.uid % 7)) / 5.1);
  if (st.chFl !== flick && !dead) CH_PARTS.kick(st, flick % 2 ? 'earL' : 'earR', flick % 2 ? -2 : 2);
  st.chFl = flick;
  const beat = (ap.strike ?? 0) > 0.35 || castLate > 0.35 || pointW > 0.6;
  if (beat && !st.chBeat && !dead) {
    for (let i = 0; i < 8; i++) {
      CH_PARTS.kick(st, `fr${i}`, (i % 2 ? -1 : 1) * 0.3);
      CH_PARTS.kick(st, `fr${i}#1`, (i % 2 ? 1 : -1) * 0.3);
    }
    for (let i = 0; i < 6; i++) {
      CH_PARTS.kick(st, `bh${i}`, (i < 3 ? -1 : 1) * 0.22);
      CH_PARTS.kick(st, `bh${i}#1`, (i < 3 ? 1 : -1) * 0.18);
      CH_PARTS.kick(st, `bh${i}#2`, (i < 3 ? -1 : 1) * 0.18);
    }
    for (const n of ['sideL', 'sideR']) CH_PARTS.kick(st, `${n}#2`, n === 'sideL' ? 0.4 : -0.4);
  }
  if (beat && !st.chBeat && !dead) for (const [n, v] of [['puffN', 3], ['puffF', 2.4], ['frillN', 1], ['frillF', 0.9], ['cuffN', 1.6], ['cuffF', 1.6], ['pouchFlap', 3], ['bowLoopL', -3], ['bowLoopR', 3], ['bowTailL', 3], ['bowTailR', 2.6], ['bowLoopL', -2], ['bowLoopR', 2], ['pouchFlap', 3], ['trugLoad', 6], ['sideL', 0.45], ['sideR', -0.45], ['backHair', -0.4], ['fringe', -0.45], ['bow', -2.4], ['earL', -1.4], ['earR', 1.4], ['trug', 1.6], ['cloth', -0.9], ['fr1', -0.25], ['fr2', -0.2], ['fr5', 0.25], ['fr6', 0.2], ['bh0', -0.18], ['bh1', -0.15], ['bh3', 0.18], ['bh4', 0.15]]) CH_PARTS.kick(st, n, v);
  st.chBeat = beat;
  const goal = {
    earL: (-(prick + jig * 0.2) + step * 0.04 + earsBack * 0.35) * 0.6,
    earR: (prick + jig * 0.2 + step * 0.04 - earsBack * 0.35) * 0.6,
    sideL: (-lean * 0.02 + jig * 0.05 + step * 0.03 - (out.neckR ?? 0) * 0.01) * 0.4,
    sideR: (-lean * 0.02 - jig * 0.05 + step * 0.03 - (out.neckR ?? 0) * 0.01) * 0.4,
    fringe: (-lean * 0.01 - (out.head ?? 0) * 0.007) * 0.5,
    backHair: (lean * 0.02 + step * 0.03 + (out.tilt ?? 0) * 0.004) * 0.35,
    ...Object.fromEntries([0, 1, 2, 3, 4, 5, 6, 7].flatMap((i) => {
      const sd = i < 4 ? 1 : -1;
      const g = (-lean * 0.012 - (out.head ?? 0) * 0.008 + (out.neckR ?? 0) * 0.008 * sd + jig * 0.04) * 0.35;
      return [[`fr${i}`, g + Math.sin(t * 1.3 + i * 0.9) * 0.01], [`fr${i}#1`, g * 0.6 + Math.sin(t * 1.7 + i * 1.3) * 0.014]];
    })),
    ...Object.fromEntries([0, 1, 2, 3, 4, 5].flatMap((i) => {
      const sd = i < 3 ? -1 : 1;
      const g = (lean * 0.02 * sd + step * 0.04 + jig * 0.05 - (out.neckR ?? 0) * 0.006 + (out.tilt ?? 0) * 0.003) * 0.25;
      return [[`bh${i}`, g + Math.sin(t * 1.1 + i) * 0.008], [`bh${i}#1`, g * 0.6 + Math.sin(t * 1.3 - 0.8 + i) * 0.01], [`bh${i}#2`, g * 0.4 + Math.sin(t * 1.3 - 1.6 + i) * 0.01]];
    })),
    'sideL#1': Math.sin(t * 1.4) * 0.012 - lean * 0.004,
    'sideL#2': Math.sin(t * 1.4 - 0.8) * 0.016 - lean * 0.004,
    'sideR#1': Math.sin(t * 1.4 + 1) * 0.012 - lean * 0.004,
    'sideR#2': Math.sin(t * 1.4 + 0.2) * 0.016 - lean * 0.004,
    bow: lean * 0.06 + step * 0.14,
    bowLoopL: -lean * 0.06 + jig * 0.25 - step * 0.08 + Math.sin(t * 1.5) * 0.04,
    bowLoopR: lean * 0.06 - jig * 0.25 + step * 0.08 + Math.sin(t * 1.5 + 1.4) * 0.04,
    bowTailL: lean * 0.08 + step * 0.16 + jig * 0.1,
    bowTailR: lean * 0.08 + step * 0.16 - jig * 0.1,
    pouchFlap: Math.max(0, jig) * 0.8 + Math.abs(step) * 0.2,
    trugLoad: jig * 0.6 + Math.abs(step) * 0.3 + (a.chShake ?? 0) * Math.sin(t * 19 + 0.8) * 0.9 - (out.hop ?? 0) * 9,
    // (her clothes and forearms: the puffs swell with a jolt and her breath; the frill flutters in a wave along
    // itself as she steps; the boot cuffs flex with her feet; the straps slide with her shoulders; the bib
    // breathes; her forearms twist as her elbows bend and as she strikes)
    puffN: jig * 0.4 + breath * 0.05 + (cue.puffN ?? 0),
    puffF: jig * 0.35 + breath * 0.05 + (cue.puffF ?? 0),
    frillN: step * 0.4 + jig * 0.25 + (cue.frillN ?? 0),
    frillF: step * 0.35 - jig * 0.2 + (cue.frillF ?? 0),
    ...Object.fromEntries([1, 2, 3, 4].flatMap((i) => [[`frillN#${i}`, Math.sin(t * 2.6 - i * 0.9) * 0.03], [`frillF#${i}`, Math.sin(t * 2.4 - i * 0.9 + 1) * 0.03]])),
    cuffN: step * 0.25 + (out.fyN ?? 0) * 0.5 + (cue.cuffN ?? 0),
    cuffF: -step * 0.25 + (out.fyF ?? 0) * 0.5 + (cue.cuffF ?? 0),
    strapN: (out.shrugN ?? 0) * 0.05,
    strapF: (out.shrugF ?? 0) * 0.05,
    bib: breath * 0.35,
    twistN: ((out.elN ?? -90) + 90) * -0.004 + (ap.strike ?? 0) * 0.35 + (cue.twistN ?? 0),
    twistF: ((out.elF ?? -90) + 90) * -0.002 + (cue.twistF ?? 0),
    wristN: (out.hwN ?? 0) * 0.006 + (cue.wristN ?? 0),
    wristF: cue.wristF ?? 0,
    tail: lean * 0.06 + Math.sin(t * 1.9) * (0.08 + tailUp * 0.06) - tailUp * 0.28 + step * 0.14,
    // (along her tail a slow wave travels from root to tip, and it curls up when she's riled)
    ...Object.fromEntries([1, 2, 3, 4].map((i) => [`tail#${i}`, Math.sin(t * 1.9 - i * 0.75) * 0.05 - tailUp * 0.07 + step * 0.03])),
    trug: -(out.elN ?? 0) * 0.002 + lean * 0.03 + (a.chShake ?? 0) * Math.sin(t * 19) * 0.14 + hum * hs * 0.12 + walk * wr * 0.06,
    trowel: trowelGoal,
    spores: 1 + sniff * 0.8 + fw * 0.4 + (a.chShake ?? 0) * 2.5,
    pouch: -lean * 0.08 - step * 0.35 + jig * 0.25,
    trowelOut: clamp(Math.min(1, fw) * 1.4 * (1 - trowelAway) + (ap.antic ?? 0) + (ap.strike ?? 0), 0, 1),
    mush: a.chPick ?? 0,
    cloth: -lean * 0.06 - step * 0.3 - jig * 0.2,
  };
  a.parts = CH_PARTS.step(m, a, st, goal, dt);
  if (a.mo) a.mo.partsOut = a.parts;
  q.sway = spring(st, 'chSw', -lean * 0.04, 34, 6, dt);
}

const KIT = {};
const DRESS = {
  id: 'chanterelle',
  skin: { lt: L.skin[0], base: L.skin[1], sh: L.skin[2], deep: L.skin[3], ink: INK, guides: false, out: LW },
  liveHead: true,
  noMoves: true,
  under: {
    // (behind her whole body: her tail and the hair behind her head)
    armF: (ctx, a, mode, S, D) => {
      sporesBehind(ctx, a, mode, D);
      brush(ctx, a, mode, ptOf(a, D, 'torso', [71.2, 100]));
      head(ctx, a, mode, D, 'back');
    },
  },
  over: {
    footFskin: (ctx, a, mode) => legs(ctx, a, mode, KIT, 'F'),
    footNskin: (ctx, a, mode) => legs(ctx, a, mode, KIT, 'N'),
    torsoSkin: (ctx, a, mode, S, D) => {
      bodice(ctx, a, mode, S, D);
      shorts(ctx, a, mode, KIT);
      collar(ctx, a, mode, D);
      pouch(ctx, a, mode, ptOf(a, D, 'torso', [73.4, 89.4]), ptOf(a, D, 'torso', [72.8, 96.4]));
    },
    armN: (ctx, a, mode, S, D) => {
      arm(ctx, a, mode, D, 'N');
      sleeve(ctx, a, mode, D, 'N');
    },
    // (her far hand is drawn in front of her body, holding the trug: farArmFront)
    handFskin: () => {},
    handNskin: (ctx, a, mode, S, D) => {
      heldMush(ctx, a, mode);
      trowel(ctx, a, mode);
      glove(ctx, a, mode, 'N');
      spores(ctx, a, mode);
    },
    neckSkin: (ctx, a, mode, S, D) => {
      neckShade(ctx, a, mode);
      throat(ctx, a, mode);
      farArmFront(ctx, a, mode, D);
    },
    head: (ctx, a, mode, S, D) => head(ctx, a, mode, D, 'front'),
  },
  pose,
};
const R = dressRig('maiden', DRESS);
// (the rig's kit for limbs.js: its skin, and the hips' frame to lay the dungarees' one light in)
KIT.skin = R.D.skin;
KIT.hips = (ctx, a) => enter(ctx, a, R.D, 'torso');
// (the shortened legs' drop, in the rig's drawn units)
const DROP = DROP_BODY * R.D.SC;
const rig = R.rig;
const draw0 = rig.draw;
rig.draw = (ctx, m, a) => {
  ctx.save();
  ctx.scale(BIGK, BIGK);
  ctx.translate(0, DROP);
  a.gaitScale = BIGK;
  draw0(ctx, m, a);
  swingFx(ctx, m, a);
  ctx.restore();
};
rig.w = Math.round(rig.w * BIGK * 1.3);
rig.h = Math.round(rig.h * BIGK * 1.3);
export const CHANTERELLE_ART = { pad: 16, walk: 8, idle: 8, attack: 5, stride: R.stride * BIGK, atkMs: [120, 420, 220, 260], draw: R.still, rig, noHop: true };
export const CHANTERELLE_SIZE = { w: Math.round(R.w * BIGK * 1.08), h: Math.round((R.h - DROP) * BIGK), speed: Math.round(R.speed * BIGK) };
