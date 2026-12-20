import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const languages = [
  { path: '/', menu: 'Main', theme: 'Dark theme', projects: 'Projects' },
  { path: '/pl/', menu: 'Główna', theme: 'Ciemny motyw', projects: 'Projekty' },
];

for (const { path, menu, theme, projects } of languages) {
  for (const colorScheme of ['light', 'dark'] as const) {
    test(`${path} has no axe errors, ${colorScheme}, menu closed and open`, async ({ page }) => {
      await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
      await page.setViewportSize({ width: 375, height: 800 });
      await page.goto(path);
      const check = async () => (await new AxeBuilder({ page }).analyze()).violations;

      expect(await check()).toEqual([]);
      await page.getByRole('button', { name: 'Menu' }).click();
      await expect(page.getByRole('navigation', { name: menu })).toBeVisible();
      expect(await check()).toEqual([]);
    });
  }

  for (const width of [320, 375, 768, 927, 928, 1440]) {
    test(`${path} header fits at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(path);
      await page.evaluate(() => document.fonts.ready);

      const overflow = await page
        .locator('header .bar')
        .evaluate((bar) =>
          [document.documentElement, bar].map(
            (element) => element.scrollWidth - element.clientWidth,
          ),
        );
      expect(overflow).toEqual([0, 0]);
      await expect(page.getByRole('navigation', { name: menu })).toBeVisible({
        visible: width >= 928,
      });
    });
  }

  test(`${path} phone menu goes to the section and closes`, async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 800 });
    await page.goto(path);
    await page.getByRole('button', { name: 'Menu' }).click();
    const nav = page.getByRole('navigation', { name: menu });
    await nav.getByRole('link', { name: projects }).click();

    await expect(nav).toBeHidden();
    await expect(page.getByRole('heading', { name: projects })).toBeInViewport();
  });

  test(`${path} theme follows the system, then remembers the choice`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto(path);
    const button = page.getByRole('switch', { name: theme });
    await expect(button).toBeChecked();

    await button.click();
    await expect(button).not.toBeChecked();
    await page.reload();
    await expect(button).not.toBeChecked();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  });
}

test('the phone menu survives a hidden address bar and closes on a wide screen', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 700 });
  await page.goto('/');
  await page.getByRole('button', { name: 'Menu' }).click();
  const nav = page.getByRole('navigation', { name: 'Main' });

  await page.setViewportSize({ width: 375, height: 760 });
  await expect(page.locator('html')).toHaveJSProperty('clientHeight', 760);
  await expect(nav).toBeVisible();
  await page.setViewportSize({ width: 1440, height: 760 });
  await expect(page.locator('#nav:popover-open')).toHaveCount(0);
});

test('an open page follows the device theme until the visitor chooses one', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/');
  const button = page.getByRole('switch', { name: 'Dark theme' });
  await expect(button).not.toBeChecked();

  await page.emulateMedia({ colorScheme: 'dark' });
  await expect(button).toBeChecked();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');

  await button.click();
  await expect(button).not.toBeChecked();
  await page.emulateMedia({ colorScheme: 'light' });
  await page.emulateMedia({ colorScheme: 'dark' });
  await expect(page.locator('html')).toHaveCSS('color-scheme', 'light');
  await expect(button).not.toBeChecked();
});

test('a broken saved theme falls back to the system one', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.addInitScript(() => localStorage.setItem('theme', 'broken'));
  await page.goto('/');

  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(page.getByRole('switch', { name: 'Dark theme' })).toBeChecked();
});

test('the marker sits under the section that is on screen', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 800 });
  await page.goto('/pl/');
  const marker = page.locator('header .marker');
  await expect.poll(async () => (await marker.boundingBox())?.width).toBe(0);

  const nav = page.getByRole('navigation', { name: 'Główna' });
  for (const name of ['Doświadczenie', 'Kontakt']) {
    const link = nav.getByRole('link', { name });
    await link.click();
    await expect(link).toHaveAttribute('aria-current', 'true');
    const distance = async () => {
      const [line, text] = await Promise.all([marker.boundingBox(), link.boundingBox()]);
      if (!line?.width || !text) return Infinity;
      return Math.abs(line.x + line.width / 2 - text.x - text.width / 2);
    };
    await expect.poll(distance).toBeLessThan(1);
  }
});

test('the marker follows its link when the window gets wider', async ({ page }) => {
  await page.setViewportSize({ width: 1300, height: 900 });
  await page.goto('/#experience');
  const link = page.getByRole('link', { name: 'Experience' });
  const distance = async () => {
    const line = await page.locator('header .marker').boundingBox();
    const text = await link.boundingBox();
    if (!line?.width || !text) return Infinity;
    return Math.abs(line.x + line.width / 2 - text.x - text.width / 2);
  };
  await expect.poll(distance).toBeLessThan(1);

  await page.setViewportSize({ width: 1900, height: 900 });
  await expect.poll(distance).toBeLessThan(1);
});

for (const { width, height } of [
  { width: 1440, height: 800 },
  { width: 2560, height: 1440 },
]) {
  test(`the last section becomes current at ${width} by ${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto('/');
    const contact = page.getByRole('link', { name: 'Contact', exact: true });
    await contact.click();

    await expect(contact).toHaveAttribute('aria-current', 'true');
    await expect(page.locator('#nav [aria-current]')).toHaveCount(1);
    await expect(page.getByRole('link', { name: 'PL, Polski' })).toHaveAttribute(
      'href',
      /#contact$/,
    );
  });
}

for (const { width, height } of [
  { width: 375, height: 812 },
  { width: 1440, height: 900 },
]) {
  test(`section headings stop below the header at ${width} by ${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');

    for (const section of await page.locator('section[id]').all()) {
      const distance = await section.evaluate((element) => {
        location.hash = element.id;
        const heading = element.querySelector('h2')?.getBoundingClientRect().top ?? 0;
        return heading - (document.querySelector('header')?.getBoundingClientRect().bottom ?? 0);
      });
      expect(distance).toBeGreaterThan(16);
    }
  });
}

test('the menu marks the chosen section in a tall window', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 2200 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');

  for (const name of ['Projects', 'Experience', 'Tech', 'How I work']) {
    const link = page.getByRole('link', { name, exact: true });
    await link.click();
    await expect(link).toHaveAttribute('aria-current', 'true');
  }
});

test('changing the language keeps the section', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 800 });
  await page.goto('/#experience');
  const polish = page.getByRole('link', { name: 'PL, Polski' });
  await expect(polish).toHaveAttribute('href', /#experience$/);
  await polish.click();

  await expect(page).toHaveURL(/\/pl\/#experience$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'pl');
  await expect(page.getByRole('heading', { name: 'Doświadczenie' })).toBeInViewport();
});

test('moving focus through the header does not scroll the page', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 800 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#experience');
  await expect(page.getByRole('link', { name: 'PL, Polski' })).toHaveAttribute(
    'href',
    /#experience$/,
  );
  const position = () => page.evaluate(() => scrollY);
  const before = await position();

  for (const item of await page.locator('header').locator('a, button:visible').all()) {
    await item.focus();
    expect(await position()).toBe(before);
  }
});

test('without JavaScript the menu works and the theme switch is gone', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, colorScheme: 'dark' });
  const page = await context.newPage();
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto('/');

  await expect(page.locator('#theme')).toBeHidden();
  await page.getByRole('button', { name: 'Menu' }).click();
  await expect(page.getByRole('navigation', { name: 'Main' })).toBeVisible();
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(11, 17, 28)');
  await context.close();
});
