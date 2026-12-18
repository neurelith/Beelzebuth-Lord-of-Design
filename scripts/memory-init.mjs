#!/usr/bin/env node
/* Bootstrap external personal design memory outside the shareable skill directory. Zero deps, Node 18+. */
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join, resolve } from 'node:path';

const args = process.argv.slice(2);
const i = args.indexOf('--dir');
const dir = resolve((i >= 0 && args[i + 1]) || process.env.BEELZEBUTH_MEMORY_DIR || join(homedir(), '.beelzebuth-memory'));

const FILES = {
  'index.md': `# Beelzebuth External Design Memory Index

## Strict Admission Gate
- **Read cap:** Load ONLY \`index.md\` + at most **1** relevant category file per turn.
- **Write cap:** Append **1–3 atomic bullets max** (\`- [YYYY-MM-DD] ...\`) ONLY after user corrections, linter/QA catches, or \`lock\`. Never log generic CSS reminders.
- **30-bullet hard limit:** Compress/merge overlapping rules when a category hits 30 entries.

## Categories
| File | When to Load |
| :--- | :--- |
| [taste-and-brand.md](./taste-and-brand.md) | Stage 1–2: colors, typography, brand voice |
| [layout-and-ux.md](./layout-and-ux.md) | Stage 2–4: spacing, grids, mobile collapse |
| [components-and-motion.md](./components-and-motion.md) | Stage 2 & 5: component APIs, motion, 3D (\`sculta\`) |
| [audit-lessons.md](./audit-lessons.md) | Stage 5: recurring pitfalls for \`audit-smart\` |
| [extraction-log.md](./extraction-log.md) | Stage 1: past extracted refs & \`antialgorithm\` moves |
| [benchmarks.md](./benchmarks.md) | Benchmark runs recorded via \`benchmark.mjs --record\` |
`,
  'taste-and-brand.md': `# Taste & Brand Memory\n<!-- Format: - [YYYY-MM-DD] <concise rule> | Cap: 30 bullets -->\n`,
  'layout-and-ux.md': `# Layout & UX Memory\n<!-- Format: - [YYYY-MM-DD] <concise rule> | Cap: 30 bullets -->\n`,
  'components-and-motion.md': `# Components & Motion Memory\n<!-- Format: - [YYYY-MM-DD] <concise rule> | Cap: 30 bullets -->\n`,
  'audit-lessons.md': `# Audit Lessons Memory\n<!-- Format: - [YYYY-MM-DD] <recurring pitfall + root fix> | Cap: 30 bullets -->\n`,
  'extraction-log.md': `# Extraction & Antialgorithm Log\n<!-- Format: - [YYYY-MM-DD] <slug> | sources: <1-3> | move: <move> | takeaway | Cap: 30 bullets -->\n`,
  'benchmarks.md': `# Beelzebuth Benchmark History\n\n| Date | SKILL.md | Context Saved | Self-Test | Math Audit | 7-Site Remix | Warm Gate |\n| :--- | :--- | :--- | :--- | :--- | :--- | :--- |\n`
};

mkdirSync(dir, { recursive: true });
const created = [];
const kept = [];
for (const [name, content] of Object.entries(FILES)) {
  const full = join(dir, name);
  if (existsSync(full)) kept.push(name);
  else {
    writeFileSync(full, content, 'utf8');
    created.push(name);
  }
}
console.log(JSON.stringify({ memoryDir: dir, created, kept }));
