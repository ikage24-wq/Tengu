// Warm window glow: a saved item of the art library's Cozy village theme (docs/library.md), drafted by its generators
// (gen.js) and saved by its pack's session; painted by the game's own painters. Data only.
export default 
    { "id": "village_window_glow", "name": "Warm window glow", "dur": 4, "theme": "village", "tags": [ "night", "window", "cosy" ], "cat": "ambient", "element": "holy", "size": "hit", "loop": true, "layers": [ 
    { "id": "l1", "name": "Glow", "kind": "halo", "ease": "linear", "t1": 4, "y": -22, "s0": 30, "s1": 30, "a0": 0.8, "a1": 0.8, "pulse": 0.12, "cycles": 2, "color": "#ffd890", "core": "#fff4d8", "squash": 1.15 }, 
    { "id": "l2", "name": "Warm motes", "kind": "drift", "t0": 0, "ease": "linear", "a0": 1, "a1": 1, "t1": 4, "y": -22, "n": 7, "w": 50, "h": 50, "cycles": -1, "s0": 2.6, "s1": 2.6, "shape": "mote", "color": "#ffe2a0", "core": "#ffffff", "twinkle": 0.5, "twK": 2, "sway": 3, "seed": 3 } ] };
