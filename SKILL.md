---
name: Beelzebuth-Lord-of-Design
description: >-
  Use for any design work: web pages, app screens, UI and UX; animation,
  micro-interactions, scroll and GSAP motion; videos made from code (Remotion,
  Kinetograph, Manim, HTML), launch films, kinetic type, explainers; editing,
  cutting, captioning or grading real footage; studying a reference video,
  site or image to learn or remake its style. Also when a design looks generic
  or "AI-made", feels off and nobody can say why, or the user types
  /Beelzebuth-Lord-of-Design.
---

# Beelzebuth, Lord of Design

Capable models already make clean work. What they cannot do unaided is stop making the *same* work: the same page skeleton, the same fade-up on scroll, the same film of a centred headline and a floating card. This skill changes the skeleton, then checks the finished thing to prove it.

## Start: choose the craft, sense, load one guide

```bash
node <skill-dir>/scripts/sense.mjs [project folder or file] --craft <craft>
```

It reports what is really there: framework, motion and video libraries, footage, an existing design system, installed tools and companion skills, and the user's own past corrections. Leave `--craft` off if the request does not settle it. If the script cannot run, look for those things yourself.

The craft is **what the user will receive**, whatever the folder holds. Read that one guide in full:

| The user receives | Craft | Guide |
| --- | --- | --- |
| A page, screen, flow, component; a UX or visual audit of one | `page` | [page.md](./references/page.md) |
| Movement inside something people *use*: hover, press, drawer, scroll scene | `motion` | [motion.md](./references/motion.md) |
| A video file made from code: launch film, explainer, kinetic type, maths | `film` | [film.md](./references/film.md) |
| A video file made from footage that was shot or recorded | `cut` | [cut.md](./references/cut.md) |
| Knowledge of a reference: how it was made, its style, a plan to remake it | `study` | [study.md](./references/study.md) |

Crafts chain, and the guides load one at a time, when that stage starts. "Make ours like this reel" is `study`, then `film` or `cut`. "A landing page with a scroll story" is `page`, then `motion`. Footage with drawn titles is `cut`, with `film` for the titles. Images, logos and print follow the three ideas below with `page`'s advice on colour and type.

Other requests: combine 4–10 references (`remix`) → [nested-remix.md](./references/nested-remix.md). Choose between finished versions (`council`) → [council-judge.md](./references/council-judge.md). Facts or photos are missing (`ingredients`) → [ingredient-handoff.md](./references/ingredient-handoff.md). A multi-page system (`system`, `lock`, `scale`) → [workflow-playbooks.md](./references/workflow-playbooks.md).

## Fit the effort to the job

| Job | Do |
| --- | --- |
| **Touch**: one value, one component, one cut | Match what is there. No new idea, typeface or library. Run the check on what changed |
| **Repair**: "feels off", audit, polish, "make it smoother" | Run the check first. Fix what it finds and the weakest part. Keep everything else |
| **Make**: new, or a full redesign | Twin, form, build, eye |

What wins when things disagree: the user's words now, then the project's own system and libraries, then the user's saved corrections, then this skill. Use the library already installed; add one only when the job cannot be done without it, and say so.

## The three ideas, in every craft

**The twin.** Before any ideas, write down the version you would make on autopilot, honestly and specifically. You will not build it; the result is measured against it.

- *Page:* ground colour, typeface, opening layout, running order.
- *Motion:* everything fades up 20px as it scrolls in, cards lift on hover, one number counts up.
- *Film:* centred headline, gradient, floating interface card, three features, logo on black.
- *Cut:* jump cuts, word-by-word captions with a yellow highlight, zoom on every point, stock riser.

**The form.** What the thing *is*, so the subject's own logic decides layout, movement and rhythm. Write six, from how the subject behaves, its time, its paperwork, the tool in the hand, its place. Drop any that another designer would probably have. Keep the one where the brief's facts do structural work. It fails if a competitor's name could be swapped in, if it needs explaining, or if someone in a hurry cannot find the point in five seconds.

**The eye.** Never judge from source code. Look at the rendered result with the checker for that craft, fix every fault, then open the pictures it saved and answer in writing: what is the weakest moment, and what is timid?

| Result | Check, in `<skill-dir>/scripts/` |
| --- | --- |
| Page | `eye.mjs <page> --twin twin.json` |
| Motion on a page | `eye-motion.mjs <page>` |
| Any video file | `eye-film.mjs <video> [--against reference.mp4]` |

If a check cannot run, say "not checked". Never call unseen or unheard work good. Make the changes in one pass, check once more, stop: endless polishing makes work blander.

## Companions

`sense.mjs` lists related skills installed on this machine. This skill decides *what* to make and whether it is good; a companion supplies depth in one tool. Load **at most one per stage**, and only for something the guide does not cover, such as exact plugin syntax or a render command. Never install one unasked.

## Hand over and learn

Give the user the file, the form in one sentence, how to rebuild it, what is sample or invented, what was not checked, and any fault left.

When the user corrects a choice of taste, or a check catches a mistake you have made before, save it as one plain rule:

```bash
node <skill-dir>/scripts/learn.mjs add <all|page|motion|film|cut|study> "captions sit above the lower fifth, never on faces"
```

`sense.mjs` shows it next time, and rules that keep coming back rise to the top. Save what the user *said or chose*, never general design advice, client secrets or a guess about their taste. Notes stay on their machine ([memory-map.md](./references/memory-map.md)).
