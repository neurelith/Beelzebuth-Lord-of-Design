#!/usr/bin/env node
/* Contract, portability and planted-fault tests. No npm packages. Slow groups run side by side.
   node self-test.mjs [--only <group>]   an unknown group name prints the list */
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { groups } from './self-test-groups.mjs';

const SCRIPTS = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(SCRIPTS, '..');
const results = [], pick = process.argv.indexOf('--only'), only = pick > 0 ? process.argv[pick + 1] : null;
if (only && only !== 'contracts' && !groups.has(only)) { console.error('Groups: contracts, ' + [...groups.keys()].join(', ')); process.exit(2); }

function runTest(name, fn) {
  if (only && only !== 'contracts') return;
  fn();
  results.push(`PASS: ${name}`);
}

// 1. SKILL.md valid YAML frontmatter & lean size budget
runTest('SKILL.md frontmatter and <= 10 KB budget', () => {
  const skillPath = join(ROOT, 'SKILL.md');
  const bytes = statSync(skillPath).size;
  const text = readFileSync(skillPath, 'utf8');
  assert.ok(bytes <= 10240, `SKILL.md too large: ${bytes} bytes (max 10240)`);
  const fm = /^---\r?\n([\s\S]*?)\r?\n---/.exec(text);
  assert.ok(fm, 'Missing YAML frontmatter');
  assert.match(fm[1], /^name:\s*Beelzebuth-Lord-of-Design\s*$/m, 'Invalid skill name');
  assert.match(fm[1], /^description:/m, 'Missing skill description');
  const about = fm[1].split(/^description:.*$/m)[1].replace(/\s+/g, ' ').trim();
  assert.ok(about.length <= 1024, `Description too long to load: ${about.length} characters (max 1024)`);
});

// 2. Any one job stays light: the core plus one craft guide, taken from the table in SKILL.md
runTest('Core + any one craft guide <= 18 KB', () => {
  const core = readFileSync(join(ROOT, 'SKILL.md'), 'utf8'), guides = [...core.matchAll(/^\|.*\| `\w+` \| \[[^\]]+\]\(([^)]+)\)/gm)].map((m) => m[1]);
  assert.ok(guides.length >= 5, 'Craft table not found in SKILL.md');
  for (const g of guides) { const bytes = Buffer.byteLength(core) + statSync(join(ROOT, g)).size; assert.ok(bytes <= 18432, `${g}: core + guide is ${bytes} bytes (max 18432)`); }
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
  ground: "#F7F5F2"
  ink: "#14120F"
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
    for (const expected of ['#1A1C1E', '#B8422E', '--bg: #F7F5F2', '--text: #14120F', '--accent: #1A1C1E', 'Instrument Sans', 'Plus Jakarta Sans', '--radius-md: 12px', '--space-md: 16px', 'overflow-x: clip', 'prefers-reduced-motion']) {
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

// The checkers and scripts, against faults planted on purpose
results.push(...await Promise.all([...groups].filter(([name]) => !only || only === name).map(([, run]) => run())));
console.log(results.join('\n'));
const failed = results.filter((r) => r.startsWith('FAIL')).length;
console.log(`\n${results.length - failed} passed${failed ? `, ${failed} failed` : ''}`);
if (failed) process.exitCode = 1;
