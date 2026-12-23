#!/usr/bin/env node
/* Reports what is really in the folder, so the agent fits the project instead of guessing. Reads only, zero deps.
   node sense.mjs [folder or file] [--craft page|motion|film|cut|study] [--json]
   With --craft, notes and companions are for that craft only. Without it, for whatever the folder suggests. */
import { execFile } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { homedir } from 'node:os';
import { basename, delimiter, dirname, extname, join, relative, resolve } from 'node:path';
import { FILES, ranked } from './learn.mjs';

const args = process.argv.slice(2), at = args.indexOf('--craft'), craft = at >= 0 ? args.splice(at, 2)[1] : null, given = resolve(args.find((a) => !a.startsWith('--')) || '.');
if (at >= 0 && (!FILES[craft] || craft === 'all')) { console.error('--craft takes one of: ' + Object.keys(FILES).filter((c) => c !== 'all').join(', ')); process.exit(2); }
if (!existsSync(given)) { console.error('Not found: ' + given); process.exit(2); }
const single = !statSync(given).isDirectory(), root = single ? dirname(given) : given;

/* A short walk: enough to know the project, never a crawl of a whole disk. */
const SKIP = /^(node_modules|\.git|dist|build|out|\.next|\.nuxt|\.svelte-kit|\.eye|\.cache|coverage|venv|\.venv|__pycache__|vendor|AppData|\$Recycle\.Bin|Windows)$/i;
const files = []; let cut = false; const until = Date.now() + 1500;
if (single) files.push(given);
else for (let level = [root], depth = 0; level.length && depth < 5; depth++) {
  const next = [];
  for (const dir of level) {
    if (files.length > 4000 || Date.now() > until) { cut = true; break; }
    let list = []; try { list = readdirSync(dir, { withFileTypes: true }); } catch { continue; }
    for (const e of list) { if (e.isDirectory()) { if (!SKIP.test(e.name)) next.push(join(dir, e.name)); } else if (e.isFile()) files.push(join(dir, e.name)); }
  }
  level = next;
}
const rel = (f) => relative(root, f).replaceAll('\\', '/') || basename(f);
const by = (re) => files.filter((f) => re.test(f)), text = (f) => { try { return statSync(f).size < 400000 ? readFileSync(f, 'utf8') : ''; } catch { return ''; } };

const deps = {};
for (const f of by(/[\\/]package\.json$/).slice(0, 8)) try { const p = JSON.parse(text(f)); Object.assign(deps, p.dependencies, p.devDependencies); } catch { /* not readable, skip */ }
const has = (names) => names.filter((n) => deps[n]).map((n) => `${n} ${deps[n]}`);
const html = by(/\.html?$/i).slice(0, 12), htmlText = html.map(text).join('\n'), py = by(/\.py$/i).slice(0, 40).filter((f) => /^\s*(from|import) manim/m.test(text(f)));
const framework = has(['next', 'react', 'vue', 'nuxt', 'svelte', '@sveltejs/kit', 'astro', '@angular/core', 'solid-js', 'react-native', 'expo']);
if (!framework.length && html.length) framework.push('plain HTML');
if (by(/pubspec\.yaml$/).length) framework.push('Flutter'); if (by(/\.swift$/).length) framework.push('Swift');
const motion = has(['gsap', '@gsap/react', 'motion', 'framer-motion', 'react-spring', '@react-spring/web', 'animejs', 'lenis', 'three', '@react-three/fiber', 'lottie-web', 'lottie-react', '@rive-app/react-canvas']);
if (!deps.gsap && /gsap(\.min)?\.js|\/gsap@/.test(htmlText)) motion.push('gsap (script tag)');
if (!deps.three && /three(\.module)?(\.min)?\.js|\/three@/.test(htmlText)) motion.push('three (script tag)');
const engine = has(['remotion', 'kinetograph', '@kinetographdev/core', '@motion-canvas/core', '@revideo/core']); if (py.length) engine.push(`manim (${rel(py[0])})`);
const kit = has(['tailwindcss', '@radix-ui/themes', '@mui/material', '@fluentui/react-components', '@carbon/react', '@chakra-ui/react', 'antd', 'bootstrap']);
if (by(/[\\/]components\.json$/).length) kit.push('shadcn/ui');
const rules = by(/[\\/](DESIGN|BRAND|SPEC|STYLE_?GUIDE)\.md$|[\\/]tokens\.(css|json)$|[\\/]theme\.(css|ts|js|json)$|[\\/]taste[\\/][^\\/]+\.md$|[\\/]taste[\\/][^\\/]+[\\/]index\.html$|[\\/]timeline\.json$|style-tokens\.json$/i).map(rel).slice(0, 10);

