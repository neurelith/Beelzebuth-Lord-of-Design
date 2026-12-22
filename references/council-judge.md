# Inner Skill: Octagram Jury — Council Judge (`council` | `octagram`)

Modeled on `karpathy/llm-council` (`master`, `backend/council.py`) to eliminate single-critic blind spots and persona favoritism using a 3-stage **Independent Critique -> Anonymized Peer Ranking -> Chairman Verdict** pipeline.

---

## 1. When to Run (`council`)
Invoke via `/Beelzebuth-Lord-of-Design council <target | variants>` (or `octagram`) **only when high leverage justifies multi-critic tokens**:
- Flagship builds (e.g., portfolio launch or key landing page before `lock`).
- Judging multiple `explore` variants (`Design A` vs `Design B` vs `Design C`) or `v1/v2/v3` iterations.
- Breaking a **2-miss critique deadlock** when single-pass edits conflict.

Do not run `council` on small edits. Judge screenshots, not code, and shuffle the letters for every judge.

---

## 2. Stage 1 — Independent First Critiques (3 Parallel Critics)

Launch **3 parallel `invoke_subagent` critics** (`Model: "flash"` by default to keep token cost low). Critics must evaluate independently without seeing each other's output:

| Critic Seat | Lens & Criteria |
| :--- | :--- |
| **Critic 1 — Visual & Taste Director** | Typography scale contrast, palette restraint (`<=3` colors), originality (`antialgorithm`), optical craft (`tabular-nums`, concentric radii). |
| **Critic 2 — UX & Interaction Critic** | Primary CTA clarity, factual poster copy, all 8 interactive states + empty/loading/error, mobile collapse (`375px`), Emil Kowalski motion restraint. |
| **Critic 3 — Hostile Craft & A11y Judge** | Token compliance (`DESIGN.md` / `tokens.css`), WCAG AA contrast, `overflow-x: clip`, **Hallmark Hard Floor vs. Waivable Reflexes**. |

- **Single-Design Critique mode:** All 3 review the same target files/screenshots.
- **Multi-Variant Judging mode:** All 3 evaluate anonymized `Design A / B / C` candidates from `explore` or `v1/v2/v3`.

---

## 3. Stage 2 — Anonymized Peer Review & Mechanical Tally

Prevent critics from playing favorites with personas or model identities:

1. **Anonymize Stage 1 Critiques (`council-tally.mjs`):**
   ```bash
   node <skill-dir>/scripts/council-tally.mjs anonymize stage1.json
   ```
   Labels responses purely as `Response A`, `Response B`, `Response C` (`labelMap` stays hidden from judges). See [council-tally.mjs](../scripts/council-tally.mjs).
2. **Collect Blind Peer Rankings:** Send the anonymized `Response A/B/C` critiques back to all 3 critics with this exact tail constraint:
   > *Evaluate each anonymized response's strengths and blind spots, then end strictly with:*
   > ```text
   > FINAL RANKING:
   > 1. Response B
   > 2. Response A
   > 3. Response C
   > ```
3. **Mechanical Aggregate Tally (0 LLM Tokens):**
   ```bash
   node <skill-dir>/scripts/council-tally.mjs tally stage2.json
   ```
   Computes `averageRank`, `firstPlaceVotes`, and de-anonymizes the winning critique/variant.

---

## 4. Stage 3 — Chairman Synthesis (Main Agent Verdict)

The primary Beelzebuth agent acts as **Chairman** over Stage 1 critiques, Stage 2 peer rankings, and the `council-tally.mjs` leaderboard, delivering:
1. **Council Verdict & Leaderboard:** Winner / consensus summary with average ranks.
2. **Consensus Hard-Floor Fixes:** Agreed real defects formatted as a single `| Before | After | Why |` table.
3. **Waived Reflexes:** Stylistic nitpicks explicitly waived with a 1-line rationale so bold art direction stays intact.
4. **Next Action:** Route straight into `iterate` (1 change type/pass) or `lock`, and log any recurring pitfall to `~/.beelzebuth-memory/audit-lessons.md`.

---

## 5. Optional External Multi-Model Council
For cross-provider judging outside this harness (OpenAI + Gemini + Claude + Grok via OpenRouter), see Karpathy's standalone reference app at `https://github.com/karpathy/llm-council.git`.
