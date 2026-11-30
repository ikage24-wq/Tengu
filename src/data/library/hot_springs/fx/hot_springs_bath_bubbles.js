// Bath bubbles: an effect of the hot springs theme (docs/library.md), drafted by its generator (../gen.js) and saved by tools/zz-lib-dry-save.mjs.
export default {
  id: "hot_springs_bath_bubbles",
  name: "Bath bubbles",
  theme: "hot_springs",
  tags: ["ambient","water","bubbles","bath"],
  cat: "ambient",
  element: "water",
  size: "hit",
  loop: true,
  dur: 2,
  layers: [
    {"id":"l1","name":"Bubbles","kind":"bubbles","t0":0,"t1":2,"y":-2,"n":8,"s0":2,"s1":3.2,"a0":1,"a1":0,"spread0":4,"spread1":30,"squash":0.3,"rise":12,"sway":3,"seed":11,"color":"#76ccda","core":"#ffffff"},
    {"id":"l2","name":"Ring","kind":"ring","t0":0.4,"t1":2,"y":-2,"s0":4,"s1":24,"a0":0.5,"a1":0,"squash":0.25,"thick":2.4,"color":"#b6e5e7","core":"#ffffff","ease":"smooth"},
  ],
};
