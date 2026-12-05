import { test, expect } from '@playwright/test';

test.describe('The Liquid Department — Public & Security Flows', () => {
  test('homepage loads without admin links and hides unverified testimonials', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { name: /THE LIQUID/i })).toBeVisible();
    await expect(page.getByRole('link', { name: /Book Your Event/i }).first()).toBeVisible();
    // Public navigation must not expose admin login links
    await expect(page.locator('header a[href*="/admin"]')).toHaveCount(0);
    // Testimonials section hidden when zero verified reviews exist
    await expect(page.locator('#testimonials')).toHaveCount(0);
  });

  test('unauthorized access to admin dashboard and admin APIs is blocked', async ({
    page,
    request,
  }) => {
    await page.goto('/admin/dashboard');
    await expect(page).toHaveURL(/\/admin\/login/);

    const apiRes = await request.get('/api/admin/overview');
    expect(apiRes.status()).toBe(401);
  });

  test('multi-step booking wizard validates and submits an enquiry', async ({ page }) => {
    const tomorrow = new Date(Date.now() + 86_400_000).toISOString().slice(0, 10);
    await page.goto('/book');

    // Step 1
    await page.fill('#eventDate', tomorrow);
    await page.fill('#eventCity', 'Mumbai');
    await page.fill('#venueLocation', 'Private Terrace');
    await page.getByRole('button', { name: /Continue/i }).click();

    // Step 2
    await page.fill('#barServiceRequirements', 'Obsidian Craft Bar');
    await page.getByRole('button', { name: /Continue/i }).click();

    // Step 3
    await page.fill('#fullName', 'Playwright Test Guest');
    await page.fill('#email', 'playwright@example.com');
    await page.fill('#mobileNumber', '+91 9876543210');
    await page.getByRole('checkbox').check();
    await page.getByRole('button', { name: /Continue/i }).click();

    // Step 4 Review & Submit
    await expect(page.getByText(/does not automatically confirm an event booking/i)).toBeVisible();
    await page.getByRole('button', { name: /Submit Event Enquiry/i }).click();

    await expect(page.getByText(/TLD-/)).toBeVisible();
  });
});
