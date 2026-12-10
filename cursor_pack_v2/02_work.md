# 02 — Block "WORK" (Selected work) — Paper Studio

Build the **Work section** and place it **directly below the Manifesto** in `page.tsx`. Prerequisite: prompt **01 (foundation)** is done. **Read `DESIGN_SYSTEM.md` and obey `.cursor/rules/portfolio-design-system.mdc` first.** Everything here must look like it was always part of Hero + Manifesto.

Order of work: **(1) inspect → (2) reuse → (3) build → (4) compare with the references → (5) report.**

## 0. Files in this kit

Attach these PNGs to the chat:
```
reference/desktop/02_work_a_spread01.jpg                ← screen A: title + spread 01
reference/desktop/02_work_b_spread02.jpg                ← screen B: spread 02 at rest
reference/desktop/02_work_b_spread02_HOVER-lens.jpg     ← same, lens developing the cover
reference/desktop/02_work_c_spread03_concept.jpg        ← screen C: spread 03 (concept, no live site)
reference/desktop/02_work_d_all-work-index.jpg          ← screen D: "/ All work" index
reference/desktop/02_work_d_all-work-index_HOVER-row.jpg← index with the preview lens
reference/FLOW_full_page_960_preview.jpg                ← where this block sits in the whole site
```
Optional (mobile hierarchy only): `reference/mobile/m_work_default.jpg`, `m_work_scrolled.jpg`.
Source of truth for any px not listed: `reference/mockups/W.html` (`?v=d&s=default`, `s=case&i=1`, `s=case&i=2&nolens=1`, `s=index`). It is a static artboard — you implement the **live** behaviour.

Images (copy into the project, keep names):
```
public_assets/covers/monterre.webp         monterre-ht.webp
public_assets/covers/mark-hollis.webp      mark-hollis-ht.webp
public_assets/covers/dolce-vita.webp       dolce-vita-ht.webp
   → /public/covers/        (colour cover + halftone cover, 2080×1440, 1.444:1; *-ht.webp has a transparent background with ink dots)
content_seed/cases.ts      → src/content/cases.ts   (data file; see §4)
```

## 1. Do not

- Do not restyle or touch Hero, Manifesto, `globals.css` tokens, or the shared components. Reuse `Artboard`, `PageHeader`, `PageFooter`, `SectionTitle`, `Em`, `SlashLink`, `useReveal`, `useLang`.
- No new colours, fonts, sizes, packages. No gradients, no shadows other than the lens ring.
- **No project name, link or caption hard-coded in JSX.** Everything is rendered from `cases` (`src/content/cases.ts`) and `src/content/work.ts` (`{en, ru}`). Adding a 4th case = one object in `cases.ts` + two image files, nothing else.
- Do not build the single-case pages (`/work/[slug]`). Clicking a cover or index row opens `live ?? behance` in a new tab (`rel="noopener noreferrer"`); if both are null the element is not a link.
- Do not make the three spreads pinned or horizontally scrolling. Normal vertical scroll, one 1080px screen each.
- No `setState` on pointer/scroll events.

## 2. INSPECT first, then reuse

Report to yourself where these live: the artboard helper (`Artboard`), `useReveal`, `useLang`, the **photo lens** implementation in `SiteCursor` (+ how `Manifesto.module.css` `.figColor` / `.figWrap[data-active]` use `--photo-lx/--photo-ly/--photo-lr` and `[data-lens-img]`), and the new `data-lens="preview"` / `data-lens-radius` / `data-lens-zoom` / `data-lens-pill` attributes from the foundation. **Do not write cursor code in this block** — only put the right data attributes on the right elements. If an attribute you need does not work, fix `SiteCursor` additively and tell me.

## 3. Files to add

```
src/content/cases.ts                    (from the kit, see §0)
src/content/work.ts                     ({en, ru} copy from §4)
src/components/work/Work.tsx            (section wrapper, id="work", picks desktop/mobile tree)
src/components/work/WorkSpread.tsx      (one spread; props: case, index, total, top, variant)
src/components/work/WorkIndex.tsx       ("/ All work" screen D)
src/components/work/WorkMobile.tsx      (simple column, <900px)
src/components/work/Work.module.css
src/components/work/useWorkScroll.ts    (optional: parallax + reveal wiring)
public/covers/*                         (from the kit)
```
+ `<Work />` under `<Manifesto />` in `page.tsx`. Manifesto's "Selected work ↓" link and the hero nav `#work` must now land on the top of screen A (`<section id="work">`).

