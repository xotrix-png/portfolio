# 01 — FOUNDATION: lock the design system so the whole site feels like ONE site

You are working in Nikita's existing Next.js project (`C:\Users\user\Desktop\portfolio`, repo `xotrix-png/portfolio`).
Blocks **Hero** and **Manifesto** are built and approved. Five more blocks will be added later, each in its own chat: **Work, Services, Process, About, Contact**.
This task builds **no new visible section**. It prepares the shared system those five blocks will plug into, and fixes the few places where Hero and Manifesto do their own thing. After this task the site must look **pixel-identical** to before.

Order of work (mandatory): **(1) audit → (2) write `DESIGN_SYSTEM.md` + the Cursor rule → (3) small additive refactors → (4) verify nothing changed visually.**

---

## 0. Files in this kit

```
reference/current_repo/00_hero_1920.jpg                 ← hero as built
reference/current_repo/01_manifesto_end-state_1920.jpg  ← manifesto, fully read
reference/FLOW_full_page_960_preview.jpg                ← the WHOLE target site top→bottom (10 screens), attach this too
reference/desktop/*.png                                 ← screens of the remaining blocks (used by prompts 02–06)
reference/mockups/*.html                                ← static source of truth for px/type/copy (read-only)
public_assets/covers/*, public_assets/img/*             ← images for the next blocks (copy into /public in prompts 02 and 05)
content_seed/cases.ts                                   ← Work data (used in prompt 02)
```
Attach to the chat: `reference/FLOW_full_page_960_preview.jpg`, `reference/current_repo/00_hero_1920.jpg`, `reference/current_repo/01_manifesto_end-state_1920.jpg`.

## 1. Do not

- **No visual change** to Hero or Manifesto: same pixels, same copy, same animation. Any change to shared code must be additive or behaviour-neutral. Do not rename their files, classes, or data attributes.
- No new npm packages (`next`, `react`, `gsap` incl. ScrollTrigger, `lenis`, `split-type` are enough).
- No new colours, fonts, font weights or type sizes. Everything below already exists in the code or the mockups.
- No Tailwind, no UI kit, no component library. Keep CSS Modules, same as the existing sections.
- Do not build Work / Services / Process / About / Contact here.
- No `setState` on pointer/scroll events (refs, CSS variables, `gsap.quickSetter`/`quickTo` only).
- Next.js in this repo is a new version: before using any Next API read the relevant page in `node_modules/next/dist/docs/` (see `AGENTS.md`).

## 2. AUDIT first (read the code, then write the findings into `DESIGN_SYSTEM.md`)

Read these files and note exactly how each thing is done (do not paraphrase from memory):
`src/app/layout.tsx`, `src/app/globals.css`, `src/app/page.tsx`, `src/lib/dictionary.ts`, `src/lib/lenis.ts`, `src/components/LenisProvider.tsx`, `src/components/cursor/SiteCursor.tsx` + `.module.css`, `src/components/hero/Hero.tsx` + `.module.css`, `src/components/manifesto/*`.

Facts I already found (verify them; fix your notes if the code says otherwise):

