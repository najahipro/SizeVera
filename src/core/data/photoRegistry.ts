/**
 * SizeVera Verified Photo Print Size Registry
 *
 * Standards & Commercial Photographic References:
 * - ISO 1008:1992 (Photography — Amateur colour prints — Specifications)
 * - Traditional silver-halide roll-paper cut specifications (4-inch, 5-inch, 6-inch, 8-inch, 10-inch, 12-inch paper rolls)
 * - Metric European photographic lab formats (Nominal 10 × 15 cm = 100 × 150 mm)
 * - Imperial Anglo-American photo formats (4 × 6 inches = 101.6 × 152.4 mm)
 *   NOTE: 10 × 15 cm and 4 × 6 inches are distinct physical cut sizes in professional photofinishing labs.
 *
 * Verification Date: November 2026
 */

export type PhotoGroup = 'Metric' | 'Imperial';

export interface PhotoSizeEntry {
  id: string;
  name: string;
  group: PhotoGroup;
  wCm: number;          // width in cm (canonical landscape)
  hCm: number;          // height in cm
  wMm: number;          // width in mm
  hMm: number;          // height in mm
  wIn: number;          // width in inches
  hIn: number;          // height in inches
  aspectRatioLabel: string;
  nominalAreaCm2: number;
  sourceUrl: string;
  verificationDate: string;
  notes?: string;
}

