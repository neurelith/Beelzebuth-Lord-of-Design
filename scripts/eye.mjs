#!/usr/bin/env node
/* Looks at the RENDERED page: screenshots, real faults, machine-made tells, and likeness to earlier builds.
   Uses installed Chrome/Edge over its debug port. No npm packages. Node 22+.
   node eye.mjs <page.html|url> [--out dir] [--twin twin.json] [--ledger file] [--save "name"] */
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const args = process.argv.slice(2);
const flag = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const target = args[0];
if (!target || target.startsWith('--')) { console.error('usage: node eye.mjs <page.html|url> [--out dir] [--ledger file] [--save "name"]'); process.exit(2); }
if (typeof WebSocket === 'undefined') { console.error('eye.mjs needs Node 22 or newer. Nothing was checked.'); process.exit(3); }
const url = /^https?:/.test(target) ? target : pathToFileURL(resolve(target)).href;
if (url.startsWith('file:') && !existsSync(resolve(target))) { console.error('Page not found: ' + target); process.exit(2); }
const out = resolve(flag('out', join(url.startsWith('file:') ? dirname(resolve(target)) : '.', '.eye')));
const ledgerPath = resolve(flag('ledger', join(process.env.BEELZEBUTH_MEMORY_DIR || join(homedir(), '.beelzebuth-memory'), 'builds.json')));
const browser = [process.env.CHROME_PATH, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'].find((p) => p && existsSync(p));
if (!browser) { console.error('No Chrome or Edge found (set CHROME_PATH). Nothing was checked.'); process.exit(3); }

const profile = mkdtempSync(join(tmpdir(), 'eye-'));
const proc = spawn(browser, ['--headless=new', '--remote-debugging-port=0', '--user-data-dir=' + profile, '--no-first-run', '--hide-scrollbars', '--disable-extensions', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows', '--disable-background-timer-throttling', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const wsUrl = await new Promise((ok, no) => {
  let buf = ''; const t = setTimeout(() => no(new Error('browser did not start')), 20000);
  proc.stderr.on('data', (d) => { buf += d; const m = /ws:\/\/\S+/.exec(buf); if (m) { clearTimeout(t); ok(m[0]); } });
});
const ws = new WebSocket(wsUrl); await new Promise((r, x) => { ws.onopen = r; ws.onerror = x; });
let id = 0; const pend = new Map(); const events = [];
ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id) { const p = pend.get(d.id); pend.delete(d.id); d.error ? p.no(new Error(d.error.message)) : p.ok(d.result); } else events.push(d); };
const send = (method, params = {}, sessionId) => new Promise((ok, no) => {
  const n = ++id, t = setTimeout(() => { pend.delete(n); no(new Error(`browser stalled on ${method} ${String(params.expression || '').slice(0, 60)}`)); }, 15000);
  pend.set(n, { ok: (r) => { clearTimeout(t); ok(r); }, no: (e) => { clearTimeout(t); no(e); } });
  ws.send(JSON.stringify({ id: n, method, params, sessionId }));
});

const look = readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'eye-page.js'), 'utf8');
async function view(name, width, height) {
  const { targetId } = await send('Target.createTarget', { url: 'about:blank', newWindow: true });
  const { sessionId: s } = await send('Target.attachToTarget', { targetId, flatten: true });
  const ev = async (expression) => { const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }, s); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || 'page script failed'); return r.result.value; };
  await send('Emulation.setFocusEmulationEnabled', { enabled: true }, s); await send('Page.enable', {}, s); await send('Runtime.enable', {}, s);
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false }, s);
  await send('Page.navigate', { url }, s);
  for (let i = 0; i < 100 && !events.some((e) => e.sessionId === s && e.method === 'Page.loadEventFired'); i++) await sleep(100);
  // Scrollbars are hidden in screenshots, so a reserved gutter would show as a false empty strip.
  await ev("document.head.appendChild(Object.assign(document.createElement('style'),{textContent:'html,body{scrollbar-gutter:auto!important}'}))&&1");
  await ev('Promise.race([document.fonts.ready.then(()=>1),new Promise(r=>setTimeout(r,4000))])'); await sleep(1200);
  const snap = async (file, clip) => { const { data } = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: !!clip, ...(clip ? { clip } : {}) }, s); writeFileSync(join(out, file), Buffer.from(data, 'base64')); };
  await snap(`${name}-first.png`);
  const H = await ev('document.documentElement.scrollHeight');
  for (let y = 0; y < Math.min(H, 14000); y += height / 2) { await ev(`scrollTo(0,${y})`); await sleep(90); }
  await ev('scrollTo(0,0)'); await sleep(500);
  const scale = Math.min(1, 1500 / width, 5200 / H);
  await snap(`${name}-whole.png`, { x: 0, y: 0, width, height: Math.min(H, 14000), scale });
  const r = await ev(`(${look})()`);
  r.scriptErrors = events.filter((e) => e.sessionId === s && e.method === 'Runtime.exceptionThrown').map((e) => (e.params.exceptionDetails.exception?.description || e.params.exceptionDetails.text).split('\n')[0]);
  return r;
}

let desk, phone;
try { mkdirSync(out, { recursive: true }); [desk, phone] = await Promise.all([view('desktop', 1440, 900), view('phone', 390, 844)]); }
catch (e) { console.error(`Could not finish looking at the page: ${e.message}. Treat this page as NOT checked.`); process.exitCode = 3; }
finally { try { await send('Browser.close'); } catch { /* already closing */ } proc.kill(); await sleep(300); try { rmSync(profile, { recursive: true, force: true, maxRetries: 5 }); } catch { /* temp profile, the system clears it */ } }

