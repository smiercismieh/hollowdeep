import sys,glob,os
from PIL import Image, ImageDraw, ImageFont
# sheet.py out.png cols scale img1 img2 ...  (scale<1 only for overview; judging uses 1.0)
out, cols, sc = sys.argv[1], int(sys.argv[2]), float(sys.argv[3]); files = sys.argv[4:]
ims=[Image.open(f).convert('RGB') for f in files]
ims=[i.resize((int(i.width*sc), int(i.height*sc)), Image.LANCZOS) if sc!=1 else i for i in ims]
W=max(i.width for i in ims); H=max(i.height for i in ims)+22
rows=(len(ims)+cols-1)//cols
S=Image.new('RGB',(W*cols,H*rows),(20,20,20)); d=ImageDraw.Draw(S)
try: F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',15)
except: F=None
for k,(im,f) in enumerate(zip(ims,files)):
    x,y=(k%cols)*W,(k//cols)*H; S.paste(im,(x,y+22)); d.text((x+4,y+3),os.path.basename(f).replace('.png',''),fill=(255,230,140),font=F)
S.save(out); print(S.size)
