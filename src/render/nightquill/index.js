// Warden Nightquill, final art (2026-11-29; drawn from scratch after the concept, built the way Lady
// Chanterelle was, to the Manor bosses' finish). The owl who kept the canopy watch in Rootwood Hollow when the
// others left: sleepy, dutiful, startled awake by every visitor. On her own dressed copy of the blank bases'
// rig (rig.js) on the winged build (body.js), her own folded owl wings on its wing bones; her head painted in
// head.js. Her outfit:
//   A dark chocolate double-breasted watch coat to the hips, gold piping, its hem cut in soft feather scallops
//   of rounded feather tips; on its front a cream breast panel marked with soft owl chevrons; a leather belt
//   with a brass crescent-moon buckle. Long midnight sleeves with cream feather cuffs; brown leather gloves,
//   every finger rigged. Over her shoulders a capelet of umber feathers in three rows, the tips pale. Dark
//   tights, tan boots with fluffy cream tops.
//   Wings: an owl's, folded down her back, barred umber and cream, their flight feathers' tips rounded; they
//   breathe at rest, lift with her steps, open on a wind-up.
//   A short fan of tail feathers peeking under the tunic behind.
//   Her crook staff in her near hand, its lantern hanging from the hook, swinging, glowing warm.
import { dressRig } from './rig.js';
import { heldMark } from '../bossart/held.js';
import { makeParts, aboutPivot, bendDraw } from '../bossart/parts.js';
import { drawHeadBack, drawHeadFront, G as HG, FACES, faceBones } from './head.js';

