/**
 * SizeVera Shared Ring Sizing Registry & Conversion Engine
 *
 * Standards & Authoritative References:
 * - ISO 8653:2016 (Jewellery — Ring-sizes — Definition, measurement and designation)
 *   In ISO 8653, the ring size designation is defined as the internal circumference in millimeters.
 * - British Standards Institution BS 6820 (Alphabetical ring sizing system used in UK, Australia, New Zealand, South Africa)
 * - Jewelers of America official sizing specification (US and Canada numeric scale based on 0.032 inch / 0.8128 mm diameter increments per full size)
 * - Japan Industrial Standard (JIS) jewelry ring size table
 * - Swiss standard sizing (often designated as circumference minus 40 mm, or specific fractional sizes)
 * - Hong Kong retail jeweler scale
 *
 * Verification Date: November 2026
 */

export interface RingSizeEntry {
  us: string;       // US & Canada (e.g. "7", "7.5")
  uk: string;       // UK & Australia (e.g. "N½", "O½")
  eu: string;       // Europe / ISO 8653 (circumference in mm, e.g. "54", "55.5")
  jp: string;       // Japan (e.g. "14", "15")
  ch: string;       // Switzerland (e.g. "15¼", "16½")
  hk: string;       // Hong Kong (e.g. "15", "16")
  diamMm: number;   // Exact inner diameter in millimeters
  circMm: number;   // Calculated inner circumference in millimeters (diamMm * π)
  diamIn: number;   // Inner diameter in inches (diamMm / 25.4)
  circIn: number;   // Inner circumference in inches (circMm / 25.4)
}

export interface RingProfile {
  id: string;
  name: string;
  description: string;
  sourceUrl: string;
  verificationDate: string;
  limitations: string;
}

export const RING_PROFILES: RingProfile[] = [
  {
    id: 'iso',
    name: 'ISO 8653 / International Reference',
    description: 'Based on ISO 8653:2016 definition where European size equals inner circumference in millimeters, aligned with BS 6820 and Jewelers of America.',
    sourceUrl: 'https://www.iso.org/standard/66687.html',
    verificationDate: 'November 2026',
    limitations: 'Quarter-size steps may vary by jeweler. Wide bands (6 mm+) often fit 0.5 size tighter.'
  },
  {
    id: 'retail',
    name: 'General Jeweler Chart',
    description: 'Standard retail jewelry conversion chart widely used in North American and Commonwealth jewelry workshops.',
    sourceUrl: 'https://www.jewelers.org',
    verificationDate: 'November 2026',
    limitations: 'Comfort-fit bands have curved interiors and may feel 0.25 to 0.5 size looser than flat bands.'
  }
];

/**
 * Standard Verified International Ring Size Table.
 * Covering US sizes 3.0 to 14.0 in half-size increments.
 */
export const RING_SIZE_TABLE: RingSizeEntry[] = [
  { us: '3',   uk: 'F',   eu: '44',   jp: '4',  ch: '4',    hk: '5',  diamMm: 14.07, circMm: 44.21, diamIn: 0.554, circIn: 1.741 },
  { us: '3.5', uk: 'G',   eu: '45.5', jp: '5',  ch: '5½',   hk: '6',  diamMm: 14.48, circMm: 45.49, diamIn: 0.570, circIn: 1.791 },
  { us: '4',   uk: 'H',   eu: '46.5', jp: '7',  ch: '6¾',   hk: '8',  diamMm: 14.88, circMm: 46.75, diamIn: 0.586, circIn: 1.841 },
  { us: '4.5', uk: 'I',   eu: '48',   jp: '8',  ch: '8',    hk: '9',  diamMm: 15.29, circMm: 48.03, diamIn: 0.602, circIn: 1.891 },
  { us: '5',   uk: 'J½',  eu: '49',   jp: '9',  ch: '9½',   hk: '11', diamMm: 15.70, circMm: 49.32, diamIn: 0.618, circIn: 1.942 },
  { us: '5.5', uk: 'K½',  eu: '50.5', jp: '10', ch: '10¾',  hk: '12', diamMm: 16.10, circMm: 50.58, diamIn: 0.634, circIn: 1.991 },
  { us: '6',   uk: 'L½',  eu: '52',   jp: '11', ch: '12¾',  hk: '13', diamMm: 16.51, circMm: 51.87, diamIn: 0.650, circIn: 2.042 },
  { us: '6.5', uk: 'M½',  eu: '53',   jp: '13', ch: '14',   hk: '14', diamMm: 16.92, circMm: 53.16, diamIn: 0.666, circIn: 2.093 },
  { us: '7',   uk: 'N½',  eu: '54',   jp: '14', ch: '15¼',  hk: '15', diamMm: 17.30, circMm: 54.35, diamIn: 0.681, circIn: 2.140 },
  { us: '7.5', uk: 'O½',  eu: '55.5', jp: '15', ch: '16½',  hk: '16', diamMm: 17.75, circMm: 55.76, diamIn: 0.699, circIn: 2.195 },
  { us: '8',   uk: 'P½',  eu: '57',   jp: '16', ch: '17¾',  hk: '17', diamMm: 18.19, circMm: 57.15, diamIn: 0.716, circIn: 2.250 },
  { us: '8.5', uk: 'Q½',  eu: '58.5', jp: '17', ch: '19',   hk: '18', diamMm: 18.53, circMm: 58.21, diamIn: 0.730, circIn: 2.292 },
  { us: '9',   uk: 'R½',  eu: '59.5', jp: '18', ch: '20¼',  hk: '20', diamMm: 18.89, circMm: 59.34, diamIn: 0.744, circIn: 2.336 },
  { us: '9.5', uk: 'S½',  eu: '61',   jp: '19', ch: '21½',  hk: '21', diamMm: 19.41, circMm: 60.98, diamIn: 0.764, circIn: 2.401 },
  { us: '10',  uk: 'T½',  eu: '62',   jp: '20', ch: '22¾',  hk: '22', diamMm: 19.84, circMm: 62.33, diamIn: 0.781, circIn: 2.454 },
  { us: '10.5',uk: 'U½',  eu: '63.5', jp: '22', ch: '24',   hk: '23', diamMm: 20.24, circMm: 63.59, diamIn: 0.797, circIn: 2.504 },
  { us: '11',  uk: 'V½',  eu: '65',   jp: '23', ch: '25¼',  hk: '24', diamMm: 20.68, circMm: 64.97, diamIn: 0.814, circIn: 2.558 },
  { us: '11.5',uk: 'W½',  eu: '66',   jp: '24', ch: '26½',  hk: '25', diamMm: 21.08, circMm: 66.22, diamIn: 0.830, circIn: 2.607 },
  { us: '12',  uk: 'X½',  eu: '67.5', jp: '25', ch: '27¾',  hk: '26', diamMm: 21.49, circMm: 67.51, diamIn: 0.846, circIn: 2.658 },
  { us: '12.5',uk: 'Z',   eu: '69',   jp: '26', ch: '29',   hk: '27', diamMm: 21.89, circMm: 68.77, diamIn: 0.862, circIn: 2.707 },
  { us: '13',  uk: 'Z+1', eu: '70',   jp: '27', ch: '30¼',  hk: '28', diamMm: 22.33, circMm: 70.15, diamIn: 0.879, circIn: 2.762 },
  { us: '13.5',uk: 'Z+2', eu: '71.5', jp: '28', ch: '31½',  hk: '29', diamMm: 22.60, circMm: 71.00, diamIn: 0.890, circIn: 2.795 },
  { us: '14',  uk: 'Z+3', eu: '72.5', jp: '29', ch: '32¾',  hk: '30', diamMm: 23.00, circMm: 72.26, diamIn: 0.906, circIn: 2.845 },
];

