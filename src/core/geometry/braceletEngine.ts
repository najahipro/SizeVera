/**
 * SizeVera Bracelet Size Calculation Engine
 *
 * Standards & References:
 * - Gemological Institute of America (GIA) Jewelry Sizing Guidelines
 * - Jewelers of America bracelet sizing reference
 * - Standard conversion: 1 inch = 2.54 cm = 25.4 mm
 */

export type BraceletUnit = 'mm' | 'cm' | 'in';
export type BraceletType = 'chain' | 'beaded' | 'charm';
export type BraceletFitPreference = 'snug' | 'regular' | 'loose' | 'custom';

export interface BraceletCalculationResult {
  wristCm: number;
  allowanceCm: number;
  totalLengthCm: number;
  totalLengthInches: number;
  totalLengthMm: number;
  minRangeCm: number;
  maxRangeCm: number;
  radiusRatio: number; // For proportional SVG circumference diagram
}

export const BRACELET_TYPE_NOTES: Record<BraceletType, string> = {
  chain: 'Flexible chain sizing uses adjustable comfort allowances; rigid bangles require hand-knuckle width instead.',
  beaded: 'Beaded bracelets take up more interior volume; consider adding +0.5 cm to +1.0 cm for larger beads (8–10 mm+).',
  charm: 'Charm bracelets need extra room as charms are added; +2.5 cm to +3.0 cm is commonly used when planning multiple charms.'
};

export const DEFAULT_ALLOWANCE_CM: Record<Exclude<BraceletFitPreference, 'custom'>, number> = {
  snug: 1.0,
  regular: 2.0,
  loose: 3.0
};

export function convertLengthToCm(value: number, unit: BraceletUnit): number {
  if (unit === 'mm') return value / 10;
  if (unit === 'in') return value * 2.54;
  return value;
}

export function convertCmToUnit(cm: number, unit: BraceletUnit): number {
  if (unit === 'mm') return cm * 10;
  if (unit === 'in') return cm / 2.54;
  return cm;
}

export function calculateBraceletSize(
  wristLength: number,
  allowance: number,
  unit: BraceletUnit = 'cm'
): BraceletCalculationResult {
  if (wristLength <= 0 || !Number.isFinite(wristLength)) {
    throw new Error('Wrist circumference must be a positive finite number.');
  }
  if (allowance < 0 || !Number.isFinite(allowance)) {
    throw new Error('Comfort allowance cannot be negative.');
  }

  const wristCm = convertLengthToCm(wristLength, unit);
  const allowanceCm = convertLengthToCm(allowance, unit);
  const totalLengthCm = wristCm + allowanceCm;
  const totalLengthInches = totalLengthCm / 2.54;
  const totalLengthMm = totalLengthCm * 10;

  // Recommended illustrative range
  const minRangeCm = allowanceCm === 0 ? wristCm : Math.max(wristCm + 0.5, totalLengthCm - 0.7);
  const maxRangeCm = totalLengthCm + 0.5;

  // Proportional ratio for concentric or scaled circle rendering
  const radiusRatio = totalLengthCm > 0 ? wristCm / totalLengthCm : 1;

  return {
    wristCm,
    allowanceCm,
    totalLengthCm,
    totalLengthInches,
    totalLengthMm,
    minRangeCm,
    maxRangeCm,
    radiusRatio
  };
}