1. **Artboard scaling.** Hero and Manifesto each build a **1920×1080** desktop frame (390×844 mobile frame below **900px**), absolutely positioned children in artboard px, and scale the whole frame with `transform: scale(documentElement.clientWidth / 1920)`; section height = `1080 × scale`. This is why the site looks identical at any width. Both components duplicate this logic.
2. **Language** is a `useState` inside `Hero` (`LANG_KEY = "nikita-lang"` in localStorage, `document.documentElement.lang` updated) and `Manifesto` **polls** `document.documentElement.lang` every 400 ms + a MutationObserver. There is no shared state. The EN/RU buttons exist only in the hero nav.
3. **Dictionary.** One flat `Dictionary` type in `src/lib/dictionary.ts` with `m…` keys for the manifesto. RU italics switch from Fraunces to **Cormorant Garamond** italic (same size) because Fraunces has no Cyrillic.
4. **Fonts** (`next/font/google`, already in `layout.tsx`): Fraunces (italic only, axes SOFT + opsz), Inter Tight (300/400/500/600, latin+cyrillic), JetBrains Mono (400/500), Cormorant Garamond (italic 300, RU only).
5. **Paper texture** is global: `body::before` (fibre, z 60) and `body::after` (grain, z 61), `mix-blend-mode: multiply`. Sections have transparent backgrounds. Keep it that way.
6. **Cursor.** One global `SiteCursor` (portal, `z-index 9999`, desktop `pointer: fine` only). Modes: `none | link | photo | text | zoom | name`, chosen by `elementFromPoint` + `closest("[data-lens='…']")`. Ring sizes for the photo lens are hard-coded (radius ≥120 → 256px ring, else 192px). There is **no** label-pill mode and no "preview" lens yet.
7. **Lenis** is wired once to GSAP (`lenis.ts`): `lenis.on('scroll', ScrollTrigger.update)`, `gsap.ticker.add`, `lagSmoothing(0)`. The `anchors` option is **not** enabled, so `href="#work"` links jump instantly; Manifesto's "Selected work ↓" calls `lenis.scrollTo("#work")`. Nothing has `id="work"` yet.
8. The Hero root element is `<main>`. `page.tsx` has no `<main>` of its own.
9. Hero nav links already point to `#work`, `#services`, `#about`, `#contact`; contact mailto is `nucleusdesigncom@gmail.com`; Telegram is `https://t.me/NucleusDesign` (correct spelling, keep).

## 3. Write `DESIGN_SYSTEM.md` (repo root) and `.cursor/rules/portfolio-design-system.mdc`

Create **both**. The `.mdc` rule must have `alwaysApply: true` so every future chat (the five block prompts) obeys it automatically. Put there the compact rules from §4–§9 below (tokens, type roles, grid, page-label system, cursor API, motion, language, "do not" list). `DESIGN_SYSTEM.md` is the longer version plus your audit results (a short table "what exists → file → how to reuse it"). Future prompts will say "read DESIGN_SYSTEM.md first".

## 4. Tokens (exact values — they already live in the mockups/code; consolidate them in `globals.css` as CSS variables, *adding* only what is missing)

**Colour** (existing): `--paper #ECE8E0` · `--ink #121211` · `--ox #7A1F1A` (oxblood accent) · `--mute #77726A` · `--line rgba(18,18,17,.16)` · `--line2 rgba(18,18,17,.32)` · `--body-soft #3C3A36`.
**Add:** `--hover-tint rgba(18,18,17,.045)` (hovered/open row background) · `--ink-card-mute #9C968C`, `--ink-card-text #CFC9BE`, `--ox-on-ink #C46A60` (text colours on an inverted ink card) · `--glass #F2EFE8` (lens glass).
No other colours. No pure white, no pure black, no gradients (the only "colour" besides oxblood is the photography).

**Fonts / roles** (variables exist: `--font-fraunces`, `--font-inter-tight`, `--font-jetbrains`, `--font-cormorant`):
| Role | Spec |
|---|---|
| **mono** (labels, captions, numbers) | JetBrains Mono 400, **11px**, letter-spacing **.07em**, uppercase, `--mute`; `<b>` inside = `--ink`, weight 400 |
| **display title** (`ttl`) | Inter Tight **600**, uppercase, letter-spacing **-.04em**, line-height **.9** |
| **em** (italic accent inside a title/sentence) | Fraunces italic **300**, `"SOFT" 50, "opsz" 144`, letter-spacing **-.02em**, **no** uppercase, colour `--ox`. (Big hero name uses `"SOFT" 30`.) |
| **body-lg** | Inter Tight 400, **27px**, line-height 1.4, letter-spacing **-.012em**, `--ink` |
| **body-sm** | Inter Tight 400, 15–16px, line-height 1.45–1.5, `--body-soft` |
| **slash link** (`/ Label ↗`) | Inter Tight **500**, 20–22px; the `/` is oxblood, weight 300, `font-size:1.9em; line-height:0; margin-right:.3em; vertical-align:-.18em`; the arrow `↗` is oxblood weight 400 |
| **tag/pill** | 1px border, radius 100px, mono 10–11px, padding 5px 10px (outlined oxblood for "concept project") |

