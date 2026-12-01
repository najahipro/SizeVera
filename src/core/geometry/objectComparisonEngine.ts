/**
 * SizeVera Object Size Comparison Engine
 *
 * Mathematical and geometric projection engine for multi-object proportional scale comparison.
 * Canonical dimensions are strictly stored and computed in millimeters (mm).
 */

export type ComparisonShape = 'rectangle' | 'square' | 'circle';
export type ComparisonUnit = 'mm' | 'cm' | 'in';
export type LayoutMode = 'side' | 'overlay-center' | 'overlay-corner';

export interface ComparedObject {
  id: number;
  name: string;
  shape: ComparisonShape;
  widthMm: number;    // Diameter for circle, side length for square, width for rectangle
  heightMm: number;   // Diameter for circle, side length for square, height for rectangle
  colorIdx: number;
}

export interface ObjectColor {
  id: string;
  label: string;
  stroke: string;
  fill: string;
  lightFill: string;
}

export const COMPARISON_COLORS: ObjectColor[] = [
  { id: 'blue', label: 'Blue', stroke: '#2563EB', fill: 'rgba(37, 99, 235, 0.08)', lightFill: 'rgba(37, 99, 235, 0.12)' },
  { id: 'teal', label: 'Teal', stroke: '#0D9488', fill: 'rgba(13, 148, 136, 0.08)', lightFill: 'rgba(13, 148, 136, 0.12)' },
  { id: 'amber', label: 'Amber', stroke: '#D97706', fill: 'rgba(217, 119, 6, 0.09)', lightFill: 'rgba(217, 119, 6, 0.13)' },
  { id: 'indigo', label: 'Indigo', stroke: '#4F46E5', fill: 'rgba(79, 70, 229, 0.08)', lightFill: 'rgba(79, 70, 229, 0.12)' }
];

export const MM_PER_CM = 10.0;
export const MM_PER_INCH = 25.4;

export const DEFAULT_COMPARED_OBJECTS: ComparedObject[] = [
  { id: 1, name: 'Smartphone', shape: 'rectangle', widthMm: 71.5, heightMm: 147.6, colorIdx: 0 },
  { id: 2, name: 'Credit Card', shape: 'rectangle', widthMm: 53.98, heightMm: 85.6, colorIdx: 1 },
  { id: 3, name: 'Watch Case', shape: 'circle', widthMm: 44.0, heightMm: 44.0, colorIdx: 2 }
];

export const COMPARISON_PRESETS: Record<string, { name: string; shape: ComparisonShape; widthMm: number; heightMm: number }> = {
  'smartphone': { name: 'Smartphone', shape: 'rectangle', widthMm: 71.5, heightMm: 147.6 },
  'credit-card': { name: 'Credit Card', shape: 'rectangle', widthMm: 53.98, heightMm: 85.6 },
  'watch-44': { name: 'Watch Case', shape: 'circle', widthMm: 44.0, heightMm: 44.0 },
  'a5': { name: 'A5 Paper', shape: 'rectangle', widthMm: 148.0, heightMm: 210.0 },
  'sticky-note': { name: 'Sticky Note', shape: 'square', widthMm: 76.0, heightMm: 76.0 },
  'us-quarter': { name: 'US Quarter', shape: 'circle', widthMm: 24.26, heightMm: 24.26 }
};

/**
 * Escapes plain text for safe DOM/SVG rendering to prevent XSS.
 */
export function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

/**
 * Converts length from millimeters to target display unit.
 */
export function convertFromMm(valMm: number, targetUnit: ComparisonUnit): number {
  if (!Number.isFinite(valMm) || valMm <= 0) return 0;
  switch (targetUnit) {
    case 'mm': return valMm;
    case 'cm': return valMm / MM_PER_CM;
    case 'in': return valMm / MM_PER_INCH;
  }
}

/**
 * Converts length from source unit to canonical millimeters.
 */
export function convertToMm(val: number, sourceUnit: ComparisonUnit): number {
  if (!Number.isFinite(val) || val <= 0) return 0;
  switch (sourceUnit) {
    case 'mm': return val;
    case 'cm': return val * MM_PER_CM;
    case 'in': return val * MM_PER_INCH;
  }
}

/**
 * Calculates physical area in mm².
 */
export function calculateAreaMm2(shape: ComparisonShape, widthMm: number, heightMm: number): number {
  if (widthMm <= 0 || !Number.isFinite(widthMm)) return 0;
  switch (shape) {
    case 'circle': {
      const radius = widthMm / 2;
      return Math.PI * radius * radius;
    }
    case 'square':
      return widthMm * widthMm;
    case 'rectangle': {
      if (heightMm <= 0 || !Number.isFinite(heightMm)) return 0;
      return widthMm * heightMm;
    }
  }
}

/**
 * Calculates area in the target display unit squared.
 */
export function calculateAreaInUnit(shape: ComparisonShape, widthMm: number, heightMm: number, unit: ComparisonUnit): number {
  const w = convertFromMm(widthMm, unit);
  const h = convertFromMm(heightMm, unit);
  if (shape === 'circle') {
    const r = w / 2;
    return Math.PI * r * r;
  }
  if (shape === 'square') {
    return w * w;
  }
  return w * h;
}

/**
 * Calculates comparison statistics relative to a baseline object.
 */
export interface ComparisonStats {
  widthDiffPct: number;
  heightDiffPct: number;
  areaDiffPct: number;
  areaRatioPct: number;
}

