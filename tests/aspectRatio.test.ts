import { describe, it, expect } from 'vitest';
import {
  calculateProportionalResize,
  calculateFit,
  calculateFill,
  convertPhysicalDimension
} from '../src/core/geometry/aspectRatioEngine';
import { formatAspectRatio } from '../src/core/geometry/screenGeometry';

describe('Tool 10: Aspect Ratio Calculator Engine', () => {
  it('resizes 1920 × 1080 to 1280 width with exact 720 height and 66.67% scale', () => {
    const res = calculateProportionalResize(1920, 1080, 1280, 0, true, 16, 9, 'px');
    expect(res.newWidth).toBe(1280);
    expect(res.newHeight).toBe(720);
    expect(res.scalePercent).toBe(66.67);
    expect(res.simplifiedRatio).toBe('16:9');
    expect(res.hasPixelRounding).toBe(false);
  });

  it('detects sub-pixel rounding when resizing to non-integer pixel dimensions', () => {
    // 1920 x 1080 with 16:9 ratio, new width 1001 px
    // Exact height = 1001 * 9 / 16 = 563.0625 px
    const res = calculateProportionalResize(1920, 1080, 1001, 0, true, 16, 9, 'px');
    expect(res.newWidth).toBe(1001);
    expect(res.newHeight).toBe(563);
    expect(res.hasPixelRounding).toBe(true);
    expect(res.exactHeight).toBeCloseTo(563.0625, 4);
  });

  it('calculates custom aspect ratios correctly', () => {
    expect(formatAspectRatio(4, 3)).toBe('4:3');
    expect(formatAspectRatio(16, 10)).toBe('16:10');
    expect(formatAspectRatio(21, 9)).toBe('21:9');
    expect(formatAspectRatio(3440, 1440)).toBe('43:18');
    expect(formatAspectRatio(1, Math.SQRT2)).toContain('ISO A');
  });

  it('calculates Fit (Contain) letterboxing accurately', () => {
    // 1920x1080 (16:9) placed into 1080x1080 square frame
    const fit = calculateFit(1920, 1080, 1080, 1080);
    expect(fit.mode).toBe('fit');
    expect(fit.renderedWidth).toBe(1080);
    expect(fit.renderedHeight).toBeCloseTo(607.5, 1);
    // Unused area percent = 100 - (1080*607.5)/(1080*1080)*100 = 100 - 56.25 = 43.75%
    expect(fit.emptyAreaPercent).toBeCloseTo(43.8, 1);
    expect(fit.croppedAreaPercent).toBe(0);
  });

  it('calculates Fill (Cover) cropping accurately', () => {
    // 1920x1080 (16:9) covering 1080x1080 square frame
    const fill = calculateFill(1920, 1080, 1080, 1080);
    expect(fill.mode).toBe('fill');
    expect(fill.renderedHeight).toBe(1080);
    expect(fill.renderedWidth).toBe(1920);
    // Crop percent: (1920*1080 - 1080*1080) / (1920*1080) * 100 = (2073600 - 1166400) / 2073600 = 43.75%
    expect(fill.croppedAreaPercent).toBeCloseTo(43.8, 1);
    expect(fill.emptyAreaPercent).toBe(0);
  });

  it('converts physical units accurately between mm, cm, and inches', () => {
    expect(convertPhysicalDimension(100, 'mm', 'cm')).toBe(10);
    expect(convertPhysicalDimension(10, 'cm', 'in')).toBeCloseTo(3.937, 3);
    expect(convertPhysicalDimension(1, 'in', 'mm')).toBe(25.4);
  });
});
