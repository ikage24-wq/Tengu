// Area palettes (docs/studio.md, "Generators"): from one colour, a family of colour ramps that go together for an
// area, each five steps from lit to deep like the game's own ramps (render/roompieces/paint.js RAMP):
//   main    the colour itself
//   accent  its opposite, softened (flowers, trims, the thing that catches the eye)
//   second  a neighbour hue (the area's other plants, cloth, glass)
//   wood    a warm brown leaning to it (furniture, posts, bark)
//   stone   a quiet grey leaning to it (rocks, walls, paths)
//   deep    the area's shadow colour, cool and dark (night, deep shade, ink)
// Every ramp's lights lean warm and its shades lean cool (light warm, shadow cool: the art bible), and its deepest
// step is a soft ink, never near-black. `familyNotes` checks the family: each ramp steps darker evenly, the colours
// of the family tell apart from each other, every ramp's ink reads against its lit step.
import { rngOf } from './gen.js';

// hex <-> HSL (h in degrees, s and l 0..1)
export function hsl(hex) {
  const n = parseInt(hex.slice(1, 7), 16);
  const r = ((n >> 16) & 255) / 255;
  const g = ((n >> 8) & 255) / 255;
  const b = (n & 255) / 255;
  const mx = Math.max(r, g, b);
  const mn = Math.min(r, g, b);
  const l = (mx + mn) / 2;
  if (mx === mn) return [0, 0, l];
  const d = mx - mn;
  const s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
  const h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, s, l];
}
export function hex([h, s, l]) {
  const hh = (((h % 360) + 360) % 360) / 360;
  const f = (p, q, t) => {
    const u = ((t % 1) + 1) % 1;
    return u < 1 / 6 ? p + (q - p) * 6 * u : u < 1 / 2 ? q : u < 2 / 3 ? p + (q - p) * (2 / 3 - u) * 6 : p;
  };
  const S = Math.max(0, Math.min(1, s));
  const L = Math.max(0, Math.min(1, l));
  const q = L < 0.5 ? L * (1 + S) : L + S - L * S;
  const p = 2 * L - q;
  const c = [f(p, q, hh + 1 / 3), f(p, q, hh), f(p, q, hh - 1 / 3)];
  return `#${c.map((v) => Math.round(v * 255).toString(16).padStart(2, '0')).join('')}`;
}
export const luma = (h) => {
  const n = parseInt(h.slice(1, 7), 16);
  return (0.2126 * ((n >> 16) & 255) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255)) / 255;
};
// (a hue turned toward another by up to `by` degrees, the short way round)
const toward = (h, to, by) => {
  const d = ((to - h + 540) % 360) - 180;
  return h + Math.sign(d) * Math.min(Math.abs(d), by);
};
const WARM = 48;
const COOL = 262;

// A ramp from a colour: lit and light warmer and paler, shade and deep cooler and darker, the deepest a soft ink.
export function rampOf(h, s, l) {
  const L = Math.max(0.42, Math.min(0.66, l));
  return [
    hex([toward(h, WARM, 12), s * 0.72, Math.min(0.93, L + 0.3)]),
    hex([toward(h, WARM, 6), s * 0.88, Math.min(0.85, L + 0.15)]),
    hex([h, s, L]),
    hex([toward(h, COOL, 10), s * 0.92, L - 0.17]),
    hex([toward(h, COOL, 20), Math.max(0.18, s * 0.7), Math.max(0.16, L - 0.36)]),
  ];
}

export const ROLES = ['main', 'accent', 'second', 'wood', 'stone', 'deep'];
// The family from one colour (and a seed for its small turns): [{ role, ramp }]. Its turns tried again until the
// six tell apart (a quiet, greyish colour needs its second colour and its stone pushed further off).
export function areaFamily(base, seed = 1) {
  let best = null;
  for (let k = 0; k < 10; k++) {
    const fam = familyOnce(base, seed + k * 101, k);
    const n = familyNotes(fam).length;
    if (!best || n < best.n) best = { fam, n };
    if (!n) break;
  }
  return best.fam;
}
function familyOnce(base, seed, push) {
  const r = rngOf(seed);
  const [h, s0, l] = hsl(base);
  const s = Math.max(0.28, Math.min(0.75, s0));
  return [
    { role: 'main', ramp: rampOf(h, s, l) },
    { role: 'accent', ramp: rampOf(h + 180 + r.range(-25, 25), s * r.range(0.6, 0.85), 0.62) },
    { role: 'second', ramp: rampOf(h + (r() < 0.5 ? -1 : 1) * r.range(28, 48 + push * 8), Math.min(0.8, s * r.range(0.75, 0.95) + push * 0.04), l + r.range(-0.04, 0.06) - push * 0.015) },
    { role: 'wood', ramp: rampOf(toward(28, h, 12), r.range(0.32, 0.44), 0.5 - push * 0.01) },
    { role: 'stone', ramp: rampOf(toward(h, COOL, 20 + push * 8), Math.max(0.04, r.range(0.08, 0.16) - push * 0.01), 0.6 + push * 0.012) },
    { role: 'deep', ramp: rampOf(toward(h, COOL, 60), Math.min(0.5, s * 0.8), 0.44) },
  ];
}

// What's wrong with a family, in plain words ([] when it's fine).
export function familyNotes(fam) {
  const out = [];
  for (const { role, ramp } of fam) {
    const L = ramp.map(luma);
    for (let i = 1; i < 5; i++) if (L[i - 1] - L[i] < 0.045) out.push(`${role}: two steps read too alike`);
    if (L[0] - L[4] < 0.45) out.push(`${role}: its ink doesn't stand out from its light`);
  }
  // (the family's own colours tell apart)
  const own = fam.map((f) => f.ramp[2]);
  const rgb = (c) => {
    const n = parseInt(c.slice(1, 7), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  };
  for (let i = 0; i < own.length; i++) {
    for (let j = i + 1; j < own.length; j++) {
      const [a, b] = [rgb(own[i]), rgb(own[j])];
      if (Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) < 40) out.push(`${fam[i].role} and ${fam[j].role} are too alike`);
    }
  }
  return [...new Set(out)];
}
