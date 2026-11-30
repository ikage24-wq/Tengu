// Lotus mend: a saved item of the art library's Swamp and bog theme (docs/library.md), drafted by its generators
// (gen.js) and saved by its pack's session; painted by the game's own painters. Data only.
export default 
    { "id": "swamp_lotus_heal", "name": "Lotus mend", "dur": 1.3, "theme": "swamp", "tags": [ "heal", "lotus" ], "cat": "heal", "element": "nature", "size": "hit", "loop": false, "layers": [ 
    { "id": "l1", "name": "Floor glow", "kind": "glow", "ease": "smooth", "add": true, "t0": 0, "t1": 1, "y": 0, "squash": 0.35, "s0": 8, "s1": 30, "a0": 0.6, "a1": 0, "color": "#f0b8cc", "core": "#fff4f8" }, 
    { "id": "l2", "name": "Bloom", "kind": "bloom", "t0": 0.05, "t1": 0.7, "y": -16, "n": 8, "s0": 5, "s1": 18, "a0": 1, "a1": 0, "open": 0.5, "color": "#f0b8cc", "r0": 0, "r1": 40 }, 
    { "id": "l3", "name": "Rising petals", "kind": "petals", "t0": 0, "t1": 1.3, "x": 0, "y": -4, "s0": 3.6, "s1": 3.6, "a0": 1, "a1": 0.6, "color": "#f0b8cc", "core": "#fff4f8", "n": 7, "seed": 31, "spread0": 5.4, "spread1": 18, "rise": 40, "fall": 0, "sway": 5, "swayHz": 0.8, "stagger": 0.3, "squash": 0.5, "ease": "linear", "spin": 1.2 }, 
    { "id": "l4", "name": "Sparkles", "kind": "sparkles", "t0": 0.2, "t1": 1.3, "y": -16, "n": 5, "s0": 3, "s1": 2, "a0": 1, "a1": 0.2, "spread0": 4, "spread1": 18, "rise": 20, "color": "#fff2f6", "core": "#ffffff", "seed": 33 } ] };
