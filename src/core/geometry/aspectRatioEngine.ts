/**
 * Mathematical calculations for aspect ratio solving, proportional resizing,
 * and Fit & Fill letterbox/cropping projections.
 */

import { gcd, formatAspectRatio } from './screenGeometry';

export type AspectRatioUnit = 'px' | 'mm' | 'cm' | 'in';

export interface ProportionalResizeResult {
  origWidth: number;
  origHeight: number;
  newWidth: number;
  newHeight: number;
  scalePercent: number;
  ratioWidth: number;
  ratioHeight: number;
  simplifiedRatio: string;
  hasPixelRounding: boolean;
  exactHeight: number;
  exactWidth: number;
}

export interface FitFillResult {
  mode: 'fit' | 'fill';
  contentWidth: number;
  contentHeight: number;
  frameWidth: number;
  frameHeight: number;
  renderedWidth: number;
  renderedHeight: number;
  scale: number;
  emptyAreaPercent: number;
  croppedAreaPercent: number;
}

/**
 * Resizes dimensions proportionally based on known ratio or locked state.
 */
export function calculateProportionalResize(
  origW: number,
  origH: number,
  newW: number,
  newH: number,
  locked: boolean,
  ratioW: number,
  ratioH: number,
  unit: AspectRatioUnit = 'px'
): ProportionalResizeResult {
  if (origW <= 0 || origH <= 0 || !Number.isFinite(origW) || !Number.isFinite(origH)) {
    throw new Error('Original dimensions must be positive finite values.');
  }

  const rw = ratioW > 0 ? ratioW : origW;
  const rh = ratioH > 0 ? ratioH : origH;

  const scalePercent = (newW / origW) * 100;
  const exactHeight = (newW * rh) / rw;
  const exactWidth = (newH * rw) / rh;

  let finalNewW = newW;
  let finalNewH = locked ? exactHeight : newH;
  let hasPixelRounding = false;

  if (unit === 'px') {
    finalNewW = Math.round(finalNewW);
    finalNewH = Math.round(finalNewH);
    hasPixelRounding = Math.abs(exactHeight - Math.round(exactHeight)) > 0.001;
  }

  return {
    origWidth: origW,
    origHeight: origH,
    newWidth: finalNewW,
    newHeight: finalNewH,
    scalePercent: Number(scalePercent.toFixed(2)),
    ratioWidth: rw,
    ratioHeight: rh,
    simplifiedRatio: formatAspectRatio(rw, rh),
    hasPixelRounding,
    exactHeight,
    exactWidth
  };
}

/**
 * Fit (Contain) calculation:
 * Scales content to fit entirely inside target frame without clipping.
 * Fit scale = min(frameWidth / sourceWidth, frameHeight / sourceHeight)
 */
export function calculateFit(
  contentW: number,
  contentH: number,
  frameW: number,
  frameH: number
): FitFillResult {
  if (contentW <= 0 || contentH <= 0 || frameW <= 0 || frameH <= 0) {
    throw new Error('All dimensions must be positive finite numbers.');
  }

  const scale = Math.min(frameW / contentW, frameH / contentH);
  const renderedWidth = contentW * scale;
  const renderedHeight = contentH * scale;

  const frameArea = frameW * frameH;
  const renderedArea = renderedWidth * renderedHeight;
  const emptyAreaPercent = Math.max(0, ((frameArea - renderedArea) / frameArea) * 100);

  return {
    mode: 'fit',
    contentWidth: contentW,
    contentHeight: contentH,
    frameWidth: frameW,
    frameHeight: frameH,
    renderedWidth,
    renderedHeight,
    scale,
    emptyAreaPercent: Number(emptyAreaPercent.toFixed(1)),
    croppedAreaPercent: 0
  };
}

/**
 * Fill (Cover) calculation:
 * Scales content to completely cover target frame, cropping any overhang.
 * Fill scale = max(frameWidth / sourceWidth, frameHeight / sourceHeight)
 */
export function calculateFill(
  contentW: number,
  contentH: number,
  frameW: number,
  frameH: number
): FitFillResult {
  if (contentW <= 0 || contentH <= 0 || frameW <= 0 || frameH <= 0) {
    throw new Error('All dimensions must be positive finite numbers.');
  }

  const scale = Math.max(frameW / contentW, frameH / contentH);
  const renderedWidth = contentW * scale;
  const renderedHeight = contentH * scale;

  const frameArea = frameW * frameH;
  const renderedArea = renderedWidth * renderedHeight;
  const croppedAreaPercent = Math.max(0, ((renderedArea - frameArea) / renderedArea) * 100);

  return {
    mode: 'fill',
    contentWidth: contentW,
    contentHeight: contentH,
    frameWidth: frameW,
    frameHeight: frameH,
    renderedWidth,
    renderedHeight,
    scale,
    emptyAreaPercent: 0,
    croppedAreaPercent: Number(croppedAreaPercent.toFixed(1))
  };
}

/**
 * Unit conversion helper strictly between physical units (mm, cm, in).
 * Pixels are not converted without a known PPI.
 */
export function convertPhysicalDimension(
  value: number,
  fromUnit: 'mm' | 'cm' | 'in',
  toUnit: 'mm' | 'cm' | 'in'
): number {
  if (fromUnit === toUnit) return value;
  // Convert fromUnit to mm
  let mm = value;
  if (fromUnit === 'cm') mm = value * 10;
  if (fromUnit === 'in') mm = value * 25.4;

  // Convert mm to toUnit
  if (toUnit === 'mm') return mm;
  if (toUnit === 'cm') return mm / 10;
  if (toUnit === 'in') return mm / 25.4;
  return value;
}
