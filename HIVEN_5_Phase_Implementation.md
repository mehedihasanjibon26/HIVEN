# HIVEN — Five-Phase Implementation Prompts

Use with `HIVEN_Original_Brief.md`. Place both files in the project root and feed one phase at a time to Claude Code. Approve each phase before starting the next. The original brief remains unchanged.

# Phase 01 of 05 — Project Foundation & Shared Animation Architecture

## Claude Code implementation prompt

Build only the project foundation for HIVEN, a premium, four-scene raw-honey microsite. Read `HIVEN_Original_Brief.md` in full before making changes. It is the authoritative source for exact asset URLs, copy, coordinates, colors, timings, easing and acceptance criteria. Do not substitute generated assets or change the creative direction.

### 1. Project and stack
- Inspect the current repository first. If empty, scaffold Next.js (App Router), TypeScript, ESLint and npm. Use the existing compatible Next.js version if a project already exists. Do not overwrite unrelated changes.
- Use React, CSS Modules and CSS custom properties, GSAP, Lenis, native Canvas and HTML5 Video APIs. Add Playwright for browser acceptance tests. Install `gsap` and `lenis`; no Three.js, backend, database or additional UI kit is required.
- Build a client-side fixed, fullscreen stage (`100svh`, no native scrolling, no scrollbars, no overscroll). Keep the page shell SSR-safe; use client components only where browser APIs are needed. Load Outfit and Playfair Display with swap, and preconnect to the image proxy.
- **Motion ownership:** the source requires a time-based, discrete scene controller, not a scroll-progress scrub. Keep Lenis available in a small isolated adapter, but do not run active Lenis smoothing on the fixed storytelling stage or let it intercept the gesture controller. Use GSAP for isolated decorative entrances if useful, but the source's single requestAnimationFrame channel engine is the authority for jar, hand, panels and scene state. No competing RAF drivers or ScrollTrigger scrubbing. Smoothness comes from the specified cubic-bezier curves. Never enable native scrolling simply to use Lenis.

### 2. Shared architecture
Create a clean, typed structure such as (adapt to an existing repo if necessary):

```text
src/app/layout.tsx
src/app/page.tsx
src/app/globals.css
src/components/hiven/HivenStage.tsx
src/components/hiven/HivenStage.module.css
src/components/hiven/Navigation.tsx
src/components/hiven/scenes/{Hero,Ingredients,Benefits,FinalScene}.tsx
src/lib/hiven/{assets,types,layout,easing,channels,gestures,cutouts,video-loop,motion-policy}.ts
src/hooks/useHivenController.ts
src/hooks/useReducedMotion.ts
tests/hiven.spec.ts
```

