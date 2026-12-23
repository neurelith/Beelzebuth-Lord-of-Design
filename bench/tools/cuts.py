"""Scores the cut finder on films made from your own clips at random, known points.
python bench/tools/cuts.py <folder of mp4 clips, 4 s or longer> <seed>   Needs ffmpeg. Everything is made in a temp folder."""
import concurrent.futures as cf, glob, json, os, pathlib, random, subprocess, sys, tempfile
folder, seed = sys.argv[1], int(sys.argv[2]); clips = sorted(glob.glob(os.path.join(folder, '*.mp4'))); assert clips, 'no mp4 clips there'
eye = pathlib.Path(__file__).resolve().parents[2] / 'scripts/eye-film.mjs'; FPS, N = 30, 26

def seconds(f): return float(subprocess.check_output(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=duration', '-of', 'csv=p=0', f]).decode().strip().strip(','))

def build(out, quick):
    rnd = random.Random(f'{seed}-{quick}'); order = [clips[i % len(clips)] for i in rnd.sample(range(N), N)]; long = [rnd.randint(9, 60) for _ in range(N)]; args, graph, truth = [], [], []
    for i, (c, k) in enumerate(zip(order, long)):
        room = seconds(c) - (k + 4) / FPS - .3; assert room > .1, f'{c} is too short'  # a clip that runs out would shift every later cut
        args += ['-ss', f'{rnd.uniform(.1, min(1.2, room)):.2f}', '-i', c]
        graph.append(f'[{i}:v]fps={FPS},scale=360:450,setsar=1,format=yuv420p,trim=end_frame={k + 4 * quick},setpts=PTS-STARTPTS,settb=1/{FPS}[v{i}]')
    pos, cur = 0, 'v0'
    for i in range(1, N):
        pos += long[i - 1]; truth.append(pos + 2 * quick)
        if quick: graph.append(f"[{cur}][v{i}]xfade=transition={rnd.choice(['slideleft', 'slideup', 'wiperight', 'smoothleft'])}:duration={4 / FPS:.5f}:offset={pos / FPS:.5f}[x{i}]"); cur = f'x{i}'
    if not quick: graph.append(''.join(f'[v{i}]' for i in range(N)) + f'concat=n={N}:v=1[x]'); cur = 'x'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', *args, '-filter_complex', ';'.join(graph), '-map', f'[{cur}]', '-an', '-pix_fmt', 'yuv420p', out], check=True)
    want = sum(long) + 4 * quick; got = int(subprocess.check_output(['ffprobe', '-v', 'error', '-count_frames', '-show_entries', 'stream=nb_read_frames', '-of', 'csv=p=0', out]).decode().strip().strip(','))
    assert got == want, f'the test film has {got} frames, not {want}, so its cut points cannot be trusted'
    return truth

def score(quick):
    with tempfile.TemporaryDirectory() as d:
        film = os.path.join(d, 'film.mp4'); truth = build(film, quick)
        r = json.loads(subprocess.run(['node', str(eye), film, '--study', '--out', d], capture_output=True, text=True, encoding='utf8').stdout)['facts']
    left, found = [round(t * FPS) for t in r['cutsAt']], 0
    for t in truth:
        near = [g for g in left if abs(g - t) <= 2]
        if near: left.remove(min(near, key=lambda g: abs(g - t))); found += 1
    return f"{'quick slides' if quick else 'hard cuts'}: found {found} of {len(truth)}, false {len(left)}"

with cf.ThreadPoolExecutor(2) as ex: print('\n'.join(ex.map(score, [False, True])))
