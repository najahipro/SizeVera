import { describe, it, expect } from 'vitest';
import { ENVELOPE_REGISTRY, getEnvelopeById } from '../src/core/data/envelopeRegistry';
import { calculatePaperFold } from '../src/core/geometry/printGeometry';

describe('Envelope Size Guide & Document Folding Engine', () => {
  it('correctly provides verified ISO 269 C-series and DL dimensions', () => {
    const c4 = getEnvelopeById('c4')!;
    const c5 = getEnvelopeById('c5')!;
    const c6 = getEnvelopeById('c6')!;
    const dl = getEnvelopeById('dl')!;

    expect(c4.wMm).toBe(229);
    expect(c4.hMm).toBe(324);

    expect(c5.wMm).toBe(162);
    expect(c5.hMm).toBe(229);

    expect(c6.wMm).toBe(114);
    expect(c6.hMm).toBe(162);

    expect(dl.wMm).toBe(110);
    expect(dl.hMm).toBe(220);
  });

  it('correctly provides North American commercial and announcement envelopes', () => {
    const us10 = getEnvelopeById('us10')!;
    const a7 = getEnvelopeById('usa7')!;
    const cat9x12 = getEnvelopeById('cat9x12')!;

    expect(us10.wMm).toBe(104.8);
    expect(us10.hMm).toBe(241.3);

    expect(a7.wMm).toBe(133.4);
    expect(a7.hMm).toBe(184.2);

    expect(cat9x12.wMm).toBe(228.6);
    expect(cat9x12.hMm).toBe(304.8);
  });

  it('calculates folding dimensions for A4 sheet (210x297 mm)', () => {
    // Unfolded
    const noFold = calculatePaperFold(210, 297, 'none', 'long');
    expect(noFold.foldedW).toBe(210);
    expect(noFold.foldedH).toBe(297);

    // Half-fold along long edge (297 / 2 = 148.5)
    const halfFoldLong = calculatePaperFold(210, 297, 'half', 'long');
    expect(halfFoldLong.foldedW).toBe(148.5);
    expect(halfFoldLong.foldedH).toBe(210);

    // Tri-fold along long edge (297 / 3 = 99)
    const triFoldLong = calculatePaperFold(210, 297, 'tri', 'long');
    expect(triFoldLong.foldedW).toBe(99);
    expect(triFoldLong.foldedH).toBe(210);

    // Quarter-fold (both edges divided by 2: 105 x 148.5)
    const quarterFold = calculatePaperFold(210, 297, 'quarter', 'long');
    expect(quarterFold.foldedW).toBe(105);
    expect(quarterFold.foldedH).toBe(148.5);
  });

  it('verifies standard document to envelope matching requirements', () => {
    // Tri-folded A4 is 99 x 210 mm.
    // Adding 3 mm clearance per edge: 99 + 6 = 105 mm, 210 + 6 = 216 mm.
    // A DL envelope is 110 x 220 mm -> Fits with (110 - 99)/2 = 5.5 mm and (220 - 210)/2 = 5.0 mm margin.
    const dl = getEnvelopeById('dl')!;
    const reqMin = 99 + 2 * 3;
    const reqMax = 210 + 2 * 3;

    expect(Math.min(dl.wMm, dl.hMm)).toBeGreaterThanOrEqual(reqMin);
    expect(Math.max(dl.wMm, dl.hMm)).toBeGreaterThanOrEqual(reqMax);
  });
});
