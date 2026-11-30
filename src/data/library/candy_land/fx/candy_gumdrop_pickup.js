// Gumdrop pickup: a saved item of the art library's Candy land theme (docs/library.md), drafted by its
// generators (gen.js) and kept by its pack's session; painted by the game's own painters. Data only.
export default {
  id: "candy_gumdrop_pickup",
  name: "Gumdrop pickup",
  dur: 0.8,
  theme: "candy_land",
  tags: ["pickup","gather","gumdrop"],
  cat: "pickup",
  element: "candy",
  size: "tap",
  loop: false,
  layers: [
    {"id":"l1","name":"Glyph","kind":"glyph","t0":0,"t1":0.8,"ease":"pop","a0":1,"a1":1,"s0":3,"s1":8,"fadeOut":0.3,"shape":"candy","color":"#ff8cc6","core":"#fff4fa","bob":2,"bobK":1,"y":-10,"rise":0},
    {"id":"l2","name":"Sparkles","kind":"sparkles","t0":0,"t1":0.7,"ease":"out","a0":1,"a1":0,"s0":3,"s1":2,"n":6,"spread0":4,"spread1":20,"seed":2,"y":-10,"color":"#fff0a8"},
    {"id":"l3","name":"Ring","kind":"ring","t0":0,"t1":0.45,"ease":"out","a0":0.9,"a1":0,"s0":3,"s1":18,"thick":3,"y":-10,"color":"#ffc8e4"},
  ],
};
