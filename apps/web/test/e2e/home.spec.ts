import { expect, test } from '@playwright/test';

test('public home renders on desktop and mobile', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'myblog' })).toBeVisible();
  await expect(page.getByRole('status')).toHaveText('Web service: ok');

  await page.setViewportSize({ width: 375, height: 667 });
  await expect(page.getByRole('heading', { name: 'myblog' })).toBeVisible();
  await expect(page.getByRole('status')).toBeVisible();
});
