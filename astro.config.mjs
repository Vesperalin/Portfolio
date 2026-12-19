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
      name: 'Funnel Sans',
      cssVariable: '--font',
      provider: fontProviders.google(),
      weights: ['400 600'],
      styles: ['normal'],
      subsets: ['latin', 'latin-ext'],
      fallbacks: ['system-ui', 'sans-serif'],
    },
    {
      name: 'Funnel Display',
      cssVariable: '--display',
      provider: fontProviders.google(),
      weights: ['500 600'],
      styles: ['normal'],
      subsets: ['latin', 'latin-ext'],
      fallbacks: ['system-ui', 'sans-serif'],
    },
  ],
});
