"""Make a prototype from the real game: dist/hollowdeep.html with one script injected before </body>.
python prototypes/game-proto.py <inject.js> [<more.js> ...] <out.html>   (several scripts run in that order; a page can share a drawing kit)
The injected script can set up a scene (HD.* and the game's globals), replace a drawing function with variants
and add a small toolbar. Sizes are the game's own (1:1), so this is the cheapest true-scale prototype of a screen.
HD-026 (2026-10-25): the page gets an in-memory localStorage before the game loads, so a prototype opened from file:// never
writes Maciej's save, Pact records, run snapshot or run log (Chrome shares localStorage across file:// pages); --real-storage turns that off."""
import os, sys
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
args = [a for a in sys.argv[1:] if not a.startswith('--')]
injs, out = args[:-1], args[-1]
real = '--real-storage' in sys.argv
html = open(os.path.join(root, 'dist', 'hollowdeep.html'), encoding='utf-8').read()
js = ';\n'.join(open(i, encoding='utf-8').read() for i in injs)
SANDBOX = ('<script>(() => { const m = new Map(); const shim = { getItem: k => m.has(k) ? m.get(k) : null, setItem: (k, v) => { m.set(k, String(v)); },'
           ' removeItem: k => { m.delete(k); }, clear: () => m.clear(), key: i => [...m.keys()][i] ?? null, get length() { return m.size; } };'
           ' Object.defineProperty(window, \'localStorage\', { value: shim, configurable: true }); })();</script>\n')
if not real:
    h = html.index('<head>') + len('<head>')
    html = html[:h] + SANDBOX + html[h:]
i = html.rindex('</body>')
html = html[:i] + '<script>\n' + js + '\n</script>\n' + html[i:]
open(out, 'w', encoding='utf-8', newline='').write(html)
print(out, len(html) // 1024, 'KB')
