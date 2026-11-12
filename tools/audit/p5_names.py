#!/usr/bin/env python3
"""Audit P5 (HD-088), topic 1: an inventory of player-visible names, from code. Every `name: '...'` literal in src/*.js (boons, augments, combos,
hub upgrades, Pact modifiers, affixes, foes and their skins, Forge wares, talents' TALENT_TEXT first field, ...), plus CONFIG names (classes,
variants, biomes, bosses). Per name: category (by file), length, words. Flags: the same word in names of different categories (a collision
candidate), and names longer than 16 characters (card / HUD space; the real box sizes are not measured here).

    python tools/audit/p5_names.py > docs/audit/data/p5-names.md
"""
import re, os, glob, json, subprocess
from collections import defaultdict
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, '..', '..')
CAT = {'07b_meta': 'hub upgrade', '07d_pact': 'Pact modifier', '11f_affixes': 'affix', '09b_boons': 'boon / family', '09c_combos': 'combo',
       '09d_augments': 'augment', '11_enemies': 'foe', '11c_enemies_roots': 'foe', '11e_enemies_court': 'foe', '11d_foe_variants': 'foe skin',
       '13b_forge': 'Forge ware', '11b_boss_warden': 'boss', '16r_boss_king': 'boss', '10b_variants': 'variant', '17h_ui_goals': 'goal / feat'}
names = []
for f in sorted(glob.glob(os.path.join(ROOT, 'src', '*.js'))):
    mod = os.path.basename(f)[:-3]
    if mod.startswith('01_config'): continue
    txt = open(f, encoding='utf-8').read()
    for m in re.finditer(r"\bname: '([^'$]{2,40})'", txt): names.append((m.group(1), CAT.get(mod, mod)))
    if mod == '10c_talents':
        for m in re.finditer(r"^  [a-zA-Z]+: \['([^']+)'", txt, re.M): names.append((m.group(1), 'talent'))
js = "const fs=require('fs');const C=new Function(fs.readFileSync(process.argv[1],'utf8')+';return CONFIG;')();process.stdout.write(JSON.stringify(C,(k,v)=>v===Infinity?1e9:v))"
C = json.loads(subprocess.check_output(['node', '-e', js, os.path.join(ROOT, 'src', '01_config.js')]))
for v in C['classes']['names'].values(): names.append((v, 'class'))
for k, v in C['variants']['names'].items(): names.append((v, 'variant'))
for w in ('Blade', 'Bow', 'Staff'): names.append((w, 'weapon'))
for b in C['biomes']: names.append((b['name'], 'biome')); names.append((b.get('bossName', ''), 'boss'))
for cur in ('Embers', 'Shards', 'Charge'): names.append((cur, 'currency / resource'))
seen = set(); uniq = []
for n, c in names:
    if n and (n, c) not in seen: seen.add((n, c)); uniq.append((n, c))
bycat = defaultdict(list)
for n, c in uniq: bycat[c].append(n)
words = defaultdict(set)
for n, c in uniq:
    for w in re.findall(r"[A-Za-z’']+", n):
        if len(w) > 2 and w.lower() not in ('the', 'and', 'of'): words[w.lower().rstrip('s')].add(c)
print("# P5: player-visible names (computed by `tools/audit/p5_names.py` from src/)\n")
print(f"{len(uniq)} names in {len(bycat)} categories. Category = the module the literal is in (an approximation; a module can hold UI words).\n")
print("## 1. Names per category\n\n| category | n | names |\n|---|---|---|")
for c in sorted(bycat, key=lambda c: -len(bycat[c])): print(f"| {c} | {len(bycat[c])} | {', '.join(bycat[c])} |")
print("\n## 2. A word shared by names of different categories (collision candidates)\n\n| word | categories |\n|---|---|")
for w, cs in sorted(words.items()):
    if len(cs) > 1: print(f"| {w} | {', '.join(sorted(cs))} |")
print("\n## 3. Names longer than 16 characters\n\n" + ', '.join(f"{n} ({len(n)}, {c})" for n, c in uniq if len(n) > 16))
print("\n# complete")
