# P2: telegraphs and hits in human runs (computed by `tools/audit/p2_tells_human.py` from the calibration log in `playtests/`)

Runs: 19 (maciej 13, michal 6); versions 0.97.57, 0.97.58, 0.97.60, 0.97.70, 0.97.71, 0.97.73, 0.97.74.

## 1. Telegraphs (in range = the player was within the attack's reach during the wind-up; aimed attacks always count)

| telegraph | count | in range | dodged | hit | hit / in range | mean tell-to-hit of hits (s) |
|---|---|---|---|---|---|---|
| Elite Slag Brute|windup | 32 | 26 | 18 | 8 | 31% | 1.13 |
| The Eclipsed King: riposte | 38 | 30 | 21 | 9 | 30% | 0.32 |
| The Hollow Warden: stomp | 24 | 24 | 17 | 7 | 29% | 0.50 |
| Dusk Lancer|sweep_w | 31 | 31 | 23 | 8 | 26% | 0.47 |
| Vinelasher|bite_w | 37 | 37 | 28 | 9 | 24% | 0.47 |
| Elite Gilded Brute|windup | 12 | 9 | 7 | 2 | 22% | 1.43 |
| The Kiln Colossus: vent | 30 | 30 | 24 | 6 | 20% | 0.57 |
| Elite Barkhide|windup | 30 | 28 | 23 | 5 | 18% | 1.10 |
| Sunsworn Champion|riposte_w | 6 | 6 | 5 | 1 | 17% | 0.30 |
| Sunsworn Champion|cut_w | 42 | 25 | 21 | 4 | 16% | 0.74 |
| The Eclipsed King: combo | 309 | 164 | 138 | 26 | 16% | 0.86 |
| The Hollow Warden: sweep | 60 | 51 | 43 | 8 | 16% | 0.57 |
| The Kiln Colossus: beams | 32 | 32 | 28 | 4 | 12% | 1.62 |
| The Kiln Colossus: slam | 38 | 25 | 22 | 3 | 12% | 0.67 |
| The Thornmother: lash | 41 | 36 | 32 | 4 | 11% | 0.65 |
| Elite Brute|windup | 45 | 37 | 33 | 4 | 11% | 1.11 |
| The Thornmother: ring | 20 | 20 | 18 | 2 | 10% | 0.64 |
| Oathknight|cut_w | 123 | 71 | 65 | 6 | 8% | 0.68 |
| The Hollow Warden: burst | 36 | 36 | 33 | 3 | 8% | 1.06 |
| Sporecap|swell | 143 | 84 | 77 | 7 | 8% | 1.25 |
| Mossbound Husk|windup | 100 | 100 | 92 | 8 | 8% | 0.42 |
| Crescent Adept|aim | 88 | 88 | 81 | 7 | 8% | 1.58 |
| The Kiln Colossus: overheat | 19 | 13 | 12 | 1 | 8% | 0.90 |
| The Kiln Colossus: exhaust | 29 | 27 | 25 | 2 | 7% | 0.65 |
| Cinder Thrall|windup | 129 | 126 | 117 | 9 | 7% | 0.34 |
| Oathknight|riposte_w | 15 | 15 | 14 | 1 | 7% | 0.40 |
| Barkhide Brute|windup | 127 | 91 | 85 | 6 | 7% | 0.80 |
| The Eclipsed King: rend | 49 | 49 | 46 | 3 | 6% | 0.67 |
| Dusk Lancer|aim | 87 | 76 | 72 | 4 | 5% | 1.04 |
| The Kiln Colossus: breath | 40 | 40 | 38 | 2 | 5% | 0.97 |
| Gilded Brute|windup | 26 | 20 | 19 | 1 | 5% | 0.80 |
| Slag Brute|windup | 57 | 41 | 39 | 2 | 5% | 0.80 |
| Husk|windup | 252 | 248 | 236 | 12 | 5% | 0.44 |
| The Thornmother: roots | 104 | 104 | 99 | 5 | 5% | 1.01 |
| Thorncaller|aim | 161 | 161 | 155 | 6 | 4% | 1.00 |
| Ash Husk|windup | 84 | 81 | 78 | 3 | 4% | 0.39 |
| The Eclipsed King: lunge | 55 | 55 | 53 | 2 | 4% | 0.78 |
| Brute|windup | 152 | 115 | 111 | 4 | 3% | 0.80 |
| Cinder Mite|crouch | 178 | 174 | 168 | 6 | 3% | 0.34 |
| Bloom Hexer|cast | 90 | 90 | 87 | 3 | 3% | 1.40 |
| The Eclipsed King: sunwave | 30 | 30 | 29 | 1 | 3% | 1.77 |
| Bonecaller|aim | 276 | 276 | 268 | 8 | 3% | 0.85 |
| Stalker|reveal | 184 | 184 | 179 | 5 | 3% | 0.61 |
| Swarmer|crouch | 473 | 464 | 452 | 12 | 3% | 0.39 |
| Eclipse Hexer|cast | 39 | 39 | 38 | 1 | 3% | 1.40 |
| The Hollow Warden: slams | 43 | 43 | 42 | 1 | 2% | 1.13 |
| Spore Gnat|crouch | 209 | 206 | 202 | 4 | 2% | 0.35 |
| Ashcaller|aim | 185 | 185 | 183 | 2 | 1% | 0.82 |
| Vinelasher|aim | 111 | 111 | 110 | 1 | 1% | 1.05 |
| Flarecaster|cast | 208 | 208 | 207 | 1 | 0% | 1.45 |
| Hexer|cast | 89 | 89 | 89 | 0 | 0% | - |
| The Hollow Warden: charge | 30 | 30 | 30 | 0 | 0% | - |
| Bulwark|windup | 53 | 50 | 50 | 0 | 0% | - |
| Soot Hexer|cast | 67 | 67 | 67 | 0 | 0% | - |
| The Kiln Colossus: rain | 58 | 58 | 58 | 0 | 0% | - |
| The Thornmother: seeds | 23 | 23 | 23 | 0 | 0% | - |
| The Thornmother: pods | 27 | 27 | 27 | 0 | 0% | - |
| Sunsworn Champion|lunge_w | 19 | 12 | 12 | 0 | 0% | - |
| Sunsworn Champion|flare_w | 9 | 9 | 9 | 0 | 0% | - |
| The Eclipsed King: pillars | 32 | 32 | 32 | 0 | 0% | - |
| The Eclipsed King: spin | 25 | 2 | 2 | 0 | 0% | - |
| The Eclipsed King: crescent | 8 | 8 | 8 | 0 | 0% | - |
| Ash Moth|crouch | 8 | 8 | 8 | 0 | 0% | - |

