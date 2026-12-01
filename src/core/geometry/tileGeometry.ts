/**
 * SizeVera Tile Layout & Surface Geometry Engine
 *
 * Supports:
 * - Surface dimensions (width, length)
 * - Tile dimensions (width, length) with 0° / 90° orientation
 * - Grout joint width
 * - Perimeter boundary gap (strictly validated, usable area must be > 0)
 * - Straight grid layout with Edge-aligned or Centered alignment
 * - Accurate full tile vs cut/partial tile classification
 * - Area-based vs Conservative Layout tile requirement estimation
 * - Box and cost calculations
 */

export interface SurfaceDimensions {
  widthMm: number;
  lengthMm: number;
}

export interface TileDimensions {
  widthMm: number;
  lengthMm: number;
}

export type TileAlignment = 'edge' | 'center';

export interface TileLayoutInputs {
  surfaceWidthMm: number;
  surfaceLengthMm: number;
  tileWidthMm: number;
  tileLengthMm: number;
  groutWidthMm: number;
  perimeterGapMm: number;
  alignment: TileAlignment;
  rotated90: boolean;
  wastagePercent: number;
  tilesPerBox: number;
  pricePerBox: number;
}

export interface AxisTilePlacement {
  count: number;
  fullCount: number;
  cutCount: number;
  positions: {
    index: number;
    startMm: number;
    sizeMm: number;
    isCut: boolean;
  }[];
}

export interface TileLayoutResult {
  isValid: boolean;
  validationError?: string;
  usableWidthMm: number;
  usableLengthMm: number;
  effectiveTileWidthMm: number;
  effectiveTileLengthMm: number;
  columnsCount: number;
  rowsCount: number;
  totalPositions: number;
  fullTilesCount: number;
  cutTilesCount: number;
  pureAreaTilesCount: number;
  areaEstimateTiles: number;
  conservativeEstimateTiles: number;
  boxesNeededArea: number;
  boxesNeededConservative: number;
  totalCostArea: number;
  totalCostConservative: number;
  surfaceAreaM2: number;
  tileAreaM2: number;
  xAxis: AxisTilePlacement;
  yAxis: AxisTilePlacement;
}

/**
 * Solves tile placement along a single 1D axis.
 * Usable length = surface - 2 * gap.
 * Pitch = tile + grout.
 */
export function solveAxisTiles(
  usableMm: number,
  tileMm: number,
  groutMm: number,
  alignment: TileAlignment
): AxisTilePlacement {
  if (usableMm <= 0 || tileMm <= 0) {
    return { count: 0, fullCount: 0, cutCount: 0, positions: [] };
  }

  const pitch = tileMm + groutMm;
  const positions: { index: number; startMm: number; sizeMm: number; isCut: boolean }[] = [];

  if (alignment === 'edge') {
    // Aligned to start (0 to usableMm)
    let current = 0;
    let idx = 0;
    while (current < usableMm) {
      const remaining = usableMm - current;
      const size = Math.min(tileMm, remaining);
      const isCut = (size < tileMm - 0.001);
      positions.push({
        index: idx,
        startMm: current,
        sizeMm: size,
        isCut
      });
      idx++;
      current += size + groutMm;
    }
  } else {
    // Centered alignment: symmetric layout from center
    // Find how many tiles fit and center them
    const center = usableMm / 2;
    // Test centered on tile or centered on grout:
    // Standard approach: center a tile if count is odd, center joint if count is even
    const rawTiles = (usableMm + groutMm) / pitch;
    const tileCount = Math.ceil(rawTiles);

    // Total span of whole tiles + grouts
    const totalSpan = tileCount * tileMm + (tileCount - 1) * groutMm;
    const offset = (usableMm - totalSpan) / 2;

    for (let i = 0; i < tileCount; i++) {
      const tileNominalStart = offset + i * pitch;
      const tileNominalEnd = tileNominalStart + tileMm;

      const clippedStart = Math.max(0, tileNominalStart);
      const clippedEnd = Math.min(usableMm, tileNominalEnd);

      if (clippedEnd > clippedStart) {
        const size = clippedEnd - clippedStart;
        const isCut = (size < tileMm - 0.001);
        positions.push({
          index: i,
          startMm: clippedStart,
          sizeMm: size,
          isCut
        });
      }
    }
  }

  const fullCount = positions.filter(p => !p.isCut).length;
  const cutCount = positions.filter(p => p.isCut).length;

  return {
    count: positions.length,
    fullCount,
    cutCount,
    positions
  };
}

