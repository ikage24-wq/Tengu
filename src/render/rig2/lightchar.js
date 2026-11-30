// Rig 2's character light (docs/rigging.md section 19, 2026-11-30): the light and shade a character takes in the
// world, drawn by any rig in one of two ways.
//
// 1. Its drawn parts: the rig draws the figure as it always has into a layer (a reused canvas, transparent), and
//    the pass lights the figure from its own silhouette, so the light always follows the bones:
//      const L = makeCharLight();              one per scene: its canvases are reused, never one a frame
//      const g = L.layer(w, h);                 draw the figure into g (its feet at `foot`)
//      L.draw(ctx, x, y, { foot, h, ink }, env, { skin, casters, shine, face, inkCol, only })
//    env is light.js's charLightAt (the area's grade, the lamps near by, the time). Place the layer on whole pixels
//    and draw the figure into it at its own fraction of a pixel, so it's never resampled (stays crisp). It lays:
//      amb       the area's ambient (never below the reading floor)
//      shade     a cool violet band on the side away from the key light (upper left), hue-shifted, never grey
//      core      the core shadow, deepest just past the terminator (the far edge keeps a little reflected light)
//      term      the terminator: a narrow warm, saturated band where light turns to shade, strongest on skin
//      feet      a soft darkening toward the feet (the floor's occlusion)
//      cast      cast shadows: each caster's shape (bangs, a hat's brim, an arm across the body) offset away
//                from the light onto what it may fall on (its `on` shape), clipped inside the figure
//      inkShade  the outline deeper in the shade; inkLit lighter on the lit side
//      key       the warm key light on the lit side; high a small highlight up top
//      rim       a thin rim light inside the outline on the side away from the key, in the area's light colour,
//                so the figure reads against any background
//      bounce    light thrown up from the ground into the lower shade, in the ground's colour
//      local     each near lamp, torch or crystal: the side facing it lit in its colour (by distance, softened
//                inverse square), one smooth sweep across the figure toward it plus its facing edges, and the
//                whole figure lifted a little; the far side keeps the ambient
//      shine     the hair's shine band (the "angel ring") along the hair's flow, toward the light
//    `face` (a shape) keeps a face clean: most of the shade and the terminator lifted off it. The soft light layers
//    work at half resolution (a soft-cel feather for free when they're scaled back up), a pixel clear of the
//    outline; the edge work (rim, ink, highlight) at full resolution so the outline stays crisp. Every canvas is
//    kept and reused. Nothing is keyed on the clock: flicker comes in through env.
//    A rig drawing from cached sprites can keep the lit picture by its own sprite key and the grade's step.
//
// 2. Its shapes: a rig drawing a part live (or into a cached sprite) fills the part with the bands itself, in the
//    part's own frame: roundBands (heads, bellies, hats, ears, round props) and tubeBands (limbs, tails, posts),
//    with lightIn(M) giving the key light's way in the part's frame, so the lit side stays toward the light
//    whichever way the bone turns. Their colours come from light.js's ramp (cached per colour).
//
// contactShadow(ctx, x, y, w, h, lift, env) is the soft shadow under a character's feet: tighter and darker on the
// ground, wider and fainter as it jumps, leaning away from a strong lamp.

import { KEY, ramp, rgba, mix, lightIn } from './light.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const LN = Math.hypot(KEY.dir[0], KEY.dir[1]);
const LX = KEY.dir[0] / LN;
const LY = KEY.dir[1] / LN;

