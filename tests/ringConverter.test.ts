import { describe, it, expect } from 'vitest';
import {
  RING_SIZE_TABLE,
  findRingBySize,
  findClosestRingByDiameter,
  findClosestRingByCircumference,
  getRingMetricsForSize
} from '../src/core/data/ringSizeRegistry';

describe('Ring Size Converter', () => {
  it('converts US 7 correctly across international systems', () => {
    const ring = findRingBySize('us', '7');
    expect(ring).toBeDefined();
    expect(ring?.uk).toBe('N½');
    expect(ring?.eu).toBe('54');
    expect(ring?.jp).toBe('14');
    expect(ring?.ch).toBe('15¼');
    expect(ring?.hk).toBe('15');
    expect(ring?.diamMm).toBe(17.3);
  });

  it('handles half-sizes and alphabetical UK sizing accurately', () => {
    const us6Half = findRingBySize('us', '6.5');
    expect(us6Half).toBeDefined();
    expect(us6Half?.uk).toBe('M½');
    expect(us6Half?.eu).toBe('53');
    expect(us6Half?.diamMm).toBe(16.92);

    const ukRing = findRingBySize('uk', 'N½');
    expect(ukRing?.us).toBe('7');
  });

  it('preserves equivalent size when swapping source and target', () => {
    // If source is US 8 -> UK is P½
    const ringFromUs = findRingBySize('us', '8');
    expect(ringFromUs?.uk).toBe('P½');

    // If source is UK P½ -> US should be 8
    const ringFromUk = findRingBySize('uk', 'P½');
    expect(ringFromUk?.us).toBe('8');
  });

  it('synchronizes diameter and circumference bidirectionally', () => {
    const ring = findRingBySize('us', '10');
    expect(ring).toBeDefined();
    // Diameter is 19.84 mm
    const calcFromDiam = findClosestRingByDiameter(ring!.diamMm);
    expect(calcFromDiam.entry.us).toBe('10');

    // Circumference is 62.33 mm
    const calcFromCirc = findClosestRingByCircumference(ring!.circMm);
    expect(calcFromCirc.entry.us).toBe('10');
  });

  it('all dataset records have valid positive dimensions and matching labels', () => {
    expect(RING_SIZE_TABLE.length).toBeGreaterThan(20);
    RING_SIZE_TABLE.forEach(entry => {
      expect(entry.diamMm).toBeGreaterThan(10);
      expect(entry.circMm).toBeGreaterThan(30);
      expect(entry.diamIn).toBeGreaterThan(0.4);
      expect(entry.circIn).toBeGreaterThan(1.2);
      expect(entry.us).toBeTruthy();
      expect(entry.uk).toBeTruthy();
      expect(entry.eu).toBeTruthy();
    });
  });

  it('uses the nominal ISO circumference for an EU 44 input', () => {
    const metrics = getRingMetricsForSize('eu', '44');
    expect(metrics?.nominal).toBe(true);
    expect(metrics?.circumferenceMm).toBe(44);
    expect(metrics?.diameterMm).toBeCloseTo(14.01, 2);
    expect(metrics?.entry.us).toBe('3');
  });

  it('has a matching entry in each supported system and preserves same-system labels', () => {
    const eu44 = findRingBySize('eu', '44');
    expect(eu44).toBeDefined();
    for (const system of ['us', 'uk', 'eu', 'jp', 'ch', 'hk'] as const) {
      expect(findRingBySize(system, eu44![system])).toBe(eu44);
    }
  });
});
