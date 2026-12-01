import { describe, expect, it } from 'vitest';
import { PDFDocument } from 'pdf-lib';
import { buildPrintableRulerDocument, type PrintableRulerConfig } from '../src/core/printing/printableRulerGeometry';
import { generateVectorPdf, mmToPdfPoints } from '../src/core/printing/vectorPdf';

const baseConfig: PrintableRulerConfig = {
  lengthMm: 150,
  widthMm: 25,
  metricStepMm: 1,
  scale: 'metric',
  rulerOrientation: 'horizontal',
  paperId: 'a4',
  pageOrientation: 'portrait',
  customWidthMm: 210,
  customHeightMm: 297,
  marginMm: 10,
  copies: 1
};

function rulerBounds(items: ReturnType<typeof buildPrintableRulerDocument>['pages'][number]['items']) {
  return items.filter((item) => item.type === 'rect' && item.stroke).map((item) => {
    if (item.type !== 'rect') throw new Error('Expected ruler rectangle.');
    return { x: item.x, y: item.y, width: item.width, height: item.height };
  });
}

describe('printable ruler geometry', () => {
  it('builds the 150 × 25 mm metric A4 portrait configuration with a real 1 mm scale', () => {
    const doc = buildPrintableRulerDocument(baseConfig);
    const page = doc.pages[0];
    const bounds = rulerBounds(page.items)[0];
    expect([page.widthMm, page.heightMm, page.orientation, page.marginsMm]).toEqual([210, 297, 'portrait', 10]);
    expect([bounds.width, bounds.height]).toEqual([150, 25]);
    const metricTicks = page.items.filter((item) => item.type === 'line' && Math.abs(item.x1 - item.x2) < 1e-8 && Math.abs(item.y1 - bounds.y) < 1e-8 && item.x1 >= bounds.x && item.x1 <= bounds.x + bounds.width && item.y2 <= bounds.y + 12);
    expect(metricTicks).toHaveLength(151);
    expect(metricTicks[1].type === 'line' && metricTicks[0].type === 'line' ? metricTicks[1].x1 - metricTicks[0].x1 : 0).toBe(1);
    expect(page.items.some((item) => item.type === 'text' && item.text === 'cm')).toBe(true);
    expect(page.items.some((item) => item.type === 'text' && item.text.includes('Print at 100% / Actual Size. Disable Fit to Page.'))).toBe(true);
  });

  it('supports the 250 × 30 mm dual-scale A4 landscape configuration', () => {
    const doc = buildPrintableRulerDocument({
      ...baseConfig,
      lengthMm: 250,
      widthMm: 30,
      scale: 'dual',
      pageOrientation: 'landscape'
    });
    const page = doc.pages[0];
    expect([page.widthMm, page.heightMm, page.orientation]).toEqual([297, 210, 'landscape']);
    expect(rulerBounds(page.items).map(({ width, height }) => [width, height])).toEqual([[250, 30]]);
    expect(page.items.some((item) => item.type === 'text' && item.text === 'in')).toBe(true);
    const pdf = awaitPdf(doc);
    return pdf.then((loaded) => {
      const size = loaded.getPages()[0].getSize();
      expect(size.width).toBeCloseTo(mmToPdfPoints(297), 4);
      expect(size.height).toBeCloseTo(mmToPdfPoints(210), 4);
    });
  });

  it('allows a 300 mm ruler on A3 landscape without changing its requested dimensions', () => {
    const doc = buildPrintableRulerDocument({
      ...baseConfig,
      lengthMm: 300,
      widthMm: 30,
      scale: 'dual',
      paperId: 'a3',
      pageOrientation: 'landscape'
    });
    const page = doc.pages[0];
    expect([page.widthMm, page.heightMm]).toEqual([420, 297]);
    expect(rulerBounds(page.items).map(({ width, height }) => [width, height])).toEqual([[300, 30]]);
  });

  it('uses exact 1/16-inch graduation spacing based on 25.4 mm per inch', () => {
    const doc = buildPrintableRulerDocument({ ...baseConfig, lengthMm: 76.2, scale: 'imperial' });
    const ruler = rulerBounds(doc.pages[0].items)[0];
    const imperialTicks = doc.pages[0].items.filter((item) => item.type === 'line' && Math.abs(item.x1 - item.x2) < 1e-8 && item.y2 < item.y1);
    expect(imperialTicks).toHaveLength(49);
    expect(imperialTicks[16].type === 'line' && imperialTicks[0].type === 'line' ? imperialTicks[16].x1 - imperialTicks[0].x1 : 0).toBeCloseTo(25.4, 8);
    expect(ruler.width).toBe(76.2);
    expect(doc.pages[0].items.some((item) => item.type === 'text' && item.text === 'in')).toBe(true);
  });

  it('keeps vertical ruler dimensions and increments on the vertical axis', () => {
    const doc = buildPrintableRulerDocument({ ...baseConfig, rulerOrientation: 'vertical' });
    const page = doc.pages[0];
    const bounds = rulerBounds(page.items)[0];
    expect([bounds.width, bounds.height]).toEqual([25, 150]);
    const ticks = page.items.filter((item) => item.type === 'line' && item.y1 === item.y2 && Math.abs(item.x1 - bounds.x) < 1e-8 && item.y1 >= bounds.y && item.y1 <= bounds.y + bounds.height && item.x2 <= bounds.x + 12);
    expect(ticks).toHaveLength(151);
    expect(ticks[1].type === 'line' && ticks[0].type === 'line' ? ticks[1].y1 - ticks[0].y1 : 0).toBe(1);
  });

  it('resolves custom paper dimensions, orientation, and margins', () => {
    const doc = buildPrintableRulerDocument({
      ...baseConfig,
      lengthMm: 180,
      paperId: 'custom',
      pageOrientation: 'landscape',
      customWidthMm: 300,
      customHeightMm: 200,
      marginMm: 15
    });
    expect([doc.pages[0].widthMm, doc.pages[0].heightMm, doc.pages[0].marginsMm]).toEqual([300, 200, 15]);
    const bounds = rulerBounds(doc.pages[0].items)[0];
    expect(bounds.x).toBeGreaterThanOrEqual(15);
    expect(bounds.x + bounds.width).toBeLessThanOrEqual(285);
  });

  it('packs copies without overlap and paginates when a page is full', () => {
    const doc = buildPrintableRulerDocument({ ...baseConfig, copies: 10 });
    const rects = doc.pages.flatMap((page) => rulerBounds(page.items).map((bounds) => ({ ...bounds, page })));
    expect(rects).toHaveLength(10);
    expect(doc.pages.length).toBeGreaterThan(1);
    for (let first = 0; first < rects.length; first++) {
      for (let second = first + 1; second < rects.length; second++) {
        if (rects[first].page !== rects[second].page) continue;
        const a = rects[first], b = rects[second];
        const separated = a.x + a.width <= b.x || b.x + b.width <= a.x || a.y + a.height <= b.y || b.y + b.height <= a.y;
        expect(separated).toBe(true);
      }
    }
  });

  it('rejects invalid or oversized configurations rather than falling back or shrinking', () => {
    expect(() => buildPrintableRulerDocument({ ...baseConfig, lengthMm: 0 })).toThrow(/Ruler length/);
    expect(() => buildPrintableRulerDocument({ ...baseConfig, lengthMm: 1000 })).toThrow(/does not fit/);
    expect(() => buildPrintableRulerDocument({ ...baseConfig, marginMm: 51 })).toThrow(/Page margin/);
    expect(() => buildPrintableRulerDocument({ ...baseConfig, copies: 1.5 })).toThrow(/whole number/);
    expect(() => buildPrintableRulerDocument({ ...baseConfig, paperId: 'unknown' })).toThrow(/supported paper size/);
  });
});

async function awaitPdf(doc: ReturnType<typeof buildPrintableRulerDocument>) {
  return PDFDocument.load(await generateVectorPdf(doc));
}