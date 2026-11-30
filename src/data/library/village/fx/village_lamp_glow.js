// Lamp glow: a saved item of the art library's Cozy village theme (docs/library.md), drafted by its generators
// (gen.js) and saved by its pack's session; painted by the game's own painters. Data only.
export default 
    { "id": "village_lamp_glow", "name": "Lamp glow", "dur": 3, "theme": "village", "tags": [ "night", "lamp", "light" ], "cat": "ambient", "element": "holy", "size": "hit", "loop": true, "layers": [ 
    { "id": "l1", "name": "Lamp halo", "kind": "halo", "ease": "linear", "t1": 3, "y": -30, "s0": 34, "s1": 34, "a0": 0.85, "a1": 0.85, "pulse": 0.06, "cycles": 3, "color": "#ffd890", "core": "#fff8e0" }, 
    { "id": "l2", "name": "Glints", "kind": "drift", "t0": 0, "ease": "linear", "a0": 1, "a1": 1, "t1": 3, "y": -30, "n": 5, "w": 40, "h": 40, "cycles": -1, "s0": 3.4, "s1": 3.4, "shape": "sparkle", "color": "#fff2c0", "core": "#ffffff", "twinkle": 0.8, "twK": 3, "seed": 6 } ] };
