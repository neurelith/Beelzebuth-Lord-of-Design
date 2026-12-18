# Designer Brain & Open Design Registry

Check **installed local skills first** (`<skills-dir>`, `<agents-skills-dir>`, `<plugins-dir>`). If a companion is not installed on the current machine, fetch **at most 1 specific raw file** (`raw.githubusercontent.com/...`) on demand — never clone whole repos or scrape `github.com` HTML.

---

## 1. Open Design Systems Policy ("Use Open Design in Need")

Whenever a project needs battle-tested accessibility, dense tables, multi-brand theming, or regulated/enterprise primitives, **adopt an open design system** instead of rebuilding core UI primitives from scratch.

1. Check [design-system-router.md](./design-system-router.md) first (Fluent, Material 3, Carbon, Polaris, Atlaskit, Primer, GOV.UK, USWDS, Radix Themes, shadcn/ui).
2. If none match, query `https://raw.githubusercontent.com/alexpate/awesome-design-systems/master/README.md` with targeted search/filtering (never dump the whole file) to pick one fitting open system.
3. Enforce **one system per project** — never mix competing component libraries.

---

## 2. Wired Designer Brain Sources (9 Frameworks & Repos)

| Source | Scope | Portable Path / Endpoint | When to Load (On-Demand Only) |
| :--- | :--- | :--- | :--- |
| **`redesign-screen`** | Local (Optional) | `<plugins-dir>/mobbin/skills/redesign-screen/SKILL.md` | Redesigning an existing screen/section using Mobbin app patterns while preserving your DS. |
| **`impeccable`** | Local (Optional) | `<skills-dir>/impeccable/SKILL.md` + `reference/{critique,audit,polish,bolder,quieter,distill,harden,onboard,animate,colorize,typeset,layout,delight,clarify}.md` | Targeted single-pass evaluation, polish, copy clarity, hardening, or bland-UI rescue. |
| **`emilkowalski/skills`** | Web Default + Native On-Request | Local: `<agents-skills-dir>/emil-design-eng/SKILL.md`<br>Repo (`main`): `https://github.com/emilkowalski/skills.git` | **Web:** `ui-cheatsheet.md`, `performance-cheatsheet.md`, `{animate,fix-layout-shift,interrupt-ui,review-animations,remove-animations}/SKILL.md`. **On-Request Only (Non-Web):** `mobile-native`, `write-swift`, `animate-expo`, `gestures`. |
| **`ui-ux-pro-max-skill`** | Non-Web / Cross-Stack On-Request | Repo (`main`): `https://github.com/nextlevelbuilder/ui-ux-pro-max-skill.git` (`stack/`, `src/`, `docs/`) | **Only when asked** for non-web or multi-platform stacks (Flutter, SwiftUI, Vue, Svelte, React Native). |
| **`Owl-Listener/designer-skills`** | Optional Escalation Only | Repo (`main`): `https://github.com/Owl-Listener/designer-skills.git`<br>Index: `https://raw.githubusercontent.com/Owl-Listener/designer-skills/main/INDEX.md` | **Optional escalation** only when standard builds miss deep IA, form UX, data-viz, onboarding, or state-machine clarity (111 skills). |
| **`google-labs-code/design.md`** | Core (`DESIGN.md` Spec) | Repo (`main`): `https://github.com/google-labs-code/design.md.git` | Canonical `DESIGN.md` format (YAML frontmatter + rationale prose) synced via [sync-tokens.mjs](../scripts/sync-tokens.mjs) and linted with `npx @google/design.md lint DESIGN.md`. |
| **`alexpate/awesome-design-systems`** | Open DS Lookup | Repo (`master`): `https://github.com/alexpate/awesome-design-systems.git`<br>Raw: `https://raw.githubusercontent.com/alexpate/awesome-design-systems/master/README.md` | Lookup directory for real open-source design systems by stack or organization. |
| **`wrong-nebula/sculta`** | 3D Model Generation | Repo (`main`): `https://github.com/wrong-nebula/sculta.git`<br>Raw: `.../main/SKILL.md` · `llms.txt`<br>CLI: `npx -y sculta-3d eval --strict --out <name>.glb --render <name>.png --draw <name>.svg` | Generating watertight `.glb` (PBR + LSCM UVs for Three.js / R3F / `<model-viewer>`), studio `.png` renders, or `.svg` blueprints via `Sculta-Pipe` + `sculta lint`. |
| **`karpathy/llm-council`** | Judge / Critic Architecture | Repo (`master`): `https://github.com/karpathy/llm-council.git` (`backend/council.py`)<br>Playbook: [council-judge.md](./council-judge.md) · Script: [council-tally.mjs](../scripts/council-tally.mjs) | 3-stage independent critique -> anonymized peer ranking (`Response A/B/C`) -> Chairman synthesis for flagship builds, `explore` variants, or deadlocked critiques. |

---

## 3. Token-Safe Fetch Protocol
1. **Default Web-Only Discipline:** Skip native iOS/Android/Flutter docs unless the user explicitly asks for those platforms.
2. **Escalate Selectively:** Load `Owl-Listener/designer-skills` only when standard web execution isn't solving a complex UX/IA bottleneck.
3. **Never inspect lockfiles, `dist/`, `screenshots/`, or `node_modules/`** in any remote repo.
