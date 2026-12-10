# 04 — Block "PROCESS" (From sketch to site) — Paper Studio

Build the **Process section** and place it **directly below Services** in `page.tsx`. Prerequisites: prompts **01–03** are done. **Read `DESIGN_SYSTEM.md` and obey `.cursor/rules/portfolio-design-system.mdc` first.** Same site, same system: same header/footer, type, cursor, reveal.

Order of work: **(1) inspect → (2) reuse → (3) build → (4) compare with the references → (5) report.**

## 0. Files in this kit

Attach to the chat:
```
reference/desktop/04_process_default.jpg         ← pin start: frame 01 flush left, nothing active
reference/desktop/04_process_frame03-active.jpg  ← frame 03 centred and "inked" (active), cursor label `drag ↔`
reference/FLOW_full_page_960_preview.jpg         ← where this block sits in the whole site
```
Optional (mobile hierarchy): `reference/mobile/m_process_default.jpg`, `m_process_swiped_frame03.jpg`.
Source of truth for px **and for the five SVG sketches**: `reference/mockups/P2.html` (`?v=d&s=default`, `?v=d&s=hover&f=3`). Copy the sketches **verbatim** from the `SK` constant there (they are hand-drawn inline SVG, `viewBox="0 0 456 200"`, classes `.s` ink stroke / `.a` accent stroke / `.f` ink fill / `.fa` accent fill, text in JetBrains Mono 9px). No raster images are needed.

## 1. Do not

- Do not touch Hero, Manifesto, Work, Services or shared components/tokens. Reuse the foundation components and the cursor `data-cursor-label` API.
- No new colours, fonts, packages. No horizontal-scroll libraries, no Draggable plugin (it is not installed) — implement the drag yourself, simply (see §6).
- No strings in JSX; copy and the step list from `src/content/process.ts` (`{en, ru}`) so a 6th step = one object. The sketches live in `ProcessSketch.tsx` keyed by step number.
- No `setState` on scroll/pointer-move events; scroll progress drives CSS variables / GSAP only. State changes only for "which frame is active" (change it **only when the index changes**).

## 2. INSPECT first, then reuse
Find: how `useManifestoScroll.ts` pins a section with ScrollTrigger (pin, `end`, `scrub`, `ignoreMobileResize`), the Lenis↔ScrollTrigger wiring, `Artboard`, `PageHeader/Footer`, `useReveal`, `useLang`, and the label-mode cursor. Follow the Manifesto's pin pattern; do **not** invent a second pinning approach.

## 3. Files to add
```
src/content/process.ts
src/components/process/Process.tsx          (section id="process": desktop pinned artboard + mobile tree)
src/components/process/ProcessFrame.tsx     (one film frame, shared by both trees)
src/components/process/ProcessSketch.tsx    (the 5 inline SVGs)
src/components/process/useProcessScroll.ts  (pin + progress → track position + active index)
src/components/process/Process.module.css
```
+ `<Process />` under `<Services />` in `page.tsx`.

## 4. Copy — EN verbatim + RU

Page header: left `( 04 — Process )` · centre `Nikita — Portfolio, Vol. 01` · right `p. 05`.

| Key | EN | RU |
|---|---|---|
| header left / right | `( 04 — Process )` / `p. 05` | `( 04 — Процесс )` / `с. 05` |
| title | `From sketch <em>to site</em>` + sup `(05)` | `От эскиза <em>до сайта</em>` + sup `(05)` |
| serif line (34px) | `From the first call to a live site — in five steps.` | `От первого звонка до живого сайта — за пять шагов.` |
| "( You get )" | `( You get )` | `( Вы получаете )` |
| footer right | `( 05 — About ) next ↓` | `( 05 — Обо мне ) далее ↓` |
| cursor label | `drag ↔` | `тяни ↔` |

