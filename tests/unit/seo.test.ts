import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';

const site = 'https://klaudia-blazyczek.vercel.app';
const read = (file: string) => readFileSync(`dist/${file}`, 'utf8');

test.each([
  { lang: 'en', file: 'index.html', url: `${site}/` },
  { lang: 'pl', file: 'pl/index.html', url: `${site}/pl/` },
])('$lang page tells search engines its address and both languages', ({ lang, file, url }) => {
  const html = read(file);

  expect(html).not.toContain('noindex');
  expect(html).toContain(`<link rel="canonical" href="${url}">`);
  expect(html).toContain(`<link rel="alternate" hreflang="en" href="${site}/">`);
  expect(html).toContain(`<link rel="alternate" hreflang="pl" href="${site}/pl/">`);
  expect(html).toContain(`<link rel="alternate" hreflang="x-default" href="${site}/">`);
  expect(html).toContain(`<meta property="og:image" content="${site}/og-${lang}.png">`);

  const [, json = ''] = html.match(/<script type="application\/ld\+json">(.*?)<\/script>/) ?? [];
  const data = JSON.parse(json);
  expect(data).toMatchObject({
    '@type': 'ProfilePage',
    url,
    inLanguage: lang,
    mainEntity: { '@type': 'Person', name: 'Klaudia Błażyczek' },
  });
});

test.each(['en', 'pl'])('%s sharing image is 1200 by 630', (lang) => {
  const image = readFileSync(`dist/og-${lang}.png`);

  expect([image.readUInt32BE(16), image.readUInt32BE(20)]).toEqual([1200, 630]);
});

test('robots.txt leads to a sitemap with exactly the two pages', () => {
  expect(read('robots.txt')).toContain(`Sitemap: ${site}/sitemap-index.xml`);
  expect(read('sitemap-index.xml')).toContain(`<loc>${site}/sitemap-0.xml</loc>`);

  const pages = [...read('sitemap-0.xml').matchAll(/<loc>(.*?)<\/loc>/g)].map(([, page]) => page);
  expect(pages).toEqual([`${site}/`, `${site}/pl/`]);
});
