/**
 * Screen geometry, aspect ratios, display pixel density, and optical calculations.
 * Shared by TV Size Comparison, Screen Size Calculator, and Monitor Size Comparison.
 */

export type ScreenUnit = 'mm' | 'cm' | 'in';

export interface ScreenDimensions {
  widthMm: number;
  heightMm: number;
  widthCm: number;
  heightCm: number;
  widthIn: number;
  heightIn: number;
  diagonalIn: number;
  diagonalCm: number;
  diagonalMm: number;
  areaMm2: number;
  areaCm2: number;
  areaIn2: number;
  aspectRatioW: number;
  aspectRatioH: number;
  simplifiedRatio: string;
}

export interface PPISpecs {
  ppi: number;
  pixelPitchMm: number;
  totalPixels: number;
  megaPixels: number;
  horizontalPpi?: number;
  verticalPpi?: number;
}

/**
 * Calculates greatest common divisor for aspect ratio simplification.
 */
export function gcd(a: number, b: number): number {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

/**
 * Formats an aspect ratio into standard string notation.
 * Recognizes ISO A (1:√2), common computer ratios (e.g. 43:18 for 3440×1440),
 * and standard integer/fractional ratios.
 */
export function formatAspectRatio(w: number, h: number): string {
  if (w <= 0 || h <= 0 || !Number.isFinite(w) || !Number.isFinite(h)) return '16:9';

  // Check for ISO A-series ratio 1:√2
  const ratio = w / h;
  if (Math.abs(ratio - (1 / Math.SQRT2)) < 0.005 || Math.abs(ratio - Math.SQRT2) < 0.005) {
    return ratio < 1 ? '1:1.414 (ISO A)' : '1.414:1 (ISO A)';
  }

  // Exact 3440×1440 ultrawide check
  if ((Math.round(w) === 3440 && Math.round(h) === 1440) || Math.abs(ratio - (43 / 18)) < 0.001) {
    return '43:18';
  }

  // Common known display ratios (checked before generic GCD to preserve display conventions like 21:9 and 16:10)
  const standardRatios: Array<{ name: string; r: number }> = [
    { name: '1:1', r: 1 },
    { name: '16:9', r: 16 / 9 },
    { name: '9:16', r: 9 / 16 },
    { name: '16:10', r: 16 / 10 },
    { name: '10:16', r: 10 / 16 },
    { name: '21:9', r: 21 / 9 },
    { name: '9:21', r: 9 / 21 },
    { name: '32:9', r: 32 / 9 },
    { name: '4:3', r: 4 / 3 },
    { name: '3:4', r: 3 / 4 },
    { name: '3:2', r: 3 / 2 },
    { name: '2:3', r: 2 / 3 },
    { name: '5:4', r: 5 / 4 },
    { name: '4:5', r: 4 / 5 },
    { name: '2:1', r: 2 }
  ];

  for (const std of standardRatios) {
    if (Math.abs(ratio - std.r) < 0.005) {
      return std.name;
    }
  }

  // If near integers
  const roundedW = Math.round(w * 100) / 100;
  const roundedH = Math.round(h * 100) / 100;
  if (Number.isInteger(roundedW) && Number.isInteger(roundedH)) {
    const d = gcd(roundedW, roundedH);
    const simpW = roundedW / d;
    const simpH = roundedH / d;
    if (simpW <= 64 && simpH <= 64) {
      return `${simpW}:${simpH}`;
    }
  }

  return `${Number(ratio.toFixed(2))}:1`;
}

/**
 * Calculates physical screen dimensions from diagonal size in inches and aspect ratio.
 * Formula:
 *   Width = D * a / hypot(a, b)
 *   Height = D * b / hypot(a, b)
 */
export function calculateScreenFromDiagonalAndRatio(
  diagonalInches: number,
  ratioW: number,
  ratioH: number
): ScreenDimensions {
  if (diagonalInches <= 0 || ratioW <= 0 || ratioH <= 0 ||
      !Number.isFinite(diagonalInches) || !Number.isFinite(ratioW) || !Number.isFinite(ratioH)) {
    throw new Error('Screen dimensions require positive, finite values.');
  }

  const hyp = Math.hypot(ratioW, ratioH);
  const widthIn = diagonalInches * (ratioW / hyp);
  const heightIn = diagonalInches * (ratioH / hyp);

  const widthMm = widthIn * 25.4;
  const heightMm = heightIn * 25.4;
  const widthCm = widthIn * 2.54;
  const heightCm = heightIn * 2.54;

  const diagonalMm = diagonalInches * 25.4;
  const diagonalCm = diagonalInches * 2.54;

  const areaMm2 = widthMm * heightMm;
  const areaCm2 = widthCm * heightCm;
  const areaIn2 = widthIn * heightIn;

  return {
    widthMm,
    heightMm,
    widthCm,
    heightCm,
    widthIn,
    heightIn,
    diagonalIn: diagonalInches,
    diagonalCm,
    diagonalMm,
    areaMm2,
    areaCm2,
    areaIn2,
    aspectRatioW: ratioW,
    aspectRatioH: ratioH,
    simplifiedRatio: formatAspectRatio(ratioW, ratioH)
  };
}

/**
 * Calculates screen dimensions from known width and height.
 */
export function calculateScreenFromWidthAndHeight(
  width: number,
  height: number,
  unit: ScreenUnit = 'cm'
): ScreenDimensions {
  if (width <= 0 || height <= 0 || !Number.isFinite(width) || !Number.isFinite(height)) {
    throw new Error('Width and height must be positive, finite numbers.');
  }

  let widthIn = width;
  let heightIn = height;

  if (unit === 'cm') {
    widthIn = width / 2.54;
    heightIn = height / 2.54;
  } else if (unit === 'mm') {
    widthIn = width / 25.4;
    heightIn = height / 25.4;
  }

  const diagonalIn = Math.hypot(widthIn, heightIn);
  const [ratioW, ratioH] = [width, height];

  return calculateScreenFromDiagonalAndRatio(diagonalIn, ratioW, ratioH);
}

/**
 * Calculates screen dimensions from width and aspect ratio.
 */
export function calculateScreenFromWidthAndRatio(
  width: number,
  ratioW: number,
  ratioH: number,
  unit: ScreenUnit = 'cm'
): ScreenDimensions {
  if (width <= 0 || ratioW <= 0 || ratioH <= 0 ||
      !Number.isFinite(width) || !Number.isFinite(ratioW) || !Number.isFinite(ratioH)) {
    throw new Error('Inputs must be positive finite numbers.');
  }

  const height = width * (ratioH / ratioW);
  return calculateScreenFromWidthAndHeight(width, height, unit);
}

/**
 * Calculates screen dimensions from height and aspect ratio.
 */
export function calculateScreenFromHeightAndRatio(
  height: number,
  ratioW: number,
  ratioH: number,
  unit: ScreenUnit = 'cm'
): ScreenDimensions {
  if (height <= 0 || ratioW <= 0 || ratioH <= 0 ||
      !Number.isFinite(height) || !Number.isFinite(ratioW) || !Number.isFinite(ratioH)) {
    throw new Error('Inputs must be positive finite numbers.');
  }

  const width = height * (ratioW / ratioH);
  return calculateScreenFromWidthAndHeight(width, height, unit);
}

/**
 * Calculates screen dimensions from diagonal and width.
 * Rejects impossible geometry (width >= diagonal).
 */
export function calculateScreenFromDiagonalAndWidth(
  diagonal: number,
  width: number,
  diagonalUnit: 'in' | 'cm' | 'mm' = 'in',
  widthUnit: ScreenUnit = 'cm'
): ScreenDimensions {
  const diagIn = diagonalUnit === 'in' ? diagonal : diagonalUnit === 'cm' ? diagonal / 2.54 : diagonal / 25.4;
  const widthIn = widthUnit === 'in' ? width : widthUnit === 'cm' ? width / 2.54 : width / 25.4;

  if (diagIn <= 0 || widthIn <= 0 || !Number.isFinite(diagIn) || !Number.isFinite(widthIn)) {
    throw new Error('Measurements must be positive finite numbers.');
  }

  if (widthIn >= diagIn) {
    throw new Error('Width must be strictly less than the diagonal length.');
  }

  const heightIn = Math.sqrt(diagIn * diagIn - widthIn * widthIn);
  return calculateScreenFromWidthAndHeight(widthIn, heightIn, 'in');
}

/**
 * Calculates screen dimensions from diagonal and height.
 * Rejects impossible geometry (height >= diagonal).
 */
export function calculateScreenFromDiagonalAndHeight(
  diagonal: number,
  height: number,
  diagonalUnit: 'in' | 'cm' | 'mm' = 'in',
  heightUnit: ScreenUnit = 'cm'
): ScreenDimensions {
  const diagIn = diagonalUnit === 'in' ? diagonal : diagonalUnit === 'cm' ? diagonal / 2.54 : diagonal / 25.4;
  const heightIn = heightUnit === 'in' ? height : heightUnit === 'cm' ? height / 2.54 : height / 25.4;

  if (diagIn <= 0 || heightIn <= 0 || !Number.isFinite(diagIn) || !Number.isFinite(heightIn)) {
    throw new Error('Measurements must be positive finite numbers.');
  }

  if (heightIn >= diagIn) {
    throw new Error('Height must be strictly less than the diagonal length.');
  }

  const widthIn = Math.sqrt(diagIn * diagIn - heightIn * heightIn);
  return calculateScreenFromWidthAndHeight(widthIn, heightIn, 'in');
}

/**
 * Calculates percentage difference between two areas:
 * ((target / baseline) - 1) * 100
 */
export function calculatePercentageDiff(baseline: number, target: number): number {
  if (baseline <= 0) return 0;
  return ((target / baseline) - 1) * 100;
}

/**
 * Calculates PPI and pixel pitch.
 * PPI = hypot(pixelW, pixelH) / diagonalInches
 * Pixel pitch = 25.4 / PPI (mm)
 */
export function calculatePPI(
  pixelW: number,
  pixelH: number,
  diagonalInches: number,
  physicalRatioW?: number,
  physicalRatioH?: number
): PPISpecs {
  if (pixelW <= 0 || pixelH <= 0 || diagonalInches <= 0 ||
      !Number.isFinite(pixelW) || !Number.isFinite(pixelH) || !Number.isFinite(diagonalInches)) {
    throw new Error('Pixel dimensions and diagonal must be positive finite numbers.');
  }

  const hypPx = Math.hypot(pixelW, pixelH);
  const ppi = hypPx / diagonalInches;
  const pixelPitchMm = 25.4 / ppi;
  const totalPixels = pixelW * pixelH;
  const megaPixels = Number((totalPixels / 1_000_000).toFixed(2));

  let horizontalPpi: number | undefined;
  let verticalPpi: number | undefined;

  if (physicalRatioW && physicalRatioH) {
    const screenDims = calculateScreenFromDiagonalAndRatio(diagonalInches, physicalRatioW, physicalRatioH);
    horizontalPpi = pixelW / screenDims.widthIn;
    verticalPpi = pixelH / screenDims.heightIn;
  }

  return {
    ppi,
    pixelPitchMm,
    totalPixels,
    megaPixels,
    horizontalPpi,
    verticalPpi
  };
}

/**
 * Recommended viewing distance guidelines based on SMPTE and THX cinema standards.
 * Returns distances in meters.
 */
export function calculateViewingDistance(diagonalInches: number): {
  smpteMeters: { min: number; max: number };
  thxMeters: { min: number; max: number };
} {
  // SMPTE 30-degree field of view
  const smpteIdealM = (diagonalInches * 2.54 * 1.6) / 100;
  // THX 40-degree field of view (closer)
  const thxIdealM = (diagonalInches * 2.54 * 1.2) / 100;

  return {
    smpteMeters: {
      min: Number((smpteIdealM * 0.9).toFixed(2)),
      max: Number((smpteIdealM * 1.25).toFixed(2))
    },
    thxMeters: {
      min: Number((thxIdealM * 0.9).toFixed(2)),
      max: Number((thxIdealM * 1.2).toFixed(2))
    }
  };
}
