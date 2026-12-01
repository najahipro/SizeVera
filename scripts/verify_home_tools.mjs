import http from 'http';
import fs from 'fs';
import path from 'path';
import { chromium } from 'playwright';

const distDir = path.resolve('dist');
const artifactDir = 'C:/Users/amina/.gemini/antigravity/brain/09ade85c-3828-4b79-90ee-ba3105a05991';

const mimeTypes = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2'
};

const server = http.createServer((req, res) => {
  let reqPath = decodeURI(req.url.split('?')[0]);
  let filePath = path.join(distDir, reqPath);
  if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
    filePath = path.join(filePath, 'index.html');
  } else if (!fs.existsSync(filePath) && fs.existsSync(filePath + '.html')) {
    filePath += '.html';
  } else if (!fs.existsSync(filePath) && fs.existsSync(path.join(filePath, 'index.html'))) {
    filePath = path.join(filePath, 'index.html');
  }

  if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { 'Content-Type': mimeTypes[ext] || 'application/octet-stream' });
    fs.createReadStream(filePath).pipe(res);
  } else {
    res.writeHead(404);
    res.end('Not Found');
  }
});

server.listen(4328, '127.0.0.1', async () => {
  console.log('Static server listening on http://127.0.0.1:4328');
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await context.newPage();

  const results = {};

  try {
    // 1. Tool 21 — Box Dimension Visualizer
    console.log('Testing Tool 21...');
    await page.goto('http://127.0.0.1:4328/tools/box-dimension-visualizer', { waitUntil: 'networkidle' });
    const boxControlsVisible = await page.isVisible('#box-controls-compare');
    const boxCanvasVisible = await page.isVisible('#box-svg');
    await page.screenshot({ path: path.join(artifactDir, 'tool21_box_normal.png') });

    // Fullscreen test
    await page.click('#box-btn-fullscreen');
    await page.waitForTimeout(500);
    const boxFsText = await page.innerText('#box-btn-fullscreen .fs-btn-text');
    await page.screenshot({ path: path.join(artifactDir, 'tool21_box_fullscreen.png') });

    results.tool21 = {
      controlsVisible: boxControlsVisible,
      canvasVisible: boxCanvasVisible,
      fullscreenButtonText: boxFsText
    };

    // 2. Tool 22 — Furniture Size Visualizer
    console.log('Testing Tool 22...');
    await page.goto('http://127.0.0.1:4328/tools/furniture-size-visualizer', { waitUntil: 'networkidle' });
    const furItemsCount = await page.locator('#furniture-list [data-item-card]').count();
    const furCanvasVisible = await page.isVisible('#floor-svg');
    await page.screenshot({ path: path.join(artifactDir, 'tool22_furniture_normal.png') });

    // Test room resize to 400x300 and out of bounds alert
    await page.fill('#in-room-l', '300');
    await page.waitForTimeout(300);
    const oobVisible = await page.isVisible('#out-of-bounds-alert');
    const oobText = oobVisible ? await page.innerText('#out-of-bounds-text') : '';

    // Test Move In / Reposition All
    if (oobVisible) {
      await page.click('#btn-reposition-all');
      await page.waitForTimeout(300);
    }
    const oobAfterReposition = await page.isVisible('#out-of-bounds-alert');

    // Fullscreen test
    await page.click('#fur-btn-fullscreen');
    await page.waitForTimeout(500);
    const furFsText = await page.innerText('#fur-btn-fullscreen .fs-btn-text');
    await page.screenshot({ path: path.join(artifactDir, 'tool22_furniture_fullscreen.png') });

    results.tool22 = {
      initialItemsCount: furItemsCount,
      canvasVisible: furCanvasVisible,
      outOfBoundsDetectedOnResize: oobVisible,
      outOfBoundsText: oobText,
      outOfBoundsResolvedAfterReposition: !oobAfterReposition,
      fullscreenButtonText: furFsText
    };

    // 3. Tool 23 — Rug Size Visualizer
    console.log('Testing Tool 23...');
    await page.goto('http://127.0.0.1:4328/tools/rug-size-visualizer', { waitUntil: 'networkidle' });
    const rugRowsCount = await page.locator('#rug-tbody tr').count();
    const rugCanvasVisible = await page.isVisible('#rug-svg');
    await page.screenshot({ path: path.join(artifactDir, 'tool23_rug_normal.png') });

    // Fullscreen test
    await page.click('#rug-btn-fullscreen');
    await page.waitForTimeout(500);
    const rugFsText = await page.innerText('#rug-btn-fullscreen .fs-btn-text');
    await page.screenshot({ path: path.join(artifactDir, 'tool23_rug_fullscreen.png') });

    results.tool23 = {
      tableRowsCount: rugRowsCount,
      canvasVisible: rugCanvasVisible,
      fullscreenButtonText: rugFsText
    };

    // 4. Tool 24 — Room Area Calculator
    console.log('Testing Tool 24...');
    await page.goto('http://127.0.0.1:4328/tools/room-area-calculator', { waitUntil: 'networkidle' });
    const netAreaText = await page.innerText('#res-net-area');
    const packsText = await page.innerText('#stat-packs-needed');
    await page.screenshot({ path: path.join(artifactDir, 'tool24_room_normal.png') });

    // Switch to L-shaped
    await page.click('#tab-lshape');
    await page.waitForTimeout(300);
    const lShapeActive = await page.isVisible('#controls-lshape:not(.hidden)');

    // Fullscreen test
    await page.click('#room-btn-fullscreen');
    await page.waitForTimeout(500);
    const roomFsText = await page.innerText('#room-btn-fullscreen .fs-btn-text');
    await page.screenshot({ path: path.join(artifactDir, 'tool24_room_fullscreen.png') });

    results.tool24 = {
      initialNetArea: netAreaText,
      initialPacks: packsText,
      lShapeTabFunctional: lShapeActive,
      fullscreenButtonText: roomFsText
    };

    // 5. Tool 25 — Tile Layout Calculator
    console.log('Testing Tool 25...');
    await page.goto('http://127.0.0.1:4328/tools/tile-layout-calculator', { waitUntil: 'networkidle' });
    const areaEstimateTiles = await page.innerText('#res-area-tiles');
    const consEstimateTiles = await page.innerText('#res-cons-tiles');
    await page.screenshot({ path: path.join(artifactDir, 'tool25_tile_normal.png') });

    // Fullscreen test
    await page.click('#tile-btn-fullscreen');
    await page.waitForTimeout(500);
    const tileFsText = await page.innerText('#tile-btn-fullscreen .fs-btn-text');
    await page.screenshot({ path: path.join(artifactDir, 'tool25_tile_fullscreen.png') });

    results.tool25 = {
      areaEstimateTiles,
      conservativeEstimateTiles: consEstimateTiles,
      fullscreenButtonText: tileFsText
    };

    console.log('TEST_RESULTS_JSON:' + JSON.stringify(results, null, 2));
  } catch (err) {
    console.error('Test error:', err);
  } finally {
    await browser.close();
    server.close();
  }
});
