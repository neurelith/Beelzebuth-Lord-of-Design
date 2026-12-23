# Film: a video made from code

## 1. Settle four facts

Who watches, where, with sound or without; the one sentence they should repeat afterwards; length and shape; what is real. If the brief is silent: 1920×1080 at 30 or 60 frames a second for a site or launch, 1080×1920 for a feed, 15–30 seconds. Use the product's real interface, words and numbers. Label anything invented.

## 2. Twin, then form

Write `twin.json` beside the project: `{"opens":"...","type":"...","moves":"...","ends":"..."}`. Then find what the film *is*: one continuous machine, one object that keeps becoming the next thing, one table filling up, one take that never cuts. Good forms carry an object across every cut, so the viewer follows one thing.

Test it silently: with the words hidden, does the picture still make the point?

## 3. Choose the engine

What the project already uses wins. Otherwise:

| The film is mostly | Engine | Note |
| --- | --- | --- |
| Interface, type, data, brand; many versions from data | **Remotion** | React. For-profit teams of four or more need a paid licence: tell the user, link remotion.dev/license |
| The same, with no browser at render time | **Kinetograph** | Takes Remotion's API |
| Equations, geometry, graphs, algorithms, proofs | **Manim** | Python. `Text` works alone; `MathTex` needs LaTeX installed |
| One short shot, or a look only CSS or WebGL gives | **HTML + frame capture** | Drive it with `render(t)`, never the clock |
| Joining, scaling, sound, captions, encoding | **FFmpeg** | The last step of all of them |

Mixing is fine: Manim renders the proof with transparency, Remotion sets the type, FFmpeg joins. Agree one frame rate and size first.

## 4. Plan on a clock

Make a table before code: `start frame | picture | words | what carries over | sound`. Fix these:

- **Frame 0 is already interesting** and already moving. It is also the thumbnail. No fade from black.
- **The point lands inside two seconds** on a feed, five on a site.
- **Vary the lengths.** A run of quick shots, then one that breathes. Equal beats feel like slides.
- **Reading time:** a third of a second a word, one second minimum. One place to read at a time.
- **Something changes** every two seconds or so: a cut, a consequence, a new scale. Drift is not change.
- **One loud moment**, past the middle, with a quieter beat right before it.
- **The end holds** still for a second, or matches frame 0 so it loops.

## 5. Build

- **A frame is a function of its number.** No clocks, timers, CSS transitions or unseeded random: they flicker or freeze when rendered. In Remotion use `useCurrentFrame`, `interpolate` with both ends clamped, `spring`, `random(seed)`; `<Sequence>` for time; `<OffthreadVideo>` or `<Video>` from `@remotion/media` for clips; `staticFile` for assets; load fonts before measuring text.
- **Manim:** one `Scene` per idea; `ReplacementTransform` and `TransformMatchingTex` so the same symbol travels; `ValueTracker` with `always_redraw` for live values; colour a quantity once and keep that colour; `self.wait()` after each new fact; `-ql` for drafts, `-qh` for the final, `-s` for one still.
- **Travel through cuts.** Match position, direction or shape across the cut, and let movement finish in the next shot.
- **Weight.** Overlap things: parts start and stop at different moments, big slower than small. Do not fade everything in and out. Use motion blur when something crosses over a tenth of the frame in one frame.
- **Type** is part of the picture: large (5–8% of frame height for a main line on wide, 7–10% on tall), short, masked or moved by the subject. One family.
- **Depth** from overlap, light, focus and scale, not from floating a card over a gradient.
- **Tall video:** keep words out of the top 12%, bottom 20% and right 15%, where apps draw their buttons.

## 6. Sound

Choose music before locking the cut and let its accents move the cuts. Give effects only to contacts that matter and leave some silent. A gap before the loud moment works better than a riser. Record each track's source and licence. Never use music you cannot name a licence for: deliver silent and say so.

## 7. Prove the hard part, then render

1. Stills of the first frame, the loud moment and the last. Fix composition here, where it is cheap.
2. A draft of the hardest five seconds with sound.
3. The full render: H.264, `yuv420p`, Rec.709 tags, `+faststart`, AAC 48kHz.
4. Then look:

```bash
node <skill-dir>/scripts/eye-film.mjs out.mp4 --out .eye
```

It finds blank openings, black gaps, frozen stretches, fast flashing, sound drift and bad loudness, measures the rhythm, and saves `sheet.png`. Tall video gets the unsafe zones drawn on. Fix the faults, then answer: which second would someone leave at? Cut it or give it a consequence. Which cell of the sheet could be from any other film? Redraw it.

It cannot hear a tune or read captions for sense. Say what a person should listen for.
