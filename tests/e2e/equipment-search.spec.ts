import { test, expect } from '@playwright/test';

const EMAIL = 'admin@example.com';
const PASSWORD = 'ChangeMe123!';
const SCREEN_DIR = '/tmp/opencode/screenshots';

async function login(page) {
  await page.goto('/login');
  await page.waitForSelector('input[type="email"]');
  await page.fill('input[type="email"]', EMAIL);
  await page.fill('input[type="password"]', PASSWORD);
  await page.click('button[type="submit"]');
  await page.waitForFunction(() => !window.location.pathname.includes('/login'), {
    timeout: 30000,
  });
}

async function rowNames(page) {
  const rows = page.locator('table tbody tr:not(:has(td[colspan]))');
  return await rows.locator('td:nth-child(1)').allTextContents();
}

function toSet(arr) {
  return new Set(arr.map((s) => s.trim()).filter((s) => s.length > 0));
}

const EXPECTED_ALL = new Set([
  'جرار مكنسة',
  'جرار ١٢',
  'إجرّار مضافة',
  'جرار مكنسة صغير',
  'لودر',
  'لودر 30',
  '  لودر   عصام  ',
  'جليدر 12 سمير',
  'تنك مياه',
  'هراس عبده',
  'لودر ١٠',
  'Loader 5 مجهول',
]);
const EXPECTED_GRAR = new Set(['جرار مكنسة', 'جرار ١٢', 'إجرّار مضافة', 'جرار مكنسة صغير']);

async function setTheme(page, theme) {
  await page.evaluate((t) => {
    if (t === 'dark') document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
  }, theme);
}

async function snap(page, tag) {
  await page.screenshot({ path: `${SCREEN_DIR}/${tag}.png`, fullPage: true });
}

async function waitForRows(page, expectedSet) {
  const nameCells = page.locator(
    'table tbody tr:not(:has(td[colspan])) td:nth-child(1)'
  );
  await expect(nameCells).toHaveCount(expectedSet.size);
  await expect(nameCells).toContainText([...expectedSet]);
}

test.describe('Equipment list search', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      const style = document.createElement('style');
      style.textContent = `
        #webpack-dev-server-client-overlay,
        iframe[src="about:blank"] {
          display: none !important;
          pointer-events: none !important;
          width: 0 !important;
          height: 0 !important;
          opacity: 0 !important;
        }
      `;
      document.documentElement.appendChild(style);
    });
    await login(page);
    await page.goto('/dashboard/equipment/list');
    await page.waitForURL('**/equipment/list');
    await page.waitForLoadState('load');
    await page.waitForSelector('input[data-slot="input"]');
  });

  test('reproduces the reported case: search by Arabic term, clear restores, Enter works', async ({
    page,
  }) => {
    const searchInput = page.locator('input[data-slot="input"]').first();
    const searchButton = page.locator('button:has-text("Search")').first();
    const clearButton = page.locator('button:has-text("Clear")').first();

    await expect(searchInput).toBeVisible();
    await expect(searchButton).toBeVisible();
    await expect(clearButton).toBeVisible();
    await waitForRows(page, EXPECTED_ALL);
    await snap(page, '1366x768-light-initial');

    await searchInput.fill('جرار');
    await searchButton.click();
    await waitForRows(page, EXPECTED_GRAR);
    await snap(page, '1366x768-light-after-search');

    await clearButton.click();
    await expect(searchInput).toHaveValue('');
    await waitForRows(page, EXPECTED_ALL);
    await snap(page, '1366x768-light-after-clear');

    await searchInput.fill('جرار');
    await searchInput.press('Enter');
    await waitForRows(page, EXPECTED_GRAR);
    await snap(page, '1366x768-light-after-enter');
  });

  test('1366x768 dark mode search', async ({ page }) => {
    await setTheme(page, 'dark');
    const searchInput = page.locator('input[data-slot="input"]').first();
    const searchButton = page.locator('button:has-text("Search")').first();
    await searchInput.fill('جرار');
    await searchButton.click();
    await waitForRows(page, EXPECTED_GRAR);
    await snap(page, '1366x768-dark-after-search');
  });

  test('mobile card layout search works (375x667 light)', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    const searchInput = page.locator('input[data-slot="input"]').first();
    const searchButton = page.locator('button:has-text("Search")').first();
    await searchInput.fill('جرار');
    await searchButton.click();
    await waitForRows(page, EXPECTED_GRAR);
    await snap(page, '375x667-light-after-search');
  });

  test('mobile card layout search works (375x667 dark)', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await setTheme(page, 'dark');
    const searchInput = page.locator('input[data-slot="input"]').first();
    const searchButton = page.locator('button:has-text("Search")').first();
    await searchInput.fill('جرار');
    await searchButton.click();
    await waitForRows(page, EXPECTED_GRAR);
    await snap(page, '375x667-dark-after-search');
  });
});
