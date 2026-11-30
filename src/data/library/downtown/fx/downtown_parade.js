// Parade confetti: a saved item of the art library's Downtown city theme (docs/library.md), drafted by its generators
// (gen.js) and saved by its pack's session; painted by the game's own painters. Data only.
export default 
    { "id": "downtown_parade", "name": "Parade confetti", "dur": 4, "theme": "downtown", "tags": [ "party", "confetti", "parade" ], "cat": "weather", "element": "stars", "size": "big", "loop": true, "layers": [ 
    { "id": "l1", "name": "Confetti", "kind": "drift", "t0": 0, "t1": 4, "ease": "linear", "a0": 1, "a1": 1, "y": -60, "w": 640, "h": 360, "n": 16, "s0": 2.6, "s1": 2.6, "cycles": 1, "xcycles": 0, "sway": 10, "swayK": 2, "spin": 2, "flip": 3, "shape": "confetti", "colors": [ "#e8604a", "#f2d04a", "#8ab0d8", "#ffffff" ], "core": "#ffffff", "seed": 61 }, 
    { "id": "l2", "name": "Streamers far", "kind": "drift", "t0": 0, "t1": 4, "ease": "linear", "a0": 0.6, "a1": 0.6, "y": -80, "w": 640, "h": 360, "n": 8, "s0": 1.8, "s1": 1.8, "cycles": 1, "xcycles": 0, "sway": 8, "swayK": 1, "spin": 1, "flip": 2, "shape": "confetti", "colors": [ "#e8604a", "#f2d04a", "#8ab0d8", "#ffffff" ], "core": "#ffffff", "seed": 70 } ] };
