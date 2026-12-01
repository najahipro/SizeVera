import { describe, it, expect } from 'vitest';
import {
  normalizeAngle,
  degToRad,
  classifyAngle,
  calculateSweepAngle,
  calculateInnerAngle,
  calculateSupplementaryAngle,
  applyAngleSnapping,
  polarToSvg,
  svgToAngle,
  getProtractorStats,
  validateImageFile
} from '../src/core/geometry/protractorEngine';

describe('Online Protractor Mathematical Engine', () => {
  it('correctly classifies standard angles (0°, 30°, 45°, 90°, 180°, 270°, 360°)', () => {
    expect(classifyAngle(0)).toBe('Zero');
    expect(classifyAngle(30)).toBe('Acute');
    expect(classifyAngle(45)).toBe('Acute');
    expect(classifyAngle(90)).toBe('Right');
    expect(classifyAngle(120)).toBe('Obtuse');
    expect(classifyAngle(180)).toBe('Straight');
    expect(classifyAngle(270)).toBe('Reflex');
    expect(classifyAngle(360)).toBe('Full');
  });

  it('correctly calculates directed angle between Ray A at 350° and Ray B at 10° (20° CCW)', () => {
    // CCW: from 350° across 0° to 10° is +20°
    const sweepCcw = calculateSweepAngle(350, 10, 'ccw', '360');
    expect(sweepCcw).toBe(20);
  });

  it('correctly calculates clockwise counterpart between Ray A at 350° and Ray B at 10° (340° CW)', () => {
    // CW: from 350° backwards (340°, 330° ... 10°) is 340°
    const sweepCw = calculateSweepAngle(350, 10, 'cw', '360');
    expect(sweepCw).toBe(340);
  });

  it('normalizes arbitrary positive and negative angles to [0, 360)', () => {
    expect(normalizeAngle(0)).toBe(0);
    expect(normalizeAngle(360)).toBe(0);
    expect(normalizeAngle(720)).toBe(0);
    expect(normalizeAngle(-90)).toBe(270);
    expect(normalizeAngle(450)).toBe(90);
    expect(normalizeAngle(-400)).toBe(320);
  });

  it('calculates radians accurately (45° ≈ 0.7854 rad, 180° = π rad)', () => {
    const rad45 = degToRad(45);
    expect(rad45).toBeCloseTo(0.785398, 5);

    const rad180 = degToRad(180);
    expect(rad180).toBeCloseTo(Math.PI, 6);
  });

  it('calculates inner angle and supplementary angles accurately', () => {
    // Acute angle: 45° -> inner = 45°, supplementary = 135°
    expect(calculateInnerAngle(45)).toBe(45);
    expect(calculateSupplementaryAngle(45)).toBe(135);

    // Reflex angle: 270° -> inner = 90°, supplementary = 90°
    expect(calculateInnerAngle(270)).toBe(90);
    expect(calculateSupplementaryAngle(90)).toBe(90);

    // Straight angle: 180° -> inner = 180°, supplementary = 0°
    expect(calculateInnerAngle(180)).toBe(180);
    expect(calculateSupplementaryAngle(180)).toBe(0);
  });

  it('applies angle snapping correctly (0, 1°, 5°, 15°)', () => {
    // Snap = 0 (off)
    expect(applyAngleSnapping(43.7, 0)).toBe(43.7);

    // Snap = 1°
    expect(applyAngleSnapping(43.7, 1)).toBe(44);
    expect(applyAngleSnapping(43.2, 1)).toBe(43);

    // Snap = 5°
    expect(applyAngleSnapping(43.7, 5)).toBe(45);
    expect(applyAngleSnapping(41.2, 5)).toBe(40);

    // Snap = 15°
    expect(applyAngleSnapping(43.7, 15)).toBe(45);
    expect(applyAngleSnapping(53.0, 15)).toBe(60);
  });

  it('performs polar to SVG screen coordinate conversion with inverted Y axis', () => {
    const cx = 400;
    const cy = 340;
    const r = 100;

    // Angle 0° (East: x increases, y unchanged)
    const p0 = polarToSvg(cx, cy, r, 0);
    expect(p0.x).toBeCloseTo(500, 4);
    expect(p0.y).toBeCloseTo(340, 4);

    // Angle 90° (North in math: in SVG y decreases upwards!)
    const p90 = polarToSvg(cx, cy, r, 90);
    expect(p90.x).toBeCloseTo(400, 4);
    expect(p90.y).toBeCloseTo(240, 4);

    // Angle 180° (West: x decreases)
    const p180 = polarToSvg(cx, cy, r, 180);
    expect(p180.x).toBeCloseTo(300, 4);
    expect(p180.y).toBeCloseTo(340, 4);
  });

  it('correctly maps SVG pointer coordinates back to mathematical angle via svgToAngle', () => {
    const cx = 400;
    const cy = 340;

    // Pointer at (500, 340) -> 0°
    expect(svgToAngle(cx, cy, 500, 340)).toBeCloseTo(0, 4);

    // Pointer at (400, 240) -> 90° (North)
    expect(svgToAngle(cx, cy, 400, 240)).toBeCloseTo(90, 4);

    // Pointer at (300, 340) -> 180° (West)
    expect(svgToAngle(cx, cy, 300, 340)).toBeCloseTo(180, 4);

    // Pointer at (400, 440) -> 270° (South)
    expect(svgToAngle(cx, cy, 400, 440)).toBeCloseTo(270, 4);
  });

  it('generates consistent stats in 180° semicircle mode and 360° mode', () => {
    const stats180 = getProtractorStats(45, '180');
    expect(stats180.angle).toBe(45);
    expect(stats180.innerAngle).toBe(45);
    expect(stats180.supplementaryAngle).toBe(135);
    expect(stats180.classification).toBe('Acute');
    expect(stats180.radians).toBe(0.7854);
    expect(stats180.isReflex).toBe(false);

    // Clamping in 180 mode
    const statsOver = getProtractorStats(220, '180');
    expect(statsOver.angle).toBe(180);

    // Reflex in 360 mode
    const statsReflex = getProtractorStats(270, '360');
    expect(statsReflex.angle).toBe(270);
    expect(statsReflex.innerAngle).toBe(90);
    expect(statsReflex.classification).toBe('Reflex');
    expect(statsReflex.isReflex).toBe(true);
  });

  it('validates local image file constraints safely', () => {
    const validFile = new File(['dummy'], 'photo.png', { type: 'image/png' });
    expect(validateImageFile(validFile).valid).toBe(true);

    const invalidFile = new File(['dummy'], 'script.exe', { type: 'application/x-msdownload' });
    const resInvalid = validateImageFile(invalidFile);
    expect(resInvalid.valid).toBe(false);
    expect(resInvalid.error).toContain('Unsupported format');
  });
});
