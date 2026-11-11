# P2: reaction-time table (computed by `tools/audit/p2_attacks.py` from CONFIG; formulas in the script header)

Times in s. ph3 = phase 3 of a boss (wind-ups / `phase3Speed`). Class on the tell: R < 0.35, A 0.35-0.5, G >= 0.5; T = post-lock window under 0.35 s (see header).
Human = hits / in-range telegraphs in 19 human runs (all keys of that attack summed); '-' = not logged as a telegraph.

| group | attack | tell | tell ph3 | window | window ph3 | class (ph3) | area | avoid | human hit / in range | note |
|---|---|---|---|---|---|---|---|---|---|---|
| F1 | Husk lunge | 0.35 | - | 0.51 | - | G | lunge 130 px | dash / step aside | 23 / 429 (5%) |  |
| F1 | Bonecaller shot | 0.50 | - | 1.09 | - | G | bolt, hit r 5 | side-step after lock | 16 / 622 (3%) | 340 px/s at 330 px |
| F1 | Brute slam | 0.80 | - | 0.80 | - | G | r 90 round it | walk out / dash | 13 / 267 (5%) |  |
| F1 | Elite slam + ring | 0.80 | - | 0.80 | - | G | r 90 + ring to 360 at 280 px/s | dash through the ring (i-frames 0.18 s vs ring 16 px thick) | 19 / 100 (19%) | the ring keeps coming after the slam: a second, unlocked threat |
| F1 | Swarmer pounce | 0.30 | - | 0.49 | - | A | pounce 150 px, 2 at once | dash / step aside | 22 / 852 (3%) | packs of 5-6, max 2 pouncing |
| F1 | Hexer floor mark | 0.40 | - | 1.40 | - | G | r 60 under you | walk out (0.28 s) | 4 / 285 (1%) |  |
| Warden | stomp (anti-hug) | 0.50 | 0.38 | 0.50 | 0.38 | G (A) | r body + 75 | dash out / away | 7 / 24 (29%) |  |
| Warden | sweep (+ backswing ph 2+) | 0.75 | 0.58 | 0.75 | 0.58 | G (G) | 150 deg, 150 px | step out / dash | 8 / 51 (16%) | backswing chance 0.55 |
| Warden | charge | 0.95 | 0.73 | 0.65 | 0.50 | G (G) | line, 860 px/s | side-step after lock | 0 / 30 (0%) | at 300 px |
| Warden | orb burst | 0.85 | 0.65 | 1.65 | 1.27 | G (G) | 8 orbs, ring gap 0.42 s | walk between orbs | 3 / 36 (8%) | at 200 px |
| Warden | slams (3 in a line) | 0.50 | 0.38 | 1.15 | 0.88 | G (G) | 3 x r 78 | leave the marks | 1 / 43 (2%) |  |
| Warden | leap | 0.50 | 0.38 | 0.85 | 0.65 | G (G) | r 105 | move after tracking stops | - | tracks you for the first 0.6 s of the air time |
| F2 | Thrall lunge | 0.30 | - | 0.44 | - | A | lunge 80 px | dash / step aside | 9 / 126 (7%) |  |
| F2 | Thrall / Stoker death flare | 0.60 | - | 0.60 | - | G | r 62 + pool r 44 | walk out (0.28 s) | - | after your own kill: you caused it |
| F2 | Flarecaster lob | 0.50 | - | 1.45 | - | G | r 58 | walk out (0.27 s) | 1 / 208 (0%) |  |
| F2 | Bulwark bash | 0.60 | - | 0.76 | - | G | bash 70 px | step aside | 0 / 50 (0%) |  |
| Kiln | vent (anti-hug) | 0.60 | 0.50 | 0.60 | 0.50 | G (G) | r 150 | dash out | 6 / 30 (20%) | trigger below 68 px edge distance |
| Kiln | overheat | 0.90 | 0.75 | 0.90 | 0.75 | G (G) | r 165 | dash out | 1 / 13 (8%) |  |
| Kiln | breath (sweeping cone) | 0.85 | 0.71 | 0.85 | 0.71 | G (G) | 110 deg sweep, 360 px | pillar / behind it | 2 / 40 (5%) |  |
| Kiln | exhaust (behind) | 0.65 | 0.54 | 0.65 | 0.54 | G (G) | 130 deg, 215 px | leave its back | 2 / 27 (7%) | after 1.4 s behind it |
| Kiln | beams (spinning) | 1.00 | 0.83 | 1.00 | 0.83 | G (G) | [2, 0, 3] beams, spin 0.55 rad/s | walk with the spin | 4 / 32 (12%) |  |
| Kiln | ember rain | 0.70 | 0.58 | 1.70 | 1.42 | G (G) | [5, 6, 8] x r 50 | leave the marks | 0 / 58 (0%) |  |
| Kiln | slam + fissures | 0.80 | 0.67 | 0.80 | 0.67 | G (G) | r 82 + 3 fissures 430 px after 0.45 s | step out, then off the lines | 3 / 25 (12%) |  |
| Kiln | lava flood | 1.40 | 1.17 | 1.40 | 1.17 | G (G) | 80 deg wedge | leave the wedge | - |  |
| Kiln | meltdown step (ph 3) | 1.50 | - | 1.50 | - | G | walls close in | move inward | - |  |
| F3 | Sporecap cloud | 0.80 | - | 0.80 | - | G | r 85 for 3 s | walk out (0.37 s) | 7 / 84 (8%) |  |
| F3 | Sporecap death cloud | 0.45 | - | 0.45 | - | A | r 60 | walk out (0.28 s) | - | after your own kill |
| F3 | Vinelasher vine | 0.85 | - | 0.45 | - | G | line 270 px, then a pull | side-step after lock (or dash) | 1 / 111 (1%) | vine 1100 px/s |
| F3 | Vinelasher bite | 0.45 | - | 0.45 | - | A | r 62 | step back | 9 / 37 (24%) | close range; often right after a pull |
| F3 | Stalker pounce | 0.55 | - | 0.36 | - | G | pounce 220 px from camouflage | side-step after lock | 5 / 184 (3%) | the stalker is 30% visible before the reveal |
| Thorn | roots (lines) | 0.95 | 0.76 | 0.95 | 0.76 | G (G) | [3, 3, 4] lines 760 px x 26 | between the lines | 5 / 104 (5%) |  |
| Thorn | root reply (cut a root) | 1.15 | - | 1.15 | - | G | 3 lines at you | side-step | - | answers your own cut |
| Thorn | thorn ring (anti-hug) | 0.70 | 0.56 | 0.70 | 0.56 | G (G) | r 150 | dash out | 2 / 20 (10%) |  |
| Thorn | seed lobs | 0.60 | 0.48 | 1.60 | 1.28 | G (G) | 4 x r 46 + clouds | leave the marks | 0 / 23 (0%) |  |
| Thorn | lash | 0.65 | 0.52 | 0.20 | 0.16 | G (G) T | 130 deg, 210 px | leave the wedge before the lock or dash | 4 / 36 (11%) | aim follows you until the lock; window = lock part only |
| Thorn | pod lobs | 0.50 | 0.40 | 1.40 | 1.12 | G (G) | r 40 | leave the marks | 0 / 27 (0%) |  |
| Thorn | pollen wave (ph 3) | 8.00 | - | 8.00 | - | G | wave 560 px/s, 20 px thick | break the petals or dash through | - | 8 s charge, visible |
| F4 | Oathknight cut 1 / cut 2 | 0.50 | - | 0.50 | - | G | 120 deg, reach 78 | step back / dash | 6 / 71 (8%) | cut 2 wind-up 0.32 s follows cut 1 |
| F4 | Oathknight riposte | 0.34 | - | 0.34 | - | R | dash-in 120 px | stop hitting the guard / dash | 1 / 15 (7%) | answers your blow on its guard; turns to you until 0.12 s before (11e:114) |
| F4 | Lancer thrust | 0.85 | - | 0.39 | - | G | lane 340 x 30 | leave the lane after lock | 4 / 76 (5%) |  |
| F4 | Lancer sweep | 0.45 | - | 0.45 | - | A | r 92 | step out | 8 / 31 (26%) | when you are within 85 px |
| F4 | Adept crescent | 0.90 | - | 1.08 | - | G | crescent out 400 px and back | leave the path after lock | 7 / 88 (8%) | hurts on the way back too |
| F4 | Champion cuts (3, overhead last) | 0.48 | - | 0.30 | - | A T | 130 deg, reach 96 + floor line 300 px | back off after cut 1 | 4 / 25 (16%) | window = cut 2 wind-up (chained) |
| F4 | Champion riposte | 0.30 | - | 0.30 | - | R | dash-in 150 px | stop hitting the guard | 1 / 6 (17%) | answers your blow on its guard |
| F4 | Champion lunge | 0.60 | - | 0.39 | - | G | lane 360 px | leave the lane after lock | 0 / 12 (0%) |  |
| F4 | Champion sun flare | 0.85 | - | 0.85 | - | G | r 150 | dash out | 0 / 9 (0%) |  |
| F4 | Court sunshaft | 1.15 | - | 1.15 | - | G | r 82, drifts 34 px/s | walk out | - |  |
| King | combo cut 1 (opener) | 0.50 | 0.42 | 0.50 | 0.42 | G (A) | 140 deg, reach 112 | back off / dash | 26 / 164 (16%) | all cuts share one key in the log |
| King | combo cuts 2-5 (chained) | 0.28 | 0.23 | 0.28 | 0.23 | R (R) | wind-ups [0.3, 0.62, 0.28, 0.55] | leave reach after cut 1 | 26 / 164 (16%) | chained: the opener is the tell for the chain |
| King | riposte | 0.30 | 0.25 | 0.30 | 0.25 | R (R) | dash-in 170 px | stop hitting the guard | 9 / 30 (30%) | answers your blow on its guard (guard held 1.1-1.4 s) |
| King | lunge | 0.70 | 0.58 | 0.37 | 0.31 | G (G) T | lane 440 x 52 | leave the lane after lock | 2 / 55 (4%) |  |
| King | lunge spin (ph 2+) | 0.30 | 0.25 | 0.30 | 0.25 | R (R) | r 120 | stay out of reach after the lunge | 0 / 2 (0%) | follows the lunge |
| King | sunwave (ph 2+) | 0.75 | 0.62 | 1.41 | 1.17 | G (G) | [0, 3, 5] waves | walk between | 1 / 30 (3%) | at 250 px |
| King | pillars (ph 2+) | 0.90 | 0.75 | 2.00 | 1.67 | G (G) | [0, 6, 8] x r 70 | leave the marks | 0 / 32 (0%) |  |
| King | crescents (ph 3) | 0.80 | 0.67 | 0.80 | 0.67 | G (G) | 2 crescents | walk between | 0 / 8 (0%) |  |
| King | rend (ph 3) | 0.80 | 0.67 | 0.80 | 0.67 | G (G) | 3 lanes 360 x 44 | leave the lanes | 3 / 49 (6%) | he vanishes 0.35 s first |
| Pact | Anointed volatile (death blast) | 0.90 | - | 0.90 | - | G | r 80 | walk out | - | after your own kill |
| Pact | Anointed mortar | 0.45 | - | 1.45 | - | G | r 50 | walk out | - |  |
| Pact | Lords III echo | 0.70 | - | 0.70 | - | G | a donor boss's attack | as the donor's attack (+0.15 s tell) | - | cue ring 0.7 s; every 14 s |

59 attacks. R (in any phase): 5: F4 Oathknight riposte, F4 Champion riposte, King combo cuts 2-5 (chained), King riposte, King lunge spin (ph 2+).

A (worst phase): 8: F1 Swarmer pounce, Warden stomp (anti-hug), F2 Thrall lunge, F3 Sporecap death cloud, F3 Vinelasher bite, F4 Lancer sweep, F4 Champion cuts (3, overhead last), King combo cut 1 (opener).

T: 3: Thorn lash, F4 Champion cuts (3, overhead last), King lunge.

# complete
