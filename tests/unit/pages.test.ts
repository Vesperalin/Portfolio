import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';

// Checks the built HTML, so the build has to run first (npm test does that).
test.each([
  { lang: 'en', file: 'dist/index.html', other: 'href="/pl/"' },
  { lang: 'pl', file: 'dist/pl/index.html', other: 'href="/"' },
])('$lang page has its language, one h1 and a link to the other language', (page) => {
  const html = readFileSync(page.file, 'utf8');

  expect(html).toContain(`<html lang="${page.lang}"`);
  expect(html.match(/<h1[\s>]/g)).toHaveLength(1);
  expect(html).toContain(page.other);
});
