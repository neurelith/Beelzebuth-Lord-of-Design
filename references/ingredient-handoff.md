# Inner Skill: Master Chef — Ingredient Handoff (`ingredients` | `master-chef`)

**Rule:** *Buy ingredients to cook the meal — don't grow the plants or build the utensils.*
Never burn turns grilling the user on CSS architecture, easing curves, color theory, or font scales. The agent's **Designer Brain** handles every technical design choice. Ask ONLY for real facts and external ingredients that save tokens or cannot be invented.

---

## When to Run This Handoff
- Triggered directly via `/Beelzebuth-Lord-of-Design ingredients [brief]` (or `master-chef`).
- Auto-triggered before Stage 2–3 whenever a brief lacks factual copy/pricing or needs custom product/brand imagery while saving agent tokens (or when Higgsfield/image-gen MCP is absent or skipped).

---

## Division of Labor (Anti-Grill-Me Rule)

| User Supplies ("Ingredients") | Agent Owns ("Designer Brain") |
| :--- | :--- |
| • Brand name & real product facts (prices, tiers, specs)<br>• Pick A/B/C from agent-drafted ~5-word headlines<br>• 2–3 plain A/B page-feel choices (each with a `(default)`)<br>• Reference URL / Mobbin / Motion Sites screenshot (optional)<br>• Master Original + Reference Variations generated externally | • Surface Mode, Dials & 7-Part Design Spec<br>• Exact palette hex/OKLCH (`<=3` colors, `<10%` accent) & 2 fonts<br>• Layout & motion (`split`, `poster`, `bento`, `scrub`, `stagger`)<br>• Component architecture, states, responsive breakpoints<br>• Art-directed passes, linters & bounded QA |

**Never ask:** *"What spacing scale do you want?"*, *"Which font pairing?"*, *"What cubic-bezier curve?"*, or open-ended multi-paragraph questionnaires.

---

## Output Format: The Ingredient Shopping List

Emit **only** the missing parts below so the user can copy-paste prompts immediately and reply fast:

### Part A — Quick Facts Basket (Skip Any Item to Accept `(default)`)
1. **Brand & Real Facts:** `<Brand name>` + 3–5 concrete facts (tiers, prices, specs, flavors — never vague adjectives).
2. **Poster Headline (~5 words, zero commas):** Reply `A`, `B`, `C`, or your own line:
   - **A)** `<Option 1 — direct outcome>`
   - **B)** `<Option 2 — sharper contrast>` *(default)*
   - **C)** `<Option 3 — bold statement>`
3. **Quick Feel Picks (multi-section pages only — max 3 plain A/B toggles):**
   - `1.` Alternating light/dark bands or uniform light/dark? *(default: uniform)*
   - `2.` Single locked accent or accent shifts per selected product/tier? *(default: single locked)*
   - `3.` Interactive action (`<Add to Cart / Book / Sign up>`): slide-out drawer or modal/form? *(default: inline / drawer)*

### Part B — Asset Shopping Cards (Only When Visuals Are Needed)

> **Master Consistency Law:** Never generate each shot from text alone (subjects morph). Generate **1 Master Original** first, then attach that Master Original as the reference for every follow-up shot. **Never edit-on-edit.**

Check tool availability first: if `higgsfield-*` or `image-generator` is requested, generate directly; otherwise (and in token-saver mode) hand the user exact shopping cards:

- **1. Master Original** *(Generate once)*
  - **Where:** Nano Banana 3 / Higgsfield / GPT Image
  - **Spec:** 1 centered hero subject, studio lighting, **transparent PNG** (or clean studio background)
  - **Prompt:** ``<Product/Subject>, <exact material/label details>, centered, clean studio lighting, isolated on a transparent background.``
- **2. Cutout Sheet** *(Only if hero uses floating parallax layers)*
  - **Where:** Upload **Master Original** into Nano Banana 3 / Higgsfield
  - **Spec:** Single **transparent PNG** with separated items so the page can slice and animate depth layers cleanly
  - **Prompt:** ``Same cutout sheet layout and lighting, transparent background, replace with <Brand/Product> and <3 surrounding elements>.``
- **3. Scene / Angle Variations** *(Upload Master Original each time — describe ONLY what changes around it)*
  - **Environment:** ``Same product from reference, placed on <exact surface/setting>, natural lighting.``
  - **Action / Scale:** ``Same product from reference, <hand pouring / flat lay / open box>.``
  - **Mood Variant:** ``Same exact angle and framing as reference, <nighttime candlelight / warm dusk / cool daylight>.``
- **4. Layout Reference (Optional)**
  - **Where:** Mobbin / Motion Sites / live URL
  - **Need:** Paste 1 screenshot or URL if matching a specific section rhythm (otherwise agent picks from local 161 brand specs + 50 themes).

**Zero-Asset Escape Hatch:** End every handoff with:
> *Reply with your picks + assets/paths when ready — or reply **`code-only`** (pure-code 3D/particles, SVG art, or typography-only poster) or **`3d-sculta`** (to generate watertight `.glb` 3D models + studio `.png`/`.svg` blueprints locally via `npx -y sculta-3d` from `wrong-nebula/sculta`).*
