/**
 * SizeVera Actual Size Visualizer — Mathematical & Geometry Engine
 *
 * Reusable, framework-independent geometric functions for physical scale rendering,
 * perimeter, area, diagonal calculations, unit conversions, presets, and reference objects.
 */

export type ShapeType = 'rectangle' | 'square' | 'circle';
export type MeasurementUnit = 'mm' | 'cm' | 'in';
export type PresetId = 'credit-card' | 'business-card' | 'a6-paper' | 'a5-paper' | 'watch-42mm' | 'custom';
export type ReferenceObjectId = 'none' | 'credit-card' | 'us-quarter' | 'euro-one';

export interface ShapeMetrics {
  widthMm: number;
  heightMm: number;
  areaMm2: number;
  perimeterMm: number;
  diagonalMm: number; // Bounding box diagonal
  effectiveRadiusMm: number;
  isRounded: boolean;
  shape: ShapeType;
  diameterMm?: number;
  radiusMm?: number;
}

export interface PresetItem {
  id: PresetId;
  name: string;
  shape: ShapeType;
  widthMm: number;
  heightMm: number;
  cornerRadiusMm: number;
  description: string;
}

export interface ReferenceObjectDef {
  id: ReferenceObjectId;
  name: string;
  shape: 'rectangle' | 'circle';
  widthMm: number;
  heightMm: number;
  cornerRadiusMm?: number;
  diameterMm?: number;
  label: string;
}

// Exact international definitions
export const MM_PER_CM = 10.0;
export const MM_PER_INCH = 25.4;

/**
 * Standard Presets
 */
export const PRESETS: Record<PresetId, PresetItem> = {
  'credit-card': {
    id: 'credit-card',
    name: 'Credit Card',
    shape: 'rectangle',
    widthMm: 85.60,
    heightMm: 53.98,
    cornerRadiusMm: 3.18,
    description: '85.60 × 53.98 mm (Standard ID-1)',
  },
  'business-card': {
    id: 'business-card',
    name: 'Business Card',
    shape: 'rectangle',
    widthMm: 85.00,
    heightMm: 55.00,
    cornerRadiusMm: 0,
    description: '85 × 55 mm (European standard format)',
  },
  'a6-paper': {
    id: 'a6-paper',
    name: 'A6 Paper',
    shape: 'rectangle',
    widthMm: 105.00,
    heightMm: 148.00,
    cornerRadiusMm: 0,
    description: '105 × 148 mm (ISO 216 standard)',
  },
  'a5-paper': {
    id: 'a5-paper',
    name: 'A5 Paper',
    shape: 'rectangle',
    widthMm: 148.00,
    heightMm: 210.00,
    cornerRadiusMm: 0,
    description: '148 × 210 mm (ISO 216 standard)',
  },
  'watch-42mm': {
    id: 'watch-42mm',
    name: '42mm Watch',
    shape: 'circle',
    widthMm: 42.00,
    heightMm: 42.00,
    cornerRadiusMm: 0,
    description: '42 mm diameter watch dial',
  },
  'custom': {
    id: 'custom',
    name: 'Custom Size',
    shape: 'rectangle',
    widthMm: 120.00,
    heightMm: 80.00,
    cornerRadiusMm: 0,
    description: 'User-defined dimensions',
  },
};

/**
 * Standard Reference Objects for direct 1:1 scale comparison
 */
export const REFERENCE_OBJECTS: Record<ReferenceObjectId, ReferenceObjectDef | null> = {
  'none': null,
  'credit-card': {
    id: 'credit-card',
    name: 'Standard Credit Card',
    shape: 'rectangle',
    widthMm: 85.60,
    heightMm: 53.98,
    cornerRadiusMm: 3.18,
    label: 'Credit Card (85.60 × 53.98 mm)',
  },
  'us-quarter': {
    id: 'us-quarter',
    name: 'US Quarter',
    shape: 'circle',
    widthMm: 24.26,
    heightMm: 24.26,
    diameterMm: 24.26,
    label: 'US Quarter ($0.25 - 24.26 mm)',
  },
  'euro-one': {
    id: 'euro-one',
    name: '€1 Coin',
    shape: 'circle',
    widthMm: 23.25,
    heightMm: 23.25,
    diameterMm: 23.25,
    label: '€1 Coin (23.25 mm)',
  },
};

