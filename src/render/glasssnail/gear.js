// The Glass Snail's shell and gear (2026-12-12, step 2 of its build, after the player picked its eyes): drawn live on
// its own copy of the shell crawler base (snailbase.js's dress layers), in the base's hand: every layer's outline
// first, then every fill, so only the outer edge keeps its ink; held things outlined whole.
// Its game px, the upright frame: x forward, y down, the ground at y = 0. Light from the upper right.
//   shell   clear glass, the bottle's own glass: tinted sea-glass green, denser at its edge like thick glass, a white
//           highlight; inside it, seen through, the whorls of the coil, a tiny swirl of moss lining the innermost turn and
//           one drop of water sitting at the bottom of it (it rolls to whatever's lowest as the shell tips)
//   scarf   a pale-yellow polishing cloth knotted round its neck, stitched round its hem; the knot at the back of its
//           neck, two ends flapping out behind in the wind
//   arms    two soft little nubs of its own body, out from the sides of its upright body (a slug's: no fingers)
//   tool    a rubber squeegee held like a mop: a sky-blue pole, a coral grip, a white holder, a slate rubber blade on the
//           glass in front of its foot
//   bucket  a tiny tin bucket swinging from its far nub by the handle, full of soap suds
const TAU = Math.PI * 2;

const GLASS = { ink: '#4f8c80', lt: '#eafff6', tint: '#bfe8d6', base: '#93d2bc', deep: '#5aa58e', ridge: '#ffffff' };
const MOSS = { lt: '#c2e67e', base: '#86c25a', sh: '#5a9a40', deep: '#3e7a32' };
const DROP = { lt: '#f4fdff', base: '#bfe6fb', sh: '#7cbfe4', rim: '#4f9ccc' };
const CLOTH = { lt: '#fffbdc', base: '#fff0a2', sh: '#f0d478', deep: '#d6b04e', stitch: '#caa04a' };
const POLE = { lt: '#d6efff', base: '#8ccbe8', sh: '#5c9fc8' };
const GRIP = { base: '#ff9a8e', sh: '#e06e6a' };
const HOLDER = { lt: '#ffffff', base: '#e6f2fa', sh: '#b4cbe0' };
const RUBBER = { base: '#46566e', lt: '#7488a6' };
const TIN = { lt: '#f2f7fd', base: '#c9d7ea', sh: '#93a7c6', deep: '#6f84a8', band: '#ff9a8e' };
const SUDS = { base: '#ffffff', sh: '#d6e8f8', bub: '#bfe0ff' };

