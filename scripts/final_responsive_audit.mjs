import fs from 'node:fs/promises';
import path from 'node:path';
import { chromium, devices } from 'playwright';

const root = process.cwd();
const outputDir = path.join(root, 'qa', 'final-responsive-audit');
const screenshotDir = path.join(outputDir, 'screenshots');
const baseUrl = process.env.AUDIT_BASE_URL || 'http://127.0.0.1:4330';
const viewportWidths = [320, 360, 375, 390, 393, 414, 430, 480, 600, 768, 820, 834, 1024, 1280, 1366, 1440, 1536, 1920, 2560];
const dataSource = await fs.readFile(path.join(root, 'src', 'data', 'tools.ts'), 'utf8');
const toolSource = dataSource.split('export const TOOLS:')[1].split('export interface BlogPostItem')[0];
const blogSource = dataSource.split('export const BLOG_POSTS:')[1];
const toolRoutes = [...toolSource.matchAll(/path:\s*'\/tools\/([^']+)'/g)].map(match => `/tools/${match[1]}`);
const blogRoutes = [...blogSource.matchAll(/slug:\s*'([^']+)'/g)].map(match => `/blog/${match[1]}`);
const staticRoutes = [
  '/',
  '/about',
  '/contact',
  '/calibration-standards',
  '/editorial-policy',
  '/blog',
  ...blogRoutes,
  '/cookie-policy',
  '/cookies',
  '/privacy-policy',
  '/privacy',
  '/security',
  '/terms-of-use',
  '/terms',
  '/this-route-does-not-exist'
];
const routes = [...staticRoutes, ...toolRoutes];
const touchTargetSelectors = 'button:visible, a:visible, [role="button"]:visible, input[type="checkbox"]:visible, input[type="radio"]:visible';
const widthTestRows = [];
const deviceTestRows = [];
const interactionRows = [];
const pageErrors = [];
const failedRequests = [];

await fs.mkdir(screenshotDir, { recursive: true });

function safeFileName(value) {
  return value === '/' ? 'home' : value.replace(/^\/|\/$/g, '').replaceAll('/', '--');
}

async function openRoute(page, route) {
  const response = await page.goto(`${baseUrl}${route}`, { waitUntil: 'domcontentloaded', timeout: 45000 });
  await page.waitForTimeout(100);
  return response?.status() ?? 0;
}

async function viewportMetrics(page) {
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      return await page.evaluate(() => {
    const rootElement = document.documentElement;
    const body = document.body;
    const visible = element => {
      const style = getComputedStyle(element);
      const rect = element.getBoundingClientRect();
      return style.display !== 'none' && style.visibility !== 'hidden' && Number(style.opacity) !== 0 && rect.width > 0 && rect.height > 0;
    };
    const clipping = [...document.querySelectorAll('h1,h2,h3,p,label,button,a,span')]
      .filter(visible)
      .map(element => {
        const rect = element.getBoundingClientRect();
        const clippedX = element.scrollWidth > element.clientWidth + 2;
        const clippedY = element.scrollHeight > element.clientHeight + 2;
        return clippedX || clippedY ? {
          tag: element.tagName.toLowerCase(),
          text: (element.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 80),
          width: Math.round(rect.width),
          height: Math.round(rect.height),
          scrollWidth: element.scrollWidth,
          scrollHeight: element.scrollHeight,
          overflow: getComputedStyle(element).overflow
        } : null;
      })
      .filter(Boolean)
      .slice(0, 10);
    return {
      viewportWidth: window.innerWidth,
      viewportHeight: window.innerHeight,
      documentWidth: rootElement.scrollWidth,
      bodyWidth: body.scrollWidth,
      horizontalOverflow: rootElement.scrollWidth > rootElement.clientWidth + 1 || body.scrollWidth > rootElement.clientWidth + 1,
      visibleButtons: [...document.querySelectorAll('button')].filter(visible).length,
      visibleInputs: [...document.querySelectorAll('input,select,textarea')].filter(visible).length,
      visibleSvg: [...document.querySelectorAll('svg')].filter(visible).length,
      clippedTextCandidates: clipping,
      unlabeledControls: [...document.querySelectorAll('input:not([type="hidden"]),select,textarea,button')].filter(element => {
        if (!visible(element)) return false;
        const label = element.labels?.length || element.getAttribute('aria-label') || element.getAttribute('aria-labelledby') || element.getAttribute('title');
        const buttonText = element.tagName === 'BUTTON' ? element.textContent?.trim() : '';
        const placeholder = element.tagName === 'INPUT' || element.tagName === 'TEXTAREA' ? element.getAttribute('placeholder') : '';
        return !label && !buttonText && !placeholder;
      }).map(element => ({ tag: element.tagName.toLowerCase(), type: element.getAttribute('type'), id: element.id, title: element.getAttribute('title') })).slice(0, 10)
    };
      });
    } catch (error) {
      if (attempt === 2) throw error;
      await page.waitForTimeout(100);
    }
  }
  throw new Error('Unable to read the page viewport metrics.');
}

