# P6: sound coverage (computed by `tools/audit/p6_sound.py` from code; nothing was listened to)

## 1. Sounds

56 defined in `04_audio.js`; 56 of them played somewhere.

Defined, never played: none.

Played, not defined (silent): none.

| sound | play sites |
|---|---|
| ui | 42: 03_input.js:135, 03_input.js:137, 03_input.js:138, 03_input.js:139 ... |
| windup | 22: 10b_variants.js:479, 10b_variants.js:616, 11_enemies.js:102, 11_enemies.js:226 ... |
| bruteWindup | 15: 11_enemies.js:268, 11_enemies.js:443, 11b_boss_warden.js:300, 11b_boss_warden.js:304 ... |
| block | 15: 07b_meta.js:130, 07b_meta.js:139, 07e_week.js:58, 09d_augments.js:257 ... |
| bossGrowl | 14: 11b_boss_warden.js:301, 11b_boss_warden.js:302, 11b_boss_warden.js:303, 11b_boss_warden.js:306 ... |
| slam | 13: 11_enemies.js:283, 11_enemies.js:454, 11b_boss_warden.js:73, 11e_enemies_court.js:177 ... |
| swing | 9: 10_player.js:430, 10_player.js:446, 10b_variants.js:98, 11c_enemies_roots.js:67 ... |
| boom | 8: 09c_combos.js:82, 12_projectiles.js:86, 16f_boss_kiln.js:140, 16f_boss_kiln.js:249 ... |
| pounce | 8: 11_enemies.js:348, 11c_enemies_roots.js:127, 11e_enemies_court.js:116, 11e_enemies_court.js:186 ... |
| hazard | 7: 11_enemies.js:199, 11c_enemies_roots.js:24, 11f_affixes.js:88, 12_projectiles.js:79 ... |
| lob | 6: 11_enemies.js:237, 11f_affixes.js:67, 11g_echo.js:43, 16f_boss_kiln.js:291 ... |
| buy | 5: 07b_meta.js:134, 07b_meta.js:197, 10b_variants.js:55, 10c_talents.js:311 ... |
| bossRoar | 5: 11b_boss_warden.js:339, 11b_boss_warden.js:354, 16j_boss_thornmother.js:81, 16j_boss_thornmother.js:88 ... |
| summon | 4: 11_enemies.js:392, 11b_boss_warden.js:305, 16f_boss_kiln.js:147, 16j_boss_thornmother.js:435 |
| swingHeavy | 4: 10_player.js:430, 10b_variants.js:502, 10b_variants.js:514, 10c_talents.js:270 |
| dash | 3: 10_player.js:125, 10b_variants.js:366, 16r_boss_king.js:98 |
| nova | 3: 09b_boons.js:383, 09c_combos.js:94, 10_player.js:163 |
| bowFan | 3: 10_player.js:212, 10b_variants.js:224, 10b_variants.js:807 |
| revive | 3: 09_combat.js:301, 09b_boons.js:276, 09d_augments.js:269 |
| guardBreak | 3: 11_enemies.js:309, 11e_enemies_court.js:43, 16r_boss_king.js:293 |
| shoot | 3: 11e_enemies_court.js:316, 12_projectiles.js:34, 16r_boss_king.js:233 |
| beam | 2: 16f_boss_kiln.js:209, 16f_boss_kiln.js:224 |
| wallHit | 2: 11b_boss_warden.js:191, 16f_boss_kiln.js:313 |
| boonOpen | 2: 09b_boons.js:275, 13b_forge.js:102 |
| recharge | 2: 09c_combos.js:109, 10_player.js:28 |
| bowReady | 2: 10_player.js:182, 10_player.js:314 |
| bowShot | 2: 10_player.js:205, 10b_variants.js:204 |
| runeCast | 2: 10_player.js:336, 10b_variants.js:307 |
| special | 2: 10_player.js:367, 10_player.js:469 |
| boon | 2: 09b_boons.js:340, 09b_boons.js:355 |
| clear | 2: 13_chambers.js:163, 13_chambers.js:220 |
| pickup | 2: 13_chambers.js:182, 13_chambers.js:208 |
| spawn | 2: 13_chambers.js:328, 13_chambers.js:337 |
| burst | 2: 11b_boss_warden.js:109, 11g_echo.js:57 |
| clang | 2: 09c_combos.js:73, 11_enemies.js:319 |
| hexCast | 2: 11_enemies.js:411, 11c_enemies_roots.js:18 |
| hit | 2: 09_combat.js:55, 10b_variants.js:694 |
| hurt | 2: 07d_pact.js:159, 09_combat.js:281 |
| chain | 2: 09_combat.js:141, 09d_augments.js:344 |
| kill | 2: 09_combat.js:190, 09_combat.js:203 |
| bowCharged | 1: 10_player.js:205 |
| staffBolt | 1: 10_player.js:305 |
| runeBlast | 1: 10_player.js:367 |
| door | 1: 13_chambers.js:132 |
| doorsOpen | 1: 13_chambers.js:172 |
| ember | 1: 13_chambers.js:207 |
| hammer | 1: 11b_boss_warden.js:55 |
| charge | 1: 11b_boss_warden.js:83 |
| leap | 1: 11b_boss_warden.js:154 |
| land | 1: 11b_boss_warden.js:172 |
| aim | 1: 11_enemies.js:161 |
| flare | 1: 09d_augments.js:186 |
| crit | 1: 09_combat.js:55 |
| victory | 1: 09_combat.js:232 |
| heal | 1: 09_combat.js:247 |
| death | 1: 09_combat.js:310 |

