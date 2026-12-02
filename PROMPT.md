# Build the portfolio HERO only — Paper Studio B2

You are implementing the first screen of Nikita’s personal portfolio, **exactly** as designed. This folder is a self-contained starter kit. Work in this folder. Do **not** explore the web, do **not** invent a new look, do **not** add other pages or sections.

Your job: a Next.js app whose home page is this hero at `100svh`, pixel-close to the reference images, with a working lens, custom cursor, EN/RU toggle, paper grain, and a short load-in animation.

When you are done, run `npm run dev` and visually compare the desktop hero at 1920×1080 to `reference/hero_B2_paper_1920x1080.png`, and the mobile hero at 390×844 to `reference/hero_B2_paper_mobile_390.png`.

---

## 0. What is already here — use these, do not replace them

```
/reference/hero_B2_paper_1920x1080.png   ← primary visual target (desktop at rest)
/reference/hero_B2_paper_mobile_390.png  ← mobile visual target
/reference/B2hero.html                   ← exact desktop typography, px, copy, z-index
/reference/B2hero_mobile.html            ← exact mobile typography, px, copy
/reference/paper_base.css                ← palette, grain, fibre, shared utilities
/public/img/                             ← all images, already optimised (see §5)
/PROMPT.md                               ← this file
```

The two HTML files are **static artboards** (fixed 1920×1080 and 390×844, lens parked, no JS). They are the source of truth for layout, type, and copy. You must implement the **live** interactions specified in this prompt (cursor-following lens, lerp, touch wander, language toggle, live Bangkok time, load-in). At rest, before interaction, the screen must match the PNGs.

Do not redraw the portrait or regenerate the halftone. Use the provided files.

---

## 1. Do not

- Do not install any library other than those in §3 (`gsap`, `lenis`, `split-type`). No Framer Motion, no Three/OGL, no next-intl, no Lenis extra packages, no @gsap/react, no cursor libraries, no UI kits.
- Do not browse the web, search docs, or pull alternative fonts/images.
- Do not redesign, “improve,” restyle, or change composition, colours, copy, or photo crop.
- Do not build Manifesto, Work, Services, About, Contact, a case page, a preloader, or a real full-screen menu drawer. `MENU +` is a visual control only (button, no-op or `aria-expanded="false"`).
- Do not delete or overwrite `/public/img` or `/reference`.
- Do not put lens logic in React `setState` on every mousemove (this causes layout/render thrash).
- Do not use `clip-path` animation that is janky on the main thread if a CSS `mask-image: radial-gradient(...)` with CSS variables will do. Prefer the mask approach specified below.
- Do not show a placeholder email. Never render `hello@`, `your@email`, or `(placeholder)`.
- Do not add Behance to the hero visually (contact data is listed in §14 for links only).

---

## 2. Stack (locked)

- **Next.js App Router + TypeScript + CSS Modules** (no Tailwind — the layout is absolute/px-accurate; Tailwind preflight will fight the type).
- Fonts via `next/font/google` only: **Fraunces** (italic, light/variable, axes SOFT + opsz), **Inter Tight** (weights 500 and 600), **JetBrains Mono** (400 and 500).
- Fraunces does **not** cover Cyrillic. Also load **Cormorant Garamond** italic 300 from `next/font/google` and use it *only* for italic accent words when `lang="ru"`. Inter Tight and JetBrains Mono both have Cyrillic — use those for RU UI and body.
- Motion: **GSAP** (timeline on load). **SplitType** on the headline. **Lenis** initialised once on `<html>` for smooth scroll (the hero itself is `100svh`; that’s fine).
- Images: `next/image`. Priority + exact sizes for the portrait layers.

---

## 3. Setup commands

The folder may already contain `public/`, `reference/`, and markdown files (not empty). Keep those files.

If there is no Next app yet, from this folder run **exactly**:

```bash
npx create-next-app@latest . --typescript --app --src-dir --no-tailwind --eslint --import-alias "@/*" --use-npm
```

If the CLI warns that the directory is not empty, proceed in the current directory (`.` ) and **do not** overwrite `public/img` or `reference`. If it offers Tailwind, say no. If it offers a `src/` directory, say yes. App Router: yes. TypeScript: yes.

Then:

```bash
npm i gsap lenis split-type
```

Remove the default Next.js starter page, logo, and dummy CSS. Keep only what this prompt describes.

Then implement, then:

```bash
npm run dev
```

---

## 4. File structure to create

Create this and no more (names may vary slightly, but keep it this small):