- Declare all seven original source URLs verbatim in an asset manifest. Use raw image/video elements where direct external URLs, video playback or processed blob URLs are necessary; do not rehost, optimize through a different proxy or replace assets. Check runtime availability, decoded dimensions, alpha and CORS when possible; report inaccessible URLs explicitly.
- Implement the 1440×900 design frame, cover scale `s`, contain scale `c`, `F` and `U` helpers, portrait threshold `< 0.9`, all four jar keyframes, shared layout variables and layer order from sections 3–6 and 8. Use measured navigation and label bounds where needed. `s`/`c` are numeric ratios for calculations; use px for derived CSS lengths (avoid invalid length multiplication). Recalculate on resize, including font readiness; snap channels to current scene.
- Implement cropped jar and hand processing exactly as section 1: anonymous CORS image loading, crop rectangles, two 4-neighbour alpha erosions, weighted feather, WebP quality 0.92, blob URL lifecycle. If processing fails, preserve crop geometry using a clipped wrapper around the original URL; if source itself is unavailable, surface the failure and never silently replace it.
- Implement easing functions and a single RAF channel engine supporting live-value retargeting, delays, per-axis durations, cancellable scheduled class changes and deterministic instant state snaps. Channels: `jar`, `hero`, `bene`, `handOut`, `rows`, `scene`, plus intro offset. Keep one persistent jar and one hand element, not copies per scene. Use transform/opacity writes via refs, not React state updates every frame.
- Implement navigation and gestures from section 7c: wheel accumulation 24px, fresh gesture gap 160ms or stronger delta, touch swipe >40px, Arrow/Page keys, Space, Home/End, nav scene mappings. Normalize wheel delta mode, suppress inertial repeat, ignore input during lock rather than queueing. Keep buttons and links keyboard accessible, avoid double activation on focused controls, and do not hijack browser shortcuts.
- Resolve source timing conflict deliberately: 1000ms is the minimum gesture lock; retain the lock until the active transition has settled (including scheduled entrances) to honor one complete gesture/scene and prevent skipping. Explicit nav/Home/End jumps may retarget from live values after canceling stale work. Reduced motion snaps immediately with no transition lock beyond event deduplication. Record this decision as a source ambiguity, not an exact timing match.
- Expose `window.hiven = { go(n, instant), state }` with a live state getter and validate indices. Provide clean mount/unmount lifecycle, RAF/timer/listener cleanup, no hydration errors, no double initialization under React Strict Mode.
- Set up intro readiness, reduced-motion handling and placeholder scene containers only. No finished scene visual implementation in this phase. Keep the shared stage functional for testing scene index changes.

### 3. Verification and stop gate
Run lint, TypeScript typecheck and production build. Add tests for layout math, easing endpoints, scene boundaries, wheel lock, rapid navigation and reduced-motion snaps. Report commands actually run, changed files, pass/fail, missing assets or environment blockers. Never claim tests passed if not run. Maintain a short `HIVEN_PROGRESS.md` with decisions and remaining work. Stop after Phase 01 and wait for explicit approval before implementing Phase 02.

---

# Phase 02 of 05 — Scene 01: Cinematic Hero

## Claude Code implementation prompt

Continue the existing HIVEN project. Read `HIVEN_Original_Brief.md` and `HIVEN_PROGRESS.md`; inspect Phase 01 changes before editing. Implement only scene 0 (hero) and its dependencies. Preserve the shared stage, controller, design tokens and original asset URLs. Do not rebuild the project or begin ingredients, benefits or final scene.

### Build the exact hero
- Use the hero still and two instances of the same original water MP4. Keep the plate under both videos. The frame is cover-fit using `s`, with image/video placement `width:102.78%`, `left:-0.14%`, `top:-5.22%` and video ratio `1168/784`. Match hero fill `#FBF4E9` to the plate haze. No added decorative effects.
- Place the single processed jar at `K0 = F(720,490,290)` using the original bottom-centre transform and shadow. In portrait cap width at `0.48*vw`. Use the shared maximum keyframe width and scale ratio; keep jar outside the background layer.
- Render HIVEN in Playfair Display 400, `#EDE3D4`, line-height 1, letter-spacing -.01em. Measure the real word with a Range after fonts load. Target width `min(960s,0.9vw)` in landscape and `0.9vw` portrait. Align its visible cap centre with the jar's upper quarter using the specified cap height/top offsets; maintain 12px clearance below the nav.
- Implement the five-link navbar exactly: Home, Products, About, Reviews, Contact; mapping 0,1,2,2,3. One row, no logo, no button, subtle left-origin underline hover. Use shared dark/light color state and accessible focus styles.

### Intro and video
- On first load only, plate, both videos and jar rise together from `0.276*vh` to rest over 1600ms using `cubic-bezier(.5,0,0,1)`. Wordmark fades 450ms after 60ms delay, nav fades 350ms. Keep wordmark and nav stationary. Use the font/cutout readiness gate and 3500ms failsafe. Late assets must not replay the intro or cause stale positioning.
- Muted inline playback: A starts from zero; once playing, fade/use opacity 1. Start B 0.6s before A ends, crossfade over 600ms, pause A, swap roles, repeat. Handle autoplay rejection, stalls, readiness and source errors while keeping the still plate visible. Avoid duplicate event listeners and overlapping crossfade timers. Pause when hero is hidden; resume cleanly when returning. Reduced motion shows the still only, with no intro or fades.
- All hero animation integrates with the shared RAF controller; do not introduce a scroll-scrub timeline or active Lenis scrolling. Respect existing scene targets and the source easing values.