async function recordPageErrors(page, scope) {
  page.on('pageerror', error => pageErrors.push({ route: scope(), message: error.message }));
  page.on('requestfailed', request => {
    const url = request.url();
    if (!/fonts\.googleapis\.com|fonts\.gstatic\.com/.test(url)) {
      failedRequests.push({ route: scope(), url, error: request.failure()?.errorText || 'unknown' });
    }
  });
}

async function runDesktopMatrix(browser) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  let currentRoute = '';
  await recordPageErrors(page, () => currentRoute);

  for (const route of routes) {
    currentRoute = route;
    const status = await openRoute(page, route);
    const widths = [];
    for (const width of viewportWidths) {
      await page.setViewportSize({ width, height: width <= 480 ? 844 : width <= 1024 ? 900 : 1000 });
      await page.waitForTimeout(25);
      const metrics = await viewportMetrics(page);
      widths.push({ width, ...metrics });
      if (widths.at(-1).horizontalOverflow) {
        widthTestRows.push({ route, width, status: 'FAIL', reason: 'document horizontal overflow', metrics });
      }
    }
    if (route.startsWith('/tools/')) {
      const input = page.locator('input[type="number"]:visible').first();
      const inputCount = await page.locator('input[type="number"]:visible').count();
      let inputTest = 'NOT APPLICABLE';
      if (inputCount) {
        const initial = await input.inputValue();
        const minimum = Number(await input.getAttribute('min'));
        const maximum = Number(await input.getAttribute('max'));
        const candidate = Number.isFinite(minimum) ? Math.max(minimum + 1, 123) : 123;
        if (Number.isFinite(maximum) && candidate > maximum) inputTest = 'NEEDS TOOL-SPECIFIC INPUT TEST';
        else {
          await input.fill(String(candidate));
          const entered = await input.inputValue();
          await input.fill(initial);
          await input.blur();
          inputTest = entered === String(candidate) ? 'PASS' : `FAIL: value ${entered}`;
        }
      }
      const svgCount = await page.locator('svg:visible').count();
      const buttonCount = await page.locator('button:visible').count();
      const selectCount = await page.locator('select:visible').count();
      interactionRows.push({ route, pageStatus: status, visibleButtons: buttonCount, visibleNumberInputs: inputCount, visibleSelects: selectCount, visibleSvg: svgCount, numericInputSmoke: inputTest });
    }

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.screenshot({ path: path.join(screenshotDir, `${safeFileName(route)}--desktop-1440.png`) });
    widthTestRows.push({
      route,
      testedWidths: widths.map(item => item.width),
      status: widths.some(item => item.horizontalOverflow) ? 'FAIL' : 'PASS',
      overflowWidths: widths.filter(item => item.horizontalOverflow).map(item => item.width),
      clippingCandidates: widths.filter(item => item.clippedTextCandidates.length).map(item => ({ width: item.width, candidates: item.clippedTextCandidates })),
      httpStatus: status
    });
  }
  await page.close();
}

