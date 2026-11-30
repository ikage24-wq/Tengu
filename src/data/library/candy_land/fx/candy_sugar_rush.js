// Sugar rush: a saved item of the art library's Candy land theme (docs/library.md), drafted by its
// generators (gen.js) and kept by its pack's session; painted by the game's own painters. Data only.
export default {
  id: "candy_sugar_rush",
  name: "Sugar rush",
  dur: 2,
  theme: "candy_land",
  tags: ["buff","speed","sweet"],
  cat: "buff",
  element: "candy",
  size: "hit",
  loop: true,
  layers: [
    {"id":"l1","name":"Halo","kind":"halo","t0":0,"t1":2,"ease":"linear","a0":0.7,"a1":0.7,"s0":24,"s1":24,"pulse":0.12,"cycles":2,"color":"#ffb0d8","core":"#fff4fa","squash":0.32,"y":0,"rim":true},
    {"id":"l2","name":"Rising sweets","kind":"emit","t0":0,"t1":2,"ease":"linear","a0":1,"a1":1,"w":34,"h":6,"n":6,"s0":2.6,"s1":3.6,"cycles":2,"rise":40,"sway":4,"seed":8,"shape":["candy","heart","sparkle"],"colors":["#ff8cc6","#7cc8ff","#ffdc5a"],"y":-4},
  ],
};