```
src/app/layout.tsx              # fonts as CSS variables, lang, Lenis provider, metadata
src/app/page.tsx                # renders <Hero /> only
src/app/globals.css             # reset, :root palette, paper background, reduced-motion
src/components/hero/Hero.tsx    # markup + lens/cursor rAF + EN/RU + load-in
src/components/hero/Hero.module.css
src/lib/dictionary.ts           # EN/RU strings
src/lib/lenis.ts                # tiny Lenis init (client)
```

You may split a `useLens` hook or `Clock.tsx` if it stays local. Do not build a component library.

`layout.tsx` metadata: title `Nikita — Designer & Developer`, description `Independent designer and developer. Brands and websites that refuse to look like a template.`

---

## 5. Assets in `/public/img` (already provided)

All portrait files are **the same crop and the same pixel size: 1702×2560**. Do not resize them to different aspect ratios. The colour and both halftones must stay registered so the lens can reveal colour over the dots.

| File | Use |
|---|---|
| `portrait-color.webp` (RGBA, preferred) and `portrait-color.png` | Colour portrait (cut-out, transparent around the figure). This is the layer **inside the lens**. |
| `portrait-color.jpg` | Fallback, already composited on ink `#121211`. Use only if you cannot use the alpha webp/png. |
| `portrait-color-on-paper.jpg` | Same cut-out on paper; optional, not required in the layout. |
| `portrait-halftone.webp` / `portrait-halftone.png` | Ink-dot halftone, transparent background (paper shows through). Used for the **large faded portrait** behind/beside the black block (with a vertical fade mask). |
| `portrait-halftone-light.webp` / `portrait-halftone-light.png` | Light dots for use **on the black ink block**. |
| `work-01-monterre.jpg` (+ `.webp`) | Thumb 01, 640×480 |
| `work-02-mark-hollis.jpg` (+ `.webp`) | Thumb 02, 614×480 |
| `work-03-dolce-vita.jpg` (+ `.webp`) | Thumb 03, 614×480 |
| `paper-grain.svg` | Fine noise overlay (multiply, opacity .55) |
| `paper-fibre.svg` | Soft fibre overlay (multiply, opacity .18) |

Prefer the `.webp` where the browser allows it (`<Image />` will serve it).

---

## 6. Palette, type, shared tokens

From `reference/paper_base.css` — copy these exactly into `:root`:

```css
--paper: #ECE8E0;
--ink:   #121211;
--ox:    #7A1F1A;          /* oxblood accent */
--mute:  #77726A;
--line:  rgba(18,18,17,.16);
--line2: rgba(18,18,17,.32);
--body-soft: #3C3A36;      /* used for the 15.5px sub paragraph */
```

Page background is always `--paper`. Antialiased text. No rounded “card” chrome except the pill button (`border-radius: 100px`) and the status dot.

**Type roles**

- **Fraunces italic 300**, `font-variation-settings: "SOFT" 30, "opsz" 144` — the giant name “Nikita”, the word “refuse” / RU accent, “a different point of view”, nav wordmark.
- **Headline “refuse”** uses `"SOFT" 50, "opsz" 144` (see HTML).
- **Inter Tight 600**, `text-transform: uppercase`, `letter-spacing: -0.035em` — the headline “DESIGNS & BUILDS…”.
- **Inter Tight 500** — nav links, slash links, service items, work titles, “Let’s talk”.
- **JetBrains Mono 400/500**, `font-size: 11px` (desktop), `letter-spacing: 0.07em`, `text-transform: uppercase`, colour `--mute` — all captions, fig. labels, page numbers, status, footer. `b` inside `.mono` is `--ink`, weight 400.
- Slash mark `/` before links: Inter Tight 300, colour `--ox`, about `1.9em` of the link size, pulled down slightly (`vertical-align: -0.18em`, `margin-right: 0.3em`) as in `.sl b` in `paper_base.css`.

**Desktop type scale (artboard 1920×1080, do not “round” these):**

