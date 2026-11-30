// The art library's shared effects (docs/library.md "Effects"): every one by group, a file each (<group>/<id>.js),
// first drafted by ./gen.js (its families draft endless more, every seed its own) and saved. Painted by
// render/madefx.js in the studio's effect format. The game never loads the library; the studio's Library tool reads
// this, and an effect goes into the game only when the player adds it.
import combat_sword_sweep from './combat/combat_sword_sweep.js';
import combat_sword_overhead from './combat/combat_sword_overhead.js';
import combat_sword_rising from './combat/combat_sword_rising.js';
import combat_sword_finisher from './combat/combat_sword_finisher.js';
import combat_dagger_flick from './combat/combat_dagger_flick.js';
import combat_dagger_cross from './combat/combat_dagger_cross.js';
import combat_dagger_flurry from './combat/combat_dagger_flurry.js';
import combat_spear_thrust from './combat/combat_spear_thrust.js';
import combat_spear_sweep from './combat/combat_spear_sweep.js';
import combat_spear_charge from './combat/combat_spear_charge.js';
import combat_axe_chop from './combat/combat_axe_chop.js';
import combat_axe_cleave from './combat/combat_axe_cleave.js';
import combat_axe_spin from './combat/combat_axe_spin.js';
import combat_hammer_smash from './combat/combat_hammer_smash.js';
import combat_hammer_swing from './combat/combat_hammer_swing.js';
import combat_hammer_quake from './combat/combat_hammer_quake.js';
import combat_staff_bonk from './combat/combat_staff_bonk.js';
import combat_staff_twirl from './combat/combat_staff_twirl.js';
import combat_staff_poke from './combat/combat_staff_poke.js';
import combat_bow_release from './combat/combat_bow_release.js';
import combat_bow_charged from './combat/combat_bow_charged.js';
import combat_bow_volley from './combat/combat_bow_volley.js';
import combat_gun_pop from './combat/combat_gun_pop.js';
import combat_gun_tracer from './combat/combat_gun_tracer.js';
import combat_gun_scatter from './combat/combat_gun_scatter.js';
import combat_fist_jab from './combat/combat_fist_jab.js';
import combat_fist_straight from './combat/combat_fist_straight.js';
import combat_fist_uppercut from './combat/combat_fist_uppercut.js';
import combat_fist_smash from './combat/combat_fist_smash.js';
import combat_claw_swipe from './combat/combat_claw_swipe.js';
import combat_claw_double from './combat/combat_claw_double.js';
import combat_claw_pounce from './combat/combat_claw_pounce.js';
import combat_bite_chomp from './combat/combat_bite_chomp.js';
import combat_bite_big from './combat/combat_bite_big.js';
import combat_bite_nibble from './combat/combat_bite_nibble.js';
import combat_sword_trail from './combat/combat_sword_trail.js';
import combat_dagger_trail from './combat/combat_dagger_trail.js';
import combat_spear_trail from './combat/combat_spear_trail.js';
import combat_axe_trail from './combat/combat_axe_trail.js';
import combat_hammer_trail from './combat/combat_hammer_trail.js';
import combat_staff_trail from './combat/combat_staff_trail.js';
import combat_arrow_flight from './combat/combat_arrow_flight.js';
import combat_arrow_hit from './combat/combat_arrow_hit.js';
import combat_knife_flight from './combat/combat_knife_flight.js';
import combat_knife_hit from './combat/combat_knife_hit.js';
import combat_pellet_flight from './combat/combat_pellet_flight.js';
import combat_pellet_hit from './combat/combat_pellet_hit.js';
import combat_rock_flight from './combat/combat_rock_flight.js';
import combat_rock_hit from './combat/combat_rock_hit.js';
import combat_orb_flight from './combat/combat_orb_flight.js';
import combat_orb_hit from './combat/combat_orb_hit.js';
import combat_star_flight from './combat/combat_star_flight.js';
import combat_star_hit from './combat/combat_star_hit.js';
import combat_hit_spark_tap from './combat/combat_hit_spark_tap.js';
import combat_hit_spark_hit from './combat/combat_hit_spark_hit.js';
import combat_hit_spark_big from './combat/combat_hit_spark_big.js';
import combat_hit_pop_tap from './combat/combat_hit_pop_tap.js';
import combat_hit_pop_hit from './combat/combat_hit_pop_hit.js';
import combat_hit_pop_big from './combat/combat_hit_pop_big.js';
import combat_hit_bonk_tap from './combat/combat_hit_bonk_tap.js';
import combat_hit_bonk_hit from './combat/combat_hit_bonk_hit.js';
import combat_hit_bonk_big from './combat/combat_hit_bonk_big.js';
import combat_crit_hit from './combat/combat_crit_hit.js';
import combat_crit_big from './combat/combat_crit_big.js';
import combat_crit_super from './combat/combat_crit_super.js';
import combat_block_parry from './combat/combat_block_parry.js';
import combat_block_shield from './combat/combat_block_shield.js';
import combat_block_perfect from './combat/combat_block_perfect.js';
import combat_miss_whiff from './combat/combat_miss_whiff.js';
import combat_miss_dodge from './combat/combat_miss_dodge.js';
import combat_knockback_tap from './combat/combat_knockback_tap.js';
import combat_knockback_hit from './combat/combat_knockback_hit.js';
import combat_knockback_big from './combat/combat_knockback_big.js';
import combat_landing_tap from './combat/combat_landing_tap.js';
import combat_landing_hit from './combat/combat_landing_hit.js';
import combat_landing_big from './combat/combat_landing_big.js';
import combat_dash_dash from './combat/combat_dash_dash.js';
import combat_dash_air from './combat/combat_dash_air.js';
import combat_dash_double from './combat/combat_dash_double.js';
import magic_fire_cast from './magic/magic_fire_cast.js';
import magic_fire_shot from './magic/magic_fire_shot.js';
import magic_fire_burst_tap from './magic/magic_fire_burst_tap.js';
import magic_fire_burst_hit from './magic/magic_fire_burst_hit.js';
import magic_fire_burst_big from './magic/magic_fire_burst_big.js';
import magic_fire_ring from './magic/magic_fire_ring.js';
import magic_fire_rise from './magic/magic_fire_rise.js';
import magic_fire_field from './magic/magic_fire_field.js';
import magic_fire_aura from './magic/magic_fire_aura.js';
import magic_fire_beam from './magic/magic_fire_beam.js';
import magic_ice_cast from './magic/magic_ice_cast.js';
import magic_ice_shot from './magic/magic_ice_shot.js';
import magic_ice_burst_tap from './magic/magic_ice_burst_tap.js';
import magic_ice_burst_hit from './magic/magic_ice_burst_hit.js';
import magic_ice_burst_big from './magic/magic_ice_burst_big.js';
import magic_ice_ring from './magic/magic_ice_ring.js';
import magic_ice_rise from './magic/magic_ice_rise.js';
import magic_ice_field from './magic/magic_ice_field.js';
import magic_ice_aura from './magic/magic_ice_aura.js';
import magic_ice_beam from './magic/magic_ice_beam.js';
import magic_water_cast from './magic/magic_water_cast.js';
import magic_water_shot from './magic/magic_water_shot.js';
import magic_water_burst_tap from './magic/magic_water_burst_tap.js';
import magic_water_burst_hit from './magic/magic_water_burst_hit.js';
import magic_water_burst_big from './magic/magic_water_burst_big.js';
import magic_water_ring from './magic/magic_water_ring.js';
import magic_water_rise from './magic/magic_water_rise.js';
import magic_water_field from './magic/magic_water_field.js';
import magic_water_aura from './magic/magic_water_aura.js';
import magic_water_beam from './magic/magic_water_beam.js';
import magic_wind_cast from './magic/magic_wind_cast.js';
import magic_wind_shot from './magic/magic_wind_shot.js';
import magic_wind_burst_tap from './magic/magic_wind_burst_tap.js';
import magic_wind_burst_hit from './magic/magic_wind_burst_hit.js';
import magic_wind_burst_big from './magic/magic_wind_burst_big.js';
import magic_wind_ring from './magic/magic_wind_ring.js';
import magic_wind_rise from './magic/magic_wind_rise.js';
import magic_wind_field from './magic/magic_wind_field.js';
import magic_wind_aura from './magic/magic_wind_aura.js';
import magic_wind_beam from './magic/magic_wind_beam.js';
import magic_earth_cast from './magic/magic_earth_cast.js';
import magic_earth_shot from './magic/magic_earth_shot.js';
import magic_earth_burst_tap from './magic/magic_earth_burst_tap.js';
import magic_earth_burst_hit from './magic/magic_earth_burst_hit.js';
import magic_earth_burst_big from './magic/magic_earth_burst_big.js';
import magic_earth_ring from './magic/magic_earth_ring.js';
import magic_earth_rise from './magic/magic_earth_rise.js';
import magic_earth_field from './magic/magic_earth_field.js';
import magic_earth_aura from './magic/magic_earth_aura.js';
import magic_earth_beam from './magic/magic_earth_beam.js';
import magic_thunder_cast from './magic/magic_thunder_cast.js';
import magic_thunder_shot from './magic/magic_thunder_shot.js';
import magic_thunder_burst_tap from './magic/magic_thunder_burst_tap.js';
import magic_thunder_burst_hit from './magic/magic_thunder_burst_hit.js';
import magic_thunder_burst_big from './magic/magic_thunder_burst_big.js';
import magic_thunder_ring from './magic/magic_thunder_ring.js';
import magic_thunder_rise from './magic/magic_thunder_rise.js';
import magic_thunder_field from './magic/magic_thunder_field.js';
import magic_thunder_aura from './magic/magic_thunder_aura.js';
import magic_thunder_beam from './magic/magic_thunder_beam.js';
import magic_nature_cast from './magic/magic_nature_cast.js';
import magic_nature_shot from './magic/magic_nature_shot.js';
import magic_nature_burst_tap from './magic/magic_nature_burst_tap.js';
import magic_nature_burst_hit from './magic/magic_nature_burst_hit.js';
import magic_nature_burst_big from './magic/magic_nature_burst_big.js';
import magic_nature_ring from './magic/magic_nature_ring.js';
import magic_nature_rise from './magic/magic_nature_rise.js';
import magic_nature_field from './magic/magic_nature_field.js';
import magic_nature_aura from './magic/magic_nature_aura.js';
import magic_nature_beam from './magic/magic_nature_beam.js';
import magic_holy_cast from './magic/magic_holy_cast.js';
import magic_holy_shot from './magic/magic_holy_shot.js';
import magic_holy_burst_tap from './magic/magic_holy_burst_tap.js';
import magic_holy_burst_hit from './magic/magic_holy_burst_hit.js';
import magic_holy_burst_big from './magic/magic_holy_burst_big.js';
import magic_holy_ring from './magic/magic_holy_ring.js';
import magic_holy_rise from './magic/magic_holy_rise.js';
import magic_holy_field from './magic/magic_holy_field.js';
import magic_holy_aura from './magic/magic_holy_aura.js';
import magic_holy_beam from './magic/magic_holy_beam.js';
import magic_shadow_cast from './magic/magic_shadow_cast.js';
import magic_shadow_shot from './magic/magic_shadow_shot.js';
import magic_shadow_burst_tap from './magic/magic_shadow_burst_tap.js';
import magic_shadow_burst_hit from './magic/magic_shadow_burst_hit.js';
import magic_shadow_burst_big from './magic/magic_shadow_burst_big.js';
import magic_shadow_ring from './magic/magic_shadow_ring.js';
import magic_shadow_rise from './magic/magic_shadow_rise.js';
import magic_shadow_field from './magic/magic_shadow_field.js';
import magic_shadow_aura from './magic/magic_shadow_aura.js';
import magic_shadow_beam from './magic/magic_shadow_beam.js';
import magic_stars_cast from './magic/magic_stars_cast.js';
import magic_stars_shot from './magic/magic_stars_shot.js';
import magic_stars_burst_tap from './magic/magic_stars_burst_tap.js';
import magic_stars_burst_hit from './magic/magic_stars_burst_hit.js';
import magic_stars_burst_big from './magic/magic_stars_burst_big.js';
import magic_stars_ring from './magic/magic_stars_ring.js';
import magic_stars_rise from './magic/magic_stars_rise.js';
import magic_stars_field from './magic/magic_stars_field.js';
import magic_stars_aura from './magic/magic_stars_aura.js';
import magic_stars_beam from './magic/magic_stars_beam.js';
import magic_candy_cast from './magic/magic_candy_cast.js';
import magic_candy_shot from './magic/magic_candy_shot.js';
import magic_candy_burst_tap from './magic/magic_candy_burst_tap.js';
import magic_candy_burst_hit from './magic/magic_candy_burst_hit.js';
import magic_candy_burst_big from './magic/magic_candy_burst_big.js';
import magic_candy_ring from './magic/magic_candy_ring.js';
import magic_candy_rise from './magic/magic_candy_rise.js';
import magic_candy_field from './magic/magic_candy_field.js';
import magic_candy_aura from './magic/magic_candy_aura.js';
import magic_candy_beam from './magic/magic_candy_beam.js';
import magic_music_cast from './magic/magic_music_cast.js';
import magic_music_shot from './magic/magic_music_shot.js';
import magic_music_burst_tap from './magic/magic_music_burst_tap.js';
import magic_music_burst_hit from './magic/magic_music_burst_hit.js';
import magic_music_burst_big from './magic/magic_music_burst_big.js';
import magic_music_ring from './magic/magic_music_ring.js';
import magic_music_rise from './magic/magic_music_rise.js';
import magic_music_field from './magic/magic_music_field.js';
import magic_music_aura from './magic/magic_music_aura.js';
import magic_music_beam from './magic/magic_music_beam.js';
import magic_dream_cast from './magic/magic_dream_cast.js';
import magic_dream_shot from './magic/magic_dream_shot.js';
import magic_dream_burst_tap from './magic/magic_dream_burst_tap.js';
import magic_dream_burst_hit from './magic/magic_dream_burst_hit.js';
import magic_dream_burst_big from './magic/magic_dream_burst_big.js';
import magic_dream_ring from './magic/magic_dream_ring.js';
import magic_dream_rise from './magic/magic_dream_rise.js';
import magic_dream_field from './magic/magic_dream_field.js';
import magic_dream_aura from './magic/magic_dream_aura.js';
import magic_dream_beam from './magic/magic_dream_beam.js';
import magic_time_cast from './magic/magic_time_cast.js';
import magic_time_shot from './magic/magic_time_shot.js';
import magic_time_burst_tap from './magic/magic_time_burst_tap.js';
import magic_time_burst_hit from './magic/magic_time_burst_hit.js';
import magic_time_burst_big from './magic/magic_time_burst_big.js';
import magic_time_ring from './magic/magic_time_ring.js';
import magic_time_rise from './magic/magic_time_rise.js';
import magic_time_field from './magic/magic_time_field.js';
import magic_time_aura from './magic/magic_time_aura.js';
import magic_time_beam from './magic/magic_time_beam.js';
import magic_metal_cast from './magic/magic_metal_cast.js';
import magic_metal_shot from './magic/magic_metal_shot.js';
import magic_metal_burst_tap from './magic/magic_metal_burst_tap.js';
import magic_metal_burst_hit from './magic/magic_metal_burst_hit.js';
import magic_metal_burst_big from './magic/magic_metal_burst_big.js';
import magic_metal_ring from './magic/magic_metal_ring.js';
import magic_metal_rise from './magic/magic_metal_rise.js';
import magic_metal_field from './magic/magic_metal_field.js';
import magic_metal_aura from './magic/magic_metal_aura.js';
import magic_metal_beam from './magic/magic_metal_beam.js';
import magic_poison_cast from './magic/magic_poison_cast.js';
import magic_poison_shot from './magic/magic_poison_shot.js';
import magic_poison_burst_tap from './magic/magic_poison_burst_tap.js';
import magic_poison_burst_hit from './magic/magic_poison_burst_hit.js';
import magic_poison_burst_big from './magic/magic_poison_burst_big.js';
import magic_poison_ring from './magic/magic_poison_ring.js';
import magic_poison_rise from './magic/magic_poison_rise.js';
import magic_poison_field from './magic/magic_poison_field.js';
import magic_poison_aura from './magic/magic_poison_aura.js';
import magic_poison_beam from './magic/magic_poison_beam.js';
import status_heal_tap from './status/status_heal_tap.js';
import status_heal_hit from './status/status_heal_hit.js';
import status_heal_big from './status/status_heal_big.js';
import status_regen from './status/status_regen.js';
import status_group_heal from './status/status_group_heal.js';
import status_shield_on from './status/status_shield_on.js';
import status_shield_loop from './status/status_shield_loop.js';
import status_shield_break from './status/status_shield_break.js';
import status_power_on from './status/status_power_on.js';
import status_power_loop from './status/status_power_loop.js';
import status_speed_on from './status/status_speed_on.js';
import status_speed_loop from './status/status_speed_loop.js';
import status_defence_on from './status/status_defence_on.js';
import status_defence_loop from './status/status_defence_loop.js';
import status_slow_on from './status/status_slow_on.js';
import status_slow_loop from './status/status_slow_loop.js';
import status_weaken_on from './status/status_weaken_on.js';
import status_weaken_loop from './status/status_weaken_loop.js';
import status_burn_on from './status/status_burn_on.js';
import status_burn_loop from './status/status_burn_loop.js';
import status_freeze_on from './status/status_freeze_on.js';
import status_freeze_loop from './status/status_freeze_loop.js';
import status_wet_on from './status/status_wet_on.js';
import status_wet_loop from './status/status_wet_loop.js';
import status_poisoned_on from './status/status_poisoned_on.js';
import status_poisoned_loop from './status/status_poisoned_loop.js';
import status_stunned_on from './status/status_stunned_on.js';
import status_stunned_loop from './status/status_stunned_loop.js';
import status_sleep_on from './status/status_sleep_on.js';
import status_sleep_loop from './status/status_sleep_loop.js';
import status_confused_on from './status/status_confused_on.js';
import status_confused_loop from './status/status_confused_loop.js';
import status_charmed_on from './status/status_charmed_on.js';
import status_charmed_loop from './status/status_charmed_loop.js';
import status_silenced_on from './status/status_silenced_on.js';
import status_silenced_loop from './status/status_silenced_loop.js';
import status_cursed_on from './status/status_cursed_on.js';
import status_cursed_loop from './status/status_cursed_loop.js';
import status_cleanse_hit from './status/status_cleanse_hit.js';
import status_cleanse_big from './status/status_cleanse_big.js';
import pickup_coins_single from './feedback/pickup_coins_single.js';
import pickup_coins_few from './feedback/pickup_coins_few.js';
import pickup_coins_shower from './feedback/pickup_coins_shower.js';
import pickup_item_pickup from './feedback/pickup_item_pickup.js';
import pickup_item_drop from './feedback/pickup_item_drop.js';
import pickup_rare_item from './feedback/pickup_rare_item.js';
import pickup_legendary_item from './feedback/pickup_legendary_item.js';
import feedback_level_up_big from './feedback/feedback_level_up_big.js';
import feedback_level_up_small from './feedback/feedback_level_up_small.js';
import feedback_skill_learned from './feedback/feedback_skill_learned.js';
import feedback_quest_accepted from './feedback/feedback_quest_accepted.js';
import feedback_quest_complete from './feedback/feedback_quest_complete.js';
import feedback_achievement_big from './feedback/feedback_achievement_big.js';
import feedback_achievement_small from './feedback/feedback_achievement_small.js';
import feedback_teleport_out from './feedback/feedback_teleport_out.js';
import feedback_teleport_in from './feedback/feedback_teleport_in.js';
import feedback_portal_open from './feedback/feedback_portal_open.js';
import feedback_portal_idle from './feedback/feedback_portal_idle.js';
import feedback_portal_close from './feedback/feedback_portal_close.js';
import feedback_summon_circle from './feedback/feedback_summon_circle.js';
import feedback_summon_pop from './feedback/feedback_summon_pop.js';
import feedback_respawn from './feedback/feedback_respawn.js';
import feedback_save_point_idle from './feedback/feedback_save_point_idle.js';
import feedback_save_point_activate from './feedback/feedback_save_point_activate.js';
import pickup_gather_plant from './feedback/pickup_gather_plant.js';
import pickup_gather_ore from './feedback/pickup_gather_ore.js';
import pickup_gather_wood from './feedback/pickup_gather_wood.js';
import pickup_gather_spot from './feedback/pickup_gather_spot.js';
import feedback_fishing_plop from './feedback/feedback_fishing_plop.js';
import feedback_fishing_bite from './feedback/feedback_fishing_bite.js';
import feedback_fishing_catch from './feedback/feedback_fishing_catch.js';
import ambient_rain_light from './ambient/ambient_rain_light.js';
import ambient_rain_heavy from './ambient/ambient_rain_heavy.js';
import ambient_rain_storm from './ambient/ambient_rain_storm.js';
import ambient_snow_light from './ambient/ambient_snow_light.js';
import ambient_snow_heavy from './ambient/ambient_snow_heavy.js';
import ambient_sleet from './ambient/ambient_sleet.js';
import ambient_hail from './ambient/ambient_hail.js';
import ambient_wind_breeze from './ambient/ambient_wind_breeze.js';
import ambient_wind_gale from './ambient/ambient_wind_gale.js';
import ambient_fog from './ambient/ambient_fog.js';
import ambient_mist from './ambient/ambient_mist.js';
import ambient_petals_cherry from './ambient/ambient_petals_cherry.js';
import ambient_petals_rose from './ambient/ambient_petals_rose.js';
import ambient_leaves_autumn from './ambient/ambient_leaves_autumn.js';
import ambient_leaves_green from './ambient/ambient_leaves_green.js';
import ambient_seeds from './ambient/ambient_seeds.js';
import ambient_fireflies from './ambient/ambient_fireflies.js';
import ambient_spores from './ambient/ambient_spores.js';
import ambient_embers from './ambient/ambient_embers.js';
import ambient_ash from './ambient/ambient_ash.js';
import ambient_bubbles from './ambient/ambient_bubbles.js';
import ambient_sunbeams from './ambient/ambient_sunbeams.js';
import ambient_sand from './ambient/ambient_sand.js';
import ambient_steam from './ambient/ambient_steam.js';
import ambient_smoke from './ambient/ambient_smoke.js';
import ambient_sparkles from './ambient/ambient_sparkles.js';
import ambient_stardust from './ambient/ambient_stardust.js';
import ambient_aurora from './ambient/ambient_aurora.js';
import ambient_spray from './ambient/ambient_spray.js';
import ambient_ripples from './ambient/ambient_ripples.js';
import ambient_falling_stars from './ambient/ambient_falling_stars.js';

