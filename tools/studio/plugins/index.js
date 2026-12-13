// Every tool in Tengu Studio, one line each. A tool is a plugin: a panel, marks over the map, shortcuts,
// pointer handling, checks (docs/studio.md, "Writing a tool"). The rail lists them by group:
//   view    look at the game (any map, any time, x-ray, play it)
//   edit    change it (rooms: pieces, lights, life; layouts: platforms, ropes, doors, spawns, spots)
//   make    art (pieces painted the game's way), then animation, effects, scenes, boss fights (steps 4-6)
//   check   the quality checker
//   output  pictures, clips, review packets
import world from './world.js';
import xray from './xray.js';
import atlas from './atlas.js';
import play from './play.js';
import playtests from './playtests.js';
import screens from './screens.js';
import assets from './assets.js';
import capture from './capture.js';
import room from './room.js';
import layout from './layout.js';
import tasks from './tasks.js';
import mapgen from './mapgen.js';
import art from './art.js';
import palette from './palette.js';
import anim from './anim.js';
import fx from './fx.js';
import scene from './scene.js';
import fight from './fight.js';
import fightmaker from './fightmaker.js';
import questmaker from './questmaker.js';
import itemmaker from './itemmaker.js';
import monstercard from './monstercard.js';
import dressup from './dressup.js';
import contentweb from './contentweb.js';
import mochilab from './mochilab.js';
import data from './data.js';
import audit from './audit.js';
import rules from './rules.js';
import compare from './compare.js';
import texts from './texts.js';
import check from './check.js';
import stuck from './stuck.js';
import balance from './balance.js';
import library from './library.js';
import notes from './notes.js';
import review from './review.js';
import newmap from './newmap.js';
import dungeons from './dungeons.js';
import build from './build.js';
import checkup from './checkup.js';
import scenemaker from './scenemaker.js';
import guide from './guide.js';
import finish from './finish.js';

export const PLUGINS = [build, guide, checkup, finish, scenemaker, world, atlas, xray, play, playtests, screens, assets, room, layout, tasks, mapgen, art, library, palette, anim, fx, scene, fight, fightmaker, questmaker, itemmaker, monstercard, dressup, contentweb, mochilab, data, check, stuck, balance, audit, rules, texts, notes, review, newmap, dungeons, capture, compare];
