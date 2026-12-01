import { describe, it, expect } from 'vitest';
import { getPhotoById } from '../src/core/data/photoRegistry';
import { calculateImageCrop } from '../src/core/geometry/printGeometry';

describe('Photo Size Visualizer & Cropping Logic', () => {
  it('distinguishes nominal metric 10x15 cm from imperial 4x6 inches', () => {
    const metric10x15 = getPhotoById('10x15')!;
    const imperial4x6 = getPhotoById('4x6')!;

    expect(metric10x15.wMm).toBe(150.0);
    expect(metric10x15.hMm).toBe(100.0);

    expect(imperial4x6.wMm).toBe(152.4);
    expect(imperial4x6.hMm).toBe(101.6);
    expect(imperial4x6.group).toBe('Imperial');
    expect(metric10x15.group).toBe('Metric');
  });

  it('correctly provides baseline photo areas for standard sizes', () => {
    const p10x15 = getPhotoById('10x15')!;
    const p13x18 = getPhotoById('13x18')!;
    const p20x30 = getPhotoById('20x30')!;

    expect(p10x15.nominalAreaCm2).toBe(150);
    expect(p13x18.nominalAreaCm2).toBe(234);
    expect(p20x30.nominalAreaCm2).toBe(600);
  });

  it('calculates exact crop and unused percentages for 3:2 image in 5:4 frame (Fit Mode)', () => {
    // target frame 254x203.2 (10x8 in), source image 3000x2000 (3:2)
    const res = calculateImageCrop(254, 203.2, 3000, 2000, 'fit');

    expect(res.fitMode).toBe('fit');
    expect(res.retainedPercent).toBe(100);
    expect(res.croppedPercent).toBe(0);
    expect(res.unusedPercent).toBeCloseTo(16.67, 1);
  });

  it('calculates exact crop and retained percentages for 3:2 image in 5:4 frame (Fill Mode)', () => {
    const res = calculateImageCrop(254, 203.2, 3000, 2000, 'fill');

    expect(res.fitMode).toBe('fill');
    expect(res.unusedPercent).toBe(0);
    expect(res.croppedPercent).toBeCloseTo(16.67, 1);
    expect(res.retainedPercent).toBeCloseTo(83.33, 1);
  });

  it('reports zero crop and zero unused when aspect ratios match exactly', () => {
    const fitRes = calculateImageCrop(150, 100, 3000, 2000, 'fit');
    const fillRes = calculateImageCrop(150, 100, 3000, 2000, 'fill');

    expect(fitRes.croppedPercent).toBe(0);
    expect(fitRes.unusedPercent).toBe(0);
    expect(fitRes.retainedPercent).toBe(100);

    expect(fillRes.croppedPercent).toBe(0);
    expect(fillRes.unusedPercent).toBe(0);
    expect(fillRes.retainedPercent).toBe(100);
  });
});
