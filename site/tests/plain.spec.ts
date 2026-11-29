import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

// Every page type, with the stop it should mark as current (null for none).
const PAGES: Array<[path: string, current: string | null]> = [
  ['/', 'Home'],
  ['/projects/', 'Projects'],
  ['/projects/maplestory-scraper/', 'Projects'],
  ['/about/', 'About'],
  ['/404.html', null],
];
const STOP_COUNT = 3;
const FONT_BUDGET = 120 * 1024;

for (const [path, current] of PAGES) {
  test.describe(`page ${path}`, () => {
    test('has a title, a description, one heading and the nav', async ({ page }) => {
      await page.goto(path);
      await expect(page).toHaveTitle(/\S/);
      await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /.{20,}/);
      await expect(page.locator('link[rel="canonical"]')).toHaveCount(1);
      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page.locator('nav.line a')).toHaveCount(STOP_COUNT);
      const marked = page.locator('nav.line a[aria-current="page"]');
      if (current) await expect(marked).toHaveText(current);
      else await expect(marked).toHaveCount(0);
    });

    test('keeps the résumé one tap away', async ({ page }) => {
      await page.goto(path);
      await expect(page.locator('a[href$="/resume.pdf"]').first()).toBeVisible();
    });

    test('does not scroll sideways on a 320px screen', async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 568 });
      await page.goto(path);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow).toBeLessThanOrEqual(0);
    });

    test('has tap targets of at least 44 by 44 pixels', async ({ page }) => {
      await page.goto(path);
      // Links inside a sentence are exempt. Everything else you can press is checked.
      for (const target of await page.locator('nav.line a, .btn, .site-footer a, .projects a').all()) {
        const box = await target.boundingBox();
        expect(box, await target.innerText()).not.toBeNull();
        expect(Math.round(box!.width), await target.innerText()).toBeGreaterThanOrEqual(44);
        expect(Math.round(box!.height), await target.innerText()).toBeGreaterThanOrEqual(44);
      }
    });

    test('passes the automated accessibility check', async ({ page }) => {
      await page.goto(path);
      const results = await new AxeBuilder({ page }).analyze();
      expect(results.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
    });
  });
}

test('the first load stays inside the budgets', async ({ page }) => {
  const bodies: Array<Promise<[type: string, bytes: number]>> = [];
  page.on('response', (response) => {
    const type = response.request().resourceType();
    if (type === 'font' || type === 'script') bodies.push(response.body().then((body) => [type, body.length]));
  });
  await page.goto('/', { waitUntil: 'networkidle' });
  const loaded = await Promise.all(bodies);
  const total = (kind: string) => loaded.filter(([type]) => type === kind).reduce((sum, [, bytes]) => sum + bytes, 0);
  expect(total('font')).toBeGreaterThan(0);
  expect(total('font')).toBeLessThanOrEqual(FONT_BUDGET);
  expect(total('script')).toBe(0); // Step 0 ships no script at all.
  await expect(page.locator('link[rel="preload"][as="font"]')).toHaveCount(1);
});

test('the link-preview image exists', async ({ page, request }) => {
  await page.goto('/');
  const image = await page.locator('meta[property="og:image"]').getAttribute('content');
  expect(image).toBeTruthy();
  const response = await request.get(new URL(image!).pathname);
  expect(response.ok()).toBe(true);
});

test.describe('with JavaScript off', () => {
  test.use({ javaScriptEnabled: false });
  for (const [path] of PAGES) {
    test(`${path} still shows its content and the nav`, async ({ page }) => {
      await page.goto(path);
      await expect(page.locator('h1')).toBeVisible();
      await expect(page.locator('nav.line a')).toHaveCount(STOP_COUNT);
    });
  }
});
