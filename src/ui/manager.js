// Window state and routing: hotkeys for windows, binding skills/items to hotkeys, and world events.

import { auctionWindow } from './auction.js';
import { drawDecorate, toggleDecorate, decorating, canDecorate } from './decorate.js';
import { drawQuestFx } from './questfx.js';
import { button, text } from './kit.js';
import { settings } from '../core/settings.js';
// (windows placed in Tengu Studio's screen editor: data/edits/ui.js)
import { UI_EDITS } from '../data/edits/ui.js';
import { editingLayout, toggleLayoutEditor, drawLayoutEditor } from './layout.js';
import { drawDateHud } from './dates.js';
import { VW } from '../input.js';
import { ITEMS } from '../data/items.js';
import { SKILLS } from '../data/skills.js';
import { SWEETHEARTS } from '../data/sweethearts.js';
import { loadWorld, saveGame } from '../core/save.js';
import { helperPicks } from '../world/home.js';
import { islandInviteWindow } from './island-invite.js';
import { HOTKEYS, bindFirstTonics } from '../core/character.js';
import { statsWindow } from './windows.js';
import { bedtimeWindow } from './bedtime.js';
import { skillsWindow } from './skills.js';
import { bagWindow } from './bag.js';
import { questsWindow } from './quests.js';
import { npcWindow, deathWindow } from './npc.js';
import { drawHud, ALL_MENUS, buffsBottom } from './hud.js';
import { drawSaveNote } from './savenote.js';
import { stars } from './night.js';
import { worldMapWindow } from './worldmap.js';
import { createChat, chatInput, updateChat, drawChatBar } from './chat.js';
import { adminWindow } from './admin.js';
import { optionsWindow } from './options.js';
import { profileWindow } from './profile.js';
import { cashShopWindow } from './cashshop.js';
import { petWindow } from './pet.js';
import { onlineWindow } from './online.js';
import { collectionWindow } from './collection.js';
import { cookingWindow } from './cooking.js';
import { mochiCareWindow } from './mochi-care.js';
import { raceBoardWindow, raceHud, raceInviteWindow } from './mochi-race.js';
import { mochiAlbumWindow } from './mochi-album.js';
import { gardenPickWindow } from './garden-pick.js';
import { mochiNameWindow } from './mochi-name.js';
import { mochiInfoWindow } from './mochi-info.js';
import { mochiClosetWindow } from './mochi-closet.js';
import { eggStallWindow } from './egg-stall.js';
import { mochiShowWindow } from './mochi-show.js';
import { mochiSumoWindow } from './mochi-sumo.js';
import { festivalStallWindow } from './festival-stall.js';
import { wearStallWindow } from './wear-stall.js';
import { lifeWindow } from './life.js';
import { craftingWindow } from './crafting.js';
import { gachaWindow } from './gacha.js';
import { tradeWindow } from './trade.js';
import { tradeSay } from '../net/together.js';
import { online } from '../net/online.js';
import { drawMenu, drawPartyPanel } from './party.js';
import { drawPartyQuestCard } from './partyboard.js';
import { isGm } from '../world/gm.js';
import { QUESTS } from '../data/quests.js';
import { NPCS } from '../data/npcs.js';
import { noteTalk, noteVisit, questState, reportTo } from '../core/quests.js';
import { say } from './chat.js';
import { checkArrival } from '../world/routes.js';
import { sceneInput, drawScene, drawRadio } from './cutscene.js';
import { drawGuide } from './guide.js';
import { emoteWheel } from './emotes.js';
import { drawPings } from './grouping.js';
import { orderInput, drawOrderWheel } from './orders.js';
import { zoomed, toLocal, leftColumn, anchored, hudBox } from './uisize.js';

// Places quests send you: marked off on arrival (and, for a spot up high, once you climb there).
function noteVisits(world) {
  for (const id of noteVisit(world.char, world.map.id, world.body)) {
    const q = QUESTS[id];
    world.log(questState(world.char, id) === 'ready' ? `${q.name}: done! Report to ${NPCS[reportTo(id)].name}.` : `${q.name}: you made it to ${world.map.name}.`, '#bff0dc');
  }
}

