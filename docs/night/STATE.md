# Night 2026-11-18b (evening of 2026-11-18 into 2026-11-19): working state

Delete this file at the merge. A resumed session trusts only this file and `git log`.

- Branch: `night/2026-11-18b`, from `origin/night/2026-11-18` 15815c8 (not merged into `main`; `origin/main` = b45f29c is its ancestor,
  so one fast-forward merge of this branch brings 2026-11-11, 2026-11-18 and this night).
- Branch name: Maciej asked for `night/YYYY-MM-DD` with the UTC start date. This night started 2026-11-18T21:48Z, the same UTC date as the
  previous night (`night/2026-11-18`, started 20:57Z the same day). Suffix `b` to avoid the collision and to keep `night/2026-11-19` free for
  a night started tomorrow evening. Report: `docs/night/2026-11-18b.md`.
- Start: 2026-11-18T21:48:22Z (container clock). Budget: ~8 h wall clock -> end 2026-11-19T05:48Z; "Ending" rules from ~05:00Z (90%).
- heartbeat_handled: 2
- STATUS: working

## Scope (Maciej, 2026-11-18 22:48 local, in the chat)

Mode: ANALYSIS AND BRAINSTORM, no builds.

Forbidden: anything in `src/`, `dist/`, CONFIG or VERSION; any build; `saveVersion`, `PACT0_BASE`, tags, repo settings; updating the claude.ai
Project docs. Allowed: `docs/` (decisions, briefs, reports), analysis scripts in `tools/audit/` or the scratchpad, mockups (still frames) in
`prototypes/` per `prototypes/README.md`, board cards. Nothing is settled by a council vote: every proposal ends as FOR MACIEJ TO DECIDE.

Council: the light variant from audit P0 (a panel of 2-3 personas picked per topic + one challenge round instead of round 2), agents
`council-persona`; numbers marked computed / guessed; one `spot-check` agent on the central table of each topic.

Topics, in this order:

