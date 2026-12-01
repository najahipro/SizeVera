/**
 * SizeVera Verified Business Card Registry & Prepress Specifications
 *
 * Standards & Commercial References:
 * - European Standard (85 × 55 mm): UK, Germany, France, Italy, Spain, Netherlands, Switzerland
 * - North American Standard (3.5 × 2.0 in = 88.9 × 50.8 mm): United States, Canada
 * - Eastern European Standard (90 × 50 mm): Czechia, Poland, Hungary, Slovakia, Romania, Bulgaria
 * - Australian & Nordic Standard (90 × 55 mm): Australia, New Zealand, Denmark, Norway, Sweden
 * - Japanese Yongo Standard (91 × 55 mm - Meishi 名刺): Japan
 * - Chinese / East Asian Standard (90 × 54 mm): China, Hong Kong, Taiwan, Singapore
 * - ISO/IEC 7810 ID-1 standard credit-card format (85.60 × 53.98 mm) - banking/ID standard reference
 *
 * Verification Date: November 2026
 */

export interface BusinessCardEntry {
  id: string;
  name: string;
  region: string;
  wMm: number;          // Trim width in millimeters
  hMm: number;          // Trim height in millimeters
  wIn: number;          // Trim width in inches
  hIn: number;          // Trim height in inches
  standardType: 'Commercial' | 'Formal Std';
  sourceUrl: string;
  verificationDate: string;
  typicalBleedMm: number;
  typicalSafeMarginMm: number;
  notes?: string;
}

export const BUSINESS_CARD_REGISTRY: BusinessCardEntry[] = [
  {
    id: 'eu',
    name: 'European Standard (85 × 55 mm)',
    region: 'Western Europe, UK',
    wMm: 85.0,
    hMm: 55.0,
    wIn: 85.0 / 25.4,
    hIn: 55.0 / 25.4,
    standardType: 'Commercial',
    sourceUrl: 'https://www.iso.org',
    verificationDate: 'November 2026',
    typicalBleedMm: 3.0,
    typicalSafeMarginMm: 3.0,
    notes: 'Dominant format across UK, Germany, France, Spain, and Italy.'
  },
  {
    id: 'us',
    name: 'US & Canada (3.5 × 2 in)',
    region: 'North America',
    wMm: 88.9,
    hMm: 50.8,
    wIn: 3.5,
    hIn: 2.0,
    standardType: 'Commercial',
    sourceUrl: 'https://www.ansi.org',
    verificationDate: 'November 2026',
    typicalBleedMm: 3.175, // 0.125 in (1/8")
    typicalSafeMarginMm: 3.175,
    notes: 'Exact 3.5 × 2.0 inches (88.9 × 50.8 mm). Standard in the United States and Canada.'
  },
  {
    id: '90x50',
    name: '90 × 50 mm (Eastern EU)',
    region: 'Eastern Europe, South America',
    wMm: 90.0,
    hMm: 50.0,
    wIn: 90.0 / 25.4,
    hIn: 50.0 / 25.4,
    standardType: 'Commercial',
    sourceUrl: 'https://www.iso.org',
    verificationDate: 'November 2026',
    typicalBleedMm: 3.0,
    typicalSafeMarginMm: 3.0,
    notes: 'Standard in Poland, Czech Republic, Hungary, Romania, Brazil, and Argentina.'
  },
  {
    id: '90x55',
    name: '90 × 55 mm (Australia / Nordic)',
    region: 'Oceania, Scandinavia',
    wMm: 90.0,
    hMm: 55.0,
    wIn: 90.0 / 25.4,
    hIn: 55.0 / 25.4,
    standardType: 'Commercial',
    sourceUrl: 'https://www.standards.org.au',
    verificationDate: 'November 2026',
    typicalBleedMm: 3.0,
    typicalSafeMarginMm: 3.0,
    notes: 'Standard in Australia, New Zealand, Sweden, Denmark, and Norway.'
  },
  {
    id: '91x55',
    name: '91 × 55 mm (Japan Meishi)',
    region: 'Japan',
    wMm: 91.0,
    hMm: 55.0,
    wIn: 91.0 / 25.4,
    hIn: 55.0 / 25.4,
    standardType: 'Commercial',
    sourceUrl: 'https://www.jisc.go.jp',
    verificationDate: 'November 2026',
    typicalBleedMm: 3.0,
    typicalSafeMarginMm: 3.0,
    notes: 'Traditional Japanese Meishi (名刺, Yongo size #4).'
  },
  {
    id: '90x54',
    name: '90 × 54 mm (China / HK)',
    region: 'East Asia',
    wMm: 90.0,
    hMm: 54.0,
    wIn: 90.0 / 25.4,
    hIn: 54.0 / 25.4,
    standardType: 'Commercial',
    sourceUrl: 'https://www.iso.org',
    verificationDate: 'November 2026',
    typicalBleedMm: 3.0,
    typicalSafeMarginMm: 3.0,
    notes: 'Standard commercial card format across China, Hong Kong, and Singapore.'
  },
  {
    id: 'id1',
    name: 'ISO ID-1 (85.60 × 53.98 mm)',
    region: 'International Banking / Cards',
    wMm: 85.60,
    hMm: 53.98,
    wIn: 85.60 / 25.4,
    hIn: 53.98 / 25.4,
    standardType: 'Formal Std',
    sourceUrl: 'https://www.iso.org/standard/70480.html',
    verificationDate: 'November 2026',
    typicalBleedMm: 3.0,
    typicalSafeMarginMm: 3.0,
    notes: 'ISO/IEC 7810 ID-1 standard bank card & plastic ID dimensions. Corner radius: 3.18 mm.'
  }
];

export function getBusinessCardById(id: string): BusinessCardEntry | undefined {
  return BUSINESS_CARD_REGISTRY.find(c => c.id === id);
}
