import { hexToRgb, type PrintableDocument, type VectorItem } from './vectorPdf';

export type ProtractorType = '180' | '360';
export type ProtractorScale = 'dual' | 'single';
export type PageOrientation = 'portrait' | 'landscape';

export interface ProtractorPageOption { id: string; name: string; widthMm: number; heightMm: number }
export const PROTRACTOR_PAGE_SIZES: ProtractorPageOption[] = [
  { id: 'a6', name: 'A6', widthMm: 105, heightMm: 148 },
  { id: 'a5', name: 'A5', widthMm: 148, heightMm: 210 },
  { id: 'a4', name: 'A4', widthMm: 210, heightMm: 297 },
  { id: 'a3', name: 'A3', widthMm: 297, heightMm: 420 },
  { id: 'a2', name: 'A2', widthMm: 420, heightMm: 594 },
  { id: 'letter', name: 'US Letter', widthMm: 215.9, heightMm: 279.4 },
  { id: 'legal', name: 'US Legal', widthMm: 215.9, heightMm: 355.6 },
  { id: 'tabloid', name: 'Tabloid', widthMm: 279.4, heightMm: 431.8 },
  { id: 'custom', name: 'Custom', widthMm: 210, heightMm: 297 }
];

export interface ProtractorConfig {
  type: ProtractorType;
  diameterMm: number;
  stepDegrees: number;
  scale: ProtractorScale;
  crosshair: boolean;
  cutOutline: boolean;
  paperId: string;
  orientation: PageOrientation;
  customWidthMm: number;
  customHeightMm: number;
  marginMm: number;
  copies: number;
}

export function resolveProtractorPage(config: Pick<ProtractorConfig, 'paperId' | 'orientation' | 'customWidthMm' | 'customHeightMm'>) {
  const option = PROTRACTOR_PAGE_SIZES.find(page => page.id === config.paperId) ?? PROTRACTOR_PAGE_SIZES.find(page => page.id === 'a4')!;
  let width = config.paperId === 'custom' ? config.customWidthMm : option.widthMm;
  let height = config.paperId === 'custom' ? config.customHeightMm : option.heightMm;
  if (!Number.isFinite(width) || !Number.isFinite(height) || width < 20 || height < 20) throw new Error('Paper dimensions must be at least 20 mm.');
  if (config.orientation === 'portrait') [width, height] = [Math.min(width, height), Math.max(width, height)];
  else [width, height] = [Math.max(width, height), Math.min(width, height)];
  return { widthMm: width, heightMm: height, name: option.name };
}

/**
 * Dynamically calculates the maximum supported protractor diameter (in mm)
 * based on paper size, orientation, margins, and required layout space (header, footer, calibration lines).
 */
export function calculateMaxProtractorDiameter(config: Pick<ProtractorConfig, 'paperId' | 'orientation' | 'marginMm' | 'type'> & Partial<Pick<ProtractorConfig, 'customWidthMm' | 'customHeightMm'>>): number {
  const page = resolveProtractorPage({
    paperId: config.paperId,
    orientation: config.orientation,
    customWidthMm: config.customWidthMm ?? 210,
    customHeightMm: config.customHeightMm ?? 297
  });
  const m = Math.max(0, Math.min(50, Number.isFinite(config.marginMm) ? config.marginMm : 10));
  const cx = page.widthMm / 2;
  const cy = page.heightMm / 2;

  if (config.type === '180') {
    // Semicircle extends upwards from cy = H / 2 to cy - R.
    // Horizontal limit: cx - R >= m => R <= cx - m
    const maxRadiusWidth = cx - m;
    // Top limit: Header ends at m + 10 mm. Safe clearance to arc: m + 12 mm.
    // cy - R >= m + 12 => R <= cy - m - 12
    const maxRadiusHeight = cy - m - 12;
    const maxRadius = Math.max(0, Math.min(maxRadiusWidth, maxRadiusHeight));
    return Math.min(280, Math.max(0, Math.floor(maxRadius * 2 * 10) / 10));
  } else {
    // 360° circle extends in all directions from (cx, cy).
    // Horizontal limit: left vertical calibration line sits at x = m + 4 (total width with text ~8.5 mm).
    // Safe clearance to circle: m + 13 mm.
    // cx - R >= m + 13 => R <= cx - m - 13.
    // Right margin: cx + R <= page.widthMm - m => R <= cx - m.
    const maxRadiusWidth = Math.min(cx - m - 13, cx - m);
    // Vertical limit:
    // Top horizontal calibration line is at m + 17 mm (ticks and text m + 11.5 .. m + 19.5).
    // Safe clearance to circle: m + 22 mm.
    // cy - R >= m + 22 => R <= cy - m - 22.
    // Bottom footer is at page.heightMm - m - 2.5 mm. Safe clearance: page.heightMm - m - 7 mm.
    // cy + R <= page.heightMm - m - 7 => R <= page.heightMm / 2 - m - 7.
    const maxRadiusHeight = Math.min(cy - m - 22, cy - m - 7);
    const maxRadius = Math.max(0, Math.min(maxRadiusWidth, maxRadiusHeight));
    return Math.min(280, Math.max(0, Math.floor(maxRadius * 2 * 10) / 10));
  }
}