function canvas(w, h) {
  if (typeof OffscreenCanvas !== 'undefined') return new OffscreenCanvas(w, h);
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

export function makeCharLight({ res = 0.5 } = {}) {
  const pool = {};
  // (a kept canvas, grown when needed, never made again for the same size or smaller)
  const get = (name, w, h) => {
    let c = pool[name];
    if (!c) c = pool[name] = { cv: canvas(Math.max(1, w), Math.max(1, h)) };
    if (c.cv.width < w || c.cv.height < h) {
      c.cv.width = Math.max(c.cv.width, w);
      c.cv.height = Math.max(c.cv.height, h);
    }
    const g = c.cv.getContext('2d');
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalAlpha = 1;
    g.globalCompositeOperation = 'source-over';
    g.filter = 'none';
    g.clearRect(0, 0, c.cv.width, c.cv.height);
    return g;
  };
  let srcW = 0;
  let srcH = 0;
  // The layer the rig draws its figure into (full resolution, transparent).
  function layer(w, h) {
    srcW = Math.ceil(w);
    srcH = Math.ceil(h);
    const g = get('src', srcW, srcH);
    return g;
  }

  // (mask helpers, at the light layers' resolution: a = b - b moved by (dx, dy))
  const cut = (dst, base, dx, dy) => {
    dst.drawImage(base.canvas, 0, 0);
    dst.globalCompositeOperation = 'destination-out';
    dst.drawImage(base.canvas, dx, dy);
    dst.globalCompositeOperation = 'source-over';
    return dst;
  };
  // (a mask turned into a colour at an alpha, laid onto a light layer with a blend)
  const lay = (dstName, mask, col, alpha, op) => {
    if (alpha <= 0.003) return;
    const t = pool.tint.cv.getContext('2d');
    t.globalCompositeOperation = 'source-over';
    t.globalAlpha = 1;
    t.clearRect(0, 0, t.canvas.width, t.canvas.height);
    t.drawImage(mask.canvas, 0, 0);
    t.globalCompositeOperation = 'source-in';
    t.fillStyle = col;
    t.fillRect(0, 0, t.canvas.width, t.canvas.height);
    t.globalCompositeOperation = 'source-over';
    const d = pool[dstName].cv.getContext('2d');
    d.globalCompositeOperation = op;
    d.globalAlpha = clamp(alpha, 0, 1);
    d.drawImage(t.canvas, 0, 0);
    d.globalAlpha = 1;
    d.globalCompositeOperation = 'source-over';
  };

  // Light the figure in the layer and draw it onto ctx with its top-left at (x, y) (screen px, ctx untransformed).
  //   fig: { foot: [x, y] its feet in the layer, h its height (px), ink: its outline's width (px) }
  //   opts: { skin (0..1), casters: [{ draw(g), on(g), depth, amt }], shine: { draw(g), frame }, face(g), inkCol, only }
  //   (casters, shine and face draw in the layer's pixels; `frame` maps the head's own space, radius 1, into them)
  function draw(ctx, x, y, fig, env, opts = {}) {
    const W = srcW;
    const H = srcH;
    const src = pool.src.cv;
    const k = res;
    const w2 = Math.ceil(W * k);
    const h2 = Math.ceil(H * k);
    const has = (name) => !opts.only || opts.only.has(name);
    const h = fig.h * k;
    // (the soft light layers stay a pixel clear of the outline: scaled back up, they never bleed into the ink)
    const ink = Math.max(1, (fig.ink ?? 2) * k) + 1;
    const footY = fig.foot[1] * k;

    // The silhouette (white), and the figure inside its outline (the ink band taken off all round).
    const C = get('sil', w2, h2);
    C.drawImage(src, 0, 0, W, H, 0, 0, w2, h2);
    C.globalCompositeOperation = 'source-in';
    C.fillStyle = '#fff';
    C.fillRect(0, 0, w2, h2);
    C.globalCompositeOperation = 'source-over';
    const E = get('ero', w2, h2);
    E.drawImage(C.canvas, 0, 0);
    E.globalCompositeOperation = 'destination-in';
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [0.7, 0.7], [-0.7, 0.7], [0.7, -0.7], [-0.7, -0.7]]) E.drawImage(C.canvas, dx * ink, dy * ink);
    E.globalCompositeOperation = 'source-over';
    get('tint', w2, h2);
    const m1 = get('m1', w2, h2);
    const m2 = get('m2', w2, h2);

    // The multiply layer: the ambient, then every darkening.
    const LM = get('lm', w2, h2);
    LM.fillStyle = has('amb') ? env.amb : '#ffffff';
    LM.fillRect(0, 0, w2, h2);
    const d = h * 0.085;
    const S = (dd, dst) => cut(dst, C, LX * dd, LY * dd);
    // (a face is kept clean: most of the bands lifted off where the rig says the face is)
    const spare = (dst, amt) => {
      if (!opts.face) return;
      dst.globalCompositeOperation = 'destination-out';
      dst.globalAlpha = amt;
      dst.save();
      dst.scale(k, k);
      dst.fillStyle = '#fff';
      opts.face(dst);
      dst.restore();
      dst.globalAlpha = 1;
      dst.globalCompositeOperation = 'source-over';
    };
    if (has('shade')) {
      S(d, m1);
      spare(m1, 0.65);
      lay('lm', m1, env.shade, env.shadeAmt, 'multiply');
    }
    if (has('core')) {
      m1.clearRect(0, 0, w2, h2);
      m2.clearRect(0, 0, w2, h2);
      S(d, m1);
      S(d * 0.5, m2);
      m1.globalCompositeOperation = 'destination-out';
      m1.drawImage(m2.canvas, 0, 0);
      m1.globalCompositeOperation = 'source-over';
      spare(m1, 0.85);
      lay('lm', m1, env.deep, env.shadeAmt * 0.3, 'multiply');
    }
    if (has('term')) {
      m1.clearRect(0, 0, w2, h2);
      m2.clearRect(0, 0, w2, h2);
      S(d * 1.12, m1);
      S(d * 0.9, m2);
      m1.globalCompositeOperation = 'destination-out';
      m1.drawImage(m2.canvas, 0, 0);
      m1.globalCompositeOperation = 'source-over';
      spare(m1, 0.85);
      lay('lm', m1, env.term, env.termAmt * (0.75 + 0.5 * (opts.skin ?? 0.4)), 'multiply');
    }
    if (has('feet')) {
      const gr = LM.createLinearGradient(0, footY - h * 0.5, 0, footY);
      gr.addColorStop(0, rgba(env.shade, 0));
      gr.addColorStop(1, rgba(env.shade, env.feetAmt));
      LM.globalCompositeOperation = 'multiply';
      LM.fillStyle = gr;
      LM.fillRect(0, footY - h * 0.5, w2, h * 0.5 + 2);
      LM.globalCompositeOperation = 'source-over';
    }
    if (has('local')) {
      for (const l of env.locals ?? []) {
        // (the side facing a lamp lit by it, the lamp's colour taking the ambient's place: one smooth sweep across
        // the whole figure toward the lamp, so thin limbs never break into patches; then its facing edges)
        const cx = fig.foot[0] * k;
        const cy = footY - h * 0.5;
        m1.clearRect(0, 0, w2, h2);
        const gr = m1.createLinearGradient(cx - l.dir[0] * h * 0.2, cy - l.dir[1] * h * 0.2, cx + l.dir[0] * h * 0.45, cy + l.dir[1] * h * 0.45);
        gr.addColorStop(0, 'rgba(255,255,255,0)');
        gr.addColorStop(1, '#fff');
        m1.fillStyle = gr;
        m1.fillRect(0, 0, w2, h2);
        m1.globalCompositeOperation = 'destination-in';
        m1.drawImage(E.canvas, 0, 0);
        m1.globalCompositeOperation = 'source-over';
        lay('lm', m1, mix(l.col, '#ffffff', 0.3), Math.min(0.55, l.amt * 0.7), 'source-over');
        m1.clearRect(0, 0, w2, h2);
        cut(m1, E, -l.dir[0] * h * 0.06, -l.dir[1] * h * 0.06);
        lay('lm', m1, mix(l.col, '#ffffff', 0.2), Math.min(0.6, l.amt * 0.8), 'source-over');
      }
    }
    if (has('cast')) {
      for (const cs of opts.casters ?? []) {
        // (the caster moved away from the light by its height above what it falls on, less the caster itself,
        // on its receiver only, inside the outline)
        m1.clearRect(0, 0, w2, h2);
        m1.save();
        m1.scale(k, k);
        m1.translate(-LX * cs.depth, -LY * cs.depth);
        cs.draw(m1);
        m1.restore();
        m1.globalCompositeOperation = 'destination-out';
        m1.save();
        m1.scale(k, k);
        cs.draw(m1);
        m1.restore();
        m1.globalCompositeOperation = 'destination-in';
        if (cs.on) {
          m2.clearRect(0, 0, w2, h2);
          m2.save();
          m2.scale(k, k);
          cs.on(m2);
          m2.restore();
          m1.drawImage(m2.canvas, 0, 0);
        }
        m1.drawImage(E.canvas, 0, 0);
        m1.globalCompositeOperation = 'source-over';
        lay('lm', m1, cs.col ?? env.shade, (cs.amt ?? 0.55) * (0.6 + 0.4 * env.shadeAmt), 'multiply');
      }
    }
    // The screen layer: every light, added.
    const LA = get('la', w2, h2);
    LA.fillStyle = '#000';
    LA.fillRect(0, 0, w2, h2);
    const lit = (dd, dst, base = E) => cut(dst, base, -LX * dd, -LY * dd);
    if (has('key')) {
      m1.clearRect(0, 0, w2, h2);
      lit(h * 0.07, m1);
      lay('la', m1, env.key, env.keyAmt, 'lighter');
    }
    if (has('bounce')) {
      m1.clearRect(0, 0, w2, h2);
      cut(m1, E, 0, -h * 0.05);
      m1.globalCompositeOperation = 'destination-in';
      const gr = m1.createLinearGradient(0, footY - h * 0.55, 0, footY);
      gr.addColorStop(0, 'rgba(255,255,255,0)');
      gr.addColorStop(1, '#fff');
      m1.fillStyle = gr;
      m1.fillRect(0, 0, w2, h2);
      m1.globalCompositeOperation = 'source-over';
      lay('la', m1, env.bounce, env.bounceAmt, 'lighter');
    }
    if (has('local')) {
      for (const l of env.locals ?? []) {
        // (the side facing the lamp lit in its colour, a softer wrap round it, the whole figure lifted a little)
        m1.clearRect(0, 0, w2, h2);
        cut(m1, E, -l.dir[0] * h * 0.07, -l.dir[1] * h * 0.07);
        lay('la', m1, l.col, Math.min(0.32, l.amt * 0.36), 'screen');
        lay('la', E, l.col, Math.min(0.12, l.amt * 0.1), 'screen');
      }
    }
    // The figure lit: on its ink colour (so its soft edge stays ink), times the multiply layer, plus the light
    // layer; then the edge work at full resolution, so the outline stays crisp; then cut back to its outline.
    const O = get('out', W, H);
    O.fillStyle = opts.inkCol ?? '#8a4f72';
    O.fillRect(0, 0, W, H);
    O.drawImage(src, 0, 0);
    O.imageSmoothingEnabled = true;
    O.globalCompositeOperation = 'multiply';
    O.drawImage(LM.canvas, 0, 0, w2, h2, 0, 0, W, H);
    O.globalCompositeOperation = 'screen';
    O.drawImage(LA.canvas, 0, 0, w2, h2, 0, 0, W, H);
    O.globalCompositeOperation = 'source-over';
    if (has('rim') || has('inkShade') || has('inkLit') || has('high')) edges(O, src, W, H, fig, env, has);
    O.globalCompositeOperation = 'destination-in';
    O.drawImage(src, 0, 0);
    O.globalCompositeOperation = 'source-over';
    // The hair's shine (full resolution: a crisp band), clipped to the hair.
    if (has('shine') && opts.shine) shineOn(O, opts.shine, env);
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(O.canvas, 0, 0, W, H, x, y, W, H);
    ctx.restore();
  }

  // The edge work, at full resolution: the outline deeper in the shade and a touch lighter where the light falls,
  // a thin rim light just inside the outline on the side away from the key (feathered inward), and a small
  // highlight inside the outline up top on the lit side.
  function edges(O, src, W, H, fig, env, has) {
    const h = fig.h;
    const inkW = Math.max(1, fig.ink ?? 2);
    const CF = get('silF', W, H);
    CF.drawImage(src, 0, 0);
    CF.globalCompositeOperation = 'source-in';
    CF.fillStyle = '#fff';
    CF.fillRect(0, 0, W, H);
    CF.globalCompositeOperation = 'source-over';
    const EF = get('eroF', W, H);
    EF.drawImage(CF.canvas, 0, 0);
    EF.globalCompositeOperation = 'destination-in';
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [0.7, 0.7], [-0.7, 0.7], [0.7, -0.7], [-0.7, -0.7]]) EF.drawImage(CF.canvas, dx * inkW, dy * inkW);
    EF.globalCompositeOperation = 'source-over';
    const f1 = get('f1', W, H);
    const f2 = get('f2', W, H);
    get('tintF', W, H);
    const put = (mask, col, alpha, op) => {
      if (alpha <= 0.003) return;
      const t = pool.tintF.cv.getContext('2d');
      t.globalCompositeOperation = 'source-over';
      t.clearRect(0, 0, t.canvas.width, t.canvas.height);
      t.drawImage(mask.canvas, 0, 0);
      t.globalCompositeOperation = 'source-in';
      t.fillStyle = col;
      t.fillRect(0, 0, t.canvas.width, t.canvas.height);
      t.globalCompositeOperation = 'source-over';
      O.globalCompositeOperation = op;
      O.globalAlpha = clamp(alpha, 0, 1);
      O.drawImage(t.canvas, 0, 0);
      O.globalAlpha = 1;
      O.globalCompositeOperation = 'source-over';
    };
    const band = (dst) => {
      dst.clearRect(0, 0, W, H);
      dst.drawImage(CF.canvas, 0, 0);
      dst.globalCompositeOperation = 'destination-out';
      dst.drawImage(EF.canvas, 0, 0);
      dst.globalCompositeOperation = 'source-over';
    };
    const within = (dst, other) => {
      dst.globalCompositeOperation = 'destination-in';
      dst.drawImage(other.canvas, 0, 0);
      dst.globalCompositeOperation = 'source-over';
    };
    if (has('inkShade')) {
      band(f1);
      f2.clearRect(0, 0, W, H);
      cut(f2, CF, LX * h * 0.09, LY * h * 0.09);
      within(f1, f2);
      put(f1, env.deep, 0.42, 'multiply');
    }
    if (has('inkLit')) {
      band(f1);
      f2.clearRect(0, 0, W, H);
      cut(f2, CF, -LX * h * 0.07, -LY * h * 0.07);
      within(f1, f2);
      put(f1, mix(env.key, '#ffffff', 0.4), 0.04 + (0.08 * env.keyAmt) / 0.34, 'screen');
    }
    if (has('rim')) {
      const dr = Math.max(1, h * 0.016);
      f1.clearRect(0, 0, W, H);
      cut(f1, EF, LX * dr, LY * dr);
      put(f1, env.rim, env.rimAmt * 0.55, 'screen');
      f1.clearRect(0, 0, W, H);
      cut(f1, EF, LX * dr * 2.2, LY * dr * 2.2);
      put(f1, env.rim, env.rimAmt * 0.22, 'screen');
    }
    if (has('high')) {
      f1.clearRect(0, 0, W, H);
      cut(f1, EF, -LX * h * 0.012, -LY * h * 0.012);
      // (only up top: the crown and the shoulders catch it)
      const top = fig.foot[1] - h;
      f1.globalCompositeOperation = 'destination-in';
      const gr = f1.createLinearGradient(0, top, 0, top + h * 0.55);
      gr.addColorStop(0, '#fff');
      gr.addColorStop(0.5, '#fff');
      gr.addColorStop(1, 'rgba(255,255,255,0)');
      f1.fillStyle = gr;
      f1.fillRect(0, 0, W, H);
      f1.globalCompositeOperation = 'source-over';
      put(f1, mix(env.key, '#ffffff', 0.5), (env.keyAmt / 0.34) * 0.2, 'screen');
    }
  }

  // The hair's shine band: a ring of short glossy arcs round the crown, brightest toward the light, clipped to the
  // hair (its shape drawn by the rig), in the key light's colour (the moon's at night).
  function shineOn(O, sh, env) {
    const W = srcW;
    const H = srcH;
    // (the band drawn on its own, then cut to the hair in one go: each of its arcs keeps its own strength)
    const g = get('shineBand', W, H);
    g.save();
    // (the head's own frame, its radius 1: a matrix { a, b, c, d, e, f } from head space to the layer)
    const F = sh.frame;
    g.setTransform(F.a, F.b, F.c, F.d, F.e, F.f);
    // (the light's way in the head's own frame, mirrored or turned: the band's brightest middle faces it)
    const [lx, ly] = lightIn([F.a, F.b, F.c, F.d]);
    const mid = Math.atan2(ly, lx);
    const col = mix(env.key, '#ffffff', 0.45);
    const R0 = sh.ring ?? 0.7;
    const cy = sh.cy ?? -0.12;
    const segs = [-0.95, -0.42, 0.08, 0.55];
    segs.forEach((u, i) => {
      const a0 = mid + u - 0.2;
      const a1 = mid + u + 0.2;
      const wgt = 1 - Math.abs(u + 0.2) * 0.55;
      g.fillStyle = rgba(col, clamp((0.42 + 0.5 * env.keyAmt + 0.15 * env.rimAmt) * wgt, 0, 0.9));
      g.beginPath();
      // (each a lens along the ring: fat in its middle, pointed at its ends, a notch between)
      const n = 10;
      for (let j = 0; j <= n; j++) {
        const a = a0 + ((a1 - a0) * j) / n;
        const w = Math.sin((Math.PI * j) / n) * 0.085 * (i === 1 || i === 2 ? 1.15 : 0.85);
        const rr = R0 + w;
        const px = Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (j) g.lineTo(px, py);
        else g.moveTo(px, py);
      }
      for (let j = n; j >= 0; j--) {
        const a = a0 + ((a1 - a0) * j) / n;
        const w = Math.sin((Math.PI * j) / n) * 0.07;
        const rr = R0 - w;
        g.lineTo(Math.cos(a) * rr, cy + Math.sin(a) * rr);
      }
      g.closePath();
      g.fill();
    });
    g.restore();
    const hair = get('shine', W, H);
    sh.draw(hair);
    hair.globalCompositeOperation = 'source-in';
    hair.drawImage(g.canvas, 0, 0);
    hair.globalCompositeOperation = 'source-over';
    O.globalCompositeOperation = 'screen';
    O.drawImage(hair.canvas, 0, 0, W, H, 0, 0, W, H);
    O.globalCompositeOperation = 'source-over';
  }

  return { layer, draw, res };
}

