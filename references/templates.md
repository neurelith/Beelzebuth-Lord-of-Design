# Starter Templates — 7-Part Spec, 3 Pillars, Brief & Specimen Canvas

Compact starter scaffolds for Stage 1–2 of `/Beelzebuth-Lord-of-Design`.

---

## 1. `SPEC.md` Template (7-Part Design Spec)

```markdown
# 7-Part Design Spec

## 1. Overview
<1 paragraph: product, mood, surface feel, density, primary action.>

## 2. Parts (Wireframe Order)
`Nav -> Hero -> <Section 2> -> <Section 3> -> Pricing/CTA -> Footer`
*(Delete empty filler sections if no real facts exist.)*

## 3. Global Tokens (<=3 Core Colors, <=2 Fonts)
- **Background:** `#...` (`--bg`) | **Text:** `#...` (`--text`) | **Accent (<10%):** `#...` (`--accent`)
- **Display Font:** `<Expressive Face>` | **Body Font:** `<Clean Neutral Face>` | **Motion:** `--ease-out`

## 4. Locked Assets ("Use ONLY these assets")
- **Master Original:** `<path or code-only>`
- **Cutout / Variations:** `<paths or none>`

## 5. Section-by-Section Behavior
- **Hero:** <headline (~5 words, zero commas), action, state>
- **Interactive Parts:** <drawer/toggle/tab/swatch behavior + empty/error states>

## 6. Intro & Responsive Rules
- **Intro:** <entry motion in Polish phase; static in v1>
- **Mobile (`<800px` / `390px`):** Columns stack, icon rail collapses, drawers full-width, zero overflow.

## 7. Do-Not List
- No third-party logos, fake testimonials, device frames, purple/neon slop, unrequested stock icons, or cropped/recolored product shots.
```

---

## 2. `DESIGN.md` Template (`google-labs-code/design.md` Format, <150 Lines)

```markdown
---
name: <Project Name>
colors:
  primary: "#1A1C1E"
  secondary: "#6C7278"
  tertiary: "#B8422E"
  neutral: "#F7F5F2"
typography:
  h1:
    fontFamily: Instrument Sans
    fontSize: 3rem
  body-md:
    fontFamily: Instrument Sans
    fontSize: 1rem
rounded:
  sm: 6px
  md: 12px
spacing:
  sm: 8px
  md: 16px
---

# Project Design System

- **Mode:** Persuade | Operate | Read | Experience
- **Dials:** `DESIGN_VARIANCE: 7` | `MOTION_INTENSITY: 5` | `VISUAL_DENSITY: 4`
- **Tokens & Spec:** `styles/tokens.css` | `SPEC.md` | `REFERENCE-BRIEF.md`
- **Canvas:** `design-system.html` (or `taste/<slug>/index.html` / Paper / Figma)
- **Stack:** <Framework>, Tailwind v4, `@phosphor-icons/react` (`strokeWidth={1.5}`), <Motion/UI libs>

## Working Rules
1. All colors, fonts, spacing, radii, and z-indices come strictly from `styles/tokens.css`.
2. One PascalCase file per component under `components/`; extend via props, never clone variants.
3. Build `v1` static at `375px` & `1280px` with real copy; iterate via `v2`/`v3` (1 change type/pass).
4. All interactive controls implement `default`, `hover`, `focus-visible`, `active`, `disabled`, `loading`, `error`, `success`.
5. Lock approved changes back into `DESIGN.md` + `tokens.css`; fix root files before re-prompting.

## Avoid
- Purple/blue default gradients, unmotivated glassmorphism, hero pills, section eyebrows, `01/02/03` non-sequence badges.
- Nested cards, contrast `<4.5:1` (`<3:1` large), emoji UI icons, em dashes (`—`), AI filler copy, invented proof.
- `h-screen` (`min-h-[100dvh]`), `transition: all`, animating `width`/`height`/`top`/`left`.
```

---

## 3. `styles/tokens.css` Template *(Or auto-generate via `node <skill-dir>/scripts/sync-tokens.mjs DESIGN.md`)*

```css
:root {
  color-scheme: light dark;
  --bg: oklch(0.985 0.004 250);
  --surface: oklch(0.96 0.006 250);
  --surface-raised: oklch(0.995 0.002 250);
  --text: oklch(0.18 0.015 250);
  --text-dim: oklch(0.42 0.012 250);
  --border: oklch(0.87 0.008 250);
  --accent: oklch(0.54 0.17 255);
  --accent-ink: oklch(0.985 0.004 255);
  --ok: oklch(0.55 0.14 150);
  --warn: oklch(0.66 0.15 75);
  --err: oklch(0.55 0.19 28);

  --font-display: "Instrument Sans", system-ui, sans-serif;
  --font-body: "Instrument Sans", system-ui, sans-serif;
  --font-mono: ui-monospace, "JetBrains Mono", monospace;
  --text-hero: clamp(2.125rem, 4vw, 3.25rem);
  --text-h2: clamp(1.5rem, 2.5vw, 2.125rem);
  --text-h3: 1.25rem;

  --space-1: 0.25rem; --space-2: 0.5rem; --space-3: 0.75rem;
  --space-4: 1rem; --space-6: 1.5rem; --space-8: 2rem; --space-12: 3rem;
  --radius-control: 6px; --radius-card: 12px;
  --ease-out: cubic-bezier(0.23, 1, 0.32, 1);
  --dur-fast: 160ms; --dur-base: 240ms;
  --z-sticky: 20; --z-dropdown: 30; --z-modal: 40; --z-toast: 50;
}

