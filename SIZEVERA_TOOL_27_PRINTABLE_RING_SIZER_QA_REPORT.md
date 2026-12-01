# Tool 27 — Printable Ring Sizer QA Report

## Status summary

| Area | Status | Result |
|---|---|---|
| Root-cause investigation and corrections | PASS | Corrected the Tool 27 settings and rendering paths without changing the shared ring-size values. |
| Targeted geometry tests | PASS | 15 of 15 tests passed. |
| Full automated test suite | PASS | 202 tests across 28 files passed. |
| Astro diagnostics | PASS | 0 errors and 0 warnings across 121 files; 48 hints reported. |
| Production build | PASS | `npm run build` exited successfully. Existing Vite chunking warnings remain. |
| Generated PDF geometry | PASS | Samples A–G independently checked for page boxes, circle counts, vector geometry, and calibration marks. |
| Browser checks | PARTIAL | The earlier browser QA confirmed the interactions and responsive states noted below. A final browser reconnect attempt timed out, so the final build could not be re-opened in the browser integration. |
| Physical print accuracy | NOT VERIFIED | The project owner must print at 100% / Actual Size and measure the calibration marks. |
| International sizing-source validation | PARTIAL | Geometry uses the existing registry. ISO 8653 is referenced there; non-European retail mappings were not comprehensively revalidated as part of this geometry fix. |

## Root causes confirmed

Inspection of the old Tool 27 implementation and the supplied PDFs identified separate configuration and rendering defects:

- The shared printable page exposed duplicated paper controls/IDs, and its local paper resolver did not consistently apply orientation or custom dimensions. This allowed the selected settings to diverge from the exported document.
- Circle generation did not consistently honor the selected system and increment, and stopped when the available vertical space was exhausted rather than paginating.
- Circumference Strip mode rendered a generic rectangle instead of a ring-sizing strip. Independent inspection of the supplied PDFs found that the reported strip export had the same decoded drawing content as the default circle export.

## Corrections implemented

- Added one validated Tool 27 configuration-to-document path used by live preview, PDF download, and print.
- Connected mode, sizing system, range endpoints, increment, paper type, orientation, custom dimensions, and margin to that path. Removed duplicate Tool 27 paper controls and only expose custom dimensions for Custom Paper.
- Added system-aware size selection, validation errors, reset, fullscreen preview, zoom, and multi-page preview navigation.
- Added complete circle generation and automatic pagination. Circles retain their nominal physical dimensions; the stroke is compensated so the stroked outside edge represents the nominal inner diameter. Labels include the sizing-system value and inner diameter.
- Replaced the placeholder strip with vector outlines, half-millimeter graduations, size markers, a zero-alignment indicator, a size key, and usage instructions.
- Added horizontal and vertical 50 mm calibration marks, selected page/margin information, page numbering, and the instruction to print at 100% / Actual Size with Fit to Page disabled.
- Prioritized Ring Sizer, Ring Size Converter, Printable Ruler, and Actual Size Visualizer in the Tool 27 related-tools list.

## PDF sample verification

All samples are in [`qa/tool27/`](./qa/tool27/). Page dimensions below are the generated PDF page boxes. The circle diameter check reconstructed vector circle bounds from the PDF content streams and found a maximum outer-edge error of 0.000 mm in the circle samples.

