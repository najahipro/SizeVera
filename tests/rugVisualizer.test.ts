import { describe, it, expect } from 'vitest';
import { calculateClippedCircleRugArea } from '../src/core/geometry/floorPlanGeometry';

describe('Rug Size & Room Area Geometry Engine', () => {
  const roomAreaM2 = 4.0 * 5.0; // 20.00 m²

  it('calculates standard rectangular rug sizes and room coverage percentage', () => {
    // 160 × 230 cm (approx 5×8 ft)
    const rugA = 1.6 * 2.3;
    expect(rugA).toBeCloseTo(3.68, 4);
    expect((rugA / roomAreaM2) * 100).toBeCloseTo(18.4, 2);

    // 200 × 300 cm (approx 6.5×10 ft)
    const rugB = 2.0 * 3.0;
    expect(rugB).toBeCloseTo(6.00, 4);
    expect((rugB / roomAreaM2) * 100).toBeCloseTo(30.0, 2);

    // 240 × 340 cm (approx 8×11 ft)
    const rugC = 2.4 * 3.4;
    expect(rugC).toBeCloseTo(8.16, 4);
    expect((rugC / roomAreaM2) * 100).toBeCloseTo(40.8, 2);
  });

  it('calculates circular rug full area via Pi * r^2', () => {
    // 200 cm diameter round rug (radius = 1.0 m)
    const radius = 1.0;
    const area = Math.PI * radius * radius;
    expect(area).toBeCloseTo(Math.PI, 4);
    expect((area / roomAreaM2) * 100).toBeCloseTo((Math.PI / 20) * 100, 2);
  });

  it('calculates exact clipped circular rug area using integration when clipped by room edges', () => {
    // Circle centered at (0.5, 0.5) with radius 1.0 in room [0..4, 0..5]
    // Partially cut off by left (x=0) and top (y=0) walls
    const clippedArea = calculateClippedCircleRugArea(0.5, 0.5, 1.0, 4.0, 5.0);
    const fullCircleArea = Math.PI * 1.0 * 1.0;
    // Clipped area must be strictly less than full circle area and positive
    expect(clippedArea).toBeGreaterThan(0);
    expect(clippedArea).toBeLessThan(fullCircleArea);
    // Since center is (0.5, 0.5) and r=1.0, clipped area is ~1.992 m²
    expect(clippedArea).toBeCloseTo(1.992, 2);
  });

  it('returns 0 clipped area when circular rug is completely outside room', () => {
    const clipped = calculateClippedCircleRugArea(-2.0, -2.0, 0.5, 4.0, 5.0);
    expect(clipped).toBe(0);
  });
});
