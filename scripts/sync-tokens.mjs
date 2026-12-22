#!/usr/bin/env node
/* Generate styles/tokens.css from DESIGN.md YAML frontmatter so tokens never drift. Zero deps, Node 18+. */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';

const args = process.argv.slice(2);
if (!args[0]) {
  console.error('usage: node sync-tokens.mjs <designMdPath> [outCssPath]');
  process.exit(2);
}

const designMdPath = resolve(args[0]);
if (!existsSync(designMdPath)) {
  console.error(`DESIGN.md not found: ${designMdPath}`);
  process.exit(2);
}

const outCssPath = resolve(args[1] || join(dirname(designMdPath), 'styles', 'tokens.css'));
const src = readFileSync(designMdPath, 'utf8');
const fmMatch = /^---\r?\n([\s\S]*?)\r?\n---/.exec(src);
if (!fmMatch) {
  console.error('No YAML frontmatter found in DESIGN.md');
  process.exit(2);
}

const unquote = (v) => String(v).trim().replace(/^["']|["']$/g, '');
const slug = (k) => String(k).trim().toLowerCase().replace(/[^a-z0-9-]+/g, '-');

function parseInlineMap(raw) {
  const inner = raw.trim().slice(1, -1).trim();
  const out = {};
  for (const part of inner.split(/,(?=(?:[^"']*["'][^"']*["'])*[^"']*$)/)) {
    const idx = part.indexOf(':');
    if (idx > 0) out[part.slice(0, idx).trim()] = unquote(part.slice(idx + 1));
  }
  return out;
}

function parseYamlFrontmatter(block) {
  const data = {};
  let section = null;
  let sub = null;
  for (const line of block.split(/\r?\n/)) {
    if (!line.trim() || line.trim().startsWith('#')) continue;
    const indent = line.match(/^(\s*)/)[1].length;
    const m = /^\s*([A-Za-z0-9_.-]+):\s*(.*)$/.exec(line);
    if (!m) continue;
    const [, key, rawVal] = m;
    const val = rawVal.trim();
    if (indent === 0) {
      sub = null;
      if (!val) {
        section = key;
        data[section] = data[section] || {};
      } else {
        section = null;
        data[key] = unquote(val);
      }
    } else if (section) {
      if (indent <= 2) {
        if (!val) {
          sub = key;
          data[section][sub] = {};
        } else if (val.startsWith('{') && val.endsWith('}')) {
          sub = null;
          data[section][key] = parseInlineMap(val);
        } else {
          sub = null;
          data[section][key] = unquote(val);
        }
      } else if (sub && typeof data[section][sub] === 'object') {
        data[section][sub][key] = unquote(val);
      }
    }
  }
  return data;
}

const fm = parseYamlFrontmatter(fmMatch[1]);
const vars = [];
const addVar = (name, val) => { if (val !== undefined && val !== '') vars.push(`  --${name}: ${val};`); };

if (fm.colors && typeof fm.colors === 'object') {
  for (const [k, v] of Object.entries(fm.colors)) addVar(`color-${slug(k)}`, v);
  // Roles are read by name only. "primary" is usually the brand colour, so it is never assumed to be body ink.
  const bg = fm.colors.ground || fm.colors.background || fm.colors.neutral;
  const text = fm.colors.ink || fm.colors.text;
  const dim = fm.colors['ink-quiet'] || fm.colors['text-dim'];
  const accent = fm.colors.accent || fm.colors.primary || fm.colors.tertiary;
  if (!bg || !text) {
    console.error('DESIGN.md colors need a named ground (or background) and ink (or text). Nothing was written.');
    process.exit(2);
  }
  addVar('bg', bg);
  addVar('text', text);
  addVar('text-dim', dim);
  addVar('accent', accent);
}

if (fm.typography && typeof fm.typography === 'object') {
  for (const [k, v] of Object.entries(fm.typography)) {
    if (typeof v === 'object') {
      if (v.fontFamily) addVar(`font-${slug(k)}`, `"${unquote(v.fontFamily)}", system-ui, sans-serif`);
      if (v.fontSize) addVar(`text-${slug(k)}`, v.fontSize);
    } else {
      addVar(`type-${slug(k)}`, v);
    }
  }
  const disp = fm.typography.display || fm.typography.h1;
  const body = fm.typography.body || fm.typography['body-md'];
  if (disp?.fontFamily) addVar('font-display', `"${unquote(disp.fontFamily)}", system-ui, sans-serif`);
  if (body?.fontFamily) addVar('font-body', `"${unquote(body.fontFamily)}", system-ui, sans-serif`);
}

if (fm.rounded && typeof fm.rounded === 'object') {
  for (const [k, v] of Object.entries(fm.rounded)) addVar(`radius-${slug(k)}`, v);
}

if (fm.spacing && typeof fm.spacing === 'object') {
  for (const [k, v] of Object.entries(fm.spacing)) addVar(`space-${slug(k)}`, v);
}

const css = `/* Auto-generated from ${designMdPath.split(/[\\/]/).pop()} via scripts/sync-tokens.mjs */
:root {
${vars.join('\n')}
  --ease-out: cubic-bezier(0.23, 1, 0.32, 1);
  --dur-fast: 160ms;
  --dur-base: 240ms;
}

html, body {
  margin: 0;
  background: var(--bg);
  color: var(--text);
  font-family: var(--font-body, system-ui, sans-serif);
  overflow-x: clip;
}

:focus-visible {
  outline: 2px solid var(--accent, currentColor);
  outline-offset: 2px;
}

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
`;

mkdirSync(dirname(outCssPath), { recursive: true });
writeFileSync(outCssPath, css, 'utf8');
console.log(JSON.stringify({ synced: outCssPath, tokenCount: vars.length }));