// ---------- the glass shell (in the shell's own frame: its middle at the origin) ----------
// info: { SR, ring (its outline), back (turns a fixed direction into its frame), turns }
export function drawGlassShell(ctx, a, mode, info, K) {
  const { SR, ring, back, turns } = info;
  const W = (v) => K.turn(v, back);
  const path = () => {
    ctx.beginPath();
    K.addShape(ctx, ring);
  };
  if (mode === 'line') {
    // (only its outer half: glass is see-through, so the line's inner half would show through it)
    ctx.save();
    ctx.beginPath();
    ctx.rect(-60, -60, 120, 120);
    K.addShape(ctx, ring);
    ctx.clip('evenodd');
    path();
    ctx.strokeStyle = GLASS.ink;
    ctx.lineWidth = 2;
    ctx.lineJoin = 'round';
    ctx.stroke();
    ctx.restore();
    return;
  }
  ctx.save();
  path();
  ctx.clip();
  // the glass: clearer in the middle, denser toward its rim, as thick glass looks
  {
    const g = ctx.createRadialGradient(0, 0, SR * 0.15, 0, 0, SR * 1.04);
    g.addColorStop(0, K.toneA(a, GLASS.tint, 0.42));
    g.addColorStop(0.62, K.toneA(a, GLASS.tint, 0.56));
    g.addColorStop(0.9, K.toneA(a, GLASS.base, 0.8));
    g.addColorStop(1, K.toneA(a, GLASS.deep, 0.92));
    ctx.fillStyle = g;
    ctx.fillRect(-SR * 1.3, -SR * 1.3, SR * 2.6, SR * 2.6);
  }
  // the coil inside: where the whorls meet, a ridge of glass (a deep line with a light one beside it)
  const spiral = (s) => {
    const th = 0.62 - turns * TAU + turns * TAU * s;
    const r = SR * (0.08 + 0.74 * s ** 1.15);
    return [Math.cos(th) * r, Math.sin(th) * r];
  };
  const strokeSpiral = (s0, s1, col, w, off = 0) => {
    ctx.beginPath();
    for (let i = 0; i <= 60; i++) {
      const s = s0 + (s1 - s0) * (i / 60);
      const p = spiral(s);
      const l = Math.hypot(p[0], p[1]) || 1;
      const q = [p[0] + (p[0] / l) * off, p[1] + (p[1] / l) * off];
      if (i) ctx.lineTo(...q);
      else ctx.moveTo(...q);
    }
    ctx.strokeStyle = col;
    ctx.lineWidth = w;
    ctx.lineCap = 'round';
    ctx.stroke();
  };
  // a soft tint band along each whorl, the glass thicker where they meet
  strokeSpiral(0.12, 1, K.toneA(a, GLASS.base, 0.45), 1.6, -0.5);
  // the moss: a tiny swirl lining the innermost turn, soft and fuzzy, a few lighter tufts
  strokeSpiral(0.16, 0.56, K.toneA(a, MOSS.sh, 0.9), 1.5, -0.6);
  strokeSpiral(0.17, 0.55, K.toneA(a, MOSS.base, 1), 1.05, -0.75);
  strokeSpiral(0.18, 0.54, K.toneA(a, MOSS.lt, 0.8), 0.4, -1.05);
  for (let k = 0; k < 9; k++) {
    const s = 0.19 + (k / 8) * 0.35;
    const p = spiral(s);
    const l = Math.hypot(p[0], p[1]) || 1;
    const q = [p[0] - (p[0] / l) * (0.45 + (k % 2) * 0.4), p[1] - (p[1] / l) * (0.45 + (k % 2) * 0.4)];
    ctx.beginPath();
    ctx.arc(q[0], q[1], 0.32 + (k % 3) * 0.07, 0, TAU);
    ctx.fillStyle = K.toneA(a, MOSS.lt, 0.75);
    ctx.fill();
  }
  // the ridges where the whorls meet: a deep line and a light one just outside it
  strokeSpiral(0.1, 1, K.toneA(a, GLASS.deep, 0.75), 0.5);
  strokeSpiral(0.1, 1, K.toneA(a, GLASS.ridge, 0.85), 0.42, 0.45);
  // the lip of its mouth, low on its front (mostly behind its body)
  ctx.beginPath();
  ctx.arc(SR * 0.52, SR * 0.5, SR * 0.46, -0.55, 1.15);
  ctx.strokeStyle = K.toneA(a, GLASS.ridge, 0.7);
  ctx.lineWidth = 0.6;
  ctx.stroke();
  // the drop of water: at the bottom of the innermost whorl, in the moss's curl, whichever way is down
  {
    const down = W([0, 1]);
    const r0 = SR * 0.2;
    const c = [down[0] * r0, down[1] * r0];
    const up = W([0, -1]);
    const rt = Math.atan2(up[1], up[0]) + Math.PI / 2;
    ctx.save();
    ctx.translate(...c);
    ctx.rotate(rt);
    ctx.beginPath();
    ctx.moveTo(0, -1.9);
    ctx.bezierCurveTo(0.6, -1.1, 1.3, -0.3, 1.3, 0.35);
    ctx.bezierCurveTo(1.3, 1.1, 0.7, 1.4, 0, 1.4);
    ctx.bezierCurveTo(-0.7, 1.4, -1.3, 1.1, -1.3, 0.35);
    ctx.bezierCurveTo(-1.3, -0.3, -0.6, -1.1, 0, -1.9);
    const g = ctx.createLinearGradient(0, -1.9, 0, 1.4);
    g.addColorStop(0, K.toneA(a, DROP.lt, 0.85));
    g.addColorStop(0.55, K.toneA(a, DROP.base, 0.9));
    g.addColorStop(1, K.toneA(a, DROP.sh, 0.95));
    ctx.fillStyle = g;
    ctx.fill();
    ctx.strokeStyle = K.toneA(a, DROP.rim, 0.75);
    ctx.lineWidth = 0.32;
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(0.45, -0.15, 0.32, 0.45, 0.4, 0, TAU);
    ctx.fillStyle = K.toneA(a, '#ffffff', 0.95);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(-0.5, 0.85, 0.2, 0, TAU);
    ctx.fill();
    ctx.restore();
  }
  // tucked away: itself curled up round the whorl inside, seen through the glass (a faint green veil over it)
  const curl = K.sstep(((a.bk?.hide ?? 0) - 0.5) / 0.35) * (1 - K.sstep((a.bk?.peek ?? 0) / 0.35));
  if (curl > 0.01) {
    curledInside(ctx, a, info, K, curl);
    ctx.fillStyle = K.toneA(a, GLASS.tint, 0.18 * curl);
    ctx.fillRect(-SR * 1.3, -SR * 1.3, SR * 2.6, SR * 2.6);
  }
  // light through the glass: a bright pool low on the side away from the light (glass focuses it)
  K.soft(ctx, a, W([-SR * 0.42, SR * 0.5]), SR * 0.5, 0.5, GLASS.lt);
  // the highlight, fixed to the light whichever way it tips: a long white streak round its upper right, a small one
  // beside it, a star glint
  ctx.save();
  ctx.rotate(-back);
  const arc = (r, a0, a1, w, al) => {
    ctx.beginPath();
    ctx.arc(0, 0, r, a0, a1);
    ctx.strokeStyle = K.toneA(a, '#ffffff', al);
    ctx.lineWidth = w;
    ctx.lineCap = 'round';
    ctx.stroke();
  };
  arc(SR * 0.76, -1.55, -0.42, 1.25, 0.9);
  arc(SR * 0.76, -1.45, -0.6, 0.5, 0.6);
  arc(SR * 0.56, -1.2, -0.85, 0.55, 0.7);
  arc(SR * 0.9, 0.5, 1.5, 0.55, 0.35);
  {
    const gx = SR * 0.5;
    const gy = -SR * 0.6;
    ctx.fillStyle = K.toneA(a, '#ffffff', 0.95);
    ctx.beginPath();
    for (let k = 0; k < 8; k++) {
      const an = (k / 8) * TAU - Math.PI / 2;
      const r = k % 2 ? 0.28 : 1.25;
      const p = [gx + Math.cos(an) * r, gy + Math.sin(an) * r];
      if (k) ctx.lineTo(...p);
      else ctx.moveTo(...p);
    }
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
  ctx.restore();
}

// Curled up inside its shell: its soft body wound round the outer whorl, its head at the inner end tucked in, eyes
// shut tight, its stalks drawn in to two little nubs, a bit of its yellow scarf.
function curledInside(ctx, a, info, K, k) {
  const { SR, turns } = info;
  const C = K.C;
  const spiral = (s) => {
    const th = 0.62 - turns * TAU + turns * TAU * s;
    const r = SR * (0.08 + 0.74 * s ** 1.15);
    return [Math.cos(th) * r, Math.sin(th) * r];
  };
  ctx.save();
  ctx.globalAlpha *= k;
  const line = Array.from({ length: 18 }, (_, i) => spiral(0.5 + (i / 17) * 0.46));
  const body = K.tubeOutline(line, line.map((_, i) => K.lerp(3.1, 2.4, i / 17)));
  ctx.beginPath();
  K.addShape(ctx, body);
  ctx.fillStyle = K.tone(a, C.base);
  ctx.fill();
  ctx.strokeStyle = K.toneA(a, '#c98a90', 0.9);
  ctx.lineWidth = 0.4;
  ctx.stroke();
  ctx.save();
  ctx.beginPath();
  K.addShape(ctx, body);
  ctx.clip();
  for (let i = 1; i < 17; i += 2) K.soft(ctx, a, K.mul(line[i], 1.08), 1.4, 0.55, C.lt);
  ctx.restore();
  // its head at the inner end, facing out at us
  const hp = spiral(0.48);
  ctx.beginPath();
  ctx.arc(hp[0], hp[1], 2.7, 0, TAU);
  ctx.fillStyle = K.tone(a, C.lt);
  ctx.fill();
  ctx.strokeStyle = K.toneA(a, '#c98a90', 0.9);
  ctx.lineWidth = 0.4;
  ctx.stroke();
  // (its scarf, a yellow band behind its head)
  ctx.beginPath();
  ctx.arc(hp[0], hp[1], 2.6, 0.4, 1.6);
  ctx.strokeStyle = K.toneA(a, CLOTH.base, 1);
  ctx.lineWidth = 0.9;
  ctx.stroke();
  // two nubs where its stalks went in, eyes shut tight (> <), a little blush; asleep (a nap), eyes softly shut
  const asleep = (a.gsNap ?? 0) > 0.5;
  for (const sd of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(hp[0] + sd * 1.1, hp[1] - 2.1, 0.55, 0, TAU);
    ctx.fillStyle = K.tone(a, C.base);
    ctx.fill();
    ctx.beginPath();
    if (asleep) ctx.arc(hp[0] + sd * 1.05, hp[1] - 0.55, 0.5, 0.2, Math.PI - 0.2);
    else {
      ctx.moveTo(hp[0] + sd * 1.45, hp[1] - 0.75);
      ctx.lineTo(hp[0] + sd * 0.6, hp[1] - 0.35);
      ctx.lineTo(hp[0] + sd * 1.45, hp[1] + 0.05);
    }
    ctx.strokeStyle = K.toneA(a, '#4a2418', 0.9);
    ctx.lineWidth = 0.28;
    ctx.stroke();
    K.soft(ctx, a, [hp[0] + sd * 1.3, hp[1] + 0.7], 0.8, 0.6, '#ff8aa2');
  }
  ctx.restore();
}

// ---------- its trail: a shiny rainbow sheen on the glass behind it, fading ----------
const SHEEN = ['#ffb8dc', '#ffe2a6', '#bff6da', '#b6dcff', '#dcc6ff', '#ffb8dc'];
function sheen(ctx, a, K, x0, x1, y, h, al, ph) {
  if (al <= 0.01 || Math.abs(x1 - x0) < 0.5) return;
  const g = ctx.createLinearGradient(x0, 0, x1, 0);
  const n = 9;
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    const c = SHEEN[Math.floor((u * 4 + ph) % 5)];
    g.addColorStop(u, K.toneA(a, c, al * (1 - u) ** 1.2));
  }
  ctx.beginPath();
  ctx.ellipse((x0 + x1) / 2, y, Math.abs(x1 - x0) / 2, h, 0, 0, TAU);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x0, y - h * 0.25);
  ctx.lineTo(K.lerp(x0, x1, 0.7), y - h * 0.25);
  const w = ctx.createLinearGradient(x0, 0, x1, 0);
  w.addColorStop(0, K.toneA(a, '#ffffff', 0.7 * al));
  w.addColorStop(1, K.toneA(a, '#ffffff', 0));
  ctx.strokeStyle = w;
  ctx.lineWidth = 0.35;
  ctx.stroke();
}
export function drawTrail(ctx, a, mode, sk, K) {
  if (mode === 'line') return;
  const k = (a.shTrail ?? 0) * (1 - (sk.f ?? 0));
  const ph = ((a.mo.rig?.gsWorldX ?? 0) * 0.05) % 5;
  if (k > 0.01) sheen(ctx, a, K, sk.xb + 2, sk.xb + 2 - 26 * k, -0.1, 0.9, 0.85 * k, ph + 5);
  // its slick: a wide sheen spread out ahead of it on the glass (moves.js `slickSlide`), shimmering, then drying away
  const sl = a.gsSlick;
  if (sl) {
    const grow = K.sstep(sl.T / 0.3);
    const dry = 1 - K.sstep((sl.T - 1.6) / 0.9);
    const x0 = sk.xf - 4;
    const L = 40 * grow;
    const g = ctx.createLinearGradient(x0, 0, x0 + L, 0);
    for (let i = 0; i <= 10; i++) g.addColorStop(i / 10, K.toneA(a, SHEEN[Math.floor(i * 0.5 + sl.T * 2 + 5) % 5], 0.7 * dry * (1 - (i / 10) ** 3)));
    ctx.beginPath();
    ctx.ellipse(x0 + L / 2, 0, L / 2, 1.5, 0, 0, TAU);
    ctx.fillStyle = g;
    ctx.fill();
    for (let i = 0; i < 4; i++) {
      const u = (i * 0.27 + sl.T * 0.6) % 1;
      ctx.beginPath();
      ctx.ellipse(x0 + L * (0.15 + u * 0.75), -0.4, 2.2, 0.35, 0, 0, TAU);
      ctx.fillStyle = K.toneA(a, '#ffffff', 0.7 * dry * Math.sin(Math.PI * u));
      ctx.fill();
    }
  }
}

