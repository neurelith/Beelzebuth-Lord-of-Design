#!/usr/bin/env node
/* Reproducible performance, token-budget & accuracy benchmark for Beelzebuth-Lord-of-Design. Zero deps, Node 18+. */
import { execFileSync } from 'node:child_process';
import { appendFileSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const SCRIPTS = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(SCRIPTS, '..');
const args = process.argv.slice(2);
const hasFlag = (k) => args.includes('--' + k);
const getFlag = (k, def = null) => {
  const i = args.indexOf('--' + k);
  return i >= 0 && i + 1 < args.length && !args[i + 1].startsWith('--') ? args[i + 1] : def;
};

function timedRun(scriptName, cliArgs) {
  const t0 = performance.now();
  const stdout = execFileSync(process.execPath, [join(SCRIPTS, scriptName), ...cliArgs], { encoding: 'utf8' });
  const ms = Number((performance.now() - t0).toFixed(1));
  return { ms, stdout };
}

// 1. Context footprint & progressive disclosure savings
const skillBytes = statSync(join(ROOT, 'SKILL.md')).size;
const refFiles = readdirSync(join(ROOT, 'references')).filter((f) => f.endsWith('.md'));
const refSizes = refFiles.map((f) => statSync(join(ROOT, 'references', f)).size);
const totalRefBytes = refSizes.reduce((a, b) => a + b, 0);
const avgRefBytes = Math.round(totalRefBytes / refSizes.length);
const activeTurnBytes = skillBytes + avgRefBytes;
const allDocsBytes = skillBytes + totalRefBytes;
const contextSavedPct = Number(((1 - activeTurnBytes / allDocsBytes) * 100).toFixed(1));

// 2. Functional & timing benchmarks across isolated temp fixtures
const tmp = mkdtempSync(join(tmpdir(), 'beelzebuth-bench-'));
const timingsMs = {};
let mathBadFindings = 0;
let mathGoodFindings = 0;
let auditColdConf = 0;
let auditWarmConf = 0;
let remixOutBlueprints = 0;
let councilWinner = null;
let selfTestPasses = 0;

try {
  // sync-tokens.mjs
  const tokDir = join(tmp, 'tok');
  mkdirSync(tokDir, { recursive: true });
  const designMd = join(tokDir, 'DESIGN.md');
  writeFileSync(designMd, `---\nname: Bench\ncolors:\n  primary: "#1A1C1E"\n  secondary: "#4A5056"\n  tertiary: "#B8422E"\n  neutral: "#F7F5F2"\ntypography:\n  h1:\n    fontFamily: Instrument Sans\n    fontSize: 3rem\n  body-md:\n    fontFamily: Plus Jakarta Sans\n    fontSize: 1rem\nrounded:\n  sm: 6px\n  md: 16px\nspacing:\n  sm: 8px\n  md: 16px\n---\n# Bench\n`, 'utf8');
  timingsMs.syncTokens = timedRun('sync-tokens.mjs', [designMd]).ms;

  // audit-gate.mjs cold RUN -> record -> warm SKIP
  const gateDir = join(tmp, 'gate');
  mkdirSync(join(gateDir, 'styles'), { recursive: true });
  writeFileSync(join(gateDir, 'styles', 'tokens.css'), ':root { --bg: #F7F5F2; }\n', 'utf8');
  writeFileSync(join(gateDir, 'index.html'), '<h1>Bench</h1>\n', 'utf8');
  const cold = timedRun('audit-gate.mjs', ['check', gateDir, '--json']);
  timingsMs.auditGateCold = cold.ms;
  auditColdConf = JSON.parse(cold.stdout).confidence;
  timedRun('audit-gate.mjs', ['record', gateDir, '--passed', 'true']);
  const warm = timedRun('audit-gate.mjs', ['check', gateDir, '--json']);
  timingsMs.auditGateWarm = warm.ms;
  auditWarmConf = JSON.parse(warm.stdout).confidence;

  // math-audit.mjs defect capture vs clean pass
  const badDir = join(tmp, 'math-bad');
  mkdirSync(join(badDir, 'styles'), { recursive: true });
  writeFileSync(join(badDir, 'styles', 'tokens.css'), `:root {\n  --bg: #ffffff;\n  --text: #b8b8b8;\n  --space-1: 12px;\n  --space-2: 13px;\n  --radius-card: 8px;\n  --radius-control: 14px;\n}\n.hero { font-size: 48px; line-height: 1.65; margin-top: 17px; }\n`, 'utf8');
  const mBad = timedRun('math-audit.mjs', ['check', badDir, '--json']);
  timingsMs.mathAudit = mBad.ms;
  mathBadFindings = JSON.parse(mBad.stdout).findings.length;

  const goodDir = join(tmp, 'math-good');
  mkdirSync(join(goodDir, 'styles'), { recursive: true });
  writeFileSync(join(goodDir, 'styles', 'tokens.css'), `:root {\n  --bg: #F7F5F2;\n  --text: #1A1C1E;\n  --space-1: 8px;\n  --space-2: 16px;\n  --radius-card: 16px;\n  --radius-control: 6px;\n  --text-body: 16px;\n  --text-hero: 48px;\n}\nh1 { font-size: 48px; line-height: 1.1; }\np { font-size: 16px; line-height: 1.5; margin-top: 16px; }\n`, 'utf8');
  mathGoodFindings = JSON.parse(timedRun('math-audit.mjs', ['check', goodDir, '--json']).stdout).findings.length;

  // remix-matrix.mjs across 7 sites (7^6 = 117,649 raw combinations)
  const dnaPath = join(tmp, 'dna.json');
  const sites = Array.from({ length: 7 }, (_, i) => ({
    id: `site-${i + 1}`,
    axes: {
      palette: { value: `p${i + 1}`, vibe: 'editorial', score: i === 5 ? 10 : 7 },
      typography: { value: `t${i + 1}`, vibe: 'editorial', score: i === 1 ? 10 : 7 },
      layout: { value: `l${i + 1}`, vibe: 'editorial', score: i === 6 ? 10 : 7 },
      chrome: { value: `c${i + 1}`, vibe: 'minimal', score: i === 0 ? 10 : 7 },
      motion: { value: `m${i + 1}`, vibe: 'editorial', score: i === 2 ? 10 : 7 },
      signature: { value: `s${i + 1}`, vibe: 'editorial', score: i === 3 ? 10 : 7 }
    }
  }));
  writeFileSync(dnaPath, JSON.stringify({ sites }), 'utf8');
  const remix = timedRun('remix-matrix.mjs', ['combine', dnaPath, '--tier', 'high']);
  timingsMs.remixMatrix7Sites = remix.ms;
  const remixObj = JSON.parse(remix.stdout);
  remixOutBlueprints = remixObj.blueprints.length;

  // council-tally.mjs anonymize + tally
  const cIn = join(tmp, 'council-in.json');
  writeFileSync(cIn, JSON.stringify(remixObj.councilInput), 'utf8');
  const anon = timedRun('council-tally.mjs', ['anonymize', cIn]);
  const anonObj = JSON.parse(anon.stdout);
  const cRev = join(tmp, 'council-rev.json');
  writeFileSync(cRev, JSON.stringify({
    labelMap: anonObj.labelMap,
    reviews: [
      { judge: 'j1', text: 'FINAL RANKING:\n1. Response A\n2. Response B\n3. Response C' },
      { judge: 'j2', text: 'FINAL RANKING:\n1. Response A\n2. Response C\n3. Response B' },
      { judge: 'j3', text: 'FINAL RANKING:\n1. Response B\n2. Response A\n3. Response C' }
    ]
  }), 'utf8');
  const tally = timedRun('council-tally.mjs', ['tally', cRev]);
  timingsMs.councilTally = Number((anon.ms + tally.ms).toFixed(1));
  councilWinner = JSON.parse(tally.stdout).winner;
} finally {
  rmSync(tmp, { recursive: true, force: true });
}

if (!hasFlag('skip-self-test')) {
  const st = timedRun('self-test.mjs', []);
  timingsMs.selfTest = st.ms;
  selfTestPasses = st.stdout.split(/\r?\n/).filter((l) => l.startsWith('PASS:')).length;
}

const report = {
  timestamp: new Date().toISOString(),
  nodeVersion: process.version,
  footprint: {
    skillMdBytes: skillBytes,
    skillMdTokensEst: Math.ceil(skillBytes / 4),
    referenceCount: refFiles.length,
    avgReferenceBytes: avgRefBytes,
    activeTurnBytes,
    activeTurnTokensEst: Math.ceil(activeTurnBytes / 4),
    allDocsBytes,
    contextSavedPct
  },
  results: {
    selfTestPasses,
    auditColdConfidence: auditColdConf,
    auditWarmConfidence: auditWarmConf,
    mathBadFindings,
    mathGoodFindings,
    remixRawPermutations: 117649,
    remixPrunedBlueprints: remixOutBlueprints,
    councilWinner
  },
  timingsMs
};

if (hasFlag('record')) {
  const memDir = resolve(getFlag('memory-dir', process.env.BEELZEBUTH_MEMORY_DIR || join(homedir(), '.beelzebuth-memory')));
  mkdirSync(memDir, { recursive: true });
  appendFileSync(join(memDir, 'benchmarks.jsonl'), JSON.stringify(report) + '\n', 'utf8');
  const mdPath = join(memDir, 'benchmarks.md');
  const row = `| ${report.timestamp.slice(0, 10)} | ${skillBytes} B | ${contextSavedPct}% | ${selfTestPasses} PASS | ${timingsMs.mathAudit} ms | ${timingsMs.remixMatrix7Sites} ms | ${timingsMs.auditGateWarm} ms |\n`;
  if (!existsSync(mdPath)) {
    writeFileSync(mdPath, `# Beelzebuth Benchmark History\n\n| Date | SKILL.md | Context Saved | Self-Test | Math Audit | 7-Site Remix | Warm Gate |\n| :--- | :--- | :--- | :--- | :--- | :--- | :--- |\n${row}`, 'utf8');
  } else {
    appendFileSync(mdPath, row, 'utf8');
  }
}

if (hasFlag('markdown')) {
  console.log([
    `| Metric | Measured Result |`,
    `| --- | --- |`,
    `| \`SKILL.md\` trigger size | ${skillBytes} B (~${report.footprint.skillMdTokensEst} tokens, budget 5,500 B) |`,
    `| Progressive disclosure context reduction | ${contextSavedPct}% (${activeTurnBytes} B active vs ${allDocsBytes} B full dump) |`,
    `| \`audit-gate.mjs\` confidence check | ${auditColdConf}% RUN (${timingsMs.auditGateCold} ms) -> ${auditWarmConf}% SKIP (${timingsMs.auditGateWarm} ms) |`,
    `| \`math-audit.mjs\` ratio detection | ${mathBadFindings} violations caught on defect fixture, ${mathGoodFindings} on clean (${timingsMs.mathAudit} ms) |`,
    `| \`remix-matrix.mjs\` 7-site search | ${report.results.remixRawPermutations.toLocaleString('en-US')} combinations -> ${remixOutBlueprints} blueprints (${timingsMs.remixMatrix7Sites} ms) |`,
    `| \`council-tally.mjs\` blind rank tally | Winner \`${councilWinner}\` across 3 critics (${timingsMs.councilTally} ms) |`,
    `| \`sync-tokens.mjs\` CSS sync | \`DESIGN.md\` -> \`styles/tokens.css\` (${timingsMs.syncTokens} ms) |`,
    `| \`self-test.mjs\` suite | ${selfTestPasses} PASS (${timingsMs.selfTest} ms) |`
  ].join('\n'));
} else {
  console.log(JSON.stringify(report, null, 2));
}
