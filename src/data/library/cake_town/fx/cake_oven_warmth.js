// Warm oven air: a saved item of the art library's Cake and cookie town theme (docs/library.md), drafted by its
// generators (gen.js) and kept by its pack's session; painted by the game's own painters. Data only.
export default {
  id: "cake_oven_warmth",
  name: "Warm oven air",
  dur: 4,
  theme: "cake_town",
  tags: ["steam","warm","bakery"],
  cat: "ambient",
  element: "candy",
  size: "hit",
  loop: true,
  layers: [
    {"id":"l1","name":"Sweet steam","kind":"emit","t0":0,"t1":4,"ease":"linear","a0":0.75,"a1":0.75,"w":30,"h":4,"n":5,"s0":5,"s1":9,"cycles":2,"rise":46,"sway":6,"seed":3,"shape":"wisp","colors":["#fff6ee","#ffe8f0"],"y":-10,"fin":0.2,"fout":0.5},
    {"id":"l2","name":"Little hearts","kind":"emit","t0":0,"t1":4,"ease":"linear","a0":1,"a1":1,"w":26,"h":4,"n":3,"s0":2,"s1":3,"cycles":2,"rise":40,"sway":4,"seed":9,"shape":"heart","colors":["#ffc4dc","#ffa8c8"],"y":-18},
  ],
};
