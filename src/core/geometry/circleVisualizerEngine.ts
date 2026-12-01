/**
 * SizeVera Circle Size Visualizer Mathematical Engine
 *
 * Precise bidirectional circular geometry calculation, unit conversion,
 * preset standards, and physical 1:1 display scale computation.
 * Canonical dimensions are strictly stored and computed in millimeters (mm).
 */

export type CircleUnit = 'mm' | 'cm' | 'in';

export interface CircleDimensions {
  diameterMm: number;
  radiusMm: number;
  circumferenceMm: number;
  areaMm2: number;
  unit: CircleUnit;
  // Converted display values in target unit
  diameter: number;
  radius: number;
  circumference: number;
  area: number;
}

export const MM_PER_CM = 10.0;
export const MM_PER_INCH = 25.4;
export const SQ_MM_PER_SQ_CM = 100.0;
export const SQ_MM_PER_SQ_INCH = 645.16; // 25.4 * 25.4 exact

export const CIRCLE_PRESETS: Record<string, { id: string; name: string; diameterMm: number; note: string }> = {
  'quarter': { id: 'quarter', name: 'US Quarter', diameterMm: 24.26, note: '24.26 mm (US Mint specification)' },
  'eur1': { id: 'eur1', name: '€1 Coin', diameterMm: 23.25, note: '23.25 mm (European Central Bank specification)' },
  'watch42': { id: 'watch42', name: '42 mm Watch Case', diameterMm: 42.00, note: '42.00 mm (Standard watch case diameter)' },
  'cd': { id: 'cd', name: 'CD / DVD', diameterMm: 120.00, note: '120.00 mm (ISO/IEC 10149 standard diameter)' },
  'pizza10': { id: 'pizza10', name: '10" Pizza', diameterMm: 254.00, note: '10.0 inches (254.00 mm illustrative preset)' },
  'pizza12': { id: 'pizza12', name: '12" Pizza', diameterMm: 304.80, note: '12.0 inches (304.80 mm illustrative preset)' },
  'custom': { id: 'custom', name: 'Custom Circle', diameterMm: 50.00, note: 'Default 5.00 cm circle' }
};

/**
 * Converts length from millimeters to target unit.
 */
export function convertLengthFromMm(valMm: number, unit: CircleUnit): number {
  if (!Number.isFinite(valMm) || valMm <= 0) return 0;
  switch (unit) {
    case 'mm': return valMm;
    case 'cm': return valMm / MM_PER_CM;
    case 'in': return valMm / MM_PER_INCH;
  }
}

/**
 * Converts length from source unit to millimeters.
 */
export function convertLengthToMm(val: number, unit: CircleUnit): number {
  if (!Number.isFinite(val) || val <= 0) return 0;
  switch (unit) {
    case 'mm': return val;
    case 'cm': return val * MM_PER_CM;
    case 'in': return val * MM_PER_INCH;
  }
}

/**
 * Converts area from mm² to target unit squared.
 */
export function convertAreaFromMm2(areaMm2: number, unit: CircleUnit): number {
  if (!Number.isFinite(areaMm2) || areaMm2 <= 0) return 0;
  switch (unit) {
    case 'mm': return areaMm2;
    case 'cm': return areaMm2 / SQ_MM_PER_SQ_CM;
    case 'in': return areaMm2 / SQ_MM_PER_SQ_INCH;
  }
}

/**
 * Converts area from source unit squared to mm².
 */
export function convertAreaToMm2(area: number, unit: CircleUnit): number {
  if (!Number.isFinite(area) || area <= 0) return 0;
  switch (unit) {
    case 'mm': return area;
    case 'cm': return area * SQ_MM_PER_SQ_CM;
    case 'in': return area * SQ_MM_PER_SQ_INCH;
  }
}

/**
 * Computes full circle dimensions from canonical diameter in millimeters.
 */
