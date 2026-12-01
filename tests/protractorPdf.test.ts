import { describe, expect, it } from 'vitest';
import { PDFArray, PDFDocument, PDFRawStream, StandardFonts, decodePDFRawStream } from 'pdf-lib';
import {
  buildProtractorDocument,
  buildProtractorPreviewDocument,
  calculateMaxProtractorDiameter,
  PROTRACTOR_PAGE_SIZES,
  type ProtractorConfig
} from '../src/core/printing/protractorGeometry';
import { generateVectorPdf, mmToPdfPoints, type PrintablePage, type VectorItem } from '../src/core/printing/vectorPdf';

const regressionCases: { config: ProtractorConfig; page: [number, number]; marks: number }[] = [
  {
    config: { type: '180', diameterMm: 150, stepDegrees: 1, scale: 'dual', crosshair: true, cutOutline: true, paperId: 'a4', orientation: 'portrait', customWidthMm: 210, customHeightMm: 297, marginMm: 10, copies: 1 },
    page: [210, 297],
    marks: 181
  },
  {
    config: { type: '360', diameterMm: 100, stepDegrees: 5, scale: 'single', crosshair: true, cutOutline: true, paperId: 'a4', orientation: 'landscape', customWidthMm: 210, customHeightMm: 297, marginMm: 15, copies: 1 },
    page: [297, 210],
    marks: 72
  }
];

function decodeHexText(hex: string) {
  const bytes = Uint8Array.from(hex.match(/.{2}/g) ?? [], byte => Number.parseInt(byte, 16));
  return new TextDecoder('windows-1252').decode(bytes);
}

function itemBounds(item: VectorItem, page: PrintablePage, fontWidths: Map<string, number>) {
  if (item.type === 'line') {
    const halfStroke = item.widthMm / 2;
    return {
      left: Math.min(item.x1, item.x2) - halfStroke,
      right: Math.max(item.x1, item.x2) + halfStroke,
      top: Math.min(item.y1, item.y2) - halfStroke,
      bottom: Math.max(item.y1, item.y2) + halfStroke
    };
  }
  if (item.type === 'circle') {
    const radius = item.radius + (item.widthMm ?? 0) / 2;
    return { left: item.cx - radius, right: item.cx + radius, top: item.cy - radius, bottom: item.cy + radius };
  }
  if (item.type === 'path') {
    const points = [...item.d.matchAll(/[ML]\s*(-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)/g)].map(match => [Number(match[1]), Number(match[2])]);
    const halfStroke = (item.widthMm ?? 0) / 2;
    return {
      left: Math.min(...points.map(point => point[0])) - halfStroke,
      right: Math.max(...points.map(point => point[0])) + halfStroke,
      top: Math.min(...points.map(point => point[1])) - halfStroke,
      bottom: Math.max(...points.map(point => point[1])) + halfStroke
    };
  }
  if (item.type === 'text') {
    const width = fontWidths.get(item.text) ?? 0;
    const angle = (item.rotation ?? 0) * Math.PI / 180;
    const boxWidth = Math.abs(Math.cos(angle)) * width + Math.abs(Math.sin(angle)) * item.sizeMm;
    const boxHeight = Math.abs(Math.sin(angle)) * width + Math.abs(Math.cos(angle)) * item.sizeMm;
    const left = item.x - (item.align === 'center' ? width / 2 : item.align === 'right' ? width : 0);
    const centerX = left + width / 2;
    const centerY = item.y - item.sizeMm * 0.3;
    return { left: centerX - boxWidth / 2, right: centerX + boxWidth / 2, top: centerY - boxHeight / 2, bottom: centerY + boxHeight / 2 };
  }
  if (item.type === 'rect') return { left: item.x, right: item.x + item.width, top: item.y, bottom: item.y + item.height };
  return { left: 0, right: page.widthMm, top: 0, bottom: page.heightMm };
}

async function pageStream(pdf: PDFDocument) {
  const contents = pdf.getPages()[0].node.Contents();
  const refs = contents instanceof PDFArray ? Array.from({ length: contents.size() }, (_, index) => contents.get(index)) : [contents];
  return refs.map(ref => {
    const stream = pdf.context.lookup(ref);
    if (!(stream instanceof PDFRawStream)) throw new Error('Expected generated PDF page content stream.');
    return new TextDecoder('windows-1252').decode(decodePDFRawStream(stream).decode());
  }).join('\n');
}

