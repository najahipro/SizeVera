import { describe, it, expect } from 'vitest';
import {
  calculateScreenFromDiagonalAndRatio,
  calculatePercentageDiff,
  calculateViewingDistance,
  formatAspectRatio
} from '../src/core/geometry/screenGeometry';

describe('Tool 06: TV Size Comparison Engine', () => {
  it('calculates 55-inch 16:9 TV dimensions accurately', () => {
    const tv55 = calculateScreenFromDiagonalAndRatio(55, 16, 9);
    // 55 * 16 / hypot(16, 9) = 55 * 16 / 18.35756 = 47.9366 in = 121.759 cm
    expect(tv55.widthIn).toBeCloseTo(47.94, 1);
    expect(tv55.heightIn).toBeCloseTo(26.96, 1);
    expect(tv55.widthCm).toBeCloseTo(121.76, 1);
    expect(tv55.heightCm).toBeCloseTo(68.49, 1);
    expect(tv55.areaCm2).toBeCloseTo(8339.1, 0);
  });

  it('calculates 65-inch 16:9 TV dimensions accurately', () => {
    const tv65 = calculateScreenFromDiagonalAndRatio(65, 16, 9);
    expect(tv65.widthCm).toBeCloseTo(143.90, 1);
    expect(tv65.heightCm).toBeCloseTo(80.94, 1);
    expect(tv65.areaCm2).toBeCloseTo(11647.7, 0);
  });

  it('verifies 65" TV has approximately 39.67% more screen area than 55" TV', () => {
    const tv55 = calculateScreenFromDiagonalAndRatio(55, 16, 9);
    const tv65 = calculateScreenFromDiagonalAndRatio(65, 16, 9);

    const areaDiffPct = calculatePercentageDiff(tv55.areaCm2, tv65.areaCm2);
    // (65^2 - 55^2) / 55^2 = (4225 - 3025) / 3025 = 1200 / 3025 = 39.6694%
    expect(areaDiffPct).toBeCloseTo(39.67, 1);
  });

  it('handles custom aspect ratios and ultrawide 21:9 TVs', () => {
    const uwTv = calculateScreenFromDiagonalAndRatio(65, 21, 9);
    expect(uwTv.aspectRatioW).toBe(21);
    expect(uwTv.aspectRatioH).toBe(9);
    expect(uwTv.simplifiedRatio).toBe('21:9');
    expect(uwTv.widthCm).toBeGreaterThan(calculateScreenFromDiagonalAndRatio(65, 16, 9).widthCm);
  });

  it('calculates SMPTE and THX recommended viewing distances', () => {
    const vd55 = calculateViewingDistance(55);
    expect(vd55.smpteMeters.min).toBeGreaterThan(1.5);
    expect(vd55.smpteMeters.max).toBeLessThan(3.0);
    expect(vd55.thxMeters.min).toBeLessThan(vd55.smpteMeters.min);
  });

  it('rejects invalid, negative, or zero inputs', () => {
    expect(() => calculateScreenFromDiagonalAndRatio(0, 16, 9)).toThrow();
    expect(() => calculateScreenFromDiagonalAndRatio(-55, 16, 9)).toThrow();
    expect(() => calculateScreenFromDiagonalAndRatio(55, -16, 9)).toThrow();
    expect(() => calculateScreenFromDiagonalAndRatio(NaN, 16, 9)).toThrow();
  });
});
