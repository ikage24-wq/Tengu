// Sea breeze: an effect of the tropical beach theme (docs/library.md), drafted by its generators (../gen.js, made by hand from its kit) and saved by tools/zz-lib-water-save.mjs. Data only.
export default {
  id: "beach_sea_breeze",
  name: "Sea breeze",
  theme: "beach",
  tags: ["weather","wind","breeze","petals"],
  cat: "weather",
  element: "wind",
  size: "big",
  loop: true,
  dur: 4,
  layers: [
    {"id":"l1","name":"Breeze","kind":"streaks","t0":0,"t1":4,"ease":"linear","a0":0.5,"a1":0.5,"n":7,"w":640,"h":260,"len":46,"thick":1.4,"angle":4,"cycles":2,"curl":1,"color":"#f4fbff","core":"#ffffff","seed":5},
    {"id":"l2","name":"Blossom petals","kind":"drift","t0":0,"t1":4,"ease":"linear","a0":1,"a1":1,"w":640,"h":220,"n":10,"s0":4.6,"s1":4.6,"cycles":0,"xcycles":2,"sway":14,"swayK":2,"spin":2,"shape":"petal","colors":["#fff4f0","#ffd0dc","#ffe8a8"],"core":"#ffffff","seed":17},
  ],
};
