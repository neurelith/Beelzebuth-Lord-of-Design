"""python sheet.py <runs> names.json <out.png> : grid of first screens, one row per brief, one column per arm"""
import sys,json,pathlib
from PIL import Image,ImageDraw,ImageFont
runs,names,out=pathlib.Path(sys.argv[1]),json.load(open(sys.argv[2])),sys.argv[3]
arms=['a','b','c','e','n'];bs=sorted(p.name for p in runs.iterdir() if p.is_dir());W,H,G=560,350,16
im=Image.new('RGB',(len(arms)*(W+G)+G,len(bs)*(H+G)+50+G),(245,245,245));d=ImageDraw.Draw(im);f=ImageFont.truetype('arialbd.ttf',24)
for i,a in enumerate(arms): d.text((G+i*(W+G),14),names[a],fill=(20,20,20),font=f)
for r,b in enumerate(bs):
    for i,a in enumerate(arms): im.paste(Image.open(runs/b/a/'_desk_first.png').convert('RGB').resize((W,H)),(G+i*(W+G),50+r*(H+G)))
im.save(out,optimize=True);print(im.size)