Structure: `<section id="work">` containing **four stacked 1920×1080 artboards** (screens A, B, C, D, `as="div"`), then the mobile column. Give each spread an anchor id `work-monterre`, `work-mark-hollis`, `work-dolce-vita` (taken from `slug`) and the index `work-all`.

## 4. Copy — EN verbatim + RU

All mono text is uppercase via CSS (type it in normal case). Page header on **every** screen A–D: left `( 02 — Selected work )`, centre `Nikita — Portfolio, Vol. 01`, right `p. 03`.

| Key | EN | RU |
|---|---|---|
| header left | `( 02 — Selected work )` | `( 02 — Избранные работы )` |
| header centre / right | `Nikita — Portfolio, Vol. 01` / `p. 03` | `Nikita — Портфолио, т. 01` / `с. 03` |
| title A | `Selected <em>work</em>` + sup `(03)` | `Избранные <em>работы</em>` + sup `(03)` |
| intro A (mono, 2 lines) | `Featured cases — full spreads.` / `Everything else lives in <ox>/ all work</ox> below.` | `Ключевые кейсы — на полный разворот.` / `Всё остальное — ниже, в <ox>/ все работы</ox>.` |
| counter | `01 / 03` (current in ink, rest mute; total = number of featured cases) | same |
| fig caption (left) | `<b>Fig. 03.N</b> — {case.caption}` | `<b>Фиг. 03.N</b> — {case.caption}` |
| fig caption (right) | `halftone — hover to develop` / while developing `developed — full colour` | `растр — наведи, чтобы проявить` / `проявлено — полный цвет` |
| spec labels | `Niche` · `Scope` · `Built with` · `Done by` | `Ниша` · `Состав работ` · `Сборка` · `Автор` |
| "Done by" value | `Nikita <muted>— design & development, solo</muted>`; if `!hasDev`: `— design, solo` | `Nikita <muted>— дизайн и разработка, соло</muted>`; `!hasDev`: `— дизайн, соло` |
| links | `/ Behance ↗` (+ mono `(coming soon)` if `behance===null`) · `/ Live site ↗` · or, if `concept`, outlined tag `concept project` | `/ Behance ↗` (`(скоро)`) · `/ Живой сайт ↗` · тег `концепт-проект` |
| footer B left | `Next — <b>03 Dolce Vita</b> ↓` | `Далее — <b>03 Dolce Vita</b> ↓` |
| footer B right | `( scroll ) — then <ox>/ all work (03)</ox>` | `( листай ) — затем <ox>/ все работы (03)</ox>` |
| footer C left | `Next — <ox><b>/ all work (03)</b></ox> ↓` | `Далее — <ox><b>/ все работы (03)</b></ox> ↓` |
| footer C right | `( scroll ) — the full index` | `( листай ) — полный список` |
| title D | `<b>/</b> All <em>work</em>` + sup `(03)` | `<b>/</b> Все <em>работы</em>` + sup `(03)` |
| intro D | `The full index. New cases are added here first —` / `featured ones also get a spread above.` | `Полный список. Новые кейсы появляются здесь первыми —` / `избранные получают ещё и разворот выше.` |
| index head | `No.` `Project` `Niche` `Scope` `Links` | `№` `Проект` `Ниша` `Состав` `Ссылки` |
| index row links | `/ Behance ↗` (`(soon)`) · `/ Live ↗` · tag `concept` | `/ Behance ↗` (`(скоро)`) · `/ Сайт ↗` · тег `концепт` |
| ghost row | `04` · `Your project` · `Next case — slot open` · `Brand · Website · Store` · `/ Discuss a project ↗` | `04` · `Ваш проект` · `Следующий кейс — место свободно` · `Бренд · Сайт · Магазин` · `/ Обсудить проект ↗` |
| hint (serif 34px) | `hover a row — the lens previews the cover` | `наведи на строку — линза покажет обложку` |
| big link D | `/ Discuss a project ↗` | `/ Обсудить проект ↗` |
| footer D left | `Featured: <b>01–03</b> · full index: <b>03 projects</b>` | `Избранное: <b>01–03</b> · всего: <b>03 проекта</b>` |
| footer D right | `( 03 — Services ) next ↓` | `( 03 — Услуги ) далее ↓` |
| lens pill (cover) | `( hover ) developing — ×1.1` | `( наведи ) проявляется — ×1.1` |
| lens pill (index row) | `( preview ) {title} — open case ↗` | `( превью ) {title} — открыть ↗` |

