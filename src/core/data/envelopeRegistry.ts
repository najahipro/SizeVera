/**
 * SizeVera Verified Envelope Registry
 *
 * Standards & Official Post / Prepress Specifications:
 * - ISO 269:1985 (Correspondence envelopes and pockets — Designation and sizes)
 *   Standard defines C-series sizes as geometric mean between A-series and B-series.
 *   DL (Dimension Lengthwise) format defined for 1/3 A4 tri-folded correspondence.
 * - DIN 678 (Envelopes — Format and window position)
 * - United States Postal Service (USPS Domestic Mail Manual DMM 601) Commercial Envelopes
 *   #10 Commercial (4.125 × 9.5 in = 104.8 × 241.3 mm)
 *   #9 Commercial (3.875 × 8.875 in = 98.4 × 225.4 mm)
 *   #6¾ Commercial (3.625 × 6.5 in = 92.1 × 165.1 mm)
 *   North American Announcement formats (A2, A6, A7, A8, A10)
 *   Catalog & Booklet mailers (9 × 12 in, 10 × 13 in)
 *
 * IMPORTANT: Published dimensions are nominal EXTERIOR dimensions. Usable internal space
 * depends on paper thickness, flap overlap, gumming seam, and opening width.
 *
 * Verification Date: November 2026
 */

export interface EnvelopeEntry {
  id: string;
  name: string;
  wMm: number;          // Nominal exterior width (short or long standard dimension)
  hMm: number;          // Nominal exterior height
  std: string;          // ISO 269 / DIN 678 / USPS
  sourceUrl: string;
  verificationDate: string;
  dimensionType: 'Nominal Exterior';
  typicalPaperPairing: string;
  notes?: string;
}

