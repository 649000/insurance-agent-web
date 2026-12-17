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
      page.getByRole('link', { name: 'Open the App' }),
    ).toBeVisible();
  });

  test('landing page has zero horizontal scrolling on mobile viewport', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/');

    const hasHorizontalScroll = await page.evaluate(() => {
      return (
        document.documentElement.scrollWidth >
        document.documentElement.clientWidth
      );
    });

    expect(hasHorizontalScroll).toBe(false);
  });

  test('renders portfolio dashboard with primary headings and currency', async ({
    page,
  }) => {
    await page.goto('/dashboard');

    await expect(
      page.getByRole('heading', {
        name: 'Family Insurance Portfolio',
        level: 1,
      }),
    ).toBeVisible();
    await expect(page.getByText('Alice Tan')).toBeVisible();
    await expect(page.getByText('Lucas Tan')).toBeVisible();

    await expect(page.getByText('S$ 1,500,000')).toBeVisible();
    await expect(page.getByText('S$ 3,770 / yr')).toBeVisible();
  });

  test('dashboard enforces mobile-first responsive constraints without horizontal scrolling', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/dashboard');

    const hasHorizontalScroll = await page.evaluate(() => {
      return (
        document.documentElement.scrollWidth >
        document.documentElement.clientWidth
      );
    });

    expect(hasHorizontalScroll).toBe(false);
  });

  test('verifies interactive touch targets exist for primary dashboard actions', async ({
    page,
  }) => {
    await page.goto('/dashboard');

    const addPolicyBtn = page.getByRole('button', { name: 'Add Policy' });
    await expect(addPolicyBtn).toBeVisible();

    const addChildProfile = page.getByText('+ Add Child Profile');
    await expect(addChildProfile).toBeVisible();
  });
});
