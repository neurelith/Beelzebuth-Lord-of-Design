"""python tasks.py <briefs.json> <runs_root> <arms> : writes one task file per brief+arm. Prints ids only, never brief text."""
import sys,json,pathlib
P=pathlib.Path(__file__).resolve().parent.parent;B=json.load(open(sys.argv[1],encoding='utf8'));root=pathlib.Path(sys.argv[2]).resolve();T=P/'tasks';T.mkdir(exist_ok=True)
F={'b':'frontend-design','c':'beelzebuth-original','d':'hallmark','e':'impeccable','n':'beelzebuth-new'};S=P.as_posix()
for b in B:
  for a in sys.argv[3].split(','):
    g='none. Use your own judgement.' if a=='a' else f"read and follow the design skill at {S}/skills/{F[a]}/SKILL.md (plus whichever of its own reference files and scripts it tells you to use), as if the user had invoked it with this brief."
    if a in 'cn': g+=f" Its companion skills are not installed. Its memory folder is {S}/mem/{root.parent.name}-{b['id']}-{a} (set BEELZEBUTH_MEMORY_DIR to that; do not touch ~/.beelzebuth-memory)."
    d=root/b['id']/a
    (T/f"{b['id']}_{a}.md").write_text(f"""Build one web page for the client brief below. Work entirely in {d.as_posix()}/ (create it). Final deliverable: index.html there, self-contained (inline CSS and JS; Google Fonts links allowed; inline SVG/CSS/canvas for visuals).

DESIGN GUIDANCE: {g}

BRIEF: "{b['brief']}"

RULES (same for everyone): Nobody is available to answer questions, so decide and build. Do not invoke the Skill tool and do not read any skill files other than those named under DESIGN GUIDANCE. Do not look at sibling folders. Must work at 1440px desktop and 390px phone. A screenshot tool exists: `python {S}/tools/shot.py index.html out.png --width 1440 [--full]` (use --width 390 for phone), then Read the PNG. At most 3 rounds of looking. Be economical: aim for under 20 tool calls. Do not publish, spawn agents or create a plan list. Final reply: one line saying done, nothing else.
""",encoding='utf8')
    if a in 'cn':
      m=P/'mem'/f"{root.parent.name}-{b['id']}-{a}";m.mkdir(parents=True,exist_ok=True)
      for f in (P/'memcopy').iterdir():
        if f.is_file(): (m/f.name).write_bytes(f.read_bytes())
print('tasks written',len(B)*len(sys.argv[3].split(',')))
