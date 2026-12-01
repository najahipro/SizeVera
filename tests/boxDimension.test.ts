import { describe, it, expect } from 'vitest';
import {
  calculateBoxProperties,
  checkObjectFitInBox,
  calculateVolumeDifferencePercent
} from '../src/core/geometry/boxGeometry';

describe('Box Dimension & Packing Geometry Engine', () => {
  it('calculates standard Box A properties correctly (40 × 30 × 20 cm)', () => {
    const res = calculateBoxProperties(40, 30, 20);
    expect(res.volumeCm3).toBe(24000);
    expect(res.capacityLiters).toBe(24);
    // Surface area: 2*(40*30 + 40*20 + 30*20) = 2*(1200 + 800 + 600) = 5200 cm²
    expect(res.surfaceAreaCm2).toBe(5200);
    // Space diagonal: sqrt(40^2 + 30^2 + 20^2) = sqrt(1600 + 900 + 400) = sqrt(2900) ≈ 53.8516
    expect(res.spaceDiagonal).toBeCloseTo(53.8516, 3);
    expect(res.hasValidInternal).toBe(true);
  });

  it('calculates standard Box B properties correctly (50 × 35 × 25 cm)', () => {
    const res = calculateBoxProperties(50, 35, 25);
    expect(res.volumeCm3).toBe(43750);
    expect(res.capacityLiters).toBe(43.75);
    // Surface area: 2*(50*35 + 50*25 + 35*25) = 2*(1750 + 1250 + 875) = 7750 cm²
    expect(res.surfaceAreaCm2).toBe(7750);
  });

  it('calculates volume percentage difference between Box A and Box B as ~82.29%', () => {
    const boxA = calculateBoxProperties(40, 30, 20);
    const boxB = calculateBoxProperties(50, 35, 25);
    const diff = calculateVolumeDifferencePercent(boxA.capacityLiters, boxB.capacityLiters);
    expect(diff.pctDiffFromA).toBeCloseTo(82.29, 2);
  });

  it('correctly subtracts wall thickness without fabricating fake dimensions', () => {
    // 1 cm wall thickness on 40 × 30 × 20 box:
    // Internal L = 40 - 2 = 38
    // Internal W = 30 - 2 = 28
    // Internal H = 20 - 2 = 18
    // Internal Vol = 38 * 28 * 18 = 19152 cm³ = 19.152 Liters
    const res = calculateBoxProperties(40, 30, 20, 1.0, false);
    expect(res.hasValidInternal).toBe(true);
    expect(res.internal?.length).toBe(38);
    expect(res.internal?.width).toBe(28);
    expect(res.internal?.height).toBe(18);
    expect(res.internalCapacityLiters).toBe(19.152);
  });

  it('strictly rejects wall thickness that exceeds or equals half-dimensions without clamping to fake values', () => {
    // Height is 20 cm, so wall thickness of 10 cm reduces internal height to 0
    const res = calculateBoxProperties(40, 30, 20, 10.0, false);
    expect(res.hasValidInternal).toBe(false);
    expect(res.internalCapacityLiters).toBeUndefined();
    expect(res.validationError).toContain('exceeds box half-dimensions');
  });

  it('evaluates object fit across all 6 axis-aligned 3D permutations', () => {
    const box = { length: 40, width: 30, height: 20 };
    // Object that fits only if rotated (e.g. 18 × 35 × 25 cm: length 35 must map to box length 40, 25 to 30, 18 to 20)
    const obj = { length: 18, width: 35, height: 25 };
    const resWithRot = checkObjectFitInBox(box, obj, 0, true);
    expect(resWithRot.fits).toBe(true);

    const resNoRot = checkObjectFitInBox(box, obj, 0, false);
    // In default orientation (18 in 40, 35 in 30 -> 35 > 30), it fails without rotation!
    expect(resNoRot.fits).toBe(false);
  });

  it('enforces perimeter clearance per edge when checking object fit', () => {
    const box = { length: 40, width: 30, height: 20 };
    const obj = { length: 32, width: 22, height: 14 };
    // With 1 cm clearance, effective needed size is (32+2)x(22+2)x(14+2) = 34x24x16 <= 40x30x20
    const res = checkObjectFitInBox(box, obj, 1.0, true);
    expect(res.fits).toBe(true);
    expect(res.minClearanceCm).toBe(3); // (20 - 14) / 2 = 3 cm clearance on height
  });

  it('passes Tool 21 regression test: Box A (30x20x10cm, 6L, 2200cm2) vs Box B (60x40x20cm, 48L, 8800cm2) with 700% increase', () => {
    const boxA = calculateBoxProperties(30, 20, 10);
    expect(boxA.volumeCm3).toBe(6000);
    expect(boxA.capacityLiters).toBe(6.0);
    // 2*(30*20 + 30*10 + 20*10) = 2*(600 + 300 + 200) = 2200 cm²
    expect(boxA.surfaceAreaCm2).toBe(2200);

    const boxB = calculateBoxProperties(60, 40, 20);
    expect(boxB.volumeCm3).toBe(48000);
    expect(boxB.capacityLiters).toBe(48.0);
    // 2*(60*40 + 60*20 + 40*20) = 2*(2400 + 1200 + 800) = 8800 cm²
    expect(boxB.surfaceAreaCm2).toBe(8800);

    const diff = calculateVolumeDifferencePercent(boxA.capacityLiters, boxB.capacityLiters);
    // (48 - 6) / 6 = 7.00 = 700% increase
    expect(diff.pctDiffFromA).toBe(700);
    expect(diff.statement).toContain('700.00%');
  });
});
