---
name: Beelzebuth-Lord-of-Design
description: >-
  Use when designing, building, redesigning, auditing or polishing any web page
  or app screen, when a design looks generic, templated or "AI-made", when a
  page feels off and nobody can say why, when combining several reference sites,
  or when the user types /Beelzebuth-Lord-of-Design.
---

# Beelzebuth, Lord of Design

Capable models now make clean pages without help. What they cannot do unaided is stop making the *same* page: headline left, picture in a box right, dark band, three columns, three steps, price beside a form, questions, footer. New colours and fonts on that skeleton is a costume change. This skill changes the skeleton, then checks the finished page to prove it.

## Which path

| The user wants | Do |
| --- | --- |
| A new page or screen, or a full redesign | The seven steps below |
| "Something is off", an audit, a polish (`diagnose`, `raphael`, `audit`, `uriel`, `polish`) | Step 6 on their page first, fix what it finds, keep everything else |
| A small change inside an existing design | Follow that design. No new form, no new typeface |
| Taste taken from 1–3 references (`extract`, `predation`) | [workflow-playbooks.md](./references/workflow-playbooks.md), Playbook 1 |
| 4–10 references combined (`remix`, `degenerate`) | [nested-remix.md](./references/nested-remix.md) |
| A choice between finished versions (`council`, `octagram`) | [council-judge.md](./references/council-judge.md) |
| Real facts or photos are missing and someone can answer (`ingredients`, `master-chef`) | [ingredient-handoff.md](./references/ingredient-handoff.md) |

An existing `DESIGN.md`, brand or named style in the brief outranks everything here. Personal taste notes live in `~/.beelzebuth-memory/` (or `$BEELZEBUTH_MEMORY_DIR`): read `taste-and-brand.md` there if it exists.

## 1. Read the brief as evidence

List every fact, exactly as given. Then write one sentence each: who opens this, where they are standing, what they are unsure about, and the single thing they must be able to do. Facts you were not given do not exist. Sample content is fine when it is plainly labelled as a sample.

## 2. Write down the twin

The twin is the page you would make on autopilot. Write it honestly, before any ideas, as `twin.json` beside the page:

```json
{"ground":"#eef2ea","face":"Young Serif","opening":"heading left, picture right","sections":["split","row of 4","row of 3","form","questions"],"headline":"..."}
```

You are not going to build it. It is what the finished page will be measured against.

## 3. Find the form

A form is what the page *is*, so that the subject's own logic decides the layout. Write six, each as: **"The page is ___. You ___ it. So ___ becomes the layout."** Draw them from at least four of these places:

- how the thing physically behaves, grows, wears, or is handled
- its time: a shift, a tide, a season, a queue, a deadline
- its own paperwork and notation: the chart, docket, score, label or map its people already read
- the tool or object in the user's hand at that moment
- the place it happens, seen from where the user stands
- a printing, signage or drawing tradition that belongs to that world

Beside each, write the chance that another designer given this brief would have the same idea. Drop everything above 1 in 10. From what is left, take the one where **the brief's facts do structural work**: "harvested within 48 hours" as the length of the page, not as a number in a row of numbers.

Three tests, all must pass. *Legend:* it reads correctly with no key or explanation; label marks where they sit, and drop any mark that needs teaching. *Swap:* put a competitor's name on it; if it still fits, it is a costume, so go again. *Stranger:* someone in a hurry still finds the action and the price or status in five seconds; if not, simplify the form until they do.

**Working screens** (dashboards, tools, forms) take their form from the job, not from decoration. The invention goes into what is grouped, ordered and made large. Four things decide whether it is any good:

- **The repeated action wins.** Walk through the user doing their main task twenty times in a row. That path gets the best position, the largest control and the fewest steps, and finishing one leads straight to the next. An alarm earns attention by contrast and position; it does not get to push the work off the screen.
- **Overview and detail together.** The whole situation at a glance, with the selected item open beside it on a desktop and one tap away on a phone.
- **Every item says something.** If most tiles or rows would carry the same word, show that state by quietness and spend the space on what differs. Things the user would want and was not asked about go in as labelled samples.
- **The room decides the palette.** Dark room: no large bright areas. Sunlight or gloves: high contrast and big targets.