| Role | Size | Notes |
|---|---|---|
| Name “Nikita” | **344px**, line-height 1, letter-spacing **-0.035em** | Fraunces italic |
| Headline | **57px** / **70px** italic em, line-height **.96**, letter-spacing **-0.035em** | Inter Tight 600 |
| Sub paragraph | **15.5px**, line-height **1.55**, colour `#3C3A36` | Inter Tight 400 |
| Slash links under sub | **15px**, gap 34px | |
| Nav wordmark “Nikita” | **21px** Fraunces; “designer & developer” mono 11px | |
| Nav links | **15px**, gap **38px**; superscript 9px mono mute | |
| Let’s talk pill | **14px**, padding **7px 16px**, 1px ink border, arrow in oxblood | |
| Work titles | **13px** + 10px mono index in oxblood | |
| Work subtitle | **12px** mute | |
| Services items | **14.5px**, 10px mono index, padding 8px 0, bottom 1px `--line` | |
| “a different point of view” | **22px** Fraunces, line-height 1.08 | |
| Caption “×1.1” | 11px mono, colour `#ECE8E0` (sits on the black block) | |

Mobile scale is in §12.

---

## 7. Copy — English verbatim, plus RU dictionary

Render English by default. `EN / RU` in the nav is a client toggle that swaps every string below (simple `Record<'en'\|'ru', …>` in `dictionary.ts`, a `useState` lang, `document.documentElement.lang`). **Do not** install next-intl. Persist the choice in `localStorage` key `nikita-lang` if easy; default `en`.

Active language is **ink + visually bold**; the other is `--mute`. The slash between `EN` and `RU` is mute.

Use typographic apostrophes and dashes as written (`Let’s`, `—`).

### Desktop strings

| Key | EN (verbatim) | RU |
|---|---|---|
| brandRole | `designer & developer` | `дизайнер и разработчик` |
| navWork | `Work` | `Работы` |
| navWorkSup | `03` | `03` |
| navServices | `Services` | `Услуги` |
| navAbout | `About` | `Обо мне` |
| navContact | `Contact` | `Контакты` |
| openFor | `Open for projects` | `Открыт к проектам` |
| letsTalk | `Let’s talk` | `Давай поговорим` |
| pageIndex | `( 00 — Index )` | `( 00 — Титул )` |
| pageNum | `p. 01` | `с. 01` |
| vol | `Portfolio — Vol. 01 — 2026/27` | `Портфолио — т. 01 — 2026/27` |
| name | `Nikita` | `Nikita` |
| nameDef | `(n.) — independent` / `designer & developer` / `working worldwide` (three lines, last line oxblood) | `(сущ.) — независимый` / `дизайнер и разработчик` / `работает по всему миру` |
| h1a | `Designs & builds brands` | `Проектирует и собирает бренды` |
| h1b | `and websites that ` + italic `refuse` | `и сайты, которые ` + italic `отказываются` |
| h1c | `to look like a template.` | `выглядеть как шаблон.` |
| sub | `Branding, landing pages, multipage websites and e-commerce — from the first sketch to live code, for clients anywhere in the world.` | `Брендинг, лендинги, многостраничные сайты и e-commerce — от первого эскиза до живого кода, для клиентов в любой точке мира.` |
| linkWork | `see selected work` | `смотреть избранные работы` |
| linkDiscuss | `discuss a project` | `обсудить проект` |
| worksLabel | `( Selected work — 03 )` | `( Избранные работы — 03 )` |
| work1 | `Montérre` / `luxury brand website` | `Montérre` / `сайт люксового бренда` |
| work2 | `Mark Hollis` / `landscape architect` | `Mark Hollis` / `ландшафтный архитектор` |
| work3 | `Dolce Vita` / `natural vitamins` | `Dolce Vita` / `натуральные витамины` |
| svcLabel | `( Services )` | `( Услуги )` |
| svc1 | `Branding` | `Брендинг` |
| svc2 | `Landing pages` | `Лендинги` |
| svc3 | `Multipage websites` | `Многостраничные сайты` |
| svc4 | `E-commerce` | `E-commerce` |
| pov | `a different point of view` (two lines: `a different point` / `of view`) | `иная точка зрения` (two lines, naturally broken) |
| lensHint | `The lens develops colour — hover anything` | `Линза проявляет цвет — наведите на что угодно` |
| fig | `Fig. 01 — the author, developed` | `Фиг. 01 — автор, проявлен` |
| lpi | `halftone / 65 lpi` | `растр / 65 lpi` |
| scaleTag | `×1.1` | `×1.1` |
| email | `nucleusdesigncom@gmail.com` | same |
| telegram | `Telegram` | `Telegram` |
| scroll | `( scroll ) ↓ — manifesto` | `( листайте ) ↓ — манифест` |
| gmtPrefix | `GMT+7 —` | `GMT+7 —` |

Work indices `01` `02` `03` and service indices stay numeric.

### Mobile-only wording differences (use these on the 390 layout)

