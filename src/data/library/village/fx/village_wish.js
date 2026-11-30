// A wish in the well: a saved item of the art library's Cozy village theme (docs/library.md), drafted by its generators
// (gen.js) and saved by its pack's session; painted by the game's own painters. Data only.
export default 
    { "id": "village_wish", "name": "A wish in the well", "dur": 1.4, "theme": "village", "tags": [ "well", "coin", "wish" ], "cat": "feedback", "element": "water", "size": "hit", "loop": false, "layers": [ 
    { "id": "l1", "name": "Coin falls", "kind": "glyph", "ease": "pop", "t0": 0, "t1": 0.55, "y": -40, "dy": 34, "go": 1, "tease": "in", "s0": 4.5, "s1": 4.5, "a0": 1, "a1": 1, "shape": "coin", "flip": 2, "color": "#f8d060", "core": "#fff6c8" }, 
    { "id": "l2", "name": "Ripples", "kind": "ripples", "ease": "linear", "t0": 0.5, "t1": 1.3, "y": -4, "n": 3, "s0": 4, "s1": 22, "a0": 0.9, "a1": 0, "squash": 0.3, "stagger": 0.3, "color": "#bfe4f8", "core": "#ffffff" }, 
    { "id": "l3", "name": "Wish sparkles", "kind": "icons", "ease": "out", "t0": 0.55, "t1": 1.4, "y": -8, "n": 7, "s0": 3, "s1": 2.4, "a0": 1, "a1": 0.4, "spread0": 2, "spread1": 20, "rise": 22, "cone": 120, "aim": -90, "shape": "sparkle", "color": "#fff2c0", "core": "#ffffff", "seed": 9 }, 
    { "id": "l4", "name": "Heart", "kind": "glyph", "ease": "pop", "t0": 0.8, "t1": 1.4, "y": -30, "s0": 2, "s1": 5, "a0": 1, "a1": 0, "bob": 2, "shape": "heart", "color": "#f490b4", "core": "#ffe4ee" } ] };
