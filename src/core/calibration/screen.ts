/**
 * Screen calibration utilities based on standard physical reference objects.
 * Standard ID-1 Credit Card dimensions: 85.60 mm x 53.98 mm (3.370 in x 2.125 in)
 * US Quarter diameter: 24.26 mm (0.955 in)
 * Euro 1 coin diameter: 23.25 mm (0.915 in)
 */

export interface ReferenceObject {
  id: string;
  name: string;
  widthMm: number;
  heightMm?: number;
  type: 'card' | 'coin';
}

export const REFERENCE_OBJECTS: ReferenceObject[] = [
  {
    id: 'credit-card',
    name: 'Standard Credit / Debit Card',
    widthMm: 85.60,
    heightMm: 53.98,
    type: 'card',
  },
  {
    id: 'us-quarter',
    name: 'US Quarter Dollar ($0.25)',
    widthMm: 24.26,
    type: 'coin',
  },
  {
    id: 'euro-one',
    name: '1 Euro Coin (€1)',
    widthMm: 23.25,
    type: 'coin',
  },
];

export const DEFAULT_PIXELS_PER_MM = 3.779527559; // Standard 96 DPI default (96 / 25.4)

export function calculatePpiFromReference(pixelLength: number, physicalMm: number): number {
  if (physicalMm <= 0) return 96;
  const mmPerInch = 25.4;
  const inches = physicalMm / mmPerInch;
  return pixelLength / inches;
}

export function mmToPixels(mm: number, ppi: number = 96): number {
  const inches = mm / 25.4;
  return inches * ppi;
}

export function inchesToPixels(inches: number, ppi: number = 96): number {
  return inches * ppi;
}

export function pixelsToMm(pixels: number, ppi: number = 96): number {
  const inches = pixels / ppi;
  return inches * 25.4;
}

export function pixelsToInches(pixels: number, ppi: number = 96): number {
  return pixels / ppi;
}
