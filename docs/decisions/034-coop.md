# Decision 034: remote co-op for two (2026-12-24)

Board: HD-099. Local session, analysis and Maciej's answers; no change in `src/`.

## Decided by Maciej

1. Co-op is wanted: remote, **two players**, hosted by one of them. He has someone to test it with.
2. **The game may use the network.** The old "no network" rule dates from before co-op was planned and is changed (CLAUDE.md). Room codes are fine,
   so an outside service that only introduces the two players is allowed.
3. Order: Cinderworks first (HD-098), then a co-op prototype on its own branch.
4. Balance is secondary: it does not decide when co-op is built.
5. **Co-op with a bot as the second player, for testing.** The whole thing he tests with another person.

## Working assumptions (the session's, not confirmed by him)

- Single player keeps working with no network at all; the game connects only when a player opens or joins a co-op room.
- Still one HTML file, no CDN: a networking helper, if one is needed, is built into the file.
- The two browsers talk directly (WebRTC), which shows each player's IP address to the other.

## Options compared

| | How | For | Against |
|---|---|---|---|
| 1. Stream | the guest gets the host's canvas as video and sends input | least work; the whole arena is one screen | the guest feels the delay on every move and dash |
| 2. Host simulates | the guest gets the room's state, draws it, moves its own figure at once | the guest's own movement answers at once | the most work |
| 3. Lockstep | both simulate, only input is sent | little data | a small difference in maths between browsers splits the two games |

Proposed steps: (a) two players in one game on one computer, the second one played by the bot (`Bot` reads only `G.player` today: it has to learn to drive either player): no network yet, and
the automatic tests and bot batches can play pairs; (b) option 1 over the network with a room code, the same game with a person in the bot's place (is it fun for
two?); (c) option 2 as the real thing, if the prototype convinces him. In 2 the guest's own game decides whether the guest
was hit, or the delay would kill them with blows they dodged on their screen.

## Measured (headless Chromium, 0.97.93)

- Two copies opened from disk linked over WebRTC with hand-copied codes. One computer, no internet, no STUN: real networks are NOT tested.
- Simplified room state (flat fields, deflated): p50 646 B, p95 1115 B, max 1627 B (3 seeds, one player, up to 16 foes; effects and nested fields not
  included), so about 13-22 KB/s at 20 sends a second.
- About 650 references assume one player: `G.player` 207, `G.boons` 167, `G.variant` 133, `G.stats` 63, `G.weapon` 60, `G.tal` 24. `decoySwap` /
  `demonSwap` (10b) already make a foe act on another target by swapping `G.player`, a possible pattern for two.

## Open, for after the prototype

Boon picks for two, revival, pause, foe count and health, the Pact, records and the Weekly, Embers and Shards, readability with two players' effects (HD-084),
a relay for pairs that cannot link directly (published estimates: about 20-25%; the free PeerJS service does not relay).
