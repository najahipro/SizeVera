/**
 * SizeVera Room Area & Multi-Section Geometry Engine
 *
 * Supports:
 * - Single Rectangle & Square rooms
 * - L-Shaped rooms with corner cutout (strictly validated, no fake clamping)
 * - Multi-section combined rooms (+ additions, - deductions)
 * - Exact perimeter calculation
 * - Unit conversions (metric and imperial)
 * - Materials & flooring estimator with wastage and pack calculation
 */

export type RoomUnit = 'm' | 'cm' | 'mm' | 'ft' | 'in' | 'yd';
export type AreaUnit = 'sq_m' | 'sq_ft' | 'sq_yd' | 'sq_cm';

// 1 unit in meters
export const TO_METERS: Record<RoomUnit, number> = {
  m: 1,
  cm: 0.01,
  mm: 0.001,
  ft: 0.3048,
  in: 0.0254,
  yd: 0.9144
};

// 1 m² in target area units
export const FROM_SQ_METERS: Record<AreaUnit, number> = {
  sq_m: 1,
  sq_ft: 10.763910416709722,
  sq_yd: 1.1959900463010802,
  sq_cm: 10000
};

export function convertLength(val: number, from: RoomUnit, to: RoomUnit): number {
  const meters = val * TO_METERS[from];
  return meters / TO_METERS[to];
}

export function convertArea(valM2: number, to: AreaUnit): number {
  return valM2 * FROM_SQ_METERS[to];
}

export interface RectangleRoomResult {
  widthM: number;
  lengthM: number;
  areaM2: number;
  perimeterM: number;
}

export function calculateRectangleRoom(
  width: number,
  length: number,
  unit: RoomUnit = 'm'
): RectangleRoomResult {
  if (width <= 0 || length <= 0 || !Number.isFinite(width) || !Number.isFinite(length)) {
    throw new Error('Room dimensions must be positive finite numbers.');
  }
  const widthM = width * TO_METERS[unit];
  const lengthM = length * TO_METERS[unit];
  const areaM2 = widthM * lengthM;
  const perimeterM = 2 * (widthM + lengthM);

  return { widthM, lengthM, areaM2, perimeterM };
}

export type CornerPosition = 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';

export interface LShapedRoomResult {
  outerWidthM: number;
  outerLengthM: number;
  cutoutWidthM: number;
  cutoutLengthM: number;
  corner: CornerPosition;
  grossAreaM2: number;
  cutoutAreaM2: number;
  netAreaM2: number;
  perimeterM: number;
  isValid: boolean;
  validationError?: string;
}

export function calculateLShapedRoom(
  outerWidth: number,
  outerLength: number,
  cutoutWidth: number,
  cutoutLength: number,
  corner: CornerPosition = 'top-right',
  unit: RoomUnit = 'm'
): LShapedRoomResult {
  if (outerWidth <= 0 || outerLength <= 0 || !Number.isFinite(outerWidth) || !Number.isFinite(outerLength)) {
    throw new Error('Outer room dimensions must be positive finite numbers.');
  }
  if (cutoutWidth < 0 || cutoutLength < 0 || !Number.isFinite(cutoutWidth) || !Number.isFinite(cutoutLength)) {
    throw new Error('Cutout dimensions cannot be negative.');
  }

  const outerWidthM = outerWidth * TO_METERS[unit];
  const outerLengthM = outerLength * TO_METERS[unit];
  const cutoutWidthM = cutoutWidth * TO_METERS[unit];
  const cutoutLengthM = cutoutLength * TO_METERS[unit];

  const grossAreaM2 = outerWidthM * outerLengthM;
  const cutoutAreaM2 = cutoutWidthM * cutoutLengthM;

  // Strict validation: cutout must be strictly smaller than outer dimensions
  if (cutoutWidthM >= outerWidthM || cutoutLengthM >= outerLengthM) {
    return {
      outerWidthM,
      outerLengthM,
      cutoutWidthM,
      cutoutLengthM,
      corner,
      grossAreaM2,
      cutoutAreaM2,
      netAreaM2: 0,
      perimeterM: 0,
      isValid: false,
      validationError: `Cutout dimensions (${cutoutWidth}×${cutoutLength} ${unit}) must be strictly smaller than outer room dimensions (${outerWidth}×${outerLength} ${unit}).`
    };
  }

  const netAreaM2 = grossAreaM2 - cutoutAreaM2;
  // For an interior corner cutout, perimeter is equal to 2 * (outerWidth + outerLength)
  const perimeterM = 2 * (outerWidthM + outerLengthM);

  return {
    outerWidthM,
    outerLengthM,
    cutoutWidthM,
    cutoutLengthM,
    corner,
    grossAreaM2,
    cutoutAreaM2,
    netAreaM2,
    perimeterM,
    isValid: true
  };
}

