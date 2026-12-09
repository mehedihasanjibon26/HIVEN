# HIVEN — Phase 01 foundation
Implemented: source asset manifest, crop pipeline/fallback geometry, layout math, animation channels and gesture handling, single persistent jar and hand, scene placeholders, reduced motion and debug hook, Playwright tests.
Pending: scene visuals, full font/label measurement, background/video looping, actual per-scene entrance classes and exhaustive responsive QA (Phases 02–05). Asset availability and browser CORS not verified here.
Decisions: 1000 ms is minimum gesture lock, with longer lock for full entrances. Lenis is available for explicitly scrollable pages only; fixed stage uses its own RAF, with no simultaneous GSAP or Lenis transform control. Landscape row width and desktop K1 crop are clamped as documented safety adjustments. Font load uses external CSS at runtime, not build-time font downloads.
Run npm run typecheck, npm run lint, npm run build, npm run test:e2e locally. Stop before Phase 02.

Phase 02: Hero plate, dual-video loop, measured wordmark and shared intro installed. Local typecheck, lint and build passed. Browser/asset checks pending.

Phase 02: Hero plate, dual-video loop, measured wordmark and shared intro installed. Local typecheck, lint and build passed. Browser/asset checks pending.

Phase 03: Five ingredient chips, exact sheet crops, simultaneous entrance, persistent jar and measured label clearance installed. Narrow label widths and jar clearance adjust only when needed. Typecheck, lint and build passed. Browser and external asset verification pending. Phases 04 and 05 remain unimplemented.

Phase 04: Benefits panel, three exact sheet crops and copy, staggered row entrances, existing shared jar and palm synchronization, measured row placement and portrait clearance installed. Local typecheck, lint and build passed. Browser and asset verification pending. Stop before Phase 05.

Phase 05: Final kitchen plate, CTA and Discover, final entrance and hidden focus management installed. Local typecheck, lint and build passed. Run Playwright suite and manual asset/visual QA using docs/HIVEN_FINAL_QA.md before marking the website complete.
