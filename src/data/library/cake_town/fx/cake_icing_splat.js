// Icing splat: a saved item of the art library's Cake and cookie town theme (docs/library.md), drafted by its
// generators (gen.js) and kept by its pack's session; painted by the game's own painters. Data only.
export default {
  id: "cake_icing_splat",
  name: "Icing splat",
  dur: 0.8,
  theme: "cake_town",
  tags: ["hit","icing","splat"],
  cat: "impact",
  element: "candy",
  size: "hit",
  loop: false,
  layers: [
    {"id":"l1","name":"Glow","kind":"glow","t0":0,"t1":0.3,"ease":"smooth","add":true,"a0":1,"a1":0,"s0":4,"s1":20,"color":"#fff4f0","core":"#ffffff"},
    {"id":"l2","name":"Icing puffs","kind":"icons","t0":0,"t1":0.7,"ease":"out","a0":1,"a1":1,"n":6,"s0":4,"s1":6,"spread0":2,"spread1":18,"seed":4,"shape":"cloud","colors":["#fff8f4","#ffe4ee"]},
    {"id":"l3","name":"Burst","kind":"icons","t0":0,"t1":0.8,"ease":"out","a0":1,"a1":1,"n":7,"s0":3.4,"s1":2.6,"spread0":4,"spread1":30,"seed":8,"shape":"drop","colors":["#ffd8e8","#fff8f4","#ffc4dc"],"fall":14,"aimed":90},
    {"id":"l4","name":"Ring","kind":"ring","t0":0,"t1":0.45,"ease":"out","a0":0.9,"a1":0,"s0":4,"s1":26,"thick":4,"color":"#ffc4dc","core":"#fff8f4"},
  ],
};
