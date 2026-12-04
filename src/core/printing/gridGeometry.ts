import { hexToRgb, type PrintableDocument, type VectorItem } from './vectorPdf';

export type GridUnit = 'mm' | 'cm' | 'in';
export type GridMode = 'square' | 'engineering' | 'dot' | 'isometric' | 'cartesian';
export type CustomGridMode = 'spacing' | 'count' | 'exact';
export type Alignment = 'start' | 'center';

export interface PageSizeOption { id: string; name: string; widthMm: number; heightMm: number }

export const GRID_PAGE_SIZES: PageSizeOption[] = [
  { id: 'a0', name: 'A0', widthMm: 841, heightMm: 1189 },
  { id: 'a1', name: 'A1', widthMm: 594, heightMm: 841 },
  { id: 'a2', name: 'A2', widthMm: 420, heightMm: 594 },
  { id: 'a3', name: 'A3', widthMm: 297, heightMm: 420 },
  { id: 'a4', name: 'A4', widthMm: 210, heightMm: 297 },
  { id: 'a5', name: 'A5', widthMm: 148, heightMm: 210 },
  { id: 'a6', name: 'A6', widthMm: 105, heightMm: 148 },
  { id: 'letter', name: 'US Letter', widthMm: 215.9, heightMm: 279.4 },
  { id: 'legal', name: 'US Legal', widthMm: 215.9, heightMm: 355.6 },
  { id: 'arch-c', name: 'Architectural C', widthMm: 457.2, heightMm: 609.6 },
  { id: 'arch-d', name: 'Architectural D', widthMm: 609.6, heightMm: 914.4 },
  { id: 'arch-e', name: 'Architectural E', widthMm: 914.4, heightMm: 1219.2 },
  { id: 'custom', name: 'Custom', widthMm: 210, heightMm: 297 },
];

export interface GraphSettings {
  paperId: string; orientation: 'portrait' | 'landscape'; customWidth: number; customHeight: number;
  margin: number; mode: GridMode; spacingX: number; spacingY: number; unit: GridUnit;
  lineWeight: number; majorEvery: number; gridColor: string; backgroundColor: string;
  inkSaver: boolean; showRulers: boolean; copies: number;
}

export interface CustomSettings {
  paperId: string; orientation: 'portrait' | 'landscape'; customWidth: number; customHeight: number;
  margin: number; mode: CustomGridMode; spacingX: number; spacingY: number; unit: GridUnit;
  columns: number; rows: number; gridWidth: number; gridHeight: number; alignment: Alignment;
  lineWeight: number; gridColor: string; backgroundColor: string; inkSaver: boolean;
  showRulers: boolean; border: boolean; copies: number;
}

export const UNIT_TO_MM: Record<GridUnit, number> = { mm: 1, cm: 10, in: 25.4 };

export function displayToMm(value: number, unit: GridUnit): number {
  if (!Number.isFinite(value)) throw new Error('Enter a finite numeric value.');
  return value * UNIT_TO_MM[unit];
}

export function mmToDisplay(valueMm: number, unit: GridUnit): number {
  return valueMm / UNIT_TO_MM[unit];
}

export function resolvePage(paperId: string, customWidth: number, customHeight: number, orientation: 'portrait' | 'landscape') {
  const option = GRID_PAGE_SIZES.find(item => item.id === paperId) || GRID_PAGE_SIZES.find(item => item.id === 'a4')!;
  let width = paperId === 'custom' ? customWidth : option.widthMm;
  let height = paperId === 'custom' ? customHeight : option.heightMm;
  if (!Number.isFinite(width) || !Number.isFinite(height) || width < 20 || height < 20) throw new Error('Paper dimensions must be at least 20 mm.');
  if (orientation === 'portrait' && width > height) [width, height] = [height, width];
  if (orientation === 'landscape' && width < height) [width, height] = [width, height];
  // Canonicalize after intentional orientation selection.
  if (orientation === 'landscape') [width, height] = [Math.max(width, height), Math.min(width, height)];
  if (orientation === 'portrait') [width, height] = [Math.min(width, height), Math.max(width, height)];
  return { widthMm: width, heightMm: height, name: option.name };
}

export function clampGridWeight(weight: number): number {
  if (!Number.isFinite(weight) || weight < 0.1 || weight > 2) throw new Error('Line thickness must be between 0.1 mm and 2 mm.');
  return weight;
}

function line(items: VectorItem[], x1: number, y1: number, x2: number, y2: number, color: string, widthMm: number, dash?: number[]) {
  items.push({ type: 'line', x1, y1, x2, y2, stroke: hexToRgb(color), widthMm, dash });
}

