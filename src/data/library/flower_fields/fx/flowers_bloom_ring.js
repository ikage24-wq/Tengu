// Blooming ring: a saved item of the art library's Flower fields theme (docs/library.md), drafted by its generators
// (gen.js) and saved by its pack's session; painted by the game's own painters. Data only.
export default 
    { "id": "flowers_bloom_ring", "name": "Blooming ring", "dur": 1.1, "theme": "flower_fields", "tags": [ "heal", "flowers" ], "cat": "heal", "element": "nature", "size": "hit", "loop": false, "layers": [ 
    { "id": "l1", "name": "Floor glow", "kind": "glow", "ease": "smooth", "add": true, "t0": 0, "t1": 0.7, "y": 0, "squash": 0.35, "s0": 8, "s1": 34, "a0": 0.6, "a1": 0, "color": "#f4a3c2", "core": "#fff4f8" }, 
    { "id": "l2", "name": "Ring", "kind": "ring", "t0": 0, "t1": 0.75, "y": 0, "squash": 0.35, "s0": 6, "s1": 40, "a0": 0.9, "a1": 0, "thick": 5.5, "color": "#f4a3c2", "core": "#ffffff" }, 
    { "id": "l3", "name": "Bloom", "kind": "bloom", "t0": 0.08, "t1": 0.7, "y": -18, "n": 5, "s0": 5, "s1": 18, "a0": 1, "a1": 0, "open": 0.7, "color": "#ffe08a", "r0": 0, "r1": 60 }, 
    { "id": "l4", "name": "Petals rising", "kind": "petals", "t0": 0.1, "t1": 1.1, "x": 0, "y": -4, "s0": 4, "s1": 4, "a0": 1, "a1": 0.7, "color": "#f4a3c2", "core": "#ffe8f0", "n": 9, "seed": 21, "spread0": 10.2, "spread1": 34, "rise": 30, "fall": 0, "sway": 6, "swayHz": 0.8, "stagger": 0.25, "squash": 0.5, "ease": "linear" }, 
    { "id": "l5", "name": "Sparkles", "kind": "sparkles", "t0": 0.2, "t1": 1.1, "y": -14, "n": 6, "s0": 3.4, "s1": 2, "a0": 1, "a1": 0.3, "spread0": 4, "spread1": 26, "rise": 22, "color": "#fff2c0", "core": "#ffffff", "seed": 23 } ] };
