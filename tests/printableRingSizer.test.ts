import { describe, expect, it } from 'vitest';
import { PDFDocument } from 'pdf-lib';
import { RING_SIZE_TABLE, RING_SYSTEM_LABELS, type RingSystemKey } from '../src/core/data/ringSizeRegistry';
import { buildRingSizerDocument, RING_SIZER_PAGE_SIZES, type RingSizerConfig } from '../src/core/printing/ringSizerGeometry';
import { generateVectorPdf, mmToPdfPoints } from '../src/core/printing/vectorPdf';

const baseConfig: RingSizerConfig = {
  mode: 'circles',
  system: 'us',
  minSize: '4',
  maxSize: '13',
  increment: 0.5,
  paperId: 'a4',
  orientation: 'portrait',
  customWidth: 210,
  customHeight: 297,
  margin: 10
};

function circles(config: RingSizerConfig) {
  return buildRingSizerDocument(config).pages.flatMap(page => page.items.filter(item => item.type === 'circle'));
}

describe('Printable Ring Sizer document geometry', () => {
  it('creates all 19 requested US half-size circles on A4 portrait', () => {
    const doc = buildRingSizerDocument(baseConfig);
    expect(doc.pages).toHaveLength(1);
    expect(circles(baseConfig)).toHaveLength(19);
    expect(doc.pages[0].items.filter((item): item is Extract<typeof item, { type: 'text' }> => item.type === 'text' && /^US \d/.test(item.text)).map(item => item.text)).toEqual([
      'US 4', 'US 4.5', 'US 5', 'US 5.5', 'US 6', 'US 6.5', 'US 7', 'US 7.5', 'US 8', 'US 8.5',
      'US 9', 'US 9.5', 'US 10', 'US 10.5', 'US 11', 'US 11.5', 'US 12', 'US 12.5', 'US 13'
    ]);
    const diameter = RING_SIZE_TABLE[2].diamMm;
    const circle = circles(baseConfig)[0];
    expect(circle.type).toBe('circle');
    if (circle.type === 'circle') expect(circle.radius * 2 + circle.widthMm!).toBeCloseTo(diameter, 8);
  });

  it('creates exactly five whole-size circles on A4 landscape with 15 mm margins', () => {
    const config = { ...baseConfig, minSize: '6', maxSize: '10', increment: 1 as const, orientation: 'landscape' as const, margin: 15 };
    const doc = buildRingSizerDocument(config);
    expect(doc.pages).toHaveLength(1);
    expect(doc.pages[0].items.filter((item): item is Extract<typeof item, { type: 'text' }> => item.type === 'text' && /^US \d/.test(item.text)).map(item => item.text)).toEqual([
      'US 6', 'US 7', 'US 8', 'US 9', 'US 10'
    ]);
    expect(doc.pages[0].widthMm).toBe(297);
    expect(doc.pages[0].heightMm).toBe(210);
    expect(doc.pages[0].marginsMm).toBe(15);
  });

  it('builds a circumference strip with vector marks and size key, not ring circles', () => {
    const doc = buildRingSizerDocument({ ...baseConfig, mode: 'strip' });
    const items = doc.pages[0].items;
    expect(items.filter(item => item.type === 'circle')).toHaveLength(0);
    expect(items.some(item => item.type === 'rect' && item.width > 70)).toBe(true);
    expect(items.filter(item => item.type === 'line').length).toBeGreaterThan(40);
    expect(items.some(item => item.type === 'text' && item.text.includes('US 4 · 46.75 mm'))).toBe(true);
    expect(items.some(item => item.type === 'text' && item.text.includes('ALIGN ZERO'))).toBe(true);
  });

  it('keeps European labels, diameter, and circumference values from the shared registry', () => {
    const config = { ...baseConfig, system: 'eu' as const, minSize: '46.5', maxSize: '70' };
    const doc = buildRingSizerDocument(config);
    const first = doc.pages[0].items.find(item => item.type === 'text' && item.text === 'EU 46.5');
    const size = RING_SIZE_TABLE.find(entry => entry.eu === '46.5');
    expect(first).toBeDefined();
    expect(Math.abs(size!.circMm - size!.diamMm * Math.PI)).toBeLessThan(0.01);
    expect(RING_SYSTEM_LABELS.eu).toBe('Europe');
  });

  it('supports every registered sizing system and their listed labels', () => {
    const systems: RingSystemKey[] = ['us', 'uk', 'eu', 'jp', 'ch', 'hk'];
    for (const system of systems) {
      const config = {
        ...baseConfig,
        system,
        minSize: RING_SIZE_TABLE[2][system],
        maxSize: RING_SIZE_TABLE[20][system]
      };
      expect(circles(config)).toHaveLength(19);
    }
  });

  it('builds a circumference strip from each system selected in the shared registry', () => {
    const systems: RingSystemKey[] = ['us', 'uk', 'eu', 'jp', 'ch', 'hk'];
    for (const system of systems) {
      const doc = buildRingSizerDocument({
        ...baseConfig,
        mode: 'strip',
        system,
        minSize: RING_SIZE_TABLE[2][system],
        maxSize: RING_SIZE_TABLE[20][system]
      });
      const items = doc.pages[0].items;
      expect(items.filter(item => item.type === 'circle')).toHaveLength(0);
      expect(items.filter(item => item.type === 'line').length).toBeGreaterThan(40);
      expect(items.some(item => item.type === 'text' && new RegExp(`^\\d+\\. ${system.toUpperCase()} `).test(item.text))).toBe(true);
    }
  });

  it('turns the strip along the page when its circumference does not fit across', () => {
    const doc = buildRingSizerDocument({
      ...baseConfig,
      mode: 'strip',
      system: 'eu',
      minSize: '44',
      maxSize: '72.5',
      paperId: 'custom',
      customWidth: 75,
      customHeight: 297,
      margin: 0
    });
    const strip = doc.pages[0].items.find(item => item.type === 'rect' && item.height > 70);
    expect(strip?.type).toBe('rect');
    if (strip?.type === 'rect') {
      expect(strip.width).toBe(12);
      expect(strip.height).toBeGreaterThan(80);
    }
    expect(doc.pages[0].items.some(item => item.type === 'text' && item.text === 'ALIGN ZERO')).toBe(true);
  });

  it('reserves and labels horizontal and vertical 50 mm calibration marks', () => {
    const doc = buildRingSizerDocument(baseConfig);
    const items = doc.pages[0].items;
    expect(items.some(item => item.type === 'line' && Math.abs(item.x2 - item.x1 - 50) < 1e-8)).toBe(true);
    expect(items.some(item => item.type === 'line' && Math.abs(item.y2 - item.y1 - 50) < 1e-8)).toBe(true);
    expect(items.some(item => item.type === 'text' && item.text === '50 mm horizontal')).toBe(true);
    expect(items.some(item => item.type === 'text' && item.text === '50 mm vertical')).toBe(true);
  });

  it('fits a complete strip and size key on A6 without substituting circles', () => {
    const doc = buildRingSizerDocument({ ...baseConfig, mode: 'strip', paperId: 'a6' });
    expect(doc.pages).toHaveLength(1);
    expect(doc.pages[0].items.filter(item => item.type === 'circle')).toHaveLength(0);
    expect(doc.pages[0].items.filter(item => item.type === 'text' && /^\d+\. US /.test(item.text))).toHaveLength(19);
  });

  it('keeps printed circles separated and inside their configured margins', () => {
    const doc = buildRingSizerDocument(baseConfig);
    const page = doc.pages[0];
    const items = page.items.filter(item => item.type === 'circle');
    for (const item of items) {
      expect(item.cx - item.radius - item.widthMm! / 2).toBeGreaterThanOrEqual(baseConfig.margin);
      expect(item.cx + item.radius + item.widthMm! / 2).toBeLessThanOrEqual(page.widthMm - baseConfig.margin);
      expect(item.cy - item.radius - item.widthMm! / 2).toBeGreaterThanOrEqual(baseConfig.margin);
      expect(item.cy + item.radius + item.widthMm! / 2).toBeLessThanOrEqual(page.heightMm - baseConfig.margin);
    }
    for (let i = 0; i < items.length; i++) {
      for (let j = i + 1; j < items.length; j++) {
        const distance = Math.hypot(items[i].cx - items[j].cx, items[i].cy - items[j].cy);
        const radiusI = items[i].radius + items[i].widthMm! / 2;
        const radiusJ = items[j].radius + items[j].widthMm! / 2;
        expect(distance).toBeGreaterThan(radiusI + radiusJ);
      }
    }
  });

  it('resolves custom dimensions, orientation, and margins in the generated PDF page box', async () => {
    const config = { ...baseConfig, paperId: 'custom', customWidth: 180, customHeight: 240, orientation: 'landscape' as const, margin: 12 };
    const doc = buildRingSizerDocument(config);
    const bytes = await generateVectorPdf(doc);
    const pdf = await PDFDocument.load(bytes);
    const size = pdf.getPages()[0].getSize();
    expect(size.width).toBeCloseTo(mmToPdfPoints(240), 4);
    expect(size.height).toBeCloseTo(mmToPdfPoints(180), 4);
    expect(doc.pages[0].marginsMm).toBe(12);
  });

  it('paginates without dropping requested circles when printable area is constrained', () => {
    const config = { ...baseConfig, paperId: 'a6', margin: 10 };
    const doc = buildRingSizerDocument(config);
    expect(doc.pages.length).toBeGreaterThan(1);
    expect(circles(config)).toHaveLength(19);
    expect(doc.pages.every(page => page.items.some(item => item.type === 'text' && item.text.includes('Page ')))).toBe(true);
  });

  it('rejects invalid ranges, unsupported increments, and pages without printable space', () => {
    expect(() => buildRingSizerDocument({ ...baseConfig, minSize: '13', maxSize: '4' })).toThrow(/Minimum size/);
    expect(() => buildRingSizerDocument({ ...baseConfig, minSize: '4', maxSize: '4.5', increment: 1 })).toThrow(/range does not land/);
    expect(() => buildRingSizerDocument({ ...baseConfig, minSize: '', margin: 51 })).toThrow(/Margins/);
    expect(() => buildRingSizerDocument({ ...baseConfig, paperId: 'custom', customWidth: 45, customHeight: 45, margin: 10 })).toThrow(/calibration mark/);
    expect(() => buildRingSizerDocument({ ...baseConfig, paperId: 'custom', customWidth: 100, customHeight: 100, margin: 50 })).toThrow(/printable area/);
    expect(() => buildRingSizerDocument({ ...baseConfig, increment: 0.25 as RingSizerConfig['increment'] })).toThrow(/supported half-size/);
  });

  it('lists every required paper format', () => {
    expect(RING_SIZER_PAGE_SIZES.map(page => page.id)).toEqual([
      'a2', 'a3', 'a4', 'a5', 'a6', 'letter', 'legal', 'tabloid', 'custom'
    ]);
  });

  it('uses the registered dimensions and requested orientation for each standard paper', () => {
    for (const paper of RING_SIZER_PAGE_SIZES.filter(page => page.id !== 'custom')) {
      const portrait = buildRingSizerDocument({ ...baseConfig, paperId: paper.id });
      expect(portrait.pages[0].widthMm).toBe(paper.widthMm);
      expect(portrait.pages[0].heightMm).toBe(paper.heightMm);
      const landscape = buildRingSizerDocument({ ...baseConfig, paperId: paper.id, orientation: 'landscape' });
      expect(landscape.pages[0].widthMm).toBe(paper.heightMm);
      expect(landscape.pages[0].heightMm).toBe(paper.widthMm);
    }
  });
});
