# Advisory council

Ten personas that look at Hollowdeep's design questions, each from one lens. Each runs as a subagent with its file and the topic brief.
Five from 2026-10-15, combat and progression from 2026-10-16; the procedure was revised and three support lenses added on 2026-11-11
(audit P0: `docs/audit/P0-council.md`, with the reason for every change; evidence in `docs/audit/data/council-usage.md`).

## What it is, and what it is not

- It is advice from simulated viewpoints. Every persona is the same model reading the same brief, so "7 of 7" means "no one found a hole in the brief's
  framing". It is not evidence, not seven independent opinions, and never a decision. Decisions stay Maciej's.
- **Good for:** holes, costs, collisions and facts that can be checked in the code or the logs; ranking options against stated criteria;
  "do not build this" and "measure first".
- **Weak for:** predicting how something feels in play (melee, timing windows, crowds, a new variant's strength). Three melee packages in a row
  did not survive the first human run (`TRACK.md`); whether that was the personas or the thin data in the briefs cannot be told apart, and either way the
  answer comes from play. For such a question the council may say what to measure and how.
- **Not for:** taste (looks: Maciej picks from mockups), clear bugs, questions one grep answers.

## Procedure

1. **Brief** (`docs/decisions/briefs/NNN-topic.md`): the question, the data with an evidence tag on every number (code / computed / log with n / bot / guessed),
   the constraints below, what each persona must answer. Describe at least two options without naming a favourite or "the cheapest lever":
   the personas anchor on the brief's framing (decision 011).
2. **Format.** *Panel* (the default): the 2-3 personas whose lens the topic needs, plus the methodologist when the topic rests on numbers.
   *Full council* (the seven play lenses): only for a topic that crosses three or more lenses, e.g. a new system touching economy, combat and onboarding.
   Write in the decision which personas ran and why.
3. **Round 1**, in parallel, ≤ 350 words each: assessment, 2-3 proposals, red flags, and **what observation would prove me wrong**. A persona may read the code,
   the logs and the docs to check a fact (read-only) and tags every number as in the brief.
4. **Challenge** (replaces the old round 2, "read the others and converge"): the moderator checks every round-1 claim that can be checked now (code, logs, a
   script) and writes at most one page: claims confirmed, claims refuted, the strongest minority proposal, the open conflicts.
   A second round runs only if a claim was refuted or a real conflict is left, and only for the personas concerned (≤ 200 words: hold or change, and why).
   Nobody changes position because the others disagree; only because of a fact.
5. **Synthesis** in `docs/decisions/NNN-topic.md` (English): positions by name, conflicts named, **minority proposals kept as alternatives with the measurement
   that would pick between them**, and FOR MACIEJ TO DECIDE. Votes are reported as counts. A number that comes from votes (a median, "the council's 74 DPS")
   is tagged **guessed (council)**, never computed. A gate is written before the runs it is tested on and says what happens if it fails (decision 008 did).
6. **Keep the raw answers:** `docs/decisions/briefs/NNN-r<round>-<persona>.md`, written as each answer arrives.
7. **Track:** when a human verdict on the topic arrives (Maciej's answer, a logged run), add or update its line in `TRACK.md`. Its coding rule
   is in that file: a rule the brief fixed is not the council's advice, and a bot result is not a verdict.

**Models (Maciej, 2026-11-11, revised the same day after /usage):** a persona runs as the `council-persona` agent (Opus), a check of claims against
the sources as the `spot-check` agent (Sonnet), a plain search as the `lookup` agent (Haiku); all three in `.claude/agents/`. Never spawn `general-purpose` for these.

Whether a night session may build something on a council majority is set by Maciej's night scope, not by this file (open question in audit P0).

## Personas

Play lenses (a full council is these seven):

| File | Persona | Looks at |
|---|---|---|
| `casual.md` | Sunday player ("Ola") | clarity, wanting to come back tomorrow, 30–45 min in the evening |
| `roguelite_fan.md` | Roguelite fan ("Kuba") | builds, synergies, meta-progression, "one more run" |
| `soulslike.md` | Soulslike veteran ("Marta") | bosses, telegraphs, fairness, risk / reward |
| `systems.md` | Systems and economy designer ("Tomasz") | reward pacing, inflation, time to goal, dominant strategies (does the math) |
| `producer.md` | Producer ("Agnieszka") | scope, cost in a single HTML file, performance, onboarding, design debt |
| `combat.md` | Combat designer ("Rafał") | timing windows, frame data, weapon risk / reward, readability |
| `progression.md` | Meta-progression designer ("Iga") | long tail, unlock pacing, retention without grind |

Support lenses (2026-11-11; join a panel when the topic is theirs, do not vote on play questions):

| File | Persona | Looks at |
|---|---|---|
| `wordsmith.md` | Game writer and namer ("Hanna") | names, terms and texts: what a word promises, collisions, register, fit in the UI, closeness to other games' vocabularies |
| `maintainer.md` | Maintenance engineer ("Piotr") | what each change costs the next session: coupling, dead code, rules kept in prose instead of checks, test gaps |
| `methodologist.md` | Methodologist ("Wanda") | the brief and the evidence: sample sizes, confounds, proxies, what would change the decision; challenges the framing |

Persona files hold the lens, not the state of the game: current numbers come from the brief, `docs/STATUS.md` and the code.

## Constraints no persona may break (Maciej's decisions)

No easy modes and no hand-holding; attacks readable and fair; side view only; original IP (inspiration by mechanics yes, copying names / designs no);
Pact 0 = "the plain game"; one HTML file, vanilla JS.
