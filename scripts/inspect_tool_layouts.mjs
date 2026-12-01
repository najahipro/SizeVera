import fs from 'fs';
import path from 'path';

const dir = 'src/components/tools';
const files = fs.readdirSync(dir).filter(f => f.endsWith('.astro') && f !== 'CategoryFilters.astro');

for (const f of files) {
  const content = fs.readFileSync(path.join(dir, f), 'utf-8');
  const asideMatch = content.match(/<aside[^>]*class="([^"]*)"/);
  const mainMatch = content.match(/<(?:div|main)[^>]*id="(?:preview-stage|visualizer|workspace|comparison-stage|canvas-container|canvas-wrapper|stage|protractor-stage|ruler-container)[^>]*class="([^"]*)"/) ||
                    content.match(/<div[^>]*class="([^"]*flex-1[^"]*)"/);
  const layoutMatch = content.match(/<section[^>]*class="([^"]*flex[^"]*)"/) || content.match(/<div[^>]*class="([^"]*grid[^"]*)"/);
  console.log(`=== ${f} ===`);
  if (layoutMatch) console.log(`  layout: ${layoutMatch[1]}`);
  if (asideMatch) console.log(`  aside: ${asideMatch[1]}`);
  if (mainMatch) console.log(`  main/workspace: ${mainMatch[1]}`);
}
