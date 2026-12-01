import { describe, it, expect } from 'vitest';
import {
  calculateRectangleRoom,
  calculateLShapedRoom,
  calculateCombinedRoom,
  calculateMaterialEstimate,
  convertArea,
  convertLength
} from '../src/core/geometry/roomAreaGeometry';

describe('Room Area & Multi-Section Geometry Engine', () => {
  it('calculates standard rectangular room area and perimeter correctly', () => {
    const res = calculateRectangleRoom(4, 5, 'm');
    expect(res.areaM2).toBe(20.00);
    expect(res.perimeterM).toBe(18.00); // 2 * (4 + 5) = 18 m
  });

  it('calculates L-shaped room with corner cutout accurately', () => {
    // Outer: 6 × 5 m = 30 m²
    // Cutout: 2 × 2 m = 4 m²
    // Net: 26 m²
    // Perimeter: 2 * (6 + 5) = 22 m (interior corner cutout leaves outer perimeter invariant)
    const res = calculateLShapedRoom(6, 5, 2, 2, 'top-right', 'm');
    expect(res.isValid).toBe(true);
    expect(res.grossAreaM2).toBe(30.00);
    expect(res.cutoutAreaM2).toBe(4.00);
    expect(res.netAreaM2).toBe(26.00);
    expect(res.perimeterM).toBe(22.00);
  });

  it('strictly rejects invalid cutouts where cutout dimension >= outer dimension without fake clamping', () => {
    // Cutout width 6 m >= outer width 6 m
    const res = calculateLShapedRoom(6, 5, 6, 2, 'top-right', 'm');
    expect(res.isValid).toBe(false);
    expect(res.netAreaM2).toBe(0);
    expect(res.validationError).toContain('must be strictly smaller');
  });

  it('computes multi-section combined areas (+ additions and - deductions)', () => {
    const sections = [
      { id: '1', name: 'Main', type: 'add' as const, shape: 'rectangle' as const, dim1: 5, dim2: 4, unit: 'm' as const }, // 20 m²
      { id: '2', name: 'Alcove', type: 'add' as const, shape: 'rectangle' as const, dim1: 2, dim2: 1.5, unit: 'm' as const }, // 3 m²
      { id: '3', name: 'Pillar', type: 'subtract' as const, shape: 'rectangle' as const, dim1: 1, dim2: 0.5, unit: 'm' as const } // 0.5 m²
    ];
    const res = calculateCombinedRoom(sections);
    expect(res.isValid).toBe(true);
    expect(res.grossAddedAreaM2).toBe(23.00);
    expect(res.totalDeductionsM2).toBe(0.50);
    expect(res.netAreaM2).toBe(22.50);
  });

  it('strictly rejects combined rooms when deductions exceed or equal additions', () => {
    const sections = [
      { id: '1', name: 'Main', type: 'add' as const, shape: 'rectangle' as const, dim1: 4, dim2: 4, unit: 'm' as const }, // 16 m²
      { id: '2', name: 'Huge Deduction', type: 'subtract' as const, shape: 'rectangle' as const, dim1: 5, dim2: 5, unit: 'm' as const } // 25 m²
    ];
    const res = calculateCombinedRoom(sections);
    expect(res.isValid).toBe(false);
    expect(res.validationError).toContain('exceed or equal added room area');
  });

  it('calculates materials and packaging needed with 10% wastage', () => {
    // 20 m² net area, 10% waste -> 22 m²
    // 1.8 m² per pack -> ceil(22 / 1.8) = ceil(12.22) = 13 packs
    const mat = calculateMaterialEstimate(20, 10, 1.8, 30);
    expect(mat.totalAreaWithWasteM2).toBe(22.00);
    expect(mat.packsNeeded).toBe(13);
    expect(mat.totalCost).toBe(13 * 30);
  });

  it('regression test: 6×4 m room with 10% waste and 2 m² pack coverage requires 14 packs', () => {
    const room = calculateRectangleRoom(6, 4, 'm');
    expect(room.areaM2).toBe(24.00);
    const mat = calculateMaterialEstimate(room.areaM2, 10, 2.0);
    // 24.00 * 1.10 = 26.40 m²
    expect(mat.totalAreaWithWasteM2).toBeCloseTo(26.40, 2);
    // ceil(26.40 / 2.0) = 14 packs
    expect(mat.packsNeeded).toBe(14);
  });

  it('accurately converts area units between metric and imperial', () => {
    // 1 m² = 10.7639 ft²
    const sqFt = convertArea(1.0, 'sq_ft');
    expect(sqFt).toBeCloseTo(10.7639, 3);

    // 1 m² = 1.19599 yd²
    const sqYd = convertArea(1.0, 'sq_yd');
    expect(sqYd).toBeCloseTo(1.196, 3);
  });
});