export function createUiState() {
  const state = {
    windows: {
      bag: { x: 300, y: 56, open: false, tab: 0, sel: -1, theme: 'peach', icon: 'bag' },
      stats: { x: 8, y: 66, open: false, theme: 'pink', icon: 'star' },
      skills: { x: 180, y: 52, open: false, theme: 'lavender', icon: 'book' },
      quests: { x: 300, y: 52, open: false, theme: 'mint', icon: 'scroll' },
      npc: { x: 170, y: 84, open: false, theme: 'pink', icon: 'chat' },
      worldmap: { x: 35, y: 6, w: 570, h: 340, open: false, theme: 'sky', icon: 'map' },
      admin: { x: 130, y: 40, open: false, tab: 0, theme: 'gold', icon: 'crown' },
      options: { x: 170, y: 40, open: false, tab: 0, theme: 'lavender', icon: 'gear' },
      profile: { x: 160, y: 46, open: false, tab: 0, theme: 'sky', icon: 'user' },
      cashshop: { x: 140, y: 40, open: false, theme: 'pink', icon: 'gift' },
      pet: { x: 150, y: 60, open: false, theme: 'pink', icon: 'heart' },
      online: { x: 200, y: 30, open: false, theme: 'sky', icon: 'friends' },
      collection: { x: 150, y: 40, open: false, tab: 0, theme: 'gold', icon: 'crown' },
      album: { x: 134, y: 34, open: false, theme: 'pink', icon: 'book' },
      cook: { x: 160, y: 50, open: false, theme: 'peach', icon: 'flame' },
      mochi: { x: 396, y: 34, open: false, theme: 'pink', icon: 'heart' },
      race: { x: 170, y: 50, open: false, theme: 'pink', icon: 'star' },
      eggs: { x: 190, y: 60, open: false, theme: 'peach', icon: 'gift' },
      show: { x: 150, y: 40, open: false, theme: 'peach', icon: 'star' },
      sumo: { x: 150, y: 34, open: false, theme: 'peach', icon: 'star' },
      feststall: { x: 160, y: 34, open: false, theme: 'peach', icon: 'star' },
      wears: { x: 172, y: 56, open: false, theme: 'peach', icon: 'hanger' },
      // The Bedtime Kit: where gear's numbers roll again (ui/bedtime.js), opened from the bag.
      kit: { x: 152, y: 44, open: false, theme: 'lavender', icon: 'star', stay: true },
      raceinvite: { x: 180, y: 60, open: false, theme: 'pink', icon: 'star' },
      islandinvite: { x: 208, y: 70, open: false, theme: 'mint', icon: 'heart' },
      gardenpick: { x: 220, y: 80, open: false, theme: 'pink', icon: 'heart' },
      mochiname: { x: 210, y: 90, open: false, theme: 'pink', icon: 'heart' },
      mochiinfo: { x: 60, y: 40, open: false, theme: 'pink', icon: 'heart' },
      closet: { x: 84, y: 30, open: false, tab: 'top', theme: 'pink', icon: 'hanger' },
      life: { x: 150, y: 48, open: false, theme: 'mint', icon: 'leaf' },
      craft: { x: 140, y: 44, open: false, theme: 'mint', icon: 'hammer' },
      gacha: { x: 150, y: 44, open: false, theme: 'mint', icon: 'gift' },
      trade: { x: 110, y: 50, open: false, tab: 0, theme: 'sky', icon: 'friends' },
      auction: { x: 130, y: 40, open: false, tab: 0, theme: 'gold', icon: 'crown' },
    },
    // Window stacking, back to front. Clicking a window brings it to the front.
    order: ['stats', 'skills', 'quests', 'bag', 'kit', 'worldmap', 'cashshop', 'pet', 'online', 'collection', 'cook', 'mochi', 'race', 'show', 'sumo', 'feststall', 'eggs', 'wears', 'raceinvite', 'islandinvite', 'gardenpick', 'mochiinfo', 'closet', 'album', 'mochiname', 'craft', 'life', 'gacha', 'trade', 'auction', 'admin', 'profile', 'options'],
    // Whose profile is open: { kind: 'self' } or { kind: 'bot', id }.
    profile: null,
    // The right-click menu on a player or yourself: { kind: 'bot' | 'self', id, x, y }.
    menu: null,
    // Set by the Options window: 'select' (change character) or 'title'. main.js acts on it.
    action: null,
    npc: null,
    chat: createChat(),
    death: false,
    selectedSkill: null,
    lastClick: null,
    banner: 0,
  };
  // Windows remember where you left them, and whether they were folded (kit.js windowFrame); not
  // the talk box and shop, or a trade, which come and go with what's happening.
  for (const [key, win] of Object.entries(state.windows)) {
    if (key === 'npc' || key === 'trade') continue;
    win.key = key;
    const p = settings.windowPos?.[key];
    if (p) Object.assign(win, { x: Math.max(0, Math.min(600, p.x)), y: Math.max(8, Math.min(330, p.y)), moved: true, min: Boolean(p.min) });
  }
  // (where each window first opens, as placed in Tengu Studio's screen editor)
  for (const [k, v] of Object.entries(UI_EDITS)) if (state.windows[k]) Object.assign(state.windows[k], v);
  return state;
}

