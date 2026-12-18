#!/usr/bin/env node
/* Non-brittle contract & portability suite for Beelzebuth-Lord-of-Design. Zero external deps. */
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const SCRIPTS = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(SCRIPTS, '..');
const results = [];

function runTest(name, fn) {
  fn();
  results.push(`PASS: ${name}`);
}

// 1. SKILL.md valid YAML frontmatter & lean size budget (<= 5,500 bytes)
runTest('SKILL.md frontmatter and <= 5.5 KB budget', () => {
  const skillPath = join(ROOT, 'SKILL.md');
  const bytes = statSync(skillPath).size;
  const text = readFileSync(skillPath, 'utf8');
  assert.ok(bytes <= 5500, `SKILL.md too large: ${bytes} bytes (max 5500)`);
  const fm = /^---\r?\n([\s\S]*?)\r?\n---/.exec(text);
  assert.ok(fm, 'Missing YAML frontmatter');
  assert.match(fm[1], /^name:\s*Beelzebuth-Lord-of-Design\s*$/m, 'Invalid skill name');
  assert.match(fm[1], /^description:/m, 'Missing skill description');
});

// 2. Zero hardcoded personal user paths anywhere in the shareable skill
runTest('Zero hardcoded personal user paths', () => {
  const winUser = ['C:', 'Users', ''].join('\\');
  const macUser = ['', 'Users', ''].join('/');
  const nixUser = ['', 'home', ''].join('/');
  const files = [join(ROOT, 'SKILL.md')];
  if (existsSync(join(ROOT, 'README.md'))) files.push(join(ROOT, 'README.md'));
  for (const dir of ['references', 'scripts', 'assets']) {
    const fullDir = join(ROOT, dir);
    if (!existsSync(fullDir)) continue;
    for (const f of readdirSync(fullDir)) files.push(join(fullDir, f));
  }
  for (const f of files) {
    const content = readFileSync(f, 'utf8');
    assert.ok(!content.includes(winUser) && !content.includes(macUser) && !content.includes(nixUser), `Personal path leaked in ${f}`);
  }
});

