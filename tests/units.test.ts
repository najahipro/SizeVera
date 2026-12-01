import { describe, it, expect } from 'vitest';
import { mmToInches, inchesToMm, sqMetersToSqFeet, simplifyRatio, gcd } from '../src/core/units/converter';

describe('Unit Converters & Math Core', () => {
  it('converts mm to inches accurately', () => {
    expect(mmToInches(25.4)).toBeCloseTo(1.0, 5);
    expect(inchesToMm(1.0)).toBeCloseTo(25.4, 5);
  });

  it('converts square meters to square feet', () => {
    expect(sqMetersToSqFeet(10)).toBeCloseTo(107.6391, 3);
  });

  it('simplifies aspect ratios correctly', () => {
    expect(simplifyRatio(1920, 1080)).toEqual([16, 9]);
    expect(simplifyRatio(3840, 2160)).toEqual([16, 9]);
    expect(simplifyRatio(2560, 1440)).toEqual([16, 9]);
    expect(simplifyRatio(1024, 768)).toEqual([4, 3]);
    expect(simplifyRatio(1080, 1080)).toEqual([1, 1]);
  });

  it('calculates gcd properly', () => {
    expect(gcd(1920, 1080)).toBe(120);
    expect(gcd(0, 10)).toBe(10);
  });
});
