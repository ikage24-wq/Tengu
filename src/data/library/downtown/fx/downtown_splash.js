// Puddle splash: a saved item of the art library's Downtown city theme (docs/library.md), drafted by its generators
// (gen.js) and saved by its pack's session; painted by the game's own painters. Data only.
export default 
    { "id": "downtown_splash", "name": "Puddle splash", "dur": 0.9, "theme": "downtown", "tags": [ "rain", "puddle", "step" ], "cat": "impact", "element": "water", "size": "tap", "loop": false, "layers": [ 
    { "id": "l1", "name": "Ripples", "kind": "ripples", "t0": 0, "t1": 0.9, "ease": "linear", "a0": 1, "a1": 1, "n": 2, "s0": 18, "s1": 18, "w": 6, "squash": 0.28, "thick": 1.6, "stagger": 0.25, "color": "#a8d0f0", "core": "#ffffff", "seed": 41 }, 
    { "id": "l2", "name": "Burst", "kind": "icons", "a0": 1, "a1": 0.7, "t0": 0, "t1": 0.7, "y": -2, "n": 7, "s0": 2.6, "s1": 2, "cone": 150, "aim": -90, "spread0": 2, "spread1": 18, "rise": 14, "fall": 26, "shape": "drop", "color": "#a8d0f0", "core": "#ffffff", "seed": 44 }, 
    { "id": "l3", "name": "Icon", "kind": "glyph", "ease": "pop", "a0": 1, "a1": 1, "t0": 0, "t1": 0.35, "y": -4, "s0": 2, "s1": 7, "shape": "splash", "color": "#a8d0f0", "core": "#ffffff", "fadeOut": 0.5 } ] };
