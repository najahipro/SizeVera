import { describe, it, expect } from 'vitest';
import {
  computeFromDiameter,
  computeFromRadius,
  computeFromCircumference,
  computeFromArea,
  convertLengthFromMm,
  convertLengthToMm,
  convertAreaFromMm2,
  convertAreaToMm2,
  calculateCircleRender,
  CIRCLE_PRESETS
} from '../src/core/geometry/circleVisualizerEngine';

describe('Circle Size Visualizer Mathematical Engine', () => {
  it('correctly calculates dimensions for Diameter 10 cm (r=5cm, C=31.42cm, A=78.54cm²)', () => {
    const res = computeFromDiameter(10, 'cm');
    expect(res.diameter).toBeCloseTo(10, 4);
    expect(res.radius).toBeCloseTo(5, 4);
    expect(res.circumference).toBeCloseTo(31.4159, 3);
    expect(res.area).toBeCloseTo(78.5398, 3);
  });

  it('correctly derives radius ≈ 10 cm and diameter ≈ 20 cm from Area = 314.159265 cm²', () => {
    const res = computeFromArea(Math.PI * 100, 'cm');
    expect(res.radius).toBeCloseTo(10, 4);
    expect(res.diameter).toBeCloseTo(20, 4);
    expect(res.circumference).toBeCloseTo(62.8318, 3);
    expect(res.area).toBeCloseTo(314.159, 2);
  });

  it('correctly converts 1 in² to 6.4516 cm² (and mm² round-trip)', () => {
    const areaMm2 = convertAreaToMm2(1, 'in');
    expect(areaMm2).toBeCloseTo(645.16, 4);

    const areaCm2 = convertAreaFromMm2(areaMm2, 'cm');
    expect(areaCm2).toBeCloseTo(6.4516, 4);
  });

  it('allows editing all four fields independently with full mathematical synchronization', () => {
    // 1. From Radius: r = 4 cm -> d = 8 cm
    const fromR = computeFromRadius(4, 'cm');
    expect(fromR.diameter).toBeCloseTo(8, 4);
    expect(fromR.circumference).toBeCloseTo(2 * Math.PI * 4, 4);
    expect(fromR.area).toBeCloseTo(Math.PI * 16, 4);

    // 2. From Circumference: C = 50 cm -> d = 50/π ≈ 15.915 cm
    const fromC = computeFromCircumference(50, 'cm');
    expect(fromC.diameter).toBeCloseTo(50 / Math.PI, 4);
    expect(fromC.radius).toBeCloseTo(25 / Math.PI, 4);

    // 3. From Area: A = 100 cm² -> r = sqrt(100/π) ≈ 5.6419 cm
    const fromA = computeFromArea(100, 'cm');
    expect(fromA.radius).toBeCloseTo(Math.sqrt(100 / Math.PI), 4);
    expect(fromA.diameter).toBeCloseTo(2 * Math.sqrt(100 / Math.PI), 4);
  });

  it('preserves exact canonical physical dimensions during repeated unit switching without drift', () => {
    // Start with 50 mm
    const dMm = 50.0;
    const inInches = convertLengthFromMm(dMm, 'in'); // 1.9685039...
    const backToMm1 = convertLengthToMm(inInches, 'in');
    expect(backToMm1).toBeCloseTo(50.0, 8);

    const inCm = convertLengthFromMm(backToMm1, 'cm'); // 5.0
    const backToMm2 = convertLengthToMm(inCm, 'cm');
    expect(backToMm2).toBeCloseTo(50.0, 8);
  });

  it('handles invalid, zero, and negative values safely without returning NaN or Infinity', () => {
    const zeroRes = computeFromDiameter(0, 'cm');
    expect(zeroRes.diameter).toBe(0);
    expect(zeroRes.radius).toBe(0);
    expect(zeroRes.area).toBe(0);

    const negRes = computeFromDiameter(-10, 'cm');
    expect(negRes.diameter).toBe(0);
    expect(negRes.radius).toBe(0);

    const nanRes = computeFromArea(NaN, 'cm');
    expect(nanRes.diameter).toBe(0);
    expect(nanRes.radius).toBe(0);
  });

  it('contains standardized presets with accurate physical millimeter diameters', () => {
    expect(CIRCLE_PRESETS.quarter.diameterMm).toBe(24.26);
    expect(CIRCLE_PRESETS.eur1.diameterMm).toBe(23.25);
    expect(CIRCLE_PRESETS.watch42.diameterMm).toBe(42.00);
    expect(CIRCLE_PRESETS.cd.diameterMm).toBe(120.00);
    expect(CIRCLE_PRESETS.pizza10.diameterMm).toBe(254.00);
    expect(CIRCLE_PRESETS.pizza12.diameterMm).toBe(304.80);
  });

  it('verifies that at 100 effective CSS PPI, a 2-inch (50.8 mm) circle renders with exactly 200 CSS pixels', () => {
    const diameterMm = 50.8; // 2 inches
    const ppi = 100.0;
    const render = calculateCircleRender(diameterMm, ppi, 'actual', 800, 500);

    // 2 inches at 100 PPI = exactly 200 CSS px
    expect(render.diameterPx).toBeCloseTo(200.0, 4);
    expect(render.radiusPx).toBeCloseTo(100.0, 4);
    expect(render.scaleFactor).toBe(1.0);
    expect(render.isOverflow).toBe(false);
  });

  it('Actual Size mode never silently shrinks geometry, even when oversized', () => {
    // 304.8 mm (12-inch pizza) at 96 PPI is ~1152 CSS px
    const diameterMm = 304.8;
    const ppi = 96.0;
    const renderActual = calculateCircleRender(diameterMm, ppi, 'actual', 760, 420);

    expect(renderActual.isOverflow).toBe(true);
    expect(renderActual.scaleFactor).toBe(1.0);
    expect(renderActual.diameterPx).toBeCloseTo(1152.0, 1);
  });

  it('Fit to Screen mode proportionally scales down oversized circles to fit canvas bounds', () => {
    const diameterMm = 304.8;
    const ppi = 96.0;
    const canvasWidth = 760;
    const canvasHeight = 420;
    const maxAvailable = Math.min(canvasWidth - 140, canvasHeight - 110); // 310 px

    const renderFit = calculateCircleRender(diameterMm, ppi, 'fit', canvasWidth, canvasHeight);
    expect(renderFit.isOverflow).toBe(false);
    expect(renderFit.diameterPx).toBeLessThanOrEqual(maxAvailable);
    expect(renderFit.scaleFactor).toBeLessThan(1.0);
  });
});
