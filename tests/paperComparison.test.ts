import { describe, it, expect } from 'vitest';
import { PAPER_REGISTRY, getPaperById, filterPapers } from '../src/core/data/paperRegistry';

describe('Paper Size Registry and Logic', () => {
  it('contains ISO A-series sheets from A0 through A10 with exact dimensions', () => {
    const a0 = getPaperById('a0');
    const a3 = getPaperById('a3');
    const a4 = getPaperById('a4');
    const a5 = getPaperById('a5');
    const a10 = getPaperById('a10');

    expect(a0).toBeDefined();
    expect(a0?.w).toBe(841);
    expect(a0?.h).toBe(1189);

    expect(a3).toBeDefined();
    expect(a3?.w).toBe(297);
    expect(a3?.h).toBe(420);

    expect(a4).toBeDefined();
    expect(a4?.w).toBe(210);
    expect(a4?.h).toBe(297);

    expect(a5).toBeDefined();
    expect(a5?.w).toBe(148);
    expect(a5?.h).toBe(210);

    expect(a10).toBeDefined();
    expect(a10?.w).toBe(26);
    expect(a10?.h).toBe(37);
  });

  it('correctly calculates A4 area as 50% of A3', () => {
    const a3 = getPaperById('a3')!;
    const a4 = getPaperById('a4')!;

    const a3Area = a3.w * a3.h;
    const a4Area = a4.w * a4.h;

    // In ISO 216 integer roundings: 210*297 = 62370, 297*420 = 124740 -> exact 50.0%
    const ratio = (a4Area / a3Area) * 100;
    expect(ratio).toBeCloseTo(50.0, 1);
  });

  it('distinguishes ISO B4 from Japanese JIS B4', () => {
    const isoB4 = getPaperById('b4')!;
    const jisB4 = getPaperById('jis-b4')!;

    expect(isoB4.w).toBe(250);
    expect(isoB4.h).toBe(353);

    expect(jisB4.w).toBe(257);
    expect(jisB4.h).toBe(364);

    expect(isoB4.family).toBe('ISO B');
    expect(jisB4.family).toBe('JIS B');
  });

  it('includes commercial press formats SRA3 and RA3', () => {
    const sra3 = getPaperById('sra3')!;
    const ra3 = getPaperById('ra3')!;

    expect(sra3.w).toBe(320);
    expect(sra3.h).toBe(450);

    expect(ra3.w).toBe(305);
    expect(ra3.h).toBe(430);
  });

  it('includes North American formats Letter, Legal, Tabloid', () => {
    const letter = getPaperById('letter')!;
    const legal = getPaperById('legal')!;
    const tabloid = getPaperById('tabloid')!;

    expect(letter.w).toBe(215.9);
    expect(letter.h).toBe(279.4);

    expect(legal.w).toBe(215.9);
    expect(legal.h).toBe(355.6);

    expect(tabloid.w).toBe(279.4);
    expect(tabloid.h).toBe(431.8);
  });

  it('filters formats by family correctly', () => {
    const isoPapers = filterPapers('ISO A');
    expect(isoPapers.length).toBe(11); // A0 to A10
    expect(isoPapers.every(p => p.family === 'ISO A')).toBe(true);

    const naPapers = filterPapers('NA');
    expect(naPapers.length).toBeGreaterThanOrEqual(3);
  });
});
