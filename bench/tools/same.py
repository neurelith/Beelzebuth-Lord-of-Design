"""python same.py <root> <names.json> : how alike one arm's pages are across different briefs (0 = nothing shared, 1 = same clothes)"""
import sys,json,itertools,collections
m=json.load(open(sys.argv[1]+'/measures.json',encoding='utf8'));names=json.load(open(sys.argv[2]));arms=collections.defaultdict(dict)
def lab(s):
    r=[int(float(x))/255 for x in s.split(',')];r=[x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in r]
    l=(.4122*r[0]+.5363*r[1]+.0514*r[2])**(1/3);a=(.2119*r[0]+.6807*r[1]+.1074*r[2])**(1/3);b=(.0883*r[0]+.2817*r[1]+.63*r[2])**(1/3)
    return (.2105*l+.7936*a-.0041*b,1.978*l-2.4286*a+.4506*b,.0259*l+.7828*a-.8087*b)
def near(a,b): x,y=lab(a),lab(b);return (abs(x[0]-y[0])**2+9*(x[1]-y[1])**2+9*(x[2]-y[2])**2)**.5<.09
def sim(p,q):
    s=[near(p['surfaces'][0],q['surfaces'][0]),p['fonts'][0]==q['fonts'][0],len(set(p['fonts'][:2])&set(q['fonts'][:2]))>0,bool(set(p['tells'])&set(q['tells'])),any(near(a,b) for a in p['surfaces'][1:3] for b in q['surfaces'][1:3])]
    return sum(s)/len(s)
for k,v in m.items():
    if 'error' not in v['desk']: arms[k.split('/')[1]][k.split('/')[0]]=v['desk']
for a,d in sorted(arms.items()):
    if len(d)<2: continue
    x=[sim(p,q) for p,q in itertools.combinations(d.values(),2)];print(f"{names.get(a,a):24} sameness {sum(x)/len(x):.2f}  main grounds {[v['surfaces'][0] for v in d.values()]}  fonts {[v['fonts'][0] for v in d.values()]}")
