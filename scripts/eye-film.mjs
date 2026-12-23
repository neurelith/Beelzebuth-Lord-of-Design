#!/usr/bin/env node
/* Watches the EXPORTED video: every frame, small, in one pass; loudness in another; then a contact sheet. Needs ffmpeg and ffprobe.
   node eye-film.mjs <video> [--out dir] [--lufs -14] [--against reference.mp4] [--study] [--from seconds] [--max 180] */
import { execFile, spawn } from 'node:child_process';
import { existsSync, mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';

const args = process.argv.slice(2), flag = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const target = args[0], study = args.includes('--study'), against = flag('against');
if (!target || target.startsWith('--')) { console.error('usage: node eye-film.mjs <video> [--out dir] [--lufs -14] [--against reference] [--study] [--from s] [--max 180]'); process.exit(2); }
for (const f of [target, against].filter(Boolean)) if (!existsSync(resolve(f))) { console.error('Video not found: ' + f); process.exit(2); }
const out = resolve(flag('out', join(dirname(resolve(target)), '.eye'))), goal = +flag('lufs', -14), from = +flag('from', 0), max = +flag('max', 180);
if (![goal, from, max].every(Number.isFinite) || max <= 0 || from < 0) { console.error('--lufs, --from and --max need numbers.'); process.exit(2); }
const run = (cmd, a) => new Promise((ok, no) => execFile(cmd, a, { maxBuffer: 5e7 }, (e, so, se) => (e ? no(new Error(e.code === 'ENOENT' ? `${cmd} is not installed` : se.trim().split('\n').slice(-2).join(' '))) : ok({ so, se }))));
const r2 = (n) => Math.round(n * 100) / 100;
const PW = 64, PH = 36, N = PW * PH, trim = ['-ss', String(from), '-t', String(max)];
const linear = Float64Array.from({ length: 256 }, (_, v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });

async function probe(file) {
  const p = JSON.parse((await run('ffprobe', ['-v', 'error', '-print_format', 'json', '-show_streams', '-show_format', file])).so), v = p.streams.find((s) => s.codec_type === 'video' && !s.disposition?.attached_pic), a = p.streams.find((s) => s.codec_type === 'audio');
  if (!v) throw new Error('there is no picture in this file');
  const [n, d] = v.avg_frame_rate.split('/').map(Number), whole = +p.format.duration || +v.duration || 0;
  const turn = Math.abs(+(v.side_data_list?.find((s) => s.rotation !== undefined)?.rotation || 0)) % 180 === 90;
  return { w: turn ? v.height : v.width, h: turn ? v.width : v.height, fps: n / (d || 1) || 30, whole, pix: v.pix_fmt, tag: v.color_space, codec: v.codec_name, vs: +v.duration || whole, as: a ? +a.duration || whole : null };
}

const PIXELS = N * 3;
const gap = (a, b) => { let s = 0, top = 0; for (let i = 0; i < PIXELS; i++) { const d = Math.abs(a[i] - b[i]); s += d; if (d > top) top = d; } return [s / PIXELS, top]; };
/* Reads every frame at thumbnail size, about 7 KB each. */
const frames = (file, fps) => new Promise((ok, no) => {
  const p = spawn('ffmpeg', ['-v', 'error', ...trim, '-i', file, '-an', '-vf', `fps=${fps},scale=${PW}:${PH}:flags=area`, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], { stdio: ['ignore', 'pipe', 'pipe'] });
  const size = PIXELS, list = [], bins = new Map(); let hold = Buffer.alloc(0), prev = null, first = null, err = '';
  const one = (f) => {
    let sum = 0, sq = 0; const quad = [0, 0, 0, 0];
    for (let i = 0; i < N; i++) { const r = f[i * 3], g = f[i * 3 + 1], b = f[i * 3 + 2], y = 0.2126 * r + 0.7152 * g + 0.0722 * b; sum += y; sq += y * y; quad[((i % PW) >= PW / 2 ? 1 : 0) + (i >= N / 2 ? 2 : 0)] += 0.2126 * linear[r] + 0.7152 * linear[g] + 0.0722 * linear[b]; if (list.length % 6 === 0) { const k = ((r >> 5) << 6) | ((g >> 5) << 3) | (b >> 5), c = bins.get(k) || [0, 0, 0, 0]; c[0]++; c[1] += r; c[2] += g; c[3] += b; bins.set(k, c); } }
    const mean = sum / N, d = prev ? gap(f, prev) : [0, 0]; first ||= f;
    list.push({ mean, spread: Math.sqrt(Math.max(0, sq / N - mean * mean)), d: d[0], top: d[1], since: list.length <= fps * 2 ? gap(f, first)[0] : 0, pic: f, quad: quad.map((q) => q / (N / 4)) });
    prev = f;
  };
  p.stdout.on('data', (c) => { hold = hold.length ? Buffer.concat([hold, c]) : c; let at = 0; while (hold.length - at >= size) { one(Uint8Array.prototype.slice.call(hold, at, at + size)); at += size; } hold = hold.subarray(at); });
  p.stderr.on('data', (d) => { err += d; }); p.on('error', () => no(new Error('ffmpeg is not installed')));
  p.on('close', () => (list.length ? ok({ list, bins, broken: err.trim().split('\n')[0] }) : no(new Error(err.trim().split('\n')[0] || 'no frames could be read'))));
});

async function loudness(file) {
  const { se } = await run('ffmpeg', ['-hide_banner', '-nostats', ...trim, '-i', file, '-vn', '-af', 'ebur128=peak=true:framelog=quiet', '-f', 'null', '-']), s = se.slice(se.lastIndexOf('Summary:'));
  const num = (re) => { const m = re.exec(s); return m ? (m[1] === '-inf' ? -Infinity : +m[1]) : null; };
  return { lufs: num(/I:\s+(-?[\d.]+|-inf) LUFS/), peak: num(/Peak:\s+(-?[\d.]+|-inf) dBFS/) };
}

function spans(list, test, fps, least) { const res = []; let s = -1; for (let i = 0; i <= list.length; i++) { if (i < list.length && test(list[i], i)) { if (s < 0) s = i; } else if (s >= 0) { if ((i - s) / fps >= least) res.push([s, i]); s = -1; } } return res; }

/* A change of shot is a rise in movement far above what surrounds it: one frame for a hard cut, a few for a quick slide
   or whip. The picture after it must differ from the picture before it, which rules out flashes and shakes. */
function findCuts(l, fps) {
  const apart = Math.max(3, Math.round(fps * 0.15)), reach = Math.round(fps * 0.4), widest = Math.round(fps * 0.25), taken = [];
  const peaks = l.map((f, i) => i).filter((i) => i > 0 && l[i].d >= 9 && l[i].d >= l[i - 1].d && l[i].d >= (l[i + 1]?.d ?? 0)).sort((a, b) => l[b].d - l[a].d);
  for (const i of peaks) {
    if (taken.some((t) => Math.abs(t - i) < apart)) continue;
    let a = i, b = i; const low = l[i].d * 0.4; while (a > 1 && l[a - 1].d > low) a--; while (b < l.length - 1 && l[b + 1].d > low) b++;
    if (b - a + 1 > widest) continue;
    const near = l.slice(Math.max(1, a - reach), a).concat(l.slice(b + 1, b + 1 + reach)).map((f) => f.d).sort((x, y) => x - y), usual = near[Math.floor(near.length * 0.3)] || 0; // the calm part, so a run of fast cuts does not hide itself
    if (l[i].d < 3 * usual + 5) continue;
    const settled = Math.min(l.length - 1, b + 2); if (gap(l[a - 1].pic, l[settled].pic)[0] < Math.max(9, l[i].d * 0.3)) continue;
    taken.push(i);
  }
  return taken.sort((a, b) => a - b);
}

/* Opposing swings of a tenth in brightness, per quarter of the picture. A careful guess, not a certified seizure test. */
function flashes(l, fps) {
  let worst = 0, at = 0;
  for (let q = 0; q < 4; q++) { const turns = []; let base = l[0].quad[q], dir = 0; for (let i = 1; i < l.length; i++) { const v = l[i].quad[q]; if (dir >= 0 && v < base - 0.1 && v < 0.8) { turns.push(i); dir = -1; base = v; } else if (dir <= 0 && v > base + 0.1 && base < 0.8) { turns.push(i); dir = 1; base = v; } else if ((dir > 0 && v > base) || (dir < 0 && v < base)) base = v; }
    for (let a = 0, b = 0; b < turns.length; b++) { while (turns[b] - turns[a] >= fps) a++; const n = (b - a + 1) / 2; if (n > worst) { worst = n; at = turns[a]; } } }
  return { perSecond: Math.floor(worst), at: r2(from + at / fps) };
}

async function watch(file) {
  const info = await probe(file), fps = Math.min(60, info.fps), [{ list: l, bins, broken }, sound] = await Promise.all([frames(file, fps), info.as === null ? null : loudness(file)]);
  const at = (i) => r2(from + i / fps), cuts = findCuts(l, fps), edges = [0, ...cuts, l.length], shots = edges.slice(1).map((e, i) => (e - edges[i]) / fps), sorted = [...shots].sort((a, b) => a - b), mean = shots.reduce((a, b) => a + b, 0) / shots.length;
  const total = [...bins.values()].reduce((a, c) => a + c[0], 0), hex = (c) => '#' + [1, 2, 3].map((k) => Math.round(c[k] / c[0]).toString(16).padStart(2, '0')).join('');
  const lively = l.slice(0, Math.ceil(fps * 2) + 1).findIndex((f) => f.since > 4);
  return { info, fps, l, at, cuts, shots, broken, sound, flash: flashes(l, fps), firstChange: lively < 0 ? null : r2(lively / fps),
    rhythm: { shots: shots.length, median: r2(sorted[sorted.length >> 1]), shortest: r2(sorted[0]), longest: r2(sorted.at(-1)), variety: r2(Math.sqrt(shots.reduce((a, b) => a + (b - mean) ** 2, 0) / shots.length) / mean) },
    palette: [...bins.values()].sort((a, b) => b[0] - a[0]).slice(0, 6).map((c) => `${hex(c)} ${Math.round((c[0] / total) * 100)}%`) };
}

async function sheet(file, v, name) {
  const count = v.l.length, edges = [0, ...v.cuts, count], picks = new Set();
  if (study && v.cuts.length) { const every = Math.max(1, Math.ceil((edges.length - 1) / 24)); for (let i = 0; i < edges.length - 1; i += every) picks.add(Math.floor((edges[i] + edges[i + 1]) / 2)); }
  else for (let i = 0; i < 20; i++) picks.add(Math.round((i * (count - 1)) / 19));
  const list = [...picks].sort((a, b) => a - b), tall = v.info.h > v.info.w * 1.1, cols = tall ? 8 : 5, dest = join(out, name);
  const zones = tall && !study ? ['drawbox=0:0:iw:ih*0.12:red@0.13:fill', 'drawbox=0:ih*0.8:iw:ih*0.2:red@0.13:fill', 'drawbox=iw*0.85:ih*0.12:iw*0.15:ih*0.68:red@0.13:fill'] : [];
  await run('ffmpeg', ['-v', 'error', '-y', ...trim, '-i', file, '-an', '-vf', [`fps=${v.fps}`, `select='${list.map((n) => `eq(n\\,${n})`).join('+')}'`, `scale=${tall ? 200 : 320}:-2`, ...zones, `tile=${cols}x${Math.ceil(list.length / cols)}:padding=6:color=gray`].join(','), '-frames:v', '1', '-update', '1', dest]);
  return { file: dest, order: 'left to right, top to bottom', cellSeconds: list.map(v.at) };
}

try {
  mkdirSync(out, { recursive: true });
  const [v, ref] = await Promise.all([watch(resolve(target)), against ? watch(resolve(against)) : null]), { info, l, at, fps } = v, faults = [], tells = {}, last = l.length;
  const seen = last / fps, part = info.whole - from > max + 0.5;
  if (v.broken) faults.push('damaged video: ' + v.broken);
  if (!study) {
    if (l[0].spread < 2.5 && from === 0) faults.push(`opens on an empty ${l[0].mean < 16 ? 'black' : 'flat'} frame; the first frame is also the thumbnail`);
    for (const [a, b] of spans(l, (f) => f.mean < 8 && f.spread < 2.5, fps, 0.15)) if (a > 0 && b < last) faults.push(`black gap ${at(a)}s to ${at(b)}s`);
    if (v.flash.perSecond > 3) faults.push(`flashes about ${v.flash.perSecond} times a second near ${v.flash.at}s; keep it to 3 or fewer, it can trigger seizures`);
    for (const [a, b] of spans(l, (f, i) => i > 0 && f.top <= 3, fps, 1.5)) { const long = (b - a) / fps; if (b >= last && long <= 2.5) continue; if (long > 4) faults.push(`nothing moves for ${r2(long)}s from ${at(a)}s`); else (tells['picture stands still'] ||= []).push(`${at(a)}s for ${r2(long)}s`); }
    if (info.pix !== 'yuv420p') faults.push(`pixel format ${info.pix} will not play on some phones and browsers; export yuv420p`);
    if (info.tag !== 'bt709') tells['colour not tagged Rec.709'] = [String(info.tag || 'no tag')];
    if (v.sound) {
      const { lufs, peak } = v.sound;
      if (lufs === null || lufs <= -69) faults.push('the sound track is silent');
      else { if (Math.abs(lufs - goal) > 2) faults.push(`loudness ${lufs} LUFS, aim for ${goal}`); if (peak > -1) faults.push(`sound peaks at ${peak} dBTP and may crackle; keep under -1`); }
      const drift = info.as - info.vs; if (!part && Math.abs(drift) > 0.25) faults.push(`sound is ${r2(Math.abs(drift))}s ${drift > 0 ? 'longer' : 'shorter'} than the picture`);
    } else tells['no sound track'] = ['fine if intended; say so'];
    if (from === 0 && v.firstChange === null && seen >= 2) tells['slow opening'] = ['the picture barely changes in the first 2 seconds'];
    if (v.rhythm.shots >= 5 && v.rhythm.variety < 0.25) tells['the twin: even beats'] = [`${v.rhythm.shots} shots, all near ${v.rhythm.median}s`];
  }
  const face = (x) => ({ ...x.rhythm, shotsPer10s: r2((x.rhythm.shots * 10) / (x.l.length / x.fps)), firstChangeAt: x.firstChange, lufs: x.sound?.lufs ?? null });
  let compared = null;
  if (ref) { const a = face(v), b = face(ref), away = (x, y) => Math.max(x, y) / (Math.min(x, y) || 0.01), off = []; if (away(a.shotsPer10s, b.shotsPer10s) > 1.35) off.push(a.shotsPer10s > b.shotsPer10s ? 'cuts faster than the reference' : 'cuts slower than the reference'); if (Math.abs(a.variety - b.variety) > 0.25) off.push(a.variety < b.variety ? 'shot lengths are more even than the reference' : 'shot lengths vary more than the reference'); compared = { ours: a, reference: b, differs: off, referencePalette: ref.palette }; }
  const sheets = await Promise.all([sheet(resolve(target), v, study ? 'shots.png' : 'sheet.png'), ref ? sheet(resolve(against), ref, 'reference-sheet.png') : null]);
  console.log(JSON.stringify({ faults, tells, facts: { size: `${info.w}x${info.h}`, fps: r2(info.fps), seconds: r2(info.whole), codec: info.codec, sound: v.sound, rhythm: v.rhythm, firstChangeAt: v.firstChange, cutsAt: v.cuts.slice(0, 80).map(at), palette: v.palette }, ...(compared ? { compared } : {}), ...(part || from > 0 ? { partial: `Only ${r2(from)}s to ${r2(from + seen)}s of ${r2(info.whole)}s was watched. Use --from or --max for the rest.` } : {}), notChecked: 'words and spelling, faces, whether the music suits it. Slow dissolves are not counted as cuts', sheets: sheets.filter(Boolean) }, null, 1));
  process.exitCode = faults.length ? 1 : 0;
} catch (e) { console.error(`Could not finish watching: ${e.message}. Treat this video as NOT checked.`); process.exitCode = 3; }