export const ENVELOPE_REGISTRY: EnvelopeEntry[] = [
  // --- ISO 269 / European Standards ---
  {
    id: 'c3',
    name: 'C3',
    wMm: 324.0,
    hMm: 458.0,
    std: 'ISO 269',
    sourceUrl: 'https://www.iso.org/standard/4185.html',
    verificationDate: 'November 2026',
    dimensionType: 'Nominal Exterior',
    typicalPaperPairing: 'Unfolded A3 sheet',
    notes: 'Accommodates flat A3 drawings and presentation portfolios.'
  },
  {
    id: 'c4',
    name: 'C4',
    wMm: 229.0,
    hMm: 324.0,
    std: 'ISO 269',
    sourceUrl: 'https://www.iso.org/standard/4185.html',
    verificationDate: 'November 2026',
    dimensionType: 'Nominal Exterior',
    typicalPaperPairing: 'Unfolded A4 sheet',
    notes: 'Designed to fit flat A4 documents without folding.'
  },
  {
    id: 'c5',
    name: 'C5',
    wMm: 162.0,
    hMm: 229.0,
    std: 'ISO 269',
    sourceUrl: 'https://www.iso.org/standard/4185.html',
    verificationDate: 'November 2026',
    dimensionType: 'Nominal Exterior',
    typicalPaperPairing: 'Half-folded A4 or unfolded A5',
    notes: 'Accommodates A4 folded in half or flat A5 stationery.'
  },
  {
    id: 'c6',
    name: 'C6',
    wMm: 114.0,
    hMm: 162.0,
    std: 'ISO 269',
    sourceUrl: 'https://www.iso.org/standard/4185.html',
    verificationDate: 'November 2026',
    dimensionType: 'Nominal Exterior',
    typicalPaperPairing: 'Quarter-folded A4 or half-folded A5',
    notes: 'Classic postcard and greeting card mailer.'
  },
  {
    id: 'c7',
    name: 'C7',
    wMm: 81.0,
    hMm: 114.0,
    std: 'ISO 269',
    sourceUrl: 'https://www.iso.org/standard/4185.html',
    verificationDate: 'November 2026',
    dimensionType: 'Nominal Exterior',
    typicalPaperPairing: 'Unfolded A7 or half-folded A6',
    notes: 'Compact invitation, RSVP, and gift card envelope.'
  },
  {
    id: 'dl',
    name: 'DL',
    wMm: 110.0,
    hMm: 220.0,
    std: 'ISO 269 / DIN 678',
    sourceUrl: 'https://www.iso.org/standard/4185.html',
    verificationDate: 'November 2026',
    dimensionType: 'Nominal Exterior',
    typicalPaperPairing: 'Tri-folded A4 sheet',
    notes: 'Standard business letter envelope (110 × 220 mm). Fits 99 × 210 mm tri-fold panels.'
  },
  {
    id: 'c6-c5',
    name: 'C6/C5',
    wMm: 114.0,
    hMm: 229.0,
    std: 'ISO 269',
    sourceUrl: 'https://www.iso.org/standard/4185.html',
    verificationDate: 'November 2026',
    dimensionType: 'Nominal Exterior',
    typicalPaperPairing: 'Tri-folded A4 (automatic inserter)',
    notes: 'Slightly roomier alternative to DL for high-speed automated envelope stuffing.'
  },

  // --- North American Commercial & Announcement Standards ---
  {
    id: 'us10',
    name: '#10 Commercial',
    wMm: 104.8,
    hMm: 241.3,
    std: 'USPS / ANSI (4.125 × 9.5 in)',
    sourceUrl: 'https://pe.usps.com/text/dmm300/601.htm',
    verificationDate: 'November 2026',
    dimensionType: 'Nominal Exterior',
    typicalPaperPairing: 'Tri-folded US Letter',
    notes: 'Standard US business letter envelope.'
  },
  {
    id: 'us9',
    name: '#9 Commercial',
    wMm: 98.4,
    hMm: 225.4,
    std: 'USPS / ANSI (3.875 × 8.875 in)',
    sourceUrl: 'https://pe.usps.com/text/dmm300/601.htm',
    verificationDate: 'November 2026',
    dimensionType: 'Nominal Exterior',
    typicalPaperPairing: 'Tri-folded US Letter (return mailer)',
    notes: 'Standard courtesy reply envelope, fits inside a #10 envelope.'
  },
  {
    id: 'us634',
    name: '#6¾ Commercial',
    wMm: 92.1,
    hMm: 165.1,
    std: 'USPS / ANSI (3.625 × 6.5 in)',
    sourceUrl: 'https://pe.usps.com/text/dmm300/601.htm',
    verificationDate: 'November 2026',
    dimensionType: 'Nominal Exterior',
    typicalPaperPairing: 'Quarter-folded US Letter',
    notes: 'Personal stationery and remittance envelope.'
  },
  {
    id: 'usa2',
    name: 'A2 Announcement',
    wMm: 111.1,
    hMm: 146.1,
    std: 'USPS (4.375 × 5.75 in)',
    sourceUrl: 'https://pe.usps.com/text/dmm300/601.htm',
    verificationDate: 'November 2026',
    dimensionType: 'Nominal Exterior',
    typicalPaperPairing: '4.25 × 5.5 in quarter-fold note',
    notes: 'Popular greeting card and social invitation mailer.'
  },
  {
    id: 'usa6',
    name: 'A6 Announcement',
    wMm: 120.7,
    hMm: 165.1,
    std: 'USPS (4.75 × 6.5 in)',
    sourceUrl: 'https://pe.usps.com/text/dmm300/601.htm',
    verificationDate: 'November 2026',
    dimensionType: 'Nominal Exterior',
    typicalPaperPairing: '4.5 × 6.25 in photo or card',
    notes: 'Designed for 4 × 6 inch photo cards.'
  },
  {
    id: 'usa7',
    name: 'A7 Announcement',
    wMm: 133.4,
    hMm: 184.2,
    std: 'USPS (5.25 × 7.25 in)',
    sourceUrl: 'https://pe.usps.com/text/dmm300/601.htm',
    verificationDate: 'November 2026',
    dimensionType: 'Nominal Exterior',
    typicalPaperPairing: '5 × 7 in invitation card',
    notes: 'Standard wedding and event invitation format.'
  },
  {
    id: 'cat9x12',
    name: '9 × 12 Catalog',
    wMm: 228.6,
    hMm: 304.8,
    std: 'USPS (9.0 × 12.0 in)',
    sourceUrl: 'https://pe.usps.com/text/dmm300/601.htm',
    verificationDate: 'November 2026',
    dimensionType: 'Nominal Exterior',
    typicalPaperPairing: 'Unfolded US Letter documents',
    notes: 'Open-end catalog mailer for flat 8.5 × 11 inch reports.'
  },
  {
    id: 'cat10x13',
    name: '10 × 13 Catalog',
    wMm: 254.0,
    hMm: 330.2,
    std: 'USPS (10.0 × 13.0 in)',
    sourceUrl: 'https://pe.usps.com/text/dmm300/601.htm',
    verificationDate: 'November 2026',
    dimensionType: 'Nominal Exterior',
    typicalPaperPairing: 'Unfolded bulky manuscripts / catalogs',
    notes: 'Large booklet mailer with expansion capacity.'
  }
];

export function getEnvelopeById(id: string): EnvelopeEntry | undefined {
  return ENVELOPE_REGISTRY.find(e => e.id === id);
}
