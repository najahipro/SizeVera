import { RING_SIZE_TABLE, RING_SYSTEM_LABELS, type RingSizeEntry, type RingSystemKey } from '../data/ringSizeRegistry';
import { hexToRgb, type PrintableDocument, type PrintablePage, type VectorItem } from './vectorPdf';

export const RING_SIZER_PAGE_SIZES = [
  { id: 'a2', name: 'A2', widthMm: 420, heightMm: 594 },
  { id: 'a3', name: 'A3', widthMm: 297, heightMm: 420 },
  { id: 'a4', name: 'A4', widthMm: 210, heightMm: 297 },
  { id: 'a5', name: 'A5', widthMm: 148, heightMm: 210 },
  { id: 'a6', name: 'A6', widthMm: 105, heightMm: 148 },
  { id: 'letter', name: 'US Letter', widthMm: 215.9, heightMm: 279.4 },
  { id: 'legal', name: 'US Legal', widthMm: 215.9, heightMm: 355.6 },
  { id: 'tabloid', name: 'Tabloid', widthMm: 279.4, heightMm: 431.8 },
  { id: 'custom', name: 'Custom', widthMm: 210, heightMm: 297 }
] as const;

export type RingSizerMode = 'circles' | 'strip';
export type RingSizerIncrement = 0.5 | 1;
export type RingSizerOrientation = 'portrait' | 'landscape';

export interface RingSizerConfig {
  mode: RingSizerMode;
  system: RingSystemKey;
  minSize: string;
  maxSize: string;
  increment: RingSizerIncrement;
  paperId: string;
  orientation: RingSizerOrientation;
  customWidth: number;
  customHeight: number;
  margin: number;
}

interface ResolvedPaper {
  id: string;
  name: string;
  widthMm: number;
  heightMm: number;
}

function resolvePaper(config: RingSizerConfig): ResolvedPaper {
  const definition = RING_SIZER_PAGE_SIZES.find(page => page.id === config.paperId);
  if (!definition) throw new Error('Choose a supported paper size.');
  let widthMm = config.paperId === 'custom' ? config.customWidth : definition.widthMm;
  let heightMm = config.paperId === 'custom' ? config.customHeight : definition.heightMm;
  if (!Number.isFinite(widthMm) || !Number.isFinite(heightMm) || widthMm < 20 || heightMm < 20 || widthMm > 1000 || heightMm > 1000) {
    throw new Error('Paper dimensions must be between 20 mm and 1,000 mm.');
  }
  if (config.orientation === 'landscape') [widthMm, heightMm] = [Math.max(widthMm, heightMm), Math.min(widthMm, heightMm)];
  else [widthMm, heightMm] = [Math.min(widthMm, heightMm), Math.max(widthMm, heightMm)];
  return { id: config.paperId, name: definition.name, widthMm, heightMm };
}

function selectEntries(config: RingSizerConfig): RingSizeEntry[] {
  if (config.increment !== 0.5 && config.increment !== 1) throw new Error('Choose a supported half-size or whole-size increment.');
  const labels = RING_SIZE_TABLE.map(entry => entry[config.system]);
  const start = labels.findIndex(label => label.toLowerCase() === config.minSize.trim().toLowerCase());
  const end = labels.findIndex(label => label.toLowerCase() === config.maxSize.trim().toLowerCase());
  if (start < 0 || end < 0) throw new Error(`Choose ring sizes listed in the ${RING_SYSTEM_LABELS[config.system]} size table.`);
  if (end < start) throw new Error('Minimum size must not be greater than maximum size.');
  const interval = config.increment === 0.5 ? 1 : 2;
  if ((end - start) % interval !== 0) throw new Error('The selected range does not land on the chosen increment. Adjust a range endpoint or choose half sizes.');
  return RING_SIZE_TABLE.slice(start, end + 1).filter((_, index) => index % interval === 0);
}

