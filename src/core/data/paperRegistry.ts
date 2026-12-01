/**
 * SizeVera Verified Paper Size Registry
 *
 * Standards & Official References:
 * - ISO 216:2007 (Writing paper and certain classes of printed matter — Trimmed sizes — A and B series)
 *   In ISO 216, the base format A0 has an area of 1 m² with aspect ratio 1:√2.
 *   Dimensions are rounded to whole millimeters (e.g. 297 / 2 = 148 mm for A5, not 148.5 mm).
 * - ISO 269:1985 (Correspondence envelopes and other envelopes — Designation and sizes)
 * - ISO 217:2013 (Paper — Untrimmed sizes — Designation and tolerances for primary and supplementary ranges: RA & SRA)
 *   SRA formats provide bleed and grip margins for commercial printing before trimming to A-series.
 * - Japanese Industrial Standard JIS P 0138 (Japanese B-series based on area of 1.5 m² with 1:√2 ratio, distinct from ISO B).
 * - ANSI/ASME Y14.1 (Decimal inch drawing sheet size and format - ANSI A through E).
 * - North American traditional commercial loose-leaf formats (US Letter, US Legal, Tabloid/Ledger).
 *
 * Verification Date: November 2026
 */

export type PaperFamily = 'ISO A' | 'ISO B' | 'JIS B' | 'RA/SRA' | 'NA' | 'ANSI';

export interface PaperSizeEntry {
  id: string;
  name: string;
  family: PaperFamily;
  w: number;            // width in millimeters (canonical portrait/published)
  h: number;            // height in millimeters
  standard: string;     // published standard reference
  sourceUrl: string;
  verificationDate: string;
  limitations?: string;
  notes?: string;
}