Numbers: counters, "03", "(03)" and the `NN` padding come from `cases.filter(featured).length` / `cases.length` — never typed. The ghost row number is `cases.length + 1`. "Discuss a project" links go to `#contact` (Lenis scroll).
Case data (titles, niche, scope, built, links, RU) is in `src/content/cases.ts` — use it verbatim. Montérre's Behance is `null` for now; Mark Hollis and Dolce Vita Behance URLs are real; Dolce Vita has no live site (concept).

## 5. DESKTOP layout — 1920×1080 artboards (px as in `W.html`)

Margins 64. Header/footer from the foundation (`PageHeader`, `PageFooter`, footer rule `top:992`, labels `top:1016`). **Screen A has no footer** (the cover caption sits there).

**Screen A — title + spread 01** (`top` of spread **T = 272**)
| Element | Spec |
|---|---|
| Title | `left:58; top:118`, `SectionTitle` 112px, em 136px, sup `(03)` |
| Intro | `left:1180; top:132; width:420`, mono, line-height 1.7 |
| Counter | `right:64; top:132`, mono `<b>01</b> / 03` |
| Spread | see below, T=272 |

**Screens B, C — spreads 02 and 03** (**T = 148**): counter `right:64; top:104`; no title; footer as in §4.

**Spread (T = top)**
| Element | Spec |
|---|---|
| Cover | `left:64; top:T; width:1040; height:720; overflow:hidden`. Two stacked full-size images: halftone (`coverHt`, transparent, on paper) and, hidden under it, the colour `cover` revealed only inside the lens (see §6). `object-fit: cover`, `next/image` with real width/height (2080×1440), `sizes="1040px"`, `priority` only for the first spread |
| Crop marks | 18×18, at `(50, T-14)`, `(1100, T-14)`, `(50, T+716)`, `(1100, T+716)` (tl, tr, bl, br) |
| Caption row | `left:64; top:T+734; width:1040`, mono, `display:flex; justify-content:space-between` |
| Big number | `left:1172; top:T-10`, Fraunces italic 300 (em style, SOFT 50), **250px**, line-height .8, colour `--ox`: `01`, followed by small mono 13px `--mute` `/ 03` (`margin-left:10; vertical-align:top; position:relative; top:18`) |
| Name | `left:1180; top:T+250`, Inter Tight 600 uppercase, **98px**, letter-spacing -.045em, line-height .9 (`Montérre` renders `MONTÉRRE`) |
| Niche | `left:1180; top:T+352`, Fraunces italic em style (not oxblood, `--ink`), **40px**, lowercase of `niche` |
| Spec table | `left:1180; top:T+438; width:676; font-size:16px`. Rows: `display:grid; grid-template-columns:150px 1fr; border-top:1px solid --line; padding:11px 0 12px; align-items:baseline`. Label = mono; value = weight 500, letter-spacing -.005em, muted part weight 400 `--mute`. Last row also `border-bottom:1px solid --line`. Rows: Niche, Scope (`scope.join(" · ")`), Built with, Done by |
| Links | `left:1180; top:T+672; display:flex; gap:40px; font-size:21px; font-weight:500` — `SlashLink`s; `(coming soon)` = mono 10px `--mute`, margin-left 6; concept tag = 1px `--ox` border, `--ox` text, radius 100, padding 5px 10px, mono 10px, `align-self:center` |

**Screen D — "/ All work"**
| Element | Spec |
|---|---|
| Title | `left:58; top:128`, 112/136, `<b>/</b>` is ink (normal title char), sup `(03)` |
| Intro | `left:1180; top:142; width:520`, mono, line-height 1.7 |
| Table | `left:64; right:64; top:300`; columns `grid-template-columns: 90px 1.25fr 1fr 1.1fr 300px`; header row height 40, mono, no top border; each case row height **128**, `border-top:1px solid --line2`, `align-items:center`; last real row followed by the ghost row (`border-top:1px dashed --line2; border-bottom:1px solid --line2`) |
| Row cells | number: mono 12px `--ox`; project: Inter Tight 600 uppercase **56px**, -.04em; niche/scope: 15px `--body-soft`; links: right-aligned, `gap:26px`, 15px weight 500 |
| Hovered row | background `--hover-tint`; project name turns into Fraunces italic em style **66px** `--ox`, not uppercase, with `padding-left:22px` (transition .35s `--ease-out`) |
| Ghost row | name = outlined text (`color: transparent; -webkit-text-stroke:1px rgba(18,18,17,.35)`), cells `--mute` |
| Hint + link | hint: `left:64; top:900`, Fraunces italic 34px; big link: `right:64; top:906`, 21px weight 500 |