export type SectionType = 'add' | 'subtract';
export type SectionShape = 'rectangle' | 'triangle' | 'circle';

export interface RoomSection {
  id: string;
  name: string;
  type: SectionType;
  shape: SectionShape;
  dim1: number; // width or base or diameter/radius
  dim2?: number; // length or height (for rect/triangle)
  unit: RoomUnit;
}

export interface SectionAnalysis {
  id: string;
  name: string;
  type: SectionType;
  shape: SectionShape;
  areaM2: number;
}

export interface CombinedRoomResult {
  sections: SectionAnalysis[];
  grossAddedAreaM2: number;
  totalDeductionsM2: number;
  netAreaM2: number;
  isValid: boolean;
  validationError?: string;
}

export function calculateCombinedRoom(sections: RoomSection[]): CombinedRoomResult {
  let grossAddedAreaM2 = 0;
  let totalDeductionsM2 = 0;
  const analyzed: SectionAnalysis[] = [];

  for (const s of sections) {
    let rawAreaM2 = 0;
    const d1M = (s.dim1 || 0) * TO_METERS[s.unit];
    const d2M = (s.dim2 || 0) * TO_METERS[s.unit];

    if (s.shape === 'rectangle') {
      rawAreaM2 = Math.max(0, d1M * d2M);
    } else if (s.shape === 'triangle') {
      rawAreaM2 = Math.max(0, 0.5 * d1M * d2M);
    } else if (s.shape === 'circle') {
      const radiusM = d1M / 2; // dim1 is diameter
      rawAreaM2 = Math.max(0, Math.PI * radiusM * radiusM);
    }

    if (s.type === 'add') {
      grossAddedAreaM2 += rawAreaM2;
    } else {
      totalDeductionsM2 += rawAreaM2;
    }

    analyzed.push({
      id: s.id,
      name: s.name,
      type: s.type,
      shape: s.shape,
      areaM2: rawAreaM2
    });
  }

  if (totalDeductionsM2 >= grossAddedAreaM2 && grossAddedAreaM2 > 0) {
    return {
      sections: analyzed,
      grossAddedAreaM2,
      totalDeductionsM2,
      netAreaM2: 0,
      isValid: false,
      validationError: `Total deductions (${totalDeductionsM2.toFixed(2)} m²) exceed or equal added room area (${grossAddedAreaM2.toFixed(2)} m²).`
    };
  }

  const netAreaM2 = Math.max(0, grossAddedAreaM2 - totalDeductionsM2);

  return {
    sections: analyzed,
    grossAddedAreaM2,
    totalDeductionsM2,
    netAreaM2,
    isValid: true
  };
}

export interface MaterialEstimate {
  netAreaM2: number;
  wastagePercent: number;
  totalAreaWithWasteM2: number;
  packCoverageM2: number;
  packsNeeded: number;
  pricePerPack: number;
  totalCost: number;
}

export function calculateMaterialEstimate(
  netAreaM2: number,
  wastagePercent: number = 10,
  packCoverageM2: number = 1.8,
  pricePerPack: number = 0
): MaterialEstimate {
  const safeArea = Math.max(0, netAreaM2);
  const totalAreaWithWasteM2 = safeArea * (1 + Math.max(0, wastagePercent) / 100);
  const safeCoverage = Math.max(0.01, packCoverageM2);
  const packsNeeded = Math.ceil(totalAreaWithWasteM2 / safeCoverage);
  const totalCost = packsNeeded * Math.max(0, pricePerPack);

  return {
    netAreaM2: safeArea,
    wastagePercent,
    totalAreaWithWasteM2,
    packCoverageM2: safeCoverage,
    packsNeeded,
    pricePerPack,
    totalCost
  };
}
