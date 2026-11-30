// Lollipop swirl: a saved item of the art library's Candy land theme (docs/library.md), drafted by its
// generators (gen.js) and kept by its pack's session; painted by the game's own painters. Data only.
export default {
  id: "candy_lolly_swirl",
  name: "Lollipop swirl",
  dur: 1.2,
  theme: "candy_land",
  tags: ["swirl","spell","lollipop"],
  cat: "magic",
  element: "candy",
  size: "hit",
  loop: false,
  layers: [
    {"id":"l1","name":"Glow","kind":"glow","t0":0,"t1":0.9,"ease":"smooth","add":true,"a0":0.8,"a1":0,"s0":6,"s1":30,"color":"#ffb8dc","core":"#fff4fa"},
    {"id":"l2","name":"Swirl","kind":"swirl","t0":0,"t1":1.1,"ease":"out","a0":1,"a1":0,"s0":6,"s1":28,"n":2,"turns":1.2,"thick":6,"spin":1,"color":"#ff8cc6","core":"#ffffff"},
    {"id":"l3","name":"Swirl","kind":"swirl","t0":0,"t1":1.1,"ease":"out","a0":0.9,"a1":0,"s0":4,"s1":22,"n":2,"turns":1.2,"thick":3.6,"spin":1,"color":"#fff4fa","core":"#ffffff","r0":90,"r1":90},
    {"id":"l4","name":"Sparkles","kind":"sparkles","t0":0.2,"t1":1.1,"ease":"out","a0":1,"a1":0,"s0":3.6,"s1":2.6,"n":7,"spread0":10,"spread1":36,"seed":4,"color":"#fff0a8"},
  ],
};
