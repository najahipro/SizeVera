/**
 * SizeVera Prepress & Print Geometry Engine
 *
 * Standards & Commercial Prepress Formulas:
 * - Proportional placement (Fit / Contain vs Fill / Cover vs Stretch / Non-proportional)
 * - Safe area and bleed calculations
 * - Paper folding mathematics (none, half, tri, quarter)
 * - Envelope screening with nominal exterior threshold
 * - PPI, DPI, and Megapixel resolution calculations
 */

export interface PrepressBleedSafeResult {
  trimW: number;
  trimH: number;
  bleedPerEdge: number;
  safeMarginPerEdge: number;
  fullDocW: number;
  fullDocH: number;
  safeW: number;
  safeH: number;
  isValidSafe: boolean;
  errorMessage?: string;
}

export function calculateBleedAndSafe(
  trimW: number,
  trimH: number,
  bleedPerEdge: number,
  safeMarginPerEdge: number
): PrepressBleedSafeResult {
  if (trimW <= 0 || trimH <= 0 || !Number.isFinite(trimW) || !Number.isFinite(trimH)) {
    throw new Error('Trim width and height must be positive numbers.');
  }
  if (bleedPerEdge < 0 || !Number.isFinite(bleedPerEdge)) {
    throw new Error('Bleed must be a non-negative number.');
  }
  if (safeMarginPerEdge < 0 || !Number.isFinite(safeMarginPerEdge)) {
    throw new Error('Safe margin must be a non-negative number.');
  }

  const fullDocW = trimW + 2 * bleedPerEdge;
  const fullDocH = trimH + 2 * bleedPerEdge;

  const rawSafeW = trimW - 2 * safeMarginPerEdge;
  const rawSafeH = trimH - 2 * safeMarginPerEdge;

  const isValidSafe = rawSafeW > 0 && rawSafeH > 0;
  const safeW = isValidSafe ? rawSafeW : 0;
  const safeH = isValidSafe ? rawSafeH : 0;

  return {
    trimW,
    trimH,
    bleedPerEdge,
    safeMarginPerEdge,
    fullDocW,
    fullDocH,
    safeW,
    safeH,
    isValidSafe,
    errorMessage: isValidSafe
      ? undefined
      : `Safe margin of ${safeMarginPerEdge} mm per edge leaves no safe interior (available height/width would be non-positive).`
  };
}

export interface PaperFoldResult {
  originalW: number;
  originalH: number;
  foldedW: number;
  foldedH: number;
  panelsCount: number;
  method: 'none' | 'half' | 'tri' | 'quarter';
  direction: 'long' | 'short';
}

export function calculatePaperFold(
  wMm: number,
  hMm: number,
  method: 'none' | 'half' | 'tri' | 'quarter',
  direction: 'long' | 'short' = 'long'
): PaperFoldResult {
  if (wMm <= 0 || hMm <= 0 || !Number.isFinite(wMm) || !Number.isFinite(hMm)) {
    throw new Error('Paper dimensions must be positive numbers.');
  }

  const longEdge = Math.max(wMm, hMm);
  const shortEdge = Math.min(wMm, hMm);

  if (method === 'none') {
    return {
      originalW: wMm,
      originalH: hMm,
      foldedW: wMm,
      foldedH: hMm,
      panelsCount: 1,
      method,
      direction
    };
  }

  if (method === 'quarter') {
    // Two perpendicular folds halving both edges
    return {
      originalW: wMm,
      originalH: hMm,
      foldedW: shortEdge / 2,
      foldedH: longEdge / 2,
      panelsCount: 4,
      method,
      direction
    };
  }

  const divisor = method === 'half' ? 2 : 3;
  if (direction === 'long') {
    return {
      originalW: wMm,
      originalH: hMm,
      foldedW: longEdge / divisor,
      foldedH: shortEdge,
      panelsCount: divisor,
      method,
      direction
    };
  }

  return {
    originalW: wMm,
    originalH: hMm,
    foldedW: shortEdge / divisor,
    foldedH: longEdge,
    panelsCount: divisor,
    method,
    direction
  };
}

export interface ImageCropGeometry {
  targetW: number;
  targetH: number;
  sourceW: number;
  sourceH: number;
  fitMode: 'fit' | 'fill' | 'stretch';
  placedW: number;
  placedH: number;
  retainedPercent: number;
  croppedPercent: number;
  unusedPercent: number;
  scale: number;
}

