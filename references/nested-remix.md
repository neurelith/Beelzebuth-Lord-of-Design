# Inner Skill: Degenerate (Synthesize & Separate) — Nested Remix (`remix` | `degenerate`)

Extract **4–10+ websites equally** with zero order bias, permute only high-compatibility combinations across the Designer Brain, and scale reasoning depth to the active model tier.

---

## 1. The 4-Layer Nested Beam-Search Architecture

```text
4–10+ Sites (Equal, No Order Bias)
  -> [Layer 1] Parallel `flash` batches (3–4/wave) -> <=25-line 6-axis DNA cards
  -> [Layer 2] Transpose into 6 Axis Pools -> keep Top 2/axis (`remix-matrix.mjs`)
  -> [Layer 3] Nested Layering: (Palette x Type) -> (Layout x Chrome) -> (Motion + Signature) -> 2–3 Blueprints
  -> [Layer 4] Blind Karpathy Council (`council-tally.mjs`) -> build ONLY #1 Winner as static v1
```

### Step-by-Step Execution
1. **Layer 1 — Equal Parallel Batches:** Split URLs into waves of 3–4 lightweight `invoke_subagent` (`Model: "flash"`) workers. Never dump full HTML or screenshots into the main thread; every worker returns **1 compact 6-axis JSON card** (`palette`, `typography`, `layout`, `chrome`, `motion`, `signature`), each with `value`, `vibe`, and `score` (`1–10`) against the user brief.
2. **Layer 2–3 — Transpose & Nested Beam Search (`remix-matrix.mjs`):**
   ```bash
   node <skill-dir>/scripts/remix-matrix.mjs combine dna-cards.json --tier high
   ```
   See [remix-matrix.mjs](../scripts/remix-matrix.mjs). Sorting strictly by score removes input-order bias; nesting locks `Palette x Type` first so conflicting vibes never produce Franken-design soup.
3. **Layer 4 — Blind Council -> Build #1 Winner:** Pipe `councilInput` into [council-tally.mjs](../scripts/council-tally.mjs) via [council-judge.md](./council-judge.md), normalize winning tokens into `DESIGN.md`, run `sync-tokens.mjs DESIGN.md`, and build **ONLY the #1 Blueprint** as static `v1` (paying 1-site code cost for 7–10-site breadth).

---

## 2. Cross-Brain Combinatorial Remixing

Regardless of site count, compose **orthogonal Designer Brain axes** tailored to the task while enforcing **One Palette, One Font Pair, One Radius/Spacing Scale**:
- **Core Tokens:** Open/Official DS or `ux-skill` / extracted `Palette x Type`
- **Page Structure:** `hallmark` macrostructure (`theme.mjs draw`) or winning `Layout x Chrome`
- **Anti-Default Twist:** `antialgorithm` (`moves.py` / `seed.py`)
- **Surface Polish & 3D:** `emil-design-eng` curves + `@skiper-ui` / `@vengeanceui` + `wrong-nebula/sculta` (`.glb`)

---

## 3. Model-Intelligence Adaptive Scaling

| Active LLM Tier (Evolution) | Beam & Remix Depth | User Checkpoints |
| :--- | :--- | :--- |
| **Ultimate: Beelzebuth** (`--tier high`: flagship models) | Extract **4–10+ sites** in parallel batches -> Top-2/axis -> **3 Blueprints** -> blind `council` -> autonomous taste & token calls. | Ask only for missing facts/assets via `ingredient-handoff.md`. |
| **Unique: Predator** (`--tier fast`: lighter models) | Cap at **1–3 sites** (or Top-1 Core x Top-2 Layout -> **2 Blueprints**); lean strictly on `remix-matrix.mjs`, `sync-tokens.mjs`, `audit-gate.mjs`, and `sloplint.mjs`. | Confirm **1–2 explicit A/B picks** before coding `v1` so synthesis never drifts. |

---

## 4. `dna-cards.json` Input Schema (For `remix-matrix.mjs`)

```json
{
  "sites": [
    {
      "id": "site-name",
      "axes": {
        "palette":    { "value": "#F7F5F2 bg / #1A1C1E ink / #B8422E accent", "vibe": "editorial", "score": 9 },
        "typography": { "value": "Instrument Sans 56/1.05 + Plus Jakarta 16/1.6", "vibe": "editorial", "score": 8 },
        "layout":     { "value": "split hero + asymmetrical 2fr/1fr bento", "vibe": "minimal", "score": 9 },
        "chrome":     { "value": "single-row top bar + minimal colophon footer", "vibe": "minimal", "score": 8 },
        "motion":     { "value": "cubic-bezier(0.23,1,0.32,1) 200ms subtle settle", "vibe": "editorial", "score": 7 },
        "signature":  { "value": "interactive work reel scrubbing in hero slot", "vibe": "editorial", "score": 9 }
      }
    }
  ]
}
```
