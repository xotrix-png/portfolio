# 03 — Block "SERVICES" (What I make) — Paper Studio

Build the **Services section** and place it **directly below Work** in `page.tsx`. Prerequisites: prompts **01 (foundation)** and **02 (work)** are done. **Read `DESIGN_SYSTEM.md` and obey `.cursor/rules/portfolio-design-system.mdc` first.** It must feel like the same site as Hero, Manifesto and Work: same header, same footer, same type, same cursor.

Order of work: **(1) inspect → (2) reuse → (3) build → (4) compare with the references → (5) report.**

## 0. Files in this kit

Attach to the chat:
```
reference/desktop/03_services_default.jpg    ← at rest (all rows closed)
reference/desktop/03_services_row02-open.jpg ← row 02 open (the open state)
reference/FLOW_full_page_960_preview.jpg     ← where this block sits in the whole site
```
Optional (mobile hierarchy): `reference/mobile/m_services_default.jpg`, `m_services_open_02.jpg`.
Source of truth for px: `reference/mockups/S.html` (`?v=d&s=default`, `?v=d&s=open&o=2`). Static artboard — you implement the **live** behaviour. No images are needed for this block.

## 1. Do not

- Do not touch Hero, Manifesto, Work or any shared component/token. Reuse `Artboard`, `PageHeader`, `PageFooter`, `SectionTitle`, `Em`, `SlashLink`, `useReveal`, `useLang`, and the cursor `data-cursor-label` API.
- No new colours, fonts, sizes, packages. **No prices on the site** (the footer note says so, it is a deliberate decision).
- No strings in JSX; all copy from `src/content/services.ts` (`{en, ru}`), service rows from an array so a 5th service = one object.
- Do not use an accordion library. No `setState` on pointer/scroll events (state changes only on click/keyboard).
- Do not pin this section; normal scroll, one 1080px screen.

## 2. INSPECT first, then reuse
Find: `Artboard`, `PageHeader/Footer`, `SectionTitle`, `Em`, `useReveal`, `useLang`, and the label-mode cursor (`data-cursor-label`). Do not write cursor code here; set the attribute.

## 3. Files to add
```
src/content/services.ts
src/components/services/Services.tsx        (section id="services": desktop artboard + mobile tree)
src/components/services/ServiceRow.tsx      (one accordion row, shared by both trees)
src/components/services/Services.module.css
```
+ `<Services />` under `<Work />` in `page.tsx`. Hero nav `#services` must land on the top of this section.

## 4. Copy — EN verbatim + RU

Page header: left `( 03 — Services )` · centre `Nikita — Portfolio, Vol. 01` · right `p. 04`.

| Key | EN | RU |
|---|---|---|
| header left / right | `( 03 — Services )` / `p. 04` | `( 03 — Услуги )` / `с. 04` |
| title | `What I <em>make</em>` + sup `(04)` | `Что я <em>делаю</em>` + sup `(04)` |
| serif line (34px) | `Every project starts in Figma, by hand.` | `Каждый проект начинается в Figma — вручную.` |
| mono under it | `Then it’s built the way it fits best — <b>Tilda</b> · <b>Framer</b> · <b>custom code</b>` | `Затем собирается так, как подходит лучше всего — <b>Tilda</b> · <b>Framer</b> · <b>свой код</b>` |
| sub-headings | `( Included )` · `( How it’s built )` · `( Next step )` | `( Что входит )` · `( Как собирается )` · `( Следующий шаг )` |
| flow labels | `Design` · `Build` (row 01: `Deliver`) | `Дизайн` · `Сборка` (row 01: `Передача`) |
| design chip | `Figma — by hand` | `Figma — вручную` |
| next step text (30px serif) | `Tell me about your product — I’ll suggest the right build.` | `Расскажите о продукте — я подскажу, как лучше собрать.` |
| next step link | `/ Discuss ↗` → `#contact` | `/ Обсудить ↗` |
| footer left | `No templates · no prices online — every project is quoted individually` | `Никаких шаблонов · цен на сайте нет — каждый проект считается индивидуально` |
| footer right | `( 04 — Process ) next ↓` | `( 04 — Процесс ) далее ↓` |
| cursor label | `open` / `close` | `открыть` / `закрыть` |

**Rows** (name = Inter Tight uppercase + `<em>` tail):

