// Candy neon buzz: a saved item of the art library's Fun city theme (docs/library.md), drafted by its generators
// (gen.js) and saved by its pack's session; painted by the game's own painters. Data only.
export default 
    { "id": "fun_city_neon", "name": "Candy neon buzz", "dur": 2, "theme": "fun_city", "tags": [ "neon", "night" ], "cat": "ambient", "element": "thunder", "size": "hit", "loop": true, "layers": [ 
    { "id": "l1", "name": "Neon glow", "kind": "halo", "t0": 0, "t1": 2, "ease": "linear", "a0": 1, "a1": 1, "add": true, "y": -20, "s0": 28, "s1": 28, "squash": 0.55, "pulse": 0.3, "cycles": 5, "color": "#8af0d8", "core": "#f0fffa" }, 
    { "id": "l2", "name": "Flicker", "kind": "halo", "t0": 0, "t1": 2, "ease": "linear", "a0": 0.6, "a1": 0.6, "add": true, "y": -20, "s0": 16, "s1": 16, "squash": 0.5, "pulse": 0.6, "cycles": 9, "color": "#8af0d8", "core": "#f0fffa" }, 
    { "id": "l3", "name": "Glints", "kind": "drift", "t0": 0, "t1": 2, "ease": "linear", "a0": 1, "a1": 1, "y": -20, "w": 60, "h": 30, "n": 3, "s0": 2.6, "s1": 2.6, "cycles": 0, "xcycles": 0, "twinkle": 1, "twK": 4, "shape": "twinkle", "color": "#f0fffa", "core": "#ffffff", "seed": 80 } ] };
