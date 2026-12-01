/**
 * SizeVera Box & Cuboid Geometry Engine
 *
 * Formulas:
 * - Volume = L * W * H
 * - Surface Area = 2 * (L*W + L*H + W*H)
 * - Space Diagonal = sqrt(L^2 + W^2 + H^2)
 * - Capacity in liters = Volume in cm^3 / 1000
 *
 * Uniform wall thickness T:
 * - Internal L = External L - 2*T
 * - Internal W = External W - 2*T
 * - Internal H = External H - 2*T
 *
 * Strict rejection of negative or zero internal dimensions (no fake clamping).
 */

export interface CuboidDimensions {
  length: number;
  width: number;
  height: number;
}

export interface BoxCalculationResult {
  external: CuboidDimensions;
  wallThickness: number;
  hasValidInternal: boolean;
  internal?: CuboidDimensions;
  volumeCm3: number;
  capacityLiters: number;
  surfaceAreaCm2: number;
  spaceDiagonal: number;
  internalVolumeCm3?: number;
  internalCapacityLiters?: number;
  validationError?: string;
}

export function calculateBoxProperties(
  lCm: number,
  wCm: number,
  hCm: number,
  wallThicknessCm: number = 0,
  isInternalInput: boolean = false
): BoxCalculationResult {
  if (lCm <= 0 || wCm <= 0 || hCm <= 0 || !Number.isFinite(lCm) || !Number.isFinite(wCm) || !Number.isFinite(hCm)) {
    throw new Error('Box dimensions must be positive finite numbers.');
  }
  if (wallThicknessCm < 0 || !Number.isFinite(wallThicknessCm)) {
    throw new Error('Wall thickness must be a non-negative finite number.');
  }

  let extL: number, extW: number, extH: number;
  let intL: number, intW: number, intH: number;

  if (isInternalInput) {
    intL = lCm;
    intW = wCm;
    intH = hCm;
    extL = intL + 2 * wallThicknessCm;
    extW = intW + 2 * wallThicknessCm;
    extH = intH + 2 * wallThicknessCm;
  } else {
    extL = lCm;
    extW = wCm;
    extH = hCm;
    intL = extL - 2 * wallThicknessCm;
    intW = extW - 2 * wallThicknessCm;
    intH = extH - 2 * wallThicknessCm;
  }

  const volumeCm3 = extL * extW * extH;
  const capacityLiters = volumeCm3 / 1000;
  const surfaceAreaCm2 = 2 * (extL * extW + extL * extH + extW * extH);
  const spaceDiagonal = Math.sqrt(extL ** 2 + extW ** 2 + extH ** 2);

  const hasValidInternal = intL > 0 && intW > 0 && intH > 0;
  let internalVolumeCm3: number | undefined;
  let internalCapacityLiters: number | undefined;
  let validationError: string | undefined;

  if (hasValidInternal) {
    internalVolumeCm3 = intL * intW * intH;
    internalCapacityLiters = internalVolumeCm3 / 1000;
  } else {
    validationError = `Wall thickness (${wallThicknessCm} cm) exceeds box half-dimensions; internal capacity cannot be derived.`;
  }

  return {
    external: { length: extL, width: extW, height: extH },
    wallThickness: wallThicknessCm,
    hasValidInternal,
    internal: hasValidInternal ? { length: intL, width: intW, height: intH } : undefined,
    volumeCm3,
    capacityLiters,
    surfaceAreaCm2,
    spaceDiagonal,
    internalVolumeCm3,
    internalCapacityLiters,
    validationError
  };
}

/**
 * Checks whether an object fits inside a box with optional clearance per edge
 * and optional 90-degree axis-aligned rotations (6 permutations).
 */
export interface ObjectFitResult {
  fits: boolean;
  fitsWithoutRotation: boolean;
  testedOrientation: CuboidDimensions;
  minClearanceCm: number;
  overflowAxes: Array<'length' | 'width' | 'height'>;
}

export function checkObjectFitInBox(
  boxInt: CuboidDimensions,
  obj: CuboidDimensions,
  clearancePerEdgeCm: number = 0,
  allowRotation: boolean = true
): ObjectFitResult {
  if (clearancePerEdgeCm < 0 || !Number.isFinite(clearancePerEdgeCm)) {
    throw new Error('Clearance must be non-negative.');
  }

  const reqClr = 2 * clearancePerEdgeCm;
  const bL = boxInt.length;
  const bW = boxInt.width;
  const bH = boxInt.height;

  const originalFits =
    obj.length + reqClr <= bL + 1e-6 &&
    obj.width + reqClr <= bW + 1e-6 &&
    obj.height + reqClr <= bH + 1e-6;

  const perms: CuboidDimensions[] = allowRotation
    ? [
        { length: obj.length, width: obj.width, height: obj.height },
        { length: obj.length, width: obj.height, height: obj.width },
        { length: obj.width, width: obj.length, height: obj.height },
        { length: obj.width, width: obj.height, height: obj.length },
        { length: obj.height, width: obj.length, height: obj.width },
        { length: obj.height, width: obj.width, height: obj.length }
      ]
    : [{ length: obj.length, width: obj.width, height: obj.height }];

  let bestPerm = perms[0];
  let foundFit = false;

  for (const p of perms) {
    if (
      p.length + reqClr <= bL + 1e-6 &&
      p.width + reqClr <= bW + 1e-6 &&
      p.height + reqClr <= bH + 1e-6
    ) {
      bestPerm = p;
      foundFit = true;
      break;
    }
  }

  const overflowAxes: Array<'length' | 'width' | 'height'> = [];
  if (bestPerm.length + reqClr > bL + 1e-6) overflowAxes.push('length');
  if (bestPerm.width + reqClr > bW + 1e-6) overflowAxes.push('width');
  if (bestPerm.height + reqClr > bH + 1e-6) overflowAxes.push('height');

  const minClearanceCm = Math.min(
    (bL - bestPerm.length) / 2,
    (bW - bestPerm.width) / 2,
    (bH - bestPerm.height) / 2
  );

  return {
    fits: foundFit,
    fitsWithoutRotation: originalFits,
    testedOrientation: bestPerm,
    minClearanceCm,
    overflowAxes
  };
}

/**
 * Calculates percentage volume difference strictly from denominator
 */
export function calculateVolumeDifferencePercent(volA: number, volB: number): {
  pctDiffFromA: number; // (volB - volA)/volA * 100
  pctDiffFromB: number; // (volA - volB)/volB * 100
  statement: string;
} {
  if (volA <= 0 || volB <= 0) {
    return { pctDiffFromA: 0, pctDiffFromB: 0, statement: 'Invalid volumes' };
  }
  const pctFromA = ((volB - volA) / volA) * 100;
  const pctFromB = ((volA - volB) / volB) * 100;

  let statement = '';
  if (Math.abs(pctFromA) < 0.05) {
    statement = 'Boxes have equal volume.';
  } else if (pctFromA > 0) {
    statement = `Box B has approximately ${pctFromA.toFixed(2)}% more volume than Box A.`;
  } else {
    statement = `Box B is approximately ${Math.abs(pctFromA).toFixed(2)}% smaller than Box A (Box A is ${pctFromB.toFixed(2)}% larger than Box B).`;
  }

  return { pctDiffFromA: pctFromA, pctDiffFromB: pctFromB, statement };
}
