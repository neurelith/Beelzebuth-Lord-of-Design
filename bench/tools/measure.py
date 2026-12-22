"""python measure.py <root> [filter] : renders <root>/*/*/index.html (3 pages at a time), saves shots + measures.json"""
import sys,json,pathlib,asyncio
from playwright.async_api import async_playwright
root=pathlib.Path(sys.argv[1]);flt=sys.argv[2] if len(sys.argv)>2 else '';js=open(pathlib.Path(__file__).with_name('measure.js'),encoding='utf8').read()
async def one(b,sem,f,name,w,h):
    async with sem:
        pg=await b.new_page(viewport={'width':w,'height':h});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:150]))
        try:
            await pg.goto(f.resolve().as_uri(),wait_until='load',timeout=30000)
            await pg.add_style_tag(content='html,body{scrollbar-gutter:auto!important}')
            await pg.evaluate("Promise.race([document.fonts.ready,new Promise(r=>setTimeout(r,4000))])")
            await pg.wait_for_timeout(1500);await pg.screenshot(path=str(f.parent/f'_{name}_first.png'))
            H=await pg.evaluate("document.documentElement.scrollHeight");y=0
            while y<min(H,14000): await pg.evaluate(f"window.scrollTo(0,{y})");await pg.wait_for_timeout(110);y+=h//2
            await pg.evaluate("window.scrollTo(0,0)");await pg.wait_for_timeout(600)
            r=await pg.evaluate(js);r['jsErrors']=errs;await pg.screenshot(path=str(f.parent/f'_{name}_full.png'),full_page=True)
        except Exception as e: r={'error':str(e)[:200]}
        await pg.close();return f'{f.parent.parent.name}/{f.parent.name}',name,r
async def main():
    mf=root/'measures.json';out=json.load(open(mf,encoding='utf8')) if mf.exists() else {}
    async with async_playwright() as p:
        b=await p.chromium.launch(channel='chrome');sem=asyncio.Semaphore(3)
        jobs=[one(b,sem,f,n,w,h) for f in sorted(root.glob('*/*/index.html')) if flt in f.as_posix() for n,w,h in(('desk',1440,900),('phone',390,844))]
        for k,n,r in await asyncio.gather(*jobs): out.setdefault(k,{})[n]=r
        await b.close()
    json.dump(out,open(mf,'w',encoding='utf8'),ensure_ascii=False,indent=1)
    for k,r in out.items():
        if flt not in k: continue
        d,m=r['desk'],r['phone']
        if 'error' in d or 'error' in m: print(k,'ERR',d.get('error'),m.get('error'));continue
        print(f"{k:10} contrast {d['contrastFails']:>2}/{m['contrastFails']:<2} overflow {m['overflow']:>3} taps {m['smallTaps']:>2} js {len(d['jsErrors'])} tells {d['tellKinds']} {d['tells']} h1 {d['h1']} {d['fonts'][:2]} words {d['words']} bg {d['surfaces'][:2]}")
asyncio.run(main())
