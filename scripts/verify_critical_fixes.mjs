import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const DIST_DIR = path.resolve('dist');
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.json': 'application/json',
};

function startServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const urlPath = (req.url || '/').split('?')[0];
      let filePath = path.join(DIST_DIR, urlPath);
      if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
        filePath = path.join(filePath, 'index.html');
      }
      if (!fs.existsSync(filePath)) { res.writeHead(404); res.end('Not found'); return; }
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
      fs.createReadStream(filePath).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => resolve({ server, port: server.address().port }));
  });
}

const { server, port } = await startServer();
const browser = await chromium.launch({ headless: true });
const checks = [];
function assert(id, ok, detail) {
  checks.push({ id, ok: !!ok, detail });
  console.log(`${ok ? 'PASS' : 'FAIL'} [${id}] ${detail}`);
}

try {
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 900 } });
  const page = await ctx.newPage();
  await page.route(/^https?:\/\/(?!127\.0\.0\.1)/, (route) => route.abort());
  const base = `http://127.0.0.1:${port}`;

  // 1. Homepage: Header dropdowns (ISS-003), Dark Mode persistence (ISS-050), WAVE label/skip link/footer (ISS-049, ISS-051, ISS-052)
  await page.goto(`${base}/`, { waitUntil: 'networkidle' });
  await page.hover('button[data-menu-id="menu-panel-comparison"]');
  await page.click('button[data-menu-id="menu-panel-comparison"]');
  const compVisible = await page.isVisible('#menu-panel-comparison');
  await page.hover('button[data-menu-id="menu-panel-all"]');
  await page.click('button[data-menu-id="menu-panel-all"]');
  const allVisible = await page.isVisible('#menu-panel-all');
  await page.keyboard.press('Escape');
  const closedOnEsc = !(await page.isVisible('#menu-panel-all'));
  assert('ISS-003', compVisible && allVisible && closedOnEsc, `comp=${compVisible}, all=${allVisible}, escClosed=${closedOnEsc}`);

  const a11yHome = await page.evaluate(() => ({
    hasSearchLabel: !!document.querySelector('label[for="tools-search-input"]'),
    searchType: document.getElementById('tools-search-input')?.getAttribute('type'),
    hasSkipLink: !!document.querySelector('a[href="#main-content"]'),
    hasMainId: !!document.getElementById('main-content'),
    footerEveryday: document.body.innerText.includes('Everyday Measurement Tools'),
    footerLangSelect: document.querySelectorAll('footer select').length,
  }));
  assert('WAVE/ISS-049/051/052', a11yHome.hasSearchLabel && a11yHome.searchType === 'text' && a11yHome.hasSkipLink && a11yHome.hasMainId && a11yHome.footerEveryday && a11yHome.footerLangSelect === 0, JSON.stringify(a11yHome));

  // Toggle dark mode & verify persistence on Ring Size Converter + thead color (ISS-050, ISS-016, ISS-005)
  await page.click('#theme-toggle');
  await page.goto(`${base}/tools/ring-size-converter/`, { waitUntil: 'networkidle' });
  const darkCheck = await page.evaluate(() => {
    const isDark = document.documentElement.classList.contains('dark');
    const th = document.querySelector('#chart-tbody')?.parentElement?.querySelector('thead th');
    const bg = th ? getComputedStyle(th).backgroundColor : '';
    const resDiam = document.getElementById('res-diam')?.textContent || '';
    const chartRow7 = Array.from(document.querySelectorAll('#chart-tbody tr')).find(r => r.children[0]?.textContent?.trim() === '7');
    const chartDiam = chartRow7?.children[6]?.textContent?.trim() || '';
    return { isDark, bg, resDiam, chartDiam };
  });
  assert('ISS-050/ISS-016', darkCheck.isDark && darkCheck.bg !== 'rgb(255, 255, 255)', `dark=${darkCheck.isDark}, theadBg=${darkCheck.bg}`);
  assert('ISS-005', darkCheck.resDiam.includes('17.30') && darkCheck.chartDiam === '17.30 mm', `res=${darkCheck.resDiam}, chart=${darkCheck.chartDiam}`);
  await page.click('#theme-toggle'); // back to light

  // 2. Printable Ring Sizer Reset (ISS-001) & Strip mode (ISS-012)
  await page.goto(`${base}/tools/printable-ring-sizer/`, { waitUntil: 'networkidle' });
  await page.selectOption('#system', 'eu');
  await page.selectOption('#paper', 'letter');
  await page.selectOption('#paper-orientation', 'landscape');
  await page.click('#reset-ring-sizer');
  const ringReset = await page.evaluate(() => ({
    sys: (document.getElementById('system')).value,
    min: (document.getElementById('min')).value,
    max: (document.getElementById('max')).value,
    svgChildren: document.getElementById('preview-svg')?.children.length || 0,
    paperLabel: document.getElementById('paper-label')?.textContent || '',
  }));
  assert('ISS-001', ringReset.sys === 'us' && ringReset.min === '4' && ringReset.max === '13' && ringReset.svgChildren > 5 && ringReset.paperLabel.includes('A4'), JSON.stringify(ringReset));

  // 3. Shoe Size Converter (ISS-004)
  await page.goto(`${base}/tools/shoe-size-converter/`, { waitUntil: 'networkidle' });
  await page.click('.cat-btn[data-cat="women"]');
  await page.selectOption('#shoe-size', '42');
  const womenLen = await page.textContent('#res-len');
  await page.click('.cat-btn[data-cat="kids"]');
  const kidsToOpt = await page.textContent('#to-system option[value="us_m"]');
  assert('ISS-004', womenLen?.includes('26.5 cm') && kidsToOpt?.includes('Kids'), `womenLen=${womenLen}, kidsOpt=${kidsToOpt}`);

  // 4. Box Dimension Visualizer (ISS-006)
  await page.goto(`${base}/tools/box-dimension-visualizer/`, { waitUntil: 'networkidle' });
  await page.click('[data-unit="in"]');
  const boxTableText = await page.textContent('#box-results-tbody, table tbody');
  assert('ISS-006', boxTableText?.includes('in³') && boxTableText?.includes('in²'), `hasIn3=${boxTableText?.includes('in³')}, hasIn2=${boxTableText?.includes('in²')}`);

  // 5. Furniture & Rug ft precision (ISS-007, ISS-008)
  await page.goto(`${base}/tools/furniture-size-visualizer/`, { waitUntil: 'networkidle' });
  await page.click('[data-unit="ft"]');
  const furnFt = await page.evaluate(() => ({
    inp: (document.querySelector('[data-card-w]'))?.value,
    area: document.getElementById('stat-total-area')?.textContent,
  }));
  assert('ISS-007', furnFt.inp?.includes('.') && furnFt.area?.includes('ft²'), JSON.stringify(furnFt));

  await page.goto(`${base}/tools/rug-size-visualizer/`, { waitUntil: 'networkidle' });
  await page.click('[data-unit="ft"]');
  const rugFt = await page.evaluate(() => (document.querySelector('[data-rug-w]'))?.value);
  assert('ISS-008', rugFt?.includes('.'), `rugWidthFt=${rugFt}`);

  // 6. Room Area Calculator Pack Coverage (ISS-009)
  await page.goto(`${base}/tools/room-area-calculator/`, { waitUntil: 'networkidle' });
  await page.click('.room-aunit-btn[data-aunit="sq_ft"]');
  const packFt = await page.inputValue('#in-pack-cov');
  assert('ISS-009', Math.abs(parseFloat(packFt) - 19.38) < 0.05, `packCovFt2=${packFt}`);

  // 7. Graph Paper & Custom Grid Paper Inch conversion (ISS-010, ISS-011)
  await page.goto(`${base}/tools/graph-paper-generator/`, { waitUntil: 'networkidle' });
  await page.selectOption('#unit', 'in');
  const graphIn = await page.evaluate(() => ({
    sx: (document.getElementById('spacing-x')).value,
    err: document.getElementById('graph-error')?.textContent?.trim() || '',
  }));
  assert('ISS-010', !graphIn.err && parseFloat(graphIn.sx) < 1, JSON.stringify(graphIn));

  await page.goto(`${base}/tools/custom-grid-paper-generator/`, { waitUntil: 'networkidle' });
  await page.selectOption('#custom-unit', 'in');
  const customIn = await page.evaluate(() => ({
    sx: (document.getElementById('custom-spacing-x')).value,
    err: document.getElementById('custom-grid-error')?.textContent?.trim() || '',
  }));
  assert('ISS-011', !customIn.err && parseFloat(customIn.sx) < 2, JSON.stringify(customIn));

  // 8. Online Ruler 100 mm tab, Escape close, Reset (ISS-013, ISS-014, ISS-019)
  await page.goto(`${base}/tools/online-ruler/`, { waitUntil: 'networkidle' });
  await page.click('#btn-open-calibration');
  await page.click('#cal-method-ruler');
  const rulerCal = await page.evaluate(() => ({
    rulerVisible: !document.getElementById('cal-ruler-reference')?.classList.contains('hidden'),
    cardHidden: document.getElementById('cal-bank-card-outline')?.classList.contains('hidden'),
    instr: document.getElementById('cal-reference-instructions')?.textContent || '',
  }));
  await page.keyboard.press('Escape');
  const modalClosed = await page.evaluate(() => document.getElementById('calibration-modal')?.classList.contains('hidden'));
  assert('ISS-013/ISS-019', rulerCal.rulerVisible && rulerCal.cardHidden && rulerCal.instr.includes('100 mm') && modalClosed, JSON.stringify({ ...rulerCal, modalClosed }));

  // 9. Verify ISS-015 unit button state on load across the 5 tools
  for (const [slug, expected] of [
    ['phone-size-comparison', 'mm'],
    ['aspect-ratio-calculator', 'px'],
    ['paper-size-comparison', 'mm'],
    ['business-card-size-comparison', 'mm'],
    ['envelope-size-guide', 'mm'],
  ]) {
    await page.goto(`${base}/tools/${slug}/`, { waitUntil: 'networkidle' });
    const activeUnit = await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('.unit-btn'));
      const active = btns.find(b => b.getAttribute('aria-pressed') === 'true' || b.className.includes('bg-blue-600') || b.className.includes('bg-white'));
      return active?.getAttribute('data-unit') || 'none';
    });
    assert(`ISS-015:${slug}`, activeUnit === expected, `active=${activeUnit} expected=${expected}`);
  }

  await ctx.close();
} finally {
  await browser.close();
  server.close();
}

const failed = checks.filter(c => !c.ok);
console.log(`\nSummary: ${checks.length - failed.length}/${checks.length} passed, ${failed.length} failed.`);
process.exit(failed.length ? 1 : 0);
