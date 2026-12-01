// One-off: apply mobile-first ordering (workspace first, settings second) to remaining tools.
import { readFileSync, writeFileSync } from 'node:fs';

const files = [
  'EnvelopeSizeGuideTool.astro',
  'PrintSizeDpiCalculatorTool.astro',
  'BoxDimensionVisualizerTool.astro',
  'FurnitureSizeVisualizerTool.astro',
  'RugSizeVisualizerTool.astro',
  'RoomAreaCalculatorTool.astro',
  'TileLayoutCalculatorTool.astro',
];

let failed = false;
for (const name of files) {
  const path = `src/components/tools/${name}`;
  let src = readFileSync(path, 'utf8');
  const report = [];

  const asideOld = '<aside class="w-full lg:w-[336px] shrink-0 border-b lg:border-b-0 lg:border-r';
  const asideNew = '<aside class="order-2 lg:order-1 w-full lg:w-[336px] shrink-0 border-t lg:border-t-0 lg:border-r';
  const asideCount = src.split(asideOld).length - 1;
  if (asideCount !== 1) { failed = true; report.push(`aside matches=${asideCount}`); }
  else { src = src.replace(asideOld, asideNew); report.push('aside ok'); }

  const wsRe = /<div class="flex-1 flex flex-col bg-white/;
  if (!wsRe.test(src)) { failed = true; report.push('workspace NOT found'); }
  else { src = src.replace(wsRe, '<div class="order-1 lg:order-2 flex-1 flex flex-col bg-white'); report.push('workspace ok'); }

  let canvasCount = 0;
  src = src.replace(/class="w-full h-\[(\d+)px\] bg-white/g, (_m, h) => {
    canvasCount++;
    const n = Number(h);
    const mobile = Math.round((n * 0.72) / 10) * 10;
    const sm = Math.round((n * 0.86) / 10) * 10;
    return `class="w-full h-[${mobile}px] sm:h-[${sm}px] lg:h-[${n}px] bg-white`;
  });
  report.push(`canvas heights=${canvasCount}`);

  writeFileSync(path, src, 'utf8');
  console.log(`${name}: ${report.join(', ')}`);
}
if (failed) { console.error('Some replacements failed'); process.exit(1); }