const TOGGLES = { KeyI: 'bag', KeyU: 'stats', KeyK: 'skills', KeyL: 'quests', KeyM: 'worldmap', KeyO: 'cashshop', KeyP: 'pet', KeyN: 'online', KeyB: 'collection', KeyG: 'life' };

// Handles keys and world events before the world updates. Returns whether the world should
// ignore player controls this frame.
export function routeInput(state, world, input, dt) {
  state.banner = Math.max(0, state.banner - dt);
  state.visitIn = (state.visitIn ?? 0) - dt;
  if (state.visitIn <= 0) {
    state.visitIn = 0.25;
    noteVisits(world);
    for (const line of bindFirstTonics(world.char) ?? []) world.log(line, '#bff0dc');
  }
  for (const e of world.events) {
    if (e.type === 'talk') {
      state.npc = { id: e.npc };
      state.windows.npc.open = true;
      // Errands: someone you were sent to talk to, or to bring something to.
      for (const done of noteTalk(world.char, e.npc)) {
        const q = QUESTS[done.id];
        if (done.say) {
          say(world, e.npc, done.say);
          world.log(`${NPCS[e.npc].name}: ${done.say}`, '#ffffff');
        }
        world.log(questState(world.char, done.id) === 'ready' ? `${q.name}: done! Report to ${NPCS[reportTo(done.id)].name}.` : `${q.name}: talked to ${NPCS[e.npc].name}.`, '#bff0dc');
      }
    } else if (e.type === 'trunk' || e.type === 'sellcrate' || e.type === 'plant') {
      // Your island's own (world/home.js): the trunk onto your storage, the sell crate, a plot.
      // (Shelly stands in as the island's keeper; the windows name themselves.)
      state.npc = e.type === 'trunk' ? { id: 'shelly', mode: 'storage', trunk: true } : e.type === 'sellcrate' ? { id: 'shelly', mode: 'shop', crate: true, tab: 1 } : { id: 'shelly', mode: 'plant', plot: e.plot };
      state.windows.npc.open = true;
    } else if (e.type === 'cook') {
      state.windows.cook.open = true;
    } else if (e.type === 'mochi') {
      state.windows.mochi.open = true;
    } else if (e.type === 'race') {
      state.windows.race.open = true;
    } else if (e.type === 'show') {
      state.windows.show.open = true;
    } else if (e.type === 'sumo') {
      state.windows.sumo.open = true;
    } else if (e.type === 'feststall') {
      state.windows.feststall.open = true;
    } else if (e.type === 'eggstall') {
      state.windows.eggs.open = true;
    } else if (e.type === 'wearstall') {
      state.windows.wears.open = true;
    } else if (e.type === 'raceinvite') {
      state.windows.raceinvite.open = true;
    } else if (e.type === 'islandinvite') {
      state.windows.islandinvite.open = true;
    } else if (e.type === 'gardenpick') {
      state.windows.gardenpick.open = true;
    } else if (e.type === 'mochiname') {
      state.windows.mochiname.open = true;
    } else if (e.type === 'mochiinfo') {
      state.windows.mochiinfo.open = true;
    } else if (e.type === 'closet') {
      state.windows.closet.open = true;
    } else if (e.type === 'craft') {
      state.windows.craft.open = true;
    } else if (e.type === 'gacha') {
      state.windows.gacha.open = true;
    } else if (e.type === 'death') {
      state.death = true;
    } else if (e.type === 'admin') {
      state.windows.admin.open = isGm(world.char);
    } else if (e.type === 'map' && !e.set) {
      // (A cutscene cutting to one of its sets is no visit: world/cast.js.)
      noteVisits(world);
      checkArrival(world);
      state.banner = 2.5;
      state.npc = null;
      state.windows.npc.open = false;
      // Home to your island with someone living with you: what they picked while you were away is
      // in the trunk (world/home.js).
      if (e.mapId === 'home' && !world.visiting && world.char.livingWith) {
        const got = helperPicks(world.char, loadWorld(world.char.file ?? 0));
        if (got.length) {
          const who = SWEETHEARTS[world.char.livingWith]?.name ?? 'Someone';
          world.log(`${who} picked your ${got.map((g) => `${g.n} ${ITEMS[g.id].name}`).join(', ')} while you were away. It's all in the trunk!`, '#ffc2dc');
          saveGame(world.char);
        }
      }
    }
  }
  world.events.length = 0;

  // A story scene has the controls while it plays.
  if (sceneInput(world, input)) {
    state.npc = null;
    state.windows.npc.open = false;
    return true;
  }
  // Naming a Mochi has the keyboard (ui/mochi-name.js reads what's typed).
  if (state.windows.mochiname.open && world.naming) return true;
  // The Controls page waiting for a new key has the keyboard (ui/options.js catches the key).
  if (state.windows.options.open && state.windows.options.listen) return true;
  // While the chat bar is open it has the keyboard.
  updateChat(state.chat, world, dt);
  if (!state.npc && !state.death && chatInput(state.chat, world, input)) return true;

  // F2: the layout editor (ui/layout.js); while it's open it has the mouse and keys.
  if (input.pressed.has('F2')) toggleLayoutEditor();
  if (editingLayout()) return true;
  if (input.pressed.has('F9') && isGm(world.char)) state.windows.admin.open = !state.windows.admin.open;
  if (!isGm(world.char)) state.windows.admin.open = false;
  // T: the emote wheel. V: a ping for your party.
  if (input.pressed.has('KeyT')) state.emotes = !state.emotes;
  // `: hide the whole interface (for screenshots and just looking), and back.
  if (input.pressed.has('Backquote')) {
    state.hideUi = !state.hideUi;
    state.hideAt = performance.now() / 1000;
  }
  // (V: a tap pings; held, the order wheel for your companions, ui/orders.js, which has the arrows while open)
  if (orderInput(state, world, input, dt)) return true;
  for (const [code, key] of Object.entries(TOGGLES)) {
    if (input.pressed.has(code)) state.windows[key].open = !state.windows[key].open;
  }
  // Y: decorate your island (ui/decorate.js; it handles its own Esc while on).
  if (input.pressed.has('KeyY')) toggleDecorate(state, world);
  if (input.pressed.has('Escape') && !decorating(state)) {
    if (state.menu) state.menu = null;
    else if (state.npc) {
      state.npc = null;
      state.windows.npc.open = false;
    } else if (Object.values(state.windows).some((w) => w.open)) {
      for (const w of Object.values(state.windows)) w.open = false;
    } else {
      // With nothing open, Esc brings up the Options.
      state.windows.options.open = true;
      state.order = [...state.order.filter((k) => k !== 'options'), 'options'];
    }
  }

  // Binding: a selected skill (Skills window) or Use item (Bag) goes to the hotkey you press.
  const bag = state.windows.bag;
  const bagItem = bag.open && bag.tab === 1 ? world.char.inventory.use[bag.sel] : null;
  const skill = state.windows.skills.open ? state.selectedSkill : null;
  if (skill || bagItem) {
    const code = HOTKEYS.find((k) => input.pressed.has(k));
    if (code) {
      const binding = skill ? { skill } : { item: bagItem.id };
      for (const [k, b] of Object.entries(world.char.hotkeys)) {
        if (JSON.stringify(b) === JSON.stringify(binding)) delete world.char.hotkeys[k];
      }
      world.char.hotkeys[code] = binding;
      world.log(`${skill ? SKILLS[skill].name : ITEMS[bagItem.id].name} set to ${code.replace('Key', '').replace('Digit', '')}.`, '#d4cbe8');
      input.pressed.delete(code);
      input.held.delete(code);
      state.selectedSkill = null;
    }
  }
  // A festival stall's game going (ui/festival-stall.js): the keys are the game's - Space or Up
  // plays it, Left and Right steer Petal Catch's basket - and the world's locked, as with a talk
  // window open, so you neither jump nor walk off.
  const fs = state.windows.feststall;
  const gameOn = Boolean(fs.open && fs.game && fs.game.phase !== 'done');
  if (gameOn && (input.pressed.has('Space') || input.pressed.has('ArrowUp'))) fs.drop = true;
  fs.left = gameOn && input.held.has('ArrowLeft');
  fs.right = gameOn && input.held.has('ArrowRight');
  if (!state.windows.npc.open) state.npc = null;
  return Boolean(state.npc) || state.death || gameOn;
}

