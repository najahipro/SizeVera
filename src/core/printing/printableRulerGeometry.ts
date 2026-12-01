import { GRID_PAGE_SIZES } from './gridGeometry';
import { hexToRgb, type PrintableDocument, type VectorItem } from './vectorPdf';

export type RulerScale = 'metric' | 'imperial' | 'dual';
export type RulerOrientation = 'horizontal' | 'vertical';
export type PageOrientation = 'portrait' | 'landscape';

export interface PrintableRulerConfig {
  lengthMm: number;
  widthMm: number;
  metricStepMm: number;
  scale: RulerScale;
  rulerOrientation: RulerOrientation;
  paperId: string;
  pageOrientation: PageOrientation;
  customWidthMm: number;
  customHeightMm: number;
  marginMm: number;
  copies: number;
}

export interface RulerPaperSize {
  id: string;
  name: string;
  widthMm: number;
  heightMm: number;
}

const rulerPaperIds = ['a2', 'a3', 'a4', 'a5', 'a6', 'letter', 'legal', 'tabloid', 'custom'] as const;
const tabloid: RulerPaperSize = { id: 'tabloid', name: 'Tabloid', widthMm: 279.4, heightMm: 431.8 };

export const RULER_PAPER_SIZES: RulerPaperSize[] = rulerPaperIds.map((id) => {
  if (id === 'tabloid') return tabloid;
  const paper = GRID_PAGE_SIZES.find((candidate) => candidate.id === id);
  if (!paper) throw new Error(`Missing shared paper size: ${id}`);
  return paper;
});

const CALIBRATION_AREA_MM = 60;
const COPY_GAP_MM = 8;
const INCH_MM = 25.4;
const INCH_SUBDIVISIONS = 16;
const ink = hexToRgb('#111827');
const blue = hexToRgb('#2563EB');
const muted = hexToRgb('#64748B');

interface ResolvedPaper extends RulerPaperSize {}

function assertFiniteRange(value: number, label: string, minimum: number, maximum: number): void {
  if (!Number.isFinite(value) || value < minimum || value > maximum) {
    throw new Error(`${label} must be between ${minimum} and ${maximum} mm.`);
  }
}

function resolvePaper(config: PrintableRulerConfig): ResolvedPaper {
  const definition = RULER_PAPER_SIZES.find((candidate) => candidate.id === config.paperId);
  if (!definition) throw new Error('Choose a supported paper size.');

  let widthMm = config.paperId === 'custom' ? config.customWidthMm : definition.widthMm;
  let heightMm = config.paperId === 'custom' ? config.customHeightMm : definition.heightMm;
  if (config.paperId === 'custom') {
    assertFiniteRange(widthMm, 'Custom paper width', 20, 1000);
    assertFiniteRange(heightMm, 'Custom paper height', 20, 1000);
  }

  if (config.pageOrientation === 'landscape') {
    [widthMm, heightMm] = [Math.max(widthMm, heightMm), Math.min(widthMm, heightMm)];
  } else {
    [widthMm, heightMm] = [Math.min(widthMm, heightMm), Math.max(widthMm, heightMm)];
  }

  return { ...definition, widthMm, heightMm };
}

function validateConfig(config: PrintableRulerConfig): ResolvedPaper {
  assertFiniteRange(config.lengthMm, 'Ruler length', 1, 1000);
  assertFiniteRange(config.widthMm, 'Ruler width', 12, 100);
  if (config.scale !== 'metric' && config.scale !== 'imperial' && config.scale !== 'dual') {
    throw new Error('Choose Metric, Imperial, or Dual scale.');
  }
  if (config.rulerOrientation !== 'horizontal' && config.rulerOrientation !== 'vertical') {
    throw new Error('Choose a ruler orientation.');
  }
  if (config.pageOrientation !== 'portrait' && config.pageOrientation !== 'landscape') {
    throw new Error('Choose a paper orientation.');
  }
  if (![0.5, 1, 5].includes(config.metricStepMm)) {
    throw new Error('Choose a supported metric graduation step.');
  }
  if (config.scale === 'dual' && config.widthMm < 24) {
    throw new Error('Dual scale requires a ruler width of at least 24 mm.');
  }
  assertFiniteRange(config.marginMm, 'Page margin', 0, 50);
  if (!Number.isInteger(config.copies) || config.copies < 1 || config.copies > 10) {
    throw new Error('Copies must be a whole number between 1 and 10.');
  }

  const paper = resolvePaper(config);
  const rulerWidth = config.rulerOrientation === 'horizontal' ? config.lengthMm : config.widthMm;
  const rulerHeight = config.rulerOrientation === 'horizontal' ? config.widthMm : config.lengthMm;
  const usableWidth = paper.widthMm - config.marginMm * 2;
  const usableHeight = paper.heightMm - config.marginMm * 2 - CALIBRATION_AREA_MM;
  if (rulerWidth > usableWidth || rulerHeight > usableHeight) {
    throw new Error('The ruler does not fit within the selected paper margins and calibration area. Choose larger paper, reduce the ruler dimensions, or change its orientation.');
  }
  return paper;
}

