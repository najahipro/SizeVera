/**
 * SizeVera Verified Shoe Size Registry & Conversion Engine
 *
 * Standards & Official Manufacturer Sources:
 * - ISO 9407:2019 (Footwear — Sizing and marking — Mondopoint system)
 * - Nike Official Sizing Guides (US Market):
 *   - Men: https://www.nike.com/size-fit/mens-footwear-sizing-chart
 *   - Women: https://www.nike.com/size-fit/womens-footwear-sizing-chart
 *   - Kids: https://www.nike.com/size-fit/kids-footwear-sizing-chart
 * - Adidas Official Sizing Charts (US Market):
 *   - Adult & Kids: https://www.adidas.com/us/help/size_charts
 * - New Balance Official Size Guide (US Market):
 *   - Men & Women: https://www.newbalance.com/size-guide.html
 * - Converse Official Size Guide (US Market — Chuck Taylor All Star / Chuck 70):
 *   - Adult & Kids: https://www.converse.com/size-guide
 *
 * Verification Date: December 2026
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
  category: ShoeCategory;
  eu: string;          // Exact manufacturer EU label (e.g. "42", "43 1/3")
  refEu: string;       // Reference EU key this entry maps to in SizeVera tables
  us_m: string;        // US size for the active category (Men's US, Women's US, or Kids' US)
  us_w?: string;       // Explicit Women's US size when applicable
  uk: string;
  lengthRef: string;   // Explicit measurement definition (e.g. heel-to-toe foot length vs CM/JP label)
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

export const BRAND_OFFICIAL_SOURCES = [
  {
    id: 'nike',
    brand: 'Nike',
    urls: {
      men: 'https://www.nike.com/size-fit/mens-footwear-sizing-chart',
      women: 'https://www.nike.com/size-fit/womens-footwear-sizing-chart',
      kids: 'https://www.nike.com/size-fit/kids-footwear-sizing-chart'
    }
  },
  {
    id: 'adidas',
    brand: 'Adidas',
    urls: {
      men: 'https://www.adidas.com/us/help/size_charts',
      women: 'https://www.adidas.com/us/help/size_charts',
      kids: 'https://www.adidas.com/us/help/size_charts'
    }
  },
  {
    id: 'nb',
    brand: 'New Balance',
    urls: {
      men: 'https://www.newbalance.com/size-guide.html',
      women: 'https://www.newbalance.com/size-guide.html',
      kids: 'https://www.newbalance.com/size-guide.html'
    }
  },
  {
    id: 'converse',
    brand: 'Converse Chuck Taylor',
    urls: {
      men: 'https://www.converse.com/size-guide',
      women: 'https://www.converse.com/size-guide',
      kids: 'https://www.converse.com/size-guide'
    }
  }
] as const;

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
  { eu: '35',   us_m: '3',   us_w: '4.5', uk: '2.5', cm: 21.5, inches: 8.46 },
  { eu: '35.5', us_m: '3.5', us_w: '5',   uk: '3',   cm: 22.0, inches: 8.66 },
  { eu: '36',   us_m: '4',   us_w: '5.5', uk: '3.5', cm: 22.5, inches: 8.86 },
  { eu: '37',   us_m: '4.5', us_w: '6',   uk: '4',   cm: 23.0, inches: 9.06 },
  { eu: '37.5', us_m: '5',   us_w: '6.5', uk: '4.5', cm: 23.5, inches: 9.25 },
  { eu: '38',   us_m: '5.5', us_w: '7',   uk: '5',   cm: 23.8, inches: 9.37 },
  { eu: '38.5', us_m: '6',   us_w: '7.5', uk: '5.5', cm: 24.0, inches: 9.45 },
  { eu: '39',   us_m: '6.5', us_w: '8',   uk: '6',   cm: 24.5, inches: 9.65 },
  { eu: '40',   us_m: '7',   us_w: '8.5', uk: '6.5', cm: 25.0, inches: 9.84 },
  { eu: '40.5', us_m: '7.5', us_w: '9',   uk: '7',   cm: 25.5, inches: 10.04 },
  { eu: '41',   us_m: '8',   us_w: '9.5', uk: '7.5', cm: 26.0, inches: 10.24 },
  { eu: '42',   us_m: '8.5', us_w: '10',  uk: '8',   cm: 26.5, inches: 10.43 }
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

const NIKE_MEN_URL = 'https://www.nike.com/size-fit/mens-footwear-sizing-chart';
const NIKE_WOMEN_URL = 'https://www.nike.com/size-fit/womens-footwear-sizing-chart';
const NIKE_KIDS_URL = 'https://www.nike.com/size-fit/kids-footwear-sizing-chart';
const ADIDAS_URL = 'https://www.adidas.com/us/help/size_charts';
const NB_URL = 'https://www.newbalance.com/size-guide.html';
const CONVERSE_URL = 'https://www.converse.com/size-guide';

/**
 * Verified Official Manufacturer Brand Comparison Registry
 * Covers Men, Women, and Kids (where official manufacturer charts publish exact EU mappings).
 */
