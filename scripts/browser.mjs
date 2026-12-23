/* Drives the installed Chrome or Edge over its debug port. Shared by eye.mjs and eye-motion.mjs. No npm packages, Node 22+. */
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export const flagsOf = (args) => (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };

export function pageUrl(target, usage) {
  if (!target || target.startsWith('--')) { console.error(usage); process.exit(2); }
  const url = /^https?:/.test(target) ? target : pathToFileURL(resolve(target)).href;
  if (url.startsWith('file:') && !existsSync(resolve(target))) { console.error('Page not found: ' + target); process.exit(2); }
  return url;
}

export async function openBrowser() {
  if (typeof WebSocket === 'undefined') { console.error('This check needs Node 22 or newer. Nothing was checked.'); process.exit(3); }
  const exe = [process.env.CHROME_PATH, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'].find((p) => p && existsSync(p));
  if (!exe) { console.error('No Chrome or Edge found (set CHROME_PATH). Nothing was checked.'); process.exit(3); }
  const profile = mkdtempSync(join(tmpdir(), 'eye-'));
  const proc = spawn(exe, ['--headless=new', '--remote-debugging-port=0', '--user-data-dir=' + profile, '--no-first-run', '--hide-scrollbars', '--disable-extensions', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows', '--disable-background-timer-throttling', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  const wsUrl = await new Promise((ok, no) => {
    let buf = ''; const t = setTimeout(() => { proc.kill(); no(new Error('browser did not start')); }, 20000);
    proc.stderr.on('data', (d) => { buf += d; const m = /ws:\/\/\S+/.exec(buf); if (m) { clearTimeout(t); ok(m[0]); } });
  });
  const ws = new WebSocket(wsUrl); await new Promise((r, x) => { ws.onopen = r; ws.onerror = x; });
  let id = 0; const pend = new Map(), events = [];
  ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id) { const p = pend.get(d.id); pend.delete(d.id); if (p) d.error ? p.no(new Error(d.error.message)) : p.ok(d.result); } else events.push(d); };
  const send = (method, params = {}, sessionId) => new Promise((ok, no) => {
    const n = ++id, t = setTimeout(() => { pend.delete(n); no(new Error(`browser stalled on ${method} ${String(params.expression || '').slice(0, 60)}`)); }, 15000);
    pend.set(n, { ok: (r) => { clearTimeout(t); ok(r); }, no: (e) => { clearTimeout(t); no(e); } });
    ws.send(JSON.stringify({ id: n, method, params, sessionId }));
  });

  /* A tab at a fixed size. before(send, session) runs ahead of navigation, e.g. to turn on reduced motion. */
  async function tab(url, width, height, before) {
    const { targetId } = await send('Target.createTarget', { url: 'about:blank', newWindow: true });
    const { sessionId: s } = await send('Target.attachToTarget', { targetId, flatten: true });
    const ev = async (expression) => { const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }, s); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || 'page script failed'); return r.result.value; };
    await send('Emulation.setFocusEmulationEnabled', { enabled: true }, s); await send('Page.enable', {}, s); await send('Runtime.enable', {}, s);
    await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false }, s);
    if (before) await before(send, s);
    await send('Page.navigate', { url }, s);
    const loaded = async () => { for (let i = 0; i < 100 && !events.some((e) => e.sessionId === s && e.method === 'Page.loadEventFired'); i++) await sleep(100); };
    const shot = async (params = {}) => Buffer.from((await send('Page.captureScreenshot', { format: 'png', ...params }, s)).data, 'base64');
    return { s, ev, shot, loaded };
  }
  async function close() {
    try { await send('Browser.close'); } catch { /* already closing */ }
    proc.kill(); await sleep(300);
    try { rmSync(profile, { recursive: true, force: true, maxRetries: 5 }); } catch { /* temp profile, the system clears it */ }
  }
  return { send, events, tab, close };
}
