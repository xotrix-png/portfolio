# 05 — Block "ABOUT" (Hi, I'm Nikita) — Paper Studio

Build the **About section** and place it **directly below Process** in `page.tsx`. Prerequisites: prompts **01–04** are done. **Read `DESIGN_SYSTEM.md` and obey `.cursor/rules/portfolio-design-system.mdc` first.** Same site, same system.

Order of work: **(1) inspect → (2) reuse → (3) build → (4) compare with the references → (5) report.**

## 0. Files in this kit

Attach to the chat:
```
reference/desktop/05_about_default.jpg            ← at rest (halftone portrait, halftone pets)
reference/desktop/05_about_HOVER-photo-lens.jpg   ← pointer on the portrait: 300px lens develops colour
reference/desktop/05_about_HOVER-pet.jpg          ← pointer on a pet: that photo becomes colour
reference/FLOW_full_page_960_preview.jpg          ← where this block sits in the whole site
```
Optional (mobile hierarchy): `reference/mobile/m_about_default.jpg`, `m_about_scrolled.jpg`.
Source of truth for px: `reference/mockups/AB3.html` (`?v=d&s=default`, `s=lens`, `s=default&pet=sm`).

Images (copy into the project, keep names):
```
public_assets/img/about-portrait-halftone.webp   about-portrait-color.webp          (1240×1550; halftone has a transparent background)
public_assets/img/about-pet-halloween-ht.webp    about-pet-halloween-color.webp     (600×750)
public_assets/img/about-pet-siamese-ht.webp      about-pet-siamese-color.webp
public_assets/img/about-pet-tortie-ht.webp       about-pet-tortie-color.webp
   → /public/img/
```
(The three pets, in order: **halloween** = Nikita himself with Halloween makeup, taking a mirror selfie; **siamese** cat; **tortie** cat. Filenames use `ht` for halftone.)

## 1. Do not

- Do not touch Hero, Manifesto, Work, Services, Process or shared components/tokens. Reuse the foundation components and the cursor API (`data-lens="photo"` with `data-lens-radius`, `data-lens-zoom`).
- No new colours, fonts, sizes, packages. Do **not** invent facts, numbers, a skills list or "years of experience" — the copy below is final.
- Do not add a contact form or extra links here. No strings in JSX (`src/content/about.ts`, `{en, ru}`).
- No `setState` on pointer events.

## 2. INSPECT first, then reuse
Find: the photo-lens pattern (`Manifesto.module.css` `.figColor`, `.figWrap[data-active]`, `[data-lens-img]`, `--photo-lx/ly/lr`), `Artboard`, `PageHeader/Footer`, `Em`, `SlashLink`, `useReveal`, `useLang`. The portrait uses the **same** lens mechanism as the Manifesto's Fig. 02 and the Hero portrait — only radius and zoom differ.

## 3. Files to add
```
src/content/about.ts
src/components/about/About.tsx          (section id="about": desktop artboard + mobile tree)
src/components/about/AboutPet.tsx       (one pet card)
src/components/about/About.module.css
public/img/*                            (from the kit)
```
+ `<About />` under `<Process />` in `page.tsx`. Hero nav `#about` lands on its top.

## 4. Copy — EN verbatim + RU

| Key | EN | RU |
|---|---|---|
| header left / right | `( 05 — About )` / `p. 06` | `( 05 — Обо мне )` / `с. 06` |
| title | `Hi, I’m <em>Nikita</em>` | `Привет, я <em>Nikita</em>` (the em stays Latin → stays Fraunces) |
| paragraph 1 | `Independent designer & developer. I design everything <em>by hand</em> in Figma and build it myself — in Tilda, Framer or code. I’m also a design curator who teaches other designers Figma, and the founder of <em>Nucleus Design</em> studio.` | `Независимый дизайнер и разработчик. Я рисую всё <em>вручную</em> в Figma и сам собираю — на Tilda, Framer или коде. Ещё я куратор по дизайну: учу других дизайнеров Figma, и основатель студии <em>Nucleus Design</em>.` |
| paragraph 2 | `Outside the screen: two cats, new cities, and a job I <em>genuinely love</em>.` | `Вне экрана: два кота, новые города и работа, которую я <em>по-настоящему люблю</em>.` |
| fig caption | `Fig. 06 — hover to develop` / while the lens is on: `Fig. 06 — developed under the lens` | `Фиг. 06 — наведи, чтобы проявить` / `Фиг. 06 — проявлено под линзой` |
| "( Off the screen )" | `( Off the screen )` | `( Вне экрана )` |
| pet captions | `Oct 31 — a little makeup` · `The Siamese — chief art director` · `The tortie — quality control` | `31 октября — немного макияжа` · `Сиамка — главный арт-директор` · `Черепаховая — отдел контроля качества` |
| links | `/ Behance ↗` → `https://www.behance.net/nikitauxui` · `/ Telegram channel ↗` → `https://t.me/NucleusDesign` | `/ Behance ↗` · `/ Телеграм-канал ↗` |
| footer left | `Nikita — designer & developer` | `Nikita — дизайнер и разработчик` |
| footer right | `( 06 — Contact ) next ↓` | `( 06 — Контакты ) далее ↓` |

Both links open in a new tab (`rel="noopener noreferrer"`); the Telegram URL must be spelled `NucleusDesign` (use `src/content/links.ts`).

