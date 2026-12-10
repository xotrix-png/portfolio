# 07 — ASSEMBLE & POLISH: one site, top to bottom (send this last)

All seven sections exist: Hero, Manifesto, Work, Services, Process, About, Contact. This task makes sure they behave and look like **one** site, and fixes small seams. It is a review-and-fix pass, **not** a redesign. **Read `DESIGN_SYSTEM.md` and the `.cursor/rules` first.**

Attach: `reference/FLOW_full_page_960_preview.jpg` (the target, 10 screens: hero, manifesto, work A–D, services, process, about, contact) and, if you want a closer look, `reference/FLOW_full_page_960_preview.jpg`.

## 1. Do not
No new sections, colours, fonts, packages. No redesign of any block. Don't "improve" copy. Don't touch the mobile layouts beyond fixing overflow (a dedicated mobile pass comes later). Don't commit/push/deploy.

## 2. Review pass — walk the page top to bottom at 1920×1080, then 1440×900, then 1280×720, then 2560×1440, and fix every item found

1. **Seams.** No gap, no band of different paper, no doubled grain between any two sections; the section transitions (Hero→Manifesto→Work→Services→Process→About→Contact) are continuous. Scroll up and down across each pin hand-off (Manifesto, Process): no jump, no overlap, no empty screen.
2. **Page labels.** Every header/footer matches the numbering table in `DESIGN_SYSTEM.md` (`p. 02 … p. 07`, `( 01 … 06 — … )`, footers `next ↓`). Same positions (rule 64 / labels 80 / footer rule 992 / labels 1016) on every screen.
3. **Type & colour audit.** `grep` all CSS Modules for hex/rgb colours and `font-size`/`font-family`: nothing outside the tokens and the sizes listed in `DESIGN_SYSTEM.md`. Replace stray literals with variables where the value is identical (no visual change).
4. **Cursor.** Move the mouse across the entire page: ring/dot/lens/label modes switch correctly on every element (hero lens + name circle + thumbs zoom, manifesto lenses, work cover lens + index preview lens, services/process/contact labels, about lens), no stuck lens after leaving a section, no cursor on touch. Fix hit-test conflicts only.
5. **Language.** Toggle EN↔RU at several scroll positions (hero nav and contact footer): every string on every screen switches at once; no layout break; RU italics = Cormorant (Latin "Nikita" stays Fraunces); ScrollTriggers refresh (no wrong pin lengths afterwards).
6. **Anchors.** Hero nav `#work #services #about #contact`, hero "see selected work", manifesto "Selected work ↓", services/work "Discuss …" links all glide (Lenis) to the right sections and land with the section top at the top of the viewport.
7. **Hero ↔ Work link-up (additive, tiny):** the three hero work thumbnails (Montérre, Mark Hollis, Dolce Vita) should scroll to `#work-monterre`, `#work-mark-hollis`, `#work-dolce-vita`. Hero's look and its zoom lens must not change; if wiring it requires changing hero markup beyond adding an `href`/click handler, skip it and tell me.
8. **Performance.** `npm run build`; check the bundle isn't loading anything it shouldn't; all new images use `next/image` with width/height and sensible `sizes`; only the first screen's images are `priority`; no layout shift when images load; scrolling at 60fps on a mid laptop (no per-frame React renders — verify with the React profiler or by logging renders of the new sections during scroll).
9. **Accessibility basics.** One `<h1>` (hero), `<h2>` per section title, landmarks (`<main>`, `<header>`/`<footer>` where real), visible focus style (`:focus-visible` exists), all interactive elements reachable by keyboard (services rows, process strip, contact form, lang buttons), decorative layers `aria-hidden`, `prefers-reduced-motion` honoured everywhere (no pins, no lerp, no reveals).
10. **Console & build.** No errors/warnings in the browser console (including hydration), `npm run lint` and `npm run build` pass.
11. **Metadata.** Keep the existing `<title>` and description; add `openGraph` (title, description, `type: website`) and `<meta name="theme-color" content="#ECE8E0">`. No fake URLs: if the production domain is unknown, leave `metadataBase` out and tell me.
12. **Small repo hygiene.** Make sure `DESIGN_SYSTEM.md` reflects the final state (components, tokens, cursor attributes, content files). Update `README_RU.md` with a 10-line "how to add a case / change a text / run / build" in simple Russian.

## 3. Acceptance checklist
- [ ] Side-by-side with `FLOW_full_page_960_preview.jpg` the page reads as one continuous site at 1920 and at 1440.
- [ ] Every item in §2 checked and either fixed or listed as "not fixed, because …".
- [ ] No visual regressions in Hero and Manifesto (screenshot before/after).
- [ ] Final message: a short list (Russian is fine) — fixed / not fixed / questions for me (e.g. the hero "Let’s talk" button target, Montérre Behance link, the form transport).