function addHeader(items: VectorItem[], widthMm: number, heightMm: number, margin: number, system: RingSystemKey, mode: RingSizerMode, page: number, pages: number) {
  const ink = hexToRgb('#111827');
  const calibrationX = margin + 0.2;
  items.push({ type: 'text', x: margin, y: margin + 5, text: 'SizeVera', sizeMm: 2.4, color: ink, font: 'Helvetica-Bold' });
  items.push({ type: 'text', x: margin, y: margin + 10, text: mode === 'circles' ? 'Printable Ring Size Circles' : 'Printable Ring Sizing Strip', sizeMm: 3, color: ink, font: 'Helvetica-Bold' });
  items.push({ type: 'text', x: margin, y: margin + 14, text: RING_SYSTEM_LABELS[system], sizeMm: 1.9, color: ink });
  items.push({ type: 'line', x1: calibrationX, y1: margin + 18, x2: calibrationX + 50, y2: margin + 18, stroke: ink, widthMm: 0.35 });
  items.push({ type: 'line', x1: calibrationX, y1: margin + 16, x2: calibrationX, y2: margin + 20, stroke: ink, widthMm: 0.35 });
  items.push({ type: 'line', x1: calibrationX + 25, y1: margin + 16, x2: calibrationX + 25, y2: margin + 20, stroke: ink, widthMm: 0.35 });
  items.push({ type: 'line', x1: calibrationX + 50, y1: margin + 16, x2: calibrationX + 50, y2: margin + 20, stroke: ink, widthMm: 0.35 });
  items.push({ type: 'text', x: calibrationX + 25, y: margin + 23, text: '50 mm horizontal', sizeMm: 1.6, color: ink, align: 'center' });
  const verticalX = mode === 'strip' ? widthMm - margin - 2.5 : margin + 2.5;
  const verticalStart = margin + 35;
  items.push({ type: 'line', x1: verticalX, y1: verticalStart, x2: verticalX, y2: verticalStart + 50, stroke: ink, widthMm: 0.35 });
  for (const y of [verticalStart, verticalStart + 25, verticalStart + 50]) {
    items.push({ type: 'line', x1: verticalX - 2, y1: y, x2: verticalX + 2, y2: y, stroke: ink, widthMm: 0.35 });
  }
  const verticalLabelX = mode === 'strip' ? verticalX - 3 : margin + 4;
  items.push({ type: 'text', x: verticalLabelX, y: verticalStart + 25, text: '50 mm vertical', sizeMm: 1.4, color: ink, rotation: -90 });
  items.push({ type: 'text', x: widthMm / 2, y: margin + 29, text: `Page ${page} of ${pages} · ${widthMm} × ${heightMm} mm · ${margin} mm margins`, sizeMm: 1.4, color: ink, align: 'center' });
}

function addFooter(items: VectorItem[], widthMm: number, heightMm: number, margin: number) {
  const ink = hexToRgb('#111827');
  const center = widthMm / 2;
  items.push({ type: 'text', x: center, y: heightMm - margin - 6, text: 'Print at 100% / Actual Size. Disable Fit to Page.', sizeMm: 1.6, color: ink, align: 'center', font: 'Helvetica-Bold' });
  items.push({ type: 'text', x: center, y: heightMm - margin - 3, text: 'Verify the printed calibration marks before use.', sizeMm: 1.6, color: ink, align: 'center' });
}

function buildCirclePages(config: RingSizerConfig, paper: ResolvedPaper, entries: RingSizeEntry[]): PrintablePage[] {
  const margin = config.margin;
  const maxDiameter = Math.max(...entries.map(entry => entry.diamMm));
  const usableWidth = paper.widthMm - 2 * margin;
  const firstRowY = margin + 35;
  const footerTop = paper.heightMm - margin - 10;
  const rowHeight = maxDiameter + 11;
  if (usableWidth < maxDiameter + 2 || footerTop - firstRowY < rowHeight) {
    throw new Error('The selected page and margins do not leave enough printable space for a ring circle.');
  }

  const columns = Math.max(1, Math.min(6, Math.floor(usableWidth / (maxDiameter + 13))));
  const columnWidth = usableWidth / columns;
  const rowsPerPage = Math.floor((footerTop - firstRowY) / rowHeight);
  if (rowsPerPage < 1) throw new Error('The selected page and margins do not leave enough printable space for a ring circle.');
  const capacity = columns * rowsPerPage;
  const pageCount = Math.ceil(entries.length / capacity);
  const pages: PrintablePage[] = [];
  const ink = hexToRgb('#111827');
  const instructions = "Place ring flat; align its inside edge with the printed circle's outside edge.";

  for (let pageIndex = 0; pageIndex < pageCount; pageIndex++) {
    const items: VectorItem[] = [];
    addHeader(items, paper.widthMm, paper.heightMm, margin, config.system, 'circles', pageIndex + 1, pageCount);
    const pageEntries = entries.slice(pageIndex * capacity, (pageIndex + 1) * capacity);
    pageEntries.forEach((entry, localIndex) => {
      const column = localIndex % columns;
      const row = Math.floor(localIndex / columns);
      const cx = margin + columnWidth * (column + 0.5);
      const cy = firstRowY + row * rowHeight + maxDiameter / 2;
      const strokeWidth = 0.25;
      const radius = entry.diamMm / 2 - strokeWidth / 2;
      if (cx - entry.diamMm / 2 < margin - 1e-6 || cx + entry.diamMm / 2 > paper.widthMm - margin + 1e-6) {
        throw new Error('The selected page width is too small for the requested ring circles.');
      }
      items.push({ type: 'circle', cx, cy, radius, stroke: ink, widthMm: strokeWidth });
      items.push({ type: 'text', x: cx, y: cy + entry.diamMm / 2 + 3, text: `${config.system.toUpperCase()} ${entry[config.system]}`, sizeMm: 2, color: ink, align: 'center', font: 'Helvetica-Bold' });
      items.push({ type: 'text', x: cx, y: cy + entry.diamMm / 2 + 6, text: `Inner Ø ${entry.diamMm.toFixed(2)} mm`, sizeMm: 1.7, color: ink, align: 'center' });
    });
    items.push({ type: 'text', x: margin, y: paper.heightMm - margin - 13, text: instructions, sizeMm: 1.55, color: ink });
    addFooter(items, paper.widthMm, paper.heightMm, margin);
    pages.push({ widthMm: paper.widthMm, heightMm: paper.heightMm, orientation: 'portrait', marginsMm: margin, items });
  }
  return pages;
}

