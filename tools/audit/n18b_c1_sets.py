#!/usr/bin/env python3
# Night 2026-11-18b, exploratory (c) (brief 033): a model of composeWave (src/13_chambers.js) for biome 1 chamber 1: budget 13 = 2 waves (0.55 / 0.45),
# type weights and costs from CONFIG, ranged cap 1 shared across the overlapping waves, 2 swarmer packs a wave. Prints the distinct foe-type sets and
# P(two runs share the set) today and with wider pools. A model, not the game: validate against the logs (today: 74% here, 76% human, 52% bot).
# Usage: python3 -I tools/audit/n18b_c1_sets.py
import random
from collections import Counter
COST={'husk':2,'swarmer':2,'bonecaller':3,'brute':5,'hexer':4}
W={'husk':1.0,'swarmer':0.8,'bonecaller':0.8,'brute':0.6,'hexer':0.5}
RANGED={'bonecaller','hexer'}
def run(unlock, brute_cap=None, shared_cap=True, maxpacks=2, rng=random):
    budget=13; shares=[0.55,0.45]; carry=0; seen=set(); ranged_alive=0; brutes=0
    for s in shares:
        b=budget*s+carry; packs=0; ranged= ranged_alive if shared_cap else 0; lst=[]
        for _ in range(40):
            opts=[(t,W[t]) for t in unlock if COST[t]<=b and not (t in RANGED and ranged>=1) and not (t=='swarmer' and packs>=maxpacks) and not (t=='brute' and brute_cap is not None and brutes>=brute_cap) and not (t=='hexer' and ranged>=1)]
            if not opts: break
            tot=sum(w for _,w in opts); x=rng.random()*tot
            for t,w in opts:
                x-=w
                if x<=0: break
            lst.append(t); b-=COST[t]
            if t in RANGED: ranged+=1
            if t=='swarmer': packs+=1
            if t=='brute': brutes+=1
        carry=b; seen.update(lst); ranged_alive=ranged
    return frozenset(seen)
def stats(label, **kw):
    random.seed(1)
    c=Counter(run(**kw) for _ in range(20000))
    p=sum((v/20000)**2 for v in c.values())
    print(f"{label}: sets {len(c)}, P(two runs share the set) {p:.0%}, top: " + ', '.join(f"{'+'.join(sorted(k))} {v/200:.0f}%" for k,v in c.most_common(3)))
stats('today (husk, swarmer, bonecaller)', unlock=['husk','swarmer','bonecaller'])
stats('C1: hexer may replace the shooter', unlock=['husk','swarmer','bonecaller','hexer'])
stats('C5: one brute allowed', unlock=['husk','swarmer','bonecaller','brute'], brute_cap=1)
stats('C1+C5', unlock=['husk','swarmer','bonecaller','brute','hexer'], brute_cap=1)
