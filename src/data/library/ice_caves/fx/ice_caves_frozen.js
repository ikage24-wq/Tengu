// Chilled: a saved item of the art library's Ice caves theme (docs/library.md), drafted by its generators
// (gen.js) and saved by its pack's session; painted by the game's own painters. Data only.
export default 
    { "id": "ice_caves_frozen", "name": "Chilled", "dur": 2, "theme": "ice_caves", "tags": [ "cold", "slow", "status" ], "cat": "debuff", "element": "ice", "size": "hit", "loop": true, "layers": [ 
    { "id": "l1", "name": "Frost ring", "kind": "halo", "t0": 0, "t1": 2, "ease": "linear", "a0": 0.6, "a1": 0.6, "y": -4, "s0": 20, "s1": 20, "pulse": 0.08, "cycles": 2, "squash": 0.35, "rim": true, "color": "#a8e0ff", "core": "#ffffff", "add": true }, 
    { "id": "l2", "name": "Circling crystals", "kind": "orbit", "t0": 0, "t1": 2, "ease": "linear", "a0": 1, "a1": 1, "y": -24, "n": 3, "s0": 3.6, "s1": 3.6, "spread1": 16, "squash": 0.45, "spin": 1, "bob": 1.4, "bobK": 2, "shape": "crystal", "color": "#a8e0ff", "core": "#ffffff" }, 
    { "id": "l3", "name": "Flakes", "kind": "emit", "t0": 0, "t1": 2, "ease": "linear", "a0": 1, "a1": 1, "y": -30, "n": 4, "w": 26, "h": 6, "s0": 2.4, "s1": 2, "rise": -16, "cycles": 2, "fin": 0.15, "fout": 0.5, "spin": 1, "shape": "flake", "color": "#e0f0ff", "core": "#ffffff", "seed": 6 } ] };
