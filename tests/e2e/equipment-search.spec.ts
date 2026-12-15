import { test, expect } from '@playwright/test';

const EMAIL = 'admin@example.com';
const PASSWORD = 'ChangeMe123!';

async function login(page) {
  await page.goto('/login');
  await page.waitForSelector('input[type="email"]');
  await page.fill('input[type="email"]', EMAIL);
  await page.fill('input[type="password"]', PASSWORD);
  await page.click('button[type="submit"]');
  // The login handler updates the in-memory auth state and redirects to the
  // role landing page (admin-statistics or supplies-list). Wait until we leave /login.
  await page.waitForFunction(() => !window.location.pathname.includes('/login'), {
    timeout: 30000,
  });
}

async function rowNames(page) {
  // Data rows only (exclude the empty-state row which uses a colspan cell)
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

test.describe('Equipment list search', () => {
  test.beforeEach(async ({ page }) => {
    // Hide the Vite dev-server overlay so it never blocks clicks.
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
    await page.goto('/equipment/list');
    await page.waitForURL('**/equipment/list');
    console.log('EQUIPMENT PAGE URL:', page.url());
    await page.waitForSelector('input[data-slot="input"]');
  });

  test('reproduces the reported case: search by Arabic term, clear restores, Enter works', async ({
    page,
  }) => {
    const searchInput = page.locator('input[data-slot="input"]').first();
    const searchButton = page.locator('button:has-text("Search")').first();
    const clearButton = page.locator('button:has-text("Clear")').first();

    // Initial load: all seeded equipment.
    await expect(searchInput).toBeVisible();
    await expect(searchButton).toBeVisible();
    await expect(clearButton).toBeVisible();
    await expect(async () => toSet(await rowNames(page))).toEqual(EXPECTED_ALL);

    // Type Arabic term and press the search button.
    await searchInput.fill('جرار');
    await searchButton.click();
    await expect(async () => toSet(await rowNames(page))).toEqual(EXPECTED_GRAR);

    // "مسح" clears the box and reloads the full list.
    await clearButton.click();
    await expect(searchInput).toHaveValue('');
    await expect(async () => toSet(await rowNames(page))).toEqual(EXPECTED_ALL);

    // Pressing Enter also filters.
    await searchInput.fill('جرار');
    await searchInput.press('Enter');
    await expect(async () => toSet(await rowNames(page))).toEqual(EXPECTED_GRAR);
  });

  test('mobile card layout search works (375x667)', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    const searchInput = page.locator('input[data-slot="input"]').first();
    const searchButton = page.locator('button:has-text("Search")').first();
    await searchInput.fill('جرار');
    await searchButton.click();
    await expect(async () => toSet(await rowNames(page))).toEqual(EXPECTED_GRAR);
  });
});
