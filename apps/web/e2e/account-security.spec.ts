import { test, expect } from '@playwright/test';

test.describe('Account Security & Access Protection', () => {
  test('unauthenticated visitor to /settings/security is redirected to /login without horizontal overflow', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/settings/security');

    await expect(page).toHaveURL(/\/login\/?$/);
    await expect(page.getByText('Sign in').first()).toBeVisible();

    const hasHorizontalScroll = await page.evaluate(() => {
      return (
        document.documentElement.scrollWidth >
        document.documentElement.clientWidth
      );
    });
    expect(hasHorizontalScroll).toBe(false);
  });
});
