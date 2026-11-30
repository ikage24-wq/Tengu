// Dripping icicles: a saved item of the art library's Ice caves theme (docs/library.md), drafted by its generators
// (gen.js) and saved by its pack's session; painted by the game's own painters. Data only.
export default 
    { "id": "ice_caves_drips", "name": "Dripping icicles", "dur": 3, "theme": "ice_caves", "tags": [ "drip", "water", "cave" ], "cat": "ambient", "element": "water", "size": "big", "loop": true, "layers": [ 
    { "id": "l1", "name": "Drops", "kind": "emit", "t0": 0, "t1": 3, "ease": "linear", "a0": 1, "a1": 1, "y": -120, "n": 5, "w": 420, "h": 10, "s0": 2.6, "s1": 2.6, "rise": 0, "fall": 150, "cycles": 1, "fin": 0.05, "fout": 0.15, "shape": "drop", "color": "#a8e0ff", "core": "#ffffff", "seed": 3 }, 
    { "id": "l2", "name": "Ripples", "kind": "ripples", "t0": 0, "t1": 3, "ease": "linear", "a0": 0.75, "a1": 0.75, "y": 40, "n": 5, "s0": 16, "s1": 16, "w": 420, "squash": 0.28, "thick": 1.4, "cycles": 1, "color": "#a8e0ff", "core": "#ffffff", "seed": 3 } ] };
