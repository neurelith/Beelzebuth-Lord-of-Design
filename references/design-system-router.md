# Design System Router (Web-First, Open Design & Token-Tiered)

**Default Scope:** Target **Mobile Web (`375px`/`390px`) + Desktop Web (`1280px`/`1920px`)** only. Load native mobile/desktop stack guides only when explicitly asked. Pick the cheapest fitting foundation before scraping URLs or spawning parallel exploration.

---

## 1. Quick-Pick Task Router

| Surface / Need | Cost | Route |
| :--- | :--- | :--- |
| **App / Dashboard / Settings** (`Operate`) | `Low` | Official/Open DS or `shadcn/ui` + `ux-skill/data/brands/*.json` + `ui-design-brain/components.md` |
| **Marketing / Portfolio / Landing** (`Persuade`/`Experience`) | `Low-Med` | `ingredients` + `hallmark` `theme.mjs` (or `extract-taste`) + `@vengeanceui`/`@skiper-ui` showpiece |
| **AI Product UI** | `Low` | `ui-design-brain/components.md` + thinking/streaming/approval/undo states |
| **Redesign Existing App / Screen** | `Low-Med` | `mobbin` `redesign-screen` + `impeccable` + `sloplint.mjs --before` -> `--kept` |
| **3D Models / WebGL Hero / CAD** | `Low` | `wrong-nebula/sculta` (`npx -y sculta-3d` -> `.glb` / studio `.png` / `.svg`) + `AnimMasterLib` / Three.js |
| **Generic UI Rescue** | `Low` | `audit-gate.mjs` + `sloplint.mjs` + `impeccable` (`audit`, `polish`) |
| **URL / Repo / Image / Video Taste** | `Med` | `extract-taste` (`measure.mjs` + `canvas/`) or direct source read for GitHub repos |
| **Multi-Screen Flow Study** | `Med` | `mobbin` MCP (read its `best-practices` + `search` skills first) |
| **Flagship Multi-Direction Explore** | `High` | `explore`: 2–3 parallel `invoke_subagent` builds (flagship launches only) |
| **Deep UX / IA Escalation** *(Optional)* | `Med` | `Owl-Listener/designer-skills` ONLY if standard builds miss flow clarity |

---

## 2. Collision & Disambiguation Rules (Zero Hesitation)

| When Both Apply | Winner & Rule |
| :--- | :--- |
| **`hallmark` vs. `ux-skill` brand JSON** | `ux-skill/data/brands/*.json` wins when user names a real product aesthetic; `hallmark` `theme.mjs deal` wins for original editorial/portfolio/expressive builds. |
| **`redesign-screen` vs. `impeccable`** | `redesign-screen` wins for screen structure/flow reference patterns via Mobbin; `impeccable` wins for targeted code/typography/polish/hardening passes. |
| **Official/Open DS vs. `extract-taste`** | Official/Open DS wins for `Operate` apps, dashboards, complex forms/tables, and regulated UI; `extract-taste` wins for `Persuade`/`Experience` marketing & portfolios. |
| **`code-only` vs. `3d-sculta`** | `3d-sculta` wins when the hero or product needs a real `.glb` object, CAD silhouette, or studio lighting PNG; `code-only` wins for light shader/particle/type posters. |
| **Standard flow vs. `designer-skills` (Deep UX)** | Keep standard 6-stage flow by default; escalate to `Owl-Listener/designer-skills` only when forms, IA, or user drop-off remain unclear. |

> **Cross-Brain Remix & Model-Tier Scaling:** Combine orthogonal Designer Brain pillars by task (`Core DS` × `Hallmark Layout` × `antialgorithm` × `emil-design-eng` × `@skiper-ui`/`@vengeanceui` × `sculta`), and adapt beam breadth to the active model's reasoning tier (`high` vs `fast`) via [nested-remix.md](./nested-remix.md).

---

## 3. Official & Open Design Systems ("Use Open Design in Need")

Install and use an **open / official** package whenever the brief needs reliable accessibility, dense tables, or multi-brand structure — never hand-recreate its CSS or mix two systems. For additional open DS options, see [designer-brain-sources.md](./designer-brain-sources.md) (`alexpate/awesome-design-systems`).

| Brief Matches | Foundation | Install |
| :--- | :--- | :--- |
| Microsoft / Enterprise SaaS | Fluent UI v9 | `npm install @fluentui/react-components` |
| Google / Material UI | Material Web (M3) | `npm install @material/web` |
| IBM-style B2B Analytics | IBM Carbon | `npm install @carbon/react @carbon/styles` |
| Shopify Merchant Admin | Polaris | `<script src="https://cdn.shopify.com/shopifycloud/polaris.js"></script>` |
| Atlassian / Jira-like Workspace | Atlaskit | `yarn add @atlaskit/css-reset @atlaskit/tokens @atlaskit/button @atlaskit/card` |
| GitHub Devtool / Marketing | Primer | `npm install --save @primer/css` / `@primer/react-brand` |
| UK / US Public Sector | GOV.UK / USWDS | `npm install govuk-frontend` / `npm install uswds` |
| Accessible React + Theme | Radix Themes | `npm install @radix-ui/themes` |
| Owned SaaS React UI | shadcn/ui | `npx shadcn@latest init` + `add button card badge separator input` |
| Custom Portfolio / Marketing / App | Tailwind v4 + `tokens.css` | Default via `sync-tokens.mjs` when no official DS applies |

---

## 4. Portable Local Companions & UI Libraries

*(Resolve via `<skills-dir>` / `<plugins-dir>` when installed; fall back cleanly to built-in rules if absent.)*

- **Brand Specs (`ux-skill`):** `<skills-dir>/ux-skill/data/brands/<brand>.json` + `palettes.json`, `type-pairs.json`, `landing-patterns.json`.
- **Hallmark Themes (`hallmark`):** `node <skills-dir>/hallmark/scripts/theme.mjs deal --genre <genre> --prompt "<brief>"` and `theme.mjs draw`.
- **Component Blueprints (`ui-design-brain`):** `<skills-dir>/ui-design-brain/components.md`.
- **Icons:** One family per project (`@phosphor-icons/react`, `hugeicons-react`, `@radix-ui/react-icons`, `@tabler/icons-react`; `lucide-react` only if already in `package.json`).
- **Mandated Animated Libraries (`preferred-ui-components` / `animated-ui-components`):**
  - `@skiper-ui` (`npx shadcn add @skiper-ui/skiper40`; registry `https://skiper-ui.com/r/{name}.json`) — micro-interactions & links.
  - `@vengeanceui` (`npx shadcn@latest add @vengeanceui/<name>`; registry `https://raw.githubusercontent.com/Ashutoshx7/VengeanceUI/main/public/r/{name}.json`) — bento grids, docks, navs, glow/cursor cards, ambient shader backgrounds, loaders.
  - `AnimMasterLib` (`animmasterlib.dev`) — Lenis/GSAP ScrollTrigger, magnetic pointers, curtain transitions, WebGL shaders, split-text.
- **Anti-Default Creative Engine (`antialgorithm`):** `python <skills-dir>/antialgorithm/scripts/{seed,moves}.py`.
- **Specialized Style Modes & Connectors:** `apple-design-skill`, `minimalist-skill`, `brutalist-skill`, `brandkit`; `mobbin`, `canva`, `chrome-devtools-plugin`, Paper/Figma MCP (or local `extract-taste/canvas/` & `design-system.html`).