Title sizes used on desktop (artboard px): section titles **112px** (em **136px**) · About **128/150** · Contact **200/236** (line-height .86, letter-spacing -.05em) · Manifesto text 94/112 (existing) · Work name 98 · Services row 86/96 · Process frame 50/54.
**RU rule:** inside `lang==='ru'` every `em` that contains **Cyrillic** switches to Cormorant Garamond italic 300, same size (exactly what Manifesto already does). `em` that contains only Latin (e.g. "Nikita") **stays Fraunces** in both languages.

**Grid / page frame (desktop artboard 1920×1080):**
- side margin **64px** everywhere (title text starts at x=**58** on purpose — optical alignment of the big caps);
- **page header**: 1px `--line` rule at `top:64` (left 64, right 64); mono labels at `top:80`: left `( NN — Section )` (parentheses in `--ox`), centre `Nikita — Portfolio, Vol. 01` (`left:50%; translateX(-50%)`), right `p. NN`;
- **page footer**: rule at `top:992`; mono labels at `top:1016`: left = context note or progress, right = `( NN — Next section ) next ↓`;
- section title block: `top:118–128`; content starts below ~`top:272` (Work spread 1) or `top:316` (Process strip) or `top:470` (Contact);
- decorative **crop marks**: 18×18px, 1px `--ink` L-corners (`.crop tl/tr/bl/br`);
- hairlines: always `--line` (light) or `--line2` (rows, lists).

**Page numbering** (labels must follow this table exactly):
| Section | `id` | left label | right label | footer-right "next" |
|---|---|---|---|---|
| Hero | `hero` | `( 00 — Index )` | `p. 01` | `( scroll ) ↓ — manifesto` |
| Manifesto | `manifesto` | `( 01 — Manifesto )` | `p. 02` | `( 02 — Selected work, 03 projects ) next` |
| Work | `work` | `( 02 — Selected work )` | `p. 03` | `( 03 — Services ) next ↓` |
| Services | `services` | `( 03 — Services )` | `p. 04` | `( 04 — Process ) next ↓` |
| Process | `process` | `( 04 — Process )` | `p. 05` | `( 05 — About ) next ↓` |
| About | `about` | `( 05 — About )` | `p. 06` | `( 06 — Contact ) next ↓` |
| Contact | `contact` | `( 06 — Contact )` | `p. 07` | — (last; has the real footer) |

**Motion tokens:** `--ease-out: cubic-bezier(.2,.7,.2,1)` · `--ease-inout: cubic-bezier(.6,0,.2,1)` · hover transitions **.35s** · reveals **.7–1.1s** · GSAP eases `power3.out` / `power3.inOut` only · lens lerp **.14**, dot lerp **.2** (existing). Only `transform` and `opacity` are animated (plus `clip-path` for reveals).
**z-index scale:** content 1–10 · lens layers 20–24 · paper overlays 60/61 (existing) · cursor 9999 (existing).

## 5. Shared components to create (new files only; `src/components/ui/`)

1. **`Artboard.tsx`** — extract the scaling logic that Hero/Manifesto duplicate. Props: `id?`, `as?: "section" | "div"`, `w=1920`, `h=1080`, `children`. It renders the outer box (`height = h × scale`, `width:100%`, `overflow:hidden`, transparent) and an inner absolute frame `w×h` with `transform: scale(s)`, `transform-origin: top left`, `data-cursor-frame`. Scale = `document.documentElement.clientWidth / w`, updated by `ResizeObserver` on `document.documentElement` and on `resize` (copy how `Hero.measureFrame` does it, including the scrollbar-width case), and calls `ScrollTrigger.refresh()` (debounced via rAF) when the height changes. Visible only at **≥900px** (`display:none` below via CSS media query — **no JS branching in render**, so SSR matches). Do **not** migrate Hero/Manifesto onto it (risk); only new blocks use it.
2. **`PageHeader.tsx`** / **`PageFooter.tsx`** — the rule + three mono labels from §4 (`PageHeader({ n: 2, label, right })`). They take already-translated strings. Positions are fixed px inside the artboard.
3. **`Em.tsx`** — `<Em>text</Em>` renders `<em>` with the em style from §4 and automatically adds the Cormorant class when `lang==='ru'` and the text contains Cyrillic.
4. **`SectionTitle.tsx`** — `<SectionTitle size={112} sup="03">Selected <Em>work</Em></SectionTitle>`; reproduces the `ttl` + `sup` pattern (mono 14px `--mute`, `margin-left:18px`, `vertical-align:top`, `top:14px`).
5. **`SlashLink.tsx`** — the "/ Label ↗" link, with optional trailing mono note ("(coming soon)").
6. **`useReveal.ts`** (+ `data-reveal` attribute convention) — one shared entrance animation, see §7.
7. **`useIsDesktop.ts`** — `matchMedia("(min-width: 900px)")`, only for effects/ScrollTriggers (never for choosing markup). Breakpoint **900** = what Hero/Manifesto already use.
Each component gets a tiny CSS Module; all values from §4.

