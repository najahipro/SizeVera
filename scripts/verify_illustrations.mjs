import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { chromium } from 'playwright';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.resolve(__dirname, '..', 'dist');
const artifactDir = 'C:\\Users\\amina\\.gemini\\antigravity\\brain\\09ade85c-3828-4b79-90ee-ba3105a05991';

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.json': 'application/json'
};

const server = http.createServer((req, res) => {
  let reqPath = decodeURI(req.url.split('?')[0]);
  if (reqPath === '/') reqPath = '/index.html';
  
  let filePath = path.join(distDir, reqPath);
  if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
    filePath = path.join(filePath, 'index.html');
  }
  
  if (!fs.existsSync(filePath) && !path.extname(filePath)) {
    if (fs.existsSync(filePath + '.html')) filePath = filePath + '.html';
  }

  if (fs.existsSync(filePath) && !fs.statSync(filePath).isDirectory()) {
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, {
      'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
      'Access-Control-Allow-Origin': '*'
    });
    fs.createReadStream(filePath).pipe(res);
  } else {
    res.writeHead(404);
    res.end('Not found');
  }
});

server.listen(4331, '127.0.0.1', async () => {
  console.log('Static server listening on http://127.0.0.1:4331');

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1280, height: 850 } });
  const page = await context.newPage();

  // Test 1: Shoe Size Converter
  console.log('Navigating to Shoe Size Converter...');
  await page.goto('http://127.0.0.1:4331/tools/shoe-size-converter', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);

  // Default is Men
  await page.screenshot({ path: path.join(artifactDir, 'shoe_converter_men.png') });
  console.log('Saved shoe_converter_men.png');

  // Switch to Women
  console.log('Switching to Women...');
  await page.click('button[data-cat="women"]');
  await page.waitForTimeout(1000);
  await page.screenshot({ path: path.join(artifactDir, 'shoe_converter_women.png') });
  console.log('Saved shoe_converter_women.png');

  // Switch to Kids
  console.log('Switching to Kids...');
  await page.click('button[data-cat="kids"]');
  await page.waitForTimeout(1000);
  await page.screenshot({ path: path.join(artifactDir, 'shoe_converter_kids.png') });
  console.log('Saved shoe_converter_kids.png');

  // Test 2: Bracelet Size Calculator
  console.log('Navigating to Bracelet Size Calculator...');
  await page.goto('http://127.0.0.1:4331/tools/bracelet-size-calculator', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);

  await page.screenshot({ path: path.join(artifactDir, 'bracelet_calculator_hand.png') });
  console.log('Saved bracelet_calculator_hand.png');

  await browser.close();
  server.close();
  console.log('Visual verification complete!');
});
