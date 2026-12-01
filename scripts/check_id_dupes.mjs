import fs from 'fs';
import path from 'path';

const ids = {};
function scan(dir) {
  for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, f.name);
    if (f.isDirectory()) scan(full);
    else if (f.name.endsWith('.astro')) {
      const txt = fs.readFileSync(full, 'utf8');
      const matches = txt.matchAll(/id=["']([^"']+)["']/g);
      for (const m of matches) {
        const id = m[1];
        if (!ids[id]) ids[id] = [];
        if (!ids[id].includes(f.name)) ids[id].push(f.name);
      }
    }
  }
}
scan('src/components/tools');
const dupes = Object.entries(ids).filter(([id, files]) => files.length > 1);
console.log('Duplicate IDs count:', dupes.length);
for (const [id, files] of dupes) {
  console.log(id, '->', files.join(', '));
}
