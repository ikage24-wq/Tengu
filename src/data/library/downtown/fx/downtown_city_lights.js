// City lights twinkling: a saved item of the art library's Downtown city theme (docs/library.md), drafted by its generators
// (gen.js) and saved by its pack's session; painted by the game's own painters. Data only.
export default 
    { "id": "downtown_city_lights", "name": "City lights twinkling", "dur": 4, "theme": "downtown", "tags": [ "night", "lights", "windows" ], "cat": "ambient", "element": "stars", "size": "big", "loop": true, "layers": [ 
    { "id": "l1", "name": "Twinkling lights", "kind": "drift", "t0": 0, "t1": 4, "ease": "linear", "a0": 1, "a1": 1, "w": 620, "h": 220, "n": 16, "s0": 2.6, "s1": 2.6, "cycles": 0, "xcycles": 0, "twinkle": 0.85, "twK": 2, "shape": "twinkle", "colors": [ "#ffe6a0", "#fff4d8", "#ffd0e8", "#d8f0ff" ], "core": "#ffffff", "seed": 5 }, 
    { "id": "l2", "name": "Soft glints", "kind": "drift", "t0": 0, "t1": 4, "ease": "linear", "a0": 0.7, "a1": 0.7, "w": 620, "h": 220, "n": 8, "s0": 3.6, "s1": 3.6, "cycles": 0, "xcycles": 0, "twinkle": 0.9, "twK": 1, "shape": "sparkle", "colors": [ "#ffe6a0", "#fff4d8", "#ffd0e8", "#d8f0ff" ], "core": "#ffffff", "seed": 55 } ] };
