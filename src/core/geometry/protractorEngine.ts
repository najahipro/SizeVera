/**
 * SizeVera Online Protractor Mathematical Engine
 *
 * Precision angle geometry, ray calculations, coordinate transformations,
 * and trigonometric projections for 180° semicircle and 360° circular protractors.
 */

export type ProtractorMode = '180' | '360';
export type MeasurementDirection = 'ccw' | 'cw';
export type AngleClassification = 'Zero' | 'Acute' | 'Right' | 'Obtuse' | 'Straight' | 'Reflex' | 'Full';

export interface Point {
  x: number;
  y: number;
}

export interface ProtractorState {
  mode: ProtractorMode;
  dir: MeasurementDirection;
  angle: number;         // Sweep angle in degrees (0 - 360)
  baseAngle: number;     // Baseline ray angle in degrees
  snap: number;          // 0 (off), 1, 5, 15
  sizePct: number;       // 65 - 125 (%)
  rotation: number;      // Dial rotation (-180 to 180)
  cx: number;
  cy: number;
  showGrid: boolean;
  showGuides: boolean;
  highContrast: boolean;
}

export interface ProtractorStats {
  angle: number;
  innerAngle: number;
  supplementaryAngle: number;
  isReflex: boolean;
  radians: number;
  classification: AngleClassification;
}

/**
 * Normalizes any angle to [0, 360) using positive modulo arithmetic.
 */
export function normalizeAngle(deg: number): number {
  if (!Number.isFinite(deg)) return 0;
  return ((deg % 360) + 360) % 360;
}

/**
 * Converts degrees to radians with high precision.
 */
export function degToRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

/**
 * Converts radians to degrees.
 */
export function radToDeg(rad: number): number {
  return (rad * 180) / Math.PI;
}

/**
 * Classifies an angle geometrically.
 */
export function classifyAngle(deg: number): AngleClassification {
  const a = Math.round(deg * 1000) / 1000;
  if (a === 0) return 'Zero';
  if (a < 90) return 'Acute';
  if (a === 90) return 'Right';
  if (a < 180) return 'Obtuse';
  if (a === 180) return 'Straight';
  if (a < 360) return 'Reflex';
  return 'Full';
}

/**
 * Calculates the directed sweep angle between ray A (baseline) and ray B (measurement arm).
 * Correctly handles wrap-around, e.g. ray A at 350° and ray B at 10° in CCW is 20°.
 */
export function calculateSweepAngle(
  rayA: number,
  rayB: number,
  dir: MeasurementDirection,
  mode: ProtractorMode = '180'
): number {
  const normA = normalizeAngle(rayA);
  const normB = normalizeAngle(rayB);

  let sweep: number;
  if (dir === 'ccw') {
    sweep = normalizeAngle(normB - normA);
  } else {
    sweep = normalizeAngle(normA - normB);
  }

  if (mode === '180') {
    if (sweep > 180) {
      // In 180° mode, clamp to [0, 180]
      sweep = sweep > 270 ? 0 : 180;
    }
  }

  return Math.round(sweep * 100) / 100;
}

/**
 * Calculates inner angle (smallest positive angle between the two rays: [0, 180]).
 */
export function calculateInnerAngle(deg: number): number {
  const normalized = normalizeAngle(deg);
  if (normalized <= 180) return normalized;
  return 360 - normalized;
}

/**
 * Calculates supplementary angle to the inner angle (180 - innerAngle).
 */
export function calculateSupplementaryAngle(innerAngle: number): number {
  return Math.max(0, 180 - innerAngle);
}

/**
 * Applies angle snapping if snapStep > 0.
 */
export function applyAngleSnapping(deg: number, snapStep: number): number {
  if (!snapStep || snapStep <= 0) return deg;
  return Math.round(deg / snapStep) * snapStep;
}

/**
 * Converts polar coordinates to 2D Cartesian SVG coordinates.
 * In SVG, y increases downwards, so a positive CCW angle from +X (right)
 * corresponds to y = cy - r * sin(theta).
 */
export function polarToSvg(cx: number, cy: number, r: number, deg: number): Point {
  const rad = degToRad(deg);
  return {
    x: cx + r * Math.cos(rad),
    y: cy - r * Math.sin(rad)
  };
}

/**
 * Converts 2D SVG Cartesian pointer coordinate to angle in degrees from center.
 * Handles the inverted Y axis of SVG screen space.
 */
export function svgToAngle(cx: number, cy: number, px: number, py: number): number {
  const dx = px - cx;
  const dy = cy - py; // Inverted Y so positive is upwards
  const rad = Math.atan2(dy, dx);
  return normalizeAngle(radToDeg(rad));
}

/**
 * Generates full analytical results for the given angle.
 */
export function getProtractorStats(angle: number, mode: ProtractorMode = '180'): ProtractorStats {
  const clampedAngle = Math.max(0, Math.min(mode === '180' ? 180 : 360, angle));
  const inner = calculateInnerAngle(clampedAngle);
  const supp = calculateSupplementaryAngle(inner);
  const rad = degToRad(clampedAngle);
  const isReflex = clampedAngle > 180;
  const classification = classifyAngle(clampedAngle);

  return {
    angle: Math.round(clampedAngle * 10) / 10,
    innerAngle: Math.round(inner * 10) / 10,
    supplementaryAngle: Math.round(supp * 10) / 10,
    isReflex,
    radians: Math.round(rad * 10000) / 10000,
    classification
  };
}

/**
 * Validates local image upload file constraints.
 */
export interface ImageValidationResult {
  valid: boolean;
  error?: string;
}

export function validateImageFile(file: File): ImageValidationResult {
  const validTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'];
  if (!validTypes.includes(file.type)) {
    return {
      valid: false,
      error: 'Unsupported format. Please upload a PNG, JPEG, or WebP image.'
    };
  }

  const maxSizeBytes = 15 * 1024 * 1024; // 15MB
  if (file.size > maxSizeBytes) {
    return {
      valid: false,
      error: 'Image exceeds maximum size of 15MB.'
    };
  }

  return { valid: true };
}