export function calculateTileLayout(inputs: TileLayoutInputs): TileLayoutResult {
  const {
    surfaceWidthMm,
    surfaceLengthMm,
    tileWidthMm,
    tileLengthMm,
    groutWidthMm,
    perimeterGapMm,
    alignment,
    rotated90,
    wastagePercent,
    tilesPerBox,
    pricePerBox
  } = inputs;

  const effTileW = rotated90 ? tileLengthMm : tileWidthMm;
  const effTileL = rotated90 ? tileWidthMm : tileLengthMm;

  const usableW = surfaceWidthMm - 2 * perimeterGapMm;
  const usableL = surfaceLengthMm - 2 * perimeterGapMm;

  const surfaceAreaM2 = (surfaceWidthMm * surfaceLengthMm) / 1_000_000;
  const tileAreaM2 = (effTileW * effTileL) / 1_000_000;

  if (surfaceWidthMm <= 0 || surfaceLengthMm <= 0 || effTileW <= 0 || effTileL <= 0) {
    return createEmptyResult('Surface and tile dimensions must be greater than zero.');
  }

  if (perimeterGapMm < 0) {
    return createEmptyResult('Perimeter gap cannot be negative.');
  }

  if (usableW <= 0 || usableL <= 0) {
    return createEmptyResult(
      `Perimeter gap (${perimeterGapMm} mm on each side) exceeds or equals surface dimensions, leaving no usable tiling area.`
    );
  }

  const xAxis = solveAxisTiles(usableW, effTileW, groutWidthMm, alignment);
  const yAxis = solveAxisTiles(usableL, effTileL, groutWidthMm, alignment);

  const columnsCount = xAxis.count;
  const rowsCount = yAxis.count;
  const totalPositions = columnsCount * rowsCount;

  // A tile position is full if and only if both its X and Y slices are full
  const fullTilesCount = xAxis.fullCount * yAxis.fullCount;
  const cutTilesCount = totalPositions - fullTilesCount;

  // Pure area tiles count (ideal surface area / single tile area)
  const pureAreaTilesCount = tileAreaM2 > 0 ? surfaceAreaM2 / tileAreaM2 : 0;

  // Method 1: Area estimate (pure count + wastage)
  const areaEstimateTiles = Math.ceil(pureAreaTilesCount * (1 + wastagePercent / 100));

  // Method 2: Conservative layout estimate (every cut piece is assumed to use 1 whole tile + wastage)
  const conservativeEstimateTiles = Math.ceil(totalPositions * (1 + wastagePercent / 100));

  const safeTilesPerBox = Math.max(1, tilesPerBox);
  const boxesNeededArea = Math.ceil(areaEstimateTiles / safeTilesPerBox);
  const boxesNeededConservative = Math.ceil(conservativeEstimateTiles / safeTilesPerBox);

  const totalCostArea = boxesNeededArea * pricePerBox;
  const totalCostConservative = boxesNeededConservative * pricePerBox;

  return {
    isValid: true,
    usableWidthMm: usableW,
    usableLengthMm: usableL,
    effectiveTileWidthMm: effTileW,
    effectiveTileLengthMm: effTileL,
    columnsCount,
    rowsCount,
    totalPositions,
    fullTilesCount,
    cutTilesCount,
    pureAreaTilesCount,
    areaEstimateTiles,
    conservativeEstimateTiles,
    boxesNeededArea,
    boxesNeededConservative,
    totalCostArea,
    totalCostConservative,
    surfaceAreaM2,
    tileAreaM2,
    xAxis,
    yAxis
  };
}

function createEmptyResult(error: string): TileLayoutResult {
  return {
    isValid: false,
    validationError: error,
    usableWidthMm: 0,
    usableLengthMm: 0,
    effectiveTileWidthMm: 0,
    effectiveTileLengthMm: 0,
    columnsCount: 0,
    rowsCount: 0,
    totalPositions: 0,
    fullTilesCount: 0,
    cutTilesCount: 0,
    pureAreaTilesCount: 0,
    areaEstimateTiles: 0,
    conservativeEstimateTiles: 0,
    boxesNeededArea: 0,
    boxesNeededConservative: 0,
    totalCostArea: 0,
    totalCostConservative: 0,
    surfaceAreaM2: 0,
    tileAreaM2: 0,
    xAxis: { count: 0, fullCount: 0, cutCount: 0, positions: [] },
    yAxis: { count: 0, fullCount: 0, cutCount: 0, positions: [] }
  };
}
