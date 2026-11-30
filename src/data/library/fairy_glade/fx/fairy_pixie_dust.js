// Pixie dust trail: a saved item of the art library's Fairy glade theme (docs/library.md), drafted by its generators
// (gen.js) and saved by its pack's session; painted by the game's own painters. Data only.
export default 
    { "id": "fairy_pixie_dust", "name": "Pixie dust trail", "dur": 1.2, "theme": "fairy_glade", "tags": [ "magic", "trail" ], "cat": "magic", "element": "stars", "size": "hit", "loop": false, "layers": [ 
    { "id": "l1", "name": "Glow", "kind": "glow", "ease": "smooth", "add": true, "t0": 0, "t1": 0.6, "y": -20, "s0": 6, "s1": 20, "a0": 0.9, "a1": 0, "color": "#ffd8f4", "core": "#ffffff" }, 
    { "id": "l2", "name": "Dust", "kind": "sparkles", "t0": 0, "t1": 1.2, "x": 0, "y": -20, "s0": 3, "s1": 3, "a0": 1, "a1": 0.2, "color": "#fff0c0", "core": "#ffffff", "n": 12, "seed": 21, "spread0": 9, "spread1": 30, "rise": 0, "fall": 24, "sway": 6, "swayHz": 0.8, "stagger": 0.4, "squash": 0.5, "ease": "linear" }, 
    { "id": "l3", "name": "Star", "kind": "star", "t0": 0, "t1": 0.3, "y": -20, "n": 4, "s0": 4, "s1": 16, "a0": 1, "a1": 0, "color": "#ffe8f8", "r0": 0, "r1": 45 } ] };
