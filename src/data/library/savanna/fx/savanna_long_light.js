// Long golden light: an effect of the savanna theme (docs/library.md), drafted by its generator (../gen.js) and saved by tools/zz-lib-dry-save.mjs.
export default {
  id: "savanna_long_light",
  name: "Long golden light",
  theme: "savanna",
  tags: ["ambient","holy","light","sunset","calm"],
  cat: "ambient",
  element: "holy",
  size: "big",
  loop: true,
  dur: 3.6,
  layers: [
    {"id":"l1","name":"Warm glow","kind":"glow","t0":0,"t1":3.6,"y":-30,"s0":60,"s1":70,"a0":0.3,"a1":0,"squash":0.5,"color":"#ffc878","core":"#fff2d0","add":true,"ease":"smooth"},
    {"id":"l2","name":"Light motes","kind":"motes","t0":0,"t1":3.6,"y":-30,"n":10,"s0":3.4,"s1":2.6,"a0":0.9,"a1":0,"spread0":10,"spread1":60,"sway":8,"swayHz":0.4,"rise":10,"seed":13,"color":"#ffe0a0","core":"#fffbe8","ease":"linear"},
  ],
};
