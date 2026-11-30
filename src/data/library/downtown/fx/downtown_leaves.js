// Leaves down the street: a saved item of the art library's Downtown city theme (docs/library.md), drafted by its generators
// (gen.js) and saved by its pack's session; painted by the game's own painters. Data only.
export default 
    { "id": "downtown_leaves", "name": "Leaves down the street", "dur": 4, "theme": "downtown", "tags": [ "autumn", "wind", "leaves" ], "cat": "weather", "element": "wind", "size": "big", "loop": true, "layers": [ 
    { "id": "l1", "name": "Leaves on the wind", "kind": "drift", "t0": 0, "t1": 4, "ease": "linear", "a0": 1, "a1": 1, "y": -40, "w": 700, "h": 120, "n": 9, "s0": 4.4, "s1": 4.4, "cycles": 1, "xcycles": 2, "sway": 14, "swayK": 2, "spin": 2, "flip": 2, "shape": "leaf", "colors": [ "#f0a060", "#e87a5a", "#ffc860", "#d89a58" ], "core": "#fff8e8", "seed": 13 }, 
    { "id": "l2", "name": "Far leaves", "kind": "drift", "t0": 0, "t1": 4, "ease": "linear", "a0": 0.7, "a1": 0.7, "y": -80, "w": 700, "h": 160, "n": 6, "s0": 3, "s1": 3, "cycles": 1, "xcycles": 1, "sway": 10, "swayK": 1, "spin": 1, "flip": 1, "shape": "leaf", "colors": [ "#f0a060", "#e87a5a", "#ffc860", "#d89a58" ], "core": "#fff8e8", "seed": 53 } ] };