### Verification and stop gate
Check 1440×900, 1920×1080, 390×844 and 320×568, including nav fit, wordmark clearance, rock alignment, intro start/end and video seam across several loops. Test reduced motion, blocked autoplay and resize. Use screenshots/video recording where feasible and note any original media availability/alignment issues. Run lint, typecheck and build; update `HIVEN_PROGRESS.md`. Stop after Phase 02; wait for approval before Phase 03.

---

# Phase 03 of 05 — Scene 02: Ingredients Ring

## Claude Code implementation prompt

Read `HIVEN_Original_Brief.md`, especially sections 1, 4–8, and review `HIVEN_PROGRESS.md`. Continue the existing project; keep Phase 01 and Phase 02 behavior intact. Implement only scene 1 (ingredients) and forward/reverse transitions between hero and ingredients.

### Exact design and responsive layout
- Cream background `#FAF4EC`. Five circular chips in source DOM order: Wild Acacia / Floral & light; Lavender / Calms and soothes; Honeycomb / Seals in the flavor; Bee Pollen / Protein & Zinc; Bee Resin / Supports your defences.
- Use sheet 1 quadrants TL/TR/BL/BR and sheet 2 TL respectively; exact URLs from the original manifest. Each circle's `<i>` uses background-size `204.8% 204.8%` and quadrant positions `1.15%`/`98.85%`, no repeat. Use source hairline, 4% padding, font sizes and text colors.
- Desktop chip centers `(230,421)`, `(454,268)`, `(720,196)`, `(988,278)`, `(1212,439)`. Apply `kx=max(c,0.96*vw/1440)` and source `dy` based on nav bottom. Use `max(44px,116c)` diameter and source font formulas.
- Landscape jar `K1=U(720,1012,466)` plus `dy` on y. In portrait apply the source two-row chip layout, sizes, and `w1/y` formula using measured lowest label bottom. Preserve visible intentional cropping at bottom and no label/jar overlaps; adjust only when a documented source formula fails an acceptance viewport.
- Render the same persistent jar, not another image. The ingredient layer stays transparent over the cream base and has no pointer interaction.

### Motion
- 0→1: jar to K1 in 1150ms EJ; hero opacity to 0 in 700ms EP with 6% frame zoom. Remove hero visibility only when safe; pause its videos once hidden.
- `.ingr.on` after 1000ms forward, 600ms returning from a later scene. All five chips enter together: opacity 0→1 in .5s EF and scale .7→1 in .7s EP. No overshoot, bouncing or sequential stagger.
- 1→0: jar to K0 in 1150ms EJ, hero opacity to 1 in 700ms EP; remove entry classes immediately and reset hidden layers according to source. Resume hero video without replaying first-load intro.
- Integrate wheel, trackpad, touch, keyboard and nav with the foundation controller. Preserve discrete gestures and cancel stale entrance callbacks on jumps. Keep the source exact timing unless a documented acceptance conflict requires minimal adjustment. Reduced motion snaps instantly.

### Verification and stop gate
Test forward/back repeatedly, rapid gestures, trackpad inertia, Home/Products links and mobile swipe. Verify 320×568, 390×844, 768×1024, 1440×900, 2560×1440 and short landscape screens for circle crops, labels, clearance, jar cropping and nav fit. Run lint, typecheck, build and applicable browser tests; update `HIVEN_PROGRESS.md` with any exceptions. Do not implement scene 2 or scene 3 yet. Stop and wait for approval.

