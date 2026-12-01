import { describe, it, expect } from 'vitest';
import {
  getNecklaceTradeCategory,
  computeNecklaceLayering,
  generateNecklaceCurveCoordinates,
  necklaceLengthFromInches,
  necklaceLengthToInches,
  NECKLACE_PRESETS_IN,
  NECKLACE_COLOR_PALETTE,
  type NecklaceItem
} from '../src/core/geometry/necklaceEngine';

describe('Necklace Length Visualizer Engine', () => {
  it('converts standard lengths accurately: 16 in = 40.64 cm, 18 in = 45.72 cm, 20 in = 50.80 cm', () => {
    expect(16 * 2.54).toBeCloseTo(40.64, 2);
    expect(18 * 2.54).toBeCloseTo(45.72, 2);
    expect(20 * 2.54).toBeCloseTo(50.80, 2);
  });

  it('assigns correct standard jewelry trade categories', () => {
    expect(getNecklaceTradeCategory(13)).toBe('Collar');
    expect(getNecklaceTradeCategory(14)).toBe('Collar');
    expect(getNecklaceTradeCategory(16)).toBe('Choker');
    expect(getNecklaceTradeCategory(18)).toBe('Princess');
    expect(getNecklaceTradeCategory(22)).toBe('Matinee');
    expect(getNecklaceTradeCategory(30)).toBe('Opera');
    expect(getNecklaceTradeCategory(36)).toBe('Opera');
    expect(getNecklaceTradeCategory(40)).toBe('Rope');
  });

  it('computes layering differences between adjacent chains', () => {
    const chains: NecklaceItem[] = [
      { id: 1, name: 'Necklace 1', lengthIn: 16, pendantIn: 0, colorId: 'blue', visible: true },
      { id: 2, name: 'Necklace 2', lengthIn: 18, pendantIn: 0, colorId: 'teal', visible: true },
      { id: 3, name: 'Necklace 3', lengthIn: 22, pendantIn: 0, colorId: 'amber', visible: true }
    ];

    const layers = computeNecklaceLayering(chains);
    expect(layers.length).toBe(3);

    // Difference between 16 and 18 is 2 inches (5.08 cm)
    expect(layers[1].adjacentDiffIn).toBeCloseTo(2.0, 2);
    expect(layers[1].adjacentDiffCm).toBeCloseTo(5.08, 2);

    // Difference between 18 and 22 is 4 inches (10.16 cm)
    expect(layers[2].adjacentDiffIn).toBeCloseTo(4.0, 2);
    expect(layers[2].adjacentDiffCm).toBeCloseTo(10.16, 2);
  });

  it('generates valid SVG bezier curve coordinates', () => {
    const coords = generateNecklaceCurveCoordinates(18, 0, 410);
    expect(coords.pathD).toContain('M');
    expect(coords.pathD).toContain('C');
    expect(coords.dropY).toBeGreaterThan(120); // Drapes below collarbone
    expect(coords.leftX).toBeLessThan(410);
    expect(coords.rightX).toBeGreaterThan(410);
    expect(coords.pendantEndY).toBe(coords.dropY); // 0 pendant drop
  });

  it('positions pendant below chain apex when pendantIn > 0', () => {
    const coordsWithoutPendant = generateNecklaceCurveCoordinates(18, 0, 410);
    const coordsWithPendant = generateNecklaceCurveCoordinates(18, 1.5, 410);

    expect(coordsWithPendant.pendantEndY).toBeGreaterThan(coordsWithoutPendant.pendantEndY);
  });

  it('has 4 distinct color palette options', () => {
    expect(NECKLACE_COLOR_PALETTE.length).toBe(4);
    const uniqueColors = new Set(NECKLACE_COLOR_PALETTE.map(c => c.hex));
    expect(uniqueColors.size).toBe(4);
  });

  it('keeps canonical inch values synchronized with exact centimeter equivalents', () => {
    expect(necklaceLengthFromInches(29, 'cm')).toBeCloseTo(73.66, 10);
    expect(necklaceLengthFromInches(25, 'cm')).toBeCloseTo(63.5, 10);
    expect(necklaceLengthFromInches(17.5, 'cm')).toBeCloseTo(44.45, 10);
    expect(necklaceLengthToInches(73.66, 'cm')).toBeCloseTo(29, 10);
    expect(necklaceLengthToInches(63.5, 'cm')).toBeCloseTo(25, 10);
    expect(necklaceLengthToInches(44.45, 'cm')).toBeCloseTo(17.5, 10);
  });

  it('recomputes adjacent necklace gaps from the current lengths', () => {
    const layers = computeNecklaceLayering([
      { id: 1, name: 'Necklace 1', lengthIn: 29, colorId: 'blue', visible: true, pendantIn: 0 },
      { id: 2, name: 'Necklace 2', lengthIn: 25, colorId: 'teal', visible: true, pendantIn: 0 },
      { id: 3, name: 'Necklace 3', lengthIn: 17.5, colorId: 'amber', visible: true, pendantIn: 0 }
    ]);

    expect(layers[0].lengthCm).toBeCloseTo(44.45, 10);
    expect(layers[1].adjacentDiffCm).toBeCloseTo(19.05, 10);
    expect(layers[2].adjacentDiffCm).toBeCloseTo(10.16, 10);
    expect(layers[2].lengthCm).toBeCloseTo(73.66, 10);
  });
});
