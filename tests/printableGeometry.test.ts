import { describe, expect, it } from 'vitest';
import { getFixedCustomGridGeometry, getGraphGridGeometry, getProtractorGraduationCount, validatePrintableRuler } from '../src/core/printing/printableGeometry';
import { buildCustomGridDocument, buildGraphDocument, displayToMm, resolvePage, mmToDisplay } from '../src/core/printing/gridGeometry';
import { buildProtractorDocument, resolveProtractorPage, validateProtractorConfig } from '../src/core/printing/protractorGeometry';

describe('Printable geometry acceptance fixtures', () => {
  it('returns the approved complete A4 graph grid fixture', () => {
    const result = getGraphGridGeometry(210, 297, 10, 5, false);
    expect(result.columns).toBe(38);
    expect(result.rows).toBe(55);
    expect(result.cells).toBe(2090);
    expect(result.gridWidth).toBe(190);
    expect(result.gridHeight).toBe(275);
    expect(result.originX).toBe(10);
    expect(result.originY).toBe(11);
    expect(result.verticalBoundaries).toBe(39);
    expect(result.horizontalBoundaries).toBe(56);
  });

  it('returns the approved fixed custom grid fixture', () => {
    const result = getFixedCustomGridGeometry(210, 297, 10, 20, 10, false, true);
    expect(result.columns).toBe(9);
    expect(result.rows).toBe(27);
    expect(result.cells).toBe(243);
    expect(result.gridWidth).toBe(180);
    expect(result.gridHeight).toBe(270);
    expect(result.originX).toBe(15);
    expect(result.originY).toBe(13.5);
    expect(result.verticalBoundaries).toBe(10);
    expect(result.horizontalBoundaries).toBe(28);
  });

  it('rejects a 300 mm straight ruler in A4 portrait or landscape', () => {
    expect(() => validatePrintableRuler(300, 25, 210, 297, false, 10)).toThrow();
  });

  it('accepts a 150 mm ruler and rejects oversized page geometry', () => {
    expect(() => validatePrintableRuler(150, 25, 210, 297, false, 10)).not.toThrow();
    expect(() => validatePrintableRuler(150, 25, 100, 100, false, 10)).toThrow();
  });

  it('returns exact protractor graduation counts', () => {
    expect(getProtractorGraduationCount('180', 1)).toBe(181);
    expect(getProtractorGraduationCount('360', 1)).toBe(360);
  });

  it('uses exact millimeter conversions for fractional inches', () => {
    expect(displayToMm(0.25, 'in')).toBe(6.35);
    expect(displayToMm(0.125, 'in')).toBe(3.175);
    expect(displayToMm(0.5, 'in')).toBe(12.7);
    expect(mmToDisplay(25.4, 'in')).toBe(1);
  });

  it('returns exact A3, A5, Letter and Legal page dimensions', () => {
    expect(resolvePage('a3', 210, 297, 'portrait')).toMatchObject({ widthMm: 297, heightMm: 420 });
    expect(resolvePage('a5', 210, 297, 'portrait')).toMatchObject({ widthMm: 148, heightMm: 210 });
    expect(resolvePage('letter', 210, 297, 'portrait')).toMatchObject({ widthMm: 215.9, heightMm: 279.4 });
    expect(resolvePage('legal', 210, 297, 'portrait')).toMatchObject({ widthMm: 215.9, heightMm: 355.6 });
  });

  it('builds a vector graph document with integer-indexed 5 mm lines', () => {
    const doc = buildGraphDocument({ paperId: 'a4', orientation: 'portrait', customWidth: 210, customHeight: 297, margin: 10, mode: 'square', spacingX: 5, spacingY: 5, unit: 'mm', lineWeight: 0.25, majorEvery: 5, gridColor: '#64748b', backgroundColor: '#ffffff', inkSaver: false, showRulers: false, copies: 1 });
    expect(doc.pages).toHaveLength(1);
    const page = doc.pages[0];
    expect(page.widthMm).toBe(210);
    expect(page.heightMm).toBe(297);
    const lines = page.items.filter(item => item.type === 'line');
    expect(lines.length).toBeGreaterThan(70);
  });

  it('builds Test A as a 180 degree dual-scale A4 portrait protractor', () => {
    const doc = buildProtractorDocument({ type:'180', diameterMm:150, stepDegrees:1, scale:'dual', crosshair:true, cutOutline:true, paperId:'a4', orientation:'portrait', customWidthMm:210, customHeightMm:297, marginMm:10, copies:1 });
    expect(doc.pages).toHaveLength(1);
    expect(doc.pages[0].widthMm).toBe(210);
    expect(doc.pages[0].heightMm).toBe(297);
    expect(doc.pages[0].items.filter(item => item.type === 'line').length).toBeGreaterThan(180);
    expect(doc.pages[0].items.filter(item => item.type === 'text').some(item => item.type === 'text' && item.text === '180°')).toBe(true);
    expect(doc.pages[0].items.filter(item => item.type === 'text').some(item => item.type === 'text' && item.text === '0°')).toBe(true);
  });

  it('builds Test B as a 100 mm 360 degree A4 landscape protractor', () => {
    const page = resolveProtractorPage({ paperId:'a4', orientation:'landscape', customWidthMm:210, customHeightMm:297 });
    expect(page.widthMm).toBe(297);
    expect(page.heightMm).toBe(210);
    const doc = buildProtractorDocument({ type:'360', diameterMm:100, stepDegrees:5, scale:'single', crosshair:true, cutOutline:true, paperId:'a4', orientation:'landscape', customWidthMm:210, customHeightMm:297, marginMm:15, copies:1 });
    expect(doc.pages[0].items.filter(item => item.type === 'line').length).toBeGreaterThanOrEqual(72);
    expect(doc.pages[0].items.filter(item => item.type === 'text').filter(item => item.type === 'text' && item.text === '0°')).toHaveLength(1);
  });

  it('renders two 360 degree numbered scales without a duplicate 360 degree endpoint', () => {
    const doc = buildProtractorDocument({ type:'360', diameterMm:100, stepDegrees:10, scale:'dual', crosshair:true, cutOutline:true, paperId:'a4', orientation:'portrait', customWidthMm:210, customHeightMm:297, marginMm:10, copies:1 });
    const labels = doc.pages[0].items.filter(item => item.type === 'text').map(item => item.type === 'text' ? item.text : '');
    expect(labels.filter(label => label === '0°')).toHaveLength(1);
    expect(labels).not.toContain('360°');
  });

  it('supports crosshair and cut-outline off states', () => {
    const doc = buildProtractorDocument({ type:'360', diameterMm:100, stepDegrees:10, scale:'dual', crosshair:false, cutOutline:false, paperId:'a5', orientation:'portrait', customWidthMm:148, customHeightMm:210, marginMm:10, copies:1 });
    expect(doc.pages[0].items.filter(item => item.type === 'circle').length).toBe(0);
  });

  it('supports alternative scales and rejects oversized or invalid geometry', () => {
    expect(resolveProtractorPage({ paperId:'a3', orientation:'portrait', customWidthMm:297, customHeightMm:420 })).toMatchObject({ widthMm:297, heightMm:420 });
    expect(resolveProtractorPage({ paperId:'tabloid', orientation:'landscape', customWidthMm:279.4, customHeightMm:431.8 })).toMatchObject({ widthMm:431.8, heightMm:279.4 });
    expect(() => buildProtractorDocument({ type:'360', diameterMm:280, stepDegrees:1, scale:'single', crosshair:true, cutOutline:true, paperId:'a4', orientation:'portrait', customWidthMm:210, customHeightMm:297, marginMm:10, copies:1 })).toThrow();
    expect(() => validateProtractorConfig({ type:'180', diameterMm:150, stepDegrees:3, scale:'dual', crosshair:true, cutOutline:true, paperId:'a4', orientation:'portrait', customWidthMm:210, customHeightMm:297, marginMm:10, copies:1 })).toThrow();
  });

  it('builds an exact 180x270 mm custom grid with 9x27 complete cells', () => {
    const doc = buildCustomGridDocument({ paperId: 'a4', orientation: 'portrait', customWidth: 210, customHeight: 297, margin: 10, mode: 'spacing', spacingX: 20, spacingY: 10, unit: 'mm', columns: 9, rows: 27, gridWidth: 180, gridHeight: 270, alignment: 'center', lineWeight: 0.25, gridColor: '#64748b', backgroundColor: '#ffffff', inkSaver: false, showRulers: false, border: true, copies: 1 });
    expect(doc.pages).toHaveLength(1);
    expect(doc.pages[0].items.filter(item => item.type === 'line').length).toBeGreaterThanOrEqual(38);
  });
});