// ---------- The contact shadow ----------
// Under a character's feet at (x, y) (screen px, whatever ctx's transform), its width w and height h (px), lifted
// `lift` px off the ground: a tight dark core and a soft wide skirt, in the area's shadow colour (never black); as
// it jumps the shadow widens and fades; a strong lamp leans it away a little.
export function contactShadow(ctx, x, y, w, h, lift, env) {
  const up = clamp(lift / (h * 0.7), 0, 1);
  const k = (env.contact?.amt ?? 0.6) * (1 - up * 0.72);
  const l = env.locals?.[0];
  const dx = l ? -l.dir[0] * w * 0.18 * l.amt : 0;
  const col = env.contact?.col ?? '#3a2d4f';
  const blob = (rx, ry, a0, mid) => {
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.translate(x + dx, y);
    ctx.scale(1, ry / rx);
    const gr = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
    gr.addColorStop(0, rgba(col, a0));
    gr.addColorStop(mid, rgba(col, a0 * 0.6));
    gr.addColorStop(1, rgba(col, 0));
    ctx.fillStyle = gr;
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };
  const spread = 1 + up * 0.55;
  blob(w * 0.62 * spread, w * 0.15 * spread, 0.26 * k, 0.5);
  blob(w * 0.34 * (1 + up * 0.9), w * 0.075 * (1 + up * 0.9), 0.55 * k * (1 - up * 0.5), 0.55);
}

