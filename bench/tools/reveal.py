import json,sys,pathlib
jr,k,n=pathlib.Path(sys.argv[1]),json.load(open(sys.argv[2])),json.load(open('names.json'));full=set(sys.argv[3].split(',')) if len(sys.argv)>3 else set('n')
for j,m in k.items():
    f=jr/j/'verdict.json'
    if not f.exists(): print(j,'missing');continue
    v=json.load(open(f,encoding='utf8'));print(j,' > '.join(n[m[x]] for x in v['ranking']))
    for x in v['ranking']:
        if m[x] in full: print('    ',n[m[x]],v['scores'][x],v['why'][x])
