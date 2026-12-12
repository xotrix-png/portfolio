# M3 — MOBILE: WORK + SERVICES (fresh chat, after a commit, after M2)

**Read `AGENTS.md`, `DESIGN_SYSTEM.md` (mobile tokens from M1) and `.cursor/rules` first.** Each section already got a basic <900px column when it was built; this step brings it to the references and fixes behaviour on real phones.

Attach: `reference/m_work_default.jpg`, `reference/m_work_scrolled.jpg`, `reference/m_services_default.jpg`, `reference/m_services_open_02.jpg`.

## 1. Do not
Nothing at ≥900px changes. No new packages/colours/fonts, no copy changes. Don't commit/push/deploy.

## 2. INSPECT first
Screenshot both sections at 320/390/430/768 (EN + RU) and list differences from the references before coding.

## 3. Work (<900px, `WorkMobile` or equivalent)
Side padding 20px. Order: header (label + `p. 03`) → title `Selected work` (46px / em 56px) → mono line → for each featured case: full-width cover (aspect 1.444, halftone, **tap = develop colour**, 0.6s crossfade, no lens) → mono caption → big number 96px + `/ 03` → name 46px → niche italic 22px → 2-row spec (Scope, Built with, 13px) → links 16px. Then `/ All work` list (name 28px, niche, links stacked) and the ghost row. Anchors `#work-monterre`, `#work-mark-hollis`, `#work-dolce-vita` land on the case cover top. Images have explicit aspect ratio, mobile `sizes`, lazy except the first.

## 4. Services (<900px)
Header (label, `p. 04`); title `What I make` (46px / em 56px) + serif line 19px; four full-width accordion buttons: number (mono 10px) · name 31px (em 35px) · one-liner 12.5px · plus button 34px. Open body is one column: Included list 13px, How it's built chips 12px, Next step sentence (serif 19px) + `/ Discuss ↗`. Open row gets the tint and the 3px oxblood bar. Only one open at a time; smooth height animation; when a row opens, its top stays in view (scroll it into view if the previous open row collapsed above it). Footer: `Quoted per project` + `( 04 — Process ) ↓`. Proper `aria-expanded`/`aria-controls`.

## 5. Both
Tap targets ≥44px, no sideways scroll at 320, no hover-only information (everything reachable by tap), reduced motion = instant states.

## 6. Acceptance checklist
- [ ] Matches the four references at 390, fine at 320 and 768, EN + RU.
- [ ] Desktop unchanged at 1920/1280.
- [ ] `npm run build` passes. Short report.
