# 06 — Block "CONTACT" (Let's talk) + site footer — Paper Studio

Build the **Contact section** (it is also the site's footer) and place it **directly below About** in `page.tsx`. Prerequisites: prompts **01–05** are done. **Read `DESIGN_SYSTEM.md` and obey `.cursor/rules/portfolio-design-system.mdc` first.** Same site, same system. This is the last block.

Order of work: **(1) inspect → (2) reuse → (3) build → (4) compare with the references → (5) report.**

## 0. Files in this kit

Attach to the chat:
```
reference/desktop/06_contact_default.jpg        ← at rest
reference/desktop/06_contact_HOVER-title.jpg    ← pointer on "Let's talk": cursor label `click to copy email`, form row focused
reference/FLOW_full_page_960_preview.jpg        ← where this block sits in the whole site
```
Optional (mobile hierarchy): `reference/mobile/m_contact_default.jpg`, `m_contact_scrolled.jpg`.
Source of truth for px: `reference/mockups/C.html` (`?v=d&s=default`, `?v=d&s=hover`). No images are needed.

## 1. Do not

- Do not touch Hero, Manifesto, Work, Services, Process, About or shared components/tokens. Reuse the foundation components, `LangProvider`/`useLang`, Lenis `scrollToId`, the cursor `data-cursor-label` API.
- No new colours, fonts, sizes, packages. No third-party form service, no API keys, no backend in this task (see §6.4).
- Contact data is fixed: email **nucleusdesigncom@gmail.com**, Telegram **https://t.me/NucleusDesign** (spelled `NucleusDesign`), Behance profile **https://www.behance.net/nikitauxui**. Import them from `src/content/links.ts`. Do not invent a phone number, address or social links.
- No strings in JSX (`src/content/contact.ts`, `{en, ru}`). No `setState` on pointer events.

## 2. INSPECT first, then reuse
Find: `Artboard`, `PageHeader`, `Em`, `SlashLink`, `useReveal`, `useLang` (the footer's EN/RU toggle must use the same state as the hero's), the label-mode cursor, `lenis.ts`/`scrollToId`.

## 3. Files to add
```
src/content/contact.ts
src/components/contact/Contact.tsx        (section id="contact": desktop artboard + mobile tree)
src/components/contact/ContactForm.tsx    (shared by both trees)
src/components/contact/Contact.module.css
```
+ `<Contact />` under `<About />` in `page.tsx`. Hero nav `#contact` lands on its top. Optionally (tiny, additive) change the hero "Let's talk ↗" button to scroll to `#contact` — **ask me in your final message instead of doing it**; leave the hero as it is.

## 4. Copy — EN verbatim + RU

| Key | EN | RU |
|---|---|---|
| header left / right | `( 06 — Contact )` / `p. 07` | `( 06 — Контакты )` / `с. 07` |
| title | `Let’s <em>talk</em>` | `Напиши <em>мне</em>` |
| status pill | `Open for projects — Q1 2027` | `Открыт к проектам — 1 кв. 2027` |
| lead | `For branding, landing pages, multipage sites and e-commerce — write me. I design and build it myself.` | `По вопросам брендинга, лендингов, многостраничных сайтов и e-commerce — пишите. Я сам проектирую и собираю.` |
| contact links | `/ nucleusdesigncom@gmail.com ↗` (mailto) · `/ t.me/NucleusDesign ↗` | same strings |
| form labels | `Name` · `Contact (email or Telegram)` · `About the project` | `Имя` · `Контакт (почта или Telegram)` · `О проекте` |
| submit | `/ Send brief ↗` | `/ Отправить бриф ↗` |
| form states | success: `Thanks — your mail app should open. If it doesn’t, write to nucleusdesigncom@gmail.com.` · error (empty contact): `Please leave a way to reach you.` | `Спасибо — должно открыться почтовое приложение. Если нет, напишите на nucleusdesigncom@gmail.com.` · `Оставьте, пожалуйста, способ связаться.` |
| footer | `© 2026 Nikita — Nucleus Design` · `/ Behance ↗` · `EN / RU` · `Designed by hand in Figma. Built in code.` · `Back to top ↑` | `© 2026 Nikita — Nucleus Design` · `/ Behance ↗` · `EN / RU` · `Нарисовано вручную в Figma. Собрано кодом.` · `Наверх ↑` |
| cursor labels | `click to copy email` → after click `copied ✓` (1.6 s) | `скопировать почту` → `скопировано ✓` |

The RU title is deliberately short (`Напиши мне`): a longer RU title would collide with the status pill at 200px. If you test a different RU title, the pill must never overlap it.

## 5. DESKTOP layout — 1920×1080 artboard (px as in `C.html`)

| Element | Spec |
|---|---|
| Header | foundation `PageHeader` (rule `top:64`, labels `top:80`) |
| Title | `left:64; top:148`: Inter Tight 600 uppercase **200px**, letter-spacing **-.05em**, line-height **.86**; `<em>`: em style **236px**, `--ox`, letter-spacing -.03em. `cursor:pointer` (click copies the email) |
| Status pill | `right:64; top:228`: `inline-flex; align-items:center; gap:10px; border:1px solid --line2; border-radius:100px; padding:9px 16px 9px 14px`; text mono 11px **`--ink`**; live dot 8px `--ox` with a pulsing ring (`animation: pulse 1.8s ease-out infinite`, ring `inset:-4px; border:1px solid --ox; opacity .35`; keyframes: `scale(.72) opacity .45 → scale(1.35) opacity 0 at 70%`) |
| Lead | `left:64; top:470; width:780`: Inter Tight 400 **27px**, line-height 1.4, letter-spacing -.012em |
| Contact links | `left:64; top:620`; column, `gap:16px`; `SlashLink`s **22px** weight 500 (email = `mailto:`, Telegram new tab) |
| Form | `left:1060; top:470; width:796` — three rows (`margin-bottom:28`): mono label (11px `--mute`; **`--ox` while the field is focused**), field = `border:0; border-bottom:1px solid --line2; background:transparent; font:Inter Tight 400 22px; letter-spacing:-.015em; padding:8px 0 12px; border-radius:0; outline:none` (bottom border turns `--ox` on focus; set `caret-color: var(--ox)` — the mockup hides the caret only for screenshots). Textarea `height:108; line-height:1.4; resize:none`. Submit `SlashLink`-style button, 22px weight 500, `margin-top:8` |
| Footer rule | `left:64; right:64; top:992` |
| Footer row | `left:64; right:64; top:1014; display:flex; align-items:baseline; justify-content:space-between; gap:32px`: (1) mono `© 2026 Nikita — Nucleus Design` (2) `/ Behance ↗` 13px (3) mono `<b>EN</b> / RU` — active language in `--ink` weight 500, **buttons** wired to `useLang` (4) `Designed by hand in Figma. Built in code.` — Fraunces italic em style, `--body-soft`, 16px, not oxblood (5) mono `Back to top ↑` in `--ink` |

There is no "next" label — this is the last section. The page ends exactly at the bottom of this artboard (no extra paper below).

## 6. Interactions and animation

1. **Entrance** (`useReveal`): header rule draws; the title reveals line-wise (`Let’s` then `talk`: `y:40, opacity:0 → 0`, .9s `power3.out`, .12 stagger — keep the 200px glyphs crisp, use `transform` only); then pill, lead, links, form rows (.07 stagger); footer rule draws last.
2. **Copy email on title click:** `navigator.clipboard.writeText(EMAIL)` with a fallback (`document.execCommand('copy')` via a hidden textarea) if the Clipboard API is unavailable; also announce via an `aria-live="polite"` region. Cursor label on the title: `data-cursor-label="click to copy email"`; after the click the label text becomes `copied ✓` for 1.6 s, then returns. Keyboard: the title is a `<button>` with an `aria-label` (`Copy email address`).
3. **Hover on the title** (`06_contact_HOVER-title.jpg`): oxblood dot + oxblood pill label, nothing else changes.
4. **Form (no backend yet):** native `<form>`, labels bound to inputs, `autocomplete="off"`. Validation: Contact is required. On submit: build `mailto:nucleusdesigncom@gmail.com?subject=<Brief from {name}>&body=<name, contact, project, encoded>` and open it (`window.location.href`), then show the success text under the button (mono 11px, `--ox`). Error text uses the same style. No page reload, no layout jump (reserve the status line's height). *(A real submission endpoint comes later — structure `onSubmit` so swapping the transport is one function.)*
5. **Footer EN/RU** buttons call `setLang`; `Back to top ↑` → Lenis `scrollTo(0)` (duration ~1.6s); `/ Behance ↗` new tab.
6. Links: arrow nudge `x +2px, y -2px` on hover, as everywhere else.
7. After language switch: `ScrollTrigger.refresh()` after fonts are ready.

## 7. Narrow screens (<900px) — simple column

Side padding 20px, in this order: header (label, `p. 07`) → title `Let’s / talk` on two lines (64px, em 76px; tap copies email) → status pill (mono 9.5px) → lead 17.5px / line-height 1.42 → contact links 18px → form (inputs 17px, textarea 110px) → rule → footer stacked (copyright, Behance 13px, `EN / RU`, the italic line 15px, `Back to top ↑`). Follow `reference/mobile/m_contact_*.png`. No overflow, tap targets ≥44px, inputs `font-size ≥16px` (no iOS zoom).

## 8. Reduced motion
No reveal; the pill's pulse is disabled (static dot + static ring); copy/submit work as normal.

## 9. Acceptance checklist

- [ ] Hero … About unchanged; Contact directly under About; hero nav `#contact` lands on its top; the page ends right below the footer row.
- [ ] At 1920×1080 pixel-close to `06_contact_default.jpg` (title 200/236, pill, lead, links, form, footer) and, with the pointer on the title, to `06_contact_HOVER-title.jpg` (label `click to copy email`).
- [ ] Clicking the title copies `nucleusdesigncom@gmail.com` (verify with a paste), the label switches to `copied ✓` and back; works with keyboard.
- [ ] Form: empty Contact shows the error; valid input opens the mail client with the right subject/body; success line appears; nothing jumps.
- [ ] Footer EN/RU toggles the **whole site** (same state as the hero); `Back to top` glides to the hero; Behance and Telegram links are correct and spelled `NucleusDesign`.
- [ ] EN verbatim; RU switches every string; RU title does not touch the pill.
- [ ] 390px / 600px: no horizontal scroll; inputs don't trigger iOS zoom.
- [ ] Reduced motion works. No console errors/hydration warnings/new packages; `npm run build` + `npm run lint` pass.
- [ ] Final message: what you built, deviations (with reason), any shared-code change, and the question about the hero "Let’s talk" button.
