// Beach sunbeams: an effect of the tropical beach theme (docs/library.md), drafted by its generators (../gen.js, made by hand from its kit) and saved by tools/zz-lib-water-save.mjs. Data only.
export default {
  id: "beach_sunbeams",
  name: "Beach sunbeams",
  theme: "beach",
  tags: ["ambient","light","sun","warm"],
  cat: "ambient",
  element: "light",
  size: "big",
  loop: true,
  dur: 6,
  layers: [
    {"id":"l1","name":"Rays","kind":"rays","t0":0,"t1":6,"ease":"linear","a0":0.7,"a1":0.7,"n":4,"w":460,"h":360,"s0":44,"s1":44,"angle":68,"cycles":1,"color":"#fff0b8","core":"#fffbe8","seed":4,"add":true},
    {"id":"l2","name":"Warm motes","kind":"drift","t0":0,"t1":6,"ease":"linear","a0":0.8,"a1":0.8,"w":400,"h":300,"n":8,"s0":2.4,"s1":2.4,"cycles":-1,"xcycles":0,"wander":8,"twinkle":0.5,"twK":2,"shape":"mote","color":"#fff2c0","core":"#fffbe8","seed":40},
  ],
};
