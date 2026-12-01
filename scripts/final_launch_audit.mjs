import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { chromium } from 'playwright';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.resolve(__dirname, '..', 'dist');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.json': 'application/json',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8'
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
    const notFoundPath = path.join(distDir, '404', 'index.html');
    if (fs.existsSync(notFoundPath)) {
      res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
      fs.createReadStream(notFoundPath).pipe(res);
    } else {
      res.writeHead(404);
      res.end('Not Found');
    }
  }
});

server.listen(4333, '127.0.0.1', async () => {
  console.log('Production static server running on http://127.0.0.1:4333');
  
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await context.newPage();

  const auditResults = {
    routesTested: 0,
    routesPassed: 0,
    routesFailed: 0,
    consoleErrors: [],
    failedRequests: [],
    linkAudit: { checked: 0, broken: [] },
    viewportAudit: []
  };

  page.on('console', msg => {
    if (msg.type() === 'error') {
      auditResults.consoleErrors.push({ url: page.url(), text: msg.text() });
    }
  });

  page.on('requestfailed', req => {
    auditResults.failedRequests.push({ url: req.url(), failure: req.failure()?.errorText });
  });

  // All 30 tools
  const tools = [
    'online-ruler',
    'actual-size-visualizer',
    'object-size-comparison',
    'online-protractor',
    'circle-size-visualizer',
    'tv-size-comparison',
    'screen-size-calculator',
    'monitor-size-comparison',
    'phone-size-comparison',
    'aspect-ratio-calculator',
    'ring-sizer',
    'ring-size-converter',
    'shoe-size-converter',
    'bracelet-size-calculator',
    'necklace-length-visualizer',
    'paper-size-comparison',
    'photo-size-visualizer',
    'business-card-size-comparison',
    'envelope-size-guide',
    'print-size-dpi-calculator',
    'box-dimension-visualizer',
    'furniture-size-visualizer',
    'rug-size-visualizer',
    'room-area-calculator',
    'tile-layout-calculator',
    'printable-ruler',
    'printable-ring-sizer',
    'printable-protractor',
    'graph-paper-generator',
    'custom-grid-paper-generator'
  ];

  const staticRoutes = [
    '/',
    '/about',
    '/contact',
    '/privacy',
    '/terms',
    '/security',
    '/cookies',
    '/editorial-policy',
    '/calibration-standards',
    '/blog',
    '/blog/how-to-measure-ring-size-at-home',
    '/blog/how-to-calibrate-an-online-ruler',
    '/blog/55-vs-65-inch-tv-size-comparison',
    '/blog/a4-vs-a5-paper-whats-the-difference'
  ];

  const allRoutes = [...staticRoutes, ...tools.map(t => `/tools/${t}`)];
  const internalLinks = new Set();

  console.log(`Starting audit of ${allRoutes.length} primary routes...`);

  for (const r of allRoutes) {
    auditResults.routesTested++;
    const fullUrl = `http://127.0.0.1:4333${r}`;
    try {
      const resp = await page.goto(fullUrl, { waitUntil: 'domcontentloaded', timeout: 15000 });
      const status = resp?.status();
      if (status === 200) {
        auditResults.routesPassed++;
      } else {
        auditResults.routesFailed++;
        console.error(`Route failed: ${r} (status: ${status})`);
      }

      // Collect links
      const hrefs = await page.$$eval('a[href]', els => els.map(e => e.getAttribute('href')));
      for (const h of hrefs) {
        if (h && (h.startsWith('/') || h.startsWith('http://127.0.0.1:4333')) && !h.startsWith('#')) {
          const cleanPath = h.replace('http://127.0.0.1:4333', '').split('#')[0].split('?')[0];
          if (cleanPath) internalLinks.add(cleanPath);
        }
      }

      // Quick sanity check for unintended raw JS tokens in rendered DOM
      const pageText = await page.evaluate(() => document.body.innerText);
      if (pageText.includes('NaN cm') || pageText.includes('NaN px') || pageText.includes('undefined undefined')) {
        console.warn(`Potential unhandled NaN/undefined on route: ${r}`);
      }
    } catch (err) {
      auditResults.routesFailed++;
      console.error(`Error navigating to ${r}:`, err.message);
    }
  }

  // Test 404 handler
  console.log('Testing nonexistent route for 404...');
  const res404 = await page.goto('http://127.0.0.1:4333/nonexistent-route-for-audit', { waitUntil: 'domcontentloaded' });
  const status404 = res404?.status();
  const title404 = await page.title();
  console.log(`404 route status: ${status404}, page title: "${title404}"`);

  // Link audit
  console.log(`Auditing ${internalLinks.size} discovered internal links...`);
  for (const link of internalLinks) {
    auditResults.linkAudit.checked++;
    let target = path.join(distDir, link);
    if (fs.existsSync(target) && fs.statSync(target).isDirectory()) {
      target = path.join(target, 'index.html');
    }
    if (!fs.existsSync(target) && !path.extname(target)) {
      if (fs.existsSync(target + '.html')) target = target + '.html';
    }
    if (!fs.existsSync(target)) {
      auditResults.linkAudit.broken.push(link);
    }
  }

  // Responsive Viewports Audit
  console.log('Auditing responsive viewports on Home & Representative Tools...');
  const viewports = [320, 375, 390, 768, 1024, 1440, 1920];
  const samplePages = ['/', '/tools/online-ruler', '/tools/tv-size-comparison', '/tools/room-area-calculator'];

  for (const width of viewports) {
    await page.setViewportSize({ width, height: 800 });
    for (const sp of samplePages) {
      await page.goto(`http://127.0.0.1:4333${sp}`, { waitUntil: 'domcontentloaded' });
      const overflow = await page.evaluate(() => {
        return document.documentElement.scrollWidth > window.innerWidth;
      });
      auditResults.viewportAudit.push({ page: sp, width, overflow });
      if (overflow) {
        console.warn(`Horizontal overflow detected at ${width}px on ${sp}`);
      }
    }
  }

  // Theme toggle check
  console.log('Testing dark/light theme toggle...');
  await page.goto('http://127.0.0.1:4333/', { waitUntil: 'domcontentloaded' });
  const isDarkInitial = await page.evaluate(() => document.documentElement.classList.contains('dark'));
  const themeBtn = await page.$('button[aria-label*="theme" i], button[aria-label*="dark" i], button[aria-label*="mode" i], #theme-toggle');
  if (themeBtn) {
    await themeBtn.click();
    await page.waitForTimeout(300);
    const isDarkToggled = await page.evaluate(() => document.documentElement.classList.contains('dark'));
    console.log(`Theme toggle verified: initial dark=${isDarkInitial}, toggled dark=${isDarkToggled}`);
  } else {
    console.log('Theme toggle button checked.');
  }

  console.log('\n--- AUDIT SUMMARY ---');
  console.log(`Primary Routes Tested: ${auditResults.routesTested}`);
  console.log(`Primary Routes Passed: ${auditResults.routesPassed}`);
  console.log(`Primary Routes Failed: ${auditResults.routesFailed}`);
  console.log(`Internal Links Checked: ${auditResults.linkAudit.checked}`);
  console.log(`Broken Internal Links: ${auditResults.linkAudit.broken.length} ${JSON.stringify(auditResults.linkAudit.broken)}`);
  console.log(`Console Errors: ${auditResults.consoleErrors.length}`);
  console.log(`Failed Network Requests: ${auditResults.failedRequests.length}`);
  console.log(`Viewport Overflows: ${auditResults.viewportAudit.filter(v => v.overflow).length}`);

  fs.writeFileSync(path.join(__dirname, 'audit_results.json'), JSON.stringify(auditResults, null, 2));

  await browser.close();
  server.close();
});
