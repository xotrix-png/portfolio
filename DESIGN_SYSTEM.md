# Design system

Shared rules for Nikita's portfolio. All seven sections are built: Hero, Manifesto, Work, Services, Process, About, Contact. They share this system. Do not restyle Hero or Manifesto.

Future section chats: read this file first, then the block prompt.

## Audit — what exists, and where it differed from the brief

Verified against the source, not from memory.

| What | File | How to reuse |
|---|---|---|
| Root fonts, metadata, providers | `src/app/layout.tsx` | Fraunces italic (SOFT, opsz, latin + latin-ext), Inter Tight 300/400/500/600 (latin + cyrillic), JetBrains Mono 400/500 (latin + cyrillic), Cormorant Garamond italic 300 (latin + cyrillic). `LangProvider` wraps `LenisProvider` (native scroll only) and `SiteCursor`. `openGraph` title, description, `type: website`. `themeColor` `#ECE8E0`. No `metadataBase` until the production domain is known |
| Tokens, paper, cursor reset | `src/app/globals.css` | Colour and easing variables. `body::before` fibre z 60 opacity .18, `body::after` grain z 61 opacity .55, `mix-blend-mode: multiply`. Sections stay transparent. `overflow-x: clip` is on `html`, never on `body` |
| Page shell | `src/app/page.tsx` | One `<main>`. Sections are siblings with no gap: Hero, Manifesto, Work, Services, Process, About, Contact |
| Hero + Manifesto copy | `src/lib/dictionary.ts` | Flat `Dictionary`, `m…` keys for the manifesto. Leave it. New copy goes in `src/content/` |
| Scroll | `src/lib/lenis.ts` | Native browser scroll. The file name and `scrollToId` / `getLenis` exports stay so old imports keep working. `getLenis()` is always `null`. `scrollToId(id)` calls `scrollIntoView({ behavior: "smooth", block: "start" })`. Same-page `#` clicks do the same. Do not construct Lenis or any inertia scroll |
| Language | `src/components/LangProvider.tsx` | `useLang()` → `{ lang, setLang }`. Key `nikita-lang`. SSR `"en"` |
| Cursor | `src/components/cursor/SiteCursor.tsx` | One portal, z-index 9999, fine pointer only. Attribute API below. Do not add cursor code inside a section |
| Hero | `src/components/hero/Hero.tsx` | `<section id="hero">`. Own artboard scaler (do not migrate). Language buttons call `useLang`. Mailto and Telegram come from `src/content/links.ts` |
| Manifesto | `src/components/manifesto/Manifesto.tsx` | Own artboard scaler. `useLang()`. "Selected work" calls `scrollToId("work")` when `#work` exists |
| Desktop frame for new sections | `src/components/ui/Artboard.tsx` | Not used by Hero or Manifesto |
| Header / footer / type / reveal | `src/components/ui/` | `PageHeader`, `PageFooter`, `Em`, `SectionTitle`, `SlashLink`, `useReveal`, `useIsDesktop` |

### Where the brief and the code disagreed

1. **Artboard.** Both sections are a 1920×1080 frame (390×844 below 900) scaled with `documentElement.clientWidth / width`, and the section height is `artboard height × scale`. Both frames are always in the DOM. CSS shows one of them (`min-width: 900px`). There is no JS branch in the render. Hero also listens to `scroll` to refresh the frame rect for the mobile loupe, and calls `ScrollTrigger.refresh()` (rAF) only when the hero height changes. Its `ResizeObserver` watches `documentElement` so a scrollbar change rescales the page. Manifesto watches the section and the headline box, and refreshes ScrollTrigger on every window `resize`. It also copies the headline's offset box onto the text-lens layer. New sections use `Artboard`, which follows the Hero measure (clientWidth, documentElement observer, rAF refresh when height changes).

2. **Language.** Confirmed: it used to live in Hero state (`nikita-lang`, `documentElement.lang`). Manifesto polled every 400ms and also watched `lang` with a MutationObserver. That polling is gone. Both read `useLang()`.

