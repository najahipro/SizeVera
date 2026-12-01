# SizeVera Tool 28 — Printable Protractor QA Report

## Summary

Tool 28 received a targeted correction of configuration synchronization, page orientation, calibration placement, semicircle geometry, dual scales, and validation. The existing 360° geometry is preserved conceptually, while the shared PDF page-box transformation was corrected to prevent landscape pages being reversed.

Status legend: **PASS**, **FAIL**, **PARTIAL**, **NOT VERIFIED**.

## Root Causes Confirmed

| Issue | Root Cause | Status |
|---|---|---|
| 180° dual scale exported only one scale | Generic protractor rendering branch generated one label from the selected scale instead of separate inner and outer major labels | PASS — corrected |
| Crosshair missing | Crosshair rendering existed only in the 360° generic branch | PASS — corrected for 180° and 360° |
| 180° cut outline outside or distorted | Generic semicircle used an incorrect 180° SVG/PDF path and a page-relative center formula | PASS — replaced by dedicated top-left geometry module and center calculation |
| 180° endpoint label overlap | Endpoint labels were placed on the baseline radius | PASS — endpoint offsets added |
| A4 Landscape exported as portrait | Shared vector PDF engine swapped a page already resolved in landscape width/height | PASS — removed the second orientation swap |
| 15 mm calibration marks appeared near 8–10 mm | Verification marks used fixed 10 mm coordinates instead of the selected margin | PASS — dedicated calibration marks use `marginMm` |
| Duplicate paper, orientation, margin, and custom controls | Duplicate markup existed in the generic printable component branch | PASS — removed duplicates from the protractor branch |
| Custom dimensions remained visible unnecessarily | Custom width/height controls were always rendered | PASS — custom fields are hidden unless Custom paper is selected |

## Modified Files

- `src/components/tools/PrintableToolsTool.astro` — corrected Tool 28 controls, reset, fullscreen, custom-paper visibility, and export synchronization.
- `src/core/printing/protractorGeometry.ts` — new directly necessary Tool 28 geometry/document module.
- `src/core/printing/vectorPdf.ts` — removed double landscape swap and corrected top-left SVG path coordinate conversion.
- `src/pages/tools/[slug].astro` — prioritized Tool 28 related tools.
- `tests/printableGeometry.test.ts` — added Tool 28 regression fixtures.
- `tests/printableRingSizer.test.ts` — localized TypeScript narrowing correction used by Astro diagnostics.

## Corrections Implemented

- 180° and 360° configurations now produce one validated document used by preview, download, and print.
- Added A2, A3, A4, A5, A6, US Letter, US Legal, Tabloid, and Custom paper support.
- Added portrait and landscape page resolution.
- Added 1°, 2°, 5°, 10°, 15°, and 30° graduations.
- Added distinct dual 180° inner/outer labels and dual 360° inner/outer labels.
- Prevented duplicate 360° endpoint labeling.
- Center crosshair follows exact geometric center only when enabled.
- Cut outline is independently enabled or disabled.
- Calibration marks are positioned at the selected margin and show a horizontal 50 mm reference.
- Added SizeVera title/branding, degree labels, nominal diameter, and required printing instruction.
- Oversized and invalid protractor/page settings return clear validation messages instead of silently scaling.
- Preview zoom does not affect PDF dimensions.
- Reset restores 180°, 150 mm, 1°, dual scale, crosshair/cut outline on, A4 portrait, 10 mm margin, and one copy.
- Added dedicated fullscreen preview control and reset button.

## Generated PDF Fixtures

Files are available in `qa/tool28/`:

- `TestA_180_dual_A4_portrait.pdf`
- `TestB_360_single_A4_landscape.pdf`
- `TestC_360_off_A5.pdf`
- `TestE_custom_A4.pdf`
- `generate-protractor-tests.ts`
- `inspect-protractor-tests.ts`

## PDF Inspection Results

Inspected with pdf-lib by reading MediaBox-equivalent page dimensions and page counts.

| Fixture | Result |
|---|---|
| Test A 180° dual A4 portrait | PASS — 1 page, 210 × 297 mm |
| Test B 360° single A4 landscape | PASS — 1 page, 297 × 210 mm |
| Test C 360° off A5 portrait | PASS — 1 page, 148 × 210 mm |
| Test E custom 180° 2 copies | PASS — 2 pages, each 210 × 297 mm |

## Automated Tests

| Validation | Status | Evidence |
|---|---|---|
| Focused printable geometry tests | PASS | 14/14 tests passed |
| Full Vitest suite | PASS | 28 test files, 202 tests passed |
| Astro Check | PASS | 0 errors; existing hints remain in unrelated components |
| Production build | PASS | 47 static pages built successfully |
| Printable Protractor route HTTP response | PASS | Route returned HTTP 200 |
| PDF page dimensions | PASS | Verified by pdf-lib for all generated fixtures |
| 360° 5° graduation geometry | PASS | Geometry regression fixture and 72-tick configuration validated |
| Oversized/invalid geometry validation | PASS | Oversized diameter and unsupported graduation interval throw clear errors |

## Browser Verification

| Item | Status | Notes |
|---|---|---|
| Normal preview | NOT VERIFIED | Integrated-browser CDP repeatedly timed out |
| A4 landscape UI and preview | NOT VERIFIED | Browser automation unavailable |
| 180° dual preview | NOT VERIFIED | Browser automation unavailable |
| 360° controls | NOT VERIFIED | Browser automation unavailable |
| Reset / fullscreen / zoom | NOT VERIFIED | Browser automation unavailable |
| Dark mode | NOT VERIFIED | Browser automation unavailable |
| Mobile/tablet layout | NOT VERIFIED | Browser automation unavailable |

Route accessibility was confirmed through HTTP, but visual browser screenshots could not be captured in this environment.

## Printing Accuracy

**NOT VERIFIED — Physical printing accuracy remains dependent on owner printing and measurement.** The project cannot claim physical accuracy until a printed sheet is measured with a real ruler or reference card.

## Remaining Limitations

- No real-browser screenshot set was captured because integrated browser CDP connections timed out.
- Printing and 100%/Actual Size behavior require independent printer-driver verification.
- PDF content clipping and label overlap require independent PDF visual review of the four generated fixtures.
- The calibration mark is a 50 mm vector reference and is not a claim of certified physical accuracy.