export const PHOTO_REGISTRY: PhotoSizeEntry[] = [
  // --- Metric Photolab Cut Formats ---
  {
    id: '9x13',
    name: '9 × 13 cm',
    group: 'Metric',
    wCm: 13.0,
    hCm: 9.0,
    wMm: 130.0,
    hMm: 90.0,
    wIn: 130.0 / 25.4,
    hIn: 90.0 / 25.4,
    aspectRatioLabel: '13:9 (~1.44:1)',
    nominalAreaCm2: 117.0,
    sourceUrl: 'https://www.iso.org/standard/5469.html',
    verificationDate: 'November 2026',
    notes: 'European standard mini print format.'
  },
  {
    id: '10x15',
    name: '10 × 15 cm',
    group: 'Metric',
    wCm: 15.0,
    hCm: 10.0,
    wMm: 150.0,
    hMm: 100.0,
    wIn: 150.0 / 25.4,
    hIn: 100.0 / 25.4,
    aspectRatioLabel: '3:2 (1.50:1)',
    nominalAreaCm2: 150.0,
    sourceUrl: 'https://www.iso.org/standard/5469.html',
    verificationDate: 'November 2026',
    notes: 'Classic European 35mm aspect ratio standard. Exactly 100 × 150 mm (150 cm²).'
  },
  {
    id: '13x18',
    name: '13 × 18 cm',
    group: 'Metric',
    wCm: 18.0,
    hCm: 13.0,
    wMm: 180.0,
    hMm: 130.0,
    wIn: 180.0 / 25.4,
    hIn: 130.0 / 25.4,
    aspectRatioLabel: '18:13 (~1.38:1)',
    nominalAreaCm2: 234.0,
    sourceUrl: 'https://www.iso.org/standard/5469.html',
    verificationDate: 'November 2026',
    notes: 'European table-frame format (234 cm²). Roughly equivalent to 5×7 in, but distinct.'
  },
  {
    id: '15x20',
    name: '15 × 20 cm',
    group: 'Metric',
    wCm: 20.0,
    hCm: 15.0,
    wMm: 200.0,
    hMm: 150.0,
    wIn: 200.0 / 25.4,
    hIn: 150.0 / 25.4,
    aspectRatioLabel: '4:3 (1.33:1)',
    nominalAreaCm2: 300.0,
    sourceUrl: 'https://www.iso.org/standard/5469.html',
    verificationDate: 'November 2026',
    notes: 'Ideal 4:3 native ratio print (matches Micro Four Thirds and compact sensors).'
  },
  {
    id: '20x25',
    name: '20 × 25 cm',
    group: 'Metric',
    wCm: 25.0,
    hCm: 20.0,
    wMm: 250.0,
    hMm: 200.0,
    wIn: 250.0 / 25.4,
    hIn: 200.0 / 25.4,
    aspectRatioLabel: '5:4 (1.25:1)',
    nominalAreaCm2: 500.0,
    sourceUrl: 'https://www.iso.org/standard/5469.html',
    verificationDate: 'November 2026',
    notes: 'Standard portrait studio proof print format.'
  },
  {
    id: '20x30',
    name: '20 × 30 cm',
    group: 'Metric',
    wCm: 30.0,
    hCm: 20.0,
    wMm: 300.0,
    hMm: 200.0,
    wIn: 300.0 / 25.4,
    hIn: 200.0 / 25.4,
    aspectRatioLabel: '3:2 (1.50:1)',
    nominalAreaCm2: 600.0,
    sourceUrl: 'https://www.iso.org/standard/5469.html',
    verificationDate: 'November 2026',
    notes: 'Large 3:2 print (600 cm²). Exactly 4× the area of a 10 × 15 cm print.'
  },
  {
    id: '30x40',
    name: '30 × 40 cm',
    group: 'Metric',
    wCm: 40.0,
    hCm: 30.0,
    wMm: 400.0,
    hMm: 300.0,
    wIn: 400.0 / 25.4,
    hIn: 300.0 / 25.4,
    aspectRatioLabel: '4:3 (1.33:1)',
    nominalAreaCm2: 1200.0,
    sourceUrl: 'https://www.iso.org/standard/5469.html',
    verificationDate: 'November 2026',
    notes: 'Common European gallery and poster frame size.'
  },

  // --- Imperial North American Photographic Formats ---
  {
    id: '4x6',
    name: '4 × 6 in',
    group: 'Imperial',
    wCm: 15.24,
    hCm: 10.16,
    wMm: 152.4,
    hMm: 101.6,
    wIn: 6.0,
    hIn: 4.0,
    aspectRatioLabel: '3:2 (1.50:1)',
    nominalAreaCm2: 154.8384,
    sourceUrl: 'https://www.iso.org/standard/5469.html',
    verificationDate: 'November 2026',
    notes: 'Standard US/UK 4×6 inch print (101.6 × 152.4 mm). Distinct from 10 × 15 cm.'
  },
  {
    id: '5x7',
    name: '5 × 7 in',
    group: 'Imperial',
    wCm: 17.78,
    hCm: 12.70,
    wMm: 177.8,
    hMm: 127.0,
    wIn: 7.0,
    hIn: 5.0,
    aspectRatioLabel: '7:5 (1.40:1)',
    nominalAreaCm2: 225.806,
    sourceUrl: 'https://www.iso.org/standard/5469.html',
    verificationDate: 'November 2026',
    notes: 'Traditional 5×7 inch photographic print (127.0 × 177.8 mm).'
  },
  {
    id: '8x10',
    name: '8 × 10 in',
    group: 'Imperial',
    wCm: 25.40,
    hCm: 20.32,
    wMm: 254.0,
    hMm: 203.2,
    wIn: 10.0,
    hIn: 8.0,
    aspectRatioLabel: '5:4 (1.25:1)',
    nominalAreaCm2: 516.128,
    sourceUrl: 'https://www.iso.org/standard/5469.html',
    verificationDate: 'November 2026',
    notes: 'Iconic portrait and headshot print size (203.2 × 254.0 mm).'
  },
  {
    id: '8x12',
    name: '8 × 12 in',
    group: 'Imperial',
    wCm: 30.48,
    hCm: 20.32,
    wMm: 304.8,
    hMm: 203.2,
    wIn: 12.0,
    hIn: 8.0,
    aspectRatioLabel: '3:2 (1.50:1)',
    nominalAreaCm2: 619.3536,
    sourceUrl: 'https://www.iso.org/standard/5469.html',
    verificationDate: 'November 2026',
    notes: 'Full-frame 35mm uncropped equivalent of 8×10 in.'
  },
  {
    id: '11x14',
    name: '11 × 14 in',
    group: 'Imperial',
    wCm: 35.56,
    hCm: 27.94,
    wMm: 355.6,
    hMm: 279.4,
    wIn: 14.0,
    hIn: 11.0,
    aspectRatioLabel: '14:11 (~1.27:1)',
    nominalAreaCm2: 993.5464,
    sourceUrl: 'https://www.iso.org/standard/5469.html',
    verificationDate: 'November 2026',
    notes: 'Classic gallery wall frame format.'
  }
];

export function getPhotoById(id: string): PhotoSizeEntry | undefined {
  return PHOTO_REGISTRY.find(p => p.id === id);
}
