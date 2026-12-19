import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

test.use({ launchOptions: { args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] } });

/** `vite preview` does not read Netlify's `_headers`, so the policy is added on the way. */
const policy = () =>
  /Content-Security-Policy: (.+)/.exec(readFileSync('dist/_headers', 'utf8'))?.[1] ?? '';

for (const path of ['/', '/en', '/projetos', '/projetos/juno', '/sobre', '/nada'])
  test(`${path} works within the content policy`, async ({ page }) => {
    expect(policy()).toContain("default-src 'self'");
    const blocked: string[] = [];
    await page.exposeFunction('blocked', (what: string) => blocked.push(what));
    await page.addInitScript(() => {
      document.addEventListener('securitypolicyviolation', (e) => {
        (window as unknown as { blocked: (what: string) => void }).blocked(
          `${e.violatedDirective}: ${e.blockedURI} ${e.sourceFile}`,
        );
      });
    });
    await page.route('**/*', async (route) => {
      if (route.request().resourceType() !== 'document') return route.fallback();
      const response = await route.fetch();
      await route.fulfill({
        response,
        headers: { ...response.headers(), 'content-security-policy': policy() },
      });
    });
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1 })).toBeAttached();
    if (path === '/') {
      // The acts mount when the opening ends; scrolling ends it early.
      await expect
        .poll(
          async () => {
            await page.evaluate(() => window.scrollTo(0, window.innerHeight / 2));
            return page.locator('main > .footer').count();
          },
          { timeout: 20_000 },
        )
        .toBe(1);
      // The form's checks must not need code made from text.
      await page.locator('#contact form').getByRole('textbox').first().fill('Duda');
    }
    await page.waitForTimeout(1500);
    expect(blocked).toEqual([]);
  });
