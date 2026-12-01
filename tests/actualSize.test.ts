import { describe, it, expect } from 'vitest';
import {
  PRESETS,
  REFERENCE_OBJECTS,
  convertFromMm,
  convertToMm,
  convertAreaFromMm2,
  formatArea,
  clampCornerRadius,
  calculateRectangleMetrics,
  calculateSquareMetrics,
  calculateCircleMetrics,
  calculateShapeMetrics,
  calculateFitScale,
  validateDimensionInput,
} from '../src/core/geometry/actualSizeEngine';

import {
  STANDARD_ID_CARD_WIDTH_MM,
  STANDARD_PHYSICAL_RULER_REF_MM,
  calculatePpiFromMm,
  mmToPixels,
} from '../src/core/calibration/rulerEngine';

describe('Actual Size Visualizer — Unit Conversions & Reversible Precision', () => {
  it('converts between mm, cm, and inches with zero cumulative precision loss', () => {
    const originalMm = 120.0;
    
    // Convert to cm and back
    const inCm = convertFromMm(originalMm, 'cm');
    expect(inCm).toBe(12.0);
    expect(convertToMm(inCm, 'cm')).toBe(120.0);

    // Convert to inches and back
    const inInches = convertFromMm(originalMm, 'in');
    expect(inInches).toBeCloseTo(120 / 25.4, 6);
    expect(convertToMm(inInches, 'in')).toBeCloseTo(120.0, 6);

    // Repeated roundtrip switching simulating user toggling mm -> cm -> in -> mm
    let currentMm = originalMm;
    for (let i = 0; i < 20; i++) {
      const cmVal = convertFromMm(currentMm, 'cm');
      const roundtripMm = convertToMm(cmVal, 'cm');
      expect(roundtripMm).toBe(originalMm);

      const inVal = convertFromMm(currentMm, 'in');
      const roundtripInMm = convertToMm(inVal, 'in');
      expect(roundtripInMm).toBeCloseTo(originalMm, 6);
      currentMm = roundtripInMm;
    }
  });

  it('formats area with correct metric and imperial units', () => {
    // 120 mm * 80 mm = 9600 mm² = 96 cm²
    const areaMm2 = 9600;
    expect(convertAreaFromMm2(areaMm2, 'mm')).toBe(9600);
    expect(convertAreaFromMm2(areaMm2, 'cm')).toBe(96);
    expect(formatArea(areaMm2, 'cm')).toBe('96.00 cm²');
    expect(formatArea(areaMm2, 'mm')).toBe('9600.00 mm²');

    // 1 sq inch = 25.4 * 25.4 = 645.16 mm²
    const oneSqInchMm2 = 645.16;
    expect(convertAreaFromMm2(oneSqInchMm2, 'in')).toBeCloseTo(1.0, 4);
    expect(formatArea(oneSqInchMm2, 'in')).toBe('1.00 in²');
  });
});