function clipLineToRect(
  x1: number, y1: number, x2: number, y2: number,
  minX: number, minY: number, maxX: number, maxY: number
): [number, number, number, number] | null {
  const dx = x2 - x1;
  const dy = y2 - y1;
  let t0 = 0;
  let t1 = 1;
  const checks: [number, number][] = [
    [-dx, x1 - minX],
    [dx, maxX - x1],
    [-dy, y1 - minY],
    [dy, maxY - y1],
  ];
  for (const [p, q] of checks) {
    if (Math.abs(p) < 1e-12) {
      if (q < 0) return null;
    } else {
      const t = q / p;
      if (p < 0) {
        if (t > t1) return null;
        if (t > t0) t0 = t;
      } else {
        if (t < t0) return null;
        if (t < t1) t1 = t;
      }
    }
  }
  return [x1 + t0 * dx, y1 + t0 * dy, x1 + t1 * dx, y1 + t1 * dy];
}

function text(items: VectorItem[], x: number, y: number, value: string, color = '#111827') {
  items.push({ type: 'text', x, y, text: value, sizeMm: 2.1, align: 'center', color: hexToRgb(color), font: 'Helvetica-Bold' });
}

export function addEdgeRulers(items: VectorItem[], width: number, height: number, unit: GridUnit) {
  const ink = '#111827';
  const band = 10;
  items.push({ type: 'rect', x: 0, y: 0, width, height: band, fill: hexToRgb('#F1F5F9'), stroke: hexToRgb('#64748B'), widthMm: 0.25 });
  items.push({ type: 'rect', x: 0, y: 0, width: band, height, fill: hexToRgb('#F1F5F9'), stroke: hexToRgb('#64748B'), widthMm: 0.25 });
  const tickMm = unit === 'in' ? 25.4 : unit === 'cm' ? 10 : 10;
  for (let position = 0; position <= width + 1e-6; position += tickMm) {
    const major = position % (unit === 'in' ? 25.4 : 10) < 1e-6;
    line(items, position, 0, position, major ? 6 : 3.5, ink, 0.2);
    if (major) text(items, position, 7.8, unit === 'in' ? String(Math.round(position / 25.4)) : String(Math.round(position)));
  }
  for (let position = 0; position <= height + 1e-6; position += tickMm) {
    const major = position % (unit === 'in' ? 25.4 : 10) < 1e-6;
    line(items, 0, position, major ? 6 : 3.5, position, ink, 0.2);
  }
}

