import { TOOLS, type ToolItem } from './tools';

export interface DropdownSection {
  title: string;
  tools: ToolItem[];
}

export function getToolsByIds(ids: string[]): ToolItem[] {
  return ids
    .map(id => TOOLS.find(t => t.id === id))
    .filter((t): t is ToolItem => t !== undefined);
}

// 1. All Tools — 6 columns x 5 tools each
export const ALL_TOOLS_MEGA_MENU: DropdownSection[] = [
  {
    title: 'EVERYDAY MEASUREMENTS',
    tools: getToolsByIds([
      'online-ruler',
      'actual-size-visualizer',
      'object-size-comparison',
      'online-protractor',
      'circle-size-visualizer',
    ]),
  },
  {
    title: 'ELECTRONICS & SCREENS',
    tools: getToolsByIds([
      'tv-size-comparison',
      'screen-size-calculator',
      'monitor-size-comparison',
      'phone-size-comparison',
      'aspect-ratio-calculator',
    ]),
  },
  {
    title: 'FASHION & JEWELLERY',
    tools: getToolsByIds([
      'ring-sizer',
      'ring-size-converter',
      'shoe-size-converter',
      'bracelet-size-calculator',
      'necklace-length-visualizer',
    ]),
  },
  {
    title: 'PAPER & PRINTING',
    tools: getToolsByIds([
      'paper-size-comparison',
      'photo-size-visualizer',
      'business-card-size-comparison',
      'envelope-size-guide',
      'print-size-dpi-calculator',
    ]),
  },
  {
    title: 'HOME & DIMENSIONS',
    tools: getToolsByIds([
      'box-dimension-visualizer',
      'furniture-size-visualizer',
      'rug-size-visualizer',
      'room-area-calculator',
      'tile-layout-calculator',
    ]),
  },
  {
    title: 'PRINTABLE TOOLS',
    tools: getToolsByIds([
      'printable-ruler',
      'printable-ring-sizer',
      'printable-protractor',
      'graph-paper-generator',
      'custom-grid-paper-generator',
    ]),
  },
];

// 2. Measurement Dropdown — 2 columns
export const MEASUREMENT_DROPDOWN: DropdownSection[] = [
  {
    title: 'PHYSICAL MEASUREMENTS',
    tools: getToolsByIds([
      'online-ruler',
      'actual-size-visualizer',
      'online-protractor',
      'circle-size-visualizer',
    ]),
  },
  {
    title: 'MEASUREMENT CALCULATORS',
    tools: getToolsByIds([
      'screen-size-calculator',
      'bracelet-size-calculator',
      'room-area-calculator',
      'print-size-dpi-calculator',
      'tile-layout-calculator',
    ]),
  },
];

// 3. Size Comparison Dropdown — 3 columns
export const SIZE_COMPARISON_DROPDOWN: DropdownSection[] = [
  {
    title: 'OBJECTS & ELECTRONICS',
    tools: getToolsByIds([
      'object-size-comparison',
      'tv-size-comparison',
      'monitor-size-comparison',
      'phone-size-comparison',
    ]),
  },
  {
    title: 'PAPER & PRINTING',
    tools: getToolsByIds([
      'paper-size-comparison',
      'photo-size-visualizer',
      'business-card-size-comparison',
      'envelope-size-guide',
    ]),
  },
  {
    title: 'HOME & FURNITURE',
    tools: getToolsByIds([
      'box-dimension-visualizer',
      'furniture-size-visualizer',
      'rug-size-visualizer',
    ]),
  },
];

// 4. Printable Tools Dropdown — 2 columns
export const PRINTABLE_TOOLS_DROPDOWN: DropdownSection[] = [
  {
    title: 'PRINTABLE MEASUREMENT TOOLS',
    tools: getToolsByIds([
      'printable-ruler',
      'printable-ring-sizer',
      'printable-protractor',
    ]),
  },
  {
    title: 'PRINTABLE PAPER GENERATORS',
    tools: getToolsByIds([
      'graph-paper-generator',
      'custom-grid-paper-generator',
    ]),
  },
];

// 5. More Dropdown — 2 columns (no blog, legal, or company)
export const MORE_DROPDOWN: DropdownSection[] = [
  {
    title: 'FASHION & JEWELLERY',
    tools: getToolsByIds([
      'ring-sizer',
      'ring-size-converter',
      'shoe-size-converter',
      'bracelet-size-calculator',
      'necklace-length-visualizer',
    ]),
  },
  {
    title: 'ADDITIONAL TOOLS',
    tools: getToolsByIds([
      'aspect-ratio-calculator',
      'print-size-dpi-calculator',
      'envelope-size-guide',
      'room-area-calculator',
      'tile-layout-calculator',
    ]),
  },
];