describe('Actual Size Visualizer — Geometric Shape Calculations', () => {
  it('calculates rectangle metrics accurately (Default 12cm x 8cm)', () => {
    // 120 mm x 80 mm
    const metrics = calculateRectangleMetrics(120, 80, 0);
    expect(metrics.widthMm).toBe(120);
    expect(metrics.heightMm).toBe(80);
    expect(metrics.areaMm2).toBe(9600); // 96 cm²
    expect(metrics.perimeterMm).toBe(400); // 40 cm
    expect(metrics.diagonalMm).toBeCloseTo(Math.hypot(120, 80), 4); // ~144.22 mm (14.42 cm)
    expect(metrics.isRounded).toBe(false);
  });

  it('calculates square metrics accurately (10cm x 10cm)', () => {
    const metrics = calculateSquareMetrics(100, 0);
    expect(metrics.widthMm).toBe(100);
    expect(metrics.heightMm).toBe(100);
    expect(metrics.areaMm2).toBe(10000); // 100 cm²
    expect(metrics.perimeterMm).toBe(400); // 40 cm
    expect(metrics.diagonalMm).toBeCloseTo(100 * Math.SQRT2, 4);
  });

  it('calculates circle metrics accurately (Diameter 10cm)', () => {
    const metrics = calculateCircleMetrics(100);
    expect(metrics.diameterMm).toBe(100);
    expect(metrics.radiusMm).toBe(50);
    expect(metrics.areaMm2).toBeCloseTo(Math.PI * 50 * 50, 4); // ~7853.98 mm² (78.54 cm²)
    expect(metrics.perimeterMm).toBeCloseTo(Math.PI * 100, 4); // ~314.16 mm (31.42 cm)
    expect(metrics.diagonalMm).toBeCloseTo(100 * Math.SQRT2, 4);
  });

  it('calculates rounded rectangle with exact mathematical corner adjustments', () => {
    // 100 mm x 100 mm with corner radius 10 mm
    const metrics = calculateRectangleMetrics(100, 100, 10);
    // Area = 10000 - (4 - π) * 10² = 10000 - (4 - π) * 100
    const expectedArea = 10000 - (4 - Math.PI) * 100;
    // Perimeter = 2 * (100 + 100) - 8 * 10 + 2 * π * 10 = 400 - 80 + 20π
    const expectedPerimeter = 400 - 80 + 20 * Math.PI;

    expect(metrics.areaMm2).toBeCloseTo(expectedArea, 5);
    expect(metrics.perimeterMm).toBeCloseTo(expectedPerimeter, 5);
    expect(metrics.effectiveRadiusMm).toBe(10);
    expect(metrics.isRounded).toBe(true);

    // When radius equals half dimension on a square, the rounded rectangle becomes a full circle!
    const fullCircleRect = calculateRectangleMetrics(100, 100, 50);
    expect(fullCircleRect.areaMm2).toBeCloseTo(Math.PI * 50 * 50, 4);
    expect(fullCircleRect.perimeterMm).toBeCloseTo(2 * Math.PI * 50, 4);
  });

  it('clamps corner radius so it cannot exceed half the smallest dimension', () => {
    // Rectangle 80 x 40: maximum possible corner radius is 20 mm
    expect(clampCornerRadius(50, 80, 40)).toBe(20);
    expect(clampCornerRadius(-5, 80, 40)).toBe(0);
    expect(clampCornerRadius(15, 80, 40)).toBe(15);
  });

  it('handles unified shape dispatcher correctly', () => {
    const rect = calculateShapeMetrics('rectangle', 85.6, 53.98, 3.18);
    expect(rect.shape).toBe('rectangle');
    expect(rect.effectiveRadiusMm).toBe(3.18);

    const square = calculateShapeMetrics('square', 50, 50, 0);
    expect(square.shape).toBe('square');
    expect(square.areaMm2).toBe(2500);

    const circle = calculateShapeMetrics('circle', 42, 42);
    expect(circle.shape).toBe('circle');
    expect(circle.diameterMm).toBe(42);
  });
});

describe('Actual Size Visualizer — Presets and Reference Objects', () => {
  it('provides exact ISO and standard dimensions for all presets', () => {
    // Credit card preset
    const cc = PRESETS['credit-card'];
    expect(cc.widthMm).toBe(85.60);
    expect(cc.heightMm).toBe(53.98);
    expect(cc.cornerRadiusMm).toBe(3.18);

    // Business card preset (EU)
    const bc = PRESETS['business-card'];
    expect(bc.widthMm).toBe(85.00);
    expect(bc.heightMm).toBe(55.00);

    // A6 Paper
    const a6 = PRESETS['a6-paper'];
    expect(a6.widthMm).toBe(105.00);
    expect(a6.heightMm).toBe(148.00);

    // A5 Paper
    const a5 = PRESETS['a5-paper'];
    expect(a5.widthMm).toBe(148.00);
    expect(a5.heightMm).toBe(210.00);

    // 42mm Watch
    const watch = PRESETS['watch-42mm'];
    expect(watch.shape).toBe('circle');
    expect(watch.widthMm).toBe(42.00);
  });

  it('provides verified reference objects for comparison', () => {
    expect(REFERENCE_OBJECTS['none']).toBeNull();
    expect(REFERENCE_OBJECTS['credit-card']?.widthMm).toBe(85.60);
    expect(REFERENCE_OBJECTS['us-quarter']?.diameterMm).toBe(24.26);
    expect(REFERENCE_OBJECTS['euro-one']?.diameterMm).toBe(23.25);
  });
});

