"""Build the card-text prototype (HD-024): python prototypes/archive/cards-text.py <out.html>
Copies drawCardFace from src/17c_ui_boons.js as drawCardFaceProto with the variant hooks, pastes it into
cards-text.inject.js and injects that into dist/hollowdeep.html (game-proto.py). Build dist first."""
import os, sys, subprocess, tempfile
here = os.path.dirname(os.path.abspath(__file__)); root = os.path.dirname(os.path.dirname(here))   # archive/ is one level deeper
sys.path.insert(0, here)
from _cardface import face
f = face(root)
inj = open(os.path.join(here, 'cards-text.inject.js'), encoding='utf-8').read().replace('__FACE__', f)
tmp = os.path.join(tempfile.mkdtemp(), 'inject.js'); open(tmp, 'w', encoding='utf-8').write(inj)
subprocess.run([sys.executable, os.path.join(here, 'game-proto.py'), tmp, sys.argv[1]], check=True)
