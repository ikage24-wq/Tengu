// Meadow bloom: a saved item of the art library's Meadow theme (docs/library.md), drafted by its generators
// (gen.js) and saved by its pack's session; painted by the game's own painters. Data only.
export default 
    { "id": "meadow_bloom_burst", "name": "Meadow bloom", "dur": 0.9, "theme": "meadow", "tags": [ "flowers", "burst" ], "cat": "magic", "element": "nature", "size": "hit", "loop": false, "layers": [ 
    { "id": "l1", "name": "Core", "kind": "glow", "ease": "smooth", "add": true, "t0": 0, "t1": 0.34, "y": -24, "s0": 6, "s1": 28, "a0": 1, "a1": 0, "color": "#bfe68a", "core": "#f6ffe8" }, 
    { "id": "l2", "name": "Bloom", "kind": "bloom", "t0": 0, "t1": 0.5, "y": -24, "n": 6, "s0": 6, "s1": 24, "a0": 1, "a1": 0, "open": 0.6, "color": "#f4a8c4", "r0": 10, "r1": 70 }, 
    { "id": "l3", "name": "Ring", "kind": "ring", "t0": 0.03, "t1": 0.55, "y": -24, "s0": 4, "s1": 34, "a0": 0.9, "a1": 0, "thick": 5, "color": "#bfe68a", "core": "#ffffff" }, 
    { "id": "l4", "name": "Petals out", "kind": "petals", "t0": 0.04, "t1": 0.9, "x": 0, "y": -24, "s0": 4, "s1": 4, "a0": 1, "a1": 0.8, "color": "#f4a8c4", "core": "#ffe4ee", "n": 8, "seed": 21, "spread0": 11.4, "spread1": 38, "rise": 0, "fall": 22, "sway": 6, "swayHz": 0.8, "stagger": 0.2, "squash": 0.5, "ease": "linear" }, 
    { "id": "l5", "name": "Sparkles", "kind": "sparkles", "t0": 0.1, "t1": 0.9, "y": -24, "n": 6, "s0": 3, "s1": 2, "a0": 1, "a1": 0.3, "spread0": 4, "spread1": 30, "rise": 6, "color": "#fff2c0", "core": "#ffffff", "seed": 23 } ] };
