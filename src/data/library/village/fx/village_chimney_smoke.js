// Chimney smoke: a saved item of the art library's Cozy village theme (docs/library.md), drafted by its generators
// (gen.js) and saved by its pack's session; painted by the game's own painters. Data only.
export default 
    { "id": "village_chimney_smoke", "name": "Chimney smoke", "dur": 4, "theme": "village", "tags": [ "smoke", "chimney", "house", "cosy" ], "cat": "ambient", "element": "wind", "size": "big", "loop": true, "layers": [ 
    { "id": "l1", "name": "Smoke puffs", "kind": "emit", "t0": 0, "ease": "linear", "a0": 1, "a1": 1, "fin": 0.2, "fout": 0.55, "t1": 4, "n": 6, "w": 10, "h": 4, "s0": 6, "s1": 22, "rise": 96, "drift": 22, "sway": 6, "cycles": 2, "shape": "mist", "colors": [ "#d4ccdf", "#e2dbea" ], "core": "#f6f2fa", "seed": 11 }, 
    { "id": "l2", "name": "Wisps", "kind": "emit", "t0": 0, "ease": "linear", "a0": 1, "a1": 1, "fin": 0.2, "fout": 0.65, "t1": 4, "y": -26, "n": 3, "w": 14, "h": 8, "s0": 4, "s1": 12, "rise": 72, "drift": 28.6, "sway": 9, "cycles": 3, "shape": "mist", "color": "#e2dbea", "core": "#f6f2fa", "seed": 18 } ] };
