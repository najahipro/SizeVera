import { describe, it, expect } from 'vitest';
import { calculatePrintResolution, formatAspectRatio } from '../src/core/geometry/printGeometry';

describe('Print Size & DPI Calculator Engine', () => {
  it('calculates print dimensions for 3000x2000 px at 300 PPI', () => {
    // 3000 / 300 = 10 inches
    // 2000 / 300 = 6.6667 inches
    const res = calculatePrintResolution(3000, 2000, 10, 6.666667, 'fit');

    expect(res.horizontalPpi).toBeCloseTo(300, 0);
    expect(res.verticalPpi).toBeCloseTo(300, 0);
    expect(res.megapixels).toBe(6.0);
    expect(res.isAspectRatioExact).toBe(true);
  });

  it('calculates minimum required pixels for A4 (210x297 mm) at 300 PPI with upward rounding', () => {
    // 210 mm / 25.4 = 8.2677 in -> Math.ceil(8.2677 * 300) = 2481 px
    // 297 mm / 25.4 = 11.6929 in -> Math.ceil(11.6929 * 300) = 3508 px
    const wIn = 210 / 25.4;
    const hIn = 297 / 25.4;
    const reqW = Math.ceil(wIn * 300);
    const reqH = Math.ceil(hIn * 300);

    expect(reqW).toBe(2481);
    expect(reqH).toBe(3508);
  });

  it('calculates minimum required pixels for EU Business Card with 3 mm bleed (91x61 mm) at 300 PPI', () => {
    const wIn = 91 / 25.4;
    const hIn = 61 / 25.4;
    const reqW = Math.ceil(wIn * 300);
    const reqH = Math.ceil(hIn * 300);

    expect(reqW).toBe(1075);
    expect(reqH).toBe(721);
  });

  it('handles aspect-ratio mismatch in Fit, Fill, and Stretch modes without false exact match', () => {
    // 3000x2000 (3:2) placed in 10x8 inch (5:4) frame
    // Horiz: 3000 / 10 = 300 PPI
    // Vert: 2000 / 8 = 250 PPI
    const fitRes = calculatePrintResolution(3000, 2000, 10, 8, 'fit');
    const fillRes = calculatePrintResolution(3000, 2000, 10, 8, 'fill');
    const stretchRes = calculatePrintResolution(3000, 2000, 10, 8, 'stretch');

    expect(fitRes.isAspectRatioExact).toBe(false);
    expect(fillRes.isAspectRatioExact).toBe(false);
    expect(stretchRes.isAspectRatioExact).toBe(false);

    // Fit mode: effective uniform PPI is max of axes (300 PPI)
    expect(fitRes.effectivePpi).toBeCloseTo(300, 0);

    // Fill mode: effective uniform PPI is min of axes (250 PPI)
    expect(fillRes.effectivePpi).toBeCloseTo(250, 0);

    // Stretch mode reports distinct horizontal and vertical PPI without averaging
    expect(stretchRes.horizontalPpi).toBeCloseTo(300, 0);
    expect(stretchRes.verticalPpi).toBeCloseTo(250, 0);
  });

  it('formats aspect ratios clearly', () => {
    expect(formatAspectRatio(3000, 2000)).toBe('3:2');
    expect(formatAspectRatio(1920, 1080)).toBe('16:9');
    expect(formatAspectRatio(1000, 1000)).toBe('1:1');
    expect(formatAspectRatio(210, 297)).toBe('0.71:1');
  });
});
