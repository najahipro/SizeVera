# Paper & Print Size Tools Implementation Report (Tools 16–20)

**Date:** November 2026  
**Scope:** SizeVera — Production-ready implementation of Tools 16–20 (Paper & Printing Suite) based on authoritative Google Stitch HTML designs.  
**Compliance Standard:** ISO 216:2007, ISO 269:1985, ISO 217:2013, JIS P 0138, ANSI/ASME Y14.1, USPS DMM 601, ISO 1008:1992, ISO/IEC 7810 ID-1, W3C CSS Values and Units Level 3 ($1\text{ in} = 25.4\text{ mm}$).

---

## 1. Overview of Completed Tools

All five tools in the Paper & Printing group have been engineered, integrated, and verified directly within the Astro + Tailwind CSS + TypeScript architecture:

| Tool ID | Path | Name | Canonical Reference | Status |
| :--- | :--- | :--- | :--- | :--- |
| **Tool 16** | `/tools/paper-size-comparison` | Paper Size Comparison | `sizevera_paper_size_comparison.html` | **Production Ready** |
| **Tool 17** | `/tools/photo-size-visualizer` | Photo Size Visualizer | `sizevera_photo_size_visualizer.html` | **Production Ready** |
| **Tool 18** | `/tools/business-card-size-comparison` | Business Card Size Comparison | `sizevera_business_card_size_comparison.html` | **Production Ready** |
| **Tool 19** | `/tools/envelope-size-guide` | Envelope Size Guide | `sizevera_envelope_size_guide.html` | **Production Ready** |
| **Tool 20** | `/tools/print-size-dpi-calculator` | Print Size & DPI Calculator | `sizevera_print_size_dpi_calculator.html` | **Production Ready** |

---

## 2. Key Mathematical & Prepress Engineering Corrections

In accordance with rigorous prepress specifications, prototype script defects from the reference designs were eliminated:

1. **Tool 16 — Dual-Axis Centering in Overlay Mode:**
   - Corrected `Overlay Center` calculation to align paper sheets on both horizontal and vertical axes simultaneously ($cx = x + w/2$, $cy = y + h/2$), replacing the bottom-baseline alignment used in early drafts.
   - Clean sheet silhouettes with dimensions rendered purely on exterior extension callouts, leaving sheet interiors pristine.
   - Verified ISO A (A0–A10), ISO B, JIS B, SRA/RA, and North American dimensions ($1\text{ in} = 25.4\text{ mm}$).

2. **Tool 17 — Photographic Cut Formats & Local Image Privacy:**
   - Distinguished nominal European metric lab cuts ($10 \times 15\text{ cm} = 100 \times 150\text{ mm}$) from Anglo-American cuts ($4 \times 6\text{ in} = 101.6 \times 152.4\text{ mm}$).
   - Meaningful Overlay mode: renders visual artwork/crop rectangles rather than empty stacked boxes.
   - Guaranteed client-side browser privacy: loaded image object URLs are cleanly revoked via `URL.revokeObjectURL()`. Images never leave the device.

3. **Tool 18 — Stable Prepress Geometry & Validation:**
   - Removed arbitrary `Math.max(1, ...)` clamps that concealed non-positive safe areas.
   - If user-entered safe margin exceeds half of the card's width or height ($\text{margin} \ge \min(w, h)/2$), a clear validation warning is displayed and safe dimensions are rendered as 0 with invalid status.
   - Active prepress card selection tracked via stable `slotId`.

4. **Tool 19 — Document Folding & Envelope Matching:**
   - Dual modes: "Find an Envelope" and "Compare Envelope Sizes" (side-by-side vs overlay).
   - Document folding engine accurately computes folded dimensions for No fold, Half-fold, Tri-fold, and Quarter-fold along long or short edges.
   - Replaced artificial $+10\text{ mm}$ candidate envelope fabrication with authentic standards screening against ISO 269 (C3, C4, C5, C6, C7, DL) and USPS commercial/announcement catalogs (#10, #9, #6¾, A2, A6, A7, 9×12, 10×13).
   - Clear disclaimer that screening is based on nominal exterior envelope dimensions.

5. **Tool 20 — DPI vs PPI Precision:**
   - Upward whole-pixel rounding via $\lceil \text{inches} \times \text{PPI} \rceil$ for required print pixels to prevent under-coverage.
   - In Stretch mode, distinct horizontal and vertical PPI values are calculated and reported separately; arithmetic averaging was eliminated.
   - Real aspect-ratio mismatch warning when source image aspect ratio differs from target print format by $>0.05\%$.

---

## 3. Verified Codebase Architecture

### A. Data Registries & Engines
- `src/core/data/paperRegistry.ts`: Comprehensive ISO 216 (A0–A10, B3–B5), JIS B (B3–B5), SRA/RA, ANSI, and North American sheet definitions.
- `src/core/data/photoRegistry.ts`: Metric photolab cuts and imperial standard frame sizes.
- `src/core/data/businessCardRegistry.ts`: EU, US/Canada, Eastern EU, Australia/Nordic, Japan Meishi, China/HK, and ISO/IEC 7810 ID-1 standards.
- `src/core/data/envelopeRegistry.ts`: ISO 269 C-series, DL, and USPS commercial formats.
- `src/core/geometry/printGeometry.ts`: Prepress bleed and safe margin calculations, paper folding mathematics, image crop geometry (Fit/Fill/Stretch), and print resolution calculations.

### B. Interactive Components
- `src/components/tools/PaperSizeComparisonTool.astro`
- `src/components/tools/PhotoSizeVisualizerTool.astro`
- `src/components/tools/BusinessCardSizeComparisonTool.astro`
- `src/components/tools/EnvelopeSizeGuideTool.astro`
- `src/components/tools/PrintSizeDpiCalculatorTool.astro`

### C. Pages & Metadata Routing
- `src/pages/tools/[slug].astro`: Linked all 5 components, updated `isToolReady`, custom SEO meta titles and descriptions, and active related tools grid.
- `src/data/tools.ts`: Promoted tools 16–20 status to `'available'`.

---

## 4. Test & Build Verification

- **Vitest Test Suites:** 21 test suites passed (145 tests, 0 failures):
  - `tests/paperComparison.test.ts` (6 tests)
  - `tests/photoVisualizer.test.ts` (5 tests)
  - `tests/businessCardComparison.test.ts` (4 tests)
  - `tests/envelopeGuide.test.ts` (4 tests)
  - `tests/printDpiCalculator.test.ts` (5 tests)
  - All existing 16 test suites (119 tests) passed without regression.
- **Astro Production Build:** Built 54 static pages cleanly with zero errors in 76.04s.
- **Zero Advertising:** No advertisements, scripts, or placeholders present.
