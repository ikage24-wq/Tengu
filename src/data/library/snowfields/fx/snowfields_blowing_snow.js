// Blowing snow: a saved item of the art library's Snowfields theme (docs/library.md), drafted by its generators
// (gen.js) and saved by its pack's session; painted by the game's own painters. Data only.
export default 
    { "id": "snowfields_blowing_snow", "name": "Blowing snow", "dur": 3, "theme": "snowfields", "tags": [ "wind", "snow", "drift" ], "cat": "weather", "element": "wind", "size": "big", "loop": true, "layers": [ 
    { "id": "l1", "name": "Snow on the wind", "kind": "streaks", "t0": 0, "t1": 3, "ease": "linear", "a0": 0.55, "a1": 0.55, "n": 14, "w": 700, "h": 120, "y": -40, "len": 22, "thick": 1.4, "angle": 6, "cycles": 3, "curl": 0.4, "color": "#e8f2ff", "core": "#ffffff", "seed": 4 }, 
    { "id": "l2", "name": "Swept flakes", "kind": "drift", "t0": 0, "t1": 3, "ease": "linear", "a0": 1, "a1": 1, "w": 700, "h": 90, "y": -30, "n": 12, "s0": 2.6, "s1": 2.6, "cycles": 0, "xcycles": -3, "sway": 6, "swayK": 3, "spin": 2, "shape": "flake", "color": "#eef4ff", "core": "#ffffff", "seed": 8 }, 
    { "id": "l3", "name": "Low haze", "kind": "wisps", "t0": 0, "t1": 3, "ease": "linear", "a0": 0.35, "a1": 0.35, "y": -10, "n": 5, "w": 700, "h": 30, "s0": 34, "s1": 34, "stretch": 3.4, "xcycles": 1, "color": "#f0f6ff", "core": "#ffffff", "seed": 6 } ] };
