# M2 — MOBILE: HERO + MANIFESTO (fresh chat, after a commit, after M1)

Hero and Manifesto already have a 390×844 mobile frame. This step checks them against the references on real phone widths and fixes what's off. **Read `AGENTS.md`, `DESIGN_SYSTEM.md` (incl. the mobile tokens added in M1) and `.cursor/rules` first.**

Attach: `reference/hero_B2_paper_mobile_390.jpg`, `reference/manifesto_mobile_default_390.jpg`, `reference/manifesto_mobile_scrolled_390.jpg`.

## 1. Do not
- Nothing at ≥900px changes. No new packages/colours/fonts, no copy changes, no redesign. Don't commit/push/deploy.
- Keep the existing artboard approach for these two sections unless it fails the checks below; if you think it must be replaced, stop and explain instead of rewriting.

## 2. INSPECT first
Screenshot both sections at 320, 360, 390, 430 and 768 (EN and RU) and list the differences from the references before changing code.

## 3. Tasks
1. **Scaling between widths.** The 390 frame must look right from 320 to 899px: at 320 nothing is clipped or overlapping, at 600–899 it doesn't become a giant blown-up phone (cap the scale or switch to a centred max-width column, whichever keeps the look of the reference).
2. **Hero.** Name, photo, red circle on the name, the three work thumbnails, Bangkok time, contacts and nav all present and readable; thumbnails tap to `#work-monterre`, `#work-mark-hollis`, `#work-dolce-vita` if that was wired on desktop. No lens on touch; if the photo has a lens effect, show the developed/final state or a tap-to-develop crossfade instead.
3. **Manifesto.** No pin on mobile. The "words appear" effect becomes a simple scroll reveal (or all words visible if reduced motion). Follow default → scrolled references for hierarchy. "Selected work ↓" glides to `#work`.
4. **RU.** Long Russian strings don't overflow; RU italics use Cormorant (Latin "Nikita" stays Fraunces).
5. **Performance.** First screen LCP image is sized for mobile (`sizes`), no layout shift while fonts/images load.

## 4. Acceptance checklist
- [ ] Matches the three references at 390 (EN), no clipping at 320, sane at 768.
- [ ] RU checked at 320 and 390.
- [ ] Desktop unchanged at 1920/1280.
- [ ] `npm run build` passes. Short report with screenshots list and anything skipped.
