---
name: Beelzebuth-Lord-of-Design
description: >-
  Portable, token-efficient UI/UX orchestrator: Chef Ingredient handoff, 7-part
  specs, nested multi-site remix, script-backed token sync & <70% audits, LLM
  Council judge, open design, sculta 3D, and external memory. Use when building,
  auditing, polishing, or scaling web UI, or via /Beelzebuth-Lord-of-Design.
---

# Beelzebuth, Lord of Design

## Token-Efficiency Protocol
1. **1 Ref/Turn:** Load at most **ONE** `./references/*.md` per stage.
2. **Ingredients, Not Grilling:** Missing facts/visuals -> [ingredient-handoff.md](./references/ingredient-handoff.md) (A/B/C + prompts).
3. **Web-First & Open DS:** Target Mobile (`375px`/`390px`) + Desktop Web (`1280px`/`1920px`); other platforms only if asked. Adopt open/official DS in need.
4. **Math & Scripts Before Vision:** When UI feels off or pre-QA, run [math-audit.mjs](./scripts/math-audit.mjs) (ratios), [audit-gate.mjs](./scripts/audit-gate.mjs) (`<70%`), and `sloplint.mjs` before screenshots (max 2 rounds). Sync via [sync-tokens.mjs](./scripts/sync-tokens.mjs).
5. **External Memory GPS:** Use `~/.beelzebuth-memory/` via [memory-map.md](./references/memory-map.md) (zero private data in skill). Check `antialgorithm` (`moves.py`); `/compact` after `lock`.

## Subcommand Router
- `<brief>` — Full pipeline (runs `ingredients` first if facts/assets missing).
- `ingredients [brief]` — Chef handoff: facts basket + A/B/C headlines + asset prompts.
- `extract <url|repo|img|vid|brand>` — Stage 1–2 -> 1 canvas (`1–3` sites; `4+` use `remix`). Read `github.com/...` code directly, never GitHub UI.
- `remix <4-10 urls|brands>` — 4-layer nested extraction + model-tier beam search + Council winner: [nested-remix.md](./references/nested-remix.md).
- `system <brief>` — Scaffold `SPEC.md`, `DESIGN.md` (<150L), run `sync-tokens.mjs`, `components/README.md`, 1 canvas.
- `explore <brief>` — Optional flagship (2–3x tokens): parallel subagent compare.
- `build <target>` — Static `v1` from DS/Spec + real copy (`375px` & `1280px`, zero motion).
- `iterate` — Versioned `v2`/`v3` (never overwrite), 1 change/pass (`Type->Layout->Color->Motion`), `"Keep everything else untouched"`.
- `lock` — Promote winner, update `DESIGN.md`, run `sync-tokens.mjs`, sync canvas & external memory.
- `polish [target]` — Motion (`@skiper-ui`, `@vengeanceui`, `AnimMasterLib`, `emil-design-eng`), optical polish, `audit-smart`.
- `scale <pages...>` — Verify `375px`–`1920px` + remaining pages from locked DS, then archive.
- `diagnose <path>` — When output feels off vaguely (not screenshots alone): `math-audit.mjs` + ratios ([design-math-theorems.md](./references/design-math-theorems.md)).
- `audit-smart <path>` — `audit-gate.mjs check`: skips `>=70%`, **1 pass** if `<70%` (`record` after; `audit --force` overrides).
- `council <target|variants>` — 3-stage blind peer judge + Chairman ([council-judge.md](./references/council-judge.md)).
- `evolve [note]` — Save correction/QA catch/win to `~/.beelzebuth-memory/` ([memory-map.md](./references/memory-map.md)).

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
4. **Iterate:** Versioned `v2`/`v3`, 1 pass/type, 2-miss / math-audit reset.
5. **Lock & Verify:** `lock` + `sync-tokens.mjs` + `polish` + `diagnose`/`audit-smart` + `evolve` ([verification-and-polish.md](./references/verification-and-polish.md)).
6. **Scale:** `375px`–`1920px` + remaining pages from locked DS.