export function calculateImageCrop(
  targetW: number,
  targetH: number,
  sourceW: number,
  sourceH: number,
  fitMode: 'fit' | 'fill' | 'stretch'
): ImageCropGeometry {
  if (targetW <= 0 || targetH <= 0 || sourceW <= 0 || sourceH <= 0) {
    throw new Error('Dimensions must be positive numbers.');
  }

  const targetRatio = targetW / targetH;
  const sourceRatio = sourceW / sourceH;

  if (fitMode === 'stretch') {
    return {
      targetW,
      targetH,
      sourceW,
      sourceH,
      fitMode,
      placedW: targetW,
      placedH: targetH,
      retainedPercent: 100,
      croppedPercent: 0,
      unusedPercent: 0,
      scale: 1
    };
  }

  if (fitMode === 'fill') {
    // Fill mode: scale image to fully cover target frame, cropping overflow
    const scale = Math.max(targetW / sourceW, targetH / sourceH);
    const placedW = sourceW * scale;
    const placedH = sourceH * scale;

    const frameArea = targetW * targetH;
    const scaledArea = placedW * placedH;
    const retainedPercent = Math.min(100, (frameArea / scaledArea) * 100);
    const croppedPercent = Math.max(0, 100 - retainedPercent);

    return {
      targetW,
      targetH,
      sourceW,
      sourceH,
      fitMode,
      placedW,
      placedH,
      retainedPercent,
      croppedPercent,
      unusedPercent: 0,
      scale
    };
  }

  // Fit mode: contain entire image within target frame, leaving unused margins
  const scale = Math.min(targetW / sourceW, targetH / sourceH);
  const placedW = sourceW * scale;
  const placedH = sourceH * scale;

  const frameArea = targetW * targetH;
  const placedArea = placedW * placedH;
  const unusedPercent = Math.max(0, (1 - placedArea / frameArea) * 100);

  return {
    targetW,
    targetH,
    sourceW,
    sourceH,
    fitMode,
    placedW,
    placedH,
    retainedPercent: 100,
    croppedPercent: 0,
    unusedPercent,
    scale
  };
}

export interface PrintResolutionResult {
  pxW: number;
  pxH: number;
  printInW: number;
  printInH: number;
  printCmW: number;
  printCmH: number;
  printMmW: number;
  printMmH: number;
  effectivePpi: number;
  horizontalPpi: number;
  verticalPpi: number;
  megapixels: number;
  aspectRatioLabel: string;
  isAspectRatioExact: boolean;
  aspectRatioMismatchPct: number;
}

export function calculatePrintResolution(
  pxW: number,
  pxH: number,
  printWIn: number,
  printHIn: number,
  placeMode: 'fit' | 'fill' | 'stretch' = 'fit'
): PrintResolutionResult {
  if (pxW <= 0 || pxH <= 0 || printWIn <= 0 || printHIn <= 0) {
    throw new Error('Pixels and print dimensions must be positive numbers.');
  }

  const horizontalPpi = pxW / printWIn;
  const verticalPpi = pxH / printHIn;

  const imgRatio = pxW / pxH;
  const prRatio = printWIn / printHIn;
  const mismatchPct = (Math.abs(imgRatio - prRatio) / prRatio) * 100;
  const isAspectRatioExact = mismatchPct < 0.05;

  let effectivePpi: number;
  if (placeMode === 'stretch') {
    effectivePpi = Math.min(horizontalPpi, verticalPpi);
  } else if (placeMode === 'fill') {
    // Fill mode: effective uniform PPI is min of axes
    effectivePpi = Math.min(horizontalPpi, verticalPpi);
  } else {
    // Fit mode: effective uniform PPI is max of axes
    effectivePpi = Math.max(horizontalPpi, verticalPpi);
  }

  const megapixels = (pxW * pxH) / 1_000_000;
  const printMmW = printWIn * 25.4;
  const printMmH = printHIn * 25.4;

  return {
    pxW,
    pxH,
    printInW: printWIn,
    printInH: printHIn,
    printCmW: printMmW / 10,
    printCmH: printMmH / 10,
    printMmW,
    printMmH,
    effectivePpi,
    horizontalPpi,
    verticalPpi,
    megapixels,
    aspectRatioLabel: formatAspectRatio(pxW, pxH),
    isAspectRatioExact,
    aspectRatioMismatchPct: mismatchPct
  };
}

export function formatAspectRatio(w: number, h: number): string {
  function gcd(a: number, b: number): number {
    a = Math.round(a);
    b = Math.round(b);
    while (b) { [a, b] = [b, a % b]; }
    return a || 1;
  }
  const g = gcd(w, h);
  const rw = Math.round(w / g);
  const rh = Math.round(h / g);
  if (rw <= 25 && rh <= 25) return `${rw}:${rh}`;
  return `${(w / h).toFixed(2)}:1`;
}