const PATH = (process.env.PATH || '').split(delimiter), EXT = process.platform === 'win32' ? ['.exe', '.cmd', '.bat'] : [''];
const onPath = (n) => PATH.some((d) => d && EXT.some((e) => existsSync(join(d, n + e))));
const tools = Object.fromEntries(['ffmpeg', 'ffprobe', 'manim', 'yt-dlp', 'whisper', 'whisperx', 'rea-video', 'kinetograph'].map((t) => [t, onPath(t)]));

const code = framework.length > 0, videos = by(/\.(mp4|mov|mkv|webm|avi|m4v|mts)$/i);
/* Clips a website serves are part of the page, not footage waiting to be edited. */
const served = code && !engine.length ? videos.filter((f) => /(^|\/)(public|static|assets|media|images|img|videos?)\//i.test(rel(f))) : [];
const clips = videos.filter((f) => !served.includes(f)), sounds = by(/\.(wav|mp3|m4a|aac|flac|ogg)$/i), pictures = by(/\.(png|jpe?g|webp|avif|tiff?|heic)$/i);
const probe = (f) => new Promise((ok) => execFile('ffprobe', ['-v', 'quiet', '-print_format', 'json', '-show_streams', '-show_format', f], { timeout: 8000, maxBuffer: 4e6 }, (e, out) => {
  try {
    const p = JSON.parse(out), v = p.streams.find((s) => s.codec_type === 'video'), a = p.streams.find((s) => s.codec_type === 'audio'), [n, d] = (v.avg_frame_rate || '0/1').split('/').map(Number);
    const turn = Math.abs(+(v.side_data_list?.find((s) => s.rotation !== undefined)?.rotation || v.tags?.rotate || 0)) % 180 === 90, w = turn ? v.height : v.width, h = turn ? v.width : v.height;
    ok({ file: rel(f), size: `${w}x${h}`, shape: w > h * 1.1 ? 'wide' : h > w * 1.1 ? 'tall' : 'square', fps: +(n / (d || 1)).toFixed(2), seconds: +(+p.format.duration || 0).toFixed(1), sound: !!a, ...(turn ? { turned: true } : {}), ...(/arib-std-b67|smpte2084|log/.test(v.color_transfer || '') ? { colour: 'HDR or log, convert first' } : {}) });
  } catch { ok({ file: rel(f), unreadable: true }); }
}));
const footage = tools.ffprobe ? await Promise.all(clips.slice(0, 12).map(probe)) : clips.slice(0, 12).map((f) => ({ file: rel(f), notProbed: true }));

/* What the folder suggests. The user's request decides; this only breaks ties. */
const hints = [];
if (engine.length) hints.push(['film', `video project: ${engine[0]}`]);
if (code && !(engine.length && framework.every((f) => /^react /.test(f)))) hints.push(['page', framework.join(', ')]);
if (clips.length && !engine.length) hints.push([single ? 'study' : 'cut', single ? 'a single video; cut if they want it edited' : `${clips.length} video file${clips.length > 1 ? 's' : ''}`]);
if (motion.length && !engine.length) hints.push(['motion', `already uses ${motion[0]}`]);
if (single && /\.(png|jpe?g|webp)$/i.test(given)) hints.push(['study', 'a single image']);

const wanted = new Set(craft ? [craft] : hints.map(([c]) => c));
const COMPANIONS = {
  page: ['impeccable', 'design-taste', 'hallmark', 'ui-design-brain', 'emil-design-eng', 'apple-design', 'ux-skill', 'frontend-design'],
  motion: ['animate', 'review-animations', 'gsap-core', 'gsap-scrolltrigger', 'gsap-timeline', 'gsap-plugins', 'gsap-react', 'gsap-performance', 'emil-apple-design', 'animate-expo'],
  film: ['remotion-markup', 'remotion-render', 'remotion-best-practices', 'kinetograph', 'kinetograph-markup', 'kinetograph-render', 'cinetic-studio', 'cinetic', 'manim', 'manimce-best-practices', 'motiongraphic'],
  cut: ['ref-video-editor', 'remotion-captions', 'watch', 'signature-reel'], study: ['extract-taste', 'rea-video', 'kinetograph-taste-clone', 'watch']
};
const skillDirs = [...new Set([join(root, '.claude/skills'), join(root, '.agents/skills'), join(homedir(), '.claude/skills'), join(homedir(), '.agents/skills'), join(homedir(), '.codex/skills')])];
const companions = Object.fromEntries(Object.entries(COMPANIONS).map(([c, list]) => [c, list.filter((n) => skillDirs.some((d) => existsSync(join(d, n, 'SKILL.md'))))]).filter(([c, l]) => l.length && wanted.has(c)));
const learned = Object.fromEntries(['all', ...wanted].map((c) => [c, ranked(c).slice(0, c === 'all' ? 4 : 3).map((r) => (r.times > 1 ? `(x${r.times}) ` : '') + r.rule)]).filter(([, l]) => l.length));

const warnings = [];
if (!craft) warnings.push('once the craft is chosen, --craft <name> gives its companions and saved corrections');
if (cut) warnings.push('large folder, only part of it was read; point at the project folder for a full answer');
const rates = [...new Set(footage.map((f) => f.fps).filter(Boolean))]; if (rates.length > 1) warnings.push(`mixed frame rates: ${rates.join(', ')}`);
if (clips.length && !tools.ffmpeg) warnings.push('video found but ffmpeg is not installed');
if (clips.length > 12) warnings.push(`${clips.length} clips found, first 12 listed`);
const report = { folder: single ? rel(given) : basename(root), hints: hints.map(([craft, why]) => ({ craft, why })), stance: rules.length || kit.length ? 'follow the existing system' : code || engine.length ? 'existing code, no written design rules' : 'open field', framework, designRules: rules, componentKit: kit, motionLibraries: motion, videoEngine: engine, footage, clipsServedBySite: served.length, sounds: sounds.slice(0, 8).map(rel), pictures: pictures.length, tools: Object.keys(tools).filter((t) => tools[t]), companions, learned, warnings };

if (args.includes('--json')) console.log(JSON.stringify(report, null, 1));
else {
  const line = (k, v) => { if (v && v.length) console.log(`${k}: ${Array.isArray(v) ? v.join(', ') : v}`); };
  line('folder', report.folder); line('suggests', hints.map(([c, w]) => `${c} (${w})`).join('; ') || 'nothing yet, go by the request'); line('stance', report.stance);
  line('built with', framework); line('design rules, read first', rules); line('component kit', kit); line('motion', motion); line('video engine', engine);
  for (const f of footage) console.log(`clip: ${f.file}${f.unreadable ? ' (could not be read)' : f.notProbed ? '' : ` ${f.size} ${f.shape} ${f.fps}fps ${f.seconds}s ${f.sound ? 'sound' : 'silent'}${f.turned ? ', turned on its side' : ''}${f.colour ? ', ' + f.colour : ''}`}`);
  if (served.length) line('clips the site serves', String(served.length)); line('sound files', report.sounds); if (pictures.length) line('pictures', String(pictures.length)); line('tools', report.tools);
  for (const [c, l] of Object.entries(companions)) line(`companions for ${c}`, l);
  for (const [c, l] of Object.entries(learned)) for (const r of l) console.log(`learned (${c}): ${r}`);
  for (const w of warnings) console.log('note: ' + w);
}
