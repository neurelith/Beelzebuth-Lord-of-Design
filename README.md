# Beelzebuth, Lord of Design

A design skill for AI coding agents. It stops the agent making the same page every time, then checks the finished page in a real browser.

```text
  ██████╗ ███████╗███████╗██╗     ███████╗███████╗██████╗ ██╗   ██╗████████╗██╗  ██╗
  ██╔══██╗██╔════╝██╔════╝██║     ╚══███╔╝██╔════╝██╔══██╗██║   ██║╚══██╔══╝██║  ██║
  ██████╔╝█████╗  █████╗  ██║       ███╔╝ █████╗  ██████╔╝██║   ██║   ██║   ███████║
  ██╔══██╗██╔══╝  ██╔══╝  ██║      ███╔╝  ██╔══╝  ██╔══██╗██║   ██║   ██║   ██╔══██║
  ██████╔╝███████╗███████╗███████╗███████╗███████╗██████╔╝╚██████╔╝   ██║   ██║  ██║
  ╚═════╝ ╚══════╝╚══════╝╚══════╝╚══════╝╚══════╝╚═════╝  ╚═════╝    ╚═╝   ╚═╝  ╚═╝
  ═══ /Beelzebuth-Lord-of-Design ══════════════ Ultimate Skill · Gluttonous King ═══

                     ╱╲                      rimuru@tempest
      ·            ╱    ╲            ·       ──────────────────────────────────────────
                 ╱        ╲                  Skill     /Beelzebuth-Lord-of-Design
      ┌────────╱────────────╲────────┐       Rank      Ultimate Skill (Gluttony)
      │      ╱                ╲      │       ──────────────────────────────────────────
      │    ╱                    ╲    │       Twin      names the autopilot page first
      │  ╱      ▄▄▀▀▀▀▀▀▀▀▄▄      ╲  │       Form      lets the subject shape layout
      │╱     ▄▀▀ ▄▄         ▀▀▄     ╲│       Eye       checks it in a real browser
     ╱│    ▄▀   █              ▀▄    │╲      Extract   taste from 1-3 references
   ╱  │   █      ▄        ▄      █   │  ╲    Remix     combines 4-10 references
   ╲  │  █      ██        ██      █  │  ╱    Council   shuffled-letter voting
     ╲│  █       ▀  ▄  ▄  ▀       █  │╱      Memory    private notes on your machine
      │╲ ▀▄    ░░░░░░▀▀░░░░░░    ▄▀ ╱│       ──────────────────────────────────────────
      │  ╲ ▀▀▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▀▀ ╱  │       Sealed    17-1 vs the original skill
      │    ╲                    ╱    │                 6 briefs, blind AI judges
      │      ╲                ╱      │       Needs     Node 22+, Chrome or Edge
      └────────╲────────────╱────────┘       ──────────────────────────────────────────
                 ╲        ╱                  Notice.   Look before you ship.
      ·            ╲    ╱            ·
                     ╲╱                      █████ ▓▓▓▓▓ ▒▒▒▒▒ ░░░░░   OCTAGRAM SEAL
```

