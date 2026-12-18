#!/usr/bin/env node
/* Beelzebuth mechanical confidence gate (<70% runs once; >=70% skips). Zero external deps, Node 18+. */
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { basename, dirname, extname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const THRESHOLD = 70;
const SKIP_DIRS = new Set(['node_modules', '.git', 'dist', 'build', '.next', 'coverage', '.beelzebuth', '.hallmark', '.ux']);
const SCAN_EXTS = new Set(['.html', '.css', '.js', '.jsx', '.ts', '.tsx', '.vue', '.svelte', '.astro']);
const NAMED_FILES = new Set(['DESIGN.md', 'design.md', 'SPEC.md', 'tailwind.config.js', 'tailwind.config.ts', 'tailwind.config.mjs']);
const CORE_RE = /(^|[\\/])(DESIGN\.md|design\.md|SPEC\.md|tokens\.css|globals\.css|app\.css|index\.css|tailwind\.config\.\w+|layout\.\w+|_app\.\w+)$/;

const args = process.argv.slice(2);
const cmd = args[0];
const targetArg = args[1];
const hasFlag = (k) => args.includes('--' + k);
const getFlag = (k, def = null) => {
  const i = args.indexOf('--' + k);
  return i >= 0 && i + 1 < args.length && !args[i + 1].startsWith('--') ? args[i + 1] : def;
};

if (!['check', 'record'].includes(cmd) || !targetArg) {
  console.error('usage:\n  node audit-gate.mjs check <targetDirOrFile> [--cache <file>] [--memory <dir>] [--json]\n  node audit-gate.mjs record <targetDirOrFile> [--cache <file>] --passed <true|false> [--open "a;b"] [--resolved "c"]');
  process.exit(2);
}

const resolvedTarget = resolve(targetArg);
if (!existsSync(resolvedTarget)) {
  console.error(`Target does not exist: ${resolvedTarget}`);
  process.exit(2);
}

const isDir = statSync(resolvedTarget).isDirectory();
const baseDir = isDir ? resolvedTarget : dirname(resolvedTarget);
const cachePath = resolve(getFlag('cache', join(baseDir, '.beelzebuth', 'audit-cache.json')));
const memoryDir = resolve(getFlag('memory', process.env.BEELZEBUTH_MEMORY_DIR || join(homedir(), '.beelzebuth-memory')));

function collectFiles(entry) {
  const out = [];
  if (!statSync(entry).isDirectory()) return [entry];
  for (const item of readdirSync(entry, { withFileTypes: true })) {
    if (SKIP_DIRS.has(item.name)) continue;
    const full = join(entry, item.name);
    if (item.isDirectory()) out.push(...collectFiles(full));
    else if (SCAN_EXTS.has(extname(item.name).toLowerCase()) || NAMED_FILES.has(item.name)) out.push(full);
  }
  return out.sort();
}

function hashFiles(files) {
  const hashes = {};
  for (const f of files) {
    const rel = relative(baseDir, f).replace(/\\/g, '/');
    hashes[rel] = createHash('sha256').update(readFileSync(f)).digest('hex');
  }
  return hashes;
}

function findHallmarkSloplint() {
  const candidates = [
    process.env.BEELZEBUTH_SKILLS_DIR ? join(process.env.BEELZEBUTH_SKILLS_DIR, 'hallmark', 'scripts', 'sloplint.mjs') : null,
    join(HERE, '..', '..', 'hallmark', 'scripts', 'sloplint.mjs'),
    join(homedir(), '.gemini', 'config', 'skills', 'hallmark', 'scripts', 'sloplint.mjs'),
    join(homedir(), '.agents', 'skills', 'hallmark', 'scripts', 'sloplint.mjs')
  ].filter(Boolean);
  return candidates.find((p) => existsSync(p)) || null;
}

function readLessonKeywords() {
  const lessonsFile = join(memoryDir, 'audit-lessons.md');
  if (!existsSync(lessonsFile)) return [];
  const text = readFileSync(lessonsFile, 'utf8');
  return text.split(/\r?\n/)
    .filter((l) => l.trim().startsWith('- ['))
    .flatMap((l) => (l.match(/`([^`]+)`/g) || []).map((m) => m.slice(1, -1).toLowerCase()))
    .filter((kw) => kw.length >= 4 && !['ux-lint.py', 'sloplint.mjs', 'audit-smart'].includes(kw));
}

if (cmd === 'record') {
  const passed = getFlag('passed', 'true') === 'true';
  const openRaw = getFlag('open', '');
  const resolvedRaw = getFlag('resolved', '');
  const openIssues = openRaw ? openRaw.split(';').map((s) => s.trim()).filter(Boolean) : [];
  const resolvedIssues = resolvedRaw ? resolvedRaw.split(';').map((s) => s.trim()).filter(Boolean) : [];
  const hashes = hashFiles(collectFiles(resolvedTarget));
  const payload = {
    target: relative(baseDir, resolvedTarget).replace(/\\/g, '/') || '.',
    timestamp: new Date().toISOString(),
    confidence: passed && openIssues.length === 0 ? 100 : 50,
    lintersPassed: passed,
    openIssues,
    resolvedIssues,
    hashes
  };
  mkdirSync(dirname(cachePath), { recursive: true });
  writeFileSync(cachePath, JSON.stringify(payload, null, 2) + '\n', 'utf8');
  console.log(JSON.stringify({ recorded: cachePath, confidence: payload.confidence, files: Object.keys(hashes).length }));
  process.exit(0);
}

const currentHashes = hashFiles(collectFiles(resolvedTarget));
const reasons = [];
let confidence = 100;
let changedFiles = [];
let newFiles = [];
const hallmarkSloplint = findHallmarkSloplint();

if (!existsSync(cachePath)) {
  confidence -= 40;
  reasons.push('no prior audit cache (-40%)');
  newFiles = Object.keys(currentHashes);
} else {
  let cache = null;
  try { cache = JSON.parse(readFileSync(cachePath, 'utf8')); } catch { cache = null; }
  if (!cache || typeof cache.hashes !== 'object') {
    confidence -= 40;
    reasons.push('invalid or unreadable audit cache (-40%)');
    newFiles = Object.keys(currentHashes);
  } else {
    if (!cache.lintersPassed) {
      confidence -= 40;
      reasons.push('prior audit failed (-40%)');
    }
    const prev = cache.hashes || {};
    for (const [rel, h] of Object.entries(currentHashes)) {
      if (!(rel in prev)) newFiles.push(rel);
      else if (prev[rel] !== h) changedFiles.push(rel);
    }
    if (changedFiles.some((f) => CORE_RE.test(f))) {
      confidence -= 25;
      reasons.push('core design/tokens/layout file changed (-25%)');
    } else if (changedFiles.length > 0) {
      confidence -= 10;
      reasons.push('minor UI/copy file edits (-10%)');
    }
    if (newFiles.length > 0) {
      confidence -= 20;
      reasons.push(`${newFiles.length} new unaudited file(s) added (-20%)`);
    }
    const open = Array.isArray(cache.openIssues) ? cache.openIssues : [];
    const kws = readLessonKeywords();
    const touchedPitfall = [...changedFiles, ...newFiles].some((rel) => {
      const content = readFileSync(join(baseDir, rel), 'utf8').toLowerCase();
      return kws.some((kw) => content.includes(kw));
    });
    if (open.length > 0 || touchedPitfall) {
      confidence -= 15;
      reasons.push(open.length > 0 ? 'open issues in cache (-15%)' : 'matched recurring pitfall in audit-lessons.md (-15%)');
    }
  }
}

confidence = Math.max(0, Math.min(100, confidence));
const action = confidence >= THRESHOLD ? 'SKIP' : 'RUN';
if (!reasons.length) reasons.push('all tracked files match last clean pass');

const result = { action, confidence, threshold: THRESHOLD, changedFiles, newFiles, reasons, cachePath: basename(cachePath), hallmarkSloplint };
console.log(JSON.stringify(result, null, 2));
if (hasFlag('json')) process.exit(0);
process.exit(action === 'SKIP' ? 0 : 1);
