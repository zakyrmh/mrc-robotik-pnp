import { expect, test } from '@playwright/test';

test.describe('Halaman Pengaturan (/admin/pengaturan)', () => {
  test('menampilkan form masuk lokal tanpa error konsol', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));

    await page.goto('/admin/pengaturan');
    await expect(page.getByRole('heading', { name: 'Pengaturan', exact: true })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Masuk sebagai Super Admin' })).toBeVisible();
    await expect(page.getByLabel('Email akun uji lokal')).toBeVisible();
    await expect(page.getByLabel('Kata sandi')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Masuk' })).toBeVisible();
    expect(errors).toEqual([]);
  });

  test('menampilkan toast error saat login akun uji gagal', async ({ page }) => {
    await page.goto('/admin/pengaturan', { waitUntil: 'networkidle' });
    await page.getByLabel('Email akun uji lokal').fill('invalid@example.com');
    await page.getByLabel('Kata sandi').fill('salah-total');
    await page.getByRole('button', { name: 'Masuk' }).click();

    await expect(page.getByText('Login akun uji tidak berhasil.')).toBeVisible();
  });
});