## 5. DESKTOP layout — 1920×1080 artboard (px as in `AB3.html`)

| Element | Spec |
|---|---|
| Header / footer | foundation (`PageHeader`; footer rule `top:992`, labels `top:1016`) |
| Portrait | `left:64; top:140; width:600; height:750; overflow:hidden`. Layer 1: `about-portrait-halftone.webp` (transparent, ink dots, sits on the paper), `object-fit:cover`. Layer 2 (above, hidden until lens): `about-portrait-color.webp`, masked by a circle at the pointer (see §6). `next/image`, width 1240 / height 1550, `sizes="600px"`, `priority` not needed |
| Fig caption | `left:64; top:910`, mono |
| Title | `left:820; top:150; width:1000`: Inter Tight 600 uppercase **128px**, letter-spacing -.045em, line-height .9; `<em>`: em style **150px**, `--ox`, letter-spacing -.03em |
| Body | inside the same container as the title (`left:820; top:150; width:1000`): `margin-top:52; width:900`; Inter Tight 400 **27px**, line-height 1.4, letter-spacing -.012em, `--ink`; `<em>` inside = em style, `--ox`, `font-size:1.12em; line-height:1`; second paragraph `margin-top:.7em` |
| Pets label | `left:820; top:625`, mono `( Off the screen )` |
| Pets row | `left:820; top:655; display:flex; gap:28px`; each pet **188px** wide: image box **188×235** (two stacked images: halftone on top state, colour beneath, crossfade), caption below: Fraunces italic em style (not oxblood, colour `--body-soft`), **17px**, line-height 1.25, `margin-top:12` |
| Links | `left:1560; top:820`; column, `gap:14px`; `SlashLink`s, **22px**, weight 500 |
| Footer | left `Nikita — designer & developer` (`top:1016`), right `( 06 — Contact ) next ↓` |

No crop marks on this screen (as in the PNGs).

## 6. Interactions and animation

1. **Portrait lens (pointer: fine):** on the portrait element set `data-lens="photo" data-lens-radius="150" data-lens-zoom="1.12"` and mark the colour image `data-lens-img`; **no pill**. Same masking pattern as Manifesto's `.figColor`: colour layer `opacity:0` → visible with `[data-active]`, masked by `radial-gradient(circle var(--photo-lr) at var(--photo-lx) var(--photo-ly), #000 99%, transparent 100%)`, scaled 1.12 around the lens centre. The caption text swaps to "developed under the lens" while active. Ring, dashed halo, ticks and dot are drawn by the global cursor (same look as Hero).
2. **Pets:** hover (desktop) or tap (touch) crossfades that pet from halftone to colour over **.5s** (`opacity`), caption colour unchanged. Only the hovered one develops. Cursor over a pet: normal site cursor (no lens).
3. **Links:** the arrow nudges `x +2px, y -2px` on hover; standard link ring.
4. **Entrance** (`useReveal`): header rule draws; portrait reveals with `data-reveal="clip"`; title fades up, then the two paragraphs (.07 stagger), then the pets row (each pet `y:24`, .08 stagger), then links and caption. Plays once.
5. **Touch:** tap the portrait toggles the colour layer with a .6s crossfade of the **whole** portrait (no lens, no cursor), caption switches to `tap to develop` / `developed`: RU `нажми, чтобы проявить` / `проявлено`.
6. After language switch: `ScrollTrigger.refresh()` after fonts are ready.

## 7. Narrow screens (<900px) — simple column

Side padding 20px; header (label, `p. 06`); title `Hi, I’m / Nikita` on two lines (54px, em 64px); portrait full width (aspect 600:750, halftone, tap to develop) + caption; body 17.5px / line-height 1.42; `( Off the screen )` + three pets in a row (110px wide, image 110×138, captions 13px; tap develops); links column (18px); footer `( 06 — Contact ) next ↓` right-aligned. Follow `reference/mobile/m_about_*.png`. No horizontal overflow at 320–899px.

## 8. Reduced motion
No reveal/stagger. Portrait lens follows the pointer without lerp; pets crossfade is allowed (opacity only, instant is fine).

## 9. Acceptance checklist

- [ ] Hero, Manifesto, Work, Services, Process unchanged; About directly under Process; hero nav `#about` lands on its top.
- [ ] At 1920×1080 the section is pixel-close to `05_about_default.jpg` (portrait position, title 128/150, body 27px with oxblood italics, pets, links, footer).
- [ ] Pointer on the portrait: lens r=150, zoom 1.12, no pill, caption text swaps — matches `05_about_HOVER-photo-lens.jpg`. Pointer on a pet: only that pet turns colour in .5s — matches `05_about_HOVER-pet.jpg`.
- [ ] Behance link → `https://www.behance.net/nikitauxui`; Telegram → `https://t.me/NucleusDesign`.
- [ ] EN verbatim; RU switches every string; RU title keeps `Nikita` in Fraunces and the RU italic words are Cormorant; no overflow.
- [ ] 390px / 600px: no horizontal scroll; tap develops portrait and pets.
- [ ] Reduced motion works. No console errors/hydration warnings/new packages; `npm run build` + `npm run lint` pass.
- [ ] Final message: what you built, deviations (with reason), any shared-code change.