| Key | EN | RU |
|---|---|---|
| nameDefMobile | `(n.) — independent designer & developer` (one line) | `(сущ.) — независимый дизайнер и разработчик` |
| svc3short | `Multipage sites` | `Многостраничные` |
| lensHintMobile | `tap & hold — the lens develops colour` | `нажмите и держите — линза проявляет цвет` |
| figMobile | `fig. 01 — the author, developed` (lowercase “fig.”) | `фиг. 01 — автор, проявлен` |
| menu | `MENU +` | `МЕНЮ +` |
| scrollMobile | `( scroll ) ↓` | `( листайте ) ↓` |
| linkWorkMobile | `selected work` | `избранные работы` |
| linkDiscussMobile | `discuss a project` | `обсудить проект` |

Headline on mobile is the **same sentence** as desktop, but it wraps to four lines as in the reference (see §12). Do not invent a shorter headline.

---

## 8. Desktop layout — 1920×1080 measurements

Author the desktop hero as a **1920×1080 artboard** (see §13 for how it scales). Horizontal page margin is **64px**. Vertical rhythm matches `reference/B2hero.html` exactly.

### 8.1 Frame and layers (z-index)

From back to front, as in the HTML:

1. Paper background.
2. Large faded halftone portrait (`.photo`): `left: 1030px; top: 128px; height: 960px; width: auto` (intrinsic 1702×2560). `z-index: 1`. Mask it out toward the bottom with  
   `-webkit-mask-image: linear-gradient(#000 64%, transparent 78%); mask-image: …` so it dissolves into the paper, same as the mock.
3. Black ink block (`.block`): `left: 1190px; top: 178px; width: 500px; height: 652px; background: var(--ink); overflow: hidden; z-index: 2`. Inside it, the **light** halftone: `position: absolute; left: -160px; top: -50px; height: 960px; width: auto`.
4. Lens colour layer (see §10): `z-index: 4`.
5. Giant name “Nikita”: `left: 50px; top: 104px; z-index: 5` (intentionally slightly left of the 64px margin so the italic swash breathes).
6. Lens ring, dashed halo, oxblood crosshair ticks: `z-index: 6–7`.
7. Headline, sub, works, services, captions, crop marks: `z-index: 8–9`.
8. Custom cursor dot: `z-index: 10`.
9. Fibre overlay `z-index: 59`, grain overlay `z-index: 60`, both `pointer-events: none`, `mix-blend-mode: multiply`. Grain opacity **.55**, fibre opacity **.18**. Use `paper-grain.svg` and `paper-fibre.svg` as repeating backgrounds (400px and 900px tiles), same as `paper_base.css`.

Crop marks (18×18, 1px ink L-corners) at:

- tl `left: 1172px; top: 160px`
- tr `left: 1690px; top: 160px`
- bl `left: 1172px; top: 830px`
- br `left: 1690px; top: 830px`

### 8.2 Header

- `nav`: `top: 30px; left/right: 64px; height: 28px; display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; z-index: 30`.
  - Left: wordmark `Nikita` (Fraunces 21px) + `designer & developer` (mono).
  - Centre: `/ Work` + superscript `03`, `/ Services`, `/ About`, `/ Contact`. Gap 38px. The leading `/` is oxblood, weight 300.
  - Right, `justify-content: flex-end`, gap 30px: `EN / RU` · status pill (`6px` oxblood dot + `Open for projects`, mono, the word “Open for projects” in ink) · `Let’s talk ↗` pill.
- Hairline rule: `left/right 64px; top: 78px; height: 1px; background: var(--line)`.
- `( 00 — Index )` at `left: 64px; top: 90px`.
- `p. 01` at `right: 64px; top: 90px`.
- `Portfolio — Vol. 01 — 2026/27` at `left: 1190px; top: 128px` (sits on top of the photo block).

### 8.3 Name, definition, headline, sub

- Definition block (mono, line-height 1.7) at `left: 758px; top: 150px`, three lines, last line class oxblood: `working worldwide`.
- Headline at `left: 64px; top: 546px`. Three lines, typography in §6. Only the word **refuse** (RU: **отказываются**) is Fraunces italic oxblood at 70px, `text-transform: none`, `letter-spacing: -0.02em`.
- Hairline under the headline: `left: 64px; width: 1046px; top: 770px`.
- Sub paragraph at `left: 64px; top: 792px; width: 420px`. Under it, two slash links in a row, gap 34px, margin-top 22px: `/ see selected work` and `/ discuss a project`.
  - `see selected work` may be `href="#work"` (stub).
  - `discuss a project` and `Let’s talk` are `mailto:nucleusdesigncom@gmail.com`.

