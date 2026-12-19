import { test, expect } from '@playwright/test';

test.describe('Landing Page & Dashboard Smoke', () => {
  test('renders public landing page with hero, sample answer, and navigation', async ({
    page,
  }) => {
    await page.goto('/');

    await expect(
      page.getByRole('heading', {
        name: /Read the Fine Print\s*\.\s*Before You Need It\./i,
        level: 1,
      }),
    ).toBeVisible();
    await expect(
      page.getByRole('heading', {
        name: 'A Straight Answer, Page Number Attached',
      }),
    ).toBeVisible();
    await expect(
      page.getByRole('link', { name: 'Read Your Policies' }).first(),
    ).toBeVisible();
    await expect(
      page.getByRole('link', { name: 'Sign In', exact: true }),
    ).toBeVisible();
  });

  test('landing page has zero horizontal scrolling on mobile viewport', async ({
    page,
  }) => {
    await page.goto('/');

    const hasHorizontalScroll = await page.evaluate(() => {
      return (
        document.documentElement.scrollWidth >
        document.documentElement.clientWidth
      );
    });

    expect(hasHorizontalScroll).toBe(false);
  });

  test('renders OpenDesign dashboard with Ask block, summary strip, and Expiry Watch', async ({
    page,
  }) => {
    await page.goto('/dashboard');

    await expect(
      page.getByRole('heading', {
        name: 'Ask About Your Coverage',
        level: 1,
      }),
    ).toBeVisible();
    const profileGroup = page.getByRole('group', { name: 'Asking About' });
    await expect(profileGroup).toBeVisible();
    await expect(
      profileGroup.getByRole('button', { name: /All/ }),
    ).toHaveAttribute('aria-pressed', 'true');
    await expect(
      page.getByRole('heading', { name: 'Expiry Watch' }),
    ).toBeVisible();
    await expect(
      page.getByRole('heading', { name: /All Policies/ }),
    ).toBeVisible();
  });

  test('dashboard enforces mobile-first responsive constraints without horizontal scrolling', async ({
    page,
  }) => {
    await page.goto('/dashboard');

    const hasHorizontalScroll = await page.evaluate(() => {
      return (
        document.documentElement.scrollWidth >
        document.documentElement.clientWidth
      );
    });

    expect(hasHorizontalScroll).toBe(false);
  });

  test('dashboard suggested question shows verdict, exclusions, and opens policy detail dialog', async ({
    page,
  }) => {
    await page.goto('/dashboard');

    await page
      .getByRole('button', { name: 'Am I covered for dental?' })
      .click();
    await expect(page.getByText('Not Covered')).toBeVisible();

    await page
      .getByRole('button', { name: /AIA Guaranteed Protect Plus III/ })
      .first()
      .click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await expect(
      page.getByText(/Pre-existing conditions not declared at application/),
    ).toBeVisible();
  });
});
