"""Build the card-text review sheet (HD-024, decision 013): python prototypes/archive/cards-sheet.py <out.html>
card-text.data.js + cards-sheet.inject.js (with 17c's card face, _cardface.py) injected into dist/hollowdeep.html. Build dist first."""
import os, sys, subprocess, tempfile
here = os.path.dirname(os.path.abspath(__file__)); root = os.path.dirname(os.path.dirname(here))   # archive/ is one level deeper
sys.path.insert(0, here)
from _cardface import face
data = open(os.path.join(here, 'card-text.data.js'), encoding='utf-8').read()
inj = open(os.path.join(here, 'cards-sheet.inject.js'), encoding='utf-8').read().replace('__FACE__', face(root))
tmp = os.path.join(tempfile.mkdtemp(), 'inject.js'); open(tmp, 'w', encoding='utf-8').write(data + '\n' + inj)
subprocess.run([sys.executable, os.path.join(here, 'game-proto.py'), tmp, sys.argv[1]], check=True)