function addMetricScale(items: VectorItem[], config: PrintableRulerConfig, x: number, y: number): void {
  const horizontal = config.rulerOrientation === 'horizontal';
  const rulerLength = config.lengthMm;
  const rulerWidth = config.widthMm;
  const divisions = Math.floor((rulerLength + 1e-8) / config.metricStepMm);
  for (let index = 0; index <= divisions; index++) {
    const positionMm = index * config.metricStepMm;
    const major = Math.abs(positionMm / 10 - Math.round(positionMm / 10)) < 1e-7;
    const medium = Math.abs(positionMm / 5 - Math.round(positionMm / 5)) < 1e-7;
    const tickLength = major ? 12 : medium ? 8 : 4;
    if (horizontal) {
      items.push({ type: 'line', x1: x + positionMm, y1: y, x2: x + positionMm, y2: y + tickLength, stroke: ink, widthMm: major ? 0.32 : 0.22 });
      if (major) {
        const labelX = positionMm < 1e-7 ? x + 2.5 : positionMm > rulerLength - 1e-7 ? x + rulerLength - 2.5 : x + positionMm;
        const align = positionMm < 1e-7 ? 'left' : positionMm > rulerLength - 1e-7 ? 'right' : 'center';
        items.push({ type: 'text', x: labelX, y: y + Math.min(rulerWidth - 2, 15), text: String(Math.round(positionMm / 10)), sizeMm: 2.2, align, color: ink });
      }
    } else {
      const metricTickLength = Math.min(tickLength, rulerWidth * 0.42);
      items.push({ type: 'line', x1: x, y1: y + positionMm, x2: x + metricTickLength, y2: y + positionMm, stroke: ink, widthMm: major ? 0.32 : 0.22 });
      if (major) {
        const labelX = config.scale === 'dual' ? x + rulerWidth * 0.34 : x + rulerWidth / 2;
        const labelY = positionMm < 1e-7 ? y + 2 : positionMm > rulerLength - 1e-7 ? y + rulerLength - 2 : y + positionMm;
        items.push({ type: 'text', x: labelX, y: labelY, text: String(Math.round(positionMm / 10)), sizeMm: 2.2, align: 'center', color: ink, rotation: -90 });
      }
    }
  }
}