export type RingSystemKey = 'us' | 'uk' | 'eu' | 'jp' | 'ch' | 'hk';

export const RING_SYSTEM_LABELS: Record<RingSystemKey, string> = {
  us: 'US / Canada',
  uk: 'UK / Australia',
  eu: 'Europe',
  jp: 'Japan',
  ch: 'Switzerland',
  hk: 'Hong Kong'
};

/**
 * Calculates exact inner circumference from diameter in mm using π.
 */
export function calculateCircumferenceFromDiameter(diameterMm: number): number {
  if (diameterMm <= 0 || !Number.isFinite(diameterMm)) return 0;
  return diameterMm * Math.PI;
}

/**
 * Calculates exact inner diameter from circumference in mm using π.
 */
export function calculateDiameterFromCircumference(circumferenceMm: number): number {
  if (circumferenceMm <= 0 || !Number.isFinite(circumferenceMm)) return 0;
  return circumferenceMm / Math.PI;
}

export function getRingMetricsForSize(
  system: RingSystemKey,
  sizeLabel: string
): { entry: RingSizeEntry; diameterMm: number; circumferenceMm: number; nominal: boolean } | undefined {
  const entry = findRingBySize(system, sizeLabel);
  if (!entry) return undefined;

  if (system === 'eu') {
    const circumferenceMm = Number(sizeLabel);
    if (Number.isFinite(circumferenceMm) && circumferenceMm > 0) {
      return {
        entry,
        diameterMm: calculateDiameterFromCircumference(circumferenceMm),
        circumferenceMm,
        nominal: true
      };
    }
  }

  return {
    entry,
    diameterMm: entry.diamMm,
    circumferenceMm: entry.circMm,
    nominal: false
  };
}

/**
 * Finds the closest ring size entry for a given inner diameter in millimeters.
 */
export function findClosestRingByDiameter(diameterMm: number): { entry: RingSizeEntry; deltaMm: number } {
  if (!Number.isFinite(diameterMm) || diameterMm <= 0) {
    return { entry: RING_SIZE_TABLE[8], deltaMm: 0 }; // Default to US 7
  }
  let closest = RING_SIZE_TABLE[0];
  let minDelta = Math.abs(closest.diamMm - diameterMm);

  for (let i = 1; i < RING_SIZE_TABLE.length; i++) {
    const delta = Math.abs(RING_SIZE_TABLE[i].diamMm - diameterMm);
    if (delta < minDelta) {
      minDelta = delta;
      closest = RING_SIZE_TABLE[i];
    }
  }

  return { entry: closest, deltaMm: minDelta };
}

/**
 * Finds the closest ring size entry for a given inner circumference in millimeters.
 */
export function findClosestRingByCircumference(circumferenceMm: number): { entry: RingSizeEntry; deltaMm: number } {
  const diamMm = calculateDiameterFromCircumference(circumferenceMm);
  return findClosestRingByDiameter(diamMm);
}

/**
 * Looks up a ring entry by system and size label.
 */
export function findRingBySize(system: RingSystemKey, sizeLabel: string): RingSizeEntry | undefined {
  const normalized = sizeLabel.trim().toLowerCase();
  return RING_SIZE_TABLE.find(entry => entry[system].toLowerCase() === normalized);
}