## 6. Language: one source of truth

- Create `src/components/LangProvider.tsx` (client) + `useLang()` → `{ lang, setLang }`. SSR renders `"en"`; in an effect read `localStorage["nikita-lang"]` (same key), then keep `document.documentElement.lang` and localStorage in sync on change. Wrap the app in `layout.tsx` (inside `<body>`, around `LenisProvider`).
- Refactor **Hero**: replace its local `lang` state/`setLangPersist` with `useLang()` (keep the buttons, markup and classes unchanged). Refactor **Manifesto**: delete the MutationObserver + `setInterval` polling; use `useLang()`.
- New content goes in per-section files, **not** the big dictionary: `src/content/work.ts`, `services.ts`, `process.ts`, `about.ts`, `contact.ts`, each `export const x = { en: {…}, ru: {…} }` with a shared TypeScript type so EN and RU cannot drift. Leave `dictionary.ts` as it is.
- Rule for all future blocks: **no string is hard-coded in JSX**; every visible string comes from `{en, ru}`.
- After a language switch, call `ScrollTrigger.refresh()` after `document.fonts.ready` (RU text is longer).

## 7. Scroll, transitions, reveal (this is what makes sections feel connected)

- `page.tsx`: single `<main>`; sections are siblings with **no gaps and no margins between them**: Hero → Manifesto → Work → Services → Process → About → Contact. Hero's own root element becomes `<section id="hero">` (the element type changes, nothing else).
- Enable Lenis anchor scrolling: `new Lenis({ …existing, anchors: true })` (check the Lenis docs in `node_modules/lenis` for the exact option; if it is named differently use that). Keep the single GSAP ticker wiring. Hero's `#work/#services/#about/#contact` links then glide. Add `export function scrollToId(id)` in `lenis.ts` and use it in Manifesto's existing handler if you touch it.
- **Shared reveal** (`useReveal(ref)`), used by every new section:
  - Targets are elements with `data-reveal` inside the section. On first entry (ScrollTrigger `start: "top 75%"`, `once: true`): `gsap.fromTo(targets, {opacity:0, y:24}, {opacity:1, y:0, duration:.8, ease:"power3.out", stagger:.07})`.
  - `data-reveal="rule"` → the 1px rules instead animate `scaleX 0→1` (`transform-origin: left`, 1s, `power3.inOut`).
  - `data-reveal="clip"` → images reveal with `clip-path: inset(0 0 100% 0) → inset(0)` (1.1s, `power3.inOut`) plus inner image `scale 1.08 → 1` (1.4s).
  - Initial hidden state must be applied in `useLayoutEffect` **before first paint** (no flash), and **only when JS runs and motion is allowed**; with `prefers-reduced-motion: reduce` everything is simply visible.
  - Never animate anything that shifts layout.
- Sections never set their own background; the global paper + grain overlay runs continuously, so there are no visible seams.

## 8. Cursor: extend `SiteCursor` additively (Hero and Manifesto lenses must behave exactly as today)

Add a generic, attribute-driven API so new blocks need **no cursor code of their own**:

1. **Photo lens, any radius / zoom / pill.** `data-lens="photo"` already works. Add optional attributes: `data-lens-radius="200"` (ring diameter = 2×radius, currently only 256/192 exist — make ring size come from the attribute for any value), `data-lens-zoom="1.1"` (scale of the colour layer around the lens centre; default = today's value), `data-lens-pill="( hover ) developing — ×1.1"` (black mono pill like the manifesto one, positioned at `centre + (0.6r, 0.85r)`; none by default). Existing radii: hero 128, manifesto fig 96. New: Work cover **200** (zoom 1.1, pill), About portrait **150** (zoom 1.12, no pill).
2. **Preview lens** `data-lens="preview"` with `data-preview-src`, `data-preview-label`: a circular glass, radius **150**, following the pointer with lens lerp .14, showing that image `object-fit: cover` (image box 2.9r × 2r centred on the lens), standard lens ring + dashed halo + oxblood centre dot, black mono pill at `centre + (.55r, .85r)` with the label. Used by the Work index rows.
3. **Label mode** `data-cursor-label="open"` on any element: the normal ring disappears, the dot becomes **14px oxblood** (no paper halo), and an **oxblood pill** follows it: left 14px, top -10px, background `--ox`, colour `--paper`, radius 20px, mono 11px uppercase, padding 4px 10px, `white-space: nowrap`. The label text is read live from the attribute (so React can change `open`→`close`, `click to copy email`→`copied ✓`). Used by Services (open/close), Process (`drag ↔`), Contact (copy email).
4. Keep: touch devices/`prefers-reduced-motion` → no custom cursor; elements with the label attribute keep the native cursor then.
5. Hit-test order (most specific first): `zoom` → `text` → `photo` → `preview` → `name` → `label` → `link`.
Add all of this to the audit/`DESIGN_SYSTEM.md` as a table: attribute → behaviour → used by.

## 9. Mobile / narrow screens rule for every new block (decided now)

Desktop-first. Below **900px** the new sections do **not** use the scaled artboard. Each section renders a second, simple **single-column** tree (side padding 20px, same fonts/colours/labels, same data), shown/hidden by CSS media queries (`@media (min-width: 900px)` — same breakpoint as Hero/Manifesto). Requirements: no horizontal scroll, no overflow, nothing cut off, tap targets ≥ 44px, no custom cursor, hover effects replaced by tap where cheap. The exact mobile polish is a separate later pass; the 390px PNGs in `reference/mobile/` show the intended hierarchy and order. Add `overflow-x: clip` on the section roots (never on `body`, it clips the fixed cursor — see the comment in `globals.css`).

## 10. Housekeeping

- `grep` the whole repo for `NucleusDesing` (wrong spelling) and fix any hit → `NucleusDesign`. Email must be `nucleusdesigncom@gmail.com`. Create `src/content/links.ts` exporting `EMAIL`, `TELEGRAM = "https://t.me/NucleusDesign"`, `BEHANCE_PROFILE = "https://www.behance.net/nikitauxui"`. Make Hero import them instead of its local constants (same values).
- Move nothing else. Do not delete `PROMPT.md`, `README_RU.md`, `reference/`.
- Commit nothing. Leave `git` alone.

## 11. Acceptance checklist

- [ ] `npm run build` and `npm run lint` pass; no new dependencies in `package.json`.
- [ ] Hero and Manifesto compared at **1920×1080** and **390×844** against `reference/current_repo/*.png`: no visual difference (take before/after screenshots yourself and diff them).
- [ ] EN/RU switch in the hero changes Hero **and** Manifesto instantly (no 400 ms lag); reload keeps the language; `html[lang]` is correct.
- [ ] The Manifesto polling interval and MutationObserver are gone.
- [ ] `page.tsx` has exactly one `<main>`; Hero root is a `<section id="hero">`.
- [ ] Hero nav links glide to anchors (they simply have no target yet — fine).
- [ ] Hero lens, hero name circle, hero work-thumbnail zoom, manifesto photo lens and manifesto text lens all behave exactly as before.
- [ ] Temporary test page or Storybook-style route is **not** left behind (if you made one for testing, delete it).
- [ ] `DESIGN_SYSTEM.md` and `.cursor/rules/portfolio-design-system.mdc` exist and contain §4 (tokens + page-numbering table), §6 (language), §7 (reveal), §8 (cursor API), §9 (mobile rule) and the "do not" list from §1.
- [ ] Final message to me: (a) what you found in the audit that differed from my notes, (b) the list of new files, (c) the list of changed files with one line each, (d) anything you could not do.
