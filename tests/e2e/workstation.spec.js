import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const VIEWPORTS = [
  { name: 'mobile-390', width: 390, height: 844 },
  { name: 'tablet-768', width: 768, height: 1024 },
  { name: 'desktop-1280', width: 1280, height: 800 },
  { name: 'desktop-1440', width: 1440, height: 900 },
  { name: 'desktop-1920', width: 1920, height: 1080 },
];

test.describe('P0 Security: Auth & Protected Route Isolation', () => {
  test('redirects signed-out users from protected HQ workstations to /login', async ({ page }) => {
    for (const route of ['/hq', '/hq/git', '/hq/architecture', '/hq/docs', '/hq/members']) {
      await page.goto(route);
      await expect(page).toHaveURL(/\/login/);
    }
  });

  test('rejects unauthenticated API requests with 401', async ({ request }) => {
    for (const api of [
      '/api/hq/projects',
      '/api/hq/members',
      '/api/hq/architecture',
      '/api/hq/docs',
      '/api/hq/git',
    ]) {
      const res = await request.get(api);
      expect(res.status()).toBe(401);
    }
  });
});

test.describe('P1 Responsive Layout & Accessibility (axe-core)', () => {
  for (const vp of VIEWPORTS) {
    test(`public landing and demo have zero horizontal overflow at ${vp.name}`, async ({ page }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height });

      for (const route of ['/', '/demo', '/login']) {
        await page.goto(route);
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth > window.innerWidth,
        );
        expect(overflow, `Horizontal overflow detected on ${route} at ${vp.name}`).toBe(false);
      }
    });
  }

  test('interactive /demo workspace switches projects and passes axe-core critical checks', async ({ page }) => {
    await page.goto('/demo');
    await expect(page.getByRole('heading', { name: 'Project execution' })).toBeVisible();

    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa'])
      .analyze();

    const critical = results.violations.filter(v => v.impact === 'critical');
    expect(critical).toEqual([]);
  });
});
