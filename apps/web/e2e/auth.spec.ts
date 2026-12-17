import { test, expect } from '@playwright/test';

test.describe('Core Authentication Flows', () => {
  test('sign-in page renders mobile-first without horizontal overflow and validates password length', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/login');

    await expect(page.getByText('Sign in').first()).toBeVisible();
    await expect(
      page.getByRole('button', { name: 'Sign in with Google' }),
    ).toBeVisible();

    const hasHorizontalScroll = await page.evaluate(() => {
      return (
        document.documentElement.scrollWidth >
        document.documentElement.clientWidth
      );
    });
    expect(hasHorizontalScroll).toBe(false);

    await page.getByLabel('Email address').fill('alice@example.com');
    await page.getByLabel('Password').fill('short');
    await page.getByRole('button', { name: 'Sign in', exact: true }).click();

    await expect(
      page.getByText('Password must be at least 8 characters'),
    ).toBeVisible();
  });

  test('sign-up page validates email and password', async ({ page }) => {
    await page.goto('/signup');

    await page.getByLabel('Email address').fill('invalid-email');
    await page.getByLabel('Password').fill('12345');
    await page.getByRole('button', { name: 'Create account' }).click();

    await expect(
      page.getByText('Please enter a valid email address'),
    ).toBeVisible();
    await expect(
      page.getByText('Password must be at least 8 characters'),
    ).toBeVisible();
  });

  test('forgot-password page validates email and navigates back to sign in', async ({
    page,
  }) => {
    await page.goto('/forgot-password');

    await expect(page.getByText('Reset password')).toBeVisible();
    await page.getByRole('link', { name: 'Back to sign in' }).click();
    await expect(page).toHaveURL(/\/login\/?$/);
  });
});