async function runDeviceMatrix(browser, profileName, mode, screenshotWidth, screenshotHeight) {
  const profile = devices[profileName];
  if (!profile) throw new Error(`Missing Playwright profile: ${profileName}`);
  const context = await browser.newContext({ ...profile });
  const page = await context.newPage();
  let currentRoute = '';
  await recordPageErrors(page, () => `${profileName}:${currentRoute}`);

  for (const route of routes) {
    currentRoute = route;
    const status = await openRoute(page, route);
    if (!profileName.toLowerCase().includes('landscape')) {
      await page.setViewportSize({ width: screenshotWidth, height: screenshotHeight });
    }
    await page.waitForTimeout(50);
    const portrait = await viewportMetrics(page);
    if (mode === 'screenshot') {
      await page.screenshot({ path: path.join(screenshotDir, `${safeFileName(route)}--${profileName.replaceAll(' ', '-')}.png`) });
    }
    deviceTestRows.push({
      route,
      deviceProfile: profileName,
      isMobile: Boolean(profile.isMobile),
      hasTouch: Boolean(profile.hasTouch),
      deviceScaleFactor: profile.deviceScaleFactor,
      orientation: screenshotHeight >= screenshotWidth ? 'portrait' : 'landscape',
      screenshot: mode === 'screenshot' ? path.relative(root, path.join(screenshotDir, `${safeFileName(route)}--${profileName.replaceAll(' ', '-')}.png`)) : null,
      httpStatus: status,
      horizontalOverflow: portrait.horizontalOverflow,
      visibleButtons: portrait.visibleButtons,
      visibleInputs: portrait.visibleInputs,
      unlabeledControls: portrait.unlabeledControls
    });
  }
  await context.close();
}

async function runInteractions(browser) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  let currentRoute = '/';
  await recordPageErrors(page, () => currentRoute);
  await openRoute(page, '/');

  const search = page.locator('#tools-search-input');
  await search.fill('ruler');
  const searchResults = await page.locator('.tool-card:visible').count();
  interactionRows.push({ route: '/', action: 'homepage search for ruler', resultCount: searchResults, status: searchResults > 0 ? 'PASS' : 'FAIL' });
  await search.fill('');

  const categoryTabs = page.locator('.category-tab-btn');
  const categoryCount = await categoryTabs.count();
  for (let index = 0; index < categoryCount; index++) {
    const tab = categoryTabs.nth(index);
    await tab.click();
    const selected = await tab.getAttribute('aria-selected');
    const visibleCards = await page.locator('.tool-card:visible').count();
    interactionRows.push({ route: '/', action: `category tab ${index + 1}`, selected, visibleCards, status: selected === 'true' && visibleCards > 0 ? 'PASS' : 'FAIL' });
  }

  const themeToggle = page.locator('#theme-toggle');
  if (await themeToggle.count()) {
    const initialTheme = await page.locator('html').getAttribute('class');
    await themeToggle.click();
    const changedTheme = await page.locator('html').getAttribute('class');
    interactionRows.push({ route: '/', action: 'light/dark theme toggle', status: initialTheme !== changedTheme ? 'PASS' : 'FAIL' });
  } else interactionRows.push({ route: '/', action: 'light/dark theme toggle', status: 'NOT FOUND' });

  currentRoute = '/';
  await page.setViewportSize({ width: 390, height: 844 });
  const mobile = await browser.newPage({ ...devices['iPhone 13'] });
  await recordPageErrors(mobile, () => `iPhone 13:${currentRoute}`);
  await openRoute(mobile, '/');
  const menuToggle = mobile.locator('#mobile-menu-toggle');
  await menuToggle.tap();
  const drawerOpen = !(await mobile.locator('#mobile-navigation-drawer').evaluate(element => element.classList.contains('hidden')));
  const expandedOpen = await menuToggle.getAttribute('aria-expanded');
  await mobile.locator('.mobile-accordion-btn').nth(1).tap();
  const accordionExpanded = await mobile.locator('.mobile-accordion-btn').nth(1).getAttribute('aria-expanded');
  await menuToggle.tap();
  const drawerClosed = await mobile.locator('#mobile-navigation-drawer').evaluate(element => element.classList.contains('hidden'));
  interactionRows.push({ route: '/', action: 'mobile nav open / accordion / close', drawerOpen, expandedOpen, accordionExpanded, drawerClosed, status: drawerOpen && expandedOpen === 'true' && accordionExpanded === 'true' && drawerClosed ? 'PASS' : 'FAIL' });
  await mobile.close();

  await page.close();
}

