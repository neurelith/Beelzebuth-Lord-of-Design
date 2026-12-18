#!/usr/bin/env node
/* 4-Layer Nested Beam-Search Remix Matrix: zero-order-bias transpose + compatibility layering. Zero deps, Node 18+. */
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const AXES = ['palette', 'typography', 'layout', 'chrome', 'motion', 'signature'];
const CLASHES = new Set(['brutalist|playful', 'playful|brutalist', 'cockpit|luxury', 'luxury|cockpit', 'editorial|arcade', 'arcade|editorial', 'austere|carnival', 'carnival|austere']);

const args = process.argv.slice(2);
const cmd = args[0];
const fileArg = args[1];
const getFlag = (k, def = null) => {
  const i = args.indexOf('--' + k);
  return i >= 0 && i + 1 < args.length && !args[i + 1].startsWith('--') ? args[i + 1] : def;
};

if (cmd !== 'combine' || !fileArg) {
  console.error('usage: node remix-matrix.mjs combine <dna-cards.json> [--tier high|fast] [--max-blueprints 3]');
  process.exit(2);
}

const inputPath = resolve(fileArg);
if (!existsSync(inputPath)) {
  console.error(`File not found: ${inputPath}`);
  process.exit(2);
}

const tier = getFlag('tier', 'high') === 'fast' ? 'fast' : 'high';
const maxBlueprints = Math.max(1, Number(getFlag('max-blueprints', tier === 'fast' ? '2' : '3')) || (tier === 'fast' ? 2 : 3));
const raw = JSON.parse(readFileSync(inputPath, 'utf8'));
const sites = Array.isArray(raw.sites) ? raw.sites : [];
if (sites.length === 0) {
  console.error('Input JSON must contain non-empty "sites" array');
  process.exit(2);
}

function pairScore(a, b) {
  const va = String(a?.vibe || 'neutral').toLowerCase();
  const vb = String(b?.vibe || 'neutral').toLowerCase();
  if (va === vb) return 1.5;
  if (va === 'minimal' || va === 'neutral' || vb === 'minimal' || vb === 'neutral') return 0.75;
  if (CLASHES.has(`${va}|${vb}`)) return -2.5;
  return 0;
}

// Layer 2: Equal transpose into axis pools (sort strictly by score desc, then siteId alpha — zero input-order bias)
const axisPools = {};
for (const axis of AXES) {
  const cap = tier === 'fast' && (axis === 'palette' || axis === 'typography') ? 1 : 2;
  axisPools[axis] = sites
    .map((s) => {
      const entry = s.axes?.[axis];
      if (!entry) return null;
      return {
        siteId: String(s.id),
        value: String(entry.value || ''),
        vibe: String(entry.vibe || 'neutral').toLowerCase(),
        score: Number(entry.score) || 0
      };
    })
    .filter(Boolean)
    .sort((a, b) => (b.score - a.score) || a.siteId.localeCompare(b.siteId))
    .slice(0, cap);
}

// Layer 3 — Nest 1: Core Lock (Palette x Typography)
const coreCandidates = [];
for (const p of axisPools.palette) {
  for (const t of axisPools.typography) {
    const score = Number((p.score + t.score + pairScore(p, t)).toFixed(2));
    coreCandidates.push({ palette: p, typography: t, score });
  }
}
coreCandidates.sort((a, b) => (b.score - a.score) || a.palette.siteId.localeCompare(b.palette.siteId) || a.typography.siteId.localeCompare(b.typography.siteId));
const cores = coreCandidates.slice(0, tier === 'fast' ? 1 : 2);

// Nest 2: Structure (Core x Layout x Chrome)
const structCandidates = [];
const seenStruct = new Set();
for (const core of cores) {
  for (const l of axisPools.layout) {
    for (const c of axisPools.chrome) {
      const key = `${core.palette.siteId}|${core.typography.siteId}|${l.siteId}|${c.siteId}`;
      if (seenStruct.has(key)) continue;
      seenStruct.add(key);
      const div = l.siteId !== core.palette.siteId ? 0.25 : 0;
      const score = Number((core.score + l.score + c.score + pairScore(core.palette, l) + pairScore(core.palette, c) + div).toFixed(2));
      structCandidates.push({ ...core, layout: l, chrome: c, structScore: score });
    }
  }
}
structCandidates.sort((a, b) => (b.structScore - a.structScore) || a.layout.siteId.localeCompare(b.layout.siteId) || a.chrome.siteId.localeCompare(b.chrome.siteId));

const selectedStructs = [];
const seenCoreLayout = new Set();
for (const s of structCandidates) {
  const clKey = `${s.palette.siteId}|${s.typography.siteId}|${s.layout.siteId}`;
  if (!seenCoreLayout.has(clKey) || selectedStructs.length < maxBlueprints) {
    if (!seenCoreLayout.has(clKey)) {
      seenCoreLayout.add(clKey);
      selectedStructs.push(s);
    }
  }
  if (selectedStructs.length >= maxBlueprints) break;
}
if (selectedStructs.length < maxBlueprints) {
  for (const s of structCandidates) {
    if (!selectedStructs.includes(s)) selectedStructs.push(s);
    if (selectedStructs.length >= maxBlueprints) break;
  }
}

// Nest 3: Surface Layer (Motion + Signature normalized onto Core)
const blueprints = selectedStructs.map((st, idx) => {
  const baseDonors = new Set([st.palette.siteId, st.typography.siteId, st.layout.siteId, st.chrome.siteId]);
  let bestSurface = null;
  for (const m of axisPools.motion) {
    for (const sig of axisPools.signature) {
      const divBonus = (!baseDonors.has(m.siteId) ? 0.25 : 0) + (!baseDonors.has(sig.siteId) ? 0.25 : 0);
      const surfScore = m.score + sig.score + pairScore(st.palette, m) + pairScore(st.palette, sig) + divBonus;
      if (!bestSurface || surfScore > bestSurface.surfScore) {
        bestSurface = { motion: m, signature: sig, surfScore };
      }
    }
  }
  const totalScore = Number((st.structScore + (bestSurface?.surfScore || 0)).toFixed(2));
  const axes = {
    palette: st.palette,
    typography: st.typography,
    layout: st.layout,
    chrome: st.chrome,
    motion: bestSurface.motion,
    signature: bestSurface.signature
  };
  const donors = [...new Set(Object.values(axes).map((x) => x.siteId))];
  return { id: `blueprint-${idx + 1}`, score: totalScore, donors, axes };
}).sort((a, b) => (b.score - a.score) || a.id.localeCompare(b.id));

blueprints.forEach((bp, i) => { bp.id = `blueprint-${i + 1}`; });

const councilInput = {
  items: blueprints.map((bp) => ({
    id: bp.id,
    content: [
      `Score: ${bp.score} | Donors: ${bp.donors.join(', ')}`,
      ...AXES.map((ax) => `${ax}: [${bp.axes[ax].siteId}] ${bp.axes[ax].value}`)
    ].join('\n')
  }))
};

console.log(JSON.stringify({ tier, siteCount: sites.length, axisPools, blueprints, councilInput }, null, 2));
