import { expect, test } from '@playwright/test';

test('beranda dapat dimuat', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle(/Minangkabau Robot Contest XI/i);
});
