// Coral bloom: an effect of the coral reef theme (docs/library.md), drafted by its generators (../gen.js, made by hand from its kit) and saved by tools/zz-lib-water-save.mjs. Data only.
export default {
  id: "coral_reef_coral_bloom",
  name: "Coral bloom",
  theme: "coral_reef",
  tags: ["magic","nature","heal","coral","bloom"],
  cat: "magic",
  element: "nature",
  size: "big",
  loop: false,
  dur: 1.6,
  layers: [
    {"id":"l1","name":"Bloom","kind":"bloom","t0":0,"t1":0.9,"ease":"pop","a0":1,"a1":0,"n":6,"s0":6,"s1":26,"open":0.8,"color":"#ff9ab8","core":"#fff0f4"},
    {"id":"l2","name":"Rising glow","kind":"icons","t0":0.1,"t1":1.6,"ease":"out","a0":1,"a1":0,"n":9,"s0":3.4,"s1":2.4,"spread0":6,"spread1":30,"rise":40,"sway":6,"shape":"bubble","colors":["#ffc8d8","#fff0b8","#c8fff0"],"core":"#ffffff","seed":8},
    {"id":"l3","name":"Sparkles","kind":"sparkles","t0":0.2,"t1":1.3,"ease":"out","a0":1,"a1":0,"n":6,"s0":3,"s1":3,"spread0":8,"spread1":34,"rise":12,"color":"#ffe8f0","core":"#ffffff","seed":4},
  ],
};
