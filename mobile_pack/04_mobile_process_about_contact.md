# M4 — MOBILE: PROCESS + ABOUT + CONTACT, then whole-page check (fresh chat, after a commit, after M3)

**Read `AGENTS.md`, `DESIGN_SYSTEM.md` (mobile tokens from M1) and `.cursor/rules` first.**

Attach: `reference/m_process_default.jpg`, `reference/m_process_swiped_frame03.jpg`, `reference/m_about_default.jpg`, `reference/m_about_scrolled.jpg`, `reference/m_contact_default.jpg`, `reference/m_contact_scrolled.jpg`, `reference/FLOW_full_page_960_preview.jpg`.

## 1. Do not
Nothing at ≥900px changes. No new packages/colours/fonts, no copy changes. Don't commit/push/deploy.

## 2. INSPECT first
Screenshot the three sections at 320/390/430/768 (EN + RU) and list differences from the references before coding.

## 3. Process (<900px, no pin)
Side padding 20px; header; title `From sketch / to site` (50px / em 60px); frames as a **horizontal swipe strip** (native `overflow-x: auto; scroll-snap-type: x mandatory`; frame 300×466, gap 16, padding 22; name 38px / em 41px, description 13px, "you get" 23px; scrollbar hidden visually) with the progress row (`● 03`) updated from scroll position and a mono `Swipe →` under it. The centred frame is inked. The strip is contained: the page never scrolls sideways, and vertical page scroll still works when the finger starts on the strip.

## 4. About (<900px)
Header (label, `p. 06`); title `Hi, I'm / Nikita` on two lines (54px, em 64px); full-width portrait (aspect 600:750, halftone, tap to develop) + caption; body 17.5px / 1.42; `( Off the screen )` + three pets in a row (image 110×138, captions 13px, tap develops; must fit at 320 — shrink proportionally); links column 18px; footer `( 06 — Contact ) next ↓` right-aligned.

## 5. Contact + footer (<900px)
Order: header (label, `p. 07`) → title `Let's / talk` (64px, em 76px; tap copies email with a visible "copied" confirmation) → status pill (mono 9.5px) → lead 17.5px / 1.42 → contact links 18px → form (inputs 17px, textarea 110px, correct `type`/`autocomplete`/`inputmode`, keyboard doesn't cover the focused field) → rule → stacked footer (copyright, Behance 13px, `EN / RU`, italic line 15px, `Back to top ↑` gliding to the top).

## 6. Whole-page pass on phone
Scroll the full page top to bottom at 390 and 320, EN and RU: section seams continuous (no paper bands or gaps), page labels/numbering consistent, all anchors land correctly, no sideways scroll anywhere, no custom cursor, Lighthouse mobile run (report Performance/Accessibility/CLS numbers; fix anything obvious like oversized images or layout shift).

## 7. Acceptance checklist
- [ ] Matches the six references at 390, fine at 320 and 768, EN + RU.
- [ ] Whole-page pass clean; Lighthouse numbers reported.
- [ ] Desktop unchanged at 1920/1280.
- [ ] `npm run build` passes. Short report.