// ---------- its effects, over everything (moves.js puts them on a.gsFx: { k, T, ... }) ----------
function star(ctx, x, y, r, col) {
  ctx.beginPath();
  for (let k = 0; k < 8; k++) {
    const an = (k / 8) * TAU - Math.PI / 2;
    const rr = k % 2 ? r * 0.26 : r;
    const p = [x + Math.cos(an) * rr, y + Math.sin(an) * rr];
    if (k) ctx.lineTo(...p);
    else ctx.moveTo(...p);
  }
  ctx.closePath();
  ctx.fillStyle = col;
  ctx.fill();
}
export function drawFx(ctx, m, a, sk, K) {
  const list = a.gsFx;
  if (!list?.length) return;
  const g = bits(a, sk, K);
  const spot = [sk.xf + 8.4, -0.6];
  for (const e of list) {
    const T = e.T;
    if (e.k === 'fog') {
      // its breath on the glass: a soft white mist spreading and fading on the spot
      const u = K.clamp(T / 0.9, 0, 1);
      const al = Math.sin(Math.PI * u) * 0.75;
      for (const [dx, r] of [[-2.2, 2.6], [0.6, 3.2], [3, 2.4]]) {
        ctx.beginPath();
        ctx.ellipse(spot[0] + dx * (0.6 + u * 0.5), spot[1] - 0.4, r * (0.6 + u * 0.6), r * 0.42 * (0.6 + u * 0.5), 0, 0, TAU);
        ctx.fillStyle = K.toneA(a, '#f4fbff', al);
        ctx.fill();
      }
      // (and the puff from its mouth on the way down)
      const mp = K.add(sk.hc, K.turn([4, 3], sk.ha));
      const pu = K.clamp(T / 0.45, 0, 1);
      if (pu < 1) {
        const p = K.mix(mp, spot, pu);
        ctx.beginPath();
        ctx.arc(p[0], p[1], 1 + pu * 1.6, 0, TAU);
        ctx.fillStyle = K.toneA(a, '#ffffff', 0.6 * (1 - pu));
        ctx.fill();
      }
    } else if (e.k === 'shine') {
      // the spot polished clean: a bright glint on the glass and little stars twinkling up off it
      const u = K.clamp(T / 1.4, 0, 1);
      const al = Math.sin(Math.PI * u);
      ctx.beginPath();
      ctx.ellipse(spot[0], spot[1] - 0.2, 5.6, 0.8, 0, 0, TAU);
      ctx.fillStyle = K.toneA(a, '#ffffff', 0.55 * al);
      ctx.fill();
      for (const [dx, dy, ph, r] of [[-2.6, -3, 0, 1.6], [2.4, -5.4, 0.3, 1.3], [0.2, -8, 0.55, 1.1], [4.4, -2, 0.75, 0.9]]) {
        const v = K.clamp((u - ph * 0.5) * 2.4, 0, 1);
        if (v <= 0 || v >= 1) continue;
        star(ctx, spot[0] + dx, spot[1] + dy - v * 2, r * Math.sin(Math.PI * v), K.toneA(a, '#ffffff', 0.95));
      }
    } else if (e.k === 'swipe') {
      // the squeegee's sweep: a clean shining arc where the blade went, low along the glass from behind it round to
      // flicked up in front, and a squeak of light at its end
      const u = K.clamp(T / 0.45, 0, 1);
      const al = Math.sin(Math.PI * Math.min(1, u * 1.4));
      const c = g.handN;
      const R = 11.2;
      const a0 = 172 * K.D2R;
      const a1 = K.lerp(a0, 14 * K.D2R, K.sstep(u * 2.2));
      ctx.beginPath();
      ctx.arc(c[0], c[1], R, a0, a1, true);
      ctx.strokeStyle = K.toneA(a, '#e8fbff', 0.7 * al);
      ctx.lineWidth = 2.8 * al;
      ctx.lineCap = 'round';
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(c[0], c[1], R + 0.6, K.lerp(a0, a1, 0.35), a1, true);
      ctx.strokeStyle = K.toneA(a, '#ffffff', 0.9 * al);
      ctx.lineWidth = 0.7 * al;
      ctx.stroke();
      const e = K.add(c, [Math.cos(a1) * R, Math.sin(a1) * R]);
      if (u > 0.3) star(ctx, e[0] + 1, e[1] - 1, 2.6 * al, K.toneA(a, '#ffffff', al));
    } else if (e.k === 'splash') {
      // the bucket's soapy water flung out ahead in a curve, breaking into drops and suds
      const mouth = K.add(g.bucketAt, K.turn([0, 2.6], -(a.bk?.S?.tip ?? 0) * K.D2R));
      for (let i = 0; i < 16; i++) {
        const v = (T - i * 0.016) / 0.6;
        if (v <= 0 || v >= 1) continue;
        const sp = 0.7 + (i % 4) * 0.14;
        const x = mouth[0] + v * 36 * sp;
        const y = mouth[1] - Math.sin(Math.PI * v * 0.8) * (9 + (i % 3) * 2.6) + v * v * 14;
        const r = (i % 3 === 0 ? 2.3 : 1.7) * (1 - v * 0.35);
        const al = 1 - K.sstep((v - 0.6) / 0.4);
        // (a drop: blue with a deeper rim so it reads on the pale sky; suds white with a blue edge)
        ctx.beginPath();
        ctx.arc(x, y, r, 0, TAU);
        ctx.fillStyle = K.toneA(a, i % 3 === 0 ? SUDS.base : DROP.base, 0.95 * al);
        ctx.fill();
        ctx.strokeStyle = K.toneA(a, i % 3 === 0 ? DROP.sh : DROP.rim, 0.8 * al);
        ctx.lineWidth = 0.45;
        ctx.stroke();
        if (i % 3 !== 0) {
          ctx.beginPath();
          ctx.arc(x + r * 0.3, y - r * 0.35, r * 0.35, 0, TAU);
          ctx.fillStyle = K.toneA(a, '#ffffff', 0.9 * al);
          ctx.fill();
        }
      }
      // (a sheet of water leaving the bucket)
      const sv = K.clamp(T / 0.3, 0, 1);
      if (sv < 1) {
        const path = () => {
          ctx.beginPath();
          ctx.moveTo(mouth[0], mouth[1]);
          ctx.quadraticCurveTo(mouth[0] + 10 * sv + 4, mouth[1] - 9, mouth[0] + 20 * sv + 3, mouth[1] - 2 + sv * 5);
        };
        ctx.lineCap = 'round';
        path();
        ctx.strokeStyle = K.toneA(a, DROP.rim, 0.75 * (1 - sv));
        ctx.lineWidth = 3.6;
        ctx.stroke();
        path();
        ctx.strokeStyle = K.toneA(a, DROP.base, 0.95 * (1 - sv));
        ctx.lineWidth = 2.6;
        ctx.stroke();
        path();
        ctx.strokeStyle = K.toneA(a, '#ffffff', 0.8 * (1 - sv));
        ctx.lineWidth = 0.6;
        ctx.stroke();
      }
    } else if (e.k === 'gust') {
      // the gust: soft white streaks of wind sweeping past from ahead, curling at their ends
      const al = e.w ?? 1;
      for (let i = 0; i < 5; i++) {
        const u = ((T * 1.4 + i * 0.23) % 1);
        const y = -40 + i * 7.6 + Math.sin(i * 2.3) * 3;
        const x = 30 - u * 64;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.quadraticCurveTo(x - 7, y - 1.4, x - 13, y + 0.4);
        ctx.quadraticCurveTo(x - 15.6, y + 1.2, x - 14.6, y - 0.8);
        ctx.strokeStyle = K.toneA(a, '#ffffff', 0.55 * al * Math.sin(Math.PI * u));
        ctx.lineWidth = 0.8;
        ctx.lineCap = 'round';
        ctx.stroke();
      }
    }
  }
}

