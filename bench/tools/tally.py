"""python tally.py <judge_root> <key_file> <names.json> [focus_arm] : verdict.json files -> head-to-head table, bootstrap by brief"""
import sys,json,pathlib,random,collections,itertools
jr,key,names=pathlib.Path(sys.argv[1]),json.load(open(sys.argv[2])),json.load(open(sys.argv[3]));focus=sys.argv[4] if len(sys.argv)>4 else None
res=collections.defaultdict(list);score=collections.defaultdict(list);miss=[]
for k,m in key.items():
    f=jr/k/'verdict.json'
    if not f.exists(): f=jr/f'{k}.json'  # layout used in bench/sealed-test/verdicts
    if not f.exists(): miss.append(k);continue
    v=json.load(open(f,encoding='utf8'));r=[m[x] for x in v['ranking']];assert sorted(r)==sorted(m.values()),k
    for i,j in itertools.combinations(range(len(r)),2): res[k.split('/')[0]].append((r[i],r[j]))
    for L,s in v.get('scores',{}).items(): score[m[L]].append(s)
print('missing verdicts:',miss or 'none');A=sorted({a for m in key.values() for a in m.values()})
def rate(bs,x,y):
    w=sum(p==(x,y) for b in bs for p in res[b]);l=sum(p==(y,x) for b in bs for p in res[b]);return w,l
B=sorted(res)
print('\noverall');
for a in sorted(A,key=lambda a:-sum(p[0]==a for b in B for p in res[b])/max(1,sum(a in p for b in B for p in res[b]))):
    w=sum(p[0]==a for b in B for p in res[b]);t=sum(a in p for b in B for p in res[b]);s=score[a]
    dims={d:round(sum(q[d] for q in s)/len(s),2) for d in s[0]} if s else {};print(f'  {names[a]:24} beat others {w}/{t} = {w/t:.0%}  mean scores {dims}')
for x in ([focus] if focus else A):
    print('\n',names[x],'head to head')
    for y in A:
        if x==y: continue
        w,l=rate(B,x,y);bs=[]
        for _ in range(4000):
            q=rate(random.choices(B,k=len(B)),x,y);bs.append(q[0]/max(1,sum(q)))
        bs.sort();print(f'   vs {names[y]:24} {w}-{l}  win rate {w/max(1,w+l):.0%}  95% interval {bs[100]:.0%}-{bs[3899]:.0%}')