| Sample | Expected settings and result | Status |
|---|---|---|
| [A — US 4–13, half sizes, A4 portrait](./qa/tool27/A-US-4-13-half-A4-portrait.pdf) | 210 × 297 mm; 19 circles, including 11.5, 12, 12.5, and 13; one page. | PASS |
| [B — US 6–10, whole sizes, A4 landscape, 15 mm margin](./qa/tool27/B-US-6-10-whole-A4-landscape-15mm.pdf) | 297 × 210 mm; exactly five circles; one page. | PASS |
| [C — US circumference strip, A4 portrait](./qa/tool27/C-US-4-13-circumference-strip-A4.pdf) | 210 × 297 mm; zero circle paths; vector strip outline, alignment marker, graduations, and size key. The PDF contains 191 line operators total, including calibration and strip geometry. | PASS |
| [D — European 46.5–70, A4](./qa/tool27/D-Europe-46.5-70-A4.pdf) | 210 × 297 mm; 19 circles. Calculated circumference is checked against π × inner diameter; European labels and registry circumference values are retained. | PASS |
| [E — Europe, all listed sizes](./qa/tool27/E-Europe-all-listed-sizes.pdf) | 210 × 297 mm; all 23 registry entries. | PASS |
| [E — UK, all listed sizes](./qa/tool27/E-UK-all-listed-sizes.pdf) | 210 × 297 mm; all 23 registry entries. | PASS |
| [E — Japan, all listed sizes](./qa/tool27/E-Japan-all-listed-sizes.pdf) | 210 × 297 mm; all 23 registry entries. | PASS |
| [E — Switzerland, all listed sizes](./qa/tool27/E-Switzerland-all-listed-sizes.pdf) | 210 × 297 mm; all 23 registry entries. Fractional labels, including the final `CH 32¾` label, are present in the PDF text stream. | PASS |
| [E — Hong Kong, all listed sizes](./qa/tool27/E-Hong-Kong-all-listed-sizes.pdf) | 210 × 297 mm; all 23 registry entries. | PASS |
| [F — Custom 180 × 240 mm, landscape, 12 mm margin](./qa/tool27/F-Custom-180x240-landscape-12mm.pdf) | 240 × 180 mm; 19 circles across two pages; custom dimensions and margins included in the document. | PASS |
| [G — US 4–13, half sizes, A6 multipage](./qa/tool27/G-US-4-13-half-A6-multipage.pdf) | 105 × 148 mm; five pages; all 19 circles present. | PASS |

The PDFs include horizontal and vertical 50 mm calibration marks. PDF geometry checks do not establish that a physical printer reproduces those dimensions accurately.

## Sizing references and calculation limits

- The existing [ring size registry](./src/core/data/ringSizeRegistry.ts) supplies the sizes, inner diameters, and circumference values used by this tool. No ring-size table values were changed.
- The registry cites [ISO 8653:2016](https://www.iso.org/standard/66687.html) for ring-size designation by internal circumference, and attributes other mappings to BSI BS 6820, Jewelers of America, JIS, and regional retail scales.
- The European test verifies the geometry calculation `circumference = π × inner diameter`; registry labels and circumference values are retained as provided. Small differences can occur because designations and displayed values are rounded.
- The registry’s non-European mappings were not independently checked against every cited primary source in this task. Size availability and conventions can vary by market and jeweler.

## Browser and accessibility verification

Earlier browser QA confirmed:

- 19 default US half-size circles and five circles for the configured A4 landscape case.
- Strip mode presents graduations and alignment instructions without circle geometry.
- Custom landscape page dimensions, A6 pagination, and Reset behavior.
- Swiss size selection can reach the last listed value.
- No duplicate IDs, no horizontal overflow at a 390 px viewport, and no observed browser console errors in those checks.
- Dark-mode styling and the primary controls were checked during that browser pass.

A final attempt to reconnect to the integrated browser failed with a CDP timeout. Consequently, interactions were not re-run against the exact final production build, and the final browser result is PARTIAL. The automated tests cover configuration validation, pagination, paper dimensions, strip geometry, circle dimensions, and circle spacing; they do not replace physical printing.

## Files changed for Tool 27

- [`src/components/tools/PrintableToolsTool.astro`](./src/components/tools/PrintableToolsTool.astro)
- [`src/core/printing/ringSizerGeometry.ts`](./src/core/printing/ringSizerGeometry.ts)
- [`src/pages/tools/[slug].astro`](./src/pages/tools/%5Bslug%5D.astro)
- [`tests/printableRingSizer.test.ts`](./tests/printableRingSizer.test.ts)
- [`qa/tool27/`](./qa/tool27/) — generated PDF samples A–G and all five listed sizing systems
- `SIZEVERA_TOOL_27_PRINTABLE_RING_SIZER_QA_REPORT.md`

The worktree already contained unrelated uncommitted work, including Tool 28/protractor changes and generated files. Those changes were preserved and not cleaned up or reverted.

## Remaining limitations and manual verification

- Print each PDF using **100% / Actual Size**, with **Fit to Page disabled**, then measure both 50 mm calibration marks with a reliable ruler. Physical accuracy remains NOT VERIFIED until this is done.
- Printer scaling, printer tolerances, paper handling, and PDF viewer print options can affect actual dimensions.
- Verify the final production page in a browser after deployment/build in the project owner’s environment; the integrated browser reconnect was unavailable during final verification.
- Confirm suitability of regional retail-size mappings with authoritative local sources before treating them as definitive sizing guidance.