const WINDOWS = { kit: bedtimeWindow, stats: statsWindow, skills: skillsWindow, quests: questsWindow, bag: bagWindow, worldmap: worldMapWindow, admin: adminWindow, options: optionsWindow, profile: profileWindow, cashshop: cashShopWindow, pet: petWindow, online: onlineWindow, collection: collectionWindow, cook: cookingWindow, mochi: mochiCareWindow, race: raceBoardWindow, show: mochiShowWindow, sumo: mochiSumoWindow, feststall: festivalStallWindow, eggs: eggStallWindow, wears: wearStallWindow, raceinvite: raceInviteWindow, islandinvite: islandInviteWindow, gardenpick: gardenPickWindow, mochiname: mochiNameWindow, mochiinfo: mochiInfoWindow, closet: mochiClosetWindow, album: mochiAlbumWindow, craft: craftingWindow, life: lifeWindow, gacha: gachaWindow, trade: tradeWindow, auction: auctionWindow };
const POP = 0.22;

// Opening windows pop in with a little overshoot.
function popScale(win, t) {
  if (!win.open) {
    win.openedAt = null;
    return 1;
  }
  win.openedAt ??= t;
  const u = Math.min(1, (t - win.openedAt) / POP);
  if (u >= 1) return 1;
  const c = 1.9;
  return 0.85 + 0.15 * (1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2));
}

