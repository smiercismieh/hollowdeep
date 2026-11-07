import json,sys,collections,statistics as st
B=['crypt','cinder','root','court']
def load(p):
    try: return json.load(open(p))
    except Exception as e: return {}
A=load('outA/results.json'); O=load('outO/results.json'); F=load('outF/results.json'); C=load('outC/results.json')
def by(R,key):
    out=collections.OrderedDict()
    for k,v in R.items():
        if '__' not in k or 'err' in v: continue
        n,b=k.split('__'); out.setdefault(n,{})[b]=v
    return out
print('## solo (peak frame): energy | p95Y | contrast | redFrac | life s   per biome crypt/cinder/root/court')
for n,d in by(A,'').items():
    row=[]
    for b in B:
        v=d.get(b); 
        if not v: row.append('-'); continue
        p=v['peak']; row.append(f"{p['energy']:>5}|{p['p95Y']:.2f}|{p['contrast']:>4}|{p['redFrac']:.2f}|{v['life']}")
    print(f"{n:18s} "+'  '.join(row))
print('\n## foe reference')
for n,d in by(F,'').items():
    print(f"{n:18s} "+'  '.join(f"{b}:{v['peak']['energy']}|{v['peak']['p95Y']}|{v['peak']['contrast']}|{v['peak']['redFrac']}" for b,v in d.items() if v.get('peak')))
print('\n## crowd occlusion (worst frame near the player): nearLeft | nearCovered | nearLost ; whole roi signalLeft')
for n,d in by(O,'').items():
    print(f"{n:22s} "+'  '.join(f"{b[:4]}:{v['worst']['nearLeft']}|{v['worst']['nearCovered']}|{v['worst']['nearLost']}|{v['worst']['signalLeft']}" for b,v in d.items() if 'worst' in v))
