#!/usr/bin/env python3
# Night 2026-11-18b, topic 2 (decision 028): Ember income, the hub buyout point, Ember door value, Pact levels from playtests/.
# Usage: python -I tools/audit/n18b_t2_econ.py <repo root>   (read-only)
import json, glob, os, re, statistics as st, sys
from collections import defaultdict
ROOT=sys.argv[1]
def vkey(v): return tuple(int(x) for x in re.findall(r'\d+', v or '0'))
def player(f):
    b=os.path.basename(f)
    for k,v in (('kolega2','friend2'),('kolega','friend'),('michal','michal'),('maciej','maciej')):
        if k in b: return v
runs={}
for f in sorted(glob.glob(os.path.join(ROOT,'playtests','*.json'))):
    if 'lab' in os.path.basename(f): continue
    for r in json.load(open(f))['runs']:
        if r.get('bot') or r.get('lab'): continue
        runs[(player(f),r.get('date'))]=r
byp=defaultdict(list)
for (p,d),r in runs.items(): byp[p].append((d,r))
for p in byp: byp[p].sort(key=lambda t:t[0] or '')
# Ember door take rate per player, and Michal before/after hub buyout (hub >= 7080 at start)
UPCOST={'vigor':[40,120,240],'might':[50,150,300],'swiftness':[60,180],'quickdash':[60,180],'secondchance':[500],'fortune':[100,300],'arsenal':[150],'sorcery':[150],'augury':[250,600],'exile':[300,800],'purse':[150,400,800],'stock':[1200]}
hub=lambda up: sum(sum(UPCOST[k][:n]) for k,n in (up or {}).items() if k in UPCOST)
for p,xs in byp.items():
    st_=defaultdict(lambda:[0,0])
    for d,r in xs:
        if vkey(r.get('v'))<(0,97,40): continue
        phase='hub>=5000' if hub(r.get('upgrades'))>=5000 else 'hub<5000'
        for x in r.get('rooms') or []:
            if not x: continue
            ds=x.get('doors') or []
            if 'embers' in ds:
                st_[phase][0]+=1
                t=x.get('took')
                if isinstance(t,int) and 0<=t<len(ds) and ds[t]=='embers': st_[phase][1]+=1
    print(p, dict(st_))
# cumulative kept since v4 reset (0.97.18) for maciej
for p in ('maciej','michal'):
    tot=sum((r.get('kept') or 0) for d,r in byp[p] if vkey(r.get('v'))>=(0,97,18))
    print(p,'kept since 0.97.18:',tot, 'runs', sum(1 for d,r in byp[p] if vkey(r.get('v'))>=(0,97,18)))
# Michal high pact runs
for d,r in byp['michal']:
    lv=(r.get('pact') or {}).get('lv',0)
    if lv>=4:
        dmg=sum((x.get('dmg') or 0) for x in r.get('rooms') or [] if x)
        print('michal',r.get('v'),d[:10],r.get('weapon'),r.get('variant'),'lv',lv,(r.get('pact') or {}).get('ranks'),r.get('result'),round(r.get('time',0)/60,1),'min kept',r.get('kept'),'pactEmb',(r.get('pact') or {}).get('embers'),'dmg',dmg,'bossT',r.get('bossTimes'))
# share of kept from the pact multiplier and from boss multipliers: approximate
print('--- per hour, 0.97.40+, kept + pact bonus over all run time')
for p in ('maciej','michal'):
    T=0;E=0;n=0;bon=0
    for d,r in byp[p]:
        if vkey(r.get('v'))<(0,97,40) or not r.get('time'): continue
        T+=r['time']; E+=(r.get('kept') or 0)+((r.get('pact') or {}).get('embers') or 0); bon+=((r.get('pact') or {}).get('embers') or 0); n+=1
    print(p,'runs',n,'hours',round(T/3600,2),'embers',E,'pact bonus',bon,'per hour',round(E/(T/3600)))
# wins: kept+bonus by pact lv
from collections import defaultdict
w=defaultdict(list)
for p in ('maciej','michal'):
    for d,r in byp[p]:
        if vkey(r.get('v'))<(0,97,40) or r.get('result')!='win': continue
        lv=(r.get('pact') or {}).get('lv',0)
        w[lv].append(((r.get('kept') or 0)+((r.get('pact') or {}).get('embers') or 0), r['time']/60))
for lv,xs in sorted(w.items()):
    print('win lv',lv,'n',len(xs),'banked median',st.median(x[0] for x in xs),'min median',round(st.median(x[1] for x in xs),1))
print('--- since saveVersion 5 (0.97.29)')
for p in ('maciej','michal'):
    xs=[r for d,r in byp[p] if vkey(r.get('v'))>=(0,97,29)]
    E=sum((r.get('kept') or 0)+((r.get('pact') or {}).get('embers') or 0) for r in xs)
    T=sum(r.get('time') or 0 for r in xs)/3600
    vars_=sorted(set(str(r.get('variant')) for r in xs))
    print(p,'runs',len(xs),'banked',E,'hours',round(T,2),'variants played',vars_, 'last',max((r.get('v') for r in xs),key=vkey))
