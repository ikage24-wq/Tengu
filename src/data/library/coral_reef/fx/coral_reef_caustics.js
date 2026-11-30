// Dancing sunlight: an effect of the coral reef theme (docs/library.md), drafted by its generators (../gen.js, made by hand from its kit) and saved by tools/zz-lib-water-save.mjs. Data only.
export default {
  id: "coral_reef_caustics",
  name: "Dancing sunlight",
  theme: "coral_reef",
  tags: ["ambient","light","sun rays","underwater"],
  cat: "ambient",
  element: "light",
  size: "big",
  loop: true,
  dur: 6,
  layers: [
    {"id":"l1","name":"Rays","kind":"rays","t0":0,"t1":6,"ease":"linear","a0":0.6,"a1":0.6,"n":5,"w":520,"h":380,"s0":34,"s1":34,"angle":74,"cycles":1,"color":"#d8fbff","core":"#ffffff","seed":8,"add":true},
    {"id":"l2","name":"Light flecks","kind":"drift","t0":0,"t1":6,"ease":"linear","a0":0.8,"a1":0.8,"w":500,"h":300,"n":10,"s0":2.6,"s1":2.6,"cycles":0,"xcycles":1,"wander":12,"twinkle":0.7,"twK":3,"shape":"twinkle","color":"#e8fdff","core":"#ffffff","seed":14},
  ],
};