async function testFullscreenAndFileUpload(browser) {
  const fullscreenRoutes = toolRoutes;
  for (const route of fullscreenRoutes) {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    let currentRoute = route;
    await recordPageErrors(page, () => currentRoute);
    await openRoute(page, route);
    const button = page.locator('button[id*="fullscreen" i],button[aria-label*="fullscreen" i],button[title*="fullscreen" i]').filter({ visible: true }).first();
    const found = await button.count();
    if (!found) {
      interactionRows.push({ route, action: 'fullscreen control', status: 'NOT AVAILABLE' });
      await page.close();
      continue;
    }
    const nativeSupport = await page.evaluate(() => Boolean(document.fullscreenEnabled));
    let entered = false, exited = false, error = '';
    try {
      await button.click({ timeout: 3000 });
      await page.waitForTimeout(100);
      entered = await page.evaluate(() => Boolean(document.fullscreenElement));
      if (entered) {
        await page.keyboard.press('Escape');
        await page.waitForTimeout(50);
        exited = await page.evaluate(() => !document.fullscreenElement);
      }
    } catch (caught) {
      error = caught instanceof Error ? caught.message : String(caught);
    }
    interactionRows.push({ route, action: 'fullscreen control', nativeSupport, entered, exited, fallbackOrError: error || null, status: entered && exited ? 'PASS' : nativeSupport ? 'FAIL' : 'LIMITED' });
    await page.close();
  }

  const actualPage = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
  let currentRoute = '/tools/actual-size-visualizer';
  await recordPageErrors(actualPage, () => currentRoute);
  await openRoute(actualPage, currentRoute);
  const fileInput = actualPage.locator('input[type="file"]').first();
  if (await fileInput.count()) {
    const tinyPng = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/lWQAAAAASUVORK5CYII=', 'base64');
    await fileInput.setInputFiles({ name: 'audit-pixel.png', mimeType: 'image/png', buffer: tinyPng });
    interactionRows.push({ route: currentRoute, action: 'local image file picker/upload acceptance', status: (await fileInput.evaluate(element => element.files?.length || 0)) === 1 ? 'PASS' : 'FAIL' });
  } else {
    interactionRows.push({ route: currentRoute, action: 'local image file picker/upload acceptance', status: 'NOT APPLICABLE' });
  }
  await actualPage.close();
}

const browser = await chromium.launch({ headless: true });
try {
  await runDesktopMatrix(browser);
  await runDeviceMatrix(browser, 'iPhone 13', 'screenshot', 390, 844);
  await runDeviceMatrix(browser, 'Pixel 7', 'verify', 412, 915);
  await runDeviceMatrix(browser, 'iPad (gen 7)', 'screenshot', 820, 1180);
  await runDeviceMatrix(browser, 'iPad (gen 7) landscape', 'verify', 1180, 820);
  await runDeviceMatrix(browser, 'iPhone 13 landscape', 'verify', 844, 390);
  await runInteractions(browser);
  await testFullscreenAndFileUpload(browser);
} finally {
  await browser.close();
}

const evidence = {
  generatedAt: new Date().toISOString(),
  baseUrl,
  browser: 'Playwright Chromium (headless)',
  physicalDeviceTested: false,
  browserEngineStatus: { chromium: 'tested', firefox: 'unavailable: launch failed (spawn UNKNOWN)', webkit: 'unavailable: Playwright WebKit executable not installed' },
  lighthouseAvailable: false,
  routeCount: routes.length,
  toolCount: toolRoutes.length,
  viewportWidths,
  routes,
  widthTestRows,
  deviceTestRows,
  interactionRows,
  pageErrors,
  failedRequests
};
await fs.writeFile(path.join(outputDir, 'evidence.json'), JSON.stringify(evidence, null, 2));
console.log(JSON.stringify({
  outputDir: path.relative(root, outputDir),
  routeCount: routes.length,
  toolCount: toolRoutes.length,
  viewportWidthCount: viewportWidths.length,
  desktopWidthFailures: widthTestRows.filter(row => row.status === 'FAIL'),
  deviceOverflowFailures: deviceTestRows.filter(row => row.horizontalOverflow),
  interactionFailures: interactionRows.filter(row => row.status === 'FAIL'),
  pageErrors,
  screenshots: (await fs.readdir(screenshotDir)).length
}, null, 2));
