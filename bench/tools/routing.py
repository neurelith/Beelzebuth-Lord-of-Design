"""Asks a model to route the requests in bench/v3/routing.json using only SKILL.md, then scores it.
python bench/tools/routing.py <model> [out.json]   One Claude Code call for routing, one for loading, side by side."""
import concurrent.futures as cf, json, pathlib, re, shutil, subprocess, sys, tempfile
root = pathlib.Path(__file__).resolve().parents[2]; model = sys.argv[1]
skill = (root / 'SKILL.md').read_text(encoding='utf8'); data = json.loads((root / 'bench/v3/routing.json').read_text(encoding='utf8'))
about = skill.split('---')[1]; asks = lambda k: '\n'.join(f"{r['id']}. {r['ask']}" for r in data[k])
prompts = {
  'requests': f"You have this skill:\n\n{skill}\n\nFor each user request below, say which guide you would load first, which guides would certainly follow, and the effort row. Do not do the work. Reply with JSON only: {{\"1\": {{\"first\": \"page|motion|film|cut|study\", \"then\": [], \"effort\": \"touch|repair|make\"}}, ...}}\n\n{asks('requests')}",
  'loading': f"An agent decides whether to load a skill from its description alone:\n\n{about}\n\nFor each separate user request, should this skill be loaded? Reply with JSON only: {{\"1\": true, ...}}\n\n{asks('loading')}"}
def call(item):
  k, p = item
  with tempfile.TemporaryDirectory() as d:
    r = subprocess.run([shutil.which('claude'), '-p', '--model', model, '--tools', '', '--disable-slash-commands', '--no-session-persistence', '--setting-sources', ''], input=p, capture_output=True, text=True, encoding='utf8', cwd=d, timeout=100)
  m = re.search(r'\{.*\}', r.stdout, re.S)
  if not m: raise SystemExit(f'{model} gave no answer for {k}: {r.stdout[:300]} {r.stderr[:300]}')
  return k, json.loads(m.group(0))
with cf.ThreadPoolExecutor(2) as ex: got = dict(ex.map(call, prompts.items()))
R = data['requests']; g = lambda r: got['requests'][str(r['id'])]
wrong = {'first': [r['id'] for r in R if g(r)['first'] != r['first']], 'chain': [r['id'] for r in R if r['then'] and g(r)['then'][:len(r['then'])] != r['then']], 'effort': [r['id'] for r in R if r['effort'] and g(r)['effort'] != r['effort']], 'loading': [r['id'] for r in data['loading'] if got['loading'][str(r['id'])] != r['load']]}
of = {'first': len(R), 'chain': sum(1 for r in R if r['then']), 'effort': sum(1 for r in R if r['effort']), 'loading': len(data['loading'])}
for k in wrong: print(f"{model} {k}: {of[k] - len(wrong[k])} of {of[k]}" + (f"  wrong: {wrong[k]} -> {[(got['loading'] if k == 'loading' else got['requests'])[str(i)] for i in wrong[k]]}" if wrong[k] else ''))
if len(sys.argv) > 2: pathlib.Path(sys.argv[2]).write_text(json.dumps({'model': model, 'answers': got, 'wrong': wrong, 'of': of}, indent=1), encoding='utf8')
