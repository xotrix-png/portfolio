# M1 — MOBILE FOUNDATION (send first, in a fresh chat, after a commit)

The desktop site is finished: Hero, Manifesto, Work, Services, Process, About, Contact. Now we do the mobile pass in 4 steps. This step builds only the shared base that the next three steps rely on. **Read `AGENTS.md`, `DESIGN_SYSTEM.md` and `.cursor/rules` first.**

Attach: `reference/FLOW_full_page_960_preview.jpg` (desktop order), `reference/hero_B2_paper_mobile_390.jpg`, `reference/m_work_default.jpg`, `reference/m_contact_default.jpg` (to see the mobile header, side padding and footer rhythm).

## 1. Do not
- Do not change anything at **≥900px**. Desktop must be pixel-identical before/after (compare screenshots at 1920×1080 and 1280×720).
- No new colours, fonts or packages. No copy changes. No redesign of any section yet (that is steps M2–M4).
- Don't commit/push/deploy.

## 2. INSPECT first
Before writing code, report back in 5–10 lines: which breakpoint(s) the project uses (expected: `(min-width: 900px)` in `useIsDesktop` and CSS), which sections already have a <900px layout and how complete it is, how Hero/Manifesto build their 390×844 mobile frame, where the custom cursor and Lenis are disabled on touch, and any place that causes horizontal scroll at 390px. Then implement.

## 3. Tasks
1. **One breakpoint, one source.** Keep `900px` as the only desktop/mobile switch. Add CSS custom media or a single shared constant (e.g. `--bp-desktop` comment + `src/lib/breakpoints.ts`) and make sure every component uses it; no stray `768`, `1024` etc. Markup must not branch on JS for layout (CSS media queries only; `useIsDesktop` only for effects/ScrollTriggers, as already documented).
2. **Mobile tokens.** In `DESIGN_SYSTEM.md` and the global CSS add a short mobile scale: side padding 20px, section vertical rhythm, the mobile type sizes used by the references (titles 46–64px with em sizes, body 17.5px / 1.42, mono labels 9.5–10px, links 16–18px). Use `clamp()` so 320px still fits and 430px is not cramped. Section components will consume these in M2–M4.
3. **Header / navigation on phone.** The hero nav (`#work #services #about #contact` + EN/RU) must work at 320–899px: either fits in one line per `hero_B2_paper_mobile_390.jpg`, or collapses into a simple menu button that opens a full-screen paper panel with the same links and EN/RU. Tap targets ≥44px, focus trap + Esc when open, closes on link tap, Lenis anchor glide still works.
4. **Touch and motion.** On `(hover: none), (pointer: coarse)` and on `prefers-reduced-motion`: no custom cursor (native only), no lens, no parallax, no per-frame pointer listeners attached at all (not just hidden). Lenis: native touch scrolling (no smooth-touch hijack). Pins (Manifesto, Process) are already disabled <900px; confirm, don't add new ones.
5. **No horizontal overflow.** `html, body { overflow-x: clip }` is a last resort; first find and fix the real overflowing elements. At 320, 360, 390, 430 and 768px the page must not scroll sideways.
6. **Viewport basics.** `viewport` meta via Next metadata (`width=device-width, initial-scale=1`, no `maximum-scale`), `100svh/100dvh` instead of `100vh` where a full-screen block is used, safe-area insets for the header, inputs ≥16px font-size (no iOS zoom), `-webkit-tap-highlight-color: transparent` with a visible `:focus-visible` instead.
7. **Images.** Every `next/image` has a `sizes` that serves small files on phones (e.g. `(max-width: 899px) 100vw, …`). Only the first-screen image is `priority`.

## 4. Acceptance checklist
- [ ] Desktop screenshots at 1920 and 1280 unchanged.
- [ ] 320/360/390/430/768: no sideways scroll, header usable, EN/RU switches everything.
- [ ] No custom cursor and no pointer listeners on touch (check in DevTools device mode + Performance panel).
- [ ] `npm run build` and `npm run lint` pass.
- [ ] Short report: what you changed, file list, anything you skipped and why.