1. **Decision pack for decision 027** (31 open questions): per question one sentence of context, the recommended answer, the cost of a wrong
   answer (reversible / expensive), which other questions depend on it. Grouped so Maciej can answer in ~15 min ("accept recommendations
   A, B, D" + single open questions). File `docs/decisions/027b-decision-pack.md`. No council (a synthesis); one spot-check.
2. **Brainstorm: Embers after the hub is bought out + the top of the Pact ladder together** (HD-092, HD-006, HD-010; decision 027 Q24-Q25).
   Data from audit P4 and the logs (`playtests/`). 3-4 concepts, each: what the player does, what it costs in Embers and time (computed from
   logs), what it breaks, how to undo. No vertical power as the default (decision 009).
3. **Brainstorm: variant identity** (decision 027 Q21, Q23; audit P3). For Downpour, Glyphs and Binder: 2-3 concepts of their own LMB each;
   separately the missing verbs (guard / mobility / risky range) and whether Bastion should return. A concept sheet in text; mockups only if a
   concept is unreadable without a picture (one round, still frames from the real game).
4. **Names** (decision 027 Q27-Q32; audit P5): 2-3 coherent sets (currency / fire family, Pact / Boon / Codex, the Staff's meter, the variant
   naming scheme), each checked for collisions with names in the game and in close games. Persona wordsmith + one other.

Iteration if time is left:
- Round 2 on the two most promising concepts of topics 2-3: sharper numbers, risks, a minimal Lab prototype to test (description, not code).
- Exploratory, in this order while time lasts: (a) the riposte levers of Q15 written out before his runs (what each changes, computed from
  code), so there is a menu ready after the RUN_LIST; (b) a balance-phase plan (Q14): order of systems by strength of evidence (risk map P1b);
  (c) repetitiveness of biome 1 room 1 (Q26): 2-3 ways to widen the pool without changing difficulty.
- Every new thread gets a board card (status decide or inbox).

Report: `docs/night/2026-11-18b.md` in English; in the chat in Polish: briefly what was made, what he must decide (the pack of topic 1 first),
what is uncertain, the merge commands.

## Readings and defaults chosen (he is asleep)

- No builds, so no `npm install` and no regression baseline run (nothing in `src/` changes; the suite is irrelevant tonight).
- Heartbeats: 9 (start + k h, k = 1..9), ids: 1 trig_01La8NT8rvSSdgC3nMvuBRZS, 2 trig_01933kkSvywYSpB1uxSRBxgz, 3 trig_01RW5QLNjXsaarKspBEfzRyg,
  4 trig_01GCjLpAoTw9XS85V1wVtx83, 5 trig_01A5dyuCEd2gTcHcMSNS5Fdc, 6 trig_01Avn9APgDeJwoTqeM4QLCxm, 7 trig_01W8QaYZvrhzLKDJwZFQKYsu,
  8 trig_01TfV3JtR175owBZR23Zm9d2, 9 trig_01KSBgwQuSKt36c6G9ub5g2u.
- The repo's agent types (`council-persona`, `spot-check`, `lookup` in `.claude/agents/`) are not registered in this cloud session ("Agent type
  'spot-check' not found"). Fallback: the `claude` agent with the same model (spot-check: sonnet; persona: opus) and the agent file's text in the
  prompt (read-only rule included). Never `general-purpose`.
- Decision numbers for tonight: 027b (pack), 028 (Embers + Pact top), 029 (variant identity), 030 (names). Board: next free card HD-094.

## Stall 1 (usage limit)

~23:13Z: every council agent (7 of 8, Opus, launched in parallel for topics 2-4) stopped on the 5-hour usage limit ("resets 12:40am
Europe/Warsaw"); the main session stalled too. Only 028's systems answer had come back. Resumed 23:49Z when heartbeats 1 and 2 arrived together
(heartbeat 1 waited an hour: delivered only after the limit reset). Lesson: eight Opus agents in parallel spent the window in ~25 minutes; from
now on at most three agents at a time, and resume stopped agents with SendMessage instead of new ones.

## Done

- Step 0 (22:00Z): branch, heartbeats, tasks, reading.
- Topic 1: `docs/decisions/027b-decision-pack.md` (22:20Z), spot-check applied (22:40Z). Section D waits for 028-030 (update at the end).
- Topic 2: `docs/decisions/028-embers-and-pact-top.md` done with spot-check (00:20Z); board HD-092 note.
- Topic 3: `docs/decisions/029-variant-identity.md` draft (00:25Z); board HD-094 -> decide.
- After the stall the repo agent types (`council-persona`, `spot-check`) are registered and used; prompts ask for minimal reading (~35-45k tokens
  per persona instead of ~107k).

## Next

1. Topic 3: apply the 029 spot-check (agent running ~00:25Z).
2. Topic 4: wordsmith answer (agent launched ~00:05Z), casual answer (launched ~00:15Z); then challenge (namecheck + web), `docs/decisions/030-names.md`,
   spot-check. Close-game findings so far: Vow = Hades II's difficulty modifiers; Burden = Rogue Legacy 2's NG+ modifiers; Tallow = a currency in Tainted
   Grail: Conquest; toll = Tollmire's difficulty steps.
3. At the end: update 027b section D from 028 / 029 / 030 section "Recommendation for the pack".
4. Iteration: round 2 (Chain lash, Through the storm numbers for a Lab prototype), then (a) riposte levers (groundwork read: King guard
   `src/16r_boss_king.js:61-67, 106-147, 281-303`, `CONFIG.king.guard` line 720, blade inputBuffer 0.2, dash invuln 0.18), (b) balance plan, (c) biome 1
   chamber 1 (finding: only husk / swarmer / bonecaller are unlocked in chamber 1, `CONFIG.biomes[0].unlockChamber`, budget 13 = 2 waves; biome 4 chamber 1:
   oathknight / adept only).
5. Report, board (HD-095 -> decide, HD-088 note, HD-089 note, HD-016 note, new card for (c)), delete heartbeats.

## Heartbeats

| k | due (UTC) | arrived | action |
|---|---|---|---|
| 1 | 22:48 | 23:49 (queued 22:48:56, delivered after the usage-limit stall) | continued (resumed the stalled council agents) |
| 2 | 23:48 | 23:49 (with 1) | continued |
