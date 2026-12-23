# Beelzebuth, Lord of Design

A design skill for Claude Code and other coding agents. It covers web pages, interface motion, video made from code, footage editing, and taking a reference apart to learn from it.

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

Ask an agent for a landing page and you can guess what comes back: headline on the left, picture in a box on the right, a dark band, three columns, three steps, a form, some questions. Install a design skill and the fonts get nicer. The page underneath is usually the same one.

Beelzebuth makes the agent write that predictable version down first, then build something else. When it's finished, a script opens the result and checks how much of the predictable version crept back in.

![First screens of pages built in the blind test](bench/sealed-first-screens.png)

In a blind test on six briefs, version 2's pages beat the original skill in 17 of 18 comparisons and beat impeccable in all 18. Against Anthropic's frontend-design it won 14 and lost 4, which on six briefs is too close to call. The judges were AI models. [The full report](bench/README.md) has the scores, the losses and every page, so you can judge for yourself.

Version 3 adds the other four crafts. Their tools are tested, but nobody has compared the films or edits against another skill yet.

## Install

```bash
git clone https://github.com/neurelith/Beelzebuth-Lord-of-Design.git ~/.claude/skills/Beelzebuth-Lord-of-Design
node ~/.claude/skills/Beelzebuth-Lord-of-Design/scripts/self-test.mjs
```

You need Node 22 or newer, plus Chrome or Edge. Video work also needs [FFmpeg](https://ffmpeg.org), and the self-test will fail its video check without it. There is nothing to install from npm.

## Use it

Say what you want the way you'd say it to a person.

```text
/Beelzebuth-Lord-of-Design a booking page for a harbour ferry, mostly used on phones in the rain
/Beelzebuth-Lord-of-Design this drawer feels laggy when I open it twice
/Beelzebuth-Lord-of-Design 14 clips from the wedding in ./raw, cut me a 60 second reel
/Beelzebuth-Lord-of-Design how was this video made? ./reference.mp4
```

It works out which of five guides the job needs and reads only that one.

| Guide | For |
| --- | --- |
| [page](references/page.md) | Sites, app screens, dashboards, UX fixes and audits |
| [motion](references/motion.md) | Hover, drawers, scroll scenes, CSS, springs, GSAP |
| [film](references/film.md) | Video from code with Remotion, Kinetograph, Manim or plain HTML |
| [cut](references/cut.md) | Editing real footage: story, captions, colour, sound |
| [study](references/study.md) | How a reference was made, and what to borrow without copying it |

A few jobs have their own word. `remix` combines 4 to 10 references, `council` picks between finished versions by blind vote, and `ingredients` asks you for missing facts or photos.

## What happens when you run it

It looks at your project before it has opinions. [`sense.mjs`](scripts/sense.mjs) reports the framework, the animation library you already have, your clips, and any `DESIGN.md`. If the project has a style, that style wins. If you asked for an 8px radius, you get an 8px radius.

For new work it goes through three steps, which the skill calls the twin, the form and the eye.

The twin is the page or film the agent would have made on autopilot. It gets written down honestly, right down to the background colour, and then it isn't built.

The form comes from the subject. The agent drafts six ideas about what the thing could *be*, using how the subject behaves, its paperwork, or the tool in someone's hand. Ideas that another designer would probably have get dropped. Here is a trial film made with the film guide, about why adding odd numbers gives you squares. The autopilot version is a white equation on black. This one lays a floor:

![Frames from a short film: L-shaped rows of tiles fly in and lock into bigger and bigger squares while a number counts 1, 4, 9, 16, 25, 36](examples/odd-numbers/sheet.png)

([Watch it](examples/odd-numbers/odd-numbers.mp4), or read [the 38 lines of Manim](examples/odd-numbers/tiles.py).)

The eye is a set of scripts that look at the finished thing instead of the code.

| Script | What it looks at |
| --- | --- |
| [`eye.mjs`](scripts/eye.mjs) | A page at desktop and phone size: contrast, overflow, tap targets, stock habits, and likeness to your earlier builds |
| [`eye-motion.mjs`](scripts/eye-motion.mjs) | A page moving, then again with reduced motion on, then with scripts off |
| [`eye-film.mjs`](scripts/eye-film.mjs) | Each frame of a video, up to the first three minutes unless you ask for more: blank openings, black gaps, frozen stretches, fast flashing, loudness, cutting rhythm |

They work without the skill, too. Try `node scripts/eye-film.mjs your-video.mp4`.

When you correct it, [`learn.mjs`](scripts/learn.mjs) can save the correction as one sentence in `~/.beelzebuth-memory/`, on your machine. Corrections you repeat move up the list.

## Tests

`npm test` runs the suite, with no packages to install first. Several tests plant a fault on purpose and fail if the scripts miss it.

| Check | Result |
| --- | --- |
| Cuts found in eight films spliced from real clips at random points | 195 of 200, and 2 that weren't there |
| Right guide chosen for 20 everyday requests | 20 of 20 on Haiku and on Sonnet |
| Knew whether to load at all, for 12 requests | 12 of 12 on both |
| Page checker compared with version 2, on six pages | Same output |

The skill's author wrote the 20 requests, and each model ran once. Yours will be messier. [How to rerun them](bench/README.md#version-3).

## What it can't do

It can't hear. It measures how loud a video is, and that says nothing about whether the music suits it. It doesn't read captions for sense or judge a performance either.

It can't feel. Dragging, interrupting and smoothness on a cheap phone still need your thumb.

It skips text over photos and gradients, and asks you to look at those yourself. The flashing check is a careful guess and no substitute for a certified seizure test.

A thin brief still gives you a thin page. Real facts and photographs help more than anything in this repo.

## The name

In *That Time I Got Reincarnated as a Slime*, Rimuru has a skill called Beelzebuth, Lord of Gluttony, that swallows abilities and makes something new out of them.

This one has eaten well. Emil Kowalski's animation skills, GreenSock's GSAP skills, Remotion, Manim Community, Kinetograph, Cinetic, rea-video and extract-taste all shaped how the guides think, though the wording is original. If you have those skills installed, Beelzebuth will use them when it needs more depth. They keep their own licences, and Remotion charges some companies.

[MIT](LICENSE)
