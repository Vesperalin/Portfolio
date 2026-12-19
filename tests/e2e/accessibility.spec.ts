import { expect, test } from '@playwright/test';

const wcagTextSpacing = `
  * { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important; }
  p { margin-bottom: 2em !important; }
`;

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
});

for (const { width, height } of [
  { width: 1440, height: 900 },
  { width: 375, height: 700 },
  { width: 320, height: 256 },
]) {
  test(`every Tab stop is visible at ${width} by ${height}`, async ({ page, browserName }) => {
    test.skip(browserName === 'webkit', 'Safari skips links on Tab by default');
    await page.setViewportSize({ width, height });
    await page.goto('/pl/');
    const stops = await page
      .locator('a, button, summary')
      .evaluateAll((elements) => elements.filter((element) => element.checkVisibility()).length);

    for (const stop of Array(stops).keys()) {
      await page.keyboard.press('Tab');
      const focused = await page.evaluate(() => {
        const element = document.activeElement;
        if (!element || element === document.body) return 'nothing';
        const { x, y, width, height } = element.getBoundingClientRect();
        const onTop = document.elementFromPoint(x + width / 2, y + Math.min(height / 2, 40));
        const outlined = getComputedStyle(element).outlineStyle !== 'none';
        return element.contains(onTop) && outlined ? 'visible' : element.textContent;
      });
      expect(focused, `stop ${stop + 1}`).toBe('visible');
    }
  });
}

for (const path of ['/', '/pl/']) {
  for (const width of [320, 375, 1024, 1440]) {
    test(`${path} wider text spacing cuts nothing at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(path);
      await page.evaluate(() => document.fonts.ready);
      await page.addStyleTag({ content: wcagTextSpacing });

      for (const panel of await page.locator('#tech details').all()) {
        await panel.evaluate((element: HTMLDetailsElement) => (element.open = true));
        const cut = () =>
          page.locator('h1 span, h2, h3, p, li').evaluateAll((elements) =>
            elements
              .filter((element) => element.checkVisibility())
              .filter((element) => {
                const text = document.createRange();
                text.selectNodeContents(element);
                const { right, bottom } = text.getBoundingClientRect();
                const box = element.closest('details')?.getBoundingClientRect();
                return (
                  right > (box?.right ?? innerWidth) + 1 || bottom > (box?.bottom ?? Infinity) + 1
                );
              })
              .map((element) => element.textContent),
          );
        await expect.poll(cut).toEqual([]);
      }
    });
  }
}

for (const width of [375, 1440]) {
  test(`links and buttons are at least 24px in size at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/pl/');

    const small = await page.locator('a, button, summary').evaluateAll((elements) =>
      elements
        .filter((element) => element.checkVisibility())
        .filter((element) => {
          const { width, height } = element.getBoundingClientRect();
          return Math.min(width, height) < 24;
        })
        .map((element) => element.textContent),
    );
    expect(small).toEqual([]);
  });
}

test('Escape closes the phone menu and returns focus to its button', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 700 });
  await page.goto('/pl/');
  const button = page.getByRole('button', { name: 'Menu' });
  const nav = page.getByRole('navigation', { name: 'Główna' });

  await button.focus();
  await page.keyboard.press('Enter');
  await expect(nav).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(nav).toBeHidden();
  await expect(button).toBeFocused();
});

for (const colorScheme of ['light', 'dark'] as const) {
  test(`high contrast mode shows the chosen theme and language, ${colorScheme}`, async ({
    page,
    browserName,
  }) => {
    test.skip(browserName === 'webkit', 'Safari has no forced colours');
    await page.emulateMedia({ forcedColors: 'active', colorScheme });
    await page.goto('/');

    const chosen = await page.evaluate((scheme) => {
      const style = (selector: string, pseudo?: string) => {
        const element = document.querySelector(selector);
        if (!element) throw new Error(`Missing element: ${selector}`);
        return getComputedStyle(element, pseudo);
      };
      const icon = scheme === 'light' ? 'first' : 'last';
      return {
        page: style('body').backgroundColor,
        thumb: style('#theme', '::before').backgroundColor,
        icon: style(`#theme .icon:${icon}-child`).color,
        language: style('[data-lang][aria-current]').backgroundColor,
        languageText: style('[data-lang][aria-current]').color,
      };
    }, colorScheme);

    expect(chosen.thumb).not.toBe(chosen.page);
    expect(chosen.icon).not.toBe(chosen.thumb);
    expect(chosen.language).not.toBe(chosen.page);
    expect(chosen.languageText).not.toBe(chosen.language);
  });
}