| # | EN name | EN one-liner | EN included | EN build |
|---|---|---|---|---|
| 01 | `Branding <em>& identity</em>` | Logo, type, colour and tone of voice — a system your brand can live in. | Brand & competitor research, moodboard · Logo & variations · Brand colours & type · Graphic elements & patterns · Touchpoints: cards, social, packaging (as needed) · Mini brand guidelines | chips `Source files`, `PDF guide`; label `Deliver`; note `all yours to keep and use` |
| 02 | `Landing <em>pages</em>` | One page, one goal. Built to convert — and to be remembered. | Structure & copy skeleton · Original design in Figma · Desktop & mobile · Motion & interactions · Build, domain, lead forms, analytics | chips `Tilda`, `Framer`, `Code`; note `platform chosen per project` |
| 03 | `Multipage <em>websites</em>` | Company and portfolio sites with clear structure and room to grow. | Sitemap & page logic · Design system: components, grid, styles · All key pages, desktop & mobile · Motion & page transitions · Build & launch · Easy editing: change texts, add pages yourself | `Tilda`, `Framer`, `Code`; same note |
| 04 | `E-commerce <em>stores</em>` | Online stores that feel like the brand, not like a template shop. | Catalogue & filters structure · Product cards, cart, checkout · Figma design, desktop & mobile · Payments & delivery · Admin panel to add products yourself · Launch & basic analytics | `Tilda`, `Code`; same note |

| # | RU name | RU one-liner | RU included | RU build |
|---|---|---|---|---|
| 01 | `Брендинг <em>и айдентика</em>` | Логотип, шрифты, цвет и тон голоса — система, в которой может жить ваш бренд. | Исследование бренда и конкурентов, мудборд · Логотип и его вариации · Фирменные цвета и шрифты · Графические элементы и паттерны · Точки контакта: визитки, соцсети, упаковка (по необходимости) · Мини-гайдлайн бренда | `Исходники`, `PDF-гайд`; `всё остаётся у вас` |
| 02 | `Лендинг-<em>страницы</em>` | Одна страница, одна цель. Сделана, чтобы конвертировать — и запоминаться. | Структура и скелет текста · Авторский дизайн в Figma · Десктоп и мобильная версия · Анимации и взаимодействия · Сборка, домен, формы заявок, аналитика | `Tilda`, `Framer`, `Код`; `платформа выбирается под проект` |
| 03 | `Многостраничные <em>сайты</em>` | Сайты компаний и портфолио с понятной структурой и запасом на рост. | Карта сайта и логика страниц · Дизайн-система: компоненты, сетка, стили · Все ключевые страницы, десктоп и мобильная версия · Анимации и переходы между страницами · Сборка и запуск · Лёгкое редактирование: меняйте тексты и добавляйте страницы сами | `Tilda`, `Framer`, `Код` |
| 04 | `E-commerce <em>магазины</em>` | Интернет-магазины, которые ощущаются как бренд, а не как шаблонная витрина. | Структура каталога и фильтров · Карточки товаров, корзина, оформление заказа · Дизайн в Figma, десктоп и мобильная версия · Оплата и доставка · Админка, чтобы добавлять товары самостоятельно · Запуск и базовая аналитика | `Tilda`, `Код` |

RU row name must stay on one line (`white-space: nowrap`); if `МНОГОСТРАНИЧНЫЕ сайты` is wider than the 1080px name column at 86px, widen that column in RU only (up to 1200px) — do not shrink the type.

## 5. DESKTOP layout — 1920×1080 artboard (px as in `S.html`)

Header/footer from the foundation (rule `top:64`, labels `top:80`; footer rule `top:992`, labels `top:1016`).

| Element | Spec |
|---|---|
| Title | `left:58; top:118`, `SectionTitle` 112px (em 136px), sup `(04)` |
| Right block | `left:1180; top:128; width:600`: serif line = Fraunces italic em style, **34px**, line-height 1.1, colour `--ink`; mono line below, `margin-top:12`, line-height 1.7 |
| List | `left:64; right:64; top:292` (closed state) |
| Row | `border-top:1px solid --line2`; last row also `border-bottom`. Header grid `grid-template-columns: 90px 1080px 1fr 70px; align-items:center; height:150px` |
| Row number | mono 12px, `--ox` |
| Row name | Inter Tight 600 uppercase **86px**, letter-spacing -.045em, line-height .9, `white-space:nowrap`; the `<em>` tail: em style **96px**, `--ox`, `margin-left:.18em` |
| One-liner | 16px, line-height 1.45, `--body-soft`, `max-width:400px` |
| Plus button | 54×54 circle, `1px solid --line2`, glyph `+` 26px weight 300, `justify-self:end` |
| **Open row** | row background `--hover-tint`; a **4px × full-height oxblood bar** at `left:-18px` (top:-1px, bottom:0); plus button becomes solid ink with paper-colour `−` (border ink); header height **134px** |
| Other rows while one is open | name + one-liner `opacity:.45` |
| Open body | `display:grid; grid-template-columns: 90px 560px 480px 1fr; column-gap:40px; padding:4px 0 34px`. Column 1 empty (aligns with the number column). Col 2: mono sub-heading `( Included )` (`margin-bottom:14`) + list: `li` = `border-top:1px solid --line; padding:7px 0; font-size:16px; font-weight:500; display:flex; gap:12px`, with an oxblood `—` before the text. Col 3: sub-heading `( How it’s built )` + flow: step row = mono 10px label (width 64) + chip(s); first chip (`Figma — by hand`) is oxblood-outlined (1px `--ox`, text `--ox`), build chips are ink-outlined; chip = `border-radius:100px; padding:6px 13px; font-weight:500; font-size:16px`; between the two steps a mono `↓` (`margin-left:76`); under the build chips a mono note (`margin-left:76; margin-top:4`). Col 4: sub-heading `( Next step )` + serif **30px** line-height 1.12 sentence + `/ Discuss ↗` link (`margin-top:22; font-size:21px; weight 500`) |
| **Open layout** (as in the PNG) | the title block (title + right block) is **hidden** and the list sits at **`top:124`**. All four row headers are 134px tall. The footer stays |
| Footer | per foundation; left text and right `next` label from §4 |

