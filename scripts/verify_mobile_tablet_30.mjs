import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const DIST_DIR = path.resolve('dist');
const SHOT_DIR = 'C:/Users/amina/.gemini/antigravity/brain/09ade85c-3828-4b79-90ee-ba3105a05991/mobile_qa';
fs.mkdirSync(SHOT_DIR, { recursive: true });

const TOOLS = fs.readdirSync(path.join(DIST_DIR, 'tools')).sort();
const PRINTABLE = new Set([
  'printable-ruler',
  'printable-ring-sizer',
  'printable-protractor',
  'graph-paper-generator',
  'custom-grid-paper-generator',
]);
const KEY_SHOTS = new Set([
  'printable-protractor',
  'printable-ruler',
  'printable-ring-sizer',
  'graph-paper-generator',
  'custom-grid-paper-generator',
  'ring-sizer',
  'online-ruler',
  'actual-size-visualizer',
  'box-dimension-visualizer',
  'tv-size-comparison',
  'paper-size-comparison',
  'shoe-size-converter',
]);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.json': 'application/json',
  '.woff2': 'font/woff2',
  '.xml': 'application/xml',
  '.txt': 'text/plain',
};

function startServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const urlPath = (req.url || '/').split('?')[0];
      let filePath = path.join(DIST_DIR, urlPath);
      if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
        filePath = path.join(filePath, 'index.html');
      }
      if (!fs.existsSync(filePath)) {
        res.writeHead(404);
        res.end('Not found');
        return;
      }
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
      fs.createReadStream(filePath).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, port: addr.port });
    });
  });
}

const VIEWPORTS = [
  { name: 'mobile', width: 390, height: 844 },
  { name: 'tablet', width: 768, height: 1024 },
];

const { server, port } = await startServer();
const browser = await chromium.launch({ headless: true });

