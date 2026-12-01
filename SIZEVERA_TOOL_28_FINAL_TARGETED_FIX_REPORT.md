# Tool 28 Printable Protractor — Final Targeted Fix Report

## Status

| Check | Status | Result |
|---|---|---|
| 180° cut outline placement | PASS | PDF path now uses the PDF renderer's SVG-to-page transform correctly; full semicircle and baseline are on-page. |
| Vertical calibration mark | PASS | Both exported samples contain labelled 50 mm horizontal and vertical marks. |
| Selected margins | PASS | Drawing bounds, including strokes, and decoded PDF text bounds are inside 10 mm / 15 mm margins. |
| Endpoint labels | PASS | 0° and 180° labels are placed inside the semicircle outline. |
| Typography and crosshair | PASS | Degree labels and print instructions are larger; crosshair remains centered and uses dark grayscale-safe strokes. |
| Regression PDF inspection | PASS | Both generated PDFs passed independent page, path, text, margin, calibration, and spacing audits. |
| Automated tests | PASS | Full suite: 218 tests across 30 files passed. |
| Astro Check | FAIL — unrelated existing diagnostic | One nullability error remains in the pre-existing modified `src/components/tools/RingSizerTool.astro` at line 698; no errors were reported for the Tool 28 changes. |
| Production build | PASS | `npx astro build` generated 47 static pages. `npm run build` stops during Astro Check on the unrelated error above. Existing Vite chunk-size/import warnings remain. |
| Physical print accuracy | NOT VERIFIED | Requires printing and measuring the marks on paper. |

## Root cause and changes

The shared PDF renderer converted top-left SVG Y coordinates to page coordinates before passing the path to `pdf-lib`. `pdf-lib`'s SVG path renderer also flips the SVG Y axis, so the semicircle was transformed twice and exported below the page.

The path and arc renderers now pass unflipped, point-scaled SVG coordinates and translate the path origin to the top of the PDF page. The library's normal SVG Y flip then maps the path to the intended page position. The semicircle's endpoints and baseline are unchanged in the mathematical model.

Tool 28 layout corrections:

- Added the vertical calibration reference and moved both 50 mm marks, endpoints, and labels inside the selected margins.
- Repositioned endpoint labels into the retained semicircle area, above its cutting baseline.
- Increased degree and instruction text sizes while retaining measured text bounds within margins.
- Rendered the centered crosshair in dark ink so it remains visible in grayscale and after cutting.
- Included line and outline stroke thickness in the page-fit margin validation.
- Did not modify the working protractor graduation or measurement calculations.

## Regression PDFs

- [180° dual-scale, Ø150 mm, 1° steps, A4 portrait, 10 mm margins](./qa/tool28/RegressionA_180_Dual_A4_Portrait_10mm.pdf)
- [360° single-scale, Ø100 mm, 5° steps, A4 landscape, 15 mm margins](./qa/tool28/RegressionB_360_Single_A4_Landscape_15mm.pdf)

The reproducible generator and independent PDF audit are [generate-final-regressions.ts](./qa/tool28/generate-final-regressions.ts) and [inspect-final-regressions.ts](./qa/tool28/inspect-final-regressions.ts).

### Independent PDF inspection

| PDF | Page and drawing bounds | Labels, margins, and calibration | Result |
|---|---|---|---|
| 180° sample | 210 × 297 mm page. Decoded outline bounds: x=30–180 mm, y=73.5–148.5 mm. The cut path starts at the left endpoint, reaches the right endpoint, and closes along the baseline; 181 outline vertices follow 1° angular spacing. | 43 decoded text boxes are within 10 mm margins with no text-to-text overlaps. Both 50 mm dimensions and labels are present. | PASS |
| 360° sample | 297 × 210 mm page. Decoded circular outline bounds: x=98.5–198.5 mm, y=55–155 mm. 72 radial graduations use 5° spacing. | 41 decoded text boxes are within 15 mm margins with no text-to-text overlaps. Both 50 mm dimensions and labels are present. | PASS |

The automated checks also inspect every generated vector item's stroke-aware bounds against the configured margins, verify PDF MediaBox dimensions, assert 50 mm calibration-line lengths, and confirm the crosshair center and grayscale-safe color.

## Modified files

- [`src/core/printing/protractorGeometry.ts`](./src/core/printing/protractorGeometry.ts)
- [`src/core/printing/vectorPdf.ts`](./src/core/printing/vectorPdf.ts) — SVG path/arc coordinate transformation only; other existing work in the file was preserved.
- [`tests/protractorPdf.test.ts`](./tests/protractorPdf.test.ts)
- [`qa/tool28/generate-final-regressions.ts`](./qa/tool28/generate-final-regressions.ts)
- [`qa/tool28/inspect-final-regressions.ts`](./qa/tool28/inspect-final-regressions.ts)
- `qa/tool28/RegressionA_180_Dual_A4_Portrait_10mm.pdf`
- `qa/tool28/RegressionB_360_Single_A4_Landscape_15mm.pdf`
- `SIZEVERA_TOOL_28_FINAL_TARGETED_FIX_REPORT.md`

Existing unrelated worktree changes were preserved. No deployment was performed.

## Remaining manual check

Print both PDFs at **100% / Actual Size** with **Fit to Page disabled**, then measure both calibration marks. Vector and PDF inspection cannot verify printer scaling, driver settings, or physical output tolerances.
