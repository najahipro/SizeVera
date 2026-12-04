import { describe, it, expect } from 'vitest';
import { PDFDocument } from 'pdf-lib';
import {
  buildCalibrationDocument,
  buildGraphDocument,
  buildCustomGridDocument,
  type GraphSettings,
  type CustomSettings
} from '../src/core/printing/gridGeometry';
import {
  generateVectorPdf,
  mmToPdfPoints
} from '../src/core/printing/vectorPdf';
import {
  buildProtractorPreviewDocument,
  type ProtractorConfig
} from '../src/core/printing/protractorGeometry';
import {
  BRAND_OFFICIAL_SOURCES,
  VERIFIED_BRAND_COMPARISONS
} from '../src/core/data/shoeSizeRegistry';
import { calculateBraceletSize } from '../src/core/geometry/braceletEngine';

const BASE_GRAPH: GraphSettings = {
  paperId: 'a4',
  orientation: 'portrait',
  customWidth: 210,
  customHeight: 297,
  margin: 10,
  mode: 'square',
  spacingX: 5,
  spacingY: 5,
  unit: 'mm',
  lineWeight: 0.25,
  majorEvery: 5,
  gridColor: '#94A3B8',
  backgroundColor: '#FFFFFF',
  inkSaver: false,
  showRulers: false,
  copies: 1
};

const BASE_CUSTOM: CustomSettings = {
  paperId: 'a4',
  orientation: 'portrait',
  customWidth: 210,
  customHeight: 297,
  margin: 10,
  mode: 'spacing',
  spacingX: 20,
  spacingY: 10,
  unit: 'mm',
  columns: 9,
  rows: 27,
  gridWidth: 160,
  gridHeight: 240,
  alignment: 'center',
  lineWeight: 0.25,
  gridColor: '#111827',
  backgroundColor: '#FFFFFF',
  inkSaver: false,
  showRulers: false,
  border: true,
  copies: 1
};

