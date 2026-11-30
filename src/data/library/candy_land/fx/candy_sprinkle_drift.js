// Sprinkles on the breeze: a saved item of the art library's Candy land theme (docs/library.md), drafted by its
// generators (gen.js) and kept by its pack's session; painted by the game's own painters. Data only.
export default {
  id: "candy_sprinkle_drift",
  name: "Sprinkles on the breeze",
  dur: 6,
  theme: "candy_land",
  tags: ["sprinkles","confetti","air"],
  cat: "ambient",
  element: "candy",
  size: "big",
  loop: true,
  layers: [
    {"id":"l1","name":"Sprinkles","kind":"drift","t0":0,"t1":6,"ease":"linear","a0":1,"a1":1,"w":240,"h":150,"n":14,"s0":4.2,"s1":4.2,"cycles":1,"xcycles":1,"sway":10,"swayK":2,"seed":5,"shape":"confetti","colors":["#ff9ac8","#9ae0ff","#fff28a","#c8a8ff","#a8f0d0"],"y":-60,"spin":2},
    {"id":"l2","name":"Far sprinkles","kind":"drift","t0":0,"t1":6,"ease":"linear","a0":0.6,"a1":0.6,"w":240,"h":150,"n":9,"s0":2.6,"s1":2.6,"cycles":1,"xcycles":1,"sway":6,"swayK":1,"seed":9,"shape":"confetti","colors":["#ff9ac8","#9ae0ff","#fff28a","#c8a8ff","#a8f0d0"],"y":-60,"spin":1},
  ],
};
