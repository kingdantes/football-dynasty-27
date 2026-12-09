// Build public/world-data.js as in the candidate workflow, then run:
// CHROME_BIN=/path/to/chrome node tests/mobile-performance.cjs
const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const { existsSync, promises: fs } = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright-core');

const publicRoot = path.resolve(__dirname, '../public');
const origin = 'http://football-dynasty.test';
const viewport = { width: 390, height: 844 };
const contextOptions = { viewport, deviceScaleFactor: 2, isMobile: true, hasTouch: true };
const types = { '.css': 'text/css', '.html': 'text/html', '.js': 'text/javascript', '.webp': 'image/webp', '.svg': 'image/svg+xml' };
const seed = 2703;

function setting(name, fallback, upper) {
  const value = Number(process.env[name] ?? fallback);
  assert(Number.isInteger(value) && value >= 1 && value <= upper, `${name} must be an integer from 1 to ${upper}`);
  return value;
}

function summarize(values) {
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  const median = sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
  const p95 = sorted[Math.ceil(sorted.length * 0.95) - 1];
  const round = value => Math.round(value * 10) / 10;
  return { samples: values.map(round), median: round(median), p95: round(p95) };
}

async function measureTap(page, locator) {
  await page.evaluate(() => {
    window.fdPerfTapMs = null;
    document.addEventListener('click', () => {
      const start = performance.now();
      requestAnimationFrame(() => requestAnimationFrame(() => {
        window.fdPerfTapMs = performance.now() - start;
      }));
    }, { capture: true, once: true });
  });
  await locator.tap();
  await page.waitForFunction(() => Number.isFinite(window.fdPerfTapMs));
  return page.evaluate(() => window.fdPerfTapMs);
}

async function trial(browser, html, cpuRate) {
  const context = await browser.newContext(contextOptions);
  try {
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('dialog', dialog => dialog.type() === 'confirm' ? dialog.accept() : dialog.dismiss());
    await page.route('**/*', async route => {
      const url = new URL(route.request().url());
      if (url.origin !== origin) return route.abort();
      if (url.pathname === '/') return route.fulfill({ contentType: types['.html'], body: html });
      const file = path.resolve(publicRoot, `.${decodeURIComponent(url.pathname)}`);
      const type = types[path.extname(file)];
      if (!file.startsWith(`${publicRoot}${path.sep}`) || !type || !existsSync(file)) {
        return route.fulfill({ status: 404 });
      }
      return route.fulfill({ contentType: type, path: file });
    });
    await page.addInitScript(initialSeed => {
      let random = initialSeed;
      Math.random = () => {
        random = (Math.imul(random, 1664525) + 1013904223) >>> 0;
        return random / 4294967296;
      };
    }, seed);

    const cdp = await context.newCDPSession(page);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: cpuRate });
    await page.goto(`${origin}/`, { waitUntil: 'load' });
    const metrics = {};
    metrics.coldDocumentReady = await page.evaluate(() => performance.getEntriesByType('navigation')[0].domContentLoadedEventEnd);
    assert(metrics.coldDocumentReady > 0);
    assert(await page.evaluate(() => matchMedia('(pointer: coarse)').matches && innerWidth === 390));

    metrics.showNewCareerForm = await page.evaluate(() => {
      const start = performance.now();
      $('cloudgate').classList.add('hidden');
      $('app').classList.remove('hidden');
      gameCloud.load(null);
      return new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve(performance.now() - start))));
    });
    await page.locator('#managerName').fill('Mobil performans');
    metrics.createCareer = await measureTap(page, page.getByRole('button', { name: 'Kariyere başla', exact: true }));
    const world = await page.evaluate(() => ({ clubs: S.clubs.length, players: S.players.length, leagues: leagueDefs.length }));
    assert(world.leagues >= 5 && world.players >= 2000, 'Expected the generated full-world catalog');

    metrics.openMarket = await measureTap(page, page.locator('.fd-workspace-tile[data-destination="market"]'));
    const pageSize = Number(await page.locator('#fdMarketForm [name="pageSize"]').inputValue());
    assert.equal(await page.locator('.fd-market-footballer').count(), pageSize);
    metrics.filterYoungPlayers = await measureTap(page, page.getByRole('button', { name: '21 yaş ve altı', exact: true }));
    const youngCards = await page.locator('.fd-market-footballer .fd-market-identity small').allTextContents();
    assert(youngCards.length > 0 && youngCards.every(card => {
      const age = card.match(/ · (\d+) yaş · /)?.[1];
      return age !== undefined && Number(age) <= 21;
    }));

    await page.evaluate(() => go('home'));
    metrics.openSquad = await measureTap(page, page.locator('.fd-workspace-tile[data-destination="squad"]'));
    metrics.refreshBestXI = await measureTap(page, page.getByRole('button', { name: 'Otomatik yenile', exact: true }));
    assert.equal(await page.locator('.fd-slot').count(), 11);
    assert(await page.evaluate(() => S.lineup.every(Boolean) && new Set(S.lineup).size === 11));

    const nextFixture = await page.evaluate(() => {
      for (let week = 0; week < 8 && !fdLeagueFixtureNow(me()); week += 1) advance(1);
      go('matches');
      return Boolean(fdLeagueFixtureNow(me()));
    });
    assert(nextFixture, 'Expected an eligible live league fixture within eight weeks');
    metrics.startLiveMatch = await measureTap(page, page.getByRole('button', { name: 'Canlı maçı başlat', exact: true }));
    await page.locator('.fd-live-pitch').waitFor();
    metrics.advanceLiveFiveMinutes = await measureTap(page, page.getByRole('button', { name: '5 dakika', exact: true }));
    assert.equal(await page.evaluate(() => fdLive.minute), 5);
    assert.deepEqual(errors, []);
    return { world, metrics };
  } finally {
    await context.close();
  }
}

