# Verification, Motion Craft, Recovery & Smart Audit

Run during `/Beelzebuth-Lord-of-Design polish`, `audit-smart`, and `audit`. **Check the mechanical confidence gate first**, lint locally before vision, and cap browser QA at 2 rounds.

---

## 1. Motion Engineering Rules (`emil-design-eng` + `design-taste` + `animated-ui-components`)

| Interaction Frequency | Decision |
| :--- | :--- |
| **100+ times/day** (keyboard shortcuts, command palette, `Operate` tabs) | **Zero animation.** Instant transition. |
| **Tens of times/day** (table/list hover, dropdowns) | Minimal (`120–160ms` color/opacity only). |
| **Occasional** (modals, drawers, toasts, popovers) | Crisp GPU ease-out (`180–260ms`). |
| **Rare / `Persuade` / `Experience`** (hero, scroll story, onboarding) | Purposeful `@vengeanceui`, `@skiper-ui`, `AnimMasterLib`, Motion `whileInView`, or GSAP ScrollTrigger. |

- **GPU-only:** Animate `transform`, `opacity`, and `clip-path`. Never `transition: all` or `width`/`height`/`top`/`left`/`margin`/`padding`.
- **Curves & scale:** Use `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)` (never `ease-in` on controls); start reveals at `scale(0.95)` + `opacity: 0` (never `scale(0)`); buttons get `:active { transform: scale(0.97) }`; popovers scale from trigger origin (`transform-origin`), modals stay centered.
- **Continuous input & cleanup:** Use Motion `useMotionValue`/`useTransform`/`useScroll` (never React `useState` or `window.addEventListener('scroll')`). Guard GSAP `ScrollTrigger` with `useReducedMotion()` and `ctx.revert()`, and honor `@media (prefers-reduced-motion: reduce)`.

---

## 2. Hallmark Floor vs. Reflex / Waive Discipline

Do not let rigid lint rules destroy bold art direction:
- **Hard Floor (Never Waive):** Broken token refs, raw hex/fonts outside `tokens.css`, `<4.5:1` body contrast (`<3:1` UI), missing `:focus-visible`, missing `prefers-reduced-motion`, horizontal overflow (`overflow-x: clip` missing), nested cards, or broken mobile collapse.
- **Waivable Reflexes:** If intentional art direction (e.g., an editorial hero, asymmetric margin, or bold display scale) triggers a stylistic warning, waive it with a crisp 1-line reason instead of flattening the design into bland SaaS defaults.

---

## 3. Targeted Impeccable Passes (When Installed)

Load **only** the single file matching the specific gap under `<skills-dir>/impeccable/reference/`:
`critique.md` | `audit.md` | `polish.md` | `bolder.md` | `quieter.md` | `distill.md` | `harden.md` | `onboard.md` | `animate.md` | `colorize.md` | `typeset.md` | `layout.md` | `delight.md` | `clarify.md`.

---

## 4. Runtime Recovery Protocols

- **Build / Shader / Type Error:** Patch the exact stack trace in place — never rewrite the screen from scratch.
- **Hung Build or Blank White Preview:** Stop immediately, inspect the exact mount/console error, and fix root cause.
- **Regression Made It Worse:** Restore the last clean checkpoint (`git` or `v1` baseline) immediately instead of layering patches across 5 turns.

---

## 5. Inner Skill: Uriel — `<70%` Confidence Gate (`audit-smart` | `uriel`)

Never rely on manual LLM math to decide whether to re-audit. Run [audit-gate.mjs](../scripts/audit-gate.mjs):

```bash
# 1. Check confidence against <target>/.beelzebuth/audit-cache.json + ~/.beelzebuth-memory/audit-lessons.md
node <skill-dir>/scripts/audit-gate.mjs check <target-dir> --json
```

- **`action === "SKIP"` (`confidence >= 70%`):** **Skip audit completely** (0 linter/browser tokens spent) and report the cached pass + confidence score.
- **`action === "RUN"` (`confidence < 70%`):** Run **strictly ONE** pass over changed/new files + open issues (Section 6), fix in 1 batch, then record:
  ```bash
  node <skill-dir>/scripts/audit-gate.mjs record <target-dir> --passed true
  ```
  Append any new recurring root cause to `~/.beelzebuth-memory/audit-lessons.md` under [memory-map.md](./memory-map.md).
- **`--force`:** `/Beelzebuth-Lord-of-Design audit <path> --force` bypasses the gate on explicit user request.
- **High-Stakes Judging (`council`):** For flagship releases or comparing `explore` variants (`A/B/C`), run Karpathy's 3-stage blind peer-ranking critic flow via [council-judge.md](./council-judge.md).

---

## 6. Inner Skill: Raphael — Math Audit, Linters & Optical Polish (`diagnose` | `raphael`)

```bash
# Primary math/perceptual ratio check (diagnoses off-grid spacing, Weber-Fechner steps, concentric radii, modular type, APCA Lc)
node <skill-dir>/scripts/math-audit.mjs check <target-dir> --json

# Primary style gate (path also auto-detected by audit-gate.mjs as hallmarkSloplint)
node <skills-dir>/hallmark/scripts/sloplint.mjs <target-dir> --render

# Optional secondary linters (run when installed / applicable)
python <skills-dir>/ux-skill/bin/ux-lint.py --threshold high <target-dir>
npx @google/design.md lint DESIGN.md
python <skills-dir>/antialgorithm/scripts/check.py <file.svg> --min-text 0.6

# Record skill performance & token footprint to ~/.beelzebuth-memory/benchmarks.md
node <skill-dir>/scripts/benchmark.mjs --markdown --record
```

- **When Visuals Still "Feel Off" (Do Not Rely on Screenshots Alone):** Even if screenshots look superficially clean or the user cannot name the defect (*"looks off / crowded / flat / awkward"*), consult [design-math-theorems.md](./design-math-theorems.md) + `math-audit.mjs` to fix the violated math ratio (Modular Type $S_n = f_0 \cdot r^n$, Concentric Radii $R_{\text{inner}} = R_{\text{outer}} - P$, Gestalt $G_{\text{outer}} \ge 1.5\text{–}2\times P_{\text{inner}}$, Weber-Fechner geometric steps, APCA $L_c$, Golden Ratio $\phi \approx 1.618$, optical centroid centering, Fitts/Hick).

### Bounded Web QA (Max 2 Rounds) & Optical Craft Checklist
1. **Build Complete First**, then batch inspect via `browser` / DevTools at **`375px`/`390px`**, **`768px`**, **`1280px`**, and **`1920px`**. Fix all issues in 1 batch -> confirm once -> stop.
2. **Verify Diff & Asset Fidelity:** Only requested sections/files changed; every product shot matches Master Original (`SPEC.md` / `sculta lint`); zero unrequested stock icons.
3. **Optical Polish:** `font-variant-numeric: tabular-nums` on numbers/tables/prices; `scrollbar-gutter: stable` on root scroll container; concentric radii (`innerRadius = outerRadius - padding`); `env(safe-area-inset-*)` where mobile sticky bars touch viewport edges; `Tab` `:focus-visible` never obscured by sticky nav.

### Required Critique Table Format
| Before | After | Why |
| :--- | :--- | :--- |
| `transition: all 300ms` | `transition: transform 200ms var(--ease-out)` | GPU property avoids layout thrash |
| `transform: scale(0)` | `transform: scale(0.95); opacity: 0` | Elements settle into view, never pop from zero |
| `h-screen` hero | `min-h-[100dvh]` | Prevents mobile Safari address-bar jump |
