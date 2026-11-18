#!/usr/bin/env python3
"""Summarise exported Hollowdeep run logs (hub -> Export log), so a playtest can be read without
opening the JSON. Usage: python tools/logsum.py [--perf] log1.json [log2.json ...]
Runs are de-duplicated by date. Log 2 fields (0.97.06+: dealt, heal, ev, killsBy, hpMin, fight)
are shown when present; older runs show what they have.
Frame times (0.97.17+, room.perf + run env): a short block per run (whole run, the worst rooms);
--perf prints every room."""
import json, sys

BOSS = {0: 'Warden', 1: 'Kiln', 2: 'Thornmother', 3: 'King'}

def fmt_t(s):
    return f"{int(s // 60)}:{int(s % 60):02d}"

def top(d, n=6):
    return ', '.join(f"{k} {round(v)}" for k, v in sorted(d.items(), key=lambda kv: -kv[1])[:n])

ROOM = {'combat': 'ch', 'boss': 'boss', 'interlude': 'thr'}

def room_name(x):
    k = x.get('kind', '?')
    return f"b{x['b']} " + (f"ch{x['ch']}" if k == 'combat' else ROOM.get(k, k))

def perf_line(x):
    f = x['perf']
    if 'n' not in f:
        return f"{room_name(x):9} only gaps ({f.get('gap')})"
    return (f"{room_name(x):9} {f['fps']:6.1f} fps  worst 1 s {f.get('low', '-'):>5}  ms p50/p95/p99/max "
            f"{f['p50']}/{f['p95']}/{f['p99']}/{f['max']}  >25 ms {f['slow']}  >50 ms {f['stall']}  "
            f"cpu {f['cpu']} (p95 {f['cpu95']})  peak foes {f['ent']} fx {f['fx']} shots {f['shots']}"
            + (f"  gaps {f['gap']}" if f.get('gap') else '')
            + (f"  cpu max {f['cpuMax']}" if 'cpuMax' in f else '')
            + (f"  tinted max {f['tintMax']} avg {f['tint']}" if 'tintMax' in f else '')
            + ''.join(f"\n{'':14}long frame t={s['t']}s {s['ms']} ms (JS {s['cpu']}{', tick ' + str(s['tk']) if 'tk' in s else ''})"
                      + (f" boss {s['st']}" if s.get('st') else '') + (' FIRST' if s.get('fresh') else '')
                      + (f" new foes {','.join(s['newFoes'])}" if s.get('newFoes') else '') + (' hitstop' if s.get('hs') else '')
                      + f" fx {s['fx']} shots {s['sh']} foes {s['n']}" + (f" tinted {s['tint']}" if 'tint' in s else '') for s in f.get('sl', [])))