export const VERIFIED_BRAND_COMPARISONS: BrandComparisonEntry[] = [
  // ========================
  // MEN — NIKE (Official US Men's Footwear Sizing Chart; CM/JP label)
  // ========================
  { brand: 'Nike', category: 'men', refEu: '38.5', eu: '38.5', us_m: '6',    uk: '5.5',  lengthRef: '24.0 cm (CM / JP label)', sourceUrl: NIKE_MEN_URL, notes: 'Nike CM/JP label is a regional sizing indicator, slightly longer than bare foot length.' },
  { brand: 'Nike', category: 'men', refEu: '39',   eu: '39',   us_m: '6.5',  uk: '6',    lengthRef: '24.5 cm (CM / JP label)', sourceUrl: NIKE_MEN_URL, notes: 'Nike CM/JP label is a regional sizing indicator.' },
  { brand: 'Nike', category: 'men', refEu: '40',   eu: '40',   us_m: '7',    uk: '6',    lengthRef: '25.0 cm (CM / JP label)', sourceUrl: NIKE_MEN_URL, notes: 'Nike CM/JP label is a regional sizing indicator.' },
  { brand: 'Nike', category: 'men', refEu: '40.5', eu: '40.5', us_m: '7.5',  uk: '6.5',  lengthRef: '25.5 cm (CM / JP label)', sourceUrl: NIKE_MEN_URL, notes: 'Nike CM/JP label is a regional sizing indicator.' },
  { brand: 'Nike', category: 'men', refEu: '41',   eu: '41',   us_m: '8',    uk: '7',    lengthRef: '26.0 cm (CM / JP label)', sourceUrl: NIKE_MEN_URL, notes: 'Nike CM/JP label is a regional sizing indicator.' },
  { brand: 'Nike', category: 'men', refEu: '42',   eu: '42',   us_m: '8.5',  uk: '7.5',  lengthRef: '26.5 cm (CM / JP ref)',   sourceUrl: NIKE_MEN_URL, notes: 'Nike designates CM as insole/JP reference length. True to size for medium width.' },
  { brand: 'Nike', category: 'men', refEu: '42.5', eu: '42.5', us_m: '9',    uk: '8',    lengthRef: '27.0 cm (CM / JP label)', sourceUrl: NIKE_MEN_URL, notes: 'Nike CM/JP label is a regional sizing indicator.' },
  { brand: 'Nike', category: 'men', refEu: '43',   eu: '43',   us_m: '9.5',  uk: '8.5',  lengthRef: '27.5 cm (CM / JP label)', sourceUrl: NIKE_MEN_URL, notes: 'Nike CM/JP label is a regional sizing indicator.' },
  { brand: 'Nike', category: 'men', refEu: '44',   eu: '44',   us_m: '10',   uk: '9',    lengthRef: '28.0 cm (CM / JP label)', sourceUrl: NIKE_MEN_URL, notes: 'Nike CM/JP label is a regional sizing indicator.' },
  { brand: 'Nike', category: 'men', refEu: '44.5', eu: '44.5', us_m: '10.5', uk: '9.5',  lengthRef: '28.5 cm (CM / JP label)', sourceUrl: NIKE_MEN_URL, notes: 'Nike CM/JP label is a regional sizing indicator.' },
  { brand: 'Nike', category: 'men', refEu: '45',   eu: '45',   us_m: '11',   uk: '10',   lengthRef: '29.0 cm (CM / JP label)', sourceUrl: NIKE_MEN_URL, notes: 'Nike CM/JP label is a regional sizing indicator.' },
  { brand: 'Nike', category: 'men', refEu: '45.5', eu: '45.5', us_m: '11.5', uk: '10.5', lengthRef: '29.5 cm (CM / JP label)', sourceUrl: NIKE_MEN_URL, notes: 'Nike CM/JP label is a regional sizing indicator.' },
  { brand: 'Nike', category: 'men', refEu: '46',   eu: '46',   us_m: '12',   uk: '11',   lengthRef: '30.0 cm (CM / JP label)', sourceUrl: NIKE_MEN_URL, notes: 'Nike CM/JP label is a regional sizing indicator.' },
  { brand: 'Nike', category: 'men', refEu: '47',   eu: '47.5', us_m: '13',   uk: '12',   lengthRef: '31.0 cm (CM / JP label)', sourceUrl: NIKE_MEN_URL, notes: 'Nike jumps from EU 46 to EU 47.5 for US Men 13.' },

  // ========================
  // MEN — ADIDAS (Official US Adult Chart; Heel-to-Toe foot length; uses 1/3 & 2/3 EU steps)
  // ========================
  { brand: 'Adidas', category: 'men', refEu: '38.5', eu: '38 2/3', us_m: '6',    uk: '5.5',  lengthRef: '23.8 cm (heel-toe foot length)', sourceUrl: ADIDAS_URL, notes: 'Adidas uses 1/3 and 2/3 EU increments; UK is 0.5 below US Men.' },
  { brand: 'Adidas', category: 'men', refEu: '39',   eu: '39 1/3', us_m: '6.5',  uk: '6',    lengthRef: '24.2 cm (heel-toe foot length)', sourceUrl: ADIDAS_URL, notes: 'Adidas official nearest step is EU 39 1/3.' },
  { brand: 'Adidas', category: 'men', refEu: '40',   eu: '40',     us_m: '7',    uk: '6.5',  lengthRef: '24.6 cm (heel-toe foot length)', sourceUrl: ADIDAS_URL, notes: 'Adidas publishes heel-to-toe foot length in cm.' },
  { brand: 'Adidas', category: 'men', refEu: '40.5', eu: '40 2/3', us_m: '7.5',  uk: '7',    lengthRef: '25.0 cm (heel-toe foot length)', sourceUrl: ADIDAS_URL, notes: 'Adidas official nearest step is EU 40 2/3.' },
  { brand: 'Adidas', category: 'men', refEu: '41',   eu: '41 1/3', us_m: '8',    uk: '7.5',  lengthRef: '25.5 cm (heel-toe foot length)', sourceUrl: ADIDAS_URL, notes: 'Adidas official nearest step is EU 41 1/3.' },
  { brand: 'Adidas', category: 'men', refEu: '42',   eu: '42',     us_m: '8.5',  uk: '8',    lengthRef: '25.9 cm (heel-toe ref)',         sourceUrl: ADIDAS_URL, notes: 'Adidas UK sizes are typically 0.5 size larger relative to US compared to Nike. Uses ⅔ EU sizes.' },
  { brand: 'Adidas', category: 'men', refEu: '42.5', eu: '42 2/3', us_m: '9',    uk: '8.5',  lengthRef: '26.3 cm (heel-toe foot length)', sourceUrl: ADIDAS_URL, notes: 'Adidas official nearest step is EU 42 2/3.' },
  { brand: 'Adidas', category: 'men', refEu: '43',   eu: '43 1/3', us_m: '9.5',  uk: '9',    lengthRef: '26.7 cm (heel-toe foot length)', sourceUrl: ADIDAS_URL, notes: 'Adidas official nearest step is EU 43 1/3.' },
  { brand: 'Adidas', category: 'men', refEu: '44',   eu: '44',     us_m: '10',   uk: '9.5',  lengthRef: '27.1 cm (heel-toe foot length)', sourceUrl: ADIDAS_URL, notes: 'Adidas publishes heel-to-toe foot length in cm.' },
  { brand: 'Adidas', category: 'men', refEu: '44.5', eu: '44 2/3', us_m: '10.5', uk: '10',   lengthRef: '27.6 cm (heel-toe foot length)', sourceUrl: ADIDAS_URL, notes: 'Adidas official nearest step is EU 44 2/3.' },
  { brand: 'Adidas', category: 'men', refEu: '45',   eu: '45 1/3', us_m: '11',   uk: '10.5', lengthRef: '28.0 cm (heel-toe foot length)', sourceUrl: ADIDAS_URL, notes: 'Adidas official nearest step is EU 45 1/3.' },
  { brand: 'Adidas', category: 'men', refEu: '46',   eu: '46',     us_m: '11.5', uk: '11',   lengthRef: '28.4 cm (heel-toe foot length)', sourceUrl: ADIDAS_URL, notes: 'Adidas EU 46 corresponds to US Men 11.5 (28.4 cm heel-toe).' },
  { brand: 'Adidas', category: 'men', refEu: '47',   eu: '47 1/3', us_m: '12.5', uk: '12',   lengthRef: '29.3 cm (heel-toe foot length)', sourceUrl: ADIDAS_URL, notes: 'Adidas official nearest step is EU 47 1/3.' },

  // ========================
  // MEN — NEW BALANCE (Official US Men's/Unisex Chart; Foot Length CM)
  // ========================
  { brand: 'New Balance', category: 'men', refEu: '38.5', eu: '38.5', us_m: '6',    uk: '5.5',  lengthRef: '24.0 cm (foot length)', sourceUrl: NB_URL, notes: 'Standard Men width is D; available in wide (2E/4E).' },
  { brand: 'New Balance', category: 'men', refEu: '39',   eu: '39.5', us_m: '6.5',  uk: '6',    lengthRef: '24.5 cm (foot length)', sourceUrl: NB_URL, notes: 'New Balance uses EU 39.5 for US Men 6.5.' },
  { brand: 'New Balance', category: 'men', refEu: '40',   eu: '40',   us_m: '7',    uk: '6.5',  lengthRef: '25.0 cm (foot length)', sourceUrl: NB_URL, notes: 'Standard Men width is D.' },
  { brand: 'New Balance', category: 'men', refEu: '40.5', eu: '40.5', us_m: '7.5',  uk: '7',    lengthRef: '25.5 cm (foot length)', sourceUrl: NB_URL, notes: 'Standard Men width is D.' },
  { brand: 'New Balance', category: 'men', refEu: '41',   eu: '41.5', us_m: '8',    uk: '7.5',  lengthRef: '26.0 cm (foot length)', sourceUrl: NB_URL, notes: 'New Balance uses EU 41.5 for US Men 8.' },
  { brand: 'New Balance', category: 'men', refEu: '42',   eu: '42',   us_m: '8.5',  uk: '8',    lengthRef: '26.5 cm (JP / CM ref)', sourceUrl: NB_URL, notes: 'Offered in multiple width profiles (D standard, 2E wide, 4E extra wide).' },
  { brand: 'New Balance', category: 'men', refEu: '42.5', eu: '42.5', us_m: '9',    uk: '8.5',  lengthRef: '27.0 cm (foot length)', sourceUrl: NB_URL, notes: 'Standard Men width is D.' },
  { brand: 'New Balance', category: 'men', refEu: '43',   eu: '43',   us_m: '9.5',  uk: '9',    lengthRef: '27.5 cm (foot length)', sourceUrl: NB_URL, notes: 'Standard Men width is D.' },
  { brand: 'New Balance', category: 'men', refEu: '44',   eu: '44',   us_m: '10',   uk: '9.5',  lengthRef: '28.0 cm (foot length)', sourceUrl: NB_URL, notes: 'Standard Men width is D.' },
  { brand: 'New Balance', category: 'men', refEu: '44.5', eu: '44.5', us_m: '10.5', uk: '10',   lengthRef: '28.5 cm (foot length)', sourceUrl: NB_URL, notes: 'Standard Men width is D.' },
  { brand: 'New Balance', category: 'men', refEu: '45',   eu: '45',   us_m: '11',   uk: '10.5', lengthRef: '29.0 cm (foot length)', sourceUrl: NB_URL, notes: 'Standard Men width is D.' },
  { brand: 'New Balance', category: 'men', refEu: '45.5', eu: '45.5', us_m: '11.5', uk: '11',   lengthRef: '29.5 cm (foot length)', sourceUrl: NB_URL, notes: 'Standard Men width is D.' },
  { brand: 'New Balance', category: 'men', refEu: '46',   eu: '46.5', us_m: '12',   uk: '11.5', lengthRef: '30.0 cm (foot length)', sourceUrl: NB_URL, notes: 'New Balance uses EU 46.5 for US Men 12.' },
  { brand: 'New Balance', category: 'men', refEu: '47',   eu: '47',   us_m: '12.5', uk: '12',   lengthRef: '30.5 cm (foot length)', sourceUrl: NB_URL, notes: 'Standard Men width is D.' },

  // ========================
  // MEN — CONVERSE CHUCK TAYLOR (Official US Adult Chart; Foot Length CM; runs ~0.5 large)
  // ========================
  { brand: 'Converse Chuck Taylor', category: 'men', refEu: '39',   eu: '39',   us_m: '6',    uk: '6',    lengthRef: '24.5 cm (foot length)', sourceUrl: CONVERSE_URL, notes: 'Classic Chuck Taylor All Stars run approximately a half size large.' },
  { brand: 'Converse Chuck Taylor', category: 'men', refEu: '40',   eu: '40',   us_m: '7',    uk: '7',    lengthRef: '25.5 cm (foot length)', sourceUrl: CONVERSE_URL, notes: 'Classic Chuck Taylor All Stars run approximately a half size large.' },
  { brand: 'Converse Chuck Taylor', category: 'men', refEu: '41',   eu: '41',   us_m: '7.5',  uk: '7.5',  lengthRef: '26.0 cm (foot length)', sourceUrl: CONVERSE_URL, notes: 'Classic Chuck Taylor All Stars run approximately a half size large.' },
  { brand: 'Converse Chuck Taylor', category: 'men', refEu: '42',   eu: '42',   us_m: '8.5',  uk: '8.5',  lengthRef: '27.0 cm (CM ref)',      sourceUrl: CONVERSE_URL, notes: 'Classic Chuck Taylor All Stars run approximately a half size large.' },
  { brand: 'Converse Chuck Taylor', category: 'men', refEu: '42.5', eu: '42.5', us_m: '9',    uk: '9',    lengthRef: '27.5 cm (foot length)', sourceUrl: CONVERSE_URL, notes: 'Classic Chuck Taylor All Stars run approximately a half size large.' },
  { brand: 'Converse Chuck Taylor', category: 'men', refEu: '43',   eu: '43',   us_m: '9.5',  uk: '9.5',  lengthRef: '28.0 cm (foot length)', sourceUrl: CONVERSE_URL, notes: 'Classic Chuck Taylor All Stars run approximately a half size large.' },
  { brand: 'Converse Chuck Taylor', category: 'men', refEu: '44',   eu: '44',   us_m: '10',   uk: '10',   lengthRef: '28.5 cm (foot length)', sourceUrl: CONVERSE_URL, notes: 'Classic Chuck Taylor All Stars run approximately a half size large.' },
  { brand: 'Converse Chuck Taylor', category: 'men', refEu: '44.5', eu: '44.5', us_m: '10.5', uk: '10.5', lengthRef: '29.0 cm (foot length)', sourceUrl: CONVERSE_URL, notes: 'Classic Chuck Taylor All Stars run approximately a half size large.' },
  { brand: 'Converse Chuck Taylor', category: 'men', refEu: '45',   eu: '45',   us_m: '11',   uk: '11',   lengthRef: '29.5 cm (foot length)', sourceUrl: CONVERSE_URL, notes: 'Classic Chuck Taylor All Stars run approximately a half size large.' },
  { brand: 'Converse Chuck Taylor', category: 'men', refEu: '46',   eu: '46',   us_m: '11.5', uk: '11.5', lengthRef: '30.0 cm (foot length)', sourceUrl: CONVERSE_URL, notes: 'Classic Chuck Taylor All Stars run approximately a half size large.' },

  // ========================
  // WOMEN — NIKE (Official US Women's Footwear Sizing Chart; CM/JP label)
  // ========================
  { brand: 'Nike', category: 'women', refEu: '35.5', eu: '35.5', us_m: '5',    us_w: '5',    uk: '2.5', lengthRef: '22.0 cm (CM / JP label)', sourceUrl: NIKE_WOMEN_URL, notes: 'Nike Women sizing; CM/JP label.' },
  { brand: 'Nike', category: 'women', refEu: '36',   eu: '36',   us_m: '5.5',  us_w: '5.5',  uk: '3',   lengthRef: '22.5 cm (CM / JP label)', sourceUrl: NIKE_WOMEN_URL, notes: 'Nike Women sizing; CM/JP label.' },
  { brand: 'Nike', category: 'women', refEu: '37.5', eu: '37.5', us_m: '6.5',  us_w: '6.5',  uk: '4',   lengthRef: '23.5 cm (CM / JP label)', sourceUrl: NIKE_WOMEN_URL, notes: 'Nike Women sizing; CM/JP label.' },
  { brand: 'Nike', category: 'women', refEu: '38',   eu: '38',   us_m: '7',    us_w: '7',    uk: '4.5', lengthRef: '24.0 cm (CM / JP label)', sourceUrl: NIKE_WOMEN_URL, notes: 'Nike Women sizing; CM/JP label.' },
  { brand: 'Nike', category: 'women', refEu: '38.5', eu: '38.5', us_m: '7.5',  us_w: '7.5',  uk: '5',   lengthRef: '24.5 cm (CM / JP label)', sourceUrl: NIKE_WOMEN_URL, notes: 'Nike Women sizing; CM/JP label.' },
  { brand: 'Nike', category: 'women', refEu: '39',   eu: '39',   us_m: '8',    us_w: '8',    uk: '5.5', lengthRef: '25.0 cm (CM / JP label)', sourceUrl: NIKE_WOMEN_URL, notes: 'Nike Women sizing; CM/JP label.' },
  { brand: 'Nike', category: 'women', refEu: '40',   eu: '40',   us_m: '8.5',  us_w: '8.5',  uk: '6',   lengthRef: '25.5 cm (CM / JP label)', sourceUrl: NIKE_WOMEN_URL, notes: 'Nike Women sizing; CM/JP label.' },
  { brand: 'Nike', category: 'women', refEu: '40.5', eu: '40.5', us_m: '9',    us_w: '9',    uk: '6.5', lengthRef: '26.0 cm (CM / JP label)', sourceUrl: NIKE_WOMEN_URL, notes: 'Nike Women sizing; CM/JP label.' },
  { brand: 'Nike', category: 'women', refEu: '41',   eu: '41',   us_m: '9.5',  us_w: '9.5',  uk: '7',   lengthRef: '26.5 cm (CM / JP label)', sourceUrl: NIKE_WOMEN_URL, notes: 'Nike Women sizing; CM/JP label.' },
  { brand: 'Nike', category: 'women', refEu: '42',   eu: '42',   us_m: '10',   us_w: '10',   uk: '7.5', lengthRef: '27.0 cm (CM / JP label)', sourceUrl: NIKE_WOMEN_URL, notes: 'Nike Women sizing; CM/JP label.' },

  // ========================
  // WOMEN — ADIDAS (Official US Women's Chart; Heel-to-Toe foot length)
  // ========================
  { brand: 'Adidas', category: 'women', refEu: '36',   eu: '36',     us_m: '5',   us_w: '5',   uk: '3.5', lengthRef: '22.1 cm (heel-toe foot length)', sourceUrl: ADIDAS_URL, notes: 'Adidas Women US is 1.5 sizes above UK.' },
  { brand: 'Adidas', category: 'women', refEu: '37',   eu: '37 1/3', us_m: '6',   us_w: '6',   uk: '4.5', lengthRef: '22.9 cm (heel-toe foot length)', sourceUrl: ADIDAS_URL, notes: 'Adidas official nearest step is EU 37 1/3.' },
  { brand: 'Adidas', category: 'women', refEu: '38',   eu: '38',     us_m: '6.5', us_w: '6.5', uk: '5',   lengthRef: '23.3 cm (heel-toe foot length)', sourceUrl: ADIDAS_URL, notes: 'Adidas publishes heel-to-toe foot length in cm.' },
  { brand: 'Adidas', category: 'women', refEu: '38.5', eu: '38 2/3', us_m: '7',   us_w: '7',   uk: '5.5', lengthRef: '23.8 cm (heel-toe foot length)', sourceUrl: ADIDAS_URL, notes: 'Adidas official nearest step is EU 38 2/3.' },
  { brand: 'Adidas', category: 'women', refEu: '39',   eu: '39 1/3', us_m: '7.5', us_w: '7.5', uk: '6',   lengthRef: '24.2 cm (heel-toe foot length)', sourceUrl: ADIDAS_URL, notes: 'Adidas official nearest step is EU 39 1/3.' },
  { brand: 'Adidas', category: 'women', refEu: '40',   eu: '40',     us_m: '8',   us_w: '8',   uk: '6.5', lengthRef: '24.6 cm (heel-toe foot length)', sourceUrl: ADIDAS_URL, notes: 'Adidas publishes heel-to-toe foot length in cm.' },
  { brand: 'Adidas', category: 'women', refEu: '40.5', eu: '40 2/3', us_m: '8.5', us_w: '8.5', uk: '7',   lengthRef: '25.0 cm (heel-toe foot length)', sourceUrl: ADIDAS_URL, notes: 'Adidas official nearest step is EU 40 2/3.' },
  { brand: 'Adidas', category: 'women', refEu: '41',   eu: '41 1/3', us_m: '9',   us_w: '9',   uk: '7.5', lengthRef: '25.5 cm (heel-toe foot length)', sourceUrl: ADIDAS_URL, notes: 'Adidas official nearest step is EU 41 1/3.' },
  { brand: 'Adidas', category: 'women', refEu: '42',   eu: '42',     us_m: '9.5', us_w: '9.5', uk: '8',   lengthRef: '25.9 cm (heel-toe foot length)', sourceUrl: ADIDAS_URL, notes: 'Adidas publishes heel-to-toe foot length in cm.' },

  // ========================
  // WOMEN — NEW BALANCE (Official US Women's Chart; Foot Length CM)
  // ========================
  { brand: 'New Balance', category: 'women', refEu: '35.5', eu: '35.5', us_m: '5',   us_w: '5',   uk: '3',   lengthRef: '22.0 cm (foot length)', sourceUrl: NB_URL, notes: 'Standard Women width is B; wide is D.' },
  { brand: 'New Balance', category: 'women', refEu: '36',   eu: '36',   us_m: '5.5', us_w: '5.5', uk: '3.5', lengthRef: '22.5 cm (foot length)', sourceUrl: NB_URL, notes: 'Standard Women width is B.' },
  { brand: 'New Balance', category: 'women', refEu: '37',   eu: '37',   us_m: '6',   us_w: '6',   uk: '4',   lengthRef: '23.0 cm (foot length)', sourceUrl: NB_URL, notes: 'Standard Women width is B.' },
  { brand: 'New Balance', category: 'women', refEu: '37.5', eu: '37.5', us_m: '6.5', us_w: '6.5', uk: '4.5', lengthRef: '23.5 cm (foot length)', sourceUrl: NB_URL, notes: 'Standard Women width is B.' },
  { brand: 'New Balance', category: 'women', refEu: '38',   eu: '38',   us_m: '7',   us_w: '7',   uk: '5',   lengthRef: '24.0 cm (foot length)', sourceUrl: NB_URL, notes: 'Standard Women width is B.' },
  { brand: 'New Balance', category: 'women', refEu: '38.5', eu: '38.5', us_m: '7.5', us_w: '7.5', uk: '5.5', lengthRef: '24.5 cm (foot length)', sourceUrl: NB_URL, notes: 'Standard Women width is B.' },
  { brand: 'New Balance', category: 'women', refEu: '39',   eu: '39',   us_m: '8',   us_w: '8',   uk: '6',   lengthRef: '25.0 cm (foot length)', sourceUrl: NB_URL, notes: 'Standard Women width is B.' },
  { brand: 'New Balance', category: 'women', refEu: '40',   eu: '40',   us_m: '8.5', us_w: '8.5', uk: '6.5', lengthRef: '25.5 cm (foot length)', sourceUrl: NB_URL, notes: 'Standard Women width is B.' },
  { brand: 'New Balance', category: 'women', refEu: '40.5', eu: '40.5', us_m: '9',   us_w: '9',   uk: '7',   lengthRef: '26.0 cm (foot length)', sourceUrl: NB_URL, notes: 'Standard Women width is B.' },
  { brand: 'New Balance', category: 'women', refEu: '41',   eu: '41',   us_m: '9.5', us_w: '9.5', uk: '7.5', lengthRef: '26.5 cm (foot length)', sourceUrl: NB_URL, notes: 'Standard Women width is B.' },
  { brand: 'New Balance', category: 'women', refEu: '42',   eu: '42',   us_m: '10',  us_w: '10',  uk: '8',   lengthRef: '27.0 cm (foot length)', sourceUrl: NB_URL, notes: 'Standard Women width is B.' },

  // ========================
  // WOMEN — CONVERSE CHUCK TAYLOR (Official US Women's Chart; Foot Length CM; 2-size US M/W offset)
  // ========================
  { brand: 'Converse Chuck Taylor', category: 'women', refEu: '35',   eu: '35',   us_m: '5',    us_w: '5',    uk: '3',   lengthRef: '22.0 cm (foot length)', sourceUrl: CONVERSE_URL, notes: 'Converse Chuck Taylor runs ~0.5 size large; Women US is +2 over Men US.' },
  { brand: 'Converse Chuck Taylor', category: 'women', refEu: '36',   eu: '36',   us_m: '5.5',  us_w: '5.5',  uk: '3.5', lengthRef: '22.5 cm (foot length)', sourceUrl: CONVERSE_URL, notes: 'Converse Chuck Taylor runs ~0.5 size large.' },
  { brand: 'Converse Chuck Taylor', category: 'women', refEu: '37',   eu: '37',   us_m: '6.5',  us_w: '6.5',  uk: '4.5', lengthRef: '23.5 cm (foot length)', sourceUrl: CONVERSE_URL, notes: 'Converse Chuck Taylor runs ~0.5 size large.' },
  { brand: 'Converse Chuck Taylor', category: 'women', refEu: '37.5', eu: '37.5', us_m: '7',    us_w: '7',    uk: '5',   lengthRef: '24.0 cm (foot length)', sourceUrl: CONVERSE_URL, notes: 'Converse Chuck Taylor runs ~0.5 size large.' },
  { brand: 'Converse Chuck Taylor', category: 'women', refEu: '38',   eu: '38',   us_m: '7.5',  us_w: '7.5',  uk: '5.5', lengthRef: '24.5 cm (foot length)', sourceUrl: CONVERSE_URL, notes: 'Converse Chuck Taylor runs ~0.5 size large.' },
  { brand: 'Converse Chuck Taylor', category: 'women', refEu: '39',   eu: '39',   us_m: '8',    us_w: '8',    uk: '6',   lengthRef: '24.5 cm (foot length)', sourceUrl: CONVERSE_URL, notes: 'Converse Chuck Taylor runs ~0.5 size large.' },
  { brand: 'Converse Chuck Taylor', category: 'women', refEu: '40',   eu: '40',   us_m: '9',    us_w: '9',    uk: '7',   lengthRef: '25.5 cm (foot length)', sourceUrl: CONVERSE_URL, notes: 'Converse Chuck Taylor runs ~0.5 size large.' },
  { brand: 'Converse Chuck Taylor', category: 'women', refEu: '41',   eu: '41',   us_m: '9.5',  us_w: '9.5',  uk: '7.5', lengthRef: '26.0 cm (foot length)', sourceUrl: CONVERSE_URL, notes: 'Converse Chuck Taylor runs ~0.5 size large.' },
  { brand: 'Converse Chuck Taylor', category: 'women', refEu: '42',   eu: '42',   us_m: '10.5', us_w: '10.5', uk: '8.5', lengthRef: '27.0 cm (foot length)', sourceUrl: CONVERSE_URL, notes: 'Converse Chuck Taylor runs ~0.5 size large.' },

  // ========================
  // KIDS — NIKE (Official US Kids Footwear Sizing Chart: Preschool & Grade School)
  // ========================
  { brand: 'Nike', category: 'kids', refEu: '30',   eu: '30',   us_m: '12.5C', uk: '12',   lengthRef: '18.5 cm (CM label)', sourceUrl: NIKE_KIDS_URL, notes: 'Nike Preschool sizing (C = Children).' },
  { brand: 'Nike', category: 'kids', refEu: '32',   eu: '32',   us_m: '1Y',    uk: '13.5', lengthRef: '20.0 cm (CM label)', sourceUrl: NIKE_KIDS_URL, notes: 'Nike Preschool sizing (Y = Youth).' },
  { brand: 'Nike', category: 'kids', refEu: '35',   eu: '35',   us_m: '3Y',    uk: '2.5',  lengthRef: '22.0 cm (CM label)', sourceUrl: NIKE_KIDS_URL, notes: 'Nike Preschool / Grade School transition.' },
  { brand: 'Nike', category: 'kids', refEu: '36',   eu: '36',   us_m: '4Y',    uk: '3.5',  lengthRef: '23.0 cm (CM label)', sourceUrl: NIKE_KIDS_URL, notes: 'Nike Grade School / Big Kids sizing.' },
  { brand: 'Nike', category: 'kids', refEu: '36.5', eu: '36.5', us_m: '4.5Y',  uk: '4',    lengthRef: '23.5 cm (CM label)', sourceUrl: NIKE_KIDS_URL, notes: 'Nike Grade School / Big Kids sizing.' },
  { brand: 'Nike', category: 'kids', refEu: '37.5', eu: '37.5', us_m: '5Y',    uk: '4.5',  lengthRef: '23.5 cm (CM label)', sourceUrl: NIKE_KIDS_URL, notes: 'Nike Grade School / Big Kids sizing.' },
  { brand: 'Nike', category: 'kids', refEu: '38',   eu: '38',   us_m: '5.5Y',  uk: '5',    lengthRef: '24.0 cm (CM label)', sourceUrl: NIKE_KIDS_URL, notes: 'Nike Grade School / Big Kids sizing.' },
  { brand: 'Nike', category: 'kids', refEu: '38.5', eu: '38.5', us_m: '6Y',    uk: '5.5',  lengthRef: '24.0 cm (CM label)', sourceUrl: NIKE_KIDS_URL, notes: 'Nike Grade School / Big Kids sizing.' },
  { brand: 'Nike', category: 'kids', refEu: '39',   eu: '39',   us_m: '6.5Y',  uk: '6',    lengthRef: '24.5 cm (CM label)', sourceUrl: NIKE_KIDS_URL, notes: 'Nike Grade School / Big Kids sizing.' },
  { brand: 'Nike', category: 'kids', refEu: '40',   eu: '40',   us_m: '7Y',    uk: '6',    lengthRef: '25.0 cm (CM label)', sourceUrl: NIKE_KIDS_URL, notes: 'Nike Grade School / Big Kids sizing.' },

  // ========================
  // KIDS — ADIDAS (Official US Kids Chart: Children & Youth; Heel-to-Toe foot length)
  // ========================
  { brand: 'Adidas', category: 'kids', refEu: '28',   eu: '28',     us_m: '10.5K', uk: '10K',  lengthRef: '16.6 cm (heel-toe foot length)', sourceUrl: ADIDAS_URL, notes: 'Adidas Children (ages 4–7).' },
  { brand: 'Adidas', category: 'kids', refEu: '29',   eu: '29',     us_m: '11.5K', uk: '11K',  lengthRef: '17.4 cm (heel-toe foot length)', sourceUrl: ADIDAS_URL, notes: 'Adidas Children (ages 4–7).' },
  { brand: 'Adidas', category: 'kids', refEu: '33',   eu: '33',     us_m: '1',     uk: '1',    lengthRef: '20.0 cm (heel-toe foot length)', sourceUrl: ADIDAS_URL, notes: 'Adidas Children (ages 4–7).' },
  { brand: 'Adidas', category: 'kids', refEu: '34',   eu: '34',     us_m: '2',     uk: '2',    lengthRef: '20.8 cm (heel-toe foot length)', sourceUrl: ADIDAS_URL, notes: 'Adidas Children (ages 4–7).' },
  { brand: 'Adidas', category: 'kids', refEu: '35',   eu: '35',     us_m: '2.5',   uk: '2.5',  lengthRef: '21.2 cm (heel-toe foot length)', sourceUrl: ADIDAS_URL, notes: 'Adidas Children / Youth transition.' },
  { brand: 'Adidas', category: 'kids', refEu: '36',   eu: '36',     us_m: '4',     uk: '3.5',  lengthRef: '22.1 cm (heel-toe foot length)', sourceUrl: ADIDAS_URL, notes: 'Adidas Youth (ages 8–16).' },
  { brand: 'Adidas', category: 'kids', refEu: '36.5', eu: '36 2/3', us_m: '4.5',   uk: '4',    lengthRef: '22.5 cm (heel-toe foot length)', sourceUrl: ADIDAS_URL, notes: 'Adidas Youth; official step is EU 36 2/3.' },
  { brand: 'Adidas', category: 'kids', refEu: '37.5', eu: '37 1/3', us_m: '5',     uk: '4.5',  lengthRef: '22.9 cm (heel-toe foot length)', sourceUrl: ADIDAS_URL, notes: 'Adidas Youth; official step is EU 37 1/3.' },
  { brand: 'Adidas', category: 'kids', refEu: '38',   eu: '38',     us_m: '5.5',   uk: '5',    lengthRef: '23.3 cm (heel-toe foot length)', sourceUrl: ADIDAS_URL, notes: 'Adidas Youth (ages 8–16).' },
  { brand: 'Adidas', category: 'kids', refEu: '38.5', eu: '38 2/3', us_m: '6',     uk: '5.5',  lengthRef: '23.8 cm (heel-toe foot length)', sourceUrl: ADIDAS_URL, notes: 'Adidas Youth; official step is EU 38 2/3.' },
  { brand: 'Adidas', category: 'kids', refEu: '39',   eu: '39 1/3', us_m: '6.5',   uk: '6',    lengthRef: '24.2 cm (heel-toe foot length)', sourceUrl: ADIDAS_URL, notes: 'Adidas Youth; official step is EU 39 1/3.' },
  { brand: 'Adidas', category: 'kids', refEu: '40',   eu: '40',     us_m: '7',     uk: '6.5',  lengthRef: '24.6 cm (heel-toe foot length)', sourceUrl: ADIDAS_URL, notes: 'Adidas Youth (ages 8–16).' },

  // ========================
  // KIDS — CONVERSE CHUCK TAYLOR (Official US Kids Chart: Little & Big Kids; Foot Length CM)
  // ========================
  { brand: 'Converse Chuck Taylor', category: 'kids', refEu: '28',   eu: '28',   us_m: '11C',  uk: '10.5', lengthRef: '17.7 cm (foot length)', sourceUrl: CONVERSE_URL, notes: 'Converse Little Kids Chuck Taylor.' },
  { brand: 'Converse Chuck Taylor', category: 'kids', refEu: '29',   eu: '29',   us_m: '12C',  uk: '11.5', lengthRef: '18.6 cm (foot length)', sourceUrl: CONVERSE_URL, notes: 'Converse Little Kids Chuck Taylor.' },
  { brand: 'Converse Chuck Taylor', category: 'kids', refEu: '30',   eu: '30',   us_m: '12.5C',uk: '12',   lengthRef: '19.0 cm (foot length)', sourceUrl: CONVERSE_URL, notes: 'Converse Little Kids Chuck Taylor.' },
  { brand: 'Converse Chuck Taylor', category: 'kids', refEu: '31',   eu: '31',   us_m: '13C',  uk: '12.5', lengthRef: '19.4 cm (foot length)', sourceUrl: CONVERSE_URL, notes: 'Converse Little Kids Chuck Taylor.' },
  { brand: 'Converse Chuck Taylor', category: 'kids', refEu: '32',   eu: '32',   us_m: '1Y',   uk: '13.5', lengthRef: '20.3 cm (foot length)', sourceUrl: CONVERSE_URL, notes: 'Converse Little Kids Chuck Taylor.' },
  { brand: 'Converse Chuck Taylor', category: 'kids', refEu: '33',   eu: '33',   us_m: '1.5Y', uk: '1',    lengthRef: '20.7 cm (foot length)', sourceUrl: CONVERSE_URL, notes: 'Converse Little Kids Chuck Taylor.' },
  { brand: 'Converse Chuck Taylor', category: 'kids', refEu: '34',   eu: '34',   us_m: '2.5Y', uk: '2',    lengthRef: '21.5 cm (foot length)', sourceUrl: CONVERSE_URL, notes: 'Converse Little Kids Chuck Taylor.' },
  { brand: 'Converse Chuck Taylor', category: 'kids', refEu: '35',   eu: '35',   us_m: '3Y',   uk: '2.5',  lengthRef: '22.0 cm (foot length)', sourceUrl: CONVERSE_URL, notes: 'Converse Little / Big Kids transition.' },
  { brand: 'Converse Chuck Taylor', category: 'kids', refEu: '36',   eu: '36',   us_m: '4Y',   uk: '3.5',  lengthRef: '22.8 cm (foot length)', sourceUrl: CONVERSE_URL, notes: 'Converse Big Kids Chuck Taylor.' },
  { brand: 'Converse Chuck Taylor', category: 'kids', refEu: '37.5', eu: '37.5', us_m: '5Y',   uk: '4.5',  lengthRef: '23.6 cm (foot length)', sourceUrl: CONVERSE_URL, notes: 'Converse Big Kids Chuck Taylor.' },
  { brand: 'Converse Chuck Taylor', category: 'kids', refEu: '38',   eu: '38',   us_m: '5.5Y', uk: '5',    lengthRef: '24.1 cm (foot length)', sourceUrl: CONVERSE_URL, notes: 'Converse Big Kids Chuck Taylor.' },
  { brand: 'Converse Chuck Taylor', category: 'kids', refEu: '38.5', eu: '38.5', us_m: '6Y',   uk: '5.5',  lengthRef: '24.5 cm (foot length)', sourceUrl: CONVERSE_URL, notes: 'Converse Big Kids Chuck Taylor.' }
];

