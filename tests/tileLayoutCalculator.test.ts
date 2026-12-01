import { describe, it, expect } from 'vitest';
import {
  calculateTileLayout,
  solveAxisTiles
} from '../src/core/geometry/tileGeometry';

describe('Tile Layout & Grid Surface Geometry Engine', () => {
  const defaultInputs = {
    surfaceWidthMm: 4000,   // 4 m
    surfaceLengthMm: 5000,  // 5 m
    tileWidthMm: 600,       // 60 cm
    tileLengthMm: 600,      // 60 cm
    groutWidthMm: 3,        // 3 mm
    perimeterGapMm: 10,     // 10 mm
    alignment: 'edge' as const,
    rotated90: false,
    wastagePercent: 10,
    tilesPerBox: 4,
    pricePerBox: 45
  };

  it('calculates usable dimensions after perimeter gap subtraction', () => {
    const res = calculateTileLayout(defaultInputs);
    expect(res.isValid).toBe(true);
    // Usable width: 4000 - 2*10 = 3980 mm
    // Usable length: 5000 - 2*10 = 4980 mm
    expect(res.usableWidthMm).toBe(3980);
    expect(res.usableLengthMm).toBe(4980);
    expect(res.surfaceAreaM2).toBe(20.00);
  });

  it('solves 1D tile counts along single axis (3980 mm width with 600 mm tiles + 3 mm grout)', () => {
    // 3980 mm usable:
    // Tile 0: [0, 600] full
    // Tile 1: [603, 1203] full
    // Tile 2: [1206, 1806] full
    // Tile 3: [1809, 2409] full
    // Tile 4: [2412, 3012] full
    // Tile 5: [3015, 3615] full
    // Tile 6: [3618, 3980] cut (size = 362 mm)
    // Total: 7 positions (6 full, 1 cut)
    const axis = solveAxisTiles(3980, 600, 3, 'edge');
    expect(axis.count).toBe(7);
    expect(axis.fullCount).toBe(6);
    expect(axis.cutCount).toBe(1);
    expect(axis.positions[6].isCut).toBe(true);
    expect(axis.positions[6].sizeMm).toBe(362);
  });

  it('calculates full vs cut tile grid for 4x5 m surface with 60x60 cm tiles', () => {
    // X axis (3980 mm): 7 positions (6 full, 1 cut)
    // Y axis (4980 mm): (4980 + 3) / 603 ≈ 8.26 -> 9 positions (8 full, 1 cut)
    // Total positions: 7 * 9 = 63
    // Full tiles: 6 * 8 = 48
    // Cut tiles: 63 - 48 = 15
    const res = calculateTileLayout(defaultInputs);
    expect(res.columnsCount).toBe(7);
    expect(res.rowsCount).toBe(9);
    expect(res.totalPositions).toBe(63);
    expect(res.fullTilesCount).toBe(48);
    expect(res.cutTilesCount).toBe(15);
  });

  it('computes Area-based vs Conservative Layout estimates and boxes needed', () => {
    const res = calculateTileLayout(defaultInputs);
    // Method A: Area estimate
    // Single tile area = 0.6 * 0.6 = 0.36 m²
    // Pure count = 20 / 0.36 = 55.55 tiles
    // + 10% waste = 55.55 * 1.1 = 61.11 -> ceil = 62 tiles
    // Boxes (4/box) = ceil(62 / 4) = 16 boxes
    expect(res.areaEstimateTiles).toBe(62);
    expect(res.boxesNeededArea).toBe(16);
    expect(res.totalCostArea).toBe(16 * 45);

    // Method B: Conservative layout estimate
    // Total grid positions = 63 tiles
    // + 10% waste = 63 * 1.1 = 69.3 -> ceil = 70 tiles
    // Boxes (4/box) = ceil(70 / 4) = 18 boxes
    expect(res.conservativeEstimateTiles).toBe(70);
    expect(res.boxesNeededConservative).toBe(18);
    expect(res.totalCostConservative).toBe(18 * 45);
  });

  it('regression test: 3×4 m room, 50×50 cm tiles, 0 grout/gap, 10% waste, 4/box, $50/box -> 48 full, 0 cut, 53 with waste, 14 boxes, $700', () => {
    const res = calculateTileLayout({
      surfaceWidthMm: 3000,
      surfaceLengthMm: 4000,
      tileWidthMm: 500,
      tileLengthMm: 500,
      groutWidthMm: 0,
      perimeterGapMm: 0,
      alignment: 'edge',
      rotated90: false,
      wastagePercent: 10,
      tilesPerBox: 4,
      pricePerBox: 50
    });
    expect(res.isValid).toBe(true);
    expect(res.fullTilesCount).toBe(48);
    expect(res.cutTilesCount).toBe(0);
    expect(res.totalPositions).toBe(48);
    expect(res.conservativeEstimateTiles).toBe(53);
    expect(res.boxesNeededConservative).toBe(14);
    expect(res.totalCostConservative).toBe(700);
  });
});
