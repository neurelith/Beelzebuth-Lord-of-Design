# Inner Skill: Raphael (Analyze and Assess) — Mathematical Design Theorems (`diagnose` | `raphael`)

When a build passes basic checks yet **feels wrong to the human eye** — and the user cannot name the exact technical flaw (*"looks off / crowded / flat / awkward / cheap / hard to read"*) — do **not** guess from screenshots alone. Diagnose the underlying **mathematical, optical, or perceptual theorem violation** using logic and [math-audit.mjs](../scripts/math-audit.mjs).

---

## 1. Vague Symptom -> Mathematical Root-Cause Map

| User Says ("Something Is Off…") | Hidden Math / Perceptual Law Violated | Exact Formula & Fix |
| :--- | :--- | :--- |
| **"Looks messy / flat / no hierarchy"** | **Modular Type Scale** & **Weber-Fechner Law** | Enforce $S_n = f_0 \cdot r^n$ ($r \in [1.20, 1.333]$, landing display up to $1.618$). Remove near-duplicate sizes ($< 1.15\times$ apart). |
| **"Corners look weird / pinched / clunky"** | **Concentric Border Radius Theorem** | Set $R_{\text{inner}} = \max(0,\, R_{\text{outer}} - P)$. Never reuse the same radius on parent card and padded child. |
| **"Feels cramped / floating / disconnected"** | **Gestalt Proximity** + **$4/8\text{px}$ Grid** + **Weber-Fechner** | Enforce $G_{\text{outer}} \ge 1.5\text{–}2.0 \times P_{\text{inner}}$. Keep spacing geometric ($4, 8, 12, 16, 24, 32, 48, 64\text{px}$), not linear $+2\text{px}$ steps. |
| **"Text feels hard to read / washed out"** | **APCA Perceptual Contrast ($L_c$)** + **Measure** | Hit $L_c \ge 75$ body ($90+$ ideal), $L_c \ge 60$ subtext, $L_c \ge 45$ headings. Cap prose measure at $45\text{–}75\text{ch}$. |
| **"Headlines look scattered / badges illegible"** | **Inverse Size–Tracking & Leading Curve** | Larger size -> tighter tracking ($-0.02\text{ to }-0.035\text{em}$) and tighter leading ($1.05\text{–}1.20$). Smaller size -> looser tracking ($+0.02\text{em}$) and leading ($1.45\text{–}1.60$). |
| **"Feels lopsided / off-center / cheap"** | **Golden Ratio ($\phi$)** + **Visual Torque** + **$60/30/10$** | Split asymmetric panels near $\phi \approx 1.618$ ($61.8\% / 38.2\%$). Keep accent footprint $\le 10\%$. Nudge icons optically. |
| **"Overwhelming / annoying to use"** | **Hick-Hyman Law** & **Fitts's Law** | Cap primary choices/actions per block ($T = b\log_2(n+1)$). Make primary targets larger and closer ($T = a + b\log_2(2D/W)$). |

---

## 2. The 8 Mathematical & Optical Design Laws (Strong Reference Copy)

### Law 1 — Typographic Modular Scale
$$S_n = f_{\text{base}} \times r^n$$
- **$f_{\text{base}}$:** $16\text{px}$ ($1\text{rem}$) body anchor.
- **Scale Ratio $r$:**
  - `1.200` (Minor Third): Dense `Operate` dashboards and data apps.
  - `1.250` (Major Third): Balanced SaaS apps & web tools.
  - `1.333` (Perfect Fourth): Editorial, blogs, marketing pages.
  - `1.618` (Golden Ratio $\phi$): High-impact hero/poster display contrast.
- **Inverse Leading & Tracking Rule:**
  - Display ($\ge 36\text{px}$): `line-height` $1.05\text{–}1.20$, `letter-spacing` $-0.02\text{em}$ to $-0.035\text{em}$ (never tighter than $-0.04\text{em}$).
  - Body ($15\text{–}18\text{px}$): `line-height` $1.45\text{–}1.60$, `letter-spacing` $0\text{ to }-0.01\text{em}$, `max-width` $60\text{–}75\text{ch}$.
  - Micro / Labels ($\le 12\text{px}$): `line-height` $1.30\text{–}1.45$, `letter-spacing` $+0.01\text{ to }+0.03\text{em}$.

### Law 2 — Concentric Border Radius Theorem
$$R_{\text{outer}} = R_{\text{inner}} + P \quad \Longleftrightarrow \quad R_{\text{inner}} = \max(0,\, R_{\text{outer}} - P)$$
- Every padded nested element (button, image, input, inner tile) inside a rounded container MUST subtract the container's padding $P$.
- Example: `16px` card + `10px` padding -> `6px` inner radius (`16 - 10 = 6`). Equal outer/inner radii produce visible corner pinching.