async function main() {
  const runs = setting('FD_PERF_RUNS', 5, 30);
  const cpuRate = setting('FD_PERF_CPU_RATE', 4, 16);
  const worldDataPath = path.join(publicRoot, 'world-data.js');
  assert(existsSync(worldDataPath), 'Generate public/world-data.js using scripts/build_world.py and the pinned source snapshot');
  const [index, worldData] = await Promise.all([
    fs.readFile(path.join(publicRoot, 'index.html'), 'utf8'),
    fs.readFile(worldDataPath),
  ]);
  // Load the application and its assets without live Firebase or remote image calls.
  const html = index.replace(/<script type="module">[\s\S]*?<\/script>/, '');
  assert.notEqual(html, index, 'Expected the Firebase bootstrap module');
  const defaultChrome = existsSync('/usr/bin/google-chrome') ? '/usr/bin/google-chrome' : '/usr/bin/chromium';
  const browser = await chromium.launch({ executablePath: process.env.CHROME_BIN || defaultChrome, headless: true, args: ['--no-sandbox'] });
  try {
    const samples = [];
    for (let i = 0; i < runs; i += 1) samples.push(await trial(browser, html, cpuRate));
    assert(samples.every(sample => JSON.stringify(sample.world) === JSON.stringify(samples[0].world)));
    const metrics = Object.fromEntries(Object.keys(samples[0].metrics).map(key => [key, summarize(samples.map(sample => sample.metrics[key]))]));
    console.log(JSON.stringify({
      profile: { ...contextOptions, cpuThrottle: cpuRate, browser: browser.version(), os: process.platform, arch: process.arch },
      method: 'Headless Chromium emulation. Fresh context per trial, assets served locally, Firebase omitted. Tap metrics measure click capture through two animation frames. Timings are observational and do not represent physical devices.',
      runs,
      seed,
      world: samples[0].world,
      worldCatalog: { bytes: worldData.length, sha256: createHash('sha256').update(worldData).digest('hex') },
      milliseconds: metrics,
    }, null, 2));
  } finally {
    await browser.close();
  }
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
