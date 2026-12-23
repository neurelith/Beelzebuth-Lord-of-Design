# Test report

Two sets of tests live here. The blind test compares finished web pages and was run on version 2. The version 3 checks cover the tools for motion, video and routing.

## The blind page test

Run on 23 December 2026. The skill was frozen, then given six briefs it had never seen. Claude Sonnet 5.6 built one page per brief with each skill. Three AI judges per brief ranked the pages from screenshots, without knowing which skill made which.

| Version 2 against | Won | Briefs won | Plausible range of win rate (95%) |
| --- | --- | --- | --- |
| The original Beelzebuth | 17 to 1 | 6 of 6 | 83 to 100% |
| impeccable | 18 to 0 | 6 of 6 | too few briefs to say |
| No skill | 18 to 0 | 6 of 6 | too few briefs to say |
| frontend-design | 14 to 4 | 5 of 6 | 44 to 100%, so not settled |

Average scores out of 10:

| | Craft | Originality | Usefulness |
| --- | --- | --- | --- |
| Version 2 | 7.8 | 9.1 | 7.7 |
| impeccable | 7.2 | 7.3 | 7.7 |
| frontend-design | 7.1 | 6.7 | 7.9 |
| Original Beelzebuth | 6.5 | 5.4 | 7.2 |
| No skill | 6.2 | 4.7 | 7.3 |

Most of the gain is originality. On usefulness, frontend-design scored higher.

The pages also looked less like each other. On a sameness score where 0 means all different, version 2 got 0.09, impeccable 0.13, no skill 0.25, frontend-design 0.27 and the original 0.47.

### Where it lost

All three judges preferred frontend-design's page for the cobbler. They liked this skill's giant boot and day-by-day timeline, but the price tags covered the heel and sole that were for sale. On other briefs they mentioned crowded headers and small text.

### Reasons to doubt it

- The judges were AI, and studies find AI judges agree only moderately with professional designers. Two of the three on each brief were Claude Opus 5.6. The third was Claude Sonnet 5.6, which also built the pages.
- Six briefs is a small sample. The three judges on a brief saw the same pages, so their votes aren't independent.
- Only one model did the building.
- Version 2's builds opened 4 to 11 screenshots each and the rivals opened 2 to 7. It has its own checker, and the rivals had to wait in a shared screenshot queue.
- UI/UX Pro Max wasn't tested.
- Version 3 moved the seven page steps into their own file, with one added pointer to the motion guide. The test hasn't been repeated since.

### Check the numbers

Start with the [plan](PROTOCOL.md), which was written before anything was built. Then there are the [briefs](sealed/test_briefs.json), the [judges' instructions](judge.md), their [comments](sealed-test/reveal.txt), the [tally](sealed-test/tally.txt), and [hashes of the files](FROZEN.sha256) as they were before the test. The pages are in `sealed-test/pages`.

```bash
python bench/tools/tally.py bench/sealed-test/verdicts bench/keys/test.json bench/names.json
```

## Version 3

These show that the tools work. They say nothing about whether a film made with the skill looks good.

### Finding cuts

`tools/cuts.py` splices 26 pieces of real footage together at random points, then asks `eye-film.mjs` where the cuts are. Within 2 frames counts as found.

| Seed | Hard cuts | False | 4-frame slides and wipes | False |
| --- | --- | --- | --- | --- |
| 77 | 25 of 25 | 1 | 24 of 25 | 1 |
| 101 | 25 of 25 | 0 | 23 of 25 | 0 |
| 102 | 24 of 25 | 0 | 24 of 25 | 0 |
| 103 | 25 of 25 | 0 | 25 of 25 | 0 |

The clips are private, so they aren't in the repo. Point the script at any folder of clips 4 seconds or longer:

```bash
python bench/tools/cuts.py <folder> <seed>
```

Seed 103 first came out at 18 of 25. One source clip had run out 8 frames early, so every "correct" answer after it was wrong. The script now refuses to score a film with the wrong number of frames, and all four seeds were run again after that fix.

The detector was tuned on one finished 31-second reel. There it finds 33 of 34 cuts and reports 6 that don't exist, all on fast graphics. Expect the same on busy motion design.

### Choosing the guide

[`v3/routing.json`](v3/routing.json) has 20 requests and the answers expected for them, written down before any model saw them. Twelve more test whether the skill should load at all. Haiku and Sonnet each got everything right in one run. The author of the skill wrote the requests, which makes this an easy exam.

```bash
python bench/tools/routing.py haiku
```

This makes two calls through Claude Code and counts towards your usage.