const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const mix = (a, b, u) => a + (b - a) * u;
const e2 = (u) => {
  const v = clamp(u, 0, 1);
  return v * v * (3 - 2 * v);
};
const hold = (x, a0, a1, b0, b1) => (x <= a0 || x >= b1 ? 0 : x < a1 ? e2((x - a0) / (a1 - a0)) : x <= b0 ? 1 : e2((b1 - x) / (b1 - b0)));
const ell = (ctx, x, y, rx, ry, r = 0) => {
  ctx.beginPath();
  ctx.ellipse(x, y, Math.max(0.01, rx), Math.max(0.01, ry), r, 0, TAU);
};
function smooth(ctx, pts) {
  ctx.beginPath();
  const n = pts.length;
  const mid = (i) => [(pts[i % n][0] + pts[(i + 1) % n][0]) / 2, (pts[i % n][1] + pts[(i + 1) % n][1]) / 2];
  ctx.moveTo(...mid(0));
  for (let i = 1; i <= n; i++) ctx.quadraticCurveTo(...pts[i % n], ...mid(i));
  ctx.closePath();
}
const rgbaOf = (hex, al) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${al})`;
};
const flashed = (a, c) => {
  const f = clamp((a.flash ?? 0) * 6, 0, 0.85);
  if (f <= 0.01 || c[0] !== '#') return c;
  const n = parseInt(c.slice(1), 16);
  const m = (v) => Math.round(v + (255 - v) * f);
  return `rgb(${m((n >> 16) & 255)},${m((n >> 8) & 255)},${m(n & 255)})`;
};
function glow(ctx, x, y, r, col, al) {
  if (al <= 0.01 || r <= 0) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, rgbaOf(col, al));
  g.addColorStop(1, rgbaOf(col, 0));
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}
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

const L = {
  ink: '#5e4a58',
  skin: ['#fffaf6', '#fbebe2', '#efccc2', '#d8a89e'],
  // (2026-11-29, the player: blue or purple "doesn't fit": a dark warm chocolate now, darker than her hood)
  tunic: ['#7a4e3a', '#5a3628', '#42261c', '#2c1812'],
  cream: ['#fffcf4', '#f6ecd8', '#e6d4b4', '#c8b08c'],
  tawny: ['#ecd0a8', '#c49a70', '#94704e', '#664830'],
  feather: ['#ecd6b6', '#a8825e', '#7c5a40', '#5e422e', '#3a2618'],
  leather: ['#c8946a', '#9a6a44', '#6e462a', '#46281a'],
  brass: ['#fff2b8', '#f0c860', '#c8962c', '#8a5e18'],
  tights: ['#4a4c66', '#30324a', '#202236'],
  wood: ['#c89a68', '#9a6c40', '#6a4424', '#3e2614'],
  lamp: ['#fffbe0', '#ffe48a', '#ffb648', '#e88a2a'],
};
const INK = L.ink;
const BIGK = 1.84;
const LW = 2 / BIGK;
// (her legs 10 longer than the base's in body.js, the ankle lowered: the rig drawn LIFT higher so her feet stay
// on the ground)
const LIFT_BODY = 10 / Math.max(240 / 160, 206 / 148);
const paint = (ctx, a, mode, col, ink = INK, w = LW) => {
  if (mode === 'line') {
    ctx.lineWidth = w;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.strokeStyle = ink;
    ctx.stroke();
  } else {
    ctx.fillStyle = typeof col === 'string' ? flashed(a, col) : col;
    ctx.fill();
  }
};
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
// (2026-11-29: lowered with the hood gone, the player: "now the head is floating"; her chin sits just over
// the cravat's knot, the bob's ends on her shoulders)
const HCY = 50.6;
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
  const q = a.nq ?? {};
  const flash = Math.min(0.85, Math.max(0, (a.flash ?? 0) * 6));
  if (part === 'back') drawHeadBack(ctx, a, mode, q, flash);
  else drawHeadFront(ctx, a, mode, q, flash);
  ctx.restore();
}

// ---------- The tunic's skirt: to the knee in soft gores, each hem point led by the nearer leg and lagging
// on its own spring; its hem cut in soft feather scallops over a cream underlayer of rounded feather tips ----------
const GORES = 8;
function skirtGeo(a, D) {
  const st = a.mo?.rig ?? {};
  const wl = ptOf(a, D, 'torso', [71.4, 86.8]);
  const wr = ptOf(a, D, 'torso', [90, 86.8]);
  const kf = ptOf(a, D, 'shinF', D.J.kneeF);
  const kn = ptOf(a, D, 'shinN', D.J.kneeN);
  // (2026-11-29, the player: "not everyone should be wearing a dress": no skirt now, a short coat hem
  // flaring over her hips, a third of the way to the knee, her puffed owl breeches below it)
  const top0 = (wl[1] + wr[1]) / 2;
  const hemY = mix(top0, Math.max(kf[1], kn[1]), 0.15);
  const cx = mix((kf[0] + kn[0]) / 2, (wl[0] + wr[0]) / 2, 0.5);
  const hw = 9.6 + Math.abs(kf[0] - kn[0]) * 0.1 + (a.nqBell ?? 0) * 0.4;
  const waist = [];
  const hem = [];
  for (let i = 0; i <= GORES; i++) {
    const u = i / GORES;
    waist.push([mix(wl[0], wr[0], u), mix(wl[1], wr[1], u) + Math.sin(u * Math.PI) * 0.8]);
    const lead = u < 0.5 ? kf[0] - cx : kn[0] - cx;
    const sw = st[`nqG${i}`] ?? 0;
    hem.push([cx + (u - 0.5) * 2 * hw + lead * 0.12 * Math.sin(u * Math.PI) + sw * 0.5, hemY + Math.sin(u * Math.PI) * 0.8]);
  }
  return { waist, hem, hemY, cx, hw, top: (wl[1] + wr[1]) / 2 };
}
function sideEdge(ctx, w, h, sd) {
  ctx.bezierCurveTo(w[0] + sd * 3.2, mix(w[1], h[1], 0.22), h[0] - sd * 1, mix(w[1], h[1], 0.6), h[0], h[1]);
}
// a feather scallop between two hem points: a rounded tip hanging between them
function hemEdge(ctx, p0, p1, dip = 2.2) {
  ctx.quadraticCurveTo((p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2 + dip, p1[0], p1[1]);
}
function gorePath(ctx, g, i) {
  const a0 = g.waist[i];
  const a1 = g.waist[i + 1];
  const b0 = g.hem[i];
  const b1 = g.hem[i + 1];
  ctx.beginPath();
  ctx.moveTo(...a0);
  ctx.quadraticCurveTo(mix(a0[0], b0[0], 0.5) + (i === 0 ? -3.2 : 0), mix(a0[1], b0[1], 0.5), b0[0], b0[1]);
  hemEdge(ctx, b0, b1);
  ctx.quadraticCurveTo(mix(a1[0], b1[0], 0.5) + (i === GORES - 1 ? 3.2 : 0), mix(a1[1], b1[1], 0.5), a1[0], a1[1]);
  ctx.closePath();
}
function skirtPath(ctx, g, drop = 0) {
  const H = g.hem.map(([x, y]) => [x, y + drop]);
  ctx.beginPath();
  ctx.moveTo(...g.waist[0]);
  sideEdge(ctx, g.waist[0], H[0], -1);
  for (let i = 0; i < GORES; i++) hemEdge(ctx, H[i], H[i + 1]);
  const w = g.waist[GORES];
  ctx.bezierCurveTo(H[GORES][0] - 1, mix(w[1], H[GORES][1], 0.6), w[0] + 3.2, mix(w[1], H[GORES][1], 0.22), ...w);
  for (let i = GORES - 1; i > 0; i--) ctx.lineTo(...g.waist[i]);
  ctx.closePath();
}
function fillGore(ctx, a, g, i, cols) {
  gorePath(ctx, g, i);
  const x0 = (g.waist[i][0] + g.hem[i][0]) / 2;
  const x1 = (g.waist[i + 1][0] + g.hem[i + 1][0]) / 2;
  const side = (i + 0.5) / GORES;
  const lit = 1 - Math.abs(side - 0.62) * 1.6;
  const gr = ctx.createLinearGradient(x0, 0, x1, 0);
  gr.addColorStop(0, flashed(a, cols[3]));
  gr.addColorStop(0.45, flashed(a, lit > 0.5 ? cols[0] : cols[1]));
  gr.addColorStop(0.62, flashed(a, cols[1]));
  gr.addColorStop(1, flashed(a, cols[2]));
  ctx.fillStyle = gr;
  ctx.fill();
  const c0 = [mix(g.waist[i][0], g.waist[i + 1][0], 0.45), mix(g.waist[i][1], g.waist[i + 1][1], 0.45) + 3];
  const c1 = [mix(g.hem[i][0], g.hem[i + 1][0], 0.45), g.hemY - 2];
  const sg = ctx.createLinearGradient(0, c0[1], 0, c1[1]);
  sg.addColorStop(0, rgbaOf('#f0c8a8', 0.4 * Math.max(0.2, lit)));
  sg.addColorStop(1, rgbaOf('#f0c8a8', 0.05));
  line(ctx, [c0, [mix(c0[0], c1[0], 0.5) + 0.3, mix(c0[1], c1[1], 0.5)], c1], sg, 0.8);
}
function skirt(ctx, a, mode, D) {
  const g = skirtGeo(a, D);
  // the cream underlayer: a row of rounded feather tips showing under the scallops
  const under = () => {
    const H = g.hem.map(([x, y]) => [x, y + 2.4]);
    ctx.beginPath();
    ctx.moveTo(g.hem[0][0] + 0.6, g.hem[0][1] - 2);
    ctx.lineTo(H[0][0] - 0.2, H[0][1] - 0.6);
    for (let i = 0; i < GORES; i++) {
      const m0 = [(H[i][0] + H[i + 1][0]) / 2, (H[i][1] + H[i + 1][1]) / 2];
      hemEdge(ctx, H[i], m0, 1.6);
      hemEdge(ctx, m0, H[i + 1], 1.6);
    }
    ctx.lineTo(g.hem[GORES][0] - 0.6, g.hem[GORES][1] - 2);
    ctx.closePath();
  };
  const showUnder = false;
  if (showUnder) under();
  if (showUnder) paint(ctx, a, mode, L.cream[1]);
  if (showUnder && mode === 'fill') {
    ctx.save();
    under();
    ctx.clip();
    const pg = ctx.createLinearGradient(0, g.hemY - 1, 0, g.hemY + 5);
    pg.addColorStop(0, flashed(a, L.cream[3]));
    pg.addColorStop(1, flashed(a, L.cream[0]));
    ctx.fillStyle = pg;
    ctx.fillRect(g.cx - g.hw - 4, g.hemY - 3, g.hw * 2 + 8, 10);
    ctx.restore();
  }
  skirtPath(ctx, g);
  paint(ctx, a, mode, L.tunic[1]);
  if (mode === 'fill') {
    ctx.save();
    skirtPath(ctx, g);
    ctx.clip();
    for (let i = 0; i < GORES; i++) fillGore(ctx, a, g, i, L.tunic);
    const hg = ctx.createLinearGradient(0, g.hemY - 7, 0, g.hemY + 2);
    hg.addColorStop(0, rgbaOf(L.tunic[3], 0));
    hg.addColorStop(1, rgbaOf(L.tunic[3], 0.5));
    ctx.fillStyle = hg;
    ctx.fillRect(g.cx - g.hw - 6, g.hemY - 7, g.hw * 2 + 12, 11);
    ctx.restore();
    // a fine cream edge along the scallops
    ctx.beginPath();
    ctx.moveTo(g.hem[0][0], g.hem[0][1] - 0.8);
    for (let i = 0; i < GORES; i++) hemEdge(ctx, [g.hem[i][0], g.hem[i][1] - 0.8], [g.hem[i + 1][0], g.hem[i + 1][1] - 0.8]);
    ctx.strokeStyle = flashed(a, L.brass[2]);
    ctx.lineWidth = 0.36;
    ctx.stroke();
    // (2026-11-29, "rich, never plain") an embroidered band above the hem: tiny gold crescents and four-point
    // stars in turn between two fine gold lines
    const off = (d) => g.hem.map(([x, y]) => [x, y - d]);
    line(ctx, off(3.2), rgbaOf(L.brass[1], 0.6), 0.16);
    line(ctx, off(1.6), rgbaOf(L.brass[1], 0.6), 0.16);
    for (let i = 0; i < GORES; i++) {
      const m0 = [(g.hem[i][0] + g.hem[i + 1][0]) / 2, (g.hem[i][1] + g.hem[i + 1][1]) / 2 - 2.4];
      if (i % 2) {
        ctx.beginPath();
        ctx.arc(m0[0], m0[1], 0.55, 0, TAU);
        ctx.arc(m0[0] + 0.25, m0[1] - 0.15, 0.46, 0, TAU, true);
        ctx.fillStyle = flashed(a, L.brass[1]);
        ctx.fill('evenodd');
      } else {
        ctx.beginPath();
        for (let k = 0; k < 8; k++) {
          const an = (k / 8) * TAU;
          const rr = k % 2 ? 0.18 : 0.62;
          ctx.lineTo(m0[0] + Math.cos(an) * rr, m0[1] + Math.sin(an) * rr);
        }
        ctx.closePath();
        ctx.fillStyle = flashed(a, L.brass[0]);
        ctx.fill();
      }
    }
  }
  belt(ctx, a, mode, g);
}
// The leather belt at her waist, a brass crescent-moon buckle at the front.
function belt(ctx, a, mode, g) {
  const W = g.waist;
  const up = W.map(([x, y]) => [x, y - 1.1]);
  const dn = W.map(([x, y]) => [x, y + 1.1]);
  ctx.beginPath();
  ctx.moveTo(up[0][0] - 0.4, up[0][1]);
  for (const p of up.slice(1)) ctx.lineTo(...p);
  ctx.lineTo(up[up.length - 1][0] + 0.4, up[up.length - 1][1]);
  for (const p of dn.slice().reverse()) ctx.lineTo(...p);
  ctx.closePath();
  paint(ctx, a, mode, L.leather[2]);
  if (mode !== 'fill') return;
  line(ctx, W.map(([x, y]) => [x, y - 0.6]), rgbaOf(L.leather[0], 0.8), 0.3);
  ctx.setLineDash([0.5, 0.5]);
  line(ctx, W.map(([x, y]) => [x, y + 0.6]), rgbaOf(L.leather[3], 0.8), 0.18);
  ctx.setLineDash([]);
  const c = W[Math.round(GORES * 0.6)];
  // the buckle: a brass crescent moon
  ctx.beginPath();
  ctx.arc(c[0], c[1], 1.9, 0, TAU);
  ctx.arc(c[0] + 0.9, c[1] - 0.5, 1.6, 0, TAU, true);
  const bg = ctx.createLinearGradient(c[0] - 2, c[1] - 2, c[0] + 2, c[1] + 2);
  bg.addColorStop(0, flashed(a, L.brass[0]));
  bg.addColorStop(0.5, flashed(a, L.brass[1]));
  bg.addColorStop(1, flashed(a, L.brass[3]));
  ctx.fillStyle = bg;
  ctx.fill('evenodd');
  ell(ctx, c[0] - 1.2, c[1] - 0.6, 0.35, 0.22);
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.fill();
}

// ---------- The bodice: midnight, a cream breast panel with soft owl chevrons (clipped to her body) ----------
function bodice(ctx, a, mode, S, D) {
  if (mode === 'line' || !a.blTorsoPts) {
    skirt(ctx, a, mode, D);
    return;
  }
  ctx.save();
  bodyPath(ctx, a);
  ctx.clip();
  ctx.fillStyle = flashed(a, L.tunic[1]);
  ctx.fillRect(-500, -500, 1000, 1000);
  ctx.save();
  enter(ctx, a, D, 'chest');
  const cx = 80.7;
  const bg = ctx.createLinearGradient(62, 0, 100, 0);
  bg.addColorStop(0, rgbaOf(L.tunic[3], 0.7));
  bg.addColorStop(0.45, rgbaOf(L.tunic[1], 0));
  bg.addColorStop(0.8, rgbaOf(L.tunic[0], 0.5));
  bg.addColorStop(1, rgbaOf(L.tunic[3], 0.4));
  ctx.fillStyle = bg;
  ctx.fillRect(50, 50, 62, 50);
  for (const sd of [-1, 1]) {
    const bx = cx + sd * 4.4;
    ctx.save();
    ctx.translate(bx, 78.4);
    ctx.scale(1, 0.42);
    glow(ctx, 0, 0, 4.6, L.tunic[3], 0.3);
    ctx.restore();
    ctx.save();
    ctx.translate(bx - sd * 0.4, 74.6);
    ctx.scale(1, 0.75);
    glow(ctx, 0, 0, 3.6, '#e8b898', 0.3);
    ctx.restore();
  }
  // (2026-11-29, the player: "the shirt" (still not good): one clean garment now, a closed double-breasted
  // watch coat, its front panel crossing over to her near side under a fine gold piping, two rows of brass
  // buttons, soft folds; the cravat falls over its top)
  const flap = () => {
    ctx.beginPath();
    ctx.moveTo(cx - 7, 65.8);
    ctx.quadraticCurveTo(cx - 1, 66.6, cx + 3.6, 68);
    ctx.quadraticCurveTo(cx + 2.6, 78, cx + 2.2, 88.4);
    ctx.lineTo(cx - 12, 88.4);
    ctx.lineTo(cx - 12, 65);
    ctx.closePath();
  };
  // (the panel underneath, in the shade the flap casts)
  const ug = ctx.createLinearGradient(cx + 2, 0, cx + 6, 0);
  ug.addColorStop(0, rgbaOf(L.tunic[3], 0.55));
  ug.addColorStop(1, rgbaOf(L.tunic[3], 0));
  ctx.fillStyle = ug;
  ctx.fillRect(cx + 2, 64, 5, 26);
  flap();
  const fg = ctx.createLinearGradient(cx - 10, 0, cx + 4, 0);
  fg.addColorStop(0, flashed(a, L.tunic[2]));
  fg.addColorStop(0.55, flashed(a, L.tunic[1]));
  fg.addColorStop(0.85, flashed(a, L.tunic[0]));
  fg.addColorStop(1, flashed(a, L.tunic[1]));
  ctx.fillStyle = fg;
  ctx.fill();
  // (2026-11-29, "rich, never plain") a sliver of the cream lining turned back along the front edge
  line(ctx, [[cx + 4.3, 68.4], [cx + 3.3, 78], [cx + 2.9, 88.2]], flashed(a, L.cream[1]), 0.7);
  // the gold piping down its edge
  line(ctx, [[cx + 3.6, 68], [cx + 2.6, 78], [cx + 2.2, 88.4]], flashed(a, L.brass[2]), 0.42);
  line(ctx, [[cx + 3.3, 69], [cx + 2.35, 78]], rgbaOf(L.brass[0], 0.7), 0.16);
  // soft folds from the belt
  for (const k of [-6.4, -2.2]) line(ctx, [[cx + k + 0.4, 80], [cx + k, 87.6]], rgbaOf(L.tunic[3], 0.45), 0.5);
  // two rows of brass buttons, the rows closing toward the waist
  for (const [yy, sp] of [[74.4, 3.4], [79.4, 3], [84.2, 2.7]]) {
    for (const xx of [cx - sp * 1.15, cx + sp * 0.55]) {
      ell(ctx, xx, yy, 0.62, 0.62);
      ctx.fillStyle = flashed(a, L.brass[2]);
      ctx.fill();
      ell(ctx, xx - 0.18, yy - 0.2, 0.26, 0.26);
      ctx.fillStyle = flashed(a, L.brass[0]);
      ctx.fill();
    }
  }
  // (2026-11-29, "very detailed") a stitched line beside the piping; a buttonhole beside each button of the
  // under row; the warden's badge (a brass shield with a crescent moon) high on her far breast; a brass
  // whistle on a fine chain from the top button, tucked toward her near side
  ctx.setLineDash([0.45, 0.35]);
  line(ctx, [[cx + 4.6, 68.6], [cx + 3.6, 78], [cx + 3.2, 88]], rgbaOf(L.tunic[0], 0.55), 0.14);
  ctx.setLineDash([]);
  for (const [yy, sp] of [[74.4, 3.4], [79.4, 3], [84.2, 2.7]]) line(ctx, [[cx + sp * 0.55 + 0.8, yy], [cx + sp * 0.55 + 1.8, yy]], rgbaOf(L.tunic[3], 0.8), 0.28);
  const bdx = cx - 7.2;
  const bdy = 72.6;
  ctx.beginPath();
  ctx.moveTo(bdx - 1.3, bdy - 1.2);
  ctx.lineTo(bdx + 1.3, bdy - 1.2);
  ctx.quadraticCurveTo(bdx + 1.3, bdy + 0.8, bdx, bdy + 1.8);
  ctx.quadraticCurveTo(bdx - 1.3, bdy + 0.8, bdx - 1.3, bdy - 1.2);
  ctx.closePath();
  const bdg = ctx.createLinearGradient(bdx - 1.3, bdy - 1.2, bdx + 1.3, bdy + 1.8);
  bdg.addColorStop(0, flashed(a, L.brass[0]));
  bdg.addColorStop(0.6, flashed(a, L.brass[1]));
  bdg.addColorStop(1, flashed(a, L.brass[3]));
  ctx.fillStyle = bdg;
  ctx.fill();
  ctx.strokeStyle = flashed(a, L.brass[3]);
  ctx.lineWidth = 0.18;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(bdx, bdy + 0.1, 0.7, 0, TAU);
  ctx.arc(bdx + 0.32, bdy - 0.1, 0.58, 0, TAU, true);
  ctx.fillStyle = flashed(a, L.tunic[2]);
  ctx.fill('evenodd');
  // the whistle: a fine chain draped from the top button, the whistle at its end
  // (on the parts rig, whistle: it swings about the button it hangs from)
  const w0 = [cx + 3.4 * 0.55, 74.4];
  const wsw = a.parts?.whistle ?? 0;
  const rot = (p) => [w0[0] + (p[0] - w0[0]) * Math.cos(wsw) - (p[1] - w0[1]) * Math.sin(wsw), w0[1] + (p[0] - w0[0]) * Math.sin(wsw) + (p[1] - w0[1]) * Math.cos(wsw)];
  const w1 = rot([cx + 5.6, 79.6]);
  ctx.setLineDash([0.22, 0.18]);
  line(ctx, [w0, rot([cx + 4.6, 78.6]), w1], flashed(a, L.brass[1]), 0.22);
  ctx.setLineDash([]);
  ctx.save();
  ctx.translate(...w1);
  ctx.rotate(0.5 + wsw * 1.4);
  ctx.beginPath();
  ctx.roundRect(-0.5, 0, 1, 2.6, 0.4);
  ctx.fillStyle = flashed(a, L.brass[1]);
  ctx.fill();
  ell(ctx, 0, 2.6, 0.75, 0.75);
  ctx.fill();
  line(ctx, [[-0.2, 0.3], [-0.2, 2.4]], rgbaOf(L.brass[0], 0.8), 0.15);
  ctx.restore();
  ctx.save();
  glow(ctx, cx - 3, 72, 4, '#e8b898', 0.18);
  ctx.restore();
  ctx.restore();
  ctx.save();
  enter(ctx, a, D, 'torso');
  // (below the belt: the breeches' seat, the same tawny feathers as the legs)
  const sg = ctx.createLinearGradient(66, 0, 96, 0);
  sg.addColorStop(0, flashed(a, L.tawny[3]));
  sg.addColorStop(0.55, flashed(a, L.tawny[1]));
  sg.addColorStop(1, flashed(a, L.tawny[2]));
  ctx.fillStyle = sg;
  ctx.fillRect(40, 87.4, 82, 60);
  for (let yy = 91; yy < 104; yy += 3.2) for (let xx = 70 + ((yy * 0.31) % 1) * 3; xx < 94; xx += 4.4) line(ctx, [[xx - 1.1, yy - 0.4], [xx, yy + 0.6], [xx + 1.1, yy - 0.4]], rgbaOf(L.tawny[3], 0.45), 0.4);
  ctx.restore();
  ctx.restore();
  skirt(ctx, a, mode, D);
}

// ---------- The feather capelet over her shoulders: three rows of rounded feathers, umber with pale tips,
// following her chest (drawn after her near arm, so it lies over both shoulders) ----------
function capelet(ctx, a, mode, D) {
  ctx.save();
  enter(ctx, a, D, 'chest');
  const cx = 80.7;
  // (two broad rows over the shoulders, the upper shorter, never a ruff stacked up her neck)
  const rows = [[72.4, 18.6, 6]];
  const fp = (x, y, r) => {
    ctx.moveTo(x - r, y - r * 1.2);
    ctx.lineTo(x - r * 1.02, y);
    ctx.quadraticCurveTo(x - r, y + r * 1.15, x, y + r * 1.3);
    ctx.quadraticCurveTo(x + r, y + r * 1.15, x + r * 1.02, y);
    ctx.lineTo(x + r, y - r * 1.2);
    ctx.closePath();
  };
  const sway = a.nqCape ?? 0;
  // (2026-11-30, more bones: each feather of the row a joint of a chain, cape: a ruffle runs along the row,
  // each feather lifting and settling a beat after the one before it)
  const cch = a.parts?.capeChain ?? [];
  const lift = [];
  let acc = 0;
  for (let i = 0; i < 6; i++) {
    acc += cch[i] ?? 0;
    lift.push(acc);
  }
  for (const [y, half, n] of rows) {
    ctx.beginPath();
    const r = half / n;
    for (let i = 0; i < n; i++) {
      const x = cx - half + r + i * 2 * r + sway * (1 - Math.abs(i - (n - 1) / 2) / n) * 0.4;
      fp(x, y - Math.abs(x - cx) * 0.12 - (lift[i] ?? 0) * 1.4, r * 1.22);
    }
    paint(ctx, a, mode, L.feather[2], INK);
    if (mode !== 'fill') continue;
    for (let i = 0; i < n; i++) {
      const x = cx - half + r + i * 2 * r + sway * (1 - Math.abs(i - (n - 1) / 2) / n) * 0.4;
      const yy = y - Math.abs(x - cx) * 0.12 - (lift[i] ?? 0) * 1.4;
      ctx.save();
      ctx.beginPath();
      fp(x, yy, r * 1.22);
      ctx.clip();
      const g = ctx.createLinearGradient(0, yy - r * 1.2, 0, yy + r * 1.3);
      g.addColorStop(0, flashed(a, L.feather[3]));
      g.addColorStop(0.55, flashed(a, L.feather[2]));
      g.addColorStop(0.85, flashed(a, L.feather[1]));
      g.addColorStop(1, flashed(a, L.feather[0]));
      ctx.fillStyle = g;
      ctx.fillRect(x - r * 1.4, yy - r * 1.4, r * 2.8, r * 3);
      // its shaft, lit, and a soft shade down its far side
      line(ctx, [[x, yy - r], [x + 0.1, yy + r * 1.1]], rgbaOf(L.feather[0], 0.5), 0.22);
      glow(ctx, x + r * 0.5, yy, r, L.feather[4], 0.3);
      ctx.restore();
    }
  }
  ctx.restore();
}

// ---------- Sleeves: long midnight sleeves, cream feather cuffs ----------
function sleeve(ctx, a, mode, D, side) {
  const sh = a.blShapes?.[`arm${side}`];
  if (!sh) return;
  const n = sh.pts.length;
  ctx.beginPath();
  D.skin.tubePath(ctx, sh.pts, sh.wl.map((w) => w + 0.7));
  paint(ctx, a, mode, side === 'F' ? L.tunic[2] : L.tunic[1]);
  if (mode === 'fill') {
    ctx.save();
    ctx.beginPath();
    D.skin.tubePath(ctx, sh.pts, sh.wl.map((w) => w + 0.7));
    ctx.clip();
    line(ctx, sh.pts.slice(1, Math.max(3, n - 3)).map(([x, y]) => [x + 0.5, y]), rgbaOf('#b07a60', side === 'N' ? 0.22 : 0.12), 1.6);
    const e = sh.el;
    for (const k of [-1.5, 0, 1.5]) line(ctx, [[e[0] - 1.8, e[1] + k - 0.4], [e[0], e[1] + k + 0.4], [e[0] + 1.8, e[1] + k - 0.2]], rgbaOf(L.tunic[3], 0.7), 0.36);
    ctx.restore();
  }
  // the cuff: a soft band of rounded cream feathers at the wrist, square to the arm
  const W = sh.pts[n - 1];
  const Pb = sh.pts[Math.max(0, n - 4)];
  const ang = Math.atan2(W[1] - Pb[1], W[0] - Pb[0]);
  const hw = sh.wl[n - 1] / 2 + 0.8;
  // (2026-11-30, more bones: the feather cuff flexing, its scallops fluffing out, cuffN/F)
  const cf = clamp(a.parts?.[`cuff${side}`] ?? 0, -0.4, 0.6);
  const cuff = () => {
    ctx.save();
    ctx.translate(...W);
    ctx.rotate(ang);
    ctx.beginPath();
    ctx.moveTo(-2.2, -hw);
    ctx.lineTo(-2.2, hw);
    for (let k = 3; k >= 0; k--) {
      const y0 = mix(-hw, hw, (k + 1) / 4);
      const y1 = mix(-hw, hw, k / 4);
      ctx.quadraticCurveTo(0.9 + cf * 1.4, (y0 + y1) / 2, cf * 0.3, y1);
    }
    ctx.closePath();
    ctx.restore();
  };
  cuff();
  paint(ctx, a, mode, side === 'F' ? L.cream[2] : L.cream[1]);
  if (mode === 'fill') {
    ctx.save();
    cuff();
    ctx.clip();
    glow(ctx, W[0], W[1] - 0.5, hw, '#ffffff', side === 'N' ? 0.6 : 0.3);
    ctx.restore();
  }
}

// ---------- Hands: every finger rigged (brown leather gloves) ----------
const HAND_SHAPES = {
  relaxed: { c: [0.25, 0.15, 0.2, 0.26, 0.34], s: 0 },
  open: { c: [0, 0, 0, 0, 0], s: 1 },
  fist: { c: [1, 1, 1, 1, 1], s: -0.4 },
  point: { c: [0.85, 0, 1, 1, 1], s: -0.2 },
  grip: { c: [0.7, 0.78, 0.84, 0.88, 0.92], s: -0.3 },
  limp: { c: [0.15, 0.3, 0.35, 0.4, 0.45], s: 0.25 },
  rub: { c: [0.3, 0.45, 0.55, 0.62, 0.7], s: -0.2 },
  // (2026-11-30, for her fight's acting: a hand raised to hush, a claw-curl for a hoot, a sleepy loose fall)
  hush: { c: [0.5, [0, 0, 0.05], [0.1, 0.05, 0.1], [0.75, 0.9, 0.9], [0.8, 0.95, 0.95]], s: -0.1 },
  claw: { c: [0.35, [0.55, 0.7, 0.5], [0.6, 0.72, 0.52], [0.62, 0.74, 0.54], [0.66, 0.78, 0.58]], s: 0.35 },
  loose: { c: [0.2, [0.3, 0.3, 0.2], [0.35, 0.36, 0.24], [0.4, 0.42, 0.3], [0.45, 0.48, 0.34]], s: 0.1 },
  clutch: { c: [0.6, [0.85, 0.9, 0.7], [0.9, 0.94, 0.74], [0.92, 0.96, 0.78], [0.94, 0.98, 0.82]], s: -0.35 },
};
function handTargets(m, a, dead, posed) {
  const test = m.handTest;
  if (test) return typeof test === 'string' ? { F: test, N: test } : test;
  if (dead) return { F: 'limp', N: 'limp' };
  if ((a.hurtAgo ?? 9) < 0.5) return { F: 'open', N: 'grip' };
  if (posed) return posed;
  return { F: 'relaxed', N: 'grip' };
}
// (2026-11-30, more bones, as Lady Chanterelle's: every finger and the thumb in three joints, knuckle, middle
// and tip, each on its own spring: the knuckle firmest, the tip loosest, so a finger curls in a wave from its
// knuckle and its tip settles last. A shape's finger is one curl (shared out the way a hand curls) or
// [knuckle, middle, tip] of its own.)
const JOINT_SHARE = [1, 1, 0.85];
const jointsOf = (v) => (Array.isArray(v) ? v : JOINT_SHARE.map((k) => v * k));
function handRig(m, a, st, dt, dead, posed) {
  const tg = handTargets(m, a, dead, posed);
  const out = {};
  for (const side of ['F', 'N']) {
    const sh = HAND_SHAPES[tg[side]] ?? HAND_SHAPES.relaxed;
    const c = [];
    const j = [];
    for (let i = 0; i < 5; i++) {
      const goal = jointsOf(sh.c[i]);
      const base = i === 0 ? 60 : 64 + i * 12;
      const js = goal.map((g, q) => {
        const k = base * [1.1, 0.85, 0.65][q];
        return clamp(spring(st, `nqH${side}${i}_${q}`, g, k, 2 * Math.sqrt(k) * [0.74, 0.66, 0.6][q], dt), -0.08, 1.08);
      });
      j.push(js);
      c.push((js[0] + js[1] + js[2] * 0.85) / 2.85);
    }
    out[side] = { c, j, s: spring(st, `nqHs${side}`, sh.s, 120, 2 * Math.sqrt(120) * 0.75, dt) };
  }
  a.nqHands = out;
  if (a.mo) a.mo.handsOut = out;
}
// One finger from its knuckle, along its three joints (2026-11-30, more bones): knuckle, middle and tip each fold
// on their own toward the palm; seen from the back of the hand each bone shortens as it turns away and the
// finger curves a little sideways as it curls; tapering to a round tip. `curl`: one number or [k, m, t].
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
const DIGITS = [
  { x: 0.47, len: 0.78, w: 0.41, ang: 0.07 },
  { x: 0.16, len: 0.86, w: 0.42, ang: 0.02 },
  { x: -0.16, len: 0.8, w: 0.42, ang: -0.03 },
  { x: -0.48, len: 0.64, w: 0.39, ang: -0.1 },
];
function handInfo(a, side) {
  const hs = a.blShapes?.[`hand${side}`];
  if (!hs) return null;
  const hd = a.nqHands?.[side] ?? { c: HAND_SHAPES.relaxed.c, s: 0 };
  const [cx, cy] = hs.c;
  const r = hs.r * 1.04;
  return { hs, hd, cx, cy, r, ky: cy + r * 0.05 };
}
// An owl's talon at a gloved fingertip: short, curved, dark, peeking past the glove; hidden once the finger
// folds into the palm.
function talonPath(ctx, info, w) {
  const [tx, ty] = info.tip;
  const dx = info.dx;
  const dy = info.dy;
  const nx = dy;
  const ny = -dx;
  const b = w * 0.24;
  const L0 = w * 0.55;
  const p0 = [tx - dx * w * 0.1 + nx * b, ty - dy * w * 0.1 + ny * b];
  const p1 = [tx - dx * w * 0.1 - nx * b, ty - dy * w * 0.1 - ny * b];
  const tip = [tx + dx * L0 - nx * w * 0.22, ty + dy * L0 - ny * w * 0.22];
  ctx.moveTo(...p0);
  ctx.bezierCurveTo(tx + dx * L0 * 0.5 + nx * b * 1.05, ty + dy * L0 * 0.5 + ny * b * 1.05, tip[0] + nx * b * 0.5, tip[1] + ny * b * 0.5, ...tip);
  ctx.bezierCurveTo(tip[0] - nx * b * 0.3, tip[1] - ny * b * 0.3, tx + dx * L0 * 0.4 - nx * b * 1.1, ty + dy * L0 * 0.4 - ny * b * 1.1, ...p1);
  ctx.closePath();
  return { tip, nx, ny };
}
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
  // (the forearm's twist turning the hand: the thumb coming round, the fingers bunching)
  const tw = clamp(a.parts?.[`twist${side}`] ?? 0, -0.5, 0.5);
  const fist = clamp((hd.c[1] + hd.c[2] + hd.c[3] + hd.c[4]) / 4, 0, 1);
  const palm = () => {
    const kb = r * (0.08 + fist * 0.08);
    ctx.moveTo(cx - r * 0.5, cy - r * 0.92);
    ctx.bezierCurveTo(cx - r * 0.72, cy - r * 0.6, cx - r * 0.76, cy - r * 0.15, cx - r * 0.64, ky - r * 0.02);
    ctx.quadraticCurveTo(cx, ky + kb, cx + r * 0.64, ky - r * 0.02);
    ctx.bezierCurveTo(cx + r * 0.76, cy - r * 0.15, cx + r * 0.68, cy - r * 0.62, cx + r * 0.5, cy - r * 0.92);
    ctx.closePath();
  };
  const fingerAt = (i) => {
    const f = DIGITS[i];
    return { x: cx + f.x * r * (1 + sp * 0.12) * (1 - Math.abs(tw) * 0.3) - tw * r * 0.12, y: ky - Math.abs(f.x) * r * 0.08, ang: f.ang * (1 + sp * 2.2) + sp * f.x * 0.25, len: f.len * r, w: f.w * r, curl: hd.c[i + 1], joints: hd.j?.[i + 1] ?? hd.c[i + 1] };
  };
  const finger = (i) => {
    const f = fingerAt(i);
    return digit(ctx, f.x, f.y, f.ang, f.len, f.w, f.w * 0.9, f.joints);
  };
  const tc = hd.c[0];
  const tj = jointsOf(hd.j?.[0] ?? tc);
  const thumb = () => digit(ctx, cx + r * (0.5 - tw * 0.5), cy - r * 0.4, mix(0.75 + sp * 0.25, -0.55, clamp(tj[0], 0, 1)), r * 0.64 * (1 - tc * 0.12), r * 0.46, r * 0.4, [tj[0] * 0.3, tj[1] * 0.4, tj[2] * 0.4]);
  const order = [3, 2, 1, 0];
  const pieces = [...order.map((i) => () => finger(i)), thumb, palm];
  const col = side === 'F' ? L.leather[2] : L.leather[1];
  const clawOn = (n) => (n < 4 ? fingerAt(order[n]).curl : tc) < 0.55;
  const clawW = (n) => (n < 4 ? fingerAt(order[n]).w : r * 0.46);
  if (mode === 'line') {
    ctx.beginPath();
    for (const p of pieces) p();
    paint(ctx, a, mode, col);
    for (let n = 0; n < 5; n++) {
      ctx.beginPath();
      const info = pieces[n]();
      if (!clawOn(n)) continue;
      ctx.beginPath();
      talonPath(ctx, info, clawW(n));
      paint(ctx, a, mode, '#3a3038', '#2a2228', LW * 0.8);
    }
    ctx.restore();
    return;
  }
  for (let n = 0; n < pieces.length; n++) {
    ctx.beginPath();
    const info = pieces[n]();
    paint(ctx, a, mode, col);
    ctx.save();
    ctx.beginPath();
    pieces[n]();
    ctx.clip();
    if (n === 5) {
      glow(ctx, cx + r * 0.1, cy - r * 0.15, r * 0.7, L.leather[0], 0.5);
      glow(ctx, cx - r * 0.7, cy + r * 0.2, r * 0.9, L.leather[3], 0.4);
      ctx.restore();
      continue;
    }
    const f = n < 4 ? fingerAt(order[n]) : null;
    const b0 = f ? [f.x, f.y] : [cx + r * 0.5, cy - r * 0.4];
    const w = f ? f.w : r * 0.46;
    const cu = f ? f.curl : tc;
    const nx = info.dy;
    const ny = -info.dx;
    line(ctx, [[b0[0] - nx * w * 0.42, b0[1] - ny * w * 0.42], [info.tip[0] - nx * w * 0.4, info.tip[1] - ny * w * 0.4]], rgbaOf(L.leather[3], 0.55), r * 0.07);
    line(ctx, [[b0[0] + nx * w * 0.12 + info.dx * r * 0.08, b0[1] + ny * w * 0.12 + info.dy * r * 0.08], [mix(b0[0], info.tip[0], 0.75) + nx * w * 0.12, mix(b0[1], info.tip[1], 0.75) + ny * w * 0.12]], rgbaOf(L.leather[0], 0.6), r * 0.05);
    glow(ctx, b0[0] + r * 0.03, b0[1] - r * 0.04, r * 0.16, L.leather[0], 0.5);
    if (f && cu > 0.25) {
      const k = clamp((cu - 0.25) * 2, 0, 1);
      line(ctx, [[info.mid[0] - nx * w * 0.35, info.mid[1] - ny * w * 0.35], [info.mid[0] + nx * w * 0.35, info.mid[1] + ny * w * 0.35]], rgbaOf(L.leather[3], 0.5 * k), r * 0.045);
    }
    ctx.restore();
    if (clawOn(n)) {
      ctx.beginPath();
      const cl = talonPath(ctx, info, w);
      ctx.fillStyle = flashed(a, '#3a3038');
      ctx.fill();
      line(ctx, [[info.tip[0] + cl.nx * w * 0.08, info.tip[1] + cl.ny * w * 0.08], [mix(info.tip[0], cl.tip[0], 0.6), mix(info.tip[1], cl.tip[1], 0.6)]], 'rgba(200,190,220,0.6)', w * 0.06);
    }
  }
  ctx.restore();
}

// ---------- Her crook staff (in her near hand) and its lantern, hanging from the hook ----------
function staff(ctx, a, mode, side) {
  const H = handInfo(a, 'N');
  if (!H) return;
  const { hs, cx, cy, r } = H;
  ctx.save();
  ctx.transform(...hs.M);
  ctx.translate(cx - r * 0.05, cy + r * 0.25);
  // (through her fist, the long end up: the thumb side is +x, the staff runs along it, then turned up)
  ctx.rotate(Math.PI / 2 + (a.parts?.staff ?? 0));
  const s = r * 0.42;
  const len = 30;
  const top = -len;
  heldMark(ctx, a, 'staff', 'up', [0, 0], [0, top]);
  const pole = () => {
    ctx.beginPath();
    ctx.moveTo(-s * 0.9, 6);
    ctx.lineTo(-s * 0.85, top + 3);
    ctx.quadraticCurveTo(-s * 0.9, top - 5, 4.4, top - 5.6);
    ctx.quadraticCurveTo(9.6, top - 5.4, 9.4, top + 0.4);
    ctx.quadraticCurveTo(9.2, top + 3.6, 6.4, top + 3.4);
    ctx.lineTo(6.4, top + 1.8);
    ctx.quadraticCurveTo(7.8, top + 1.6, 7.7, top + 0.2);
    ctx.quadraticCurveTo(7.6, top - 3.6, 4.4, top - 3.8);
    ctx.quadraticCurveTo(s * 0.9, top - 3.4, s * 0.85, top + 3);
    ctx.lineTo(s * 0.9, 6);
    ctx.closePath();
  };
  pole();
  paint(ctx, a, mode, L.wood[1], '#3e2614');
  if (mode === 'fill') {
    ctx.save();
    pole();
    ctx.clip();
    const g = ctx.createLinearGradient(-s, 0, s, 0);
    g.addColorStop(0, flashed(a, L.wood[2]));
    g.addColorStop(0.45, flashed(a, L.wood[0]));
    g.addColorStop(1, flashed(a, L.wood[2]));
    ctx.fillStyle = g;
    ctx.fillRect(-s * 1.2, top - 7, s * 2.4, len + 14);
    ctx.fillStyle = flashed(a, L.wood[1]);
    ctx.fillRect(s * 1.2, top - 7, 10, 12);
    line(ctx, [[-s * 0.3, top + 4], [-s * 0.3, 4]], rgbaOf(L.wood[0], 0.8), s * 0.35);
    // (a brass band where her hand holds it, and one under the crook)
    ctx.restore();
    // (2026-11-29, "very detailed") a leather grip wound round where her hand holds it, two carved rings
    // under the crook
    ctx.beginPath();
    ctx.roundRect(-s * 1.08, -4.6, s * 2.16, 9.4, 0.4);
    ctx.fillStyle = flashed(a, L.leather[2]);
    ctx.fill();
    for (let yy = -4.2; yy < 4.6; yy += 0.9) line(ctx, [[-s * 1.05, yy], [s * 1.05, yy + 0.6]], rgbaOf(L.leather[0], 0.55), 0.18);
    for (const yy of [top + 7, top + 8.2]) {
      line(ctx, [[-s * 0.95, yy], [s * 0.95, yy]], rgbaOf(L.wood[3], 0.8), 0.28);
      line(ctx, [[-s * 0.9, yy + 0.3], [s * 0.9, yy + 0.3]], rgbaOf(L.wood[0], 0.6), 0.16);
    }
    for (const y of [top + 4, 5.2]) {
      ctx.beginPath();
      ctx.roundRect(-s * 1.05, y - 0.6, s * 2.1, 1.2, 0.4);
      ctx.fillStyle = flashed(a, L.brass[1]);
      ctx.fill();
    }
  }
  // the lantern: hanging straight down from the hook's tip whatever the staff's tilt, swinging on its spring
  const hookX = 8.6;
  const hookY = top + 2.8;
  ctx.translate(hookX, hookY);
  // (the turn that brings this frame's down to the world's down, mirrored or not)
  const M = ctx.getTransform();
  let turn = Math.atan2(M.c, M.a);
  if (-M.b * Math.sin(turn) + M.d * Math.cos(turn) < 0) turn += Math.PI;
  ctx.rotate(turn + (a.parts?.lamp ?? 0));
  heldMark(ctx, a, 'lantern', 'hang', [0, 0], [0, 10]);
  // (2026-11-29, polish: her signature, bigger and finer) the lantern: a brass ring and chain from the hook, a
  // domed brass cap with a crescent-moon finial, a six-sided cage of brass bars round warm glass, a little
  // flame inside flickering, a footed base; its warm light falling on her
  const LK = 1.45;
  ctx.scale(LK, LK);
  const ink = mode === 'line' ? INK : flashed(a, L.brass[3]);
  line(ctx, [[0, 0], [0, 1.8]], ink, mode === 'line' ? 0.9 / LK : 0.3);
  const cage = () => {
    ctx.beginPath();
    ctx.moveTo(-1.9, 3.6);
    ctx.lineTo(1.9, 3.6);
    ctx.lineTo(2.6, 5.4);
    ctx.lineTo(2.3, 9.2);
    ctx.lineTo(-2.3, 9.2);
    ctx.lineTo(-2.6, 5.4);
    ctx.closePath();
  };
  const capP = () => {
    ctx.beginPath();
    ctx.moveTo(-2.4, 3.8);
    ctx.quadraticCurveTo(-2.2, 2, 0, 1.7);
    ctx.quadraticCurveTo(2.2, 2, 2.4, 3.8);
    ctx.closePath();
  };
  const baseP = () => {
    ctx.beginPath();
    ctx.roundRect(-2.7, 9, 5.4, 1, 0.35);
    ctx.moveTo(-2, 10);
    ctx.lineTo(-1.6, 10.8);
    ctx.lineTo(-1.1, 10);
    ctx.moveTo(2, 10);
    ctx.lineTo(1.6, 10.8);
    ctx.lineTo(1.1, 10);
  };
  if (mode === 'line') {
    glow(ctx, 0, 6.4, 10, L.lamp[2], 0.3);
    cage();
    paint(ctx, a, mode, L.lamp[1], INK, LW / LK);
    capP();
    paint(ctx, a, mode, L.brass[1], INK, LW / LK);
    baseP();
    paint(ctx, a, mode, L.brass[1], INK, LW / LK);
  } else {
    // (the ring at the chain's top)
    ctx.beginPath();
    ctx.arc(0, 0.2, 0.6, 0, TAU);
    ctx.strokeStyle = flashed(a, L.brass[2]);
    ctx.lineWidth = 0.3;
    ctx.stroke();
    cage();
    const lg = ctx.createRadialGradient(0, 6.4, 0, 0, 6.4, 3.8);
    lg.addColorStop(0, flashed(a, L.lamp[0]));
    lg.addColorStop(0.55, flashed(a, L.lamp[1]));
    lg.addColorStop(1, flashed(a, L.lamp[3]));
    ctx.fillStyle = lg;
    ctx.fill();
    ctx.save();
    cage();
    ctx.clip();
    const fl = Math.sin((a.t ?? 0) * 7.3) * 0.12 + Math.sin((a.t ?? 0) * 11.1) * 0.08;
    glow(ctx, 0, 6.8, 2.6, '#ffffff', (0.55 + fl) * Math.min(1.4, Math.max(0, a.parts?.glow ?? 1)));
    // the flame: a small teardrop on its wick
    ctx.beginPath();
    ctx.moveTo(0, 4.8 - fl * 2);
    ctx.quadraticCurveTo(0.9, 6.6, 0, 7.6);
    ctx.quadraticCurveTo(-0.9, 6.6, 0, 4.8 - fl * 2);
    ctx.fillStyle = 'rgba(255,255,235,0.95)';
    ctx.fill();
    line(ctx, [[0, 7.6], [0, 8.4]], flashed(a, L.brass[3]), 0.25);
    // its brass bars and a glint on the glass
    for (const x of [-1.2, 1.2]) line(ctx, [[x * 0.95, 3.6], [x * 1.1, 9.2]], flashed(a, L.brass[2]), 0.28);
    line(ctx, [[-2.6, 5.4], [2.6, 5.4]], flashed(a, L.brass[2]), 0.3);
    line(ctx, [[-1.8, 4.4], [-2, 8.4]], 'rgba(255,255,255,0.7)', 0.22);
    ctx.restore();
    capP();
    const cg = ctx.createLinearGradient(-2.4, 2, 2.4, 3.8);
    cg.addColorStop(0, flashed(a, L.brass[3]));
    cg.addColorStop(0.6, flashed(a, L.brass[1]));
    cg.addColorStop(1, flashed(a, L.brass[0]));
    ctx.fillStyle = cg;
    ctx.fill();
    // the crescent-moon finial on the cap
    ctx.beginPath();
    ctx.arc(0, 1.3, 0.75, 0, TAU);
    ctx.arc(0.35, 1.1, 0.62, 0, TAU, true);
    ctx.fillStyle = flashed(a, L.brass[0]);
    ctx.fill('evenodd');
    baseP();
    ctx.fillStyle = flashed(a, L.brass[2]);
    ctx.fill();
    // its warm light, added over whatever is near it (her coat, her hand, her hair)
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    glow(ctx, 0, 6.4, 16 * Math.max(0.3, a.parts?.glow ?? 1), '#ff9a3a', (0.16 + fl * 0.1) * Math.max(0, a.parts?.glow ?? 1));
    ctx.restore();
  }
  ctx.restore();
}

// ---------- Her wings: an owl's, folded down her back from the shoulder blades (in each wing bone's frame) ----------
// (2026-11-29, polish: "messy blobs" before.) One clean folded owl wing: a teardrop from a rounded shoulder to a
// point low at her back; rows of small rounded covert feathers over the shoulder, each with a pale tip and a
// soft shade beneath; below them the long flight feathers lying close and parallel, their edges fine lines,
// barred across in soft cream bands the owl's way; a pale tip, a rim of light down its outer edge.
function wing(ctx, a, mode, D, side) {
  ctx.save();
  enter(ctx, a, D, `wing${side}`);
  const [x0, y0] = D.J[`wing${side}`];
  const s = side === 'F' ? -1 : 1;
  const X = (dx) => x0 + dx * s;
  const near = side === 'N';
  // (its part, wingF / wingN: + spreads it out and back from her shoulder)
  aboutPivot(ctx, x0, y0, (a.parts?.[`wing${side}`] ?? 0) * s);
  // (2026-11-30, more bones: the wing bends where the flight feathers leave the coverts, wingN/F's second
  // joint; drawn in a few bands about it)
  const wch = a.parts?.[`wing${side}Chain`] ?? [0, 0];
  const wbend = (wch[1] ?? 0) * s;
  const body = () => {
  const outline = [[X(-1), y0 - 3], [X(8), y0 - 4.4], [X(15.6), y0 + 1.6], [X(18), y0 + 12], [X(16.6), y0 + 25], [X(13.4), y0 + 36], [X(9.6), y0 + 44], [X(7.4), y0 + 45], [X(5.4), y0 + 38], [X(2), y0 + 26], [X(-1.6), y0 + 12]];
  const shape = () => smooth(ctx, outline);
  shape();
  paint(ctx, a, mode, L.feather[2], INK);
  if (mode === 'fill') {
    ctx.save();
    shape();
    ctx.clip();
    const g = ctx.createLinearGradient(0, y0 - 4, 0, y0 + 46);
    g.addColorStop(0, flashed(a, L.feather[1]));
    g.addColorStop(0.35, flashed(a, L.feather[2]));
    g.addColorStop(0.8, flashed(a, L.feather[3]));
    g.addColorStop(1, flashed(a, L.feather[1]));
    ctx.fillStyle = g;
    ctx.fillRect(X(-4) - 30, y0 - 6, 60, 54);
    // the flight feathers: close parallel quills from under the coverts to the point, fine dark edges with a
    // light line beside each
    const quills = [];
    for (let i = 0; i < 5; i++) {
      const u = i / 4;
      const top = [X(mix(2, 15, u)), y0 + 16 + u * 2];
      const tip = [X(mix(6.4, 11.4, u)), y0 + 45 - u * 9];
      quills.push([top, tip]);
    }
    for (const [p0, p1] of quills) {
      line(ctx, [p0, [mix(p0[0], p1[0], 0.5) + s * 0.6, mix(p0[1], p1[1], 0.5)], p1], rgbaOf(L.feather[4], 0.32), 0.3);
      line(ctx, [[p0[0] + s * 0.5, p0[1]], [mix(p0[0], p1[0], 0.5) + s * 1.1, mix(p0[1], p1[1], 0.5)], [p1[0] + s * 0.4, p1[1]]], rgbaOf(L.feather[0], 0.18), 0.25);
    }
    // the barring: soft cream bands across the flight feathers, gently curved
    // (soft and wide, blurred, so they read as barring and never cross the quills as a plaid)
    ctx.save();
    ctx.filter = `blur(${(0.7 * Math.hypot(ctx.getTransform().a, ctx.getTransform().b)).toFixed(1)}px)`;
    for (const v of [0.5, 0.66, 0.82]) {
      const y = y0 + v * 46;
      line(ctx, [[X(-2), y + 1.6], [X(9), y - 0.6], [X(19), y + 1.2]], rgbaOf(L.feather[0], 0.26), 2.2);
    }
    ctx.restore();
    // the coverts: three rows of small rounded feathers over the shoulder, pale tips, a shade beneath each
    for (const [ry, n, xa, xb] of [[3, 3, 1, 14], [8.6, 4, 0, 16.4], [14, 4, 0.6, 16.6]]) {
      for (let i = 0; i < n; i++) {
        const fx = X(mix(xa, xb, (i + 0.5) / n));
        const fy = y0 + ry + Math.abs(i - (n - 1) / 2) * 0.5;
        const rr = (xb - xa) / n / 2 + 0.4;
        ctx.beginPath();
        ctx.ellipse(fx, fy + rr * 0.9, rr * 0.95, rr * 0.55, 0, 0, Math.PI);
        ctx.fillStyle = rgbaOf(L.feather[4], 0.35);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(fx, fy + rr * 0.45, rr * 0.9, rr * 0.5, 0, 0.15, Math.PI - 0.15);
        ctx.strokeStyle = rgbaOf(L.feather[0], 0.6);
        ctx.lineWidth = 0.45;
        ctx.stroke();
      }
    }
    // a rim of light down its outer edge, and the lit shoulder
    line(ctx, [[X(9), y0 - 3.6], [X(16.4), y0 + 3], [X(17.4), y0 + 14], [X(15.6), y0 + 27]], rgbaOf(L.feather[0], near ? 0.55 : 0.3), 0.7);
    glow(ctx, X(7), y0 + 2, 8, L.feather[0], near ? 0.4 : 0.2);
    glow(ctx, X(8), y0 + 44, 3, L.feather[0], 0.5);
    ctx.restore();
  }
  };
  if (Math.abs(wbend) < 0.01) body();
  else bendDraw(ctx, [X(7), y0], [0, 1], [0, 18], [0, wbend], body, { soft: 3, ov: 0.4, steps: 1 });
  ctx.restore();
}

// ---------- Her tail: a neat fan of barred owl tail feathers under her coat tails ----------
function tail(ctx, a, mode, D) {
  const root = ptOf(a, D, 'torso', [72.4, 99]);
  ctx.save();
  ctx.translate(...root);
  ctx.rotate(0.62 + (a.parts?.tail ?? 0));
  // (2026-11-30, more bones: the fan bends along itself at two joints, tail#1 and tail#2)
  const tch = a.parts?.tailChain ?? [0, 0, 0];
  const fan = () => {
  for (const ang of [-0.3, 0.3, -0.15, 0.15, 0]) {
    const len = 15.6 - Math.abs(ang) * 6;
    ctx.save();
    ctx.rotate(ang);
    const f = () => smooth(ctx, [[-1.8, 0], [-2.5, len * 0.5], [-2, len * 0.9], [0, len + 0.6], [2, len * 0.9], [2.5, len * 0.5], [1.8, 0]]);
    f();
    paint(ctx, a, mode, L.feather[2], INK);
    if (mode === 'fill') {
      ctx.save();
      f();
      ctx.clip();
      const g = ctx.createLinearGradient(-2.5, 0, 2.5, 0);
      g.addColorStop(0, flashed(a, L.feather[3]));
      g.addColorStop(0.6, flashed(a, L.feather[2]));
      g.addColorStop(1, flashed(a, L.feather[1]));
      ctx.fillStyle = g;
      ctx.fillRect(-3, 0, 6, len + 1);
      for (const u of [0.32, 0.52, 0.72]) line(ctx, [[-2.5, len * u + 0.7], [0, len * u], [2.5, len * u + 0.7]], rgbaOf(L.feather[0], 0.4), 0.9);
      line(ctx, [[0, 0.5], [0, len - 1]], rgbaOf(L.feather[0], 0.35), 0.22);
      glow(ctx, 0, len, 2.6, L.feather[0], 0.7);
      ctx.restore();
    }
    ctx.restore();
  }
  };
  if (Math.abs(tch[1] ?? 0) + Math.abs(tch[2] ?? 0) < 0.012) fan();
  else bendDraw(ctx, [0, 0], [0, 1], [0, 5, 10], [0, tch[1] ?? 0, tch[2] ?? 0], fan, { soft: 2, ov: 0.3, steps: 1 });
  ctx.restore();
}

// ---------- Her coat tails (2026-11-29, polish): her watch coat splits at the back into two long tails, like an
// owl's tail feathers, from her waist to her knee, chocolate edged in gold piping, their ends rounded; they
// swing behind her legs on a spring ----------
function coatTails(ctx, a, mode, D) {
  const w0 = ptOf(a, D, 'torso', [70.6, 88]);
  const w1 = ptOf(a, D, 'torso', [76.4, 88.6]);
  const kf = ptOf(a, D, 'shinF', D.J.kneeF);
  const kn = ptOf(a, D, 'shinN', D.J.kneeN);
  const hy = Math.max(kf[1], kn[1]) - 2;
  const sw = a.parts?.coat ?? 0;
  for (const [k, root, wd, lag] of [[0, w0, 5.6, 1], [1, w1, 5.2, 0.7]]) {
    const tip = [root[0] - 3.4 - k * 0.6 + sw * lag, hy - k * 1.6];
    const path = () => {
      ctx.beginPath();
      ctx.moveTo(root[0] - wd * 0.5, root[1]);
      ctx.quadraticCurveTo(root[0] - wd * 0.9, mix(root[1], tip[1], 0.5), tip[0] - wd * 0.4, tip[1] - 1.4);
      ctx.quadraticCurveTo(tip[0] + 0.4, tip[1] + 1.6, tip[0] + wd * 0.5, tip[1] - 1);
      ctx.quadraticCurveTo(root[0] + wd * 0.3, mix(root[1], tip[1], 0.5), root[0] + wd * 0.5, root[1]);
      ctx.closePath();
    };
    path();
    paint(ctx, a, mode, L.tunic[2]);
    if (mode !== 'fill') continue;
    ctx.save();
    path();
    ctx.clip();
    const g = ctx.createLinearGradient(root[0] - wd, 0, root[0] + wd, 0);
    g.addColorStop(0, flashed(a, L.tunic[3]));
    g.addColorStop(0.6, flashed(a, L.tunic[2]));
    g.addColorStop(1, flashed(a, L.tunic[1]));
    ctx.fillStyle = g;
    ctx.fillRect(root[0] - wd * 2, root[1] - 2, wd * 4 + 8, hy - root[1] + 6);
    line(ctx, [[root[0] - wd * 0.2, root[1] + 2], [mix(root[0], tip[0], 0.6), mix(root[1], tip[1], 0.6)]], rgbaOf(L.tunic[0], 0.35), 0.5);
    // (2026-11-29, "rich, never plain") its cream lining showing along the inner edge as it swings
    line(ctx, [[root[0] + wd * 0.42, root[1] + 1], [mix(root[0] + wd * 0.3, tip[0] + wd * 0.5, 0.5), mix(root[1], tip[1], 0.5)], [tip[0] + wd * 0.4, tip[1] - 1.4]], flashed(a, L.cream[1]), 0.9);
    ctx.restore();
    // its gold piping round the hem
    ctx.beginPath();
    ctx.moveTo(tip[0] - wd * 0.4, tip[1] - 1.4);
    ctx.quadraticCurveTo(tip[0] + 0.4, tip[1] + 1.6, tip[0] + wd * 0.5, tip[1] - 1);
    ctx.strokeStyle = flashed(a, L.brass[2]);
    ctx.lineWidth = 0.4;
    ctx.stroke();
  }
}

// ---------- Her legs and feet (2026-11-29, the player: "add owl anthro features"): feathered legs, cream
// barred with soft umber chevrons; an owl's feet: three toes forward and one back, scaled, each ending in a
// curved dark talon, a fluffy cuff of down at the ankle over their roots ----------
function tights(ctx, a, mode, D, side) {
  const lg = a.blShapes?.[`leg${side}`];
  if (!lg) return;
  ctx.beginPath();
  D.skin.tubePath(ctx, lg.pts, lg.wl.map((w) => w + 0.5));
  paint(ctx, a, mode, side === 'F' ? L.cream[3] : L.cream[2]);
  if (mode !== 'fill') return;
  ctx.save();
  ctx.beginPath();
  D.skin.tubePath(ctx, lg.pts, lg.wl.map((w) => w + 0.5));
  ctx.clip();
  const n = lg.pts.length;
  const g = ctx.createLinearGradient(...lg.pts[0], ...lg.pts[n - 1]);
  g.addColorStop(0, flashed(a, side === 'F' ? L.cream[3] : L.cream[2]));
  g.addColorStop(1, flashed(a, side === 'F' ? L.cream[2] : L.cream[1]));
  ctx.fillStyle = g;
  ctx.fillRect(-500, -500, 1000, 1000);
  // soft umber chevrons down the leg, the owl's barring
  for (let i = 2; i < n - 1; i += 2) {
    const p0 = lg.pts[i];
    const p1 = lg.pts[i + 1] ?? p0;
    const d = [p1[0] - p0[0], p1[1] - p0[1]];
    const l = Math.hypot(...d) || 1;
    const nx = -d[1] / l;
    const ny = d[0] / l;
    const hw = lg.wl[i] * 0.4;
    line(ctx, [[p0[0] + nx * hw, p0[1] + ny * hw], [p0[0] + (d[0] / l) * 0.8, p0[1] + (d[1] / l) * 0.8], [p0[0] - nx * hw, p0[1] - ny * hw]], rgbaOf(L.feather[2], 0.35), 0.5);
  }
  line(ctx, lg.pts.slice(Math.round(n * 0.3), n - 1).map(([x, y]) => [x + 0.5, y]), 'rgba(255,255,255,0.4)', 0.7);
  ctx.restore();
}
// ---------- Her breeches (2026-11-29, in place of the skirt): puffed owl "trousers" of tawny feathers to
// the knee, like the feathered legs of an owl, barred with soft umber chevrons, gathered at the knee in a
// midnight cuff with a brass button; her cream feathered shins and owl feet below ----------
function breeches(ctx, a, mode, D, side) {
  const lg = a.blShapes?.[`leg${side}`];
  if (!lg) return;
  const { pts, wl, knee } = lg;
  let ki = 0;
  for (let i = 1; i < pts.length; i++) if (Math.hypot(pts[i][0] - knee[0], pts[i][1] - knee[1]) < Math.hypot(pts[ki][0] - knee[0], pts[ki][1] - knee[1])) ki = i;
  const end = Math.min(pts.length - 1, ki + 1);
  const P = pts.slice(0, end + 1);
  const n = P.length;
  // (the puff: fullest low on the thigh, gathered in at the knee)
  const W = P.map((p, i) => {
    const u = i / (n - 1);
    return wl[i] * (1.2 + 0.8 * Math.sin(Math.PI * Math.min(1, u ** 0.8 * 1.04)));
  });
  const near = side === 'N';
  const cols = near ? L.tawny : L.tawny.slice(1).concat(['#4a2814']);
  D.skin.tubePath(ctx, P, W);
  paint(ctx, a, mode, cols[2]);
  // the cuff at the knee
  const e0 = P[n - 2];
  const e1 = P[n - 1];
  const dl = Math.hypot(e1[0] - e0[0], e1[1] - e0[1]) || 1;
  const dx = (e1[0] - e0[0]) / dl;
  const dy = (e1[1] - e0[1]) / dl;
  const cw = W[n - 1] * 0.92;
  // (a flat band across the leg, its ends softly rounded, never a disc)
  const cuff = () => {
    const hw = cw * 0.5;
    const h = 0.8;
    const pa = (u, v) => [e1[0] - dy * u * hw + dx * v * h, e1[1] + dx * u * hw + dy * v * h];
    ctx.beginPath();
    ctx.moveTo(...pa(-1, -1));
    ctx.lineTo(...pa(1, -1));
    ctx.quadraticCurveTo(...pa(1.18, 0), ...pa(1, 1));
    ctx.lineTo(...pa(-1, 1));
    ctx.quadraticCurveTo(...pa(-1.18, 0), ...pa(-1, -1));
    ctx.closePath();
  };
  if (mode !== 'fill') {
    cuff();
    paint(ctx, a, mode, L.tunic[1]);
    return;
  }
  ctx.save();
  D.skin.tubePath(ctx, P, W);
  ctx.clip();
  // (lit toward the front, soft and round: two smaller tubes laid in lighter tones)
  D.skin.tubePath(ctx, P.map(([x, y]) => [x + 0.5, y]), W.map((w) => w * 0.74));
  ctx.fillStyle = flashed(a, cols[1]);
  ctx.fill();
  D.skin.tubePath(ctx, P.map(([x, y]) => [x + 0.9, y - 0.3]), W.map((w) => w * 0.36));
  ctx.fillStyle = rgbaOf(cols[0], 0.45);
  ctx.fill();
  // the owl's barring: soft umber chevrons in rows down the puff
  for (let i = 2; i < n - 1; i += 2) {
    const p0 = P[i];
    const p1 = P[i + 1] ?? p0;
    const d0 = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) || 1;
    const tx = (p1[0] - p0[0]) / d0;
    const ty = (p1[1] - p0[1]) / d0;
    const hw = W[i] * 0.3;
    for (const k of [-1, 0, 1]) {
      const ox = p0[0] - ty * k * hw * 0.9 * -1;
      const oy = p0[1] + tx * k * hw * 0.9 * -1;
      line(ctx, [[ox - ty * hw * 0.35 - tx * 0.3, oy + tx * hw * 0.35 - ty * 0.3], [ox + tx * 0.5, oy + ty * 0.5], [ox + ty * hw * 0.35 - tx * 0.3, oy - tx * hw * 0.35 - ty * 0.3]], rgbaOf(cols[3], 0.45), 0.4);
    }
  }
  // the gathered folds into the cuff
  for (const k of [-0.5, 0, 0.5]) {
    const b = [e0[0] - dy * k * W[n - 2] * 0.8, e0[1] + dx * k * W[n - 2] * 0.8];
    line(ctx, [[b[0] - dx * 2.6, b[1] - dy * 2.6], [b[0], b[1]]], rgbaOf(cols[3], 0.4), 0.35);
  }
  ctx.restore();
  cuff();
  ctx.fillStyle = flashed(a, near ? L.tunic[1] : L.tunic[2]);
  ctx.fill();
  ctx.save();
  cuff();
  ctx.clip();
  line(ctx, [[e1[0] - dx * 0.4 - dy * cw * 0.5, e1[1] - dy * 0.4 + dx * cw * 0.5], [e1[0] - dx * 0.4 + dy * cw * 0.5, e1[1] - dy * 0.4 - dx * cw * 0.5]], rgbaOf(L.tunic[0], 0.6), 0.3);
  ctx.restore();
  // a brass buckle on its outer side (2026-11-29, "very detailed"): a small frame, its prong, the strap's end
  const bx = e1[0] - dy * cw * 0.28 - dx * 0.2;
  const by = e1[1] + dx * cw * 0.28 - dy * 0.2;
  ctx.save();
  ctx.translate(bx, by);
  ctx.rotate(Math.atan2(dy, dx) - Math.PI / 2);
  ctx.beginPath();
  ctx.roundRect(-0.75, -0.65, 1.5, 1.3, 0.3);
  ctx.strokeStyle = flashed(a, L.brass[1]);
  ctx.lineWidth = 0.32;
  ctx.stroke();
  line(ctx, [[0, -0.6], [0, 0.6]], flashed(a, L.brass[0]), 0.16);
  line(ctx, [[0.75, -0.3], [1.6, -0.3]], flashed(a, L.tunic[0]), 0.4);
  ctx.restore();
}
function boot(ctx, a, mode, D, side) {
  const fs0 = a.blShapes?.[`foot${side}`];
  if (!fs0) return;
  ctx.save();
  ctx.transform(...fs0.M);
  const c = fs0.pts.reduce((acc, p) => [acc[0] + p[0] / fs0.pts.length, acc[1] + p[1] / fs0.pts.length], [0, 0]);
  const xs = fs0.pts.map((p) => p[0]);
  const ys = fs0.pts.map((p) => p[1]);
  const x0 = Math.min(...xs);
  const x1 = Math.max(...xs);
  const top = Math.min(...ys);
  const bot = Math.max(...ys);
  const len = x1 - x0;
  const by = bot - 1.2;
  // each toe: [root x, angle (0 forward, PI back), length]
  const toes = [[c[0] - len * 0.15, Math.PI - 0.25, len * 0.34], [c[0] - len * 0.05, -0.28, len * 0.5], [c[0] + len * 0.02, 0.04, len * 0.62], [c[0] + len * 0.06, 0.32, len * 0.5]];
  const toeEnd = (tx, an, tl) => [tx + Math.cos(an) * tl, by + Math.sin(an) * tl * 0.35, Math.cos(an), Math.sin(an)];
  const toe = (tx, an, tl) => {
    const [ex, ey, ca] = toeEnd(tx, an, tl);
    ctx.moveTo(tx, by - 1);
    ctx.quadraticCurveTo((tx + ex) / 2, (by + ey) / 2 - 1.2, ex, ey - 0.6);
    ctx.quadraticCurveTo(ex + ca * 0.7, ey + 0.1, ex, ey + 0.7);
    ctx.quadraticCurveTo((tx + ex) / 2, (by + ey) / 2 + 1.1, tx, by + 1);
    ctx.closePath();
  };
  const talon = (tx, an, tl) => {
    const [ex, ey, ca] = toeEnd(tx, an, tl);
    ctx.moveTo(ex, ey - 0.6);
    ctx.quadraticCurveTo(ex + ca * 1.1, ey - 0.4, ex + ca * 1.25, ey + 0.8);
    ctx.quadraticCurveTo(ex + ca * 0.7, ey + 0.5, ex, ey + 0.6);
    ctx.closePath();
  };
  // (the foot itself under the toes, scaled like them, so none of the mannequin's foot shows between them)
  smooth(ctx, fs0.pts.map(([x, y]) => [c[0] + (x - c[0]) * 0.92, c[1] + (y - c[1]) * 0.92]));
  paint(ctx, a, mode, '#b8986a', '#5a4430');
  for (const [tx, an, tl] of toes) {
    ctx.beginPath();
    toe(tx, an, tl);
    paint(ctx, a, mode, '#c8a874', '#5a4430');
    ctx.beginPath();
    talon(tx, an, tl);
    paint(ctx, a, mode, '#5a4a4c', '#3a2e30');
    if (mode !== 'fill') continue;
    const [ex, ey, ca] = toeEnd(tx, an, tl);
    ctx.save();
    ctx.beginPath();
    toe(tx, an, tl);
    ctx.clip();
    const g = ctx.createLinearGradient(0, by - 2, 0, by + 1.4);
    g.addColorStop(0, flashed(a, '#ecd29c'));
    g.addColorStop(1, flashed(a, '#a8885a'));
    ctx.fillStyle = g;
    ctx.fillRect(x0 - 10, by - 3, len + 20, 6);
    // its scales: soft rings across it
    for (const u of [0.35, 0.6, 0.82]) line(ctx, [[mix(tx, ex, u), mix(by, ey, u) - 1], [mix(tx, ex, u) + ca * 0.3, mix(by, ey, u) + 1]], 'rgba(120,90,50,0.4)', 0.22);
    ctx.restore();
    ctx.save();
    ctx.beginPath();
    talon(tx, an, tl);
    ctx.clip();
    line(ctx, [[ex, ey - 0.4], [ex + ca * 0.9, ey - 0.15]], 'rgba(220,210,230,0.6)', 0.22);
    ctx.restore();
  }
  // the fluffy cuff of down at the ankle, over the toes' roots
  const fluff = () => smooth(ctx, [[x0 + len * 0.08, top - 2.2], [c[0] - len * 0.12, top - 4.2], [c[0] + len * 0.1, top - 3.2], [c[0] + len * 0.28, top - 4], [c[0] + len * 0.36, top - 1.2], [c[0] + len * 0.3, by - 0.4], [c[0] + len * 0.04, by + 0.4], [c[0] - len * 0.28, by - 0.2], [x0 + len * 0.04, top + 0.6]]);
  fluff();
  paint(ctx, a, mode, side === 'F' ? L.cream[2] : L.cream[1]);
  if (mode === 'fill') {
    ctx.save();
    fluff();
    ctx.clip();
    glow(ctx, c[0], top - 2, len * 0.5, '#ffffff', 0.6);
    for (const k of [-0.2, 0.08, 0.28]) line(ctx, [[c[0] + k * len - 0.8, by - 1.6], [c[0] + k * len, by - 0.6], [c[0] + k * len + 0.8, by - 1.6]], rgbaOf(L.feather[2], 0.3), 0.35);
    ctx.restore();
  }
  ctx.restore();
}

// ---------- The neck, shaded round ----------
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

// ---------- Her throat: a soft cream ruff of down at her neck, an owl's white throat patch, over the neck
// between the hood's sides ----------
function throat(ctx, a, mode) {
  const nk = a.blShapes?.neck;
  if (!nk) return;
  const n = nk.pts.length - 1;
  const p = nk.pts[Math.round(n * 0.12)];
  const q = nk.pts[Math.round(n * 0.12) + 1];
  const an = Math.atan2(q[1] - p[1], q[0] - p[0]);
  const hw = nk.wl[Math.round(n * 0.4)] / 2 + 1.4;
  ctx.save();
  ctx.translate(...p);
  ctx.rotate(an + Math.PI / 2);
  // (2026-11-29, the player didn't know what the throat patch was: now a soft cream cravat tied at her
  // throat, a small knot with a brass moon pin and two tiers of ruffles falling onto her shirt; x across
  // the throat, y down it)
  // the coat's stand collar (2026-11-29, the player: "now the head is floating"): chocolate, rising round her
  // neck to under her chin and flaring out onto her shoulders, so her head sits on her body; lit along its top
  const collar = () => smooth(ctx, [[-hw * 1.2, -6.4], [hw * 1.2, -6.4], [hw * 1.45, -3.6], [hw * 2.1, -1.6], [hw * 2.5, -0.4], [hw * 1.3, -0.2], [0, -1], [-hw * 1.3, -0.2], [-hw * 2.5, -0.4], [-hw * 2.1, -1.6], [-hw * 1.45, -3.6]]);
  collar();
  paint(ctx, a, mode, L.tunic[1]);
  if (mode === 'fill') {
    ctx.save();
    collar();
    ctx.clip();
    const cg = ctx.createLinearGradient(-hw * 2.6, 0, hw * 2.6, 0);
    cg.addColorStop(0, flashed(a, L.tunic[2]));
    cg.addColorStop(0.6, flashed(a, L.tunic[1]));
    cg.addColorStop(0.85, flashed(a, L.tunic[0]));
    cg.addColorStop(1, flashed(a, L.tunic[1]));
    ctx.fillStyle = cg;
    ctx.fillRect(-hw * 3.2, -8, hw * 6.4, 14);
    // (its fold where it turns from her neck to her shoulders, and gold piping along its top)
    for (const sd of [-1, 1]) line(ctx, [[sd * hw * 1.3, -5], [sd * hw * 1.5, -3.2], [sd * hw * 2.2, -1]], rgbaOf(L.tunic[3], 0.6), 0.45);
    ctx.restore();
    line(ctx, [[-hw * 1.15, -6.2], [hw * 1.15, -6.2]], flashed(a, L.brass[2]), 0.36);
  }
  const knot = () => smooth(ctx, [[-hw * 0.5, -5.6], [hw * 0.5, -5.6], [hw * 0.62, -3.6], [hw * 0.36, -2.4], [-hw * 0.36, -2.4], [-hw * 0.62, -3.6]]);
  // a tier of ruffles: from y0 to y1, half-width w0 at the top, w1 at the hem, `n` rounded scallops
  const tier = (y0, y1, w0, w1, n) => {
    ctx.beginPath();
    ctx.moveTo(-w0, y0);
    ctx.lineTo(w0, y0);
    ctx.quadraticCurveTo(w1 * 0.95, mix(y0, y1, 0.5), w1, y1);
    for (let i = n; i > 0; i--) {
      const x0 = mix(-w1, w1, i / n);
      const x1 = mix(-w1, w1, (i - 1) / n);
      ctx.quadraticCurveTo((x0 + x1) / 2, y1 + 0.9, x1, y1);
    }
    ctx.quadraticCurveTo(-w1 * 0.95, mix(y0, y1, 0.5), -w0, y0);
    ctx.closePath();
  };
  const tiers = [[-2, 1.6, hw * 0.5, hw * 1.05, 4], [-2.8, -0.4, hw * 0.44, hw * 0.8, 3]];
  // (its part, cravat: the ruffles and knot swing about the knot)
  ctx.save();
  aboutPivot(ctx, 0, -4.4, a.parts?.cravat ?? 0);
  for (const [y0, y1, w0, w1, nn] of tiers) {
    tier(y0, y1, w0, w1, nn);
    paint(ctx, a, mode, L.cream[1]);
    if (mode !== 'fill') continue;
    ctx.save();
    tier(y0, y1, w0, w1, nn);
    ctx.clip();
    const g = ctx.createLinearGradient(-w1, 0, w1, 0);
    g.addColorStop(0, flashed(a, L.cream[2]));
    g.addColorStop(0.55, flashed(a, L.cream[0]));
    g.addColorStop(1, flashed(a, L.cream[2]));
    ctx.fillStyle = g;
    ctx.fillRect(-w1 - 2, y0 - 1, w1 * 2 + 4, y1 - y0 + 4);
    // its soft folds, fanning from the knot to each scallop's dip
    for (let i = 1; i < nn; i++) {
      const x = mix(-w1, w1, i / nn);
      line(ctx, [[x * 0.3, y0 + 0.6], [x * 0.8, mix(y0, y1, 0.6)], [x, y1 + 0.4]], rgbaOf(L.cream[3], 0.55), 0.3);
    }
    // (2026-11-29, "very detailed") a lace edge: tiny loops along its scalloped hem
    for (let i = 0; i <= nn * 3; i++) {
      const x = mix(-w1, w1, i / (nn * 3));
      ctx.beginPath();
      ctx.arc(x, y1 + 0.35 + Math.abs(Math.sin((i / 3) * Math.PI)) * 0.5, 0.22, 0, TAU);
      ctx.strokeStyle = rgbaOf(L.cream[3], 0.7);
      ctx.lineWidth = 0.1;
      ctx.stroke();
    }
    // a shade under the tier above
    const sg = ctx.createLinearGradient(0, y0, 0, y0 + 2.4);
    sg.addColorStop(0, rgbaOf(L.cream[3], 0.6));
    sg.addColorStop(1, rgbaOf(L.cream[3], 0));
    ctx.fillStyle = sg;
    ctx.fillRect(-w1 - 2, y0, w1 * 2 + 4, 2.4);
    ctx.restore();
  }
  knot();
  paint(ctx, a, mode, L.cream[1]);
  if (mode === 'fill') {
    ctx.save();
    knot();
    ctx.clip();
    glow(ctx, hw * 0.1, -4.4, hw * 0.6, '#ffffff', 0.6);
    ctx.restore();
    // the brass crescent pin on the knot
    ctx.beginPath();
    ctx.arc(0, -4, 1.15, 0, TAU);
    ctx.arc(0.55, -4.35, 0.95, 0, TAU, true);
    ctx.fillStyle = flashed(a, L.brass[1]);
    ctx.fill('evenodd');
    ell(ctx, -0.6, -4.4, 0.25, 0.18);
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.fill();
  }
  ctx.restore();
  ctx.restore();
}

// ---------- Night sparkles (2026-11-29, "rich, never plain"): a slow tilted ring of tiny gold and white
// four-point stars twinkling round her, passing behind and in front of her (drawn in both layers and cross-
// faded, so they never pop); sparkles: how many ----------
function nightSparkles(ctx, a, mode, D, front) {
  if (mode !== 'fill') return;
  const k = clamp(a.parts?.sparkles ?? 1, 0, 3);
  if (k < 0.05) return;
  const t = a.t ?? 0;
  const c = ptOf(a, D, 'torso', [80.7, 76]);
  for (let i = 0; i < 9; i++) {
    const vis = clamp(5 + 4 * k - i, 0, 1);
    const th = t * 0.32 + (i / 9) * TAU;
    const wf = clamp(0.5 + Math.sin(th) * 3, 0, 1);
    const x = c[0] + Math.cos(th) * 26;
    const y = c[1] + Math.sin(th) * 7 - 4 + Math.sin(t * 0.8 + i * 1.9) * 5;
    const tw = 0.5 + 0.5 * Math.sin(t * 3 + i * 2.1);
    const al = vis * tw * (front ? wf : 1 - wf) * 0.9;
    const r = (0.6 + (i % 3) * 0.25) * (0.7 + tw * 0.4);
    glow(ctx, x, y, r * 3, i % 2 ? '#fff2b0' : '#ffffff', al * 0.35);
    ctx.beginPath();
    for (let q = 0; q < 8; q++) {
      const an = (q / 8) * TAU;
      const rr = q % 2 ? r * 0.25 : r;
      ctx.lineTo(x + Math.cos(an) * rr, y + Math.sin(an) * rr);
    }
    ctx.closePath();
    ctx.fillStyle = i % 2 ? `rgba(255,236,160,${al.toFixed(2)})` : `rgba(255,255,255,${al.toFixed(2)})`;
    ctx.fill();
  }
}

// ---------- Her parts rig (2026-11-29, the player: "rig pretty much everything for easier animations") ----------
// Every loose piece, by name, each on its own spring (bossart/parts.js says how to drive them). Angles in
// radians about the part's own root, + clockwise on screen unless the doc says otherwise.
export const NQ_PARTS = makeParts({
  // (2026-11-30, more bones, as Lady Chanterelle's, and pinned the same way: hair stiff and well damped, only
  // stirring; the tufts settle quickly)
  tuftL: { k: 170, z: 0.45, min: -0.4, max: 0.4, chain: 2, lag: 0.4, seg: 0.1, doc: 'left ear tuft, two joints up from her crown; - leans out, + droops in' },
  tuftR: { k: 170, z: 0.45, min: -0.4, max: 0.4, chain: 2, lag: 0.4, seg: 0.1, doc: 'right ear tuft, two joints; + leans out, - droops in' },
  sideL: { k: 130, z: 0.6, min: -0.09, max: 0.09, chain: 3, lag: 0.35, seg: 0.06, doc: 'left side lock: three joints down from her temple' },
  sideR: { k: 130, z: 0.6, min: -0.09, max: 0.09, chain: 3, lag: 0.35, seg: 0.06, doc: 'right side lock: three joints down from her temple' },
  fringe: { k: 150, z: 0.6, min: -0.1, max: 0.1, doc: 'the crown and bangs about her crown' },
  backHair: { k: 120, z: 0.65, min: -0.06, max: 0.06, doc: 'the bob behind her head about her crown' },
  ...Object.fromEntries([0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => [`fr${i}`, { k: 170 + (i % 4) * 12, z: 0.6, min: -0.07, max: 0.07, chain: 2, lag: 0.35, seg: 0.05, doc: `fringe lock ${i}: two joints, root to tip` }])),
  ...Object.fromEntries([0, 1, 2, 3, 4, 5].map((i) => [`bh${i}`, { k: 120 + (i % 3) * 10, z: 0.65, min: -0.045, max: 0.045, chain: 3, lag: 0.3, seg: 0.035, doc: `back lock ${i}: three joints, crown to curled tip` }])),
  wristN: { k: 120, z: 0.55, min: -0.3, max: 0.3, doc: 'her near wrist tipping the hand toward (+) or away (-)' },
  wristF: { k: 120, z: 0.55, min: -0.3, max: 0.3, doc: 'her far wrist tipping the hand toward (+) or away (-)' },
  twistN: { k: 100, z: 0.6, min: -0.5, max: 0.5, doc: 'her near forearm twisting, turning the hand' },
  twistF: { k: 100, z: 0.6, min: -0.5, max: 0.5, doc: 'her far forearm twisting, turning the hand' },
  glasses: { k: 140, z: 0.35, min: -0.5, max: 0.5, doc: 'glasses tilt about her nose' },
  glassesY: { k: 120, z: 0.4, min: -2, max: 4, doc: 'glasses slide, head units, + down her nose' },
  cravat: { k: 80, z: 0.3, min: -0.6, max: 0.6, doc: 'the cravat ruffles swinging about the knot' },
  tail: { k: 48, z: 0.5, min: -0.6, max: 0.6, chain: 3, lag: 0.45, seg: 0.16, doc: 'the tail fan: three joints along it (tail, tail#1, tail#2)' },
  coat: { k: 30, z: 0.42, min: -8, max: 8, doc: 'the coat tails swing, units sideways at the hem' },
  wingF: { k: 90, z: 0.5, min: -0.5, max: 1.2, chain: 2, lag: 0.5, seg: 0.3, doc: 'far wing, + spreads out and back; wingF#1 its flight feathers bending at the coverts' },
  wingN: { k: 90, z: 0.5, min: -0.5, max: 1.2, chain: 2, lag: 0.5, seg: 0.3, doc: 'near wing, + spreads out and back; wingN#1 its flight feathers bending' },
  cape: { k: 100, z: 0.45, min: -0.6, max: 0.6, chain: 6, lag: 0.6, seg: 0.3, doc: 'the capelet row: six feathers along it, each lifting (+) a beat after the last' },
  cuffN: { k: 140, z: 0.45, min: -0.4, max: 0.6, doc: 'her near feather cuff fluffing out (+)' },
  cuffF: { k: 140, z: 0.45, min: -0.4, max: 0.6, doc: 'her far feather cuff fluffing out (+)' },
  staff: { k: 80, z: 0.7, min: -2, max: 2, doc: 'the staff turned in her fist' },
  // (its swing a little quicker and better damped than it was: at k 18 it rang at the very pace of her stride,
  // her steps rocking it up into her face, 2026-11-30)
  lamp: { k: 34, z: 0.42, min: -1.4, max: 1.4, doc: 'the lantern swinging on its hook' },
  glow: { k: 30, z: 0.6, min: 0, max: 3, rest: 1, doc: 'the lantern light strength (1 normal)' },
  whistle: { k: 22, z: 0.22, min: -0.9, max: 0.9, doc: 'the whistle swinging on its chain from her top button' },
  braid: { k: 90, z: 0.55, min: -0.2, max: 0.2, chain: 3, lag: 0.4, seg: 0.08, doc: 'her slim braid: three joints down from her temple' },
  sparkles: { k: 14, z: 0.9, min: 0, max: 3, rest: 1, doc: 'the ring of night sparkles round her (1 normal)' },
  glassChain: { k: 18, z: 0.22, min: -1, max: 1, doc: "the glasses' bead chain swaying (+ forward)" },
});

// ---------- Pose ----------
function jolt(m, a, st, dt) {
  const walk = clamp(a.walkW ?? 0, 0, 1);
  const U = a.tknightquillU ?? 0;
  const prev = st.nqJU ?? U;
  st.nqJU = U;
  let kick = 0;
  if (walk > 0.25 && Math.floor(U * 2) !== Math.floor(prev * 2)) kick += 3 * walk;
  const hurt = a.hurtAgo ?? 9;
  if (hurt < (st.nqJH ?? 9) - 0.02) kick += 5;
  st.nqJH = hurt;
  st.nqJV = (st.nqJV ?? 0) + kick;
  return clamp(spring(st, 'nqJ', 0, 170, 9.5, dt), -1, 1);
}
// her casts' poses (world/nightquill.js), and those a cutscene can ask her to act out by name
// (snooze onward are her entrance's own moves, 2026-11-30)
const CASTS = ['hook', 'sweep', 'gaze', 'wings', 'shutter', 'swoop', 'swoophi', 'rounds', 'doze', 'yawn', 'plant', 'snooze', 'stir', 'peek', 'jolt', 'compose', 'swivel', 'lanternout', 'leanin', 'scold', 'lonely', 'halfyawn', 'blowout'];
const SCENE_POSES = new Set(CASTS);
function pose(m, a, out) {
  const st = (a.mo.rig ??= {});
  const dt = clamp(a.dt ?? 0, 0, 0.05);
  const t = a.t ?? 0;
  const now = a.now ?? t;
  const dead = m.hp <= 0;
  const hurt = (a.hurtAgo ?? 9) < 0.45;
  const q = { face: 'sleepy', jig: 0, sway: 0 };
  a.nq = q;
  const walk = clamp(a.walkW ?? 0, 0, 1);
  const fighting = !dead && (m.fightTest || (m.aggroUntil ?? 0) > now || now - (m.attackAt ?? -99) < 4 || (a.hurtAgo ?? 9) < 3 || Boolean(m.cast) || Boolean(m.castTest));
  const fwant = fighting ? 1 - walk * 0.7 : 0;
  st.nqFW = Number.isFinite(st.nqFW) ? st.nqFW + clamp(fwant - st.nqFW, -dt * 2.2, dt * 1.6) : fwant;
  const fw = e2(st.nqFW);
  const calm = (1 - walk) * (dead ? 0 : 1) * (1 - fw);
  const go = (p, k) => {
    if (k > 0.001) for (const [ch, v] of Object.entries(p)) out[ch] = (out[ch] ?? 0) + (v - (out[ch] ?? 0)) * k;
  };
  const br = Math.sin(t * 1.4);
  let face = null;
  let hands = null;
  // (idle: held upright beside her, the lantern up by her shoulder)
  let staffGoal = -0.45;
  // Out of a fight: standing her watch, the staff upright in her near hand, the far hand relaxed; her eyes
  // heavy; every so often she nods off, her head sinking slowly, and jolts awake with a start
  go({ shF: 6, elF: -12, shN: -10 + br * 1.2, elN: -64, hwN: 4, head: -2 + br * 0.8, chest: -br * 0.6, wing: 3 + br * 2 }, calm);
  const cu = ((t + (m.uid % 5) * 1.7) % 12 + 12) % 12;
  const nod = hold(cu, 5, 7.6, 8.4, 8.6) * calm;
  const jolt2 = hold(cu, 8.5, 8.65, 9.3, 9.9) * calm;
  go({ head: 14, tilt: 3, chest: 4, shF: 10, elF: -6 }, nod);
  go({ head: -8, tilt: -2, wing: 14 }, jolt2);
  if (nod > 0.3) face = nod > 0.8 ? 'drowsy' : 'sleepy';
  if (jolt2 > 0.3) face = 'alert';
  const yawn = hold(cu, 1.4, 1.8, 2.8, 3.3) * calm;
  go({ head: -6, shF: -150, elF: -60, tilt: -2 }, yawn);
  if (yawn > 0.4) {
    face = 'yawn';
    hands = { F: 'relaxed', N: 'grip' };
  }
  // Walking (2026-11-30, the player: "the walk cycle needs to be improved it looks stiff"): an owl's
  // unhurried patrol, timed to her own steps (the gait's phase, never the clock): her body rolls a little
  // over each foot as it takes her weight (a soft waddle), dips as it lands and rises as she passes over
  // it, her head riding level a beat behind; her staff walks with her, swung forward and planted with each
  // far step, the lantern swaying from it; her free arm swings easy and loose against her stride; her
  // folded wings and feathers lift with each footfall
  const wk = walk * (dead ? 0 : 1);
  const gp = (a.tknightquillU ?? 0) * TAU;
  // (taking her arms over quickly as the walk eases in: the plain walk's arm swing showing through at half
  // weight lurched her staff out as she set off)
  const wkA = Math.min(1, wk * 2.2);
  if (wk > 0.001) {
    const roll = Math.sin(gp);
    const land = Math.cos(gp * 2);
    const swing = Math.cos(gp - 0.2);
    const plant = Math.sin(gp - 0.5);
    go({
      tilt: 3.5 + roll * 3.4,
      pelvis: roll * 5,
      waist: -roll * 3.2,
      chest: -Math.sin(gp - 0.5) * 2.4 + 1,
      neckR: roll * 2,
      head: -2 - Math.sin(gp - 0.9) * 2.4 + land * 0.8,
      lift: -0.008 + land * 0.011,
      turnC: -swing * 0.06,
      turnP: swing * 0.05,
    }, wk);
    go({
      shF: 8 - swing * 22,
      elF: -16 - (1 - Math.cos(gp - 0.6)) * 9,
      hwF: -6 + swing * 6,
      shrugF: 1.5 - swing * 1.2,
      shN: -18 + plant * 3.5,
      elN: -60 - plant * 2.5,
      hwN: 4,
      shrugN: 1.5 + swing * 1,
      wing: 6 + Math.max(0, land) * 5,
    }, wkA);
    // (her staff walks with her like a walking stick: swung forward with each far step, then drawn back
    // to her side as it plants; always forward of her idle hold, never back toward her face)
    staffGoal = mix(staffGoal, -0.42 + (0.5 + 0.5 * plant) * 0.2, wkA);
    hands ??= wk > 0.5 ? { N: 'grip', F: 'loose' } : null;
  }
  // Fight idle: alert, the staff held out before her, the lantern raised to see you; wings half open
  if (fw > 0.01) {
    const fb = t * (TAU / 1.6);
    go({ shN: -58 + Math.sin(fb) * 6, elN: -48, shF: -30, elF: -40, tilt: -2 + Math.sin(fb) * 1.2, head: -3, wing: 12 + Math.sin(fb) * 4 }, fw);
    face = 'stern';
    hands = { F: 'open', N: 'grip' };
    staffGoal = 0.35 + Math.sin(fb) * 0.05;
    const fu = (((t + (m.uid % 3) * 2.1) % 8) + 8) % 8;
    const hoot = hold(fu, 4.6, 4.8, 5.6, 6) * fw;
    go({ head: -8, wing: 22, chest: -3 }, hoot);
    if (hoot > 0.4) face = 'hoot';
  }
  // The basic attack: the staff drawn back, then swept round at you
  const ap = a.ph ?? { antic: 0, strike: 0 };
  if (!dead && ap.antic > 0.01) {
    go({ shN: 24, elN: -90, tilt: -6, head: -6, x: -0.012, wing: 24 }, ap.antic);
    face = 'stern';
    staffGoal = -0.8;
  }
  if (!dead && ap.strike > 0.01) {
    go({ shN: -96, elN: -10, tilt: 8, head: 2, x: 0.025, fxN: 0.08, wing: 8 }, ap.strike);
    face = 'alert';
    staffGoal = 1.1;
  }
  // (2026-11-30, a lazy owl's end lag: after the swing she follows through and sags, the crook drooping, her
  // eyes heavy, before she gathers herself back up)
  const swingLag = !dead && (ap.since ?? -1) >= 0 ? hold(ap.since, 0.18, 0.5, 1.05, 1.7) * (1 - (ap.strike ?? 0)) : 0;
  if (swingLag > 0.01) {
    go({ shN: -62, elN: -34, head: 10, tilt: 6, chest: 5, drop: 0.035, wing: 2, shF: 12, elF: -8, x: 0.012 }, swingLag);
    staffGoal = mix(staffGoal, 0.7, swingLag);
    if (swingLag > 0.5) face = 'drowsy';
  }
  // ---------- Her casts (world/nightquill.js) and a cutscene's own moments (2026-11-30): each its own pose on
  // its own weight, each weight on its own soft spring (a pose arrives with a small bounce and leaves gently;
  // one cast never swaps under another still fading). Each: an anticipation, the beat, a settle. Her small
  // bones are cued with each (cue): her wrists and forearms, her cuffs, her capelet's feathers, her wing tips. ----------
  const W = (key, goal, k = 46, zz = 0.62) => spring(st, `nqW_${key}`, goal, k, 2 * Math.sqrt(k) * zz, dt);
  const cue = {};
  const addCue = (k, v, w = 1) => {
    cue[k] = (cue[k] ?? 0) + v * w;
  };
  // (her entrance's moves also steer her parts (addPg: the glasses, her feathers, the lantern), her gaze and her
  // mouth; a kick given once per move)
  const pg = {};
  const addPg = (k, v, w = 1) => {
    pg[k] = (pg[k] ?? 0) + v * clamp(w, 0, 1);
  };
  let lookGoal = null;
  let mouthGoal = null;
  // (her staff's angle is turned in her fist, so set with her arm: this keeps it upright for any arm, measured on
  // her rig 2026-11-30)
  const upright = (sh, el) => ((0.83 * -(sh + el) - 87.4) * Math.PI) / 180;
  const kickOnce = (id, part, v) => {
    const key = `nqK_${id}_${m.cine?.act?.at ?? 0}`;
    if (st[key]) return;
    st[key] = true;
    NQ_PARTS.kick(st, part, v);
  };
  let castWant = null;
  let ccu = 0;
  if (!dead && m.cast && m.castPose) {
    castWant = m.castPose;
    ccu = clamp((now - m.cast.t0) / Math.max(0.2, m.cast.dur), 0, 1);
  } else if (!dead && m.phaseAt != null && now - m.phaseAt < 1.6) {
    castWant = (m.mech?.phase ?? 1) >= 3 ? 'yawn' : 'shutter';
    ccu = (now - m.phaseAt) / 1.6;
  } else if (!dead && m.castTest) {
    castWant = m.castTest;
    ccu = ((now * 0.3) % 1 + 1) % 1;
  } else if (!dead && m.cine?.act && SCENE_POSES.has(m.cine.act.move) && now >= m.cine.act.at && now < m.cine.act.at + m.cine.act.dur + (m.cine.act.hold ?? 0)) {
    castWant = m.cine.act.move;
    ccu = Math.min(1, (now - m.cine.act.at) / Math.max(0.2, m.cine.act.dur));
  }
  let glowGoal = null;
  let wingsOut = 0;
  let castLate = 0;
  for (const name of CASTS) {
    // (arriving softly, leaving slowly: a lazy owl lets a pose go in her own time)
    const w = castWant === name ? W(`c_${name}`, 1, 30, 0.72) : W(`c_${name}`, 0, 14, 0.85);
    if (Math.abs(w) < 0.002) continue;
    const u = castWant === name ? ccu : 1;
    const early = e2(u / 0.25);
    const late = e2((u - 0.62) / 0.28);
    const A = (pa, pb, k) => {
      const o = {};
      for (const key of new Set([...Object.keys(pa), ...Object.keys(pb)])) o[key] = mix(pa[key] ?? 0, pb[key] ?? 0, k);
      return o;
    };
    let P = null;
    let f = null;
    let h = null;
    if (name === 'hook') {
      // the crook drawn back over her shoulder, the lantern swinging behind it; then swung round and down
      P = A({ shN: 62, elN: -96, tilt: -8, head: -6, chest: -3, turnC: -0.26, wing: 22, drop: 0.03, shF: -20, elF: -50 }, { shN: -96, elN: -18, tilt: 10, head: 3, chest: 3, x: 0.03, turnC: 0.2, wing: 6, fxN: 0.1, shF: 10, elF: -30 }, late);
      staffGoal = mix(-0.95, 1.2, late);
      f = late > 0.3 ? 'hoot' : 'stern';
      h = { N: 'clutch', F: late > 0.3 ? 'open' : 'claw' };
      addCue('twistN', -0.3 + late * 0.6, w);
      addCue('wristN', -0.2 + late * 0.4, w);
      addCue('cuffN', late * 0.5, w);
    } else if (name === 'sweep') {
      // the lantern held out at arm's length and swept slowly round from behind her to before her, her body
      // turning with it, her eyes on the light
      const sw = e2((u - 0.18) / 0.72);
      P = { shN: mix(18, -88, sw), elN: mix(-64, -26, sw), turnC: mix(-0.35, 0.3, sw), turnP: mix(-0.15, 0.12, sw), tilt: mix(-5, 6, sw), head: mix(-3, 2, sw), neckR: mix(-10, 8, sw), wing: 16, shF: -26, elF: -60, fyN: 0.06 * Math.sin(Math.PI * sw) };
      staffGoal = mix(-0.3, 0.7, sw);
      glowGoal = 1 + 1.4 * early;
      f = 'stern';
      h = { N: 'clutch', F: 'open' };
      addCue('wristN', mix(-0.15, 0.25, sw), w);
      addCue('twistN', mix(0.2, -0.3, sw), w);
    } else if (name === 'gaze') {
      // her head swivels right round, one way then the other (an owl's turn), hooting; then snaps front, eyes
      // wide as they flash
      const swiv = Math.sin(u * TAU * 1.5) * (1 - late);
      P = { neckR: swiv * 26, head: -4 + Math.abs(swiv) * 10 - late * 8, tilt: swiv * 4, chest: -2, wing: 10 + late * 22, shF: -10, elF: -70, shN: -40, elN: -60 };
      f = late > 0.2 ? 'alert' : 'hoot';
      h = { N: 'grip', F: 'hush' };
      addCue('cape', late * 0.5, w);
    } else if (name === 'wings') {
      // wings flung wide, up on her toes, every feather shaken out
      const fl = Math.sin(u * TAU * 3) * (1 - late) * early;
      P = { wing: 44 + fl * 6, shN: -42, elN: -40, shF: -48, elF: -30, lift: 0.035 * early, toeN: 10 * early, toeF: 10 * early, head: -6, chest: -4, tilt: -2 };
      wingsOut = 1.1 * early * (1 - late * 0.4) + fl * 0.15;
      f = 'hoot';
      h = { N: 'grip', F: 'open' };
      addCue('cape', 0.4 * early + fl * 0.3, w);
      addCue('cuffF', 0.5 * early, w);
    } else if (name === 'shutter') {
      // the lantern brought close to her face, her far hand reaching round to shutter it; the light dies
      P = { shN: -34, elN: -118, shF: -72 * early, elF: -64, reachF: 2 * early, head: 4 * early, tilt: 3, chest: 2, wing: 4 };
      staffGoal = 0.2;
      glowGoal = mix(1.2, 0.12, late);
      f = late > 0.4 ? 'sleepy' : 'stern';
      h = { N: 'clutch', F: late > 0.2 ? 'clutch' : 'open' };
      addCue('wristF', 0.25 * early, w);
      addCue('twistF', -0.3 * late, w);
    } else if (name === 'swoop' || name === 'swoophi') {
      // a crouch, then up off her feet with her wings spread, leaning into the swoop, and down again
      const hi = name === 'swoophi';
      const crouch = e2(u / 0.3) * (1 - e2((u - 0.3) / 0.12));
      const air = Math.sin(Math.PI * clamp((u - 0.36) / 0.5, 0, 1));
      P = { drop: 0.12 * crouch, tilt: 8 * crouch + 18 * air, hop: (hi ? 0.38 : 0.2) * air, wing: 14 + 40 * air, shN: -30 - 30 * air, elN: -50, shF: -40 * air, elF: -40, fyN: 0.2 * air, fyF: 0.24 * air, head: -6 * air };
      wingsOut = 1.15 * air;
      f = air > 0.3 ? 'alert' : 'stern';
      h = { N: 'grip', F: 'open' };
      addCue('cape', 0.5 * air, w);
      addCue('tail', -0.3 * air, w);
    } else if (name === 'rounds') {
      // her lantern raised high, her head following its beam as it sweeps the floor; her far hand shading
      // her eyes
      const sc = Math.sin(u * TAU * 1.2);
      P = { shN: -150, elN: -22, shF: -100, elF: -128, head: 2 + sc * 3, neckR: sc * 18, tilt: sc * 3, turnC: sc * 0.15, wing: 12, lift: 0.02 };
      staffGoal = 1.15 + sc * 0.12;
      glowGoal = 2.4;
      f = 'alert';
      h = { N: 'clutch', F: 'hush' };
      addCue('wristN', sc * 0.2, w);
    } else if (name === 'doze') {
      // she nods off on her feet: sinking, swaying, her head dropping in nods; then HOO! she snaps awake,
      // wings flaring, the staff thumped down
      const sl = e2(u / 0.3) * (1 - late);
      const nod = Math.max(0, Math.sin(u * TAU * 2.2)) * sl;
      P = A({ drop: 0.07 * sl, head: 14 * sl + nod * 8, tilt: 4 * sl + Math.sin(u * TAU) * 2 * sl, chest: 5 * sl, wing: -6 * sl, shN: -20, elN: -50, shF: 8, elF: -10, x: Math.sin(u * TAU * 0.8) * 0.01 * sl }, { head: -10, tilt: -3, chest: -5, wing: 50, shN: -60, elN: -40, shF: -60, elF: -30, fyN: -0.05, hop: 0.06 }, late);
      wingsOut = late * 1.2;
      staffGoal = mix(-0.2, 0.1, late);
      glowGoal = mix(0.6, 2.6, late);
      f = late > 0.2 ? 'hoot' : sl > 0.6 ? 'sleepy' : 'drowsy';
      h = { N: late > 0.2 ? 'clutch' : 'loose', F: late > 0.2 ? 'claw' : 'loose' };
      addCue('cape', late * 0.6, w);
      addCue('cuffN', late * 0.5, w);
      addCue('cuffF', late * 0.5, w);
    } else if (name === 'yawn') {
      // a huge stretch: arms and wings up, head back, a yawn that rolls right through her
      const y0 = Math.sin(Math.PI * clamp(u / 0.85, 0, 1));
      P = { shF: -160 * y0, elF: -30, shN: -120 * y0 - 20, elN: -40, head: -14 * y0, chest: -6 * y0, tilt: -2, wing: 34 * y0, toeN: 8 * y0, toeF: 8 * y0, lift: 0.02 * y0 };
      wingsOut = 0.6 * y0;
      f = y0 > 0.3 ? 'yawn' : 'drowsy';
      h = { N: 'grip', F: 'loose' };
      addCue('wristF', -0.3 * y0, w);
    } else if (name === 'plant') {
      // the staff raised high, then planted, its lantern set down: the last light
      P = A({ shN: -150, elN: -30, head: -6, chest: -3, wing: 20, shF: -30, elF: -60, tilt: -3 }, { shN: -42, elN: -14, head: 4, chest: 3, drop: 0.07, tilt: 6, wing: 10, shF: 6, elF: -20, fyN: -0.04 }, late);
      staffGoal = mix(0.9, -0.6, late);
      glowGoal = mix(1.6, 2.8, late);
      f = late > 0.3 ? 'stern' : 'alert';
      h = { N: 'clutch', F: 'open' };
      addCue('cuffN', late * 0.4, w);
    } else if (name === 'snooze' || name === 'stir' || name === 'peek') {
      // ---- Her entrance (2026-11-30, the player: "the boss posing is so bad and doesnt fit her personality";
      // remade lazy: she moves as little as she can, and only bursts into motion when startled) ----
      // Fast asleep on her feet, her whole weight leant on her crook, her cheek squished against it (her legs
      // kept straight and together: a crouch or a bent knee splays them into an X, the player, 2026-11-30),
      // the lantern dangling dim; fluffed up for sleep like a real owl, her capelet and cuffs swelling and
      // settling with each slow breath, swaying a little. (Held as long as the scene likes, on its own clock.)
      // stir: the first bell doesn't wake her: an ear tuft twitches and she snuggles her cheek back into the
      // crook with a mumble. peek: the second bell: one eye opens to check (an owl's way) and looks about with
      // just that eye, her head lifting off the crook; then the other eye snaps open.
      const tt = now - (m.cine?.act?.at ?? now);
      const bre = Math.sin(tt * 1.4);
      const nd = Math.max(0, Math.sin(tt * 0.7 - 1.2)) ** 3;
      const pk = name === 'peek';
      const up = pk ? e2((u - 0.08) / 0.3) : 0;
      const k = (name === 'snooze' ? e2(tt / 1.2) : 1) * (1 - up * 0.55);
      P = { x: 0.035 * k + Math.sin(tt * 0.5) * 0.004, tilt: (3.5 + nd * 1.5) * k + Math.sin(tt * 0.5) * 1, pelvis: 1.4 * k, waist: 1 * k, chest: (2.5 + bre * 1.2) * k, head: (12 + nd * 5 + bre * 1.2) * k, neckR: 9 * k, shN: 12, elN: -72, hwN: 6, shF: 16, elF: -10, wing: -6 + bre * 2, shrugN: -2, shrugF: -3 };
      // (the crook upright before her, her head tipped onto it: its angle is turned in her fist, so it's set with
      // her forearm)
      staffGoal = -0.8;
      glowGoal = 0.45 + up * 0.5;
      f = 'asleep';
      h = { N: 'grip', F: 'loose' };
      addPg('cape', (0.28 + bre * 0.12) * k, w);
      addPg('cuffN', 0.22 + bre * 0.08, w);
      addPg('cuffF', 0.22 + bre * 0.08, w);
      addPg('sparkles', -0.5, w);
      addPg('glasses', 0.1 * k, w);
      addPg('glassesY', 1.2 * k, w);
      if (name === 'stir') {
        // the tuft twitch, then a snuggle: her cheek rubbed back into the crook, a sleepy mumble
        const sn = hold(u, 0.3, 0.42, 0.72, 0.9);
        P.neckR += Math.sin(u * TAU * 3) * 4 * sn + 3 * sn;
        P.head += Math.sin(u * TAU * 3 + 1) * 2 * sn;
        P.shrugN -= 2 * sn;
        if (u > 0.1 && u < 0.3) kickOnce('stir', 'tuftR', 6);
        if (sn > 0.3 && castWant === name) mouthGoal = Math.sin(u * TAU * 5) > 0 ? 'say-m' : 'small';
      }
      if (pk) {
        if (u > 0.05 && u < 0.2) kickOnce('peek1', 'tuftL', -5);
        if (u > 0.66 && u < 0.8) kickOnce('peek2', 'tuftR', 7);
        f = u < 0.1 ? 'asleep' : u < 0.66 ? 'peek' : 'alert';
        if (castWant === name) lookGoal = u < 0.66 ? [Math.sin((u - 0.1) * TAU * 1.3) * 0.7, 0.05] : [0, 0];
        P.head -= 6 * up;
        P.neckR -= 9 * up;
      }
    } else if (name === 'jolt') {
      // the startle: a little hop off her heels, feathers and tufts on end, her glasses knocked crooked; the
      // crook slips from her grip and she fumbles it, spinning, reaching after it with both hands, and catches it
      // just in time, hunched over it, eyes wide (her glasses still askew: she'll see to them in a moment)
      const hopK = Math.sin(Math.PI * clamp(u / 0.2, 0, 1));
      const fum = hold(u, 0.08, 0.16, 0.46, 0.54);
      const caught = e2((u - 0.48) / 0.14);
      const wob = Math.sin(u * TAU * 5.5) * fum;
      P = { hop: 0.07 * hopK, head: -10 * (1 - caught) * (1 - fum) - 4 * fum + 5 * caught, tilt: -4 * hopK + wob * 6 + 4 * caught, x: wob * 0.01, chest: -5 * hopK + 6 * caught, wing: 30 * hopK + 8 * fum, shN: mix(mix(-30, -54 + wob * 16, fum), -22, caught), elN: mix(mix(-60, -60 - wob * 20, fum), -138, caught), shF: mix(mix(-30, -72 - wob * 10, fum), -46, caught), elF: mix(mix(-40, -34, fum), -122, caught), reachF: 1.4 * fum * (1 - caught) + 1.3 * caught, shrugN: 3 * caught, shrugF: 3 * caught, toeN: 8 * hopK, toeF: 8 * hopK };
      wingsOut = 0.7 * hopK;
      // (the crook wobbling wildly in her open hand, then hugged to her chest)
      staffGoal = mix(mix(-0.8, 0.1 + wob * 1.0, fum), 0.8, caught);
      glowGoal = 1.4 + Math.abs(wob) * 0.6;
      f = 'alert';
      h = { N: fum > 0.4 && caught < 0.5 ? 'open' : 'clutch', F: caught > 0.4 ? 'clutch' : 'open' };
      addPg('glasses', 0.42, w);
      addPg('glassesY', 2.6, w);
      addPg('lamp', wob * 0.7, w);
      if (u < 0.15) {
        kickOnce('jolt1', 'tuftL', -9);
        kickOnce('jolt2', 'tuftR', 9);
      }
      addCue('cape', 0.6 * hopK, w);
      addCue('cuffN', 0.5 * hopK, w);
      addCue('cuffF', 0.5 * hopK, w);
    } else if (name === 'compose') {
      // pretending she was awake all along: an owl's shake-out, every feather ruffled up and settled smooth;
      // her glasses nudged back up her nose with the knuckle of her staff hand; then up straight and tall, chin
      // raised, every inch the warden
      const shake = hold(u, 0.02, 0.08, 0.26, 0.34);
      const fix = hold(u, 0.34, 0.46, 0.6, 0.7);
      const tall = e2((u - 0.66) / 0.24);
      const shv = Math.sin(u * TAU * 11) * shake;
      const shN0 = mix(-10, -90, fix);
      const elN0 = mix(-64, -100, fix);
      P = { x: shv * 0.008, tilt: shv * 3 + 2 * shake - 3 * tall, neckR: -shv * 3, head: 2 * shake - 3 * fix - 8 * tall, chest: 2 * shake - 5 * tall, lift: 0.022 * tall + 0.01 * shake, wing: 4 + 6 * tall + shv * 6 + 6 * shake, shN: shN0, elN: elN0, hwN: 4, shF: 6, elF: -14, shrugN: -2 * tall + shv * 2, shrugF: -2 * tall - shv * 2 };
      staffGoal = upright(shN0, elN0);
      f = tall > 0.4 ? 'stern' : fix > 0.4 ? 'drowsy' : 'alert';
      h = { N: 'clutch', F: 'relaxed' };
      const g = 1 - e2((u - 0.48) / 0.14);
      addPg('glasses', 0.42 * g, w);
      addPg('glassesY', 2.6 * g, w);
      addPg('cape', 0.45 * shake + shv * 0.2 - 0.18 * e2((u - 0.3) / 0.1) * (1 - tall), w);
      addPg('cuffN', 0.4 * shake, w);
      addPg('cuffF', 0.4 * shake, w);
      if (u > 0.04 && u < 0.2) {
        kickOnce('sh1', 'tuftL', -6);
        kickOnce('sh2', 'tuftR', 6);
        kickOnce('sh3', 'tail', 1.2);
      }
    } else if (name === 'swivel') {
      // the search, lazily: her feet stay put and her body never turns; only her head goes round, slowly, to
      // look behind her, holds, then creaks back the other way, overshooting the group in front of her, eyes
      // half shut and peering
      const a1 = e2(u / 0.3);
      const back = e2((u - 0.45) / 0.35);
      const rh = a1 * (1 - back) - back * 0.75 * (1 - e2((u - 0.86) / 0.14));
      P = { neckR: rh * 22, head: -2 + Math.abs(rh) * 4, shN: -14, elN: -64, hwN: 4, shF: 8, elF: -14, wing: 2, };
      staffGoal = -0.45;
      f = 'peer';
      if (castWant === name) lookGoal = [rh * 0.9, -0.15 * Math.abs(rh)];
      h = { N: 'grip', F: 'relaxed' };
    } else if (name === 'lanternout') {
      // the lantern held out at arm's length on her crook, toward whatever's out there, without moving her feet;
      // squinting over the top of it
      const e = e2(u / 0.3);
      const bob = Math.sin(u * TAU * 1.2) * 0.04 * e;
      P = { shN: -86 * e - 10, elN: -20 * e - 50 * (1 - e), tilt: 5 * e, x: 0.012 * e, head: 3 * e, chest: 2 * e, shF: 6, elF: -16, wing: 3 };
      staffGoal = mix(-0.45, 0.02 + bob, e);
      glowGoal = 1.9;
      f = 'peer';
      if (castWant === name) lookGoal = [0, 0.1];
      h = { N: 'clutch', F: 'relaxed' };
    } else if (name === 'leanin') {
      // she leans in close, right into the hero's face, her glasses slid down her nose, peering over them;
      // then, oh, there you are: eyes round, tufts up, and she draws back a little
      const lean = e2(u / 0.3) * (1 - 0.5 * e2((u - 0.7) / 0.3));
      const oh = e2((u - 0.55) / 0.1);
      P = { tilt: 17 * lean, x: 0.05 * lean, chest: 7 * lean, head: -7 * lean - 4 * oh, neckR: 6 * lean * (1 - oh), shN: -70, elN: -40, shF: -20 * lean, elF: -40, wing: 4 + 10 * oh };
      staffGoal = 0.25;
      glowGoal = 2.1;
      f = oh > 0.4 ? 'alert' : 'peer';
      if (castWant === name) lookGoal = [0, -0.25 * (1 - oh)];
      h = { N: 'clutch', F: 'relaxed' };
      addPg('glassesY', 2.4 * lean, w);
      if (u > 0.55 && u < 0.7) {
        kickOnce('oh1', 'tuftL', -7);
        kickOnce('oh2', 'tuftR', 7);
      }
    } else if (name === 'scold') {
      // the teacher: one hand on her hip, the crook's hook pointed off at her QUIET HOURS sign and wagged with
      // her words, her chin up; her foot taps twice, then stops (too much effort)
      const e = e2(u / 0.22);
      const tap = u > 0.12 && u < 0.52 ? Math.max(0, Math.sin(((u - 0.12) / 0.4) * TAU * 2)) : 0;
      const wag = Math.sin(u * TAU * 3.5) * hold(u, 0.2, 0.3, 0.8, 0.9);
      P = { shF: 70 * e, elF: -110 * e, reachF: -2.2 * e, shN: -96 * e - 8, elN: -10 * e - 50 * (1 - e), head: -6 * e, chest: -4 * e, tilt: -2 * e, lift: 0.01 * e, wing: 5, toeN: 14 * tap };
      staffGoal = mix(-0.45, 1.32 + wag * 0.1, e);
      glowGoal = 1.2;
      f = 'stern';
      h = { N: 'clutch', F: 'fist' };
    } else if (name === 'lonely') {
      // a quiet moment: she looks up at the moon in the knothole, her capelet and tufts drooping, and hugs her
      // crook to her chest, the lantern held close, swaying a little
      const e = e2(u / 0.35);
      const sw = Math.sin(u * TAU * 0.8) * e;
      P = { head: -18 * e, chest: 4 * e, tilt: (1 + sw * 1.5) * e, shN: -22, elN: -138 * e - 64 * (1 - e), shF: -46 * e, elF: -122 * e - 12 * (1 - e), reachF: 1.3 * e, shrugN: 3 * e, shrugF: 3 * e, wing: -5 * e, neckR: 4 * sw };
      staffGoal = mix(-0.45, 0.8, e);
      glowGoal = 1.3;
      f = 'sleepy';
      if (castWant === name) lookGoal = [0, -0.75 * e];
      h = { N: 'clutch', F: 'clutch' };
      addPg('cape', -0.32 * e, w);
      addPg('cuffN', -0.2 * e, w);
      addPg('cuffF', -0.2 * e, w);
      addPg('tuftL', 0.25 * e, w);
      addPg('tuftR', -0.25 * e, w);
    } else if (name === 'halfyawn') {
      // a big stretch that only gets halfway before she gives up, wings flopping down, too tired to finish; the
      // yawn rolls on regardless, so big her glasses slide down her nose and her tufts droop; then a little
      // shake of the head to wake herself up (her arms are too short to cover her mouth: tried, 2026-11-30)
      const st0 = e2(u / 0.3) * (1 - e2((u - 0.3) / 0.12));
      const flop = hold(u, 0.32, 0.42, 0.56, 0.7);
      const yw = hold(u, 0.08, 0.2, 0.7, 0.8);
      const wake = hold(u, 0.78, 0.82, 0.92, 0.98);
      const shN0 = -70 * st0 - 16;
      const elN0 = -48 - 10 * flop;
      P = { shF: -100 * st0 + 10 * flop, elF: -40 * st0 - 6 * flop, shN: shN0, elN: elN0, head: -10 * st0 + 6 * flop - 4 * yw * (1 - st0), neckR: Math.sin(u * TAU * 9) * 5 * wake, chest: -4 * st0 + 4 * flop, toeN: 6 * st0, toeF: 6 * st0, lift: 0.012 * st0, wing: 30 * st0 - 8 * flop, shrugN: -3 * flop, shrugF: -3 * flop };
      wingsOut = 0.5 * st0 - 0.12 * flop;
      staffGoal = upright(shN0, elN0);
      f = yw > 0.3 ? 'yawn' : wake > 0.2 ? 'alert' : 'drowsy';
      h = { N: 'clutch', F: 'loose' };
      addPg('glassesY', 2.8 * yw, w);
      addPg('glasses', -0.12 * yw, w);
      addPg('tuftL', 0.3 * yw, w);
      addPg('tuftR', -0.3 * yw, w);
      if (u > 0.8 && u < 0.9) {
        kickOnce('wk1', 'tuftL', -6);
        kickOnce('wk2', 'tuftR', 6);
      }
    } else if (name === 'blowout') {
      // Lights out: the lantern lifted to her face, a smug, heavy-lidded look over it; then one soft breath, and
      // the light goes out like a candle's
      const lift = e2(u / 0.35);
      const blow = hold(u, 0.48, 0.54, 0.66, 0.74);
      const shN0 = mix(-10, -30, lift);
      const elN0 = mix(-64, -90, lift);
      P = { shN: shN0, elN: elN0, head: -3 * lift + 4 * blow, chest: -2 * lift + 2 * blow, neckR: 6 * blow, shF: 6, elF: -14, wing: 3, tilt: 3 * blow, x: 0.008 * blow };
      staffGoal = upright(shN0, elN0);
      glowGoal = u < 0.58 ? 1.7 : mix(1.7, 0, e2((u - 0.58) / 0.08));
      f = 'smug';
      if (blow > 0.3 && castWant === name) mouthGoal = 'hoot';
      h = { N: 'clutch', F: 'relaxed' };
      addPg('sparkles', -0.8 * e2((u - 0.6) / 0.1), w);
    }
    if (P) go(P, clamp(w, 0, 1.15));
    if (w > 0.45) {
      if (f) face = f;
      if (h) hands = h;
    }
    castLate = Math.max(castLate, late * clamp(w, 0, 1));
  }
  // ---------- Her end lags (2026-11-30, the player: "she needs few end lags since its a lazy owl"): after a
  // cast she lingers, then slumps out of it, slowly: a sigh and a droop; after a flight or a flurry an eye rubbed
  // with her free hand; after the lantern work she leans on her staff and a small yawn escapes her ----------
  // (her rig notices a cast ending on its own: the pose she was in, and when)
  if (m.cast && m.castPose) st.nqLastCast = m.castPose;
  else if (st.nqLastCast) {
    st.nqLag = { pose: st.nqLastCast, at: now, dur: 1.6 };
    st.nqLastCast = null;
  }
  if (st.nqLag && now > st.nqLag.at + st.nqLag.dur) st.nqLag = null;
  const lag = st.nqLag;
  if (!dead && lag && !castWant) {
    const lt = now - lag.at;
    const k = hold(lt, 0.15, 0.55, lag.dur - 0.55, lag.dur);
    const kind = ['swoop', 'swoophi', 'wings', 'doze', 'gaze'].includes(lag.pose) ? 'rub' : ['sweep', 'rounds', 'plant', 'shutter', 'hook'].includes(lag.pose) ? 'lean' : 'sigh';
    if (kind === 'rub') {
      const rub = Math.sin(lt * 9) * hold(lt, 0.4, 0.6, lag.dur - 0.7, lag.dur - 0.4);
      go({ shF: -126, elF: -142 + rub * 8, head: 8, tilt: 5, chest: 4, drop: 0.025, wing: -2, shN: -30, elN: -60, neckR: 4 }, k);
      if (k > 0.5) {
        face = 'sleepy';
        hands = { N: 'grip', F: 'loose' };
      }
    } else if (kind === 'lean') {
      const yw = hold(lt, 0.5, 0.75, 1.0, 1.25);
      go({ shN: -32, elN: -72, tilt: 7, head: 9 - yw * 14, chest: 4 - yw * 5, drop: 0.03, wing: -3 + yw * 10, shF: 6 - yw * 60, elF: -12 }, k);
      staffGoal = mix(staffGoal, -0.25, k);
      if (k > 0.5) face = yw > 0.4 ? 'yawn' : 'drowsy';
    } else {
      const sg = Math.sin(Math.PI * clamp(lt / 0.8, 0, 1));
      go({ shrugN: 4 * sg - 3, shrugF: 4 * sg - 3, head: 11, tilt: 4, chest: 5 - sg * 3, drop: 0.035, wing: -4, shN: -20, elN: -56, shF: 10, elF: -6 }, k);
      if (k > 0.5) face = 'drowsy';
    }
  }
  // (a scene's mood, between her named moves)
  const cmood = m.cine?.mood;
  if (!dead && !hurt && cmood && !castWant) face = { happy: 'pleased', sad: 'drowsy', angry: 'stern', surprised: 'alert', sleep: 'asleep' }[cmood] ?? face;
  if (dead) face = 'dizzy';
  else if (hurt) face = 'hurt';
  if (face) q.face = face;
  if (m.faceTest && FACES.includes(m.faceTest)) q.face = m.faceTest;
  if (mouthGoal && castWant) q.mouth = mouthGoal;
  if (lookGoal && castWant) q.look = lookGoal;
  if (m.sayMouth) q.mouth = m.sayMouth;
  if (a.mo) a.mo.faceOut = q.face;
  // (her face on its bones, eased toward the face she's making: head.js faceBones)
  faceBones(st, q, t, dt);
  if (a.mo) a.mo.faceBonesOut = q.bones;
  handRig(m, a, st, dt, dead, hands);
  q.jig = jolt(m, a, st, dt);
  const lean = br * 0.25 + walk * Math.sin(gp) * 1.1 + (out.x ?? 0) * 20 + (out.tilt ?? 0) * 0.1;
  for (let i = 0; i <= GORES; i++) spring(st, `nqG${i}`, lean * (0.6 + 0.5 * Math.sin((i / GORES) * Math.PI)), 48 - i * 1.6, 6.6, dt);
  a.nqBell = q.jig;
  a.nqCape = spring(st, 'nqCp', lean * 0.8, 38, 5.6, dt);
  // her parts: each piece's follow-through, then any animation's own goals (goal.<part> above, or m.parts)
  const jig = q.jig;
  const perk = fw * 0.16 + jolt2 * 0.4 - nod * 0.3 - yawn * 0.1;
  const step = walk * Math.sin(gp);
  // (now and then a tuft twitches on its own)
  const tw = Math.floor((t + (m.uid % 7)) / 4.7);
  if (st.nqTw !== tw && calm > 0.5) NQ_PARTS.kick(st, tw % 2 ? 'tuftL' : 'tuftR', tw % 2 ? -5 : 5);
  st.nqTw = tw;
  const goal = {
    tuftL: -(perk + jig * 0.22) + step * 0.05,
    tuftR: perk + jig * 0.22 + step * 0.05,
    sideL: -lean * 0.02 + jig * 0.05 + step * 0.03,
    sideR: -lean * 0.02 - jig * 0.05 + step * 0.03,
    fringe: -lean * 0.012,
    backHair: lean * 0.02 + step * 0.03,
    glasses: nod * 0.1 - jolt2 * 0.06,
    glassesY: nod * 1.6 - jolt2 * 0.6,
    cravat: lean * 0.05 + step * 0.12,
    tail: lean * 0.04 + step * 0.08,
    coat: -lean * 0.5 - step * 0.8,
    wingF: fw * 0.06 + (ap.antic ?? 0) * 0.2,
    wingN: fw * 0.06 + (ap.antic ?? 0) * 0.2,
    staff: staffGoal,
    // (walking, only a gentle sway: pushed in time with each step, it rocked up into her face)
    lamp: -(out.x ?? 0) * (8 - walk * 6) - step * 0.07 - (st.pt_staff ?? 0) * 0.4 - walk * 0.06,
    glow: 1 + fw * 0.25,
    whistle: -lean * 0.06 - step * 0.3 + jig * 0.2,
    braid: -lean * 0.02 + jig * 0.06 + step * 0.04,
    sparkles: 1 + fw * 0.5 + jolt2 * 0.8,
    glassChain: -lean * 0.08 - step * 0.35 + nod * 0.4,
  };
  if (face === 'hoot') goal.glow = 1.6;
  if (glowGoal != null) goal.glow = glowGoal;
  // (2026-11-30, more bones: her wrists, forearms, cuffs, capelet and wing tips, from her pose and her casts'
  // cues; her pinned hair only stirring)
  Object.assign(goal, {
    wristN: (out.hwN ?? 0) * 0.006 + (cue.wristN ?? 0),
    wristF: cue.wristF ?? 0,
    twistN: ((out.elN ?? -90) + 90) * -0.003 + (ap.strike ?? 0) * 0.3 + (cue.twistN ?? 0),
    twistF: ((out.elF ?? -90) + 90) * -0.002 + (cue.twistF ?? 0),
    cuffN: jig * 0.3 + Math.abs(step) * 0.15 + (cue.cuffN ?? 0),
    cuffF: -jig * 0.25 + Math.abs(step) * 0.15 + (cue.cuffF ?? 0),
    cape: step * 0.2 + jig * 0.3 + br * 0.05 + (cue.cape ?? 0),
    ...Object.fromEntries([1, 2, 3, 4, 5].map((i) => [`cape#${i}`, Math.sin(t * 2.2 - i * 0.8) * 0.04])),
    tail: goal.tail + (cue.tail ?? 0),
    // (the tail and wing tips bend only when she moves or a cast asks: drawn in bands, so never idly)
    'tail#1': step * 0.06 + (cue.tail ?? 0) * 0.4,
    'tail#2': step * 0.05 + (cue.tail ?? 0) * 0.3,
    wingF: goal.wingF + wingsOut,
    wingN: goal.wingN + wingsOut,
    'wingF#1': -wingsOut * 0.25,
    'wingN#1': -wingsOut * 0.25,
    ...Object.fromEntries([0, 1, 2, 3, 4, 5, 6, 7, 8].flatMap((i) => {
      const g = (-lean * 0.012 - (out.head ?? 0) * 0.008 + jig * 0.04) * 0.35;
      return [[`fr${i}`, g + Math.sin(t * 1.3 + i * 0.9) * 0.01], [`fr${i}#1`, g * 0.6 + Math.sin(t * 1.7 + i * 1.3) * 0.014]];
    })),
    ...Object.fromEntries([0, 1, 2, 3, 4, 5].flatMap((i) => {
      const sd = i < 3 ? -1 : 1;
      const g = (lean * 0.02 * sd + step * 0.04 + jig * 0.05 - (out.neckR ?? 0) * 0.006) * 0.25;
      return [[`bh${i}`, g + Math.sin(t * 1.1 + i) * 0.008], [`bh${i}#1`, g * 0.6 + Math.sin(t * 1.3 - 0.8 + i) * 0.01], [`bh${i}#2`, g * 0.4 + Math.sin(t * 1.3 - 1.6 + i) * 0.01]];
    })),
    'sideL#1': Math.sin(t * 1.4) * 0.012,
    'sideL#2': Math.sin(t * 1.4 - 0.8) * 0.016,
    'sideR#1': Math.sin(t * 1.4 + 1) * 0.012,
    'sideR#2': Math.sin(t * 1.4 + 0.2) * 0.016,
    'braid#1': Math.sin(t * 1.5) * 0.03 + step * 0.03,
    'braid#2': Math.sin(t * 1.5 - 0.7) * 0.04 + step * 0.03,
    'tuftL#1': -perk * 0.3 + Math.sin(t * 2) * 0.02,
    'tuftR#1': perk * 0.3 + Math.sin(t * 2 + 1) * 0.02,
  });
  for (const [k, v] of Object.entries(pg)) goal[k] = (goal[k] ?? 0) + v;
  // (a cast's big beat tosses her feathers: the capelet, the cuffs, a lantern swing)
  const beat = castLate > 0.35 || (ap.strike ?? 0) > 0.35;
  if (beat && !st.nqBeat && !dead) for (const [n, v] of [['cape', 2.4], ['cuffN', 2], ['cuffF', 1.6], ['lamp', 3], ['tuftL', -1.2], ['tuftR', 1.2], ['tail', 1.4]]) NQ_PARTS.kick(st, n, v);
  st.nqBeat = beat;
  a.parts = NQ_PARTS.step(m, a, st, goal, dt);
  q.sway = spring(st, 'nqSw', -lean * 0.04, 34, 6, dt);
}

