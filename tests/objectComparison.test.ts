import { describe, it, expect } from 'vitest';
import {
  calculateAreaMm2,
  calculateAreaInUnit,
  compareObjects,
  rotateObject,
  calculateComparisonLayout,
  convertFromMm,
  convertToMm,
  escapeXml,
  type ComparedObject
} from '../src/core/geometry/objectComparisonEngine';

describe('Object Size Comparison Engine', () => {
  it('correctly calculates 10x10 cm vs 20x20 cm square ratios (double dimensions, 4x area)', () => {
    const objA: ComparedObject = {
      id: 1,
      name: 'Square 10cm',
      shape: 'square',
      widthMm: 100,
      heightMm: 100,
      colorIdx: 0
    };
    const objB: ComparedObject = {
      id: 2,
      name: 'Square 20cm',
      shape: 'square',
      widthMm: 200,
      heightMm: 200,
      colorIdx: 1
    };

    const stats = compareObjects(objB, objA);
    expect(stats.widthDiffPct).toBe(100); // 100% wider (double)
    expect(stats.heightDiffPct).toBe(100);
    expect(stats.areaRatioPct).toBe(400); // 400% of baseline (4x)
    expect(stats.areaDiffPct).toBe(300); // +300% difference
  });

  it('correctly calculates circle diameter 10 cm vs 12 cm (20% diameter increase, 44% area increase)', () => {
    const circleA: ComparedObject = {
      id: 1,
      name: 'Circle 10cm',
      shape: 'circle',
      widthMm: 100,
      heightMm: 100,
      colorIdx: 0
    };
    const circleB: ComparedObject = {
      id: 2,
      name: 'Circle 12cm',
      shape: 'circle',
      widthMm: 120,
      heightMm: 120,
      colorIdx: 1
    };

    const stats = compareObjects(circleB, circleA);
    expect(stats.widthDiffPct).toBe(20);
    expect(stats.areaRatioPct).toBe(144);
    expect(stats.areaDiffPct).toBe(44);
  });

  it('performs exact unit round-trip conversion: 25.4 mm -> 1 in -> 2.54 cm -> 25.4 mm', () => {
    const initialMm = 25.4;
    const inches = convertFromMm(initialMm, 'in');
    expect(inches).toBeCloseTo(1.0, 6);

    const cm = inches * 2.54;
    expect(cm).toBeCloseTo(2.54, 6);

    const finalMm = convertToMm(cm, 'cm');
    expect(finalMm).toBeCloseTo(initialMm, 6);
  });

  it('reports 0% difference for identical objects', () => {
    const objA: ComparedObject = {
      id: 1,
      name: 'Phone',
      shape: 'rectangle',
      widthMm: 71.5,
      heightMm: 147.6,
      colorIdx: 0
    };
    const objB: ComparedObject = {
      id: 2,
      name: 'Phone Clone',
      shape: 'rectangle',
      widthMm: 71.5,
      heightMm: 147.6,
      colorIdx: 1
    };

    const stats = compareObjects(objB, objA);
    expect(stats.widthDiffPct).toBe(0);
    expect(stats.heightDiffPct).toBe(0);
    expect(stats.areaDiffPct).toBe(0);
    expect(stats.areaRatioPct).toBe(100);
  });

  it('rectangle rotation exchanges width and height without changing area', () => {
    const rect: ComparedObject = {
      id: 1,
      name: 'Card',
      shape: 'rectangle',
      widthMm: 85.6,
      heightMm: 53.98,
      colorIdx: 0
    };

    const areaBefore = calculateAreaMm2(rect.shape, rect.widthMm, rect.heightMm);
    const rotated = rotateObject(rect);
    const areaAfter = calculateAreaMm2(rotated.shape, rotated.widthMm, rotated.heightMm);

    expect(rotated.widthMm).toBe(53.98);
    expect(rotated.heightMm).toBe(85.6);
    expect(areaAfter).toBeCloseTo(areaBefore, 5);
  });

  it('non-rectangle rotation leaves dimensions unchanged', () => {
    const circle: ComparedObject = {
      id: 1,
      name: 'Coin',
      shape: 'circle',
      widthMm: 24.26,
      heightMm: 24.26,
      colorIdx: 0
    };
    const rotated = rotateObject(circle);
    expect(rotated.widthMm).toBe(24.26);
    expect(rotated.heightMm).toBe(24.26);
  });

  it('computes valid proportional layouts for all three comparison modes (side, overlay-center, overlay-corner)', () => {
    const objects: ComparedObject[] = [
      { id: 1, name: 'Phone', shape: 'rectangle', widthMm: 71.5, heightMm: 147.6, colorIdx: 0 },
      { id: 2, name: 'Card', shape: 'rectangle', widthMm: 53.98, heightMm: 85.6, colorIdx: 1 },
      { id: 3, name: 'Watch', shape: 'circle', widthMm: 44.0, heightMm: 44.0, colorIdx: 2 }
    ];

    const sideLayout = calculateComparisonLayout(objects, 'side', 820, 420);
    expect(sideLayout.items.length).toBe(3);
    expect(sideLayout.scale).toBeGreaterThan(0);
    // In side mode, items must be laid out along increasing X coordinates
    expect(sideLayout.items[1].x).toBeGreaterThan(sideLayout.items[0].x);
    expect(sideLayout.items[2].x).toBeGreaterThan(sideLayout.items[1].x);
    // All items share the common bottom baseline
    sideLayout.items.forEach(item => {
      expect(item.y + item.heightPx).toBeCloseTo(sideLayout.baselineY, 2);
    });

    const centerLayout = calculateComparisonLayout(objects, 'overlay-center', 820, 420);
    expect(centerLayout.items.length).toBe(3);
    centerLayout.items.forEach(item => {
      // In center layout, each item's center is at canvasWidth / 2 = 410
      expect(item.x + item.widthPx / 2).toBeCloseTo(410, 2);
      expect(item.y + item.heightPx).toBeCloseTo(centerLayout.baselineY, 2);
    });

    const cornerLayout = calculateComparisonLayout(objects, 'overlay-corner', 820, 420);
    expect(cornerLayout.items.length).toBe(3);
    // In corner layout, all items align to the same left corner
    const commonCornerX = cornerLayout.items[0].x;
    cornerLayout.items.forEach(item => {
      expect(item.x).toBeCloseTo(commonCornerX, 2);
      expect(item.y + item.heightPx).toBeCloseTo(cornerLayout.baselineY, 2);
    });
  });

  it('safely handles zero, negative, NaN, and extreme dimensions without crashing', () => {
    expect(calculateAreaMm2('rectangle', 0, 50)).toBe(0);
    expect(calculateAreaMm2('rectangle', -10, 50)).toBe(0);
    expect(calculateAreaMm2('rectangle', NaN, 50)).toBe(0);
    expect(calculateAreaMm2('circle', -5, -5)).toBe(0);

    const badObjects: ComparedObject[] = [
      { id: 1, name: 'Bad 1', shape: 'rectangle', widthMm: -10, heightMm: NaN, colorIdx: 0 },
      { id: 2, name: 'Bad 2', shape: 'circle', widthMm: 0, heightMm: 0, colorIdx: 1 }
    ];

    const layout = calculateComparisonLayout(badObjects, 'side', 820, 420);
    expect(layout.scale).toBeGreaterThan(0);
    expect(Number.isFinite(layout.scale)).toBe(true);
    layout.items.forEach(item => {
      expect(Number.isFinite(item.x)).toBe(true);
      expect(Number.isFinite(item.y)).toBe(true);
      expect(Number.isFinite(item.widthPx)).toBe(true);
      expect(Number.isFinite(item.heightPx)).toBe(true);
    });
  });

  it('escapes user input strings properly for SVG/HTML safety', () => {
    const malicious = '<script>alert("xss")</script> & "quotes" \'apostrophe\'';
    const escaped = escapeXml(malicious);
    expect(escaped).not.toContain('<script>');
    expect(escaped).toContain('&lt;script&gt;');
    expect(escaped).toContain('&amp;');
    expect(escaped).toContain('&quot;');
    expect(escaped).toContain('&#039;');
  });

  it('calculates area in target units accurately', () => {
    // 100mm x 100mm = 10cm x 10cm = 100 cm²
    const areaCm2 = calculateAreaInUnit('square', 100, 100, 'cm');
    expect(areaCm2).toBeCloseTo(100, 4);

    // 25.4mm x 25.4mm = 1in x 1in = 1 in²
    const areaIn2 = calculateAreaInUnit('square', 25.4, 25.4, 'in');
    expect(areaIn2).toBeCloseTo(1, 4);
  });
});
