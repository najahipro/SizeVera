import http from 'http';
import fs from 'fs';
import path from 'path';
import { chromium } from 'playwright';

const distDir = path.resolve('dist');
const artifactDir = 'C:/Users/amina/.gemini/antigravity/brain/09ade85c-3828-4b79-90ee-ba3105a05991';

// Simple static server
const mimeTypes = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.json': 'application/json',
  '.xml': 'application/xml',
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

const PORT = 4322;
server.listen(PORT, async () => {
  console.log(`Server listening at http://localhost:${PORT}`);
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  const results = [];

  try {
    // ------------------------------------------------------------------
    // TOOL 16: Paper Size Comparison
    // ------------------------------------------------------------------
    console.log('Testing Tool 16: Paper Size Comparison...');
    await page.goto(`http://localhost:${PORT}/tools/paper-size-comparison`);
    await page.waitForSelector('#paper-comp-root');

    await page.screenshot({ path: path.join(artifactDir, 'tool16_paper_normal.png') });

    const fsBtn16 = await page.$('#btn-fullscreen');
    if (!fsBtn16) throw new Error('Tool 16: #btn-fullscreen not found');

    // Test fullscreen
    await fsBtn16.click();
    await page.waitForTimeout(100);
    const fsText16 = await page.$eval('#btn-fullscreen .fs-btn-text', el => el.textContent.trim());
    console.log(`Tool 16 Fullscreen text: "${fsText16}"`);

    const iconSizes16 = await page.evaluate(() => {
      const svgs = Array.from(document.querySelectorAll('#paper-comparison-workspace svg:not(#paper-svg)'));
      return svgs.map(s => {
        const rect = s.getBoundingClientRect();
        return { w: rect.width, h: rect.height };
      });
    });
    const maxIconW16 = Math.max(...iconSizes16.map(s => s.w));
    console.log(`Tool 16 Fullscreen max icon width: ${maxIconW16}px (must be <= 25px)`);
    if (maxIconW16 > 25) throw new Error(`Tool 16 Fullscreen icon blew up to ${maxIconW16}px`);

    await page.screenshot({ path: path.join(artifactDir, 'tool16_paper_fullscreen.png') });

    await page.keyboard.press('Escape');
    await page.waitForTimeout(100);

    // Verify units: click mm, cm
    await page.click('button[data-unit="cm"]');
    const areaUnitCm = await page.$eval('#results-tbody td:nth-child(4)', el => el.textContent);
    console.log(`Tool 16 Area in cm mode: "${areaUnitCm}"`);
    if (!areaUnitCm.includes('cm²')) throw new Error('Tool 16: area does not display cm²');

    await page.click('button[data-unit="mm"]');
    const areaUnitMm = await page.$eval('#results-tbody td:nth-child(4)', el => el.textContent);
    console.log(`Tool 16 Area in mm mode: "${areaUnitMm}"`);
    if (!areaUnitMm.includes('mm²')) throw new Error('Tool 16: area does not display mm²');

    const rel16 = await page.$$eval('section[aria-label="Related SizeVera Tools"] a h3', els => els.map(e => e.textContent.trim()));
    console.log('Tool 16 Related tools:', rel16);
    if (rel16.includes('TV Size Comparison') || rel16.includes('Paper Size Comparison')) {
      throw new Error('Tool 16 Related tools contains TV or self');
    }

    results.push({ tool: 16, name: 'Paper Size Comparison', status: 'PASS' });

    // ------------------------------------------------------------------
    // TOOL 17: Photo Size Visualizer
    // ------------------------------------------------------------------
    console.log('\nTesting Tool 17: Photo Size Visualizer...');
    await page.goto(`http://localhost:${PORT}/tools/photo-size-visualizer`);
    await page.waitForSelector('#photo-vis-root');

    await page.screenshot({ path: path.join(artifactDir, 'tool17_photo_normal.png') });

    const fsBtn17 = await page.$('#btn-fullscreen');
    await fsBtn17.click();
    await page.waitForTimeout(100);

    const iconSizes17 = await page.evaluate(() => {
      const svgs = Array.from(document.querySelectorAll('#photo-visualizer-workspace svg:not(#photo-svg)'));
      return svgs.map(s => {
        const rect = s.getBoundingClientRect();
        return { w: rect.width, h: rect.height };
      });
    });
    const maxIconW17 = Math.max(...iconSizes17.map(s => s.w));
    console.log(`Tool 17 Fullscreen max icon width: ${maxIconW17}px (must be <= 25px)`);
    if (maxIconW17 > 25) throw new Error(`Tool 17 Fullscreen icon blew up to ${maxIconW17}px`);

    await page.screenshot({ path: path.join(artifactDir, 'tool17_photo_fullscreen.png') });

    await page.keyboard.press('Escape');
    await page.waitForTimeout(100);

    await page.click('#mode-fit');
    const fitClass = await page.$eval('#mode-fit', el => el.className);
    if (!fitClass.includes('bg-blue-600')) throw new Error('Tool 17: Fit mode button did not become active');

    const rel17 = await page.$$eval('section[aria-label="Related SizeVera Tools"] a h3', els => els.map(e => e.textContent.trim()));
    console.log('Tool 17 Related tools:', rel17);
    if (rel17.includes('TV Size Comparison') || rel17.includes('Photo Size Visualizer')) {
      throw new Error('Tool 17 Related tools contains TV or self');
    }

    results.push({ tool: 17, name: 'Photo Size Visualizer', status: 'PASS' });

    // ------------------------------------------------------------------
    // TOOL 18: Business Card Size Comparison
    // ------------------------------------------------------------------
    console.log('\nTesting Tool 18: Business Card Size Comparison...');
    await page.goto(`http://localhost:${PORT}/tools/business-card-size-comparison`);
    await page.waitForSelector('#card-comp-root');

    await page.screenshot({ path: path.join(artifactDir, 'tool18_card_normal.png') });

    await page.click('button[data-unit="cm"]');
    await page.waitForTimeout(100);
    const bleedValCm = await page.$eval('#in-bleed', el => el.value);
    const trimTextCm = await page.$eval('#res-trim', el => el.textContent.trim());
    const fullTextCm = await page.$eval('#res-full', el => el.textContent.trim());
    console.log(`Tool 18 cm mode: bleedInput=${bleedValCm}, trim="${trimTextCm}", fullDoc="${fullTextCm}"`);
    if (!fullTextCm.includes('9.10') && !fullTextCm.includes('9.1')) {
      throw new Error(`Tool 18 cm fullDoc calculation mismatch: got "${fullTextCm}"`);
    }

    await page.fill('#in-bleed', '0.5');
    await page.dispatchEvent('#in-bleed', 'input');
    await page.waitForTimeout(100);
    const fullTextCm2 = await page.$eval('#res-full', el => el.textContent.trim());
    console.log(`Tool 18 with 0.5 cm bleed: fullDoc="${fullTextCm2}" (expected ~9.50 x 6.50 cm)`);
    if (!fullTextCm2.includes('9.50') && !fullTextCm2.includes('9.5')) {
      throw new Error(`Tool 18 cm 0.5cm bleed mismatch: got "${fullTextCm2}"`);
    }

    const fsBtn18 = await page.$('#btn-fullscreen');
    await fsBtn18.click();
    await page.waitForTimeout(100);

    const iconSizes18 = await page.evaluate(() => {
      const svgs = Array.from(document.querySelectorAll('#business-card-workspace svg:not(#cards-svg):not(#prepress-svg)'));
      return svgs.map(s => {
        const rect = s.getBoundingClientRect();
        return { w: rect.width, h: rect.height };
      });
    });
    const maxIconW18 = Math.max(...iconSizes18.map(s => s.w));
    console.log(`Tool 18 Fullscreen max icon width: ${maxIconW18}px (must be <= 25px)`);
    if (maxIconW18 > 25) throw new Error(`Tool 18 Fullscreen icon blew up to ${maxIconW18}px`);

    await page.screenshot({ path: path.join(artifactDir, 'tool18_card_fullscreen.png') });
    await page.keyboard.press('Escape');
    await page.waitForTimeout(100);

    const rel18 = await page.$$eval('section[aria-label="Related SizeVera Tools"] a h3', els => els.map(e => e.textContent.trim()));
    console.log('Tool 18 Related tools:', rel18);
    if (rel18.includes('TV Size Comparison') || rel18.includes('Business Card Size Comparison')) {
      throw new Error('Tool 18 Related tools contains TV or self');
    }

    results.push({ tool: 18, name: 'Business Card Size Comparison', status: 'PASS' });

    // ------------------------------------------------------------------
    // TOOL 19: Envelope Size Guide
    // ------------------------------------------------------------------
    console.log('\nTesting Tool 19: Envelope Size Guide...');
    await page.goto(`http://localhost:${PORT}/tools/envelope-size-guide`);
    await page.waitForSelector('#envelope-guide-app');

    await page.screenshot({ path: path.join(artifactDir, 'tool19_envelope_normal.png') });

    // 1. Unfolded A4 -> C4
    await page.click('button[data-quick-fold="none"]');
    await page.waitForTimeout(150);
    let envName = await page.$eval('#res-env-name', el => el.textContent.trim());
    let foldedDim = await page.$eval('#res-folded-dim', el => el.textContent.trim());
    console.log(`Tool 19 Unfolded A4: env="${envName}", folded="${foldedDim}"`);
    if (!envName.includes('C4')) throw new Error(`Tool 19 Quick A4 Unfolded did not load C4: got "${envName}"`);

    const cardNoneClass = await page.$eval('#quick-card-none', el => el.className);
    if (!cardNoneClass.includes('border-blue-500')) throw new Error('Tool 19: quick-card-none not highlighted');

    // 2. Half-folded A4 -> C5
    await page.click('button[data-quick-fold="half"]');
    await page.waitForTimeout(150);
    envName = await page.$eval('#res-env-name', el => el.textContent.trim());
    console.log(`Tool 19 Half-folded A4: env="${envName}"`);
    if (!envName.includes('C5')) throw new Error(`Tool 19 Quick A4 Half-folded did not load C5: got "${envName}"`);

    const cardHalfClass = await page.$eval('#quick-card-half', el => el.className);
    if (!cardHalfClass.includes('border-blue-500')) throw new Error('Tool 19: quick-card-half not highlighted');

    // 3. Tri-folded A4 -> DL
    await page.click('button[data-quick-fold="tri"]');
    await page.waitForTimeout(150);
    envName = await page.$eval('#res-env-name', el => el.textContent.trim());
    console.log(`Tool 19 Tri-folded A4: env="${envName}"`);
    if (!envName.includes('DL')) throw new Error(`Tool 19 Quick A4 Tri-folded did not load DL: got "${envName}"`);

    // Candidate selection
    const candidateCards = await page.$$('#candidates-list [data-env-card-id]');
    if (candidateCards.length > 1) {
      const altCardId = await candidateCards[1].getAttribute('data-env-card-id');
      await candidateCards[1].click();
      await page.waitForTimeout(150);
      const newEnvName = await page.$eval('#res-env-name', el => el.textContent.trim());
      console.log(`Tool 19 After picking candidate "${altCardId}": active env="${newEnvName}"`);
    }

    // Units in cm mode
    await page.click('button[data-unit="cm"]');
    await page.waitForTimeout(100);
    const paperWVal = await page.$eval('#in-paper-w', el => el.value);
    const clrVal = await page.$eval('#in-clearance', el => el.value);
    const unitLbl = await page.$eval('.unit-lbl', el => el.textContent.trim());
    console.log(`Tool 19 cm mode: in-paper-w=${paperWVal}, in-clearance=${clrVal}, unit-lbl="${unitLbl}"`);
    if (paperWVal !== '21.00' && paperWVal !== '21') {
      throw new Error(`Tool 19 cm paper width should be 21.00 cm, got ${paperWVal}`);
    }
    if (unitLbl !== 'cm') {
      throw new Error(`Tool 19 unit label should be cm, got "${unitLbl}"`);
    }

    await page.click('#btn-find-fullscreen');
    await page.waitForTimeout(100);
    await page.screenshot({ path: path.join(artifactDir, 'tool19_envelope_fullscreen.png') });
    await page.keyboard.press('Escape');
    await page.waitForTimeout(100);

    const rel19 = await page.$$eval('section[aria-label="Related SizeVera Tools"] a h3', els => els.map(e => e.textContent.trim()));
    console.log('Tool 19 Related tools:', rel19);
    if (rel19.includes('TV Size Comparison') || rel19.includes('Envelope Size Guide')) {
      throw new Error('Tool 19 Related tools contains TV or self');
    }

    results.push({ tool: 19, name: 'Envelope Size Guide', status: 'PASS' });

    // ------------------------------------------------------------------
    // TOOL 20: Print Size & DPI Calculator
    // ------------------------------------------------------------------
    console.log('\nTesting Tool 20: Print Size & DPI Calculator...');
    await page.goto(`http://localhost:${PORT}/tools/print-size-dpi-calculator`);
    await page.waitForSelector('#print-dpi-app');

    await page.screenshot({ path: path.join(artifactDir, 'tool20_print_normal.png') });

    // Mode 1: Pixels to Print Size
    const primVal1 = await page.$eval('#res-primary-value', el => el.textContent.trim());
    console.log(`Tool 20 Mode 1 primary: "${primVal1}" (expected 25.40 × 16.93 cm)`);
    if (!primVal1.includes('25.40') && !primVal1.includes('25.4')) {
      throw new Error(`Tool 20 Mode 1 print size mismatch: got "${primVal1}"`);
    }

    // PPI preset 150
    await page.click('button[data-ppi="150"]');
    await page.waitForTimeout(100);
    const primVal150 = await page.$eval('#res-primary-value', el => el.textContent.trim());
    console.log(`Tool 20 Mode 1 at 150 PPI: "${primVal150}" (expected 50.80 × 33.87 cm)`);
    if (!primVal150.includes('50.80') && !primVal150.includes('50.8')) {
      throw new Error(`Tool 20 Mode 1 150 PPI mismatch: got "${primVal150}"`);
    }

    // Mode 2: Print Size to Pixels
    await page.click('#tab-print-to-px');
    await page.waitForTimeout(100);
    const primValM2 = await page.$eval('#res-primary-value', el => el.textContent.trim());
    console.log(`Tool 20 Mode 2 primary: "${primValM2}" (expected ~2480 × 3508 px for A4 at 300 PPI)`);
    if (!primValM2.includes('2480') && !primValM2.includes('2481')) {
      throw new Error(`Tool 20 Mode 2 pixels mismatch: got "${primValM2}"`);
    }

    // Mode 3: Check Print Resolution
    await page.click('#tab-check-res');
    await page.waitForTimeout(100);
    const primValM3 = await page.$eval('#res-primary-value', el => el.textContent.trim());
    console.log(`Tool 20 Mode 3 primary: "${primValM3}" (expected ~254 PPI)`);
    if (!primValM3.includes('254')) {
      throw new Error(`Tool 20 Mode 3 PPI mismatch: got "${primValM3}"`);
    }

    await page.click('#btn-calc-fullscreen');
    await page.waitForTimeout(100);
    await page.screenshot({ path: path.join(artifactDir, 'tool20_print_fullscreen.png') });
    await page.keyboard.press('Escape');
    await page.waitForTimeout(100);

    const rel20 = await page.$$eval('section[aria-label="Related SizeVera Tools"] a h3', els => els.map(e => e.textContent.trim()));
    console.log('Tool 20 Related tools:', rel20);
    if (rel20.includes('TV Size Comparison') || rel20.includes('Print Size & DPI Calculator')) {
      throw new Error('Tool 20 Related tools contains TV or self');
    }

    results.push({ tool: 20, name: 'Print Size & DPI Calculator', status: 'PASS' });

    console.log('\n=== ALL 5 TOOLS PASSED VERIFICATION ===');
    console.log(JSON.stringify(results, null, 2));

  } catch (err) {
    console.error('QA Failed:', err);
    process.exitCode = 1;
  } finally {
    await browser.close();
    server.close();
  }
});