export function buildGraphDocument(settings: GraphSettings): PrintableDocument {
  if (!Number.isFinite(settings.margin) || settings.margin < 0 || settings.margin > 50) throw new Error('Margins must be between 0 mm and 50 mm.');
  const spacingX = displayToMm(settings.spacingX, settings.unit);
  const spacingY = displayToMm(settings.spacingY, settings.unit);
  if (spacingX < 0.25 || spacingY < 0.25 || spacingX > 100 || spacingY > 100) throw new Error('Grid spacing must be between 0.25 and 100 mm.');
  const weight = clampGridWeight(settings.lineWeight);
  if (!Number.isFinite(settings.copies) || settings.copies < 1 || settings.copies > 20) throw new Error('Copies must be between 1 and 20.');
  const page = resolvePage(settings.paperId, settings.customWidth, settings.customHeight, settings.orientation);
  const rulerInset = settings.showRulers ? 10 : 0;
  const usableX = page.widthMm - 2 * settings.margin - rulerInset;
  const usableY = page.heightMm - 2 * settings.margin - rulerInset;
  if (usableX < spacingX || usableY < spacingY) throw new Error('The selected grid spacing does not fit the printable area.');

  const items: VectorItem[] = [];
  if (settings.backgroundColor) items.push({ type: 'rect', x: 0, y: 0, width: page.widthMm, height: page.heightMm, fill: hexToRgb(settings.backgroundColor) });
  const majorColor = settings.inkSaver ? '#64748B' : settings.gridColor;
  const minorColor = settings.inkSaver ? '#CBD5E1' : settings.gridColor;
  const x0 = settings.margin + rulerInset;
  const y0 = settings.margin + rulerInset;
  const columns = Math.floor((usableX + 1e-6) / spacingX);
  const rows = Math.floor((usableY + 1e-6) / spacingY);
  const originX = x0 + (usableX - columns * spacingX) / 2;
  const originY = y0 + (usableY - rows * spacingY) / 2;

  if (settings.mode === 'dot') {
    for (let row = 0; row <= rows; row++) for (let column = 0; column <= columns; column++) {
      items.push({ type: 'circle', cx: originX + column * spacingX, cy: originY + row * spacingY, radius: Math.max(0.18, weight / 2), fill: hexToRgb(minorColor) });
    }
  } else if (settings.mode === 'isometric') {
    const dx = spacingX * Math.cos(Math.PI / 6);
    const dy = spacingY * 0.5;
    const minX = x0;
    const minY = y0;
    const maxX = x0 + usableX;
    const maxY = y0 + usableY;
    const isoCols = Math.ceil(usableX / dx) + 2;
    const isoRows = Math.ceil(usableY / dy) + 2;
    for (let col = 0; col <= isoCols; col++) {
      const vx = minX + col * dx;
      if (vx <= maxX + 1e-6) {
        line(items, vx, minY, vx, maxY, minorColor, weight);
      }
    }
    for (let index = -isoCols - isoRows; index <= isoCols + isoRows; index++) {
      const c1 = clipLineToRect(minX, minY + index * dy, maxX, minY + index * dy - (maxX - minX) * (dy / dx), minX, minY, maxX, maxY);
      if (c1) line(items, c1[0], c1[1], c1[2], c1[3], minorColor, weight);
      const c2 = clipLineToRect(minX, minY + index * dy, maxX, minY + index * dy + (maxX - minX) * (dy / dx), minX, minY, maxX, maxY);
      if (c2) line(items, c2[0], c2[1], c2[2], c2[3], minorColor, weight);
    }
  } else {
    for (let column = 0; column <= columns; column++) {
      const x = originX + column * spacingX;
      const major = settings.mode === 'engineering' && column % Math.max(1, settings.majorEvery) === 0;
      line(items, x, originY, x, originY + rows * spacingY, major ? majorColor : minorColor, major ? Math.max(weight, weight * 1.5) : weight);
    }
    for (let row = 0; row <= rows; row++) {
      const y = originY + row * spacingY;
      const major = settings.mode === 'engineering' && row % Math.max(1, settings.majorEvery) === 0;
      line(items, originX, y, originX + columns * spacingX, y, major ? majorColor : minorColor, major ? Math.max(weight, weight * 1.5) : weight);
    }
    if (settings.mode === 'cartesian') {
      line(items, originX + columns * spacingX / 2, originY, originX + columns * spacingX / 2, originY + rows * spacingY, majorColor, Math.max(weight, weight * 1.5));
      line(items, originX, originY + rows * spacingY / 2, originX + columns * spacingX, originY + rows * spacingY / 2, majorColor, Math.max(weight, weight * 1.5));
    }
  }
  if (settings.showRulers) addEdgeRulers(items, page.widthMm, page.heightMm, settings.unit);

  const pages = Array.from({ length: settings.copies }, () => ({ widthMm: page.widthMm, heightMm: page.heightMm, orientation: settings.orientation, marginsMm: settings.margin, items: [...items] }));
  return { title: `Graph Paper — ${page.name}`, pages };
}