// ---------- where its parts are this frame ----------
// (worked out once a frame, in the first layer that needs them, and kept on the skeleton)
// Its channels (snailbase.js CH, sprung by the rig; moves.js sets them): nHx nHy its near hand from where it holds
// the squeegee; plant 1 the blade on the glass bladeX out, 0 held free with the blade at `pole` degrees from straight
// down (+ forward) from its hand; fHx fHy its far hand; tip its bucket tipped forward; wind on its scarf.
// Turning to face us (sk.f) its hands come to its middle, the squeegee upright in front, the bucket hanging under
// them; tucked in its shell (sk.hide) its squeegee's left leaning on the shell and its bucket set down behind it.
const POLE_L = 18;
const POLE_U = 0.62;
function bits(a, sk, K) {
  if (sk.gs) return sk.gs;
  const st = (a.mo.rig ??= {});
  const t = sk.t ?? a.t ?? 0;
  const dt = K.clamp(a.dt ?? 0, 0, 0.05);
  const S = sk.S ?? {};
  const { hc, ha, spine } = sk;
  const f = sk.f ?? 0;
  const fs = 1 - f;
  const hide = sk.hide ?? 0;
  const hg = K.sstep((hide - 0.12) / 0.5);
  const breath = Math.sin(t * 1.9);
  // the neck: under its head, where its scarf ties
  const neck = K.add(hc, K.turn([0.2 * fs, 6.2], ha));
  // its shoulders, on its upright body's sides
  const sh = spine[4];
  const shN = K.add(sh, [K.lerp(3.4, 4.4, f), 0.6]);
  const shF = K.add(sh, [K.lerp(-4.6, -4.4, f), 0.6]);
  // its near hand, where it holds the squeegee
  const mid = [0, -11.4];
  const hN0 = K.add(shN, [4.2 + (S.nHx ?? 0), 2.3 + (S.nHy ?? 0) + breath * 0.15]);
  let handN = K.mix(hN0, mid, f);
  // the squeegee: planted, its blade on the glass in front of its foot and the pole through its hand; held free, the
  // blade `pole` degrees from straight down; facing us, upright in front of it
  const plant = K.clamp(S.plant ?? 1, 0, 1);
  const footP = [sk.xf + 4.6 + (S.bladeX ?? 0), -0.6];
  const dP = K.sub(handN, footP);
  const lP = Math.hypot(dP[0], dP[1]) || 1;
  const upP = K.mul(dP, 1 / lP);
  const pa = (S.pole ?? 6) * K.D2R;
  const down = [Math.sin(pa), Math.cos(pa)];
  const footF = K.add(handN, K.mul(down, POLE_L * POLE_U));
  let foot = K.mix(footF, footP, plant);
  let up = K.unit(Math.atan2(K.lerp(-down[1], upP[1], plant), K.lerp(-down[0], upP[0], plant)));
  // (facing us: upright in front of its middle, its blade on the glass)
  foot = K.mix(foot, [0, -0.6], f);
  up = K.unit(Math.atan2(K.lerp(up[1], -1, f), K.lerp(up[0], 0, f)));
  let top = K.add(foot, K.mul(up, POLE_L));
  // (tucked away: left leaning on its shell, the blade where it was)
  const lean = K.add(sk.sc, [8.4 * 0.75, -8.4 * 0.5]);
  const footH = [K.lerp(foot[0], sk.sc[0] + 13, hg), K.lerp(foot[1], -0.6, hg)];
  const upH = K.unit(Math.atan2(lean[1] - footH[1], lean[0] - footH[0]));
  foot = footH;
  up = K.unit(Math.atan2(K.lerp(up[1], upH[1], hg), K.lerp(up[0], upH[0], hg)));
  top = K.add(foot, K.mul(up, POLE_L));
  // (its hand stays on the pole: the point on it nearest where it reaches)
  const onPole = (p) => {
    const u = K.clamp((p[0] - foot[0]) * up[0] + (p[1] - foot[1]) * up[1], 2, POLE_L - 2);
    return K.add(foot, K.mul(up, u));
  };
  handN = K.mix(onPole(handN), K.mix(shN, handN, 0.3), hg);
  const armN = K.reach2(shN, handN, 2.7, 2.7, -1);
  // its far hand at its side holding the bucket out behind it (low, under its glass shell's middle, never hiding
  // what's inside); in front of its body when it's swung round (the splash, facing us)
  const hF0 = K.add(shF, [-5.8 + (S.fHx ?? 0), 2.8 + (S.fHy ?? 0) + breath * 0.2]);
  let handF = K.mix(hF0, K.add(mid, [0, 0.2]), f);
  // (tucked away: the bucket set down on the glass behind its shell, its nub drawn in)
  const setDown = [sk.sc[0] - 8.4 - 4, -7];
  const bucketAt = K.mix(handF, setDown, hg);
  handF = K.mix(handF, K.mix(shF, handF, 0.3), hg);
  const lF = K.clamp(Math.hypot(handF[0] - shF[0], handF[1] - shF[1]) * 0.56, 2.6, 6.4);
  const armF = K.reach2(shF, handF, lF, lF, 1);
  const farFront = f > 0.5 || handF[0] > sh[0] + 2.5;
  // the bucket swings on its handle (a spring on its bottom: it trails as it glides and settles); tipped by `tip`
  const tipA = (S.tip ?? 0) * K.D2R;
  const hang = K.add(bucketAt, K.turn([0, 6.4], -tipA));
  const bot = K.followPt(st, 'gsBucket', hang, 70, 7, dt);
  const swing = K.lerp(Math.atan2(bot[0] - bucketAt[0], bot[1] - bucketAt[1]), 0, hg);
  // the scarf's ends: streaming back in the wind, a wave running down them; more as it glides
  const wind = K.clamp(S.wind ?? 0.5, 0, 3);
  // (their flapping carried as a phase: quicker the harder it blows, never jumping as the wind changes)
  st.gsFlap = ((st.gsFlap ?? 0) + dt * (6 + 2.4 * K.sstep((wind - 0.5) / 1.5))) % (Math.PI * 200);
  const flap = st.gsFlap;
  // (its blade flat on the glass: put down there, set aside, or held upright facing us)
  const flat = Math.max(plant, hg, f);
  sk.gs = { t, f, flap, flat, neck, shN, shF, foot, top, handN, armN, handF, armF, bucketAt, swing, wind, hide, hg, farFront, sh };
  return sk.gs;
}

