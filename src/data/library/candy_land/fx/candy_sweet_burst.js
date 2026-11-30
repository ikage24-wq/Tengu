// Sweet burst: a saved item of the art library's Candy land theme (docs/library.md), drafted by its
// generators (gen.js) and kept by its pack's session; painted by the game's own painters. Data only.
export default {
  id: "candy_sweet_burst",
  name: "Sweet burst",
  dur: 0.9,
  theme: "candy_land",
  tags: ["hit","candy","burst"],
  cat: "impact",
  element: "candy",
  size: "hit",
  loop: false,
  layers: [
    {"id":"l1","name":"Glow","kind":"glow","t0":0,"t1":0.35,"ease":"smooth","add":true,"a0":1,"a1":0,"s0":4,"s1":22,"color":"#ffc8e4","core":"#ffffff"},
    {"id":"l2","name":"Ring","kind":"ring","t0":0,"t1":0.5,"ease":"out","a0":0.9,"a1":0,"s0":4,"s1":30,"thick":4,"color":"#ff9ac8","core":"#fff4fa"},
    {"id":"l3","name":"Burst","kind":"icons","t0":0,"t1":0.9,"ease":"out","a0":1,"a1":1,"n":7,"s0":4.4,"s1":3.6,"spread0":6,"spread1":36,"seed":6,"shape":["candy","heart","star"],"colors":["#ff8cc6","#7cc8ff","#ffdc5a"],"spin":0.5,"fall":10},
  ],
};
