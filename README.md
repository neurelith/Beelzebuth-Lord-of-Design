# Beelzebuth, Lord of Design

<p align="center">
  <img src="./assets/architecture.svg" alt="Beelzebuth, Lord of Design drafting sheet showing Master Chef and Predation, Mimicry and Static Build, Raphael, Uriel and Octagram, and Food Chain memory" width="100%" />
</p>

An agent skill (`/Beelzebuth-Lord-of-Design`) that keeps UI builds grounded in real design systems, verifiable math ratios, and your own private taste memory.

```text
  ██████╗ ███████╗███████╗██╗     ███████╗███████╗██████╗ ██╗   ██╗████████╗██╗  ██╗
  ██╔══██╗██╔════╝██╔════╝██║     ╚══███╔╝██╔════╝██╔══██╗██║   ██║╚══██╔══╝██║  ██║
  ██████╔╝█████╗  █████╗  ██║       ███╔╝ █████╗  ██████╔╝██║   ██║   ██║   ███████║
  ██╔══██╗██╔══╝  ██╔══╝  ██║      ███╔╝  ██╔══╝  ██╔══██╗██║   ██║   ██║   ██╔══██║
  ██████╔╝███████╗███████╗███████╗███████╗███████╗██████╔╝╚██████╔╝   ██║   ██║  ██║
  ╚═════╝ ╚══════╝╚══════╝╚══════╝╚══════╝╚══════╝╚═════╝  ╚═════╝    ╚═╝   ╚═╝  ╚═╝
  ═══ /Beelzebuth-Lord-of-Design ══════════════ Ultimate Skill · Gluttonous King ═══

                    ╱╲                     rimuru@tempest
     ·            ╱    ╲            ·      ─────────────────────────────────────────
       ┌────────╱────────╲────────┐        Skill     /Beelzebuth-Lord-of-Design
       │      ╱            ╲      │        Rank      Ultimate Skill (Gluttony)
   •   │    ╱                ╲    │   •    Lineage   Predator -> Beelzebuth -> Void
       │  ╱                    ╲  │        ─────────────────────────────────────────
       │╱     ▄▄██▀▀▀▀▀▀██▄▄     ╲│        Master    Master Chef  (1-file brief)
      ╱│    ▄█▀     ▄      ▀█▄    │╲       Extract   Predation    (up to 10 refs)
    ╱  │  ▄█▀   ███ ▀        ▀█▄  │  ╲     Synth     Degenerate   (nested remix)
    ╲  │  ██    ▄▄▄    ▄▄▄    ██  │  ╱     Build     Mimicry      (static preview)
      ╲│  ██▄░░░░░░░░░░░░░░░░▄██  │╱       Math      Raphael      (phi / Birkhoff)
       │╲  ▀▀█▄▄▄▄▄▄▄▄▄▄▄▄▄▄█▀▀  ╱│        Gate      Uriel        (audit <70% only)
       │  ╲     ▀▀▀▀▀▀▀▀▀▀     ╱  │        Council   Octagram     (LLM Council)
   •   │    ╲                ╱    │   •    Memory    Food Chain   (local outside)
       │      ╲            ╱      │        ─────────────────────────────────────────
       └────────╲────────╱────────┘        Notice.   All spatial ratios hold.
     ·            ╲    ╱            ·
                    ╲╱                     █████ ▓▓▓▓▓ ▒▒▒▒▒ ░░░░░    OCTAGRAM SEAL
```

## Why the name (trivia)

The name comes from Rimuru Tempest's Ultimate Skill, **Beelzebuth, Lord of Gluttony**, in *That Time I Got Reincarnated as a Slime* (*Tensura*). In the story, Beelzebuth swallows external abilities into an isolated Stomach Dimension, breaks them down with Analysis, synthesizes stronger combinations without carrying over junk, and passes learned traits back to allies through Food Chain.

That turned out to be the cleanest mental model for how an AI design skill should behave: consume reference sites inside a sealed sandbox instead of cloning someone else's brand, enforce math and contrast barriers instead of guessing from screenshots, and pass proven patterns into local laptop memory for future builds.

