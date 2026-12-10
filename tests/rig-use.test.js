// A boss acts with her whole rig (CLAUDE.md boss rule 11, was 17; 2026-11-29, the player on Lady Chanterelle: "could
// look better feels stiff", "wasnt she fully rigged part by part?", "please in the rules, u must use all of
// her rig"). She had been driven by a lean, her head and two arm angles between held poses, while her far
// hand's fingers never moved once in her whole fight, her far foot never left the ground and her hair barely
// stirred. This plays each boss through her fight (fight idle, every basic attack, every cast:
// tests/support/rig-use.js) and fails if a front-drawn arm starts inside her body, her arms lock straight, or
// she shows too few faces. The old floor on how far every part must move was retired on 2026-12-10 (the
// player's rule audit, after "stop over bouncy ... ur over doing it"): it pushed every boss to overact. How
// far each part moves is now only printed, for the eye to judge on film.
import test from 'node:test';
import assert from 'node:assert/strict';
import { installFakeScreen } from './support/fake-screen.js';

installFakeScreen();
const { playFight, FIGHTS } = await import('./support/rig-use.js');

// How far each kind of control must move through her fight, at the least. (A sprung part: two fifths of
// the swing its own limits allow, so a fine lock of hair isn't held to a tail's swing.)
const FLOOR = (k, defs) => {
  if (k.startsWith('finger') || k.startsWith('palm')) return 0.3;
  if (k.startsWith('face:')) {
    // (her face bones: the lids, brows, jaw and corners must really act; her look, eye size and opening a
    // little; the rest, blush, puff and twitch, enough to show)
    if (/^face:(lid|shut|brows|mouth\.jaw|mouth\.c[LR])/.test(k)) return 0.3;
    if (/^face:(look|ik|wide|lift|bot)/.test(k)) return 0.05;
    return 0.15;
  }
  if (k.startsWith('part:') && k.includes('#')) {
    // (a chain's further joint: half the bend its own limits allow)
    const d = defs?.[k.slice(5).split('#')[0]];
    return Math.min(0.25, 0.5 * (d?.seg ?? 0.3));
  }
  if (k.startsWith('part:')) {
    const d = defs?.[k.slice(5)];
    return d && d.min != null && d.max != null ? Math.min(0.25, 0.4 * (d.max - d.min)) : 0.25;
  }
  if (/^(turnC|turnP)$/.test(k)) return 0.3;
  if (/^(x|lift|hop|fxN|fxF|fyN|fyF|reachN|reachF)$/.test(k)) return 2;
  return 8; // degrees: tilt, pelvis, waist, chest, neckR, head, shoulders, elbows, wrists, shrugs, toes
};
// What each boss's body doesn't have (not hers to move), with why.
const LACKS = {
  chanterelle: {
    paw: 'no fourth paw: she stands upright',
    pitch: 'not a horse body',
    wa: 'holds no rig weapon (her trowel is her own prop, part:trowel)',
    tailW: "the base's tail channel; her tail is her own sprung part (part:tail)",
    wing: 'no wings',
    wisp: 'no wisp',
    'part:mush': 'the find she sniffs is out of a fight only',
    'part:trowelOut': 'a switch (the trowel in hand or tucked), not a motion',
    'face:shutKind': 'a name, not a motion',
    'face:mouth.dx': 'only her tsk pushes her mouth aside',
    'face:mouth.teeth': 'only when she shouts or grits',
  },
  nightquill: {
    'face:mouth.teeth': 'only when she grits her teeth, hurt',
    'face:mouth.wave': 'only when she is dizzy, beaten',
  },
};
const MIN_FACES = 6;

for (const id of Object.keys(FIGHTS)) {
  test(`${id} acts with her whole rig through her fight`, { timeout: 180000 }, async () => {
    const { range, faces, defs, worst } = await playFight(id);
    const lacks = LACKS[id] ?? {};
    const still = Object.entries(range)
      .filter(([k, v]) => !(k in lacks) && v < FLOOR(k, defs))
      .map(([k, v]) => `${k} moves only ${v.toFixed(2)} (at least ${FLOOR(k, defs).toFixed(2)})`);
    if (still.length && process.env.RIG_USE_SHOW) console.log(`${id}: quiet parts (not a fail):\n  ${still.join('\n  ')}`);
    // (2026-11-29, the player: "arms enters her body": an arm drawn in front of her never starts from inside
    // her outline; it comes round her side)
    // (within her outline's ink line, about 2 px: the start eases along her edge so it never hops)
    if (worst.farArmIn != null) assert.ok(worst.farArmIn <= 2, `${id}: her far forearm starts ${worst.farArmIn.toFixed(1)} px inside her body`);
    // (2026-11-29, the player: "the right arms hands strech out looks so bugged": an arm held nearly straight,
    // a short sleeve over a long forearm, reads as stretched; every elbow keeps a clear bend)
    // (2026-11-29, the player: "her right hands ... it still streches": her far forearm, drawn round her front,
    // never looks longer than her real forearm; her hand stays before her own side, not past her middle)
    if (worst.farArmStretch) assert.ok(worst.farArmStretch.v <= 1.12, `${id}: her far forearm looks ${Math.round((worst.farArmStretch.v - 1) * 100)}% stretched in ${worst.farArmStretch.at || 'a settle'}`);
    // (2026-11-29, the player on her basket arm: "this part moves so badly and to much": through her fight
    // idle the hand holding her trug stays steady, a couple of pixels at most)
    if (worst.idleGrip) {
      const d = Math.max(worst.idleGrip.x1 - worst.idleGrip.x0, worst.idleGrip.y1 - worst.idleGrip.y0);
      assert.ok(d <= 3, `${id}: the hand holding her trug wanders ${d.toFixed(1)} px through her fight idle (keep it steady, 3 at most)`);
    }
    for (const k of ['elN', 'elF']) if (worst[k]) assert.ok(worst[k].v >= 35, `${id}: her ${k === 'elN' ? 'near' : 'far'} arm straightens to ${worst[k].v.toFixed(0)} degrees of bend in ${worst[k].at || 'a settle'} (keep 35 or more)`);
    assert.ok(faces.size >= MIN_FACES, `${id}: only ${faces.size} faces through her fight (${[...faces].join(', ')}), at least ${MIN_FACES}`);
  });
}