function inside(win, m) {
  const r = win.hit ?? win;
  // (Bigger at the Interface size: the mouse taken into the window's own coordinates, ui/uisize.js.)
  const [x, y] = toLocal(win.zoomT, m.x, m.y);
  return win.open && win.w && x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h;
}

// The pages of her satchel (kit.js satchelFrame): one open at a time, sliding in from the right.
const SATCHEL = new Set(ALL_MENUS.map(([, key]) => key));
const satchelOpen = (state) => ALL_MENUS.some(([, key]) => state.windows[key]?.open);
// An ease out with a small overshoot (the satchel settles past its spot and back).
const backOut = (u) => 1 + 2.4 * Math.pow(u - 1, 3) + 1.4 * Math.pow(u - 1, 2);

// How much the world dims behind what's open: most for dialogs that take over the controls,
// a little for the big menus, a touch for the everyday windows you keep open while playing.
const DIM = { npc: 0.2, death: 0.22, options: 0.14, cashshop: 0.14, pet: 0.1, online: 0.1, collection: 0.12, worldmap: 0.12, profile: 0.1, bag: 0.08, skills: 0.08, stats: 0.06, quests: 0.06, life: 0.06 };

// Darkens the world (not the HUD) toward a deep plum, easing in and out, so open windows stand
// apart from busy scenes.
function dimWorld(ctx, state) {
  let target = 0;
  for (const [key, win] of Object.entries(state.windows)) if (win.open && !SATCHEL.has(key)) target = Math.max(target, DIM[key] ?? 0);
  if (state.npc) target = Math.max(target, DIM.npc);
  if (state.death) target = Math.max(target, DIM.death);
  const t = performance.now() / 1000;
  const dt = Math.min(0.1, t - (state.dimAt ?? t));
  state.dimAt = t;
  state.dim = target + ((state.dim ?? 0) - target) * Math.exp(-dt * 14);
  // With the satchel open a light night falls on the world, deepest behind the bag, stars coming
  // out in it; the left of the screen stays clear (she is still there).
  const nt = satchelOpen(state) ? 1 : 0;
  state.nightK = nt + ((state.nightK ?? 0) - nt) * Math.exp(-dt * 9);
  if (state.nightK > 0.004) {
    ctx.save();
    ctx.globalAlpha = state.nightK;
    const ng = ctx.createLinearGradient(0, 0, 640, 0);
    ng.addColorStop(0, 'rgba(26,18,64,0.12)');
    ng.addColorStop(0.36, 'rgba(26,18,64,0.36)');
    ng.addColorStop(1, 'rgba(26,18,64,0.58)');
    ctx.fillStyle = ng;
    ctx.fillRect(0, 0, 640, 360);
    stars(ctx, 200, 0, 440, 300, 50, 31, 0.6 * state.nightK, t);
    ctx.restore();
  }
  if (state.dim < 0.004) return;
  ctx.fillStyle = `rgba(40,22,62,${state.dim.toFixed(3)})`;
  ctx.fillRect(0, 0, 640, 360);
}

