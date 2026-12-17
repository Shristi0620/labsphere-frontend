import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('Catalogue loads and passes automated axe-core WCAG check', async ({ page }) => {
  await page.goto('http://localhost:3000');
  await expect(page.getByRole('heading', { name: /LabSphere AI/i })).toBeVisible();

  // Filter by search
  await page.getByLabel(/Search equipment, rooms, or specs/i).fill('Oscilloscope');
  await expect(page.getByText(/Digital Storage Oscilloscope/i)).toBeVisible();

  // Accessibility scan (WCAG 2.2 AA tags)
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
    .analyze();

  expect(results.violations).toEqual([]);
});

test('Manager and Reports routes load cleanly', async ({ page }) => {
  await page.goto('http://localhost:3000/manager');
  await expect(page.getByRole('heading', { name: /Approvals, Inventory/i })).toBeVisible();

  await page.goto('http://localhost:3000/reports');
  await expect(page.getByRole('heading', { name: /WCAG 2.2 AA Audit/i })).toBeVisible();
});