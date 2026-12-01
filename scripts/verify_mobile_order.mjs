// Verifies that every tool component orders workspace first on mobile and keeps settings left on desktop.
import { readFileSync, readdirSync } from 'node:fs';

const dir = 'src/components/tools';
const files = readdirSync(dir).filter(f => f.endsWith('Tool.astro'));
let bad = 0;
for (const f of files) {
  const src = readFileSync(`${dir}/${f}`, 'utf8');
  const asideMatch = src.match(/<aside class="([^"]*)"/);
  if (!asideMatch) { console.log(`SKIP  ${f} (no aside)`); continue; }
  const aside = asideMatch[1];
  const asideOk = /\border-2\b/.test(aside) && /\blg:order-1\b/.test(aside) && /\bborder-t\b/.test(aside) && !/\bborder-b\b/.test(aside);
  const wsOk = /class="[^"]*\border-1 lg:order-2\b[^"]*"/.test(src);
  const ok = asideOk && wsOk;
  if (!ok) bad++;
  console.log(`${ok ? 'OK   ' : 'FAIL '} ${f}${asideOk ? '' : ' [aside]'}${wsOk ? '' : ' [workspace]'}`);
}
console.log(`\n${files.length} components checked, ${bad} failing`);
process.exit(bad ? 1 : 0);
