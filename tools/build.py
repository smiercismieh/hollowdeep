#!/usr/bin/env python3
"""Build dist/hollowdeep.html from src/ (files listed in src/ORDER.txt, concatenated).

Usage: python tools/build.py            -> builds dist/hollowdeep.html (always the latest build)
       python tools/build.py --check    -> also syntax-checks the script with node (if installed) and runs tools/lint.py
       python tools/build.py --release  -> also writes dist/versions/hollowdeep-v<VERSION>.html (archive
                                           copy). Refuses to replace an archive of another build of the same
                                           VERSION (bump VERSION first); --force overrides.
Every build also writes dist/hollowdeep-wiki.html (the Codex): src/wiki/_head.html + the same game modules
+ src/wiki/wiki_text.js + src/wiki/wiki.js + src/wiki/_tail.html. It sets window.HD_WIKI, so the game
does not boot (WIKI_MODE). It is not archived: it always matches the latest build.
Each src file ends with exactly one newline; files are concatenated as-is, so a module
boundary never changes the code. The game stays a single self-contained HTML file.
"""
import os, re, sys, subprocess
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src = os.path.join(ROOT, 'src')
order = [l.strip() for l in open(os.path.join(src, 'ORDER.txt'), encoding='utf-8') if l.strip() and not l.startswith('#')]
out = ''.join(open(os.path.join(src, f), encoding='utf-8', newline='').read() for f in order)
if out.endswith('\n\n'): out = out[:-1]     # the source file ended with a single newline
os.makedirs(os.path.join(ROOT, 'dist'), exist_ok=True)
dst = os.path.join(ROOT, 'dist', 'hollowdeep.html')
open(dst, 'w', encoding='utf-8', newline='').write(out)
# --- the Codex (wiki) ---
wdir = os.path.join(src, 'wiki')
wiki = None
if os.path.isdir(wdir):
    rd = lambda p: open(p, encoding='utf-8', newline='').read()
    body = ''.join(rd(os.path.join(src, f)) for f in order if not f.endswith('.html'))
    wiki = rd(os.path.join(wdir, '_head.html')) + body + rd(os.path.join(wdir, 'wiki_text.js')) + rd(os.path.join(wdir, 'wiki.js')) + rd(os.path.join(wdir, '_tail.html'))
    wdst = os.path.join(ROOT, 'dist', 'hollowdeep-wiki.html')
    open(wdst, 'w', encoding='utf-8', newline='').write(wiki)
    print(f"built {wdst}  ({len(wiki.splitlines())} lines)")
ver = re.search(r"const VERSION = '([^']+)'", out)
print(f"built {dst}  ({len(out.splitlines())} lines, v{ver.group(1) if ver else '?'})")
if not ver or not re.fullmatch(r"\d+\.\d{2}\.\d{2}(-x\d+)?" if '--release' not in sys.argv else r"\d+\.\d{2}\.\d{2}", ver.group(1)):   # 2026-10-15 (Maciej): always 0.XX.YY, patch with two digits (0.98.00, not 0.98.0), so files and tags sort in order; -xN marks an experiment branch's build (its logs and run snapshots stay apart), never released
    print(f"REFUSED: VERSION '{ver.group(1) if ver else '?'}' must look like 0.97.45 / 0.98.00 (two-digit patch)."); sys.exit(2)
if ver and '--release' in sys.argv:   # keep every delivered version playable
    arch = os.path.join(ROOT, 'dist', 'versions', f"hollowdeep-v{ver.group(1)}.html")
    os.makedirs(os.path.dirname(arch), exist_ok=True)
    if os.path.exists(arch) and open(arch, encoding='utf-8', newline='').read() != out and '--force' not in sys.argv:
        print(f"REFUSED: {os.path.relpath(arch, ROOT)} exists with other content. Bump VERSION (or --force)."); sys.exit(2)
    open(arch, 'w', encoding='utf-8', newline='').write(out)
    print(f"archived {os.path.relpath(arch, ROOT)}")
if '--check' in sys.argv:
    code = 0
    for name, html in (('game', out), ('wiki', wiki)):
        if html is None: continue
        js = html[html.rindex('<script>') + 8: html.rindex('</script>')]
        tmp = os.path.join(ROOT, 'dist', '_check.js')
        open(tmp, 'w', encoding='utf-8').write(js)
        r = subprocess.run(['node', '--check', tmp], capture_output=True, text=True)
        os.remove(tmp)
        print(f'{name}: syntax OK' if r.returncode == 0 else f'{name}: SYNTAX ERROR\n' + r.stderr); code = code or r.returncode
    r = subprocess.run([sys.executable, os.path.join(ROOT, 'tools', 'lint.py')], capture_output=True, text=True)   # 0.97.90 (HD-090): rules that were prose only
    print(r.stdout.rstrip()); code = code or r.returncode
    sys.exit(code)