describe('Actual Size Visualizer — Shared Screen Calibration & Physical Ruler', () => {
  it('correctly uses distinct reference lengths for Bank Card vs Physical Ruler', () => {
    expect(STANDARD_ID_CARD_WIDTH_MM).toBe(85.60);
    expect(STANDARD_PHYSICAL_RULER_REF_MM).toBe(100.00);

    // If a bank card (85.60 mm) spans 323.53 pixels on screen:
    const cardPixels = (85.60 / 25.4) * 96;
    const computedFromCard = calculatePpiFromMm(cardPixels, STANDARD_ID_CARD_WIDTH_MM);
    expect(computedFromCard).toBeCloseTo(96.0, 1);

    // If a physical ruler (100.00 mm) spans 377.95 pixels on screen:
    const rulerPixels = (100.00 / 25.4) * 96;
    const computedFromRuler = calculatePpiFromMm(rulerPixels, STANDARD_PHYSICAL_RULER_REF_MM);
    expect(computedFromRuler).toBeCloseTo(96.0, 1);

    // Verify they do not use each other's dimensions
    const wrongCalculation = calculatePpiFromMm(rulerPixels, STANDARD_ID_CARD_WIDTH_MM);
    expect(wrongCalculation).not.toBeCloseTo(96.0, 0);
  });

  it('renders exact CSS pixels without applying devicePixelRatio twice', () => {
    const ppi = 112.0;
    const mm = 25.4; // 1 inch
    const px = mmToPixels(mm, ppi);
    expect(px).toBe(112.0); // Exactly 112 CSS pixels
  });
});

describe('Actual Size Visualizer — Fit to Screen Scaling & Large Objects', () => {
  it('returns scale 1.0 when object comfortably fits workspace', () => {
    // 200px x 150px object in 800px x 600px viewport
    const fit = calculateFitScale(200, 150, 800, 600, 60);
    expect(fit.scale).toBe(1.0);
    expect(fit.isScaled).toBe(false);
    expect(fit.scalePercent).toBe(100);
  });

  it('scales down proportionally when object exceeds workspace', () => {
    // 1200px x 900px oversized object in 800px x 600px viewport
    const fit = calculateFitScale(1200, 900, 800, 600, 60);
    // availW = 740, availH = 540
    // scaleW = 740 / 1200 = 0.6166, scaleH = 540 / 900 = 0.60
    expect(fit.scale).toBeCloseTo(0.60, 2);
    expect(fit.isScaled).toBe(true);
    expect(fit.scalePercent).toBe(60);
  });
});

describe('Actual Size Visualizer — Input Validation & Boundary Conditions', () => {
  it('rejects negative, zero, NaN, and infinity values', () => {
    expect(validateDimensionInput(0).isValid).toBe(false);
    expect(validateDimensionInput(-15).isValid).toBe(false);
    expect(validateDimensionInput(NaN).isValid).toBe(false);
    expect(validateDimensionInput(Infinity).isValid).toBe(false);
    expect(validateDimensionInput(0.01, 0.5, 1000).isValid).toBe(false);
    expect(validateDimensionInput(50000, 0.5, 10000).isValid).toBe(false);
  });

  it('accepts valid normal and decimal dimensions', () => {
    expect(validateDimensionInput(12.8).isValid).toBe(true);
    expect(validateDimensionInput(85.6).isValid).toBe(true);
    expect(validateDimensionInput(0.5).isValid).toBe(true);
    expect(validateDimensionInput(5000).isValid).toBe(true);
  });

  it('handles zero or negative dimensions safely in shape metrics without throwing', () => {
    const zeroRect = calculateRectangleMetrics(0, 0);
    expect(zeroRect.areaMm2).toBe(0);
    expect(zeroRect.perimeterMm).toBe(0);
    expect(zeroRect.diagonalMm).toBe(0);

    const negCircle = calculateCircleMetrics(-20);
    expect(negCircle.areaMm2).toBe(0);
    expect(negCircle.perimeterMm).toBe(0);
  });
});