### 8.4 Selected work thumbs (desktop only; hidden on mobile)

- Container `left: 560px; top: 792px`.
- Label `( Selected work — 03 )` mono, then a row, gap 16px, margin-top 12px.
- Each thumb: image **150×112**, `object-fit: cover`. Default filter: `grayscale(1) contrast(1.05)`. The first item (Montérre) starts in colour (class `on`, `filter: none`). Hover/focus of a thumb switches that thumb to colour and may leave the others grayscale (Montérre stays colour if it was the default, or follow “the hovered one is colour”).
- Title line: `01` in mono oxblood 10px, then the name; subtitle 12px mute, `margin-top: 2px`.

### 8.5 Services column

- `right: 64px; top: 178px; width: 150px; text-align: right; z-index: 8`.
- Label `( Services )` mono, no bottom border, padding-bottom 8px.
- Four items, right-aligned, 14.5px, padding 8px 0, bottom border 1px `--line`. Index in mono oxblood 10px, margin-right 8px.

### 8.6 Editorial callout (right of the lens, fixed — does not chase the lens)

- SVG leader at `left: 1564px; top: 520px; width: 180; height: 120; z-index: 9`:
  `path d="M3 3 L46 3 L146 100"` stroke `#9C958A` width 1, fill none;
  circles `r=3` at `(3,3)` and `(146,100)` fill `#7A1F1A`.
- Copy at `left: 1724px; top: 610px; width: 150px`: Fraunces 22px “a different point of view”, then mono hint “The lens develops colour — hover anything”, `margin-top: 10px; line-height: 1.6`.

### 8.7 Fig. caption under the photo block

`left: 1190px; top: 858px; width: 500px; display: flex; justify-content: space-between`  
`Fig. 01 — the author, developed` (with “Fig. 01” in ink) and `halftone / 65 lpi`.

### 8.8 Footer

- Hairline `left/right 64px; top: 1018px`.
- Footer row `left/right 64px; top: 1036px; display: flex; justify-content: space-between; align-items: baseline`.
- Four items, all mono:
  1. Live time `GMT+7 — 21:59` (24-hour `HH:MM`, **Asia/Bangkok**, update at least every 15s). `font-variant-numeric: tabular-nums`. The hours/minutes are ink (`<b>`). Do **not** hardcode 21:59.
  2. `nucleusdesigncom@gmail.com` — `mailto:` link, mono ink, no underline.
  3. `/ Telegram ↗` — `https://t.me/NucleusDesign`, `target="_blank"`, rel noreferrer. Slash oxblood.
  4. `( scroll ) ↓ — manifesto` (the word `manifesto` in ink). This may be a stub anchor `#manifesto`.

---

## 9. Lens, ring, cursor (the signature interaction)

This is the Paper Studio “developing” loupe. At rest it must sit exactly where the reference PNG shows it (over the face, slightly toward the viewer’s right eye).

### 9.1 Default parked position (desktop artboard coordinates)

- Lens **centre**: `x = 1440`, `y = 438`.
- Radius **128px** (diameter 256px).
- Ring: `left: 1312px; top: 310px; width/height: 256px; border-radius: 50%; border: 1px solid #ECE8E0; box-shadow: 0 0 0 1px rgba(18,18,17,.4)`.
- Dashed halo: `::after` `inset: -14px; border-radius: 50%; border: 1px dashed rgba(236,232,224,.45)`.
- Oxblood crosshair ticks (1px thick, 12px long), centred on the lens:
  - vertical: `(1440, 286)` and `(1440, 578)`
  - horizontal: `(1288, 438)` and `(1580, 438)`
- Cursor dot at the same centre: **10×10** oxblood circle, offset `-5px`, `box-shadow: 0 0 0 3px rgba(236,232,224,.6)`.
- `×1.1` label at `left: 1600px; top: 296px`, colour `#ECE8E0`. This label may stay parked (editorial) or follow the ring’s top-right; parked is fine and closer to the mock.

### 9.2 Colour layer (must stay registered with the halftone)

The colour `<img>` uses **the same box** as the faded halftone: `left: 1030px; top: 128px; height: 960px; width: auto`. It sits in a layer above the black block.

Inside the lens the colour image is scaled **`transform: scale(1.1)`**. At rest, `transform-origin: 410px 310px` (this is the face, i.e. lens centre relative to the image box: `1440-1030 = 410`, `438-128 = 310`). When the lens moves, **update `transform-origin` to the current lens centre relative to that image box**, so the magnification is always around the point under the loupe.

