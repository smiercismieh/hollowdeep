# 029 round 2 (challenge of the Chain lash numbers): combat (Rafał), raw answer

Agent: `council-persona` (Opus), night 2026-11-18b, after midnight UTC. Kept as returned.

**I keep the lash, but three of its numbers are wrong or weak.**

1. **The Husk number is wrong.** The Husk attacks when you are within 115 px *centre to centre* (`code`, src/11_enemies.js:94-100). The section says edge to edge, so a lash at 130 px stands 15 px outside the trigger. The Brute does trigger at 130: its range is 138 px centre to centre. But its slam only hits within 102 px (`code`, :442-450), so the slam misses you. At full reach you are safe. That makes 35.7 vs 36 DPS the weak number. The sum is right (`computed`), but equal damage gives you nothing back for standing 320 px closer than the bolts do. The 4.8 Charge a second is also right but it doesn't matter. Charge fills to 12 in 2.5 s and the cooldown is 9 s (`computed`), so the demon does not come later.
2. **Frame data I'd use instead:**
   - wind-up 0.12 s (7 frames), active 0.07 s (4 frames), recovery 0.16 s (10 frames): one lash every 0.35 s.
   - At 15 a hit that is 42.9 DPS, 1.19x the bolts (`guessed`).
   - A dash already cancels any attack (`code`, src/10_player.js:117), so a shorter recovery doesn't make the lash any safer.
   - The Blade's hits take 0.30, 0.30 and 0.38 s, not 0.33-0.38 (`code`).
3. **The gates test the wrong things.**
   - Distance bands should follow the foes' triggers: 0-102, 102-115 and 115-130 px. Keep the lash only if at most 50% of hits land at 115-130 (`guessed`).
   - The section says what happens below 1.6x damage taken and at 2x. Between 1.6x and 2x it gives no verdict.
   - A bot chooses its own distance, so the distance gate needs Maciej playing, not the bot.
4. **A risk the section misses:** moving at x0.6 while lashing is 156 px/s (`computed`). That is faster than the Husk (150) and every other foe on the list, so you can walk backwards while lashing and nothing catches you. Use x0.35 like the Blade (91 px/s).

**I'm wrong if** Maciej plays the Lab at x0.6 and most of his lash hits land under 115 px.
