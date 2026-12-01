/**
 * SizeVera Necklace Length Geometry & Layering Engine
 *
 * Standards & References:
 * - Gemological Institute of America (GIA) Standard Necklace Lengths
 * - Jewelers of America Trade Sizing Guide
 * - Exact conversion: 1 inch = 2.54 cm
 */

export type NecklaceUnit = 'in' | 'cm';

export interface NecklaceItem {
  id: number;
  name: string;
  lengthIn: number;
  colorId: string;
  visible: boolean;
  pendantIn: number;
}

export interface NecklaceLayerResult {
  item: NecklaceItem;
  lengthIn: number;
  lengthCm: number;
  tradeCategory: string;
  adjacentDiffIn: number | null; // difference from previous shorter necklace
  adjacentDiffCm: number | null;
}

export interface CurveCoordinates {
  leftX: number;
  rightX: number;
  startY: number;
  dropY: number;
  pathD: string;
  pendantEndY: number;
}

export const NECKLACE_PRESETS_IN = [14, 16, 18, 20, 22, 24, 30, 36];

export const NECKLACE_COLOR_PALETTE = [
  { id: 'blue', name: 'Blue', hex: '#2563EB' },
  { id: 'teal', name: 'Teal', hex: '#14B8A6' },
  { id: 'amber', name: 'Amber', hex: '#D97706' },
  { id: 'indigo', name: 'Indigo', hex: '#4F46E5' }
];

export function necklaceLengthToInches(value: number, unit: NecklaceUnit): number {
  return unit === 'cm' ? value / 2.54 : value;
}

export function necklaceLengthFromInches(valueInches: number, unit: NecklaceUnit): number {
  return unit === 'cm' ? valueInches * 2.54 : valueInches;
}

/**
 * Returns trade category from necklace length in inches
 */
export function getNecklaceTradeCategory(lengthIn: number): string {
  if (lengthIn <= 14) return 'Collar';
  if (lengthIn <= 16) return 'Choker';
  if (lengthIn <= 19) return 'Princess';
  if (lengthIn <= 24) return 'Matinee';
  if (lengthIn <= 36) return 'Opera';
  return 'Rope';
}

/**
 * Computes adjacent layering differences for a set of necklaces.
 */
export function computeNecklaceLayering(necklaces: NecklaceItem[]): NecklaceLayerResult[] {
  const sorted = [...necklaces].sort((a, b) => a.lengthIn - b.lengthIn);

  return sorted.map((item, idx) => {
    const lengthCm = item.lengthIn * 2.54;
    let adjacentDiffIn: number | null = null;
    let adjacentDiffCm: number | null = null;

    if (idx > 0) {
      adjacentDiffIn = item.lengthIn - sorted[idx - 1].lengthIn;
      adjacentDiffCm = adjacentDiffIn * 2.54;
    }

    return {
      item,
      lengthIn: item.lengthIn,
      lengthCm,
      tradeCategory: getNecklaceTradeCategory(item.lengthIn),
      adjacentDiffIn,
      adjacentDiffCm
    };
  });
}

/**
 * Generates smooth SVG catenary-like bezier path coordinates mapped onto reference torso.
 * Reference torso center is at x = 410, neck baseline y = 98 to 116.
 */
export function generateNecklaceCurveCoordinates(
  lengthIn: number,
  pendantIn: number = 0,
  centerX: number = 410
): CurveCoordinates {
  const clampedLen = Math.min(40, Math.max(12, lengthIn));
  const t = (clampedLen - 12) / (40 - 12); // normalized 0..1

  const spreadX = 46 + t * 28;
  const startY = 98 + t * 18;
  const dropY = 128 + t * 265;
  const leftX = centerX - spreadX;
  const rightX = centerX + spreadX;

  // Cubic bezier curve path
  const pathD = `M ${leftX} ${startY} C ${leftX - 8} ${startY + (dropY - startY) * 0.55}, ${centerX - spreadX * 0.45} ${dropY}, ${centerX} ${dropY} C ${centerX + spreadX * 0.45} ${dropY}, ${rightX + 8} ${startY + (dropY - startY) * 0.55}, ${rightX} ${startY}`;

  const pendantEndY = dropY + (pendantIn > 0 ? pendantIn * 10 : 0);

  return {
    leftX,
    rightX,
    startY,
    dropY,
    pathD,
    pendantEndY
  };
}
