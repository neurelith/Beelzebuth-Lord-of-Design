# Motion: movement inside something people use

## 1. Decide whether it moves at all

Ask how often one person sees it. This gate is allowed to end in no code.

| Seen | Motion |
| --- | --- |
| Constantly, or started from the keyboard | None. Instant is the good design |
| Many times a day | Colour or opacity, under 150ms |
| Now and then: a drawer, dialog, toast | Real motion, 150–300ms |
| Once: first run, a launch page, a finished goal | The set piece. Spend the effort here |

Then finish the sentence "it moves so that the user ___": knows the press landed, sees where a thing came from or went, notices a change, understands how something works, or feels the moment. No honest ending means no motion. Figures someone is reading never move for style.

## 2. Find its physics

Write the twin first (usually: everything fades up on scroll). Then take the movement from the form: a rope swings and settles, a ledger line stamps, a shutter snaps, wet ink spreads. Choose **one** material and give everything its weight: one main curve, one overshoot rule, one distance scale. Unrelated effects on one page read as a demo reel.

On a page with a scroll story, one section gets the choreography. The rest hold still so it can be loud.

## 3. Cheapest tool that does it

| Need | Use |
| --- | --- |
| Hover, press, a state switch | CSS transition |
| Appearing | CSS `@starting-style`, or a class |
| Simple reveal or progress tied to scroll | CSS scroll-driven animation, with the finished state as fallback |
| A shared element moving between views | View Transitions API |
| Drag, throw, anything interrupted mid-way; React exit and layout changes | A spring: Motion, or what is installed |
| Several things in sequence; pinned or scrubbed scroll; split text; morphing or drawn SVG | GSAP |
| Thousands of moving parts, light, fluids | Canvas or WebGL, paused off screen |

If one of these is already in the project, that one wins. Do not run two libraries on the same element.

## 4. Numbers to start from

- **Curves.** Arriving or leaving: fast start, long settle, `cubic-bezier(.2, .9, .25, 1)`. Travelling across the screen: slow at both ends, `cubic-bezier(.7, 0, .2, 1)`. Constant loops: linear. A slow start on something the user just pressed feels like lag.
- **Times.** Press 100–150ms. Small popover 150–200ms. Drawer or dialog 200–300ms. Leaving takes about two thirds of arriving. Bigger distance, longer time.
- **Springs.** Damping ratio 1 for interface; 0.7–0.85 only when a finger or pointer threw it. Hand the release speed to the spring.
- **Distance.** 4–16px for interface. Start scale at .95 or above, never 0. A popover grows from the thing that opened it; a dialog from its own centre.
- **Groups.** 30–60ms apart, under 400ms in all, following reading order or distance from the press.

## 5. Rules that keep it solid

- Animate `transform`, `opacity`, and with care `clip-path` and `filter`. Animating width, height, top, left or margin makes the browser lay out the page again on every frame. Name the properties; never `transition: all`.
- Anything the user can trigger twice quickly must turn round from where it is. Transitions and springs do; keyframes jump back to the start.
- **The page is complete before motion.** Content is visible in the HTML. A script adds the hidden start state only when it is about to animate, so a failed script leaves a readable page.
- `prefers-reduced-motion`: replace travel with a short fade or the end state. Loops stop. Nothing is lost.
- Hover movement goes inside `@media (hover: hover) and (pointer: fine)`.
- Loops over five seconds need a pause control, and stop off screen.

**GSAP:** put it in `gsap.matchMedia()` with a branch for reduced motion and for phone; build a timeline and place steps with labels and offsets, not a chain of delays; create ScrollTriggers in page order and refresh after fonts and images load; scrub with `ease: "none"`; pin a wrapper and animate its child; use `useGSAP({ scope })` in React and `ctx.revert()` elsewhere; animate `x`, `y`, `scale`, `autoAlpha`; use `quickTo` for pointer following. All plugins, SplitText and MorphSVG included, are free since version 3.13.

**React Motion:** `AnimatePresence` for exits, `layout` for reflow, `useReducedMotion`. Under heavy load animate the whole `transform` string.

## 6. Look at it moving

```bash
node <skill-dir>/scripts/eye-motion.mjs index.html --out .eye
```

It loads and scrolls the page, reads every running animation, repeats with reduced motion on and with scripts off, and saves `strip.png`, frames of the opening in order. Read the strip as a comic: can you tell what moved, from where, and why? If most frames look alike, the motion is timid or slow. If the first frame is empty, it is hiding content.

It cannot feel. Tell the user which interactions to try by hand, dragging and interrupting above all, and slow them to a quarter speed in browser tools if one seems wrong.