// a soft round-ended tube along a few points, as one shape
const tube = (K, pts, ws) => K.tubeOutline(pts, ws);
const strokeShape = (ctx, K, pts) => {
  ctx.beginPath();
  K.addShape(ctx, pts);
};

// ---------- the scarf ----------
// its band round the front of its neck, wrapped round out of sight at both sides; the knot at the back of its neck
function scarfBand(sk, g, K) {
  const { ha } = sk;
  const N = g.neck;
  const P = (x, y) => K.add(N, K.turn([x, y], ha));
  // (facing us: round the front of its neck alike both sides, dipping in the middle; the knot round the back)
  const L = (sx, fx) => K.lerp(sx, fx, g.f);
  const mid = [P(L(-5.4, -5.4), -0.5), P(L(-2.6, -2.8), L(0.4, 0.6)), P(L(0.4, 0), L(0.9, 1)), P(L(3.2, 2.8), L(0.5, 0.6)), P(L(5.2, 5.4), L(-0.3, -0.5))];
  const line = K.loopThrough(mid, 4).slice(0, -3);
  return { pts: tube(K, line, line.map((_, i) => 3.3 + 0.35 * Math.sin((Math.PI * i) / (line.length - 1)))), mid, knot: P(-5.2, 0.7), P };
}
function scarfTails(sk, g, K) {
  const out = [];
  const knot = scarfBand(sk, g, K).knot;
  const t = g.t;
  // (more wind, the more they stream out flat behind; facing us, they hang down behind it)
  const flat = K.sstep((g.wind - 0.5) / 1.5);
  for (const [i, len, w0, a00, ph] of [[0, 7.4, 1.9, 172, 0], [1, 6, 1.7, 150, 1.7]]) {
    const a0 = K.lerp(K.lerp(a00, 186 - i * 10, flat), 96, g.f);
    const pts = [];
    const n = 7;
    let p = knot;
    let ang = a0 * K.D2R;
    pts.push(p);
    for (let k = 1; k <= n; k++) {
      const u = k / n;
      ang += (Math.sin(g.flap - k * 1.05 + ph) * 0.2 * g.wind + 0.03) * u * (1 - g.f * 0.7);
      p = K.add(p, K.mul(K.unit(ang), len / n));
      pts.push(p);
    }
    out.push({ pts, ws: pts.map((_, k) => K.lerp(w0, w0 * 0.86, k / n)), i });
  }
  return out;
}
function paintCloth(ctx, a, K, pts, mid, lit) {
  ctx.fillStyle = K.tone(a, CLOTH.base);
  ctx.fill();
  ctx.save();
  strokeShape(ctx, K, pts);
  ctx.clip();
  // the light along its top, the shade along its bottom
  if (mid?.length > 1) {
    for (const [dy, col, al, w] of [[-1.1, CLOTH.lt, 0.9 * lit, 1.2], [1.3, CLOTH.sh, 0.85, 1.4]]) {
      ctx.beginPath();
      mid.forEach((q, i) => (i ? ctx.lineTo(q[0], q[1] + dy) : ctx.moveTo(q[0], q[1] + dy)));
      ctx.strokeStyle = K.toneA(a, col, al);
      ctx.lineWidth = w;
      ctx.lineCap = 'round';
      ctx.stroke();
    }
  }
  ctx.restore();
}
export function drawScarfBack(ctx, a, mode, sk, K) {
  const g = bits(a, sk, K);
  for (const tl of scarfTails(sk, g, K)) {
    const pts = tube(K, tl.pts, tl.ws);
    // (in front of its glass shell: outlined in its own fill pass too, or the glass, filled after every outline,
    // would wash its line out)
    strokeShape(ctx, K, pts);
    K.line(ctx);
    if (mode === 'line') continue;
    strokeShape(ctx, K, pts);
    ctx.fillStyle = K.tone(a, tl.i ? K.mixHex(CLOTH.base, CLOTH.sh, 0.35) : CLOTH.base);
    ctx.fill();
    ctx.save();
    strokeShape(ctx, K, pts);
    ctx.clip();
    // the folds the wave makes: shade in its troughs; a stitched hem down its middle line's sides
    for (let k = 1; k < tl.pts.length - 1; k++) {
      const s = Math.sin(g.t * 7.2 - k * 1.05 + tl.i * 1.7);
      if (s < 0) K.soft(ctx, a, tl.pts[k], 1.6, -s * 0.5, CLOTH.deep);
      else K.soft(ctx, a, tl.pts[k], 1.4, s * 0.45, CLOTH.lt);
    }
    ctx.setLineDash([0.55, 0.55]);
    ctx.strokeStyle = K.toneA(a, CLOTH.stitch, 0.75);
    ctx.lineWidth = 0.22;
    for (const sd of [-1, 1]) {
      ctx.beginPath();
      tl.pts.forEach((q, k) => {
        const d = K.sub(tl.pts[Math.min(tl.pts.length - 1, k + 1)], tl.pts[Math.max(0, k - 1)]);
        const l = Math.hypot(d[0], d[1]) || 1;
        const o = [(-d[1] / l) * tl.ws[k] * 0.32 * sd, (d[0] / l) * tl.ws[k] * 0.32 * sd];
        const r = K.add(q, o);
        if (k) ctx.lineTo(...r);
        else ctx.moveTo(...r);
      });
      ctx.stroke();
    }
    ctx.setLineDash([]);
    ctx.restore();
  }
}
export function drawScarf(ctx, a, mode, sk, K) {
  const g = bits(a, sk, K);
  const B = scarfBand(sk, g, K);
  // (the band and the knot are one cloth: outlined together)
  const knot = (() => {
    const c = B.knot;
    return Array.from({ length: 16 }, (_, i) => {
      const an = (i / 16) * TAU;
      const k = 1 - g.f;
      return [c[0] + Math.cos(an) * 1.7 * k, c[1] + Math.sin(an) * 1.5 * k];
    });
  })();
  if (mode === 'line') {
    strokeShape(ctx, K, B.pts);
    K.addShape(ctx, knot);
    K.line(ctx);
    return;
  }
  // a soft shade on its body under the band
  ctx.save();
  strokeShape(ctx, K, B.pts);
  paintCloth(ctx, a, K, B.pts, B.mid, 1);
  ctx.restore();
  ctx.save();
  // its hem stitched along both edges
  ctx.beginPath();
  strokeShape(ctx, K, B.pts);
  ctx.clip();
  ctx.setLineDash([0.55, 0.55]);
  ctx.strokeStyle = K.toneA(a, CLOTH.stitch, 0.8);
  ctx.lineWidth = 0.22;
  for (const dy of [-1.15, 1.25]) {
    ctx.beginPath();
    B.mid.forEach((q, i) => (i ? ctx.lineTo(q[0], q[1] + dy) : ctx.moveTo(q[0], q[1] + dy)));
    ctx.stroke();
  }
  ctx.setLineDash([]);
  ctx.restore();
  // the knot: a soft round twist, its crease
  strokeShape(ctx, K, knot);
  ctx.fillStyle = K.tone(a, CLOTH.base);
  ctx.fill();
  ctx.save();
  strokeShape(ctx, K, knot);
  ctx.clip();
  K.soft(ctx, a, K.add(B.knot, [0.6, -0.6]), 1.6, 0.9, CLOTH.lt);
  K.soft(ctx, a, K.add(B.knot, [-0.7, 0.9]), 1.6, 0.6, CLOTH.sh);
  ctx.beginPath();
  ctx.moveTo(B.knot[0] - 0.9, B.knot[1] - 0.8);
  ctx.quadraticCurveTo(B.knot[0] + 0.2, B.knot[1], B.knot[0] - 0.4, B.knot[1] + 1.1);
  ctx.strokeStyle = K.toneA(a, CLOTH.deep, 0.8);
  ctx.lineWidth = 0.35;
  ctx.stroke();
  ctx.restore();
}

