#!/usr/bin/env python3
"""Audit P2 (HD-088), topic 5: a reaction-time table of every foe and boss attack, from CONFIG (src/01_config.js, read through node).

Per attack: tell = the wind-up shown before damage can land (s); for bosses also phase 3, where `bossT` (src/11b_boss_warden.js:14) divides wind-ups by
`phase3Speed` (floor 60%). window = the time a player has to act once the attack can no longer follow them, at a typical distance:
  melee / area around the foe: the wind-up (damage lands at its end);
  lunge / pounce / thrust: wind-up (or the lock part of an aim) + the travel time to the player at its trigger range;
  aimed shot: the aim's lock part + flight time at the foe's mid keep distance (keepMin..keepMax);
  lobbed shot or ground mark: cast + flight / delay (the spot is fixed when the cast starts: assumed, see notes).
These are formulas on CONFIG numbers, not measured frames. Class on cue-to-damage = max(tell, window) (lunges and lobs land after their wind-up): R < 0.35 s (cannot be reacted to
from the cue alone: needs anticipation), A 0.35-0.5 s, G >= 0.5 s (bar argued in the P2 report: simple visual RT ~0.21-0.24 s, two-choice ~+50%, plus input /
display latency). Flag T = the window after the aim locks is under 0.35 s: the answer must be timed to the visible wind-up (a countdown), not reacted to the lock.
Human hit share = hits / in-range telegraphs from `p2-tells-human.md` (calibration log, 19 runs, 0.97.57-0.97.74).

    python tools/audit/p2_attacks.py > docs/audit/data/p2-attacks.md
"""
import json, os, subprocess, re, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, '..', '..')
js = "const fs=require('fs');const C=new Function(fs.readFileSync(process.argv[1],'utf8')+';return CONFIG;')();process.stdout.write(JSON.stringify(C,(k,v)=>v===Infinity?1e9:v))"
C = json.loads(subprocess.check_output(['node', '-e', js, os.path.join(ROOT, 'src', '01_config.js')]))
E, B, K, T, KG, P = C['enemies'], C['boss'], C['kiln'], C['thorn'], C['king'], C['player']
# human hit share per calibration key, parsed from the human telegraph table
hum = {}
try:
    for line in open(os.path.join(ROOT, 'docs', 'audit', 'data', 'p2-tells-human.md'), encoding='utf-8'):
        m = re.match(r'\| (.+?) \| (\d+) \| (\d+) \| (\d+) \| (\d+) \|', line)
        if m: hum[m.group(1)] = (int(m.group(3)), int(m.group(5)))
except FileNotFoundError: pass
def mid(a, b): return (a + b) / 2
rows = []
def row(grp, name, tell, window, k=None, area='', avoid='', keys=(), note=''):
    rows.append(dict(grp=grp, name=name, tell=tell, window=window, k=k, area=area, avoid=avoid, keys=keys, note=note))