### 9.3 Implementation (performance)

Use **one** wrapper over the hero (or over the photo stack) with CSS variables `--lx` and `--ly` (px, in the same coordinate space as the artboard, or in CSS pixels of the scaled frame — be consistent).

Recommended reveal (do this, not a heavy canvas):

```css
.lensColor {
  position: absolute;
  inset: 0;
  z-index: 4;
  pointer-events: none;
  -webkit-mask-image: radial-gradient(circle 128px at var(--lx) var(--ly), #000 99%, transparent 100%);
          mask-image: radial-gradient(circle 128px at var(--lx) var(--ly), #000 99%, transparent 100%);
  mask-repeat: no-repeat;
}
```

(A `clip-path: circle(128px at var(--lx) var(--ly))` is an acceptable alternative if mask aliasing is worse.)

The ring, dashed halo, ticks, and cursor are positioned from the same `--lx/--ly` (or from the lerped values you write to their `transform: translate3d(...)`).

**Animation loop:** a single `requestAnimationFrame` on pointer move. **Do not** `setState` every event.

- Read pointer position, convert into the 1920×1080 (or frame) space.
- Lerp: `cursor` easing **0.28** toward the pointer; `lens` easing **0.14** toward the pointer (the loupe slightly trails the dot — it should feel like glass, not a tight UI cursor).
- Write `--lx/--ly` and transforms via `element.style` or `gsap.quickTo`. No layout reads inside the loop other than a cached frame rect (recompute on resize).
- `will-change: transform` on the ring while moving; remove it after a second of rest.

`cursor: none` on the hero for fine-pointer devices so only the designed dot is visible. Restore the system cursor on native form fields (none here) and when `prefers-reduced-motion: reduce`.

### 9.4 Touch / coarse pointer (and mobile)

- No custom cursor (`cursor: none` off).
- Do not leave the lens dead. **Auto-wander**: a slow, idle motion around the default face position (small orbit, ~8–16s per loop, amplitude roughly 40–70px desktop / 24–40px mobile) so the colour quietly drifts across the face. Pause wander on touch.
- **Tap and hold / drag** moves the lens to the finger (mobile caption: “tap & hold — the lens develops colour”). Optional: while held, radius may ease to ~1.15×; release eases back and, after a beat, wander resumes.
- Radius on the mobile artboard is **72px** (diameter 144), default centre `278, 476` in 390×844 space. Ring at `206, 404`, size 144, dashed halo `inset: -9px`. The parked “cursor” in the mobile mock is a larger soft disc (34px, `background: rgba(122,31,26,.35)`, `border: 1px solid #ECE8E0`) — use that as the touch indicator, not the 10px desktop dot.

### 9.5 Reduced motion

If `@media (prefers-reduced-motion: reduce)`: no lerp, no wander, no load-in stagger, no scale breathing. Park the lens at the default position and leave it there. Do not hide the colour reveal (the parked lens must still show). Show the system cursor.

---

## 10. Load-in animation (GSAP + SplitType)

Play once on first paint, after fonts are ready (`document.fonts.ready`). Keep it restrained — this is a printed portfolio, not a marketing splash. Total ~1.4s.

Suggested timeline (seconds from 0):

| Time | What | How |
|---|---|---|
| 0.00 | Hero is painted in paper colour; type and photo start at `opacity: 0` (except the paper itself). Avoid a flash of unstyled Next.js chrome. | |
| 0.10 | Grain + fibre fade to their final opacities | 0.6s |
| 0.18 | Nav, index label, page number, top rule | fade + 8px down, 0.5s |
| 0.32 | Name “Nikita” | opacity + slight `translateY(16px)→0`, 0.9s, ease similar to `power3.out` |
| 0.46 | Ink photo block + both halftone layers | opacity + scale `1.04 → 1`, 0.8s |
| 0.62 | Headline: SplitType by **lines** (three lines desktop / four mobile). Stagger **0.08s**, each line 0.7s, `y: 24 → 0`, opacity 0→1. The italic word must stay in the line, not jump. | |
| 0.92 | Sub, slash links, works, services, definition, callout, fig. caption, crop marks | fade 0.5s, slight stagger 0.04s |
| 1.12 | Lens ring, ticks, colour mask, cursor, `×1.1` | opacity 0→1, ring scale `.86 → 1`, 0.5s |
| 1.28 | Footer | fade 0.4s |

Do not bounce, flip, or blur. If `prefers-reduced-motion`, skip to the final state immediately.