## 2. Damage by source (hits, damage), top 40 by damage

| source / state / path | hits | damage |
|---|---|---|
| The Eclipsed King: combo||blow | 26 | 747 |
| The Eclipsed King: riposte||blow | 9 | 351 |
| The Hollow Warden: sweep||blow | 8 | 224 |
| Barkhide Brute|windup|ground | 6 | 191 |
| Elite Slag Brute||ground | 11 | 190 |
| Sporecap||ground | 18 | 186 |
| The Hollow Warden: stomp||ground | 7 | 148 |
| Crescent Adept||shot | 9 | 144 |
| Elite Barkhide||ground | 7 | 133 |
| Vinelasher|bite_w|blow | 9 | 129 |
| The Kiln Colossus: vent||ground | 6 | 128 |
| The Eclipsed King: rend||ground | 3 | 124 |
| Dusk Lancer|sweep_w|blow | 8 | 120 |
| Husk|lunge|blow | 12 | 118 |
| Oathknight|cut|blow | 6 | 114 |
| Brute|windup|ground | 4 | 109 |
| Thorncaller||shot | 7 | 107 |
| Cinder Thrall: death flare||ground | 9 | 106 |
| The Thornmother: roots||ground | 5 | 105 |
| Sunsworn Champion|cut|blow | 4 | 104 |
| The Kiln Colossus: slam||blow | 3 | 96 |
| Dusk Lancer|thrust|blow | 4 | 95 |
| The Thornmother: lash||blow | 4 | 94 |
| Bonecaller||shot | 8 | 92 |
| Stalker|pounce|blow | 5 | 84 |
| Mossbound Husk|lunge|blow | 8 | 79 |
| The Kiln Colossus: breath||blow | 3 | 76 |
| The Eclipsed King: sunwave||shot | 3 | 75 |
| The Kiln Colossus: beams||blow | 5 | 75 |
| Swarmer|pounce|blow | 12 | 74 |
| Cinder Thrall|lunge|blow | 9 | 71 |
| Slag Brute|windup|ground | 2 | 66 |
| Elite Brute||ground | 4 | 64 |
| Cinder Thrall: burning ground||ground | 8 | 62 |
| Bloom Hexer||ground | 3 | 62 |
| The Eclipsed King: lunge||blow | 2 | 62 |
| Sporecap: death flare||ground | 8 | 60 |
| The Eclipsed King: crescents||shot | 2 | 52 |
| Ashcaller||shot | 3 | 46 |
| The Thornmother: thorn ring||ground | 2 | 45 |

All sources: 317 hits, 5658 damage.

## 3. Tell-to-hit histogram (hits that came from a telegraph; buckets <0.3, <0.5, <0.8, <1.2, >=1.2 s)

0: 6 / 1: 79 / 2: 72 / 3: 62 / 4: 30

## 4. Hits by dash charges left at the hit (`dc`)

0: 74 / 1: 97 / 2: 117 / 3: 29 (of 317)

## 5. Boss fights per player (room damage `dmg`; King combo + riposte from `hx`)

| player | boss (log b, 0-based) | fights | damage per fight | King combo + riposte per fight |
|---|---|---|---|---|
| maciej | 0 | 8 | 25 | 0 |
| maciej | 1 | 5 | 13 | 0 |
| maciej | 2 | 5 | 28 | 0 |
| maciej | 3 | 5 | 52 | 15 |
| michal | 0 | 6 | 46 | 0 |
| michal | 1 | 6 | 77 | 0 |
| michal | 2 | 5 | 34 | 0 |
| michal | 3 | 5 | 231 | 205 |

King fights, damage by source summed over all players: total 1411, combo 747, riposte 351.

# complete
