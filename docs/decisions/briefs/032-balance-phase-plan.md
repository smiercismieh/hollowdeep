# Brief 032 (prepared): an order for the balance phase (decision 027 Q14)

Night 2026-11-18b, exploratory item (b). A proposal, FOR MACIEJ TO DECIDE. Built on audit P1b's risk map (`docs/audit/P1-measurement-evidence.md` 3.12) and
P1a's rules for what the bot can resolve. Session costs S / M / L are `guessed`.

## 1. The principle

Start where the risk is high **and** a tool can measure it now; leave high-risk rows that wait for a decision until that decision exists. The rows with the
most human data are the cheapest to fix, but they matter less (they already play acceptably).

## 2. The order

| Step | What | Risk row (P1b) | Evidence it needs | Waits for | Who | Cost |
|---|---|---|---|---|---|---|
| 0 | **The run list** (`docs/RUN_LIST.md`: Thornmother x3, Pact 8 Glyphs x2, base Staff x2, King drill x5) | 3, 4, 6, 7 | human runs | his time | Maciej | his evenings |
| 1 | **Rules first:** the bot-claim minimum (Q7) and the provenance word in CONFIG comments (Q12); rerun decision 024's defence verdicts at 40+ fresh seeds (Q11) | - | - | Q7, Q11, Q12 | a session | S |
| 2 | **Rank augments and boon effects on the bot:** `combosim.js` per augment on two bosses; the four extreme boon x variant pairs at 60 seeds (Q22) | 1 (92 numbers, the highest risk) | machine time | step 1 | a session | M |
| 3 | **Rank talents on the bot:** per tier, 60 seeds of clear time; bot rules for Shade's vanish, Binder's demon and Glyphs first (HD-068), or those trees stay unranked | 2 (136 numbers) | machine time | step 1 (HD-068 for three trees) | a session or two | M |
| 4 | **Human runs on the outliers only:** a short list like RUN_LIST for the top and bottom of steps 2-3 | 1, 2 | human runs | steps 2-3 | Maciej | his time |
| 5 | **The boss time curve** (Thornmother's #44) from RUN_LIST item 1 + the 48-52 logged fights | 7 | human runs (step 0) | step 0 | a session | S |
| 6 | **The King and the court** (court foe count / HP, Champion HP; the riposte lever) | 3 (283 numbers) | the riposte rows (step 0, brief 031) | step 0, Q15 | a session | M |
| 7 | **The Pact ladder** (point prices, #104's room-only modules, gates) | 4 (74 numbers) | RUN_LIST item 2 + Q24 / Q25 (decision 028) | step 0, Q24-Q25 | a session | M |
| 8 | **Reworked variants and the base Staff** (Shade, Binder: one human run each; the Staff from RUN_LIST item 3) | 5, 6 | human runs + bot rules (HD-068) | steps 0, 3; decision 029 | a session | M |
| 9 | **Economy** (decision 028's concept 1, if picked) | 8 | the door's take rate after the build | decision 028 | a session | S |
| - | Rows 9-12 (other variants, offers, F1-F3 foes, Weekly / Feats) | 9-12 | only if a playtest flags them | - | - | - |

## 3. How each step is judged (audit P1, decision 027 Q7)

Clear time first (60 seeds a side resolves 3-9%), boss time second (60 seeds for 8-12%), no win rate under 200 runs a side, a flagged result rerun on fresh
seeds with its own base before it gets a name; the bot dodges almost perfectly, so melee risk is under-priced (CLAUDE.md). Human runs judge feel and the
outliers, not the whole table.

## 4. What this answers in Q14

Neither "weakest evidence first" nor "the boss curve first" alone: steps 2-3 are the weakest-evidence rows that a machine can rank today; the boss curve
(step 5) is cheap and comes right after the run list; rows 3-4 (King, court, Pact) follow the decisions they wait for.