// ---------- its arms: soft nubs of its own body ----------
function armShape(K, sh, arm) {
  const pts = [sh, K.mix(sh, arm.J, 0.5), arm.J, K.mix(arm.J, arm.F, 0.5), arm.F];
  return tube(K, pts, [3.3, 3, 2.8, 2.7, 2.8]);
}
function paintArm(ctx, a, K, sk, sh, arm, near) {
  const { C } = K;
  const pts = armShape(K, sh, arm);
  strokeShape(ctx, K, pts);
  ctx.fillStyle = K.tone(a, near ? C.base : K.mixHex(C.base, C.sh, 0.4));
  ctx.fill();
  ctx.save();
  strokeShape(ctx, K, pts);
  ctx.clip();
  K.soft(ctx, a, K.add(arm.J, [0.4, -0.9]), 2.4, 0.8, C.lt);
  K.soft(ctx, a, K.add(arm.F, [0.6, -0.7]), 1.6, 0.8, C.lt);
  K.soft(ctx, a, K.add(arm.J, [-0.4, 1.2]), 2.2, 0.55, C.sh);
  ctx.restore();
}
function farArm(ctx, a, mode, sk, K, front) {
  const g = bits(a, sk, K);
  if (g.farFront !== front) return;
  // the bucket first (its handle under the nub that holds it); both in front of its glass shell, so outlined in
  // their own fill pass too. (The bucket stays when it tucks away; its nub fades in with it.)
  if (mode === 'fill') drawBucket(ctx, a, 'line', g, K);
  drawBucket(ctx, a, mode, g, K);
  ctx.save();
  ctx.globalAlpha *= K.tuckedOut(sk);
  const pts = armShape(K, g.shF, g.armF);
  strokeShape(ctx, K, pts);
  K.line(ctx);
  if (mode !== 'line') paintArm(ctx, a, K, sk, g.shF, g.armF, front);
  ctx.restore();
}
export const drawArmF = (ctx, a, mode, sk, K) => farArm(ctx, a, mode, sk, K, false);
export const drawArmFfront = (ctx, a, mode, sk, K) => farArm(ctx, a, mode, sk, K, true);
export function drawArmN(ctx, a, mode, sk, K) {
  const g = bits(a, sk, K);
  const pts = armShape(K, g.shN, g.armN);
  // (over its body: outlined in the fill pass too, all but where it grows out of the body, which stays seamless)
  const outline = () => {
    ctx.save();
    ctx.beginPath();
    ctx.rect(-60, -80, 120, 100);
    ctx.arc(g.shN[0], g.shN[1], 2.3, 0, TAU);
    ctx.clip('evenodd');
    strokeShape(ctx, K, pts);
    K.line(ctx);
    ctx.restore();
  };
  outline();
  if (mode === 'line') return;
  // a soft shade cast on its body under the arm
  paintArm(ctx, a, K, sk, g.shN, g.armN, true);
}

