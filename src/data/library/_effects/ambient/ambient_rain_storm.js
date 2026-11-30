// Storm: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// rain, seed 33) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'ambient_rain_storm',
  name: 'Storm',
  dur: 4,
  theme: 'shared',
  group: 'ambient',
  cat: 'weather',
  loop: true,
  tags: ['ambient', 'weather', 'rain', 'storm'],
  family: 'rain',
  seed: 33,
  opts: { style: 'storm' },
  layers: [
    { id: 'l1', name: 'Far rain', kind: 'streaks', t0: 0, t1: 4, ease: 'linear', a0: 0.6, a1: 0.6, n: 80, w: 700, h: 460, len: 11, thick: 1.4, angle: 102, cycles: 6, color: '#8fb4e8', core: '#eaf4ff', seed: 97 },
    { id: 'l2', name: 'Rain', kind: 'streaks', t0: 0, t1: 4, ease: 'linear', a0: 0.9, a1: 0.9, n: 96, w: 700, h: 460, len: 18, thick: 2.2, angle: 102, cycles: 8, color: '#8fb4e8', core: '#eaf4ff', seed: 40 },
    { id: 'l3', name: 'Splashes', kind: 'emit', t0: 0, t1: 4, ease: 'linear', a0: 1, a1: 1, y: 190, n: 16, w: 660, h: 8, s0: 2.6, s1: 3.6, rise: 2, cycles: 6, fin: 0.1, fout: 0.6, shape: 'splash', color: '#8fb4e8', core: '#eaf4ff', seed: 38 },
    { id: 'l4', name: 'Puddle rings', kind: 'ripples', t0: 0, t1: 4, ease: 'linear', a0: 0.8, a1: 0.8, y: 194, n: 8, s0: 10, s1: 10, w: 640, squash: 0.25, thick: 1.4, cycles: 2, color: '#8fb4e8', core: '#eaf4ff', seed: 85 },
    { id: 'l5', name: 'Haze', kind: 'wisps', t0: 0, t1: 4, ease: 'linear', a0: 0.35, a1: 0.35, y: 170, n: 5, w: 700, h: 40, s0: 40, s1: 40, stretch: 3, xcycles: 1, color: '#dce6f4', core: '#ffffff', seed: 7 },
    { id: 'l6', name: 'Lightning 1', kind: 'bolt', t0: 1.1, t1: 1.42, x: -120, y: -200, r0: 98, s0: 230, s1: 240, a0: 1, a1: 0.6, w: 26, segs: 8, fork: 2, thick: 3.4, flick: 4, ease: 'linear', color: '#fff2a8', core: '#ffffff', seed: 15 },
    { id: 'l7', name: 'Flash 1', kind: 'flash', t0: 1.1, t1: 1.44, s0: 1, s1: 1, a0: 0.28, a1: 0, ease: 'out', color: '#f4f0ff' },
    { id: 'l8', name: 'Lightning 2', kind: 'bolt', t0: 2.75, t1: 3.07, x: 170, y: -200, r0: 84, s0: 230, s1: 240, a0: 1, a1: 0.6, w: 26, segs: 8, fork: 2, thick: 3.4, flick: 4, ease: 'linear', color: '#fff2a8', core: '#ffffff', seed: 93 },
    { id: 'l9', name: 'Flash 2', kind: 'flash', t0: 2.75, t1: 3.09, s0: 1, s1: 1, a0: 0.28, a1: 0, ease: 'out', color: '#f4f0ff' },
  ],
};