const results = [];
try {
  for (const vp of VIEWPORTS) {
    const context = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
    const page = await context.newPage();

    for (const slug of TOOLS) {
      const errors = [];
      const onErr = (e) => errors.push(String(e));
      const onConsole = (m) => { if (m.type() === 'error') errors.push(m.text()); };
      page.on('pageerror', onErr);
      page.on('console', onConsole);

      await page.goto(`http://127.0.0.1:${port}/tools/${slug}/`, { waitUntil: 'networkidle' });
      await page.waitForTimeout(250);

      const metrics = await page.evaluate(({ slug, isPrintable }) => {
        const doc = document.documentElement;
        const overflowX = doc.scrollWidth - doc.clientWidth;

        const main = document.querySelector('main') || document.body;
        const aside = main.querySelector('aside');
        let toolFirst = true;
        let overlapAside = false;
        let wsRect = null;
        let asideRect = null;
        let firstAboveFold = true;

        if (aside && aside.parentElement) {
          const siblings = Array.from(aside.parentElement.children).filter((el) => el !== aside);
          const ws = siblings[0];
          if (ws) {
            const wr = ws.getBoundingClientRect();
            const ar = aside.getBoundingClientRect();
            wsRect = { top: Math.round(wr.top), bottom: Math.round(wr.bottom), height: Math.round(wr.height), width: Math.round(wr.width) };
            asideRect = { top: Math.round(ar.top), bottom: Math.round(ar.bottom), height: Math.round(ar.height), width: Math.round(ar.width) };
            toolFirst = wr.top < ar.top;
            overlapAside = wr.bottom > ar.top + 2;
            firstAboveFold = wr.top < window.innerHeight * 0.75;
          }
        } else if (slug === 'online-ruler') {
          const card = document.querySelector('#ruler-measurement-card');
          if (card) {
            const cr = card.getBoundingClientRect();
            wsRect = { top: Math.round(cr.top), bottom: Math.round(cr.bottom), height: Math.round(cr.height), width: Math.round(cr.width) };
            firstAboveFold = cr.top < window.innerHeight * 0.75;
          }
        }

        // Check explanatory / footer below main workspace & aside
        const footer = document.querySelector('footer');
        const footerTop = footer ? Math.round(footer.getBoundingClientRect().top) : null;
        const explanatoryBelow = !asideRect || !footerTop || footerTop >= asideRect.bottom - 2;

        // Printable SVG aspect ratio check
        let printable = null;
        if (isPrintable) {
          const svg = document.querySelector('#preview-svg, #graph-preview, #custom-grid-preview');
          if (svg) {
            const sr = svg.getBoundingClientRect();
            const vb = (svg.getAttribute('viewBox') || '').trim().split(/\s+/).map(Number);
            const vbW = vb[2] || Number(svg.getAttribute('width')) || 0;
            const vbH = vb[3] || Number(svg.getAttribute('height')) || 0;
            const expectedRatio = vbW && vbH ? vbW / vbH : null;
            const actualRatio = sr.width && sr.height ? sr.width / sr.height : null;
            const distortion = expectedRatio && actualRatio ? Math.abs(actualRatio - expectedRatio) / expectedRatio : null;
            const stage = svg.parentElement;
            const stageRect = stage ? stage.getBoundingClientRect() : null;
            printable = {
              w: Math.round(sr.width),
              h: Math.round(sr.height),
              vbW: Math.round(vbW),
              vbH: Math.round(vbH),
              expectedRatio: expectedRatio ? Number(expectedRatio.toFixed(3)) : null,
              actualRatio: actualRatio ? Number(actualRatio.toFixed(3)) : null,
              distortionPct: distortion !== null ? Number((distortion * 100).toFixed(2)) : null,
              stageH: stageRect ? Math.round(stageRect.height) : null,
              stageW: stageRect ? Math.round(stageRect.width) : null,
              stageOverflowX: stage ? stage.scrollWidth - stage.clientWidth : 0,
            };
          }
        }

        // Check 1:1 calibrated tools
        let calCheck = null;
        if (['ring-sizer', 'actual-size-visualizer', 'circle-size-visualizer', 'online-ruler'].includes(slug)) {
          const svg = document.querySelector('#ring-svg, #visualizer-svg, #circle-svg, #ruler-svg');
          const sr = svg ? svg.getBoundingClientRect() : null;
          calCheck = {
            hasSvg: !!svg,
            svgW: sr ? Math.round(sr.width) : 0,
            svgH: sr ? Math.round(sr.height) : 0,
          };
        }

        // Check any clipped buttons/controls overflowing right edge of viewport
        let clippedControls = 0;
        const vw = window.innerWidth;
        document.querySelectorAll('main button, main input, main select').forEach((el) => {
          const r = el.getBoundingClientRect();
          if (r.width > 0 && r.height > 0 && r.right > vw + 2) {
            clippedControls++;
          }
        });

        return {
          overflowX,
          toolFirst,
          overlapAside,
          firstAboveFold,
          explanatoryBelow,
          wsRect,
          asideRect,
          printable,
          calCheck,
          clippedControls,
        };
      }, { slug, isPrintable: PRINTABLE.has(slug) });

      page.off('pageerror', onErr);
      page.off('console', onConsole);

      const issues = [];
      if (errors.length) issues.push(`consoleErrors=${errors.length}`);
      if (metrics.overflowX > 2) issues.push(`overflowX=${metrics.overflowX}px`);
      if (!metrics.toolFirst) issues.push('asideBeforeWorkspace');
      if (metrics.overlapAside) issues.push('workspaceOverlapsAside');
      if (!metrics.firstAboveFold) issues.push('workspaceNotAboveFold');
      if (!metrics.explanatoryBelow) issues.push('explanatoryOrder');
      if (metrics.clippedControls > 0) issues.push(`clippedControls=${metrics.clippedControls}`);
      if (metrics.printable) {
        if (!metrics.printable.w || !metrics.printable.h) issues.push('printableZeroSize');
        if (metrics.printable.distortionPct !== null && metrics.printable.distortionPct > 3) {
          issues.push(`printableDistorted=${metrics.printable.distortionPct}%`);
        }
      }
      if (metrics.calCheck && (!metrics.calCheck.hasSvg || metrics.calCheck.svgW === 0 || metrics.calCheck.svgH === 0)) {
        issues.push('calSvgMissing');
      }

      if (KEY_SHOTS.has(slug) || issues.length > 0) {
        await page.screenshot({ path: path.join(SHOT_DIR, `${vp.name}_${slug}.png`), fullPage: false });
      }

      results.push({ viewport: vp.name, slug, issues, ...metrics });
    }
    await context.close();
  }
} finally {
  await browser.close();
  server.close();
}

const failing = results.filter((r) => r.issues.length > 0);
console.log(`Checked ${results.length} tool-viewport combinations (${TOOLS.length} tools x ${VIEWPORTS.length} viewports).`);
console.log(`Passing: ${results.length - failing.length}, Issues found: ${failing.length}`);
for (const f of failing) {
  console.log(`  [${f.viewport}] ${f.slug}: ${f.issues.join(', ')}` + (f.printable ? ` | printable=${JSON.stringify(f.printable)}` : ''));
}
console.log('\n--- Printable tools summary ---');
for (const r of results.filter((x) => PRINTABLE.has(x.slug))) {
  console.log(`  [${r.viewport}] ${r.slug}: ${JSON.stringify(r.printable)} | wsTop=${r.wsRect?.top} asideTop=${r.asideRect?.top}`);
}
fs.writeFileSync(path.join(SHOT_DIR, 'report.json'), JSON.stringify(results, null, 2));
