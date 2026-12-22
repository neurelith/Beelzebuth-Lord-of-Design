# Test plan (written before any design was built or judged)

## Questions
1. Is the original Beelzebuth better than no skill, and better than popular rivals?
2. Is the rebuilt version better than the original, the rivals and no skill, on briefs its author never saw?

## Set-up
- Same builder model for every arm (Claude Sonnet 5.6), a fresh context per page, one page per brief per arm.
- Same prompt for every arm. The only difference is which skill folder it is told to follow.
- Every arm gets the same screenshot tool and the same cap of 3 looking rounds.
- Development briefs (d*) may be used to improve the skill. Sealed briefs (t*) are written by another agent,
  hashed, and not opened by the skill's author until the rebuilt skill is frozen and hashed.
- After any change to the skill, pages are rebuilt. No old page is reused as a new result.
- A build that fails counts as a loss; it is not silently re-run. Re-runs only for infrastructure failure, and are reported.

## Primary measure
Blind ranking. Judges see screenshots only (desktop first view, desktop full page, phone), under random letters
that change per judge. They never see code, skill names or how many arms there are of each type.
Each ranking is turned into head-to-head results. Reported: win rate with a 95% interval, resampled by brief.

## Secondary measures (script, on the rendered page)
Contrast failures, sideways scroll on a phone, small tap targets, script errors, count of known "AI-made" tells,
and sameness: how alike one arm's pages are to each other across different briefs.

## What would count as "10x better"
Quality has no natural 10x scale, so the definition is fixed here, in advance:
**10x = the rebuilt version wins at least 10 blind head-to-heads against the original for each one it loses (win rate >= 91%).**
A second, separate claim is allowed only for counted defects: 10x fewer = one tenth of the original's count.
If these are not met the report says so.

## Known limits, accepted up front
- Judges are AI models. Published work puts such judges at only moderate agreement with professional designers.
- Judges see still images, not motion or interaction.
- Few briefs. Intervals will be wide.
- Results are for one builder model.

## Log of decisions (dated before the sealed test was run)
- First two judge verdicts on d1 thrown out: a hidden-scrollbar strip in my screenshots unfairly hurt pages using `scrollbar-gutter`
  (only the original skill's pages). Renderer fixed for all arms, d1 re-judged with fresh judges.
- hallmark is dropped from the sealed test to fit the plan's usage limit. It placed 6th of 6 with both judges on d2. Kept: no skill,
  frontend-design, original, impeccable, rebuilt.
- Sealed test: 6 briefs, 5 arms, 1 page each, 3 fresh judges per brief (two Opus 5.6 and one Sonnet 5.6).
- The rebuilt skill ships a checker that also looks for some of the same faults I count. So fault and "tell" counts favour it by design;
  the blind ranking is the result that matters.
- Skill frozen 2026-12-23 01:00 before any sealed page was built. Manifest sha256: fb69bc45c8eee1271c39b4b8bbbd02f8b714a184aa474a5b024f32081d276467. Dev result so far, d2 round 2: rebuilt placed 1st and 2nd of 6.
- 02:24: first launch of t1 and t2 (all 10 builds, all arms) was cut off by the plan's usage limit. Not judged and not looked at. All ten restarted
  from empty folders with the same task files. Infrastructure failure, reported as the plan requires.
- 02:30, before any sealed page was judged or viewed: launching ~20 builds together made the shared screenshot tool queue. The rebuilt skill has its own
  renderer and skips the queue, so rivals could be starved of looking. RULE: any build, in any arm, whose log shows the message "render queue busy"
  or that finished with no screenshot of its own is void and rebuilt from empty in a quiet queue (at most 5 builds at a time).
- 02:33, still before judging: rule refined after seeing one log's counts (2 time-outs, 3 successful shots). A build is void if it got fewer than 2
  successful screenshots (one desktop, one phone, which is what uncongested development builds took). Applies to every arm; the rebuilt arm counts its own renderer's shots.
- 02:35, t2 verdict files exist but none has been opened: the look counter was undercounting. It searched for the screenshot tool's text, which is absent when a
  builder ran the tool in the background. Counting images actually opened in each builder's log: every one of the 30 builds opened 2 or more, so none is void under
  the 2-look rule. Remaining difference to disclose: rivals opened 2-7 images, the rebuilt arm 4-11, partly by design (its own checker) and partly because rivals waited in the queue.

## Sealed result (opened 02:38 on 2026-12-23, after all 18 verdicts were in)
- Frozen skill and briefs verified unchanged. No page changed after its screenshots were taken.
- Rebuilt vs original 17-1 (94%, interval 83-100%). Pre-set target (win rate >= 91%) MET on the point value; the interval reaches below 91%.
- Rebuilt vs no skill 18-0, vs impeccable 18-0, vs frontend-design 14-4 (78%, interval 44-100%: not settled).
- The second allowed claim (one tenth of the counted defects) is NOT made: every arm had 0 contrast, overflow and script faults.
- Usefulness scores: frontend-design 7.89, impeccable 7.72, rebuilt 7.67, no skill 7.33, original 7.22. The rebuilt skill is not ahead there.
- Sameness across six briefs (0 = all different): rebuilt 0.09, impeccable 0.13, no skill 0.25, frontend-design 0.27, original 0.47.
- Lost brief: t6 (cobbler), all three judges put frontend-design first.
- The rebuilt page drew letter E in 7 of 18 random packs (A 3, B 4, C 1, D 3). Not corrected for.

## Changes made for publishing
- Private folder paths in `tasks/` were replaced with `<workdir>`, and a few private working notes were removed from this file.
- After the freeze, `README.md` was rewritten, the outdated `assets/architecture.svg` was removed and `.gitignore` gained one line.
  One mention of a removed script in `references/nested-remix.md` (used only when combining 4 to 10 references) now names `eye.mjs`.
- `tools/tally.py` can now also read the verdicts in the folder layout used here. The counting is unchanged.
- Every other file listed in `FROZEN.sha256` is exactly what was tested. From the repo root: `sha256sum -c bench/FROZEN.sha256`.