---

## 11. Hover / interactive states (desktop)

- **Let’s talk** pill: hover fills `--ink`, text and arrow become `--paper`. 150–200ms ease.
- **Nav / slash links**: keep the oxblood slash; the word darkens to ink (it already is) or slightly tightens tracking; underline is not required. `cursor` may be none (the custom dot is enough) but the target must stay a real `<a>`.
- **Work thumbs**: grayscale → colour on hover as in §8.4. No lift bigger than 2px; no drop shadow.
- **EN / RU**: clickable, instant swap, no page reload.
- **Email / Telegram**: underline or colour change is optional and must stay typographic, not blue.
- Do **not** run a second lens over the work thumbs in this task. Thumbs use the simple grayscale/colour hover only. The sentence “hover anything” is editorial; the loupe is for the portrait.

---

## 12. Responsive rules

### Desktop / laptop (1920, 1440, 1280)

Do **not** re-author a different composition for 1440 and 1280. Build one **1920×1080** frame and **uniformly scale** it to the viewport:

```css
.hero { width: 100%; height: 100svh; overflow: hidden; background: var(--paper); }
.frame {
  width: 1920px;
  height: 1080px;
  transform-origin: top left;
}
```

On resize (and on load), set  
`scale = Math.min(vw / 1920, vh / 1080)`  
and `transform: scale(s)`, and centre the frame in the viewport (paper shows as letterboxing if the aspect is not 16:9). This keeps typography and the lens registered.

Apply this from a `min-width: 900px` (or `pointer: fine` and viewport ≥ 900) breakpoint upward, including 1280, 1440, and 1920.

At a true 1920×1080 window, scale is 1 and the page must match `reference/hero_B2_paper_1920x1080.png` within a few pixels (grain will never be sample-identical; layout, type, and photo must be).

### Mobile (target 390×844, also 360–430 wide)

Use the **mobile composition** in `reference/B2hero_mobile.html` and `reference/hero_B2_paper_mobile_390.png`, not a scaled desktop. Author a **390×844** frame and scale by `vw/390`, height `100svh`, contain/centre the same way. Safe-area padding may be added *outside* the frame, not by shifting internal px.

Key mobile measurements (after the overrides in the HTML):

- Side margin **20px**. Nav `top: 22px; left/right: 20px`: wordmark only (no “designer & developer”), `EN / RU`, and `MENU +` pill (`JetBrains Mono` 10.5px, letter-spacing .08em, padding 7px 12px, 1px ink border, radius 100px). `MENU +` is visual only.
- Rule at `top: 62px`, left/right 20px.
- `( 00 — Index )` at `left: 20px; top: 72px`, 9px mono; `p. 01` at `right: 20px; top: 72px`.
- Name `left: 14px; top: 80px; font-size: 150px`.
- Definition one line, `left: 22px; top: 222px`, 9.5px mono.
- Headline `left: 20px; top: 247px; width: 360px; font-size: 24.5px`; italic `refuse` at **29px**. It wraps like the reference:
  `DESIGNS & BUILDS BRANDS AND` / `WEBSITES THAT *refuse* TO LOOK` / `LIKE A TEMPLATE.`
- Ink block: `left: 150px; top: 336px; width: 240px; height: 330px`.
- Faded halftone: `left: 90px; top: 311px; height: 480px; z-index: 1`, mask `linear-gradient(#000 55%, transparent 88%)`.
- Light halftone *inside* the block: `left: -60px; top: -25px; height: 480px`.
- Colour lens image: same box as the faded photo, `transform-origin` at rest `188px 165px` (`278-90`, `476-311`).
- Lens default `circle(72px at 278px 476px)`. Ring `left: 206px; top: 404px; 144×144`.
- Left of the photo, `left: 20px; top: 372px; width: 120px`: compact services list (mono 9px label, ink 9–10px items, short “Multipage sites”), then Fraunces 17px “a different / point of view”, then 9px mono tap-and-hold hint.
- Crop marks: tl `140, 326`; bl `140, 658` (tr hidden).
- Fig. caption `left: 150px; top: 676px`, 9.5px, ink: `fig. 01 — the author, developed`.
- Slash links `left: 20px; top: 742px`, 15px, one row: `/ selected work` and `/ discuss a project`.
- Footer `left/right: 20px; bottom: 22px`: oxblood dot + `open for projects` (ink) on the left, `( scroll ) ↓` on the right.
- **No** work thumbs, **no** giant right-hand services column, **no** “Portfolio — Vol. 01” line, **no** email/Telegram in the mobile footer (they live on desktop; do not invent a third mobile footer).