/**
 * Converts canonical millimeters to the target measurement unit.
 */
export function convertFromMm(mm: number, unit: MeasurementUnit): number {
  if (!Number.isFinite(mm) || mm < 0) return 0;
  switch (unit) {
    case 'cm':
      return mm / MM_PER_CM;
    case 'in':
      return mm / MM_PER_INCH;
    case 'mm':
    default:
      return mm;
  }
}

/**
 * Converts value from the source measurement unit to canonical millimeters.
 */
export function convertToMm(value: number, unit: MeasurementUnit): number {
  if (!Number.isFinite(value) || value < 0) return 0;
  switch (unit) {
    case 'cm':
      return value * MM_PER_CM;
    case 'in':
      return value * MM_PER_INCH;
    case 'mm':
    default:
      return value;
  }
}

/**
 * Converts area in square millimeters (mm²) to the target unit's square measurement.
 */
export function convertAreaFromMm2(areaMm2: number, unit: MeasurementUnit): number {
  if (!Number.isFinite(areaMm2) || areaMm2 < 0) return 0;
  switch (unit) {
    case 'cm':
      return areaMm2 / (MM_PER_CM * MM_PER_CM); // 100
    case 'in':
      return areaMm2 / (MM_PER_INCH * MM_PER_INCH); // 645.16
    case 'mm':
    default:
      return areaMm2;
  }
}

/**
 * Formats a linear measurement value with unit label.
 */
export function formatUnitValue(valueInUnit: number, unit: MeasurementUnit, decimals = 2): string {
  const rounded = Number.isFinite(valueInUnit) ? valueInUnit.toFixed(decimals) : '0.00';
  return `${rounded} ${unit}`;
}

/**
 * Formats an area value with proper squared symbol.
 */
export function formatArea(areaMm2: number, unit: MeasurementUnit, decimals = 2): string {
  const converted = convertAreaFromMm2(areaMm2, unit);
  const rounded = Number.isFinite(converted) ? converted.toFixed(decimals) : '0.00';
  const unitSymbol = unit === 'in' ? 'in²' : `${unit}²`;
  return `${rounded} ${unitSymbol}`;
}

/**
 * Clamps corner radius to at most half of the smaller dimension.
 */
export function clampCornerRadius(radiusMm: number, widthMm: number, heightMm: number): number {
  if (!Number.isFinite(radiusMm) || radiusMm <= 0) return 0;
  const maxRadius = Math.min(Math.max(0, widthMm), Math.max(0, heightMm)) / 2;
  return Math.min(radiusMm, maxRadius);
}

/**
 * Calculates geometric metrics for a rectangle (with optional rounded corners).
 */
export function calculateRectangleMetrics(
  widthMm: number,
  heightMm: number,
  cornerRadiusMm = 0
): ShapeMetrics {
  const validW = Math.max(0, Number.isFinite(widthMm) ? widthMm : 0);
  const validH = Math.max(0, Number.isFinite(heightMm) ? heightMm : 0);
  const effectiveRadius = clampCornerRadius(cornerRadiusMm, validW, validH);
  const isRounded = effectiveRadius > 0;
  const diagonal = Math.hypot(validW, validH);

  let area = 0;
  let perimeter = 0;

  if (validW > 0 && validH > 0) {
    if (isRounded) {
      // Area = W * H - (4 - π) * r²
      area = validW * validH - (4 - Math.PI) * (effectiveRadius * effectiveRadius);
      // Perimeter = 2 * (W + H) - 8 * r + 2 * π * r
      perimeter = 2 * (validW + validH) - 8 * effectiveRadius + 2 * Math.PI * effectiveRadius;
    } else {
      area = validW * validH;
      perimeter = 2 * (validW + validH);
    }
  }

  return {
    shape: 'rectangle',
    widthMm: validW,
    heightMm: validH,
    areaMm2: area,
    perimeterMm: perimeter,
    diagonalMm: diagonal,
    effectiveRadiusMm: effectiveRadius,
    isRounded,
  };
}

