import { describe, it, expect } from 'vitest';
import {
  calculateBraceletSize,
  convertLengthToCm,
  convertCmToUnit,
  DEFAULT_ALLOWANCE_CM
} from '../src/core/geometry/braceletEngine';

describe('Bracelet Size Calculator Engine', () => {
  it('adds snug allowance (+1.0 cm) to 17.0 cm wrist to get 18.0 cm', () => {
    const res = calculateBraceletSize(17.0, DEFAULT_ALLOWANCE_CM.snug, 'cm');
    expect(res.wristCm).toBe(17.0);
    expect(res.allowanceCm).toBe(1.0);
    expect(res.totalLengthCm).toBe(18.0);
  });

  it('adds regular allowance (+2.0 cm) to 17.0 cm wrist to get 19.0 cm', () => {
    const res = calculateBraceletSize(17.0, DEFAULT_ALLOWANCE_CM.regular, 'cm');
    expect(res.wristCm).toBe(17.0);
    expect(res.allowanceCm).toBe(2.0);
    expect(res.totalLengthCm).toBe(19.0);
    // 19.0 cm in inches is approx 7.48 inches
    expect(res.totalLengthInches).toBeCloseTo(7.48, 2);
  });

  it('adds loose allowance (+3.0 cm) to 17.0 cm wrist to get 20.0 cm', () => {
    const res = calculateBraceletSize(17.0, DEFAULT_ALLOWANCE_CM.loose, 'cm');
    expect(res.totalLengthCm).toBe(20.0);
  });

  it('calculates 0 allowance producing exact wrist circumference', () => {
    const res = calculateBraceletSize(16.5, 0, 'cm');
    expect(res.allowanceCm).toBe(0);
    expect(res.totalLengthCm).toBe(16.5);
  });

  it('verifies proportional radius ratio strictly equals circumference ratio', () => {
    // Inner circle radius / Outer circle radius = C_wrist / C_bracelet
    const res = calculateBraceletSize(16.0, DEFAULT_ALLOWANCE_CM.regular, 'cm');
    const expectedRatio = 16.0 / (16.0 + DEFAULT_ALLOWANCE_CM.regular);
    expect(res.radiusRatio).toBeCloseTo(expectedRatio, 4);
    expect(res.radiusRatio).toBeLessThan(1.0);
    expect(res.radiusRatio).toBeGreaterThan(0.5);
  });

  it('handles input in inches correctly without numerical drift', () => {
    // 7.0 inches wrist with regular (+2.0 cm allowance converted to inches)
    const allowanceInches = 2.0 / 2.54;
    const res = calculateBraceletSize(7.0, allowanceInches, 'in');
    expect(res.wristCm).toBeCloseTo(7.0 * 2.54, 2);
    expect(res.totalLengthInches).toBeCloseTo(7.0 + allowanceInches, 2);
  });

  it('round-trips conversions accurately', () => {
    const val = 18.5;
    expect(convertLengthToCm(convertCmToUnit(val, 'in'), 'in')).toBeCloseTo(val, 4);
    expect(convertCmToUnit(val, 'mm')).toBe(185);
  });

  it('preserves a custom wrist and allowance measurement when changing units', () => {
    const wristCm = convertLengthToCm(19.1, 'cm');
    const allowanceCm = convertLengthToCm(4.2, 'cm');
    const result = calculateBraceletSize(wristCm, allowanceCm, 'cm');

    expect(result.totalLengthCm).toBeCloseTo(23.3, 10);
    expect(convertLengthToCm(convertCmToUnit(allowanceCm, 'in'), 'in')).toBeCloseTo(4.2, 10);
    expect(convertLengthToCm(convertCmToUnit(wristCm, 'mm'), 'mm')).toBeCloseTo(19.1, 10);
  });
});