if (!desk || !phone) process.exit(3);

const faults = [];
for (const [where, r] of [['desktop', desk], ['phone', phone]]) {
  for (const f of r.lowContrast) faults.push(`${where}: "${f.text}" is ${f.ratio}:1 (${f.ink} on ${f.ground}), needs ${f.need}:1`);
  if (r.sideways > 1) faults.push(`${where}: page scrolls sideways by ${r.sideways}px; widest offender ${r.widest}`);
  for (const c of r.cutOff) faults.push(`${where}: text cut off in ${c}`);
  for (const c of r.collisions) faults.push(`${where}: text overlaps: ${c}`);
  for (const e of r.scriptErrors) faults.push(`${where}: script error ${e}`);
}
for (const t of phone.smallTargets) faults.push(`phone: ${t} is too small to tap reliably (24px floor, aim for 44)`);
if (!desk.actionInFirstView) faults.push('desktop: no button, link-button or field is visible before scrolling');
if (!phone.actionInFirstView) faults.push('phone: no button, link-button or field is visible before scrolling');

// Likeness: compare what was rendered, not what was intended, with every saved build.
let ledger = []; try { ledger = JSON.parse(readFileSync(ledgerPath, 'utf8')); } catch { /* first build */ }
const lab = ([r, g, b]) => { const f = [r, g, b].map((v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); const l = Math.cbrt(0.4122 * f[0] + 0.5363 * f[1] + 0.0514 * f[2]), m = Math.cbrt(0.2119 * f[0] + 0.6807 * f[1] + 0.1074 * f[2]), s = Math.cbrt(0.0883 * f[0] + 0.2817 * f[1] + 0.63 * f[2]); return [0.2105 * l + 0.7936 * m - 0.0041 * s, 1.978 * l - 2.4286 * m + 0.4506 * s, 0.0259 * l + 0.7828 * m - 0.8087 * s]; };
const close = (a, b) => { const x = lab(a), y = lab(b); return Math.hypot(x[0] - y[0], 3 * (x[1] - y[1]), 3 * (x[2] - y[2])) < 0.09; };
const mark = { grounds: desk.grounds, inks: desk.accents, faces: desk.faces, plan: desk.plan, tells: Object.keys(desk.tells) };
const likeness = (p, q) => {
  const parts = { 'main ground': close(p.grounds[0], q.grounds[0]), 'second ground': !!(p.grounds[1] && q.grounds[1] && close(p.grounds[1], q.grounds[1])), accent: !!(p.inks[0] && q.inks[0] && close(p.inks[0], q.inks[0])), 'lead typeface': p.faces[0] === q.faces[0], 'opening layout': p.plan === q.plan };
  const same = Object.keys(parts).filter((k) => parts[k]); return { score: same.length / 5, same };
};
const nearest = ledger.map((b) => ({ name: b.name, ...likeness(mark, b.mark) })).sort((a, b) => b.score - a.score)[0] || null;
if (args.includes('--save')) { mkdirSync(dirname(ledgerPath), { recursive: true }); const name = flag('save', target); ledger = ledger.filter((b) => b.name !== name).concat({ name, date: new Date().toISOString().slice(0, 10), mark }).slice(-40); writeFileSync(ledgerPath, JSON.stringify(ledger, null, 1)); }


// The twin: the page the designer would have made on autopilot, written down before designing.
let twin = null;
if (flag('twin')) {
  const t = JSON.parse(readFileSync(resolve(flag('twin')), 'utf8')), hex = /^#?([0-9a-f]{6})$/i.exec(t.ground || '');
  const survived = [], kinds = (l) => new Set((l || []).map((x) => x.replace(/row of \d+/, 'row')));
  if (hex && close(desk.grounds[0], [0, 2, 4].map((i) => parseInt(hex[1].slice(i, i + 2), 16)))) survived.push('ground colour');
  if (t.face && desk.faces.some((f) => f.toLowerCase() === t.face.toLowerCase())) survived.push('typeface');
  if (t.opening && t.opening.toLowerCase() === desk.plan) survived.push('opening layout');
  const was = kinds(t.sections), now = kinds(desk.sections), shared = [...was].filter((x) => now.has(x)).length;
  if (was.size && shared / was.size >= 0.6) survived.push('running order');
  twin = { survived, verdict: survived.length >= 2 ? 'Still the twin. Change the composition, not the palette.' : 'Clear of the twin.' };
}
const kindsNow = desk.sections.map((x) => x.replace(/row of \d+/, 'row'));
if (/heading left, picture right/.test(desk.plan) && kindsNow.includes('row') && kindsNow.includes('questions')) desk.tells['stock running order'] = [desk.sections.join(' > ')];

console.log(JSON.stringify({ faults, twin, tells: desk.tells, unreadable: { note: 'text over pictures or gradients that maths cannot judge; check these by eye', count: desk.unjudged }, likeness: nearest && { to: nearest.name, score: nearest.score, shared: nearest.same }, facts: { typefaces: desk.faces, textSizes: desk.sizes, words: desk.words, grounds: desk.grounds.map((c) => 'rgb(' + c + ')'), opening: desk.plan, runningOrder: desk.sections }, screenshots: ['desktop-first', 'desktop-whole', 'phone-first', 'phone-whole'].map((n) => join(out, n + '.png')) }, null, 1));
process.exit(faults.length ? 1 : 0);