export function compareObjects(target: ComparedObject, baseline: ComparedObject): ComparisonStats {
  const baseArea = calculateAreaMm2(baseline.shape, baseline.widthMm, baseline.heightMm);
  const targetArea = calculateAreaMm2(target.shape, target.widthMm, target.heightMm);

  const baseW = baseline.widthMm;
  const targetW = target.widthMm;
  const baseH = baseline.shape === 'rectangle' ? baseline.heightMm : baseline.widthMm;
  const targetH = target.shape === 'rectangle' ? target.heightMm : target.widthMm;

  const widthDiffPct = baseW > 0 ? ((targetW / baseW) - 1) * 100 : 0;
  const heightDiffPct = baseH > 0 ? ((targetH / baseH) - 1) * 100 : 0;
  const areaRatioPct = baseArea > 0 ? (targetArea / baseArea) * 100 : 100;
  const areaDiffPct = areaRatioPct - 100;

  return {
    widthDiffPct: Math.round(widthDiffPct * 10) / 10,
    heightDiffPct: Math.round(heightDiffPct * 10) / 10,
    areaDiffPct: Math.round(areaDiffPct * 10) / 10,
    areaRatioPct: Math.round(areaRatioPct * 10) / 10
  };
}

/**
 * Rotates a rectangular object 90 degrees by swapping width and height.
 */
export function rotateObject(obj: ComparedObject): ComparedObject {
  if (obj.shape !== 'rectangle') return { ...obj };
  return {
    ...obj,
    widthMm: obj.heightMm,
    heightMm: obj.widthMm
  };
}

/**
 * Layout calculation for SVG visualization canvas.
 */
export interface ObjectLayoutItem {
  id: number;
  name: string;
  shape: ComparisonShape;
  color: ObjectColor;
  widthPx: number;
  heightPx: number;
  x: number;
  y: number;
  areaMm2: number;
  isTiny: boolean; // True if proportional size is < 6px (needs auxiliary visibility indicator)
}

export interface ComparisonLayoutResult {
  scale: number; // pixels per millimeter
  baselineY: number;
  items: ObjectLayoutItem[];
}

export function calculateComparisonLayout(
  objects: ComparedObject[],
  layoutMode: LayoutMode,
  canvasWidth: number = 820,
  canvasHeight: number = 420
): ComparisonLayoutResult {
  if (!objects || objects.length === 0) {
    return { scale: 1, baselineY: 350, items: [] };
  }

  const baselineY = Math.min(canvasHeight - 64, 356);

  // Compute effective width & height in mm for each object
  const normalized = objects.map(o => {
    const effW = Math.max(0.1, Number.isFinite(o.widthMm) ? o.widthMm : 0.1);
    const effH = o.shape === 'rectangle'
      ? Math.max(0.1, Number.isFinite(o.heightMm) ? o.heightMm : 0.1)
      : effW;
    return {
      ...o,
      effW,
      effH,
      area: calculateAreaMm2(o.shape, effW, effH)
    };
  });

  const maxH = Math.max(...normalized.map(o => o.effH));
  const gapMm = layoutMode === 'side' ? 24 : 0; // 24mm physical gap equivalent
  const totalWMm = layoutMode === 'side'
    ? normalized.reduce((sum, o) => sum + o.effW, 0) + (gapMm * (normalized.length - 1))
    : Math.max(...normalized.map(o => o.effW));

  // Determine available bounding box inside SVG canvas (leaving room for labels and baseline)
  const availW = canvasWidth - 140; // 70px margin each side
  const availH = baselineY - 70;    // Top margin of 70px for dimension lines

  // Single common scale factor across all objects (pixels per mm)
  const scale = Math.min(availW / Math.max(totalWMm, 1), availH / Math.max(maxH, 1));
  const gapPx = gapMm * scale;

  if (layoutMode === 'side') {
    const totalRenderedW = normalized.reduce((sum, o) => sum + (o.effW * scale), 0) + (gapPx * (normalized.length - 1));
    let curX = (canvasWidth - totalRenderedW) / 2;

    const items: ObjectLayoutItem[] = normalized.map(o => {
      const wPx = o.effW * scale;
      const hPx = o.effH * scale;
      const y = baselineY - hPx;
      const color = COMPARISON_COLORS[o.colorIdx % COMPARISON_COLORS.length];
      const isTiny = wPx < 6 || hPx < 6;

      const item: ObjectLayoutItem = {
        id: o.id,
        name: o.name,
        shape: o.shape,
        color,
        widthPx: wPx,
        heightPx: hPx,
        x: curX,
        y,
        areaMm2: o.area,
        isTiny
      };

      curX += wPx + gapPx;
      return item;
    });

    return { scale, baselineY, items };
  }

  // Overlay modes: Sort objects from largest area to smallest so smaller shapes render in front
  const sorted = [...normalized].sort((a, b) => b.area - a.area);
  const maxWPx = Math.max(...sorted.map(o => o.effW * scale));
  const cornerX = (canvasWidth - maxWPx) / 2;

  const items: ObjectLayoutItem[] = sorted.map(o => {
    const wPx = o.effW * scale;
    const hPx = o.effH * scale;
    const color = COMPARISON_COLORS[o.colorIdx % COMPARISON_COLORS.length];
    const isTiny = wPx < 6 || hPx < 6;

    let x = cornerX;
    if (layoutMode === 'overlay-center') {
      x = (canvasWidth - wPx) / 2;
    }

    const y = baselineY - hPx;

    return {
      id: o.id,
      name: o.name,
      shape: o.shape,
      color,
      widthPx: wPx,
      heightPx: hPx,
      x,
      y,
      areaMm2: o.area,
      isTiny
    };
  });

  return { scale, baselineY, items };
}
