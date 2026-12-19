import sitemap from '@astrojs/sitemap';
import { defineConfig, fontProviders } from 'astro/config';

export default defineConfig({
  site: 'https://klaudia-blazyczek.vercel.app',
  integrations: [sitemap({ i18n: { defaultLocale: 'en', locales: { en: 'en', pl: 'pl' } } })],
  i18n: {
    defaultLocale: 'en',
    locales: ['en', 'pl'],
  },
  fonts: [
    {
      name: 'Google Sans Flex',
      cssVariable: '--font',
      provider: fontProviders.google(),
      weights: ['400 800'],
      styles: ['normal'],
      subsets: ['latin', 'latin-ext'],
      fallbacks: ['system-ui', 'sans-serif'],
      options: { experimental: { variableAxis: { ROND: ['100'] } } },
    },
  ],
});
