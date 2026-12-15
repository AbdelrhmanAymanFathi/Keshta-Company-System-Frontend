import { expect, test } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const backendUrl = 'http://127.0.0.1:18766';
const artifactDir = resolve(__dirname, '../../../equipment-search-artifacts');
const equipmentNames = [
  'جرار مكنسة',
  'جرار 12',
  'جرار ١٣',
  'لودر',
  '  لودر   عصام  ',
  'جليدر',
  'تنك مياه',
  'Loader 42',
  ...Array.from({ length: 24 }, (_, index) => `معدة تجريبية ${index + 1}`),
];

async function login(page) {
  await page.addInitScript(() => localStorage.setItem('keshta_intro_sound_enabled', '0'));
  await page.goto('/login');
  await page.locator('input[type="email"]').fill(process.env.ADMIN_EMAIL);
  await page.locator('input[type="password"]').fill(process.env.ADMIN_PASSWORD);
  await page.locator('form button[type="submit"]').click();
  await expect(page).toHaveURL(/\/dashboard/);
  return page.evaluate(() => localStorage.getItem('accessToken'));
}

test('equipment list search filters, clears, supports Enter, and renders mobile cards', async ({ page, request }) => {
  mkdirSync(artifactDir, { recursive: true });

  const token = await login(page);
  expect(token).toBeTruthy();
  for (const name of equipmentNames) {
    const response = await request.post(`${backendUrl}/api/equipment`, {
      headers: { Authorization: `Bearer ${token}` },
      data: { name, isCompanyOwned: true },
    });
    expect(response.status(), `creating equipment fixture ${name}`).toBe(201);
  }

  await page.goto('/dashboard/equipment/list');
  const searchInput = page.locator('input[type="search"]');
  const rows = page.locator('.app-table-card tbody tr');
  await expect(rows).toHaveCount(20);

  const secondPageResponsePromise = page.waitForResponse((response) => {
    const url = new URL(response.url());
    return url.pathname.endsWith('/api/equipment') && url.searchParams.get('page') === '2';
  });
  await page.getByRole('button', { name: /next|التالي/i }).click();
  const secondPageResponse = await secondPageResponsePromise;
  expect((await secondPageResponse.json()).meta).toMatchObject({ page: 2, total: equipmentNames.length });

  const searchResponsePromise = page.waitForResponse((response) => {
    const url = new URL(response.url());
    return url.pathname.endsWith('/api/equipment') && url.searchParams.get('q') === 'جرار';
  });
  await searchInput.fill('جرار');
  await page.getByRole('button', { name: /search|بحث/i }).click();
  const searchResponse = await searchResponsePromise;
  const responseBody = await searchResponse.json();
  await expect(rows).toHaveCount(3);

  const matchingRowTexts = await rows.allTextContents();
  expect(matchingRowTexts.every((text) => text.includes('جرار'))).toBe(true);
  expect(matchingRowTexts.join(' ')).not.toContain('لودر');
  expect(matchingRowTexts.join(' ')).not.toContain('جليدر');
  expect(searchResponse.status()).toBe(200);
  expect(responseBody.meta).toMatchObject({ page: 1, total: 3, totalPages: 1 });

  writeFileSync(
    resolve(artifactDir, 'equipment-search-network.json'),
    JSON.stringify({
      requestUrl: searchResponse.url(),
      query: new URL(searchResponse.url()).searchParams.get('q'),
      status: searchResponse.status(),
      response: responseBody,
    }, null, 2),
  );

  await page.getByRole('button', { name: /clear|مسح/i }).click();
  await expect(rows).toHaveCount(20);

  const enterResponsePromise = page.waitForResponse((response) => {
    const url = new URL(response.url());
    return url.pathname.endsWith('/api/equipment') && url.searchParams.get('q') === 'جرار';
  });
  await searchInput.fill('جرار');
  await searchInput.press('Enter');
  await enterResponsePromise;
  await expect(rows).toHaveCount(3);

  await searchInput.fill('');
  await page.getByRole('button', { name: /search|بحث/i }).click();
  await expect(rows).toHaveCount(20);

  await searchInput.fill('غير موجود');
  await page.getByRole('button', { name: /search|بحث/i }).click();
  await expect(rows).toHaveCount(1);
  await expect(rows.first()).toContainText(/لا توجد نتائج|No equipment found/);
  await searchInput.fill('');
  await page.getByRole('button', { name: /search|بحث/i }).click();
  await expect(rows).toHaveCount(20);

  for (const [width, height, mode, suffix] of [
    [1366, 768, 'light', 'desktop-light'],
    [1366, 768, 'dark', 'desktop-dark'],
    [375, 667, 'light', 'mobile-light'],
    [375, 667, 'dark', 'mobile-dark'],
  ]) {
    await page.setViewportSize({ width, height });
    await page.evaluate((colorMode) => localStorage.setItem('keshta-color-mode', colorMode), mode);
    await page.reload();
    await expect(rows).toHaveCount(20);
    expect(await page.evaluate(() => document.documentElement.classList.contains('dark'))).toBe(mode === 'dark');
    await expect(page.locator('.app-table-card')).toBeVisible();
    if (width === 375) {
      await expect.poll(() => rows.first().evaluate((row) => getComputedStyle(row).display)).toBe('flex');
      await expect(rows.first().locator('[data-label]')).not.toHaveCount(0);
    }
    await page.locator('.startup-intro__splash').waitFor({ state: 'detached', timeout: 5000 });
    await page.screenshot({ path: resolve(artifactDir, `equipment-${suffix}.png`) });
  }
  console.log('Equipment screenshots:', [
    'equipment-desktop-light.png',
    'equipment-desktop-dark.png',
    'equipment-mobile-light.png',
    'equipment-mobile-dark.png',
  ].map((filename) => resolve(artifactDir, filename)).join('\n'));
  console.log('Equipment network capture:', resolve(artifactDir, 'equipment-search-network.json'));
});

test('drivers list search filters on button and Enter', async ({ page, request }) => {
  const token = await login(page);
  for (const name of ['جرار Driver', 'Other driver']) {
    const response = await request.post(`${backendUrl}/api/drivers`, {
      headers: { Authorization: `Bearer ${token}` },
      data: { name },
    });
    expect(response.status(), `creating driver fixture ${name}`).toBe(201);
  }

  await page.goto('/dashboard/equipment/drivers');
  const searchInput = page.locator('input[type="search"]');
  const rows = page.locator('.app-table-card tbody tr');
  await expect(rows).toHaveCount(2);

  const buttonSearch = page.waitForResponse((response) => {
    const url = new URL(response.url());
    return url.pathname.endsWith('/api/drivers') && url.searchParams.get('q') === 'جرار';
  });
  await searchInput.fill('جرار');
  await page.getByRole('button', { name: /search|بحث/i }).click();
  await buttonSearch;
  await expect(rows).toHaveCount(1);
  await expect(rows.first()).toContainText('جرار Driver');

  const enterSearch = page.waitForResponse((response) => {
    const url = new URL(response.url());
    return url.pathname.endsWith('/api/drivers') && url.searchParams.get('q') === 'Other';
  });
  await searchInput.fill('Other');
  await searchInput.press('Enter');
  await enterSearch;
  await expect(rows).toHaveCount(1);
  await expect(rows.first()).toContainText('Other driver');
});
