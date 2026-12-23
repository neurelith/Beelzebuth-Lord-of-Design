#!/usr/bin/env node
/* Watches a page MOVE: three visits (normal, reduced motion, scripts off), every animation from any library, and a strip of the opening.
   Uses installed Chrome/Edge. No npm packages. Node 22+.
   node eye-motion.mjs <page.html|url> [--out dir] */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { flagsOf, openBrowser, pageUrl, sleep } from './browser.mjs';

const args = process.argv.slice(2), flag = flagsOf(args), target = args[0];
const url = pageUrl(target, 'usage: node eye-motion.mjs <page.html|url> [--out dir]');
const out = resolve(flag('out', join(url.startsWith('file:') ? dirname(resolve(target)) : '.', '.eye')));
const W = 1440, H = 900;

/* Runs before the page's own code. CSS and WAAPI are read from the browser; libraries that write inline styles
   (GSAP, Motion, hand-written loops) are caught by watching the style attribute change frame after frame. */
const RECORDER = `(() => {
  const LAYOUT = /^(width|height|top|left|right|bottom|margin|padding|inset|font-size|border.*width)/, seen = new Map(), last = new WeakMap(); let frame = 0;
  const kebab = (k) => k.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase());
  const label = (e) => { const t = (e.innerText || e.getAttribute?.('aria-label') || '').trim().replace(/\\s+/g, ' ').slice(0, 28), c = (e.getAttribute?.('class') || '').trim().split(/\\s+/)[0]; return '<' + e.tagName.toLowerCase() + (c ? '.' + c : '') + '>' + (t ? ' "' + t + '"' : ''); };
  const rec = (e) => { if (!seen.has(e)) seen.set(e, { props: {}, ms: 0, loop: false, zero: false, up: false, faint: false, clock: false }); return seen.get(e); };
  const start = (r, transform, opacity) => { if (transform) { if (/scale(3d)?\\(0(\\.0*)?[,)]|matrix\\(0, 0, 0, 0/.test(transform)) r.zero = true; const m = /translateY\\((-?[\\d.]+)|translate(?:3d)?\\(0(?:px|%)?, ?(-?[\\d.]+)|matrix\\(1, 0, 0, 1, 0, (-?[\\d.]+)/.exec(transform); if (m && +(m[1] || m[2] || m[3]) > 0) r.up = true; } if (opacity !== undefined && opacity !== '' && +opacity < 0.5) r.faint = true; };
  const began = (t) => { if (!(window.__began <= t)) window.__began = t; };
  const tick = () => {
    frame++;
    for (const a of document.getAnimations?.() || []) {
      const e = a.effect?.target; if (!e || a.playState !== 'running') continue;
      const t = a.effect.getComputedTiming(), keys = a.effect.getKeyframes(); if (!(t.duration > 50)) continue;
      const r = rec(e), scroll = a.timeline && !(a.timeline instanceof DocumentTimeline); if (!scroll) began(performance.now() - Math.max(0, a.currentTime || 0));
      for (const k of new Set(keys.flatMap((x) => Object.keys(x)))) if (!/^(offset|computedOffset|easing|composite)$/.test(k) && new Set(keys.map((x) => x[k]).filter((v) => v !== undefined)).size > 1) { r.props[kebab(k)] = 99; if (!scroll) r.clock = true; }
      if (!scroll) r.ms = Math.max(r.ms, t.duration); if (t.iterations === Infinity) r.loop = true;
      if (keys[0]) start(r, keys[0].transform || (keys[0].translate && 'translate(' + keys[0].translate.replace(' ', ', ') + ')') || (keys[0].scale === '0' ? 'scale(0)' : ''), keys[0].opacity);
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
  new MutationObserver((list) => { const done = new Set(); for (const { target: e } of list) { if (done.has(e) || !e.style) continue; done.add(e); const now = {}; for (const k of e.style) now[k] = e.style.getPropertyValue(k); const was = last.get(e); last.set(e, { now, frame });
    if (was && was.frame !== frame) for (const k in now) if (was.now[k] !== undefined && was.now[k] !== now[k]) { const r = rec(e); if (!r.props[k]) start(r, k === 'transform' ? was.now[k] : '', was.now.opacity); r.props[k] = (r.props[k] || 0) + 1; if (!window.__scrolling) r.clock = true; began(performance.now()); } } }).observe(document, { subtree: true, attributes: true, attributeFilter: ['style'] });
  const steady = (r) => Object.keys(r.props).filter((k) => r.props[k] >= 5);
  window.__moved = () => [...seen].filter(([e, r]) => e.isConnected && steady(r).length).map(([e, r]) => { const p = steady(r); return { what: label(e), props: p, ms: Math.round(r.ms), loop: r.loop, zero: r.zero, clock: r.clock, travels: p.some((k) => /^(transform|translate|scale|rotate|offset|clip-path)/.test(k) || LAYOUT.test(k)), layout: p.filter((k) => LAYOUT.test(k)), fadeUp: r.up && r.faint }; });
})()`;