Buttons, fields and tables stay familiar, and nothing moves unless its state changed.

## 4. Compose the first view

Sketch it in a few lines of ASCII before coding, at 1440×900 and at 390×844. Aim for a poster, not a column of text beside a box:

- One thing dominates: at least half the window, often running off its edges.
- Words and picture share space. They overlap, wrap, align to or sit inside one another, instead of living in two columns.
- Three sizes of thing, far apart: one huge, one ordinary, one small. Display type is sized to the composition.
- The action sits where the eye lands after the dominant thing.

**Then carry the form to the last pixel.** Write one line per section saying what the form is doing there: how it has moved, opened, emptied or been cut. The rope that holds the picture at the top is the same rope the price hangs from. Alternating bands of text beside a picture mean the idea ran out after the first screen; so does any section that would look the same on another site. The ordering or sign-up section is the end of the idea, not a form dropped after it. Leave out any section that exists because pages usually have one. Four sections that are all idea beat nine.

The phone gets its own composition of the same form, not the desktop stacked.

## 5. Make it

**Spend about half the code on one set piece**, the thing somebody would describe to a friend. Everything else stays quiet so it can be loud.

- **Pictures from code** need real observation: uneven edges, overlap, variation between every instance, light from one side, texture. Generate irregularity with a seeded random function in SVG or canvas; twenty repeated clean shapes read as clip art. If a drawing would look childish, make the picture out of type, data, pattern or scale instead.
- **Colour** comes from the subject under one particular light (wet slate at dawn, a sodium lamp on a ward). Commit: let one unexpected colour own large areas. Pale cream, pale sage and near-black with one bright accent are the twin's colours.
- **Type** starts from the lettering that world really uses, then the nearest well-made match. Choose three candidates, discard the first. Use weight, width and size boldly, and one family unless a second has a job.
- **Words** are plain, specific and few, in the voice of someone who does this work. Buttons say what happens.
- **Motion** belongs to the form or is absent. The page is complete without scripts and with reduced motion on.

Floor, always: every fact from the brief is readable text on the page; text contrast 4.5:1 (3:1 for large); nothing a person needs to read under 14px, and 16px or more for what matters most; tap targets 44px; visible keyboard focus; real labels on fields; no sideways scroll at 390px; an honest message where something is not connected.

## 6. Look at it

```bash
node <skill-dir>/scripts/eye.mjs index.html --twin twin.json --out .eye
```

It opens the page in the installed browser at both sizes and reports faults, machine-made habits, how much of the twin came through, and likeness to your earlier builds. Fix every fault. Give each habit a reason or remove it. **If two or more of the twin's traits survived, change the composition, not the palette.** If the script cannot run, say so, take screenshots another way, and check by eye.

Then open `desktop-first.png`, `desktop-whole.png` and `phone-whole.png` together and answer in writing:

1. Covering the logo, what is this for? If you are not sure, the form is not carrying the subject.
2. What is the weakest square of this picture? Redraw it or delete it.
3. What is timid? Make one thing much bigger, or remove its neighbours.
4. Look only at the bottom half of `desktop-whole.png`. Is the form still there? On a working screen, count the taps for the main task instead.

Make all the changes in one pass, run it once more, and stop. Endless polishing makes pages blander.

## 7. Hand over

Save the build so the next one differs: rerun with `--save "<project>"`. Tell the user the form in one sentence, anything invented as a sample, anything not connected, and any fault left. For a project with more pages, write `DESIGN.md` ([templates.md](./references/templates.md)) with named `ground`, `ink` and `accent` colours and run `node <skill-dir>/scripts/sync-tokens.mjs DESIGN.md`.