function addImperialScale(items: VectorItem[], config: PrintableRulerConfig, x: number, y: number): void {
  const horizontal = config.rulerOrientation === 'horizontal';
  const rulerLength = config.lengthMm;
  const rulerWidth = config.widthMm;
  const subdivisionMm = INCH_MM / INCH_SUBDIVISIONS;
  const divisions = Math.floor((rulerLength + 1e-8) / subdivisionMm);
  for (let index = 0; index <= divisions; index++) {
    const positionMm = index * subdivisionMm;
    const major = index % INCH_SUBDIVISIONS === 0;
    const medium = index % (INCH_SUBDIVISIONS / 2) === 0;
    const quarter = index % (INCH_SUBDIVISIONS / 4) === 0;
    const tickLength = major ? 12 : medium ? 9 : quarter ? 6 : 3;
    if (horizontal) {
      items.push({ type: 'line', x1: x + positionMm, y1: y + rulerWidth, x2: x + positionMm, y2: y + rulerWidth - tickLength, stroke: blue, widthMm: major ? 0.32 : 0.22 });
      if (major) {
        const labelX = positionMm < 1e-7 ? x + 2.5 : positionMm > rulerLength - 1e-7 ? x + rulerLength - 2.5 : x + positionMm;
        const align = positionMm < 1e-7 ? 'left' : positionMm > rulerLength - 1e-7 ? 'right' : 'center';
        items.push({ type: 'text', x: labelX, y: y + rulerWidth - Math.min(rulerWidth - 2, 15) + 2.2, text: String(index / INCH_SUBDIVISIONS), sizeMm: 2.2, align, color: ink });
      }
    } else {
      const imperialTickLength = Math.min(tickLength, rulerWidth * 0.42);
      items.push({ type: 'line', x1: x + rulerWidth, y1: y + positionMm, x2: x + rulerWidth - imperialTickLength, y2: y + positionMm, stroke: blue, widthMm: major ? 0.32 : 0.22 });
      if (major) {
        const labelX = config.scale === 'dual' ? x + rulerWidth * 0.68 : x + rulerWidth / 2;
        const labelY = positionMm < 1e-7 ? y + 2 : positionMm > rulerLength - 1e-7 ? y + rulerLength - 2 : y + positionMm;
        items.push({ type: 'text', x: labelX, y: labelY, text: String(index / INCH_SUBDIVISIONS), sizeMm: 2.2, align: 'center', color: ink, rotation: -90 });
      }
    }
  }
}

function addRuler(items: VectorItem[], config: PrintableRulerConfig, x: number, y: number): void {
  const horizontal = config.rulerOrientation === 'horizontal';
  const width = horizontal ? config.lengthMm : config.widthMm;
  const height = horizontal ? config.widthMm : config.lengthMm;
  items.push({ type: 'rect', x, y, width, height, stroke: ink, widthMm: 0.35 });
  if (config.scale !== 'imperial') addMetricScale(items, config, x, y);
  if (config.scale !== 'metric') addImperialScale(items, config, x, y);

  if (horizontal) {
    if (config.scale !== 'imperial') items.push({ type: 'text', x: x + 2, y: y + height - 2, text: 'cm', sizeMm: 1.8, color: ink });
    if (config.scale !== 'metric') items.push({ type: 'text', x: x + width - 2, y: y + height - 2, text: 'in', sizeMm: 1.8, align: 'right', color: blue });
  } else {
    if (config.scale !== 'imperial') items.push({ type: 'text', x: x + width * (config.scale === 'dual' ? 0.34 : 0.5), y: y + height - 4, text: 'cm', sizeMm: 1.8, align: 'center', color: ink, rotation: -90 });
    if (config.scale !== 'metric') items.push({ type: 'text', x: x + width * (config.scale === 'dual' ? 0.68 : 0.5), y: y + height - 4, text: 'in', sizeMm: 1.8, align: 'center', color: blue, rotation: -90 });
  }
}

function addCalibrationAndInstructions(items: VectorItem[], page: ResolvedPaper, marginMm: number): void {
  const x = marginMm + 2;
  const top = page.heightMm - marginMm - CALIBRATION_AREA_MM + 3;
  const horizontalY = top + 5;
  const verticalX = marginMm + 56;
  items.push({ type: 'line', x1: x, y1: horizontalY, x2: x + 50, y2: horizontalY, stroke: muted, widthMm: 0.35 });
  items.push({ type: 'line', x1: x, y1: horizontalY - 2, x2: x, y2: horizontalY + 2, stroke: muted, widthMm: 0.35 });
  items.push({ type: 'line', x1: x + 25, y1: horizontalY - 2, x2: x + 25, y2: horizontalY + 2, stroke: muted, widthMm: 0.35 });
  items.push({ type: 'line', x1: x + 50, y1: horizontalY - 2, x2: x + 50, y2: horizontalY + 2, stroke: muted, widthMm: 0.35 });
  items.push({ type: 'text', x: x + 25, y: horizontalY - 2.5, text: '50 mm horizontal', sizeMm: 1.7, align: 'center', color: muted });
  items.push({ type: 'line', x1: verticalX, y1: horizontalY, x2: verticalX, y2: horizontalY + 50, stroke: muted, widthMm: 0.35 });
  items.push({ type: 'line', x1: verticalX - 2, y1: horizontalY, x2: verticalX + 2, y2: horizontalY, stroke: muted, widthMm: 0.35 });
  items.push({ type: 'line', x1: verticalX - 2, y1: horizontalY + 25, x2: verticalX + 2, y2: horizontalY + 25, stroke: muted, widthMm: 0.35 });
  items.push({ type: 'line', x1: verticalX - 2, y1: horizontalY + 50, x2: verticalX + 2, y2: horizontalY + 50, stroke: muted, widthMm: 0.35 });
  items.push({ type: 'text', x: verticalX + 3.5, y: horizontalY + 25, text: '50 mm vertical', sizeMm: 1.7, color: muted, rotation: -90 });
  items.push({ type: 'text', x: page.widthMm / 2, y: page.heightMm - marginMm - 5, text: 'Print at 100% / Actual Size. Disable Fit to Page.', sizeMm: 2, align: 'center', color: ink, font: 'Helvetica-Bold' });
  items.push({ type: 'text', x: page.widthMm / 2, y: page.heightMm - marginMm - 2, text: 'Verify the printed calibration marks before use.', sizeMm: 1.8, align: 'center', color: ink });
  items.push({ type: 'text', x: page.widthMm - marginMm, y: page.heightMm - marginMm - 2, text: 'SizeVera', sizeMm: 1.8, align: 'right', color: muted, font: 'Helvetica-Bold' });
}

