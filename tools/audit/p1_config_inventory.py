#!/usr/bin/env python3
"""Audit P1 (HD-088), topic 8: an inventory of src/01_config.js by system, with the provenance words its own comments carry.

Groups: every top-level key of CONFIG (and CONFIG.kiln / thorn / court / king, added lower in the file); `enemies`, `boss`, `boons`,
`variants`, `talents`, `pact` and `meta` are split one level deeper (one group per foe, boon block, variant...).
Per group: source lines, numeric literals outside comments (a rough count of tunable numbers: array items count one each, version
numbers inside comments do not count), and how many of its lines carry a provenance word in their comment:
  human   "Maciej", "playtest", "his run(s)", "log(s)", "Michał", "friend"
  bot     "bot"
  calc    "calc", "comput", "DPS", "= ... /s" style arithmetic words ("per second", "sum", "average")
  guess   "guess", "by eye", "council", "median"
  none    a line with numbers and no such word
A line can carry several words. This is a FIRST PASS from comments only: a number with no comment is not thereby unfounded, and
"Maciej" in a comment often means "he asked for it", not "measured on his runs". The grades in docs/audit/data/p1-config-evidence.md
are set by reading the sources; this table says where to look and how much there is.

    python tools/audit/p1_config_inventory.py > docs/audit/data/p1-config-inventory.md     (also writes p1-config-inventory.csv next to it)
"""
import re, os, sys, csv, io

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
SRC = io.open(os.path.join(ROOT, 'src', '01_config.js'), encoding='utf-8').read().split('\n')
SPLIT = {'enemies', 'boss', 'boons', 'variants', 'talents', 'pact', 'meta', 'run', 'waves'}
TAGS = {
    'human': re.compile(r'Maciej|playtest|his runs?|\blogs?\b|Micha|friend', re.I),
    'bot': re.compile(r'\bbots?\b', re.I),
    'calc': re.compile(r'calc|comput|\bDPS\b|per second|/s\b|\bsum\b|average', re.I),
    'guess': re.compile(r'guess|by eye|council|median', re.I),
}
NUM = re.compile(r'(?<![\w.#\'"-])-?\d+(?:\.\d+)?(?![\w\'"])')

def split_comment(line):
    # the first // outside a string starts the comment (CONFIG lines hold no URLs)
    q = None
    for i, ch in enumerate(line):
        if q:
            if ch == q and line[i - 1] != '\\': q = None
        elif ch in '\'"`': q = ch
        elif ch == '/' and line[i:i + 2] == '//': return line[:i], line[i + 2:]
    return line, ''

groups = []   # [name, [line numbers]]
cur = None; top = None
def start(name):
    global cur
    cur = [name, []]; groups.append(cur)
for n, line in enumerate(SRC, 1):
    code, _ = split_comment(line)
    m = re.match(r'^(?:const CONFIG = \{|CONFIG\.(\w+) = \{|Object\.assign\(CONFIG\.(\w+), \{)', line)
    if m:
        top = m.group(1) or m.group(2) or 'CONFIG'
        if m.group(1): start(m.group(1))
        else: cur = None
        if not m.group(1): continue
    if re.match(r'^const COLORS|^COLORS\.', line): top = None; cur = None
    if top is None: continue
    m1 = re.match(r'^  (\w+): ', line)                       # a top-level key of CONFIG, or a foe inside Object.assign(CONFIG.enemies
    m2 = re.match(r'^    (\w+): ', line)
    if top == 'CONFIG' and m1: sec = m1.group(1); start(sec); cur.append(sec)
    elif top == 'enemies' and m1: start('enemies.' + m1.group(1))
    elif top == 'CONFIG' and m2 and cur and len(cur) > 2 and cur[2] in SPLIT:
        sec = cur[2]; start(sec + '.' + m2.group(1)); cur.append(sec)
    if cur is not None: cur[1].append(n)

rows = []
for g in groups:
    name, lines = g[0], g[1]
    nums = 0; tag = {k: 0 for k in TAGS}; none = 0; numlines = 0
    for n in lines:
        code, com = split_comment(SRC[n - 1])
        k = len(NUM.findall(code))
        if not k: continue
        nums += k; numlines += 1
        hit = [t for t, rx in TAGS.items() if rx.search(com)]
        for t in hit: tag[t] += 1
        if not hit: none += 1
    if nums: rows.append({'group': name, 'first_line': lines[0], 'lines': len(lines), 'numbers': nums, 'lines_with_numbers': numlines, **tag, 'none': none})

# merge groups that share a name (a section header line and its split children keep their own rows)
out_csv = os.path.join(ROOT, 'docs', 'audit', 'data', 'p1-config-inventory.csv')
with io.open(out_csv, 'w', encoding='utf-8', newline='') as f:
    w = csv.DictWriter(f, fieldnames=list(rows[0].keys())); w.writeheader(); w.writerows(rows); f.write('# complete\n')

tops = {}
for r in rows:
    t = r['group'].split('.')[0]
    a = tops.setdefault(t, {'groups': 0, 'numbers': 0, 'lines_with_numbers': 0, 'human': 0, 'bot': 0, 'calc': 0, 'guess': 0, 'none': 0})
    a['groups'] += 1
    for k in a:
        if k != 'groups': a[k] += r[k]
print("# P1: CONFIG inventory (computed by `tools/audit/p1_config_inventory.py` from `src/01_config.js`)\n")
tot = sum(r['numbers'] for r in rows); tl = sum(r['lines_with_numbers'] for r in rows)
print(f"{tot} numeric literals on {tl} lines in {len(rows)} groups. Comment words are a first pass, not a grade (see the script header). "
      "Per-group rows: `p1-config-inventory.csv`.\n")
print("| section | groups | numbers | lines with numbers | human word | bot word | calc word | guess word | no provenance word |")
print("|---|---|---|---|---|---|---|---|---|")
for t, a in sorted(tops.items(), key=lambda kv: -kv[1]['numbers']):
    print(f"| {t} | {a['groups']} | {a['numbers']} | {a['lines_with_numbers']} | {a['human']} | {a['bot']} | {a['calc']} | {a['guess']} | {a['none']} ({100 * a['none'] // max(1, a['lines_with_numbers'])}%) |")
T = {k: sum(a[k] for a in tops.values()) for k in ('human', 'bot', 'calc', 'guess', 'none')}
print(f"| **all** | {len(rows)} | {tot} | {tl} | {T['human']} | {T['bot']} | {T['calc']} | {T['guess']} | {T['none']} ({100 * T['none'] // tl}%) |")
print("\n# complete")