export const GROUPS = {
  combat: { name: 'Combat', ids: ['combat_sword_sweep', 'combat_sword_overhead', 'combat_sword_rising', 'combat_sword_finisher', 'combat_dagger_flick', 'combat_dagger_cross', 'combat_dagger_flurry', 'combat_spear_thrust', 'combat_spear_sweep', 'combat_spear_charge', 'combat_axe_chop', 'combat_axe_cleave', 'combat_axe_spin', 'combat_hammer_smash', 'combat_hammer_swing', 'combat_hammer_quake', 'combat_staff_bonk', 'combat_staff_twirl', 'combat_staff_poke', 'combat_bow_release', 'combat_bow_charged', 'combat_bow_volley', 'combat_gun_pop', 'combat_gun_tracer', 'combat_gun_scatter', 'combat_fist_jab', 'combat_fist_straight', 'combat_fist_uppercut', 'combat_fist_smash', 'combat_claw_swipe', 'combat_claw_double', 'combat_claw_pounce', 'combat_bite_chomp', 'combat_bite_big', 'combat_bite_nibble', 'combat_sword_trail', 'combat_dagger_trail', 'combat_spear_trail', 'combat_axe_trail', 'combat_hammer_trail', 'combat_staff_trail', 'combat_arrow_flight', 'combat_arrow_hit', 'combat_knife_flight', 'combat_knife_hit', 'combat_pellet_flight', 'combat_pellet_hit', 'combat_rock_flight', 'combat_rock_hit', 'combat_orb_flight', 'combat_orb_hit', 'combat_star_flight', 'combat_star_hit', 'combat_hit_spark_tap', 'combat_hit_spark_hit', 'combat_hit_spark_big', 'combat_hit_pop_tap', 'combat_hit_pop_hit', 'combat_hit_pop_big', 'combat_hit_bonk_tap', 'combat_hit_bonk_hit', 'combat_hit_bonk_big', 'combat_crit_hit', 'combat_crit_big', 'combat_crit_super', 'combat_block_parry', 'combat_block_shield', 'combat_block_perfect', 'combat_miss_whiff', 'combat_miss_dodge', 'combat_knockback_tap', 'combat_knockback_hit', 'combat_knockback_big', 'combat_landing_tap', 'combat_landing_hit', 'combat_landing_big', 'combat_dash_dash', 'combat_dash_air', 'combat_dash_double'] },
  magic: { name: 'Magic by element', ids: ['magic_fire_cast', 'magic_fire_shot', 'magic_fire_burst_tap', 'magic_fire_burst_hit', 'magic_fire_burst_big', 'magic_fire_ring', 'magic_fire_rise', 'magic_fire_field', 'magic_fire_aura', 'magic_fire_beam', 'magic_ice_cast', 'magic_ice_shot', 'magic_ice_burst_tap', 'magic_ice_burst_hit', 'magic_ice_burst_big', 'magic_ice_ring', 'magic_ice_rise', 'magic_ice_field', 'magic_ice_aura', 'magic_ice_beam', 'magic_water_cast', 'magic_water_shot', 'magic_water_burst_tap', 'magic_water_burst_hit', 'magic_water_burst_big', 'magic_water_ring', 'magic_water_rise', 'magic_water_field', 'magic_water_aura', 'magic_water_beam', 'magic_wind_cast', 'magic_wind_shot', 'magic_wind_burst_tap', 'magic_wind_burst_hit', 'magic_wind_burst_big', 'magic_wind_ring', 'magic_wind_rise', 'magic_wind_field', 'magic_wind_aura', 'magic_wind_beam', 'magic_earth_cast', 'magic_earth_shot', 'magic_earth_burst_tap', 'magic_earth_burst_hit', 'magic_earth_burst_big', 'magic_earth_ring', 'magic_earth_rise', 'magic_earth_field', 'magic_earth_aura', 'magic_earth_beam', 'magic_thunder_cast', 'magic_thunder_shot', 'magic_thunder_burst_tap', 'magic_thunder_burst_hit', 'magic_thunder_burst_big', 'magic_thunder_ring', 'magic_thunder_rise', 'magic_thunder_field', 'magic_thunder_aura', 'magic_thunder_beam', 'magic_nature_cast', 'magic_nature_shot', 'magic_nature_burst_tap', 'magic_nature_burst_hit', 'magic_nature_burst_big', 'magic_nature_ring', 'magic_nature_rise', 'magic_nature_field', 'magic_nature_aura', 'magic_nature_beam', 'magic_holy_cast', 'magic_holy_shot', 'magic_holy_burst_tap', 'magic_holy_burst_hit', 'magic_holy_burst_big', 'magic_holy_ring', 'magic_holy_rise', 'magic_holy_field', 'magic_holy_aura', 'magic_holy_beam', 'magic_shadow_cast', 'magic_shadow_shot', 'magic_shadow_burst_tap', 'magic_shadow_burst_hit', 'magic_shadow_burst_big', 'magic_shadow_ring', 'magic_shadow_rise', 'magic_shadow_field', 'magic_shadow_aura', 'magic_shadow_beam', 'magic_stars_cast', 'magic_stars_shot', 'magic_stars_burst_tap', 'magic_stars_burst_hit', 'magic_stars_burst_big', 'magic_stars_ring', 'magic_stars_rise', 'magic_stars_field', 'magic_stars_aura', 'magic_stars_beam', 'magic_candy_cast', 'magic_candy_shot', 'magic_candy_burst_tap', 'magic_candy_burst_hit', 'magic_candy_burst_big', 'magic_candy_ring', 'magic_candy_rise', 'magic_candy_field', 'magic_candy_aura', 'magic_candy_beam', 'magic_music_cast', 'magic_music_shot', 'magic_music_burst_tap', 'magic_music_burst_hit', 'magic_music_burst_big', 'magic_music_ring', 'magic_music_rise', 'magic_music_field', 'magic_music_aura', 'magic_music_beam', 'magic_dream_cast', 'magic_dream_shot', 'magic_dream_burst_tap', 'magic_dream_burst_hit', 'magic_dream_burst_big', 'magic_dream_ring', 'magic_dream_rise', 'magic_dream_field', 'magic_dream_aura', 'magic_dream_beam', 'magic_time_cast', 'magic_time_shot', 'magic_time_burst_tap', 'magic_time_burst_hit', 'magic_time_burst_big', 'magic_time_ring', 'magic_time_rise', 'magic_time_field', 'magic_time_aura', 'magic_time_beam', 'magic_metal_cast', 'magic_metal_shot', 'magic_metal_burst_tap', 'magic_metal_burst_hit', 'magic_metal_burst_big', 'magic_metal_ring', 'magic_metal_rise', 'magic_metal_field', 'magic_metal_aura', 'magic_metal_beam', 'magic_poison_cast', 'magic_poison_shot', 'magic_poison_burst_tap', 'magic_poison_burst_hit', 'magic_poison_burst_big', 'magic_poison_ring', 'magic_poison_rise', 'magic_poison_field', 'magic_poison_aura', 'magic_poison_beam'] },
  status: { name: 'Status and buffs', ids: ['status_heal_tap', 'status_heal_hit', 'status_heal_big', 'status_regen', 'status_group_heal', 'status_shield_on', 'status_shield_loop', 'status_shield_break', 'status_power_on', 'status_power_loop', 'status_speed_on', 'status_speed_loop', 'status_defence_on', 'status_defence_loop', 'status_slow_on', 'status_slow_loop', 'status_weaken_on', 'status_weaken_loop', 'status_burn_on', 'status_burn_loop', 'status_freeze_on', 'status_freeze_loop', 'status_wet_on', 'status_wet_loop', 'status_poisoned_on', 'status_poisoned_loop', 'status_stunned_on', 'status_stunned_loop', 'status_sleep_on', 'status_sleep_loop', 'status_confused_on', 'status_confused_loop', 'status_charmed_on', 'status_charmed_loop', 'status_silenced_on', 'status_silenced_loop', 'status_cursed_on', 'status_cursed_loop', 'status_cleanse_hit', 'status_cleanse_big'] },
  feedback: { name: 'Feedback and pickups', ids: ['pickup_coins_single', 'pickup_coins_few', 'pickup_coins_shower', 'pickup_item_pickup', 'pickup_item_drop', 'pickup_rare_item', 'pickup_legendary_item', 'feedback_level_up_big', 'feedback_level_up_small', 'feedback_skill_learned', 'feedback_quest_accepted', 'feedback_quest_complete', 'feedback_achievement_big', 'feedback_achievement_small', 'feedback_teleport_out', 'feedback_teleport_in', 'feedback_portal_open', 'feedback_portal_idle', 'feedback_portal_close', 'feedback_summon_circle', 'feedback_summon_pop', 'feedback_respawn', 'feedback_save_point_idle', 'feedback_save_point_activate', 'pickup_gather_plant', 'pickup_gather_ore', 'pickup_gather_wood', 'pickup_gather_spot', 'feedback_fishing_plop', 'feedback_fishing_bite', 'feedback_fishing_catch'] },
  ambient: { name: 'Ambient and weather', ids: ['ambient_rain_light', 'ambient_rain_heavy', 'ambient_rain_storm', 'ambient_snow_light', 'ambient_snow_heavy', 'ambient_sleet', 'ambient_hail', 'ambient_wind_breeze', 'ambient_wind_gale', 'ambient_fog', 'ambient_mist', 'ambient_petals_cherry', 'ambient_petals_rose', 'ambient_leaves_autumn', 'ambient_leaves_green', 'ambient_seeds', 'ambient_fireflies', 'ambient_spores', 'ambient_embers', 'ambient_ash', 'ambient_bubbles', 'ambient_sunbeams', 'ambient_sand', 'ambient_steam', 'ambient_smoke', 'ambient_sparkles', 'ambient_stardust', 'ambient_aurora', 'ambient_spray', 'ambient_ripples', 'ambient_falling_stars'] },
};
export const EFFECTS = {
  combat_sword_sweep,
  combat_sword_overhead,
  combat_sword_rising,
  combat_sword_finisher,
  combat_dagger_flick,
  combat_dagger_cross,
  combat_dagger_flurry,
  combat_spear_thrust,
  combat_spear_sweep,
  combat_spear_charge,
  combat_axe_chop,
  combat_axe_cleave,
  combat_axe_spin,
  combat_hammer_smash,
  combat_hammer_swing,
  combat_hammer_quake,
  combat_staff_bonk,
  combat_staff_twirl,
  combat_staff_poke,
  combat_bow_release,
  combat_bow_charged,
  combat_bow_volley,
  combat_gun_pop,
  combat_gun_tracer,
  combat_gun_scatter,
  combat_fist_jab,
  combat_fist_straight,
  combat_fist_uppercut,
  combat_fist_smash,
  combat_claw_swipe,
  combat_claw_double,
  combat_claw_pounce,
  combat_bite_chomp,
  combat_bite_big,
  combat_bite_nibble,
  combat_sword_trail,
  combat_dagger_trail,
  combat_spear_trail,
  combat_axe_trail,
  combat_hammer_trail,
  combat_staff_trail,
  combat_arrow_flight,
  combat_arrow_hit,
  combat_knife_flight,
  combat_knife_hit,
  combat_pellet_flight,
  combat_pellet_hit,
  combat_rock_flight,
  combat_rock_hit,
  combat_orb_flight,
  combat_orb_hit,
  combat_star_flight,
  combat_star_hit,
  combat_hit_spark_tap,
  combat_hit_spark_hit,
  combat_hit_spark_big,
  combat_hit_pop_tap,
  combat_hit_pop_hit,
  combat_hit_pop_big,
  combat_hit_bonk_tap,
  combat_hit_bonk_hit,
  combat_hit_bonk_big,
  combat_crit_hit,
  combat_crit_big,
  combat_crit_super,
  combat_block_parry,
  combat_block_shield,
  combat_block_perfect,
  combat_miss_whiff,
  combat_miss_dodge,
  combat_knockback_tap,
  combat_knockback_hit,
  combat_knockback_big,
  combat_landing_tap,
  combat_landing_hit,
  combat_landing_big,
  combat_dash_dash,
  combat_dash_air,
  combat_dash_double,
  magic_fire_cast,
  magic_fire_shot,
  magic_fire_burst_tap,
  magic_fire_burst_hit,
  magic_fire_burst_big,
  magic_fire_ring,
  magic_fire_rise,
  magic_fire_field,
  magic_fire_aura,
  magic_fire_beam,
  magic_ice_cast,
  magic_ice_shot,
  magic_ice_burst_tap,
  magic_ice_burst_hit,
  magic_ice_burst_big,
  magic_ice_ring,
  magic_ice_rise,
  magic_ice_field,
  magic_ice_aura,
  magic_ice_beam,
  magic_water_cast,
  magic_water_shot,
  magic_water_burst_tap,
  magic_water_burst_hit,
  magic_water_burst_big,
  magic_water_ring,
  magic_water_rise,
  magic_water_field,
  magic_water_aura,
  magic_water_beam,
  magic_wind_cast,
  magic_wind_shot,
  magic_wind_burst_tap,
  magic_wind_burst_hit,
  magic_wind_burst_big,
  magic_wind_ring,
  magic_wind_rise,
  magic_wind_field,
  magic_wind_aura,
  magic_wind_beam,
  magic_earth_cast,
  magic_earth_shot,
  magic_earth_burst_tap,
  magic_earth_burst_hit,
  magic_earth_burst_big,
  magic_earth_ring,
  magic_earth_rise,
  magic_earth_field,
  magic_earth_aura,
  magic_earth_beam,
  magic_thunder_cast,
  magic_thunder_shot,
  magic_thunder_burst_tap,
  magic_thunder_burst_hit,
  magic_thunder_burst_big,
  magic_thunder_ring,
  magic_thunder_rise,
  magic_thunder_field,
  magic_thunder_aura,
  magic_thunder_beam,
  magic_nature_cast,
  magic_nature_shot,
  magic_nature_burst_tap,
  magic_nature_burst_hit,
  magic_nature_burst_big,
  magic_nature_ring,
  magic_nature_rise,
  magic_nature_field,
  magic_nature_aura,
  magic_nature_beam,
  magic_holy_cast,
  magic_holy_shot,
  magic_holy_burst_tap,
  magic_holy_burst_hit,
  magic_holy_burst_big,
  magic_holy_ring,
  magic_holy_rise,
  magic_holy_field,
  magic_holy_aura,
  magic_holy_beam,
  magic_shadow_cast,
  magic_shadow_shot,
  magic_shadow_burst_tap,
  magic_shadow_burst_hit,
  magic_shadow_burst_big,
  magic_shadow_ring,
  magic_shadow_rise,
  magic_shadow_field,
  magic_shadow_aura,
  magic_shadow_beam,
  magic_stars_cast,
  magic_stars_shot,
  magic_stars_burst_tap,
  magic_stars_burst_hit,
  magic_stars_burst_big,
  magic_stars_ring,
  magic_stars_rise,
  magic_stars_field,
  magic_stars_aura,
  magic_stars_beam,
  magic_candy_cast,
  magic_candy_shot,
  magic_candy_burst_tap,
  magic_candy_burst_hit,
  magic_candy_burst_big,
  magic_candy_ring,
  magic_candy_rise,
  magic_candy_field,
  magic_candy_aura,
  magic_candy_beam,
  magic_music_cast,
  magic_music_shot,
  magic_music_burst_tap,
  magic_music_burst_hit,
  magic_music_burst_big,
  magic_music_ring,
  magic_music_rise,
  magic_music_field,
  magic_music_aura,
  magic_music_beam,
  magic_dream_cast,
  magic_dream_shot,
  magic_dream_burst_tap,
  magic_dream_burst_hit,
  magic_dream_burst_big,
  magic_dream_ring,
  magic_dream_rise,
  magic_dream_field,
  magic_dream_aura,
  magic_dream_beam,
  magic_time_cast,
  magic_time_shot,
  magic_time_burst_tap,
  magic_time_burst_hit,
  magic_time_burst_big,
  magic_time_ring,
  magic_time_rise,
  magic_time_field,
  magic_time_aura,
  magic_time_beam,
  magic_metal_cast,
  magic_metal_shot,
  magic_metal_burst_tap,
  magic_metal_burst_hit,
  magic_metal_burst_big,
  magic_metal_ring,
  magic_metal_rise,
  magic_metal_field,
  magic_metal_aura,
  magic_metal_beam,
  magic_poison_cast,
  magic_poison_shot,
  magic_poison_burst_tap,
  magic_poison_burst_hit,
  magic_poison_burst_big,
  magic_poison_ring,
  magic_poison_rise,
  magic_poison_field,
  magic_poison_aura,
  magic_poison_beam,
  status_heal_tap,
  status_heal_hit,
  status_heal_big,
  status_regen,
  status_group_heal,
  status_shield_on,
  status_shield_loop,
  status_shield_break,
  status_power_on,
  status_power_loop,
  status_speed_on,
  status_speed_loop,
  status_defence_on,
  status_defence_loop,
  status_slow_on,
  status_slow_loop,
  status_weaken_on,
  status_weaken_loop,
  status_burn_on,
  status_burn_loop,
  status_freeze_on,
  status_freeze_loop,
  status_wet_on,
  status_wet_loop,
  status_poisoned_on,
  status_poisoned_loop,
  status_stunned_on,
  status_stunned_loop,
  status_sleep_on,
  status_sleep_loop,
  status_confused_on,
  status_confused_loop,
  status_charmed_on,
  status_charmed_loop,
  status_silenced_on,
  status_silenced_loop,
  status_cursed_on,
  status_cursed_loop,
  status_cleanse_hit,
  status_cleanse_big,
  pickup_coins_single,
  pickup_coins_few,
  pickup_coins_shower,
  pickup_item_pickup,
  pickup_item_drop,
  pickup_rare_item,
  pickup_legendary_item,
  feedback_level_up_big,
  feedback_level_up_small,
  feedback_skill_learned,
  feedback_quest_accepted,
  feedback_quest_complete,
  feedback_achievement_big,
  feedback_achievement_small,
  feedback_teleport_out,
  feedback_teleport_in,
  feedback_portal_open,
  feedback_portal_idle,
  feedback_portal_close,
  feedback_summon_circle,
  feedback_summon_pop,
  feedback_respawn,
  feedback_save_point_idle,
  feedback_save_point_activate,
  pickup_gather_plant,
  pickup_gather_ore,
  pickup_gather_wood,
  pickup_gather_spot,
  feedback_fishing_plop,
  feedback_fishing_bite,
  feedback_fishing_catch,
  ambient_rain_light,
  ambient_rain_heavy,
  ambient_rain_storm,
  ambient_snow_light,
  ambient_snow_heavy,
  ambient_sleet,
  ambient_hail,
  ambient_wind_breeze,
  ambient_wind_gale,
  ambient_fog,
  ambient_mist,
  ambient_petals_cherry,
  ambient_petals_rose,
  ambient_leaves_autumn,
  ambient_leaves_green,
  ambient_seeds,
  ambient_fireflies,
  ambient_spores,
  ambient_embers,
  ambient_ash,
  ambient_bubbles,
  ambient_sunbeams,
  ambient_sand,
  ambient_steam,
  ambient_smoke,
  ambient_sparkles,
  ambient_stardust,
  ambient_aurora,
  ambient_spray,
  ambient_ripples,
  ambient_falling_stars,
};
export default { id: '_effects', name: 'Shared effects', groups: GROUPS, items: { props: [], backgrounds: [], fx: Object.values(EFFECTS) } };
