// Rain on the windows: a saved item of the art library's Downtown city theme (docs/library.md), drafted by its generators
// (gen.js) and saved by its pack's session; painted by the game's own painters. Data only.
export default 
    { "id": "downtown_window_rain", "name": "Rain on the windows", "dur": 3, "theme": "downtown", "tags": [ "rain", "window" ], "cat": "weather", "element": "water", "size": "big", "loop": true, "layers": [ 
    { "id": "l1", "name": "Rain beyond", "kind": "streaks", "t0": 0, "t1": 3, "ease": "linear", "a0": 0.45, "a1": 0.45, "n": 10, "w": 192, "h": 169, "len": 7, "thick": 0.9, "angle": 98, "cycles": 4, "color": "#cfe4f8", "core": "#f4faff", "seed": 9 }, 
    { "id": "l2", "name": "Running drops", "kind": "emit", "t0": 0, "t1": 3, "ease": "linear", "a0": 1, "a1": 1, "y": -26, "n": 6, "w": 160, "h": 78, "s0": 2.2, "s1": 3, "rise": -71.5, "fall": 10, "sway": 1.2, "cycles": 2, "fin": 0.1, "fout": 0.3, "tilt": 0, "shape": "drop", "color": "#cfe4f8", "core": "#ffffff", "seed": 20 }, 
    { "id": "l3", "name": "New drops", "kind": "emit", "t0": 0, "t1": 3, "ease": "linear", "a0": 0.8, "a1": 0.8, "y": -13, "n": 5, "w": 160, "h": 104, "s0": 1.6, "s1": 2.2, "rise": 0, "cycles": 3, "fin": 0.25, "fout": 0.5, "tilt": 0, "shape": "drop", "color": "#cfe4f8", "core": "#ffffff", "seed": 32 } ] };