/**
 * Calculates geometric metrics for a square.
 */
export function calculateSquareMetrics(
  sideMm: number,
  cornerRadiusMm = 0
): ShapeMetrics {
  const validSide = Math.max(0, Number.isFinite(sideMm) ? sideMm : 0);
  const rectMetrics = calculateRectangleMetrics(validSide, validSide, cornerRadiusMm);
  return {
    ...rectMetrics,
    shape: 'square',
    diagonalMm: validSide * Math.SQRT2,
  };
}

/**
 * Calculates geometric metrics for a circle.
 */
export function calculateCircleMetrics(
  diameterMm: number
): ShapeMetrics & { radiusMm: number; circumferenceMm: number; diameterMm: number } {
  const validD = Math.max(0, Number.isFinite(diameterMm) ? diameterMm : 0);
  const radius = validD / 2;
  const area = Math.PI * radius * radius;
  const circumference = Math.PI * validD;
  const boundingDiagonal = validD * Math.SQRT2;

  return {
    shape: 'circle',
    widthMm: validD,
    heightMm: validD,
    diameterMm: validD,
    radiusMm: radius,
    areaMm2: area,
    perimeterMm: circumference,
    circumferenceMm: circumference,
    diagonalMm: boundingDiagonal,
    effectiveRadiusMm: radius,
    isRounded: true,
  };
}

/**
 * Unified shape calculator dispatcher.
 */
export function calculateShapeMetrics(
  shape: ShapeType,
  widthMm: number,
  heightMm: number,
  cornerRadiusMm = 0
): ShapeMetrics {
  switch (shape) {
    case 'square':
      return calculateSquareMetrics(widthMm, cornerRadiusMm);
    case 'circle':
      return calculateCircleMetrics(widthMm);
    case 'rectangle':
    default:
      return calculateRectangleMetrics(widthMm, heightMm, cornerRadiusMm);
  }
}

/**
 * Proportional Fit to Screen scale calculation.
 */
export function calculateFitScale(
  contentWidthPx: number,
  contentHeightPx: number,
  viewportWidthPx: number,
  viewportHeightPx: number,
  paddingPx = 60
): { scale: number; isScaled: boolean; scalePercent: number } {
  if (contentWidthPx <= 0 || contentHeightPx <= 0 || viewportWidthPx <= 0 || viewportHeightPx <= 0) {
    return { scale: 1.0, isScaled: false, scalePercent: 100 };
  }

  const availW = Math.max(80, viewportWidthPx - paddingPx);
  const availH = Math.max(80, viewportHeightPx - paddingPx);

  const scaleW = availW / contentWidthPx;
  const scaleH = availH / contentHeightPx;
  const scale = Math.min(scaleW, scaleH);

  // If content fits comfortably at 1:1, scale is 1.0; otherwise it scales down proportionally
  const finalScale = scale >= 1.0 ? 1.0 : Math.max(0.05, Math.round(scale * 100) / 100);
  const scalePercent = Math.round(finalScale * 100);

  return {
    scale: finalScale,
    isScaled: finalScale < 1.0,
    scalePercent,
  };
}

/**
 * Validates a numeric dimension input.
 */
export function validateDimensionInput(
  val: number,
  minMm = 0.5,
  maxMm = 10000
): { isValid: boolean; error?: string } {
  if (!Number.isFinite(val)) {
    return { isValid: false, error: 'Dimension must be a valid finite number.' };
  }
  if (val <= 0) {
    return { isValid: false, error: 'Dimension must be greater than zero.' };
  }
  if (val < minMm) {
    return { isValid: false, error: `Dimension cannot be smaller than ${minMm} mm.` };
  }
  if (val > maxMm) {
    return { isValid: false, error: `Dimension cannot exceed ${maxMm} mm.` };
  }
  return { isValid: true };
}
