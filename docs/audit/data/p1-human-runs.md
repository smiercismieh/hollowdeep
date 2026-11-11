# P1: human runs on record (computed by `tools/audit/p1_human_runs.py` from `playtests/*.json`)

100 runs after de-duplication by date (bot and Lab runs left out). Counts are win / death / left / open / short (short = fewer than 6 rooms and no result).

## 1. Per player

| player | runs | win / death / left / open / short | versions | dates |
|---|---|---|---|---|
| friend | 2 | 1 / 1 / 0 / 0 / 0 | 0.97.20 - 0.97.20 | 2026-10-11 - 2026-10-11 |
| friend2 | 3 | 2 / 1 / 0 / 0 / 0 | 0.97.20 - 0.97.20 | 2026-10-11 - 2026-10-11 |
| maciej | 72 | 31 / 7 / 4 / 0 / 30 | 0.97.4 - 0.97.73 | 2026-10-10 - 2026-10-26 |
| michal | 23 | 11 / 11 / 0 / 0 / 1 | 0.81 - 0.97.74 | 2026-10-06 - 2026-10-27 |

## 2. Per version band and weapon / variant

| who | version band | weapon | runs | win / death / left / open / short |
|---|---|---|---|---|
| maciej | before 0.97.20 | blade | 5 | 2 / 1 / 0 / 0 / 2 |
| maciej | before 0.97.20 | bow | 2 | 2 / 0 / 0 / 0 / 0 |
| maciej | before 0.97.20 | staff | 2 | 2 / 0 / 0 / 0 / 0 |
| maciej | 0.97.20-23 (build C) | blade | 3 | 2 / 0 / 0 / 0 / 1 |
| maciej | 0.97.20-23 (build C) | bow | 2 | 2 / 0 / 0 / 0 / 0 |
| maciej | 0.97.20-23 (build C) | staff | 2 | 2 / 0 / 0 / 0 / 0 |
| maciej | 0.97.24-51 (Pact, Forge) | blade | 6 | 2 / 2 / 1 / 0 / 1 |
| maciej | 0.97.24-51 (Pact, Forge) | blade·riposte | 3 | 0 / 2 / 0 / 0 / 1 |
| maciej | 0.97.24-51 (Pact, Forge) | bow | 1 | 1 / 0 / 0 / 0 / 0 |
| maciej | 0.97.24-51 (Pact, Forge) | bow·volley | 1 | 1 / 0 / 0 / 0 / 0 |
| maciej | 0.97.24-51 (Pact, Forge) | staff | 2 | 0 / 0 / 0 / 0 / 2 |
| maciej | 0.97.52-55 (Blade armour) | blade | 8 | 8 / 0 / 0 / 0 / 0 |
| maciej | 0.97.52-55 (Blade armour) | blade·bastion | 2 | 0 / 2 / 0 / 0 / 0 |
| maciej | 0.97.52-55 (Blade armour) | staff | 1 | 1 / 0 / 0 / 0 / 0 |
| maciej | 0.97.52-55 (Blade armour) | staff·glyphs | 2 | 1 / 0 / 0 / 0 / 1 |
| maciej | 0.97.56-63 (calibration log) | blade | 18 | 1 / 0 / 1 / 0 / 16 |
| maciej | 0.97.56-63 (calibration log) | bow | 3 | 2 / 0 / 0 / 0 / 1 |
| maciej | 0.97.56-63 (calibration log) | staff·glyphs | 1 | 1 / 0 / 0 / 0 / 0 |
| maciej | 0.97.64-71 (classes, variants) | blade | 2 | 0 / 0 / 0 / 0 / 2 |
| maciej | 0.97.64-71 (classes, variants) | blade·maul | 1 | 0 / 0 / 1 / 0 / 0 |
| maciej | 0.97.64-71 (classes, variants) | blade·rogue | 1 | 0 / 0 / 0 / 0 / 1 |
| maciej | 0.97.64-71 (classes, variants) | bow·volley | 1 | 0 / 0 / 0 / 0 / 1 |
| maciej | 0.97.64-71 (classes, variants) | staff·summoner | 1 | 0 / 0 / 0 / 0 / 1 |
| maciej | 0.97.72-73 (boon doors) | bow | 1 | 0 / 0 / 1 / 0 / 0 |
| maciej | 0.97.72-73 (boon doors) | bow·rain | 1 | 1 / 0 / 0 / 0 / 0 |
| others | before 0.97.20 | blade | 6 | 0 / 6 / 0 / 0 / 0 |
| others | before 0.97.20 | bow | 1 | 1 / 0 / 0 / 0 / 0 |
| others | 0.97.20-23 (build C) | blade | 4 | 2 / 2 / 0 / 0 / 0 |
| others | 0.97.20-23 (build C) | staff | 1 | 1 / 0 / 0 / 0 / 0 |
| others | 0.97.24-51 (Pact, Forge) | blade | 3 | 0 / 3 / 0 / 0 / 0 |
| others | 0.97.24-51 (Pact, Forge) | bow | 1 | 0 / 0 / 0 / 0 / 1 |
| others | 0.97.24-51 (Pact, Forge) | staff | 2 | 2 / 0 / 0 / 0 / 0 |
| others | 0.97.24-51 (Pact, Forge) | staff·glyphs | 1 | 1 / 0 / 0 / 0 / 0 |
| others | 0.97.52-55 (Blade armour) | blade | 1 | 1 / 0 / 0 / 0 / 0 |
| others | 0.97.52-55 (Blade armour) | bow | 1 | 1 / 0 / 0 / 0 / 0 |
| others | 0.97.52-55 (Blade armour) | bow·volley | 1 | 1 / 0 / 0 / 0 / 0 |
| others | 0.97.74+ (talents) | blade | 1 | 1 / 0 / 0 / 0 / 0 |
| others | 0.97.74+ (talents) | blade·maul | 1 | 0 / 1 / 0 / 0 / 0 |
| others | 0.97.74+ (talents) | blade·rogue | 1 | 0 / 1 / 0 / 0 / 0 |
| others | 0.97.74+ (talents) | bow | 1 | 1 / 0 / 0 / 0 / 0 |
| others | 0.97.74+ (talents) | bow·rain | 1 | 1 / 0 / 0 / 0 / 0 |
| others | 0.97.74+ (talents) | staff·summoner | 1 | 1 / 0 / 0 / 0 / 0 |

