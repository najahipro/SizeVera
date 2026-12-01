import { describe, it, expect } from 'vitest';
import {
  analyzeFloorPlan,
  getFurnitureRect,
  doRectanglesOverlap,
  calculateRectanglesUnionArea,
  clipRectToRoom,
  type PlacedFurniture
} from '../src/core/geometry/floorPlanGeometry';

describe('Furniture Size & Floor Plan Geometry Engine', () => {
  const room = { width: 4.0, length: 5.0 }; // 20 m²

  const defaultItems: PlacedFurniture[] = [
    { id: 'item-1', name: '3-Seater Sofa', category: 'living', x: 0.9, y: 0.5, width: 2.2, length: 0.9, rotation: 0 },
    { id: 'item-2', name: 'Coffee Table', category: 'living', x: 1.45, y: 1.7, width: 1.1, length: 0.6, rotation: 0 },
    { id: 'item-3', name: 'TV Console', category: 'living', x: 1.1, y: 4.2, width: 1.8, length: 0.45, rotation: 0 },
    { id: 'item-4', name: 'Armchair', category: 'living', x: 0.3, y: 1.6, width: 0.85, length: 0.85, rotation: 90 }
  ];

  it('calculates room area and non-overlapping furniture footprints', () => {
    const analysis = analyzeFloorPlan(room, defaultItems);
    expect(analysis.roomAreaM2).toBe(20.00);

    // Sum of areas:
    // Sofa: 2.2 * 0.9 = 1.98 m²
    // Coffee Table: 1.1 * 0.6 = 0.66 m²
    // TV Console: 1.8 * 0.45 = 0.81 m²
    // Armchair: 0.85 * 0.85 = 0.7225 m²
    // Total occupied = 1.98 + 0.66 + 0.81 + 0.7225 = 4.1725 m²
    // Wait, let's check armchair position: x=0.3, y=1.6, w=0.85, l=0.85 -> x2=1.15, y2=2.45
    // Coffee table: x=1.45, y=1.7 -> x1=1.45 > 1.15 -> no overlap!
    // Total occupied = 4.1725 m²
    expect(analysis.occupiedAreaM2).toBeCloseTo(4.1725, 3);
    expect(analysis.uncoveredAreaM2).toBeCloseTo(20 - 4.1725, 3);
    expect(analysis.occupancyPercent).toBeCloseTo((4.1725 / 20) * 100, 2);
    expect(analysis.hasCollisions).toBe(false);
    expect(analysis.hasOutOfBounds).toBe(false);
  });

  it('correctly handles 90° rotation bounding box exchange', () => {
    const item: PlacedFurniture = {
      id: 'desk-1',
      name: 'Work Desk',
      category: 'office',
      x: 1.0,
      y: 1.0,
      width: 1.4,
      length: 0.7,
      rotation: 90
    };
    const rect = getFurnitureRect(item);
    // When rotated 90°, width along X becomes length (0.7) and length along Y becomes width (1.4)
    expect(rect.x2 - rect.x1).toBeCloseTo(0.7, 4);
    expect(rect.y2 - rect.y1).toBeCloseTo(1.4, 4);
  });

  it('detects strict rectangle collision when furniture items overlap', () => {
    const r1 = { x1: 1.0, y1: 1.0, x2: 2.5, y2: 2.0 };
    const r2 = { x1: 2.0, y1: 1.5, x2: 3.0, y2: 2.5 }; // Overlaps in [2.0..2.5, 1.5..2.0]
    expect(doRectanglesOverlap(r1, r2)).toBe(true);

    const r3Touching = { x1: 2.5, y1: 1.0, x2: 3.5, y2: 2.0 }; // Touching edge
    expect(doRectanglesOverlap(r1, r3Touching)).toBe(false);
  });

  it('computes exact union area without double-counting overlapping items', () => {
    // Two 2x2 m squares overlapping by 1x2 m
    const r1 = { x1: 0, y1: 0, x2: 2, y2: 2 }; // Area 4
    const r2 = { x1: 1, y1: 0, x2: 3, y2: 2 }; // Area 4
    // Union should be width 3, height 2 -> Area 6 (not 8!)
    const union = calculateRectanglesUnionArea([r1, r2]);
    expect(union).toBeCloseTo(6.0, 4);
  });

  it('clips out-of-bounds furniture to room boundary', () => {
    const rect = { x1: 3.5, y1: 4.0, x2: 4.5, y2: 5.5 }; // Partially outside 4x5 room
    const clipped = clipRectToRoom(rect, room);
    expect(clipped).not.toBeNull();
    expect(clipped?.x2).toBe(4.0);
    expect(clipped?.y2).toBe(5.0);
  });

  it('calculates occupied area and detects out-of-bounds TV console when room is resized to 400x300 cm', () => {
    const resizedRoom = { width: 4.0, length: 3.0 };
    const analysis = analyzeFloorPlan(resizedRoom, defaultItems);
    expect(analysis.roomAreaM2).toBe(12.00);
    expect(analysis.hasOutOfBounds).toBe(true);
    // TV console (y=4.2 to 4.65) is completely outside room length 3.0
    const tvAnalysis = analysis.itemsAnalysis.get('item-3');
    expect(tvAnalysis?.isOutOfBounds).toBe(true);
    // Occupied area inside room is sofa (1.98) + coffee table (0.66) + armchair (0.7225) = 3.3625 m²
    expect(analysis.occupiedAreaM2).toBeCloseTo(3.3625, 3);
    expect(analysis.occupancyPercent).toBeCloseTo((3.3625 / 12.0) * 100, 2);
  });
});
