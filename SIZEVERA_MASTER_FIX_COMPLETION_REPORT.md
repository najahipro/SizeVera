# SIZEVERA — MASTER FIX & PRODUCTION QUALITY COMPLETION REPORT

- **Project:** SizeVera (`https://sizevera.com/`)
- **Repository:** `C:\Users\amina\OneDrive\Documents\SizeVera-release` (branch `main`, GitHub `najahipro/SizeVera`)
- **Source Audit:** `SIZEVERA_MASTER_FIX_REPORT.md` (consolidated Gemini, Manus, PowerShell, Playwright, Desktop/Mobile/Responsive QA, PDF Verification, and Website Readiness handoff)
- **Date Completed:** December 4, 2026
- **Deployment Status:** **Local build & verification complete; committed locally only. NOT pushed to GitHub, NOT deployed to Cloudflare, ads NOT enabled, AdSense NOT submitted.**

---

## 1. Executive Summary

All reproducible Critical, High, Medium, and Low defects across shared site components (`SITE-01`–`SITE-07`) and all 30 tools (`T01`–`T30`) have been investigated in source code, fixed where genuinely reproducible, verified with automated unit tests (`Vitest`), TypeScript/Astro static checks (`astro check`), production static build (`astro build`), and real headless Chromium verification (`Playwright`) against the freshly built `dist/` bundle.

### Verification Summary
- **Vitest Unit & Regression Suite:** **33/33 test files, 250/250 tests PASSED** (including 7 new regression tests in `tests/masterFixRegressions.test.ts`).
- **Astro Type Check (`astro check`):** **0 errors**.
- **Astro Production Build (`astro build`):** **48/48 static pages built cleanly**.
- **Playwright Route Smoke Suite:** **43/43 routes PASSED** (all 30 tool pages, homepage, `/blog/`, 4 published blog articles, and 7 legal/info pages — HTTP 200, 0 console errors, 0 uncaught page errors, 0 horizontal overflow).
- **Playwright Targeted Functional, Dark Mode & Viewport Suite:** **18/18 checks PASSED** (desktop `1440×900`, mobile portrait `360×800`, narrow mobile `320×640`, mobile landscape `800×360`, Light & Dark Mode).
- **External Manufacturer Link Verification:** Replaced broken Nike 404 URLs and Converse redirect-trap URL in `shoeSizeRegistry.ts`; live HTTP 200 responses verified.
- **Pre-existing Dirty Workspace Files Preserved:** `package.json`, `package-lock.json`, and untracked `mobile-test.png` were intentionally left untouched and excluded from the commit.

---

## 2. Site-Wide & Shared Component Remediation (`SITE-01` – `SITE-07`)

