import { describe, it, expect } from 'vitest';
import { BUSINESS_CARD_REGISTRY, getBusinessCardById } from '../src/core/data/businessCardRegistry';
import { calculateBleedAndSafe } from '../src/core/geometry/printGeometry';

describe('Business Card Comparison & Prepress Engine', () => {
  it('correctly provides verified regional standard sizes', () => {
    const eu = getBusinessCardById('eu')!;
    const us = getBusinessCardById('us')!;
    const jp = getBusinessCardById('91x55')!;
    const id1 = getBusinessCardById('id1')!;

    expect(eu.wMm).toBe(85.0);
    expect(eu.hMm).toBe(55.0);

    expect(us.wMm).toBe(88.9);
    expect(us.hMm).toBe(50.8);

    expect(jp.wMm).toBe(91.0);
    expect(jp.hMm).toBe(55.0);

    expect(id1.wMm).toBe(85.60);
    expect(id1.hMm).toBe(53.98);
  });

  it('calculates bleed and safe area for standard 85x55 mm with 3 mm bleed and 3 mm margin', () => {
    const res = calculateBleedAndSafe(85, 55, 3, 3);

    expect(res.trimW).toBe(85);
    expect(res.trimH).toBe(55);
    expect(res.fullDocW).toBe(91); // 85 + 2*3
    expect(res.fullDocH).toBe(61); // 55 + 2*3
    expect(res.safeW).toBe(79); // 85 - 2*3
    expect(res.safeH).toBe(49); // 55 - 2*3
    expect(res.isValidSafe).toBe(true);
    expect(res.errorMessage).toBeUndefined();
  });

  it('detects invalid safe area when margin is greater than or equal to half width or height', () => {
    // 85x55 mm card: half height is 27.5 mm. A safe margin of 27.5 mm makes safe height <= 0
    const res = calculateBleedAndSafe(85, 55, 3, 27.5);

    expect(res.isValidSafe).toBe(false);
    expect(res.safeH).toBe(0);
    expect(res.errorMessage).toBeDefined();
    expect(res.errorMessage).toContain('leaves no safe interior');
  });

  it('handles custom asymmetry with zero bleed', () => {
    const res = calculateBleedAndSafe(90, 50, 0, 4);

    expect(res.fullDocW).toBe(90);
    expect(res.fullDocH).toBe(50);
    expect(res.safeW).toBe(82);
    expect(res.safeH).toBe(42);
    expect(res.isValidSafe).toBe(true);
  });
});