export function validateProtractorConfig(config: ProtractorConfig) {
  if (config.type !== '180' && config.type !== '360') throw new Error('Choose a 180° or 360° protractor.');
  if (!Number.isFinite(config.marginMm) || config.marginMm < 0 || config.marginMm > 50) throw new Error('Margins must be between 0 mm and 50 mm.');
  if (!Number.isInteger(config.copies) || config.copies < 1 || config.copies > 6) throw new Error('Copies must be between 1 and 6.');
  if (![1, 2, 5, 10, 15, 30].includes(config.stepDegrees)) throw new Error('Choose a supported graduation interval: 1°, 2°, 5°, 10°, 15°, or 30°.');

  const page = resolveProtractorPage(config);
  const maxDiameter = calculateMaxProtractorDiameter(config);

  if (!Number.isFinite(config.diameterMm) || config.diameterMm < 50) {
    throw new Error('Diameter must be at least 50 mm.');
  }
  if (config.diameterMm > maxDiameter) {
    throw new Error(
      `The ${config.diameterMm.toFixed(1)} mm protractor exceeds the maximum supported diameter of ${maxDiameter.toFixed(1)} mm for ${page.name} (${config.orientation}) at ${config.marginMm} mm margins. Reduce diameter to ${maxDiameter.toFixed(1)} mm or select a larger page/smaller margins.`
    );
  }
  return page;
}

