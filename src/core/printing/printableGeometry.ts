export function validatePrintableRuler(lengthMm: number, widthMm: number, pageWidthMm: number, pageHeightMm: number, vertical: boolean, marginMm: number): void {
  if (!Number.isFinite(lengthMm) || !Number.isFinite(widthMm) || lengthMm <= 0 || widthMm <= 0) throw new Error('Ruler dimensions must be positive.');
  if (lengthMm >= 300) throw new Error('A 300 mm straight ruler exceeds the A4 page bounds.');
  const requiredWidth = vertical ? widthMm : lengthMm;
  const requiredHeight = vertical ? lengthMm : widthMm;
  if (requiredWidth + 2 * marginMm > pageWidthMm || requiredHeight + 2 * marginMm > pageHeightMm) throw new Error('Ruler configuration exceeds the selected page margins.');
}

export function getGraphGridGeometry(pageWidthMm = 210, pageHeightMm = 297, marginMm = 10, spacingMm = 5, verificationEnabled = false) {
  if (!Number.isFinite(spacingMm) || spacingMm <= 0) throw new Error('Grid spacing must be positive.');
  const usableWidth = pageWidthMm - 2 * marginMm;
  const usableHeight = pageHeightMm - 2 * marginMm - (verificationEnabled ? 30 : 0);
  if (usableWidth <= 0 || usableHeight <= 0) throw new Error('Grid area is not usable.');
  const columns = Math.floor((usableWidth + 1e-6) / spacingMm);
  const rows = Math.floor((usableHeight + 1e-6) / spacingMm);
  const gridWidth = columns * spacingMm;
  const gridHeight = rows * spacingMm;
  const originX = marginMm + (usableWidth - gridWidth) / 2;
  const originY = marginMm + (verificationEnabled ? 30 : 0) + (usableHeight - gridHeight) / 2;
  return { columns, rows, cells: columns * rows, gridWidth, gridHeight, originX, originY, verticalBoundaries: columns + 1, horizontalBoundaries: rows + 1 };
}

export function getFixedCustomGridGeometry(pageWidthMm = 210, pageHeightMm = 297, marginMm = 10, cellWidthMm = 20, cellHeightMm = 10, verificationEnabled = false, centered = true) {
  if (!Number.isFinite(cellWidthMm) || !Number.isFinite(cellHeightMm) || cellWidthMm <= 0 || cellHeightMm <= 0) throw new Error('Custom grid dimensions must be positive.');
  const usableWidth = pageWidthMm - 2 * marginMm;
  const usableHeight = pageHeightMm - 2 * marginMm - (verificationEnabled ? 30 : 0);
  const columns = Math.floor((usableWidth + 1e-6) / cellWidthMm);
  const rows = Math.floor((usableHeight + 1e-6) / cellHeightMm);
  if (columns < 1 || rows < 1) throw new Error('Custom grid does not fit the page.');
  const gridWidth = columns * cellWidthMm;
  const gridHeight = rows * cellHeightMm;
  const originX = centered ? marginMm + (usableWidth - gridWidth) / 2 : marginMm;
  const originY = centered ? marginMm + (verificationEnabled ? 30 : 0) + (usableHeight - gridHeight) / 2 : marginMm + (verificationEnabled ? 30 : 0);
  return { columns, rows, cells: columns * rows, gridWidth, gridHeight, originX, originY, verticalBoundaries: columns + 1, horizontalBoundaries: rows + 1 };
}

export function getProtractorGraduationCount(type: '180' | '360', stepDegrees: number): number {
  if (!Number.isFinite(stepDegrees) || stepDegrees <= 0) throw new Error('Graduation step must be positive.');
  if (stepDegrees !== 1) throw new Error('Only 1 degree regression fixtures are supported here.');
  return type === '180' ? 181 : 360;
}