export function getDimensionsFromDiameterMm(diameterMm: number, targetUnit: CircleUnit = 'cm'): CircleDimensions {
  const safeD = Math.max(0, Number.isFinite(diameterMm) ? diameterMm : 0);
  const radiusMm = safeD / 2;
  const circumferenceMm = Math.PI * safeD;
  const areaMm2 = Math.PI * radiusMm * radiusMm;

  return {
    diameterMm: safeD,
    radiusMm,
    circumferenceMm,
    areaMm2,
    unit: targetUnit,
    diameter: convertLengthFromMm(safeD, targetUnit),
    radius: convertLengthFromMm(radiusMm, targetUnit),
    circumference: convertLengthFromMm(circumferenceMm, targetUnit),
    area: convertAreaFromMm2(areaMm2, targetUnit)
  };
}

/**
 * Derives dimensions from entered diameter in current unit.
 */
export function computeFromDiameter(val: number, unit: CircleUnit): CircleDimensions {
  const diameterMm = convertLengthToMm(val, unit);
  return getDimensionsFromDiameterMm(diameterMm, unit);
}

/**
 * Derives dimensions from entered radius in current unit.
 */
export function computeFromRadius(val: number, unit: CircleUnit): CircleDimensions {
  const radiusMm = convertLengthToMm(val, unit);
  const diameterMm = radiusMm * 2;
  return getDimensionsFromDiameterMm(diameterMm, unit);
}

/**
 * Derives dimensions from entered circumference in current unit.
 * C = π * d  =>  d = C / π
 */
export function computeFromCircumference(val: number, unit: CircleUnit): CircleDimensions {
  const circumMm = convertLengthToMm(val, unit);
  const diameterMm = circumMm > 0 ? circumMm / Math.PI : 0;
  return getDimensionsFromDiameterMm(diameterMm, unit);
}

/**
 * Derives dimensions from entered area in current unit.
 * A = π * r²  =>  r = sqrt(A / π)  =>  d = 2 * r
 */
export function computeFromArea(val: number, unit: CircleUnit): CircleDimensions {
  const areaMm2 = convertAreaToMm2(val, unit);
  const radiusMm = areaMm2 > 0 ? Math.sqrt(areaMm2 / Math.PI) : 0;
  const diameterMm = radiusMm * 2;
  return getDimensionsFromDiameterMm(diameterMm, unit);
}

/**
 * Computes rendering parameters for SVG canvas.
 * In 'actual' mode, CSS pixel diameter = diameterMm * (ppi / 25.4).
 * In 'fit' mode, scales down proportionally to fit the available canvas.
 */
export interface CircleRenderParams {
  diameterPx: number;
  radiusPx: number;
  isOverflow: boolean;
  scaleFactor: number; // 1.0 in actual mode, <= 1.0 in fit mode
}

export function calculateCircleRender(
  diameterMm: number,
  ppi: number,
  viewMode: 'actual' | 'fit',
  canvasWidth: number = 760,
  canvasHeight: number = 420
): CircleRenderParams {
  const safePpi = ppi > 0 && Number.isFinite(ppi) ? ppi : 96.0;
  const pxPerMm = safePpi / MM_PER_INCH;

  const actualDiaPx = Math.max(1, diameterMm * pxPerMm);

  // Available room inside SVG canvas with margins for outside dimension lines
  const maxAvailableDia = Math.min(canvasWidth - 140, canvasHeight - 110);
  const isOverflow = actualDiaPx > maxAvailableDia;

  if (viewMode === 'fit') {
    if (actualDiaPx > maxAvailableDia) {
      const scaleFactor = maxAvailableDia / actualDiaPx;
      const fitDiaPx = maxAvailableDia;
      return {
        diameterPx: fitDiaPx,
        radiusPx: fitDiaPx / 2,
        isOverflow: false,
        scaleFactor
      };
    }
    return {
      diameterPx: actualDiaPx,
      radiusPx: actualDiaPx / 2,
      isOverflow: false,
      scaleFactor: 1.0
    };
  }

  // Actual Size (1:1 true scale)
  return {
    diameterPx: actualDiaPx,
    radiusPx: actualDiaPx / 2,
    isOverflow,
    scaleFactor: 1.0
  };
}
