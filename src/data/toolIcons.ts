import onlineRuler from '../assets/icons/tools/online-ruler.svg?raw';
import actualSizeVisualizer from '../assets/icons/tools/actual-size-visualizer.svg?raw';
import objectSizeComparison from '../assets/icons/tools/object-size-comparison.svg?raw';
import onlineProtractor from '../assets/icons/tools/online-protractor.svg?raw';
import circleSizeVisualizer from '../assets/icons/tools/circle-size-visualizer.svg?raw';
import tvSizeComparison from '../assets/icons/tools/tv-size-comparison.svg?raw';
import screenSizeCalculator from '../assets/icons/tools/screen-size-calculator.svg?raw';
import monitorSizeComparison from '../assets/icons/tools/monitor-size-comparison.svg?raw';
import phoneSizeComparison from '../assets/icons/tools/phone-size-comparison.svg?raw';
import aspectRatioCalculator from '../assets/icons/tools/aspect-ratio-calculator.svg?raw';
import ringSizer from '../assets/icons/tools/ring-sizer.svg?raw';
import ringSizeConverter from '../assets/icons/tools/ring-size-converter.svg?raw';
import shoeSizeConverter from '../assets/icons/tools/shoe-size-converter.svg?raw';
import braceletSizeCalculator from '../assets/icons/tools/bracelet-size-calculator.svg?raw';
import necklaceLengthVisualizer from '../assets/icons/tools/necklace-length-visualizer.svg?raw';
import paperSizeComparison from '../assets/icons/tools/paper-size-comparison.svg?raw';
import photoSizeVisualizer from '../assets/icons/tools/photo-size-visualizer.svg?raw';
import businessCardSizeComparison from '../assets/icons/tools/business-card-size-comparison.svg?raw';
import envelopeSizeGuide from '../assets/icons/tools/envelope-size-guide.svg?raw';
import printSizeDpiCalculator from '../assets/icons/tools/print-size-dpi-calculator.svg?raw';
import boxDimensionVisualizer from '../assets/icons/tools/box-dimension-visualizer.svg?raw';
import furnitureSizeVisualizer from '../assets/icons/tools/furniture-size-visualizer.svg?raw';
import rugSizeVisualizer from '../assets/icons/tools/rug-size-visualizer.svg?raw';
import roomAreaCalculator from '../assets/icons/tools/room-area-calculator.svg?raw';
import tileLayoutCalculator from '../assets/icons/tools/tile-layout-calculator.svg?raw';
import printableRuler from '../assets/icons/tools/printable-ruler.svg?raw';
import printableRingSizer from '../assets/icons/tools/printable-ring-sizer.svg?raw';
import printableProtractor from '../assets/icons/tools/printable-protractor.svg?raw';
import graphPaperGenerator from '../assets/icons/tools/graph-paper-generator.svg?raw';
import customGridPaperGenerator from '../assets/icons/tools/custom-grid-paper-generator.svg?raw';

export const TOOL_ICONS: Record<string, string> = {
  'online-ruler': onlineRuler,
  'actual-size-visualizer': actualSizeVisualizer,
  'object-size-comparison': objectSizeComparison,
  'online-protractor': onlineProtractor,
  'circle-size-visualizer': circleSizeVisualizer,
  'tv-size-comparison': tvSizeComparison,
  'screen-size-calculator': screenSizeCalculator,
  'monitor-size-comparison': monitorSizeComparison,
  'phone-size-comparison': phoneSizeComparison,
  'aspect-ratio-calculator': aspectRatioCalculator,
  'ring-sizer': ringSizer,
  'ring-size-converter': ringSizeConverter,
  'shoe-size-converter': shoeSizeConverter,
  'bracelet-size-calculator': braceletSizeCalculator,
  'necklace-length-visualizer': necklaceLengthVisualizer,
  'paper-size-comparison': paperSizeComparison,
  'photo-size-visualizer': photoSizeVisualizer,
  'business-card-size-comparison': businessCardSizeComparison,
  'envelope-size-guide': envelopeSizeGuide,
  'print-size-dpi-calculator': printSizeDpiCalculator,
  'box-dimension-visualizer': boxDimensionVisualizer,
  'furniture-size-visualizer': furnitureSizeVisualizer,
  'rug-size-visualizer': rugSizeVisualizer,
  'room-area-calculator': roomAreaCalculator,
  'tile-layout-calculator': tileLayoutCalculator,
  'printable-ruler': printableRuler,
  'printable-ring-sizer': printableRingSizer,
  'printable-protractor': printableProtractor,
  'graph-paper-generator': graphPaperGenerator,
  'custom-grid-paper-generator': customGridPaperGenerator,
};

export const ICON_NAME_FALLBACK: Record<string, string> = {
  'ruler': onlineRuler,
  'maximize': actualSizeVisualizer,
  'columns': objectSizeComparison,
  'compass': onlineProtractor,
  'circle': circleSizeVisualizer,
  'tv': tvSizeComparison,
  'monitor': screenSizeCalculator,
  'layout-grid': monitorSizeComparison,
  'smartphone': phoneSizeComparison,
  'ratio': aspectRatioCalculator,
  'sparkles': ringSizer,
  'refresh-cw': ringSizeConverter,
  'footprints': shoeSizeConverter,
  'watch': braceletSizeCalculator,
  'gem': necklaceLengthVisualizer,
  'file-text': paperSizeComparison,
  'image': photoSizeVisualizer,
  'credit-card': businessCardSizeComparison,
  'mail': envelopeSizeGuide,
  'printer': printSizeDpiCalculator,
  'box': boxDimensionVisualizer,
  'armchair': furnitureSizeVisualizer,
  'grid': rugSizeVisualizer,
  'home': roomAreaCalculator,
  'trello': tileLayoutCalculator,
  'file-check': printableRuler,
  'disc': printableRingSizer,
  'pie-chart': printableProtractor,
  'hash': graphPaperGenerator,
  'sliders': customGridPaperGenerator,
};

export function getToolIconSvg(toolId?: string, iconName?: string): string {
  if (toolId && TOOL_ICONS[toolId]) {
    return TOOL_ICONS[toolId];
  }
  if (iconName && ICON_NAME_FALLBACK[iconName]) {
    return ICON_NAME_FALLBACK[iconName];
  }
  return onlineRuler;
}
