#!/usr/bin/env python3
"""Cheap lints for rules that used to live only in CLAUDE.md prose (audit P7, decision 027 Q33, HD-090; Maciej 2026-11-18: yes).

Usage: python tools/lint.py          -> prints every finding, exit 1 if any
       (also run by `python tools/build.py --check`)

Rules
  L1 mid-line comment: on a line with code before it, a `//` comment followed by text that looks like code that was meant to run
     (`key: value,` or a call/statement ending in `;`). Everything after `//` is dropped, so the code after it silently
     does nothing (0.81: the Stalker's pounce; 0.97.75-0.97.88: the Maul's slam rim, #180).
  L2 hostile-array truncation: `G.projectiles / G.hazards / G.rings / G.firePools / G.zones` emptied or cut directly
     (`.length = `, `.splice(`, `= []`) outside the allowed functions. Gameplay code calls clearHostiles(); flushClears()
     applies it between update passes (direct truncation inside an update loop crashes).

A documented data shape that only looks like code goes in L1_ALLOWED (two today); `// lint-ok: L1` / `// lint-ok: L2` at the end of a line
also opts out (none exist).
Comments and strings are found by a small tokenizer, so `//` inside a string ('http://') is not a comment.
"""
import os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'src')

# L2: the only places allowed to write the hostile arrays' length (audit P7 3.2)
L2_ALLOWED = {
    ('07_state.js', 'clearRoomEntities'),                    # the room reset
    ('08_fx.js', 'flushClears'),
    ('12_projectiles.js', 'updateProjectiles'), ('12_projectiles.js', 'updateHazards'), ('12_projectiles.js', 'updateRings'),
    ('12_projectiles.js', 'updateFirePools'), ('12_projectiles.js', 'updateZones'),   # the in-place compaction at the end of each update pass
}
HOSTILE = r'G\.(projectiles|hazards|rings|firePools|zones)'
L2_RE = re.compile(HOSTILE + r'\s*(\.length\s*=(?!=)|\.splice\s*\(|=\s*\[\s*\])')

# L1: documented data shapes that look like code on purpose (file, text in the comment); add a line here, not a marker in src/
L1_ALLOWED = [
    ('02_utils.js', 'entries: [[item, weight], ...]'),
    ('07d_pact.js', 'feats[weapon] = { c: [4 boss clean kills]'),
]
# L1: code-looking text after `//`
L1_KEYVAL = re.compile(r"(^|[,{]\s*)[a-z_$][\w$]*\s*:\s*(-?\d[\d.]*|\[[^\]]*\]|\{[^}]*\}|true|false|null)\s*[,}]")   # `key: 1,` `key: [..],` (a CONFIG entry)
L1_STMT = re.compile(r"\b[A-Za-z_$][\w$]*(\.[A-Za-z_$][\w$]*)+\s*\([^()]*\)\s*;")   # `ctx.stroke();` `G.x.push(...);` (a call statement)


def split_comment(line, state):
    """Return (code, comment, state). `state` carries an open block comment or template string across lines."""
    i, n, code = 0, len(line), []
    while i < n:
        c = line[i]
        if state == 'block':
            j = line.find('*/', i)
            if j < 0: return ''.join(code), None, 'block'
            i, state = j + 2, None; continue
        if state == 'tpl':
            if c == '\\': i += 2; continue
            if c == '`': state = None
            i += 1; continue
        if c in '\'"':
            j = i + 1
            while j < n and line[j] != c:
                j += 2 if line[j] == '\\' else 1
            code.append(line[i:j + 1]); i = j + 1; continue
        if c == '`': state = 'tpl'; i += 1; continue
        if line.startswith('/*', i): state = 'block'; i += 2; continue
        if line.startswith('//', i): return ''.join(code), line[i + 2:], state
        if c == '/' and i + 1 < n:   # a regex literal after an operator: skip to its end so `//` inside it is not a comment
            prev = ''.join(code).rstrip()[-1:]
            if prev in ('', '(', ',', '=', ':', '[', '!', '&', '|', '?', '{', '}', ';'):
                j = i + 1
                while j < n and line[j] != '/':
                    j += 2 if line[j] == '\\' else 1
                if j < n: code.append(line[i:j + 1]); i = j + 1; continue
        code.append(c); i += 1
    return ''.join(code), None, state


FUNC_RE = re.compile(r'^\s*(?:async\s+)?function\s+([A-Za-z_$][\w$]*)|^\s*(?!(?:if|for|while|switch|catch|else|return)\b)([A-Za-z_$][\w$]*)\s*\([^)]*\)\s*\{\s*$')


def lint():
    out = []
    order = [l.strip() for l in open(os.path.join(SRC, 'ORDER.txt'), encoding='utf-8') if l.strip() and not l.startswith('#')]
    files = [f for f in order if f.endswith('.js')] + sorted(f for f in os.listdir(os.path.join(SRC, 'wiki')) if f.endswith('.js'))
    for f in files:
        p = os.path.join(SRC, f) if os.path.exists(os.path.join(SRC, f)) else os.path.join(SRC, 'wiki', f)
        state, fn = None, None
        for no, line in enumerate(open(p, encoding='utf-8'), 1):
            m = FUNC_RE.match(line)
            if m and not line.startswith(' ' * 6): fn = m.group(1) or m.group(2)
            code, com, state = split_comment(line.rstrip('\n'), state)
            if com is not None and code.strip() and 'lint-ok: L1' not in com:   # code before the comment on the same line: a full-line comment is deliberate
                c = com.strip()
                if (L1_KEYVAL.search(c) or L1_STMT.search(c)) and not any(f == af and t in com for af, t in L1_ALLOWED):
                    out.append(f'{f}:{no}: L1 code after a // comment (it never runs): //{com[:90]}')
            if L2_RE.search(code) and (com is None or 'lint-ok: L2' not in com):
                if (f, fn) not in L2_ALLOWED:
                    out.append(f'{f}:{no}: L2 hostile array cut directly in {fn or "top level"}(): use clearHostiles() -> {code.strip()[:90]}')
    return out


if __name__ == '__main__':
    found = lint()
    for x in found: print(x)
    print(f'lint: {len(found)} finding(s)' if found else 'lint: OK (L1 mid-line comments, L2 hostile-array cuts)')
    sys.exit(1 if found else 0)
