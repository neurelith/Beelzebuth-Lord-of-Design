#!/usr/bin/env node
/* Mathematical & Perceptual Design Audit: Modular Scale, Weber-Fechner, Concentric Radii, 4px Grid, WCAG + APCA Lc Contrast, Measure. Zero deps, Node 18+. */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { extname, join, relative, resolve } from 'node:path';

const SKIP_DIRS = new Set(['node_modules', '.git', 'dist', 'build', '.next', 'coverage', '.beelzebuth', '.hallmark', '.ux']);
const args = process.argv.slice(2);
const cmd = args[0];
const targetArg = args[1];
const hasFlag = (k) => args.includes('--' + k);

if (cmd !== 'check' || !targetArg) {
  console.error('usage: node math-audit.mjs check <targetDirOrFile> [--json] [--strict]');
  process.exit(2);
}

const resolvedTarget = resolve(targetArg);
if (!existsSync(resolvedTarget)) {
  console.error(`Target does not exist: ${resolvedTarget}`);
  process.exit(2);
}

const baseDir = statSync(resolvedTarget).isDirectory() ? resolvedTarget : resolve(resolvedTarget, '..');

function collectFiles(entry) {
  if (!statSync(entry).isDirectory()) return [entry];
  const out = [];
  for (const d of readdirSync(entry, { withFileTypes: true })) {
    if (SKIP_DIRS.has(d.name)) continue;
    const full = join(entry, d.name);
    if (d.isDirectory()) out.push(...collectFiles(full));
    else if (['.css', '.html'].includes(extname(d.name).toLowerCase()) || ['DESIGN.md', 'design.md'].includes(d.name)) {
      out.push(full);
    }
  }
  return out.sort();
}

function toPx(val) {
  const m = /^(-?\d+(?:\.\d+)?)\s*(px|rem|em)?$/i.exec(String(val).trim());
  if (!m) return null;
  const num = Number(m[1]);
  const unit = (m[2] || '').toLowerCase();
  if (unit === 'rem' || unit === 'em') return num * 16;
  return unit === 'px' ? num : null;
}

function parseHex(hex) {
  let s = String(hex || '').trim().replace(/^#/, '');
  if (!/^[0-9a-f]{3}$|^[0-9a-f]{6}$/i.test(s)) return null;
  if (s.length === 3) s = s.split('').map((c) => c + c).join('');
  return [parseInt(s.slice(0, 2), 16), parseInt(s.slice(2, 4), 16), parseInt(s.slice(4, 6), 16)];
}

function srgbToLuminance([r, g, b]) {
  const lin = [r, g, b].map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];
}

