// Snow in the lamp light: a saved item of the art library's Downtown city theme (docs/library.md), drafted by its generators
// (gen.js) and saved by its pack's session; painted by the game's own painters. Data only.
export default 
    { "id": "downtown_lamp_snow", "name": "Snow in the lamp light", "dur": 4, "theme": "downtown", "tags": [ "winter", "snow", "light" ], "cat": "weather", "element": "ice", "size": "big", "loop": true, "layers": [ 
    { "id": "l1", "name": "Lamp light", "kind": "rays", "t0": 0, "t1": 4, "ease": "linear", "a0": 0.5, "a1": 0.5, "add": true, "y": -40, "n": 1, "w": 80, "h": 160, "s0": 60, "s1": 60, "angle": 90, "cycles": 1, "color": "#fff0c8", "core": "#fffbe8", "seed": 21 }, 
    { "id": "l2", "name": "Snow in the light", "kind": "drift", "t0": 0, "t1": 4, "ease": "linear", "a0": 1, "a1": 1, "y": -40, "w": 90, "h": 170, "n": 10, "s0": 2.6, "s1": 2.6, "cycles": 1, "xcycles": 0, "sway": 6, "swayK": 2, "shape": "flake", "color": "#ffffff", "core": "#fffbe8", "seed": 26 }, 
    { "id": "l3", "name": "Snow beyond", "kind": "drift", "t0": 0, "t1": 4, "ease": "linear", "a0": 0.6, "a1": 0.6, "y": -60, "w": 420, "h": 260, "n": 12, "s0": 2, "s1": 2, "cycles": 1, "xcycles": 0, "sway": 8, "swayK": 1, "shape": "flake", "color": "#e8eef8", "core": "#ffffff", "seed": 36 } ] };