| Rimuru Skill / Concept | Inner Skill in Beelzebuth | Engineering Role |
| --- | --- | --- |
| **Master Chef** (Shion) | `master-chef` (`ingredients`) | Skips deep CSS trivia; asks only for real facts, A/B/C headlines, and asset prompts to hit the target outcome |
| **Predation & Stomach** | `predation` (`extract`) | Devours 1 to 3 sites, images, or GitHub repos into isolated tokens so third-party logos never leak into builds |
| **Degenerate** (Synthesize & Separate) | `degenerate` (`remix`) | Splits 4 to 10+ sites equally into 6 axes (`remix-matrix.mjs`) and fuses only compatible pairs |
| **Mimicry & Turn Null** | `mimicry` (`system`) / Void Forge | Generates `styles/tokens.css` from `DESIGN.md` (`sync-tokens.mjs`) and carves 3D `.glb` assets via `sculta` |
| **Raphael: Analyze and Assess** | `raphael` (`diagnose`) | Opens diagnostics with *"Notice."* and runs `math-audit.mjs` on grids, modular type, concentric radii, and APCA contrast |
| **Uriel: Universal Barrier** | `uriel` (`audit-smart`) | Hashes files (`audit-gate.mjs`) so clean builds skip at `>= 70%` confidence while blocking hard floor violations |
| **Octagram** (Demon Lord Council) | `octagram` (`council`) | Blinds 3 parallel critic reviews as `Response A/B/C` (`council-tally.mjs`) before a Chairman verdict |
| **Food Chain & Soul Corridor** | `food-chain` (`lock` / `evolve`) | Syncs locked winners back to `DESIGN.md` and stores lessons privately at `~/.beelzebuth-memory/` |

Lighter fast models stay in **Predator** tier (`--tier fast`: 1 core world, 2 blueprints max), while larger reasoning models run **Beelzebuth** tier (`--tier high`: 4 to 10+ sites, 3 blueprints, blind Octagram judging) and full cross-page **Azathoth** scaling (`scale`).

## Why it exists

Coding agents often trip up on UI work. They fall back to generic purple gradients from a one-line prompt, grill you with CSS questions you should not have to answer, or burn tokens taking screenshots after every small edit.

When a page still feels wrong to your eye even after linters pass, agents tend to guess random pixel tweaks instead of checking the underlying proportions. Beelzebuth replaces those habits with Node scripts that check the math, hash unchanged files to skip duplicate audits, and sync CSS tokens straight out of `DESIGN.md`.

## Install

Clone into your global or project skills folder. It needs Node 18+ and zero npm packages.

```bash
# Antigravity / Gemini CLI global install
git clone https://github.com/neurelith/Beelzebuth-Lord-of-Design.git ~/.gemini/config/skills/Beelzebuth-Lord-of-Design

# Project-local install (Claude Code, Codex, Cursor, OpenCode, Antigravity)
git clone https://github.com/neurelith/Beelzebuth-Lord-of-Design.git .agents/skills/Beelzebuth-Lord-of-Design
```

Run the memory initializer once on your machine so personal notes and benchmark logs live outside the repository:

```bash
node scripts/memory-init.mjs
```

Verify the install and record your own local baseline:

```bash
node scripts/self-test.mjs
node scripts/benchmark.mjs --markdown --record
```

## Start here

Pick the command that matches what you have right now:

| Situation | Command | What happens |
| --- | --- | --- |
| You have a rough product idea and want to save tokens | `/Beelzebuth-Lord-of-Design ingredients <brief>` (`master-chef`) | Agent handles palette, type, and layout; asks only for real facts, A/B/C headline picks, and image prompts |
| You have 1 to 3 reference sites, images, or GitHub repos | `/Beelzebuth-Lord-of-Design extract <url\|repo>` (`predation`) | Captures tokens onto one canvas; reads repo source files directly instead of scraping GitHub chrome |
| You want to combine 4 to 10 reference sites | `/Beelzebuth-Lord-of-Design remix <urls>` (`degenerate`) | Extracts equal 6-axis DNA cards in batches and prunes clashes via nested compatibility layers |
| A build feels off and you cannot name the flaw | `/Beelzebuth-Lord-of-Design diagnose <path>` (`raphael`) | Reports *"Notice."* with `math-audit.mjs` checks on spacing grids, Weber-Fechner steps, concentric radii, and APCA contrast |
| You want to audit only when code meaningfully changed | `/Beelzebuth-Lord-of-Design audit-smart <path>` (`uriel`) | Hashes files against `.beelzebuth/audit-cache.json`; skips at `>= 70%` confidence, runs once below `70%` |
| You have two competing variants or a contested flagship build | `/Beelzebuth-Lord-of-Design council <target>` (`octagram`) | Runs 3 parallel critics, blinds their outputs as `Response A/B/C`, and synthesizes a Chairman verdict |