## 3. Per Pact level (points)

| who | Pact | runs | win / death / left / open / short | weapons |
|---|---|---|---|---|
| maciej | 0 | 49 | 20 / 1 / 3 / 0 / 25 | blade 33, blade·maul 1, blade·rogue 1, bow 7, bow·rain 1, bow·volley 1, staff 4, staff·summoner 1 |
| maciej | 2 | 22 | 11 / 6 / 1 / 0 / 4 | blade 8, blade·bastion 2, blade·riposte 3, bow 2, bow·volley 1, staff 3, staff·glyphs 3 |
| maciej | 3 | 1 | 0 / 0 / 0 / 0 / 1 | blade 1 |
| others | 0 | 16 | 5 / 11 / 0 / 0 / 0 | blade 13, bow 1, staff 2 |
| others | 2 | 6 | 5 / 1 / 0 / 0 / 0 | blade 1, blade·rogue 1, bow 1, bow·volley 1, staff 1, staff·summoner 1 |
| others | 4 | 4 | 3 / 1 / 0 / 0 / 0 | blade 1, blade·maul 1, bow 1, bow·rain 1 |
| others | 8 | 1 | 1 / 0 / 0 / 0 / 0 | staff·glyphs 1 |
| others | 9 | 1 | 0 / 0 / 0 / 0 / 1 | bow 1 |

## 4. Newest run per weapon / variant (any player); runs with results only

| weapon | runs with a result | wins | newest version | newest date | players |
|---|---|---|---|---|---|
| blade | 33 | 19 | 0.97.74 | 2026-10-27 | friend, friend2, maciej, michal |
| blade·bastion | 2 | 0 | 0.97.53 | 2026-10-16 | maciej |
| blade·maul | 1 | 0 | 0.97.74 | 2026-10-27 | michal |
| blade·riposte | 2 | 0 | 0.97.51 | 2026-10-16 | maciej |
| blade·rogue | 1 | 0 | 0.97.74 | 2026-10-26 | michal |
| bow | 10 | 10 | 0.97.74 | 2026-10-26 | maciej, michal |
| bow·rain | 2 | 2 | 0.97.74 | 2026-10-27 | maciej, michal |
| bow·volley | 2 | 2 | 0.97.54 | 2026-10-18 | maciej, michal |
| staff | 8 | 8 | 0.97.53 | 2026-10-16 | friend2, maciej, michal |
| staff·glyphs | 3 | 3 | 0.97.57 | 2026-10-24 | maciej, michal |
| staff·summoner | 1 | 1 | 0.97.74 | 2026-10-26 | michal |

Runs with talents picked (`tal`): 2. Weekly runs: 1. Newest version in any log: 0.97.74.

# complete
