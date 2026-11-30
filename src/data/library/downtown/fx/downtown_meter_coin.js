// Coin in the meter: a saved item of the art library's Downtown city theme (docs/library.md), drafted by its generators
// (gen.js) and saved by its pack's session; painted by the game's own painters. Data only.
export default 
    { "id": "downtown_meter_coin", "name": "Coin in the meter", "dur": 0.9, "theme": "downtown", "tags": [ "coin", "parking" ], "cat": "pickup", "element": "metal", "size": "tap", "loop": false, "layers": [ 
    { "id": "l1", "name": "Icon", "kind": "glyph", "ease": "pop", "a0": 1, "a1": 1, "t0": 0, "t1": 0.8, "y": -18, "s0": 2, "s1": 6.4, "shape": "coin", "flip": 2, "color": "#ffd66b", "core": "#fffbe8", "fadeOut": 0.3, "bob": 2 }, 
    { "id": "l2", "name": "Sparkles", "kind": "sparkles", "t0": 0.1, "t1": 0.9, "y": -18, "n": 6, "s0": 2.8, "s1": 2, "a0": 1, "a1": 0.3, "spread0": 4, "spread1": 18, "rise": 8, "color": "#fff2b0", "core": "#ffffff", "seed": 51 }, 
    { "id": "l3", "name": "Glow", "kind": "halo", "t0": 0, "t1": 0.7, "ease": "linear", "a0": 0.7, "a1": 0.7, "add": true, "y": -18, "s0": 4, "s1": 12, "fadeOut": 0.4, "color": "#ffe08a", "core": "#ffffff" } ] };
