import { describe, it, expect } from 'vitest';
import { findShoeBySize } from '../src/core/data/shoeSizeRegistry';
import { RING_SIZE_TABLE } from '../src/core/data/ringSizeRegistry';
import { buildRingSizerDocument } from '../src/core/printing/ringSizerGeometry';
import { calculateBoxProperties } from '../src/core/geometry/boxGeometry';
import { convertArea } from '../src/core/geometry/roomAreaGeometry';

describe('Critical Audit Regression Tests (ISS-004, ISS-005, ISS-006, ISS-009, ISS-012)', () => {
  it('ISS-004: EU 42 foot length and US equivalents are consistent between Men and Women tables', () => {
    const men42 = findShoeBySize('eu', '42', 'men');
    const women42 = findShoeBySize('eu', '42', 'women');
    expect(men42).toBeDefined();
    expect(women42).toBeDefined();
    expect(women42?.cm).toBe(men42?.cm);
    expect(women42?.cm).toBe(26.5);
    expect(women42?.us_w).toBe('10');
    expect(women42?.us_m).toBe('8.5');
    expect(women42?.uk).toBe('8');
  });

  it('ISS-005: canonical RING_SIZE_TABLE provides consistent US 6 and US 7 metrics', () => {
    const us7 = RING_SIZE_TABLE.find(r => r.us === '7');
    const us6 = RING_SIZE_TABLE.find(r => r.us === '6');
    expect(us7?.diamMm).toBe(17.3);
    expect(us7?.circMm).toBe(54.35);
    expect(us6?.diamMm).toBe(16.51);
    expect(us6?.circMm).toBe(51.87);
  });

  it('ISS-006: Box volume and surface area convert cleanly from cm to inches', () => {
    const box = calculateBoxProperties(40, 30, 20, 0);
    expect(box.volumeCm3).toBe(24000);
    expect(box.surfaceAreaCm2).toBe(5200);
    const volIn3 = box.volumeCm3 / (2.54 ** 3);
    const areaIn2 = box.surfaceAreaCm2 / (2.54 ** 2);
    expect(volIn3).toBeCloseTo(1464.57, 1);
    expect(areaIn2).toBeCloseTo(806.0, 1);
  });

  it('ISS-009: Room area pack coverage converts cleanly between m² and ft²', () => {
    const packM2 = 1.8;
    const packFt2 = convertArea(packM2, 'sq_ft');
    expect(packFt2).toBeCloseTo(19.375, 2);
    const roundTripM2 = packFt2 / 10.7639104;
    expect(roundTripM2).toBeCloseTo(1.8, 4);
  });

  it('ISS-012: Printable Ring Sizer strip mode places vertical calibration below header and avoids footer overlap', () => {
    const doc = buildRingSizerDocument({
      mode: 'strip',
      system: 'us',
      minSize: '4',
      maxSize: '13',
      increment: 0.5,
      paperId: 'letter',
      orientation: 'landscape',
      customWidth: 210,
      customHeight: 297,
      margin: 10
    });
    const page = doc.pages[0];
    const vertText = page.items.find(i => i.type === 'text' && i.text === '50 mm vertical');
    expect(vertText).toBeDefined();
    if (vertText && vertText.type === 'text') {
      // Must be well below header (margin + 35 + 25 = 70 mm) and near right margin
      expect(vertText.y).toBeGreaterThanOrEqual(65);
      expect(vertText.x).toBeGreaterThan(page.widthMm / 2);
    }
    const footerTexts = page.items.filter(
      i => i.type === 'text' && i.y >= page.heightMm - 28
    );
    const ys = footerTexts.map(i => (i.type === 'text' ? i.y : 0));
    const uniqueYs = new Set(ys);
    expect(uniqueYs.size).toBe(ys.length);
  });
});