pr = P['hurtRadius']
# --- biome 1
h = E['husk']; row('F1', 'Husk lunge', h['windup'], h['windup'] + h['lungeTime'] * min(1, h['attackRange'] / h['lungeDist']), area=f"lunge {h['lungeDist']} px", avoid='dash / step aside', keys=('Husk|windup', 'Mossbound Husk|windup', 'Ash Husk|windup'))
b = E['bonecaller']; d = mid(b['keepMin'], b['keepMax']); row('F1', 'Bonecaller shot', b['aimTime'], b['aimLockTime'] + d / b['projSpeed'], area=f"bolt, hit r {b['projHitRadius']}", avoid='side-step after lock', keys=('Bonecaller|aim', 'Ashcaller|aim', 'Thorncaller|aim'), note=f"{b['projSpeed']} px/s at {d:.0f} px")
r = E['brute']; row('F1', 'Brute slam', r['windup'], r['windup'], area=f"r {r['slamRadius']} round it", avoid='walk out / dash', keys=('Brute|windup', 'Slag Brute|windup', 'Barkhide Brute|windup', 'Gilded Brute|windup'))
el = E['elite']; row('F1', 'Elite slam + ring', el['windup'], el['windup'], area=f"r {el['slamRadius']} + ring to {el['ringMaxRadius']} at {el['ringSpeed']} px/s", avoid='dash through the ring (i-frames 0.18 s vs ring 16 px thick)', keys=('Elite Brute|windup', 'Elite Slag Brute|windup', 'Elite Barkhide|windup', 'Elite Gilded Brute|windup'), note='the ring keeps coming after the slam: a second, unlocked threat')
s = E['swarmer']; row('F1', 'Swarmer pounce', s['crouch'], s['crouch'] + s['pounceTime'] * min(1, s['pounceRange'] / s['pounceDist']), area=f"pounce {s['pounceDist']} px, 2 at once", avoid='dash / step aside', keys=('Swarmer|crouch', 'Spore Gnat|crouch', 'Cinder Mite|crouch', 'Ash Moth|crouch'), note='packs of 5-6, max 2 pouncing')
x = E['hexer']; row('F1', 'Hexer floor mark', x['hazardCast'], x['hazardCast'] + x['hazardDelay'], area=f"r {x['hazardRadius']} under you", avoid=f"walk out ({(x['hazardRadius'] + pr) / P['speed']:.2f} s)", keys=('Hexer|cast', 'Bloom Hexer|cast', 'Soot Hexer|cast', 'Eclipse Hexer|cast'))
# --- Warden
k = B['phase3Speed']
row('Warden', 'stomp (anti-hug)', B['stomp']['windup'], B['stomp']['windup'], k, f"r body + {B['stomp']['radiusPad']}", 'dash out / away', ("The Hollow Warden: stomp",))
row('Warden', 'sweep (+ backswing ph 2+)', B['sweep']['windup'], B['sweep']['windup'], k, f"{B['sweep']['arcDeg']} deg, {B['sweep']['range']} px", 'step out / dash', ("The Hollow Warden: sweep",), f"backswing chance {B['sweepChain']}")
row('Warden', 'charge', B['charge']['windup'], B['charge']['lockTime'] + 300 / B['charge']['speed'], k, f"line, {B['charge']['speed']} px/s", 'side-step after lock', ("The Hollow Warden: charge",), 'at 300 px')
row('Warden', 'orb burst', B['burst']['windup'], B['burst']['windup'] + 200 / B['burst']['speed'], k, f"{B['burst']['count']} orbs, ring gap {B['burst']['ringGap']} s", 'walk between orbs', ("The Hollow Warden: burst",), 'at 200 px')
row('Warden', 'slams (3 in a line)', B['slams']['windup'], B['slams']['windup'] + B['slams']['delay'], k, f"3 x r {B['slams']['radius']}", 'leave the marks', ("The Hollow Warden: slams",))
row('Warden', 'leap', B['leap']['crouch'], B['leap']['crouch'] + B['leap']['air'] - B['leap']['trackTime'], k, f"r {B['leap']['radius']}", 'move after tracking stops', (), 'tracks you for the first 0.6 s of the air time')
# --- biome 2
t = E['thrall']; row('F2', 'Thrall lunge', t['windup'], t['windup'] + t['lungeTime'], area=f"lunge {t['lungeDist']} px", avoid='dash / step aside', keys=('Cinder Thrall|windup',))
row('F2', 'Thrall / Stoker death flare', t['blastDelay'], t['blastDelay'], area=f"r {t['blastRadius']} + pool r {t['poolRadius']}", avoid=f"walk out ({(t['blastRadius'] + pr) / P['speed']:.2f} s)", keys=(), note='after your own kill: you caused it')
f = E['flarecaster']; row('F2', 'Flarecaster lob', f['castTime'], f['castTime'] + f['flightTime'], area=f"r {f['lobRadius']}", avoid=f"walk out ({(f['lobRadius'] + pr) / P['speed']:.2f} s)", keys=('Flarecaster|cast',))
w = E['bulwark']; row('F2', 'Bulwark bash', w['windup'], w['windup'] + w['bashTime'], area=f"bash {w['bashDist']} px", avoid='step aside', keys=('Bulwark|windup',))
k = K['phase3Speed']
row('Kiln', 'vent (anti-hug)', K['vent']['windup'], K['vent']['windup'], k, f"r {K['vent']['radius']}", 'dash out', ('The Kiln Colossus: vent',), f"trigger below {K['vent']['trigger']} px edge distance")
row('Kiln', 'overheat', K['overheat']['windup'], K['overheat']['windup'], k, f"r {K['overheat']['radius']}", 'dash out', ('The Kiln Colossus: overheat',))
row('Kiln', 'breath (sweeping cone)', K['breath']['windup'], K['breath']['windup'], k, f"{K['breath']['sweepDeg']} deg sweep, {K['breath']['range']} px", 'pillar / behind it', ('The Kiln Colossus: breath',))
row('Kiln', 'exhaust (behind)', K['exhaust']['windup'], K['exhaust']['windup'], k, f"{K['exhaust']['arcDeg']} deg, {K['exhaust']['range']} px", 'leave its back', ('The Kiln Colossus: exhaust',), f"after {K['exhaust']['camp']} s behind it")
row('Kiln', 'beams (spinning)', K['beams']['windup'], K['beams']['windup'], k, f"{K['beams']['count']} beams, spin {K['beams']['spin']} rad/s", 'walk with the spin', ('The Kiln Colossus: beams',))
row('Kiln', 'ember rain', K['rain']['windup'], K['rain']['windup'] + K['rain']['flight'], k, f"{K['rain']['count']} x r {K['rain']['radius']}", 'leave the marks', ('The Kiln Colossus: rain',))
row('Kiln', 'slam + fissures', K['slam']['windup'], K['slam']['windup'], k, f"r {K['slam']['radius']} + 3 fissures {K['slam']['length']} px after {K['slam']['delay']} s", 'step out, then off the lines', ('The Kiln Colossus: slam',))
row('Kiln', 'lava flood', K['flood']['windup'], K['flood']['windup'], k, f"{K['flood']['arcDeg']} deg wedge", 'leave the wedge', ())
row('Kiln', 'meltdown step (ph 3)', K['meltdown']['warn'], K['meltdown']['warn'], None, 'walls close in', 'move inward', ())
# --- biome 3
sp = E['sporecap']; row('F3', 'Sporecap cloud', sp['swell'], sp['swell'], area=f"r {sp['cloudRadius']} for {sp['cloudLife']} s", avoid=f"walk out ({(sp['cloudRadius'] + pr) / P['speed']:.2f} s)", keys=('Sporecap|swell',))
row('F3', 'Sporecap death cloud', sp['deathDelay'], sp['deathDelay'], area=f"r {sp['deathRadius']}", avoid=f"walk out ({(sp['deathRadius'] + pr) / P['speed']:.2f} s)", keys=(), note='after your own kill')
l = E['lasher']; row('F3', 'Vinelasher vine', l['aimTime'], l['aimLockTime'] + l['range'] * 0.8 / l['vineSpeed'], area=f"line {l['range']} px, then a pull", avoid='side-step after lock (or dash)', keys=('Vinelasher|aim',), note=f"vine {l['vineSpeed']} px/s")
row('F3', 'Vinelasher bite', l['biteWindup'], l['biteWindup'], area=f"r {l['biteRange']}", avoid='step back', keys=('Vinelasher|bite_w',), note='close range; often right after a pull')
st = E['stalker']; row('F3', 'Stalker pounce', st['revealTime'], st['revealLock'] + st['pounceTime'] * min(1, st['stalkRange'] / st['pounceDist']), area=f"pounce {st['pounceDist']} px from camouflage", avoid='side-step after lock', keys=('Stalker|reveal',), note='the stalker is 30% visible before the reveal')
k = T['phase3Speed']
row('Thorn', 'roots (lines)', T['roots']['windup'], T['roots']['windup'], k, f"{T['roots']['count']} lines {T['roots']['length']} px x {T['roots']['width']}", 'between the lines', ('The Thornmother: roots',))
rp = E['thornroot']['reply']; row('Thorn', 'root reply (cut a root)', rp['delay'] + rp['windup'], rp['delay'] + rp['windup'], None, f"{rp['count']} lines at you", 'side-step', (), 'answers your own cut')
row('Thorn', 'thorn ring (anti-hug)', T['ring']['windup'], T['ring']['windup'], k, f"r {T['ring']['radius']}", 'dash out', ('The Thornmother: ring',))
row('Thorn', 'seed lobs', T['seeds']['windup'], T['seeds']['windup'] + T['seeds']['flight'], k, f"{T['seeds']['count'][0]} x r {T['seeds']['radius']} + clouds", 'leave the marks', ('The Thornmother: seeds',))
row('Thorn', 'lash', T['lash']['windup'], T['lash']['lockTime'], k, f"{T['lash']['arcDeg']} deg, {T['lash']['reach']} px", 'leave the wedge before the lock or dash', ('The Thornmother: lash',), 'aim follows you until the lock; window = lock part only')
row('Thorn', 'pod lobs', T['pods']['windup'], T['pods']['windup'] + T['pods']['flight'], k, f"r {T['pods']['lobRadius']}", 'leave the marks', ('The Thornmother: pods',))
row('Thorn', 'pollen wave (ph 3)', T['bloom']['charge'], T['bloom']['charge'], None, f"wave {T['bloom']['waveSpeed']} px/s, {T['bloom']['waveThick']} px thick", 'break the petals or dash through', (), '8 s charge, visible')
# --- biome 4
o = E['oathknight']; row('F4', 'Oathknight cut 1 / cut 2', o['cuts'][0]['windup'], o['cuts'][0]['windup'], area=f"{o['arcDeg']} deg, reach {o['reach']}", avoid='step back / dash', keys=('Oathknight|cut_w',), note=f"cut 2 wind-up {o['cuts'][1]['windup']} s follows cut 1")
row('F4', 'Oathknight riposte', o['riposteWindup'], o['riposteWindup'], area=f"dash-in {o['riposteDist']} px", avoid='stop hitting the guard / dash', keys=('Oathknight|riposte_w',), note='answers your blow on its guard; turns to you until 0.12 s before (11e:114)')
la = E['lancer']; row('F4', 'Lancer thrust', la['aimTime'], la['aimLockTime'] + la['thrustTime'] * 0.7, area=f"lane {la['thrustDist']} x {la['width']*2}", avoid='leave the lane after lock', keys=('Dusk Lancer|aim',))
row('F4', 'Lancer sweep', la['sweepWindup'], la['sweepWindup'], area=f"r {la['sweepRadius']}", avoid='step out', keys=('Dusk Lancer|sweep_w',), note=f"when you are within {la['sweepTrigger']} px")
a = E['adept']; row('F4', 'Adept crescent', a['castTime'], a['castLockTime'] + mid(a['keepMin'], a['keepMax']) / a['outSpeed'], area=f"crescent out {a['range']} px and back", avoid='leave the path after lock', keys=('Crescent Adept|aim',), note='hurts on the way back too')
c = E['champion']; row('F4', 'Champion cuts (3, overhead last)', c['cuts'][0]['windup'], c['cuts'][1]['windup'], area=f"{c['arcDeg']} deg, reach {c['reach']} + floor line {c['overhead']['waveLen']} px", avoid='back off after cut 1', keys=('Sunsworn Champion|cut_w',), note='window = cut 2 wind-up (chained)')
row('F4', 'Champion riposte', c['riposteWindup'], c['riposteWindup'], area=f"dash-in {c['riposteDist']} px", avoid='stop hitting the guard', keys=('Sunsworn Champion|riposte_w',), note='answers your blow on its guard')
row('F4', 'Champion lunge', c['lunge']['windup'], c['lunge']['lockTime'] + c['lunge']['time'] * 0.8, area=f"lane {c['lunge']['dist']} px", avoid='leave the lane after lock', keys=('Sunsworn Champion|lunge_w',))
row('F4', 'Champion sun flare', c['flare']['windup'], c['flare']['windup'], area=f"r {c['flare']['radius']}", avoid='dash out', keys=('Sunsworn Champion|flare_w',))
row('F4', 'Court sunshaft', C['court']['shafts']['kindle'], C['court']['shafts']['kindle'], area=f"r {C['court']['shafts']['radius']}, drifts {C['court']['shafts']['speed']} px/s", avoid='walk out', keys=())
k = KG['phase3Speed']; w = KG['combo']['windups']
row('King', 'combo cut 1 (opener)', w[0], w[0], k, f"{KG['combo']['arcDeg']} deg, reach {KG['combo']['reach']}", 'back off / dash', ('The Eclipsed King: combo',), 'all cuts share one key in the log')
row('King', 'combo cuts 2-5 (chained)', min(w[1:]), min(w[1:]), k, f"wind-ups {w[1:]}", 'leave reach after cut 1', ('The Eclipsed King: combo',), 'chained: the opener is the tell for the chain')
row('King', 'riposte', KG['guard']['riposteWindup'], KG['guard']['riposteWindup'], k, f"dash-in {KG['guard']['riposteDist']} px", 'stop hitting the guard', ('The Eclipsed King: riposte',), 'answers your blow on its guard (guard held 1.1-1.4 s)')
row('King', 'lunge', KG['lunge']['windup'], KG['lunge']['lockTime'] + KG['lunge']['time'] * 0.6, k, f"lane {KG['lunge']['dist']} x {KG['lunge']['width']*2}", 'leave the lane after lock', ('The Eclipsed King: lunge',))
row('King', 'lunge spin (ph 2+)', KG['lunge']['spinWindup'], KG['lunge']['spinWindup'], k, f"r {KG['lunge']['spinRadius']}", 'stay out of reach after the lunge', ('The Eclipsed King: spin',), 'follows the lunge')
row('King', 'sunwave (ph 2+)', KG['sunwave']['windup'], KG['sunwave']['windup'] + 250 / KG['sunwave']['speed'], k, f"{KG['sunwave']['count']} waves", 'walk between', ('The Eclipsed King: sunwave',), 'at 250 px')
row('King', 'pillars (ph 2+)', KG['pillars']['windup'], KG['pillars']['windup'] + KG['pillars']['delay'], k, f"{KG['pillars']['count']} x r {KG['pillars']['radius']}", 'leave the marks', ('The Eclipsed King: pillars',))
row('King', 'crescents (ph 3)', KG['crescents']['windup'], KG['crescents']['windup'], k, '2 crescents', 'walk between', ('The Eclipsed King: crescent',))
row('King', 'rend (ph 3)', KG['rend']['windup'], KG['rend']['windup'], k, f"{KG['rend']['count']} lanes {KG['rend']['len']} x {KG['rend']['width']}", 'leave the lanes', ('The Eclipsed King: rend',), f"he vanishes {KG['rend']['vanish']} s first")
# --- Pact
af = C['pact']['affix']
row('Pact', 'Anointed volatile (death blast)', af['volatile']['delay'], af['volatile']['delay'], area=f"r {af['volatile']['radius']}", avoid='walk out', keys=(), note='after your own kill')
row('Pact', 'Anointed mortar', af['mortar']['charge'], af['mortar']['charge'] + af['mortar']['flight'], area=f"r {af['mortar']['radius']}", avoid='walk out', keys=())
row('Pact', 'Lords III echo', C['pact']['lords']['echo']['cue'], C['pact']['lords']['echo']['cue'], area="a donor boss's attack", avoid="as the donor's attack (+0.15 s tell)", keys=(), note='cue ring 0.7 s; every 14 s')