---

# Phase 04 of 05 — Scene 03: Hand & Benefits

## Claude Code implementation prompt

Read `HIVEN_Original_Brief.md` and `HIVEN_PROGRESS.md`. Continue the existing code; preserve the previous scenes and the single shared animation controller. Implement only scene 2 (benefits), including its forward/reverse transitions with earlier scenes. Do not implement final-scene visuals yet.

### Exact scene composition
- Fullscreen panel `#F2E6D3`, resting at translateY(100%). Build three rows with circular thumbnails from sheet 2 TR, BL, BR; retain the exact crop, border, padding, font and row metrics in sections 5–6 and 8.
- Copy verbatim: **Clean Energy** — “Natural sugars give steady energy that lasts all through the day.” **Soothes Throat** — “One warm spoonful coats and calms a dry, tired throat.” **Raw & Unfiltered** — “Never heated or filtered, so each enzyme and pollen grain is kept.” Treat this as supplied fictional demo copy; do not invent additional health claims.
- Landscape rows left `ul+915c`, top 50%, translateY(-44%); use exact sizing and spacing. Portrait rows stack at top with source margins and font clamps. Apply a minimal short-landscape layout correction if the minimum sizes cause overflow, preserving readable text and separation from the jar/hand; record the exception.
- Use the processed original hand (`858×262` crop) from Phase 01. Keep hand z-index 6 in front of jar z-index 5, with transform-origin `0 0`. Landscape K2 starts `U(465,640,300)`; `hw=3.05*K2.w`, `hx0=K2.x-.56*hw`, re-anchor jar centre at `hx0+.63*hw`, and set hand top `K2.y+.13*(K2.w*JAR_R)-.30*(hw*HAND_R)`. Use source portrait width, y and hand multiplier 3.2, centered at palm.
- Hand and jar must appear physically connected, with fingers occluding the bottom roughly 10% of the jar. No duplicates, manual image substitutions or separate jar animation timelines.

### Motion
- On entering scene 2, jar to K2 in 1150ms EJ; panel `bene` to 1 in 650ms EP; rows channel to 1 in 500ms EF. Hand rises with the panel using `translate3d(hx0-handOut*(hx0+1.05*hw),handTop+(1-bene)*vh,0)`.
- `.bene.on` after 550ms forward and 350ms coming back from scene 3. Rows individually fade in over .6s EF and move from +60px over 1s EJ; stagger row 2 by .12s and row 3 by .24s.
- On reverse to ingredients/hero, use the source destinations, clear stale classes/timers, slide the panel and hand back down together, and restore appropriate hero/ingredient channels. Ensure direct About/Reviews jumps also settle correctly from any implemented scene.
- Prepare shared return-from-final targets for Phase 05 without building the final visual: handOut to 0 after 150ms over 650ms, rows after 300ms; keep exact state-specific timing. Reduced motion remains instant.

### Verification and stop gate
Test 1↔2, 0↔2 via navbar, rapid input, resizing and reduced motion. Inspect jar/palm occlusion at multiple desktop, portrait and short landscape sizes; confirm no overlapping text, rows or navigation. Run lint, typecheck, build and applicable Playwright tests. Record screenshots, exceptions and actual test results in `HIVEN_PROGRESS.md`. Stop after Phase 04 and wait for approval before Phase 05.

---

# Phase 05 of 05 — Scene 04: Final Cinematic Scene & Full QA

## Claude Code implementation prompt

Read `HIVEN_Original_Brief.md` in full and `HIVEN_PROGRESS.md`. Continue from Phase 04. Implement the fourth and final scene, complete all reverse/direct transitions, and verify the complete production-ready demo. Do not add features outside the supplied brief.

