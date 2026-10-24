"""Make a prototype from the real game: dist/hollowdeep.html with one script injected before </body>.
python prototypes/game-proto.py <inject.js> <out.html>
The injected script can set up a scene (HD.* and the game's globals), replace a drawing function with variants
and add a small toolbar. Sizes are the game's own (1:1), so this is the cheapest true-scale prototype of a screen."""
import os, sys
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
inj, out = sys.argv[1], sys.argv[2]
html = open(os.path.join(root, 'dist', 'hollowdeep.html'), encoding='utf-8').read()
js = open(inj, encoding='utf-8').read()
i = html.rindex('</body>')
html = html[:i] + '<script>\n' + js + '\n</script>\n' + html[i:]
open(out, 'w', encoding='utf-8', newline='').write(html)
print(out, len(html) // 1024, 'KB')