### Law 3 — Gestalt Proximity & Baseline Rhythm
$$G_{\text{outer}} \ge 1.5\text{–}2.0 \times P_{\text{inner}} \qquad S_k = k \times 4\text{px}$$
- Gap *between* distinct groups (form fields, cards, sections) must always exceed internal padding inside each group (`section_gap >= 2 * group_gap >= 4 * control_gap`).
- Lock margins, paddings, and text line-heights to discrete `4px` / `8px` multiples (`4, 8, 12, 16, 24, 32, 48, 64, 96px`) so multi-column baselines align cleanly without subpixel jitter.

### Law 4 — Weber-Fechner Perceptual Step Law
$$\frac{\Delta I}{I} = k \quad \text{(Just Noticeable Difference)}$$
- Human perception is **logarithmic**: adding `2px` to an `8px` gap (`+25%`) reads clearly, whereas adding `2px` to a `64px` gap (`+3%`) is invisible noise.
- Every token scale (spacing, type size, elevation blur, opacity) must progress geometrically ($\ge 1.25\times$ between adjacent tiers), never by tiny fixed pixel additions.

### Law 5 — APCA Perceptual Contrast ($L_c$) & 60–30–10 Footprint
- Traditional WCAG 2.x ignores polarity (light-on-dark halation) and font weight. Target **APCA Lightness Contrast ($L_c$)** + WCAG AA (`>= 4.5:1`):
  - **$L_c \ge 90$:** Optimal long-form body text.
  - **$L_c \ge 75$:** Minimum regular body & input placeholder text.
  - **$L_c \ge 60$:** Secondary metadata & medium-weight copy.
  - **$L_c \ge 45$:** Large headlines ($\ge 24\text{px}$ bold) & core UI controls.
  - **$L_c \ge 30$:** Non-text borders, dividers, disabled text floor.
- **60–30–10 Visual Budget:** `60%` calm canvas ground, `30%` structural surfaces/ink/dividers, `<= 10%` accent color (so primary actions dominate automatically).

### Law 6 — Golden Ratio ($\phi$) & Visual Torque Balance
$$\phi = \frac{a + b}{a} \approx 1.618 \quad (61.8\% \text{ / } 38.2\%)$$
- Asymmetric hero/feature splits feel naturally balanced around `62% / 38%` (`~1.618fr / 1fr` or `5fr / 3fr` or `8fr / 5fr` Fibonacci tracks) rather than awkward `55% / 45%` near-ties.
- **Visual Weight Balance ($\sum m_i d_i \approx 0$):** Dark, high-saturation, or dense text blocks carry more visual mass than open whitespace; place smaller dark/saturated focal anchors slightly closer to the fulcrum or balance wide airy zones against compact high-contrast elements.

### Law 7 — Optical vs. Geometric Alignment
- A circle fills only $\pi / 4 \approx 78.5\%$ of its bounding square; a triangle fills $50\%$.
- **Icon Optical Mass:** Scale circular/triangular icons $\sim 6\text{–}12\%$ larger (or pad square icons $-1\text{–}2\text{px}$) so mixed icon rows share equal visual weight.
- **Triangle / Play-Icon Centroid Nudge:** Shift right-pointing play triangles $+1\text{–}2\text{px}$ right inside circular buttons (`2/3` centroid rule) so they look centered to human vision.
- **Optical Text Edge:** Left-aligning large display headlines (`>= 48px`) often looks indented by `1–3px` vs small body text beneath due to sidebearings — apply `-0.04em` or `-2px` optical left offset when flush edges matter.

### Law 8 — Fitts's Law & Hick-Hyman Decision Budget
$$T_{\text{motor}} = a + b \log_2\!\left(\frac{2D}{W}\right) \qquad T_{\text{choice}} = b \log_2(n + 1)$$
- **Fitts:** Keep primary actions large ($W \ge 44\text{px}$ height, generous click area) and close to the eye/thumb resting zone; pin sticky mobile CTAs near the bottom thumb arc.
- **Hick:** Every extra ungrouped button, badge, or nav item slows decision time logarithmically — cap primary hero actions at `1` primary + `1` secondary, and nav links at `<= 5–6`.

---

## 3. Logic-First Diagnostic Protocol (`diagnose` | `raphael`)

When the user says *"it doesn't feel right"* (or similar vague dissatisfaction):
1. **Run Mechanical Math Audit First (0 Vision Tokens):**
   ```bash
   node <skill-dir>/scripts/math-audit.mjs check <target-dir> --json
   ```
2. **Map Any Remaining Visual Discomfort** via Section 1's table (`Symptom -> Law -> Formula`).
3. **Fix Root Ratios in `DESIGN.md` + Run `sync-tokens.mjs`** rather than guessing random pixel tweaks in CSS.
4. **Report in Raphael Format:** Lead with `Notice. <Theorem violated>. <Exact formula fix>.` and attach a single `| Before | After | Why |` patch table.