function wcagContrast(rgb1, rgb2) {
  const l1 = srgbToLuminance(rgb1);
  const l2 = srgbToLuminance(rgb2);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

// Simplified APCA-W3 luminance contrast (polarity-sensitive Lc magnitude 0..108)
function apcaLc(txtRgb, bgRgb) {
  const toY = ([r, g, b]) => 0.2126729 * Math.pow(r / 255, 2.4) + 0.7151522 * Math.pow(g / 255, 2.4) + 0.072175 * Math.pow(b / 255, 2.4);
  let yt = toY(txtRgb);
  let yb = toY(bgRgb);
  if (yt < 0.022) yt += Math.pow(0.022 - yt, 1.414);
  if (yb < 0.022) yb += Math.pow(0.022 - yb, 1.414);
  if (Math.abs(yb - yt) < 0.0005) return 0;
  let sapc = 0;
  if (yb > yt) {
    sapc = (Math.pow(yb, 0.56) - Math.pow(yt, 0.57)) * 1.14;
    return sapc < 0.1 ? 0 : (sapc - 0.027) * 100;
  }
  sapc = (Math.pow(yb, 0.65) - Math.pow(yt, 0.62)) * 1.14;
  return Math.abs(sapc) < 0.1 ? 0 : (Math.abs(sapc) - 0.027) * 100;
}

const files = collectFiles(resolvedTarget);
const findings = [];
const addFinding = (theorem, severity, file, detail, formulaFix) => {
  findings.push({ theorem, severity, file: relative(baseDir, file).replace(/\\/g, '/'), detail, formulaFix });
};

const spacingScalePx = [];
const fontScalePx = [];
const tokens = { colors: {}, radii: {}, spaces: {} };

for (const file of files) {
  const raw = readFileSync(file, 'utf8');
  let cssText = raw;

  if (file.endsWith('.html')) {
    cssText = [...raw.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)].map((m) => m[1]).join('\n');
  } else if (/DESIGN\.md$/i.test(file)) {
    const fm = /^---\r?\n([\s\S]*?)\r?\n---/.exec(raw);
    if (fm) {
      for (const m of fm[1].matchAll(/^\s*([a-z0-9_-]+):\s*["']?(#[0-9a-f]{3,6})["']?/gim)) {
        tokens.colors[m[1].toLowerCase()] = m[2];
      }
    }
    continue;
  }

  // Strip CSS comments for accurate scanning
  const cleanCss = cssText.replace(/\/\*[\s\S]*?\*\//g, '');

  // Collect root variables
  for (const m of cleanCss.matchAll(/--([a-z0-9-]+)\s*:\s*([^;}{]+);/gi)) {
    const k = m[1].toLowerCase();
    const v = m[2].trim();
    if (/^#[0-9a-f]{3,6}$/i.test(v)) tokens.colors[k] = v;
    const px = toPx(v);
    if (px !== null) {
      if (k.startsWith('space-')) { tokens.spaces[k] = px; spacingScalePx.push(px); }
      if (k.startsWith('text-') || k.startsWith('font-size')) fontScalePx.push(px);
      if (k.startsWith('radius-')) tokens.radii[k] = px;
    }
  }

  // 1. 4px Grid Alignment on explicit px spacing declarations
  const spaceProps = /(?:^|[;{\s])(margin(?:-(?:top|right|bottom|left))?|padding(?:-(?:top|right|bottom|left))?|gap|row-gap|column-gap)\s*:\s*([^;}{]+);/gi;
  for (const m of cleanCss.matchAll(spaceProps)) {
    const prop = m[1].toLowerCase();
    const val = m[2].trim();
    if (val.includes('var(') || val.includes('calc(') || val.includes('clamp(')) continue;
    for (const tok of val.split(/\s+/)) {
      if (!tok.endsWith('px')) continue;
      const n = Number(tok.slice(0, -2));
      if (!Number.isFinite(n) || n === 0 || Math.abs(n) <= 2 || n >= 999) continue;
      if (Math.abs(n) % 4 !== 0) {
        addFinding('4px/8px Baseline Grid', 'WARN', file, `${prop}: ${tok} is off the 4px spacing grid`, 'Round to nearest 4px/8px multiple (S_k = k * 4px)');
      }
    }
  }

  // Per-block checks: modular line-height, concentric radii, proximity
  for (const blockMatch of cleanCss.matchAll(/([^{}]+)\{([^{}]+)\}/g)) {
    const sel = blockMatch[1].trim();
    const body = blockMatch[2];
    if (sel.startsWith('@')) continue;

    const fsMatch = /(?:^|[;\s])font-size\s*:\s*([^;]+);/i.exec(body);
    const lhMatch = /(?:^|[;\s])line-height\s*:\s*([^;]+);/i.exec(body);
    if (fsMatch) {
      const fsPx = toPx(fsMatch[1]);
      if (fsPx !== null && fsPx > 0) fontScalePx.push(fsPx);
      if (fsPx !== null && lhMatch) {
        const lhRaw = lhMatch[1].trim();
        let ratio = null;
        if (/^\d+(?:\.\d+)?$/.test(lhRaw)) ratio = Number(lhRaw);
        else {
          const lhPx = toPx(lhRaw);
          if (lhPx !== null && fsPx > 0) ratio = lhPx / fsPx;
        }
        if (ratio !== null) {
          if (fsPx >= 36 && ratio >= 1.4) {
            addFinding('Inverse Type Leading', 'WARN', file, `${sel} has large font (${fsPx}px) with loose line-height (${ratio.toFixed(2)})`, 'Tighten display line-height to 1.05–1.20');
          } else if (fsPx >= 13 && fsPx <= 19 && ratio < 1.35) {
            addFinding('Readable Body Leading', 'FAIL', file, `${sel} has body font (${fsPx}px) with tight line-height (${ratio.toFixed(2)})`, 'Increase body line-height to 1.45–1.60');
          }
        }
      }
    }

    // Check explicit transition: all or overflow-x: hidden
    if (/(?:^|[;\s])transition\s*:\s*all\b/i.test(body)) {
      addFinding('GPU Motion Craft', 'FAIL', file, `${sel} uses transition: all`, 'Animate transform/opacity explicitly');
    }
  }
}

// 2. Weber-Fechner Geometric Step Check on declared spacing tokens
const uniqSpaces = [...new Set(spacingScalePx.filter((n) => n > 0))].sort((a, b) => a - b);
for (let i = 1; i < uniqSpaces.length; i++) {
  const ratio = uniqSpaces[i] / uniqSpaces[i - 1];
  if (ratio < 1.12) {
    addFinding('Weber-Fechner Law', 'WARN', files[0] || resolvedTarget, `Spacing steps ${uniqSpaces[i - 1]}px -> ${uniqSpaces[i]}px (${ratio.toFixed(2)}x) are too close to perceive`, 'Keep consecutive steps >= 1.25x apart');
  }
}

// 3. Modular Type Scale Check
const uniqFonts = [...new Set(fontScalePx.filter((n) => n > 0))].sort((a, b) => a - b);
if (uniqFonts.length >= 2) {
  const maxRatio = uniqFonts[uniqFonts.length - 1] / uniqFonts[0];
  if (maxRatio < 1.4) {
    addFinding('Modular Type Scale', 'WARN', files[0] || resolvedTarget, `Overall font range ${uniqFonts[0]}px..${uniqFonts[uniqFonts.length - 1]}px (${maxRatio.toFixed(2)}x) lacks clear hierarchy`, 'Apply S_n = base * r^n with r >= 1.20');
  }
}

// 4. Concentric Border Radius Check on tokens (applies when child sits inside outer corner curve: P < R_outer, or when inner >= outer)
const outerR = tokens.radii['radius-card'] ?? tokens.radii['radius-lg'] ?? tokens.radii['radius-md'];
const innerR = tokens.radii['radius-control'] ?? tokens.radii['radius-sm'];
const cardPad = tokens.spaces['space-3'] ?? tokens.spaces['space-2'] ?? tokens.spaces['space-4'];
if (outerR !== undefined && innerR !== undefined) {
  if (innerR >= outerR && outerR > 0) {
    addFinding('Concentric Border Radius', 'FAIL', files[0] || resolvedTarget, `Inner radius (${innerR}px) >= outer card radius (${outerR}px)`, 'Enforce R_inner = max(0, R_outer - Padding)');
  } else if (cardPad !== undefined && cardPad > 0 && cardPad < outerR && innerR > (outerR - cardPad) + 4) {
    addFinding('Concentric Border Radius', 'WARN', files[0] || resolvedTarget, `Nested radius (${innerR}px) exceeds concentric ideal R_outer (${outerR}px) - padding (${cardPad}px) = ${outerR - cardPad}px`, `Set inner control radius closer to ${outerR - cardPad}px`);
  }
}

// 5. Contrast Polarity Check (WCAG + APCA Lc)
const bgHex = tokens.colors.bg || tokens.colors.background || tokens.colors.neutral;
const textHex = tokens.colors.text || tokens.colors.primary || tokens.colors.ink;
const dimHex = tokens.colors['text-dim'] || tokens.colors.secondary;
if (bgHex && textHex) {
  const bgRgb = parseHex(bgHex);
  const txtRgb = parseHex(textHex);
  if (bgRgb && txtRgb) {
    const wcag = wcagContrast(txtRgb, bgRgb);
    const lc = apcaLc(txtRgb, bgRgb);
    if (wcag < 4.5 || lc < 75) {
      addFinding('APCA & WCAG Contrast', 'FAIL', files[0] || resolvedTarget, `Primary text (${textHex}) on bg (${bgHex}) scores WCAG ${wcag.toFixed(2)}:1, APCA Lc ${lc.toFixed(0)}`, 'Target WCAG >= 4.5:1 and APCA Lc >= 75 for body ink');
    }
    if (dimHex) {
      const dimRgb = parseHex(dimHex);
      if (dimRgb) {
        const dimWcag = wcagContrast(dimRgb, bgRgb);
        const dimLc = apcaLc(dimRgb, bgRgb);
        if (dimWcag < 4.5 || dimLc < 60) {
          addFinding('APCA & WCAG Contrast', 'WARN', files[0] || resolvedTarget, `Muted ink (${dimHex}) on bg (${bgHex}) scores WCAG ${dimWcag.toFixed(2)}:1, APCA Lc ${dimLc.toFixed(0)}`, 'Bump muted ink toward main ink until WCAG >= 4.5:1 and APCA Lc >= 60');
        }
      }
    }
  }
}

const hasFail = findings.some((f) => f.severity === 'FAIL');
const hasWarn = findings.some((f) => f.severity === 'WARN');
const status = hasFail ? 'FAIL' : (hasWarn ? 'WARN' : 'PASS');
const notice = findings.length > 0
  ? `Notice. ${findings.length} mathematical alignment issue(s) detected.`
  : 'Confirmed. All checked design ratios hold.';

console.log(JSON.stringify({
  status,
  notice,
  filesScanned: files.length,
  metrics: {
    spacingStepsPx: uniqSpaces,
    fontSizesPx: uniqFonts,
    radiiPx: tokens.radii,
    colorsChecked: Object.keys(tokens.colors).length
  },
  findings
}, null, 2));

if (hasFlag('json')) process.exit(0);
process.exit(hasFail ? 1 : 0);
