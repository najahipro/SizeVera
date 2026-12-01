import { describe, it, expect } from 'vitest';
import {
  SMARTPHONE_CATALOG,
  getPhoneById,
  filterPhones
} from '../src/core/data/phoneCatalog';

describe('Tool 09: Phone Size Comparison Engine', () => {
  it('loads verified smartphone catalog with required metadata fields', () => {
    expect(SMARTPHONE_CATALOG.length).toBeGreaterThanOrEqual(30);

    for (const phone of SMARTPHONE_CATALOG) {
      expect(phone.id).toBeDefined();
      expect(phone.brand).toBeDefined();
      expect(phone.name).toBeDefined();
      expect(phone.heightMm).toBeGreaterThan(100);
      expect(phone.widthMm).toBeGreaterThan(50);
      expect(phone.thicknessMm).toBeGreaterThan(4);
      expect(phone.sourceUrl).toMatch(/^https?:\/\//);
      expect(phone.verifiedDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(phone.isVerified).toBe(true);
    }
  });

  it('verifies default iPhone 17 specifications', () => {
    const iphone17 = getPhoneById('iphone-17');
    expect(iphone17).toBeDefined();
    expect(iphone17?.heightMm).toBe(149.6);
    expect(iphone17?.widthMm).toBe(71.5);
    expect(iphone17?.thicknessMm).toBe(7.95);
    expect(iphone17?.weightG).toBe(177);
  });

  it('verifies default Galaxy S25 specifications', () => {
    const s25 = getPhoneById('galaxy-s25');
    expect(s25).toBeDefined();
    expect(s25?.heightMm).toBe(146.9);
    expect(s25?.widthMm).toBe(70.5);
    expect(s25?.thicknessMm).toBe(7.20);
    expect(s25?.weightG).toBe(162);
  });

  it('verifies dimension differences between iPhone 17 and Galaxy S25', () => {
    const iphone17 = getPhoneById('iphone-17')!;
    const s25 = getPhoneById('galaxy-s25')!;

    const deltaHeight = iphone17.heightMm - s25.heightMm;
    const deltaWidth = iphone17.widthMm - s25.widthMm;
    const deltaThickness = iphone17.thicknessMm - s25.thicknessMm;
    const deltaWeight = (iphone17.weightG || 0) - (s25.weightG || 0);

    expect(deltaHeight).toBeCloseTo(2.7, 1);
    expect(deltaWidth).toBeCloseTo(1.0, 1);
    expect(deltaThickness).toBeCloseTo(0.75, 2);
    expect(deltaWeight).toBe(15);
  });

  it('filters smartphone catalog by brand and keyword search safely', () => {
    const applePhones = filterPhones('Apple', '');
    expect(applePhones.every(p => p.brand === 'Apple')).toBe(true);

    const pixelPhones = filterPhones('All', 'pixel');
    expect(pixelPhones.every(p => p.name.toLowerCase().includes('pixel') || p.brand.toLowerCase().includes('pixel'))).toBe(true);

    const empty = filterPhones('All', 'non-existent-device-query-xyz');
    expect(empty.length).toBe(0);
  });
});
