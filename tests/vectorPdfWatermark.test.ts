import { describe, expect, it } from 'vitest';
import {
  PDFArray,
  PDFDict,
  PDFDocument,
  PDFName,
  PDFRawStream,
  StandardFonts,
  decodePDFRawStream
} from 'pdf-lib';
import {
  generateVectorPdf,
  mmToPdfPoints,
  PDF_WATERMARK_ALLOWLIST,
  type PrintableDocument
} from '../src/core/printing/vectorPdf';

const page = {
  widthMm: 210,
  heightMm: 297,
  orientation: 'portrait' as const,
  marginsMm: 10,
  items: [{
    type: 'text' as const,
    x: 20,
    y: 30,
    text: 'print content',
    sizeMm: 3,
    color: { r: 0, g: 0, b: 0 }
  }]
};

const sampleDocument: PrintableDocument = {
  title: 'Watermark regression',
  pages: [page, { ...page, orientation: 'landscape' }]
};

function hexText(text: string): string {
  return Array.from(new TextEncoder().encode(text), byte => byte.toString(16).padStart(2, '0')).join('').toUpperCase();
}

async function pageContent(pdf: PDFDocument, pageIndex: number): Promise<string> {
  const contents = pdf.getPages()[pageIndex].node.Contents();
  const references = contents instanceof PDFArray
    ? Array.from({ length: contents.size() }, (_, index) => contents.get(index))
    : [contents];

  return references.map(reference => {
    const stream = pdf.context.lookup(reference);
    if (!(stream instanceof PDFRawStream)) throw new Error('Expected a PDF page content stream.');
    return new TextDecoder('windows-1252').decode(decodePDFRawStream(stream).decode());
  }).join('\n');
}

function opacityValues(pdf: PDFDocument, pageIndex: number): string[] {
  const pageResources = pdf.context.lookup(pdf.getPages()[pageIndex].node.Resources());
  if (!(pageResources instanceof PDFDict)) throw new Error('Expected PDF page resources.');
  const graphicsStates = pageResources.lookup(PDFName.of('ExtGState'));
  if (!(graphicsStates instanceof PDFDict)) return [];

  return graphicsStates.keys().map(name => {
    const graphicsState = pdf.context.lookup(graphicsStates.get(name));
    if (!(graphicsState instanceof PDFDict)) throw new Error('Expected a PDF graphics state.');
    return graphicsState.lookup(PDFName.of('ca'))?.toString() || '';
  });
}

describe('vector PDF watermark', () => {
  it('uses an explicit allowlist for only the three selected printable PDFs', () => {
    expect([...PDF_WATERMARK_ALLOWLIST]).toEqual([
      'printable-ruler',
      'printable-ring-sizer',
      'printable-protractor'
    ]);
  });

  it.each(['printable-ruler', 'printable-ring-sizer', 'printable-protractor'])(
    'adds one centered, subtle watermark beneath content on every %s page',
    async pdfType => {
      const bytes = await generateVectorPdf(sampleDocument, pdfType);
      const pdf = await PDFDocument.load(bytes);
      const regular = await (await PDFDocument.create()).embedFont(StandardFonts.Helvetica);
      const expectedTextHex = `<${hexText('sizevera.com')}> Tj`;
      const contentTextHex = `<${hexText('print content')}> Tj`;

      expect(pdf.getPages()).toHaveLength(2);
      for (const [index, exportedPage] of pdf.getPages().entries()) {
        const size = exportedPage.getSize();
        expect(size.width).toBeCloseTo(mmToPdfPoints(page.widthMm), 3);
        expect(size.height).toBeCloseTo(mmToPdfPoints(page.heightMm), 3);

        const content = await pageContent(pdf, index);
        expect(content.match(new RegExp(expectedTextHex.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g'))).toHaveLength(1);
        expect(content.indexOf(expectedTextHex)).toBeLessThan(content.indexOf(contentTextHex));
        expect(content).toContain('0.78 0.78 0.78 rg');
        expect(opacityValues(pdf, index)).toContain('0.05');

        const watermarkIndex = content.indexOf(expectedTextHex);
        const matrix = content.slice(0, watermarkIndex).match(/([-0-9.]+)\s+([-0-9.]+)\s+([-0-9.]+)\s+([-0-9.]+)\s+([-0-9.]+)\s+([-0-9.]+)\s+Tm\s*$/);
        if (!matrix) throw new Error('Expected the centered watermark text matrix.');

        const [, a, b, , , x, y] = matrix.map(Number);
        const angle = 35 * Math.PI / 180;
        const textWidth = regular.widthOfTextAtSize('sizevera.com', 16);
        const textHeight = regular.heightAtSize(16);
        const centerX = mmToPdfPoints(page.widthMm) / 2;
        const centerY = mmToPdfPoints(page.heightMm) / 2;
        const expectedX = centerX - textWidth / 2 * Math.cos(angle) + textHeight / 2 * Math.sin(angle);
        const expectedY = centerY - textWidth / 2 * Math.sin(angle) - textHeight / 2 * Math.cos(angle);

        expect(a).toBeCloseTo(Math.cos(angle), 5);
        expect(b).toBeCloseTo(Math.sin(angle), 5);
        expect(x).toBeCloseTo(expectedX, 2);
        expect(y).toBeCloseTo(expectedY, 2);
      }
    }
  );

  it.each([undefined, 'graph-paper-generator', 'custom-grid-paper-generator', 'calibration'])(
    'does not brand non-allowlisted PDF type %s',
    async pdfType => {
      const pdf = await PDFDocument.load(await generateVectorPdf(sampleDocument, pdfType));

      for (const [index] of pdf.getPages().entries()) {
        const content = await pageContent(pdf, index);
        expect(content).not.toContain(`<${hexText('sizevera.com')}> Tj`);
        expect(opacityValues(pdf, index)).toEqual([]);
      }
    }
  );
});
