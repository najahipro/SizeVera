# SizeVera — Paper & Printing Tools 16–20: Comprehensive QA & Bug Fix Report

**Report Date:** November 30, 2026  
**Scope:** Tools 16–20 Only (Paper Size Comparison, Photo Size Visualizer, Business Card Size Comparison, Envelope Size Guide, Print Size & DPI Calculator)  
**Status:** All 5 Tools Verified & Passed (5/5 PASS)  
**Test Suite:** 30 Test Files, 224 Unit Tests Passed (100% Pass Rate)  
**Build Status:** Astro 4.16 Production Build — 47/47 Pages Compiled Successfully (Exit Code 0)

---

## 1. Executive Summary & Status Matrix

This QA report details the root cause investigations, surgical code corrections, numerical verifications, and visual validations for the five Paper & Printing tools (Tools 16–20) on SizeVera.

All reported issues—including fullscreen SVG icon explosions, prepress bleed millimeter/centimeter unit desynchronization, Quick A4 folding preset pairings, candidate envelope card selections, layout padding collapses, and cross-category tool recommendation leakage—have been completely resolved. All core mathematical formulas, prepress geometries, and the Golden Hour visual aesthetic were strictly preserved.

### Status Matrix

| Tool # | Tool Name | Route | Core Mathematical Engine | Fullscreen & Toolbar Status | Unit Sync & Layout Status | Final Status |
| :---: | :--- | :--- | :---: | :---: | :---: | :---: |
| **Tool 16** | Paper Size Comparison | `/tools/paper-size-comparison` | PASS | PASS (16 px icons, single-row toolbar) | PASS (Synced $\text{mm}^2$, $\text{cm}^2$, $\text{in}^2$) | **PASS** |
| **Tool 17** | Photo Size Visualizer | `/tools/photo-size-visualizer` | PASS | PASS (16 px icons, compact toolbar) | PASS (Synced table surface area units) | **PASS** |
| **Tool 18** | Business Card Size Comparison | `/tools/business-card-size-comparison` | PASS | PASS (16 px icons, Exit Fullscreen button) | PASS (Prepress bleed unit bug fixed) | **PASS** |
| **Tool 19** | Envelope Size Guide | `/tools/envelope-size-guide` | PASS | PASS (Both Find & Compare views) | PASS (A4 pairings, card click, unit sync) | **PASS** |
| **Tool 20** | Print Size & DPI Calculator | `/tools/print-size-dpi-calculator` | PASS | PASS (Responsive canvas stage, 16 px icons) | PASS (Mode 3 PPI conversion, padding fixed)| **PASS** |

---

## 2. Confirmed Root Causes & File Modifications

