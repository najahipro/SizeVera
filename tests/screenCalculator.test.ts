import { describe, it, expect } from 'vitest';
import {
  calculateScreenFromDiagonalAndRatio,
  calculateScreenFromWidthAndHeight,
  calculateScreenFromWidthAndRatio,
  calculateScreenFromHeightAndRatio,
  calculateScreenFromDiagonalAndWidth,
  calculateScreenFromDiagonalAndHeight
} from '../src/core/geometry/screenGeometry';

describe('Tool 07: Screen Size Calculator Engine', () => {
  // Mode 1: Diagonal + Aspect Ratio
  it('Mode 1: calculates 27-inch 16:9 monitor dimensions', () => {
    const res = calculateScreenFromDiagonalAndRatio(27, 16, 9);
    expect(res.widthCm).toBeCloseTo(59.77, 1);
    expect(res.heightCm).toBeCloseTo(33.62, 1);
    expect(res.areaCm2).toBeCloseTo(2009.68, 0);
    expect(res.simplifiedRatio).toBe('16:9');
  });

  // Mode 2: Width + Height
  it('Mode 2: calculates diagonal and derives aspect ratio from width and height', () => {
    const res = calculateScreenFromWidthAndHeight(59.77, 33.62, 'cm');
    expect(res.diagonalIn).toBeCloseTo(27.0, 1);
    expect(res.simplifiedRatio).toBe('16:9');
  });

  // Mode 3: Width + Aspect Ratio
  it('Mode 3: calculates height and diagonal from width and aspect ratio', () => {
    const res = calculateScreenFromWidthAndRatio(59.77, 16, 9, 'cm');
    expect(res.heightCm).toBeCloseTo(33.62, 1);
    expect(res.diagonalIn).toBeCloseTo(27.0, 1);
  });

  // Mode 4: Height + Aspect Ratio
  it('Mode 4: calculates width and diagonal from height and aspect ratio', () => {
    const res = calculateScreenFromHeightAndRatio(33.62, 16, 9, 'cm');
    expect(res.widthCm).toBeCloseTo(59.77, 1);
    expect(res.diagonalIn).toBeCloseTo(27.0, 1);
  });

  // Mode 5: Diagonal + Width
  it('Mode 5: calculates height from diagonal and width', () => {
    const res = calculateScreenFromDiagonalAndWidth(27, 59.77, 'in', 'cm');
    expect(res.heightCm).toBeCloseTo(33.62, 1);
    expect(res.simplifiedRatio).toBe('16:9');
  });

  // Mode 6: Diagonal + Height
  it('Mode 6: calculates width from diagonal and height', () => {
    const res = calculateScreenFromDiagonalAndHeight(27, 33.62, 'in', 'cm');
    expect(res.widthCm).toBeCloseTo(59.77, 1);
    expect(res.simplifiedRatio).toBe('16:9');
  });

  // Geometry validation: rejection of impossible shapes
  it('rejects impossible screen geometry when width >= diagonal', () => {
    // Width 28 inches on 27 inch screen is mathematically impossible
    expect(() => calculateScreenFromDiagonalAndWidth(27, 28, 'in', 'in')).toThrow(
      'Width must be strictly less than the diagonal length.'
    );
    expect(() => calculateScreenFromDiagonalAndWidth(27, 27, 'in', 'in')).toThrow();
  });

  it('rejects impossible screen geometry when height >= diagonal', () => {
    expect(() => calculateScreenFromDiagonalAndHeight(27, 27, 'in', 'in')).toThrow(
      'Height must be strictly less than the diagonal length.'
    );
  });

  it('preserves unit conversions across mm, cm, and inches', () => {
    const resCm = calculateScreenFromDiagonalAndRatio(27, 16, 9);
    const resIn = calculateScreenFromWidthAndHeight(resCm.widthIn, resCm.heightIn, 'in');
    const resMm = calculateScreenFromWidthAndHeight(resCm.widthMm, resCm.heightMm, 'mm');

    expect(resIn.diagonalIn).toBeCloseTo(27.0, 2);
    expect(resMm.diagonalIn).toBeCloseTo(27.0, 2);
    expect(resMm.areaCm2).toBeCloseTo(resCm.areaCm2, 1);
  });
});
