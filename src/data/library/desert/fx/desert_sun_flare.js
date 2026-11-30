// Sun flare: an effect of the desert dunes theme (docs/library.md), drafted by its generator (../gen.js) and saved by tools/zz-lib-dry-save.mjs.
export default {
  id: "desert_sun_flare",
  name: "Sun flare",
  theme: "desert",
  tags: ["magic","holy","sun","cast"],
  cat: "magic",
  element: "holy",
  size: "big",
  loop: false,
  dur: 1.05,
  layers: [
    {"id":"l1","name":"Flash","kind":"flash","t0":0,"t1":0.22,"s0":1,"s1":1,"a0":0.18,"a1":0,"color":"#fffbe8"},
    {"id":"l2","name":"Sun core","kind":"glow","t0":0,"t1":0.5,"y":-24,"s0":8,"s1":40,"a0":1,"a1":0,"color":"#ffd66b","core":"#fffbe8","add":true},
    {"id":"l3","name":"Sun rays","kind":"star","t0":0,"t1":0.42,"y":-24,"n":8,"s0":10,"s1":44,"a0":1,"a1":0,"r0":0,"r1":22,"color":"#ffe9a8"},
    {"id":"l4","name":"Halo","kind":"ring","t0":0.05,"t1":0.7,"y":-24,"s0":6,"s1":52,"a0":0.9,"a1":0,"thick":7,"color":"#ffc870","core":"#fff4d0"},
    {"id":"l5","name":"Sparkles","kind":"sparkles","t0":0.1,"t1":1.05,"y":-24,"n":10,"s0":5,"s1":3,"a0":1,"a1":0.3,"spread0":6,"spread1":54,"rise":8,"seed":31,"color":"#fff2c0","core":"#ffffff"},
  ],
};