### Final scene design
- Fullscreen panel fill `#2B1F14`, initially at translateY(100%). Use the exact original kitchen plate from the manifest, in the cover-fit frame at width 100%, left 0, top -3.75%. No generated or rehosted background.
- Use the same persistent jar at `K4=F(720,697,183)` in both portrait and landscape. Align its bottom with the wooden pedestal; verify actual source media and avoid visual jumps or duplicated jars.
- Center CTA at `ut+150c` desktop and `max(84,0.13*vh)` portrait. Exact tagline two lines: FROM THE HIVE, / STRAIGHT TO YOU. Playfair Display 400, light text, letter spacing .2em, line-height 1.3. Use source size formulas. Discover is a bordered pill with exact source styling, hover inversion and return-to-hero action. No checkout, additional footer or extra section.

### Cinematic transition and reverse journey
- From scene 2 to 3, animate jar axes independently on one continuous path: x 700ms EJ, y 1600ms EY, width 1600ms EJ. The jar leaves the hand, centers and sinks onto the pedestal without stopping. From any other scene, jar to K4 in 1150ms EJ.
- HandOut to 1 over 600ms EP, rows to 0 over 400ms EF, scene panel to 1 after 350ms over 650ms EP. Keep layer ordering correct and ensure benefit content is no longer visible through the final panel. Nav turns light only once scene progress > .96.
- `.scene.on` after 1350ms: tagline rises 24px, opacity .9s ease, transform 1s cubic-bezier(.22,1,.36,1); button rises 18px, same timing with 150ms delay. Ensure its focus and pointer interaction are enabled only when the scene is active.
- On reverse 3→2, restore the source K2, handOut delay 150ms/650ms, rows delay 300ms, `.bene.on` 350ms; lower the final panel and restore nav ink. Handle 3→0/1 direct jumps and Discover → 0. The intro must never replay. Implement canonical hidden-channel targets for every scene so direct jumps cannot retain stale panels, rows, hand or CTA. Use live-value retargeting, cancel stale callbacks, no native scroll.
- Ensure every source state is reachable by wheel, touch, arrow/Page keys, Space, Home/End and nav. Preserve the 1000ms minimum lock plus completion guard from Phase 01; rapid/inertial input must not skip scenes. Explicit nav jumps may cancel a transition deliberately. Reduced-motion preferences snap scenes immediately and leave hero video stopped.

### Final acceptance and production checks
- Test the complete journey 0→1→2→3→2→1→0; all nav links, Discover, direct `window.hiven.go(n, instant)` calls, transition interruption, rapid trackpad bursts, touch swipes, focus visibility, keyboard navigation, reduced motion, resize and video pause/resume.
- Test viewports: 320×568, 375×667, 390×844, 430×932, 768×1024, 820×1180, 568×320, 844×390, 1024×768, 1366×768, 1440×900, 1920×1080, 2560×1440. Include short landscape and portrait tablets. Check source acceptance criteria: one-row nav, min 11px text, at least 24px tap targets, no unintended UI clipping or overlaps. The ingredient jar crop and hand extending beyond viewport are intentional.
- For source formulas that fail on extreme sizes, preserve desktop reference geometry and make the smallest adaptive correction; prioritize accessibility/visibility and record the exact viewport and change. Do not hide required text to pass checks.
- Check exact asset URLs, real CORS/crop quality, intro and loop seams, console errors, hydration, accessibility, load failures and cleanup. Use browser screenshots at each settled state and a real transition recording when possible; no pixel-perfect claim without reference media comparison. Test Chromium and other available browser engines; report unavailable environments.
- Run npm lint, typecheck, production build and Playwright acceptance suite. Repair issues within scope. Ensure no secrets, node_modules, .next or generated logs are tracked; provide `.gitignore`, README setup instructions and Netlify-compatible deployment notes. Do not push or deploy without explicit instruction.
- Update `HIVEN_PROGRESS.md` with a scene-by-scene acceptance matrix, tests actually run, remaining issues, and deviations from the brief. Deliver a concise completion summary and stop. Do not add a sixth phase.

---

