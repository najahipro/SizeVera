# SizeVera (sizevera.com) — Engineering Architecture & Deployment Guide

> **Tagline:** Measure Anything. Compare Everything.  
> **Business Model:** Non-intrusive standard display advertising (Google AdSense ready). 100% Free, Zero registration, Zero tracking.

---

## 1. Executive Summary

SizeVera is a high-performance web platform built with **Astro 4**, **Tailwind CSS**, and strict **TypeScript**. Inspired by the organizational clarity and functional simplicity of *iLovePDF*, it delivers instant physical measurement, scale comparison, screen calibration, and printable dimensional templates directly in the browser.

---

## 2. Technical Stack & Standards

- **Core Framework:** Astro 4.16 (SSG — Static Site Generation).
- **Styling:** Tailwind CSS 3.4 with custom design tokens for light and dark modes.
- **Type Safety:** TypeScript 5.7 in strict mode.
- **Iconography & Graphics:** Original SVG vector technical illustrations and responsive glyphs.
- **Testing:** Vitest for mathematical unit tests, geometry assertions, and calibration formulas.
- **Hosting Target:** Cloudflare Pages (pre-configured for global edge static distribution).

---

## 3. Brand Identity & Design System

- **Primary Blue:** `#2563EB` (Action states, brand highlights, active rulers)
- **Dark Navy:** `#0F172A` (Headings, primary high-contrast typography)
- **Secondary Text:** `#64748B` (Technical subtitles, unit labels)
- **Background Light:** `#F8FAFC`
- **Background Dark:** `#0B0F19`
- **Cards & Surfaces:** `#FFFFFF` / `#131B2E`
- **Borders:** `#E2E8F0` / `#1E293B`
- **Teal Accent:** `#14B8A6` (Precision calibration points, millimeter indicators)
- **Typography:** Inter (Preconnected, high-legibility geometric sans-serif)

---

## 4. Centralized Directory Registry (30 Tools)

The platform registers all 30 tools across 6 standardized categories in `src/data/tools.ts`:

1. **Everyday Measurements**
   - Online Ruler (Calibrated against bank cards / coins)
   - Actual Size Visualizer (1:1 physical screen rendering)
   - Object Size Comparison
   - Online Protractor (360° angle measurement)
   - Circle Size Visualizer (Diameter, circumference, area)

2. **Electronics & Screens**
   - TV Size Comparison (43" to 85" with SMPTE/THX viewing distance calculations)
   - Screen Size Calculator (Diagonal, aspect ratio, width, height, PPI)
   - Monitor Size Comparison (Desktop multimonitor & ultrawide)
   - Phone Size Comparison (Ergonomic hand scale)
   - Aspect Ratio Calculator (16:9, 4:3, 21:9 GCD simplifier)

3. **Fashion & Jewellery**
   - Ring Sizer (On-screen coin/ring circle gauge with international conversions)
   - Ring Size Converter (US, UK, EU, JP matrix)
   - Shoe Size Converter (Mondopoint, US, UK, EU)
   - Bracelet Size Calculator (Wrist fit allowance)
   - Necklace Length Visualizer (14" to 24" neckline guide)

4. **Paper & Printing**
   - Paper Size Comparison (ISO 216 A0–A8, B-series, US Letter, Legal)
   - Photo Size Visualizer (4x6, 5x7, 8x10, 11x14)
   - Business Card Size Comparison (ISO 7810 ID-1, EU, US standards)
   - Envelope Size Guide (C4, C5, C6, DL)
   - Print Size & DPI Calculator (Image pixels to razor-sharp 300 DPI inches/cm)

5. **Home & Dimensions**
   - Box Dimension Visualizer (Isometric 3D CBM & dimensional weight)
   - Furniture Size Visualizer (Doorway clearance checker)
   - Rug Size Visualizer (Living room couch & bed proportions)
   - Room Area Calculator (Flooring square feet / square meters with waste factor)
   - Tile Layout Calculator (Grid waste & box estimation)

6. **Printable Tools**
   - Printable Ruler (100% scale accurate 30cm & 12" PDF with calibration check)
   - Printable Ring Sizer (Cutout paper belt & circles)
   - Printable Protractor (180° & 360° vector protractors)
   - Graph Paper Generator (Custom millimeter, 5mm, grid PDF generator)
   - Custom Grid Paper Generator (Dot grid, isometric, hexagonal)

---

## 5. SEO & Google AdSense Readiness

- **Structured Data:** Schema.org JSON-LD `WebSite` metadata with integrated SearchAction.
- **Sitemap & Robots:** Dynamically generated `sitemap.xml` covering all 30 tool routes, categories, blog guides, and legal pages.
- **Layout Shift Prevention:** Reusable `AdSlot` components with explicitly reserved min-heights (`min-h-[100px]`, `min-h-[250px]`) ensuring zero Cumulative Layout Shift (CLS).
- **Legals & Metrology:** Dedicated Privacy Policy, Terms of Use, Cookie Policy, Calibration Standards, and Editorial Policy.

---

## 6. Cloudflare Pages Deployment

Deploy directly via Git:
```bash
# Build command:
npm run build

# Output directory:
dist
```