**In a blind test on six briefs it had never seen, version 2 won 17 of 18 head-to-head rankings against the original Beelzebuth (version 1), and 18 of 18 against both impeccable and no skill.** Against frontend-design it led 14 to 4, which is not settled. The judges were AI, and the sample is small. [Full results and limits](#evidence) are below.

[Install](#install) · [How it works](#how-it-works) · [Commands](#commands) · [Evidence](#evidence) · [Limits](#limits)

![First screens of pages built in the sealed test](bench/sealed-first-screens.png)

## The problem

Give several design skills the same brief and you mostly get one page back: headline left, picture in a box right, dark band, three columns, three steps, a form, questions. The colours and fonts change. The skeleton does not.

Beelzebuth changes the skeleton.

## How it works

Three ideas do most of the work.

| | What the agent does |
| --- | --- |
| **The twin** | Before designing, it writes down the page it would make on autopilot: ground colour, typeface, opening layout, running order. |
| **The form** | It finds what the page should *be* from the subject itself: how the thing behaves, its timetable, its paperwork, the tool in the user's hand. Ideas another designer would probably have are thrown away. The brief's facts decide the layout. |
| **The eye** | `eye.mjs` opens the finished page in your installed Chrome or Edge at desktop and phone size. It reports real faults, machine-made habits, how much of the twin survived, and how alike the page is to your earlier builds. |

A new page goes through seven steps:

1. **Read the brief as evidence.** List the facts, who opens the page, and the one thing they must be able to do.
2. **Write down the twin.** Save it as `twin.json`, to measure against later.
3. **Find the form.** Draft six, drop the obvious ones, keep the one where the facts carry the structure.
4. **Compose the first view.** Sketch desktop and phone before writing code.
5. **Make it.** Spend about half the code on one memorable set piece and keep the rest quiet.
6. **Look at it.** Run `eye.mjs`, fix every fault, and review the screenshots.
7. **Hand over.** Say what was built, what is sample content and what is not connected.

Working screens such as dashboards and tools take their form from the job: the repeated action gets the best position and the fewest steps. There is also a floor every page must meet, including readable text contrast, 44px tap targets, visible keyboard focus and no sideways scroll on a phone.

The whole method is in [`SKILL.md`](SKILL.md). Nothing else has to be read for a normal build.

## Install

You need Node 22 or newer and Chrome or Edge. There are no npm packages.

```bash
git clone https://github.com/neurelith/Beelzebuth-Lord-of-Design.git ~/.claude/skills/Beelzebuth-Lord-of-Design
node ~/.claude/skills/Beelzebuth-Lord-of-Design/scripts/self-test.mjs
```

## Commands

For a new page, give it the idea:

```text
/Beelzebuth-Lord-of-Design <brief>
```

| You have | Say |
| --- | --- |
| A page that feels off | `/Beelzebuth-Lord-of-Design diagnose <path>` |
| 1 to 3 references | `/Beelzebuth-Lord-of-Design extract <urls>` |
| 4 to 10 references | `/Beelzebuth-Lord-of-Design remix <urls>` |
| Several finished versions | `/Beelzebuth-Lord-of-Design council <paths>` |
| Missing facts or photos | `/Beelzebuth-Lord-of-Design ingredients <brief>` |

An existing `DESIGN.md`, brand or named style in your brief outranks the skill's own choices.

## Evidence

Version 2 was tested on 23 December 2026. The skill was frozen first, then given six briefs it had never seen. One builder model (Claude Sonnet 5.6) made one page per brief with each skill. Three fresh AI judges per brief ranked the pages from screenshots, without knowing which skill made which.

### Head to head

| This version against | Head-to-head wins | Briefs won | Plausible range of win rate (95%) |
| --- | --- | --- | --- |
| The original Beelzebuth | 17 to 1 | 6 of 6 | 83 to 100% |
| impeccable | 18 to 0 | 6 of 6 | too few briefs to say |
| No skill | 18 to 0 | 6 of 6 | too few briefs to say |
| frontend-design | 14 to 4 | 5 of 6 | 44 to 100%, **so not settled** |

### Average scores out of 10

| | Craft | Originality | Usefulness |
| --- | --- | --- | --- |
| **This version** | **7.8** | **9.1** | 7.7 |
| impeccable | 7.2 | 7.3 | 7.7 |
| frontend-design | 7.1 | 6.7 | **7.9** |
| Original Beelzebuth | 6.5 | 5.4 | 7.2 |
| No skill | 6.2 | 4.7 | 7.3 |

The gain is mostly originality. It is not ahead on usefulness.

Its pages also resembled each other least across the six briefs. On the test's sameness score, where 0 means all different, it scored 0.09, against 0.13 for impeccable, 0.25 for no skill, 0.27 for frontend-design and 0.47 for the original.

### Where it lost

On the cobbler brief, all three judges put frontend-design first. They liked this version's giant boot and day-by-day timeline, but said the price tags covered the heel and sole being sold. On other briefs, judges noted crowded headers and small text.

### Check it yourself

- [Test plan](bench/PROTOCOL.md), written before any design was built or judged
- [Sealed briefs](bench/sealed/test_briefs.json) and [judge instructions](bench/judge.md)
- [Tally](bench/sealed-test/tally.txt) and [judges' comments](bench/sealed-test/reveal.txt)
- [Frozen file hashes](bench/FROZEN.sha256)

Recalculate the scores from the judges' files with Python:

```bash
python bench/tools/tally.py bench/sealed-test/verdicts bench/keys/test.json bench/names.json
```

## Limits

**About the test**

- The judges were AI, and studies find AI judges agree only moderately with professional designers. Two of the three on each brief were Claude Opus 5.6 and one was Claude Sonnet 5.6, the builder model.
- Six briefs is a small sample, and the three judges on a brief saw the same pages, so their votes are not independent.
- Only one builder model was used.
- The lead over frontend-design is not settled, and there is no lead on usefulness.
- This version's builds opened 4 to 11 screenshots each and rivals opened 2 to 7, partly because it has its own checker and partly because rivals waited in a shared screenshot queue.
- UI/UX Pro Max was not tested.

**About the skill**

- It cannot judge text over photographs or gradients. It counts those and asks for a look by eye.
- It judges still pages. Motion and feel need a person.
- It does not make a weak brief strong. Real facts and real photographs still matter most.

## Files

| File | Job |
| --- | --- |
| [`SKILL.md`](SKILL.md) | The whole method |
| [`scripts/eye.mjs`](scripts/eye.mjs), [`scripts/eye-page.js`](scripts/eye-page.js) | Look at the rendered page |
| [`scripts/sync-tokens.mjs`](scripts/sync-tokens.mjs) | Writes `tokens.css` from `DESIGN.md` |
| [`scripts/remix-matrix.mjs`](scripts/remix-matrix.mjs) | Combines notes from 4 to 10 reference sites |
| [`scripts/council-tally.mjs`](scripts/council-tally.mjs) | Shuffled-letter voting between versions |
| [`scripts/memory-init.mjs`](scripts/memory-init.mjs) | Sets up private notes in `~/.beelzebuth-memory/` |
| [`scripts/self-test.mjs`](scripts/self-test.mjs) | 7 checks, including a page that must fail |
| [`references/`](references/workflow-playbooks.md) | Guides for the special paths: [extract](references/workflow-playbooks.md), [remix](references/nested-remix.md), [council](references/council-judge.md), [ingredients](references/ingredient-handoff.md) |
| `bench/` | The test: plan, briefs, pages, verdicts and tools |

## Why the name

In *That Time I Got Reincarnated as a Slime*, Rimuru Tempest has a skill called Beelzebuth, Lord of Gluttony, which swallows abilities and makes something new from them. That is the aim here: take in the brief and its world, and give back a page that could only belong to it.

## Licence

[MIT License](LICENSE)
