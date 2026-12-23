/* The slower tests: planted faults with known answers, for each checker and script. Loaded by self-test.mjs.
   Each works in its own temp folder, so all of them can run at the same time. */
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const exec = (cmd, args, env) => new Promise((ok) => execFile(cmd, args, { encoding: 'utf8', timeout: 90000, maxBuffer: 2e7, env: { ...process.env, ...env } }, (e, out, err) => ok({ code: e ? e.code ?? 1 : 0, out, err })));
const script = (name, args, env) => exec(process.execPath, [join(here, name), ...args], env);
const read = (r) => { assert.ok(r.out, `no result: ${r.err}`); return JSON.parse(r.out); };

export const groups = new Map();
const group = (name, title, fn) => groups.set(name, async () => {
  const tmp = mkdtempSync(join(tmpdir(), `beelzebuth-${name}-`)), began = Date.now();
  try { await fn(tmp); return `PASS: ${title} (${((Date.now() - began) / 1000).toFixed(1)}s)`; } catch (e) { return `FAIL: ${title}\n  ${e.message}`; }
  finally { rmSync(tmp, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); }
});

group('page', 'eye.mjs catches rendered faults, passes a clean page, spots the twin', async (tmp) => {
  const eye = async (file, ...more) => read(await script('eye.mjs', [join(tmp, file), '--out', join(tmp, 'shots-' + file), '--ledger', join(tmp, 'l.json'), ...more]));
  writeFileSync(join(tmp, 'bad.html'), '<!doctype html><body style="background:oklch(.985 .004 250);color:oklch(.9 .01 250)"><h1>Pale words</h1><div style="width:900px">wide</div>');
  writeFileSync(join(tmp, 'good.html'), '<!doctype html><meta name="viewport" content="width=device-width"><body style="margin:24px;background:#0b3d2e;color:#fff;font-family:Georgia"><main><h1>Boat times</h1><p>Next boat 14:10.</p><button style="min-height:48px;min-width:120px;background:#ffd23f;color:#111">Book a seat</button></main>');
  writeFileSync(join(tmp, 'twin.json'), '{"ground":"#0b3d2e","face":"Georgia","opening":"none","sections":[]}');
  const [badResult, good] = await Promise.all([eye('bad.html'), eye('good.html', '--save', 'one', '--twin', join(tmp, 'twin.json'))]), bad = badResult.faults.join('\n');
  assert.match(bad, /needs 3:1/, 'Should catch pale text written in oklch'); assert.match(bad, /sideways by \d{3}px/, 'Should catch phone overflow'); assert.match(bad, /no button/, 'Should catch a missing action');
  assert.deepEqual(good.faults, []); assert.deepEqual(good.twin.survived, ['ground colour', 'typeface']);
  assert.equal((await eye('good.html')).likeness.score >= 0.6, true, 'Should recognise a repeat of a saved build');
});

group('motion', 'eye-motion.mjs catches bad movement from CSS and from scripts, passes careful movement', async (tmp) => {
  const page = (name, css, body) => writeFileSync(join(tmp, name), `<!doctype html><meta name="viewport" content="width=device-width"><style>${css}</style><body>${body}`);
  page('bad.html', '@keyframes w{from{width:10px}to{width:300px}}.bar{height:9px;background:#000;animation:w 1s}@keyframes z{from{transform:scale(0)}to{transform:scale(1)}}.z{animation:z 1.2s}@keyframes s{to{transform:rotate(360deg)}}.s{width:40px;animation:s 2s linear infinite}button{transition:all .6s ease-in}a:hover{transform:scale(1.1)}.r{opacity:0}',
    '<div class="bar"></div><p class="z">Pop</p><p class="s">Spin</p><button>Buy</button><a href="#">Link</a><p class="r" id="never">Never shown words</p><p class="r" id="later">Shown by script</p><div id="js" style="left:0px;position:relative">Slides</div><script>setTimeout(()=>later.style.opacity=1,300);let x=0;const t=()=>{js.style.left=(x+=2)+"px";if(x<200)requestAnimationFrame(t)};t()</script>');
  page('good.html', '@keyframes in{from{opacity:0;transform:translateX(-12px)}to{opacity:1;transform:none}}h1{animation:in .5s cubic-bezier(.2,.9,.25,1)}button{transition:background-color .15s}@media(hover:hover) and (pointer:fine){button:hover{transform:scale(1.02)}}@media(prefers-reduced-motion:reduce){h1{animation:none}}', '<h1>Tide table</h1><p>High water 06:12.</p><button>Set alarm</button>');
  page('twin.html', '@keyframes up{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:none}}p{animation:up .6s}@media(prefers-reduced-motion:reduce){p{animation:none}}', '<p>One</p><p>Two</p><p>Three</p><p>Four</p><p>Five</p><p>Six</p>');
  page('slide.html', '@keyframes go{from{transform:translateX(900px)}to{transform:none}}h1{animation:go 1.2s linear}@media(prefers-reduced-motion:reduce){h1{animation:none}}', '<h1>Slides for 1.2 seconds</h1>');
  const eye = async (f) => read(await script('eye-motion.mjs', [join(tmp, f), '--out', join(tmp, f + '-out')]));
  const [bad, good, twin] = await Promise.all(['bad.html', 'good.html', 'twin.html'].map(eye)), slide = await eye('slide.html'), f = bad.faults.join('\n'), t = Object.keys(bad.tells).join('\n');
  assert.match(f, /animates layout.*width/, 'CSS width animation'); assert.match(f, /animates layout.*left/, 'script-driven left animation');
  assert.match(f, /still invisible after scrolling[^\n]*Never shown/, 'text never shown'); assert.match(f, /still moves with reduced motion/, 'reduced motion ignored'); assert.match(f, /invisible if scripts fail[^\n]*Shown by script/, 'script-only text');
  for (const k of [/scale 0/, /endless loop/, /transition: all/, /over 400ms/, /ease-in/, /fires on touch/]) assert.match(t, k);
  assert.deepEqual(good.faults, []); assert.deepEqual(good.tells, {}); assert.equal(good.facts.moving, 1); assert.ok(existsSync(good.screenshots[0]));
  const shown = slide.stripPaintedAtMs, end = Math.max(...shown); assert.ok(shown[0] < 150 && new Set(shown.filter((x) => x < 800)).size >= 4 && end > 1050 && end < 1500, `The strip must span the 1.2s slide from its start; it caught ${shown}`);
  assert.deepEqual(twin.faults, []); assert.ok(twin.tells['the twin: everything fades up'], 'Should name the fade-up habit');
});