| # | EN name + em | EN description | EN "you get" | RU name + em | RU description | RU "you get" |
|---|---|---|---|---|---|---|
| 01 | `Intro <em>& brief</em>` | A call about your goals, audience and references. | a clear brief | `Знакомство <em>и бриф</em>` | Созвон о ваших целях, аудитории и референсах. | чёткий бриф |
| 02 | `Concept <em>& direction</em>` | Moodboard and style direction — how the project should look and feel. | the direction | `Концепция <em>и направление</em>` | Мудборд и стилевое направление — как проект должен выглядеть и ощущаться. | направление |
| 03 | `Design <em>in Figma</em>` | First screen, revisions, then all pages — desktop & mobile. | the full design | `Дизайн <em>в Figma</em>` | Первый экран, правки, затем все страницы — десктоп и мобильная версия. | готовый дизайн |
| 04 | `Development <em>& motion</em>` | Built on Tilda, Framer or code — with animations and interactions. | a live staging site | `Разработка <em>и анимация</em>` | Сборка на Tilda, Framer или коде — с анимациями и взаимодействиями. | рабочий тестовый сайт |
| 05 | `Launch <em>& handover</em>` | Domain, cross-device QA, handover of access, short post-launch support. | your site, live | `Запуск <em>и передача</em>` | Домен, проверка на всех устройствах, передача доступов, короткая поддержка после запуска. | ваш сайт в сети |

Sketch labels inside the SVGs (`your-site.com`) stay as in the mockup in both languages.

## 5. DESKTOP layout — 1920×1080 artboard (px as in `P2.html`)

| Element | Spec |
|---|---|
| Header / footer | foundation (`PageHeader`; footer rule `top:992`) |
| Title | `left:58; top:122`, `SectionTitle` 112px (em 136px), sup `(05)` |
| Serif line | `left:1300; top:132; width:556`, Fraunces italic em style 34px, line-height 1.1, `--ink` |
| Strip | a horizontal track of 5 frames; frame **top = 340**, frame box **500×560**, gap **44** (pitch **544**), `display:flex`, `will-change: transform` |
| Frame | `border:1px solid --line2; background:--paper; padding:34px 38px 36px; display:flex; flex-direction:column` |
| Frame number | mono **13px**, colour `--acc` (= `--ox`) |
| Sketch | box `height:176; margin-top:22`, `color:--ink; opacity:.85`, SVG fills it (`preserveAspectRatio="xMidYMid meet"`), four 10×10 corner ticks (1px, currentColor, opacity .6) at its corners |
| Name | `margin-top:34`; Inter Tight 600 uppercase **50px**, letter-spacing -.045em, line-height .9; `<em>`: `display:block`, em style, **54px**, `--acc`, letter-spacing -.03em, line-height 1 |
| Description | `margin-top:14`, 16px, line-height 1.45, `--body-soft` |
| "You get" | `margin-top:auto; border-top:1px solid --line2; padding-top:18px`; mono label; below: em-style **29px**, line-height 1.05, `margin-top:8`; it starts with `→` (Inter Tight 300, `--acc`, normal style) then the text |
| **Active frame** | background `--ink`, text `--paper`, border `--ink`, `--acc:#C46A60`, `transform: translateY(-18px)`, `box-shadow: 0 34px 60px -20px rgba(18,18,17,.45)`; mono texts `#9C968C`; description `#CFC9BE`; sketch colour `--paper`; "you get" border `rgba(236,232,224,.3)` (transition .45s `--ease-out`, colours .35s) |
| Progress | `left:64; top:1014`; items mono 11px: `01 —— 02 —— 03 —— 04 —— 05`; bar = 1px, width **46**, margin `0 12px`; done = ink, upcoming = `--line2`; **current** = `--ox` with a leading `● ` (e.g. `● 03`); done numbers ink |
| Footer right | `( 05 — About ) next ↓` at `top:1016` |

At rest (pin start): track `translateX(64px)` → frame 01 is flush with the 64px margin, frames 02–03 visible, 04 partly, 05 off-screen; **no frame active**; progress shows `01 02 03 04 05` all grey except none current (see PNG).

## 6. Scroll and interaction

