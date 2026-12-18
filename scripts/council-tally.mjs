#!/usr/bin/env node
/* Karpathy llm-council anonymized peer-ranking parser & aggregate rank calculator. Zero deps, Node 18+. */
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const [cmd, fileArg] = process.argv.slice(2);
if (!['anonymize', 'tally'].includes(cmd) || !fileArg) {
  console.error('usage:\n  node council-tally.mjs anonymize <input.json>\n  node council-tally.mjs tally <rankings.json>');
  process.exit(2);
}

const inputPath = resolve(fileArg);
if (!existsSync(inputPath)) {
  console.error(`File not found: ${inputPath}`);
  process.exit(2);
}

const data = JSON.parse(readFileSync(inputPath, 'utf8'));

function parseRanking(text) {
  const src = String(text || '');
  const dedupe = (arr) => [...new Set(arr)];
  if (src.includes('FINAL RANKING:')) {
    const tail = src.split('FINAL RANKING:').slice(1).join('FINAL RANKING:');
    const numbered = [...tail.matchAll(/\b\d+\.\s*(Response [A-Z])\b/g)].map((m) => m[1]);
    if (numbered.length > 0) return dedupe(numbered);
    return dedupe([...tail.matchAll(/\b(Response [A-Z])\b/g)].map((m) => m[1]));
  }
  return dedupe([...src.matchAll(/\b(Response [A-Z])\b/g)].map((m) => m[1]));
}

if (cmd === 'anonymize') {
  const items = Array.isArray(data.items) ? data.items : [];
  if (items.length === 0 || items.length > 26) {
    console.error('Input must contain between 1 and 26 items');
    process.exit(2);
  }
  const labelMap = {};
  const anonymized = items.map((item, i) => {
    const label = `Response ${String.fromCharCode(65 + i)}`;
    labelMap[label] = String(item.id || label);
    return { label, content: item.content ?? '' };
  });
  console.log(JSON.stringify({ labelMap, anonymized }, null, 2));
  process.exit(0);
}

const labelMap = data.labelMap || {};
const reviews = Array.isArray(data.reviews) ? data.reviews : [];
const stats = {};

for (const label of Object.keys(labelMap)) {
  stats[label] = { label, id: labelMap[label], positions: [], firstPlaceVotes: 0 };
}

const parsedByJudge = [];
for (const rev of reviews) {
  const parsed = parseRanking(rev.text);
  parsedByJudge.push({ judge: rev.judge || 'unknown', parsed });
  parsed.forEach((label, idx) => {
    if (!stats[label]) stats[label] = { label, id: labelMap[label] || label, positions: [], firstPlaceVotes: 0 };
    stats[label].positions.push(idx + 1);
    if (idx === 0) stats[label].firstPlaceVotes += 1;
  });
}

const leaderboard = Object.values(stats)
  .map((s) => {
    const rankingsCount = s.positions.length;
    const averageRank = rankingsCount > 0
      ? Number((s.positions.reduce((a, b) => a + b, 0) / rankingsCount).toFixed(2))
      : null;
    return { id: s.id, label: s.label, averageRank, rankingsCount, firstPlaceVotes: s.firstPlaceVotes };
  })
  .sort((a, b) => {
    if (a.averageRank === null && b.averageRank === null) return a.label.localeCompare(b.label);
    if (a.averageRank === null) return 1;
    if (b.averageRank === null) return -1;
    if (a.averageRank !== b.averageRank) return a.averageRank - b.averageRank;
    if (b.firstPlaceVotes !== a.firstPlaceVotes) return b.firstPlaceVotes - a.firstPlaceVotes;
    return a.label.localeCompare(b.label);
  });

console.log(JSON.stringify({
  winner: leaderboard.length > 0 && leaderboard[0].averageRank !== null ? leaderboard[0].id : null,
  leaderboard,
  parsedByJudge
}, null, 2));
