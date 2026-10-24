"""Fill a prototype template with its data: python prototypes/build.py <template.html> <out.html> KEY=file ...
A KEY given an image becomes a data: URI string, a .json file is inserted as-is (__KEY__ placeholders in the template).
The output (with frames from the game) is not committed: send it with SendUserFile (see prototypes/README.md)."""
import base64, json, mimetypes, sys
src, out, *pairs = sys.argv[1:]
t = open(src, encoding='utf-8').read()
for pair in pairs:
    key, path = pair.split('=', 1)
    if path.endswith('.json'):
        val = open(path, encoding='utf-8').read()
    else:
        mime = mimetypes.guess_type(path)[0] or 'application/octet-stream'
        val = json.dumps(f'data:{mime};base64,' + base64.b64encode(open(path, 'rb').read()).decode())
    assert f'__{key}__' in t, key
    t = t.replace(f'__{key}__', val)
open(out, 'w', encoding='utf-8').write(t)
print(out, len(t) // 1024, 'KB')