1. **Pinned horizontal scrub.** Pin the section (`pin: true`, same technique as the Manifesto, `anticipatePin`, `invalidateOnRefresh`). Pin length = `5 × 0.75 × innerHeight` (≈ 3.75 screens), `scrub: 0.6`. Nothing else on the page moves meanwhile.
2. **Track poses** (artboard px): stop 0 = default `x = 64` (nothing active). Stops 1…5 = frame *k* centred in the 1920 artboard: `x_k = 960 − 250 − (k−1)·544` (frame 03 centred = `−378`, exactly as in `04_process_frame03-active.jpg`). Progress is divided into 5 equal segments across the 6 stops; between stops interpolate linearly (`gsap.utils.interpolate`). The track pose is written with one `gsap.quickSetter` / CSS variable (`translate3d`, multiplied by the artboard scale).
3. **Active frame** = the stop nearest to the current progress, **but only once progress > 0.02** (so the default look matches the PNG). Switching frames: previous returns to paper, new one inks and lifts (the CSS transition does it). The progress row follows (`● 03`). Update React state only when the index changes.
4. **Hover**: hovering any frame inks and lifts it (overrides active for as long as the pointer is over it); leaving returns to the scroll-driven active frame.
5. **Drag** (desktop, `pointer: fine`): the whole strip carries `data-cursor-label="drag ↔"` (cursor = oxblood dot + `drag ↔` pill, as in the PNG). `pointerdown` on the strip starts a drag; while dragging, `dx` (screen px ÷ artboard scale) is converted into scroll: `lenis.scrollTo(startScroll − dx × pinLength / totalTravel, { immediate: true })`, where `totalTravel = 64 − x_5 = 1530`. Release = stop (no inertia needed). A drag must not trigger text selection or image dragging (`user-select:none`, `touch-action: pan-y` on the strip). Respect Lenis (stop/start not needed).
6. **Entrance**: header rule draws, title + serif line fade-up, frames stagger in from `x +60, opacity 0` (.8s, `power3.out`, .08 stagger) when the section top reaches 75% (before the pin starts).
7. **Pin hand-off**: after frame 05 the pin releases and the next section (About) scrolls in normally. Test scrolling **down and up** through the whole pin: no jump, no gap of paper, no overlap. Call `ScrollTrigger.refresh()` once after `document.fonts.ready`, after language switch, and when the artboard scale changes. This section sits **after** the Manifesto pin — make sure both pins coexist (check the Manifesto still ends exactly as before).
8. Keyboard: the strip is focusable (`tabindex=0`, `role="group"`, `aria-roledescription="carousel"`); ← / → scroll one stop.

## 7. Narrow screens (<900px) — simple, no pin

Side padding 20px; header; title `From sketch / to site` (50px / em 60px); frames become a **horizontal swipe strip** (native `overflow-x: auto; scroll-snap-type: x mandatory`; frame 300×466, gap 16, padding 22; name 38px / em 41px, description 13px, "you get" 23px; hide the scrollbar visually) with the progress row (`● 03`) updating from scroll position, and a mono `Swipe →` under the strip. Active (centred) frame is inked. The strip must not make the page scroll sideways (the scroller is contained). Follow `reference/mobile/m_process_*.png`. No pin, no custom cursor.

## 8. Reduced motion
No pin: render the strip as the mobile swipe strip at every width (native scroll), active frame = the one scrolled into centre; no stagger, no lift animation (instant colour change is fine).

## 9. Acceptance checklist

- [ ] Hero, Manifesto, Work, Services unchanged; Process directly under Services.
- [ ] At the start of the pin (1920×1080) it is pixel-close to `04_process_default.jpg` (frame 01 flush left, nothing inked, progress row grey).
- [ ] At frame 03 it is pixel-close to `04_process_frame03-active.jpg` (frame 03 centred at x=−378 pose, inked, lifted, shadow, `● 03`, label `drag ↔`).
- [ ] The five SVG sketches are copied from `P2.html` and render identically (check stroke weights and the oxblood accent lines).
- [ ] Scrolling forward and back through the pin is smooth; frames ink in order 01→05; progress row follows; the pin releases cleanly into About's position (no empty paper band) and the Manifesto pin still behaves as before.
- [ ] Hover inks any frame; drag moves the strip (and scrolls the page accordingly) in both directions; no text selection while dragging.
- [ ] EN verbatim; RU switches every string; RU italic tails are Cormorant; no text overflow inside frames (RU descriptions may be 3 lines — the frame keeps its height, "you get" stays at the bottom).
- [ ] 390px / 600px: swipe strip works, nothing makes the page scroll horizontally.
- [ ] Reduced motion works. No console errors/hydration warnings/new packages; `npm run build` + `npm run lint` pass.
- [ ] Final message: what you built, deviations (with reason), any shared-code change.