/* Text that is in the page but that nobody can see, leaving out things that are meant to be closed. */
const HIDDEN = `(() => { const shut = 'nav,dialog,[role=dialog],[role=menu],[role=tooltip],[role=alert],[role=status],[aria-live],[hidden],[inert],[aria-hidden=true],[popover],template,script,style,noscript,details:not([open])';
  const label = (e) => e.innerText?.trim().replace(/\\s+/g, ' ').slice(0, 40) || e.textContent.trim().slice(0, 40); let all = 0; const gone = [];
  for (const e of document.body.querySelectorAll('*')) { if (e.closest(shut) || ![...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 1)) continue; const b = e.getBoundingClientRect(); if (!b.width || b.width < 2) continue; let o = 1, off = false; for (let n = e; n && n.nodeType === 1; n = n.parentElement) { const s = getComputedStyle(n); o *= +s.opacity; if (/fixed|absolute/.test(s.position) && n !== e && +s.opacity < 0.1) off = true; } if (off) continue; all++; if (o < 0.1 || getComputedStyle(e).visibility === 'hidden') gone.push(label(e)); }
  return { all, gone }; })()`;

const STYLES = `(() => { const tells = {}, add = (k, v) => { (tells[k] ||= []).includes(v) || tells[k].push(v); }; const label = (e) => '<' + e.tagName.toLowerCase() + '> "' + (e.innerText || e.getAttribute('aria-label') || '').trim().slice(0, 24) + '"';
  for (const e of document.querySelectorAll('a,button,input,select,textarea,summary,[role=button],[role=tab]')) { const s = getComputedStyle(e), secs = s.transitionDuration.split(',').map(parseFloat), p = s.transitionProperty.split(',').map((x) => x.trim()), ease = s.transitionTimingFunction.split(/,(?![^(]*\\))/).map((x) => x.trim()), most = Math.max(...secs);
    if (!most) continue; if (p.includes('all')) add('transition: all on a control', label(e)); if (most > 0.4) add('slow control, over 400ms', label(e) + ' ' + most * 1000 + 'ms'); if (ease.some((x) => x === 'ease-in' || x === 'cubic-bezier(0.42, 0, 1, 1)')) add('slow start on a control (ease-in)', label(e)); }
  const walk = (rules, gated) => { for (const r of rules) { if (r.cssRules && r.media) walk(r.cssRules, gated || /hover/.test(r.media.mediaText)); else if (r.selectorText) { if (!gated && /:hover/.test(r.selectorText) && (r.style.transform || r.style.translate || r.style.scale)) add('hover movement also fires on touch', r.selectorText.slice(0, 60)); if (r.cssRules?.length) walk(r.cssRules, gated); } else if (r.cssRules && !/Keyframes/.test(r.constructor.name)) walk(r.cssRules, gated); } };
  for (const s of document.styleSheets) try { walk(s.cssRules, false); } catch { /* another site's stylesheet */ }
  const pause = [...document.querySelectorAll('button,[role=button],input[type=checkbox]')].some((e) => /pause|stop|motion|animation/i.test((e.innerText || '') + (e.getAttribute('aria-label') || '') + (e.labels?.[0]?.innerText || '')));
  return { tells, pause }; })()`;