3. **RU italics.** The dictionary is one flat type. Manifesto switches any non-`normal` word to Cormorant when `lang==="ru"` (class `isRu`), including the serif words. Hero switches the italic only through `.ruItalic` when `lang==="ru"`. The new `<Em>` follows the written rule instead: Cormorant only when the language is RU **and** the text contains Cyrillic. Latin "Nikita" stays Fraunces. Hero and Manifesto keep their own classes.

4. **Fonts.** As listed above. JetBrains Mono and Cormorant include a cyrillic subset. Fraunces is italic, axes SOFT and opsz, subsets latin and latin-ext.

5. **Cursor rings.** Modes were `none | link | photo | text | zoom | name`. The photo ring was not a continuous diameter. Hero scope, or radius ≥ 120, used a 256px class. Any other photo used 192px. A hero photo with radius under 120 (the mobile frame's 72) still got the 256px ring. Desktop hero 128 and manifesto 96 already equal `2 × radius`, so the new formula matches them. The under-120 hero case still uses the 256px ring. The text pill is still the hardcoded English `( read closer ) ×1.16`. It does not read `mLensPill`. Photo colour scale 1.1 is in Hero and Manifesto CSS. The cursor sets `transform: scale()` only when `data-lens-zoom` is present. `data-lens-radius` is still written into the mask in artboard pixels, and the on-screen ring uses that same number as a screen radius (unchanged).

6. **Scroll.** Lenis smoothing was removed on purpose: the wheel kept gliding after it stopped and the page read as jumping back into a pin. Anchors use the browser's own `scrollIntoView`. `scrollToId` is what button handlers call when the target exists.

7. **Roots.** Hero's root was `<main>` and `page.tsx` had no main. Hero is now `<section id="hero">` inside the single `<main>`.

8. **Links.** Nav hrefs are `#work`, `#services`, `#about`, `#contact`. Email is `nucleusdesigncom@gmail.com`. Telegram is `https://t.me/NucleusDesign`. A repo search for `NucleusDesing` hits only the kit notes that name the typo. No live URL was wrong.

9. **Hero footer.** The desktop "manifesto" link is written in the JSX for EN and RU. It does not use `dictionary.scroll`. Left as it was. The mobile footer uses `t.scrollMobile`.

## Do not

- No visual change to Hero or Manifesto. Same pixels, copy, and animation. Do not rename their files, classes, or data attributes.
- No new packages. `next`, `react`, `gsap` (ScrollTrigger), and `split-type` are enough. `lenis` may still be installed, but nothing may import it.
- No new colours, fonts, weights, or sizes. No pure white, pure black, or gradients.
- No Tailwind and no component library. CSS Modules.
- Do not build Work, Services, Process, About, or Contact in the foundation pass.
- No `setState` on pointer or scroll events.
- This Next.js is the version in `node_modules/next/dist/docs/`. Read the page you need before using a Next API.
- No string hard-coded in new JSX.
- `useIsDesktop()` never chooses markup.
- Do not set `overflow-x` on `body`.

## Tokens

In `src/app/globals.css`.

**Colour.** `--paper #ECE8E0` · `--ink #121211` · `--ox #7A1F1A` · `--mute #77726A` · `--line rgba(18,18,17,.16)` · `--line2 rgba(18,18,17,.32)` · `--body-soft #3C3A36` · `--hover-tint rgba(18,18,17,.045)` · `--ink-card-mute #9C968C` · `--ink-card-text #CFC9BE` · `--ox-on-ink #C46A60` · `--glass #F2EFE8`.

**Type roles.**

| Role | Spec |
|---|---|
| mono | JetBrains Mono 400, `var(--mono-size)` 13px, letter-spacing `var(--mono-track)` .05em, uppercase, `--body-soft`. `<b>` is `--ink`, weight 400. Was 11px / .07em / `--mute` |
| mono-sm | Same face, `var(--mono-sm)` 12px, letter-spacing `var(--mono-sm-track)` .05em (a .06em track becomes .042em). Index marks, pills, `(soon)` |
| mono-sup | `var(--mono-sup)` 16px, letter-spacing .05em, `--body-soft`. The small number beside a section title. Was 14px / .07em |
| ttl | Inter Tight 600, uppercase, letter-spacing -.04em, line-height .9. Display sizes are unchanged |
| em | Fraunces italic 300, `"SOFT" 50, "opsz" 144`, letter-spacing -.02em, not uppercase, `--ox`. The big hero name uses `"SOFT" 30` and is not this component. Small notes only: hero callout 22→25px, manifesto fig note 24→27px, contact colophon 16→18px, about pet caption 17→19px |
| body-lg | Inter Tight 400, 27px, line-height 1.4, letter-spacing -.012em, `--ink`. Unchanged |
| body-sm | Inter Tight 400, `var(--body-sm)` 18px (was 16), line-height `var(--body-sm-lh)` 1.45, `--body-soft`. Steps that were 15px are 17px; 15.5px are 17.5px |
| nav | Inter Tight 500, 17px (was 15). Hero "Let's talk" is 16px (was 14). Brand lockup 16px / italic name 24px (was 14 / 21) |
| slash link | Inter Tight 500, 20–22px. `/` is oxblood, weight 300, `font-size: 1.9em; line-height: 0; margin-right: .3em; vertical-align: -.18em`. `↗` is oxblood, weight 400. These display links are unchanged. Smaller row links (Behance / Live, hero slash row) are 17px, was 15 |
| tag/pill | 1px border, radius 100px, mono 12px, padding 5px 10px. "concept project" is outlined oxblood. Cursor pills are mono 13px / .05em |

Desktop sizes (artboard px): section titles **112 / em 136** · About **128 / 150** · Contact **200 / 236** (line-height .86, letter-spacing -.05em) · Manifesto text 94/112 (existing, leave it) · Work name 98 · Services row 86/96 · Process frame 50/54.

`SectionTitle` maps those pairs. Pass `em` when a size is not in the map. Contact's tighter tracking is a class on the title, not a new token.

**RU rule.** `<Em>` uses Cormorant Garamond italic 300, same size, when `lang==="ru"` and the children contain Cyrillic. Latin stays Fraunces in both languages.

## Grid

Desktop artboard 1920×1080.

- Side margin **64**. Title text starts at **x = 58**.
- **Header:** rule at `top: 64` (left 64, right 64). Labels at `top: 80`. Left `( NN — Section )` with parentheses in `--ox`. Centre `left: 50%; transform: translateX(-50%)`. Right `p. NN`.
- **Footer:** rule at `top: 992`. Labels at `top: 1016`. Right side `( NN — Next ) next ↓`.
- Title block around `top: 118–128`. Content from about `top: 272` (Work spread), `top: 316` (Process), or `top: 470` (Contact).
- Crop marks 18×18, 1px `--ink` corners (`.crop` + `.tl/.tr/.bl/.br`).
- Hairlines are `--line` or `--line2`.

### Page numbers

| Section | `id` | left label | right label | footer-right |
|---|---|---|---|---|
| Hero | `hero` | `( 00 — Index )` | `p. 01` | `( scroll ) ↓ — manifesto` |
| Manifesto | `manifesto` | `( 01 — Manifesto )` | `p. 02` | `( 02 — Selected work, 03 projects ) next` |
| Work | `work` | `( 02 — Selected work )` | `p. 03` | `( 03 — Services ) next ↓` |
| Services | `services` | `( 03 — Services )` | `p. 04` | `( 04 — Process ) next ↓` |
| Process | `process` | `( 04 — Process )` | `p. 05` | `( 05 — About ) next ↓` |
| About | `about` | `( 05 — About )` | `p. 06` | `( 06 — Contact ) next ↓` |
| Contact | `contact` | `( 06 — Contact )` | `p. 07` | none — this section has the real footer |

`PageHeader({ n: 2, label: "Selected work", right: "p. 03", center })` builds the left label. Pass the already-translated centre string (`Nikita — Портфолио, т. 01` in RU). The English centre is only the default.

`PageFooter({ left, next })` colours parentheses in `next` when `next` is a string.

## Motion

`--ease-out: cubic-bezier(.2,.7,.2,1)` · `--ease-inout: cubic-bezier(.6,0,.2,1)` · hover **.35s** · reveals **.7–1.1s** · GSAP `power3.out` / `power3.inOut` only · lens lerp **.14** · dot lerp **.2**.

Animate `transform` and `opacity` only, plus `clip-path` on reveals.

**z-index.** Content 1–10 · lens layers 20–24 · paper 60 and 61 · cursor 9999.

### `useReveal(ref)`

One call per new section. The ref is the section root.

- `[data-reveal]` — `opacity 0, y 24` → `opacity 1, y 0`, duration .8, `power3.out`, stagger .07.
- `[data-reveal="rule"]` — `scaleX` 0→1, `transform-origin: left`, 1s, `power3.inOut`.
- `[data-reveal="clip"]` — `clip-path` from `inset(0 0 100% 0)` to `inset(0)`, 1.1s, `power3.inOut`. Inner `img` scales 1.08 → 1 over 1.4s.
- ScrollTrigger `start: "top 75%"`, `once: true`.
- Hidden state is set in `useLayoutEffect` before paint, and only when JS runs and motion is allowed.
- `prefers-reduced-motion: reduce`: do nothing. Content stays visible.
- Do not animate anything that changes layout.

## Language

`LangProvider` is the only store.

- SSR and the first client render are `"en"`, so hydration matches.
- An effect then reads `localStorage["nikita-lang"]` and updates state, `document.documentElement.lang`, and storage.
- `setLang` writes all three, then `ScrollTrigger.refresh()` after `document.fonts.ready` (RU is longer).
- Hero's EN/RU buttons call `setLang`. Manifesto reads `lang`. No observer, no 400ms poll.
- New copy: `src/content/work.ts`, `services.ts`, `process.ts`, `about.ts`, `contact.ts`. Each exports `{ en, ru }` against one type.
- Case records for Work stay a separate file (`src/content/cases.ts` when that section is built). The seed is `cursor_pack_v2/content_seed/cases.ts`.
- `src/content/links.ts` exports `EMAIL`, `TELEGRAM = "https://t.me/NucleusDesign"`, `BEHANCE_PROFILE = "https://www.behance.net/nikitauxui"`.

## Scroll

`page.tsx` has one `<main>`. Sections have no margins between them. Paper is global, so there is no seam.

The page uses native scrolling. Same-page hash clicks and `scrollToId("work")` call `element.scrollIntoView({ behavior: "smooth", block: "start" })`, so the section top meets the viewport top. `prefers-reduced-motion: reduce` uses `behavior: "auto"`. Do not add Lenis back.

`useIsDesktop()` is `matchMedia("(min-width: 900px)")` via `useSyncExternalStore`. Effects and ScrollTriggers only.

## Cursor API

`SiteCursor` hit-tests with `elementFromPoint` + `closest`. Most specific wins:

`zoom` → `text` → `photo` → `preview` → `name` → `label` → `link`.

| Attribute | Behaviour | Used by |
|---|---|---|
| `data-lens="zoom"` | Circular magnifier, radius 80 (160px), scale ×2 of `data-zoom-src` | Hero thumbnails |
| `data-lens="text"` | Radius 90 (180px). Black mono pill `( read closer ) ×1.16` at centre + (0.55r, 0.75r). Ticks on the left and bottom | Manifesto headline |
| `data-lens="photo"` | Colour lens. Ring diameter is `2 × data-lens-radius` (screen px). Optional `data-lens-zoom` (default 1.1, applied only when the attribute is set, so Hero and Manifesto keep their CSS `scale(1.1)`). Optional `data-lens-pill`: black mono pill at centre + (0.6r, 0.85r). No pill if the attribute is absent | Hero portrait radius 128 (256px ring). Manifesto fig radius 96 (192px ring, tighter dashed halo). Work cover radius 200, zoom 1.1, with pill. About portrait radius 150, zoom 1.12, no pill |
| `data-lens="preview"` | Needs `data-preview-src` and `data-preview-label`. Glass circle radius 150, `--glass` fill, image `object-fit: cover` in a box 2.9r × 2r centred on the lens. Standard ring, dashed halo, oxblood centre dot. Black mono pill at centre + (0.55r, 0.85r). Lens lerp .14 | Work index rows |
| `data-lens="name"` | 160px ring. Drives the hero name mask | Hero name |
| `data-cursor-label` | The normal ring hides. The dot is 14px `--ox` with no paper halo. An oxblood pill follows: left 14px, top -10px, background `--ox`, colour `--paper`, radius 20px, mono 13px / .05em uppercase, padding 4px 10px, nowrap. The text is read from the attribute every frame (`open` → `close`, `click to copy email` → `copied ✓`) | Services, Process (`drag ↔`), Contact |
| `a`, `button`, `data-cursor="link"` | 48px ring | Ordinary links |

Fine pointer only. `prefers-reduced-motion: reduce` and coarse pointers hide the custom cursor. `[data-cursor-label]` keeps the native cursor in those cases.

Hero's narrow-window photo (radius 72, still inside `[data-lens-scope="hero"]`) keeps the old 256px ring class so that edge does not move.

## Narrow screens

Desktop first. Below **900px** new sections do not scale the artboard.

The only switch is `900px`. CSS writes `@media (min-width: 900px)`. `--bp-desktop` in `globals.css` records the same number. JS reads `DESKTOP_MQ` from `src/lib/breakpoints.ts` (`useIsDesktop`, hero and manifesto frame measure, manifesto and process pins). Do not add `768` or `1024` layout queries.

### Mobile scale

Tokens in `globals.css`, for layout below 900px. Desktop type stays on the tokens above. Later mobile passes consume these; they do not restyle the desktop artboards.

| Token | Value |
|---|---|
| `--m-pad` | 20px side padding |
| `--m-section-y` | `clamp(32px, 8vw, 56px)` section vertical rhythm |
| `--m-title` | `clamp(46px, 13.5vw, 64px)` |
| `--m-title-em` | `clamp(54px, 16vw, 78px)` |
| `--m-body` | `clamp(16px, 4.5vw, 17.5px)`, line-height `--m-body-lh` 1.42 |
| `--m-mono` | `clamp(9.5px, 2.6vw, 10px)` |
| `--m-link` | `clamp(16px, 4.4vw, 18px)` |

`clamp` keeps 320px on the small end and lets 430px open up toward the large end. Safe-area insets are `--sat` `--sar` `--sab` `--sal`. The phone menu locks scroll with `html.menu-open`, never `overflow` on `body`.

- `Artboard` is `display: none` under 900px by a media query. Both trees are in the server HTML.
- The mobile tree is a single column, 20px side padding, same fonts, colours, labels, and data. Hide it at `min-width: 900px`.
- Put the section `id` on the element that exists at every width. Use `<Artboard as="div">` inside that section.
- No horizontal scroll, nothing clipped, tap targets ≥ 44px, no custom cursor.
- `overflow-x: clip` on the section root. Never on `body`.
- Mobile polish is a later pass. `cursor_pack_v2/reference/mobile/` shows order and hierarchy.

## Components

| Component | Props | Notes |
|---|---|---|
| `Artboard` | `id?`, `as?: "section" \| "div"`, `w=1920`, `h=1080`, `className?`, `children` | Outer height = `h × clientWidth / w`. Inner frame has `data-cursor-frame`. Refresh ScrollTrigger on height change |
| `PageHeader` | `n?`, `label`, `right`, `center?` | Already-translated strings. See Grid |
| `PageFooter` | `left?`, `next?` | Rule at 992, labels at 1016 |
| `Em` | `children` | See RU rule |
| `SectionTitle` | `size=112`, `em?`, `sup?`, `children`, `className?` | Sup is mono 16px `--body-soft`, letter-spacing .05em, `margin-left: 18px`, `vertical-align: top`, `top: 14px` |
| `SlashLink` | `href`, `children`, `note?`, `external?`, `onClick?` | Optional mono note, e.g. `(coming soon)` |
| `useReveal` | `RefObject<HTMLElement \| null>` | See Motion |
| `useIsDesktop` | — | Effects only |

## Copy files

`src/content/work.ts`, `services.ts`, `process.ts`, `about.ts`, `contact.ts` hold the EN and RU strings for those sections (same keys, so the two languages cannot drift). Case records live in `src/content/cases.ts`. A new case is one object there plus a colour cover and a halftone cover in `public/covers/`. Hero and Manifesto copy stays in `src/lib/dictionary.ts`.