def cls(v): return 'R' if v < 0.35 else ('A' if v < 0.5 else 'G')
print("# P2: reaction-time table (computed by `tools/audit/p2_attacks.py` from CONFIG; formulas in the script header)\n")
print("Times in s. ph3 = phase 3 of a boss (wind-ups / `phase3Speed`). Class on the tell: R < 0.35, A 0.35-0.5, G >= 0.5; T = post-lock window under 0.35 s (see header).")
print("Human = hits / in-range telegraphs in 19 human runs (all keys of that attack summed); '-' = not logged as a telegraph.\n")
print("| group | attack | tell | tell ph3 | window | window ph3 | class (ph3) | area | avoid | human hit / in range | note |\n|---|---|---|---|---|---|---|---|---|---|---|")
out = []
for r in rows:
    w3 = r['window'] / r['k'] if r['k'] else None; t3 = r['tell'] / r['k'] if r['k'] else None
    ir = sum(hum.get(k, (0, 0))[0] for k in r['keys']); hh = sum(hum.get(k, (0, 0))[1] for k in r['keys'])
    hs = f"{hh} / {ir} ({hh / ir:.0%})" if ir else '-'
    c = cls(max(r['tell'], r['window'])) + (f" ({cls(max(t3, w3))})" if t3 is not None else '') + (' T' if min(r['window'], w3 or 9) < 0.35 and r['window'] < r['tell'] else '')
    out.append((r, c))
    print(f"| {r['grp']} | {r['name']} | {r['tell']:.2f} | {t3:.2f} | {r['window']:.2f} | {w3:.2f} | {c} | {r['area']} | {r['avoid']} | {hs} | {r['note']} |" if w3 is not None else
          f"| {r['grp']} | {r['name']} | {r['tell']:.2f} | - | {r['window']:.2f} | - | {c} | {r['area']} | {r['avoid']} | {hs} | {r['note']} |")
n = len(rows); red = [r['grp'] + ' ' + r['name'] for r, c in out if 'R' in c]; amb = [r['grp'] + ' ' + r['name'] for r, c in out if 'A' in c and 'R' not in c]
tim = [r['grp'] + ' ' + r['name'] for r, c in out if c.endswith(' T')]
print(f"\n{n} attacks. R (in any phase): {len(red)}: {', '.join(red)}.\n\nA (worst phase): {len(amb)}: {', '.join(amb)}.\n\nT: {len(tim)}: {', '.join(tim)}.")
print("\n# complete")
