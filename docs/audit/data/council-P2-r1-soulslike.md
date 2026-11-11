# P2 round 1: soulslike persona ("Marta")

Run as a general-purpose subagent on Opus with the `council-persona` rules in the prompt; brief `p2-brief.md`. Saved as returned (the harness indents it; kept verbatim below).

1. The bar. A single cue-to-damage cutoff is the wrong measure. Judge the response budget instead: tell minus the time to carry out the answer minus input and display latency (30-80 ms, guessed). Set it against what the player already knows:
- Unannounced first threat (opener, reveal, echo): budget of at least 0.45 s (browser choice reaction time, research).
- Expected follow-up in a fixed rhythm, or a punish for my own blow: at least 0.20 s, but only if the cue comes before I commit.
- A threat that starts within 0.3 s of another counts as unannounced.

2. Below a fair bar:
- King riposte, 0.30 s (0.25 s in phase 3) (code). You can dash out of it, because the dash starts at any time (10_player.js:32). The problem is commitment. The guard takes 0.2 s to rise (code), while the input buffer is 0.2 s plus a 0.06-0.10 s swing wind-up (code). So a click made before the guard was visible can land on it. Its hit share is 30% (log, n=30), the highest of any boss attack. The Champion (17%, n=6) has the same flaw.
- King cuts 2-5: the rhythm [0.3, 0.62, 0.28, 0.55] (code) can be learned, so that part is fair. But he re-aims 0.9 rad between cuts and tracks for 60% of each wind-up, so cut 4 in phase 3 locks only 0.09 s before it lands (computed). Walking away doesn't work because he steps 46 px per cut (code). It stays fair only because a dash, or getting behind him, gets you out.
- Vinelasher bite, 0.45 s, coming after its pull: 24% hit share (log, n=37). I can't refuse the pull, so the vine and bite together are one combo I can't avoid starting.

3. Fair alone, unfair together:
- F2-F3 (#37): husks and thralls have no attack cap (code). Two swarmer pounces (0.30 s) plus a thrall lunge (0.30 s) from different sides means a choice reaction of about 0.5 s (research) against 0.30 s tells.
- Lords III Thornmother: the Warden's orb ring (0.42 s gaps between orbs in phase 3) over 3-4 root lines 26 px wide. The safe gaps of the two may never line up.
- Lords III Warden: 4 Kiln rain marks (r 50) can block the dash-out of the 0.38 s phase-3 stomp.
- Elite slam ring: dashing through it uses 0.14 s of the 0.18 s i-frames, which leaves a 40 ms timing window (computed). Hit share 19% (log, n=100).

4. What to measure:
(a) Log when the triggering click was made, relative to the guard starting to rise.
(b) Log which cut of the King's combo hit.
(c) For every logged hit, check offline whether any spot reachable by walking plus dashing was clear of all live attack areas. Count the hits with no way out.
(d) Log the time from the pull to the bite.
(e) A Lab scene for each Lords III boss pair, 5 tries each by Maciej.
(f) Measure input and display latency with a 240 fps phone camera.

5. I'm wrong if:
- most riposte-triggering clicks came after the guard was visible;
- the check in 4(c) finds no hits without a way out in F2-F3 or Lords III;
- Maciej's King hit share drops from fight to fight (learning works).
Michał's 205 per King fight (log, one player at Pact 2-4) proves nothing either way.

# complete