const DRESS = {
  id: 'nightquill',
  // (a lazy owl's shuffle: her feet lift lower than the kid walk's, never flicking up behind her)
  kick: 0.13,
  skin: { lt: L.skin[0], base: L.skin[1], sh: L.skin[2], deep: L.skin[3], ink: INK, guides: false, out: LW },
  liveHead: true,
  liveWings: true,
  noMoves: true,
  under: {
    // (behind her whole body: her tail, her coat tails, and her hair behind her head)
    armF: (ctx, a, mode, S, D) => {
      nightSparkles(ctx, a, mode, D, false);
      tail(ctx, a, mode, D);
      coatTails(ctx, a, mode, D);
      head(ctx, a, mode, D, 'back');
    },
  },
  over: {
    wingF: (ctx, a, mode, S, D) => wing(ctx, a, mode, D, 'F'),
    wingN: (ctx, a, mode, S, D) => wing(ctx, a, mode, D, 'N'),
    legF: (ctx, a, mode, S, D) => {
      tights(ctx, a, mode, D, 'F');
      breeches(ctx, a, mode, D, 'F');
    },
    legN: (ctx, a, mode, S, D) => {
      tights(ctx, a, mode, D, 'N');
      breeches(ctx, a, mode, D, 'N');
    },
    footFskin: (ctx, a, mode, S, D) => boot(ctx, a, mode, D, 'F'),
    footNskin: (ctx, a, mode, S, D) => boot(ctx, a, mode, D, 'N'),
    torsoSkin: (ctx, a, mode, S, D) => bodice(ctx, a, mode, S, D),
    armF: (ctx, a, mode, S, D) => sleeve(ctx, a, mode, D, 'F'),
    armN: (ctx, a, mode, S, D) => {
      sleeve(ctx, a, mode, D, 'N');
    },
    handFskin: (ctx, a, mode) => glove(ctx, a, mode, 'F'),
    handNskin: (ctx, a, mode, S, D) => {
      staff(ctx, a, mode);
      glove(ctx, a, mode, 'N');
      nightSparkles(ctx, a, mode, D, true);
    },
    neckSkin: (ctx, a, mode, S, D) => {
      neckShade(ctx, a, mode);
      throat(ctx, a, mode);
    },
    head: (ctx, a, mode, S, D) => head(ctx, a, mode, D, 'front'),
  },
  pose,
};
const R = dressRig('winged', DRESS);
const rig = R.rig;
const LIFT = LIFT_BODY * R.D.SC;
const draw0 = rig.draw;
rig.draw = (ctx, m, a) => {
  ctx.save();
  ctx.scale(BIGK, BIGK);
  ctx.translate(0, -LIFT);
  a.gaitScale = BIGK;
  draw0(ctx, m, a);
  ctx.restore();
};
rig.w = Math.round(rig.w * BIGK * 1.3);
rig.h = Math.round(rig.h * BIGK * 1.3);
export const NIGHTQUILL_ART = { pad: 16, walk: 8, idle: 8, attack: 5, stride: R.stride * BIGK, atkMs: [120, 420, 220, 260], draw: R.still, rig, noHop: true };
export const NIGHTQUILL_SIZE = { w: Math.round(R.w * BIGK * 0.94), h: Math.round((R.h + LIFT) * BIGK), speed: Math.round(R.speed * BIGK) };