/**
 * Backward-compatible export for common EU 42 Men's brand comparison rows.
 */
export const BRAND_COMPARISON_EU42: BrandComparisonEntry[] = VERIFIED_BRAND_COMPARISONS.filter(
  entry => entry.category === 'men' && entry.refEu === '42'
);

export function getBrandComparisons(category: ShoeCategory, euSize: string): BrandComparisonEntry[] {
  if (!euSize) return [];
  return VERIFIED_BRAND_COMPARISONS.filter(
    entry => entry.category === category && entry.refEu === euSize
  );
}

export function getTableForCategory(category: ShoeCategory, kidsSub: KidsSubcategory = 'youth'): ShoeSizeEntry[] {
  if (category === 'men') return ADULT_MEN_TABLE;
  if (category === 'women') return ADULT_WOMEN_TABLE;
  return kidsSub === 'little' ? KIDS_LITTLE_TABLE : KIDS_YOUTH_TABLE;
}

export function findShoeBySize(
  system: ShoeSystemKey,
  value: string,
  category: ShoeCategory,
  kidsSub: KidsSubcategory = 'youth'
): ShoeSizeEntry | undefined {
  const table = getTableForCategory(category, kidsSub);
  const q = value.trim().toLowerCase();
  return table.find(entry => String(entry[system]).toLowerCase() === q);
}

export function findClosestShoeByFootLength(
  footCm: number,
  category: ShoeCategory,
  kidsSub: KidsSubcategory = 'youth'
): ShoeSizeEntry {
  const table = getTableForCategory(category, kidsSub);
  let best = table[0];
  let bestDiff = Math.abs(table[0].cm - footCm);
  for (const row of table) {
    const diff = Math.abs(row.cm - footCm);
    if (diff < bestDiff) {
      bestDiff = diff;
      best = row;
    }
  }
  return best;
}