[data-theme="dark"] {
  --bg: oklch(0.145 0.008 250);
  --surface: oklch(0.185 0.01 250);
  --surface-raised: oklch(0.225 0.012 250);
  --text: oklch(0.935 0.006 250);
  --text-dim: oklch(0.71 0.01 250);
  --border: oklch(0.29 0.01 250);
  --accent: oklch(0.67 0.16 255);
  --accent-ink: oklch(0.145 0.008 255);
}

html, body { margin: 0; background: var(--bg); color: var(--text); font-family: var(--font-body); overflow-x: clip; scrollbar-gutter: stable; }
:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; scroll-behavior: auto !important; }
}
```

---

## 4. `components/README.md` & `REFERENCE-BRIEF.md`

```markdown
# Component Inventory
| Component | Props | Interactive States | Data States | Source |
| :--- | :--- | :--- | :--- | :--- |
| `Button` | `variant, size, loading, disabled` | default, hover, focus-visible, active (`0.97`), disabled, loading | n/a | Verb + object labels |
| `Input` | `label, hint, error, disabled` | default, focus-visible, error, success, disabled | n/a | Label above; `aria-describedby` |
| `Card` | `tone, padding` | hover (if interactive) | loading, empty | Never nested |
| `Dialog` | `open, onClose, title` | focus-trap, Escape, return-focus | loading, error | Native `<dialog>` |
| `EmptyState` | `title, actionLabel, onAction` | focus-visible | empty | Action + real guidance |
```

```markdown
# Reference Brief
- **Product & Goal:** <1–2 sentences: what it does, audience, primary action> | **Mode:** <Persuade|Operate|Read|Experience>
- **5–10 Shipped References:** 1. `<Site>` (<pattern>) · 2. `<Site>` (<type/space>) · 3. `<Site>` (<states>) · 4. `<Site>` (<mobile>) · 5. `<Site>` (<CTA/copy>)
- **Signature Moment:** <focal hero element> | **Adopted:** <palette/type/density> | **Rejected:** <banned patterns>
```

---

## 5. `design-system.html` Single-Canvas Specimen Fallback

```html
<!doctype html>
<html lang="en" data-theme="light">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Design System Canvas v1</title>
  <link rel="stylesheet" href="./styles/tokens.css" />
  <style>
    .wrap { max-width: 1120px; margin: 0 auto; padding: var(--space-8) var(--space-6); display: grid; gap: var(--space-8); }
    .hdr { display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid var(--border); padding-bottom: var(--space-4); }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: var(--space-4); }
    .card { background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius-card); padding: var(--space-6); display: grid; gap: var(--space-3); }
    .chip { height: 40px; border-radius: var(--radius-control); border: 1px solid var(--border); }
    .btn { min-height: 44px; padding: 0 var(--space-4); border-radius: var(--radius-control); border: 1px solid var(--border); background: var(--surface-raised); color: var(--text); font: inherit; font-weight: 600; cursor: pointer; transition: transform var(--dur-fast) var(--ease-out); }
    .btn:active:not(:disabled) { transform: scale(0.97); }
    .btn.pri { background: var(--accent); color: var(--accent-ink); border-color: transparent; }
    .btn:disabled { opacity: 0.48; cursor: not-allowed; }
    .inp { min-height: 44px; padding: 0 var(--space-3); border-radius: var(--radius-control); border: 1px solid var(--border); background: var(--surface-raised); color: var(--text); font: inherit; }
    .inp[aria-invalid="true"] { border-color: var(--err); }
    dialog { border: 1px solid var(--border); border-radius: var(--radius-card); background: var(--surface-raised); color: var(--text); padding: var(--space-6); max-width: 400px; }
    dialog::backdrop { background: oklch(0.1 0 0 / 0.45); }
  </style>
</head>
<body>
  <main class="wrap">
    <header class="hdr">
      <h1 style="font-family:var(--font-display);font-size:var(--text-h2);margin:0;">Design System Canvas v1</h1>
      <button class="btn" type="button" id="themeBtn">Switch Theme</button>
    </header>
    <section class="grid">
      <div class="card"><div class="chip" style="background:var(--bg)"></div><code>--bg</code></div>
      <div class="card"><div class="chip" style="background:var(--surface)"></div><code>--surface</code></div>
      <div class="card"><div class="chip" style="background:var(--text)"></div><code>--text</code></div>
      <div class="card"><div class="chip" style="background:var(--accent)"></div><code>--accent</code></div>
    </section>
    <section class="card">
      <div style="font-family:var(--font-display);font-size:var(--text-hero);line-height:1.1;font-weight:700;">Display Hero Headline</div>
      <p style="max-width:65ch;color:var(--text-dim);margin:0;">Body copy capped at 65ch with verified WCAG AA contrast and consistent 4px rhythm.</p>
      <div style="display:flex;flex-wrap:wrap;gap:var(--space-3);">
        <button class="btn pri" type="button">Save changes</button>
        <button class="btn" type="button" id="openDlg">Open dialog</button>
        <button class="btn" type="button" disabled>Disabled</button>
      </div>
      <label style="display:grid;gap:var(--space-1);max-width:300px;">
        <span>Email</span>
        <input class="inp" type="email" value="invalid-email" aria-invalid="true" aria-describedby="e1" />
        <small id="e1" style="color:var(--err);">Enter a valid email address.</small>
      </label>
    </section>
  </main>
  <dialog id="dlg"><h3 style="margin-top:0;">Native Dialog</h3><button class="btn pri" type="button" id="closeDlg">Close</button></dialog>
  <script>
    const r = document.documentElement, d = document.getElementById("dlg");
    document.getElementById("themeBtn").onclick = () => { r.dataset.theme = r.dataset.theme === "dark" ? "light" : "dark"; };
    document.getElementById("openDlg").onclick = () => d.showModal();
    document.getElementById("closeDlg").onclick = () => d.close();
  </script>
</body>
</html>
```
