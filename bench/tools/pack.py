"""python pack.py <runs_root> <judge_root> <key_file> <n_judges> [brief,...] [arm,...] : blind packs with fresh random letters per judge"""
import sys,json,random,pathlib,secrets
from PIL import Image
runs,jr,kf,n=pathlib.Path(sys.argv[1]),pathlib.Path(sys.argv[2]),pathlib.Path(sys.argv[3]),int(sys.argv[4])
only=set(sys.argv[5].split(',')) if len(sys.argv)>5 and sys.argv[5]!='-' else None; arms=set(sys.argv[6].split(',')) if len(sys.argv)>6 else None
key=json.load(open(kf)) if kf.exists() else {}
def sheet(d):
    full=Image.open(d/'_desk_full.png').convert('RGB');ph=Image.open(d/'_phone_full.png').convert('RGB')
    H=1500;cw=560;full=full.resize((cw,int(full.height*cw/full.width)));pw=230;ph=ph.resize((pw,int(ph.height*pw/ph.width)))
    a=[full.crop((0,y,cw,min(y+H,full.height))) for y in range(0,min(full.height,2*H),H)];b=[ph.crop((0,y,pw,min(y+H,ph.height))) for y in range(0,min(ph.height,2*H),H)]
    im=Image.new('RGB',(2*cw+2*pw+100,H+20),(128,128,128));x=20
    for i in range(2):
        if i<len(a): im.paste(a[i],(x,10))
        x+=cw+20
    for i in range(2):
        if i<len(b): im.paste(b[i],(x,10))
        x+=pw+20
    return im
for bd in sorted(p for p in runs.iterdir() if p.is_dir()):
    if only and bd.name not in only: continue
    ds=[d for d in sorted(bd.iterdir()) if (d/'_desk_full.png').exists() and (not arms or d.name in arms)]
    sh={d.name:(Image.open(d/'_desk_first.png').convert('RGB').resize((1120,700)),sheet(d)) for d in ds}
    for j in range(1,n+1):
        o=[d.name for d in ds];secrets.SystemRandom().shuffle(o);out=jr/bd.name/f'j{j}';out.mkdir(parents=True,exist_ok=True)
        for L,a in zip('ABCDEFGH',o): sh[a][0].save(out/f'{L}_first.png');sh[a][1].save(out/f'{L}_whole.png')
        key[f'{bd.name}/j{j}']=dict(zip('ABCDEFGH',o))
kf.parent.mkdir(parents=True,exist_ok=True);json.dump(key,open(kf,'w'),indent=1);print('packed',len(key),'judge packs')