const { send, events, tab, close } = await openBrowser();
async function visit(kind) {
  const t = await tab(url, W, H, async (snd, s) => {
    if (kind === 'still') await snd('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] }, s);
    if (kind === 'bare') await snd('Emulation.setScriptExecutionDisabled', { value: true }, s);
    else await snd('Page.addScriptToEvaluateOnNewDocument', { source: RECORDER }, s);
  });
  if (kind === 'bare') { await t.loaded(); await sleep(1500); return { hidden: await t.ev(HIDDEN) }; }
  const strip = [];
  if (kind === 'full') {
    // A new window drops its first frames while it warms up, so the page is loaded once and the reload is recorded.
    await t.loaded(); await sleep(600);
    const loads = () => events.filter((e) => e.sessionId === t.s && e.method === 'Page.loadEventFired').length, before = loads();
    let read = events.length; await send('Page.startScreencast', { format: 'jpeg', quality: 70, maxWidth: 520, maxHeight: 325 }, t.s); await send('Page.reload', {}, t.s);
    // The browser streams what it paints, stamped with the time. Asking for screenshots one by one is too slow to catch an opening.
    const painted = [], until = Date.now() + 4200;
    while (Date.now() < until) { for (; read < events.length; read++) { const e = events[read]; if (e.sessionId !== t.s || e.method !== 'Page.screencastFrame') continue; painted.push({ at: e.params.metadata.timestamp * 1000, jpg: e.params.data }); send('Page.screencastFrameAck', { sessionId: e.params.sessionId }, t.s).catch(() => {}); } await sleep(15); }
    await send('Page.stopScreencast', {}, t.s); for (let i = 0; i < 100 && loads() === before; i++) await sleep(100);
    // First paint is reported late, sometimes by half a second, so the clock starts with the first movement if that is earlier.
    const zero = await t.ev('performance.timeOrigin + Math.min(window.__began ?? Infinity, performance.getEntriesByName("first-contentful-paint")[0]?.startTime ?? 0)');
    for (const at of [0, 100, 250, 450, 700, 1100, 1800, 3000]) { const f = painted.filter((p) => p.at <= zero + at + 20).at(-1) || painted[0]; if (f) strip.push({ at, paintedAt: Math.round(f.at - zero), jpg: f.jpg }); }
  }
  await t.loaded(); if (kind !== 'full') await sleep(1500);
  const tall = Math.min(await t.ev('document.documentElement.scrollHeight'), 16000), stepBy = Math.max(H / 2, tall / 24);
  for (let y = 0; y <= tall; y += stepBy) { await t.ev(`(window.__scrolling = true, scrollTo({ top: ${y}, behavior: 'instant' }), 1)`); await sleep(60); await t.ev('(window.__scrolling = false, 1)'); await sleep(110); }
  await sleep(1200);
  const r = { moved: await t.ev('window.__moved()'), hidden: await t.ev(HIDDEN), styles: await t.ev(STYLES), strip };
  r.errors = events.filter((e) => e.sessionId === t.s && e.method === 'Runtime.exceptionThrown').map((e) => (e.params.exceptionDetails.exception?.description || e.params.exceptionDetails.text).split('\n')[0]);
  return r;
}

let full, still, bare, stripFile = null;
try {
  mkdirSync(out, { recursive: true });
  full = await visit('full'); // alone, or the other visits steal the time between its frames
  [still, bare] = await Promise.all([visit('still'), visit('bare')]);
  if (full.strip.length) {
    const t = await tab('about:blank', 1080, Math.ceil(full.strip.length / 2) * 370);
    await t.ev(`(async () => { document.body.style.cssText = 'margin:0;background:#777;display:grid;grid-template-columns:1fr 1fr;gap:6px;font:14px sans-serif;color:#fff'; const f = ${JSON.stringify(full.strip.map((x) => [x.at, x.jpg]))}; await Promise.all(f.map(([at, b]) => { const d = document.createElement('div'), i = new Image(); i.src = 'data:image/jpeg;base64,' + b; i.style.cssText = 'width:100%;display:block'; d.append(i, at + 'ms'); document.body.append(d); return i.decode(); })); return 1; })()`);
    stripFile = join(out, 'strip.png'); writeFileSync(stripFile, await t.shot());
  }
} catch (e) { console.error(`Could not finish watching the page: ${e.message}. Treat its motion as NOT checked.`); }
finally { await close(); }
if (!full || !still || !bare) process.exit(3);

const some = (l) => l.slice(0, 4).join('; ') + (l.length > 4 ? `; and ${l.length - 4} more` : '');
const faults = [], tells = { ...full.styles.tells };
const layout = full.moved.filter((m) => m.layout.length); if (layout.length) faults.push(`animates layout, which stutters; use transform instead: ${some(layout.map((m) => `${m.what} ${m.layout.join('+')}`))}`);
if (full.hidden.gone.length) faults.push(`still invisible after scrolling the whole page: ${some(full.hidden.gone)}`);
const kept = still.moved.filter((m) => m.travels && m.clock); if (kept.length) faults.push(`still moves with reduced motion on: ${some(kept.map((m) => m.what))}`);
if (still.hidden.gone.length > full.hidden.gone.length) faults.push(`invisible with reduced motion on: ${some(still.hidden.gone)}`);
const needsScripts = bare.hidden.all < full.hidden.all * 0.3;
if (!needsScripts && bare.hidden.gone.length > full.hidden.gone.length) faults.push(`invisible if scripts fail: ${some(bare.hidden.gone)}`);
for (const e of new Set(full.errors)) faults.push('script error ' + e);
const zero = full.moved.filter((m) => m.zero); if (zero.length) tells['grows from nothing (scale 0)'] = zero.slice(0, 4).map((m) => m.what);
const loops = full.moved.filter((m) => m.loop && m.travels); if (loops.length && !full.styles.pause) tells['endless loop with no pause control'] = loops.slice(0, 4).map((m) => m.what);
const ups = full.moved.filter((m) => m.fadeUp); if (ups.length >= 5 && ups.length >= full.moved.length * 0.6) tells['the twin: everything fades up'] = [`${ups.length} of ${full.moved.length} moving things`];

console.log(JSON.stringify({ faults, tells, facts: { moving: full.moved.length, withReducedMotion: still.moved.length, properties: [...new Set(full.moved.flatMap((m) => m.props))], longestMs: Math.max(0, ...full.moved.map((m) => m.ms)), ...(needsScripts ? { note: 'the page is drawn by scripts, so the scripts-off check does not apply' } : {}), ...(full.moved.length ? {} : { quiet: 'nothing moved on load or scroll; hover, press and drag are not tried' }) }, notChecked: 'hover, press and drag feel; smoothness on a real phone', screenshots: stripFile ? [stripFile] : [], stripAtMs: full.strip.map((x) => x.at), stripPaintedAtMs: full.strip.map((x) => x.paintedAt) }, null, 1));
process.exit(faults.length ? 1 : 0);