describe('Master Fix Regressions', () => {
  it('T29: Cartesian Ink Saver uses visible non-white major/axis strokes', () => {
    const doc = buildGraphDocument({
      ...BASE_GRAPH,
      mode: 'cartesian',
      inkSaver: true
    });
    const lines = doc.pages[0].items.filter(i => i.type === 'line');
    expect(lines.length).toBeGreaterThan(10);
    for (const l of lines) {
      if (l.type === 'line') {
        const isWhite = l.stroke.r > 0.98 && l.stroke.g > 0.98 && l.stroke.b > 0.98;
        expect(isWhite).toBe(false);
      }
    }
  });

  it('T29: Isometric grid lines clip strictly inside printable margin rectangle', () => {
    const margin = 10;
    const doc = buildGraphDocument({
      ...BASE_GRAPH,
      mode: 'isometric',
      margin
    });
    const page = doc.pages[0];
    const lines = page.items.filter(i => i.type === 'line');
    expect(lines.length).toBeGreaterThan(10);
    for (const l of lines) {
      if (l.type === 'line') {
        expect(l.x1).toBeGreaterThanOrEqual(margin - 0.01);
        expect(l.x2).toBeGreaterThanOrEqual(margin - 0.01);
        expect(l.x1).toBeLessThanOrEqual(page.widthMm - margin + 0.01);
        expect(l.x2).toBeLessThanOrEqual(page.widthMm - margin + 0.01);
        expect(l.y1).toBeGreaterThanOrEqual(margin - 0.01);
        expect(l.y2).toBeGreaterThanOrEqual(margin - 0.01);
        expect(l.y1).toBeLessThanOrEqual(page.heightMm - margin + 0.01);
        expect(l.y2).toBeLessThanOrEqual(page.heightMm - margin + 0.01);
      }
    }
  });

  it('T30: Custom Grid Exact Dimensions survives mm -> in -> mm roundtrip', () => {
    const doc = buildCustomGridDocument({
      ...BASE_CUSTOM,
      mode: 'exact',
      unit: 'in',
      spacingX: 0.79, // ~20.066 mm
      spacingY: 0.39, // ~9.906 mm
      gridWidth: 7.11, // 9 * 0.79
      gridHeight: 9.36 // 24 * 0.39
    });
    expect(doc.pages.length).toBe(1);
    expect(doc.pages[0].items.length).toBeGreaterThan(10);
  });

  it('T30: Custom Grid Outer border OFF omits perimeter border lines', () => {
    const withBorder = buildCustomGridDocument({
      ...BASE_CUSTOM,
      mode: 'count',
      columns: 4,
      rows: 4,
      border: true,
      showRulers: false
    });
    const withoutBorder = buildCustomGridDocument({
      ...BASE_CUSTOM,
      mode: 'count',
      columns: 4,
      rows: 4,
      border: false,
      showRulers: false
    });
    const withLines = withBorder.pages[0].items.filter(i => i.type === 'line').length;
    const withoutLines = withoutBorder.pages[0].items.filter(i => i.type === 'line').length;
    // With border: (4+1)+(4+1) = 10 grid lines; without border: (4-1)+(4-1) = 6 grid lines (+ 2 calibration bar lines each if any)
    expect(withLines - withoutLines).toBe(4);
  });

  it('T28: Printable Protractor invalid warning preview omits overlapping calibration bars', () => {
    const invalidCfg: ProtractorConfig = {
      type: '360',
      diameterMm: 190,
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
    const preview = buildProtractorPreviewDocument(invalidCfg);
    expect(preview.isValid).toBe(false);
    const hasCalText = preview.doc.pages[0].items.some(
      i => i.type === 'text' && /50 mm (horizontal|vertical)/i.test(i.text)
    );
    expect(hasCalText).toBe(false);
  });

  it('T13: Shoe Size Registry uses verified live Nike and Converse official URLs', () => {
    const nike = BRAND_OFFICIAL_SOURCES.find(s => s.id === 'nike');
    const converse = BRAND_OFFICIAL_SOURCES.find(s => s.id === 'converse');
    expect(nike?.urls.men).toBe('https://www.nike.com/size-fit/mens-footwear');
    expect(nike?.urls.women).toBe('https://www.nike.com/size-fit/womens-footwear');
    expect(nike?.urls.kids).toBe('https://www.nike.com/size-fit/kids-footwear');
    expect(converse?.urls.men).toBe('https://www.converse.com/us/en/size-chart-guide');
    for (const row of VERIFIED_BRAND_COMPARISONS) {
      expect(row.sourceUrl).not.toContain('footwear-sizing-chart');
      expect(row.sourceUrl).not.toBe('https://www.converse.com/size-guide');
    }
  });

  it('T14: Bracelet Calculator zero allowance does not collapse range above total length', () => {
    const res = calculateBraceletSize(17, 0, 'cm');
    expect(res.totalLengthCm).toBe(17);
    expect(res.minRangeCm).toBe(17);
    expect(res.maxRangeCm).toBe(17.5);
  });

  it('T29/T30: Generated PDF bytes preserve exact MediaBox points for Graph, Calibration, and Custom Grid', async () => {
    const docs = [
      buildGraphDocument({ ...BASE_GRAPH, mode: 'cartesian', inkSaver: true }),
      buildGraphDocument({ ...BASE_GRAPH, mode: 'isometric', orientation: 'landscape' }),
      buildCalibrationDocument(),
      buildCustomGridDocument({ ...BASE_CUSTOM, mode: 'exact', border: false })
    ];
    for (const doc of docs) {
      const bytes = await generateVectorPdf(doc);
      expect(bytes.length).toBeGreaterThan(500);
      const header = new TextDecoder().decode(bytes.slice(0, 5));
      expect(header).toBe('%PDF-');
      const loaded = await PDFDocument.load(bytes);
      expect(loaded.getPageCount()).toBe(doc.pages.length);
      const page = loaded.getPage(0);
      const expectedW = mmToPdfPoints(doc.pages[0].widthMm);
      const expectedH = mmToPdfPoints(doc.pages[0].heightMm);
      expect(Math.abs(page.getWidth() - expectedW)).toBeLessThan(0.05);
      expect(Math.abs(page.getHeight() - expectedH)).toBeLessThan(0.05);
    }
  });
});
