import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright-core';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const output = process.env.E2E_OUTPUT || '/tmp/portfolio-e2e';
const port = process.env.E2E_PORT || '3112';
const base = 'http://127.0.0.1:' + port;
const server = spawn(process.execPath, ['.output/server/index.mjs'], {
  env: {
    ...process.env,
    HOST: '127.0.0.1',
    PORT: port,
    NUXT_CONTENT_SOURCE: process.env.E2E_CONTENT_SOURCE || 'snapshot',
    NUXT_SANITY_DATASET: 'staging',
    NUXT_SANITY_PROJECT_ID: 'q33ckdsi',
    NUXT_ALLOW_INDEXING: 'false'
  },
  stdio: 'inherit'
});
try {
  for (let i = 0; i < 40; i++) {
    try {
      if ((await fetch(base + '/robots.txt')).ok) break;
    } catch {
      /* server starting */
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  const api = await fetch(base + '/api/projects');
  const catalog = await api.json();
  assert.equal(catalog.projects.length, 4);
  assert.equal(api.headers.get('x-robots-tag'), 'noindex, nofollow');
  console.log('API source:', catalog.source);
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || undefined,
    headless: true,
    args: [
      '--no-sandbox',
      '--disable-dev-shm-usage',
      '--enable-unsafe-swiftshader'
    ]
  });
  try {
    await mkdir(output, { recursive: true });
    const paths = ['Nike', 'CoinPulse', 'Weather App', 'Cooks Delight'];
    for (const name of paths) {
      const response = await fetch(
        base + '/Projects/' + encodeURIComponent(name)
      );
      const html = await response.text();
      assert.equal(response.status, 200);
      assert.ok(html.includes('project-detail__title') && html.includes(name));
      assert.ok(
        html.includes(
          'https://rodrigors.dev/Projects/' + encodeURIComponent(name)
        )
      );
    }
    const sitemap = await (await fetch(base + '/sitemap.xml')).text();
    assert.ok(sitemap.includes('/Projects/Weather%20App'));
    const homeHtml = await (await fetch(base)).text();
    assert.ok(paths.every((name) => homeHtml.includes(name)));
    for (const viewport of [
      { width: 1440, height: 900 },
      { width: 390, height: 844 }
    ]) {
      const page = await browser.newPage({ viewport });
      const errors: string[] = [];
      page.on('pageerror', (e) => errors.push(e.message));
      await page.goto(base + '/Projects/Weather%20App', {
        waitUntil: 'domcontentloaded'
      });
      await page.locator('h1').filter({ hasText: 'Weather App' }).waitFor();
      await page.waitForFunction(() =>
        Array.from(document.images).every(
          (i) => i.complete && i.naturalWidth > 0
        )
      );
      await page.waitForTimeout(3200);
      await page.screenshot({
        path: output + '/detail-' + viewport.width + '.png',
        fullPage: true,
        animations: 'disabled'
      });
      await page.reload({ waitUntil: 'domcontentloaded' });
      await page.locator('h1').filter({ hasText: 'Weather App' }).waitFor();
      await page.goto(base, { waitUntil: 'domcontentloaded' });
      const card = page
        .getByRole('link')
        .filter({ hasText: 'CoinPulse' })
        .first();
      await card.scrollIntoViewIfNeeded();
      await page.waitForTimeout(1200);
      await page.screenshot({
        path: output + '/home-' + viewport.width + '.png',
        fullPage: true,
        animations: 'disabled'
      });
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth + 1
        ),
        'horizontal overflow'
      );
      await card.click({ force: true });
      await page.waitForURL('**/Projects/CoinPulse');
      await page.locator('h1').filter({ hasText: 'CoinPulse' }).waitFor();
      await page.addScriptTag({ path: require.resolve('axe-core/axe.min.js') });
      const audit = await page.evaluate(async () => {
        // @ts-expect-error axe injected by test
        const result = await window.axe.run();
        return result.violations.map(
          (v: { id: string; impact: string; nodes: unknown[] }) => ({
            id: v.id,
            impact: v.impact,
            affected: v.nodes.length
          })
        );
      });
      const timings = await page.evaluate(() => {
        const n = performance.getEntriesByType(
          'navigation'
        )[0] as PerformanceNavigationTiming;
        return {
          ttfb: Math.round(n.responseStart),
          dom: Math.round(n.domContentLoadedEventEnd),
          load: Math.round(n.loadEventEnd)
        };
      });
      console.log(
        'Viewport',
        viewport.width,
        'hydration/runtime errors',
        errors,
        'axe detail',
        audit,
        'navigation timing(ms)',
        timings
      );
      assert.deepEqual(errors, []);
      await page.close();
    }
    const unknown = await fetch(base + '/Projects/unknown');
    assert.equal(unknown.status, catalog.authoritative ? 404 : 503);
    console.log(
      'PASS: SSR, direct routes, refresh, navigation, local images, 2 viewports, sitemap/noindex, missing route/recovery'
    );
  } finally {
    await browser.close();
  }
} finally {
  server.kill();
}