// Where a window opens: its own spot, unless that lands on another open window or on the HUD's
// left column (minimap, buffs, party): then the nearest spot that covers the least of them, so
// windows opened one after another cascade instead of stacking exactly. A window you've dragged
// keeps your spot.
function placeWindow(state, key) {
  const win = state.windows[key];
  win.home ??= { x: win.x, y: win.y };
  const w = win.w ?? 260;
  const h = win.h ?? 220;
  const others = Object.entries(state.windows).filter(([k, o]) => k !== key && o.open && o.w).map(([, o]) => o);
  others.push({ x: 0, y: 0, w: 168, h: state.leftColumnY ?? 130 });
  const cover = (x, y) => others.reduce((a, o) => a + Math.max(0, Math.min(x + w, o.x + o.w) - Math.max(x, o.x)) * Math.max(0, Math.min(y + h, o.y + o.h) - Math.max(y, o.y)), 0);
  const clampX = (x) => Math.max(0, Math.min(640 - w, x));
  const clampY = (y) => Math.max(8, Math.min(Math.max(8, 318 - h), y));
  const spots = [[win.home.x, win.home.y]];
  for (let k = 1; k <= 6; k++) spots.push([win.home.x + 26 * k, win.home.y + 18 * k], [win.home.x - 26 * k, win.home.y + 18 * k]);
  for (let x = 170; x <= 640 - w; x += 20) for (const y of [win.home.y, 8, 30]) spots.push([x, y]);
  let best = null;
  for (const [sx, sy] of spots) {
    const x = clampX(sx);
    const y = clampY(sy);
    const score = cover(x, y) + Math.hypot(x - win.home.x, y - win.home.y) * 2;
    if (!best || score < best.score) best = { x, y, score };
  }
  win.x = Math.round(best.x);
  win.y = Math.round(best.y);
}

// How long a closing window takes to fade away (s).
const CLOSE = 0.14;