group('film', 'eye-film.mjs finds planted cuts to the frame and planted faults, passes a clean film', async (tmp) => {
  if ((await exec('ffmpeg', ['-version'])).code) throw new Error('ffmpeg is not installed, so the video checker was NOT tested');
  const make = async (name, shots, sound, extra = []) => {
    const inputs = [...shots, ...(sound ? [sound] : [])].flatMap((s) => ['-f', 'lavfi', '-i', s]), labels = shots.map((_, i) => `[v${i}]`).join('');
    const graph = shots.map((_, i) => `[${i}:v]setsar=1,format=yuv420p[v${i}];`).join('') + `${labels}concat=n=${shots.length}:v=1[v]`;
    const r = await exec('ffmpeg', ['-v', 'error', '-y', ...inputs, '-filter_complex', graph, '-map', '[v]', ...(sound ? ['-map', `${shots.length}:a`] : []), '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', ...extra, join(tmp, name)]); assert.equal(r.code, 0, r.err);
  };
  const still = (src, d) => `${src}:size=640x360:rate=30:duration=${d}`, bars = (d) => still('testsrc', d).replace(':', '='), boxes = (d) => still('testsrc2', d).replace(':', '='), flat = (c, d) => still(`color=${c}`, d);
  const fractal = (d) => `mandelbrot=size=640x360:rate=30,trim=duration=${d}`, cells = (d) => `life=size=640x360:rate=30:ratio=0.3:death_color=#C83232:life_color=#3264ff:seed=7,trim=duration=${d}`;
  await Promise.all([
    make('good.mp4', [bars(1), fractal(0.5), boxes(2), cells(0.8), bars(2.2)], 'sine=frequency=330:duration=6.5,volume=7dB'),
    make('even.mp4', [bars(1), fractal(1), boxes(1), cells(1), bars(1), fractal(1)], null),
    make('bad.mp4', [flat('black', 0.5), boxes(1), flat('black', 0.6), bars(1), flat('gray', 5), `${flat('black', 2)},geq=lum='if(lt(mod(N\\,6)\\,3)\\,235\\,16)':cb=128:cr=128`], 'sine=frequency=330:duration=8,volume=25dB', ['-pix_fmt', 'yuv444p'])
  ]);
  const eye = async (f, ...more) => read(await script('eye-film.mjs', [join(tmp, f), '--out', join(tmp, f + '-out'), ...more]));
  const [good, even, bad] = await Promise.all([eye('good.mp4'), eye('even.mp4', '--against', join(tmp, 'good.mp4')), eye('bad.mp4')]), b = bad.faults.join('\n');
  const near = (got, want) => { assert.equal(got.length, want.length, `cuts found at ${got}, planted at ${want}`); got.forEach((g, i) => assert.ok(Math.abs(g - want[i]) <= 0.034, `cut at ${g}, planted at ${want[i]}`)); };
  near(good.facts.cutsAt, [1, 1.5, 3.5, 4.3]); near(even.facts.cutsAt, [1, 2, 3, 4, 5]);
  assert.deepEqual(good.faults, []); assert.ok(existsSync(good.sheets[0].file));
  assert.ok(even.tells['the twin: even beats'], 'Should name even beats'); assert.ok(even.compared.differs.some((x) => /more even/.test(x)), 'Should compare rhythm with a reference');
  for (const k of [/opens on an empty black/, /black gap 1\.5s to 2\.1s/, /nothing moves for/, /flashes about/, /yuv444p/, /LUFS, aim/, /peaks at/, /longer|shorter/]) assert.match(b, k);
  assert.equal((await script('eye-film.mjs', [join(tmp, 'none.mp4')])).code, 2);
  writeFileSync(join(tmp, 'junk.mp4'), 'not a video'); const junk = await script('eye-film.mjs', [join(tmp, 'junk.mp4')]); assert.equal(junk.code, 3); assert.match(junk.err, /NOT checked/);
});

