#!/usr/bin/env python3
"""Audit P6 (HD-088), topic 14: sound coverage from code only (no listening).
1. Sounds defined in src/04_audio.js (`case 'name'`) vs names played anywhere (any quoted name inside a `Sfx.play(...)` call, ternaries included).
2. Foe and boss wind-ups: every line in src/11*.js, src/16f_boss_kiln.js, src/16j_boss_thornmother.js, src/16r_boss_king.js that sets a foe's state to a
   wind-up (`state = '..._w'`, 'windup', 'crouch', 'reveal', 'swell', 'aim', 'cast'), and whether a Sfx.play call is on that line or the next two.
3. Player-side and UI events: the play calls per module.

    python tools/audit/p6_sound.py > docs/audit/data/p6-sound.md
"""
import re, os, glob
from collections import defaultdict
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
src = {os.path.basename(f): open(f, encoding='utf-8').read().split('\n') for f in glob.glob(os.path.join(ROOT, 'src', '*.js'))}
defined = set(re.findall(r"case '([a-zA-Z]+)'", '\n'.join(src['04_audio.js'])))
played = defaultdict(set)
for f, lines in src.items():
    for i, l in enumerate(lines):
        for m in re.finditer(r"Sfx\.play\(([^;]*?)\)", l):
            for n in re.findall(r"'([a-zA-Z]+)'", m.group(1)): played[n].add(f"{f}:{i + 1}")
print("# P6: sound coverage (computed by `tools/audit/p6_sound.py` from code; nothing was listened to)\n")
print(f"## 1. Sounds\n\n{len(defined)} defined in `04_audio.js`; {len(set(played) & defined)} of them played somewhere.\n")
print("Defined, never played: " + (', '.join(sorted(defined - set(played))) or 'none') + ".\n")
print("Played, not defined (silent): " + (', '.join(sorted(set(played) - defined)) or 'none') + ".\n")
print("| sound | play sites |\n|---|---|")
for n in sorted(played, key=lambda n: -len(played[n])): print(f"| {n} | {len(played[n])}: {', '.join(sorted(played[n])[:4])}{' ...' if len(played[n]) > 4 else ''} |")
WIND = re.compile(r"\.state = '([a-z_]*_w|windup|crouch|reveal|swell|aim|cast)'")
mods = [f for f in src if f.startswith('11') or f in ('16f_boss_kiln.js', '16j_boss_thornmother.js', '16r_boss_king.js')]
print("\n## 2. Foe and boss wind-ups: a sound when the wind-up starts?\n\n| module | state | line | sound on the line or the next two |\n|---|---|---|---|")
tot = snd = 0; per = defaultdict(lambda: [0, 0])
for f in sorted(mods):
    lines = src[f]; seen = set()
    for i, l in enumerate(lines):
        for m in WIND.finditer(l):
            st = m.group(1)
            if (f, st) in seen: continue
            seen.add((f, st))
            near = ' '.join(lines[i:i + 3]); s = re.findall(r"Sfx\.play\(([^)]*)\)", near)
            tot += 1; per[f][0] += 1
            if s: snd += 1; per[f][1] += 1
            print(f"| {f} | {st} | {i + 1} | {', '.join(x.strip() for x in s) if s else '**none**'} |")
print(f"\n{snd} of {tot} wind-up states (first setting site per module and state) start with a sound. Per module: " +
      ', '.join(f"{f} {v[1]}/{v[0]}" for f, v in sorted(per.items())) + ".")
print("\nCaveat: a sound played elsewhere for the same attack (e.g. in a shared helper, or at the strike instead of the wind-up) is not seen by this check;"
      " a 'none' row means no sound within two lines of the state change, not proof of silence.")
print("\n# complete")