// ---------- Shape mode: bands painted into a part's own shape ----------

// A round part (head, belly, hat crown, ear, fruit): the current path of g is filled with the base colour, then,
// clipped to it, its bands from a gradient centred toward the light: a highlight spot, the light, the base, the
// warm terminator, the shade and (only on big forms) the core shadow. `L` is the light's way in the part's frame
// (lightIn), `feather` how soft the band edges are (0.02 crisp cel .. 0.08 soft).
export function roundBands(g, base, cx, cy, r, L = [LX, LY], { skin = 0, feather = 0.035, high = true, ry = r, rot = 0, deep = true } = {}) {
  const R = ramp(base, { skin });
  g.save();
  g.fillStyle = base;
  g.fill();
  g.clip();
  g.translate(cx, cy);
  g.rotate(rot);
  g.scale(1, ry / r);
  const ox = L[0] * r * 0.42;
  const oy = L[1] * r * 0.42;
  const gr = g.createRadialGradient(ox, oy, 0, ox, oy, r * 1.42);
  const f = feather;
  const stops = [
    [0, high ? R.high : R.light], [0.15, high ? R.high : R.light], [0.15 + f, R.light], [0.4, R.light], [0.4 + f, base],
    [0.7, base], [0.7 + f * 0.6, R.term], [0.77, R.term], [0.77 + f, R.shade], [deep ? 0.9 : 1, R.shade], [1, deep ? R.deep : R.shade],
  ];
  for (const [u, c] of stops) gr.addColorStop(clamp(u, 0, 1), c);
  g.fillStyle = gr;
  g.fillRect(-r * 3, -r * 3, r * 6, r * 6);
  g.restore();
}

