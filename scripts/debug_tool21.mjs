import http from 'http';
import fs from 'fs';
import path from 'path';
import { chromium } from 'playwright';

const distDir = path.resolve('dist');

const mimeTypes = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.json': 'application/json',
};

const server = http.createServer((req, res) => {
  let reqPath = req.url.split('?')[0];
  if (reqPath.endsWith('/')) reqPath += 'index.html';
  else if (!path.extname(reqPath)) reqPath += '/index.html';
  
  const filePath = path.join(distDir, reqPath);
  if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
    const ext = path.extname(filePath);
    res.writeHead(200, { 'Content-Type': mimeTypes[ext] || 'application/octet-stream' });
    fs.createReadStream(filePath).pipe(res);
  } else {
    res.writeHead(404);
    res.end('Not found');
  }
});

server.listen(4330, async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto('http://localhost:4330/tools/box-dimension-visualizer');
  await page.waitForTimeout(500);

  const info = await page.evaluate(() => {
    const el = document.getElementById('controls-compare');
    if (!el) return { error: 'Not found' };
    const comp = window.getComputedStyle(el);
    return {
      classList: Array.from(el.classList),
      className: el.className,
      display: comp.display,
      outerHTML: el.outerHTML.substring(0, 150)
    };
  });
  console.log('CONTROLS-COMPARE INFO:', JSON.stringify(info, null, 2));

  await browser.close();
  server.close();
  process.exit(0);
});
