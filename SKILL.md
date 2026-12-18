---
name: Beelzebuth-Lord-of-Design
description: >-
  Portable, token-efficient UI/UX orchestrator (named after Tensura's
  Beelzebuth) combining Master Chef ingredient handoff, Predation taste
  extraction, Degenerate nested multi-site remix, Raphael math appraisal, Uriel
  <70% audit gate, Octagram LLM Council judge, sculta 3D, and external Food
  Chain memory. Use when building, auditing, polishing, or scaling web UI, or
  via /Beelzebuth-Lord-of-Design.
---

# Beelzebuth, Lord of Design

## Token-Efficiency Protocol
1. **1 Ref/Turn:** Load at most **ONE** `./references/*.md` per stage.
2. **Master Chef, Not Grilling:** Missing facts/visuals -> [ingredient-handoff.md](./references/ingredient-handoff.md) (A/B/C + prompts).
3. **Web-First & Open DS:** Target Mobile (`375px`/`390px`) + Desktop Web (`1280px`/`1920px`); other platforms only if asked. Adopt open/official DS in need.
4. **Raphael & Uriel Before Vision:** When UI feels off or pre-QA, run [math-audit.mjs](./scripts/math-audit.mjs), [audit-gate.mjs](./scripts/audit-gate.mjs) (`<70%`), and `sloplint.mjs` before screenshots (max 2 rounds). Sync via [sync-tokens.mjs](./scripts/sync-tokens.mjs).
5. **Food Chain GPS:** Use `~/.beelzebuth-memory/` via [memory-map.md](./references/memory-map.md) (zero private data in skill). Check `antialgorithm` (`moves.py`); `/compact` after `lock`.

## Subcommand Router (English & Rimuru Aliases)
- `<brief>` — Full pipeline (runs `master-chef` first if facts/assets missing).
- `ingredients | master-chef [brief]` — Facts basket + A/B/C headlines + asset prompts.
- `extract | predation <url|repo|img|vid|brand>` — 1–3 sites -> isolated stomach canvas; read `github.com/...` code directly.
- `remix | degenerate <4-10 urls>` — 4-layer nested beam (`Predator` fast / `Beelzebuth` high): [nested-remix.md](./references/nested-remix.md).
- `system | mimicry <brief>` — `SPEC.md`, `DESIGN.md` (<150L), `sync-tokens.mjs`, `components/README.md`, 1 canvas.
- `explore <brief>` — Optional flagship (2–3x tokens): parallel subagent compare.
- `build <target>` — Static `v1` from DS/Spec + real copy (`375px` & `1280px`, zero motion).
- `iterate` — Versioned `v2`/`v3`, 1 change/pass (`Type->Layout->Color->Motion`), `"Keep everything else untouched"`.
- `lock | food-chain` — Promote winner, update `DESIGN.md`, run `sync-tokens.mjs`, sync canvas & memory.
- `polish [target]` — Motion (`@skiper-ui`, `@vengeanceui`, `AnimMasterLib`, `emil-design-eng`), optical polish, `uriel`.
- `scale | azathoth <pages...>` — Verify `375px`–`1920px` + remaining pages from locked DS.
- `diagnose | raphael <path>` — When UI feels off: `math-audit.mjs` + ratios; open reply with `Notice.` ([design-math-theorems.md](./references/design-math-theorems.md)).
- `audit-smart | uriel <path>` — `audit-gate.mjs check`: skips `>=70%`, **1 pass** if `<70%` (`audit --force` overrides).
- `council | octagram <target>` — 3-stage blind peer judge + Chairman ([council-judge.md](./references/council-judge.md)).
- `evolve | food-chain [note]` — Save correction/QA catch/win to `~/.beelzebuth-memory/` ([memory-map.md](./references/memory-map.md)).

## Step 0: Design Read, Surface Mode & Craft Floor
1. **Observe:** Check root for `DESIGN.md`, `SPEC.md`, `styles/tokens.css`, `taste/`, `package.json`, `components.json`.
2. **Design Read & Mode:** Declare `Reading this as: <kind> for <audience>, mode <Persuade|Operate|Read|Experience>, vibe <vibe>, leaning toward <system>.` Set `DESIGN_VARIANCE`, `MOTION_INTENSITY`, `VISUAL_DENSITY` (`1–10`).
3. **Precedence:**
   1. User brief + standing rules (`preferred-ui-components`, `antialgorithm` if installed).
   2. Official / Open DS ([design-system-router.md](./references/design-system-router.md), [designer-brain-sources.md](./references/designer-brain-sources.md)) or project `DESIGN.md` + `tokens.css` (1 system/project).
   3. Surface Mode fit (`Persuade`/`Experience` = showcase motion; `Operate`/`Read` = speed, zero delay on frequent keyboard actions).
   4. **Floor vs. Waivable Reflex:** Hard floor: token colors/fonts, WCAG AA + APCA ($L_c\ge 75$ body), 8 states + empty/loading/error, `>=44px` targets, GPU `transform`/`opacity`, no `transition: all`, `prefers-reduced-motion`, no nested cards, `min-h-[100dvh]`, `overflow-x: clip`, `tabular-nums`, `scrollbar-gutter: stable`, concentric radii ($R_{\text{in}}=R_{\text{out}}-P$), zero AI filler/invented proof. Waive bold art direction with 1-line rationale.

## The 6-Stage Pipeline
1. **Direction:** [ingredient-handoff.md](./references/ingredient-handoff.md) -> [design-system-router.md](./references/design-system-router.md) -> [designer-brain-sources.md](./references/designer-brain-sources.md) (or `4+` sites via [nested-remix.md](./references/nested-remix.md)).
2. **Spec & Canvas:** [workflow-playbooks.md](./references/workflow-playbooks.md) + [templates.md](./references/templates.md) + [sync-tokens.mjs](./scripts/sync-tokens.mjs).
3. **Build `v1`:** Static `375px` & `1280px` from DS + real copy.
4. **Iterate:** Versioned `v2`/`v3`, 1 pass/type, 2-miss / `raphael` reset.
5. **Lock & Verify:** `lock` + `sync-tokens.mjs` + `polish` + `raphael`/`uriel` + `food-chain` ([verification-and-polish.md](./references/verification-and-polish.md)).
6. **Scale:** `375px`–`1920px` + remaining pages from locked DS.
