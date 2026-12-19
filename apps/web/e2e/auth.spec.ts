import { test, expect, type Page } from '@playwright/test';

async function expectNoHorizontalOverflow(page: Page) {
  const hasHorizontalScroll = await page.evaluate(() => {
    return (
      document.documentElement.scrollWidth >
      document.documentElement.clientWidth
    );
  });
  expect(hasHorizontalScroll).toBe(false);
}

test.describe('Core Authentication Flows', () => {
  test('sign-in page renders mobile-first without authenticated shell chrome and validates password length', async ({
    page,
  }) => {
    await page.goto('/login');

    await expect(page.getByRole('heading', { name: 'Sign In' })).toBeVisible();
    await expect(
      page.getByRole('button', { name: 'Continue with Google' }),
    ).toBeVisible();
    await expect(
      page.getByRole('navigation', { name: 'Mobile navigation' }),
    ).toHaveCount(0);

    await expectNoHorizontalOverflow(page);

    await page.getByLabel('Email address').fill('alice@example.com');
    await page.getByLabel('Password', { exact: true }).fill('short');
    await page.getByRole('button', { name: 'Sign in', exact: true }).click();

    await expect(
      page.getByText('Password must be at least 8 characters'),
    ).toBeVisible();
  });

  test('sign-up page validates email, password, and confirmation password without requiring full name', async ({
    page,
  }) => {
    await page.goto('/signup');

    await expectNoHorizontalOverflow(page);

    await expect(page.getByLabel(/Full name/i)).toHaveCount(0);
    await expect(page.getByLabel(/Nickname/i)).toBeVisible();
    await expect(page.getByRole('link', { name: 'Terms of Use' })).toHaveAttribute(
      'href',
      /^\/terms\/?$/,
    );
    await expect(
      page.getByRole('link', { name: 'Privacy Policy' }),
    ).toHaveAttribute('href', /^\/privacy\/?$/);

    await page.getByLabel(/Email address/i).fill('invalid-email');
    await page.getByLabel(/^Password/).fill('12345');
    await page.getByLabel(/^Confirm password/).fill('67890');
    await page.getByRole('button', { name: 'Create account' }).click();

    await expect(
      page.getByText('Please enter a valid email address'),
    ).toBeVisible();
    await expect(
      page.getByText('Password must be at least 8 characters'),
    ).toBeVisible();
    await expect(page.getByText('Passwords do not match')).toBeVisible();
  });

  test('forgot-password page renders cleanly and navigates back to sign in', async ({
    page,
  }) => {
    await page.goto('/forgot-password');

    await expectNoHorizontalOverflow(page);

    await expect(
      page.getByRole('heading', { name: 'Reset Password' }),
    ).toBeVisible();
    await page.getByRole('link', { name: 'Back to sign in' }).click();
    await expect(page).toHaveURL(/\/login\/?$/);
  });

  test('legal pages render without authenticated shell chrome or horizontal overflow', async ({
    page,
  }) => {
    await page.goto('/terms');
    await expect(
      page.getByRole('heading', { level: 1, name: 'Terms of Use' }),
    ).toBeVisible();
    await expect(
      page.getByRole('navigation', { name: 'Mobile navigation' }),
    ).toHaveCount(0);
    await expectNoHorizontalOverflow(page);

    await page.goto('/privacy');
    await expect(
      page.getByRole('heading', { level: 1, name: 'Privacy Policy' }),
    ).toBeVisible();
    await expect(
      page.getByRole('navigation', { name: 'Mobile navigation' }),
    ).toHaveCount(0);
    await expectNoHorizontalOverflow(page);
  });
});
