# Cut: editing footage that was shot or recorded

**Originals are never changed.** Work in `edit/`, export to `exports/`. Keep the edit as a file you can rerun, such as `edit.json` (`clip, in, out, start, note`) plus the render command, so a note like "trim the third shot" changes one line.

## 1. Watch before cutting

1. `sense.mjs <folder>` lists size, shape, frame rate and sound for each clip. Look for mixed frame rates, sideways phone clips, and flat grey "log" or HDR colour, which must be converted to Rec.709 before grading.
2. Make a contact sheet of every clip (`eye-film.mjs <clip>`) and open it. Write one line a clip: what happens, best moment with its time, faults.
3. If anyone speaks, get a transcript with a time for every word (WhisperX, Whisper, or an installed companion). Cut from words, not guesses. No tool for it? Ask for a transcript, or say the cuts are by eye.

## 2. Find the form

The twin here is jump cuts, one-word captions, a zoom on every point, a stock riser. Look in the footage instead: a repeated gesture, a sound, an object, a question asked early and answered late. Write the story in three lines: what pulls them in, what turns, what they leave with. The best line often sits in the middle of the recording; open with it.

## 3. Cut

- **Sense first.** Remove false starts, repeats and throat-clearing. Prefer the last complete take. Never join half of one take to half of another in a way that changes what the person meant.
- **Leave the breath.** Cut 2–4 frames before a word and 4–8 after it. Keep a pause that means something.
- **Cut on movement**, or on the thought. A cut should show something new; if the size and angle barely change, use a real change, a cutaway, or no cut.
- **Let sound lead.** Bring the next shot's sound in a few frames early, or hold the last one over. Hard joins get a 5–10ms crossfade so they do not click.
- **To music,** land the *moment* on the beat, not always the cut. Hitting every beat is a metronome: hit the ones that matter.
- **Rhythm** follows the content: quick where it excites, long where a face is thinking.

## 4. Picture and words

- Balance first (exposure, white, skin), match neighbouring shots, then one gentle look across the whole film. Judge skin before anything.
- Do not enlarge past about 1.5×. Reframe for tall video by following the subject, not by cropping the middle.
- **Captions:** the words actually said, 1–2 lines, broken where the speaker breaks, readable without sound. Off faces and out of the unsafe zones (top 12%, bottom 20%, right 15% on tall). Style from the film's own world. Also supply an `.srt`.
- Drawn titles or graphics: load [film.md](./film.md) for that stage and export them with transparency.

## 5. Sound

Voice first: remove rumble below about 80Hz, reduce noise lightly, even out the level. Music sits well under speech and dips for it. Keep some room tone under cuts. Finish near −14 LUFS for feeds, −16 for talk (LUFS measures how loud it feels overall), with peaks under −1 dBTP. Measure first, then apply one fixed gain; automatic one-pass levelling makes the background swell in pauses.

## 6. Look at the export

```bash
node <skill-dir>/scripts/eye-film.mjs exports/final.mp4 --out .eye [--lufs -16] [--against reference.mp4]
```

Fix every fault. Open `sheet.png`, then full-size frames at the opening, each caption style, the riskiest join and the end. Confirm the speaker's meaning survived. State what was not heard by a person.

Offer the edit as `.otio` or `.fcpxml` if they will finish it in Resolve or Premiere, and say if that import was not tested. Do not change how a real person looks, or make them say what they did not say.
