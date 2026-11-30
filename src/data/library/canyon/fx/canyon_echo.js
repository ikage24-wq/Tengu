// Canyon echo: an effect of the red canyon and mesa theme (docs/library.md), drafted by its generator (../gen.js) and saved by tools/zz-lib-dry-save.mjs.
export default {
  id: "canyon_echo",
  name: "Canyon echo",
  theme: "canyon",
  tags: ["magic","wind","sound","echo","cute"],
  cat: "magic",
  element: "wind",
  size: "hit",
  loop: false,
  dur: 1.4,
  layers: [
    {"id":"l1","name":"Echo","kind":"ring","t0":0,"t1":0.8,"y":-24,"s0":6,"s1":34,"a0":0.8,"a1":0,"thick":3,"color":"#74c9bb","core":"#ffffff"},
    {"id":"l2","name":"Echo, again","kind":"ring","t0":0.3,"t1":1.1,"y":-24,"s0":6,"s1":30,"a0":0.6,"a1":0,"thick":2.6,"color":"#74c9bb","core":"#ffffff"},
    {"id":"l3","name":"Echo, softer","kind":"ring","t0":0.6,"t1":1.4,"y":-24,"s0":6,"s1":26,"a0":0.4,"a1":0,"thick":2.2,"color":"#74c9bb","core":"#ffffff"},
    {"id":"l4","name":"Notes","kind":"sparkles","t0":0,"t1":1.4,"y":-24,"n":6,"s0":3,"s1":2,"a0":1,"a1":0,"spread0":6,"spread1":30,"rise":10,"seed":5,"color":"#afdace","core":"#ffffff"},
  ],
};
