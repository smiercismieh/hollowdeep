#!/usr/bin/env python3
"""Audit P1b (HD-088), topic 8: where the docs say why a system's numbers are what they are.

For each system (a regex of its CONFIG keys and in-game names), list:
  - CHANGELOG versions whose entry mentions the system (newest first), with the lines that also carry a provenance word
    (human: Maciej / log / playtest / Michał / friend / run(s) of; bot: bot / botbatch / --balance / seeds; calc: computed / DPS / TTK / calc;
     guess: guess / by eye / council / median);
  - decisions, KNOWN_ISSUES rows and PLAYTESTS headings that mention it.
This is a reading aid. The grades in docs/audit/data/p1-config-evidence.md are set by reading these hits, not by counting them.

    python tools/audit/p1_evidence_trace.py [system ...] > scratch.txt
"""
import re, os, sys, io, glob

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
def rd(p): return io.open(os.path.join(ROOT, p), encoding='utf-8').read()

SYSTEMS = {
 'player':    r'CONFIG\.(player|dash|feel)\b|\bdash (cooldown|distance|i-?frames)|iframe|max ?HP\b|base HP',
 'blade':     r'CONFIG\.blade|\bBlade\b(?! ·)|swing armou?r|riposte',
 'bow':       r'CONFIG\.bow|\bBow\b|Longbow',
 'staff':     r'CONFIG\.staff|\bStaff\b',
 'f1foes':    r'husk|bonecaller|\bbrute|elite\b|swarmer|hexer',
 'f1boss':    r'CONFIG\.boss|Warden|first boss|boss\.(hp|stomp|sweep|charge|burst|slams|summon|leap)',
 'waves':     r'CONFIG\.waves|threeWaveBudget|waveGap|minWaveTime|spawnTelegraph|\bwaves?\b',
 'biomes':    r'CONFIG\.biomes|biome (hp|dmg|scal)|hpMult|dmgMult',
 'kiln':      r'CONFIG\.kiln|\bKiln\b|thrall|stoker|flarecaster|bulwark',
 'thorn':     r'CONFIG\.thorn|Thornmother|sporecap|lasher|stalker|thornroot|broodpod|thornpetal',
 'court':     r'CONFIG\.court|oathknight|lancer|adept\b|champion|Oathknight|Lancer|Adept|Champion',
 'king':      r'CONFIG\.king|\bKing\b',
 'run':       r'CONFIG\.run|door3Chance|fountain|rewardWeights|maxHpGain|deathKeep|bossEmberMult|killEmberMult|pickupRadius|rerolls?',
 'boonrar':   r'rarit|rareGain|epicGain|upgradeChance|epicUpgrade|boons\.tiers|tier [IVX]+',
 'boonfx':    r'hoarfrost|updraft|reaping|soulDrain|soul drain|lastStand|bloodletting|chainRange|maxSlow|wakeSpacing|passive',
 'burn':      r'\bburn\b|burnTick|burnStack',
 'augments':  r'augment|boons\.aug\b|augmentChance',
 'combos':    r'combo',
 'doors':     r'boon doors?|boons\.doors|door rewards?',
 'metaupg':   r'meta\.upgrades|hub upgrade|vigou?r|Augury|Exile|Purse|upgrades? (price|cost)',
 'forge':     r'CONFIG\.forge|\bForge\b|Shards?\b',
 'pactmods':  r'hardHits|relentless|\bhorde\b|drought|scarce|deadline|emberPerPoint|Hard Hits|Relentless|Horde|Drought|Scarce|Deadline',
 'lords':     r'pact\.lords|Lords|echo',
 'affix':     r'anointed|affix|Anointed',
 'pactgate':  r'pactGate|Pact gate|Pact rank',
 'week':      r'CONFIG\.week|Weekly',
 'goalsfeats':r'CONFIG\.(goals|feats)|\bFeats?\b|goal grid|\bGoals?\b',
 'unlocks':   r'variants\.unlock|unlock (price|cost)|unlocks? at',
 'rogue':     r'rogue|Rogue',
 'bastion':   r'bastion|Bastion',
 'maul':      r'\bmaul|Maul',
 'summoner':  r'summoner|Summoner|demon',
 'rain':      r'\brain\b|Rain\b',
 'volley':    r'volley|Volley',
 'glyphs':    r'glyphs?|Glyphs?',
 'shade':     r'\bshade|Shade|decoy',
 'binder':    r'binder|Binder',
 'talents':   r'talent|CONFIG\.talents',
}
PROV = {
 'human': re.compile(r"Maciej'?s? (run|log|playtest|report|impression|felt|said|pick)|\blogs?\b|playtest|Micha|friend|his runs?", re.I),
 'bot':   re.compile(r'\bbot\b|botbatch|--balance|\bseeds?\b|\bpersona', re.I),
 'calc':  re.compile(r'\bcomputed\b|\bcalc|\bDPS\b|\bTTK\b|per second|combosim|offersim', re.I),
 'guess': re.compile(r'guess|by eye|council|median', re.I),
}
def tags(s): return ''.join(k[0] for k, r in PROV.items() if r.search(s))

def changelog():
    out, cur, body = [], None, []
    for line in rd('docs/CHANGELOG.md').split('\n'):
        m = re.match(r'## (\S+)(.*)', line)
        if m:
            if cur: out.append((cur, body))
            cur, body = (m.group(1), m.group(2).strip()), []
        elif cur: body.append(line)
    if cur: out.append((cur, body))
    return out

def main(names):
    cl = changelog()
    decs = sorted(glob.glob(os.path.join(ROOT, 'docs/decisions/*.md')))
    ki = rd('docs/KNOWN_ISSUES.md').split('\n')
    for name in names:
        rx = re.compile(SYSTEMS[name])
        print(f'\n######## {name}  /{SYSTEMS[name]}/')
        hits = [(v, b) for v, b in cl if rx.search(v[1]) or any(rx.search(l) for l in b)]
        print(f'CHANGELOG: {len(hits)} versions: ' + ' '.join(v[0] for v, _ in hits))
        for (v, title), body in hits[:14]:
            lines = [l.strip() for l in body if rx.search(l) and tags(l)]
            if not lines and not rx.search(title): continue
            print(f'  [{v}] {title[:140]}')
            for l in lines[:3]: print(f'     {tags(l):4} {l[:230]}')
        d = [os.path.basename(p)[:28] for p in decs if rx.search(io.open(p, encoding='utf-8').read())]
        print('DECISIONS: ' + ', '.join(d))
        k = [l[:170] for l in ki if rx.search(l) and re.match(r'\s*\d+\.|\|\s*#?\d+', l)]
        print(f'KNOWN_ISSUES rows: {len(k)}')
        for l in k[:6]: print('   ' + l)

if __name__ == '__main__':
    main(sys.argv[1:] or list(SYSTEMS))