// 3. All relative markdown links in SKILL.md and references/*.md resolve
runTest('All relative markdown links resolve', () => {
  const docs = [join(ROOT, 'SKILL.md')];
  for (const f of readdirSync(join(ROOT, 'references'))) {
    if (f.endsWith('.md')) docs.push(join(ROOT, 'references', f));
  }
  const linkRe = /\]\((\.\.?\/[^)#\s]+)(?:#[^)]*)?\)/g;
  for (const doc of docs) {
    const text = readFileSync(doc, 'utf8');
    for (const m of text.matchAll(linkRe)) {
      const target = resolve(dirname(doc), m[1]);
      assert.ok(existsSync(target), `Broken relative link in ${doc}: ${m[1]}`);
    }
  }
});

// 4. audit-gate.mjs fixture test (RUN -> record -> SKIP -> edit tokens+add page -> RUN)
runTest('audit-gate.mjs <70% gate contract', () => {
  const tmp = mkdtempSync(join(tmpdir(), 'beelzebuth-audit-'));
  try {
    mkdirSync(join(tmp, 'styles'), { recursive: true });
    writeFileSync(join(tmp, 'DESIGN.md'), '---\nname: Test\n---\n', 'utf8');
    writeFileSync(join(tmp, 'styles', 'tokens.css'), ':root { --bg: #fff; }\n', 'utf8');
    writeFileSync(join(tmp, 'index.html'), '<h1>Hello</h1>\n', 'utf8');

    const gate = join(SCRIPTS, 'audit-gate.mjs');
    const r1 = JSON.parse(execFileSync(process.execPath, [gate, 'check', tmp, '--json'], { encoding: 'utf8' }));
    assert.equal(r1.action, 'RUN');
    assert.ok(r1.confidence < 70);

    execFileSync(process.execPath, [gate, 'record', tmp, '--passed', 'true'], { encoding: 'utf8' });
    const r2 = JSON.parse(execFileSync(process.execPath, [gate, 'check', tmp, '--json'], { encoding: 'utf8' }));
    assert.equal(r2.action, 'SKIP');
    assert.equal(r2.confidence, 100);

    writeFileSync(join(tmp, 'styles', 'tokens.css'), ':root { --bg: #f7f5f2; }\n', 'utf8');
    writeFileSync(join(tmp, 'about.html'), '<h1>About</h1>\n', 'utf8');
    const r3 = JSON.parse(execFileSync(process.execPath, [gate, 'check', tmp, '--json'], { encoding: 'utf8' }));
    assert.equal(r3.action, 'RUN');
    assert.ok(r3.confidence < 70);
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});

// 5. sync-tokens.mjs fixture test
runTest('sync-tokens.mjs DESIGN.md -> styles/tokens.css contract', () => {
  const tmp = mkdtempSync(join(tmpdir(), 'beelzebuth-tokens-'));
  try {
    const md = join(tmp, 'DESIGN.md');
    writeFileSync(md, `---
name: Portfolio
colors:
  primary: "#1A1C1E"
  secondary: "#6C7278"
  tertiary: "#B8422E"
  neutral: "#F7F5F2"
typography:
  h1:
    fontFamily: Instrument Sans
    fontSize: 3rem
  body-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 1rem
rounded:
  sm: 6px
  md: 12px
spacing:
  sm: 8px
  md: 16px
---
# Portfolio
`, 'utf8');
    execFileSync(process.execPath, [join(SCRIPTS, 'sync-tokens.mjs'), md], { encoding: 'utf8' });
    const css = readFileSync(join(tmp, 'styles', 'tokens.css'), 'utf8');
    for (const expected of ['#1A1C1E', '#B8422E', '#F7F5F2', 'Instrument Sans', 'Plus Jakarta Sans', '--radius-md: 12px', '--space-md: 16px', 'overflow-x: clip', 'scrollbar-gutter: stable', 'prefers-reduced-motion']) {
      assert.ok(css.includes(expected), `Missing "${expected}" in generated tokens.css`);
    }
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});

// 6. council-tally.mjs anonymize + FINAL RANKING: tally contract
runTest('council-tally.mjs anonymize + FINAL RANKING: tally contract', () => {
  const tmp = mkdtempSync(join(tmpdir(), 'beelzebuth-council-'));
  try {
    const tallyScript = join(SCRIPTS, 'council-tally.mjs');
    const stage1Path = join(tmp, 'stage1.json');
    writeFileSync(stage1Path, JSON.stringify({
      items: [
        { id: 'critic-visual', content: 'Needs stronger type contrast.' },
        { id: 'critic-ux', content: 'CTA clear; mobile collapse tight.' },
        { id: 'critic-a11y', content: 'Muted text contrast is 4.1:1.' }
      ]
    }), 'utf8');

    const anon = JSON.parse(execFileSync(process.execPath, [tallyScript, 'anonymize', stage1Path], { encoding: 'utf8' }));
    assert.equal(anon.labelMap['Response A'], 'critic-visual');
    assert.equal(anon.anonymized.length, 3);
    assert.ok(anon.anonymized.every((item) => !item.label.includes('critic-')));

    const stage2Path = join(tmp, 'stage2.json');
    writeFileSync(stage2Path, JSON.stringify({
      labelMap: anon.labelMap,
      reviews: [
        { judge: 'j1', text: 'Good points.\n\nFINAL RANKING:\n1. Response B\n2. Response C\n3. Response A' },
        { judge: 'j2', text: 'Clear UX catch.\n\nFINAL RANKING:\n1. Response B\n2. Response A\n3. Response C' },
        { judge: 'j3', text: 'A11y wins.\n\nFINAL RANKING:\n1. Response C\n2. Response B\n3. Response A' }
      ]
    }), 'utf8');

    const res = JSON.parse(execFileSync(process.execPath, [tallyScript, 'tally', stage2Path], { encoding: 'utf8' }));
    assert.equal(res.winner, 'critic-ux');
    assert.equal(res.leaderboard[0].id, 'critic-ux');
    assert.equal(res.leaderboard[0].averageRank, 1.33);
    assert.equal(res.leaderboard[0].firstPlaceVotes, 2);
    assert.equal(res.leaderboard[1].id, 'critic-a11y');
    assert.equal(res.leaderboard[1].averageRank, 2);
    assert.equal(res.leaderboard[2].id, 'critic-visual');
    assert.equal(res.leaderboard[2].averageRank, 2.67);
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});

// 7. remix-matrix.mjs 7-site equal transpose + nested beam-search + council handoff
runTest('remix-matrix.mjs 7-site equal transpose + nested beam-search contract', () => {
  const tmp = mkdtempSync(join(tmpdir(), 'beelzebuth-remix-'));
  try {
    const remixScript = join(SCRIPTS, 'remix-matrix.mjs');
    const tallyScript = join(SCRIPTS, 'council-tally.mjs');
    const dnaPath = join(tmp, 'dna-cards.json');
    writeFileSync(dnaPath, JSON.stringify({
      sites: [
        { id: 'site-1', axes: { palette: { value: 'p1', vibe: 'editorial', score: 7 }, typography: { value: 't1', vibe: 'editorial', score: 7 }, layout: { value: 'l1', vibe: 'editorial', score: 7 }, chrome: { value: 'top minimal bar', vibe: 'minimal', score: 10 }, motion: { value: 'm1', vibe: 'editorial', score: 7 }, signature: { value: 's1', vibe: 'editorial', score: 7 } } },
        { id: 'site-2', axes: { palette: { value: 'p2', vibe: 'editorial', score: 7 }, typography: { value: 'Instrument + Jakarta', vibe: 'editorial', score: 10 }, layout: { value: 'l2', vibe: 'editorial', score: 7 }, chrome: { value: 'c2', vibe: 'minimal', score: 7 }, motion: { value: 'm2', vibe: 'editorial', score: 7 }, signature: { value: 's2', vibe: 'editorial', score: 7 } } },
        { id: 'site-3', axes: { palette: { value: 'p3', vibe: 'editorial', score: 7 }, typography: { value: 't3', vibe: 'editorial', score: 7 }, layout: { value: 'l3', vibe: 'editorial', score: 7 }, chrome: { value: 'c3', vibe: 'minimal', score: 7 }, motion: { value: '200ms cubic settle', vibe: 'editorial', score: 10 }, signature: { value: 's3', vibe: 'editorial', score: 7 } } },
        { id: 'site-4', axes: { palette: { value: 'p4', vibe: 'editorial', score: 7 }, typography: { value: 't4', vibe: 'editorial', score: 7 }, layout: { value: 'l4', vibe: 'editorial', score: 7 }, chrome: { value: 'c4', vibe: 'minimal', score: 7 }, motion: { value: 'm4', vibe: 'editorial', score: 7 }, signature: { value: '3D sculta centerpiece', vibe: 'editorial', score: 10 } } },
        { id: 'site-5', axes: { palette: { value: 'p5', vibe: 'minimal', score: 8 }, typography: { value: 't5', vibe: 'minimal', score: 8 }, layout: { value: 'l5', vibe: 'minimal', score: 8 }, chrome: { value: 'c5', vibe: 'minimal', score: 8 }, motion: { value: 'm5', vibe: 'minimal', score: 8 }, signature: { value: 's5', vibe: 'minimal', score: 8 } } },
        { id: 'site-6', axes: { palette: { value: '#F7F5F2 / #1A1C1E / #B8422E', vibe: 'editorial', score: 10 }, typography: { value: 't6', vibe: 'editorial', score: 7 }, layout: { value: 'l6', vibe: 'editorial', score: 7 }, chrome: { value: 'c6', vibe: 'minimal', score: 7 }, motion: { value: 'm6', vibe: 'editorial', score: 7 }, signature: { value: 's6', vibe: 'editorial', score: 7 } } },
        { id: 'site-7', axes: { palette: { value: 'p7', vibe: 'editorial', score: 7 }, typography: { value: 't7', vibe: 'editorial', score: 7 }, layout: { value: 'split hero + 2fr bento', vibe: 'editorial', score: 10 }, chrome: { value: 'c7', vibe: 'minimal', score: 7 }, motion: { value: 'm7', vibe: 'editorial', score: 7 }, signature: { value: 's7', vibe: 'editorial', score: 7 } } }
      ]
    }), 'utf8');

    const high = JSON.parse(execFileSync(process.execPath, [remixScript, 'combine', dnaPath, '--tier', 'high'], { encoding: 'utf8' }));
    assert.equal(high.siteCount, 7);
    assert.equal(high.blueprints.length, 3);
    assert.equal(high.blueprints[0].axes.palette.siteId, 'site-6');
    assert.equal(high.blueprints[0].axes.typography.siteId, 'site-2');
    assert.equal(high.blueprints[0].axes.layout.siteId, 'site-7');
    assert.equal(high.blueprints[0].axes.signature.siteId, 'site-4');

    const councilPath = join(tmp, 'council-in.json');
    writeFileSync(councilPath, JSON.stringify(high.councilInput), 'utf8');
    const anon = JSON.parse(execFileSync(process.execPath, [tallyScript, 'anonymize', councilPath], { encoding: 'utf8' }));
    assert.equal(anon.anonymized.length, 3);
    assert.equal(anon.anonymized[0].label, 'Response A');

    const fast = JSON.parse(execFileSync(process.execPath, [remixScript, 'combine', dnaPath, '--tier', 'fast'], { encoding: 'utf8' }));
    assert.ok(fast.blueprints.length <= 2);
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});

// 8. math-audit.mjs detects mathematical violations & passes clean tokens
runTest('math-audit.mjs theorem checks (broken vs clean tokens)', () => {
  const tmp = mkdtempSync(join(tmpdir(), 'beelzebuth-math-'));
  try {
    const mathScript = join(SCRIPTS, 'math-audit.mjs');
    const badDir = join(tmp, 'bad');
    mkdirSync(join(badDir, 'styles'), { recursive: true });
    writeFileSync(join(badDir, 'styles', 'tokens.css'), `:root {
  --bg: #ffffff;
  --text: #b8b8b8;
  --space-1: 12px;
  --space-2: 13px;
  --radius-card: 8px;
  --radius-control: 14px;
}
.hero { font-size: 48px; line-height: 1.65; margin-top: 17px; transition: all 200ms; }
`, 'utf8');

    const bad = JSON.parse(execFileSync(process.execPath, [mathScript, 'check', badDir, '--json'], { encoding: 'utf8' }));
    assert.equal(bad.status, 'FAIL');
    const theorems = new Set(bad.findings.map((f) => f.theorem));
    assert.ok(theorems.has('APCA & WCAG Contrast'), 'Should catch washed-out contrast');
    assert.ok(theorems.has('Concentric Border Radius'), 'Should catch inverted radii');
    assert.ok(theorems.has('4px/8px Baseline Grid'), 'Should catch off-grid 17px spacing');
    assert.ok(theorems.has('Weber-Fechner Law'), 'Should catch 12px -> 13px tiny step');
    assert.ok(theorems.has('Inverse Type Leading'), 'Should catch loose 1.65 leading on 48px text');

    const goodDir = join(tmp, 'good');
    mkdirSync(join(goodDir, 'styles'), { recursive: true });
    writeFileSync(join(goodDir, 'styles', 'tokens.css'), `:root {
  --bg: #F7F5F2;
  --text: #1A1C1E;
  --space-1: 8px;
  --space-2: 16px;
  --space-3: 32px;
  --radius-card: 16px;
  --radius-control: 6px;
  --text-body: 16px;
  --text-hero: 48px;
}
h1 { font-size: 48px; line-height: 1.1; }
p { font-size: 16px; line-height: 1.5; margin-top: 16px; }
`, 'utf8');

    const good = JSON.parse(execFileSync(process.execPath, [mathScript, 'check', goodDir, '--json'], { encoding: 'utf8' }));
    assert.equal(good.status, 'PASS');
    assert.equal(good.findings.length, 0);
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});

// 9. benchmark.mjs records performance & footprint cleanly to isolated memory dir
runTest('benchmark.mjs performance & memory-record contract', () => {
  const tmp = mkdtempSync(join(tmpdir(), 'beelzebuth-bench-test-'));
  try {
    const out = JSON.parse(execFileSync(process.execPath, [
      join(SCRIPTS, 'benchmark.mjs'), '--skip-self-test', '--record', '--memory-dir', tmp
    ], { encoding: 'utf8' }));
    assert.ok(out.footprint.skillMdBytes <= 5500);
    assert.ok(out.footprint.contextSavedPct > 70);
    assert.equal(out.results.auditColdConfidence, 60);
    assert.equal(out.results.auditWarmConfidence, 100);
    assert.ok(out.results.mathBadFindings >= 4);
    assert.equal(out.results.mathGoodFindings, 0);
    assert.equal(out.results.remixPrunedBlueprints, 3);
    assert.ok(existsSync(join(tmp, 'benchmarks.jsonl')));
    assert.ok(existsSync(join(tmp, 'benchmarks.md')));
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});

console.log(results.join('\n'));
