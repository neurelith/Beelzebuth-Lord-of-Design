# queue time-outs and successful looks per sealed build. Prints ids and counts only, never content.
import re,sys,pathlib
out={}
for f in pathlib.Path(sys.argv[1]).glob('*.jsonl'):
    s=f.read_text(encoding='utf8',errors='ignore');m=re.search(r'tasks/(t\d_[abcen])\.md',s[:6000])
    if not m or 'hit your 5-hour limit' in s: continue
    own=len(re.findall(r'\bEXIT_OK\b',s));shots=len(re.findall(r'saved [^\s"]+\.png page_height',s));eye=len(re.findall(r'desktop-whole\.png[^}]{0,400}phone-whole\.png',s))
    out[m[1]]=(s.count('render queue busy'),shots,eye,'Handback' in s)
void=[k for k,v in out.items() if v[1]<2 and v[2]<1]
for k in sorted(out): print(k,'timeouts',out[k][0],'shots',out[k][1],'eye',out[k][2],'done' if out[k][3] else 'running','<-- short' if k in void else '')
