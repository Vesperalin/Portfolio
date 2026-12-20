import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const languages = [
  {
    path: '/',
    tech: 'Tooling and AI',
    copy: 'Copy address',
    copied: 'Copied',
    newTab: 'Opens in a new tab',
    offers: {
      'Tell me about the project': 'Project',
      'Tell me about the role': 'Working together',
    },
  },
  {
    path: '/pl/',
    tech: 'Narzędzia i AI',
    copy: 'Kopiuj adres',
    copied: 'Skopiowano',
    newTab: 'Otwiera się w nowej karcie',
    offers: { 'Opowiedz o projekcie': 'Projekt', 'Napisz o współpracy': 'Współpraca' },
  },
];

for (const { path, tech, copy, copied, newTab, offers } of languages) {
  test(`${path} only links to other sites open in a new tab and say so`, async ({ page }) => {
    await page.goto(path);
    const outside = page.locator('a[href^="https:"]');
    await expect(outside).toHaveCount(10);

    for (const link of await outside.all()) {
      await expect(link).toHaveAttribute('target', '_blank');
      await expect(link).toHaveAccessibleDescription(newTab);
    }
    await expect(page.locator('a[target]:not([href^="https:"])')).toHaveCount(0);
  });

  test(`${path} contact buttons open an email with a subject`, async ({ page }) => {
    await page.goto(path);

    for (const [name, subject] of Object.entries(offers)) {
      const link = page.getByRole('link', { name });
      const address = new URL((await link.getAttribute('href')) ?? '');
      expect(address.pathname).toBe('blazyczek.klaudia@gmail.com');
      expect(address.searchParams.get('subject')).toBe(subject);
    }
  });

  for (const colorScheme of ['light', 'dark'] as const) {
    test(`${path} wide page has no axe errors, ${colorScheme}`, async ({ page }) => {
      await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto(path);

      expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    });
  }

  for (const width of [320, 375, 1024, 1440]) {
    test(`${path} tech panels open one at a time and fit at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(path);
      await expect(page.locator('#tech details[open]')).toHaveCount(1);

      const panels = page.locator('#tech details');
      for (const panel of await panels.all()) {
        if ((await panel.getAttribute('open')) === null) await panel.locator('summary').click();
        await expect(page.locator('#tech details[open]')).toHaveCount(1);
        await expect(panel.locator('li').last()).toBeVisible();

        const cut = () =>
          panel.evaluate((element) => [
            element.scrollWidth - element.clientWidth,
            element.scrollHeight - element.clientHeight,
          ]);
        await expect.poll(cut).toEqual([0, 0]);
      }
    });
  }

  test(`${path} loads and scrolls without errors in the console`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(message.text());
    });

    await page.goto(path, { waitUntil: 'networkidle' });
    await page.locator('footer').scrollIntoViewIfNeeded();
    expect(errors).toEqual([]);
  });

  test(`${path} copies the address`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'clipboard', {
        value: { writeText: async (text: string) => (document.title = text) },
      });
    });
    await page.goto(path);
    await page.getByRole('button', { name: copy }).click();

    await expect(page.getByRole('status')).toHaveText(copied);
    await expect(page).toHaveTitle('blazyczek.klaudia@gmail.com');
  });

  test(`${path} is complete without JavaScript`, async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto(path);

    await expect(page.locator('h1')).toHaveText(/Klaudia\s+Błażyczek\s+Software Engineer/);
    await expect(page.locator('h2')).toHaveCount(6);
    for (const heading of await page.locator('h2').all()) await expect(heading).toBeVisible();
    for (const block of await page.locator('[data-enter]').all()) {
      await expect(block).toHaveCSS('opacity', '1');
    }
    await page.locator('summary', { hasText: tech }).click();
    await expect(page.getByText('Turborepo')).toBeVisible();
    await expect(page.getByRole('button', { name: copy })).toBeHidden();
    await expect(page.locator('.stream')).toBeHidden();
    await context.close();
  });
}

test('a tech panel opened with the keyboard stays open under a resting mouse', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const panels = page.locator('#tech details');
  const first = panels.first();
  await first.evaluate((panel) => panel.scrollIntoView({ block: 'center' }));
  await first.hover();

  await panels.last().locator('summary').focus();
  await page.keyboard.press('Enter');
  await page.waitForTimeout(300);
  await expect(panels.last()).toHaveAttribute('open');

  await panels.nth(1).hover();
  await expect(panels.nth(1)).toHaveAttribute('open');
});

test('a failed copy says so', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: () => Promise.reject(new Error('blocked')) },
    });
  });
  await page.goto('/pl/');
  await page.getByRole('button', { name: 'Kopiuj adres' }).click();
  await expect(page.getByRole('status')).toHaveText('Nie udało się skopiować');
});

test('years under the job bars do not touch on a narrow phone', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);

  for (const strip of await page.locator('.strip').all()) {
    const years = await strip.locator('span').evaluateAll((labels) =>
      labels.map((label) => {
        const range = document.createRange();
        range.selectNodeContents(label);
        const { left, right } = range.getBoundingClientRect();
        return { left, right };
      }),
    );
    for (const [index, { left }] of years.slice(1).entries()) {
      expect(left - (years[index]?.right ?? Infinity)).toBeGreaterThan(4);
    }
  }
});

test('project cards never cover each other while scrolling', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const cards = page.locator('.card');
  await cards.last().evaluate((card) => card.scrollIntoView({ block: 'start' }));

  const gaps = await cards.evaluateAll((elements) => {
    const boxes = elements.map((element) => element.getBoundingClientRect());
    return boxes.slice(1).map((box, index) => box.top - (boxes[index]?.bottom ?? Infinity));
  });
  expect(gaps).toHaveLength(2);
  expect(Math.min(...gaps)).toBeGreaterThan(0);
});

for (const colorScheme of ['light', 'dark'] as const) {
  test(`an unknown address returns 404 with a way back, ${colorScheme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    await page.setViewportSize({ width: 320, height: 640 });
    const response = await page.goto('/pl/missing/');
    expect(response?.status()).toBe(404);

    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    await page.getByRole('link', { name: 'Przejdź na stronę główną' }).click();
    await expect(page).toHaveURL(/\/pl\/$/);
  });
}