function buildStripPage(config: RingSizerConfig, paper: ResolvedPaper, entries: RingSizeEntry[]): PrintablePage {
  const margin = config.margin;
  const maxCircumference = Math.max(...entries.map(entry => entry.circMm));
  const stripLength = 7 + maxCircumference + 3;
  const stripHeight = 12;
  const ink = hexToRgb('#111827');
  const items: VectorItem[] = [];
  addHeader(items, paper.widthMm, paper.heightMm, margin, config.system, 'strip', 1, 1);
  const top = margin + 60;
  const usableWidth = paper.widthMm - 2 * margin;
  const horizontal = stripLength <= usableWidth;
  const availableLongSide = horizontal ? paper.widthMm : paper.heightMm;
  if (stripLength > availableLongSide - 2 * margin) {
    throw new Error('The selected page and margins are too small for the requested circumference strip.');
  }

  const stripX = horizontal ? margin + (usableWidth - stripLength) / 2 : margin + 2;
  const stripY = horizontal ? top : top + (paper.heightMm - margin - 12 - top - stripLength) / 2;
  if (stripY < margin + 30 || (!horizontal && stripY + stripLength > paper.heightMm - margin - 12)) {
    throw new Error('The selected page and margins are too small for the requested circumference strip.');
  }

  if (horizontal) {
    items.push({ type: 'rect', x: stripX, y: stripY, width: stripLength, height: stripHeight, stroke: ink, widthMm: 0.3 });
    const slotX = stripX + 7;
    items.push({ type: 'line', x1: slotX, y1: stripY + 1, x2: slotX, y2: stripY + stripHeight - 1, stroke: ink, widthMm: 0.45, dash: [1, 0.7] });
    items.push({ type: 'text', x: slotX, y: stripY - 1, text: 'ALIGN ZERO', sizeMm: 1.5, color: ink, align: 'center', font: 'Helvetica-Bold' });
    const end = Math.ceil(maxCircumference * 2) / 2;
    for (let value = 0.5; value <= end; value += 0.5) {
      const x = slotX + value;
      const major = Math.abs(value % 5) < 1e-6;
      const medium = Math.abs(value % 1) < 1e-6;
      const tickLength = major ? 5 : medium ? 3.5 : 2;
      items.push({ type: 'line', x1: x, y1: stripY, x2: x, y2: stripY + tickLength, stroke: ink, widthMm: 0.2 });
      if (major) items.push({ type: 'text', x, y: stripY + stripHeight + 2, text: String(value), sizeMm: 1.3, color: ink, align: 'center' });
    }
    entries.forEach((entry, index) => {
      const x = slotX + entry.circMm;
      items.push({ type: 'line', x1: x, y1: stripY, x2: x, y2: stripY + stripHeight, stroke: ink, widthMm: 0.35 });
      const laneY = stripY + stripHeight + 3 + (index % 4) * 2.5;
      items.push({ type: 'line', x1: x, y1: stripY + stripHeight, x2: x, y2: laneY - 0.8, stroke: ink, widthMm: 0.12 });
      items.push({ type: 'text', x, y: laneY, text: String(index + 1), sizeMm: 1.3, color: ink, align: 'center', font: 'Helvetica-Bold' });
    });
    const legendTop = stripY + stripHeight + 16;
    items.push({ type: 'text', x: paper.widthMm / 2, y: legendTop - 2, text: 'Circumference graduations in mm; match the number at the slot to the size key below.', sizeMm: 1.5, color: ink, align: 'center' });
    const columns = paper.heightMm < 170 ? 4 : 2;
    const rows = Math.ceil(entries.length / columns);
    if (legendTop + rows * 4 > paper.heightMm - margin - 12) {
      throw new Error('The selected page and margins leave insufficient room for the strip size key.');
    }
    entries.forEach((entry, index) => {
      const column = Math.floor(index / rows);
      const row = index % rows;
      const x = margin + column * usableWidth / columns;
      items.push({ type: 'text', x, y: legendTop + row * 4, text: `${index + 1}. ${config.system.toUpperCase()} ${entry[config.system]} · ${entry.circMm.toFixed(2)} mm`, sizeMm: 1.6, color: ink });
    });
  } else {
    const stripXVertical = stripX;
    const stripYVertical = stripY;
    items.push({ type: 'rect', x: stripXVertical, y: stripYVertical, width: stripHeight, height: stripLength, stroke: ink, widthMm: 0.3 });
    const slotY = stripYVertical + 7;
    items.push({ type: 'line', x1: stripXVertical + 1, y1: slotY, x2: stripXVertical + stripHeight - 1, y2: slotY, stroke: ink, widthMm: 0.45, dash: [1, 0.7] });
    items.push({ type: 'text', x: stripXVertical + stripHeight / 2, y: slotY - 1, text: 'ALIGN ZERO', sizeMm: 1.5, color: ink, align: 'center' });
    const end = Math.ceil(maxCircumference * 2) / 2;
    for (let value = 0.5; value <= end; value += 0.5) {
      const y = slotY + value;
      const major = Math.abs(value % 5) < 1e-6;
      const medium = Math.abs(value % 1) < 1e-6;
      const tickLength = major ? 5 : medium ? 3.5 : 2;
      items.push({ type: 'line', x1: stripXVertical, y1: y, x2: stripXVertical + tickLength, y2: y, stroke: ink, widthMm: 0.2 });
      if (major) items.push({ type: 'text', x: stripXVertical + stripHeight + 1, y: y + 0.5, text: String(value), sizeMm: 1.3, color: ink });
    }
    entries.forEach((entry, index) => {
      const y = slotY + entry.circMm;
      items.push({ type: 'line', x1: stripXVertical, y1: y, x2: stripXVertical + stripHeight, y2: y, stroke: ink, widthMm: 0.35 });
      items.push({ type: 'text', x: stripXVertical + stripHeight / 2, y: y + 0.5, text: String(index + 1), sizeMm: 1.3, color: ink, align: 'center' });
    });
    const legendX = stripXVertical + stripHeight + 5;
    const legendTop = stripYVertical;
    if (legendX + 40 > paper.widthMm - margin || legendTop + entries.length * 3.5 > paper.heightMm - margin - 12) {
      throw new Error('The selected page and margins leave insufficient room for the strip size key.');
    }
    entries.forEach((entry, index) => {
      items.push({ type: 'text', x: legendX, y: legendTop + (index + 1) * 3.5, text: `${index + 1}. ${config.system.toUpperCase()} ${entry[config.system]} · ${entry.circMm.toFixed(2)} mm`, sizeMm: 1.5, color: ink });
    });
  }
  items.push({ type: 'text', x: margin, y: paper.heightMm - margin - 15, text: 'Cut out the strip. Wrap snugly around the finger and align zero at the overlap.', sizeMm: 1.55, color: ink });
  items.push({ type: 'text', x: margin, y: paper.heightMm - margin - 12, text: 'Read the numbered circumference mark at zero, then find its size in the key.', sizeMm: 1.55, color: ink });
  items.push({ type: 'text', x: paper.widthMm / 2, y: paper.heightMm - margin - 9, text: 'Check fit with a jeweler; paper, placement, and band width affect results.', sizeMm: 1.5, color: ink, align: 'center' });
  addFooter(items, paper.widthMm, paper.heightMm, margin);
  return { widthMm: paper.widthMm, heightMm: paper.heightMm, orientation: 'portrait', marginsMm: margin, items };
}

export function buildRingSizerDocument(config: RingSizerConfig): PrintableDocument {
  if (!Number.isFinite(config.margin) || config.margin < 0 || config.margin > 50) throw new Error('Margins must be between 0 mm and 50 mm.');
  const paper = resolvePaper(config);
  if (paper.widthMm <= config.margin * 2 || paper.heightMm <= config.margin * 2) throw new Error('Margins leave no printable area on the selected page.');
  if (paper.widthMm - config.margin * 2 < 50.4) throw new Error('The printable area must be at least 50.4 mm wide for the 50 mm calibration mark.');
  if (paper.heightMm - config.margin * 2 < 36) throw new Error('The selected page and margins leave insufficient room for the title and calibration marks.');
  const entries = selectEntries(config);
  const pages = config.mode === 'circles'
    ? buildCirclePages(config, paper, entries)
    : [buildStripPage(config, paper, entries)];
  return { title: `SizeVera Printable Ring ${config.mode === 'circles' ? 'Size Circles' : 'Sizing Strip'} - ${RING_SYSTEM_LABELS[config.system]}`, pages };
}
