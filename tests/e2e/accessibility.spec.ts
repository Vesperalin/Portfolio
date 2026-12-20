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
        const [firstLine] = element.getClientRects();
        if (!firstLine) return 'nothing';
        const { x, y, width, height } = firstLine;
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

for (const { colorScheme, shown, hidden } of [
  { colorScheme: 'light', shown: 'first', hidden: 'last' },
  { colorScheme: 'dark', shown: 'last', hidden: 'first' },
] as const) {
  test(`high contrast mode shows the chosen theme and language, ${colorScheme}`, async ({
    page,
    browserName,
  }) => {
    test.skip(browserName === 'webkit', 'Safari has no forced colours');
    await page.emulateMedia({ forcedColors: 'active', colorScheme });
    await page.goto('/');

    await expect(page.locator(`#theme .icon:${shown}-child`)).toBeVisible();
    await expect(page.locator(`#theme .icon:${hidden}-child`)).toBeHidden();
    await expect(page.locator('[data-lang="en"]')).toHaveCSS('text-decoration-line', 'underline');
    await expect(page.locator('[data-lang="pl"]')).toHaveCSS('text-decoration-line', 'none');
  });
}

test.describe('on a touch screen', () => {
  test.use({ hasTouch: true, viewport: { width: 375, height: 812 } });

  test('a tap leaves no highlight and no hover colours behind', async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', 'Only Chromium emulates a screen without hover');
    const session = await page.context().newCDPSession(page);
    await session.send('Emulation.setEmulatedMedia', {
      features: [
        { name: 'hover', value: 'none' },
        { name: 'prefers-reduced-motion', value: 'reduce' },
      ],
    });
    await page.goto('/');
    await page.evaluate(() => {
      const swallow = (event: Event) => {
        event.preventDefault();
        event.stopImmediatePropagation();
      };
      addEventListener('click', swallow, { capture: true });
    });
    const buttons = page.locator('a.btn, footer a, #copy, #theme, [data-lang], #tech summary');

    for (const button of await buttons.all()) {
      const style = () =>
        button.evaluate((element) => {
          const { backgroundColor, boxShadow, color, textDecoration } = getComputedStyle(element);
          return { backgroundColor, boxShadow, color, textDecoration };
        });
      const before = await style();
      await button.tap();
      await expect(button).toHaveCSS('-webkit-tap-highlight-color', 'rgba(0, 0, 0, 0)');
      expect(await button.evaluate((element) => element.matches(':hover'))).toBe(true);
      await expect.poll(style).toEqual(before);
    }
  });
});