## 2. Foe and boss wind-ups: a sound when the wind-up starts?

| module | state | line | sound on the line or the next two |
|---|---|---|---|
| 11_enemies.js | windup | 101 | 'windup' |
| 11_enemies.js | aim | 160 | 'aim' |
| 11_enemies.js | cast | 226 | 'windup' |
| 11_enemies.js | crouch | 341 | **none** |
| 11b_boss_warden.js | sweep_w | 61 | 'bruteWindup' |
| 11b_boss_warden.js | stomp_w | 301 | 'bossGrowl', 'bossGrowl', 'bossGrowl' |
| 11b_boss_warden.js | charge_w | 302 | 'bossGrowl', 'bossGrowl', 'bruteWindup' |
| 11b_boss_warden.js | burst_w | 303 | 'bossGrowl', 'bruteWindup', 'summon' |
| 11b_boss_warden.js | slams_w | 304 | 'bruteWindup', 'summon', 'bossGrowl' |
| 11c_enemies_roots.js | swell | 18 | 'hexCast' |
| 11c_enemies_roots.js | bite_w | 55 | 'windup', 'windup' |
| 11c_enemies_roots.js | aim | 57 | 'windup' |
| 11c_enemies_roots.js | reveal | 119 | 'windup' |
| 11e_enemies_court.js | riposte_w | 56 | **none** |
| 11e_enemies_court.js | cut_w | 80 | 'windup' |
| 11e_enemies_court.js | flare_w | 159 | 'bruteWindup' |
| 11e_enemies_court.js | lunge_w | 163 | 'windup' |
| 11e_enemies_court.js | sweep_w | 221 | 'windup', 'windup' |
| 11e_enemies_court.js | aim | 222 | 'windup' |
| 16f_boss_kiln.js | overheat_w | 113 | 'bossGrowl' |
| 16f_boss_kiln.js | exhaust_w | 176 | 'bruteWindup' |
| 16f_boss_kiln.js | beams_w | 195 | 'bossGrowl' |
| 16f_boss_kiln.js | breath_w | 199 | 'bossGrowl' |
| 16f_boss_kiln.js | slam_w | 203 | 'bruteWindup', 'bossGrowl', 'bruteWindup' |
| 16f_boss_kiln.js | rain_w | 204 | 'bossGrowl', 'bruteWindup' |
| 16f_boss_kiln.js | vent_w | 205 | 'bruteWindup' |
| 16j_boss_thornmother.js | pods_w | 147 | 'bossGrowl' |
| 16j_boss_thornmother.js | roots_w | 158 | 'bruteWindup', 'bruteWindup', 'bossGrowl' |
| 16j_boss_thornmother.js | ring_w | 159 | 'bruteWindup', 'bossGrowl', 'bruteWindup' |
| 16j_boss_thornmother.js | seeds_w | 160 | 'bossGrowl', 'bruteWindup' |
| 16j_boss_thornmother.js | lash_w | 161 | 'bruteWindup' |
| 16r_boss_king.js | combo_w | 97 | 'windup', 'dash', 'windup' |
| 16r_boss_king.js | lunge_w | 99 | 'windup', 'bruteWindup', 'bossGrowl' |
| 16r_boss_king.js | sunwave_w | 100 | 'bruteWindup', 'bossGrowl', 'windup' |
| 16r_boss_king.js | pillars_w | 101 | 'bossGrowl', 'windup', 'pounce' |
| 16r_boss_king.js | crescent_w | 102 | 'windup', 'pounce' |
| 16r_boss_king.js | spin_w | 165 | 'windup' |
| 16r_boss_king.js | rend_w | 250 | 'windup' |
| 16r_boss_king.js | riposte_w | 302 | **none** |

36 of 39 wind-up states (first setting site per module and state) start with a sound. Per module: 11_enemies.js 3/4, 11b_boss_warden.js 5/5, 11c_enemies_roots.js 4/4, 11e_enemies_court.js 5/6, 16f_boss_kiln.js 7/7, 16j_boss_thornmother.js 5/5, 16r_boss_king.js 7/8.

Caveat: a sound played elsewhere for the same attack (e.g. in a shared helper, or at the strike instead of the wind-up) is not seen by this check; a 'none' row means no sound within two lines of the state change, not proof of silence.

# complete