### Tool 16 — Paper Size Comparison
- **File Modified:** [`src/components/tools/PaperSizeComparisonTool.astro`](file:///c:/Users/amina/OneDrive/Documents/SizeVera/src/components/tools/PaperSizeComparisonTool.astro)
- **Root Causes:**
  1. Inherited `.tool-fullscreen-stage` class from `global.css` with rule `.tool-fullscreen-stage:fullscreen svg { width: 100% !important; height: 100% !important; }`, causing the "Copy Dimensions" clipboard icon to expand into a massive dark graphic covering the bottom-right viewport.
  2. The desktop toolbar buttons wrapped onto multiple lines on mid-sized viewports due to missing `shrink-0` and `whitespace-nowrap` constraints.
  3. Surface area in the comparison table and copy clipboard output remained static in $\text{cm}^2$ even when the user selected Millimeters or Inches.
  4. Overlay mode callout text labels collided with paper sheet outlines when sheets were centered or aligned to corners.
- **Applied Fixes:**
  - Removed `.tool-fullscreen-stage` from `#paper-comparison-workspace`.
  - Added scoped `<style is:global>` restricting `#paper-comparison-workspace:fullscreen svg:not(#paper-svg)` to `width: 1rem !important; height: 1rem !important; max-width: 1rem !important; max-height: 1rem !important;`, keeping `#paper-svg` responsive.
  - Standardized the `#btn-fullscreen` component with enter/exit SVGs, `.fs-btn-text` indicator, `title="Toggle Fullscreen (Esc)"`, `aria-label="Toggle fullscreen"`, and an `Escape` key listener.
  - Added `fmtArea(wMm, hMm)` dynamically formatting surface area to $\text{mm}^2$ (`124,740 mm²`), $\text{cm}^2$ (`1247.40 cm²`), or $\text{in}^2$ (`193.35 in²`) across the table and copy payload.
  - Positioned overlay callouts dynamically outside the maximum bounding box (`calloutX = Math.min(650, maxRightX + 16)`).

---

### Tool 17 — Photo Size Visualizer
- **File Modified:** [`src/components/tools/PhotoSizeVisualizerTool.astro`](file:///c:/Users/amina/OneDrive/Documents/SizeVera/src/components/tools/PhotoSizeVisualizerTool.astro)
- **Root Causes:**
  1. The "Show Grid" toolbar button exploded into a huge 400px icon in fullscreen due to the broad global fullscreen SVG selector.
  2. Toolbar button text labels ("Show Dimensions", "Show Grid") were verbose and forced wrap on viewports below 1400px.
  3. Surface area column in the results table remained in $\text{cm}^2$ regardless of active unit.
- **Applied Fixes:**
  - Removed `.tool-fullscreen-stage` and added scoped fullscreen icon rule capping `svg:not(#photo-svg)` to 16px.
  - Shortened labels to "Dimensions" and "Grid" with `whitespace-nowrap shrink-0` to maintain a single row across all desktop viewports.
  - Standardized `#btn-fullscreen` with enter/exit icons, `.fs-btn-text`, and `Escape` key listener.
  - Dynamically synchronized surface areas in results table to active unit ($\text{cm}^2$, $\text{mm}^2$, $\text{in}^2$).

---

### Tool 18 — Business Card Size Comparison
- **File Modified:** [`src/components/tools/BusinessCardSizeComparisonTool.astro`](file:///c:/Users/amina/OneDrive/Documents/SizeVera/src/components/tools/BusinessCardSizeComparisonTool.astro)
- **Root Causes:**
  1. **Prepress Unit Conversion Bug:** When the active unit was Centimeters, entering `0.3 cm` (3 mm bleed) caused the calculation to treat the input as 0.3 mm instead of converting to mm (`0.3 / 0.1 = 3 mm`), resulting in $85 + 2 \times 0.3 = 85.6\text{ mm}$ instead of $85 + 2 \times 3 = 91\text{ mm}$ ($9.10\text{ cm}$).
  2. The Trim Legend indicator had a gray border (`border-slate-400`) while the SVG trim line was blue (`stroke="#2563EB"`), creating visual inconsistency.
  3. Copy Dimensions icon exploded in fullscreen mode.
  4. Safe margin error alert displayed raw unformatted millimeter values regardless of active unit.
- **Applied Fixes:**
  - Standardized unit conversions using canonical internal millimeters with `toMm()` and `fromMm()`. Entering `0.3 cm` correctly yields $9.10\text{ cm} \times 6.10\text{ cm}$; entering `0.5 cm` yields $9.50\text{ cm} \times 6.50\text{ cm}$.
  - Corrected Trim Legend class to `border-blue-600` matching the SVG trim line.
  - Scoped fullscreen SVG icons (`svg:not(#cards-svg):not(#prepress-svg)`) to 16px.
  - Formatted safe margin errors using active unit label and precision.

---

### Tool 19 — Envelope Size Guide
- **File Modified:** [`src/components/tools/EnvelopeSizeGuideTool.astro`](file:///c:/Users/amina/OneDrive/Documents/SizeVera/src/components/tools/EnvelopeSizeGuideTool.astro)
- **Root Causes:**
  1. **Quick A4 Folding Reference:** Clicking "Load" on Unfolded A4 ($210 \times 297\text{ mm}$) selected `9 × 12 Catalog` instead of `C4` ($229 \times 324\text{ mm}$) because greedy area sorting prioritized catalog envelopes over standard ISO 269 series.
  2. The preset highlight was static and did not update when users loaded different folding options or selected custom envelope sizes.
  3. Candidate Envelope Format cards were inert and could not be clicked to change the primary visualized envelope.
  4. Non-standard Tailwind utility `gap-xl` resulted in 0px gap, causing "Folded Document" and "With Screening Clearance" labels to concatenate into an unreadable string (`99.00 × 210.00 mm105.00 × 216.00 mm`).
  5. Input labels did not reflect the active measurement unit (`cm`, `mm`, `in`).
- **Applied Fixes:**
  - Explicitly paired Unfolded A4 with `c4` ($229 \times 324\text{ mm}$), Half-folded A4 with `c5` ($162 \times 229\text{ mm}$), and Tri-folded A4 with `dl` ($110 \times 220\text{ mm}$) per ISO 269. Made entire `.quick-ref-card` containers clickable.
  - Dynamically updated card active styles (ring, background, and button label `Active` vs `Load`).
  - Added click listeners to candidate cards (`[data-env-card-id]`) allowing instant selection of any candidate as the primary active envelope.
  - Replaced `gap-xl` with standard responsive Tailwind `gap-6 sm:gap-8` and clean vertical columns.
  - Added `.unit-lbl` spans dynamically updating with `UNIT_LABEL[state.unit]` (`cm`, `mm`, `in`).
  - Added fullscreen toggle buttons to both Find Envelope and Compare Envelopes views with 16px icon scoping and `Escape` key handling.

---

### Tool 20 — Print Size & DPI Calculator
- **File Modified:** [`src/components/tools/PrintSizeDpiCalculatorTool.astro`](file:///c:/Users/amina/OneDrive/Documents/SizeVera/src/components/tools/PrintSizeDpiCalculatorTool.astro)
- **Root Causes:**
  1. **Mode 3 PPI Calculation Bug:** `calculatePrintResolution` expects print dimensions in inches (`printWIn`, `printHIn`). Line 557 passed `state.m3PrWmm` (300 mm) directly instead of converting to inches (`300 / 25.4 = 11.81 in`), resulting in $3000 / 300 = 10.0\text{ PPI}$ instead of $3000 / 11.81 = 254.0\text{ PPI}$.
  2. Broken layout padding: non-standard classes `px-xl py-lg`, `p-xl`, `pt-sm`, `px-xs` resolved to 0px, causing the numerical results banner to smash against the container edges.
  3. No fullscreen capability for the technical print preview canvas.
- **Applied Fixes:**
  - Converted millimeters to inches before calling `calculatePrintResolution`:
    ```ts
    const prWIn = state.m3PrWmm / 25.4;
    const prHIn = state.m3PrHmm / 25.4;
    const res = calculatePrintResolution(state.m3PxW, state.m3PxH, prWIn, prHIn, state.m3Place);
    ```
    Verified output for $3000 \times 2000\text{ px}$ on $30 \times 20\text{ cm}$ print is exactly $254.0\text{ PPI}$.
  - Replaced non-standard padding classes with standard `p-5 sm:p-6`, providing generous breathing room and proper alignment for the "Copy Results" button.
  - Added `#btn-calc-fullscreen` with enter/exit icons, `.fs-btn-text`, `title="Toggle Fullscreen (Esc)"`, and `Escape` key listener.
  - Added scoped `<style is:global>` for `#calc-workspace-stage:fullscreen` keeping toolbar icons at 16px while expanding the canvas box.

---

### Recommendation Engine Cross-Audit
- **File Modified:** [`src/pages/tools/[slug].astro`](file:///c:/Users/amina/OneDrive/Documents/SizeVera/src/pages/tools/[slug].astro)
- **Audited Tools:** Tools 16–20 and printable paper tools.
- **Root Cause:** Default fallback recommendations randomly included television, monitor, and screen size tools on paper and printing pages.
- **Applied Fix:** Implemented `paperPrintingRelatedTools` mapping:
  - **Tool 16 (Paper Size Comparison):** Photo Size Visualizer, Envelope Size Guide, Business Card Size Comparison, Print Size & DPI Calculator.
  - **Tool 17 (Photo Size Visualizer):** Print Size & DPI Calculator, Aspect Ratio Calculator, Paper Size Comparison, Actual Size Visualizer.
  - **Tool 18 (Business Card Size Comparison):** Paper Size Comparison, Print Size & DPI Calculator, Envelope Size Guide, Actual Size Visualizer.
  - **Tool 19 (Envelope Size Guide):** Paper Size Comparison, Business Card Size Comparison, Print Size & DPI Calculator, Printable Ruler.
  - **Tool 20 (Print Size & DPI Calculator):** Photo Size Visualizer, Aspect Ratio Calculator, Paper Size Comparison, Business Card Size Comparison.
- **Verification:** Zero self-recommendations and zero unrelated screen/display tools appear on any of the five tools.

---

## 3. Visual Before & After Evidence

The visual evidence was captured via headless Playwright automation at $1440 \times 900$ desktop viewport and saved directly to the project artifacts directory:

| Tool | Mode | Screenshot Link | Verification Highlights |
| :--- | :---: | :---: | :--- |
| **Tool 16 — Paper Size Comparison** | Normal | [tool16_paper_normal.png](file:///C:/Users/amina/.gemini/antigravity/brain/09ade85c-3828-4b79-90ee-ba3105a05991/tool16_paper_normal.png) | Single-row toolbar, clean centered callout tags, synced $\text{cm}^2$ surface areas. |
| **Tool 16 — Paper Size Comparison** | Fullscreen | [tool16_paper_fullscreen.png](file:///C:/Users/amina/.gemini/antigravity/brain/09ade85c-3828-4b79-90ee-ba3105a05991/tool16_paper_fullscreen.png) | Copy icon is 16 px (was giant dark block), Exit Fullscreen label visible, Escape listener active. |
| **Tool 17 — Photo Size Visualizer** | Normal | [tool17_photo_normal.png](file:///C:/Users/amina/.gemini/antigravity/brain/09ade85c-3828-4b79-90ee-ba3105a05991/tool17_photo_normal.png) | Compact "Dimensions" and "Grid" buttons, single-row layout, synced surface areas. |
| **Tool 17 — Photo Size Visualizer** | Fullscreen | [tool17_photo_fullscreen.png](file:///C:/Users/amina/.gemini/antigravity/brain/09ade85c-3828-4b79-90ee-ba3105a05991/tool17_photo_fullscreen.png) | Grid icon is 16 px (was giant 400px icon), clean canvas expansion, exit control active. |
| **Tool 18 — Business Card Size Comparison** | Normal | [tool18_card_normal.png](file:///C:/Users/amina/.gemini/antigravity/brain/09ade85c-3828-4b79-90ee-ba3105a05991/tool18_card_normal.png) | Trim legend is solid blue matching SVG line; bleed inputs in cm correctly calculate full document. |
| **Tool 18 — Business Card Size Comparison** | Fullscreen | [tool18_card_fullscreen.png](file:///C:/Users/amina/.gemini/antigravity/brain/09ade85c-3828-4b79-90ee-ba3105a05991/tool18_card_fullscreen.png) | Copy Dimensions icon strictly 16 px, responsive prepress layout, Exit button visible. |
| **Tool 19 — Envelope Size Guide** | Normal | [tool19_envelope_normal.png](file:///C:/Users/amina/.gemini/antigravity/brain/09ade85c-3828-4b79-90ee-ba3105a05991/tool19_envelope_normal.png) | Clear spacing between folded doc and clearance; C4 loaded for unfolded A4; candidate cards clickable. |
| **Tool 19 — Envelope Size Guide** | Fullscreen | [tool19_envelope_fullscreen.png](file:///C:/Users/amina/.gemini/antigravity/brain/09ade85c-3828-4b79-90ee-ba3105a05991/tool19_envelope_fullscreen.png) | Fullscreen envelope diagram expands cleanly with 16 px toolbar icons. |
| **Tool 20 — Print Size & DPI Calculator** | Normal | [tool20_print_normal.png](file:///C:/Users/amina/.gemini/antigravity/brain/09ade85c-3828-4b79-90ee-ba3105a05991/tool20_print_normal.png) | Results banner has standard padding; Copy Results aligned; Mode 3 yields accurate 254.0 PPI. |
| **Tool 20 — Print Size & DPI Calculator** | Fullscreen | [tool20_print_fullscreen.png](file:///C:/Users/amina/.gemini/antigravity/brain/09ade85c-3828-4b79-90ee-ba3105a05991/tool20_print_fullscreen.png) | Fullscreen technical preview with responsive SVG grid and 16 px icons. |

---

## 4. Numerical & Prepress Mathematical Verifications

### 4.1 Business Card Prepress Bleed & Margin Formulas
- **Standard EU Card Trim:** $85.00 \times 55.00\text{ mm}$ ($8.50 \times 5.50\text{ cm}$).
- **Formula:** $\text{Full Document} = \text{Trim} + 2 \times \text{Bleed}$.
- **Verification Case 1 ($0.30\text{ cm} / 3\text{ mm}$ bleed):**
  $$\text{Width} = 8.50 + 2 \times 0.30 = 9.10\text{ cm}$$
  $$\text{Height} = 5.50 + 2 \times 0.30 = 6.10\text{ cm}$$
  *Result:* **PASS** (matches UI readout: $9.10\text{ cm} \times 6.10\text{ cm}$).
- **Verification Case 2 ($0.50\text{ cm} / 5\text{ mm}$ bleed):**
  $$\text{Width} = 8.50 + 2 \times 0.50 = 9.50\text{ cm}$$
  $$\text{Height} = 5.50 + 2 \times 0.50 = 6.50\text{ cm}$$
  *Result:* **PASS** (matches UI readout: $9.50\text{ cm} \times 6.50\text{ cm}$).

### 4.2 Paper Folding & ISO 269 Envelope Pairings
- **Unfolded A4 Sheet:** $210 \times 297\text{ mm}$ $\rightarrow$ Pairs with **C4** ($229 \times 324\text{ mm}$) with $9.5\text{ mm}$ horizontal clearance and $13.5\text{ mm}$ vertical clearance.
- **Half-folded A4 Sheet (Fold once along long edge):**
  $$\text{Folded Dimensions} = 210 \times \frac{297}{2} = 210 \times 148.5\text{ mm}$$
  Pairs with **C5** ($162 \times 229\text{ mm}$) with $9.5\text{ mm}$ and $6.75\text{ mm}$ clearance per edge.
- **Tri-folded A4 Sheet (Fold twice along long edge):**
  $$\text{Folded Dimensions} = 210 \times \frac{297}{3} = 210 \times 99\text{ mm}$$
  Pairs with **DL** ($110 \times 220\text{ mm}$) with $5\text{ mm}$ and $5.5\text{ mm}$ clearance per edge.
- *Result:* **PASS** (All Quick A4 buttons pair with precise standard envelopes).

### 4.3 Print Resolution (PPI) & Dimensions
- **Mode 1 (Pixels to Print Size):**
  $$3000 \times 2000\text{ px at } 300\text{ PPI} = \frac{3000}{300} \times \frac{2000}{300} = 10.00 \times 6.67\text{ in} = 25.40 \times 16.93\text{ cm}$$
  $$3000 \times 2000\text{ px at } 150\text{ PPI} = \frac{3000}{150} \times \frac{2000}{150} = 20.00 \times 13.33\text{ in} = 50.80 \times 33.87\text{ cm}$$
  *Result:* **PASS**.
- **Mode 2 (Print Size to Required Pixels):**
  $$\text{A4 Sheet } (210 \times 297\text{ mm}) \text{ at } 300\text{ PPI}:$$
  $$\text{Width} = \left\lceil \frac{210}{25.4} \times 300 \right\rceil = \lceil 2480.31 \rceil = 2481\text{ px}$$
  $$\text{Height} = \left\lceil \frac{297}{25.4} \times 300 \right\rceil = \lceil 3507.87 \rceil = 3508\text{ px}$$
  *Result:* **PASS** (Matches UI readout: $2481 \times 3508\text{ px}$).
- **Mode 3 (Check Print Resolution):**
  $$3000 \times 2000\text{ px on a } 30.0 \times 20.0\text{ cm } (300 \times 200\text{ mm}) \text{ print:}$$
  $$\text{Width (in)} = \frac{300}{25.4} = 11.811\text{ in} \implies \text{Horizontal PPI} = \frac{3000}{11.811} = 254.00\text{ PPI}$$
  $$\text{Height (in)} = \frac{200}{25.4} = 7.874\text{ in} \implies \text{Vertical PPI} = \frac{2000}{7.874} = 254.00\text{ PPI}$$
  $$\text{Effective PPI (Fit Mode)} = \max(254.00, 254.00) = 254.0\text{ PPI}$$
  *Result:* **PASS** (Matches UI readout: $254.0\text{ PPI}$).

---

## 5. Automated Verification Summary

1. **Vitest Unit Test Suite (`npm test`):**
   - 30 test files checked, 224 unit tests executed, **224 passed**, 0 failed.
   - Core mathematical and geometric modules verified: `printGeometry.ts`, `paperComparison.ts`, `envelopeGuide.ts`, `businessCardComparison.ts`, `photoVisualizer.ts`, `printableGeometry.ts`.
2. **Astro Static Production Build (`npx astro build`):**
   - Compiled all 47 routes in 66.36 seconds without errors.
   - Clean HTML generation for all tool and content pages.
3. **Headless Playwright End-to-End Suite (`scripts/verify_printing_tools.mjs`):**
   - Verified fullscreen SVG icon sizes $\le 16\text{ px}$ across all tools.
   - Verified keyboard `Escape` handling and toggle button icon state transitions.
   - Verified prepress bleed calculations across unit changes.
   - Verified interactive candidate cards and A4 quick folding selection in Envelope Guide.
   - Verified related tool cross-references (zero self-recommendations, zero TV/screen tools).