export function drawUi(ui, state, world) {
  // The trade window opens and closes with the trade itself.
  state.windows.trade.open = Boolean(online.trade);
  // While trading, what you type goes to the trade's own chat (and its box is where a phone taps
  // to type).
  state.chat.sendTo = online.trade ? (words) => tradeSay(world, words) : null;
  state.typeField = null;
  // A cutscene clears the screen: no HUD, panels or windows, only the letterbox and the scene.
  if (world.scene) {
    drawScene(ui, world, state.cam);
    return;
  }
  // So does a Mochi race: only its own screen (ui/mochi-race.js).
  if (world.race) {
    raceHud(ui, state, world);
    return;
  }
  // And the Mochi Show: its words are on the screen already (render/show.js).
  if (world.show || world.sumo) return;
  // Interface hidden (the ` key): only a moment's note of how to bring it back.
  if (state.hideUi) {
    const a = 1 - Math.max(0, performance.now() / 1000 - (state.hideAt ?? 0) - 2) / 0.6;
    if (a > 0) {
      ui.ctx.globalAlpha = Math.min(1, a);
      text(ui.ctx, 'Interface hidden. Press ` to bring it back.', 320, 350, { size: 8, bold: true, align: 'center', color: '#ffffff', outline: '#5a3f7a' });
      ui.ctx.globalAlpha = 1;
    }
    return;
  }
  dimWorld(ui.ctx, state);
  drawPings(ui, state, world);
  drawOrderWheel(ui, state, world);
  drawHud(ui, state, world);
  // A save that didn't go through: the note under the clock until one does (ui/savenote.js).
  drawSaveNote(ui.ctx);
  // The guide arrow and pill, while a route is set.
  drawGuide(ui, state, world);
  // Quest moments: taking one, an objective filling, a quest ready, the reward card.
  drawQuestFx(ui, state, world);
  // (Under the minimap, out in the screen's corner with it: ui/uisize.js.)
  leftColumn(ui, () => {
    drawPartyPanel(ui, state, world);
    drawPartyQuestCard(ui, state, world);
    // (the column's box, for the HUD check: from under the buffs to where the column ends)
    const top = buffsBottom(world);
    if ((state.leftColumnY ?? top) > top + 2) hudBox('party', { x: 6, y: top, w: 120, h: state.leftColumnY - top });
  });
  // (Bottom left, out in the screen's corner: ui/uisize.js.)
  anchored(ui, 'lb', () => {
    drawChatBar(ui, state.chat, world);
    if (state.chat?.typing != null && !state.chat.sendTo) hudBox('chat', { x: 4, y: 309, w: 382, h: 18 });
  });
  // Editing the layout: the HUD under the editor, no windows.
  if (editingLayout()) {
    drawLayoutEditor(ui);
    return;
  }
  // A date in progress (ui/dates.js): its card and its moments.
  drawDateHud(ui, world);
  // Decorating your island, under the windows; and its button while you're at home.
  drawDecorate(ui, state, world);
  if (canDecorate(world) && !decorating(state) && !state.npc && button(ui, VW - 84, 50, 76, 17, 'Decorate (Y)', { size: 7, primary: true, iconName: 'hammer' })) toggleDecorate(state, world);
  const m = ui.mouse;
  const t = performance.now() / 1000;
  // A window that just opened (by hotkey, menu button, or anything else) comes to the front, so
  // it's never stuck behind one you used earlier.
  for (const key of state.order) {
    const win = state.windows[key];
    if (win.open && !win.wasOpen) {
      // (Opened on purpose: it unfolds if it was folded away.)
      if (win.min) win.min = false;
      state.order = [...state.order.filter((k) => k !== key), key];
      if (SATCHEL.has(key)) {
        // One page at a time in the satchel: the page that was open slips back in, no fuss.
        const was = [...SATCHEL].filter((k) => k !== key && state.windows[k]?.open);
        for (const k of was) Object.assign(state.windows[k], { open: false, wasOpen: false, closedAt: -9 });
        if (was.length) state.pageAt = t;
        else state.satchelAt = t;
      } else if (!win.moved && !win.stay) placeWindow(state, key);
    }
    if (!win.open && win.wasOpen) win.closedAt = t;
    win.wasOpen = win.open;
  }
  // Only the frontmost window under the mouse sees its clicks, so windows behind it don't react.
  const top = [...state.order].reverse().find((k) => inside(state.windows[k], m));
  if (top && m.clicked) state.order = [...state.order.filter((k) => k !== top), top];
  const click = { clicked: m.clicked, right: m.right, double: m.double, wheel: m.wheel };
  const modal = Boolean(state.npc || state.death);
  ui.satchel = { keys: ALL_MENUS, has: (key) => SATCHEL.has(key), windows: state.windows, at: state.satchelAt };
  for (const key of state.order) {
    const win = state.windows[key];
    if (!win.open) {
      win.openedAt = null;
      // Just closed: it shrinks a little and fades away instead of vanishing (drawn once more,
      // blind to the mouse).
      const c = (t - (win.closedAt ?? -9)) / CLOSE;
      if (c < 1 && win.w) {
        const { ctx } = ui;
        const k = 1 - 0.07 * c * c;
        const cx = win.x + win.w / 2;
        const cy = win.y + win.h / 2;
        const saved = { x: m.x, y: m.y, down: m.down, clicked: m.clicked, right: m.right, double: m.double, wheel: m.wheel, tip: ui.tooltip };
        Object.assign(m, { x: -999, y: -999, down: false, clicked: false, right: false, double: false, wheel: 0 });
        ctx.save();
        if (SATCHEL.has(key)) ctx.translate(c * c * 110, 0);
        else {
          ctx.translate(cx, cy);
          ctx.scale(k, k);
          ctx.translate(-cx, -cy);
        }
        ctx.globalAlpha = 1 - c;
        win.open = true;
        try {
          zoomed(ui, win, () => WINDOWS[key](ui, state, world));
        } finally {
          win.open = false;
          win.wasOpen = false;
          ctx.restore();
          Object.assign(m, { x: saved.x, y: saved.y, down: saved.down, clicked: saved.clicked, right: saved.right, double: saved.double, wheel: saved.wheel });
          ui.tooltip = saved.tip;
        }
      }
      continue;
    }
    const mine = key === top && !modal;
    m.clicked = click.clicked && mine;
    m.right = click.right && mine;
    m.double = click.double && mine;
    m.wheel = mine ? click.wheel : 0;
    const k = SATCHEL.has(key) ? 1 : popScale(win, t);
    const { ctx } = ui;
    zoomed(ui, win, () => {
      ctx.save();
      if (SATCHEL.has(key)) {
        // The satchel slides in from the right and settles; a new page eases in over the last.
        const u = Math.min(1, (t - (state.satchelAt ?? -9)) / 0.36);
        const p = Math.min(1, (t - (state.pageAt ?? -9)) / 0.16);
        ctx.translate((1 - backOut(u)) * 140 + (1 - p) * 6, 0);
        ctx.globalAlpha = Math.min(1, u * 3) * (0.5 + 0.5 * p);
      } else if (k !== 1 && win.w) {
        const cx = win.x + win.w / 2;
        const cy = win.y + win.h / 2;
        ctx.translate(cx, cy);
        ctx.scale(k, k);
        ctx.translate(-cx, -cy);
        ctx.globalAlpha = Math.min(1, (k - 0.85) / 0.15 + 0.3);
      }
      WINDOWS[key](ui, state, world);
      ctx.restore();
    });
    if (mine) click.clicked = m.clicked;
  }
  // A click no window used still reaches the dialogs and the game.
  m.clicked = top && !modal ? false : click.clicked;
  m.right = top && !modal ? false : click.right;
  m.double = top && !modal ? false : click.double;
  m.wheel = click.wheel;
  if (top && !modal) ui.used = true;
  drawMenu(ui, state, world);
  if (state.npc) zoomed(ui, state.windows.npc, () => withPop(ui, state.windows.npc, t, () => npcWindow(ui, state, world)));
  else state.windows.npc.openedAt = null;
  if (state.death) deathWindow(ui, state, world);
  // The emote wheel, Bramble on the root radio in Rootwood Hollow, and a story scene over everything.
  emoteWheel(ui, state, world);
  drawRadio(ui, world, state.banner);
  drawScene(ui, world, state.cam);
}

function withPop(ui, win, t, draw) {
  const k = popScale(win, t);
  const { ctx } = ui;
  ctx.save();
  if (k !== 1 && win.w) {
    const cx = win.x + win.w / 2;
    const cy = win.y + win.h / 2;
    ctx.translate(cx, cy);
    ctx.scale(k, k);
    ctx.translate(-cx, -cy);
  }
  draw();
  ctx.restore();
}