export const PAPER_REGISTRY: PaperSizeEntry[] = [
  // --- ISO A-Series (ISO 216) ---
  {
    id: 'a0',
    name: 'A0',
    family: 'ISO A',
    w: 841,
    h: 1189,
    standard: 'ISO 216:2007',
    sourceUrl: 'https://www.iso.org/standard/36631.html',
    verificationDate: 'November 2026',
    notes: 'Base A-series sheet, nominal 1.0 m² area with 1:√2 aspect ratio.'
  },
  {
    id: 'a1',
    name: 'A1',
    family: 'ISO A',
    w: 594,
    h: 841,
    standard: 'ISO 216:2007',
    sourceUrl: 'https://www.iso.org/standard/36631.html',
    verificationDate: 'November 2026',
    notes: '0.5 m² area.'
  },
  {
    id: 'a2',
    name: 'A2',
    family: 'ISO A',
    w: 420,
    h: 594,
    standard: 'ISO 216:2007',
    sourceUrl: 'https://www.iso.org/standard/36631.html',
    verificationDate: 'November 2026',
    notes: '0.25 m² area.'
  },
  {
    id: 'a3',
    name: 'A3',
    family: 'ISO A',
    w: 297,
    h: 420,
    standard: 'ISO 216:2007',
    sourceUrl: 'https://www.iso.org/standard/36631.html',
    verificationDate: 'November 2026',
    notes: 'Surface area: 1247.40 cm² (exactly twice A4).'
  },
  {
    id: 'a4',
    name: 'A4',
    family: 'ISO A',
    w: 210,
    h: 297,
    standard: 'ISO 216:2007',
    sourceUrl: 'https://www.iso.org/standard/36631.html',
    verificationDate: 'November 2026',
    notes: 'Surface area: 623.70 cm². Standard international office stationery.'
  },
  {
    id: 'a5',
    name: 'A5',
    family: 'ISO A',
    w: 148,
    h: 210,
    standard: 'ISO 216:2007',
    sourceUrl: 'https://www.iso.org/standard/36631.html',
    verificationDate: 'November 2026',
    notes: 'Surface area: 310.80 cm² (published rounding: 297 / 2 = 148 mm).'
  },
  {
    id: 'a6',
    name: 'A6',
    family: 'ISO A',
    w: 105,
    h: 148,
    standard: 'ISO 216:2007',
    sourceUrl: 'https://www.iso.org/standard/36631.html',
    verificationDate: 'November 2026',
    notes: 'Published rounding: 210 / 2 = 105 mm.'
  },
  {
    id: 'a7',
    name: 'A7',
    family: 'ISO A',
    w: 74,
    h: 105,
    standard: 'ISO 216:2007',
    sourceUrl: 'https://www.iso.org/standard/36631.html',
    verificationDate: 'November 2026',
    notes: '148 / 2 = 74 mm.'
  },
  {
    id: 'a8',
    name: 'A8',
    family: 'ISO A',
    w: 52,
    h: 74,
    standard: 'ISO 216:2007',
    sourceUrl: 'https://www.iso.org/standard/36631.html',
    verificationDate: 'November 2026',
    notes: '105 / 2 = 52 mm (rounded down per ISO 216).'
  },
  {
    id: 'a9',
    name: 'A9',
    family: 'ISO A',
    w: 37,
    h: 52,
    standard: 'ISO 216:2007',
    sourceUrl: 'https://www.iso.org/standard/36631.html',
    verificationDate: 'November 2026',
    notes: '74 / 2 = 37 mm.'
  },
  {
    id: 'a10',
    name: 'A10',
    family: 'ISO A',
    w: 26,
    h: 37,
    standard: 'ISO 216:2007',
    sourceUrl: 'https://www.iso.org/standard/36631.html',
    verificationDate: 'November 2026',
    notes: '52 / 2 = 26 mm.'
  },

  // --- ISO B-Series (ISO 216: geometric mean between A(n) and A(n-1)) ---
  {
    id: 'b3',
    name: 'B3 (ISO)',
    family: 'ISO B',
    w: 353,
    h: 500,
    standard: 'ISO 216:2007',
    sourceUrl: 'https://www.iso.org/standard/36631.html',
    verificationDate: 'November 2026',
    notes: 'ISO geometric mean sizing, distinct from JIS B3.'
  },
  {
    id: 'b4',
    name: 'B4 (ISO)',
    family: 'ISO B',
    w: 250,
    h: 353,
    standard: 'ISO 216:2007',
    sourceUrl: 'https://www.iso.org/standard/36631.html',
    verificationDate: 'November 2026',
    notes: 'ISO B4 is 250 × 353 mm. Distinct from JIS B4 (257 × 364 mm).'
  },
  {
    id: 'b5',
    name: 'B5 (ISO)',
    family: 'ISO B',
    w: 176,
    h: 250,
    standard: 'ISO 216:2007',
    sourceUrl: 'https://www.iso.org/standard/36631.html',
    verificationDate: 'November 2026',
    notes: 'ISO B5 is 176 × 250 mm. Distinct from JIS B5 (182 × 257 mm).'
  },

  // --- Japanese JIS B-Series (JIS P 0138: geometric area 1.5 m² base) ---
  {
    id: 'jis-b3',
    name: 'JIS B3',
    family: 'JIS B',
    w: 364,
    h: 515,
    standard: 'JIS P 0138:1998',
    sourceUrl: 'https://www.jisc.go.jp',
    verificationDate: 'November 2026',
    notes: 'Japanese standard format. Approximately 1.22× the area of ISO A3.'
  },
  {
    id: 'jis-b4',
    name: 'JIS B4',
    family: 'JIS B',
    w: 257,
    h: 364,
    standard: 'JIS P 0138:1998',
    sourceUrl: 'https://www.jisc.go.jp',
    verificationDate: 'November 2026',
    notes: 'JIS B4 is 257 × 364 mm. Commonly used for Japanese weekly manga & drawings.'
  },
  {
    id: 'jis-b5',
    name: 'JIS B5',
    family: 'JIS B',
    w: 182,
    h: 257,
    standard: 'JIS P 0138:1998',
    sourceUrl: 'https://www.jisc.go.jp',
    verificationDate: 'November 2026',
    notes: 'JIS B5 is 182 × 257 mm. Ubiquitous in Japanese books and school notebooks.'
  },

  // --- Untrimmed Raw Printing Formats: RA & SRA (ISO 217) ---
  {
    id: 'ra3',
    name: 'RA3',
    family: 'RA/SRA',
    w: 305,
    h: 430,
    standard: 'ISO 217:2013',
    sourceUrl: 'https://www.iso.org/standard/54753.html',
    verificationDate: 'November 2026',
    notes: 'Raw format A: designed to yield trimmed A3 with modest margins.'
  },
  {
    id: 'sra3',
    name: 'SRA3',
    family: 'RA/SRA',
    w: 320,
    h: 450,
    standard: 'ISO 217:2013',
    sourceUrl: 'https://www.iso.org/standard/54753.html',
    verificationDate: 'November 2026',
    notes: 'Supplementary Raw format A: 320 × 450 mm. Worldwide standard for digital press sheets trimming to full-bleed A3 or dual full-bleed A4.'
  },
  {
    id: 'sra4',
    name: 'SRA4',
    family: 'RA/SRA',
    w: 225,
    h: 320,
    standard: 'ISO 217:2013',
    sourceUrl: 'https://www.iso.org/standard/54753.html',
    verificationDate: 'November 2026',
    notes: '225 × 320 mm. Untrimmed sheet for full-bleed single A4.'
  },

  // --- North American Traditional Formats ---
  {
    id: 'letter',
    name: 'US Letter',
    family: 'NA',
    w: 215.9,
    h: 279.4,
    standard: 'ANSI/ASME Y14.1 (8.5 × 11 in)',
    sourceUrl: 'https://www.asme.org',
    verificationDate: 'November 2026',
    notes: '8.5 × 11.0 inches exact (215.9 × 279.4 mm). Primary standard in North America.'
  },
  {
    id: 'legal',
    name: 'US Legal',
    family: 'NA',
    w: 215.9,
    h: 355.6,
    standard: 'North American Commercial (8.5 × 14 in)',
    sourceUrl: 'https://www.asme.org',
    verificationDate: 'November 2026',
    notes: '8.5 × 14.0 inches exact (215.9 × 355.6 mm).'
  },
  {
    id: 'tabloid',
    name: 'Tabloid (Ledger)',
    family: 'NA',
    w: 279.4,
    h: 431.8,
    standard: 'ANSI B (11 × 17 in)',
    sourceUrl: 'https://www.asme.org',
    verificationDate: 'November 2026',
    notes: '11.0 × 17.0 inches exact (279.4 × 431.8 mm). Termed Ledger in landscape orientation.'
  },

  // --- ANSI Drawing Formats (ANSI/ASME Y14.1) ---
  {
    id: 'ansi-a',
    name: 'ANSI A',
    family: 'ANSI',
    w: 215.9,
    h: 279.4,
    standard: 'ANSI/ASME Y14.1',
    sourceUrl: 'https://www.asme.org',
    verificationDate: 'November 2026',
    notes: 'Identical to US Letter (8.5 × 11 in).'
  },
  {
    id: 'ansi-b',
    name: 'ANSI B',
    family: 'ANSI',
    w: 279.4,
    h: 431.8,
    standard: 'ANSI/ASME Y14.1',
    sourceUrl: 'https://www.asme.org',
    verificationDate: 'November 2026',
    notes: 'Identical to Tabloid / Ledger (11 × 17 in).'
  },
  {
    id: 'ansi-c',
    name: 'ANSI C',
    family: 'ANSI',
    w: 431.8,
    h: 558.8,
    standard: 'ANSI/ASME Y14.1 (17 × 22 in)',
    sourceUrl: 'https://www.asme.org',
    verificationDate: 'November 2026',
    notes: '17.0 × 22.0 inches exact (431.8 × 558.8 mm).'
  },
  {
    id: 'ansi-d',
    name: 'ANSI D',
    family: 'ANSI',
    w: 558.8,
    h: 863.6,
    standard: 'ANSI/ASME Y14.1 (22 × 34 in)',
    sourceUrl: 'https://www.asme.org',
    verificationDate: 'November 2026',
    notes: '22.0 × 34.0 inches exact (558.8 × 863.6 mm).'
  }
];

export function getPaperById(id: string): PaperSizeEntry | undefined {
  return PAPER_REGISTRY.find(p => p.id === id);
}

export function filterPapers(family: string = 'All', query: string = ''): PaperSizeEntry[] {
  const q = query.trim().toLowerCase();
  return PAPER_REGISTRY.filter(item => {
    const matchFamily = family === 'All' || item.family === family;
    const matchQuery = !q || item.name.toLowerCase().includes(q) || item.family.toLowerCase().includes(q);
    return matchFamily && matchQuery;
  });
}
