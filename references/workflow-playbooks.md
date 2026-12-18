# Workflow Playbooks — Extract, Spec, Build, Iterate, Lock & Scale

Load one playbook per stage. Run `/Beelzebuth-Lord-of-Design ingredients` before Playbook 2 whenever product facts or custom brand assets are missing.

---

## Playbook 1: Extract Taste -> Single-Canvas DS v1 (`extract`)

1. **Measure Source:**
   - **URL / Image / Video:** If `extract-taste` is installed (`<agents-skills-dir>/extract-taste`), run:
     ```bash
     node <agents-skills-dir>/extract-taste/measure.mjs site <url> <tmp>
     node <agents-skills-dir>/extract-taste/measure.mjs image <file> <tmp>
     # Video: ffmpeg -i <video> -vf fps=10 <tmp>/f-%03d.png
     ```
     Otherwise inspect live CSS/computed styles or pasted screenshots directly.
   - **Mobbin / Local Brand:** Fetch 5–10 screens via `mobbin` MCP, or read `<skills-dir>/ux-skill/data/brands/<brand>.json` / `hallmark` `theme.mjs deal`.
2. **Distill Values:** Exact ground/surface/ink/border/accent tokens, max 2 fonts (or swaps), type scale, spacing, radii, and timing curves. Never carry reference brand logos, names, or photos into production.
3. **One Single Canvas:** Consolidate title, palette, type ramp, spacing, radii, motion samples, and core states onto **1 canvas** (`Paper`/`Figma` MCP, `taste/<slug>/index.html`, or `design-system.html`).

