# Memory: what this skill learns about its user

Notes live outside the skill, in `~/.beelzebuth-memory/` or `$BEELZEBUTH_MEMORY_DIR`, so they stay on the user's machine when the skill is shared. `learn.mjs` creates what it needs. [memory-init.mjs](../scripts/memory-init.mjs) sets up the empty files at once and never overwrites.

| Craft | File |
| --- | --- |
| `all` | `taste-and-brand.md` |
| `page` | `layout-and-ux.md` |
| `motion` | `components-and-motion.md` |
| `film` | `film.md` |
| `cut` | `cut.md` |
| `study` | `extraction-log.md` |

Also there: `audit-lessons.md`, written by hand, and `builds.json`, written by `eye.mjs --save` so the next page differs from earlier ones.

## Reading

`sense.mjs --craft <craft>` prints the top few rules for that craft and for `all`. Nothing else needs opening. A rule is a preference, not a law: the user's words now and the project's own system both outrank it.

## Writing

```bash
node <skill-dir>/scripts/learn.mjs add film "no fade from black"
node <skill-dir>/scripts/learn.mjs forget film "fade from black"
node <skill-dir>/scripts/learn.mjs list
```

Save a rule only when the user corrected a choice, a check caught a repeat mistake, or a version was approved as the standard. One plain sentence. The same rule again raises its count. An opposite or a new number is kept as a separate rule and the older one is named, so you can ask which stands and forget the other. Thirty rules a craft, then merge.

Never save client secrets, personal details, general design advice or a guess.
