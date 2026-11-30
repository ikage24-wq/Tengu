// Saved kits: groups of room pieces with their lights and dust, put down together in Tengu Studio's Room tool
// (docs/studio.md). Studio data only (the game never reads it: a placed kit's pieces are copied into the room).
// The studio writes this file (never by hand).
export const KITS = {
  "cosy_lantern_corner": {
    "name": "Cosy lantern corner",
    "from": "hollow4",
    "floor": true,
    "items": [
      {
        "layer": "mid",
        "piece": "lantern",
        "p": {
          "size": 0.95,
          "glow": 1.15
        },
        "dx": -78,
        "dy": 0
      },
      {
        "layer": "mid",
        "piece": "cushion",
        "p": {
          "w": 38,
          "h": 20,
          "a": "plum",
          "seed": 1
        },
        "dx": 4,
        "dy": 0
      },
      {
        "layer": "mid",
        "piece": "cushion",
        "rot": 14,
        "p": {
          "w": 30,
          "h": 18,
          "a": "rose",
          "tuft": false,
          "seed": 2
        },
        "dx": 28,
        "dy": 0
      },
      {
        "layer": "mid",
        "piece": "cup",
        "p": {
          "steam": true
        },
        "dx": 76,
        "dy": 0
      }
    ],
    "lights": [],
    "life": []
  },
  "timber_wall_frame": {
    "name": "Timber wall frame",
    "from": "hollow4",
    "floor": true,
    "items": [
      {
        "layer": "back",
        "piece": "post",
        "p": {
          "h": 330,
          "w": 22,
          "pegs": 2,
          "seed": 4
        },
        "dx": -11,
        "dy": 0
      },
      {
        "layer": "back",
        "piece": "beam",
        "p": {
          "w": 298,
          "h": 14,
          "seed": 2
        },
        "dx": 0,
        "dy": -261
      },
      {
        "layer": "back",
        "piece": "brace",
        "p": {
          "len": 50,
          "w": 9,
          "angle": 45,
          "seed": 1
        },
        "dx": 0,
        "dy": -210
      },
      {
        "layer": "back",
        "piece": "brace",
        "flip": true,
        "p": {
          "len": 50,
          "w": 9,
          "angle": 45,
          "seed": 2
        },
        "dx": -22,
        "dy": -210
      }
    ],
    "lights": [],
    "life": []
  },
  "logbook_shelf": {
    "name": "Logbook shelf",
    "from": "hollow4",
    "floor": true,
    "items": [
      {
        "layer": "back",
        "piece": "shelf",
        "p": {
          "w": 104,
          "seed": 3
        },
        "dx": -2,
        "dy": 0
      },
      {
        "layer": "back",
        "piece": "logbooks",
        "p": {
          "n": 12,
          "h": 24,
          "start": 1840,
          "step": 15,
          "seed": 5
        },
        "dx": -2,
        "dy": 0
      }
    ],
    "lights": [],
    "life": []
  },
  "window_drapes": {
    "name": "Window drapes",
    "from": "hollow4",
    "floor": true,
    "items": [
      {
        "layer": "back",
        "piece": "curtain",
        "p": {
          "h": 186,
          "w": 62,
          "side": "L",
          "tie": 0.6,
          "seed": 2
        },
        "dx": -82,
        "dy": -190
      },
      {
        "layer": "back",
        "piece": "curtain",
        "p": {
          "h": 186,
          "w": 62,
          "side": "R",
          "tie": 0.6,
          "seed": 5
        },
        "dx": 82,
        "dy": -190
      },
      {
        "layer": "mid",
        "piece": "candle",
        "on": "the window sill",
        "p": {
          "h": 13
        },
        "dx": -24,
        "dy": 0
      }
    ],
    "lights": [
      {
        "kind": "pool",
        "r": 220,
        "c": "#b8c0ff",
        "k": 0.3,
        "src": "the knothole window",
        "dx": 0,
        "dy": -95
      }
    ],
    "life": []
  }
};