| ID | Area / Reported Issue | Root Cause & Action Taken | Changed Files | Status |
|---|---|---|---|---|
| **SITE-01** | **Header & All Tools Mega-Menu:** Truncated tool names in mega-menu; Dark/Light trigger & chevron contrast. | `<nav>` carried `whitespace-nowrap` which inherited into menu links, and `NavItemTool.astro` applied `line-clamp-2`. Overrode with `whitespace-normal`, removed `line-clamp-2`, added `title` attributes, widened mega-menu container (`max-w-[1440px]`, `xl:grid-cols-6`), and made Light/Dark trigger/chevron colors explicit. Verified 0 clipped links across 30+ menu items in Playwright. | `src/components/layout/Header.astro`, `src/components/layout/MegaMenuAllTools.astro`, `src/components/layout/NavItemTool.astro` | **FIXED AND VERIFIED** |
| **SITE-02** | **Blog Homepage & Articles:** White Light Mode background, 4 published articles, crisp cover images, no unpublished drafts exposed. | Inspected built `/blog/` and all 4 article routes (`meet-sizevera`, `how-to-measure-ring-size`, `how-to-use-online-ruler`, `how-to-calculate-square-footage`). Verified white Light Mode background, all 4 cover images (`1024×682`), 0 draft leaks in routes or sitemap. | *(Verified in existing build)* | **ALREADY CORRECT / NOT REPRODUCIBLE** |
| **SITE-03** | **Responsive Viewports (`360×800`, `320×640`, `800×360`) & Modal Scrollability:** Horizontal overflow checks and small-screen calibration modal clipping. | Added `max-h-[92vh] overflow-y-auto` to calibration modals (`T01`, `T02`, `T05`), `whitespace-nowrap shrink-0` on Copy Results (`T13`), enlarged touch targets (`T15`, `T21`). Verified 0 horizontal overflow across `360×800`, `320×640`, and `800×360` and scrollable calibration modal at `320×640`. | `OnlineRulerTool.astro`, `ActualSizeTool.astro`, `CircleVisualizerTool.astro`, `ShoeSizeConverterTool.astro`, `NecklaceVisualizerTool.astro`, `BoxDimensionVisualizerTool.astro` | **FIXED AND VERIFIED** |
| **SITE-04** | **Dark Mode Contrast Across Tools & Printables:** Printable tools (Batch 06), Ring Sizer badge, Furniture/Rug floorplan SVG contrast in Dark Mode. | Fixed Dark Mode input/select/label/header/footer styling in `PrintableToolsTool.astro`, `GraphPaperGeneratorTool.astro`, `CustomGridPaperGeneratorTool.astro`; fixed SVG Dark Mode fills/strokes in `RingSizerTool.astro`, `FurnitureSizeVisualizerTool.astro`, `RugSizeVisualizerTool.astro`, `PrintSizeDpiCalculatorTool.astro`. Preserved beige Light Mode outside `/blog/*` and white printable SVG paper. | `PrintableToolsTool.astro`, `GraphPaperGeneratorTool.astro`, `CustomGridPaperGeneratorTool.astro`, `RingSizerTool.astro`, `FurnitureSizeVisualizerTool.astro`, `RugSizeVisualizerTool.astro`, `PrintSizeDpiCalculatorTool.astro` | **FIXED AND VERIFIED** |
| **SITE-05** | **Technical SEO, Sitemap, Robots & Redirects:** Clean canonicals, 48 routes, no draft URLs, valid `robots.txt` and `_redirects`. | Audited `public/robots.txt`, `public/_redirects`, and generated `dist/sitemap.xml` (48 clean URLs, 4 published blog articles, 0 drafts). | *(Verified in existing build)* | **ALREADY CORRECT / NOT REPRODUCIBLE** |
| **SITE-06** | **Legal, Privacy, Cookies & AdSense Readiness:** Honest disclosure of `localStorage`, GTM Consent Mode defaults, contact channels, and disabled ads. | Audited `src/pages/privacy.astro` and `src/pages/cookies.astro`: accurately disclose `color-theme` and `sizevera_screen_calibration_v1` `localStorage`, `GTM-NVVP5PVD` with Consent Mode defaults `denied`, ads disabled, `contact@sizevera.com`, Formspree, and Cloudflare Email Routing. | *(Verified in existing build)* | **ALREADY CORRECT / NOT REPRODUCIBLE** |
| **SITE-07** | **Zero Console / Runtime / Build Errors:** Clean TypeScript checking and zero client console/page errors across all routes. | Fixed `astro check` errors (`PhoneComparisonTool.astro` nullable resolution, `ScreenSizeCalculatorTool.astro` null-safe `root?.querySelectorAll`) and duplicate HTML `class=` attributes in `T02`, `T14`, `T15`, `T16`. Verified 0 `astro check` errors and 0 browser console/page errors across 43 routes. | `PhoneComparisonTool.astro`, `ScreenSizeCalculatorTool.astro`, `ActualSizeTool.astro`, `BraceletSizeCalculatorTool.astro`, `NecklaceVisualizerTool.astro`, `PaperSizeComparisonTool.astro` | **FIXED AND VERIFIED** |

---

## 3. Tool-by-Tool Remediation Matrix (`T01` – `T30`)