## 6. Interactions and animation

1. **Entrance** (`useReveal`): header rule draws, title + right block fade-up, rows stagger in (`y:24`, .08 stagger), row borders draw left→right.
2. **Accordion** — single open row, all closed on load. Row header is a `<button aria-expanded aria-controls>`; Enter/Space toggles; click on an open row closes it. Clicking another row closes the current one and opens the new one in one motion.
3. **Open transition (~.7s, `power3.inOut`, one GSAP timeline, only transform/opacity + height):**
   - title block: `opacity 1→0`, `y 0→-16` (and `pointer-events:none`);
   - list: `y` from `top:292` to `top:124` (animate `translateY(-168px)`), row headers `150→134`;
   - open row: tint fades in, oxblood bar scales in from the top (`scaleY 0→1`), plus → ink `−`;
   - others: name + one-liner to `.45` opacity;
   - body: height `0→auto` (measure once; animate via `gsap` height), its 3 columns fade-up with .06 stagger.
   Closing runs the same timeline in reverse (≈.55s). Rapid clicking must never leave a half state (kill/revert the timeline, not queue).
4. **Hover** on a closed row: row background tints to `--hover-tint`, name nudges `x +10px`, plus circle fills ink (.35s). Cursor shows label **`open`** (`data-cursor-label`), and **`close`** over the open row's header. The label is read live from the attribute, update it on state change.
5. **Section height is fixed** to the artboard (1080): opening a row never changes the page height or scroll position. (That is why the title leaves and the list moves up.)
6. `Discuss ↗` → `#contact` via Lenis `scrollTo`.
7. After language switch / font load: `ScrollTrigger.refresh()`; if a row is open, re-measure its body height.

## 7. Narrow screens (<900px) — simple column

Side padding 20px; header (label, `p. 04`); title `What I make` (46px / em 56px) + serif line 19px; four rows as full-width accordion buttons: number (mono 10px) · name 31px (em 35px) · one-liner 12.5px · plus button 34px; open body = single column: Included list (13px), How it’s built chips (12px), Next step sentence (19px serif) + `/ Discuss ↗`. Open row gets the tint and the 3px oxblood bar at `left:-16px`. Only one open; smooth height animation; no title hiding. Footer: `Quoted per project` + `( 04 — Process ) ↓`. Follow `reference/mobile/m_services_*.png`. No horizontal overflow, tap targets ≥44px.

## 8. Reduced motion
Open/close without animation (instant state change); no stagger; hover tint still allowed (no movement).

## 9. Acceptance checklist

- [ ] Hero, Manifesto, Work unchanged; Services directly under Work; hero nav `#services` lands on its top.
- [ ] Closed state at 1920×1080 is pixel-close to `03_services_default.jpg`; open row 02 is pixel-close to `03_services_row02-open.jpg` (title gone, list at top 124, bar, ink minus, dimmed rows, three columns).
- [ ] Opening/closing is smooth, single-open, keyboard-accessible, and never changes page height; fast repeated clicks are safe.
- [ ] Cursor label shows `open`/`close` (RU `открыть`/`закрыть`) and switches correctly; hover tint and name nudge work.
- [ ] EN verbatim; RU switches all strings and every RU row name stays on one line.
- [ ] Footer left/right texts and `p. 04` / `( 03 — Services )` follow the page-numbering table.
- [ ] 390px and 600px: no horizontal scroll; accordion works by tap.
- [ ] Reduced motion works. No console errors/hydration warnings/new packages; `npm run build` + `npm run lint` pass.
- [ ] Final message: what you built, deviations from the PNGs (with reason), and any shared-code change.