def perf_block(r, full):
    rooms = [x for x in r['rooms'] if x.get('perf') and 'n' in x['perf']]
    if not rooms:
        return
    env = r.get('env') or {}
    n = sum(x['perf']['n'] for x in rooms)
    secs = sum(x['perf']['n'] / x['perf']['fps'] for x in rooms)
    p50s = sorted(x['perf']['p50'] for x in rooms)
    stalls = sum(x['perf']['stall'] for x in rooms); slow = sum(x['perf']['slow'] for x in rooms)
    hz = round(1000 / p50s[len(p50s) // 2]) if p50s[len(p50s) // 2] else 0
    print(f"   perf: {n / secs:.1f} fps over {fmt_t(secs)} of play, typical frame {p50s[len(p50s) // 2]} ms (~{hz} Hz), "
          f">25 ms {slow} frames, >50 ms {stalls}")
    if env:
        print(f"     gpu {env.get('gpu') or '?'} | dpr {env.get('dpr')} canvas {env.get('cw')}x{env.get('ch')} cores {env.get('cores')}"
              + (f" | screen ~{env['hz']} Hz" if env.get('hz') else '') + (f", frame cap {env['cap']}" if env.get('cap') else ''))
    if full:
        for x in rooms:
            print('     ' + perf_line(x))
    else:
        worst = sorted(rooms, key=lambda x: (x['perf'].get('low') or x['perf']['fps']))[:4]
        print('     worst rooms (by worst second):')
        for x in worst:
            print('       ' + perf_line(x))

def main(paths, full=False):
    runs = {}
    for p in paths:
        with open(p, encoding='utf-8') as f:
            for r in json.load(f).get('runs', []):
                runs[r['date']] = r
    bench = [r for r in runs.values() if (r.get('lab') or {}).get('mode') == 'bench']   # 0.97.26: Lab bench scenes, as a table at the end
    DOORS = {}   # 0.97.72 (HD-026): door choices with an upgrade door in them, over every run
    for r in sorted(runs.values(), key=lambda r: r['date']):
        if r.get('time', 0) < 30 or r in bench:
            continue   # quick quits / abandons
        print(f"\n== {r['date'][:16]}  v{r['v']}  {r['weapon']}  {r['result']}  {fmt_t(r['time'])}  "
              f"rooms {r.get('chambers')}  boons {len(r.get('boons', []))}  embers {r.get('embers')}  log {r.get('log', 1)}")
        if r.get('killedBy'):
            print(f"   killed by: {r['killedBy']}")
        if r.get('lab'):   # 0.97.26: a Lab run (stage, HP on arrival, build source and the set-up build)
            lb = r['lab']
            print(f"   LAB {lb.get('stage')}  HP {round(100 * (lb.get('hp') or 1))}%  build {lb.get('src')}: {' '.join(lb.get('build', []))}")
        pc = r.get('pact') or {}
        if pc.get('lv'):   # 0.97.23: the Pact of the run (absent / lv 0 = the plain game)
            ranks = ' '.join(f"{k} {v}" for k, v in sorted((pc.get('ranks') or {}).items()))
            print(f"   pact {pc['lv']}: {ranks}  (+{pc.get('embers', 0)} Embers{', NEW RECORD' if pc.get('record') else ''})")
        # 0.97.29-0.97.37 (night 2026-10-15): variant, weekly, Forge, Exile, Riposte, Volley, Glyphs, Lords III echoes
        ev = {}
        for x in r['rooms']:
            for k, v in (x.get('ev') or {}).items():
                ev[k] = ev.get(k, 0) + v
        night = []
        if r.get('variant'): night.append(f"variant {r['variant']}")
        if r.get('tal'): night.append('talents ' + ' / '.join(t or '-' for t in r['tal']))   # 0.97.74 (decision 017)
        if r.get('trial'): night.append('TRIAL (?unlock=all)')   # 0.97.64 (decision 014)
        if r.get('week'): night.append(f"WEEKLY {r['week']}")
        if ev.get('shards'): night.append(f"shards +{ev['shards']}" + (f", left {ev['shardsLeft']}" if ev.get('shardsLeft') else ''))
        fb = {k[6:]: v for k, v in ev.items() if k.startswith('forge:')}
        if fb or ev.get('forgeOpen'): night.append(f"forge opened {ev.get('forgeOpen', 0)}, bought {top(fb, 6) if fb else 'nothing'}")
        bn = [k[7:] for k in ev if k.startswith('banish:')]
        if bn: night.append('banished ' + ', '.join(bn))
        for k in ('parry', 'parryMiss', 'riposte', 'recall', 'glyph', 'glyphBlast', 'glyphFade', 'resultCopied',
                  'vanish', 'vanishFoes', 'decoyHit', 'decoyReach', 'hurtHidden', 'ambush', 'backstab',   # 0.97.65 Shade
                  'slam', 'halfSlam', 'stagger', 'quake', 'summon', 'summonCharge', 'rain'):   # 0.97.66-0.97.68 Maul, Binder, Downpour
            if ev.get(k): night.append(f"{k} {ev[k]}")
        ec = {k[5:]: v for k, v in ev.items() if k.startswith('echo:')}
        if ec: night.append('echoes ' + top(ec, 4))
        if night:
            print('   night: ' + ' · '.join(night))
        for b in range(4):
            rooms = [x for x in r['rooms'] if x['b'] == b]
            if not rooms:
                continue
            combat = [x for x in rooms if x['kind'] == 'combat']
            dmg = sum(x['dmg'] for x in combat)
            low = min([x.get('hpMin', x.get('hpOut', 0)) for x in combat] or [0])
            print(f"   biome {b}: {len(combat)} rooms, {dmg} dmg taken, lowest HP {low}")
            for x in rooms:
                if x['kind'] != 'boss' and not x.get('fight'):
                    continue
                f = x.get('fight') or {}
                who = f.get('who', BOSS.get(b, '?'))
                print(f"     {who}: {x.get('dur')} s, {x['dmg']} dmg taken"
                      + (f" ({top({k: v[1] for k, v in x['hits'].items()})})" if x['hits'] else '')
                      + (f", boss left {x['bossHpPct']}%" if x.get('bossHpPct') else ''))
                if f:
                    print(f"       phases {f.get('phases')}  dmg to boss {f.get('dmg')}")
                    print(f"       states {f.get('st')}")
                if x.get('ev'):
                    print(f"       events {x['ev']}")
                if x.get('dealt'):
                    print(f"       dealt {top(x['dealt'], 8)}")
        picks = r.get('picks') or []
        if picks:
            # 0.97.16: boon offers. '>x' = REPLACES card, '^n' = augments it carries, leading '*' = thin-pool fill
            shown = {}; rep = rep_t = fill = fill_t = carry_t = skips = 0
            for pk in picks:
                for i, c in enumerate(pk['offered']):
                    took = i == pk.get('took')
                    bid = c.lstrip('*').split(':')[0].split('/')[0]
                    if '/' not in c and '+' not in c:
                        shown[bid] = shown.get(bid, 0) + 1
                    if '>' in c:
                        rep += 1; rep_t += took; carry_t += took and '^' in c
                    if c.startswith('*'):
                        fill += 1; fill_t += took
                skips += pk.get('took') == -1
            sit = {}
            hidden = 0   # 0.97.22: offers whose REPLACES card was held back (CONFIG.boons.replaceChance)
            for x in r['rooms']:
                for k, v in (x.get('ev') or {}).items():
                    if k == 'swapHidden':
                        hidden += v
                    if k.startswith('sitOut:'):
                        sit[k[7:]] = sit.get(k[7:], 0) + v
            n = len(picks)
            print(f"   offers {n}: REPLACES {rep} shown / {rep_t} taken ({carry_t} with augments), fill {fill} / {fill_t}, skips {skips}" + (f", REPLACES held back {hidden}" if hidden else ''))
            print(f"     most shown: {top(shown, 6)}" + (f"; sat out: {top(sit, 6)}" if sit else ''))
            # 0.97.20 playtest: what was taken (rarity snowball check) and how the build ended
            kinds = {}
            for pk in picks:
                t = pk.get('took', -1)
                if t < 0:
                    continue
                c = pk['offered'][t]
                k = ('fill ' if c.startswith('*') else '') + ('augment' if ':A' in c else 'combo' if c.endswith(':X')
                     else 'upgrade' if '+' in c else 'swap' if '>' in c else 'new')
                kinds[k] = kinds.get(k, 0) + 1
            rar = {}
            for bd in r.get('boons', []):
                q = bd.split(':')[1][:1] if ':' in bd else '?'
                rar[q] = rar.get(q, 0) + 1
            augs = sum(len(bd.split('/')) - 1 for bd in r.get('boons', []))
            bosses = [x for x in r['rooms'] if x['kind'] == 'boss']
            heal = round(sum(x.get('heal', 0) for x in r['rooms']))
            print(f"     taken: {', '.join(f'{k} {v}' for k, v in sorted(kinds.items()))}")
            print(f"     end: rarity {' '.join(f'{k}{v}' for k, v in sorted(rar.items()))} (C/R/E/X=combo), augments {augs}, "
                  f"max HP at bosses {[x.get('maxHp') for x in bosses]}, healed {heal}")
        door_block(r, DOORS)
        perf_block(r, full)
    if DOORS:
        print('\n== BOON DOORS (0.97.72+, every run above): when an upgrade door stood next to a boon door, which was taken')
        for k in sorted(DOORS):
            print(f"   {k}: {DOORS[k]}")
    riposte_block([r for r in runs.values() if r not in bench])
    overlap_block([r for r in runs.values() if r not in bench])
    bench_table(bench, full)

def door_block(r, tot):
    # 0.97.72 (HD-026): 'door:<taken>|<offered, sorted>' events (room left) and the upgrade door's offers (picks with door 'upgrade')
    both = {}; seen = {}
    for x in r['rooms']:
        for k, v in (x.get('ev') or {}).items():
            if not k.startswith('door:'):
                continue
            took, offered = k[5:].split('|')
            kinds = offered.split('+')
            if 'upgrade' in kinds:
                seen['with an upgrade door'] = seen.get('with an upgrade door', 0) + v
                if 'boon' in kinds:
                    both[took] = both.get(took, 0) + v
            if took in ('boon', 'upgrade'):
                seen['took ' + took] = seen.get('took ' + took, 0) + v
    ups = [pk for pk in (r.get('picks') or []) if pk.get('door') == 'upgrade']
    if not seen and not ups:
        return
    line = f"   doors: {', '.join(f'{k} {v}' for k, v in sorted(seen.items()))}"
    if both:
        line += f"; boon door AND upgrade door on offer: took {', '.join(f'{k} {v}' for k, v in sorted(both.items()))}"
        for k, v in both.items():
            tot['boon + upgrade on offer, took ' + k] = tot.get('boon + upgrade on offer, took ' + k, 0) + v
    print(line)
    if ups:
        kinds = {}
        for pk in ups:
            t = pk.get('took', -1)
            c = pk['offered'][t] if t >= 0 else ''
            k = 'skip' if t < 0 else 'augment' if ':A' in c else ('Rare -> Epic' if c.split(':')[1].startswith('E') else 'Common -> Rare') if '+' in c else 'other'
            kinds[k] = kinds.get(k, 0) + 1
            tot['upgrade door offer, took ' + k] = tot.get('upgrade door offer, took ' + k, 0) + 1
        print(f"     upgrade door offers {len(ups)}: took {', '.join(f'{k} {v}' for k, v in sorted(kinds.items()))}")

def riposte_block(runs):
    """0.97.91 (HD-089): the calibration log's riposte rows (07g `rp`), over every run (Lab play runs included).
    press: the last Attack / Special press minus the guard's start. P2's test: most triggers at >= 0.35 s = greed; many before 0.2 s = a
    blow committed before the guard was readable (the guard lets hits through for its first `raise` s)."""
    rows = []
    for r in runs:
        for x in r.get('rooms') or []:
            for row in (x or {}).get('rp') or []:
                rows.append((r, row))
    if not rows:
        return
    print('\n== RIPOSTES (0.97.91+, HD-089): per foe, then the press time of the parried blow against the guard start (human rows only)')
    for who, name in (('K', 'King'), ('C', 'Champion'), ('O', 'Oathknight')):
        rs = [row for _, row in rows if row[0] == who]
        if not rs:
            continue
        hit = sum(1 for x in rs if x[7]); dash = sum(1 for x in rs if x[8])
        hum = [x for x in rs if x[3] is not None]
        b = [0, 0, 0, 0]
        for x in hum:
            b[0 if x[3] < 0 else 1 if x[3] < 0.2 else 2 if x[3] < 0.35 else 3] += 1
        held = sum(1 for x in hum if x[4])
        gt = sorted(x[2] for x in rs)
        print(f"   {name:10} n {len(rs):3}  hit {hit} ({round(100 * hit / len(rs))}%)  dashed {dash}  guard age median {gt[len(gt) // 2]:.2f} s"
              + (f"  | press <0: {b[0]}, 0-0.2: {b[1]}, 0.2-0.35: {b[2]}, >=0.35: {b[3]}  held string {held} of {len(hum)}" if hum else '  | no human press rows'))

def overlap_block(runs):
    """0.97.93 (audit P2 proposal B, #37 / #93): hits taken by how many other telegraphs were live (07g `ov`), per biome, human runs only."""
    by = {}
    for r in runs:
        if r.get('bot'):
            continue
        for x in r.get('rooms') or []:
            ov = (x or {}).get('ov')
            if ov:
                k = f"b{x.get('b')} {'boss' if x.get('kind') == 'boss' else 'rooms'}"
                a = by.setdefault(k, [0, 0, 0, 0])
                for i in range(4):
                    a[i] += ov[i]
    if not by:
        return
    print('\n== HITS BY OVERLAP (0.97.93+): hits taken with 0 / 1 / 2 / 3+ other telegraphs live (in wind-up or ended < 0.5 s before)')
    for k in sorted(by):
        a = by[k]; n = sum(a)
        print(f"   {k:11} {n:4} hits: {a[0]} / {a[1]} / {a[2]} / {a[3]}  ({round(100 * (n - a[0]) / n) if n else 0}% with another tell live)")

def bench_table(bench, full):
    sessions = {}
    for r in bench:
        sessions.setdefault(r['lab'].get('bench') or r['date'], []).append(r)
    for key in sorted(sessions):
        rs = sorted(sessions[key], key=lambda r: r['date'])
        env = rs[0].get('env') or {}
        print(f"\n== LAB BENCH {key[:16]}  {'quick' if rs[0]['lab'].get('quick') else 'full'}  v{rs[0]['v']}  {len(rs)} scenes  "
              f"screen ~{env.get('hz', '?')} Hz cap {env.get('cap') or 'off'}  gpu {env.get('gpu') or '?'}")
        for r in rs:
            x = r['rooms'][-1] if r.get('rooms') else None
            if not x or not x.get('perf') or 'n' not in x['perf']:
                print(f"   {r['lab'].get('scene', '?'):8} no frames"); continue
            line = perf_line(x)   # room name dropped; the long frames only with --perf
            body = line.split(' ', 2)[2].strip() if full else line.split('\n')[0].split(' ', 2)[2].strip()
            print(f"   {(r['lab'].get('scene', '?') + ('/' + r['lab']['tint'] if r['lab'].get('tint') else '')):18} {x.get('dur', 0):5.1f} s  " + body)

if __name__ == '__main__':
    if len(sys.argv) < 2:
        print(__doc__); sys.exit(1)
    args = [a for a in sys.argv[1:] if a != '--perf']
    main(args, full='--perf' in sys.argv[1:])