| Tool | Reported Issues & Root Causes | Fix Implemented | Changed Files | Status |
|---|---|---|---|---|
| **T01 Online Ruler** | Vertical marker layout stayed horizontal; pointer drag lacked capture; H→V span clamping had no notice; Lock button lacked active styling/`aria-pressed`; PPI `+/-` did not apply live; `Exit Fullscreen` text leaked; calibration modal clipped on short screens; Physical Ruler fit message was static. | Updated vertical markers (`flex-row`, `height: 32px`, `translateY(-50%)`, `cursor-ns-resize`, horizontal inner line), unified Pointer Events with `setPointerCapture`, added H→V clamp notice, active blue Lock styling + `aria-pressed`, live PPI `+/-` application, hidden `Exit Fullscreen` span when not fullscreen, `max-h-[92vh] overflow-y-auto` modal, and dynamic Physical Ruler fit message. Verified in Playwright. | `src/components/tools/OnlineRulerTool.astro` | **FIXED AND VERIFIED** |
| **T02 Actual Size Visualizer** | Modal close button used raw text; modal clipped on small screens; `<1%` scale rounded to `0%`; dimension pills clipped/overlapped; duplicate `class=` attr; Square mode height desynced; missing inline validation. | Added crisp SVG X close icon + scrollable modal, `<1%` scale formatting, auto-sized clamped dimension pills, removed duplicate `class=`, synced height in Square mode, and added `#actual-dim-hint` inline validation. | `src/components/tools/ActualSizeTool.astro` | **FIXED AND VERIFIED** |
| **T03 Object Size Comparison** | 4th comparison table row clipped by `max-h-[170px]`; `mm` precision truncated; dimension pills overflowed; Center button stayed active in Side-by-Side mode; invalid inputs lacked feedback. | Removed `max-h-[170px]` clipping, increased `mm` precision to 2 decimals (`53.98 × 85.60 mm`), clamped dimension pills, disabled `#btn-center` in Side-by-Side mode, and added red-border invalid-input feedback. | `src/components/tools/ObjectComparisonTool.astro` | **FIXED AND VERIFIED** |
| **T04 Online Protractor** | Decimal angles rounded before radian conversion (`45.75°`); `cy` shifted between 180°/360°; out-of-range angles had no warning; preset active state desynced; High Contrast toggle lacked distinct active state; base radius clipped. | Preserved 2-decimal precision (`45.75°` → `0.7985 rad`), unified `cy`, added `#protractor-angle-hint` out-of-range validation, synced `.angle-preset` highlights, styled High Contrast active state, and reduced base radius `R`. Verified in Playwright. | `src/components/tools/OnlineProtractorTool.astro` | **FIXED AND VERIFIED** |
| **T05 Circle Size Visualizer** | Raw text close button; unscrollable modal on small screens; clipped diameter/radius pills; `0%` scale rounding; missing inline validation. | Added SVG X close icon + scrollable modal, auto-sized clamped pills, `<1%` Fit scale label, and `#circle-dim-hint` inline validation. | `src/components/tools/CircleVisualizerTool.astro` | **FIXED AND VERIFIED** |
| **T06 TV Size Comparison** | `renderViewingDistances()` sliced to 2 TVs (hiding TV C & D); wall-width bracket collided with aspect label; custom diagonal left preset highlighted; missing diagonal bounds validation; tight 4-TV spacing. | Removed `.slice(0, 2)` so all active TVs appear, shifted wall-width bracket down, cleared stale preset highlight on custom diagonal edits, added `15–150 in` validation, and widened 4-TV gap. Verified in Playwright (`count=3` after adding TV C). | `src/components/tools/TvComparisonTool.astro` | **FIXED AND VERIFIED** |
| **T07 Screen Size Calculator** | Mode-switch lost canonical dimensions; Reset left stale ratio preset / unit / toggle states. | Updated canonical `state.wVal`/`hVal`/`diagVal` on mode switch before `compute()`; added `syncRatioPresetHighlight()`, `syncUnitButtons()`, and `syncToolbarToggles()` invoked on Reset. Verified in Playwright. | `src/components/tools/ScreenSizeCalculatorTool.astro` | **FIXED AND VERIFIED** |
| **T08 Monitor Size Comparison** | Card footer `data-mon-ratio` and `data-mon-ppi` went stale on diagonal/resolution edits; invalid inputs lacked feedback. | Live-updated card footer ratio and PPI on edits and added invalid-input feedback. | `src/components/tools/MonitorComparisonTool.astro` | **FIXED AND VERIFIED** |
| **T09 Phone Size Comparison** | Custom mode retained stale `p.resolution`; 4-phone side-by-side spacing and overlay top labels collided; invalid inputs lacked feedback. | Cleared `p.resolution = null` in Custom mode, improved 4-phone spacing and overlay label stacking, and added invalid-input feedback. | `src/components/tools/PhoneComparisonTool.astro` | **FIXED AND VERIFIED** |
| **T10 Aspect Ratio Calculator** | `swapDimensions()` did not sync `Land`/`Port` button state or `aria-pressed`; Unlocked mode showed misleading sub-pixel rounding note. | Synced orientation button state + `aria-pressed` in `swapDimensions()`, and suppressed sub-pixel rounding note when ratio lock is off. | `src/components/tools/AspectRatioCalculatorTool.astro` | **FIXED AND VERIFIED** |
| **T11 Ring Sizer** | Dark Mode diameter badge had poor contrast; slider ticks low contrast; credit card calibration text inaccurate; missing diameter bounds hint. | Applied `fill-white dark:fill-slate-800 stroke-slate-300 dark:stroke-slate-600` to SVG badge, improved slider tick contrast, corrected `85.60 mm` credit card text, and added `#ring-diam-hint` (`10–30 mm`). Verified in Playwright. | `src/components/tools/RingSizerTool.astro` | **FIXED AND VERIFIED** |
| **T12 Ring Size Converter** | Extreme out-of-range diameters/circumferences clamped silently; chart search matched hidden columns and lacked an empty state. | Added strict chart range check (`13.0–24.0 mm` diameter / `40.8–75.4 mm` circumference) displaying `"Out of range"`, filtered visible columns only, and added `"No matching ring sizes found"` empty state. Verified in Playwright. | `src/components/tools/RingSizeConverterTool.astro` | **FIXED AND VERIFIED** |
| **T13 Shoe Size Converter** | Nike official guide URLs returned HTTP 404 and Converse hit a redirect trap; extreme foot lengths clamped silently; `US Women` appeared in Kids modes; chart search lacked empty state; Copy Results wrapped awkwardly. | Updated Nike URLs (`mens-footwear`, `womens-footwear`, `kids-footwear`) and Converse URL (`https://www.converse.com/us/en/size-chart-guide`) — live HTTP 200 verified; rejected out-of-range foot lengths with `"Out of range"`; hid/disabled `US Women` in Kids modes; added `"No matching sizes found"` empty state; added `whitespace-nowrap shrink-0` on Copy Results. Verified in Playwright & Vitest. | `src/core/data/shoeSizeRegistry.ts`, `src/components/tools/ShoeSizeConverterTool.astro` | **FIXED AND VERIFIED** |
| **T14 Bracelet Size Calculator** | Zero-allowance range collapsed incorrectly; unrealistic wrist/allowance values accepted; `#res-range` Light Mode contrast low; duplicate `class=` on SVG rects. | Fixed `allowanceCm === 0 ? wristCm : ...` in `braceletEngine.ts`, added wrist (`5–40 cm`) & allowance (`0–15 cm`) validation, improved `#res-range` contrast (`text-slate-600`), and removed duplicate `class=`. Verified in Vitest. | `src/core/geometry/braceletEngine.ts`, `src/components/tools/BraceletSizeCalculatorTool.astro` | **FIXED AND VERIFIED** |
| **T15 Necklace Length Visualizer** | Secondary unit label duplicated primary unit in cm mode; hidden strands skewed adjacent-chain differences; `length-input` clamped mid-typing; color swatches too small; duplicate `class=`. | Showed opposite unit (`in` in cm mode), excluded hidden strands from visible chain diffs (`Hidden` label), deferred clamping to `change`, enlarged swatch targets (`min-w-[20px] min-h-[20px]`), and removed duplicate `class=`. | `src/components/tools/NecklaceVisualizerTool.astro` | **FIXED AND VERIFIED** |
| **T16 Paper Size Comparison** | Width pill overflowed narrow shapes; duplicate `class=` attr; invalid inputs lacked feedback. | Auto-sized & clamped width pill, removed duplicate `class=`, and added invalid-input feedback. | `src/components/tools/PaperSizeComparisonTool.astro` | **FIXED AND VERIFIED** |
| **T17 Photo Size Visualizer** | `#toggle-dims` active/inactive classes desynced; Reset left `#in-crop-x`/`#in-crop-y` dirty; width pill overflowed; invalid inputs lacked feedback. | Fixed `#toggle-dims` classes, restored crop X/Y to `50` on Reset, auto-sized clamped width pill, and added invalid-input feedback. | `src/components/tools/PhotoSizeVisualizerTool.astro` | **FIXED AND VERIFIED** |
| **T18 Business Card Size Comparison** | Dropdown names clipped; 3–4 card bottom labels collided; `Full:` bleed callout remained when Bleed unchecked; generic safe-margin error; `#toggle-dims` class desync. | Unclipped dropdown names, staggered 3–4 card bottom labels with wider gap, hid `Full:` callout when Bleed unchecked, added exact invalid-axis Safe Margin error message, and fixed `#toggle-dims` classes. | `src/components/tools/BusinessCardSizeComparisonTool.astro` | **FIXED AND VERIFIED** |
| **T19 Envelope Size Guide** | Misplaced search icon and narrow dropdown hit area; Reset/state desync across orientation, folding, and compare checkboxes; missing custom dimension validation; smallest fitting envelope didn't auto-recompute. | Fixed search icon & dropdown hit area, centralized control sync in `renderAll()`, added `#env-dim-hint` inline validation, and auto-recomputed smallest fitting envelope on custom dimension edits. | `src/components/tools/EnvelopeSizeGuideTool.astro` | **FIXED AND VERIFIED** |
| **T20 Print Size & DPI Calculator** | Mode 3 cards conflated uniform Effective Fit/Fill PPI with raw frame H/V PPI; dimension pill lacked Dark Mode contrast and left label clipped. | Clearly distinguished Effective Fit/Fill PPI vs raw frame H/V PPI in cards & diagram; added Dark-Mode-friendly auto-sized pill and clamped left label. | `src/components/tools/PrintSizeDpiCalculatorTool.astro` | **FIXED AND VERIFIED** |
| **T21 Box Dimension Visualizer** | Reset didn't sync Wireframe/Dims/Grid checkboxes, unit/proj/basis buttons, or grid background; Fit mode Box Interior label overlapped and ignored `showDims`; `m`/`ft`/`in` lacked 2-decimal precision; tiny remove button; missing validation. | Synced all checkboxes, buttons, and grid background on Reset; offset Box Interior label above box and respected `showDims`; formatted `m`/`ft`/`in` to 2 decimals; enlarged remove tap target; added invalid-input feedback. | `src/components/tools/BoxDimensionVisualizerTool.astro` | **FIXED AND VERIFIED** |
| **T22 Furniture Size Visualizer** | Dark Mode floorplan walls, furniture names, dims, and grid had poor contrast; clearance & furniture labels collided; missing room validation; Reset Room left unit/controls stale. | Added Dark Mode wall/text/grid contrast (`dark:stroke-slate-200`, `dark:fill-slate-100`), collision-aware labels with `<title>` tooltips, `#fur-room-hint` validation, and full Reset Room sync. Verified in Playwright. | `src/components/tools/FurnitureSizeVisualizerTool.astro` | **FIXED AND VERIFIED** |
| **T23 Rug Size Visualizer** | Decimal input truncated by integer step; auto-named rug titles stayed stale after edits; oversized rugs lacked headline warning; Dark Mode room border/grid low contrast; missing validation. | Enabled `step="any"` (up to 2 decimals), dynamically updated auto-named rug titles, added oversized-rug headline warning, improved Dark Mode border/grid contrast, and added invalid-input feedback. | `src/components/tools/RugSizeVisualizerTool.astro` | **FIXED AND VERIFIED** |
| **T24 Room Area Calculator** | Reset left tabs/panels/units out of sync; `#comb-error-msg` sat below list; extreme-aspect caption collided; L-shape label sat in cutout; `1 packs` grammar; `#res-area-waste` Light Mode contrast low. | Added atomic `syncAllControlsFromState()` on Reset, moved `#comb-error-msg` above `#combined-sections-list`, increased extreme-aspect caption clearance, placed L-shape label inside solid quadrant, fixed `1 pack` vs `packs`, and bumped `#res-area-waste` to `text-emerald-700`. Verified in Playwright. | `src/components/tools/RoomAreaCalculatorTool.astro` | **FIXED AND VERIFIED** |
| **T25 Tile Layout Calculator** | Rotate 90° didn't swap `tileW`/`tileL` inputs; manual tile edit left preset selected; Dense Layout label lacked pill background; `1 tiles` / `1 positions` grammar. | Swapped `tileW`/`tileL` and synced inputs on Rotate 90°, set preset to `custom` on manual edit + added validation, added Dense Layout pill background, and fixed singular/plural grammar. | `src/components/tools/TileLayoutCalculatorTool.astro` | **FIXED AND VERIFIED** |
| **T26 Printable Ruler** | Dark Mode form/header contrast poor; `#paper-label` stayed stale on invalid fit (e.g., vertical ruler on landscape A4); Download PDF/Print stayed enabled on invalid fit. | Fixed Dark Mode contrast on inputs/selects/labels/header/footer (preserving white printable SVG), updated `#paper-label` immediately (`A4 · 297 × 210 mm`), and disabled Download PDF/Print on invalid configurations. Verified in Playwright & Vitest. | `src/components/tools/PrintableToolsTool.astro` | **FIXED AND VERIFIED** |
| **T27 Printable Ring Sizer** | Shared Batch 06 Dark Mode contrast and invalid-state export gating. | Fixed via shared `PrintableToolsTool.astro` Dark Mode styling and invalid-state export disabling. Verified in Playwright & Vitest. | `src/components/tools/PrintableToolsTool.astro` | **FIXED AND VERIFIED** |
| **T28 Printable Protractor** | Shared Batch 06 Dark Mode contrast; 50 mm calibration bars overlapped out-of-bounds warning previews. | Fixed Dark Mode styling in `PrintableToolsTool.astro` and omitted 50 mm calibration bars on invalid out-of-bounds previews in `protractorGeometry.ts`. Verified in Vitest. | `src/components/tools/PrintableToolsTool.astro`, `src/core/printing/protractorGeometry.ts` | **FIXED AND VERIFIED** |
| **T29 Graph Paper Generator** | Cartesian Ink Saver rendered invisible white strokes; Isometric lines extended outside page margins; Outer Border OFF still drew perimeter; Dark Mode form contrast poor; invalid configs left stale preview and active exports. | Changed Cartesian Ink Saver stroke to visible `#64748B`, implemented Liang-Barsky `clipLineToRect()` for Isometric margins, omitted perimeter lines when Outer Border is OFF, fixed Dark Mode form contrast, and cleared preview / disabled exports on invalid settings. Verified in Vitest & Playwright. | `src/core/printing/gridGeometry.ts`, `src/components/tools/GraphPaperGeneratorTool.astro` | **FIXED AND VERIFIED** |
| **T30 Custom Grid Paper Generator** | Exact Dimensions mode threw false divisibility errors when switching `mm → in` (3-decimal rounding caused `0.203 mm` drift > tolerance); Outer Border OFF, Dark Mode contrast, and invalid export gating matched T29. | Added tolerant `mm → in → mm` divisibility check in `gridGeometry.ts`, increased inch conversion display precision to 4 decimals (`toFixed(4)`) in `CustomGridPaperGeneratorTool.astro`, omitted perimeter when Outer Border is OFF, fixed Dark Mode form contrast, and cleared preview / disabled exports on invalid configs. Verified in Vitest & Playwright. | `src/core/printing/gridGeometry.ts`, `src/components/tools/CustomGridPaperGeneratorTool.astro` | **FIXED AND VERIFIED** |