group('sense', 'sense.mjs reads seven kinds of folder correctly and writes nothing', async (tmp) => {
  const mem = join(tmp, 'mem'), pkg = (d) => JSON.stringify({ dependencies: d });
  const look = async (n, files) => { for (const [f, c] of Object.entries(files)) { mkdirSync(dirname(join(tmp, n, f)), { recursive: true }); writeFileSync(join(tmp, n, f), c); } const r = read(await script('sense.mjs', [join(tmp, n), '--json'], { BEELZEBUTH_MEMORY_DIR: mem })); return { ...r, first: r.hints[0]?.craft }; };
  const [site, film, maths, cut, bare, deep, shop] = await Promise.all([
    look('site', { 'package.json': pkg({ next: '16', react: '19', gsap: '3.13', tailwindcss: '4' }), 'DESIGN.md': '# x' }), look('film', { 'package.json': pkg({ remotion: '4', react: '19' }) }),
    look('maths', { 'proof.py': 'from manim import *\n' }), look('cut', { 'a.mov': '', 'b.mov': '' }), look('bare', { 'notes.txt': 'hi' }), look('deep', { 'node_modules/x/package.json': pkg({ remotion: '4' }), 'index.html': '<h1>x</h1>' }),
    look('shop', { 'package.json': pkg({ astro: '5' }), 'public/media/a.mp4': '', 'public/media/b.mp4': '', 'public/media/c.mp4': '', 'public/media/d.mp4': '' })]);
  assert.deepEqual(shop.hints.map((h) => h.craft), ['page'], 'Clips a site serves are not footage'); assert.equal(shop.clipsServedBySite, 4);
  assert.equal((await script('sense.mjs', [tmp, '--craft', 'cooking'])).code, 2);
  assert.equal(site.first, 'page'); assert.ok(site.hints.some((h) => h.craft === 'motion')); assert.equal(site.stance, 'follow the existing system'); assert.deepEqual(site.designRules, ['DESIGN.md']);
  assert.equal(film.first, 'film'); assert.equal(film.hints.length, 1, 'React inside Remotion is not a web page'); assert.equal(maths.first, 'film'); assert.equal(cut.first, 'cut'); assert.ok(cut.footage[0].unreadable || cut.footage[0].notProbed);
  assert.deepEqual(bare.hints, []); assert.equal(bare.stance, 'open field'); assert.equal(deep.first, 'page'); assert.deepEqual(deep.videoEngine, [], 'Must not read node_modules');
  assert.equal((await script('sense.mjs', [join(tmp, 'gone')])).code, 2); assert.ok(!existsSync(mem), 'sense must not write anything');
});

group('learn', 'learn.mjs counts repeats, keeps opposites apart, keeps old notes, and shows up in sense', async (tmp) => {
  const env = { BEELZEBUTH_MEMORY_DIR: join(tmp, 'mem') }, file = join(tmp, 'mem', 'taste-and-brand.md'), learn = (...a) => script('learn.mjs', a, env);
  mkdirSync(join(tmp, 'mem')); writeFileSync(file, '# Taste\r\n<!-- keep me -->\r\n\r\n- [2026-01-02] Old note about paper\r\n');
  for (const rule of ['Use serif headlines on client sites', 'use serif headlines on client site', 'Never use serif headlines on client sites', 'Body text 16px on phones', 'Body text 18px on phones']) await learn('add', 'all', rule);
  const t = readFileSync(file, 'utf8'); for (const k of [/keep me/, /Old note about paper/, /\(x2\) Use serif/, /\] Never use serif/, /16px/, /18px/]) assert.match(t, k);
  const s = read(await script('sense.mjs', [tmp, '--json'], env)); assert.match(s.learned.all[0], /^\(x2\) Use serif/);
  assert.equal((await learn('forget', 'all', 'serif')).code, 2, 'Must refuse when several rules match'); assert.equal((await learn('forget', 'all', 'Never use serif')).code, 0); assert.doesNotMatch(readFileSync(file, 'utf8'), /Never use/);
  writeFileSync(join(tmp, 'mem', 'film.md'), '# Film\n' + Array.from({ length: 30 }, (_, i) => `- [2026-01-01] rule${i} word${i}`).join('\n')); const full = await learn('add', 'film', 'something else entirely'); assert.equal(full.code, 2); assert.match(full.err, /Nothing was saved/);
  assert.equal((await learn('add', 'nonsense', 'x')).code, 2);
});