export function buildCustomGridDocument(settings: CustomSettings): PrintableDocument {
  if (!Number.isFinite(settings.margin) || settings.margin < 0 || settings.margin > 50) throw new Error('Margins must be between 0 mm and 50 mm.');
  const weight = clampGridWeight(settings.lineWeight);
  if (!Number.isFinite(settings.copies) || settings.copies < 1 || settings.copies > 20) throw new Error('Copies must be between 1 and 20.');
  const page = resolvePage(settings.paperId, settings.customWidth, settings.customHeight, settings.orientation);
  const rulerInset = settings.showRulers ? 10 : 0;
  const usableWidth = page.widthMm - 2 * settings.margin - rulerInset;
  const usableHeight = page.heightMm - 2 * settings.margin - rulerInset;
  let columns = 1; let rows = 1; let gridWidth = 0; let gridHeight = 0;

  if (settings.mode === 'spacing') {
    const cw = displayToMm(settings.spacingX, settings.unit);
    const ch = displayToMm(settings.spacingY, settings.unit);
    if (cw < 0.25 || ch < 0.25 || cw > 200 || ch > 200) throw new Error('Custom cell spacing must be between 0.25 mm and 200 mm.');
    columns = Math.floor((usableWidth + 1e-6) / cw);
    rows = Math.floor((usableHeight + 1e-6) / ch);
    gridWidth = columns * cw;
    gridHeight = rows * ch;
  } else if (settings.mode === 'count') {
    if (!Number.isInteger(settings.columns) || !Number.isInteger(settings.rows) || settings.columns < 1 || settings.rows < 1 || settings.columns > 100 || settings.rows > 150) throw new Error('Rows and columns must be within supported limits.');
    columns = settings.columns; rows = settings.rows;
    gridWidth = usableWidth; gridHeight = usableHeight;
  } else {
    const gwMm = displayToMm(settings.gridWidth, settings.unit);
    const ghMm = displayToMm(settings.gridHeight, settings.unit);
    const cwMm = displayToMm(settings.spacingX, settings.unit);
    const chMm = displayToMm(settings.spacingY, settings.unit);
    if (gwMm < 1 || ghMm < 1 || cwMm <= 0 || chMm <= 0) throw new Error('Exact grid dimensions must be positive.');
    const columnsFloat = gwMm / cwMm;
    const rowsFloat = ghMm / chMm;
    const roundedCols = Math.max(1, Math.round(columnsFloat));
    const roundedRows = Math.max(1, Math.round(rowsFloat));
    const colErrMm = Math.abs(gwMm - roundedCols * cwMm);
    const rowErrMm = Math.abs(ghMm - roundedRows * chMm);
    if ((Math.abs(columnsFloat - roundedCols) > 0.015 && colErrMm > 0.15) || (Math.abs(rowsFloat - roundedRows) > 0.015 && rowErrMm > 0.15)) {
      throw new Error('Exact grid dimensions must divide evenly by cell dimensions.');
    }
    columns = roundedCols;
    rows = roundedRows;
    gridWidth = gwMm;
    gridHeight = ghMm;
  }
  if (columns < 1 || rows < 1 || gridWidth <= 0 || gridHeight <= 0) throw new Error('Grid does not fit the selected printable area.');
  if (gridWidth > usableWidth + 1e-6 || gridHeight > usableHeight + 1e-6) throw new Error('Grid dimensions exceed the printable area.');

  const originX = settings.alignment === 'center' ? settings.margin + rulerInset + (usableWidth - gridWidth) / 2 : settings.margin + rulerInset;
  const originY = settings.alignment === 'center' ? settings.margin + rulerInset + (usableHeight - gridHeight) / 2 : settings.margin + rulerInset;
  const cw = gridWidth / columns;
  const ch = gridHeight / rows;
  const items: VectorItem[] = [];
  if (settings.backgroundColor) items.push({ type: 'rect', x: 0, y: 0, width: page.widthMm, height: page.heightMm, fill: hexToRgb(settings.backgroundColor) });
  const gridColor = settings.inkSaver ? '#CBD5E1' : settings.gridColor;
  const startCol = settings.border ? 0 : 1;
  const endCol = settings.border ? columns : columns - 1;
  const startRow = settings.border ? 0 : 1;
  const endRow = settings.border ? rows : rows - 1;
  for (let column = startCol; column <= endCol; column++) {
    const isOuter = column === 0 || column === columns;
    line(items, originX + column * cw, originY, originX + column * cw, originY + gridHeight, gridColor, isOuter ? Math.max(weight, weight * 1.35) : weight);
  }
  for (let row = startRow; row <= endRow; row++) {
    const isOuter = row === 0 || row === rows;
    line(items, originX, originY + row * ch, originX + gridWidth, originY + row * ch, gridColor, isOuter ? Math.max(weight, weight * 1.35) : weight);
  }
  if (settings.showRulers) addEdgeRulers(items, page.widthMm, page.heightMm, settings.unit);
  const pages = Array.from({ length: settings.copies }, () => ({ widthMm: page.widthMm, heightMm: page.heightMm, orientation: settings.orientation, marginsMm: settings.margin, items: [...items] }));
  return { title: `Custom Grid — ${page.name}`, pages };
}

export function buildCalibrationDocument(): PrintableDocument {
  const page = { widthMm: 215.9, heightMm: 279.4, orientation: 'portrait' as const, marginsMm: 10, items: [] as VectorItem[] };
  const ink = hexToRgb('#111827');
  page.items.push({ type: 'text', x: 107.95, y: 25, text: 'Print at 100% / Actual Size', sizeMm: 5, align: 'center', color: ink, font: 'Helvetica-Bold' });
  page.items.push({ type: 'text', x: 107.95, y: 34, text: 'Disable Fit to Page. Measure both squares with a ruler.', sizeMm: 3, align: 'center', color: ink });
  page.items.push({ type: 'rect', x: 55, y: 65, width: 25.4, height: 25.4, stroke: ink, widthMm: 0.35 });
  page.items.push({ type: 'text', x: 67.7, y: 97, text: '25.4 mm / 1 inch', sizeMm: 2.5, align: 'center', color: ink });
  page.items.push({ type: 'rect', x: 98, y: 65, width: 50, height: 50, stroke: ink, widthMm: 0.35 });
  page.items.push({ type: 'text', x: 123, y: 120, text: '50 mm', sizeMm: 2.5, align: 'center', color: ink });
  return { title: 'SizeVera Print Calibration', pages: [page] };
}