// ---------- the squeegee ----------
function drawTool(ctx, a, mode, sk, K) {
  const g = bits(a, sk, K);
  const { foot, top } = g;
  const dir = K.unit(Math.atan2(top[1] - foot[1], top[0] - foot[0]));
  const nrm = [-dir[1], dir[0]];
  const at = (u, s = 0) => K.add(K.mix(foot, top, u), K.mul(nrm, s));
  // the blade: a rubber strip along the glass, seen a little from above, its holder over it; flat on the glass while
  // it's put down there, and square across the end of its pole when it's swung up off it
  const bw = 4.6;
  const dy = foot[1] + 0.6;
  const rot = (Math.atan2(dir[1], dir[0]) + Math.PI / 2) * (1 - g.flat);
  const B = (pts) => pts.map(([x, y]) => K.add(foot, K.turn([x - foot[0], y + dy - foot[1]], rot)));
  const blade = B([[foot[0] - bw, -1.1], [foot[0] + bw, -1.1], [foot[0] + bw + 0.3, 0], [foot[0] - bw + 0.3, 0]]);
  const holder = B(K.loopThrough([[foot[0] - bw + 0.3, -1], [foot[0] - 1.2, -2.4], [foot[0] + 1.6, -2.5], [foot[0] + bw - 0.1, -1.1], [foot[0], -0.9]], 4));
  const BP = (x, y) => B([[x, y]])[0];
  const pole = tube(K, [at(0.06), at(0.5), at(1)], [1.35, 1.3, 1.3]);
  const grip = tube(K, [at(0.84), at(0.92), at(1)], [1.75, 1.8, 1.7]);
  const all = (fn) => {
    for (const s of [blade, holder, pole, grip]) {
      strokeShape(ctx, K, s);
      fn(s);
    }
  };
  // (held in front of its body: outlined whole in its own fill pass, so its edges show over the body)
  const outline = () => all(() => K.line(ctx));
  if (mode === 'line') return outline();
  outline();
  // the pole: sky-blue plastic, lit down its right side
  strokeShape(ctx, K, pole);
  ctx.fillStyle = K.tone(a, POLE.base);
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.beginPath();
  ctx.moveTo(...at(0.06, 0.35));
  ctx.lineTo(...at(1, 0.35));
  ctx.strokeStyle = K.toneA(a, POLE.lt, 0.9);
  ctx.lineWidth = 0.45;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(...at(0.06, -0.45));
  ctx.lineTo(...at(1, -0.45));
  ctx.strokeStyle = K.toneA(a, POLE.sh, 0.8);
  ctx.lineWidth = 0.4;
  ctx.stroke();
  ctx.restore();
  // the grip: coral, ridged
  strokeShape(ctx, K, grip);
  ctx.fillStyle = K.tone(a, GRIP.base);
  ctx.fill();
  ctx.save();
  ctx.clip();
  for (const u of [0.87, 0.91, 0.95]) {
    ctx.beginPath();
    ctx.moveTo(...at(u, -1));
    ctx.lineTo(...at(u, 1));
    ctx.strokeStyle = K.toneA(a, GRIP.sh, 0.8);
    ctx.lineWidth = 0.3;
    ctx.stroke();
  }
  K.soft(ctx, a, at(0.93, 0.4), 1, 0.6, '#ffffff');
  ctx.restore();
  // the rubber blade and the holder
  strokeShape(ctx, K, blade);
  ctx.fillStyle = K.tone(a, RUBBER.base);
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.beginPath();
  ctx.moveTo(...BP(foot[0] - bw, -0.85));
  ctx.lineTo(...BP(foot[0] + bw, -0.85));
  ctx.strokeStyle = K.toneA(a, RUBBER.lt, 0.9);
  ctx.lineWidth = 0.35;
  ctx.stroke();
  ctx.restore();
  strokeShape(ctx, K, holder);
  ctx.fillStyle = K.tone(a, HOLDER.base);
  ctx.fill();
  ctx.save();
  ctx.clip();
  K.soft(ctx, a, BP(foot[0] + 1, -2.2), 2.6, 0.9, HOLDER.lt);
  K.soft(ctx, a, BP(foot[0] - 2.6, -0.9), 2.2, 0.5, HOLDER.sh);
  ctx.restore();
}
export { drawTool };

