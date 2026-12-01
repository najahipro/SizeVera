import { describe, it, expect } from 'vitest';
import {
  MM_PER_INCH,
  MM_PER_CM,
  DEFAULT_UNCHECKED_PPI,
  STANDARD_ID_CARD_WIDTH_MM,
  getPixelsPerMm,
  calculatePpiFromMm,
  pixelsToMm,
  mmToPixels,
  mmToFractionalInches,
} from '../src/core/calibration/rulerEngine';

describe('Online Ruler Mathematical Engine & Calibrations', () => {
  it('converts units using exact international definitions', () => {
    expect(MM_PER_INCH).toBe(25.4);
    expect(MM_PER_CM).toBe(10.0);
  });

  it('calculates CSS pixels per mm based on PPI accurately', () => {
    const pxPerMmAt96 = getPixelsPerMm(96);
    expect(pxPerMmAt96).toBeCloseTo(96 / 25.4, 5);

    const pxPerMmAt120 = getPixelsPerMm(120);
    expect(pxPerMmAt120).toBeCloseTo(120 / 25.4, 5);
  });

  it('calculates PPI from physical mm calibration reference correctly', () => {
    // A standard ID card is 85.60 mm. If it measures 323.53 pixels on screen:
    const pixels = (85.60 / 25.4) * 96;
    const computedPpi = calculatePpiFromMm(pixels, STANDARD_ID_CARD_WIDTH_MM);
    expect(computedPpi).toBeCloseTo(96.0, 1);
  });

  it('converts pixels to mm and back without drift', () => {
    const testMm = 142.5;
    const ppi = 112.5;
    const px = mmToPixels(testMm, ppi);
    const roundTripMm = pixelsToMm(px, ppi);
    expect(roundTripMm).toBeCloseTo(testMm, 4);
  });

  it('computes 1/16-inch fractional subdivisions accurately', () => {
    // Exactly 1 inch
    const oneInch = mmToFractionalInches(25.4);
    expect(oneInch.wholeInches).toBe(1);
    expect(oneInch.numerator).toBe(0);
    expect(oneInch.formattedString).toBe('1"');

    // 85.60 mm (Standard ID Card) -> ~3.37 inches -> 3 6/16"
    const cardFraction = mmToFractionalInches(85.60);
    expect(cardFraction.wholeInches).toBe(3);
    expect(cardFraction.numerator).toBe(6);
    expect(cardFraction.formattedString).toBe('3 6/16"');

    // Exactly 0.5 inches -> 8/16"
    const halfInch = mmToFractionalInches(12.7);
    expect(halfInch.wholeInches).toBe(0);
    expect(halfInch.numerator).toBe(8);
    expect(halfInch.formattedString).toBe('8/16"');
  });

  it('gracefully handles boundary and invalid inputs', () => {
    expect(getPixelsPerMm(-10)).toBeCloseTo(DEFAULT_UNCHECKED_PPI / 25.4, 4);
    expect(getPixelsPerMm(NaN)).toBeCloseTo(DEFAULT_UNCHECKED_PPI / 25.4, 4);
    expect(calculatePpiFromMm(0, 50)).toBe(DEFAULT_UNCHECKED_PPI);
    expect(calculatePpiFromMm(100, -50)).toBe(DEFAULT_UNCHECKED_PPI);
  });
});