function graduationAngles(page: PrintablePage, radius: number, type: ProtractorConfig['type']) {
  const cx = page.widthMm / 2;
  const cy = page.heightMm / 2;
  return page.items
    .filter((item): item is Extract<VectorItem, { type: 'line' }> =>
      item.type === 'line' &&
      Math.abs(Math.hypot(item.x1 - cx, item.y1 - cy) - radius) < 1e-6 &&
      Math.hypot(item.x2 - item.x1, item.y2 - item.y1) <= 8.01
    )
    .map(item => {
      const radians = type === '180'
        ? Math.atan2(cy - item.y1, cx - item.x1)
        : Math.atan2(cy - item.y1, item.x1 - cx);
      return Math.round((radians * 180 / Math.PI + 360) % 360 * 1e6) / 1e6;
    })
    .sort((a, b) => a - b);
}

describe('Printable Protractor PDF regressions', () => {
  it.each(regressionCases)('keeps PDF geometry and every vector item inside configured margins', async ({ config, page: expectedPage, marks }) => {
    const document = buildProtractorDocument(config);
    const page = document.pages[0];
    expect([page.widthMm, page.heightMm]).toEqual(expectedPage);
    const pdf = await PDFDocument.load(await generateVectorPdf(document));
    const size = pdf.getPages()[0].getSize();
    expect(size.width).toBeCloseTo(mmToPdfPoints(expectedPage[0]), 3);
    expect(size.height).toBeCloseTo(mmToPdfPoints(expectedPage[1]), 3);

    const fonts = await PDFDocument.create();
    const regular = await fonts.embedFont(StandardFonts.Helvetica);
    const bold = await fonts.embedFont(StandardFonts.HelveticaBold);
    const textWidths = new Map(page.items.filter((item): item is Extract<VectorItem, { type: 'text' }> => item.type === 'text').map(item => {
      const font = item.font === 'Helvetica-Bold' ? bold : regular;
      return [item.text, font.widthOfTextAtSize(item.text, mmToPdfPoints(item.sizeMm)) / mmToPdfPoints(1)];
    }));
    for (const item of page.items) {
      const bounds = itemBounds(item, page, textWidths);
      expect(bounds.left, `${item.type} left margin`).toBeGreaterThanOrEqual(config.marginMm - 0.01);
      expect(bounds.right, `${item.type} right margin`).toBeLessThanOrEqual(page.widthMm - config.marginMm + 0.01);
      expect(bounds.top, `${item.type} top margin`).toBeGreaterThanOrEqual(config.marginMm - 0.01);
      expect(bounds.bottom, `${item.type} bottom margin`).toBeLessThanOrEqual(page.heightMm - config.marginMm + 0.01);
    }

    const cx = page.widthMm / 2;
    const cy = page.heightMm / 2;
    const radius = config.diameterMm / 2;
    const graduations = page.items.filter((item): item is Extract<VectorItem, { type: 'line' }> =>
      item.type === 'line' &&
      Math.abs(Math.hypot(item.x1 - cx, item.y1 - cy) - radius) < 1e-6 &&
      Math.hypot(item.x2 - item.x1, item.y2 - item.y1) <= 8.01
    );
    expect(graduations).toHaveLength(marks);
    const angles = graduationAngles(page, radius, config.type);
    if (config.type === '180') {
      expect(angles[0]).toBe(0);
      expect(angles.at(-1)).toBe(180);
    } else {
      expect(angles[0]).toBe(0);
      expect(angles.at(-1)).toBe(355);
    }
    for (let index = 1; index < angles.length; index++) {
      expect(angles[index] - angles[index - 1]).toBeCloseTo(config.stepDegrees, 5);
    }
    expect(page.items.filter(item => item.type === 'circle' || item.type === 'path').length).toBeGreaterThan(0);

    const content = await pageStream(pdf);
    const pdfText = [...content.matchAll(/<([0-9A-Fa-f]+)>\s*Tj/g)]
      .map(match => decodeHexText(match[1])).join('\n');
    expect(pdfText).toContain('50 mm horizontal');
    expect(pdfText).toContain('50 mm vertical');
    expect(pdfText).toContain('Print at 100% / Actual Size. Disable Fit to Page.');
    if (config.type === '180') {
      expect(pdfText).toContain('0°');
      expect(pdfText).toContain('180°');
    }
  });

  it('exports the semicircle outline wholly on-page and aligned to the graduation baseline', async () => {
    const document = buildProtractorDocument(regressionCases[0].config);
    const page = document.pages[0];
    const outline = page.items.find((item): item is Extract<VectorItem, { type: 'path' }> => item.type === 'path');
    expect(outline).toBeDefined();
    const points = [...outline!.d.matchAll(/[ML]\s*(-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)/g)].map(match => [Number(match[1]), Number(match[2])]);
    const xs = points.map(point => point[0]);
    const ys = points.map(point => point[1]);
    const cx = page.widthMm / 2;
    const cy = page.heightMm / 2;
    expect(Math.min(...xs)).toBeCloseTo(cx - 75, 5);
    expect(Math.max(...xs)).toBeCloseTo(cx + 75, 5);
    expect(Math.min(...ys)).toBeCloseTo(cy - 75, 5);
    expect(Math.max(...ys)).toBeCloseTo(cy, 5);
    expect(points[0]).toEqual([cx - 75, cy]);
    expect(points.at(-1)).toEqual([cx - 75, cy]);

    const pdf = await PDFDocument.load(await generateVectorPdf(document));
    const stream = await pageStream(pdf);
    expect(stream).toContain(`1 0 0 1 0 ${mmToPdfPoints(page.heightMm)}`);
    expect(stream).toContain('1 0 0 -1 0 0 cm');
    expect(stream).toContain(`${mmToPdfPoints(cx - 75).toFixed(3)} ${mmToPdfPoints(cy).toFixed(3)} m`);
    expect(stream).toContain(`${mmToPdfPoints(cx).toFixed(3)} ${mmToPdfPoints(cy - 75).toFixed(3)} l`);
  });

  it('places 0° and 180° labels inside the cut edge', () => {
    const page = buildProtractorDocument(regressionCases[0].config).pages[0];
    const cx = page.widthMm / 2;
    const cy = page.heightMm / 2;
    const endpointLabels = page.items.filter((item): item is Extract<VectorItem, { type: 'text' }> =>
      item.type === 'text' && (item.text === '0°' || item.text === '180°')
    );
    expect(endpointLabels).toHaveLength(4);
    expect(endpointLabels.every(item => Math.abs(item.y - (cy - 4)) < 1e-8)).toBe(true);
    expect(endpointLabels.every(item => item.x > cx - 75 && item.x < cx + 75 && item.y < cy)).toBe(true);
  });

  it.each(regressionCases)('keeps the crosshair centered and dark for grayscale printing', ({ config }) => {
    const page = buildProtractorDocument(config).pages[0];
    const cx = page.widthMm / 2;
    const cy = page.heightMm / 2;
    const crosshairLength = config.diameterMm * 0.1;
    const crosshair = page.items.filter((item): item is Extract<VectorItem, { type: 'line' }> =>
      item.type === 'line' && item.widthMm === 0.35 &&
      Math.abs(Math.hypot(item.x2 - item.x1, item.y2 - item.y1) - crosshairLength) < 1e-8 &&
      ((Math.abs(item.y1 - cy) < 1e-8 && Math.abs(item.y2 - cy) < 1e-8) ||
       (Math.abs(item.x1 - cx) < 1e-8 && Math.abs(item.x2 - cx) < 1e-8))
    );
    expect(crosshair).toHaveLength(2);
    expect(crosshair.every(item => Math.hypot((item.x1 + item.x2) / 2 - cx, (item.y1 + item.y2) / 2 - cy) < 1e-8)).toBe(true);
    expect(crosshair.every(item => item.stroke.r < 0.1 && item.stroke.g < 0.1 && item.stroke.b < 0.2)).toBe(true);
    expect(page.items.some(item => item.type === 'circle' && item.cx === cx && item.cy === cy && item.radius === 1.2)).toBe(true);
  });

  it('adds two labelled, exact 50 mm calibration marks', () => {
    for (const { config } of regressionCases) {
      const page = buildProtractorDocument(config).pages[0];
      const marks = page.items.filter((item): item is Extract<VectorItem, { type: 'line' }> =>
        item.type === 'line' && item.widthMm === 0.35 &&
        ((Math.abs(item.y1 - item.y2) < 1e-8 && Math.abs(Math.abs(item.x2 - item.x1) - 50) < 1e-8) ||
         (Math.abs(item.x1 - item.x2) < 1e-8 && Math.abs(Math.abs(item.y2 - item.y1) - 50) < 1e-8))
      );
      expect(marks).toHaveLength(2);
      expect(page.items.some(item => item.type === 'text' && item.text === '50 mm horizontal')).toBe(true);
      expect(page.items.some(item => item.type === 'text' && item.text === '50 mm vertical')).toBe(true);
    }
  });

  it('dynamically calculates valid maximum diameter for all standard paper sizes and orientations', () => {
    for (const paper of PROTRACTOR_PAGE_SIZES) {
      if (paper.id === 'custom') continue;
      for (const orientation of ['portrait', 'landscape'] as const) {
        for (const type of ['180', '360'] as const) {
          const maxD = calculateMaxProtractorDiameter({
            paperId: paper.id,
            orientation,
            marginMm: 10,
            type
          });
          expect(maxD).toBeGreaterThan(0);
          expect(maxD).toBeLessThanOrEqual(280);

          // If maxD >= 50, buildProtractorDocument must succeed without throwing
          if (maxD >= 50) {
            const config: ProtractorConfig = {
              type,
              diameterMm: maxD,
              stepDegrees: 5,
              scale: 'dual',
              crosshair: true,
              cutOutline: true,
              paperId: paper.id,
              orientation,
              customWidthMm: 210,
              customHeightMm: 297,
              marginMm: 10,
              copies: 1
            };
            const doc = buildProtractorDocument(config);
            expect(doc.pages).toHaveLength(1);
            const page = doc.pages[0];
            const cx = page.widthMm / 2;
            const cy = page.heightMm / 2;
            const r = maxD / 2;

            // Calibration lines must not overlap protractor markings
            const calLines = page.items.filter((item): item is Extract<VectorItem, { type: 'line' }> =>
              item.type === 'line' && item.widthMm === 0.35 &&
              ((Math.abs(item.y1 - item.y2) < 1e-8 && Math.abs(Math.abs(item.x2 - item.x1) - 50) < 1e-8) ||
               (Math.abs(item.x1 - item.x2) < 1e-8 && Math.abs(Math.abs(item.y2 - item.y1) - 50) < 1e-8))
            );
            expect(calLines).toHaveLength(2);

            if (type === '180') {
              // In 180° mode, calibration lines are strictly below baseline cy
              for (const line of calLines) {
                expect(line.y1).toBeGreaterThanOrEqual(cy);
                expect(line.y2).toBeGreaterThanOrEqual(cy);
              }
            } else {
              // In 360° mode, horizontal line is above circle, vertical line is left of circle
              const hLine = calLines.find(l => Math.abs(l.y1 - l.y2) < 1e-8)!;
              const vLine = calLines.find(l => Math.abs(l.x1 - l.x2) < 1e-8)!;
              expect(hLine.y1).toBeLessThan(cy - r);
              expect(vLine.x1).toBeLessThan(cx - r);
            }
          }
        }
      }
    }
  });

  it('renders preview document even when diameter is invalid or exceeds page bounds', () => {
    const invalidConfig: ProtractorConfig = {
      type: '180',
      diameterMm: 350, // exceeds A4 portrait bounds
      stepDegrees: 1,
      scale: 'dual',
      crosshair: true,
      cutOutline: true,
      paperId: 'a4',
      orientation: 'portrait',
      customWidthMm: 210,
      customHeightMm: 297,
      marginMm: 10,
      copies: 1
    };

    const preview = buildProtractorPreviewDocument(invalidConfig);
    expect(preview.isValid).toBe(false);
    expect(preview.errorMessage).toContain('exceeds the maximum supported diameter');
    expect(preview.doc.pages).toHaveLength(1);
    expect(preview.doc.pages[0].widthMm).toBe(210);
    expect(preview.doc.pages[0].heightMm).toBe(297);
    expect(preview.doc.pages[0].items.length).toBeGreaterThan(10);
  });

  it('improves dual scale spacing on small diameters without label overlapping', () => {
    const smallConfig: ProtractorConfig = {
      type: '180',
      diameterMm: 80, // small diameter
      stepDegrees: 10,
      scale: 'dual',
      crosshair: true,
      cutOutline: true,
      paperId: 'a4',
      orientation: 'portrait',
      customWidthMm: 210,
      customHeightMm: 297,
      marginMm: 10,
      copies: 1
    };

    const doc = buildProtractorDocument(smallConfig);
    const page = doc.pages[0];
    const textItems = page.items.filter((item): item is Extract<VectorItem, { type: 'text' }> =>
      item.type === 'text' && /\d+°/.test(item.text)
    );

    // Primary scale (black) and secondary dual scale (olive) should have different radial positions
    const primaryLabels = textItems.filter(item => item.color.r < 0.1);
    const secondaryLabels = textItems.filter(item => item.color.r > 0.15);
    expect(primaryLabels.length).toBeGreaterThan(0);
    expect(secondaryLabels.length).toBeGreaterThan(0);

    const cx = page.widthMm / 2;
    const cy = page.heightMm / 2;
    // For any 90° label, check that secondary label is radially inside primary label
    const p90 = primaryLabels.find(item => item.text === '90°')!;
    const s90 = secondaryLabels.find(item => item.text === '90°')!;
    expect(p90).toBeDefined();
    expect(s90).toBeDefined();
    const pDist = Math.hypot(p90.x - cx, p90.y - cy);
    const sDist = Math.hypot(s90.x - cx, s90.y - cy);
    expect(pDist).toBeGreaterThan(sDist);
  });
});
