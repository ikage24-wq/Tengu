// Birthday wish: a saved item of the art library's Cake and cookie town theme (docs/library.md), drafted by its
// generators (gen.js) and kept by its pack's session; painted by the game's own painters. Data only.
export default {
  id: "cake_candle_wish",
  name: "Birthday wish",
  dur: 2,
  theme: "cake_town",
  tags: ["buff","wish","candle"],
  cat: "buff",
  element: "holy",
  size: "hit",
  loop: true,
  layers: [
    {"id":"l1","name":"Halo","kind":"halo","t0":0,"t1":2,"ease":"linear","a0":0.7,"a1":0.7,"s0":22,"s1":22,"pulse":0.12,"cycles":2,"color":"#ffd890","core":"#fff8e0","squash":0.3,"rim":true},
    {"id":"l2","name":"Glyph","kind":"glyph","t0":0,"t1":2,"ease":"linear","a0":0.95,"a1":0.95,"s0":6,"s1":6,"fadeOut":0,"shape":"flame","y":-28,"color":"#ffc860","core":"#fff8d8","bob":1.4,"bobK":4},
    {"id":"l3","name":"Wish sparkles","kind":"emit","t0":0,"t1":2,"ease":"linear","a0":1,"a1":1,"w":30,"h":6,"n":5,"s0":2,"s1":3.4,"cycles":2,"rise":34,"sway":3,"seed":4,"shape":["sparkle","star"],"colors":["#fff0b0","#ffd8e8"],"y":-8},
  ],
};
