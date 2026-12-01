import { describe, it, expect } from 'vitest';
import {
  calculateScreenFromDiagonalAndRatio,
  calculatePPI,
  formatAspectRatio
} from '../src/core/geometry/screenGeometry';

describe('Tool 08: Monitor Size Comparison Engine', () => {
  it('calculates 27-inch QHD (2560×1440) physical dimensions and PPI accurately', () => {
    const qhd = calculateScreenFromDiagonalAndRatio(27, 2560, 1440);
    expect(qhd.widthCm).toBeCloseTo(59.77, 1);
    expect(qhd.heightCm).toBeCloseTo(33.62, 1);
    expect(qhd.simplifiedRatio).toBe('16:9');

    const ppiSpecs = calculatePPI(2560, 1440, 27);
    expect(ppiSpecs.ppi).toBeCloseTo(108.79, 1);
    expect(ppiSpecs.pixelPitchMm).toBeCloseTo(0.2335, 3);
    expect(ppiSpecs.totalPixels).toBe(3686400);
    expect(ppiSpecs.megaPixels).toBe(3.69);
  });

  it('calculates 34-inch Ultrawide (3440×1440) using exact 43:18 ratio', () => {
    const uw = calculateScreenFromDiagonalAndRatio(34, 3440, 1440);
    expect(uw.widthCm).toBeCloseTo(79.66, 1);
    expect(uw.heightCm).toBeCloseTo(33.35, 1);
    expect(uw.simplifiedRatio).toBe('43:18');

    const ppiSpecs = calculatePPI(3440, 1440, 34);
    expect(ppiSpecs.ppi).toBeCloseTo(109.68, 1);
    expect(ppiSpecs.pixelPitchMm).toBeCloseTo(0.2316, 3);
    expect(ppiSpecs.totalPixels).toBe(4953600);
  });

  it('compares 27" QHD vs 34" Ultrawide accurately', () => {
    const qhd = calculateScreenFromDiagonalAndRatio(27, 2560, 1440);
    const uw = calculateScreenFromDiagonalAndRatio(34, 3440, 1440);

    const widthIncreasePct = ((uw.widthCm / qhd.widthCm) - 1) * 100;
    const heightDiffPct = ((uw.heightCm / qhd.heightCm) - 1) * 100;

    // 34" is ~33.3% wider and ~0.8% shorter
    expect(widthIncreasePct).toBeCloseTo(33.3, 1);
    expect(heightDiffPct).toBeCloseTo(-0.8, 1);
  });

  it('handles portrait monitor orientation', () => {
    // 27" in portrait orientation (1440 × 2560)
    const portrait = calculateScreenFromDiagonalAndRatio(27, 1440, 2560);
    expect(portrait.widthCm).toBeCloseTo(33.62, 1);
    expect(portrait.heightCm).toBeCloseTo(59.77, 1);
    expect(portrait.simplifiedRatio).toBe('9:16');
  });

  it('calculates separate H and V PPI when physical aspect ratio differs from resolution', () => {
    // Anamorphic resolution or non-square pixel mapping
    const ppiSpecs = calculatePPI(1920, 1080, 24, 21, 9);
    expect(ppiSpecs.horizontalPpi).toBeDefined();
    expect(ppiSpecs.verticalPpi).toBeDefined();
    expect(ppiSpecs.horizontalPpi).not.toEqual(ppiSpecs.verticalPpi);
  });
});
