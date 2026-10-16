# Decision 008: weapon variants, Riposte fix (night 2026-10-16)

Brief: `docs/decisions/briefs/008-weapon-variants.md`. Council: 7 personas, two rounds. Built in 0.97.49 on `night/2026-10-16`.

## Unanimous (7 of 7)

- **Riposte: fix, not replace.** Today a success pays one 40-damage crit and a miss costs 0.4 s with no attack **and no dash**, while the variant
  removes the Blade's only gap-closer and area hit. Maciej's run: 9 of 29 parries (31%), death on the Warden.
- **Volley: no change now** (one run; "fun, rewards positioning"). Revisit if Volley boss times beat the base Bow over ≥ 3 runs; candidate rule then:
  a recall cannot damage a foe its own arrow struck on the way out (Tomasz) or a cap of 3 recall hits per foe (Kuba).
- **Second variants: later**, after the Blade fix and Riposte are measured (9 configurations with 3 players cannot be measured). Unlock when they come:
  a win with the first variant at Pact ≥ 4 (Kuba, Marta, Tomasz) or ≥ 6–8 (Iga: they are the answer to "what is above Pact 8", see decision 009).
  Candidates noted: Blade throw-and-recall / held draw-cut / armoured overhead; Bow pinning arrows / wire between arrows; Staff beam that grows on one target.

## The Riposte package (votes in round 2)

| Item | Votes | Built |
|---|---|---|
| window from the press | 0.30 s (Ola, Tomasz, Agnieszka, Iga) vs 0.28 s (Kuba, Marta, Rafał) | **0.30 s** (guessed) |
| miss | dash allowed (7); attack lock 0.25 s (6; Marta 0.3); special cd 1.0 s (7) | **attack lock 0.25 s, dash allowed, cd 1.0 s** |
| success: stagger the attacker | 7 | **0.6 s** for normal foes (bosses are not staggered; guessed) |
| success: area hit like the old spin (35, r 90) | 4 (Ola, Kuba, Tomasz, Agnieszka) | **yes, the base spin (`spinBurst`) fires on success** |
| success: reflect parried shots | 5 (Kuba, Marta, Tomasz, Iga, Rafał); Agnieszka: later | **yes: the shot flies back along its path, 12 dmg, kind Special** |
| success: next swing crit | kept from 0.97.31 (Kuba: whole combo; Marta / Rafał: plus 80 px lunge) | **one swing, as today** |
| boon procs once per press | 3 asked; already true (the guard ends at the first parry) | unchanged, now tested |
| facing | unchecked (5) vs 180° front arc (Kuba, Marta) | **unchecked; the gold arc is replaced by a full ring** so the drawing no longer lies (Marta's point) |
| tell on unparryable attacks | 5 (Ola floor ring, Kuba / Marta red glint, Rafał / Tomasz colour) | **a red crossed-circle glyph above a foe or boss winding up an attack that cannot be parried, only while Riposte is equipped** |
| log every attempt | Tomasz, Agnieszka, Rafał | **`parry`, `parryMiss` by source (`parryBy`) and `reflect`** |

Dissents: Marta and Kuba (facing should count: 180°); Agnieszka (reflect in a later build); Kuba (the whole next combo should crit);
Marta / Rafał (riposte swing should lunge 80 px toward the parried foe).

## Expected (computed / guessed)

- Tomasz's timing model (normal timing error fitted to 31% at 0.22 s): 0.30 s → ~42% success (computed under that model, which is itself a guess).
- Per success: 35 area damage + 40 strike + 12 per reflected shot; the old Riposte paid 40 (computed).

## Gate (playtest)

Success ≥ 45% over ~60 attempts (2 runs), no deaths caused by the miss lock, Blade · Riposte damage per room ≤ the base Blade. Otherwise replace Riposte.

## How to undo

Numbers in `CONFIG.variants.riposte` (window, missLock, missCd, burst, stagger, reflect); `reflect: 0` / `burst: false` switch the new parts off;
`git revert` the 0.97.49 commit restores 0.97.31's Riposte. The base game is untouched (variant null), so the Pact 0 replay does not move in 0.97.49.

## Update 2026-10-16 11:28 (Maciej, after one Riposte run on 0.97.51)

Parries 32 of 51 (63%, the window fix worked), but 27 damage per room in biome 2 and a death: in a crowd every foe attacks at its own moment,
so a one-target timing window cannot cover them, and slams around a body cannot be parried at all. Maciej: Riposte stays unplayable; replace it
with a sword-and-shield variant: holding a guard takes less damage, a perfect parry gives what the riposte gives. Built as **Blade · Bastion**
(0.97.53, replacing Riposte; the gate and the stats above no longer apply).