function buildPageItems(config: ProtractorConfig, page: { widthMm: number; heightMm: number; name: string }, isWarning = false): VectorItem[] {
  const ink = isWarning ? hexToRgb('#DC2626') : hexToRgb('#111827');
  const olive = isWarning ? hexToRgb('#DC2626') : hexToRgb('#394638');
  const normalInk = hexToRgb('#111827');
  const normalOlive = hexToRgb('#394638');
  const radius = config.diameterMm / 2;
  const cx = page.widthMm / 2;
  const cy = page.heightMm / 2;
  const items: VectorItem[] = [];

  // Header (always respects margin)
  items.push({ type: 'text', x: page.widthMm / 2, y: config.marginMm + 3.2, text: 'SizeVera', sizeMm: 2.5, align: 'center', color: normalOlive, font: 'Helvetica-Bold' });
  items.push({ type: 'text', x: page.widthMm / 2, y: config.marginMm + 7.5, text: `${config.type}° Printable Protractor · Ø ${config.diameterMm.toFixed(1)} mm`, sizeMm: 2.4, align: 'center', color: normalInk });

  // Responsive tick lengths and degree label offsets to ensure readability across all diameters
  const isSmall = radius < 55;
  const majorTick = isSmall ? 6 : 8;
  const mediumTick = isSmall ? 4 : 5;
  const minorTick = isSmall ? 2.5 : 3;

  const labelOffset1 = isSmall ? majorTick + 2.5 : 12;
  const labelOffset2 = isSmall ? labelOffset1 + 5.5 : 19.5;
  const primaryFontSize = isSmall ? 1.7 : radius < 75 ? 2.0 : 2.3;
  const secondaryFontSize = isSmall ? 1.35 : radius < 75 ? 1.6 : 1.9;

  if (config.type === '180') {
    if (config.cutOutline) {
      const arcSegments: string[] = [];
      for (let i = 0; i <= 180; i++) {
        const rad = i * Math.PI / 180;
        const x = cx - radius * Math.cos(rad);
        const y = cy - radius * Math.sin(rad);
        arcSegments.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(6)} ${y.toFixed(6)}`);
      }
      arcSegments.push(`L ${cx - radius} ${cy} Z`);
      items.push({ type: 'path', d: arcSegments.join(' '), stroke: ink, widthMm: 0.35 });
    }
    items.push({ type: 'line', x1: cx - radius, y1: cy, x2: cx + radius, y2: cy, stroke: ink, widthMm: 0.35 });

    for (let deg = 0; deg <= 180; deg += config.stepDegrees) {
      const rad = deg * Math.PI / 180;
      const sx = cx - radius * Math.cos(rad);
      const sy = cy - radius * Math.sin(rad);
      const major = deg % 10 === 0;
      const medium = deg % 5 === 0;
      const length = major ? majorTick : medium ? mediumTick : minorTick;
      const ex = cx - (radius - length) * Math.cos(rad);
      const ey = cy - (radius - length) * Math.sin(rad);
      items.push({ type: 'line', x1: sx, y1: sy, x2: ex, y2: ey, stroke: ink, widthMm: major ? 0.30 : medium ? 0.22 : 0.16 });
      if (major) {
        const innerLabel = String(deg) + '°';
        const r1 = radius - labelOffset1;
        const innerX = cx - r1 * Math.cos(rad);
        const innerY = cy - r1 * Math.sin(rad);
        const endpoint = deg === 0 || deg === 180;
        items.push({
          type: 'text',
          x: innerX,
          y: endpoint ? cy - 4 : innerY + primaryFontSize * 0.4,
          text: innerLabel,
          sizeMm: primaryFontSize,
          align: 'center',
          color: ink
        });
        if (config.scale === 'dual') {
          const outerLabel = String(180 - deg) + '°';
          const r2 = radius - labelOffset2;
          const outerX = cx - r2 * Math.cos(rad);
          const outerY = cy - r2 * Math.sin(rad);
          items.push({
            type: 'text',
            x: outerX,
            y: endpoint ? cy - 4 : outerY + secondaryFontSize * 0.4,
            text: outerLabel,
            sizeMm: secondaryFontSize,
            align: 'center',
            color: olive
          });
        }
      }
    }
  } else {
    // 360° circular protractor
    if (config.cutOutline) items.push({ type: 'circle', cx, cy, radius, stroke: ink, widthMm: 0.35, fill: hexToRgb('#FFFFFF') });
    for (let deg = 0; deg < 360; deg += config.stepDegrees) {
      const rad = deg * Math.PI / 180;
      const sx = cx + radius * Math.cos(rad);
      const sy = cy - radius * Math.sin(rad);
      const major = deg % 10 === 0;
      const medium = deg % 5 === 0;
      const length = major ? majorTick : medium ? mediumTick : minorTick;
      const ex = cx + (radius - length) * Math.cos(rad);
      const ey = cy - (radius - length) * Math.sin(rad);
      items.push({ type: 'line', x1: sx, y1: sy, x2: ex, y2: ey, stroke: ink, widthMm: major ? 0.30 : medium ? 0.22 : 0.16 });
      if (major) {
        const r1 = radius - labelOffset1;
        const lx = cx + r1 * Math.cos(rad);
        const ly = cy - r1 * Math.sin(rad) + primaryFontSize * 0.4;
        items.push({
          type: 'text',
          x: lx,
          y: ly,
          text: deg === 0 ? '0°' : String(deg) + '°',
          sizeMm: primaryFontSize,
          align: 'center',
          color: ink
        });
        if (config.scale === 'dual' && deg > 0) {
          const r2 = radius - labelOffset2;
          const ox = cx + r2 * Math.cos(rad);
          const oy = cy - r2 * Math.sin(rad) + secondaryFontSize * 0.4;
          items.push({
            type: 'text',
            x: ox,
            y: oy,
            text: String(360 - deg) + '°',
            sizeMm: secondaryFontSize,
            align: 'center',
            color: olive
          });
        }
      }
    }
  }

  // Crosshair
  if (config.crosshair) {
    items.push({ type: 'line', x1: cx - radius * 0.10, y1: cy, x2: cx + radius * 0.10, y2: cy, stroke: ink, widthMm: 0.35 });
    items.push({ type: 'line', x1: cx, y1: cy - radius * 0.10, x2: cx, y2: cy + radius * 0.10, stroke: ink, widthMm: 0.35 });
    items.push({ type: 'circle', cx, cy, radius: 1.2, stroke: ink, widthMm: 0.35 });
  }

  // Calibration Lines - positioned strictly outside the protractor without overlapping any markings
  // Omit calibration bars on invalid out-of-bounds warning previews so oversized warning geometry never overlaps them.
  if (!isWarning && config.type === '180') {
    // In 180° mode, the protractor is entirely above cy (y <= cy).
    // Both 50 mm calibration lines are placed cleanly in the bottom half of the page (y > cy).
    const availableBottomSpace = page.heightMm - config.marginMm - 6 - (cy + 6);
    if (availableBottomSpace >= 75) {
      // Stacked vertically centered
      const horizontalX = (page.widthMm - 50) / 2;
      const horizontalY = cy + 18;
      items.push({ type: 'line', x1: horizontalX, y1: horizontalY, x2: horizontalX + 50, y2: horizontalY, stroke: normalInk, widthMm: 0.35 });
      items.push({ type: 'line', x1: horizontalX, y1: horizontalY - 2.5, x2: horizontalX, y2: horizontalY + 2.5, stroke: normalInk, widthMm: 0.35 });
      items.push({ type: 'line', x1: horizontalX + 25, y1: horizontalY - 1.5, x2: horizontalX + 25, y2: horizontalY + 1.5, stroke: normalInk, widthMm: 0.25 });
      items.push({ type: 'line', x1: horizontalX + 50, y1: horizontalY - 2.5, x2: horizontalX + 50, y2: horizontalY + 2.5, stroke: normalInk, widthMm: 0.35 });
      items.push({ type: 'text', x: cx, y: horizontalY - 3.5, text: '50 mm horizontal', sizeMm: 2.0, align: 'center', color: normalInk });

      const verticalX = cx;
      const verticalStart = cy + 28;
      const verticalEnd = verticalStart + 50;
      items.push({ type: 'line', x1: verticalX, y1: verticalStart, x2: verticalX, y2: verticalEnd, stroke: normalInk, widthMm: 0.35 });
      items.push({ type: 'line', x1: verticalX - 2.5, y1: verticalStart, x2: verticalX + 2.5, y2: verticalStart, stroke: normalInk, widthMm: 0.35 });
      items.push({ type: 'line', x1: verticalX - 1.5, y1: verticalStart + 25, x2: verticalX + 1.5, y2: verticalStart + 25, stroke: normalInk, widthMm: 0.25 });
      items.push({ type: 'line', x1: verticalX - 2.5, y1: verticalEnd, x2: verticalX + 2.5, y2: verticalEnd, stroke: normalInk, widthMm: 0.35 });
      items.push({ type: 'text', x: verticalX + 3.5, y: verticalStart + 25, text: '50 mm vertical', sizeMm: 2.0, rotation: -90, color: normalInk });
    } else {
      // Side-by-side below baseline for compact pages (A6, A5 landscape)
      const verticalX = Math.max(config.marginMm + 8, cx - 28);
      const verticalStart = cy + 6;
      const verticalEnd = verticalStart + 50;
      items.push({ type: 'line', x1: verticalX, y1: verticalStart, x2: verticalX, y2: verticalEnd, stroke: normalInk, widthMm: 0.35 });
      items.push({ type: 'line', x1: verticalX - 2.5, y1: verticalStart, x2: verticalX + 2.5, y2: verticalStart, stroke: normalInk, widthMm: 0.35 });
      items.push({ type: 'line', x1: verticalX - 1.5, y1: verticalStart + 25, x2: verticalX + 1.5, y2: verticalStart + 25, stroke: normalInk, widthMm: 0.25 });
      items.push({ type: 'line', x1: verticalX - 2.5, y1: verticalEnd, x2: verticalX + 2.5, y2: verticalEnd, stroke: normalInk, widthMm: 0.35 });
      items.push({ type: 'text', x: verticalX - 3.5, y: verticalStart + 25, text: '50 mm vertical', sizeMm: 2.0, rotation: -90, align: 'center', color: normalInk });

      const horizontalX = Math.min(page.widthMm - config.marginMm - 50, cx + 2);
      const horizontalY = cy + 31;
      items.push({ type: 'line', x1: horizontalX, y1: horizontalY, x2: horizontalX + 50, y2: horizontalY, stroke: normalInk, widthMm: 0.35 });
      items.push({ type: 'line', x1: horizontalX, y1: horizontalY - 2.5, x2: horizontalX, y2: horizontalY + 2.5, stroke: normalInk, widthMm: 0.35 });
      items.push({ type: 'line', x1: horizontalX + 25, y1: horizontalY - 1.5, x2: horizontalX + 25, y2: horizontalY + 1.5, stroke: normalInk, widthMm: 0.25 });
      items.push({ type: 'line', x1: horizontalX + 50, y1: horizontalY - 2.5, x2: horizontalX + 50, y2: horizontalY + 2.5, stroke: normalInk, widthMm: 0.35 });
      items.push({ type: 'text', x: horizontalX + 25, y: horizontalY - 3.5, text: '50 mm horizontal', sizeMm: 2.0, align: 'center', color: normalInk });
    }
  } else if (!isWarning) {
    // 360° circular mode:
    // Horizontal line sits above the circle (below header)
    const horizontalX = (page.widthMm - 50) / 2;
    const horizontalY = config.marginMm + 17;
    items.push({ type: 'line', x1: horizontalX, y1: horizontalY, x2: horizontalX + 50, y2: horizontalY, stroke: normalInk, widthMm: 0.35 });
    items.push({ type: 'line', x1: horizontalX, y1: horizontalY - 2.5, x2: horizontalX, y2: horizontalY + 2.5, stroke: normalInk, widthMm: 0.35 });
    items.push({ type: 'line', x1: horizontalX + 25, y1: horizontalY - 1.5, x2: horizontalX + 25, y2: horizontalY + 1.5, stroke: normalInk, widthMm: 0.25 });
    items.push({ type: 'line', x1: horizontalX + 50, y1: horizontalY - 2.5, x2: horizontalX + 50, y2: horizontalY + 2.5, stroke: normalInk, widthMm: 0.35 });
    items.push({ type: 'text', x: cx, y: horizontalY - 3.5, text: '50 mm horizontal', sizeMm: 2.0, align: 'center', color: normalInk });

    // Vertical line sits to the left of the circle
    const verticalX = config.marginMm + 4;
    const verticalStart = cy - 25;
    const verticalEnd = verticalStart + 50;
    items.push({ type: 'line', x1: verticalX, y1: verticalStart, x2: verticalX, y2: verticalEnd, stroke: normalInk, widthMm: 0.35 });
    items.push({ type: 'line', x1: verticalX - 2.0, y1: verticalStart, x2: verticalX + 2.0, y2: verticalStart, stroke: normalInk, widthMm: 0.35 });
    items.push({ type: 'line', x1: verticalX - 1.2, y1: verticalStart + 25, x2: verticalX + 1.2, y2: verticalStart + 25, stroke: normalInk, widthMm: 0.25 });
    items.push({ type: 'line', x1: verticalX - 2.0, y1: verticalEnd, x2: verticalX + 2.0, y2: verticalEnd, stroke: normalInk, widthMm: 0.35 });
    items.push({ type: 'text', x: verticalX + 3.5, y: verticalStart + 25, text: '50 mm vertical', sizeMm: 2.0, rotation: -90, color: normalInk });
  }

  // Footer instruction - strictly respects bottom margin
  const instruction = 'Print at 100% / Actual Size. Disable Fit to Page. Verify both 50 mm calibration marks before use.';
  items.push({
    type: 'text',
    x: page.widthMm / 2,
    y: page.heightMm - config.marginMm - 2.5,
    text: instruction,
    sizeMm: 2.2,
    align: 'center',
    color: normalInk
  });

  return items;
}

export function buildProtractorDocument(config: ProtractorConfig): PrintableDocument {
  const page = validateProtractorConfig(config);
  const pages: PrintableDocument['pages'] = [];

  for (let copy = 0; copy < config.copies; copy++) {
    const items = buildPageItems(config, page, false);
    pages.push({ widthMm: page.widthMm, heightMm: page.heightMm, orientation: config.orientation, marginsMm: config.marginMm, items });
  }
  return { title: `SizeVera — Printable ${config.type}° Protractor — Ø ${config.diameterMm.toFixed(1)} mm`, pages };
}

/**
 * Builds a preview document even when the selected diameter exceeds bounds,
 * showing the sheet boundaries, margins, and the out-of-bounds protractor in warning style.
 */
export function buildProtractorPreviewDocument(config: ProtractorConfig): { doc: PrintableDocument; isValid: boolean; errorMessage?: string } {
  try {
    const doc = buildProtractorDocument(config);
    return { doc, isValid: true };
  } catch (error) {
    let page: { widthMm: number; heightMm: number; name: string };
    try {
      page = resolveProtractorPage(config);
    } catch {
      page = config.orientation === 'landscape'
        ? { widthMm: 297, heightMm: 210, name: 'A4' }
        : { widthMm: 210, heightMm: 297, name: 'A4' };
    }
    const m = Math.max(0, Math.min(50, Number.isFinite(config.marginMm) ? config.marginMm : 10));
    const items = buildPageItems(config, page, true);

    // Add dashed margin rectangle guide
    items.unshift({
      type: 'rect',
      x: m,
      y: m,
      width: page.widthMm - 2 * m,
      height: page.heightMm - 2 * m,
      stroke: hexToRgb('#EF4444'),
      widthMm: 0.25
    });

    const pages: PrintableDocument['pages'] = [{
      widthMm: page.widthMm,
      heightMm: page.heightMm,
      orientation: config.orientation,
      marginsMm: m,
      items
    }];

    return {
      doc: { title: `SizeVera — Printable ${config.type}° Protractor`, pages },
      isValid: false,
      errorMessage: error instanceof Error ? error.message : 'Invalid protractor configuration.'
    };
  }
}
