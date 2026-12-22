# Inner Skill: Food Chain & Soul Corridor — External Memory Map (`evolve` | `food-chain`)

Personal taste, audit lessons, and extraction logs live **outside** this skill so your private data stays on your machine (`~/.beelzebuth-memory/` or `$BEELZEBUTH_MEMORY_DIR`) and never ships when you share `/Beelzebuth-Lord-of-Design`.

---

## 1. One-Time Bootstrap (Idempotent)

If `~/.beelzebuth-memory/index.md` does not exist yet on this laptop/harness, run:

```bash
node <skill-dir>/scripts/memory-init.mjs
```

See [memory-init.mjs](../scripts/memory-init.mjs). It never overwrites existing memory files.

---

## 2. Token-Minimal Read Map (Load Max 2 Small Files)

Always read `~/.beelzebuth-memory/index.md` first, plus **at most 1** category file matching the active stage:

| External File (`~/.beelzebuth-memory/`) | Read During Stage / Command |
| :--- | :--- |
| `taste-and-brand.md` | `ingredients`, `extract`, `system`: palette, typography, brand voice |
| `layout-and-ux.md` | `build`, `iterate`, `scale`: grids, spacing, mobile collapse |
| `components-and-motion.md` | `system`, `polish`: component props, `@skiper-ui`, `@vengeanceui`, `sculta` |
| `audit-lessons.md` | `audit-smart`, `audit`: recurring failures to look for in step 6 |
| `extraction-log.md` | `extract`, `explore`: prior extracted refs & `antialgorithm` moves |
| `builds.json` | Written by `eye.mjs --save`: what each finished page looked like, so the next one differs |

---

## 3. Strict Admission Gate (`/Beelzebuth-Lord-of-Design evolve`)

To prevent noise and textbook bloat, append **1–3 atomic bullets max** (`- [YYYY-MM-DD] <rule>`) ONLY when one of these occurs:
1. **User Correction:** The user explicitly rejects or changes an aesthetic/UX choice.
2. **Real Failure Caught:** `sloplint.mjs`, `ux-lint.py`, or browser QA catches a recurring defect.
3. **Locked Pattern:** `lock` promotes a winning layout/token decision.

Never record generic CSS advice. **30-bullet hard cap per category file:** merge overlapping bullets into tighter rules whenever a file reaches 30 entries.
