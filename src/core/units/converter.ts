/**
 * Precision unit conversions across metric and imperial systems.
 */

export function mmToInches(mm: number): number {
  return mm / 25.4;
}

export function inchesToMm(inches: number): number {
  return inches * 25.4;
}

export function cmToInches(cm: number): number {
  return cm / 2.54;
}

export function inchesToCm(inches: number): number {
  return inches * 2.54;
}

export function feetToMeters(feet: number): number {
  return feet * 0.3048;
}

export function metersToFeet(meters: number): number {
  return meters / 0.3048;
}

export function sqMetersToSqFeet(sqM: number): number {
  return sqM * 10.7639104;
}

export function sqFeetToSqMeters(sqFt: number): number {
  return sqFt / 10.7639104;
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

export function simplifyRatio(width: number, height: number): [number, number] {
  if (width <= 0 || height <= 0) return [1, 1];
  const divisor = gcd(width, height);
  return [width / divisor, height / divisor];
}
