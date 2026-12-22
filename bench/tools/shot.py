"""python shot.py page.html out.png [--width 1440] [--height 900] [--full]  -- one render at a time (file lock) to protect RAM."""
import sys,os,time,argparse,tempfile,pathlib
from playwright.sync_api import sync_playwright
a=argparse.ArgumentParser();a.add_argument('page');a.add_argument('out');a.add_argument('--width',type=int,default=1440);a.add_argument('--height',type=int,default=0);a.add_argument('--full',action='store_true')
o=a.parse_args(); h=o.height or (844 if o.width<600 else 900)
lock=os.path.join(tempfile.gettempdir(),'beel_shot.lock');t=time.time()
while True:
    try: fd=os.open(lock,os.O_CREAT|os.O_EXCL);break
    except (FileExistsError,PermissionError):
        try:
            if time.time()-os.path.getmtime(lock)>60: os.remove(lock)
        except OSError: pass
        if time.time()-t>110: sys.exit('render queue busy, try again')
        time.sleep(.3)
try:
    with sync_playwright() as p:
        b=p.chromium.launch(channel='chrome');pg=b.new_page(viewport={'width':o.width,'height':h});errs=[]
        pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
        pg.goto(pathlib.Path(o.page).resolve().as_uri(),wait_until='load',timeout=30000)
        pg.add_style_tag(content='html,body{scrollbar-gutter:auto!important}')
        try: pg.evaluate("Promise.race([document.fonts.ready,new Promise(r=>setTimeout(r,4000))])")
        except Exception: pass
        H=pg.evaluate("document.documentElement.scrollHeight")
        if o.full:
            y=0
            while y<min(H,14000): pg.evaluate(f"window.scrollTo(0,{y})");pg.wait_for_timeout(90);y+=h//2
            pg.evaluate("window.scrollTo(0,0)")
        pg.wait_for_timeout(900)
        pg.screenshot(path=o.out,full_page=o.full,clip=None)
        print(f'saved {o.out} page_height={H} scrollWidth={pg.evaluate("document.documentElement.scrollWidth")} viewport={o.width} js_errors={errs}')
        b.close()
finally:
    os.close(fd)
    try: os.remove(lock)
    except OSError: pass
