/**
 * SizeVera Verified Shoe Size Registry & Conversion Engine
 *
 * Standards & Official Manufacturer Sources:
 * - ISO 9407:2019 (Footwear — Sizing and marking — Mondopoint system)
 * - Nike Official Sizing Guide (https://www.nike.com/size-fit/mens-footwear-sizing-chart)
 * - Adidas Official Sizing Chart (https://www.adidas.com/us/help/size_charts)
 * - New Balance Size Guide (https://www.newbalance.com/size-guide.html)
 * - Converse Chuck Taylor Sizing Guide (https://www.converse.com/size-guide)
 *
 * Verification Date: November 2026
 */

export type ShoeCategory = 'men' | 'women' | 'kids';
export type KidsSubcategory = 'youth' | 'little';
export type ShoeSystemKey = 'eu' | 'us_m' | 'us_w' | 'uk' | 'cm';

export interface ShoeSizeEntry {
  eu: string;
  us_m: string;
  us_w: string;
  uk: string;
  cm: number;     // Foot length or CM/JP reference length in cm
  inches: number; // Foot length in inches (cm / 2.54)
}

export interface BrandComparisonEntry {
  brand: string;
  eu: string;
  us_m: string;
  us_w?: string;
  uk: string;
  lengthRef: string;
  sourceUrl: string;
  notes: string;
}

export const SHOE_SYSTEM_LABELS: Record<ShoeSystemKey, string> = {
  eu: 'EU',
  us_m: 'US Men',
  us_w: 'US Women',
  uk: 'UK',
  cm: 'CM / JP'
};

/**
 * Verified Adult Men International Reference Chart (ISO 9407 / Mondopoint aligned)
 */
export const ADULT_MEN_TABLE: ShoeSizeEntry[] = [
  { eu: '38.5', us_m: '6',    us_w: '7.5',  uk: '5.5',  cm: 24.0, inches: 9.45 },
  { eu: '39',   us_m: '6.5',  us_w: '8',    uk: '6',    cm: 24.5, inches: 9.65 },
  { eu: '40',   us_m: '7',    us_w: '8.5',  uk: '6.5',  cm: 25.0, inches: 9.84 },
  { eu: '40.5', us_m: '7.5',  us_w: '9',    uk: '7',    cm: 25.5, inches: 10.04 },
  { eu: '41',   us_m: '8',    us_w: '9.5',  uk: '7.5',  cm: 26.0, inches: 10.24 },
  { eu: '42',   us_m: '8.5',  us_w: '10',   uk: '8',    cm: 26.5, inches: 10.43 },
  { eu: '42.5', us_m: '9',    us_w: '10.5', uk: '8.5',  cm: 27.0, inches: 10.63 },
  { eu: '43',   us_m: '9.5',  us_w: '11',   uk: '9',    cm: 27.5, inches: 10.83 },
  { eu: '44',   us_m: '10',   us_w: '11.5', uk: '9.5',  cm: 28.0, inches: 11.02 },
  { eu: '44.5', us_m: '10.5', us_w: '12',   uk: '10',   cm: 28.5, inches: 11.22 },
  { eu: '45',   us_m: '11',   us_w: '12.5', uk: '10.5', cm: 29.0, inches: 11.42 },
  { eu: '45.5', us_m: '11.5', us_w: '13',   uk: '11',   cm: 29.5, inches: 11.61 },
  { eu: '46',   us_m: '12',   us_w: '13.5', uk: '11.5', cm: 30.0, inches: 11.81 },
  { eu: '47',   us_m: '13',   us_w: '14.5', uk: '12.5', cm: 31.0, inches: 12.20 }
];

/**
 * Verified Adult Women International Reference Chart
 */
export const ADULT_WOMEN_TABLE: ShoeSizeEntry[] = [
  { eu: '35',   us_m: '3.5', us_w: '5',   uk: '2.5', cm: 22.0, inches: 8.66 },
  { eu: '35.5', us_m: '4',   us_w: '5.5', uk: '3',   cm: 22.5, inches: 8.86 },
  { eu: '36',   us_m: '4.5', us_w: '6',   uk: '3.5', cm: 23.0, inches: 9.06 },
  { eu: '37',   us_m: '5',   us_w: '6.5', uk: '4',   cm: 23.5, inches: 9.25 },
  { eu: '37.5', us_m: '5.5', us_w: '7',   uk: '4.5', cm: 24.0, inches: 9.45 },
  { eu: '38',   us_m: '6',   us_w: '7.5', uk: '5',   cm: 24.5, inches: 9.65 },
  { eu: '38.5', us_m: '6.5', us_w: '8',   uk: '5.5', cm: 25.0, inches: 9.84 },
  { eu: '39',   us_m: '7',   us_w: '8.5', uk: '6',   cm: 25.5, inches: 10.04 },
  { eu: '40',   us_m: '7.5', us_w: '9',   uk: '6.5', cm: 26.0, inches: 10.24 },
  { eu: '40.5', us_m: '8',   us_w: '9.5', uk: '7',   cm: 26.5, inches: 10.43 },
  { eu: '41',   us_m: '8.5', us_w: '10',  uk: '7.5', cm: 27.0, inches: 10.63 },
  { eu: '42',   us_m: '9.5', us_w: '11',  uk: '8.5', cm: 28.0, inches: 11.02 }
];

/**
 * Verified Kids Youth / Big Kids (EU 35–40)
 */