## 6. Interactions and animation

1. **Entrance** (use `useReveal`): per screen, on first entry — `data-reveal="rule"` header rule draws; title/intro/counter fade-up; cover `data-reveal="clip"` (clip-path from top + inner scale 1.08→1); then big number, name, niche, spec rows (stagger .07) and links. Crop marks fade in with the cover. Nothing replays on scroll back.
2. **Cover parallax**: the inner image pair moves `yPercent -3 → +3` across the screen's scroll range (`scrub: true`). Both layers (halftone + colour) move together. Off on reduced-motion and on touch.
3. **Lens on the cover (desktop, pointer: fine)**: put on the cover element `data-lens="photo" data-lens-radius="200" data-lens-zoom="1.1" data-lens-pill={t.lensPill}` and mark the colour image `data-lens-img`. Same masking pattern as Manifesto's `.figColor` (colour layer `opacity:0`, becomes visible with `[data-active]`, masked by a circle of `--photo-lr` at `--photo-lx/--photo-ly`, scaled 1.1 around the lens centre). The right caption text swaps to "developed — full colour" while active. Ring/ticks/dot/pill are drawn by the global cursor.
4. **Click** on the cover: opens `live ?? behance` (new tab). Cursor over the cover stays the lens.
5. **Index rows** (desktop): each row is a link (same target rule). On hover: row styles from §5; cursor shows the **preview lens**: `data-lens="preview" data-preview-src={case.cover} data-preview-label=…`. Leaving the table clears it. Ghost row: no lens, just the tint.
6. **Counter** `01 / 03` is static per screen (no scroll counter).
7. Links: arrow `↗` nudges `x +2px, y -2px` on hover (.25s). Normal link cursor ring from the existing system.
8. After language switch, call `ScrollTrigger.refresh()` once fonts are ready.

## 7. Narrow screens (<900px) — simple column, not the artboard

`WorkMobile`: side padding 20px. Order: header (label + `p. 03`) → title `Selected work` (46px / em 56px) → mono line → for each featured case: cover 350×242 (full width, aspect 1.444, halftone, **tap = develop colour** with a 0.6s crossfade, no lens), mono caption, big number 96px + `/ 03`, name 46px, niche italic 22px, 2-row spec (Scope, Built with, 13px), links 16px → `/ All work` list (name 28px, niche, links stacked) → ghost row. Follow `reference/mobile/m_work_*.png` for hierarchy. No horizontal overflow at 320–899px; images have explicit aspect ratio (no layout shift). No custom cursor, no parallax.

## 8. Reduced motion
No clip reveal, no parallax, no stagger: everything visible immediately. The colour cover still develops on hover/tap (fade only, no movement).

## 9. Acceptance checklist

- [ ] Hero and Manifesto unchanged; Work sits directly under the Manifesto; the Manifesto link and hero nav `#work` land on screen A.
- [ ] At 1920×1080 each screen A/B/C/D, scrolled so it fills the viewport, is pixel-close to its reference PNG (title, counters, spec rows, footers, numbers, crop marks; fonts and sizes identical).
- [ ] Hover on a cover: 400px lens (r=200) develops colour ×1.1, pill text matches; matches `..._HOVER-lens.png`.
- [ ] Hover on an index row: tint, italic oxblood name, preview lens with the cover + pill; matches `..._HOVER-row.png`. Ghost row has no preview.
- [ ] Changing `cases.ts` (e.g. add a 4th fake case) updates counters, index, numbering and ghost-row number without touching components. Remove the fake case after the test.
- [ ] EN verbatim; RU switches every string (including the muted "Done by" text, tags, footers) with no overflow; RU `Избранные` title fits on one line.
- [ ] Links: Montérre Live → `https://monttere.vercel.app`; its Behance shows `(coming soon)` and is not clickable; Mark Hollis and Dolce Vita Behance open the right gallery; Dolce Vita shows the `concept project` tag instead of Live.
- [ ] Mobile 390 and 600 wide: no horizontal scroll, covers don't jump, tap develops colour.
- [ ] Reduced motion works. No console errors, no hydration warnings, no new packages. `npm run build` + `npm run lint` pass.
- [ ] Final message: what you built, any deviation from the PNGs (with reason), and any change you had to make to shared code.