### GitHub Repo URLs (`github.com/...`)
1. **Hard Ban:** Never pass `https://github.com/...` to `measure.mjs site` or the `browser` subagent (that scrapes GitHub's own Primer UI chrome).
2. **Read Source Directly:** Inspect repo tree (`gh api repos/<owner>/<repo>/git/trees/<branch>?recursive=1` or sparse raw fetch) and read **only** design-relevant files (`package.json`, `components.json`, `DESIGN.md`, `README.md`, `tailwind.config.*`, `tokens.css`, `globals.css`, `theme.*`, key `components/**`). Never read lockfiles, `dist/`, or `node_modules/`.
3. **Live Demo Fallback:** Only run `measure.mjs site` if `README.md` or `package.json` (`homepage`) links an external deployed demo URL.

### Multi-Site Extraction Routing (`1–3` Direct vs. `4–10+` Nested Remix)
- **1–3 sites (Direct `extract`):** Fastest coherence (`1` site for purity; `2–3` sites split across distinct roles).
- **4–10+ sites (`remix` — 4-Layer Nested Batch System):** Never force roles by URL order or mash raw tokens together. Extract all sites equally in parallel `flash` batches of 3–4, then transpose, prune compatibility layers, and pick the #1 winner via [nested-remix.md](./nested-remix.md) + [remix-matrix.mjs](../scripts/remix-matrix.mjs). *(5–10 lightweight Mobbin screenshots for a Reference Brief are also fine as pattern lookups.)*

---

## Playbook 2: 7-Part Design Spec & 3-Pillar Setup (`system`)

Compile a **7-Part Design Spec (`SPEC.md`)** and the **3 Pillars** (`DESIGN.md` <150L, `styles/tokens.css`, `components/README.md` — see [templates.md](./templates.md)), then generate `styles/tokens.css` directly from `DESIGN.md` YAML frontmatter:

```bash
node <skill-dir>/scripts/sync-tokens.mjs DESIGN.md
```

See [sync-tokens.mjs](../scripts/sync-tokens.mjs).

### The 7-Part Design Spec (Agent Executes — Designer Brain)
1. **Overview:** 1 tight paragraph (product, visual mood, surface feel, density).
2. **Parts (Wireframe in Order):** e.g., `Nav -> Hero -> Marquee -> Feature Split -> Proof -> Pricing -> Footer`. Delete empty filler sections if no real data exists.
3. **Global Tokens (`<=3` Core Colors, `<=2` Fonts):** `Background`, `Text`, and 1 `Accent` (**<10% of the page**—CTAs/active states or tied dynamically to selected variant), plus 1 display face + 1 neutral body face (`>=1.25` step contrast) and 1 `--ease-out` curve.
4. **Locked Assets:** Exact paths for user's Master Original, Cutout Sheet, and Variations (`"Use ONLY these assets"`), `3d-sculta` (`.glb`), or `code-only`.
5. **Section-by-Section Behavior:** Interactive mechanics (toggles, drawers, hover crossfades, focus, empty/error states).
6. **Intro & Responsive Rules:** Web-first mobile (`375px`/`390px` / `<800px`: columns stack, rails collapse, drawers full-width, zero overflow) and desktop (`1280px`/`1920px`).
7. **Do-Not List:** No third-party logos, fake testimonials, device frames, purple/neon slop, unrequested stock icons, or cropped/recolored product shots.

### Designer Vocabulary & Copy Rules
- **Layouts:** `split`, `poster`, `grid`, `bento`, `marquee`, `sticky`, `pinned`, `full-bleed`.
- **Motion:** `scrub`, `parallax`, `wipe`, `stagger`, `reveal on scroll`, `ease-out`, `spring`.
- **Copy:** Facts in, specific copy out. Poster headlines stay **~5 words with zero commas**. Kill AI filler (*seamless, elevate, unlock, supercharge*).
- **Hygiene:** One PascalCase component per file under `components/`; extend via props rather than cloning variants.

---

## Playbook 3: Parallel Direction Exploration (`explore`)

Reserve for flagship launches (spawns 2–3x tokens): pick 2–3 orthogonal directions, launch parallel `invoke_subagent` builds in isolated folders (`explore/a`, `explore/b`, `explore/c`), and return a comparison table (Palette/Type, Signature Moment, Layout Posture, Trade-offs) before choosing `v1`.

---

## Playbook 4: Rough Build `v1` (`build`)

- Do **not** tweak DS v1 prematurely before testing it against real product content.
- Use `SPEC.md` + `DESIGN.md` + synced `styles/tokens.css` + locked assets + **real copy** (no lorem ipsum) at **`375px`** and **`1280px`** with **animations off**.

---

## Playbook 5: Versioned Art-Directed Iteration (`iterate`)

1. **Preserve History:** Read Paper/Figma/canvas comments or user notes and write **`v2`**, **`v3`** as new pages/routes — never overwrite `v1`.
2. **One Change Type Per Pass** (append `"Keep everything else untouched"`):
   - **Pass 1 — Typography:** Name exact font, case, scale jump, and line-height.
   - **Pass 2 — Layout & Spacing:** Resolve overlaps, switch posture (`split` <-> `poster`), align grids.
   - **Pass 3 — Color & Accent:** Tune contrast or variant-linked accent states.
   - **Pass 4 — Micro-Interactions:** Layer `stagger`, `spring`, `wipe`, or sticky controls one at a time.
3. **2-Miss & "Feels Off" Reset Rule:** Whenever the user feels results aren't right without naming exact CSS terms — or two consecutive diffs miss on the same spot — **stop relying on visual tweaks or screenshots alone**. Run `node <skill-dir>/scripts/math-audit.mjs check <target>` and map the defect to [design-math-theorems.md](./design-math-theorems.md) (Modular Scale, Concentric Radii, Gestalt Proximity, APCA $L_c$, $\phi$, optical balance), fix the root ratio in `DESIGN.md`, run `sync-tokens.mjs DESIGN.md`, and rebuild cleanly.

---

## Playbook 6: Lock Winner Back Into DS (`lock`)

1. Promote the winning `v2`/`v3` variant as canonical baseline.
2. Sync approved deltas back into `SPEC.md`, `DESIGN.md` (add banned patterns to `Avoid`), run `node <skill-dir>/scripts/sync-tokens.mjs DESIGN.md`, and update `components/README.md` + canvas.
3. **Checkpoint:** Recommend `/compact` or a fresh chat once `lock` finishes.

---

## Playbook 7: Scale & Archive (`scale`)

Expand and verify across **`375px`/`390px`**, **`768px`**, **`1280px`**, and **`1920px`**, build remaining pages from locked tokens/components, and snapshot to `.design-archive/<project>/`.

---

## Playbook 8: External Memory & Antialgorithm Loop (`evolve`)

- Follow [memory-map.md](./memory-map.md) (bootstrap once with [memory-init.mjs](../scripts/memory-init.mjs) if `~/.beelzebuth-memory/` is missing).
- Under the **Strict Admission Gate**, append **1–3 crisp rules max** (`- [YYYY-MM-DD] <rule>`) ONLY on user corrections, linter/QA catches, or `lock` wins (compress at 30 bullets).
- Sync open creative moves with `antialgorithm` when installed:
  ```bash
  python <skills-dir>/antialgorithm/scripts/moves.py
  python <skills-dir>/antialgorithm/scripts/moves.py add "<brief move note>"
  ```