---

## 4. Appendix A & B Evidence Triage Notes

- **Automation Artifacts / Non-Bugs Separated:** Observations from earlier audits caused by Playwright querying outdated production deployments, uncalibrated headless DPI defaults, or browser-zoom-induced visual differences were distinguished from genuine source defects and verified cleanly against the freshly built local `dist/` bundle.
- **Expected Behavior Preserved:**
  - Light Mode beige canvas outside `/blog/*` and clean white canvas inside `/blog/*` preserved.
  - Printable SVG sheets (`T26`–`T30`) intentionally remain white paper in Dark Mode for print fidelity while surrounding controls/headers use proper Dark Mode contrast.
  - AdSense ad slots remain disabled until explicit owner approval.

---

## 5. Machine-Readable Verification Summary (JSON)

```json
{
  "report": "SIZEVERA_MASTER_FIX_COMPLETION_REPORT",
  "date": "2026-12-04",
  "repository": "C:\\Users\\amina\\OneDrive\\Documents\\SizeVera-release",
  "branch": "main",
  "vitest": {
    "testFilesPassed": 33,
    "testFilesTotal": 33,
    "testsPassed": 250,
    "testsTotal": 250,
    "newRegressionFile": "tests/masterFixRegressions.test.ts",
    "newRegressionTests": 7
  },
  "astro": {
    "checkErrors": 0,
    "pagesBuilt": 48
  },
  "playwright": {
    "routeSmoke": {
      "passed": 43,
      "total": 43,
      "failed": 0
    },
    "targetedChecks": {
      "passed": 18,
      "total": 18,
      "failed": 0
    },
    "viewportsVerified": [
      "1440x900",
      "360x800",
      "320x640",
      "800x360"
    ]
  },
  "deployment": {
    "committedLocally": true,
    "pushedToGitHub": false,
    "deployedToCloudflare": false,
    "adsEnabled": false
  }
}
```