// ---------- the bucket ----------
function drawBucket(ctx, a, mode, g, K) {
  const h = g.bucketAt;
  ctx.save();
  ctx.translate(...h);
  ctx.rotate(-g.swing);
  // its handle: a wire arc from the rim's ears up to the nub
  const rimY = 2.6;
  const rw = 2.9;
  const bw = 2.3;
  const bh = 4.4;
  const body = [[-rw, rimY], [rw, rimY], [bw, rimY + bh - 0.6], [bw - 0.6, rimY + bh], [-bw + 0.6, rimY + bh], [-bw, rimY + bh - 0.6]];
  const bodyS = K.loopThrough(body, 2);
  const rim = Array.from({ length: 18 }, (_, i) => {
    const an = (i / 18) * TAU;
    return [Math.cos(an) * rw, rimY + Math.sin(an) * 0.75];
  });
  if (mode === 'line') {
    ctx.beginPath();
    ctx.moveTo(-rw + 0.2, rimY);
    ctx.bezierCurveTo(-rw + 0.2, -0.4, rw - 0.2, -0.4, rw - 0.2, rimY);
    ctx.strokeStyle = K.INK;
    ctx.lineWidth = 1.3;
    ctx.stroke();
    strokeShape(ctx, K, bodyS);
    K.addShape(ctx, rim);
    K.line(ctx);
    ctx.restore();
    return;
  }
  ctx.beginPath();
  ctx.moveTo(-rw + 0.2, rimY);
  ctx.bezierCurveTo(-rw + 0.2, -0.4, rw - 0.2, -0.4, rw - 0.2, rimY);
  ctx.strokeStyle = K.tone(a, TIN.deep);
  ctx.lineWidth = 0.45;
  ctx.stroke();
  // the tin: lit on its right, a coral band round it, two rings pressed in
  strokeShape(ctx, K, bodyS);
  const gr = ctx.createLinearGradient(-rw, 0, rw, 0);
  gr.addColorStop(0, K.tone(a, TIN.sh));
  gr.addColorStop(0.55, K.tone(a, TIN.base));
  gr.addColorStop(0.82, K.tone(a, TIN.lt));
  gr.addColorStop(1, K.tone(a, TIN.base));
  ctx.fillStyle = gr;
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.fillStyle = K.tone(a, TIN.band);
  ctx.fillRect(-rw, rimY + 1.7, rw * 2, 1);
  for (const y of [rimY + 1.2, rimY + 3.4]) {
    ctx.beginPath();
    ctx.moveTo(-rw, y);
    ctx.quadraticCurveTo(0, y + 0.45, rw, y);
    ctx.strokeStyle = K.toneA(a, TIN.deep, 0.5);
    ctx.lineWidth = 0.25;
    ctx.stroke();
  }
  ctx.restore();
  // its rim, and the suds heaped in it
  strokeShape(ctx, K, rim);
  ctx.fillStyle = K.tone(a, TIN.lt);
  ctx.fill();
  for (const [x, y, r] of [[-1.5, rimY - 0.3, 1.1], [0, rimY - 0.7, 1.3], [1.5, rimY - 0.3, 1.05], [0.7, rimY - 1.4, 0.8], [-0.7, rimY - 1.2, 0.75]]) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fillStyle = K.tone(a, SUDS.base);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x - r * 0.3, y + r * 0.35, r * 0.6, 0, TAU);
    ctx.fillStyle = K.toneA(a, SUDS.sh, 0.7);
    ctx.fill();
  }
  ctx.beginPath();
  ctx.arc(1.1, rimY - 2.6, 0.45, 0, TAU);
  ctx.strokeStyle = K.toneA(a, SUDS.bub, 0.9);
  ctx.lineWidth = 0.2;
  ctx.stroke();
  ctx.restore();
}