---

## 13. Accessibility and performance

- Real `<header>/<nav>`, `<main>`, `<a>`, `<button>` for the language toggle. Headline is a single `<h1>` with an `<em>` inside.
- Grain, fibre, crop marks, decorative SVG, and the lens ring are `aria-hidden`.
- Keyboard: links and the language buttons must be reachable; provide `:focus-visible` (1px ink or oxblood outline, offset 3px). Do not trap tab.
- `prefers-reduced-motion` as in §9.5 and §10.
- `next/image` for the portrait layers and thumbs: set `width`/`height` (1702×2560 and the thumb pixel sizes), `priority` on the three portrait layers, `sizes` appropriate to the rendered box (~638px wide at 1920 for the 960px-tall portrait). Quality ~80–90. Do not lazy-load the hero portraits.
- No layout thrash: cached bounding rect, rAF writes only, no `setState` on mousemove.
- Fonts: `display: 'swap'` or `'block'`; include `cyrillic` subsets on Inter Tight, JetBrains Mono, and Cormorant Garamond. Fraunces: `latin` + `latin-ext`.
- Hide overflow on the hero so scaled frames do not scroll horizontally.

---

## 14. Contacts (use these, nowhere else)

- Email: **nucleusdesigncom@gmail.com** (`mailto:`)
- Telegram channel: **https://t.me/NucleusDesign**
- Behance: **https://www.behance.net/nikitauxui** (do not add a Behance link on the hero; listed for completeness)
- Timezone for the clock: **Asia/Bangkok (GMT+7)**

---

## 15. Acceptance criteria

Check all of this before you stop:

- [ ] `npm run dev` runs with no errors. Home page is only this hero, `100svh`, paper background, no default Next.js starter artefacts.
- [ ] At a 1920×1080 viewport, the layout is pixel-close to `reference/hero_B2_paper_1920x1080.png` (spacing, type size, photo crop, crop marks, services column, three thumbs, footer).
- [ ] At 390×844, the layout is pixel-close to `reference/hero_B2_paper_mobile_390.png`.
- [ ] At 1440 and 1280 the **same** desktop composition is uniformly scaled, nothing overlaps or overflows.
- [ ] Colour and halftone stay registered: moving the lens reveals the **same** face, not a shifted one. Scale inside the lens is 1.1 around the loupe centre.
- [ ] Resting lens sits on the face (desktop 1440,438 r=128; mobile 278,476 r=72), with ring, dashed halo, and oxblood ticks as specified.
- [ ] Desktop: custom oxblood cursor; lens trails with lerp. Mobile/touch: no fake cursor; wander + tap-and-hold/drag.
- [ ] Paper grain + fibre are visible, subtle, multiply, non-interactive.
- [ ] Load-in plays once, ~1.4s, restrained. Reduced-motion skips it.
- [ ] `EN / RU` switches every visible string to the dictionary in §7. Default EN. Italic RU words use Cormorant Garamond, not tofu.
- [ ] Footer email is `nucleusdesigncom@gmail.com`, Telegram goes to `t.me/NucleusDesign`, clock is live GMT+7. No placeholder copy anywhere.
- [ ] First work thumb (Montérre) is in colour; the other two start grayscale and colour on hover.
- [ ] `Let’s talk` and “discuss a project” are mailto links. Nav links may be stub hashes (`#work`, `#services`, `#about`, `#contact`).
- [ ] Only the allowed libraries are in `package.json`.
- [ ] No horizontal scrollbar, no layout jank while moving the lens.

---

## 16. How to verify

1. `npm run dev`
2. Open `http://localhost:3000`.
3. Set the viewport to **1920×1080** (devtools device or a full-screen window). Compare side-by-side with `reference/hero_B2_paper_1920x1080.png`. Fix any typography or spacing drift.
4. Move the mouse over the portrait: the loupe must follow with a short lag, colour must be sharp and aligned, ring and ticks travel with it.
5. Toggle **RU**, confirm headline, nav, footer, and captions. Toggle back to EN and confirm it matches the reference strings exactly.
6. Resize to 1440 and 1280: composition unchanged, just scaled.
7. Set the viewport to **390×844**. Compare with `reference/hero_B2_paper_mobile_390.png`. Confirm tap-and-hold / wander, no custom cursor, no work-thumb row.

Build this in one pass from this prompt and the files in `/reference` and `/public/img`. Do not wait for further instruction.