export function buildPrintableRulerDocument(config: PrintableRulerConfig): PrintableDocument {
  const paper = validateConfig(config);
  const horizontal = config.rulerOrientation === 'horizontal';
  const rulerWidth = horizontal ? config.lengthMm : config.widthMm;
  const rulerHeight = horizontal ? config.widthMm : config.lengthMm;
  const bodyX = config.marginMm;
  const bodyY = config.marginMm;
  const bodyWidth = paper.widthMm - config.marginMm * 2;
  const bodyHeight = paper.heightMm - config.marginMm * 2 - CALIBRATION_AREA_MM;
  const columns = Math.floor((bodyWidth + COPY_GAP_MM) / (rulerWidth + COPY_GAP_MM));
  const rows = Math.floor((bodyHeight + COPY_GAP_MM) / (rulerHeight + COPY_GAP_MM));
  const copiesPerPage = columns * rows;
  if (copiesPerPage < 1) {
    throw new Error('The ruler does not fit within the selected paper margins and calibration area. Choose larger paper, reduce the ruler dimensions, or change its orientation.');
  }

  const pageCount = Math.ceil(config.copies / copiesPerPage);
  const pages: PrintableDocument['pages'] = [];
  let copyIndex = 0;
  for (let pageIndex = 0; pageIndex < pageCount; pageIndex++) {
    const items: VectorItem[] = [];
    const copiesOnPage = Math.min(copiesPerPage, config.copies - copyIndex);
    const columnsOnPage = Math.min(columns, copiesOnPage);
    const rowsOnPage = Math.ceil(copiesOnPage / columnsOnPage);
    const usedWidth = columnsOnPage * rulerWidth + (columnsOnPage - 1) * COPY_GAP_MM;
    const usedHeight = rowsOnPage * rulerHeight + (rowsOnPage - 1) * COPY_GAP_MM;
    const startX = bodyX + (bodyWidth - usedWidth) / 2;
    const startY = bodyY + (bodyHeight - usedHeight) / 2;

    for (let localIndex = 0; localIndex < copiesOnPage; localIndex++) {
      const column = localIndex % columnsOnPage;
      const row = Math.floor(localIndex / columnsOnPage);
      addRuler(items, config, startX + column * (rulerWidth + COPY_GAP_MM), startY + row * (rulerHeight + COPY_GAP_MM));
      copyIndex++;
    }
    addCalibrationAndInstructions(items, paper, config.marginMm);
    items.push({ type: 'text', x: paper.widthMm / 2, y: config.marginMm + 4, text: `Page ${pageIndex + 1} of ${pageCount} · ${paper.widthMm} × ${paper.heightMm} mm · ${config.marginMm} mm margin`, sizeMm: 1.8, align: 'center', color: muted });
    pages.push({
      widthMm: paper.widthMm,
      heightMm: paper.heightMm,
      orientation: config.pageOrientation,
      marginsMm: config.marginMm,
      items
    });
  }

  return { title: 'Printable Ruler — SizeVera', pages };
}