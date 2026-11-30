// The City life pack's effects (docs/library.md, "A library effect"): ambient loops for the city (steam from vents
// and manholes, city lights twinkling, rain running down windows, pigeons' feathers and wings, leaves blowing down
// the street, snow in a lamp's light, neon flicker, dust and confetti) and a few themed moments (a honk, a hail for a
// taxi, a splash in a puddle, a coin in the meter...), in the studio's effect format: layers on a timeline drawn by
// the game's own effect painter (render/madefx.js, its kinds only). Soft and cute: sparkles never specks, nothing
// grim, loops that meet themselves.
const R2 = (v) => Math.round(v * 100) / 100;

// An effect from its layers (ids given in order).
export function fx(id, name, { dur, layers, theme, tags = [], cat = 'ambient', element, size = 'big', loop = false }) {
  return { id, name, dur: R2(dur), theme, tags, cat, ...(element ? { element } : {}), size, loop, layers: layers.map((l, i) => ({ id: `l${i + 1}`, ...l })) };
}
const base = (kind, name, o) => ({ name, kind, t0: 0, t1: o.dur ?? 3, ease: 'linear', a0: 1, a1: 1, ...o, dur: undefined });
const clean = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined));
// Icons born again and again in a patch, rising (steam, smoke, bubbles) or falling (drops running down glass).
export const emit = (o) => clean(base('emit', o.name ?? 'Emitter', o));
// Icons drifting through a wide area, wrapping round (weather, leaves, feathers, twinkles).
export const drift = (o) => clean(base('drift', o.name ?? 'Drift', o));
// Rain, sleet and wind lines.
export const streaks = (o) => clean(base('streaks', o.name ?? 'Streaks', o));
// Rings spreading on water or the ground.
export const ripples = (o) => clean(base('ripples', o.name ?? 'Ripples', o));
// Mist and fog.
export const wisps = (o) => clean(base('wisps', o.name ?? 'Mist', o));
// Shafts of light.
export const rays = (o) => clean(base('rays', o.name ?? 'Light', { add: true, ...o }));
// A soft breathing glow.
export const halo = (o) => clean(base('halo', o.name ?? 'Glow', { add: true, ...o }));
// One icon, popped in.
export const glyph = (o) => clean({ name: o.name ?? 'Icon', kind: 'glyph', ease: 'pop', a0: 1, a1: 1, ...o });
// A burst of icons flying out.
export const icons = (o) => clean({ name: o.name ?? 'Burst', kind: 'icons', a0: 1, a1: 0.7, ...o });
// Words in round bold letters.
export const text = (o) => clean({ name: o.name ?? 'Words', kind: 'text', ease: 'pop', a0: 1, a1: 1, ...o });
// The painter's classic kinds.
export const glow = (o) => clean({ name: o.name ?? 'Glow', kind: 'glow', ease: 'smooth', add: true, ...o });
export const ring = (o) => clean({ name: o.name ?? 'Ring', kind: 'ring', ...o });
export const sparkles = (o) => clean({ name: o.name ?? 'Sparkles', kind: 'sparkles', ...o });
export const puffs = (o) => clean({ name: o.name ?? 'Puffs', kind: 'puffs', ...o });
export const star = (o) => clean({ name: o.name ?? 'Star', kind: 'star', ...o });

