/**
 * SizeVera Measurement & Screen Calibration Engine
 *
 * References:
 * - ISO/IEC 7810 ID-1 standard for identification cards (85.60 mm x 53.98 mm)
 * - Exact international standard conversion: 1 inch = 25.4 mm (0.0254 m), 1 cm = 10 mm
 * - Inspired by mathematical SVG graduation principles (MIT License compatibility)
 */

export const MM_PER_INCH = 25.4;
export const MM_PER_CM = 10.0;
export const DEFAULT_UNCHECKED_PPI = 96.0;

export const STANDARD_ID_CARD_WIDTH_MM = 85.60;
export const STANDARD_ID_CARD_HEIGHT_MM = 53.98;
export const STANDARD_PHYSICAL_RULER_REF_MM = 100.0;

export interface CalibrationData {
  ppi: number;
  isCalibrated: boolean;
  calibratedAt?: string;
  method?: 'card' | 'ruler' | 'custom' | 'manual';
  referenceDimensionMm?: number;
}

export const CALIBRATION_STORAGE_KEY = 'sizevera_screen_calibration_v1';

/**
 * Calculates CSS pixels per millimeter from calibrated pixels per inch.
 */
export function getPixelsPerMm(ppi: number): number {
  if (ppi <= 0 || !Number.isFinite(ppi)) {
    return DEFAULT_UNCHECKED_PPI / MM_PER_INCH;
  }
  return ppi / MM_PER_INCH;
}

/**
 * Calculates PPI from a physical pixel span against known millimeters.
 */
export function calculatePpiFromMm(pixelLength: number, physicalMm: number): number {
  if (physicalMm <= 0 || pixelLength <= 0 || !Number.isFinite(physicalMm) || !Number.isFinite(pixelLength)) {
    return DEFAULT_UNCHECKED_PPI;
  }
  const physicalInches = physicalMm / MM_PER_INCH;
  const ppi = pixelLength / physicalInches;
  return Math.round(ppi * 100) / 100;
}

/**
 * Converts CSS pixel distance to millimeters using calibrated PPI.
 */
export function pixelsToMm(pixels: number, ppi: number): number {
  const pxPerMm = getPixelsPerMm(ppi);
  return pixels / pxPerMm;
}

/**
 * Converts millimeters to CSS pixels using calibrated PPI.
 */
export function mmToPixels(mm: number, ppi: number): number {
  const pxPerMm = getPixelsPerMm(ppi);
  return mm * pxPerMm;
}

/**
 * Converts millimeters to fractional inches in 1/16ths.
 */
export interface FractionalInch {
  wholeInches: number;
  numerator: number;
  denominator: number;
  decimalInches: number;
  formattedString: string;
}

export function mmToFractionalInches(mm: number): FractionalInch {
  const decimalInches = mm / MM_PER_INCH;
  const wholeInches = Math.floor(decimalInches);
  const remainder = decimalInches - wholeInches;

  // Round to nearest 1/16
  let sixteenths = Math.round(remainder * 16);
  let adjustedWhole = wholeInches;

  if (sixteenths === 16) {
    adjustedWhole += 1;
    sixteenths = 0;
  }

  let formatted = '';
  if (adjustedWhole === 0 && sixteenths === 0) {
    formatted = '0"';
  } else if (sixteenths === 0) {
    formatted = `${adjustedWhole}"`;
  } else if (adjustedWhole === 0) {
    formatted = `${sixteenths}/16"`;
  } else {
    formatted = `${adjustedWhole} ${sixteenths}/16"`;
  }

  return {
    wholeInches: adjustedWhole,
    numerator: sixteenths,
    denominator: 16,
    decimalInches,
    formattedString: formatted,
  };
}

/**
 * Loads calibration data from LocalStorage or returns default uncalibrated state.
 */
export function loadCalibration(): CalibrationData {
  if (typeof window === 'undefined') {
    return { ppi: DEFAULT_UNCHECKED_PPI, isCalibrated: false };
  }
  try {
    const raw = localStorage.getItem(CALIBRATION_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as CalibrationData;
      if (parsed.ppi && Number.isFinite(parsed.ppi) && parsed.ppi >= 30 && parsed.ppi <= 800) {
        return parsed;
      }
    }
  } catch {
    // Ignore local storage read errors
  }
  return { ppi: DEFAULT_UNCHECKED_PPI, isCalibrated: false };
}

/**
 * Persists calibration data in LocalStorage.
 */
export function saveCalibration(data: CalibrationData): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(CALIBRATION_STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore local storage write errors
  }
}

/**
 * Clears calibration data back to default uncalibrated 96.0 PPI.
 */
export function resetCalibration(): CalibrationData {
  if (typeof window !== 'undefined') {
    try {
      localStorage.removeItem(CALIBRATION_STORAGE_KEY);
    } catch {
      // Ignore
    }
  }
  return { ppi: DEFAULT_UNCHECKED_PPI, isCalibrated: false };
}
