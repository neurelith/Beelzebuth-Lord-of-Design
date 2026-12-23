#!/usr/bin/env node
/* Remembers what this user corrects, on their own machine. Zero deps.
   node learn.mjs add <craft> "<rule>"     same rule again = counted, not duplicated
   node learn.mjs forget <craft> "<words>" removes the one rule that matches
   node learn.mjs list [craft] */
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

export const memoryDir = () => resolve(process.env.BEELZEBUTH_MEMORY_DIR || join(homedir(), '.beelzebuth-memory'));
export const FILES = { all: 'taste-and-brand.md', page: 'layout-and-ux.md', motion: 'components-and-motion.md', film: 'film.md', cut: 'cut.md', study: 'extraction-log.md' };
const CAP = 30, LINE = /^- \[(\d{4}-\d{2}-\d{2})\](?: \(x(\d+)\))? (.+)$/;
const SMALL = new Set('the and for with not never always use from that this are was too very into onto its but you our has have should'.split(' '));
/* A trailing s is dropped so "captions" and "caption" count as the same word. */
const words = (t) => new Set((t.toLowerCase().match(/[\p{L}\p{N}#.%]+/gu) || []).map((w) => w.replace(/\.+$/, '').replace(/(?<=\p{L}{3})s$/u, '')).filter((w) => (w.length > 2 || /\d/.test(w)) && !SMALL.has(w)));
const alike = (a, b) => { const x = words(a), y = words(b), n = [...x].filter((w) => y.has(w)).length; return n / (new Set([...x, ...y]).size || 1); };
/* "use serif" and "never use serif" share every word but mean opposite things. */
const negative = (t) => /\b(no|not|never|avoid|don'?t|without|stop)\b/i.test(t);
const numbers = (t) => (t.match(/\d+(\.\d+)?/g) || []).sort().join();

export function read(craft) {
  const file = join(memoryDir(), FILES[craft]);
  if (!existsSync(file)) return [];
  return readFileSync(file, 'utf8').split(/\r?\n/).map((l) => LINE.exec(l)).filter(Boolean).map((m) => ({ date: m[1], times: +(m[2] || 1), rule: m[3] }));
}
/* Rules that keep coming back first, then the newest. */
export const ranked = (craft) => read(craft).sort((a, b) => b.times - a.times || b.date.localeCompare(a.date));

function save(craft, rules) {
  const file = join(memoryDir(), FILES[craft]); mkdirSync(memoryDir(), { recursive: true });
  const old = existsSync(file) ? readFileSync(file, 'utf8').replace(/\r\n/g, '\n') : `# ${craft[0].toUpperCase() + craft.slice(1)} memory\n`;
  const rest = old.split('\n').filter((l) => !LINE.test(l)).join('\n').trimEnd();
  const text = `${rest}\n\n${rules.map((r) => `- [${r.date}]${r.times > 1 ? ` (x${r.times})` : ''} ${r.rule}`).join('\n')}\n`;
  writeFileSync(file + '.tmp', text, 'utf8'); renameSync(file + '.tmp', file);
}

function main([verb, craft, ...rest]) {
  const text = rest.join(' ').replace(/\s+/g, ' ').trim(), stop = (m) => { console.error(m); process.exit(2); };
  if (verb === 'list') { for (const c of craft ? [craft] : Object.keys(FILES)) { if (!FILES[c]) stop(`Unknown craft "${c}".`); for (const r of ranked(c)) console.log(`${c}${r.times > 1 ? ` (x${r.times})` : ''}: ${r.rule}`); } return; }
  if (!/^(add|forget)$/.test(verb || '') || !FILES[craft] || !text) stop(`usage: learn.mjs add|forget <${Object.keys(FILES).join('|')}> "<rule>"  |  learn.mjs list [craft]`);
  const rules = read(craft);
  if (verb === 'forget') {
    const hit = rules.filter((r) => r.rule.toLowerCase().includes(text.toLowerCase()));
    if (hit.length !== 1) stop(hit.length ? `${hit.length} rules match. Use more of the rule:\n${hit.map((r) => '- ' + r.rule).join('\n')}` : 'No rule matches. Nothing was removed.');
    save(craft, rules.filter((r) => r !== hit[0])); return console.log(`Forgot: ${hit[0].rule}`);
  }
  if (text.length > 240) stop('Keep it to one plain rule under 240 characters. Nothing was saved.');
  const date = new Date().toISOString().slice(0, 10);
  const same = rules.map((r) => ({ r, s: alike(r.rule, text) })).filter((x) => x.s >= 0.4).sort((a, b) => b.s - a.s)[0];
  if (same && negative(same.r.rule) === negative(text) && numbers(same.r.rule) === numbers(text) && same.s >= 0.6) {
    same.r.times++; same.r.date = date; save(craft, rules); return console.log(`Seen before, now x${same.r.times}: ${same.r.rule}`);
  }
  if (rules.length >= CAP) stop(`${FILES[craft]} already holds ${CAP} rules. Nothing was saved. Merge or forget one first, for example the least used:\n- ${ranked(craft).at(-1).rule}`);
  rules.push({ date, times: 1, rule: text }); save(craft, rules);
  console.log(`Saved to ${craft}: ${text}`);
  if (same) console.log(`Close to an older rule. If this replaces it, forget the old one: ${same.r.rule}`);
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) main(process.argv.slice(2));