// A tube (limb, tail, post, branch) from a to b, radius r: its current path filled with bands across it, lit on
// the side facing the light, the terminator and shade on the other; the bands follow the tube as it turns.
const TUBE = new Map();
export function tubeBands(g, base, a, b, r, L = [LX, LY], { skin = 0, feather = 0.06 } = {}) {
  const R = ramp(base, { skin });
  const ax = b[0] - a[0];
  const ay = b[1] - a[1];
  const n = Math.hypot(ax, ay) || 1;
  // (across the tube: its normal, and how much of the light falls across it)
  const nx = -ay / n;
  const ny = ax / n;
  const s = clamp(nx * L[0] + ny * L[1], -1, 1);
  // (the band stops for this way across, in 32 steps of the light's angle: kept, never one a frame)
  const step = Math.round(s * 16);
  const key = `${base}|${skin}|${step}|${feather}`;
  let stops = TUBE.get(key);
  if (!stops) {
    const sq = step / 16;
    stops = [];
    let last = null;
    for (let i = 0; i <= 24; i++) {
      const u = (i / 24) * 2 - 1;
      // (N.L across a round tube, the light a little toward the viewer)
      const v = u * sq + Math.sqrt(Math.max(0, 1 - u * u)) * 0.55 * Math.sqrt(Math.max(0, 1 - sq * sq * 0.5));
      const band = v > 0.62 ? R.light : v > 0.05 ? base : v > -0.08 ? R.term : R.shade;
      if (band !== last) {
        if (last) stops.push([clamp((i - 0.5) / 24 - feather / 2, 0, 1), last]);
        stops.push([clamp((i - 0.5) / 24 + feather / 2, 0, 1), band]);
        last = band;
      }
    }
    stops.push([1, last]);
    if (TUBE.size > 2048) TUBE.clear();
    TUBE.set(key, stops);
  }
  g.save();
  g.fillStyle = base;
  g.fill();
  g.clip();
  const mx = (a[0] + b[0]) / 2;
  const my = (a[1] + b[1]) / 2;
  const gr = g.createLinearGradient(mx - nx * r, my - ny * r, mx + nx * r, my + ny * r);
  let prev = -1;
  for (const [u, c] of stops) {
    const v = Math.max(u, prev);
    gr.addColorStop(v, c);
    prev = v;
  }
  g.fillStyle = gr;
  g.fillRect(Math.min(a[0], b[0]) - r * 2, Math.min(a[1], b[1]) - r * 2, Math.abs(ax) + r * 4, Math.abs(ay) + r * 4);
  g.restore();
}

export { lightIn };
