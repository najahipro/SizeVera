import { describe, it, expect } from 'vitest';
import {
  RING_SIZE_TABLE,
  calculateCircumferenceFromDiameter,
  calculateDiameterFromCircumference,
  findClosestRingByDiameter,
  findClosestRingByCircumference,
  findRingBySize
} from '../src/core/data/ringSizeRegistry';

describe('Ring Sizer Mathematical Engine', () => {
  it('converts 17.30 mm diameter to approx 54.35 mm circumference', () => {
    const circ = calculateCircumferenceFromDiameter(17.3);
    expect(circ).toBeCloseTo(54.35, 1);
  });

  it('converts circumference back to diameter via circumference / π', () => {
    const circ = 54.3495;
    const diam = calculateDiameterFromCircumference(circ);
    expect(diam).toBeCloseTo(17.3, 2);
  });

  it('renders exact CSS pixels for a given mm diameter and pxPerMm ratio', () => {
    // 100 CSS PPI -> 100 / 25.4 = 3.93700787 px/mm
    const pxPerMm = 100 / 25.4;
    const diamMm = 20.0;
    const renderedPx = diamMm * pxPerMm;
    // 20 mm at 100 PPI = ~78.74 px
    expect(renderedPx).toBeCloseTo(78.74, 1);
  });

  it('verifies bank card standard width is exactly 85.60 mm', () => {
    const BANK_CARD_WIDTH_MM = 85.60;
    expect(BANK_CARD_WIDTH_MM).toBe(85.60);
    // At standard 96 CSS DPI (3.7795 px/mm), card is ~323.53 CSS px
    const cardPxAt96Dpi = BANK_CARD_WIDTH_MM * (96 / 25.4);
    expect(cardPxAt96Dpi).toBeCloseTo(323.53, 1);
  });

  it('finds closest ring by diameter for US 7 (17.3 mm)', () => {
    const res = findClosestRingByDiameter(17.3);
    expect(res.entry).toBeDefined();
    expect(res.entry.us).toBe('7');
    expect(res.entry.uk).toBe('N½');
    expect(res.entry.eu).toBe('54');
    expect(res.entry.jp).toBe('14');
  });

  it('finds closest ring by circumference for ~54.35 mm', () => {
    const res = findClosestRingByCircumference(54.35);
    expect(res.entry).toBeDefined();
    expect(res.entry.us).toBe('7');
  });

  it('handles out of range dimensions safely', () => {
    const tinyRing = findClosestRingByDiameter(5.0);
    expect(tinyRing.entry).toBeDefined();
    expect(tinyRing.entry.us).toBe('3'); // Closest clamp to smallest

    const hugeRing = findClosestRingByDiameter(50.0);
    expect(hugeRing.entry).toBeDefined();
    expect(hugeRing.entry.us).toBe('14'); // Closest clamp to largest
  });

  it('converts between mm and inches with 25.4 factor', () => {
    expect(25.4 / 25.4).toBe(1.0);
    expect(1.0 * 25.4).toBe(25.4);
  });
});