// ---------- city recipes (shared by the pack's themes) ----------
// Steam from a vent or a manhole: soft clouds rising and spreading, a few curls.
export const steamLayers = ({ dur = 3, w = 22, rise = 72, color = '#f4f4fa', seed = 7, drift: dr = 6 } = {}) => [
  emit({ name: 'Steam', dur, n: 7, w, h: 4, s0: 6, s1: 17, rise, drift: dr, sway: 6, cycles: 2, fout: 0.55, shape: 'cloud', color, core: '#ffffff', seed }),
  emit({ name: 'Curls', dur, y: -10, n: 4, w: w * 0.8, h: 6, s0: 3, s1: 8, rise: rise * 0.7, drift: -dr, sway: 4, cycles: 3, fout: 0.5, shape: 'wisp', color, core: '#ffffff', seed: seed + 33 }),
];
// Lights twinkling in a wide window (distant windows, stars over a city): slow, warm, never moving far.
export const twinkleLayers = ({ dur = 4, w = 600, h = 220, n = 14, colors = ['#ffe6a0', '#fff4d8', '#ffd0e8', '#d8f0ff'], seed = 5 } = {}) => [
  drift({ name: 'Twinkling lights', dur, w, h, n, s0: 2.6, s1: 2.6, cycles: 0, xcycles: 0, twinkle: 0.85, twK: 2, shape: 'twinkle', colors, core: '#ffffff', seed }),
  drift({ name: 'Soft glints', dur, w, h, n: Math.round(n / 2), s0: 3.6, s1: 3.6, cycles: 0, xcycles: 0, twinkle: 0.9, twK: 1, shape: 'sparkle', colors, core: '#ffffff', seed: seed + 50, a0: 0.7, a1: 0.7 }),
];
// Rain on a window: drops running down the glass, a few new ones landing, soft streaks behind.
export const windowRainLayers = ({ dur = 3, w = 140, h = 120, seed = 9, color = '#cfe4f8' } = {}) => [
  streaks({ name: 'Rain beyond', dur, n: 10, w: w * 1.2, h: h * 1.3, len: 7, thick: 0.9, angle: 98, cycles: 4, color, core: '#f4faff', seed, a0: 0.45, a1: 0.45 }),
  emit({ name: 'Running drops', dur, y: -h * 0.2, n: 6, w, h: h * 0.6, s0: 2.2, s1: 3, rise: -h * 0.55, fall: 10, sway: 1.2, cycles: 2, fin: 0.1, fout: 0.3, tilt: 0, shape: 'drop', color, core: '#ffffff', seed: seed + 11 }),
  emit({ name: 'New drops', dur, y: -h * 0.1, n: 5, w, h: h * 0.8, s0: 1.6, s1: 2.2, rise: 0, cycles: 3, fin: 0.25, fout: 0.5, tilt: 0, shape: 'drop', color, core: '#ffffff', seed: seed + 23, a0: 0.8, a1: 0.8 }),
];
// Leaves blowing down a street in the wind (a wide band near the ground).
export const leafBlowLayers = ({ dur = 4, colors = ['#f0a060', '#e87a5a', '#ffc860', '#d89a58'], seed = 13 } = {}) => [
  drift({ name: 'Leaves on the wind', dur, y: -40, w: 700, h: 120, n: 9, s0: 4.4, s1: 4.4, cycles: 1, xcycles: 2, sway: 14, swayK: 2, spin: 2, flip: 2, shape: 'leaf', colors, core: '#fff8e8', seed }),
  drift({ name: 'Far leaves', dur, y: -80, w: 700, h: 160, n: 6, s0: 3, s1: 3, cycles: 1, xcycles: 1, sway: 10, swayK: 1, spin: 1, flip: 1, shape: 'leaf', colors, core: '#fff8e8', seed: seed + 40, a0: 0.7, a1: 0.7 }),
];
// Feathers drifting down (pigeons have just flown off) and a little flutter of wings crossing above.
export const featherLayers = ({ dur = 5, seed = 17, color = '#e4e4f0', wing = '#c8c8dc' } = {}) => [
  drift({ name: 'Feathers', dur, y: -60, w: 260, h: 200, n: 6, s0: 3.6, s1: 3.6, cycles: 1, xcycles: 0, sway: 12, swayK: 2, spin: 0, flip: 1, shape: 'feather', colors: [color, '#f4f2fa'], core: '#ffffff', seed }),
  drift({ name: 'Wings over', dur, y: -150, w: 640, h: 60, n: 4, s0: 4.6, s1: 4.6, cycles: 0, xcycles: 1, sway: 6, swayK: 3, shape: 'wing', colors: [wing, color], core: '#ffffff', seed: seed + 9, a0: 0.85, a1: 0.85 }),
];
// Snow falling through a lamp's light: a soft cone of light, flakes brighter inside it.
export const lampSnowLayers = ({ dur = 4, seed = 21 } = {}) => [
  rays({ name: 'Lamp light', dur, y: -40, n: 1, w: 80, h: 160, s0: 60, s1: 60, angle: 90, cycles: 1, color: '#fff0c8', core: '#fffbe8', seed, a0: 0.5, a1: 0.5 }),
  drift({ name: 'Snow in the light', dur, y: -40, w: 90, h: 170, n: 10, s0: 2.6, s1: 2.6, cycles: 1, xcycles: 0, sway: 6, swayK: 2, shape: 'flake', color: '#ffffff', core: '#fffbe8', seed: seed + 5 }),
  drift({ name: 'Snow beyond', dur, y: -60, w: 420, h: 260, n: 12, s0: 2, s1: 2, cycles: 1, xcycles: 0, sway: 8, swayK: 1, shape: 'flake', color: '#e8eef8', core: '#ffffff', seed: seed + 15, a0: 0.6, a1: 0.6 }),
];
// A word popping up with a puff (HONK!, TAXI!, BEEP): a feedback moment.
export const shoutLayers = ({ word: w = 'HONK!', color = '#ffd84a', core = '#fffbe8', s = 11, y = -36, seed = 31, shape = 'notes', extra = '#ff8a7a' } = {}) => [
  puffs({ t0: 0, t1: 0.5, y: y + 10, n: 5, s0: 3, s1: 6, a0: 0.8, a1: 0, spread0: 4, spread1: 16, color: '#f6f2ff', core: '#ffffff', seed }),
  text({ t0: 0, t1: 1, y, s0: 3, s1: s, text: w, wave: 2, waveK: 2, color, core, fadeOut: 0.25 }),
  icons({ t0: 0.05, t1: 0.9, y: y - 2, n: 4, s0: 3.4, s1: 3, cone: 120, aim: -90, spread0: 6, spread1: 22, rise: 10, shape, colors: [color, extra], core: '#ffffff', seed: seed + 7 }),
];
// A splash in a puddle: drops flying up and out, a ring spreading.
export const splashLayers = ({ color = '#a8d0f0', seed = 41 } = {}) => [
  ripples({ t0: 0, t1: 0.9, n: 2, s0: 18, s1: 18, w: 6, squash: 0.28, thick: 1.6, stagger: 0.25, color, core: '#ffffff', seed }),
  icons({ t0: 0, t1: 0.7, y: -2, n: 7, s0: 2.6, s1: 2, cone: 150, aim: -90, spread0: 2, spread1: 18, rise: 14, fall: 26, shape: 'drop', color, core: '#ffffff', seed: seed + 3 }),
  glyph({ t0: 0, t1: 0.35, y: -4, s0: 2, s1: 7, shape: 'splash', color, core: '#ffffff', fadeOut: 0.5 }),
];
// A coin popping out (into a meter, out of a machine), turning, with sparkles.
export const coinLayers = ({ seed = 51 } = {}) => [
  glyph({ t0: 0, t1: 0.8, y: -18, s0: 2, s1: 6.4, shape: 'coin', flip: 2, color: '#ffd66b', core: '#fffbe8', fadeOut: 0.3, bob: 2 }),
  sparkles({ t0: 0.1, t1: 0.9, y: -18, n: 6, s0: 2.8, s1: 2, a0: 1, a1: 0.3, spread0: 4, spread1: 18, rise: 8, color: '#fff2b0', core: '#ffffff', seed }),
  halo({ t0: 0, t1: 0.7, y: -18, s0: 4, s1: 12, a0: 0.7, a1: 0.7, fadeOut: 0.4, color: '#ffe08a', core: '#ffffff' }),
];
// Confetti falling (a parade, a grand opening): soft paper bits turning as they fall.
export const confettiLayers = ({ dur = 4, colors = ['#ff8ad0', '#8af0d8', '#fff06a', '#a8c8ff'], seed = 61 } = {}) => [
  drift({ name: 'Confetti', dur, y: -60, w: 640, h: 360, n: 16, s0: 2.6, s1: 2.6, cycles: 1, xcycles: 0, sway: 10, swayK: 2, spin: 2, flip: 3, shape: 'confetti', colors, core: '#ffffff', seed }),
  drift({ name: 'Streamers far', dur, y: -80, w: 640, h: 360, n: 8, s0: 1.8, s1: 1.8, cycles: 1, xcycles: 0, sway: 8, swayK: 1, spin: 1, flip: 2, shape: 'confetti', colors, core: '#ffffff', seed: seed + 9, a0: 0.6, a1: 0.6 }),
];
// Neon buzzing: a coloured glow breathing unevenly over a sign, a few sparks of light.
export const neonLayers = ({ dur = 2, color = '#ff8ad8', core = '#fff4fc', seed = 71 } = {}) => [
  halo({ name: 'Neon glow', dur, y: -20, s0: 28, s1: 28, squash: 0.55, pulse: 0.3, cycles: 5, color, core }),
  halo({ name: 'Flicker', dur, y: -20, s0: 16, s1: 16, squash: 0.5, pulse: 0.6, cycles: 9, color, core, a0: 0.6, a1: 0.6 }),
  drift({ name: 'Glints', dur, y: -20, w: 60, h: 30, n: 3, s0: 2.6, s1: 2.6, cycles: 0, xcycles: 0, twinkle: 1, twK: 4, shape: 'twinkle', color: core, core: '#ffffff', seed }),
];
// Dust kicked up (works, a bus pulling away): soft puffs rolling and settling.
export const dustLayers = ({ dur = 2.4, color = '#e8dcc8', seed = 81, w = 60 } = {}) => [
  emit({ name: 'Dust', dur, n: 6, w, h: 4, s0: 5, s1: 13, rise: 24, drift: 18, sway: 4, cycles: 2, fout: 0.6, shape: 'cloud', color, core: '#fffaf2', seed }),
  emit({ name: 'Grit', dur, n: 5, w: w * 0.8, h: 4, s0: 1.6, s1: 1.2, rise: 16, drift: 10, fall: 22, cycles: 2, fout: 0.5, shape: 'pellet', color, core: '#fffaf2', seed: seed + 3 }),
];
// Bubbles rising (a water cooler, a fountain, a fish-less tank): round, shiny, swaying.
export const bubbleLayers = ({ dur = 3, w = 20, rise = 60, seed = 91, color = '#bfe6ff' } = {}) => [
  emit({ name: 'Bubbles', dur, n: 6, w, h: 4, s0: 2, s1: 3.6, rise, sway: 3, cycles: 2, fout: 0.35, shape: 'bubble', color, core: '#ffffff', seed }),
];