## Benchmarks

Every number below comes from running `node scripts/benchmark.mjs --markdown --record` on Node v26.1.0 against the skill's isolated fixture suite (and appends historical rows privately to `~/.beelzebuth-memory/benchmarks.md`):

| Metric | Measured Result |
| --- | --- |
| `SKILL.md` trigger size | 5351 B (~1338 tokens, budget 5,500 B) |
| Progressive disclosure context reduction | 82.5% (11257 B active vs 64410 B full dump) |
| `audit-gate.mjs` confidence check | 60% RUN (58.8 ms) -> 100% SKIP (56.6 ms) |
| `math-audit.mjs` ratio detection | 5 violations caught on defect fixture, 0 on clean (54.9 ms) |
| `remix-matrix.mjs` 7-site search | 117,649 combinations -> 3 blueprints (60.8 ms) |
| `council-tally.mjs` blind rank tally | Winner `blueprint-1` across 3 critics (102.6 ms) |
| `sync-tokens.mjs` CSS sync | `DESIGN.md` -> `styles/tokens.css` (54.6 ms) |
| `self-test.mjs` suite | 9 PASS (1334.2 ms) |

## Deterministic checks in practice

Instead of asking a vision model whether spacing or contrast looks right after every edit, Beelzebuth checks the numbers locally first.

Checking whether an unchanged project even needs another audit:

```bash
node scripts/audit-gate.mjs check ./site --json
```

```json
{
  "action": "SKIP",
  "confidence": 100,
  "threshold": 70,
  "changedFiles": [],
  "newFiles": [],
  "reasons": ["all tracked files match last clean pass"]
}
```

Checking why a page looks awkward to the eye even when basic linters pass:

```bash
node scripts/math-audit.mjs check ./site --json
```

```json
{
  "status": "FAIL",
  "notice": "Notice. 2 mathematical alignment issue(s) detected.",
  "findings": [
    {
      "theorem": "Concentric Border Radius",
      "severity": "FAIL",
      "detail": "Inner radius (14px) >= outer card radius (8px)",
      "formulaFix": "Enforce R_inner = max(0, R_outer - Padding)"
    },
    {
      "theorem": "APCA & WCAG Contrast",
      "severity": "FAIL",
      "detail": "Primary text (#b8b8b8) on bg (#ffffff) scores WCAG 1.98:1, APCA Lc 35",
      "formulaFix": "Target WCAG >= 4.5:1 and APCA Lc >= 75 for body ink"
    }
  ]
}
```

Once your `DESIGN.md` frontmatter holds the corrected values, regenerate `styles/tokens.css` directly from it so documentation and CSS never drift apart:

```bash
node scripts/sync-tokens.mjs DESIGN.md
```

## Mixing 4 to 10 references without design soup

Extracting four or more sites at once usually breaks visual coherence because competing radii, margins, and font scales fight each other. Assigning fixed roles by URL order does not work either, because the fifth site in your list might have the best typography while the second has the best palette.

Beelzebuth splits multi-site extraction into four layers using `scripts/remix-matrix.mjs`:

1. Extract every URL equally in parallel `flash` batches of 3 to 4 into compact 6-axis JSON cards (`palette`, `typography`, `layout`, `chrome`, `motion`, `signature`).
2. Transpose those cards by axis and sort strictly by score so URL order has no bias.
3. Layer compatibility from the inside out: lock `palette x typography` cores first, wrap `layout x chrome`, then attach compatible `motion` and `signature` moves. Lighter models cap at 2 narrow blueprints; larger reasoning models evaluate 3.
4. Blind the surviving blueprints through Karpathy's `council-tally.mjs` and build only the #1 winner as static `v1`.

## Private memory stays on your machine

Your personal palette preferences, locked patterns, past audit failures, and benchmark history are stored at `~/.beelzebuth-memory/` (or `$BEELZEBUTH_MEMORY_DIR`). Nothing personal is ever written inside this skill directory.

If you clone or fork this repo to share with a team, the skill carries only the folder map ([references/memory-map.md](./references/memory-map.md)) and an admission filter that keeps generic textbook trivia out of your notes.

<details>
<summary>Full command, script, and companion reference</summary>

### Subcommands

