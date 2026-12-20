import { expect, test, type Page } from '@playwright/test';

const picture = (page: Page) =>
  page.locator('canvas').evaluate((element: HTMLCanvasElement) => element.toDataURL());

const waitForPaint = (page: Page) =>
  expect
    .poll(() =>
      page.locator('canvas').evaluate((element: HTMLCanvasElement) =>
        element
          .getContext('2d')
          ?.getImageData(0, 0, element.width, element.height)
          .data.some((value) => value > 0),
      ),
    )
    .toBe(true);

const moves = async (page: Page) => {
  await waitForPaint(page);
  const before = await picture(page);
  await page.waitForTimeout(300);
  return (await picture(page)) !== before;
};

for (const width of [375, 1440]) {
  test(`the code stream moves and can be paused at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/pl/');
    const pause = page.getByRole('button', { name: 'Zatrzymaj animację' });

    expect(await moves(page)).toBe(true);
    await pause.click();
    await expect(pause).toHaveAttribute('aria-pressed', 'true');
    expect(await moves(page)).toBe(false);
    await pause.click();
    expect(await moves(page)).toBe(true);
  });
}

test('the paused code stream is repainted when the theme changes', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' });
  await page.goto('/');
  await waitForPaint(page);
  const before = await picture(page);

  await page.getByRole('switch', { name: 'Dark theme' }).click();
  await expect.poll(() => picture(page)).not.toBe(before);
});

const hiddenBlocks = (page: Page) =>
  page
    .locator('[data-enter], [data-pieces] > *')
    .evaluateAll((elements) =>
      elements
        .filter((element) => getComputedStyle(element).opacity !== '1')
        .map((element) => element.textContent),
    );

for (const { width, height } of [
  { width: 320, height: 568 },
  { width: 375, height: 812 },
  { width: 768, height: 1024 },
  { width: 1072, height: 937 },
  { width: 1440, height: 900 },
  { width: 1920, height: 1080 },
  { width: 2560, height: 1440 },
]) {
  test(`nothing stays hidden at the end of the page at ${width} by ${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto('/pl/');
    expect(await hiddenBlocks(page)).not.toEqual([]);

    await page.evaluate(() => scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }));
    await expect.poll(() => hiddenBlocks(page)).toEqual([]);
  });
}

test('what is on screen at the start is never hidden', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1600 });
  await page.goto('/');
  const heading = page.getByRole('heading', { name: 'Projects' });

  await expect(heading).toBeInViewport();
  await expect(heading).not.toHaveAttribute('data-arrival');
  await expect(page.getByRole('heading', { name: 'Experience' })).toHaveAttribute(
    'data-arrival',
    'wait',
  );
});

test('closing a tech panel on a phone leaves no empty space below', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/');
  const panel = page.locator('#tech summary').first();
  await panel.evaluate((element) => element.scrollIntoView({ behavior: 'instant' }));
  const heading = page.getByRole('heading', { name: 'How I work with AI' });
  await expect(heading).toHaveAttribute('data-arrival', 'wait');

  await panel.evaluate((element) => {
    if (element instanceof HTMLElement) element.click();
  });
  await expect(page.locator('#tech details[open]')).toHaveCount(0);
  await expect(heading).toHaveAttribute('data-arrival', 'done');
});

test('lines join all the steps up to the merge', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await page.locator('.flow').evaluate((flow) => flow.scrollIntoView({ behavior: 'instant' }));
  const reviewer = page.locator('.flow ol .step').last();
  const gap = () =>
    reviewer.evaluate((step) => {
      const me = document.querySelector('.flow .me .node')?.getBoundingClientRect();
      const node = step.querySelector('.node')?.getBoundingClientRect();
      const line = Number.parseFloat(getComputedStyle(step, '::after').width);
      return me && node ? Math.abs(node.right + line - me.left) : Infinity;
    });
  await expect.poll(gap).toBeLessThan(2);
});

test('a printed page has complete drawings and no skip link', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await expect(page.locator('.flow')).toHaveAttribute('data-state', 'wait');
  await page.emulateMedia({ media: 'print' });

  await expect(page.locator('header')).toHaveCSS('position', 'static');
  for (const item of await page.locator('#tech li').all()) await expect(item).toBeVisible();

  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeHidden();
  expect(await hiddenBlocks(page)).toEqual([]);
  await expect(page.locator('.flow .node').first()).toHaveCSS('opacity', '1');
  await expect(page.locator('.chart .bar').first()).toHaveCSS('clip-path', 'none');
  await expect(page.locator('#projects path[pathLength]')).toHaveCSS('stroke-dashoffset', '0px');
});

test('a block shows up when the keyboard gets to it', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const card = page.locator('.card').last();
  await expect(card).toHaveAttribute('data-arrival', 'wait');

  await card.getByRole('link').evaluate((link) => {
    if (link instanceof HTMLElement) link.focus({ preventScroll: true });
  });
  await expect(card).toHaveAttribute('data-arrival', 'done');
});

test('the code stream rests when nobody can see it', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  expect(await moves(page)).toBe(true);

  await page.evaluate(() => scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }));
  await expect.poll(() => moves(page)).toBe(false);

  await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
  await expect.poll(() => moves(page)).toBe(true);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect.poll(() => moves(page)).toBe(false);
});

test('with reduced motion everything stands still and is complete', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');

  expect(await moves(page)).toBe(false);
  expect(await hiddenBlocks(page)).toEqual([]);
  await expect(page.getByRole('button', { name: 'Pause animation' })).toBeHidden();
  for (const bar of await page.locator('.bar').all()) {
    await expect(bar).toHaveCSS('clip-path', 'none');
  }
  for (const node of await page.locator('.node').all())
    await expect(node).toHaveCSS('opacity', '1');
});

test('graphics play when they come into view, also on a very low screen', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 256 });
  await page.goto('/');

  const graphics = page.locator('[data-play]:visible');
  for (const graphic of await graphics.all()) {
    await graphic.evaluate((element) =>
      element.scrollIntoView({ block: 'start', behavior: 'instant' }),
    );
    await expect(graphic).toHaveAttribute('data-state', 'play');
  }
});

test('the agents play again after coming back', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const flow = page.locator('.flow');
  const show = (selector: string) =>
    page.locator(selector).evaluate((element) => element.scrollIntoView({ behavior: 'instant' }));

  await show('#how');
  await expect(flow).toHaveAttribute('data-state', 'play');
  await show('#contact');
  await expect(flow).toHaveAttribute('data-state', 'wait');
  await show('#how');
  await expect(flow).toHaveAttribute('data-state', 'play');
});

test('tech panels fade in when opened, not on page load', async ({ page, browserName }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');

  const opened = page.locator('#tech details[open]');
  const opacity = (panel: Element) => Number(getComputedStyle(panel, '::details-content').opacity);
  expect(await opened.evaluate((element) => element.getAnimations({ subtree: true }).length)).toBe(
    0,
  );
  expect(await opened.evaluate(opacity)).toBe(1);

  const start = await page
    .locator('#tech details')
    .last()
    .evaluate((panel: HTMLDetailsElement) => {
      panel.open = true;
      return Number(getComputedStyle(panel, '::details-content').opacity);
    });
  if (browserName !== 'firefox') expect(start).toBeLessThan(1);
  await expect.poll(() => opened.evaluate(opacity)).toBe(1);
});