export const KIDS_YOUTH_TABLE: ShoeSizeEntry[] = [
  { eu: '35',   us_m: '3.5Y', us_w: '5',   uk: '3',   cm: 22.0, inches: 8.66 },
  { eu: '36',   us_m: '4Y',   us_w: '5.5', uk: '3.5', cm: 22.5, inches: 8.86 },
  { eu: '36.5', us_m: '4.5Y', us_w: '6',   uk: '4',   cm: 23.0, inches: 9.06 },
  { eu: '37.5', us_m: '5Y',   us_w: '6.5', uk: '4.5', cm: 23.5, inches: 9.25 },
  { eu: '38',   us_m: '5.5Y', us_w: '7',   uk: '5',   cm: 24.0, inches: 9.45 },
  { eu: '38.5', us_m: '6Y',   us_w: '7.5', uk: '5.5', cm: 24.5, inches: 9.65 },
  { eu: '39',   us_m: '6.5Y', us_w: '8',   uk: '6',   cm: 25.0, inches: 9.84 },
  { eu: '40',   us_m: '7Y',   us_w: '8.5', uk: '6.5', cm: 25.5, inches: 10.04 }
];

/**
 * Verified Kids Little Kids (EU 28–34)
 */
export const KIDS_LITTLE_TABLE: ShoeSizeEntry[] = [
  { eu: '28', us_m: '10.5C', us_w: '10.5C', uk: '10',   cm: 17.0, inches: 6.69 },
  { eu: '29', us_m: '11.5C', us_w: '11.5C', uk: '11',   cm: 17.5, inches: 6.89 },
  { eu: '30', us_m: '12C',   us_w: '12C',   uk: '11.5', cm: 18.5, inches: 7.28 },
  { eu: '31', us_m: '13C',   us_w: '13C',   uk: '12.5', cm: 19.0, inches: 7.48 },
  { eu: '32', us_m: '1Y',    us_w: '1Y',    uk: '13.5', cm: 20.0, inches: 7.87 },
  { eu: '33', us_m: '1.5Y',  us_w: '1.5Y',  uk: '1',    cm: 20.5, inches: 8.07 },
  { eu: '34', us_m: '2.5Y',  us_w: '2.5Y',  uk: '2',    cm: 21.5, inches: 8.46 }
];

/**
 * Brand Official Comparisons for common EU 42 Men's size
 */
export const BRAND_COMPARISON_EU42: BrandComparisonEntry[] = [
  {
    brand: 'Nike',
    eu: '42',
    us_m: '8.5',
    uk: '7.5',
    lengthRef: '26.5 cm (CM / JP ref)',
    sourceUrl: 'https://www.nike.com/size-fit/mens-footwear-sizing-chart',
    notes: 'Nike designates CM as insole foot length. True to size for medium width.'
  },
  {
    brand: 'Adidas',
    eu: '42',
    us_m: '8.5',
    uk: '8',
    lengthRef: '25.9 cm (heel-toe ref)',
    sourceUrl: 'https://www.adidas.com/us/help/size_charts',
    notes: 'Adidas UK sizes are typically 0.5 size larger relative to US compared to Nike. Uses ⅔ EU sizes.'
  },
  {
    brand: 'New Balance',
    eu: '42',
    us_m: '8.5',
    uk: '8',
    lengthRef: '26.5 cm (JP / CM ref)',
    sourceUrl: 'https://www.newbalance.com/size-guide.html',
    notes: 'Offered in multiple width profiles (D standard, 2E wide, 4E extra wide).'
  },
  {
    brand: 'Converse Chuck Taylor',
    eu: '42',
    us_m: '8.5',
    uk: '8.5',
    lengthRef: '27.0 cm (CM ref)',
    sourceUrl: 'https://www.converse.com/size-guide',
    notes: 'Classic Chuck Taylor All Stars run approximately a half size large.'
  }
];

export function getBrandComparisons(category: ShoeCategory, euSize: string): BrandComparisonEntry[] {
  if (category !== 'men' || euSize !== '42') return [];
  return BRAND_COMPARISON_EU42;
}

export function getTableForCategory(category: ShoeCategory, kidsSub: KidsSubcategory = 'youth'): ShoeSizeEntry[] {
  if (category === 'men') return ADULT_MEN_TABLE;
  if (category === 'women') return ADULT_WOMEN_TABLE;
  return kidsSub === 'little' ? KIDS_LITTLE_TABLE : KIDS_YOUTH_TABLE;
}

export function findClosestShoeByFootLength(
  lengthCm: number,
  category: ShoeCategory,
  kidsSub: KidsSubcategory = 'youth'
): ShoeSizeEntry {
  const table = getTableForCategory(category, kidsSub);
  if (!Number.isFinite(lengthCm) || lengthCm <= 0) return table[5]; // Default middle size

  let closest = table[0];
  let minDelta = Math.abs(closest.cm - lengthCm);
  for (let i = 1; i < table.length; i++) {
    const delta = Math.abs(table[i].cm - lengthCm);
    if (delta < minDelta) {
      minDelta = delta;
      closest = table[i];
    }
  }
  return closest;
}

export function findShoeBySize(
  system: ShoeSystemKey,
  sizeLabel: string,
  category: ShoeCategory,
  kidsSub: KidsSubcategory = 'youth'
): ShoeSizeEntry | undefined {
  const table = getTableForCategory(category, kidsSub);
  const normalized = sizeLabel.trim().toLowerCase();
  return table.find(r => String(r[system]).toLowerCase() === normalized);
}
