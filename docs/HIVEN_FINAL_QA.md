# HIVEN final acceptance

Run from project root (Windows PowerShell):

```powershell
npm.cmd run typecheck
npm.cmd run lint
npm.cmd run build
npx.cmd playwright install chromium
npm.cmd run test:e2e
```

For final-specific tests: `npm.cmd run test:e2e -- tests/final.spec.ts`.

## Manual verification (not claimed as completed)
- Hero: original plate, both video loops, wordmark, intro, no flash or jump. Check video network status and CORS/cutout edges.
- Ingredients: five crops and labels, no accidental overlap, intentional jar crop.
- Benefits: three rows and palm contact, no gap or inappropriate finger overlay.
- Final: original kitchen image, jar bottom on pedestal, dark nav, exact tagline, Discover returns to hero without replaying intro.
- Test slow and rapid forward/reverse gestures, physical phone touch swipes, nav direct jumps, keyboard, resizing, reduced motion. Check Chromium plus Safari/Firefox if available. Capture screenshots at desktop and mobile sizes.
- Check browser console and network tab for failed asset requests, hydration warnings, CORS, video buffering and font failures. Do not substitute assets without approval.

The fixed-stage RAF controller remains the sole owner of scene transforms. Lenis and GSAP remain installed but are not allowed to compete with it; no native scroll.

For Netlify, use the existing Next.js project with build command `npm run build` and the Netlify Next.js runtime. Do not deploy until local QA passes. Ensure `.gitignore` excludes node_modules, .next, .netlify and test artifacts before pushing.