| Command | Stage | Purpose |
| --- | --- | --- |
| `<brief>` | Full flow | Runs `ingredients` first if facts or assets are missing, then builds `v1` through `scale` |
| `ingredients [brief]` (`master-chef`) | Stage 1 | Facts basket, A/B/C headline picks, and copy-paste prompts for external image tools (`code-only` and `3d-sculta` supported) |
| `extract <url\|repo\|img\|vid\|brand>` (`predation`) | Stage 1 to 2 | Single-canvas taste extraction into an isolated stomach for 1 to 3 sources |
| `remix <4-10 urls\|brands>` (`degenerate`) | Stage 1 to 2 | 4-layer nested batch extraction and model-tier beam search (`Predator` vs `Beelzebuth`) |
| `system <brief>` (`mimicry`) | Stage 2 | Generates `SPEC.md`, `DESIGN.md`, synced `styles/tokens.css`, `components/README.md`, and specimen canvas |
| `explore <brief>` | Optional | Parallel subagent direction comparison for flagship launches |
| `build <target>` | Stage 3 | Static `v1` at `375px` and `1280px` using real copy |
| `iterate` | Stage 4 | Versioned `v2`/`v3` passes changing one axis at a time (`Type -> Layout -> Color -> Motion`) |
| `lock` (`food-chain`) | Stage 5 | Promotes winning variant back into `DESIGN.md`, CSS tokens, canvas, and private memory |
| `polish [target]` | Stage 5 | Adds purposeful motion (`@skiper-ui`, `@vengeanceui`, `AnimMasterLib`) and optical craft checks |
| `diagnose <path>` (`raphael`) | Stage 4 to 5 | Opens with *"Notice."*, runs `math-audit.mjs`, and maps vague visual issues to formal design ratios |
| `audit-smart <path>` (`uriel`) | Stage 5 | Runs `audit-gate.mjs` (`< 70%` skip gate) plus Hallmark `sloplint.mjs` (`audit <path> --force` bypasses) |
| `council <target\|variants>` (`octagram`) | Stage 4 to 5 | 3 parallel critics, `Response A/B/C` blind ranking, and Chairman verdict |
| `scale <pages...>` (`azathoth`) | Stage 6 | Verifies `375px` to `1920px` and builds remaining pages from locked tokens |
| `evolve [note]` (`food-chain`) | Any | Records corrections, real audit catches, or locked wins to `~/.beelzebuth-memory/` |

### Included scripts (Node 18+)

| Script | Purpose |
| --- | --- |
| `scripts/audit-gate.mjs` | SHA-256 delta check and `< 70%` confidence score (`check` and `record`) |
| `scripts/math-audit.mjs` | Checks 4px grid alignment, Weber-Fechner steps, type leading, concentric radii, and WCAG + APCA contrast |
| `scripts/sync-tokens.mjs` | Generates `styles/tokens.css` from `DESIGN.md` YAML frontmatter |
| `scripts/remix-matrix.mjs` | Transposes 4 to 10+ site DNA cards and builds compatibility-ranked blueprints |
| `scripts/council-tally.mjs` | Anonymizes Stage 1 critiques (`Response A/B/C`) and parses `FINAL RANKING:` votes |
| `scripts/benchmark.mjs` | Measures skill context size, script timings, and detection counts (`--markdown`, `--record`) |
| `scripts/memory-init.mjs` | Creates external `~/.beelzebuth-memory/` files idempotently |
| `scripts/self-test.mjs` | Runs the 9 contract and portability checks |

### Compatible companions (optional)

Works standalone out of the box. When installed alongside this skill, Beelzebuth routes directly to `hallmark` (`sloplint.mjs`, `theme.mjs`), `ux-skill` (`ux-lint.py`, 161 brand specs), `impeccable`, `extract-taste`, `emil-design-eng`, `antialgorithm`, `mobbin` (`redesign-screen`), `wrong-nebula/sculta` (`.glb` models and studio PNGs), `karpathy/llm-council`, `google-labs-code/design.md`, `nextlevelbuilder/ui-ux-pro-max-skill`, `Owl-Listener/designer-skills` (optional deep-UX escalation), and `alexpate/awesome-design-systems` (open DS lookup).

</details>

## Verification and license

`node scripts/self-test.mjs` validates `SKILL.md` size limits (`<= 5.5 KB`), zero hardcoded personal paths across all skill files, internal markdown link resolution, and fixture contracts for `audit-gate.mjs`, `sync-tokens.mjs`, `council-tally.mjs`, `remix-matrix.mjs`, `math-audit.mjs`, and `benchmark.mjs`.

[MIT License](./LICENSE).
