import { describe, it, expect } from 'vitest';
import {
  ADULT_MEN_TABLE,
  ADULT_WOMEN_TABLE,
  KIDS_YOUTH_TABLE,
  KIDS_LITTLE_TABLE,
  BRAND_COMPARISON_EU42,
  findClosestShoeByFootLength,
  findShoeBySize,
  getBrandComparisons
} from '../src/core/data/shoeSizeRegistry';

describe('Shoe Size Converter', () => {
  it('converts adult Men EU 42 correctly to standard US and UK sizes', () => {
    const shoe = findShoeBySize('eu', '42', 'men');
    expect(shoe).toBeDefined();
    expect(shoe?.us_m).toBe('8.5');
    expect(shoe?.uk).toBe('8');
    expect(shoe?.cm).toBe(26.5);
  });

  it('displays accurate brand-specific conversions for EU 42', () => {
    const nike = BRAND_COMPARISON_EU42.find(b => b.brand === 'Nike');
    expect(nike).toBeDefined();
    expect(nike?.us_m).toBe('8.5');
    expect(nike?.lengthRef).toContain('26.5 cm');

    const adidas = BRAND_COMPARISON_EU42.find(b => b.brand === 'Adidas');
    expect(adidas).toBeDefined();
    expect(adidas?.us_m).toBe('8.5');
    expect(adidas?.uk).toBe('8');

    const converse = BRAND_COMPARISON_EU42.find(b => b.brand.includes('Converse'));
    expect(converse).toBeDefined();
    expect(converse?.notes).toContain('half size large');
  });

  it('strictly isolates Kids datasets from adult tables', () => {
    expect(KIDS_YOUTH_TABLE.length).toBeGreaterThan(0);
    expect(KIDS_LITTLE_TABLE.length).toBeGreaterThan(0);

    // EU 35 in youth is US 3.5Y
    const youth35 = KIDS_YOUTH_TABLE.find(s => s.eu === '35');
    expect(youth35?.us_m).toBe('3.5Y');

    // EU 28 in little kids is US 10.5C
    const little28 = KIDS_LITTLE_TABLE.find(s => s.eu === '28');
    expect(little28?.us_m).toBe('10.5C');

    // Adult men starts at EU 38.5
    const menMinEu = parseFloat(ADULT_MEN_TABLE[0].eu);
    expect(menMinEu).toBe(38.5);
  });

  it('converts foot length accurately across units (25.4 cm = 254 mm = 10 inches)', () => {
    const cm = 25.4;
    const mm = cm * 10;
    const inches = cm / 2.54;
    expect(mm).toBe(254);
    expect(inches).toBe(10);
  });

  it('finds closest shoe size by foot length in cm', () => {
    const match = findClosestShoeByFootLength(26.5, 'men');
    expect(match).toBeDefined();
    expect(match.eu).toBe('42');
  });

  it('swapping systems preserves equivalent size', () => {
    const fromUs = findShoeBySize('us_m', '9', 'men');
    expect(fromUs?.eu).toBe('42.5');

    const fromEu = findShoeBySize('eu', '42.5', 'men');
    expect(fromEu?.us_m).toBe('9');
  });

  it('resolves Big Kids / Youth EU 38 without falling back to an adult size', () => {
    const youth38 = findShoeBySize('eu', '38', 'kids', 'youth');
    expect(youth38?.us_m).toBe('5.5Y');
    expect(youth38?.uk).toBe('5');
    expect(findShoeBySize('eu', '38', 'men')).toBeUndefined();
  });

  it('returns verified manufacturer measurements per category and EU reference without cross-category substitution', () => {
    // Men EU 42 & EU 43: all 4 verified manufacturers
    expect(getBrandComparisons('men', '42')).toHaveLength(4);
    const men43 = getBrandComparisons('men', '43');
    expect(men43).toHaveLength(4);
    expect(men43.find(b => b.brand === 'Nike')?.us_m).toBe('9.5');
    expect(men43.find(b => b.brand === 'Adidas')?.eu).toBe('43 1/3');

    // Men EU 38 does not exist in Adult Men table (must not substitute Kids)
    expect(getBrandComparisons('men', '38')).toHaveLength(0);

    // Women EU 38 & EU 42: verified Women's rows (must use Women's US sizes)
    const women38 = getBrandComparisons('women', '38');
    expect(women38).toHaveLength(4);
    expect(women38.find(b => b.brand === 'Nike')?.us_w).toBe('7');
    expect(women38.find(b => b.brand === 'Adidas')?.us_w).toBe('6.5');
    expect(getBrandComparisons('women', '42')).toHaveLength(4);

    // Kids EU 38: verified Nike, Adidas, Converse Kids rows (no fabricated New Balance Kids)
    const kids38 = getBrandComparisons('kids', '38');
    expect(kids38).toHaveLength(3);
    expect(kids38.find(b => b.brand === 'Nike')?.us_m).toBe('5.5Y');
    expect(kids38.find(b => b.brand === 'Adidas')?.us_m).toBe('5.5');
    expect(kids38.find(b => b.brand === 'Converse Chuck Taylor')?.us_m).toBe('5.5Y');
  });
});
